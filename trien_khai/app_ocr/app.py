"""Điểm vào khi chạy trên máy chủ / Docker:  uvicorn app:app --host 0.0.0.0 --port 7860"""
from ocr_service.api import app  # noqa: F401
