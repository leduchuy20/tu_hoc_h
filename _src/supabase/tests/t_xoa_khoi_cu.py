"""Thử trước khi bỏ khối kv cũ stv:srs / stv:mine trên Supabase thật (20/12/2026, Giai đoạn 3 · bước cuối, cách A: chép sang schema sao_luu rồi xoá khỏi kv).
Tình trạng giống tài khoản thật: 2 máy (Sổ + trang tổng) đã đồng bộ từng dòng (stvs / stvm), trên mây còn khối kv cũ mà cả hai máy đã gộp (legacyKv).
Xoá 2 dòng kv bằng SQL rồi: đồng bộ đủ, mở lại trang, Sổ + trang tổng + một khoá khác. Kiểm tra: không tải lại trang, không thanh “Máy khác vừa lưu”,
thẻ / từ tự thêm trên máy không đổi, không kéo khoá lạ về máy, không ghi lại khối kv, không lỗi lưu, 🩺 Kiểm tra sổ vẫn khớp, ôn tiếp bình thường."""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from sbmock import SB, KEY
from playwright.sync_api import sync_playwright

ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV, OX = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html", ROOT + "word_form/word_form.html"
EMAIL = "xoakhoi%d@test.vn" % int(time.time())
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
sb = SB(); SBCFG = json.dumps({"url": sb.url, "key": KEY})
def device(b):
    ctx = b.new_context(viewport={"width": 1200, "height": 900}); sb.setup(ctx)
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0) localStorage.setItem('cloud:sbcfg', %s);" % json.dumps(SBCFG))
    pg = ctx.new_page(); pg.errs = []; pg.nav = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    pg.on("framenavigated", lambda f: pg.nav.append(f.url) if f == pg.main_frame else None)
    return ctx, pg
def login(pg, create):
    pg.goto(HUB); pg.wait_for_selector("#cloudBox [data-cl=login]")
    pg.click("[data-cl=signup]" if create else "[data-cl=login]"); pg.wait_for_selector("#glEmail")
    pg.fill("#glEmail", EMAIL); pg.fill("#glPw", "matkhau123")
    if create: pg.fill("#glPw2", "matkhau123")
    pg.click("#gthLogin .gl-go"); pg.wait_for_function("!!GTHCloud.auth()", timeout=15000); pg.wait_for_timeout(1500)
def sync(pg, wait=800):
    pg.evaluate("GTHCloud.sync('test').catch(e => window.__se = String(e))"); pg.wait_for_function("GTHCloud.state() !== 'saving'", timeout=20000); pg.wait_for_timeout(wait)
def q(sql, args=()):
    c = sb.db.cursor(); c.execute(sql, args)
    try: sb.db.commit()
    except Exception: pass
    try: return c.fetchall()
    except Exception: return None
def snap(pg): return pg.evaluate("JSON.stringify([Object.keys(SRS).sort().map(k => [k, SRS[k]]), Object.keys(MINE).sort().map(k => [k, MINE[k].up || MINE[k].at])])")

with sync_playwright() as p:
    b = p.chromium.launch()
    ca, A = device(b); login(A, True); uid = sb.uid(EMAIL)
    A.goto(STV); A.wait_for_timeout(1500)
    ks = A.evaluate("WORDS.filter(w => !w.mine).slice(0, 30).map(w => w.k)")
    A.evaluate("ks => { ks.forEach((k, i) => SRS[k] = {r: 1 + i % 4, i: 3, e: 2.5, l: 0, d: today() + 5, n: 1 + i % 4}); const t = Date.now(); MINE['zorbit'] = {w: 'zorbit', at: t, up: t, s: [['n', '', 'thử']]}; saveSRS(); saveMine(); syncMine(); }", ks)
    sync(A); sync(A)
    # khối kv cũ như bản trang trước 17/12 đã ghi (một phần thẻ, cũ hơn)
    old_srs = {k: {"r": 1, "i": 1, "e": 2.5, "l": 0, "d": 20000, "n": 1} for k in ks[:20]}
    old_mine = {"zorbit": {"w": "zorbit", "at": 1, "up": 1, "s": [["n", "", "thử"]]}}
    for k, v in (("stv:srs", old_srs), ("stv:mine", old_mine)):
        q("insert into public.kv (user_id, k, v) values (%s, %s, %s)", (uid, k, json.dumps(v)))
    sync(A)   # A gộp khối cũ một lần (legacyKv) — thẻ ôn nhiều hơn thắng, không đổi gì
    cb, B = device(b); login(B, False); B.goto(STV); B.wait_for_timeout(3000); sync(B)
    nA, nB = len(A.evaluate("Object.keys(SRS)")), len(B.evaluate("Object.keys(SRS)"))
    ok(nA == 30 and nB == 30 and A.evaluate("k => SRS[k].n", ks[3]) == 4, "chuẩn bị: 2 máy có 30 thẻ, khối cũ (20 thẻ, ít lượt hơn) không làm giảm thẻ nào")
    ok(len(q("select k from public.kv where user_id = %s and k in ('stv:srs','stv:mine')", (uid,))) == 2, "chuẩn bị: trên mây còn 2 khối kv cũ")
    sA, sB = snap(A), snap(B)
    rows0 = q("select count(*) from public.docs where user_id = %s and coll in ('stvs','stvm') and not del", (uid,))[0][0]
    A.nav.clear(); B.nav.clear()

    # ===== bỏ khối cũ (giống SQL sẽ chạy trên Supabase thật) =====
    q("create schema if not exists sao_luu")
    q("create table if not exists sao_luu.kv_stv_cu_test as select * from public.kv where false")
    q("insert into sao_luu.kv_stv_cu_test select * from public.kv where user_id = %s and k in ('stv:srs','stv:mine')", (uid,))
    q("delete from public.kv k using sao_luu.kv_stv_cu_test b where k.user_id = %s and k.k in ('stv:srs','stv:mine') and b.user_id = k.user_id and b.k = k.k and md5(b.v) = md5(k.v)", (uid,))
    ok(not q("select k from public.kv where user_id = %s and k in ('stv:srs','stv:mine')", (uid,)), "đã bỏ 2 khối khỏi kv (chỉ khi bản sao lưu khớp md5)")
    hist = q("select k from public.kv_history where user_id = %s and k in ('stv:srs','stv:mine')", (uid,))
    ok(len(hist) == 2, "lịch sử 30 ngày (kv_history) giữ thêm bản trước khi xoá (%d)" % len(hist))

    # các máy đang mở: đồng bộ đủ + lưu nhanh + quay lại tab
    sync(A); sync(B)
    A.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); A.wait_for_timeout(1500)
    ok(not A.nav and not B.nav, "máy đang mở Sổ: không tự tải lại trang (%s %s)" % (A.nav, B.nav))
    ok(not A.is_visible("#cloudRT") and not B.is_visible("#cloudRT"), "không hiện thanh “Máy khác vừa lưu tiến độ mới”")
    ok(snap(A) == sA and snap(B) == sB, "thẻ ôn + từ tự thêm trên cả 2 máy không đổi")
    ok(A.evaluate("Object.keys(localStorage).filter(k => /\\.old$|^stv:(srs|mine)\\b/.test(k) && !['stv:srs','stv:mine'].includes(k))") == [], "không kéo khoá lạ nào về máy")
    ok(A.evaluate("GTHCloud.state()") not in ("error", "flaky", "offline") and B.evaluate("GTHCloud.state()") not in ("error", "flaky", "offline") and not A.evaluate("window.__se") and not B.evaluate("window.__se"), "không lỗi lưu")
    ok(not q("select k from public.kv where user_id = %s and k in ('stv:srs','stv:mine')", (uid,)), "không máy nào ghi lại khối kv cũ")

    # ôn tiếp trên A → B nhận qua từng dòng
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 9, n: 9}); saveSRS(); }", ks[0]); A.wait_for_timeout(3500); sync(A); sync(B)
    ok(B.evaluate("k => SRS[k].n", ks[0]) == 9, "ôn tiếp trên máy A → máy B nhận đủ qua từng dòng")
    ok(not q("select k from public.kv where user_id = %s and k in ('stv:srs','stv:mine')", (uid,)), "ôn tiếp vẫn không ghi khối kv")

    # mở lại trang: Sổ, trang tổng, khoá khác
    B.goto(STV); B.wait_for_timeout(3500)
    ok(len(B.evaluate("Object.keys(SRS)")) == 30 and B.evaluate("k => SRS[k].n", ks[0]) == 9, "máy B mở lại Sổ: đủ 30 thẻ, đúng tiến độ")
    B.goto(HUB); B.wait_for_timeout(3000)
    ok("30" in B.inner_text("body") and not B.errs, "trang tổng mở bình thường, hiện số thẻ")
    B.goto(OX); B.wait_for_timeout(2500)
    ok(not B.errs and B.evaluate("GTHCloud.state()") not in ("error",), "khoá học khác mở bình thường")
    A.evaluate("location.hash = '#/kiemtra'"); A.wait_for_function("KT && KT.res && !KT.run", timeout=40000)
    ok(A.evaluate("KT.res.stvs.g.ok.length") == 30 and not any(v for k, v in A.evaluate("KT.res.stvs.g").items() if k != "ok"), "🩺 Kiểm tra sổ: 30 / 30 thẻ khớp")
    rows1 = q("select count(*) from public.docs where user_id = %s and coll in ('stvs','stvm') and not del", (uid,))[0][0]
    ok(rows1 == rows0, "số dòng thẻ trên mây không đổi (%d)" % rows1)
    # khôi phục được
    q("insert into public.kv select * from sao_luu.kv_stv_cu_test where user_id = %s", (uid,))
    ok(len(q("select k from public.kv where user_id = %s and k in ('stv:srs','stv:mine')", (uid,))) == 2, "chép ngược từ bản sao lưu: khối cũ trở lại kv (quay lại được)")
    q("delete from public.kv where user_id = %s and k in ('stv:srs','stv:mine')", (uid,))
    ok(not A.errs and not B.errs, "không lỗi JS (%s %s)" % (A.errs[:2], B.errs[:2]))
    b.close()
q("drop table if exists sao_luu.kv_stv_cu_test")
print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT")
sys.exit(1 if errs else 0)
