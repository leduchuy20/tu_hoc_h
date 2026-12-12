"""Test docs_history (12/12/2026): trigger giữ bản cũ của docs nhóm stvs / stvm — một bản / dòng / ngày, 30 ngày; nhóm khác không ghi;
người dùng chỉ đọc lịch sử của mình (RLS + MFA). Chạy trên Postgres cục bộ có schema.sql mới (sbup.sh, db sbtest)."""
import json, sys
import psycopg2

A = "aaaaaaaa-0000-0000-0000-00000000000a"
B = "bbbbbbbb-0000-0000-0000-00000000000b"
con = psycopg2.connect(host="/tmp", port=5544, user="postgres", dbname="sbtest"); con.autocommit = True
ok_n = fail_n = 0
def q(sql, args=()):
    cur = con.cursor(); cur.execute(sql, args); return cur.fetchall() if cur.description else cur.rowcount
for t in ("public.docs_history", "public.docs", "auth.mfa_factors"):
    q("delete from %s where user_id in (%%s, %%s)" % t, (A, B))
for u, em in ((A, "dha@test.vn"), (B, "dhb@test.vn")):
    q("insert into auth.users (id, email) values (%s, %s) on conflict do nothing", (u, em))

def run(sql, args=(), uid=None, role="authenticated", aal="aal1"):
    cur = con.cursor(); cur.execute("begin")
    try:
        cur.execute("select set_config('request.jwt.claims', %s, true)", (json.dumps({"sub": uid, "role": role, "aal": aal}) if uid else "{}",))
        cur.execute("set local role " + role); cur.execute(sql, args)
        rows = cur.fetchall() if cur.description else cur.rowcount
        cur.execute("commit"); return rows
    except Exception:
        cur.execute("rollback"); raise
def check(name, cond):
    global ok_n, fail_n
    if cond: ok_n += 1; print("  ✓", name)
    else: fail_n += 1; print("  ✗", name)
def hist(uid, coll, id): return q("select day, v, del from public.docs_history where user_id = %s and coll = %s and id = %s order by day", (uid, coll, id))
today = q("select (now() at time zone 'Asia/Ho_Chi_Minh')::date")[0][0]

c1, c2, c3 = '{"r":1,"i":1}', '{"r":2,"i":3}', '{"r":3,"i":7}'
run("insert into public.docs (coll, id, v) values ('stvs', 'apple', %s)", (c1,), uid=A)
check("thêm mới: chưa có lịch sử", hist(A, "stvs", "apple") == [])
run("update public.docs set v = %s where coll = 'stvs' and id = 'apple'", (c2,), uid=A)
run("update public.docs set v = %s where coll = 'stvs' and id = 'apple'", (c3,), uid=A)
h = hist(A, "stvs", "apple")
check("sửa 2 lần trong ngày: giữ đúng 1 bản = bản đầu ngày (r=1)", len(h) == 1 and h[0][1] == c1 and h[0][0] == today)
run("update public.docs set v = %s where coll = 'stvs' and id = 'apple'", (c3,), uid=A)
check("ghi lại y hệt: không thêm lịch sử", len(hist(A, "stvs", "apple")) == 1)
# bản của hôm qua → hôm nay sửa thì thêm bản mới; bản > 30 ngày bị dọn
q("delete from public.docs_history where user_id = %s", (A,))
q("insert into public.docs_history (user_id, coll, id, day, v, ver_at) values (%s, 'stvs', 'apple', %s - 1, 'hom qua', now()), (%s, 'stvs', 'apple', %s - 40, 'qua cu', now())", (A, today, A, today))
run("update public.docs set v = %s where coll = 'stvs' and id = 'apple'", (c1,), uid=A)
days = [r[0] for r in hist(A, "stvs", "apple")]
check("sang ngày mới: thêm bản hôm nay, giữ bản hôm qua, dọn bản 40 ngày trước", (today - days[0]).days == 1 and days[-1] == today and len(days) == 2)
# xoá (del = true) và xoá hẳn dòng
run("insert into public.docs (coll, id, v) values ('stvm', 'zest', '{\"w\":\"zest\"}')", uid=A)
run("update public.docs set del = true, v = null where coll = 'stvm' and id = 'zest'", uid=A)
h = hist(A, "stvm", "zest")
check("stvm: đánh dấu xoá → lịch sử giữ bản trước khi xoá", len(h) == 1 and "zest" in h[0][1] and h[0][2] is False)
run("insert into public.docs (coll, id, v) values ('stvs', 'pear', %s)", (c1,), uid=A)
run("delete from public.docs where coll = 'stvs' and id = 'pear'", uid=A)
check("xoá hẳn dòng → lịch sử giữ bản cuối", [r[1] for r in hist(A, "stvs", "pear")] == [c1])
# nhóm khác không ghi
run("insert into public.docs (coll, id, v) values ('stvx', 'apple', '{}')", uid=A)
run("update public.docs set v = '{\"a\":1}' where coll = 'stvx' and id = 'apple'", uid=A)
check("nhóm stvx: không ghi lịch sử", hist(A, "stvx", "apple") == [])
# RLS
run("insert into public.docs (coll, id, v) values ('stvs', 'kiwi', %s)", (c1,), uid=B)
run("update public.docs set v = %s where coll = 'stvs' and id = 'kiwi'", (c2,), uid=B)
seenA = run("select coll, id from public.docs_history", uid=A)
check("A chỉ thấy lịch sử của A", all(r[1] != "kiwi" for r in seenA) and len(seenA) >= 3)
check("B thấy lịch sử của B", run("select id from public.docs_history", uid=B) == [("kiwi",)])
for name, sql in (("thêm", "insert into public.docs_history (user_id, coll, id, day, v, ver_at) values ('%s', 'stvs', 'x', current_date, 'x', now())" % A),
                  ("sửa", "update public.docs_history set v = 'hack'"), ("xoá", "delete from public.docs_history")):
    try: n = run(sql, uid=A); check("người dùng không được %s lịch sử (n=%s)" % (name, n), n == 0)
    except Exception: check("người dùng không được %s lịch sử" % name, True)
try: r = run("select count(*) from public.docs_history", role="anon"); check("anon không đọc được", False)
except Exception: check("anon không đọc được", True)
q("insert into auth.mfa_factors (user_id, status) values (%s, 'verified')", (A,))
check("đã bật 2 bước mà phiên aal1 → không đọc được", run("select count(*) from public.docs_history", uid=A)[0][0] == 0)
check("phiên aal2 → đọc được", run("select count(*) from public.docs_history", uid=A, aal="aal2")[0][0] >= 3)
q("delete from auth.mfa_factors where user_id = %s", (A,))
# ghi docs bình thường không bị trigger làm hỏng (nhiều dòng một câu lệnh)
run("insert into public.docs (coll, id, v) select 'stvs', 'w' || g, %s from generate_series(1, 300) g", (c1,), uid=A)
n = run("update public.docs set v = %s where coll = 'stvs' and id like 'w%%'", (c2,), uid=A)
check("sửa 300 thẻ một lần: chạy được, 300 bản lịch sử", n == 300 and q("select count(*) from public.docs_history where user_id = %s and id like 'w%%'", (A,))[0][0] == 300)
# xoá tài khoản → không lỗi, lịch sử đi theo
q("delete from auth.users where id = %s", (B,))
check("xoá tài khoản: không lỗi, không còn lịch sử", q("select count(*) from public.docs_history where user_id = %s", (B,))[0][0] == 0)
print("\n%d đạt, %d lỗi" % (ok_n, fail_n)); sys.exit(1 if fail_n else 0)
