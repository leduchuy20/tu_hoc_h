# machine GIẢ cho máy tính: cùng tên lớp / hàm như MicroPython trên ESP32, nhưng nối với world.py.
import time
import world

VREF = 3.3


class Pin:
    IN, OUT, OPEN_DRAIN = 1, 3, 7
    PULL_UP, PULL_DOWN = 1, 2
    IRQ_FALLING, IRQ_RISING = 2, 1

    def __init__(self, id, mode=-1, pull=-1, value=None, **kw):
        self.id = id
        self.mode = mode
        self.pull = pull
        self.handler = None
        if value is not None:
            self.value(value)

    def value(self, v=None):
        if v is None:
            return world.PINS.get(self.id, 1 if self.pull == Pin.PULL_UP else 0)
        world.PINS[self.id] = 1 if v else 0

    def on(self):
        self.value(1)

    def off(self):
        self.value(0)

    def irq(self, trigger=0, handler=None):
        self.handler = handler


class ADC:
    ATTN_0DB, ATTN_2_5DB, ATTN_6DB, ATTN_11DB = 0, 1, 2, 3

    def __init__(self, pin, atten=0):
        self.pin = pin.id if isinstance(pin, Pin) else pin

    def atten(self, a):
        self.att = a

    def _volts(self):
        r = world.ROOM
        r.step()
        if self.pin == 34:                     # module quang trở: V = 3,3 · R_LDR / (R_LDR + 10k)
            rl = 50000 * 10 ** 0.7 / (max(r.lux(), 0.01) ** 0.7)
            v = VREF * rl / (rl + 10000)
        elif self.pin == 35:                   # biến trở giả lập CO2
            v = (r.co2 - 400) / 4600 * VREF
        else:
            v = 0.0
        return min(VREF, max(0.0, v + world.gauss(0.01)))

    def read_u16(self):
        return int(self._volts() / VREF * 65535)

    def read_uv(self):
        return int(self._volts() * 1000) * 1000

    def read(self):
        return self.read_u16() >> 4


class PWM:
    def __init__(self, pin, freq=5000, duty_u16=0):
        self.pin, self._f, self._d = pin, freq, duty_u16

    def freq(self, f=None):
        if f is None:
            return self._f
        self._f = f

    def duty_u16(self, d=None):
        if d is None:
            return self._d
        self._d = d

    def deinit(self):
        pass


class I2C:
    def __init__(self, id=0, sda=None, scl=None, freq=400000):
        import os
        self.devices = [0x3C] if os.getenv("TRAM_OLED") else []

    def scan(self):
        return list(self.devices)

    def writeto(self, addr, buf, stop=True):
        return len(buf)

    def writevto(self, addr, bufs, stop=True):
        return sum(len(b) for b in bufs)


class WDT:
    def __init__(self, id=0, timeout=5000):
        self.timeout = timeout
        self.last = time.ticks_ms()

    def feed(self):
        now = time.ticks_ms()
        gap = time.ticks_diff(now, self.last)
        if gap > self.timeout:
            print("[WDT giả] vòng lặp bị kẹt %d ms > %d ms: chip thật sẽ tự reset ở đây" % (gap, self.timeout))
        self.last = now


PWRON_RESET, HARD_RESET, WDT_RESET, DEEPSLEEP_RESET, SOFT_RESET = 1, 2, 3, 4, 5


def reset_cause():
    return PWRON_RESET


def unique_id():
    return b"\x24\x6f\x28\xa1\x7f\x3a"


def reset():
    raise SystemExit("[machine giả] reset()")


def deepsleep(ms=0):
    print("[machine giả] deepsleep(%d): chip thật ngủ, rồi chạy lại từ đầu boot.py/main.py" % ms)
    raise SystemExit(0)


def lightsleep(ms=0):
    time.sleep_ms(ms)


def freq(f=None):
    return 240000000
