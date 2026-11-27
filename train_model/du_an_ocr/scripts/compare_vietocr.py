"""So sánh với một mô hình OCR tiếng Việt có sẵn: VietOCR (pbcquoc/vietocr, mô hình vgg_transformer).

    pip install --no-deps vietocr && pip install einops gdown     # --no-deps: tránh hạ cấp Pillow / albumentations của Colab
    python scripts/compare_vietocr.py --split data/test
    python scripts/compare_vietocr.py --split samples/web_lines

Vì sao so? Một mô hình train trên hàng triệu dòng chữ thật là mốc "trần" để biết mô hình tự train của mình còn
cách bao xa, và lỗi nào là do thiếu dữ liệu thật chứ không phải do kiến trúc. Script tải cấu hình và trọng số
từ máy chủ của VietOCR khi chạy lần đầu (cần Internet).
Lưu ý: script này chưa được chạy thử trong môi trường soạn khoá (không tải được trọng số); nếu thư viện đổi
giao diện, xem README của vietocr.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import torch
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))
from ocrproj.charset import Charset  # noqa: E402
from ocrproj.data import FolderLines  # noqa: E402
from ocrproj.metrics import score  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--split", required=True, help="thư mục có labels.tsv")
    ap.add_argument("--n", type=int, default=500, help="số dòng đánh giá (VietOCR chậm hơn CRNN nhiều)")
    a = ap.parse_args()
    try:
        from vietocr.tool.config import Cfg
        from vietocr.tool.predictor import Predictor
    except ImportError:
        sys.exit("Chưa cài vietocr: pip install --no-deps vietocr && pip install einops gdown")
    cfg = Cfg.load_config_from_name("vgg_transformer")
    cfg["device"] = "cuda:0" if torch.cuda.is_available() else "cpu"
    cfg["predictor"]["beamsearch"] = False
    pred = Predictor(cfg)
    ds = FolderLines(a.split, Charset())
    items = ds.items[: a.n]
    refs, hyps = [], []
    for name, txt, _ in items:
        im = Image.open(Path(a.split) / name).convert("RGB")      # VietOCR tự đổi kích thước theo cấu hình của nó
        refs.append(txt); hyps.append(Charset().clean(pred.predict(im)))
    m = score(refs, hyps)
    print(f"VietOCR trên {len(refs)} dòng của {a.split}: CER {m['cer']:.2%} | CER khi bỏ dấu {m['cer_no_tone']:.2%} | WER {m['wer']:.2%} | đúng cả dòng {m['line_acc']:.1%}")
    for r, h in [(r, h) for r, h in zip(refs, hyps) if r != h][:8]:
        print(f"  {r!r} → {h!r}")


if __name__ == "__main__":
    main()
