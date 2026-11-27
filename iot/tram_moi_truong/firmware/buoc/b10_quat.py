# Bài 10 · Relay + điều khiển có trễ (hysteresis): bật quạt khi nóng mà không "nhấp nhả".
# Relay IN → GPIO26. Trên Wokwi kéo nhiệt độ DHT22 qua lại quanh 30 °C và xem relay.
from machine import Pin
import dht
import time

fan = Pin(26, Pin.OUT, value=0)
s = dht.DHT22(Pin(27))
ON_AT, OFF_AT = 30.0, 28.5
on = False
switches = 0

for i in range(30):
    try:
        s.measure()
        t = s.temperature()
    except OSError:
        time.sleep(2)
        continue
    if not on and t >= ON_AT:
        on = True
    elif on and t <= OFF_AT:
        on = False
    if fan.value() != on:
        fan.value(on)
        switches += 1
    print("t=%.1f  quạt=%s  (đã đổi %d lần)" % (t, "BẬT" if on else "tắt", switches))
    time.sleep(2)
