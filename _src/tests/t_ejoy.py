"""Test Sổ từ vựng · từ nhập từ eJOY (04/12/2026): ngày “4/12 · eJOY”, thẻ mới chưa có loại từ / IPA, phần 📥 eJOY,
Bổ sung AI (DeepSeek giả lập) xin thêm loại từ + IPA cho từ eJOY và điền vào thẻ.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_ejoy.py"""
import json, re, sys
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
HUB = "http://localhost:8765/goc_tu_hoc/index.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1200, "height": 900})
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.route("https://fonts.gstatic.com/**", lambda r: r.abort())
    reqs = []
    def handle_ds(route):
        req = route.request; h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "content-type": "application/json"}
        if req.method == "OPTIONS": return route.fulfill(status=204, headers=h)
        if req.url.endswith("/models"): return route.fulfill(status=200, headers=h, body=json.dumps({"data": [{"id": "deepseek-flash"}]}))
        txt = json.loads(req.post_data)["messages"][-1]["content"]; reqs.append(txt)
        lines = re.findall(r"^\d+\. (.+?) — (.*)$", txt, re.M)
        items = []
        for w, rest in lines:
            thin = "[+nghĩa]" in rest
            vi = rest.split("[+nghĩa]")[0].split(";")[0].split(": ")[-1].strip()
            items.append({"word": w, "lemma": w, "cefr": "C1", "senses": [{"pos": "adj", "ipa": "/test-" + w.replace(" ", "-") + "/", "vi": vi, "cefr": "C1"}, {"pos": "n", "ipa": "/other/", "vi": "nghĩa khác hẳn", "cefr": "B2"}] if thin else [],
                          "examples": [{"en": f"Example with {w}.", "vi": "ví dụ"}], "collocations": [], "family": [], "parts": [], "synonyms": [], "antonyms": [], "confusables": [],
                          "note": "", "mnemonic": "nhớ " + w, "emoji": "🧩", "picturable": False, "image_query": ""})
        return route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": json.dumps({"items": items})}}], "usage": {"prompt_tokens": 100, "completion_tokens": 300}}))
    ctx.route("https://api.deepseek.com/**", handle_ds)
    pg = ctx.new_page(); cons = []; pg.on("pageerror", lambda e: cons.append(str(e)))
    pg.goto(BASE); pg.wait_for_timeout(400)
    di = pg.evaluate("DAYS.findIndex(d => d[3] === 'eJOY')")
    ok(di == 194 and pg.evaluate("dayLabel(%d)" % di) == "4/12 · eJOY", "có ngày eJOY: " + str(pg.evaluate("dayLabel(%d)" % di)))
    n = pg.evaluate("DAYW[%d].length" % di)
    ok(n > 1500, "ngày eJOY có %d từ (gồm cả từ cũ gặp lại)" % n)
    w = pg.evaluate("(() => { const w = KEY['penultimate']; return [w.s, w.first, w.ej]; })()")
    ok(w[0][0][:3] == ["", "", "Áp chót"] and w[1] == di, "từ mới penultimate: nghĩa eJOY, chưa có loại từ / IPA")
    ok(pg.evaluate("KEY['modest'].first") < di and di in pg.evaluate("KEY['modest'].days"), "từ cũ (modest) giữ tháng cũ, có thêm ngày eJOY")
    ok(pg.evaluate("!KEY['crumbl'] && !!KEY['crumble'] && !KEY['quo'] && !!KEY['status quo']"), "sửa crumbl → crumble, bỏ quo")
    ok(pg.evaluate("!KEY['grasped'] && !KEY['plateaus'] && !!KEY['grasp'] && KEY['grasp'].s.length >= 2"), "gộp dạng chia trùng (grasp / grasped)")
    ok(pg.evaluate("!KEY['declined'] && !!KEY['decline'] && KEY['harbour'].days.includes(%d) && !KEY['harbor']" % di), "dạng khác của từ đã có → thẻ cũ (declined → decline, harbor → harbour)")
    ok(pg.evaluate("KEY['plain'].s.every(s => !/rỏ/.test(s[2])) && !KEY['perceive'].s.some(s => /thay đổi căn bản/.test(s[2]))"), "đã sửa lỗi nghĩa (rỏ ràng, perceive)")
    ok(pg.evaluate("KEY['penultimate'].t.length === 0 && KEY['dispensable'].t.length > 0"), "gắn gốc từ cho từ mới (dispensable → pend / pens)")
    ok(pg.evaluate("!JSON.stringify(D.words).includes('**') && KEY.encyclopedia.ej.c.endsWith('…') && !(KEY.guarantee.ej || {}).c"), "bỏ chữ che **** của eJOY (câu quá ngắn thì bỏ câu)")
    said = pg.evaluate("""() => { const out = []; speechSynthesis.speak = u => out.push(u.text); speak('Does the job guarantee ************ now?'); return out[0]; }""")
    ok(said == "Does the job guarantee now?", "đọc câu không đọc dấu * (%s)" % said)
    # ngày ảo “4/12 · eJOY” (Tổng quan không còn lịch tháng từ 06/12/2026 — trang ngày vẫn mở được)
    di = pg.evaluate("DAYS.findIndex(d => d[3] === 'eJOY')"); pg.goto(BASE + "#/day/%d" % di); pg.wait_for_timeout(300)
    ok(pg.evaluate("dayLabel(%d)" % di) == "4/12 · eJOY" and "eJOY" in pg.inner_text("#app"), "ngày 4/12 · eJOY mở được")
    # trang từ
    pg.goto(BASE + "#/w/sluggish"); pg.wait_for_timeout(300)
    t = pg.inner_text(".wp")
    ok("📥 Từ eJOY của bạn" in t and "muggy" in t and "Câu ví dụ trong eJOY" in t, "trang từ mới: câu gặp + ví dụ eJOY")
    ok("4/12 · eJOY" in t, "ghi ngày 4/12 · eJOY")
    pg.goto(BASE + "#/w/adhere"); pg.wait_for_timeout(300)
    ok("Nghĩa bạn lưu trong eJOY: Tuân thủ" in pg.inner_text(".wp") and pg.evaluate("KEY['adhere'].s.length") == 1, "từ cũ: nghĩa eJOY khác chữ chỉ hiện ở trang từ, không thêm vào thẻ")
    # mặt sau thẻ: câu gặp eJOY khi chưa có phần AI
    pg.evaluate("() => { localStorage.removeItem('ses:stv'); SRS = { sluggish: { r: 1, i: 1, e: 2.5, l: 0, d: today() - 1 } }; saveSRS(); }")
    pg.goto(BASE + "#/srs"); pg.reload(); pg.wait_for_timeout(500)
    if pg.evaluate("SES.q[SES.pos].w.k") == "sluggish":
        pg.keyboard.press("Space"); pg.wait_for_timeout(200)
        ok("muggy" in pg.inner_text("#ans"), "mặt sau thẻ: câu gặp eJOY")
    else: ok(False, "thẻ đầu không phải sluggish")
    # Bổ sung AI (DeepSeek giả lập) cho 40 từ đầu của ngày eJOY
    pg.evaluate("localStorage.setItem('aikey:provider','deepseek'); localStorage.setItem('aikey:deepseek','sk-TEST'); localStorage.setItem('aikey:dsmodels','[\"deepseek-flash\"]')")
    pg.reload(); pg.wait_for_timeout(300)
    pg.evaluate("ws => { JOB = { words: ws.map(k => KEY[k]), img: false }; return runEnrich(JOB); }", ["penultimate", "sluggish", "modest", "the lure of", "grasp"])
    pg.wait_for_function("JOB && !JOB.running", timeout=20000); pg.wait_for_timeout(300)
    allp = "\n".join(reqs)
    ok("penultimate — 1) Áp chót [+nghĩa]" in allp and re.search(r"sluggish — [^\n]*\[\+nghĩa\] \(gặp trong câu: \"The weather was muggy", allp) is not None, "prompt: từ eJOY có [+nghĩa] + câu gặp")
    ok(re.search(r"modest — [^\n]*\[\+nghĩa\]", allp) is None, "từ PDF đã có IPA: không xin thêm nghĩa")
    s = pg.evaluate("KEY['penultimate'].s[0]")
    ok(s[0] == "adj" and s[1] == "/test-penultimate/", "điền loại từ + IPA vào thẻ: %s" % s[:2])
    ok(pg.evaluate("KEY['modest'].s[0][1]") == "/ˈmɑːdɪst/", "không đụng thẻ đã có IPA")
    pg.reload(); pg.wait_for_timeout(900)
    ok(pg.evaluate("KEY['penultimate'].s[0][0]") == "adj" and pg.evaluate("KEY['the lure of'].s[0][1]").startswith("/test-"), "sau khi tải lại vẫn có (lấy từ phần AI trong IndexedDB)")
    pg.goto(BASE + "#/w/penultimate"); pg.wait_for_timeout(400)
    t = pg.inner_text(".wp")
    ok("/test-penultimate/" in t and "Nghĩa AI gợi ý" in t and "nghĩa khác hẳn" in t, "trang từ: IPA + nghĩa AI gợi ý")
    # từ eJOY trùng từ bạn từng tự thêm (stv:mine): thành 1 thẻ, giữ tiến độ, lấy loại từ + IPA từ nghĩa bạn đã thêm
    pg.evaluate("""() => { const m = JSON.parse(localStorage.getItem('stv:mine') || '{}'); m.ephemeral = { w: 'ephemeral', at: Date.now() - 86400000, s: [['adj', '/ɪˈfem.ər.əl/', 'phù du, chóng tàn']], ok: true };
      localStorage.setItem('stv:mine', JSON.stringify(m)); const r = JSON.parse(localStorage.getItem('stv:srs') || '{}'); r.ephemeral = { r: 2, i: 6, e: 2.5, l: 0, d: today() + 3, n: 4 }; localStorage.setItem('stv:srs', JSON.stringify(r)); }""")
    pg.reload(); pg.wait_for_timeout(600)
    e = pg.evaluate("(() => { const w = KEY.ephemeral; return [!!w.mine, w.s[0][0], w.s[0][1], WORDS.filter(x => x.k === 'ephemeral').length, SRS.ephemeral.n, w.first]; })()")
    ok(e[:5] == [False, "adj", "/ɪˈfem.ər.əl/", 1, 4] and e[5] == di, "từ trùng với từ tự thêm: 1 thẻ, giữ tiến độ, có loại từ + IPA (%s)" % e)
    pg.goto(BASE + "#/enrich/day/%d" % di); pg.wait_for_timeout(300)
    ok("Bổ sung AI" in pg.inner_text("#app"), "trang bổ sung AI cho ngày eJOY")
    ok(not cons, "không lỗi JS " + "; ".join(cons[:3]))
    # điện thoại + tối
    m = b.new_context(viewport={"width": 390, "height": 844}, color_scheme="dark"); mp = m.new_page(); mc = []; mp.on("pageerror", lambda e: mc.append(str(e)))
    mp.goto(BASE); mp.evaluate("localStorage.setItem('stv:dark','true')"); mp.goto(BASE + "#/w/sluggish"); mp.reload(); mp.wait_for_timeout(500)
    mp.screenshot(path="/tmp/ej_word_m.png", full_page=True)
    mp.goto(BASE + "#/"); mp.wait_for_timeout(300); mp.screenshot(path="/tmp/ej_home_m.png")
    ok(not mc, "điện thoại không lỗi JS")
    # trang tổng: chương Tháng 12
    hp = m.new_page(); hp.goto(HUB); hp.wait_for_timeout(500)
    ok(hp.evaluate("CH.stv.some(c => c[0] === '12')"), "trang tổng có chương Tháng 12")
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
