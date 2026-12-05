"use strict";
/* ================= dữ liệu ================= */
const D = JSON.parse(document.getElementById("data").textContent);
const DAYS = D.days;                       // [tháng, ngày, ngày2?] — sau các ngày trong sổ PDF là “ngày ảo” của từ bạn tự thêm (syncMine)
const BASE_DAYS = DAYS.length;
const WORDS = D.words.map((x, i) => ({ i, w: x[0], k: x[0].toLowerCase(), s: x[1], t: x[2] || [], bd: x[3] || null, ej: x[4] || null }));   // ej = {c: câu gặp, e: ví dụ, v: [nghĩa eJOY khác]} (từ nhập từ eJOY, 04/12/2026)
const KEY = {}; WORDS.forEach(w => KEY[w.k] = w);
const POSN = { n: "danh từ", v: "động từ", adj: "tính từ", adv: "trạng từ", phr: "cụm từ", phrv: "cụm động từ", idiom: "thành ngữ", prep: "giới từ", conj: "liên từ", pron: "đại từ", det: "từ hạn định", excl: "thán từ" };
const DAYW = DAYS.map(() => []);           // từ theo ngày
WORDS.forEach(w => { const ds = new Set(); w.s.forEach(s => s[3].forEach(d => ds.add(d))); w.days = [...ds].sort((a, b) => a - b); w.first = w.days[0]; w.days.forEach(d => DAYW[d].push(w)); });
const MONTHS = [...new Set(DAYS.map(d => d[0]))];
const monthOf = di => (DAYS[di] || [])[0];
const MONW = {}; MONTHS.forEach(m => MONW[m] = WORDS.filter(w => monthOf(w.first) === m));
const dayLabel = di => { const [m, d, d2, src] = DAYS[di]; return (d2 ? d + "–" + d2 : d) + "/" + m + (src ? " · " + src : ""); };   // src: nguồn của “ngày” (vd “eJOY”)
const GT = "../goc_tu.html";

/* ================= lưu trữ ================= */
const P = "stv:";
const get = (k, d) => { try { const v = localStorage.getItem(P + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
const ROLL = 4;   // giống Anki: ngày ôn mới bắt đầu lúc 4 giờ sáng (giờ máy), không phải 0 giờ
const dayOf = t => Math.floor((t - new Date(t).getTimezoneOffset() * 60000 - ROLL * 3600000) / 86400000);   // số ngày ôn của một mốc giờ
const today = () => dayOf(Date.now());
let SRS = get("srs", {});
let PREF = Object.assign({ perSes: 20, first: "old", order: "seq", dir: "en", auto: true, ipa: true }, get("prefs", {}));   // perSes: số thẻ mỗi lượt ôn (0 = tất cả); first: old | new | mix — không còn giới hạn từ mới mỗi ngày (03/12/2026)
const savePref = () => put("prefs", PREF);
/* từ tự thêm (stv:mine) — chi tiết ở stv_add.js. Từ mới → thêm vào WORDS/KEY; từ đã có trong sổ → gắn thông tin bổ sung vào w.x */
let MINE = get("mine", {});
let XS = get("xs", {});   // nghĩa bổ sung gặp trên web (extension): { từ: [{ p: loại từ, i: IPA, v: nghĩa, c: câu gặp, u: nguồn, t }] } — gắn vào cuối w.s của thẻ
let FIX = get("fix", {});   // nghĩa bạn sửa cho từ trong sổ: { từ: { v: { chỉ số nghĩa: "nghĩa mới" }, at } } — nghĩa gốc trong file giữ nguyên (w.o), bấm ↺ là dùng lại
let CHK = get("chk", {});   // kết quả 🔎 soát nghĩa bằng AI: { từ: 1 (đúng) | { b: [chỉ số nghĩa nghi sai], f: [nghĩa đề xuất], y: lý do, at, st: "o" chưa xem | "k" giữ nguyên | "f" đã sửa } }
let AUTO = {};   // phần AI tự bổ sung cho từ cũ — lưu ở IndexedDB (stv-img / x), nạp lúc khởi động (stv_add.js)
const isMine = w => !!(w.mine || MINE[w.k]);   // từ tự thêm hoặc từ cũ bạn đã tự bổ sung / sửa
// Từ trong sổ chưa có loại từ / IPA (từ nhập từ eJOY): lấy từ phần “🤖 Bổ sung AI” (nghĩa AI khớp nhất theo chữ)
const vtok = s => new Set(String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase().split(/[^a-z0-9]+/).filter(t => t.length > 1));   // không dùng norm(): syncMine() chạy trước khi norm được khai báo
function aiFill(w) {   // nguồn: nghĩa bạn đã tự thêm (stv:mine, nếu từ eJOY trùng từ bạn từng thêm) hoặc nghĩa AI của “Bổ sung AI”
  const m = MINE[w.k], as = m && (m.s || []).some(x => x[1]) ? m.s.map(x => ({ pos: x[0], ipa: x[1], vi: x[2] })) : w.x && w.x.ai && w.x.ai.senses; if (!as || !as.length) return;
  w.s.forEach(s => {
    if (s[4] || (s[0] && s[1])) return;
    const t = vtok(s[2]); let best = as[0], bs = -1;
    as.forEach(a => { let n = 0; vtok(a.vi).forEach(x => { if (t.has(x)) n++; }); if (n > bs) { bs = n; best = a; } });
    if (!s[0] && best.pos) s[0] = best.pos; if (!s[1] && best.ipa) s[1] = best.ipa;
  });
}
function baseS(w) { return w.s.filter(x => !x[4]); }   // nghĩa trong sổ (không tính nghĩa gặp trên web)
function applyFix(w) {
  const bs = baseS(w); if (!w.o) w.o = bs.map(x => x[2]);
  const f = FIX[w.k] && FIX[w.k].v || {};
  bs.forEach((x, i) => { x[2] = f[i] != null && f[i] !== "" ? f[i] : w.o[i]; });
}
const isFixed = (w, i) => !!(FIX[w.k] && FIX[w.k].v && FIX[w.k].v[i] != null && FIX[w.k].v[i] !== "");
function syncMine() {
  for (let i = WORDS.length - 1; i >= 0; i--) if (WORDS[i].mine) { delete KEY[WORDS[i].k]; WORDS.splice(i, 1); }
  WORDS.forEach(w => { w.x = MINE[w.k] || AUTO[w.k] || null; if (!w.mine) aiFill(w); });
  WORDS._alias = null;
  Object.keys(MINE).sort((a, b) => (MINE[a].at || 0) - (MINE[b].at || 0)).forEach(k => {
    const m = MINE[k]; if (KEY[k]) return;
    const w = { i: WORDS.length, w: m.w, k, s: (m.s || []).map(x => [x[0] || "", x[1] || "", x[2] || "", []]), t: m.t || [], bd: null, days: [], first: 0, mine: true, x: m };
    if (!w.s.length) w.s.push(["", "", "(chưa có nghĩa)", []]);
    WORDS.push(w); KEY[k] = w;
  });
  WORDS.forEach(w => { w.s = w.s.filter(x => !x[4]); (XS[w.k] || []).forEach(e => w.s.push([e.p || "", e.i || "", e.v, [], { c: e.c || "", u: e.u || "", t: e.t || 0 }])); });   // nghĩa bổ sung từ web
  WORDS.forEach(w => { if (!w.mine) applyFix(w); });
  // từ tự thêm nằm chung lịch với từ trong sổ: mỗi ngày thêm từ = một “ngày” mới sau ngày cuối của sổ PDF
  DAYS.length = BASE_DAYS; DAYW.length = BASE_DAYS;
  const dayIdx = {};
  WORDS.filter(w => w.mine).forEach(w => {
    const d = new Date(w.x.at || Date.now()), key = (d.getMonth() + 1) + "-" + d.getDate();
    if (dayIdx[key] === undefined) { dayIdx[key] = DAYS.length; DAYS.push([d.getMonth() + 1, d.getDate()]); DAYW.push([]); }
    const di = dayIdx[key]; w.days = [di]; w.first = di; w.s.forEach(x => { x[3] = [di]; }); DAYW[di].push(w);
  });
  MONTHS.splice(0, MONTHS.length, ...new Set(DAYS.map(d => d[0])));
  Object.keys(MONW).forEach(m => { delete MONW[m]; });
  MONTHS.forEach(m => { MONW[m] = WORDS.filter(w => monthOf(w.first) === m); });
}
syncMine();
const dayDate = n => { const d = new Date(n * 86400000); return d.getUTCDate() + "/" + (d.getUTCMonth() + 1); };   // số ngày (today()) → “6/12”
function inDays(n, t) {
  if (t) { const h = (t - Date.now()) / 3600000, hm = new Date(t); const at = hm.getHours() + ":" + ("0" + hm.getMinutes()).slice(-2);
    if (h <= 0) return "đến hạn"; if (h < 1) return "còn " + Math.max(1, Math.round(h * 60)) + " phút (" + at + ")"; if (n === today()) return "còn " + Math.round(h) + " giờ (" + at + ")"; return "ngày mai " + at; }
  const d = n - today(); return d < 0 ? "quá hạn " + (-d) + " ngày" : d === 0 ? "hôm nay" : d === 1 ? "ngày mai" : "còn " + d + " ngày"; }
const st = w => { const s = SRS[w.k]; return !s ? "n" : s.i >= 21 ? "k" : "l"; };
const isDue = w => { const s = SRS[w.k]; return !!s && (s.t ? Date.now() >= s.t : s.d <= today()); };   // s.t = mốc giờ (ms) của bậc 6 / 12 tiếng (s.h = số giờ)
function saveSRS() {
  put("srs", SRS);
  // tóm tắt cho trang tổng (index.html)
  const months = {}; MONTHS.forEach(m => { const ws = MONW[m]; months[m] = { total: ws.length, learned: ws.filter(w => SRS[w.k]).length, known: ws.filter(w => st(w) === "k").length }; });
  put("summary", { months, mine: WORDS.filter(w => w.mine).length, extra: WORDS.filter(w => !w.mine && MINE[w.k]).length, auto: WORDS.filter(w => !MINE[w.k] && AUTO[w.k]).length, total: WORDS.length, learned: Object.keys(SRS).length, known: WORDS.filter(w => st(w) === "k").length, due: WORDS.filter(isDue).length, t: Date.now() });
  badge();
}
function badge() { const n = WORDS.filter(isDue).length, b = document.getElementById("dueBadge"); b.hidden = !n; b.textContent = n; }

/* ================= tiện ích ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase();
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => n.toLocaleString("vi-VN");
function toast(m) { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }
function posTag(p) { return p ? p.split("/").map(x => `<span class="pos ${x}" title="${POSN[x] || x}">${x}</span>`).join("") : ""; }
function rootTags(w) { return w.t.map(([m, i]) => { const it = D.items[m + "-" + i]; return `<a class="rt" href="${GT}#/m/${m}/${i}" title="Mở bài ${m} khoá Gốc từ: ${esc(it[1])}" onclick="event.stopPropagation()">🧬 ${esc(it[0])}</a>`; }).join(" "); }
/* phát âm */
let VOICE = null;
function pickVoice() { if (!("speechSynthesis" in window)) return; const v = speechSynthesis.getVoices(); VOICE = v.find(x => /en-US/i.test(x.lang) && /Google|Aria|Jenny|Guy|Samantha/i.test(x.name)) || v.find(x => /en-US/i.test(x.lang)) || v.find(x => /^en/i.test(x.lang)) || null; }
if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(t, btn, rate) { if (!("speechSynthesis" in window)) return toast("Trình duyệt không hỗ trợ phát âm"); try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(String(t).replace(/[*_#~^|<>\[\]{}]+/g, " ").replace(/\s+/g, " ").trim().replace(/somebody|someone/g, "someone").replace(/\bst\b|\bsth\b/g, "something")); u.lang = "en-US"; u.rate = rate || .9; if (VOICE) u.voice = VOICE; speechSynthesis.speak(u); } catch (e) {} if (btn) { btn.classList.remove("talk"); void btn.offsetWidth; btn.classList.add("talk"); } }
const sayBtn = w => `<button class="say" data-say="${esc(w)}" title="Nghe">🔊</button>`;
function confetti() {
  const c = document.createElement("canvas"); c.id = "confetti"; document.body.appendChild(c); const x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
  const cols = ["#0f766e", "#e2560b", "#2563eb", "#15924a", "#f4b400"];
  const P = Array.from({ length: 140 }, () => ({ x: innerWidth / 2, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 4, s: Math.random() * 7 + 4, r: Math.random() * 6, c: rnd(cols) }));
  let f = 0; (function t() { x.clearRect(0, 0, c.width, c.height); P.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (++f < 160) requestAnimationFrame(t); else c.remove(); })();
}
function wordRow(w) {
  const s = st(w);
  return `<a class="card wi" href="#/w/${encodeURIComponent(w.k)}"><div class="hw"><span class="dot ${s}" title="${{ n: "Chưa học", l: "Đang học", k: "Đã thuộc" }[s]}"></span>${esc(w.w)} ${sayBtn(w.w)}${rowPic(w)}${revN(SRS[w.k]) ? `<span class="rvn" title="${revInfo(SRS[w.k])}">🔁 ${revInfo(SRS[w.k], 1)}</span>` : ""}</div>
    <div class="senses">${w.s.map((x, i) => `<div>${posTag(x[0])}${x[1] ? `<span class="ipa">${esc(x[1])}</span> ` : ""}${esc(x[2])}${enLine(w, i, 1)}</div>`).join("")}${w.t.length ? `<div style="margin-top:3px">${rootTags(w)}</div>` : ""}</div></a>`;
}

/* ================= TỔNG QUAN ================= */
function viewHome() {
  const learned = Object.keys(SRS).length, known = WORDS.filter(w => st(w) === "k").length, due = WORDS.filter(isDue).length;
  const unl = WORDS.length - learned, per = PREF.perSes > 0 ? PREF.perSes : Infinity, nSes = Math.min(per, due + unl), saved = loadSes("all", "");
  const mName = m => "Tháng " + m;
  return `<div class="view">
  <div class="kicker">📒 Khoá học · Góc tự học</div>
  <h1>Sổ từ vựng của bạn</h1>
  <p class="muted" style="max-width:720px;margin-top:0">${fmt(WORDS.length)} từ ghi trong ${DAYS.length} ngày (${dayLabel(0)} → ${dayLabel(DAYS.length - 1)}). Từ xuất hiện nhiều lần được gộp thành một thẻ nhiều nghĩa; ${fmt(WORDS.filter(w => w.t.length).length)} từ được nối với khoá <a href="${GT}">Gốc từ</a>.</p>
  <div class="row" style="margin:-4px 0 16px"><a class="btn sm" href="#/add">➕ Thêm từ mới</a><a class="btn sm ghost" href="#/mine">📚 Từ của tôi (${fmt(WORDS.length)})</a>${stkChip()}<a class="btn sm ghost" href="#/thongke">📊 Thống kê</a><a class="btn sm ghost" href="#/enrich/all">🤖 Bổ sung AI (${fmt(WORDS.filter(w => w.x && w.x.ai).length)}/${fmt(WORDS.length)})</a><a class="btn sm ghost" href="#/anhanh" title="Định nghĩa tiếng Anh kiểu Cambridge cho từng nghĩa">📖 Anh – Anh (${fmt(WORDS.filter(enFresh).length)}/${fmt(WORDS.length)})</a></div>
  <section class="hero">
    <div class="card today">
      <div class="kicker">Hôm nay</div>
      <div class="row" style="align-items:flex-end;gap:26px;margin:10px 0 14px">
        <div><b class="big">${due}</b><div class="muted">thẻ đến hạn ôn</div></div>
        <div><b class="big" style="color:var(--acc2)">${fmt(unl)}</b><div class="muted">từ chưa học</div></div>
      </div>
      <div class="row">${saved ? `<a class="btn acc" href="#/srs">↩ Tiếp tục lượt ôn (còn ${saved.q.length - saved.pos} thẻ)</a>` : `<a class="btn acc" href="#/srs">▶ Ôn một lượt (${nSes} thẻ)</a>`}<a class="btn ghost" href="#/lich">📅 Lịch ôn</a><a class="btn ghost" href="#/luyen">✍️ Luyện</a><a class="btn ghost" href="#/quiz">Làm quiz</a>${(n => n ? `<a class="btn ghost" href="#/luyen/quen">😵 ${n} từ hay quên</a>` : "")(WORDS.filter(isLeech).length)}${(n => `<a class="btn ghost" href="#/soat">🔎 Soát nghĩa${n ? ` <span class="cnt" title="${n} nghĩa AI nghi sai, cần bạn xem lại">⚠️ ${n}</span>` : ""}</a>`)(chkOpen().length)}</div>
      <div class="stats"><div class="stat"><b>${fmt(learned)}</b><span>đã học</span></div><div class="stat"><b style="color:var(--ok)">${fmt(known)}</b><span>đã thuộc (≥ 21 ngày)</span></div><div class="stat"><b>${fmt(WORDS.length - learned)}</b><span>chưa học</span></div></div>
      <div class="bar"><i class="k" style="width:${known / WORDS.length * 100}%"></i><i class="l" style="width:${(learned - known) / WORDS.length * 100}%"></i></div>
      <div class="legend" style="margin-top:6px"><span style="--c:var(--ok)">Đã thuộc</span><span style="--c:var(--acc)">Đang học</span><span style="--c:var(--soft)">Chưa học</span></div>
    </div>
    <div class="card settings" style="padding:22px">
      <div class="kicker">Cài đặt ôn tập</div>
      <label>Số thẻ mỗi lượt ôn <select data-pref="perSes">${[10, 15, 20, 30, 50, 100, 0].map(n => `<option value="${n}" ${n == PREF.perSes ? "selected" : ""}>${n || "Tất cả"}</option>`).join("")}</select></label>
      <label>Ưu tiên trong lượt <select data-pref="first"><option value="old" ${PREF.first === "old" ? "selected" : ""}>Ôn từ cũ trước</option><option value="new" ${PREF.first === "new" ? "selected" : ""}>Học từ mới trước</option><option value="mix" ${PREF.first === "mix" ? "selected" : ""}>Xen kẽ cũ / mới</option></select></label>
      <label>Thứ tự học từ mới <select data-pref="order"><option value="seq" ${PREF.order === "seq" ? "selected" : ""}>Theo ngày trong sổ</option><option value="rand" ${PREF.order === "rand" ? "selected" : ""}>Ngẫu nhiên</option></select></label>
      <label>Kiểu thẻ khi ôn <select data-pref="dir">${[["en", "Lật thẻ · tiếng Anh → nghĩa"], ["vi", "Lật thẻ · nghĩa → tiếng Anh"], ["mix", "Lật thẻ · trộn hai chiều"], ["type", "✍️ Gõ từ (nhìn nghĩa)"], ["listen", "🎧 Nghe → viết"], ["cloze", "🧩 Điền vào câu"], ["speak", "🗣️ Nói từ (nhìn nghĩa)"], ["all", "🎲 Trộn mọi kiểu"]].map(([v, l]) => `<option value="${v}" ${PREF.dir === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label>Tự đọc từ khi lật thẻ <input type="checkbox" data-pref="auto" ${PREF.auto ? "checked" : ""}></label>
      <label>Hiện phiên âm ở mặt trước <input type="checkbox" data-pref="ipa" ${PREF.ipa ? "checked" : ""}></label>
      <label title="Khi mở phiên ôn, AI bổ sung trước câu ví dụ, mẹo nhớ, ảnh cho các thẻ chưa có (cần API key)">🤖 Tự bổ sung AI cho thẻ khi ôn <input type="checkbox" data-pref="autoAI" ${PREF.autoAI !== false ? "checked" : ""}></label>
      <p class="muted" style="font-size:13px;margin:4px 0 0">Ôn tập theo kiểu lặp lại ngắt quãng (SRS): từ nào bạn nhớ tốt sẽ được hẹn ôn thưa dần (1 → 3 → 7 → 15 ngày…), từ hay quên sẽ quay lại sớm. Không giới hạn số từ mới: mỗi lượt lấy đủ số thẻ ở trên, học xong bấm “Ôn tiếp” để sang lượt sau. Kiểu gõ / nghe / điền câu chỉ dùng cho từ đã học; từ mới vẫn lật thẻ lần đầu.</p>
    </div>
  </section>
  <h2>Theo tháng · theo ngày</h2>
  <div class="legend" style="margin-bottom:10px"><span style="--c:var(--soft)">chưa học</span><span style="--c:color-mix(in srgb,var(--acc) 30%,var(--soft))">đã học một phần</span><span style="--c:color-mix(in srgb,var(--acc) 65%,var(--soft))">đã học hết</span><span style="--c:var(--ok)">đã thuộc ≥ 80%</span></div>
  <div class="grid">${MONTHS.map(m => { const ws = MONW[m], l = ws.filter(w => SRS[w.k]).length, k = ws.filter(w => st(w) === "k").length; const ds = DAYS.map((d, i) => i).filter(i => DAYS[i][0] === m);
    return `<div class="card month" id="m${m}"><h3>${mName(m)} <small>${ds.length} ngày · ${fmt(ws.length)} từ</small></h3>
      <div class="bar"><i class="k" style="width:${k / ws.length * 100}%"></i><i class="l" style="width:${(l - k) / ws.length * 100}%"></i></div>
      <div class="muted" style="font-size:13px">${l}/${ws.length} đã học · ${k} đã thuộc</div>
      <div class="days">${ds.map(i => { const dw = DAYW[i], a = dw.filter(w => SRS[w.k]).length, kk = dw.filter(w => st(w) === "k").length; const c = !a ? "" : kk / dw.length >= .8 ? "p3" : a === dw.length ? "p2" : "p1";
        return `<a class="${c}${DAYS[i][3] ? " src" : ""}" href="#/day/${i}" title="Ngày ${dayLabel(i)}: ${a}/${dw.length} đã học">${DAYS[i][3] ? DAYS[i][1] + " · " + DAYS[i][3] : DAYS[i][2] ? DAYS[i][1] + "+" : DAYS[i][1]}</a>`; }).join("")}</div>
      <div class="row"><a class="btn sm ghost" href="#/srs/month/${m}">Học tháng này</a><a class="btn sm ghost" href="#/quiz/month/${m}">Quiz</a>${ws.some(w => !w.x) ? `<a class="btn sm ghost" href="#/enrich/month/${m}" title="Bổ sung câu ví dụ, mẹo nhớ, ảnh bằng AI">🤖 ${ws.filter(w => !w.x).length}</a>` : ""}</div></div>`; }).join("")}</div>
  </div>`;
}

/* ================= THEO NGÀY ================= */
function viewDay(di) {
  if (!DAYS[di]) return viewHome();
  const ws = DAYW[di], a = ws.filter(w => SRS[w.k]).length;
  return `<div class="view"><div class="kicker"><a href="#/" style="text-decoration:none">Tổng quan</a> › Tháng ${DAYS[di][0]}</div>
  <div class="row" style="justify-content:space-between"><h1 style="margin-bottom:0">Ngày ${dayLabel(di)}</h1>
    <div class="row">${di > 0 ? `<a class="btn sm ghost" href="#/day/${di - 1}">← ${dayLabel(di - 1)}</a>` : ""}${di < DAYS.length - 1 ? `<a class="btn sm ghost" href="#/day/${di + 1}">${dayLabel(di + 1)} →</a>` : ""}</div></div>
  <p class="muted">${ws.length} từ · ${a} đã học</p>
  <div class="row" style="margin-bottom:16px"><a class="btn acc" href="#/srs/day/${di}">▶ Học & ôn từ của ngày này</a><a class="btn ghost" href="#/quiz/day/${di}">Quiz ngày này</a>${ws.some(w => !w.x) ? `<a class="btn ghost" href="#/enrich/day/${di}">🤖 Bổ sung AI (${ws.filter(w => !w.x).length} từ)</a>` : ""}</div>
  <div class="wl">${ws.map(wordRow).join("")}</div></div>`;
}

/* ================= TỪ ================= */
function viewWord(k) {
  const w = KEY[decodeURIComponent(k)]; if (!w) return `<div class="view"><p>Không tìm thấy từ.</p></div>`;
  const s = SRS[w.k], stt = st(w);
  const same = new Set(); w.t.forEach(([m, i]) => WORDS.forEach(x => { if (x !== w && x.t.some(t => t[0] === m && t[1] === i)) same.add(x); }));
  const pz = w.bd ? `<div class="kicker" style="margin-top:14px">Tách theo khoá Gốc từ</div><div class="pieces">${w.bd.map((p, i) => `<span class="pz ${p[1]}" style="animation-delay:${i * .12}s">${esc(p[0])}<small>${esc(p[2])}</small></span>`).join("")}</div>` : "";
  return `<div class="view"><div class="kicker"><a href="javascript:history.back()" style="text-decoration:none">← Quay lại</a></div>
  <div class="card wp"><div class="row" style="justify-content:space-between"><div class="w">${esc(w.w)} ${sayBtn(w.w)}</div>
    <span class="pos" style="font-size:13px">${{ n: "⚪ Chưa học", l: "🔵 Đang học", k: "🟢 Đã thuộc" }[stt]}${s && revN(s) ? ` · 🔁 ${revInfo(s)}` : ""}${s ? ` · ôn lại ${isDue(w) ? "ngay" : s.t ? inDays(s.d, s.t) : s.d <= today() ? "hôm nay" : "sau " + (s.d - today()) + " ngày (" + dayDate(s.d) + ")"}` : ""}</span></div>
    <div style="margin-top:10px">${w.s.map((x, i) => `<div class="sense">${posTag(x[0])}${x[0] ? `<span class="muted" style="font-size:13px">${x[0].split("/").map(p => POSN[p] || p).join(" / ")}</span>` : ""} ${x[1] ? `<span class="ipa">${esc(x[1])}</span>` : ""}<div class="vi">${esc(x[2])}</div>${enLine(w, i)}${!x[4] && !w.mine && isFixed(w, i) ? `<div class="dl">✏️ Bạn đã sửa · nghĩa gốc trong file: <i>${esc(w.o[i])}</i></div>` : ""}${x[3].length ? `<div class="dl">Ghi ngày: ${x[3].map(d => `<a href="#/day/${d}">${dayLabel(d)}</a>`).join(", ")}</div>` : ""}${x[4] ? `<div class="dl">🌐 Gặp trên web${x[4].c ? `: <i>“${esc(x[4].c)}”</i>` : ""}${/^https?:\/\//.test(x[4].u) ? ` · <a href="${esc(x[4].u)}" target="_blank" rel="noopener">nguồn</a>` : ""} · <a href="#" data-act="xsdel" data-k="${esc(w.k)}" data-t="${x[4].t}">bỏ nghĩa này</a></div>` : ""}</div>`).join("")}${enFoot(w)}</div>
    ${w.mine ? "" : chkBanner(w)}<div id="fixw"></div>
    ${ejInfo(w)}
    ${xInfo(w)}
    ${pz}
    ${w.t.length ? `<div class="kicker" style="margin-top:14px">Gốc từ liên quan</div><div class="chips" style="margin:6px 0">${w.t.map(([m, i]) => { const it = D.items[m + "-" + i]; return `<a class="rt" href="${GT}#/m/${m}/${i}">🧬 ${esc(it[0])} = ${esc(it[1])} · bài ${m} →</a>`; }).join("")}</div>
      ${same.size ? `<div class="muted" style="font-size:14px;margin:8px 0 4px">Cùng gốc trong sổ của bạn:</div><div class="chips">${[...same].slice(0, 40).map(x => `<a class="chip" href="#/w/${encodeURIComponent(x.k)}">${esc(x.w)}</a>`).join("")}</div>` : ""}` : ""}
    ${wrPast(w)}
    <div class="row" style="margin-top:18px">${w.mine ? "" : `<button class="btn ghost sm" data-fx="open" data-k="${esc(w.k)}">✏️ Sửa nghĩa</button>`}<a class="btn ghost sm" href="#/luyen/viet/${encodeURIComponent(w.k)}">✍️ Viết câu</a>${!s || s.d > today() ? `<button class="btn acc sm" data-act="learnNow" data-k="${esc(w.k)}">➕ Đưa vào ôn hôm nay</button>` : ""}${s ? `<button class="btn ghost sm" data-act="reset" data-k="${esc(w.k)}">↺ Đặt lại thành chưa học</button>` : ""}${wordActs(w)}</div>
  </div></div>`;
}

/* ================= TRA CỨU ================= */
const BR = { q: "", m: "", pos: "", st: "", root: false, n: 80 };
function viewBrowse() {
  return `<div class="view"><div class="kicker">🔍 Tra cứu</div><h1>Tra cứu & lọc</h1>
  <div class="filters"><input type="search" id="bq" placeholder="Gõ từ tiếng Anh hoặc nghĩa tiếng Việt (không dấu cũng được)…" value="${esc(BR.q)}">
    <select id="bm"><option value="">Mọi tháng</option>${MONTHS.map(m => `<option value="${m}" ${BR.m == m ? "selected" : ""}>Tháng ${m}</option>`).join("")}</select>
    <select id="bp"><option value="">Mọi loại từ</option>${Object.keys(POSN).map(p => `<option value="${p}" ${BR.pos === p ? "selected" : ""}>${POSN[p]}</option>`).join("")}</select>
    <select id="bs"><option value="">Mọi trạng thái</option><option value="n" ${BR.st === "n" ? "selected" : ""}>Chưa học</option><option value="l" ${BR.st === "l" ? "selected" : ""}>Đang học</option><option value="k" ${BR.st === "k" ? "selected" : ""}>Đã thuộc</option><option value="due" ${BR.st === "due" ? "selected" : ""}>Đến hạn ôn</option><option value="mine" ${BR.st === "mine" ? "selected" : ""}>⭐ Tự thêm / bổ sung</option><option value="noai" ${BR.st === "noai" ? "selected" : ""}>Chưa bổ sung AI</option></select>
    <label class="row" style="gap:6px;font-size:14px"><input type="checkbox" id="br" ${BR.root ? "checked" : ""}> Có gốc từ</label></div>
  <div class="muted" id="bcount" style="font-size:14px"></div><div class="wl" id="blist" style="margin-top:10px"></div><button class="btn ghost more" id="bmore">Xem thêm</button></div>`;
}
function runBrowse(reset) {
  if (reset) BR.n = 80;
  const q = norm(BR.q.trim());
  const res = WORDS.filter(w => (!BR.m || monthOf(w.first) == BR.m) && (!BR.pos || w.s.some(s => s[0].split("/").includes(BR.pos))) && (!BR.root || w.t.length) &&
    (!BR.st || (BR.st === "due" ? isDue(w) : BR.st === "mine" ? isMine(w) : BR.st === "noai" ? !w.x : st(w) === BR.st)) && (!q || w.k.includes(q) || w.s.some(s => norm(s[2]).includes(q))));
  if (q) res.sort((a, b) => (b.k.startsWith(q) - a.k.startsWith(q)) || (a.k.length - b.k.length));
  $("#bcount").textContent = fmt(res.length) + " từ";
  $("#blist").innerHTML = res.slice(0, BR.n).map(wordRow).join("") || `<p class="muted">Không có từ nào phù hợp.${BR.q.trim() ? ` <a href="#/add/${encodeURIComponent(BR.q.trim())}">➕ Thêm “${esc(BR.q.trim())}” vào sổ</a>` : ""}</p>`;
  hydrateImgs();
  $("#bmore").hidden = res.length <= BR.n;
}
function bindBrowse() {
  let t; $("#bq").oninput = e => { clearTimeout(t); t = setTimeout(() => { BR.q = e.target.value; runBrowse(true); }, 150); };
  $("#bm").onchange = e => { BR.m = e.target.value; runBrowse(true); }; $("#bp").onchange = e => { BR.pos = e.target.value; runBrowse(true); };
  $("#bs").onchange = e => { BR.st = e.target.value; runBrowse(true); }; $("#br").onchange = e => { BR.root = e.target.checked; runBrowse(true); };
  $("#bmore").onclick = () => { BR.n += 80; runBrowse(); };
  runBrowse(); $("#bq").focus();
}

/* ================= GỐC TỪ ================= */
function viewRoots() {
  const map = {}; WORDS.forEach(w => w.t.forEach(([m, i]) => { (map[m + "-" + i] = map[m + "-" + i] || []).push(w); }));
  const keys = Object.keys(map).sort((a, b) => map[b].length - map[a].length);
  return `<div class="view"><div class="kicker">🧬 Nối với khoá Gốc từ</div><h1>Gốc từ trong sổ của bạn</h1>
  <p class="muted" style="max-width:740px">${fmt(WORDS.filter(w => w.t.length).length)} từ trong sổ chứa tiền tố hoặc gốc từ đã học ở khoá <a href="${GT}">Gốc từ</a>. Chỉ những gốc nhận diện được chắc chắn mới được gắn nhãn: đã loại các từ trùng chữ ngẫu nhiên như <i>pigeon</i> (≠ geo), <i>present</i> (≠ sent), <i>airport</i> (port = bến cảng). Bấm vào gốc để mở bài học tương ứng.</p>
  <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))">${keys.map(k => { const [m, i] = k.split("-"), it = D.items[k];
    return `<div class="card rootc"><h3><span class="f">${esc(it[0])}</span><span style="font-size:15px">${esc(it[1])}</span></h3><div class="muted" style="font-size:13px;margin-bottom:8px">${map[k].length} từ · <a href="${GT}#/m/${m}/${i}" style="color:var(--acc);font-weight:700">Bài ${m}: ${esc(it[2])} →</a></div>
      <div class="chips">${map[k].map(w => `<a class="chip" href="#/w/${encodeURIComponent(w.k)}"><span class="dot ${st(w)}" style="width:7px;height:7px;margin-right:4px"></span>${esc(w.w)}</a>`).join("")}</div></div>`; }).join("")}</div></div>`;
}

/* ================= SRS ================= */
let SES = null;
function ivLabel(d) { return d <= 0 ? "lượt sau" : d === 1 ? "1 ngày" : d < 30 ? d + " ngày" : d < 365 ? Math.round(d / 30) + " tháng" : (d / 365).toFixed(1) + " năm"; }
// n = tổng số lần đã chấm thẻ (thêm 04/12/2026). Thẻ cũ chưa có n: ước lượng tối thiểu r + l, hiển thị kèm chữ “ít nhất”.
const revN = s => !s ? 0 : s.n != null ? s.n : (s.r || 0) + (s.l || 0);
function revInfo(s, short) {
  if (!s) return ""; const n = revN(s); if (!n) return short ? "" : "chưa ôn lần nào";
  return short ? (s.n == null ? "≥" : "") + n : (s.n == null ? "đã ôn ít nhất " : "đã ôn ") + n + " lần" + (s.l ? " · quên " + s.l + " lần" : "");
}
function next(s, q) {
  s = s ? { ...s } : { r: 0, i: 0, e: 2.5, l: 0 }; s.n = revN(s) + 1;
  if (q === 1) { s.l = (s.l || 0) + (s.r > 0 ? 1 : 0); s.r = 0; s.i = 0; s.e = Math.max(1.3, s.e - .2); delete s.h; }
  else if (s.r === 0 && !s.h && q < 4) {   // bậc giờ của từ mới / vừa quên: Khó → 6 tiếng, Nhớ → 12 tiếng, rồi mới tới 1 ngày
    s.h = q === 2 ? 6 : 12; s.i = 0; s.t = Date.now() + s.h * 3600000; s.d = dayOf(s.t); if (q === 2) s.e = Math.max(1.3, s.e - .15); return s; }
  else if (s.r === 0) { delete s.h; s.i = q === 4 ? 4 : 1; s.r = 1; if (q === 2) s.e = Math.max(1.3, s.e - .15); }
  else if (s.r === 1) { s.i = q === 2 ? 2 : q === 3 ? 3 : 6; s.r = 2; s.e = Math.max(1.3, s.e + (q === 2 ? -.15 : q === 4 ? .15 : 0)); }
  else { const base = s.i; s.i = q === 2 ? Math.max(base + 1, Math.round(base * 1.2)) : q === 3 ? Math.max(base + 1, Math.round(base * s.e)) : Math.max(base + 2, Math.round(base * s.e * 1.3)); s.r++; s.e = Math.max(1.3, s.e + (q === 2 ? -.15 : q === 4 ? .15 : 0)); }
  s.d = today() + s.i; delete s.t; return s;
}
const ivNext = n => n.h ? n.h + " tiếng" : ivLabel(n.i);
function buildSession(scope, id) {
  let pool = WORDS; let title = "Ôn tập hôm nay";
  if (scope === "day") { pool = DAYW[+id] || []; title = "Ngày " + dayLabel(+id); }
  if (scope === "month") { pool = MONW[+id] || []; title = "Tháng " + id; }
  if (scope === "list" || scope === "mine") { pool = libList(); title = "Từ đang lọc · " + libLabel(); }
  const due = pool.filter(isDue).sort((a, b) => SRS[a.k].d - SRS[b.k].d);
  let fresh = pool.filter(w => !SRS[w.k]);
  if (PREF.order === "rand") shuffle(fresh); else fresh.sort((a, b) => a.first - b.first || a.i - b.i);
  fresh.sort((a, b) => (+!!b.mine - +!!a.mine) || (a.mine ? (a.x.at || 0) - (b.x.at || 0) : 0));   // từ bạn tự thêm được học trước
  const A = due.map(w => ({ w, nw: false })), B = fresh.map(w => ({ w, nw: true }));
  let q;
  if (PREF.first === "new") q = [...B, ...A];
  else if (PREF.first === "mix") { q = []; let i = 0, j = 0; while (i < A.length || j < B.length) { if (i < A.length) q.push(A[i++]); if (i < A.length) q.push(A[i++]); if (j < B.length) q.push(B[j++]); } }   // 2 thẻ ôn : 1 thẻ mới
  else q = [...A, ...B];
  const per = PREF.perSes > 0 ? PREF.perSes : q.length;
  q = q.slice(0, per);
  return { title, scope, id: id === undefined ? "" : String(id), q, pos: 0, total: q.length, flipped: false, stat: { 1: 0, 2: 0, 3: 0, 4: 0 }, nNew: q.filter(c => c.nw).length, more: due.length + fresh.length - q.length };
}
/* lượt ôn đang dở được lưu (khoá “ses:stv”, chỉ trên máy này) → bấm sang mục khác rồi quay lại vẫn ôn tiếp, không phải làm lại từ đầu */
const SESK = "ses:stv";
const sesSig = scope => scope === "list" || scope === "mine" ? JSON.stringify([LIB.q, LIB.st, LIB.pos, LIB.m, LIB.tag, LIB.has]) : "";   // lượt theo bộ lọc: đổi bộ lọc = lượt khác
function saveSes() { if (!SES) return; try { localStorage.setItem(SESK, JSON.stringify({ d: today(), sig: sesSig(SES.scope), scope: SES.scope, id: SES.id, title: SES.title, q: SES.q.map(c => [c.w.k, c.nw ? 1 : 0, c.dir || ""]), pos: SES.pos, stat: SES.stat, total: SES.total, more: SES.more })); } catch (e) {} }
function clearSes() { try { localStorage.removeItem(SESK); } catch (e) {} }
function loadSes(scope, id) {
  let s = null; try { s = JSON.parse(localStorage.getItem(SESK) || "null"); } catch (e) {}
  if (!s || s.d !== today() || s.scope !== scope || (s.sig || "") !== sesSig(scope) || String(s.id) !== String(id === undefined ? "" : id) || s.pos >= s.q.length) return null;
  const q = s.q.map(([k, nw, dir]) => KEY[k] ? { w: KEY[k], nw: !!nw, dir: dir || undefined } : null).filter(Boolean);
  if (s.pos >= q.length) return null;
  return { title: s.title, scope: s.scope, id: s.id, q, pos: s.pos, total: s.total, flipped: false, stat: s.stat, nNew: q.filter(c => c.nw).length, more: s.more || 0, resumed: true };
}
function viewSRS(scope = "all", id) {
  SES = loadSes(scope, id) || buildSession(scope, id); saveSes();
  return `<div class="view srs"><div class="kicker">🔁 Ôn tập ngắt quãng · <a href="#/lich" style="text-decoration:none">📅 Lịch ôn</a></div><h1 style="font-size:30px">${esc(SES.title)}</h1>
    ${SES.resumed && SES.pos ? `<div class="note" style="font-size:14px;margin-bottom:8px">↩ Đang ôn tiếp lượt dở (đã ôn ${SES.pos} thẻ). <a href="#" data-act="sesnew">Bắt đầu lượt mới</a></div>` : ""}
    <div class="muted" id="sinfo" style="font-size:14px"></div><div class="muted" id="jit" style="font-size:12.5px"></div><div class="qbar"><i id="sbar"></i></div><div id="sbox"></div>
    <p class="muted" style="font-size:13px;text-align:center;margin-top:16px"><kbd>Space</kbd> lật thẻ · <kbd>Enter</kbd> kiểm tra (thẻ gõ) · <kbd>1</kbd> Quên <kbd>2</kbd> Khó <kbd>3</kbd> Nhớ <kbd>4</kbd> Dễ · <kbd>S</kbd> nghe</p></div>`;
}
function drawCard() {
  const box = $("#sbox"); if (!box || !SES) return;
  const left = SES.q.length - SES.pos;
  $("#sinfo").textContent = `Còn ${left} thẻ · đã ôn ${SES.pos}`;
  $("#sbar").style.width = (SES.total ? Math.min(100, SES.pos / (SES.pos + left) * 100) : 100) + "%";
  if (left <= 0) {
    clearSes();
    const tot = [1, 2, 3, 4].reduce((a, k) => a + (SES.stat[k] || 0), 0), nx = buildSession(SES.scope, SES.id);
    const more = nx.q.length ? `<a class="btn acc" href="#" data-act="sesnew">▶ Ôn tiếp lượt nữa (${nx.q.length}${nx.more ? " / còn " + fmt(nx.q.length + nx.more) : ""} thẻ)</a>` : "";
    box.innerHTML = tot ? `<div class="card done-card"><div style="font-size:56px">🎉</div><h2 style="margin:.2em 0">Xong lượt ôn!</h2><p class="muted">${tot} thẻ · Quên ${SES.stat[1]} · Khó ${SES.stat[2]} · Nhớ ${SES.stat[3]} · Dễ ${SES.stat[4]}</p>${SES.stat[1] ? `<p class="muted" style="font-size:14px;margin-top:-6px">${SES.stat[1]} từ bấm “Quên” sẽ nằm đầu lượt ôn sau.</p>` : ""}${streakLine()}<div class="row" style="justify-content:center">${more}<a class="btn ghost" href="#/lich">📅 Lịch ôn</a><a class="btn ghost" href="#/">Về tổng quan</a></div></div>`
      : `<div class="card done-card"><div style="font-size:56px">☕</div><h2 style="margin:.2em 0">Không có thẻ nào cần ôn</h2><p class="muted">${SES.scope === "all" ? "Bạn đã ôn hết thẻ đến hạn và học hết từ trong sổ." : "Các từ trong phạm vi này chưa đến hạn ôn."}</p><div class="row" style="justify-content:center"><a class="btn acc" href="#/lich">📅 Xem lịch ôn</a><a class="btn ghost" href="#/">Về tổng quan</a></div></div>`;
    if (tot) confetti(); return;
  }
  const c = SES.q[SES.pos], w = c.w; if (!c.dir) { c.dir = cardDir(c); saveSes(); } SES.shown = Date.now();
  if (c.dir === "cloze" && !c.cz) { c.cz = clozeOf(w); if (!c.cz) c.dir = "type"; }
  SES.allow = null; const typed = TYPEM.includes(c.dir);
  const ipa = w.s.find(s => s[1]); const s0 = SRS[w.k];
  const front = typed ? drillFront(w, c.dir, c.cz) : c.dir === "en"
    ? `<div class="w">${esc(w.w)}</div>${PREF.ipa && ipa ? `<div class="ipa" style="font-size:17px;margin-top:6px">${esc(ipa[1])}</div>` : ""}<div style="margin-top:8px">${[...new Set(w.s.map(s => s[0]).filter(Boolean))].map(posTag).join("")}</div>`
    : `<div class="q">${w.s.map(s => `<div>${posTag(s[0])}${esc(s[2])}</div>`).join("")}</div><div class="muted" style="margin-top:10px;font-size:14px">Từ tiếng Anh là gì? (${w.w.length} ký tự, bắt đầu bằng “${esc(w.w[0])}”)</div>`;
  box.innerHTML = `<div class="card fc"><span class="tag ${c.nw ? "new" : "rev"}">${c.nw ? "✨ Từ mới" : "🔁 Ôn lại"}${!c.nw && revN(s0) ? `<span class="tagn"> · đã ôn ${revInfo(s0, 1)} lần</span>` : ""}</span>${c.dir === "listen" ? "" : `<span style="position:absolute;top:10px;right:12px">${sayBtn(w.w)}</span>`}${front}
    <div id="ans"></div>${SES.flipped || typed ? "" : `<button class="btn acc" style="margin-top:22px" data-act="flip">Hiện đáp án <kbd style="color:var(--ink)">Space</kbd></button>`}</div><div id="rates"></div>`;
  if (c.dir === "en" && PREF.auto) speak(w.w);
  if (c.dir === "listen") setTimeout(() => speak(w.w), 250);
  if (typed) dFocus();
}
function flip(given) {
  if (!SES || SES.flipped || SES.pos >= SES.q.length) return; SES.flipped = true;
  const c = SES.q[SES.pos], w = c.w, typed = TYPEM.includes(c.dir);
  const ban = typed ? srsCheck(given) : ""; SES.allow = typed ? srsAllow(c.res) : null;
  $(".fc [data-act=flip]")?.remove();
  $("#ans").innerHTML = `${ban}<div class="ans">${c.dir === "vi" ? `<div class="w" style="font-size:34px;text-align:center">${esc(w.w)}</div>` : ""}<div id="ansm">${ansSenses(w)}</div>${chkBanner(w)}
    ${w.bd ? `<div class="pieces">${w.bd.map((p, i) => `<span class="pz ${p[1]}" style="animation-delay:${i * .1}s;font-size:16px">${esc(p[0])}<small>${esc(p[2])}</small></span>`).join("")}</div>` : ""}
    ${w.t.length ? `<div style="margin-top:6px">${rootTags(w)}</div>` : ""}${cardExtra(w)}<div class="muted" style="font-size:12.5px;margin-top:6px">${"Ghi ngày " + w.days.map(dayLabel).join(", ")}${revN(SRS[w.k]) ? " · 🔁 " + revInfo(SRS[w.k]) : ""} · ${w.mine ? "" : `<a href="#" data-fx="open" data-k="${esc(w.k)}">✏️ sửa nghĩa</a> · `}<a href="#/w/${encodeURIComponent(w.k)}" data-peekw="${esc(w.k)}">chi tiết</a></div>${wrBox(w, false)}</div>`;
  hydrateImgs(); drawRates();
  if ((c.dir === "vi" || (typed && c.dir !== "listen")) && PREF.auto) speak(w.w);
}
// Nút chấm thẻ. Thẻ kiểu gõ: gõ sai chỉ còn Quên, gần đúng Quên / Khó, đúng Khó / Nhớ / Dễ. Enter = nút gợi ý (viền đậm).
function drawRates() {
  const c = SES.q[SES.pos], s0 = SRS[c.w.k], al = SES.allow || [1, 2, 3, 4], df = SES.allow ? DEFQ[c.res] : 0;
  $("#rates").innerHTML = `<div class="rate${al.length < 4 ? " few" : ""}">${[[1, "Quên"], [2, "Khó"], [3, "Nhớ"], [4, "Dễ"]].filter(([q]) => al.includes(q)).map(([q, l]) => `<button class="r${q}${q === df ? " def" : ""}" data-rate="${q}" title="Phím ${q}${q === df ? " hoặc Enter" : ""}">${l}<small>${ivNext(next(s0, q))}</small></button>`).join("")}</div>`;
}
function srsOverride() {
  const c = SES && SES.q[SES.pos]; if (!c || !SES.flipped || !TYPEM.includes(c.dir) || c.res === "ok") return;
  c.res = "ok"; SES.allow = srsAllow("ok"); const b = $(".dban"); if (b) b.outerHTML = drillBanner(c.w, c.dir, c.cz, "ok", c.given); drawRates();
}
function rate(q) {
  if (!SES || !SES.flipped || (SES.allow && !SES.allow.includes(q))) return; const c = SES.q[SES.pos], w = c.w;
  // Quên: không quay lại trong lượt này — thẻ đến hạn ngay, vào lượt ôn sau.
  const isNew = !SRS[w.k], ms = Date.now() - (SES.shown || Date.now());
  SRS[w.k] = next(SRS[w.k], q); SES.stat[q] = (SES.stat[q] || 0) + 1;
  saveSRS(); logRate(q, isNew, ms); SES.pos++; SES.flipped = false; SES.allow = null; saveSes(); drawCard();
}

/* ================= QUIZ ================= */
let QZ = null; const QS = { scope: "all", id: "", dir: "en", n: 10 };
function scopeWords(scope, id) { return scope === "list" || scope === "mine" ? libList() : scope === "day" ? DAYW[+id] || [] : scope === "month" ? MONW[+id] || [] : scope === "learned" ? WORDS.filter(w => SRS[w.k]) : WORDS; }
function viewQuiz(scope, id) {
  if (scope) { QS.scope = scope; QS.id = id; }
  const pool = scopeWords(QS.scope, QS.id), best = get("quiz", { n: 0, best: 0 });
  const scLabel = QS.scope === "day" ? "Ngày " + dayLabel(+QS.id) : QS.scope === "month" ? "Tháng " + QS.id : QS.scope === "learned" ? "Từ đã học" : QS.scope === "list" || QS.scope === "mine" ? "Từ đang lọc · " + libLabel() : "Toàn bộ sổ";
  return `<div class="view quiz"><div class="kicker">📝 Quiz trắc nghiệm</div><h1 style="font-size:32px">Kiểm tra từ vựng</h1>
  <div class="card setup">
    <label>Phạm vi <div class="seg" data-seg="scope">${[["all", "Toàn bộ sổ"], ["learned", "Từ đã học"], ["list", "📚 Từ đang lọc"]].map(([v, l]) => `<button class="${QS.scope === v ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}${QS.scope === "day" || QS.scope === "month" ? `<button class="on" data-v="${QS.scope}">${scLabel}</button>` : ""}
      <select id="qm"><option value="">Chọn tháng…</option>${MONTHS.map(m => `<option value="${m}" ${QS.scope === "month" && QS.id == m ? "selected" : ""}>Tháng ${m}</option>`).join("")}</select></div></label>
    <label>Kiểu câu hỏi <div class="seg" data-seg="dir">${[["en", "Anh → Việt"], ["vi", "Việt → Anh"], ["mix", "Trộn"]].map(([v, l]) => `<button class="${QS.dir === v ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}</div></label>
    <label>Số câu <div class="seg" data-seg="n">${[10, 20, 30].map(v => `<button class="${QS.n === v ? "on" : ""}" data-v="${v}">${v} câu</button>`).join("")}</div></label>
    <div class="row" style="justify-content:space-between"><span class="muted" style="font-size:14px">${scLabel}: ${fmt(pool.length)} từ${best.n ? ` · đã làm ${best.n} bài, cao nhất ${best.best}%` : ""}</span><button class="btn acc" data-act="qstart" ${pool.length < 4 ? "disabled" : ""}>Bắt đầu →</button></div>
    ${QS.scope === "learned" && pool.length < 4 ? `<p class="muted" style="margin:0;font-size:13px">Bạn cần học ít nhất 4 từ để làm quiz phạm vi này.</p>` : ""}
  </div><div id="qbox"></div></div>`;
}
function startQuiz() {
  const pool = shuffle(scopeWords(QS.scope, QS.id).slice()), n = Math.min(QS.n, pool.length);
  const qs = pool.slice(0, n).map(w => {
    const dir = QS.dir === "mix" ? rnd(["en", "vi"]) : QS.dir, sense = rnd(w.s), pos = sense[0];
    const cand = shuffle(WORDS.filter(x => x !== w && x.s.some(s => s[0] === pos)).slice()).slice(0, 40);
    const used = new Set([norm(sense[2])]), opts = [];
    for (const x of cand) { if (opts.length >= 3) break; const s = x.s.find(s => s[0] === pos) || x.s[0]; const key = dir === "en" ? norm(s[2]) : x.k; if (used.has(key) || w.s.some(y => norm(y[2]) === norm(s[2]))) continue; used.add(key); opts.push(dir === "en" ? s[2] : x.w); }
    const all = shuffle([dir === "en" ? sense[2] : w.w, ...opts]);
    return { w, dir, sense, opts: all, a: all.indexOf(dir === "en" ? sense[2] : w.w) };
  });
  QZ = { qs, i: 0, score: 0, wrong: [] }; $(".setup").style.display = "none"; drawQ();
}
function drawQ() {
  const box = $("#qbox"); const q = QZ.qs[QZ.i];
  if (!q) return endQuiz();
  box.innerHTML = `<div class="qbar"><i style="width:${QZ.i / QZ.qs.length * 100}%"></i></div><div class="card qcard"><div class="muted" style="font-size:13.5px;font-weight:700">Câu ${QZ.i + 1}/${QZ.qs.length} · ${q.dir === "en" ? "Chọn nghĩa đúng" : "Chọn từ tiếng Anh đúng"}</div>
    <div class="qtext">${q.dir === "en" ? `${esc(q.w.w)} ${sayBtn(q.w.w)} ${q.sense[1] ? `<span class="ipa">${esc(q.sense[1])}</span>` : ""} ${posTag(q.sense[0])}` : `${posTag(q.sense[0])}${esc(q.sense[2])}`}</div>
    <div class="opts">${q.opts.map((o, i) => `<button class="opt" data-ans="${i}"><span class="k">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div><div id="qex"></div></div>`;
  QZ.done = false; if (q.dir === "en" && PREF.auto) speak(q.w.w);
}
function answerQ(k) {
  if (QZ.done) return; QZ.done = true; const q = QZ.qs[QZ.i], ok = k === q.a; if (ok) QZ.score++; else QZ.wrong.push(q.w);
  $$(".opt").forEach((b, i) => { b.disabled = true; if (i === q.a) b.classList.add("right"); if (i === k && !ok) b.classList.add("wrong"); });
  $("#qex").innerHTML = `<div class="explain"><b style="color:${ok ? "var(--ok)" : "var(--bad)"}">${ok ? "✓ Chính xác!" : "✗ Chưa đúng."}</b> <b>${esc(q.w.w)}</b> ${sayBtn(q.w.w)} — ${q.w.s.map(s => `${posTag(s[0])}${esc(s[2])}`).join(" · ")} ${q.w.t.length ? rootTags(q.w) : ""}</div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" data-act="qnext">${QZ.i + 1 < QZ.qs.length ? "Câu tiếp" : "Xem kết quả"} → <kbd style="color:var(--ink)">Enter</kbd></button></div>`;
  if (q.dir === "vi" && PREF.auto) speak(q.w.w);
}
function endQuiz() {
  const pct = Math.round(QZ.score / QZ.qs.length * 100), b = get("quiz", { n: 0, best: 0 }); b.n++; b.best = Math.max(b.best, pct); b.last = pct; put("quiz", b);
  const C = 2 * Math.PI * 62;
  $("#qbox").innerHTML = `<div class="card done-card"><div class="ring"><svg width="150" height="150" viewBox="0 0 150 150"><circle class="bgc" cx="75" cy="75" r="62"/><circle class="fg" id="rg" cx="75" cy="75" r="62" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 75 75)"/></svg><b>${pct}%</b></div>
    <h2 style="margin:.4em 0 .2em">${pct >= 90 ? "Xuất sắc! 🏆" : pct >= 70 ? "Tốt lắm! 🎉" : "Ôn thêm chút nữa nhé 💪"}</h2><p class="muted">Đúng ${QZ.score}/${QZ.qs.length}</p>
    ${QZ.wrong.length ? `<div class="chips" style="justify-content:center;margin:10px 0">${QZ.wrong.map(w => `<a class="chip" href="#/w/${encodeURIComponent(w.k)}">${esc(w.w)}</a>`).join("")}</div><button class="btn acc" data-act="qwrong">➕ Đưa ${QZ.wrong.length} từ sai vào ôn hôm nay</button>` : ""}
    <div class="row" style="justify-content:center;margin-top:12px"><button class="btn ghost" data-act="qagain">↻ Làm bài mới</button><a class="btn ghost" href="#/srs">Ôn tập SRS</a></div></div>`;
  requestAnimationFrame(() => setTimeout(() => { const r = $("#rg"); if (r) r.style.strokeDashoffset = C * (1 - pct / 100); }, 60));
  if (pct >= 70) setTimeout(confetti, 400);
}
function dueToday(w) { const s = SRS[w.k] || { r: 0, i: 0, e: 2.5, l: 0 }; SRS[w.k] = { ...s, d: today() }; delete SRS[w.k].t; }

/* ================= router & sự kiện ================= */
function route() {
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  const [, a, b, c] = (location.hash || "#/").split("/"); const app = $("#app");
  if (a === "day") app.innerHTML = viewDay(+b);
  else if (a === "w") { app.innerHTML = viewWord(b || ""); enAuto(KEY[decodeURIComponent(b || "")]); }
  else if (a === "anhanh") { app.innerHTML = viewEn(b || "all", c); drawEJob(); }
  else if (a === "browse") { location.replace("#/mine" + (BR.q ? "/" + encodeURIComponent(BR.q) : "")); return; }
  else if (a === "roots") app.innerHTML = viewRoots();
  else if (a === "lich") { app.innerHTML = viewLich(); }
  else if (a === "noi") { app.innerHTML = viewNoi(b || "", c); }
  else if (a === "luyen") { app.innerHTML = viewLuyen(b || "", c); if (PS.go) { PS.go = false; prStart(); } }
  else if (a === "srs") { app.innerHTML = viewSRS(b || "all", c); drawCard(); jitEnrich(SES.q.map(x => x.w)); }
  else if (a === "quiz") { app.innerHTML = viewQuiz(b, c); }
  else if (a === "enrich") { app.innerHTML = viewEnrich(b || "all", c); bindEnrich(); }
  else if (a === "add") { let cc = c; if (cc && cc.startsWith("ctx=")) { NEXTCTX = decodeURIComponent(cc.slice(4)); cc = undefined; } app.innerHTML = viewAdd(b ? decodeURIComponent(b) : "", cc); bindAdd(); }   // #/add/<từ>/ctx=<câu gặp> (extension mở khi chưa đăng nhập)
  else if (a === "mine") { app.innerHTML = viewMine(b ? decodeURIComponent(b) : null); bindMine(); }
  else if (a === "ai") { app.innerHTML = viewAI(); bindAI(); }
  else if (a === "thongke") app.innerHTML = viewStats();
  else if (a === "soat") { app.innerHTML = viewSoat(b || "all", c); drawCJob(); }
  else app.innerHTML = viewHome();
  hydrateImgs();
  $$(".nav a[data-r]").forEach(x => x.classList.toggle("on", x.dataset.r === (a || "") || (a === "ai" && x.dataset.r === "add") || (a === "enrich" && x.dataset.r === "")));
  if (!(a === "mine" && LIBKEEP)) window.scrollTo(0, 0);
  if (a === "" || !a) { const m = sessionStorage.getItem("stvScroll"); if (m) { sessionStorage.removeItem("stvScroll"); } }
}
document.addEventListener("click", e => {
  const s = e.target.closest("[data-say]"); if (s) { e.preventDefault(); e.stopPropagation(); speak(s.dataset.say, s); return; }
  const r = e.target.closest("[data-rate]"); if (r) return rate(+r.dataset.rate);
  const o = e.target.closest("[data-ans]"); if (o) return answerQ(+o.dataset.ans);
  const sg = e.target.closest(".seg[data-seg] button"); if (sg) { const k = sg.parentNode.dataset.seg; QS[k] = k === "n" ? +sg.dataset.v : sg.dataset.v; if (k === "scope" && !["day", "month"].includes(QS.scope)) QS.id = ""; $("#app").innerHTML = viewQuiz(); return; }
  const a = e.target.closest("[data-act]"); if (!a) return; const act = a.dataset.act;
  if (act === "flip") flip();
  if (act === "sesnew") { e.preventDefault(); clearSes(); SES = null; if ((location.hash.split("/")[1] || "") === "srs") route(); else location.hash = "#/srs"; }
  if (act === "qstart") startQuiz();
  if (act === "qnext") { QZ.i++; drawQ(); }
  if (act === "qagain") { $("#app").innerHTML = viewQuiz(); }
  if (act === "qwrong") { QZ.wrong.forEach(dueToday); saveSRS(); toast(`Đã đưa ${QZ.wrong.length} từ vào ôn hôm nay`); a.disabled = true; }
  if (act === "learnNow") { dueToday(KEY[a.dataset.k]); saveSRS(); toast("Đã đưa vào ôn hôm nay"); route(); }
  if (act === "xsdel") { e.preventDefault(); XS = get("xs", {}); XS[a.dataset.k] = (XS[a.dataset.k] || []).filter(x => String(x.t) !== a.dataset.t); if (!XS[a.dataset.k].length) delete XS[a.dataset.k]; put("xs", XS); syncMine(); toast("Đã bỏ nghĩa bổ sung"); route(); }
  if (act === "reset") { delete SRS[a.dataset.k]; saveSRS(); toast("Đã đặt lại"); route(); }
});
document.addEventListener("change", e => {
  const p = e.target.closest("[data-pref]"); if (p) { const k = p.dataset.pref; PREF[k] = p.type === "checkbox" ? p.checked : (k === "perSes" ? +p.value : p.value); savePref(); if (k === "perSes" || k === "first" || k === "order") { clearSes(); route(); } if (k === "dir" && SES) { SES.q.forEach((c, i) => { if (i >= SES.pos) { delete c.dir; delete c.cz; } }); saveSes(); } return; }
  if (e.target.id === "qm" && e.target.value) { QS.scope = "month"; QS.id = e.target.value; $("#app").innerHTML = viewQuiz(); }
});
document.addEventListener("keydown", e => {
  if (e.target.matches("input,select,textarea")) return; const a = (location.hash.split("/")[1] || "");
  if ($("#peek")) { if (e.key === "Escape") closePeek(); return; }
  if (a === "srs" && SES) { const c = SES.q[SES.pos], typed = c && TYPEM.includes(c.dir);
    if (e.key === " ") { e.preventDefault(); if (typed && !SES.flipped) { const i = $("#dIn"); if (i) i.focus(); } else flip(); }
    else if (e.key === "Enter" && SES.flipped && SES.allow && c) { e.preventDefault(); rate(DEFQ[c.res]); }
    else if (/^[1-4]$/.test(e.key)) rate(+e.key); else if (e.key.toLowerCase() === "s" && c) speak(c.w.w); }
  if (a === "quiz" && QZ && $("#qbox .opt")) { if (/^[1-4]$/.test(e.key)) answerQ(+e.key - 1); else if (e.key === "Enter" && QZ.done) { QZ.i++; drawQ(); } }
});
const tb = $("#theme"); function setTheme(d) { document.body.classList.toggle("dark", d); tb.textContent = d ? "☀️" : "🌙"; put("dark", d); }
tb.onclick = () => setTheme(!document.body.classList.contains("dark")); setTheme(get("dark", false));
window.addEventListener("hashchange", route);
// khởi động ở cuối stv_add.js (build nối stv_app.js + stv_add.js)
