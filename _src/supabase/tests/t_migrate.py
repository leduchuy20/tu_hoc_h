"""Test giai đoạn 6 (09/12/2026): nơi lưu mặc định (máy mới → Supabase, máy đang đăng nhập Firebase → giữ Firebase), dung lượng Supabase,
công cụ “⤵ Chép dữ liệu từ Firebase sang Supabase” (Firebase giả fsmock.py + Supabase cục bộ sbmock.py cùng lúc).
Môi trường giống t_supa.py; cần thêm _src/tests/fsmock.py."""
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

# ---------- dữ liệu cũ trên Firebase ----------
fb.users["huy@test.vn"] = ("mk-firebase", "uid1")
did = lambda k: re.sub(r"[^A-Za-z0-9_.-]", lambda m: "~%04x" % ord(m.group(0)), k)
def fput(coll, k, fields):
    n = "%s/users/uid1/%s/%s" % (fb.base, coll, did(k)); t = fb.ts()
    f = {x: ({"booleanValue": v} if isinstance(v, bool) else {"integerValue": str(v)} if isinstance(v, int) else {"stringValue": v}) for x, v in fields.items()}
    if coll not in ("kv", "inbox"):
        f["s"] = {"timestampValue": t}
    fb.docs[n] = {"name": n, "fields": f, "updateTime": t}
fput("kv", "stv:srs", {"v": json.dumps({"alpha": {"r": 3, "i": 7, "e": 2.5, "l": 0, "d": 99999}, "beta": {"r": 1, "i": 1, "e": 2.5, "l": 0, "d": 99999}}), "h": "x", "n": 1})
fput("kv", "wf:quiz", {"v": json.dumps({"0": 90}), "h": "x", "n": 1})
fput("kv", "aikey:deepseek", {"v": "sk-from-firebase", "h": "x", "n": 1})
fput("stvx", "w1", {"v": json.dumps({"w": "w1", "at": 5, "auto": 1, "ai": {}})})
fput("stvx", "w2", {"v": json.dumps({"w": "w2", "at": 5, "auto": 1, "ai": {"old": 1}})})
fput("stvx", "gone", {"del": True})
fput("stvr", "r1", {"v": json.dumps({"syn": [], "at": 10, "m": "fb"})})
fput("stve", "e1", {"v": json.dumps({"h": "x", "d": [], "at": 3})})
fput("stvi", "pic", {"v": "data:image/jpeg;base64,/9j/AAAA"})
fput("inbox", "ext-old", {"w": "kerfuffle", "act": "add", "ctx": "What a kerfuffle!", "url": "https://x.vn", "t": 1700000000000, "ai": json.dumps({"word": "kerfuffle", "lemma": "kerfuffle", "found": True, "senses": [{"pos": "n", "vi": "sự om sòm", "ipa": "", "en": "", "cefr": ""}]})})
fb_before = len(fb.docs)


def device(b, init):
    ctx = b.new_context(viewport={"width": 1200, "height": 900})
    sb.setup(ctx); fb.setup(ctx)
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0 && !sessionStorage.getItem('init')) { sessionStorage.setItem('init', '1'); %s }" % init)
    pg = ctx.new_page(); pg.errs = []
    pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    return ctx, pg


with sync_playwright() as p:
    b = p.chromium.launch()
    # ---------- nơi lưu mặc định ----------
    N, pn = device(b, "localStorage.setItem('cloud:sbcfg', %s); localStorage.setItem('cloud:cfg', %s);" % (json.dumps(SBCFG), json.dumps(FBCFG)))
    pn.goto(HUB); pn.wait_for_timeout(700)
    ok(pn.evaluate("GTHCloud.store()") == "supabase" and pn.evaluate("localStorage.getItem('cloud:provider')") is None, "máy mới (chưa đăng nhập, chưa chọn) → mặc định Supabase")
    L, pl = device(b, "localStorage.setItem('cloud:sbcfg', %s); localStorage.setItem('cloud:cfg', %s); localStorage.setItem('cloud:auth', JSON.stringify({uid: 'uid1', email: 'huy@test.vn', tok: 'tok:uid1:1', ref: 'ref:uid1', exp: Date.now() + 3e6}));" % (json.dumps(SBCFG), json.dumps(FBCFG)))
    pl.goto(HUB); pl.wait_for_timeout(1200)
    ok(pl.evaluate("GTHCloud.store()") == "firebase" and pl.evaluate("localStorage.getItem('cloud:provider')") == "firebase" and pl.evaluate("!!GTHCloud.auth()"), "máy đang đăng nhập Firebase từ trước → giữ Firebase (ghi rõ cloud:provider), vẫn đăng nhập")

    # ---------- máy A: dùng Supabase, có tiến độ riêng ----------
    A, pa = device(b, "localStorage.setItem('cloud:sbcfg', %s); localStorage.setItem('cloud:cfg', %s); localStorage.setItem('cloud:provider', 'supabase');" % (json.dumps(SBCFG), json.dumps(FBCFG)))
    pa.goto(HUB); pa.wait_for_timeout(300)
    pa.evaluate("localStorage.setItem('stv:srs', JSON.stringify({beta: {r: 5, i: 20, e: 2.6, l: 0, d: 99999}, gamma: {r: 1, i: 1, e: 2.5, l: 0, d: 99999}}))")
    pa.click("[data-cl=signup]"); pa.fill("#glEmail", "huy@test.vn"); pa.fill("#glPw", "mk-supabase"); pa.fill("#glPw2", "mk-supabase"); pa.click("#gthLogin .gl-go")
    pa.wait_for_timeout(2500)
    uid = sb.users["huy@test.vn"]["id"]
    ok("stv:srs" in sb.kv(uid), "máy A tạo tài khoản Supabase, tiến độ lên Supabase")
    cur = sb.db.cursor()
    cur.execute("insert into public.docs (user_id, coll, id, v) values (%s, 'stvx', 'w2', %s), (%s, 'stvr', 'r1', %s)",
                (uid, json.dumps({"w": "w2", "at": 9, "auto": 1, "ai": {"new": 1}}), uid, json.dumps({"syn": [], "at": 1, "m": "sb"})))
    pa.reload(); pa.wait_for_timeout(2500)
    t = pa.inner_text("#cloudBox")
    ok("Dung lượng database" in t and "/ 500 MB" in t, "thẻ ☁️ hiện dung lượng Supabase (%s)" % re.sub(r"\s+", " ", t[t.find("Dung lượng"):][:80]))
    ok("Chép dữ liệu từ Firebase" in t, "có link “Chép dữ liệu từ Firebase sang Supabase”")
    pa.click("[data-cl=step][data-s=mig]"); pa.wait_for_timeout(200)
    ok(pa.input_value("#clMgEm") == "huy@test.vn" and pa.locator("#clMgCode").count() == 1 and "15–20 nghìn lượt đọc" in pa.inner_text("#cloudBox"), "form chép: điền sẵn email, có ô mã 2 bước, báo trước số lượt đọc")
    pa.fill("#clMgPw", "sai"); pa.click("[data-cl=mig]"); pa.wait_for_timeout(800)
    ok("Sai email hoặc mật khẩu" in pa.inner_text("#cloudBox") and pa.evaluate("GTHCloud.auth().uid") == uid and pa.evaluate("GTHCloud.store()") == "supabase", "sai mật khẩu Firebase → báo lỗi, phiên Supabase giữ nguyên")
    fb_before = len(fb.docs)   # (máy L đang mở trang và đồng bộ với Firebase → đếm ngay trước khi chép)
    pa.fill("#clMgPw", "mk-firebase"); pa.click("[data-cl=mig]")
    try:
        pa.wait_for_function("() => /Đã chép xong/.test(document.getElementById('cloudBox').innerText)", timeout=30000)
    except Exception:
        pass
    t = pa.inner_text("#cloudBox")
    ok("Đã chép xong" in t, "chép xong (%s)" % re.sub(r"\s+", " ", t[t.find("Đã chép") if "Đã chép" in t else 0:][:220]))
    ok(pa.evaluate("GTHCloud.auth().uid") == uid and pa.evaluate("localStorage.getItem('cloud:auth')").find("tok:uid1") < 0, "phiên Firebase tạm không đè phiên Supabase")
    srs = json.loads(pa.evaluate("localStorage.getItem('stv:srs')"))
    ok(set(srs) == {"alpha", "beta", "gamma"} and srs["beta"]["r"] == 5, "tiến độ gộp trên máy: thẻ của Firebase + của máy này, thẻ trùng lấy bản ôn nhiều hơn")
    kv = sb.kv(uid)
    ok(set(json.loads(kv["stv:srs"]["v"])) == {"alpha", "beta", "gamma"} and json.loads(kv["wf:quiz"]["v"])["0"] == 90 and kv["aikey:deepseek"]["v"] == "sk-from-firebase", "Supabase có tiến độ gộp + Word form + API key từ Firebase")
    dx, dr = sb.docs(uid, "stvx"), sb.docs(uid, "stvr")
    ok("w1" in dx and json.loads(dx["w2"]["v"])["ai"] == {"new": 1} and "gone" not in dx, "phần AI: chép mục còn thiếu, KHÔNG đè bản mới hơn trên Supabase, không chép dấu xoá")
    ok(json.loads(dr["r1"]["v"])["m"] == "fb" and "e1" in sb.docs(uid, "stve") and "pic" in sb.docs(uid, "stvi"), "Từ liên quan: bản Firebase mới hơn (at) thay bản cũ; Anh – Anh, ảnh được chép")
    c2 = sb.db.cursor(); c2.execute("select id, data->>'w' from public.inbox where user_id = %s", (uid,)); ib = c2.fetchall()
    ok(ib == [("ext-old", "kerfuffle")], "hộp thư: từ extension gửi vào Firebase được chép sang (%s)" % ib)
    ok(len(fb.docs) == fb_before, "không xoá / sửa gì trên Firebase")
    ok(json.loads(pa.evaluate("localStorage.getItem('cloud:migrated')"))["from"] == "huy@test.vn" and "Đã chép dữ liệu từ Firebase lúc" in pa.inner_text("#cloudBox"), "ghi nhớ đã chép (cloud:migrated), link đổi thành “chép lại”")
    # Sổ từ vựng kéo phần mới về + nhận hộp thư
    pa.goto(STV); pa.wait_for_timeout(4500)
    ok(pa.evaluate("!!AUTO.w1 && AUTO.w2 && AUTO.w2.ai.new === 1") and pa.evaluate("!!MINE.kerfuffle"), "Sổ từ vựng: có phần AI chép sang, nhận 'kerfuffle' từ hộp thư")
    for pg, n in ((pn, "N"), (pl, "L"), (pa, "A")):
        ok(not pg.errs, "máy %s không lỗi JS (%s)" % (n, pg.errs[:2]))
    b.close()

print("\n%d lỗi" % len(errs))
sys.exit(1 if errs else 0)
