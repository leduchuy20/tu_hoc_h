"""Test đổi nơi lưu qua lại (09/12/2026 khuya — người dùng: đăng nhập Supabase rồi đổi về Firebase thì bị đăng xuất, Firebase kéo lại toàn bộ
→ hết lượt đọc trong ngày). Mỗi nơi lưu một ngăn riêng trên máy (cloud:@<tên>): đổi qua lại không đăng xuất, không quên mốc kéo,
mục mới trong hàng chờ khi ở nơi này vẫn tới được nơi kia; tab khác tự tải lại theo nơi lưu mới.
Firebase giả fsmock.py + Supabase cục bộ sbmock.py (môi trường như t_supa.py)."""
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE); sys.path.insert(0, os.path.join(HERE, "..", "..", "tests"))
from sbmock import SB, KEY
from fsmock import FB
from playwright.sync_api import sync_playwright

ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html"
errs = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c:
        errs.append(m)


sb, fb = SB(), FB()
SBCFG, FBCFG = json.dumps({"url": sb.url, "key": KEY}), json.dumps({"apiKey": "test", "projectId": "gth-test"})
fb.users["huy@test.vn"] = ("mk-firebase", "uid1")
did = lambda k: re.sub(r"[^A-Za-z0-9_.-]", lambda m: "~%04x" % ord(m.group(0)), k)
def fput(coll, k, fields):
    n = "%s/users/uid1/%s/%s" % (fb.base, coll, did(k)); t = fb.ts()
    f = {x: ({"integerValue": str(v)} if isinstance(v, int) else {"stringValue": v}) for x, v in fields.items()}
    if coll != "kv":
        f["s"] = {"timestampValue": t}
    fb.docs[n] = {"name": n, "fields": f, "updateTime": t}
fput("kv", "wf:quiz", {"v": json.dumps({"0": 80}), "h": "x", "n": 1})
for i in range(60):
    fput("stvr", "rel%02d" % i, {"v": json.dumps({"syn": [], "ant": [], "col": [], "fam": [], "idi": [], "at": 1, "m": "fb"})})

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1200, "height": 900})
    sb.setup(ctx); fb.setup(ctx)
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0 && !localStorage.getItem('__init')) { localStorage.setItem('__init', '1'); localStorage.setItem('cloud:sbcfg', %s); localStorage.setItem('cloud:cfg', %s); localStorage.setItem('cloud:provider', 'supabase'); }" % (json.dumps(SBCFG), json.dumps(FBCFG)))
    pg = ctx.new_page(); pg.errs = []; pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    L = lambda k: pg.evaluate("k => localStorage.getItem(k)", k)

    # 1) Supabase: tạo tài khoản
    pg.goto(HUB); pg.wait_for_timeout(400)
    pg.click("[data-cl=signup]"); pg.fill("#glEmail", "huy@test.vn"); pg.fill("#glPw", "mk-supabase"); pg.fill("#glPw2", "mk-supabase"); pg.click("#gthLogin .gl-go")
    pg.wait_for_timeout(2500)
    uid = sb.users["huy@test.vn"]["id"]
    ok(pg.evaluate("GTHCloud.store()") == "supabase" and pg.evaluate("GTHCloud.auth() && GTHCloud.auth().uid") == uid and json.loads(L("cloud:auth")).get("p") == "supabase", "đăng nhập Supabase, phiên ghi p = supabase")

    # 2) đổi sang Firebase: phiên Supabase được cất, Firebase chưa đăng nhập
    pg.evaluate("GTHCloud.useStore('firebase')"); pg.wait_for_timeout(1500)
    box = json.loads(L("cloud:@supabase") or "{}")
    ok(pg.evaluate("GTHCloud.store()") == "firebase" and not pg.evaluate("GTHCloud.auth()") and json.loads(box.get("cloud:auth", "{}")).get("uid") == uid and "cloud:meta" in box, "đổi sang Firebase: phiên + băm đồng bộ của Supabase cất vào cloud:@supabase, Firebase chưa đăng nhập")
    pg.evaluate("GTHCloud.login('in')"); pg.wait_for_timeout(200)
    pg.fill("#glEmail", "huy@test.vn"); pg.fill("#glPw", "mk-firebase"); pg.click("#gthLogin .gl-go"); pg.wait_for_timeout(2500)
    ok(pg.evaluate("GTHCloud.auth() && GTHCloud.auth().uid") == "uid1" and json.loads(L("wf:quiz") or "{}").get("0") == 80, "đăng nhập Firebase, kéo được tiến độ Firebase")
    # Sổ từ vựng lần đầu với Firebase: kéo 60 Từ liên quan
    pg.goto(STV); pg.wait_for_timeout(5000)
    ok(pg.evaluate("Object.keys(REL).filter(k => /^rel/.test(k)).length") == 60 and L("cloud:pull2:stvr"), "Sổ (Firebase) kéo đủ 60 Từ liên quan, có mốc kéo")
    # thêm phần AI khi đang ở Firebase → hàng chờ của ngăn Supabase cũng có
    pg.evaluate("async () => { AUTO.zz = {w: 'zz', at: Date.now(), auto: 1, ai: {x: 1}}; await IDB.xput('zz', AUTO.zz); markX('zz'); }"); pg.wait_for_timeout(300)
    box = json.loads(L("cloud:@supabase") or "{}")
    ok("zz" in (box.get("dirty", {}).get("cloud:xdirty") or []), "thêm phần AI khi đang ở Firebase → cũng vào hàng chờ trong ngăn Supabase")
    pg.evaluate("GTHCloud.save()"); pg.wait_for_timeout(2500)

    # 3) đổi lại Supabase: vẫn đăng nhập, gửi 'zz' lên
    pg.evaluate("GTHCloud.useStore('supabase')"); pg.wait_for_timeout(5000)
    ok(pg.evaluate("GTHCloud.store()") == "supabase" and pg.evaluate("GTHCloud.auth() && GTHCloud.auth().uid") == uid and not pg.evaluate("document.getElementById('gthLogin') && document.getElementById('gthLogin').offsetParent"), "đổi lại Supabase: vẫn đăng nhập, không hỏi mật khẩu")
    ok("zz" in sb.docs(uid, "stvx"), "phần AI thêm lúc ở Firebase đã lên Supabase")
    fbox = json.loads(L("cloud:@firebase") or "{}")
    ok(json.loads(fbox.get("cloud:auth", "{}")).get("uid") == "uid1" and "cloud:pull2:stvr" in fbox, "phiên + mốc kéo Firebase cất vào cloud:@firebase")

    # 4) đổi sang Firebase lần nữa: không đăng nhập lại, KHÔNG kéo lại toàn bộ
    n0 = len(fb.calls)
    pg.evaluate("GTHCloud.useStore('firebase')"); pg.wait_for_timeout(5000)
    calls = fb.calls[n0:]
    ok(pg.evaluate("GTHCloud.auth() && GTHCloud.auth().uid") == "uid1", "về Firebase: vẫn đăng nhập")
    ok(len(calls) <= 15, "về Firebase không kéo lại toàn bộ: %d lượt gọi Firestore (lần đầu kéo 60 Từ liên quan + mọi thứ)" % len(calls))
    ok(pg.evaluate("Object.keys(REL).filter(k => /^rel/.test(k)).length") == 60, "dữ liệu trên máy giữ nguyên")

    # 5) tab khác đang mở → tự tải lại theo nơi lưu mới
    p2 = ctx.new_page(); p2.errs = []; p2.on("pageerror", lambda e: p2.errs.append(str(e)))
    p2.goto(HUB); p2.wait_for_timeout(1500)
    ok(p2.evaluate("GTHCloud.store()") == "firebase", "tab thứ hai mở trang tổng (Firebase)")
    pg.evaluate("GTHCloud.useStore('supabase')"); pg.wait_for_timeout(3500)
    ok(p2.evaluate("GTHCloud.store()") == "supabase" and p2.evaluate("GTHCloud.auth() && GTHCloud.auth().uid") == uid, "tab thứ hai tự tải lại sang Supabase, vẫn đăng nhập")

    # 6) đăng xuất chỉ đăng xuất nơi đang dùng
    p2.evaluate("document.getElementById('cloudBox') && document.getElementById('cloudBox').closest('details') && (document.getElementById('cloudBox').closest('details').open = true)"); p2.wait_for_timeout(300)
    p2.click("[data-cl=out]"); p2.wait_for_timeout(500)
    ok(not p2.evaluate("GTHCloud.auth()") and json.loads(json.loads(p2.evaluate("localStorage.getItem('cloud:@firebase')") or "{}").get("cloud:auth", "{}")).get("uid") == "uid1", "đăng xuất Supabase, phiên Firebase trong ngăn vẫn còn")
    for g, n in ((pg, "1"), (p2, "2")):
        ok(not g.errs, "tab %s không lỗi JS (%s)" % (n, g.errs[:2]))
    b.close()

print("\n%d lỗi" % len(errs))
sys.exit(1 if errs else 0)
