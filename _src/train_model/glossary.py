"""Từ điển thuật ngữ của khoá Train model.

Nguồn: các file _src/train_model/glossary/*.txt, viết theo cú pháp:

    # cat: <id> | <tên nhóm> | <icon>          ← mở nhóm mới (các thuật ngữ bên dưới thuộc nhóm này)
    ## <id> | <tên tiếng Anh> | <tên tiếng Việt>
    aka: LR, lr                                ← tên khác / viết tắt (dùng để tìm và để gắn link trong bài)
    lv: 1                                      ← 1 cơ bản · 2 trung cấp · 3 nâng cao
    d: định nghĩa (có thể xuống dòng; dòng tiếp theo được nối bằng dấu cách)
    an: ví von dễ hiểu
    cf: hay nhầm với / lỗi thường gặp
    ex: một dòng                               ← hoặc "ex:" rồi các dòng thụt 4 dấu cách (giữ nguyên xuống dòng)
    see: id1, id2                              ← thuật ngữ liên quan
    nolink: 1                                  ← không tự gắn link trong bài (tên quá chung)

Định dạng trong d/an/cf: `code`, **đậm**, [[id]] hoặc [[id|chữ hiển thị]] = link tới thuật ngữ khác.
Không cần escape < > & — build tự escape.
"""
import os, re, json, html, glob

HERE = os.path.dirname(os.path.abspath(__file__))
KEYS = ("aka", "lv", "d", "an", "cf", "ex", "see", "nolink")


def parse(paths=None):
    paths = paths or sorted(glob.glob(os.path.join(HERE, "glossary", "*.txt")))
    cats, terms, cat, t, key = [], [], None, None, None
    for p in paths:
        for n, raw in enumerate(open(p, encoding="utf8").read().split("\n"), 1):
            line = raw.rstrip()
            where = f"{os.path.basename(p)}:{n}"
            if line.startswith("# cat:"):
                cid, name, icon = [x.strip() for x in line[6:].split("|")]
                cat = {"id": cid, "n": name, "i": icon}; cats.append(cat); t = None; key = None; continue
            if line.startswith("## "):
                parts = [x.strip() for x in line[3:].split("|")]
                if len(parts) != 3: raise SystemExit(f"{where}: tiêu đề cần 3 phần: {line}")
                if cat is None: raise SystemExit(f"{where}: chưa khai báo # cat:")
                t = {"id": parts[0], "en": parts[1], "vi": parts[2], "c": cat["id"], "_w": where}
                terms.append(t); key = None; continue
            if line.startswith("#") or t is None:
                continue
            m = re.match(r"^([a-z]+):\s?(.*)$", line)
            if m and m.group(1) in KEYS:
                key = m.group(1); val = m.group(2)
                if key in t: raise SystemExit(f"{where}: trùng trường {key} ở {t['id']}")
                t[key] = val; continue
            if key == "ex":
                if line.startswith("    ") or line == "":
                    t["ex"] = (t["ex"] + "\n" + line[4:]) if t["ex"] else line[4:]
                    continue
            if line.strip() == "":
                continue
            if key in ("d", "an", "cf"):
                t[key] += " " + line.strip(); continue
            raise SystemExit(f"{where}: không hiểu dòng: {line!r}")
    for t in terms:
        if "ex" in t: t["ex"] = t["ex"].strip("\n")
    return cats, terms


def inline(s, ids, where):
    s = html.escape(s, quote=False)
    s = re.sub(r"`([^`]+)`", lambda m: "<code>" + m.group(1) + "</code>", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<b>\1</b>", s)

    def lk(m):
        tid, txt = m.group(1), m.group(2)
        if tid not in ids: raise SystemExit(f"{where}: link tới thuật ngữ không có: [[{tid}]]")
        return f'<a class="tmx" href="#/glossary/{tid}" data-tm="{tid}">{txt or ids[tid]}</a>'
    return re.sub(r"\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]", lk, s)


def build():
    cats, terms = parse()
    ids = {}
    for t in terms:
        if not re.fullmatch(r"[a-z0-9-]+", t["id"]): raise SystemExit(f"{t['_w']}: id sai: {t['id']}")
        if t["id"] in ids: raise SystemExit(f"{t['_w']}: trùng id {t['id']}")
        ids[t["id"]] = t["en"]
    out, pats = [], {}
    for t in terms:
        w = t["_w"]
        for k in ("d", "an", "lv"):
            if not t.get(k): raise SystemExit(f"{w}: {t['id']} thiếu {k}")
        if t["lv"] not in ("1", "2", "3"): raise SystemExit(f"{w}: lv phải là 1/2/3")
        see = [x.strip() for x in t.get("see", "").split(",") if x.strip()]
        for x in see:
            if x not in ids: raise SystemExit(f"{w}: see tới thuật ngữ không có: {x}")
            if x == t["id"]: raise SystemExit(f"{w}: see chính nó")
        aka = [x.strip() for x in t.get("aka", "").split(",") if x.strip()]
        o = {"id": t["id"], "en": t["en"], "vi": t["vi"], "c": t["c"], "lv": int(t["lv"]),
             "d": inline(t["d"], ids, w), "an": inline(t["an"], ids, w)}
        if aka: o["aka"] = aka
        if t.get("cf"): o["cf"] = inline(t["cf"], ids, w)
        if t.get("ex"): o["ex"] = t["ex"]
        if see: o["see"] = see
        if t.get("nolink"): o["nl"] = 1
        else:
            for p in [t["en"]] + aka:
                k = p.lower()
                if len(p) >= 2 and re.search(r"[A-Za-z]", p):
                    if k in pats and pats[k] != t["id"]:
                        print(f"  cảnh báo: mẫu '{p}' trùng giữa {pats[k]} và {t['id']}")
                    pats.setdefault(k, t["id"])
        out.append(o)
    return cats, out


def js():
    cats, terms = build()
    return ("/* Từ điển thuật ngữ — SINH TỰ ĐỘNG từ _src/train_model/glossary/*.txt (sửa ở đó, không sửa ở đây) */\n"
            "const GLC = " + json.dumps(cats, ensure_ascii=False) + ";\n"
            "const GL = " + json.dumps(terms, ensure_ascii=False, separators=(",", ":")) + ";\n")


if __name__ == "__main__":
    cats, terms = build()
    from collections import Counter
    c = Counter(t["c"] for t in terms)
    for k in cats: print(f"{k['i']} {k['id']:6} {k['n']:45} {c[k['id']]}")
    print("Tổng:", len(terms), "thuật ngữ ·", len(js()) // 1024, "KB")
    lv = Counter(t["lv"] for t in terms); print("Mức:", dict(sorted(lv.items())))
    print("Có code/công thức:", sum("ex" in t for t in terms), "· có 'hay nhầm':", sum("cf" in t for t in terms))
