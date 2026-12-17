"""Test ☁️ thẻ ôn + từ tự thêm mỗi từ một dòng (12/12/2026 Giai đoạn 2; 17/12/2026 GIAI ĐOẠN 3: chỉ còn từng dòng, khối kv không đồng bộ nữa —
khối kv do bản trang cũ ghi lại được gộp một lần, trang tổng chỉ kéo dòng). Hai máy (2 context) cùng một tài khoản,
Supabase cục bộ (Postgres sbtest + PostgREST có schema.sql mới, có docs_history). Kiểm tra: lần đầu đẩy đủ dòng stvs + khối kv cũ vẫn ghi,
chấm một thẻ chỉ gửi một dòng, máy kia nhận, hai máy sửa hai thẻ khác nhau / cùng một thẻ, xoá một thẻ, 🛡️ máy bị xoá sạch thẻ → không gửi
(băng đỏ) + “Lấy lại từ mây”, bản trên mây bị thiếu → gộp (băng vàng), 🕘 Lịch sử thẻ + khôi phục + hoàn tác, từ tự thêm (stvm), lỗi máy chủ giữa chừng."""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sbmock import SB, KEY
from playwright.sync_api import sync_playwright

ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html"
EMAIL = "rows%d@test.vn" % int(time.time())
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
def rows(uid, coll="stvs"):   # {id: (v | None nếu đã xoá)}
    cur = sb.db.cursor(); cur.execute("select id, v, del from public.docs where user_id = %s and coll = %s", (uid, coll))
    return {i: (None if d else json.loads(v)) for i, v, d in cur.fetchall()}
def kvsrs(uid): return json.loads(sb.kv(uid)["stv:srs"]["v"])
def live(uid, coll="stvs"): return sum(1 for v in rows(uid, coll).values() if v)
card = lambda r, d=99999: {"r": r, "i": max(1, r * 3), "e": 2.5, "l": 0, "d": d, "n": r}

with sync_playwright() as p:
    b = p.chromium.launch()
    ca, A = device(b); login(A, True); uid = sb.uid(EMAIL)
    A.goto(STV); A.wait_for_timeout(1500)
    ks = A.evaluate("WORDS.filter(w => !w.mine).slice(0, 30).map(w => w.k)")
    A.evaluate("ks => { ks.forEach((k, i) => SRS[k] = {r: 1 + i % 4, i: 3, e: 2.5, l: 0, d: 99999, n: 1 + i % 4}); saveSRS(); }", ks)
    sync(A)
    R = rows(uid)
    ok(len(R) == 30 and all(R[k] == A.evaluate("k => SRS[k]", k) for k in ks[:5]), "lần đầu: đẩy đủ 30 dòng stvs, đúng từng thẻ (%d dòng)" % len(R))
    ok("stv:srs" not in sb.kv(uid) and "stv:mine" not in sb.kv(uid), "Giai đoạn 3: KHÔNG ghi khối kv stv:srs / stv:mine nữa")
    ok(A.evaluate("GTHCloud.pending()") == 0, "không còn gì chờ gửi")
    # Sổ ghi thẻ → tự hẹn lưu (không bấm gì), gửi đúng dòng đó
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 4, n: 4}); saveSRS(); }", ks[10]); A.wait_for_timeout(5000)
    ok(rows(uid)[ks[10]]["r"] == 4 and A.evaluate("GTHCloud.pending()") == 0, "chấm thẻ trên Sổ: tự lưu lên mây sau vài giây (không cần bấm lưu)")
    # chấm một thẻ → chỉ một dòng
    A.posts.clear()
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 9, n: 9}); saveSRS(); }", ks[0]); A.evaluate("GTHCloud.save()"); A.wait_for_timeout(2500)
    sp = [x for x in A.posts if '"coll":"stvs"' in x or '"coll": "stvs"' in x]
    ok(len(sp) == 1 and len(json.loads(sp[0])) == 1 and rows(uid)[ks[0]]["r"] == 9, "chấm một thẻ: chỉ gửi 1 dòng stvs (%s lần gửi)" % len(sp))
    # máy B
    cb, B = device(b); login(B, False); B.goto(STV); B.wait_for_timeout(2500); sync(B)
    ok(B.evaluate("Object.keys(SRS).length") == 30 and B.evaluate("k => SRS[k].r", ks[0]) == 9, "máy B: có đủ 30 thẻ, thẻ vừa chấm r = 9")
    ok(len(B.evaluate("JSON.parse(localStorage.getItem('cloud:pullh:stvs'))")) == 30, "máy B: đã kéo bản từng dòng (30 dòng)")
    # máy B chỉ nhận (không sửa gì) → không gửi gì lên (không có khối kv)
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 10, n: 10}); saveSRS(); }", ks[0]); sync(A)
    B.posts.clear(); sync(B); B.wait_for_timeout(3500)
    ok(B.evaluate("k => SRS[k].r", ks[0]) == 10 and "stv:srs" not in sb.kv(uid) and not [x for x in B.posts if "stvs" in x], "máy B nhận lượt ôn mới qua từng dòng, không gửi lại gì")
    ok(A.evaluate("localStorage.getItem('stv:srs')") == B.evaluate("localStorage.getItem('stv:srs')"), "hai máy cùng nội dung → cùng một chuỗi (thứ tự khoá cố định)")
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 9, n: 9}); saveSRS(); }", ks[0]); sync(A); sync(B)
    # hai máy sửa hai thẻ khác nhau
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 5, n: 5}); saveSRS(); }", ks[1])
    B.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 6, n: 6}); saveSRS(); }", ks[2])
    sync(A); sync(B); sync(A)
    ok(A.evaluate("ks => [SRS[ks[1]].r, SRS[ks[2]].r]", ks) == [5, 6] and B.evaluate("ks => [SRS[ks[1]].r, SRS[ks[2]].r]", ks) == [5, 6], "hai máy sửa hai thẻ khác nhau: cả hai máy có cả hai lượt")
    # cùng một thẻ
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 7, n: 7}); saveSRS(); }", ks[3])
    B.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 3, n: 3}); saveSRS(); }", ks[3])
    sync(B); sync(A); sync(B)
    ok(A.evaluate("k => SRS[k].r", ks[3]) == 7 and B.evaluate("k => SRS[k].r", ks[3]) == 7 and rows(uid)[ks[3]]["r"] == 7, "cùng một thẻ: thẻ ôn nhiều lần hơn thắng trên cả hai máy và trên mây")
    # Giai đoạn 3: máy B (đang mở bản cũ) ôn cùng thẻ SAU khi máy A đã gửi, chỉ để tự lưu (không bấm đồng bộ) → B kéo + gộp trước khi gửi, không ghi đè lượt của A
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 20, n: 20}); saveSRS(); }", ks[12]); A.wait_for_timeout(5000)
    B.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 12, n: 12}); saveSRS(); }", ks[12]); B.wait_for_timeout(5000)
    ok(rows(uid)[ks[12]]["r"] == 20 and B.evaluate("k => SRS[k].r", ks[12]) == 20, "máy B tự lưu khi đang giữ bản cũ của cùng thẻ: kéo + gộp trước, trên mây vẫn giữ lượt ôn của máy A (r = %s)" % rows(uid)[ks[12]]["r"])
    # xoá một thẻ
    A.evaluate("k => { delete SRS[k]; saveSRS(); }", ks[29]); sync(A); sync(B)
    ok(rows(uid)[ks[29]] is None and B.evaluate("k => !(k in SRS)", ks[29]), "xoá một thẻ: dòng đánh dấu xoá, máy B cũng bỏ")
    # 🕘 lịch sử
    hist0 = sb.db.cursor(); hist0.execute("select count(*) from public.docs_history where user_id = %s and id = %s", (uid, ks[0])); nh = hist0.fetchone()[0]
    ok(nh == 1, "docs_history giữ bản cũ của thẻ vừa chấm (%d bản)" % nh)
    A.goto(STV + "#/w/" + ks[0]); A.wait_for_timeout(800)
    A.click("[data-shist]"); A.wait_for_selector("#shist [data-shr]", timeout=8000)
    t = A.inner_text("#shist")
    ok("Hiện tại" in t and "đã ôn 9 lần" in t and "đã ôn 1 lần" in t, "🕘 Lịch sử thẻ: hiện bản hiện tại + bản cũ")
    A.click("#shist [data-shr='0']"); A.wait_for_timeout(300)
    ok(A.evaluate("k => SRS[k].r", ks[0]) == 1, "khôi phục: thẻ về bản cũ (r = 1)")
    A.click("#shist [data-shr=undo]"); A.wait_for_timeout(300)
    ok(A.evaluate("k => SRS[k].r", ks[0]) == 9, "↶ hoàn tác lần khôi phục: về r = 9")
    A.click("#shist [data-shr='0']"); A.wait_for_timeout(300); A.keyboard.press("Escape"); sync(A)
    ok(rows(uid)[ks[0]]["r"] == 1, "khôi phục xong gửi lên mây như một lần sửa")
    # từ tự thêm (stvm)
    A.evaluate("() => { MINE['zzrowtest'] = {w: 'zzrowtest', at: Date.now(), up: Date.now(), s: [['n', '', 'thử đồng bộ']], tags: []}; saveMine(); syncMine(); }")
    sync(A); sync(B)
    ok(rows(uid, "stvm").get("zzrowtest", {}).get("w") == "zzrowtest" and B.evaluate("() => !!MINE.zzrowtest"), "từ tự thêm: một dòng stvm, máy B nhận")
    # lỗi máy chủ giữa chừng → lần sau gửi đủ
    flag = {"n": 0}
    def fail_once(route):
        if route.request.method == "POST" and "stvs" in (route.request.post_data or "") and flag["n"] == 0:
            flag["n"] = 1; return route.fulfill(status=503, body='{"message":"down"}')
        return route.fallback()
    A.route("**/rest/v1/docs**", fail_once)
    A.evaluate("ks => { ks.slice(4, 8).forEach(k => SRS[k] = Object.assign({}, SRS[k], {r: 8, n: 8})); saveSRS(); }", ks)
    A.evaluate("GTHCloud.sync('t').catch(() => {})"); A.wait_for_timeout(1500)
    ok(flag["n"] == 1 and A.evaluate("GTHCloud.pending()") > 0, "máy chủ lỗi: vẫn còn mục chờ gửi")
    sync(A)
    ok(all(rows(uid)[k]["r"] == 8 for k in ks[4:8]) and A.evaluate("GTHCloud.pending()") == 0, "lần sau: gửi đủ 4 thẻ, hết chờ gửi")
    A.unroute("**/rest/v1/docs**", fail_once)
    # 🛡️ máy A bị xoá sạch thẻ
    A.goto(STV); A.wait_for_timeout(1500)
    A.evaluate("() => { SRS = {}; saveSRS(); }"); A.evaluate("GTHCloud.save()"); A.wait_for_timeout(3500)
    ok(A.locator("#cloudGuard .cg.out").count() == 1 and "Đã tạm dừng" in A.inner_text("#cloudGuard"), "xoá sạch thẻ: hiện băng đỏ “Đã tạm dừng lưu”")
    ok(live(uid) == 29, "trên mây vẫn đủ 29 thẻ (từng dòng), không gửi xoá")
    A.click("#cloudGuard [data-cg=pull]"); A.wait_for_timeout(3500); A.wait_for_load_state()
    A.wait_for_timeout(1500)
    ok(A.evaluate("Object.keys(SRS).length") == 29 and A.locator("#cloudGuard .cg").count() == 0, "↩ Lấy lại từ mây: máy A có lại 29 thẻ, hết băng đỏ")
    # Giai đoạn 3: một máy còn bản trang CŨ ghi lại khối kv stv:srs (chỉ 2 thẻ: một thẻ ôn thêm, một thẻ mới) → máy B gộp MỘT lần, gửi lên từng dòng, không mất gì
    cur = sb.db.cursor(); cur.execute("insert into public.kv (user_id, k, v, h) values (%s, 'stv:srs', %s, 'x')", (uid, json.dumps({ks[1]: card(50), "zzlegacy": card(2)})))
    B.goto(STV); B.wait_for_timeout(3500); sync(B)
    ok(B.evaluate("Object.keys(SRS).length") == 30 and B.evaluate("k => SRS[k].r", ks[1]) == 50 and B.evaluate("!!SRS.zzlegacy") and B.locator("#cloudGuard .cg").count() == 0,
       "khối kv do bản trang cũ ghi lại: máy B gộp vào (29 → 30 thẻ, thẻ ôn thêm giữ r = 50), không băng cảnh báo")
    ok(live(uid) == 30 and rows(uid)[ks[1]]["r"] == 50 and rows(uid).get("zzlegacy", {}) and rows(uid)["zzlegacy"]["r"] == 2, "phần gộp được gửi lên từng dòng (30 dòng)")
    B.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 51, n: 51}); saveSRS(); }", ks[1]); sync(B); sync(B)
    ok(B.evaluate("k => SRS[k].r", ks[1]) == 51 and rows(uid)[ks[1]]["r"] == 51, "khối kv cũ chỉ gộp một lần: lần đồng bộ sau không kéo ngược bản cũ về")
    ok(sb.kv(uid)["stv:srs"]["v"] == json.dumps({ks[1]: card(50), "zzlegacy": card(2)}), "máy mới không ghi đè / xoá khối kv cũ trên mây")
    # 🏠 trang tổng trên máy CHƯA mở Sổ: kéo dòng về localStorage (thẻ đến hạn…), không gửi gì lên
    cc, C = device(b); login(C, False); C.wait_for_timeout(3000)
    ls = json.loads(C.evaluate("localStorage.getItem('stv:srs') || '{}'"))
    ok(len(ls) == 30 and ls[ks[1]]["r"] == 51 and not [x for x in C.posts if "stvs" in x or "stvm" in x], "trang tổng (chưa mở Sổ): có đủ 30 thẻ từ từng dòng, không gửi gì lên (%d thẻ)" % len(ls))
    A.goto(STV); A.wait_for_timeout(2500); sync(A)
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 60, n: 60}); saveSRS(); }", ks[2]); sync(A)
    C.evaluate("GTHCloud.sync('test')"); C.wait_for_timeout(2000)
    ok(json.loads(C.evaluate("localStorage.getItem('stv:srs')"))[ks[2]]["r"] == 60, "trang tổng nhận thẻ máy khác vừa chấm (kéo từng dòng)")
    cc.close()
    # xoá có chủ ý nhiều thẻ → xác nhận → gửi
    A.evaluate("ks => { ks.slice(5, 28).forEach(k => delete SRS[k]); saveSRS(); }", ks); A.evaluate("GTHCloud.save()"); A.wait_for_timeout(3500)
    ok(A.locator("#cloudGuard .cg.out").count() == 1, "xoá 23 thẻ: băng đỏ hỏi lại")
    A.click("#cloudGuard [data-cg=ok]"); A.wait_for_timeout(1000); sync(A)
    ok(live(uid) == 7, "“Đúng, tôi đã xoá — vẫn lưu”: trên mây còn 7 thẻ (từng dòng %d)" % live(uid))
    # tóm tắt (stv:summary) hai máy cùng sửa → xung đột → gộp, KHÔNG mở lại trang (trước đây: vòng lặp tải lại giữa hai máy)
    sync(B); B.evaluate("window.__stay = 1")
    A.evaluate("() => { const s = JSON.parse(localStorage.getItem('stv:summary') || '{}'); s.zA = 1; localStorage.setItem('stv:summary', JSON.stringify(s)); }"); A.evaluate("GTHCloud.push()"); A.wait_for_timeout(1500)
    B.evaluate("() => { const s = JSON.parse(localStorage.getItem('stv:summary') || '{}'); s.zB = 1; localStorage.setItem('stv:summary', JSON.stringify(s)); }"); B.evaluate("GTHCloud.push().catch(() => {})"); B.wait_for_timeout(3000)
    sm = json.loads(B.evaluate("localStorage.getItem('stv:summary')"))
    ok(B.evaluate("window.__stay === 1") and sm.get("zA") == 1 and sm.get("zB") == 1, "tóm tắt xung đột giữa hai máy: gộp, không mở lại trang")
    ok(not A.errs and not B.errs, "không lỗi JS " + "; ".join((A.errs + B.errs)[:2]))
    b.close()
print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT"); sys.exit(1 if errs else 0)
