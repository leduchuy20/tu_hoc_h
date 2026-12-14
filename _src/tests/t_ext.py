"""Test extension Chrome “Góc tự học — Tra từ” (thư mục extension/) + Sổ từ vựng nhận từ hộp thư đến.
Supabase giả (_src/supabase/tests/sbmock.py + Postgres / PostgREST cục bộ, xem _src/supabase/README.md) + DeepSeek giả; trang thử ext_test.html và so_tu_vung.html
phục vụ ở http://localhost:8765 (thư mục cha của goc_tu_hoc). Test chép extension ra thư mục tạm và thay cấu hình trong gen.js, không đụng bản thật.
10/12/2026: chuyển từ Firebase giả sang Supabase khi gỡ Firebase (giai đoạn 6b)."""
import sys, json, re, os, shutil
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "supabase", "tests"))
from sbmock import SB, KEY, totp
import uuid
sb = SB()
SRC = os.environ.get("GTH_EXT") or os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "extension")
EXT = "/tmp/gth_ext_test"; shutil.rmtree(EXT, ignore_errors=True); shutil.copytree(SRC, EXT)
g = open(EXT + "/gen.js", encoding="utf8").read(); g = re.sub(r'var GTH_CFG = \{.*?\};', 'var GTH_CFG = ' + json.dumps({"sb": {"url": sb.url, "key": KEY}, "pages": ""}) + ';', g, count=1, flags=re.S); open(EXT + "/gen.js", "w", encoding="utf8").write(g)
SITE = "http://localhost:8765/"; NB = SITE + "goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
WORD = {"word": "serendipity", "lemma": "serendipity", "found": True, "suggestion": "", "senses": [{"pos": "n", "ipa": "/ˌsɛrənˈdɪpɪti/", "vi": "sự tình cờ may mắn", "en": "finding good things by chance", "cefr": "C1"}],
  "context_vi": "một sự tình cờ may mắn", "examples": [{"en": "Meeting her was pure serendipity.", "vi": "Gặp cô ấy hoàn toàn là tình cờ may mắn."}], "collocations": ["pure serendipity"], "family": [{"w": "serendipitous", "pos": "adj", "vi": "tình cờ may mắn"}],
  "parts": [], "synonyms": [{"w": "chance", "vi": "sự tình cờ", "note": "trung tính"}, "fluke"], "antonyms": [{"w": "misfortune", "vi": "điều không may", "note": ""}], "idioms": [{"i": "a happy accident", "vi": "một sự tình cờ may mắn", "ex": "The discovery was a happy accident."}], "confusables": [], "note": "Danh từ không đếm được.", "mnemonic": "Serendip = tên cũ của Sri Lanka", "emoji": "🍀", "image_query": "lucky find", "picturable": False,
  "forms": {"n": [{"w": "serendipity", "vi": "sự tình cờ may mắn", "ex": "Meeting her was pure serendipity."}], "p": [], "v": [], "a": [{"w": "serendipitous", "vi": "tình cờ may mắn", "ex": "It was a serendipitous discovery."}], "r": [{"w": "serendipitously", "vi": "một cách tình cờ", "ex": "We met serendipitously in Paris."}], "neg": [],
            "inf": []}}
STREAM = dict(WORD, word="stream", lemma="stream", senses=[{"pos": "n", "ipa": "/striːm/", "vi": "dòng suối", "en": "a small river", "cefr": "B1"}], context_vi="dòng suối")
TR = {"vi": "Uỷ ban hoãn quyết định vì vài thành viên vắng mặt. Họ sẽ họp lại vào tuần sau.", "words": [{"w": "postpone", "pos": "v", "vi": "hoãn lại"}, {"w": "committee", "pos": "n", "vi": "uỷ ban"}, {"w": "stream", "pos": "n", "vi": "dòng"}, {"w": "quorum", "pos": "n", "vi": "số đại biểu tối thiểu"}]}
# 14/12/2026: bôi đen dạng chia → phần đầy đủ theo dạng gốc; Sổ tự viết lại thẻ cũ bị lệch dạng (await ← awaits, formality ← formalities)
LEM = {"mediating": dict(WORD, word="mediating", lemma="mediate", senses=[{"pos": "v", "ipa": "/ˈmiːdieɪtɪŋ/", "vi": "đang làm trung gian", "en": "", "cefr": ""}], context_vi="làm trung gian (kết nối)", examples=[{"en": "He is mediating the talks.", "vi": "Anh ấy đang làm trung gian cho cuộc đàm phán."}]),
       "mediate": dict(WORD, word="mediate", lemma="mediate", senses=[{"pos": "v", "ipa": "/ˈmiːdieɪt/", "vi": "làm trung gian, hòa giải", "en": "to try to end a disagreement", "cefr": "C1"}], context_vi="", examples=[{"en": "The UN agreed to mediate between the two sides.", "vi": "Liên Hợp Quốc đồng ý làm trung gian giữa hai bên."}], collocations=[{"c": "mediate a dispute", "vi": "hòa giải tranh chấp", "ex": "She was asked to mediate the dispute."}], emoji="🤝"),
       "await": dict(WORD, word="await", lemma="await", senses=[{"pos": "v", "ipa": "/əˈweɪt/", "vi": "chờ đợi", "en": "to wait for", "cefr": "B2"}], context_vi="", examples=[{"en": "We await your reply.", "vi": "Chúng tôi chờ hồi âm của bạn."}], emoji="⏳"),
       # AI đoán sai dạng gốc: savings → saving (từ trong danh sách cố định), building → build (nút “tra đúng chữ”)
       "savings": dict(WORD, word="savings", lemma="saving", senses=[{"pos": "n", "ipa": "/ˈseɪvɪŋz/", "vi": "tiền tiết kiệm", "en": "money saved", "cefr": "B1"}], context_vi="tiền tiết kiệm", examples=[{"en": "She spent all her savings on a car.", "vi": "Cô ấy tiêu hết tiền tiết kiệm vào chiếc xe."}]),
       "building": dict(WORD, word="building", lemma="build", senses=[{"pos": "n", "ipa": "/ˈbɪldɪŋ/", "vi": "toà nhà", "en": "a structure with walls and a roof", "cefr": "A1"}], context_vi="toà nhà", examples=[{"en": "The building has ten floors.", "vi": "Toà nhà có mười tầng."}]),
       "build": dict(WORD, word="build", lemma="build", senses=[{"pos": "v", "ipa": "/bɪld/", "vi": "xây dựng", "en": "to make by putting parts together", "cefr": "A2"}], context_vi="", examples=[{"en": "They plan to build a bridge.", "vi": "Họ định xây một cây cầu."}]),
       # DeepSeek trả phần đầy đủ sai cấu trúc (không theo mẫu) → 0 nghĩa: không lưu, thẻ dùng nghĩa bản nhanh
       "suggests": dict(WORD, word="suggests", lemma="suggest", senses=[{"pos": "v", "ipa": "/səɡˈdʒests/", "vi": "gợi ý, đề nghị", "en": "", "cefr": ""}, {"pos": "v", "ipa": "", "vi": "cho thấy, ngụ ý", "en": "", "cefr": ""}], context_vi="cho thấy, gợi ý rằng", examples=[{"en": "The data suggests a link.", "vi": "Dữ liệu cho thấy có mối liên hệ."}]),
       "suggest": {"entry": {"headword": "suggest", "meanings": [{"type": "verb", "meaning_vi": "gợi ý"}]}},
       "formality": dict(WORD, word="formality", lemma="formality", senses=[{"pos": "n", "ipa": "/fɔːrˈmæləti/", "vi": "thủ tục", "en": "a thing done only for form", "cefr": "C1"}], context_vi="", examples=[{"en": "The interview is just a formality.", "vi": "Buổi phỏng vấn chỉ là thủ tục."}])}
prompts = []
def ds(route):
    if route.request.method == "OPTIONS": return route.fulfill(status=204, headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*"})
    b = json.loads(route.request.post_data); p = b["messages"][-1]["content"]; prompts.append(p)
    m = re.search(r'tiếng Anh:? "([^"]+)"', p); w = m.group(1) if m else ""
    IDI = dict(WORD, word="kill two birds with one stone", lemma="kill two birds with one stone", senses=[{"pos": "idiom", "ipa": "", "vi": "một mũi tên trúng hai đích", "en": "achieve two things with one action", "cefr": "B2"}], context_vi="một công đôi việc")
    if "Lưu ý: đây là một nhóm nhiều chữ" in p and w.lower() == "we sat by the river": res = dict(WORD, word=w, lemma=w, found=False, suggestion="", senses=[])
    elif w == "kill two birds with one stone": res = IDI
    elif w in LEM: res = LEM[w]
    else: res = TR if p.startswith("Dịch đoạn") else STREAM if w == "stream" else WORD if w in ("serendipity", "") else dict(WORD, word=w, lemma=w, context_vi="", senses=[{"pos": "n", "ipa": "", "vi": "nghĩa của " + w, "en": "", "cefr": ""}])
    if p.startswith("Tra nhanh") and "senses" in res:   # câu lệnh ngắn: trả bản rút gọn
        if "mệnh đề bình thường" in p and w.lower() == "we sat by the river": res = dict(res, found=False)
        ctxm = re.search(r'trong câu: "([^"]+)"', p)
        same = None
        if "Sổ của người học đã ghi nghĩa" in p and w == "stream":
            if "stream the match" in p: res = dict(res, context_vi="phát trực tuyến"); same = False; cpos = "v"
            else: same = True
        res = {"found": res.get("found", True), "suggestion": "", "lemma": res["lemma"], "ipa": (res["senses"] or [{}])[0].get("ipa", ""), "context_vi": res.get("context_vi", "") if ctxm else "",
               "senses": [{"pos": x["pos"], "vi": x["vi"]} for x in res["senses"]], "example": (res.get("examples") or [{"en": "", "vi": ""}])[0]}
        if same is not None: res["same"] = same
        if same is False: res["context_pos"] = "v"
    route.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps({"choices": [{"message": {"content": json.dumps(res, ensure_ascii=False)}}], "usage": {"prompt_tokens": 500, "completion_tokens": 300}}))
UID = str(uuid.uuid4())
sb.users["me@test.vn"] = {"id": UID, "email": "me@test.vn", "pw": "matkhau1", "confirmed": True}
cur = sb.db.cursor(); cur.execute("insert into auth.users (id, email) values (%s, %s)", (UID, "me@test.vn"))
def kvput(uid, k, v): cur.execute("insert into public.kv (user_id, k, v, h) values (%s, %s, %s, 'x')", (uid, k, v))
kvput(UID, "aikey:provider", "deepseek"); kvput(UID, "aikey:deepseek", "sk-test-123")
kvput(UID, "stv:srs", json.dumps({"stream": {"r": 2, "i": 6, "e": 2.5, "l": 0, "d": 99999}}))
LEGACY = {"await": {"w": "await", "at": 2, "up": 2, "s": [["v", "/əˈweɪts/", "chờ đợi, đang chờ"]], "ctx": "Danger awaits them.", "lemma": "await", "src": "ext", "emoji": "⏳",
             "ai": {"word": "awaits", "lemma": "await", "found": True, "senses": [{"pos": "v", "ipa": "/əˈweɪts/", "vi": "chờ đợi, đang chờ"}], "examples": [{"en": "A surprise awaits you.", "vi": "Một bất ngờ đang chờ bạn."}],
                    "context_vi": "đang chờ phía trước", "memo": {"v": 2, "hook": "A-wait: cứ chờ mãi"}, "mnemonic": "A-wait", "emoji": "⏳"}},
          "formality": {"w": "formality", "at": 3, "up": 3, "s": [["n", "/fɔːrˈmælətiz/", "thủ tục (tôi tự sửa)"]], "ctx": "Not just formalities.", "lemma": "formality", "src": "ext",
             "ai": {"word": "formalities", "lemma": "formality", "found": True, "senses": [{"pos": "n", "ipa": "/fɔːrˈmælətiz/", "vi": "thủ tục hình thức"}], "examples": [{"en": "Skip the formalities.", "vi": "Bỏ qua thủ tục."}], "context_vi": "thủ tục cho có"}}}
kvput(UID, "stv:mine", json.dumps(dict({"brainstorm": {"w": "brainstorm", "at": 1, "s": [["v", "", "động não"]]}}, **LEGACY)))
def inbox():
    c = sb.db.cursor(); c.execute("select id, data from public.inbox where user_id = %s", (UID,)); return {r[0]: r[1] for r in c.fetchall()}
kvreads = lambda: len([x for x in sb.calls if x[1] == "/rest/v1/kv"])
prof = "/tmp/gth_ext_prof"; shutil.rmtree(prof, ignore_errors=True)
with sync_playwright() as p:
    c = p.chromium.launch_persistent_context(prof, channel="chromium", headless=True, viewport={"width": 1200, "height": 900}, args=["--disable-extensions-except=" + EXT, "--load-extension=" + EXT])
    sb.setup(c)
    c.route("https://api.deepseek.com/**", ds); c.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    sw = c.service_workers[0] if c.service_workers else c.wait_for_event("serviceworker", timeout=10000)
    eid = sw.url.split("/")[2]; cons = []
    ok(sw.evaluate("GTH_CFG.sb && GTH_CFG.sb.url") == sb.url and sw.evaluate("Object.keys(GTH_WORDS).length") > 5000, "service worker: cấu hình + %d từ trong sổ" % sw.evaluate("Object.keys(GTH_WORDS).length"))
    ok(sw.evaluate("aiPrompt('x', 'ctx').includes('Bạn là từ điển Anh – Việt')"), "câu lệnh AI chép từ stv_add.js")
    sw.evaluate("ST.set('opt', { pages: %s })" % json.dumps(NB))
    sw.evaluate("ST.set('dev', { test: 1 })")   # test: shadow DOM “open” để Playwright đọc được khung tra
    # --- popup: đăng nhập
    pp = c.new_page(); pp.on("pageerror", lambda e: cons.append("popup: " + str(e)))
    pp.goto(f"chrome-extension://{eid}/popup.html"); pp.wait_for_timeout(300)
    ok(pp.locator("#em").count() == 1, "popup: form đăng nhập")
    pp.fill("#em", "me@test.vn"); pp.fill("#pw", "sai"); pp.click("#in"); pp.wait_for_timeout(500)
    ok("Sai email hoặc mật khẩu" in pp.inner_text("#acc"), "đăng nhập sai → báo lỗi tiếng Việt")
    pp.fill("#pw", "matkhau1"); pp.click("#in"); pp.wait_for_timeout(1200)
    t = pp.inner_text("#acc")
    ok("me@test.vn" in t and "DeepSeek ✓" in t and "key lấy từ Sổ từ vựng" in t and "3 từ của tôi" in t, "đăng nhập → lấy key DeepSeek + từ của tôi từ Supabase")
    ok(sw.evaluate("ST.get('keys').then(k => k.deepseek)") == "sk-test-123", "key lưu trong chrome.storage (không cần nhập lại)")
    # --- trang web: bôi đen → nút 📒 → khung tra
    pg = c.new_page(); pg.on("pageerror", lambda e: cons.append(str(e)))
    pg.goto(SITE + "goc_tu_hoc/_src/tests/ext_test.html"); pg.wait_for_timeout(400)
    def select(sel, word=None):
        pg.evaluate("""([sel, w]) => { const el = document.querySelector(sel), tn = el.firstChild, t = tn.textContent, i = w ? t.indexOf(w) : 0, r = document.createRange();
          r.setStart(tn, i); r.setEnd(tn, w ? i + w.length : t.length); const s = getSelection(); s.removeAllRanges(); s.addRange(r);
          const b = r.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, clientX: b.right, clientY: b.bottom, detail: 1 })); }""", [sel, word])
        pg.wait_for_timeout(150)
    select("#p1", "serendipity")
    ok(pg.locator("gth-tra .fab").count() == 1, "bôi đen từ → hiện nút 📒")
    pg.click("gth-tra .fab"); pg.wait_for_timeout(800)
    ok(pg.evaluate("(()=>{const g=document.querySelector('gth-tra').shadowRoot.querySelector('.gth'),c=getComputedStyle(g);return c.scrollbarGutter.startsWith('stable') && c.scrollbarWidth==='thin'})()"), "khung tra chừa sẵn chỗ thanh cuộn → không hẹp lại khi thanh cuộn hiện")
    t = pg.inner_text("gth-tra .gth")
    ok("sự tình cờ may mắn" in t and "nghĩa trong câu" in t and "Chưa có trong sổ" in t and "Thêm “serendipity” vào sổ" in t, "khung tra: nghĩa, nghĩa trong câu, chưa có trong sổ, nút Thêm")
    ok(any("Finding that old book in the attic was pure serendipity." in x for x in prompts), "gửi kèm câu chứa từ cho AI")
    ok(any(x.startswith("Tra nhanh") and "serendipity" in x for x in prompts) and any(x.startswith("Bạn là từ điển") and '"serendipity"' in x for x in prompts), "tra 2 bước: câu lệnh ngắn + câu lệnh đầy đủ chạy song song")
    ok("Xem thêm" in t or "mẹo nhớ" in t.lower(), "phần đầy đủ tới → thẻ có mục Xem thêm")
    ok(pg.locator("gth-tra .rel .rtl").count() == 5 and "sự tình cờ" in pg.inner_text("gth-tra .rel .rp-syn") and "fluke" in pg.inner_text("gth-tra .rel .rp-syn"), "🔗 Từ liên quan 5 tab: đồng nghĩa có nghĩa (dạng mới) + dạng cũ chỉ có chữ")
    # 10/12/2026: bấm tab không được focus ô radio ẩn (focus làm trang có body overflow:hidden như Gemini bị cuộn, nửa dưới đen)
    pg.evaluate("() => { document.documentElement.style.overflow = 'hidden'; document.body.style.overflow = 'hidden'; }"); y0 = pg.evaluate("[scrollX, scrollY, document.scrollingElement.scrollTop]")
    pg.click("gth-tra .rel .rtl-ant"); pg.wait_for_timeout(150)
    fo = pg.evaluate("(() => { const r = document.querySelector('gth-tra').shadowRoot, a = r.activeElement; return [a ? a.tagName + '.' + a.className : '', r.querySelector('.rel input.rti-ant').checked]; })()")
    ok(not fo[0].startswith("INPUT") and fo[1] and pg.evaluate("[scrollX, scrollY, document.scrollingElement.scrollTop]") == y0, "bấm tab Trái nghĩa: chọn đúng tab, không focus ô ẩn, trang không bị cuộn " + str(fo))
    pg.evaluate("() => { document.documentElement.style.overflow = ''; document.body.style.overflow = ''; }")
    pg.click("gth-tra .rel .rtl-col"); pg.wait_for_timeout(100)
    ok(pg.locator("gth-tra .rel .rp-col").is_visible() and "pure serendipity" in pg.inner_text("gth-tra .rel .rp-col"), "bấm tab Cụm hay dùng")
    pg.click("gth-tra .rel .rtl-idi"); pg.wait_for_timeout(100)
    ok("a happy accident" in pg.inner_text("gth-tra .rel .rp-idi") and "happy accident." in pg.inner_text("gth-tra .rel .rp-idi"), "tab Thành ngữ: idiom + nghĩa + ví dụ")
    pg.click("gth-tra .rel .rtl-fam"); pg.wait_for_timeout(100)
    ok("serendipitous" in pg.inner_text("gth-tra .rel .rp-fam") and "tình cờ may mắn" in pg.inner_text("gth-tra .rel .rp-fam"), "tab Họ từ có nghĩa")
    pg.locator("gth-tra .gth").screenshot(path="/tmp/ext_rel.png")
    # 🔤 word form
    ok(pg.locator("gth-tra .wfb .rtl").count() == 2 and "serendipitous" in pg.inner_text("gth-tra .wfb .rp-tb") and "một cách tình cờ" in pg.inner_text("gth-tra .wfb .rp-tb") and pg.locator("gth-tra .wfb .wfw.me").count() == 1, "🔤 Word form: bảng dạng từ + nghĩa, đánh dấu chính từ này")
    ok("off" in pg.locator("gth-tra .wfb .rtl-inf").get_attribute("class") and pg.locator("gth-tra .wfb .rtl").count() == 2 and pg.locator("gth-tra .wfb input.wfin").count() == 0, "2 tab (không có bài luyện); không có biến thể → tab Biến thể mờ")
    t = pg.inner_text("gth-tra .wfb .rp-tb")
    ok("serendipitous discovery" in t and "met serendipitously" in t and pg.locator("gth-tra .wfb .wfx b").count() == 3, "mỗi dạng từ có câu ví dụ, dạng từ tô đậm trong câu")
    pg.locator("gth-tra .wfb").screenshot(path="/tmp/ext_wf.png")
    ok(sw.evaluate("lookup('happily', '')")["wfam"]["k"] == "happiness" and sw.evaluate("wfFam('UNHAPPY').k") == "happiness", "từ thuộc khoá Word form → gắn họ từ (wfam) để vẽ bảng theo khoá")
    n0 = len(prompts); sw.evaluate("MEM.clear()")
    r = sw.evaluate("lookup('serendipity', 'Finding that old book in the attic was pure serendipity.')")
    ok(len(prompts) == n0 and r["full"] and r["ai"]["mnemonic"], "tra lại (kể cả sau khi extension khởi động lại): lấy từ bộ nhớ, không gọi AI")
    r = sw.evaluate("lookup('serendipity', 'It was serendipity that we met.')")
    ok(len(prompts) == n0 + 1 and prompts[-1].startswith("Tra nhanh") and r["full"], "cùng từ, câu khác: chỉ gọi câu lệnh ngắn, phần đầy đủ lấy từ bộ nhớ")
    # 13/12/2026: nút Cambridge ↗ cạnh phiên âm → mở tab Cambridge Dictionary của từ (dạng gốc)
    ok(pg.locator("gth-tra .hd .sub .camb").count() == 1 and "Cambridge" in pg.inner_text("gth-tra .hd .sub .camb"), "thẻ tra có nút Cambridge ↗ ở dòng phiên âm")
    sw.evaluate("(() => { self.__TC = chrome.tabs.create; self.__TABS = []; chrome.tabs.create = o => { self.__TABS.push(o.url); return Promise.resolve({}); }; })()")   # sandbox không ra mạng → ghi lại địa chỉ tab định mở
    pg.click("gth-tra .camb"); pg.wait_for_timeout(400)
    ok(sw.evaluate("self.__TABS") == ["https://dictionary.cambridge.org/dictionary/english/serendipity"], "bấm Cambridge → mở tab mới đúng trang từ (%s)" % sw.evaluate("self.__TABS"))
    sw.evaluate("H.openCamb({ w: 'Look Up sth / sb' })")
    ok(sw.evaluate("self.__TABS[1]") == "https://dictionary.cambridge.org/dictionary/english/look-up", "cụm từ: bỏ sth / sb, nối bằng gạch ngang như Sổ (%s)" % sw.evaluate("self.__TABS[1]"))
    sw.evaluate("(() => { chrome.tabs.create = self.__TC; })()")
    pg.click("gth-tra [data-act=add]"); pg.wait_for_timeout(700)
    ib = inbox()
    ok("Đã gửi “serendipity” vào sổ" in pg.inner_text("gth-tra .gth") and len(ib) == 1, "Thêm → ghi vào hộp thư đến trên Supabase")
    it = list(ib.values())[0]
    ok(it["w"] == "serendipity" and it["act"] == "add" and it["ctx"].startswith("Finding that old book") and it["url"].endswith("_src/tests/ext_test.html") and json.loads(it["ai"])["senses"][0]["vi"] == "sự tình cờ may mắn", "hộp thư: từ, câu gặp, nguồn, phần AI")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
    ok(pg.locator("gth-tra .gth").count() == 0, "Esc đóng khung")
    # 14/12/2026: bôi đen dạng chia “mediating” → thẻ “mediate”, phần đầy đủ (ví dụ, collocation…) tra theo dạng gốc
    n0 = len(prompts); select("#p8", "mediating"); pg.click("gth-tra .fab"); pg.wait_for_timeout(1500)
    pr = prompts[n0:]
    ok(any(x.startswith("Tra nhanh") and '"mediating"' in x for x in pr) and any(x.startswith("Bạn là từ điển") and '"mediate"' in x for x in pr) and not any(x.startswith("Bạn là từ điển") and '"mediating"' in x for x in pr),
       "dạng chia: bản nhanh tra “mediating”, phần đầy đủ tra dạng gốc “mediate” (không gọi AI cho “mediating”)")
    t = pg.evaluate("document.querySelector('gth-tra').shadowRoot.querySelector('.gth').textContent")
    ok("gốc: mediate" in t and "/ˈmiːdieɪtɪŋ/" in t and "làm trung gian (kết nối)" in t and "The UN agreed to mediate" in t and "mediate a dispute" in t and "He is mediating the talks" not in t,
       "thẻ tra: phiên âm của chữ bôi đen, nghĩa trong câu, ví dụ + collocation của dạng gốc")
    ok("Thêm “mediate” vào sổ" in pg.inner_text("gth-tra .gth"), "nút Thêm dùng dạng gốc")
    pg.click("gth-tra [data-act=add]"); pg.wait_for_timeout(700)
    it = [v for v in inbox().values() if v["w"] == "mediate"]; ai = json.loads(it[0]["ai"]) if it else {}
    ok(it and ai.get("word") == "mediate" and ai["senses"][0]["ipa"] == "/ˈmiːdieɪt/" and ai["examples"][0]["en"].startswith("The UN agreed to mediate") and ai.get("context_vi") == "làm trung gian (kết nối)" and "mediating relationships" in it[0]["ctx"],
       "hộp thư: thẻ “mediate”, phần AI của dạng gốc, nghĩa trong câu + câu gặp giữ nguyên")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
    # 14/12/2026 (2): từ có đuôi nhưng là mục từ riêng — quy tắc lemma trong câu lệnh, danh sách cố định, nút “tra đúng chữ”
    ok(any(x.startswith("Tra nhanh") and "mục từ trong từ điển ứng với nghĩa TRONG CÂU" in x and "goods (hàng hoá, không phải good)" in x for x in prompts), "câu lệnh tra nhanh có quy tắc lemma (chỉ đưa về dạng gốc khi là dạng chia cùng nghĩa)")
    ok(sw.evaluate("keepW('Goods') && keepW('savings') && !keepW('building') && !keepW('studies')"), "danh sách cố định: goods, savings… (không gồm từ hai mặt như building)")
    ok(sw.evaluate("status('goods').then(s => s && s.k)") == "goods" and sw.evaluate("status('savings').then(s => s && s.k)") is None, "từ riêng: chỉ tìm đúng chữ trong sổ (không tìm “saving”, “good”)")
    n0 = len(prompts); select("#p9", "savings"); pg.click("gth-tra .fab"); pg.wait_for_timeout(1500)
    pr = prompts[n0:]; t = pg.evaluate("document.querySelector('gth-tra').shadowRoot.querySelector('.gth').textContent")
    ok(any(x.startswith("Bạn là từ điển") and '"savings"' in x for x in pr) and not any('"saving"' in x for x in pr) and "gốc:" not in t and "Thêm “savings” vào sổ" in t and "tiền tiết kiệm" in t,
       "“savings” (danh sách cố định): AI bảo gốc “saving” vẫn giữ nguyên, phần đầy đủ + thẻ = “savings”")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
    n0 = len(prompts); select("#p10", "building"); pg.click("gth-tra .fab"); pg.wait_for_timeout(1500)
    t = pg.evaluate("document.querySelector('gth-tra').shadowRoot.querySelector('.gth').textContent")
    ok("gốc: build" in t and "tra đúng chữ “building”" in t and any(x.startswith("Bạn là từ điển") and '"build"' in x for x in prompts[n0:]), "AI đoán sai (building → build): đầu thẻ hiện “gốc: build” + nút “tra đúng chữ “building””")
    pg.screenshot(path="/tmp/ext_keepw.png")
    n0 = len(prompts); pg.click("gth-tra [data-act=keepw]"); pg.wait_for_timeout(1500)
    t = pg.evaluate("document.querySelector('gth-tra').shadowRoot.querySelector('.gth').textContent")
    ok("gốc:" not in t and "toà nhà" in t and "The building has ten floors" in t and "Thêm “building” vào sổ" in t and any(x.startswith("Bạn là từ điển") and '"building"' in x for x in prompts[n0:]) and not any(x.startswith("Tra nhanh") for x in prompts[n0:]),
       "bấm “tra đúng chữ”: thẻ + phần đầy đủ của “building”, không còn báo có trong sổ (build), dùng lại bản tra nhanh đã có")
    pg.click("gth-tra [data-act=add]"); pg.wait_for_timeout(700)
    it = [v for v in inbox().values() if v["w"] == "building"]; ai = json.loads(it[0]["ai"]) if it else {}
    ok(it and ai.get("word") == "building" and ai.get("lemma") == "building" and ai["senses"][0]["vi"] == "toà nhà", "hộp thư: thẻ “building” đúng chữ, lemma giữ nguyên (Sổ không coi là thẻ lệch dạng)")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
    # 14/12/2026 (3): phần đầy đủ hỏng (DeepSeek trả sai cấu trúc → 0 nghĩa) — người dùng gặp với “suggests” → thẻ “suggest” trống
    ok(sw.evaluate("!fullOk({ found: true, senses: [], forms: null }) && fullOk({ found: true, senses: [{ vi: 'x' }], forms: null })"), "bản phần đầy đủ không có nghĩa bị coi là hỏng (kể cả bản đã lưu từ trước → tra lại)")
    n0 = len(prompts); select("#p11", "suggests"); pg.click("gth-tra .fab"); pg.wait_for_timeout(1800)
    t = pg.evaluate("document.querySelector('gth-tra').shadowRoot.querySelector('.gth').textContent")
    ok(any(x.startswith("Bạn là từ điển") and '"suggest"' in x and "Chỉ trả về đúng một khối JSON" in x for x in prompts[n0:]), "phần đầy đủ gửi kèm mẫu JSON (như trang Thêm từ)")
    ok("cho thấy, gợi ý rằng" in t and "gợi ý, đề nghị" in t and "The data suggests a link." in t, "AI trả sai cấu trúc → thẻ vẫn có nghĩa + ví dụ của bản tra nhanh (không trống)")
    ok(not sw.evaluate("cget('f:suggest').then(c => !!c)"), "bản hỏng không được lưu vào bộ nhớ (lần sau tra lại)")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
    # từ đã có trong sổ (đang học) → Ôn hôm nay
    select("#p2", "stream"); pg.click("gth-tra .fab"); pg.wait_for_timeout(800)
    t = pg.inner_text("gth-tra .gth")
    ok("Đang học" in t and "Sổ của bạn ghi" in t and pg.locator("gth-tra [data-act=due]").count() == 1, "từ đã có: báo Đang học + nghĩa trong sổ + nút Ôn hôm nay")
    pg.click("gth-tra [data-act=due]"); pg.wait_for_timeout(600)
    ok(any(v["act"] == "due" and v["w"] == "stream" for v in inbox().values()), "Ôn hôm nay → hộp thư act=due")
    ok("Dòng chảy" in (sw.evaluate("status('stream').then(s => s.vi)") or "") and "khác" not in t, "nghĩa trong câu trùng nghĩa sổ → không cảnh báo")
    pg.keyboard.press("Escape")
    # nghĩa trong câu KHÁC nghĩa sổ đã ghi → thêm nghĩa vào thẻ cũ
    select("#p7", "stream"); pg.click("gth-tra .fab"); pg.wait_for_timeout(900)
    t = pg.inner_text("gth-tra .gth")
    ok("phát trực tuyến" in t and "mang nghĩa khác" in t and pg.locator("gth-tra [data-act=sense]").count() == 1 and any("Sổ của người học đã ghi nghĩa" in x and "Dòng chảy" in x for x in prompts), "nghĩa trong câu khác sổ → cảnh báo + nút Thêm nghĩa này")
    ok(pg.inner_text("gth-tra .mv") == "phát trực tuyến" and "Xem thêm" in pg.inner_text("gth-tra .gth"), "phần đầy đủ tới vẫn giữ nghĩa trong câu làm nghĩa chính")
    pg.click("gth-tra [data-act=sense]"); pg.wait_for_timeout(600)
    sv = [v for v in inbox().values() if v["act"] == "sense"]
    ok("Đã thêm nghĩa vào thẻ “stream”" in pg.inner_text("gth-tra .gth") and sv and sv[0]["w"] == "stream" and json.loads(sv[0]["sense"]) == {"p": "v", "v": "phát trực tuyến", "i": "/striːm/"} and sv[0]["ctx"].startswith("You can stream"), "Thêm nghĩa → hộp thư act=sense (thẻ “stream”, nghĩa, loại từ, câu gặp)")
    ok("phát trực tuyến" in sw.evaluate("status('stream').then(s => s.vi)"), "extension nhớ ngay nghĩa vừa thêm")
    # so khớp: bỏ (…) / sb-sth, chính tả Anh–Mỹ
    ok(sw.evaluate("Promise.all(['get by', 'realize', 'organise', 'center', 'Centre'].map(w => status(w).then(s => s && s.k)))") == ["get by (+on/in/with sth)", "realise", "organize", "centre", "centre"], "so khớp: “get by” = “get by (+on/in/with sth)”, realize = realise, organise = organize, center = centre")
    ok(sw.evaluate("status('four').then(s => s && s.k)") != "for" and sw.evaluate("status('for').then(s => s && s.k)") != "four", "không nhầm từ ngắn (four / for)")
    pg.mouse.click(30, 860); pg.wait_for_timeout(100)
    ok(pg.locator("gth-tra .gth").count() == 0, "bấm ra ngoài đóng khung")
    # dạng biến đổi: "watched" → tìm "watch"
    ok(sw.evaluate("status('postponed').then(s => s && s.k)") in (None, "postpone"), "tìm dạng gốc trong sổ (postponed → postpone nếu có)")
    # đoạn dài → dịch
    select("#p3"); pg.click("gth-tra .fab"); pg.wait_for_timeout(800)
    t = pg.inner_text("gth-tra .gth")
    ok("dịch đoạn" in t.lower() and "Uỷ ban hoãn" in t and "postpone" in t and "có trong sổ" in t, "đoạn dài → bản dịch + từ đáng học (đánh dấu từ đã có)")
    ok(pg.locator("gth-tra .gth .hd").count() == 0 and pg.locator("gth-tra .gth .tsrc .ts").count() == 1 and "committee" in pg.inner_text("gth-tra .gth .tsrc").lower() and "bản dịch" in pg.inner_text("gth-tra .gth .tr").lower(), "thẻ dịch: hiện bản gốc + bản dịch (không còn tiêu đề to “Dịch đoạn”)")
    ok(pg.locator("gth-tra .wl [data-act=qadd][data-w=quorum]").count() == 1 and pg.locator("gth-tra .wl [data-act=qadd][data-w=stream]").count() == 0, "bản dịch: từ chưa có trong sổ có nút ➕, từ đã có thì không")
    n_in = len(inbox()); nq = len(prompts); pg.click("gth-tra .wl [data-act=qadd][data-w=quorum]"); pg.wait_for_timeout(1500)
    qa = [json.loads(v["ai"]) for v in inbox().values() if v["w"] == "quorum" and v.get("ai")]
    ok(any(x.startswith("Bạn là từ điển") and '"quorum"' in x for x in prompts[nq:]) and qa and qa[0].get("collocations") and qa[0].get("forms") is not None,
       "➕ trong bản dịch: chờ phần đầy đủ rồi mới gửi (có collocation, word form — không chỉ bản tra nhanh)")
    q = [v for v in inbox().values() if v["w"] == "quorum"]
    ok(len(inbox()) == n_in + 1 and q and json.loads(q[0]["ai"])["senses"][0]["vi"] == "nghĩa của quorum" and pg.locator("gth-tra .wl .msg.ok").count() == 1 and "Uỷ ban hoãn" in pg.inner_text("gth-tra .gth"),
       "➕ trong bản dịch: tra đủ phần AI rồi gửi vào sổ, vẫn ở lại bản dịch")
    pg.click("gth-tra .wl b[data-w=postpone]"); pg.wait_for_timeout(800)
    ok(any('"postpone"' in x and "The committee postponed the decision" in x for x in prompts), "bấm từ trong bản dịch → tra từ đó với câu chứa nó")
    pg.keyboard.press("Escape")
    # thành ngữ dài (6 chữ) → tra như một mục từ; cụm chữ thường → tự chuyển sang dịch; nút đổi qua lại
    select("#p5", "kill two birds with one stone"); pg.click("gth-tra .fab"); pg.wait_for_timeout(800)
    t = pg.inner_text("gth-tra .gth")
    ok("một công đôi việc" in t and "một mũi tên trúng hai đích" in t and "Thêm cụm này vào sổ" in t and any("Lưu ý: đây là một nhóm nhiều chữ" in x for x in prompts), "thành ngữ 6 chữ: tra như mục từ, thêm vào sổ được")
    pg.click("gth-tra [data-act=asT]"); pg.wait_for_timeout(800)
    ok("dịch câu" in pg.inner_text("gth-tra .gth").lower() and pg.locator("gth-tra [data-act=asW]").count() == 1, "🌐 Dịch cả câu → chuyển sang thẻ dịch")
    pg.click("gth-tra [data-act=asW]"); pg.wait_for_timeout(800)
    ok("một mũi tên trúng hai đích" in pg.inner_text("gth-tra .gth"), "📖 Tra như cụm từ → quay lại thẻ thành ngữ")
    pg.keyboard.press("Escape")
    select("#p6"); pg.click("gth-tra .fab"); pg.wait_for_timeout(900)
    ok("dịch câu" in pg.inner_text("gth-tra .gth").lower(), "cụm chữ thường (không phải cụm cố định) → tự chuyển sang dịch câu")
    pg.keyboard.press("Escape")
    ok("ƯU TIÊN thành ngữ" in sw.evaluate("trPrompt('x')"), "dịch câu: AI ưu tiên liệt kê thành ngữ / cụm động từ")
    # trang web không giả cú bấm được
    select("#p1", "serendipity"); n0 = len(prompts)
    pg.evaluate("() => document.querySelector('gth-tra').shadowRoot.querySelector('.fab').click()"); pg.wait_for_timeout(500)
    ok(pg.locator("gth-tra .gth").count() == 0 and len(prompts) == n0, "JavaScript của trang bấm giả nút 📒 → không có tác dụng")
    pg.keyboard.press("Escape")
    # chữ sát cuối màn hình → khung không bị che, nút Thêm luôn thấy
    for where in ("bottom", "top"):
        pg.set_viewport_size({"width": 1200, "height": 620})
        pg.evaluate("w => { const el = document.querySelector('#p4'); window.scrollTo(0, el.getBoundingClientRect().top + scrollY - (w === 'bottom' ? innerHeight - 40 : 10)); }", where); pg.wait_for_timeout(150)
        select("#p4", "unanimously"); pg.click("gth-tra .fab"); pg.wait_for_timeout(800)
        bb = pg.locator("gth-tra .gth").bounding_box(); ab = pg.locator("gth-tra [data-act=add]").bounding_box()
        ok(bb and bb["y"] >= 0 and bb["y"] + bb["height"] <= 620 and ab and ab["y"] + ab["height"] <= 620, "chữ ở %s màn hình: khung nằm trọn trong màn hình, thấy nút ➕ Thêm" % ("cuối" if where == "bottom" else "đầu"))
        pg.keyboard.press("Escape")
    pg.set_viewport_size({"width": 1200, "height": 900}); pg.evaluate("window.scrollTo(0, 0)")
    # ô nhập: không hiện nút
    pg.evaluate("() => { const i = document.querySelector('#inp'); i.focus(); i.setSelectionRange(0, 11); i.dispatchEvent(new MouseEvent('mouseup', { bubbles: true })); }"); pg.wait_for_timeout(150)
    ok(pg.locator("gth-tra .fab").count() == 0, "không hiện nút khi bôi đen trong ô nhập")
    # tắt nút trong cài đặt
    pp.click("#setd summary"); pp.uncheck("#oBtn"); pp.wait_for_timeout(300)
    select("#p1", "serendipity")
    ok(pg.locator("gth-tra .fab").count() == 0, "tắt “Hiện nút 📒” → không hiện nút")
    pp.check("#oDbl"); pp.wait_for_timeout(300)
    pg.evaluate("""() => { const el = document.querySelector('#p2'), tn = el.firstChild, i = tn.textContent.indexOf('water'), r = document.createRange(); r.setStart(tn, i); r.setEnd(tn, i + 5); getSelection().removeAllRanges(); getSelection().addRange(r);
      el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, detail: 2 })); }"""); pg.wait_for_timeout(800)
    ok(pg.locator("gth-tra .gth").count() == 1, "bật “Nhấp đúp là tra ngay” → mở khung không cần nút")
    pg.keyboard.press("Escape"); pp.check("#oBtn"); pp.uncheck("#oDbl")
    # phím tắt / menu chuột phải (gửi tin “open” tới trang)
    select("#p1", "serendipity"); pg.wait_for_timeout(100)
    pg.bring_to_front(); select("#p1", "serendipity"); pg.wait_for_timeout(100)
    sw.evaluate("chrome.tabs.query({ active: true, lastFocusedWindow: true }).then(ts => openIn(ts[0], 'serendipity'))"); pg.wait_for_timeout(600)
    ok(pg.locator("gth-tra .gth").count() == 1, "menu chuột phải / phím tắt mở khung tra trên trang")
    pg.keyboard.press("Escape")
    # --- chữ nằm trong khung nhúng khác origin (iframe) — như bài Word of the Year trên dictionaryblog.cambridge.org (nội dung nằm trong iframe view.ceros.com)
    sw.evaluate("self.__fr = -1; chrome.runtime.onMessage.addListener((m, s) => { if (s.frameId > 0) self.__fr = s.frameId; }); 1")
    pg.goto(SITE + "goc_tu_hoc/_src/tests/ext_iframe.html"); pg.wait_for_timeout(1200)
    fr = [f for f in pg.frames if "127.0.0.1" in f.url][0]
    fr.evaluate("""() => { const el = document.querySelector('#p1'), tn = el.firstChild, i = tn.textContent.indexOf('serendipity'), r = document.createRange();
      r.setStart(tn, i); r.setEnd(tn, i + 11); const s = getSelection(); s.removeAllRanges(); s.addRange(r); const b = r.getBoundingClientRect();
      el.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, clientX: b.right, clientY: b.bottom, detail: 1 })); }"""); pg.wait_for_timeout(300)
    ok(fr.locator("gth-tra .fab").count() == 1, "khung nhúng khác origin: bôi đen → hiện nút 📒 trong khung")
    fr.click("gth-tra .fab"); pg.wait_for_timeout(900)
    ok("sự tình cờ may mắn" in fr.inner_text("gth-tra .gth") and pg.main_frame.locator("gth-tra .gth").count() == 0, "bấm 📒 → khung tra mở ngay trong iframe")
    fid = sw.evaluate("self.__fr"); fr.press("body", "Escape"); pg.wait_for_timeout(200)
    fr.evaluate("""() => { const el = document.querySelector('#p1'), tn = el.firstChild, i = tn.textContent.indexOf('serendipity'), r = document.createRange(); r.setStart(tn, i); r.setEnd(tn, i + 11); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }""")
    nwin = sw.evaluate("chrome.windows.getAll().then(w => w.length)")
    sw.evaluate(f"chrome.tabs.query({{ active: true, lastFocusedWindow: true }}).then(ts => openIn(ts[0], 'serendipity', {fid}))"); pg.wait_for_timeout(700)
    ok(fid > 0 and fr.locator("gth-tra .gth").count() == 1 and pg.main_frame.locator("gth-tra .gth").count() == 0, "chuột phải trong iframe (frameId %s) → chỉ mở ở iframe, không mở trùng ở trang ngoài" % fid)
    fr.press("body", "Escape"); pg.wait_for_timeout(200)
    fr.evaluate("""() => { const el = document.querySelector('#p1'), tn = el.firstChild, i = tn.textContent.indexOf('serendipity'), r = document.createRange(); r.setStart(tn, i); r.setEnd(tn, i + 11); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }""")
    sw.evaluate("chrome.tabs.query({ active: true, lastFocusedWindow: true }).then(ts => openIn(ts[0], ''))"); pg.wait_for_timeout(700)
    ok(fr.locator("gth-tra .gth").count() == 1 and pg.main_frame.locator("gth-tra .gth").count() == 0 and sw.evaluate("chrome.windows.getAll().then(w => w.length)") == nwin, "Alt+Shift+L khi chữ chọn ở iframe → mở ở iframe, không bật cửa sổ phụ")
    fr.press("body", "Escape")
    pg.goto(SITE + "goc_tu_hoc/_src/tests/ext_test.html"); pg.wait_for_timeout(400)
    pp.wait_for_timeout(200); pp.reload(); pp.wait_for_timeout(500)
    ok(re.search(r"Bộ nhớ tra từ: [1-9]\d* mục", pp.evaluate("document.querySelector('#cinfo').textContent")) is not None, "popup: số mục trong bộ nhớ tra từ")
    pp.click("#setd summary"); pp.click("#cclr"); pp.wait_for_timeout(400)
    ok("Bộ nhớ tra từ: 0 mục" in pp.inner_text("#cinfo"), "xoá bộ nhớ tra từ")
    # popup: ô tra
    pp.fill("#q", "serendipity"); pp.press("#q", "Enter"); pp.wait_for_timeout(700)
    ok("sự tình cờ may mắn" in pp.inner_text("#res"), "popup: ô tra từ")
    sz = pp.evaluate("(() => { const g = document.querySelector('#res .gth'), s = g && g.querySelector('svg'), r = s && s.getBoundingClientRect(); return [g ? getComputedStyle(g).borderRadius : '', r ? Math.round(r.width) : -1]; })()")
    ok(sz[1] >= 0 and sz[1] <= 30, "popup: thẻ tra có CSS (biểu tượng SVG nhỏ, không phình to) " + str(sz))
    pw = c.new_page(); pw.goto(f"chrome-extension://{eid}/popup.html?win=1&q=serendipity"); pw.wait_for_timeout(800)
    ok("sự tình cờ may mắn" in pw.inner_text("#res"), "cửa sổ tra (cho trang PDF / chrome://)")
    pw.close()
    # --- Sổ từ vựng nhận từ hộp thư
    nb = c.new_page(); nb.on("pageerror", lambda e: cons.append("nb: " + str(e)))
    ss = sb.session(sb.users["me@test.vn"])
    nb.goto(NB); nb.evaluate("""([cfg, s]) => { localStorage.setItem('cloud:sbcfg', cfg);
      localStorage.setItem('cloud:auth', JSON.stringify({ uid: s.user.id, email: s.user.email, tok: s.access_token, ref: s.refresh_token, exp: Date.now() + 3e6, p: 'supabase' })); }""", [json.dumps({"url": sb.url, "key": KEY}), ss])
    nb.reload(); nb.wait_for_timeout(3500)
    m = nb.evaluate("JSON.parse(localStorage.getItem('stv:mine') || '{}')")
    s = m.get("serendipity") or {}
    ok(s.get("s") == [["n", "/ˌsɛrənˈdɪpɪti/", "sự tình cờ may mắn"]] and s.get("ctx", "").startswith("Finding that old book") and s.get("ref", "").endswith("_src/tests/ext_test.html") and (s.get("ai") or {}).get("mnemonic"), "Sổ từ vựng nhận từ mới: nghĩa, câu gặp, nguồn, phần AI")
    ok("brainstorm" in m, "giữ nguyên từ của tôi đã có trên mây")
    ok(nb.evaluate("today()") == nb.evaluate("JSON.parse(localStorage.getItem('stv:srs')).stream.d"), "“Ôn hôm nay” → từ stream đến hạn hôm nay")
    ok(not inbox(), "đã nhận thì xoá khỏi hộp thư")
    md = m.get("mediate") or {}
    ok(md.get("s") == [["v", "/ˈmiːdieɪt/", "làm trung gian, hòa giải"]] and (md.get("ai") or {}).get("word") == "mediate", "Sổ nhận “mediate” từ extension mới: nghĩa + IPA của dạng gốc")
    # thẻ cũ lệch dạng (extension ≤ 1.5.4) → Sổ tự nhờ AI viết lại theo tên thẻ
    for _ in range(30):
        mm = nb.evaluate("JSON.parse(localStorage.getItem('stv:mine') || '{}')")
        if (mm.get("await", {}).get("ai") or {}).get("word") == "await" and (mm.get("formality", {}).get("ai") or {}).get("word") == "formality": break
        nb.wait_for_timeout(500)
    aw, fo = mm.get("await") or {}, mm.get("formality") or {}
    a1 = aw.get("ai") or {}
    ok(a1.get("word") == "await" and a1["examples"][0]["en"] == "We await your reply." and aw.get("s") == [["v", "/əˈweɪt/", "chờ đợi"]] and aw.get("up", 0) > 1e12 and a1.get("lf"),
       "thẻ “await” (phần AI của “awaits”) → viết lại theo dạng gốc: ví dụ, nghĩa, IPA mới")
    ok(aw.get("ctx") == "Danger awaits them." and a1.get("context_vi") == "đang chờ phía trước" and (a1.get("memo") or {}).get("hook") == "A-wait: cứ chờ mãi", "giữ câu gặp, nghĩa trong câu, mẹo nhớ")
    ok(fo.get("s") == [["n", "/fɔːrˈmæləti/", "thủ tục (tôi tự sửa)"]] and (fo.get("ai") or {}).get("word") == "formality", "thẻ có nghĩa người dùng đã sửa → giữ nghĩa, chỉ thay IPA của dạng chia")
    ok("brainstorm" in mm and not (mm["brainstorm"].get("ai")), "thẻ không lệch dạng không bị đụng")
    ok((mm.get("building", {}).get("ai") or {}).get("word") == "building" and not (mm["building"]["ai"].get("lf")), "thẻ “building” (tra đúng chữ) không bị Sổ viết lại")
    nb.wait_for_timeout(3500)
    c2 = sb.db.cursor(); c2.execute("select id, v from public.docs where user_id = %s and coll = 'stvm' and id in ('await', 'formality')", (UID,))
    rows = {r[0]: json.loads(r[1]) for r in c2.fetchall()}
    ok(rows.get("await", {}).get("ai", {}).get("word") == "await" and rows.get("formality", {}).get("ai", {}).get("word") == "formality", "bản sửa lên mây (dòng stvm)")
    nfix = len([x for x in prompts if '"await"' in x and x.startswith("Bạn là từ điển")])
    nb.reload(); nb.wait_for_timeout(6000)
    ok(len([x for x in prompts if '"await"' in x and x.startswith("Bạn là từ điển")]) == nfix, "mở lại Sổ → không gọi AI lại cho thẻ đã sửa")
    xs = nb.evaluate("JSON.parse(localStorage.getItem('stv:xs') || '{}')")
    ok(xs.get("stream") and xs["stream"][0]["v"] == "phát trực tuyến" and xs["stream"][0]["c"].startswith("You can stream"), "Sổ từ vựng nhận nghĩa mới vào thẻ “stream” (stv:xs)")
    ok(nb.evaluate("KEY.stream.s.length") == 3 and nb.evaluate("WORDS.filter(w => w.k === 'stream').length") == 1, "thẻ stream có 3 nghĩa, không tạo thẻ trùng")
    nb.goto(NB + "#/w/stream"); nb.wait_for_timeout(400); t = nb.inner_text("#app")
    ok("phát trực tuyến" in t and "Gặp trên web" in t and "Dòng chảy" in t, "trang từ: nghĩa cũ + nghĩa gặp trên web (kèm câu, nguồn)")
    sw.evaluate("sendInbox({ act: 'sense', w: 'stream', ctx: 'x', url: '', sense: { p: 'v', v: 'Phát trực tuyến', i: '' } })")
    sw.evaluate("sendInbox({ act: 'add', w: 'get by', ctx: 'We can get by on very little.', url: '', ai: null })")
    nb.wait_for_timeout(3200); nb.evaluate("() => document.dispatchEvent(new Event('visibilitychange'))"); nb.wait_for_timeout(1500)
    ok(len(nb.evaluate("JSON.parse(localStorage.getItem('stv:xs'))")["stream"]) == 1, "gửi trùng nghĩa → không thêm lần hai")
    ok("get by" not in nb.evaluate("JSON.parse(localStorage.getItem('stv:mine'))") and nb.evaluate("JSON.parse(localStorage.getItem('stv:srs'))['get by (+on/in/with sth)'].d") == nb.evaluate("today()"), "thêm “get by” khi sổ có “get by (+on/in/with sth)” → không tạo thẻ mới, đưa vào ôn hôm nay")
    nb.goto(NB + "#/w/stream"); nb.wait_for_timeout(300); nb.click("[data-act=xsdel]"); nb.wait_for_timeout(300)
    ok("phát trực tuyến" not in nb.inner_text("#app") and nb.evaluate("KEY.stream.s.length") == 2, "bỏ nghĩa bổ sung")
    nb.goto(NB + "#/w/serendipity"); nb.wait_for_timeout(400)
    ok("sự tình cờ may mắn" in nb.inner_text("#app"), "trang từ mới thêm hiển thị bình thường")
    # thêm tiếp khi Sổ đang mở → quay lại tab là nhận
    nb.wait_for_timeout(3200); sw.evaluate("sendInbox({ act: 'add', w: 'stream2', ctx: '', url: 'x', ai: null })")
    nb.evaluate("() => { Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }"); nb.wait_for_timeout(1500)
    ok("stream2" in nb.evaluate("JSON.parse(localStorage.getItem('stv:mine'))") and nb.evaluate("JSON.parse(sessionStorage.getItem('stvQueue') || '[]').some(x => x.w === 'stream2')"), "quay lại tab → nhận ngay; từ chưa có nghĩa vào hàng chờ Thêm từ")
    # --- chưa đăng nhập: Thêm → mở trang Thêm từ kèm câu gặp
    pp.reload(); pp.wait_for_timeout(300); pp.click("#out"); pp.wait_for_timeout(300)
    sw.evaluate("ST.set('keys', { from: 'manual', provider: 'deepseek', deepseek: 'sk-test' })")
    pg.bring_to_front(); select("#p1", "serendipity"); pg.click("gth-tra .fab"); pg.wait_for_timeout(800)
    ok("mở trang Thêm từ" in pg.inner_text("gth-tra .gth"), "chưa đăng nhập: nút Thêm mở trang Thêm từ")
    with c.expect_page() as np: pg.click("gth-tra [data-act=add]")
    n2 = np.value; n2.wait_for_timeout(1500)
    ok("#/add/serendipity/ctx=" in n2.url and n2.evaluate("ED && ED.ctx || ''").startswith("Finding that old book"), "trang Thêm từ mở sẵn từ + câu gặp")
    # --- đăng nhập khi tài khoản đã bật xác thực 2 bước (app xác thực)
    uid = UID; key = "JBSWY3DPEHPK3PXPJBSWY3DPEHPK3PXP"; fid = str(uuid.uuid4())
    sb.factors[fid] = {"uid": uid, "secret": key, "status": "verified", "name": "App xác thực"}; cur.execute("insert into auth.mfa_factors (id, user_id, status) values (%s, %s, 'verified')", (fid, uid))
    pp.bring_to_front(); pp.reload(); pp.wait_for_timeout(300)
    if pp.locator("#out").count(): pp.click("#out"); pp.wait_for_timeout(300)
    pp.fill("#em", "me@test.vn"); pp.fill("#pw", "matkhau1"); pp.click("#in"); pp.wait_for_timeout(700)
    ok(pp.locator("#mcode").count() == 1 and "xác thực 2 bước" in pp.inner_text("#acc").lower() and not sw.evaluate("ST.get('auth').then(a => !!a)"), "tài khoản bật 2 bước → hỏi mã 6 số, chưa lưu phiên")
    pp.fill("#mcode", "000000"); pp.click("#mok"); pp.wait_for_timeout(600)
    ok("Mã 6 số không đúng" in pp.inner_text("#acc") and pp.locator("#mcode").count() == 1, "mã sai → báo lỗi, nhập lại được (không phải gõ lại mật khẩu)")
    pp.screenshot(path="/tmp/ext_mfa.png")
    pp.fill("#mcode", totp(key)); pp.wait_for_timeout(1500)
    t = pp.inner_text("#acc")
    ok("Đã đăng nhập" in t and "me@test.vn" in t and sw.evaluate("ST.get('auth').then(a => a && a.uid)") == uid, "gõ đủ 6 số đúng → tự xác nhận, đăng nhập xong")
    pp.click("#out"); pp.wait_for_timeout(300); pp.fill("#em", "me@test.vn"); pp.fill("#pw", "matkhau1"); pp.click("#in"); pp.wait_for_timeout(600); pp.click("#mx"); pp.wait_for_timeout(200)
    ok(pp.locator("#em").count() == 1, "Huỷ ở bước nhập mã → về form đăng nhập")
    del sb.factors[fid]; cur.execute("delete from auth.mfa_factors where id = %s", (fid,))
    # --- phiên bị Supabase thu hồi (đổi mật khẩu / bật 2 bước ở máy khác): làm mới token lỗi → tự đăng xuất, popup hiện lại ô đăng nhập
    pp.fill("#em", "me@test.vn"); pp.fill("#pw", "matkhau1"); pp.click("#in"); pp.wait_for_timeout(1000)
    ok(sw.evaluate("ST.get('auth').then(a => !!a)"), "đăng nhập lại (không 2 bước)")
    sb.revoke(uid); sw.evaluate("ST.get('auth').then(a => { a.exp = 0; return ST.set('auth', a); })")
    ok(sw.evaluate("token().then(() => 'ok', e => e.code)") == "NOAUTH" and not sw.evaluate("ST.get('auth').then(a => !!a)"), "refresh token bị thu hồi → báo NOAUTH và tự đăng xuất")
    pp.reload(); pp.wait_for_timeout(500)
    ok(pp.locator("#em").count() == 1, "popup hiện lại ô đăng nhập (không còn ‘đã đăng nhập’ giả)")
    # --- 📤 hàng chờ: Supabase sập lúc “Thêm vào sổ” → giữ lại, tự gửi lại
    pp.fill("#em", "me@test.vn"); pp.fill("#pw", "matkhau1"); pp.click("#in"); pp.wait_for_timeout(1000)
    ok(pp.locator("#acc .st.ok").count() == 1 and "Đã kết nối" in pp.inner_text("#acc"), "popup: thẻ ☁️ xanh “Đã kết nối” khi không có gì chờ")
    sb.down = True; n0 = len(inbox())
    r = sw.evaluate("sendInbox({act: 'add', w: 'ephemeral', ctx: '', ai: null})")
    ok(r.get("queued") and r.get("n") == 1 and len(inbox()) == n0, "Supabase lỗi 503 → mục được giữ trong hàng chờ, không báo lỗi mất từ")
    ok(sw.evaluate("chrome.action.getBadgeText({})") == "1" and sw.evaluate("chrome.alarms.get('outbox').then(a => !!a && a.periodInMinutes === 1)"), "icon extension hiện số 1 + hẹn tự gửi lại mỗi phút")
    sw.evaluate("ST.set('nbfail', 0).then(() => ST.get('nb')).then(n => ST.set('nb', Object.assign(n || {mine: {}, srs: {}, xs: {}}, {at: 0})))")
    h0 = kvreads(); sw.evaluate("refreshCloud(false).catch(() => 0)"); h1 = kvreads(); sw.evaluate("refreshCloud(false).catch(() => 0).then(() => refreshCloud(false)).catch(() => 0)")
    ok(h1 > h0 and kvreads() == h1, "Supabase lỗi → đọc lại sổ trên mây chỉ một lần rồi nghỉ 5 phút (không đọc mỗi lần tra từ): %d rồi %d" % (h1 - h0, kvreads() - h1))
    sw.evaluate("sendInbox({act: 'add', w: 'Ephemeral', ctx: 'lần 2', ai: null})")
    ok(sw.evaluate("ST.get('outbox').then(q => q.length)") == 1, "thêm lại cùng từ khi còn chờ → thay mục cũ, không trùng")
    pp.fill("#q", "quixotic"); pp.click("#go"); pp.wait_for_timeout(2500)
    pp.click("#res [data-act=add]"); pp.wait_for_timeout(1500)
    ok("Chưa gửi được" in pp.inner_text("#res") and "tự gửi" in pp.inner_text("#res"), "khung tra: bấm ➕ lúc Supabase lỗi → báo ⏳ đã giữ lại, sẽ tự gửi")
    pp.reload(); pp.wait_for_timeout(1200); t = pp.inner_text("#acc")
    ok(pp.locator("#acc .st.warn").count() == 1 and "2 từ đang chờ" in t and "ephemeral" in t.lower() and "quixotic" in t and pp.locator("#qgo").count() == 1, "popup: thẻ cam “2 từ đang chờ gửi” + danh sách từ + nút Gửi lại ngay")
    pp.screenshot(path="/tmp/ext_queue.png", full_page=True)
    pp.click("#qgo"); pp.wait_for_timeout(1200)
    ok("Chưa gửi được" in pp.inner_text("#acc") and sw.evaluate("ST.get('outbox').then(q => q.length)") == 2, "Gửi lại ngay khi Supabase vẫn lỗi → báo, vẫn giữ")
    sb.down = False
    pp.click("#qgo"); pp.wait_for_timeout(1500)
    ib = inbox()
    ok("Đã gửi hết 2" in pp.inner_text("#acc") and len(ib) == n0 + 2 and any(v["w"] == "quixotic" for v in ib.values()) and any(v["w"].lower() == "ephemeral" and v["ctx"] == "lần 2" for v in ib.values()), "Supabase hoạt động lại → Gửi lại ngay: cả 2 từ vào hộp thư của sổ")
    ok(sw.evaluate("chrome.action.getBadgeText({})") == "" and not sw.evaluate("chrome.alarms.get('outbox').then(a => !!a)") and pp.locator("#acc .st.ok").count() == 1, "hết hàng chờ → bỏ số trên icon, bỏ hẹn giờ, thẻ xanh lại")
    sb.down = True; sw.evaluate("sendInbox({act: 'due', w: 'stream', ctx: '', ai: null})"); sb.down = False
    sw.evaluate("flushOutbox()"); pp.wait_for_timeout(300)
    ok(sw.evaluate("ST.get('outbox').then(q => q.length)") == 0 and any(v["act"] == "due" and v["w"] == "stream" for v in inbox().values()), "tự gửi (như khi alarm chạy) → hàng chờ trống")
    ok(not cons, "không lỗi JS " + "; ".join(cons[:3]))
    pg.bring_to_front(); select("#p1", "serendipity"); pg.wait_for_timeout(100); pg.screenshot(path="/tmp/ext_fab.png", clip={"x": 0, "y": 0, "width": 900, "height": 300})
    c.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
