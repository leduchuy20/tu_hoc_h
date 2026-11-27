"""Ghép bài học của khoá "Triển khai mô hình".

Mỗi bài là một file lessons/NN.txt (NN = 01, 02, … liên tục):

    icon: 🚀
    t: Tên bài
    s: Mô tả ngắn
    proj: ocr_service/api.py, Dockerfile            ← file liên quan trong dự án app_ocr (hiện ở đầu bài)
    nho: Tiêu đề | nội dung (HTML)                  ← lặp lại được: mục "Cần nhớ" cuối bài + trang Checklist
    q: Câu hỏi || *Đáp án đúng || Sai || Sai || Sai || Giải thích   ← dấu * đánh dấu đáp án đúng (không dùng thẻ HTML)
    ---
    <p class="lead">… HTML của bài …
    <pre class="code">{{SRC:ocr_service/api.py:40-60}}</pre>   ← chèn dòng 40–60 của trien_khai/app_ocr/ocr_service/api.py
    <pre class="code">{{SRC:Dockerfile}}</pre>               ← chèn cả file
    <pre class="code out">{{OUT:benchmark}}</pre>          ← chèn _src/trien_khai/out/benchmark.txt (kết quả đã chạy thật)

Số liệu cho widget: mọi out/*.json được nhúng thành hằng OUTD (OUTD.latency_samples, OUTD.calib…).
"""
import glob
import html
import json
import os
import re

HERE = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.join(HERE, "..", "..", "trien_khai", "app_ocr")


def parse(path):
    raw = open(path, encoding="utf8").read()
    head, body = raw.split("\n---\n", 1)
    m = {"nho": [], "q": [], "proj": ""}
    for line in head.strip().split("\n"):
        if not line.strip():
            continue
        k, v = line.split(":", 1); k = k.strip(); v = v.strip()
        if k == "nho":
            a, b = v.split(" | ", 1); m["nho"].append([a.strip(), b.strip()])
        elif k == "q":
            parts = [x.strip() for x in v.split(" || ")]
            if len(parts) != 6:
                raise SystemExit(f"{path}: câu hỏi cần 6 phần: {v[:60]}")
            q, opts, e = parts[0], parts[1:5], parts[5]
            right = [i for i, o in enumerate(opts) if o.startswith("*")]
            if len(right) != 1:
                raise SystemExit(f"{path}: cần đúng một đáp án có dấu *: {q[:60]}")
            m["q"].append({"q": q, "o": [o.lstrip("*").strip() for o in opts], "a": right[0], "e": e})
        else:
            m[k] = v

    def src(mm):
        rel, rng = mm.group(1), mm.group(2)
        f = os.path.join(PROJ, rel)
        if not os.path.exists(f):
            raise SystemExit(f"{path}: thiếu {f}")
        lines = open(f, encoding="utf8").read().rstrip("\n").split("\n")
        if rng:
            a, b = [int(x) for x in rng.split("-")]
            if b > len(lines):
                raise SystemExit(f"{path}: {rel} chỉ có {len(lines)} dòng")
            lines = lines[a - 1:b]
        return html.escape("\n".join(lines), quote=False)

    def out(mm):
        f = os.path.join(HERE, "out", mm.group(1) + ".txt")
        if not os.path.exists(f):
            raise SystemExit(f"{path}: thiếu {f}")
        return html.escape(open(f, encoding="utf8").read().rstrip("\n"), quote=False)

    body = re.sub(r"\{\{SRC:([\w./-]+)(?::(\d+-\d+))?\}\}", src, body)
    body = re.sub(r"\{\{OUT:([\w-]+)\}\}", out, body)
    if "{{" in body:
        raise SystemExit(f"{path}: còn placeholder chưa thay")
    for p in [x.strip() for x in m["proj"].split(",") if x.strip()]:
        if not os.path.exists(os.path.join(PROJ, p)):
            raise SystemExit(f"{path}: proj trỏ tới file không có: {p}")
    return m, body.strip()


def js():
    L, Q = [], {}
    files = sorted(glob.glob(os.path.join(HERE, "lessons", "*.txt")))
    for i, f in enumerate(files):
        if int(os.path.basename(f)[:2]) != i + 1:
            raise SystemExit(f"Đánh số bài không liên tục ở {f}")
        m, body = parse(f)
        L.append({"id": i, "icon": m["icon"], "t": m["t"], "s": m["s"], "proj": [x.strip() for x in m["proj"].split(",") if x.strip()], "nho": m["nho"], "html": body})
        if len(m["q"]) < 3:
            raise SystemExit(f"{f}: cần ít nhất 3 câu hỏi")
        Q[i] = m["q"]
    D = {os.path.basename(f)[:-5]: json.load(open(f, encoding="utf8")) for f in sorted(glob.glob(os.path.join(HERE, "out", "*.json")))}
    return ("/* SINH TỰ ĐỘNG từ _src/trien_khai/lessons/*.txt và out/*.json — sửa ở đó */\nconst LESSONS = " + json.dumps(L, ensure_ascii=False)
            + ";\nconst QUIZ = " + json.dumps(Q, ensure_ascii=False) + ";\nconst OUTD = " + json.dumps(D, ensure_ascii=False, separators=(",", ":")) + ";\n")


if __name__ == "__main__":
    print(len(js()) // 1024, "KB")
