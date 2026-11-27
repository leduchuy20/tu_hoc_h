"""Gom kết quả mọi lần chạy trong runs/ thành bảng trung bình ± độ lệch chuẩn theo cấu hình.

    python scripts/summarize.py            # in bảng Markdown, ghi runs/summary.csv và runs/summary.md
"""
import argparse
import json
from pathlib import Path

import pandas as pd


def collect(runs: Path) -> pd.DataFrame:
    rows = []
    for m in sorted(runs.glob("*/metrics.json")):
        r = json.loads(m.read_text())
        t = m.parent / "metrics_test.json"
        if t.exists():
            r["test_f1"] = json.loads(t.read_text())["f1"]
        rows.append(r)
    return pd.DataFrame(rows)


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--runs", default="runs")
    a = ap.parse_args(argv)
    runs = Path(a.runs)
    df = collect(runs)
    if df.empty:
        print("Chưa có lần chạy nào có metrics.json trong", runs)
        return df
    df.to_csv(runs / "runs_all.csv", index=False)

    def fmt(s):
        s = s.dropna()
        if s.empty:
            return "—"
        return f"{100 * s.mean():.2f} ± {100 * s.std(ddof=1):.2f}" if len(s) > 1 else f"{100 * s.mean():.2f}"

    g = df.groupby("name")
    out = pd.DataFrame({
        "seeds": g["seed"].count(),
        "val macro-F1 (%)": g["best_val_f1"].apply(fmt),
        "test macro-F1 (%)": g["test_f1"].apply(fmt) if "test_f1" in df else "—",
        "tham số train (M)": g["params_trained"].first().map(lambda v: f"{v / 1e6:.2f}"),
        "phút / lần": g["train_minutes"].mean().round(1),
        "thiết bị": g["device"].first(),
    })
    out.to_csv(runs / "summary.csv")
    try:
        md = out.to_markdown()          # cần gói tabulate
    except ImportError:
        md = out.to_string()
    (runs / "summary.md").write_text(md)
    print(md)
    if (out["seeds"] < 3).any():
        print("\nGợi ý: chạy ít nhất 3 seed cho mỗi cấu hình trước khi kết luận cấu hình nào tốt hơn.")
    return out


if __name__ == "__main__":
    main()
