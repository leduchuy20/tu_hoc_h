"""Test 🔐 hộp đăng nhập nổi (#gthLogin trong _src/cloud.js) trên một trang khoá học (Sổ từ vựng) — 05/12/2026.
Supabase giả lập (_src/supabase/tests/sbmock.py, cần Postgres + PostgREST cục bộ — xem _src/supabase/README.md). Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_login.py"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "supabase", "tests"))
from sbmock import SB
SITE = "http://localhost:8765/goc_tu_hoc/"; STV = SITE + "tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
sb = SB()
with sync_playwright() as p:
    b = p.chromium.launch()
    for vp, dark in [((1200, 860), False), ((390, 780), True)]:
        ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}); sb.setup(ctx); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
        pg = ctx.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.goto(STV); pg.evaluate("localStorage.setItem('cloud:sbcfg', JSON.stringify({url: 'https://gthtest.supabase.co', key: 'sb_publishable_TESTKEY'}))")
        if dark: pg.evaluate("localStorage.setItem('stv:dark', '1')")
        pg.reload(); pg.wait_for_timeout(700)
        tag = "điện thoại · tối" if dark else "máy tính"
        ok("Chưa đăng nhập" in pg.inner_text("#cloudBadge"), tag + ": nhãn ‘Chưa đăng nhập’")
        url = pg.url; pg.click("#cloudBadge"); pg.wait_for_timeout(300)
        ok(pg.locator("#gthLogin").is_visible() and pg.url == url and pg.evaluate("document.activeElement.id") == "glEmail", tag + ": bấm nhãn → hộp đăng nhập mở ngay tại trang, con trỏ ở ô Email")
        ok(pg.evaluate("document.documentElement.classList.contains('gl-lock')"), tag + ": trang phía sau không cuộn")
        if dark: ok(pg.evaluate("document.getElementById('gthLogin').classList.contains('dk')"), "trang đang tối → hộp đăng nhập tối")
        pg.screenshot(path="/tmp/login_%s.png" % ("m" if dark else "d"))
        # phím gõ trong hộp không lan ra trang (phím tắt của trang)
        pg.evaluate("window.__k = 0; document.addEventListener('keydown', () => window.__k++)")
        pg.keyboard.type("a1 2"); pg.keyboard.press("Enter")
        ok(pg.evaluate("window.__k") == 0, tag + ": gõ trong hộp không kích hoạt phím tắt của trang")
        ok("email hợp lệ" in pg.inner_text("#gthLogin"), tag + ": email sai dạng → nhắc")
        # Tab không thoát khỏi hộp
        inside = True
        for _ in range(12):
            pg.keyboard.press("Tab"); inside = inside and pg.evaluate("!!document.activeElement.closest('#gthLogin')")
        ok(inside, tag + ": Tab chỉ đi vòng trong hộp")
        # hiện / ẩn mật khẩu
        pg.fill("#glPw", "bimat"); pg.click("#gthLogin [data-gl=eye]")
        ok(pg.get_attribute("#glPw", "type") == "text", tag + ": 👁 hiện mật khẩu")
        pg.click("#gthLogin [data-gl=eye]"); ok(pg.get_attribute("#glPw", "type") == "password", tag + ": 👁 ẩn lại")
        # Esc / bấm nền → đóng
        pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
        ok(pg.locator("#gthLogin").is_hidden() and not pg.evaluate("document.documentElement.classList.contains('gl-lock')"), tag + ": Esc đóng hộp")
        pg.click("#cloudBadge"); pg.wait_for_timeout(200); pg.mouse.click(5, vp[1] // 2); pg.wait_for_timeout(100)
        ok(pg.locator("#gthLogin").is_hidden(), tag + ": bấm ra nền mờ → đóng")
        # tạo tài khoản: nhập lại sai → báo
        pg.click("#cloudBadge"); pg.click("#gthLogin .gl-tabs [data-gl=up]")
        em = "huy%d@test.vn" % vp[0]
        pg.fill("#glEmail", em); pg.fill("#glPw", "matkhau123"); pg.fill("#glPw2", "matkhau12X"); pg.click("#gthLogin .gl-go"); pg.wait_for_timeout(150)
        ok("không giống nhau" in pg.inner_text("#gthLogin") and not sb.users.get(em), tag + ": nhập lại mật khẩu khác → báo, chưa tạo")
        pg.fill("#glPw2", "matkhau123"); pg.keyboard.press("Enter"); pg.wait_for_timeout(2500)
        ok(pg.locator("#gthLogin").is_hidden() and pg.evaluate("GTHCloud.auth() && GTHCloud.auth().email") == em, tag + ": Enter → tạo tài khoản, hộp tự đóng, đã đăng nhập")
        pg.wait_for_timeout(1500)
        ok("Chưa đăng nhập" not in pg.inner_text("#cloudBadge"), tag + ": nhãn đổi sang trạng thái lưu (" + pg.inner_text("#cloudBadge") + ")")
        # phiên bị Supabase thu hồi → tự đăng xuất, mở lại hộp đăng nhập
        uid = sb.uid(em); sb.revoke(uid)
        pg.evaluate("() => { const a = JSON.parse(localStorage.getItem('cloud:auth')); a.exp = 0; localStorage.setItem('cloud:auth', JSON.stringify(a)); }")
        pg.evaluate("GTHCloud.sync('manual').catch(() => {})"); pg.wait_for_timeout(900)
        ok(pg.evaluate("localStorage.getItem('cloud:auth')") is None and pg.locator("#gthLogin").is_visible() and "Chưa đăng nhập" in pg.inner_text("#cloudBadge") and pg.evaluate("!!localStorage.getItem('stv:srs') || true"), tag + ": phiên bị thu hồi → tự đăng xuất, mở hộp đăng nhập")
        modal_ok = pg.fill("#glPw", "matkhau123"); pg.click("#gthLogin .gl-go"); pg.wait_for_timeout(1500)
        ok(pg.evaluate("GTHCloud.auth() && GTHCloud.auth().email") == em, tag + ": đăng nhập lại được ngay trong hộp")
        ok(not pe, tag + ": không lỗi JS " + "; ".join(pe[:2]))
        ctx.close()
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
