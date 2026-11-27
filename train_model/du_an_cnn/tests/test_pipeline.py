"""Kiểm thử nhanh trên dữ liệu giả, chạy được trên CPU:  pytest -q"""
import json
import math
import sys
from pathlib import Path

import torch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from cnnproj.config import load_config  # noqa: E402
from cnnproj.data import SyntheticImages, make_splits  # noqa: E402
from cnnproj.models import build_model  # noqa: E402

FAKE = ["data.source=fake", "data.fake_per_class=12", "data.img_size=32", "data.num_workers=0",
        "model.pretrained=false", "train.batch_size=16", "train.epochs=2", "train.amp=fp32"]


def test_config_coerces_numbers():
    cfg = load_config(ROOT / "configs/resnet18_ft.yaml", ["train.lr=1e-3"])
    assert isinstance(cfg["train"]["lr"], float) and math.isclose(cfg["train"]["lr"], 1e-3)


def test_split_is_stratified_and_disjoint():
    src = SyntheticImages(n_classes=5, per_class=40)
    sp = make_splits(src.targets, [0.7, 0.15, 0.15], seed=0)
    assert sum(len(v) for v in sp.values()) == 200
    assert not set(sp["train"]) & set(sp["test"])
    for name in sp:
        labels = [src.targets[i] for i in sp[name]]
        counts = [labels.count(c) for c in range(5)]
        assert max(counts) - min(counts) <= 1, (name, counts)


def test_models_output_shape():
    for arch in ["smallcnn", "resnet18"]:
        cfg = load_config(None, FAKE + [f"model.arch={arch}"])
        m, head = build_model(cfg, 7)
        assert m(torch.randn(2, 3, 32, 32)).shape == (2, 7)
        assert any(n.startswith(head) for n, _ in m.named_parameters())


def test_train_and_evaluate_end_to_end(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    from cnnproj import evaluate, train
    cfg = load_config(ROOT / "configs/resnet18_ft.yaml", FAKE + ["model.arch=smallcnn", "train.freeze_epochs=1", f"out_dir={tmp_path / 'runs'}"])
    m = train.run(cfg)
    assert 0 <= m["best_val_f1"] <= 1
    run_dir = tmp_path / "runs" / "resnet18_ft_s42"
    assert (run_dir / "log.csv").read_text().count("\n") == 3          # tiêu đề + 2 epoch
    out = evaluate.main(["--run", str(run_dir), "--split", "test"])
    assert (run_dir / "confusion_test.png").exists() and 0 <= out["f1"] <= 1
    again = train.run(cfg)                                              # chạy lại: tiếp tục từ last.pt, không train thêm
    assert again["best_val_f1"] == m["best_val_f1"]
    assert json.loads((run_dir / "metrics.json").read_text())["seed"] == 42
