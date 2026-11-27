# Bài 8 · I2C: dò thiết bị trên bus rồi viết chữ lên màn OLED SSD1306 (địa chỉ 0x3C).
# OLED: SDA → GPIO21, SCL → GPIO22, VCC 3,3 V. Cần file ssd1306.py cùng thư mục (có sẵn trong firmware/).
from machine import Pin, I2C

i2c = I2C(0, sda=Pin(21), scl=Pin(22), freq=400000)
found = i2c.scan()
print("Thiết bị I2C:", [hex(a) for a in found])     # mỗi thiết bị có một địa chỉ 7 bit riêng

if 0x3C in found:
    from ssd1306 import SSD1306_I2C
    oled = SSD1306_I2C(128, 64, i2c)
    oled.fill(0)
    oled.text("Xin chao I2C!", 0, 0)                 # font có sẵn không có dấu tiếng Việt
    oled.text("2 day: SDA, SCL", 0, 16)
    oled.rect(0, 40, 128, 20, 1)
    oled.fill_rect(2, 42, 80, 16, 1)
    oled.show()
else:
    print("Không thấy 0x3C: kiểm tra dây SDA / SCL, nguồn, hoặc địa chỉ (một số màn là 0x3D)")
