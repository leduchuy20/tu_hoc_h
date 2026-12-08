"""Test đồng bộ đám mây (Firebase giả lập trong fsmock.py): 2 thiết bị, gộp, điều kiện updateTime, IndexedDB của Sổ từ vựng.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_cloud.py"""
import json, sys, os, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fsmock import FB
from playwright.sync_api import sync_playwright
ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV, WF = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html", ROOT + "word_form/word_form.html"
CFG = 'const firebaseConfig = {\n  apiKey: "AIzaFAKE",\n  authDomain: "gth-test.firebaseapp.com",\n  projectId: "gth-test",\n  storageBucket: "x"\n};'
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
fb = FB()
def device(b, name, vp=(1200, 900)):
    ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]})
    fb.setup(ctx); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    pg = ctx.new_page(); pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    return ctx, pg
def login(pg, email, pw, create):   # thẻ ☁️ trang tổng → hộp đăng nhập nổi (#gthLogin)
    pg.goto(HUB); pg.wait_for_selector("#cloudBox textarea, #cloudBox [data-cl=login], #cloudBox [data-cl=sync]", timeout=5000)
    if pg.locator("#clCfg").count():
        pg.fill("#clCfg", CFG); pg.click("[data-cl=cfg]"); pg.wait_for_selector("[data-cl=login]")
    pg.click("[data-cl=signup]" if create else "[data-cl=login]"); pg.wait_for_selector("#glEmail")
    modal(pg, email, pw, create)
def modal(pg, email, pw, create=False):
    pg.fill("#glEmail", email); pg.fill("#glPw", pw)
    if create: pg.fill("#glPw2", pw)
    pg.click("#gthLogin .gl-go")
def ls(pg, k): return pg.evaluate("k => localStorage.getItem(k)", k)
with sync_playwright() as p:
    b = p.chromium.launch()
    # ---------- Máy A: đã có tiến độ ----------
    A, pa = device(b, "A")
    pa.goto(STV); pa.wait_for_timeout(300)
    pa.evaluate("""() => { const t = today();
      localStorage.setItem('stv:srs', JSON.stringify({step:{r:2,i:3,e:2.5,l:0,d:t+3}, word:{r:1,i:1,e:2.5,l:0,d:t}}));
      localStorage.setItem('wf:quiz', JSON.stringify({"0": 80, "1": 60}));
      localStorage.setItem('stv:mine', JSON.stringify({gizmo:{w:'gizmo',at:1000,s:[['n','','đồ chơi']],img:{src:'own',idb:true}}}));
      localStorage.setItem('aikey:deepseek','sk-SECRET'); localStorage.setItem('npaz-done', JSON.stringify({ch1:true})); }""")
    # IndexedDB: phần AI 3 từ + ảnh của mình
    pa.evaluate("""async () => { for (const k of ['step','word','glamour']) await IDB.xput(k, {w:k, at: 5000, auto:1, ai:{examples:[{en:'A '+k, vi:'x'}]}, emoji:'🧩'});
      const c = document.createElement('canvas'); c.width = 60; c.height = 40; c.getContext('2d').fillRect(0,0,60,40);
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg')); await IDB.put('gizmo', b); }""")
    pa.reload(); pa.wait_for_timeout(500)
    ok(pa.evaluate("Object.keys(AUTO).length") == 3, "máy A có 3 từ AI trong IndexedDB")
    login(pa, "huy@test.vn", "123", True); pa.wait_for_timeout(500)
    ok("ít nhất 6" in pa.inner_text("#gthLogin"), "mật khẩu ngắn → báo lỗi: " + pa.inner_text("#gthLogin .gl-msg")[:60])
    modal(pa, "huy@test.vn", "matkhau123", True); pa.wait_for_timeout(1500)
    ok(pa.locator("#gthLogin").is_hidden(), "tạo tài khoản xong → hộp đăng nhập tự đóng")
    t = pa.inner_text("#cloudBox")
    pa.locator("#cloudBox .cl-st").screenshot(path="/tmp/cloud_card.png"); ok("Tài khoản huy@test.vn" in t and pa.locator("#cloudBox .cl-st .cl-flow .cl-node").count() == 3, "máy A tạo tài khoản + đồng bộ: thẻ trạng thái Trên máy → Chờ gửi → Trên mây")
    kv = fb.kv("uid1")
    ok("stv:srs" in kv and "wf:quiz" in kv and "npaz-done" in kv and "stv:mine" in kv, "đã đẩy tiến độ lên mây (%d khoá)" % len(kv))
    ok("aikey:deepseek" in kv and not any(k.startswith("cloud:") for k in kv), "API key được lưu lên Firebase, khoá cloud: thì không")
    ok(all("~" in n or ":" not in n for n in [d["name"].split("/")[-1] for d in kv.values()]), "id doc không chứa dấu :")
    # mở Sổ từ vựng → đẩy IndexedDB
    pa.goto(STV); pa.wait_for_timeout(2500)
    ok(len(fb.coll("uid1", "stvx")) == 3 and len(fb.coll("uid1", "stvi")) == 1, "đẩy phần AI (%d) + ảnh của mình (%d)" % (len(fb.coll("uid1", "stvx")), len(fb.coll("uid1", "stvi"))))
    # ---------- Máy B: điện thoại mới ----------
    B, pb = device(b, "B", (390, 844))
    pb.goto(STV); pb.wait_for_timeout(300)   # trang tạo dữ liệu mặc định (stv:summary…)
    login(pb, "huy@test.vn", "sai-mat-khau", False); pb.wait_for_timeout(800)
    ok("Sai email hoặc mật khẩu" in pb.inner_text("#gthLogin") and pb.input_value("#glEmail") == "huy@test.vn", "sai mật khẩu → báo lỗi, giữ email")
    pb.fill("#glPw", "matkhau123"); pb.click("#gthLogin .gl-go"); pb.wait_for_timeout(2500)
    ok(json.loads(ls(pb, "stv:srs") or "{}").get("step", {}).get("r") == 2, "máy B kéo tiến độ Sổ từ vựng về")
    ok(json.loads(ls(pb, "wf:quiz") or "{}").get("0") == 80 and json.loads(ls(pb, "npaz-done") or "{}").get("ch1"), "máy B có tiến độ Word form + Ngữ pháp")
    ok(ls(pb, "aikey:deepseek") == "sk-SECRET", "máy B đăng nhập là có API key, không phải dán lại")
    pb.goto(STV); pb.wait_for_timeout(3000)
    ok(pb.evaluate("Object.keys(AUTO).length") == 3 and pb.evaluate("!!KEY.gizmo && KEY.gizmo.mine"), "máy B có phần AI + từ tự thêm")
    ok(pb.evaluate("IDB.get('gizmo').then(b => !!b && b.size > 100)"), "máy B có ảnh của mình")
    pb.goto(STV + "#/w/gizmo"); pb.wait_for_timeout(800)
    ok((pb.get_attribute(".wp img.pic", "src") or "").startswith("blob:"), "ảnh hiện trên trang từ ở máy B")
    # ---------- hai máy cùng học, rồi đồng bộ ----------
    pa.goto(STV); pa.wait_for_timeout(1500); pb.goto(STV); pb.wait_for_timeout(1500)
    pa.evaluate("() => { SRS.alpha = {r:1,i:1,e:2.5,l:0,d:today()+1}; SRS.word = {r:3,i:7,e:2.6,l:0,d:today()+7}; saveSRS(); }")
    pb.evaluate("() => { SRS.beta = {r:1,i:1,e:2.5,l:0,d:today()+1}; SRS.word = {r:2,i:3,e:2.5,l:0,d:today()+3}; saveSRS(); }")
    pa.evaluate("GTHCloud.push()"); pa.wait_for_timeout(800)
    n_before = len([c for c in fb.calls if c[1].endswith(":commit")])
    pb.evaluate("GTHCloud.push().catch(e => window.__e = String(e))"); pb.wait_for_timeout(2500)   # điều kiện updateTime hỏng → đồng bộ đủ + gộp → tải lại
    pb.wait_for_timeout(1500)
    srs_b = json.loads(ls(pb, "stv:srs")); srs_cloud = json.loads(fb.kv("uid1")["stv:srs"]["fields"]["v"]["stringValue"])
    ok("alpha" in srs_b and "beta" in srs_b and srs_b["word"]["r"] == 3, "máy B gộp: có thẻ của cả hai máy, thẻ 'word' lấy bản đã ôn nhiều hơn")
    ok("alpha" in srs_cloud and "beta" in srs_cloud, "trên mây đã là bản gộp")
    pa.goto(HUB); pa.click("[data-cl=sync]"); pa.wait_for_timeout(2500)
    ok("beta" in json.loads(ls(pa, "stv:srs")), "máy A nhận thẻ của máy B")
    # xoá phần AI ở A → B mất theo
    pa.goto(STV + "#/w/step"); pa.wait_for_timeout(1500)
    pa.click("[data-aa=del]"); pa.click("[data-aa=del]"); pa.wait_for_timeout(400)
    pa.evaluate("GTH_CLOUD_HOOKS.find(f => f.name === 'cloudIDB')(GTHCloud, 'quick')"); pa.wait_for_timeout(800)
    ok(fb.coll("uid1", "stvx").get("step", {}).get("fields", {}).get("del", {}).get("booleanValue") is True, "xoá phần AI → ghi dấu xoá lên mây")
    pb.goto(HUB); pb.click("[data-cl=sync]"); pb.wait_for_timeout(1200); pb.goto(STV); pb.wait_for_timeout(2500)
    ok(pb.evaluate("!AUTO.step"), "máy B cũng xoá phần AI đó")
    # khoá lớn (> 300.000 ký tự) được chia phần
    big = "x" * 650000
    pa.goto(HUB); pa.evaluate("v => localStorage.setItem('hca:log', JSON.stringify([v]))", big); pa.click("[data-cl=sync]"); pa.wait_for_timeout(2000)
    ok("hca:log@2" in fb.kv("uid1") and fb.kv("uid1")["hca:log"]["fields"]["n"]["integerValue"] == "3", "khoá lớn chia 3 phần")
    pb.goto(HUB); pb.click("[data-cl=sync]"); pb.wait_for_timeout(2500)
    ok(len(ls(pb, "hca:log") or "") == len(json.dumps([big])), "máy B ghép lại đủ khoá lớn")
    # Rules sai
    fb.deny = True; pa.goto(HUB); pa.click("[data-cl=sync]"); pa.wait_for_timeout(1200)
    ok("Rules" in pa.inner_text("#cloudBox"), "Firestore từ chối → nhắc dán Rules: " + pa.inner_text("#cloudBox .msg.err")[:70])
    fb.deny = False
    # đăng xuất giữ dữ liệu
    pb.goto(HUB); pb.click("[data-cl=out]"); pb.wait_for_timeout(300)
    ok(ls(pb, "stv:srs") and ls(pb, "cloud:auth") is None and pb.locator("[data-cl=login]").count() == 1, "đăng xuất: còn dữ liệu, hiện nút đăng nhập")
    # trang khác (Word form) cũng có đồng bộ
    pa.goto(WF); pa.wait_for_timeout(800)
    ok(pa.evaluate("!!window.GTHCloud && !!GTHCloud.auth()"), "Word form cũng chạy đồng bộ")
    pa.evaluate("localStorage.setItem('wf:quiz', JSON.stringify({'0': 80, '1': 60, '2': 90}))"); pa.evaluate("GTHCloud.push()"); pa.wait_for_timeout(800)
    ok('"2": 90' in fb.kv("uid1")["wf:quiz"]["fields"]["v"]["stringValue"] or '"2":90' in fb.kv("uid1")["wf:quiz"]["fields"]["v"]["stringValue"], "Word form: thay đổi được đẩy lên")

    # ---------- nhãn trạng thái lưu ----------
    D, pd = device(b, "D"); pd.on("dialog", lambda d: (pd.dialogs.append(d.type), d.accept()) if hasattr(pd, "dialogs") else d.accept()); pd.dialogs = []
    pd.goto(HUB); pd.wait_for_timeout(300); pd.fill("#clCfg", CFG); pd.click("[data-cl=cfg]"); pd.wait_for_timeout(200)
    ok("Chưa đăng nhập" in pd.inner_text("#cloudBadge"), "nhãn: chưa đăng nhập")
    pd.click("#cloudBadge"); pd.wait_for_selector("#glEmail")
    ok(pd.url.endswith("index.html") or "#" not in pd.url, "bấm nhãn ‘Chưa đăng nhập’ → mở hộp đăng nhập ngay tại trang")
    modal(pd, "huy@test.vn", "matkhau123"); pd.wait_for_timeout(3500)
    pd.goto(STV); pd.wait_for_timeout(6000)
    ok("Đã lưu" in pd.inner_text("#cloudBadge"), "nhãn: đã lưu sau khi mở trang (" + pd.inner_text("#cloudBadge") + ")")
    bx = pd.evaluate("[document.getElementById('cloudBadge').getBoundingClientRect().left, document.getElementById('hubBack').getBoundingClientRect().right]")
    ok(bx[0] > bx[1], "nhãn nằm cạnh nút Trang chủ, không đè")
    pd.evaluate("() => { SRS.gamma = {r:1,i:1,e:2.5,l:0,d:today()+1}; saveSRS(); }")
    ok("chưa lưu" in pd.inner_text("#cloudBadge") and pd.evaluate("document.getElementById('cloudBadge').className") == "warn" and pd.inner_text("#cloudBadge .ci").strip().isdigit(), "vừa học xong → nhãn cam, có số thay đổi chưa lưu (" + pd.inner_text("#cloudBadge") + ")")
    pd.click("#cloudBadge"); pd.wait_for_timeout(150)
    ok(pd.locator("#cloudPop").is_visible() and "Chờ gửi" in pd.inner_text("#cloudPop") and "Lên mây lúc" in pd.inner_text("#cloudPop") and pd.locator("#cloudPop [data-cp=save]").count() == 1, "bấm nhãn → bảng nhỏ: Trên máy → Chờ gửi → Trên mây + nút Lưu ngay")
    pd.locator("#cloudPop").screenshot(path="/tmp/cloud_pop.png")
    pd.click("#cloudPop [data-cp=save]"); pd.wait_for_timeout(1500)
    ok("gamma" in fb.kv("uid1")["stv:srs"]["fields"]["v"]["stringValue"] and "Đã lưu lên mây" in pd.inner_text("#cloudPop") and pd.evaluate("document.getElementById('cloudBadge').className") == "ok", "Lưu ngay → lên mây, bảng nhỏ đổi sang ‘Đã lưu lên mây’, nhãn xanh")
    pd.keyboard.press("Escape"); pd.wait_for_timeout(100)
    ok(pd.locator("#cloudPop").count() == 0, "Esc đóng bảng nhỏ")
    pd.wait_for_timeout(4000)
    ok("Đã lưu" in pd.inner_text("#cloudBadge") and "gamma" in fb.kv("uid1")["stv:srs"]["fields"]["v"]["stringValue"], "≈ 3 giây sau tự lưu lên mây → 'Đã lưu'")
    D.set_offline(True); pd.evaluate("() => { SRS.delta = {r:1,i:1,e:2.5,l:0,d:today()+1}; saveSRS(); }"); pd.wait_for_timeout(3500)
    ok("Offline" in pd.inner_text("#cloudBadge"), "mất mạng → 'Offline · chưa lưu'")
    D.set_offline(False); pd.evaluate("dispatchEvent(new Event('online'))"); pd.wait_for_timeout(2500)
    ok("Đã lưu" in pd.inner_text("#cloudBadge") and "delta" in fb.kv("uid1")["stv:srs"]["fields"]["v"]["stringValue"], "có mạng lại → tự lưu")
    pd.evaluate("() => { SRS.eps = {r:1,i:1,e:2.5,l:0,d:today()+1}; saveSRS(); }")
    pd.click("#hubBack"); pd.wait_for_timeout(1500)
    ok(not pd.dialogs, "bấm link trong trang khi chưa lưu → không hỏi, trang sau tự lưu")
    pd.wait_for_timeout(3500)
    ok("eps" in fb.kv("uid1")["stv:srs"]["fields"]["v"]["stringValue"], "trang sau đã lưu nốt thay đổi")
    pd.goto(STV); pd.wait_for_timeout(6000)
    pd.evaluate("() => { SRS.zeta = {r:1,i:1,e:2.5,l:0,d:today()+1}; saveSRS(); }")
    pd.close(run_before_unload=True)
    pd2 = D.new_page(); pd2.dialogs = []; pd2.on("dialog", lambda d: (pd2.dialogs.append(d.type), d.accept())); pd2.wait_for_timeout(1000)
    ok("beforeunload" in pd.dialogs, "đóng tab khi còn thay đổi chưa lưu → trình duyệt hỏi lại")
    pd2.goto(STV); pd2.wait_for_timeout(7000)
    ok("zeta" in fb.kv("uid1")["stv:srs"]["fields"]["v"]["stringValue"], "thay đổi lúc đóng được lưu (lúc đóng hoặc lần mở sau)")
    pd2.close(run_before_unload=True); fb.deny = True; pd3 = D.new_page(); pd3.wait_for_timeout(800)
    ok(not pd2.dialogs, "đã lưu hết → đóng tab không hỏi")
    pd3.goto(STV); pd3.wait_for_timeout(5000)
    ok("Lỗi" in pd3.inner_text("#cloudBadge") and pd3.evaluate("document.getElementById('cloudBadge').className") == "bad", "lỗi Firestore → nhãn đỏ 'Lỗi lưu' (" + pd3.inner_text("#cloudBadge") + ")")
    pd3.click("#cloudBadge"); pd3.wait_for_timeout(150)
    ok(pd3.locator("#cloudPop .cp-e").count() == 1 and "an toàn trên máy" in pd3.inner_text("#cloudPop"), "bảng nhỏ khi lỗi: nói rõ dữ liệu vẫn trên máy + hiện lỗi")
    pd3.locator("#cloudPop").screenshot(path="/tmp/cloud_pop_err.png"); pd3.mouse.click(600, 300); pd3.wait_for_timeout(100)
    ok(pd3.locator("#cloudPop").count() == 0, "bấm ra ngoài đóng bảng nhỏ")
    fb.deny = False
    D2, pm = device(b, "D2", (390, 844)); pm.goto(HUB); pm.fill("#clCfg", CFG); pm.click("[data-cl=cfg]"); pm.click("[data-cl=login]"); modal(pm, "huy@test.vn", "matkhau123"); pm.wait_for_timeout(3500)
    pm.evaluate("document.body.classList.add('dark')"); pm.wait_for_timeout(200); pm.locator("#cloudBox .cl-st").screenshot(path="/tmp/cloud_card_m.png")
    ok(pm.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "điện thoại: thẻ trạng thái ☁️ trang tổng không tràn ngang")
    pm.goto(STV); pm.wait_for_function("GTHCloud.state() === 'saved'", timeout=15000); pm.wait_for_timeout(300); pm.screenshot(path="/tmp/badge_m.png")
    w = pm.evaluate("document.getElementById('cloudBadge').getBoundingClientRect().width")
    ok(w < 70, "điện thoại: đã lưu thì nhãn gọn (chỉ ✓, %d px)" % w)
    pm.evaluate("() => { SRS.eta = {r:1,i:1,e:2.5,l:0,d:today()+1}; saveSRS(); }")
    ok("chưa lưu" in pm.inner_text("#cloudBadge"), "điện thoại: chưa lưu thì hiện chữ")

    # ---------- nhiều từ trong một lần ghi (lỗi phân trang cũ: bỏ sót 100 từ / lần ghi 400 từ) ----------
    E, pe = device(b, "E"); pe.goto(STV); pe.wait_for_timeout(300)
    pe.evaluate("async () => { for (const w of WORDS.slice(100, 900)) await IDB.xput(w.k, {w:w.w, at:7000, auto:1, ai:{examples:[]}, emoji:'🧩'}); }")
    login(pe, "nhieu@test.vn", "matkhau123", True); pe.wait_for_timeout(2500); pe.goto(STV); pe.wait_for_timeout(7000)
    uidE = fb.users["nhieu@test.vn"][1]
    ok(len(fb.coll(uidE, "stvx")) == 800, "đẩy đủ 800 từ có phần AI (%d)" % len(fb.coll(uidE, "stvx")))
    F, pf = device(b, "F"); login(pf, "nhieu@test.vn", "matkhau123", False); pf.wait_for_timeout(2500); pf.goto(STV); pf.wait_for_timeout(8000)
    ok(pf.evaluate("Object.keys(AUTO).length") == 800, "máy khác kéo về đủ 800 / 800 (%d)" % pf.evaluate("Object.keys(AUTO).length"))
    pf.goto(STV + "#/enrich/all"); pf.wait_for_timeout(2500)
    ok("Firebase: 800" in pf.inner_text("#ecloud") and "máy này: 800" in pf.inner_text("#ecloud") and "Khớp" in pf.inner_text("#ecloud"), "trang Bổ sung AI so với Firebase: " + pf.inner_text("#ecloud")[:90])
    pf.evaluate("async () => { for (const k of Object.keys(AUTO).slice(0, 5)) { await IDB.xdel(k); delete AUTO[k]; } }")   # giả lập máy thiếu 5 từ
    pf.goto(STV + "#/"); pf.wait_for_timeout(200); pf.goto(STV + "#/enrich/all"); pf.wait_for_timeout(2500)
    ok("Chưa khớp" in pf.inner_text("#ecloud"), "phát hiện máy này thiếu so với Firebase")
    pf.click("[data-aa=ecsync]"); pf.wait_for_timeout(5000)
    ok("Khớp" in pf.inner_text("#ecloud"), "bấm đồng bộ lại → khớp: " + pf.inner_text("#ecloud")[:80])
    pf.goto(HUB); pf.wait_for_timeout(1500); pf.click("[data-cl=resync]"); pf.wait_for_timeout(4000)
    ok("khớp với Firebase" in pf.inner_text("#cloudBox") or "Đã tải" in pf.inner_text("body"), "nút Lấy lại toàn bộ từ Firebase chạy")
    ok(len(fb.coll(uidE, "stvx")) == 800, "lấy lại toàn bộ không ghi trùng / không mất trên mây")
    # giao diện điện thoại
    C2, pc = device(b, "C", (390, 844)); pc.goto(HUB); pc.wait_for_timeout(500)
    pc.locator("#cloud").scroll_into_view_if_needed(); pc.screenshot(path="/tmp/cloud_m.png", full_page=False)
    ok(pc.evaluate("document.documentElement.scrollWidth") <= 392, "trang tổng không tràn ngang trên điện thoại")
    for pg, n in [(pa, "A"), (pb, "B"), (pc, "C")]:
        ok(not pg.errs, "máy %s không lỗi JS %s" % (n, "; ".join(pg.errs[:3])))
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
