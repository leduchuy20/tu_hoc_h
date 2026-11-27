# network GIẢ: Wi-Fi "nối được" sau ~0,8 giây; kịch bản mat_mang làm rớt mạng định kỳ.
import time
import world

STA_IF, AP_IF = 0, 1


class WLAN:
    def __init__(self, i=STA_IF):
        self._active = False
        self._t = None

    def active(self, a=None):
        if a is None:
            return self._active
        self._active = bool(a)

    def connect(self, ssid=None, key=None):
        self._t = time.ticks_ms()

    def disconnect(self):
        self._t = None

    def isconnected(self):
        if self._t is None or world.ROOM.net_down():
            return False
        return time.ticks_diff(time.ticks_ms(), self._t) > 800

    def ifconfig(self):
        return ("10.0.0.42", "255.255.255.0", "10.0.0.1", "8.8.8.8")

    def status(self, p=None):
        return -58 if p == "rssi" else 1010
