"""Giả lập hai "tuần" người dùng gửi ảnh, để thử giám sát:
tuần 1 = ảnh giống lúc phát hành (samples/web_lines); tuần 2 = người dùng bắt đầu gửi ảnh chụp mờ, nghiêng, tối.

    OCR_LOG=logs/requests.jsonl uvicorn app:app --port 7860      # cửa sổ 1: chạy dịch vụ, ghi log
    python scripts/simulate_traffic.py --url http://localhost:7860  # cửa sổ 2
    python scripts/drift_report.py logs/requests.jsonl
"""
from __future__ import annotations

import argparse
import csv
import io
import random
from pathlib import Path

import httpx
from PIL import Image, ImageEnhance, ImageFilter


def degrade(im: Image.Image, r: random.Random) -> Image.Image:
    im = im.convert("L").rotate(r.uniform(-6, 6), expand=True, fillcolor=255)
    im = im.resize((max(8, im.width // 3), max(8, im.height // 3))).resize((im.width, im.height))   # chụp từ xa
    im = im.filter(ImageFilter.GaussianBlur(r.uniform(0.8, 1.6)))
    return ImageEnhance.Brightness(im).enhance(r.uniform(0.45, 0.7))                               # thiếu sáng


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://localhost:7860")
    ap.add_argument("--data", default="samples/web_lines")
    a = ap.parse_args()
    d = Path(a.data)
    rows = [x for x in csv.reader(open(d / "labels.tsv", encoding="utf-8"), delimiter="\t", quoting=csv.QUOTE_NONE) if x]
    r = random.Random(0)
    with httpx.Client(timeout=30) as c:
        for week, bad in ((1, False), (2, True)):
            for name, *_ in rows:
                im = Image.open(d / name)
                if bad:
                    im = degrade(im, r)
                b = io.BytesIO(); im.save(b, "PNG")
                c.post(a.url + "/v1/ocr/line", files={"file": (name, b.getvalue(), "image/png")}, headers={"x-request-id": f"w{week}-{name}"})
            print(f"Đã gửi tuần {week}: {len(rows)} ảnh {'(xấu đi)' if bad else '(bình thường)'}")


if __name__ == "__main__":
    main()
