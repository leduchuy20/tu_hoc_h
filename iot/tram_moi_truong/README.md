# Trạm môi trường phòng học (dự án của khoá IoT · Góc tự học)

ESP32 đo **nhiệt độ, độ ẩm (DHT22), ánh sáng (quang trở), CO₂ (giả lập bằng biến trở)**, tự bật quạt khi nóng
(có trễ), gửi dữ liệu qua **MQTT**; server Python lưu vào **SQLite**, vẽ **dashboard thời gian thực**, gửi
**cảnh báo** và gửi **lệnh** ngược về thiết bị. Chạy được mà **không cần mua phần cứng** (Wokwi hoặc chạy giả trên máy).

```
 ESP32 (Wokwi / board thật / chạy giả trên PC)          broker MQTT              máy bạn
 ┌─────────────────────────────┐  telemetry, status   ┌──────────┐  subscribe   ┌──────────────────────┐
 │ DHT22 · LDR · CO₂ · nút     │ ───────────────────▶ │          │ ───────────▶ │ server/app.py        │
 │ quạt (relay) · LED · OLED   │ ◀─────────────────── │  broker  │ ◀─────────── │ SQLite · quy tắc     │
 │ firmware/main.py            │   cmd, config        └──────────┘   publish    │ dashboard :8000      │
 └─────────────────────────────┘                                                └──────────────────────┘
```

![Dashboard](docs/dashboard.png)

## Thư mục

| Thư mục | Nội dung |
|---|---|
| `firmware/` | MicroPython cho ESP32: `main.py`, `config.py`, `sensors.py`, `actuators.py`, `net.py`, `filters.py`, `ssd1306.py` (driver MIT) |
| `firmware/buoc/` | Script nhỏ cho từng bài (nháy LED, nút, ADC, PWM, I2C, DHT22, relay, Wi-Fi/HTTP, MQTT, ngủ sâu) |
| `firmware_cpp/` | Bản Arduino C++ để đối chiếu (cùng chân, cùng topic, cùng JSON) |
| `wokwi/diagram.json` | Sơ đồ mạch cho Wokwi: ESP32 + DHT22 + quang trở + biến trở + relay + LED + nút + OLED |
| `host/` | Phần cứng GIẢ để chạy firmware trên máy tính (`machine`, `network`, `dht`, căn phòng mô phỏng) |
| `server/` | `app.py` (FastAPI), `bridge.py` (MQTT), `store.py` (SQLite), `rules.py` (cảnh báo), `static/index.html` (dashboard), `sim_device.py` (nhiều trạm giả) |
| `tests/` | 13 test: lọc / trễ, lưu trữ, quy tắc, và 1 test đầu-cuối qua broker thật |

## Chạy nhanh (không cần phần cứng)

```bash
pip install -r server/requirements.txt
# 1) Đặt tên riêng cho topic: broker công khai ai cũng đọc được
#    sửa TOPIC_PREFIX trong firmware/config.py, rồi tạo server/.env với cùng giá trị:
echo TOPIC_PREFIX=gth-iot/ten-cua-ban-7f3a > server/.env
# 2) Server + dashboard
python server/app.py                       # http://localhost:8000
# 3) Thiết bị: chọn MỘT trong ba
#    a) Wokwi: xem mục bên dưới
#    b) Chạy firmware thật trên máy với phần cứng giả:
python host/chay_tren_may.py               # kịch bản: TRAM_KICH_BAN=nong | mat_mang | loi_cam_bien
#    c) Nhiều trạm giả cùng lúc:
python server/sim_device.py --n 5
```

Không có Internet / muốn riêng tư: chạy broker trên máy (Mosquitto, hoặc `pip install amqtt` rồi `amqtt`),
đặt `MQTT_HOST=localhost` trong `server/.env` và `TRAM_CFG_MQTT_HOST=localhost` khi chạy `host/chay_tren_may.py`.

Lưu ý: amqtt 0.12 (dùng trong test) có lỗi gửi cả tin *retained* của topic không khớp cho người mới subscribe;
firmware và server đều tự lọc theo `TOPIC_PREFIX` nên không ảnh hưởng, nhưng dùng thật thì chọn Mosquitto.

## Chạy trên Wokwi (ESP32 ảo, miễn phí, trên trình duyệt)

1. Vào wokwi.com → **New Project → MicroPython on ESP32**.
2. Tab `diagram.json`: thay toàn bộ bằng `wokwi/diagram.json`. Nếu project mới tạo có dòng `"env": "micropython-…"`
   mới hơn, giữ dòng đó của Wokwi.
3. Tạo các file (nút ▾ cạnh tab → New file) và dán nội dung: `config.py`, `filters.py`, `sensors.py`,
   `actuators.py`, `net.py`, `ssd1306.py`, rồi `main.py`.
4. Sửa `TOPIC_PREFIX` trong `config.py` cho giống `server/.env`, bấm ▶. Bấm vào DHT22 để kéo nhiệt độ lên 31 °C:
   quạt (LED xanh dương qua relay) bật; kéo xuống 28 °C mới tắt.

Wokwi chạy trên máy chủ của Wokwi, ra Internet qua Wi-Fi ảo `Wokwi-GUEST`, nên không với tới `localhost` của bạn:
thiết bị và server gặp nhau ở broker công khai.

## Giao thức (topic `<TOPIC_PREFIX>/<thiết bị>/…`)

| Topic | Chiều | QoS / retain | Nội dung |
|---|---|---|---|
| `telemetry` | thiết bị → | 0 | `{"seq","boot","t","h","lux","co2","fan","mode","up","ts?","late?"}` |
| `status` | thiết bị → | 1, **retained** | `{"online":true,"fw":"1.0.0"}`; di chúc LWT: `{"online":false}` |
| `event` | thiết bị → | 1 | quạt đổi trạng thái, nút nhấn |
| `cmd` | → thiết bị | 1 | `{"id","fan":"auto|on|off","interval":giây,"reboot":true}` |
| `ack` | thiết bị → | 1 | `{"id","ok","fan","mode","interval"}`: xác nhận đã làm |
| `config` | → thiết bị | 1, **retained** | `{"fan_on","fan_off","interval"}`: cấu hình mong muốn |

## Kiểm tra đã làm (11/2026)

- Firmware `main.py` và mọi script `buoc/` đã chạy trên **MicroPython 1.30 (bản unix)** với phần cứng giả và
  thư viện `umqtt.simple` thật, qua broker MQTT thật trên máy: nhận đủ 31/31 bản tin dù mất Wi-Fi 25 giây
  (8 bản gửi trễ từ bộ đệm), broker phát di chúc khi rớt mạng.
- `pytest`: 13/13 qua (cần `pip install pytest amqtt` cho test đầu-cuối).
- Bản C++: kiểm tra cú pháp với header thật của PubSubClient, DHTesp, ArduinoJson 7.4 và phần lõi ESP32 giả lập;
  **chưa biên dịch bằng bộ công cụ ESP32 thật** và chưa nạp lên board.
- **Chưa chạy trên Wokwi và board thật** trong môi trường soạn khoá. Sơ đồ dùng đúng tên chân lấy từ mã nguồn
  wokwi-boards / wokwi-elements. Gửi Telegram (tuỳ chọn) chưa thử.
