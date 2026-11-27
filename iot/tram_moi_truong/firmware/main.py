# Trạm môi trường phòng học: đo → lọc → điều khiển quạt tại chỗ → gửi MQTT → nhận lệnh.
# Toàn bộ chạy trong MỘT vòng lặp không chặn: không có time.sleep dài ở đâu cả.
import time
import binascii
import random
import machine
import config as C
from filters import Window
from sensors import Climate, Light, Co2Sim
from actuators import Fan, StatusLed, Button
from net import Link

EPOCH_OFFSET = 946684800 if time.gmtime(0)[0] == 2000 else 0   # ESP32 đếm giây từ năm 2000


def device_id():
    return C.DEVICE_ID or "tram-" + binascii.hexlify(machine.unique_id()).decode()[-6:]


class Station:
    def __init__(self):
        self.dev = device_id()
        self.climate = Climate(C.PIN_DHT)
        self.light = Light(C.PIN_LDR, C.ADC_CALIBRATED)
        self.co2 = Co2Sim(C.PIN_CO2, C.ADC_CALIBRATED)
        self.fan = Fan(C.PIN_FAN, C.FAN_ON_C, C.FAN_OFF_C, getattr(C, "FAN_ACTIVE_HIGH", True))
        self.led = StatusLed(C.PIN_LED)
        self.button = Button(C.PIN_BUTTON)
        self.link = Link(C, self.dev, self.on_message)
        n = max(1, C.PUBLISH_MS // C.SAMPLE_MS)
        self.w = {k: Window(n) for k in ("t", "h", "lux", "co2")}
        self.publish_ms = C.PUBLISH_MS
        self.buffer = []              # bản tin chưa gửi được khi mất mạng (store & forward)
        self.dropped = 0
        self.seq = 0
        self.boot_id = random.getrandbits(16)   # đổi mỗi lần khởi động: server phân biệt seq của lần chạy nào
        self.synced = False
        self.boot = time.ticks_ms()
        self.last_sample = self.last_pub = self.boot
        self.oled = self._oled()
        self.wdt = machine.WDT(timeout=C.WDT_MS) if C.WDT_MS else None
        print("[tram] khởi động", self.dev, "firmware", C.FW_VERSION)

    def _oled(self):
        try:
            i2c = machine.I2C(0, sda=machine.Pin(C.PIN_SDA), scl=machine.Pin(C.PIN_SCL), freq=400000)
            if 0x3C in i2c.scan():                  # chỉ dùng màn hình nếu thật sự có trên bus
                from ssd1306 import SSD1306_I2C
                return SSD1306_I2C(128, 64, i2c)
        except Exception as e:
            print("[tram] không dùng OLED:", e)
        return None

    # ---------- đo và điều khiển ----------
    def sample(self):
        t, h = self.climate.read()
        self.w["t"].add(t)
        self.w["h"].add(h)
        self.w["lux"].add(self.light.lux())
        self.w["co2"].add(self.co2.ppm())
        # Quạt điều khiển NGAY tại thiết bị, kể cả khi mất mạng
        if self.fan.update(self.w["t"].median()):
            self.event("fan", {"on": self.fan.on, "mode": self.fan.mode, "t": self.w["t"].median()})

    def telemetry(self):
        self.seq += 1
        r = lambda x, d: None if x is None else round(x, d)
        m = {k: w.median() for k, w in self.w.items()}
        msg = {"seq": self.seq, "boot": self.boot_id, "t": r(m["t"], 1), "h": r(m["h"], 1), "lux": r(m["lux"], 0),
               "co2": r(m["co2"], 0), "fan": int(self.fan.on), "mode": self.fan.mode,
               "up": time.ticks_diff(time.ticks_ms(), self.boot) // 1000, "dht_err": self.climate.errors}
        if self.synced:
            msg["ts"] = time.time() + EPOCH_OFFSET
        for w in self.w.values():
            w.clear()
        return msg

    def event(self, kind, data):
        data["kind"] = kind
        if self.synced:
            data["ts"] = time.time() + EPOCH_OFFSET
        self.link.publish("event", data, qos=1)
        print("[tram] sự kiện", data)

    # ---------- gửi, đệm khi mất mạng ----------
    def send(self, msg):
        if not self.link.publish("telemetry", msg):
            self.buffer.append(msg)
            if len(self.buffer) > C.BUFFER_MAX:
                self.buffer.pop(0)
                self.dropped += 1

    def flush(self):
        n = 0
        while self.buffer and n < 5 and self.link.state == "online":   # mỗi vòng tối đa 5 tin, không dồn cục
            msg = self.buffer[0]
            msg["late"] = 1
            if not self.link.publish("telemetry", msg):
                return
            self.buffer.pop(0)
            n += 1

    # ---------- lệnh từ server ----------
    def on_message(self, kind, data):
        if kind == "config":
            self.apply_config(data)
        elif kind == "cmd":
            ok, err = True, None
            try:
                if "fan" in data:
                    self.fan.set_mode(data["fan"])
                    self.fan.update(self.w["t"].median() if self.w["t"].v else self.climate.t)
                if "interval" in data:
                    self.publish_ms = max(2000, min(600000, int(data["interval"]) * 1000))
                if data.get("reboot"):
                    self.link.publish("ack", {"id": data.get("id"), "ok": True, "rebooting": True}, qos=1)
                    time.sleep_ms(200)
                    machine.reset()
            except (ValueError, TypeError) as e:
                ok, err = False, str(e)
            self.link.publish("ack", {"id": data.get("id"), "ok": ok, "err": err, "fan": int(self.fan.on),
                                      "mode": self.fan.mode, "interval": self.publish_ms // 1000}, qos=1)

    def apply_config(self, cfg):
        try:
            if "fan_on" in cfg and "fan_off" in cfg:
                self.fan.set_thresholds(float(cfg["fan_on"]), float(cfg["fan_off"]))
            if "interval" in cfg:
                self.publish_ms = max(2000, int(cfg["interval"]) * 1000)
            print("[tram] áp dụng cấu hình", cfg)
        except (ValueError, TypeError) as e:
            print("[tram] cấu hình sai, bỏ qua:", e)

    def sync_time(self):
        try:
            import ntptime
            ntptime.settime()               # đặt đồng hồ theo giờ UTC từ máy chủ NTP
            self.synced = True
            print("[tram] đã đồng bộ giờ")
        except Exception as e:
            print("[tram] chưa đồng bộ giờ được:", e)

    def show(self):
        if not self.oled:
            return
        o = self.oled
        o.fill(0)
        t, h, c = self.w["t"].median(), self.w["h"].median(), self.w["co2"].median()
        o.text("Tram moi truong", 0, 0)
        o.text("T: %s C" % ("--" if t is None else "%.1f" % t), 0, 16)
        o.text("H: %s %%" % ("--" if h is None else "%.0f" % h), 0, 28)
        o.text("CO2: %s" % ("--" if c is None else "%d" % c), 0, 40)
        o.text("%s %s" % ("QUAT" if self.fan.on else "    ", self.link.state), 0, 54)
        o.show()

    # ---------- vòng lặp chính ----------
    def run(self):
        was_online = False
        while True:
            now = time.ticks_ms()
            if self.wdt:
                self.wdt.feed()             # "tôi vẫn sống"; ngừng cho ăn quá WDT_MS → chip tự reset
            self.link.step(now)
            online = self.link.state == "online"
            if online and not was_online and not self.synced:
                self.sync_time()
            was_online = online
            if self.button.take():
                nxt = {"auto": "on", "on": "off", "off": "auto"}[self.fan.mode]
                self.fan.set_mode(nxt)
                self.fan.update(self.climate.t)
                self.event("button", {"mode": nxt})
            if time.ticks_diff(now, self.last_sample) >= C.SAMPLE_MS:
                self.last_sample = now
                self.sample()
                self.show()
            if time.ticks_diff(now, self.last_pub) >= self.publish_ms:
                self.last_pub = now
                self.send(self.telemetry())
            if online:
                self.flush()
            self.led.update(self.link.state, now)
            time.sleep_ms(20)


Station().run()
