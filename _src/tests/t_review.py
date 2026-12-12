"""Test giao diện ôn tập mới của Sổ từ vựng (06/12/2026): đầu lượt 3 nhóm, mặt sau chia khối, nút chấm, ↶ hoàn tác, điện thoại.
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_review.py"""
import json, re, sys
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
def ds(route):
    h = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "content-type": "application/json"}
    if route.request.method == "OPTIONS": return route.fulfill(status=204, headers=h)
    if route.request.url.endswith("/models"): return route.fulfill(status=200, headers=h, body=json.dumps({"data": [{"id": "deepseek-flash"}]}))
    txt = json.loads(route.request.post_data)["messages"][-1]["content"]
    rows = re.findall(r"^\d+\. (.+?) — (.*)$", txt, re.M)
    items = [{"word": w, "d": [{"gw": "", "def": "card definition %d of %s" % (j + 1, w), "lv": "B1"} for j in range(len(re.findall(r"(?:^|\s)\d+\) ", " " + r)))]} for w, r in rows]
    route.fulfill(status=200, headers=h, body=json.dumps({"choices": [{"message": {"content": json.dumps({"items": items})}}]}))
SETUP = """() => { const w = KEY['unwind'] || WORDS.find(w => w.s.length >= 2 && !w.mine && w.s[0][1]);
  AUTO[w.k] = {w: w.w, at: 1, auto: 1, emoji: '🛋️', ai: {examples: [{en: 'After work I like to unwinding with a good book.', vi: 'Sau giờ làm tôi thích thư giãn.'}], mnemonic: 'un + wind', senses: []}}; w.x = AUTO[w.k];
  EN[w.k] = {h: enSig(w), d: w.s.map((x, i) => ['G' + i, 'definition number ' + i, 'B2']), at: 1};
  SRS[w.k] = {r: 3, i: 6, e: 2.4, l: 1, d: 0, n: 5}; saveSRS(); return w.k; }"""
with sync_playwright() as p:
    b = p.chromium.launch()
    for vp, name in [((1280, 900), "máy tính"), ((390, 844), "điện thoại")]:
        mob = vp[0] < 500
        ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]}, has_touch=mob, is_mobile=mob)
        ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body="")); ctx.route("https://api.deepseek.com/**", ds)
        pg = ctx.new_page(); pe = []; pg.on("pageerror", lambda e: pe.append(str(e)))
        pg.goto(BASE); pg.wait_for_timeout(600)
        k = pg.evaluate(SETUP); clear = pg.evaluate("clearSes()")
        pg.goto(BASE + "#/srs"); pg.wait_for_timeout(500)
        pg.evaluate("k => { SES.q.splice(SES.pos, 0, {w: KEY[k], nw: 0, dir: 'vi'}); drawCard(); }", k); pg.wait_for_timeout(200)
        tot = pg.evaluate("SES.q.length - SES.pos")
        n = [int(x) for x in re.findall(r"(\d+)", " ".join(pg.locator(".sc b").all_inner_texts()))]
        ok(sum(n) == tot and pg.locator(".sc.cur").count() == 1 and "ln" in pg.get_attribute(".sc.cur", "class"), name + ": đầu lượt 3 nhóm (mới / đang học / ôn lại) cộng đúng %d thẻ, đánh dấu nhóm thẻ hiện tại" % tot)
        ok("đang học" in pg.inner_text(".fc .tag").lower(), name + ": nhãn thẻ khớp nhóm (Đang học)")
        pg.click("[data-act=flip]"); pg.wait_for_timeout(400)
        ns = pg.evaluate("k => KEY[k].s.length", k)
        ok(pg.locator("#ansm .as").count() == ns and pg.locator("#ansm .as .en").count() == ns, name + ": mặt sau: %d nghĩa đánh số, mỗi nghĩa có dòng Anh – Anh" % ns)
        ok(pg.locator(".ans .ipa").count() == 1, name + ": IPA chỉ hiện một lần")
        ok(pg.inner_text(".exs .hl").lower().startswith("unwind") or pg.locator(".exs .hl").count() == 1, name + ": tô đậm từ trong câu ví dụ (cả dạng chia): " + pg.inner_text(".exs .hl"))
        ok("thư giãn" in pg.inner_text(".exv").lower() and pg.locator(".memo .emo").count() == 1 and "un + wind" in pg.inner_text(".memo"), name + ": khối ví dụ có dịch, khối mẹo nhớ có hình / emoji")
        ok(pg.locator("#rates .rate button").count() == 4 and "7 ngày" in pg.inner_text("#rates .r2"), name + ": 4 nút chấm có số ngày gặp lại")
        ok(pg.locator("#ans .aibadge").count() >= 2 and "chưa kiểm" not in pg.inner_text("#ans"), name + ": phần do AI viết gắn nhãn AI (%d nhãn), không còn cảnh báo" % pg.locator("#ans .aibadge").count())
        ok(pg.locator(".ameta .abtn[data-fx=open]").count() + pg.locator(".ameta .abtn").count() >= 1 and pg.locator(".ameta .abtn.pr[data-peekw]").is_visible(), name + ": dòng cuối có nút “Chi tiết từ” dạng nút bấm")
        if mob:
            ok(pg.evaluate("getComputedStyle(document.querySelector('#rates .rate')).position") == "fixed", "điện thoại: nút chấm ghim đáy màn hình")
            tops = pg.evaluate("[...document.querySelectorAll('#rates .rate button')].map(b => Math.round(b.getBoundingClientRect().top))")
            ok(len(set(tops)) == 1, "điện thoại: 4 nút một hàng")
            ok(not pg.locator("#hubBack").is_visible() and not pg.locator(".top .nav").is_visible(), "điện thoại: ẩn nút 🏠 (hết đè nút Nhớ) và thanh menu khi đang ôn")
            ok(pg.locator(".srs .sexit").is_visible() and not pg.locator(".khint").is_visible(), "điện thoại: có ✕ thoát, ẩn dòng phím tắt")
            pg.screenshot(path="/tmp/rv_m.png")
        else:
            pg.screenshot(path="/tmp/rv_d.png")
        before = pg.evaluate("k => JSON.stringify(SRS[k])", k); log0 = pg.evaluate("(() => { const e = LOG[today()]; return e ? Object.values(e).reduce((a, x) => a + x.r, 0) : 0; })()")
        pg.click("#rates .r3"); pg.wait_for_timeout(300)
        ok(pg.evaluate("k => SRS[k].i", k) > 6 and "unwind" in pg.inner_text("#sundo").lower() and "Nhớ" in pg.inner_text("#sundo"), name + ": chấm Nhớ → hiện nút ↶ Hoàn tác (từ → Nhớ)")
        ok("1 Nhớ" in pg.inner_text(".sst"), name + ": dòng thống kê đã chấm")
        if mob: pg.click("[data-act=undo]")
        else: pg.keyboard.press("z")
        pg.wait_for_timeout(300)
        log1 = pg.evaluate("(() => { const e = LOG[today()]; return e ? Object.values(e).reduce((a, x) => a + x.r, 0) : 0; })()")
        ok(pg.evaluate("k => JSON.stringify(SRS[k])", k) == before and pg.evaluate("SES.q[SES.pos].w.k") == k and not pg.evaluate("SES.flipped") and log1 == log0, name + ": ↶ hoàn tác → thẻ trở lại, tiến độ SRS và thống kê như trước")
        ok(pg.locator("#sundo .undo").count() == 0, name + ": hoàn tác xong thì ẩn nút")
        # chưa có định nghĩa Anh – Anh + có key → lật thẻ là AI viết
        pg.evaluate("localStorage.setItem('aikey:provider','deepseek'); localStorage.setItem('aikey:deepseek','sk-T'); localStorage.setItem('aikey:dsmodels','[\"deepseek-flash\"]')")
        k2 = pg.evaluate("WORDS.find(w => !enFresh(w) && !w.mine && w.s.length === 1 && !SRS[w.k]).k")
        pg.evaluate("k => { SES.q.splice(SES.pos, 0, {w: KEY[k], nw: 1, dir: 'en'}); drawCard(); }", k2); pg.keyboard.press("Space") if not mob else pg.click("[data-act=flip]"); pg.wait_for_timeout(1500)
        ok("card definition 1" in pg.inner_text("#ansm"), name + ": lật thẻ chưa có định nghĩa → AI viết và hiện ngay dưới nghĩa")
        # 10/12/2026: nút chấm dính đáy màn hình — mặt sau dài vẫn thấy nút, không phải cuộn; nút “Hiện đáp án” cùng chỗ
        pg.evaluate("document.querySelector('#ans').insertAdjacentHTML('beforeend', '<div style=\"height:1400px\"></div>')"); pg.evaluate("scrollTo(0, 0)"); pg.wait_for_timeout(150)
        bb = pg.evaluate("(() => { const r = document.querySelector('#rates .rate').getBoundingClientRect(); return [r.top, r.bottom, innerHeight]; })()")
        ok(bb[1] <= bb[2] + 1 and bb[0] > 0, name + ": mặt sau dài → 4 nút chấm vẫn nằm trong màn hình (đáy %d / %d)" % (bb[1], bb[2]))
        pg.evaluate("scrollTo(0, document.documentElement.scrollHeight)"); pg.wait_for_timeout(100); pg.keyboard.press("3"); pg.wait_for_timeout(300)
        fb = pg.evaluate("(() => { const f = document.querySelector('#rates .flipb'), r = f && f.getBoundingClientRect(), c = document.querySelector('.fc').getBoundingClientRect(); return [!!f, r ? r.bottom <= innerHeight + 1 : false, c.top >= 0 && c.top < innerHeight]; })()")
        ok(fb == [True, True, True], name + ": thẻ sau: nút “Hiện đáp án” ở thanh đáy, đầu thẻ mới hiện trong màn hình " + str(fb))
        # 10/12/2026: chạm vào mặt trước thẻ để lật; chạm nút nghe không lật
        pg.evaluate("localStorage.removeItem('ses:stv')"); pg.goto(BASE + "#/"); pg.goto(BASE + "#/srs"); pg.wait_for_timeout(400)
        pg.evaluate("k => { SES.q.splice(SES.pos, 0, {w: KEY[k], nw: 0, dir: 'en'}); drawCard(); }", k); pg.wait_for_timeout(150)
        ok(pg.locator(".fc.tap").count() == 1, name + ": mặt trước thẻ bấm được (.tap)")
        pg.click(".fc .fside .say"); pg.wait_for_timeout(150)
        ok(not pg.evaluate("SES.flipped"), name + ": chạm nút nghe trên thẻ → không lật")
        pg.click(".fc", position={"x": 60, "y": 150}); pg.wait_for_timeout(300)
        ok(pg.evaluate("SES.flipped") and pg.locator("#ansm").count() == 1 and pg.locator(".fc.tap").count() == 0 and pg.locator("#rates .r3").count() == 1, name + ": chạm vào thẻ → lật, hiện đáp án + 4 nút chấm")
        pg.click(".fc", position={"x": 60, "y": 60}); pg.wait_for_timeout(200)
        ok(pg.evaluate("SES.flipped") and pg.locator("#rates .r3").count() == 1, name + ": chạm lần nữa vào mặt sau không làm gì (không chấm nhầm)")
        # 12/12/2026: khung xem nhanh “Chi tiết từ” trong lượt ôn
        if pg.evaluate("SES.flipped") and pg.locator("#ans [data-peekw]").count():
            pg.click("#ans [data-peekw]"); pg.wait_for_timeout(400)
            ov = pg.evaluate("(() => { const p = document.querySelector('#peek .peek-sc'); return [p.scrollWidth, p.clientWidth]; })()")
            ok(pg.evaluate("(() => { const p = document.querySelector('#peek .peek-in'), cs = getComputedStyle(p); return cs.overflow === 'hidden' && parseFloat(cs.borderTopRightRadius) > 0 && document.querySelector('#peek .peek-sc').scrollHeight > document.querySelector('#peek .peek-sc').clientHeight; })()"), name + ": xem nhanh: khung ngoài bo góc + cắt, cuộn ở lớp trong")
            ok(ov[0] <= ov[1] + 1, name + ": xem nhanh: Word form / cột phải không tràn ngang (%d / %d)" % tuple(ov))
            kk = pg.evaluate("document.querySelector('#peek .peek-word').dataset.k")
            pg.evaluate("k => { EN[k] = {h: 'old', d: KEY[k].s.map(() => ['G', 'stale def', 'B1']), at: 1}; }", kk)
            ok(not pg.locator("#peek [data-en=redo]").is_visible() if pg.locator("#peek [data-en=redo]").count() else True, name + ": xem nhanh: ẩn nút ↻ Viết lại (chỉ có ở trang từ)")
            if True:
                pg.evaluate("k => enOne(KEY[k], true)", kk); pg.wait_for_timeout(1500)
                ft = pg.inner_text("#peek #enfoot")
                ok("Đang viết" not in ft and "card definition" in pg.inner_text("#peek .card.wp"), name + ": xem nhanh: ↻ Viết lại xong thì vẽ lại, không quay mãi (" + ft.strip()[:40] + ")")
            pg.evaluate("k => { const a = document.createElement('a'); a.href = '#/add/' + encodeURIComponent(k) + '/edit'; a.textContent = 'x'; document.querySelector('#peek .peek-sc').appendChild(a); a.click(); }", kk); pg.wait_for_timeout(500)
            ok(pg.locator("#peek").count() == 0, name + ": xem nhanh: bấm link sang trang khác (Sửa / kiểm tra phần AI) → đóng khung")
            pg.goto(BASE + "#/srs"); pg.wait_for_timeout(400)
        if not mob:
            ks = pg.evaluate("() => { const ws = WORDS.filter(w => w.s.length >= 3 && !w.mine).slice(0, 3); ws.forEach(w => { SRS[w.k] = {r: 3, i: 6, e: 2.4, l: 1, d: 0, n: 5}; }); return ws.map(w => w.k); }")
            if SES_ok := pg.evaluate("!!SES"):
                pg.evaluate("ks => { if (SES.flipped) { SES.flipped = false; } ks.slice().reverse().forEach(k => SES.q.splice(SES.pos, 0, {w: KEY[k], nw: 0, dir: 'en'})); drawCard(); }", ks); pg.wait_for_timeout(200)
                pg.keyboard.press("Space"); pg.wait_for_timeout(300); pg.mouse.wheel(0, 3000); pg.wait_for_timeout(300); pg.click("#rates .r3"); pg.wait_for_timeout(300)
                pg.keyboard.press("Space"); pg.wait_for_timeout(400)
                top = pg.evaluate("document.querySelector('.fc').getBoundingClientRect().top")
                ok(pg.evaluate("SES.flipped") and top >= 0, name + ": cuộn xuống, chấm bằng chuột rồi lật thẻ sau bằng Space → trang không nhảy về chỗ cũ (đầu thẻ ở %d px)" % top)
        ok(not pe, name + ": không lỗi JS " + "; ".join(pe[:2]))
        ctx.close()
    # chế độ tối
    ctx = b.new_context(viewport={"width": 390, "height": 844}); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    pg = ctx.new_page(); pg.goto(BASE); pg.wait_for_timeout(500); k = pg.evaluate(SETUP); pg.evaluate("setTheme(true); clearSes()")
    pg.goto(BASE + "#/srs"); pg.wait_for_timeout(400); pg.evaluate("k => { SES.q.splice(SES.pos, 0, {w: KEY[k], nw: 0, dir: 'en'}); drawCard(); flip(); }", k); pg.wait_for_timeout(400)
    pg.screenshot(path="/tmp/rv_dark.png")
    b.close()
print("\n%d lỗi" % len(errs)); sys.exit(1 if errs else 0)
