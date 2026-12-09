"""Test bảo mật tài khoản với Supabase (giai đoạn 3, 09/12/2026): xác thực 2 bước TOTP (bật, đăng nhập cần mã, RLS chặn phiên aal1,
đổi mật khẩu, tắt), link trong thư (xác nhận email → tự đăng nhập; đặt lại mật khẩu ngay trên trang, có / không 2 bước; link hết hạn),
máy còn phiên Firebase cũ bấm link Supabase. Môi trường giống t_supa.py (README mục “Chạy test giai đoạn 2”)."""
import json, os, sys, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sbmock import SB, KEY, totp
from playwright.sync_api import sync_playwright

ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html"
errs = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c:
        errs.append(m)


sb = SB()
SBCFG = json.dumps({"url": sb.url, "key": KEY})


def device(b, vp=(1200, 900), supa=True):
    ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]})
    sb.setup(ctx)
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.route("https://*.googleapis.com/**", lambda r: r.abort())
    init = "if (location.protocol.indexOf('http') === 0) { localStorage.setItem('cloud:sbcfg', %s);" % json.dumps(SBCFG)
    ctx.add_init_script(init + "}")
    pg = ctx.new_page(); pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    return ctx, pg


def modal(pg, email, pw, create=False):
    pg.goto(HUB); pg.wait_for_selector("#cloudBox [data-cl=login], #cloudBox [data-cl=sync]", timeout=6000)
    pg.click("[data-cl=signup]" if create else "[data-cl=login]"); pg.wait_for_selector("#glEmail")
    pg.fill("#glEmail", email); pg.fill("#glPw", pw)
    if create:
        pg.fill("#glPw2", pw)
    pg.click("#gthLogin .gl-go")


def link(pg, frag):   # bấm link trong thư = mở trang mới (tải lại hẳn, không chỉ đổi #)
    pg.goto("about:blank"); pg.goto(HUB + frag)


def msg(pg): return pg.inner_text("#cloudBox")
def lm(pg): return pg.inner_text("#gthLogin")


def otp(pg, code):
    for i, ch in enumerate(code):
        pg.fill("#glC%d" % i, ch)


def secret(uid):
    return next(f["secret"] for f in sb.factors.values() if f["uid"] == uid and f["status"] == "verified")


with sync_playwright() as p:
    b = p.chromium.launch()
    # ---------- tạo tài khoản khi project bật “Confirm email” → bấm link trong thư → tự đăng nhập ----------
    sb.autoconfirm = False
    A, pa = device(b)
    pa.goto(STV); pa.wait_for_timeout(300)
    pa.evaluate("localStorage.setItem('wf:quiz', JSON.stringify({'0': 70}))")
    modal(pa, "huy@test.vn", "matkhau123", True); pa.wait_for_timeout(900)
    ok("thư xác nhận" in lm(pa) and ("confirm", "huy@test.vn") in sb.mails, "tạo tài khoản → báo đã gửi thư xác nhận")
    calls = [c for c in sb.calls if c[1] == "/auth/v1/signup"]
    ok(calls and "redirect_to=" + urllib.parse.quote(HUB, safe="") in calls[-1][2], "signup gửi redirect_to = trang tổng (%s)" % (calls[-1][2][:90] if calls else ""))
    pa.keyboard.press("Escape")
    link(pa, sb.link_for("huy@test.vn", "signup")); pa.wait_for_timeout(2500)
    uid = sb.users["huy@test.vn"]["id"]
    ok("access_token" not in pa.url and pa.evaluate("!!GTHCloud.auth() && GTHCloud.auth().uid") == uid, "bấm link xác nhận → tự đăng nhập, xoá token khỏi thanh địa chỉ")
    ok("wf:quiz" in sb.kv(uid), "… và đồng bộ lần đầu luôn (đẩy tiến độ lên Supabase)")
    sb.autoconfirm = True
    # link hết hạn
    link(pa, "#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired"); pa.wait_for_timeout(800)
    ok("access_denied" not in pa.url and pa.evaluate("!!GTHCloud.auth()"), "link hết hạn → báo, xoá khỏi địa chỉ, không đăng xuất")

    # ---------- bật xác thực 2 bước ----------
    pa.goto(HUB); pa.wait_for_timeout(800)
    pa.click("#clSec > summary"); pa.wait_for_timeout(600)
    t = pa.locator("#clSec").text_content()
    ok("✓ đã xác minh" in t and "2 bước: chưa bật" in t and "Cách bật trên Firebase" not in t and "Supabase Dashboard" in t, "🔐 Bảo mật (Supabase): email đã xác minh, 2 bước chưa bật, không có hướng dẫn Firebase")
    pa.click("[data-cl=step][data-s=on1]"); pa.wait_for_timeout(200)
    pa.fill("#clRePw", "sai-mat-khau"); pa.click("[data-cl=en1]"); pa.wait_for_timeout(500)
    ok("Sai email hoặc mật khẩu" in msg(pa), "nhập lại sai mật khẩu → báo lỗi")
    pa.fill("#clRePw", "matkhau123"); pa.press("#clRePw", "Enter"); pa.wait_for_timeout(800)
    ok(pa.locator(".cl-qr svg").count() == 1 and pa.locator("#clKey").count() == 1, "hiện mã QR (tự vẽ) + khoá thiết lập")
    key = pa.inner_text("#clKey").replace(" ", "")
    fid = next(i for i, f in sb.factors.items() if f["uid"] == uid)
    ok(sb.factors[fid]["secret"] == key and sb.factors[fid]["status"] == "unverified", "factor TOTP chưa xác minh trên Supabase, khoá khớp")
    # bỏ dở rồi bật lại: factor dở bị xoá, không báo trùng tên
    pa.click("[data-cl=secx]"); pa.wait_for_timeout(200); pa.click("[data-cl=step][data-s=on1]"); pa.fill("#clRePw", "matkhau123"); pa.click("[data-cl=en1]"); pa.wait_for_timeout(800)
    key = pa.inner_text("#clKey").replace(" ", "")
    ok(len([f for f in sb.factors.values() if f["uid"] == uid]) == 1 and "trùng" not in msg(pa), "bỏ dở rồi bật lại → xoá factor dở, tạo factor mới")
    pa.check("#clSaved"); pa.fill("#clCode2", "000000" if totp(key) != "000000" else "111111"); pa.click("[data-cl=en2]"); pa.wait_for_timeout(500)
    ok("Mã 6 số không đúng" in msg(pa) and not sb.verified(uid), "mã sai → báo lỗi, chưa bật")
    pa.fill("#clCode2", totp(key)); pa.press("#clCode2", "Enter"); pa.wait_for_timeout(1000)
    ok("Đã bật xác thực 2 bước" in msg(pa) and sb.verified(uid) and "2 bước: đang bật" in msg(pa), "bật xác thực 2 bước")
    a = pa.evaluate("JSON.parse(localStorage.getItem('cloud:auth'))")
    body = json.loads(__import__("base64").urlsafe_b64decode(a["tok"].split(".")[1] + "==="))
    ok(body["aal"] == "aal2" and key not in pa.evaluate("JSON.stringify(localStorage)"), "phiên máy A lên aal2; khoá thiết lập không lưu trong trình duyệt")
    pa.evaluate("localStorage.setItem('wf:quiz', JSON.stringify({'0': 75}))"); pa.wait_for_timeout(4000)
    ok(json.loads(sb.kv(uid)["wf:quiz"]["v"])["0"] == 75, "máy A (aal2) vẫn lưu lên Supabase sau khi bật 2 bước")

    # ---------- máy B: đăng nhập cần mã ----------
    B, pb = device(b, (390, 844))
    modal(pb, "huy@test.vn", "matkhau123"); pb.wait_for_timeout(800)
    ok(pb.locator("#gthLogin .gl-otp input").count() == 6 and pb.evaluate("localStorage.getItem('cloud:auth')") is None, "đúng mật khẩu → hỏi mã 6 số, chưa lưu phiên aal1")
    otp(pb, "000000" if totp(secret(uid)) != "000000" else "111111"); pb.wait_for_timeout(700)
    ok("Mã 6 số không đúng" in lm(pb) and pb.input_value("#glC0") == "", "mã sai → báo lỗi, xoá 6 ô")
    otp(pb, totp(secret(uid))); pb.wait_for_timeout(2500)
    ok(pb.locator("#gthLogin").is_hidden() and json.loads(pb.evaluate("localStorage.getItem('wf:quiz')") or "{}").get("0") == 75, "mã đúng → đăng nhập (aal2) + kéo tiến độ về")

    # ---------- máy C: phiên aal1 cũ (đăng nhập TRƯỚC khi bật 2 bước) → RLS chặn → đăng nhập lại kèm mã ----------
    C, pc = device(b)
    s = sb.session(sb.users["huy@test.vn"], "aal1")
    pc.goto(HUB); pc.wait_for_timeout(300)
    pc.evaluate("s => localStorage.setItem('cloud:auth', JSON.stringify({uid: s.user.id, email: s.user.email, tok: s.access_token, ref: s.refresh_token, exp: Date.now() + 3e6}))", s)
    pc.evaluate("localStorage.setItem('cloud:meta', JSON.stringify({'wf:quiz': {h: 'x', u: '1', n: 1}})); localStorage.setItem('wf:quiz', JSON.stringify({'0': 10}))")
    pc.reload(); pc.wait_for_timeout(3500)
    ok(pc.evaluate("localStorage.getItem('cloud:auth')") is None and pc.locator("#gthLogin").is_visible(), "phiên aal1 bị RLS chặn → đăng xuất máy đó, mở hộp đăng nhập")
    ok(json.loads(sb.kv(uid)["wf:quiz"]["v"])["0"] == 75, "dữ liệu trên Supabase không bị phiên aal1 ghi đè")
    pc.keyboard.press("Escape")

    # ---------- đổi mật khẩu (đang bật 2 bước → cần mã) ----------
    pa.goto(HUB); pa.wait_for_timeout(800)
    pa.click("#clSec > summary") if not pa.evaluate("document.getElementById('clSec').open") else None; pa.wait_for_timeout(300)
    pa.click("[data-cl=step][data-s=pw]"); pa.wait_for_timeout(200)
    ok(pa.locator("#clPwCode").count() == 1, "đổi mật khẩu khi bật 2 bước: có ô mã")
    pa.fill("#clOldPw", "matkhau123"); pa.fill("#clNewPw", "moi12345"); pa.fill("#clNewPw2", "moi12345"); pa.click("[data-cl=chpw]"); pa.wait_for_timeout(700)
    ok("Đã đổi mật khẩu" not in msg(pa) and sb.users["huy@test.vn"]["pw"] == "matkhau123", "thiếu mã → chưa đổi (%s)" % msg(pa)[-80:].replace("\n", " "))
    pa.fill("#clPwCode", totp(secret(uid))); pa.click("[data-cl=chpw]"); pa.wait_for_timeout(900)
    ok("Đã đổi mật khẩu" in msg(pa) and sb.users["huy@test.vn"]["pw"] == "moi12345", "đổi mật khẩu thành công (phiên aal2)")

    # ---------- quên mật khẩu → link → đặt mật khẩu mới ngay trên trang (có 2 bước → cần mã) ----------
    D, pd = device(b)
    modal(pd, "huy@test.vn", "x"); pd.wait_for_timeout(300)
    pd.click("#gthLogin [data-gl=forgot]"); pd.fill("#glEmail", "huy@test.vn"); pd.click("#gthLogin .gl-go"); pd.wait_for_timeout(600)
    rec = [c for c in sb.calls if c[1] == "/auth/v1/recover"]
    ok(("reset", "huy@test.vn") in sb.mails and "Supabase đã gửi link" in lm(pd) and rec and "redirect_to=" in rec[-1][2], "Quên mật khẩu → Supabase gửi thư (redirect_to trang tổng)")
    pd.keyboard.press("Escape")
    link(pd, sb.link_for("huy@test.vn", "recovery")); pd.wait_for_timeout(1500)
    ok(pd.locator("#gthLogin").is_visible() and "Đặt mật khẩu mới" in lm(pd) and pd.locator("#glRcode").count() == 1 and pd.evaluate("localStorage.getItem('cloud:auth')") is None,
       "bấm link đặt lại → hộp “Đặt mật khẩu mới” có ô mã 6 số, chưa đăng nhập")
    pd.fill("#glPw", "lan3-12345"); pd.fill("#glPw2", "lan3-12345"); pd.click("#gthLogin .gl-go"); pd.wait_for_timeout(300)
    ok("Nhập mã 6 số" in lm(pd), "chưa nhập mã → nhắc")
    pd.fill("#glRcode", totp(secret(uid))); pd.click("#gthLogin .gl-go"); pd.wait_for_timeout(2000)
    ok(sb.users["huy@test.vn"]["pw"] == "lan3-12345" and pd.locator("#gthLogin").is_hidden() and pd.evaluate("!!GTHCloud.auth()"), "đặt mật khẩu mới xong → đăng nhập luôn")

    # ---------- tắt 2 bước ----------
    pa.goto(HUB); pa.wait_for_timeout(1500)
    if pa.locator("#gthLogin").is_visible():   # đổi mật khẩu ở máy D có thể làm phiên A hết hạn → đăng nhập lại
        pa.fill("#glEmail", "huy@test.vn"); pa.fill("#glPw", "lan3-12345"); pa.click("#gthLogin .gl-go"); pa.wait_for_timeout(700); otp(pa, totp(secret(uid))); pa.wait_for_timeout(2000)
    pa.click("#clSec > summary") if not pa.evaluate("document.getElementById('clSec').open") else None; pa.wait_for_timeout(500)
    pa.click("[data-cl=step][data-s=off]"); pa.wait_for_timeout(200)
    pa.fill("#clOffPw", "lan3-12345"); pa.fill("#clOffCode", totp(secret(uid))); pa.click("[data-cl=off]"); pa.wait_for_timeout(1000)
    ok("Đã tắt xác thực 2 bước" in msg(pa) and not [f for f in sb.factors.values() if f["uid"] == uid], "tắt xác thực 2 bước (xoá factor)")
    # đặt lại mật khẩu khi KHÔNG bật 2 bước: không có ô mã
    link(pd, sb.link_for("huy@test.vn", "recovery")); pd.wait_for_timeout(1500)
    ok(pd.locator("#glRcode").count() == 0 and "Đặt mật khẩu mới" in lm(pd), "đặt lại khi không bật 2 bước: không hỏi mã (hộp mở được cả khi máy đang đăng nhập)")
    pd.fill("#glPw", "lan3-12345"); pd.fill("#glPw2", "lan3-12345"); pd.click("#gthLogin .gl-go"); pd.wait_for_timeout(700)
    ok("phải khác mật khẩu cũ" in lm(pd), "mật khẩu mới trùng cũ → báo")
    pd.fill("#glPw", "lan4-12345"); pd.fill("#glPw2", "lan4-12345"); pd.click("#gthLogin .gl-go"); pd.wait_for_timeout(1500)
    ok(sb.users["huy@test.vn"]["pw"] == "lan4-12345" and pd.locator("#gthLogin").is_hidden(), "đặt mật khẩu mới (không 2 bước)")

    # ---------- máy còn phiên Firebase cũ (trước 10/12/2026) bấm link Supabase → bỏ phiên Firebase, xử lý link ----------
    E, pe = device(b)
    pe.goto(HUB); pe.evaluate("() => { localStorage.setItem('cloud:provider', 'firebase'); localStorage.setItem('cloud:auth', JSON.stringify({uid: 'fbuid', email: 'huy@test.vn', tok: 'tok:fbuid:1', ref: 'r', exp: Date.now() + 3e6})); }")
    link(pe, sb.link_for("huy@test.vn", "recovery")); pe.wait_for_timeout(2500)
    ok(pe.evaluate("GTHCloud.store()") == "supabase" and pe.locator("#gthLogin").is_visible() and "Đặt mật khẩu mới" in lm(pe) and pe.evaluate("localStorage.getItem('cloud:provider')") is None, "máy còn phiên Firebase cũ bấm link Supabase → mở hộp đặt mật khẩu")

    for pg, n in ((pa, "A"), (pb, "B"), (pc, "C"), (pd, "D"), (pe, "E")):
        ok(not pg.errs, "máy %s không lỗi JS (%s)" % (n, pg.errs[:2]))
    b.close()

print("\n%d lỗi" % len(errs))
sys.exit(1 if errs else 0)
