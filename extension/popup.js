/* Popup (bấm icon 📒) — cũng mở dạng cửa sổ nhỏ (popup.html?win=1&q=…) khi trang không chạy được content script (PDF, chrome://…). */
var $ = function (s) { return document.querySelector(s); };
var P = new URLSearchParams(location.search); if (P.get("win")) document.body.classList.add("win");
function send(m) { return new Promise(function (r) { chrome.runtime.sendMessage(m, function (x) { r(x || { ok: false, err: "Không gọi được extension" }); }); }); }
var box = document.createElement("div"); box.className = "gth page"; $("#res").appendChild(box); $("#res").innerHTML = ""; var ctl = null;
function look(t) { t = (t || "").trim(); if (!t) return; $("#res").innerHTML = ""; $("#res").appendChild(box); if (!ctl) ctl = GTHCtl(box, { onClose: function () { $("#res").innerHTML = ""; } }); ctl.run(t, ""); }
$("#go").onclick = function () { look($("#q").value); };
$("#q").addEventListener("keydown", function (e) { if (e.key === "Enter") look($("#q").value); });
$("#nb").onclick = function (e) { e.preventDefault(); send({ type: "openNb", hash: "" }); };
function esc(t) { return GTHUI.esc(t); }
function drawAcc(i, msg, cls) {
  var a = $("#acc"), keepEm = $("#em") ? $("#em").value : "";   // vẽ lại không làm mất email đang gõ
  if (!i.fb) { a.innerHTML = '<h3>☁️ Tài khoản</h3><p class="mut">Bản extension này chưa có cấu hình Firebase — dùng API key nhập tay trong Cài đặt.</p>'; return; }
  if (i.email) {
    var ago = i.nbAt ? Math.round((Date.now() - i.nbAt) / 60000) : -1;
    a.innerHTML = '<h3>☁️ Đã đăng nhập</h3><div><b>' + esc(i.email) + "</b></div>" +
      '<div class="mut">' + (i.hasKey ? "🤖 AI: " + (i.provider === "gemini" ? "Gemini" : "DeepSeek") + " ✓ " + (i.keyFrom === "manual" ? "(key nhập tay)" : "(key lấy từ Sổ từ vựng)") : '<span class="bad">🤖 Chưa có API key AI — mở Sổ từ vựng → 🤖 Cài đặt AI để lưu key, rồi bấm Làm mới.</span>') + "</div>" +
      '<div class="mut">📚 ' + i.mine + " từ của tôi · đã gửi " + i.sent + " từ từ extension" + (ago >= 0 ? " · cập nhật " + (ago < 1 ? "vừa xong" : ago + " phút trước") : "") + "</div>" +
      '<div class="row"><button id="rf">↻ Làm mới</button><button id="out">Đăng xuất</button></div>' + (msg ? '<p class="' + (cls || "mut") + '">' + esc(msg) + "</p>" : "");
    $("#rf").onclick = async function () { this.disabled = true; var x = await send({ type: "refresh" }); drawAcc(x.ok ? x.r : i, x.ok ? "✓ Đã cập nhật" : x.err, x.ok ? "ok" : "bad"); };
    $("#out").onclick = async function () { var x = await send({ type: "signout" }); drawAcc(x.r); };
  } else {
    a.innerHTML = '<h3>☁️ Đăng nhập</h3><p class="mut" style="margin:0 0 6px">Dùng tài khoản ☁️ Firebase bạn đã tạo ở trang tổng Góc tự học — để thêm từ thẳng vào sổ và dùng API key đã lưu.</p>' +
      '<label>Email <input type="email" id="em" autocomplete="username"></label><label>Mật khẩu <input type="password" id="pw" autocomplete="current-password"></label>' +
      '<div class="row"><button class="p" id="in">Đăng nhập</button></div>' + (msg ? '<p class="' + (cls || "mut") + '">' + esc(msg) + "</p>" : "");
    var go = async function () { var b = $("#in"); b.disabled = true; b.textContent = "Đang đăng nhập…"; var x = await send({ type: "signin", email: $("#em").value.trim(), pw: $("#pw").value }); if (x.ok && x.r.mfa) drawMfa(i, x.r.mfa); else if (x.ok) drawAcc(x.r, "✓ Đã đăng nhập", "ok"); else { b.disabled = false; b.textContent = "Đăng nhập"; drawAcc(i, "❌ " + x.err, "bad"); } };
    if (keepEm) $("#em").value = keepEm;
    $("#in").onclick = go; $("#pw").addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
  }
}
// Bước 2 của đăng nhập (tài khoản đã bật xác thực 2 bước): mã 6 số từ app xác thực. Mã sai thì nhập lại, không phải gõ lại mật khẩu.
function drawMfa(i, p, msg) {
  var a = $("#acc");
  a.innerHTML = '<h3>🔐 Xác thực 2 bước</h3><p class="mut" style="margin:0 0 6px">Mở app xác thực (Google / Microsoft Authenticator…) và nhập mã 6 số của <b>Góc tự học</b> · ' + esc(p.email) + '</p>' +
    '<label>Mã 6 số <input type="text" id="mcode" class="k" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="123456"></label>' +
    '<div class="row"><button class="p" id="mok">Xác nhận</button><button id="mx">Huỷ</button></div>' + (msg ? '<p class="bad">' + esc(msg) + "</p>" : "");
  var c = $("#mcode"); c.focus();
  var ok = async function () { var b = $("#mok"); b.disabled = true; b.textContent = "Đang kiểm tra…"; var x = await send({ type: "mfa", p: p, code: c.value }); if (x.ok) drawAcc(x.r, "✓ Đã đăng nhập", "ok"); else if (/hết hạn/.test(x.err)) drawAcc(i, "❌ " + x.err, "bad"); else drawMfa(i, p, "❌ " + x.err); };
  $("#mok").onclick = ok; $("#mx").onclick = function () { drawAcc(i); };
  c.addEventListener("keydown", function (e) { if (e.key === "Enter") ok(); });
  c.addEventListener("input", function () { if (c.value.replace(/\D/g, "").length === 6) ok(); });
}
function drawOpt(i) {
  $("#oBtn").checked = i.opt.btn; $("#oDbl").checked = i.opt.dbl; $("#oPages").value = i.pages; $("#oPages").placeholder = i.pages;
  var save = function () { send({ type: "setopt", opt: { btn: $("#oBtn").checked, dbl: $("#oDbl").checked, pages: $("#oPages").value.trim() } }); };
  $("#oBtn").onchange = save; $("#oDbl").onchange = save; $("#oPages").onchange = save;
  $("#ksave").onclick = async function () { var x = await send({ type: "setkey", provider: $("#kp").value, key: $("#kk").value.trim() }); $("#kk").value = ""; drawAcc(x.r, "✓ Đã lưu key", "ok"); };
  $("#kdel").onclick = async function () { var x = await send({ type: "setkey", key: "" }); drawAcc(x.r, "Đã bỏ key nhập tay", "ok"); };
}
send({ type: "info" }).then(function (x) { if (x.ok) { drawAcc(x.r); drawOpt(x.r); } });
function drawCache() { send({ type: "cache" }).then(function (x) { if (x.ok) $("#cinfo").textContent = "Bộ nhớ tra từ: " + x.r.n + " mục (tra lại là hiện ngay, không tốn tiền AI)"; }); }
drawCache(); $("#cclr").onclick = async function () { await send({ type: "cache", clear: true }); drawCache(); };
if (P.get("q")) { $("#q").value = P.get("q"); look(P.get("q")); }
