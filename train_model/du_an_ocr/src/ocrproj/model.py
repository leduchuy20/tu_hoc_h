"""CRNN: CNN trích đặc trưng → (BiLSTM đọc ngữ cảnh trái/phải) → lớp tuyến tính ra xác suất mỗi ký tự tại mỗi cột.

    ảnh 1×32×W ──CNN──► 256×1×(W/4) ──xem như chuỗi T = W/4 bước──► BiLSTM ──► Linear ──► T × (số ký tự + 1)

Vì sao như vậy?
- CNN gom chiều cao 32 về 1 nhưng chỉ giảm chiều rộng 4 lần: mỗi cột đầu ra ứng với một dải dọc rộng ~4 pixel
  của ảnh, đủ "mịn" để một ký tự chiếm vài bước thời gian (CTC cần T ≥ độ dài nhãn).
- Dấu tiếng Việt nằm trên/dưới chữ cái, cùng cột với chữ: CNN nhìn trọn chiều cao nên thấy được cả hai.
- BiLSTM cho mỗi cột thấy cả hai bên: phân biệt "l" với "I", nối các mảnh của chữ rộng như "m", "W".
"""
from __future__ import annotations

import torch
import torch.nn as nn


def conv_bn(i: int, o: int) -> nn.Sequential:
    return nn.Sequential(nn.Conv2d(i, o, 3, padding=1, bias=False), nn.BatchNorm2d(o), nn.ReLU(inplace=True))


class CRNN(nn.Module):
    def __init__(self, n_classes: int, cnn=(32, 64, 128, 128, 256, 256), rnn: str = "lstm", hidden: int = 128, layers: int = 2, dropout: float = 0.1, height: int = 32):
        super().__init__()
        c = list(cnn)
        self.cnn = nn.Sequential(
            conv_bn(1, c[0]), nn.MaxPool2d(2, 2),                       # 16 × W/2
            conv_bn(c[0], c[1]), nn.MaxPool2d(2, 2),                    # 8 × W/4
            conv_bn(c[1], c[2]), conv_bn(c[2], c[3]), nn.MaxPool2d((2, 1)),   # 4 × W/4  (chỉ giảm chiều cao)
            conv_bn(c[3], c[4]), conv_bn(c[4], c[5]), nn.MaxPool2d((2, 1)),   # 2 × W/4
            nn.Conv2d(c[5], c[5], (height // 16, 1), bias=False), nn.BatchNorm2d(c[5]), nn.ReLU(inplace=True),  # 1 × W/4
        )
        self.drop = nn.Dropout(dropout)
        if rnn == "lstm":
            self.rnn = nn.LSTM(c[5], hidden, num_layers=layers, bidirectional=True, dropout=dropout if layers > 1 else 0.0)
            feat = 2 * hidden
        else:                                                           # ablation: không có ngữ cảnh chuỗi
            self.rnn = None
            feat = c[5]
        self.fc = nn.Linear(feat, n_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:                 # x: B×1×H×W
        f = self.cnn(x).squeeze(2).permute(2, 0, 1)                     # T×B×C
        f = self.drop(f)
        if self.rnn is not None:
            f, _ = self.rnn(f)
        return self.fc(self.drop(f))                                    # T×B×(số lớp), logits


def out_lengths(widths: torch.Tensor) -> torch.Tensor:
    return torch.div(widths, 4, rounding_mode="floor")


def build_model(cfg: dict, n_classes: int) -> CRNN:
    m = cfg["model"]
    return CRNN(n_classes, m["cnn"], m["rnn"], m["hidden"], m["layers"], m["dropout"], cfg["render"]["height"])


def count_params(model: nn.Module) -> int:
    return sum(p.numel() for p in model.parameters())


def greedy_decode(logits: torch.Tensor, lengths: torch.Tensor) -> list[list[int]]:
    """Giải mã tham lam: lấy lớp có xác suất cao nhất ở mỗi bước, gộp các lớp lặp liên tiếp, bỏ blank (0).
    Ví dụ: "--hh-e-ll-ll-oo" → "hello" (giữa hai chữ l phải có blank thì mới thành "ll")."""
    best = logits.argmax(2).T.cpu().tolist()                            # B×T
    out = []
    for seq, L in zip(best, lengths.cpu().tolist()):
        res, prev = [], 0
        for k in seq[:L]:
            if k != prev and k != 0:
                res.append(k)
            prev = k
        out.append(res)
    return out
