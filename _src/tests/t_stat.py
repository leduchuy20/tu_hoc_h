"""Test Sổ từ vựng · 📊 Thống kê + 🔥 Streak + 🏅 Huy hiệu, và thẻ streak trên trang tổng (04/12/2026).
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_stat.py"""
import json, sys
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
HUB = "http://localhost:8765/goc_tu_hoc/index.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
SEED = """(miss) => { const t = today(), mon = t - ((t + 3) % 7), L = {};
  for (let d = mon - 14; d < t; d++) if (!miss.includes(d - mon)) L[d] = { a: { r: 25, nw: 5, q: [2, 3, 10, 5], ms: 600000, cl: 1 } };
  localStorage.setItem('stv:log', JSON.stringify(L)); localStorage.removeItem('stv:badge'); return [t, mon]; }"""
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1200, "height": 900})
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body="")); ctx.route("https://fonts.gstatic.com/**", lambda r: r.abort())
    pg = ctx.new_page(); cons = []; pg.on("pageerror", lambda e: cons.append(str(e)))
    pg.goto(BASE); pg.wait_for_timeout(300)
    # ---------- streak + ngày nghỉ ----------
    t, mon = pg.evaluate(SEED, [-4]); pg.reload(); pg.wait_for_timeout(400)
    s = pg.evaluate("stkCalc()")
    ok(s["cur"] == 13 + (t - mon) and not s["today"] and s["fz"] == {str(mon - 4): 1}, "lỡ 1 ngày trong tuần → tự dùng 🧊, chuỗi vẫn %d ngày (%s)" % (13 + t - mon, s["cur"]))
    pg.evaluate(SEED, [-4, -3]); pg.reload(); pg.wait_for_timeout(400)
    s = pg.evaluate("stkCalc()")
    ok(s["cur"] == 2 + (t - mon) and s["best"] == max(10, 2 + t - mon), "lỡ 2 ngày cùng tuần → đứt chuỗi (hiện %d, kỷ lục %d)" % (s["cur"], s["best"]))
    pg.evaluate(SEED, [-4]); pg.reload(); pg.wait_for_timeout(300)
    # ---------- ôn thẻ → ghi log, hôm nay tính vào chuỗi ----------
    pg.evaluate("() => { localStorage.removeItem('ses:stv'); const r = {}; WORDS.slice(0, 2).forEach(w => r[w.k] = { r: 2, i: 3, e: 2.5, l: 0, d: today() - 1 }); SRS = r; saveSRS(); PREF.perSes = 2; savePref(); }")
    pg.goto(BASE + "#/srs"); pg.reload(); pg.wait_for_timeout(500)
    for i in range(2):
        pg.keyboard.press("Space"); pg.wait_for_timeout(150); pg.wait_for_timeout(1200 if i == 0 else 100); pg.keyboard.press("3"); pg.wait_for_timeout(250)
    lg = pg.evaluate("dayAgg(today())")
    ok(lg["r"] == 2 and lg["q"] == [0, 0, 2, 0] and lg["cl"] == 1 and lg["ms"] >= 1000, "ghi log hôm nay: 2 lượt Nhớ, đã ôn hết thẻ đến hạn, có thời gian (%s)" % lg)
    ok(pg.evaluate("stkCalc().today") and pg.evaluate("stkCalc().cur") == 14 + (t - mon), "hôm nay được tính → chuỗi %d ngày" % (14 + t - mon))
    ok("🔥 Chuỗi %d ngày liên tiếp" % (14 + t - mon) in pg.inner_text("#sbox"), "thẻ “Xong lượt ôn” có dòng streak")
    ok(pg.locator(".toast:has-text('đã tính vào chuỗi')").count() >= 1, "toast khi hôm nay vừa được tính")
    ok(list(json.loads(pg.evaluate("localStorage.getItem('stv:log')"))[str(t)].keys()) == [pg.evaluate("localStorage.getItem('gth:dev')")], "log tách theo mã máy (gth:dev, không đồng bộ)")
    # ---------- huy hiệu ----------
    B = json.loads(pg.evaluate("localStorage.getItem('stv:badge')"))
    ok("s7" in B and "s14" in B and "s30" not in B and "c10" in B, "huy hiệu đạt lần đầu (ghi im lặng): %s" % sorted(B))
    pg.evaluate("() => { const t = today(); LOG[t].zz = { r: 97, nw: 0, q: [0, 0, 97, 0], ms: 0 }; put('log', LOG); }")
    pg.evaluate("() => { localStorage.removeItem('ses:stv'); SRS[WORDS[5].k] = { r: 2, i: 3, e: 2.5, l: 0, d: today() - 1 }; saveSRS(); }")
    pg.goto(BASE + "#/"); pg.goto(BASE + "#/srs"); pg.wait_for_timeout(400); pg.keyboard.press("Space"); pg.wait_for_timeout(150); pg.keyboard.press("4"); pg.wait_for_timeout(1300)
    ok(pg.locator(".toast:has-text('Huy hiệu mới')").count() >= 1 and "d100" in json.loads(pg.evaluate("localStorage.getItem('stv:badge')")), "đạt 100 thẻ / ngày (gộp 2 máy) → toast huy hiệu mới")
    ok(pg.evaluate("dayAgg(today()).r") == 100, "gộp số liệu của nhiều máy trong một ngày")
    # ---------- trang 📊 Thống kê ----------
    pg.goto(BASE + "#/"); pg.wait_for_timeout(300)
    ok(pg.inner_text(".hstreak .hp-n b") == str(14 + t - mon) and "Hôm nay đã tính" in pg.inner_text(".hstreak") and pg.locator("a[href='#/thongke']").count() >= 2, "Tổng quan có ô streak + link Thống kê")
    pg.click("#nav .dd[data-g=tien] .ddb"); pg.click("#nav .dd[data-g=tien] a[data-r=thongke]"); pg.wait_for_timeout(400)
    tx = pg.inner_text("#app")
    ok(str(14 + t - mon) in pg.inner_text(".stk .big") and "Hôm nay đã tính vào chuỗi" in tx and "đã dùng ngày nghỉ của tuần này" not in tx, "khối streak")
    ok(pg.locator(".scal span").count() == 28 and pg.locator(".scal .fz").count() == 1 and pg.locator(".scal .ok").count() >= 14, "lịch 4 tuần: 🔥 / 🧊")
    ok(pg.locator(".sbox").count() == 3 and "100" in pg.inner_text(".sbox >> nth=0"), "ô Hôm nay / 7 ngày / 30 ngày")
    ok(pg.locator("svg.schart").count() == 2 and pg.locator("svg.schart rect.b1").count() >= 14, "biểu đồ thẻ ôn + tỉ lệ nhớ")   # ≥ 14 ngày có ôn (thứ Hai thì đúng 14)
    ok(pg.locator(".bd.on").count() >= 5 and pg.locator(".bd:not(.on) .qbar").count() >= 4 and pg.locator("details.brest .bd").count() >= 10, "huy hiệu: đã đạt + đang tiến tới")
    ok(not cons, "không lỗi JS " + "; ".join(cons[:3]))
    # ---------- trang tổng ----------
    hp = ctx.new_page(); hc = []; hp.on("pageerror", lambda e: hc.append(str(e)))
    hp.goto(HUB); hp.wait_for_timeout(600)
    ht = hp.inner_text(".stkc")
    ok(("%d ngày liên tiếp" % (14 + t - mon)) in ht and "✓ Hôm nay đã tính" in ht and hp.locator(".stkc .wk span").count() == 7, "trang tổng: thẻ streak + 7 ngày trong tuần (%s)" % ht.replace("\n", " | ")[:120])
    ok("Tuần này:" in ht and hp.get_attribute(".stkc", "href").endswith("#/thongke"), "tóm tắt tuần + link sang Thống kê")
    ok(not hc, "trang tổng không lỗi JS " + "; ".join(hc[:3]))
    # điện thoại + tối
    m = b.new_context(viewport={"width": 390, "height": 844}, color_scheme="dark"); mp = m.new_page(); mc = []; mp.on("pageerror", lambda e: mc.append(str(e)))
    mp.goto(BASE); mp.evaluate(SEED, [-4]); mp.evaluate("localStorage.setItem('stv:dark','true'); localStorage.setItem('hub:dark','true')")
    mp.goto(BASE + "#/thongke"); mp.reload(); mp.wait_for_timeout(600); mp.screenshot(path="/tmp/stat_m.png", full_page=True)
    mp.goto(HUB); mp.wait_for_timeout(600); mp.screenshot(path="/tmp/stat_hub_m.png")
    ok(not mc, "điện thoại không lỗi JS " + "; ".join(mc[:3]))
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
