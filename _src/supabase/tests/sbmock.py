"""Supabase giả lập cho Playwright (giai đoạn 2, 09/12/2026).
- /rest/v1/*  → chuyển thẳng tới PostgREST THẬT chạy cục bộ (Postgres có shim.sql + schema.sql), nên truy vấn, RLS, RPC giống hệt Supabase.
- /auth/v1/*  → GoTrue giả (Python): signup, token (password / refresh_token, refresh token dùng một lần), user, recover, resend, logout.
  Token là JWT HS256 ký bằng cùng jwt-secret với PostgREST → auth.uid() / auth.jwt() trong Postgres chạy đúng.
Dựng môi trường: xem _src/supabase/README.md (mục “Chạy test giai đoạn 2”)."""
import base64, hashlib, hmac, itertools, json, time, urllib.error, urllib.request, uuid

import psycopg2

SECRET = "gth-test-secret-0123456789abcdef0123456789"
REF = "gthtest"
KEY = "sb_publishable_TESTKEY"


def b64(b):
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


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
        self.refresh = {}        # refresh token → [uid, đã dùng?]
        self.calls = []          # (method, path, query) mọi request
        self.mails = []
        self.down = False        # True → mọi request trả 503 (giả máy chủ lỗi)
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

    def session(self, u):
        rt = "rt-%d-%s" % (next(self.n), uuid.uuid4().hex[:8])
        self.refresh[rt] = [u["id"], False]
        now = int(time.time())
        tok = jwt({"sub": u["id"], "email": u["email"], "role": "authenticated", "aal": "aal1", "aud": "authenticated", "iat": now, "exp": now + self.ttl})
        return {"access_token": tok, "token_type": "bearer", "expires_in": self.ttl, "expires_at": now + self.ttl, "refresh_token": rt, "user": self.user_json(u)}

    def user_json(self, u):
        return {"id": u["id"], "aud": "authenticated", "role": "authenticated", "email": u["email"],
                "email_confirmed_at": "2026-12-09T10:00:00Z" if u["confirmed"] else None, "factors": []}

    def uid_of(self, req):
        a = req.headers.get("authorization", "")
        if not a.startswith("Bearer ") or a[7:] == KEY:
            return None
        try:
            p = json.loads(base64.urlsafe_b64decode(a[7:].split(".")[1] + "==="))
            return p["sub"] if p.get("exp", 0) > time.time() else None
        except Exception:
            return None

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
        if p.startswith("/rest/v1/"):
            return self.forward(route, req, p[8:], q)
        self.ok(route, {"message": "not found"}, 404)

    def forward(self, route, req, p, q):
        h = {"Content-Type": req.headers.get("content-type", "application/json")}
        for k in ("prefer", "range", "accept"):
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
        hh = dict(self.H)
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
                return self.ok(route, self.session(u))
            return self.err(route, 400, "unsupported_grant_type", "unsupported_grant_type")
        uid = self.uid_of(req)
        if p == "user":
            u = next((x for x in self.users.values() if x["id"] == uid), None)
            if not u:
                return self.err(route, 401, "bad_jwt", "invalid JWT")
            if req.method == "PUT":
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
