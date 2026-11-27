"""Kiểm thử nhanh (CPU, vài giây): python -m pytest -q"""
import random
import unicodedata

import torch

from ocrproj.charset import Charset, strip_tones
from ocrproj.corpus import TextSource
from ocrproj.data import Collate
from ocrproj.fonts import find_fonts, split_fonts
from ocrproj.metrics import distance, edit_ops, score
from ocrproj.model import CRNN, greedy_decode, out_lengths
from ocrproj.render import render_line

CS = Charset()


def test_charset_nfc_roundtrip():
    s = unicodedata.normalize("NFD", "Đường đến trường, Ỹ Ỷ 12%")
    assert CS.decode(CS.encode(s)) == unicodedata.normalize("NFC", s)
    assert len(CS) == len(CS.chars) + 1                     # + blank
    assert strip_tones("Đường Ưu ỹ") == "Duong Uu y"


def test_corpus_covers_charset():
    t, r = TextSource({}, 0), random.Random(0)
    used = set("".join(t(r) for _ in range(20000)))
    assert set(CS.chars) <= used                          # mọi ký tự đều xuất hiện trong dữ liệu train
    assert all(not CS.missing(t(r)) for _ in range(500))


def test_render_and_collate():
    fams = find_fonts(CS.chars, ["fonts"], use_system=False)
    assert fams, "cần ít nhất font DejaVu của matplotlib"
    font = next(iter(fams.values()))[0]
    r = random.Random(1)
    batch = [(render_line(t, font, r, 32, aug=True), t) for t in ["Việt Nam", "ỹ", "Số 12/QĐ-UBND ngày 3/4/2025"]]
    assert all(im.height == 32 for im, _ in batch)
    x, y, tl, w, txt = Collate(CS)(batch)
    assert x.shape[0] == 3 and x.shape[2] == 32 and x.shape[3] == int(w.max())
    assert int(tl.sum()) == len(y) == sum(len(t) for _, t in batch)


def test_split_by_family():
    fams = {"A": ["a1", "a2"], "B": ["b"], "C": ["c"], "D": ["d"]}
    tr, te = split_fonts(fams, ["B"])
    assert te == ["b"] and "b" not in tr and set(tr) == {"a1", "a2", "c", "d"}


def test_model_shapes_and_decode():
    m = CRNN(len(CS), (8, 8, 16, 16, 16, 16), "lstm", 16, 1)
    out = m(torch.randn(2, 1, 32, 120))
    assert out.shape == (30, 2, len(CS))                  # T = W / 4
    a, b, l = CS.idx["a"], CS.idx["b"], CS.idx["l"]
    fake = torch.full((7, 1, len(CS)), -9.0)
    for t, k in enumerate([a, a, 0, b, l, 0, l]):         # "aa-bl-l" → "abll"
        fake[t, 0, k] = 9.0
    assert CS.decode(greedy_decode(fake, torch.tensor([7]))[0]) == "abll"
    assert out_lengths(torch.tensor([120, 37])).tolist() == [30, 9]


def test_metrics():
    assert distance("tiếng việt", "tiéng việt") == 1
    s = score(["tiếng việt", "abc"], ["tiếng viet", "abc"])
    assert abs(s["cer"] - 1 / 13) < 1e-9 and s["cer_no_tone"] == 0 and s["line_acc"] == 0.5
    assert edit_ops("ê", "e")[1] == [("sub", "ê", "e")]
