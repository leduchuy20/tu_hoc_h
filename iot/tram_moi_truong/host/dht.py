# dht GIẢ: DHT22 đọc từ căn phòng mô phỏng, có nhiễu và đôi khi lỗi như cảm biến thật.
import world


class DHT22:
    def __init__(self, pin):
        self.pin = pin
        self._t = self._h = None

    def measure(self):
        r = world.ROOM
        r.step()
        fail = 0.3 if world.SCEN == "loi_cam_bien" else 0.03
        if world.rnd() < fail:
            raise OSError(116)          # ETIMEDOUT: cảm biến không trả lời
        self._t = round(r.temp + world.gauss(0.15), 1)
        self._h = round(min(100, max(0, r.hum + world.gauss(0.8))), 1)
        if world.SCEN == "loi_cam_bien" and world.rnd() < 0.08:
            self._t = 85.0              # số vô lý: firmware phải tự loại

    def temperature(self):
        return self._t

    def humidity(self):
        return self._h


DHT11 = DHT22
