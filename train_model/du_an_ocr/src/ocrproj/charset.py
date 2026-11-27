"""Bộ ký tự tiếng Việt và chuẩn hoá Unicode.

Vì sao phải chuẩn hoá? Chữ "ế" có thể lưu bằng 1 ký tự (NFC: U+1EBF) hoặc 3 ký tự
(NFD: e + dấu mũ + dấu sắc). Hai chuỗi nhìn y hệt nhưng khác nhau khi so sánh, khi đếm
độ dài nhãn, khi tính CER. Toàn bộ dự án dùng NFC: mỗi chữ cái có dấu là MỘT nhãn.
"""
from __future__ import annotations

import string
import unicodedata

BASE_VOWELS = "aăâeêioôơuưy"
TONES = ["", "̀", "́", "̉", "̃", "̣"]   # không dấu, huyền, sắc, hỏi, ngã, nặng


def nfc(s: str) -> str:
    return unicodedata.normalize("NFC", s)


def vowels_with_tones() -> list[str]:
    out = []
    for v in BASE_VOWELS:
        for t in TONES:
            out.append(nfc(v + t))
    return out                                   # 12 nguyên âm × 6 thanh = 72 chữ thường


LOWER = sorted(set(string.ascii_lowercase) | {"đ"} | set(vowels_with_tones()))
UPPER = sorted({c.upper() for c in LOWER})
DIGITS = list(string.digits)
PUNCT = list(" .,:;!?-–/()%'\"&+*=@#_[]")
DEFAULT_CHARS = "".join(LOWER + UPPER + DIGITS + PUNCT)


class Charset:
    """Ánh xạ ký tự ↔ chỉ số. Chỉ số 0 dành cho 'blank' của CTC."""

    def __init__(self, chars: str = DEFAULT_CHARS):
        chars = nfc(chars)
        assert len(set(chars)) == len(chars), "bộ ký tự có ký tự lặp"
        self.chars = chars
        self.idx = {c: i + 1 for i, c in enumerate(chars)}

    def __len__(self) -> int:                    # số lớp đầu ra = số ký tự + 1 (blank)
        return len(self.chars) + 1

    def clean(self, text: str) -> str:
        """Chuẩn hoá NFC, đổi khoảng trắng lạ, bỏ ký tự ngoài bộ (in cảnh báo ở chỗ gọi nếu cần)."""
        text = nfc(text).replace(" ", " ").replace("\t", " ")
        text = " ".join(text.split())
        return "".join(c for c in text if c in self.idx)

    def encode(self, text: str) -> list[int]:
        return [self.idx[c] for c in nfc(text)]

    def decode(self, ids) -> str:
        return "".join(self.chars[i - 1] for i in ids if 0 < i <= len(self.chars))

    def missing(self, text: str) -> set[str]:
        return {c for c in nfc(text) if c not in self.idx}


def strip_tones(s: str) -> str:
    """Bỏ thanh điệu và dấu phụ (ă â ê ô ơ ư đ → a a e o o u d): dùng để đo xem lỗi đến từ dấu hay từ chữ cái."""
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    return s.replace("đ", "d").replace("Đ", "D")
