"""Test Sổ từ vựng · ôn tập: số thẻ mỗi lượt, ưu tiên cũ / mới, giữ lượt ôn khi rời trang, xem nhanh gốc từ, Lịch ôn.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_srs.py"""
import sys, json
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1200, "height": 900})
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    pg = ctx.new_page(); cons = []; pg.on("pageerror", lambda e: cons.append(str(e)))
    pg.goto(BASE); pg.wait_for_timeout(300)
    t = pg.inner_text("#app")
    ok("từ chưa học" in t and "từ mới còn lại hôm nay" not in t and "Ôn một lượt (20 thẻ)" in t, "trang chủ: không còn giới hạn từ mới / ngày, lượt 20 thẻ")
    ok(pg.locator("[data-pref=perSes]").count() == 1 and pg.locator("[data-pref=first]").count() == 1, "cài đặt: số thẻ mỗi lượt + ưu tiên cũ / mới")
    pg.select_option("[data-pref=perSes]", "10"); pg.wait_for_timeout(200)
    ok("Ôn một lượt (10 thẻ)" in pg.inner_text("#app"), "đổi số thẻ mỗi lượt = 10")
    # lượt 1: 10 thẻ mới
    pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
    ok(pg.evaluate("SES.q.length") == 10 and pg.evaluate("SES.q.every(c => c.nw)"), "lượt 10 thẻ mới")
    for _ in range(3): pg.keyboard.press("Space"); pg.keyboard.press("3"); pg.wait_for_timeout(80)
    k3 = pg.evaluate("SES.q[3].w.k")
    # bấm sang mục khác rồi quay lại → ôn tiếp
    pg.click(".nav a[data-r=mine]"); pg.wait_for_timeout(300); pg.click(".nav a[data-r=srs]"); pg.wait_for_timeout(300)
    ok(pg.evaluate("SES.pos") == 3 and pg.evaluate("SES.q[SES.pos].w.k") == k3 and "Đang ôn tiếp lượt dở" in pg.inner_text("#app"), "rời sang Từ của tôi rồi quay lại: ôn tiếp từ thẻ thứ 4")
    pg.reload(); pg.wait_for_timeout(400)
    ok(pg.evaluate("SES.pos") == 3, "tải lại trang vẫn ôn tiếp")
    pg.goto(BASE + "#/"); pg.wait_for_timeout(200)
    ok("Tiếp tục lượt ôn (còn 7 thẻ)" in pg.inner_text("#app"), "trang chủ: nút Tiếp tục lượt ôn")
    # gốc từ trong thẻ → xem nhanh, không rời lượt
    rk = pg.evaluate("WORDS.find(w => w.t.length && !SRS[w.k] && WORDS.filter(x => x.k.includes(w.k) || x.s.some(s => norm(s[2]).includes(w.k))).length === 1).k")
    pg.evaluate("k => sessionStorage.setItem('stvLib', JSON.stringify({q: k}))", rk)
    pg.goto(BASE + "#/srs/list"); pg.reload(); pg.wait_for_timeout(400)
    ok(pg.evaluate("SES.q[SES.pos].w.k") == rk, "lượt theo bộ lọc có từ có gốc: " + rk)
    pg.keyboard.press("Space"); pg.wait_for_timeout(200)
    pg.click("#ans a.rt"); pg.wait_for_timeout(300)
    ok(pg.locator("#peek").count() == 1 and pg.evaluate("location.hash") == "#/srs/list" and "Gốc từ" in pg.inner_text("#peek"), "bấm gốc từ → mở xem nhanh, vẫn ở trang ôn")
    pg.keyboard.press("3"); pg.wait_for_timeout(100)
    ok(pg.evaluate("SES.pos") == 0, "đang mở xem nhanh: phím tắt không chấm thẻ")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
    ok(pg.locator("#peek").count() == 0 and pg.evaluate("SES.flipped"), "Esc đóng xem nhanh, thẻ vẫn đang lật")
    pg.click("#ans [data-peekw]"); pg.wait_for_timeout(300)
    ok(pg.locator("#peek .wp").count() == 1 and pg.evaluate("location.hash") == "#/srs/list", "“chi tiết” → xem nhanh trang từ")
    pg.click("[data-peekclose] >> nth=0"); pg.keyboard.press("4"); pg.wait_for_timeout(200)
    # hết lượt chung → “Ôn tiếp lượt nữa”
    pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
    for _ in range(12):
        if pg.evaluate("SES.pos >= SES.q.length"): break
        pg.keyboard.press("Space"); pg.keyboard.press("3"); pg.wait_for_timeout(60)
    ok("Ôn tiếp lượt nữa" in pg.inner_text("#app"), "xong lượt → nút Ôn tiếp lượt nữa (không giới hạn từ mới)")
    learned = pg.evaluate("Object.keys(SRS).length")
    pg.click("[data-act=sesnew]"); pg.wait_for_timeout(300)
    ok(pg.evaluate("SES.pos") == 0 and pg.evaluate("SES.q.filter(c => c.nw).length") == 10, "lượt mới thêm 10 thẻ mới (đã học %d từ)" % learned)
    # ưu tiên ôn cũ / học mới
    pg.evaluate("() => { const t = today(); Object.keys(SRS).slice(0, 4).forEach(k => SRS[k].d = t); saveSRS(); }")
    pg.goto(BASE + "#/"); pg.select_option("[data-pref=first]", "old"); pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
    ok(pg.evaluate("SES.q.slice(0, 4).every(c => !c.nw)"), "Ôn từ cũ trước: 4 thẻ đầu là thẻ ôn")
    pg.goto(BASE + "#/"); pg.select_option("[data-pref=first]", "new"); pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
    ok(pg.evaluate("SES.q[0].nw") and pg.evaluate("SES.q.length") == 10, "Học từ mới trước: thẻ đầu là từ mới")
    pg.goto(BASE + "#/"); pg.select_option("[data-pref=first]", "mix"); pg.goto(BASE + "#/srs"); pg.wait_for_timeout(300)
    ok(pg.evaluate("!SES.q[0].nw && !SES.q[1].nw && SES.q[2].nw"), "Xen kẽ: 2 ôn : 1 mới")
    # Lịch ôn
    pg.goto(BASE + "#/lich"); pg.wait_for_timeout(300)
    t = pg.inner_text("#app")
    ok("từ đã học" in t and "Hôm nay" in t and pg.locator(".bars .bc").count() == 14, "Lịch ôn: số liệu, biểu đồ 14 ngày")
    ok(pg.locator(".lrow").count() >= learned and ("ngày mai" in t or "còn " in t), "Lịch ôn: danh sách từ + còn bao lâu (%d dòng)" % pg.locator(".lrow").count())
    ok(pg.locator(".nav a[data-r=lich].on").count() == 1, "tab 📅 Lịch ôn trên thanh trên")
    learned = pg.evaluate("Object.keys(SRS).length"); pg.evaluate("() => { LIB = Object.assign({}, LIBDEF); saveLib(); }")
    pg.goto(BASE + "#/mine"); pg.wait_for_timeout(300); pg.click("[data-lst=hoc]"); pg.wait_for_timeout(300)
    ok(str(learned) in pg.inner_text("#lcount") and "ôn sau" in pg.inner_text("#llist").lower(), "Từ của tôi: chip 📖 Đã học + nhãn ôn sau (ngày)")
    m = b.new_context(viewport={"width": 390, "height": 844}); mp = m.new_page(); mp.goto(BASE); mp.evaluate("s => localStorage.setItem('stv:srs', s)", pg.evaluate("localStorage.getItem('stv:srs')"))
    mp.goto(BASE + "#/lich"); mp.reload(); mp.wait_for_timeout(400); mp.screenshot(path="/tmp/lich_m.png")
    ok(mp.evaluate("document.documentElement.scrollWidth") <= 392, "Lịch ôn không tràn ngang trên điện thoại")
    ok(not cons, "không lỗi JS " + "; ".join(cons[:3]))
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
