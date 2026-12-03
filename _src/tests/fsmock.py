"""Firebase giả lập cho Playwright: Identity Toolkit + Secure Token + Firestore REST (list, get, commit có điều kiện, runQuery)."""
import json, re, itertools, urllib.parse, datetime
class FB:
    def __init__(self, project="gth-test"):
        self.P = project; self.users = {}; self.docs = {}; self.n = itertools.count(1); self.calls = []; self.deny = False
        self.base = f"projects/{project}/databases/(default)/documents"
    def ts(self):
        k = next(self.n); t = datetime.datetime(2026, 12, 2, 16, 0, 0) + datetime.timedelta(microseconds=k * 1000)
        return t.strftime("%Y-%m-%dT%H:%M:%S.%fZ")
    H = {"access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*", "content-type": "application/json"}
    def ok(self, route, body, st=200): route.fulfill(status=st, headers=self.H, body=json.dumps(body))
    def err(self, route, st, status, msg): self.ok(route, {"error": {"code": st, "status": status, "message": msg}}, st)
    def auth(self, route):
        req = route.request
        if req.method == "OPTIONS": return route.fulfill(status=204, headers=self.H)
        u = req.url
        if "securetoken" in u:
            rt = urllib.parse.parse_qs(req.post_data)["refresh_token"][0]; uid = rt.split(":")[1]
            return self.ok(route, {"id_token": "tok:" + uid + ":2", "refresh_token": rt, "expires_in": "3600", "user_id": uid})
        b = json.loads(req.post_data); em, pw = b["email"], b["password"]
        if "signUp" in u:
            if em in self.users: return self.err(route, 400, "INVALID_ARGUMENT", "EMAIL_EXISTS")
            if len(pw) < 6: return self.err(route, 400, "INVALID_ARGUMENT", "WEAK_PASSWORD : Password should be at least 6 characters")
            self.users[em] = (pw, "uid%d" % (len(self.users) + 1))
        elif em not in self.users or self.users[em][0] != pw: return self.err(route, 400, "INVALID_ARGUMENT", "INVALID_LOGIN_CREDENTIALS")
        uid = self.users[em][1]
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
