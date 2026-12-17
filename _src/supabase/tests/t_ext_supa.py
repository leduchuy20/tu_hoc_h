"""Test extension “Góc tự học — Tra từ” với Supabase (giai đoạn 5, 09/12/2026): chọn nơi lưu trong popup, đăng nhập (sai mật khẩu, mã 2 bước),
lấy key AI + sổ từ bảng kv, gửi từ vào bảng inbox, hàng chờ khi Supabase lỗi, làm mới token, Sổ từ vựng nhận từ hộp thư; 10/12/2026 (gỡ Firebase): bản cũ còn phiên Firebase → bỏ, lấy lại phiên Supabase đã cất.
Môi trường giống t_supa.py (Postgres + PostgREST cục bộ, server tĩnh 8765). Extension được chép ra thư mục tạm, gen.js trỏ tới Supabase giả."""
import json, os, re, shutil, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sbmock import SB, KEY, totp
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.environ.get("GTH_EXT") or os.path.join(HERE, "..", "..", "..", "extension")
EXT = "/tmp/gth_ext_supa"; shutil.rmtree(EXT, ignore_errors=True); shutil.copytree(SRC, EXT)
sb = SB()
g = open(EXT + "/gen.js", encoding="utf8").read()
g = re.sub(r'var GTH_CFG = \{.*?\};', 'var GTH_CFG = ' + json.dumps({"sb": {"url": sb.url, "key": KEY}, "pages": ""}) + ';', g, count=1, flags=re.S)
open(EXT + "/gen.js", "w", encoding="utf8").write(g)
NB = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c:
        errs.append(m)


# tài khoản Supabase có sẵn dữ liệu (như sau khi Sổ từ vựng đã đồng bộ lên)
import uuid
uid = str(uuid.uuid4()); EM, PW = "me@test.vn", "matkhau1"
sb.users[EM] = {"id": uid, "email": EM, "pw": PW, "confirmed": True}
cur = sb.db.cursor(); cur.execute("insert into auth.users (id, email) values (%s, %s)", (uid, EM))
for k, v in {"aikey:provider": "deepseek", "aikey:deepseek": "sk-supa-123"}.items():
    cur.execute("insert into public.kv (user_id, k, v, h) values (%s, %s, %s, 'x')", (uid, k, v))
# 17/12/2026 (Giai đoạn 3): thẻ ôn / từ tự thêm nằm TỪNG DÒNG (docs stvs / stvm), không còn khối kv
for coll, i, v in [("stvs", "stream", {"r": 2, "i": 6, "e": 2.5, "l": 0, "d": 99999}), ("stvm", "brainstorm", {"w": "brainstorm", "at": 1, "s": [["v", "", "động não"]]}), ("stvm", "a,b \"q\"", {"w": "x", "at": 1, "s": []})]:
    cur.execute("insert into public.docs (user_id, coll, id, v) values (%s, %s, %s, %s)", (uid, coll, i, json.dumps(v)))


def inbox():
    c = sb.db.cursor(); c.execute("select id, data from public.inbox where user_id = %s", (uid,)); return {r[0]: r[1] for r in c.fetchall()}


AI = {"word": "serendipity", "lemma": "serendipity", "found": True, "senses": [{"pos": "n", "ipa": "/ˌsɛrənˈdɪpɪti/", "vi": "sự tình cờ may mắn", "en": "", "cefr": "C1"}], "examples": [], "context_vi": ""}
prof = "/tmp/gth_ext_supa_prof"; shutil.rmtree(prof, ignore_errors=True)
with sync_playwright() as p:
    # ---------- bản cũ (≤ 1.3.1) còn phiên Firebase + phiên Supabase cất trong auth@supabase → khởi động lại: bỏ phiên Firebase, lấy phiên Supabase ra
    c0 = p.chromium.launch_persistent_context(prof, channel="chromium", headless=True, args=["--disable-extensions-except=" + EXT, "--load-extension=" + EXT])
    sw0 = c0.service_workers[0] if c0.service_workers else c0.wait_for_event("serviceworker", timeout=10000)
    sw0.evaluate("""FBGONE.then(() => new Promise(r => chrome.storage.local.set({ store: 'firebase', auth: { uid: 'fbuid', email: 'cu@test.vn', tok: 'tok:fbuid:1', ref: 'r', exp: Date.now() + 3e6 },
      'auth@supabase': { uid: 'u-sb', email: 'moi@test.vn', tok: 'x.y.z', ref: 'r2', exp: Date.now() + 3e6, sb: 1 } }, r)))""")
    time.sleep(2); c0.close()
    c0 = p.chromium.launch_persistent_context(prof, channel="chromium", headless=True, args=["--disable-extensions-except=" + EXT, "--load-extension=" + EXT])
    sw0 = c0.service_workers[0] if c0.service_workers else c0.wait_for_event("serviceworker", timeout=10000)
    st0 = sw0.evaluate("FBGONE.then(() => new Promise(r => chrome.storage.local.get(null, r)))")
    ok((st0.get("auth") or {}).get("email") == "moi@test.vn" and "store" not in st0 and "auth@supabase" not in st0, "bản cũ còn phiên Firebase → bỏ, dùng lại phiên Supabase đã cất (%s)" % (st0.get("auth") or {}).get("email"))
    sw0.evaluate("FBGONE.then(() => new Promise(r => chrome.storage.local.set({ auth: { uid: 'fbuid', email: 'cu@test.vn', tok: 'tok:fbuid:1', ref: 'r', exp: Date.now() + 3e6 } }, r)))")
    time.sleep(2); c0.close()
    c0 = p.chromium.launch_persistent_context(prof, channel="chromium", headless=True, args=["--disable-extensions-except=" + EXT, "--load-extension=" + EXT])
    sw0 = c0.service_workers[0] if c0.service_workers else c0.wait_for_event("serviceworker", timeout=10000)
    ok(sw0.evaluate("FBGONE.then(() => ST.get('auth')).then(a => a === undefined)") and sw0.evaluate("ST.get('nb').then(x => x === undefined)"), "chỉ có phiên Firebase → đăng xuất (popup hiện ô đăng nhập Supabase)")
    c0.close(); shutil.rmtree(prof, ignore_errors=True)
    c = p.chromium.launch_persistent_context(prof, channel="chromium", headless=True, viewport={"width": 1200, "height": 900}, args=["--disable-extensions-except=" + EXT, "--load-extension=" + EXT])
    sb.setup(c); c.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    FBHITS = []; c.route("https://*.googleapis.com/**", lambda r: (FBHITS.append(r.request.url), r.abort())[1])
    sw = c.service_workers[0] if c.service_workers else c.wait_for_event("serviceworker", timeout=10000)
    eid = sw.url.split("/")[2]; cons = []
    ok(sw.evaluate("GTH_CFG.sb && GTH_CFG.sb.url") == sb.url and not sw.evaluate("'fb' in GTH_CFG"), "gen.js chỉ có cấu hình Supabase (đã gỡ Firebase)")
    pp = c.new_page(); pp.on("pageerror", lambda e: cons.append("popup: " + str(e)))
    pp.goto(f"chrome-extension://{eid}/popup.html"); pp.wait_for_timeout(400)
    ok(pp.locator("#storeSw").count() == 0 and "tài khoản ☁️ Supabase" in pp.inner_text("#acc"), "popup chưa đăng nhập: ô đăng nhập Supabase, không còn chọn nơi lưu")
    pp.fill("#em", EM); pp.fill("#pw", "sai"); pp.click("#in"); pp.wait_for_timeout(700)
    ok("Sai email hoặc mật khẩu" in pp.inner_text("#acc"), "sai mật khẩu → báo lỗi tiếng Việt")
    pp.fill("#pw", PW); pp.click("#in"); pp.wait_for_timeout(1500)
    t = pp.inner_text("#acc")
    ok(EM in t and "DeepSeek ✓" in t and "key lấy từ Sổ từ vựng" in t and "2 từ của tôi" in t and "Supabase" in t, "đăng nhập → lấy key DeepSeek (kv) + 2 từ của tôi từ từng dòng stvm (id có dấu phẩy / nháy) (%s)" % t[:120].replace("\n", " "))
    ok(sw.evaluate("ST.get('keys').then(k => k.deepseek)") == "sk-supa-123" and not FBHITS, "key lưu trong chrome.storage; không gọi Firebase (%s)" % FBHITS[:1])
    ok("Supabase" in pp.inner_text("#acc"), "popup đã đăng nhập: ghi nơi lưu Supabase")
    reads = [x for x in sb.calls if x[1] == "/rest/v1/kv"]
    ok(len(reads) == 1 and "k=in." in reads[0][2] and "stv%3Asrs" not in reads[0][2] and "stv:srs" not in reads[0][2], "đọc các khoá kv bằng MỘT request (k=in.(…)), không đọc khối thẻ ôn cũ")
    st = sw.evaluate("status('stream')")
    ok(st and st["st"] == "l", "trạng thái từ trong sổ đọc từ dòng stvs: 'stream' đang học")
    # đọc lại sau đó chỉ lấy dòng ĐỔI (mốc updated_at), thẻ vừa ôn trên máy khác cập nhật trạng thái
    cur.execute("update public.docs set v = %s where user_id = %s and coll = 'stvs' and id = 'stream'", (json.dumps({"r": 9, "i": 30, "e": 2.5, "l": 0, "d": 99999}), uid))
    n0 = len(sb.calls); sw.evaluate("refreshCloud(true)")
    dr = [x for x in sb.calls[n0:] if x[1] == "/rest/v1/docs"]
    ok(sw.evaluate("status('stream').then(s => s && s.st)") == "k" and dr and all("updated_at.gt." in x[2] for x in dr), "đọc lại: chỉ dòng đổi sau mốc → 'stream' thành đã thuộc (%d lần đọc docs)" % len(dr))
    # tài khoản chưa có dòng nào (chỉ có khối kv cũ) → vẫn đọc được như trước
    cur.execute("update public.docs set coll = 'zz' || coll where user_id = %s and coll in ('stvs', 'stvm')", (uid,))
    cur.execute("insert into public.kv (user_id, k, v, h) values (%s, 'stv:srs.old', %s, 'x')", (uid, json.dumps({"stream": {"r": 1, "i": 1, "e": 2.5, "l": 0, "d": 99999}})))
    sw.evaluate("ST.del('nb')"); sw.evaluate("refreshCloud(true)")
    ok(sw.evaluate("status('stream').then(s => s && s.st)") == "l", "chưa có dòng nào → đọc khối kv cũ (stv:srs.old) như trước ('stream' về đang học theo khối cũ)")
    cur.execute("update public.docs set coll = substr(coll, 3) where user_id = %s and coll in ('zzstvs', 'zzstvm')", (uid,)); cur.execute("delete from public.kv where user_id = %s and k = 'stv:srs.old'", (uid,))
    sw.evaluate("ST.del('nb')"); sw.evaluate("refreshCloud(true)")

    # ---------- gửi từ vào hộp thư ----------
    r = sw.evaluate("it => sendInbox(it)", {"w": "serendipity", "act": "add", "ctx": "What a serendipity!", "url": "https://x.vn/a", "title": "A", "ai": AI})
    ib = inbox()
    ok(r["ok"] and not r.get("queued") and len(ib) == 1 and list(ib.values())[0]["w"] == "serendipity" and json.loads(list(ib.values())[0]["ai"])["lemma"] == "serendipity", "Thêm vào sổ → 1 dòng trong bảng inbox (data.w, data.ai)")
    sw.evaluate("it => sendInbox(it)", {"id": r["id"], "w": "serendipity", "act": "add", "ai": AI})
    ok(len(inbox()) == 1, "gửi lại cùng id → vẫn một dòng (upsert)")
    # Supabase lỗi → hàng chờ → gửi lại
    sb.down = True
    r2 = sw.evaluate("it => sendInbox(it)", {"w": "quorum", "act": "add", "ai": dict(AI, word="quorum", lemma="quorum")})
    ok(r2.get("queued") and r2["n"] == 1 and "Máy chủ lưu trữ đang lỗi" in r2["err"], "Supabase lỗi 503 → giữ lại trong hàng chờ (%s)" % r2.get("err"))
    pp.reload(); pp.wait_for_timeout(800)
    ok("1 từ đang chờ" in pp.inner_text("#acc") and "Supabase hoặc mạng đang lỗi" in pp.inner_text("#acc"), "popup: thẻ cam, nói Supabase lỗi")
    sb.down = False
    f = sw.evaluate("flushOutbox()")
    ok(f["sent"] == 1 and f["left"] == 0 and any(d["w"] == "quorum" for d in inbox().values()), "hết lỗi → gửi lại được")

    # ---------- token hết hạn → làm mới (một lần cho nhiều lệnh cùng lúc) ----------
    old = sw.evaluate("ST.get('auth')")
    sw.evaluate("ST.get('auth').then(a => { a.exp = 0; return ST.set('auth', a); })")
    rr = sw.evaluate("Promise.all([refreshCloud(true), refreshCloud(true), sendInbox({w: 'tide', act: 'due'})]).then(x => x.map(y => !!y))")
    new = sw.evaluate("ST.get('auth')")
    ok(all(rr) and new["ref"] != old["ref"] and new["exp"] > time.time() * 1000, "token hết hạn: 3 lệnh song song, làm mới một lần, vẫn chạy")
    used = [t for t, v in sb.refresh.items() if v[0] == uid and v[1]]
    ok(len(used) == 1, "chỉ dùng refresh token cũ đúng một lần (%d)" % len(used))
    # phiên bị thu hồi → đăng xuất, giữ hàng chờ
    for v in sb.refresh.values():
        v[1] = True
    sw.evaluate("ST.get('auth').then(a => { a.exp = 0; return ST.set('auth', a); })")
    e = sw.evaluate("refreshCloud(true).then(() => '', e => e.code)")
    ok(e == "NOAUTH" and sw.evaluate("ST.get('auth')") is None, "refresh token bị thu hồi → đăng xuất extension")

    # ---------- tài khoản bật 2 bước → popup hỏi mã ----------
    import base64, secrets
    fid, sec = str(uuid.uuid4()), base64.b32encode(secrets.token_bytes(20)).decode().rstrip("=")
    sb.factors[fid] = {"uid": uid, "secret": sec, "status": "verified", "name": "App xác thực"}
    cur.execute("insert into auth.mfa_factors (id, user_id, status) values (%s, %s, 'verified')", (fid, uid))
    pp.reload(); pp.wait_for_timeout(500)
    pp.fill("#em", EM); pp.fill("#pw", PW); pp.click("#in"); pp.wait_for_timeout(900)
    ok(pp.locator("#mcode").count() == 1 and sw.evaluate("ST.get('auth')") is None, "tài khoản có 2 bước → hỏi mã 6 số, chưa lưu phiên")
    pp.fill("#mcode", "000000" if totp(sec) != "000000" else "111111"); pp.click("#mok"); pp.wait_for_timeout(700)
    ok("Mã 6 số không đúng" in pp.inner_text("#acc"), "mã sai → báo lỗi, nhập lại được")
    pp.fill("#mcode", totp(sec)); pp.wait_for_timeout(1800)
    t = pp.inner_text("#acc")
    ok(EM in t and "2 từ của tôi" in t, "mã đúng → đăng nhập (aal2), RLS cho đọc sổ")
    a = sw.evaluate("ST.get('auth')"); body = json.loads(base64.urlsafe_b64decode(a["tok"].split(".")[1] + "==="))
    ok(body["aal"] == "aal2", "phiên extension là aal2")
    r3 = sw.evaluate("it => sendInbox(it)", {"w": "kerfuffle", "act": "add", "ai": dict(AI, word="kerfuffle", lemma="kerfuffle")})
    ok(r3["ok"] and not r3.get("queued") and any(d["w"] == "kerfuffle" for d in inbox().values()), "phiên aal2 ghi được hộp thư (RLS mfa_ok)")

    # ---------- Sổ từ vựng (Supabase) nhận hộp thư ----------
    pg = c.new_page(); pg.on("pageerror", lambda e: cons.append("sổ: " + str(e)))
    pg.goto(NB); pg.wait_for_timeout(300)
    pg.evaluate("cfg => { localStorage.setItem('cloud:sbcfg', cfg); }", json.dumps({"url": sb.url, "key": KEY}))
    s = sb.session(sb.users[EM], "aal2")
    pg.evaluate("s => localStorage.setItem('cloud:auth', JSON.stringify({uid: s.user.id, email: s.user.email, tok: s.access_token, ref: s.refresh_token, exp: Date.now() + 3e6}))", s)
    pg.reload(); pg.wait_for_timeout(4500)
    ok(not inbox() and pg.evaluate("!!(MINE.serendipity && MINE.quorum && MINE.kerfuffle)"), "Sổ từ vựng (Supabase) nhận 3 từ từ extension rồi xoá hộp thư (còn %d)" % len(inbox()))

    # ---------- đăng xuất khi còn từ đang chờ ----------
    pp.reload(); pp.wait_for_timeout(600); pp.click("#out"); pp.wait_for_timeout(500)
    sw.evaluate("ST.set('outbox', [{it: {id: 'x1', w: 'pending', act: 'add'}, at: Date.now(), n: 1}])")
    pp.reload(); pp.wait_for_timeout(600)
    ok("1 từ đang chờ" in pp.inner_text("#acc"), "chưa đăng nhập mà còn từ chờ → popup nhắc đăng nhập lại")
    ok(len(sw.evaluate("ST.get('outbox')")) == 1, "đăng xuất: từ đang chờ vẫn giữ")
    ok(not cons, "không lỗi JS (%s)" % cons[:2])
    c.close()

print("\n%d lỗi" % len(errs))
sys.exit(1 if errs else 0)
