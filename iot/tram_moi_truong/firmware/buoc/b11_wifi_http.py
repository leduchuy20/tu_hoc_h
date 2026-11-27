# Bài 11 · Wi-Fi, giờ chuẩn (NTP) và gọi một API HTTP: lấy nhiệt độ ngoài trời Hà Nội từ Open-Meteo.
import network
import time

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect("Wokwi-GUEST", "")          # board thật: tên và mật khẩu Wi-Fi nhà bạn (chỉ 2,4 GHz)
t0 = time.ticks_ms()
while not wlan.isconnected():
    if time.ticks_diff(time.ticks_ms(), t0) > 15000:
        raise SystemExit("Không nối được Wi-Fi sau 15 giây")
    time.sleep_ms(200)
print("Wi-Fi OK, IP:", wlan.ifconfig()[0])

try:
    import ntptime
    ntptime.settime()                     # đồng hồ chip đặt theo giờ UTC
    y, mo, d, hh, mm = time.gmtime(time.time() + 7 * 3600)[:5]     # UTC+7, không có giờ mùa hè
    print("Giờ Việt Nam: %02d:%02d %02d/%02d/%d" % (hh, mm, d, mo, y))
except Exception as e:
    print("NTP lỗi:", e)

try:
    import requests                       # MicroPython có sẵn module requests (bản rút gọn)
    url = "https://api.open-meteo.com/v1/forecast?latitude=21.03&longitude=105.85&current=temperature_2m,relative_humidity_2m"
    r = requests.get(url)
    data = r.json()
    r.close()                             # luôn đóng: RAM của chip rất ít
    cur = data["current"]
    print("Ngoài trời Hà Nội: %.1f °C, %d %%" % (cur["temperature_2m"], cur["relative_humidity_2m"]))
except Exception as e:
    print("Gọi API lỗi:", e)
