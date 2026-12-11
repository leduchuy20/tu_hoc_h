"""Test 🗣️ Luyện nói (Sổ từ vựng #/noi + kiểu thẻ 🗣️ Nói từ). Micro giả (window.__SAY) + DeepSeek giả.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_noi.py"""
import sys, json, re
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
FAKE = """window.__SAY = '';
class FakeSR { start() { const s = this; window.__srN = (window.__srN || 0) + 1; setTimeout(() => { const alts = (Array.isArray(window.__SAY) ? window.__SAY : [window.__SAY]).map(t => ({ transcript: t })); alts.isFinal = true;
  if (window.__SAY !== null && s.onresult) s.onresult({ resultIndex: 0, results: [alts] }); if (!s.continuous) setTimeout(() => s.onend && s.onend(), 10); }, 60); }
  stop() { setTimeout(() => this.onend && this.onend(), 10); } abort() { this.stop(); } }
window.webkitSpeechRecognition = FakeSR; window.SpeechRecognition = FakeSR;"""
prompts = []
def ds(route):
    if route.request.method == "OPTIONS": return route.fulfill(status=204, headers={"access-control-allow-origin": "*", "access-control-allow-headers": "*"})
    p = json.loads(route.request.post_data)["messages"][-1]["content"]; prompts.append(p)
    if "role-playing" in p: res = {"reply": "Sure! Small or large?", "reply_vi": "Được chứ! Cỡ nhỏ hay lớn?", "fix": {"ok": False, "better": "Can I have an iced coffee, please?", "why": "Thêm “please” cho lịch sự."}, "hints": ["Large, please.", "Small, please."], "done": False}
    elif "just practised" in p: res = {"score": 8, "good": ["Gọi món rõ ràng"], "mistakes": [{"you": "I want coffee", "better": "Can I have a coffee, please?", "why": "Lịch sự hơn"}], "phrases": ["To go, please."], "tip": "Nói chậm hơn một chút."}
    elif "spoke for" in p: res = {"level": "A2", "summary": "Bạn nói khá trôi chảy.", "good": ["Dùng thì hiện tại đúng"], "errors": [{"you": "I has a brother", "better": "I have a brother", "why": "Chủ ngữ I đi với have"}], "better": "My name is Huy and I have one brother.", "next": ["Thêm từ nối"]}
    else: res = {}
    route.fulfill(status=200, content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps({"choices": [{"message": {"content": json.dumps(res, ensure_ascii=False)}}], "usage": {"prompt_tokens": 100, "completion_tokens": 50}}))
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={"width": 1200, "height": 900})
    c.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body="")); c.route("https://api.deepseek.com/**", ds); c.add_init_script(FAKE)
    pg = c.new_page(); cons = []; pg.on("pageerror", lambda e: cons.append(str(e)))
    say = lambda t: pg.evaluate("t => window.__SAY = t", t)
    pg.goto(BASE); pg.evaluate("() => { localStorage.setItem('aikey:provider', 'deepseek'); localStorage.setItem('aikey:deepseek', 'sk-test'); }")
    # tổng quan
    pg.goto(BASE + "#/noi"); pg.wait_for_timeout(300)
    ok(pg.locator(".nav a[data-r=noi].on").count() == 1 and pg.locator(".noi-card").count() == 5 and "15–20 phút" in pg.inner_text("#app"), "🗣️ Nói: tab trên thanh trên, 5 phần + kế hoạch mỗi ngày")
    # nghe – nhại
    pg.goto(BASE + "#/noi/nhai"); pg.wait_for_timeout(300)
    s0 = pg.inner_text("#shEn")
    ok(s0.startswith("I am a university student") and "Đoạn 1 · My Morning Routine" in pg.inner_text("#app"), "nghe – nhại: câu đầu đoạn Oxford A1 số 1")
    say("I am a university student and I believe a good morning makes a good day"); pg.click(".mic[data-k=sh]"); pg.wait_for_timeout(250)
    ok("100%" in pg.inner_text("#shOut") and "Tuyệt" in pg.inner_text("#shOut"), "nói đủ câu → 100% Tuyệt")
    say(["I am university student and I believe good morning make good day", "I am a university student"]); pg.click(".mic[data-k=sh]"); pg.wait_for_timeout(250)
    t = pg.inner_text("#shOut")
    ok(pg.locator("#shOut .w-miss").count() >= 3 and "Máy nghe được" in t and re.search(r"\b[5-8]\d%", t), "nói thiếu → tô đỏ chữ thiếu, chọn cách nghe khớp nhất")
    pg.click("[data-act=shnext]"); pg.wait_for_timeout(200)
    ok(pg.inner_text("#shEn") != s0, "câu tiếp")
    pg.goto(BASE + "#/"); pg.goto(BASE + "#/noi/nhai"); pg.wait_for_timeout(300)
    o = pg.evaluate("JSON.parse(localStorage.getItem('stv:noi'))")
    ok(o["sh"]["n"] == 1 and o["sh"]["pos"]["A1"] == [0, 1] and pg.inner_text("#shEn") != s0, "lưu tiến độ: mở lại tiếp từ câu sau câu đã nhại")
    pg.click("[data-sh=src] button[data-v=A2]"); pg.wait_for_timeout(200)
    ok("Đoạn 17" in pg.inner_text("#app"), "chuyển sang câu Oxford A2")
    # mẫu câu
    pg.goto(BASE + "#/noi/mau"); pg.wait_for_timeout(200)
    ok(pg.locator(".pat-t").count() == 20, "20 chủ đề mẫu câu")
    pg.goto(BASE + "#/noi/mau/me"); pg.wait_for_timeout(200)
    ok(pg.locator(".pat-row").count() == 8, "chủ đề: 8 mẫu câu")
    say("my name is Linh but you can call me Lily"); pg.click(".mic[data-k='pat:me:0']"); pg.wait_for_timeout(250)
    ok("✓ Đạt" in pg.inner_text("#patOut0") and pg.locator("#pat0 .ok-tag").count() == 1, "mẫu câu: nói đúng khung + thông tin riêng → đạt")
    say("my name is Linh"); pg.click(".mic[data-k='pat:me:1']"); pg.wait_for_timeout(250)
    ok("Chưa đạt" in pg.inner_text("#patOut1") and "years" in pg.inner_text("#patOut1"), "nói sai khung → chưa đạt, chỉ chữ còn thiếu")
    say("nice to meet you what about you"); pg.click(".mic[data-k='pat:me:7']"); pg.wait_for_timeout(250)
    ok("✓ Đạt" in pg.inner_text("#patOut7"), "mẫu câu không có chỗ trống: nói đúng là đạt")
    # trò chuyện AI
    pg.goto(BASE + "#/noi/ai/coffee"); pg.wait_for_timeout(300)
    ok("Welcome to Sunny Café" in pg.inner_text("#chat") and pg.locator(".mic[data-k=ai]").count() == 1, "trò chuyện: AI mở đầu theo tình huống")
    say("can I have an iced coffee"); pg.click(".mic[data-k=ai]"); pg.wait_for_timeout(700)
    t = pg.inner_text("#chat")
    ok("can I have an iced coffee" in t and "Small or large?" in t and "Can I have an iced coffee, please?" in t and any("Sunny Café" in x and "Learner: can I have an iced coffee" in x for x in prompts), "nói → gửi AI cả hội thoại; AI trả lời + câu sửa")
    pg.click("[data-act=aihint]"); pg.wait_for_timeout(100)
    ok("Large, please." in pg.inner_text("#aiHint"), "💡 gợi ý câu trả lời")
    pg.fill("#aiIn", "Large please"); pg.press("#aiIn", "Enter"); pg.wait_for_timeout(600)
    ok(pg.locator(".msg.me").count() == 2, "gõ / sửa câu rồi Enter")
    pg.click("[data-act=aiend]"); pg.wait_for_timeout(900)
    t = pg.inner_text("#aiSum")
    ok("8/10" in t and "To go, please." in t and "Nói chậm hơn" in t, "kết thúc → nhận xét: điểm, lỗi, câu hay, lời khuyên")
    ok(pg.evaluate("JSON.parse(localStorage.getItem('stv:noi')).ai[0].id") == "coffee", "lưu buổi trò chuyện")
    # nói 1 phút
    pg.goto(BASE + "#/noi/1phut"); pg.wait_for_timeout(300)
    pg.select_option("#monoT", "family"); pg.wait_for_timeout(200)
    ok("Gia đình bạn có những ai" in pg.inner_text("#app"), "nói 1 phút: chọn chủ đề, hiện 3 gợi ý")
    say("there are four people in my family I has a brother he is a student and my father is a teacher we often have dinner together")
    pg.click(".mic[data-k=mono]"); pg.wait_for_timeout(400)
    ok("there are four people" in pg.inner_text("#monoLive") and pg.locator(".mic.on").count() == 1, "đang nói: chữ hiện dần, micro sáng")
    pg.click(".mic[data-k=mono]"); pg.wait_for_timeout(300)
    t = pg.inner_text("#monoRes")
    ok("26\ntừ" in t and "từ / phút" in t, "dừng → đếm 26 từ, tính từ / phút")
    pg.click("[data-act=monofb]"); pg.wait_for_timeout(700)
    t = pg.inner_text("#monoRes")
    ok("A2" in t and "I have a brother" in t and "Nói lại tự nhiên hơn" in t and any("spoke for" in x and "I has a brother" in x for x in prompts), "AI nhận xét: trình độ, lỗi, bản nói lại")
    pg.goto(BASE + "#/noi"); pg.goto(BASE + "#/noi/1phut"); pg.wait_for_timeout(200)
    ok(pg.locator(".mh").count() == 1 and "A2" in pg.inner_text(".mh"), "lịch sử các lần nói")
    # âm khó
    pg.goto(BASE + "#/noi/am"); pg.wait_for_timeout(200)
    ok(pg.locator(".pat-t").count() == 11, "11 nhóm âm khó")
    pg.goto(BASE + "#/noi/am/th"); pg.wait_for_timeout(200)
    for k in range(8):
        w, other = pg.evaluate("PRS.q[PRS.i]")
        say(w if k % 2 == 0 else other); pg.click(".mic[data-k=pron]"); pg.wait_for_timeout(200)
        if k == 0: ok("✓ Đúng" in pg.inner_text("#prOut"), "nói đúng từ → ✓")
        if k == 1: ok("Máy nghe thành" in pg.inner_text("#prOut"), "nói thành từ kia → báo máy nghe nhầm")
        pg.click("[data-act=prnext]"); pg.wait_for_timeout(150)
    ok("Đúng 4/8" in pg.inner_text("#app") and pg.evaluate("JSON.parse(localStorage.getItem('stv:noi')).pron.th") == 50, "kết quả nhóm âm + lưu điểm")
    # kiểu thẻ 🗣️ Nói từ trong SRS
    ks = pg.evaluate("""() => { const ws = WORDS.filter(w => /^[a-z]{5,9}$/.test(w.k)).slice(0, 3), t = today(); ws.forEach(w => SRS[w.k] = { r: 2, i: 3, e: 2.5, l: 0, d: t }); saveSRS(); localStorage.removeItem('ses:stv'); return ws.map(w => w.k); }""")
    pg.goto(BASE + "#/"); pg.evaluate("([k, v]) => { PREF[k] = v; savePref(); if (k === 'perSes' || k === 'first' || k === 'order') clearSes(); }", ["dir", "speak"]); pg.evaluate("([k, v]) => { PREF[k] = v; savePref(); if (k === 'perSes' || k === 'first' || k === 'order') clearSes(); }", ["first", "old"]); pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
    k0 = pg.evaluate("SES.q[0].w.k")
    ok(pg.locator(".fc .mic[data-k=card]").count() == 1 and pg.evaluate("SES.q[0].dir") == "speak", "SRS · 🗣️ Nói từ: thẻ có nút micro")
    say(["something else", k0.capitalize()]); pg.click(".fc .mic[data-k=card]"); pg.wait_for_timeout(300)
    ok("Đúng rồi" in pg.inner_text("#sbox") and pg.locator(".rate button").count() == 3, "nói đúng từ (chọn đúng trong các cách nghe) → Khó / Nhớ / Dễ")
    pg.keyboard.press("Enter"); pg.wait_for_timeout(150)
    say("banana"); pg.click(".fc .mic[data-k=card]"); pg.wait_for_timeout(300)
    ok("Chưa đúng" in pg.inner_text("#sbox") and pg.locator(".rate button").count() == 1, "nói sai → chỉ còn Quên")
    pg.evaluate("() => { PREF.dir = 'en'; savePref(); localStorage.removeItem('ses:stv'); }")
    pg.goto(BASE + "#/luyen"); pg.wait_for_timeout(200)
    ok(pg.locator("[data-ps=mode] button[data-v=speak]").count() == 1, "trang Luyện có kiểu 🗣️ Nói từ")
    ok(not cons, "không lỗi JS " + "; ".join(cons[:3]))
    # trình duyệt không nhận giọng nói → gõ tay
    c2 = b.new_context(); c2.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body="")); c2.add_init_script("delete window.webkitSpeechRecognition; delete window.SpeechRecognition;")
    q = c2.new_page(); q.goto(BASE + "#/noi/nhai"); q.wait_for_timeout(300)
    ok(q.locator(".mic").count() == 0 and q.locator("[data-typed=sh]").count() == 1 and "Chrome" in q.inner_text("#app"), "không có nhận giọng nói: báo dùng Chrome / Edge, cho gõ câu vừa nói")
    q.fill("[data-typed=sh]", q.inner_text("#shEn")); q.click("[data-act=typed]"); q.wait_for_timeout(200)
    ok("100%" in q.inner_text("#shOut"), "gõ câu → vẫn chấm")
    ok(q.evaluate("drillMode(WORDS[0], 'speak')") == "type", "không nhận giọng nói: thẻ Nói từ chuyển sang Gõ từ")
    c2.close()
    # điện thoại + tối
    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2); m.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body="")); m.add_init_script(FAKE)
    mp = m.new_page(); mp.goto(BASE); mp.evaluate("localStorage.setItem('stv:dark', 'true')")
    for h, f in [("#/noi", "noi_home"), ("#/noi/nhai", "noi_nhai"), ("#/noi/mau/food", "noi_mau"), ("#/noi/ai/directions", "noi_ai"), ("#/noi/1phut", "noi_mono"), ("#/noi/am/sh", "noi_am")]:
        mp.goto(BASE + h); mp.reload(); mp.wait_for_timeout(500); mp.screenshot(path="/tmp/%s.png" % f, full_page=True)
        ok(mp.evaluate("document.documentElement.scrollWidth") <= 392, "điện thoại %s không tràn ngang" % h)
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
