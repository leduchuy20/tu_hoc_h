# Image chạy dịch vụ OCR (API FastAPI + trang web nhỏ). Không có torch, không có GPU: ~ vài trăm MB.
#   docker build -t ocr-vi .
#   docker run --rm -p 7860:7860 ocr-vi            → http://localhost:7860
FROM python:3.12-slim

# Không tạo file .pyc, log ra ngay (không bị giữ trong bộ đệm khi container bị dừng)
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_NO_CACHE_DIR=1

# Chạy bằng người dùng thường (uid 1000, như Hugging Face Spaces yêu cầu), không chạy bằng root
RUN useradd -m -u 1000 user
WORKDIR /home/user/app

# Cài thư viện TRƯỚC khi chép code: code đổi thường xuyên, thư viện ít đổi → Docker dùng lại lớp (layer) đã cache
COPY --chown=user requirements.txt .
RUN pip install -r requirements.txt

COPY --chown=user ocr_service ./ocr_service
COPY --chown=user models ./models
COPY --chown=user app.py .
USER user

# Nền tảng triển khai thường truyền cổng qua biến PORT (Render); Hugging Face dùng 7860
ENV PORT=7860 OCR_THREADS=1
EXPOSE 7860
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD python -c "import os, urllib.request; urllib.request.urlopen(f'http://127.0.0.1:{os.environ.get(\"PORT\", \"7860\")}/health', timeout=4)"
CMD ["sh", "-c", "uvicorn app:app --host 0.0.0.0 --port ${PORT} --workers 1"]
