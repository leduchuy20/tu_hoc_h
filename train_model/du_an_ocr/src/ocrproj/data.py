"""Dữ liệu: tập train vẽ mới liên tục, tập val / test cố định trên đĩa, gom batch ảnh khác chiều rộng.

Vì sao train vẽ mới mỗi epoch mà val / test lại cố định?
- Train: dữ liệu tổng hợp là vô hạn, vẽ mới thì mô hình không bao giờ thấy lại cùng một ảnh → khó học vẹt.
- Val / test: phải CỐ ĐỊNH để mọi lần chạy, mọi cấu hình được chấm trên cùng một đề; lưu ra đĩa để mở xem được.
"""
from __future__ import annotations

import csv
import random
from pathlib import Path

import numpy as np
import torch
from PIL import Image
from torch.utils.data import DataLoader, Dataset

from .charset import Charset
from .corpus import TextSource
from .fonts import find_fonts, split_fonts
from .render import fit_height, render_line


def font_split(cfg: dict, cs: Charset, verbose: bool = True) -> tuple[list[str], list[str], dict]:
    f = cfg["fonts"]
    fams = find_fonts(cs.chars, f["dirs"], f["use_system"])
    if not fams:
        raise SystemExit("Không tìm thấy font nào có đủ ký tự tiếng Việt. Chạy: python scripts/get_fonts.py")
    train, test = split_fonts(fams, f["test_families"])
    if f.get("only_families"):
        keep = [p for n, ps in fams.items() if any(o.lower() in n.lower() for o in f["only_families"]) for p in ps]
        train = [p for p in train if p in keep]
    if not train:
        raise SystemExit("Không còn font nào cho train sau khi lọc.")
    if verbose:
        fam_of = {p: n for n, ps in fams.items() for p in ps}
        print(f"Font train: {len({fam_of[p] for p in train})} họ ({len(train)} file) | font test riêng: {sorted({fam_of[p] for p in test}) or 'không có'}")
    return train, test, fams


class SynthLines(Dataset):
    """Mẫu thứ i của epoch e luôn ra cùng một ảnh (tái lập được), nhưng mỗi epoch là một bộ ảnh mới."""

    def __init__(self, cfg: dict, cs: Charset, fonts: list[str], n: int, seed: int):
        self.cfg, self.cs, self.fonts, self.n, self.seed, self.epoch = cfg, cs, fonts, n, seed, 0
        self.text = TextSource(cfg["text"], seed)

    def set_epoch(self, e: int) -> None:
        self.epoch = e

    def __len__(self) -> int:
        return self.n

    def sample(self, i: int) -> tuple[Image.Image, str, str]:
        r = random.Random(self.seed * 1_000_003 + self.epoch * 10_000_019 + i)
        txt = self.cs.clean(self.text(r)) or "a"
        font = r.choice(self.fonts)
        rc = self.cfg["render"]
        return render_line(txt, font, r, rc["height"], rc["aug"], rc["max_width"]), txt, font

    def __getitem__(self, i: int):
        img, txt, _ = self.sample(i)
        return img, txt


class FolderLines(Dataset):
    """Thư mục có labels.tsv: mỗi dòng `tên_file<TAB>nhãn[<TAB>nhóm]` (nhóm = họ font hoặc nguồn ảnh)."""

    def __init__(self, folder: str | Path, cs: Charset, height: int = 32, max_width: int = 640):
        self.dir = Path(folder)
        self.cs, self.h, self.mw = cs, height, max_width
        with open(self.dir / "labels.tsv", encoding="utf-8") as f:
            rows = [r for r in csv.reader(f, delimiter="\t", quoting=csv.QUOTE_NONE) if r and not r[0].startswith("#")]
        self.items = [(r[0], cs.clean(r[1]), r[2] if len(r) > 2 else "") for r in rows]
        bad = [r for r in rows if cs.clean(r[1]) != r[1].strip()]
        if bad:
            print(f"⚠️ {len(bad)} nhãn trong {self.dir} có ký tự ngoài bộ ký tự hoặc chưa chuẩn hoá (đã làm sạch). Ví dụ: {bad[0][1]!r}")

    def __len__(self) -> int:
        return len(self.items)

    def __getitem__(self, i: int):
        name, txt, _ = self.items[i]
        return fit_height(Image.open(self.dir / name), self.h, self.mw), txt


def write_set(ds: SynthLines, out: str | Path, fams: dict) -> None:
    out = Path(out)
    (out / "img").mkdir(parents=True, exist_ok=True)
    fam_of = {p: n for n, ps in fams.items() for p in ps}
    with open(out / "labels.tsv", "w", encoding="utf-8", newline="") as f:
        for i in range(len(ds)):
            img, txt, font = ds.sample(i)
            name = f"img/{i:05d}.png"
            img.save(out / name)
            f.write(f"{name}\t{txt}\t{fam_of.get(font, Path(font).stem)}\n")


def to_tensor(img: Image.Image) -> torch.Tensor:
    a = np.asarray(img, dtype=np.float32) / 255.0
    return torch.from_numpy((a - 0.5) / 0.5)[None]                     # 1×H×W, khoảng [-1, 1]


class Collate:
    """Gom ảnh khác chiều rộng: đệm bên phải bằng màu nền (lấy ở mép phải ảnh) tới ảnh rộng nhất trong batch.
    Giữ lại chiều rộng thật của từng ảnh để CTC chỉ tính trên phần có chữ."""

    def __init__(self, cs: Charset):
        self.cs = cs

    def __call__(self, batch):
        imgs, txts = zip(*batch)
        ts = [to_tensor(im) for im in imgs]
        W = max(t.shape[-1] for t in ts)
        x = torch.stack([torch.nn.functional.pad(t, (0, W - t.shape[-1]), value=float(t[..., -2:].median())) for t in ts])
        widths = torch.tensor([t.shape[-1] for t in ts])
        targets = [torch.tensor(self.cs.encode(s), dtype=torch.long) for s in txts]
        return x, torch.cat(targets), torch.tensor([len(t) for t in targets]), widths, list(txts)


def _worker_init(_):
    torch.set_num_threads(1)


def build_loaders(cfg: dict, cs: Charset) -> dict:
    d = cfg["data"]
    train_fonts, _, _ = font_split(cfg, cs)
    data_dir = Path(cfg["data_dir"])
    if not (data_dir / "val" / "labels.tsv").exists():
        raise SystemExit(f"Chưa có tập val trong {data_dir}. Chạy trước: python -m ocrproj.make_data --config <cùng config>")
    tr = SynthLines(cfg, cs, train_fonts, d["train_per_epoch"], seed=cfg["train"]["seed"])
    va = FolderLines(data_dir / "val", cs, cfg["render"]["height"], cfg["render"]["max_width"])
    col, nw, bs = Collate(cs), d["num_workers"], cfg["train"]["batch_size"]
    kw = dict(collate_fn=col, num_workers=nw, worker_init_fn=_worker_init, persistent_workers=False, pin_memory=torch.cuda.is_available())
    return {"train": DataLoader(tr, bs, shuffle=True, drop_last=True, **kw), "val": DataLoader(va, bs * 2, shuffle=False, **kw)}
