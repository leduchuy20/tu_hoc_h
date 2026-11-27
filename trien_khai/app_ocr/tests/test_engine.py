"""Kiểm thử lõi suy luận: chạy được không cần mạng, không cần torch (vài giây)."""
import csv
from pathlib import Path

import numpy as np
import pytest
from PIL import Image

from ocr_service.engine import OcrEngine
from ocr_service.metrics import cer
from ocr_service.preprocess import fit_height, pad_batch, to_array

ROOT = Path(__file__).resolve().parents[1]
MODEL = ROOT / "models" / "ocr_crnn.onnx"


@pytest.fixture(scope="module")
def eng():
    return OcrEngine(MODEL)


def web_lines():
    d = ROOT / "samples" / "web_lines"
    rows = [r for r in csv.reader(open(d / "labels.tsv", encoding="utf-8"), delimiter="\t", quoting=csv.QUOTE_NONE) if r]
    return [Image.open(d / r[0]).convert("RGB") for r in rows], [r[1] for r in rows]


def test_preprocess_matches_training_contract():
    im = Image.new("RGB", (300, 60), "white")
    a = to_array(fit_height(im))
    assert a.shape == (1, 32, 160) and a.dtype == np.float32          # cao 32, GIỮ tỉ lệ: 300 × 32/60 = 160
    assert np.allclose(a, 1.0)                                        # trắng → +1 (không phải 1/255, không phải 255)
    x, w = pad_batch([a, a[..., :40]])
    assert x.shape == (2, 1, 32, 160) and w.tolist() == [160, 40]


def test_golden_lines(eng):
    """Bộ “đề vàng”: kết quả trên 90 dòng mẫu không được tệ hơn lúc phát hành phiên bản này.
    Đổi mô hình / tiền xử lý mà CER vượt ngưỡng → test đỏ, không deploy."""
    ims, refs = web_lines()
    hyps = [r.text for r in eng.read_lines(ims)]
    assert cer(refs, hyps) < 0.045                                    # bản 1.0.0 đạt 3,71%
    assert sum(r == h for r, h in zip(refs, hyps)) >= 18


def test_confidence_and_empty(eng):
    blank = eng.read_lines([Image.new("L", (200, 32), 255)])[0]
    # Ảnh trắng: bản 1.0.0 "bịa" ra vài ký tự (mô hình chưa từng thấy dòng trống khi train)
    # nhưng độ tin cậy thấp → API gắn cờ low_confidence. Test giữ cho điều đó luôn đúng.
    assert blank.text == "" or blank.confidence < 0.8
    ims, _ = web_lines()
    r = eng.read_lines(ims[:1])[0]
    assert 0 < r.min_char_conf <= r.confidence <= 1


def test_batching_keeps_order_and_quality(eng):
    ims, refs = web_lines()
    one_by_one = [eng.read_lines([im])[0].text for im in ims]
    batched = [r.text for r in eng.read_lines(ims)]
    # gom batch phải đệm ảnh ngắn; BiLSTM chiều ngược "nhìn thấy" phần đệm nên vài dòng đổi 1–2 ký tự.
    # Chấp nhận được nếu chất lượng tổng thể không đổi và không dòng nào bị trả nhầm chỗ.
    assert abs(cer(refs, one_by_one) - cer(refs, batched)) < 0.005
    assert sum(cer([a], [b]) < 0.2 for a, b in zip(one_by_one, batched)) == len(ims)


def test_page_split(eng):
    res = eng.read_page(Image.open(ROOT / "samples" / "trang_mau.png"))
    assert len(res) == 9 and all(r.box for r in res)
    assert res[0].text.startswith("Thông báo lịch họp")
