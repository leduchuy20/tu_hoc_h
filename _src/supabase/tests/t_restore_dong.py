"""Khôi phục THẺ ÔN / TỪ TỰ THÊM từ bản sao lưu khi chúng chỉ còn ở dạng từng dòng (docs stvs / stvm — từ 20/12/2026 khối kv stv:srs đã bỏ).
Kịch bản: 10 thẻ + 2 từ tự thêm lên mây → chạy đúng sao_luu.sh của GitHub Actions → sự cố trên mây (1 thẻ giảm lượt ôn, 2 thẻ bị đánh dấu xoá,
1 thẻ mất dòng, 1 từ tự thêm bị xoá) → máy Sổ đã nhận sự cố → “⬆ Khôi phục từ file” trên trang tổng → mọi thẻ / từ phải trở lại đúng tiến độ
(thẻ ôn nhiều lần hơn thắng), thẻ ôn THÊM sau lúc sao lưu không bị lùi lại, máy Sổ nhận về. Tham số: đường dẫn file sao lưu thay cho sao_luu.sh (tuỳ chọn)."""
import glob, gzip, json, os, shutil, subprocess, sys, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from sbmock import SB, KEY
from playwright.sync_api import sync_playwright

ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html"
SCRIPT = os.path.join(HERE, "..", "sao_luu_github", "sao_luu.sh")
DBURL = os.environ.get("GTH_TEST_DBURL", "postgresql:///sbtest?host=/tmp&port=5544&user=postgres")
EMAIL = "rs%d@test.vn" % int(time.time())
REBUILD = os.environ.get("GTH_REBUILD")   # lệnh dựng lại file từ bản từng dòng (test sao lưu từng dòng dùng)
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
sb = SB(); SBCFG = json.dumps({"url": sb.url, "key": KEY})
def device(b):
    ctx = b.new_context(viewport={"width": 1200, "height": 900}); sb.setup(ctx)
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0) localStorage.setItem('cloud:sbcfg', %s);" % json.dumps(SBCFG))
    pg = ctx.new_page(); pg.errs = []; pg.on("pageerror", lambda e: pg.errs.append(str(e))); return ctx, pg
def login(pg, create):
    pg.goto(HUB); pg.wait_for_selector("#cloudBox [data-cl=login]")
    pg.click("[data-cl=signup]" if create else "[data-cl=login]"); pg.wait_for_selector("#glEmail")
    pg.fill("#glEmail", EMAIL); pg.fill("#glPw", "matkhau123")
    if create: pg.fill("#glPw2", "matkhau123")
    pg.click("#gthLogin .gl-go"); pg.wait_for_function("!!GTHCloud.auth()", timeout=15000); pg.wait_for_timeout(1500)
def sync(pg, wait=800):
    pg.evaluate("GTHCloud.sync('test').catch(e => window.__se = String(e))"); pg.wait_for_function("GTHCloud.state() !== 'saving'", timeout=30000); pg.wait_for_timeout(wait)
def q(sql, args=()):
    c = sb.db.cursor(); c.execute(sql, args)
    try: sb.db.commit()
    except Exception: pass
def rows(uid, coll):
    c = sb.db.cursor(); c.execute("select id, v, del from public.docs where user_id = %s and coll = %s", (uid, coll))
    return {i: (None if d else json.loads(v)) for i, v, d in c.fetchall()}

with sync_playwright() as p:
    b = p.chromium.launch()
    ca, A = device(b); login(A, True); uid = sb.uid(EMAIL)
    A.goto(STV); A.wait_for_timeout(1500)
    ks = A.evaluate("WORDS.filter(w => !w.mine).slice(0, 10).map(w => w.k)")
    A.evaluate("ks => { ks.forEach((k, i) => SRS[k] = {r: 5 + i, i: 20, e: 2.5, l: 1, d: today() + 9, n: 6 + i}); const t = Date.now(); "
               "MINE['zorbit'] = {w: 'zorbit', at: t, up: t, s: [['n', '', 'thử một']]}; MINE['quaxel'] = {w: 'quaxel', at: t, up: t, s: [['v', '', 'thử hai']]}; saveSRS(); saveMine(); syncMine(); }", ks)
    sync(A); sync(A)
    ok(len([v for v in rows(uid, "stvs").values() if v]) == 10 and len(rows(uid, "stvm")) == 2, "chuẩn bị: 10 thẻ + 2 từ tự thêm lên mây")
    # sao lưu bằng đúng script của GitHub Actions
    out = "/tmp/gth_rs_out"; shutil.rmtree(out, ignore_errors=True)
    r = subprocess.run(["bash", SCRIPT, out], env=dict(os.environ, SUPABASE_DB_URL=DBURL, GITHUB_STEP_SUMMARY="/dev/null"), capture_output=True, text=True, timeout=120)
    F = [f for f in glob.glob(out + "/*.json.gz") if EMAIL.replace("@", "_") in f]
    ok(r.returncode == 0 and len(F) == 1, "sao_luu.sh tạo file sao lưu (%s)" % r.stderr[-200:])
    F = F[0]
    if REBUILD:   # thay file bằng bản dựng lại từ dạng từng dòng
        F2 = subprocess.run(REBUILD.replace("{f}", F), shell=True, capture_output=True, text=True)
        ok(F2.returncode == 0, "dựng lại file khôi phục từ bản từng dòng (%s)" % F2.stderr[-300:])
        F = F2.stdout.strip().splitlines()[-1]
    o = json.loads(gzip.open(F).read())
    ok("stv:srs" not in o["kv"] and len(o["docs"]["stvs"]) == 10, "file chỉ có thẻ ôn dạng từng dòng (không có khối kv stv:srs)")
    # sự cố trên mây, rồi máy Sổ nhận luôn sự cố
    card = lambda r, n: json.dumps({"r": r, "i": 1, "e": 2.5, "l": 0, "d": 20000, "n": n})
    q("update public.docs set v = %s where user_id = %s and coll = 'stvs' and id = %s", (card(1, 1), uid, ks[0]))
    q("update public.docs set del = true, v = null where user_id = %s and coll = 'stvs' and id in (%s, %s)", (uid, ks[1], ks[2]))
    q("delete from public.docs where user_id = %s and coll = 'stvs' and id = %s", (uid, ks[3]))
    q("update public.docs set del = true, v = null where user_id = %s and coll = 'stvm' and id = 'zorbit'", (uid,))
    A.goto(STV); A.wait_for_timeout(3000); sync(A)
    ok(A.evaluate("k => SRS[k].n", ks[0]) == 1 and not A.evaluate("ks => !!(SRS[ks[1]] || SRS[ks[2]])", ks) and not A.evaluate("!!MINE.zorbit"), "sự cố đã lan về máy Sổ (thẻ giảm lượt, thẻ / từ bị xoá)")
    # ôn thêm SAU lúc sao lưu: không được lùi lại khi khôi phục
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 30, n: 40}); saveSRS(); }", ks[9])
    A.evaluate("k => { SRS[k] = Object.assign({}, SRS[k], {r: 0, l: 3, n: 20, d: today()}); saveSRS(); }", ks[8])   # bấm Quên sau lúc sao lưu: r về 0 nhưng ôn nhiều hơn
    A.wait_for_timeout(3500); sync(A)
    # khôi phục bằng file trên trang tổng (máy B)
    cb, B = device(b); login(B, False); B.wait_for_selector("#cloudBox [data-cl=restore]")
    with B.expect_file_chooser() as fc: B.click("[data-cl=restore]")
    fc.value.set_files(F)
    try: B.wait_for_function("() => /Đã khôi phục|❌/.test(document.getElementById('cloudBox').innerText)", timeout=40000)
    except Exception: pass
    ok("Đã khôi phục" in B.inner_text("#cloudBox"), "trang tổng báo đã khôi phục (%s)" % B.inner_text("#cloudBox")[-160:].replace("\n", " "))
    B.wait_for_timeout(2500)
    R, M = rows(uid, "stvs"), rows(uid, "stvm")
    ok(R.get(ks[0]) and R[ks[0]]["n"] == 6, "thẻ bị giảm lượt ôn: trở lại 6 lần trên mây (%s)" % R.get(ks[0]))
    ok(R.get(ks[1]) and R.get(ks[2]) and R[ks[1]]["n"] == 7 and R[ks[2]]["n"] == 8, "2 thẻ bị đánh dấu xoá: trở lại đúng tiến độ")
    ok(R.get(ks[3]) and R[ks[3]]["n"] == 9, "thẻ mất dòng: trở lại")
    ok(R.get(ks[9]) and R[ks[9]]["n"] == 40, "thẻ ôn thêm sau lúc sao lưu: giữ 40 lần (không lùi về bản sao lưu)")
    ok(R.get(ks[8]) and R[ks[8]]["n"] == 20 and R[ks[8]]["r"] == 0, "thẻ bấm Quên sau lúc sao lưu: giữ bản mới (20 lần, r = 0) — không bị bản cũ có r cao hơn đè (%s)" % R.get(ks[8]))
    ok(M.get("zorbit") and M["zorbit"]["s"][0][2] == "thử một" and M.get("quaxel"), "từ tự thêm bị xoá: trở lại")
    # máy Sổ nhận về
    A.goto(STV); A.wait_for_timeout(4000); sync(A)
    ok(A.evaluate("ks => [SRS[ks[0]].n, SRS[ks[1]] && SRS[ks[1]].n, SRS[ks[3]] && SRS[ks[3]].n, SRS[ks[9]].n]", ks) == [6, 7, 9, 40] and A.evaluate("!!MINE.zorbit"), "máy Sổ nhận lại đủ thẻ + từ tự thêm")
    ok(not A.errs and not B.errs, "không lỗi JS (%s %s)" % (A.errs[:2], B.errs[:2]))
    b.close()
print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT")
sys.exit(1 if errs else 0)
