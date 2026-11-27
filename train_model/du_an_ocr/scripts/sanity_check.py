"""Các phép thử nhanh TRƯỚC khi train thật (khoảng 1–3 phút, chạy được trên CPU).

    python scripts/sanity_check.py --config configs/crnn_base.yaml

1. Bộ ký tự và chuẩn hoá Unicode       → nhãn có thống nhất không?
2. Font: bao nhiêu font đủ ký tự, font nào để dành cho test
3. Xem 16 ảnh train kèm nhãn            → ảnh có khớp nhãn không, có bị cắt dấu không?
4. Kiểm tra độ dài: số bước T = W/4 có ≥ số bước CTC cần không?
5. Loss ban đầu và overfit 1 batch      → mô hình + loss + giải mã có nối đúng với nhau không?
"""
from __future__ import annotations

import argparse
import sys
import unicodedata
from pathlib import Path

import torch
import torch.nn as nn
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from ocrproj.charset import Charset  # noqa: E402
from ocrproj.config import load_config  # noqa: E402
from ocrproj.data import Collate, SynthLines, font_split  # noqa: E402
from ocrproj.engine import ctc_loss_fn, set_seed  # noqa: E402
from ocrproj.model import build_model, greedy_decode, out_lengths  # noqa: E402
from ocrproj.render import label_font  # noqa: E402


def need_steps(ids: list[int]) -> int:
    """CTC cần ít nhất len(nhãn) bước, cộng 1 blank chen giữa mỗi cặp ký tự giống nhau đứng liền nhau."""
    return len(ids) + sum(a == b for a, b in zip(ids, ids[1:]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config")
    ap.add_argument("--set", nargs="*", default=[])
    ap.add_argument("--steps", type=int, default=500)
    a = ap.parse_args()
    cfg = load_config(a.config, a.set)
    set_seed(0)
    cs = Charset()

    print("1) Bộ ký tự:", len(cs.chars), "ký tự +1 blank =", len(cs), "lớp đầu ra")
    w = "Tiếng Việt"
    print(f"   '{w}' dạng NFD dài {len(unicodedata.normalize('NFD', w))} ký tự, dạng NFC dài {len(unicodedata.normalize('NFC', w))}: dự án luôn dùng NFC.")

    print("2) Font:")
    train_fonts, test_fonts, fams = font_split(cfg, cs)
    if len(fams) < 6:
        print("   ⚠️ Ít font quá: chạy `python scripts/get_fonts.py` để tải thêm font.")

    ds = SynthLines(cfg, cs, train_fonts, 2000, seed=123)
    samples = [ds.sample(i) for i in range(16)]
    W = max(im.width for im, _, _ in samples)
    g = Image.new("RGB", (W, 52 * 16), "white"); d, lf = ImageDraw.Draw(g), label_font(13)
    for k, (im, t, f) in enumerate(samples):
        g.paste(im.convert("RGB"), (0, 52 * k)); d.text((2, 52 * k + 34), f"{t}   [{Path(f).stem}]", fill=(200, 0, 0), font=lf)
    g.save("sanity_samples.png")
    print("3) Đã lưu 16 ảnh train kèm nhãn: sanity_samples.png → MỞ RA XEM: chữ có khớp nhãn, dấu có bị cắt không?")

    bad, ratio = 0, []
    for i in range(400):
        im, t, _ = ds.sample(i)
        T, need = im.width // 4, need_steps(cs.encode(t))
        bad += T < need; ratio.append(T / max(1, need))
    ratio.sort()
    print(f"4) Số bước T = W/4 so với số bước CTC cần: thấp nhất {ratio[0]:.2f}×, trung vị {ratio[len(ratio) // 2]:.2f}×, {bad}/400 ảnh không đủ bước"
          + (" ⚠️ (giảm text.max_len hoặc tăng render.max_width)" if bad else " ✓"))

    model = build_model(cfg, len(cs))
    col = Collate(cs)
    x, y, tl, wd, txts = col([ds[i] for i in range(16)])
    ctc = nn.CTCLoss(blank=0, zero_infinity=True)
    with torch.no_grad():
        l0 = ctc_loss_fn(model(x), y, tl, wd, ctc).item()
    print(f"5) Loss CTC ban đầu (mô hình chưa học) = {l0:.2f}. Overfit 1 batch 16 ảnh trong {a.steps} bước (tắt dropout, weight decay):")
    for mod in model.modules():                       # tắt dropout: ở đây ta MUỐN mô hình học thuộc
        if isinstance(mod, nn.Dropout):
            mod.p = 0.0
    if isinstance(model.rnn, nn.LSTM):
        model.rnn.dropout = 0.0
    opt = torch.optim.AdamW(model.parameters(), lr=3e-3, weight_decay=0)
    model.train()
    for s in range(1, a.steps + 1):
        loss = ctc_loss_fn(model(x), y, tl, wd, ctc)
        opt.zero_grad(); loss.backward(); torch.nn.utils.clip_grad_norm_(model.parameters(), 5); opt.step()
        if s % max(1, a.steps // 6) == 0 or s == 1:
            print(f"   bước {s:4d} | loss {loss.item():.4f}")
    model.eval()
    with torch.no_grad():
        hyp = [cs.decode(q) for q in greedy_decode(model(x), out_lengths(wd))]
    ok = sum(h == t for h, t in zip(hyp, txts))
    print(f"   Đọc đúng {ok}/16 dòng của chính batch đã học. Ví dụ: {txts[0]!r} → {hyp[0]!r}")
    print("   ✓ Mô hình, loss và giải mã nối đúng." if ok >= 12 else "   ⚠️ Chưa thuộc nổi 16 dòng: kiểm tra nhãn ↔ ảnh, độ dài T, learning rate, hoặc tăng --steps.")


if __name__ == "__main__":
    main()
