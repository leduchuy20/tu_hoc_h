"""Ghi log có cấu trúc (mỗi request một dòng JSON) và số liệu tức thời cho /metrics.

Vì sao log JSON? Đọc được bằng máy: lọc, đếm, vẽ biểu đồ, so sánh tuần này với tuần trước (scripts/drift_report.py).
KHÔNG lưu ảnh người dùng gửi lên: ảnh có thể chứa thông tin cá nhân. Chỉ lưu số liệu tóm tắt.
"""
from __future__ import annotations

import json
import sys
import threading
import time
from collections import deque


class Monitor:
    def __init__(self, log_path: str = "", window: int = 1000, low_conf: float = 0.8):
        self.lock = threading.Lock()
        self.lat = deque(maxlen=window)          # thời gian xử lý các request gần nhất (ms)
        self.conf = deque(maxlen=window)         # độ tin cậy các dòng gần nhất
        self.counts = {"requests": 0, "errors": 0, "lines": 0, "low_conf_lines": 0}
        self.low_conf = low_conf
        self.log_path = log_path
        self.started = time.time()

    def record(self, **ev) -> None:
        ev["ts"] = round(time.time(), 3)
        with self.lock:
            self.counts["requests"] += 1
            if ev.get("status", 200) >= 400:
                self.counts["errors"] += 1
            if "ms" in ev:
                self.lat.append(ev["ms"])
            for c in ev.get("confs", []):
                self.conf.append(c)
                self.counts["lines"] += 1
                self.counts["low_conf_lines"] += c < self.low_conf
            line = json.dumps(ev, ensure_ascii=False)
            if self.log_path:
                with open(self.log_path, "a", encoding="utf-8") as f:
                    f.write(line + "\n")
        print(line, file=sys.stderr, flush=True)

    def snapshot(self) -> dict:
        with self.lock:
            lat = sorted(self.lat)
            q = lambda p: round(lat[min(len(lat) - 1, int(p * len(lat)))], 2) if lat else None
            n = self.counts["lines"]
            return {**self.counts, "uptime_s": round(time.time() - self.started),
                    "latency_ms": {"p50": q(0.5), "p95": q(0.95), "p99": q(0.99), "n": len(lat)},
                    "mean_confidence_recent": round(sum(self.conf) / len(self.conf), 4) if self.conf else None,
                    "low_conf_rate": round(self.counts["low_conf_lines"] / n, 4) if n else None}
