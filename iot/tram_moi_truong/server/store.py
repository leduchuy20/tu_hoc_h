# Lưu dữ liệu chuỗi thời gian vào SQLite: một file, không cần cài máy chủ CSDL.
import json
import sqlite3
import threading
import time
from pathlib import Path

SCHEMA = """
CREATE TABLE IF NOT EXISTS readings(
  id INTEGER PRIMARY KEY, device TEXT NOT NULL, ts REAL NOT NULL, received REAL NOT NULL,
  boot INTEGER, seq INTEGER, up INTEGER, t REAL, h REAL, lux REAL, co2 REAL, fan INTEGER, late INTEGER DEFAULT 0,
  UNIQUE(device, boot, seq));
CREATE INDEX IF NOT EXISTS ix_readings ON readings(device, ts);
CREATE TABLE IF NOT EXISTS devices(
  device TEXT PRIMARY KEY, online INTEGER, fw TEXT, last_seen REAL, mode TEXT, fan INTEGER, interval INTEGER);
CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY, device TEXT, ts REAL, kind TEXT, data TEXT);
CREATE TABLE IF NOT EXISTS alerts(
  id INTEGER PRIMARY KEY, device TEXT, code TEXT, level TEXT, msg TEXT, ts REAL, cleared REAL);
"""
METRICS = ("t", "h", "lux", "co2")


class Store:
    def __init__(self, path):
        if path != ":memory:":
            Path(path).parent.mkdir(parents=True, exist_ok=True)
        self.db = sqlite3.connect(path, check_same_thread=False)
        self.db.row_factory = sqlite3.Row
        self.db.execute("PRAGMA journal_mode=WAL") if path != ":memory:" else None
        self.db.executescript(SCHEMA)
        self.lock = threading.Lock()

    def _w(self, sql, args=()):
        with self.lock:
            cur = self.db.execute(sql, args)
            self.db.commit()
            return cur

    def _r(self, sql, args=()):
        with self.lock:
            return [dict(r) for r in self.db.execute(sql, args).fetchall()]

    # ---------- ghi ----------
    def add_reading(self, device, msg, received=None):
        """Trả về False nếu là bản trùng (gửi lại do QoS 1 / đệm khi mất mạng)."""
        received = received or time.time()
        ts = msg.get("ts")
        if not isinstance(ts, (int, float)) or abs(ts - received) > 3 * 86400:
            ts = received                    # thiết bị chưa đồng bộ giờ: dùng giờ server nhận được
        cur = self._w("INSERT OR IGNORE INTO readings(device,ts,received,boot,seq,up,t,h,lux,co2,fan,late) "
                      "VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
                      (device, ts, received, msg.get("boot"), msg.get("seq"), msg.get("up"), msg.get("t"), msg.get("h"),
                       msg.get("lux"), msg.get("co2"), msg.get("fan"), int(bool(msg.get("late")))))
        self.touch(device, mode=msg.get("mode"), fan=msg.get("fan"))
        return cur.rowcount == 1

    def touch(self, device, **kw):
        self._w("INSERT OR IGNORE INTO devices(device, online) VALUES(?, 1)", (device,))
        sets, args = ["last_seen=?"], [time.time()]
        for k in ("online", "fw", "mode", "fan", "interval"):
            if kw.get(k) is not None:
                sets.append(k + "=?")
                args.append(kw[k])
        self._w("UPDATE devices SET %s WHERE device=?" % ",".join(sets), (*args, device))

    def set_online(self, device, online, fw=None):
        self._w("INSERT OR IGNORE INTO devices(device) VALUES(?)", (device,))
        self._w("UPDATE devices SET online=?, fw=COALESCE(?, fw) WHERE device=?", (int(online), fw, device))

    def add_event(self, device, kind, data, ts=None):
        self._w("INSERT INTO events(device,ts,kind,data) VALUES(?,?,?,?)",
                (device, ts or time.time(), kind, json.dumps(data, ensure_ascii=False)))

    def open_alert(self, device, code, level, msg):
        self._w("INSERT INTO alerts(device,code,level,msg,ts) VALUES(?,?,?,?,?)", (device, code, level, msg, time.time()))

    def clear_alert(self, device, code):
        self._w("UPDATE alerts SET cleared=? WHERE device=? AND code=? AND cleared IS NULL", (time.time(), device, code))

    # ---------- đọc ----------
    def devices(self):
        out = []
        for d in self._r("SELECT * FROM devices ORDER BY device"):
            last = self._r("SELECT * FROM readings WHERE device=? ORDER BY ts DESC LIMIT 1", (d["device"],))
            d["last"] = last[0] if last else None
            d["alerts"] = self._r("SELECT COUNT(*) n FROM alerts WHERE device=? AND cleared IS NULL", (d["device"],))[0]["n"]
            out.append(d)
        return out

    def series(self, device, metric, minutes=60, bucket=60):
        """Gộp theo khung `bucket` giây: trung bình / nhỏ nhất / lớn nhất. Vẽ 1 giờ không cần 360 điểm thô."""
        if metric not in METRICS:
            raise ValueError(metric)
        since = time.time() - minutes * 60
        return self._r(f"SELECT CAST(ts/{int(bucket)} AS INTEGER)*{int(bucket)} AS ts, ROUND(AVG({metric}),2) AS avg, "
                       f"MIN({metric}) AS min, MAX({metric}) AS max, COUNT(*) AS n FROM readings "
                       f"WHERE device=? AND ts>=? AND {metric} IS NOT NULL GROUP BY 1 ORDER BY 1", (device, since))

    def alerts(self, active_only=False, limit=50):
        where = "WHERE cleared IS NULL" if active_only else ""
        return self._r(f"SELECT * FROM alerts {where} ORDER BY ts DESC LIMIT ?", (limit,))

    def events(self, device=None, limit=50):
        if device:
            return self._r("SELECT * FROM events WHERE device=? ORDER BY ts DESC LIMIT ?", (device, limit))
        return self._r("SELECT * FROM events ORDER BY ts DESC LIMIT ?", (limit,))

    def readings(self, device, limit=10000):
        return self._r("SELECT ts,seq,t,h,lux,co2,fan,late FROM readings WHERE device=? ORDER BY ts LIMIT ?", (device, limit))

    def gaps(self, device):
        """Đếm bản tin bị mất dựa trên số thứ tự seq (trong cùng một lần khởi động)."""
        rows = self._r("SELECT boot, MIN(seq) a, MAX(seq) b, COUNT(*) n FROM readings WHERE device=? AND seq IS NOT NULL "
                       "GROUP BY boot", (device,))
        got = sum(r["n"] for r in rows)
        lost = sum(r["b"] - r["a"] + 1 - r["n"] for r in rows)   # mỗi lần khởi động: seq phải liền mạch a..b
        return {"received": got, "lost": lost, "boots": len(rows)}
