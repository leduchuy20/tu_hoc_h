"""Supabase giả lập cho Playwright (giai đoạn 2, 09/12/2026).
- /rest/v1/*  → chuyển thẳng tới PostgREST THẬT chạy cục bộ (Postgres có shim.sql + schema.sql), nên truy vấn, RLS, RPC giống hệt Supabase.
- /auth/v1/*  → GoTrue giả (Python): signup, token (password / refresh_token, refresh token dùng một lần), user, recover, resend, logout,
  factors (TOTP: enroll / challenge / verify → phiên aal2 / xoá), link trong thư (link_for → #access_token=…&type=signup|recovery).
  Token là JWT HS256 ký bằng cùng jwt-secret với PostgREST → auth.uid() / auth.jwt() trong Postgres chạy đúng.
Dựng môi trường: xem _src/supabase/README.md (mục “Chạy test giai đoạn 2”)."""
import base64, hashlib, hmac, itertools, json, secrets, struct, time, urllib.error, urllib.request, uuid

import psycopg2

SECRET = "gth-test-secret-0123456789abcdef0123456789"
REF = "gthtest"
KEY = "sb_publishable_TESTKEY"


def b64(b):
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


def totp(key, t=None, step=0):   # mã TOTP 6 số (RFC 6238)
    k = base64.b32decode(key.upper() + "=" * (-len(key) % 8)); c = int((t or time.time()) // 30) + step
    h = hmac.new(k, struct.pack(">Q", c), hashlib.sha1).digest(); o = h[-1] & 15
    return "%06d" % ((struct.unpack(">I", h[o:o + 4])[0] & 0x7fffffff) % 1000000)


def jwt(claims):
    h = b64(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    p = b64(json.dumps(claims).encode())
    s = b64(hmac.new(SECRET.encode(), (h + "." + p).encode(), hashlib.sha256).digest())
    return h + "." + p + "." + s


class SB:
    def __init__(self, rest="http://127.0.0.1:3555", dsn="host=/tmp port=5544 user=postgres dbname=sbtest", autoconfirm=True, ttl=3600):
        self.url = "https://%s.supabase.co" % REF
        self.rest, self.autoconfirm, self.ttl = rest, autoconfirm, ttl
        self.users = {}          # email → {id, pw, confirmed}
        self.refresh = {}        # refresh token → [uid, đã dùng?, aal]
        self.factors = {}        # id → {uid, secret, status, name}
        self.challenges = {}     # id → factor id
        self.calls = []          # (method, path, query) mọi request
        self.mails = []
        self.down = False        # True → mọi request trả 503 (giả máy chủ lỗi)
        self.deny = False        # True → mọi /rest/v1 trả 403 42501 (giả RLS từ chối)
        self.n = itertools.count(1)
        self.db = psycopg2.connect(dsn); self.db.autocommit = True
        cur = self.db.cursor()   # mỗi lần tạo SB = database sạch
        cur.execute("truncate public.kv, public.docs, public.inbox; delete from auth.mfa_factors; delete from auth.users")

    # ---------- tiện ích ----------
    H = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*",
         "access-control-expose-headers": "content-range", "content-type": "application/json"}

    def ok(self, route, body, st=200):
        route.fulfill(status=st, headers=self.H, body=json.dumps(body))

    def err(self, route, st, code, msg):
        self.ok(route, {"code": st, "error_code": code, "msg": msg}, st)

    def session(self, u, aal="aal1"):
        rt = "rt-%d-%s" % (next(self.n), uuid.uuid4().hex[:8])
        self.refresh[rt] = [u["id"], False, aal]
        now = int(time.time())
        tok = jwt({"sub": u["id"], "email": u["email"], "role": "authenticated", "aal": aal, "aud": "authenticated", "iat": now, "exp": now + self.ttl})
        return {"access_token": tok, "token_type": "bearer", "expires_in": self.ttl, "expires_at": now + self.ttl, "refresh_token": rt, "user": self.user_json(u)}

    def user_json(self, u):
        j = {"id": u["id"], "aud": "authenticated", "role": "authenticated", "email": u["email"],
             "email_confirmed_at": "2026-12-09T10:00:00Z" if u["confirmed"] else None}
        fs = [{"id": i, "friendly_name": f["name"], "factor_type": "totp", "status": f["status"], "created_at": "2026-12-09T10:00:00Z"} for i, f in self.factors.items() if f["uid"] == u["id"]]
        if fs:
            j["factors"] = fs   # GoTrue bỏ trường factors khi rỗng
        return j

    def verified(self, uid):
        return [i for i, f in self.factors.items() if f["uid"] == uid and f["status"] == "verified"]

    def link_for(self, email, typ):   # đoạn # mà Supabase gắn vào redirect_to khi người dùng bấm link trong thư
        u = self.users[email]
        if typ == "signup":
            u["confirmed"] = True
        s = self.session(u)
        return "#access_token=%s&expires_at=%d&expires_in=%d&refresh_token=%s&token_type=bearer&type=%s" % (s["access_token"], s["expires_at"], s["expires_in"], s["refresh_token"], typ)

    def claims(self, req):
        a = req.headers.get("authorization", "")
        try:
            p = json.loads(base64.urlsafe_b64decode(a[7:].split(".")[1] + "==="))
            return p if p.get("exp", 0) > time.time() else {}
        except Exception:
            return {}

    def uid_of(self, req):
        a = req.headers.get("authorization", "")
        if not a.startswith("Bearer ") or a[7:] == KEY:
            return None
        try:
            p = json.loads(base64.urlsafe_b64decode(a[7:].split(".")[1] + "==="))
            return p["sub"] if p.get("exp", 0) > time.time() else None
        except Exception:
            return None

    def revoke(self, uid):   # thu hồi mọi phiên của người dùng (đổi mật khẩu / bật 2 bước ở máy khác): refresh token không dùng được nữa
        for rt, x in self.refresh.items():
            if x[0] == uid:
                x[1] = True

    def uid(self, email):
        return self.users[email]["id"]

    def kv(self, uid):   # đọc thẳng bảng kv của một người dùng (cho test)
        c = self.db.cursor(); c.execute("select k, v, h, rev from public.kv where user_id = %s", (uid,))
        return {r[0]: {"v": r[1], "h": r[2], "rev": r[3]} for r in c.fetchall()}

    def docs(self, uid, coll):
        c = self.db.cursor(); c.execute("select id, v, del from public.docs where user_id = %s and coll = %s", (uid, coll))
        return {r[0]: {"v": r[1], "del": r[2]} for r in c.fetchall()}

    # ---------- Playwright ----------
    def setup(self, ctx):
        ctx.route(self.url + "/**", self.handle)

    def handle(self, route):
        req = route.request
        if req.method == "OPTIONS":
            return route.fulfill(status=204, headers=self.H)
        path = req.url[len(self.url):]
        p, _, q = path.partition("?")
        self.calls.append((req.method, p, q))
        if self.down:
            return self.ok(route, {"message": "upstream down"}, 503)
        if req.headers.get("apikey") != KEY:
            return self.ok(route, {"message": "Invalid API key"}, 401)
        if p.startswith("/auth/v1/"):
            return self.auth(route, req, p[9:], q)
        if self.deny and p.startswith("/rest/v1/"):
            return self.ok(route, {"code": "42501", "message": "permission denied for table kv", "details": None, "hint": None}, 403)
        if p.startswith("/rest/v1/"):
            return self.forward(route, req, p[8:], q)
        self.ok(route, {"message": "not found"}, 404)

    def forward(self, route, req, p, q):
        h = {"Content-Type": req.headers.get("content-type", "application/json")}
        for k in ("prefer", "range", "accept", "x-client-info"):   # x-client-info: mã tab → trigger sync_ping (Realtime)
            if req.headers.get(k):
                h[k.title()] = req.headers[k]
        a = req.headers.get("authorization", "")
        if a.startswith("Bearer ") and a[7:] != KEY:
            h["Authorization"] = a          # PostgREST tự kiểm tra chữ ký / hạn của JWT
        r = urllib.request.Request(self.rest + p + ("?" + q if q else ""), data=req.post_data_buffer if req.method in ("POST", "PATCH", "PUT", "DELETE") and req.post_data_buffer else None, method=req.method, headers=h)
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        try:
            resp = opener.open(r, timeout=30); st, body, rh = resp.status, resp.read(), dict(resp.headers)
        except urllib.error.HTTPError as e:
            st, body, rh = e.code, e.read(), dict(e.headers)
        hh = dict(self.H); hh["access-control-expose-headers"] = "content-range, date"
        if rh.get("Date"):
            hh["date"] = rh["Date"]
        if rh.get("Content-Range"):
            hh["content-range"] = rh["Content-Range"]
        route.fulfill(status=st, headers=hh, body=body)

    def auth(self, route, req, p, q):
        b = {}
        try:
            b = json.loads(req.post_data or "{}")
        except Exception:
            pass
        if p == "signup" and req.method == "POST":
            em = (b.get("email") or "").strip().lower()
            if "@" not in em:
                return self.err(route, 400, "validation_failed", "Unable to validate email address: invalid format")
            if em in self.users:
                return self.err(route, 422, "user_already_exists", "User already registered")
            if len(b.get("password") or "") < 6:
                return self.err(route, 422, "weak_password", "Password should be at least 6 characters.")
            u = {"id": str(uuid.uuid4()), "email": em, "pw": b["password"], "confirmed": self.autoconfirm}
            self.users[em] = u
            self.db.cursor().execute("insert into auth.users (id, email) values (%s, %s)", (u["id"], em))
            if not self.autoconfirm:
                self.mails.append(("confirm", em))
                return self.ok(route, self.user_json(u))
            return self.ok(route, self.session(u))
        if p == "token" and req.method == "POST":
            gt = dict(x.split("=", 1) for x in q.split("&") if "=" in x).get("grant_type")
            if gt == "password":
                u = self.users.get((b.get("email") or "").strip().lower())
                if not u or u["pw"] != b.get("password"):
                    return self.err(route, 400, "invalid_credentials", "Invalid login credentials")
                if not u["confirmed"]:
                    return self.err(route, 400, "email_not_confirmed", "Email not confirmed")
                return self.ok(route, self.session(u))
            if gt == "refresh_token":
                rt = self.refresh.get(b.get("refresh_token"))
                if not rt:
                    return self.err(route, 400, "refresh_token_not_found", "Invalid Refresh Token: Refresh Token Not Found")
                if rt[1]:
                    return self.err(route, 400, "refresh_token_already_used", "Invalid Refresh Token: Already Used")
                rt[1] = True
                u = next(x for x in self.users.values() if x["id"] == rt[0])
                return self.ok(route, self.session(u, rt[2]))   # làm mới giữ nguyên mức aal
            return self.err(route, 400, "unsupported_grant_type", "unsupported_grant_type")
        uid = self.uid_of(req); cl = self.claims(req)
        if p.startswith("factors"):
            return self.factor_api(route, req, p, b, uid, cl)
        if p == "user":
            u = next((x for x in self.users.values() if x["id"] == uid), None)
            if not u:
                return self.err(route, 401, "bad_jwt", "invalid JWT")
            if req.method == "PUT":
                if self.verified(uid) and cl.get("aal") != "aal2":
                    return self.err(route, 401, "insufficient_aal", "AAL2 required to update user")
                if b.get("password") == u["pw"]:
                    return self.err(route, 422, "same_password", "New password should be different from the old password.")
                if b.get("password"):
                    u["pw"] = b["password"]
                    for t, v in self.refresh.items():   # đổi mật khẩu: thu hồi phiên ở máy khác
                        if v[0] == uid:
                            v[1] = True
            return self.ok(route, self.user_json(u))
        if p == "recover":
            self.mails.append(("reset", (b.get("email") or "").lower()))
            return self.ok(route, {})
        if p == "resend":
            self.mails.append(("confirm", (b.get("email") or "").lower()))
            return self.ok(route, {})
        if p == "logout":
            for t, v in self.refresh.items():
                if v[0] == uid:
                    v[1] = True
            return route.fulfill(status=204, headers=self.H, body="")
        if p == "settings":
            return self.ok(route, {"external": {"email": True}, "mailer_autoconfirm": self.autoconfirm, "disable_signup": False})
        self.err(route, 404, "not_found", "not found")

    def factor_api(self, route, req, p, b, uid, cl):
        if not uid:
            return self.err(route, 401, "bad_jwt", "invalid JWT")
        parts = p.split("/")   # factors | factors/{id} | factors/{id}/challenge | factors/{id}/verify
        if len(parts) == 1 and req.method == "POST":
            if any(f["uid"] == uid and f["name"] == b.get("friendly_name") for f in self.factors.values()):
                return self.err(route, 422, "mfa_factor_name_conflict", "A factor with the friendly name already exists")
            fid, sec = str(uuid.uuid4()), base64.b32encode(secrets.token_bytes(20)).decode().rstrip("=")
            self.factors[fid] = {"uid": uid, "secret": sec, "status": "unverified", "name": b.get("friendly_name", "")}
            self.db.cursor().execute("insert into auth.mfa_factors (id, user_id, status) values (%s, %s, 'unverified')", (fid, uid))
            em = next(x["email"] for x in self.users.values() if x["id"] == uid)
            uri = "otpauth://totp/%s:%s?secret=%s&issuer=%s" % (b.get("issuer", "x"), em, sec, b.get("issuer", "x"))
            return self.ok(route, {"id": fid, "type": "totp", "friendly_name": b.get("friendly_name"), "totp": {"qr_code": "data:image/svg+xml;utf-8,<svg/>", "secret": sec, "uri": uri}})
        fid = parts[1]; f = self.factors.get(fid)
        if not f or f["uid"] != uid:
            return self.err(route, 404, "mfa_factor_not_found", "Factor not found")
        if len(parts) == 2 and req.method == "DELETE":
            if f["status"] == "verified" and cl.get("aal") != "aal2":
                return self.err(route, 401, "insufficient_aal", "AAL2 required to unenroll verified factor")
            del self.factors[fid]; self.db.cursor().execute("delete from auth.mfa_factors where id = %s", (fid,))
            return self.ok(route, {"id": fid})
        if parts[2] == "challenge":
            cid = str(uuid.uuid4()); self.challenges[cid] = fid
            return self.ok(route, {"id": cid, "type": "totp", "expires_at": int(time.time()) + 300})
        if parts[2] == "verify":
            if self.challenges.pop(b.get("challenge_id"), None) != fid:
                return self.err(route, 422, "mfa_challenge_expired", "Challenge not found")
            if not any(totp(f["secret"], step=s) == str(b.get("code")) for s in (-1, 0, 1)):
                return self.err(route, 422, "mfa_verification_failed", "Invalid TOTP code entered")
            if f["status"] != "verified":
                f["status"] = "verified"; self.db.cursor().execute("update auth.mfa_factors set status = 'verified' where id = %s", (fid,))
            u = next(x for x in self.users.values() if x["id"] == uid)
            return self.ok(route, self.session(u, "aal2"))
        self.err(route, 404, "not_found", "not found")
