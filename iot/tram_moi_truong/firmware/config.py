# Cấu hình của trạm. Mọi thứ hay phải đổi nằm ở đây, code khác chỉ đọc.
# Trên Wokwi: dùng nguyên Wi-Fi "Wokwi-GUEST" (mạng ảo, không mật khẩu).
WIFI_SSID = "Wokwi-GUEST"
WIFI_PASS = ""

# Broker MQTT. broker.hivemq.com là broker CÔNG KHAI miễn phí: ai cũng đọc / ghi được mọi topic.
# Chỉ dùng để học, không gửi dữ liệu thật hay bí mật. Chạy Mosquitto trên máy nếu muốn riêng tư (Bài 19).
MQTT_HOST = "broker.hivemq.com"
MQTT_PORT = 1883
MQTT_USER = None
MQTT_PASS = None
MQTT_KEEPALIVE = 30            # giây; broker coi thiết bị đã chết nếu im lặng quá 1,5 lần số này

# ĐỔI chuỗi này thành tên riêng của bạn (vd "gth-iot/huy-7f3a"), và đặt GIỐNG HỆT trong server/.env
TOPIC_PREFIX = "gth-iot/doi-ten-nay"
DEVICE_ID = None               # None = tự sinh từ mã chip: "tram-xxxxxx"
FW_VERSION = "1.0.0"

# Chân GPIO (ESP32 DevKitC). Xem lý do chọn chân ở Bài 3.
PIN_DHT = 27                   # DHT22 (dữ liệu 1 dây)
PIN_LDR = 34                   # quang trở, chân AO → ADC1 (vẫn đọc được khi bật Wi-Fi)
PIN_CO2 = 35                   # biến trở giả lập cảm biến CO2 analog → ADC1
PIN_BUTTON = 4                 # nút nhấn nối xuống GND, dùng pull-up trong chip
PIN_FAN = 26                   # chân IN của module relay điều khiển quạt
FAN_ACTIVE_HIGH = True         # relay đóng khi IN = 1? Module thật có loại kích mức thấp: thấy chạy ngược thì đổi False
PIN_LED = 18                   # LED trạng thái (qua điện trở 220 Ω)
PIN_SDA = 21                   # I2C cho màn OLED SSD1306 (không bắt buộc)
PIN_SCL = 22

ADC_CALIBRATED = False         # True: dùng read_uv() đã hiệu chuẩn (nên dùng trên board thật)

# Nhịp làm việc (mili giây)
SAMPLE_MS = 2000               # DHT22 chỉ đo được tối đa 1 lần / 2 giây
PUBLISH_MS = 10000             # gửi 1 bản tin / 10 giây (trung vị các mẫu trong khoảng đó)

# Điều khiển quạt có trễ: bật khi >= FAN_ON_C, chỉ tắt khi <= FAN_OFF_C
FAN_ON_C = 30.0
FAN_OFF_C = 28.5

BUFFER_MAX = 60                # mất mạng: giữ tối đa 60 bản tin (10 phút) trong RAM, quá thì bỏ bản cũ nhất
WDT_MS = 15000                 # watchdog: treo quá 15 giây thì tự khởi động lại; 0 = tắt
