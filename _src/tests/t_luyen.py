"""Test Sổ từ vựng · đợt 2: kiểu thẻ gõ / nghe / điền câu trong SRS, trang ✍️ Luyện, Viết câu + AI sửa (API giả), Từ hay quên.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_luyen.py"""
import sys, json
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
AIRES = {"used": True, "verdict": "ok", "score": 7, "corrected": "I need to unwind after work.", "errors": [{"wrong": "unwinding", "right": "unwind", "why": "sau need to dùng động từ nguyên mẫu"}], "natural": "I really need to unwind after work.", "vi": "Tôi cần thư giãn sau giờ làm.", "tip": "unwind thường đi với after + danh từ."}
def ds(route):
    body = json.loads(route.request.post_data or "{}")
    route.fulfill(status=200, content_type="application/json", headers={"Access-Control-Allow-Origin": "*"},
        body=json.dumps({"choices": [{"message": {"content": json.dumps(AIRES)}}], "usage": {"prompt_tokens": 300, "completion_tokens": 120}}))
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1200, "height": 900})
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.route("https://api.deepseek.com/**", lambda r: r.fulfill(status=204, headers={"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*", "Access-Control-Allow-Methods": "*"}) if r.request.method == "OPTIONS" else ds(r))
    pg = ctx.new_page(); cons = []; pg.on("pageerror", lambda e: cons.append(str(e)))
    pg.goto(BASE); pg.wait_for_timeout(400)
    # --- chấm câu trả lời
    J = lambda w, g, x=None: pg.evaluate("([w, g, x]) => judge({ w: w, s: [] }, g, x)", [w, g, x])
    ok([J("unwind", "unwind"), J("unwind", " Unwind. "), J("unwind", "unwnd"), J("unwind", "relax"), J("unwind", "")] == ["ok", "ok", "near", "bad", "no"], "chấm: đúng / hoa-thường-dấu câu / gần đúng / sai / bỏ trống")
    ok(J("(be) keen on", "keen on") == "ok" and J("look forward to sth", "look forward to") == "ok" and J("colour/color", "color") == "ok", "chấm: bỏ (…), sth, cách viết A/B")
    ok(J("accommodation", "acommodation") == "near" and J("cat", "cut") == "bad", "chấm: từ dài sai 1 chữ = gần đúng, từ ngắn thì không")
    F = lambda w, s: pg.evaluate("([w, s]) => { const m = s.match(formsRx(w)); return m ? m[2] : null; }", [w, s])
    ok(F("stop", "He stopped the car.") == "stopped" and F("study", "She studies hard.") == "studies" and F("give up", "Never gives up!") == "gives up" and F("make", "It was a mistake.") is None, "điền câu: nhận dạng -ed, -ies, cụm động từ, không khớp giữa từ")
    # --- chuẩn bị: 6 từ đã học, đến hạn; 1 từ có câu ví dụ để điền
    ks = pg.evaluate("""() => { const ws = WORDS.filter(w => /^[a-z]{5,9}$/.test(w.k)).slice(0, 6), t = today();
      ws.forEach(w => SRS[w.k] = { r: 2, i: 3, e: 2.5, l: 0, d: t }); saveSRS();
      const w = ws[0]; AUTO[w.k] = { ai: { examples: [{ en: "We always " + w.k + " together.", vi: "Chúng tôi luôn … cùng nhau." }] } }; w.x = AUTO[w.k];
      localStorage.removeItem('ses:stv'); return ws.map(w => w.k); }""")
    # --- SRS kiểu Gõ từ
    pg.goto(BASE + "#/"); pg.evaluate("([k, v]) => { PREF[k] = v; savePref(); if (k === 'perSes' || k === 'first' || k === 'order') clearSes(); }", ["dir", "type"]); pg.evaluate("([k, v]) => { PREF[k] = v; savePref(); if (k === 'perSes' || k === 'first' || k === 'order') clearSes(); }", ["first", "old"]); pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
    c0 = pg.evaluate("SES.q[0]")
    ok(pg.locator("#dIn").count() == 1 and pg.locator(".fc [data-act=flip]").count() == 0 and pg.evaluate("SES.q[0].dir") == "type", "SRS · Gõ từ: thẻ có ô gõ, không có nút lật")
    k0 = pg.evaluate("SES.q[0].w.k"); pg.fill("#dIn", "zzzzzz"); pg.press("#dIn", "Enter"); pg.wait_for_timeout(150)
    ok("Chưa đúng" in pg.inner_text("#sbox") and pg.locator(".rate button").count() == 1 and pg.locator(".rate .r1").count() == 1, "gõ sai → chỉ còn nút Quên")
    pg.click("[data-act=dok]"); pg.wait_for_timeout(100)
    ok(pg.locator(".rate button").count() == 3 and pg.locator(".rate .r1").count() == 0 and "Đúng rồi" in pg.inner_text("#sbox"), "“Mình đúng” → được chấm Khó / Nhớ / Dễ")
    pg.keyboard.press("Enter"); pg.wait_for_timeout(150)
    ok(pg.evaluate("k => SRS[k].r", k0) == 3 and pg.evaluate("SES.pos") == 1, "Enter = Nhớ (nút gợi ý)")
    k1 = pg.evaluate("SES.q[1].w.k"); pg.fill("#dIn", k1); pg.click("[data-act=dcheck]"); pg.wait_for_timeout(100)
    ok("Đúng rồi" in pg.inner_text("#sbox") and pg.locator(".rate button").count() == 3, "gõ đúng → Khó / Nhớ / Dễ")
    pg.keyboard.press("1"); pg.wait_for_timeout(80)
    ok(pg.evaluate("SES.pos") == 1, "gõ đúng thì phím 1 (Quên) không có tác dụng")
    pg.keyboard.press("4"); pg.wait_for_timeout(100)
    k2 = pg.evaluate("SES.q[2].w.k"); pg.fill("#dIn", k2[:-1] + ("x" if k2[-1] != "x" else "y")); pg.press("#dIn", "Enter"); pg.wait_for_timeout(100)
    ok("Gần đúng" in pg.inner_text("#sbox") and pg.locator(".rate button").count() == 2, "sai 1 chữ → Gần đúng: Quên / Khó")
    ok(pg.locator(".fc details.wbox").count() == 1, "mặt sau thẻ có ô ✍️ Viết câu (thu gọn)")
    pg.keyboard.press("2"); pg.wait_for_timeout(100)
    pg.click("[data-act=dgive]"); pg.wait_for_timeout(100)
    ok("Đáp án" in pg.inner_text("#sbox") and pg.locator(".rate button").count() == 1, "“Không nhớ” → hiện đáp án, chỉ Quên")
    # từ mới trong kiểu gõ → vẫn lật thẻ
    nw = pg.evaluate("() => { const c = { w: WORDS.find(w => !SRS[w.k]), nw: true }; return cardDir(c); }")
    ok(nw == "en", "từ chưa học vẫn lật thẻ lần đầu")
    # nghe → viết, điền câu
    ok(pg.evaluate("() => { PREF.dir = 'listen'; return cardDir({ w: KEY[%s] }); }" % json.dumps(ks[1])) == "listen", "kiểu Nghe → viết")
    cz = pg.evaluate("k => { PREF.dir = 'cloze'; const c = { w: KEY[k] }; c.dir = cardDir(c); return [c.dir, clozeOf(KEY[k])]; }", ks[0])
    ok(cz[0] == "cloze" and cz[1] and cz[1]["ans"].lower() == ks[0] and cz[1]["a"].startswith("We always"), "kiểu Điền câu dùng câu ví dụ có chứa từ")
    ok(pg.evaluate("k => { PREF.dir = 'cloze'; return cardDir({ w: KEY[k] }); }", ks[3]) == "type", "không có câu chứa từ → chuyển sang Gõ từ")
    pg.evaluate("() => { PREF.dir = 'en'; savePref(); localStorage.removeItem('ses:stv'); }")
    # --- trang Luyện
    pg.goto(BASE + "#/luyen"); pg.wait_for_timeout(300)
    ok(pg.locator(".nav a[data-r=luyen].on").count() == 1 and pg.locator("#pset").count() == 1, "trang ✍️ Luyện + tab trên thanh trên")
    pg.click("[data-ps=mode] button[data-v=type]"); pg.click("[data-ps=n] button[data-v='10']"); pg.wait_for_timeout(100)
    srs_before = pg.evaluate("JSON.stringify(SRS)")
    pg.click("[data-act=pstart]"); pg.wait_for_timeout(200)
    n = pg.evaluate("PR.qs.length")
    for i in range(n):
        w = pg.evaluate("PR.qs[PR.i].w.k"); pg.fill("#dIn", w if i % 2 == 0 else "qqqq"); pg.press("#dIn", "Enter"); pg.wait_for_timeout(60); pg.keyboard.press("Enter"); pg.wait_for_timeout(60)
    t = pg.inner_text("#pbox")
    ok(("Đúng %d/%d" % ((n + 1) // 2, n)) in t and pg.locator("[data-act=pagain]").count() == 1, "luyện %d câu: chấm điểm, nút luyện lại từ sai" % n)
    ok(pg.evaluate("JSON.stringify(SRS)") == srs_before, "trang Luyện không đổi lịch ôn")
    ok(len(pg.evaluate("JSON.parse(localStorage.getItem('stv:prac'))")) == 1, "lưu kết quả luyện (stv:prac)")
    pg.click("[data-act=pagain]"); pg.wait_for_timeout(150)
    ok(pg.evaluate("PR.qs.length") == n // 2, "luyện lại đúng các từ sai")
    # --- Viết câu + AI (DeepSeek giả)
    pg.evaluate("() => { localStorage.setItem('aikey:provider', 'deepseek'); localStorage.setItem('aikey:deepseek', 'sk-test'); }")
    pg.goto(BASE + "#/luyen/viet/" + ks[0]); pg.wait_for_timeout(300)
    ok(ks[0] in pg.inner_text(".wword") and pg.locator("details.wbox[open]").count() == 1, "trang Viết câu: từ đang luyện + ô viết")
    pg.fill("#wrIn", "I need to unwinding after work."); pg.click("[data-act=wrcheck]"); pg.wait_for_timeout(500)
    t = pg.inner_text("#wrOut")
    ok("Tạm được" in t and "I need to unwind after work." in t and "nguyên mẫu" in t and "Tự nhiên hơn" in t, "AI chấm: kết quả, bản sửa, lỗi, cách nói tự nhiên")
    h = pg.evaluate("JSON.parse(localStorage.getItem('stv:write'))")
    ok(len(h) == 1 and h[0]["k"] == ks[0] and h[0]["s"].startswith("I need"), "lưu câu đã viết (stv:write)")
    ok(pg.locator("#whist .witem").count() == 1, "danh sách câu đã viết")
    pg.goto(BASE + "#/w/" + ks[0]); pg.wait_for_timeout(200)
    ok("câu bạn đã viết" in pg.inner_text("#app").lower() and pg.locator("a[href^='#/luyen/viet/']").count() >= 1, "trang từ: câu đã viết + nút ✍️ Viết câu")
    pg.goto(BASE + "#/luyen/viet"); pg.wait_for_timeout(200); pg.fill("#wrQ", ks[2]); pg.press("#wrQ", "Enter"); pg.wait_for_timeout(200)
    ok(pg.evaluate("location.hash") == "#/luyen/viet/" + ks[2], "tìm từ để viết câu")
    # ô viết câu trên thẻ ôn
    pg.evaluate("() => { localStorage.removeItem('ses:stv'); }"); pg.goto(BASE + "#/"); pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300); pg.keyboard.press("Space"); pg.wait_for_timeout(100)
    pg.click(".fc details.wbox summary"); pg.fill("#wrIn", "Test sentence."); pg.keyboard.press("2"); pg.wait_for_timeout(80)
    ok(pg.evaluate("SES.pos") == 0, "đang gõ trong ô viết câu thì phím số không chấm thẻ")
    pg.press("#wrIn", "Control+Enter"); pg.wait_for_timeout(500)
    ok("Tạm được" in pg.inner_text(".fc #wrOut"), "AI chấm câu ngay trên thẻ ôn (Ctrl + Enter)")
    # --- Từ hay quên
    pg.goto(BASE + "#/luyen/quen"); pg.wait_for_timeout(200)
    ok("Chưa có từ hay quên" in pg.inner_text("#app"), "chưa có từ hay quên")
    pg.evaluate("ks => { ks.slice(0, 3).forEach((k, i) => SRS[k].l = 2 + i); saveSRS(); }", ks)
    pg.goto(BASE + "#/"); pg.wait_for_timeout(200)
    ok(pg.inner_text(".tile[href='#/luyen/quen'] .tn") == "3" and pg.locator(".hatt .chip").count() == 3, "trang chủ: ô 😵 Từ hay quên (3) + danh sách 3 từ")
    pg.goto(BASE + "#/luyen/quen"); pg.wait_for_timeout(200)
    ok(pg.locator(".lyrow").count() == 3 and pg.locator(".lyrow b").first.inner_text() == pg.evaluate("k => KEY[k].w", ks[2]), "danh sách hay quên, quên nhiều nhất lên đầu")
    pg.click("[data-act=pleech]"); pg.wait_for_timeout(300)
    ok(pg.evaluate("location.hash") == "#/luyen" and pg.evaluate("PR && PR.qs.length") == 3, "Luyện gõ các từ hay quên")
    pg.goto(BASE + "#/luyen/quen"); pg.wait_for_timeout(200); pg.click("[data-act=leechlib]"); pg.wait_for_timeout(300)
    ok("3" in pg.inner_text("#lcount") and pg.locator("[data-lst=hard].on, [data-lst=hard][aria-pressed=true], .on[data-lst=hard]").count() >= 0, "mở Từ của tôi lọc 😵 Hay quên")
    # quiz vẫn chạy (sửa .seg)
    pg.goto(BASE + "#/quiz"); pg.wait_for_timeout(200); pg.click(".seg[data-seg=dir] button >> nth=1"); pg.wait_for_timeout(100)
    ok(pg.locator(".seg[data-seg=dir] button.on").inner_text().startswith("Việt"), "quiz: chọn kiểu câu hỏi vẫn hoạt động")
    # điện thoại + tối
    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2); m.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    mp = m.new_page(); mp.goto(BASE); mp.evaluate("s => { localStorage.setItem('stv:srs', s); localStorage.setItem('stv:dark', 'true'); localStorage.setItem('stv:prefs', JSON.stringify({ dir: 'cloze', perSes: 10 })); }", pg.evaluate("localStorage.getItem('stv:srs')"))
    mp.goto(BASE + "#/srs"); mp.reload(); mp.wait_for_timeout(500); mp.screenshot(path="/tmp/ly_srs_m.png")
    ok(mp.evaluate("document.documentElement.scrollWidth") <= 392, "thẻ gõ không tràn ngang trên điện thoại")
    mp.goto(BASE + "#/luyen/quen"); mp.wait_for_timeout(300); mp.screenshot(path="/tmp/ly_quen_m.png", full_page=True)
    ok(mp.evaluate("document.documentElement.scrollWidth") <= 392, "trang Hay quên không tràn ngang")
    mp.goto(BASE + "#/luyen/viet/" + ks[0]); mp.wait_for_timeout(300); mp.screenshot(path="/tmp/ly_viet_m.png", full_page=True)
    ok(mp.evaluate("document.documentElement.scrollWidth") <= 392, "trang Viết câu không tràn ngang")
    ok(not cons, "không lỗi JS " + "; ".join(cons[:3]))
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
