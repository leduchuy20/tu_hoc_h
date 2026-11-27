"""Các phép thử trước khi train thật (Bài 10 của khoá):
  1. Xem phân bố dữ liệu và lưu một lưới ảnh SAU augmentation (ảnh mô hình thực sự nhìn thấy).
  2. Loss lúc khởi tạo phải gần ln(số lớp).
  3. Overfit một batch nhỏ: loss phải giảm về gần 0.

    python scripts/sanity_check.py --config configs/resnet18_ft.yaml
"""
import argparse
import math
import sys
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt  # noqa: E402
import numpy as np  # noqa: E402
import torch  # noqa: E402

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from cnnproj.config import load_config  # noqa: E402
from cnnproj.data import IMAGENET_MEAN, IMAGENET_STD, build_loaders  # noqa: E402
from cnnproj.engine import pick_device, set_seed  # noqa: E402
from cnnproj.models import build_model, count_params  # noqa: E402


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--config", required=True)
    ap.add_argument("--set", nargs="*", default=[])
    ap.add_argument("--steps", type=int, default=150)
    a = ap.parse_args(argv)
    cfg = load_config(a.config, a.set)
    set_seed(cfg["train"]["seed"])
    dev = pick_device()
    loaders, classes = build_loaders(cfg)
    x, y = next(iter(loaders["train"]))
    print(f"Batch: {tuple(x.shape)} | min {x.min():.2f} max {x.max():.2f} | nhãn trong batch: {sorted(set(y.tolist()))}")

    out = Path(cfg["out_dir"]); out.mkdir(parents=True, exist_ok=True)
    n = min(16, len(x)); mean, std = np.array(IMAGENET_MEAN), np.array(IMAGENET_STD)
    fig, axs = plt.subplots(2, 8, figsize=(16, 4.4))
    for ax, i in zip(axs.ravel(), range(16)):
        ax.axis("off")
        if i < n:
            ax.imshow(np.clip(x[i].permute(1, 2, 0).numpy() * std + mean, 0, 1)); ax.set_title(classes[y[i]], fontsize=8)
    fig.tight_layout(); fig.savefig(out / "sanity_batch.png", dpi=110); plt.close(fig)
    print(f"✓ Đã lưu lưới ảnh sau augmentation: {out / 'sanity_batch.png'}  ← mở ra xem nhãn có khớp ảnh không")

    model, _ = build_model(cfg, len(classes)); model.to(dev)
    tot, _ = count_params(model)
    print(f"Mô hình {cfg['model']['arch']}: {tot / 1e6:.2f} triệu tham số")
    loss_fn = torch.nn.CrossEntropyLoss()
    xb, yb = x[:16].to(dev), y[:16].to(dev)
    model.eval()
    with torch.no_grad():
        l0 = loss_fn(model(xb), yb).item()
    expect = math.log(len(classes))
    print(f"Loss lúc khởi tạo = {l0:.3f} | kỳ vọng ≈ ln({len(classes)}) = {expect:.3f}"
          f"{'  ✓' if abs(l0 - expect) < 0.6 * expect or cfg['model']['pretrained'] else '  ⚠️ lệch nhiều: kiểm tra đầu ra / nhãn'}")
    if cfg["model"]["pretrained"]:
        print("  (mô hình pretrained với đầu phân loại mới thường gần ln(C); lệch một chút là bình thường)")

    model.train()
    opt = torch.optim.AdamW(model.parameters(), lr=1e-3)
    for s in range(a.steps):
        loss = loss_fn(model(xb), yb)
        opt.zero_grad(); loss.backward(); opt.step()
        if s % 30 == 0 or s == a.steps - 1:
            print(f"  overfit 1 batch · bước {s:3d} · loss {loss.item():.4f}")
    ok = loss.item() < 0.1
    print("✓ Overfit được một batch: mô hình, loss và nhãn có vẻ khớp nhau." if ok else
          "⚠️ Không overfit được 16 ảnh: kiểm tra nhãn, loss, LR hoặc mô hình trước khi train thật.")
    return ok


if __name__ == "__main__":
    main()
