/* Giao diện thẻ tra từ — dùng chung cho khung nổi trên trang (content.js, trong shadow DOM) và popup.html.
   Thẻ chỉ là HTML; nút bấm mang data-act, nơi dùng tự bắt sự kiện. */
var GTHUI = (function () {
  var POSN = { n: "danh từ", v: "động từ", adj: "tính từ", adv: "trạng từ", phr: "cụm từ", phrv: "cụm động từ", idiom: "thành ngữ", prep: "giới từ", conj: "liên từ", pron: "đại từ", det: "hạn định từ", excl: "thán từ" };
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pos(p) { return p ? '<span class="pos" title="' + esc(POSN[p] || p) + '">' + esc(p) + "</span>" : ""; }
  var VOL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
  function say(t) { return '<button class="say" data-act="say" data-t="' + esc(t) + '" title="Nghe">' + VOL + '</button>'; }
  function have(h) {   // trạng thái trong sổ: chữ nhỏ có chấm màu, không dùng ô nền
    if (!h) return '<span class="st">Chưa có trong sổ</span>';
    return '<span class="st ' + (h.st === "k" ? "ok" : "in") + '">' + (h.st === "k" ? "✓ Đã thuộc" : h.st === "l" ? "Đang học" : "Có trong sổ") + (h.l >= 2 ? " · quên " + h.l + " lần" : "") + "</span>";
  }
  var CSS = [
    ":host{all:initial}",
    ".gth{--bg:#fffdf8;--ink:#1f1d1a;--mut:#776f65;--line:#ebe5d9;--soft:#f5f1e8;--acc:#0f766e;--acc2:#c2410c;--ok:#15803d;--bad:#b91c1c;font:14.5px/1.55 'Be Vietnam Pro',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:14px;box-shadow:0 10px 32px rgba(0,0,0,.16);width:350px;max-width:calc(100vw - 24px);max-height:min(560px,75vh);overflow:auto;box-sizing:border-box;text-align:left;-webkit-font-smoothing:antialiased}",
    "@media (prefers-color-scheme:dark){.gth{--bg:#1d1b18;--ink:#efe9de;--mut:#a39b8f;--line:#35312b;--soft:#27241f;--acc:#2dd4bf;--acc2:#fb923c;--ok:#4ade80;--bad:#f87171;box-shadow:0 10px 32px rgba(0,0,0,.5)}}",
    ".gth:not(.page){scrollbar-gutter:stable;scrollbar-width:thin;scrollbar-color:var(--line) transparent}",   // chừa sẵn chỗ thanh cuộn (mảnh) → khung không hẹp lại khi nội dung dài ra và thanh cuộn hiện
    ".gth.page{width:auto;max-width:none;max-height:none;border:0;box-shadow:none;border-radius:0}",
    ".gth *{box-sizing:border-box}.gth p{margin:0}.gth .in{padding:14px 18px 12px}",
    /* đầu thẻ: từ + nghe, dòng phụ: phiên âm · trạng thái */
    ".gth .hd{display:flex;align-items:flex-start;gap:8px}.gth .hd>div{flex:1;min-width:0}",
    ".gth .w{font-size:22px;font-weight:800;letter-spacing:-.02em;line-height:1.2;word-break:break-word}",
    ".gth .sub{color:var(--mut);font-size:13px;margin-top:2px}.gth .sub .dot{margin:0 6px;opacity:.6}",
    ".gth .st{font-weight:600}.gth .st.in{color:var(--acc)}.gth .st.ok{color:var(--ok)}",
    ".gth .x{border:0;background:none;color:var(--mut);font-size:17px;cursor:pointer;padding:2px 4px;line-height:1;border-radius:6px}.gth .x:hover{background:var(--soft);color:var(--ink)}",
    ".gth .say{border:0;background:none;cursor:pointer;font-size:14px;padding:0 3px;vertical-align:2px;opacity:.75}.gth .say:hover{opacity:1}",
    /* nghĩa chính */
    ".gth .main{margin:12px 0 10px;padding:2px 0 2px 12px;border-left:3px solid var(--acc)}",
    ".gth .mv{font-size:17px;font-weight:700;line-height:1.35}.gth .ml{font-size:12px;color:var(--mut);margin-top:1px}",
    /* các nghĩa khác */
    ".gth .ss{list-style:none;margin:0 0 4px;padding:0}.gth .ss li{display:flex;gap:8px;align-items:baseline;padding:2px 0}",
    ".gth .pos{flex:none;min-width:22px;font-size:11px;font-weight:700;color:var(--acc2);text-transform:lowercase}",
    /* ví dụ */
    ".gth .ex{margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}.gth .ex .en{font-style:italic}.gth .ex .vi{color:var(--mut);font-size:13.5px;margin-top:1px}",
    ".gth .nb{margin-top:8px;font-size:13px;color:var(--mut)}",
    /* xem thêm */
    ".gth details.more{margin-top:10px;border-top:1px solid var(--line);padding-top:8px}",
    ".gth details.more summary{cursor:pointer;font-size:13px;font-weight:600;color:var(--mut);list-style:none}.gth details.more summary::-webkit-details-marker{display:none}",
    ".gth details.more summary::before{content:'▸ ';}.gth details.more[open] summary::before{content:'▾ ';}.gth details.more summary:hover{color:var(--ink)}",
    ".gth .mr{margin-top:8px;font-size:13.5px}.gth .mr b{display:block;font-size:11.5px;font-weight:700;color:var(--mut);text-transform:uppercase;letter-spacing:.05em;margin-bottom:1px}",
    ".gth .mr .en2{color:var(--mut)}",
    /* thanh nút */
    ".gth .bar{position:sticky;bottom:0;background:var(--bg);border-top:1px solid var(--line);padding:10px 18px 12px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}",
    ".gth button.b{font:inherit;font-weight:600;font-size:13.5px;border-radius:10px;padding:7px 12px;border:1px solid var(--line);background:var(--bg);color:var(--ink);cursor:pointer}.gth button.b:hover{background:var(--soft)}",
    ".gth button.b.p{flex:1;background:var(--acc);border-color:var(--acc);color:#fff;font-weight:700;padding:9px 14px}.gth button.b.p:hover{filter:brightness(1.08)}.gth button.b:disabled{opacity:.6;cursor:default}",
    "@media (prefers-color-scheme:dark){.gth button.b.p{color:#06201d}}",
    ".gth .msg{font-size:13px;color:var(--mut)}.gth .msg.ok{color:var(--ok);font-weight:600;flex:1}.gth .msg.bad{color:var(--bad)}.gth .msg.wait{color:#b45309;font-weight:600;flex:1}.gth .hint{flex-basis:100%;font-size:12px;color:var(--mut)}",
    ".gth .spin{display:inline-block;width:14px;height:14px;border:2px solid var(--line);border-top-color:var(--acc);border-radius:50%;animation:gthsp .8s linear infinite;vertical-align:-2px;margin-right:6px}",
    "@keyframes gthsp{to{transform:rotate(360deg)}}",
    /* dịch đoạn */
    ".gth .src{color:var(--mut);font-size:13px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;margin:6px 0 10px}",
    ".gth .tr{font-size:15.5px;font-weight:600;line-height:1.5;padding-left:12px;border-left:3px solid var(--acc)}",
    ".gth .wh{font-size:11.5px;font-weight:700;color:var(--mut);text-transform:uppercase;letter-spacing:.05em;margin:14px 0 2px}",
    ".gth .wl{display:flex;gap:6px;align-items:center;padding:5px 0;border-top:1px solid var(--line)}.gth .wl:first-of-type{border-top:0}",
    ".gth .wl .t{flex:1;min-width:0;line-height:1.35}.gth .wl .m .st{margin-left:6px}.gth .wl b{cursor:pointer}.gth .wl b:hover{color:var(--acc)}.gth .wl .m{display:block;color:var(--mut);font-size:13px}.gth .wl .m .st{font-size:12px}",
    ".gth .wl button.b{padding:4px 9px;border-radius:8px}",
    ".gth .diff{margin:0 0 10px;padding:7px 10px;border-radius:8px;font-size:13px;background:color-mix(in srgb,var(--acc2) 12%,var(--bg));color:var(--ink)}",
    ".gth .ld{margin-top:10px;padding-top:8px;border-top:1px solid var(--line);font-size:12.5px;color:var(--mut)}",
    ".gth .sw{margin-top:10px;font-size:12.5px}.gth .sw a{color:var(--mut);text-decoration:underline;text-decoration-color:var(--line)}.gth .sw a:hover{color:var(--acc)}",
    ".gth a{color:var(--acc)}",
    /* 🔗 từ liên quan: 4 tab (radio thuần CSS) */
    ".gth .rel{margin-top:12px;padding-top:10px;border-top:1px solid var(--line)}.gth .rel .rh,.gth .wfb .rh{font-size:11.5px;font-weight:700;color:var(--mut);text-transform:uppercase;letter-spacing:.05em;margin-bottom:6px}",
    ".gth .rti{position:absolute;opacity:0;pointer-events:none}",
    ".gth .rtabs{display:flex;flex-wrap:wrap;gap:3px;padding:3px;border-radius:10px;background:var(--soft);margin-bottom:6px}",
    ".gth .rtl{flex:1 1 auto;text-align:center;padding:5px 8px;border-radius:8px;font-size:11.5px;font-weight:700;color:var(--mut);cursor:pointer;white-space:nowrap}.gth .rtl.off{opacity:.45;cursor:default}",
    ".gth .rtl i{font-style:normal;font-size:11px;margin-left:3px;opacity:.8}",
    ".gth .rp{display:none}",
    ".gth .rti-syn:checked~.rtabs .rtl-syn,.gth .rti-ant:checked~.rtabs .rtl-ant,.gth .rti-col:checked~.rtabs .rtl-col,.gth .rti-idi:checked~.rtabs .rtl-idi,.gth .rti-fam:checked~.rtabs .rtl-fam{background:var(--bg);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}",
    ".gth .rti-syn:checked~.rp-syn,.gth .rti-ant:checked~.rp-ant,.gth .rti-col:checked~.rp-col,.gth .rti-idi:checked~.rp-idi,.gth .rti-fam:checked~.rp-fam{display:block}",
    ".gth .rr{padding:4px 0;border-top:1px dashed var(--line);font-size:13.5px;line-height:1.4}.gth .rr:first-of-type{border-top:0}",
    ".gth .rr a.rw{font-weight:700;color:var(--ink);text-decoration:none;cursor:pointer}.gth .rr a.rw:hover{color:var(--acc)}.gth .rr .rv{margin-left:6px}.gth .rr .rn{color:var(--mut);font-size:12px;font-style:italic;margin-left:6px}",
    ".gth .rr .rx{color:var(--mut);font-size:12.5px;font-style:italic}",
    /* 🔤 word form: 2 tab Dạng từ (kèm câu ví dụ) · Biến thể (dùng chung .rtabs / .rtl / .rp) */
    ".gth .wfb{margin-top:10px}.gth .wti{position:absolute;opacity:0;pointer-events:none}",
    ".gth .wti-tb:checked~.rtabs .rtl-tb,.gth .wti-inf:checked~.rtabs .rtl-inf{background:var(--bg);color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.12)}",
    ".gth .wti-tb:checked~.rp-tb,.gth .wti-inf:checked~.rp-inf{display:block}",
    ".gth .wft{width:100%;border-collapse:collapse;font-size:13.5px}.gth .wft th{width:64px;text-align:left;font-size:11.5px;font-weight:700;color:var(--mut);padding:8px 6px 5px 0;vertical-align:top;border-top:1px dashed var(--line)}.gth .wft td{padding:4px 0;border-top:1px dashed var(--line)}.gth .wft tr:first-child th,.gth .wft tr:first-child td{border-top:0}",
    ".gth .wfw{padding:2px 0}.gth .wfw+.wfw{border-top:1px dotted var(--line);margin-top:2px;padding-top:4px}.gth .wfw a.rw{font-weight:700;color:var(--ink);text-decoration:none}.gth .wfw a.rw:hover{color:var(--acc)}.gth .wfw small{color:var(--mut);margin-left:3px;font-size:12px}.gth .wfw.me>div:first-child>b{color:var(--acc);text-decoration:underline;text-underline-offset:3px}",
    ".gth .wfx{font-size:12.5px;color:var(--mut);font-style:italic;line-height:1.4}.gth .wfx b{color:var(--ink);font-style:normal}",
    ".gth .wfsrc{margin-top:6px;font-size:12px;color:var(--mut)}.gth .wfsrc a{font-weight:700}",
    ".gth .wfk{display:inline-block;min-width:112px;font-size:12px;font-weight:700;color:var(--mut)}",
    /* mỗi phần một khung viền riêng để dễ phân biệt (đặt cuối để đè các đường kẻ ngăn cũ) */
    ".gth .cd,.gth .ex,.gth .nb,.gth .rel,.gth .wfb,.gth details.more,.gth .ld{margin-top:10px;padding:9px 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}",
    ".gth .cd .main{margin:0}.gth .cd .ss{margin:6px 0 0;padding-top:6px;border-top:1px dashed var(--line)}.gth .cd .wh{margin:0 0 2px}",
    ".gth .nb{background:var(--soft);color:var(--ink)}.gth .ld{border-style:dashed}.gth .diff{margin:10px 0 0}",
    ".gth details.more[open] summary{margin-bottom:2px}.gth details.more .mr:first-of-type{margin-top:6px}",
    /* ===== giao diện mới theo thiết kế Figma “lexi” của Sổ từ vựng (10/12/2026): nền trắng / slate, nhấn chàm, góc 10–16px (đặt cuối để đè) ===== */
    ".gth{--bg:#fff;--ink:#0f172a;--mut:#64748b;--line:#e2e8f0;--soft:#f1f5f9;--page:#f8fafc;--acc:#4f46e5;--acc-s:#eef2ff;--acc-i:#3730a3;--acc-l:#e0e7ff;--acc2:#ea580c;--ok:#16a34a;--bad:#dc2626;font-family:Inter,'Be Vietnam Pro',system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;border-radius:16px;box-shadow:0 1px 2px rgba(15,23,42,.06),0 16px 40px -12px rgba(15,23,42,.28);background:var(--page)}",
    "@media (prefers-color-scheme:dark){.gth{--bg:#121a2c;--ink:#e2e8f0;--mut:#94a3b8;--line:#253047;--soft:#1a2338;--page:#0b1020;--acc:#6366f1;--acc-s:#1d2350;--acc-i:#c7d2fe;--acc-l:#2f3874;--acc2:#fb923c;--ok:#4ade80;--bad:#f87171;box-shadow:0 16px 40px -12px rgba(0,0,0,.7)}}",
    ".gth.page{background:var(--page)}",
    ".gth .in{padding:12px 14px 12px}",
    ".gth svg{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vertical-align:-.14em}",
    ".gth .kk{display:flex;align-items:center;gap:8px;font-size:10.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:var(--acc-i);margin-bottom:8px}",
    ".gth .kk .lg{width:22px;height:22px;border-radius:7px;background:var(--acc);display:grid;place-items:center;flex:none}.gth .kk .lg svg{width:13px;height:13px;stroke:#fff}",
    ".gth .kk .x{margin-left:auto;width:26px;height:26px;display:grid;place-items:center;border-radius:8px;font-size:15px;color:var(--mut)}",
    ".gth .hd{padding:12px 14px;border-radius:14px;background:color-mix(in srgb,var(--acc-s) 75%,var(--bg));border:1px solid var(--acc-l)}",
    ".gth .w{font-size:26px;letter-spacing:-.03em;line-height:1.1}",
    ".gth .sub{display:flex;flex-wrap:wrap;align-items:center;gap:4px 2px;margin-top:6px;font-size:13.5px}.gth .sub .dot{margin:0 5px}",
    ".gth .say{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:8px;background:var(--bg);border:1px solid var(--line);color:var(--acc);opacity:1;font-size:14px;padding:0;vertical-align:middle}.gth .say:hover{border-color:var(--acc)}",
    ".gth .ex .say,.gth .rr .say,.gth .wfw .say,.gth .mr .say{width:22px;height:22px;font-size:12px;border-radius:7px}",
    ".gth .st{display:inline-flex;align-items:center;font-size:11.5px;font-weight:600;padding:2px 8px;border-radius:7px;background:var(--soft);color:var(--mut)}.gth .st.in{background:var(--acc-s);color:var(--acc-i)}.gth .st.ok{background:#dcfce7;color:#166534}",
    "@media (prefers-color-scheme:dark){.gth .st.ok{background:#12301f;color:#86efac}}",
    ".gth .wl .m .st{padding:1px 6px;font-size:11px}",
    ".gth .cd,.gth .ex,.gth .nb,.gth .rel,.gth .wfb,.gth details.more,.gth .ld{border-radius:12px;padding:10px 12px;box-shadow:0 1px 2px rgba(15,23,42,.04)}",
    ".gth .main{border-left:0;padding:0}.gth .mv{font-size:18px;letter-spacing:-.01em}.gth .ml{color:var(--acc-i);font-weight:600;font-size:11.5px;margin-top:2px}",
    ".gth .pos{color:var(--acc-i);background:var(--acc-s);border-radius:6px;padding:0 6px;min-width:0;text-align:center}",
    ".gth .kw{margin-left:2px;font-size:12px;font-weight:600;color:var(--acc);text-decoration:underline dotted;text-underline-offset:2px;white-space:nowrap}.gth .kw:hover{text-decoration-style:solid}",
    ".gth .camb{margin-left:4px;padding:2px 9px;border:1px solid var(--line);border-radius:999px;font-size:12px;font-weight:600;line-height:1.5;text-decoration:none;color:var(--acc);white-space:nowrap}.gth .camb:hover{background:var(--acc-s);border-color:var(--acc)}",
    ".gth .ex{background:var(--bg)}.gth .ex .en{font-style:normal;font-weight:500}.gth .nb{background:var(--soft)}",
    ".gth .rel .rh,.gth .wfb .rh,.gth .wh{color:var(--ink);font-size:12.5px;text-transform:none;letter-spacing:0}",
    ".gth .rtabs{background:var(--soft);border-radius:10px}.gth .rtl{border-radius:8px;font-weight:600}",
    ".gth .rti-syn:checked~.rtabs .rtl-syn,.gth .rti-ant:checked~.rtabs .rtl-ant,.gth .rti-col:checked~.rtabs .rtl-col,.gth .rti-idi:checked~.rtabs .rtl-idi,.gth .rti-fam:checked~.rtabs .rtl-fam,.gth .wti-tb:checked~.rtabs .rtl-tb,.gth .wti-inf:checked~.rtabs .rtl-inf{background:var(--bg);color:var(--acc-i);box-shadow:0 1px 2px rgba(15,23,42,.12)}",
    ".gth .rr a.rw:hover,.gth .wfw a.rw:hover,.gth .wl b:hover{color:var(--acc)}",
    ".gth .tr{border-left:0;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,var(--acc-s) 75%,var(--bg));border:1px solid var(--acc-l)}",
    ".gth .bar{background:color-mix(in srgb,var(--page) 92%,transparent);backdrop-filter:blur(6px);border-top:1px solid var(--line);padding:10px 14px 12px}",
    ".gth button.b{border-radius:10px;font-weight:600;background:var(--bg)}",
    ".gth button.b.p{background:var(--acc);border-color:var(--acc);color:#fff;border-radius:10px;padding:10px 14px;box-shadow:0 4px 12px -6px color-mix(in srgb,var(--acc) 70%,transparent)}",
    "@media (prefers-color-scheme:dark){.gth button.b.p{color:#fff}}",
    ".gth .diff{background:#fffbeb;border:1px solid #fde68a;color:#92400e;border-radius:10px}@media (prefers-color-scheme:dark){.gth .diff{background:#221d0f;border-color:#4a3c13;color:#fcd34d}}",
    ".gth .spin{border-top-color:var(--acc)}.gth a{color:var(--acc)}",
    /* thẻ dịch (10/12/2026): bản gốc + bản dịch, mỗi bản một khung có nhãn */
    ".gth .tsrc{padding:10px 12px;border-radius:12px;background:var(--bg);border:1px solid var(--line)}",
    ".gth .tl{display:flex;align-items:center;gap:6px;font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin-bottom:4px}.gth .tl .say{width:22px;height:22px;font-size:12px;border-radius:7px}",
    ".gth .ts{font-size:14px;line-height:1.55;color:var(--ink)}",
    ".gth .tsrc.clamp .ts{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}.gth .tsrc.open .ts{display:block}",
    ".gth button.lk{border:0;background:none;padding:4px 0 0;font:inherit;font-size:12.5px;font-weight:600;color:var(--acc);cursor:pointer}",
    ".gth .tr{margin-top:10px;font-weight:500;font-size:15.5px}.gth .tr .tl{color:var(--acc-i)}"
  ].join("\n");

  var LOGO = '<span class="lg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/></svg></span>';
  function kick(label) { return '<div class="kk">' + LOGO + "<span>" + (label || "Tra từ · Anh – Việt") + '</span><button class="x" data-act="close" title="Đóng (Esc)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'; }
  function head(text, sub, k) { return kick(k) + '<div class="hd"><div><div class="w">' + esc(text) + "</div>" + (sub ? '<div class="sub">' + sub + "</div>" : "") + "</div></div>"; }
  function loading(text) {
    return '<div class="in">' + head(text.length > 40 ? text.slice(0, 40) + "…" : text, '<span class="spin"></span>Đang tra…') + "</div>";
  }
  function pre(text, h) {   // hiện ngay khi từ đã có trong sổ, trong lúc chờ AI tra nghĩa trong câu
    return '<div class="in">' + head(text, have(h)) + '<p class="nb" style="margin-top:12px">📒 Sổ của bạn ghi: ' + esc(h.vi || "") + '</p><p class="ld"><span class="spin"></span>Đang tra nghĩa trong câu bạn đang đọc…</p></div>';
  }
  function error(text, err, info) {
    var m = err === "NOKEY" ? "Chưa có API key AI. Bấm icon 📒 của extension trên thanh công cụ → đăng nhập tài khoản ☁️ Góc tự học (key đã lưu sẽ tự lấy về), hoặc dán key DeepSeek."
      : err === "NOAUTH" ? "Chưa đăng nhập — bấm icon 📒 của extension trên thanh công cụ để đăng nhập." : err;
    return '<div class="in">' + head(text.slice(0, 40)) + '<p class="msg bad" style="margin-top:10px">' + esc(m) + '</p></div><div class="bar"><button class="b" data-act="retry">↻ Thử lại</button>' +
      (info && !info.email ? '<button class="b" data-act="nb">📒 Mở trang Thêm từ</button>' : "") + "</div>";
  }
  var RELN = 0;
  /* 🔤 word form (08/12/2026): bảng dạng từ (họ từ của khoá Word form nếu có — r.wfam do lib.js gắn — không thì AI), mỗi dạng có nghĩa + câu ví dụ · biến thể */
  var WFL = { n: "Danh từ", p: "Chỉ người", v: "Động từ", a: "Tính từ", r: "Trạng từ", neg: "Phủ định", v2: "V2 · quá khứ", v3: "V3 · phân từ II", ing: "V-ing", s: "V-s / es", pl: "Số nhiều", cmp: "So sánh hơn", sup: "So sánh nhất" };
  function hlF(t, w) {   // tô đậm dạng từ trong câu ví dụ (kể cả đuôi chia: happy → happier)
    var e = esc(t), stem = w.length > 4 ? w.replace(/(e|y)$/i, "") : w;
    try { var rx = new RegExp("\\b(" + stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[a-z']*)", "i"); return e.replace(rx, "<b>$1</b>"); } catch (er) { return e; }
  }
  function wf(r) {
    var a = r.ai || {}, f = a.forms, cur = r.wfam, n = ++RELN, me = [String(r.text || "").toLowerCase(), String(r.add || "").toLowerCase(), String(a.lemma || "").toLowerCase()];
    if (!f && !cur) return "";
    var lk = function (w) { return '<a class="rw" href="#" data-act="look" data-w="' + esc(w) + '" title="Tra từ này">' + esc(w) + "</a>"; };
    var cnt = 0, rows = ["n", "p", "v", "a", "r", "neg"].map(function (c) {
      var ai = f ? f[c] || [] : [], L = cur ? (cur[c] || []).map(function (x) { var m = ai.filter(function (y) { return y.w.toLowerCase() === x.toLowerCase(); })[0] || {}; return { w: x, vi: m.vi || "", ex: m.ex || "" }; }) : ai;
      cnt += L.length;
      return L.length ? "<tr><th>" + WFL[c] + "</th><td>" + L.map(function (x) { var s = me.indexOf(x.w.toLowerCase()) >= 0; return '<div class="wfw' + (s ? " me" : "") + '"><div>' + (s ? "<b>" + esc(x.w) + "</b>" : lk(x.w)) + " " + say(x.w) + (x.vi ? "<small>" + esc(x.vi) + "</small>" : "") + "</div>" + (x.ex ? '<div class="wfx">' + hlF(x.ex, x.w) + " " + say(x.ex) + "</div>" : "") + "</div>"; }).join("") + "</td></tr>" : "";
    }).join("");
    var inf = f ? f.inf || [] : [], T = [["tb", "Dạng từ", cnt], ["inf", "Biến thể", inf.length]];
    var first = (T.filter(function (t) { return t[2]; })[0] || T[0])[0];
    var pane = {
      tb: rows ? '<table class="wft">' + rows + "</table>" + (cur ? '<div class="wfsrc">Theo khoá Word form · <a href="#" data-act="wfopen" data-k="' + esc(cur.k) + '">Mở họ từ “' + esc(cur.k) + "” →</a></div>" : "") : "",
      inf: inf.map(function (x) { return '<div class="rr"><span class="wfk">' + (WFL[x.k] || esc(x.k)) + "</span><b>" + esc(x.f) + "</b> " + say(x.f) + "</div>"; }).join("") || (f ? '<div class="rr" style="color:var(--mut)">Không có biến thể (không chia, không số nhiều / so sánh).</div>' : "")
    };
    return '<div class="wfb"><div class="rh">🔤 Word form</div>' + T.map(function (t) { return '<input type="radio" name="gw' + n + '" id="gw' + n + t[0] + '" class="wti wti-' + t[0] + '"' + (t[0] === first ? " checked" : "") + (t[2] ? "" : " disabled") + ">"; }).join("") +
      '<div class="rtabs">' + T.map(function (t) { return '<label for="gw' + n + t[0] + '" class="rtl rtl-' + t[0] + (t[2] ? "" : " off") + '">' + t[1] + "<i>" + t[2] + "</i></label>"; }).join("") + "</div>" +
      T.map(function (t) { return '<div class="rp rp-' + t[0] + '">' + (pane[t[0]] || '<div class="rr" style="color:var(--mut)">Không có.</div>') + "</div>"; }).join("") + "</div>";
  }
  function relN(a) {   // nhận cả dạng cũ (chuỗi) lẫn mới (đối tượng có nghĩa)
    var arr = function (x) { return Array.isArray(x) ? x : []; }, s = function (x) { return typeof x === "string" ? x.trim() : ""; };
    var wv = function (x) { return typeof x === "string" ? { w: x.trim(), vi: "", note: "" } : { w: s(x && x.w), vi: s(x && x.vi), note: s(x && x.note) }; };
    return { syn: arr(a.synonyms).map(wv).filter(function (x) { return x.w; }), ant: arr(a.antonyms).map(wv).filter(function (x) { return x.w; }),
      col: arr(a.collocations).map(function (c) { return typeof c === "string" ? { c: c.trim(), vi: "", ex: "" } : { c: s(c && (c.c || c.w)), vi: s(c && c.vi), ex: s(c && c.ex) }; }).filter(function (c) { return c.c; }),
      fam: arr(a.family).map(function (f) { return { w: s(f && f.w), pos: s(f && f.pos), vi: s(f && f.vi) }; }).filter(function (f) { return f.w; }),
      idi: arr(a.idioms).map(function (x) { return typeof x === "string" ? { i: x.trim(), vi: "", ex: "" } : { i: s(x && (x.i || x.w)), vi: s(x && x.vi), ex: s(x && x.ex) }; }).filter(function (x) { return x.i; }) };
  }
  function rel(a) {   // khối 🔗 Từ liên quan: Đồng nghĩa · Trái nghĩa · Collocation · Thành ngữ · Họ từ — bấm một từ để tra từ đó
    var r = relN(a), n = ++RELN, T = [["syn", "Đồng nghĩa"], ["ant", "Trái nghĩa"], ["col", "Cụm"], ["idi", "Thành ngữ"], ["fam", "Họ từ"]];
    if (!(r.syn.length + r.ant.length + r.col.length + r.fam.length + r.idi.length)) return "";
    var first = (T.filter(function (t) { return r[t[0]].length; })[0] || T[0])[0];
    var lk = function (w) { return '<a class="rw" href="#" data-act="look" data-w="' + esc(w) + '" title="Tra từ này">' + esc(w) + "</a>"; };
    var rows = function (t) {
      if (t === "col") return r.col.map(function (c) { return '<div class="rr"><b>' + esc(c.c) + "</b> " + say(c.c) + (c.vi ? '<span class="rv">— ' + esc(c.vi) + "</span>" : "") + (c.ex ? '<div class="rx">' + esc(c.ex) + "</div>" : "") + "</div>"; }).join("");
      if (t === "idi") return r.idi.map(function (x) { return '<div class="rr"><b>' + esc(x.i) + "</b> " + say(x.i) + (x.vi ? '<span class="rv">— ' + esc(x.vi) + "</span>" : "") + (x.ex ? '<div class="rx">' + esc(x.ex) + "</div>" : "") + "</div>"; }).join("");
      if (t === "fam") return r.fam.map(function (f) { return '<div class="rr">' + pos(f.pos) + " " + lk(f.w) + " " + say(f.w) + (f.vi ? '<span class="rv">' + esc(f.vi) + "</span>" : "") + "</div>"; }).join("");
      return r[t].map(function (x) { return '<div class="rr">' + lk(x.w) + " " + say(x.w) + (x.vi ? '<span class="rv">' + esc(x.vi) + "</span>" : "") + (x.note ? '<span class="rn">· ' + esc(x.note) + "</span>" : "") + "</div>"; }).join("");
    };
    return '<div class="rel"><div class="rh">🔗 Từ liên quan</div>' + T.map(function (t) { return '<input type="radio" name="gr' + n + '" id="gr' + n + t[0] + '" class="rti rti-' + t[0] + '"' + (t[0] === first ? " checked" : "") + (r[t[0]].length ? "" : " disabled") + ">"; }).join("") +
      '<div class="rtabs">' + T.map(function (t) { return '<label for="gr' + n + t[0] + '" class="rtl rtl-' + t[0] + (r[t[0]].length ? "" : " off") + '">' + t[1] + "<i>" + r[t[0]].length + "</i></label>"; }).join("") + "</div>" +
      T.map(function (t) { return '<div class="rp rp-' + t[0] + '">' + (rows(t[0]) || '<div class="rr" style="color:var(--mut)">Không có.</div>') + "</div>"; }).join("") + "</div>";
  }
  function word(r, st) {   // st: { sent: "add"|"due"|"", busy, msg, info }
    var a = r.ai || {}, ss = a.senses || [], s0 = ss[0] || {}, h = r.have, info = st.info || {};
    var cw = a.found === false ? "" : (a.lemma || r.text);   // 13/12/2026: nút mở từ trên Cambridge Dictionary (giống link “Cambridge ↗” trong Sổ)
    var ip = r.tipa || s0.ipa;   // 14/12/2026: chữ bôi đen ở dạng chia → phiên âm của chính chữ đó (nghĩa bên dưới là của dạng gốc)
    var sub = [ip ? esc(ip) + " " + say(r.text) : say(r.text), a.lemma && a.lemma.toLowerCase() !== r.text.toLowerCase() ? "gốc: <b>" + esc(a.lemma) + "</b>" + (r.text.indexOf(" ") < 0 ? ' <a href="#" class="kw" data-act="keepw" title="AI đưa về dạng gốc nhưng ở đây nó là một từ riêng (vd goods ≠ good, building = toà nhà)? Bấm để tra và thêm đúng chữ này">tra đúng chữ “' + esc(r.text) + '”</a>' : "") : "", have(h)].filter(Boolean).join('<span class="dot">·</span>') +
      (cw ? '<a class="camb" href="#" data-act="camb" data-w="' + esc(cw) + '" title="Xem “' + esc(cw) + '” trên Cambridge Dictionary (mở tab mới)">Cambridge ↗</a>' : "");
    var body = head(r.text, sub);
    if (!a.found && a.suggestion) body += '<p class="msg bad" style="margin-top:10px">Không thấy từ này. Có phải <a href="#" data-act="look" data-w="' + esc(a.suggestion) + '">' + esc(a.suggestion) + "</a>?</p>";
    // nghĩa chính: nghĩa trong câu đang đọc; không có câu thì nghĩa phổ biến nhất
    var main = a.context_vi || s0.vi, nm = function (t) { return String(t || "").toLowerCase().replace(/^((một|sự|cái|việc|những|các|nỗi|niềm)\s+)+/, "").trim(); };
    var rest = (a.context_vi ? ss : ss.slice(1)).filter(function (s) { return nm(s.vi) !== nm(main); });   // bỏ nghĩa trùng với nghĩa chính
    var mb = "";   // khối nghĩa: nghĩa chính + các nghĩa khác chung một khung
    if (main) mb += '<div class="main"><div class="mv">' + esc(main) + '</div><div class="ml">' + (a.context_vi ? "nghĩa trong câu bạn đang đọc" : (s0.pos ? esc(POSN[s0.pos] || s0.pos) + " · " : "") + "nghĩa phổ biến nhất") + "</div></div>";
    if (rest.length) mb += '<ul class="ss">' + rest.map(function (s) { return '<li><span class="pos">' + esc(s.pos || "") + "</span><span>" + esc(s.vi) + "</span></li>"; }).join("") + "</ul>";
    if (mb) body += '<div class="cd">' + mb + "</div>";
    if (r.diff && st.sent !== "sense") body += '<div class="diff">⚠ Trong câu này, “' + esc(r.text) + '” mang nghĩa <b>khác</b> với nghĩa sổ của bạn đã ghi.</div>';
    var ex = (a.examples || [])[0];
    if (ex) body += '<div class="ex"><p class="en">' + esc(ex.en) + " " + say(ex.en) + '</p><p class="vi">' + esc(ex.vi) + "</p></div>";
    if (h && h.vi) body += '<p class="nb">📒 Sổ của bạn ghi: ' + esc(h.vi) + "</p>";
    var more = "";
    var defs = ss.filter(function (s) { return s.en; });
    if (defs.length) more += '<div class="mr"><b>Định nghĩa tiếng Anh</b>' + defs.map(function (s) { return '<div><span class="pos">' + esc(s.pos || "") + "</span> " + esc(s.en) + (s.cefr ? ' <span class="en2">(' + esc(s.cefr) + ")</span>" : "") + "</div>"; }).join("") + "</div>";
    if ((a.examples || []).length > 1) more += '<div class="mr"><b>Thêm ví dụ</b>' + a.examples.slice(1, 3).map(function (e) { return "<div><i>" + esc(e.en) + "</i> " + say(e.en) + '<div class="en2">' + esc(e.vi) + "</div></div>"; }).join("") + "</div>";
    if (a.note) more += '<div class="mr"><b>Lưu ý</b>' + esc(a.note) + "</div>";
    if (a.mnemonic) more += '<div class="mr"><b>Mẹo nhớ</b>' + esc(a.mnemonic) + "</div>";
    if (r.full) body += rel(a) + wf(r);
    if (!r.full) body += '<p class="ld"><span class="spin"></span>Đang lấy thêm ví dụ, từ liên quan, word form, mẹo nhớ…</p>';
    else if (more) body += '<details class="more"><summary>Xem thêm: định nghĩa, ví dụ, mẹo nhớ</summary>' + more + "</details>";
    if (r.multi) body += '<p class="sw"><a href="#" data-act="asT">🌐 Không phải cụm từ? Dịch cả câu</a></p>';
    var bar;
    if (st.sent && st.queued) bar = '<span class="msg wait" title="Máy chủ lưu trữ hoặc mạng đang lỗi — extension đã giữ lại và tự gửi lại mỗi phút. Xem ở icon 📒 trên thanh công cụ.">⏳ Chưa gửi được — đã giữ lại, sẽ tự gửi khi Firebase hoạt động lại</span>';
    else if (st.sent === "add") bar = '<span class="msg ok">✓ Đã gửi “' + esc(r.add) + '” vào sổ</span><button class="b" data-act="nb">Mở sổ</button>';
    else if (st.sent === "sense") bar = '<span class="msg ok">✓ Đã thêm nghĩa vào thẻ “' + esc(h.k) + '”</span><button class="b" data-act="nbw" data-w="' + esc(h.k) + '">Xem trong sổ</button>';
    else if (h && r.diff && info.email) bar = '<button class="b p" data-act="sense"' + (st.busy ? " disabled" : "") + '>' + (st.busy ? '<span class="spin"></span>Đang gửi…' : "➕ Thêm nghĩa này vào sổ") + '</button><button class="b" data-act="due" title="Đưa từ này vào ôn hôm nay">🔁 Ôn</button>';
    else if (st.sent === "due") bar = '<span class="msg ok">✓ Đã đưa vào ôn hôm nay</span><button class="b" data-act="nb">Mở sổ</button>';
    else if (h) bar = '<button class="b p" data-act="due"' + (st.busy ? " disabled" : "") + '>🔁 Ôn từ này hôm nay</button><button class="b" data-act="nbw" data-w="' + esc(h.k) + '">Xem trong sổ</button>';
    else if (!info.email) bar = '<button class="b p" data-act="add">➕ Thêm “' + esc(r.add) + '” (mở trang Thêm từ)</button><span class="hint">Đăng nhập trong popup extension để thêm thẳng, không cần mở trang.</span>';
    else bar = '<button class="b p" data-act="add"' + (st.busy || (!a.found && !ss.length) ? " disabled" : "") + ">" + (st.busy ? '<span class="spin"></span>' + (r.full ? "Đang gửi…" : "Đang chuẩn bị đủ thông tin…") : (r.add.length > 22 ? "➕ Thêm cụm này vào sổ" : "➕ Thêm “" + esc(r.add) + "” vào sổ")) + "</button>";
    if (st.msg) bar += '<span class="hint" style="color:var(--bad)">' + esc(st.msg) + "</span>";
    return '<div class="in">' + body + '</div><div class="bar">' + bar + "</div>";
  }
  function qadd(x, st) {   // nút thêm nhanh một từ trong bản dịch: tra đủ phần AI rồi gửi vào sổ
    var q = (st.q || {})[x.w.toLowerCase()];
    if (x.have && !q) return "";   // dòng đã ghi “📒 có trong sổ”
    if (q === "ok") return '<span class="msg ok" title="Đã gửi vào sổ">✓</span>';
    if (q === "wait") return '<span class="msg wait" title="Máy chủ lưu trữ lỗi — đã giữ lại, sẽ tự gửi">⏳</span>';
    if (q === "busy") return '<button class="b" disabled><span class="spin" style="margin:0"></span></button>';
    return '<button class="b" data-act="qadd" data-w="' + esc(x.w) + '" title="' + (st.info && st.info.email ? "Thêm vào sổ" : "Mở trang Thêm từ") + '">➕</button>' + (q && q !== "busy" ? '<span class="msg bad" title="' + esc(q) + '">!</span>' : "");
  }
  function trans(r, st) {
    var ws = r.words.map(function (x) {
      return '<div class="wl"><div class="t"><b data-act="look" data-w="' + esc(x.w) + '" title="Tra kỹ từ này">' + esc(x.w) + "</b> " + (x.pos ? '<span class="pos">' + esc(x.pos) + "</span>" : "") +
        '<span class="m">' + esc(x.vi) + (x.have ? ' <span class="st ' + (x.have.st === "k" ? "ok" : "in") + '">● ' + (x.have.st === "k" ? "đã thuộc" : "có trong sổ") + "</span>" : "") + "</span></div>" +
        '<button class="b" data-act="look" data-w="' + esc(x.w) + '" title="Tra kỹ từ này">🔍</button>' + qadd(x, st) + "</div>";
    }).join("");
    // 10/12/2026: không còn tiêu đề to “Dịch đoạn” — hiện thẳng bản gốc (dài thì thu gọn 4 dòng, có “Xem hết”) rồi bản dịch
    var one = r.text.split(" ").length <= 12, lng = r.text.length > 260;
    return '<div class="in">' + kick((one ? "Dịch câu" : "Dịch đoạn") + " · Anh → Việt") +
      '<div class="tsrc' + (lng ? " clamp" : "") + '"><div class="tl">Bản gốc · EN ' + say(r.text.slice(0, 600)) + '</div><p class="ts">' + esc(r.text) + "</p>" + (lng ? '<button class="lk" data-act="srcmore">Xem hết ▾</button>' : "") + "</div>" +
      '<div class="tr"><div class="tl">Bản dịch · VI</div>' + esc(r.vi) + "</div>" +
      (ws ? '<div class="cd"><div class="wh">Từ đáng học</div>' + ws + "</div>" : "") +
      (r.canPhrase ? '<p class="sw"><a href="#" data-act="asW">📖 Đây là thành ngữ / cụm từ? Tra như một mục từ</a></p>' : "") +
      '</div><div class="bar"><button class="b" data-act="say" data-t="' + esc(r.text.slice(0, 600)) + '">🔊 Nghe đoạn</button><button class="b" data-act="copy">📋 Chép bản dịch</button>' + (st.msg ? '<span class="msg ok">' + esc(st.msg) + "</span>" : "") + "</div>";
  }
  function speak(t, rate) { try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; u.rate = rate || .9; speechSynthesis.speak(u); } catch (e) {} }
  return { CSS: CSS, esc: esc, pre: pre, loading: loading, error: error, word: word, trans: trans, speak: speak };
})();
