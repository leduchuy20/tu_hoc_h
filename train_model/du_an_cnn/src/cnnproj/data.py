"""Dữ liệu: tải EuroSAT / đọc ImageFolder / sinh ảnh giả, chia tập có stratify, kiểm tra trùng lặp."""
from __future__ import annotations

import hashlib
import json
import random
from collections import Counter
from pathlib import Path

import numpy as np
import torch
from PIL import Image
from sklearn.model_selection import train_test_split
from torch.utils.data import DataLoader, Dataset
from torchvision import datasets, transforms

IMAGENET_MEAN, IMAGENET_STD = [0.485, 0.456, 0.406], [0.229, 0.224, 0.225]


class SyntheticImages:
    """Ảnh giả có quy luật theo lớp (màu + sọc) để chạy thử pipeline mà không cần tải dữ liệu."""

    def __init__(self, n_classes=10, per_class=40, size=64, seed=0):
        self.classes = [f"class_{i}" for i in range(n_classes)]
        self.targets = [c for c in range(n_classes) for _ in range(per_class)]
        self.size, self.seed = size, seed
        self.samples = [(f"synthetic://{i}", t) for i, t in enumerate(self.targets)]

    def load(self, idx: int) -> Image.Image:
        t = self.targets[idx]
        rng = np.random.default_rng(self.seed * 100003 + idx)
        hue = np.array([(t * 37) % 255, (t * 91) % 255, (t * 53) % 255], dtype=np.float32)
        img = np.ones((self.size, self.size, 3), np.float32) * hue
        img[:, :: 2 + t % 5] += 60                      # sọc theo lớp
        img += rng.normal(0, 25, img.shape)
        return Image.fromarray(np.clip(img, 0, 255).astype("uint8"))


class ImageListDataset(Dataset):
    """Dataset từ danh sách chỉ số + một nguồn ảnh, kèm transform riêng (train / eval)."""

    def __init__(self, source, indices, transform):
        self.source, self.indices, self.transform = source, list(indices), transform
        self.targets = [source.targets[i] for i in self.indices]

    def __len__(self):
        return len(self.indices)

    def __getitem__(self, i):
        j = self.indices[i]
        if isinstance(self.source, SyntheticImages):
            img = self.source.load(j)
        else:
            img = self.source.loader(self.source.samples[j][0]).convert("RGB")
        return self.transform(img), self.source.targets[j]


def load_source(cfg: dict):
    d = cfg["data"]
    if d["source"] == "eurosat":
        return datasets.EuroSAT(root=d["root"], download=True)      # ~90 MB, 27.000 ảnh 64×64, 10 lớp
    if d["source"] == "folder":
        assert d["folder"], "data.folder phải trỏ tới thư mục ImageFolder"
        return datasets.ImageFolder(d["folder"])
    if d["source"] == "fake":
        return SyntheticImages(per_class=d["fake_per_class"], seed=d["split_seed"])
    raise ValueError(f"data.source không hợp lệ: {d['source']}")


def make_splits(targets: list[int], ratios, seed: int) -> dict[str, list[int]]:
    """Chia train/val/test có stratify (giữ tỉ lệ lớp), cố định theo seed."""
    idx = np.arange(len(targets))
    y = np.array(targets)
    tr_r, va_r, te_r = ratios
    tr, rest = train_test_split(idx, test_size=va_r + te_r, stratify=y, random_state=seed)
    va, te = train_test_split(rest, test_size=te_r / (va_r + te_r), stratify=y[rest], random_state=seed)
    out = {"train": sorted(tr.tolist()), "val": sorted(va.tolist()), "test": sorted(te.tolist())}
    assert not (set(out["train"]) & set(out["val"]) or set(out["train"]) & set(out["test"]) or set(out["val"]) & set(out["test"]))
    return out


def get_splits(cfg: dict, source) -> dict[str, list[int]]:
    """Đọc file chia tập nếu đã có (để mọi lần chạy / mọi mô hình dùng CÙNG một cách chia)."""
    d = cfg["data"]
    ratio = "-".join(str(round(r * 100)) for r in d["split"])
    path = Path("splits") / f"{d['source']}_{len(source.targets)}_{ratio}_s{d['split_seed']}.json"
    if path.exists():
        return json.loads(path.read_text())
    splits = make_splits(source.targets, d["split"], d["split_seed"])
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(splits))
    return splits


def find_cross_split_duplicates(source, splits) -> list[tuple[str, str, str]]:
    """Tìm file có nội dung giống hệt nhau nằm ở hai tập khác nhau (một dạng rò rỉ dữ liệu)."""
    if isinstance(source, SyntheticImages):
        return []
    owner: dict[str, tuple[str, str]] = {}
    dups = []
    for name, ids in splits.items():
        for i in ids:
            path = source.samples[i][0]
            h = hashlib.md5(Path(path).read_bytes()).hexdigest()
            if h in owner and owner[h][0] != name:
                dups.append((owner[h][1], path, f"{owner[h][0]}↔{name}"))
            owner.setdefault(h, (name, path))
    return dups


def build_transforms(cfg: dict):
    d = cfg["data"]
    size = (d["img_size"], d["img_size"])
    norm = transforms.Normalize(IMAGENET_MEAN, IMAGENET_STD)
    aug = []
    if d["hflip"]:
        aug.append(transforms.RandomHorizontalFlip())
    if d["vflip"]:
        aug.append(transforms.RandomVerticalFlip())
    if d["rotate90"]:
        aug.append(transforms.RandomChoice([transforms.RandomRotation((a, a)) for a in (0, 90, 180, 270)]))
    train_tf = transforms.Compose([transforms.Resize(size), *aug, transforms.ToTensor(), norm])
    eval_tf = transforms.Compose([transforms.Resize(size), transforms.ToTensor(), norm])
    return train_tf, eval_tf


def _worker_init(worker_id):
    seed = torch.initial_seed() % 2**32
    np.random.seed(seed)
    random.seed(seed)


def build_loaders(cfg: dict, verbose: bool = True):
    d, t = cfg["data"], cfg["train"]
    source = load_source(cfg)
    splits = get_splits(cfg, source)
    if verbose:
        counts = {k: Counter(source.targets[i] for i in v) for k, v in splits.items()}
        print(f"Nguồn: {d['source']} | {len(source.targets)} ảnh | {len(source.classes)} lớp")
        for k, v in splits.items():
            print(f"  {k:5s}: {len(v):6d} ảnh | nhỏ nhất / lớn nhất mỗi lớp: {min(counts[k].values())} / {max(counts[k].values())}")
    if d.get("check_duplicates"):
        dups = find_cross_split_duplicates(source, splits)
        if dups:
            print(f"⚠️  {len(dups)} cặp ảnh trùng nội dung nằm ở hai tập khác nhau (rò rỉ!). Ví dụ: {dups[:3]}")
        elif verbose and d["source"] != "fake":
            print("  ✓ Không có ảnh trùng nội dung giữa các tập")
    train_tf, eval_tf = build_transforms(cfg)
    g = torch.Generator()
    g.manual_seed(t["seed"])
    common = dict(num_workers=d["num_workers"], pin_memory=torch.cuda.is_available(), worker_init_fn=_worker_init)
    train_ds = ImageListDataset(source, splits["train"], train_tf)
    loaders = {
        "train": DataLoader(train_ds, batch_size=t["batch_size"], shuffle=True, drop_last=len(train_ds) > t["batch_size"], generator=g, **common),
        "val": DataLoader(ImageListDataset(source, splits["val"], eval_tf), batch_size=t["batch_size"] * 2, shuffle=False, **common),
        "test": DataLoader(ImageListDataset(source, splits["test"], eval_tf), batch_size=t["batch_size"] * 2, shuffle=False, **common),
    }
    return loaders, source.classes
