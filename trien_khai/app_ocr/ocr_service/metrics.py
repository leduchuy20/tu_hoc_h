"""CER đơn giản (dùng để kiểm thử và so sánh bản int8 với bản fp32)."""
from __future__ import annotations


def distance(a: str, b: str) -> int:
    prev = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        cur = [i]
        for j, y in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x != y)))
        prev = cur
    return prev[-1]


def cer(refs: list[str], hyps: list[str]) -> float:
    return sum(distance(r, h) for r, h in zip(refs, hyps)) / max(1, sum(len(r) for r in refs))
