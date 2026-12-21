"""Test ☁️ dàn đều ngày đến hạn (21/12/2026) qua đồng bộ: máy A chấm 30 thẻ bằng bàn phím trong lượt ôn (khoảng gốc 20 ngày → dàn 17–23),
dòng stvs trên mây mang đúng ngày đã dàn, máy B kéo về y hệt (cùng d, i từng thẻ; cùng chuỗi stv:srs), B không tự tính lại / không gửi gì;
rồi B chấm 20 thẻ khác → A nhận đúng ngày của B. Cùng Supabase cục bộ như t_rowsync.py (Postgres sbtest + PostgREST + sbmock)."""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sbmock import SB, KEY
from playwright.sync_api import sync_playwright

ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html"
EMAIL = "spread%d@test.vn" % int(time.time())
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
sb = SB()
SBCFG = json.dumps({"url": sb.url, "key": KEY})
def device(b):
    ctx = b.new_context(viewport={"width": 1200, "height": 900})
    sb.setup(ctx); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0) localStorage.setItem('cloud:sbcfg', %s);" % json.dumps(SBCFG))
    pg = ctx.new_page(); pg.errs = []; pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    pg.posts = []; pg.on("request", lambda r: pg.posts.append(r.post_data or "") if r.method == "POST" and "/rest/v1/docs" in r.url else None)
    return ctx, pg
def login(pg, create):
    pg.goto(HUB); pg.wait_for_selector("#cloudBox [data-cl=login]")
    pg.click("[data-cl=signup]" if create else "[data-cl=login]"); pg.wait_for_selector("#glEmail")
    pg.fill("#glEmail", EMAIL); pg.fill("#glPw", "matkhau123")
    if create: pg.fill("#glPw2", "matkhau123")
    pg.click("#gthLogin .gl-go"); pg.wait_for_timeout(2500)
def sync(pg, wait=600):
    pg.evaluate("GTHCloud.sync('test').catch(e => window.__se = String(e))"); pg.wait_for_function("GTHCloud.state() !== 'saving'", timeout=20000); pg.wait_for_timeout(wait)
    pg.evaluate("GTHCloud.sync('test').catch(e => window.__se = String(e))"); pg.wait_for_timeout(wait)
def rows(uid, coll="stvs"):
    cur = sb.db.cursor(); cur.execute("select id, v, del from public.docs where user_id = %s and coll = %s", (uid, coll))
    return {i: (None if d else json.loads(v)) for i, v, d in cur.fetchall()}
def review(pg, ks, n):   # lượt ôn đúng n thẻ đến hạn hôm nay (các thẻ khác dời ra xa), chấm Nhớ bằng phím
    pg.evaluate("""ks => { const t = today(); Object.keys(SRS).forEach(k => { if (!ks.includes(k) && SRS[k].d <= t) SRS[k].d = t + 90; });
      ks.forEach(k => SRS[k] = { r: 2, i: 8, e: 2.5, l: 0, n: 3, d: t }); saveSRS();
      PREF.perSes = ks.length; PREF.first = "old"; PREF.dir = "en"; PREF.skipSetup = true; PREF.auto = false; savePref(); clearSes(); }""", ks)
    pg.goto(STV + "#/srs"); pg.wait_for_timeout(500)
    assert pg.evaluate("SES.q.length") == n and not pg.evaluate("SES.q.some(c => c.nw)")
    for _ in range(n):
        pg.keyboard.press("Space"); pg.wait_for_timeout(20); pg.keyboard.press("3"); pg.wait_for_timeout(20)
    pg.goto(STV + "#/"); pg.wait_for_timeout(300)
def spreadOk(cards, today):
    offs = [c["d"] - today for c in cards]; h = {}
    for o in offs: h[o] = h.get(o, 0) + 1
    return all(17 <= o <= 23 for o in offs) and all(c["d"] - today == c["i"] for c in cards) and len(h) >= 5, dict(sorted(h.items()))

with sync_playwright() as p:
    b = p.chromium.launch()
    ca, A = device(b); login(A, True); uid = sb.uid(EMAIL)
    A.goto(STV); A.wait_for_timeout(1500)
    ka = A.evaluate("WORDS.filter(w => !w.mine).slice(0, 30).map(w => w.k)")
    kb = A.evaluate("WORDS.filter(w => !w.mine).slice(30, 50).map(w => w.k)")
    A.evaluate("ks => { const t = today(); ks.forEach(k => SRS[k] = { r: 2, i: 8, e: 2.5, l: 0, n: 3, d: t + 90 }); saveSRS(); }", kb)   # thẻ cho máy B, chưa đến hạn
    review(A, ka, 30); sync(A)
    td = A.evaluate("today()")
    R = rows(uid)
    good, h = spreadOk([R[k] for k in ka], td)
    print("   máy A chấm 30 thẻ (gốc 20 ngày) → ngày trên mây:", h)
    ok(good, "dòng stvs trên mây mang ngày đã dàn (17–23 ngày, ≥ 5 ngày khác nhau, d = hôm nay + i)")
    ok(all(R[k] == A.evaluate("k => SRS[k]", k) for k in ka), "mỗi dòng trên mây = đúng thẻ trên máy A")
    ok(A.evaluate("GTHCloud.pending()") == 0, "máy A không còn gì chờ gửi")
    cb, B = device(b); login(B, False); B.goto(STV); B.wait_for_timeout(2500); sync(B)
    ok(all(B.evaluate("k => SRS[k]", k) == A.evaluate("k => SRS[k]", k) for k in ka), "máy B kéo về: 30 thẻ cùng d, i y hệt máy A")
    ok(A.evaluate("localStorage.getItem('stv:srs')") == B.evaluate("localStorage.getItem('stv:srs')"), "hai máy cùng một chuỗi stv:srs")
    B.posts.clear(); B.goto(STV + "#/lich"); B.wait_for_timeout(800); sync(B); B.wait_for_timeout(3000)
    ok(not [x for x in B.posts if "stvs" in x] and all(B.evaluate("k => SRS[k]", k) == R[k] for k in ka), "máy B mở Lịch ôn, đồng bộ lại: không tự tính lại ngày, không gửi gì")
    ok(A.evaluate("() => { const h = {}; Object.values(SRS).forEach(s => h[s.d] = (h[s.d] || 0) + 1); return JSON.stringify(h); }") ==
       B.evaluate("() => { const h = {}; Object.values(SRS).forEach(s => h[s.d] = (h[s.d] || 0) + 1); return JSON.stringify(h); }"), "số thẻ đến hạn mỗi ngày giống hệt nhau trên hai máy")
    # máy B chấm 20 thẻ khác → máy A nhận
    review(B, kb, 20); sync(B); sync(A)
    R = rows(uid)
    good, h = spreadOk([R[k] for k in kb], td)
    print("   máy B chấm 20 thẻ → ngày trên mây:", h)
    ok(good, "thẻ máy B chấm cũng được dàn đều, lên mây đúng")
    ok(all(A.evaluate("k => SRS[k]", k) == R[k] for k in kb) and all(B.evaluate("k => SRS[k]", k) == R[k] for k in kb), "máy A nhận đúng ngày máy B đã chọn")
    ok(A.evaluate("localStorage.getItem('stv:srs')") == B.evaluate("localStorage.getItem('stv:srs')"), "cuối cùng hai máy vẫn cùng một chuỗi stv:srs")
    ok("stv:srs" not in sb.kv(uid), "không ghi lại khối kv stv:srs (Giai đoạn 3 giữ nguyên)")
    ok(not A.errs and not B.errs, "không lỗi JS " + str((A.errs + B.errs)[:3]))
    b.close()
print("\n%s" % ("TẤT CẢ ĐẠT" if not errs else "%d LỖI" % len(errs)))
sys.exit(1 if errs else 0)
