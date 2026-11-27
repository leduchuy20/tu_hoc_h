# Quy tắc cảnh báo. Mỗi quy tắc có NGƯỠNG BẬT và NGƯỠNG TẮT khác nhau (trễ), để không báo dồn dập
# khi giá trị dao động quanh ngưỡng; thêm thời gian im lặng để một sự cố không gửi 100 tin nhắn.
import time

RULES = [
    # code, chỉ số, bật khi >=, tắt khi <=, mức, lời nhắn
    ("nong", "t", 32.0, 30.5, "warn", "Phòng nóng ({v:.1f} °C)"),
    ("co2_cao", "co2", 1200, 1000, "warn", "CO₂ cao ({v:.0f} ppm): nên mở cửa thông gió"),
    ("co2_rat_cao", "co2", 2000, 1600, "crit", "CO₂ rất cao ({v:.0f} ppm): mở cửa ngay"),
    ("am", "h", 80.0, 75.0, "info", "Độ ẩm cao ({v:.0f} %)"),
]


class Rules:
    def __init__(self, offline_after_s=45, quiet_s=300):
        self.offline_after = offline_after_s
        self.quiet = quiet_s
        self.active = {}            # (device, code) → thời điểm bật
        self.last_notified = {}     # (device, code) → lần thông báo gần nhất
        self.last_seen = {}
        self.none_streak = {}

    def _raise(self, dev, code, level, msg, now):
        key = (dev, code)
        if key in self.active:
            return None
        self.active[key] = now
        notify = now - self.last_notified.get(key, -1e9) > self.quiet
        if notify:
            self.last_notified[key] = now
        return {"type": "open", "device": dev, "code": code, "level": level, "msg": msg, "notify": notify}

    def _clear(self, dev, code, now):
        if self.active.pop((dev, code), None) is None:
            return None
        return {"type": "clear", "device": dev, "code": code}

    def on_reading(self, dev, r, now=None):
        now = now or time.time()
        self.last_seen[dev] = now
        out = []
        for code, m, on, off, level, text in RULES:
            v = r.get(m)
            if v is None:
                continue
            if v >= on:
                out.append(self._raise(dev, code, level, text.format(v=v), now))
            elif v <= off:
                out.append(self._clear(dev, code, now))
        # cảm biến nhiệt / ẩm không trả số 3 lần liền → nghi hỏng dây hoặc hỏng cảm biến
        n = self.none_streak[dev] = self.none_streak.get(dev, 0) + 1 if r.get("t") is None else 0
        if n >= 3:
            out.append(self._raise(dev, "cam_bien", "warn", "DHT22 không trả số liệu %d lần liền" % n, now))
        elif n == 0:
            out.append(self._clear(dev, "cam_bien", now))
        out.append(self._clear(dev, "offline", now))
        return [x for x in out if x]

    def on_status(self, dev, online, now=None):
        now = now or time.time()
        if online:
            self.last_seen[dev] = now
            return [x for x in [self._clear(dev, "offline", now)] if x]
        return [x for x in [self._raise(dev, "offline", "crit", "Thiết bị mất kết nối (broker báo di chúc LWT)", now)] if x]

    def tick(self, now=None):
        """Gọi định kỳ: thiết bị im lặng quá lâu dù không có LWT (vd broker khởi động lại)."""
        now = now or time.time()
        out = []
        for dev, seen in self.last_seen.items():
            if now - seen > self.offline_after:
                out.append(self._raise(dev, "offline", "crit", "Không nhận dữ liệu %d giây" % (now - seen), now))
        return [x for x in out if x]
