"""Test trang tổng (bố cục tập trung 04/12/2026): 2 thẻ trọng tâm Sổ từ vựng + Oxford 5000, không còn “Học tiếp”, các khoá khác thu gọn.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_hub.py"""
import sys, json
from playwright.sync_api import sync_playwright
HUB = "http://localhost:8765/goc_tu_hoc/index.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={"width": 1280, "height": 900}); c.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    pg = c.new_page(); cons = []; pg.on("pageerror", lambda e: cons.append(str(e)))
    pg.goto(HUB); pg.wait_for_timeout(300)
    pg.evaluate("""() => { const t = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000 - 4 * 3600000) / 86400000);
      localStorage.setItem('stv:srs', JSON.stringify({ a: { r: 2, i: 3, e: 2.5, l: 0, d: t }, b: { r: 3, i: 30, e: 2.5, l: 0, d: t + 9 }, c: { r: 1, i: 1, e: 2.5, l: 3, d: t - 1 } }));
      localStorage.setItem('stv:summary', JSON.stringify({ total: 5600, auto: 120, mine: 40, months: {} }));
      localStorage.setItem('stv:write', JSON.stringify([{ k: 'a' }, { k: 'b' }]));
      localStorage.setItem('ox5k_cur', '6'); localStorage.setItem('ox5k_learned', JSON.stringify(['x', 'y', 'z']));
      localStorage.setItem('ox5k_rc_1', JSON.stringify({ sub: true })); localStorage.setItem('ox5k_srs', JSON.stringify({ x: { d: 0 } }));
      localStorage.setItem('wf:srs', JSON.stringify({ q: { d: 0 } })); }""")
    pg.reload(); pg.wait_for_timeout(900)
    t = pg.inner_text("#app")
    ok("Học tiếp" not in t and pg.locator(".next").count() == 0, "không còn mục “▶ Học tiếp”")
    ok(pg.locator(".focus .fcard").count() == 2, "2 thẻ trọng tâm")
    f1 = pg.inner_text(".focus .fcard >> nth=0"); f2 = pg.inner_text(".focus .fcard >> nth=1")
    ok("Sổ từ vựng" in f1 and "2\nthẻ đến hạn ôn" in f1 and "3\nđã học / 5600" in f1 and "1\nđã thuộc" in f1 and "Ôn 2 thẻ" in f1 and "1 từ hay quên" in f1 and "2 câu đã viết" in f1, "thẻ Sổ từ vựng: đến hạn, đã học, đã thuộc, nút Ôn, chip")
    ok("Oxford 5000" in f2 and "Đang đọc: Đoạn 7" in f2 and "Đọc tiếp đoạn 7" in f2 and "1\nđoạn đã làm / 114" in f2 and "3\ntừ đã thuộc" in f2 and "Ôn 1 từ" in f2, "thẻ Oxford 5000: đoạn đang đọc, đọc tiếp, đã làm, đã thuộc, ôn từ")
    ok(pg.locator(".focus a[href='tu_vung/so_tu_vung.html#/add']").count() == 1 and pg.locator(".focus a[href='passage/oxford5000-passages/index.html#p7']").count() >= 1, "đường dẫn đúng")
    ok(pg.locator(".fcard >> nth=0").locator("a[href='tu_vung/so_tu_vung.html#/']").count() == 2 and pg.locator(".fcard >> nth=1").locator("a[href='passage/oxford5000-passages/index.html']").count() == 2, "nút 🏠 Trang chủ + tên khoá bấm được (2 khoá)")
    ok("Word form" in pg.inner_text(".odue"), "dòng “Cũng đến hạn ôn” cho khoá khác")
    ok(not pg.locator("#others").get_attribute("open") is not None and not pg.locator(".orow").first.is_visible(), "Các khoá khác đóng sẵn")
    pg.click("#others summary"); pg.wait_for_timeout(300)
    n = pg.locator(".orow").count()
    ok(n >= 20 and pg.locator(".orow").first.is_visible() and "Sổ từ vựng" not in pg.inner_text("#others"), "mở ra: %d dòng khoá học, không lặp 2 khoá trọng tâm" % n)
    pg.reload(); pg.wait_for_timeout(600)
    ok(pg.locator("#others").get_attribute("open") is not None, "nhớ trạng thái mở")
    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2); m.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    mp = m.new_page(); mp.goto(HUB); mp.evaluate("localStorage.setItem('hub:dark', 'true')"); mp.reload(); mp.wait_for_timeout(800)
    mp.screenshot(path="/tmp/hub_m.png", full_page=True)
    ok(mp.evaluate("document.documentElement.scrollWidth") <= 392, "điện thoại không tràn ngang")
    ok(pg.locator("text=Hoạt động 14 ngày").count() == 0, "chưa có bài / chương hoàn thành → ẩn biểu đồ hoạt động")
    pg.evaluate("window.scrollTo(0, 0)"); pg.screenshot(path="/tmp/hub_d.png", full_page=True)
    ok(not cons, "không lỗi JS " + "; ".join(cons[:3]))
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
