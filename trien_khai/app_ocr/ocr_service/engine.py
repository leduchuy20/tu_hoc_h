"""Lõi suy luận: nạp mô hình ONNX MỘT lần, đọc ảnh dòng / cả trang, trả về chữ + độ tin cậy.

Vì sao ONNX Runtime thay vì PyTorch khi chạy thật? Gói nhỏ hơn rất nhiều (onnxruntime ~ vài chục MB so với torch
hàng trăm MB tới vài GB), khởi động nhanh, thường nhanh hơn trên CPU, và tách hẳn "code train" khỏi "code chạy".
"""
from __future__ import annotations

import json
import time
from dataclasses import dataclass
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image

from .preprocess import fit_height, pad_batch, split_lines, to_array


@dataclass
class LineResult:
    text: str
    confidence: float        # trung bình xác suất của các ký tự đã đọc (0–1); dòng rỗng = 0
    min_char_conf: float     # ký tự kém chắc chắn nhất: hữu ích để tô đỏ chỗ nghi ngờ
    box: tuple[int, int, int, int] | None = None


def softmax(x: np.ndarray, axis: int = -1) -> np.ndarray:
    x = x - x.max(axis=axis, keepdims=True)
    e = np.exp(x)
    return e / e.sum(axis=axis, keepdims=True)


class OcrEngine:
    def __init__(self, model_path: str | Path, threads: int = 0, batch: int = 16):
        model_path = Path(model_path)
        d = model_path.parent
        self.chars = (d / "charset.txt").read_text(encoding="utf-8")
        self.meta = json.loads((d / "meta.json").read_text(encoding="utf-8"))
        self.height = self.meta["input"]["height"]
        self.max_width = self.meta["input"]["max_width"]
        so = ort.SessionOptions()
        if threads:
            so.intra_op_num_threads = threads           # trên máy chủ nhỏ (0,1–2 vCPU) nên đặt bằng số nhân thật
        so.graph_optimization_level = ort.GraphOptimizationLevel.ORT_ENABLE_ALL
        self.sess = ort.InferenceSession(str(model_path), so, providers=["CPUExecutionProvider"])
        self.model_file = model_path.name
        self.batch = batch
        assert self.sess.get_outputs()[0].shape[-1] == len(self.chars) + 1, "charset.txt không khớp với mô hình"

    def warmup(self) -> float:
        """Chạy thử một lần lúc khởi động: request đầu tiên của người dùng không phải chịu chi phí khởi tạo."""
        t = time.perf_counter()
        self.read_lines([Image.new("L", (120, 32), 255)])
        return (time.perf_counter() - t) * 1000

    def _decode(self, probs: np.ndarray, T: int) -> tuple[str, float, float]:
        best = probs[:T].argmax(1)
        chars, confs, prev = [], [], 0
        for t, k in enumerate(best):
            if k != 0 and k != prev:
                chars.append(self.chars[k - 1]); confs.append(probs[t, k])
            elif k != 0 and k == prev and confs:
                confs[-1] = max(confs[-1], probs[t, k])  # ký tự kéo dài nhiều bước: lấy bước chắc chắn nhất
            prev = k
        return "".join(chars), float(np.mean(confs)) if confs else 0.0, float(np.min(confs)) if confs else 0.0

    def read_lines(self, images: list[Image.Image]) -> list[LineResult]:
        arrs = [to_array(fit_height(im, self.height, self.max_width)) for im in images]
        order = sorted(range(len(arrs)), key=lambda i: arrs[i].shape[-1])   # gom ảnh gần cùng độ rộng → ít phải đệm
        out: list[LineResult | None] = [None] * len(arrs)
        for s in range(0, len(order), self.batch):
            idx = order[s:s + self.batch]
            x, widths = pad_batch([arrs[i] for i in idx])
            logits = self.sess.run(None, {"image": x})[0]                     # T × B × C
            probs = softmax(logits, 2)
            for j, i in enumerate(idx):
                text, conf, mn = self._decode(probs[:, j], int(widths[j]) // 4)
                out[i] = LineResult(text, round(conf, 4), round(mn, 4))
        return out  # type: ignore[return-value]

    def read_page(self, img: Image.Image, max_lines: int = 80) -> list[LineResult]:
        parts = split_lines(img.convert("RGB"))[:max_lines]
        res = self.read_lines([p for p, _ in parts]) if parts else []
        for r, (_, box) in zip(res, parts):
            r.box = box
        return res
