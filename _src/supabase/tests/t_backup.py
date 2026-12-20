"""Test 💾 Sao lưu / Khôi phục toàn bộ trên trang tổng (10/12/2026): tải file (gzip) có tiến độ + dữ liệu Sổ + hộp thư,
giả sự cố (xoá dữ liệu trên mây) rồi khôi phục trên máy mới: gộp, không đè bản mới hơn, giữ xoá mục đã xoá sau lúc sao lưu, file sai → báo lỗi.
Môi trường giống t_supa.py (Postgres + PostgREST cục bộ, server tĩnh 8765)."""
import gzip, json, os, sys, uuid
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sbmock import SB, KEY
from playwright.sync_api import sync_playwright

ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html"
errs = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c:
        errs.append(m)


sb = SB()
SBCFG = json.dumps({"url": sb.url, "key": KEY})


def device(b):
    ctx = b.new_context(viewport={"width": 1200, "height": 900}, accept_downloads=True)
    sb.setup(ctx); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0) localStorage.setItem('cloud:sbcfg', %s);" % json.dumps(SBCFG))
    pg = ctx.new_page(); pg.errs = []; pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    return ctx, pg


def login(pg, create):
    pg.goto(HUB); pg.wait_for_selector("#cloudBox [data-cl=login], #cloudBox [data-cl=sync]", timeout=6000)
    if pg.locator("#cloudBox [data-cl=sync]").count(): return
    pg.click("[data-cl=signup]" if create else "[data-cl=login]"); pg.wait_for_selector("#glEmail")
    pg.fill("#glEmail", "bk@test.vn"); pg.fill("#glPw", "matkhau123")
    if create: pg.fill("#glPw2", "matkhau123")
    pg.click("#gthLogin .gl-go"); pg.wait_for_timeout(2500)


def box(pg): return pg.inner_text("#cloudBox")


with sync_playwright() as p:
    b = p.chromium.launch()
    A, pa = device(b)
    pa.goto(STV); pa.wait_for_timeout(500)
    pa.evaluate("""() => { localStorage.setItem('ox5k_srs', JSON.stringify({alpha: {r: 3, i: 8, e: 2.5, l: 0, d: 99999}, beta: {r: 1, i: 1, e: 2.5, l: 0, d: 99999}}));
      localStorage.setItem('wf:quiz', JSON.stringify({'0': 90})); localStorage.setItem('aikey:deepseek', 'sk-BK'); }""")
    pa.evaluate("""async () => { for (const k of ['step', 'word', 'glamour']) await IDB.xput(k, {w: k, at: 5000, auto: 1, ai: {examples: [{en: 'A ' + k, vi: 'x'}]}, emoji: '🧩'});
      for (const k of ['r1', 'r2']) await IDB.rput(k, {syn: [], ant: [], col: [], fam: [], idi: [], at: 100, m: 'bk'}); }""")
    login(pa, True)
    uid = sb.uid("bk@test.vn")
    pa.goto(STV); pa.wait_for_timeout(4000)
    ok(len(sb.docs(uid, "stvx")) == 3 and len(sb.docs(uid, "stvr")) == 2 and "ox5k_srs" in sb.kv(uid), "máy A đã đồng bộ tiến độ + phần AI + Từ liên quan lên mây")
    sb.db.cursor().execute("insert into public.inbox (user_id, id, data) values (%s, 'ib1', %s)", (uid, json.dumps({"w": "kerfuffle", "act": "add", "ctx": "", "t": 1})))

    # ---------- sao lưu ----------
    pa.goto(HUB); pa.wait_for_selector("#cloudBox [data-cl=backup]")
    ok("Chưa sao lưu lần nào" in box(pa) and "giữ file kín" in box(pa), "thẻ ☁️ có nút 💾 Sao lưu, nhắc giữ file kín (có API key)")
    with pa.expect_download(timeout=20000) as dl:
        pa.click("[data-cl=backup]")
    path = "/tmp/gth_backup_test.json.gz"; dl.value.save_as(path)
    pa.wait_for_timeout(500)
    raw = open(path, "rb").read(); o = json.loads(gzip.decompress(raw))
    ok(dl.value.suggested_filename.startswith("goc-tu-hoc-sao-luu-") and dl.value.suggested_filename.endswith(".json.gz") and raw[:2] == b"\x1f\x8b", "tải file nén gzip: " + dl.value.suggested_filename)
    ok(o["app"] == "goc-tu-hoc-backup" and json.loads(o["kv"]["ox5k_srs"])["alpha"]["r"] == 3 and o["kv"]["aikey:deepseek"] == "sk-BK", "file có tiến độ + API key")
    ok(len(o["docs"]["stvx"]) == 3 and len(o["docs"]["stvr"]) == 2 and o["inbox"][0]["id"] == "ib1", "file có phần AI (3), Từ liên quan (2), hộp thư (1)")
    t = box(pa)
    ok("Đã tải goc-tu-hoc-sao-luu-" in t and "Lần sao lưu gần nhất" in t, "báo đã tải + ghi lần sao lưu gần nhất")

    # ---------- sự cố: mất dữ liệu trên mây; sau lúc sao lưu có một mục bị xoá có chủ ý, một mục được sửa mới hơn ----------
    c = sb.db.cursor()
    c.execute("delete from public.kv where user_id = %s", (uid,))
    c.execute("delete from public.docs where user_id = %s and coll = 'stvx' and id in ('step', 'word')", (uid,))
    c.execute("update public.docs set del = true, v = null where user_id = %s and coll = 'stvx' and id = 'glamour'", (uid,))
    c.execute("update public.docs set v = %s where user_id = %s and coll = 'stvr' and id = 'r1'", (json.dumps({"syn": [], "at": 999, "m": "moi"}), uid))
    c.execute("delete from public.docs where user_id = %s and coll = 'stvr' and id = 'r2'", (uid,))
    c.execute("delete from public.inbox where user_id = %s", (uid,))

    # ---------- máy mới khôi phục ----------
    B, pb = device(b)
    pb.goto(HUB); pb.wait_for_timeout(300)
    pb.evaluate("localStorage.setItem('ox5k_srs', JSON.stringify({beta: {r: 4, i: 12, e: 2.6, l: 0, d: 99999}, gamma: {r: 1, i: 1, e: 2.5, l: 0, d: 99999}}))")
    login(pb, False); pb.wait_for_selector("#cloudBox [data-cl=restore]")
    bad = "/tmp/gth_bad.json"; open(bad, "w").write(json.dumps({"app": "goc-tu-hoc", "v": 1, "data": {}}))
    with pb.expect_file_chooser() as fc:
        pb.click("[data-cl=restore]")
    fc.value.set_files(bad); pb.wait_for_timeout(800)
    ok("không phải file sao lưu toàn bộ" in box(pb), "chọn nhầm file Xuất tiến độ → báo, không làm gì")
    with pb.expect_file_chooser() as fc:
        pb.click("[data-cl=restore]")
    fc.value.set_files(path)
    try:
        pb.wait_for_function("() => /Đã khôi phục/.test(document.getElementById('cloudBox').innerText)", timeout=30000)
    except Exception:
        pass
    t = box(pb)
    ok("Đã khôi phục từ bản sao lưu" in t and "giữ xoá 1 mục" in t, "khôi phục xong, báo giữ xoá mục đã xoá sau lúc sao lưu (%s)" % t[t.find("Đã khôi") if "Đã khôi" in t else 0:][:200].replace("\n", " "))
    srs = json.loads(pb.evaluate("localStorage.getItem('ox5k_srs')"))
    ok(set(srs) == {"alpha", "beta", "gamma"} and srs["beta"]["r"] == 4, "tiến độ gộp: thẻ trong file + thẻ của máy này, thẻ trùng giữ bản ôn nhiều hơn")
    kv = sb.kv(uid)
    ok(set(json.loads(kv["ox5k_srs"]["v"])) == {"alpha", "beta", "gamma"} and kv["aikey:deepseek"]["v"] == "sk-BK" and json.loads(kv["wf:quiz"]["v"])["0"] == 90, "tiến độ + API key đã lên lại mây")
    dx, dr = sb.docs(uid, "stvx"), sb.docs(uid, "stvr")
    ok("step" in dx and "word" in dx and not dx["step"]["del"] and dx["glamour"]["del"] is True, "phần AI mất được ghi lại; mục đã xoá sau lúc sao lưu vẫn là xoá")
    ok(json.loads(dr["r1"]["v"])["m"] == "moi" and "r2" in dr, "Từ liên quan: bản mới hơn trên mây giữ nguyên, bản mất được ghi lại")
    c.execute("select id from public.inbox where user_id = %s", (uid,)); ok([r[0] for r in c.fetchall()] == ["ib1"], "hộp thư được ghi lại")
    # 17/12/2026 (Giai đoạn 3): file sao lưu CŨ có khối kv stv:srs (thẻ ôn Sổ) → vẫn gộp vào máy này; mở Sổ thì gửi lên từng dòng
    old = "/tmp/gth_old_bk.json"; open(old, "w").write(json.dumps({"app": "goc-tu-hoc-backup", "v": 1, "at": 1, "email": "bk@test.vn", "kv": {"stv:srs": json.dumps({"zeta": {"r": 2, "i": 3, "e": 2.5, "l": 0, "d": 99999, "n": 2}})}, "docs": {}, "inbox": []}))
    with pb.expect_file_chooser() as fc:
        pb.click("[data-cl=restore]")
    fc.value.set_files(old)
    try: pb.wait_for_function("() => /Đã khôi phục từ bản sao lưu lúc [^\\n]*1970/.test(document.getElementById('cloudBox').innerText)", timeout=30000)   # chờ đúng lần khôi phục này (file có at = 1 → năm 1970), không phải thông báo của lần trước
    except Exception: pass
    ok("zeta" in json.loads(pb.evaluate("localStorage.getItem('stv:srs') || '{}'")) and "stv:srs" not in sb.kv(uid), "file sao lưu cũ có thẻ ôn (stv:srs): gộp vào máy này, không ghi lại khối kv")
    pb.goto(STV); pb.wait_for_timeout(4500)
    ok("zeta" in sb.docs(uid, "stvs"), "mở Sổ: thẻ ôn khôi phục được gửi lên từng dòng")
    ok(pb.evaluate("!!(AUTO.step && AUTO.word && !AUTO.glamour && REL.r1 && REL.r1.m === 'moi' && REL.r2)") and pb.evaluate("!!MINE.kerfuffle"), "máy mới mở Sổ: có phần AI, Từ liên quan, nhận từ trong hộp thư")
    # file .json không nén cũng khôi phục được
    plain = "/tmp/gth_backup_plain.json"; open(plain, "w").write(json.dumps(o))
    pb.goto(HUB); pb.wait_for_selector("#cloudBox [data-cl=restore]")
    with pb.expect_file_chooser() as fc:
        pb.click("[data-cl=restore]")
    fc.value.set_files(plain)
    try:
        pb.wait_for_function("() => /Đã khôi phục/.test(document.getElementById('cloudBox').innerText)", timeout=30000)
    except Exception:
        pass
    ok("Đã khôi phục" in box(pb), "file .json không nén cũng khôi phục được")
    pb.set_viewport_size({"width": 390, "height": 844}); pb.wait_for_timeout(200)
    ok(pb.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), "điện thoại: thẻ ☁️ không tràn ngang")
    pb.locator("#cloudBox .cl-bk").screenshot(path="/tmp/backup_m.png")
    for g, n in ((pa, "A"), (pb, "B")):
        ok(not g.errs, "máy %s không lỗi JS (%s)" % (n, g.errs[:2]))
    b.close()

print("\n%d lỗi" % len(errs))
sys.exit(1 if errs else 0)
