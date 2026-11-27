"""Ghép bài học của khoá "Machine Learning cơ bản".

Mỗi bài là một file lessons/NN.txt (NN = 01..29, trùng số chương của sách):

    icon: 📐
    t: Tên bài
    s: Mô tả ngắn
    pg: 12-29                 ← trang IN trên sách (trang PDF = +12)
    secs: Mục 1.1–1.14: ...   ← gợi ý mục cần đọc (HTML được)
    fx: Tên công thức | công thức (HTML)          ← lặp lại được, hiện ở cuối bài và trang Bảng công thức
    q: Câu hỏi || *Đáp án đúng || Sai || Sai || Sai || Giải thích   ← dấu * đánh dấu đáp án đúng
    ---
    <p class="lead">… HTML của bài …
    <pre class="code">{{CODE:07_linreg.py}}</pre>      ← chèn code/07_linreg.py (tự escape)
    <pre class="code out">{{OUT:07_linreg.py}}</pre>   ← chèn code/07_linreg.out (chạy run_code.py để tạo)

Không cần escape < > & trong code: build tự làm. Trong HTML của bài thì viết &lt; &gt; như thường.
"""
import os, re, json, html, glob
HERE = os.path.dirname(os.path.abspath(__file__))

def parse(path):
    raw = open(path, encoding="utf8").read()
    head, body = raw.split("\n---\n", 1)
    m = {"fx": [], "q": []}
    for line in head.strip().split("\n"):
        if not line.strip(): continue
        k, v = line.split(":", 1); k = k.strip(); v = v.strip()
        if k == "fx": a, b = v.split(" | ", 1); m["fx"].append([a.strip(), b.strip()])
        elif k == "q":
            parts = [x.strip() for x in v.split(" || ")]
            if len(parts) != 6: raise SystemExit(f"{path}: câu hỏi cần 6 phần: {v[:60]}")
            q, opts, e = parts[0], parts[1:5], parts[5]
            right = [i for i, o in enumerate(opts) if o.startswith("*")]
            if len(right) != 1: raise SystemExit(f"{path}: cần đúng một đáp án có dấu *: {q[:60]}")
            m["q"].append({"q": q, "o": [o.lstrip("*").strip() for o in opts], "a": right[0], "e": e})
        else: m[k] = v
    def code(mm, ext):
        f = os.path.join(HERE, "code", mm.group(1) if ext == "" else re.sub(r"\.py$", ".out", mm.group(1)))
        if not os.path.exists(f): raise SystemExit(f"{path}: thiếu {f} (chạy run_code.py?)")
        return html.escape(open(f, encoding="utf8").read().rstrip("\n"), quote=False)
    body = re.sub(r"\{\{CODE:([\w.]+)\}\}", lambda mm: code(mm, ""), body)
    body = re.sub(r"\{\{OUT:([\w.]+)\}\}", lambda mm: code(mm, "out"), body)
    if "{{" in body: raise SystemExit(f"{path}: còn placeholder chưa thay")
    a, b = [int(x) for x in m["pg"].split("-")]
    return m, body.strip(), (a, b)

def js():
    L, Q = [], {}
    files = sorted(glob.glob(os.path.join(HERE, "lessons", "*.txt")))
    for i, f in enumerate(files):
        m, body, pg = parse(f)
        ch = int(os.path.basename(f)[:2])
        if ch != i + 1: raise SystemExit(f"Thiếu bài trước {f}")
        L.append({"id": i, "ch": ch, "icon": m["icon"], "t": m["t"], "s": m["s"], "pg": list(pg), "secs": m.get("secs", ""), "fx": m["fx"], "html": body})
        if len(m["q"]) < 3: raise SystemExit(f"{f}: cần ít nhất 3 câu hỏi")
        Q[i] = m["q"]
    return ("/* SINH TỰ ĐỘNG từ _src/ml_co_ban/lessons/*.txt — sửa ở đó */\nconst LESSONS = " + json.dumps(L, ensure_ascii=False) + ";\nconst QUIZ = " + json.dumps(Q, ensure_ascii=False) + ";\n")

if __name__ == "__main__":
    s = js(); print(len(s) // 1024, "KB")
