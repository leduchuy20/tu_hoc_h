"""Vòng lặp train / đánh giá, mixed precision, seed."""
from __future__ import annotations

import os
import random

import numpy as np
import torch
import torch.nn as nn
from sklearn.metrics import f1_score


def set_seed(seed: int) -> None:
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    torch.cuda.manual_seed_all(seed)
    os.environ["PYTHONHASHSEED"] = str(seed)


def pick_device() -> torch.device:
    return torch.device("cuda" if torch.cuda.is_available() else "cpu")


def pick_amp(choice: str):
    """auto: GPU Ampere trở lên → bf16; T4 (Turing) → fp16; CPU → tắt."""
    if not torch.cuda.is_available() or choice == "fp32":
        return None
    if choice in ("fp16", "bf16"):
        return torch.float16 if choice == "fp16" else torch.bfloat16
    major, _ = torch.cuda.get_device_capability()
    return torch.bfloat16 if major >= 8 else torch.float16


def train_one_epoch(model, loader, loss_fn, opt, sched, scaler, amp_dtype, dev, accum=1, max_steps=0):
    model.train()
    total, n = 0.0, 0
    opt.zero_grad(set_to_none=True)
    steps = len(loader) if not max_steps else min(max_steps, len(loader))
    for i, (x, y) in enumerate(loader):
        if i >= steps:
            break
        x, y = x.to(dev, non_blocking=True), y.to(dev, non_blocking=True)
        with torch.autocast(device_type=dev.type, dtype=amp_dtype or torch.float32, enabled=amp_dtype is not None):
            loss = loss_fn(model(x), y)
        if not torch.isfinite(loss):
            raise FloatingPointError(f"Loss = {loss.item()} ở batch {i}: giảm LR, kiểm tra dữ liệu / GradScaler")
        scaler.scale(loss / accum).backward()
        if (i + 1) % accum == 0 or i + 1 == steps:
            scaler.unscale_(opt)
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            scaler.step(opt)
            scaler.update()
            opt.zero_grad(set_to_none=True)
            sched.step()
        total += loss.item() * len(y)
        n += len(y)
    return total / max(n, 1)


@torch.no_grad()
def evaluate(model, loader, dev, amp_dtype=None, max_steps=0):
    model.eval()
    loss_sum, preds, gold, probs = 0.0, [], [], []
    for i, (x, y) in enumerate(loader):
        if max_steps and i >= max_steps:
            break
        x, y = x.to(dev, non_blocking=True), y.to(dev, non_blocking=True)
        with torch.autocast(device_type=dev.type, dtype=amp_dtype or torch.float32, enabled=amp_dtype is not None):
            out = model(x)
        out = out.float()
        loss_sum += nn.functional.cross_entropy(out, y, reduction="sum").item()
        probs.append(out.softmax(1).cpu())
        preds += out.argmax(1).tolist()
        gold += y.tolist()
    n = max(len(gold), 1)
    return {
        "loss": loss_sum / n,
        "acc": float(np.mean(np.array(preds) == np.array(gold))) if gold else 0.0,
        "f1": float(f1_score(gold, preds, average="macro")) if gold else 0.0,
        "preds": preds,
        "gold": gold,
        "probs": torch.cat(probs).numpy() if probs else np.zeros((0, 0)),
    }
