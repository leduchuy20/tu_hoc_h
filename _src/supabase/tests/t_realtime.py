"""Test ⚡ Realtime (GĐ D, 10/12/2026). Máy chủ Realtime được GIẢ LẬP bằng page.route_web_socket theo đúng giao thức đã thử với project thật
(phx_join + postgres_changes, phx_reply, heartbeat, access_token); tín hiệu lấy THẬT từ trigger sync_ping của Postgres cục bộ (thêm NOTIFY chỉ cho test).
Kiểm tra: tham gia kênh đúng bộ lọc + token, bỏ qua tín hiệu của chính tab, hộp thư (extension) / Từ liên quan hiện ngay trong Sổ không tải lại,
tiến độ của máy khác → thanh nhắc khi đang thao tác → “Cập nhật ngay”, tự cập nhật khi rảnh 30 giây, token mới → access_token, mất kết nối → nối lại.
Môi trường giống t_supa.py (Postgres sbtest + PostgREST có schema.sql mới, server tĩnh 8765). Chạy khoảng 1 phút rưỡi."""
import base64, json, os, re, select, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from sbmock import SB, KEY
from playwright.sync_api import sync_playwright
import psycopg2
from playwright._impl._network import WebSocketRoute as _WSR
def _close_page(self, event):   # Playwright 1.63: trang đóng websocket không kèm mã (chuyển trang) → KeyError 'code' trong on_close — vá cho test
    if self._on_page_close: self._on_page_close(event.get("code"), event.get("reason"))
    else: self._channel.send_may_fail("closeServer", None, event)
_WSR._channel_close_page = _close_page

ROOT = "http://localhost:8765/goc_tu_hoc/"
HUB, STV = ROOT + "index.html", ROOT + "tu_vung/so_tu_vung.html"
errs = []


def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c:
        errs.append(m)


sb = SB()
SBCFG = json.dumps({"url": sb.url, "key": KEY})
cur = sb.db.cursor()
cur.execute("""create or replace function public.test_rt_notify() returns trigger language plpgsql as $$
  begin perform pg_notify('gth_rt', json_build_object('type', tg_op, 'record', row_to_json(new))::text); return null; end $$;
  drop trigger if exists test_rt on public.sync_ping;
  create trigger test_rt after insert or update on public.sync_ping for each row execute function public.test_rt_notify();""")
lis = psycopg2.connect(sb.db.dsn); lis.autocommit = True; lis.cursor().execute("listen gth_rt")


def claims(tok):
    b = tok.split(".")[1]; return json.loads(base64.urlsafe_b64decode(b + "=" * (-len(b) % 4)))


class RTMock:   # máy chủ Realtime giả: một danh sách socket, gửi postgres_changes cho socket có bộ lọc user_id khớp
    def __init__(self): self.socks = []

    def handler(self, ws):
        st = {"ws": ws, "uid": None, "topic": None, "joins": [], "beats": 0, "tokens": [], "closed": False, "sent": 0, "recs": []}
        self.socks.append(st)

        def on_msg(m):
            d = json.loads(m)
            if d.get("event") == "phx_join":
                pc = d["payload"]["config"]["postgres_changes"][0]; sub = claims(d["payload"].get("access_token", "x.e30.x")).get("sub")
                good = pc == {"event": "*", "schema": "public", "table": "sync_ping", "filter": "user_id=eq." + str(sub)} and d["topic"] == "realtime:gth-" + str(sub)
                st.update(uid=sub if good else None, topic=d["topic"], jref=d["ref"]); st["joins"].append(d)
                ws.send(json.dumps({"ref": d["ref"], "event": "phx_reply", "topic": d["topic"],
                                    "payload": {"status": "ok", "response": {"postgres_changes": [dict(pc, id=7)]}} if good else {"status": "error", "response": {"reason": "bad"}}}))
                if good: ws.send(json.dumps({"ref": None, "event": "system", "topic": d["topic"], "payload": {"channel": d["topic"][9:], "extension": "postgres_changes", "message": "Subscribed to PostgreSQL", "status": "ok"}}))
            elif d.get("event") == "heartbeat":
                st["beats"] += 1; ws.send(json.dumps({"ref": d["ref"], "event": "phx_reply", "topic": "phoenix", "payload": {"status": "ok", "response": {}}}))
            elif d.get("event") == "access_token":
                st["tokens"].append(d["payload"]["access_token"])
        ws.on_message(on_msg)
        ws.on_close(lambda *a: st.update(closed=True))

    def pump(self):
        if select.select([lis], [], [], 0) == ([], [], []): return
        lis.poll()
        while lis.notifies:
            n = lis.notifies.pop(0); rec = json.loads(n.payload)["record"]
            for st in self.socks:
                if not st["closed"] and st["uid"] == rec["user_id"]:
                    st["sent"] += 1; st["recs"].append(rec)
                    st["ws"].send(json.dumps({"ref": None, "event": "postgres_changes", "topic": st["topic"], "payload": {"ids": [7], "data": {
                        "schema": "public", "table": "sync_ping", "type": "UPDATE", "commit_timestamp": rec["at"], "errors": None, "record": rec, "old_record": {}}}}))

    def live(self, uid): return [s for s in self.socks if s["uid"] == uid and not s["closed"]]


rt = RTMock()


def device(b):
    ctx = b.new_context(viewport={"width": 1200, "height": 900})
    sb.setup(ctx); ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    ctx.route_web_socket(re.compile(r".*/realtime/v1/websocket.*"), rt.handler)
    ctx.add_init_script("if (location.protocol.indexOf('http') === 0) localStorage.setItem('cloud:sbcfg', %s);" % json.dumps(SBCFG))
    pg = ctx.new_page(); pg.errs = []; pg.on("pageerror", lambda e: pg.errs.append(str(e)))
    return ctx, pg


def wait(pg, ms, until=None):
    t = time.time() + ms / 1000
    while time.time() < t:
        pg.wait_for_timeout(100); rt.pump()
        if until and _try(until): return True
    return bool(until and _try(until))


def _try(f):   # trang đang tải lại → evaluate lỗi “context destroyed”: coi như chưa xong
    try: return f()
    except Exception as e:
        if "destroyed" in str(e) or "navigation" in str(e): return False
        raise


def login(pg, create):
    pg.goto(HUB); pg.wait_for_selector("#cloudBox [data-cl=login], #cloudBox [data-cl=sync]", timeout=6000)
    pg.click("[data-cl=signup]" if create else "[data-cl=login]"); pg.wait_for_selector("#glEmail")
    pg.fill("#glEmail", "rt@test.vn"); pg.fill("#glPw", "matkhau123")
    if create: pg.fill("#glPw2", "matkhau123")
    pg.click("#gthLogin .gl-go"); wait(pg, 2500)


with sync_playwright() as p:
    b = p.chromium.launch()
    A, pa = device(b); login(pa, True); uid = sb.uid("rt@test.vn")
    pa.goto(STV); wait(pa, 3500, lambda: len(rt.live(uid)) >= 1)
    j = rt.live(uid)[-1]["joins"][-1]
    ok(len(rt.live(uid)) == 1 and j["payload"]["config"]["private"] is False and claims(j["payload"]["access_token"])["sub"] == uid, "máy A (Sổ) nối Realtime: kênh realtime:gth-<uid>, lọc sync_ping theo user_id, gửi token người dùng")
    ok(pa.evaluate("GTHCloud.rt().up"), "máy A: kênh đã sẵn sàng (phx_reply ok)")
    B, pb = device(b); login(pb, False); pb.goto(STV); wait(pb, 3500, lambda: len(rt.live(uid)) >= 2)
    ok(len(rt.live(uid)) == 2 and pb.evaluate("GTHCloud.rt().up"), "máy B (Sổ) cũng nối, mỗi tab một kết nối")

    # ---------- extension gửi từ vào hộp thư → Sổ đang mở trên cả hai máy nhận ngay, không tải lại trang ----------
    pa.evaluate("window.__keep = 1"); pb.evaluate("window.__keep = 1")
    cur.execute("insert into public.inbox (user_id, id, data) values (%s, 'rt1', %s)", (uid, json.dumps({"w": "kerfuffle", "act": "add", "ctx": "A small kerfuffle.", "t": 1})))
    got = wait(pb, 8000, lambda: pb.evaluate("!!(typeof MINE !== 'undefined' && MINE.kerfuffle)"))
    ok(got and pb.evaluate("window.__keep === 1"), "từ extension gửi vào hộp thư hiện ngay trong Sổ đang mở (không tải lại trang)")

    # ---------- máy A thêm Từ liên quan → máy B nhận ngay; A bỏ qua tín hiệu của chính nó ----------
    # chờ máy B gửi xong phần của hộp thư (stvm…) rồi mới đếm
    wait(pa, 5000); nA = pa.evaluate("GTHCloud.rt().n"); devA = pa.evaluate("GTHCloud.rt().dev"); sA = rt.live(uid)[0]; r0 = len(sA["recs"])
    pa.evaluate("async () => { const r = {syn: [{w: 'relax', vi: 'thư giãn', note: ''}], ant: [], col: [], fam: [], idi: [], at: Date.now(), m: 'rt'}; REL.unwind = r; await IDB.rput('unwind', r); markSet(RD_K, 'unwind'); GTHCloud.save(); }")
    got = wait(pb, 8000, lambda: pb.evaluate("!!(REL.unwind && REL.unwind.m === 'rt')"))
    ok(got and pb.evaluate("window.__keep === 1"), "Từ liên quan máy A vừa tạo hiện ngay ở máy B (không tải lại trang)")
    wait(pa, 1500)
    recs = sA["recs"][r0:]; mine = [r for r in recs if r["dev"] == devA]; other = [r for r in recs if r["dev"] != devA]
    ok(mine and pa.evaluate("GTHCloud.rt().n") - nA == len(other), "máy A nhận cả tín hiệu do chính nó tạo nhưng bỏ qua (%d của mình, %d của máy khác)" % (len(mine), len(other)))
    ok(any(r["what"] == "docs" for r in mine), "sync_ping ghi đúng tab + loại thay đổi (docs)")

    # ---------- tiến độ (kv) từ máy A khi máy B đang thao tác → thanh nhắc, chưa tải lại ----------
    pb.mouse.click(5, 300)   # vừa thao tác
    # 12/12/2026: thẻ ôn đi theo từng dòng (docs stvs) → máy B nhận NGAY vào bộ nhớ dù đang thao tác, không cần thanh nhắc / mở lại trang
    pa.evaluate("() => { SRS.theta = {r: 2, i: 3, e: 2.5, l: 0, d: 99999}; saveSRS(); GTHCloud.save(); }")
    got = wait(pb, 10000, lambda: pb.evaluate("!!(SRS.theta && SRS.theta.r === 2)"))
    ok(got and pb.evaluate("window.__keep === 1"), "thẻ ôn của máy A tới máy B ngay (từng dòng), máy B đang thao tác không bị mở lại trang")
    # ⚡ khoá khác của Sổ (nghĩa sửa stv:fix) → cũng cập nhật tại chỗ: vào bộ nhớ, không thanh nhắc, không mở lại trang
    k0 = pb.evaluate("WORDS[3].k")
    pa.evaluate("k => { FIX[k] = {v: {0: 'nghĩa sửa từ máy A'}, at: Date.now()}; put('fix', FIX); GTHCloud.save(); }", k0)
    got = wait(pb, 10000, lambda: pb.evaluate("k => !!(FIX[k] && KEY[k].s[0][2] === 'nghĩa sửa từ máy A')", k0))
    ok(got and pb.evaluate("window.__keep === 1") and pb.locator("#cloudRT").count() == 0, "⚡ nghĩa sửa trên máy A hiện ngay ở máy B (bộ nhớ + thẻ từ), không thanh nhắc, không mở lại trang")
    pb.goto(STV + "#/w/" + k0); pb.wait_for_timeout(800); pb.evaluate("window.__keep = 1"); pb.focus("#qs") if pb.locator("#qs").count() else None
    pa.evaluate("k => { FIX[k] = {v: {0: 'nghĩa lần hai'}, at: Date.now()}; put('fix', FIX); GTHCloud.save(); }", k0)
    got = wait(pb, 10000, lambda: pb.evaluate("k => KEY[k].s[0][2] === 'nghĩa lần hai'", k0))
    typing = "nghĩa lần hai" not in pb.inner_text("#app")
    pb.evaluate("document.activeElement && document.activeElement.blur()"); wait(pb, 800)
    ok(got and pb.evaluate("window.__keep === 1") and "nghĩa lần hai" in pb.inner_text("#app"), "trang từ đang mở: nhận nghĩa mới, vẽ lại tại chỗ%s" % (" (chờ bỏ con trỏ khỏi ô nhập)" if typing else ""))
    pb.goto(STV); wait(pb, 2500, lambda: pb.evaluate("typeof GTHCloud !== 'undefined' && GTHCloud.rt().up")); pb.evaluate("window.__keep = 1")
    # trang KHÔNG tự cập nhật được (giả lập: tắt GTH_CLOUD_LIVE, như các khoá học khác) → vẫn thanh nhắc như cũ
    pb.evaluate("window.GTH_CLOUD_LIVE = () => false"); pb.mouse.click(5, 300)
    pa.evaluate("() => { const s = JSON.parse(localStorage.getItem('stv:fix') || '{}'); s.zeta = {v: {0: 'nghĩa sửa'}, at: Date.now()}; localStorage.setItem('stv:fix', JSON.stringify(s)); GTHCloud.save(); }")
    got = wait(pb, 8000, lambda: pb.locator("#cloudRT").count() > 0)
    ok(got and pb.evaluate("window.__keep === 1") and "zeta" not in (pb.evaluate("localStorage.getItem('stv:fix')") or ""), "máy B đang thao tác: hiện thanh “Máy khác vừa lưu tiến độ mới”, chưa tải lại / chưa kéo")
    pb.click("#cloudRT button")
    got = wait(pb, 8000, lambda: pb.evaluate("typeof window.__keep === 'undefined' && document.readyState === 'complete'"))
    wait(pb, 1500)
    ok(got and "zeta" in (pb.evaluate("localStorage.getItem('stv:fix')") or ""), "bấm “Cập nhật ngay” → kéo tiến độ mới + mở lại trang")
    wait(pb, 3000, lambda: pb.evaluate("typeof GTHCloud !== 'undefined' && GTHCloud.rt().up"))
    ok(pb.evaluate("GTHCloud.rt().up"), "sau khi mở lại, máy B nối Realtime lại")

    # ---------- máy B rảnh 30 giây → tự cập nhật; token hết hạn → gửi access_token mới ở heartbeat ----------
    pb.evaluate("window.__keep = 2; const a = JSON.parse(localStorage.getItem('cloud:auth')); a.exp = 0; localStorage.setItem('cloud:auth', JSON.stringify(a))")
    pa.evaluate("() => { const s = JSON.parse(localStorage.getItem('stv:srs') || '{}'); s.eta = {r: 2, i: 3, e: 2.5, l: 0, d: 99999}; localStorage.setItem('stv:srs', JSON.stringify(s)); GTHCloud.save(); }")
    got = wait(pb, 45000, lambda: "eta" in (pb.evaluate("localStorage.getItem('stv:srs')") or ""))
    wait(pb, 2000)
    # 12/12/2026: thẻ ôn giờ còn đi theo từng dòng (docs stvs, stv_sync.js) → máy B nhận ngay qua tín hiệu docs, gộp vào bộ nhớ, KHÔNG cần mở lại trang
    ok(got and pb.evaluate("SRS.eta && SRS.eta.r === 2"), "máy B nhận tiến độ mới của máy A (thẻ ôn từng dòng: ngay trong bộ nhớ, không cần mở lại trang)")
    wait(pb, 40000, lambda: sum(s["beats"] for s in rt.socks if s["uid"] == uid) >= 1 and len([t for s in rt.socks if s["uid"] == uid for t in s["tokens"]]) >= 1)   # heartbeat 25 giây
    toks = [t for s in rt.socks if s["uid"] == uid for t in s["tokens"]]
    beats = sum(s["beats"] for s in rt.socks if s["uid"] == uid)
    ok(beats >= 1, "heartbeat 25 giây (%d lần)" % beats)
    ok(len(toks) >= 1 and claims(toks[-1])["sub"] == uid, "token hết hạn → làm mới rồi gửi access_token cho kênh (%d lần)" % len(toks))

    # ---------- máy chủ đóng kết nối → nối lại, rồi Sổ kéo bù phần có thể đã lỡ ----------
    wait(pb, 2500, lambda: pb.evaluate("typeof GTHCloud !== 'undefined' && GTHCloud.rt().up"))
    before = len([s for s in rt.socks if s["uid"] == uid])
    victim = [x for x in rt.live(uid) if x["recs"] is not None][-1]
    victim["ws"].close(); victim["closed"] = True
    cur.execute("insert into public.inbox (user_id, id, data) values (%s, 'rt2', %s)", (uid, json.dumps({"w": "brouhaha", "act": "add", "ctx": "", "t": 2})))
    rt.pump()   # tín hiệu này rơi vào lúc mất kết nối của tab vừa bị đóng
    def inbox_left():
        c3 = sb.db.cursor(); c3.execute("select count(*) from public.inbox where user_id = %s", (uid,)); return c3.fetchone()[0]
    got = wait(pb, 15000, lambda: len([s for s in rt.socks if s["uid"] == uid]) > before and inbox_left() == 0 and (pb.evaluate("!!MINE.brouhaha") or pa.evaluate("!!MINE.brouhaha")))
    ok(got and len(rt.live(uid)) == 2, "mất kết nối → tự nối lại (vẫn 2 kết nối); từ gửi vào hộp thư lúc đó vẫn được Sổ nhận (một trang nhận, trang kia nhận qua tiến độ)")

    # ---------- mở lại Sổ không sửa gì → máy kia không nhắc; chỉ số liệu tóm tắt đổi → kéo im lặng (người dùng báo 10/12/2026) ----------
    wait(pa, 4000); wait(pb, 4000)
    def sum_at():
        c4 = sb.db.cursor(); c4.execute("select updated_at from public.kv where user_id = %s and k = 'stv:summary'", (uid,)); r = c4.fetchone(); return r and r[0]
    pa.evaluate("window.__keep = 3"); pa.mouse.click(5, 300)
    pb.reload(); wait(pb, 7000); wait(pa, 3000); s0 = sum_at()   # lần mở này có thể cập nhật tóm tắt (từ hộp thư vừa thêm chưa được tính) — tín hiệu “im lặng”
    pb.reload(); wait(pb, 7000); wait(pa, 3000)
    ok(sum_at() == s0, "mở lại Sổ không sửa gì → không ghi lại stv:summary")
    ok(pa.locator("#cloudRT").count() == 0 and pa.evaluate("window.__keep === 3"), "máy kia không hiện “Máy khác vừa lưu…”, không tải lại")
    tot = pa.evaluate("JSON.parse(localStorage.getItem('stv:summary')).total"); pa.mouse.click(5, 300)
    pb.evaluate("() => { const s = JSON.parse(localStorage.getItem('stv:summary')); s.total += 5; localStorage.setItem('stv:summary', JSON.stringify(s)); GTHCloud.save(); }")
    got = wait(pa, 9000, lambda: pa.evaluate("JSON.parse(localStorage.getItem('stv:summary')).total") == tot + 5)
    ok(got and pa.locator("#cloudRT").count() == 0 and pa.evaluate("window.__keep === 3"), "chỉ số liệu tóm tắt (stv:summary) đổi → máy kia kéo về im lặng, không nhắc, không tải lại")
    pa.goto(HUB); wait(pa, 3000, lambda: pa.evaluate("GTHCloud.rt().up")); pa.evaluate("window.__keep = 4"); pa.mouse.click(5, 300)
    pb.evaluate("() => { const s = JSON.parse(localStorage.getItem('stv:srs') || '{}'); s.theta = {r: 2, i: 3, e: 2.5, l: 0, d: 99999}; localStorage.setItem('stv:srs', JSON.stringify(s)); GTHCloud.save(); }")
    got = wait(pa, 9000, lambda: "theta" in (pa.evaluate("localStorage.getItem('stv:srs')") or ""))
    ok(got and pa.locator("#cloudRT").count() == 0 and pa.evaluate("window.__keep === 4"), "trang tổng: tiến độ mới từ máy khác kéo về im lặng + vẽ lại, không tải lại trang")

    # ---------- đăng xuất → ngắt Realtime ----------
    pa.goto(HUB); wait(pa, 2500, lambda: pa.evaluate("GTHCloud.rt().up"))
    pa.click("[data-cl=out]"); wait(pa, 800)
    ok(not pa.evaluate("GTHCloud.rt().up") and pa.locator("#cloudBox [data-cl=login]").count() == 1, "đăng xuất → ngắt Realtime")
    for g, n in ((pa, "A"), (pb, "B")):
        ok(not g.errs, "máy %s không lỗi JS (%s)" % (n, g.errs[:2]))
    b.close()

print("\n%d lỗi" % len(errs))
sys.exit(1 if errs else 0)
