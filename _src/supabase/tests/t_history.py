"""Test 🕘 Lịch sử tiến độ trên trang tổng (10/12/2026): trigger kv_history giữ bản cũ, xem danh sách theo khoá, khôi phục = THAY
(kể cả khi trên mây vừa có bản mới hơn từ máy khác), máy khác nhận bản đã khôi phục, ↶ Hoàn tác.
Môi trường giống t_supa.py (Postgres + PostgREST cục bộ có schema.sql mới, server tĩnh 8765)."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sbmock import SB, KEY
from playwright.sync_api import sync_playwright

HUB = "http://localhost:8765/goc_tu_hoc/index.html"
errs = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c:
        errs.append(m)


sb = SB()
SBCFG = json.dumps({"url": sb.url, "key": KEY})
card = lambda n: {"r": n, "i": 1, "e": 2.5, "l": 0, "d": 99999}
V1 = {"alpha": card(1)}
V2 = {"alpha": card(1), "beta": card(1)}
BAD = dict(V2, **{"bad%02d" % i: card(9) for i in range(50)})


def device(b, vp=(1200, 900)):
    ctx = b.new_context(viewport={"width": vp[0], "height": vp[1]})
    sb.setup(ctx); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0) localStorage.setItem('cloud:sbcfg', %s);" % json.dumps(SBCFG))
    pg = ctx.new_page(); pg.errs = []; pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    return ctx, pg


def login(pg, create):
    pg.goto(HUB); pg.wait_for_selector("#cloudBox [data-cl=login]")
    pg.click("[data-cl=signup]" if create else "[data-cl=login]"); pg.wait_for_selector("#glEmail")
    pg.fill("#glEmail", "ls@test.vn"); pg.fill("#glPw", "matkhau123")
    if create: pg.fill("#glPw2", "matkhau123")
    pg.click("#gthLogin .gl-go"); pg.wait_for_timeout(2500)


def setsrs(pg, v):
    pg.evaluate("v => localStorage.setItem('stv:srs', v)", json.dumps(v)); pg.evaluate("GTHCloud.save()"); pg.wait_for_timeout(1200)


def cloud(uid): return json.loads(sb.kv(uid)["stv:srs"]["v"])
def local(pg): return json.loads(pg.evaluate("localStorage.getItem('stv:srs')"))
def box(pg): return pg.inner_text("#cloudBox")


with sync_playwright() as p:
    b = p.chromium.launch()
    A, pa = device(b)
    pa.goto(HUB); pa.wait_for_timeout(300); pa.evaluate("v => localStorage.setItem('stv:srs', v)", json.dumps(V1))
    login(pa, True); uid = sb.uid("ls@test.vn")
    ok(cloud(uid) == V1, "máy A đồng bộ bản 1")
    setsrs(pa, V2); setsrs(pa, BAD)
    ok(len(cloud(uid)) == 52, "rồi một lần ghi “hỏng” (52 thẻ) lên mây")
    c = sb.db.cursor()
    c.execute("select day, v from public.kv_history where user_id = %s and k = 'stv:srs'", (uid,)); hr = c.fetchall()
    ok(len(hr) == 1 and json.loads(hr[0][1]) == V1, "trigger giữ MỘT bản cũ trong ngày = bản trước lần sửa đầu tiên (bản 1)")
    c.execute("insert into public.kv_history (user_id, k, day, v, rev, ver_at) values (%s, 'stv:srs', (now() at time zone 'Asia/Ho_Chi_Minh')::date - 3, %s, 1, now() - interval '4 days')", (uid, json.dumps({"zero": card(1)})))
    # máy B: đã đồng bộ bản “hỏng”
    B, pb = device(b, (390, 844)); login(pb, False)
    ok(len(local(pb)) == 52, "máy B đang có bản hỏng")

    # ---------- xem lịch sử ----------
    pa.goto(HUB); pa.wait_for_selector("#cloudBox #clHist")
    pa.click("#clHist > summary"); pa.wait_for_selector("#clHk", timeout=8000)
    ok(pa.locator("#clHk option").first.inner_text() == "Sổ từ vựng · thẻ ôn (SRS)" and pa.locator(".cl-hv").count() == 2, "mở 🕘 Lịch sử: chọn khoá theo tên dễ hiểu, 2 bản (hôm nay + 3 ngày trước)")
    ok("dùng tới ngày" in pa.inner_text(".cl-hv >> nth=0"), "mỗi bản ghi lúc lưu + dùng tới ngày nào")
    pa.click(".cl-hv >> nth=0 >> [data-cl=hpick]"); pa.wait_for_timeout(600)
    t = box(pa)
    ok("1 mục" in t and "hiện tại 52 mục" in t and pa.locator("[data-cl=hdo]").count() == 1, "chọn bản → hỏi lại: 1 mục (hiện tại 52 mục)")
    # trên mây vừa có bản mới hơn từ máy khác (máy A chưa kéo về) → khôi phục vẫn phải THAY, không gộp
    c.execute("update public.kv set v = %s where user_id = %s and k = 'stv:srs'", (json.dumps(dict(BAD, extra=card(9))), uid))
    pa.click("[data-cl=hdo]"); pa.wait_for_timeout(2000)
    ok(local(pa) == V1 and cloud(uid) == V1, "khôi phục: máy này và trên mây đều đúng bản 1 (không gộp với bản mới hơn trên mây)")
    ok("Đã khôi phục Sổ từ vựng · thẻ ôn (SRS)" in box(pa) and "Hoàn tác" in box(pa), "báo đã khôi phục + link ↶ Hoàn tác")
    pb.goto(HUB); pb.wait_for_selector("#cloudBox [data-cl=sync]"); pb.click("[data-cl=sync]"); pb.wait_for_timeout(2500)
    ok(local(pb) == V1, "máy B (chưa học thêm) đồng bộ → nhận bản đã khôi phục")
    # ↶ hoàn tác
    pa.click("[data-cl=hundo]"); pa.wait_for_timeout(2000)
    ok(len(local(pa)) == 52 and len(cloud(uid)) == 52 and "Đã hoàn tác" in box(pa), "↶ Hoàn tác: trả lại bản trước khi khôi phục (máy này + trên mây)")
    ok(pa.locator("[data-cl=hundo]").count() == 0, "hoàn tác xong thì ẩn link")
    pb.set_viewport_size({"width": 390, "height": 844}); pb.goto(HUB); pb.wait_for_selector("#cloudBox #clHist")
    pb.click("#clHist > summary"); pb.wait_for_selector("#clHk", timeout=8000); pb.click(".cl-hv >> nth=0 >> [data-cl=hpick]"); pb.wait_for_timeout(500)
    ok(pb.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "điện thoại: mục Lịch sử không tràn ngang")
    pb.locator("#clHist").screenshot(path="/tmp/hist_m.png")
    for g, n in ((pa, "A"), (pb, "B")):
        ok(not g.errs, "máy %s không lỗi JS (%s)" % (n, g.errs[:2]))
    b.close()

print("\n%d lỗi" % len(errs))
sys.exit(1 if errs else 0)
