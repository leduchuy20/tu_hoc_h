"""Chạy firmware MicroPython ngay trên máy tính bằng Python thường, với phần cứng GIẢ (host/).

    python host/chay_tren_may.py                         # chạy firmware/main.py
    python host/chay_tren_may.py firmware/buoc/b05_nut_nhan.py
    TRAM_KICH_BAN=nong TRAM_TUA=40 python host/chay_tren_may.py   (Windows PowerShell: $env:TRAM_KICH_BAN="nong")

Vì sao làm được? Firmware chỉ nói chuyện với phần cứng qua vài module: machine, network, dht, umqtt.
Thay các module đó bằng bản giả là chạy được logic thật: kết nối broker thật, gửi MQTT thật.
Cần: pip install paho-mqtt. Thứ KHÔNG kiểm tra được ở đây: thời gian thực của chip, bộ nhớ, ngắt thật.
"""
import os
import runpy
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

# MicroPython có thêm vài hàm thời gian mà Python thường không có: tự bổ sung
_t0 = time.monotonic()
time.ticks_ms = lambda: int((time.monotonic() - _t0) * 1000)
time.ticks_us = lambda: int((time.monotonic() - _t0) * 1000000)
time.ticks_diff = lambda a, b: a - b
time.ticks_add = lambda a, b: a + b
time.sleep_ms = lambda ms: time.sleep(ms / 1000)
time.sleep_us = lambda us: time.sleep(us / 1000000)

sys.path[:0] = [os.path.join(HERE, "cpython"), HERE, os.path.join(ROOT, "firmware")]
# Ghi đè cấu hình không cần sửa file: TRAM_CFG_MQTT_HOST=localhost, TRAM_CFG_PUBLISH_MS=2000 …
import config  # noqa: E402  (firmware/config.py)
for k, v in os.environ.items():
    if k.startswith("TRAM_CFG_"):
        name = k[9:]
        old = getattr(config, name, None)
        setattr(config, name, type(old)(v) if isinstance(old, (int, float)) and not isinstance(old, bool) else (None if v == "" else v))
        print("[host] config.%s = %r" % (name, getattr(config, name)))

target = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "firmware", "main.py")
print("[host] chạy", os.path.relpath(target, ROOT), "· kịch bản", os.getenv("TRAM_KICH_BAN") or "binh_thuong")
try:
    runpy.run_path(target, run_name="__main__")
except KeyboardInterrupt:
    print("\n[host] dừng.")
