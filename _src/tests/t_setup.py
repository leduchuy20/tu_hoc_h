"""Test màn hình chuẩn bị trước lượt ôn (#/batdau, 10/12/2026): tóm tắt lượt, đổi số thẻ / thứ tự / kiểu thẻ / từ mới, công tắc,
bắt đầu lượt theo cài đặt, lượt dở (ôn tiếp / bắt đầu lượt mới), bỏ qua màn hình, nút ⚙️ Tuỳ chỉnh trong trang ôn, phạm vi ngày.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_setup.py"""
import sys, json
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
SEED = """() => { localStorage.removeItem('ses:stv'); localStorage.removeItem('stv:prefs'); WORDS.slice(0, 60).forEach((w, i) => SRS[w.k] = {r: 2, i: i % 2 ? 10 : 2, e: 2.5, l: 0, d: today() - 1, n: 2}); saveSRS(); }"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for vp, name in [((1280, 900), "máy tính"), ((390, 844), "điện thoại")]:
        ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
        pg = ctx.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.goto(BASE); pg.wait_for_timeout(500); pg.evaluate(SEED); pg.reload(); pg.wait_for_timeout(500)
        # lối vào: menu Ôn tập (máy tính) / thanh tab (điện thoại)
        pg.click("#nav a[data-g=srs]" if vp[0] > 640 else "#tabbar a[data-tg=srs]"); pg.wait_for_timeout(300)
        ok(pg.evaluate("location.hash") == "#/batdau" and pg.locator(".sprep").count() == 1, name + ": mục Ôn tập → màn hình chuẩn bị")
        ok(pg.locator("#nav > a.on[data-g=srs]").count() == 1 or vp[0] <= 640, name + ": menu Ôn tập vẫn sáng")
        n = int(pg.inner_text("#ssN")); ok(n == 20 == pg.evaluate("buildSession('all').q.length"), name + ": tóm tắt 20 thẻ (mặc định) khớp lượt sẽ ôn")
        cats = pg.evaluate("(() => { const q = buildSession('all').q, n = {nw: 0, ln: 0, rv: 0}; q.forEach(c => n[catOf(c)]++); return n; })()")
        txt = pg.inner_text(".ssum")
        ok(("%d mới" % cats["nw"]) in txt.replace("\n", " ") and ("%d đang học" % cats["ln"]) in txt.replace("\n", " ") and ("%d ôn lại" % cats["rv"]) in txt.replace("\n", " ") and "phút" in txt, name + ": chia nhóm mới / đang học / ôn lại + ước tính phút " + str(cats))
        pg.click(".sseg button[data-v='30']"); pg.wait_for_timeout(200)
        ok(pg.inner_text("#ssN") == "30" and pg.evaluate("PREF.perSes") == 30 and pg.locator(".sseg button.on").inner_text() == "30" and "30 thẻ" in pg.inner_text(".sgo"), name + ": chọn 30 thẻ → cập nhật tóm tắt + nút")
        pg.click(".sopt[data-sp=first][data-v=new]"); pg.wait_for_timeout(200)
        ok(pg.evaluate("PREF.first") == "new" and pg.locator(".sopt.on[data-sp=first]").get_attribute("data-v") == "new", name + ": chọn Học từ mới trước")
        ok("30 mới" in pg.inner_text(".ssum").replace("\n", " "), name + ": học mới trước → 30 từ mới trong lượt")
        pg.click(".sopt[data-sp=dir][data-v=vi]"); pg.wait_for_timeout(200)
        ok(pg.evaluate("PREF.dir") == "vi" and json.loads(pg.evaluate("localStorage.getItem('stv:prefs')"))["dir"] == "vi", name + ": chọn kiểu thẻ Nghĩa → Anh (lưu stv:prefs)")
        pg.click(".sopt[data-sp=order][data-v=rand]"); pg.wait_for_timeout(200)
        ok(pg.evaluate("PREF.order") == "rand", name + ": từ mới ngẫu nhiên")
        pg.click(".stog:has(input[data-pref=ipa])"); pg.wait_for_timeout(150)
        ok(pg.evaluate("PREF.ipa") is False, name + ": công tắc Hiện phiên âm → tắt")
        ok(pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), name + ": không tràn ngang")
        pg.click("[data-act=setgo]"); pg.wait_for_timeout(400)
        ok(pg.evaluate("location.hash") == "#/srs" and pg.evaluate("SES.q.length") == 30 and pg.evaluate("SES.q.every(c => c.nw)"), name + ": Bắt đầu ôn → lượt 30 thẻ, toàn từ mới")
        ok("nghĩa → en" in pg.inner_text(".fc .fside").lower() or pg.evaluate("SES.q[0].dir") == "en", name + ": thẻ theo kiểu đã chọn (từ mới lật thẻ)")
        pg.keyboard.press("Space"); pg.wait_for_timeout(150); pg.keyboard.press("3"); pg.wait_for_timeout(200)
        # lượt dở: mục Ôn tập vào thẳng lượt dở; ⚙️ Tuỳ chỉnh mở màn hình chuẩn bị có Ôn tiếp; đổi cài đặt không mất lượt dở
        pg.goto(BASE + "#/"); pg.wait_for_timeout(200); pg.goto(BASE + "#/batdau"); pg.wait_for_timeout(300)
        ok(pg.evaluate("location.hash") == "#/srs" and pg.evaluate("SES.pos") == 1, name + ": có lượt dở → mục Ôn tập vào thẳng lượt dở")
        pg.click("[data-act=setup]"); pg.wait_for_timeout(300)
        ok(pg.locator(".sresume").count() == 1 and "còn 29 thẻ" in pg.inner_text(".sresume") and "Bắt đầu lượt mới" in pg.inner_text("[data-act=setgo]"), name + ": có lượt dở → hiện Ôn tiếp (còn 29 thẻ) + nút Bắt đầu lượt mới")
        pg.click(".sseg button[data-v='10']"); pg.wait_for_timeout(200)
        ok(pg.evaluate("!!localStorage.getItem('ses:stv')") and pg.locator(".sresume").count() == 1, name + ": đổi số thẻ ở màn hình chuẩn bị không xoá lượt dở")
        pg.click(".sresume .btn"); pg.wait_for_timeout(300)
        ok(pg.evaluate("location.hash") == "#/srs" and pg.evaluate("SES.pos") == 1 and pg.evaluate("SES.q.length") == 30, name + ": Ôn tiếp → đúng lượt dở (thẻ thứ 2 / 30)")
        # ⚙️ Tuỳ chỉnh trong trang ôn
        pg.click("[data-act=setup]"); pg.wait_for_timeout(300)
        ok(pg.evaluate("location.hash") == "#/batdau" and pg.locator(".sprep").count() == 1, name + ": nút ⚙️ Tuỳ chỉnh trong trang ôn → màn hình chuẩn bị")
        pg.click("[data-act=setgo]"); pg.wait_for_timeout(300)
        ok(pg.evaluate("SES.q.length") == 10 and pg.evaluate("SES.pos") == 0, name + ": Bắt đầu lượt mới → lượt mới 10 thẻ")
        # bỏ qua màn hình chuẩn bị
        pg.click("[data-act=setup]"); pg.wait_for_timeout(300); pg.click(".stog:has(input[data-pref=skipSetup])"); pg.wait_for_timeout(150)
        pg.evaluate("localStorage.removeItem('ses:stv')"); pg.goto(BASE + "#/"); pg.wait_for_timeout(200); pg.goto(BASE + "#/batdau"); pg.wait_for_timeout(300)
        ok(pg.evaluate("location.hash") == "#/srs" and pg.locator(".fc").count() == 1, name + ": bật “Lần sau vào thẳng” → #/batdau chuyển thẳng vào lượt ôn")
        pg.click("[data-act=setup]"); pg.wait_for_timeout(300)
        ok(pg.locator(".sprep").count() == 1, name + ": vẫn mở được màn hình bằng ⚙️ Tuỳ chỉnh")
        pg.click(".stog:has(input[data-pref=skipSetup])"); pg.wait_for_timeout(150)
        pg.evaluate("localStorage.removeItem('ses:stv')"); pg.goto(BASE + "#/"); pg.wait_for_timeout(200); pg.goto(BASE + "#/batdau"); pg.wait_for_timeout(300)
        ok(pg.locator(".sprep").count() == 1, name + ": tắt lại “vào thẳng” → #/batdau hiện màn hình chuẩn bị")
        # phạm vi ngày
        pg.goto(BASE + "#/day/0"); pg.wait_for_timeout(300); pg.click("a[href='#/batdau/day/0']"); pg.wait_for_timeout(300)
        ok(pg.locator(".sprep").count() == 1 and "Ngày" in pg.inner_text(".stitle"), name + ": trang ngày → màn hình chuẩn bị cho ngày đó")
        pg.click("[data-act=setgo]"); pg.wait_for_timeout(300)
        ok(pg.evaluate("location.hash") == "#/srs/day/0" and pg.evaluate("SES.scope") == "day", name + ": bắt đầu → lượt ôn của ngày")
        ok(not pe, name + ": không lỗi JS " + "; ".join(pe[:2]))
        pg.evaluate("localStorage.removeItem('ses:stv')"); pg.goto(BASE + "#/"); pg.goto(BASE + "#/batdau"); pg.wait_for_timeout(300); pg.screenshot(path="/tmp/setup_%d.png" % vp[0], full_page=True)
        ctx.close()
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
