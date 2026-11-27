"""Đo tốc độ suy luận đúng cách: khởi động trước (warm-up), lặp nhiều lần, báo trung vị và p95 chứ không báo 1 lần đo.

    python scripts/benchmark.py                                   # ONNX fp32 và int8, 1–2 luồng, batch 1 / 8 / 32
    python scripts/benchmark.py --torch-run ../../train_model/du_an_ocr/runs/crnn_base_s42 --torch-src ../../train_model/du_an_ocr/src
"""
from __future__ import annotations

import argparse
import csv
import statistics
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ocr_service.engine import OcrEngine  # noqa: E402
from ocr_service.preprocess import fit_height, pad_batch, to_array  # noqa: E402


def lines(folder="samples/web_lines"):
    rows = [r for r in csv.reader(open(Path(folder) / "labels.tsv", encoding="utf-8"), delimiter="\t", quoting=csv.QUOTE_NONE) if r]
    return [Image.open(Path(folder) / r[0]).copy() for r in rows]


def timeit(fn, n=30) -> tuple[float, float]:
    fn()                                                     # warm-up
    ts = []
    for _ in range(n):
        t = time.perf_counter(); fn(); ts.append((time.perf_counter() - t) * 1000)
    ts.sort()
    return statistics.median(ts), ts[int(0.95 * (len(ts) - 1))]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--models", default="models/ocr_crnn.onnx,models/ocr_crnn.int8.onnx")
    ap.add_argument("--torch-run"); ap.add_argument("--torch-src")
    a = ap.parse_args()
    ims = lines()
    print(f"{'mô hình':22s} {'luồng':>5s} {'1 dòng p50':>11s} {'p95':>7s} {'8 dòng/lần':>11s} {'32 dòng/lần':>12s}  (ms; 2 cột cuối là ms cho MỖI dòng)")
    for m in a.models.split(","):
        for th in (1, 2):
            e = OcrEngine(m, threads=th, batch=32)
            p50, p95 = timeit(lambda: e.read_lines(ims[:1]))
            b8 = timeit(lambda: e.read_lines(ims[:8]), 15)[0] / 8
            b32 = timeit(lambda: e.read_lines(ims[:32]), 10)[0] / 32
            print(f"{Path(m).name:22s} {th:5d} {p50:11.2f} {p95:7.2f} {b8:11.2f} {b32:12.2f}")
    if a.torch_run:
        sys.path.insert(0, a.torch_src)
        import torch
        from ocrproj.evaluate import load_run
        model, cfg, _, _ = load_run(a.torch_run, torch.device("cpu")); model.eval()
        for th in (1, 2):
            torch.set_num_threads(th)
            def run(k):
                x, _ = pad_batch([to_array(fit_height(im)) for im in ims[:k]])
                with torch.inference_mode():
                    model(torch.from_numpy(x))
            p50, p95 = timeit(lambda: run(1))
            b8 = timeit(lambda: run(8), 15)[0] / 8
            b32 = timeit(lambda: run(32), 10)[0] / 32
            print(f"{'PyTorch (best.pt)':22s} {th:5d} {p50:11.2f} {p95:7.2f} {b8:11.2f} {b32:12.2f}")


if __name__ == "__main__":
    main()
