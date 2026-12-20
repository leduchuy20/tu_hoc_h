#!/usr/bin/env python3
"""Sao lưu TỪNG DÒNG (20/12/2026): biến các file .json.gz của sao_luu.sh thành file chữ trong thư mục du_lieu/ để commit vào repo
git riêng tư — git chỉ lưu những dòng thay đổi, nên giữ lịch sử mỗi ngày mãi mãi mà gần như không tốn chỗ.

  python3 xuat_dong.py out du_lieu          # out/ = thư mục chứa các file goc-tu-hoc-sao-luu-<ngày>-<email>.json.gz
  python3 xuat_dong.py --tom-tat du_lieu    # in tóm tắt (dùng làm nội dung commit)

Mỗi tài khoản một thư mục du_lieu/<email>/ :
  meta.json                     email, số mục mỗi nhóm (ngày sao lưu = ngày của commit)
  kv.jsonl                      tiến độ mọi khoá học: mỗi dòng {"k": tên khoá, "v": giá trị} (giá trị không phải JSON → "s": chuỗi gốc)
  docs/<nhóm>/<chữ cái>.jsonl   dữ liệu Sổ từ vựng (stvs thẻ ôn, stvm từ tự thêm, stvx phần AI, stve Anh – Anh, stvr Từ liên quan,
                                stvi ảnh): mỗi dòng {"id": từ, "v": nội dung} · mục đã xoá {"id": từ, "xoa": true}
  inbox.jsonl                   hộp thư extension: {"id", "data"}
Mọi dòng sắp xếp cố định (khoá A→Z, trường trong dòng A→Z) → mục không đổi thì dòng giống hệt hôm trước.
KHÔNG lưu: API key AI (aikey:*) — lịch sử git giữ mãi. Có chuỗi giống API key ở chỗ khác → DỪNG, không ghi gì.
An toàn: đọc + kiểm tra HẾT các file trước khi ghi; tài khoản nào không có trong lần chạy này thì thư mục cũ giữ nguyên."""
import gzip, json, os, re, shutil, sys, tempfile

SKIP_KV = ("aikey:",)
SECRET = re.compile(r"sk-[A-Za-z0-9]{20,}|AIza[0-9A-Za-z_\-]{30,}|eyJhbGciOi[A-Za-z0-9_\-]{20,}")
COLL_OK = re.compile(r"^[a-z0-9_]{1,20}$")


def safe(s):
    return re.sub(r"[^A-Za-z0-9._-]", "_", s or "")


def line(o):
    return json.dumps(o, ensure_ascii=False, sort_keys=True, separators=(",", ":"))


def val(key, k, x):   # chuỗi JSON → lưu dạng đối tượng (sắp trường A→Z, đọc được diff); chuỗi khác → giữ nguyên
    if isinstance(x, str):
        try:
            return {key: k, "v": json.loads(x)}
        except ValueError:
            return {key: k, "s": x}
    return {key: k, "v": x}


def shard(i):
    c = i[:1].lower()
    return c if "a" <= c <= "z" else "_"


def read(path):
    o = json.loads(gzip.open(path).read().decode("utf-8"))
    if o.get("app") != "goc-tu-hoc-backup" or not isinstance(o.get("kv"), dict) or not isinstance(o.get("docs"), dict):
        raise SystemExit("❌ %s không phải file sao lưu Góc tự học" % path)
    for c in o["docs"]:
        if not COLL_OK.match(c):
            raise SystemExit("❌ %s: tên nhóm dữ liệu lạ %r" % (path, c))
    return o


def build(o, ngay, d):
    os.makedirs(d)
    kv = [val("k", k, v) for k, v in sorted(o["kv"].items()) if not k.startswith(SKIP_KV)]
    so = {"kv": len(kv)}
    files = {"kv.jsonl": "".join(line(x) + "\n" for x in kv)}
    for c, items in sorted(o["docs"].items()):
        by = {}
        for i in sorted(items):
            v = items[i]
            by.setdefault(shard(i), []).append({"id": i, "xoa": True} if v is None else val("id", i, v))
        so[c] = sum(1 for v in items.values() if v is not None)
        so[c + "_xoa"] = len(items) - so[c]
        for s, xs in by.items():
            files["docs/%s/%s.jsonl" % (c, s)] = "".join(line(x) + "\n" for x in xs)
    ib = sorted(o.get("inbox") or [], key=lambda r: str(r.get("id")))
    so["inbox"] = len(ib)
    files["inbox.jsonl"] = "".join(line(r) + "\n" for r in ib)
    files["meta.json"] = json.dumps({"email": o.get("email"), "so": so}, ensure_ascii=False, sort_keys=True, indent=1) + "\n"
    for name, text in files.items():
        m = SECRET.search(text)
        if m:
            raise SystemExit("❌ %s/%s có chuỗi giống API key (%s…) — dừng, không ghi gì vào lịch sử git." % (o.get("email"), name, m.group(0)[:6]))
        p = os.path.join(d, name)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w", encoding="utf-8", newline="\n") as f:
            f.write(text)
    return so


def tom_tat(root):
    out = []
    for a in sorted(os.listdir(root)):
        mp = os.path.join(root, a, "meta.json")
        if not os.path.isfile(mp):
            continue
        m = json.load(open(mp, encoding="utf-8")); so = m.get("so", {})
        out.append("%s: %s thẻ ôn · %s từ tự thêm · %s phần AI · %s Anh – Anh · %s Từ liên quan · %s khoá tiến độ" % (
            m.get("email"), so.get("stvs", 0), so.get("stvm", 0), so.get("stvx", 0), so.get("stve", 0), so.get("stvr", 0), so.get("kv", 0)))
    return "\n".join(out)


def main(a):
    if len(a) == 2 and a[0] == "--tom-tat":
        print(tom_tat(a[1])); return
    if len(a) != 2:
        raise SystemExit(__doc__)
    src, root = a
    fs = sorted(f for f in os.listdir(src) if f.endswith(".json.gz"))
    if not fs:
        raise SystemExit("❌ Không có file .json.gz nào trong %s — không ghi gì." % src)
    got = []
    for f in fs:   # đọc + kiểm tra HẾT trước khi ghi
        m = re.match(r"goc-tu-hoc-sao-luu-(\d{4}-\d\d-\d\d)-", f)
        o = read(os.path.join(src, f))
        got.append((safe(o.get("email")) or f, m.group(1) if m else "", o))
    os.makedirs(root, exist_ok=True)
    tmp = tempfile.mkdtemp(dir=root, prefix=".moi-")
    try:
        built = [(acc, build(o, ngay, os.path.join(tmp, acc))) for acc, ngay, o in got]
        for acc, so in built:   # thay thư mục của từng tài khoản (tài khoản khác giữ nguyên)
            dst = os.path.join(root, acc)
            if os.path.isdir(dst):
                shutil.rmtree(dst)
            os.rename(os.path.join(tmp, acc), dst)
            print("• %s: %s" % (acc, ", ".join("%s %s" % kv for kv in so.items() if not kv[0].endswith("_xoa"))))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main(sys.argv[1:])
