# umqtt.simple GIẢ cho Python thường (CPython): cùng giao diện với thư viện trên ESP32,
# bên dưới dùng paho-mqtt. Chỉ dùng khi chạy firmware bằng host/chay_tren_may.py.
import queue
import threading
import paho.mqtt.client as mqtt


class MQTTException(Exception):
    pass


class _Sock:
    def __init__(self, owner):
        self.owner = owner

    def close(self):                 # đóng "cứng" như khi mất sóng: broker sẽ phát di chúc (LWT)
        c = self.owner._c
        try:
            s = c.socket()
            if s:
                s.close()
        except Exception:
            pass
        c.loop_stop()


class MQTTClient:
    def __init__(self, client_id, server, port=0, user=None, password=None, keepalive=0, ssl=None, ssl_params={}):
        self.cid = client_id if isinstance(client_id, str) else client_id.decode()
        self.server, self.port = server, port or 1883
        self.user, self.pswd, self.keepalive = user, password, keepalive or 60
        self.cb = None
        self.lw = None
        self.q = queue.Queue()
        self.ok = threading.Event()
        self.dead = False
        self._c = None
        self.sock = _Sock(self)

    def set_callback(self, f):
        self.cb = f

    def set_last_will(self, topic, msg, retain=False, qos=0):
        self.lw = (topic, msg, retain, qos)

    def connect(self, clean_session=True, timeout=None):
        c = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=self.cid, clean_session=clean_session)
        if self.user:
            c.username_pw_set(self.user, self.pswd)
        if self.lw:
            t, m, r, q = self.lw
            c.will_set(t, m, qos=q, retain=r)
        c.on_connect = lambda *a: self.ok.set()
        c.on_disconnect = lambda *a: setattr(self, "dead", True)
        c.on_message = lambda cl, u, m: self.q.put((m.topic.encode(), m.payload))
        self._c = c
        try:
            c.connect(self.server, self.port, self.keepalive)
        except Exception as e:
            raise OSError(str(e))
        c.loop_start()
        if not self.ok.wait(timeout or 8):
            c.loop_stop()
            raise OSError("MQTT CONNECT timeout")
        return 0

    def _check(self):
        if self.dead:
            raise OSError(-1)

    def publish(self, topic, msg, retain=False, qos=0):
        self._check()
        info = self._c.publish(topic if isinstance(topic, str) else topic.decode(), msg, qos=qos, retain=retain)
        if qos:
            info.wait_for_publish(5)

    def subscribe(self, topic, qos=0):
        self._check()
        self._c.subscribe(topic if isinstance(topic, str) else topic.decode(), qos)

    def check_msg(self):
        self._check()
        while not self.q.empty():
            t, m = self.q.get()
            if self.cb:
                self.cb(t, m)

    def wait_msg(self):
        t, m = self.q.get()
        if self.cb:
            self.cb(t, m)

    def ping(self):
        self._check()

    def disconnect(self):
        if self._c:
            self._c.disconnect()
            self._c.loop_stop()
