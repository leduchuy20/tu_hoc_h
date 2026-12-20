"""Test sao lưu TỪNG DÒNG hằng ngày (20/12/2026): _src/supabase/sao_luu_github/{xuat_dong.py, dung_lai.py, luu_dong.sh, khoi_phuc.sh,
sao-luu.yml, khoi-phuc.yml}. Không cần trình duyệt / Supabase: dựng repo git giả (có remote) giống repo sao lưu riêng tư của người dùng,
chạy đúng luu_dong.sh 3 ngày liền (ngày commit giả lập), lấy lại từng ngày bằng khoi_phuc.sh, thử các lỗi.
Tuỳ chọn: GTH_REAL=<thư mục có file .json.gz thật> để thêm phép xuất → dựng lại trên dữ liệu thật (không ghi ra ngoài /tmp)."""
import glob, gzip, json, os, shutil, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.normpath(os.path.join(HERE, "..", "sao_luu_github"))
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
def sh(cmd, cwd, env=None, check=False):
    r = subprocess.run(cmd, shell=True, cwd=cwd, env=dict(os.environ, **(env or {})), capture_output=True, text=True)
    if check and r.returncode: raise SystemExit("lệnh lỗi: %s\n%s%s" % (cmd, r.stdout, r.stderr))
    return r
P = lambda x: json.loads(x) if isinstance(x, str) else x
def same(o, r):   # so file gốc (đã bỏ aikey) với file dựng lại, theo nghĩa dữ liệu
    def eqv(a, b):
        try: return P(a) == P(b)
        except ValueError: return a == b
    kv = {k: v for k, v in o["kv"].items() if not k.startswith("aikey:")}
    if set(kv) != set(r["kv"]) or not all(eqv(kv[k], r["kv"][k]) for k in kv): return "kv"
    if set(o["docs"]) != set(r["docs"]): return "nhóm docs"
    for c in o["docs"]:
        a, b = o["docs"][c], r["docs"][c]
        if set(a) != set(b): return "docs " + c
        for i in a:
            if (a[i] is None) != (b[i] is None) or (a[i] is not None and not eqv(a[i], b[i])): return "docs %s/%s" % (c, i)
    if (o.get("inbox") or []) != (r.get("inbox") or []): return "inbox"
    return ""
def backup(email, day, cards, extra=None):
    o = {"app": "goc-tu-hoc-backup", "v": 1, "src": "github-actions", "at": 1, "email": email,
         "kv": {"aikey:deepseek": "sk-" + "a" * 32, "aikey:provider": "deepseek", "stv:log": json.dumps({day: {"m1": {"r": len(cards)}}}),
                "stv:dark": "1", "wf:last": "khong phai json", "ox5k_srs": json.dumps({"alpha": {"r": 3, "d": 21000}})},
         "docs": {"stvs": {k: json.dumps(v) for k, v in cards.items()},
                  "stvm": {"zorbit": json.dumps({"w": "zorbit", "at": 1, "up": 2, "s": [["n", "", "nghĩa có dấu “ngoặc”"]], "ai": {"senses": [{"vi": "ổn"}]}})},
                  "stvx": {"step": json.dumps({"w": "step", "at": 7, "ai": {"examples": [{"en": "One step.", "vi": "Một bước."}]}}), "word": None},
                  "stvi": {"zorbit": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="}},
         "inbox": [{"id": "ib1", "data": {"w": "plinth", "act": "add", "t": 5}}]}
    for k, v in (extra or {}).items(): o["docs"].setdefault(k, {}).update(v)
    return o
def write(out, o, day):
    os.makedirs(out, exist_ok=True)
    safe = o["email"].replace("@", "_")
    with gzip.open(os.path.join(out, "goc-tu-hoc-sao-luu-%s-%s.json.gz" % (day, safe)), "wb") as f: f.write(json.dumps(o, ensure_ascii=False).encode())

T = tempfile.mkdtemp(prefix="gth_dong_"); R = os.path.join(T, "repo"); REM = os.path.join(T, "remote.git")
sh("git init -q --bare %s" % REM, T, check=True)
sh("git init -q -b main %s && cd %s && git remote add origin %s" % (R, R, REM), T, check=True)
for f in ("sao_luu.sh", "xuat_dong.py", "luu_dong.sh", "dung_lai.py", "khoi_phuc.sh", "sao-luu.yml", "khoi-phuc.yml"):
    shutil.copy(os.path.join(SRC, f), R)
os.makedirs(os.path.join(R, ".github/workflows")); shutil.move(os.path.join(R, "sao-luu.yml"), os.path.join(R, ".github/workflows")); shutil.move(os.path.join(R, "khoi-phuc.yml"), os.path.join(R, ".github/workflows"))
sh("git add -A && git -c user.name=t -c user.email=t@t commit -qm 'khởi tạo' && git push -q -u origin main", R, check=True)
def day(d, out, push=True):
    env = {"NGAY": d, "GIT_AUTHOR_DATE": d + "T03:17:00+0700", "GIT_COMMITTER_DATE": d + "T03:17:00+0700", "PUSH": "1" if push else "0"}
    return sh("bash luu_dong.sh %s" % out, R, env)
ncommit = lambda: int(sh("git rev-list --count HEAD", R).stdout)

# ---------- ngày 1 ----------
cards = {"w%02d" % i: {"r": 2, "i": 3, "e": 2.5, "l": 0, "d": 20800 + i, "n": 2} for i in range(30)}
o1 = backup("me@test.vn", "2026-12-18", cards); o1b = backup("khac@test.vn", "2026-12-18", {"x": {"r": 1, "n": 1}})
out = os.path.join(T, "out1"); write(out, o1, "2026-12-18"); write(out, o1b, "2026-12-18")
r = day("2026-12-18", out)
ok(r.returncode == 0 and ncommit() == 2, "ngày 1: luu_dong.sh commit được (%s)" % (r.stderr[-200:] or r.stdout.strip()[-120:]))
ok(sh("git -C %s rev-list --count main" % REM, T).stdout.strip() == "2", "ngày 1: đã push lên remote")
files = sorted(os.path.relpath(p, R) for p in glob.glob(os.path.join(R, "du_lieu/**/*"), recursive=True) if os.path.isfile(p))
ok("du_lieu/me_test.vn/kv.jsonl" in files and "du_lieu/me_test.vn/docs/stvs/w.jsonl" in files and "du_lieu/me_test.vn/meta.json" in files and "du_lieu/khac_test.vn/meta.json" in files, "cấu trúc thư mục: mỗi tài khoản một thư mục, docs/<nhóm>/<chữ cái>.jsonl")
alltext = "".join(open(os.path.join(R, f), encoding="utf-8").read() for f in files)
ok("aikey" not in alltext and "sk-aaaa" not in alltext, "KHÔNG có API key trong lịch sử git")
first = open(os.path.join(R, "du_lieu/me_test.vn/docs/stvs/w.jsonl"), encoding="utf-8").readline().strip()
ok(first == '{"id":"w00","v":{"d":20800,"e":2.5,"i":3,"l":0,"n":2,"r":2}}', "mỗi thẻ một dòng, trường sắp A→Z (%s)" % first)
kvl = open(os.path.join(R, "du_lieu/me_test.vn/kv.jsonl"), encoding="utf-8").read()
ok('{"k":"wf:last","s":"khong phai json"}' in kvl and '"nghĩa có dấu “ngoặc”"' in open(os.path.join(R, "du_lieu/me_test.vn/docs/stvm/z.jsonl"), encoding="utf-8").read(), "giá trị không phải JSON giữ nguyên chuỗi; tiếng Việt không bị thoát mã")
ok('{"id":"word","xoa":true}' in open(os.path.join(R, "du_lieu/me_test.vn/docs/stvx/w.jsonl"), encoding="utf-8").read(), "mục đã xoá ghi {\"id\", \"xoa\": true}")
msg = sh("git log -1 --format=%B", R).stdout
ok(msg.startswith("Sao lưu 2026-12-18") and "me@test.vn: 30 thẻ ôn" in msg, "nội dung commit: ngày + tóm tắt (%s)" % msg.splitlines()[:2])
r = day("2026-12-18", out)
ok(r.returncode == 0 and ncommit() == 2 and "Không có gì thay đổi" in r.stdout, "chạy lại không đổi gì → không tạo commit")

# ---------- ngày 2, 3 ----------
cards2 = dict(cards); cards2["w03"] = {"r": 3, "i": 7, "e": 2.6, "l": 0, "d": 20810, "n": 3}; cards2["w04"] = {"r": 0, "i": 1, "e": 2.3, "l": 1, "d": 20802, "n": 3}; cards2["new1"] = {"r": 0, "n": 1, "d": 20802}
o2 = backup("me@test.vn", "2026-12-19", cards2); o2["docs"]["stvx"]["step"] = None
out2 = os.path.join(T, "out2"); write(out2, o2, "2026-12-19"); write(out2, o1b, "2026-12-19")
r = day("2026-12-19", out2)
diff = sh("git show --stat --format= HEAD", R).stdout
ok(r.returncode == 0 and ncommit() == 3 and "stvs/w.jsonl" in diff and "stvs/n.jsonl" in diff and "kv.jsonl" in diff and "khac_test.vn" not in diff, "ngày 2: chỉ file có thay đổi nằm trong commit (%s)" % diff.strip().splitlines()[-1])
nd = sh("git show --format= HEAD -- du_lieu/me_test.vn/docs/stvs/w.jsonl", R).stdout
ok(nd.count("\n-{") == 2 and nd.count("\n+{") == 2, "thẻ ôn: đúng 2 dòng đổi trong w.jsonl (2 thẻ vừa ôn)")
cards3 = dict(cards2); cards3["w05"] = {"r": 5, "n": 9, "d": 20830}
o3 = backup("me@test.vn", "2026-12-20", cards3)
out3 = os.path.join(T, "out3"); write(out3, o3, "2026-12-20")   # tài khoản khác không có trong lần này → thư mục cũ giữ nguyên
r = day("2026-12-20", out3)
ok(r.returncode == 0 and ncommit() == 4 and os.path.isfile(os.path.join(R, "du_lieu/khac_test.vn/meta.json")), "ngày 3: tài khoản không có trong lần chạy → thư mục cũ giữ nguyên")

# ---------- khôi phục theo ngày ----------
def restore(d):
    o = os.path.join(T, "kp_" + (d or "moi"))
    shutil.rmtree(o, ignore_errors=True)
    r = sh('bash khoi_phuc.sh "%s" %s' % (d, o), R)
    fs = sorted(glob.glob(o + "/*.json.gz"))
    return r, {os.path.basename(f): json.loads(gzip.open(f).read()) for f in fs}
r, got = restore("2026-12-19")
me = [v for k, v in got.items() if "me_test.vn" in k]
ok(r.returncode == 0 and len(got) == 2 and any(k == "goc-tu-hoc-khoi-phuc-2026-12-19-me_test.vn.json.gz" for k in got), "khôi phục ngày 19: mỗi tài khoản một file, tên có ngày + email (nút khôi phục chọn đúng file trong .zip) (%s)" % list(got))
ok(me and same(o2, me[0]) == "", "bản ngày 19 dựng lại KHỚP đúng dữ liệu ngày 19 (%s)" % (same(o2, me[0]) if me else "không có file"))
ok(me and me[0]["docs"]["stvs"]["w03"] and json.loads(me[0]["docs"]["stvs"]["w03"])["n"] == 3 and "w05" in me[0]["docs"]["stvs"] and json.loads(me[0]["docs"]["stvs"]["w05"])["n"] == 2, "ngày 19: thẻ w03 = 3 lần, w05 chưa ôn thêm (đúng của ngày đó)")
ok(me and not any(k.startswith("aikey:") for k in me[0]["kv"]) and me[0]["app"] == "goc-tu-hoc-backup", "file dựng lại đúng định dạng, không có API key")
r, got = restore("")
me = [v for k, v in got.items() if "me_test.vn" in k]
ok(r.returncode == 0 and me and same(o3, me[0]) == "", "để trống ngày → bản mới nhất (ngày 20) khớp")
r, got = restore("2026-12-18")
me = [v for k, v in got.items() if "me_test.vn" in k]
ok(me and same(o1, me[0]) == "", "khôi phục ngày 18 (bản đầu tiên) khớp")
r, got = restore("2026-12-10")
ok(r.returncode != 0 and not got and "Không có bản sao lưu nào" in r.stderr, "ngày trước bản đầu tiên → báo không có bản sao lưu")
r, got = restore("20-12-2026")
ok(r.returncode != 0 and "YYYY-MM-DD" in r.stderr, "ngày sai dạng → báo cách nhập đúng")

# ---------- lỗi: không ghi gì vào lịch sử ----------
head = sh("git rev-parse HEAD", R).stdout
bad = os.path.join(T, "bad1"); os.makedirs(bad); open(os.path.join(bad, "goc-tu-hoc-sao-luu-2026-12-21-me_test.vn.json.gz"), "wb").write(b"hong")
r = day("2026-12-21", bad)
ok(r.returncode != 0 and sh("git rev-parse HEAD", R).stdout == head and sh("git status --porcelain", R).stdout == "", "file sao lưu hỏng → dừng, du_lieu và lịch sử không đổi")
o4 = backup("me@test.vn", "2026-12-21", cards3); o4["docs"]["stvx"]["leak"] = json.dumps({"w": "leak", "note": "key của tôi sk-" + "Z9" * 15})
bad2 = os.path.join(T, "bad2"); write(bad2, o4, "2026-12-21")
r = day("2026-12-21", bad2)
ok(r.returncode != 0 and "giống API key" in (r.stdout + r.stderr) and sh("git rev-parse HEAD", R).stdout == head and sh("git status --porcelain", R).stdout == "", "chuỗi giống API key nằm ở chỗ khác → dừng, không ghi gì")
os.makedirs(os.path.join(T, "empty"))
r = day("2026-12-21", os.path.join(T, "empty"))
ok(r.returncode != 0 and sh("git rev-parse HEAD", R).stdout == head and os.path.isdir(os.path.join(R, "du_lieu/me_test.vn")), "không có file nào (sao_luu.sh lỗi) → dừng, giữ nguyên du_lieu")
ok(not glob.glob(os.path.join(R, "du_lieu/.moi-*")), "không để lại thư mục tạm")

# ---------- workflow ----------
try:
    import yaml
    y1 = yaml.safe_load(open(os.path.join(R, ".github/workflows/sao-luu.yml"))); y2 = yaml.safe_load(open(os.path.join(R, ".github/workflows/khoi-phuc.yml")))
    on1 = y1.get(True) or y1.get("on"); st1 = [s.get("run", "") + str(s.get("with", "")) for s in y1["jobs"]["sao-luu"]["steps"]]
    ok(on1["schedule"][0]["cron"] == "17 20 * * *" and y1["permissions"]["contents"] == "write", "sao-luu.yml: chạy mỗi ngày 03:17 giờ VN, được ghi vào repo")
    ok(any("retention-days': 30" in x for x in st1) and any("luu_dong.sh" in x for x in st1) and any(".private" in x for x in st1), "sao-luu.yml: file .zip 30 ngày + ghi lịch sử + chặn repo công khai")
    st2 = y2["jobs"]["khoi-phuc"]["steps"]
    ok(st2[0]["with"]["fetch-depth"] == 0 and "khoi_phuc.sh" in st2[1]["run"] and (y2.get(True) or y2.get("on"))["workflow_dispatch"]["inputs"]["ngay"], "khoi-phuc.yml: lấy đủ lịch sử, nhập ngày, chạy khoi_phuc.sh")
except ImportError:
    ok(False, "cần PyYAML để kiểm tra workflow")

# ---------- dữ liệu thật (tuỳ chọn) ----------
REAL = os.environ.get("GTH_REAL")
if REAL:
    rr = os.path.join(T, "real"); r = sh("python3 %s/xuat_dong.py %s %s" % (SRC, REAL, rr), T)
    ok(r.returncode == 0, "dữ liệu thật: xuất được (%s)" % r.stderr[-200:])
    for f in sorted(glob.glob(REAL + "/*.json.gz")):
        o = json.loads(gzip.open(f).read()); a = o["email"].replace("@", "_")
        sh("python3 %s/dung_lai.py %s/%s %s/re.json.gz" % (SRC, rr, a, T), T, check=True)
        ok(same(o, json.loads(gzip.open(T + "/re.json.gz").read())) == "", "dữ liệu thật %s: dựng lại khớp (%d mục Sổ)" % (o["email"], sum(len(v) for v in o["docs"].values())))
shutil.rmtree(T, ignore_errors=True)
print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT")
sys.exit(1 if errs else 0)
