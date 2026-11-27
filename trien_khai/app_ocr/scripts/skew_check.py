"""Thí nghiệm "train/serve skew": cố tình làm lệch tiền xử lý so với lúc train và đo CER.

    python scripts/skew_check.py --data samples/web_lines

Không lỗi nào dưới đây làm chương trình báo lỗi, trừ đổi chiều cao ảnh: mô hình vẫn trả về chữ, chỉ là chữ SAI.
Đó là lý do tiền xử lý phải dùng chung một hàm (hoặc được kiểm thử) giữa lúc train và lúc chạy.
"""
from __future__ import annotations

import argparse
import csv
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ocr_service.engine import OcrEngine, softmax  # noqa: E402
from ocr_service.metrics import cer  # noqa: E402
from ocr_service.preprocess import fit_height, pad_batch, to_array  # noqa: E402

VARIANTS = {
    "đúng như lúc train": lambda im: to_array(fit_height(im)),
    "chuẩn hoá về [0, 1] thay vì [-1, 1]": lambda im: np.asarray(fit_height(im), np.float32)[None] / 255.0,
    "quên chuẩn hoá (pixel 0–255)": lambda im: np.asarray(fit_height(im), np.float32)[None],
    "bóp ảnh về đúng 32×256 (không giữ tỉ lệ)": lambda im: to_array(im.convert("L").resize((256, 32), Image.BILINEAR)),
    "đảo màu (chữ trắng nền đen)": lambda im: to_array(ImageOps.invert(fit_height(im))),
    "thu nhỏ bằng NEAREST thay vì BILINEAR": lambda im: to_array(im.convert("L").resize((max(16, round(im.width * 32 / im.height)), 32), Image.NEAREST)),
    "chiều cao 48 thay vì 32": lambda im: to_array(fit_height(im, 48)),
}


def run(eng: OcrEngine, arrays: list[np.ndarray]) -> list[str]:
    out = []
    for a in arrays:                                       # từng ảnh một cho đơn giản
        x, w = pad_batch([a])
        probs = softmax(eng.sess.run(None, {"image": x})[0], 2)
        out.append(eng._decode(probs[:, 0], int(w[0]) // 4)[0])
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default="samples/web_lines")
    ap.add_argument("--model", default="models/ocr_crnn.onnx")
    a = ap.parse_args()
    eng = OcrEngine(a.model)
    rows = [r for r in csv.reader(open(Path(a.data) / "labels.tsv", encoding="utf-8"), delimiter="\t", quoting=csv.QUOTE_NONE) if r]
    ims = [Image.open(Path(a.data) / r[0]).convert("RGB") for r in rows]
    refs = [r[1] for r in rows]
    for name, f in VARIANTS.items():
        try:
            hyps = run(eng, [f(im) for im in ims])
            print(f"{name:42s} CER {cer(refs, hyps):7.2%}   ví dụ: {hyps[3]!r}")
        except Exception as e:
            print(f"{name:42s} LỖI  {type(e).__name__}: {str(e).splitlines()[0][:70]}")
    print(f"{'(đáp án ví dụ)':42s}              {refs[3]!r}")


if __name__ == "__main__":
    main()
