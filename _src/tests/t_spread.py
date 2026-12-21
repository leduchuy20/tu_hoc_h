"""Test Sổ từ vựng · dàn đều ngày đến hạn (fuzz + load balancer, 21/12/2026) trên trang thật.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_spread.py
(Logic chi tiết + mô phỏng 120 ngày: node _src/tests/t_spread_sim.js)"""
import json
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
def rate_all(pg, n, key="3"):
    for _ in range(n):
        pg.keyboard.press("Space"); pg.wait_for_timeout(15); pg.keyboard.press(key); pg.wait_for_timeout(15)
with sync_playwright() as p:
    b = p.chromium.launch()
    for vw in [{"width": 1200, "height": 900}, {"width": 390, "height": 800}]:
        print("--- màn hình", vw["width"])
        ctx = b.new_context(viewport=vw)
        ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
        pg = ctx.new_page(); cons = []; pg.on("pageerror", lambda e: cons.append(str(e)))
        pg.goto(BASE); pg.wait_for_timeout(300)
        # 40 thẻ đến hạn hôm nay, khoảng 8 ngày, r = 2 → Nhớ = 20 ngày (gốc)
        ks = pg.evaluate("""() => { const t = today(), ks = WORDS.slice(0, 40).map(w => w.k);
          ks.forEach(k => SRS[k] = { r: 2, i: 8, e: 2.5, l: 0, n: 3, d: t }); saveSRS();
          PREF.perSes = 40; PREF.first = "old"; PREF.dir = "en"; PREF.skipSetup = true; PREF.auto = false; savePref(); clearSes(); return ks; }""")
        pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
        ok(pg.evaluate("SES.q.length") == 40 and not pg.evaluate("SES.q.some(c => c.nw)"), "lượt 40 thẻ đến hạn")
        pg.keyboard.press("Space"); pg.wait_for_timeout(100)
        lab = pg.locator("#rates .r3 small").inner_text()
        ok(lab == "20 ngày", "nút Nhớ vẫn hiện khoảng gốc “20 ngày” (%s)" % lab)
        pg.keyboard.press("3"); pg.wait_for_timeout(30)
        rate_all(pg, 39)
        res = pg.evaluate("ks => { const t = today(); const st = JSON.parse(localStorage.getItem('stv:srs')); return ks.map(k => [SRS[k].d - t, SRS[k].i, st[k].d - t, SRS[k].r, SRS[k].n, SRS[k].e]); }", ks)
        offs = [r[0] for r in res]; hist = {}
        for o in offs: hist[o] = hist.get(o, 0) + 1
        print("   40 thẻ Nhớ (gốc 20 ngày) →", dict(sorted(hist.items())))
        ok(all(17 <= o <= 23 for o in offs), "mọi thẻ trong khoảng 17–23 ngày")
        ok(len(hist) >= 5 and max(hist.values()) <= 12, "dàn ra ≥ 5 ngày, ngày đông nhất ≤ 12 (trước đây 40 thẻ cùng một ngày)")
        ok(all(r[0] == r[1] == r[2] for r in res), "i = khoảng đã lệch, d = hôm nay + i, đã lưu localStorage")
        ok(all(r[3] == 3 and r[4] == 4 and r[5] == 2.5 for r in res), "r, n, độ dễ cập nhật như cũ")
        ok(pg.evaluate("ks => ks.every(k => !ktCardBad(SRS[k]))", ks), "🩺 Kiểm tra sổ (B2) không coi thẻ đã dàn là sai luật")
        # hoàn tác trả đúng thẻ cũ
        pg.goto(BASE + "#/"); pg.wait_for_timeout(100)
        k2 = pg.evaluate("""() => { const t = today(), ks = WORDS.slice(40, 42).map(w => w.k);
          ks.forEach(k => SRS[k] = { r: 4, i: 30, e: 2.6, l: 1, n: 7, d: t }); saveSRS(); PREF.perSes = 2; savePref(); clearSes(); return ks; }""")
        pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
        rate_all(pg, 1, "4")
        before = pg.evaluate("k => SRS[k].d - today()", k2[0])
        pg.keyboard.press("z"); pg.wait_for_timeout(200)
        ok(pg.evaluate("k => JSON.stringify(SRS[k])", k2[0]) == json.dumps({"r": 4, "i": 30, "e": 2.6, "l": 1, "n": 7, "d": pg.evaluate("today()")}, separators=(",", ":")) and before > 30, "↶ Hoàn tác trả lại đúng thẻ cũ (đã hẹn +%d ngày)" % before)
        # ngày đã đông thì né: 300 thẻ có sẵn ở +20
        pg.goto(BASE + "#/"); pg.wait_for_timeout(100)
        k3 = pg.evaluate("""() => { const t = today(); WORDS.slice(100, 400).forEach(w => SRS[w.k] = { r: 5, i: 20, e: 2.5, l: 0, n: 6, d: t + 20 });
          const ks = WORDS.slice(500, 530).map(w => w.k); ks.forEach(k => SRS[k] = { r: 2, i: 8, e: 2.5, l: 0, n: 3, d: t });
          Object.keys(SRS).forEach(k => { if (!ks.includes(k) && SRS[k].d <= t) SRS[k].d = t + 60; }); saveSRS(); PREF.perSes = 30; savePref(); clearSes(); return ks; }""")
        pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
        ok(pg.evaluate("SES.q.length") == 30, "lượt 30 thẻ")
        rate_all(pg, 30)
        on20 = pg.evaluate("ks => ks.filter(k => SRS[k].d - today() === 20).length", k3)
        ok(on20 <= 2, "né ngày +20 đã có 300 thẻ (vào ngày đó: %d / 30)" % on20)
        # thẻ mới: bậc giờ không đổi
        pg.goto(BASE + "#/"); pg.wait_for_timeout(100)
        pg.evaluate("""() => { const t = today(); Object.keys(SRS).forEach(k => { if (SRS[k].d <= t) SRS[k].d = t + 60; }); saveSRS(); PREF.perSes = 1; savePref(); clearSes(); }""")
        pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
        kn = pg.evaluate("SES.q[0].w.k")
        ok(pg.evaluate("SES.q.length === 1 && SES.q[0].nw"), "lượt 1 thẻ mới")
        rate_all(pg, 1, "3")
        ok(pg.evaluate("k => SRS[k].h === 12 && SRS[k].i === 0 && SRS[k].t > Date.now()", kn), "thẻ mới bấm Nhớ vẫn là bậc 12 tiếng (không bị dàn)")
        pg.goto(BASE + "#/lich"); pg.wait_for_timeout(300)
        ok("Hôm nay" in pg.inner_text("#app"), "📅 Lịch ôn mở bình thường")
        ok(not cons, "không lỗi JS " + str(cons[:3]))
        ctx.close()
    b.close()
print("\n%s" % ("TẤT CẢ ĐẠT" if not errs else "%d LỖI" % len(errs)))
