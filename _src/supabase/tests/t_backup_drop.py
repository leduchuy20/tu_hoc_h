"""Test 🛡️ kiểm tra tụt thẻ trong script sao lưu GitHub. 17/12/2026 (Giai đoạn 3): thẻ ôn chỉ còn từng dòng (docs coll stvs) →
trước = dòng còn + dòng bị xoá trong 2 ngày qua; tụt > 5% → script vẫn ghi file sao lưu nhưng báo ::error:: và thoát mã 1 (GitHub gửi email).
Dòng xoá từ lâu không tính; không có dòng nào mà khối kv cũ (stv:srs / .old) có thẻ → chỉ ::notice:: (tài khoản chưa mở Sổ bản mới,
vd. tài khoản test dừng dùng từ 09/12 — 17/12/2026 bản đầu báo lỗi nhầm trên GitHub Actions). Bình thường → thoát 0. Postgres cục bộ sbtest."""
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
card = json.dumps({"r": 1, "i": 1, "e": 2.5, "l": 0, "d": 1})
def addrows(a, b):
    for i in range(a, b): cur.execute("insert into public.docs (user_id, coll, id, v) values (%s, 'stvs', %s, %s)", (U, "w%03d" % i, card))
# tài khoản khác trong db thử có thể đã xoá thẻ thật (t_rowsync) → bỏ dòng đã xoá + khối kv cũ của mọi người để chỉ đo tài khoản này
cur.execute("delete from public.docs where coll = 'stvs' and del"); cur.execute("delete from public.kv where k in ('stv:srs', 'stv:srs.old')")
cur.execute("insert into auth.users (id, email) values (%s, 'drop@test.vn') on conflict do nothing", (U,))
cur.execute("delete from public.kv where user_id = %s", (U,)); cur.execute("delete from public.docs where user_id = %s", (U,))
addrows(0, 40)
r, out = run()
ok(r.returncode == 0 and "drop@test.vn: 40 thẻ ôn" in r.stdout, "bình thường: thoát 0, in số thẻ (%s)" % r.returncode)
addrows(40, 41)
r, out = run()
ok(r.returncode == 0 and "drop@test.vn: 41 thẻ ôn" in r.stdout, "thêm thẻ: thoát 0")
cur.execute("update public.docs set del = true, v = null where user_id = %s and coll = 'stvs' and id < 'w030'", (U,))
r, out = run()
ok(r.returncode == 1 and "::error::Thẻ ôn của drop@test.vn giảm từ 41 xuống 11" in r.stdout, "30 dòng bị xoá trong 2 ngày qua (41 → 11): báo ::error:: và thoát 1")
ok(any(f.startswith("goc-tu-hoc-sao-luu-") and "drop" in f for f in os.listdir(out)), "file sao lưu hôm nay vẫn được ghi")
ok("⚠️ drop@test.vn" in open(out + ".md", encoding="utf-8").read(), "bảng tóm tắt có dòng cảnh báo")
cur.execute("set session_replication_role = replica")   # không để trigger đặt lại updated_at
cur.execute("update public.docs set updated_at = now() - interval '3 days' where user_id = %s and del", (U,))
cur.execute("set session_replication_role = origin")
r, out = run()
ok(r.returncode == 0 and "drop@test.vn: 11 thẻ ôn" in r.stdout, "dòng xoá từ hơn 2 ngày trước không tính là tụt: thoát 0")
cur.execute("delete from public.docs where user_id = %s", (U,))
cur.execute("insert into public.kv (user_id, k, v) values (%s, 'stv:srs.old', %s)", (U, json.dumps({"w%03d" % i: json.loads(card) for i in range(40)})))
r, out = run()
ok(r.returncode == 0 and "::notice::drop@test.vn chưa có dòng thẻ ôn nào" in r.stdout and "::error::" not in r.stdout, "chưa có dòng nào, chỉ khối cũ 40 thẻ (tài khoản chưa mở Sổ bản mới): chỉ thông báo, thoát 0")
cur.execute("delete from auth.users where id = %s", (U,))
print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT"); sys.exit(1 if errs else 0)
