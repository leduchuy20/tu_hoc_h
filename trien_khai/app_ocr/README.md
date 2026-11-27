---
title: OCR dòng chữ tiếng Việt
emoji: 🔠
colorFrom: green
colorTo: gray
sdk: gradio
sdk_version: 6.32.0
python_version: "3.12"
app_file: app_gradio.py
pinned: false
---

# App OCR: đưa mô hình OCR tiếng Việt vào dùng thật

Dự án thực hành của khoá **Triển khai mô hình** (Góc tự học), nối tiếp dự án OCR của khoá *Train model*.
Từ một file `best.pt` trong notebook tới một dịch vụ có API, trang web, kiểm thử, Docker, log và cảnh báo lệch dữ liệu.

(Khối `---` ở đầu file là cấu hình cho Hugging Face Spaces kiểu Gradio; GitHub hiển thị nó thành một bảng nhỏ, cứ để nguyên.)

## Chạy thử trên máy (không cần GPU, không cần torch)

```bash
pip install -r requirements-dev.txt
python -m pytest -q                          # 12 kiểm thử, vài giây
uvicorn app:app --port 7860                  # API + trang web: http://localhost:7860, tài liệu API: /docs
python app_gradio.py                         # hoặc: giao diện Gradio
```

Gọi API từ code:

```bash
curl -F "file=@samples/trang_mau.png" http://localhost:7860/v1/ocr/page
```

## Từ mô hình của bạn tới dịch vụ

```bash
# 1) ở nơi đã train (Colab): xuất ONNX + kiểm tra khớp PyTorch
python scripts/export_onnx.py --run ../../train_model/du_an_ocr/runs/crnn_base_s42 --src ../../train_model/du_an_ocr/src --version 1.1.0
# 2) (tuỳ chọn) lượng tử hoá int8, so CER + tốc độ
python scripts/quantize.py
# 3) đo tốc độ, thử lệch tiền xử lý, kiểm thử
python scripts/benchmark.py
python scripts/skew_check.py
python -m pytest -q
# 4) chạy, bắn tải, xem số liệu
uvicorn app:app --port 7860
python scripts/load_test.py --users 1,4,8
# 5) giám sát: ghi log, giả lập ảnh xấu đi, báo cáo lệch
OCR_LOG=logs/requests.jsonl uvicorn app:app --port 7860
python scripts/simulate_traffic.py && python scripts/drift_report.py logs/requests.jsonl --split-id w2-
```

## Đưa lên mạng

| Cách | Chi phí | Ghi chú |
|---|---|---|
| **Render**, Docker (`Dockerfile`, `render.yaml`) | Free: 512 MB RAM, 0,1 CPU | Ngủ sau 15 phút không dùng, thức dậy ~1 phút. API + trang web. |
| **Hugging Face Spaces**, Gradio (`app_gradio.py`, khối cấu hình ở đầu README) | Gradio / Docker Spaces cần gói trả phí; tài khoản miễn phí (≥ 30 ngày, đã xác minh email) được tối đa 2 Space ZeroGPU | Chọn phần cứng ZeroGPU khi tạo Space. Code này chỉ dùng CPU. |
| `python app_gradio.py --share` | Miễn phí | Link công khai tạm thời do Gradio cấp, máy bạn phải bật. |

Chính sách của các nền tảng đổi thường xuyên (thông tin trên kiểm tra 11/2026): đọc lại trang giá trước khi deploy.

## Cấu hình (biến môi trường)

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `OCR_MODEL` | `models/ocr_crnn.onnx` | file mô hình (đổi sang `.int8.onnx` để nhẹ hơn) |
| `OCR_THREADS` | 0 (tự chọn) | số luồng ONNX Runtime; máy chủ nhỏ nên đặt 1 |
| `OCR_MAX_BYTES` | 5000000 | từ chối file lớn hơn (HTTP 413) |
| `OCR_MAX_PIXELS` | 12000000 | từ chối ảnh quá nhiều pixel |
| `OCR_LOG` | (trống) | file JSONL ghi log từng request (không lưu ảnh) |
| `OCR_LOW_CONF` | 0.80 | độ tin cậy trung bình của dòng dưới ngưỡng → gắn cờ `low_confidence` |
| `OCR_LOW_CHAR` | 0.60 | ký tự kém chắc chắn nhất dưới ngưỡng → cũng gắn cờ (bắt được lỗi một ký tự) |

## Cấu trúc

```
app_ocr/
├── app.py                 điểm vào cho uvicorn / Docker
├── app_gradio.py          giao diện Gradio (Hugging Face Spaces)
├── ocr_service/
│   ├── config.py          cấu hình từ biến môi trường
│   ├── preprocess.py      tiền xử lý GIỐNG HỆT lúc train + tách dòng
│   ├── engine.py          ONNX Runtime, gom batch, giải mã CTC, độ tin cậy
│   ├── api.py             FastAPI: /v1/ocr/line, /v1/ocr/page, /health, /v1/info, /metrics
│   ├── monitor.py         log JSON + số liệu tức thời
│   └── static/index.html  trang web nhỏ (không cần framework)
├── models/                ocr_crnn.onnx, ocr_crnn.int8.onnx, charset.txt, meta.json
├── scripts/               export_onnx · quantize · benchmark · skew_check · load_test · simulate_traffic · drift_report
├── tests/                 test_engine.py, test_api.py
├── Dockerfile · .dockerignore · render.yaml · MODEL_CARD.md
└── samples/               trang_mau.png, web_lines/ (90 dòng có nhãn)
```
