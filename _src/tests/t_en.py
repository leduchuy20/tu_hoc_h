"""Test Sổ từ vựng · 📖 Định nghĩa Anh – Anh (stv_en.js, DeepSeek giả lập) — 05/12/2026.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_en.py"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "supabase", "tests"))
from sbmock import SB
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
import time
reqs = []; MODE = {"fail": False, "slow": 0}
def handle_ds(route):
    req = route.request; h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "content-type": "application/json"}
    if req.method == "OPTIONS": return route.fulfill(status=204, headers=h)
    if req.url.endswith("/models"): return route.fulfill(status=200, headers=h, body=json.dumps({"data": [{"id": "deepseek-flash"}]}))
    txt = json.loads(req.post_data)["messages"][-1]["content"]
    if "Anh – Anh" not in txt: return route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": "{\"items\": []}"}}]}))
    reqs.append(txt)
    if MODE["slow"]: time.sleep(MODE["slow"])
    if MODE["fail"]: return route.fulfill(status=500, headers=h, body=json.dumps({"error": {"message": "server busy"}}))
    rows = re.findall(r"^\d+\. (.+?) — (.*)$", txt, re.M)
    items = [{"word": w, "d": [{"gw": "SENSE%d" % (j + 1), "def": "to do something with %s number %d." % (w, j + 1), "lv": "b2"} for j in range(len(re.findall(r"(?:^|\s)\d+\) ", " " + rest)))]} for w, rest in rows]
    return route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": json.dumps({"items": items})}}], "usage": {"prompt_tokens": 90 * len(rows), "completion_tokens": 60 * len(rows)}}))
sb = SB()
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1200, "height": 900})
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body="")); ctx.route("https://fonts.gstatic.com/**", lambda r: r.abort())
    ctx.route("https://api.deepseek.com/**", handle_ds); sb.setup(ctx)
    pg = ctx.new_page(); cons = []; pg.on("pageerror", lambda e: cons.append(str(e)))
    pg.goto(BASE); pg.wait_for_timeout(600)
    # chưa có key
    w0 = pg.evaluate("WORDS.find(w => w.s.length >= 2 && !w.mine).k")
    pg.goto(BASE + "#/w/" + w0); pg.wait_for_timeout(400)
    ok("cài key AI" in pg.inner_text("#enfoot") and "Cambridge" in pg.inner_text("#enfoot"), "chưa có key: chân trang mời cài key + link Cambridge")
    href = pg.get_attribute("#enfoot a[href*=cambridge]", "href"); ok(href.startswith("https://dictionary.cambridge.org/dictionary/english/"), "link Cambridge: " + href)
    pg.evaluate("localStorage.setItem('aikey:provider','deepseek'); localStorage.setItem('aikey:deepseek','sk-TEST'); localStorage.setItem('aikey:dsmodels','[\"deepseek-flash\"]')")
    # mở trang từ → tự viết
    pg.goto(BASE + "#/"); pg.goto(BASE + "#/w/" + w0); pg.wait_for_timeout(1500)
    n0 = pg.evaluate("k => KEY[k].s.length", w0)
    ok(pg.locator(".sense .en").count() == n0, "mở trang từ có key → AI tự viết, mỗi nghĩa một dòng Anh – Anh (%d)" % n0)
    t = pg.inner_text(".sense .en >> nth=0")
    ok("SENSE1" in t and "B2" in t and not t.rstrip().endswith("."), "có guide word, mức CEFR viết hoa, bỏ dấu chấm cuối: " + t)
    ok(len(reqs) == 1 and "TỰ VIẾT" in reqs[0], "một lần gọi cho riêng từ này")
    pg.reload(); pg.wait_for_timeout(1200)
    ok(pg.locator(".sense .en").count() == n0 and len(reqs) == 1, "tải lại: lấy từ IndexedDB, không gọi lại AI")
    # danh sách từ
    pg.goto(BASE + "#/mine/" + w0); pg.wait_for_timeout(800)
    ok(pg.locator(".wc .enl").count() >= 1, "danh sách từ (dạng thẻ): có dòng Anh – Anh mờ dưới nghĩa đầu")
    pg.click("[data-lview=list]"); pg.wait_for_timeout(300)
    ok(pg.locator(".wi .enl").count() >= 1, "danh sách từ (dạng dòng): có dòng Anh – Anh mờ"); pg.locator("#app").screenshot(path="/tmp/en_list.png")
    # sửa nghĩa → dấu vân tay đổi → tự viết lại
    pg.evaluate("k => { const w = KEY[k]; setFix(w, {0: 'nghĩa mới tinh'}); }", w0)
    pg.goto(BASE + "#/"); pg.goto(BASE + "#/w/" + w0); pg.wait_for_timeout(1500)
    ok(len(reqs) == 2 and "nghĩa mới tinh" in reqs[1], "sửa nghĩa → mở trang từ tự viết lại theo nghĩa mới")
    # trang cả sổ
    pg.goto(BASE + "#/anhanh/month/5"); pg.wait_for_timeout(500)
    tot = pg.evaluate("MONW[5].filter(w => !enFresh(w)).length")
    ok("Định nghĩa Anh – Anh" in pg.inner_text("#app") and tot > 30, "trang #/anhanh: tháng 5 còn %d từ" % tot)
    pg.fill("#enlim", "60"); pg.click("[data-ena=start]"); pg.wait_for_timeout(3500)
    ok(pg.evaluate("MONW[5].filter(enFresh).length") >= 60 and "xong" in pg.inner_text("#enprog"), "viết theo lô: 60 từ (" + pg.inner_text("#enprog").split("\n")[0] + ")")
    ok(all(len(re.findall(r"^\d+\. ", r, re.M)) <= 25 for r in reqs[2:]), "mỗi lần gọi ≤ 25 từ (%d lần)" % len(reqs[2:]))
    ok("#/anhanh" in pg.evaluate("viewHome()") and "Anh – Anh" in pg.evaluate("viewHome()"), "trang chủ có ô 📖 Anh – Anh")
    # lỗi máy chủ → báo, không treo
    MODE["fail"] = True; pg.goto(BASE + "#/"); w1 = pg.evaluate("WORDS.find(w => !enFresh(w) && !w.mine).k"); pg.goto(BASE + "#/w/" + w1); pg.wait_for_timeout(2500)
    ok("⚠️" in pg.inner_text("#enfoot") and "thử lại" in pg.inner_text("#enfoot"), "AI lỗi → chân trang báo lỗi + thử lại: " + pg.inner_text("#enfoot")[:80])
    MODE["fail"] = False; pg.click("#enfoot [data-en=one]"); pg.wait_for_timeout(1500)
    ok(pg.locator(".sense .en").count() >= 1, "bấm thử lại → có định nghĩa")
    # AI trả kết quả khi đang gõ trong ô ✏️ Sửa nghĩa → không mất chữ (chỉ vẽ lại dòng Anh – Anh)
    MODE["slow"] = 1.2; pg.goto(BASE + "#/"); w2 = pg.evaluate("WORDS.filter(w => !enFresh(w) && !w.mine)[3].k"); pg.goto(BASE + "#/w/" + w2); pg.wait_for_timeout(200)
    pg.click("[data-fx=open]"); pg.wait_for_timeout(200); inp = pg.locator("#fixw input, #fixe input").first; inp.fill("đang gõ dở"); pg.wait_for_timeout(2500)
    ok(pg.locator(".sense .en").count() >= 1 and pg.locator("#fixw input, #fixe input").first.input_value() == "đang gõ dở", "AI viết xong khi đang sửa nghĩa → ô đang gõ giữ nguyên")
    MODE["slow"] = 0
    # đồng bộ đám mây
    pg.evaluate("localStorage.setItem('cloud:sbcfg', JSON.stringify({url: 'https://gthtest.supabase.co', key: 'sb_publishable_TESTKEY'}))")
    pg.goto(BASE + "#/"); pg.reload(); pg.wait_for_timeout(700)
    pg.click("#cloudBadge"); pg.fill("#glEmail", "en@test.vn"); pg.fill("#glPw", "matkhau1"); pg.click("#gthLogin .gl-tabs [data-gl=up]"); pg.fill("#glEmail", "en@test.vn"); pg.fill("#glPw", "matkhau1"); pg.fill("#glPw2", "matkhau1"); pg.click("#gthLogin .gl-go"); pg.wait_for_timeout(5000)
    uid = sb.uid("en@test.vn"); nloc = pg.evaluate("Object.keys(EN).length")
    ok(len(sb.docs(uid, "stve")) == nloc and nloc >= 62, "đẩy định nghĩa lên mây: %d / %d" % (len(sb.docs(uid, "stve")), nloc))
    ok(pg.evaluate("JSON.parse(localStorage.getItem('cloud:edirty') || '[]').length") == 0, "hết hàng chờ cloud:edirty")
    c2 = b.new_context(viewport={"width": 390, "height": 844}, color_scheme="dark"); sb.setup(c2); c2.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    p2 = c2.new_page(); p2.on("pageerror", lambda e: cons.append("m: " + str(e)))
    p2.goto(BASE); p2.evaluate("localStorage.setItem('cloud:sbcfg', JSON.stringify({url: 'https://gthtest.supabase.co', key: 'sb_publishable_TESTKEY'})); localStorage.setItem('stv:dark','1')"); p2.reload(); p2.wait_for_timeout(500)
    p2.click("#cloudBadge"); p2.fill("#glEmail", "en@test.vn"); p2.fill("#glPw", "matkhau1"); p2.click("#gthLogin .gl-go"); p2.wait_for_timeout(5000)
    try: p2.wait_for_function("n => Object.keys(EN).length >= n", arg=nloc, timeout=15000)
    except Exception: pass
    ok(p2.evaluate("Object.keys(EN).length") == nloc, "máy thứ hai (chưa có key) kéo về đủ %d định nghĩa" % nloc)
    p2.goto(BASE + "#/w/" + w0); p2.wait_for_timeout(600)
    ok(p2.locator(".sense .en").count() == n0, "máy thứ hai thấy định nghĩa ở trang từ")
    p2.evaluate("document.body.classList.add('dark')"); p2.screenshot(path="/tmp/en_m.png", full_page=False)
    pg.goto(BASE + "#/w/" + w0); pg.wait_for_timeout(500); pg.locator(".card.wp").screenshot(path="/tmp/en_d.png")
    ok(not cons, "không lỗi JS " + "; ".join(cons[:3]))
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
