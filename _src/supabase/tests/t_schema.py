"""Kiểm tra schema.sql trên Postgres cục bộ có giả lập auth của Supabase (shim.sql).
Mỗi lệnh chạy trong giao dịch riêng với role authenticated/anon + request.jwt.claims như PostgREST."""
import json, sys, time
import psycopg2

A = "11111111-1111-1111-1111-111111111111"
B = "22222222-2222-2222-2222-222222222222"
con = psycopg2.connect(host="/tmp", port=5544, user="postgres", dbname="postgres")
con.autocommit = True
ok_n = fail_n = 0
for t in ("auth.mfa_factors", "public.kv", "public.kv_history", "public.docs", "public.inbox", "public.sync_ping"):   # kv trước: xoá kv cũng ghi lịch sử   # dọn phần còn sót của lần chạy trước (chạy lại nhiều lần được)
    con.cursor().execute("delete from %s where user_id in (%%s, %%s)" % t, (A, B))
for u, em in ((A, "a@test.vn"), (B, "b@test.vn")):   # lần chạy trước xoá B (kiểm tra xoá tài khoản) → tạo lại
    con.cursor().execute("insert into auth.users (id, email) values (%s, %s) on conflict do nothing", (u, em))


def run(sql, args=(), uid=None, role="authenticated", aal="aal1", dev=None):
    cur = con.cursor()
    cur.execute("begin")
    try:
        claims = json.dumps({"sub": uid, "role": role, "aal": aal}) if uid else "{}"
        cur.execute("select set_config('request.jwt.claims', %s, true)", (claims,))
        if dev: cur.execute("select set_config('request.headers', %s, true)", (json.dumps({"x-client-info": dev}),))
        cur.execute("set local role " + role)
        cur.execute(sql, args)
        rows = cur.fetchall() if cur.description else cur.rowcount
        cur.execute("commit")
        return rows
    except Exception:
        cur.execute("rollback")
        raise


def check(name, cond):
    global ok_n, fail_n
    if cond:
        ok_n += 1
        print("  ✓", name)
    else:
        fail_n += 1
        print("  ✗", name)


def err(fn):
    try:
        fn()
        return None
    except Exception as e:
        return str(e).splitlines()[0]


def put(uid, items, **kw):   # kw: aal, dev
    return run("select key, ok, rev_now from public.kv_put(%s::jsonb)", (json.dumps(items),), uid=uid, **kw)


print("kv_put")
r = put(A, [{"k": "stv:srs", "v": '{"a":1}', "h": "h1"}])
check("ghi không điều kiện tạo mới, rev = 1", r == [("stv:srs", True, 1)])
r = put(A, [{"k": "stv:srs", "v": '{"a":2}', "h": "h2", "rev": 1}])
check("ghi có điều kiện đúng rev → rev = 2", r == [("stv:srs", True, 2)])
r = put(A, [{"k": "stv:srs", "v": '{"a":3}', "h": "h3", "rev": 1}])
check("rev cũ → xung đột, báo rev hiện tại 2", r == [("stv:srs", False, 2)])
check("xung đột không ghi đè", run("select v from kv where k='stv:srs'", uid=A) == [('{"a":2}',)])
r = put(A, [{"k": "stv:srs", "v": "x", "rev": 0}, {"k": "wf:quiz", "v": "{}", "rev": 0}])
check("rev 0: có rồi → xung đột, chưa có → tạo; mục này không hỏng mục kia", r == [("stv:srs", False, 2), ("wf:quiz", True, 1)])
r = put(A, [{"k": "wf:quiz", "del": True, "rev": 5}])
check("xoá với rev sai → xung đột", r == [("wf:quiz", False, 1)])
r = put(A, [{"k": "wf:quiz", "del": True, "rev": 1}])
check("xoá với rev đúng", r[0][1] is True and run("select count(*) from kv where k='wf:quiz'", uid=A) == [(0,)])
r = put(A, [{"k": "nope", "del": True}])
check("xoá không điều kiện khoá không có → vẫn ok", r[0][1] is True)
r = put(A, [{"k": "stv:srs", "v": "z", "rev": 2}])
check("rev = 3 sau khi sửa", r == [("stv:srs", True, 3)])
e = err(lambda: put(None, [{"k": "x", "v": "y"}], role="anon"))
check("anon không gọi được kv_put", e is not None and "permission denied" in e)

print("RLS")
put(B, [{"k": "stv:srs", "v": "của B"}])
check("A chỉ thấy dòng của A", run("select v from kv", uid=A) == [("z",)])
check("B chỉ thấy dòng của B", run("select v from kv", uid=B) == [("của B",)])
e = err(lambda: run("insert into kv (user_id, k, v) values (%s, 'hack', 'x')", (B,), uid=A))
check("A không ghi được dòng mang user_id của B", e is not None and "row-level security" in e)
n = run("update kv set v = 'hack' where user_id = %s", (B,), uid=A)
check("A sửa dòng của B: 0 dòng", n == 0)
n = run("update kv set user_id = %s where k = 'stv:srs'", (B,), uid=A)
check("đổi user_id bị chặn (trigger giữ user_id cũ / RLS)", run("select count(*) from kv where user_id=%s", (A,), uid=A) == [(1,)])
e = err(lambda: run("select * from kv", role="anon"))
check("anon không đọc được bảng", e is not None and "permission denied" in e)

print("docs + kéo theo con trỏ")
items = [(A, "stvr", "w%03d" % i, json.dumps({"i": i})) for i in range(250)]
run("insert into docs (coll, id, v) select 'stvr', 'w' || lpad(g::text, 3, '0'), '{}' from generate_series(0, 249) g", uid=A)
rows = run("select updated_at, id from docs where coll='stvr' order by updated_at, id", uid=A)
check("250 dòng, mỗi dòng một updated_at riêng", len(rows) == 250 and len({r[0] for r in rows}) == 250)
got, cur_ts, cur_id = [], None, None
while True:
    if cur_ts is None:
        page = run("select updated_at, id from docs where coll='stvr' order by updated_at, id limit 100", uid=A)
    else:
        page = run("select updated_at, id from docs where coll='stvr' and (updated_at, id) > (%s, %s) order by updated_at, id limit 100", (cur_ts, cur_id), uid=A)
    if not page:
        break
    got += [p[1] for p in page]
    cur_ts, cur_id = page[-1]
check("phân trang 100/lần lấy đủ 250, không trùng", len(got) == 250 and len(set(got)) == 250)
before = cur_ts
time.sleep(0.01)
run("insert into docs (coll, id, v) values ('stvr', 'w005', '{\"new\":1}') on conflict (user_id, coll, id) do update set v = excluded.v", uid=A)
newer = run("select id from docs where coll='stvr' and (updated_at, id) > (%s, %s)", (before, cur_id), uid=A)
check("upsert dòng cũ → updated_at mới, kéo tiếp chỉ ra dòng đó", newer == [("w005",)])
check("B không thấy docs của A", run("select count(*) from docs", uid=B) == [(0,)])
e = err(lambda: run("insert into docs (coll, id, v) values ('Bad Coll!', 'x', 'y')", uid=A))
check("coll sai định dạng bị từ chối", e is not None and "check constraint" in e)

print("inbox")
run("insert into inbox (id, data) values ('ext-1', %s)", (json.dumps({"w": "serendipity", "act": "add"}),), uid=A)
run("insert into inbox (id, data) values ('ext-1', %s) on conflict (user_id, id) do update set data = excluded.data", (json.dumps({"w": "serendipity", "act": "due"}),), uid=A)
check("gửi lại cùng id không trùng", run("select data->>'act' from inbox", uid=A) == [("due",)])
check("B không thấy hộp thư của A", run("select count(*) from inbox", uid=B) == [(0,)])
run("delete from inbox where id = 'ext-1'", uid=A)
check("Sổ xoá được mục đã nhận", run("select count(*) from inbox", uid=A) == [(0,)])

print("xác thực 2 bước (aal)")
con.cursor().execute("insert into auth.mfa_factors (user_id, status) values (%s, 'unverified')", (A,))
check("factor chưa xác minh: aal1 vẫn đọc được", run("select count(*) from kv", uid=A, aal="aal1") == [(1,)])
con.cursor().execute("update auth.mfa_factors set status = 'verified' where user_id = %s", (A,))
check("đã bật 2 bước + phiên aal1 → không thấy dữ liệu", run("select count(*) from kv", uid=A, aal="aal1") == [(0,)])
e = err(lambda: put(A, [{"k": "x", "v": "y"}], aal="aal1"))
check("đã bật 2 bước + phiên aal1 → không ghi được", e is not None and "row-level security" in e)
check("phiên aal2 → đọc được", run("select count(*) from kv", uid=A, aal="aal2") == [(1,)])
check("B (chưa bật 2 bước) không bị ảnh hưởng", run("select count(*) from kv", uid=B, aal="aal1") == [(1,)])
e = err(lambda: run("select * from auth.mfa_factors", uid=A))
check("không đọc trực tiếp được auth.mfa_factors", e is not None and "permission denied" in e)

print("kv_history (lịch sử tiến độ, 10/12/2026)")
H = lambda uid=A: run("select k, day, v from public.kv_history where user_id = %s order by k, day", (A,), uid=uid, aal="aal2")
hs = [x for x in H() if x[0] == "stv:srs"]
check("sửa nhiều lần trong ngày → chỉ MỘT bản cũ (giá trị trước lần sửa đầu tiên)", len(hs) == 1 and hs[0][2] == '{"a":1}')
put(A, [{"k": "same:k", "v": "x1"}], aal="aal2"); put(A, [{"k": "same:k", "v": "x1"}], aal="aal2")
check("ghi lại đúng giá trị cũ → không tạo bản lịch sử", not [x for x in H() if x[0] == "same:k"])
put(A, [{"k": "del:k", "v": "sắp xoá"}], aal="aal2"); put(A, [{"k": "del:k", "del": True}], aal="aal2")
check("xoá khoá → giữ bản trước khi xoá", [x[2] for x in H() if x[0] == "del:k"] == ["sắp xoá"])
put(A, [{"k": "hist:k", "v": "q1"}], aal="aal2")
cur = con.cursor()
for back, v in ((40, "cũ 40 ngày"), (10, "cũ 10 ngày")):
    cur.execute("insert into public.kv_history (user_id, k, day, v, rev, ver_at) values (%s, 'hist:k', (now() at time zone 'Asia/Ho_Chi_Minh')::date - %s, %s, 1, now())", (A, back, v))
put(A, [{"k": "hist:k", "v": "q2"}], aal="aal2")
check("bản mới trong ngày → xoá bản quá 30 ngày, giữ bản 10 ngày", sorted(x[2] for x in H() if x[0] == "hist:k") == ["cũ 10 ngày", "q1"])
check("B không đọc được lịch sử của A", run("select count(*) from public.kv_history where user_id = %s", (A,), uid=B) == [(0,)])
e = err(lambda: run("insert into public.kv_history (user_id, k, day, v, rev, ver_at) values (%s, 'x', current_date, 'y', 1, now())", (A,), uid=A, aal="aal2"))
check("người dùng không tự ghi / sửa được lịch sử", e is not None and "permission denied" in e)
e = err(lambda: run("select count(*) from public.kv_history", role="anon"))
check("anon không đọc được kv_history", e is not None and "permission denied" in e)
check("đã bật 2 bước + phiên aal1 → không thấy lịch sử", run("select count(*) from public.kv_history", uid=A, aal="aal1") == [(0,)])

print("sync_ping (tín hiệu Realtime, 10/12/2026)")
P = lambda: run("select dev, what from public.sync_ping where user_id = %s", (A,), uid=A, aal="aal2")
put(A, [{"k": "ping:k", "v": "1"}], aal="aal2", dev="gth/tabA")
check("ghi kv → sync_ping ghi máy nào (x-client-info) + bảng kv", P() == [("gth/tabA", "kv")])
run("insert into public.docs (coll, id, v) select 'stvr', 'p' || g, 'x' from generate_series(1, 120) g", uid=A, aal="aal2", dev="gth/tabB")
cn = con.cursor(); cn.execute("select count(*) from public.sync_ping where user_id = %s", (A,))
check("gửi 120 mục docs một lần → vẫn một dòng tín hiệu, what = docs", cn.fetchone()[0] == 1 and P() == [("gth/tabB", "docs")])
run("delete from public.docs where coll = 'stvr' and id like 'p%%'", uid=A, aal="aal2", dev="gth/tabC")
check("xoá docs → tín hiệu", P() == [("gth/tabC", "docs")])
check("B không đọc được tín hiệu của A", run("select count(*) from public.sync_ping where user_id = %s", (A,), uid=B) == [(0,)])
e = err(lambda: run("update public.sync_ping set dev = 'x'", uid=A, aal="aal2"))
check("người dùng không tự sửa được sync_ping", e is not None and "permission denied" in e)
e = err(lambda: run("select count(*) from public.sync_ping", role="anon"))
check("anon không đọc được sync_ping", e is not None and "permission denied" in e)

print("gth_usage + xoá tài khoản")
u = dict(run("select tbl, my_rows from public.gth_usage() order by tbl", uid=A, aal="aal2"))
nkv = run("select count(*) from kv", uid=A, aal="aal2")[0][0]
check("gth_usage đếm đúng dòng của A (kể cả kv_history)", u["docs"] == 250 and u["inbox"] == 0 and u["kv"] == nkv and u["kv_history"] >= 3)
con.cursor().execute("delete from auth.users where id = %s", (B,))
check("xoá user (có trigger lịch sử) → dữ liệu của user đó xoá theo", run("select count(*) from kv where user_id = %s", (B,), role="authenticated", uid=A, aal="aal2") == [(0,)])

print(f"\n{ok_n} đạt, {fail_n} lỗi")
sys.exit(1 if fail_n else 0)
