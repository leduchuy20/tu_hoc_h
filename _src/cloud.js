/* ☁️ Đồng bộ đám mây Góc tự học — Firebase (Authentication email / mật khẩu + Cloud Firestore), gọi REST bằng fetch, không thư viện.
   _src/finalize.py chèn file này vào MỌI trang (khối CLOUD START … CLOUD END trước </body>, SAU script của trang),
   thay __PREFIXES__ bằng danh sách prefix trong _src/hub/hub_shell.html và __CFG__ bằng _src/cloud_config.json (nếu có, không thì null).

   Dữ liệu trên Firestore:  users/{uid}/kv/{id}      = một khoá localStorage có prefix trong PREFIXES hoặc EXTRA (aikey: = API key AI)
                              fields: v (chuỗi, ≤ CH ký tự / doc; dài hơn thì thêm doc {id}@1, {id}@2…), h (băm cả giá trị), n (số phần)
                            users/{uid}/<coll>/{id} = dữ liệu IndexedDB của từng trang (trang tự đồng bộ qua GTH_CLOUD_HOOKS), field s = giờ máy chủ
   id = khoá với mọi ký tự ngoài [A-Za-z0-9_.-] đổi thành ~xxxx (hex) — tránh ":" (Firestore REST hiểu là tên phương thức).
   localStorage riêng của module (KHÔNG đồng bộ): cloud:cfg {apiKey, projectId}, cloud:auth {uid, email, tok, ref, exp}, cloud:meta {khoá: {h, u}}, cloud:last, cloud:err.
   Quy tắc: lúc mở trang + khi quay lại tab sau ≥ 2 phút + bấm “Đồng bộ ngay” → đồng bộ đủ (so băm 3 phía: máy này / mây / lần đồng bộ trước);
   mỗi 30 giây + khi rời tab → chỉ đẩy khoá đã đổi, kèm điều kiện updateTime (mây đổi giữa chừng thì commit bị từ chối → đồng bộ đủ + gộp).
   Có dữ liệu mới kéo về khi trang đang mở → tải lại trang (để trang không ghi đè bằng dữ liệu cũ trong bộ nhớ). */
(function () {
  "use strict";
  if (window.GTHCloud) return;
  var PREFIXES = __PREFIXES__, DEFCFG = __CFG__;
  var EXTRA = ["aikey:"];   // đồng bộ thêm (không có trong Xuất tiến độ): API key AI + model (03/12/2026, người dùng yêu cầu — máy mới đăng nhập là có key)
  var API = "https://firestore.googleapis.com/v1/", CH = 300000, BATCH = 400;
  var LS = {
    g: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    s: function (k, v) { try { if (v === null || v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  };
  function J(k, d) { try { var v = LS.g(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  function own(k) { return !!k && k.indexOf("cloud:") !== 0 && PREFIXES.concat(EXTRA).some(function (p) { return k.indexOf(p) === 0; }); }
  function hash(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36) + "." + s.length; }
  function did(k) { return String(k).replace(/[^A-Za-z0-9_.-]/g, function (c) { return "~" + ("000" + c.charCodeAt(0).toString(16)).slice(-4); }); }
  function undid(s) { return String(s).replace(/~([0-9a-f]{4})/g, function (_, h) { return String.fromCharCode(parseInt(h, 16)); }); }
  function cfg() { var c = J("cloud:cfg", null) || DEFCFG; return c && c.apiKey && c.projectId ? c : null; }
  function auth() { return J("cloud:auth", null); }
  function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }

  /* ---------- HTTP + lỗi dễ hiểu ---------- */
  function E(msg, st, code) { var e = new Error(msg); e.status = st; e.code = code; return e; }
  async function req(url, opt) {
    var r; try { r = await fetch(url, opt); } catch (e) { throw E("NET", 0, "NET"); }
    var j = null; try { j = await r.json(); } catch (e) {}
    if (Array.isArray(j) && j[0] && j[0].error) j = j[0];
    if (!r.ok) { var er = (j && j.error) || {}; throw E(er.message || ("HTTP " + r.status), r.status, er.status || er.message); }
    return j;
  }
  function vnErr(e) {
    var m = String((e && e.message) || e), c = String((e && e.code) || "");
    if (m === "NET") return "Không kết nối được tới Firebase (mất mạng, hoặc trình duyệt chặn khi mở trang bằng file — thử mở bản GitHub Pages).";
    if (/EMAIL_NOT_FOUND|INVALID_PASSWORD|INVALID_LOGIN_CREDENTIALS/.test(m)) return "Sai email hoặc mật khẩu.";
    if (/EMAIL_EXISTS/.test(m)) return "Email này đã có tài khoản — bấm Đăng nhập.";
    if (/WEAK_PASSWORD/.test(m)) return "Mật khẩu quá ngắn (ít nhất 6 ký tự).";
    if (/INVALID_EMAIL/.test(m)) return "Email không hợp lệ.";
    if (/OPERATION_NOT_ALLOWED|CONFIGURATION_NOT_FOUND/.test(m)) return "Project chưa bật đăng nhập Email/Password (Firebase → Authentication → Sign-in method).";
    if (/TOO_MANY_ATTEMPTS/.test(m)) return "Thử sai quá nhiều lần — đợi vài phút.";
    if (/API key not valid|API_KEY_INVALID/.test(m)) return "apiKey không đúng — kiểm tra lại cấu hình.";
    if (/TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|USER_DISABLED/.test(m)) return "Phiên đăng nhập hết hạn — đăng nhập lại.";
    if (/PERMISSION_DENIED/.test(c) || e.status === 403) return "Firestore từ chối (chưa dán Rules đúng, hoặc chưa tạo database).";
    if (e.status === 404 && /database|does not exist|NOT_FOUND/i.test(m + c)) return "Chưa tạo Firestore Database trong project (Build → Firestore Database → Create database).";
    if (/RESOURCE_EXHAUSTED/.test(c) || e.status === 429) return "Hết hạn mức miễn phí hôm nay của Firestore — mai sẽ tự đồng bộ tiếp.";
    return m;
  }

  /* ---------- đăng nhập (Identity Toolkit REST) ---------- */
  async function signIn(email, pw, create) {
    var c = cfg(); if (!c) throw E("Chưa có cấu hình Firebase");
    var j = await req("https://identitytoolkit.googleapis.com/v1/accounts:" + (create ? "signUp" : "signInWithPassword") + "?key=" + encodeURIComponent(c.apiKey),
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: email, password: pw, returnSecureToken: true }) });
    var a = { uid: j.localId, email: j.email, tok: j.idToken, ref: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 - 120000 };
    var old = auth(); if (!old || old.uid !== a.uid) { LS.s("cloud:meta", null); clearPull(); }
    LS.s("cloud:auth", JSON.stringify(a)); LS.s("cloud:err", null);
    return a;
  }
  function clearPull() { try { Object.keys(localStorage).forEach(function (k) { if (/^cloud:(pull|xinit)/.test(k)) localStorage.removeItem(k); }); } catch (e) {} }
  function signOut() { LS.s("cloud:auth", null); LS.s("cloud:meta", null); LS.s("cloud:last", null); LS.s("cloud:err", null); clearPull(); }
  async function token() {
    var a = auth(); if (!a) throw E("Chưa đăng nhập", 401, "NOAUTH");
    if (Date.now() < a.exp) return a.tok;
    var j = await req("https://securetoken.googleapis.com/v1/token?key=" + encodeURIComponent(cfg().apiKey),
      { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(a.ref) });
    a.tok = j.id_token; a.ref = j.refresh_token || a.ref; a.exp = Date.now() + (+j.expires_in || 3600) * 1000 - 120000;
    LS.s("cloud:auth", JSON.stringify(a)); return a.tok;
  }

  /* ---------- Firestore REST ---------- */
  function base() { return "projects/" + cfg().projectId + "/databases/(default)/documents"; }
  function uroot() { return base() + "/users/" + auth().uid; }
  async function fs(path, opt) { var t = await token(); opt = opt || {}; return req(API + path, Object.assign({}, opt, { headers: { "Authorization": "Bearer " + t, "Content-Type": "application/json" } })); }
  function F(o) {   // object JS → fields Firestore (chuỗi, số nguyên, boolean)
    var f = {}; Object.keys(o).forEach(function (k) { var v = o[k]; if (v === undefined) return; f[k] = typeof v === "boolean" ? { booleanValue: v } : typeof v === "number" ? { integerValue: String(Math.round(v)) } : { stringValue: String(v) }; }); return f;
  }
  function unF(f) { var o = {}; Object.keys(f || {}).forEach(function (k) { var v = f[k]; o[k] = "stringValue" in v ? v.stringValue : "integerValue" in v ? +v.integerValue : "booleanValue" in v ? v.booleanValue : "timestampValue" in v ? v.timestampValue : null; }); return o; }
  async function commit(writes) {   // trả writeResults theo đúng thứ tự
    var out = [];
    for (var i = 0; i < writes.length; i += BATCH) { var j = await fs(base() + ":commit", { method: "POST", body: JSON.stringify({ writes: writes.slice(i, i + BATCH) }) }); out = out.concat(j.writeResults || []); }
    return out;
  }
  function write(coll, id, fields) {   // cho trang dùng: ghi users/{uid}/{coll}/{id} + s = giờ máy chủ
    return { update: { name: uroot() + "/" + coll + "/" + did(id), fields: F(fields) }, updateTransforms: [{ fieldPath: "s", setToServerValue: "REQUEST_TIME" }] };
  }
  /* Kéo doc mới của coll theo thứ tự (s = giờ máy chủ, tên doc). Mốc = {s, n} của doc cuối đã kéo (lưu lại để lần sau kéo tiếp).
     LƯU Ý: mọi doc trong CÙNG một commit có CÙNG s → phải phân trang bằng con trỏ (s, tên doc), không được dùng “s > mốc”
     (lỗi cũ 02/12/2026: commit 400 từ, trang 300 → bỏ sót 100 từ / commit). */
  async function query(coll, mark) {
    var all = [], cur = mark && mark.s ? mark : null;
    for (var page = 0; page < 100; page++) {
      var q = { from: [{ collectionId: coll }], orderBy: [{ field: { fieldPath: "s" }, direction: "ASCENDING" }, { field: { fieldPath: "__name__" }, direction: "ASCENDING" }], limit: 300 };
      if (cur) q.startAt = { values: [{ timestampValue: cur.s }, { referenceValue: cur.n }], before: false };
      var j = await fs(uroot() + ":runQuery", { method: "POST", body: JSON.stringify({ structuredQuery: q }) });
      var docs = (j || []).filter(function (x) { return x.document; }).map(function (x) { var d = unF(x.document.fields); d.id = undid(x.document.name.split("/").pop()); d._n = x.document.name; return d; });
      all = all.concat(docs);
      if (docs.length) cur = { s: docs[docs.length - 1].s, n: docs[docs.length - 1]._n };
      if (docs.length < 300) break;
    }
    return { docs: all, mark: cur };
  }
  async function count(coll, onlyDel) {   // đếm doc trên mây (1 lượt đọc / 1000 doc)
    var q = { from: [{ collectionId: coll }] };
    if (onlyDel) q.where = { fieldFilter: { field: { fieldPath: "del" }, op: "EQUAL", value: { booleanValue: true } } };
    var j = await fs(uroot() + ":runAggregationQuery", { method: "POST", body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: q, aggregations: [{ alias: "n", count: {} }] } }) });
    var r = (j || []).find(function (x) { return x.result; }); return r ? +((r.result.aggregateFields || {}).n || {}).integerValue || 0 : 0;
  }

  /* ---------- gộp khi cả hai phía cùng đổi ---------- */
  function pick(l, r, preferR) {
    if (isObj(l) && isObj(r)) {
      if (typeof l.r === "number" && typeof r.r === "number" && ("d" in l || "d" in r)) return (r.r > l.r || (r.r === l.r && (r.d || 0) > (l.d || 0))) ? r : l;   // thẻ SRS: lấy thẻ đã ôn nhiều hơn
      var tl = l.up || l.at || l.ts, tr = r.up || r.at || r.ts;
      if (typeof tl === "number" && typeof tr === "number" && tl !== tr) return tr > tl ? r : l;   // mục có mốc thời gian: lấy bản mới hơn
      return preferR ? Object.assign({}, l, r) : Object.assign({}, r, l);
    }
    if (typeof l === "number" && typeof r === "number") return Math.max(l, r);   // điểm cao nhất, số lượt…
    if (l === true || r === true) return true;   // cờ “đã học / đã xong”
    return preferR ? r : l;
  }
  function merge(a, b, preferR) {
    var x, y; try { x = JSON.parse(a); y = JSON.parse(b); } catch (e) { return preferR ? b : a; }
    if (Array.isArray(x) && Array.isArray(y)) {   // danh sách (nhật ký…): hợp, bỏ trùng
      var seen = {}, out = []; (preferR ? y.concat(x) : x.concat(y)).forEach(function (it) { var k = JSON.stringify(it); if (!seen[k]) { seen[k] = 1; out.push(it); } }); return JSON.stringify(out);
    }
    if (!isObj(x) || !isObj(y)) return preferR ? b : a;
    var o = preferR ? Object.assign({}, x, y) : Object.assign({}, y, x);
    Object.keys(x).forEach(function (k) { if (k in y && JSON.stringify(x[k]) !== JSON.stringify(y[k])) o[k] = pick(x[k], y[k], preferR); });
    return JSON.stringify(o);
  }

  /* ---------- đồng bộ localStorage ---------- */
  function localKeys() { var ks = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (own(k)) ks.push(k); } } catch (e) {} return ks; }
  function docWrites(k, v, pre, oldN) {
    var id = did(k), name = uroot() + "/kv/" + id, parts = [];
    for (var i = 0; i < v.length; i += CH) parts.push(v.slice(i, i + CH));
    if (!parts.length) parts = [""];
    var w = [{ update: { name: name, fields: F({ v: parts[0], h: hash(v), n: parts.length, t: Date.now() }) }, currentDocument: pre }];
    for (var p = 1; p < parts.length; p++) w.push({ update: { name: name + "@" + p, fields: F({ v: parts[p] }) } });
    for (var q = parts.length; q < (oldN || 1); q++) w.push({ delete: name + "@" + q });
    return w;
  }
  async function getValue(k, n) {
    var id = did(k), d = await fs(uroot() + "/kv/" + id), v = unF(d.fields).v || "";
    for (var i = 1; i < (n || 1); i++) { var p = await fs(uroot() + "/kv/" + id + "@" + i); v += unF(p.fields).v || ""; }
    return v;
  }
  async function pushKeys(keys, meta, remote) {
    var groups = [];   // mỗi khoá = một nhóm write (doc chính + các phần), không tách nhóm ra hai commit
    keys.forEach(function (k) {
      var v = LS.g(k); if (v === null) return;
      var m = meta[k], r = remote ? remote[k] : null;
      var pre = remote ? (r ? { updateTime: r.u } : { exists: false }) : (m && m.u ? { updateTime: m.u } : { exists: false });
      groups.push({ k: k, h: hash(v), n: Math.max(1, Math.ceil(v.length / CH)), w: docWrites(k, v, pre, (r || m || {}).n) });
    });
    for (var i = 0; i < groups.length;) {
      var batch = [], gs = [];
      while (i < groups.length && (!batch.length || batch.length + groups[i].w.length <= BATCH)) { gs.push(groups[i]); batch = batch.concat(groups[i].w); i++; }
      var res = (await fs(base() + ":commit", { method: "POST", body: JSON.stringify({ writes: batch }) })).writeResults || [], at = 0;
      gs.forEach(function (g) { var wr = res[at]; at += g.w.length; if (wr) meta[g.k] = { h: g.h, u: wr.updateTime, n: g.n }; });
    }
    return groups.length;
  }
  var busy = null, lastFull = 0;
  function fullSync(why) {
    if (busy) return busy;
    busy = (async function () {
      var meta = J("cloud:meta", {}), first = !Object.keys(meta).length, remote = {}, tok = "";
      do {
        var j = await fs(uroot() + "/kv?pageSize=300&mask.fieldPaths=h&mask.fieldPaths=n" + (tok ? "&pageToken=" + encodeURIComponent(tok) : ""));
        (j.documents || []).forEach(function (d) { var id = d.name.split("/").pop(); if (id.indexOf("@") >= 0) return; var f = unF(d.fields); remote[undid(id)] = { h: f.h, n: f.n || 1, u: d.updateTime }; });
        tok = j.nextPageToken;
      } while (tok);
      var keys = {}; localKeys().concat(Object.keys(remote), Object.keys(meta)).forEach(function (k) { if (own(k)) keys[k] = 1; });
      var pulled = [], push = [], dels = [];
      for (var k in keys) {
        var lv = LS.g(k), lh = lv === null ? null : hash(lv), m = meta[k], r = remote[k];
        if (r && lh === r.h) { meta[k] = { h: lh, u: r.u, n: r.n }; continue; }
        if (!r) { if (lv !== null) push.push(k); else delete meta[k]; continue; }
        if (lv === null) { if (m && m.h === r.h) dels.push(k); else { LS.s(k, await getValue(k, r.n)); meta[k] = { h: r.h, u: r.u, n: r.n }; pulled.push(k); } continue; }
        var lc = !m || m.h !== lh, rc = !m || m.h !== r.h;
        if (!lc) { LS.s(k, await getValue(k, r.n)); meta[k] = { h: r.h, u: r.u, n: r.n }; pulled.push(k); }
        else if (!rc) push.push(k);
        else {   // cả hai cùng đổi → gộp
          var rv = await getValue(k, r.n), mv = merge(lv, rv, first || !m);
          if (mv !== lv) { LS.s(k, mv); pulled.push(k); }
          if (mv === rv) meta[k] = { h: r.h, u: r.u, n: r.n }; else push.push(k);
        }
      }
      var n = await pushKeys(push, meta, remote);
      if (dels.length) { var dw = []; dels.forEach(function (k) { var id = uroot() + "/kv/" + did(k); dw.push({ delete: id, currentDocument: { updateTime: remote[k].u } }); for (var p = 1; p < (remote[k].n || 1); p++) dw.push({ delete: id + "@" + p }); delete meta[k]; }); try { await commit(dw); } catch (e) {} }
      LS.s("cloud:meta", JSON.stringify(meta)); lastFull = Date.now();
      LS.s("cloud:last", JSON.stringify({ t: Date.now(), pulled: pulled.length, pushed: n, keys: Object.keys(meta).length, why: why }));
      LS.s("cloud:err", null);
      return { pulled: pulled, pushed: n };
    })().finally(function () { busy = null; });
    return busy;
  }
  async function quickPush() {
    if (busy || !auth() || !cfg()) return 0;
    var meta = J("cloud:meta", {}); if (!Object.keys(meta).length) return 0;   // chưa đồng bộ đủ lần nào
    var ch = localKeys().filter(function (k) { var m = meta[k]; return !m || m.h !== hash(LS.g(k)); });
    if (!ch.length) return 0;
    try { var n = await pushKeys(ch, meta, null); LS.s("cloud:meta", JSON.stringify(meta)); var l = J("cloud:last", {}); l.t = Date.now(); l.pushed = n; l.keys = Object.keys(meta).length; LS.s("cloud:last", JSON.stringify(l)); return n; }
    catch (e) { if (e.status === 400 || e.status === 409 || /FAILED_PRECONDITION|ABORTED/.test(String(e.code))) { var r = await fullSync("conflict"); afterPull(r); return 0; } throw e; }
  }
  async function hooks(mode) { var hs = window.GTH_CLOUD_HOOKS || []; for (var i = 0; i < hs.length; i++) { try { await hs[i](API_OBJ, mode || "full"); } catch (e) { setErr(e); } } }
  function setErr(e) { if (e && e.code === "NOAUTH") return; LS.s("cloud:err", JSON.stringify({ t: Date.now(), m: vnErr(e) })); draw(); }

  /* ---------- tải lại trang khi có dữ liệu mới từ máy khác ---------- */
  function afterPull(r) {
    if (!r || !r.pulled.length) return false;
    var key = "cloud:rl:" + location.pathname, n = +(sessionStorage.getItem(key) || 0);
    if (n >= 2) return false;   // chống vòng lặp tải lại
    try { sessionStorage.setItem(key, String(n + 1)); } catch (e) {}
    toast("☁️ Đã tải tiến độ mới từ máy khác (" + r.pulled.length + " mục) — đang mở lại trang…");
    setTimeout(function () { navAt = Date.now(); location.reload(); }, 900);
    return true;
  }
  function toast(t) { var d = document.createElement("div"); d.textContent = t; d.style.cssText = "position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:10000;background:#1f1b14;color:#fff;padding:9px 16px;border-radius:999px;font:600 13.5px/1.3 system-ui,sans-serif;box-shadow:0 8px 22px -8px rgba(0,0,0,.5);max-width:92vw;text-align:center"; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200); }

  async function resync() {   // lấy lại toàn bộ từ Firebase: quên mốc đã đồng bộ → so lại mọi khoá (gộp, ưu tiên bản trên mây) + kéo lại toàn bộ dữ liệu của trang
    if (pending()) { try { await quickPush(); } catch (e) {} }
    LS.s("cloud:meta", null); clearPull();
    try { sessionStorage.removeItem("cloud:rl:" + location.pathname); } catch (e) {}
    return syncNow("resync");
  }
  async function syncNow(why) {
    if (!cfg() || !auth()) return null;
    try { var r = await fullSync(why); if (afterPull(r)) return r; try { sessionStorage.removeItem("cloud:rl:" + location.pathname); } catch (e) {} await hooks(); draw(); return r; }
    catch (e) { setErr(e); throw e; }
  }
  /* ---------- trạng thái lưu (nhãn ☁️ góc dưới trái) ---------- */
  var ST = { s: "", t: 0, m: "" }, pTimer = null;
  function dirtyIDB() { var n = 0; ["cloud:xdirty", "cloud:idirty"].forEach(function (k) { n += (J(k, []) || []).length; }); return n; }
  function pending() {   // số mục chưa lên mây
    if (!auth()) return 0;
    var meta = J("cloud:meta", {}); if (!Object.keys(meta).length) return 1;
    return localKeys().filter(function (k) { var m = meta[k]; return !m || m.h !== hash(LS.g(k)); }).length + dirtyIDB();
  }
  function setST(s, m) { ST.s = s; ST.m = m || ""; if (s === "saved") ST.t = Date.now(); badge(); }
  function changed() {   // trang vừa ghi dữ liệu → hẹn lưu sau 2,5 giây (gộp nhiều lần ghi liền nhau)
    if (!auth() || !cfg()) return;
    if (ST.s !== "saving") setST("pending");
    clearTimeout(pTimer); pTimer = setTimeout(saveNow, 2500);
  }
  async function saveNow() {
    clearTimeout(pTimer); if (!auth() || !cfg()) return badge();
    if (!navigator.onLine) { setST("offline"); return; }
    if (busy) { pTimer = setTimeout(saveNow, 1500); return; }
    setST("saving");
    try {
      if (!Object.keys(J("cloud:meta", {})).length) await syncNow("first"); else await quickPush();
      if (dirtyIDB()) await hooks("quick");
      var n = pending(); setST(n ? "pending" : "saved"); if (n) pTimer = setTimeout(saveNow, 5000);
    } catch (e) { setErr(e); setST(e.status === 0 || e.code === "NET" ? "offline" : "error", vnErr(e)); }
  }
  (function hookStorage() {   // bắt mọi lần trang ghi localStorage của các khoá cần đồng bộ
    try {
      var P = Storage.prototype, set = P.setItem, rm = P.removeItem;
      P.setItem = function (k) { set.apply(this, arguments); try { if (this === localStorage && (own(k) || k === "cloud:xdirty" || k === "cloud:idirty")) changed(); } catch (e) {} };
      P.removeItem = function (k) { rm.apply(this, arguments); try { if (this === localStorage && own(k)) changed(); } catch (e) {} };
    } catch (e) {}
  })();
  var BADGE = null;
  function hubHref() { var h = document.getElementById("hubBack"); return h ? h.getAttribute("href") + "#cloud" : "#cloud"; }
  function badge() {
    if (!document.body) return;
    if (!cfg()) { if (BADGE) BADGE.remove(); BADGE = null; return; }
    if (!BADGE) {
      BADGE = document.createElement("a"); BADGE.id = "cloudBadge"; document.body.appendChild(BADGE);
      var st = document.createElement("style"); st.textContent = "#cloudBadge{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9999;display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 13px;border-radius:999px;background:#fffdf8;color:#1f1b14!important;border:1px solid #e7dfd0;font:700 12.5px/1 'Be Vietnam Pro',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-decoration:none!important;box-shadow:0 6px 18px -10px rgba(0,0,0,.45);cursor:pointer;transition:transform .25s,opacity .25s}#cloudBadge i{font-style:normal}#cloudBadge.ok{color:#15803d!important}#cloudBadge.warn{color:#b45309!important}#cloudBadge.bad{color:#b91c1c!important;border-color:#fca5a5}#cloudBadge.off{color:#6f685b!important}#cloudBadge .sp{width:11px;height:11px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:cbs .8s linear infinite}@keyframes cbs{to{transform:rotate(360deg)}}#cloudBadge.hb-hide{transform:translateY(calc(100% + 30px));opacity:0;pointer-events:none}body.dark #cloudBadge,:root[data-theme=dark] #cloudBadge{background:#1f1d17;border-color:#353026;color:#f1ebdf!important}body.dark #cloudBadge.ok{color:#4ade80!important}@media (max-width:640px){#cloudBadge{height:40px;padding:0 12px}#cloudBadge.ok .tx{display:none}}@media print{#cloudBadge{display:none}}";
      document.head.appendChild(st);
      BADGE.addEventListener("click", function (e) { if (auth() && ST.s !== "error") { e.preventDefault(); saveNow(); } });
      var hb = document.getElementById("hubBack");
      var place = function () { var r = hb && hb.getBoundingClientRect(); BADGE.style.left = (r && r.width ? r.right + 8 : 16) + "px"; };
      place(); addEventListener("resize", place); setTimeout(place, 900);
      if (hb && window.MutationObserver) new MutationObserver(function () { BADGE.classList.toggle("hb-hide", hb.classList.contains("hb-hide")); place(); }).observe(hb, { attributes: true, attributeFilter: ["class"] });
    }
    var a = auth(), s = ST.s, cls = "", ic = "☁️", tx = "", ti = "";
    if (!a) { cls = "off"; tx = "Chưa đăng nhập"; ti = "Tiến độ chỉ lưu trên trình duyệt này — bấm để đăng nhập lưu trữ đám mây"; BADGE.href = hubHref(); }
    else {
      BADGE.href = hubHref();
      var hm = function (t) { var d = new Date(t); return d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2); };
      if (s === "saving") { ic = '<i class="sp"></i>'; tx = "Đang lưu…"; ti = "Đang lưu lên mây"; }
      else if (s === "pending") { cls = "warn"; ic = "☁️"; tx = "Chưa lưu"; ti = "Có thay đổi chưa lên mây — tự lưu sau vài giây (bấm để lưu ngay)"; }
      else if (s === "offline") { cls = "warn"; ic = "📴"; tx = "Offline · chưa lưu"; ti = "Không có mạng — dữ liệu vẫn trên máy, có mạng lại sẽ tự lưu"; }
      else if (s === "error") { cls = "bad"; ic = "⚠️"; tx = "Lỗi lưu"; ti = (ST.m || "Không lưu được") + " — bấm để xem"; }
      else if (s === "saved" || (!s && !pending())) { cls = "ok"; ic = "✓"; var L = J("cloud:last", null), t = ST.t || (L && L.t); tx = "Đã lưu" + (t ? " " + hm(t) : ""); ti = "Mọi thay đổi đã lên mây" + (t ? " lúc " + new Date(t).toLocaleString("vi-VN") : ""); }
      else { cls = "warn"; tx = "Chưa lưu"; ti = "Có thay đổi chưa lên mây"; }
    }
    BADGE.className = cls; BADGE.title = ti; BADGE.setAttribute("aria-label", "Trạng thái lưu: " + tx);
    BADGE.innerHTML = (ic.charAt(0) === "<" ? ic : "<i>" + ic + "</i>") + '<span class="tx">' + tx + "</span>";
  }
  addEventListener("online", function () { if (auth() && pending()) saveNow(); });
  addEventListener("offline", function () { if (auth()) setST("offline"); });
  var navAt = 0;   // bấm link sang trang khác trong Góc tự học: không hỏi (trang sau sẽ tự lưu nốt), chỉ hỏi khi đóng tab / trình duyệt
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href]"); if (!a) return; var h = a.getAttribute("href") || ""; if (h.charAt(0) === "#" || a.target === "_blank" || /^(mailto|javascript):/i.test(h)) return; try { var u = new URL(h, location.href); if (u.origin === location.origin || u.protocol === "file:") navAt = Date.now(); } catch (er) {} }, true);
  addEventListener("beforeunload", function (e) {   // còn thay đổi chưa lên mây → trình duyệt hỏi lại trước khi đóng
    if (!auth() || !cfg()) return;
    if (Date.now() - navAt < 3000) { if (pending()) saveNow(); return; }
    if (pending() > 0 || ST.s === "saving") { saveNow(); e.preventDefault(); e.returnValue = ""; return ""; }
  });

  function loadBar(on) {   // vạch mảnh trên cùng trang khi đang lấy dữ liệu mới nhất từ Firebase lúc mở trang
    var el = document.getElementById("cloudLoad");
    if (!on) { if (el) el.remove(); return; }
    if (el || !document.body) return;
    el = document.createElement("div"); el.id = "cloudLoad"; el.title = "Đang lấy dữ liệu mới nhất từ Firebase…";
    el.style.cssText = "position:fixed;left:0;top:0;height:3px;width:100%;z-index:10001;background:linear-gradient(90deg,transparent,#0f766e,transparent);background-size:40% 100%;background-repeat:no-repeat;animation:cloudLd 1.1s linear infinite";
    var st = document.createElement("style"); st.textContent = "@keyframes cloudLd{from{background-position:-40% 0}to{background-position:140% 0}}"; el.appendChild(st);
    document.body.appendChild(el); setTimeout(function () { loadBar(false); }, 15000);
  }
  var hiddenAt = 0;
  function start() {
    draw(); badge();
    if (!cfg() || !auth()) return;
    loadBar(true);
    setTimeout(function () { setST("saving"); syncNow("load").finally(function () { loadBar(false); }).then(function () { var n = pending(); setST(n ? "pending" : "saved"); if (n) changed(); }).catch(function (e) { setST(e.code === "NET" ? "offline" : "error", vnErr(e)); }); }, 600);
    setInterval(function () { if (!document.hidden && pending()) saveNow(); }, 30000);
    document.addEventListener("visibilitychange", function () {
      if (!auth()) return;
      if (document.hidden) { hiddenAt = Date.now(); if (pending()) saveNow(); }
      else if (hiddenAt && Date.now() - hiddenAt > 120000) syncNow("visible").then(function () { setST(pending() ? "pending" : "saved"); }).catch(function () {});
    });
  }
  var hq = 0; function hooksQuick() { if (Date.now() - hq < 25000) return; hq = Date.now(); return hooks("quick"); }   // “quick”: trang chỉ đẩy phần đã đổi, không kéo về

  /* ---------- giao diện (chỉ vẽ nếu trang có #cloudBox — trang tổng) ---------- */
  var RULES = "rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    match /users/{uid}/{document=**} {\n      allow read, write: if request.auth != null && request.auth.uid == uid;\n    }\n  }\n}";
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ago(t) { var s = Math.round((Date.now() - t) / 1000); return s < 60 ? "vừa xong" : s < 3600 ? Math.round(s / 60) + " phút trước" : s < 86400 ? Math.round(s / 3600) + " giờ trước" : new Date(t).toLocaleString("vi-VN"); }
  var UI = { msg: "", cls: "", edit: false };
  function draw() {
    badge();
    var box = document.getElementById("cloudBox"); if (!box) return;
    var keep = {}; ["clEmail", "clPw", "clCfg"].forEach(function (id) { var el = document.getElementById(id); if (el) keep[id] = el.value; });   // vẽ lại không xoá chữ đang gõ
    var c = cfg(), a = auth(), l = J("cloud:last", null), er = J("cloud:err", null), h = "";
    if (!c || UI.edit) {
      h = '<p><b>Bước 1 — tạo project Firebase miễn phí</b> (khoảng 5 phút, chỉ làm một lần):</p><ol class="cl-steps">' +
        '<li>Mở <a href="https://console.firebase.google.com/" target="_blank" rel="noopener">console.firebase.google.com</a> → <b>Create a project</b> (đặt tên, ví dụ <i>goc-tu-hoc</i>; tắt Google Analytics cũng được).</li>' +
        '<li><b>Build → Authentication → Get started → Sign-in method → Email/Password → Enable → Save</b>.</li>' +
        '<li><b>Build → Firestore Database → Create database</b> → chọn bản <b>Standard</b>, vị trí gần (ví dụ <i>asia-southeast1</i>) → chế độ <b>production</b>.</li>' +
        '<li>Trong Firestore mở tab <b>Rules</b>, xoá hết rồi dán đoạn dưới → <b>Publish</b> (chỉ chính bạn đọc / ghi được dữ liệu của mình):<pre class="cl-pre">' + esc(RULES) + '</pre><button class="btn ghost" data-cl="rules">📋 Chép Rules</button></li>' +
        '<li>⚙️ <b>Project settings → General → Your apps → biểu tượng &lt;/&gt; (Web)</b> → đặt tên → <b>Register app</b> → chép đoạn <code>firebaseConfig</code> hiện ra.</li></ol>' +
        '<p><b>Bước 2 — dán cấu hình</b> (đoạn <code>firebaseConfig</code>, hoặc chỉ cần dòng apiKey và projectId):</p>' +
        '<textarea id="clCfg" rows="5" placeholder="const firebaseConfig = { apiKey: &quot;AIza…&quot;, authDomain: …, projectId: &quot;goc-tu-hoc-…&quot;, … };">' + (c ? esc('apiKey: "' + c.apiKey + '", projectId: "' + c.projectId + '"') : "") + '</textarea>' +
        '<div class="row"><button class="btn" data-cl="cfg">💾 Lưu cấu hình</button>' + (c ? '<button class="btn ghost" data-cl="cancel">Huỷ</button>' : "") + '</div>' +
        '<p class="cl-note">apiKey của Firebase dùng để trang biết gọi project nào, không phải mật khẩu; dữ liệu được bảo vệ bằng đăng nhập + Rules ở trên.</p>';
    } else if (!a) {
      h = '<p>Project: <b>' + esc(c.projectId) + '</b> · <a href="#" data-cl="edit">đổi cấu hình</a></p>' +
        '<p>Đăng nhập (máy đầu tiên thì bấm <b>Tạo tài khoản</b>; máy tính và điện thoại dùng <b>cùng</b> email này):</p>' +
        '<div class="row"><input type="email" id="clEmail" placeholder="Email" autocomplete="username"><input type="password" id="clPw" placeholder="Mật khẩu (≥ 6 ký tự)" autocomplete="current-password"></div>' +
        '<div class="row"><button class="btn" data-cl="in">🔐 Đăng nhập</button><button class="btn ghost" data-cl="up">✨ Tạo tài khoản</button></div>';
    } else {
      h = '<p>✅ Đang đồng bộ với <b>' + esc(a.email) + '</b> · project <b>' + esc(c.projectId) + '</b></p>' +
        '<p>' + (busy ? "⏳ Đang đồng bộ…" : l ? "Lần đồng bộ gần nhất: <b>" + ago(l.t) + "</b> · " + (l.keys || 0) + " mục dữ liệu trên mây" : "Chưa đồng bộ lần nào.") + '</p>' +
        '<div class="row"><button class="btn" data-cl="sync">🔄 Đồng bộ ngay</button><button class="btn ghost" data-cl="resync" title="Máy này thiếu dữ liệu so với máy khác? Bấm để so lại và kéo lại toàn bộ từ Firebase">⤵ Lấy lại toàn bộ từ Firebase</button><button class="btn ghost" data-cl="out">Đăng xuất khỏi máy này</button></div>' +
        '<p class="cl-note">Tự lưu vài giây sau mỗi thay đổi (nhãn ☁️ ở góc dưới trái mọi trang: <b>✓ Đã lưu</b> / <b>Chưa lưu</b> / <b>Đang lưu…</b>). Còn thay đổi chưa lưu mà đóng trang thì trình duyệt sẽ hỏi lại. Mất mạng vẫn học được, có mạng lại tự lưu. Đăng xuất không xoá dữ liệu.</p>';
    }
    if (er && a) h += '<p class="msg err">⚠️ ' + esc(er.m) + '</p>';
    if (UI.msg) h += '<p class="msg ' + UI.cls + '">' + esc(UI.msg) + '</p>';
    box.innerHTML = h;
    Object.keys(keep).forEach(function (id) { var el = document.getElementById(id); if (el && keep[id]) el.value = keep[id]; });  }
  function say(m, cls) { UI.msg = m; UI.cls = cls || ""; draw(); }
  document.addEventListener("click", async function (e) {
    var b = e.target.closest && e.target.closest("[data-cl]"); if (!b) return;
    var act = b.getAttribute("data-cl"); if (b.tagName === "A") e.preventDefault();
    if (act === "rules") { try { await navigator.clipboard.writeText(RULES); say("✓ Đã chép Rules", "ok"); } catch (er) { say("Không chép được — bôi đen đoạn Rules rồi Ctrl+C", "err"); } }
    if (act === "edit") { UI.edit = true; UI.msg = ""; draw(); }
    if (act === "cancel") { UI.edit = false; draw(); }
    if (act === "cfg") {
      var t = (document.getElementById("clCfg") || {}).value || "", k = t.match(/apiKey["']?\s*[:=]\s*["']([^"']+)["']/), p = t.match(/projectId["']?\s*[:=]\s*["']([^"']+)["']/);
      if (!k || !p) { say("Chưa thấy apiKey và projectId trong đoạn đã dán.", "err"); return; }
      var old = cfg(); LS.s("cloud:cfg", JSON.stringify({ apiKey: k[1].trim(), projectId: p[1].trim() }));
      if (old && old.projectId !== p[1].trim()) signOut();
      UI.edit = false; say("✓ Đã lưu cấu hình. Giờ đăng nhập / tạo tài khoản.", "ok");
    }
    if (act === "in" || act === "up") {
      var em = (document.getElementById("clEmail").value || "").trim(), pw = document.getElementById("clPw").value || "";
      if (!em || !pw) { say("Nhập email và mật khẩu.", "err"); return; }
      b.disabled = true; say("⏳ Đang " + (act === "up" ? "tạo tài khoản" : "đăng nhập") + "…");
      try { await signIn(em, pw, act === "up"); say("⏳ Đã đăng nhập — đang đồng bộ lần đầu (đẩy / gộp toàn bộ tiến độ)…"); var r = await syncNow("login"); if (r && !r.pulled.length) { say("✓ Đồng bộ xong: đã lưu " + r.pushed + " mục lên mây.", "ok"); setST(pending() ? "pending" : "saved"); } start2(); }
      catch (er) { b.disabled = false; if (auth()) setErr(er); say("❌ " + vnErr(er), "err"); }
    }
    if (act === "sync") { b.disabled = true; say("⏳ Đang đồng bộ…"); try { var r2 = await syncNow("manual"); if (r2 && !r2.pulled.length) { say("✓ Đã đồng bộ · đẩy lên " + r2.pushed + " mục", "ok"); setST(pending() ? "pending" : "saved"); } } catch (er) { say("❌ " + vnErr(er), "err"); } }
    if (act === "resync") { b.disabled = true; say("⏳ Đang so lại và kéo toàn bộ dữ liệu từ Firebase…"); try { var r3 = await resync(); if (r3 && !r3.pulled.length) { say("✓ Máy này đã khớp với Firebase.", "ok"); setST(pending() ? "pending" : "saved"); } } catch (er) { b.disabled = false; say("❌ " + vnErr(er), "err"); } }
    if (act === "out") { signOut(); setST(""); say("Đã đăng xuất. Dữ liệu trên máy này vẫn còn nguyên.", "ok"); }
  });
  var started2 = false; function start2() { if (started2) return; started2 = true; start(); }

  var API_OBJ = window.GTHCloud = { cfg: cfg, auth: auth, fs: fs, commit: commit, write: write, query: query, count: count, resync: resync, did: did, undid: undid, sync: syncNow, push: quickPush, save: saveNow, pending: pending, state: function () { return ST.s; }, vnErr: vnErr, merge: merge, hash: hash, draw: draw };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start2); else start2();
})();
