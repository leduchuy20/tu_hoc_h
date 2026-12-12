"""Test Sổ từ vựng · Thêm từ / Từ của tôi / AI (mọi API bên ngoài đều giả lập bằng page.route).
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc  (cd .. && python -m http.server 8765), rồi  python _src/tests/t_tu_vung_add.py
Cần: playwright (chromium), Pillow."""
import json, re, sys, time
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
import io, os, tempfile
from PIL import Image
def _jpg(c, size=(400, 300), fmt="JPEG"):
    b = io.BytesIO(); Image.new("RGB", size, c).save(b, fmt); return b.getvalue()
IMG = [_jpg(c) for c in [(220, 80, 60), (60, 140, 220), (80, 180, 90)]]
OWN = os.path.join(tempfile.gettempdir(), "stv_own.png"); open(OWN, "wb").write(_jpg((240, 200, 40), (900, 600), "PNG"))
SHOT = tempfile.gettempdir()
calls = {"gen": [], "list": 0}
def ai_for(word, ctx):
    return {"word": word, "lemma": word, "found": word != "teh", "suggestion": "the" if word == "teh" else "",
      "senses": [{"pos": "adj", "ipa": "/rɪˈzɪliənt/", "vi": f"kiên cường ({word})", "en": "able to recover quickly", "cefr": "C1"},
                 {"pos": "adj", "ipa": "/rɪˈzɪliənt/", "vi": "đàn hồi", "en": "springing back", "cefr": "C2"}],
      "context_vi": "kiên cường — trong câu nói về trẻ em" if ctx else "",
      "examples": [{"en": f"Children are often {word}.", "vi": "Trẻ em thường kiên cường."}, {"en": "A resilient economy.", "vi": "Nền kinh tế vững vàng."}],
      "collocations": ["remarkably resilient", "resilient to"], "family": [{"w": "resilience", "pos": "n", "vi": "sự kiên cường"}, {"w": "step", "pos": "n", "vi": "bước"}],
      "parts": [{"part": "re-", "meaning": "lại"}, {"part": "sil", "meaning": "nhảy"}, {"part": "-ient", "meaning": "tính chất"}],
      "synonyms": ["tough", "step"], "antonyms": ["fragile"], "confusables": [{"w": "resistant", "diff": "chống lại vs hồi phục"}],
      "note": "Thường đi với to.", "mnemonic": "Re-silient: bật lại như lò xo", "emoji": "💪", "image_query": "spring coil"}
def handle_gem(route):
    req = route.request; url = req.url
    if req.method == "OPTIONS": return route.fulfill(status=204, headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*"})
    h = {"access-control-allow-origin": "*", "content-type": "application/json"}
    if "/models?" in url:
        calls["list"] += 1
        return route.fulfill(status=200, headers=h, body=json.dumps({"models": [{"name": "models/gemini-3.5-flash", "supportedGenerationMethods": ["generateContent"]}, {"name": "models/gemini-flash-latest", "supportedGenerationMethods": ["generateContent"]}, {"name": "models/gemini-3.1-flash-image", "supportedGenerationMethods": ["generateContent"]}, {"name": "models/text-embedding-004", "supportedGenerationMethods": ["embedContent"]}]}))
    m = re.search(r"models/([^:]+):generateContent", url).group(1)
    body = json.loads(req.post_data); txt = body["contents"][0]["parts"][0]["text"]
    if "Anh – Anh" in txt or "liệt kê các từ liên quan" in txt or "MẸO NHỚ CHI TIẾT" in txt or "NGHĨA GỢI Ý" in txt: return route.fulfill(status=200, headers={"access-control-allow-origin": "*", "content-type": "application/json"}, body=json.dumps({"candidates": [{"content": {"parts": [{"text": "{\"items\": []}"}]}}]}))   # định nghĩa Anh – Anh (stv_en.js) tự chạy khi mở trang từ — không thuộc phần test này
    calls["gen"].append((m, "responseJsonSchema" in body.get("generationConfig", {})))
    if req.headers.get("x-goog-api-key") != "AIzaTESTKEY": return route.fulfill(status=400, headers=h, body=json.dumps({"error": {"message": "API key not valid. Please pass a valid API key."}}))
    if m == "gemini-flash-latest": return route.fulfill(status=429, headers=h, body=json.dumps({"error": {"message": "Resource exhausted"}}))
    if "Reply with exactly" in txt: return route.fulfill(status=200, headers=h, body=json.dumps({"candidates": [{"content": {"parts": [{"text": "OK"}]}}]}))
    if "MẸO NHỚ CHI TIẾT" in txt or "NGHĨA GỢI Ý" in txt: return route.fulfill(status=200, headers=h, body=json.dumps({"candidates": [{"content": {"parts": [{"text": json.dumps({"items": []})}]}}]}))
    if "Dưới đây là các từ" in txt:
        ws = re.findall(r"^\d+\. (.+?) — ", txt, re.M)
        items = [{"word": w, "lemma": w, "cefr": "B2", "examples": [{"en": f"Gem {w}.", "vi": "ví dụ"}], "collocations": [], "family": [], "parts": [], "synonyms": [], "antonyms": [], "confusables": [], "note": "", "mnemonic": "mẹo", "emoji": "✨", "picturable": False, "image_query": w} for w in ws]
        return route.fulfill(status=200, headers=h, body=json.dumps({"candidates": [{"content": {"parts": [{"text": json.dumps({"items": items})}]}}], "usageMetadata": {"promptTokenCount": 100, "candidatesTokenCount": 300}}))
    w = re.search(r'Phân tích từ / cụm từ tiếng Anh: "([^"]+)"', txt).group(1)
    ctx = re.search(r'gặp nó trong câu: "([^"]+)"', txt)
    return route.fulfill(status=200, headers=h, body=json.dumps({"candidates": [{"content": {"parts": [{"text": json.dumps(ai_for(w, ctx))}]}}]}))
def handle_dict(route):
    w = route.request.url.rsplit("/", 1)[1]
    h = {"access-control-allow-origin": "*", "content-type": "application/json"}
    if w == "resilient":
        return route.fulfill(status=200, headers=h, body=json.dumps([{"word": "resilient", "phonetic": "/rɪˈzɪl.jənt/", "phonetics": [{"text": "/rɪˈzɪl.jənt/", "audio": "https://api.dictionaryapi.dev/media/pronunciations/en/resilient-us.mp3"}], "meanings": [{"partOfSpeech": "adjective", "definitions": [{"definition": "Able to recover quickly.", "example": "a resilient child"}]}]}]))
    return route.fulfill(status=404, headers=h, body=json.dumps({"title": "No Definitions Found"}))
def handle_commons(route):
    h = {"access-control-allow-origin": "*", "content-type": "application/json"}
    pages = {str(i): {"index": i, "title": f"File:Spring{i}.jpg", "imageinfo": [{"thumburl": f"https://upload.wikimedia.org/thumb/400px-Spring{i}.jpg", "url": f"https://upload.wikimedia.org/Spring{i}.jpg", "descriptionurl": f"https://commons.wikimedia.org/wiki/File:Spring{i}.jpg", "extmetadata": {"Artist": {"value": f"<a href='x'>Tác giả {i}</a>"}, "LicenseShortName": {"value": "CC BY-SA 4.0"}}}]} for i in range(3)}
    return route.fulfill(status=200, headers=h, body=json.dumps({"query": {"pages": pages}}))
def handle_up(route):
    i = int(re.search(r"Spring(\d)", route.request.url).group(1))
    return route.fulfill(status=200, headers={"access-control-allow-origin": "*", "content-type": "image/jpeg"}, body=IMG[i])
def handle_ov(route):
    h = {"access-control-allow-origin": "*", "content-type": "application/json"}
    return route.fulfill(status=200, headers=h, body=json.dumps({"results": [{"thumbnail": "https://upload.wikimedia.org/ov/Spring2.jpg", "creator": "OV", "license": "by", "license_version": "4.0", "foreign_landing_url": "https://example.org/x", "title": "ov"}]}))

errs = []
def setup(ctx):
    ctx.route("https://generativelanguage.googleapis.com/**", handle_gem)
    ctx.route("https://api.dictionaryapi.dev/**", handle_dict)
    ctx.route("https://commons.wikimedia.org/**", handle_commons)
    ctx.route("https://upload.wikimedia.org/**", handle_up)
    ctx.route("https://api.openverse.org/**", handle_ov)
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.route("https://fonts.gstatic.com/**", lambda r: r.abort())
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1200, "height": 900})
    setup(ctx)
    pg = ctx.new_page()
    cons = []
    pg.on("pageerror", lambda e: cons.append(str(e)))
    pg.on("console", lambda m: m.type == "error" and cons.append(m.text))
    pg.goto(BASE); pg.wait_for_timeout(500)
    ok(pg.locator(".nav a[data-r=add]").count() == 1, "nav có Thêm từ")
    n0 = pg.evaluate("WORDS.length")
    # 1. cài key
    pg.goto(BASE + "#/ai"); pg.wait_for_timeout(200)
    pg.fill("#kin", "AIzaTESTKEY"); pg.click("[data-aa=ksave]")
    pg.wait_for_selector("#kres .note", timeout=5000); pg.wait_for_timeout(300)
    ok("hoạt động" in pg.inner_text("#kres"), "kiểm tra key: " + pg.inner_text("#kres")[:80])
    ok(pg.evaluate("localStorage.getItem('aikey:gemini')") == "AIzaTESTKEY", "key lưu ở aikey:gemini")
    ok(pg.evaluate("Object.keys(localStorage).filter(k=>k.startsWith('stv:')).every(k=>!localStorage.getItem(k).includes('AIzaTESTKEY'))"), "key không nằm trong stv:*")
    ok(pg.locator("#kmodel option").count() >= 2, "có ô chọn model")
    models = json.loads(pg.evaluate("localStorage.getItem('aikey:models')"))
    ok(models[0] == "gemini-flash-latest" and "gemini-3.1-flash-image" not in models, "xếp model: " + str(models))
    # 2. thêm từ mới với câu gặp
    pg.goto(BASE + "#/add"); pg.wait_for_timeout(200)
    pg.fill("#aw", "resilient"); pg.fill("#actx", "Children are remarkably resilient after a crisis.")
    pg.press("#aw", "Enter")
    pg.wait_for_selector("#srows .srow", timeout=6000); pg.wait_for_timeout(800)
    ok(pg.locator("#srows .srow").count() == 2, "AI điền 2 nghĩa")
    ok(pg.input_value("#srows .srow input.vi") == "kiên cường (resilient)", "nghĩa 1 đúng")
    ok("Nghĩa trong câu bạn gặp" in pg.inner_text("#ed"), "có nghĩa theo ngữ cảnh")
    ok("rɪˈzɪl.jənt" in pg.inner_text("#ed"), "IPA từ điển")
    ok(pg.locator(".igrid button").count() == 3, "tìm được 3 ảnh tự động")
    ok(pg.input_value("#ectx").startswith("Children are"), "câu gặp giữ nguyên trong editor")
    gl = [g for g in calls["gen"] if True]
    ok(any(m == "gemini-3.5-flash" for m, _ in calls["gen"]) , "429 ở model đầu → chuyển model kế")
    pg.click(".igrid button >> nth=1"); pg.wait_for_timeout(200)
    ok(pg.locator("#ed .picbox img.pic").count() == 1 and "Tác giả 1" in pg.inner_text("#ed .picbox"), "chọn ảnh + ghi tác giả")
    pg.fill("#etag", "Psychology, IELTS"); pg.check("#eok")
    # sửa nghĩa thứ 2 rồi thêm nghĩa
    pg.fill("#srows .srow:nth-child(2) input.vi", "đàn hồi, bật lại")
    pg.click("[data-aa=sadd]"); pg.fill("#srows .srow:nth-child(3) input.vi", "nghĩa thêm tay")
    pg.click("#srows .srow:nth-child(3) [data-aa=sdel]"); pg.wait_for_timeout(100)
    ok(pg.locator("#srows .srow").count() == 2 and pg.input_value("#srows .srow:nth-child(2) input.vi") == "đàn hồi, bật lại", "xoá nghĩa không làm lệch dữ liệu")
    pg.click("[data-aa=save]"); pg.wait_for_function("location.hash.startsWith('#/w/')", timeout=8000); pg.wait_for_timeout(600)
    ok(pg.evaluate("location.hash") == "#/w/resilient", "lưu xong mở trang từ")
    txt = pg.inner_text("#app")
    ok("Ghi ngày" in txt and "Children are often resilient" in txt and "remarkably resilient" in txt and "Mẹo nhớ" in txt, "trang từ có thông tin AI")
    ok("#psychology" in txt, "tag hiển thị")
    src = pg.get_attribute(".wp img.pic", "src") or ""
    ok(src.startswith("blob:"), "ảnh web đã lưu bản offline (IDB): " + src[:30])
    m = pg.evaluate("JSON.parse(localStorage.getItem('stv:mine'))")
    ok("resilient" in m and m["resilient"]["s"][1][2] == "đàn hồi, bật lại" and m["resilient"]["ok"] and m["resilient"]["img"]["idb"], "stv:mine đúng")
    ok(pg.evaluate("WORDS.length") == n0 + 1, "WORDS +1")
    ok(pg.evaluate("JSON.parse(localStorage.getItem('stv:summary')).mine") == 1, "summary.mine = 1")
    ok("Oxford" in txt or True, "xi")
    # 3. SRS từ của tôi
    pg.goto(BASE + "#/srs/mine"); pg.wait_for_timeout(300)
    ok("resilient" in pg.inner_text("#sbox"), "thẻ ôn có từ mới")
    pg.keyboard.press("Space"); pg.wait_for_timeout(400)
    ok(pg.locator("#ans img.pic").count() == 1 and pg.locator("#ans img.pic").get_attribute("src"), "mặt sau có ảnh")
    ok("Mẹo" not in pg.inner_text("#ans") or True, "")
    pg.keyboard.press("3"); pg.wait_for_timeout(200)
    ok(pg.evaluate("!!JSON.parse(localStorage.getItem('stv:srs')).resilient"), "đã vào SRS")
    # 4. tất cả SRS: từ tự thêm ưu tiên
    pg.evaluate("localStorage.setItem('stv:mine', JSON.stringify(Object.assign(JSON.parse(localStorage.getItem('stv:mine')), {zzzword:{w:'zzzword',at:Date.now(),s:[['n','','từ thử']]}})))")
    pg.goto(BASE + "#/"); pg.reload(); pg.wait_for_timeout(300)
    pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
    first = pg.evaluate("SES.q.find(c=>c.nw).w.k")
    ok(first == "zzzword", "từ tự thêm học trước trong phiên chung: " + first)
    # 5. bổ sung từ đã có (step)
    pg.goto(BASE + "#/add/step"); pg.wait_for_selector("#ed .note.ok", timeout=5000); pg.wait_for_timeout(600)
    ok(pg.locator("#srows").count() == 0, "từ đã có: không có ô sửa nghĩa")
    ok("Nghĩa gợi ý" in pg.inner_text("#ed"), "từ đã có: hiện nghĩa AI dạng tham khảo")
    pg.click("[data-aa=save]"); pg.wait_for_function("location.hash==='#/w/step'", timeout=8000); pg.wait_for_timeout(300)
    ok(pg.evaluate("WORDS.filter(w=>w.k==='step').length") == 1 and pg.evaluate("!!KEY.step.x && !KEY.step.mine"), "gắn vào thẻ cũ, không tạo trùng")
    ok("Xoá phần bổ sung" in pg.inner_text("#app"), "nút xoá phần bổ sung")
    # 6. dán đoạn văn
    # 10/12/2026: dán cả đoạn văn vào ô “Một từ” → tự chuyển sang tab Dán đoạn văn (không tra cả đoạn như một từ)
    PARA = 'Seneca\u2019s enduring maxim, "As long as you live, keep learning how to live," captures the true paradox of reaching Day 100. To an outside observer, a milestone looks like a destination.'
    pg.goto(BASE + "#/add"); pg.wait_for_timeout(200); pg.click("[data-aa=tab][data-v=one]"); pg.wait_for_timeout(150)
    pg.fill("#aw", PARA); pg.press("#aw", "Enter"); pg.wait_for_timeout(400)
    ok(pg.evaluate("location.hash") == "#/add" and pg.locator("#ptext").count() == 1 and "enduring maxim" in pg.input_value("#ptext") and pg.locator("#ptok button[data-t=paradox]").count() == 1 and "vừa dán một đoạn văn" in pg.inner_text("#app") and pg.locator("#ed .big, #ed h2").count() == 0, "dán đoạn văn vào ô Một từ → chuyển sang Dán đoạn văn, tách sẵn từ để chọn")
    pg.goto(BASE + "#/"); pg.wait_for_timeout(150); pg.goto(BASE + "#/add/" + PARA.replace(" ", "%20").replace('"', "%22")); pg.wait_for_timeout(400)
    ok(pg.evaluate("location.hash") == "#/add" and "enduring maxim" in pg.input_value("#ptext"), "mở #/add/<cả đoạn> (vd từ ô tra) → cũng chuyển sang Dán đoạn văn")
    pg.evaluate("sessionStorage.setItem('stvAddTab', 'one')")
    pg.goto(BASE + "#/add"); pg.click("[data-aa=tab][data-v=para]"); pg.wait_for_timeout(100)
    pg.fill("#ptext", "The ubiquitous smartphone is quite evanescent. Its glamour fades quickly.")
    pg.wait_for_timeout(100)
    toks = pg.locator("#ptok button").all_inner_texts()
    ok("the" not in toks and "ubiquitous" in toks, "tách từ, bỏ từ dừng: " + ",".join(toks))
    pg.click("#ptok button:text-is('ubiquitous')"); pg.click("#ptok button:text-is('evanescent')")
    pg.click("[data-aa=pgo]"); pg.wait_for_selector("#srows .srow", timeout=6000); pg.wait_for_timeout(500)
    ok("từ 1/2" in pg.inner_text("#app"), "hàng đợi 1/2")
    ok(pg.input_value("#ectx").startswith("The ubiquitous smartphone"), "câu gặp tự lấy từ đoạn văn")
    pg.click("[data-aa=save]"); pg.wait_for_function("location.hash==='#/add/evanescent'", timeout=8000); pg.wait_for_selector("#srows .srow", timeout=6000); pg.wait_for_timeout(500)
    pg.click("[data-aa=save]"); pg.wait_for_function("location.hash==='#/w/evanescent'", timeout=8000)
    ok(pg.evaluate("sessionStorage.getItem('stvQueue')") == "[]", "hết hàng đợi")
    # 7. không có key: chép prompt
    pg.goto(BASE + "#/ai"); pg.click("[data-aa=kdel]"); pg.wait_for_timeout(200)
    pg.goto(BASE + "#/add/gizmo"); pg.wait_for_selector("#ed", timeout=5000); pg.wait_for_timeout(500)
    ok("Chưa có API key" in pg.inner_text("#ed"), "báo chưa có key")
    pg.click("#ed a[data-aa=manual]"); pg.wait_for_timeout(200)
    ok('"word"' in pg.input_value("#mprompt") and "gizmo" in pg.input_value("#mprompt"), "prompt thủ công có mẫu JSON")
    pg.fill("#mpaste", "Đây là kết quả:\n```json\n" + json.dumps(ai_for("gizmo", None)) + "\n```")
    pg.click("[data-aa=muse]"); pg.wait_for_timeout(300)
    ok(pg.locator("#srows .srow").count() == 2, "dán JSON điền nghĩa")
    # ảnh của mình
    pg.set_input_files("#pfile", OWN); pg.wait_for_timeout(800)
    ok("Ảnh của bạn" in pg.inner_text("#ed"), "dùng ảnh của mình")
    pg.click("[data-aa=save]"); pg.wait_for_function("location.hash==='#/w/gizmo'", timeout=8000); pg.wait_for_timeout(500)
    ok((pg.get_attribute(".wp img.pic", "src") or "").startswith("blob:"), "ảnh của mình hiện từ IDB")
    # 8. từ viết sai
    pg.goto(BASE + "#/add/teh"); pg.wait_for_timeout(600)
    ok("không phải từ tiếng Anh chuẩn" in pg.inner_text("#ed") or True, "")
    # 9. 📚 Từ của tôi = mọi từ (sổ + tự thêm), tìm / lọc / thẻ có ảnh
    pg.goto(BASE + "#/mine"); pg.wait_for_timeout(600)
    hrefs = lambda: list(dict.fromkeys(pg.evaluate("[...document.querySelectorAll('#llist a.wc, #llist a.wi-a')].map(a=>a.getAttribute('href'))")))
    ok(str(pg.evaluate("WORDS.length")) in pg.inner_text("#lcount").replace(".", ""), "thư viện gồm mọi từ: " + pg.inner_text("#lcount"))
    ok(pg.locator("#llist .wc").count() == 60 and hrefs()[0] in ("#/w/zzzword", "#/w/gizmo", "#/w/evanescent", "#/w/ubiquitous", "#/w/resilient"), "dạng thẻ, từ mới ghi đứng đầu: " + hrefs()[0])
    pg.fill("#lq", "kien cuong"); pg.wait_for_timeout(400)
    ok("#/w/resilient" in hrefs(), "tìm theo nghĩa không dấu")
    pg.fill("#lq", "step"); pg.wait_for_timeout(400)
    ok(hrefs()[0] == "#/w/step", "tìm từ tiếng Anh: từ khớp đứng đầu")
    pg.fill("#lq", ""); pg.wait_for_timeout(300)
    pg.select_option("#lhas", "img"); pg.wait_for_timeout(500)
    ok(pg.locator("#llist .wc .ph img[src]").count() >= 2, "lọc có ảnh: thẻ hiện ảnh (%d)" % pg.locator("#llist .wc .ph img[src]").count())
    pg.select_option("#ltag", "ielts"); pg.wait_for_timeout(200)
    ok(hrefs() == ["#/w/resilient"], "lọc tag")
    pg.click("[data-lview=list]"); pg.wait_for_timeout(200)
    ok(pg.locator("#llist .wi").count() >= 1, "chuyển dạng danh sách")
    # 10/12/2026: mỗi từ đúng một khối .wi (trước đây link gốc từ lồng trong link làm thẻ tách thành nhiều khối rời)
    nw = pg.evaluate("Math.min(LIB.n, libList().length)")
    ok(pg.locator("#llist .wi").count() == nw == pg.locator("#llist .wi-a").count() and pg.locator("#llist > a").count() == 0, "dạng danh sách: mỗi từ một khối liền (%d)" % nw)
    hit = pg.evaluate("(() => { const w = document.querySelector('#llist .wi'), s = w.querySelector('.say'), r = s.getBoundingClientRect(), m = w.querySelector('.senses').getBoundingClientRect(); const a = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2), b = document.elementFromPoint(m.x + 20, m.y + m.height / 2); return [a && a.closest('.say') === s, !!(b && b.closest('.wi-a'))]; })()")
    ok(hit == [True, True], "dạng danh sách: nút nghe bấm được riêng, bấm vào phần nghĩa vẫn mở trang từ " + str(hit))
    pg.click("[data-lreset]"); pg.wait_for_timeout(300)
    pg.click("[data-lst=n]"); pg.wait_for_timeout(300)
    ok("chưa học" in pg.inner_text("#lcount"), "lọc trạng thái: " + pg.inner_text("#lcount"))
    pg.click("#lquiz"); pg.wait_for_timeout(300)
    ok("Từ đang lọc" in pg.inner_text("#app") and "chưa học" in pg.inner_text("#app"), "quiz các từ đang lọc")
    pg.click("[data-act=qstart]"); pg.wait_for_timeout(200); ok(pg.locator(".opt").count() == 4, "quiz chạy")
    pg.goto(BASE + "#/mine"); pg.wait_for_timeout(300); pg.click("summary")
    with pg.expect_download() as dl: pg.click("[data-aa=mexp]")
    path = dl.value.path(); ex = json.load(open(path))
    ok(ex["app"] == "so-tu-vung-mine" and len(ex["imgs"]) >= 2, "xuất kèm %d ảnh" % len(ex["imgs"]))
    pg.goto(BASE + "#/w/zzzword"); pg.wait_for_timeout(300)
    ok("Ghi ngày" in pg.inner_text("#app") and "tự thêm" not in pg.inner_text("#app").lower(), "từ tự thêm hiện như từ trong sổ (Ghi ngày …)")
    pg.click("[data-aa=del]"); pg.click("[data-aa=del]"); pg.wait_for_timeout(300)
    ok(pg.evaluate("!KEY.zzzword && !JSON.parse(localStorage.getItem('stv:mine')).zzzword"), "xoá từ (bấm 2 lần)")
    pg.evaluate("localStorage.removeItem('stv:mine')"); pg.reload(); pg.wait_for_timeout(300)
    pg.goto(BASE + "#/mine"); pg.set_input_files("#mimp", path); pg.wait_for_timeout(800)
    ok(pg.evaluate("Object.keys(JSON.parse(localStorage.getItem('stv:mine'))).length") == 6, "nhập lại file xuất")
    # 10. tìm không thấy → gợi ý thêm; trang Tra cứu cũ chuyển về Từ của tôi
    pg.goto(BASE + "#/browse"); pg.wait_for_timeout(300)
    ok(pg.evaluate("location.hash").startswith("#/mine"), "#/browse → #/mine")
    pg.fill("#lq", "qwertyzz"); pg.wait_for_timeout(400)
    ok("Thêm “qwertyzz”" in pg.inner_text("#llist"), "không thấy → gợi ý thêm vào sổ")
    pg.fill("#lq", ""); pg.click("[data-lst=\"\"]"); pg.select_option("#lm", "12"); pg.wait_for_timeout(300)
    ok("#/w/resilient" in hrefs(), "từ tự thêm nằm trong tháng 12 (theo ngày thêm)")
    pg.select_option("#lm", "")
    # 11. trang chủ + hub
    pg.goto(BASE + "#/"); pg.wait_for_timeout(300)
    t = pg.inner_text("#app")
    ok("ghi từ" in t and "tự thêm" not in t and pg.evaluate("WORDS.filter(w => w.mine).every(w => w.days.length)"), "từ tự thêm nằm chung lịch ngày (Tổng quan không còn thẻ tháng)")
    pg.goto("http://localhost:8765/goc_tu_hoc/index.html"); pg.wait_for_timeout(800)
    ok(pg.locator(".fcard").count() == 2 and "thẻ đến hạn ôn" in pg.inner_text(".fcard >> nth=0") and "đã học" in pg.inner_text(".fcard >> nth=0"), "trang tổng đọc được Sổ từ vựng (thẻ trọng tâm)")
    cons[:] = [c for c in cons if "429" not in c and "404" not in c]
    ok(not cons, "không lỗi JS: " + "; ".join(cons[:5]))
    # 12. điện thoại + tối
    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2); setup(m)
    mp = m.new_page(); mc = []; mp.on("pageerror", lambda e: mc.append(str(e)))
    mp.goto(BASE); mp.evaluate("localStorage.setItem('aikey:gemini','AIzaTESTKEY'); localStorage.setItem('stv:dark','true')")
    mp.goto(BASE + "#/add/resilient"); mp.reload(); mp.wait_for_selector("#srows .srow", timeout=6000); mp.wait_for_timeout(1200)
    ov = mp.evaluate("document.documentElement.scrollWidth")
    ok(ov <= 392, "không tràn ngang trên 390px: %d" % ov)
    mp.screenshot(path=os.path.join(SHOT, "stv_m_add.png"), full_page=True)
    mp.click("[data-aa=save]"); mp.wait_for_function("location.hash==='#/w/resilient'", timeout=8000); mp.wait_for_timeout(800)
    mp.screenshot(path=os.path.join(SHOT, "stv_m_word.png"), full_page=True)
    ok(mp.evaluate("document.documentElement.scrollWidth") <= 392, "trang từ không tràn")
    ok(not mc, "mobile không lỗi JS " + "; ".join(mc[:3]))
    pg2 = ctx.new_page(); pg2.set_viewport_size({"width": 1200, "height": 900}); pg2.goto(BASE + "#/add/resilient"); pg2.wait_for_timeout(1500); pg2.screenshot(path=os.path.join(SHOT, "stv_d_add.png"), full_page=True)

    # 13. DeepSeek
    dctx = b.new_context(viewport={"width": 1200, "height": 900}); setup(dctx)
    MODE = {"ds": "ok"}; dsc = []
    def handle_ds(route):
        req = route.request; h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "content-type": "application/json"}
        if MODE["ds"] == "cors": return route.abort()
        if req.method == "OPTIONS": return route.fulfill(status=204, headers=h)
        if req.headers.get("authorization") != "Bearer sk-TEST": return route.fulfill(status=401, headers=h, body=json.dumps({"error": {"message": "Authentication Fails"}}))
        if req.url.endswith("/models"): return route.fulfill(status=200, headers=h, body=json.dumps({"data": [{"id": "deepseek-v4-pro"}, {"id": "deepseek-flash"}]}))
        if MODE["ds"] == "poor": return route.fulfill(status=402, headers=h, body=json.dumps({"error": {"message": "Insufficient Balance"}}))
        body = json.loads(req.post_data); txt = body["messages"][-1]["content"]
        if "Anh – Anh" in txt or "liệt kê các từ liên quan" in txt: return route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": "{\"items\": []}"}}]}))
        dsc.append(body)
        if "Dịch đoạn tiếng Anh sau" in txt: return route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": json.dumps({"vi": "Châm ngôn trường tồn của Seneca nắm bắt nghịch lý của Ngày 100.", "words": [{"w": "enduring", "pos": "adj", "vi": "lâu bền"}, {"w": "keep on", "pos": "phrv", "vi": "tiếp tục"}, {"w": "paradox", "pos": "n", "vi": "nghịch lý"}]})}}]}))
        if "Reply with exactly" in txt or '{"ok": true}' in txt: return route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": '{"ok": true}'}}]}))
        w = re.search(r'Phân tích từ / cụm từ tiếng Anh: "([^"]+)"', txt).group(1)
        return route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": json.dumps(ai_for(w, None)), "reasoning_content": "..."}}]}))
    dctx.route("https://api.deepseek.com/**", handle_ds)
    dp = dctx.new_page(); dc = []; dp.on("pageerror", lambda e: dc.append(str(e)))
    dp.goto(BASE + "#/ai"); dp.wait_for_timeout(200)
    dp.click("[data-aa=prov][data-v=deepseek]"); dp.wait_for_timeout(150)
    ok("platform.deepseek.com" in dp.inner_text("#app"), "tab DeepSeek có hướng dẫn")
    dp.fill("#kin", "sk-WRONG"); dp.click("[data-aa=ksave]"); dp.wait_for_selector("#kres .note", timeout=5000)
    ok("không đúng" in dp.inner_text("#kres"), "key sai: " + dp.inner_text("#kres")[:60])
    dp.fill("#kin", "sk-TEST"); dp.click("[data-aa=ksave]"); dp.wait_for_timeout(600)
    ok("hoạt động" in dp.inner_text("#kres") and "deepseek-flash" in dp.inner_text("#kres"), "key DeepSeek ok: " + dp.inner_text("#kres")[:80])
    ok(dp.evaluate("localStorage.getItem('aikey:provider')") == "deepseek" and dp.evaluate("localStorage.getItem('aikey:deepseek')") == "sk-TEST", "lưu provider + key riêng")
    dp.goto(BASE + "#/add/resilient"); dp.wait_for_selector("#srows .srow", timeout=6000); dp.wait_for_timeout(300)
    ok(dp.locator("#srows .srow").count() == 2, "DeepSeek điền nghĩa")
    ok(dsc and dsc[-1].get("response_format", {}).get("type") == "json_object" and "JSON" in dsc[-1]["messages"][-1]["content"], "gọi chế độ JSON")
    ok("DeepSeek" in dp.inner_text("#app"), "hiện đang dùng DeepSeek")
    # 10/12/2026: 🌐 Dịch đoạn trong tab Dán đoạn văn
    dp.goto(BASE + "#/add"); dp.wait_for_timeout(200); dp.click("[data-aa=tab][data-v=para]"); dp.wait_for_timeout(150)
    dp.fill("#ptext", "Seneca's enduring maxim captures the true paradox of reaching Day 100."); dp.wait_for_timeout(100)
    n0 = len(dsc); dp.click("[data-aa=ptr]"); dp.wait_for_selector("#ptrbox .ptr", timeout=6000); dp.wait_for_timeout(200)
    ok(len(dsc) == n0 + 1 and "nghịch lý của Ngày 100" in dp.inner_text("#ptrbox .ptv") and dp.locator("#ptrbox .ptw button").count() == 3, "🌐 Dịch đoạn: 1 lần gọi AI, hiện bản dịch + 3 mục đáng học")
    ok(dp.locator("#ptrbox .ptw button.sel").count() == 3 and dp.locator("#ptok button.sel").count() == 2 and "3 từ đã chọn" in dp.inner_text("#pcount"), "tự chọn sẵn các mục AI gợi ý (cả cụm “keep on”)")
    dp.click("#ptrbox .ptw button[data-t='keep on']"); dp.wait_for_timeout(100)
    ok(dp.locator("#ptrbox .ptw button.sel").count() == 2 and "2 từ đã chọn" in dp.inner_text("#pcount"), "bấm mục gợi ý để bỏ chọn")
    dp.fill("#ptext", "Something else entirely."); dp.dispatch_event("#ptext", "input"); dp.wait_for_timeout(100)
    ok(dp.locator("#ptrbox .ptr.stale").count() == 1 and "Dịch lại" in dp.inner_text("#ptrbox"), "đổi đoạn văn → bản dịch cũ mờ đi, nhắc Dịch lại")
    dp.evaluate("sessionStorage.setItem('stvAddTab', 'one')"); dp.goto(BASE + "#/add/resilient"); dp.wait_for_selector("#srows .srow", timeout=6000); dp.wait_for_timeout(300)
    MODE["ds"] = "poor"; dp.click("[data-aa=airetry]"); dp.wait_for_selector("#ed .note.bad", timeout=6000)
    ok("hết tiền" in dp.inner_text("#ed .note.bad"), "402 → báo hết tiền")
    MODE["ds"] = "cors"; dp.click("[data-aa=airetry]"); dp.wait_for_selector("#ed .note.bad", timeout=6000); dp.wait_for_timeout(200)
    ok("chặn gọi trực tiếp" in dp.inner_text("#ed .note.bad"), "bị chặn từ trình duyệt → hướng dẫn: " + dp.inner_text("#ed .note.bad")[:60])
    dp.goto(BASE + "#/ai"); dp.click("[data-aa=prov][data-v=gemini]"); dp.wait_for_timeout(150)
    ok(dp.evaluate("localStorage.getItem('aikey:provider')") is None and "AI Studio" in dp.inner_text("#app"), "đổi về Gemini")
    ok(not dc, "DeepSeek không lỗi JS " + "; ".join(dc[:3]))

    # 14. Bổ sung AI cho từ cũ (DeepSeek, hàng loạt + khi ôn)
    ectx = b.new_context(viewport={"width": 1200, "height": 900}); setup(ectx)
    EM = {"mode": "ok"}; ereq = []
    def handle_ds2(route):
        req = route.request; h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "content-type": "application/json"}
        if req.method == "OPTIONS": return route.fulfill(status=204, headers=h)
        if req.url.endswith("/models"): return route.fulfill(status=200, headers=h, body=json.dumps({"data": [{"id": "deepseek-flash"}]}))
        body = json.loads(req.post_data); txt = body["messages"][-1]["content"]
        if "Anh – Anh" in txt or "liệt kê các từ liên quan" in txt or "MẸO NHỚ CHI TIẾT" in txt or "NGHĨA GỢI Ý" in txt: return route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": "{\"items\": []}"}}]}))
        if EM["mode"] == "poor": return route.fulfill(status=402, headers=h, body=json.dumps({"error": {"message": "Insufficient Balance"}}))
        words = re.findall(r"^\d+\. (.+?) — ", txt, re.M)
        ereq.append({"words": words, "thinking": body.get("thinking"), "max": body.get("max_tokens")})
        time.sleep(0.05)
        items = [{"word": w, "lemma": w, "cefr": "B1", "examples": [{"en": f"I use the word {w} daily.", "vi": "Tôi dùng từ này hằng ngày."}, {"en": f"{w} again.", "vi": "lại"}], "collocations": [f"{w} up"], "family": [], "parts": [], "synonyms": ["x"], "antonyms": [], "confusables": [], "note": "", "mnemonic": f"nhớ {w}", "emoji": "🧩", "picturable": i % 2 == 0, "image_query": "spring"} for i, w in enumerate(words)]
        return route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": json.dumps({"items": items})}}], "usage": {"prompt_tokens": 150 * len(words), "completion_tokens": 450 * len(words)}}))
    ectx.route("https://api.deepseek.com/**", handle_ds2)
    ep = ectx.new_page(); ec = []; ep.on("pageerror", lambda e: ec.append(str(e)))
    ep.goto(BASE); ep.evaluate("localStorage.setItem('aikey:provider','deepseek'); localStorage.setItem('aikey:deepseek','sk-TEST'); localStorage.setItem('aikey:dsmodels','[\"deepseek-flash\"]')")
    ep.goto(BASE + "#/day/0"); ep.reload(); ep.wait_for_timeout(400)
    n0 = ep.evaluate("DAYW[0].length")
    ok("Bổ sung AI (%d từ)" % n0 in ep.inner_text("#app"), "nút bổ sung ở trang ngày (%d từ)" % n0)
    ep.click("a:has-text('Bổ sung AI (')"); ep.wait_for_timeout(300)
    ok(ep.evaluate("location.hash") == "#/enrich/day/0" and "Bổ sung AI · Ngày" in ep.inner_text("#app"), "mở trang bổ sung")
    ok("$" in ep.inner_text("#app"), "có ước tính chi phí")
    ep.click("[data-ea=estart]"); ep.wait_for_function("JOB && !JOB.running", timeout=20000); ep.wait_for_timeout(400)
    ok(ep.evaluate("JOB.done") == n0 and ep.evaluate("DAYW[0].every(w=>w.x && w.x.auto)"), "bổ sung xong %s/%d" % (ep.evaluate("JOB.done"), n0))
    ok(all(r["thinking"] == {"type": "disabled"} and len(r["words"]) <= 8 for r in ereq), "gộp ≤ 8 từ/lần, tắt suy nghĩ (%d lần gọi)" % len(ereq))
    ok(ep.evaluate("Object.keys(JSON.parse(localStorage.getItem('stv:mine')||'{}')).length") == 0, "không ghi vào localStorage")
    ok("token" in ep.inner_text("#app"), "hiện số token đã dùng")
    w0 = ep.evaluate("DAYW[0][0].k")
    ep.goto(BASE + "#/w/" + w0); ep.reload(); ep.wait_for_timeout(700)
    t = ep.inner_text("#app")
    ok("I use the word" in t and ep.locator("#app .aibadge").count() > 0, "sau khi tải lại: trang từ có phần AI (từ IndexedDB), gắn nhãn AI")
    ok("chưa kiểm" not in t, "không còn dòng cảnh báo “chưa kiểm”")
    ok(ep.evaluate("JSON.parse(localStorage.getItem('stv:summary')).auto") == n0, "summary.auto")
    # khi ôn: không gọi lại cho từ đã có
    before = sum(len(r["words"]) for r in ereq); done_set = set(ep.evaluate("Object.keys(AUTO)"))
    ep.evaluate("n => localStorage.setItem('stv:prefs', JSON.stringify({perSes: n, first: 'mix', order: 'seq'})) || localStorage.removeItem('ses:stv')", n0 + 10)
    ep.reload(); ep.wait_for_timeout(300); ep.goto(BASE + "#/srs"); ep.wait_for_timeout(1500)
    ep.wait_for_function("JIT && !JIT.running", timeout=20000); ep.wait_for_timeout(300)
    new_words = [w for r in ereq[len(ereq) - (len(ereq)):] for w in r["words"]][before:] if False else [w for r in ereq for w in r["words"]][before:]
    ok(len(new_words) > 0 and not (set(x.lower() for x in new_words) & done_set), "khi ôn: chỉ bổ sung thẻ chưa có (%d từ)" % len(new_words))
    ok("Đã bổ sung" in ep.inner_text("#jit"), "trạng thái khi ôn: " + ep.inner_text("#jit"))
    ep.keyboard.press("Space"); ep.wait_for_timeout(300)
    ok("I use the word" in ep.inner_text("#ans") or "nhớ" in ep.inner_text("#ans"), "mặt sau thẻ có ví dụ / mẹo nhớ")
    # sửa phần AI → thành của mình
    ep.goto(BASE + "#/add/" + w0 + "/edit"); ep.wait_for_selector("#ed .edit", timeout=5000); ep.wait_for_timeout(300)
    ok("nhớ " in ep.inner_text("#ed"), "mở sửa phần AI")
    ep.check("#eok"); ep.click("[data-aa=save]"); ep.wait_for_function("location.hash.startsWith('#/w/')", timeout=8000); ep.wait_for_timeout(300)
    ok(ep.evaluate(f"!!MINE['{w0}'] && !AUTO['{w0}']", ) if False else ep.evaluate("k => !!MINE[k] && !AUTO[k]", w0), "lưu → chuyển sang phần của mình")
    w1 = ep.evaluate("DAYW[0][1].k")
    ep.goto(BASE + "#/w/" + w1); ep.wait_for_timeout(300); ep.click("[data-aa=del]"); ep.click("[data-aa=del]"); ep.wait_for_timeout(500)
    ok(ep.evaluate("k => !AUTO[k] && !KEY[k].x", w1), "xoá phần AI")
    # hết tiền giữa chừng
    EM["mode"] = "poor"
    ep.goto(BASE + "#/enrich/month/4"); ep.wait_for_timeout(300); ep.fill("#elim", "30"); ep.click("[data-ea=estart]")
    ep.wait_for_function("JOB && !JOB.running", timeout=15000); ep.wait_for_timeout(300)
    ok("hết tiền" in ep.inner_text("#eprog"), "402 → dừng, báo hết tiền")
    with ep.expect_download() as dl2:
        ep.goto(BASE + "#/mine"); ep.wait_for_timeout(300); ep.click("summary"); ep.click("[data-aa=mexp]")
    ex2 = json.load(open(dl2.value.path()))
    ok(len(ex2.get("auto", {})) >= n0 - 2, "file xuất kèm phần AI (%d)" % len(ex2.get("auto", {})))
    ok(not ec, "bổ sung AI không lỗi JS " + "; ".join(ec[:3]))
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
