"""Test 📊 số lượt ôn hôm nay (stv:log) khi hai máy cùng ôn (12/12/2026, người dùng báo: lúc đồng bộ số tụt rồi mới tăng lại).
Nguyên nhân: cloud.js gộp nông — trùng ngày thì lấy nguyên một bên → mất số của máy kia (có lúc mất hẳn). Dùng chung khung của t_realtime.py."""
import sys, os, json, time
HERE0 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE0)
src = open(os.path.join(HERE0, "t_realtime.py"), encoding="utf-8").read()
head = src.split("with sync_playwright() as p:")[0]
exec(compile(head, "rt_head", "exec"))
CNT = "(() => { try { return dayAgg(today()) ? dayAgg(today()).r : 0 } catch (e) { return -1 } })()"
LSC = "(() => { const L = JSON.parse(localStorage.getItem('stv:log') || '{}'); const e = L[today()] || {}; return Object.values(e).reduce((s, x) => s + (x.r || 0), 0); })()"
def sample(pg, ms, tag):
    seq = []; t = time.time() + ms / 1000
    while time.time() < t:
        rt.pump()
        try: v = pg.evaluate("[%s, %s]" % (CNT, LSC))
        except Exception as e: v = ["ERR", str(e)[:40]]
        if not seq or seq[-1][1] != v: seq.append((round(time.time() % 1000, 2), v))
        pg.wait_for_timeout(60)
    print(tag, seq); vals = [v[0] for _, v in seq if isinstance(v[0], int)]
    ok(all(b >= a for a, b in zip(vals, vals[1:])), tag + ": số chỉ tăng, không tụt giữa chừng " + str(vals)); return seq
with sync_playwright() as p:
    b = p.chromium.launch()
    A, pa = device(b); login(pa, True); uid = sb.uid("rt@test.vn")
    pa.goto(STV); wait(pa, 3500, lambda: len(rt.live(uid)) >= 1)
    B, pb = device(b); login(pb, False); pb.goto(STV); wait(pb, 3500, lambda: len(rt.live(uid)) >= 2)
    # cả hai đã ôn trong ngày
    pa.evaluate("() => { for (let i = 0; i < 20; i++) logRate(3, false, 1000); }"); wait(pa, 4000)
    pb.evaluate("() => { for (let i = 0; i < 10; i++) logRate(3, false, 1000); }"); wait(pb, 6000)
    sample(pb, 3000, "B sau khi ổn định")
    # 1) A ôn thêm 6 thẻ, B đứng yên ở Tổng quan
    pa.evaluate("() => { for (let i = 0; i < 6; i++) logRate(3, false, 1000); }")
    sample(pb, 12000, "1) A ôn 6, B xem")
    # 2) B ôn 3 thẻ ngay khi A ôn 2 thẻ
    pa.evaluate("() => { for (let i = 0; i < 2; i++) logRate(3, false, 1000); }")
    pb.evaluate("() => { for (let i = 0; i < 3; i++) logRate(3, false, 1000); }")
    sample(pb, 12000, "2) cùng lúc"); print("2) A thấy", pa.evaluate("[%s,%s]" % (CNT, LSC)))
    # 3) B tải lại trang (đồng bộ đầy đủ khi mở)
    pa.evaluate("() => { for (let i = 0; i < 4; i++) logRate(3, false, 1000); }"); wait(pa, 300)
    pb.goto(STV); sample(pb, 10000, "3) B mở lại trang")
    # 4) B quay lại tab (visible) sau khi A ôn
    pa.evaluate("() => { for (let i = 0; i < 5; i++) logRate(3, false, 1000); }")
    pb.evaluate("GTHCloud.sync && GTHCloud.sync()") 
    sample(pb, 10000, "4) B bấm đồng bộ")
    D = "JSON.stringify(Object.fromEntries(Object.entries((JSON.parse(localStorage.getItem('stv:log')||'{}'))[today()]||{}).map(([k,v])=>[k,v.r])))"
    print("A dev", pa.evaluate("devId()"), pa.evaluate(D), "B dev", pb.evaluate("devId()"), pb.evaluate(D))
    cur.execute("select v from kv where user_id=%s and k='stv:log'", (uid,)); print("mây", {k: {d: x["r"] for d, x in v.items()} for k, v in json.loads(cur.fetchone()[0]).items()})
    ok(pa.evaluate(CNT) == 50 and pb.evaluate(CNT) == 50, "cuối cùng hai máy đều 50 lượt = 37 (A) + 13 (B), không mất lượt nào")
    cur.execute("select v from kv where user_id=%s and k='stv:log'", (uid,)); day = list(json.loads(cur.fetchone()[0]).values())[-1]
    ok(sorted(x["r"] for x in day.values()) == [13, 37] and all(sum(x["q"]) == x["r"] for x in day.values()), "trên mây: mỗi máy giữ đủ số của mình, [Quên, Khó, Nhớ, Dễ] khớp")
    ok(not pa.errs and not pb.errs, "không lỗi JS " + str((pa.errs + pb.errs)[:2]))
    b.close()
print("\n%d lỗi" % len(errs) if errs else "\nTẤT CẢ ĐẠT"); sys.exit(1 if errs else 0)
