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
  function draw() { box.innerHTML = S.r.mode === "w" ? GTHUI.word(S.r, S.st) : GTHUI.trans(S.r, S.st); if (o.onDraw) o.onDraw(); }
  async function run(text, ctx, mode) {
    S.text = text; S.ctx = ctx || ""; S.r = null; S.st = { sent: "", busy: false, msg: "", info: null };
    box.innerHTML = GTHUI.loading(text); if (o.onDraw) o.onDraw();
    var i = await send({ type: "info" }); S.st.info = i.ok ? i.r : null;
    var x = await send({ type: "lookup", text: text, ctx: S.ctx, mode: mode || "" });
    if (S.text !== text) return;   // đã tra từ khác trong lúc chờ
    if (!x.ok) { box.innerHTML = GTHUI.error(text, x.err, S.st.info); if (o.onDraw) o.onDraw(); return; }
    S.r = x.r; draw();
  }
  function nbHash(w, ctx) { return "#/add/" + encodeURIComponent(w) + (ctx ? "/ctx=" + encodeURIComponent(ctx) : ""); }
  box.addEventListener("click", async function (e) {
    var b = e.target.closest("[data-act]"); if (!b) return; e.preventDefault(); e.stopPropagation();
    if (!e.isTrusted) return;   // trang web không giả cú bấm để tra / thêm từ thay bạn
    var a = b.getAttribute("data-act");
    if (a === "close") { if (o.onClose) o.onClose(); }
    else if (a === "say") GTHUI.speak(b.getAttribute("data-t"));
    else if (a === "retry") run(S.text, S.ctx);
    else if (a === "asT") run(S.text, S.ctx, "t");   // 🌐 Dịch cả câu
    else if (a === "asW") run(S.text, S.ctx, "w");   // 📖 Tra như cụm từ / thành ngữ
    else if (a === "look") run(b.getAttribute("data-w"), S.r && S.r.mode === "t" ? sentenceWith(S.r.text, b.getAttribute("data-w")) : S.ctx);
    else if (a === "qadd") {   // thêm một từ trong bản dịch mà không rời bản dịch
      var w = b.getAttribute("data-w"), ctx = sentenceWith(S.r.text, w), key = w.toLowerCase(), r0 = S.r;
      if (!(S.st.info && S.st.info.email)) { send({ type: "openNb", hash: nbHash(w, ctx) }); return; }
      S.st.q = S.st.q || {}; S.st.q[key] = "busy"; draw();
      var lk = await send({ type: "lookup", text: w, ctx: ctx }), res;
      if (lk.ok && lk.r.have) res = { ok: true };   // hoá ra đã có (dạng gốc) → không thêm trùng
      else if (lk.ok) res = await send({ type: "add", item: { act: "add", w: lk.r.add, ctx: ctx, url: o.url || "", title: o.title || "", ai: lk.r.ai } });
      else res = lk;
      if (S.r !== r0) return; S.st.q[key] = res.ok ? "ok" : (res.err === "NOKEY" ? "Chưa có API key" : res.err || "Lỗi"); draw();
    }
    else if (a === "copy") { try { await navigator.clipboard.writeText(S.r.vi); S.st.msg = "✓ Đã chép"; } catch (er) { S.st.msg = "Không chép được"; } draw(); }
    else if (a === "nb") send({ type: "openNb", hash: "#/mine" });
    else if (a === "nbw") send({ type: "openNb", hash: "#/w/" + encodeURIComponent(b.getAttribute("data-w")) });
    else if (a === "add" || a === "due") {
      if (a === "add" && !(S.st.info && S.st.info.email)) { send({ type: "openNb", hash: nbHash(S.r ? S.r.add : S.text, S.ctx) }); return; }
      S.st.busy = true; S.st.msg = ""; draw();
      var it = a === "add" ? { act: "add", w: S.r.add, ctx: S.ctx, url: o.url || "", title: o.title || "", ai: S.r.ai } : { act: "due", w: S.r.have.k, ctx: S.ctx, url: o.url || "", title: o.title || "" };
      var x = await send({ type: "add", item: it });
      S.st.busy = false; if (x.ok) S.st.sent = a; else S.st.msg = x.err === "NOAUTH" ? "Chưa đăng nhập" : x.err; draw();
    }
  });
  return { run: run, state: S };
}
