"""Test 12/12/2026: số thẻ đến hạn ở trang tổng khớp với Sổ từ vựng — thẻ bậc giờ (Khó 6 tiếng / Nhớ 12 tiếng, có mốc t) chỉ đến hạn khi tới giờ.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_hub_due.py"""
import json, sys, time
from playwright.sync_api import sync_playwright
ROOT = "http://localhost:8765/goc_tu_hoc/"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1200, "height": 900})
    pg.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    pg.goto(ROOT + "tu_vung/so_tu_vung.html"); pg.wait_for_timeout(600)
    ks = pg.evaluate("WORDS.slice(0, 3).map(w => w.k)")
    pg.evaluate("""ks => { const t = today(), now = Date.now();
      SRS = {}; SRS[ks[0]] = {r: 0, i: 0, e: 2.5, l: 0, d: t, h: 6, t: now + 3 * 3600000, n: 1};   // Khó 6 tiếng: còn 3 giờ
      SRS[ks[1]] = {r: 2, i: 3, e: 2.5, l: 0, d: t, n: 2};                                          // đến hạn hôm nay
      SRS[ks[2]] = {r: 0, i: 0, e: 2.5, l: 0, d: t, h: 6, t: now - 60000, n: 1};                    // bậc giờ đã tới giờ
      saveSRS(); }""", ks)
    pg.goto(ROOT + "tu_vung/so_tu_vung.html#/"); pg.wait_for_timeout(600)
    sov = pg.evaluate("WORDS.filter(isDue).length")
    pg.goto(ROOT + "index.html"); pg.wait_for_timeout(800)
    hub = pg.evaluate("dueOf('stv:srs', 4).n")
    ok(sov == 2 and hub == 2, "trang tổng và Sổ cùng đếm 2 thẻ đến hạn (Sổ %d, trang tổng %d; thẻ bậc giờ chưa tới giờ không tính)" % (sov, hub))
    ok("Ôn 2 thẻ" in pg.inner_text("body"), "nút trên thẻ Sổ từ vựng ở trang tổng ghi “Ôn 2 thẻ”")
    b.close()
print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT"); sys.exit(1 if errs else 0)
