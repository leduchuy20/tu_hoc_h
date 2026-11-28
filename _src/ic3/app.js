/* ===== Ôn IC3 Level 2: luyện tập, thi thử, xem đáp án ===== */
const P = "ic3:";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const get = (k, d) => { try { const v = localStorage.getItem(P + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
const set = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) { } };
const BYID = Object.fromEntries(QS.map(q => [q.id, q]));
const TOP = Object.fromEntries(TOPICS.map(t => [t.id, t]));
const TYPE = { one: "1 đáp án", multi: "chọn nhiều", yn: "Đúng / Sai · Có / Không", match: "ghép nối", hot: "bấm chọn vị trí" };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
let ST = get("stat", {}), FLAG = get("flag", {});
/* ---------- hai bộ câu hỏi ---------- */
const T1 = "IC3 LV2 TRAINING 1", T2 = "IC3 LV2 TRAINING 2", T3 = "IC3 LV2 TRAINING 3", T4 = "IC3 LV2 TRAINING 4", T5 = "IC3 LV2 TRAINING 5", T6 = "IC3 LV2 TRAINING 6";
const SETS = {
  bs: { id: "bs", icon: "📚", name: "Training bổ sung", d: "Câu hỏi từ file ghi chú “Note câu hỏi OT IC3_Level 2” (PDF), ảnh chụp đề trong thư mục ic3_lv2 và ảnh chụp phần mềm luyện IIG, bỏ câu trùng, kèm giải thích và ý kiến về các câu chưa chắc." },
  t1: { id: "t1", icon: "🖨️", name: T1, d: "Bộ 45 câu “TRAINING 01” lấy từ video quay màn hình phần mềm luyện, giữ đúng thứ tự trên phần mềm. Nặng về phần cứng (máy in, CPU, GPU, USB, HDMI), cài đặt Windows, lịch Outlook / Google và đám mây." },
  t2: { id: "t2", icon: "✉️", name: T2, d: "Bộ 45 câu “TRAINING 02” lấy từ video quay màn hình phần mềm luyện, giữ đúng thứ tự trên phần mềm. Nặng về email (To / Cc / Bcc), giao tiếp và họp trực tuyến, trợ năng, trình duyệt, cáp mạng, dịch vụ phát trực tuyến." },
  t3: { id: "t3", icon: "🎬", name: T3, d: "Bộ 45 câu “TRAINING 03” lấy từ video quay màn hình phần mềm luyện, giữ đúng thứ tự và cách viết trên phần mềm." },
  t4: { id: "t4", icon: "🎞️", name: T4, d: "Bộ 45 câu “TRAINING 04” lấy từ video quay màn hình phần mềm luyện, giữ đúng thứ tự và cách viết trên phần mềm. Nặng về Word, PowerPoint, Excel và chỉnh sửa ảnh, video." },
  t5: { id: "t5", icon: "📼", name: T5, d: "Bộ 45 câu “TRAINING 05” lấy từ video quay màn hình phần mềm luyện, giữ đúng thứ tự và cách viết trên phần mềm. Nặng về cộng tác trực tuyến, mã hoá, an toàn và sức khoẻ khi dùng máy tính." },
  t6: { id: "t6", icon: "📹", name: T6, d: "Bộ ngắn 11 câu “TRAINING 06” lấy từ video quay màn hình phần mềm luyện, giữ đúng thứ tự trên phần mềm: FOMO, mỏi mắt, tư thế ngồi, webcam, catfishing, mã hoá." }
};
const setOf = q => q.t1 ? "t1" : q.t2 ? "t2" : q.t6 ? "t6" : q.t5 ? "t5" : q.t4 ? "t4" : q.t3 ? "t3" : "bs";
const isTr = k => k !== "bs"; // bộ TRAINING: giữ thứ tự câu như phần mềm
const qsOf = k => { const a = QS.filter(q => setOf(q) === k); return isTr(k) ? a.sort((x, y) => x[k] - y[k]) : a; };
/* chuyển dữ liệu cũ: kết quả thi trước khi tách bộ thuộc Training bổ sung */
if (get("best:bs", null) === null && get("best", null)) { set("best:bs", get("best", null)); set("hist:bs", get("hist", [])); }
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2200); }

/* ---------- thống kê ---------- */
function record(id, ok) {
  const s = ST[id] || { n: 0, ok: 0 }; s.n++; if (ok) s.ok++; s.last = ok ? 1 : 0; s.ts = Date.now(); ST[id] = s; set("stat", ST);
  saveSum();
}
function saveSum() {
  const sum = {}, done = {};
  Object.keys(SETS).forEach(k => { const qs = qsOf(k), ok = qs.filter(q => ST[q.id] && ST[q.id].last === 1).length; sum[k] = { ok, total: qs.length }; done[k] = ok === qs.length; });
  set("sum", sum); set("setdone", done);
}
const isOk = id => ST[id] && ST[id].last === 1, isWrong = id => ST[id] && ST[id].last === 0;

/* ---------- vẽ câu hỏi ---------- */
// state: {sel} theo loại; trả về html. reveal = đã chấm (hiện đúng / sai)
function prep(q) { // thứ tự hiển thị cố định cho một lượt làm
  if (q.type === "one" || q.type === "multi") return { ord: shuffle(q.o.map((_, i) => i)) };
  if (q.type === "match") return { opts: shuffle(q.m.map(x => x[1])) };
  return {};
}
function blank(q) { return q.type === "multi" ? [] : q.type === "yn" || q.type === "match" ? {} : null; }
function answered(q, s) {
  if (q.type === "one" || q.type === "hot") return s != null;
  if (q.type === "multi") return s.length === q.n;
  if (q.type === "yn") return q.it.every((_, i) => s[i]);
  if (q.type === "match") return q.m.every((_, i) => s[i]);
}
function grade(q, s) {
  if (q.type === "one") return s === q.a;
  if (q.type === "multi") return s.length === q.a.length && q.a.every(i => s.includes(i));
  if (q.type === "yn") return q.it.every((x, i) => s[i] === x[1]);
  if (q.type === "match") return q.m.every((x, i) => s[i] === x[1]);
  if (q.type === "hot") return s === q.a;
}
function qHTML(q, lay, s, reveal) {
  let b = "";
  if (q.type === "one" || q.type === "multi") {
    const multi = q.type === "multi";
    b = lay.ord.map(i => { const sel = multi ? s.includes(i) : s === i, corr = multi ? q.a.includes(i) : q.a === i;
      const cls = reveal ? (sel && corr ? "right" : sel ? "wrong" : corr ? "miss" : "") : sel ? "sel" : "";
      return `<button class="opt ${multi ? "sq" : ""} ${cls}" data-o="${i}" ${reveal ? "disabled" : ""}><span class="mk">${reveal ? (corr ? "✓" : sel ? "✗" : "") : sel ? "✓" : ""}</span><span>${esc(q.o[i])}</span></button>`; }).join("");
    if (multi) b = `<p class="muted small" style="margin:0">Chọn đúng ${q.n} đáp án${reveal ? "" : ` · đã chọn ${s.length}/${q.n}`}</p>` + b;
  } else if (q.type === "yn") {
    b = q.it.map((x, i) => `<div class="yn"><div>${esc(x[0])}</div><div class="seg">${q.L.map(l => { const sel = s[i] === l, cls = reveal ? (l === x[1] ? (sel ? "right" : "") : sel ? "wrong" : "") : sel ? "sel" : "";
      return `<button data-y="${i}" data-l="${esc(l)}" class="${cls}" ${reveal ? "disabled" : ""}>${reveal && l === x[1] ? "✓ " : ""}${esc(l)}</button>`; }).join("")}</div></div>`).join("");
  } else if (q.type === "match") {
    // ô chọn tự làm (thay <select>) để lựa chọn dài được xuống dòng, đọc được hết
    const used = {}; q.m.forEach((_, i) => { if (s[i]) used[s[i]] = i + 1; });
    b = q.m.map((x, i) => { const v = s[i], cls = reveal ? (v === x[1] ? "right" : "wrong") : v ? "set" : "", open = !reveal && OPENM === q.id + ":" + i;
      return `<div class="mrow"><div><b>${esc(x[0])}</b></div><div class="mcell"><button class="mpick ${cls} ${open ? "open" : ""}" data-mo="${i}" ${reveal ? "disabled" : ""} aria-expanded="${open}" aria-label="Ghép với: ${esc(x[0])}"><span>${v ? esc(v) : "— chọn —"}</span>${reveal ? "" : `<i aria-hidden="true">${open ? "▴" : "▾"}</i>`}</button>
      ${open ? `<div class="mlist" role="listbox">${lay.opts.map(o => `<button role="option" class="${v === o ? "cur" : ""}" data-mp="${i}" data-v="${esc(o)}" aria-selected="${v === o}">${esc(o)}${used[o] && used[o] !== i + 1 ? `<small>đang ghép ở dòng ${used[o]}</small>` : ""}</button>`).join("")}${v ? `<button class="clr" data-mp="${i}" data-v="">✕ Bỏ chọn</button>` : ""}</div>` : ""}</div>${reveal && v !== x[1] ? `<div class="fix">✓ Đúng: ${esc(x[1])}</div>` : ""}</div>`; }).join("");
  } else if (q.type === "hot") b = q.hot === "attr" ? attrHTML(q, s, reveal) : q.hot === "google" ? googleHTML(q, s, reveal) : q.hot === "word" ? wordHTML(q, s, reveal) : q.hot === "olk" ? olkHTML(q, s, reveal) : calHTML(s, reveal);
  return `<div class="qbox"><div class="qtext">${esc(q.q)}</div><div class="qbody" data-q="${q.id}">${q.fig ? FIG[q.fig] : ""}${b}</div></div>`;
}
function calHTML(s, reveal) {
  const z = (k, t, cls = "") => { const c = reveal ? (k === "repeat" ? "right" : s === k ? "wrong" : "") : s === k ? "sel" : ""; return `<button class="z ${cls} ${c}" data-z="${k}" ${reveal ? "disabled" : ""}>${t}</button>`; };
  return `<p class="muted small" style="margin:0 0 8px">Giao diện mô phỏng cửa sổ sự kiện của lịch Outlook. Bấm vào ô cần chỉnh, rồi bấm Kiểm tra.</p><div class="cal">
  <div class="r"><span class="ic">🎂</span><span class="ttl">Sinh nhật bố</span></div>
  <div class="r"><span class="ic">👥</span>${z("invite", "Mời người dự", "lnk")}<span style="margin-left:auto">${z("options", "Tùy chọn", "lnk")}</span></div>
  <div class="r"><span class="ic">🕓</span>${z("d1", "2022-08-15 📅")}${z("t1", "4:00 CH ⌄")}${z("allday", '<span class="tg"><i></i>Cả ngày</span>', "lnk")}${z("tz", "🌐 Múi giờ", "lnk")}</div>
  <div class="r"><span class="ic"></span>${z("d2", "2022-08-15 📅")}${z("t2", "4:30 CH ⌄")}${z("repeat", "🔁 Không lặp lại ⌄")}</div>
  <div class="r"><span class="ic">📍</span>${z("loc", "Tìm kiếm phòng hoặc vị trí", "lnk")}<span style="margin-left:auto">${z("teams", '<span class="tg"><i></i>Cuộc họp Teams</span>', "lnk")}</span></div>
  <div class="r"><span class="ic">⏰</span>${z("remind", "15 phút trước ⌄")}</div></div>
  ${reveal ? `<div class="menu" aria-label="Menu lặp lại"><div>Không lặp lại</div><div>Hằng ngày</div><div class="pick">✓ Hằng tuần vào Thứ Tư</div><div>Hằng tháng</div><div>Hằng năm</div><div>Tùy chỉnh…</div></div>` : ""}`;
}
function attrHTML(q, s, reveal) {
  const z = (k, t) => { const c = reveal ? (k === q.a ? "right" : s === k ? "wrong" : "") : s === k ? "sel" : ""; return `<button class="z ck ${c}" data-z="${k}" ${reveal ? "disabled" : ""}><i></i>${t}</button>`; };
  return `<p class="muted small" style="margin:0 0 8px">Giao diện mô phỏng hộp thoại Thuộc tính nâng cao (Advanced Attributes) của Windows. Bấm vào ô cần chọn, rồi bấm Kiểm tra.</p><div class="cal dlg">
  <div class="dt"><b>Thuộc tính nâng cao</b><span>✕</span></div>
  <p class="small" style="margin:6px 0 10px">Chọn các cài đặt bạn muốn áp dụng cho thư mục này. Khi bạn nhấp OK hoặc Áp dụng trong hộp thoại Thuộc tính, bạn sẽ được hỏi nếu muốn các thay đổi ảnh hưởng đến tất cả các thư mục con và tệp.</p>
  <fieldset><legend>Thuộc tính lưu trữ và lập chỉ mục</legend>${z("arc", "Thư mục sẵn sàng để lưu trữ")}${z("idx", "Cho phép các tệp trong thư mục này được lập chỉ mục nội dung bên cạnh các thuộc tính tệp")}</fieldset>
  <fieldset><legend>Thuộc tính nén hoặc mã hóa</legend>${z("cmp", "Nén nội dung để tiết kiệm dung lượng đĩa")}<div class="row" style="flex-wrap:nowrap">${z("enc", "Mã hóa nội dung để bảo vệ dữ liệu")}${z("det", "Chi tiết")}</div></fieldset>
  <div class="row" style="justify-content:flex-end;margin-top:10px">${z("ok", "OK")}${z("cancel", "Hủy")}</div></div>`;
}
function googleHTML(q, s, reveal) {
  const z = (k, t, cls = "") => { const c = reveal ? (k === q.a ? "right" : s === k ? "wrong" : "") : s === k ? "sel" : ""; return `<button class="z ${cls} ${c}" data-z="${k}" ${reveal ? "disabled" : ""}>${t}</button>`; };
  return `<p class="muted small" style="margin:0 0 8px">Giao diện mô phỏng trang kết quả Google. Bấm vào nút cần chọn, rồi bấm Kiểm tra.</p><div class="cal gg">
  <div class="row" style="flex-wrap:nowrap"><b class="glogo"><i style="color:#4285f4">G</i><i style="color:#ea4335">o</i><i style="color:#fbbc05">o</i><i style="color:#4285f4">g</i><i style="color:#34a853">l</i><i style="color:#ea4335">e</i></b>${z("box", "chiến tranh năm 1812 <span class=\"muted\">✕ 🎤 🔍</span>", "gbox")}</div>
  <div class="row gtabs">${z("all", "🔍 Tất cả", "lnk")}${z("video", "▶ Video")}${z("img", "🖼 Hình ảnh")}${z("news", "📰 Tin tức")}${z("more", "⋮ Thêm")}<span style="margin-left:auto">${z("tools", "Công cụ")}</span></div>
  <p class="muted small" style="margin:6px 0">Khoảng 572.000 kết quả (0,64 giây)</p>
  <div class="small muted">https://vi.wikipedia.org › wiki › Chiến_tranh_Hoa_Kỳ-…</div>${z("res", "Chiến tranh Hoa Kỳ–Anh Quốc (1812) – Wikipedia tiếng Việt", "lnk gres")}
  <p class="small" style="margin:2px 0 0">Chiến tranh Hoa Kỳ - Anh Quốc, hay thường được biết đến với cái tên <b>Chiến tranh năm 1812</b>, là một cuộc chiến giữa các lực lượng quân đội Hoa Kỳ và quân đội …</p></div>
  ${reveal ? `<div class="menu"><div>Mọi ngôn ngữ ⌄</div><div>Mọi lúc ⌄</div><div class="pick">✓ Năm qua</div></div>` : ""}`;
}
const FIG = {
  chatbox: `<div class="fig"><svg viewBox="0 0 320 150" style="height:auto;width:100%;max-width:420px" role="img" aria-label="Trang web du lịch Paradise Travel: ảnh bãi biển hoàng hôn, dòng chữ Plan Your Vacation với ô tìm kiếm; góc phải có một khung nhỏ màu hồng với ô nhập tin nhắn và nút tròn ở góc dưới"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b4a6b"/><stop offset=".55" stop-color="#f59e0b"/><stop offset="1" stop-color="#1e3a5f"/></linearGradient></defs><rect width="320" height="150" fill="url(#sky)"/><rect width="320" height="16" fill="#fff"/><text x="6" y="11" font-size="7" fill="#db2777">Paradise Travel</text><text x="170" y="11" font-size="6" fill="#555">HOME  NEWS  ABOUT  CONTACT</text><rect x="276" y="4" width="36" height="9" rx="4" fill="#db2777"/><text x="140" y="62" font-size="11" fill="#fff" font-weight="700">Plan Your Vacation</text><rect x="120" y="70" width="110" height="12" rx="2" fill="#fff"/><rect x="230" y="70" width="12" height="12" fill="#db2777"/><rect x="250" y="40" width="64" height="98" rx="3" fill="#fff" stroke="#db2777"/><rect x="250" y="40" width="64" height="11" fill="#db2777"/><text x="254" y="48" font-size="6" fill="#fff">Paradise Travel ✕</text><rect x="254" y="56" width="56" height="8" rx="2" fill="#eee"/><rect x="254" y="122" width="56" height="10" rx="2" fill="#f3f4f6" stroke="#ddd"/><text x="257" y="129" font-size="5" fill="#999">Type your message…</text><circle cx="306" cy="144" r="5" fill="#db2777"/></svg></div>`,
  gcal: `<div class="fig"><svg viewBox="0 0 320 130" style="height:auto;width:100%;max-width:420px" role="img" aria-label="Google Calendar tháng 9 năm 2022: nút Create ở góc trên bên trái, lịch tháng thu nhỏ bên dưới, lưới giờ của các ngày thứ Hai 12, thứ Ba 13, thứ Tư 14 bên phải"><rect width="320" height="130" fill="#fff"/><text x="8" y="16" font-size="10" fill="#444">☰  📅 Calendar</text><rect x="96" y="6" width="30" height="14" rx="3" fill="none" stroke="#bbb"/><text x="101" y="16" font-size="8" fill="#444">Today</text><text x="134" y="16" font-size="9" fill="#444">‹ ›  September 2022</text><rect x="8" y="26" width="58" height="18" rx="9" fill="#fff" stroke="#ccc"/><text x="14" y="38" font-size="9" fill="#222">＋ Create ▾</text><text x="8" y="58" font-size="7" fill="#666">September 2022</text><g font-size="6" fill="#888">${[0,1,2,3,4].map(r => `<text x="8" y="${70 + r * 11}">${["28 29 30 31 1 2 3","4 5 6 7 8 9 10","11 12 13 14 15 16 17","18 19 20 21 22 23 24","25 26 27 28 29 30"][r]}</text>`).join("")}</g><g font-size="7" fill="#666"><text x="100" y="36">GMT+07</text><text x="150" y="30">MON 12</text><text x="215" y="30">TUE 13</text><text x="275" y="30">WED 14</text>${[0,1,2,3,4].map(i => `<text x="100" y="${52 + i * 17}">${10 + i}:00</text><line x1="128" x2="318" y1="${49 + i * 17}" y2="${49 + i * 17}" stroke="#eee"/>`).join("")}</g><line x1="190" x2="190" y1="38" y2="128" stroke="#eee"/><line x1="252" x2="252" y1="38" y2="128" stroke="#eee"/><line x1="128" x2="190" y1="86" y2="86" stroke="#d93025"/></svg></div>`,
  photo2: `<div class="fig"><figure><svg viewBox="0 0 120 80" role="img" aria-label="Hình ảnh 1: nền vàng nhạt, hình tròn xanh dương bên trái, hình vuông đỏ bên phải"><rect width="120" height="80" fill="#fdf3c7"/><circle cx="35" cy="40" r="17" fill="#0ea5e9"/><rect x="70" y="23" width="34" height="34" fill="#dc2626"/></svg><figcaption>Hình ảnh 1</figcaption></figure><span class="arrow">→</span><figure><svg viewBox="0 0 60 80" role="img" aria-label="Hình ảnh 2: nền xám nhạt, chỉ còn hình vuông màu đen"><rect width="60" height="80" fill="#e5e7eb"/><rect x="13" y="23" width="34" height="34" fill="#222"/></svg><figcaption>Hình ảnh 2</figcaption></figure></div>`
};
function olkHTML(q, s, reveal) {
  const z = (k, t) => { const c = reveal ? (k === q.a ? "right" : s === k ? "wrong" : "") : s === k ? "sel" : ""; return `<button class="z ${c}" data-z="${k}" ${reveal ? "disabled" : ""}>${t}</button>`; };
  const grp = (name, items) => `<div class="wg"><div class="wb">${items}</div><small>${name}</small></div>`;
  return `<p class="muted small" style="margin:0 0 8px">Giao diện mô phỏng thẻ Home của lịch Outlook (Calendar). Bấm vào nút cần dùng, rồi bấm Kiểm tra.</p><div class="cal wd">
  <div class="wtabs"><span>File</span><b>Home</b><span>Send / Receive</span><span>Folder</span><span>View</span><span>Help</span></div>
  <div class="wribbon">${grp("New", z("newapp", "New Appointment") + z("newmeet", "New Meeting") + z("newitems", "New Items ⌄"))}${grp("Teams Meeting", z("meetnow", "Meet Now") + z("teams", "New Teams Meeting"))}${grp("Go To", z("today", "Today") + z("next7", "Next 7 Days"))}${grp("Arrange", z("day", "Day") + z("wweek", "Work Week") + z("week", "Week") + z("month", "Month") + z("sched", "Schedule View"))}${grp("Manage Calendars", z("addcal", "＋ Add Calendar ⌄") + z("share", "Share Calendar ⌄"))}${grp("Groups", z("newgrp", "New Group") + z("browse", "Browse Groups"))}${grp("Find", z("search", "Search People") + z("abook", "Address Book"))}</div>
  <div class="wdoc"><b>September 2022</b> · <span class="muted">Sunday … Saturday</span><br><span class="muted small">(lưới lịch tháng)</span></div></div>`;
}
function wordHTML(q, s, reveal) {
  const z = (k, t) => { const c = reveal ? (k === q.a ? "right" : s === k ? "wrong" : "") : s === k ? "sel" : ""; return `<button class="z ${c}" data-z="${k}" ${reveal ? "disabled" : ""}>${t}</button>`; };
  const grp = (name, items) => `<div class="wg"><div class="wb">${items}</div><small>${name}</small></div>`;
  return `<p class="muted small" style="margin:0 0 8px">Giao diện mô phỏng thẻ Review của Word, tài liệu đang có gợi ý sửa (Track Changes). Bấm vào nút cần dùng, rồi bấm Kiểm tra.</p><div class="cal wd">
  <div class="wtabs"><span>File</span><span>Home</span><span>Insert</span><span>Design</span><span>Layout</span><span>References</span><span>Mailings</span><b>Review</b><span>View</span><span>Help</span></div>
  <div class="wribbon">${grp("Proofing", z("spell", "ABC✓<br>Spelling &amp; Grammar") + z("thes", "Thesaurus") + z("wc", "Word Count"))}${grp("Speech", z("read", "A)) Read Aloud"))}${grp("Accessibility", z("acc", "Check Accessibility"))}${grp("Language", z("tr", "Translate") + z("lang", "Language"))}${grp("Comments", z("newc", "New Comment") + z("delc", "Delete"))}${grp("Tracking", z("track", "Track Changes") + z("markup", "All Markup ⌄") + z("pane", "Reviewing Pane ⌄"))}${grp("Changes", z("accept", "✓ Accept") + z("reject", "✕ Reject") + z("prev", "Previous") + z("next", "Next"))}${grp("Compare", z("cmp", "Compare"))}${grp("Protect", z("restrict", "Restrict Editing"))}</div>
  <div class="wdoc">Bài luận của em nói về lợi ích của việc đọc sách. <del>Đọc sách giúp chúng ta rất là nhiều điều.</del> <ins>Đọc sách mở rộng hiểu biết và rèn khả năng tập trung.</ins> Mỗi ngày em dành <del>một ít</del> <ins>ba mươi phút</ins> để đọc.</div></div>`;
}
let OPENM = null, OUTSIDE = null; // ô ghép nối đang mở: "idCâu:dòng"
function bindQ(root, q, getS, setS, onChange) {
  OPENM = null;
  if (OUTSIDE) document.removeEventListener("click", OUTSIDE);
  OUTSIDE = e => { if (OPENM && !e.target.closest("[data-mo],[data-mp]")) { OPENM = null; onChange(); } }; // bấm ra ngoài thì đóng danh sách
  document.addEventListener("click", OUTSIDE);
  root.addEventListener("keydown", e => { if (e.key === "Escape" && OPENM) { OPENM = null; onChange(); } });
  root.addEventListener("click", e => {
    const o = e.target.closest("[data-o]"), y = e.target.closest("[data-y]"), z = e.target.closest("[data-z]"), mo = e.target.closest("[data-mo]"), mp = e.target.closest("[data-mp]");
    let s = getS();
    if (mo && !mo.disabled) { const k = q.id + ":" + mo.dataset.mo; OPENM = OPENM === k ? null : k; onChange(); const el = root.querySelector(`[data-mo="${mo.dataset.mo}"]`); if (el) el.focus(); return; }
    if (mp) { const i = mp.dataset.mp; OPENM = null; setS({ ...s, [i]: mp.dataset.v }); onChange(); const el = root.querySelector(`[data-mo="${i}"]`); if (el) el.focus(); return; }
    if (o && !o.disabled) { const i = +o.dataset.o; if (q.type === "one") s = i; else { s = s.includes(i) ? s.filter(x => x !== i) : s.length < q.n ? [...s, i] : (toast(`Chỉ chọn ${q.n} đáp án: bỏ bớt một đáp án trước`), s); } }
    else if (y && !y.disabled) s = { ...s, [y.dataset.y]: y.dataset.l };
    else if (z && !z.disabled) s = z.dataset.z;
    else return;
    setS(s); onChange();
  });
}
function correctText(q) {
  if (q.type === "one") return esc(q.o[q.a]);
  if (q.type === "multi") return q.a.map(i => esc(q.o[i])).join("<br>");
  if (q.type === "yn") return q.it.map(x => `${esc(x[0])} → <b>${esc(x[1])}</b>`).join("<br>");
  if (q.type === "match") return q.m.map(x => `${esc(x[0])} → <b>${esc(x[1])}</b>`).join("<br>");
  if (q.type === "hot") return q.hot === "attr" ? "Ô <b>Mã hóa nội dung để bảo vệ dữ liệu</b>" : q.hot === "google" ? "Nút <b>Công cụ</b> → Mọi lúc → <b>Năm qua</b>" : q.hot === "word" ? "Nút <b>Accept</b> (nhóm Changes, thẻ Review)" : q.hot === "olk" ? "Nút <b>Share Calendar</b> (nhóm Manage Calendars, thẻ Home)" : "Ô lặp lại “Không lặp lại” → chọn <b>Hằng tuần vào Thứ Tư</b>";
}
const extraHTML = q => `${q.warn ? `<div class="warn"><b>⚠️ Lưu ý:</b> ${esc(q.warn)}</div>` : ""}${q.me ? `<div class="me"><b>💡 Ý kiến của Claude:</b> ${esc(q.me)}</div>` : ""}${q.note ? `<p class="muted small" style="margin:8px 0 0">✔ Xác nhận: ${esc(q.note)}.</p>` : ""}`;
const srcOf = q => typeof q.src === "number" ? "pdf" : /IIG/.test(q.src) ? "iig" : "lv2";
const srcText = q => { const k = setOf(q); if (isTr(k)) return `${SETS[k].name} · câu ${q[k]}` + (q.alsoBs ? " · cũng có trong Training bổ sung" : "");
  return (typeof q.src === "number" ? `Ảnh số ${q.src} trong file PDF` : esc(q.src)) + (q.alsoT1 ? ` · cũng có trong ${T1} (câu ${q.alsoT1})` : "") + (q.alsoT2 ? ` · cũng có trong ${T2} (câu ${q.alsoT2})` : "") + (q.alsoT3 ? ` · cũng có trong ${T3} (câu ${q.alsoT3})` : "") + (q.alsoT4 ? ` · cũng có trong ${T4} (câu ${q.alsoT4})` : "") + (q.alsoT5 ? ` · cũng có trong ${T5} (câu ${q.alsoT5})` : "") + (q.alsoT6 ? ` · cũng có trong ${T6} (câu ${q.alsoT6})` : ""); };
const fbHTML = (q, ok) => `<div class="fb ${ok ? "ok" : "no"}"><b class="h">${ok ? "✅ Chính xác" : "❌ Chưa đúng"}</b>${ok ? "" : `<div class="ans">${correctText(q)}</div>`}<div>${esc(q.why)}</div></div>${extraHTML(q)}`;
const flagBtn = id => `<button class="flag ${FLAG[id] ? "on" : ""}" data-flag="${id}" title="Đánh dấu để ôn lại">${FLAG[id] ? "★ Đã đánh dấu" : "☆ Đánh dấu"}</button>`;
document.addEventListener("click", e => { const f = e.target.closest("[data-flag]"); if (!f) return; const id = f.dataset.flag; if (FLAG[id]) delete FLAG[id]; else FLAG[id] = 1; set("flag", FLAG); f.classList.toggle("on", !!FLAG[id]); f.textContent = FLAG[id] ? "★ Đã đánh dấu" : "☆ Đánh dấu"; });
const pct = (a, b) => b ? a / b * 100 : 0;
const subnav = (k, on) => `<div class="row subnav">${[["", "Tổng quan"], ["hoc/all", "Luyện tập"], ["thi", "Thi thử"], ["xem", "Đáp án"]].map(([r, t]) => `<a class="chip ${on === r.split("/")[0] ? "on" : ""}" href="#/${k}${r ? "/" + r : ""}">${t}</a>`).join("")}</div>`;
const setHead = (k, on) => `<div class="kicker">${SETS[k].icon} ${esc(SETS[k].name)}</div>${subnav(k, on)}`;

/* ---------- trang chủ: chọn bộ ---------- */
function renderLanding() {
  return `<div class="kicker">IC3 Digital Literacy · Level 2</div><h1>Ôn thi IC3 Level 2</h1>
  <p class="lead">Hai bộ câu hỏi tách riêng, mỗi bộ có luyện tập, thi thử, đáp án và tiến độ riêng. Làm như trên phần mềm thi: chọn đáp án, đánh dấu Đúng / Sai, ghép nối, bấm chọn vị trí.</p>
  <div class="grid2">${Object.values(SETS).map(S => { const qs = qsOf(S.id), ok = qs.filter(q => isOk(q.id)).length, wr = qs.filter(q => isWrong(q.id)).length, b = get("best:" + S.id, null);
    return `<div class="card setcard"><div style="font-size:30px">${S.icon}</div><h2 style="margin:.2em 0">${esc(S.name)}</h2><p class="muted small" style="margin:0 0 10px">${S.d}</p>
    <div class="stats"><div><b>${ok}/${qs.length}</b><small>câu đúng</small></div><div><b>${wr}</b><small>câu đang sai</small></div><div><b>${b ? b.pct + "%" : "—"}</b><small>thi thử tốt nhất</small></div></div>
    <div class="bar"><i style="width:${pct(ok, qs.length)}%"></i></div>
    <div class="row" style="margin-top:14px"><a class="btn acc" href="#/${S.id}">Mở bộ này →</a><a class="btn" href="#/${S.id}/hoc/all">▶ Luyện</a><a class="btn" href="#/${S.id}/thi">⏱️ Thi thử</a></div></div>`; }).join("")}</div>
  <p style="margin-top:18px"><a class="btn" href="#/ly-thuyet">📖 Ghi chú lý thuyết</a></p>
  <h2>Ghi chú về tài liệu</h2><div class="card small"><ul style="margin:0;padding-left:20px">
  <li><b>Training bổ sung</b> (${qsOf("bs").length} câu): file PDF (55 ảnh, còn 45 câu sau khi bỏ trùng) 27 ảnh chụp đề trong thư mục ic3_lv2 (thêm 10 câu) và 13 câu từ ảnh chụp phần mềm luyện IIG Việt Nam. Các bản khác nhau của cùng một câu (rắn, header / footer, CPU / GPU, RSI…) được giữ cả, vì đề thi có thể ra bản nào cũng được.</li>
  <li><b>${T1}</b>, <b>${T2}</b>, <b>${T3}</b>, <b>${T4}</b>, <b>${T5}</b> (mỗi bộ 45 câu) và <b>${T6}</b> (11 câu): chép từ video, đúng thứ tự trên phần mềm. Câu trùng nội dung với Training bổ sung (1 câu ở TRAINING 1, 3 câu ở TRAINING 2, 9 câu ở TRAINING 3, 7 câu ở TRAINING 4, 9 câu ở TRAINING 5, 3 câu ở TRAINING 6) vẫn được giữ trong cả hai nơi (theo cách viết của từng nguồn), mỗi bộ chấm và lưu tiến độ riêng.</li>
  <li>Ở các ảnh có chấm điểm (đỏ = chọn sai, xanh = đúng), đáp án ở đây là đáp án ĐÚNG suy ra từ kết quả chấm. Video TRAINING 3 quay ở chế độ xem đáp án nên câu nào cũng thấy đáp án đúng.</li>
  <li>${QS.filter(q => q.warn).length} câu có dấu ⚠️ (đáp án chưa chắc chắn, mâu thuẫn hoặc ảnh không hiện kết quả chấm). Câu có “💡 Ý kiến của Claude” nói nên chọn gì khi thi; câu còn phân vân thì nên hỏi lại giáo viên.</li>
  <li>Tiến độ lưu trên trình duyệt này. Thứ tự lựa chọn được xáo trộn mỗi lần làm để bạn nhớ nội dung, không nhớ vị trí.</li></ul></div>`;
}
/* ---------- trang tổng quan của một bộ ---------- */
function renderSetHome(k) {
  const S = SETS[k], qs = qsOf(k), ok = qs.filter(q => isOk(q.id)).length, wrong = qs.filter(q => isWrong(q.id)).length, seen = qs.filter(q => ST[q.id]).length, best = get("best:" + k, null), nf = qs.filter(q => FLAG[q.id]).length;
  return `${setHead(k, "")}<h1>${esc(S.name)}</h1><p class="lead">${S.d}</p>
  <div class="stats"><div><b>${ok}/${qs.length}</b><small>đúng ở lần làm gần nhất</small></div><div><b>${seen}</b><small>câu đã làm</small></div><div><b>${wrong}</b><small>câu đang sai</small></div><div><b>${best ? best.pct + "%" : "—"}</b><small>thi thử tốt nhất</small></div></div>
  <div class="bar"><i style="width:${pct(ok, qs.length)}%"></i></div>
  <div class="row" style="margin:18px 0"><a class="btn acc" href="#/${k}/hoc/all">▶ ${isTr(k) ? "Luyện theo thứ tự" : "Luyện tất cả"}</a><a class="btn" href="#/${k}/hoc/sai">🔁 Ôn câu sai (${wrong})</a><a class="btn" href="#/${k}/hoc/chua">🆕 Câu chưa làm (${qs.length - seen})</a><a class="btn" href="#/${k}/hoc/flag">★ Đã đánh dấu (${nf})</a><a class="btn" href="#/${k}/thi">⏱️ Thi thử</a></div>
  <h2>Theo chủ đề</h2><div class="grid">${TOPICS.map(t => { const tq = qs.filter(q => q.t === t.id), kk = tq.filter(q => isOk(q.id)).length; if (!tq.length) return "";
    return `<a class="tcard" href="#/${k}/hoc/${t.id}"><span style="font-size:22px">${t.icon}</span><b>${t.t}</b><small>${t.d}</small><small style="margin-top:6px">${kk}/${tq.length} câu đúng</small><div class="bar"><i style="width:${pct(kk, tq.length)}%"></i></div></a>`; }).join("")}</div>`;
}

/* ---------- luyện tập ---------- */
let PR = null;
function pool(k, key) {
  const qs = qsOf(k);
  if (key === "all") return qs.map(q => q.id);
  if (key === "sai") return qs.filter(q => isWrong(q.id)).map(q => q.id);
  if (key === "chua") return qs.filter(q => !ST[q.id]).map(q => q.id);
  if (key === "flag") return qs.filter(q => FLAG[q.id]).map(q => q.id);
  return qs.filter(q => q.t === key).map(q => q.id);
}
const poolName = (k, key) => ({ all: isTr(k) ? "Cả bộ, đúng thứ tự" : "Tất cả câu", sai: "Ôn câu đang sai", chua: "Câu chưa làm", flag: "Câu đã đánh dấu" }[key] || (TOP[key] ? TOP[key].icon + " " + TOP[key].t : key));
function startPractice(k, key, mix) {
  const ids = pool(k, key);
  PR = { set: k, key, ids: mix ? shuffle(ids) : ids, i: 0, mix: !!mix, right: 0, done: 0 };
  newQ();
}
function newQ() { const q = BYID[PR.ids[PR.i]]; if (!q) return; PR.lay = prep(q); PR.s = blank(q); PR.rev = false; PR.ok = null; }
function renderPractice() {
  const k = PR.set, head = `${setHead(k, "hoc")}<div class="row" style="margin:-4px 0 10px"><span class="muted small">Luyện:</span>${["all", "sai", "chua", "flag"].map(x => `<a class="chip ${PR.key === x ? "on" : ""}" href="#/${k}/hoc/${x}">${poolName(k, x)}</a>`).join("")}${TOP[PR.key] ? `<span class="chip on">${poolName(k, PR.key)}</span>` : ""}</div>`;
  if (!PR.ids.length) return `${head}<div class="card">${PR.key === "sai" ? "🎉 Không còn câu nào đang sai." : PR.key === "flag" ? "Chưa đánh dấu câu nào trong bộ này. Bấm ☆ Đánh dấu ở câu muốn ôn lại." : PR.key === "chua" ? "🎉 Bạn đã làm hết các câu của bộ này." : "Không có câu nào ở mục này."} <a href="#/${k}">Về tổng quan bộ</a></div>`;
  if (PR.i >= PR.ids.length) return `${head}<h1>Xong lượt luyện</h1><div class="stats"><div><b>${PR.right}/${PR.done}</b><small>câu đúng lượt này</small></div></div>
    <div class="row"><button class="btn acc" data-act="again">↻ Làm lại (xáo trộn)</button><a class="btn" href="#/${k}/hoc/sai">🔁 Ôn câu sai</a><a class="btn" href="#/${k}">Tổng quan bộ</a></div>`;
  const q = BYID[PR.ids[PR.i]], t = TOP[q.t];
  return `${head}
  <div class="qhead"><span>Câu <b>${PR.i + 1}</b>/${PR.ids.length}${isTr(k) ? ` <span class="muted">(câu ${q[k]} của bộ)</span>` : ""} · đúng ${PR.right}/${PR.done}</span><span><span class="qtag">${t.icon} ${esc(t.t)}</span> <span class="qtag">${TYPE[q.type]}</span></span></div>
  <div class="bar" style="margin-bottom:14px"><i style="width:${pct(PR.i, PR.ids.length)}%"></i></div>
  <div id="qa">${qHTML(q, PR.lay, PR.s, PR.rev)}</div><div id="fb">${PR.rev ? fbHTML(q, PR.ok) : ""}</div>
  <div class="qfoot"><div class="row">${flagBtn(q.id)}<button class="chip ${PR.mix ? "on" : ""}" data-act="mix">🔀 Xáo thứ tự câu</button></div>
  <div class="row"><button class="btn" data-act="prev" ${PR.i ? "" : "disabled"}>← Trước</button>${PR.rev ? `<button class="btn acc" data-act="next">${PR.i + 1 < PR.ids.length ? "Câu tiếp →" : "Xem kết quả"}</button>` : `<button class="btn acc" data-act="check" ${answered(q, PR.s) ? "" : "disabled"}>Kiểm tra</button><button class="btn" data-act="skip">Bỏ qua</button>`}</div></div>`;
}
function mountPractice() {
  const v = $("#view"), q = BYID[PR.ids[PR.i]];
  if (!q || PR.i >= PR.ids.length) return;
  bindQ($("#qa", v), q, () => PR.s, s => PR.s = s, soft => { if (!soft) $("#qa", v).innerHTML = qHTML(q, PR.lay, PR.s, false); const c = $("[data-act=check]", v); if (c) c.disabled = !answered(q, PR.s); });
}

/* ---------- thi thử ---------- */
let EX = null, TICK = null;
function renderExamSetup(k) {
  const hist = get("hist:" + k, []), best = get("best:" + k, null), n = qsOf(k).length;
  const other = EX && !EX.done && EX.set !== k ? `<div class="warn" style="margin:0 0 12px">Bạn đang làm dở bài thi của bộ ${esc(SETS[EX.set].name)}. <a href="#/${EX.set}/thi">Quay lại làm tiếp</a>; bắt đầu bài mới ở đây sẽ huỷ bài đó.</div>` : "";
  return `${setHead(k, "thi")}<h1>Thi thử</h1><p class="lead">${isTr(k) ? "Làm lại nguyên bộ " + n + " câu như trên phần mềm, hoặc xáo thứ tự câu." : `Câu hỏi lấy ngẫu nhiên trong ${n} câu của bộ.`} Không hiện đáp án cho tới khi nộp bài; được quay lại sửa câu trước. Câu sai sau khi nộp sẽ vào mục “Ôn câu sai”.</p>
  ${other}<div class="card">${isTr(k) ? `<b>Thứ tự câu</b><div class="row" style="margin:8px 0 14px"><button class="chip on" data-ord="keep">Đúng thứ tự như phần mềm</button><button class="chip" data-ord="mix">Xáo trộn</button></div>`
    : `<b>Số câu</b><div class="row" style="margin:8px 0 14px">${[15, 30, n].map(x => `<button class="chip ${x === 30 ? "on" : ""}" data-n="${x}">${x === n ? "Tất cả " + x : x} câu</button>`).join("")}</div>`}
  <b>Thời gian</b><div class="row" style="margin:8px 0 14px">${[0, 15, 30, 50].map(m => `<button class="chip ${m === (n < 20 ? 15 : isTr(k) ? 50 : 30) ? "on" : ""}" data-min="${m}">${m ? m + " phút" : "Không giới hạn"}</button>`).join("")}</div>
  <p class="muted small">Thời gian chỉ để tập làm nhanh; hãy xem quy định thời gian của kỳ thi thật do đơn vị tổ chức thông báo.</p>
  <button class="btn acc" data-act="exstart">▶ Bắt đầu</button></div>
  ${best ? `<p>Kết quả tốt nhất: <b>${best.pct}%</b> (${best.ok}/${best.n} câu, ${new Date(best.ts).toLocaleDateString("vi-VN")})</p>` : ""}
  ${hist.length ? `<h2>Các lần thi gần đây</h2><div class="tw"><table><tr><th>Ngày</th><th>Điểm</th><th>Thời gian</th></tr>${hist.slice(0, 8).map(h => `<tr><td>${new Date(h.ts).toLocaleString("vi-VN")}</td><td>${h.ok}/${h.n} (${h.pct}%)</td><td>${Math.floor(h.sec / 60)} phút ${h.sec % 60} giây</td></tr>`).join("")}</table></div>` : ""}`;
}
function startExam(k, n, min, mix) {
  const all = qsOf(k).map(q => q.id), ids = isTr(k) ? (mix ? shuffle(all) : all) : shuffle(all).slice(0, n);
  EX = { set: k, ids, i: 0, lay: {}, s: {}, t0: Date.now(), lim: min * 60, done: false };
  ids.forEach(id => { EX.lay[id] = prep(BYID[id]); EX.s[id] = blank(BYID[id]); });
  clearInterval(TICK); TICK = setInterval(() => { if (!EX || EX.done) return clearInterval(TICK); const el = $("#exTimer"); const left = EX.lim ? EX.lim - Math.floor((Date.now() - EX.t0) / 1000) : null;
    if (left !== null && left <= 0) { finishExam(); if (curSet() === EX.set) route(); toast("Hết giờ: đã tự nộp bài"); return; } if (el) el.textContent = fmtT(left !== null ? left : Math.floor((Date.now() - EX.t0) / 1000)); }, 1000);
}
const fmtT = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
function renderExam() {
  if (EX.done) return renderExamResult();
  const id = EX.ids[EX.i], q = BYID[id], nAns = EX.ids.filter(x => answered(BYID[x], EX.s[x])).length, left = EX.lim ? EX.lim - Math.floor((Date.now() - EX.t0) / 1000) : null;
  return `<div class="qhead"><span class="kicker">${SETS[EX.set].icon} Thi thử · câu ${EX.i + 1}/${EX.ids.length}</span><span>⏱️ <span class="timer" id="exTimer">${fmtT(left !== null ? Math.max(0, left) : Math.floor((Date.now() - EX.t0) / 1000))}</span> · đã làm ${nAns}/${EX.ids.length}</span></div>
  <div class="dots">${EX.ids.map((x, k) => `<button data-go="${k}" class="${k === EX.i ? "cur" : ""} ${answered(BYID[x], EX.s[x]) ? "done" : ""}" aria-label="Câu ${k + 1}">${k + 1}</button>`).join("")}</div>
  <div id="qa">${qHTML(q, EX.lay[id], EX.s[id], false)}</div>
  <div class="qfoot"><div class="row">${flagBtn(id)}</div><div class="row"><button class="btn" data-act="exprev" ${EX.i ? "" : "disabled"}>← Trước</button>${EX.i + 1 < EX.ids.length ? `<button class="btn acc" data-act="exnext">Tiếp →</button>` : ""}<button class="btn" data-act="exsubmit">📤 Nộp bài</button></div></div>`;
}
function mountExam() {
  if (!EX || EX.done || EX.set !== curSet() || curRoute() !== "thi") return;
  const id = EX.ids[EX.i], q = BYID[id];
  bindQ($("#qa"), q, () => EX.s[id], s => EX.s[id] = s, soft => { if (!soft) $("#qa").innerHTML = qHTML(q, EX.lay[id], EX.s[id], false); $$(".dots button")[EX.i].classList.toggle("done", answered(q, EX.s[id])); });
}
function finishExam() {
  EX.done = true; EX.sec = Math.floor((Date.now() - EX.t0) / 1000); clearInterval(TICK);
  EX.res = EX.ids.map(id => { const ok = answered(BYID[id], EX.s[id]) && grade(BYID[id], EX.s[id]); record(id, ok); return ok; });
  const ok = EX.res.filter(Boolean).length, p = Math.round(ok / EX.ids.length * 100), h = { ts: Date.now(), n: EX.ids.length, ok, pct: p, sec: EX.sec }, k = EX.set;
  set("hist:" + k, [h, ...get("hist:" + k, [])].slice(0, 20)); const b = get("best:" + k, null); if (!b || p > b.pct) set("best:" + k, h);
}
function renderExamResult() {
  const ok = EX.res.filter(Boolean).length, p = Math.round(ok / EX.ids.length * 100), k = EX.set;
  return `${setHead(k, "thi")}<h1>${p}% · ${ok}/${EX.ids.length} câu đúng</h1><p class="lead">Thời gian: ${Math.floor(EX.sec / 60)} phút ${EX.sec % 60} giây. Bấm vào từng câu để xem đáp án và giải thích.</p>
  <div class="dots">${EX.ids.map((x, i) => `<button onclick="document.getElementById('r${i}').open=true;document.getElementById('r${i}').scrollIntoView()" class="${EX.res[i] ? "ok" : "no"}">${i + 1}</button>`).join("")}</div>
  <div class="row" style="margin:10px 0 18px"><button class="btn acc" data-act="exreset">↻ Thi lần nữa</button><a class="btn" href="#/${k}/hoc/sai">🔁 Ôn câu sai</a></div>
  ${EX.ids.map((id, i) => { const q = BYID[id]; return `<details class="rv" id="r${i}"><summary>${EX.res[i] ? "✅" : "❌"} Câu ${i + 1}. ${esc(q.q.length > 110 ? q.q.slice(0, 110) + "…" : q.q)}</summary><div class="in">${qHTML(q, EX.lay[id], EX.s[id], true)}${fbHTML(q, EX.res[i])}</div></details>`; }).join("")}`;
}

/* ---------- xem đáp án, lý thuyết ---------- */
let XQ = "", XT = "", XS = "";
function renderReview(k) {
  const qs = qsOf(k), kw = norm(XQ);
  if (XT && !qs.some(q => q.t === XT)) XT = "";
  const list = qs.filter(q => (!XT || q.t === XT) && (k !== "bs" || !XS || srcOf(q) === XS) && (!kw || norm(q.q + " " + (q.o || []).join(" ") + " " + (q.it || []).flat().join(" ") + " " + (q.m || []).flat().join(" ")).includes(kw)));
  return `${setHead(k, "xem")}<h1>Câu hỏi và đáp án</h1><p class="lead">Đọc lướt để ghi nhớ, hoặc tìm một câu bạn vừa gặp.</p>
  <input class="search" id="xq" placeholder="Tìm: macro, Cc, RSI, mã hoá…" value="${esc(XQ)}" aria-label="Tìm câu hỏi">
  <div class="row" style="margin-bottom:8px"><button class="chip ${XT ? "" : "on"}" data-xt="">Mọi chủ đề</button>${TOPICS.filter(t => qs.some(q => q.t === t.id)).map(t => `<button class="chip ${XT === t.id ? "on" : ""}" data-xt="${t.id}">${t.icon} ${esc(t.t)}</button>`).join("")}</div>
  ${k === "bs" ? `<div class="row" style="margin-bottom:8px"><span class="muted small">Nguồn:</span>${[["", "Tất cả"], ["pdf", "File PDF"], ["lv2", "Ảnh ic3_lv2"], ["iig", "Ảnh phần mềm IIG"]].map(([x, t]) => `<button class="chip ${XS === x ? "on" : ""}" data-xs="${x}">${t}</button>`).join("")}</div>` : ""}
  <p class="muted small">${list.length} câu</p>
  ${list.map(q => `<details class="rv"><summary>${isTr(k) ? `<span class="muted">${q[k]}.</span> ` : ""}${q.warn ? "⚠️ " : ""}${isOk(q.id) ? "✅ " : isWrong(q.id) ? "❌ " : ""}${esc(q.q)}</summary><div class="in"><span class="qtag">${TYPE[q.type]}</span><div class="ans" style="margin-top:8px">${correctText(q)}</div><p style="margin:.4em 0 0">${esc(q.why)}</p>${extraHTML(q)}<p class="muted small" style="margin:.5em 0 0">Nguồn: ${srcText(q)} · ${flagBtn(q.id)}</p></div></details>`).join("")}`;
}
function renderNotes() {
  return `<div class="kicker">Lý thuyết</div><h1>Ghi chú lý thuyết</h1><p class="lead">Phần chữ trong tài liệu của bạn (giấy phép Creative Commons, WAV / WMA) cùng vài bảng tóm tắt cho các câu hay nhầm.</p>
  ${NOTES.map(n => `<div class="card" style="margin:14px 0"><h2 style="margin-top:0">${n.t}</h2>${n.h}</div>`).join("")}`;
}

/* ---------- điều hướng: #/ · #/<bộ>[/hoc/<mục>|/thi|/xem] · #/ly-thuyet ---------- */
const parts = () => location.hash.replace(/^#\/?/, "").split("/");
const curSet = () => SETS[parts()[0]] ? parts()[0] : null;
const curRoute = () => curSet() ? parts()[1] || "" : parts()[0];
function route() {
  let [r, a, b] = parts(); const v = $("#view");
  if (r === "hoc" || r === "thi" || r === "xem") { location.replace("#/bs/" + [r, a].filter(Boolean).join("/")); return; } // đường dẫn cũ trước khi tách bộ
  if (EX && EX.done && !(r === EX.set && a === "thi")) EX = null; // bài đã nộp: rời trang kết quả thì lần sau mở trang cài đặt
  $$(".nav a").forEach(x => x.classList.toggle("on", x.dataset.r === (SETS[r] ? r : r || "")));
  if (SETS[r]) {
    if (a === "hoc") { const key = b || "all"; if (!PR || PR.set !== r || PR.key !== key || PREV !== r + "/hoc") startPractice(r, key, false); v.innerHTML = renderPractice(); mountPractice(); document.title = SETS[r].name + " · " + poolName(r, key) + " – Ôn IC3"; }
    else if (a === "thi") { v.innerHTML = EX && EX.set === r ? renderExam() : renderExamSetup(r); mountExam(); document.title = "Thi thử · " + SETS[r].name + " – Ôn IC3"; }
    else if (a === "xem") { v.innerHTML = renderReview(r); document.title = "Đáp án · " + SETS[r].name + " – Ôn IC3"; }
    else { v.innerHTML = renderSetHome(r); document.title = SETS[r].name + " – Ôn IC3"; }
  }
  else if (r === "ly-thuyet") { v.innerHTML = renderNotes(); document.title = "Lý thuyết – Ôn IC3"; }
  else { v.innerHTML = renderLanding(); document.title = "Ôn IC3 Level 2"; }
  PREV = SETS[r] ? r + "/" + (a || "") : r || "";
  try { localStorage.setItem(P + "last", JSON.stringify(location.hash || "#/")); } catch (e) { }
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]");
  const ch = e.target.closest(".card [data-n], .card [data-min], .card [data-ord]"); if (ch) { const k = ch.dataset.n ? "n" : ch.dataset.min != null ? "min" : "ord"; $$(`.card [data-${k}]`).forEach(x => x.classList.toggle("on", x === ch)); return; }
  const go = e.target.closest("[data-go]"); if (go && EX && !EX.done) { EX.i = +go.dataset.go; route(); return; }
  const xt = e.target.closest("[data-xt]"); if (xt) { XT = xt.dataset.xt; route(); return; }
  const xs = e.target.closest("[data-xs]"); if (xs) { XS = xs.dataset.xs; route(); return; }
  if (!b) return; const act = b.dataset.act;
  if (act === "check") { const q = BYID[PR.ids[PR.i]]; PR.ok = grade(q, PR.s); PR.rev = true; PR.done++; if (PR.ok) PR.right++; record(q.id, PR.ok); route(); $("#fb").scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  else if (act === "next" || act === "skip") { PR.i++; newQ(); route(); scrollTo(0, 0); }
  else if (act === "prev") { PR.i = Math.max(0, PR.i - 1); newQ(); route(); }
  else if (act === "again") { startPractice(PR.set, PR.key, true); route(); }
  else if (act === "mix") { const cur = PR.ids[PR.i]; PR.mix = !PR.mix; PR.ids = PR.mix ? [cur, ...shuffle(PR.ids.filter(x => x !== cur))] : pool(PR.set, PR.key); PR.i = PR.ids.indexOf(cur); route(); }
  else if (act === "exstart") { const k = curSet(), n = +($(".card [data-n].on") || {}).dataset?.n || 30, m = +($(".card [data-min].on") || {}).dataset?.min, mix = ($(".card [data-ord].on") || {}).dataset?.ord === "mix"; startExam(k, n, isNaN(m) ? 30 : m, mix); route(); }
  else if (act === "exnext") { EX.i++; route(); scrollTo(0, 0); }
  else if (act === "exprev") { EX.i--; route(); }
  else if (act === "exsubmit") { const left = EX.ids.filter(x => !answered(BYID[x], EX.s[x])).length; if (left && !confirm(`Còn ${left} câu chưa làm. Vẫn nộp bài?`)) return; finishExam(); route(); scrollTo(0, 0); }
  else if (act === "exreset") { EX = null; route(); scrollTo(0, 0); }
});
let PREV = null;
window.addEventListener("hashchange", () => route());
document.addEventListener("input", e => { if (e.target.id === "xq") { XQ = e.target.value; const p = e.target.selectionStart; route(); const i = $("#xq"); i.focus(); i.setSelectionRange(p, p); } });
saveSum();
/* chế độ tối */
const applyDark = d => { document.body.classList.toggle("dark", d); $("#themeBtn").textContent = d ? "☀️" : "🌙"; };
applyDark(get("dark", matchMedia("(prefers-color-scheme: dark)").matches));
$("#themeBtn").onclick = () => { const d = !document.body.classList.contains("dark"); set("dark", d); applyDark(d); };
window.addEventListener("storage", e => { if (e.key && e.key.startsWith(P)) { ST = get("stat", {}); FLAG = get("flag", {}); } });
route();
