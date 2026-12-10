/* Chạy trong mọi trang: bôi đen chữ tiếng Anh → nút 📒 cạnh vùng chọn → khung tra (shadow DOM, không lẫn CSS của trang). */
(function () {
  if (window.__gthTra) return; window.__gthTra = true;
  var OPT = { btn: true, dbl: false }, host, root, fab, box, ctl, last = null, OPEN = false;
  try {
    chrome.storage.local.get(["opt", "dev"], function (o) { Object.assign(OPT, (o && o.opt) || {}); OPEN = !!(o && o.dev); });   // dev = chỉ khi chạy test
    chrome.storage.onChanged.addListener(function (ch) { if (ch.opt) Object.assign(OPT, ch.opt.newValue || {}); });
  } catch (e) {}
  function ensure() {
    if (host && host.isConnected) return;
    host = document.createElement("gth-tra"); host.style.cssText = "position:absolute;top:0;left:0;width:0;height:0;z-index:2147483647;";
    root = host.attachShadow({ mode: OPEN ? "open" : "closed" });   // “closed”: JavaScript của trang không đọc / bấm được vào khung tra
    root.innerHTML = "<style>" + GTHUI.CSS + "\n.fab{position:absolute;width:32px;height:32px;border-radius:10px;border:0;background:#4f46e5;box-shadow:0 6px 16px -6px rgba(79,70,229,.7),0 1px 2px rgba(15,23,42,.2);cursor:pointer;display:grid;place-items:center;padding:0;animation:gthin .15s}" +
      "\n.fab svg{width:18px;height:18px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
      "\n.fab:hover{transform:scale(1.1)}\n@keyframes gthin{from{opacity:0;transform:scale(.6)}}\n.pop{position:absolute;animation:gthin .15s}</style>";
    (document.body || document.documentElement).appendChild(host);
  }
  function inEditable(n) { var el = n && (n.nodeType === 1 ? n : n.parentElement); return !!(el && el.closest && el.closest("input,textarea,[contenteditable=''],[contenteditable=true]")); }
  function getSel() {
    var s = window.getSelection(); if (!s || s.isCollapsed || !s.rangeCount) return null;
    var t = s.toString().replace(/\s+/g, " ").trim(); if (!t || t.length > 1500 || !/[A-Za-z]/.test(t)) return null;
    var r = s.getRangeAt(0); if (host && host.contains(r.commonAncestorContainer)) return null;
    var rect = r.getBoundingClientRect(); if (!rect || (!rect.width && !rect.height)) return null;
    return { t: t, r: r, rect: rect };
  }
  function ctxOf(r, t) {   // câu chứa từ đang chọn (làm “câu gặp” cho AI chọn đúng nghĩa)
    if (t.split(" ").length > 8) return "";
    var el = r.startContainer.nodeType === 3 ? r.startContainer.parentElement : r.startContainer;
    el = (el && el.closest && el.closest("p,li,td,th,dd,dt,blockquote,h1,h2,h3,h4,h5,h6,figcaption,caption,label,span,div")) || el; if (!el) return "";
    var txt = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim(); if (txt.length > 4000) txt = txt.slice(0, 4000);
    var i = txt.toLowerCase().indexOf(t.toLowerCase()); if (i < 0) return "";
    var st = Math.max(txt.lastIndexOf(". ", i), txt.lastIndexOf("! ", i), txt.lastIndexOf("? ", i)); st = st < 0 ? 0 : st + 2;
    var en = txt.slice(i + t.length).search(/[.!?](\s|$)/); en = en < 0 ? txt.length : i + t.length + en + 1;
    var s = txt.slice(st, en).trim();
    if (s.length > 320) { var a = Math.max(0, i - st - 150); s = (a ? "…" : "") + s.slice(a, a + 300) + "…"; }
    return s.toLowerCase() === t.toLowerCase() ? "" : s;
  }
  function hideFab() { if (fab) { fab.remove(); fab = null; } }
  function close() { hideFab(); if (box) { box.remove(); box = null; ctl = null; } try { speechSynthesis.cancel(); } catch (e) {} }
  function showFab(s) {
    ensure(); hideFab(); last = s;
    fab = document.createElement("button"); fab.className = "fab"; fab.title = "Tra với Góc tự học (Alt+Shift+L)"; fab.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg>';   // 10/12/2026: nút vuông chàm có hình quyển sách (giao diện lexi)
    var x = Math.min(window.innerWidth - 40, s.rect.right + 4) + window.scrollX, y = s.rect.bottom + 6 + window.scrollY;
    fab.style.left = x + "px"; fab.style.top = y + "px";
    fab.addEventListener("mousedown", function (e) { e.preventDefault(); e.stopPropagation(); });
    fab.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); if (e.isTrusted) open(last); });   // chỉ cú bấm thật của người dùng
    root.appendChild(fab);
  }
  function open(s, text) {
    ensure(); hideFab(); if (box) box.remove();
    var t = s ? s.t : text; if (!t) return;
    box = document.createElement("div"); box.className = "pop";
    var inner = document.createElement("div"); inner.className = "gth"; box.appendChild(inner);
    var W = Math.min(360, window.innerWidth - 24), live = s && s.r.getBoundingClientRect();   // đo lại lúc mở (trang có thể đã cuộn từ lúc bôi đen)
    var rect = s ? (live && (live.width || live.height) ? live : s.rect) : { left: window.innerWidth - W - 16, right: window.innerWidth - 16, top: 16, bottom: 16 };
    var left = Math.max(12, Math.min(rect.left, window.innerWidth - W - 12)) + window.scrollX;
    box.style.left = left + "px";
    // đặt dưới hay trên chữ: bên nào còn nhiều chỗ hơn; khung cao không quá phần màn hình còn lại → nút ➕ Thêm (thanh dưới, sticky) luôn thấy
    var below = window.innerHeight - rect.bottom - 16, above = rect.top - 16, H;
    if (below >= 380 || below >= above) { H = below; box.style.top = (rect.bottom + 8 + window.scrollY) + "px"; }
    else { H = above; box.style.top = (rect.top - 8 + window.scrollY) + "px"; box.style.transform = "translateY(-100%)"; }
    inner.style.maxHeight = Math.max(200, Math.min(560, H)) + "px";
    if (H < 200) { box.style.transform = ""; box.style.top = (window.scrollY + 12) + "px"; inner.style.maxHeight = Math.min(560, window.innerHeight - 24) + "px"; }   // chữ quá sát mép: hiện khung ở đầu màn hình
    root.appendChild(box);
    if (window !== window.top) { try { inner.scrollIntoView({ block: "nearest" }); } catch (e) {} }   // trong khung nhúng (iframe) cao: kéo trang ngoài tới khung tra
    ctl = GTHCtl(inner, { url: location.href, title: document.title, onClose: close });
    ctl.run(t, s ? ctxOf(s.r, s.t) : "");
  }
  document.addEventListener("mouseup", function (e) {
    if (host && e.composedPath && e.composedPath().indexOf(host) >= 0) return;
    setTimeout(function () {
      var s = getSel(); if (!s) { hideFab(); return; }
      if (OPT.dbl && e.detail === 2 && s.t.split(" ").length === 1) { open(s); return; }
      if (OPT.btn && !inEditable(s.r.startContainer)) showFab(s);
    }, 10);
  }, true);
  document.addEventListener("mousedown", function (e) {
    if (host && e.composedPath && e.composedPath().indexOf(host) >= 0) return;
    hideFab(); if (box) close();
  }, true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && (box || fab)) close(); }, true);
  try {
    chrome.runtime.onMessage.addListener(function (m, _, reply) {
      // chạy trong mọi khung (all_frames): chuột phải → bg gửi đúng khung có chữ (frameId); Alt+Shift+L → gửi mọi khung, chỉ khung đang có vùng chọn trả lời
      if (m && m.type === "open") {
        var s = getSel();
        if (s && (!m.text || s.t.indexOf(m.text.trim().slice(0, 20)) >= 0)) { open(s); reply({ ok: true }); }
        else if (m.text && m.frame) { open(null, m.text); reply({ ok: true }); }
        else if (m.text && window === window.top) { open(null, m.text); reply({ ok: true }); }
      }
    });
  } catch (e) {}
})();
