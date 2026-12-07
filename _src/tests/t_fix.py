"""Test Sổ từ vựng · ✏️ Sửa nghĩa + 🔎 Soát nghĩa bằng AI (DeepSeek giả lập) — 04/12/2026.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_fix.py"""
import json, re, sys
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
BAD = {"modest": ([1], ["Khiêm tốn (đề xuất)"], "Nghĩa 1 lệch"), "hinder": ([1], ["Cản trở (đề xuất)"], "Thử giữ nguyên"), "sluggish": ([1], ["Chậm chạp, uể oải"], "Gần đúng nhưng thử")}
reqs = []
def handle_ds(route):
    req = route.request; h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "content-type": "application/json"}
    if req.method == "OPTIONS": return route.fulfill(status=204, headers=h)
    if req.url.endswith("/models"): return route.fulfill(status=200, headers=h, body=json.dumps({"data": [{"id": "deepseek-flash"}]}))
    txt = json.loads(req.post_data)["messages"][-1]["content"]; reqs.append(txt)
    words = re.findall(r"^\d+\. (.+?) — ", txt, re.M)
    def chk(w):
        if w in BAD: b, f, y = BAD[w]; return {"ok": False, "bad": b, "fix": f, "why": y}
        return {"ok": True, "bad": [], "fix": [], "why": ""}
    if "soát sổ từ vựng" in txt: items = [dict(word=w, **chk(w)) for w in words]
    else: items = [{"word": w, "lemma": w, "cefr": "B1", "check": chk(w), "senses": [], "examples": [{"en": "Ex " + w, "vi": "vd"}], "collocations": [], "family": [], "parts": [], "synonyms": [], "antonyms": [], "confusables": [], "note": "", "mnemonic": "nhớ", "emoji": "🧩", "picturable": False, "image_query": ""} for w in words]
    return route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": json.dumps({"items": items})}}], "usage": {"prompt_tokens": 70 * len(words), "completion_tokens": 35 * len(words)}}))

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1200, "height": 900})
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body="")); ctx.route("https://fonts.gstatic.com/**", lambda r: r.abort())
    ctx.route("https://api.deepseek.com/**", handle_ds)
    pg = ctx.new_page(); cons = []; pg.on("pageerror", lambda e: cons.append(str(e)))
    pg.goto(BASE); pg.wait_for_timeout(300)
    orig = pg.evaluate("KEY.modest.s.map(x => x[2])")
    # ---------- ✏️ Sửa nghĩa ở trang từ ----------
    pg.goto(BASE + "#/w/modest"); pg.wait_for_timeout(300)
    pg.click(".wp [data-fx=open]"); pg.wait_for_selector("#fixe")
    ok(pg.locator("#fixe [data-fi]").count() == len(orig), "mở ô sửa cho %d nghĩa" % len(orig))
    pg.fill("#fixe [data-fi='0']", "Khiêm tốn, không khoe khoang"); pg.click("#fixe [data-fx=save]"); pg.wait_for_timeout(300)
    ok(pg.evaluate("KEY.modest.s[0][2]") == "Khiêm tốn, không khoe khoang" and pg.evaluate("KEY.modest.s[1][2]") == orig[1], "lưu nghĩa mới cho nghĩa 1, nghĩa 2 giữ nguyên")
    ok("Bạn đã sửa · nghĩa gốc trong file: " + orig[0] in pg.inner_text(".wp"), "trang từ ghi nghĩa gốc")
    ok(json.loads(pg.evaluate("localStorage.getItem('stv:fix')"))["modest"]["v"] == {"0": "Khiêm tốn, không khoe khoang"}, "lưu stv:fix (đồng bộ mây theo prefix stv:)")
    pg.reload(); pg.wait_for_timeout(400)
    ok(pg.evaluate("KEY.modest.s[0][2]") == "Khiêm tốn, không khoe khoang" and pg.evaluate("KEY.modest.o[0]") == orig[0], "tải lại vẫn dùng nghĩa đã sửa, nghĩa gốc còn ở w.o")
    pg.goto(BASE + "#/mine/modest"); pg.wait_for_timeout(400)
    ok("Khiêm tốn, không khoe khoang" in pg.inner_text("#llist"), "thư viện hiện nghĩa đã sửa")
    pg.goto(BASE + "#/w/modest"); pg.wait_for_timeout(300); pg.click(".wp [data-fx=open]"); pg.click("#fixe [data-fx=orig][data-i='0']"); pg.click("#fixe [data-fx=save]"); pg.wait_for_timeout(300)
    ok(pg.evaluate("KEY.modest.s[0][2]") == orig[0] and pg.evaluate("Object.keys(FIX.modest.v).length") == 0, "↺ dùng lại nghĩa gốc")
    # ---------- sửa ngay trên thẻ ôn ----------
    pg.evaluate("() => { localStorage.removeItem('ses:stv'); SRS = { slope: { r: 1, i: 1, e: 2.5, l: 0, d: today() - 1 } }; saveSRS(); }")
    pg.goto(BASE + "#/srs"); pg.reload(); pg.wait_for_timeout(500)
    ok(pg.evaluate("SES.q[SES.pos].w.k") == "slope", "thẻ ôn: slope")
    pg.keyboard.press("Space"); pg.wait_for_timeout(200)
    pg.click("#ans [data-fx=open]"); pg.wait_for_selector("#ans #fixe")
    pg.fill("#fixe [data-fi='0']", "Dốc, sườn dốc"); pg.press("#fixe [data-fi='0']", "Enter"); pg.wait_for_timeout(300)
    ok("Dốc, sườn dốc" in pg.inner_text("#ansm") and "đã sửa" in pg.inner_text("#ansm") and pg.locator("#fixe").count() == 0, "thẻ ôn: sửa xong hiện nghĩa mới ngay")
    ok(pg.locator("#rates button").count() == 4 and pg.evaluate("SES.flipped"), "vẫn chấm thẻ được (không mất lượt)")
    pg.click("[data-rate='3']"); pg.wait_for_timeout(200)
    ok(pg.evaluate("SRS.slope.n") == 1 + 1 if False else pg.evaluate("SRS.slope.r") == 2, "chấm thẻ bình thường sau khi sửa")
    # ---------- 🔎 Soát nghĩa (trang #/soat) ----------
    pg.evaluate("localStorage.setItem('aikey:provider','deepseek'); localStorage.setItem('aikey:deepseek','sk-TEST'); localStorage.setItem('aikey:dsmodels','[\"deepseek-flash\"]')")
    pg.evaluate("() => { const r = {}; ['modest', 'hinder', 'slope', 'adhere', 'unwind'].forEach(k => r[k] = { r: 1, i: 1, e: 2.5, l: 0, d: today() + 2 }); localStorage.setItem('stv:srs', JSON.stringify(r)); }")
    pg.goto(BASE + "#/"); pg.reload(); pg.wait_for_timeout(400)
    ok(pg.locator(".tile[href='#/soat']").count() == 1 and "Soát nghĩa" in pg.inner_text(".tile[href='#/soat']"), "trang chủ có ô 🔎 Soát nghĩa")
    pg.goto(BASE + "#/soat/learned"); pg.wait_for_timeout(300)
    ok("5 từ chưa soát" in pg.inner_text("#app") and "$" in pg.inner_text("#app"), "trang soát: phạm vi + ước tính chi phí")
    pg.click("[data-ca=start]"); pg.wait_for_function("CJOB && !CJOB.running", timeout=15000); pg.wait_for_timeout(400)
    cp = [r for r in reqs if "soát sổ từ vựng" in r]
    ok(len(cp) == 1 and re.search(r"\d\. modest — 1\) adj: Khiêm tốn", cp[0]) and "phân vân thì coi là ĐÚNG" in cp[0], "1 lần gọi cho 5 từ, nghĩa đánh số + quy tắc chấm")
    ok(pg.evaluate("Object.keys(CHK).length") == 5 and pg.evaluate("CHK.slope") == 1 and pg.evaluate("CHK.modest.st") == "o", "ghi kết quả: 3 đúng, 2 nghi sai")
    t = pg.inner_text("#app")
    ok("Nghĩa cần xem lại" in t and pg.locator(".chki").count() == 2 and "Khiêm tốn (đề xuất)" in t, "danh sách cần xem lại (2 từ) + nghĩa đề xuất")
    ok("Sổ của bạn" not in t and "AI không tự sửa" in t, "ghi rõ AI không tự sửa")
    # dùng đề xuất
    pg.click(".chki:has-text('modest') [data-fx=use]"); pg.wait_for_timeout(300)
    ok(pg.evaluate("KEY.modest.s[0][2]") == "Khiêm tốn (đề xuất)" and pg.evaluate("CHK.modest.st") == "f" and pg.locator(".chki").count() == 1, "✓ Dùng nghĩa đề xuất → sửa nghĩa 1, bỏ khỏi danh sách")
    # tự sửa trong danh sách
    pg.click(".chki:has-text('hinder') [data-fx=open]"); pg.wait_for_selector(".chki #fixe")
    ok("AI đề xuất: Cản trở (đề xuất)" in pg.inner_text("#fixe"), "ô sửa có gợi ý của AI")
    pg.click(".chki #fixe [data-fx=cancel]")
    pg.click(".chki:has-text('hinder') [data-fx=keep]"); pg.wait_for_timeout(300)
    ok(pg.evaluate("CHK.hinder.st") == "k" and pg.evaluate("KEY.hinder.s[0][2]") == pg.evaluate("KEY.hinder.o[0]") and pg.locator(".chki").count() == 0, "Giữ nguyên → nghĩa không đổi, hết danh sách")
    ok("Không còn nghĩa nào cần xem lại" in pg.inner_text("#app"), "danh sách trống")
    # ---------- soát khi Bổ sung AI + cảnh báo trên thẻ ôn ----------
    pg.evaluate("ws => { JOB = { words: ws.map(k => KEY[k]), img: false }; return runEnrich(JOB); }", ["sluggish", "penultimate"])
    pg.wait_for_function("JOB && !JOB.running", timeout=15000); pg.wait_for_timeout(300)
    ep = [r for r in reqs if "soạn tư liệu học" in r]
    ok(ep and '"check":{"ok":true' in ep[-1] and "check: soát các nghĩa đã ghi" in ep[-1], "Bổ sung AI cũng xin soát nghĩa")
    ok(pg.evaluate("CHK.sluggish && CHK.sluggish.st") == "o" and pg.evaluate("CHK.penultimate") == 1, "kết quả soát khi bổ sung AI được ghi")
    pg.evaluate("() => { localStorage.removeItem('ses:stv'); SRS = { sluggish: { r: 1, i: 1, e: 2.5, l: 0, d: today() - 1 } }; saveSRS(); }")
    pg.goto(BASE + "#/srs"); pg.reload(); pg.wait_for_timeout(500); pg.keyboard.press("Space"); pg.wait_for_timeout(200)
    ok("AI nghi nghĩa này chưa đúng" in pg.inner_text("#ans") and "Chậm chạp, uể oải" in pg.inner_text("#ans"), "mặt sau thẻ ôn có cảnh báo ⚠️ + đề xuất")
    pg.screenshot(path="/tmp/fix_card.png")
    pg.click("#ans .chkb [data-fx=use]"); pg.wait_for_timeout(300)
    ok("Chậm chạp, uể oải" in pg.inner_text("#ansm") and pg.locator("#ans .chkb").count() == 0 and pg.locator("#rates button").count() == 4, "dùng đề xuất ngay trên thẻ, vẫn chấm được")
    pg.goto(BASE + "#/"); pg.wait_for_timeout(300)
    ok("Soát nghĩa" in pg.inner_text("#app") and "⚠️" not in pg.inner_text(".tile[href='#/soat']"), "trang chủ: hết nghĩa cần xem lại")
    ok(not cons, "không lỗi JS " + "; ".join(cons[:3]))
    # điện thoại + tối
    m = b.new_context(viewport={"width": 390, "height": 844}, color_scheme="dark"); m.route("https://api.deepseek.com/**", handle_ds)
    mp = m.new_page(); mc = []; mp.on("pageerror", lambda e: mc.append(str(e)))
    mp.goto(BASE); mp.evaluate("""() => { localStorage.setItem('stv:dark','true'); localStorage.setItem('stv:chk', JSON.stringify({ modest: { b: [0], f: ['Khiêm tốn (đề xuất)'], y: 'Nghĩa 1 lệch', at: 1, st: 'o' } })); }""")
    mp.goto(BASE + "#/soat"); mp.reload(); mp.wait_for_timeout(500); mp.screenshot(path="/tmp/fix_soat_m.png", full_page=True)
    mp.click(".chki [data-fx=open]"); mp.wait_for_timeout(200); mp.locator(".chki").screenshot(path="/tmp/fix_edit_m.png")
    ok(not mc, "điện thoại không lỗi JS " + "; ".join(mc[:3]))
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
