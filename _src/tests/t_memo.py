"""Test 💡 mẹo nhớ chi tiết (12/12/2026): trang từ tự viết lại, lượt ôn viết sẵn theo lô, mặt sau thẻ, khung xem nhanh ẩn nút “↻ viết lại”,
nút viết lại ở trang từ, hàng loạt ở 🤖 Bổ sung AI. DeepSeek giả.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_memo.py"""
import json, re, sys
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
CALLS = []
def ds(route):
    h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "content-type": "application/json"}
    if route.request.method == "OPTIONS": return route.fulfill(status=204, headers=h)
    if route.request.url.endswith("/models"): return route.fulfill(status=200, headers=h, body=json.dumps({"data": [{"id": "deepseek-flash"}]}))
    txt = json.loads(route.request.post_data)["messages"][-1]["content"]
    rows = re.findall(r"^\d+\. (.+?) — (.*)$", txt, re.M)
    if "MẸO NHỚ CHI TIẾT" in txt:
        CALLS.append([w for w, _ in rows]); n = len(CALLS)
        items = [{"word": w, "hook": "Chốt %d: %s" % (n, w), "sound": "đọc gần giống 'ân quai'", "parts": "un (ngược) + wind (cuộn)", "story": "Sau giờ làm, Lan %s trên ghế sofa." % w, "tip": ""} for w, _ in rows]
    else:
        items = [{"word": w, "d": [{"gw": "", "def": "def of " + w, "lv": "B1"}]} for w, _ in rows]
    route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": json.dumps({"items": items})}}]}))
SETUP = """() => { const ws = WORDS.filter(w => !w.mine && w.s.length >= 1 && w.s[0][1]).slice(0, 6);
  ws.forEach((w, i) => { AUTO[w.k] = {w: w.w, at: 1, auto: 1, emoji: '🛋️', ai: {examples: [{en: 'An example with ' + w.w, vi: 'Ví dụ'}], mnemonic: 'mẹo cũ ngắn', senses: []}}; w.x = AUTO[w.k];
    EN[w.k] = {h: enSig(w), d: w.s.map(() => ['', 'a def', 'B1']), at: 1}; SRS[w.k] = {r: 3, i: 6, e: 2.4, l: 1, d: 0, n: 5}; });
  saveSRS(); localStorage.setItem('aikey:provider','deepseek'); localStorage.setItem('aikey:deepseek','sk-T'); localStorage.setItem('aikey:dsmodels','["deepseek-flash"]');
  return ws.map(w => w.k); }"""
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1280, "height": 900})
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body="")); ctx.route("https://api.deepseek.com/**", ds)
    pg = ctx.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.goto(BASE); pg.wait_for_timeout(600)
    ks = pg.evaluate(SETUP); pg.evaluate("clearSes()")
    # 1. trang từ: tự viết mẹo nhớ chi tiết
    k0 = ks[0]; pg.goto(BASE + "#/w/" + k0); pg.wait_for_timeout(1200)
    ok(pg.evaluate("k => !!(AUTO[k].ai.memo && AUTO[k].ai.memo.v === 2)", k0), "trang từ: AI viết lại mẹo nhớ chi tiết (memo v2)")
    t = pg.inner_text("#memosec")
    ok("Chốt" in t and "Nghe giống" in t and "Cấu tạo" in t and "Hình dung" in t and "Lưu ý" not in t, "trang từ: hiện câu chốt + nghe giống / cấu tạo / hình dung (bỏ mục rỗng)")
    ok(pg.evaluate("k => AUTO[k].ai.mnemonic", k0).startswith("Chốt"), "mnemonic = câu chốt (extension / bản cũ vẫn đọc được)")
    ok(k0 in pg.evaluate("JSON.parse(localStorage.getItem('cloud:xdirty') || '[]')"), "đánh dấu chờ đồng bộ lên mây")
    ok(pg.evaluate("k => IDB.xall().then(a => !!(a[k] && a[k].ai.memo))", k0), "đã lưu vào IndexedDB")
    pg.click("#memosec [data-memo]"); pg.wait_for_timeout(1000)
    ok("Chốt 2" in pg.inner_text("#memosec"), "trang từ: bấm ↻ viết lại → mẹo nhớ mới")
    # 2. lượt ôn: viết sẵn theo lô
    n0 = len(CALLS)
    pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
    pg.wait_for_timeout(1500); pg.evaluate("ks => { ks.slice(1).reverse().forEach(k => SES.q.splice(SES.pos, 0, {w: KEY[k], nw: 0, dir: 'en'})); drawCard(); memoJit(SES.q.map(x => x.w)); }", ks); pg.wait_for_timeout(500)
    ok(pg.evaluate("ks => ks.every(k => AUTO[k].ai.memo && AUTO[k].ai.memo.v === 2)", ks), "lượt ôn: viết sẵn mẹo nhớ cho các thẻ")
    batch = CALLS[n0:]; flat = [x for c in batch for x in c]
    ok(batch and sorted(batch[0]) == sorted(ks[1:]) and len(flat) == len(set(flat)) and all(len(c) <= 8 for c in batch), "gộp 5 thẻ vào một lần gọi, không gọi trùng từ nào: %s" % [len(c) for c in batch])
    pg.keyboard.press("Space"); pg.wait_for_timeout(400)
    ok(pg.locator(".ans .memo .mnd .mrow").count() >= 2 and pg.locator(".ans .memo .aibadge").count() == 1, "mặt sau thẻ: mẹo nhớ chi tiết có nhãn AI")
    # 3. khung xem nhanh: ẩn các nút viết lại / tìm lại
    pg.click("#ans [data-peekw]"); pg.wait_for_timeout(500)
    vis = pg.evaluate("[...document.querySelectorAll('#peek [data-memo], #peek .rfoot.rdone [data-rel], #peek [data-en=redo]')].filter(e => e.offsetParent).map(e => e.textContent.trim())")
    ok(not vis, "xem nhanh trong lượt ôn: không còn nút ↻ viết lại / tìm lại (%s)" % vis)
    ok(pg.locator("#peek #memosec .mnd").count() == 1, "xem nhanh: vẫn có mẹo nhớ chi tiết")
    nb = len(CALLS); pg.click("#peek [data-rel=one] >> nth=0"); pg.wait_for_timeout(1500)
    ok("Đang tìm" not in pg.inner_text("#peek") and "Đang viết word form" not in pg.inner_text("#peek"), "xem nhanh: bấm “Tìm từ liên quan bằng AI” xong thì vẽ lại, không quay mãi")
    pg.keyboard.press("Escape")
    # 4. hàng loạt ở 🤖 Bổ sung AI
    pg.evaluate("ks => ks.forEach(k => { delete AUTO[k].ai.memo; })", ks)
    pg.goto(BASE + "#/enrich/learned"); pg.wait_for_timeout(500)
    ok(pg.locator("#mcard [data-mj=start]").count() == 1 and "Viết lại mẹo nhớ cho" in pg.inner_text("#mcard"), "trang Bổ sung AI: có khối 💡 Mẹo nhớ chi tiết")
    pg.click("#mcard [data-mj=start]"); pg.wait_for_function("MJOB && !MJOB.running", timeout=15000); pg.wait_for_timeout(300)
    ok(pg.evaluate("ks => ks.every(k => AUTO[k].ai.memo)", ks) and pg.evaluate("MJOB.done") >= len(ks), "hàng loạt: viết xong %d từ" % pg.evaluate("MJOB.done"))
    # 5. điện thoại không tràn
    pg.set_viewport_size({"width": 390, "height": 844}); pg.goto(BASE + "#/w/" + k0); pg.wait_for_timeout(700)
    ok(pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "điện thoại: trang từ không tràn ngang")
    ok(not pe, "không lỗi JS " + "; ".join(pe[:2]))
    b.close()
print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT"); sys.exit(1 if errs else 0)
