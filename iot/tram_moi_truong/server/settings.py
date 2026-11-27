# Cấu hình server, đọc từ biến môi trường (hoặc file .env cạnh file này). Đặt TOPIC_PREFIX GIỐNG firmware.
import os
from pathlib import Path

HERE = Path(__file__).resolve().parent
_env = HERE / ".env"
if _env.exists():
    for line in _env.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())

MQTT_HOST = os.getenv("MQTT_HOST", "broker.hivemq.com")
MQTT_PORT = int(os.getenv("MQTT_PORT", "1883"))
MQTT_USER = os.getenv("MQTT_USER") or None
MQTT_PASS = os.getenv("MQTT_PASS") or None
TOPIC_PREFIX = os.getenv("TOPIC_PREFIX", "gth-iot/doi-ten-nay")
DB_PATH = os.getenv("DB_PATH", str(HERE / "data" / "tram.db"))
OFFLINE_AFTER_S = int(os.getenv("OFFLINE_AFTER_S", "45"))     # im lặng quá lâu → coi là mất kết nối
CMD_TIMEOUT_S = float(os.getenv("CMD_TIMEOUT_S", "5"))
TELEGRAM_TOKEN = os.getenv("TELEGRAM_TOKEN") or None           # tuỳ chọn: gửi cảnh báo qua Telegram
TELEGRAM_CHAT = os.getenv("TELEGRAM_CHAT") or None
