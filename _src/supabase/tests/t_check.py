"""Test 🩺 Kiểm tra sổ (#/kiemtra, stv_check.js — 17/12/2026, đợt 1: A1–A3).
Một tài khoản, 2 máy (2 context), Supabase cục bộ (Postgres sbtest + PostgREST). Máy A chặn gửi dòng lên mây (route POST /rest/v1/docs → lỗi)
để tạo đủ các kiểu lệch, sửa thẳng bảng docs bằng SQL cho phía mây. Kiểm tra: chưa đăng nhập → nút đăng nhập; sổ khớp → “✓ Sổ khớp”;
mỗi nhóm (⚠️ cả hai cùng đổi / mây đã xoá / mất trên mây / máy thiếu · ⏫ chưa gửi · ⏬ chưa nhận · ℹ️ xoá chưa gửi) đếm đúng từ;
trang CHỈ ĐỌC (không đổi gì trên máy lẫn mây khi chỉ kiểm tra); 🔧 Đồng bộ lại → mọi thứ khớp, dữ liệu đúng (thẻ ôn nhiều hơn thắng, giữ bản
máy khi mây xoá / mất, lấy về khi máy thiếu); máy B cũng khớp; mở thẳng #/kiemtra lúc tải trang; tải báo cáo; menu; màn hẹp + chế độ tối."""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sbmock import SB, KEY
from playwright.sync_api import sync_playwright

ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html"
EMAIL = "check%d@test.vn" % int(time.time())
SHOT = "/tmp/t_check"; os.makedirs(SHOT, exist_ok=True)
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)

sb = SB()
SBCFG = json.dumps({"url": sb.url, "key": KEY})
def device(b, **kw):
    ctx = b.new_context(viewport=kw.pop("viewport", {"width": 1200, "height": 900}), accept_downloads=True, **kw)
    sb.setup(ctx); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0) localStorage.setItem('cloud:sbcfg', %s);" % json.dumps(SBCFG))
    ctx.block = False
    ctx.route(sb.url + "/rest/v1/docs*", lambda r: r.abort() if (ctx.block and (r.request.method == "POST" or "or=" in r.request.url)) else r.fallback())   # chặn gửi + lần kéo tăng dần của đồng bộ nền; lần đọc toàn bộ của trang Kiểm tra vẫn qua
    pg = ctx.new_page(); pg.errs = []; pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    return ctx, pg
def login(pg, create):
    pg.goto(HUB); pg.wait_for_selector("#cloudBox [data-cl=login]")
    pg.click("[data-cl=signup]" if create else "[data-cl=login]"); pg.wait_for_selector("#glEmail")
    pg.fill("#glEmail", EMAIL); pg.fill("#glPw", "matkhau123")
    if create: pg.fill("#glPw2", "matkhau123")
    pg.click("#gthLogin .gl-go"); pg.wait_for_function("!!GTHCloud.auth()", timeout=15000); pg.wait_for_timeout(1500)
def sync(pg, wait=600):
    pg.evaluate("GTHCloud.sync('test').catch(e => window.__se = String(e))"); pg.wait_for_function("GTHCloud.state() !== 'saving'", timeout=20000); pg.wait_for_timeout(wait)
def sql(q, args=()):
    cur = sb.db.cursor(); cur.execute(q, args)
    try: sb.db.commit()
    except Exception: pass
def rows(uid, coll="stvs"):
    cur = sb.db.cursor(); cur.execute("select id, v, del from public.docs where user_id = %s and coll = %s", (uid, coll))
    return {i: (None if d else json.loads(v)) for i, v, d in cur.fetchall()}
def setrow(uid, coll, k, v): sql("update public.docs set v = %s, del = false where user_id = %s and coll = %s and id = %s", (json.dumps(v), uid, coll, k))
def check(pg):   # mở trang Kiểm tra sổ, đợi kết quả
    pg.evaluate("KT = null"); pg.evaluate("location.hash = '#/kiemtra'"); pg.wait_for_timeout(200)
    if pg.evaluate("location.hash") == "#/kiemtra": pg.evaluate("route()")
    pg.wait_for_function("KT && (KT.res || KT.err) && !KT.run", timeout=30000)
    return pg.evaluate("Object.fromEntries(Object.entries(KT.res || {}).map(([c, r]) => [c, Object.fromEntries(Object.entries(r.g).map(([k, v]) => [k, v.slice().sort()]))]))")
card = lambda r, d=99999: {"r": r, "i": max(1, r * 3), "e": 2.5, "l": 0, "d": d, "n": r}

with sync_playwright() as p:
    b = p.chromium.launch()
    # 0) chưa đăng nhập
    c0, Z = device(b); Z.goto(STV + "#/kiemtra"); Z.wait_for_selector("[data-kt=login]", timeout=15000)
    ok(Z.is_visible("[data-kt=login]") and "Chưa đăng nhập" in Z.inner_text("#ktbox"), "chưa đăng nhập: báo chưa đăng nhập + nút 🔐 Đăng nhập")
    c0.close()

    ca, A = device(b); login(A, True); uid = sb.uid(EMAIL)
    A.goto(STV); A.wait_for_timeout(1500)
    ks = A.evaluate("WORDS.filter(w => !w.mine).slice(0, 20).map(w => w.k)")
    A.evaluate("ks => { ks.forEach((k, i) => SRS[k] = {r: 2 + i % 3, i: 3, e: 2.5, l: 0, d: 99999, n: 2 + i % 3}); saveSRS(); }", ks)
    A.evaluate("""() => { const t = Date.now(); MINE['zorbit'] = {w: 'zorbit', at: t - 5000, up: t - 5000, s: [['n', '', 'thử một']]}; MINE['quaxel'] = {w: 'quaxel', at: t - 4000, up: t - 4000, s: [['v', '', 'thử hai']]}; saveMine(); syncMine(); }""")
    sync(A); sync(A)
    ok(len(rows(uid)) == 20 and len(rows(uid, "stvm")) == 2, "chuẩn bị: 20 thẻ ôn + 2 từ tự thêm lên mây")

    # menu
    A.click("#nav .dd[data-g=so] .ddb"); A.wait_for_timeout(200)
    ok(A.is_visible("#nav .ddm a[data-r=kiemtra]"), "menu Sổ của tôi có mục 🩺 Kiểm tra sổ")
    A.click("#nav .ddm a[data-r=kiemtra]"); A.wait_for_function("KT && KT.res && !KT.run", timeout=30000)
    ok(A.is_visible(".ktsum.good") and "Sổ khớp" in A.inner_text(".ktsum"), "sổ khớp: “✓ Sổ khớp với mây”")
    ok("20 / 20 khớp" in A.inner_text(".ktst") and "2 / 2 khớp" in A.inner_text(".ktst"), "đếm: 20 / 20 thẻ ôn, 2 / 2 từ tự thêm")
    ok(not A.is_visible("[data-kt=fix]") and A.is_visible("#subnav a[data-r=kiemtra].on, #subnav .on"), "không có nút 🔧 khi khớp; tab con sáng đúng mục")
    ok(not A.errs, "không lỗi JS (%s)" % A.errs[:2])

    # 1) tạo lệch: chặn gửi dòng từ máy A
    ca.block = True
    A.evaluate("ks => { SRS[ks[0]] = Object.assign({}, SRS[ks[0]], {r: 9, n: 9}); "   # up: máy đổi, chưa gửi
               "SRS[ks[1]] = Object.assign({}, SRS[ks[1]], {r: 8, n: 8}); "            # both: máy đổi r 8
               "SRS[ks[3]] = Object.assign({}, SRS[ks[3]], {r: 7, n: 7}); "            # gone: máy đổi, mây xoá
               "delete SRS[ks[5]]; saveSRS(); }", ks)                                  # del: máy xoá, chưa gửi xoá
    setrow(uid, "stvs", ks[1], card(12))         # both: mây r 12 (ôn nhiều hơn)
    setrow(uid, "stvs", ks[2], card(15))         # down: chỉ mây đổi
    sql("update public.docs set del = true, v = null where user_id = %s and coll = 'stvs' and id = %s", (uid, ks[3]))   # gone
    sql("delete from public.docs where user_id = %s and coll = 'stvs' and id = %s", (uid, ks[4]))                       # lost
    newk = A.evaluate("WORDS.filter(w => !w.mine)[40].k")
    sql("insert into public.docs (user_id, coll, id, v) values (%s, 'stvs', %s, %s)", (uid, newk, json.dumps(card(3))))    # miss
    mv = rows(uid, "stvm")["zorbit"]; mv["s"] = [["n", "", "nghĩa sửa trên máy khác"]]; mv["up"] = int(time.time() * 1000)
    setrow(uid, "stvm", "zorbit", mv)            # down (từ tự thêm)
    A.wait_for_timeout(3500)   # để lần tự lưu (bị chặn) chạy qua
    before_loc = A.evaluate("JSON.stringify([SRS, MINE])")
    before_db = (rows(uid), rows(uid, "stvm"))
    G = check(A)
    s = G["stvs"]
    ok(s["up"] == [ks[0]], "⏫ máy mới hơn, chưa gửi: đúng 1 thẻ (%s)" % s["up"])
    ok(s["both"] == [ks[1]], "⚠️ cả hai cùng đổi: đúng 1 thẻ (%s)" % s["both"])
    ok(s["down"] == [ks[2]], "⏬ mây mới hơn: đúng 1 thẻ (%s)" % s["down"])
    ok(s["gone"] == [ks[3]], "⚠️ trên mây đã đánh dấu xoá: đúng 1 thẻ (%s)" % s["gone"])
    ok(s["lost"] == [ks[4]], "⚠️ mất trên mây: đúng 1 thẻ (%s)" % s["lost"])
    ok(s["del"] == [ks[5]], "ℹ️ đã xoá trên máy, chưa gửi xoá: đúng 1 thẻ (%s)" % s["del"])
    ok(s["miss"] == [newk], "⚠️ máy này thiếu: đúng 1 thẻ (%s)" % s["miss"])
    ok(len(s["ok"]) == 20 - 6, "còn lại 14 thẻ khớp (%d)" % len(s["ok"]))
    ok(G["stvm"]["down"] == ["zorbit"] and G["stvm"]["ok"] == ["quaxel"], "từ tự thêm: zorbit ⏬ mây mới hơn, quaxel khớp")
    txt = A.inner_text("#ktbox")
    ok(A.is_visible(".ktsum.bad") and "4 từ lệch" in txt and "4 từ đang chờ đồng bộ" in txt, "tóm tắt: ⚠️ 4 từ lệch · 4 từ đang chờ đồng bộ (%s)" % txt.split("\n")[0])
    ok(A.evaluate("JSON.stringify([SRS, MINE])") == before_loc and (rows(uid), rows(uid, "stvm")) == before_db, "chỉ kiểm tra: KHÔNG đổi gì trên máy lẫn trên mây")
    ok(A.is_visible("details[data-ktg='stvs-both'][open]") and not A.evaluate("document.querySelector(\"details[data-ktg='stvs-up']\").open"), "nhóm ⚠️ mở sẵn, nhóm ⏫ thu gọn")
    row = A.inner_text("details[data-ktg='stvs-both']")
    ok("Máy này:" in row and "Trên mây:" in row and "đã ôn 8 lần" in row and "đã ôn 12 lần" in row, "mỗi từ hiện bản trên máy và bản trên mây")
    ok(A.get_attribute("details[data-ktg='stvs-both'] .ktw", "href") == "#/w/" + ks[1].replace(" ", "%20"), "tên từ là link sang trang từ")
    ok(A.is_visible("[data-kt=fix]") and "7 từ" in A.inner_text("[data-kt=fix]"), "nút 🔧 Đồng bộ lại 7 từ (6 thẻ + 1 từ tự thêm; không tính thẻ đã xoá trên máy) (%s)" % A.inner_text("[data-kt=fix]"))
    # báo cáo
    with A.expect_download() as dl: A.click("[data-kt=dl]")
    rep = open(dl.value.path(), encoding="utf-8").read()
    ok(dl.value.suggested_filename.startswith("kiem-tra-so-") and EMAIL in rep and ks[1] in rep and "Cả hai cùng đổi" in rep and newk in rep, "⬇ Tải báo cáo: .txt có email, nhóm, từng từ")
    A.set_viewport_size({"width": 390, "height": 844}); A.wait_for_timeout(300)
    A.screenshot(path=SHOT + "/hep.png", full_page=True)
    ok(A.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), "màn hẹp 390px: không tràn ngang")
    A.evaluate("document.documentElement.classList.add('dark'); document.body.classList.add('dark')"); A.wait_for_timeout(200)
    A.screenshot(path=SHOT + "/toi.png", full_page=True)
    A.evaluate("document.documentElement.classList.remove('dark'); document.body.classList.remove('dark')")
    A.set_viewport_size({"width": 1200, "height": 900})

    # 2) 🔧 Đồng bộ lại (bỏ chặn)
    ca.block = False
    A.click("[data-kt=fix]")
    A.wait_for_function("KT && KT.res && !KT.run && !KT.fixing", timeout=40000); A.wait_for_timeout(500)
    A.screenshot(path=SHOT + "/sau_sua.png", full_page=True)
    ok(A.is_visible(".ktsum.good"), "sau 🔧: “✓ Sổ khớp với mây” (%s)" % A.inner_text(".ktsum"))
    R, M = rows(uid), rows(uid, "stvm")
    L = A.evaluate("ks => Object.fromEntries(ks.map(k => [k, SRS[k] || null]))", ks + [newk])
    ok(L[ks[0]]["r"] == 9 and R[ks[0]]["r"] == 9, "⏫ đã gửi: thẻ r 9 trên mây")
    ok(L[ks[1]]["r"] == 12 and R[ks[1]]["r"] == 12, "⚠️ cả hai cùng đổi: lấy thẻ ôn nhiều hơn (r 12) ở cả hai nơi")
    ok(L[ks[2]]["r"] == 15, "⏬ lấy bản mây (r 15)")
    ok(L[ks[3]]["r"] == 7 and R[ks[3]] and R[ks[3]]["r"] == 7, "⚠️ mây đã xoá: giữ bản máy (r 7), gửi lại lên mây")
    ok(L[ks[4]] and R.get(ks[4]) and R[ks[4]] == L[ks[4]], "⚠️ mất trên mây: gửi lại từ máy")
    ok(L[newk] and L[newk]["r"] == 3, "⚠️ máy thiếu: đã lấy về máy")
    ok(L[ks[5]] is None and ks[5] in R and R[ks[5]] is None, "ℹ️ xoá trên máy: đồng bộ gửi xoá lên mây")
    ok(A.evaluate("MINE.zorbit.s[0][2]") == "nghĩa sửa trên máy khác" and M["zorbit"]["s"][0][2] == "nghĩa sửa trên máy khác", "từ tự thêm: lấy bản mây mới hơn")
    ok(not A.errs, "không lỗi JS (%s)" % A.errs[:2])

    # 3) máy B: đăng nhập, mở thẳng #/kiemtra lúc tải trang
    cb, B = device(b); login(B, False)
    B.goto(STV + "#/kiemtra"); B.wait_for_function("KT && (KT.res || KT.err) && !KT.run", timeout=40000)
    ok(not B.evaluate("KT.err") and B.is_visible(".ktsum.good"), "máy B mở thẳng #/kiemtra lúc tải trang: chờ đồng bộ xong rồi so → khớp (%s)" % B.inner_text("#ktbox")[:80])
    ok("20 / 20 khớp" in B.inner_text(".ktst"), "máy B: 20 / 20 thẻ ôn khớp (19 cũ + 1 lấy về)")
    ok(not B.errs, "máy B không lỗi JS (%s)" % B.errs[:2])
    # ↻ Kiểm tra lại sau khi B ôn một thẻ (chưa tới A)
    B.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 20, n: 20}); saveSRS(); }", ks[6]); B.wait_for_timeout(4500)
    A.click("[data-kt=run]"); A.wait_for_function("KT && KT.res && !KT.run", timeout=30000)
    ok(A.evaluate("KT.res.stvs.g.down") == [ks[6]] and A.is_visible(".ktsum.mid"), "↻ Kiểm tra lại: máy B vừa ôn → A thấy ⏬ 1 thẻ chưa nhận (không phải lệch)")
    b.close()

print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT")
sys.exit(1 if errs else 0)
