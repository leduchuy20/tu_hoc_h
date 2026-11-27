"""Kiểm thử API qua TestClient (không cần mở cổng mạng)."""
import io
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from ocr_service.api import app

ROOT = Path(__file__).resolve().parents[1]


@pytest.fixture(scope="module")
def client():
    with TestClient(app) as c:                      # "with" để chạy lifespan: nạp mô hình một lần
        yield c


def png(w=200, h=40, color="white") -> bytes:
    b = io.BytesIO(); Image.new("RGB", (w, h), color).save(b, "PNG"); return b.getvalue()


def test_health_and_info(client):
    assert client.get("/health").json()["status"] == "ok"
    meta = client.get("/v1/info").json()["meta"]
    assert meta["input"]["height"] == 32 and meta["version"]


def test_page_ok(client):
    r = client.post("/v1/ocr/page", files={"file": ("trang.png", (ROOT / "samples" / "trang_mau.png").read_bytes(), "image/png")})
    assert r.status_code == 200
    j = r.json()
    assert len(j["lines"]) == 9 and "Thông báo" in j["text"] and j["ms"] > 0 and j["request_id"]


@pytest.mark.parametrize("payload,code", [
    (b"", 400),                                 # file rỗng
    (b"day khong phai anh", 415),               # không phải ảnh
    (png(4, 4), 400),                           # ảnh quá nhỏ
], ids=["file-rong", "khong-phai-anh", "anh-qua-nho"])
def test_bad_inputs(client, payload, code):
    assert client.post("/v1/ocr/line", files={"file": ("x.png", payload, "image/png")}).status_code == code


def test_too_large(client, monkeypatch):
    import ocr_service.api as api
    monkeypatch.setattr(api, "S", api.S.__class__(max_bytes=1000))
    assert client.post("/v1/ocr/line", files={"file": ("x.png", png(800, 400), "image/png")}).status_code == 413


def test_metrics_count_errors(client):
    m = client.get("/metrics").json()
    assert m["requests"] >= 4 and m["errors"] >= 3 and m["latency_ms"]["p50"] is not None
