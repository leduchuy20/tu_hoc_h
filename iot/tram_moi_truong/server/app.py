"""Server của trạm môi trường: MQTT → SQLite → API + dashboard thời gian thực.

    pip install -r requirements.txt
    python app.py                 → mở http://localhost:8000
"""
import asyncio
import csv
import io
import json
import time
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse, StreamingResponse, PlainTextResponse
from pydantic import BaseModel, Field

import settings as S
from store import Store
from rules import Rules
from bridge import Bridge

STATIC = Path(__file__).parent / "static"
CLIENTS = set()                         # hàng đợi của từng trình duyệt đang mở dashboard
STATE = {}


def emit(ev):
    """Gọi từ luồng MQTT: chuyển sự kiện sang vòng lặp asyncio của web server một cách an toàn."""
    loop = STATE.get("loop")
    if not loop:
        return
    for q in list(CLIENTS):
        loop.call_soon_threadsafe(q.put_nowait, ev)


@asynccontextmanager
async def lifespan(app):
    STATE["loop"] = asyncio.get_running_loop()
    store = Store(S.DB_PATH)
    bridge = Bridge(store, Rules(S.OFFLINE_AFTER_S), emit)
    bridge.start()
    STATE.update(store=store, bridge=bridge)
    yield
    bridge.stop()


app = FastAPI(title="Trạm môi trường", lifespan=lifespan)


class Cmd(BaseModel):
    device: str
    fan: str | None = Field(None, pattern="^(auto|on|off)$")
    interval: int | None = Field(None, ge=2, le=600)
    reboot: bool | None = None


class Config(BaseModel):
    device: str
    fan_on: float = Field(30.0, ge=15, le=45)
    fan_off: float = Field(28.5, ge=15, le=45)
    interval: int = Field(10, ge=2, le=600)


@app.get("/")
def index():
    return FileResponse(STATIC / "index.html")


@app.get("/health")
def health():
    b = STATE["bridge"]
    return {"mqtt": b.connected, "broker": S.MQTT_HOST, "prefix": S.TOPIC_PREFIX, **b.stats}


@app.get("/api/devices")
def devices():
    return STATE["store"].devices()


@app.get("/api/series")
def series(device: str, metric: str = "t", minutes: int = 60, bucket: int = 30):
    try:
        return STATE["store"].series(device, metric, minutes, max(1, bucket))
    except ValueError:
        raise HTTPException(400, "metric phải là t, h, lux hoặc co2")


@app.get("/api/alerts")
def alerts(active: bool = False):
    return STATE["store"].alerts(active)


@app.get("/api/events")
def events(device: str | None = None, limit: int = 30):
    return STATE["store"].events(device, limit)


@app.get("/api/quality")
def quality(device: str):
    return STATE["store"].gaps(device)


@app.post("/api/cmd")
def cmd(c: Cmd):
    payload = c.model_dump(exclude_none=True, exclude={"device"})
    if not payload:
        raise HTTPException(400, "lệnh rỗng")
    ok, ack = STATE["bridge"].command(c.device, payload)
    if not ok:
        raise HTTPException(504, "Thiết bị không xác nhận trong %g giây (mất mạng, đang ngủ hoặc sai tên)" % S.CMD_TIMEOUT_S)
    return ack


@app.put("/api/config")
def config(c: Config):
    if c.fan_off >= c.fan_on:
        raise HTTPException(400, "Ngưỡng tắt phải nhỏ hơn ngưỡng bật")
    cfg = c.model_dump(exclude={"device"})
    STATE["bridge"].set_config(c.device, cfg)
    return {"ok": True, "retained": cfg}


@app.get("/api/export.csv", response_class=PlainTextResponse)
def export(device: str):
    rows = STATE["store"].readings(device)
    f = io.StringIO()
    w = csv.writer(f)
    w.writerow(["time", "seq", "t", "h", "lux", "co2", "fan", "late"])
    for r in rows:
        w.writerow([time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(r["ts"])), r["seq"], r["t"], r["h"], r["lux"], r["co2"], r["fan"], r["late"]])
    return f.getvalue()


@app.get("/api/stream")
async def stream():
    """Server-Sent Events: trình duyệt mở MỘT kết nối, server đẩy dữ liệu mới xuống ngay khi có."""
    q = asyncio.Queue()
    CLIENTS.add(q)

    async def gen():
        try:
            yield "retry: 3000\n\n"
            while True:
                try:
                    ev = await asyncio.wait_for(q.get(), 15)
                    yield "data: %s\n\n" % json.dumps(ev, ensure_ascii=False)
                except asyncio.TimeoutError:
                    yield ": ping\n\n"          # giữ kết nối sống qua proxy
        finally:
            CLIENTS.discard(q)
    return StreamingResponse(gen(), media_type="text/event-stream")


if __name__ == "__main__":
    import uvicorn
    print("Broker:", S.MQTT_HOST, "· prefix:", S.TOPIC_PREFIX, "· dashboard: http://localhost:8000")
    uvicorn.run(app, host="127.0.0.1", port=8000)
