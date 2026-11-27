# Bài 7 · PWM: chỉnh độ sáng LED bằng cách bật / tắt thật nhanh.
from machine import Pin, PWM
import time

led = PWM(Pin(18), freq=1000, duty_u16=0)       # 1000 lần bật-tắt mỗi giây: mắt không thấy nhấp nháy

for _ in range(2):
    for pct in list(range(0, 101, 5)) + list(range(100, -1, -5)):
        led.duty_u16(pct * 65535 // 100)        # % thời gian ở mức 1 trong mỗi chu kỳ
        time.sleep_ms(30)

# Mắt người cảm nhận độ sáng gần theo hàm mũ: tăng duty theo bình phương nhìn "đều" hơn
for pct in range(0, 101, 10):
    led.duty_u16(int((pct / 100) ** 2 * 65535))
    print("muốn %3d%% độ sáng → duty %5.1f%%" % (pct, (pct / 100) ** 2 * 100))
    time.sleep_ms(200)
led.deinit()
