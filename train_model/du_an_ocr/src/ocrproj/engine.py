"""Vòng lặp train / đánh giá dùng chung."""
from __future__ import annotations

import os
import random

import numpy as np
import torch
import torch.nn as nn

from .model import greedy_decode, out_lengths
from .metrics import score


def set_seed(seed: int) -> None:
    random.seed(seed); np.random.seed(seed); torch.manual_seed(seed)
    os.environ["PYTHONHASHSEED"] = str(seed)


def pick_device() -> torch.device:
    return torch.device("cuda" if torch.cuda.is_available() else "cpu")


def pick_amp(mode: str):
    if not torch.cuda.is_available() or mode == "fp32":
        return None
    if mode == "bf16" or (mode == "auto" and torch.cuda.get_device_capability()[0] >= 8):
        return torch.bfloat16
    return torch.float16                                   # T4 (sm_75) không có bf16 phần cứng → fp16


def ctc_loss_fn(logits, targets, tlen, widths, ctc: nn.CTCLoss):
    # CTC tính tổng xác suất trên rất nhiều đường đi: làm ở float32, KHÔNG để ở fp16 (dễ tràn / mất chính xác)
    logp = logits.float().log_softmax(2)
    return ctc(logp, targets, out_lengths(widths), tlen)


def train_one_epoch(model, loader, ctc, opt, sched, scaler, amp, dev, clip, max_steps=0) -> float:
    model.train()
    tot, n = 0.0, 0
    for step, (x, y, tlen, w, _) in enumerate(loader):
        if max_steps and step >= max_steps:
            break
        x, y = x.to(dev, non_blocking=True), y.to(dev)
        with torch.autocast(dev.type, dtype=amp, enabled=amp is not None):
            logits = model(x)
        loss = ctc_loss_fn(logits, y, tlen, w, ctc)
        opt.zero_grad(set_to_none=True)
        scaler.scale(loss).backward()
        scaler.unscale_(opt)
        torch.nn.utils.clip_grad_norm_(model.parameters(), clip)   # LSTM + CTC thỉnh thoảng có gradient rất lớn
        scaler.step(opt); scaler.update(); sched.step()
        tot += loss.item() * x.size(0); n += x.size(0)
    return tot / max(1, n)


@torch.no_grad()
def predict_loader(model, loader, cs, dev, amp, ctc=None, max_items=0):
    model.eval()
    refs, hyps, tot, n = [], [], 0.0, 0
    for x, y, tlen, w, txts in loader:
        x = x.to(dev)
        with torch.autocast(dev.type, dtype=amp, enabled=amp is not None):
            logits = model(x)
        if ctc is not None:
            tot += ctc_loss_fn(logits, y.to(dev), tlen, w, ctc).item() * x.size(0); n += x.size(0)
        hyps += [cs.decode(s) for s in greedy_decode(logits.float(), out_lengths(w))]
        refs += txts
        if max_items and len(refs) >= max_items:
            break
    return refs, hyps, (tot / n if n else float("nan"))


def evaluate(model, loader, cs, dev, amp, ctc, max_items=0) -> dict:
    refs, hyps, loss = predict_loader(model, loader, cs, dev, amp, ctc, max_items)
    return dict(score(refs, hyps), loss=loss, examples=list(zip(refs[:5], hyps[:5])))
