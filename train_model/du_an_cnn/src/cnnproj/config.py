"""Đọc cấu hình YAML, cho phép ghi đè từ dòng lệnh: --set train.lr=1e-3 data.img_size=64."""
from __future__ import annotations

import copy
from pathlib import Path

import yaml

DEFAULTS = {
    "name": "run",
    "out_dir": "runs",
    "data": {
        "source": "eurosat",        # eurosat | folder | fake
        "root": "data",             # nơi tải / lưu dữ liệu
        "folder": None,             # source=folder: thư mục ImageFolder (mỗi lớp một thư mục con)
        "split": [0.70, 0.15, 0.15],
        "split_seed": 42,           # chia tập cố định, KHÔNG đổi theo seed train
        "img_size": 128,
        "hflip": True,
        "vflip": True,
        "rotate90": True,           # ảnh vệ tinh: xoay 90° không đổi nghĩa; ảnh hoá file nhị phân thì nên tắt
        "num_workers": 2,
        "fake_per_class": 40,       # source=fake: số ảnh giả mỗi lớp (chạy thử nhanh trên CPU)
        "check_duplicates": True,
    },
    "model": {
        "arch": "resnet18",         # smallcnn | resnet18 | resnet50 | efficientnet_b0 | convnext_tiny
        "pretrained": True,
        "dropout": 0.2,
    },
    "train": {
        "epochs": 12,
        "freeze_epochs": 2,         # 0 = fine-tune toàn bộ ngay; -1 = đóng băng suốt (linear probe)
        "batch_size": 128,
        "accum": 1,
        "lr": 3e-4,
        "head_lr_mult": 10.0,
        "weight_decay": 1e-4,
        "label_smoothing": 0.0,
        "warmup": 0.05,
        "amp": "auto",              # auto | fp16 | bf16 | fp32   (auto: T4 -> fp16)
        "patience": 4,
        "seed": 42,
        "class_weights": False,
        "max_steps_per_epoch": 0,   # >0: giới hạn số batch mỗi epoch (để chạy thử)
    },
}

FLOAT_KEYS = {"lr", "head_lr_mult", "weight_decay", "label_smoothing", "warmup", "dropout"}


def _merge(base: dict, new: dict) -> dict:
    out = copy.deepcopy(base)
    for k, v in (new or {}).items():
        out[k] = _merge(out[k], v) if isinstance(v, dict) and isinstance(out.get(k), dict) else v
    return out


def _parse_value(text: str):
    low = text.lower()
    if low in ("true", "false"):
        return low == "true"
    if low in ("none", "null"):
        return None
    for cast in (int, float):
        try:
            return cast(text)
        except ValueError:
            pass
    return text


def _coerce(cfg: dict) -> dict:
    # YAML 1.1 đọc "3e-4" thành chuỗi: ép kiểu các khoá số thực cho chắc
    for sec in ("train", "model"):
        for k in FLOAT_KEYS:
            if k in cfg[sec] and cfg[sec][k] is not None:
                cfg[sec][k] = float(cfg[sec][k])
    cfg["data"]["split"] = [float(x) for x in cfg["data"]["split"]]
    assert abs(sum(cfg["data"]["split"]) - 1) < 1e-6, "data.split phải có tổng = 1"
    return cfg


def load_config(path: str | Path | None = None, overrides: list[str] | None = None) -> dict:
    cfg = copy.deepcopy(DEFAULTS)
    if path:
        with open(path, encoding="utf-8") as f:
            cfg = _merge(cfg, yaml.safe_load(f) or {})
    for item in overrides or []:
        key, _, val = item.partition("=")
        node = cfg
        *parents, last = key.strip().split(".")
        for p in parents:
            node = node.setdefault(p, {})
        node[last] = _parse_value(val.strip())
    return _coerce(cfg)


def save_config(cfg: dict, path: str | Path) -> None:
    with open(path, "w", encoding="utf-8") as f:
        yaml.safe_dump(cfg, f, allow_unicode=True, sort_keys=False)
