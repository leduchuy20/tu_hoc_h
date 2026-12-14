/* Bộ điều khiển một khung tra (dùng chung cho content.js và popup.js): gọi service worker, vẽ thẻ bằng GTHUI, xử lý nút. */
function GTHCtl(box, o) {
  var S = { text: "", ctx: "", r: null, st: {}, back: [] };
  function send(m) {
    return new Promise(function (res) {
      try { chrome.runtime.sendMessage(m, function (x) { res(x || { ok: false, err: (chrome.runtime.lastError && chrome.runtime.lastError.message) || "Không gọi được extension" }); }); }
      catch (e) { res({ ok: false, err: "Extension vừa được cập nhật — tải lại trang này (F5) rồi thử lại." }); }
    });
  }
  function sentenceWith(txt, w) {   // câu trong đoạn có chứa từ w (làm “câu gặp” khi tra một từ trong bản dịch)
    var ss = String(txt).split(/(?<=[.!?])\s+/), lw = w.toLowerCase().split(" ")[0].slice(0, 5);
    return (ss.find(function (s) { return s.toLowerCase().indexOf(lw) >= 0; }) || "").slice(0, 300);
  }
  function draw() {
    var d = box.querySelector("details.more"), open = d && d.open, sc = box.scrollTop;   // vẽ lại không đóng “Xem thêm”, không nhảy cuộn
    var tabs = [].map.call(box.querySelectorAll("input.rti:checked,input.wti:checked"), function (x) { return x.className.split(" ")[1]; });   // giữ tab đang xem
    box.innerHTML = S.r.mode === "w" ? GTHUI.word(S.r, S.st) : GTHUI.trans(S.r, S.st);
    if (open) { var d2 = box.querySelector("details.more"); if (d2) d2.open = true; } box.scrollTop = sc;
    tabs.forEach(function (c) { var x = box.querySelector("input." + c); if (x && !x.disabled) x.checked = true; });

    if (o.onDraw) o.onDraw();
  }
  function loadFull() {   // bản nhanh đã hiện → lấy phần đầy đủ (ví dụ, cụm từ, mẹo nhớ… và dữ liệu để thêm vào sổ)
    var r0 = S.r; if (!r0 || r0.mode !== "w" || r0.full) return Promise.resolve();
    return S.fullP = S.fullP || send({ type: "full", text: r0.text, ctx: r0.ctx, keep: !!r0.keep }).then(function (y) {
      if (S.r !== r0) return;
      if (y.ok) { r0.ai = y.r.ai; r0.add = y.r.add; r0.have = y.r.have || r0.have; r0.wfam = y.r.wfam || r0.wfam; r0.full = true; } else r0.full = "err";
      draw();
    });
  }
  async function run(text, ctx, mode, keep) {   // keep: “tra đúng chữ …” — không đưa về dạng gốc (goods ≠ good)
    S.text = text; S.ctx = ctx || ""; S.keep = !!keep; S.r = null; S.st = { sent: "", busy: false, msg: "", info: null };
    box.innerHTML = GTHUI.loading(text); if (o.onDraw) o.onDraw();
    var i = await send({ type: "info" }); S.st.info = i.ok ? i.r : null;
    var hv = await send({ type: "have", text: text });   // từ đã có trong sổ → hiện ngay nghĩa đã ghi trong lúc chờ AI
    if (hv.ok && hv.r && S.text === text && !S.r) { box.innerHTML = GTHUI.pre(text, hv.r); if (o.onDraw) o.onDraw(); }
    var x = await send({ type: "lookup", text: text, ctx: S.ctx, mode: mode || "", keep: !!keep });
    if (S.text !== text) return;   // đã tra từ khác trong lúc chờ
    if (!x.ok) { box.innerHTML = GTHUI.error(text, x.err, S.st.info); if (o.onDraw) o.onDraw(); return; }
    S.r = x.r; S.fullP = null; draw(); loadFull();
  }
  function nbHash(w, ctx) { return "#/add/" + encodeURIComponent(w) + (ctx ? "/ctx=" + encodeURIComponent(ctx) : ""); }
  box.addEventListener("click", async function (e) {
    // 10/12/2026 (người dùng báo trên gemini.google.com): bấm tab (nhãn <label for> của ô radio ẩn) làm trình duyệt FOCUS ô radio rồi cuộn mọi khung chứa
    // — kể cả trang có body overflow:hidden — để đưa ô đó vào tầm nhìn → cả trang bị đẩy lên, nửa dưới đen. Tự chọn tab, không để trình duyệt focus.
    var lb = e.target.closest("label.rtl"); if (lb) { e.preventDefault(); e.stopPropagation(); var ip = lb.htmlFor && box.querySelector("#" + CSS.escape(lb.htmlFor)); if (ip && !ip.disabled) ip.checked = true; return; }
    var b = e.target.closest("[data-act]"); if (!b) return; e.preventDefault(); e.stopPropagation();
    if (!e.isTrusted) return;   // trang web không giả cú bấm để tra / thêm từ thay bạn
    var a = b.getAttribute("data-act");
    if (a === "close") { if (o.onClose) o.onClose(); }
    else if (a === "say") GTHUI.speak(b.getAttribute("data-t"));
    else if (a === "srcmore") { var t = b.closest(".tsrc"); if (t) { var op = t.classList.toggle("open"); b.textContent = op ? "Thu gọn ▴" : "Xem hết ▾"; } }
    else if (a === "retry") run(S.text, S.ctx, "", S.keep);
    else if (a === "keepw") run(S.text, S.ctx, "w", true);   // 14/12/2026: AI đưa về dạng gốc sai (building → build) → tra đúng chữ bôi đen
    else if (a === "asT") run(S.text, S.ctx, "t");   // 🌐 Dịch cả câu
    else if (a === "asW") run(S.text, S.ctx, "w");   // 📖 Tra như cụm từ / thành ngữ
    else if (a === "look") run(b.getAttribute("data-w"), b.classList.contains("rw") ? "" : S.r && S.r.mode === "t" ? sentenceWith(S.r.text, b.getAttribute("data-w")) : S.ctx);   // từ trong 🔗 Từ liên quan: tra không kèm câu cũ
    else if (a === "qadd") {   // thêm một từ trong bản dịch mà không rời bản dịch
      var w = b.getAttribute("data-w"), ctx = sentenceWith(S.r.text, w), key = w.toLowerCase(), r0 = S.r;
      if (!(S.st.info && S.st.info.email)) { send({ type: "openNb", hash: nbHash(w, ctx) }); return; }
      S.st.q = S.st.q || {}; S.st.q[key] = "busy"; draw();
      var lk = await send({ type: "lookup", text: w, ctx: ctx }), res;
      if (lk.ok && !lk.r.have && !lk.r.full) {   // 14/12/2026: chờ phần đầy đủ như nút Thêm chính (trước đây gửi luôn bản tra nhanh nếu từ chưa từng tra đủ)
        var y = await send({ type: "full", text: lk.r.text, ctx: lk.r.ctx, keep: !!lk.r.keep });
        if (y.ok) { lk.r.ai = y.r.ai; lk.r.add = y.r.add; lk.r.have = y.r.have || lk.r.have; }   // lỗi → vẫn thêm bản tra nhanh (Sổ tự bổ sung sau)
      }
      if (lk.ok && lk.r.have) res = { ok: true };   // hoá ra đã có (dạng gốc) → không thêm trùng
      else if (lk.ok) res = await send({ type: "add", item: { act: "add", w: lk.r.add, ctx: ctx, url: o.url || "", title: o.title || "", ai: lk.r.ai } });
      else res = lk;
      if (S.r !== r0) return; S.st.q[key] = res.ok ? (res.r && res.r.queued ? "wait" : "ok") : (res.err === "NOKEY" ? "Chưa có API key" : res.err || "Lỗi"); draw();
    }
    else if (a === "copy") { try { await navigator.clipboard.writeText(S.r.vi); S.st.msg = "✓ Đã chép"; } catch (er) { S.st.msg = "Không chép được"; } draw(); }
    else if (a === "wfopen") send({ type: "openWf", k: b.getAttribute("data-k") });
    else if (a === "nb") send({ type: "openNb", hash: "#/mine" });
    else if (a === "nbw") send({ type: "openNb", hash: "#/w/" + encodeURIComponent(b.getAttribute("data-w")) });
    else if (a === "camb") send({ type: "openCamb", w: b.getAttribute("data-w") });
    else if (a === "sense") {   // nghĩa trong câu khác nghĩa sổ đã ghi → gắn nghĩa mới vào thẻ cũ
      S.st.busy = true; S.st.msg = ""; draw();
      var y = await send({ type: "add", item: { act: "sense", w: S.r.have.k, ctx: S.ctx, url: o.url || "", title: o.title || "", sense: S.r.csense } });
      S.st.busy = false; if (y.ok) { S.st.sent = "sense"; S.st.queued = !!(y.r && y.r.queued); } else S.st.msg = y.err === "NOAUTH" ? "Chưa đăng nhập" : y.err; draw();
    }
    else if (a === "add" || a === "due") {
      if (a === "add" && !(S.st.info && S.st.info.email)) { send({ type: "openNb", hash: nbHash(S.r ? S.r.add : S.text, S.ctx) }); return; }
      S.st.busy = true; S.st.msg = ""; draw();
      if (a === "add" && !S.r.full) await loadFull();   // chờ phần đầy đủ để từ vào sổ có đủ ví dụ, mẹo nhớ…
      var it = a === "add" ? { act: "add", w: S.r.add, ctx: S.ctx, url: o.url || "", title: o.title || "", ai: S.r.ai } : { act: "due", w: S.r.have.k, ctx: S.ctx, url: o.url || "", title: o.title || "" };
      var x = await send({ type: "add", item: it });
      S.st.busy = false; if (x.ok) { S.st.sent = a; S.st.queued = !!(x.r && x.r.queued); } else S.st.msg = x.err === "NOAUTH" ? "Chưa đăng nhập" : x.err; draw();
    }
  });
  return { run: run, state: S };
}
