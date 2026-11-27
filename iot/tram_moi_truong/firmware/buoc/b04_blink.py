# Bài 4 · Nháy LED: "Hello world" của vi điều khiển.
# Wokwi: dán vào main.py. LED nối GPIO18 qua điện trở 220 Ω.
from machine import Pin
import time

led = Pin(18, Pin.OUT)

# Cách 1: dùng sleep (đơn giản nhưng trong lúc ngủ chip không làm được gì khác)
for i in range(6):
    led.value(not led.value())
    time.sleep(0.5)

# Cách 2: KHÔNG chặn: kiểm tra đồng hồ, đến giờ mới đổi trạng thái → vòng lặp rảnh để làm việc khác
last = time.ticks_ms()
count = 0
while count < 2000:                 # trên board thật dùng while True
    now = time.ticks_ms()
    if time.ticks_diff(now, last) >= 250:     # ticks_diff xử lý đúng cả khi bộ đếm quay vòng
        last = now
        led.value(not led.value())
    count += 1                      # ← chỗ này có thể đọc nút, cảm biến… cùng lúc
    time.sleep_ms(5)
print("xong")
