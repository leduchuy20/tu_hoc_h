"""Bắn nhiều request cùng lúc vào dịch vụ đang chạy, đo thông lượng và độ trễ p50 / p95 / p99.

    python scripts/load_test.py --url http://localhost:7860 --users 1,4,8 --seconds 15

Vì sao không chỉ đo một request? Người dùng không đến lần lượt: khi nhiều người cùng gửi, request phải XẾP HÀNG
chờ CPU, và độ trễ người dùng cảm thấy (nhất là p95, p99) tăng nhanh hơn nhiều so với lúc thử một mình.
"""
from __future__ import annotations

import argparse
import threading
import time
from pathlib import Path

import httpx


def worker(url: str, data: bytes, until: float, out: list, errs: list):
    with httpx.Client(timeout=30) as c:
        while time.time() < until:
            t = time.perf_counter()
            try:
                r = c.post(url, files={"file": ("x.png", data, "image/png")})
                (out if r.status_code == 200 else errs).append((time.perf_counter() - t) * 1000)
            except httpx.HTTPError:
                errs.append(0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="http://localhost:7860")
    ap.add_argument("--route", default="/v1/ocr/page")
    ap.add_argument("--image", default="samples/trang_mau.png")
    ap.add_argument("--users", default="1,4,8")
    ap.add_argument("--seconds", type=float, default=15)
    a = ap.parse_args()
    data = Path(a.image).read_bytes()
    print(f"{'người dùng':>10s} {'req/giây':>9s} {'p50 ms':>8s} {'p95 ms':>8s} {'p99 ms':>8s} {'lỗi':>5s}")
    for n in map(int, a.users.split(",")):
        out, errs = [], []
        until = time.time() + a.seconds
        ts = [threading.Thread(target=worker, args=(a.url + a.route, data, until, out, errs)) for _ in range(n)]
        t0 = time.time()
        [t.start() for t in ts]; [t.join() for t in ts]
        out.sort()
        q = lambda p: out[min(len(out) - 1, int(p * len(out)))] if out else float("nan")
        print(f"{n:10d} {len(out) / (time.time() - t0):9.1f} {q(.5):8.0f} {q(.95):8.0f} {q(.99):8.0f} {len(errs):5d}")


if __name__ == "__main__":
    main()
