"""Firebase giả lập cho Playwright: Identity Toolkit + Secure Token + Firestore REST (list, get, commit có điều kiện, runQuery)."""
import json, re, itertools, urllib.parse, datetime, time, hmac, hashlib, base64, struct, secrets
def totp(key, t=None, step=0):   # mã TOTP 6 số (RFC 6238, SHA1, 30 giây) — dùng chung cho test
    k = base64.b32decode(key.upper() + "=" * (-len(key) % 8)); c = int((t or time.time()) // 30) + step
    h = hmac.new(k, struct.pack(">Q", c), hashlib.sha1).digest(); o = h[-1] & 15
    return "%06d" % ((struct.unpack(">I", h[o:o + 4])[0] & 0x7fffffff) % 1000000)
class FB:
    def __init__(self, project="gth-test"):
        self.P = project; self.users = {}; self.docs = {}; self.n = itertools.count(1); self.calls = []; self.deny = False
        self.totp_on = True; self.verified = set(); self.mfa = {}; self.pend = {}; self.sess = {}; self.mails = []   # xác thực 2 bước giả lập
        self.revoked = set()   # uid có refresh token bị thu hồi (đổi mật khẩu, bật 2 bước…) → securetoken trả TOKEN_EXPIRED
        self.base = f"projects/{project}/databases/(default)/documents"
    def ts(self):
        k = next(self.n); t = datetime.datetime(2026, 12, 2, 16, 0, 0) + datetime.timedelta(microseconds=k * 1000)
        return t.strftime("%Y-%m-%dT%H:%M:%S.%fZ")
    H = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "content-type": "application/json"}
    def ok(self, route, body, st=200): route.fulfill(status=st, headers=self.H, body=json.dumps(body))
    def err(self, route, st, status, msg): self.ok(route, {"error": {"code": st, "status": status, "message": msg}}, st)
    def tokens(self, uid, fresh=True):
        return {"idToken": "tok:" + uid + (":1" if fresh else ":2"), "refreshToken": "ref:" + uid, "expiresIn": "3600"}
    def em_of(self, uid): return next(e for e, (p, u) in self.users.items() if u == uid)
    def code_ok(self, key, code): return any(totp(key, step=s) == str(code) for s in (-1, 0, 1))
    def auth(self, route):
        req = route.request
        if req.method == "OPTIONS": return route.fulfill(status=204, headers=self.H)
        u = req.url
        if "securetoken" not in u:
            b = json.loads(req.post_data or "{}"); tok = b.get("idToken", ""); uid = tok.split(":")[1] if tok.startswith("tok:") else None
            fresh = tok.endswith(":1")
            if "accounts:lookup" in u:
                em = self.em_of(uid); m = self.mfa.get(uid)
                us = {"localId": uid, "email": em, "emailVerified": em in self.verified}
                if m: us["mfaInfo"] = [{"mfaEnrollmentId": m["id"], "displayName": m["name"], "totpInfo": {}, "enrolledAt": "2026-12-05T10:00:00Z"}]
                return self.ok(route, {"users": [us]})
            if "accounts:sendOobCode" in u:
                if b["requestType"] == "VERIFY_EMAIL": self.mails.append(("verify", self.em_of(uid))); return self.ok(route, {"email": self.em_of(uid)})
                self.mails.append(("reset", b["email"])); return self.ok(route, {"email": b["email"]})
            if "accounts:update" in u:
                if not fresh: return self.err(route, 400, "INVALID_ARGUMENT", "CREDENTIAL_TOO_OLD_LOGIN_AGAIN")
                em = self.em_of(uid); self.users[em] = (b["password"], uid)
                return self.ok(route, dict(localId=uid, email=em, **self.tokens(uid)))
            if "mfaEnrollment:start" in u:
                if not fresh: return self.err(route, 400, "INVALID_ARGUMENT", "CREDENTIAL_TOO_OLD_LOGIN_AGAIN")
                if self.em_of(uid) not in self.verified: return self.err(route, 400, "INVALID_ARGUMENT", "UNVERIFIED_EMAIL : Need to verify email first before enrolling second factors.")
                if not self.totp_on: return self.err(route, 400, "INVALID_ARGUMENT", "OPERATION_NOT_ALLOWED : TOTP based MFA not enabled.")
                key = base64.b32encode(secrets.token_bytes(20)).decode().rstrip("="); sid = "sess:" + secrets.token_hex(4); self.sess[sid] = (uid, key)
                return self.ok(route, {"totpSessionInfo": {"sharedSecretKey": key, "verificationCodeLength": 6, "hashingAlgorithm": "SHA1", "periodSec": 30, "sessionInfo": sid, "finalizeEnrollmentTime": "2026-12-05T11:00:00Z"}})
            if "mfaEnrollment:finalize" in u:
                tv = b["totpVerificationInfo"]; ss = self.sess.get(tv["sessionInfo"])
                if not ss or ss[0] != uid: return self.err(route, 400, "INVALID_ARGUMENT", "INVALID_SESSION_INFO")
                if not self.code_ok(ss[1], tv["verificationCode"]): return self.err(route, 400, "INVALID_ARGUMENT", "INVALID_CODE")
                self.mfa[uid] = {"id": "mfa" + secrets.token_hex(3), "name": b.get("displayName", ""), "key": ss[1]}; del self.sess[tv["sessionInfo"]]
                return self.ok(route, self.tokens(uid))
            if "mfaEnrollment:withdraw" in u:
                if not fresh: return self.err(route, 400, "INVALID_ARGUMENT", "CREDENTIAL_TOO_OLD_LOGIN_AGAIN")
                m = self.mfa.get(uid)
                if not m or m["id"] != b["mfaEnrollmentId"]: return self.err(route, 400, "INVALID_ARGUMENT", "MFA_ENROLLMENT_NOT_FOUND")
                del self.mfa[uid]; return self.ok(route, self.tokens(uid))
            if "mfaSignIn:finalize" in u:
                pc = self.pend.get(b["mfaPendingCredential"])
                if not pc: return self.err(route, 400, "INVALID_ARGUMENT", "INVALID_MFA_PENDING_CREDENTIAL")
                m = self.mfa.get(pc)
                if not m or m["id"] != b["mfaEnrollmentId"]: return self.err(route, 400, "INVALID_ARGUMENT", "MFA_ENROLLMENT_NOT_FOUND")
                if not self.code_ok(m["key"], b["totpVerificationInfo"]["verificationCode"]): return self.err(route, 400, "INVALID_ARGUMENT", "INVALID_CODE")
                del self.pend[b["mfaPendingCredential"]]; return self.ok(route, self.tokens(pc))
        if "securetoken" in u:
            rt = urllib.parse.parse_qs(req.post_data)["refresh_token"][0]; uid = rt.split(":")[1]
            if uid in self.revoked: return self.ok(route, {"error": {"code": 400, "message": "TOKEN_EXPIRED", "status": "INVALID_ARGUMENT"}}, 400)
            return self.ok(route, {"id_token": "tok:" + uid + ":2", "refresh_token": rt, "expires_in": "3600", "user_id": uid})
        b = json.loads(req.post_data); em, pw = b["email"], b["password"]
        if "signUp" in u:
            if em in self.users: return self.err(route, 400, "INVALID_ARGUMENT", "EMAIL_EXISTS")
            if len(pw) < 6: return self.err(route, 400, "INVALID_ARGUMENT", "WEAK_PASSWORD : Password should be at least 6 characters")
            self.users[em] = (pw, "uid%d" % (len(self.users) + 1))
        elif em not in self.users or self.users[em][0] != pw: return self.err(route, 400, "INVALID_ARGUMENT", "INVALID_LOGIN_CREDENTIALS")
        uid = self.users[em][1]
        if uid in self.mfa:   # đã bật 2 bước: chưa cấp token, trả phiếu chờ mã
            pc = "pend:" + secrets.token_hex(6); self.pend[pc] = uid; m = self.mfa[uid]
            return self.ok(route, {"localId": uid, "email": em, "mfaPendingCredential": pc, "mfaInfo": [{"mfaEnrollmentId": m["id"], "displayName": m["name"], "totpInfo": {}}]})
        return self.ok(route, {"localId": uid, "email": em, "idToken": "tok:" + uid + ":1", "refreshToken": "ref:" + uid, "expiresIn": "3600"})
    def fs(self, route):
        req = route.request
        if req.method == "OPTIONS": return route.fulfill(status=204, headers=self.H)
        tok = (req.headers.get("authorization") or "").replace("Bearer ", ""); uid = tok.split(":")[1] if tok.startswith("tok:") else None
        url = urllib.parse.unquote(req.url.split("https://firestore.googleapis.com/v1/")[1])
        path, _, qs = url.partition("?"); q = urllib.parse.parse_qs(qs)
        self.calls.append((req.method, path.split("/")[-1][:40]))
        if not path.startswith(self.base): return self.err(route, 404, "NOT_FOUND", "The database (default) does not exist")
        def allowed(p): m = re.match(re.escape(self.base) + r"/users/([^/:]+)", p); return (not self.deny) and m and m.group(1) == uid
        if path.endswith(":commit"):
            ws = json.loads(req.post_data)["writes"]; t = self.ts(); res = []
            for w in ws:
                name = w.get("update", {}).get("name") or w.get("delete")
                if not allowed(name): return self.err(route, 403, "PERMISSION_DENIED", "Missing or insufficient permissions.")
                cd = w.get("currentDocument")
                if cd:
                    cur = self.docs.get(name)
                    if "exists" in cd and (cur is not None) != cd["exists"]: return self.err(route, 409 if cur else 404, "ALREADY_EXISTS" if cur else "NOT_FOUND", "precondition")
                    if "updateTime" in cd and (not cur or cur["updateTime"] != cd["updateTime"]): return self.err(route, 400, "FAILED_PRECONDITION", "the stored version does not match")
            for w in ws:
                if "delete" in w: self.docs.pop(w["delete"], None); res.append({}); continue
                d = {"name": w["update"]["name"], "fields": dict(w["update"]["fields"]), "updateTime": t}
                for tr in w.get("updateTransforms", []): d["fields"][tr["fieldPath"]] = {"timestampValue": t}
                self.docs[d["name"]] = d; res.append({"updateTime": t})
            return self.ok(route, {"writeResults": res, "commitTime": t})
        if path.endswith(":runQuery") or path.endswith(":runAggregationQuery"):
            agg = path.endswith(":runAggregationQuery")
            parent = path[:-len(":runAggregationQuery" if agg else ":runQuery")]
            if not allowed(parent): return self.err(route, 403, "PERMISSION_DENIED", "Missing or insufficient permissions.")
            body = json.loads(req.post_data); sq = body["structuredAggregationQuery"]["structuredQuery"] if agg else body["structuredQuery"]
            coll = sq["from"][0]["collectionId"]
            ds = [d for n, d in self.docs.items() if n.startswith(parent + "/" + coll + "/") and n.count("/") == (parent + "/" + coll + "/x").count("/")]
            ff = sq.get("where", {}).get("fieldFilter")
            if ff:
                fp, op, val = ff["field"]["fieldPath"], ff["op"], ff["value"]
                key = list(val)[0]
                def get(d): v = d["fields"].get(fp); return v.get(key) if v else None
                if op == "GREATER_THAN": ds = [d for d in ds if get(d) is not None and get(d) > val[key]]
                elif op == "EQUAL": ds = [d for d in ds if get(d) == val[key]]
            if agg: return self.ok(route, [{"result": {"aggregateFields": {"n": {"integerValue": str(len(ds))}}}, "readTime": self.ts()}])
            ds.sort(key=lambda d: (d["fields"].get("s", {}).get("timestampValue", ""), d["name"]))
            sa = sq.get("startAt")
            if sa:
                cs, cn = sa["values"][0]["timestampValue"], sa["values"][1]["referenceValue"]
                ds = [d for d in ds if ((d["fields"]["s"]["timestampValue"], d["name"]) > (cs, cn)) or (sa.get("before") and (d["fields"]["s"]["timestampValue"], d["name"]) == (cs, cn))]
            ds = ds[: sq.get("limit", 300)]
            return self.ok(route, [{"document": d, "readTime": self.ts()} for d in ds] or [{"readTime": self.ts()}])
        if not allowed(path): return self.err(route, 403, "PERMISSION_DENIED", "Missing or insufficient permissions.")
        if req.method == "GET":
            if path in self.docs: return self.ok(route, self.docs[path])
            pre = path + "/"
            kids = [d for n, d in sorted(self.docs.items()) if n.startswith(pre) and "/" not in n[len(pre):]]
            if kids or re.search(r"/(kv|stvx|stvi|inbox)$", path):
                mask = q.get("mask.fieldPaths")
                out = []
                for d in kids:
                    f = {k: v for k, v in d["fields"].items() if not mask or k in mask}
                    out.append({"name": d["name"], "fields": f, "updateTime": d["updateTime"]})
                return self.ok(route, {"documents": out} if out else {})
            return self.err(route, 404, "NOT_FOUND", "Document not found")
        return self.err(route, 400, "INVALID_ARGUMENT", "unsupported")
    def setup(self, ctx):
        ctx.route("https://identitytoolkit.googleapis.com/**", self.auth); ctx.route("https://securetoken.googleapis.com/**", self.auth)
        ctx.route("https://firestore.googleapis.com/**", self.fs)
    def kv(self, uid):
        pre = f"{self.base}/users/{uid}/kv/"; return {re.sub(r"~([0-9a-f]{4})", lambda m: chr(int(m.group(1), 16)), n[len(pre):]): d for n, d in self.docs.items() if n.startswith(pre)}
    def coll(self, uid, c):
        pre = f"{self.base}/users/{uid}/{c}/"; return {n[len(pre):]: d for n, d in self.docs.items() if n.startswith(pre)}
