# "Thế giới giả": căn phòng, cảm biến và mạng được mô phỏng để chạy firmware trên máy tính.
# Kịch bản chọn bằng biến môi trường TRAM_KICH_BAN:
#   binh_thuong  : phòng 26–28 °C, CO2 dao động theo số người
#   nong         : trời nóng dần lên 33 °C → quạt tự bật / tắt theo ngưỡng có trễ
#   mat_mang     : như binh_thuong nhưng cứ 60 giây lại mất Wi-Fi 25 giây
#   loi_cam_bien : DHT22 hay lỗi (30 %) và thỉnh thoảng trả số vô lý
# TRAM_TUA = hệ số tua nhanh thời gian của căn phòng (mặc định 20: 1 giây thật = 20 giây trong phòng)
import os
import math
import time
import random

SCEN = os.getenv("TRAM_KICH_BAN") or "binh_thuong"
SPEED = float(os.getenv("TRAM_TUA") or "20")
PINS = {}          # số chân → mức logic đang xuất (machine.Pin giả ghi vào đây)
FAN_PIN = 26


def rnd():
    return random.getrandbits(16) / 65536


def gauss(s):
    return (rnd() + rnd() + rnd() - 1.5) * s * 1.4


class Room:
    def __init__(self):
        self.t0 = time.ticks_ms()
        self.last = self.t0
        self.temp = 27.0 if SCEN != "nong" else 29.0
        self.hum = 62.0
        self.co2 = 650.0

    def sim_seconds(self):
        return time.ticks_diff(time.ticks_ms(), self.t0) / 1000 * SPEED

    def step(self):
        now = time.ticks_ms()
        dt = time.ticks_diff(now, self.last) / 1000 * SPEED      # giây trong phòng
        if dt <= 0:
            return
        self.last = now
        s = self.sim_seconds()
        outside = 27.5 + 1.5 * math.sin(s / 900)
        if SCEN == "nong":
            outside = 31.5 + 2.5 * math.sin(s / 600)
        fan = PINS.get(FAN_PIN, 0) == 1
        k = 0.004 * dt
        self.temp += (outside - self.temp) * k - (0.006 * dt if fan else 0)
        people = 25 + 15 * math.sin(s / 700)
        target_co2 = 450 + people * 28 - (250 if fan else 0)
        self.co2 += (target_co2 - self.co2) * 0.01 * dt
        self.hum += (60 + 8 * math.sin(s / 1100) - self.hum) * 0.01 * dt

    def lux(self):
        s = self.sim_seconds()
        return max(5.0, 350 + 250 * math.sin(s / 1200))

    def net_down(self):
        if SCEN != "mat_mang":
            return False
        real = time.ticks_diff(time.ticks_ms(), self.t0) / 1000
        return 35 <= real % 60 < 60


ROOM = Room()
