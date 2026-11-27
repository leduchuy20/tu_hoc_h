"""Đọc log JSON của dịch vụ, so sánh giai đoạn tham chiếu với giai đoạn hiện tại, cảnh báo khi có dấu hiệu lệch.

    python scripts/drift_report.py logs/requests.jsonl                 # chia đôi log theo thời gian
    python scripts/drift_report.py logs/requests.jsonl --split-id w2-  # giai đoạn mới = request_id bắt đầu bằng "w2-"

Vì sao cần? Khi chạy thật ta KHÔNG có đáp án để tính CER. Thứ đo được là tín hiệu gián tiếp: độ tin cậy của mô hình,
tỉ lệ dòng tin cậy thấp, kích thước ảnh, số ký tự đọc được, tỉ lệ lỗi. Các tín hiệu này đổi đột ngột thường có nghĩa
dữ liệu đầu vào đã khác lúc train (data drift): lúc đó cần lấy mẫu ảnh, gán nhãn, kiểm tra lại CER thật.
"""
from __future__ import annotations

import argparse
import json
import math


def stats(evs: list[dict], low: float) -> dict:
    ok = [e for e in evs if e.get("status") == 200]
    confs = [c for e in ok for c in e.get("confs", [])]
    lat = sorted(e["ms"] for e in ok)
    return {"n": len(evs), "error_rate": 1 - len(ok) / max(1, len(evs)),
            "mean_conf": sum(confs) / max(1, len(confs)),
            "low_conf_rate": sum(c < low for c in confs) / max(1, len(confs)),
            "chars_per_line": sum(e.get("chars", 0) for e in ok) / max(1, sum(e.get("n_lines", 0) for e in ok)),
            "mean_height": sum(e.get("h", 0) for e in ok) / max(1, len(ok)),
            "p95_ms": lat[int(0.95 * (len(lat) - 1))] if lat else float("nan"), "_confs": confs}


def psi(ref: list[float], cur: list[float], bins=(0, .5, .7, .8, .9, .95, 1.01)) -> float:
    """Population Stability Index trên phân bố độ tin cậy: < 0,1 ổn; 0,1–0,25 cần để ý; > 0,25 lệch rõ."""
    def hist(v):
        h = [sum(bins[i] <= x < bins[i + 1] for x in v) for i in range(len(bins) - 1)]
        return [(c + 0.5) / (len(v) + 0.5 * len(h)) for c in h]
    a, b = hist(ref), hist(cur)
    return sum((y - x) * math.log(y / x) for x, y in zip(a, b))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("log")
    ap.add_argument("--split-id", help="request_id của giai đoạn mới bắt đầu bằng chuỗi này")
    ap.add_argument("--low", type=float, default=0.8)
    a = ap.parse_args()
    evs = [json.loads(l) for l in open(a.log, encoding="utf-8") if l.strip()]
    evs = [e for e in evs if e.get("route") in ("line", "page")]
    if a.split_id:
        ref = [e for e in evs if not str(e.get("rid", "")).startswith(a.split_id)]
        cur = [e for e in evs if str(e.get("rid", "")).startswith(a.split_id)]
    else:
        ref, cur = evs[: len(evs) // 2], evs[len(evs) // 2:]
    R, C = stats(ref, a.low), stats(cur, a.low)
    rows = [("số request", "n", "{:.0f}"), ("tỉ lệ lỗi", "error_rate", "{:.1%}"), ("độ tin cậy TB", "mean_conf", "{:.3f}"),
            ("tỉ lệ dòng tin cậy thấp", "low_conf_rate", "{:.1%}"), ("ký tự / dòng", "chars_per_line", "{:.1f}"),
            ("chiều cao ảnh TB (px)", "mean_height", "{:.0f}"), ("p95 độ trễ (ms)", "p95_ms", "{:.1f}")]
    print(f"{'chỉ số':26s} {'tham chiếu':>11s} {'hiện tại':>10s}")
    for label, k, f in rows:
        print(f"{label:26s} {f.format(R[k]):>11s} {f.format(C[k]):>10s}")
    p = psi(R["_confs"], C["_confs"])
    print(f"{'PSI độ tin cậy':26s} {'':>11s} {p:10.3f}")
    alerts = []
    if C["mean_conf"] < R["mean_conf"] - 0.05:
        alerts.append("độ tin cậy trung bình giảm hơn 0,05")
    if C["low_conf_rate"] > max(0.05, 2 * R["low_conf_rate"]):
        alerts.append("tỉ lệ dòng tin cậy thấp tăng hơn gấp đôi")
    if p > 0.25:
        alerts.append("phân bố độ tin cậy lệch rõ (PSI > 0,25)")
    if C["error_rate"] > R["error_rate"] + 0.05:
        alerts.append("tỉ lệ lỗi tăng")
    print("\n⚠️ CẢNH BÁO: " + "; ".join(alerts) + ".\n→ Lấy mẫu ảnh giai đoạn mới, gán nhãn, đo CER thật; nếu kém thì thêm dữ liệu kiểu này vào train." if alerts else "\n✓ Chưa thấy dấu hiệu lệch.")


if __name__ == "__main__":
    main()
