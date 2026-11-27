# Cơ cấu chấp hành: quạt (qua relay), LED trạng thái, nút nhấn.
import time
from machine import Pin
from filters import Hysteresis


class Fan:
    """Quạt qua module relay. Chế độ: auto (theo nhiệt độ, có trễ), on, off (người dùng ép)."""
    MODES = ("auto", "on", "off")

    def __init__(self, pin, on_at, off_at, active_high=True):
        self.active_high = active_high
        self.pin = Pin(pin, Pin.OUT, value=0 if active_high else 1)   # khởi động: quạt TẮT
        self.ctl = Hysteresis(on_at, off_at)
        self.mode = "auto"
        self.on = False

    def set_mode(self, mode):
        if mode not in self.MODES:
            raise ValueError(mode)
        self.mode = mode

    def set_thresholds(self, on_at, off_at):
        self.ctl = Hysteresis(on_at, off_at, self.ctl.state)

    def update(self, temp):
        """Trả về True nếu trạng thái quạt vừa đổi."""
        if self.mode == "auto":
            want = self.ctl.update(temp)    # temp None (cảm biến lỗi) → giữ nguyên trạng thái
        else:
            want = self.mode == "on"
        if want == self.on:
            return False
        self.on = want
        self.pin.value(1 if want == self.active_high else 0)
        return True


class StatusLed:
    """Nháy theo trạng thái kết nối, không dùng sleep: (sáng ms, tắt ms)."""
    PATTERNS = {"wifi": (100, 100), "mqtt": (500, 500), "online": (60, 2940), "offline": (1000, 0)}

    def __init__(self, pin):
        self.pin = Pin(pin, Pin.OUT, value=0)
        self.t0 = time.ticks_ms()

    def update(self, state, now):
        on_ms, off_ms = self.PATTERNS.get(state, (1000, 0))
        phase = time.ticks_diff(now, self.t0) % (on_ms + off_ms)
        self.pin.value(1 if phase < on_ms else 0)


class Button:
    """Nút nối xuống GND + pull-up trong chip: thả = 1, nhấn = 0.
    Ngắt (IRQ) chỉ ghi lại thời điểm; vòng lặp chính mới xử lý (hàm ngắt phải thật ngắn)."""

    def __init__(self, pin, debounce_ms=50):
        self.pin = Pin(pin, Pin.IN, Pin.PULL_UP)
        self.debounce_ms = debounce_ms
        self.last = time.ticks_ms()
        self.pressed = 0
        self.pin.irq(trigger=Pin.IRQ_FALLING, handler=self._irq)

    def _irq(self, pin):
        now = time.ticks_ms()
        if time.ticks_diff(now, self.last) > self.debounce_ms:   # bỏ các lần "dội" trong 50 ms
            self.pressed += 1
        self.last = now

    def take(self):
        n, self.pressed = self.pressed, 0
        return n
