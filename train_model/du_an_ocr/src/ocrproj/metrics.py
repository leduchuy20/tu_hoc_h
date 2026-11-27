"""CER, WER và đếm các cặp ký tự hay bị nhầm.

CER (character error rate) = (số ký tự phải thêm + xoá + thay để biến dự đoán thành đáp án) / số ký tự đáp án.
Vì sao không dùng accuracy? Một dòng 30 ký tự sai đúng 1 dấu thì accuracy theo dòng là 0, nhưng CER chỉ 3,3%:
CER cho biết mô hình "gần đúng" tới đâu và so sánh được giữa các mô hình.
"""
from __future__ import annotations

from collections import Counter

from .charset import strip_tones


def edit_ops(ref, hyp):
    """Khoảng cách Levenshtein kèm danh sách phép biến đổi (để biết ký tự nào hay bị thay bằng ký tự nào)."""
    n, m = len(ref), len(hyp)
    D = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        D[i][0] = i
    for j in range(m + 1):
        D[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            D[i][j] = min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (ref[i - 1] != hyp[j - 1]))
    ops, i, j = [], n, m
    while i or j:
        if i and j and D[i][j] == D[i - 1][j - 1] + (ref[i - 1] != hyp[j - 1]):
            if ref[i - 1] != hyp[j - 1]:
                ops.append(("sub", ref[i - 1], hyp[j - 1]))
            i, j = i - 1, j - 1
        elif i and D[i][j] == D[i - 1][j] + 1:
            ops.append(("del", ref[i - 1], "")); i -= 1
        else:
            ops.append(("ins", "", hyp[j - 1])); j -= 1
    return D[n][m], ops[::-1]


def distance(ref, hyp) -> int:
    prev = list(range(len(hyp) + 1))
    for i, a in enumerate(ref, 1):
        cur = [i]
        for j, b in enumerate(hyp, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a != b)))
        prev = cur
    return prev[-1]


def score(refs: list[str], hyps: list[str]) -> dict:
    ce = sum(distance(r, h) for r, h in zip(refs, hyps))
    cn = sum(len(r) for r in refs) or 1
    we = sum(distance(r.split(), h.split()) for r, h in zip(refs, hyps))
    wn = sum(len(r.split()) for r in refs) or 1
    be = sum(distance(strip_tones(r), strip_tones(h)) for r, h in zip(refs, hyps))
    return {"cer": ce / cn, "wer": we / wn, "line_acc": sum(r == h for r, h in zip(refs, hyps)) / max(1, len(refs)),
            "cer_no_tone": be / cn,          # CER khi bỏ hết dấu: phần chênh với cer là lỗi do dấu
            "n": len(refs)}


def confusions(refs: list[str], hyps: list[str], top: int = 15) -> list[tuple[str, str, int]]:
    c = Counter()
    for r, h in zip(refs, hyps):
        if r != h:
            for op, a, b in edit_ops(r, h)[1]:
                c[(a or "∅", b or "∅")] += 1
    return [(a, b, n) for (a, b), n in c.most_common(top)]
