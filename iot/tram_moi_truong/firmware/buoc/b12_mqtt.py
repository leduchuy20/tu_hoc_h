# Bài 12 · MQTT tối giản: gửi nhiệt độ, nhận lệnh bật / tắt LED.
# Xem bằng MQTT Explorer hoặc https://www.hivemq.com/demos/websocket-client/ (subscribe topic bên dưới).
import network
import time
import json
import dht
from machine import Pin
from umqtt.simple import MQTTClient

PREFIX = "gth-iot/doi-ten-nay/demo"       # ĐỔI thành chuỗi riêng: broker công khai, ai cũng thấy
led = Pin(18, Pin.OUT)
s = dht.DHT22(Pin(27))

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect("Wokwi-GUEST", "")
while not wlan.isconnected():
    time.sleep_ms(200)


def on_msg(topic, msg):                    # được gọi bên trong check_msg()
    print("nhận", topic, msg)
    if msg == b"on":
        led.on()
    elif msg == b"off":
        led.off()


c = MQTTClient("demo-%d" % time.ticks_ms(), "broker.hivemq.com", keepalive=30)
c.set_callback(on_msg)
c.connect()
c.subscribe(PREFIX + "/led")
print("Đã nối broker. Gửi 'on' / 'off' vào", PREFIX + "/led")

last = 0
for i in range(600):
    c.check_msg()                          # không chặn: có tin thì gọi on_msg
    if time.ticks_diff(time.ticks_ms(), last) > 5000:
        last = time.ticks_ms()
        try:
            s.measure()
            payload = json.dumps({"t": s.temperature(), "h": s.humidity()})
            c.publish(PREFIX + "/nhiet", payload)
            print("gửi", payload)
        except OSError as e:
            print("DHT lỗi", e)
    time.sleep_ms(100)
c.disconnect()
