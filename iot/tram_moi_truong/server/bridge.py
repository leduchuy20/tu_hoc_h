# Cầu nối MQTT ↔ server: nhận dữ liệu, lưu, chạy quy tắc cảnh báo, gửi lệnh và chờ thiết bị xác nhận.
import json
import threading
import time
import urllib.parse
import urllib.request
import uuid

import paho.mqtt.client as mqtt

import settings as S


class Bridge:
    def __init__(self, store, rules, emit=lambda ev: None):
        self.store, self.rules, self.emit = store, rules, emit
        self.pending = {}               # id lệnh → (Event, kết quả ack)
        self.connected = False
        self.stats = {"msgs": 0, "dupes": 0, "bad": 0}
        self.c = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id="tram-server-" + uuid.uuid4().hex[:6])
        if S.MQTT_USER:
            self.c.username_pw_set(S.MQTT_USER, S.MQTT_PASS)
        self.c.on_connect = self._on_connect
        self.c.on_disconnect = lambda *a: setattr(self, "connected", False)
        self.c.on_message = self._on_message
        self.stop_evt = threading.Event()

    def start(self):
        self.c.connect_async(S.MQTT_HOST, S.MQTT_PORT, keepalive=30)
        self.c.loop_start()             # paho tự nối lại khi rớt
        threading.Thread(target=self._ticker, daemon=True).start()

    def stop(self):
        self.stop_evt.set()
        self.c.loop_stop()
        self.c.disconnect()

    def topic(self, dev, kind):
        return f"{S.TOPIC_PREFIX}/{dev}/{kind}"

    def _on_connect(self, c, u, flags, rc, props=None):
        self.connected = True
        # + khớp đúng MỘT tầng: mọi thiết bị, từng loại tin
        for kind in ("telemetry", "status", "event", "ack"):
            c.subscribe(f"{S.TOPIC_PREFIX}/+/{kind}", qos=1)
        print("[bridge] đã nối", S.MQTT_HOST, "· nghe", S.TOPIC_PREFIX + "/+/…")

    def _on_message(self, c, u, m):
        self.stats["msgs"] += 1
        parts = m.topic.split("/")
        if not m.topic.startswith(S.TOPIC_PREFIX + "/") or len(parts) != S.TOPIC_PREFIX.count("/") + 3:
            return                      # không đúng dạng <prefix>/<thiết bị>/<loại>: bỏ qua
        dev, kind = parts[-2], parts[-1]
        try:
            data = json.loads(m.payload)
            if not isinstance(data, dict):
                raise ValueError
        except ValueError:
            self.stats["bad"] += 1
            return
        if kind == "telemetry":
            if not self.store.add_reading(dev, data):
                self.stats["dupes"] += 1
                return
            self.emit({"type": "reading", "device": dev, "data": data, "ts": time.time()})
            self._alerts(self.rules.on_reading(dev, data))
        elif kind == "status":
            online = bool(data.get("online"))
            self.store.set_online(dev, online, data.get("fw"))
            self.store.add_event(dev, "status", data)
            self.emit({"type": "status", "device": dev, "online": online, "fw": data.get("fw")})
            self._alerts(self.rules.on_status(dev, online))
        elif kind == "event":
            self.store.add_event(dev, data.get("kind", "event"), data)
            self.emit({"type": "event", "device": dev, "data": data})
        elif kind == "ack":
            self.store.touch(dev, mode=data.get("mode"), fan=data.get("fan"), interval=data.get("interval"))
            p = self.pending.get(data.get("id"))
            if p:
                p[1].update(data)
                p[0].set()
            self.emit({"type": "ack", "device": dev, "data": data})

    def _alerts(self, changes):
        for a in changes:
            if a["type"] == "open":
                self.store.open_alert(a["device"], a["code"], a["level"], a["msg"])
                if a["notify"]:
                    self.notify(f"⚠️ {a['device']}: {a['msg']}")
            else:
                self.store.clear_alert(a["device"], a["code"])
            self.emit({"type": "alert", **a})

    def _ticker(self):
        while not self.stop_evt.wait(5):
            changes = self.rules.tick()
            for a in changes:
                self.store.set_online(a["device"], False)
            self._alerts(changes)

    def notify(self, text):
        print("[cảnh báo]", text)
        if not (S.TELEGRAM_TOKEN and S.TELEGRAM_CHAT):
            return
        try:
            data = urllib.parse.urlencode({"chat_id": S.TELEGRAM_CHAT, "text": text}).encode()
            urllib.request.urlopen(f"https://api.telegram.org/bot{S.TELEGRAM_TOKEN}/sendMessage", data, timeout=5)
        except Exception as e:
            print("[cảnh báo] gửi Telegram lỗi:", e)

    # ---------- điều khiển ----------
    def command(self, dev, payload, timeout=S.CMD_TIMEOUT_S):
        """Gửi lệnh (QoS 1) rồi CHỜ thiết bị xác nhận. Không có ack = không biết lệnh đã chạy hay chưa."""
        cid = uuid.uuid4().hex[:8]
        ev, res = threading.Event(), {}
        self.pending[cid] = (ev, res)
        try:
            self.c.publish(self.topic(dev, "cmd"), json.dumps({"id": cid, **payload}), qos=1)
            ok = ev.wait(timeout)
        finally:
            self.pending.pop(cid, None)
        self.store.add_event(dev, "cmd", {"id": cid, **payload, "acked": ok})
        return ok, res

    def set_config(self, dev, cfg):
        """Cấu hình mong muốn gửi dạng RETAINED: thiết bị đang tắt, lúc bật lên vẫn nhận được."""
        self.c.publish(self.topic(dev, "config"), json.dumps(cfg), qos=1, retain=True)
        self.store.add_event(dev, "config", cfg)
