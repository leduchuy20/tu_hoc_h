# Bài 9 · DHT22 + đọc cho tin cậy: giới hạn tốc độ, bắt lỗi, loại số vô lý, lọc trung vị.
# DHT22: VCC 3,3 V, SDA → GPIO27, GND. Trên Wokwi bấm vào cảm biến để kéo thanh nhiệt độ / độ ẩm.
from machine import Pin
import dht
import time

s = dht.DHT22(Pin(27))
window = []
errors = 0

for i in range(15):
    try:
        s.measure()
        t, h = s.temperature(), s.humidity()
        if not (-40 <= t <= 80 and 0 <= h <= 100):
            raise ValueError("số vô lý %s" % t)
        window = (window + [t])[-5:]                  # giữ 5 mẫu gần nhất
        med = sorted(window)[len(window) // 2]
        print("t=%.1f °C  h=%.1f %%  trung vị 5 mẫu=%.1f" % (t, h, med))
    except (OSError, ValueError) as e:              # OSError: hết thời gian chờ / sai checksum
        errors += 1
        print("lỗi đọc lần", errors, ":", e)
    time.sleep(2)                                    # DHT22: tối đa 1 lần đo mỗi 2 giây
