"""Cấu hình đọc từ biến môi trường: cùng một code chạy được trên máy bạn, trong Docker, trên Render / Hugging Face
mà không phải sửa file. (Nguyên tắc "config in the environment" của 12-factor app.)"""
from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _int(name: str, default: int) -> int:
    v = os.environ.get(name)
    return int(v) if v not in (None, "") else default


@dataclass(frozen=True)
class Settings:
    model_path: Path = field(default_factory=lambda: Path(os.environ.get("OCR_MODEL", ROOT / "models" / "ocr_crnn.onnx")))
    threads: int = field(default_factory=lambda: _int("OCR_THREADS", 0))            # 0 = để ONNX Runtime tự chọn
    max_bytes: int = field(default_factory=lambda: _int("OCR_MAX_BYTES", 5_000_000))   # từ chối file > 5 MB
    max_pixels: int = field(default_factory=lambda: _int("OCR_MAX_PIXELS", 12_000_000))  # chống "bom giải nén"
    max_lines: int = field(default_factory=lambda: _int("OCR_MAX_LINES", 80))
    log_path: str = field(default_factory=lambda: os.environ.get("OCR_LOG", ""))      # trống = chỉ in ra stdout
    low_conf: float = field(default_factory=lambda: float(os.environ.get("OCR_LOW_CONF", "0.80")))      # độ tin cậy TB của dòng
    low_char: float = field(default_factory=lambda: float(os.environ.get("OCR_LOW_CHAR", "0.60")))      # ký tự kém chắc nhất


def get_settings() -> Settings:
    return Settings()
