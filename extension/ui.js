/* Giao diện thẻ tra từ — dùng chung cho khung nổi trên trang (content.js, trong shadow DOM) và popup.html.
   Thẻ chỉ là HTML; nút bấm mang data-act, nơi dùng tự bắt sự kiện. */
var GTHUI = (function () {
  var POSN = { n: "danh từ", v: "động từ", adj: "tính từ", adv: "trạng từ", phr: "cụm từ", phrv: "cụm động từ", idiom: "thành ngữ", prep: "giới từ", conj: "liên từ", pron: "đại từ", det: "hạn định từ", excl: "thán từ" };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pos(p) { return p ? '<span class="pos" title="' + esc(POSN[p] || p) + '">' + esc(p) + "</span>" : ""; }
  function say(t) { return '<button class="say" data-act="say" data-t="' + esc(t) + '" title="Nghe">🔊</button>'; }
  function have(h) {
    if (!h) return '<span class="chip new">Chưa có trong sổ</span>';
    return '<span class="chip ' + (h.st === "k" ? "ok" : "in") + '">📒 ' + (h.st === "k" ? "Đã thuộc" : h.st === "l" ? "Đang học" : "Có trong sổ · chưa học") + (h.l >= 2 ? " · 😵 quên " + h.l + " lần" : "") + "</span>";
  }
  var CSS = [
    ":host{all:initial}",
    ".gth{--bg:#fffdf8;--ink:#1f1d1a;--mut:#6b655c;--line:#e7e0d3;--soft:#f3eee4;--acc:#0f766e;--acc2:#c2410c;--ok:#15803d;--bad:#b91c1c;font:14.5px/1.5 'Be Vietnam Pro',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.18);width:360px;max-width:calc(100vw - 24px);max-height:min(560px,75vh);overflow:auto;box-sizing:border-box;text-align:left}",
    "@media (prefers-color-scheme:dark){.gth{--bg:#1e1c19;--ink:#f1ece2;--mut:#a8a094;--line:#3a3630;--soft:#2a2723;--acc:#2dd4bf;--acc2:#fb923c;--ok:#4ade80;--bad:#f87171;box-shadow:0 12px 40px rgba(0,0,0,.5)}}",
    ".gth.page{width:auto;max-width:none;max-height:none;border:0;box-shadow:none;border-radius:0}",
    ".gth *{box-sizing:border-box}.gth .in{padding:14px 16px}",
    ".gth .top{display:flex;align-items:flex-start;gap:8px}.gth .w{font-size:24px;font-weight:800;letter-spacing:-.02em;line-height:1.15;word-break:break-word}",
    ".gth .x{margin-left:auto;border:0;background:none;color:var(--mut);font-size:18px;cursor:pointer;padding:0 2px;line-height:1}",
    ".gth .ipa{color:var(--mut);font-size:14px}.gth .say{border:0;background:none;cursor:pointer;font-size:16px;padding:0 2px;vertical-align:middle}",
    ".gth .pos{display:inline-block;font-size:11px;font-weight:800;padding:0 6px;border-radius:6px;background:var(--soft);color:var(--acc2);margin-right:6px;vertical-align:1px}",
    ".gth .chip{display:inline-block;font-size:12px;font-weight:700;padding:2px 9px;border-radius:999px;background:var(--soft);color:var(--mut);margin-top:6px}",
    ".gth .chip.in{color:var(--acc)}.gth .chip.ok{color:var(--ok)}",
    ".gth .ctx{margin:10px 0 6px;padding:8px 11px;border-radius:10px;background:color-mix(in srgb,var(--acc) 12%,var(--bg));font-weight:600}",
    ".gth .ctx small{display:block;font-weight:500;color:var(--mut);font-size:12px}",
    ".gth .sense{margin:4px 0}.gth .sense .en{color:var(--mut);font-size:13px}",
    ".gth .ex{margin:6px 0;font-size:14px}.gth .ex i{display:block}.gth .ex span{color:var(--mut);font-size:13px}",
    ".gth .note{font-size:13px;color:var(--mut);margin:6px 0}",
    ".gth .h{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);margin:12px 0 4px}",
    ".gth .bar{position:sticky;bottom:0;background:var(--bg);border-top:1px solid var(--line);padding:10px 16px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}",
    ".gth button.b{font:inherit;font-weight:700;font-size:14px;border-radius:999px;padding:7px 14px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer}",
    ".gth button.b.p{background:var(--acc);border-color:var(--acc);color:#fff}.gth button.b:disabled{opacity:.6;cursor:default}",
    "@media (prefers-color-scheme:dark){.gth button.b.p{color:#06201d}}",
    ".gth .msg{font-size:13px;color:var(--mut)}.gth .msg.ok{color:var(--ok);font-weight:600}.gth .msg.bad{color:var(--bad)}",
    ".gth .spin{display:inline-block;width:14px;height:14px;border:2px solid var(--line);border-top-color:var(--acc);border-radius:50%;animation:gthsp .8s linear infinite;vertical-align:-2px;margin-right:6px}",
    "@keyframes gthsp{to{transform:rotate(360deg)}}",
    ".gth .src{color:var(--mut);font-size:13px;max-height:66px;overflow:hidden;border-left:3px solid var(--line);padding-left:8px;margin:2px 0 8px}",
    ".gth .tr{font-size:15.5px;font-weight:600}",
    ".gth .wl{display:flex;gap:6px;align-items:center;padding:6px 0;border-bottom:1px dashed var(--line)}.gth .wl:last-child{border-bottom:0}",
    ".gth .wl button.b{padding:5px 10px}.gth .wl .t{flex:1;min-width:0}.gth .wl b{cursor:pointer}.gth .wl .m{color:var(--mut);font-size:13px}",
    ".gth a{color:var(--acc)}"
  ].join("\n");

  function loading(text) {
    return '<div class="in"><div class="top"><div class="w">' + esc(text.length > 40 ? text.slice(0, 40) + "…" : text) + '</div><button class="x" data-act="close" title="Đóng (Esc)">✕</button></div><p class="msg"><span class="spin"></span>Đang tra…</p></div>';
  }
  function error(text, err, info) {
    var m = err === "NOKEY" ? "Chưa có API key AI. Bấm icon 📒 của extension trên thanh công cụ → đăng nhập tài khoản ☁️ Góc tự học (key đã lưu sẽ tự lấy về), hoặc dán key DeepSeek."
      : err === "NOAUTH" ? "Chưa đăng nhập — bấm icon 📒 của extension trên thanh công cụ để đăng nhập." : err;
    return '<div class="in"><div class="top"><div class="w">' + esc(text.slice(0, 40)) + '</div><button class="x" data-act="close">✕</button></div><p class="msg bad">❌ ' + esc(m) + '</p></div><div class="bar"><button class="b" data-act="retry">↻ Thử lại</button>' +
      (info && !info.email ? '<button class="b" data-act="nb">📒 Mở trang Thêm từ</button>' : "") + "</div>";
  }
  function word(r, st) {   // st: { sent: "add"|"due"|"", busy, msg, info }
    var a = r.ai || {}, s0 = (a.senses || [])[0] || {}, h = r.have, info = st.info || {};
    var head = '<div class="top"><div><div class="w">' + esc(r.text) + " " + say(r.text) + "</div>" +
      '<div class="ipa">' + [s0.ipa ? esc(s0.ipa) : "", a.lemma && a.lemma.toLowerCase() !== r.text.toLowerCase() ? "dạng gốc: <b>" + esc(a.lemma) + "</b>" : ""].filter(Boolean).join(" · ") + "</div>" + have(h) +
      '</div><button class="x" data-act="close" title="Đóng (Esc)">✕</button></div>';
    var body = "";
    if (!a.found && a.suggestion) body += '<p class="msg bad">Không thấy từ này. Có phải <a href="#" data-act="look" data-w="' + esc(a.suggestion) + '">' + esc(a.suggestion) + "</a>?</p>";
    if (a.context_vi) body += '<div class="ctx">' + esc(a.context_vi) + "<small>nghĩa trong câu bạn đang đọc</small></div>";
    body += (a.senses || []).map(function (s) { return '<div class="sense">' + pos(s.pos) + "<b>" + esc(s.vi) + "</b>" + (s.cefr ? ' <span class="ipa">' + esc(s.cefr) + "</span>" : "") + (s.en ? '<div class="en">' + esc(s.en) + "</div>" : "") + "</div>"; }).join("");
    if (h && h.vi) body += '<div class="note">📒 Sổ của bạn ghi: ' + esc(h.vi) + "</div>";
    if ((a.examples || []).length) body += '<div class="h">Ví dụ</div>' + a.examples.slice(0, 2).map(function (e) { return '<div class="ex"><i>' + esc(e.en) + " " + say(e.en) + "</i><span>" + esc(e.vi) + "</span></div>"; }).join("");
    if ((a.collocations || []).length) body += '<div class="note">Hay đi với: ' + esc(a.collocations.slice(0, 4).join(" · ")) + "</div>";
    if (a.note) body += '<div class="note">📝 ' + esc(a.note) + "</div>";
    if (a.mnemonic) body += '<div class="note">💡 ' + esc(a.mnemonic) + "</div>";
    var bar;
    if (st.sent === "add") bar = '<span class="msg ok">✓ Đã gửi “' + esc(r.add) + '” vào sổ</span><button class="b" data-act="nb">Mở Sổ từ vựng</button>';
    else if (st.sent === "due") bar = '<span class="msg ok">✓ Đã đưa vào ôn hôm nay</span><button class="b" data-act="nb">Mở Sổ từ vựng</button>';
    else if (h) bar = '<button class="b p" data-act="due"' + (st.busy ? " disabled" : "") + ">🔁 Ôn từ này hôm nay</button><button class=\"b\" data-act=\"nbw\" data-w=\"" + esc(h.k) + '">Xem trong sổ</button>';
    else if (!info.email) bar = '<button class="b p" data-act="add">➕ Thêm “' + esc(r.add) + '” (mở trang Thêm từ)</button><span class="msg">Đăng nhập trong popup extension để thêm ngay không cần mở trang.</span>';
    else bar = '<button class="b p" data-act="add"' + (st.busy || (!a.found && !a.senses.length) ? " disabled" : "") + ">" + (st.busy ? '<span class="spin"></span>Đang gửi…' : "➕ Thêm “" + esc(r.add) + "” vào sổ") + "</button>";
    if (st.msg) bar += '<span class="msg bad">' + esc(st.msg) + "</span>";
    return '<div class="in">' + head + body + '</div><div class="bar">' + bar + "</div>";
  }
  function qadd(x, st) {   // nút thêm nhanh một từ trong bản dịch: tra đủ phần AI rồi gửi vào sổ
    var q = (st.q || {})[x.w.toLowerCase()];
    if (x.have && !q) return "";   // dòng đã ghi “📒 có trong sổ”
    if (q === "ok") return '<span class="msg ok" title="Đã gửi vào sổ">✓</span>';
    if (q === "busy") return '<button class="b" disabled><span class="spin" style="margin:0"></span></button>';
    return '<button class="b" data-act="qadd" data-w="' + esc(x.w) + '" title="' + (st.info && st.info.email ? "Thêm vào sổ" : "Mở trang Thêm từ") + '">➕</button>' + (q && q !== "busy" ? '<span class="msg bad" title="' + esc(q) + '">!</span>' : "");
  }
  function trans(r, st) {
    return '<div class="in"><div class="top"><div class="h" style="margin:0">🌐 Dịch đoạn</div><button class="x" data-act="close">✕</button></div><div class="src">' + esc(r.text) + '</div><div class="tr">' + esc(r.vi) + "</div>" +
      (r.words.length ? '<div class="h">Từ đáng học</div>' + r.words.map(function (x) { return '<div class="wl"><div class="t"><b data-act="look" data-w="' + esc(x.w) + '">' + esc(x.w) + "</b> " + pos(x.pos) + '<span class="m">' + esc(x.vi) + "</span>" + (x.have ? ' <span class="m">· 📒 ' + (x.have.st === "k" ? "đã thuộc" : "có trong sổ") + "</span>" : "") + '</div><button class="b" data-act="look" data-w="' + esc(x.w) + '" title="Tra kỹ từ này">🔍</button>' + qadd(x, st) + "</div>"; }).join("") : "") +
      '</div><div class="bar"><button class="b" data-act="say" data-t="' + esc(r.text.slice(0, 600)) + '">🔊 Nghe đoạn</button><button class="b" data-act="copy">📋 Chép bản dịch</button>' + (st.msg ? '<span class="msg ok">' + esc(st.msg) + "</span>" : "") + "</div>";
  }
  function speak(t, rate) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = rate || .9; speechSynthesis.speak(u); } catch (e) {} }
  return { CSS: CSS, esc: esc, loading: loading, error: error, word: word, trans: trans, speak: speak };
})();
