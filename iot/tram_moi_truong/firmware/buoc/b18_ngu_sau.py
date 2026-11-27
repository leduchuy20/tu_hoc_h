# Bài 18 · Ngủ sâu (deep sleep): thức dậy, đo, gửi, ngủ tiếp. Mỗi lần thức là chạy lại từ đầu!
import machine
import time

if machine.reset_cause() == machine.DEEPSLEEP_RESET:
    print("Vừa thức dậy sau giấc ngủ sâu")
else:
    print("Khởi động lần đầu (cắm điện / bấm reset)")

t0 = time.ticks_ms()
# … nối Wi-Fi, đo DHT22, gửi MQTT ở đây (xem main.py) …
time.sleep_ms(300)
awake = time.ticks_diff(time.ticks_ms(), t0)
print("Thức %d ms. Ngủ 60 giây…" % awake)
# RAM bị xoá khi ngủ sâu: muốn nhớ gì giữa các lần thức thì lưu vào RTC memory hoặc file
machine.deepsleep(60000)
