"""Test ☁️ Bảo mật tài khoản (Firebase giả lập trong fsmock.py): xác minh email, bật / tắt xác thực 2 bước (TOTP, mã QR),
đăng nhập có mã 6 số, quên mật khẩu, đổi mật khẩu — 05/12/2026.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_2fa.py"""
import sys, os, re, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fsmock import FB, totp
from playwright.sync_api import sync_playwright
HUB = "http://localhost:8765/goc_tu_hoc/index.html"
CFG = 'apiKey: "AIzaFAKE", projectId: "gth-test"'
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
fb = FB()
def device(b, vp=(1200, 900), dark=False):
    ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, color_scheme="dark" if dark else "light")
    fb.setup(ctx); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    pg = ctx.new_page(); pg.errs = []; pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    pg.goto(HUB); pg.wait_for_selector("#cloudBox textarea, #cloudBox [data-cl=login]", timeout=5000)
    if pg.locator("#clCfg").count(): pg.fill("#clCfg", CFG); pg.click("[data-cl=cfg]"); pg.wait_for_selector("[data-cl=login]")
    return ctx, pg
def modal(pg, email, pw, create=False):   # hộp đăng nhập nổi
    if pg.locator("#gthLogin:not([hidden])").count() == 0: pg.click("[data-cl=signup]" if create else "[data-cl=login]")
    pg.fill("#glEmail", email); pg.fill("#glPw", pw)
    if create: pg.fill("#glPw2", pw)
    pg.click("#gthLogin .gl-go")
def lm(pg): return pg.inner_text("#gthLogin")
def otp(pg, code): pg.fill("#glC0", code)   # dán cả mã vào ô đầu → tự rải 6 ô, đủ thì tự gửi
def msg(pg): return pg.inner_text("#cloudBox")
def decode_qr(pg):
    import cv2, numpy as np
    pg.evaluate("() => { const s = document.querySelector('.cl-qr svg'); s.setAttribute('width', 520); s.setAttribute('height', 520); }")
    pg.locator(".cl-qr svg").screenshot(path="/tmp/qr_shot.png")
    pg.evaluate("() => { const s = document.querySelector('.cl-qr svg'); s.setAttribute('width', 210); s.setAttribute('height', 210); }")
    img = cv2.imread("/tmp/qr_shot.png"); txt, _, _ = cv2.QRCodeDetector().detectAndDecode(img); return txt
with sync_playwright() as p:
    b = p.chromium.launch()
    A, pa = device(b)
    modal(pa, "huy@test.vn", "matkhau123", True); pa.wait_for_timeout(1200)
    ok("Đang đồng bộ với" in msg(pa) and pa.locator("#clSec").count() == 1, "tạo tài khoản → có mục 🔐 Bảo mật tài khoản")
    pa.click("#clSec > summary"); pa.wait_for_timeout(500)
    t = msg(pa)
    ok("chưa xác minh" in t and "2 bước: chưa bật" in t and "Cách bật trên Firebase" in t, "trạng thái: email chưa xác minh, 2 bước chưa bật")
    ok("projects/gth-test/config?updateMask=mfa" in pa.locator(".cl-more pre").text_content(), "lệnh Cloud Shell điền sẵn projectId")
    # ---------- bật: phải xác minh email trước ----------
    pa.click("[data-cl=step][data-s=on1]"); pa.wait_for_timeout(200)
    ok("xác minh email" in msg(pa) and pa.locator("#clRePw").count() == 0, "chưa xác minh email → chưa cho bật")
    pa.click(".cl-secb [data-cl=verify]"); pa.wait_for_timeout(400)
    ok(("verify", "huy@test.vn") in fb.mails and "Đã gửi thư xác minh" in msg(pa), "gửi thư xác minh email")
    fb.verified.add("huy@test.vn"); pa.click("[data-cl=seccheck]"); pa.wait_for_timeout(400)
    ok(pa.locator("#clRePw").count() == 1, "đã xác minh → bước nhập lại mật khẩu")
    # project chưa bật TOTP
    fb.totp_on = False
    pa.fill("#clRePw", "matkhau123"); pa.click("[data-cl=en1]"); pa.wait_for_timeout(500)
    ok("chưa bật xác thực 2 bước bằng app" in msg(pa), "project chưa bật TOTP → chỉ dẫn làm trên Firebase")
    fb.totp_on = True
    pa.fill("#clRePw", "sai-mat-khau"); pa.click("[data-cl=en1]"); pa.wait_for_timeout(400)
    ok("Sai email hoặc mật khẩu" in msg(pa), "nhập lại sai mật khẩu → báo lỗi")
    pa.fill("#clRePw", "matkhau123"); pa.press("#clRePw", "Enter"); pa.wait_for_timeout(600)
    ok(pa.locator(".cl-qr svg").count() == 1 and pa.locator("#clKey").count() == 1, "hiện mã QR + khoá thiết lập")
    key = pa.inner_text("#clKey").replace(" ", "")
    uri = decode_qr(pa); q = urllib.parse.parse_qs(urllib.parse.urlparse(uri).query)
    ok(uri.startswith("otpauth://totp/") and q.get("secret") == [key] and q.get("issuer") == ["Góc tự học"] and "huy%40test.vn" in uri, "mã QR quét ra đúng otpauth://… (%s…)" % uri[:60])
    pa.fill("#clCode2", totp(key)); pa.click("[data-cl=en2]"); pa.wait_for_timeout(300)
    ok("Tôi đã lưu khoá thiết lập" in msg(pa) and "trước" in msg(pa) and "gth" not in str(fb.mfa), "chưa tích “đã lưu khoá” → chưa cho bật")
    pa.check("#clSaved"); pa.fill("#clCode2", "000000" if totp(key) != "000000" else "111111"); pa.click("[data-cl=en2]"); pa.wait_for_timeout(400)
    ok("Mã 6 số không đúng" in msg(pa) and not fb.mfa, "mã sai → báo lỗi")
    pa.fill("#clCode2", totp(key)); pa.press("#clCode2", "Enter"); pa.wait_for_timeout(600)
    ok("Đã bật xác thực 2 bước" in msg(pa) and "uid1" in fb.mfa and "2 bước: đang bật" in msg(pa), "bật xác thực 2 bước")
    ok(pa.locator("#clKey").count() == 0 and "cloud:sec" in pa.evaluate("Object.keys(localStorage).join(',')") and key not in pa.evaluate("JSON.stringify(localStorage)"), "khoá thiết lập không lưu trong trình duyệt")
    # ---------- máy B: đăng nhập cần mã ----------
    B, pb = device(b, (390, 844), dark=True)
    modal(pb, "huy@test.vn", "matkhau123"); pb.wait_for_timeout(600)
    ok(pb.locator("#gthLogin .gl-otp input").count() == 6 and pb.evaluate("localStorage.getItem('cloud:auth')") is None and "Xác thực 2 bước" in lm(pb), "đúng mật khẩu → hỏi mã 6 số (6 ô), chưa có phiên")
    ok(pb.evaluate("document.activeElement.id") == "glC0", "con trỏ ở ô số đầu tiên")
    pb.keyboard.type("123"); pb.wait_for_timeout(100)
    ok(pb.evaluate("document.activeElement.id") == "glC3" and pb.input_value("#glC2") == "3", "gõ từng số → tự nhảy ô")
    pb.keyboard.press("Backspace"); pb.wait_for_timeout(50)
    ok(pb.evaluate("document.activeElement.id") == "glC2" and pb.input_value("#glC2") == "", "Backspace ở ô trống → lùi về ô trước và xoá")
    pb.click("#gthLogin .gl-go"); pb.wait_for_timeout(200)
    ok("Nhập đủ 6 số" in lm(pb), "mã chưa đủ 6 số")
    pb.screenshot(path="/tmp/2fa_code_m.png")
    bad = "000000" if totp(fb.mfa["uid1"]["key"]) != "000000" else "111111"
    otp(pb, bad); pb.wait_for_timeout(600)
    ok("Mã 6 số không đúng" in lm(pb) and pb.input_value("#glC0") == "" and pb.input_value("#glC5") == "", "mã sai → báo lỗi, xoá 6 ô để nhập lại")
    otp(pb, totp(fb.mfa["uid1"]["key"])); pb.wait_for_timeout(1500)
    ok(pb.locator("#gthLogin").is_hidden() and "Đang đồng bộ với" in msg(pb) and pb.evaluate("JSON.parse(localStorage.getItem('cloud:auth')).uid") == "uid1", "mã đúng → đăng nhập + đồng bộ")
    ok(not pb.errs, "máy B không lỗi JS " + "; ".join(pb.errs[:2]))
    # ---------- quên mật khẩu (máy C chưa đăng nhập) ----------
    C, pc = device(b)
    pc.click("[data-cl=login]"); pc.fill("#glEmail", "huy@test.vn"); pc.click("#gthLogin [data-gl=forgot]"); pc.wait_for_timeout(200)
    ok("Quên mật khẩu" in lm(pc) and pc.input_value("#glEmail") == "huy@test.vn", "Quên mật khẩu? → màn hình riêng, giữ email đã gõ")
    pc.fill("#glEmail", "huy@"); pc.click("#gthLogin .gl-go"); pc.wait_for_timeout(200)
    ok("email hợp lệ" in lm(pc), "email sai dạng → nhắc")
    pc.fill("#glEmail", "huy@test.vn"); pc.click("#gthLogin .gl-go"); pc.wait_for_timeout(400)
    ok(("reset", "huy@test.vn") in fb.mails and "link đặt lại mật khẩu" in lm(pc), "quên mật khẩu → Firebase gửi thư đặt lại")
    pc.click("#gthLogin [data-gl=in]"); pc.wait_for_timeout(100)
    ok(pc.locator("#glPw").count() == 1, "← Quay lại đăng nhập")
    # ---------- đổi mật khẩu (máy A, đang bật 2 bước) ----------
    pa.click("[data-cl=step][data-s=pw]"); pa.wait_for_timeout(200)
    ok(pa.locator("#clPwCode").count() == 1, "đổi mật khẩu khi bật 2 bước: có ô mã")
    pa.fill("#clOldPw", "matkhau123"); pa.fill("#clNewPw", "moi12345"); pa.fill("#clNewPw2", "moi1234X"); pa.click("[data-cl=chpw]"); pa.wait_for_timeout(200)
    ok("không giống nhau" in msg(pa), "hai lần nhập mật khẩu mới khác nhau")
    pa.fill("#clNewPw2", "moi12345"); pa.fill("#clPwCode", totp(fb.mfa["uid1"]["key"])); pa.click("[data-cl=chpw]"); pa.wait_for_timeout(700)
    ok("Đã đổi mật khẩu" in msg(pa) and fb.users["huy@test.vn"][0] == "moi12345", "đổi mật khẩu thành công")
    # ---------- tắt 2 bước ----------
    pa.click("[data-cl=step][data-s=off]"); pa.wait_for_timeout(200)
    pa.fill("#clOffPw", "matkhau123"); pa.fill("#clOffCode", totp(fb.mfa["uid1"]["key"])); pa.click("[data-cl=off]"); pa.wait_for_timeout(500)
    ok("Sai email hoặc mật khẩu" in msg(pa) and "uid1" in fb.mfa, "tắt: mật khẩu cũ → báo sai")
    pa.fill("#clOffPw", "moi12345"); pa.fill("#clOffCode", totp(fb.mfa["uid1"]["key"])); pa.click("[data-cl=off]"); pa.wait_for_timeout(700)
    ok("Đã tắt xác thực 2 bước" in msg(pa) and not fb.mfa and "2 bước: chưa bật" in msg(pa), "tắt xác thực 2 bước")
    pc.fill("#glPw", "moi12345"); pc.click("#gthLogin .gl-go"); pc.wait_for_timeout(1500)
    ok("Đang đồng bộ với" in msg(pc), "tắt rồi → đăng nhập không cần mã")
    ok(not pa.errs and not pc.errs, "không lỗi JS " + "; ".join((pa.errs + pc.errs)[:2]))
    # ảnh màn hình bước QR trên điện thoại
    D, pd = device(b, (390, 844), dark=True)
    modal(pd, "huy@test.vn", "moi12345"); pd.wait_for_timeout(1300)
    pd.click("#clSec > summary"); pd.wait_for_timeout(400); pd.click("[data-cl=step][data-s=on1]"); pd.fill("#clRePw", "moi12345"); pd.click("[data-cl=en1]"); pd.wait_for_timeout(600)
    pd.locator("#clSec").screenshot(path="/tmp/2fa_qr_m.png")
    ok(pd.locator(".cl-qr svg").bounding_box()["width"] <= 360, "mã QR vừa màn hình điện thoại")
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
