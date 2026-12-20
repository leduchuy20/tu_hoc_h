/* ☁️ Đồng bộ đám mây Góc tự học — Supabase (GoTrue Auth + PostgREST, schema: _src/supabase/schema.sql), gọi REST bằng fetch, không thư viện.
   10/12/2026 (giai đoạn 6b): đã gỡ Firebase. Nơi lưu nằm sau lớp STORE (mô tả bên dưới) để sau này thêm nơi lưu khác (Cloudflare D1…).
   _src/finalize.py chèn file này vào MỌI trang (khối CLOUD START … CLOUD END trước </body>, SAU script của trang),
   thay __PREFIXES__ bằng danh sách prefix trong _src/hub/hub_shell.html và __SBCFG__ bằng {url, key} của _src/supabase_config.json.

   Dữ liệu: bảng kv     = một khoá localStorage có prefix trong PREFIXES hoặc EXTRA (aikey: = API key AI): k, v, h (băm), rev
            bảng docs   = dữ liệu IndexedDB của từng trang (coll: stvx / stvi / stvr / stve; trang tự đồng bộ qua GTH_CLOUD_HOOKS + GTHCloud.docs)
            bảng inbox  = từ extension gửi vào Sổ từ vựng
   localStorage riêng của module (KHÔNG đồng bộ): cloud:auth {uid, email, tok, ref, exp, p}, cloud:meta {khoá: {h, u, n}}, cloud:last, cloud:err, cloud:sec, cloud:pull2:<coll>.
   Quy tắc: lúc mở trang + khi quay lại tab sau ≥ 2 phút + bấm “Đồng bộ ngay” → đồng bộ đủ (so băm 3 phía: máy này / mây / lần đồng bộ trước);
   mỗi 30 giây + khi rời tab → chỉ đẩy khoá đã đổi, kèm điều kiện phiên bản (mây đổi giữa chừng thì bị từ chối → đọc lại khoá đó + gộp).
   Có dữ liệu mới kéo về khi trang đang mở → tải lại trang (để trang không ghi đè bằng dữ liệu cũ trong bộ nhớ).
   API cho trang (window.GTHCloud): auth(), cfg(), store() → tên nơi lưu, docs.{pull, push, count}, inbox.{list, del}, sync, push, save, pending, state, vnErr… */
(function () {
  "use strict";
  if (window.GTHCloud) return;
  var PREFIXES = __PREFIXES__, SBDEF = __SBCFG__;
  var RTDEV = Math.random().toString(36).slice(2, 10);   // mã của TAB này (mỗi lần mở trang một mã) — gửi kèm mọi request, Realtime dùng để bỏ qua thay đổi của chính mình   // SBDEF: _src/supabase_config.json {url, key}
  var EXTRA = ["aikey:"];   // đồng bộ thêm (không có trong Xuất tiến độ): API key AI + model (03/12/2026, người dùng yêu cầu — máy mới đăng nhập là có key)
  var LS = {
    g: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    s: function (k, v) { try { if (v === null || v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  };
  function J(k, d) { try { var v = LS.g(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  var NOSYNC = ["aikey:usage"];   // 09/12/2026: bộ đếm lượt gọi AI đổi sau MỖI lần gọi → đồng bộ nó gây xung đột liên tục khi chạy lô (mỗi xung đột đọc lại toàn bộ) → mỗi máy tự đếm riêng
  // 10/12/2026: khoá chỉ là số liệu tính lại từ khoá khác hoặc trạng thái giao diện → máy khác ghi thì kéo về im lặng, không nhắc / không tải lại trang (Realtime)
  var QUIET = ["stv:summary", "hub:snap", "hub:others", "hub:plan", "hub:dark"];
  /* 🗂️ Giai đoạn 3 (17/12/2026): thẻ ôn + từ tự thêm của Sổ từ vựng CHỈ đồng bộ từng dòng (bảng docs, coll stvs / stvm) — hết gửi cả khối
     (~100 KB) mỗi lần lưu. Sổ gửi + kéo (tu_vung/_tools/stv_sync.js); trang chỉ cần ĐỌC (trang tổng) khai báo window.GTH_ROWS_READ = true →
     rowsRead() kéo dòng mới về localStorage (không gửi gì). Khối kv cũ không đồng bộ nữa; máy còn bản trang cũ ghi lại khối đó → legacyKv() gộp
     vào máy này một lần mỗi bản (cloud:pullkv = {khoá: rev đã gộp}), rồi Sổ gửi phần mới lên từng dòng. Trong trình duyệt hai khoá giữ nguyên. */
  var ROWK = { "stv:srs": "stvs", "stv:mine": "stvm" };
  function own(k) { return !!k && k.indexOf("cloud:") !== 0 && NOSYNC.indexOf(k) < 0 && !ROWK.hasOwnProperty(k) && PREFIXES.concat(EXTRA).some(function (p) { return k.indexOf(p) === 0; }); }
  function hash(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36) + "." + s.length; }
  function cfg() {   // cấu hình Supabase {url, key} (+ projectId = mã project để hiện trên giao diện)
    var s = J("cloud:sbcfg", null) || SBDEF; if (!s || !s.url || !s.key) return null;
    var u = String(s.url).replace(/\/+$/, ""); return { url: u, key: s.key, projectId: (/^https?:\/\/([^.\/]+)\./.exec(u) || [])[1] || u, apiKey: s.key };
  }
  function auth() { return J("cloud:auth", null); }
  function isObj(x) { return x && typeof x === "object" && !Array.isArray(x); }

  /* ---------- HTTP + lỗi dễ hiểu ---------- */
  function E(msg, st, code) { var e = new Error(msg); e.status = st; e.code = code; return e; }
  function vnErr(e) {
    var m = String((e && e.message) || e), c = String((e && e.code) || "");
    if (m === "NET") return "Không kết nối được tới máy chủ lưu trữ (mất mạng, hoặc trình duyệt chặn khi mở trang bằng file — thử mở bản GitHub Pages).";
    /* GoTrue trả error_code (invalid_credentials…), PostgREST trả code (42501, PGRST…) */
    if (/^CONFIRM_EMAIL/.test(m)) return "Đã tạo tài khoản — Supabase vừa gửi thư xác nhận tới email của bạn. Bấm link trong thư (xem cả mục Spam), rồi quay lại đăng nhập.";
    if (/invalid_credentials/i.test(c + m)) return "Sai email hoặc mật khẩu.";
    if (/mfa_verification_failed|mfa_challenge_expired/.test(c + m)) return "Mã 6 số không đúng (hoặc đã hết 30 giây) — nhập mã đang hiện trong app xác thực.";
    if (/insufficient_aal|aal2/i.test(c + m)) return "Cần nhập mã 6 số từ app xác thực để làm việc này.";
    if (/otp_expired|access_denied|flow_state/i.test(c + m)) return "Link trong thư đã hết hạn hoặc đã được dùng — gửi lại link mới.";
    if (/same_password/i.test(c + m)) return "Mật khẩu mới phải khác mật khẩu cũ.";
    if (/mfa_factor_name_conflict|too_many_enrolled_mfa_factors/i.test(c + m)) return "Đã có factor xác thực 2 bước đang dở — bấm Huỷ rồi bật lại.";
    if (/email_not_confirmed/i.test(c + m)) return "Email chưa được xác nhận — mở thư Supabase gửi khi tạo tài khoản (xem cả Spam) và bấm link, rồi đăng nhập lại.";
    if (/user_already_exists|email_exists/i.test(c + m)) return "Email này đã có tài khoản — bấm Đăng nhập.";
    if (/weak_password/i.test(c + m)) return "Mật khẩu quá yếu (ít nhất 6 ký tự).";
    if (/email_address_invalid|validation_failed/i.test(c + m)) return "Email không hợp lệ.";
    if (/over_email_send_rate_limit/i.test(c + m)) return "Supabase (gói miễn phí, chưa cài SMTP riêng) chỉ gửi được 2 thư mỗi giờ cho cả project — đợi khoảng 1 giờ rồi thử lại. Nếu đang tạo tài khoản: tài khoản có thể ĐÃ được tạo ở lần trước — mở thư xác nhận (xem cả Spam) rồi bấm Đăng nhập.";
    if (/over_request_rate_limit/i.test(c + m)) return "Gửi quá nhiều lần — đợi một lúc rồi thử lại.";
    if (/refresh_token_|session_not_found|bad_jwt|PGRST30[0-9]/i.test(c + m)) return "Phiên đăng nhập hết hạn — đăng nhập lại.";
    if (/42501|row-level security|permission denied/i.test(c + m)) return "Supabase từ chối (chưa chạy schema.sql, hoặc tài khoản đã bật 2 bước mà phiên chưa nhập mã).";
    if (/PGRST205|PGRST202/.test(c + m)) return "Database Supabase chưa có bảng / hàm cần thiết — chạy _src/supabase/schema.sql trong SQL Editor.";
    if (/Invalid API key/i.test(m)) return "Khoá Supabase (publishable key) không đúng — kiểm tra _src/supabase_config.json.";
    if (e.status === 429) return "Gửi quá nhiều yêu cầu một lúc — đợi một lát, trang sẽ tự gửi lại.";
    if (/payload size|too large|exceeds the (maximum|limit)/i.test(m)) return "Gói dữ liệu gửi lên quá lớn — sẽ thử lại theo gói nhỏ hơn.";
    if (e.status >= 500) return "Máy chủ " + SN() + " đang lỗi (HTTP " + e.status + ") — sẽ tự thử lại.";
    return m;
  }

  /* ======================================================================
     🗄️ LỚP STORE (09/12/2026 — giai đoạn 1 của đợt chuyển sang Supabase, xem mục “🗄️ Chuyển sang Supabase” trong CLAUDE.md)
     MỌI lệnh gọi mạng tới nơi lưu đi qua STORE; phần còn lại của file (đồng bộ, gộp, nhãn ☁️, hộp đăng nhập) không biết đang dùng nơi lưu nào.
     Thêm nơi lưu mới (Cloudflare D1…) = viết thêm một object cùng giao diện rồi gán vào STORE.
       STORE.name                                   "supabase" | …
       STORE.auth  signIn(email, pw, create)        → phiên đã lưu (setAuth) | { mfa: {...} } khi tài khoản bật 2 bước
                   mfaDone(p, code) · lookup() → {ev, mfa: [...]} · sendVerify() · sendReset(email) · changePw(old, code, new)
                   enrollStart(pw) → {key, uri, sess, len} · enrollDone(sess, code) · unenroll(pw, code) · token() → chuỗi token
                   (tuỳ chọn) fromLink(q) → {ok} | {mfa} | {recovery} — link trong thư quay về trang · recoverDone(rec, mật khẩu mới, mã)
       STORE.kv    list() → {khoá: {h, u, n}}       (u = “phiên bản” trên mây do nơi lưu tự định nghĩa — engine coi là chuỗi mờ)
                   head(keys) → như list, chỉ các khoá đó (khoá không có trên mây thì vắng)
                   get(k, r) → giá trị (chuỗi) · del(items [{k, u, n}])
                   put(items [{k, v, h, pre: u | null = “phải chưa có trên mây”, oldN}], onDone(k, {h, u, n}))
                     → số mục đã ghi; mây đã đổi so với pre → ném lỗi code "CONFLICT" (status 409), mục đã ghi trước đó vẫn gọi onDone
       STORE.docs  pull(coll, mark, onPage) → {docs: [{id, v, del}], mark}   (mark mờ, trang lưu ở cloud:pull2:<coll>)
                   push(coll, [{id, v | null = xoá}]) → số mục đã ghi (lỗi giữa chừng: e.wrote) · count(coll, onlyDel)
       STORE.inbox list() → [{id, w, act, ctx, url, t, ai, sense}] · del(ids)
       STORE.usage() → {mine, db, rows} (byte) — dung lượng (tuỳ chọn)
       STORE.realtime (tuỳ chọn) {url() → địa chỉ websocket, table} — ⚡ Realtime nghe bảng tín hiệu (xem khối RT)
       STORE.kv.history (tuỳ chọn) list() → [{k, day, ver_at, rev}] · get(k, day) → giá trị cũ — 🕘 lịch sử tiến độ
       STORE.dump(step) → {kv: {k: v}, docs: {coll: {id: v | null = đã xoá}}, inbox: [{id, data}]} · STORE.inbox.put(rows) — 💾 sao lưu / khôi phục
     ====================================================================== */
  function conflict() { return E("CONFLICT", 409, "CONFLICT"); }
  function setAuth(uid, email, j) {   // lưu phiên đăng nhập (j: idToken, refreshToken, expiresIn?) — dùng chung cho mọi nơi lưu
    var a = { uid: uid, email: email, tok: j.idToken, ref: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 - 120000, p: "supabase" };
    var old = auth(); if (!old || old.uid !== a.uid) { LS.s("cloud:meta", null); clearPull(); }
    LS.s("cloud:auth", JSON.stringify(a)); LS.s("cloud:err", null);
    return a;
  }
  function clearPull() { try { Object.keys(localStorage).forEach(function (k) { if (/^cloud:(pull|xinit)/.test(k)) localStorage.removeItem(k); }); } catch (e) {} }
  function signOut() { try { rtStop(); rtBar(false); RT.kv = false; } catch (e) {} LS.s("cloud:auth", null); LS.s("cloud:meta", null); LS.s("cloud:last", null); LS.s("cloud:err", null); LS.s("cloud:sec", null); clearPull(); }
  function sessionExpired(a) {   // nơi lưu thu hồi phiên (đổi mật khẩu, bật / tắt 2 bước, tài khoản bị khoá…) → đăng xuất máy này, mời đăng nhập lại; dữ liệu trên máy giữ nguyên
    LG.em = (a && a.email) || LG.em; signOut(); setST(""); toast("☁️ Phiên đăng nhập đã hết — đăng nhập lại để tiếp tục lưu lên mây"); setTimeout(function () { openLogin("in"); }, 400);
    return E("Phiên đăng nhập đã hết — đăng nhập lại", 401, "NOAUTH");
  }

  /* ---------------------------------------------------------------- Supabase (GoTrue Auth + PostgREST, schema: _src/supabase/schema.sql)
     Giai đoạn 2 (09/12/2026): đăng nhập email / mật khẩu, kv, docs, hộp thư. Giai đoạn 3: xác thực 2 bước TOTP (factors), link trong thư (fromLink, recoverDone).
     Supabase không tính tiền theo lượt đọc → mở trang luôn đồng bộ đầy đủ (liệt kê kv = 1 request).
     kv: u = rev (số, dạng chuỗi), ghi có điều kiện qua RPC kv_put. docs: kéo theo con trỏ (updated_at, id), mốc lùi 60 giây (README). */
  var SUPABASE = (function () {
    function pageOf(coll) { return coll === "stvi" ? 100 : 1000; }   // 10/12/2026: 300 → 1000 mục / lần đọc (ảnh là data URL lớn → 100)
    function C() { var c = cfg(); if (!c) throw E("Chưa có cấu hình Supabase (_src/supabase_config.json)"); return c; }
    function ql(s) { return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"'; }   // giá trị trong in.(…) / or=(…) của PostgREST
    function enc(s) { return encodeURIComponent(s); }
    async function sreq(path, opt, raw) {   // gọi Supabase; lỗi → E(“mã: thông báo”, status, mã) — GoTrue trả {error_code, msg}, PostgREST trả {code, message}
      var c = C(), h = Object.assign({ apikey: c.key, "Content-Type": "application/json", "x-client-info": "gth/" + RTDEV }, (opt && opt.headers) || {}), r;
      try { r = await fetch(c.url + path, Object.assign({}, opt || {}, { headers: h })); }
      catch (e) {   // 13/12/2026: mạng chập chờn (yêu cầu đứt giữa chừng, máy vẫn báo có mạng) → gửi lại MỘT lần sau 1,5 giây. Chỉ với /rest/v1/ (kv_put có điều kiện rev: lần đầu đã ghi thì lần sau báo xung đột → resolveKeys; upsert docs ghi lại cùng nội dung); không lặp với đăng nhập / mã 2 bước
        if (path.indexOf("/rest/v1/") !== 0 || navigator.onLine === false) throw E("NET", 0, "NET");
        await new Promise(function (ok) { setTimeout(ok, 1500); });
        try { r = await fetch(c.url + path, Object.assign({}, opt || {}, { headers: h })); } catch (e2) { throw E("NET", 0, "NET"); }
      }
      var txt = ""; try { txt = await r.text(); } catch (e) {}
      var j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
      if (!r.ok) {
        var code = j ? String(j.error_code || (typeof j.code === "string" ? j.code : "") || j.error || "") : "", msg = j ? String(j.msg || j.message || j.error_description || "") : "";
        throw E((code ? code + ": " : "") + (msg || ("HTTP " + r.status)), r.status, code || ("HTTP" + r.status));
      }
      return raw ? { j: j, r: r } : j;
    }
    function lockRefresh(fn) { try { if (navigator.locks && navigator.locks.request) return navigator.locks.request("gth-sb-refresh", fn); } catch (e) {} return fn(); }
    function save(j, p) { var u = j.user || {}; return setAuth(u.id || (p && p.uid), u.email || (p && p.email), { idToken: j.access_token, refreshToken: j.refresh_token, expiresIn: j.expires_in }); }
    function bearer(tok) { return { Authorization: "Bearer " + tok }; }
    function jwtBody(t) { try { return JSON.parse(decodeURIComponent(escape(atob(String(t).split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))))); } catch (e) { return {}; } }
    function userOf(tok) { return sreq("/auth/v1/user", { headers: bearer(tok) }); }
    function totpOf(u) { return ((u && u.factors) || []).filter(function (f) { return f.status === "verified" && f.factor_type === "totp"; })[0] || null; }
    /* 🔐 Xác thực 2 bước (giai đoạn 3): đăng nhập bằng mật khẩu chỉ được phiên aal1; tài khoản có factor TOTP đã xác minh thì RLS (mfa_ok) chặn
       mọi dữ liệu tới khi challenge + verify mã 6 số → phiên aal2. Phiên aal1 KHÔNG lưu vào cloud:auth (giữ trong p, chờ mã). */
    async function stepUp(p, code) {   // p: {tok, factor} → phiên aal2 (JSON giống token endpoint)
      var ch = await sreq("/auth/v1/factors/" + enc(p.factor) + "/challenge", { method: "POST", headers: bearer(p.tok), body: "{}" });
      return sreq("/auth/v1/factors/" + enc(p.factor) + "/verify", { method: "POST", headers: bearer(p.tok), body: JSON.stringify({ challenge_id: ch.id, code: String(code || "").replace(/\D/g, "") }) });
    }
    async function fresh(pw, code) {   // xác thực lại (đổi mật khẩu, bật / tắt 2 bước): mật khẩu (+ mã nếu đã bật) → lưu phiên mới (aal2 nếu có 2 bước)
      var a = auth(); if (!a) throw E("Chưa đăng nhập", 401, "NOAUTH");
      var j = await sreq("/auth/v1/token?grant_type=password", { method: "POST", body: JSON.stringify({ email: a.email, password: pw }) }), f = totpOf(j.user);
      if (f) { if (!/\d{6}/.test(String(code || ""))) throw E("MISSING_CODE"); j = await stepUp({ tok: j.access_token, factor: f.id }, code); }
      return save(j, a);
    }
    /* ----- đăng nhập ----- */
    async function signIn(email, pw, create) {
      var j;
      if (create) {
        j = await sreq("/auth/v1/signup?redirect_to=" + enc(hubAbs()), { method: "POST", body: JSON.stringify({ email: email, password: pw }) });
        if (!j || !j.access_token) throw E("CONFIRM_EMAIL", 200, "CONFIRM_EMAIL");   // project bật “Confirm email”: chưa có phiên, chờ người dùng bấm link trong thư
      } else j = await sreq("/auth/v1/token?grant_type=password", { method: "POST", body: JSON.stringify({ email: email, password: pw }) });
      var f = totpOf(j.user);   // GoTrue chỉ trả “factors” khi tài khoản có factor
      if (f) return { mfa: { tok: j.access_token, factor: f.id, uid: j.user.id, email: j.user.email || email } };
      return save(j);
    }
    async function mfaDone(p, code) { return save(await stepUp(p, code), p); }
    async function token() {
      var a = auth(); if (!a) throw E("Chưa đăng nhập", 401, "NOAUTH");
      if (Date.now() < a.exp) return a.tok;
      return lockRefresh(async function () {   // refresh token của Supabase chỉ dùng được một lần → khoá giữa các tab, đọc lại phiên sau khi có khoá
        var b = auth(); if (!b) throw E("Chưa đăng nhập", 401, "NOAUTH");
        if (Date.now() < b.exp) return b.tok;   // tab khác vừa làm mới xong
        var j;
        try { j = await sreq("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: JSON.stringify({ refresh_token: b.ref }) }); }
        catch (e) { if (e.code !== "NET" && (e.status === 400 || e.status === 401 || e.status === 403)) throw sessionExpired(b); throw e; }
        b.tok = j.access_token; b.ref = j.refresh_token || b.ref; b.exp = Date.now() + (+j.expires_in || 3600) * 1000 - 120000;
        LS.s("cloud:auth", JSON.stringify(b)); return b.tok;
      });
    }
    async function lookup() {
      var u = await rest("/auth/v1/user");
      var s = { ev: !!(u && u.email_confirmed_at), mfa: ((u && u.factors) || []).filter(function (f) { return f.status === "verified"; }).map(function (f) { return { id: f.id, name: f.friendly_name || "", at: f.created_at || "", totp: f.factor_type === "totp" }; }), t: Date.now() };
      LS.s("cloud:sec", JSON.stringify(s)); return s;
    }
    function sendVerify() { return sreq("/auth/v1/resend?redirect_to=" + enc(hubAbs()), { method: "POST", body: JSON.stringify({ type: "signup", email: auth().email }) }); }
    function sendReset(email) { return sreq("/auth/v1/recover?redirect_to=" + enc(hubAbs()), { method: "POST", body: JSON.stringify({ email: email }) }); }
    async function changePw(oldPw, code, newPw) {
      await fresh(oldPw, code);   // kiểm tra mật khẩu cũ (+ mã) → phiên aal2 nếu đã bật 2 bước (Supabase đòi aal2 để đổi mật khẩu)
      await rest("/auth/v1/user", { method: "PUT", body: JSON.stringify({ password: newPw }) });
      return auth();
    }
    async function enrollStart(pw) {   // → { key, uri, sess = id factor, len }
      await fresh(pw);
      var u = await rest("/auth/v1/user");   // factor chưa xác minh của lần bật dở trước → xoá (trùng tên thì Supabase từ chối tạo mới)
      for (var i = 0, fs = (u && u.factors) || []; i < fs.length; i++) if (fs[i].status !== "verified") await rest("/auth/v1/factors/" + enc(fs[i].id), { method: "DELETE" });
      var j = await rest("/auth/v1/factors", { method: "POST", body: JSON.stringify({ factor_type: "totp", friendly_name: "App xác thực", issuer: "Góc tự học" }) }), t = (j && j.totp) || {};
      if (!t.secret) throw E("TOTP_NOT_ENABLED");
      return { key: t.secret, sess: j.id, len: 6, uri: t.uri || ("otpauth://totp/" + encodeURIComponent("Góc tự học") + ":" + encodeURIComponent(auth().email) + "?secret=" + t.secret + "&issuer=" + encodeURIComponent("Góc tự học")) };
    }
    async function enrollDone(sess, code) { save(await stepUp({ tok: await token(), factor: sess }, code), auth()); return lookup(); }
    async function unenroll(pw, code) {
      await fresh(pw, code);   // phiên aal2 mới gỡ được factor đã xác minh
      var u = await rest("/auth/v1/user");
      for (var i = 0, fs = (u && u.factors) || []; i < fs.length; i++) await rest("/auth/v1/factors/" + enc(fs[i].id), { method: "DELETE" });
      return lookup();
    }
    /* Link trong thư Supabase quay về trang với #access_token=…&refresh_token=…&type=signup|recovery|magiclink (xử lý ở linkFlow).
       → { ok: email } đã đăng nhập · { mfa: p } cần mã 6 số · { recovery: rec } chờ đặt mật khẩu mới (chưa lưu phiên). */
    async function fromLink(q) {
      var tok = q.access_token, b = jwtBody(tok), u = await userOf(tok), f = totpOf(u);
      var base = { tok: tok, ref: q.refresh_token, exp: +q.expires_in || 3600, uid: u.id || b.sub, email: u.email || b.email, factor: f ? f.id : null };
      if (q.type === "recovery") return { recovery: base };
      if (f && b.aal !== "aal2") return { mfa: base };
      save({ access_token: tok, refresh_token: q.refresh_token, expires_in: base.exp, user: { id: base.uid, email: base.email } }); return { ok: base.email };
    }
    async function recoverDone(rec, newPw, code) {   // đặt mật khẩu mới bằng phiên “recovery” (đã bật 2 bước → cần mã để lên aal2)
      var tok = rec.tok, j = null;
      if (rec.factor) { if (!/\d{6}/.test(String(code || ""))) throw E("MISSING_CODE"); j = await stepUp({ tok: tok, factor: rec.factor }, code); tok = j.access_token; }
      await sreq("/auth/v1/user", { method: "PUT", headers: bearer(tok), body: JSON.stringify({ password: newPw }) });
      return save(j || { access_token: rec.tok, refresh_token: rec.ref, expires_in: rec.exp }, rec);
    }
    /* ----- REST có token; 401 vì token hết hạn → làm mới một lần rồi gọi lại ----- */
    async function rest(path, opt, again, raw) {
      var t = await token(), o = Object.assign({}, opt || {}); o.headers = Object.assign({ Authorization: "Bearer " + t }, o.headers || {});
      try { return await sreq(path, o, raw); }
      catch (e) {
        var a = auth(); if (e.status === 401 && !again && a && /PGRST30|JWT|bad_jwt/i.test(e.message)) { a.exp = 0; LS.s("cloud:auth", JSON.stringify(a)); return rest(path, opt, true, raw); }
        if (a && /42501/.test(e.message) && path.indexOf("/rest/") === 0 && jwtBody(t).aal !== "aal2") {   // RLS chặn: tài khoản vừa bật 2 bước ở máy khác mà phiên máy này mới aal1 → đăng nhập lại kèm mã
          var u = null; try { u = await userOf(t); } catch (e2) {}
          if (totpOf(u)) throw sessionExpired(a);
        }
        throw e;
      }
    }
    /* ----- kv ----- */
    async function kvList() {
      var remote = {};
      for (var off = 0; off < 1e6; off += 1000) {
        var rows = await rest("/rest/v1/kv?select=k,h,rev&order=k.asc&limit=1000&offset=" + off) || [];
        rows.forEach(function (r) { remote[r.k] = { h: r.h, u: String(r.rev), n: 1 }; });
        if (rows.length < 1000) break;
      }
      return remote;
    }
    async function kvHead(keys) {
      var remote = {};
      for (var i = 0; i < keys.length; i += 40) {
        var part = keys.slice(i, i + 40), rows = await rest("/rest/v1/kv?select=k,h,rev&k=in." + enc("(" + part.map(ql).join(",") + ")")) || [];
        rows.forEach(function (r) { remote[r.k] = { h: r.h, u: String(r.rev), n: 1 }; });
      }
      return remote;
    }
    async function kvGet(k) {
      var rows = await rest("/rest/v1/kv?select=v&k=eq." + enc(k)) || [];
      if (!rows.length) throw E("NOT_FOUND", 404, "NOT_FOUND");
      return rows[0].v;
    }
    async function kvRpc(items) { return (await rest("/rest/v1/rpc/kv_put", { method: "POST", body: JSON.stringify({ items: items }) })) || []; }
    async function kvPut(items, onDone) {   // gói ≤ 200 mục / ~1,5 MB; mục xung đột không chặn các mục khác — xong cả gói mới báo CONFLICT
      var wrote = 0, bad = 0;
      for (var i = 0; i < items.length;) {
        var part = [], bytes = 0;
        while (i < items.length && part.length < 200 && (!part.length || bytes + items[i].v.length < 1.5e6)) { bytes += items[i].v.length; part.push(items[i]); i++; }
        var byK = {}; part.forEach(function (it) { byK[it.k] = it; });
        var res;
        try { res = await kvRpc(part.map(function (it) { return { k: it.k, v: it.v, h: it.h, rev: it.pre == null ? 0 : +it.pre }; })); }
        catch (e) { e.wrote = wrote; throw e; }
        res.forEach(function (r) { if (r.ok) { onDone(r.key, { h: byK[r.key].h, u: String(r.rev_now), n: 1 }); wrote++; } else bad++; });
      }
      if (bad) { var ce = conflict(); ce.wrote = wrote; throw ce; }
      return wrote;
    }
    /* 🕘 lịch sử tiến độ (bảng kv_history, trigger tự ghi một bản cũ / khoá / ngày, 30 ngày) — chỉ đọc */
    async function histList() { return (await rest("/rest/v1/kv_history?select=k,day,ver_at,rev&order=k.asc,day.desc&limit=3000")) || []; }
    async function histGet(k, day) { var r = (await rest("/rest/v1/kv_history?select=v&k=eq." + enc(k) + "&day=eq." + enc(day) + "&limit=1")) || []; return r[0] ? r[0].v : null; }
    /* 🕘 lịch sử từng dòng docs nhóm stvs / stvm (12/12/2026, bảng docs_history: một bản cũ / dòng / ngày, 30 ngày) — chỉ đọc */
    /* 🩺 Kiểm tra sổ (17/12/2026): danh sách mục KHÔNG kèm nội dung (Từ liên quan ~6.700 mục — chỉ cần biết có / đã xoá / lúc nào) và toàn bộ lịch sử 30 ngày của một nhóm */
    async function docsList(coll) {
      var all = [], last = "";
      for (var page = 0; page < 1000; page++) {
        var rows = await rest("/rest/v1/docs?select=id,del,updated_at&coll=eq." + enc(coll) + (last ? "&id=gt." + enc(last) : "") + "&order=id.asc&limit=1000") || [];
        rows.forEach(function (r) { all.push({ id: r.id, del: !!r.del, at: r.updated_at }); });
        if (rows.length < 1000) break; last = rows[rows.length - 1].id;
      }
      return all;
    }
    async function docsHistAll(coll) {
      var all = [];
      for (var off = 0; off < 1e6; off += 1000) {
        var rows = await rest("/rest/v1/docs_history?select=id,day,v,del&coll=eq." + enc(coll) + "&order=id.asc,day.asc&limit=1000&offset=" + off) || [];
        all = all.concat(rows); if (rows.length < 1000) break;
      }
      return all;
    }
    async function docsHist(coll, id) { return (await rest("/rest/v1/docs_history?select=day,v,del,ver_at&coll=eq." + enc(coll) + "&id=eq." + enc(id) + "&order=day.desc&limit=40")) || []; }
    async function kvDel(items) { await kvRpc(items.map(function (it) { return { k: it.k, del: true, rev: +it.u }; })); return items.length; }
    /* ----- docs ----- */
    /* Kéo theo con trỏ (updated_at, id). Một ghi đang chạy dở lúc ta đọc có thể hiện ra muộn với updated_at SỚM hơn mốc → lần sau quét lại từ
       “giờ máy chủ lúc đọc lần trước − 60 giây” (mark.r, lấy từ header Date của PostgREST), nếu mốc ấy sớm hơn mục mới nhất đã thấy (mark.t).
       10/12/2026: trước đây lùi 60 giây tính từ mark.t → các mục ghi dồn trong một phút (lô AI, đợt chép từ Firebase) bị kéo lại MỖI lần mở Sổ.
       Mark cũ (không có r) → lùi từ mark.t như trước, một lần. Trang sau được tải trước trong lúc trang này đang ghi vào máy (onPage). */
    async function docsPull(coll, mark, onPage) {
      var all = [], n = pageOf(coll), last = mark && mark.t ? { t: mark.t, id: mark.id || "" } : null, srv = "", cur = null;
      if (last) {
        var mt = Date.parse(last.t), rt = mark.r ? Date.parse(mark.r) - 60000 : mt - 60000;
        cur = rt >= mt ? { t: last.t, id: last.id } : { t: new Date(rt).toISOString(), id: "" };
      }
      var get = function (c) {
        var q = "/rest/v1/docs?select=id,v,del,updated_at&coll=eq." + enc(coll) + "&order=updated_at.asc,id.asc&limit=" + n;
        if (c) q += "&or=" + enc("(updated_at.gt." + ql(c.t) + ",and(updated_at.eq." + ql(c.t) + ",id.gt." + ql(c.id) + "))");
        return rest(q, null, false, true);
      };
      var out = function () { return last ? { t: last.t, id: last.id, r: srv || (mark && mark.r) || "" } : null; };
      var pend = get(cur);
      for (var page = 0; page < 10000; page++) {
        var x = await pend, rows = (x && x.j) || [];
        if (!page) { var d = x && x.r && x.r.headers.get("date"); if (d && !isNaN(Date.parse(d))) srv = new Date(Date.parse(d)).toISOString(); }   // giờ máy chủ lúc đọc trang đầu
        if (rows.length) { cur = { t: rows[rows.length - 1].updated_at, id: rows[rows.length - 1].id }; last = cur; }
        var more = rows.length >= n; if (more) pend = get(cur);
        var docs = rows.map(function (r) { return { id: r.id, v: r.v, del: !!r.del }; });
        if (onPage) { if (docs.length) await onPage(docs, out()); } else all = all.concat(docs);
        if (!more) break;
      }
      return { docs: all, mark: out() };
    }
    async function docsPush(coll, items) {
      var uid = auth().uid, rows = items.map(function (it) { return { user_id: uid, coll: coll, id: it.id, v: it.v != null ? it.v : null, del: it.v == null }; });
      try { await rest("/rest/v1/docs?on_conflict=user_id,coll,id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows) }); }
      catch (e) { e.wrote = 0; throw e; }
      return rows.length;
    }
    async function docsCount(coll, onlyDel) {
      var x = await rest("/rest/v1/docs?select=id&coll=eq." + enc(coll) + (onlyDel ? "&del=is.true" : "") + "&limit=1", { headers: { Prefer: "count=exact" } }, false, true);
      var m = /\/(\d+)$/.exec(x.r.headers.get("content-range") || ""); return m ? +m[1] : 0;
    }
    /* ----- hộp thư (extension ghi; data jsonb = {w, act, ctx, url, title, t, ai, sense}) ----- */
    async function inboxList() {
      var rows = await rest("/rest/v1/inbox?select=id,data&order=created_at.asc&limit=200") || [];
      var s = function (x) { return x == null ? "" : typeof x === "string" ? x : JSON.stringify(x); };
      return rows.map(function (r) { var d = r.data || {}; return { id: r.id, w: String(d.w || "").trim(), act: d.act || "add", ctx: s(d.ctx), url: s(d.url), t: +d.t || Date.now(), ai: s(d.ai), sense: s(d.sense) }; });
    }
    async function inboxDel(ids) {
      for (var i = 0; i < ids.length; i += 50) await rest("/rest/v1/inbox?id=in." + enc("(" + ids.slice(i, i + 50).map(ql).join(",") + ")"), { method: "DELETE", headers: { Prefer: "return=minimal" } });
      return ids.length;
    }
    /* 💾 sao lưu (10/12/2026): đọc TOÀN BỘ dữ liệu của tài khoản — kv (k, v), docs (mọi coll, kể cả dấu xoá), hộp thư */
    async function dump(step) {
      var out = { kv: {}, docs: {}, inbox: [] }, n = 0;
      for (var off = 0; off < 1e6; off += 1000) {
        var rows = await rest("/rest/v1/kv?select=k,v&order=k.asc&limit=1000&offset=" + off) || [];
        rows.forEach(function (r) { out.kv[r.k] = r.v; }); if (rows.length < 1000) break;
      }
      var cur = null;
      for (var page = 0; page < 10000; page++) {   // theo con trỏ (coll, id); trang 200 mục vì ảnh là data URL lớn
        var q = "/rest/v1/docs?select=coll,id,v,del&order=coll.asc,id.asc&limit=200";
        if (cur) q += "&or=" + enc("(coll.gt." + ql(cur.c) + ",and(coll.eq." + ql(cur.c) + ",id.gt." + ql(cur.id) + "))");
        var dr = await rest(q) || [];
        dr.forEach(function (r) { (out.docs[r.coll] = out.docs[r.coll] || {})[r.id] = r.del ? null : r.v; }); n += dr.length;
        if (step) step("Đang đọc dữ liệu Sổ từ vựng… " + n.toLocaleString("vi-VN") + " mục");
        if (dr.length < 200) break; cur = { c: dr[dr.length - 1].coll, id: dr[dr.length - 1].id };
      }
      out.inbox = (await rest("/rest/v1/inbox?select=id,data&order=created_at.asc&limit=1000")) || [];
      return out;
    }
    async function inboxPut(rows) {   // khôi phục hộp thư (id cố định → gửi lại không trùng)
      if (!rows.length) return 0;
      var uid = auth().uid; await rest("/rest/v1/inbox?on_conflict=user_id,id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows.map(function (r) { return { user_id: uid, id: r.id, data: r.data }; })) });
      return rows.length;
    }
    async function usage() {   // dung lượng: của người dùng này + cả database (gói Free tối đa 500 MB)
      var rows = await rest("/rest/v1/rpc/gth_usage", { method: "POST", body: "{}" }) || [], o = { mine: 0, db: 0, rows: 0 };
      rows.forEach(function (r) { o.mine += +r.my_bytes || 0; o.rows += +r.my_rows || 0; o.db = Math.max(o.db, +r.db_bytes || 0); }); return o;
    }
    return {
      name: "supabase",
      auth: { signIn: signIn, mfaDone: mfaDone, lookup: lookup, sendVerify: sendVerify, sendReset: sendReset, changePw: changePw, enrollStart: enrollStart, enrollDone: enrollDone, unenroll: unenroll, token: token, fromLink: fromLink, recoverDone: recoverDone },
      kv: { list: kvList, head: kvHead, get: kvGet, put: kvPut, del: kvDel, history: { list: histList, get: histGet } },
      docs: { pull: docsPull, push: docsPush, count: docsCount, hist: docsHist, list: docsList, histAll: docsHistAll },
      inbox: { list: inboxList, del: inboxDel, put: inboxPut },
      realtime: { url: function () { var c = C(); return c.url.replace(/^http/, "ws") + "/realtime/v1/websocket?apikey=" + enc(c.key) + "&vsn=1.0.0"; }, table: "sync_ping" },
      dump: dump,
      usage: usage
    };
  })();
  var STORE = SUPABASE;
  function SN() { return "Supabase"; }
  var DIRTYK = ["cloud:xdirty", "cloud:idirty", "cloud:edirty", "cloud:rdirty"];
  /* 🛡️ Chống mất tiến độ (12/12/2026): thẻ ôn / từ tự thêm trên máy tụt > 5% so với lần khớp với mây gần nhất (meta[k].c) → KHÔNG gửi lên,
     hiện băng đỏ #cloudGuard (Lấy lại từ mây · Đúng, tôi đã xoá — vẫn lưu). Chiều ngược lại: bản trên mây ít hơn máy này > 5% → gộp (giữ thẻ máy này)
     thay vì thay thế, báo băng vàng. Hook từng dòng (Sổ, stv_sync.js) dùng chung qua GTHCloud.guard / guardOk. */
  var GUARDK = ["stv:srs", "stv:mine"];
  function cntOf(v) { try { var o = JSON.parse(v); return isObj(o) ? Object.keys(o).length : null; } catch (e) { return null; } }
  function tooFew(from, to) { return from != null && to != null && (from >= 20 && to < from * 0.95 || from - to >= 50); }
  function guards() { return J("cloud:guard", {}) || {}; }
  function guardSet(k, from, to, dir) { var g = guards(), o = g[k]; if (o && o.from === from && o.to === to && o.dir === (dir || "out")) return; g[k] = { from: from, to: to, dir: dir || "out", t: Date.now() }; LS.s("cloud:guard", JSON.stringify(g)); guardBar(); }
  function guardClear(k) { var g = guards(); if (g[k]) { delete g[k]; LS.s("cloud:guard", JSON.stringify(g)); guardBar(); } }
  function guardOk(k, to) { var o = J("cloud:guardok", {}) || {}; return o[k] != null && to === o[k]; }
  /* hub:okdrop (ĐỒNG BỘ, 12/12/2026) = {khoá: băm bản đã cố ý giảm} — máy này khôi phục / xác nhận xoá → máy khác thấy bản trên mây ít mục hơn
     mà băm khớp thì nhận như bình thường, không gộp lại (không “hồi sinh” mục đã cố ý bỏ). */
  function okDrop(k, v) { var o = J("hub:okdrop", {}) || {}; o[k] = hash(v); Object.keys(o).forEach(function (x) { if (GUARDK.indexOf(x) < 0) delete o[x]; }); LS.s("hub:okdrop", JSON.stringify(o)); }
  function isOkDrop(k, v) { var o = J("hub:okdrop", {}) || {}; return !!o[k] && o[k] === hash(v); }
  function guardUsed(k) { var o = J("cloud:guardok", {}) || {}; if (k in o) { delete o[k]; LS.s("cloud:guardok", JSON.stringify(o)); } }
  function agreeC(meta) { GUARDK.forEach(function (k) { var m = meta[k], lv = LS.g(k); if (m && lv !== null && hash(lv) === m.h) { var c = cntOf(lv); if (c != null) m.c = c; } }); }   // số mục lúc máy này khớp với mây
  (function dropFirebase() {   // 10/12/2026 (giai đoạn 6b): máy còn phiên Firebase → bỏ phiên đó (dữ liệu trên máy giữ nguyên); có ngăn Supabase đã cất thì lấy ra dùng
    try {
      var a = J("cloud:auth", null), pv = LS.g("cloud:provider"), pl = null;
      try { pl = a && a.tok ? JSON.parse(atob(String(a.tok).split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))) : null; } catch (e) {}
      var fb = a && (a.p === "firebase" || (!a.p && (pv === "firebase" || !(pl && (pl.role === "authenticated" || pl.aal)))));
      if (fb) {
        var box = J("cloud:@supabase", null);
        ["cloud:auth", "cloud:meta", "cloud:sec", "cloud:last", "cloud:err"].forEach(function (k) { LS.s(k, null); });
        Object.keys(localStorage).forEach(function (k) { if (/^cloud:(pull|xinit)/.test(k)) localStorage.removeItem(k); });
        if (box) {
          var dd = box.dirty || {}; delete box.dirty;
          Object.keys(box).forEach(function (k) { LS.s(k, box[k]); });
          DIRTYK.forEach(function (k) { var add = dd[k]; if (!add || !add.length) return; var cur = J(k, []) || [], had = new Set(cur); add.forEach(function (x) { if (!had.has(x)) { had.add(x); cur.push(x); } }); LS.s(k, JSON.stringify(cur)); });
        }
      }
      Object.keys(localStorage).forEach(function (k) { if (/^cloud:(cfg|provider|dev|migrated|seen:|@)/.test(k)) localStorage.removeItem(k); });
    } catch (e) {}
  })();
  var DOCS = {
    pull: function (coll, mark, onPage) { return STORE.docs.pull(coll, mark, onPage); },
    push: function (coll, items) { return items.length ? STORE.docs.push(coll, items) : Promise.resolve(0); },
    count: function (coll, onlyDel) { return STORE.docs.count(coll, onlyDel); },
    hist: function (coll, id) { return STORE.docs.hist(coll, id); },
    list: function (coll) { return STORE.docs.list(coll); },
    histAll: function (coll) { return STORE.docs.histAll(coll); }
  };
  var INBOX = {
    list: function () { return STORE.inbox.list(); },
    del: function (ids) { return ids.length ? STORE.inbox.del(ids) : Promise.resolve(0); }
  };

  /* ---------- gộp khi cả hai phía cùng đổi ---------- */
  function pick(l, r, preferR) {
    if (isObj(l) && isObj(r)) {
      if (typeof l.r === "number" && typeof r.r === "number" && ("d" in l || "d" in r)) return (r.r > l.r || (r.r === l.r && (r.d || 0) > (l.d || 0))) ? r : l;   // thẻ SRS: lấy thẻ đã ôn nhiều hơn
      var tl = l.up || l.at || l.ts, tr = r.up || r.at || r.ts;
      if (typeof tl === "number" && typeof tr === "number" && tl !== tr) return tr > tl ? r : l;   // mục có mốc thời gian: lấy bản mới hơn
      var o = preferR ? Object.assign({}, l, r) : Object.assign({}, r, l);   // 12/12/2026: gộp SÂU từng khoá con (trước đây lấy nguyên một bên → stv:log mất số lượt ôn của máy kia trong cùng ngày)
      Object.keys(l).forEach(function (k) { if (k in r && JSON.stringify(l[k]) !== JSON.stringify(r[k])) o[k] = pick(l[k], r[k], preferR); });
      return o;
    }
    if (Array.isArray(l) && Array.isArray(r) && l.length === r.length && l.length && l.every(function (v, i) { return typeof v === "number" && typeof r[i] === "number"; })) return l.map(function (v, i) { return Math.max(v, r[i]); });   // [Quên, Khó, Nhớ, Dễ] của stv:log…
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
    var so = {}; Object.keys(o).sort().forEach(function (k) { so[k] = o[k]; });   // 12/12/2026: thứ tự khoá cố định (Sổ cũng lưu thẻ ôn như vậy) → cùng nội dung = cùng băm, không gửi lại vô ích
    return JSON.stringify(so);
  }

  /* ---------- đồng bộ localStorage (qua STORE.kv) ---------- */
  function localKeys() { var ks = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (own(k)) ks.push(k); } } catch (e) {} return ks; }
  async function pushKeys(keys, meta, remote) {   // điều kiện ghi: remote (vừa đọc từ mây) nếu có, không thì meta (lần đồng bộ trước)
    var items = [];
    keys.forEach(function (k) {
      var v = LS.g(k); if (v === null) return;
      var m = meta[k], r = remote ? remote[k] : null;
      if (GUARDK.indexOf(k) >= 0) { var c = cntOf(v), was = r && r.c != null ? r.c : m && m.c; if (tooFew(was, c) && !guardOk(k, c)) { guardSet(k, was, c, "out"); return; } }
      var pre = remote ? (r ? r.u : null) : (m && m.u ? m.u : null);
      items.push({ k: k, v: v, h: hash(v), pre: pre, oldN: (r || m || {}).n });
    });
    if (!items.length) return 0;
    await STORE.kv.put(items, function (k, x) { meta[k] = x; });
    items.forEach(function (it) { if (GUARDK.indexOf(it.k) >= 0) { var g = guards()[it.k]; if (g && g.dir === "out") guardClear(it.k); } });   // guardok giữ nguyên: chỉ có tác dụng khi số mục đúng bằng số đã xác nhận
    agreeC(meta);
    return items.length;
  }
  async function forcePut(k) {   // 🕘 khôi phục / hoàn tác: ghi ĐÈ đúng khoá này lên mây (không gộp với bản trên mây), điều kiện = rev vừa đọc
    var meta = J("cloud:meta", {});
    for (var tries = 0; tries < 3; tries++) {
      var hd = await STORE.kv.head([k]), r = hd[k], v = LS.g(k);
      if (v !== null && GUARDK.indexOf(k) >= 0) { var go = J("cloud:guardok", {}) || {}; go[k] = cntOf(v); LS.s("cloud:guardok", JSON.stringify(go)); okDrop(k, v); try { var hdo = await STORE.kv.head(["hub:okdrop"]); await pushKeys(["hub:okdrop"], meta, hdo); } catch (eo) {} }   // khôi phục / hoàn tác là cố ý → không chặn, máy khác cũng nhận (gửi dấu trước)
      try {
        if (v === null) { if (r) await STORE.kv.del([{ k: k, u: r.u, n: r.n }]); delete meta[k]; }
        else await pushKeys([k], meta, hd);
        LS.s("cloud:meta", JSON.stringify(meta)); return;
      } catch (e) { if (e.code !== "CONFLICT") throw e; }   // máy khác ghi xen vào giữa lúc đọc và ghi → đọc lại, ghi lại
    }
    throw E("Máy khác đang ghi cùng lúc — thử lại sau ít giây.");
  }
  async function reconcile(list, meta, remote, first) {   // so từng khoá trên máy với bản trên mây → kéo về / cần đẩy / cần xoá (gộp khi cả hai cùng đổi)
    var pulled = [], push = [], dels = [];
    list = list.slice().sort(function (a, b) { return (b === "hub:okdrop") - (a === "hub:okdrop"); });   // hub:okdrop trước khoá thẻ ôn (xem guard)
    for (var ix = 0; ix < list.length; ix++) {
      var k = list[ix];
        var lv = LS.g(k), lh = lv === null ? null : hash(lv), m = meta[k], r = remote[k];
      if (r && lh === r.h) { meta[k] = { h: lh, u: r.u, n: r.n }; continue; }
      if (!r) { if (lv !== null) push.push(k); else delete meta[k]; continue; }
      if (lv === null) { if (m && m.h === r.h) dels.push(k); else { LS.s(k, await STORE.kv.get(k, r)); meta[k] = { h: r.h, u: r.u, n: r.n }; pulled.push(k); } continue; }
      var lc = !m || m.h !== lh, rc = !m || m.h !== r.h;
      if (!lc && GUARDK.indexOf(k) >= 0) {   // 🛡️ bản trên mây ít mục hơn máy này quá nhiều → gộp (giữ mục của máy này), không thay thế
        var gv = await STORE.kv.get(k, r), gl = cntOf(lv), gr = cntOf(gv);
        if (tooFew(gl, gr) && !isOkDrop(k, gv)) { var gm = merge(lv, gv, false); if (gm !== lv) { LS.s(k, gm); pulled.push(k); } push.push(k); guardSet(k, gl, gr, "in"); continue; }
        LS.s(k, gv); meta[k] = { h: r.h, u: r.u, n: r.n }; pulled.push(k); continue;
      }
      if (!lc) { LS.s(k, await STORE.kv.get(k, r)); meta[k] = { h: r.h, u: r.u, n: r.n }; pulled.push(k); }
      else if (!rc) push.push(k);
      else {   // cả hai cùng đổi → gộp
        var rv = await STORE.kv.get(k, r), mv = merge(lv, rv, first || !m);
        if (mv !== lv) { LS.s(k, mv); pulled.push(k); }
        if (mv === rv) meta[k] = { h: r.h, u: r.u, n: r.n }; else push.push(k);
      }
    }
    agreeC(meta);
    return { pulled: pulled, push: push, dels: dels };
  }
  async function resolveKeys(ch, meta) {   // xung đột khi gửi nhanh (09/12/2026): chỉ đọc lại các khoá vừa định gửi thay vì liệt kê toàn bộ
    var remote = await STORE.kv.head(ch);
    var rc = await reconcile(ch, meta, remote, false), n = await pushKeys(rc.push, meta, remote);
    LS.s("cloud:meta", JSON.stringify(meta)); var l = J("cloud:last", {}); l.t = Date.now(); l.pushed = n; LS.s("cloud:last", JSON.stringify(l));
    return { pulled: rc.pulled, pushed: n };
  }
  var busy = null, lastFull = 0;
  function fullSync(why) {
    if (busy) return busy;
    busy = (async function () {
      var meta = J("cloud:meta", {}), first = !Object.keys(meta).length, remote = await STORE.kv.list();
      var leg = await legacyKv(remote, meta);
      var keys = {}; localKeys().concat(Object.keys(remote), Object.keys(meta)).forEach(function (k) { if (own(k)) keys[k] = 1; });
      var rc = await reconcile(Object.keys(keys), meta, remote, first), pulled = leg.concat(rc.pulled), push = rc.push, dels = rc.dels;
      var n = await pushKeys(push, meta, remote);
      if (dels.length) { var items = dels.map(function (k) { return { k: k, u: remote[k].u, n: remote[k].n }; }); dels.forEach(function (k) { delete meta[k]; }); try { await STORE.kv.del(items); } catch (e) {} }
      LS.s("cloud:meta", JSON.stringify(meta)); lastFull = Date.now();
      LS.s("cloud:last", JSON.stringify({ t: Date.now(), pulled: pulled.length, pushed: n, keys: Object.keys(meta).length, why: why }));
      LS.s("cloud:err", null);
      return { pulled: pulled, pushed: n };
    })().finally(function () { busy = null; });
    return busy;
  }
  async function legacyKv(remote, meta) {   // khối kv cũ stv:srs / stv:mine (bản trang trước 17/12 vẫn ghi) → gộp vào máy này một lần mỗi bản
    var seen = J("cloud:pullkv", {}) || {}, out = [];
    for (var k in ROWK) {
      delete meta[k];   // không theo dõi qua kv nữa
      var r = remote[k]; if (!r || seen[k] === r.u) continue;
      var v = await STORE.kv.get(k, r), lv = LS.g(k);
      if (v != null) { var mv = lv === null ? v : merge(lv, v, false); if (mv !== lv) { LS.s(k, mv); out.push(k); } }
      seen[k] = r.u;
    }
    LS.s("cloud:pullkv", JSON.stringify(seen));
    return out;
  }
  function rowPick(coll, l, r) {   // như RSYNC[].pick của stv_sync.js: thẻ ôn nhiều lần hơn thắng · từ tự thêm bản mới hơn thắng
    if (coll === "stvs") return (typeof l.r === "number" && typeof r.r === "number" && (r.r > l.r || (r.r === l.r && (r.d || 0) > (l.d || 0)))) ? r : l;
    return ((r.up || r.at || 0) > (l.up || l.at || 0)) ? r : l;
  }
  function rowsHub() { return !!(auth() && window.GTH_ROWS_READ && !(window.GTH_CLOUD_PENDING || []).length); }
  var RDC = { key: "", n: 0 };
  function rowsDirty() {   // trang tổng: số thẻ / từ trong máy khác bản đã khớp với mây (vd. chấm thẻ trên Sổ rồi bấm 🏠 ngay, trước khi Sổ kịp gửi)
    if (!rowsHub()) return 0;
    var key = "", n = 0; for (var k in ROWK) key += (LS.g(k) || "").length + ":" + (LS.g("cloud:pullh:" + ROWK[k]) || "").length + ":" + (LS.g(k) || "").slice(-40) + "|";
    if (key === RDC.key) return RDC.n;
    for (var k2 in ROWK) {
      var H = J("cloud:pullh:" + ROWK[k2], null), L = J(k2, {}) || {}; if (!H || !isObj(L) || !J("cloud:pull2:" + ROWK[k2], null)) continue;   // chưa kéo lần nào → chưa so được
      Object.keys(L).forEach(function (id) { if (L[id] && hash(JSON.stringify(L[id])) !== H[id]) n++; });
    }
    RDC = { key: key, n: n }; return n;
  }
  async function rowsRead() {   // trang tổng (window.GTH_ROWS_READ): kéo dòng mới về localStorage (cùng mốc + băm dòng với Sổ), rồi gửi thẻ / từ đã đổi trên máy
    if (!rowsHub()) return;
    var got = [];
    for (var k in ROWK) {
      var coll = ROWK[k], hk = "cloud:pullh:" + coll, pk = "cloud:pull2:" + coll, H = J(hk, {}) || {}, mark = J(pk, null), L = J(k, {}) || {}, n = 0, seen = {};
      if (!isObj(L)) L = {};
      var res = await DOCS.pull(coll, mark && mark.t ? mark : null);
      res.docs.forEach(function (d) {
        var id = d.id, l = L[id], lh = l ? hash(JSON.stringify(l)) : null, mine = lh === H[id]; seen[id] = 1;   // mine: máy này chưa sửa từ lần khớp với mây
        if (d.del) { if (l && mine) { delete L[id]; n++; } delete H[id]; return; }
        var c = null; try { c = JSON.parse(d.v); } catch (e) {} if (!isObj(c)) return;
        var ch = hash(d.v); if (ch === H[id]) return;
        if (!l || mine) { if (lh !== ch) { L[id] = c; n++; } } else if (lh !== ch) { var m = rowPick(coll, l, c); if (m !== l) { L[id] = m; n++; } }
        H[id] = ch;
      });
      if (!(mark && mark.t)) Object.keys(H).forEach(function (id) { if (!seen[id]) delete H[id]; });   // lần kéo đầu: mây không có dòng này → Sổ gửi lại
      if (n) { var so = {}; Object.keys(L).sort().forEach(function (x) { so[x] = L[x]; }); LS.s(k, JSON.stringify(so)); got.push(k); }
      LS.s(hk, JSON.stringify(H)); LS.s(pk, JSON.stringify(res.mark || { t: "", id: "" }));
      // gửi: chỉ thẻ / từ đổi hoặc mới (xoá để Sổ làm — có lớp chặn xoá hàng loạt), gói ≤ 100
      var up = Object.keys(L).filter(function (id) { return L[id] && hash(JSON.stringify(L[id])) !== H[id]; });
      for (var i = 0; i < up.length; i += 100) {
        var part = up.slice(i, i + 100).map(function (id) { return { id: id, v: JSON.stringify(L[id]) }; });
        await DOCS.push(coll, part);
        var cur = J(hk, {}) || {}; part.forEach(function (it) { cur[it.id] = hash(it.v); }); LS.s(hk, JSON.stringify(cur));
      }
    }
    RDC.key = "";
    got.forEach(function (k) { try { window.dispatchEvent(new StorageEvent("storage", { key: k })); } catch (e) {} });   // trang tổng tự vẽ lại
  }
  async function quickPush() {
    if (busy || !auth() || !cfg()) return 0;
    var meta = J("cloud:meta", {}); if (!Object.keys(meta).length) return 0;   // chưa đồng bộ đủ lần nào
    var ch = localKeys().filter(function (k) { var m = meta[k]; return !m || m.h !== hash(LS.g(k)); });
    if (!ch.length) return 0;
    try { var n = await pushKeys(ch, meta, null); LS.s("cloud:meta", JSON.stringify(meta)); var l = J("cloud:last", {}); l.t = Date.now(); l.pushed = n; l.keys = Object.keys(meta).length; LS.s("cloud:last", JSON.stringify(l)); return n; }
    catch (e) {
      if (e.code !== "CONFLICT") throw e;
      LS.s("cloud:meta", JSON.stringify(meta));   // giữ phần đã ghi được trước khi gặp xung đột
      var r; try { r = await resolveKeys(ch, meta); } catch (e2) { if (e2.code !== "CONFLICT") throw e2; r = await fullSync("conflict"); }   // vẫn xung đột → đồng bộ đầy đủ như cũ
      afterPull(r); return 0;
    }
  }
  var HOOKRUN = null;
  async function hooks(mode) {   // chạy hết các hook (Sổ: Anh–Anh, Từ liên quan, ảnh / phần AI, hộp thư); trả lỗi đầu tiên (09/12/2026) để nhãn ☁️ báo đỏ thay vì im lặng thử lại mãi
    if ((mode || "full") === "full") {   // đang kéo đầy đủ (vd. quay lại tab lúc lần kéo trước chưa xong) → đợi lần đó, không kéo song song lần thứ hai (đọc trùng)
      if (HOOKRUN) return HOOKRUN;
      HOOKRUN = hooksRun("full"); try { return await HOOKRUN; } finally { HOOKRUN = null; }
    }
    return hooksRun(mode);
  }
  async function hooksRun(mode) {   // 10/12/2026: các hook chạy SONG SONG (Anh–Anh, Từ liên quan, phần AI + ảnh, hộp thư độc lập nhau); trả lỗi đầu tiên theo thứ tự hook
    var hs = (window.GTH_CLOUD_HOOKS || []).concat(rowsHub() && (mode !== "quick" || rowsDirty()) ? [rowsRead] : []);
    var res = await Promise.all(hs.map(function (h) { return Promise.resolve().then(function () { return h(API_OBJ, mode || "full"); }).then(function () { return null; }, function (e) { setErr(e); return e && e.code !== "NOAUTH" ? e : null; }); }));
    for (var i = 0; i < res.length; i++) if (res[i]) return res[i];
    return null;
  }
  function setErr(e) { if (e && e.code === "NOAUTH") return; LS.s("cloud:err", JSON.stringify({ t: Date.now(), m: vnErr(e) })); draw(); }

  /* ---------- tải lại trang khi có dữ liệu mới từ máy khác ---------- */
  /* Khoá trang tự cập nhật tại chỗ được (không cần mở lại trang): trang khai báo window.GTH_CLOUD_LIVE(k) → true (Sổ từ vựng: mọi khoá, 12/12/2026)
     và nhận danh sách khoá vừa kéo qua window.GTH_CLOUD_PULLED. Thẻ ôn / từ tự thêm luôn sống trên trang có hook từng dòng. */
  function isLive(k) { if (GUARDK.indexOf(k) >= 0 && (window.GTH_CLOUD_PENDING || []).length) return true; try { return !!(window.GTH_CLOUD_LIVE && window.GTH_CLOUD_LIVE(k)); } catch (e) { return false; } }
  function afterPull(r, why) {
    if (!r || !r.pulled.length) return false;
    /* 12/12/2026: trang có hook từng dòng (Sổ từ vựng) tự gộp stv:srs / stv:mine vừa kéo vào bộ nhớ (GTH_CLOUD_PULLED) → không mở lại trang vì hai khoá này
       (trước đây máy đang ôn bị tải lại liên tục khi máy kia lưu, máy kia lại lưu khi tải lại → vòng lặp). Còn khoá khác mới mở lại trang như cũ. */
    var live = (window.GTH_CLOUD_PULLED || []).length ? r.pulled.filter(isLive) : [];
    if (live.length) (window.GTH_CLOUD_PULLED || []).forEach(function (f) { try { f(live); } catch (e) {} });
    var quiet = function (k) { return QUIET.indexOf(k) >= 0 || (ROWK.hasOwnProperty(k) && live.indexOf(k) < 0); };
    var rest = r.pulled.filter(function (k) { return live.indexOf(k) < 0 && !quiet(k); });
    r.pulled.forEach(function (k) { if (quiet(k)) try { window.dispatchEvent(new StorageEvent("storage", { key: k })); } catch (e) {} });   // khoá phụ (tóm tắt, ảnh chụp tiến độ…): trang tự vẽ lại, không mở lại trang
    if (!rest.length) return false;
    r = { pulled: rest, pushed: r.pushed };
    var key = (why === "realtime" ? "cloud:rlrt:" : "cloud:rl:") + location.pathname, n = +(sessionStorage.getItem(key) || 0);
    if (n >= (why === "realtime" ? 30 : 2)) return false;   // chống vòng lặp tải lại (Realtime: do máy khác vừa lưu, cho nhiều lần hơn)
    try { sessionStorage.setItem(key, String(n + 1)); } catch (e) {}
    toast("☁️ Đã tải tiến độ mới từ máy khác (" + r.pulled.length + " mục) — đang mở lại trang…");
    setTimeout(function () { navAt = Date.now(); location.reload(); }, 900);
    return true;
  }
  function toast(t) { var d = document.createElement("div"); d.textContent = t; d.style.cssText = "position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:10000;background:#1f1b14;color:#fff;padding:9px 16px;border-radius:999px;font:600 13.5px/1.3 system-ui,sans-serif;box-shadow:0 8px 22px -8px rgba(0,0,0,.5);max-width:92vw;text-align:center"; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 3200); }

  /* 💾 Sao lưu / khôi phục toàn bộ (10/12/2026). Gói Free của Supabase KHÔNG tự sao lưu → người dùng tải file về máy.
     File: {app: "goc-tu-hoc-backup", v: 1, at, email, kv: {khoá: chuỗi}, docs: {coll: {id: chuỗi | null}}, inbox: [{id, data}]}, nén gzip nếu trình duyệt hỗ trợ.
     Khôi phục = GỘP, không xoá gì: tiến độ gộp vào máy này bằng merge() rồi đồng bộ lên; dữ liệu Sổ: mục trên mây chưa có hoặc cũ hơn (“at”)
     thì ghi lại, mục đã xoá trên mây thì giữ xoá (riêng thẻ ôn / từ tự thêm: bản ôn nhiều lần hơn / sửa muộn hơn thắng, mục đã xoá được lấy lại); hộp thư: ghi lại (id cố định, không trùng). Chứa cả API key AI (aikey:*) → giữ file kín. */
  async function backup(step) {
    if (!auth()) throw E("Đăng nhập trước khi sao lưu.");
    step = step || function () {};
    if (pending()) { step("Đang gửi nốt thay đổi trên máy này lên mây…"); try { await quickPush(); } catch (e) {} }
    step("Đang đọc tiến độ trên " + SN() + "…");
    var d = await STORE.dump(step), nd = 0;
    Object.keys(d.docs).forEach(function (c) { nd += Object.keys(d.docs[c]).length; });
    var o = { app: "goc-tu-hoc-backup", v: 1, at: Date.now(), email: auth().email, kv: d.kv, docs: d.docs, inbox: d.inbox };
    var txt = JSON.stringify(o), blob = new Blob([txt], { type: "application/json" }), gz = false;
    if (window.CompressionStream) { try { blob = await new Response(blob.stream().pipeThrough(new CompressionStream("gzip"))).blob(); gz = true; } catch (e) {} }
    var dt = new Date(), p2 = function (x) { return ("0" + x).slice(-2); };
    var name = "goc-tu-hoc-sao-luu-" + dt.getFullYear() + "-" + p2(dt.getMonth() + 1) + "-" + p2(dt.getDate()) + (gz ? ".json.gz" : ".json");
    var url = URL.createObjectURL(blob), a = document.createElement("a"); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    var r = { name: name, size: blob.size, kv: Object.keys(d.kv).length, docs: nd, inbox: d.inbox.length };
    LS.s("cloud:bk", JSON.stringify({ t: Date.now(), size: blob.size, name: name }));
    return r;
  }
  async function unzipPick(buf) {   // file .zip tải từ GitHub Actions (artifact): đọc thư mục trung tâm, lấy file .json(.gz) của tài khoản đang đăng nhập
    var dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), e = -1;
    for (var i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { e = i; break; }
    if (e < 0) throw E("File .zip bị hỏng.");
    var cnt = dv.getUint16(e + 10, true), off = dv.getUint32(e + 16, true), list = [];
    for (var j = 0; j < cnt; j++) {
      if (dv.getUint32(off, true) !== 0x02014b50) throw E("File .zip bị hỏng.");
      var meth = dv.getUint16(off + 10, true), cs = dv.getUint32(off + 20, true), nl = dv.getUint16(off + 28, true), xl = dv.getUint16(off + 30, true), cl = dv.getUint16(off + 32, true), lo = dv.getUint32(off + 42, true);
      list.push({ name: new TextDecoder().decode(buf.subarray(off + 46, off + 46 + nl)), meth: meth, cs: cs, lo: lo }); off += 46 + nl + xl + cl;
    }
    list = list.filter(function (x) { return /\.json(\.gz)?$/i.test(x.name); });
    if (!list.length) throw E("Trong file .zip không có file sao lưu (.json.gz).");
    var em = ((auth() || {}).email || "").replace(/[^A-Za-z0-9._-]/g, "_"), pick = list.filter(function (x) { return em && x.name.indexOf(em) >= 0; })[0] || list[0];
    var st = pick.lo + 30 + dv.getUint16(pick.lo + 26, true) + dv.getUint16(pick.lo + 28, true), raw = buf.subarray(st, st + pick.cs);
    if (pick.meth === 0) return raw;
    if (pick.meth === 8 && window.DecompressionStream) return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
    throw E("File .zip dùng kiểu nén trình duyệt này chưa đọc được — giải nén ra rồi chọn file .json.gz bên trong.");
  }
  async function readBackup(file) {
    var buf = new Uint8Array(await file.arrayBuffer()), txt;
    if (buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04) buf = await unzipPick(buf);
    if (buf[0] === 0x1f && buf[1] === 0x8b) {
      if (!window.DecompressionStream) throw E("Trình duyệt này không giải nén được file .gz — thử Chrome / Edge bản mới.");
      txt = await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
    } else txt = new TextDecoder().decode(buf);
    var o; try { o = JSON.parse(txt); } catch (e) { throw E("File không đọc được (không phải file sao lưu của Góc tự học)."); }
    if (!o || o.app !== "goc-tu-hoc-backup" || !o.kv || !o.docs) throw E("Đây không phải file sao lưu toàn bộ của Góc tự học (file Xuất tiến độ thì dùng nút Nhập ở đầu trang tổng).");
    return o;
  }
  async function restoreBackup(file, step) {
    if (!auth()) throw E("Đăng nhập trước khi khôi phục.");
    step = step || function () {};
    var o = await readBackup(file), rep = { kv: 0, keys: 0, docs: 0, kept: 0, inbox: 0 };
    step("Đang gộp tiến độ vào máy này…");
    Object.keys(o.kv).forEach(function (k) {
      if (!(own(k) || ROWK.hasOwnProperty(k)) || typeof o.kv[k] !== "string") return;   // thẻ ôn / từ tự thêm: gộp vào máy này, Sổ gửi lên từng dòng
      var lv = LS.g(k), mv = lv === null ? o.kv[k] : merge(lv, o.kv[k], false); rep.keys++;
      if (mv !== lv) { LS.s(k, mv); rep.kv++; }
    });
    var at = function (v) { try { var x = JSON.parse(v); return x && typeof x.at === "number" ? x.at : 0; } catch (e) { return 0; } };
    /* 20/12/2026: thẻ ôn (stvs) / từ tự thêm (stvm) chỉ còn ở dạng từng dòng → so TỪNG MỤC với mây: bản sao lưu thắng khi thẻ ôn NHIỀU LẦN hơn
       (tổng số lần ôn n — không so r: bấm Quên sau lúc sao lưu thì r về 0 mà vẫn là bản mới hơn) / từ tự thêm sửa muộn hơn; mục mây đã xoá
       hoặc mất → lấy lại (khôi phục là để cứu tiến độ). Các nhóm khác giữ cách cũ (mục mây đã xoá sau lúc sao lưu → giữ xoá). */
    var RC = {}; for (var rk in ROWK) RC[ROWK[rk]] = 1;
    var revN = function (x) { return x && typeof x.n === "number" ? x.n : x ? (x.r || 0) + (x.l || 0) : -1; };
    var newer = function (c, v, hv) { var f, m; try { f = JSON.parse(v); m = JSON.parse(hv); } catch (e) { return !m; }
      return c === "stvs" ? revN(f) > revN(m) : (f.up || f.at || 0) > (m.up || m.at || 0); };
    rep.back = 0;
    for (var c in o.docs) {
      step("So dữ liệu Sổ (" + c + ") với " + SN() + "…");
      var have = {}; (await STORE.docs.pull(c, null)).docs.forEach(function (d) { have[d.id] = d; });
      var put = [];
      Object.keys(o.docs[c]).forEach(function (id) {
        var v = o.docs[c][id], h = have[id]; if (v == null) return;
        if (RC[c]) { if (!h || h.del) { put.push({ id: id, v: v }); if (h) rep.back++; } else if (newer(c, v, h.v)) put.push({ id: id, v: v }); return; }
        if (h && h.del) { rep.kept++; return; }   // đã xoá trên mây sau lúc sao lưu → giữ xoá
        if (!h || (c !== "stvi" && at(v) > at(h.v))) put.push({ id: id, v: v });
      });
      for (var i = 0; i < put.length;) {   // gói ≤ 100 mục / ~3 MB
        var part = [], bytes = 0;
        while (i < put.length && part.length < 100 && (!part.length || bytes + put[i].v.length < 3e6)) { bytes += put[i].v.length; part.push(put[i]); i++; }
        await STORE.docs.push(c, part); step("Khôi phục dữ liệu Sổ (" + c + "): " + i + " / " + put.length + "…");
      }
      rep.docs += put.length;
    }
    if (o.inbox && o.inbox.length && STORE.inbox.put) rep.inbox = await STORE.inbox.put(o.inbox);
    step("Đang đồng bộ tiến độ lên " + SN() + "…");
    await syncNow("restore");
    rep.at = o.at; return rep;
  }
  async function resync() {   // lấy lại toàn bộ từ mây: quên mốc đã đồng bộ → so lại mọi khoá (gộp, ưu tiên bản trên mây) + kéo lại toàn bộ dữ liệu của trang
    if (pending()) { try { await quickPush(); } catch (e) {} }
    LS.s("cloud:meta", null); clearPull();
    try { sessionStorage.removeItem("cloud:rl:" + location.pathname); } catch (e) {}
    return syncNow("resync");
  }
  async function syncNow(why) {
    if (!cfg() || !auth()) return null;
    try {
      var r = await fullSync(why); if (afterPull(r, why)) return r;
      try { sessionStorage.removeItem("cloud:rl:" + location.pathname); } catch (e) {}
      var he = await hooks(); draw(); if (he) throw he;
      okSync(); return r;
    }
    catch (e) { setErr(e); throw e; }
  }
  /* ---------- trạng thái lưu (nhãn ☁️ góc dưới trái) ---------- */
  var ST = { s: "", t: 0, m: "" }, pTimer = null;
  /* thử lại khi lỗi (09/12/2026): giãn dần 30 giây → 1 → 2 → 5 → 10 phút; máy chủ báo gửi quá nhiều (429) thì 30 phút */
  var FAILS = 0, HOLD = 0, STUCK = 0, LASTN = -1, LASTE = null;
  function okSync() { FAILS = 0; HOLD = 0; LASTE = null; }
  function kick() { if (Date.now() >= HOLD) saveNow(); }   // các lần tự lưu “nền” (mỗi 30 giây, rời tab, có mạng lại) tôn trọng thời gian chờ sau lỗi
  function isNet(e) { return !!e && (e.status === 0 || e.code === "NET"); }
  function netST(e) { return isNet(e) ? (navigator.onLine === false ? "offline" : "flaky") : "error"; }   // 13/12/2026: máy vẫn báo có mạng mà gửi đứt → “Mạng chập chờn”, chỉ mất mạng thật mới “Offline”
  function failSync(e) {
    FAILS++; LASTE = e; var q = e && e.status === 429, net = isNet(e);
    var d = q ? 30 * 60000 : (net ? [5, 10, 20, 40, 60] : [30, 60, 120, 300, 600])[Math.min(FAILS - 1, 4)] * 1000;   // 13/12/2026: lỗi mạng thử lại sau 5 → 60 giây (trước đây 30 giây → 10 phút, thay đổi dồn thành “43 chưa lưu”)
    HOLD = Date.now() + d; clearTimeout(pTimer); pTimer = setTimeout(saveNow, d);
  }
  function dirtyIDB() { var n = 0; DIRTYK.forEach(function (k) { n += (J(k, []) || []).length; }); (window.GTH_CLOUD_PENDING || []).forEach(function (f) { try { n += +f() || 0; } catch (e) {} }); return n; }   // + số dòng chờ gửi của hook trang (Sổ: thẻ ôn / từ tự thêm từng dòng)
  function pending() {   // số mục chưa lên mây
    if (!auth()) return 0;
    var meta = J("cloud:meta", {}); if (!Object.keys(meta).length) return 1;
    return localKeys().filter(function (k) { var m = meta[k]; return !m || m.h !== hash(LS.g(k)); }).length + dirtyIDB() + rowsDirty();
  }
  function setST(s, m) { ST.s = s; ST.m = m || ""; if (s === "saved") ST.t = Date.now(); if (document.getElementById("cloudBox")) draw(); else badge(); }   // trang tổng: vẽ lại cả thẻ ☁️ (trước đây chỉ nhãn góc dưới đổi, thẻ kẹt ở “Đang lưu…”)
  function changed() {   // trang vừa ghi dữ liệu → hẹn lưu sau 2,5 giây (gộp nhiều lần ghi liền nhau)
    if (!auth() || !cfg()) return;
    if (Date.now() < HOLD) return;   // đang chờ thử lại sau lỗi: giữ nhãn đỏ / cam, không gửi dồn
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
      if (dirtyIDB() || rowsDirty()) { var he = await hooks("quick"); if (he) throw he; }
      okSync(); var n = pending(); setST(n ? "pending" : "saved");
      // còn mục chưa lên dù không lỗi: thử lại sau 5 giây, nhưng nếu số mục không giảm thì giãn dần (tối đa 10 phút) — không lặp mãi mỗi 5 giây
      if (n) { STUCK = n >= LASTN && LASTN >= 0 ? STUCK + 1 : 0; LASTN = n; pTimer = setTimeout(saveNow, Math.min(600000, 5000 * Math.pow(2, STUCK))); } else { STUCK = 0; LASTN = -1; }
    } catch (e) { setErr(e); setST(netST(e), vnErr(e)); failSync(e); }
  }
  (function hookStorage() {   // bắt mọi lần trang ghi localStorage của các khoá cần đồng bộ
    try {
      var P = Storage.prototype, set = P.setItem, rm = P.removeItem;
      P.setItem = function (k) { set.apply(this, arguments); try { if (this === localStorage && (own(k) || DIRTYK.indexOf(k) >= 0 || (ROWK.hasOwnProperty(k) && ((window.GTH_CLOUD_PENDING || []).length || rowsHub())))) changed(); } catch (e) {} };   // thẻ ôn / từ tự thêm: Sổ (hook từng dòng) và trang tổng gửi
      P.removeItem = function (k) { rm.apply(this, arguments); try { if (this === localStorage && own(k)) changed(); } catch (e) {} };
    } catch (e) {}
  })();
  var BADGE = null, POP = null;
  /* Nhãn ☁️ góc dưới (08/12/2026, làm lại cho dễ nhận biết): vòng tròn màu + chữ theo trạng thái
     ✓ xanh = đã lưu lên mây · số cam = số thay đổi chưa lên mây · 📴 cam = offline · ! đỏ = lỗi · – xám = chưa đăng nhập.
     Bấm nhãn → bảng nhỏ (#cloudPop): “Trên máy → Chờ gửi → Trên mây”, lần lưu gần nhất, lỗi, nút Lưu ngay / Đăng nhập / Mở cài đặt ☁️. */
  var BCSS = "#cloudBadge{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9999;display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 13px 0 6px;border-radius:999px;background:#fffdf8;color:#1f1b14!important;border:1.5px solid #e7dfd0;font:700 12.5px/1 'Be Vietnam Pro',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-decoration:none!important;box-shadow:0 6px 18px -10px rgba(0,0,0,.45);cursor:pointer;transition:transform .25s,opacity .25s,background .3s,border-color .3s}" +
    "#cloudBadge .ci{flex:none;min-width:24px;height:24px;padding:0 5px;border-radius:999px;display:grid;place-items:center;font:800 12.5px/1 system-ui,sans-serif;font-style:normal;color:#fff;background:#8a8273}" +
    "#cloudBadge.ok{background:#f0fdf4;border-color:#86efac;color:#14532d!important}#cloudBadge.ok .ci{background:#16a34a}" +
    "#cloudBadge.warn{background:#fffbeb;border-color:#fcd34d;color:#78350f!important}#cloudBadge.warn .ci{background:#d97706;animation:cbp 1.6s ease-in-out infinite}" +
    "#cloudBadge.bad{background:#fef2f2;border-color:#fca5a5;color:#7f1d1d!important}#cloudBadge.bad .ci{background:#dc2626}" +
    "#cloudBadge.off{color:#57514a!important}#cloudBadge.busy .ci{background:#0f766e}" +
    "#cloudBadge .sp{width:11px;height:11px;border:2px solid #fff;border-right-color:transparent;border-radius:50%;animation:cbs .8s linear infinite}" +
    "@keyframes cbs{to{transform:rotate(360deg)}}@keyframes cbp{50%{box-shadow:0 0 0 4px rgba(217,119,6,.22)}}" +
    "#cloudBadge.hb-hide{transform:translateY(calc(100% + 30px));opacity:0;pointer-events:none}" +
    "body.dark #cloudBadge,:root[data-theme=dark] #cloudBadge{background:#1f1d17;border-color:#353026;color:#f1ebdf!important}" +
    "body.dark #cloudBadge.ok,:root[data-theme=dark] #cloudBadge.ok{background:#0f2a1a;border-color:#166534;color:#bbf7d0!important}" +
    "body.dark #cloudBadge.warn,:root[data-theme=dark] #cloudBadge.warn{background:#2b1d08;border-color:#92400e;color:#fde68a!important}" +
    "body.dark #cloudBadge.bad,:root[data-theme=dark] #cloudBadge.bad{background:#2d1111;border-color:#991b1b;color:#fecaca!important}" +
    "#cloudPop{position:fixed;z-index:10000;width:310px;max-width:calc(100vw - 20px);background:#fffdf8;color:#1f1b14;border:1px solid #e7dfd0;border-radius:16px;box-shadow:0 18px 40px -14px rgba(0,0,0,.45);font:14px/1.45 'Be Vietnam Pro',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;padding:14px 16px 12px;animation:cpi .16s ease-out}" +
    "@keyframes cpi{from{opacity:0;transform:translateY(6px)}}" +
    "#cloudPop .cp-h{display:flex;align-items:center;gap:8px;font-weight:800;font-size:15px;margin:0 0 4px}#cloudPop .cp-x{margin-left:auto;border:0;background:none;font-size:18px;line-height:1;cursor:pointer;color:inherit;opacity:.6;padding:2px 4px}" +
    "#cloudPop .cp-s{font-size:13px;color:#6f685b;margin:0 0 10px}" +
    "#cloudPop .cp-f{display:grid;grid-template-columns:1fr auto 1fr auto 1fr;align-items:center;gap:4px;margin:0 0 10px;text-align:center}" +
    "#cloudPop .cp-n{border-radius:12px;padding:8px 4px;background:#f3efe6;font-size:11.5px;line-height:1.25;color:#57514a}#cloudPop .cp-n b{display:block;font-size:17px;color:#1f1b14;margin-bottom:1px}" +
    "#cloudPop .cp-n.ok{background:#dcfce7}#cloudPop .cp-n.ok b{color:#15803d}#cloudPop .cp-n.warn{background:#fef3c7}#cloudPop .cp-n.warn b{color:#b45309}#cloudPop .cp-n.bad{background:#fee2e2}#cloudPop .cp-n.bad b{color:#b91c1c}" +
    "#cloudPop .cp-a{color:#a39a8a;font-size:14px}" +
    "#cloudPop .cp-e{font-size:12.5px;background:#fef2f2;color:#991b1b;border-radius:10px;padding:7px 10px;margin:0 0 10px}" +
    "#cloudPop .cp-b{display:flex;gap:6px;flex-wrap:wrap}#cloudPop .cp-b a,#cloudPop .cp-b button{font:700 13px/1 inherit;font-family:inherit;padding:9px 13px;border-radius:999px;border:1px solid #e7dfd0;background:#fffdf8;color:#1f1b14;cursor:pointer;text-decoration:none}" +
    "#cloudPop .cp-b .pr{background:#0f766e;border-color:#0f766e;color:#fff}" +
    "body.dark #cloudPop,:root[data-theme=dark] #cloudPop{background:#1f1d17;color:#f1ebdf;border-color:#353026}body.dark #cloudPop .cp-s,:root[data-theme=dark] #cloudPop .cp-s{color:#b3aa9b}" +
    "body.dark #cloudPop .cp-n,:root[data-theme=dark] #cloudPop .cp-n{background:#2a2720;color:#c9c0b0}body.dark #cloudPop .cp-n b,:root[data-theme=dark] #cloudPop .cp-n b{color:#f1ebdf}" +
    "body.dark #cloudPop .cp-n.ok,:root[data-theme=dark] #cloudPop .cp-n.ok{background:#12301e}body.dark #cloudPop .cp-n.warn,:root[data-theme=dark] #cloudPop .cp-n.warn{background:#33240b}body.dark #cloudPop .cp-n.bad,:root[data-theme=dark] #cloudPop .cp-n.bad{background:#3a1515}" +
    "body.dark #cloudPop .cp-b a,body.dark #cloudPop .cp-b button,:root[data-theme=dark] #cloudPop .cp-b a,:root[data-theme=dark] #cloudPop .cp-b button{background:#2a2720;border-color:#3a3630;color:#f1ebdf}body.dark #cloudPop .cp-b .pr,:root[data-theme=dark] #cloudPop .cp-b .pr{background:#2dd4bf;border-color:#2dd4bf;color:#06201d}" +
    "body.dark #cloudPop .cp-e,:root[data-theme=dark] #cloudPop .cp-e{background:#3a1515;color:#fecaca}" +
    "@media (max-width:640px){#cloudBadge{height:40px;padding:0 12px 0 7px}#cloudBadge.ok .tx{display:none}#cloudBadge.ok{padding:0 7px}}" +
    "@media print{#cloudBadge,#cloudPop{display:none}}";
  var GLAB = { "stv:srs": "thẻ ôn của Sổ từ vựng", "stv:mine": "từ tự thêm của Sổ từ vựng" };
  function guardBar() {
    var g = guards(), fix = 0;
    Object.keys(g).forEach(function (k) { var o = g[k]; if (o.dir === "out" && !tooFew(o.from, cntOf(LS.g(k)))) { delete g[k]; fix++; } });   // số mục đã trở lại (lấy lại từ mây, khôi phục…) → bỏ cảnh báo
    if (fix) LS.s("cloud:guard", JSON.stringify(g));
    var ks = Object.keys(g).filter(function (k) { return GLAB[k]; }), el = document.getElementById("cloudGuard");
    if (!ks.length || !auth()) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement("div"); el.id = "cloudGuard"; el.setAttribute("role", "alert"); (document.body || document.documentElement).appendChild(el); }
    var n = function (x) { return (+x || 0).toLocaleString("vi-VN"); };
    el.innerHTML = '<style>#cloudGuard{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:10001;width:min(640px,calc(100vw - 20px));display:grid;gap:8px;font:14px/1.45 "Be Vietnam Pro",system-ui,sans-serif}#cloudGuard .cg{border-radius:14px;padding:12px 14px;box-shadow:0 14px 34px -14px rgba(0,0,0,.5);border:1.5px solid}#cloudGuard .cg.out{background:#fef2f2;border-color:#f87171;color:#7f1d1d}#cloudGuard .cg.in{background:#fffbeb;border-color:#fbbf24;color:#78350f}#cloudGuard .cgb{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#cloudGuard button{font:700 13px/1 inherit;font-family:inherit;padding:9px 13px;border-radius:999px;border:1px solid currentColor;background:#fff;color:inherit;cursor:pointer}#cloudGuard button.pr{background:#b91c1c;border-color:#b91c1c;color:#fff}</style>' +
      ks.map(function (k) { var o = g[k];
        return o.dir === "in"
          ? '<div class="cg in"><b>⚠️ Bản ' + GLAB[k] + ' trên mây có ít mục hơn máy này</b> (' + n(o.to) + ' so với ' + n(o.from) + '). Để không mất tiến độ, máy này đã <b>gộp</b> (giữ mục của máy này) thay vì thay bằng bản trên mây.<div class="cgb"><button data-cg="x" data-k="' + k + '">Đã hiểu</button></div></div>'
          : '<div class="cg out"><b>🛡️ Đã tạm dừng lưu ' + GLAB[k] + ' lên mây.</b> Số mục trên máy này giảm từ ' + n(o.from) + ' xuống ' + n(o.to) + ' — nếu bạn không cố ý xoá, có thể đã có lỗi.<div class="cgb"><button class="pr" data-cg="pull" data-k="' + k + '">↩ Lấy lại từ mây (gộp)</button><button data-cg="ok" data-k="' + k + '">Đúng, tôi đã xoá — vẫn lưu</button></div></div>';
      }).join("");
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("#cloudGuard [data-cg]"); if (!b) return;
    var k = b.getAttribute("data-k"), a = b.getAttribute("data-cg"), g = guards()[k];
    if (a === "x") { guardClear(k); return; }
    if (a === "ok" && g) { var o = J("cloud:guardok", {}) || {}; o[k] = g.to; LS.s("cloud:guardok", JSON.stringify(o)); var lv0 = LS.g(k); if (lv0 !== null) okDrop(k, lv0); guardClear(k); saveNow(); return; }
    if (a === "pull") {
      b.disabled = true; b.textContent = "Đang lấy lại…";
      (async function () {
        if (ROWK.hasOwnProperty(k)) {   // Giai đoạn 3: thẻ ôn / từ tự thêm nằm từng dòng trên mây → lấy lại mọi dòng, gộp vào máy này (không bỏ mục nào của máy này)
          var res = await DOCS.pull(ROWK[k], null), L = J(k, {}) || {}, nr = 0;
          if (!isObj(L)) L = {};
          res.docs.forEach(function (d) { if (d.del) return; var c = null; try { c = JSON.parse(d.v); } catch (e) {} if (!isObj(c)) return; nr++; var l = L[d.id], m = l ? rowPick(ROWK[k], l, c) : c; if (m !== l) L[d.id] = m; });
          if (!nr) throw E("Trên mây không có bản " + GLAB[k]);
          var so = {}; Object.keys(L).sort().forEach(function (x) { so[x] = L[x]; }); LS.s(k, JSON.stringify(so));
          guardClear(k); toast("☁️ Đã lấy lại " + GLAB[k] + " từ mây (" + Object.keys(so).length.toLocaleString("vi-VN") + " mục) — đang mở lại trang…");
          setTimeout(function () { location.reload(); }, 900); return;
        }
        var hd = await STORE.kv.head([k]), r = hd[k]; if (!r) throw E("Trên mây không có bản " + GLAB[k]);
        var rv = await STORE.kv.get(k, r), lv = LS.g(k), mv = lv === null ? rv : merge(lv, rv, false);
        LS.s(k, mv); var meta = J("cloud:meta", {}); if (mv === rv) meta[k] = { h: r.h, u: r.u, n: r.n, c: cntOf(rv) }; LS.s("cloud:meta", JSON.stringify(meta));
        guardClear(k); toast("☁️ Đã lấy lại " + GLAB[k] + " từ mây (" + (cntOf(mv) || 0).toLocaleString("vi-VN") + " mục) — đang mở lại trang…");
        setTimeout(function () { location.reload(); }, 900);
      })().catch(function (er) { b.disabled = false; b.textContent = "↩ Lấy lại từ mây (gộp)"; toast("⚠️ " + vnErr(er)); });
    }
  });
  function hubHref() { var h = document.getElementById("hubBack"); return h ? h.getAttribute("href") + "#cloud" : "#cloud"; }
  function hubAbs() { try { var h = document.getElementById("hubBack"); return new URL(h ? h.getAttribute("href") : location.pathname, location.href).href.replace(/#.*$/, ""); } catch (e) { return location.href.replace(/#.*$/, ""); } }   // link trong thư Supabase (xác nhận, đặt lại mật khẩu) quay về trang tổng
  function hm(t) { var d = new Date(t); return d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2); }
  function lastT() { var L = J("cloud:last", null); return ST.t || (L && L.t) || 0; }
  function bState() {   // trạng thái hiện tại → { cls, ic, tx (nhãn), h (tiêu đề bảng), sub (giải thích), n (chờ gửi) }
    var a = auth(), s = ST.s, n = a ? pending() : 0, t = lastT();
    if (!a) return { cls: "off", ic: "–", tx: "Chưa đăng nhập · chỉ lưu trên máy", h: "Chỉ lưu trên máy này", sub: "Chưa đăng nhập ☁️ nên tiến độ chỉ nằm trong trình duyệt này. Đăng nhập để có bản trên mây và dùng chung giữa máy tính và điện thoại.", n: 0 };
    if (s === "saving") return { cls: "busy", ic: '<i class="sp"></i>', tx: "Đang lưu…", h: "Đang lưu lên mây…", sub: "Đang gửi các thay đổi lên " + SN() + ".", n: n };
    if (s === "offline") return { cls: "warn", ic: "📴", tx: "Offline" + (n ? " · " + n + " chưa lưu" : ""), h: "Đang offline", sub: "Không có mạng. Mọi thứ vẫn lưu trên máy này — có mạng lại sẽ tự gửi lên mây.", n: n };
    if (s === "flaky") return { cls: "warn", ic: "📶", tx: "Mạng chập chờn · đang thử lại" + (n ? " · " + n + " chưa lưu" : ""), h: "Mạng chập chờn", sub: "Kết nối tới " + SN() + " bị đứt giữa chừng (máy vẫn báo có mạng). Mọi thứ vẫn lưu trên máy này — trang tự gửi lại" + (HOLD > Date.now() ? " lúc " + new Date(HOLD).toLocaleTimeString("vi-VN") : " sau vài giây") + ", hoặc bấm Đồng bộ ngay.", n: n };
    if (s === "error") return { cls: "bad", ic: "!", tx: "Lỗi lưu" + (n ? " · " + n + " chưa lưu" : ""), h: "Chưa lưu được lên mây", sub: SN() + " đang lỗi hoặc từ chối. Dữ liệu vẫn an toàn trên máy này và nằm trong hàng chờ — trang tự thử lại sau ít phút" + (HOLD > Date.now() ? " (lần tới lúc " + hm(HOLD) + ")" : "") + ", hoặc bấm Đồng bộ ngay.", n: n };
    var idb = n ? dirtyIDB() : 0;
    if (n && n === idb && !(window.GTH_CLOUD_HOOKS || []).length) return { cls: "warn", ic: String(n > 99 ? "99+" : n), tx: n + " mục Sổ từ vựng chờ gửi", h: n + " mục của Sổ từ vựng chờ gửi", sub: "Từ liên quan, Anh – Anh, phần AI, ảnh của Sổ từ vựng chỉ được gửi khi mở Sổ từ vựng — mở Sổ trên máy này và để trang mở tới khi số này về 0 (gửi dần mỗi lần 100 mục).", n: n };
    if (n && s !== "saved") return { cls: "warn", ic: String(n > 99 ? "99+" : n), tx: n + " thay đổi chưa lưu", h: n + " thay đổi chưa lên mây", sub: "Đã lưu trên máy này. Sẽ tự gửi lên mây sau vài giây (hoặc bấm Đồng bộ ngay).", n: n };
    return { cls: "ok", ic: "✓", tx: "Đã lưu" + (t ? " " + hm(t) : ""), h: "Đã lưu lên mây", sub: "Mọi thay đổi đã có trên máy này và trên " + SN() + (t ? " (lúc " + hm(t) + ", " + ago(t) + ")" : "") + ".", n: 0 };
  }
  function popDraw() {
    if (!POP) return;
    var b = bState(), a = auth(), er = J("cloud:err", null), t = lastT();
    var node = function (cls, big, lab) { return '<div class="cp-n ' + cls + '"><b>' + big + "</b>" + lab + "</div>"; };
    POP.innerHTML = '<div class="cp-h"><span>' + (b.cls === "ok" ? "✅" : b.cls === "bad" ? "⚠️" : b.cls === "off" ? "💻" : b.cls === "busy" ? "⏳" : b.ic === "📴" ? "📴" : b.ic === "📶" ? "📶" : "🟠") + "</span>" + esc(b.h) + '<button class="cp-x" data-cp="x" aria-label="Đóng">×</button></div>' +
      '<p class="cp-s">' + esc(b.sub) + "</p>" +
      '<div class="cp-f">' + node("ok", "✓", "Trên máy") + '<span class="cp-a">→</span>' + node(!a ? "" : b.n ? (b.cls === "bad" ? "bad" : "warn") : "ok", a ? String(b.n) : "–", "Chờ gửi") + '<span class="cp-a">→</span>' +
      node(!a ? "" : b.cls === "ok" ? "ok" : b.cls === "bad" ? "bad" : "warn", !a ? "–" : t ? hm(t) : "?", !a ? "Chưa có" : "Lên mây lúc") + "</div>" +
      (a && er && b.cls === "bad" ? '<div class="cp-e">' + esc(er.m) + "</div>" : "") +
      '<div class="cp-b">' + (a ? '<button class="pr" data-cp="save" title="Gửi thay đổi lên mây và lấy dữ liệu mới từ máy khác về">🔄 Đồng bộ ngay</button>' : '<button class="pr" data-cp="login">🔐 Đăng nhập</button>') + '<a href="' + esc(hubHref()) + '" data-cp="hub">⚙️ Cài đặt ☁️</a></div>';
    var r = BADGE && BADGE.getBoundingClientRect();
    if (r) { POP.style.left = Math.max(10, Math.min(r.left, innerWidth - POP.offsetWidth - 10)) + "px"; POP.style.bottom = (innerHeight - r.top + 8) + "px"; }
  }
  function popToggle(on) {
    if (on === undefined) on = !POP;
    if (!on) { if (POP) POP.remove(); POP = null; return; }
    POP = document.createElement("div"); POP.id = "cloudPop"; POP.setAttribute("role", "dialog"); POP.setAttribute("aria-label", "Trạng thái lưu"); document.body.appendChild(POP); popDraw();
    POP.addEventListener("click", function (e) {
      var c = e.target.closest("[data-cp]"); if (!c) return; var k = c.getAttribute("data-cp");
      if (k === "x") popToggle(false);
      else if (k === "save") {   // đồng bộ đầy đủ: gửi lên + kéo về (kể cả Từ liên quan, Anh–Anh, ảnh… của máy khác), bỏ qua thời gian chờ sau lỗi
        e.preventDefault(); if (busy) return; okSync(); clearTimeout(pTimer); setST("saving");
        syncNow("manual").then(function () { var n = pending(); setST(n ? "pending" : "saved"); if (n) changed(); }).catch(function (er) { setST(netST(er), vnErr(er)); failSync(er); });
      }
      else if (k === "login") { e.preventDefault(); popToggle(false); openLogin("in"); }
      else if (k === "hub") popToggle(false);
    });
  }
  document.addEventListener("click", function (e) { if (POP && !POP.contains(e.target) && !(BADGE && BADGE.contains(e.target))) popToggle(false); }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && POP) popToggle(false); });
  function badge() {
    if (!document.body) return;
    if (!cfg()) { if (BADGE) BADGE.remove(); BADGE = null; popToggle(false); return; }
    if (!BADGE) {
      BADGE = document.createElement("a"); BADGE.id = "cloudBadge"; document.body.appendChild(BADGE);
      var st = document.createElement("style"); st.textContent = BCSS; document.head.appendChild(st);
      BADGE.addEventListener("click", function (e) { e.preventDefault(); if (!auth()) { popToggle(false); openLogin("in"); } else popToggle(); });   // chưa đăng nhập → mở thẳng cửa sổ đăng nhập
      var hb = document.getElementById("hubBack");
      var place = function () { var r = hb && hb.getBoundingClientRect(); BADGE.style.left = (r && r.width ? r.right + 8 : 16) + "px"; };
      place(); addEventListener("resize", function () { place(); popDraw(); }); setTimeout(place, 900);
      if (hb && window.MutationObserver) new MutationObserver(function () { BADGE.classList.toggle("hb-hide", hb.classList.contains("hb-hide")); place(); }).observe(hb, { attributes: true, attributeFilter: ["class"] });
    }
    var b = bState();
    BADGE.href = hubHref(); BADGE.className = b.cls; BADGE.title = b.h + " — bấm để xem chi tiết"; BADGE.setAttribute("aria-label", "Trạng thái lưu: " + b.tx); BADGE.setAttribute("aria-haspopup", "dialog");
    BADGE.innerHTML = '<i class="ci">' + (b.ic.charAt(0) === "<" ? b.ic : esc(b.ic)) + '</i><span class="tx">' + esc(b.tx) + "</span>";
    popDraw();
  }
  addEventListener("online", function () { if (!auth() || !pending()) return; if (LASTE && (LASTE.code === "NET" || LASTE.status === 0)) HOLD = 0; kick(); });   // lỗi do mất mạng → có mạng lại thì gửi ngay
  addEventListener("offline", function () { if (auth()) setST("offline"); });
  var navAt = 0;   // bấm link sang trang khác trong Góc tự học: không hỏi (trang sau sẽ tự lưu nốt), chỉ hỏi khi đóng tab / trình duyệt
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href]"); if (!a) return; var h = a.getAttribute("href") || ""; if (h.charAt(0) === "#" || a.target === "_blank" || /^(mailto|javascript):/i.test(h)) return; try { var u = new URL(h, location.href); if (u.origin === location.origin || u.protocol === "file:") navAt = Date.now(); } catch (er) {} }, true);
  addEventListener("beforeunload", function (e) {   // còn thay đổi chưa lên mây → trình duyệt hỏi lại trước khi đóng
    if (!auth() || !cfg()) return;
    if (Date.now() - navAt < 3000) { if (pending()) saveNow(); return; }
    if (pending() > 0 || ST.s === "saving") { saveNow(); e.preventDefault(); e.returnValue = ""; return ""; }
  });

  function loadBar(on) {   // vạch mảnh trên cùng trang khi đang lấy dữ liệu mới nhất từ mây lúc mở trang
    var el = document.getElementById("cloudLoad");
    if (!on) { if (el) el.remove(); return; }
    if (el || !document.body) return;
    el = document.createElement("div"); el.id = "cloudLoad"; el.title = "Đang lấy dữ liệu mới nhất từ " + SN() + "…";
    el.style.cssText = "position:fixed;left:0;top:0;height:3px;width:100%;z-index:10001;background:linear-gradient(90deg,transparent,#0f766e,transparent);background-size:40% 100%;background-repeat:no-repeat;animation:cloudLd 1.1s linear infinite";
    var st = document.createElement("style"); st.textContent = "@keyframes cloudLd{from{background-position:-40% 0}to{background-position:140% 0}}"; el.appendChild(st);
    document.body.appendChild(el); setTimeout(function () { loadBar(false); }, 15000);
  }
  /* ⚡ Realtime (GĐ D, 10/12/2026). Một websocket tới Supabase Realtime (giao thức Phoenix, vsn 1.0.0 — đã thử bắt tay với project thật),
     nghe postgres_changes của bảng NHỎ sync_ping (một dòng / tài khoản: lần cuối kv / docs / inbox đổi, từ tab nào). Có tín hiệu của tab KHÁC:
       docs / inbox → trang có hook (Sổ từ vựng) kéo phần mới ngay, áp vào bộ nhớ + vẽ lại, không tải lại trang (từ thêm bằng extension hiện ngay);
       kv (tiến độ) → trang đang giữ dữ liệu trong bộ nhớ nên phải đồng bộ + TẢI LẠI: chỉ làm khi rảnh (không thao tác 30 giây, không đang ôn thẻ),
                       không thì hiện thanh nhắc “Cập nhật ngay”; tab ẩn thì đợi lúc quay lại.
     Chỉ kết nối khi tab đang hiện; ẩn > 1 phút thì ngắt (đỡ pin, gói Free tối đa 200 kết nối cùng lúc). Heartbeat 25 giây; token mới → access_token.
     Mất kết nối → nối lại giãn dần 2 giây → 2 phút; nối lại xong thì Sổ kéo phần mới (bù tín hiệu bị lỡ). */
  var RT = { ws: null, ref: 0, jref: "", hb: null, tries: 0, tok: "", idle: Date.now(), want: {}, timer: null, pt: null, kt: null, hideT: null, up: false, was: false, kv: false, n: 0 };
  ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (ev) { addEventListener(ev, function () { RT.idle = Date.now(); }, { capture: true, passive: true }); });
  function rtTopic() { return "realtime:gth-" + ((auth() || {}).uid || ""); }
  function rtSend(ev, payload, topic) { try { RT.ws.send(JSON.stringify({ topic: topic || rtTopic(), event: ev, payload: payload || {}, ref: String(++RT.ref), join_ref: topic === "phoenix" ? null : RT.jref })); } catch (e) {} }
  async function rtStart() {
    if (RT.ws || !STORE.realtime || !cfg() || !auth() || document.hidden || !window.WebSocket) return;
    clearTimeout(RT.timer);
    var tok; try { tok = await STORE.auth.token(); } catch (e) { return; }
    var a = auth(); if (RT.ws || document.hidden || !a || !tok) return;
    a = { uid: a.uid, tok: tok };
    var ws; try { ws = new WebSocket(STORE.realtime.url()); } catch (e) { return rtRetry(); }
    RT.ws = ws; RT.tok = a.tok; RT.up = false;
    ws.onopen = function () {
      RT.jref = String(++RT.ref);
      ws.send(JSON.stringify({ topic: rtTopic(), event: "phx_join", ref: RT.jref, join_ref: RT.jref, payload: {
        config: { broadcast: { ack: false, self: false }, presence: { key: "", enabled: false }, private: false,
          postgres_changes: [{ event: "*", schema: "public", table: STORE.realtime.table, filter: "user_id=eq." + a.uid }] },
        access_token: a.tok } }));
      clearInterval(RT.hb); RT.hb = setInterval(rtBeat, 25000);
    };
    ws.onmessage = function (e) { var m; try { m = JSON.parse(e.data); } catch (x) { return; } rtMsg(m); };
    ws.onclose = function () { if (RT.ws === ws) rtDown(); };
    ws.onerror = function () {};
  }
  async function rtBeat() {
    if (!RT.ws || RT.ws.readyState !== 1) return;
    rtSend("heartbeat", {}, "phoenix");
    try { var tok = await STORE.auth.token(); if (tok && tok !== RT.tok) { RT.tok = tok; rtSend("access_token", { access_token: tok }); } } catch (e) {}
  }
  function rtMsg(m) {
    var pl = m.payload || {};
    if (m.event === "phx_reply" && m.ref === RT.jref) {
      if (pl.status === "ok") { RT.up = true; RT.tries = 0; if (RT.was && (window.GTH_CLOUD_HOOKS || []).length) { RT.want.docs = 1; rtQueue(); } RT.was = true; }
      else rtClose();
      return;
    }
    if ((m.event === "system" && pl.status === "error") || m.event === "phx_error" || m.event === "phx_close") { rtClose(); return; }
    if (m.event === "postgres_changes") { var r = pl.data && pl.data.record; if (r && r.dev !== "gth/" + RTDEV) { RT.n++; RT.want[r.what || "kv"] = 1; rtQueue(); } }
  }
  function rtQueue() { clearTimeout(RT.pt); RT.pt = setTimeout(rtApply, 1500); }   // gom các tín hiệu dồn dập (gửi theo gói) thành một lần kéo
  async function rtApply() {
    var w = RT.want; RT.want = {};
    if ((w.docs || w.inbox) && (window.GTH_CLOUD_HOOKS || []).length && auth()) { try { var he = await hooks("full"); if (!he) okSync(); } catch (e) {} draw(); }
    if (w.kv && auth()) { var real = true; try { real = await rtPeek(); } catch (e) {} if (real) { RT.kv = true; rtKv(); } }
  }
  /* 10/12/2026 (người dùng: mở Sổ ở máy 1, không sửa gì, máy 2 vẫn hiện “Máy khác vừa lưu…”). Tín hiệu kv chỉ nói “có ghi” — trước khi nhắc,
     liệt kê kv (1 lần đọc nhẹ: k, h, rev) xem khoá nào thật sự khác bản máy này đang có: không khoá nào → bỏ qua; chỉ khoá QUIET (hoặc đang ở
     trang tổng — trang này vẽ lại từ localStorage) → kéo về im lặng rồi báo sự kiện storage để trang vẽ lại; còn lại → nhắc / đồng bộ như cũ. */
  async function rtPeek() {
    var meta = J("cloud:meta", {}), remote = await STORE.kv.list(), quiet = [], real = 0, hub = !!document.getElementById("cloudBox");
    Object.keys(remote).forEach(function (k) {
      if (!own(k)) return;
      var m = meta[k], r = remote[k]; if (m && m.h === r.h) return;
      var lv = LS.g(k); if (lv !== null && hash(lv) === r.h) { meta[k] = { h: r.h, u: r.u, n: r.n }; return; }
      if (hub || QUIET.indexOf(k) >= 0 || isLive(k)) quiet.push(k); else real++;   // 12/12/2026: thẻ ôn / từ tự thêm đã tới từng dòng (Sổ: stv_sync.js gộp vào bộ nhớ) → kéo khối kv im lặng, không nhắc / mở lại trang
    });
    Object.keys(meta).forEach(function (k) { if (own(k) && !remote[k]) real++; });   // máy khác xoá khoá
    if (quiet.length && !busy) {
      var rc = await reconcile(quiet, meta, remote, false); await pushKeys(rc.push, meta, remote);
      rc.pulled.forEach(function (k) { try { window.dispatchEvent(new StorageEvent("storage", { key: k })); } catch (e) {} });
      var lv2 = rc.pulled.filter(isLive); if (lv2.length) (window.GTH_CLOUD_PULLED || []).forEach(function (f) { try { f(lv2); } catch (e) {} });
    } else if (quiet.length) real++;
    LS.s("cloud:meta", JSON.stringify(meta));
    return real > 0;
  }
  function rtKv() {
    clearTimeout(RT.kt); if (!RT.kv || !auth()) return rtBar(false);
    if (document.hidden) return;   // quay lại tab thì xử lý (visibilitychange)
    var busy = Date.now() - RT.idle < 30000 || document.documentElement.classList.contains("srs-on") || ST.s === "saving";
    if (!busy) { RT.kv = false; rtBar(false); syncNow("realtime").then(function () { setST(pending() ? "pending" : "saved"); }).catch(function () {}); return; }
    rtBar(true); RT.kt = setTimeout(rtKv, 10000);
  }
  function rtBar(on) {
    var el = document.getElementById("cloudRT");
    if (!on) { if (el) el.remove(); return; }
    if (el || !document.body) return;
    el = document.createElement("div"); el.id = "cloudRT"; el.setAttribute("role", "status");
    el.style.cssText = "position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:10000;display:flex;gap:10px;align-items:center;background:#1f1b14;color:#fff;padding:8px 10px 8px 16px;border-radius:999px;font:600 13.5px/1.3 system-ui,sans-serif;box-shadow:0 8px 22px -8px rgba(0,0,0,.5);max-width:94vw";
    el.innerHTML = '<span>☁️ Máy khác vừa lưu tiến độ mới</span><button type="button" style="font:inherit;border:0;border-radius:999px;padding:6px 12px;background:#0f766e;color:#fff;cursor:pointer;white-space:nowrap">Cập nhật ngay</button>';
    el.querySelector("button").onclick = function () { RT.idle = 0; RT.kv = true; el.remove(); RT.kv = false; syncNow("realtime").then(function () { setST(pending() ? "pending" : "saved"); }).catch(function () {}); };
    document.body.appendChild(el);
  }
  function rtClose() { try { if (RT.ws) RT.ws.close(); } catch (e) {} }
  function rtDown() { clearInterval(RT.hb); RT.ws = null; RT.up = false; if (!document.hidden && auth()) rtRetry(); }
  function rtRetry() { clearTimeout(RT.timer); RT.tries++; RT.timer = setTimeout(rtStart, Math.min(120000, 2000 * Math.pow(2, Math.min(RT.tries - 1, 6)))); }
  function rtStop() { clearTimeout(RT.timer); clearInterval(RT.hb); var w = RT.ws; RT.ws = null; RT.up = false; if (w) { w.onclose = null; try { w.close(); } catch (e) {} } }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { clearTimeout(RT.hideT); RT.hideT = setTimeout(rtStop, 60000); }
    else { clearTimeout(RT.hideT); rtStart(); if (RT.kv) rtKv(); }
  });

  var hiddenAt = 0;
  function start() {
    draw(); badge(); guardBar();
    if (!cfg() || !auth()) return;
    loadBar(true);
    setTimeout(function () { setST("saving"); syncNow("load").finally(function () { loadBar(false); rtStart(); }).then(function () { var n = pending(); setST(n ? "pending" : "saved"); if (n) changed(); }).catch(function (e) { setST(netST(e), vnErr(e)); failSync(e); }); }, 600);
    setInterval(function () { if (!document.hidden && pending()) kick(); }, 30000);
    document.addEventListener("visibilitychange", function () {
      if (!auth()) return;
      if (document.hidden) { hiddenAt = Date.now(); if (pending()) kick(); }
      else if (hiddenAt && Date.now() - hiddenAt > 120000 && Date.now() >= HOLD) syncNow("visible").then(function () { setST(pending() ? "pending" : "saved"); }).catch(function (e) { setST(netST(e), vnErr(e)); failSync(e); });
    });
  }
  var hq = 0; function hooksQuick() { if (Date.now() - hq < 25000) return; hq = Date.now(); return hooks("quick"); }   // “quick”: trang chỉ đẩy phần đã đổi, không kéo về

  /* ---------- mã QR (byte mode, mức sửa lỗi M, phiên bản 1–15) — thuật toán theo qrcodegen của Nayuki, viết gọn, không thư viện ---------- */
  var QR = (function () {
    var ECC = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24], NB = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10];
    function raw(v) { var r = (16 * v + 128) * v + 64; if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; }
    function ndc(v) { return Math.floor(raw(v) / 8) - ECC[v] * NB[v]; }
    function mul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
    function rsDiv(d) { var r = []; for (var i = 0; i < d - 1; i++) r.push(0); r.push(1); var root = 1; for (i = 0; i < d; i++) { for (var j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
    function rsRem(data, dv) { var r = dv.map(function () { return 0; }); data.forEach(function (b) { var f = b ^ r.shift(); r.push(0); dv.forEach(function (c, i) { r[i] ^= mul(c, f); }); }); return r; }
    function make(text) {
      var bytes = Array.from(new TextEncoder().encode(text)), v;
      for (v = 1; v <= 15; v++) if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= ndc(v) * 8) break;
      if (v > 15) throw new Error("QR: chuỗi quá dài");
      var bb = []; function app(x, n) { for (var i = n - 1; i >= 0; i--) bb.push((x >>> i) & 1); }
      app(4, 4); app(bytes.length, v < 10 ? 8 : 16); bytes.forEach(function (b) { app(b, 8); });
      var cap = ndc(v) * 8; app(0, Math.min(4, cap - bb.length)); app(0, (8 - bb.length % 8) % 8);
      for (var pad = 0xEC; bb.length < cap; pad ^= 0xEC ^ 0x11) app(pad, 8);
      var data = []; for (var i = 0; i < bb.length; i += 8) { var x = 0; for (var j = 0; j < 8; j++) x = (x << 1) | bb[i + j]; data.push(x); }
      var nb = NB[v], el = ECC[v], rc = Math.floor(raw(v) / 8), nShort = nb - rc % nb, sl = Math.floor(rc / nb), dv = rsDiv(el), blocks = [], res = [];
      for (i = 0, j = 0; i < nb; i++) { var dat = data.slice(j, j + sl - el + (i < nShort ? 0 : 1)); j += dat.length; var e = rsRem(dat, dv); if (i < nShort) dat.push(0); blocks.push(dat.concat(e)); }
      for (i = 0; i < blocks[0].length; i++) blocks.forEach(function (b, k) { if (i !== sl - el || k >= nShort) res.push(b[i]); });
      var n = v * 4 + 17, M = [], F = [];
      for (i = 0; i < n; i++) { M.push(new Array(n).fill(false)); F.push(new Array(n).fill(false)); }
      function set(x, y, d) { M[y][x] = d; F[y][x] = true; }
      for (i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
      function finder(x, y) { for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var d = Math.max(Math.abs(dx), Math.abs(dy)), xx = x + dx, yy = y + dy; if (xx >= 0 && xx < n && yy >= 0 && yy < n) set(xx, yy, d !== 2 && d !== 4); } }
      finder(3, 3); finder(n - 4, 3); finder(3, n - 4);
      var al = []; if (v > 1) { var na = Math.floor(v / 7) + 2, st = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2; al = [6]; for (var p = n - 7; al.length < na; p -= st) al.splice(1, 0, p); }
      al.forEach(function (a, ai) { al.forEach(function (b, bi) { if ((ai === 0 && bi === 0) || (ai === 0 && bi === al.length - 1) || (ai === al.length - 1 && bi === 0)) return; for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }); });
      function fmt(mask) {
        var d = mask, r = d; for (var i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); var bits = ((d << 10) | r) ^ 0x5412, g = function (k) { return ((bits >>> k) & 1) !== 0; };   // mức M: 2 bit đầu = 00
        for (i = 0; i <= 5; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8));
        for (i = 9; i < 15; i++) set(14 - i, 8, g(i));
        for (i = 0; i < 8; i++) set(n - 1 - i, 8, g(i)); for (i = 8; i < 15; i++) set(8, n - 15 + i, g(i)); set(8, n - 8, true);
      }
      fmt(0);
      if (v >= 7) { var r = v; for (i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); var vb = (v << 12) | r; for (i = 0; i < 18; i++) { var c = ((vb >>> i) & 1) !== 0, a = n - 11 + i % 3, b = Math.floor(i / 3); set(a, b, c); set(b, a, c); } }
      for (var right = n - 1, k = 0; right >= 1; right -= 2) { if (right === 6) right = 5; for (var vert = 0; vert < n; vert++) for (j = 0; j < 2; j++) { var X = right - j, up = ((right + 1) & 2) === 0, Y = up ? n - 1 - vert : vert; if (!F[Y][X] && k < res.length * 8) { M[Y][X] = ((res[k >>> 3] >>> (7 - (k & 7))) & 1) !== 0; k++; } } }
      function msk(m) { for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { if (F[y][x]) continue; var t = [(x + y) % 2, y % 2, x % 3, (x + y) % 3, (Math.floor(x / 3) + Math.floor(y / 2)) % 2, x * y % 2 + x * y % 3, (x * y % 2 + x * y % 3) % 2, ((x + y) % 2 + x * y % 3) % 2][m]; if (t === 0) M[y][x] = !M[y][x]; } }
      function pen() {   // điểm phạt rút gọn (chạy dài + khối 2×2 + cân bằng sáng / tối) — chỉ để chọn mặt nạ đẹp, mặt nạ nào cũng quét được
        var s = 0, dark = 0;
        for (var y = 0; y < n; y++) { var run = 1, run2 = 1; for (var x = 0; x < n; x++) { if (M[y][x]) dark++; if (x) { if (M[y][x] === M[y][x - 1]) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else run = 1; if (M[x][y] === M[x - 1][y]) { run2++; if (run2 === 5) s += 3; else if (run2 > 5) s++; } else run2 = 1; } if (x && y && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x] && M[y][x] === M[y - 1][x - 1]) s += 3; } }
        return s + Math.floor(Math.abs(dark * 20 - n * n * 10) / (n * n)) * 10;
      }
      var best = 0, bp = 1e9; for (var m = 0; m < 8; m++) { msk(m); fmt(m); var pp = pen(); if (pp < bp) { bp = pp; best = m; } msk(m); }
      msk(best); fmt(best);
      return M;
    }
    function svg(text, px) {   // ảnh SVG (có viền trắng 4 ô) — luôn nền trắng, chấm đen, kể cả chế độ tối
      var M = make(text), n = M.length, d = "";
      for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) if (M[y][x]) d += "M" + (x + 4) + "," + (y + 4) + "h1v1h-1z";
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + 8) + " " + (n + 8) + '" width="' + (px || 200) + '" height="' + (px || 200) + '" shape-rendering="crispEdges" role="img" aria-label="Mã QR"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
    }
    return { make: make, svg: svg };
  })();

  /* ---------- giao diện (chỉ vẽ nếu trang có #cloudBox — trang tổng) ---------- */
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ago(t) { var s = Math.round((Date.now() - t) / 1000); return s < 60 ? "vừa xong" : s < 3600 ? Math.round(s / 60) + " phút trước" : s < 86400 ? Math.round(s / 3600) + " giờ trước" : new Date(t).toLocaleString("vi-VN"); }
  var UI = { msg: "", cls: "", edit: false, pend: null, step: "", en: null, secOpen: false };   // pend = đăng nhập chờ mã 6 số; step = màn hình trong 🔐 Bảo mật; en = khoá đang bật (chỉ trong bộ nhớ)
  var KEEP = ["clRePw", "clCode2", "clOldPw", "clNewPw", "clNewPw2", "clPwCode", "clOffPw", "clOffCode"];
  function v(id) { var el = document.getElementById(id); return el ? (el.value || "") : ""; }
  function codeIn(id, ph) { return '<input id="' + id + '" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="' + (ph || "Mã 6 số") + '" class="cl-code">'; }
  function keyFmt(k) { return String(k).replace(/(.{4})/g, "$1 ").trim(); }
  function secHTML(a, c) {   // 🔐 Bảo mật tài khoản: xác minh email, xác thực 2 bước, đổi mật khẩu
    var s = J("cloud:sec", null), on = !!(s && s.mfa.length), b = "";
    if (UI.step === "on1") b = !s || !s.ev ? '<p>⚠️ ' + SN() + ' yêu cầu <b>xác minh email</b> trước khi bật xác thực 2 bước (để không ai dùng email của người khác rồi khoá chủ thật ra ngoài).</p><div class="row"><button class="btn" data-cl="verify">📧 Gửi thư xác minh</button><button class="btn ghost" data-cl="seccheck">Tôi đã bấm link trong thư — kiểm tra lại</button><button class="btn ghost" data-cl="secx">Huỷ</button></div>'
      : '<p><b>Bật xác thực 2 bước — bước 1/2:</b> nhập lại mật khẩu.</p><div class="row"><input type="password" id="clRePw" placeholder="Mật khẩu hiện tại" autocomplete="current-password"></div><div class="row"><button class="btn" data-cl="en1">Tiếp tục →</button><button class="btn ghost" data-cl="secx">Huỷ</button></div>';
    else if (UI.step === "on2" && UI.en) b = '<p><b>Bước 2/2:</b> mở app xác thực (Google Authenticator, Microsoft Authenticator…) → <b>Thêm</b> → <b>Quét mã QR</b>:</p><div class="cl-qr">' + QR.svg(UI.en.uri, 210) + '</div>' +
      '<p class="cl-note">Không quét được? Chọn “Nhập khoá thiết lập” trong app và gõ khoá dưới đây (loại: theo thời gian).</p><div class="cl-key"><code id="clKey">' + esc(keyFmt(UI.en.key)) + '</code><button class="btn ghost" data-cl="copykey">📋 Chép khoá</button></div>' +
      '<p class="msg warn">🔑 <b>Lưu khoá thiết lập này ở nơi an toàn</b> (trình quản lý mật khẩu, hoặc chép ra giấy cất kỹ). Mất điện thoại thì thêm lại khoá này vào app mới là có mã — ' + SN() + ' không có mã dự phòng nào khác.</p>' +
      '<label class="cl-chk"><input type="checkbox" id="clSaved"> Tôi đã lưu khoá thiết lập ở nơi an toàn</label><div class="row">' + codeIn("clCode2") + '<button class="btn" data-cl="en2">✓ Xác nhận bật</button><button class="btn ghost" data-cl="secx">Huỷ</button></div>';
    else if (UI.step === "off") b = '<p><b>Tắt xác thực 2 bước:</b> nhập mật khẩu và mã 6 số đang hiện trong app.</p><div class="row"><input type="password" id="clOffPw" placeholder="Mật khẩu" autocomplete="current-password">' + codeIn("clOffCode") + '</div><div class="row"><button class="btn" data-cl="off">Tắt xác thực 2 bước</button><button class="btn ghost" data-cl="secx">Huỷ</button></div>';
    else if (UI.step === "pw") b = '<p><b>Đổi mật khẩu</b></p><div class="row"><input type="password" id="clOldPw" placeholder="Mật khẩu hiện tại" autocomplete="current-password">' + (on ? codeIn("clPwCode") : "") + '</div><div class="row"><input type="password" id="clNewPw" placeholder="Mật khẩu mới (≥ 6 ký tự)" autocomplete="new-password"><input type="password" id="clNewPw2" placeholder="Nhập lại mật khẩu mới" autocomplete="new-password"></div><div class="row"><button class="btn" data-cl="chpw">🔑 Đổi mật khẩu</button><button class="btn ghost" data-cl="secx">Huỷ</button></div><p class="cl-note">Đổi xong, các máy khác có thể phải đăng nhập lại bằng mật khẩu mới.</p>';
    else b = !s ? '<p class="cl-note">⏳ Đang lấy thông tin tài khoản…</p>' :
      '<p>Email: <b>' + esc(a.email) + '</b> · ' + (s.ev ? "✓ đã xác minh" : '<span class="cl-warn">chưa xác minh</span> · <a href="#" data-cl="verify">gửi thư xác minh</a>') + '</p>' +
      '<p>Xác thực 2 bước: ' + (on ? '<b class="cl-ok">✓ Đang bật</b> — đăng nhập trên máy mới cần thêm mã 6 số từ app xác thực.' : '<b>chưa bật</b> — lộ mật khẩu là người khác vào được tài khoản (và API key AI lưu trong đó).') + '</p>' +
      '<div class="row">' + (on ? '<button class="btn ghost" data-cl="step" data-s="off">Tắt xác thực 2 bước</button>' : '<button class="btn" data-cl="step" data-s="on1">🔐 Bật xác thực 2 bước</button>') + '<button class="btn ghost" data-cl="step" data-s="pw">🔑 Đổi mật khẩu</button><button class="btn ghost" data-cl="seccheck" title="Lấy lại trạng thái từ ' + SN() + '">↻</button></div>' +
      '<details class="cl-more"><summary>Mất app xác thực / quên mật khẩu thì sao?</summary><ul class="cl-steps"><li><b>Quên mật khẩu:</b> đăng xuất → ô đăng nhập có “Quên mật khẩu?” → Supabase gửi link đặt lại vào email (xem cả Spam) — bấm link là mở trang tổng để đặt mật khẩu mới. Đặt lại mật khẩu vẫn phải nhập mã 6 số nếu đã bật 2 bước.</li><li><b>Mất điện thoại:</b> thêm <b>khoá thiết lập</b> đã lưu vào app xác thực ở máy mới là có lại mã.</li><li><b>Mất cả khoá:</b> bạn là chủ project nên gỡ được 2 bước trong Supabase Dashboard → SQL Editor (lệnh ghi trong CLAUDE.md của thư mục goc_tu_hoc), rồi đăng nhập lại bằng mật khẩu.</li></ul></details>';
    return '<details class="cl-sec" id="clSec"' + (UI.secOpen || UI.step ? " open" : "") + '><summary>🔐 Bảo mật tài khoản' + (s ? (on ? ' · <span class="cl-ok">2 bước: đang bật</span>' : ' · 2 bước: chưa bật') : "") + '</summary><div class="cl-secb">' + b + '</div></details>';
  }
  function clStatus(a, c, l) {   // thẻ trạng thái lớn trên trang tổng (08/12/2026): màu theo trạng thái + sơ đồ Trên máy → Chờ gửi → Trên mây
    var b = bState(), t = lastT(), ic = b.cls === "ok" ? "✓" : b.cls === "bad" ? "!" : b.cls === "off" ? "–" : b.cls === "busy" ? "⏳" : b.ic === "📴" ? "📴" : String(b.ic || b.n || "•");
    var node = function (cls, top, big, sub) { return '<div class="cl-node ' + cls + '"><span>' + top + "</span><b>" + big + "</b><small>" + sub + "</small></div>"; };
    return '<div class="cl-st ' + b.cls + '"><div class="cl-big"><span class="cl-ic">' + esc(ic) + '</span><div><b>' + esc(b.h) + "</b><span>" + esc(b.sub) + "</span></div></div>" +
      '<div class="cl-flow">' + node("ok", "💻 Trên máy này", "✓", "luôn lưu ngay") + '<i class="cl-arr">→</i>' +
      node(!a ? "" : b.n ? (b.cls === "bad" ? "bad" : "warn") : "ok", "📤 Chờ gửi", a ? String(b.n) : "–", a ? (b.n ? "thay đổi chưa lên mây" : "không có gì chờ") : "chưa đăng nhập") + '<i class="cl-arr">→</i>' +
      node(!a ? "" : b.cls === "ok" ? "ok" : b.cls === "bad" ? "bad" : "warn", "☁️ Trên mây", !a ? "–" : t ? hm(t) : "?", !a ? "chưa có bản trên mây" : (t ? ago(t) : "chưa đồng bộ") + (l && l.keys ? " · " + l.keys + " mục" : "")) + "</div>" +
      (a ? '<div class="cl-acct">Tài khoản <b>' + esc(a.email) + "</b> · project <b>" + esc(c.projectId) + "</b></div>" : "") + "</div>";
  }
  function draw() {
    badge();
    var box = document.getElementById("cloudBox"); if (!box) return;
    var keep = {}; KEEP.forEach(function (id) { var el = document.getElementById(id); if (el) keep[id] = el.value; });   // vẽ lại không xoá chữ đang gõ
    var sv = document.getElementById("clSaved"), saved = sv && sv.checked;
    var c = cfg(), a = auth(), l = J("cloud:last", null), er = J("cloud:err", null), h = "";
    if (!c) {
      h = '<p class="msg err">Thiếu cấu hình Supabase — cần <code>_src/supabase_config.json</code> (URL + publishable key) rồi dựng lại trang (<code>python _src/finalize.py</code>).</p>';
    } else if (!a) {
      h = clStatus(null, c, l) + '<p>Project ' + SN() + ': <b>' + esc(c.projectId) + '</b></p>' +
        '<p>Chưa đăng nhập — tiến độ hiện <b>chỉ lưu trên trình duyệt này</b>. Đăng nhập (máy đầu tiên thì tạo tài khoản) để máy tính và điện thoại dùng chung một tiến độ.</p>' +
        '<div class="row"><button class="btn" data-cl="login">🔐 Đăng nhập</button><button class="btn ghost" data-cl="signup">✨ Tạo tài khoản</button></div>';
    } else {
      h = clStatus(a, c, l) +
        '<div class="row"><button class="btn" data-cl="sync">🔄 Đồng bộ ngay</button><button class="btn ghost" data-cl="resync" title="Máy này thiếu dữ liệu so với máy khác? Bấm để so lại và kéo lại toàn bộ từ ' + SN() + '">⤵ Lấy lại toàn bộ từ ' + SN() + '</button><button class="btn ghost" data-cl="out">Đăng xuất khỏi máy này</button></div>' + bkHTML() + histHTML() +
        '<p class="cl-note">Tự lưu vài giây sau mỗi thay đổi. Nhãn ☁️ ở góc dưới trái mọi trang cho biết trạng thái: <b style="color:#16a34a">✓ xanh</b> đã lưu · <b style="color:#d97706">số cam</b> số thay đổi chưa lên mây · <b style="color:#d97706">📴</b> offline · <b style="color:#dc2626">! đỏ</b> lỗi — bấm vào nhãn để xem chi tiết. Còn thay đổi chưa lưu mà đóng trang thì trình duyệt sẽ hỏi lại. Mất mạng vẫn học được, có mạng lại tự lưu. Đăng xuất không xoá dữ liệu.</p>' + secHTML(a, c);
    }
    if (er && a) h += '<p class="msg err">⚠️ ' + esc(er.m) + '</p>';
    h += usageRow() + rowsRow();
    if (UI.msg) h += '<p class="msg ' + UI.cls + '">' + esc(UI.msg) + '</p>';
    box.innerHTML = h;
    Object.keys(keep).forEach(function (id) { var el = document.getElementById(id); if (el && keep[id]) el.value = keep[id]; });
    if (saved && document.getElementById("clSaved")) document.getElementById("clSaved").checked = true;
    var fc = document.querySelector("#cloudBox .cl-code"); if (fc && UI.step === "on2" && document.activeElement === document.body) fc.focus();
  }
  document.addEventListener("keydown", function (e) {   // Enter trong ô mã / mật khẩu = bấm nút tương ứng
    if (e.key !== "Enter" || !e.target || !e.target.id) return;
    var m = { clCode2: "en2", clRePw: "en1", clOffCode: "off", clNewPw2: "chpw", clPwCode: "chpw" }[e.target.id];
    var bt = m && document.querySelector('#cloudBox [data-cl="' + m + '"]'); if (bt) { e.preventDefault(); bt.click(); }
  });
  document.addEventListener("toggle", function (e) {   // mở 🔐 Bảo mật → lấy trạng thái tài khoản; mở 🕘 Lịch sử → tải danh sách bản cũ
    if (e.target && e.target.id === "clHist") { if (UI.histOpen !== e.target.open) { UI.histOpen = e.target.open; if (UI.histOpen) histLoad(false); draw(); } return; }
    if (!e.target || e.target.id !== "clSec") return; UI.secOpen = e.target.open;
    if (e.target.open && auth()) { var s = J("cloud:sec", null); if (!s || Date.now() - s.t > 60000) STORE.auth.lookup().then(draw, function (er) { say("❌ " + vnErr(er), "err"); }); }
  }, true);
  function say(m, cls) { UI.msg = m; UI.cls = cls || ""; draw(); }
  function bkHTML() {   // 💾 Sao lưu toàn bộ / Khôi phục
    var bk = J("cloud:bk", null), mb = function (b) { return b < 1048576 ? Math.max(1, Math.round(b / 1024)) + " KB" : (b / 1048576).toFixed(1).replace(".", ",") + " MB"; };
    return '<div class="cl-bk" style="margin-top:10px"><div class="row"><button class="btn ghost" data-cl="backup">💾 Tải bản sao lưu toàn bộ</button><button class="btn ghost" data-cl="restore">⬆ Khôi phục từ file</button></div>' +
      '<p class="cl-note">Gói miễn phí của Supabase không tự sao lưu — thỉnh thoảng tải một bản về máy (tiến độ mọi khoá, từ của tôi, phần AI, Từ liên quan, Anh – Anh, ảnh, API key AI — <b>giữ file kín</b>). Khôi phục chỉ gộp thêm, không xoá dữ liệu đang có; nhận file .json.gz hoặc file .zip tải từ GitHub Actions.' +
      (bk ? ' Lần sao lưu gần nhất: <b>' + new Date(bk.t).toLocaleString("vi-VN") + "</b> (" + mb(bk.size) + ")." : " Chưa sao lưu lần nào trên máy này.") + "</p></div>";
  }
  /* 🕘 Lịch sử tiến độ (10/12/2026): xem các bản cũ (một bản / khoá / ngày, 30 ngày, do trigger kv_history ghi) và khôi phục một bản;
     trước khi thay, giá trị hiện tại cất ở cloud:undo (24 giờ) để ↶ Hoàn tác. Khôi phục = THAY (không gộp) — mục đích là bỏ một lần gộp / sửa hỏng. */
  var HLAB = { "stv:srs": "Sổ từ vựng · thẻ ôn (SRS)", "stv:mine": "Sổ từ vựng · từ của tôi", "stv:log": "Sổ từ vựng · số liệu ôn theo ngày", "stv:fix": "Sổ từ vựng · nghĩa đã sửa",
    "stv:chk": "Sổ từ vựng · kết quả soát nghĩa", "stv:xs": "Sổ từ vựng · nghĩa gặp trên web", "stv:write": "Sổ từ vựng · câu đã viết", "stv:noi": "Sổ từ vựng · luyện nói", "stv:badge": "Sổ từ vựng · huy hiệu",
    "stv:prefs": "Sổ từ vựng · cài đặt ôn tập", "ox5k_srs": "Oxford 5000 · ôn từ", "ox5k_learned": "Oxford 5000 · từ đã học", "wf:srs": "Word form · ôn họ từ", "wf:quiz": "Word form · điểm quiz",
    "gocTu.v1": "Gốc từ · tiến độ", "hub:plan": "Trang tổng · lộ trình hôm nay", "ic3:stat": "IC3 · kết quả từng câu" };
  function hLab(k) { return HLAB[k] || k; }
  function hCount(v) { try { var o = JSON.parse(v); return Array.isArray(o) ? o.length : o && typeof o === "object" ? Object.keys(o).length : null; } catch (e) { return null; } }
  function hDay(d) { var x = String(d).split("-"); return x.length === 3 ? x[2] + "/" + x[1] : d; }
  function histHTML() {
    var H = UI.hist || {}, b = "", undo = J("cloud:undo", null);
    if (UI.histOpen) {
      if (H.err) b = '<p class="msg err">❌ ' + esc(H.err) + "</p>";
      else if (!H.rows) b = '<p class="cl-note">⏳ Đang tải lịch sử…</p>';
      else if (!H.rows.length) b = '<p class="cl-note">Chưa có bản cũ nào. Từ lần sửa tiến độ tiếp theo, mỗi khoá sẽ giữ một bản cũ mỗi ngày (30 ngày gần nhất).</p>';
      else {
        var keys = []; H.rows.forEach(function (r) { if (keys.indexOf(r.k) < 0 && own(r.k)) keys.push(r.k); });
        keys.sort(function (x, y) { return (HLAB[x] ? 0 : 1) - (HLAB[y] ? 0 : 1) || hLab(x).localeCompare(hLab(y)); });
        var sel = keys.indexOf(H.sel) >= 0 ? H.sel : keys[0]; H.sel = sel;
        b = '<p class="cl-note">Mỗi khoá tiến độ giữ <b>một bản cũ mỗi ngày</b> (giá trị ngay trước lần sửa đầu tiên của ngày đó), 30 ngày gần nhất. Khôi phục sẽ <b>thay</b> dữ liệu của khoá đó trên máy này rồi đồng bộ lên — đóng các tab khoá học / Sổ từ vựng đang mở trước khi khôi phục.</p>' +
          '<div class="row"><select id="clHk" style="font:inherit;padding:8px 10px;border-radius:10px;border:1px solid rgba(128,128,128,.45);background:transparent;color:inherit;max-width:100%">' + keys.map(function (k) { return '<option value="' + esc(k) + '"' + (k === sel ? " selected" : "") + ">" + esc(hLab(k)) + "</option>"; }).join("") + "</select></div>" +
          '<div class="cl-hl">' + H.rows.filter(function (r) { return r.k === sel; }).map(function (r) {
            var pk = H.pick && H.pick.k === r.k && H.pick.day === r.day;
            return '<div class="cl-hv" style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:6px 0;border-top:1px dashed rgba(128,128,128,.3)"><span>📅 Bản lưu lúc <b>' + esc(new Date(r.ver_at).toLocaleString("vi-VN")) + '</b> <small>(dùng tới ngày ' + esc(hDay(r.day)) + ")</small></span>" +
              '<button class="btn ghost" data-cl="hpick" data-k="' + esc(r.k) + '" data-d="' + esc(r.day) + '">' + (pk ? "Đang chọn" : "Xem / khôi phục") + "</button></div>";
          }).join("") + "</div>";
        if (H.pick && H.pick.k === sel) {
          var p = H.pick, n1 = hCount(p.v), n0 = hCount(LS.g(p.k));
          b += '<div class="msg warn" style="margin-top:8px">Thay <b>' + esc(hLab(p.k)) + "</b> trên máy này bằng bản lúc <b>" + esc(new Date(p.ver_at).toLocaleString("vi-VN")) + "</b>" +
            (n1 != null ? ": <b>" + n1 + " mục</b>" + (n0 != null ? " (hiện tại " + n0 + " mục)" : "") : "") + ". Máy khác nhận bản này ở lần đồng bộ sau (máy nào đã học thêm thì sẽ gộp với phần học thêm đó)." +
            '<div class="row" style="margin-top:8px"><button class="btn" data-cl="hdo">↺ Khôi phục bản này</button><button class="btn ghost" data-cl="hx">Huỷ</button></div></div>';
        }
      }
    }
    if (undo && Date.now() - undo.t < 86400000) b += '<p class="cl-note">Đã khôi phục <b>' + esc(hLab(undo.k)) + "</b> lúc " + esc(new Date(undo.t).toLocaleString("vi-VN")) + ' · <a href="#" data-cl="hundo">↶ Hoàn tác (trả lại bản trước khi khôi phục)</a></p>';
    return '<details class="cl-more" id="clHist"' + (UI.histOpen ? " open" : "") + "><summary>🕘 Lịch sử tiến độ (30 ngày)</summary>" + b + "</details>";
  }
  function histLoad(force) {
    if (!STORE.kv.history || !auth()) return;
    if (!force && UI.hist && UI.hist.rows && Date.now() - UI.hist.t < 60000) return;
    var keep = UI.hist || {}; UI.hist = { sel: keep.sel, pick: keep.pick };
    STORE.kv.history.list().then(function (rows) { UI.hist.rows = rows; UI.hist.t = Date.now(); draw(); }, function (e) { UI.hist.err = vnErr(e); draw(); });
  }
  document.addEventListener("change", function (e) { if (e.target && e.target.id === "clHk") { UI.hist.sel = e.target.value; UI.hist.pick = null; draw(); } });
  function rowsRow() {   // 🗂️ đối chiếu thẻ ôn: trên máy · trên mây (từng dòng stvs) — Giai đoạn 3 (17/12/2026) không còn khối kv cũ
    var a = auth(), lc = cntOf(LS.g("stv:srs")); if (!a || lc == null) return "";
    if (!UI.rows || Date.now() - UI.rows.t > 300000) {
      UI.rows = { t: Date.now() };
      Promise.all([DOCS.count("stvs"), DOCS.count("stvs", true)])
        .then(function (x) { UI.rows = { t: Date.now(), live: x[0] - x[1] }; draw(); }, function () { UI.rows = { t: Date.now() - 240000 }; });
    }
    var r = UI.rows, f = function (x) { return (+x || 0).toLocaleString("vi-VN"); };
    if (r.live == null) return "";
    return '<div class="cl-rows" style="margin-top:6px;font-size:13.5px">🗂️ Thẻ ôn Sổ từ vựng: trên máy <b>' + f(lc) + '</b> · trên mây <b>' + f(r.live) + '</b> ' + (r.live === lc ? "✓ khớp" : r.live === 0 ? "· mở Sổ từ vựng để gửi lên" : "· lệch " + f(Math.abs(lc - r.live)) + " (mở Sổ từ vựng để đồng bộ)") + "</div>";
  }
  function usageRow() {   // 📦 dung lượng database (gói Free tối đa 500 MB)
    var a = auth(); if (!a || !STORE.usage) return "";
    if (!UI.use || Date.now() - UI.use.t > 300000) { UI.use = { t: Date.now() }; STORE.usage().then(function (u) { UI.use = { t: Date.now(), u: u }; draw(); }, function () { UI.use = { t: Date.now() - 240000 }; }); }   // lỗi → thử lại sau 1 phút
    var mb = function (b) { return (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace(".", ",") + " MB"; }, u = UI.use.u;
    return '<div class="cl-store" style="margin-top:14px;padding-top:10px;border-top:1px dashed rgba(128,128,128,.35);font-size:13.5px">🗄️ Nơi lưu: <b>Supabase</b>' +
      (u ? ' · 📦 Dung lượng database: <b>' + mb(u.db) + "</b> / 500 MB (dữ liệu của bạn " + mb(u.mine) + ", " + u.rows.toLocaleString("vi-VN") + " dòng)" : "") + "</div>";
  }
  document.addEventListener("click", async function (e) {
    var b = e.target.closest && e.target.closest("[data-cl]"); if (!b) return;
    var act = b.getAttribute("data-cl"); if (b.tagName === "A") e.preventDefault();
    if (act === "login" || act === "signup") openLogin(act === "signup" ? "up" : "in");
    if (act === "step") { UI.step = b.getAttribute("data-s"); UI.msg = ""; draw(); }
    if (act === "secx") { UI.step = ""; UI.en = null; UI.msg = ""; draw(); }
    if (act === "seccheck") { say("⏳ Đang kiểm tra…"); try { var sc = await STORE.auth.lookup(); say(sc.ev ? "✓ Đã cập nhật trạng thái tài khoản." : "Email vẫn chưa xác minh — bấm link trong thư " + SN() + " gửi (xem cả Spam), rồi bấm kiểm tra lại.", sc.ev ? "ok" : "err"); } catch (er) { say("❌ " + vnErr(er), "err"); } }
    if (act === "verify") { say("⏳ Đang gửi thư xác minh…"); try { await STORE.auth.sendVerify(); say("📧 Đã gửi thư xác minh tới " + auth().email + " — bấm link trong thư (xem cả Spam), rồi quay lại bấm “kiểm tra lại”.", "ok"); } catch (er) { say("❌ " + vnErr(er), "err"); } }
    if (act === "en1") {
      var rp = v("clRePw"); if (!rp) { say("Nhập mật khẩu hiện tại.", "err"); return; }
      b.disabled = true; say("⏳ Đang tạo khoá…");
      try { UI.en = await STORE.auth.enrollStart(rp); UI.step = "on2"; var rpe = document.getElementById("clRePw"); if (rpe) rpe.value = ""; say(""); }
      catch (er) { b.disabled = false; say("❌ " + vnErr(er), "err"); }
    }
    if (act === "copykey") { try { await navigator.clipboard.writeText(UI.en.key); say("✓ Đã chép khoá thiết lập — dán vào trình quản lý mật khẩu.", "ok"); } catch (er) { say("Không chép được — bôi đen rồi Ctrl+C.", "err"); } }
    if (act === "en2") {
      if (!(document.getElementById("clSaved") || {}).checked) { say("Đánh dấu “Tôi đã lưu khoá thiết lập” trước — mất khoá này là khó vào lại tài khoản.", "err"); return; }
      var c2 = v("clCode2").replace(/\D/g, ""); if (c2.length < 6) { say("Nhập đủ 6 số app đang hiện.", "err"); return; }
      b.disabled = true; say("⏳ Đang xác nhận…");
      try { await STORE.auth.enrollDone(UI.en.sess, c2); UI.en = null; UI.step = ""; say("✅ Đã bật xác thực 2 bước. Từ giờ đăng nhập trên máy mới cần thêm mã 6 số. Các máy đang đăng nhập vẫn dùng bình thường.", "ok"); }
      catch (er) { b.disabled = false; var c2e = document.getElementById("clCode2"); if (c2e) c2e.value = ""; if (/SESSION|INVALID_SESSION/.test(er.message)) { UI.en = null; UI.step = "on1"; } say("❌ " + vnErr(er), "err"); }
    }
    if (act === "off") {
      var op = v("clOffPw"), oc = v("clOffCode").replace(/\D/g, ""); if (!op || oc.length < 6) { say("Nhập mật khẩu và mã 6 số.", "err"); return; }
      b.disabled = true; say("⏳ Đang tắt…");
      try { await STORE.auth.unenroll(op, oc); UI.step = ""; say("Đã tắt xác thực 2 bước. Có thể xoá mục “Góc tự học” trong app xác thực.", "ok"); }
      catch (er) { b.disabled = false; say("❌ " + vnErr(er), "err"); }
    }
    if (act === "chpw") {
      var o1 = v("clOldPw"), n1 = v("clNewPw"), n2 = v("clNewPw2"), pc = v("clPwCode").replace(/\D/g, ""), sx = J("cloud:sec", null);
      if (!o1 || !n1) { say("Nhập mật khẩu hiện tại và mật khẩu mới.", "err"); return; }
      if (n1 !== n2) { say("Hai lần nhập mật khẩu mới không giống nhau.", "err"); return; }
      if (n1.length < 6) { say("Mật khẩu mới quá ngắn (ít nhất 6 ký tự).", "err"); return; }
      if (sx && sx.mfa.length && pc.length < 6) { say("Nhập mã 6 số trong app xác thực.", "err"); return; }
      b.disabled = true; say("⏳ Đang đổi mật khẩu…");
      try { await STORE.auth.changePw(o1, pc, n1); UI.step = ""; ["clOldPw", "clNewPw", "clNewPw2", "clPwCode"].forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ""; }); say("✅ Đã đổi mật khẩu.", "ok"); }
      catch (er) { b.disabled = false; say("❌ " + vnErr(er), "err"); }
    }
    if (act === "sync") { b.disabled = true; say("⏳ Đang đồng bộ…"); try { var r2 = await syncNow("manual"); if (r2 && !r2.pulled.length) { say("✓ Đã đồng bộ · đẩy lên " + r2.pushed + " mục", "ok"); setST(pending() ? "pending" : "saved"); } } catch (er) { say("❌ " + vnErr(er), "err"); } }
    if (act === "resync") { b.disabled = true; say("⏳ Đang so lại và kéo toàn bộ dữ liệu từ " + SN() + "…"); try { var r3 = await resync(); if (r3 && !r3.pulled.length) { say("✓ Máy này đã khớp với " + SN() + ".", "ok"); setST(pending() ? "pending" : "saved"); } } catch (er) { b.disabled = false; say("❌ " + vnErr(er), "err"); } }
    if (act === "backup") {
      b.disabled = true;
      try { var bk = await backup(function (m) { say("⏳ " + m); }); say("✅ Đã tải " + bk.name + " (" + (bk.size / 1048576).toFixed(1).replace(".", ",") + " MB): " + bk.kv + " khoá tiến độ · " + bk.docs.toLocaleString("vi-VN") + " mục dữ liệu Sổ · " + bk.inbox + " từ trong hộp thư. Cất file ở nơi an toàn (Google Drive, USB…).", "ok"); }
      catch (er) { b.disabled = false; say("❌ " + vnErr(er), "err"); }
    }
    if (act === "restore") {
      var fi = document.createElement("input"); fi.type = "file"; fi.accept = ".gz,.json,.zip,application/json,application/gzip,application/zip"; fi.style.display = "none"; document.body.appendChild(fi);
      fi.onchange = async function () {
        var f = fi.files && fi.files[0]; fi.remove(); if (!f) return;
        try {
          var rr = await restoreBackup(f, function (m) { say("⏳ " + m); });
          say("✅ Đã khôi phục từ bản sao lưu lúc " + new Date(rr.at).toLocaleString("vi-VN") + ": gộp " + rr.kv + " / " + rr.keys + " khoá tiến độ · ghi lại " + rr.docs.toLocaleString("vi-VN") + " mục dữ liệu Sổ" + (rr.back ? " (lấy lại " + rr.back + " thẻ / từ đã bị xoá)" : "") + (rr.kept ? " (giữ xoá " + rr.kept + " mục đã xoá sau lúc sao lưu)" : "") + " · hộp thư " + rr.inbox + " từ. Mở Sổ từ vựng để kéo phần mới về.", "ok");
        } catch (er) { say("❌ " + vnErr(er), "err"); }
      };
      fi.click();
    }
    if (act === "hpick") {
      var hk = b.getAttribute("data-k"), hd = b.getAttribute("data-d"), hr = (UI.hist.rows || []).filter(function (r) { return r.k === hk && r.day === hd; })[0];
      b.disabled = true;
      try { var hv = await STORE.kv.history.get(hk, hd); if (hv == null) throw E("Không còn bản này trên mây."); UI.hist.pick = { k: hk, day: hd, v: hv, ver_at: hr ? hr.ver_at : "" }; UI.msg = ""; draw(); }
      catch (er) { b.disabled = false; say("❌ " + vnErr(er), "err"); }
    }
    if (act === "hx") { UI.hist.pick = null; draw(); }
    if (act === "hdo") {
      var hp = UI.hist && UI.hist.pick; if (!hp || !own(hp.k)) return;
      LS.s("cloud:undo", JSON.stringify({ k: hp.k, v: LS.g(hp.k), t: Date.now() }));
      LS.s(hp.k, hp.v); UI.hist.pick = null;
      say("⏳ Đang lưu bản đã khôi phục lên mây…");
      try { await forcePut(hp.k); setST(pending() ? "pending" : "saved"); histLoad(true); say("✅ Đã khôi phục " + hLab(hp.k) + " về bản lúc " + new Date(hp.ver_at).toLocaleString("vi-VN") + ". Mở lại các trang khoá học để thấy dữ liệu mới.", "ok"); }
      catch (er) { say("❌ " + vnErr(er), "err"); }
    }
    if (act === "hundo") {
      var un = J("cloud:undo", null); if (!un) return;
      if (un.v == null) localStorage.removeItem(un.k); else LS.s(un.k, un.v);
      LS.s("cloud:undo", null);
      try { await forcePut(un.k); setST(pending() ? "pending" : "saved"); histLoad(true); say("↶ Đã hoàn tác: " + hLab(un.k) + " trở lại như trước khi khôi phục.", "ok"); } catch (er) { say("❌ " + vnErr(er), "err"); }
    }
    if (act === "out") { signOut(); UI.step = ""; UI.en = null; setST(""); say("Đã đăng xuất. Dữ liệu trên máy này vẫn còn nguyên.", "ok"); }
  });
  /* ---------- 🔐 Hộp đăng nhập nổi (mọi trang): Đăng nhập · Tạo tài khoản · Mã 6 số · Quên mật khẩu ----------
     Mở bằng nhãn ☁️ “Chưa đăng nhập” ở góc dưới trái, nút trên thẻ ☁️ trang tổng, hoặc GTHCloud.login(). DOM thường (không shadow)
     để phím tắt của trang tự bỏ qua ô nhập; CSS gói trong #gthLogin; phím gõ trong hộp không lan ra trang. */
  var LG = { el: null, mode: "in", pend: null, busy: false, back: null, em: "", rec: null };   // rec = phiên “recovery” từ link đặt lại mật khẩu (Supabase)
  var EYE = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>';
  var EYE2 = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.9 10.9 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7c1.7 0 3.2-.5 4.5-1.2M9.9 9.9a3 3 0 0 0 4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  var LGCSS = "html.gl-lock,html.gl-lock body{overflow:hidden!important}" +
    "#gthLogin{--g-bg:#fffdf8;--g-ink:#1f1b14;--g-mut:#6f685b;--g-line:#e3d9c7;--g-in:#fff;--g-soft:#f1ebdf;--g-acc:#e2560b;--g-ring:rgba(226,86,11,.22);--g-btn:#1f1b14;--g-btx:#fff;--g-ok:#15803d;--g-okb:#ecfdf3;--g-bad:#b91c1c;--g-badb:#fef2f2;position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto;font:400 15px/1.5 'Be Vietnam Pro',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:var(--g-ink);-webkit-text-size-adjust:100%}" +
    "#gthLogin[hidden]{display:none}#gthLogin.dk{--g-bg:#1f1d17;--g-ink:#f1ebdf;--g-mut:#a8a092;--g-line:#3b352a;--g-in:#16150f;--g-soft:#2a2720;--g-acc:#fb923c;--g-ring:rgba(251,146,60,.25);--g-btn:#f1ebdf;--g-btx:#1f1b14;--g-ok:#4ade80;--g-okb:rgba(74,222,128,.1);--g-bad:#fca5a5;--g-badb:rgba(248,113,113,.1)}" +
    "#gthLogin *,#gthLogin *::before,#gthLogin *::after{box-sizing:border-box}" +
    "#gthLogin .gl-bg{position:fixed;inset:0;background:rgba(24,20,14,.5);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);opacity:0;transition:opacity .2s}" +
    "#gthLogin .gl-card{position:relative;margin:auto;width:100%;max-width:400px;background:var(--g-bg);color:var(--g-ink);border:1px solid var(--g-line);border-radius:22px;padding:30px 28px 22px;box-shadow:0 30px 70px -24px rgba(0,0,0,.55);opacity:0;transform:translateY(10px) scale(.985);transition:opacity .22s,transform .22s}" +
    "#gthLogin.on .gl-bg{opacity:1}#gthLogin.on .gl-card{opacity:1;transform:none}" +
    "#gthLogin p,#gthLogin h2,#gthLogin form,#gthLogin label{margin:0;padding:0;text-transform:none;letter-spacing:normal;float:none}" +
    "#gthLogin a{color:var(--g-acc);font-weight:600;text-decoration:none;cursor:pointer}#gthLogin a:hover{text-decoration:underline}" +
    "#gthLogin button{font:inherit;color:inherit;margin:0;text-transform:none;letter-spacing:normal;box-shadow:none;min-width:0;width:auto;height:auto}" +
    "#gthLogin .gl-x{position:absolute;top:12px;right:12px;width:36px;height:36px;border-radius:50%;border:0;background:transparent;color:var(--g-mut);font-size:17px;line-height:1;cursor:pointer;display:grid;place-items:center;padding:0}#gthLogin .gl-x:hover{background:var(--g-soft);color:var(--g-ink)}" +
    "#gthLogin .gl-brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:14px;color:var(--g-mut)}" +
    "#gthLogin .gl-logo{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:21px;background:var(--g-soft);border:1px solid var(--g-line)}" +
    "#gthLogin h2{font-size:24px;line-height:1.25;font-weight:800;margin:18px 0 6px;color:var(--g-ink);border:0;background:none}" +
    "#gthLogin .gl-sub{color:var(--g-mut);font-size:14.5px;margin-bottom:18px}#gthLogin .gl-sub b{color:var(--g-ink)}" +
    "#gthLogin .gl-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;border-radius:13px;background:var(--g-soft);margin-bottom:18px}" +
    "#gthLogin .gl-tabs button{border:0;border-radius:10px;padding:9px 6px;background:transparent;color:var(--g-mut);font-weight:700;font-size:14px;cursor:pointer;transition:background .15s,color .15s}" +
    "#gthLogin .gl-tabs button.on{background:var(--g-bg);color:var(--g-ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}" +
    "#gthLogin form{display:grid;gap:14px}" +
    "#gthLogin .gl-f{display:grid;gap:6px}#gthLogin .gl-f>label,#gthLogin .gl-lr label{font-size:13.5px;font-weight:700;color:var(--g-ink)}" +
    "#gthLogin .gl-lr{display:flex;align-items:baseline;justify-content:space-between;gap:10px}#gthLogin .gl-lr a{font-size:13.5px}" +
    "#gthLogin input{display:block;width:100%;min-width:0;height:48px;margin:0;padding:0 14px;font:inherit;font-size:16px;color:var(--g-ink);background:var(--g-in);border:1.5px solid var(--g-line);border-radius:12px;outline:none;box-shadow:none;transition:border-color .15s,box-shadow .15s;-webkit-appearance:none;appearance:none}" +
    "#gthLogin input::placeholder{color:var(--g-mut);opacity:.75}" +
    "#gthLogin input:focus{border-color:var(--g-acc);box-shadow:0 0 0 4px var(--g-ring)}" +
    "#gthLogin input.bad{border-color:var(--g-bad)}" +
    "#gthLogin .gl-pw{position:relative}#gthLogin .gl-pw input{padding-right:50px}" +
    "#gthLogin .gl-eye{position:absolute;right:5px;top:50%;transform:translateY(-50%);width:40px;height:40px;border:0;border-radius:10px;background:transparent;color:var(--g-mut);cursor:pointer;display:grid;place-items:center;padding:0}#gthLogin .gl-eye:hover{color:var(--g-ink);background:var(--g-soft)}" +
    "#gthLogin .gl-hint{font-size:12.5px;color:var(--g-mut)}" +
    "#gthLogin .gl-go{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;height:50px;margin-top:4px;border:0;border-radius:13px;background:var(--g-btn);color:var(--g-btx);font-weight:700;font-size:16px;cursor:pointer;transition:transform .1s,opacity .15s}" +
    "#gthLogin .gl-go:hover{opacity:.92}#gthLogin .gl-go:active{transform:scale(.99)}#gthLogin .gl-go:disabled{opacity:.6;cursor:progress}" +
    "#gthLogin .gl-sp{width:16px;height:16px;border:2.2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:glsp .75s linear infinite}@keyframes glsp{to{transform:rotate(360deg)}}" +
    "#gthLogin .gl-otp{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}" +
    "#gthLogin .gl-otp input{height:56px;padding:0;text-align:center;font-size:24px;font-weight:700;font-variant-numeric:tabular-nums}" +
    "#gthLogin .gl-ico{width:52px;height:52px;border-radius:16px;display:grid;place-items:center;font-size:26px;background:var(--g-soft);border:1px solid var(--g-line);margin-top:6px}" +
    "#gthLogin .gl-msg{margin-top:14px;padding:10px 12px;border-radius:11px;font-size:14px;line-height:1.45}#gthLogin .gl-msg:empty{display:none}" +
    "#gthLogin .gl-msg.err{background:var(--g-badb);color:var(--g-bad)}#gthLogin .gl-msg.ok{background:var(--g-okb);color:var(--g-ok)}" +
    "#gthLogin .gl-foot{margin-top:18px;text-align:center;font-size:14px;color:var(--g-mut)}" +
    "#gthLogin .gl-note{margin-top:14px;font-size:12.5px;line-height:1.5;color:var(--g-mut);text-align:center}" +
    "#gthLogin .gl-proj{margin-top:16px;padding-top:12px;border-top:1px solid var(--g-line);font-size:12px;color:var(--g-mut);text-align:center}" +
    "@media (max-width:480px){#gthLogin{padding:10px}#gthLogin .gl-card{padding:26px 18px 18px;border-radius:20px}#gthLogin h2{font-size:22px}#gthLogin .gl-otp{gap:6px}#gthLogin .gl-otp input{height:52px;font-size:22px}}" +
    "@media (prefers-reduced-motion:reduce){#gthLogin .gl-bg,#gthLogin .gl-card{transition:none}#gthLogin .gl-sp{animation-duration:2s}}";
  function lgDark() {   // trang đang ở chế độ tối? (mỗi khoá có công tắc riêng → đo màu nền thật)
    var els = [document.body, document.documentElement];
    for (var i = 0; i < els.length; i++) {
      var m = els[i] && getComputedStyle(els[i]).backgroundColor.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] > 0)) return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255 < 0.4;
    }
    return !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  }
  function lgQ(s) { return LG.el && LG.el.querySelector(s); }
  function lgHTML() {
    var m = LG.mode, c = cfg() || {}, h = '<div class="gl-bg" data-gl="x"></div><div class="gl-card" role="dialog" aria-modal="true" aria-labelledby="glT"><button type="button" class="gl-x" data-gl="x" aria-label="Đóng">✕</button>';
    var em = '<div class="gl-f"><label for="glEmail">Email</label><input id="glEmail" type="email" autocomplete="username" inputmode="email" placeholder="ban@email.com" value="' + esc(LG.em) + '"></div>';
    var pw = function (id, lab, ac, ph, extra) { return '<div class="gl-f"><div class="gl-lr"><label for="' + id + '">' + lab + '</label>' + (extra || "") + '</div><div class="gl-pw"><input id="' + id + '" type="password" autocomplete="' + ac + '" placeholder="' + ph + '"><button type="button" class="gl-eye" data-gl="eye" aria-label="Hiện mật khẩu">' + EYE + '</button></div></div>'; };
    var tabs = '<div class="gl-tabs" role="tablist"><button type="button" role="tab" data-gl="in" class="' + (m === "in" ? "on" : "") + '" aria-selected="' + (m === "in") + '">Đăng nhập</button><button type="button" role="tab" data-gl="up" class="' + (m === "up" ? "on" : "") + '" aria-selected="' + (m === "up") + '">Tạo tài khoản</button></div>';
    var brand = '<div class="gl-brand"><span class="gl-logo">📚</span>Góc tự học · ☁️ Lưu trữ đám mây</div>';
    if (m === "in") h += brand + '<h2 id="glT">Đăng nhập</h2><p class="gl-sub">Lưu tiến độ mọi khoá lên mây — máy tính và điện thoại dùng chung một tiến độ.</p>' + tabs +
      '<form data-f="in" novalidate>' + em + pw("glPw", "Mật khẩu", "current-password", "Mật khẩu của bạn", '<a href="#" data-gl="forgot">Quên mật khẩu?</a>') + '<button class="gl-go" type="submit">Đăng nhập</button></form>' +
      '<div class="gl-msg" role="status" aria-live="polite"></div><p class="gl-foot">Chưa có tài khoản? <a href="#" data-gl="up">Tạo tài khoản</a></p>';
    else if (m === "up") h += brand + '<h2 id="glT">Tạo tài khoản</h2><p class="gl-sub">Chỉ cần làm một lần. Máy khác đăng nhập bằng <b>cùng email</b> này là có lại toàn bộ tiến độ.</p>' + tabs +
      '<form data-f="up" novalidate>' + em + pw("glPw", "Mật khẩu", "new-password", "Ít nhất 6 ký tự") + pw("glPw2", "Nhập lại mật khẩu", "new-password", "Nhập lại để chắc chắn") + '<button class="gl-go" type="submit">Tạo tài khoản</button></form>' +
      '<div class="gl-msg" role="status" aria-live="polite"></div><p class="gl-foot">Đã có tài khoản? <a href="#" data-gl="in">Đăng nhập</a></p>';
    else if (m === "code") { var o = ""; for (var i = 0; i < 6; i++) o += '<input id="glC' + i + '" inputmode="numeric" pattern="[0-9]*"' + (i ? "" : ' autocomplete="one-time-code"') + ' aria-label="Số thứ ' + (i + 1) + '">';
      h += '<div class="gl-ico">🔐</div><h2 id="glT">Xác thực 2 bước</h2><p class="gl-sub">Mở app xác thực (Google / Microsoft Authenticator…) và nhập mã 6 số của <b>Góc tự học</b> · ' + esc(LG.pend ? LG.pend.email : "") + '</p>' +
        '<form data-f="code" novalidate><div class="gl-otp">' + o + '</div><button class="gl-go" type="submit">Xác nhận</button></form>' +
        '<div class="gl-msg" role="status" aria-live="polite"></div><p class="gl-foot"><a href="#" data-gl="in">← Đăng nhập tài khoản khác</a></p>' +
        '<p class="gl-note">Mã đổi mỗi 30 giây. Mất điện thoại? Thêm lại <b>khoá thiết lập</b> đã lưu vào app trên máy mới.</p>'; }
    else if (m === "reset") h += '<div class="gl-ico">🔑</div><h2 id="glT">Đặt mật khẩu mới</h2><p class="gl-sub">Tài khoản <b>' + esc(LG.rec ? LG.rec.email : "") + '</b></p>' +
      '<form data-f="reset" novalidate>' + pw("glPw", "Mật khẩu mới", "new-password", "Ít nhất 6 ký tự") + pw("glPw2", "Nhập lại mật khẩu mới", "new-password", "Nhập lại để chắc chắn") +
      (LG.rec && LG.rec.factor ? '<div class="gl-f"><label for="glRcode">Mã 6 số trong app xác thực</label><input id="glRcode" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="123456"></div>' : "") +
      '<button class="gl-go" type="submit">Lưu mật khẩu mới</button></form><div class="gl-msg" role="status" aria-live="polite"></div>';
    else h += '<div class="gl-ico">🔑</div><h2 id="glT">Quên mật khẩu</h2><p class="gl-sub">Nhập email tài khoản — ' + SN() + ' sẽ gửi link để bạn đặt mật khẩu mới.</p>' +
      '<form data-f="forgot" novalidate>' + em + '<button class="gl-go" type="submit">Gửi link đặt lại</button></form>' +
      '<div class="gl-msg" role="status" aria-live="polite"></div><p class="gl-foot"><a href="#" data-gl="in">← Quay lại đăng nhập</a></p>';
    if (m === "in" || m === "up") h += '<p class="gl-proj">Dữ liệu lưu trong project ' + SN() + ' <b>' + esc(c.projectId || "") + '</b> của riêng bạn.</p>';
    return h + "</div>";
  }
  function lgDraw(mode) {
    if (mode) LG.mode = mode;
    LG.el.innerHTML = lgHTML();
    var f = LG.mode === "code" ? lgQ("#glC0") : !LG.em ? lgQ("#glEmail") : lgQ("#glPw") || lgQ("#glEmail");
    if (f) setTimeout(function () { try { f.focus(); } catch (e) {} }, 30);
  }
  function lgMsg(t, cls) { var m = lgQ(".gl-msg"); if (m) { m.className = "gl-msg " + (cls || ""); m.textContent = t || ""; } }
  function lgBusy(on, label) {
    LG.busy = on; var b = lgQ(".gl-go"); if (!b) return;
    if (on) { b.dataset.t = b.textContent; b.disabled = true; b.innerHTML = '<span class="gl-sp"></span>' + esc(label); } else { b.disabled = false; b.textContent = b.dataset.t || b.textContent; }
  }
  function openLogin(mode) {
    if (!cfg()) { location.href = hubHref(); return; }   // chưa có cấu hình → thẻ ☁️ trang tổng
    if ((auth() && mode !== "reset") || !document.body) return;   // đặt mật khẩu mới từ link: mở được cả khi máy đang đăng nhập
    if (!LG.el) {
      var st = document.createElement("style"); st.id = "gthLoginCss"; st.textContent = LGCSS; document.head.appendChild(st);
      LG.el = document.createElement("div"); LG.el.id = "gthLogin"; LG.el.hidden = true; document.body.appendChild(LG.el);
      ["keydown", "keyup", "keypress"].forEach(function (t) { LG.el.addEventListener(t, function (e) { if (t === "keydown") lgKey(e); e.stopPropagation(); }); });
      LG.el.addEventListener("click", lgClick); LG.el.addEventListener("submit", lgSubmit); LG.el.addEventListener("input", lgInput);
    }
    if (!LG.el.hidden) { lgDraw(mode || LG.mode); return; }
    LG.back = document.activeElement; LG.pend = null; LG.busy = false;
    LG.el.classList.toggle("dk", lgDark()); LG.el.classList.remove("on"); LG.el.hidden = false; document.documentElement.classList.add("gl-lock");
    lgDraw(mode || "in"); void LG.el.offsetWidth; LG.el.classList.add("on");
  }
  function closeLogin(force) {
    if (!LG.el || LG.el.hidden || (LG.busy && !force)) return;
    LG.el.hidden = true; LG.el.classList.remove("on"); LG.el.innerHTML = ""; LG.pend = null; LG.rec = null; LG.busy = false;
    document.documentElement.classList.remove("gl-lock");
    try { if (LG.back && LG.back.focus) LG.back.focus(); } catch (e) {}
  }
  function lgKey(e) {
    if (e.key === "Escape") { e.preventDefault(); closeLogin(); return; }
    if (e.key === "Tab") {   // giữ Tab trong hộp
      var fs = [].slice.call(LG.el.querySelectorAll("a[href],button:not([disabled]),input")).filter(function (x) { return x.offsetParent !== null; });
      if (!fs.length) return; var i = fs.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); fs[fs.length - 1].focus(); } else if (!e.shiftKey && i === fs.length - 1) { e.preventDefault(); fs[0].focus(); }
      return;
    }
    var t = e.target, m = t && t.id && t.id.match(/^glC(\d)$/); if (!m) return;
    var k = +m[1];
    if (e.key === "Backspace" && !t.value && k > 0) { e.preventDefault(); var p = lgQ("#glC" + (k - 1)); p.value = ""; p.focus(); }
    else if (e.key === "ArrowLeft" && k > 0) { e.preventDefault(); lgQ("#glC" + (k - 1)).focus(); }
    else if (e.key === "ArrowRight" && k < 5) { e.preventDefault(); lgQ("#glC" + (k + 1)).focus(); }
  }
  function lgCode() { var s = ""; for (var i = 0; i < 6; i++) s += (lgQ("#glC" + i) || {}).value || ""; return s; }
  function lgInput(e) {
    var t = e.target; if (!t) return;
    if (t.id === "glEmail") LG.em = t.value.trim();
    t.classList.remove("bad");
    var m = t.id && t.id.match(/^glC(\d)$/); if (!m) return;
    var d = t.value.replace(/\D/g, ""), k = +m[1];   // dán / tự điền cả mã → rải ra các ô
    if (d.length > 1) { for (var i = 0; i < d.length && k + i < 6; i++) lgQ("#glC" + (k + i)).value = d.charAt(i); k = Math.min(5, k + d.length - 1); }
    else t.value = d;
    if (d && k < 5) lgQ("#glC" + (k + 1)).focus();
    if (/^\d{6}$/.test(lgCode()) && !LG.busy) lgSubmit();
  }
  function lgClick(e) {
    var b = e.target.closest && e.target.closest("[data-gl]"); if (!b) return;
    var a = b.getAttribute("data-gl"); e.preventDefault();
    if (a === "x") { closeLogin(); return; }
    if (LG.busy) return;
    if (a === "eye") { var inp = b.parentNode.querySelector("input"), sh = inp.type === "password"; inp.type = sh ? "text" : "password"; b.innerHTML = sh ? EYE2 : EYE; b.setAttribute("aria-label", sh ? "Ẩn mật khẩu" : "Hiện mật khẩu"); inp.focus(); return; }
    if (a === "in" || a === "up" || a === "forgot") { if (a === "in") LG.pend = null; lgDraw(a); }
  }
  async function lgDone(email) {
    LG.busy = false; closeLogin(true);
    toast("✓ Đã đăng nhập · " + email + " — đang đồng bộ tiến độ…");
    try { await firstSync(); } catch (er) { setErr(er); say("❌ " + vnErr(er), "err"); }
  }
  async function lgSubmit(e) {
    if (e) e.preventDefault(); if (LG.busy) return;
    var m = LG.mode, bad = function (id, t) { var el = lgQ(id); if (el) { el.classList.add("bad"); el.focus(); } lgMsg(t, "err"); };
    if (m === "in" || m === "up" || m === "forgot") {
      var em = (lgQ("#glEmail").value || "").trim(); LG.em = em;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return bad("#glEmail", "Nhập email hợp lệ (ví dụ ban@gmail.com).");
      if (m === "forgot") {
        lgBusy(true, "Đang gửi…"); lgMsg("");
        try { await STORE.auth.sendReset(em); lgBusy(false); lgQ(".gl-go").textContent = "Gửi lại link"; lgMsg("📧 Nếu " + em + " có tài khoản, " + SN() + " đã gửi link đặt lại mật khẩu (xem cả mục Spam). Đặt xong quay lại đăng nhập bằng mật khẩu mới.", "ok"); }
        catch (er) { lgBusy(false); lgMsg("❌ " + vnErr(er), "err"); }
        return;
      }
      var pw = lgQ("#glPw").value || "";
      if (!pw) return bad("#glPw", "Nhập mật khẩu.");
      if (m === "up") { if (pw.length < 6) return bad("#glPw", "Mật khẩu cần ít nhất 6 ký tự."); if (pw !== lgQ("#glPw2").value) return bad("#glPw2", "Hai lần nhập mật khẩu không giống nhau."); }
      lgBusy(true, m === "up" ? "Đang tạo tài khoản…" : "Đang đăng nhập…"); lgMsg("");
      try { var r = await STORE.auth.signIn(em, pw, m === "up"); if (r && r.mfa) { LG.busy = false; LG.pend = r.mfa; lgDraw("code"); return; } await lgDone(em); }
      catch (er) { lgBusy(false); lgMsg("❌ " + vnErr(er), "err"); var pe = lgQ("#glPw"); if (pe && /mật khẩu/i.test(vnErr(er))) { pe.select(); pe.focus(); } }
      return;
    }
    if (m === "reset") {
      var np = (lgQ("#glPw") || {}).value || "", rc = ((lgQ("#glRcode") || {}).value || "").replace(/\D/g, "");
      if (np.length < 6) return bad("#glPw", "Mật khẩu cần ít nhất 6 ký tự.");
      if (np !== lgQ("#glPw2").value) return bad("#glPw2", "Hai lần nhập mật khẩu không giống nhau.");
      if (LG.rec && LG.rec.factor && rc.length < 6) return bad("#glRcode", "Nhập mã 6 số trong app xác thực.");
      lgBusy(true, "Đang lưu…"); lgMsg("");
      try { var re = LG.rec.email; await STORE.auth.recoverDone(LG.rec, np, rc); LG.rec = null; toast("✓ Đã đặt mật khẩu mới"); await lgDone(re); }
      catch (er) { lgBusy(false); lgMsg("❌ " + vnErr(er), "err"); if (/hết hạn|đã được dùng|Phiên/.test(vnErr(er))) { LG.rec = null; } }
      return;
    }
    if (m === "code") {
      var cd = lgCode(); if (!/^\d{6}$/.test(cd)) return bad("#glC" + Math.min(5, cd.length), "Nhập đủ 6 số.");
      lgBusy(true, "Đang kiểm tra…"); lgMsg("");
      try { await STORE.auth.mfaDone(LG.pend, cd); await lgDone(LG.pend ? LG.pend.email : ""); }
      catch (er) {
        lgBusy(false);
        if (/INVALID_MFA_PENDING|SESSION_EXPIRED/.test(er.message)) { LG.pend = null; lgDraw("in"); lgMsg("❌ " + vnErr(er), "err"); return; }
        for (var i = 0; i < 6; i++) { var c = lgQ("#glC" + i); c.value = ""; c.classList.add("bad"); }
        lgQ("#glC0").focus(); lgMsg("❌ " + vnErr(er), "err");
      }
    }
  }
  async function firstSync() { say("⏳ Đã đăng nhập — đang đồng bộ lần đầu (đẩy / gộp toàn bộ tiến độ)…"); var r = await syncNow("login"); if (r && !r.pulled.length) { say("✓ Đồng bộ xong: đã lưu " + r.pushed + " mục lên mây.", "ok"); setST(pending() ? "pending" : "saved"); } start2(); }
  var started2 = false; function start2() { if (started2) return; started2 = true; linkFlow().then(start, start); }
  /* 📧 Link trong thư Supabase (giai đoạn 3): xác nhận email / đặt lại mật khẩu quay về trang tổng với
     #access_token=…&refresh_token=…&expires_in=…&type=signup|recovery|magiclink, hoặc #error=…&error_code=otp_expired…
     → xoá đoạn # khỏi thanh địa chỉ, rồi: signup → đăng nhập luôn + đồng bộ; recovery → hộp “Đặt mật khẩu mới”; tài khoản có 2 bước → hỏi mã. */
  function authHash() {
    var h = location.hash || ""; if (!/(^#|&)(access_token|error_code|error)=/.test(h)) return null;
    var q = {}; h.slice(1).split("&").forEach(function (x) { var i = x.indexOf("="); if (i > 0) try { q[decodeURIComponent(x.slice(0, i))] = decodeURIComponent(x.slice(i + 1).replace(/\+/g, " ")); } catch (e) {} });
    if (!q.access_token && !q.error && !q.error_code) return null;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    return q;
  }
  async function linkFlow() {
    var q = authHash();
    if (!q) return;
    if (q.error || q.error_code) {
      toast("📧 " + vnErr(E(String(q.error_code || q.error) + ": " + (q.error_description || ""), 400, String(q.error_code || q.error))));
      if (cfg() && !auth()) setTimeout(function () { openLogin("in"); }, 500);
      return;
    }
    try {
      var r = await STORE.auth.fromLink(q);
      if (r.recovery) { LG.em = r.recovery.email; openLogin("reset"); LG.rec = r.recovery; lgDraw("reset"); return; }
      if (r.mfa) { LG.em = r.mfa.email; openLogin("code"); LG.pend = r.mfa; lgDraw("code"); return; }
      toast("✓ Đã xác nhận email · đã đăng nhập " + r.ok + " — đang đồng bộ…"); await firstSync();
    } catch (er) { toast("❌ " + vnErr(er)); }
  }

  var API_OBJ = window.GTHCloud = { cfg: cfg, auth: auth, store: function () { return STORE.name; }, rt: function () { return { up: RT.up, n: RT.n, dev: "gth/" + RTDEV }; }, docs: DOCS, inbox: INBOX, resync: resync, backup: backup, restore: restoreBackup, sync: syncNow, push: quickPush, save: saveNow, pending: pending, QR: QR, login: openLogin, state: function () { return ST.s; }, vnErr: vnErr, merge: merge, hash: hash, draw: draw, guard: guardSet, guardOk: guardOk, guardClear: guardClear, guardUsed: guardUsed, tooFew: tooFew };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start2); else start2();
})();
