"""Tiền xử lý ảnh: PHẢI giống hệt lúc train (du_an_ocr/src/ocrproj/render.py: fit_height, data.py: to_tensor, Collate).

Lệch một chi tiết ở đây (chuẩn hoá [0, 1] thay vì [-1, 1], bóp méo ảnh thay vì giữ tỉ lệ, quên đổi sang ảnh xám…)
là lỗi "train/serve skew": mô hình vẫn chạy, không báo lỗi, nhưng đọc sai. tests/test_engine.py có kiểm thử bắt lỗi này.
"""
from __future__ import annotations

import numpy as np
from PIL import Image, ImageOps


def fit_height(img: Image.Image, height: int = 32, max_width: int = 640) -> Image.Image:
    img = img.convert("L")
    w = max(height // 2, round(img.width * height / img.height))
    return img.resize((min(w, max_width), height), Image.BILINEAR)


def to_array(img: Image.Image) -> np.ndarray:
    a = np.asarray(img, dtype=np.float32) / 255.0
    return ((a - 0.5) / 0.5)[None]                     # 1×H×W, khoảng [-1, 1]


def pad_batch(arrays: list[np.ndarray]) -> tuple[np.ndarray, np.ndarray]:
    """Gom các ảnh khác chiều rộng: đệm bên phải bằng màu nền (median 2 cột cuối), như Collate lúc train."""
    W = max(a.shape[-1] for a in arrays)
    out = np.stack([np.pad(a, ((0, 0), (0, 0), (0, W - a.shape[-1])), constant_values=float(np.median(a[..., -2:]))) for a in arrays])
    return out.astype(np.float32), np.array([a.shape[-1] for a in arrays])


def split_lines(img: Image.Image, min_gap: int = 2, min_h: int = 8, pad: int = 4) -> list[tuple[Image.Image, tuple[int, int, int, int]]]:
    """Tách trang thành dòng bằng chiếu tổng độ đậm theo hàng ngang. Trả về (ảnh dòng, khung x0, y0, x1, y1)."""
    g = np.asarray(ImageOps.grayscale(img), dtype=np.float32)
    if g.mean() < 127:
        g = 255 - g
    ink = (g < (g.mean() - g.std())).astype(np.float32)
    on = ink.sum(1) > max(1.0, 0.01 * ink.shape[1])
    out, y = [], 0
    while y < len(on):
        if on[y]:
            s = y
            while y < len(on) and (on[y] or (y + min_gap < len(on) and on[y:y + min_gap].any())):
                y += 1
            if y - s >= min_h:
                cols = np.where(ink[s:y].sum(0) > 0)[0]
                box = (int(max(0, cols[0] - pad)), int(max(0, s - pad)), int(min(g.shape[1], cols[-1] + pad + 1)), int(min(g.shape[0], y + pad)))
                out.append((img.crop(box), box))
        y += 1
    return out
