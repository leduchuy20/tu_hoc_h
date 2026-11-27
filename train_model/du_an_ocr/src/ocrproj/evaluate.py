"""Đánh giá một lần chạy trên val / test / thư mục ảnh thật của bạn, và phân tích lỗi.

    python -m ocrproj.evaluate --run runs/crnn_base_s42 --split test
    python -m ocrproj.evaluate --run runs/crnn_base_s42 --split samples/web_lines     # thư mục có labels.tsv

Ghi ra trong thư mục run: metrics_<tập>.json, errors_<tập>.tsv, errors_<tập>.png (các dòng sai nặng nhất).
"""
from __future__ import annotations

import argparse
import json
from collections import defaultdict
from pathlib import Path

import torch
from PIL import Image, ImageDraw
from torch.utils.data import DataLoader

from .charset import Charset
from .data import Collate, FolderLines
from .engine import pick_amp, pick_device, predict_loader
from .metrics import confusions, distance, score
from .model import build_model
from .render import label_font


def load_run(run: str | Path, dev=None):
    dev = dev or pick_device()
    ck = torch.load(Path(run) / "best.pt", map_location=dev, weights_only=False)
    cs = Charset()
    model = build_model(ck["cfg"], len(cs)).to(dev)
    model.load_state_dict(ck["model"]); model.eval()
    return model, ck["cfg"], cs, dev


def error_grid(ds: FolderLines, rows: list, out: Path) -> None:
    rows = rows[:16]
    if not rows:
        return
    ims = [ds[i][0] for i, *_ in rows]
    W = max(max(im.width for im in ims), 420)
    g = Image.new("RGB", (W, 64 * len(rows)), "white")
    d, f = ImageDraw.Draw(g), label_font(13)
    for k, ((i, ref, hyp, c), im) in enumerate(zip(rows, ims)):
        g.paste(im.convert("RGB"), (0, 64 * k))
        d.text((2, 64 * k + 33), f"đúng: {ref}", fill=(0, 110, 0), font=f)
        d.text((2, 64 * k + 48), f"đoán: {hyp}   (CER {c:.0%})", fill=(190, 0, 0), font=f)
    g.save(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--run", required=True)
    ap.add_argument("--split", default="val", help="val | test | đường dẫn thư mục có labels.tsv")
    ap.add_argument("--batch", type=int, default=64)
    a = ap.parse_args()
    model, cfg, cs, dev = load_run(a.run)
    folder = Path(cfg["data_dir"]) / a.split if a.split in ("val", "test") else Path(a.split)
    tag = a.split if a.split in ("val", "test") else folder.name
    ds = FolderLines(folder, cs, cfg["render"]["height"], cfg["render"]["max_width"])
    dl = DataLoader(ds, a.batch, shuffle=False, collate_fn=Collate(cs), num_workers=2)
    refs, hyps, _ = predict_loader(model, dl, cs, dev, pick_amp(cfg["train"]["amp"]))
    m = score(refs, hyps)

    by = defaultdict(lambda: ([], []))                     # CER theo nhóm (họ font / nguồn ảnh)
    for (_, _, grp), r, h in zip(ds.items, refs, hyps):
        by[grp or "-"][0].append(r); by[grp or "-"][1].append(h)
    m["by_group"] = {g: round(score(r, h)["cer"], 4) for g, (r, h) in sorted(by.items())}
    m["confusions"] = confusions(refs, hyps)
    json.dump(m, open(Path(a.run) / f"metrics_{tag}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)

    rows = sorted(((i, r, h, distance(r, h) / max(1, len(r))) for i, (r, h) in enumerate(zip(refs, hyps)) if r != h), key=lambda x: -x[3])
    with open(Path(a.run) / f"errors_{tag}.tsv", "w", encoding="utf-8") as f:
        f.write("file\tref\thyp\tcer\n")
        for i, r, h, c in rows:
            f.write(f"{ds.items[i][0]}\t{r}\t{h}\t{c:.3f}\n")
    error_grid(ds, rows, Path(a.run) / f"errors_{tag}.png")

    print(f"[{tag}] {m['n']} dòng | CER {m['cer']:.2%} | CER khi bỏ dấu {m['cer_no_tone']:.2%} | WER {m['wer']:.2%} | đúng cả dòng {m['line_acc']:.1%}")
    tone_share = 1 - m["cer_no_tone"] / m["cer"] if m["cer"] else 0
    print(f"  → khoảng {tone_share:.0%} lỗi ký tự là lỗi dấu (đúng chữ cái gốc, sai thanh / dấu phụ)")
    print("  CER theo nhóm:", ", ".join(f"{g} {c:.1%}" for g, c in sorted(m["by_group"].items(), key=lambda x: -x[1])))
    print("  Nhầm nhiều nhất (đúng → đoán):", ", ".join(f"{x}→{y} ×{n}" for x, y, n in m["confusions"][:10]))
    print(f"  Xem các dòng sai: {Path(a.run) / f'errors_{tag}.png'}")


if __name__ == "__main__":
    main()
