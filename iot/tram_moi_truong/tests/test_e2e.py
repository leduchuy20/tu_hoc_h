# Kiểm thử đầu-cuối: broker MQTT thật (amqtt, chạy cục bộ) + firmware chạy trên máy + server.
# Bỏ qua nếu chưa cài amqtt:  pip install amqtt
import json
import os
import shutil
import socket
import subprocess
import sys
import time
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
pytestmark = pytest.mark.skipif(shutil.which("amqtt") is None, reason="cần amqtt (pip install amqtt)")


def free_port():
    s = socket.socket()
    s.bind(("127.0.0.1", 0))
    p = s.getsockname()[1]
    s.close()
    return p


def wait(cond, sec):
    end = time.time() + sec
    while time.time() < end:
        if cond():
            return True
        time.sleep(0.2)
    return False


def test_firmware_server_qua_broker_that(tmp_path, monkeypatch):
    port = free_port()
    (tmp_path / "b.yaml").write_text(f"listeners:\n  default:\n    type: tcp\n    bind: 127.0.0.1:{port}\n")
    broker = subprocess.Popen(["amqtt", "-c", str(tmp_path / "b.yaml")], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    env = dict(os.environ, TRAM_CFG_MQTT_HOST="127.0.0.1", TRAM_CFG_MQTT_PORT=str(port), TRAM_CFG_TOPIC_PREFIX="t/e2e",
               TRAM_CFG_DEVICE_ID="tram-test", TRAM_CFG_PUBLISH_MS="2000", TRAM_CFG_WDT_MS="0", TRAM_TUA="60")
    fw = None
    try:
        assert wait(lambda: socket.socket().connect_ex(("127.0.0.1", port)) == 0, 10)
        import settings as S
        monkeypatch.setattr(S, "MQTT_HOST", "127.0.0.1")
        monkeypatch.setattr(S, "MQTT_PORT", port)
        monkeypatch.setattr(S, "TOPIC_PREFIX", "t/e2e")
        from store import Store
        from rules import Rules
        from bridge import Bridge
        store, events = Store(":memory:"), []
        br = Bridge(store, Rules(), events.append)
        br.start()
        assert wait(lambda: br.connected, 10)
        fw = subprocess.Popen([sys.executable, str(ROOT / "host" / "chay_tren_may.py")], env=env, cwd=ROOT,
                              stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
        assert wait(lambda: len(store.readings("tram-test")) >= 3, 30), "không nhận được telemetry"
        devs = {d["device"]: d for d in store.devices()}
        assert devs["tram-test"]["online"] == 1 and devs["tram-test"]["fw"] == "1.0.0"
        ok, ack = br.command("tram-test", {"fan": "on"})
        assert ok and ack["ok"] and ack["mode"] == "on" and ack["fan"] == 1
        fw.kill()                                         # "rút điện" thiết bị → broker phát di chúc
        assert wait(lambda: any(e["type"] == "status" and not e["online"] for e in events), 15), "không thấy LWT"
        assert store.gaps("tram-test")["lost"] == 0
        br.stop()
    finally:
        if fw and fw.poll() is None:
            fw.kill()
        broker.terminate()
