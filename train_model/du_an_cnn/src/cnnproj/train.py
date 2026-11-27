"""Train một cấu hình, một seed.

    python -m cnnproj.train --config configs/resnet18_ft.yaml
    python -m cnnproj.train --config configs/resnet18_ft.yaml --set train.seed=1 data.img_size=64

Kết quả nằm ở runs/<name>_s<seed>/: config.yaml, log.csv, best.pt, last.pt, metrics.json.
Chạy lại cùng lệnh sẽ tự tiếp tục từ last.pt (khi Colab bị ngắt).
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import time
from pathlib import Path

import numpy as np
import torch
import torch.nn as nn

from .config import load_config, save_config
from .data import build_loaders
from .engine import evaluate, pick_amp, pick_device, set_seed, train_one_epoch
from .models import build_model, count_params


def run(cfg: dict) -> dict:
    t = cfg["train"]
    set_seed(t["seed"])
    dev, amp_dtype = pick_device(), pick_amp(t["amp"])
    run_dir = Path(cfg["out_dir"]) / f"{cfg['name']}_s{t['seed']}"
    run_dir.mkdir(parents=True, exist_ok=True)
    save_config(cfg, run_dir / "config.yaml")
    print(f"Thiết bị: {dev} | mixed precision: {amp_dtype} | thư mục: {run_dir}")

    loaders, classes = build_loaders(cfg)
    model, head_prefix = build_model(cfg, len(classes))
    model.to(dev)
    head = [p for n, p in model.named_parameters() if n.startswith(head_prefix)]
    body = [p for n, p in model.named_parameters() if not n.startswith(head_prefix)]
    opt = torch.optim.AdamW([{"params": body, "lr": t["lr"]},
                             {"params": head, "lr": t["lr"] * t["head_lr_mult"]}], weight_decay=t["weight_decay"])
    steps_per_epoch = len(loaders["train"]) if not t["max_steps_per_epoch"] else min(t["max_steps_per_epoch"], len(loaders["train"]))
    total = max(1, math.ceil(steps_per_epoch / t["accum"]) * t["epochs"])
    warm = max(1, int(t["warmup"] * total))
    sched = torch.optim.lr_scheduler.LambdaLR(
        opt, lambda s: (s + 1) / warm if s < warm else 0.5 * (1 + math.cos(math.pi * min(1.0, (s - warm) / max(1, total - warm)))))
    scaler = torch.amp.GradScaler("cuda", enabled=(amp_dtype == torch.float16))

    weight = None
    if t["class_weights"]:
        counts = np.bincount(loaders["train"].dataset.targets, minlength=len(classes))
        weight = torch.tensor(counts.sum() / (len(classes) * np.maximum(counts, 1)), dtype=torch.float32, device=dev)
    loss_fn = nn.CrossEntropyLoss(weight=weight, label_smoothing=t["label_smoothing"])

    last_p, best_p, log_p = run_dir / "last.pt", run_dir / "best.pt", run_dir / "log.csv"
    start, best, bad, elapsed = 0, -1.0, 0, 0.0
    if last_p.exists():
        ck = torch.load(last_p, map_location=dev, weights_only=False)
        model.load_state_dict(ck["model"]); opt.load_state_dict(ck["opt"])
        sched.load_state_dict(ck["sched"]); scaler.load_state_dict(ck["scaler"])
        start, best, bad, elapsed = ck["epoch"] + 1, ck["best"], ck["bad"], ck.get("elapsed", 0.0)
        print(f"↻ Tiếp tục từ epoch {start} (best macro-F1 = {best:.4f})")
    if not log_p.exists():
        with open(log_p, "w", newline="") as f:
            csv.writer(f).writerow(["epoch", "train_loss", "val_loss", "val_acc", "val_f1", "lr", "sec", "frozen"])

    n_total, _ = count_params(model)
    for epoch in range(start, t["epochs"]):
        frozen = t["freeze_epochs"] < 0 or epoch < t["freeze_epochs"]
        for p in body:
            p.requires_grad = not frozen
        t0 = time.time()
        tr_loss = train_one_epoch(model, loaders["train"], loss_fn, opt, sched, scaler, amp_dtype, dev,
                                  t["accum"], t["max_steps_per_epoch"])
        ev = evaluate(model, loaders["val"], dev, amp_dtype, t["max_steps_per_epoch"])
        sec = time.time() - t0
        elapsed += sec
        print(f"epoch {epoch:2d} | train {tr_loss:.4f} | val {ev['loss']:.4f} | acc {ev['acc']:.4f} | "
              f"macro-F1 {ev['f1']:.4f} | {sec:5.1f}s{' | backbone đóng băng' if frozen else ''}")
        with open(log_p, "a", newline="") as f:
            csv.writer(f).writerow([epoch, round(tr_loss, 5), round(ev["loss"], 5), round(ev["acc"], 5),
                                    round(ev["f1"], 5), f"{opt.param_groups[0]['lr']:.3e}", round(sec, 1), int(frozen)])
        if ev["f1"] > best:
            best, bad = ev["f1"], 0
            torch.save({"model": model.state_dict(), "classes": classes, "cfg": cfg, "epoch": epoch}, best_p)
        else:
            bad += 1
        torch.save({"epoch": epoch, "model": model.state_dict(), "opt": opt.state_dict(), "sched": sched.state_dict(),
                    "scaler": scaler.state_dict(), "best": best, "bad": bad, "elapsed": elapsed}, last_p)
        if bad >= t["patience"]:
            print(f"⏹ Early stopping: macro-F1 không cải thiện sau {t['patience']} epoch")
            break

    trainable = sum(p.numel() for p in (head if t["freeze_epochs"] < 0 else body + head))
    metrics = {"name": cfg["name"], "arch": cfg["model"]["arch"], "seed": t["seed"], "best_val_f1": best,
               "best_epoch": torch.load(best_p, map_location="cpu", weights_only=False)["epoch"],
               "params_total": n_total, "params_trained": trainable, "train_minutes": round(elapsed / 60, 2),
               "device": torch.cuda.get_device_name(0) if torch.cuda.is_available() else "cpu"}
    (run_dir / "metrics.json").write_text(json.dumps(metrics, ensure_ascii=False, indent=2))
    print(f"✓ Xong. Best val macro-F1 = {best:.4f} (epoch {metrics['best_epoch']}). Tiếp theo: python -m cnnproj.evaluate --run {run_dir}")
    return metrics


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--config", required=True)
    ap.add_argument("--set", nargs="*", default=[], help="ghi đè, ví dụ train.lr=1e-3 data.img_size=64")
    a = ap.parse_args(argv)
    return run(load_config(a.config, a.set))


if __name__ == "__main__":
    main()
