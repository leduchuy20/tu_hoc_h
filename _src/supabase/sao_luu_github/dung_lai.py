#!/usr/bin/env python3
"""Dựng lại file khôi phục .json.gz (đúng định dạng nút “⬆ Khôi phục từ file” trên trang tổng) từ một thư mục du_lieu/<email>/
do xuat_dong.py ghi. Dùng trong workflow “Khôi phục theo ngày” (khoi_phuc.sh lấy đúng phiên bản của ngày cần từ lịch sử git).

  python3 dung_lai.py du_lieu/huyhuyleduc_gmail.com out/goc-tu-hoc-khoi-phuc-2026-12-20-huyhuyleduc_gmail.com.json.gz [giây_epoch]

File dựng lại KHÔNG có API key AI (bản từng dòng không lưu) — khôi phục xong dán lại key ở ⚙️ Cài đặt AI."""
import gzip, json, os, sys, time


def s(o):   # đối tượng → chuỗi JSON như trang ghi (gọn, không thoát dấu tiếng Việt)
    return o["s"] if "s" in o else json.dumps(o.get("v"), ensure_ascii=False, separators=(",", ":"))


def rows(p):
    if not os.path.isfile(p):
        return []
    with open(p, encoding="utf-8") as f:
        return [json.loads(x) for x in f if x.strip()]


def build(d, at=None):
    meta = json.load(open(os.path.join(d, "meta.json"), encoding="utf-8"))
    kv = {r["k"]: s(r) for r in rows(os.path.join(d, "kv.jsonl"))}
    docs = {}
    dd = os.path.join(d, "docs")
    for c in sorted(os.listdir(dd)) if os.path.isdir(dd) else []:
        m = docs.setdefault(c, {})
        for fn in sorted(os.listdir(os.path.join(dd, c))):
            for r in rows(os.path.join(dd, c, fn)):
                m[r["id"]] = None if r.get("xoa") else s(r)
    return {"app": "goc-tu-hoc-backup", "v": 1, "src": "github-git", "at": int((at or time.time()) * 1000),
            "email": meta.get("email"), "kv": kv, "docs": docs, "inbox": rows(os.path.join(d, "inbox.jsonl"))}


def main(a):
    if len(a) not in (2, 3):
        raise SystemExit(__doc__)
    o = build(a[0], float(a[2]) if len(a) == 3 else None)
    os.makedirs(os.path.dirname(a[1]) or ".", exist_ok=True)
    with gzip.open(a[1], "wb", 9) as f:
        f.write(json.dumps(o, ensure_ascii=False, separators=(",", ":")).encode("utf-8"))
    so = {c: sum(1 for v in m.values() if v is not None) for c, m in o["docs"].items()}
    print("• %s: %d khoá tiến độ · %s · hộp thư %d → %s" % (o["email"], len(o["kv"]), ", ".join("%s %d" % x for x in sorted(so.items())), len(o["inbox"]), a[1]))


if __name__ == "__main__":
    main(sys.argv[1:])
