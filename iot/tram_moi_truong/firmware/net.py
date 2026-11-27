# Kết nối Wi-Fi + MQTT, tự nối lại với thời gian chờ tăng dần, không chặn vòng lặp chính lâu.
import time
import json
import random
import network
from umqtt.simple import MQTTClient


class Link:
    def __init__(self, cfg, device_id, on_message):
        self.c = cfg
        self.dev = device_id
        self.on_message = on_message
        self.wlan = network.WLAN(network.STA_IF)
        self.client = None
        self.state = "offline"          # offline → wifi → mqtt → online
        self.next_try = time.ticks_ms()
        self.backoff = 1000
        self.wifi_started = None
        self.last_ping = 0
        self.connects = 0
        self.drops = 0

    def topic(self, name):
        return "%s/%s/%s" % (self.c.TOPIC_PREFIX, self.dev, name)

    # ---------- vòng lặp ----------
    def step(self, now):
        if self.client is not None:
            if not self.wlan.isconnected():
                self._drop("mất Wi-Fi")
                return
            try:
                self.client.check_msg()                      # không chặn: có tin thì gọi on_message
                if time.ticks_diff(now, self.last_ping) > self.c.MQTT_KEEPALIVE * 1000 // 2:
                    self.client.ping()                       # giữ kết nối khi lâu không gửi gì
                    self.last_ping = now
            except OSError as e:
                self._drop("lỗi MQTT %s" % e)
            return
        if time.ticks_diff(now, self.next_try) < 0:
            return
        if not self.wlan.isconnected():
            self._wifi(now)
        else:
            self._mqtt(now)

    def _wifi(self, now):
        if self.state != "wifi":
            self.wlan.active(True)
            self.wlan.connect(self.c.WIFI_SSID, self.c.WIFI_PASS)
            self.state = "wifi"
            self.wifi_started = now
            print("[net] đang nối Wi-Fi", self.c.WIFI_SSID)
        elif time.ticks_diff(now, self.wifi_started) > 15000:   # 15 giây chưa được: thử lại sau
            self.wlan.disconnect()
            self.state = "offline"
            self._later(now)

    def _mqtt(self, now):
        self.state = "mqtt"
        cid = "%s-%d" % (self.dev, random.getrandbits(16))
        cl = MQTTClient(cid, self.c.MQTT_HOST, port=self.c.MQTT_PORT, user=self.c.MQTT_USER,
                        password=self.c.MQTT_PASS, keepalive=self.c.MQTT_KEEPALIVE)
        cl.set_callback(self._cb)
        # Di chúc (LWT): nếu thiết bị chết đột ngột, BROKER sẽ đăng tin này thay cho nó
        cl.set_last_will(self.topic("status"), json.dumps({"online": False}), retain=True, qos=1)
        try:
            cl.connect()
            cl.publish(self.topic("status"), json.dumps({"online": True, "fw": self.c.FW_VERSION}), retain=True, qos=1)
            cl.subscribe(self.topic("cmd"), qos=1)
            cl.subscribe(self.topic("config"), qos=1)      # tin "config" được giữ lại (retained) → nhận ngay khi vừa nối
        except Exception as e:
            print("[net] MQTT lỗi:", e)
            try:
                cl.disconnect()
            except Exception:
                pass
            self.state = "offline"
            self._later(now)
            return
        self.client = cl
        self.state = "online"
        self.backoff = 1000
        self.last_ping = now
        self.connects += 1
        print("[net] online:", self.c.MQTT_HOST, "topic", self.topic("#"))

    def _later(self, now):
        # chờ tăng gấp đôi mỗi lần (1, 2, 4… tối đa 60 giây) + ngẫu nhiên, để 100 thiết bị không cùng ùa vào broker
        wait = self.backoff + random.getrandbits(10)
        self.next_try = time.ticks_add(now, wait)
        self.backoff = min(self.backoff * 2, 60000)
        print("[net] thử lại sau %d ms" % wait)

    def _drop(self, why):
        print("[net] rớt kết nối:", why)
        try:
            self.client.sock.close()
        except Exception:
            pass
        self.client = None
        self.state = "offline"
        self.drops += 1
        self._later(time.ticks_ms())

    def _cb(self, topic, msg):
        topic = topic.decode()
        if not topic.startswith(self.topic("")):        # phòng thủ: chỉ nhận tin đúng của thiết bị này
            return
        try:
            self.on_message(topic.rsplit("/", 1)[-1], json.loads(msg))
        except ValueError:
            print("[net] bỏ tin không phải JSON:", msg)

    # ---------- gửi ----------
    def publish(self, name, obj, retain=False, qos=0):
        if self.client is None:
            return False
        try:
            self.client.publish(self.topic(name), json.dumps(obj), retain=retain, qos=qos)
            return True
        except OSError as e:
            self._drop("gửi lỗi %s" % e)
            return False
