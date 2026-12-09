"""Test tiết kiệm lượt đọc Firestore (09/12/2026): dấu thay đổi users/{uid}/meta/stamp, xung đột chỉ đọc khoá bị xung đột,
không đồng bộ aikey:usage. 2 máy giả lập (fsmock.py). Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_sync.py"""
import json, sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fsmock import FB
from playwright.sync_api import sync_playwright
ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html"
CFG = 'const firebaseConfig = {\n  apiKey: "AIzaFAKE",\n  authDomain: "gth-test.firebaseapp.com",\n  projectId: "gth-test",\n  storageBucket: "x"\n};'
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
fb = FB()
def device(b):
    ctx = b.new_context(viewport={"width": 1200, "height": 900})
    fb.setup(ctx); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    pg = ctx.new_page(); pg.errs = []; pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    return ctx, pg
def login(pg, email, pw, create):
    pg.goto(HUB); pg.wait_for_selector("#cloudBox textarea, #cloudBox [data-cl=login], #cloudBox [data-cl=sync]", timeout=5000)
    if pg.locator("#clCfg").count():
        pg.fill("#clCfg", CFG); pg.click("[data-cl=cfg]"); pg.wait_for_selector("[data-cl=login]")
    pg.click("[data-cl=signup]" if create else "[data-cl=login]"); pg.wait_for_selector("#glEmail")
    pg.fill("#glEmail", email); pg.fill("#glPw", pw)
    if create: pg.fill("#glPw2", pw)
    pg.click("#gthLogin .gl-go")
def settle(pg, ms=2500):
    pg.wait_for_timeout(600)
    try: pg.wait_for_function("() => GTHCloud.state() === 'saved' || GTHCloud.state() === 'error'", timeout=ms + 6000)
    except Exception: pass
    pg.wait_for_timeout(400)
def calls_since(n): return fb.calls[n:]
def kinds(cs):   # gom loại lượt gọi: listing kv, runQuery (kéo dữ liệu Sổ), GET khác, commit
    out = {"list": 0, "query": 0, "get": 0, "commit": 0, "stamp": 0}
    for m, last in cs:
        if last.endswith(":runQuery"): out["query"] += 1
        elif last.endswith(":commit"): out["commit"] += 1
        elif last == "stamp": out["stamp"] += 1
        elif m == "GET" and last == "kv": out["list"] += 1
        elif m == "GET": out["get"] += 1
    return out
with sync_playwright() as p:
    b = p.chromium.launch()
    A, pa = device(b)
    pa.goto(STV); pa.wait_for_timeout(300)
    pa.evaluate("() => { localStorage.setItem('stv:srs', JSON.stringify({step:{r:2,i:3,e:2.5,l:0,d:today()+3}})); localStorage.setItem('wf:quiz', JSON.stringify({'0': 80})); }")
    login(pa, "sync@test.vn", "matkhau123", True); settle(pa)
    uid = fb.users["sync@test.vn"][1]
    pa.goto(STV); settle(pa, 4000)   # Sổ: lần đầu đồng bộ đầy đủ (kéo / đẩy cả phần IndexedDB)
    ok(fb.docs.get(fb.base + "/users/" + uid + "/meta/stamp") is not None, "có dấu thay đổi users/{uid}/meta/stamp sau khi ghi")
    # 1) mở lại trang khi không máy nào ghi gì: chỉ đọc dấu
    n0 = len(fb.calls); pa.reload(); settle(pa, 3000); k = kinds(calls_since(n0))
    ok(k["stamp"] == 1 and k["list"] == 0 and k["query"] == 0, "mở lại Sổ, không có gì mới → chỉ đọc dấu, không liệt kê kv / không kéo dữ liệu Sổ (%s)" % k)
    pa.goto(HUB); settle(pa); n0 = len(fb.calls); pa.reload(); settle(pa); k = kinds(calls_since(n0))
    ok(k["stamp"] == 1 and k["list"] == 0, "trang tổng mở lại cũng chỉ đọc dấu (%s)" % k)
    # 2) học trên chính máy này rồi mở trang khác: dấu của các trang cùng tiến lên, không phải đọc toàn bộ
    pa.goto(STV); settle(pa, 3000)
    pa.evaluate("() => { const s = JSON.parse(localStorage.getItem('stv:srs')); s.word = {r:1,i:1,e:2.5,l:0,d:today()}; localStorage.setItem('stv:srs', JSON.stringify(s)); }"); settle(pa, 4000)
    ok("word" in fb.kv(uid)["stv:srs"]["fields"]["v"]["stringValue"], "thay đổi trên máy này vẫn lên mây như cũ (sao lưu không đổi)")
    n0 = len(fb.calls); pa.goto(HUB); settle(pa); k = kinds(calls_since(n0))
    ok(k["list"] == 0, "vừa ghi từ Sổ rồi mở trang tổng → không liệt kê lại toàn bộ (%s)" % k)
    # 3) aikey:usage không đồng bộ
    pa.goto(STV); settle(pa, 3000)
    pa.evaluate("() => localStorage.setItem('aikey:usage', JSON.stringify({deepseek: {n: 99}}))"); pa.evaluate("() => localStorage.setItem('wf:quiz', JSON.stringify({'0': 90}))"); settle(pa, 4000)
    kv = fb.kv(uid)
    ok("aikey:usage" not in kv and '"0":90' in kv["wf:quiz"]["fields"]["v"]["stringValue"], "aikey:usage (bộ đếm lượt gọi AI) không lên mây, khoá khác vẫn lên")
    # 4) máy B ghi → máy A mở lại thì kéo đủ (kv + Từ liên quan)
    B, pb = device(b)
    pb.goto(STV); pb.wait_for_timeout(300); login(pb, "sync@test.vn", "matkhau123", False); settle(pb)
    pb.goto(STV); settle(pb, 4000)
    ok(json.loads(pb.evaluate("localStorage.getItem('wf:quiz')") or "{}").get("0") == 90, "máy B đăng nhập lần đầu: kéo đủ tiến độ")
    pb.evaluate("() => { const q = JSON.parse(localStorage.getItem('wf:quiz') || '{}'); q['5'] = 70; localStorage.setItem('wf:quiz', JSON.stringify(q)); }")
    pb.evaluate("""() => { const w = WORDS.find(x => !REL[x.k]); window.__k = w.k;
      relSave(w, { word: w.w, syn: [{ w: 'calm', vi: 'bình tĩnh' }], ant: [], col: [], fam: [], idi: [] }); }""")
    rk = pb.evaluate("window.__k"); settle(pb, 5000)
    ok(rk in fb.coll(uid, "stvr") or any(str(n).endswith("/" + rk) for n in fb.coll(uid, "stvr")), "máy B: Từ liên quan mới đã lên mây")
    n0 = len(fb.calls); pa.reload(); settle(pa, 5000); k = kinds(calls_since(n0))
    ok(json.loads(pa.evaluate("localStorage.getItem('wf:quiz')") or "{}").get("5") == 70 and k["list"] >= 1, "máy B ghi → máy A mở lại: dấu đổi → đồng bộ đầy đủ, có tiến độ mới (%s)" % k)
    try: pa.wait_for_function("k => typeof REL !== 'undefined' && !!(REL[k] && REL[k].syn.length)", arg=rk, timeout=10000)
    except Exception: pass
    ok(pa.evaluate("k => !!(REL[k] && REL[k].syn.length)", rk), "máy A kéo được Từ liên quan máy B vừa viết (sau khi trang tự tải lại vì có tiến độ mới)")
    # 5) ghi xen kẽ: B ghi trong lúc A đang mở → A gửi tiếp (ghi dấu có điều kiện thất bại) → lần mở sau A vẫn đồng bộ đầy đủ
    pb.evaluate("() => { const q = JSON.parse(localStorage.getItem('wf:quiz')); q['6'] = 50; localStorage.setItem('wf:quiz', JSON.stringify(q)); }"); settle(pb, 4000)
    pa.evaluate("() => localStorage.setItem('npaz-done', JSON.stringify({ch2: true}))"); settle(pa, 4000)
    n0 = len(fb.calls); pa.reload(); settle(pa, 5000); k = kinds(calls_since(n0))
    ok(json.loads(pa.evaluate("localStorage.getItem('wf:quiz')") or "{}").get("6") == 50 and k["list"] >= 1, "máy khác ghi xen vào giữa → A không bỏ sót, lần mở sau đồng bộ đầy đủ (%s)" % k)
    # 6) xung đột khi gửi nhanh: chỉ đọc lại khoá bị xung đột, không liệt kê toàn bộ
    pb.reload(); settle(pb, 4000); pa.reload(); settle(pa, 4000)
    pb.evaluate("() => { const q = JSON.parse(localStorage.getItem('wf:quiz')); q['7'] = 40; localStorage.setItem('wf:quiz', JSON.stringify(q)); }"); settle(pb, 4000)
    n0 = len(fb.calls)
    pa.evaluate("() => { const q = JSON.parse(localStorage.getItem('wf:quiz')); q['8'] = 30; localStorage.setItem('wf:quiz', JSON.stringify(q)); }"); settle(pa, 5000)
    k = kinds(calls_since(n0)); v = json.loads(fb.kv(uid)["wf:quiz"]["fields"]["v"]["stringValue"])
    ok(k["list"] == 0 and k["get"] >= 1 and v.get("7") == 40 and v.get("8") == 30, "hai máy cùng sửa một khoá → gộp, chỉ đọc lại khoá đó (%s), trên mây có cả 2 thay đổi" % k)
    # 7) lưới an toàn: quá 24 giờ / bấm Đồng bộ ngay → đầy đủ
    pa.evaluate("() => { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('cloud:seen:')) { const o = JSON.parse(localStorage.getItem(k)); if (o) { o.t = Date.now() - 25 * 3600e3; localStorage.setItem(k, JSON.stringify(o)); } } } }")
    n0 = len(fb.calls); pa.reload(); settle(pa, 5000); k = kinds(calls_since(n0))
    ok(k["list"] >= 1, "dấu đã quá 24 giờ → tự đồng bộ đầy đủ (%s)" % k)
    n0 = len(fb.calls); pa.click("#cloudBadge"); pa.wait_for_timeout(200); pa.click("#cloudPop [data-cp=save]"); settle(pa, 5000); k = kinds(calls_since(n0))
    ok(k["list"] >= 1, "bấm 🔄 Đồng bộ ngay → luôn đồng bộ đầy đủ (%s)" % k)
    # 8) kéo nhiều Từ liên quan bị ngắt giữa chừng → lần sau kéo tiếp từ trang đã xong, không đọc lại từ đầu; hai lần đồng bộ chồng nhau không kéo trùng
    pa.goto(STV); settle(pa, 5000)
    keys = pa.evaluate("WORDS.filter(w => !REL[w.k]).slice(0, 700).map(w => w.k)")
    for i, k in enumerate(keys):
        t = fb.ts(); nm = fb.base + "/users/" + uid + "/stvr/" + k
        fb.docs[nm] = {"name": nm, "updateTime": t, "fields": {"v": {"stringValue": json.dumps({"syn": [{"w": "x%d" % i, "vi": "y"}], "ant": [], "col": [], "fam": [], "idi": [], "at": 10 + i})}, "s": {"timestampValue": t}}}
    sd = fb.base + "/users/" + uid + "/meta/stamp"; fb.docs[sd] = dict(fb.docs.get(sd) or {"name": sd, "fields": {}}, updateTime=fb.ts())   # như máy khác vừa ghi
    QN = [0]
    def qfail(rt):
        if ":runQuery" in rt.request.url and "stvr" in (rt.request.post_data or ""):
            QN[0] += 1
            if QN[0] == 2: return rt.fulfill(status=503, content_type="application/json", headers={"access-control-allow-origin": "*"}, body=json.dumps({"error": {"code": 503, "status": "UNAVAILABLE", "message": "x"}}))
        rt.fallback()
    RQ = lambda u: ":runQuery" in u
    A.route(RQ, qfail)
    pa.reload(); settle(pa, 6000)
    got1 = pa.evaluate("ks => ks.filter(k => REL[k]).length", keys)
    ok(got1 == 300 and QN[0] >= 2, "kéo 700 mục, lỗi ở trang thứ 2 → đã giữ 300 mục của trang đầu (%d)" % got1)
    QN[0] = 10; pa.reload(); settle(pa, 6000)
    got2 = pa.evaluate("ks => ks.filter(k => REL[k]).length", keys)
    ok(got2 == 700 and QN[0] - 10 == 2, "lần sau kéo tiếp từ trang thứ 2: chỉ 2 lượt truy vấn (%d), đủ 700 mục" % (QN[0] - 10))
    A.unroute(RQ, qfail)
    n0 = len(fb.calls); pa.evaluate("Promise.all([GTHCloud.sync('manual'), GTHCloud.sync('manual')])"); settle(pa, 5000)
    qs = sum(1 for m, l in calls_since(n0) if l.endswith(":runQuery"))
    ok(qs <= 4, "hai lần đồng bộ chồng nhau → phần kéo dữ liệu Sổ chỉ chạy một lần (%d truy vấn cho 4 bộ sưu tập)" % qs)
    # 9) ôn tập: mỗi lần chấm thẻ ghi stv:srs → chỉ ghi, gần như không đọc
    pa.goto(STV + "#/srs"); settle(pa, 5000); n0 = len(fb.calls)
    for i in range(12):
        pa.evaluate("i => { const s = JSON.parse(localStorage.getItem('stv:srs') || '{}'); s['rv' + i] = {r: 1, i: 1, e: 2.5, l: 0, d: today() + 1}; localStorage.setItem('stv:srs', JSON.stringify(s)); }", i)
        pa.wait_for_timeout(3000)
    settle(pa, 4000); cs = calls_since(n0); k = kinds(cs); reads = k["list"] + k["query"] + k["get"] + k["stamp"]
    ok(reads <= 3 and k["commit"] >= 12, "ôn 12 thẻ trong ~40 giây: %d lượt đọc, %d lần ghi (%s)" % (reads, k["commit"], k))
    # thẻ ☁️ trang tổng đổi theo trạng thái (trước đây kẹt ở “Đang lưu…” màu vàng sau khi bấm Đồng bộ ngay trong bảng nhỏ)
    pa.goto(HUB); settle(pa, 4000); pa.click("#cloudBadge"); pa.wait_for_timeout(200); pa.click("#cloudPop [data-cp=save]"); settle(pa, 5000)
    ok(pa.evaluate("document.querySelector('#cloudBox .cl-st').className") == "cl-st ok" and "Đã lưu lên mây" in pa.inner_text("#cloudBox"), "trang tổng: bấm Đồng bộ ngay trong bảng nhỏ → thẻ ☁️ cũng chuyển xanh ‘Đã lưu lên mây’")
    ok(not pa.errs and not pb.errs, "không lỗi JS " + "; ".join((pa.errs + pb.errs)[:3]))
    b.close()
print(len(errs), "lỗi")
