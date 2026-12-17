"""Test đồng bộ qua Supabase (giai đoạn 2, 09/12/2026): 2 máy, gộp khi xung đột, IndexedDB của Sổ, hộp thư, làm mới / hết phiên, đổi nơi lưu.
Cần: Postgres + PostgREST cục bộ có schema.sql (sbmock.py chuyển /rest/v1 tới đó) và server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc.
Chạy:  python _src/supabase/tests/t_supa.py   (xem README mục “Chạy test giai đoạn 2”)"""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sbmock import SB, KEY
from playwright.sync_api import sync_playwright

ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV, WF = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html", ROOT + "word_form/word_form.html"
errs = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c:
        errs.append(m)


sb = SB()
INIT = "localStorage.setItem('cloud:sbcfg', JSON.stringify({url: '%s', key: '%s'}));" % (sb.url, KEY)


def device(b, vp=(1200, 900)):
    ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]})
    sb.setup(ctx)
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.route("https://*.googleapis.com/**", lambda r: r.abort())   # không được gọi Firebase khi đang dùng Supabase
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0) { %s }" % INIT)
    pg = ctx.new_page(); pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    return ctx, pg


def login(pg, email, pw, create):
    pg.goto(HUB); pg.wait_for_selector("#cloudBox [data-cl=login], #cloudBox [data-cl=sync]", timeout=6000)
    pg.click("[data-cl=signup]" if create else "[data-cl=login]"); pg.wait_for_selector("#glEmail")
    pg.fill("#glEmail", email); pg.fill("#glPw", pw)
    if create:
        pg.fill("#glPw2", pw)
    pg.click("#gthLogin .gl-go")


def settle(pg, ms=2500):
    pg.wait_for_timeout(600)
    try:
        pg.wait_for_function("() => GTHCloud.state() === 'saved' || GTHCloud.state() === 'error'", timeout=ms + 6000)
    except Exception:
        pass
    pg.wait_for_timeout(400)


def ls(pg, k):
    return pg.evaluate("k => localStorage.getItem(k)", k)


def fb_calls(pg):
    return [c for c in pg.fb]


with sync_playwright() as p:
    b = p.chromium.launch()
    # ---------- Máy A ----------
    A, pa = device(b)
    pa.fb = []; A.on("request", lambda r: pa.fb.append(r.url) if "googleapis.com" in r.url and "fonts" not in r.url else None)
    pa.goto(STV); pa.wait_for_timeout(300)
    pa.evaluate("""() => { const t = today();
      localStorage.setItem('ox5k_srs', JSON.stringify({step:{r:2,i:3,e:2.5,l:0,d:t+3}, word:{r:1,i:1,e:2.5,l:0,d:t}}));
      localStorage.setItem('wf:quiz', JSON.stringify({"0": 80, "1": 60}));
      localStorage.setItem('stv:mine', JSON.stringify({gizmo:{w:'gizmo',at:1000,s:[['n','','đồ chơi']],img:{src:'own',idb:true}}}));
      localStorage.setItem('aikey:deepseek','sk-SECRET'); localStorage.setItem('aikey:usage', '{"deepseek":{"in":5}}');
      localStorage.setItem('npaz-done', JSON.stringify({ch1:true})); localStorage.setItem('hca:log', JSON.stringify(['a,b "c" (d)']));}""")
    pa.evaluate("""async () => { for (const k of ['step','word','glamour']) await IDB.xput(k, {w:k, at: 5000, auto:1, ai:{examples:[{en:'A '+k, vi:'x'}]}, emoji:'🧩'});
      const c = document.createElement('canvas'); c.width = 60; c.height = 40; c.getContext('2d').fillRect(0,0,60,40);
      const b = await new Promise(r => c.toBlob(r, 'image/jpeg')); await IDB.put('gizmo', b); }""")
    pa.goto(HUB); pa.wait_for_selector("#cloudBox [data-cl=login]")
    t = pa.inner_text("#cloudBox")
    ok(pa.evaluate("GTHCloud.store()") == "supabase" and "gthtest" in t and "Firebase" not in t, "trang tổng: Supabase, hiện mã project, không còn chữ Firebase")
    login(pa, "huy@test.vn", "123", True); pa.wait_for_timeout(700)
    ok("ít nhất 6" in pa.inner_text("#gthLogin"), "mật khẩu ngắn → báo lỗi tiếng Việt (%s)" % pa.inner_text("#gthLogin .gl-msg")[:60])
    pa.fill("#glPw", "matkhau123"); pa.fill("#glPw2", "matkhau123"); pa.click("#gthLogin .gl-go"); settle(pa)
    ok(pa.locator("#gthLogin").is_hidden() and "Tài khoản huy@test.vn" in pa.inner_text("#cloudBox"), "tạo tài khoản Supabase → hộp tự đóng, đã đăng nhập")
    uid = sb.users["huy@test.vn"]["id"]
    kv = sb.kv(uid)
    ok({"ox5k_srs", "wf:quiz", "npaz-done", "aikey:deepseek", "hca:log"} <= set(kv), "đã đẩy tiến độ + API key lên Supabase (%d khoá)" % len(kv))
    ok("stv:mine" not in kv and "stv:srs" not in kv, "Giai đoạn 3: thẻ ôn / từ tự thêm của Sổ không lên kv (chỉ từng dòng)")
    ok(not any(k.startswith("cloud:") for k in kv) and "aikey:usage" not in kv, "không đẩy khoá cloud:* và aikey:usage")
    ok(all(v["rev"] == 1 for v in kv.values()) and json.loads(kv["wf:quiz"]["v"])["0"] == 80, "giá trị đúng, rev = 1")
    pa.goto(STV); settle(pa, 4000)
    ok(len(sb.docs(uid, "stvx")) == 3 and len(sb.docs(uid, "stvi")) == 1, "Sổ: đẩy phần AI (%d) + ảnh của mình (%d) vào bảng docs" % (len(sb.docs(uid, "stvx")), len(sb.docs(uid, "stvi"))))
    ok(pa.evaluate("GTHCloud.docs.count('stvx')") == 3 and pa.evaluate("GTHCloud.docs.count('stvx', true)") == 0, "docs.count đếm đúng (3, đã xoá 0)")
    ok(not pa.fb, "không gọi Firebase lần nào khi dùng Supabase (%s)" % pa.fb[:2])

    # ---------- Máy B ----------
    B, pb = device(b, (390, 844))
    pb.goto(STV); pb.wait_for_timeout(300)
    login(pb, "huy@test.vn", "sai-mat-khau", False)
    try: pb.wait_for_function("() => /Sai email/.test(document.getElementById('gthLogin').innerText)", timeout=5000)   # 17/12/2026: trước đây chờ cứng 800 ms → hỏng chập chờn
    except Exception: pass
    ok("Sai email hoặc mật khẩu" in pb.inner_text("#gthLogin"), "sai mật khẩu → “Sai email hoặc mật khẩu.”")
    pb.fill("#glPw", "matkhau123"); pb.click("#gthLogin .gl-go"); pb.wait_for_timeout(3000); settle(pb)
    ok(json.loads(ls(pb, "ox5k_srs") or "{}").get("step", {}).get("r") == 2, "máy B kéo tiến độ Sổ từ vựng về")
    ok(json.loads(ls(pb, "wf:quiz") or "{}").get("0") == 80 and ls(pb, "aikey:deepseek") == "sk-SECRET" and json.loads(ls(pb, "hca:log")) == ['a,b "c" (d)'], "máy B có Word form, API key, khoá có dấu phẩy / ngoặc / nháy")
    pb.goto(STV); pb.wait_for_timeout(3500)
    ok(pb.evaluate("Object.keys(AUTO).length") == 3 and pb.evaluate("!!KEY.gizmo && KEY.gizmo.mine"), "máy B có phần AI + từ tự thêm")
    ok(pb.evaluate("IDB.get('gizmo').then(b => !!b && b.size > 100)"), "máy B có ảnh của mình")

    # ---------- hai máy cùng học → xung đột → gộp ----------
    pa.goto(STV); pa.wait_for_timeout(1500); pb.goto(STV); pb.wait_for_timeout(1500)
    # 17/12/2026: thẻ ôn Sổ không qua kv nữa (Giai đoạn 3) → thử xung đột kv bằng thẻ ôn Oxford 5000 (ox5k_srs, cùng luật gộp)
    upd = "o => { const v = JSON.parse(localStorage.getItem('ox5k_srs') || '{}'); Object.assign(v, o); localStorage.setItem('ox5k_srs', JSON.stringify(v)); }"
    pa.evaluate(upd, {"alpha": {"r": 1, "i": 1, "e": 2.5, "l": 0, "d": 99991}, "word": {"r": 3, "i": 7, "e": 2.6, "l": 0, "d": 99997}})
    pb.evaluate(upd, {"beta": {"r": 1, "i": 1, "e": 2.5, "l": 0, "d": 99991}, "word": {"r": 2, "i": 3, "e": 2.5, "l": 0, "d": 99993}})
    pa.evaluate("GTHCloud.push()"); pa.wait_for_timeout(800)
    rev_a = sb.kv(uid)["ox5k_srs"]["rev"]
    n0 = len(sb.calls)
    pb.evaluate("GTHCloud.push().catch(e => window.__e = String(e))"); pb.wait_for_timeout(3000); pb.wait_for_timeout(1500)
    srs_b = json.loads(ls(pb, "ox5k_srs")); srs_cloud = json.loads(sb.kv(uid)["ox5k_srs"]["v"])
    ok("alpha" in srs_b and "beta" in srs_b and srs_b["word"]["r"] == 3, "máy B gộp: có thẻ của cả hai máy, thẻ 'word' lấy bản ôn nhiều hơn")
    ok("alpha" in srs_cloud and "beta" in srs_cloud and sb.kv(uid)["ox5k_srs"]["rev"] == rev_a + 1, "trên Supabase là bản gộp (rev tăng 1)")
    heads = [c for c in sb.calls[n0:] if c[0] == "GET" and c[1] == "/rest/v1/kv" and "k=in." in c[2]]
    ok(len(heads) >= 1, "xung đột → chỉ đọc lại khoá bị xung đột (k=in.(…))")
    pa.goto(HUB); pa.click("[data-cl=sync]"); pa.wait_for_timeout(2500)
    ok("beta" in json.loads(ls(pa, "ox5k_srs")), "máy A bấm Đồng bộ ngay → nhận thẻ của máy B")

    # ---------- xoá phần AI ở A → B mất theo; kéo tiếp theo con trỏ ----------
    pa.goto(STV + "#/w/step"); pa.wait_for_timeout(1500)
    pa.click("[data-aa=del]"); pa.click("[data-aa=del]"); pa.wait_for_timeout(400)
    pa.evaluate("GTH_CLOUD_HOOKS.find(f => f.name === 'cloudIDB')(GTHCloud, 'quick')"); pa.wait_for_timeout(800)
    ok(sb.docs(uid, "stvx").get("step", {}).get("del") is True, "xoá phần AI → dòng docs có del = true")
    n0 = len(sb.calls)
    pb.goto(HUB); pb.click("[data-cl=sync]"); pb.wait_for_timeout(1200); pb.goto(STV); pb.wait_for_timeout(3000)
    ok(pb.evaluate("!AUTO.step"), "máy B cũng xoá phần AI đó")
    pulls = [c for c in sb.calls[n0:] if c[1] == "/rest/v1/docs" and "coll=eq.stvx" in c[2]]
    ok(pulls and all("or=" in c[2] for c in pulls), "máy B kéo tiếp từ mốc (or=(updated_at…)), không kéo lại từ đầu")
    ok(json.loads(ls(pb, "cloud:pull2:stvx") or "{}").get("t"), "mốc kéo dạng {t, id} lưu ở cloud:pull2:stvx")

    # ---------- khoá lớn (không cần chia phần như Firestore) ----------
    big = "x" * 650000
    pa.goto(HUB); pa.evaluate("v => localStorage.setItem('hca:log', JSON.stringify([v]))", big); pa.click("[data-cl=sync]"); pa.wait_for_timeout(2500)
    ok(len(sb.kv(uid)["hca:log"]["v"]) == len(json.dumps([big])), "khoá 650.000 ký tự lên Supabase thành một dòng")
    pb.goto(HUB); pb.click("[data-cl=sync]"); pb.wait_for_timeout(2500)
    ok(len(ls(pb, "hca:log") or "") == len(json.dumps([big])), "máy B kéo về đủ khoá lớn")

    # ---------- xoá khoá trên máy A → xoá trên mây ----------
    pa.evaluate("localStorage.removeItem('npaz-done')"); pa.click("[data-cl=sync]"); pa.wait_for_timeout(2000)
    ok("npaz-done" not in sb.kv(uid), "xoá khoá trên máy A → Đồng bộ ngay → xoá trên Supabase")

    # ---------- hộp thư extension ----------
    sb.db.cursor().execute("insert into public.inbox (user_id, id, data) values (%s, 'ext-1', %s), (%s, 'ext-2', %s)",
                           (uid, json.dumps({"w": "serendipity", "act": "add", "ctx": "What a serendipity!", "url": "https://x.vn", "t": int(time.time() * 1000)}),
                            uid, json.dumps({"w": "word", "act": "due", "t": int(time.time() * 1000)})))
    pa.goto(STV); pa.wait_for_timeout(3500)
    c = sb.db.cursor(); c.execute("select count(*) from public.inbox"); left = c.fetchone()[0]
    ok(left == 0 and pa.evaluate("!!MINE.serendipity || !!(KEY.serendipity)"), "Sổ đọc hộp thư (thêm 'serendipity') rồi xoá cả 2 mục (còn %d)" % left)

    # ---------- token hết hạn → làm mới (refresh token dùng một lần, khoá giữa các tab) ----------
    pa.goto(HUB); settle(pa)
    p2 = A.new_page()
    p2.goto(HUB); p2.wait_for_timeout(1200)
    old_ref = json.loads(ls(pa, "cloud:auth"))["ref"]
    pa.evaluate("() => { const a = JSON.parse(localStorage.getItem('cloud:auth')); a.exp = 0; localStorage.setItem('cloud:auth', JSON.stringify(a)); }")
    r = pa.evaluate("""async () => { const [x, y] = await Promise.all([GTHCloud.docs.count('stvx'), GTHCloud.docs.count('stvx')]); return [x, y]; }""")
    r2 = p2.evaluate("GTHCloud.docs.count('stvx')")
    a2 = json.loads(ls(pa, "cloud:auth"))
    ok(r == [3, 3] and r2 == 3 and a2["ref"] != old_ref and a2["exp"] > time.time() * 1000, "token hết hạn: 2 lệnh song song + tab khác vẫn chạy, chỉ làm mới 1 lần")
    used = [t for t, v in sb.refresh.items() if v[0] == uid and v[1]]
    ok(old_ref in used, "refresh token cũ đã bị dùng (không dùng lại)")
    p2.close()
    # JWT bị PostgREST từ chối (hết hạn thật) → làm mới một lần rồi gọi lại
    pa.evaluate("""() => { const a = JSON.parse(localStorage.getItem('cloud:auth')); const p = a.tok.split('.'); const pl = JSON.parse(atob(p[1].replace(/-/g,'+').replace(/_/g,'/'))); pl.exp = 1; p[1] = btoa(JSON.stringify(pl)).replace(/=+$/,'').replace(/\\+/g,'-').replace(/\\//g,'_'); a.tok = p.join('.'); localStorage.setItem('cloud:auth', JSON.stringify(a)); }""")
    ok(pa.evaluate("GTHCloud.docs.count('stvx')") == 3, "PostgREST báo JWT hỏng / hết hạn (401) → làm mới token, gọi lại được")
    # phiên bị thu hồi → đăng xuất máy này, mời đăng nhập lại, dữ liệu giữ nguyên
    for v in sb.refresh.values():
        v[1] = True
    pa.evaluate("() => { const a = JSON.parse(localStorage.getItem('cloud:auth')); a.exp = 0; localStorage.setItem('cloud:auth', JSON.stringify(a)); }")
    pa.evaluate("GTHCloud.docs.count('stvx').catch(e => window.__err = e.code)"); pa.wait_for_timeout(1200)
    ok(pa.evaluate("window.__err") == "NOAUTH" and ls(pa, "cloud:auth") is None and ls(pa, "ox5k_srs") and pa.locator("#gthLogin").is_visible(), "refresh token bị thu hồi → đăng xuất, mở hộp đăng nhập, dữ liệu trên máy còn nguyên")
    pa.keyboard.press("Escape")

    # ---------- tạo tài khoản khi project bật “Confirm email” ----------
    sb.autoconfirm = False
    C, pc = device(b)
    login(pc, "moi@test.vn", "matkhau123", True); pc.wait_for_timeout(900)
    ok("thư xác nhận" in pc.inner_text("#gthLogin") and ("confirm", "moi@test.vn") in sb.mails and ls(pc, "cloud:auth") is None, "project cần xác nhận email → báo đã gửi thư, chưa đăng nhập")
    pc.click("#gthLogin [data-gl=in]"); pc.wait_for_timeout(200)
    pc.fill("#glEmail", "moi@test.vn"); pc.fill("#glPw", "matkhau123"); pc.click("#gthLogin .gl-go"); pc.wait_for_timeout(900)
    ok("chưa được xác nhận" in pc.inner_text("#gthLogin"), "đăng nhập trước khi bấm link xác nhận → nhắc mở thư")
    sb.autoconfirm = True

    # ---------- máy chủ lỗi → nhãn đỏ, không mất dữ liệu ----------
    pb.goto(HUB); settle(pb)
    sb.down = True
    pb.evaluate("localStorage.setItem('wf:quiz', JSON.stringify({'0': 90}))"); pb.wait_for_timeout(4500)
    ok(pb.evaluate("GTHCloud.state()") == "error" and "Supabase đang lỗi" in pb.inner_text("#cloudBox"), "Supabase lỗi 503 → trạng thái lỗi, nói rõ Supabase (%s)" % pb.evaluate("GTHCloud.state()"))
    sb.down = False
    pb.click("[data-cl=sync]"); pb.wait_for_timeout(2500)
    ok(json.loads(sb.kv(uid)["wf:quiz"]["v"]).get("0") == 90, "hết lỗi → Đồng bộ ngay gửi được")

    pb.goto(HUB); pb.wait_for_function("() => /Dung lượng database/.test(document.getElementById('cloudBox').innerText)", timeout=8000)
    ok("Nơi lưu: Supabase" in pb.inner_text("#cloudBox") and "Dung lượng database" in pb.inner_text("#cloudBox"), "đã đăng nhập: dòng 🗄️ Nơi lưu Supabase + dung lượng (%s)" % pb.inner_text("#cloudBox")[-160:].replace("\n", " "))
    # ---------- máy còn phiên Firebase cũ (trước khi gỡ Firebase, 10/12/2026) ----------
    sa = ls(pb, "cloud:auth")
    pb.evaluate("""a => { localStorage.setItem('cloud:@supabase', JSON.stringify({'cloud:auth': a, dirty: {'cloud:xdirty': ['zz9']}}));
      localStorage.setItem('cloud:auth', JSON.stringify({uid: 'fbuid', email: 'huy@test.vn', tok: 'tok:fbuid:1', ref: 'r', exp: Date.now() + 3e6, p: 'firebase'}));
      localStorage.setItem('cloud:provider', 'firebase'); localStorage.setItem('cloud:cfg', '{}'); localStorage.setItem('cloud:seen:/x', '{}'); localStorage.setItem('cloud:dev', 'd'); }""", sa)
    pb.reload(); pb.wait_for_timeout(1500)
    ok(pb.evaluate("GTHCloud.auth() && GTHCloud.auth().uid") == uid and all(ls(pb, k) is None for k in ("cloud:provider", "cloud:@supabase", "cloud:cfg", "cloud:seen:/x", "cloud:dev")) and "zz9" in (ls(pb, "cloud:xdirty") or ""),
       "máy còn phiên Firebase + ngăn Supabase: bỏ phiên Firebase, lấy lại phiên Supabase (kèm hàng chờ), dọn khoá cũ")
    pb.evaluate("() => { localStorage.setItem('cloud:auth', JSON.stringify({uid: 'fbuid', email: 'huy@test.vn', tok: 'tok:fbuid:1', ref: 'r', exp: Date.now() + 3e6})); localStorage.setItem('cloud:provider', 'firebase'); localStorage.removeItem('cloud:xdirty'); }")
    pb.reload(); pb.wait_for_timeout(1200)
    ok(not pb.evaluate("GTHCloud.auth()") and ls(pb, "ox5k_srs") and pb.locator("#cloudBox [data-cl=login]").count() == 1, "chỉ có phiên Firebase cũ → đăng xuất, giữ dữ liệu, hiện nút đăng nhập Supabase")

    # ---------- trang khác cũng chạy ----------
    pa.goto(HUB)
    pa.fill("#glEmail", "huy@test.vn") if pa.locator("#glEmail").is_visible() else None
    login(pa, "huy@test.vn", "matkhau123", False); settle(pa)
    pa.goto(WF); pa.wait_for_timeout(1200)
    ok(pa.evaluate("!!GTHCloud.auth() && GTHCloud.store() === 'supabase'"), "Word form cũng đồng bộ qua Supabase")
    for pg, n in ((pa, "A"), (pb, "B"), (pc, "C")):
        ok(not pg.errs, "máy %s không có lỗi JS (%s)" % (n, pg.errs[:2]))
    b.close()

print("\n%d lỗi" % len(errs))
sys.exit(1 if errs else 0)
