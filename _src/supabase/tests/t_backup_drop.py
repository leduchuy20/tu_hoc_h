"""Test 🛡️ kiểm tra tụt thẻ trong script sao lưu GitHub (12/12/2026): stv:srs hôm nay ít hơn 95% bản lớn nhất 2 ngày qua (kv_history)
→ script vẫn ghi file sao lưu nhưng báo ::error:: và thoát mã 1 (GitHub gửi email). Bình thường → thoát 0. Postgres cục bộ sbtest."""
import json, os, shutil, subprocess, sys
import psycopg2
HERE = os.path.dirname(os.path.abspath(__file__))
SCRIPT = os.path.join(HERE, "..", "sao_luu_github", "sao_luu.sh")
DBURL = os.environ.get("GTH_TEST_DBURL", "postgresql:///sbtest?host=/tmp&port=5544&user=postgres")
U = "dddddddd-0000-0000-0000-0000000000d1"
db = psycopg2.connect(host="/tmp", port=5544, user="postgres", dbname="sbtest"); db.autocommit = True; cur = db.cursor()
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
def run():
    out = "/tmp/bkdrop"; shutil.rmtree(out, ignore_errors=True)
    return subprocess.run(["bash", SCRIPT, out], env=dict(os.environ, SUPABASE_DB_URL=DBURL, GITHUB_STEP_SUMMARY=out + ".md"), capture_output=True, text=True, timeout=120), out
srs = lambda n: json.dumps({"w%03d" % i: {"r": 1, "i": 1, "e": 2.5, "l": 0, "d": 1} for i in range(n)})
# tài khoản khác trong db thử có thể đã tụt thẻ thật (test lịch sử) → dọn lịch sử stv:srs của mọi người để chỉ đo tài khoản này
cur.execute("delete from public.kv_history where k = 'stv:srs'")
cur.execute("insert into auth.users (id, email) values (%s, 'drop@test.vn') on conflict do nothing", (U,))
cur.execute("delete from public.kv where user_id = %s", (U,))
cur.execute("insert into public.kv (user_id, k, v) values (%s, 'stv:srs', %s)", (U, srs(40)))
r, out = run()
ok(r.returncode == 0 and "drop@test.vn: 40 thẻ ôn" in r.stdout, "bình thường (chưa có lịch sử): thoát 0, in số thẻ (%s)" % r.returncode)
cur.execute("update public.kv set v = %s where user_id = %s and k = 'stv:srs'", (srs(41), U))   # trigger ghi bản 40 thẻ vào kv_history
r, out = run()
ok(r.returncode == 0, "thêm thẻ: thoát 0")
cur.execute("update public.kv set v = %s where user_id = %s and k = 'stv:srs'", (srs(10), U))
r, out = run()
ok(r.returncode == 1 and "::error::Thẻ ôn của drop@test.vn giảm từ 40 xuống 10" in r.stdout, "tụt 40 → 10: báo ::error:: và thoát 1")
ok(any(f.startswith("goc-tu-hoc-sao-luu-") and "drop" in f for f in os.listdir(out)), "file sao lưu hôm nay vẫn được ghi")
ok("⚠️ drop@test.vn" in open(out + ".md", encoding="utf-8").read(), "bảng tóm tắt có dòng cảnh báo")
cur.execute("delete from auth.users where id = %s", (U,))
print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT"); sys.exit(1 if errs else 0)
