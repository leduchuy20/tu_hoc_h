"""Đọc chữ trong ảnh bằng mô hình đã train.

    python -m ocrproj.predict --run runs/crnn_base_s42 dong1.png dong2.jpg        # ảnh đã cắt sẵn từng dòng
    python -m ocrproj.predict --run runs/crnn_base_s42 --page trang_scan.png      # cả trang: tự tách dòng
    python -m ocrproj.predict --run runs/crnn_base_s42 --page trang.png --save-lines data/real   # tách dòng + nhãn nháp để tự sửa

Tách dòng ở đây dùng cách cổ điển (không học máy): chiếu tổng độ đậm theo hàng ngang, chỗ trống giữa các dòng
có tổng gần 0. Chạy tốt với trang scan / chụp thẳng, chữ in một cột. Ảnh chụp ngoài đời (biển hiệu, chữ nghiêng,
nhiều cột) cần một mô hình phát hiện vùng chữ riêng như DBNet hoặc CRAFT, rồi mới đưa từng vùng vào mô hình này.
"""
from __future__ import annotations

import argparse
from pathlib import Path

import numpy as np
import torch
from PIL import Image, ImageOps

from .data import to_tensor
from .evaluate import load_run
from .model import greedy_decode, out_lengths
from .render import fit_height


def split_lines(img: Image.Image, min_gap: int = 2, min_h: int = 8, pad: int = 4) -> list[Image.Image]:
    g = np.asarray(ImageOps.grayscale(img), dtype=np.float32)
    if g.mean() < 127:                                  # chữ sáng nền tối → đảo lại
        g = 255 - g
    ink = (g < (g.mean() - 2 * g.std() * 0.5)).astype(np.float32)
    prof = ink.sum(1)
    on = prof > max(1.0, 0.01 * ink.shape[1])
    lines, y = [], 0
    while y < len(on):
        if on[y]:
            s = y
            while y < len(on) and (on[y] or (y + min_gap < len(on) and on[y:y + min_gap].any())):
                y += 1
            if y - s >= min_h:
                cols = np.where(ink[s:y].sum(0) > 0)[0]
                x0, x1 = max(0, cols[0] - pad), min(g.shape[1], cols[-1] + pad + 1)
                lines.append(img.crop((x0, max(0, s - pad), x1, min(g.shape[0], y + pad))))
        y += 1
    return lines


@torch.no_grad()
def read_lines(model, cs, dev, imgs: list[Image.Image], height: int = 32, max_width: int = 640) -> list[str]:
    out = []
    for im in imgs:
        x = to_tensor(fit_height(im, height, max_width))[None].to(dev)
        logits = model(x)
        out.append(cs.decode(greedy_decode(logits, out_lengths(torch.tensor([x.shape[-1]])))[0]))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--run", required=True)
    ap.add_argument("images", nargs="*")
    ap.add_argument("--page", help="ảnh cả trang: tự tách thành từng dòng")
    ap.add_argument("--save-lines", help="lưu ảnh từng dòng + labels.tsv (nhãn = dự đoán, bạn tự sửa lại) vào thư mục này")
    a = ap.parse_args()
    model, cfg, cs, dev = load_run(a.run)
    h, mw = cfg["render"]["height"], cfg["render"]["max_width"]
    if a.page:
        lines = split_lines(Image.open(a.page).convert("RGB"))
        texts = read_lines(model, cs, dev, lines, h, mw)
        print(f"Tách được {len(lines)} dòng:")
        for t in texts:
            print(t)
        if a.save_lines:
            d = Path(a.save_lines); (d / "img").mkdir(parents=True, exist_ok=True)
            with open(d / "labels.tsv", "a", encoding="utf-8") as f:
                for i, (im, t) in enumerate(zip(lines, texts)):
                    name = f"img/{Path(a.page).stem}_{i:03d}.png"
                    im.save(d / name); f.write(f"{name}\t{t}\t{Path(a.page).stem}\n")
            print(f"Đã lưu vào {d}. Mở labels.tsv, sửa từng nhãn cho ĐÚNG với ảnh, rồi dùng làm tập test thật.")
    for p in a.images:
        print(f"{p}: {read_lines(model, cs, dev, [Image.open(p).convert('RGB')], h, mw)[0]}")


if __name__ == "__main__":
    main()
