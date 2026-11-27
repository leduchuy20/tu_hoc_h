"""Train một cấu hình.

    python -m ocrproj.train --config configs/crnn_base.yaml
    python -m ocrproj.train --config configs/crnn_base.yaml --set train.epochs=5 model.hidden=96

Kết quả ở runs/<name>_s<seed>/: config.yaml, log.csv, best.pt (CER val thấp nhất), last.pt, metrics.json.
Chạy lại cùng lệnh sẽ tự tiếp tục từ last.pt (khi Colab bị ngắt).
"""
from __future__ import annotations

import argparse
import csv
import json
import time
from pathlib import Path

import torch
import torch.nn as nn

from .charset import Charset
from .config import load_config, save_config
from .data import build_loaders
from .engine import evaluate, pick_amp, pick_device, set_seed, train_one_epoch
from .model import build_model, count_params


def run(cfg: dict) -> dict:
    t = cfg["train"]
    set_seed(t["seed"])
    dev, amp = pick_device(), pick_amp(t["amp"])
    run_dir = Path(cfg["out_dir"]) / f"{cfg['name']}_s{t['seed']}"
    run_dir.mkdir(parents=True, exist_ok=True)
    save_config(cfg, run_dir / "config.yaml")
    cs = Charset()
    loaders = build_loaders(cfg, cs)
    model = build_model(cfg, len(cs)).to(dev)
    print(f"Thiết bị: {dev} | mixed precision: {amp} | {count_params(model) / 1e6:.2f} triệu tham số | {len(cs)} lớp (gồm blank) | {run_dir}")

    steps = len(loaders["train"]) if not t["max_steps_per_epoch"] else min(t["max_steps_per_epoch"], len(loaders["train"]))
    opt = torch.optim.AdamW(model.parameters(), lr=t["lr"], weight_decay=t["weight_decay"])
    sched = torch.optim.lr_scheduler.OneCycleLR(opt, max_lr=t["lr"], total_steps=max(2, steps * t["epochs"]), pct_start=0.1)
    scaler = torch.amp.GradScaler("cuda", enabled=(amp == torch.float16))
    ctc = nn.CTCLoss(blank=0, zero_infinity=True)        # zero_infinity: bỏ qua mẫu không thể căn (ảnh quá hẹp so với nhãn)

    last_p, best_p, log_p = run_dir / "last.pt", run_dir / "best.pt", run_dir / "log.csv"
    start, best, bad, elapsed = 0, 9.9, 0, 0.0
    if last_p.exists():
        ck = torch.load(last_p, map_location=dev, weights_only=False)
        model.load_state_dict(ck["model"]); opt.load_state_dict(ck["opt"]); sched.load_state_dict(ck["sched"]); scaler.load_state_dict(ck["scaler"])
        start, best, bad, elapsed = ck["epoch"] + 1, ck["best"], ck["bad"], ck.get("elapsed", 0.0)
        print(f"↻ Tiếp tục từ epoch {start} (CER val tốt nhất = {best:.4f})")
    if not log_p.exists():
        with open(log_p, "w", newline="") as f:
            csv.writer(f).writerow(["epoch", "train_loss", "val_loss", "val_cer", "val_wer", "val_line_acc", "lr", "sec"])

    for epoch in range(start, t["epochs"]):
        loaders["train"].dataset.set_epoch(epoch)
        t0 = time.time()
        tr = train_one_epoch(model, loaders["train"], ctc, opt, sched, scaler, amp, dev, t["clip"], t["max_steps_per_epoch"])
        ev = evaluate(model, loaders["val"], cs, dev, amp, ctc, t["eval_max"])
        sec = time.time() - t0; elapsed += sec
        lr = opt.param_groups[0]["lr"]
        print(f"epoch {epoch:2d} | train {tr:.4f} | val {ev['loss']:.4f} | CER {ev['cer']:.2%} | WER {ev['wer']:.2%} | đúng cả dòng {ev['line_acc']:.1%} | {sec:.0f}s")
        for ref, hyp in ev["examples"][:2]:
            print(f"      {ref!r} → {hyp!r}")
        with open(log_p, "a", newline="") as f:
            csv.writer(f).writerow([epoch, f"{tr:.5f}", f"{ev['loss']:.5f}", f"{ev['cer']:.5f}", f"{ev['wer']:.5f}", f"{ev['line_acc']:.5f}", f"{lr:.2e}", f"{sec:.1f}"])
        if ev["cer"] < best - 1e-5:
            best, bad = ev["cer"], 0
            torch.save({"model": model.state_dict(), "cfg": cfg, "epoch": epoch, "val": {k: v for k, v in ev.items() if k != "examples"}}, best_p)
        else:
            bad += 1
        torch.save({"model": model.state_dict(), "opt": opt.state_dict(), "sched": sched.state_dict(), "scaler": scaler.state_dict(),
                    "epoch": epoch, "best": best, "bad": bad, "elapsed": elapsed}, last_p)
        if bad >= t["patience"]:
            print(f"Dừng sớm: CER val không giảm sau {t['patience']} epoch.")
            break

    m = {"name": cfg["name"], "seed": t["seed"], "best_val_cer": best, "params": count_params(model), "minutes": round(elapsed / 60, 1),
         "device": torch.cuda.get_device_name(0) if dev.type == "cuda" else "cpu"}
    json.dump(m, open(run_dir / "metrics.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("Xong:", m)
    return m


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--config")
    ap.add_argument("--set", nargs="*", default=[])
    a = ap.parse_args()
    run(load_config(a.config, a.set))


if __name__ == "__main__":
    main()
