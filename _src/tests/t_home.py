"""Test trang Tổng quan mới của Sổ từ vựng (06/12/2026): bỏ thẻ tháng; Hôm nay · Tiến độ & dự báo · Công cụ · Cần chú ý · ⚙️ Cài đặt.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_home.py"""
import sys
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
SEED = """() => { WORDS.slice(0, 300).forEach((w, i) => SRS[w.k] = {r: 3, i: i % 40, e: 2.5, l: i % 50 === 0 ? 3 : 0, d: today() + (i % 9) - 2, n: 3}); saveSRS();
  const t = today(), id = devId(); for (let d = t - 13; d <= t; d++) LOG[d] = {[id]: {r: 20, nw: 2, q: [1, 2, 15, 0], ms: 20 * 6000}}; put('log', LOG); route(); }"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for vp, name in [((1280, 900), "máy tính"), ((390, 844), "điện thoại")]:
        ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
        pg = ctx.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.goto(BASE); pg.wait_for_timeout(500); pg.evaluate(SEED); pg.wait_for_timeout(300)
        ok(pg.locator(".card.month").count() == 0 and "Theo tháng" not in pg.inner_text("#app"), name + ": đã bỏ các thẻ tháng")
        due = pg.evaluate("WORDS.filter(isDue).length")
        ok(pg.inner_text(".hbig b").replace(".", "") == str(due) and "đã ôn 20" in pg.inner_text(".hbig"), name + ": Hôm nay: %d thẻ đến hạn, đã ôn 20" % due)
        ok("phút" in pg.inner_text(".hsub") and "Ôn ngay · 20 thẻ" in pg.inner_text(".hnow .go"), name + ": ước tính thời gian + nút Ôn ngay")
        ok(pg.locator(".hstk b").inner_text() == str(pg.evaluate("stkCalc().cur")), name + ": ô streak")
        ok(pg.locator(".mbars.past .mb").count() == 14 and pg.locator(".mbars.fut .mb").count() == 7, name + ": biểu đồ 14 ngày qua + 7 ngày tới")
        tot = pg.evaluate("Object.keys(SRS).length"); fsum = int(pg.inner_text(".pcharts > div:nth-child(2) .ct span").split()[0].replace(".", ""))
        ok(fsum <= tot and fsum > 0, name + ": dự báo đến hạn %d / %d thẻ đã học" % (fsum, tot))
        ok(pg.locator(".tg").count() == 3 and pg.locator(".tile").count() == 12, name + ": công cụ 3 nhóm, 12 ô")
        ok(pg.locator(".hatt .chip").count() >= 1, name + ": khối Hay quên có từ")
        ok(not pg.evaluate("document.querySelector('.setbox').open"), name + ": ⚙️ Cài đặt thu gọn")
        pg.click(".setbox summary"); pg.select_option("[data-pref=perSes]", "30"); pg.wait_for_timeout(300)
        ok(pg.evaluate("document.querySelector('.setbox').open") and "Ôn ngay · 30 thẻ" in pg.inner_text(".hnow .go") and "30 thẻ / lượt" in pg.inner_text(".setbox summary"), name + ": đổi số thẻ / lượt → trang vẽ lại, ⚙️ vẫn mở")
        ok(pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), name + ": không tràn ngang")
        hrefs = pg.evaluate("[...document.querySelectorAll('.tile')].map(a => a.getAttribute('href'))")
        bad = []
        for h in hrefs:
            pg.goto(BASE + h); pg.wait_for_timeout(250)
            if len(pg.inner_text("#app").strip()) < 20: bad.append(h)
        ok(not bad and not pe, name + ": mọi ô công cụ mở được trang, không lỗi JS " + str(bad) + " ".join(pe[:2]))
        pg.goto(BASE + "#/"); pg.wait_for_timeout(200); pg.click(".hnow .go"); pg.wait_for_timeout(300)
        ok(pg.url.endswith("#/srs") and pg.locator(".fc").count() == 1, name + ": bấm Ôn ngay → vào lượt ôn")
        ctx.close()
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
