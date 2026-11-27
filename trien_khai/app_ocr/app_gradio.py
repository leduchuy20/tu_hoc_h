"""Giao diện demo bằng Gradio (dùng cho Hugging Face Spaces kiểu Gradio, hoặc chạy thử trên máy).

    python app_gradio.py              # mở http://localhost:7860
    python app_gradio.py --share      # thêm link công khai tạm thời do Gradio cấp (để gửi bạn bè thử)

Dùng chung OcrEngine với API FastAPI: một lõi suy luận, hai "mặt tiền".
"""
from __future__ import annotations

import sys

import gradio as gr

from ocr_service.config import get_settings
from ocr_service.engine import OcrEngine

S = get_settings()
ENGINE = OcrEngine(S.model_path, threads=S.threads)
ENGINE.warmup()


def run(img, mode):
    if img is None:
        return None, "", []
    res = ENGINE.read_lines([img]) if mode == "Một dòng" else ENGINE.read_page(img, S.max_lines)
    boxes = [(r.box, f"{i + 1}") for i, r in enumerate(res) if r.box]
    table = [[i + 1, r.text, round(r.confidence * 100, 1), "⚠️" if r.confidence < S.low_conf or r.min_char_conf < S.low_char else ""] for i, r in enumerate(res)]
    return (img, boxes), "\n".join(r.text for r in res), table


with gr.Blocks(title="OCR dòng chữ tiếng Việt") as demo:
    gr.Markdown("# 🔠 OCR dòng chữ in tiếng Việt\nMô hình CRNN + CTC (khoá *Train model*), chạy bằng ONNX Runtime trên CPU. Ảnh không được lưu lại.")
    with gr.Row():
        with gr.Column():
            inp = gr.Image(type="pil", label="Ảnh (trang chữ in, hoặc một dòng đã cắt)")
            mode = gr.Radio(["Cả trang", "Một dòng"], value="Cả trang", label="Kiểu ảnh")
            btn = gr.Button("Đọc chữ", variant="primary")
            gr.Examples([["samples/trang_mau.png", "Cả trang"]], [inp, mode])
        with gr.Column():
            boxes = gr.AnnotatedImage(label="Các dòng tìm được")
            text = gr.Textbox(label="Văn bản", lines=8)
            table = gr.Dataframe(headers=["#", "dòng", "tin cậy %", ""], label="Từng dòng")
    btn.click(run, [inp, mode], [boxes, text, table])

if __name__ == "__main__":
    demo.launch(server_name="0.0.0.0", server_port=7860, share="--share" in sys.argv)
