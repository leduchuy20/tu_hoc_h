"""Đánh giá checkpoint tốt nhất của một lần chạy, mặc định trên tập TEST (chỉ làm ở cuối dự án).

    python -m cnnproj.evaluate --run runs/resnet18_ft_s42
    python -m cnnproj.evaluate --run runs/resnet18_ft_s42 --split val

Ghi ra trong thư mục run: report_<split>.txt, confusion_<split>.png, errors_<split>.png, metrics_<split>.json
"""
from __future__ import annotations

import argparse
import json
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import torch  # noqa: E402
from sklearn.metrics import classification_report, confusion_matrix  # noqa: E402

from .data import IMAGENET_MEAN, IMAGENET_STD, build_loaders  # noqa: E402
from .engine import evaluate, pick_amp, pick_device  # noqa: E402
from .models import build_model  # noqa: E402


def plot_confusion(cm, classes, path, title):
    cmn = cm / cm.sum(1, keepdims=True).clip(min=1)
    fig, ax = plt.subplots(figsize=(7.5, 6.5))
    im = ax.imshow(cmn, cmap="Blues", vmin=0, vmax=1)
    ax.set_xticks(range(len(classes)), classes, rotation=45, ha="right", fontsize=8)
    ax.set_yticks(range(len(classes)), classes, fontsize=8)
    for i in range(len(classes)):
        for j in range(len(classes)):
            if cm[i, j]:
                ax.text(j, i, cm[i, j], ha="center", va="center", fontsize=7, color="white" if cmn[i, j] > .5 else "black")
    ax.set_xlabel("Dự đoán"); ax.set_ylabel("Nhãn thật"); ax.set_title(title)
    fig.colorbar(im, fraction=.046); fig.tight_layout(); fig.savefig(path, dpi=130); plt.close(fig)


def plot_errors(dataset, res, classes, path, k=16):
    wrong = [i for i, (p, g) in enumerate(zip(res["preds"], res["gold"])) if p != g]
    if not wrong:
        return 0
    conf = res["probs"].max(1)
    wrong = sorted(wrong, key=lambda i: -conf[i])[:k]       # sai mà tự tin nhất: đáng xem nhất
    cols = 4
    rows = int(np.ceil(len(wrong) / cols))
    fig, axs = plt.subplots(rows, cols, figsize=(cols * 2.4, rows * 2.6))
    mean, std = np.array(IMAGENET_MEAN), np.array(IMAGENET_STD)
    for ax in np.array(axs).ravel():
        ax.axis("off")
    for ax, i in zip(np.array(axs).ravel(), wrong):
        x, _ = dataset[i]
        ax.imshow(np.clip(x.permute(1, 2, 0).numpy() * std + mean, 0, 1))
        ax.set_title(f"thật: {classes[res['gold'][i]]}\nđoán: {classes[res['preds'][i]]} ({conf[i]:.0%})", fontsize=7)
    fig.tight_layout(); fig.savefig(path, dpi=130); plt.close(fig)
    return len(wrong)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--run", required=True, help="thư mục một lần chạy, ví dụ runs/resnet18_ft_s42")
    ap.add_argument("--split", default="test", choices=["val", "test"])
    a = ap.parse_args(argv)
    run_dir = Path(a.run)
    ck = torch.load(run_dir / "best.pt", map_location="cpu", weights_only=False)
    cfg, classes = ck["cfg"], ck["classes"]
    dev, amp_dtype = pick_device(), pick_amp(cfg["train"]["amp"])
    loaders, _ = build_loaders(cfg, verbose=False)
    model, _ = build_model(dict(cfg, model=dict(cfg["model"], pretrained=False)), len(classes))
    model.load_state_dict(ck["model"]); model.to(dev)
    res = evaluate(model, loaders[a.split], dev, amp_dtype)
    rep = classification_report(res["gold"], res["preds"], labels=list(range(len(classes))), target_names=classes, digits=4, zero_division=0)
    print(rep)
    (run_dir / f"report_{a.split}.txt").write_text(rep)
    cm = confusion_matrix(res["gold"], res["preds"], labels=list(range(len(classes))))
    plot_confusion(cm, classes, run_dir / f"confusion_{a.split}.png", f"{cfg['name']} (seed {cfg['train']['seed']}) · {a.split}")
    n_err = plot_errors(loaders[a.split].dataset, res, classes, run_dir / f"errors_{a.split}.png")
    out = {"split": a.split, "acc": res["acc"], "f1": res["f1"], "loss": res["loss"], "n": len(res["gold"]), "errors_shown": n_err}
    (run_dir / f"metrics_{a.split}.json").write_text(json.dumps(out, indent=2))
    print(f"{a.split}: acc {res['acc']:.4f} | macro-F1 {res['f1']:.4f} | ảnh đã lưu trong {run_dir}")
    return out


if __name__ == "__main__":
    main()
