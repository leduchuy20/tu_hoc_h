"""Test 📚 nghĩa gợi ý (12/12/2026): tối đa 4 nghĩa có nhãn từ loại + ví dụ; trang từ / khung xem nhanh tự viết, nút viết lại, hàng loạt ở 🤖 Bổ sung AI,
giữ “en” của nghĩa cũ. DeepSeek giả.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_sug.py"""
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
    if "NGHĨA GỢI Ý" in txt:
        CALLS.append([w for w, _ in rows]); n = len(CALLS)
        items = [{"word": w, "senses": [{"pos": p, "ipa": "/x/", "vi": "nghĩa %d.%d" % (n, j) if j else "nghĩa cũ", "cefr": "B1", "ex": "Ex %d with %s." % (j, w), "ex_vi": "Dịch %d" % j} for j, p in enumerate(["n", "v", "adj", "adv", "n"])]} for w, _ in rows]
    elif "MẸO NHỚ CHI TIẾT" in txt:
        items = [{"word": w, "hook": "chốt", "sound": "", "parts": "", "story": "s " + w, "tip": ""} for w, _ in rows]
    else:
        items = [{"word": w, "d": [{"gw": "", "def": "def of " + w, "lv": "B1"}]} for w, _ in rows]
    route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": json.dumps({"items": items})}}]}))
SETUP = """() => { const ws = WORDS.filter(w => !w.mine && w.s.length >= 1 && w.s[0][1]).slice(0, 5);
  ws.forEach((w, i) => { AUTO[w.k] = {w: w.w, at: 1, auto: 1, emoji: '🛋️', ai: {examples: [], mnemonic: 'm', memo: {v: 2, hook: 'h', sound: '', parts: '', story: 's', tip: ''}, senses: i ? [] : [{pos: 'n', ipa: '', vi: 'nghĩa cũ', en: 'old english def', cefr: ''}]}}; w.x = AUTO[w.k];
    EN[w.k] = {h: enSig(w), d: w.s.map(() => ['', 'a def', 'B1']), at: 1}; SRS[w.k] = {r: 3, i: 6, e: 2.4, l: 1, d: 0, n: 5}; });
  saveSRS(); localStorage.setItem('aikey:provider','deepseek'); localStorage.setItem('aikey:deepseek','sk-T'); localStorage.setItem('aikey:dsmodels','["deepseek-flash"]');
  return ws.map(w => w.k); }"""
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1280, "height": 900})
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body="")); ctx.route("https://api.deepseek.com/**", ds)
    pg = ctx.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
    pg.goto(BASE); pg.wait_for_timeout(600)
    ks = pg.evaluate(SETUP); pg.evaluate("clearSes()")
    k0 = ks[0]; pg.goto(BASE + "#/w/" + k0); pg.wait_for_timeout(1200)
    ss = pg.evaluate("k => AUTO[k].ai.senses", k0)
    ok(len(ss) == 4 and all(s["ex"] and s["pos"] for s in ss), "trang từ: AI viết tối đa 4 nghĩa, mỗi nghĩa có từ loại + ví dụ (%d nghĩa)" % len(ss))
    ok(ss[0]["en"] == "old english def", "giữ định nghĩa “en” của nghĩa cũ trùng chữ")
    ok(pg.locator("#sugsec .sgi").count() == 4 and pg.locator("#sugsec .sgi .pos").count() >= 4 and pg.locator("#sugsec .sgx").count() == 4, "trang từ: hiện 4 nghĩa có nhãn từ loại + câu ví dụ")
    ok(k0 in pg.evaluate("JSON.parse(localStorage.getItem('cloud:xdirty') || '[]')"), "đánh dấu chờ đồng bộ lên mây")
    pg.click("#sugsec [data-sug]"); pg.wait_for_timeout(1000)
    ok("nghĩa 2.1" in pg.inner_text("#sugsec"), "bấm ↻ viết lại → nghĩa gợi ý mới")
    # khung xem nhanh trong lượt ôn: tự viết, ẩn nút viết lại
    k1 = ks[1]
    pg.goto(BASE + "#/srs"); pg.wait_for_timeout(400)
    pg.evaluate("k => { SES.q.splice(SES.pos, 0, {w: KEY[k], nw: 0, dir: 'en'}); drawCard(); flip(); }", k1); pg.wait_for_timeout(300)
    pg.click("#ans [data-peekw]"); pg.wait_for_timeout(1500)
    ok(pg.locator("#peek #sugsec .sgi").count() == 4, "xem nhanh: tự viết nghĩa gợi ý và vẽ ngay trong khung")
    ok(not pg.locator("#peek #sugsec [data-sug]").is_visible(), "xem nhanh: ẩn nút ↻ viết lại")
    pg.keyboard.press("Escape")
    # hàng loạt
    pg.goto(BASE + "#/enrich/learned"); pg.wait_for_timeout(500)
    ok(pg.locator("#scard [data-sj=start]").count() == 1, "trang Bổ sung AI: có khối 📚 Nghĩa gợi ý")
    n0 = len(CALLS); pg.click("#scard [data-sj=start]"); pg.wait_for_function("SJOB && !SJOB.running", timeout=15000); pg.wait_for_timeout(300)
    ok(pg.evaluate("ks => ks.every(k => AUTO[k].ai.senses.length === 4)", ks) and len(CALLS) - n0 == 1, "hàng loạt: viết xong trong một lần gọi (%d lần)" % (len(CALLS) - n0))
    # sửa lỗi 12/12: AI trả ít nghĩa / không có “en” → không làm mất nghĩa AI cũ của từ tự thêm
    r = pg.evaluate("""() => { const old = [{pos:'adj', ipa:'', vi:'không đối thủ, vô song', en:'having no rival', cefr:'C1'}, {pos:'adj', ipa:'', vi:'không ai sánh bằng', en:'so good no one can compete', cefr:'B2'}, {pos:'adj', ipa:'', vi:'độc nhất, không gì bằng', en:'unique and unmatched', cefr:'C1'}];
      const m = sugMerge(old, normSenses([{pos:'adj', ipa:'/ʌnˈraɪvəld/', vi:'Vô song, không đối thủ', cefr:'C1', ex:'Her skill is unrivaled.', ex_vi:'…'}]));
      const m2 = sugMerge([{vi:'quỹ đạo, đường bay', en:'curved path'}, {vi:'đường phát triển, hướng đi', en:'way something develops'}], normSenses([{pos:'n', vi:'Quỹ đạo', ex:'x'}, {pos:'n', vi:'Đường hướng phát triển', ex:'y'}]));
      return {n: m.length, en: m.map(s => s.en), ex: m[0].ex, ipa: m[0].ipa, en2: m2.map(s => s.en), n2: m2.length}; }""")
    ok(r["n"] == 3 and r["en"] == ["having no rival", "so good no one can compete", "unique and unmatched"] and r["ex"] and r["ipa"], "AI trả 1 nghĩa → giữ đủ 3 nghĩa cũ + định nghĩa Anh – Anh (%s)" % r)
    ok(r["n2"] == 2 and r["en2"] == ["curved path", "way something develops"], "nghĩa viết khác chữ vẫn giữ “en” cũ (%s)" % r["en2"])
    ok("en:" in pg.evaluate("sugPrompt([KEY[%r]])" % k0) and "en" in pg.evaluate("SSCHEMA.properties.items.items.properties.senses.items.required"), "câu lệnh nghĩa gợi ý xin cả định nghĩa tiếng Anh")
    pg.set_viewport_size({"width": 390, "height": 844}); pg.goto(BASE + "#/w/" + k0); pg.wait_for_timeout(600)
    ok(pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "điện thoại: không tràn ngang")
    ok(not pe, "không lỗi JS " + "; ".join(pe[:2]))
    b.close()
print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT"); sys.exit(1 if errs else 0)
