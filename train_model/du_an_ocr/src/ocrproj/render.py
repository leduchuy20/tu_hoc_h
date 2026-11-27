"""Vẽ một dòng chữ thành ảnh xám, có (hoặc không) làm "bẩn" ảnh cho giống ảnh chụp / scan.

Vì sao phải làm bẩn (augmentation)? Ảnh vẽ bằng máy thì sạch tuyệt đối: nền trắng, chữ đen, thẳng tắp.
Ảnh thật thì mờ, nhiễu, nghiêng, nền ngả màu, bị nén JPEG. Mô hình chỉ thấy ảnh sạch sẽ học các chi tiết
chỉ có ở ảnh sạch và đọc kém ảnh thật (domain gap). Thí nghiệm crnn_noaug đo đúng điều này.
"""
from __future__ import annotations

import io
import random
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REF = "ẨẪỂỄỔỖỬỮÃẼgjpqyÇ|"           # chữ cao nhất / thấp nhất: dùng để cố định khung dọc cho mỗi font


@lru_cache(maxsize=512)
def _font(path: str, size: int, wght: int) -> ImageFont.FreeTypeFont:
    f = ImageFont.truetype(path, size)
    if wght:
        try:                                    # font biến thiên (variable font): chọn độ đậm
            axes = f.get_variation_axes()
            vals = [min(max(wght, a["minimum"]), a["maximum"]) if a.get("name", b"").lower() in (b"weight", "weight") else a["default"] for a in axes]
            f.set_variation_by_axes(vals)
        except Exception:
            pass
    return f


@lru_cache(maxsize=512)
def _vbox(path: str, size: int, wght: int) -> tuple[int, int]:
    l, t, r, b = _font(path, size, wght).getbbox(REF)
    return t, b


def render_line(text: str, font_path: str, r: random.Random, height: int = 32, aug: bool = True, max_width: int = 640) -> Image.Image:
    size = r.randint(26, 46)
    wght = r.choice([0, 0, 300, 500, 700]) if aug else 0
    font = _font(font_path, size, wght)
    top, bot = _vbox(font_path, size, wght)
    l, _, rr, _ = font.getbbox(text)
    pad_x = r.randint(2, 14) if aug else 6
    pad_t, pad_b = (r.randint(0, 6), r.randint(0, 6)) if aug else (3, 3)
    W, H = max(8, rr - l + 2 * pad_x), (bot - top) + pad_t + pad_b

    if aug:
        bg = r.randint(170, 255)
        fg = r.randint(0, max(0, bg - 120))
        if r.random() < 0.08:                   # chữ sáng trên nền tối
            bg, fg = 255 - bg, 255 - fg
    else:
        bg, fg = 255, 0
    img = Image.new("L", (W, H), bg)
    d = ImageDraw.Draw(img)
    d.text((pad_x - l, pad_t - top), text, font=font, fill=fg)

    if aug:
        a = np.asarray(img, dtype=np.float32)
        if r.random() < 0.3:                    # nền loang (giấy cũ, ánh sáng không đều)
            g = np.linspace(r.uniform(-30, 0), r.uniform(0, 30), W)[None, :] + np.linspace(r.uniform(-15, 0), r.uniform(0, 15), H)[:, None]
            a = a + g
        if r.random() < 0.08:                   # gạch chân / đường kẻ dòng chạy qua
            y = r.choice([H - 2 - pad_b // 2, r.randint(0, H - 1)])
            a[max(0, y - 1):y + 1, :] = fg
        img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        if r.random() < 0.5:                    # nghiêng nhẹ / chữ hơi xiên
            sh = r.uniform(-0.25, 0.25)
            img = img.transform(img.size, Image.AFFINE, (1, sh, -sh * H / 2, 0, 1, 0), resample=Image.BILINEAR, fillcolor=bg)
        if r.random() < 0.4:
            img = img.rotate(r.uniform(-2.0, 2.0), resample=Image.BILINEAR, expand=True, fillcolor=bg)
        if r.random() < 0.4:                    # độ phân giải thấp: thu nhỏ rồi phóng lại
            f = r.uniform(0.35, 0.8)
            img = img.resize((max(4, int(img.width * f)), max(4, int(img.height * f))), Image.BILINEAR).resize(img.size, Image.BILINEAR)
        if r.random() < 0.4:
            img = img.filter(ImageFilter.GaussianBlur(r.uniform(0.3, 1.2)))
        a = np.asarray(img, dtype=np.float32)
        if r.random() < 0.5:
            a = a + np.random.default_rng(r.randrange(2**31)).normal(0, r.uniform(2, 14), a.shape)
        img = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
        if r.random() < 0.4:                    # nén JPEG
            buf = io.BytesIO()
            img.save(buf, "JPEG", quality=r.randint(25, 90))
            img = Image.open(io.BytesIO(buf.getvalue())).convert("L")
    return fit_height(img, height, max_width)


def label_font(size: int = 13) -> ImageFont.ImageFont:
    """Font có tiếng Việt để ghi chú lên ảnh (font mặc định của PIL không có chữ có dấu → hiện ô vuông)."""
    try:
        import matplotlib
        return ImageFont.truetype(f"{matplotlib.get_data_path()}/fonts/ttf/DejaVuSans.ttf", size)
    except Exception:
        return ImageFont.load_default()


def fit_height(img: Image.Image, height: int = 32, max_width: int = 640) -> Image.Image:
    """Đưa về chiều cao cố định, giữ tỉ lệ (chữ không bị bóp méo); dòng quá dài thì nén ngang tới max_width."""
    img = img.convert("L")
    w = max(height // 2, round(img.width * height / img.height))
    return img.resize((min(w, max_width), height), Image.BILINEAR)
