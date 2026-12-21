"""Test 🩺 Kiểm tra sổ (#/kiemtra, stv_check.js — 17/12/2026, đợt 1: A1–A3; đợt 2: A4 phần AI / Anh – Anh / Từ liên quan / ảnh, A5 hộp thư, A6 lịch sử; đợt 3: B1, B2, C1–C3, C7, D1 dữ liệu trong máy, DeepSeek giả).
Một tài khoản, 2 máy (2 context), Supabase cục bộ (Postgres sbtest + PostgREST). Máy A chặn gửi dòng lên mây (route POST /rest/v1/docs → lỗi)
để tạo đủ các kiểu lệch, sửa thẳng bảng docs bằng SQL cho phía mây. Kiểm tra: chưa đăng nhập → nút đăng nhập; sổ khớp → “✓ Sổ khớp”;
mỗi nhóm (⚠️ cả hai cùng đổi / mây đã xoá / mất trên mây / máy thiếu · ⏫ chưa gửi · ⏬ chưa nhận · ℹ️ xoá chưa gửi) đếm đúng từ;
trang CHỈ ĐỌC (không đổi gì trên máy lẫn mây khi chỉ kiểm tra); 🔧 Đồng bộ lại → mọi thứ khớp, dữ liệu đúng (thẻ ôn nhiều hơn thắng, giữ bản
máy khi mây xoá / mất, lấy về khi máy thiếu); máy B cũng khớp; mở thẳng #/kiemtra lúc tải trang; tải báo cáo; menu; màn hẹp + chế độ tối."""
import json, os, re, sys, time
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
PDF11 = ["term", "process", "spread", "tile", "burn the midnight oil", "bit", "clutter", "admission", "(constant)+companion", "deflate/ˌdiːˈfleɪt/", "get by (+on/in/with sth)"]
def device(b, **kw):
    ctx = b.new_context(viewport=kw.pop("viewport", {"width": 1200, "height": 900}), accept_downloads=True, **kw)
    sb.setup(ctx); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0) localStorage.setItem('cloud:sbcfg', %s);" % json.dumps(SBCFG))
    # đợt 4 (21/12/2026): sổ PDF có sẵn 11 thẻ lỗi tách PDF (mục F, ⚠️) → Bỏ qua sẵn để các phép “Sổ khớp với mây” chỉ đo phần đồng bộ (đợt 4 test riêng ở _src/tests/t_check_dot4.py)
    ctx.add_init_script("try { const o = JSON.parse(localStorage.getItem('stv:ktok') || '{}'); %s.forEach(k => o['pdf:' + k] = 1); localStorage.setItem('stv:ktok', JSON.stringify(o)); } catch (e) {}" % json.dumps(PDF11))
    ctx.block = False
    ctx.route(sb.url + "/rest/v1/docs*", lambda r: r.abort() if (ctx.block and (r.request.method == "POST" or "or=" in r.request.url)) else r.fallback())   # chặn gửi + lần kéo tăng dần của đồng bộ nền; lần đọc toàn bộ của trang Kiểm tra vẫn qua
    ctx.route(sb.url + "/rest/v1/inbox*", lambda r: r.abort() if (ctx.block and r.request.method == "DELETE") else r.fallback())   # Sổ nhận rồi cũng không xoá được khỏi hộp thư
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
card = lambda r, d=21000: {"r": r, "i": max(1, r * 3), "e": 2.5, "l": 0, "d": d, "n": r}

with sync_playwright() as p:
    b = p.chromium.launch()
    # 0) chưa đăng nhập
    c0, Z = device(b); Z.goto(STV + "#/kiemtra"); Z.wait_for_selector("[data-kt=login]", timeout=15000)
    ok(Z.is_visible("[data-kt=login]") and "Chưa đăng nhập" in Z.inner_text("#ktbox"), "chưa đăng nhập: báo chưa đăng nhập + nút 🔐 Đăng nhập")
    c0.close()

    ca, A = device(b); login(A, True); uid = sb.uid(EMAIL)
    A.goto(STV); A.wait_for_timeout(1500)
    ks = A.evaluate("WORDS.filter(w => !w.mine).slice(0, 20).map(w => w.k)")
    A.evaluate("ks => { ks.forEach((k, i) => SRS[k] = {r: 2 + i % 3, i: 3, e: 2.5, l: 0, d: 21000, n: 2 + i % 3}); saveSRS(); }", ks)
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
    ok(A.is_visible(".ktsum.bad") and "4 mục lệch" in txt and "4 mục đang chờ đồng bộ" in txt, "tóm tắt: ⚠️ 4 mục lệch · 4 mục đang chờ đồng bộ (%s)" % txt.split("\n")[0])
    ok(A.evaluate("JSON.stringify([SRS, MINE])") == before_loc and (rows(uid), rows(uid, "stvm")) == before_db, "chỉ kiểm tra: KHÔNG đổi gì trên máy lẫn trên mây")
    ok(A.is_visible("details[data-ktg='stvs-both'][open]") and not A.evaluate("document.querySelector(\"details[data-ktg='stvs-up']\").open"), "nhóm ⚠️ mở sẵn, nhóm ⏫ thu gọn")
    row = A.inner_text("details[data-ktg='stvs-both']")
    ok("Máy này:" in row and "Trên mây:" in row and "đã ôn 8 lần" in row and "đã ôn 12 lần" in row, "mỗi từ hiện bản trên máy và bản trên mây")
    ok(A.get_attribute("details[data-ktg='stvs-both'] .ktw", "href") == "#/w/" + ks[1].replace(" ", "%20"), "tên từ là link sang trang từ")
    ok(A.is_visible("[data-kt=fix]") and "7 mục" in A.inner_text("[data-kt=fix]"), "nút 🔧 Đồng bộ lại 7 mục (6 thẻ + 1 từ tự thêm; không tính thẻ đã xoá trên máy) (%s)" % A.inner_text("[data-kt=fix]"))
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

    # ===== ĐỢT 2: A4 phần AI / Anh – Anh / Từ liên quan / ảnh · A5 hộp thư · A6 lịch sử =====
    ws = A.evaluate("WORDS.filter(w => !w.mine).slice(60, 72).map(w => w.k)")
    A.evaluate("""ws => { const t = Date.now();
      const ax = {w: ws[0], at: t, auto: 1, ai: {senses: [], examples: [{en: 'e', vi: 'v'}]}}; AUTO[ws[0]] = ax; IDB.batch('x', [[ws[0], ax]]); markX(ws[0]);
      const e1 = {h: 'x', d: [['G', 'def', 'B1']], at: t}; EN[ws[1]] = e1; IDB.batch('en', [[ws[1], e1]]); markMany('cloud:edirty', [ws[1]]);
      const r1 = {syn: [], ant: [], col: [], fam: [], at: t}; REL[ws[2]] = r1; IDB.batch('rel', [[ws[2], r1]]); markMany('cloud:rdirty', [ws[2]]); }""", ws)
    A.evaluate("""async () => { const b = await (await fetch('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==')).blob();
      await IDB.put('zorbit', b); MINE.zorbit.img = {src: 'own', idb: 1}; saveMine(); syncMine(); markI('zorbit'); }""")
    sync(A, 1500); sync(A, 800)
    cur = sb.db.cursor(); cur.execute("select coll, id from public.docs where user_id = %s and coll in ('stvx','stve','stvr','stvi')", (uid,)); have = set(cur.fetchall())
    ok({("stvx", ws[0]), ("stve", ws[1]), ("stvr", ws[2]), ("stvi", "zorbit")} <= have, "chuẩn bị đợt 2: phần AI, Anh – Anh, Từ liên quan, ảnh đã lên mây")
    G2 = check(A); I = A.evaluate("Object.fromEntries(Object.entries(KT.idb).map(([c, r]) => [c, r.g.ok.length]))")
    ok(I == {"stvx": 1, "stve": 1, "stvr": 1, "stvi": 1} and A.is_visible(".ktsum.good"), "sau khi lên mây: 4 nhóm đều khớp 1 / 1, sổ khớp (%s)" % I)
    ok("Phần AI" in A.inner_text(".ktst") and "Từ liên quan" in A.inner_text(".ktst") and "Ảnh của bạn" in A.inner_text(".ktst"), "ô số liệu có Phần AI, Anh – Anh, Từ liên quan, Ảnh")
    # tạo lệch
    ca.block = True
    A.evaluate("""ws => { const t = Date.now();
      const lx = {w: ws[3], at: t, auto: 1, ai: {senses: [], examples: [{en: 'e', vi: 'v'}]}}; AUTO[ws[3]] = lx; IDB.batch('x', [[ws[3], lx]]);      // lostq: máy có, không nằm trong hàng chờ
      const e2 = {h: 'y', d: [['G', 'def2', 'B2']], at: t}; EN[ws[4]] = e2; IDB.batch('en', [[ws[4], e2]]); markMany('cloud:edirty', [ws[4]]); }""", ws)   # up
    def old(q, args):   # sửa bảng docs mà giữ updated_at cũ (bỏ qua trigger) → như đã xảy ra trước lần kéo gần nhất
        sql("set session_replication_role = replica"); sql(q, args); sql("set session_replication_role = origin")
    old("update public.docs set del = true, v = null, updated_at = '2026-01-02' where user_id = %s and coll = 'stvr' and id = %s", (uid, ws[2]))   # gone
    old("insert into public.docs (user_id, coll, id, v, updated_at) values (%s, 'stvx', %s, %s, '2026-01-02')", (uid, ws[5], json.dumps({"w": ws[5], "at": 5, "auto": 1, "ai": {"senses": [], "examples": [{"en": "e", "vi": "v"}]}})))   # miss
    sql("insert into public.docs (user_id, coll, id, v) values (%s, 'stve', %s, %s)", (uid, ws[6], json.dumps({"h": "z", "d": [["G", "d3", "C1"]], "at": int(time.time() * 1000)})))   # down
    A.evaluate("() => { MINE.quaxel.img = {src: 'own', idb: 1}; saveMine(); syncMine(); }")   # imglost: ghi là ảnh của bạn mà không có ảnh ở đâu
    told = int(time.time() * 1000) - 3600000
    sql("insert into public.inbox (user_id, id, data, created_at) values (%s, 'ib1', %s, now() - interval '1 hour')", (uid, json.dumps({"w": "plinth", "act": "add", "t": told, "url": "https://vd.example.com/bai"})))
    hk = ks[7]; hn = A.evaluate("k => SRS[k].n", hk)
    sql("insert into public.docs_history (user_id, coll, id, day, v, del, ver_at) values (%s, 'stvs', %s, current_date - 2, %s, false, now() - interval '2 days')", (uid, hk, json.dumps(card(30))))   # giảm số lần ôn 30 → hn
    gk = A.evaluate("WORDS.filter(w => !w.mine)[80].k")
    sql("insert into public.docs_history (user_id, coll, id, day, v, del, ver_at) values (%s, 'stvs', %s, current_date - 3, %s, false, now() - interval '3 days')", (uid, gk, json.dumps(card(6))))   # thẻ đã xoá
    sql("insert into public.docs_history (user_id, coll, id, day, v, del, ver_at) values (%s, 'stvm', 'blorpex', current_date - 1, %s, false, now() - interval '1 day')", (uid, json.dumps({"w": "blorpex", "at": 1, "up": 1, "s": [["n", "", "từ đã xoá"]]})))
    A.wait_for_timeout(3500)
    G2 = check(A); X = A.evaluate("Object.fromEntries(Object.entries(KT.idb).map(([c, r]) => [c, Object.fromEntries(Object.entries(r.g).filter(([k, v]) => v.length))]))")
    ok(X["stvx"].get("lostq") == [ws[3]], "A4 ⚠️ phần AI máy có, mây chưa có, không trong hàng chờ (%s)" % X["stvx"])
    ok(X["stvx"].get("miss") == [ws[5]], "A4 ⚠️ phần AI máy này thiếu (mục cũ trên mây)")
    ok(X["stve"].get("up") == [ws[4]] and X["stve"].get("down") == [ws[6]], "A4 ⏫ Anh – Anh chờ gửi · ⏬ Anh – Anh mây mới hơn chưa kéo (%s)" % X["stve"])
    ok(X["stvr"].get("gone") == [ws[2]], "A4 ⚠️ Từ liên quan: mây đã xoá từ trước, máy vẫn còn (%s)" % X["stvr"])
    ok(X["stvi"].get("imglost") == ["quaxel"] and X["stvi"].get("ok") == ["zorbit"], "A4 ⚠️ ảnh mất cả máy lẫn mây · ảnh zorbit khớp (%s)" % X["stvi"])
    IB = A.evaluate("KT.inbox.map(x => x.w)")
    ok(IB == ["plinth"] and A.is_visible("details[data-ktg=inbox].warn[open]") and "vd.example.com" in A.inner_text("details[data-ktg=inbox]"), "A5 ⚠️ hộp thư: mục gửi 1 giờ trước Sổ chưa nhận (từ, nguồn)")
    D = A.evaluate("KT.hist.dec.map(x => [x.id, x.from, x.to])"); GN = sorted(A.evaluate("KT.hist.gone.map(x => x.coll + ':' + x.id)"))
    ok(D == [[hk, 30, hn]], "A6 ⚠️ thẻ giảm số lần ôn: 30 → %d (%s)" % (hn, D))
    ok("stvs:" + gk in GN and "stvm:blorpex" in GN and "stvs:" + ks[5] in GN, "A6 ℹ️ đã xoá trong 30 ngày: thẻ xoá (cả thẻ đã xoá ở phần 1) + từ tự thêm xoá (%s)" % GN)
    ok(A.is_visible("details[data-ktg=hist-dec][open]") and not A.evaluate("document.querySelector('details[data-ktg=hist-gone]').open"), "nhóm thẻ giảm lượt mở sẵn, nhóm đã xoá thu gọn")
    tx2 = A.inner_text("#ktbox")
    ok("30 lần ôn" in tx2 or "30</b> lần ôn" in A.inner_html("#ktbox"), "dòng thẻ giảm hiện số lần ôn cũ → mới")
    ok(A.is_visible(".ktsum.bad") and not A.errs, "tóm tắt đỏ, không lỗi JS (%s)" % A.errs[:2])
    with A.expect_download() as dl: A.click("[data-kt=dl]")
    rep = open(dl.value.path(), encoding="utf-8").read()
    ok("[Phần AI]" in rep and ws[3] in rep and "[Hộp thư extension] 1" in rep and "plinth" in rep and "30 lần" in rep and "blorpex" in rep, "báo cáo có A4, A5, A6")
    A.set_viewport_size({"width": 390, "height": 844}); A.wait_for_timeout(300)
    A.screenshot(path=SHOT + "/dot2_hep.png", full_page=True)
    ok(A.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), "đợt 2 · màn hẹp 390px: không tràn ngang")
    A.set_viewport_size({"width": 1200, "height": 900})
    # 🔧 sửa
    ca.block = False
    A.click("[data-kt=fix]"); A.wait_for_function("KT && KT.res && !KT.run && !KT.fixing", timeout=60000); A.wait_for_timeout(500)
    cur = sb.db.cursor(); cur.execute("select coll, id, del from public.docs where user_id = %s and coll in ('stvx','stve','stvr')", (uid,)); dd = {(c, i): d for c, i, d in cur.fetchall()}
    ok(dd.get(("stvx", ws[3])) is False, "sau 🔧: phần AI máy có đã lên mây")
    ok(dd.get(("stve", ws[4])) is False, "sau 🔧: Anh – Anh trong hàng chờ đã gửi")
    ok(dd.get(("stvr", ws[2])) is False, "sau 🔧: Từ liên quan mây đã xoá → gửi lại bản trên máy")
    ok(A.evaluate("ws => [!!AUTO[ws[5]], !!EN[ws[6]]]", ws) == [True, True], "sau 🔧: phần AI máy thiếu + Anh – Anh mới đã kéo về")
    ok(A.evaluate("!!MINE.plinth") and not A.evaluate("KT.inbox.length"), "sau 🔧: Sổ nhận từ trong hộp thư, hộp thư trống")
    X2 = A.evaluate("Object.fromEntries(Object.entries(KT.idb).map(([c, r]) => [c, Object.fromEntries(Object.entries(r.g).filter(([k, v]) => v.length && k !== 'ok'))]))")
    ok(X2 == {"stvx": {}, "stve": {}, "stvr": {}, "stvi": {"imglost": ["quaxel"]}}, "kiểm tra lại: A4 chỉ còn ảnh mất (không tự sửa được) (%s)" % X2)
    ok(A.evaluate("KT.hist.dec.length") == 1, "thẻ giảm lượt vẫn còn (🔧 không tự đổi tiến độ)")
    # A6: ↩ lấy lại + bỏ qua
    A.click("details[data-ktg=hist-dec] [data-kth=r]"); A.wait_for_timeout(4000)
    ok(A.evaluate("k => SRS[k].n", hk) == 30 and rows(uid)[hk]["n"] == 30, "↩ Lấy lại bản cũ: thẻ về 30 lần ôn, đã lên mây")
    A.click("details[data-ktg=hist-gone] summary")
    n0 = A.evaluate("KT.hist.gone.length")
    A.click("details[data-ktg=hist-gone] [data-kth=i][data-id='blorpex']"); A.wait_for_timeout(300)
    ok(A.evaluate("KT.hist.gone.length") == n0 - 1 and A.evaluate("JSON.parse(localStorage.getItem('stv:ktok'))['d:stvm:blorpex']") == 1, "Bỏ qua: ẩn khỏi danh sách, nhớ ở stv:ktok")
    A.click("[data-kt=run]"); A.wait_for_function("KT && KT.res && !KT.run", timeout=30000)
    ok(not A.evaluate("KT.hist.dec.length") and "stvm:blorpex" not in A.evaluate("KT.hist.gone.map(x => x.coll + ':' + x.id)"), "↻ Kiểm tra lại: hết thẻ giảm lượt, mục đã bỏ qua không hiện lại")
    A.click("details[data-ktg=hist-gone] summary")
    A.click("details[data-ktg=hist-gone] [data-kth=r][data-id='%s']" % gk); A.wait_for_timeout(4000)
    ok(A.evaluate("k => SRS[k] && SRS[k].n", gk) == 6 and rows(uid).get(gk, {}) and rows(uid)[gk]["n"] == 6, "↩ Lấy lại thẻ đã xoá: thẻ quay lại sổ và lên mây")
    ok(not A.errs, "đợt 2 không lỗi JS (%s)" % A.errs[:2])
    # ===== ĐỢT 3: dữ liệu trong máy (B1, B2, C1–C3, C7, D1) =====
    DSC = []
    def ds(route):
        h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "content-type": "application/json"}
        if route.request.method == "OPTIONS": return route.fulfill(status=204, headers=h)
        if route.request.url.endswith("/models"): return route.fulfill(status=200, headers=h, body=json.dumps({"data": [{"id": "deepseek-flash"}]}))
        txt = json.loads(route.request.post_data)["messages"][-1]["content"]
        rows = re.findall(r"^\d+\. (.+?) — (.*)$", txt, re.M)
        if rows:   # enrPrompt (Bổ sung AI hàng loạt)
            DSC.append(["enr"] + [w for w, _ in rows])
            body = {"items": [{"word": w, "senses": [], "examples": [{"en": "A fresh example with " + w + ".", "vi": "Ví dụ mới."}], "emoji": "✨", "lemma": w} for w, _ in rows]}
        else:   # aiPrompt (một từ)
            w = re.search(r'Phân tích từ / cụm từ tiếng Anh: "([^"]+)"', txt).group(1); DSC.append(["one", w])
            body = {"word": w, "lemma": w, "found": True, "senses": [{"pos": "v", "ipa": "/" + w + "-goc/", "vi": "nghĩa gốc của " + w, "ex": "They " + w + " it.", "ex_vi": "Họ làm vậy."}],
                    "examples": [{"en": "We " + w + " daily.", "vi": "Chúng tôi làm hằng ngày."}], "emoji": "🔧"}
        route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": json.dumps(body)}}]}))
    ca.route("https://api.deepseek.com/**", ds)
    aw = A.evaluate("WORDS.filter(w => !w.mine)[95].k")
    A.evaluate("""([ks, aw]) => { const t = Date.now();
      SRS[ks[8]] = {r: 2, i: -3, e: 9, l: 1, d: null, n: 1};          // B2: hạn ôn trống, khoảng ôn âm, độ dễ 9, n < r + l
      SRS[ks[9]] = Object.assign({}, SRS[ks[9]], {h: 6});              // B2: bậc giờ thiếu mốc giờ
      SRS['zzorphanword'] = {r: 1, i: 1, e: 2.5, l: 0, d: 21000, n: 1}; // B1
      MINE['zoomify'] = {w: 'zoomify', at: t, up: t, s: [['v', '/zoomifying-ing/', 'đang phóng to']], lemma: 'zoomify', ctx: 'They were zoomifying the map.', tags: [], t: [],
        ai: {word: 'zoomifying', lemma: 'zoomify', found: true, senses: [{pos: 'v', ipa: '/zoomifying-ing/', vi: 'đang phóng to', ex: 'zoomifying it'}], examples: [{en: 'zoomifying now', vi: 'x'}], memo: {v: 2, hook: 'mẹo cũ'}}};   // C1
      MINE['frobnic'] = {w: 'frobnic', at: t, up: t, s: [['n', '', 'đồ vật']], tags: [], t: [], ai: {word: 'frobnic', found: true, senses: [{pos: 'n', vi: 'đồ vật'}], examples: []}};   // C2 từ tự thêm
      MINE['blankword'] = {w: 'blankword', at: t, up: t, s: [], ai: null, tags: [], t: []};   // C3
      MINE['zap up'] = {w: 'zap up', at: t, up: t, s: [['phrv', '', 'làm nhanh']], tags: [], t: []};
      MINE['zap up (sth)'] = {w: 'zap up (sth)', at: t, up: t, s: [['phrv', '', 'làm nhanh cái gì']], tags: [], t: []};     // D1 cùng từ
      MINE['splendour'] = {w: 'splendour', at: t, up: t, s: [['n', '', 'sự lộng lẫy']], tags: [], t: []};
      MINE['splendor'] = {w: 'splendor', at: t, up: t, s: [['n', '', 'sự lộng lẫy (Mỹ)']], tags: [], t: []};          // D1 chính tả
      MINE['zing somebody off'] = {w: 'zing somebody off', at: t, up: t, s: [['phrv', '', 'đuổi ai đi']], tags: [], t: []};
      MINE['zing something off'] = {w: 'zing something off', at: t, up: t, s: [['phrv', '', 'tắt cái gì']], tags: [], t: []};   // KHÔNG trùng (người ≠ vật)
      MINE['zorbited'] = {w: 'zorbited', at: t, up: t, s: [['v', '', 'đã thử']], lemma: 'zorbit', tags: [], t: []};    // D1 dạng chia
      saveSRS(); saveMine(); syncMine();
      AUTO[aw] = {w: KEY[aw].w, at: t, auto: 1, ai: {examples: [], senses: []}}; KEY[aw].x = AUTO[aw]; }""", [ks, aw])   # C2 phần AI tự bổ sung
    A.evaluate("async () => { await IDB.del('zorbit'); markI('zorbit'); }")   # C7: mất file ảnh trên máy + đang trong hàng chờ gửi
    A.wait_for_timeout(500); sync(A, 1500)
    cur = sb.db.cursor(); cur.execute("select del from public.docs where user_id = %s and coll = 'stvi' and id = 'zorbit'", (uid,)); zr = cur.fetchone()
    ok(zr is not None and zr[0] is False, "C7: ảnh mất file mà nằm trong hàng chờ → KHÔNG gửi lệnh xoá, ảnh trên mây còn nguyên")
    ok(A.evaluate("async () => !!(await IDB.get('zorbit'))"), "C7: lần đồng bộ sau tự kéo lại ảnh về máy (trước đây lần gửi đã xoá ảnh trên mây)")
    A.evaluate("async () => { await IDB.del('zorbit'); }")
    check(A); DD = A.evaluate("KT.data")
    bad = {x["k"]: x["why"] for x in DD["bad"]}
    ok(set(bad) == {ks[8], ks[9]}, "B2: đúng 2 thẻ số liệu sai (%s)" % list(bad))
    ok(set(bad.get(ks[8], [])) == {"hạn ôn trống / sai", "khoảng ôn âm / sai", "độ dễ ngoài 1,3–6", "số lần ôn nhỏ hơn nhớ + quên"} and bad.get(ks[9]) == ["bậc giờ thiếu mốc giờ"], "B2: nêu đúng từng lý do (%s)" % bad)
    ok(DD["orph"] == ["zzorphanword"], "B1: thẻ mồ côi (%s)" % DD["orph"])
    ok(DD["lf"] == ["zoomify"], "C1: thẻ lệch dạng zoomify ← zoomifying (%s)" % DD["lf"])
    ok(sorted((x["k"], x["src"]) for x in DD["aib"]) == sorted([("frobnic", "mine"), (aw, "auto")]), "C2: phần AI hỏng — 1 từ tự thêm + 1 phần AI tự bổ sung (%s)" % DD["aib"])
    ok(sorted(DD["nom"]) == ["blankword", "plinth"], "C3: từ tự thêm chưa có nghĩa — blankword + plinth (nhận từ hộp thư khi chưa có phần AI) (%s)" % DD["nom"])
    dps = {(x["a"], x["b"]) for x in DD["dup"]}
    ok({("zap up", "zap up (sth)"), ("splendor", "splendour"), ("zorbit", "zorbited")} <= dps, "D1: thẻ trùng — cùng từ, chính tả Anh – Mỹ, dạng chia (%s)" % sorted(dps))
    ok(not [p for p in dps if p[0] in ks or p[1] in ks], "D1: không bắt nhầm các thẻ ôn thường của test")
    ok(("zing somebody off", "zing something off") not in dps and ("put somebody down", "put something down") not in dps, "D1: cụm khác nhau ở “ai / cái gì” không tính là trùng")
    X3 = A.evaluate("KT.idb.stvi.g")
    ok(X3["miss"] + X3["down"] == ["zorbit"] and X3["up"] == [] and X3["ok"] == [], "C7: ảnh mất file → máy thiếu / chưa kéo về (không tính là khớp hay chờ gửi) (%s)" % {k: v for k, v in X3.items() if v})
    ok(A.is_visible("details[data-ktg=d-bad][open]") and A.is_visible("details[data-ktg=d-lf]") and not A.evaluate("document.querySelector('details[data-ktg=d-dup]').open"), "nhóm ⚠️ đợt 3 mở sẵn, nhóm ℹ️ (B1, D1) thu gọn")
    ok("Cần API key" in A.inner_text("details[data-ktg=d-lf]"), "chưa có API key: nút C1 / C2 kèm nhắc cài key")
    with A.expect_download() as dl: A.click("[data-kt=dl]")
    rep = open(dl.value.path(), encoding="utf-8").read()
    ok("[Dữ liệu trong máy] B2 2 · C1 1 · C2 2 · C3 2 · B1 1" in rep and "zoomify ← zoomifying" in rep and "splendor ⇄ splendour" in rep, "báo cáo có phần dữ liệu trong máy")
    # Bỏ qua B1
    A.click("details[data-ktg=d-orph] summary"); A.click("details[data-ktg=d-orph] [data-kti=o]"); A.wait_for_timeout(300)
    ok(not A.evaluate("KT.data.orph.length") and A.evaluate("JSON.parse(localStorage.getItem('stv:ktok'))['o:zzorphanword']") == 1 and A.evaluate("!!SRS.zzorphanword"), "B1 Bỏ qua: ẩn, nhớ ở stv:ktok, KHÔNG xoá thẻ")
    A.click("details[data-ktg=d-dup] summary"); A.click("details[data-ktg=d-dup] [data-kti=dup][data-id='zap up|zap up (sth)']"); A.wait_for_timeout(300)
    ok(("zap up", "zap up (sth)") not in {(x["a"], x["b"]) for x in A.evaluate("KT.data.dup")}, "D1 Bỏ qua: cặp đó không hiện nữa")
    # B2 chuẩn hoá
    A.click("[data-ktd=bad]"); A.wait_for_function("!KT.dfix", timeout=15000)
    c8, c9 = A.evaluate("ks => [SRS[ks[8]], SRS[ks[9]]]", ks)
    ok(isinstance(c8["d"], int) and c8["i"] == 0 and c8["e"] == 6 and c8["n"] == 3 and c8["r"] == 2 and "h" not in c9, "B2 Chuẩn hoá: hạn ôn = hôm nay, khoảng 0, độ dễ 6, số lần ôn = nhớ + quên, bỏ bậc giờ lỗi (%s)" % c8)
    ok(not A.evaluate("KT.data.bad.length"), "B2: hết thẻ sai sau khi chuẩn hoá")
    # C1 + C2 bằng AI (DeepSeek giả)
    A.evaluate("() => { localStorage.setItem('aikey:provider','deepseek'); localStorage.setItem('aikey:deepseek','sk-T'); localStorage.setItem('aikey:dsmodels','[\"deepseek-flash\"]'); }")
    A.click("[data-ktd=lf]"); A.wait_for_function("!KT.dfix", timeout=20000)
    z = A.evaluate("MINE.zoomify")
    ok(z["ai"]["word"] == "zoomify" and z["ai"].get("lf") and z["s"][0][1] == "/zoomify-goc/" and z["ai"]["memo"]["hook"] == "mẹo cũ", "C1: AI viết lại theo dạng gốc (IPA gốc, giữ mẹo nhớ) (%s)" % z["s"])
    A.click("[data-ktd=aib]"); A.wait_for_function("!KT.dfix", timeout=20000)
    f = A.evaluate("MINE.frobnic.ai"); au = A.evaluate("k => AUTO[k].ai", aw)
    ok(f["examples"] and f["senses"][0]["vi"] == "nghĩa gốc của frobnic", "C2: từ tự thêm có lại nghĩa + ví dụ")
    ok(au["examples"] and "fresh example" in au["examples"][0]["en"] and A.evaluate("k => KEY[k].x === AUTO[k]", aw), "C2: phần AI tự bổ sung viết lại bằng Bổ sung AI")
    ok(["one", "zoomify"] in DSC and ["one", "frobnic"] in DSC and any(c[0] == "enr" and aw in [x.lower() for x in c[1:]] for c in DSC), "gọi AI đúng từng từ cần sửa (%s)" % DSC)
    D3 = A.evaluate("KT.data")
    ok(not D3["lf"] and not D3["aib"] and sorted(D3["nom"]) == ["blankword", "plinth"], "sau sửa: chỉ còn C3 (cần bạn tự mở trang sửa)")
    ok(A.is_visible("details[data-ktg=d-nom] a.btn[href='#/add/blankword/edit']"), "C3: nút ✏️ Mở trang sửa đúng từ")
    # C7 sửa: kéo lại ảnh từ mây
    A.click("[data-kt=fix]"); A.wait_for_function("KT && KT.res && !KT.run && !KT.fixing", timeout=60000)
    ok(A.evaluate("async () => !!(await IDB.get('zorbit'))") and A.evaluate("KT.idb.stvi.g.miss.length") == 0, "C7 🔧: ảnh kéo lại từ mây về máy")
    A.set_viewport_size({"width": 390, "height": 844}); A.wait_for_timeout(300)
    A.screenshot(path=SHOT + "/dot3_hep.png", full_page=True)
    ok(A.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), "đợt 3 · màn hẹp 390px: không tràn ngang")
    A.set_viewport_size({"width": 1200, "height": 900})
    ok(not A.errs, "đợt 3 không lỗi JS (%s)" % A.errs[:2])
    # 3) máy B: đăng nhập, mở thẳng #/kiemtra lúc tải trang
    nA = A.evaluate("Object.keys(SRS).length")
    cb, B = device(b); login(B, False)
    B.goto(STV + "#/kiemtra"); B.wait_for_function("KT && (KT.res || KT.err) && !KT.run", timeout=40000)
    ok(not B.evaluate("KT.err") and all(not v for k, v in B.evaluate("KT.res.stvs.g").items() if k != "ok"), "máy B mở thẳng #/kiemtra lúc tải trang: chờ đồng bộ xong rồi so → thẻ ôn khớp hết (%s)" % B.inner_text("#ktbox")[:80])
    ok(("%d / %d khớp" % (nA, nA)) in B.inner_text(".ktst"), "máy B: %d / %d thẻ ôn khớp (%s)" % (nA, nA, B.inner_text(".ktst")[:60]))
    ok(not B.errs, "máy B không lỗi JS (%s)" % B.errs[:2])
    # ↻ Kiểm tra lại sau khi B ôn một thẻ (chưa tới A)
    B.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 20, n: 20}); saveSRS(); }", ks[6]); B.wait_for_timeout(4500)
    A.click("[data-kt=run]"); A.wait_for_function("KT && KT.res && !KT.run", timeout=30000)
    ok(A.evaluate("KT.res.stvs.g.down") == [ks[6]], "↻ Kiểm tra lại: máy B vừa ôn → A thấy ⏬ 1 thẻ chưa nhận (không phải lệch)")
    b.close()

print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT")
sys.exit(1 if errs else 0)
