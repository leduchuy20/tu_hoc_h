"""Mô hình: CNN nhỏ train từ đầu (baseline) và các backbone pretrained của torchvision."""
from __future__ import annotations

import torch.nn as nn
from torchvision import models


class SmallCNN(nn.Module):
    """4 khối Conv-BN-ReLU-Pool + global average pooling. Khoảng 0,4 triệu tham số."""

    def __init__(self, n_classes: int, dropout: float = 0.2):
        super().__init__()

        def block(cin, cout):
            return nn.Sequential(nn.Conv2d(cin, cout, 3, padding=1, bias=False), nn.BatchNorm2d(cout),
                                 nn.ReLU(inplace=True), nn.MaxPool2d(2))

        self.features = nn.Sequential(block(3, 32), block(32, 64), block(64, 128), block(128, 256))
        self.pool = nn.AdaptiveAvgPool2d(1)
        self.head = nn.Sequential(nn.Flatten(), nn.Dropout(dropout), nn.Linear(256, n_classes))

    def forward(self, x):
        return self.head(self.pool(self.features(x)))


# kiến trúc → (hàm tạo, tên enum trọng số, tiền tố tên tham số của đầu phân loại)
ARCHS = {
    "resnet18": (models.resnet18, "ResNet18_Weights", "fc."),
    "resnet50": (models.resnet50, "ResNet50_Weights", "fc."),
    "efficientnet_b0": (models.efficientnet_b0, "EfficientNet_B0_Weights", "classifier."),
    "convnext_tiny": (models.convnext_tiny, "ConvNeXt_Tiny_Weights", "classifier."),
}


def build_model(cfg: dict, n_classes: int) -> tuple[nn.Module, str]:
    """Trả về (mô hình, tiền tố tên tham số của đầu phân loại)."""
    m = cfg["model"]
    if m["arch"] == "smallcnn":
        return SmallCNN(n_classes, m["dropout"]), "head."
    if m["arch"] not in ARCHS:
        raise ValueError(f"model.arch không hỗ trợ: {m['arch']}")
    fn, wname, head = ARCHS[m["arch"]]
    weights = getattr(models, wname).DEFAULT if m["pretrained"] else None
    net = fn(weights=weights)
    if m["arch"].startswith("resnet"):
        net.fc = nn.Sequential(nn.Dropout(m["dropout"]), nn.Linear(net.fc.in_features, n_classes))
    elif m["arch"] == "efficientnet_b0":
        net.classifier[1] = nn.Linear(net.classifier[1].in_features, n_classes)
    else:
        net.classifier[2] = nn.Linear(net.classifier[2].in_features, n_classes)
    return net, head


def count_params(model: nn.Module) -> tuple[int, int]:
    total = sum(p.numel() for p in model.parameters())
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    return total, trainable
