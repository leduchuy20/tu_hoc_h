"""Test ☁️ thẻ ôn + từ tự thêm mỗi từ một dòng (12/12/2026, Giai đoạn 2: ghi song song). Hai máy (2 context) cùng một tài khoản,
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
    ok(len(kvsrs(uid)) == 30, "ghi song song: khối kv stv:srs vẫn đủ 30 thẻ")
    ok(A.evaluate("GTHCloud.pending()") == 0, "không còn gì chờ gửi")
    # chấm một thẻ → chỉ một dòng
    A.posts.clear()
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 9, n: 9}); saveSRS(); }", ks[0]); A.evaluate("GTHCloud.save()"); A.wait_for_timeout(2500)
    sp = [x for x in A.posts if '"coll":"stvs"' in x or '"coll": "stvs"' in x]
    ok(len(sp) == 1 and len(json.loads(sp[0])) == 1 and rows(uid)[ks[0]]["r"] == 9, "chấm một thẻ: chỉ gửi 1 dòng stvs (%s lần gửi)" % len(sp))
    # máy B
    cb, B = device(b); login(B, False); B.goto(STV); B.wait_for_timeout(2500); sync(B)
    ok(B.evaluate("Object.keys(SRS).length") == 30 and B.evaluate("k => SRS[k].r", ks[0]) == 9, "máy B: có đủ 30 thẻ, thẻ vừa chấm r = 9")
    ok(len(B.evaluate("JSON.parse(localStorage.getItem('cloud:pullh:stvs'))")) == 30, "máy B: đã kéo bản từng dòng (30 dòng)")
    # máy B chỉ nhận (không sửa gì) → KHÔNG được gửi lại khối kv (trước đây thứ tự khoá khác → máy A thấy “Máy khác vừa lưu” / tự mở lại trang)
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 10, n: 10}); saveSRS(); }", ks[0]); sync(A)
    rev0 = sb.kv(uid)["stv:srs"]["rev"]
    sync(B); B.wait_for_timeout(3500)
    ok(B.evaluate("k => SRS[k].r", ks[0]) == 10 and sb.kv(uid)["stv:srs"]["rev"] == rev0, "máy B nhận lượt ôn mới mà không gửi lại khối kv (rev %s → %s)" % (rev0, sb.kv(uid)["stv:srs"]["rev"]))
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
    ok(len(kvsrs(uid)) == 29 and sum(1 for v in rows(uid).values() if v) == 29, "trên mây vẫn đủ 29 thẻ (kv + từng dòng), không gửi xoá")
    A.click("#cloudGuard [data-cg=pull]"); A.wait_for_timeout(3500); A.wait_for_load_state()
    A.wait_for_timeout(1500)
    ok(A.evaluate("Object.keys(SRS).length") == 29 and A.locator("#cloudGuard .cg").count() == 0, "↩ Lấy lại từ mây: máy A có lại 29 thẻ, hết băng đỏ")
    # 🛡️ bản trên mây bị thiếu (máy hỏng gửi lên) → máy B gộp, không mất
    cur = sb.db.cursor(); cur.execute("update public.kv set v = %s, h = 'x' where user_id = %s and k = 'stv:srs'", (json.dumps({ks[0]: card(1)}), uid))
    B.goto(STV); B.wait_for_timeout(3000)
    ok(B.evaluate("Object.keys(SRS).length") == 29 and B.locator("#cloudGuard .cg.in").count() == 1, "bản trên mây chỉ còn 1 thẻ: máy B giữ 29 thẻ (gộp) + băng vàng")
    B.wait_for_timeout(2500)
    ok(len(kvsrs(uid)) == 29, "máy B gửi bản đã gộp → trên mây lại đủ 29 thẻ")
    B.click("#cloudGuard [data-cg=x]"); B.wait_for_timeout(200)
    ok(B.locator("#cloudGuard .cg").count() == 0, "Đã hiểu → tắt băng vàng")
    # xoá có chủ ý nhiều thẻ → xác nhận → gửi
    A.goto(STV); A.wait_for_timeout(2500); sync(A)   # máy A nhận bản máy B vừa gộp (thực tế: tín hiệu Realtime)
    A.evaluate("ks => { ks.slice(5, 28).forEach(k => delete SRS[k]); saveSRS(); }", ks); A.evaluate("GTHCloud.save()"); A.wait_for_timeout(3500)
    ok(A.locator("#cloudGuard .cg.out").count() == 1, "xoá 23 thẻ: băng đỏ hỏi lại")
    A.click("#cloudGuard [data-cg=ok]"); A.wait_for_timeout(1000); sync(A)
    live = sum(1 for v in rows(uid).values() if v)
    ok(len(kvsrs(uid)) == 6 and live == 6, "“Đúng, tôi đã xoá — vẫn lưu”: trên mây còn 6 thẻ (kv %d, từng dòng %d)" % (len(kvsrs(uid)), live))
    # tóm tắt (stv:summary) hai máy cùng sửa → xung đột → gộp, KHÔNG mở lại trang (trước đây: vòng lặp tải lại giữa hai máy)
    sync(B); B.evaluate("window.__stay = 1")
    A.evaluate("() => { const s = JSON.parse(localStorage.getItem('stv:summary') || '{}'); s.zA = 1; localStorage.setItem('stv:summary', JSON.stringify(s)); }"); A.evaluate("GTHCloud.push()"); A.wait_for_timeout(1500)
    B.evaluate("() => { const s = JSON.parse(localStorage.getItem('stv:summary') || '{}'); s.zB = 1; localStorage.setItem('stv:summary', JSON.stringify(s)); }"); B.evaluate("GTHCloud.push().catch(() => {})"); B.wait_for_timeout(3000)
    sm = json.loads(B.evaluate("localStorage.getItem('stv:summary')"))
    ok(B.evaluate("window.__stay === 1") and sm.get("zA") == 1 and sm.get("zB") == 1, "tóm tắt xung đột giữa hai máy: gộp, không mở lại trang")
    ok(not A.errs and not B.errs, "không lỗi JS " + "; ".join((A.errs + B.errs)[:2]))
    b.close()
print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT"); sys.exit(1 if errs else 0)
