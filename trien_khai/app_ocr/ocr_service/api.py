"""API HTTP cho dịch vụ OCR (FastAPI).

    uvicorn ocr_service.api:app --host 0.0.0.0 --port 7860
    → mở http://localhost:7860 (giao diện) hoặc http://localhost:7860/docs (tài liệu API tự sinh)

Các quyết định đáng chú ý:
- Mô hình nạp MỘT lần lúc khởi động (lifespan), không nạp lại mỗi request.
- Endpoint là `def` thường (không `async def`): suy luận tốn CPU, FastAPI sẽ chạy nó trong threadpool nên không
  chặn vòng lặp sự kiện; `async def` mà làm việc nặng sẽ làm MỌI request khác phải chờ.
- Kiểm tra đầu vào trước khi tốn công: kích thước file, loại file, số pixel → trả mã lỗi HTTP rõ ràng.
"""
from __future__ import annotations

import io
import time
import uuid
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, File, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from PIL import Image, UnidentifiedImageError
from pydantic import BaseModel

from . import __version__
from .config import get_settings
from .engine import OcrEngine
from .monitor import Monitor

S = get_settings()
STATE: dict = {}


@asynccontextmanager
async def lifespan(app: FastAPI):
    eng = OcrEngine(S.model_path, threads=S.threads)
    STATE["engine"], STATE["monitor"] = eng, Monitor(S.log_path, low_conf=S.low_conf)
    STATE["warmup_ms"] = round(eng.warmup(), 1)
    yield
    STATE.clear()


app = FastAPI(title="OCR dòng chữ tiếng Việt", version=__version__, lifespan=lifespan,
              description="Mô hình CRNN + CTC (khoá Train model, dự án OCR) chạy bằng ONNX Runtime.")


class Line(BaseModel):
    text: str
    confidence: float
    min_char_conf: float
    box: list[int] | None = None
    low_confidence: bool


class OcrResponse(BaseModel):
    lines: list[Line]
    text: str
    ms: float
    model: str
    request_id: str


def load_image(raw: bytes) -> Image.Image:
    if len(raw) == 0:
        raise HTTPException(400, "File rỗng.")
    if len(raw) > S.max_bytes:
        raise HTTPException(413, f"File quá lớn ({len(raw) / 1e6:.1f} MB), tối đa {S.max_bytes / 1e6:.0f} MB.")
    try:
        img = Image.open(io.BytesIO(raw))
        if img.width * img.height > S.max_pixels:          # kiểm tra TRƯỚC khi giải nén toàn bộ ảnh
            raise HTTPException(413, f"Ảnh quá lớn ({img.width}×{img.height} pixel).")
        img.load()
    except (UnidentifiedImageError, OSError):
        raise HTTPException(415, "Không đọc được ảnh. Hãy gửi PNG, JPEG hoặc WebP.")
    if min(img.size) < 8:
        raise HTTPException(400, "Ảnh quá nhỏ.")
    return img.convert("RGB")


def respond(kind: str, raw: bytes, request: Request) -> OcrResponse:
    t = time.perf_counter()
    rid = request.headers.get("x-request-id") or uuid.uuid4().hex[:12]
    eng: OcrEngine = STATE["engine"]
    mon: Monitor = STATE["monitor"]
    try:
        img = load_image(raw)
        res = eng.read_lines([img]) if kind == "line" else eng.read_page(img, S.max_lines)
    except HTTPException as e:
        mon.record(rid=rid, route=kind, status=e.status_code, ms=round((time.perf_counter() - t) * 1000, 2), bytes=len(raw), error=e.detail)
        raise
    ms = round((time.perf_counter() - t) * 1000, 2)
    lines = [Line(text=r.text, confidence=r.confidence, min_char_conf=r.min_char_conf, box=list(r.box) if r.box else None,
                  low_confidence=r.confidence < S.low_conf or r.min_char_conf < S.low_char) for r in res]
    mon.record(rid=rid, route=kind, status=200, ms=ms, bytes=len(raw), w=img.width, h=img.height,
               n_lines=len(lines), chars=sum(len(l.text) for l in lines), confs=[l.confidence for l in lines])
    return OcrResponse(lines=lines, text="\n".join(l.text for l in lines), ms=ms, model=f"{eng.meta['name']}@{eng.meta['version']}", request_id=rid)


@app.post("/v1/ocr/line", response_model=OcrResponse, summary="Đọc ảnh MỘT dòng chữ đã cắt sẵn")
def ocr_line(request: Request, file: UploadFile = File(...)):
    return respond("line", file.file.read(S.max_bytes + 1), request)


@app.post("/v1/ocr/page", response_model=OcrResponse, summary="Đọc cả trang: tự tách dòng rồi đọc từng dòng")
def ocr_page(request: Request, file: UploadFile = File(...)):
    return respond("page", file.file.read(S.max_bytes + 1), request)


@app.get("/health", summary="Kiểm tra sống: dùng cho Docker HEALTHCHECK / nền tảng triển khai")
def health():
    ok = "engine" in STATE
    return JSONResponse({"status": "ok" if ok else "starting", "version": __version__}, status_code=200 if ok else 503)


@app.get("/v1/info", summary="Thông tin mô hình đang chạy")
def info():
    eng: OcrEngine = STATE["engine"]
    return {"model_file": eng.model_file, "meta": eng.meta, "warmup_ms": STATE.get("warmup_ms"), "max_bytes": S.max_bytes}


@app.get("/metrics", summary="Số liệu vận hành gần đây: số request, lỗi, độ trễ p50/p95, độ tin cậy")
def metrics():
    return STATE["monitor"].snapshot()


app.mount("/static", StaticFiles(directory=Path(__file__).with_name("static")), name="static")


@app.get("/", include_in_schema=False)
def home():
    return FileResponse(Path(__file__).with_name("static") / "index.html")
