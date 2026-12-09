/* ☁️ Đồng bộ đám mây Góc tự học — gọi REST bằng fetch, không thư viện. Nơi lưu nằm sau lớp STORE (09/12/2026):
   hiện là Firebase (Authentication email / mật khẩu + Cloud Firestore); đang chuyển sang Supabase (mục “🗄️ Chuyển sang Supabase” trong CLAUDE.md).
   _src/finalize.py chèn file này vào MỌI trang (khối CLOUD START … CLOUD END trước </body>, SAU script của trang),
   thay __PREFIXES__ bằng danh sách prefix trong _src/hub/hub_shell.html và __CFG__ bằng _src/cloud_config.json (nếu có, không thì null).

   Dữ liệu (Firebase): users/{uid}/kv/{id}      = một khoá localStorage có prefix trong PREFIXES hoặc EXTRA (aikey: = API key AI)
                              fields: v (chuỗi, ≤ 300.000 ký tự / doc; dài hơn thì thêm doc {id}@1, {id}@2…), h (băm cả giá trị), n (số phần)
                            users/{uid}/<coll>/{id} = dữ liệu IndexedDB của từng trang (trang tự đồng bộ qua GTH_CLOUD_HOOKS + GTHCloud.docs), field s = giờ máy chủ
   id = khoá với mọi ký tự ngoài [A-Za-z0-9_.-] đổi thành ~xxxx (hex) — tránh ":" (Firestore REST hiểu là tên phương thức).
   localStorage riêng của module (KHÔNG đồng bộ): cloud:cfg {apiKey, projectId}, cloud:auth {uid, email, tok, ref, exp}, cloud:meta {khoá: {h, u, n}}, cloud:last, cloud:err.
   Quy tắc: lúc mở trang + khi quay lại tab sau ≥ 2 phút + bấm “Đồng bộ ngay” → đồng bộ đủ (so băm 3 phía: máy này / mây / lần đồng bộ trước);
   mỗi 30 giây + khi rời tab → chỉ đẩy khoá đã đổi, kèm điều kiện phiên bản (mây đổi giữa chừng thì bị từ chối → đọc lại khoá đó + gộp).
   Có dữ liệu mới kéo về khi trang đang mở → tải lại trang (để trang không ghi đè bằng dữ liệu cũ trong bộ nhớ).
   API cho trang (window.GTHCloud): auth(), cfg(), store() → tên nơi lưu, docs.{pull, push, count}, inbox.{list, del}, sync, push, save, pending, state, vnErr… */
(function () {
  "use strict";
  if (window.GTHCloud) return;
  var PREFIXES = __PREFIXES__, DEFCFG = __CFG__, SBDEF = __SBCFG__;   // SBDEF: _src/supabase_config.json {url, key}
  var EXTRA = ["aikey:"];   // đồng bộ thêm (không có trong Xuất tiến độ): API key AI + model (03/12/2026, người dùng yêu cầu — máy mới đăng nhập là có key)
  var LS = {
    g: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    s: function (k, v) { try { if (v === null || v === undefined) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  };
  function J(k, d) { try { var v = LS.g(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } }
  var NOSYNC = ["aikey:usage"];   // 09/12/2026: bộ đếm lượt gọi AI đổi sau MỖI lần gọi → đồng bộ nó gây xung đột liên tục khi chạy lô (mỗi xung đột đọc lại toàn bộ) → mỗi máy tự đếm riêng
  function own(k) { return !!k && k.indexOf("cloud:") !== 0 && NOSYNC.indexOf(k) < 0 && PREFIXES.concat(EXTRA).some(function (p) { return k.indexOf(p) === 0; }); }
  function hash(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36) + "." + s.length; }
  function did(k) { return String(k).replace(/[^A-Za-z0-9_.-]/g, function (c) { return "~" + ("000" + c.charCodeAt(0).toString(16)).slice(-4); }); }
  function undid(s) { return String(s).replace(/~([0-9a-f]{4})/g, function (_, h) { return String.fromCharCode(parseInt(h, 16)); }); }
  function fbcfg() { var c = J("cloud:cfg", null) || DEFCFG; return c && c.apiKey && c.projectId ? c : null; }   // cấu hình Firebase (dùng cả khi đang ở Supabase — công cụ chép dữ liệu)
  function provider() {   // nơi lưu của máy này (cloud:provider, không đồng bộ). 09/12/2026 (giai đoạn 6): máy MỚI mặc định Supabase; máy đang đăng nhập Firebase từ trước giữ Firebase tới khi tự đổi
    var v = LS.g("cloud:provider"); if (v === "supabase" || v === "firebase") return v;
    if (!(J("cloud:sbcfg", null) || SBDEF)) return "firebase";
    if (LS.g("cloud:auth")) { LS.s("cloud:provider", "firebase"); return "firebase"; }
    return "supabase";
  }
  function cfg() {   // cấu hình của nơi lưu đang dùng; Supabase: {url, key} (+ projectId = mã project để hiện trên giao diện)
    if (provider() === "supabase") {
      var s = J("cloud:sbcfg", null) || SBDEF; if (!s || !s.url || !s.key) return null;
      var u = String(s.url).replace(/\/+$/, ""); return { url: u, key: s.key, projectId: (/^https?:\/\/([^.\/]+)\./.exec(u) || [])[1] || u, apiKey: s.key };
    }
    return fbcfg();
  }
  function auth() {   // phiên của nơi lưu ĐANG DÙNG; phiên ghi p = nơi lưu khác (tab khác vừa đổi nơi lưu, tab này chưa tải lại) → coi như chưa đăng nhập
    var a = J("cloud:auth", null); if (a && a.p && typeof STORE !== "undefined" && STORE && a.p !== STORE.name) return null; return a;
  }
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
    if (m === "NET") return "Không kết nối được tới máy chủ lưu trữ (mất mạng, hoặc trình duyệt chặn khi mở trang bằng file — thử mở bản GitHub Pages).";
    /* Supabase (09/12/2026): GoTrue trả error_code (invalid_credentials…), PostgREST trả code (42501, PGRST…) */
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
    if (/EMAIL_NOT_FOUND|INVALID_PASSWORD|INVALID_LOGIN_CREDENTIALS/.test(m)) return "Sai email hoặc mật khẩu.";
    if (/INVALID_CODE|INVALID_VERIFICATION_CODE|INVALID_TOTP|MISSING_CODE/.test(m)) return "Mã 6 số không đúng (hoặc đã hết 30 giây) — nhập mã đang hiện trong app xác thực.";
    if (/INVALID_MFA_PENDING_CREDENTIAL|SESSION_EXPIRED|INVALID_SESSION_INFO|MISSING_SESSION_INFO/.test(m)) return "Phiên nhập mã đã hết hạn — làm lại từ đầu.";
    if (/UNVERIFIED_EMAIL/.test(m)) return "Cần xác minh email trước khi bật xác thực 2 bước.";
    if (/CREDENTIAL_TOO_OLD|REQUIRES_RECENT_LOGIN/.test(m)) return "Cần nhập lại mật khẩu để làm việc này.";
    if (/TOTP|MFA|MULTI_FACTOR|SECOND_FACTOR/i.test(m) && /NOT_ALLOWED|NOT_ENABLED|NOT_FOUND|DISABLED|UNSUPPORTED/i.test(m + c)) return "Project Firebase chưa bật xác thực 2 bước bằng app — làm 2 bước trong mục “Cách bật trên Firebase” bên dưới.";
    if (/RESET_PASSWORD_EXCEED_LIMIT|QUOTA_EXCEEDED/.test(m)) return "Gửi thư quá nhiều lần — đợi một lúc rồi thử lại.";
    if (/EMAIL_EXISTS/.test(m)) return "Email này đã có tài khoản — bấm Đăng nhập.";
    if (/WEAK_PASSWORD/.test(m)) return "Mật khẩu quá ngắn (ít nhất 6 ký tự).";
    if (/INVALID_EMAIL/.test(m)) return "Email không hợp lệ.";
    if (/OPERATION_NOT_ALLOWED|CONFIGURATION_NOT_FOUND/.test(m)) return "Project chưa bật đăng nhập Email/Password (Firebase → Authentication → Sign-in method).";
    if (/TOO_MANY_ATTEMPTS/.test(m)) return "Thử sai quá nhiều lần — đợi vài phút.";
    if (/API key not valid|API_KEY_INVALID/.test(m)) return "apiKey không đúng — kiểm tra lại cấu hình.";
    if (/TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|USER_DISABLED/.test(m)) return "Phiên đăng nhập hết hạn — đăng nhập lại.";
    if (/PERMISSION_DENIED/.test(c) || e.status === 403) return "Firestore từ chối (chưa dán Rules đúng, hoặc chưa tạo database).";
    if (e.status === 404 && /database|does not exist|NOT_FOUND/i.test(m + c)) return "Chưa tạo Firestore Database trong project (Build → Firestore Database → Create database).";
    if (e.status === 429 && STORE.name !== "firebase") return "Gửi quá nhiều yêu cầu một lúc — đợi một lát, trang sẽ tự gửi lại.";
    if (/RESOURCE_EXHAUSTED/.test(c) || e.status === 429) return "Hết hạn mức miễn phí trong ngày của Firestore (đặt lại khoảng 14–15 giờ chiều giờ Việt Nam) — dữ liệu vẫn trên máy, tới lúc đó sẽ tự gửi tiếp.";
    if (/payload size|too large|exceeds the (maximum|limit)/i.test(m)) return "Gói dữ liệu gửi lên quá lớn — sẽ thử lại theo gói nhỏ hơn.";
    if (e.status >= 500) return "Máy chủ " + SN() + " đang lỗi (HTTP " + e.status + ") — sẽ tự thử lại.";
    return m;
  }

  /* ======================================================================
     🗄️ LỚP STORE (09/12/2026 — giai đoạn 1 của đợt chuyển sang Supabase, xem mục “🗄️ Chuyển sang Supabase” trong CLAUDE.md)
     MỌI lệnh gọi mạng tới nơi lưu đi qua STORE; phần còn lại của file (đồng bộ, gộp, nhãn ☁️, hộp đăng nhập) không biết đang dùng Firebase hay Supabase.
     Thêm nơi lưu mới (Supabase, Cloudflare D1…) = viết thêm một object cùng giao diện rồi gán vào STORE.
       STORE.name                                   "firebase" | "supabase" | …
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
       STORE.stamp (TUỲ CHỌN, chỉ nơi lưu tính tiền theo lượt đọc) read() → u | "" · write(cond) → u mới; cond sai → lỗi "CONFLICT"
     ====================================================================== */
  function conflict() { return E("CONFLICT", 409, "CONFLICT"); }
  function setAuth(uid, email, j) {   // lưu phiên đăng nhập (j: idToken, refreshToken, expiresIn?) — dùng chung cho mọi nơi lưu
    var a = { uid: uid, email: email, tok: j.idToken, ref: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 - 120000, p: STORE ? STORE.name : provider() };
    var old = auth(); if (!old || old.uid !== a.uid) { LS.s("cloud:meta", null); clearPull(); }
    LS.s("cloud:auth", JSON.stringify(a)); LS.s("cloud:err", null);
    return a;
  }
  function clearPull() { try { Object.keys(localStorage).forEach(function (k) { if (/^cloud:(pull|xinit)/.test(k)) localStorage.removeItem(k); }); } catch (e) {} }
  function signOut() { LS.s("cloud:auth", null); LS.s("cloud:meta", null); LS.s("cloud:last", null); LS.s("cloud:err", null); LS.s("cloud:sec", null); clearPull(); }
  function sessionExpired(a) {   // nơi lưu thu hồi phiên (đổi mật khẩu, bật / tắt 2 bước, tài khoản bị khoá…) → đăng xuất máy này, mời đăng nhập lại; dữ liệu trên máy giữ nguyên
    LG.em = (a && a.email) || LG.em; signOut(); setST(""); toast("☁️ Phiên đăng nhập đã hết — đăng nhập lại để tiếp tục lưu lên mây"); setTimeout(function () { openLogin("in"); }, 400);
    return E("Phiên đăng nhập đã hết — đăng nhập lại", 401, "NOAUTH");
  }

  /* ---------------------------------------------------------------- Firebase (Identity Toolkit + Cloud Firestore REST) */
  var FIREBASE = (function () {
    var API = "https://firestore.googleapis.com/v1/", CH = 300000, BATCH = 400;
    /* ----- đăng nhập ----- */
    function idt(path, body, v2) {   // Identity Toolkit REST (v1 / v2)
      var c = fbcfg(); if (!c) throw E("Chưa có cấu hình Firebase");
      return req("https://identitytoolkit.googleapis.com/" + (v2 ? "v2/" : "v1/") + path + "?key=" + encodeURIComponent(c.apiKey), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    }
    /* Đăng nhập. Tài khoản đã bật xác thực 2 bước: Firebase KHÔNG trả token mà trả mfaPendingCredential → trả { mfa } để hỏi mã 6 số (mfaDone). */
    async function signIn(email, pw, create) {
      var j = await idt("accounts:" + (create ? "signUp" : "signInWithPassword"), { email: email, password: pw, returnSecureToken: true });
      if (j.mfaPendingCredential) {
        var f = (j.mfaInfo || []).filter(function (x) { return x.totpInfo; })[0] || (j.mfaInfo || [])[0];
        if (!f || !f.totpInfo) throw E("Tài khoản dùng loại xác thực 2 bước mà trang chưa hỗ trợ (chỉ hỗ trợ app xác thực).");
        return { mfa: { cred: j.mfaPendingCredential, id: f.mfaEnrollmentId, uid: j.localId, email: j.email || email } };
      }
      return setAuth(j.localId, j.email, j);
    }
    async function mfaDone(p, code) {   // bước 2 của đăng nhập: mã 6 số từ app
      var j = await idt("accounts/mfaSignIn:finalize", { mfaPendingCredential: p.cred, mfaEnrollmentId: p.id, totpVerificationInfo: { verificationCode: String(code).replace(/\D/g, "") } }, true);
      return setAuth(p.uid, p.email, j);
    }
    /* Xác thực lại (đổi mật khẩu, bật / tắt 2 bước cần phiên vừa đăng nhập): mật khẩu + mã (nếu đã bật 2 bước). */
    async function reauth(pw, code) {
      var a = auth(); if (!a) throw E("Chưa đăng nhập", 401, "NOAUTH");
      var r = await signIn(a.email, pw, false);
      if (r.mfa) { if (!code) throw E("MISSING_CODE"); r = await mfaDone(r.mfa, code); }
      return r;
    }
    async function lookup() {   // { ev: email đã xác minh?, mfa: [{id, name, at}] } — lưu cloud:sec (riêng máy này)
      var j = await idt("accounts:lookup", { idToken: await token() }), u = (j.users || [])[0] || {};
      var s = { ev: !!u.emailVerified, mfa: (u.mfaInfo || []).map(function (x) { return { id: x.mfaEnrollmentId, name: x.displayName || "", at: x.enrolledAt || "", totp: !!x.totpInfo }; }), t: Date.now() };
      LS.s("cloud:sec", JSON.stringify(s)); return s;
    }
    function sendVerify() { return token().then(function (t) { return idt("accounts:sendOobCode", { requestType: "VERIFY_EMAIL", idToken: t }); }); }
    function sendReset(email) { return idt("accounts:sendOobCode", { requestType: "PASSWORD_RESET", email: email }); }
    async function changePw(oldPw, code, newPw) {
      var a = await reauth(oldPw, code);
      var j = await idt("accounts:update", { idToken: a.tok, password: newPw, returnSecureToken: true });
      return setAuth(a.uid, a.email, j);
    }
    async function enrollStart(pw) {   // → { key, uri, sess, len }
      var a = await reauth(pw);
      var j = await idt("accounts/mfaEnrollment:start", { idToken: a.tok, totpEnrollmentInfo: {} }, true), t = j.totpSessionInfo || {};
      if (!t.sharedSecretKey) throw E("TOTP_NOT_ENABLED");
      var iss = "Góc tự học", lab = encodeURIComponent(iss) + ":" + encodeURIComponent(a.email);
      return { key: t.sharedSecretKey, sess: t.sessionInfo, len: t.verificationCodeLength || 6,
        uri: "otpauth://totp/" + lab + "?secret=" + t.sharedSecretKey + "&issuer=" + encodeURIComponent(iss) + "&algorithm=" + (t.hashingAlgorithm || "SHA1") + "&digits=" + (t.verificationCodeLength || 6) + "&period=" + (t.periodSec || 30) };
    }
    async function enrollDone(sess, code) {
      var a = auth(), j = await idt("accounts/mfaEnrollment:finalize", { idToken: await token(), displayName: "App xác thực", totpVerificationInfo: { sessionInfo: sess, verificationCode: String(code).replace(/\D/g, "") } }, true);
      setAuth(a.uid, a.email, j); return lookup();
    }
    async function unenroll(pw, code) {
      var a = await reauth(pw, code), s = await lookup(), out = a;
      for (var i = 0; i < s.mfa.length; i++) { var j = await idt("accounts/mfaEnrollment:withdraw", { idToken: out.tok, mfaEnrollmentId: s.mfa[i].id }, true); out = setAuth(a.uid, a.email, j); }
      return lookup();
    }
    var SESS = null;   // phiên Firebase TẠM (công cụ “Chép dữ liệu từ Firebase” khi máy đang dùng Supabase) — chỉ trong bộ nhớ, không đè cloud:auth
    function fa() { return SESS || auth(); }
    async function withSession(s, fn) { var old = SESS; SESS = s; try { return await fn(); } finally { SESS = old; } }
    async function tempSignIn(email, pw, code) {   // đăng nhập Firebase chỉ để đọc dữ liệu cũ: KHÔNG lưu phiên (setAuth)
      var j = await idt("accounts:signInWithPassword", { email: email, password: pw, returnSecureToken: true });
      if (j.mfaPendingCredential) {
        var f = (j.mfaInfo || []).filter(function (x) { return x.totpInfo; })[0]; if (!f) throw E("Tài khoản Firebase dùng loại 2 bước chưa hỗ trợ.");
        if (!/\d{6}/.test(String(code || ""))) throw E("MISSING_CODE");
        j = await idt("accounts/mfaSignIn:finalize", { mfaPendingCredential: j.mfaPendingCredential, mfaEnrollmentId: f.mfaEnrollmentId, totpVerificationInfo: { verificationCode: String(code).replace(/\D/g, "") } }, true);
      }
      return { uid: j.localId, email: j.email || email, tok: j.idToken, ref: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 - 120000 };
    }
    async function token() {
      var a = fa(); if (!a) throw E("Chưa đăng nhập", 401, "NOAUTH");
      if (Date.now() < a.exp) return a.tok;
      var j;
      try {
        j = await req("https://securetoken.googleapis.com/v1/token?key=" + encodeURIComponent(fbcfg().apiKey),
          { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(a.ref) });
      } catch (e) {   // phiên bị Firebase thu hồi → đăng xuất máy này (sessionExpired)
        if (!SESS && e.code !== "NET" && (/TOKEN_EXPIRED|INVALID_REFRESH_TOKEN|USER_NOT_FOUND|USER_DISABLED|INVALID_GRANT|PROJECT_NUMBER_MISMATCH/.test(String(e.code) + " " + e.message) || e.status === 400 || e.status === 401 || e.status === 403)) throw sessionExpired(a);
        throw e;
      }
      a.tok = j.id_token; a.ref = j.refresh_token || a.ref; a.exp = Date.now() + (+j.expires_in || 3600) * 1000 - 120000;
      if (!SESS) LS.s("cloud:auth", JSON.stringify(a)); return a.tok;
    }

    /* ----- Firestore REST ----- */
    function base() { return "projects/" + fbcfg().projectId + "/databases/(default)/documents"; }
    function uroot() { return base() + "/users/" + fa().uid; }
    async function fs(path, opt, again) {   // token bị từ chối (401) → làm mới token một lần rồi gọi lại
      var t = await token(); opt = opt || {};
      try { return await req(API + path, Object.assign({}, opt, { headers: { "Authorization": "Bearer " + t, "Content-Type": "application/json" } })); }
      catch (e) { var a = fa(); if (e.status === 401 && !again && a) { a.exp = 0; if (!SESS) LS.s("cloud:auth", JSON.stringify(a)); return fs(path, opt, true); } throw e; }
    }
    function F(o) {   // object JS → fields Firestore (chuỗi, số nguyên, boolean)
      var f = {}; Object.keys(o).forEach(function (k) { var v = o[k]; if (v === undefined) return; f[k] = typeof v === "boolean" ? { booleanValue: v } : typeof v === "number" ? { integerValue: String(Math.round(v)) } : { stringValue: String(v) }; }); return f;
    }
    function unF(f) { var o = {}; Object.keys(f || {}).forEach(function (k) { var v = f[k]; o[k] = "stringValue" in v ? v.stringValue : "integerValue" in v ? +v.integerValue : "booleanValue" in v ? v.booleanValue : "timestampValue" in v ? v.timestampValue : null; }); return o; }
    function isPre(e) { return e.status === 400 || e.status === 409 || /FAILED_PRECONDITION|ABORTED/.test(String(e.code)); }   // commit bị từ chối vì điều kiện (giữ nguyên cách nhận biết cũ)
    async function commit(writes) {   // trả writeResults theo đúng thứ tự; lỗi giữa chừng: e.wrote = số write đã lên
      var out = [];
      try { for (var i = 0; i < writes.length; i += BATCH) { var j = await fs(base() + ":commit", { method: "POST", body: JSON.stringify({ writes: writes.slice(i, i + BATCH) }) }); out = out.concat(j.writeResults || []); } }
      catch (e) { e.wrote = out.length; throw e; }
      return out;
    }

    /* ----- kv: users/{uid}/kv/{id} (+ {id}@1, @2… khi dài), fields v, h, n, t; u = updateTime ----- */
    function kvName(k) { return uroot() + "/kv/" + did(k); }
    async function kvList() {
      var remote = {}, tok = "";
      do {
        var j = await fs(uroot() + "/kv?pageSize=300&mask.fieldPaths=h&mask.fieldPaths=n" + (tok ? "&pageToken=" + encodeURIComponent(tok) : ""));
        (j.documents || []).forEach(function (d) { var id = d.name.split("/").pop(); if (id.indexOf("@") >= 0) return; var f = unF(d.fields); remote[undid(id)] = { h: f.h, n: f.n || 1, u: d.updateTime }; });
        tok = j.nextPageToken;
      } while (tok);
      return remote;
    }
    async function kvHead(keys) {   // 1 lượt đọc / khoá
      var remote = {};
      for (var i = 0; i < keys.length; i++) {
        try { var d = await fs(kvName(keys[i]) + "?mask.fieldPaths=h&mask.fieldPaths=n"), f = unF(d.fields || {}); remote[keys[i]] = { h: f.h, n: f.n || 1, u: d.updateTime }; }
        catch (e) { if (e.status !== 404) throw e; }
      }
      return remote;
    }
    async function kvGet(k, r) {
      var name = kvName(k), n = (r && r.n) || 1, d = await fs(name), v = unF(d.fields).v || "";
      for (var i = 1; i < n; i++) { var p = await fs(name + "@" + i); v += unF(p.fields).v || ""; }
      return v;
    }
    function kvWrites(k, v, pre, oldN) {
      var name = kvName(k), parts = [];
      for (var i = 0; i < v.length; i += CH) parts.push(v.slice(i, i + CH));
      if (!parts.length) parts = [""];
      var w = [{ update: { name: name, fields: F({ v: parts[0], h: hash(v), n: parts.length, t: Date.now() }) }, currentDocument: pre ? { updateTime: pre } : { exists: false } }];
      for (var p = 1; p < parts.length; p++) w.push({ update: { name: name + "@" + p, fields: F({ v: parts[p] }) } });
      for (var q = parts.length; q < (oldN || 1); q++) w.push({ delete: name + "@" + q });
      return w;
    }
    async function kvPut(items, onDone) {   // mỗi khoá = một nhóm write (doc chính + các phần), không tách nhóm ra hai commit
      var groups = items.map(function (it) { return { k: it.k, h: it.h, n: Math.max(1, Math.ceil(it.v.length / CH)), w: kvWrites(it.k, it.v, it.pre, it.oldN) }; });
      var wrote = 0;
      for (var i = 0; i < groups.length;) {
        var batch = [], gs = [];
        while (i < groups.length && (!batch.length || batch.length + groups[i].w.length <= BATCH)) { gs.push(groups[i]); batch = batch.concat(groups[i].w); i++; }
        var res;
        try { res = (await fs(base() + ":commit", { method: "POST", body: JSON.stringify({ writes: batch }) })).writeResults || []; }
        catch (e) { var ce = isPre(e) ? conflict() : e; ce.wrote = wrote; ce.cause = e; throw ce; }
        var at = 0; gs.forEach(function (g) { var wr = res[at]; at += g.w.length; if (wr) { onDone(g.k, { h: g.h, u: wr.updateTime, n: g.n }); wrote++; } });
      }
      return wrote;
    }
    async function kvDel(items) {
      var dw = [];
      items.forEach(function (it) { var name = kvName(it.k); dw.push({ delete: name, currentDocument: { updateTime: it.u } }); for (var p = 1; p < (it.n || 1); p++) dw.push({ delete: name + "@" + p }); });
      if (dw.length) await commit(dw);
      return items.length;
    }

    /* ----- docs: users/{uid}/<coll>/{id}, fields v, del, s = giờ máy chủ ----- */
    /* Kéo doc mới của coll theo thứ tự (s = giờ máy chủ, tên doc). Mốc = {s, n} của doc cuối đã kéo (lưu lại để lần sau kéo tiếp).
       LƯU Ý: mọi doc trong CÙNG một commit có CÙNG s → phải phân trang bằng con trỏ (s, tên doc), không được dùng “s > mốc”
       (lỗi cũ 02/12/2026: commit 400 từ, trang 300 → bỏ sót 100 từ / commit). */
    async function docsPull(coll, mark, onPage) {   // onPage(docs, mốc) (09/12/2026): xử lý + lưu mốc SAU MỖI TRANG → bị ngắt giữa chừng thì lần sau kéo tiếp, không đọc lại từ đầu
      var all = [], cur = mark && mark.s ? mark : null;
      for (var page = 0; page < 100; page++) {
        var q = { from: [{ collectionId: coll }], orderBy: [{ field: { fieldPath: "s" }, direction: "ASCENDING" }, { field: { fieldPath: "__name__" }, direction: "ASCENDING" }], limit: 300 };
        if (cur) q.startAt = { values: [{ timestampValue: cur.s }, { referenceValue: cur.n }], before: false };
        var j = await fs(uroot() + ":runQuery", { method: "POST", body: JSON.stringify({ structuredQuery: q }) });
        var docs = (j || []).filter(function (x) { return x.document; }).map(function (x) { var d = unF(x.document.fields); d.id = undid(x.document.name.split("/").pop()); d._n = x.document.name; return d; });
        if (docs.length) cur = { s: docs[docs.length - 1].s, n: docs[docs.length - 1]._n };
        if (onPage) { if (docs.length) await onPage(docs, cur); } else all = all.concat(docs);
        if (docs.length < 300) break;
      }
      return { docs: all, mark: cur };
    }
    async function docsPush(coll, items) {
      var writes = items.map(function (it) {
        return { update: { name: uroot() + "/" + coll + "/" + did(it.id), fields: F(it.v != null ? { v: it.v } : { del: true }) }, updateTransforms: [{ fieldPath: "s", setToServerValue: "REQUEST_TIME" }] };
      });
      return (await commit(writes)).length;
    }
    async function docsCount(coll, onlyDel) {   // đếm doc trên mây (1 lượt đọc / 1000 doc)
      var q = { from: [{ collectionId: coll }] };
      if (onlyDel) q.where = { fieldFilter: { field: { fieldPath: "del" }, op: "EQUAL", value: { booleanValue: true } } };
      var j = await fs(uroot() + ":runAggregationQuery", { method: "POST", body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: q, aggregations: [{ alias: "n", count: {} }] } }) });
      var r = (j || []).find(function (x) { return x.result; }); return r ? +((r.result.aggregateFields || {}).n || {}).integerValue || 0 : 0;
    }

    /* ----- hộp thư: users/{uid}/inbox/{id} (extension ghi) ----- */
    async function inboxList() {
      var j; try { j = await fs(uroot() + "/inbox?pageSize=200"); } catch (e) { if (e.status === 404) return []; throw e; }
      var g = function (f, k) { return f && f[k] ? (f[k].stringValue !== undefined ? f[k].stringValue : f[k].integerValue !== undefined ? f[k].integerValue : "") : ""; };
      return ((j && j.documents) || []).map(function (d) {
        var f = d.fields;
        return { id: d.name.split("/").pop(), w: String(g(f, "w")).trim(), act: g(f, "act") || "add", ctx: g(f, "ctx"), url: g(f, "url"), t: +g(f, "t") || Date.now(), ai: g(f, "ai"), sense: g(f, "sense") };
      });
    }
    async function inboxDel(ids) { return (await commit(ids.map(function (id) { return { delete: uroot() + "/inbox/" + id }; }))).length; }

    /* ----- 🔖 dấu thay đổi users/{uid}/meta/stamp (xem bump() bên dưới) ----- */
    async function stampRead() { try { var d = await fs(uroot() + "/meta/stamp"); return d.updateTime || ""; } catch (e) { if (e.status === 404) return ""; throw e; } }
    async function stampWrite(cond) {
      var w = { update: { name: uroot() + "/meta/stamp", fields: F({ d: devId(), t: Date.now() }) } };
      if (cond) w.currentDocument = { updateTime: cond };
      try { var j = await fs(base() + ":commit", { method: "POST", body: JSON.stringify({ writes: [w] }) }); return ((j.writeResults || [])[0] || {}).updateTime || ""; }
      catch (e) { if (cond && (e.status === 400 || e.status === 404 || e.status === 409 || /FAILED_PRECONDITION|NOT_FOUND/.test(String(e.code)))) throw conflict(); throw e; }
    }

    return {
      name: "firebase",
      auth: { signIn: signIn, mfaDone: mfaDone, lookup: lookup, sendVerify: sendVerify, sendReset: sendReset, changePw: changePw, enrollStart: enrollStart, enrollDone: enrollDone, unenroll: unenroll, token: token },
      kv: { list: kvList, head: kvHead, get: kvGet, put: kvPut, del: kvDel },
      docs: { pull: docsPull, push: docsPush, count: docsCount },
      inbox: { list: inboxList, del: inboxDel },
      stamp: { read: stampRead, write: stampWrite },
      temp: { signIn: tempSignIn, run: withSession }   // công cụ chép dữ liệu sang Supabase (giai đoạn 6)
    };
  })();

  /* ---------------------------------------------------------------- Supabase (GoTrue Auth + PostgREST, schema: _src/supabase/schema.sql)
     Giai đoạn 2 (09/12/2026): đăng nhập email / mật khẩu, kv, docs, hộp thư. Giai đoạn 3: xác thực 2 bước TOTP (factors), link trong thư (fromLink, recoverDone).
     Không có STORE.stamp: Supabase không tính tiền theo lượt đọc → mở trang luôn đồng bộ đầy đủ (liệt kê kv = 1 request).
     kv: u = rev (số, dạng chuỗi), ghi có điều kiện qua RPC kv_put. docs: kéo theo con trỏ (updated_at, id), mốc lùi 60 giây (README). */
  var SUPABASE = (function () {
    var PAGE = 300;
    function C() { var c = cfg(); if (!c) throw E("Chưa có cấu hình Supabase (_src/supabase_config.json)"); return c; }
    function ql(s) { return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"'; }   // giá trị trong in.(…) / or=(…) của PostgREST
    function enc(s) { return encodeURIComponent(s); }
    async function sreq(path, opt, raw) {   // gọi Supabase; lỗi → E(“mã: thông báo”, status, mã) — GoTrue trả {error_code, msg}, PostgREST trả {code, message}
      var c = C(), h = Object.assign({ apikey: c.key, "Content-Type": "application/json" }, (opt && opt.headers) || {}), r;
      try { r = await fetch(c.url + path, Object.assign({}, opt || {}, { headers: h })); } catch (e) { throw E("NET", 0, "NET"); }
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
    async function kvPut(items, onDone) {   // gói ≤ 200 mục / ~1,5 MB; mục xung đột không chặn các mục khác (khác Firebase) — xong cả gói mới báo CONFLICT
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
    async function kvDel(items) { await kvRpc(items.map(function (it) { return { k: it.k, del: true, rev: +it.u }; })); return items.length; }
    /* ----- docs ----- */
    async function docsPull(coll, mark, onPage) {
      var all = [], last = mark && mark.t ? mark : null, cur = last ? { t: new Date(Date.parse(last.t) - 60000).toISOString(), id: "" } : null;   // mốc lùi 60 giây (ghi đang chạy dở có thể hiện ra muộn)
      for (var page = 0; page < 1000; page++) {
        var q = "/rest/v1/docs?select=id,v,del,updated_at&coll=eq." + enc(coll) + "&order=updated_at.asc,id.asc&limit=" + PAGE;
        if (cur) q += "&or=" + enc("(updated_at.gt." + ql(cur.t) + ",and(updated_at.eq." + ql(cur.t) + ",id.gt." + ql(cur.id) + "))");
        var rows = await rest(q) || [], docs = rows.map(function (r) { return { id: r.id, v: r.v, del: !!r.del }; });
        if (rows.length) { cur = { t: rows[rows.length - 1].updated_at, id: rows[rows.length - 1].id }; last = cur; }
        if (onPage) { if (docs.length) await onPage(docs, last); } else all = all.concat(docs);
        if (rows.length < PAGE) break;
      }
      return { docs: all, mark: last };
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
    async function inboxPut(items) {   // chép hộp thư (công cụ chép từ Firebase)
      if (!items.length) return 0;
      var uid = auth().uid, rows = items.map(function (x) { return { user_id: uid, id: x.id, data: { w: x.w, act: x.act || "add", ctx: x.ctx || "", url: x.url || "", t: x.t || Date.now(), ai: x.ai || "", sense: x.sense || "" } }; });
      await rest("/rest/v1/inbox?on_conflict=user_id,id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify(rows) });
      return rows.length;
    }
    async function usage() {   // dung lượng: của người dùng này + cả database (gói Free tối đa 500 MB)
      var rows = await rest("/rest/v1/rpc/gth_usage", { method: "POST", body: "{}" }) || [], o = { mine: 0, db: 0, rows: 0 };
      rows.forEach(function (r) { o.mine += +r.my_bytes || 0; o.rows += +r.my_rows || 0; o.db = Math.max(o.db, +r.db_bytes || 0); }); return o;
    }
    return {
      name: "supabase",
      auth: { signIn: signIn, mfaDone: mfaDone, lookup: lookup, sendVerify: sendVerify, sendReset: sendReset, changePw: changePw, enrollStart: enrollStart, enrollDone: enrollDone, unenroll: unenroll, token: token, fromLink: fromLink, recoverDone: recoverDone },
      kv: { list: kvList, head: kvHead, get: kvGet, put: kvPut, del: kvDel },
      docs: { pull: docsPull, push: docsPush, count: docsCount },
      inbox: { list: inboxList, del: inboxDel, put: inboxPut },
      usage: usage
    };
  })();
  /* Chọn nơi lưu: cloud:provider = "supabase" | "firebase" (riêng máy này). Đổi bằng useStore().
     🔀 Mỗi nơi lưu một NGĂN riêng trên máy (09/12/2026 khuya — trước đây đổi nơi lưu là đăng xuất + quên mốc kéo → quay lại Firebase phải kéo lại
     TOÀN BỘ, đốt hết lượt đọc trong ngày): phiên đăng nhập, băm đã đồng bộ (cloud:meta), mốc kéo (cloud:pull2:*), trạng thái 2 bước, lỗi…
     của nơi đang dùng cất vào cloud:@<tên>; của nơi chuyển tới lấy ra → quay lại là dùng tiếp, không đăng nhập lại, chỉ gửi / kéo phần chênh.
     Hàng chờ ảnh / phần AI / Anh–Anh / Từ liên quan (cloud:*dirty) dùng chung; mục mới vào hàng chờ khi đang ở nơi này cũng được ghi vào
     hàng chờ trong ngăn của nơi kia (stashDirty) → nơi kia không thiếu gì. Đăng xuất chỉ đăng xuất nơi đang dùng. */
  var STORE = provider() === "supabase" ? SUPABASE : FIREBASE;
  function SN() { return STORE.name === "supabase" ? "Supabase" : "Firebase"; }
  var DIRTYK = ["cloud:xdirty", "cloud:idirty", "cloud:edirty", "cloud:rdirty"], SWAPPING = false;
  (function tagAuth() { var a = J("cloud:auth", null); if (a && !a.p) { a.p = STORE.name; LS.s("cloud:auth", JSON.stringify(a)); } })();   // phiên lưu trước bản này: thuộc nơi lưu đang dùng
  function slotKeys() { var r = ["cloud:auth", "cloud:meta", "cloud:sec", "cloud:last", "cloud:err"]; try { Object.keys(localStorage).forEach(function (k) { if (/^cloud:(pull|xinit)/.test(k)) r.push(k); }); } catch (e) {} return r; }
  function otherStore() { return STORE.name === "supabase" ? "firebase" : "supabase"; }
  function stashDirty(k, raw) {   // trang thêm mục vào hàng chờ → thêm luôn vào hàng chờ trong ngăn của nơi lưu kia (nếu máy này đã đăng nhập nơi đó)
    if (SWAPPING) return; var sk = "cloud:@" + otherStore(), s = J(sk, null); if (!s) return;
    var add; try { add = JSON.parse(raw); } catch (e) { return; } if (!Array.isArray(add) || !add.length) return;
    var d = s.dirty || (s.dirty = {}), cur = d[k] || [], had = new Set(cur), n = 0;
    add.forEach(function (x) { if (typeof x === "string" && !had.has(x)) { had.add(x); cur.push(x); n++; } });
    if (n) { d[k] = cur; LS.s(sk, JSON.stringify(s)); }
  }
  function useStore(name) {
    name = name === "supabase" ? "supabase" : "firebase";
    if (name === STORE.name) return false;
    SWAPPING = true;
    var box = {}; slotKeys().forEach(function (k) { var v = LS.g(k); if (v !== null) box[k] = v; LS.s(k, null); });
    if (box["cloud:auth"]) { var a = J("cloud:auth", null) || {}; try { a = JSON.parse(box["cloud:auth"]); } catch (e) {} a.p = STORE.name; box["cloud:auth"] = JSON.stringify(a); LS.s("cloud:@" + STORE.name, JSON.stringify(box)); }
    else LS.s("cloud:@" + STORE.name, null);   // chưa đăng nhập nơi này → không cần ngăn (lần sau đăng nhập sẽ đồng bộ đầy đủ)
    var t = J("cloud:@" + name, null);
    if (t) {
      var dd = t.dirty || {}; delete t.dirty;
      Object.keys(t).forEach(function (k) { LS.s(k, t[k]); });
      DIRTYK.forEach(function (k) { var add = dd[k]; if (!add || !add.length) return; var cur = J(k, []) || [], had = new Set(cur); add.forEach(function (x) { if (!had.has(x)) { had.add(x); cur.push(x); } }); LS.s(k, JSON.stringify(cur)); });
      LS.s("cloud:@" + name, null);
    }
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf("cloud:seen:") === 0) localStorage.removeItem(k); }); sessionStorage.removeItem("cloud:rl:" + location.pathname); } catch (e) {}
    LS.s("cloud:provider", name);
    setTimeout(function () { navAt = Date.now(); location.reload(); }, 50);
    return true;
  }
  addEventListener("storage", function (e) {   // tab khác vừa đổi nơi lưu → tab này tải lại theo nơi lưu mới (dữ liệu trên máy không mất)
    if (e.key === "cloud:provider" && e.newValue && e.newValue !== STORE.name) { navAt = Date.now(); location.reload(); }
  });

  /* ---------- 🔖 dấu thay đổi (09/12/2026, tiết kiệm lượt đọc) — chỉ khi nơi lưu có STORE.stamp ----------
     users/{uid}/meta/stamp: mỗi lần một máy GHI gì lên mây (mục tiến độ, Từ liên quan, Anh–Anh, ảnh…) thì ghi đè dấu này → updateTime đổi.
     Máy lưu "cloud:seen:<trang>" = {u: updateTime của dấu lúc TRANG ĐÓ đã đồng bộ ĐẦY ĐỦ, t} — riêng từng trang vì mỗi trang kéo phần riêng
     (Sổ từ vựng kéo thêm Từ liên quan, Anh–Anh, ảnh… qua GTH_CLOUD_HOOKS; trang tổng chỉ kéo mục tiến độ). Mở trang: chỉ đọc dấu (1 lượt); trùng "cloud:seen" → không máy nào
     ghi gì mới → bỏ qua phần liệt kê toàn bộ (~100–200 lượt đọc) và phần kéo dữ liệu Sổ; khác → đồng bộ đầy đủ như cũ.
     Tự ghi dấu kèm điều kiện updateTime = "cloud:seen": thành công = không máy nào khác ghi xen vào → cập nhật "cloud:seen"; thất bại → ghi dấu
     không điều kiện (để máy khác biết) và xoá "cloud:seen" → lần sau đồng bộ đầy đủ. Không bao giờ dời mốc kéo dữ liệu → tệ nhất là kéo chậm, không mất.
     Lưới an toàn: nút Đồng bộ ngay / Lấy lại toàn bộ luôn đồng bộ đầy đủ; "cloud:seen" quá 24 giờ cũng đồng bộ đầy đủ.
     Nơi lưu không có STORE.stamp (Supabase: đọc không tính tiền) → mở trang luôn đồng bộ đầy đủ, bump() không làm gì. */
  var CUR = null;   // đang đồng bộ đầy đủ: dấu đọc lúc bắt đầu (null = không trong lúc đồng bộ đầy đủ; "" = không chắc)
  function devId() { var d = LS.g("cloud:dev"); if (!d) { d = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); LS.s("cloud:dev", d); } return d; }
  function seenK() { return "cloud:seen:" + location.pathname.replace(/\/index\.html$/, "/"); }
  function seenGet() { var o = J(seenK(), null); return o && o.u ? o : null; }
  function seenAdvance(pre, u) {   // ghi dấu có điều kiện thành công: mọi trang đang “thấy” đúng dấu cũ thì cũng thấy dấu mới (thay đổi là của chính máy này, đã có sẵn trên máy)
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf("cloud:seen:") === 0) { var o = J(k, null); if (o && o.u === pre) LS.s(k, JSON.stringify({ u: u, t: o.t })); } } } catch (e) {}
  }
  async function bump() {
    if (!STORE.stamp) return true;
    var sg = seenGet(), seen = CUR !== null ? CUR : (sg ? sg.u : "");
    if (seen) {
      try { var u = await STORE.stamp.write(seen); seenAdvance(seen, u); if (CUR !== null) CUR = u; return true; }
      catch (e) { if (e.code !== "CONFLICT") throw e; }
    }
    await STORE.stamp.write("");
    if (CUR !== null) CUR = ""; else LS.s(seenK(), null);
    return false;
  }
  /* docs / hộp thư cho trang dùng (GTHCloud.docs, GTHCloud.inbox): gọi STORE rồi cập nhật dấu thay đổi */
  async function afterWrite(fn) { var n = 0; try { n = await fn(); return n; } catch (e) { n = e.wrote || 0; throw e; } finally { if (n) await bump(); } }
  var DOCS = {
    pull: function (coll, mark, onPage) { return STORE.docs.pull(coll, mark, onPage); },
    push: function (coll, items) { return items.length ? afterWrite(function () { return STORE.docs.push(coll, items); }) : Promise.resolve(0); },
    count: function (coll, onlyDel) { return STORE.docs.count(coll, onlyDel); }
  };
  var INBOX = {
    list: function () { return STORE.inbox.list(); },
    del: function (ids) { return ids.length ? afterWrite(function () { return STORE.inbox.del(ids); }) : Promise.resolve(0); }
  };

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

  /* ---------- đồng bộ localStorage (qua STORE.kv) ---------- */
  function localKeys() { var ks = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (own(k)) ks.push(k); } } catch (e) {} return ks; }
  async function pushKeys(keys, meta, remote) {   // điều kiện ghi: remote (vừa đọc từ mây) nếu có, không thì meta (lần đồng bộ trước)
    var items = [];
    keys.forEach(function (k) {
      var v = LS.g(k); if (v === null) return;
      var m = meta[k], r = remote ? remote[k] : null;
      var pre = remote ? (r ? r.u : null) : (m && m.u ? m.u : null);
      items.push({ k: k, v: v, h: hash(v), pre: pre, oldN: (r || m || {}).n });
    });
    if (!items.length) return 0;
    await afterWrite(function () { return STORE.kv.put(items, function (k, x) { meta[k] = x; }); });
    return items.length;
  }
  async function reconcile(list, meta, remote, first) {   // so từng khoá trên máy với bản trên mây → kéo về / cần đẩy / cần xoá (gộp khi cả hai cùng đổi)
    var pulled = [], push = [], dels = [];
    for (var ix = 0; ix < list.length; ix++) {
      var k = list[ix];
        var lv = LS.g(k), lh = lv === null ? null : hash(lv), m = meta[k], r = remote[k];
      if (r && lh === r.h) { meta[k] = { h: lh, u: r.u, n: r.n }; continue; }
      if (!r) { if (lv !== null) push.push(k); else delete meta[k]; continue; }
      if (lv === null) { if (m && m.h === r.h) dels.push(k); else { LS.s(k, await STORE.kv.get(k, r)); meta[k] = { h: r.h, u: r.u, n: r.n }; pulled.push(k); } continue; }
      var lc = !m || m.h !== lh, rc = !m || m.h !== r.h;
      if (!lc) { LS.s(k, await STORE.kv.get(k, r)); meta[k] = { h: r.h, u: r.u, n: r.n }; pulled.push(k); }
      else if (!rc) push.push(k);
      else {   // cả hai cùng đổi → gộp
        var rv = await STORE.kv.get(k, r), mv = merge(lv, rv, first || !m);
        if (mv !== lv) { LS.s(k, mv); pulled.push(k); }
        if (mv === rv) meta[k] = { h: r.h, u: r.u, n: r.n }; else push.push(k);
      }
    }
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
      var keys = {}; localKeys().concat(Object.keys(remote), Object.keys(meta)).forEach(function (k) { if (own(k)) keys[k] = 1; });
      var rc = await reconcile(Object.keys(keys), meta, remote, first), pulled = rc.pulled, push = rc.push, dels = rc.dels;
      var n = await pushKeys(push, meta, remote);
      if (dels.length) { var items = dels.map(function (k) { return { k: k, u: remote[k].u, n: remote[k].n }; }); dels.forEach(function (k) { delete meta[k]; }); try { await afterWrite(function () { return STORE.kv.del(items); }); } catch (e) {} }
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
  async function hooksRun(mode) {
    var hs = window.GTH_CLOUD_HOOKS || [], first = null;
    for (var i = 0; i < hs.length; i++) { try { await hs[i](API_OBJ, mode || "full"); } catch (e) { setErr(e); if (!first && e && e.code !== "NOAUTH") first = e; } }
    return first;
  }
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

  /* ⤵ Chép dữ liệu từ Firebase sang Supabase (giai đoạn 6, 09/12/2026). Chạy trên trang tổng khi máy đang dùng Supabase và đã đăng nhập.
     Đăng nhập Firebase TẠM (FIREBASE.temp — không đè phiên Supabase), rồi:
       1. tiến độ (kv): gộp từng khoá Firebase vào localStorage bằng merge() (giữ bản trên máy khi xung đột, thẻ SRS lấy thẻ ôn nhiều hơn…) → đồng bộ đầy đủ đẩy lên Supabase;
       2. dữ liệu Sổ (stvx / stvi / stvr / stve): mục Supabase CHƯA có thì chép sang; cả hai đều có thì lấy bản có “at” mới hơn; dấu xoá (del) không chép;
       3. hộp thư: chép các từ extension gửi vào Firebase mà Sổ chưa nhận.
     Không xoá gì trên Firebase. Tốn khoảng (số khoá × 2 + số mục Sổ) lượt đọc Firestore — một lần (hạn mức 50.000 / ngày). */
  async function migrateFromFirebase(email, pw, code, step) {
    if (STORE.name !== "supabase" || !auth()) throw E("Hãy đăng nhập Supabase trước.");
    if (!fbcfg()) throw E("Không có cấu hình Firebase để đọc.");
    step = step || function () {};
    var s = await FIREBASE.temp.signIn(email, pw, code), rep = { kv: 0, keys: 0, docs: {}, inbox: 0 };
    await FIREBASE.temp.run(s, async function () {
      step("Đang đọc tiến độ trên Firebase…");
      var remote = await FIREBASE.kv.list(), ks = Object.keys(remote).filter(own);
      for (var i = 0; i < ks.length; i++) {
        var k = ks[i], fv = await FIREBASE.kv.get(k, remote[k]), lv = LS.g(k), mv = lv === null ? fv : merge(lv, fv, false);
        rep.keys++; if (mv !== lv) { LS.s(k, mv); rep.kv++; }
        if (i % 20 === 19) step("Tiến độ: " + (i + 1) + " / " + ks.length + " khoá…");
      }
      var NAMES = { stvx: "phần AI", stvi: "ảnh của bạn", stvr: "Từ liên quan", stve: "định nghĩa Anh – Anh" };
      for (var c in NAMES) {
        step("Đang đọc " + NAMES[c] + " trên Firebase…");
        var fd = (await FIREBASE.docs.pull(c, null)).docs.filter(function (d) { return !d.del && d.v != null; });
        if (!fd.length) { rep.docs[c] = 0; continue; }
        step("So với Supabase: " + NAMES[c] + " (" + fd.length + " mục)…");
        var have = {}; (await STORE.docs.pull(c, null)).docs.forEach(function (d) { have[d.id] = d; });
        var at = function (v) { try { var o = JSON.parse(v); return o && typeof o.at === "number" ? o.at : 0; } catch (e) { return 0; } };
        var put = fd.filter(function (d) { var h = have[d.id]; return !h || h.del || (c !== "stvi" && at(d.v) > at(h.v)); });
        for (var a = 0; a < put.length;) {   // gói ≤ 100 mục / ~3 MB
          var part = [], bytes = 0;
          while (a < put.length && part.length < 100 && (!part.length || bytes + put[a].v.length < 3e6)) { bytes += put[a].v.length; part.push({ id: put[a].id, v: put[a].v }); a++; }
          await DOCS.push(c, part); step("Chép " + NAMES[c] + ": " + a + " / " + put.length + "…");
        }
        rep.docs[c] = put.length;
      }
      step("Đang đọc hộp thư trên Firebase…");
      var ib = await FIREBASE.inbox.list(); rep.inbox = await STORE.inbox.put(ib);
    });
    step("Đang đồng bộ tiến độ lên Supabase…");
    await syncNow("migrate");
    LS.s("cloud:migrated", JSON.stringify({ t: Date.now(), from: s.email, kv: rep.kv, keys: rep.keys, docs: rep.docs, inbox: rep.inbox }));
    return rep;
  }
  async function resync() {   // lấy lại toàn bộ từ Firebase: quên mốc đã đồng bộ → so lại mọi khoá (gộp, ưu tiên bản trên mây) + kéo lại toàn bộ dữ liệu của trang
    if (pending()) { try { await quickPush(); } catch (e) {} }
    LS.s("cloud:meta", null); clearPull();
    try { sessionStorage.removeItem("cloud:rl:" + location.pathname); } catch (e) {}
    return syncNow("resync");
  }
  async function syncNow(why) {
    if (!cfg() || !auth()) return null;
    try {
      var hasMeta = Object.keys(J("cloud:meta", {})).length > 0, sg = seenGet(), seen = sg && sg.u, seenAt = sg ? +sg.t || 0 : 0;
      var auto = why === "load" || why === "visible";   // mở trang / quay lại tab: thử kiểm tra nhanh bằng dấu thay đổi; bấm tay, đăng nhập, xung đột… luôn đầy đủ
      var s0 = hasMeta && STORE.stamp ? await STORE.stamp.read() : "";
      if (auto && hasMeta && seen && s0 && s0 === seen && Date.now() - seenAt < 86400000) {
        if (pending()) await quickPush();   // không máy nào ghi gì mới → chỉ gửi phần của máy này, không liệt kê / kéo về
        var hq = await hooks("quick"); draw(); if (hq) throw hq;
        var l = J("cloud:last", {}); l.t = Date.now(); l.why = why + " · dấu không đổi"; LS.s("cloud:last", JSON.stringify(l));
        okSync(); return { pulled: [], pushed: 0, quick: true };
      }
      CUR = s0;
      var r = await fullSync(why); if (afterPull(r)) return r;
      try { sessionStorage.removeItem("cloud:rl:" + location.pathname); } catch (e) {}
      var he = await hooks(); draw(); if (he) throw he;
      LS.s(seenK(), CUR ? JSON.stringify({ u: CUR, t: Date.now() }) : null);   // trang này đã đồng bộ đầy đủ tới dấu này
      okSync(); return r;
    }
    catch (e) { setErr(e); throw e; }
    finally { CUR = null; }
  }
  /* ---------- trạng thái lưu (nhãn ☁️ góc dưới trái) ---------- */
  var ST = { s: "", t: 0, m: "" }, pTimer = null;
  /* thử lại khi lỗi (09/12/2026): giãn dần 30 giây → 1 → 2 → 5 → 10 phút; hết hạn mức Firestore thì 30 phút — trước đây thử lại mỗi 5 giây,
     cộng với việc đẩy lại cả hàng chờ, có thể đốt hết hạn mức ghi trong vài phút */
  var FAILS = 0, HOLD = 0, STUCK = 0, LASTN = -1, LASTE = null;
  function okSync() { FAILS = 0; HOLD = 0; LASTE = null; }
  function kick() { if (Date.now() >= HOLD) saveNow(); }   // các lần tự lưu “nền” (mỗi 30 giây, rời tab, có mạng lại) tôn trọng thời gian chờ sau lỗi
  function failSync(e) {
    FAILS++; LASTE = e; var q = e && (/RESOURCE_EXHAUSTED/.test(String(e.code)) || e.status === 429);
    var d = q ? 30 * 60000 : [30, 60, 120, 300, 600][Math.min(FAILS - 1, 4)] * 1000;
    HOLD = Date.now() + d; clearTimeout(pTimer); pTimer = setTimeout(saveNow, d);
  }
  function dirtyIDB() { var n = 0; ["cloud:xdirty", "cloud:idirty", "cloud:edirty", "cloud:rdirty"].forEach(function (k) { n += (J(k, []) || []).length; }); return n; }
  function pending() {   // số mục chưa lên mây
    if (!auth()) return 0;
    var meta = J("cloud:meta", {}); if (!Object.keys(meta).length) return 1;
    return localKeys().filter(function (k) { var m = meta[k]; return !m || m.h !== hash(LS.g(k)); }).length + dirtyIDB();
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
      if (dirtyIDB()) { var he = await hooks("quick"); if (he) throw he; }
      okSync(); var n = pending(); setST(n ? "pending" : "saved");
      // còn mục chưa lên dù không lỗi: thử lại sau 5 giây, nhưng nếu số mục không giảm thì giãn dần (tối đa 10 phút) — không lặp mãi mỗi 5 giây
      if (n) { STUCK = n >= LASTN && LASTN >= 0 ? STUCK + 1 : 0; LASTN = n; pTimer = setTimeout(saveNow, Math.min(600000, 5000 * Math.pow(2, STUCK))); } else { STUCK = 0; LASTN = -1; }
    } catch (e) { setErr(e); setST(e.status === 0 || e.code === "NET" ? "offline" : "error", vnErr(e)); failSync(e); }
  }
  (function hookStorage() {   // bắt mọi lần trang ghi localStorage của các khoá cần đồng bộ
    try {
      var P = Storage.prototype, set = P.setItem, rm = P.removeItem;
      P.setItem = function (k, v) { set.apply(this, arguments); try { if (this !== localStorage) return; var dk = DIRTYK.indexOf(k) >= 0; if (dk) stashDirty(k, v); if (own(k) || dk) changed(); } catch (e) {} };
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
  function hubHref() { var h = document.getElementById("hubBack"); return h ? h.getAttribute("href") + "#cloud" : "#cloud"; }
  function hubAbs() { try { var h = document.getElementById("hubBack"); return new URL(h ? h.getAttribute("href") : location.pathname, location.href).href.replace(/#.*$/, ""); } catch (e) { return location.href.replace(/#.*$/, ""); } }   // link trong thư Supabase (xác nhận, đặt lại mật khẩu) quay về trang tổng
  function hm(t) { var d = new Date(t); return d.getHours() + ":" + ("0" + d.getMinutes()).slice(-2); }
  function lastT() { var L = J("cloud:last", null); return ST.t || (L && L.t) || 0; }
  function bState() {   // trạng thái hiện tại → { cls, ic, tx (nhãn), h (tiêu đề bảng), sub (giải thích), n (chờ gửi) }
    var a = auth(), s = ST.s, n = a ? pending() : 0, t = lastT();
    if (!a) return { cls: "off", ic: "–", tx: "Chưa đăng nhập · chỉ lưu trên máy", h: "Chỉ lưu trên máy này", sub: "Chưa đăng nhập ☁️ nên tiến độ chỉ nằm trong trình duyệt này. Đăng nhập để có bản trên mây và dùng chung giữa máy tính và điện thoại.", n: 0 };
    if (s === "saving") return { cls: "busy", ic: '<i class="sp"></i>', tx: "Đang lưu…", h: "Đang lưu lên mây…", sub: "Đang gửi các thay đổi lên " + SN() + ".", n: n };
    if (s === "offline") return { cls: "warn", ic: "📴", tx: "Offline" + (n ? " · " + n + " chưa lưu" : ""), h: "Đang offline", sub: "Không có mạng. Mọi thứ vẫn lưu trên máy này — có mạng lại sẽ tự gửi lên mây.", n: n };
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
    POP.innerHTML = '<div class="cp-h"><span>' + (b.cls === "ok" ? "✅" : b.cls === "bad" ? "⚠️" : b.cls === "off" ? "💻" : b.cls === "busy" ? "⏳" : b.ic === "📴" ? "📴" : "🟠") + "</span>" + esc(b.h) + '<button class="cp-x" data-cp="x" aria-label="Đóng">×</button></div>' +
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
        syncNow("manual").then(function () { var n = pending(); setST(n ? "pending" : "saved"); if (n) changed(); }).catch(function (er) { setST(er.code === "NET" ? "offline" : "error", vnErr(er)); failSync(er); });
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

  function loadBar(on) {   // vạch mảnh trên cùng trang khi đang lấy dữ liệu mới nhất từ Firebase lúc mở trang
    var el = document.getElementById("cloudLoad");
    if (!on) { if (el) el.remove(); return; }
    if (el || !document.body) return;
    el = document.createElement("div"); el.id = "cloudLoad"; el.title = "Đang lấy dữ liệu mới nhất từ " + SN() + "…";
    el.style.cssText = "position:fixed;left:0;top:0;height:3px;width:100%;z-index:10001;background:linear-gradient(90deg,transparent,#0f766e,transparent);background-size:40% 100%;background-repeat:no-repeat;animation:cloudLd 1.1s linear infinite";
    var st = document.createElement("style"); st.textContent = "@keyframes cloudLd{from{background-position:-40% 0}to{background-position:140% 0}}"; el.appendChild(st);
    document.body.appendChild(el); setTimeout(function () { loadBar(false); }, 15000);
  }
  var hiddenAt = 0;
  function start() {
    draw(); badge();
    if (!cfg() || !auth()) return;
    loadBar(true);
    setTimeout(function () { setST("saving"); syncNow("load").finally(function () { loadBar(false); }).then(function () { var n = pending(); setST(n ? "pending" : "saved"); if (n) changed(); }).catch(function (e) { setST(e.code === "NET" ? "offline" : "error", vnErr(e)); failSync(e); }); }, 600);
    setInterval(function () { if (!document.hidden && pending()) kick(); }, 30000);
    document.addEventListener("visibilitychange", function () {
      if (!auth()) return;
      if (document.hidden) { hiddenAt = Date.now(); if (pending()) kick(); }
      else if (hiddenAt && Date.now() - hiddenAt > 120000 && Date.now() >= HOLD) syncNow("visible").then(function () { setST(pending() ? "pending" : "saved"); }).catch(function (e) { setST(e.code === "NET" ? "offline" : "error", vnErr(e)); failSync(e); });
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
  var RULES = "rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    match /users/{uid}/{document=**} {\n      allow read, write: if request.auth != null && request.auth.uid == uid;\n    }\n  }\n}";
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ago(t) { var s = Math.round((Date.now() - t) / 1000); return s < 60 ? "vừa xong" : s < 3600 ? Math.round(s / 60) + " phút trước" : s < 86400 ? Math.round(s / 3600) + " giờ trước" : new Date(t).toLocaleString("vi-VN"); }
  var UI = { msg: "", cls: "", edit: false, pend: null, step: "", en: null, secOpen: false };   // pend = đăng nhập chờ mã 6 số; step = màn hình trong 🔐 Bảo mật; en = khoá đang bật (chỉ trong bộ nhớ)
  var KEEP = ["clMgEm", "clMgPw", "clMgCode", "clCfg", "clRePw", "clCode2", "clOldPw", "clNewPw", "clNewPw2", "clPwCode", "clOffPw", "clOffCode"];
  function v(id) { var el = document.getElementById(id); return el ? (el.value || "") : ""; }
  function codeIn(id, ph) { return '<input id="' + id + '" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="' + (ph || "Mã 6 số") + '" class="cl-code">'; }
  function cmdOn(pid) { return 'curl -X PATCH "https://identitytoolkit.googleapis.com/admin/v2/projects/' + pid + '/config?updateMask=mfa" \\\n  -H "Authorization: Bearer $(gcloud auth print-access-token)" -H "Content-Type: application/json" -H "X-Goog-User-Project: ' + pid + '" \\\n  -d \'{"mfa":{"providerConfigs":[{"state":"ENABLED","totpProviderConfig":{"adjacentIntervals":5}}]}}\''; }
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
      (STORE.name !== "firebase" ? "" : '<details class="cl-more"><summary>Cách bật trên Firebase (làm một lần, trước khi bấm “Bật xác thực 2 bước”)</summary><ol class="cl-steps">' +
      '<li><a href="https://console.firebase.google.com/project/' + encodeURIComponent(c.projectId) + '/authentication/settings" target="_blank" rel="noopener">Firebase Console → Authentication → Settings</a> → nâng cấp lên <b>Firebase Authentication with Identity Platform</b> (miễn phí tới 50.000 người dùng hoạt động / tháng — đọc kỹ màn hình trước khi bấm).</li>' +
      '<li>Mở <a href="https://shell.cloud.google.com/" target="_blank" rel="noopener">Google Cloud Shell</a> bằng tài khoản Google chủ project, dán lệnh dưới đây → Enter (hỏi <i>Authorize</i> thì bấm Authorize). Kết quả có chữ <code>totpProviderConfig</code> là xong:<pre class="cl-pre">' + esc(cmdOn(c.projectId)) + '</pre><button class="btn ghost" data-cl="copycmd">📋 Chép lệnh</button></li></ol></details>') +
      '<details class="cl-more"><summary>Mất app xác thực / quên mật khẩu thì sao?</summary><ul class="cl-steps"><li><b>Quên mật khẩu:</b> đăng xuất → ô đăng nhập có “Quên mật khẩu?” → ' + SN() + ' gửi link đặt lại vào email (xem cả Spam)' + (STORE.name === "supabase" ? ' — bấm link là mở trang tổng để đặt mật khẩu mới' : '') + '. Đặt lại mật khẩu vẫn phải nhập mã 6 số nếu đã bật 2 bước.</li><li><b>Mất điện thoại:</b> thêm <b>khoá thiết lập</b> đã lưu vào app xác thực ở máy mới là có lại mã.</li><li><b>Mất cả khoá:</b> bạn là chủ project nên gỡ được 2 bước ' + (STORE.name === "supabase" ? 'trong Supabase Dashboard → SQL Editor (lệnh ghi trong CLAUDE.md của thư mục goc_tu_hoc)' : 'bằng lệnh trong Cloud Shell (ghi trong CLAUDE.md của thư mục goc_tu_hoc)') + ', rồi đăng nhập lại bằng mật khẩu.</li></ul></details>';
    return '<details class="cl-sec" id="clSec"' + (UI.secOpen || (UI.step && UI.step !== "mig") ? " open" : "") + '><summary>🔐 Bảo mật tài khoản' + (s ? (on ? ' · <span class="cl-ok">2 bước: đang bật</span>' : ' · 2 bước: chưa bật') : "") + '</summary><div class="cl-secb">' + b + '</div></details>';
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
    if (STORE.name === "supabase" && !c) {
      h = '<p class="msg err">Thiếu cấu hình Supabase — cần <code>_src/supabase_config.json</code> (URL + publishable key) rồi dựng lại trang (<code>python _src/finalize.py</code>).</p>';
    } else if (!c || UI.edit) {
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
      h = clStatus(null, c, l) + '<p>Project ' + SN() + ': <b>' + esc(c.projectId) + '</b>' + (STORE.name === "firebase" ? ' · <a href="#" data-cl="edit">đổi cấu hình</a>' : "") + '</p>' +
        '<p>Chưa đăng nhập — tiến độ hiện <b>chỉ lưu trên trình duyệt này</b>. Đăng nhập (máy đầu tiên thì tạo tài khoản) để máy tính và điện thoại dùng chung một tiến độ.</p>' +
        '<div class="row"><button class="btn" data-cl="login">🔐 Đăng nhập</button><button class="btn ghost" data-cl="signup">✨ Tạo tài khoản</button></div>';
    } else {
      h = clStatus(a, c, l) +
        '<div class="row"><button class="btn" data-cl="sync">🔄 Đồng bộ ngay</button><button class="btn ghost" data-cl="resync" title="Máy này thiếu dữ liệu so với máy khác? Bấm để so lại và kéo lại toàn bộ từ ' + SN() + '">⤵ Lấy lại toàn bộ từ ' + SN() + '</button><button class="btn ghost" data-cl="out">Đăng xuất khỏi máy này</button></div>' +
        '<p class="cl-note">Tự lưu vài giây sau mỗi thay đổi. Nhãn ☁️ ở góc dưới trái mọi trang cho biết trạng thái: <b style="color:#16a34a">✓ xanh</b> đã lưu · <b style="color:#d97706">số cam</b> số thay đổi chưa lên mây · <b style="color:#d97706">📴</b> offline · <b style="color:#dc2626">! đỏ</b> lỗi — bấm vào nhãn để xem chi tiết. Còn thay đổi chưa lưu mà đóng trang thì trình duyệt sẽ hỏi lại. Mất mạng vẫn học được, có mạng lại tự lưu. Đăng xuất không xoá dữ liệu.</p>' + secHTML(a, c);
    }
    if (er && a) h += '<p class="msg err">⚠️ ' + esc(er.m) + '</p>';
    h += storeRow();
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
  document.addEventListener("toggle", function (e) {   // mở 🔐 Bảo mật → lấy trạng thái từ Firebase
    if (!e.target || e.target.id !== "clSec") return; UI.secOpen = e.target.open;
    if (e.target.open && auth()) { var s = J("cloud:sec", null); if (!s || Date.now() - s.t > 60000) STORE.auth.lookup().then(draw, function (er) { say("❌ " + vnErr(er), "err"); }); }
  }, true);
  function say(m, cls) { UI.msg = m; UI.cls = cls || ""; draw(); }
  function storeRow() {   // 🗄️ chọn nơi lưu (giai đoạn 2 đợt chuyển sang Supabase): chỉ hiện khi trang có cấu hình Supabase
    var sb = STORE.name === "supabase"; if (!sb && !(J("cloud:sbcfg", null) || SBDEF)) return "";
    var a = auth(), more = "";
    if (sb && a) {
      if (!UI.use || Date.now() - UI.use.t > 300000) { UI.use = { t: Date.now() }; STORE.usage().then(function (u) { UI.use = { t: Date.now(), u: u }; draw(); }, function () {}); }
      var mb = function (b) { return (b / 1048576).toFixed(b < 10485760 ? 1 : 0).replace(".", ",") + " MB"; }, u = UI.use.u, mg = J("cloud:migrated", null);
      more = (u ? '<br>📦 Dung lượng database: <b>' + mb(u.db) + "</b> / 500 MB (dữ liệu của bạn " + mb(u.mine) + ", " + u.rows.toLocaleString("vi-VN") + " dòng)" : "") +
        (fbcfg() ? '<br>⤵ ' + (mg ? "Đã chép dữ liệu từ Firebase lúc " + new Date(mg.t).toLocaleString("vi-VN") + " · " : "") + '<a href="#" data-cl="step" data-s="mig">' + (mg ? "chép lại" : "Chép dữ liệu từ Firebase sang Supabase") + "</a>" : "");
    }
    if (UI.step === "mig" && sb && a) more += '<div class="cl-mig" style="margin-top:10px"><p><b>⤵ Chép dữ liệu từ Firebase</b> — đọc toàn bộ tiến độ, dữ liệu Sổ và hộp thư trên Firebase <b>một lần</b> rồi gộp vào Supabase (không xoá gì trên Firebase). Tốn khoảng 15–20 nghìn lượt đọc Firestore (hạn mức 50.000 / ngày — nếu hôm nay Firebase đã báo hết hạn mức thì đợi tới sau 14–15 giờ chiều).</p>' +
      '<div class="row"><input id="clMgEm" type="email" placeholder="Email tài khoản Firebase" autocomplete="username" value="' + esc(UI.mgEm || a.email) + '"><input id="clMgPw" type="password" placeholder="Mật khẩu Firebase" autocomplete="current-password"></div>' +
      '<div class="row">' + codeIn("clMgCode", "Mã 6 số (nếu Firebase đã bật 2 bước)") + '<button class="btn" data-cl="mig">⤵ Bắt đầu chép</button><button class="btn ghost" data-cl="secx">Huỷ</button></div></div>';
    return '<div class="cl-store" style="margin-top:14px;padding-top:10px;border-top:1px dashed rgba(128,128,128,.35);font-size:13.5px">🗄️ Nơi lưu: <b>' + (sb ? "Supabase" : "Firebase") + '</b>' + ' · ' +
      (sb ? '<a href="#" data-cl="store" data-s="firebase">quay về Firebase</a>' : '<a href="#" data-cl="store" data-s="supabase">dùng thử Supabase</a>') +
      more + '<br><small>Đổi nơi lưu không đăng xuất: mỗi nơi lưu giữ phiên đăng nhập và mốc đồng bộ riêng trên máy này — quay lại là dùng tiếp, chỉ gửi / kéo phần thay đổi. Lần đầu đăng nhập một nơi lưu thì lần đồng bộ đầu tự gửi dữ liệu trên máy lên (gộp nếu bên đó đã có).</small></div>';
  }
  document.addEventListener("click", async function (e) {
    var b = e.target.closest && e.target.closest("[data-cl]"); if (!b) return;
    var act = b.getAttribute("data-cl"); if (b.tagName === "A") e.preventDefault();
    if (act === "rules") { try { await navigator.clipboard.writeText(RULES); say("✓ Đã chép Rules", "ok"); } catch (er) { say("Không chép được — bôi đen đoạn Rules rồi Ctrl+C", "err"); } }
    if (act === "edit") { UI.edit = true; UI.msg = ""; draw(); }
    if (act === "store") { UI.msg = ""; useStore(b.getAttribute("data-s")); }
    if (act === "mig") {
      var me = v("clMgEm").trim(), mp = v("clMgPw"), mc = v("clMgCode").replace(/\D/g, ""); UI.mgEm = me;
      if (!me || !mp) { say("Nhập email và mật khẩu tài khoản Firebase.", "err"); return; }
      b.disabled = true;
      try {
        var rr = await migrateFromFirebase(me, mp, mc, function (m) { say("⏳ " + m); });
        UI.step = ""; UI.use = null;
        say("✅ Đã chép xong: gộp " + rr.kv + " / " + rr.keys + " khoá tiến độ · phần AI " + (rr.docs.stvx || 0) + " · ảnh " + (rr.docs.stvi || 0) + " · Từ liên quan " + (rr.docs.stvr || 0) + " · Anh – Anh " + (rr.docs.stve || 0) + " · hộp thư " + rr.inbox + " từ. Mở Sổ từ vựng để kéo phần mới về.", "ok");
      } catch (er) { b.disabled = false; say("❌ " + vnErr(er), "err"); }
    }
    if (act === "cancel") { UI.edit = false; draw(); }
    if (act === "cfg") {
      var t = (document.getElementById("clCfg") || {}).value || "", k = t.match(/apiKey["']?\s*[:=]\s*["']([^"']+)["']/), p = t.match(/projectId["']?\s*[:=]\s*["']([^"']+)["']/);
      if (!k || !p) { say("Chưa thấy apiKey và projectId trong đoạn đã dán.", "err"); return; }
      var old = cfg(); LS.s("cloud:cfg", JSON.stringify({ apiKey: k[1].trim(), projectId: p[1].trim() }));
      if (old && old.projectId !== p[1].trim()) signOut();
      UI.edit = false; say("✓ Đã lưu cấu hình. Giờ đăng nhập / tạo tài khoản.", "ok");
    }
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
    if (act === "copykey" || act === "copycmd") { var txt = act === "copykey" ? UI.en.key : cmdOn(cfg().projectId); try { await navigator.clipboard.writeText(txt); say(act === "copykey" ? "✓ Đã chép khoá thiết lập — dán vào trình quản lý mật khẩu." : "✓ Đã chép lệnh — dán vào Cloud Shell.", "ok"); } catch (er) { say("Không chép được — bôi đen rồi Ctrl+C.", "err"); } }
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
    if (!cfg()) { location.href = hubHref(); return; }   // chưa có cấu hình Firebase → thẻ ☁️ trang tổng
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
     → xoá đoạn # khỏi thanh địa chỉ, rồi: signup → đăng nhập luôn + đồng bộ; recovery → hộp “Đặt mật khẩu mới”; tài khoản có 2 bước → hỏi mã.
     Máy đang dùng Firebase mà bấm link Supabase → chuyển sang Supabase (giữ link trong sessionStorage qua lần tải lại). */
  function authHash() {
    var h = location.hash || ""; if (!/(^#|&)(access_token|error_code|error)=/.test(h)) return null;
    var q = {}; h.slice(1).split("&").forEach(function (x) { var i = x.indexOf("="); if (i > 0) try { q[decodeURIComponent(x.slice(0, i))] = decodeURIComponent(x.slice(i + 1).replace(/\+/g, " ")); } catch (e) {} });
    if (!q.access_token && !q.error && !q.error_code) return null;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    return q;
  }
  async function linkFlow() {
    var q = authHash();
    if (!q) { try { q = JSON.parse(sessionStorage.getItem("cloud:authlink") || "null"); sessionStorage.removeItem("cloud:authlink"); } catch (e) { q = null; } }
    if (!q) return;
    if (q.error || q.error_code) {
      toast("📧 " + vnErr(E(String(q.error_code || q.error) + ": " + (q.error_description || ""), 400, String(q.error_code || q.error))));
      if (cfg() && !auth()) setTimeout(function () { openLogin("in"); }, 500);
      return;
    }
    if (!STORE.auth.fromLink) {   // link của Supabase nhưng máy này đang dùng nơi lưu khác → chuyển sang Supabase rồi xử lý sau khi tải lại
      if (!(J("cloud:sbcfg", null) || SBDEF)) return;
      try { sessionStorage.setItem("cloud:authlink", JSON.stringify(q)); } catch (e) {}
      useStore("supabase"); return;
    }
    try {
      var r = await STORE.auth.fromLink(q);
      if (r.recovery) { LG.em = r.recovery.email; openLogin("reset"); LG.rec = r.recovery; lgDraw("reset"); return; }
      if (r.mfa) { LG.em = r.mfa.email; openLogin("code"); LG.pend = r.mfa; lgDraw("code"); return; }
      toast("✓ Đã xác nhận email · đã đăng nhập " + r.ok + " — đang đồng bộ…"); await firstSync();
    } catch (er) { toast("❌ " + vnErr(er)); }
  }

  var API_OBJ = window.GTHCloud = { cfg: cfg, auth: auth, store: function () { return STORE.name; }, useStore: useStore, docs: DOCS, inbox: INBOX, resync: resync, migrate: migrateFromFirebase, did: did, undid: undid, sync: syncNow, push: quickPush, save: saveNow, pending: pending, QR: QR, login: openLogin, state: function () { return ST.s; }, vnErr: vnErr, merge: merge, hash: hash, draw: draw };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start2); else start2();
})();
