"""Test trang Tổng quan của Sổ từ vựng — giao diện theo Figma (10/12/2026): ô Tra từ + Từ hôm nay · Nhịp học hôm nay · Từ vừa lưu · Tiến độ · Công cụ · Cần chú ý · ⚙️ Cài đặt.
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
        ok(pg.inner_text(".hnow .hsub b").replace(".", "") == str(due) and pg.inner_text(".hgoal .hp-n b").startswith("20/"), name + ": Nhịp học: %d thẻ đến hạn, mục tiêu đã ôn 20" % due)
        ok("phút" in pg.inner_text(".hnow .hsub") and "lượt 20 thẻ" in pg.inner_text(".hnow .hsub") and "Bắt đầu ôn" in pg.inner_text(".hnow .go"), name + ": ước tính thời gian + nút Bắt đầu ôn")
        ok(pg.locator(".hstreak .hp-n b").inner_text() == str(pg.evaluate("stkCalc().cur")) and pg.locator(".hstreak .sdots i").count() == 7, name + ": ô chuỗi ngày học + 7 chấm")
        ok(pg.locator(".hhero #hsq").count() == 1 and pg.locator(".hh-r").is_visible() == (vp[0] >= 500), name + ": khung Tra từ + thẻ Từ hôm nay (ẩn trên điện thoại)")
        ok(pg.locator(".rtab .rt-r").count() == 6, name + ": bảng Từ vừa lưu 6 dòng")
        w0 = pg.evaluate("WORDS[5].k"); pg.fill("#hsq", w0[:3]); pg.wait_for_timeout(150)
        ok(pg.locator("#hsl a").count() >= 1 and not pg.locator("#hsl").is_hidden(), name + ": gõ vào ô Tra từ → gợi ý từ trong sổ")
        pg.fill("#hsq", w0); pg.press("#hsq", "Enter"); pg.wait_for_timeout(300)
        ok(pg.evaluate("location.hash") == "#/w/" + pg.evaluate("encodeURIComponent(%r)" % w0), name + ": Tra từ có trong sổ → trang từ")
        pg.goto(BASE + "#/"); pg.wait_for_timeout(250); pg.fill("#hsq", "zyzzogeton"); pg.click(".hsearch button[type=submit]"); pg.wait_for_timeout(300)
        ok(pg.evaluate("location.hash").startswith("#/add/zyzzogeton"), name + ": từ chưa có → mở Thêm từ (tra bằng AI)")
        pg.goto(BASE + "#/"); pg.wait_for_timeout(300)
        ok(pg.locator(".mbars.past .mb").count() == 14 and pg.locator(".mbars.fut .mb").count() == 7, name + ": biểu đồ 14 ngày qua + 7 ngày tới")
        # 20/12/2026: số lớn (vài trăm thẻ / ngày như dữ liệu thật) → biểu đồ vẫn nằm trong thẻ, cột cao nhất không đè số / nhãn ngày
        pg.evaluate("() => { const L = JSON.parse(JSON.stringify(LOG)), t = today(); for (let i = 0; i < 14; i++) L[t - i] = Object.assign({}, L[t - i], { zz: { r: 120 + i * 53, nw: 0, q: [0, 0, 0, 0], ms: 1 } }); LOG = L; route(); }"); pg.wait_for_timeout(300)
        fit = pg.evaluate("""() => { const c = document.querySelector('.hprog').getBoundingClientRect(); return [...document.querySelectorAll('.pcharts > div')].every(d => { const r = d.getBoundingClientRect(); return r.left >= c.left - 1 && r.right <= c.right + 1; })
          && [...document.querySelectorAll('.mbars .mb')].every(b => { const v = b.querySelector('.mv').getBoundingClientRect(), i = b.querySelector('i').getBoundingClientRect(), s = b.querySelector('small').getBoundingClientRect(); return i.top >= v.bottom - 1 && s.top >= i.bottom - 1; }); }""")
        ok(fit and pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), name + ": biểu đồ số lớn vẫn nằm trong thẻ, cột không đè số / nhãn")
        tot = pg.evaluate("Object.keys(SRS).length"); fsum = int(pg.inner_text(".pcharts > div:nth-child(2) .ct span").split()[0].replace(".", ""))
        ok(fsum <= tot and fsum > 0, name + ": dự báo đến hạn %d / %d thẻ đã học" % (fsum, tot))
        ok(pg.locator(".tg").count() == 3 and pg.locator(".tile").count() == 12, name + ": công cụ 3 nhóm, 12 ô")
        ok(pg.locator(".hatt .chip").count() >= 1, name + ": khối Hay quên có từ")
        ok(pg.locator(".setbox").count() == 0 and pg.locator("#app [data-pref]").count() == 0, name + ": không còn khối ⚙️ Cài đặt ôn tập ở Tổng quan")
        pg.evaluate("() => { PREF.perSes = 30; savePref(); clearSes(); route(); }"); pg.wait_for_timeout(300)
        ok("lượt 30 thẻ" in pg.inner_text(".hnow .hsub"), name + ": số thẻ / lượt (chỉnh ở màn hình chuẩn bị) hiện trên Tổng quan")
        ok(pg.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), name + ": không tràn ngang")
        # 20/12/2026: trang từ chưa có phần AI không còn khung trắng rỗng; có phần AI (Nghĩa gợi ý) thì khung hiện
        k0 = pg.evaluate("(WORDS.find(w => !w.x && !w.ej) || {}).k"); pg.evaluate("k => location.hash = '#/w/' + encodeURIComponent(k)", k0); pg.wait_for_timeout(300)
        ok(pg.evaluate("[...document.querySelectorAll('.wcard.wx')].every(e => getComputedStyle(e).display === 'none' || e.innerText.trim())"), name + ": trang từ chưa có phần AI không có khung rỗng (%s)" % k0)
        pg.evaluate("k => { const w = KEY[k]; w.x = { ai: { senses: [{ pos: 'n', vi: 'nghĩa thử', ex: 'An example.' }] } }; route(); }", k0); pg.wait_for_timeout(300)
        ok(pg.evaluate("[...document.querySelectorAll('.wcard.wx')].some(e => getComputedStyle(e).display !== 'none' && /Nghĩa gợi ý/.test(e.innerText))"), name + ": có Nghĩa gợi ý → khung hiện")
        pg.evaluate("k => { delete KEY[k].x; }", k0)
        hrefs = pg.evaluate("[...document.querySelectorAll('.tile')].map(a => a.getAttribute('href'))")
        bad = []
        for h in hrefs:
            pg.goto(BASE + h); pg.wait_for_timeout(250)
            if len(pg.inner_text("#app").strip()) < 20: bad.append(h)
        ok(not bad and not pe, name + ": mọi ô công cụ mở được trang, không lỗi JS " + str(bad) + " ".join(pe[:2]))
        pg.goto(BASE + "#/"); pg.wait_for_timeout(200); pg.click(".hnow .go"); pg.wait_for_timeout(300)
        ok(pg.url.endswith("#/batdau") and pg.locator(".sprep .sopt").count() >= 10, name + ": bấm Bắt đầu ôn → màn hình chuẩn bị lượt ôn")
        pg.click("[data-act=setgo]"); pg.wait_for_timeout(300)
        ok(pg.url.endswith("#/srs") and pg.locator(".fc").count() == 1, name + ": bấm Bắt đầu ôn ở màn hình chuẩn bị → vào lượt ôn")
        ctx.close()
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
