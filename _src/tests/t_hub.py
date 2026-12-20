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
    # 📅 lộ trình hôm nay
    pg.reload(); pg.wait_for_timeout(500)
    ok(pg.locator("#plan .ptask").count() == 5 and [x.split(" · ")[0].split(" ", 1)[1] for x in pg.locator("#plan .psk").all_inner_texts()] == ["TỪ VỰNG", "NGHE", "NÓI", "ĐỌC", "VIẾT"], "lộ trình: 5 việc (từ vựng + 4 kỹ năng)")
    ok(pg.locator("#plan").bounding_box()["y"] < pg.locator(".focus").bounding_box()["y"], "lộ trình nằm trên cùng, trước 2 thẻ trọng tâm")
    pdoan = pg.evaluate("planDay(PD()).some(t => /Đoạn/.test(t.t + t.b))")   # 20/12/2026: chỉ vài thứ trong tuần có việc nhắc đoạn đang đọc
    ok("Ôn 2 thẻ đến hạn" in pg.inner_text("#plan") and (not pdoan or "Đoạn 7" in pg.inner_text("#plan")), "việc gắn với dữ liệu thật: số thẻ đến hạn, đoạn Oxford đang đọc")
    ok("~45" in pg.inner_text("#plan h2").replace("khoảng ", "~"), "mặc định 45 phút")
    pg.click("[data-pmin='30']"); pg.wait_for_timeout(200)
    ok("khoảng 30 phút" in pg.inner_text("#plan h2") and "7 PHÚT" in pg.inner_text("#plan .psk >> nth=0").upper(), "đổi sang 30 phút → chia lại thời gian")
    n0 = pg.locator(".ptask.ok").count()
    pg.check("[data-plan=nghe]"); pg.wait_for_timeout(200)
    ok(pg.locator(".ptask.ok").count() == n0 + 1 and ("%d/5 việc" % (n0 + 1)) in pg.inner_text("#plan h2"), "tự tích việc Nghe")
    pg.uncheck("[data-plan=nghe]"); pg.wait_for_timeout(200)
    ok(pg.locator(".ptask.ok").count() == n0, "bỏ tích được")
    pg.check("[data-plan=nghe]"); pg.wait_for_timeout(200)
    # mốc đọc hiểu: hôm qua đã nộp 1 đoạn, hôm nay đọc thêm trước khi mở trang tổng → vẫn nhận ra
    r = pg.evaluate("""() => { const P = JSON.parse(localStorage.getItem('hub:plan')), d = PD(); const sv = JSON.stringify(P);
      const rc = Object.keys(localStorage).filter(k => /^ox5k_rc_\\d+$/.test(k) && JSON.parse(localStorage.getItem(k)).sub).length;
      P.days = {}; P.rcLast = { d: d - 1, n: rc - 1 }; localStorage.setItem('hub:plan', JSON.stringify(P));
      const a = planAuto(d, P).doc; localStorage.setItem('hub:plan', sv); return [rc, a]; }""")
    ok(r[0] >= 1 and r[1] == "đã nộp đọc hiểu", "đọc trước khi mở trang tổng vẫn được tính (%s)" % r)
    pg.reload(); pg.wait_for_timeout(500)
    ok(pg.locator("[data-plan=nghe]").is_checked() and pg.evaluate("JSON.parse(localStorage.getItem('hub:plan')).min") == 30, "nhớ việc đã tích + thời lượng (hub:plan)")
    pg.evaluate("""() => { const d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000 - 4 * 3600000) / 86400000), now = Date.now();
      localStorage.setItem('stv:srs', JSON.stringify({ a: { r: 2, i: 3, e: 2.5, l: 0, d: d + 3 } }));
      localStorage.setItem('stv:noi', JSON.stringify({ days: { [d]: 4 } }));
      localStorage.setItem('stv:write', JSON.stringify([{ k: 'a', t: now }, { k: 'b', t: now }, { k: 'c', t: now }]));
      localStorage.setItem('ox5k_rc_2', JSON.stringify({ sub: true })); }""")
    pg.reload(); pg.wait_for_timeout(500)
    t = pg.inner_text("#plan")
    ok(pg.locator(".ptask.ok").count() == 5 and "Xong cả 5 việc" in t and "hết thẻ đến hạn" in t and "4 lượt luyện nói" in t and "3 câu đã viết" in t and "đã nộp đọc hiểu" in t, "tự nhận ra: hết thẻ, luyện nói, viết câu, nộp đọc hiểu → 5/5")
    ok(pg.locator(".pweek span.today.full").count() == 1 and pg.locator(".pweek span").count() == 7, "dải tuần: hôm nay đủ 5 việc")
    # 20/12/2026: Từ vựng tự đạt theo luật chuỗi ngày (≥ 20 thẻ hôm nay) dù vẫn còn thẻ đến hạn; việc tự nhận ra được lưu; ngày trước trong tuần tính từ stv:log
    r = pg.evaluate("""() => { const d = PD(), wd = (new Date(d * 86400000).getUTCDay() + 6) % 7, mon = d - wd, L = {};
      L[d] = { m1: { r: 25, nw: 5, q: [0, 0, 10, 10], ms: 1000 } }; if (mon < d) L[mon] = { m1: { r: 3, nw: 0, q: [0, 0, 3, 0], ms: 100, cl: 1 } };
      localStorage.setItem('stv:log', JSON.stringify(L)); localStorage.setItem('stv:srs', JSON.stringify({ a: { r: 2, i: 3, e: 2.5, l: 0, d: d } }));
      localStorage.removeItem('stv:noi'); localStorage.setItem('stv:write', '[]'); return [mon < d, mon]; }""")
    pg.reload(); pg.wait_for_timeout(500)
    t = pg.inner_text("#plan")
    ok("Ôn 1 thẻ đến hạn" in t and "25 thẻ đã ôn" in t and pg.locator(".ptask >> nth=0").get_attribute("class").find("ok") >= 0, "Từ vựng: ôn ≥ 20 thẻ hôm nay → tự đạt dù còn 1 thẻ đến hạn")
    ok(pg.evaluate("JSON.parse(localStorage.getItem('hub:plan')).days[PD()].auto.voc") == 1, "việc tự nhận ra được lưu vào hub:plan (days[ngày].auto)")
    if r[0]:
        ok(pg.locator(".pweek span >> nth=0").inner_text().split("\n")[-1] == "1", "dải tuần: ngày đầu tuần đã ôn sạch (stv:log) hiện 1 việc dù không có bản lưu")
    pg.evaluate("localStorage.setItem('stv:log', JSON.stringify({ [PD()]: { m1: { r: 5, nw: 0, q: [0, 0, 5, 0], ms: 1 } } }))"); pg.reload(); pg.wait_for_timeout(500)
    ok("Ôn 1 thẻ đến hạn" in pg.inner_text("#plan") and "thẻ đã ôn" not in pg.inner_text("#plan .ptask >> nth=0"), "ôn < 20 thẻ và còn thẻ đến hạn → chưa tự đạt")
    ks = pg.evaluate("() => { const d = PD(); return [0,1,2,3,4,5,6].map(i => planDay(d + i).map(t => t.t).join('|')); }")
    ok(len(set(ks)) >= 5, "nội dung đổi theo thứ trong tuần (%d kiểu ngày)" % len(set(ks)))
    ok(pg.locator("#plan a[href^='https://learningenglish.voanews.com']").count() >= 1 and pg.locator("#plan a[target=_blank]").count() >= 2, "gợi ý nguồn nghe giọng thật (mở tab mới)")
    m = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2); m.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    mp = m.new_page(); mp.goto(HUB); mp.evaluate("localStorage.setItem('hub:dark', 'true')"); mp.reload(); mp.wait_for_timeout(800)
    mp.screenshot(path="/tmp/hub_m.png", full_page=True)
    ok(mp.evaluate("document.documentElement.scrollWidth") <= 392, "điện thoại không tràn ngang")
    ok(pg.locator("text=Hoạt động 14 ngày").count() == 0, "chưa có bài / chương hoàn thành → ẩn biểu đồ hoạt động")
    pg.evaluate("window.scrollTo(0, 0)"); pg.screenshot(path="/tmp/hub_d.png", full_page=True)
    ok(not cons, "không lỗi JS " + "; ".join(cons[:3]))
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
