# Bài 6 · ADC: đọc điện áp từ module quang trở rồi đổi ra lux.
# Chân AO → GPIO34 (ADC1: vẫn dùng được khi bật Wi-Fi). VCC module = 3,3 V.
from machine import Pin, ADC
import time

adc = ADC(Pin(34))
adc.atten(ADC.ATTN_11DB)                  # suy giảm 11 dB: đo được tới ~2,45 V tuyến tính (tối đa chân 3,6 V)
VREF, R_FIXED, RL10, GAMMA = 3.3, 10000, 50, 0.7

for i in range(10):
    raw = adc.read_u16()                  # 0..65535 (bên trong là 12 bit: 0..4095)
    v = raw * VREF / 65535                # trên board thật nên dùng adc.read_uv() / 1e6 (đã hiệu chuẩn)
    if v < VREF - 0.01:
        r = R_FIXED * v / (VREF - v)      # cầu chia áp: V = VCC · R_LDR / (R_LDR + 10k)
        lux = (RL10 * 1000 * 10 ** GAMMA / max(r, 1)) ** (1 / GAMMA)
    else:
        lux = 0
    print("raw=%5d  V=%.3f  lux=%.0f" % (raw, v, lux))
    time.sleep(1)
