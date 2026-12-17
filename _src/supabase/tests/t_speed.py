"""Đo tốc độ máy mới kéo dữ liệu Sổ từ vựng từ Supabase (10/12/2026) — cỡ dữ liệu thật của người dùng:
~6.700 Từ liên quan (stvr), 1.000 Anh – Anh (stve), 1.500 phần AI (stvx), 30 ảnh (stvi). Kiểm tra kéo về ĐỦ và in thời gian.
Môi trường giống t_supa.py (Postgres + PostgREST cục bộ, server tĩnh 8765). Chạy:  python _src/supabase/tests/t_speed.py"""
import json, os, sys, time, uuid
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sbmock import SB, KEY
from playwright.sync_api import sync_playwright

STV = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
N = {"stvr": int(os.environ.get("NREL", 6700)), "stve": 1000, "stvx": 1500, "stvi": 30}
errs = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c:
        errs.append(m)


sb = SB()
EM, PW = "speed@test.vn", "matkhau1"; uid = str(uuid.uuid4())
sb.users[EM] = {"id": uid, "email": EM, "pw": PW, "confirmed": True}
cur = sb.db.cursor(); cur.execute("insert into auth.users (id, email) values (%s, %s)", (uid, EM))
REL = {"syn": [{"w": "relax", "vi": "thư giãn", "note": "chung nhất"}, {"w": "de-stress", "vi": "xả stress", "note": ""}], "ant": [{"w": "tense up", "vi": "căng thẳng", "note": ""}],
       "col": [{"c": "unwind after work", "vi": "thư giãn sau giờ làm", "ex": "I unwind after work with music."}], "fam": [{"w": "wind", "pos": "verb", "vi": "quấn"}],
       "idi": [{"i": "let your hair down", "vi": "xả hơi", "ex": "Let your hair down at the party."}],
       "wf": {"n": [{"w": "unwinding", "vi": "sự thư giãn", "ex": "A little unwinding helps."}], "p": [], "v": [], "a": [], "r": [], "neg": [], "inf": []}, "at": 1, "m": "deepseek-flash"}
EN = {"h": "x", "d": [["RELAX", "to relax after a period of work or worry", "B2"]], "at": 1, "m": "deepseek-flash"}
AI = {"w": "x", "at": 1, "auto": 1, "ai": {"examples": [{"en": "An example sentence for this word.", "vi": "Một câu ví dụ cho từ này."}] * 3, "mnemonic": "mẹo nhớ " * 10}, "emoji": "🧩"}
IMG = "data:image/jpeg;base64," + "/9j/" + "A" * 40000
rows = []
for coll, n in N.items():
    for i in range(n):
        v = IMG if coll == "stvi" else json.dumps(dict({"stvr": REL, "stve": EN, "stvx": AI}[coll], w="w%05d" % i), ensure_ascii=False)
        rows.append((uid, coll, "w%05d" % i, v))
from psycopg2.extras import execute_values
execute_values(cur, "insert into public.docs (user_id, coll, id, v) values %s", rows, page_size=1000)
cur.execute("set session_replication_role = replica; update public.docs set updated_at = now() - interval '10 minutes' where user_id = %s; set session_replication_role = origin", (uid,))   # dữ liệu cũ (không nằm trong cửa sổ lùi 60 giây)
cur.execute("select coll, count(*), sum(length(v)) from public.docs where user_id = %s group by coll", (uid,))
print("dữ liệu giả:", {r[0]: "%d mục, %.1f MB" % (r[1], r[2] / 1e6) for r in cur.fetchall()})

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1200, "height": 900}); sb.setup(ctx)
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0) localStorage.setItem('cloud:sbcfg', %s);" % json.dumps(json.dumps({"url": sb.url, "key": KEY})))
    pg = ctx.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.goto(STV); pg.wait_for_timeout(800)
    s = sb.session(sb.users[EM])
    pg.evaluate("s => localStorage.setItem('cloud:auth', JSON.stringify({uid: s.user.id, email: s.user.email, tok: s.access_token, ref: s.refresh_token, exp: Date.now() + 3e6, p: 'supabase'}))", s)
    n0 = len(sb.calls); t0 = time.time()
    pg.reload()
    try:
        pg.wait_for_function("n => typeof REL !== 'undefined' && Object.keys(REL).filter(k => /^w\\d{5}$/.test(k)).length >= n[0] && Object.keys(EN).filter(k => /^w\\d{5}$/.test(k)).length >= n[1] && Object.keys(AUTO).filter(k => /^w\\d{5}$/.test(k)).length >= n[2] && GTHCloud.state() !== 'saving'",
                             arg=[N["stvr"], N["stve"], N["stvx"]], timeout=300000, polling=200)
    except Exception as e:
        print("hết giờ chờ:", str(e)[:120])
    t1 = time.time() - t0
    got = pg.evaluate("() => [REL, EN, AUTO].map(o => Object.keys(o).filter(k => /^w\\d{5}$/.test(k)).length)")
    imgs = pg.evaluate("IDB.all().then(ks => ks.filter(k => /^w\\d{5}$/.test(k)).length)")
    reqs = [c for c in sb.calls[n0:] if c[1] == "/rest/v1/docs" and c[0] == "GET"]
    print("⏱  máy mới kéo về: %.1f giây · %d lần đọc bảng docs" % (t1, len(reqs)))
    ok(got == [N["stvr"], N["stve"], N["stvx"]], "kéo về đủ Từ liên quan / Anh – Anh / phần AI: %s" % got)
    ok(imgs == N["stvi"], "kéo về đủ %d ảnh (%d)" % (N["stvi"], imgs))
    # mở lại: chỉ kéo phần mới (mốc kéo), dữ liệu IndexedDB đã đủ
    pg.wait_for_timeout(1500); n1 = len(sb.calls); t0 = time.time(); pg.reload()
    pg.wait_for_function("() => typeof GTHCloud !== 'undefined' && GTHCloud.state() === 'saved'", timeout=60000); t2 = time.time() - t0
    r2 = [c for c in sb.calls[n1:] if c[1] == "/rest/v1/docs" and c[0] == "GET"]
    print("⏱  mở lại trang: %.1f giây · %d lần đọc bảng docs" % (t2, len(r2)))
    ok(len(r2) <= 8, "mở lại không kéo lại toàn bộ (%d lần đọc)" % len(r2))
    # ghi dồn (như một lô AI / đợt chép dữ liệu): 500 mục trong cùng một giây → lần mở sau kéo về, các lần sau KHÔNG kéo lại
    execute_values(cur, "insert into public.docs (user_id, coll, id, v) values %s", [(uid, "stvr", "n%04d" % i, json.dumps(dict(REL, w="n%04d" % i, at=2))) for i in range(500)], page_size=500)
    def reopen():
        n = len(sb.calls); pg.reload(); pg.wait_for_function("() => typeof GTHCloud !== 'undefined' && GTHCloud.state() === 'saved'", timeout=60000); pg.wait_for_timeout(500)
        return [c for c in sb.calls[n:] if c[1] == "/rest/v1/docs" and c[0] == "GET"]
    reopen(); pg.wait_for_timeout(200)
    ok(pg.evaluate("Object.keys(REL).filter(k => /^n\\d{4}$/.test(k)).length") == 500, "500 mục ghi dồn → lần mở sau kéo về đủ")
    import time as _t; _t.sleep(1.2)
    reopen()   # lần này có thể quét lại phần cuối (giờ đọc lần trước − 60 giây), một lần
    rr2 = reopen()
    ok(len(rr2) <= 6, "mở lại lần nữa: chỉ %d lần đọc (không kéo lại 500 mục ghi dồn)" % len(rr2))   # 17/12/2026: 6 = mỗi nhóm một lần đọc rỗng (stvr, stve, stvx, stvi + stvs, stvm từ Giai đoạn 2)
    # mục “đến muộn”: ghi bắt đầu trước lúc ta đọc (updated_at sớm hơn mốc) nhưng hiện ra sau → lần kéo sau vẫn phải thấy
    mk = json.loads(pg.evaluate("localStorage.getItem('cloud:pull2:stvr')"))
    cur.execute("set session_replication_role = replica; insert into public.docs (user_id, coll, id, v, updated_at) values (%s, 'stvr', 'late1', %s, %s::timestamptz - interval '20 seconds'); set session_replication_role = origin", (uid, json.dumps(dict(REL, w="late1", at=3)), mk["r"]))
    reopen()
    ok(pg.evaluate("!!REL.late1"), "mục ghi xen giữa lúc đang đọc (updated_at sớm hơn mốc 20 giây) vẫn được kéo về")
    ok(not pg.evaluate("JSON.parse(localStorage.getItem('cloud:rdirty') || '[]').length + JSON.parse(localStorage.getItem('cloud:edirty') || '[]').length + JSON.parse(localStorage.getItem('cloud:xdirty') || '[]').length"), "không có gì phải gửi ngược lên (máy mới không coi dữ liệu kéo về là thay đổi)")
    ok(not pe, "không lỗi JS (%s)" % pe[:2])
    b.close()
print("\n%d lỗi" % len(errs))
sys.exit(1 if errs else 0)
