"""Giả lập NHIỀU trạm cùng lúc (không cần Wokwi), nói đúng giao thức MQTT của firmware.

    python sim_device.py --n 5                 # 5 trạm, gửi mỗi 10 giây
    python sim_device.py --n 50 --interval 2   # thử tải cho server (Bài 20)

Mỗi trạm: tin "status" giữ lại + di chúc LWT, "telemetry" có seq / boot, nhận "cmd" và trả "ack".
"""
import argparse
import json
import math
import random
import threading
import time

import paho.mqtt.client as mqtt

import settings as S


class SimStation(threading.Thread):
    def __init__(self, name, interval, stop):
        super().__init__(daemon=True)
        self.name_, self.interval, self.stop = name, interval, stop
        self.seq, self.boot, self.t0 = 0, random.getrandbits(16), time.time()
        self.mode, self.fan = "auto", False
        self.base = random.uniform(25, 29)

    def topic(self, k):
        return f"{S.TOPIC_PREFIX}/{self.name_}/{k}"

    def on_msg(self, c, u, m):
        d = json.loads(m.payload)
        if m.topic.endswith("/cmd"):
            self.mode = d.get("fan", self.mode)
            self.interval = d.get("interval", self.interval)
            c.publish(self.topic("ack"), json.dumps({"id": d.get("id"), "ok": True, "mode": self.mode,
                                                     "fan": int(self.fan), "interval": self.interval}), qos=1)

    def run(self):
        c = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=f"{self.name_}-{self.boot}")
        if S.MQTT_USER:
            c.username_pw_set(S.MQTT_USER, S.MQTT_PASS)
        c.will_set(self.topic("status"), json.dumps({"online": False}), qos=1, retain=True)
        c.on_message = self.on_msg
        c.connect(S.MQTT_HOST, S.MQTT_PORT, 30)
        c.loop_start()
        c.publish(self.topic("status"), json.dumps({"online": True, "fw": "sim"}), qos=1, retain=True)
        c.subscribe(self.topic("cmd"), 1)
        while not self.stop.wait(self.interval):
            s = time.time() - self.t0
            t = self.base + 3 * math.sin(s / 120) + random.gauss(0, 0.15) - (1.5 if self.fan else 0)
            self.fan = {"on": True, "off": False}.get(self.mode, (t >= 30) or (self.fan and t > 28.5))
            self.seq += 1
            c.publish(self.topic("telemetry"), json.dumps({
                "seq": self.seq, "boot": self.boot, "up": int(s), "t": round(t, 1),
                "h": round(60 + 5 * math.sin(s / 200) + random.gauss(0, 0.5), 1),
                "lux": round(300 + 200 * math.sin(s / 300)), "co2": round(700 + 400 * (1 + math.sin(s / 250))),
                "fan": int(self.fan), "mode": self.mode, "ts": time.time()}))
        c.disconnect()


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--n", type=int, default=3)
    ap.add_argument("--interval", type=float, default=10)
    ap.add_argument("--prefix-name", default="sim")
    a = ap.parse_args()
    stop = threading.Event()
    for i in range(a.n):
        SimStation(f"{a.prefix_name}-{i + 1:02d}", a.interval, stop).start()
        time.sleep(0.05)
    print(f"{a.n} trạm giả đang gửi lên {S.MQTT_HOST} · {S.TOPIC_PREFIX}/… (Ctrl+C để dừng)")
    try:
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        stop.set()
        time.sleep(0.5)
