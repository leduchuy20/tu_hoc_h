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
  var SNm = i.store === "supabase" ? "Supabase" : "Firebase";
  if (!i.fb) { a.innerHTML = '<h3>☁️ Tài khoản</h3><p class="mut">Bản extension này chưa có cấu hình ' + SNm + ' — dùng API key nhập tay trong Cài đặt.</p>' + storeRow(i); bindStore(i); return; }
  if (i.email) {
    var ago = i.nbAt ? Math.round((Date.now() - i.nbAt) / 60000) : -1;
    a.innerHTML = '<h3>☁️ Lưu trên mây</h3>' + stCard(i) +
      '<div class="kv"><span>Tài khoản</span><b>' + esc(i.email) + "</b>" +
      '<span>AI</span><span>' + (i.hasKey ? (i.provider === "gemini" ? "Gemini" : "DeepSeek") + " ✓ " + (i.keyFrom === "manual" ? "(key nhập tay)" : "(key lấy từ Sổ từ vựng)") : '<span class="bad">Chưa có API key — mở Sổ → 🤖 Cài đặt AI, rồi bấm Làm mới</span>') + "</span>" +
      "<span>Sổ</span><span>" + i.mine + " từ của tôi" + (ago >= 0 ? " · cập nhật " + (ago < 1 ? "vừa xong" : ago + " phút trước") : "") + "</span>" +
      "<span>Đã gửi</span><span>" + i.sent + " từ từ extension" + (i.last ? " · gần nhất " + when(i.last) : "") + "</span>" +
      '<span>Nơi lưu</span><span>' + SNm + "</span></div>" +
      '<div class="row">' + (i.q.length ? '<button class="p" id="qgo">📤 Gửi lại ngay</button>' : "") + '<button id="rf">↻ Làm mới</button><button id="out">Đăng xuất</button></div>' + (msg ? '<p class="' + (cls || "mut") + '">' + esc(msg) + "</p>" : "") + storeRow(i);
    bindStore(i);
    $("#rf").onclick = async function () { this.disabled = true; var x = await send({ type: "refresh" }); drawAcc(x.ok ? x.r : i, x.ok ? "✓ Đã cập nhật" : x.err, x.ok ? "ok" : "bad"); };
    $("#out").onclick = async function () { if (i.q.length && !confirm("Còn " + i.q.length + " từ chưa gửi vào sổ. Đăng xuất vẫn giữ chúng trên máy này — đăng nhập lại là gửi tiếp. Đăng xuất?")) return; var x = await send({ type: "signout" }); drawAcc(x.r); };
    if ($("#qgo")) $("#qgo").onclick = async function () { this.disabled = true; this.textContent = "Đang gửi…"; var x = await send({ type: "flush" }); var f = x.ok && x.r.flush; drawAcc(x.ok ? x.r : i, !x.ok ? x.err : f.left ? (f.sent ? "Đã gửi " + f.sent + " từ, còn " + f.left + " từ — " : "Chưa gửi được — ") + (f.err || SNm + " vẫn lỗi") : "✓ Đã gửi hết " + f.sent + " từ vào sổ", x.ok && !f.left ? "ok" : "bad"); };
  } else {
    a.innerHTML = '<h3>☁️ Đăng nhập</h3>' + stCard(i) + '<p class="mut" style="margin:0 0 6px">Dùng tài khoản ☁️ ' + SNm + ' bạn đã tạo ở trang tổng Góc tự học — để thêm từ thẳng vào sổ và dùng API key đã lưu.</p>' +
      '<label>Email <input type="email" id="em" autocomplete="username"></label><label>Mật khẩu <input type="password" id="pw" autocomplete="current-password"></label>' +
      '<div class="row"><button class="p" id="in">Đăng nhập</button></div>' + (msg ? '<p class="' + (cls || "mut") + '">' + esc(msg) + "</p>" : "") + storeRow(i);
    var go = async function () { var b = $("#in"); b.disabled = true; b.textContent = "Đang đăng nhập…"; var x = await send({ type: "signin", email: $("#em").value.trim(), pw: $("#pw").value }); if (x.ok && x.r.mfa) drawMfa(i, x.r.mfa); else if (x.ok) drawAcc(x.r, "✓ Đã đăng nhập", "ok"); else { b.disabled = false; b.textContent = "Đăng nhập"; drawAcc(i, "❌ " + x.err, "bad"); } };
    if (keepEm) $("#em").value = keepEm;
    $("#in").onclick = go; $("#pw").addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    bindStore(i);
  }
}
// 🗄️ Nơi lưu (09/12/2026, đợt chuyển sang Supabase): chọn GIỐNG nơi lưu của Sổ từ vựng (dòng “Nơi lưu” cuối thẻ ☁️ trang tổng). Từ 1.3.1 đổi được cả khi đang đăng nhập: mỗi nơi lưu giữ phiên riêng (lib.js setStore), quay lại không phải đăng nhập lại.
function storeRow(i) {
  if (!i.sbAvail) return "";
  var sb = i.store === "supabase";
  return '<p class="mut" id="storeRow" style="margin:10px 0 0">🗄️ Nơi lưu: <b>' + (sb ? "Supabase" : "Firebase") + '</b> · <a href="#" id="storeSw">' + (sb ? "dùng Firebase" : "dùng Supabase") + "</a> — chọn giống nơi lưu đang dùng ở trang tổng Góc tự học.</p>";
}
function bindStore(i) { var l = $("#storeSw"); if (l) l.onclick = async function (e) { e.preventDefault(); var x = await send({ type: "setstore", store: i.store === "supabase" ? "firebase" : "supabase" }); if (x.ok) drawAcc(x.r); }; }
function when(t) { var m = Math.round((Date.now() - t) / 60000); return m < 1 ? "vừa xong" : m < 60 ? m + " phút trước" : m < 1440 ? Math.round(m / 60) + " giờ trước" : new Date(t).toLocaleDateString("vi-VN"); }
function stCard(i) {   // thẻ trạng thái ☁️: xanh / cam (có từ đang chờ) / đỏ (lỗi không tự hết) / xám (chưa đăng nhập)
  var q = i.q || [], n = q.length, hard = q.some(function (x) { return /Rules|quyền/.test(x.err || ""); });
  var list = n ? '<ul class="ql">' + q.slice(-8).reverse().map(function (x) { return '<li><span class="w">' + esc(x.w) + "</span>" + (x.act === "sense" ? " (nghĩa mới)" : x.act === "due" ? " (ôn hôm nay)" : "") + '<span class="t">' + when(x.at) + "</span></li>"; }).join("") + (n > 8 ? '<li class="mut">… và ' + (n - 8) + " từ nữa</li>" : "") + "</ul>" : "";
  if (!i.email) return n ? '<div class="st warn"><span class="ic">' + n + '</span><div><b>' + n + " từ đang chờ gửi vào sổ</b><span class=\"mut\">Đăng nhập lại để gửi tiếp — từ vẫn được giữ trên máy này.</span>" + list + "</div></div>"
    : '<div class="st off"><span class="ic">–</span><div><b>Chưa đăng nhập</b><span class="mut">Tra từ vẫn dùng được (với key nhập tay); muốn ➕ thêm vào sổ thì đăng nhập.</span></div></div>';
  if (n) return '<div class="st ' + (hard ? "bad" : "warn") + '"><span class="ic">' + n + '</span><div><b>' + n + " từ đang chờ gửi vào sổ</b><span class=\"mut\">" + (hard ? (i.store === "supabase" ? "Supabase từ chối ghi — đăng nhập lại (có 2 bước thì nhập mã)." : "Firebase từ chối ghi — kiểm tra Rules của Firestore.") : (i.store === "supabase" ? "Supabase" : "Firebase") + " hoặc mạng đang lỗi — extension đã giữ lại và tự gửi lại mỗi phút.") + (q[q.length - 1].err ? " Lỗi gần nhất: " + esc(q[q.length - 1].err) : "") + "</span>" + list + "</div></div>";
  return '<div class="st ok"><span class="ic">✓</span><div><b>Đã kết nối — từ thêm sẽ vào sổ ngay</b><span class="mut">Không có từ nào đang chờ gửi.</span></div></div>';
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
