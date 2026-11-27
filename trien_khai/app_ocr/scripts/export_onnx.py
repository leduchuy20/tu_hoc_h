"""Bước 1 của triển khai: chuyển checkpoint PyTorch (best.pt của dự án du_an_ocr) sang ONNX và KIỂM TRA nó cho kết quả giống hệt.

    python scripts/export_onnx.py --run ../../train_model/du_an_ocr/runs/crnn_base_s42 \
        --src ../../train_model/du_an_ocr/src --out models --version 1.0.0

Chạy ở nơi bạn đã train (Colab / máy có torch). Server chỉ cần onnxruntime, KHÔNG cần torch.
Ghi ra: models/ocr_crnn.onnx, models/charset.txt, models/meta.json.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import sys
from pathlib import Path

import numpy as np


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--run", required=True, help="thư mục run có best.pt")
    ap.add_argument("--src", required=True, help="thư mục src của du_an_ocr (để import ocrproj)")
    ap.add_argument("--out", default="models")
    ap.add_argument("--version", default="1.0.0")
    a = ap.parse_args()
    sys.path.insert(0, a.src)
    import torch
    import onnxruntime as ort
    from ocrproj.evaluate import load_run

    model, cfg, cs, _ = load_run(a.run, torch.device("cpu"))
    model.eval()                                     # tắt dropout, BatchNorm dùng thống kê đã học
    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    onnx_path = out / "ocr_crnn.onnx"
    example = torch.randn(2, 1, cfg["render"]["height"], 240)
    torch.onnx.export(
        model, (example,), str(onnx_path), input_names=["image"], output_names=["logits"],
        # batch và chiều rộng ảnh thay đổi theo từng request: khai báo là trục "động"
        dynamic_shapes=({0: torch.export.Dim("batch", min=1, max=256), 3: torch.export.Dim("width", min=16, max=4096)},),
        opset_version=18, dynamo=True, external_data=False)

    # Kiểm tra: cùng đầu vào → PyTorch và ONNX Runtime phải ra gần như cùng logits
    sess = ort.InferenceSession(str(onnx_path), providers=["CPUExecutionProvider"])
    worst = 0.0
    for w in (40, 128, 333, 640):
        x = torch.randn(3, 1, cfg["render"]["height"], w)
        with torch.no_grad():
            ref = model(x).numpy()
        got = sess.run(None, {"image": x.numpy()})[0]
        assert got.shape == ref.shape, (got.shape, ref.shape)
        worst = max(worst, float(np.abs(ref - got).max()))
    print(f"✓ ONNX khớp PyTorch: sai khác lớn nhất {worst:.2e} trên 4 độ rộng ảnh")
    assert worst < 1e-3, "sai khác quá lớn: kiểm tra lại model.eval() và phiên bản opset"

    (out / "charset.txt").write_text(cs.chars, encoding="utf-8")
    val = json.load(open(Path(a.run) / "metrics.json", encoding="utf-8")) if (Path(a.run) / "metrics.json").exists() else {}
    extra = {}
    for tag in ("val", "test", "web_lines"):          # kết quả từ ocrproj.evaluate (nếu đã chạy) ghi đè số của train
        f = Path(a.run) / f"metrics_{tag}.json"
        if f.exists():
            extra[tag] = round(json.load(open(f, encoding="utf-8"))["cer"], 4)
    meta = {"name": "ocr-crnn-vi", "version": a.version, "created": dt.date.today().isoformat(),
            "source_run": Path(a.run).name, "params": val.get("params"),
            "input": {"height": cfg["render"]["height"], "max_width": cfg["render"]["max_width"], "channels": 1,
                      "normalize": "(pixel/255 - 0.5) / 0.5", "pad": "bên phải, bằng màu nền", "downsample": 4},
            "output": {"blank": 0, "decode": "greedy CTC"},
            "metrics_cer": {"val": round(val.get("best_val_cer", float("nan")), 4), **extra},
            "license_note": "Mô hình minh hoạ, train trên dữ liệu tổng hợp; xem MODEL_CARD.md"}
    json.dump(meta, open(out / "meta.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"✓ Đã ghi {onnx_path} ({onnx_path.stat().st_size / 1e6:.2f} MB), charset.txt ({len(cs.chars)} ký tự), meta.json")


if __name__ == "__main__":
    main()
