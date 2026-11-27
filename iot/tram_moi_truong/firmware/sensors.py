# Đọc cảm biến. Mỗi lớp trả về giá trị đã đổi ra đơn vị thật (°C, %, lux, ppm) hoặc None nếu đọc lỗi.
import time
from machine import Pin, ADC
import dht
from filters import valid


class Climate:
    """DHT22: nhiệt độ -40..80 °C (±0,5), độ ẩm 0..100 % (±2..5). Giao thức 1 dây riêng của hãng."""
    MIN_INTERVAL_MS = 2000          # đo nhanh hơn thì cảm biến trả lại số cũ hoặc báo lỗi

    def __init__(self, pin):
        self.s = dht.DHT22(Pin(pin))
        self.last = None
        self.t = self.h = None
        self.errors = 0

    def read(self):
        now = time.ticks_ms()
        if self.last is not None and time.ticks_diff(now, self.last) < self.MIN_INTERVAL_MS:
            return self.t, self.h
        self.last = now
        try:
            self.s.measure()
            t, h = self.s.temperature(), self.s.humidity()
        except OSError:              # hết thời gian chờ / sai checksum: chuyện thường với DHT
            self.errors += 1
            return None, None
        if not (valid(t, -40, 80) and valid(h, 0, 100)):
            self.errors += 1
            return None, None
        self.t, self.h = t, h
        return t, h


class Analog:
    """Một chân ADC1, trả về điện áp (V). ESP32: 12 bit, cần suy giảm 11 dB để đo tới ~2,45 V tuyến tính."""

    def __init__(self, pin, calibrated=False, vref=3.3):
        self.adc = ADC(Pin(pin))
        self.adc.atten(ADC.ATTN_11DB)     # cách viết chạy được cả MicroPython cũ (Wokwi) lẫn mới
        self.cal = calibrated
        self.vref = vref

    def volts(self):
        if self.cal:
            return self.adc.read_uv() / 1000000      # đã hiệu chuẩn theo eFuse của từng chip
        return self.adc.read_u16() * self.vref / 65535  # tỉ lệ thẳng: đủ cho mô phỏng, sai vài % trên chip thật


class Light(Analog):
    """Module quang trở (như trên Wokwi): LDR nối tiếp điện trở 10 kΩ, chân AO ở giữa.
    Càng sáng → điện trở LDR càng nhỏ → điện áp AO càng THẤP."""

    def __init__(self, pin, calibrated=False, r_fixed=10000, rl10=50, gamma=0.7):
        super().__init__(pin, calibrated)
        self.r_fixed, self.rl10, self.gamma = r_fixed, rl10, gamma

    def lux(self):
        v = self.volts()
        if v >= self.vref - 0.01:
            return 0.0                                  # tối hẳn
        v = max(v, 0.001)
        r = self.r_fixed * v / (self.vref - v)          # điện trở LDR suy ra từ cầu chia áp
        lux = (self.rl10 * 1000 * 10 ** self.gamma / r) ** (1 / self.gamma)
        return min(lux, 100000.0)


class Co2Sim(Analog):
    """GIẢ LẬP cảm biến CO2 bằng biến trở: 0 V → 400 ppm, 3,3 V → 5000 ppm.
    Cảm biến thật nên dùng loại NDIR / quang âm như SCD40 (I2C), không dùng MQ-135 để đo CO2."""

    def ppm(self):
        return round(400 + self.volts() / self.vref * 4600)
