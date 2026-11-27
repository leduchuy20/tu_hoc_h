"""Tạo tập val (font train, văn bản mới) và tập test (font giữ riêng) cố định trên đĩa, kèm ảnh xem trước.

    python -m ocrproj.make_data --config configs/crnn_base.yaml
"""
from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw

from .charset import Charset
from .config import load_config
from .data import FolderLines, SynthLines, font_split, write_set


def preview(folder: Path, out: Path, n: int = 24) -> None:
    ds = FolderLines(folder, Charset())
    ims = [ds[i] for i in range(min(n, len(ds)))]
    W = max(im.width for im, _ in ims)
    g = Image.new("L", (W, 34 * len(ims)), 255)
    for k, (im, _) in enumerate(ims):
        g.paste(im, (0, 34 * k + 1))
    g.save(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config")
    ap.add_argument("--set", nargs="*", default=[])
    ap.add_argument("--force", action="store_true", help="vẽ lại dù đã có")
    a = ap.parse_args()
    cfg = load_config(a.config, a.set)
    cs = Charset()
    train_fonts, test_fonts, fams = font_split(cfg, cs)
    d, root = cfg["data"], Path(cfg["data_dir"])
    for split, fonts, n, seed in [("val", train_fonts, d["n_val"], d["data_seed"]), ("test", test_fonts or train_fonts, d["n_test"], d["data_seed"] + 1)]:
        out = root / split
        if (out / "labels.tsv").exists() and not a.force:
            print(f"{out} đã có, bỏ qua (thêm --force để vẽ lại).")
            continue
        cfg_r = dict(cfg, render=dict(cfg["render"], aug=True))       # val / test luôn có ảnh "bẩn" như ảnh thật
        write_set(SynthLines(cfg_r, cs, fonts, n, seed), out, fams)
        preview(out, root / f"preview_{split}.png")
        print(f"✓ {split}: {n} ảnh → {out} (xem nhanh: {root / f'preview_{split}.png'})")
    with open(root / "fonts.txt", "w", encoding="utf-8") as f:
        fam_of = {p: n for n, ps in fams.items() for p in ps}
        f.write("# train\n" + "\n".join(sorted({fam_of[p] for p in train_fonts})) + "\n# test (giữ riêng)\n" + "\n".join(sorted({fam_of[p] for p in test_fonts})) + "\n")


if __name__ == "__main__":
    main()
