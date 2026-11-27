# Bài 5 · Nút nhấn: pull-up, chống dội, ngắt.
# Nút nối GPIO4 với GND. Pull-up trong chip kéo chân lên 1 khi thả; nhấn → 0.
from machine import Pin
import time

btn = Pin(4, Pin.IN, Pin.PULL_UP)
led = Pin(18, Pin.OUT)

# --- Cách 1: hỏi vòng (polling) + chống dội bằng thời gian ---
last_change = time.ticks_ms()
stable = btn.value()
presses = 0
end = time.ticks_add(time.ticks_ms(), 10000)
print("Nhấn nút trong 10 giây…")
while time.ticks_diff(end, time.ticks_ms()) > 0:
    v = btn.value()
    if v != stable and time.ticks_diff(time.ticks_ms(), last_change) > 50:   # giữ nguyên > 50 ms mới tin
        stable = v
        last_change = time.ticks_ms()
        if v == 0:
            presses += 1
            led.value(not led.value())
            print("nhấn lần", presses)
    time.sleep_ms(5)

# --- Cách 2: ngắt (IRQ): chip tự gọi hàm khi chân đổi từ 1 xuống 0 ---
count = 0
last_irq = 0


def on_press(pin):
    global count, last_irq
    now = time.ticks_ms()
    if time.ticks_diff(now, last_irq) > 50:      # hàm ngắt: ngắn, không print, không cấp phát nhiều
        count += 1
    last_irq = now


btn.irq(trigger=Pin.IRQ_FALLING, handler=on_press)
print("Giờ dùng ngắt, nhấn tiếp trong 10 giây…")
seen = 0
end = time.ticks_add(time.ticks_ms(), 10000)
while time.ticks_diff(end, time.ticks_ms()) > 0:
    if count != seen:
        seen = count
        print("ngắt đếm được:", count)
    time.sleep_ms(20)
