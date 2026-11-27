"""Đọc cấu hình YAML, cho phép ghi đè từ dòng lệnh: --set train.lr=1e-3 model.hidden=128."""
from __future__ import annotations

import copy
from pathlib import Path

import yaml

DEFAULTS = {
    "name": "run",
    "out_dir": "runs",
    "data_dir": "data",                  # nơi lưu tập val / test cố định (PNG + labels.tsv)
    "fonts": {
        "dirs": ["fonts"],               # thư mục font (scripts/get_fonts.py tải về đây); font DejaVu của matplotlib luôn được thêm
        "use_system": False,             # True: thêm font của hệ điều hành (mỗi máy một khác → khó tái lập)
        "test_families": ["Lora", "Merriweather", "Literata", "Playfair Display", "Patrick Hand"],   # "auto" hoặc danh sách
        "only_families": None,           # giới hạn font train (ablation ít font), vd ["DejaVu"]
    },
    "text": {
        "mix": {"words": 0.5, "syll": 0.3, "num": 0.2},
        "max_len": 40,
        "file": None,                    # file văn bản của bạn (mỗi dòng một câu), trộn thêm vào
        "file_weight": 0.5,
    },
    "render": {
        "height": 32,
        "max_width": 640,
        "aug": True,                     # False: ảnh sạch (ablation)
    },
    "data": {
        "train_per_epoch": 40000,        # ảnh train được VẼ MỚI mỗi epoch (không bao giờ lặp lại)
        "n_val": 2000,                   # font train, văn bản mới
        "n_test": 2000,                  # font giữ riêng (chưa thấy khi train)
        "data_seed": 2024,               # cố định tập val / test, KHÔNG đổi theo seed train
        "num_workers": 2,
    },
    "model": {
        "cnn": [32, 64, 128, 128, 256, 256],
        "rnn": "lstm",                   # lstm | none (ablation: bỏ ngữ cảnh hai chiều)
        "hidden": 128,
        "layers": 2,
        "dropout": 0.1,
    },
    "train": {
        "epochs": 20,
        "batch_size": 64,
        "lr": 1e-3,
        "weight_decay": 1e-4,
        "clip": 5.0,
        "amp": "auto",                   # auto | fp16 | bf16 | fp32
        "patience": 6,
        "seed": 42,
        "max_steps_per_epoch": 0,        # >0: chạy thử nhanh
        "eval_max": 0,                   # >0: chỉ đánh giá n ảnh val mỗi epoch (nhanh hơn)
    },
}

FLOAT_KEYS = {("train", "lr"), ("train", "weight_decay"), ("train", "clip"), ("model", "dropout"), ("text", "file_weight")}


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
    if text.startswith("["):
        return yaml.safe_load(text)
    for cast in (int, float):
        try:
            return cast(text)
        except ValueError:
            pass
    return text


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
    for sec, k in FLOAT_KEYS:            # YAML 1.1 đọc "1e-3" thành chuỗi: ép kiểu cho chắc
        if cfg[sec].get(k) is not None:
            cfg[sec][k] = float(cfg[sec][k])
    return cfg


def save_config(cfg: dict, path: str | Path) -> None:
    with open(path, "w", encoding="utf-8") as f:
        yaml.safe_dump(cfg, f, allow_unicode=True, sort_keys=False)
