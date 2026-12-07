"""Test Sổ từ vựng · 🔗 Từ liên quan (stv_rel.js, 07/12/2026): khối 4 tab ở trang từ, AI tự tìm khi thiếu, trang #/lienquan, đồng bộ mây.
DeepSeek + Firebase giả lập. Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_rel.py"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from fsmock import FB
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
reqs = []
def ds(route):
    h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "content-type": "application/json"}
    if route.request.method == "OPTIONS": return route.fulfill(status=204, headers=h)
    if route.request.url.endswith("/models"): return route.fulfill(status=200, headers=h, body=json.dumps({"data": [{"id": "deepseek-flash"}]}))
    txt = json.loads(route.request.post_data)["messages"][-1]["content"]
    if "liệt kê các từ liên quan" not in txt: return route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": "{\"items\": []}"}}]}))
    reqs.append(txt); rows = re.findall(r"^\d+\. (.+?) — ", txt, re.M)
    items = [{"word": w, "syn": [{"w": "relax", "vi": "thư giãn", "note": "chung nhất"}, {"w": "de-stress", "vi": "xả stress", "note": ""}, {"w": w, "vi": "chính nó", "note": ""}],
              "ant": [{"w": "tense up", "vi": "căng thẳng", "note": ""}], "col": [{"c": w + " after work", "vi": "sau giờ làm", "ex": "I " + w + " after work."}],
              "fam": [{"w": "wind", "pos": "verb", "vi": "quấn"}], "idi": [{"i": "let your hair down", "vi": "xả hơi, thả lỏng", "ex": "Let your hair down at the party."}]} for w in rows]
    route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": json.dumps({"items": items})}}]}))
fb = FB()
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1200, "height": 900}); fb.setup(ctx)
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body="")); ctx.route("https://api.deepseek.com/**", ds)
    pg = ctx.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.goto(BASE); pg.wait_for_timeout(500)
    k = "unwind" if pg.evaluate("!!KEY.unwind") else pg.evaluate("WORDS.find(w => !w.mine).k")
    # dữ liệu cũ (Bổ sung AI cũ: chỉ chuỗi, không nghĩa) + chưa có key
    pg.evaluate("""k => { const w = KEY[k]; AUTO[k] = {w: w.w, at: 1, auto: 1, ai: {synonyms: ['relax', 'loosen'], antonyms: [], collocations: ['unwind completely'], family: [{w: 'wind', pos: 'v', vi: 'quấn'}], examples: []}}; w.x = AUTO[k]; }""", k)
    pg.goto(BASE + "#/w/" + k); pg.wait_for_timeout(400)
    ok(pg.locator("#relw .rtl").count() == 5 and pg.locator("#relw .rtl.off").count() == 2, "dữ liệu cũ: khối 🔗 Từ liên quan 5 tab (tab trống bị mờ)")
    ok(pg.locator("#relw .rp-syn").is_visible() and "relax" in pg.inner_text("#relw .rp-syn") and "cài key AI" not in pg.inner_text("#relfoot"), "tab Đồng nghĩa mở sẵn, hiện từ cũ")
    pg.click("#relw .rtl-col"); pg.wait_for_timeout(100)
    ok(pg.locator("#relw .rp-col").is_visible() and not pg.locator("#relw .rp-syn").is_visible(), "bấm tab Collocation → đổi nội dung")
    ok(pg.locator("#relw .rp-fam a.rw").count() == (1 if pg.evaluate("!!KEY.wind") else 0), "từ có trong sổ thì thành link 📒")
    # có key → dữ liệu cũ chưa có nghĩa → AI tự tìm lại
    pg.evaluate("localStorage.setItem('aikey:provider','deepseek'); localStorage.setItem('aikey:deepseek','sk-T'); localStorage.setItem('aikey:dsmodels','[\"deepseek-flash\"]')")
    pg.goto(BASE + "#/"); pg.goto(BASE + "#/w/" + k); pg.wait_for_timeout(1500)
    ok(len(reqs) == 1 and "thư giãn" in pg.inner_text("#relw .rp-syn") and "chung nhất" in pg.inner_text("#relw .rp-syn"), "có key: dữ liệu cũ chưa có nghĩa → AI tìm lại, hiện nghĩa + sắc thái")
    ok(k not in [x.lower() for x in pg.locator("#relw .rp-syn .rw").all_inner_texts()], "bỏ chính từ đó khỏi danh sách đồng nghĩa")
    pg.click("#relw .rtl-col"); ok("I " + k + " after work." in pg.inner_text("#relw .rp-col").replace("🔊", "").replace("  ", " ") and "sau giờ làm" in pg.inner_text("#relw .rp-col"), "collocation có nghĩa + câu ví dụ")
    pg.click("#relw .rtl-idi"); ok("let your hair down" in pg.inner_text("#relw .rp-idi") and "xả hơi" in pg.inner_text("#relw .rp-idi") and "at the party" in pg.inner_text("#relw .rp-idi"), "tab Thành ngữ: idiom + nghĩa + câu ví dụ")
    pg.click("#relw .rtl-fam"); ok("quấn" in pg.inner_text("#relw .rp-fam") and pg.locator("#relw .rp-fam .pos").first.inner_text() == "v", "họ từ có loại từ (verb → v) + nghĩa")
    pg.reload(); pg.wait_for_timeout(1000)
    ok(len(reqs) == 1 and "thư giãn" in pg.inner_text("#relw"), "tải lại: lấy từ IndexedDB, không gọi AI nữa")
    pg.click("#relfoot [data-rel=one]"); pg.wait_for_timeout(1200)
    ok(len(reqs) == 2, "↻ tìm lại → gọi AI lại")
    # từ không có dữ liệu → tự tìm
    k2 = pg.evaluate("WORDS.find(w => !w.mine && !w.x && !REL[w.k]).k"); pg.goto(BASE + "#/w/" + k2); pg.wait_for_timeout(1500)
    ok(len(reqs) == 3 and pg.locator("#relw .rr").count() >= 2, "từ chưa có gì → mở trang là AI tìm")
    # trang cả sổ
    pg.goto(BASE + "#/lienquan/month/5"); pg.wait_for_timeout(400)
    ok("Từ liên quan" in pg.inner_text("#app") and pg.locator("[data-rla=start]").count() == 1, "trang #/lienquan")
    pg.fill("#rellim", "20"); pg.click("[data-rla=start]"); pg.wait_for_timeout(3500)
    ok(pg.evaluate("MONW[5].filter(w => REL[w.k]).length") >= 20 and "xong" in pg.inner_text("#relprog") and all(len(re.findall(r"^\d+\. ", r, re.M)) <= 8 for r in reqs[3:]), "chạy theo lô (≤ 8 từ / lần gọi): " + pg.inner_text("#relprog").split("\n")[0])
    ok("#/lienquan" in pg.evaluate("viewHome()") and pg.locator("#nav .dd[data-g=so] a[data-r=lienquan]").count() == 1, "ô 🔗 trên Tổng quan + menu Sổ của tôi")
    # đồng bộ mây
    pg.evaluate("localStorage.setItem('cloud:cfg', JSON.stringify({apiKey: 'test', projectId: 'gth-test'}))"); pg.goto(BASE + "#/"); pg.reload(); pg.wait_for_timeout(600)
    pg.click("#cloudBadge"); pg.click("#gthLogin .gl-tabs [data-gl=up]"); pg.fill("#glEmail", "rel@test.vn"); pg.fill("#glPw", "matkhau1"); pg.fill("#glPw2", "matkhau1"); pg.click("#gthLogin .gl-go")
    try: pg.wait_for_function("() => GTHCloud.auth() && !JSON.parse(localStorage.getItem('cloud:rdirty') || '[]').length && Object.keys(REL).length > 0", timeout=15000)
    except Exception: pass
    pg.wait_for_timeout(1500)
    uid = fb.users["rel@test.vn"][1]; nloc = pg.evaluate("Object.keys(REL).length")
    ok(len(fb.coll(uid, "stvr")) == nloc and nloc >= 22, "đẩy lên mây: %d / %d" % (len(fb.coll(uid, "stvr")), nloc))
    c2 = b.new_context(viewport={"width": 390, "height": 844}); fb.setup(c2); c2.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    p2 = c2.new_page(); p2.on("pageerror", lambda e: pe.append("m: " + str(e)))
    p2.goto(BASE); p2.evaluate("localStorage.setItem('cloud:cfg', JSON.stringify({apiKey: 'test', projectId: 'gth-test'}))"); p2.reload(); p2.wait_for_timeout(500)
    p2.click("#cloudBadge"); p2.fill("#glEmail", "rel@test.vn"); p2.fill("#glPw", "matkhau1"); p2.click("#gthLogin .gl-go")
    try: p2.wait_for_function("n => Object.keys(REL).length >= n", arg=nloc, timeout=15000)
    except Exception: pass
    ok(p2.evaluate("Object.keys(REL).length") == nloc, "máy thứ hai kéo về đủ")
    p2.goto(BASE + "#/w/" + k); p2.wait_for_timeout(500)
    ok("thư giãn" in p2.inner_text("#relw") and p2.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "điện thoại: thấy từ liên quan, không tràn ngang")
    p2.locator("#relw").screenshot(path="/tmp/rel_m.png")
    pg.goto(BASE + "#/w/" + k); pg.wait_for_timeout(400); pg.locator(".card.wp").screenshot(path="/tmp/rel_d.png")
    ok(not pe, "không lỗi JS " + "; ".join(pe[:3]))
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
