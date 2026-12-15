"""Test Sổ từ vựng · 🔗 Từ liên quan (stv_rel.js, 07/12/2026) + 🔤 Word form (08/12/2026): khối 5 tab + khối Word form 3 tab ở trang từ, AI tự tìm khi thiếu, trang #/lienquan, đồng bộ mây.
DeepSeek + Supabase giả lập (sbmock.py). Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_rel.py"""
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
              "fam": [{"w": "wind", "pos": "verb", "vi": "quấn"}], "idi": [{"i": "let your hair down", "vi": "xả hơi, thả lỏng", "ex": "Let your hair down at the party."}],
              "wf": {"n": [{"w": w + "ing", "vi": "sự thư giãn", "ex": "A little " + w + "ing helps after work."}], "p": [], "v": [{"w": w, "vi": "thư giãn", "ex": "I like to " + w + " with music."}], "a": [], "r": [], "neg": [],
                     "inf": [{"k": "v2", "f": "unwound"}, {"k": "V3", "f": "unwound"}, {"k": "ing", "f": w + "ing"}, {"k": "xx", "f": "bỏ"}]}} for w in rows]
    route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": json.dumps({"items": items})}}]}))
sb = SB()
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1200, "height": 900}); sb.setup(ctx)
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
    ok(pg.locator("#wfw").count() == 1 and "Cài key AI" in pg.inner_text("#wfw") and pg.locator("#wfw .rtl").count() == 0, "🔤 Word form: chưa có dữ liệu, chưa key → nhắc cài key")
    # có key → dữ liệu cũ chưa có nghĩa → AI tự tìm lại
    pg.evaluate("localStorage.setItem('aikey:provider','deepseek'); localStorage.setItem('aikey:deepseek','sk-T'); localStorage.setItem('aikey:dsmodels','[\"deepseek-flash\"]')")
    pg.goto(BASE + "#/"); pg.goto(BASE + "#/w/" + k); pg.wait_for_timeout(1500)
    ok(len(reqs) == 1 and "thư giãn" in pg.inner_text("#relw .rp-syn") and "chung nhất" in pg.inner_text("#relw .rp-syn"), "có key: dữ liệu cũ chưa có nghĩa → AI tìm lại, hiện nghĩa + sắc thái")
    ok(k not in [x.lower() for x in pg.locator("#relw .rp-syn .rw").all_inner_texts()], "bỏ chính từ đó khỏi danh sách đồng nghĩa")
    pg.click("#relw .rtl-col"); ok("I " + k + " after work." in pg.inner_text("#relw .rp-col").replace("🔊", "").replace("  ", " ") and "sau giờ làm" in pg.inner_text("#relw .rp-col"), "collocation có nghĩa + câu ví dụ")
    pg.click("#relw .rtl-idi"); ok("let your hair down" in pg.inner_text("#relw .rp-idi") and "xả hơi" in pg.inner_text("#relw .rp-idi") and "at the party" in pg.inner_text("#relw .rp-idi"), "tab Thành ngữ: idiom + nghĩa + câu ví dụ")
    pg.click("#relw .rtl-fam"); ok("quấn" in pg.inner_text("#relw .rp-fam") and pg.locator("#relw .rp-fam .pos").first.inner_text() == "v", "họ từ có loại từ (verb → v) + nghĩa")
    # 🔤 Word form
    ok(pg.locator("#wfw .rtl").count() == 2 and pg.locator("#wfw .rp-tb").is_visible() and "sự thư giãn" in pg.inner_text("#wfw .rp-tb") and pg.locator("#wfw .wfw.me").count() == 1 and pg.locator("#wfw .wfq,#wfw input.wfin").count() == 0, "🔤 Word form: 2 tab (không có bài luyện), bảng dạng từ có nghĩa, đánh dấu chính từ này")
    ok("helps after work" in pg.inner_text("#wfw .rp-tb") and "with music" in pg.inner_text("#wfw .rp-tb") and pg.locator("#wfw .wfx .hl").count() == 2, "mỗi dạng từ có câu ví dụ, dạng từ được tô đậm trong câu")
    pg.click("#wfw .rtl-inf"); t = pg.inner_text("#wfw .rp-inf")
    ok("V2 · quá khứ" in t and "unwound" in t and "V3" in t and "bỏ" not in t, "tab Biến thể: V2 / V3 / V-ing (bỏ mục sai khoá)")
    ok(pg.evaluate("k => { const r = REL[k], s = r.wf; delete r.wf; const o = relOk(KEY[k]); r.wf = {n: [{w: 'x', vi: 'y'}], inf: []}; const o2 = relOk(KEY[k]); r.wf = s; return o === false && o2 === false && relOk(KEY[k]); }", k), "bản REL cũ chưa có word form / word form chưa có câu ví dụ → coi như thiếu (tìm lại)")
    pg.reload(); pg.wait_for_timeout(1000)
    ok(len(reqs) == 1 and "thư giãn" in pg.inner_text("#relw") and "sự thư giãn" in pg.inner_text("#wfw"), "tải lại: lấy từ IndexedDB, không gọi AI nữa")
    # 15/12/2026 (người dùng báo): khung xem nhanh “Chi tiết từ” (lượt ôn) — bấm tab Từ liên quan / Word form → trình duyệt focus ô radio ẩn,
    # cuộn .peek-in (overflow:hidden) → nội dung bị đẩy lên, nửa dưới trắng. Phải: không focus, .peek-in không cuộn, đúng tab.
    for tab in ["#relw .rtl-fam", "#relw .rtl-syn", "#wfw .rtl-inf"]:
        pg.evaluate("""k => peek(viewWord(k).replace(/^<div class="view([^"]*)">/, (m, c) => '<div class="peek-word' + c + '" data-k="' + k + '">'))""", k); pg.wait_for_timeout(300)   # giống [data-peekw] trong lượt ôn
        pg.evaluate("s => document.querySelector('#peek ' + s).scrollIntoView({ block: 'center' })", tab); pg.wait_for_timeout(100)
        pg.click("#peek " + tab); pg.wait_for_timeout(250)
        st = pg.evaluate("""s => { const pi = document.querySelector('#peek .peek-in'), lb = document.querySelector('#peek ' + s), ip = document.getElementById(lb.htmlFor);
          return { top: pi.scrollTop, left: pi.scrollLeft, act: document.activeElement.tagName + '.' + document.activeElement.className, on: ip.checked }; }""", tab)
        ok(st["top"] == 0 and st["left"] == 0 and not st["act"].startswith("INPUT") and st["on"], "xem nhanh: bấm tab %s → khung không bị đẩy lệch, không focus ô ẩn, đúng tab (%s)" % (tab, st))
    pg.screenshot(path="/tmp/peek_tab.png"); pg.evaluate("closePeek()")
    pg.click("#relfoot [data-rel=one]"); pg.wait_for_timeout(1200)
    ok(len(reqs) == 2, "↻ tìm lại → gọi AI lại")
    # từ không có dữ liệu → tự tìm
    k2 = pg.evaluate("WORDS.find(w => !w.mine && !w.x && !REL[w.k]).k"); pg.goto(BASE + "#/w/" + k2); pg.wait_for_timeout(1500)
    ok(len(reqs) == 3 and pg.locator("#relw .rr").count() >= 2, "từ chưa có gì → mở trang là AI tìm")
    # từ có trong khoá Word form → bảng theo khoá + link sang trang họ từ
    k3 = pg.evaluate("(WORDS.find(w => !w.mine && !REL[w.k] && wfFam(w.k) && wfFam(w.k).k !== w.k) || WORDS.find(w => wfFam(w.k))).k")
    pg.goto(BASE + "#/w/" + k3); pg.wait_for_timeout(1500)
    fam = pg.evaluate("k => wfFam(k)", k3)
    ok("{họ từ:" in reqs[-1] and fam["k"] in reqs[-1].split("{họ từ:")[1], "câu lệnh gửi kèm họ từ của khoá để AI viết ví dụ đúng các dạng đó")
    ok(pg.locator("#wfw a[href^='../word_form/word_form.html#/f/']").count() == 1 and all(x in pg.inner_text("#wfw .rp-tb") for x in (fam["n"] + fam["v"] + fam["a"])[:3]), "từ trong khoá Word form (%s → họ %s): bảng theo khoá + link Mở trang họ từ" % (k3, fam["k"]))
    # trang cả sổ
    pg.goto(BASE + "#/lienquan/month/5"); pg.wait_for_timeout(400)
    ok("Từ liên quan" in pg.inner_text("#app") and pg.locator("[data-rla=start]").count() == 1, "trang #/lienquan")
    pg.fill("#rellim", "20"); pg.click("[data-rla=start]"); pg.wait_for_timeout(3500)
    ok(pg.evaluate("MONW[5].filter(w => REL[w.k]).length") >= 20 and "xong" in pg.inner_text("#relprog") and all(len(re.findall(r"^\d+\. ", r, re.M)) <= 5 for r in reqs[4:]), "chạy theo lô (≤ 5 từ / lần gọi): " + pg.inner_text("#relprog").split("\n")[0])
    ok("#/lienquan" in pg.evaluate("viewHome()") and pg.locator("#nav .dd[data-g=so] a[data-r=lienquan]").count() == 1, "ô 🔗 trên Tổng quan + menu Sổ của tôi")
    # đồng bộ mây
    pg.evaluate("localStorage.setItem('cloud:sbcfg', JSON.stringify({url: 'https://gthtest.supabase.co', key: 'sb_publishable_TESTKEY'}))"); pg.goto(BASE + "#/"); pg.reload(); pg.wait_for_timeout(600)
    pg.wait_for_function("() => typeof GTHCloud !== 'undefined' && !GTHCloud.auth()", timeout=10000); pg.click("#cloudBadge"); pg.wait_for_selector("#gthLogin .gl-tabs [data-gl=up]", state="visible"); pg.click("#gthLogin .gl-tabs [data-gl=up]"); pg.wait_for_selector("#glPw2", state="visible"); pg.fill("#glEmail", "rel@test.vn"); pg.fill("#glPw", "matkhau1"); pg.fill("#glPw2", "matkhau1"); pg.click("#gthLogin .gl-go")
    try: pg.wait_for_function("() => GTHCloud.auth() && !JSON.parse(localStorage.getItem('cloud:rdirty') || '[]').length && Object.keys(REL).length > 0", timeout=15000)
    except Exception: pass
    pg.wait_for_timeout(1500)
    pg.wait_for_function("() => !!GTHCloud.auth()", timeout=10000)
    uid = sb.uid("rel@test.vn"); nloc = pg.evaluate("Object.keys(REL).length")
    ok(len(sb.docs(uid, "stvr")) == nloc and nloc >= 22, "đẩy lên mây: %d / %d" % (len(sb.docs(uid, "stvr")), nloc))
    c2 = b.new_context(viewport={"width": 390, "height": 844}); sb.setup(c2); c2.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    p2 = c2.new_page(); p2.on("pageerror", lambda e: pe.append("m: " + str(e)))
    p2.goto(BASE); p2.evaluate("localStorage.setItem('cloud:sbcfg', JSON.stringify({url: 'https://gthtest.supabase.co', key: 'sb_publishable_TESTKEY'}))"); p2.reload(); p2.wait_for_timeout(500)
    p2.click("#cloudBadge"); p2.fill("#glEmail", "rel@test.vn"); p2.fill("#glPw", "matkhau1"); p2.click("#gthLogin .gl-go")
    try: p2.wait_for_function("n => Object.keys(REL).length >= n", arg=nloc, timeout=15000)
    except Exception: pass
    ok(p2.evaluate("Object.keys(REL).length") == nloc, "máy thứ hai kéo về đủ")
    p2.goto(BASE + "#/w/" + k); p2.wait_for_timeout(500)
    ok("thư giãn" in p2.inner_text("#relw") and "sự thư giãn" in p2.inner_text("#wfw") and p2.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "điện thoại: thấy từ liên quan + word form, không tràn ngang")
    p2.locator("#wfw").screenshot(path="/tmp/wf_m.png")
    p2.locator("#relw").screenshot(path="/tmp/rel_m.png")
    pg.goto(BASE + "#/w/" + k); pg.wait_for_timeout(400); pg.locator(".card.wp").screenshot(path="/tmp/rel_d.png"); pg.locator("#wfw").screenshot(path="/tmp/wf_d.png")
    # 09/12/2026: đẩy hàng chờ theo gói nhỏ, lỗi giữa chừng không ghi lại các gói đã xong
    r = pg.evaluate("""async () => { const keep = lget('t:dk', null), sizes = []; let calls = 0;
      lput('t:dk', JSON.stringify(Array.from({length: 250}, (_, i) => 'k' + i)));
      const C = { docs: { push: async (coll, items) => { calls++; sizes.push(items.length); if (calls === 2) { const e = new Error('boom'); e.status = 503; throw e; } return items.length; } } };   // giả lớp STORE (GTHCloud.docs)
      let err = ''; try { await pushDirty(C, 't:dk', 'x', k => 'v' + k); } catch (e) { err = e.message; }
      const left = JSON.parse(lget('t:dk', '[]')); lput('t:dk', null); return { sizes, err, left: left.length, first: left[0] }; }""")
    ok(r["sizes"] == [100, 100] and r["err"] == "boom" and r["left"] == 150 and r["first"] == "k100", "đẩy theo gói ≤ 100 mục; gói lỗi giữa chừng → chỉ còn phần chưa gửi trong hàng chờ (%s)" % r)
    # máy chủ báo gửi quá nhiều (429): nhãn đỏ nói rõ, giãn thời gian thử lại (không gửi dồn), Đồng bộ ngay gửi được khi hết lỗi
    Q = [True, 0]
    def quota(rt):
        if not Q[0] or rt.request.method != "POST": return rt.fallback()
        Q[1] += 1; rt.fulfill(status=429, content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps({"code": "429", "message": "Too many requests"}))
    pg.context.route("https://gthtest.supabase.co/rest/v1/docs*", quota)
    pg.evaluate("Object.keys(REL).slice(0, 3).forEach(k => { REL[k].at = Date.now(); markSet(RD_K, k); })"); pg.wait_for_timeout(5000)
    n1 = Q[1]; pg.wait_for_timeout(4000); pg.evaluate("window.dispatchEvent(new Event('online')); markSet(RD_K, Object.keys(REL)[3])"); pg.wait_for_timeout(5000)
    ok(pg.evaluate("document.getElementById('cloudBadge').className") == "bad" and Q[1] - n1 == 0 and n1 >= 1, "429 → nhãn đỏ, không thử lại dồn dập kể cả khi có sự kiện online / ghi thêm (%d lần gửi trong 5 giây đầu, %d lần trong 9 giây sau)" % (n1, Q[1] - n1))
    pg.click("#cloudBadge"); pg.wait_for_timeout(150); t = pg.inner_text("#cloudPop")
    ok("quá nhiều" in t and "Đồng bộ ngay" in t, "bảng nhỏ: lý do (gửi quá nhiều) + nút Đồng bộ ngay")
    pg.locator("#cloudPop").screenshot(path="/tmp/cloud_quota.png")
    Q[0] = False; pg.click("#cloudPop [data-cp=save]")
    try: pg.wait_for_function("() => !JSON.parse(localStorage.getItem('cloud:rdirty') || '[]').length && GTHCloud.state() === 'saved'", timeout=10000)
    except Exception: pass
    ok(pg.evaluate("JSON.parse(localStorage.getItem('cloud:rdirty') || '[]').length") == 0 and pg.evaluate("document.getElementById('cloudBadge').className") == "ok", "hết lỗi → Đồng bộ ngay gửi nốt hàng chờ, nhãn xanh")
    # AI không trả word form → lưu bảng rỗng, không hỏi lại mỗi lần mở trang
    ok(pg.evaluate("(() => { const w = WORDS.find(x => !REL[x.k]); const ok1 = relSave(w, { word: w.w, syn: [{ w: 'calm', vi: 'bình tĩnh' }], ant: [], col: [], fam: [], idi: [] }); return ok1 && relOk(w); })()"), "AI không trả word form → vẫn tính là đủ (không gọi lại AI mỗi lần mở trang từ)")
    # tên model DeepSeek đã ngừng (deepseek-chat, 24/07/2026) còn lưu trong máy → bỏ qua, gọi deepseek-flash
    used = pg.evaluate("""async () => { const keep = [lget(DSK, ''), lget(DSM, ''), lget(DSMS, '')], f0 = window.fetch, seen = [];
      lput(DSK, 'sk-test'); lput(DSM, 'deepseek-chat'); lput(DSMS, JSON.stringify(['deepseek-chat', 'deepseek-reasoner', 'deepseek-flash']));
      window.fetch = async (u, o) => { const m = JSON.parse(o.body).model; seen.push(m); return new Response(JSON.stringify({ choices: [{ message: { content: '{"ok": true}' } }], usage: {} }), { status: 200, headers: { 'Content-Type': 'application/json' } }); };
      try { await dsJSON('x', 10, 0); } finally { window.fetch = f0; lput(DSK, keep[0] || null); lput(DSM, keep[1] || null); lput(DSMS, keep[2] || null); }
      return seen; }""")
    ok(used and used[0] == "deepseek-flash" and "deepseek-chat" not in used, "model DeepSeek đã ngừng trong máy → bỏ qua, dùng deepseek-flash (" + ",".join(used) + ")")
    ok(not pe, "không lỗi JS " + "; ".join(pe[:3]))
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
