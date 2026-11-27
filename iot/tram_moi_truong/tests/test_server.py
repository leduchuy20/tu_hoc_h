import time
from store import Store
from rules import Rules


def test_store_bo_ban_trung_va_dem_ban_mat():
    s = Store(":memory:")
    msg = lambda seq, boot=7: {"seq": seq, "boot": boot, "up": seq * 10, "t": 25.0, "h": 60, "lux": 300, "co2": 800, "fan": 0}
    assert s.add_reading("a", msg(1))
    assert not s.add_reading("a", msg(1))            # QoS 1 gửi lại → không lưu 2 lần
    for q in (2, 3, 6):
        s.add_reading("a", msg(q))
    s.add_reading("a", msg(1, boot=9))               # khởi động lại: seq bắt đầu lại từ 1, không phải trùng
    assert s.gaps("a") == {"received": 5, "lost": 2, "boots": 2}


def test_store_gio_thiet_bi_sai_thi_dung_gio_server():
    s = Store(":memory:")
    now = time.time()
    s.add_reading("a", {"seq": 1, "ts": 12345}, received=now)
    assert abs(s.readings("a")[0]["ts"] - now) < 1


def test_series_gop_theo_khung():
    s = Store(":memory:")
    now = time.time()
    for i in range(12):
        s.add_reading("a", {"seq": i + 1, "boot": 1, "t": 20 + i % 2, "ts": now - 600 + i * 50})
    pts = s.series("a", "t", minutes=15, bucket=300)
    assert sum(p["n"] for p in pts) == 12 and all(20 <= p["avg"] <= 21 for p in pts)


def test_rules_co_tre_va_khong_bao_lap():
    r = Rules(offline_after_s=30, quiet_s=300)
    t0 = 1000.0
    out = r.on_reading("a", {"t": 32.5}, now=t0)
    assert [(x["type"], x["code"], x["notify"]) for x in out if x["type"] == "open"] == [("open", "nong", True)]
    assert not [x for x in r.on_reading("a", {"t": 31.0}, now=t0 + 10) if x["code"] == "nong"]   # giữa 2 ngưỡng: giữ nguyên
    assert [x["code"] for x in r.on_reading("a", {"t": 30.0}, now=t0 + 20) if x["type"] == "clear"] == ["nong"]
    again = [x for x in r.on_reading("a", {"t": 32.1}, now=t0 + 60) if x["code"] == "nong"]
    assert again[0]["notify"] is False                 # vừa báo cách đây 1 phút: ghi nhận nhưng không nhắn lại


def test_rules_offline_bang_lwt_va_bang_im_lang():
    r = Rules(offline_after_s=30)
    r.on_reading("a", {"t": 25}, now=0)
    assert r.on_status("a", False, now=5)[0]["code"] == "offline"
    assert r.on_status("a", True, now=8)[0]["type"] == "clear"
    assert [x["code"] for x in r.tick(now=60)] == ["offline"]


def test_rules_cam_bien_im_3_lan():
    r = Rules()
    codes = [[x["code"] for x in r.on_reading("a", {"t": None}, now=i) if x["type"] == "open"] for i in range(3)]
    assert codes == [[], [], ["cam_bien"]]
