"""Test script sao lưu hằng tuần của GitHub Actions (_src/supabase/sao_luu_github/sao_luu.sh, GĐ B 10/12/2026):
chạy đúng script trên Postgres cục bộ → file .json.gz cùng định dạng nút 💾 → giả sự cố → khôi phục bằng “⬆ Khôi phục từ file” trên trang tổng.
Môi trường giống t_supa.py (Postgres sbtest cổng 5544 socket /tmp + PostgREST, server tĩnh 8765)."""
import glob, gzip, json, os, shutil, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sbmock import SB, KEY
from playwright.sync_api import sync_playwright

ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html"
SCRIPT = os.path.join(HERE, "..", "sao_luu_github", "sao_luu.sh")
DBURL = os.environ.get("GTH_TEST_DBURL", "postgresql:///sbtest?host=/tmp&port=5544&user=postgres")
errs = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c:
        errs.append(m)


def job(url, out):
    shutil.rmtree(out, ignore_errors=True)
    env = dict(os.environ, SUPABASE_DB_URL=url, GITHUB_STEP_SUMMARY=out + ".md")
    return subprocess.run(["bash", SCRIPT, out], env=env, capture_output=True, text=True, timeout=120)


sb = SB()
SBCFG = json.dumps({"url": sb.url, "key": KEY})


def device(b):
    ctx = b.new_context(viewport={"width": 1200, "height": 900})
    sb.setup(ctx); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0) localStorage.setItem('cloud:sbcfg', %s);" % json.dumps(SBCFG))
    pg = ctx.new_page(); pg.errs = []; pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    return ctx, pg


def login(pg, create):
    pg.goto(HUB); pg.wait_for_selector("#cloudBox [data-cl=login], #cloudBox [data-cl=sync]", timeout=6000)
    if pg.locator("#cloudBox [data-cl=sync]").count(): return
    pg.click("[data-cl=signup]" if create else "[data-cl=login]"); pg.wait_for_selector("#glEmail")
    pg.fill("#glEmail", "gh@test.vn"); pg.fill("#glPw", "matkhau123")
    if create: pg.fill("#glPw2", "matkhau123")
    pg.click("#gthLogin .gl-go"); pg.wait_for_timeout(2500)


with sync_playwright() as p:
    b = p.chromium.launch()
    A, pa = device(b)
    pa.goto(STV); pa.wait_for_timeout(500)
    pa.evaluate("""async () => { localStorage.setItem('ox5k_srs', JSON.stringify({alpha: {r: 3, i: 8, e: 2.5, l: 0, d: 99999}})); localStorage.setItem('wf:quiz', '{"0": 80}');
      for (const k of ['step', 'word']) await IDB.xput(k, {w: k, at: 7000, auto: 1, ai: {examples: [{en: 'Ví dụ ' + k, vi: 'x'}]}, emoji: '🧩'});
      await IDB.rput('r1', {syn: [{w: 'tiếng Việt có dấu', vi: 'ổn'}], ant: [], col: [], fam: [], idi: [], at: 100, m: 'gh'}); }""")
    login(pa, True); uid = sb.uid("gh@test.vn")
    pa.goto(STV); pa.wait_for_timeout(4000)
    c = sb.db.cursor()
    c.execute("insert into public.inbox (user_id, id, data) values (%s, 'ib9', %s)", (uid, json.dumps({"w": "kerfuffle", "act": "add", "ctx": "", "t": 1})))
    c.execute("update public.docs set del = true, v = null where user_id = %s and coll = 'stvx' and id = 'word'", (uid,))
    ok(len(sb.docs(uid, "stvx")) == 2 and "ox5k_srs" in sb.kv(uid), "dữ liệu thử đã lên Supabase cục bộ")

    # ---------- chạy đúng script của GitHub Actions ----------
    r = job(DBURL, "/tmp/gth_ghout")
    print(r.stdout.strip()[-400:]); print(r.stderr.strip()[-300:])
    fs = glob.glob("/tmp/gth_ghout/goc-tu-hoc-sao-luu-*-gh_test.vn.json.gz")
    ok(r.returncode == 0 and len(fs) == 1, "script chạy xong, mỗi tài khoản một file .json.gz (tên có ngày + email)")
    o = json.loads(gzip.open(fs[0]).read().decode("utf-8")) if fs else {}
    ok(o.get("app") == "goc-tu-hoc-backup" and o.get("email") == "gh@test.vn" and json.loads(o["kv"]["ox5k_srs"])["alpha"]["r"] == 3, "file đúng định dạng nút 💾 (app, email, tiến độ)")
    ok(set(o["docs"]["stvx"]) == {"step", "word"} and o["docs"]["stvx"]["word"] is None and "tiếng Việt có dấu" in o["docs"]["stvr"]["r1"], "dữ liệu Sổ: mục đã xoá = null, tiếng Việt giữ nguyên")
    ok(o["inbox"][0]["id"] == "ib9" and o["inbox"][0]["data"]["w"] == "kerfuffle", "có hộp thư")
    summ = open("/tmp/gth_ghout.md", encoding="utf-8").read()
    ok("| gh@test.vn |" in summ and "goc-tu-hoc-sao-luu-" in summ, "ghi bảng tóm tắt cho trang kết quả của GitHub Actions")
    bad = job("postgresql:///khong_co_db?host=/tmp&port=5544&user=postgres", "/tmp/gth_ghbad")
    ok(bad.returncode != 0 and not glob.glob("/tmp/gth_ghbad/*.gz"), "chuỗi kết nối sai → script báo lỗi (GitHub gửi email lần chạy lỗi)")

    # ---------- sự cố + khôi phục bằng file của GitHub Actions ----------
    for t in ("kv", "docs", "inbox"):
        c.execute("delete from public.%s where user_id = %%s" % t, (uid,))
    B, pb = device(b); login(pb, False); pb.wait_for_selector("#cloudBox [data-cl=restore]")
    with pb.expect_file_chooser() as fc:
        pb.click("[data-cl=restore]")
    fc.value.set_files(fs[0])
    try:
        pb.wait_for_function("() => /Đã khôi phục/.test(document.getElementById('cloudBox').innerText)", timeout=30000)
    except Exception:
        pass
    ok("Đã khôi phục từ bản sao lưu" in pb.inner_text("#cloudBox"), "trang tổng nhận file của GitHub Actions")
    kv, dx = sb.kv(uid), sb.docs(uid, "stvx")
    ok(json.loads(kv["ox5k_srs"]["v"])["alpha"]["r"] == 3 and "wf:quiz" in kv and "step" in dx and "word" not in dx and "r1" in sb.docs(uid, "stvr"), "tiến độ + dữ liệu Sổ trở lại (mục đã xoá không bị hồi sinh)")
    c.execute("select count(*) from public.inbox where user_id = %s", (uid,)); ok(c.fetchone()[0] == 1, "hộp thư trở lại")
    # ---------- file .zip tải từ GitHub (artifact) chọn thẳng được: lấy đúng file của tài khoản đang đăng nhập ----------
    import zipfile
    other = json.dumps({"app": "goc-tu-hoc-backup", "v": 1, "at": 1, "email": "khac@test.vn", "kv": {"ox5k_srs": json.dumps({"NHAM": {"r": 1}})}, "docs": {}, "inbox": []}).encode()
    for meth, nm in ((zipfile.ZIP_STORED, "lưu thẳng"), (zipfile.ZIP_DEFLATED, "nén deflate")):
        for t in ("kv", "docs", "inbox"):
            c.execute("delete from public.%s where user_id = %%s" % t, (uid,))
        pb.evaluate("localStorage.removeItem('ox5k_srs')")
        zp = "/tmp/gth_artifact_%d.zip" % meth
        with open(zp, "wb") as fh:   # ghi kiểu luồng (data descriptor) như công cụ tạo artifact
            class W:
                def write(self, x): return fh.write(x)
                def flush(self): fh.flush()
            with zipfile.ZipFile(W(), "w", meth) as z:
                z.writestr("goc-tu-hoc-sao-luu-2026-12-10-khac_test.vn.json.gz", gzip.compress(other))
                z.writestr(os.path.basename(fs[0]), open(fs[0], "rb").read())
        pb.goto(HUB); pb.wait_for_selector("#cloudBox [data-cl=restore]")
        with pb.expect_file_chooser() as fc:
            pb.click("[data-cl=restore]")
        fc.value.set_files(zp)
        try:
            pb.wait_for_function("() => /Đã khôi phục|❌/.test(document.getElementById('cloudBox').innerText)", timeout=30000)
        except Exception:
            pass
        srs = json.loads(pb.evaluate("localStorage.getItem('ox5k_srs')") or "{}")
        ok("alpha" in srs and "NHAM" not in srs and "step" in sb.docs(uid, "stvx"), "file .zip (%s, 2 tài khoản) → lấy đúng file của tài khoản đang đăng nhập" % nm)
    for g, n in ((pa, "A"), (pb, "B")):
        ok(not g.errs, "máy %s không lỗi JS (%s)" % (n, g.errs[:2]))
    b.close()

print("\n%d lỗi" % len(errs))
sys.exit(1 if errs else 0)
