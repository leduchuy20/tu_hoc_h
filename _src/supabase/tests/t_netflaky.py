"""Test ☁️ khi mạng chập chờn (13/12/2026, người dùng báo: ôn nhiều thì nhãn hiện “Offline · 43 chưa lưu”, lưu chậm).
Log Supabase: không yêu cầu nào lỗi ở máy chủ → yêu cầu đứt ở phía máy. Sửa trong cloud.js: gửi lại 1 lần sau 1,5 giây,
nhãn “Mạng chập chờn” (chỉ mất mạng thật mới “Offline”), thử lại 5 → 60 giây. Dùng chung khung của t_realtime.py."""
import sys, os, json, time
HERE0 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE0)
src = open(os.path.join(HERE0, "t_realtime.py"), encoding="utf-8").read()
exec(compile(src.split("with sync_playwright() as p:")[0], "rt_head", "exec"))
BADGE = "(document.getElementById('cloudBadge') || {}).textContent || ''"
def until(pg, ms, fn):
    t = time.time() + ms / 1000
    while time.time() < t:
        rt.pump()
        if fn(): return True
        pg.wait_for_timeout(100)
    return False
with sync_playwright() as p:
    b = p.chromium.launch()
    A, pa = device(b); login(pa, True); uid = sb.uid("rt@test.vn")
    pa.goto(STV); wait(pa, 4000)
    ok(until(pa, 8000, lambda: "Đã lưu" in pa.evaluate(BADGE)), "mở Sổ: nhãn Đã lưu (%s)" % pa.evaluate(BADGE))
    rev = lambda: (cur.execute("select rev from kv where user_id=%s and k='stv:log'", (uid,)), (cur.fetchone() or [0])[0])[1]
    # 1) đứt MỘT lần → tự gửi lại, không hiện cảnh báo
    n = {"c": 0}
    def once(route):
        n["c"] += 1
        if n["c"] == 1: route.abort("connectionreset")
        else: route.fallback()   # chuyển cho route của context (Supabase giả trong sb.setup)
    pa.route("**/rest/v1/rpc/kv_put*", once); r0 = rev(); seen = set()
    pa.evaluate("logRate(3, false, 1000)")
    t = time.time() + 12
    while time.time() < t and rev() == r0: seen.add(pa.evaluate(BADGE)[:30]); rt.pump(); pa.wait_for_timeout(100)
    ok(rev() > r0 and n["c"] >= 2, "đứt 1 lần: tự gửi lại, lên mây (lần gọi %d)" % n["c"])
    ok(not any("chập chờn" in s or "Offline" in s or "Lỗi" in s for s in seen), "đứt 1 lần: không hiện cảnh báo (%s)" % sorted(seen))
    pa.unroute("**/rest/v1/rpc/kv_put*")
    until(pa, 6000, lambda: "Đã lưu" in pa.evaluate(BADGE))
    # 2) đứt liên tục → “Mạng chập chờn”, không phải “Offline”; mạng ổn lại → tự lưu trong ≤ ~7 giây
    pa.route("**/rest/v1/rpc/kv_put*", lambda route: route.abort("connectionreset")); r0 = rev()
    pa.evaluate("logRate(3, false, 1000)")
    ok(until(pa, 15000, lambda: "chập chờn" in pa.evaluate(BADGE)), "đứt liên tục: nhãn “Mạng chập chờn” (%s)" % pa.evaluate(BADGE))
    ok("Offline" not in pa.evaluate(BADGE), "không gọi là Offline khi máy vẫn có mạng")
    pa.click("#cloudBadge"); pa.wait_for_timeout(300)
    pop = pa.evaluate("(document.getElementById('cloudPop') || {}).textContent || ''")
    ok("Mạng chập chờn" in pop and "tự gửi lại" in pop, "bảng nhỏ giải thích + giờ gửi lại (%s)" % pop[:120])
    pa.keyboard.press("Escape")
    pa.unroute("**/rest/v1/rpc/kv_put*"); t0 = time.time()
    ok(until(pa, 9000, lambda: rev() > r0), "mạng ổn lại: tự gửi lên mây sau %.1f giây (trước đây chờ 30 giây)" % (time.time() - t0))
    ok(until(pa, 5000, lambda: "Đã lưu" in pa.evaluate(BADGE)), "nhãn về Đã lưu (%s)" % pa.evaluate(BADGE))
    # 3) mất mạng thật → “Offline”; có mạng lại → gửi ngay
    A.set_offline(True); pa.evaluate("logRate(3, false, 1000)"); r0 = rev()
    ok(until(pa, 6000, lambda: "Offline" in pa.evaluate(BADGE)), "mất mạng thật: nhãn Offline (%s)" % pa.evaluate(BADGE))
    A.set_offline(False)
    ok(until(pa, 8000, lambda: rev() > r0), "có mạng lại: tự gửi lên mây")
    ok(not pa.errs, "không lỗi JS " + str(pa.errs[:2]))
    b.close()
print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT"); sys.exit(1 if errs else 0)
