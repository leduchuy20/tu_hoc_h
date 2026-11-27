"""Gom kết quả mọi lần chạy trong runs/ thành runs/runs_all.csv và một bảng Markdown.

    python scripts/summarize.py [thư_mục_runs]

Cột: name, seed, best_val_cer, test_cer (font chưa thấy), web_cer (ảnh chụp từ trình duyệt, nếu đã đánh giá),
cer_no_tone_test, params, minutes. Dán runs_all.csv vào trang dự án OCR trong khoá học để tự điền bảng.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import pandas as pd

root = Path(sys.argv[1] if len(sys.argv) > 1 else "runs")
rows = []
for d in sorted(root.glob("*_s*")):
    mj = d / "metrics.json"
    if not mj.exists():
        continue
    m = json.load(open(mj, encoding="utf-8"))
    row = {k: m.get(k) for k in ("name", "seed", "best_val_cer", "params", "minutes", "device")}
    for tag, col in (("test", "test_cer"), ("web_lines", "web_cer")):
        f = d / f"metrics_{tag}.json"
        if f.exists():
            t = json.load(open(f, encoding="utf-8"))
            row[col] = t["cer"]
            if tag == "test":
                row["cer_no_tone_test"] = t["cer_no_tone"]
    rows.append(row)
if not rows:
    sys.exit(f"Không thấy lần chạy nào trong {root}")
df = pd.DataFrame(rows)
df.to_csv(root / "runs_all.csv", index=False)
show = df.copy()
for c in ("best_val_cer", "test_cer", "web_cer", "cer_no_tone_test"):
    if c in show:
        show[c] = (show[c] * 100).round(2)
print(show.to_markdown(index=False) if hasattr(show, "to_markdown") else show.to_string(index=False))
print(f"\n→ {root / 'runs_all.csv'} (CER tính bằng %, càng thấp càng tốt)")
