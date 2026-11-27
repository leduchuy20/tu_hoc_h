"""Lượng tử hoá động (dynamic quantization) sang int8: trọng số lưu bằng số nguyên 8 bit thay vì số thực 32 bit.

    python scripts/quantize.py --model models/ocr_crnn.onnx --eval samples/web_lines

Vì sao? File nhỏ đi ~4 lần, thường chạy nhanh hơn trên CPU. Cái giá: sai số làm tròn có thể làm mô hình kém đi
một chút, nên LUÔN đo lại CER trên cùng một tập trước khi dùng bản int8.
"""
from __future__ import annotations

import argparse
import csv
import shutil
import sys
import time
from pathlib import Path

from onnxruntime.quantization import QuantType, quantize_dynamic
from onnxruntime.quantization.shape_inference import quant_pre_process
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ocr_service.engine import OcrEngine  # noqa: E402
from ocr_service.metrics import cer  # noqa: E402


def evaluate(model: Path, folder: Path, threads: int = 1, repeat: int = 5) -> dict:
    eng = OcrEngine(model, threads=threads)
    rows = [r for r in csv.reader(open(folder / "labels.tsv", encoding="utf-8"), delimiter="\t", quoting=csv.QUOTE_NONE) if r]
    ims = [Image.open(folder / r[0]).copy() for r in rows]
    eng.warmup()
    times = []
    for _ in range(repeat):                                    # lặp lại vài lần, lấy trung vị: một lần đo rất nhiễu
        t = time.perf_counter()
        res = eng.read_lines(ims)
        times.append((time.perf_counter() - t) * 1000 / len(ims))
    ms = sorted(times)[len(times) // 2]
    return {"cer": cer([r[1] for r in rows], [x.text for x in res]), "ms_per_line": ms, "mb": model.stat().st_size / 1e6}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="models/ocr_crnn.onnx")
    ap.add_argument("--eval", default="samples/web_lines")
    ap.add_argument("--ops", default="MatMul,Gemm,LSTM", help='loại phép tính được lượng tử hoá; "all" = cả Conv')
    a = ap.parse_args()
    src = Path(a.model)
    pre = src.with_suffix(".pre.onnx")
    dst = src.with_name(src.stem + ".int8.onnx")
    quant_pre_process(str(src), str(pre))                      # suy luận shape + tối ưu đồ thị trước khi lượng tử hoá
    ops = None if a.ops == "all" else a.ops.split(",")
    # Mặc định KHÔNG lượng tử hoá Conv: với ONNX Runtime trên CPU, ConvInteger động thường CHẬM hơn Conv float
    # (đo được chậm ~5 lần với mô hình này). Đo rồi mới quyết, đừng đoán.
    quantize_dynamic(str(pre), str(dst), weight_type=QuantType.QInt8, op_types_to_quantize=ops)
    pre.unlink()
    for name in ("charset.txt", "meta.json"):
        assert (src.parent / name).exists()
    print(f"{'bản':8s} {'MB':>6s} {'CER':>8s} {'ms/dòng':>9s}")
    for tag, m in (("fp32", src), ("int8", dst)):
        r = evaluate(m, Path(a.eval))
        print(f"{tag:8s} {r['mb']:6.2f} {r['cer']:8.2%} {r['ms_per_line']:9.2f}")


if __name__ == "__main__":
    main()
