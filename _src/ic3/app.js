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
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2200); }

/* ---------- thống kê ---------- */
function record(id, ok) {
  const s = ST[id] || { n: 0, ok: 0 }; s.n++; if (ok) s.ok++; s.last = ok ? 1 : 0; s.ts = Date.now(); ST[id] = s; set("stat", ST);
  const td = {}; TOPICS.forEach(t => { td[t.id] = QS.filter(q => q.t === t.id).every(q => ST[q.id] && ST[q.id].last === 1); });
  set("topicdone", td); set("sum", { ok: QS.filter(q => ST[q.id] && ST[q.id].last === 1).length, total: QS.length });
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
    b = q.m.map((x, i) => { const v = s[i], cls = reveal ? (v === x[1] ? "right" : "wrong") : "";
      return `<div class="mrow"><div><b>${esc(x[0])}</b></div><div><select data-m="${i}" class="${cls}" ${reveal ? "disabled" : ""} aria-label="Ghép với: ${esc(x[0])}"><option value="">— chọn —</option>${lay.opts.map(o => `<option ${v === o ? "selected" : ""}>${esc(o)}</option>`).join("")}</select></div>${reveal && v !== x[1] ? `<div class="fix">✓ Đúng: ${esc(x[1])}</div>` : ""}</div>`; }).join("");
  } else if (q.type === "hot") b = q.hot === "attr" ? attrHTML(q, s, reveal) : calHTML(s, reveal);
  return `<div class="qbox"><div class="qtext">${esc(q.q)}</div><div class="qbody" data-q="${q.id}">${b}</div></div>`;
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
function bindQ(root, q, getS, setS, onChange) {
  root.addEventListener("click", e => {
    const o = e.target.closest("[data-o]"), y = e.target.closest("[data-y]"), z = e.target.closest("[data-z]");
    let s = getS();
    if (o && !o.disabled) { const i = +o.dataset.o; if (q.type === "one") s = i; else { s = s.includes(i) ? s.filter(x => x !== i) : s.length < q.n ? [...s, i] : (toast(`Chỉ chọn ${q.n} đáp án: bỏ bớt một đáp án trước`), s); } }
    else if (y && !y.disabled) s = { ...s, [y.dataset.y]: y.dataset.l };
    else if (z && !z.disabled) s = z.dataset.z;
    else return;
    setS(s); onChange();
  });
  root.addEventListener("change", e => { const m = e.target.closest("[data-m]"); if (m) { setS({ ...getS(), [m.dataset.m]: m.value }); onChange(true); } });
}
function correctText(q) {
  if (q.type === "one") return esc(q.o[q.a]);
  if (q.type === "multi") return q.a.map(i => esc(q.o[i])).join("<br>");
  if (q.type === "yn") return q.it.map(x => `${esc(x[0])} → <b>${esc(x[1])}</b>`).join("<br>");
  if (q.type === "match") return q.m.map(x => `${esc(x[0])} → <b>${esc(x[1])}</b>`).join("<br>");
  if (q.type === "hot") return q.hot === "attr" ? "Ô <b>Mã hóa nội dung để bảo vệ dữ liệu</b>" : "Ô lặp lại “Không lặp lại” → chọn <b>Hằng tuần vào Thứ Tư</b>";
}
const extraHTML = q => `${q.warn ? `<div class="warn"><b>⚠️ Lưu ý:</b> ${esc(q.warn)}</div>` : ""}${q.me ? `<div class="me"><b>💡 Ý kiến của Claude:</b> ${esc(q.me)}</div>` : ""}${q.note ? `<p class="muted small" style="margin:8px 0 0">✔ Xác nhận: ${esc(q.note)}.</p>` : ""}`;
const srcText = q => typeof q.src === "number" ? `Ảnh số ${q.src} trong file PDF` : esc(q.src);
const fbHTML = (q, ok) => `<div class="fb ${ok ? "ok" : "no"}"><b class="h">${ok ? "✅ Chính xác" : "❌ Chưa đúng"}</b>${ok ? "" : `<div class="ans">${correctText(q)}</div>`}<div>${esc(q.why)}</div></div>${extraHTML(q)}`;
const flagBtn = id => `<button class="flag ${FLAG[id] ? "on" : ""}" data-flag="${id}" title="Đánh dấu để ôn lại">${FLAG[id] ? "★ Đã đánh dấu" : "☆ Đánh dấu"}</button>`;
document.addEventListener("click", e => { const f = e.target.closest("[data-flag]"); if (!f) return; const id = f.dataset.flag; if (FLAG[id]) delete FLAG[id]; else FLAG[id] = 1; set("flag", FLAG); f.classList.toggle("on", !!FLAG[id]); f.textContent = FLAG[id] ? "★ Đã đánh dấu" : "☆ Đánh dấu"; });

/* ---------- trang chủ ---------- */
function renderHome() {
  const ok = QS.filter(q => isOk(q.id)).length, wrong = QS.filter(q => isWrong(q.id)).length, seen = QS.filter(q => ST[q.id]).length, best = get("best", null), nf = Object.keys(FLAG).length;
  return `<div class="kicker">IC3 Digital Literacy · Level 2</div><h1>Ôn ${QS.length} câu hỏi IC3</h1>
  <p class="lead">Chép lại từ file ghi chú “Note câu hỏi OT IC3_Level 2” và các ảnh chụp đề trong thư mục ic3_lv2 của bạn, bỏ câu trùng, kèm giải thích vì sao đúng. Làm như trên phần mềm thi: chọn đáp án, đánh dấu Đúng / Sai, ghép nối, bấm chọn vị trí.</p>
  <div class="stats"><div><b>${ok}/${QS.length}</b><small>đúng ở lần làm gần nhất</small></div><div><b>${seen}</b><small>câu đã làm</small></div><div><b>${wrong}</b><small>câu đang sai</small></div><div><b>${best ? best.pct + "%" : "—"}</b><small>thi thử tốt nhất</small></div></div>
  <div class="bar"><i style="width:${ok / QS.length * 100}%"></i></div>
  <div class="row" style="margin:18px 0"><a class="btn acc" href="#/hoc/all">▶ Luyện tất cả</a><a class="btn" href="#/hoc/sai">🔁 Ôn câu sai (${wrong})</a><a class="btn" href="#/hoc/chua">🆕 Câu chưa làm (${QS.length - seen})</a><a class="btn" href="#/hoc/flag">★ Đã đánh dấu (${nf})</a><a class="btn" href="#/thi">⏱️ Thi thử</a></div>
  <h2>Theo chủ đề</h2><div class="grid">${TOPICS.map(t => { const qs = QS.filter(q => q.t === t.id), k = qs.filter(q => isOk(q.id)).length;
    return `<a class="tcard" href="#/hoc/${t.id}"><span style="font-size:22px">${t.icon}</span><b>${t.t}</b><small>${t.d}</small><small style="margin-top:6px">${k}/${qs.length} câu đúng</small><div class="bar"><i style="width:${k / qs.length * 100}%"></i></div></a>`; }).join("")}</div>
  <h2>Ghi chú về tài liệu</h2><div class="card small"><ul style="margin:0;padding-left:20px">
  <li>File PDF có 55 ảnh chụp (còn 45 câu sau khi bỏ trùng); thư mục ic3_lv2 có thêm 27 ảnh, trong đó 10 câu mới hoặc bản khác của câu cũ, phần còn lại trùng và giúp xác nhận đáp án. Tổng ${QS.length} câu. Các bản khác nhau của cùng một câu (rắn, header / footer, CPU / GPU, RSI…) được giữ cả, vì đề thi có thể ra bản nào cũng được.</li>
  <li>Ở các ảnh có chấm điểm (đỏ = chọn sai, xanh = đúng), đáp án ở đây là đáp án ĐÚNG suy ra từ kết quả chấm, không phải lựa chọn sai trong ảnh.</li>
  <li>${QS.filter(q => q.warn).length} câu có dấu ⚠️: đáp án trong tài liệu chưa chắc chắn, mâu thuẫn hoặc ảnh không hiện kết quả chấm. Mỗi câu có phần “💡 Ý kiến của Claude” nói nên chọn gì khi thi; với câu còn phân vân, nên hỏi lại giáo viên.</li>
  <li>Tiến độ lưu trên trình duyệt này. Thứ tự lựa chọn được xáo trộn mỗi lần làm để bạn nhớ nội dung, không nhớ vị trí.</li></ul></div>`;
}

/* ---------- luyện tập ---------- */
let PR = null;
function pool(key) {
  if (key === "all") return QS.map(q => q.id);
  if (key === "sai") return QS.filter(q => isWrong(q.id)).map(q => q.id);
  if (key === "chua") return QS.filter(q => !ST[q.id]).map(q => q.id);
  if (key === "flag") return QS.filter(q => FLAG[q.id]).map(q => q.id);
  return QS.filter(q => q.t === key).map(q => q.id);
}
const poolName = k => ({ all: "Tất cả câu", sai: "Ôn câu đang sai", chua: "Câu chưa làm", flag: "Câu đã đánh dấu" }[k] || (TOP[k] ? TOP[k].icon + " " + TOP[k].t : k));
function startPractice(key, mix) {
  const ids = pool(key);
  PR = { key, ids: mix ? shuffle(ids) : ids, i: 0, mix: !!mix, right: 0, done: 0 };
  newQ();
}
function newQ() { const q = BYID[PR.ids[PR.i]]; if (!q) return; PR.lay = prep(q); PR.s = blank(q); PR.rev = false; PR.ok = null; }
function renderPractice() {
  if (!PR.ids.length) return `<div class="kicker">Luyện tập</div><h1>${esc(poolName(PR.key))}</h1><div class="card">${PR.key === "sai" ? "🎉 Không còn câu nào đang sai." : PR.key === "flag" ? "Chưa đánh dấu câu nào. Bấm ☆ Đánh dấu ở câu muốn ôn lại." : "Không có câu nào ở mục này."} <a href="#/">Về trang chủ</a></div>`;
  if (PR.i >= PR.ids.length) return `<div class="kicker">Luyện tập · ${esc(poolName(PR.key))}</div><h1>Xong lượt luyện</h1><div class="stats"><div><b>${PR.right}/${PR.done}</b><small>câu đúng lượt này</small></div></div>
    <div class="row"><button class="btn acc" data-act="again">↻ Làm lại (xáo trộn)</button><a class="btn" href="#/hoc/sai">🔁 Ôn câu sai</a><a class="btn" href="#/">Trang chủ</a></div>`;
  const q = BYID[PR.ids[PR.i]], t = TOP[q.t];
  return `<div class="kicker">Luyện tập · ${esc(poolName(PR.key))}</div>
  <div class="qhead"><span>Câu <b>${PR.i + 1}</b>/${PR.ids.length} · đúng ${PR.right}/${PR.done}</span><span><span class="qtag">${t.icon} ${esc(t.t)}</span> <span class="qtag">${TYPE[q.type]}</span></span></div>
  <div class="bar" style="margin-bottom:14px"><i style="width:${PR.i / PR.ids.length * 100}%"></i></div>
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
function renderExamSetup() {
  const hist = get("hist", []), best = get("best", null);
  return `<div class="kicker">Thi thử</div><h1>Làm bài như thi thật</h1><p class="lead">Câu hỏi lấy ngẫu nhiên từ mọi chủ đề. Không hiện đáp án cho tới khi nộp bài; được quay lại sửa câu trước. Câu sai sau khi nộp sẽ vào mục “Ôn câu sai”.</p>
  <div class="card"><b>Số câu</b><div class="row" style="margin:8px 0 14px">${[15, 30, QS.length].map(n => `<button class="chip ${n === 30 ? "on" : ""}" data-n="${n}">${n === QS.length ? "Tất cả " + n : n} câu</button>`).join("")}</div>
  <b>Thời gian</b><div class="row" style="margin:8px 0 14px">${[0, 15, 30, 50].map(m => `<button class="chip ${m === 30 ? "on" : ""}" data-min="${m}">${m ? m + " phút" : "Không giới hạn"}</button>`).join("")}</div>
  <p class="muted small">Thời gian chỉ để tập làm nhanh; hãy xem quy định thời gian của kỳ thi thật do đơn vị tổ chức thông báo.</p>
  <button class="btn acc" data-act="exstart">▶ Bắt đầu</button></div>
  ${best ? `<p>Kết quả tốt nhất: <b>${best.pct}%</b> (${best.ok}/${best.n} câu, ${new Date(best.ts).toLocaleDateString("vi-VN")})</p>` : ""}
  ${hist.length ? `<h2>Các lần thi gần đây</h2><div class="tw"><table><tr><th>Ngày</th><th>Điểm</th><th>Thời gian</th></tr>${hist.slice(0, 8).map(h => `<tr><td>${new Date(h.ts).toLocaleString("vi-VN")}</td><td>${h.ok}/${h.n} (${h.pct}%)</td><td>${Math.floor(h.sec / 60)} phút ${h.sec % 60} giây</td></tr>`).join("")}</table></div>` : ""}`;
}
function startExam(n, min) {
  const ids = shuffle(QS.map(q => q.id)).slice(0, n);
  EX = { ids, i: 0, lay: {}, s: {}, t0: Date.now(), lim: min * 60, done: false };
  ids.forEach(id => { EX.lay[id] = prep(BYID[id]); EX.s[id] = blank(BYID[id]); });
  clearInterval(TICK); TICK = setInterval(() => { if (!EX || EX.done) return clearInterval(TICK); const el = $("#exTimer"); if (!el) return; const left = EX.lim ? EX.lim - Math.floor((Date.now() - EX.t0) / 1000) : null;
    if (left !== null && left <= 0) { finishExam(); route(); toast("Hết giờ: đã tự nộp bài"); return; } el.textContent = fmtT(left !== null ? left : Math.floor((Date.now() - EX.t0) / 1000)); }, 1000);
}
const fmtT = s => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
function renderExam() {
  if (EX.done) return renderExamResult();
  const id = EX.ids[EX.i], q = BYID[id], nAns = EX.ids.filter(x => answered(BYID[x], EX.s[x])).length, left = EX.lim ? EX.lim - Math.floor((Date.now() - EX.t0) / 1000) : null;
  return `<div class="qhead"><span class="kicker">Thi thử · câu ${EX.i + 1}/${EX.ids.length}</span><span>⏱️ <span class="timer" id="exTimer">${fmtT(left !== null ? Math.max(0, left) : Math.floor((Date.now() - EX.t0) / 1000))}</span> · đã làm ${nAns}/${EX.ids.length}</span></div>
  <div class="dots">${EX.ids.map((x, k) => `<button data-go="${k}" class="${k === EX.i ? "cur" : ""} ${answered(BYID[x], EX.s[x]) ? "done" : ""}" aria-label="Câu ${k + 1}">${k + 1}</button>`).join("")}</div>
  <div id="qa">${qHTML(q, EX.lay[id], EX.s[id], false)}</div>
  <div class="qfoot"><div class="row">${flagBtn(id)}</div><div class="row"><button class="btn" data-act="exprev" ${EX.i ? "" : "disabled"}>← Trước</button>${EX.i + 1 < EX.ids.length ? `<button class="btn acc" data-act="exnext">Tiếp →</button>` : ""}<button class="btn" data-act="exsubmit">📤 Nộp bài</button></div></div>`;
}
function mountExam() {
  if (!EX || EX.done) return;
  const id = EX.ids[EX.i], q = BYID[id];
  bindQ($("#qa"), q, () => EX.s[id], s => EX.s[id] = s, soft => { if (!soft) $("#qa").innerHTML = qHTML(q, EX.lay[id], EX.s[id], false); $$(".dots button")[EX.i].classList.toggle("done", answered(q, EX.s[id])); });
}
function finishExam() {
  EX.done = true; EX.sec = Math.floor((Date.now() - EX.t0) / 1000); clearInterval(TICK);
  EX.res = EX.ids.map(id => { const ok = answered(BYID[id], EX.s[id]) && grade(BYID[id], EX.s[id]); record(id, ok); return ok; });
  const ok = EX.res.filter(Boolean).length, pct = Math.round(ok / EX.ids.length * 100), h = { ts: Date.now(), n: EX.ids.length, ok, pct, sec: EX.sec };
  set("hist", [h, ...get("hist", [])].slice(0, 20)); const b = get("best", null); if (!b || pct > b.pct) set("best", h);
}
function renderExamResult() {
  const ok = EX.res.filter(Boolean).length, pct = Math.round(ok / EX.ids.length * 100);
  return `<div class="kicker">Kết quả thi thử</div><h1>${pct}% · ${ok}/${EX.ids.length} câu đúng</h1><p class="lead">Thời gian: ${Math.floor(EX.sec / 60)} phút ${EX.sec % 60} giây. Bấm vào từng câu để xem đáp án và giải thích.</p>
  <div class="dots">${EX.ids.map((x, k) => `<button onclick="document.getElementById('r${k}').open=true;document.getElementById('r${k}').scrollIntoView()" class="${EX.res[k] ? "ok" : "no"}">${k + 1}</button>`).join("")}</div>
  <div class="row" style="margin:10px 0 18px"><button class="btn acc" data-act="exreset">↻ Thi lần nữa</button><a class="btn" href="#/hoc/sai">🔁 Ôn câu sai</a></div>
  ${EX.ids.map((id, k) => { const q = BYID[id]; return `<details class="rv" id="r${k}"><summary>${EX.res[k] ? "✅" : "❌"} Câu ${k + 1}. ${esc(q.q.length > 110 ? q.q.slice(0, 110) + "…" : q.q)}</summary><div class="in">${qHTML(q, EX.lay[id], EX.s[id], true)}${fbHTML(q, EX.res[k])}</div></details>`; }).join("")}`;
}

/* ---------- xem đáp án, lý thuyết ---------- */
let XQ = "", XT = "";
function renderReview() {
  const k = norm(XQ), list = QS.filter(q => (!XT || q.t === XT) && (!k || norm(q.q + " " + (q.o || []).join(" ") + " " + (q.it || []).flat().join(" ") + " " + (q.m || []).flat().join(" ")).includes(k)));
  return `<div class="kicker">Xem đáp án</div><h1>Tất cả câu hỏi và đáp án</h1><p class="lead">Đọc lướt để ghi nhớ, hoặc tìm một câu bạn vừa gặp.</p>
  <input class="search" id="xq" placeholder="Tìm: macro, Cc, RSI, mã hoá…" value="${esc(XQ)}" aria-label="Tìm câu hỏi">
  <div class="row" style="margin-bottom:8px"><button class="chip ${XT ? "" : "on"}" data-xt="">Tất cả</button>${TOPICS.map(t => `<button class="chip ${XT === t.id ? "on" : ""}" data-xt="${t.id}">${t.icon} ${esc(t.t)}</button>`).join("")}</div>
  <p class="muted small">${list.length} câu</p>
  ${list.map(q => `<details class="rv"><summary>${q.warn ? "⚠️ " : ""}${isOk(q.id) ? "✅ " : isWrong(q.id) ? "❌ " : ""}${esc(q.q)}</summary><div class="in"><span class="qtag">${TYPE[q.type]}</span><div class="ans" style="margin-top:8px">${correctText(q)}</div><p style="margin:.4em 0 0">${esc(q.why)}</p>${extraHTML(q)}<p class="muted small" style="margin:.5em 0 0">Nguồn: ${srcText(q)} · ${flagBtn(q.id)}</p></div></details>`).join("")}`;
}
function renderNotes() {
  return `<div class="kicker">Lý thuyết</div><h1>Ghi chú lý thuyết</h1><p class="lead">Phần chữ trong tài liệu của bạn (giấy phép Creative Commons, WAV / WMA) cùng vài bảng tóm tắt cho các câu hay nhầm.</p>
  ${NOTES.map(n => `<div class="card" style="margin:14px 0"><h2 style="margin-top:0">${n.t}</h2>${n.h}</div>`).join("")}`;
}

/* ---------- điều hướng ---------- */
function route() {
  const h = location.hash.replace(/^#\/?/, ""), [r, a] = h.split("/"), v = $("#view");
  $$(".nav a").forEach(x => x.classList.toggle("on", x.dataset.r === (r || "")));
  if (r !== "thi" && EX && EX.done) EX = null; // bài đã nộp: rời trang kết quả thì lần sau mở trang cài đặt; bài đang làm thì giữ
  if (r === "hoc") { const key = a || "all"; if (!PR || PR.key !== key || PREV !== "hoc") startPractice(key, false); v.innerHTML = renderPractice(); mountPractice(); document.title = poolName(key) + " – Ôn IC3"; }
  else if (r === "thi") { v.innerHTML = EX ? renderExam() : renderExamSetup(); mountExam(); document.title = "Thi thử – Ôn IC3"; }
  else if (r === "xem") { v.innerHTML = renderReview(); document.title = "Đáp án – Ôn IC3"; }
  else if (r === "ly-thuyet") { v.innerHTML = renderNotes(); document.title = "Lý thuyết – Ôn IC3"; }
  else { v.innerHTML = renderHome(); document.title = "Ôn IC3 Level 2"; }
  PREV = r || "";
  try { localStorage.setItem(P + "last", JSON.stringify(location.hash || "#/")); } catch (e) { }
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"), v = $("#view");
  const ch = e.target.closest(".card [data-n], .card [data-min]"); if (ch) { $$(`.card [data-${ch.dataset.n ? "n" : "min"}]`).forEach(x => x.classList.toggle("on", x === ch)); return; }
  const go = e.target.closest("[data-go]"); if (go && EX && !EX.done) { EX.i = +go.dataset.go; route(); return; }
  const xt = e.target.closest("[data-xt]"); if (xt) { XT = xt.dataset.xt; route(); return; }
  if (!b) return; const act = b.dataset.act;
  if (act === "check") { const q = BYID[PR.ids[PR.i]]; PR.ok = grade(q, PR.s); PR.rev = true; PR.done++; if (PR.ok) PR.right++; record(q.id, PR.ok); route(); $("#fb").scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  else if (act === "next" || act === "skip") { PR.i++; newQ(); route(); scrollTo(0, 0); }
  else if (act === "prev") { PR.i = Math.max(0, PR.i - 1); newQ(); route(); }
  else if (act === "again") { startPractice(PR.key, true); route(); }
  else if (act === "mix") { const cur = PR.ids[PR.i]; PR.mix = !PR.mix; PR.ids = PR.mix ? [cur, ...shuffle(PR.ids.filter(x => x !== cur))] : pool(PR.key); PR.i = PR.ids.indexOf(cur); route(); }
  else if (act === "exstart") { const n = +($(".card [data-n].on") || {}).dataset?.n || 30, m = +($(".card [data-min].on") || {}).dataset?.min; startExam(n, isNaN(m) ? 30 : m); route(); }
  else if (act === "exnext") { EX.i++; route(); scrollTo(0, 0); }
  else if (act === "exprev") { EX.i--; route(); }
  else if (act === "exsubmit") { const left = EX.ids.filter(x => !answered(BYID[x], EX.s[x])).length; if (left && !confirm(`Còn ${left} câu chưa làm. Vẫn nộp bài?`)) return; finishExam(); route(); scrollTo(0, 0); }
  else if (act === "exreset") { EX = null; route(); scrollTo(0, 0); }
});
let PREV = null;
window.addEventListener("hashchange", () => route());
document.addEventListener("input", e => { if (e.target.id === "xq") { XQ = e.target.value; const p = e.target.selectionStart; route(); const i = $("#xq"); i.focus(); i.setSelectionRange(p, p); } });
/* chế độ tối */
const applyDark = d => { document.body.classList.toggle("dark", d); $("#themeBtn").textContent = d ? "☀️" : "🌙"; };
applyDark(get("dark", matchMedia("(prefers-color-scheme: dark)").matches));
$("#themeBtn").onclick = () => { const d = !document.body.classList.contains("dark"); set("dark", d); applyDark(d); };
window.addEventListener("storage", e => { if (e.key && e.key.startsWith(P)) { ST = get("stat", {}); FLAG = get("flag", {}); } });
route();
