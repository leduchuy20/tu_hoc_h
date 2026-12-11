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
function saveSum() {
  // tóm tắt cho trang tổng (index.html)
  const months = {}; MONTHS.forEach(m => { const ws = MONW[m]; months[m] = { total: ws.length, learned: ws.filter(w => SRS[w.k]).length, known: ws.filter(w => st(w) === "k").length }; });
  const sm = { months, mine: WORDS.filter(w => w.mine).length, extra: WORDS.filter(w => !w.mine && MINE[w.k]).length, auto: WORDS.filter(w => !MINE[w.k] && AUTO[w.k]).length, total: WORDS.length, learned: Object.keys(SRS).length, known: WORDS.filter(w => st(w) === "k").length, due: WORDS.filter(isDue).length, t: Date.now() };
  let sm0 = null; try { sm0 = JSON.parse(localStorage.getItem(P + "summary")); } catch (e) {}
  if (!sm0 || JSON.stringify(Object.assign({}, sm0, { t: 0 })) !== JSON.stringify(Object.assign({}, sm, { t: 0 }))) put("summary", sm);   // 10/12/2026: chỉ ghi khi số liệu đổi (trước ghi mỗi lần mở vì t = giờ → máy khác nhận tín hiệu Realtime)
}
function saveSRS() {
  put("srs", SRS);
  saveSum();
  badge();
}
function badge() { const n = WORDS.filter(isDue).length; ["dueBadge", "dueBadge2"].forEach(id => { const b = document.getElementById(id); if (b) { b.hidden = !n; b.textContent = n > 999 ? "999+" : n; } }); }

/* ================= tiện ích ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase();
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = a => a[Math.floor(Math.random() * a.length)];
const fmt = n => n.toLocaleString("vi-VN");
function toast(m) { const t = document.createElement("div"); t.className = "toast"; t.textContent = m; document.body.appendChild(t); setTimeout(() => t.remove(), 2200); }
/* biểu tượng nét (kiểu lucide, vẽ lại) cho giao diện mới 10/12/2026 */
const ICP = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', right: '<path d="M5 12h14M13 6l6 6-6 6"/>', left: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  chev: '<path d="m9 6 6 6-6 6"/>', flame: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.2 1-3.6 2.2-4.8.3 1.6 1.1 2.6 2.3 2.8C11 8.6 11 6 12 3z"/>',
  cards: '<rect x="3" y="7" width="13" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-3"/>',
  vol: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>', flip: '<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 21v-5h5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>', minus: '<path d="M5 12h14"/>', check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', mark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
};
const ico = (n, c) => `<svg class="ic${c ? " " + c : ""}" viewBox="0 0 24 24" aria-hidden="true">${ICP[n] || ""}</svg>`;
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
  // 10/12/2026: không lồng <a> trong <a> nữa (link gốc từ nằm trong thẻ làm trình duyệt tách thẻ thành nhiều khối rời) — link trùm cả thẻ bằng ::after
  return `<div class="card wi"><div class="hw"><span class="dot ${s}" title="${{ n: "Chưa học", l: "Đang học", k: "Đã thuộc" }[s]}"></span><a class="wi-a" href="#/w/${encodeURIComponent(w.k)}">${esc(w.w)}</a> ${sayBtn(w.w)}${rowPic(w)}${revN(SRS[w.k]) ? `<span class="rvn" title="${revInfo(SRS[w.k])}">🔁 ${revInfo(SRS[w.k], 1)}</span>` : ""}</div>
    <div class="senses">${w.s.map((x, i) => `<div>${posTag(x[0])}${x[1] ? `<span class="ipa">${esc(x[1])}</span> ` : ""}${esc(x[2])}${enLine(w, i, 1)}</div>`).join("")}${w.t.length ? `<div style="margin-top:3px">${rootTags(w)}</div>` : ""}</div></div>`;
}

/* ================= TỔNG QUAN ================= */
function viewHome() {   // Tổng quan (làm lại 06/12/2026): Hôm nay · Tiến độ & dự báo · Công cụ theo nhóm · Cần chú ý · ⚙️ cài đặt thu gọn
  const learned = Object.keys(SRS).length, known = WORDS.filter(w => st(w) === "k").length, due = WORDS.filter(isDue).length;
  const unl = WORDS.length - learned, per = PREF.perSes > 0 ? PREF.perSes : Infinity, nSes = Math.min(per, due + unl), saved = loadSes("all", "");
  const t = today(), agT = dayAgg(t) || { r: 0, nw: 0 }, stk = stkCalc(), need = todayNeed();
  // tốc độ ôn thật: trung bình ms / thẻ của 30 ngày gần nhất (mặc định 9 giây)
  let ms = 0, nr = 0; for (let d = t - 29; d <= t; d++) { const a = dayAgg(d); if (a) { ms += a.ms; nr += a.r; } }
  const spc = nr >= 10 ? Math.min(40000, Math.max(3000, ms / nr)) : 9000, left = saved ? saved.q.length - saved.pos : nSes, mn = Math.max(1, Math.round(left * spc / 60000));
  const goal = agT.r + due, pct = goal ? Math.min(1, agT.r / goal) : 1, R = 34, C = 2 * Math.PI * R;
  const ring = `<svg class="ring" viewBox="0 0 84 84" aria-hidden="true"><circle cx="42" cy="42" r="${R}" class="rbg"/><circle cx="42" cy="42" r="${R}" class="rfg" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}" transform="rotate(-90 42 42)"/></svg><div class="rtx"><b>${goal ? Math.round(pct * 100) + "%" : "✓"}</b></div>`;
  // ---- giao diện mới theo Figma (10/12/2026): khung tra từ + thẻ “Từ hôm nay” · Nhịp học hôm nay · Từ vừa lưu ----
  const cta = saved ? `<a class="btn go" href="#/srs">Ôn tiếp lượt dở ${ico("right")}</a>` : nSes ? `<a class="btn go" href="#/batdau">Bắt đầu ôn ${ico("right")}</a>` : `<a class="btn ghost go" href="#/lich">Xem lịch ôn ${ico("right")}</a>`;
  const pool = WORDS.filter(w => w.s.some(x => x[1])), wod = pool.length ? pool[(t * 7919) % pool.length] : WORDS[0];
  const rec = WORDS.filter(w => MINE[w.k] && MINE[w.k].at).sort((a, b) => MINE[b.k].at - MINE[a.k].at);
  for (let d = DAYS.length - 1; d >= 0 && rec.length < 6; d--) (DAYW[d] || []).slice().reverse().forEach(w => { if (rec.length < 6 && !rec.includes(w)) rec.push(w); });
  const tries = rec.slice(0, 3);
  const hero = `<section class="hhero">
      <div class="hh-l"><div class="kicker">Sổ từ vựng · Anh – Việt</div>
        <h1>Mỗi ngày, thêm một từ.</h1>
        <p class="hh-sub">Tra nghĩa, nghe phát âm và ôn lại đúng lúc.</p>
        <form class="hsearch" id="hsf" autocomplete="off">${ico("search")}<input id="hsq" type="search" placeholder="Nhập từ tiếng Anh để tra cứu…" spellcheck="false" aria-label="Tra từ"><button class="btn" type="submit">Tra từ ${ico("right")}</button><div class="qsl" id="hsl" hidden></div></form>
        ${tries.length ? `<div class="htry">Thử: ${tries.map(w => `<a class="chip" href="#/w/${encodeURIComponent(w.k)}">${esc(w.w)}</a>`).join("")}</div>` : ""}
        <div class="hh-meta">📒 <b>${fmt(WORDS.length)}</b> từ · ghi từ ${dayLabel(0)} → ${dayLabel(DAYS.length - 1)} · ${fmt(WORDS.filter(w => w.t.length).length)} từ nối với khoá <a href="${GT}">Gốc từ</a></div></div>
      <a class="hh-r" href="#/w/${encodeURIComponent(wod.k)}" title="Mở trang từ">
        <span class="wod-bg"></span><span class="wod-dot d1"></span><span class="wod-dot d2"></span><span class="wod-plus p1">+</span><span class="wod-plus p2">+</span>
        <span class="wod"><span class="wod-k">Từ hôm nay</span>${wod.s[0] && wod.s[0][0] ? `<span class="wod-pos">${esc(wod.s[0][0])}</span>` : ""}<b>${esc(wod.w)}</b><span class="ipa">${esc((wod.s.find(x => x[1]) || [])[1] || "")}</span><span class="wod-vi">${esc(wod.s[0] ? wod.s[0][2] : "")}</span></span></a>
    </section>`;
  const DOWS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"], dots = [];
  for (let d = t - 6; d <= t; d++) { const okd = dayOk(dayAgg(d)), fz = stk.fz && stk.fz[d]; dots.push(`<i class="${okd ? "on" : fz ? "fz" : d === t ? "td" : ""}" title="${DOWS[new Date(d * 86400000).getUTCDay()]} ${dayDate(d)}: ${okd ? "đã tính" : fz ? "ngày nghỉ 🧊" : d === t ? "hôm nay — chưa tính" : "bỏ lỡ"}"></i>`); }
  const pulse = `<h2 class="hsec">Nhịp học hôm nay</h2><div class="hpulse">
      <a class="card hp hstreak${stk.today ? " on" : ""}" href="#/thongke" title="Thống kê, streak, huy hiệu"><div class="hp-h"><span class="hp-i fl">${ico("flame")}</span>Chuỗi ngày học</div>
        <div class="hp-n"><b>${stk.cur}</b> ngày</div><div class="sdots">${dots.join("")}</div>
        <small>${stk.today ? `<em class="ok">✓ Hôm nay đã tính</em>` : need ? `Còn: ${need}` : ""}</small></a>
      <a class="card hp hgoal" href="#/lich"><div class="hp-h">Mục tiêu trong ngày</div>
        <div class="hg-r"><div class="hring">${ring}</div><div><div class="hp-n"><b>${fmt(agT.r)}/${fmt(goal || agT.r)}</b></div><small>thẻ đã ôn hôm nay</small></div></div></a>
      <div class="card hp hnow${due || saved ? " due" : ""}"><div class="hn-l"><span class="hp-i cd">${ico("cards")}</span>
        <div class="hbig">${saved ? `Còn <b>${fmt(left)}</b> thẻ của lượt dở` : due ? `Cần ôn tập hôm nay` : `Đã ôn hết thẻ đến hạn 🎉`}</div>
        <div class="hsub">${due ? `<b>${fmt(due)}</b> thẻ đến hạn · ` : ""}${nSes || saved ? `≈ ${mn} phút cho lượt ${saved ? "này" : nSes + " thẻ"} · ` : ""}✨ ${fmt(unl)} từ chưa học</div></div>${cta}</div>
    </div>`;
  const STL = { n: ["new", "mark", "Mới"], l: ["lrn", "mark", "Đang học"], k: ["ok", "check", "Đã thuộc"] };
  const recent = `<div class="hsech"><h2 class="hsec">Từ vừa lưu</h2><a class="cnt" href="#/mine">${fmt(WORDS.length)} từ · xem hết ${ico("chev")}</a></div>
    <div class="card rtab"><div class="rt-h"><span>Từ vựng</span><span>Phiên âm</span><span>Loại từ</span><span>Trạng thái</span><span></span></div>
    ${rec.slice(0, 6).map(w => { const k = isDue(w) ? ["due", "clock", "Cần ôn"] : STL[st(w)], ip = (w.s.find(x => x[1]) || [])[1] || "", ps = [...new Set(w.s.map(x => x[0]).filter(Boolean))].map(x => x.split("/").map(p => POSN[p] || p).join(" / ")).slice(0, 2).join(", ");
      return `<a class="rt-r" href="#/w/${encodeURIComponent(w.k)}"><b>${esc(w.w)}</b><span class="ipa">${esc(ip)}</span><span class="rt-p">${esc(ps) || "—"}</span><span><span class="stb ${k[0]}">${ico(k[1])}${k[2]}</span></span>${ico("chev", "rt-c")}</a>`; }).join("")}</div>`;
  // tiến độ + 14 ngày đã ôn + 7 ngày tới đến hạn
  const past = []; for (let d = t - 13; d <= t; d++) { const a = dayAgg(d); past.push({ d, v: a ? a.r : 0 }); }
  const fut = []; for (let i = 0; i < 7; i++) fut.push({ d: t + i, v: 0 });
  Object.values(SRS).forEach(s => { const i = s.t ? Math.max(0, Math.min(99, dayOf(s.t) - t)) : s.d - t; if (i <= 0) fut[0].v++; else if (i < 7) fut[i].v++; });
  const DOW = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"], dw = d => DOW[new Date(d * 86400000).getUTCDay()];
  const bars = (arr, cls, lab) => { const mx = Math.max(1, ...arr.map(x => x.v)); return `<div class="mbars ${cls}">${arr.map((x, i) => `<div class="mb${x.d === t ? " now" : ""}" title="${lab(x, i)}: ${fmt(x.v)} thẻ"><span class="mv">${x.v ? fmt(x.v) : ""}</span><i style="height:${Math.max(x.v ? 6 : 2, x.v / mx * 100)}%"></i><small>${cls === "fut" ? (i ? dw(x.d) : "Nay") : (i % 2 === 1 || x.d === t ? (x.d === t ? "Nay" : dayDate(x.d)) : "")}</small></div>`).join("")}</div>`; };
  const prog = `<div class="card hprog"><div class="row" style="justify-content:space-between"><div class="kicker">Tiến độ cả sổ</div><a class="mini" href="#/thongke">📊 Thống kê chi tiết →</a></div>
      <div class="pnum"><span><b style="color:var(--ok)">${fmt(known)}</b> đã thuộc</span><span><b style="color:var(--acc)">${fmt(learned - known)}</b> đang học</span><span><b>${fmt(unl)}</b> chưa học</span><span class="muted">/ ${fmt(WORDS.length)} từ</span></div>
      <div class="bar big"><i class="k" style="width:${known / WORDS.length * 100}%"></i><i class="l" style="width:${(learned - known) / WORDS.length * 100}%"></i></div>
      <div class="pcharts"><div><div class="ct">Đã ôn 14 ngày qua <span>${fmt(past.reduce((a, x) => a + x.v, 0))} thẻ</span></div>${bars(past, "past", x => "Ngày " + dayDate(x.d))}</div>
      <div><div class="ct">Đến hạn 7 ngày tới <span>${fmt(fut.reduce((a, x) => a + x.v, 0))} thẻ</span></div>${bars(fut, "fut", (x, i) => i ? dw(x.d) + " " + dayDate(x.d) : "Hôm nay (gồm thẻ quá hạn)")}</div></div></div>`;
  // công cụ theo nhóm
  const leech = WORDS.filter(isLeech), chk = chkOpen().length, ai = WORDS.filter(w => w.x && w.x.ai).length, en = WORDS.filter(enFresh).length;
  const tile = (href, ico, name, desc, num, warn) => `<a class="tile${warn ? " warn" : ""}" href="${href}"><span class="ti">${ico}</span><span class="tt"><b>${name}</b><small>${desc}</small></span>${num != null ? `<span class="tn">${num}</span>` : ""}</a>`;
  const tools = `<div class="tgroups">
      <div class="tg"><h3>Học & luyện</h3>${tile("#/luyen", "✍️", "Luyện", "Gõ từ, nghe – viết, điền vào câu, viết câu")}${tile("#/quiz", "📝", "Quiz", "Trắc nghiệm nhanh 10 câu")}${tile("#/noi", "🗣️", "Luyện nói", "Nghe – nhại, mẫu câu, trò chuyện với AI")}${tile("#/luyen/quen", "😵", "Từ hay quên", "Quên từ 2 lần trở lên", leech.length || null, leech.length)}</div>
      <div class="tg"><h3>Sổ của tôi</h3>${tile("#/add", "➕", "Thêm từ", "Gõ, dán đoạn văn, hoặc từ extension")}${tile("#/mine", "📚", "Từ của tôi", "Tìm, lọc, sửa mọi từ trong sổ", fmt(WORDS.length))}${tile("#/soat", "🔎", "Soát nghĩa", chk ? "Nghĩa AI nghi sai, cần bạn xem lại" : "AI kiểm tra nghĩa đã ghi", chk ? "⚠️ " + chk : null, chk)}${tile("#/roots", "🧬", "Gốc từ", "Từ trong sổ nối với khoá Gốc từ", fmt(WORDS.filter(w => w.t.length).length))}</div>
      <div class="tg"><h3>AI bổ sung</h3>${tile("#/enrich/all", "🤖", "Bổ sung AI", "Câu ví dụ, mẹo nhớ, họ từ, hình", fmt(ai) + "/" + fmt(WORDS.length))}${tile("#/anhanh", "📖", "Anh – Anh", "Định nghĩa tiếng Anh kiểu Cambridge", fmt(en) + "/" + fmt(WORDS.length))}${tile("#/lienquan", "🔗", "Từ liên quan", "Đồng / trái nghĩa, collocation, thành ngữ, họ từ", fmt(WORDS.filter(relOk).length) + "/" + fmt(WORDS.length))}${tile("#/ai", "⚙️", "Key AI", "DeepSeek / Gemini dùng cho các phần AI", aiKey() ? "✓" : "chưa có", !aiKey())}</div>
    </div>`;
  // cần chú ý: hay quên (từ vừa thêm đã có ở bảng “Từ vừa lưu”)
  const chip = w => `<a class="chip" href="#/w/${encodeURIComponent(w.k)}" data-peekw="${esc(w.k)}">${esc(w.w)}</a>`;
  const lch = leech.sort((a, b) => (SRS[b.k].l || 0) - (SRS[a.k].l || 0)).slice(0, 12);
  const att = lch.length ? `<div class="card hatt"><div><div class="ct">😵 Hay quên <a class="mini" href="#/luyen/quen">luyện riêng →</a></div><div class="chips">${lch.map(chip).join("")}</div></div></div>` : "";
  const dirL = { en: "Anh → nghĩa", vi: "nghĩa → Anh", mix: "trộn hai chiều", type: "gõ từ", listen: "nghe → viết", cloze: "điền vào câu", speak: "nói từ", all: "trộn mọi kiểu" }[PREF.dir] || "";
  const sets = `<details class="card setbox"${sessionStorage.getItem("stvSet") ? " open" : ""}><summary><span>⚙️ Cài đặt ôn tập</span><small>${PREF.perSes || "Tất cả"} thẻ / lượt · ${dirL} · ${{ old: "cũ trước", new: "mới trước", mix: "xen kẽ" }[PREF.first]}</small></summary>
    <div class="settings">
      <label>Số thẻ mỗi lượt ôn <select data-pref="perSes">${[10, 15, 20, 30, 50, 100, 200, 0].map(n => `<option value="${n}" ${n == PREF.perSes ? "selected" : ""}>${n || "Tất cả"}</option>`).join("")}</select></label>
      <label>Ưu tiên trong lượt <select data-pref="first"><option value="old" ${PREF.first === "old" ? "selected" : ""}>Ôn từ cũ trước</option><option value="new" ${PREF.first === "new" ? "selected" : ""}>Học từ mới trước</option><option value="mix" ${PREF.first === "mix" ? "selected" : ""}>Xen kẽ cũ / mới</option></select></label>
      <label>Thứ tự học từ mới <select data-pref="order"><option value="seq" ${PREF.order === "seq" ? "selected" : ""}>Theo ngày trong sổ</option><option value="rand" ${PREF.order === "rand" ? "selected" : ""}>Ngẫu nhiên</option></select></label>
      <label>Kiểu thẻ khi ôn <select data-pref="dir">${[["en", "Lật thẻ · tiếng Anh → nghĩa"], ["vi", "Lật thẻ · nghĩa → tiếng Anh"], ["mix", "Lật thẻ · trộn hai chiều"], ["type", "✍️ Gõ từ (nhìn nghĩa)"], ["listen", "🎧 Nghe → viết"], ["cloze", "🧩 Điền vào câu"], ["speak", "🗣️ Nói từ (nhìn nghĩa)"], ["all", "🎲 Trộn mọi kiểu"]].map(([v, l]) => `<option value="${v}" ${PREF.dir === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label>Tự đọc từ khi lật thẻ <input type="checkbox" data-pref="auto" ${PREF.auto ? "checked" : ""}></label>
      <label>Hiện phiên âm ở mặt trước <input type="checkbox" data-pref="ipa" ${PREF.ipa ? "checked" : ""}></label>
      <label title="Khi mở phiên ôn, AI bổ sung trước câu ví dụ, mẹo nhớ, ảnh cho các thẻ chưa có (cần API key)">🤖 Tự bổ sung AI cho thẻ khi ôn <input type="checkbox" data-pref="autoAI" ${PREF.autoAI !== false ? "checked" : ""}></label>
      <label>Bỏ qua màn hình chuẩn bị, vào thẳng lượt ôn <input type="checkbox" data-pref="skipSetup" ${PREF.skipSetup ? "checked" : ""}></label>
      <a class="mini" href="#/batdau" data-act="setup">⚙️ Mở màn hình chuẩn bị lượt ôn →</a>
      <p class="muted" style="font-size:13px;margin:4px 0 0">Ôn tập theo kiểu lặp lại ngắt quãng (SRS): từ nhớ tốt được hẹn ôn thưa dần (1 → 3 → 7 → 15 ngày…), từ hay quên quay lại sớm. Kiểu gõ / nghe / điền câu chỉ dùng cho từ đã học; từ mới vẫn lật thẻ lần đầu.</p>
    </div></details>`;
  return `<div class="view home">
  ${hero}
  ${pulse}
  ${recent}
  <h2 class="hsec">Tiến độ & công cụ</h2>
  ${prog}
  ${tools}
  ${att}
  ${sets}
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
  <div class="row" style="margin-bottom:16px"><a class="btn acc" href="#/batdau/day/${di}">▶ Học & ôn từ của ngày này</a><a class="btn ghost" href="#/quiz/day/${di}">Quiz ngày này</a>${ws.some(w => !w.x) ? `<a class="btn ghost" href="#/enrich/day/${di}">🤖 Bổ sung AI (${ws.filter(w => !w.x).length} từ)</a>` : ""}</div>
  <div class="wl">${ws.map(wordRow).join("")}</div></div>`;
}

/* ================= TỪ ================= */
function viewWord(k) {   // làm lại 10/12/2026 theo frame “Chi tiết từ vựng” (Figma): đầu trang lớn, cột Nghĩa + cột phụ (Word form, Từ liên quan, Gốc từ)
  const w = KEY[decodeURIComponent(k)]; if (!w) return `<div class="view"><p>Không tìm thấy từ.</p></div>`;
  const s = SRS[w.k], stt = st(w), dueNow = isDue(w);
  const same = new Set(); w.t.forEach(([m, i]) => WORDS.forEach(x => { if (x !== w && x.t.some(t => t[0] === m && t[1] === i)) same.add(x); }));
  const pz = w.bd ? `<div class="card wcard"><h3>Tách theo khoá Gốc từ</h3><div class="pieces">${w.bd.map((p, i) => `<span class="pz ${p[1]}" style="animation-delay:${i * .12}s">${esc(p[0])}<small>${esc(p[2])}</small></span>`).join("")}</div></div>` : "";
  const ips = [...new Set(w.s.map(x => x[1]).filter(Boolean))], pss = [...new Set(w.s.map(x => x[0]).filter(Boolean))];
  const stb = dueNow ? ["due", "clock", "Cần ôn"] : { n: ["new", "mark", "Chưa học"], l: ["lrn", "mark", "Đang học"], k: ["ok", "check", "Đã thuộc"] }[stt];
  const when = s ? (dueNow ? "ôn lại ngay" : s.t ? "ôn lại " + inDays(s.d, s.t) : s.d <= today() ? "ôn lại hôm nay" : "ôn lại sau " + (s.d - today()) + " ngày (" + dayDate(s.d) + ")") : "chưa vào lịch ôn";
  const main = !s || s.d > today() ? `<button class="btn" data-act="learnNow" data-k="${esc(w.k)}">${ico("plus")} Đưa vào ôn hôm nay</button>` : `<a class="btn" href="#/srs">${ico("cards")} Ôn tập ngay</a>`;
  const roots = w.t.length ? `<div class="card wcard"><h3>🧬 Gốc từ liên quan</h3><div class="chips">${w.t.map(([m, i]) => { const it = D.items[m + "-" + i]; return `<a class="rt" href="${GT}#/m/${m}/${i}">🧬 ${esc(it[0])} = ${esc(it[1])} · bài ${m} →</a>`; }).join("")}</div>
      ${same.size ? `<div class="muted" style="font-size:13.5px;margin:10px 0 6px">Cùng gốc trong sổ của bạn:</div><div class="chips">${[...same].slice(0, 40).map(x => `<a class="chip" href="#/w/${encodeURIComponent(x.k)}">${esc(x.w)}</a>`).join("")}</div>` : ""}</div>` : "";
  return `<div class="view wordv wp">
  <div class="wcrumb"><a href="javascript:history.back()">${ico("left")} Quay lại</a>${ico("chev", "cs")}<span>${esc(w.w)}</span></div>
  <section class="whero">
    <div class="kicker">Mục từ Anh – Việt</div>
    <div class="whw"><span class="w">${esc(w.w)}</span>${pss.length ? `<span class="wlv">${pss.map(esc).join(" · ")}</span>` : ""}</div>
    <div class="wmeta"><button class="say sq" data-say="${esc(w.w)}" title="Nghe">${ico("vol")}</button>${ips.length ? `<span class="ipa">${ips.map(esc).join(" · ")}</span>` : ""}${pss.length ? `<span class="wpos">${pss.map(x => x.split("/").map(p => POSN[p] || p).join(" / ")).join(", ")}</span>` : ""}
      <span class="stb ${stb[0]}">${ico(stb[1])}${stb[2]}</span>
      <span class="wact">${main}</span></div>
    <div class="wsub">${s && revN(s) ? `🔁 ${revInfo(s)} · ` : ""}${when}</div>
  </section>
  <div class="wgrid"><div class="wmain">
    <div class="card wp"><h2 class="wh">Nghĩa tiếng Việt</h2>
    ${w.s.map((x, i) => `<div class="sense"><span class="sn">${i + 1}</span>${posTag(x[0])}${x[0] ? `<span class="muted" style="font-size:13px">${x[0].split("/").map(p => POSN[p] || p).join(" / ")}</span>` : ""} ${x[1] && ips.length > 1 ? `<span class="ipa">${esc(x[1])}</span>` : ""}<div class="vi">${esc(x[2])}</div>${enLine(w, i)}${!x[4] && !w.mine && isFixed(w, i) ? `<div class="dl">✏️ Bạn đã sửa · nghĩa gốc trong file: <i>${esc(w.o[i])}</i></div>` : ""}${x[3].length ? `<div class="dl">Ghi ngày: ${x[3].map(d => `<a href="#/day/${d}">${dayLabel(d)}</a>`).join(", ")}</div>` : ""}${x[4] ? `<div class="dl">🌐 Gặp trên web${x[4].c ? `: <i>“${esc(x[4].c)}”</i>` : ""}${/^https?:\/\//.test(x[4].u) ? ` · <a href="${esc(x[4].u)}" target="_blank" rel="noopener">nguồn</a>` : ""} · <a href="#" data-act="xsdel" data-k="${esc(w.k)}" data-t="${x[4].t}">bỏ nghĩa này</a></div>` : ""}</div>`).join("")}${enFoot(w)}
    ${exBlock(w)}</div>
    ${w.mine ? "" : chkBanner(w)}<div id="fixw"></div>
    ${ejInfo(w) || xInfo(w) ? `<div class="card wcard wx">${ejInfo(w)}${xInfo(w)}</div>` : ""}
    ${wrPast(w)}
    <div class="row wacts">${w.mine ? "" : `<button class="btn ghost sm" data-fx="open" data-k="${esc(w.k)}">✏️ Sửa nghĩa</button>`}<a class="btn ghost sm" href="#/luyen/viet/${encodeURIComponent(w.k)}">✍️ Viết câu</a>${s ? `<button class="btn ghost sm" data-act="reset" data-k="${esc(w.k)}">↺ Đặt lại thành chưa học</button>` : ""}${wordActs(w)}</div>
  </div>
  <aside class="wside">
    ${wfBlock(w)}
    ${relBlock(w)}
    ${pz}
    ${roots}
  </aside></div></div>`;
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
  return `<div class="view srs"><div class="shtop"><a href="#/" class="sexit2">${ico("left")} Thoát ôn tập</a><a href="#/" class="sexit" title="Thoát lượt ôn (lượt dở được giữ)">✕</a><span class="sh-r"><a href="#" class="ssetb" data-act="setup" title="Tuỳ chỉnh lượt ôn (số thẻ, kiểu thẻ, thứ tự…)">⚙️ Tuỳ chỉnh</a><span class="scount">${ico("cards")}<span id="scount"></span></span></span></div>
    <h1 class="stitle">${esc(SES.title)}</h1><p class="ssub">Nhớ lại nghĩa trước khi lật thẻ · <a href="#/lich">📅 Lịch ôn</a></p>
    ${SES.resumed && SES.pos ? `<div class="note" style="font-size:14px;margin-bottom:8px">↩ Đang ôn tiếp lượt dở (đã ôn ${SES.pos} thẻ). <a href="#" data-act="sesnew">Bắt đầu lượt mới</a></div>` : ""}
    <div class="sprog"><span>Tiến độ phiên ôn</span><b id="sdone2"></b></div><div class="qbar sbar"><i id="sbar"></i></div>
    <div class="shead"><div id="sinfo"></div><div id="sundo"></div></div><div class="muted" id="jit" style="font-size:12.5px"></div><div id="sbox"></div>
    <p class="muted khint" style="font-size:13px;text-align:center;margin-top:16px"><kbd>Space</kbd> lật thẻ · <kbd>Enter</kbd> kiểm tra (thẻ gõ) · <kbd>1</kbd> Quên <kbd>2</kbd> Khó <kbd>3</kbd> Nhớ <kbd>4</kbd> Dễ · <kbd>S</kbd> nghe · <kbd>Z</kbd> hoàn tác</p></div>`;
}
function drawCard() {
  const box = $("#sbox"); if (!box || !SES) return;
  const left = SES.q.length - SES.pos;
  $("#sinfo").innerHTML = sesHead(); drawUndo();
  $("#sbar").style.width = (SES.total ? Math.min(100, SES.pos / (SES.pos + left) * 100) : 100) + "%";
  { const tt = SES.pos + left, a = $("#scount"), b = $("#sdone2"); if (a) a.textContent = left > 0 ? `Thẻ ${SES.pos + 1} / ${tt}` : `Xong ${tt} thẻ`; if (b) b.textContent = `${SES.pos}/${tt} thẻ đã ôn`; }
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
  const side = { en: "EN · Từ vựng", vi: "VI · Nghĩa → EN", type: "Gõ từ", listen: "Nghe → viết", cloze: "Điền vào câu", speak: "Nói từ" }[c.dir] || "Thẻ";
  box.innerHTML = `<div class="card fc${typed ? "" : " tap"}"${typed ? "" : ' title="Chạm vào thẻ để lật (hoặc phím Space)"'}><div class="fctop"><span class="tag ${catOf(c) === "nw" ? "new" : catOf(c) === "ln" ? "lrn" : "rev"}">${{ nw: "✨ Từ mới", ln: "🟠 Đang học", rv: "🔁 Ôn lại" }[catOf(c)]}${!c.nw && revN(s0) ? `<span class="tagn"> · đã ôn ${revInfo(s0, 1)} lần</span>` : ""}</span><span class="fside">${side}${c.dir === "listen" ? "" : sayBtn(w.w)}</span></div>${front}
    <div id="ans"></div></div><div id="rates">${SES.flipped || typed ? "" : `<div class="rate one"><button class="flipb" data-act="flip">${ico("flip")}<b>Lật thẻ</b><kbd>Space</kbd></button></div>`}</div>`;
  // 10/12/2026: nút “Hiện đáp án” và 4 nút chấm cùng nằm ở thanh dính đáy màn hình (#rates, CSS sticky) — mặt sau dài không phải cuộn xuống tìm nút;
  // sang thẻ mới mà đang cuộn xuống thì đưa đầu thẻ về tầm nhìn.
  const ct = box.getBoundingClientRect().top; if (ct < 0) window.scrollTo(0, Math.max(0, scrollY + ct - 90));
  if (c.dir === "en" && PREF.auto) speak(w.w);
  if (c.dir === "listen") setTimeout(() => speak(w.w), 250);
  if (typed) dFocus();
}
function flip(given) {
  if (!SES || SES.flipped || SES.pos >= SES.q.length) return; SES.flipped = true;
  const c = SES.q[SES.pos], w = c.w, typed = TYPEM.includes(c.dir);
  const ban = typed ? srsCheck(given) : ""; SES.allow = typed ? srsAllow(c.res) : null;
  $("#ans").innerHTML = `${ban}<div class="ans">${c.dir !== "en" ? backHead(w) : ""}<div class="blk" id="ansm">${ansSenses(w)}</div>${chkBanner(w)}${exBlock(w)}${memoBlock(w)}
    <div class="ameta"><span class="am-i">📅 Ghi ${w.days.map(dayLabel).join(", ")}${revN(SRS[w.k]) ? " · 🔁 " + revInfo(SRS[w.k]) : ""}</span><span class="am-b">${w.mine ? "" : `<a class="abtn" href="#" data-fx="open" data-k="${esc(w.k)}">✏️ Sửa nghĩa</a>`}<a class="abtn pr" href="#/w/${encodeURIComponent(w.k)}" data-peekw="${esc(w.k)}" title="Xem đủ: Word form, Từ liên quan, gốc từ… (không rời lượt ôn)">📄 Chi tiết từ ${ico("chev")}</a></span></div>${wrBox(w, false)}</div>`;
  { const f = $(".fc"); if (f) { f.classList.add("back"); f.classList.remove("tap"); f.removeAttribute("title"); } } hydrateImgs(); drawRates(); enCard(w);
  if ((c.dir === "vi" || (typed && c.dir !== "listen")) && PREF.auto) speak(w.w);
}
// Nút chấm thẻ. Thẻ kiểu gõ: gõ sai chỉ còn Quên, gần đúng Quên / Khó, đúng Khó / Nhớ / Dễ. Enter = nút gợi ý (viền đậm).
function drawRates() {
  const c = SES.q[SES.pos], s0 = SRS[c.w.k], al = SES.allow || [1, 2, 3, 4], df = SES.allow ? DEFQ[c.res] : 0;
  $("#rates").innerHTML = `<div class="rq">Bạn nhớ từ này đến mức nào?</div><div class="rate${al.length < 4 ? " few" : ""}">${[[1, "Quên", "x"], [2, "Khó", "minus"], [3, "Nhớ", "check"], [4, "Dễ", "spark"]].filter(([q]) => al.includes(q)).map(([q, l, ic]) => { const n = next(s0, q); return `<button class="r${q}${q === df ? " def" : ""}" data-rate="${q}" title="Phím ${q}${q === df ? " hoặc Enter" : ""} · gặp lại ${n.h || n.i > 0 ? "sau " + ivNext(n) : "ở lượt ôn sau"}">${ico(ic, "ri")}<b>${l}</b><small>${n.h || n.i > 0 ? ivNext(n) : "lượt sau"}</small><kbd>${q}</kbd></button>`; }).join("")}</div>`;
}
function srsOverride() {
  const c = SES && SES.q[SES.pos]; if (!c || !SES.flipped || !TYPEM.includes(c.dir) || c.res === "ok") return;
  c.res = "ok"; SES.allow = srsAllow("ok"); const b = $(".dban"); if (b) b.outerHTML = drillBanner(c.w, c.dir, c.cz, "ok", c.given); drawRates();
}
function rate(q) {
  if (!SES || !SES.flipped || (SES.allow && !SES.allow.includes(q))) return; const c = SES.q[SES.pos], w = c.w;
  // Quên: không quay lại trong lượt này — thẻ đến hạn ngay, vào lượt ôn sau.
  const isNew = !SRS[w.k], ms = Date.now() - (SES.shown || Date.now());
  (SES.hist = SES.hist || []).push({ k: w.k, prev: SRS[w.k] ? JSON.parse(JSON.stringify(SRS[w.k])) : null, q, isNew, ms }); if (SES.hist.length > 20) SES.hist.shift();
  SRS[w.k] = next(SRS[w.k], q); SES.stat[q] = (SES.stat[q] || 0) + 1;
  saveSRS(); logRate(q, isNew, ms); SES.pos++; SES.flipped = false; SES.allow = null; saveSes(); drawCard();
}

/* ---------- giao diện ôn (06/12/2026): đầu lượt, mặt sau chia khối, hoàn tác ---------- */
const catOf = c => c.nw ? "nw" : (SRS[c.w.k] && SRS[c.w.k].i >= 7 ? "rv" : "ln");   // mới · đang học (khoảng ôn < 7 ngày) · ôn lại
function sesHead() {
  const rest = SES.q.slice(SES.pos), n = { nw: 0, ln: 0, rv: 0 }; rest.forEach(c => n[catOf(c)]++);
  const cur = rest[0] ? catOf(rest[0]) : "", st = SES.stat, done = SES.pos, tot = SES.pos + rest.length;
  const chip = (k, ico, lab, tip) => `<span class="sc ${k}${cur === k ? " cur" : ""}" title="${tip}">${ico} <b>${n[k]}</b> ${lab}</span>`;
  return `<div class="scs">${chip("nw", "✨", "mới", "Từ chưa học lần nào")}${chip("ln", "🟠", "đang học", "Khoảng ôn dưới 7 ngày hoặc vừa quên")}${chip("rv", "🔁", "ôn lại", "Đã nhớ được từ 7 ngày trở lên")}<span class="sdone">${done} / ${tot}</span></div>${done ? `<div class="sst">Đã chấm: <span class="q1">${st[1] || 0} Quên</span> · <span class="q2">${st[2] || 0} Khó</span> · <span class="q3">${st[3] || 0} Nhớ</span> · <span class="q4">${st[4] || 0} Dễ</span></div>` : ""}`;
}
function drawUndo() {
  const u = $("#sundo"); if (!u) return; const h = SES && SES.hist && SES.hist[SES.hist.length - 1];
  u.innerHTML = h && SES.pos > 0 && SES.q[SES.pos - 1] && SES.q[SES.pos - 1].w.k === h.k ? `<button class="undo" data-act="undo" title="Phím Z">↶ Hoàn tác <span>${esc(KEY[h.k] ? KEY[h.k].w : h.k)} → ${["", "Quên", "Khó", "Nhớ", "Dễ"][h.q]}</span></button>` : "";
}
function undoRate() {
  if (!SES || !SES.hist || !SES.hist.length || SES.pos <= 0) return;
  const h = SES.hist.pop(), c = SES.q[SES.pos - 1]; if (!c || c.w.k !== h.k) return;
  if (h.prev) SRS[h.k] = h.prev; else delete SRS[h.k];
  SES.stat[h.q] = Math.max(0, (SES.stat[h.q] || 0) - 1); SES.pos--; SES.flipped = false; SES.allow = null; delete c.res; delete c.given;
  saveSRS(); if (typeof unlogRate === "function") unlogRate(h.q, h.isNew, h.ms); saveSes(); drawCard();
  toast("↶ Đã hoàn tác: " + c.w.w);
}
function ipaOne(w) { const a = [...new Set(w.s.map(x => x[1]).filter(Boolean))]; return a.length ? `<span class="ipa">${esc(a.slice(0, 2).join(" · "))}</span>` : ""; }
function backHead(w) { return `<div class="aw"><span class="w">${esc(w.w)}</span>${ipaOne(w)}${sayBtn(w.w)}</div>`; }
function hlWord(t, w) {   // tô đậm từ đang ôn trong câu (cả dạng chia: unwind → unwinding, study → studied)
  const e = esc(t), base = w.w.replace(/\s*\/.*$/, "").replace(/\b(somebody|someone|something|sb|sth|one's|one)\b/gi, " ").replace(/[^A-Za-z' -]+/g, " ").trim();
  const parts = base.split(/\s+/).filter(x => x.length > 1).slice(0, 5); if (!parts.length) return e;
  const stem = p => p.length > 4 ? p.replace(/(e|y)$/i, "") : p, q = p => stem(p).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[a-z']*";
  try { const rx = new RegExp("\\b(" + parts.map(q).join("(?:\\s+\\S+){0,3}?\\s+") + ")", "i"); return rx.test(e) ? e.replace(rx, '<b class="hl">$1</b>') : e.replace(new RegExp("\\b(" + q(parts[0]) + ")", "i"), '<b class="hl">$1</b>'); } catch (er) { return e; }
}
function exBlock(w) {   // câu bạn gặp (eJOY / extension / thêm từ) + câu ví dụ AI có dịch
  const m = w.x || {}, a = m.ai || {}, j = w.ej || {}, out = [];
  const mine = m.ctx || j.c || "", ex = (a.examples || []).find(x => x.en && x.en !== mine);
  if (mine) out.push(`<div class="exr"><div class="exl">📌 Câu bạn gặp</div><div class="exs">${hlWord(mine, w)} ${sayBtn(mine)}</div>${m.ctx && a.context_vi ? `<div class="exv">→ nghĩa trong câu: ${esc(a.context_vi)}</div>` : ""}</div>`);
  if (ex) out.push(`<div class="exr"><div class="exl">💬 Ví dụ <span class="aibadge">AI</span></div><div class="exs">${hlWord(ex.en, w)} ${sayBtn(ex.en)}</div>${ex.vi ? `<div class="exv">${esc(ex.vi)}</div>` : ""}</div>`);
  else if (!mine && j.e) out.push(`<div class="exr"><div class="exl">💬 Ví dụ</div><div class="exs">${hlWord(j.e, w)} ${sayBtn(j.e)}</div></div>`);
  return out.length ? `<div class="blk exb">${out.join("")}</div>` : "";
}
function memoBlock(w) {   // hình / emoji + mẹo nhớ + tách gốc từ
  const m = w.x || {}, a = m.ai || {};
  const pic = m.img ? picTag(w.k, "pic sm") : m.emoji ? `<div class="emo">${esc(m.emoji)}</div>` : "";
  const pz = w.bd ? `<div class="pieces">${w.bd.map((p, i) => `<span class="pz ${p[1]}" style="animation-delay:${i * .1}s;font-size:15px">${esc(p[0])}<small>${esc(p[2])}</small></span>`).join("")}</div>` : "";
  const body = (a.mnemonic ? `<div class="mn">💡 ${esc(a.mnemonic)} <span class="aibadge">AI</span></div>` : "") + pz + (w.t.length ? `<div class="rts">${rootTags(w)}</div>` : "");
  return pic || body ? `<div class="blk memo">${pic ? `<div class="mv">${pic}</div>` : ""}<div class="mb">${body}</div></div>` : "";
}
function enCard(w) {   // mặt sau thẻ: chưa có định nghĩa Anh – Anh mà có key → viết luôn cho từ này (lặng lẽ, lỗi thì thôi)
  if (typeof enFresh !== "function" || enFresh(w) || !aiKey() || EN_BUSY[w.k]) return;
  EN_BUSY[w.k] = 1;
  enAsk([w]).catch(() => {}).then(() => { delete EN_BUSY[w.k]; const c = SES && SES.q[SES.pos]; if (c && c.w === w && SES.flipped && $("#ansm")) $("#ansm").innerHTML = ansSenses(w); });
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
  else if (a === "w") { app.innerHTML = viewWord(b || ""); const ww = KEY[decodeURIComponent(b || "")]; enAuto(ww); relAuto(ww); }
  else if (a === "lienquan") { app.innerHTML = viewRel(b || "all", c); drawRJob(); }
  else if (a === "anhanh") { app.innerHTML = viewEn(b || "all", c); drawEJob(); }
  else if (a === "browse") { location.replace("#/mine" + (BR.q ? "/" + encodeURIComponent(BR.q) : "")); return; }
  else if (a === "roots") app.innerHTML = viewRoots();
  else if (a === "lich") { app.innerHTML = viewLich(); }
  else if (a === "noi") { app.innerHTML = viewNoi(b || "", c); }
  else if (a === "luyen") { app.innerHTML = viewLuyen(b || "", c); if (PS.go) { PS.go = false; prStart(); } }
  else if (a === "srs") { app.innerHTML = viewSRS(b || "all", c); drawCard(); jitEnrich(SES.q.map(x => x.w)); }
  else if (a === "batdau") { if (!SETUP_FORCE && (PREF.skipSetup || loadSes(b || "all", c))) { location.replace(b ? "#/srs/" + b + (c ? "/" + c : "") : "#/srs"); return; } SETUP_FORCE = false; app.innerHTML = viewSetup(b || "all", c); }
  else if (a === "quiz") { app.innerHTML = viewQuiz(b, c); }
  else if (a === "enrich") { app.innerHTML = viewEnrich(b || "all", c); bindEnrich(); }
  else if (a === "add") { let cc = c; if (cc && cc.startsWith("ctx=")) { NEXTCTX = decodeURIComponent(cc.slice(4)); cc = undefined; } app.innerHTML = viewAdd(b ? decodeURIComponent(b) : "", cc); bindAdd(); }   // #/add/<từ>/ctx=<câu gặp> (extension mở khi chưa đăng nhập)
  else if (a === "mine") { app.innerHTML = viewMine(b ? decodeURIComponent(b) : null); bindMine(); }
  else if (a === "ai") { app.innerHTML = viewAI(); bindAI(); }
  else if (a === "thongke") app.innerHTML = viewStats();
  else if (a === "soat") { app.innerHTML = viewSoat(b || "all", c); drawCJob(); }
  else app.innerHTML = viewHome();
  hydrateImgs();
  drawNav(a || "");
  document.documentElement.classList.toggle("srs-on", a === "srs");
  if (!(a === "mine" && LIBKEEP)) window.scrollTo(0, 0);
  if (a === "" || !a) { const m = sessionStorage.getItem("stvScroll"); if (m) { sessionStorage.removeItem("stvScroll"); } }
}
document.addEventListener("click", e => {
  const s = e.target.closest("[data-say]"); if (s) { e.preventDefault(); e.stopPropagation(); speak(s.dataset.say, s); return; }
  const r = e.target.closest("[data-rate]"); if (r) return rate(+r.dataset.rate);
  const o = e.target.closest("[data-ans]"); if (o) return answerQ(+o.dataset.ans);
  const sg = e.target.closest(".seg[data-seg] button"); if (sg) { const k = sg.parentNode.dataset.seg; QS[k] = k === "n" ? +sg.dataset.v : sg.dataset.v; if (k === "scope" && !["day", "month"].includes(QS.scope)) QS.id = ""; $("#app").innerHTML = viewQuiz(); return; }
  { // 10/12/2026: chạm / bấm vào mặt trước thẻ để lật (trừ thẻ gõ / nghe / điền — cần ô nhập; trừ nút, link, ô nhập trong thẻ)
    const fc = e.target.closest(".fc"); if (fc && SES && !SES.flipped && SES.pos < SES.q.length && !TYPEM.includes(SES.q[SES.pos].dir) && !e.target.closest("button,a,input,textarea,select,label,summary,details")) { flip(); return; } }
  const a = e.target.closest("[data-act]"); if (!a) return; const act = a.dataset.act;
  if (act === "flip") flip();
  if (act === "undo") { e.preventDefault(); undoRate(); }
  if (act === "setgo") { e.preventDefault(); clearSes(); SES = null; location.hash = a.dataset.go; return; }
  if (act === "setup") { e.preventDefault(); SETUP_FORCE = true; const inS = (location.hash.split("/")[1] || "") === "srs" && SES, sc = inS ? SES.scope : "all", id = inS ? SES.id : ""; location.hash = "#/batdau" + (sc !== "all" ? "/" + sc + (id ? "/" + id : "") : ""); return; }
  if (act === "sesnew") { e.preventDefault(); clearSes(); SES = null; if ((location.hash.split("/")[1] || "") === "srs") route(); else location.hash = "#/srs"; }
  if (act === "qstart") startQuiz();
  if (act === "qnext") { QZ.i++; drawQ(); }
  if (act === "qagain") { $("#app").innerHTML = viewQuiz(); }
  if (act === "qwrong") { QZ.wrong.forEach(dueToday); saveSRS(); toast(`Đã đưa ${QZ.wrong.length} từ vào ôn hôm nay`); a.disabled = true; }
  if (act === "learnNow") { dueToday(KEY[a.dataset.k]); saveSRS(); toast("Đã đưa vào ôn hôm nay"); route(); }
  if (act === "xsdel") { e.preventDefault(); XS = get("xs", {}); XS[a.dataset.k] = (XS[a.dataset.k] || []).filter(x => String(x.t) !== a.dataset.t); if (!XS[a.dataset.k].length) delete XS[a.dataset.k]; put("xs", XS); syncMine(); toast("Đã bỏ nghĩa bổ sung"); route(); }
  if (act === "reset") { delete SRS[a.dataset.k]; saveSRS(); toast("Đã đặt lại"); route(); }
});
document.addEventListener("toggle", e => { if (e.target.classList && e.target.classList.contains("setbox")) { try { e.target.open ? sessionStorage.setItem("stvSet", "1") : sessionStorage.removeItem("stvSet"); } catch (er) {} } }, true);   // giữ ⚙️ Cài đặt mở khi đổi tuỳ chọn (trang vẽ lại)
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
    else if (/^[1-4]$/.test(e.key)) rate(+e.key); else if (e.key.toLowerCase() === "s" && c) speak(c.w.w);
    else if (e.key.toLowerCase() === "z" && !e.altKey) { e.preventDefault(); undoRate(); } }
  if (a === "quiz" && QZ && $("#qbox .opt")) { if (/^[1-4]$/.test(e.key)) answerQ(+e.key - 1); else if (e.key === "Enter" && QZ.done) { QZ.i++; drawQ(); } }
});
/* ================= thanh điều hướng (07/12/2026) =================
   Máy tính: Tổng quan · Ôn tập · Luyện ▾ · Sổ của tôi ▾ · Tiến độ ▾ (menu con) + hàng tab con của nhóm đang mở + ô tìm nhanh (phím /).
   Điện thoại (≤ 640px): thanh tab đáy 🏠 Tổng quan · 🔁 Ôn · ➕ Thêm · ✍️ Luyện · 📚 Sổ; tìm bằng nút 🔍; nút 🏠 góc trái = về Góc tự học. */
const NAVG = {
  luyen: { t: "Luyện", items: [["luyen", "#/luyen", "✍️", "Luyện", "Gõ từ, nghe – viết, điền câu"], ["quiz", "#/quiz", "📝", "Quiz", "Trắc nghiệm nhanh"], ["noi", "#/noi", "🗣️", "Nói", "Nghe – nhại, trò chuyện với AI"]] },
  so: { t: "Sổ của tôi", items: [["mine", "#/mine", "📚", "Từ của tôi", "Tìm, lọc, sửa mọi từ"], ["add", "#/add", "➕", "Thêm từ", "Gõ, dán đoạn văn, extension"], ["roots", "#/roots", "🧬", "Gốc từ", "Từ nối với khoá Gốc từ"], ["soat", "#/soat", "🔎", "Soát nghĩa", "AI kiểm tra nghĩa đã ghi"], ["enrich", "#/enrich/all", "🤖", "Bổ sung AI", "Ví dụ, mẹo nhớ, hình"], ["anhanh", "#/anhanh", "📖", "Anh – Anh", "Định nghĩa tiếng Anh"], ["lienquan", "#/lienquan", "🔗", "Từ liên quan", "Đồng / trái nghĩa, collocation, thành ngữ"]] },
  tien: { t: "Tiến độ", items: [["lich", "#/lich", "📅", "Lịch ôn", "Thẻ đến hạn theo ngày"], ["thongke", "#/thongke", "📊", "Thống kê", "Streak, biểu đồ, huy hiệu"]] }
};
const PAGEG = { luyen: "luyen", quiz: "luyen", noi: "luyen", mine: "so", add: "so", roots: "so", soat: "so", enrich: "so", anhanh: "so", lienquan: "so", ai: "so", w: "so", day: "so", lich: "tien", thongke: "tien", srs: "srs", batdau: "srs" };
const pageKey = a => a === "ai" ? "enrich" : a;
function navInit() {
  const dd = g => `<div class="dd" data-g="${g}"><button class="ddb" type="button" aria-haspopup="true" aria-expanded="false">${NAVG[g].t}<span class="car">▾</span></button><div class="ddm" role="menu">${NAVG[g].items.map(([k, h, i, t, d]) => `<a href="${h}" data-r="${k}" role="menuitem"><i>${i}</i><span><b>${t}</b><small>${d}</small></span></a>`).join("")}</div></div>`;
  $("#nav").innerHTML = `<a href="#/" data-g="home">Tổng quan</a><a href="#/batdau" data-g="srs">Ôn tập<span class="badge" id="dueBadge" hidden></span></a>${dd("luyen")}${dd("so")}${dd("tien")}`;
  $("#tabbar").innerHTML = [["home", "#/", "🏠", "Tổng quan"], ["srs", "#/batdau", "🔁", "Ôn tập"], ["add", "#/add", "➕", "Thêm"], ["luyen", "#/luyen", "✍️", "Luyện"], ["so", "#/mine", "📚", "Sổ"]]
    .map(([g, h, i, t]) => `<a href="${h}" data-tg="${g}"${g === "add" ? ' class="plus"' : ""}><i>${i}</i>${t}${g === "srs" ? '<span class="badge" id="dueBadge2" hidden></span>' : ""}</a>`).join("");
}
function ddClose(except) { $$(".dd.open").forEach(d => { if (d !== except) { d.classList.remove("open"); d.querySelector(".ddb").setAttribute("aria-expanded", "false"); } }); }
function drawNav(a) {
  const g = PAGEG[a] || "home", k = pageKey(a);
  ddClose(); qsHide(); document.documentElement.classList.remove("qs-open");
  $$("#nav > a[data-g]").forEach(x => x.classList.toggle("on", x.dataset.g === g));
  $$("#nav .dd").forEach(d => d.classList.toggle("on", d.dataset.g === g));
  $$("#nav .ddm a").forEach(x => x.classList.toggle("on", x.dataset.r === k));
  $$("#tabbar a").forEach(x => x.classList.toggle("on", a === "add" ? x.dataset.tg === "add" : x.dataset.tg === (g === "tien" ? "home" : g)));
  const sn = $("#subnav"), G = NAVG[g];
  if (!G) { sn.hidden = true; sn.innerHTML = ""; return; }
  sn.hidden = false;
  sn.innerHTML = (g === "tien" ? `<a href="#/" class="mob">🏠 Tổng quan</a>` : "") + G.items.map(([kk, h, i, t]) => `<a href="${h}" data-r="${kk}"${kk === k ? ' class="on"' : ""}>${i} ${t}</a>`).join("");
  const on = sn.querySelector("a.on"); if (on && on.scrollIntoView) try { on.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
}
document.addEventListener("click", e => {
  const b = e.target.closest(".ddb");
  if (b) { const d = b.parentNode, open = !d.classList.contains("open"); ddClose(d); d.classList.toggle("open", open); b.setAttribute("aria-expanded", open); return; }
  if (!e.target.closest(".dd")) ddClose();
  if (e.target.closest("#qsbtn")) { const o = document.documentElement.classList.toggle("qs-open"); if (o) setTimeout(() => $("#qs").focus(), 30); else qsHide(); return; }
  if (!e.target.closest(".qsrch")) { qsHide(); if (!e.target.closest("#qsbtn")) document.documentElement.classList.remove("qs-open"); }
});
/* ---------- ⚙️ màn hình chuẩn bị trước lượt ôn — #/batdau[/phạm vi/id] (10/12/2026) ----------
   Mọi lối vào ôn tập (menu Ôn tập, Bắt đầu ôn ở Tổng quan, Học & ôn ở trang ngày / thư viện, Ôn ngay ở Lịch ôn) đi qua đây; #/srs… vẫn vào thẳng lượt ôn.
   Có lượt dở của phạm vi đó thì vào thẳng lượt dở (nút ⚙️ Tuỳ chỉnh trong trang ôn mở màn hình này kèm “Ôn tiếp”). Đổi lựa chọn ở đây không xoá lượt dở — chỉ khi bấm “Bắt đầu lượt mới”. PREF.skipSetup: lần sau vào thẳng. */
let SETUP_FORCE = false;
function secPerCard() { const t = today(); let ms = 0, nr = 0; for (let d = t - 29; d <= t; d++) { const a = dayAgg(d); if (a) { ms += a.ms; nr += a.r; } } return nr >= 10 ? Math.min(40000, Math.max(3000, ms / nr)) : 9000; }
const SDIR = [["en", "🇬🇧", "Anh → nghĩa", "Nhìn từ, nhớ nghĩa rồi lật thẻ"], ["vi", "🇻🇳", "Nghĩa → Anh", "Nhìn nghĩa, nhớ ra từ tiếng Anh"], ["mix", "🔀", "Trộn hai chiều", "Lật thẻ, mỗi thẻ một chiều ngẫu nhiên"], ["type", "✍️", "Gõ từ", "Nhìn nghĩa, gõ lại chính tả"],
  ["listen", "🎧", "Nghe → viết", "Nghe phát âm, gõ từ nghe được"], ["cloze", "🧩", "Điền vào câu", "Điền từ còn thiếu trong câu ví dụ"], ["speak", "🗣️", "Nói từ", "Nhìn nghĩa, đọc to từ tiếng Anh"], ["all", "🎲", "Trộn mọi kiểu", "Mỗi thẻ một kiểu khác nhau"]];
const SFIRST = [["old", "🔁", "Ôn từ cũ trước", "Thẻ đến hạn trước, còn chỗ mới học từ mới"], ["new", "✨", "Học từ mới trước", "Từ mới trước, rồi tới thẻ đến hạn"], ["mix", "⚖️", "Xen kẽ", "Cứ 2 thẻ ôn lại 1 từ mới"]];
function viewSetup(scope = "all", id) {
  const pv = buildSession(scope, id), n = { nw: 0, ln: 0, rv: 0 }; pv.q.forEach(c => n[catOf(c)]++);
  const saved = loadSes(scope, id), left = saved ? saved.q.length - saved.pos : 0, mn = q => Math.max(1, Math.round(q * secPerCard() / 60000));
  const go = scope === "all" ? "#/srs" : "#/srs/" + scope + (id !== undefined && id !== "" ? "/" + id : "");
  const opt = (k, v, ic, t, d) => `<button type="button" class="sopt${String(PREF[k]) === String(v) ? " on" : ""}" data-sp="${k}" data-v="${v}" aria-pressed="${String(PREF[k]) === String(v)}"><span class="so-i">${ic}</span><span class="so-t"><b>${t}</b><small>${d}</small></span></button>`;
  const tog = (k, t, d, on) => `<label class="stog"><span><b>${t}</b><small>${d}</small></span><input type="checkbox" data-pref="${k}" ${on ? "checked" : ""}><i aria-hidden="true"></i></label>`;
  return `<div class="view sprep">
  <div class="wcrumb"><a href="#/">${ico("left")} Tổng quan</a>${ico("chev", "cs")}<span>Chuẩn bị lượt ôn</span></div>
  <div class="kicker">Ôn tập ngắt quãng · chuẩn bị</div><h1 class="stitle">${esc(pv.title)}</h1>
  <p class="ssub">Chọn cách ôn cho lượt này — thay đổi được lưu cho các lượt sau.</p>
  ${saved && left > 0 ? `<div class="card sresume"><div><b>↩ Bạn đang có lượt ôn dở</b><small>Đã ôn ${saved.pos} / ${saved.q.length} thẻ · còn ${left} thẻ ≈ ${mn(left)} phút</small></div><a class="btn" href="${go}">Ôn tiếp ${ico("right")}</a></div>` : ""}
  <section class="card ssum"><div class="ss-n"><b id="ssN">${fmt(pv.q.length)}</b><span>thẻ trong lượt này${pv.more ? ` · còn ${fmt(pv.more)} thẻ cho lượt sau` : ""}</span></div>
    <div class="ss-c"><span class="sc nw">✨ <b>${n.nw}</b> mới</span><span class="sc ln">🟠 <b>${n.ln}</b> đang học</span><span class="sc rv">🔁 <b>${n.rv}</b> ôn lại</span><span class="ss-t">${ico("clock")} ≈ ${pv.q.length ? mn(pv.q.length) : 0} phút</span></div></section>
  <h2 class="ssec">Số thẻ mỗi lượt</h2>
  <div class="sseg" role="group" aria-label="Số thẻ mỗi lượt">${[10, 15, 20, 30, 50, 100, 200, 0].map(v => `<button type="button" data-sp="perSes" data-v="${v}" class="${PREF.perSes == v ? "on" : ""}" aria-pressed="${PREF.perSes == v}">${v || "Tất cả"}</button>`).join("")}</div>
  <h2 class="ssec">Thứ tự trong lượt</h2>
  <div class="sgrid3">${SFIRST.map(([v, ic, t, d]) => opt("first", v, ic, t, d)).join("")}</div>
  <h2 class="ssec">Kiểu thẻ</h2>
  <div class="sgrid4">${SDIR.map(([v, ic, t, d]) => opt("dir", v, ic, t, d)).join("")}</div>
  <p class="snote">Gõ từ, nghe – viết, điền câu và nói từ chỉ dùng cho từ đã học; từ mới vẫn lật thẻ ở lần đầu gặp.</p>
  <h2 class="ssec">Từ mới</h2>
  <div class="sgrid3 two">${opt("order", "seq", "📅", "Theo ngày ghi trong sổ", "Học lần lượt từ cũ đến mới")}${opt("order", "rand", "🎲", "Ngẫu nhiên", "Xáo trộn thứ tự từ mới")}</div>
  <h2 class="ssec">Tuỳ chọn khác</h2>
  <div class="card stogs">${tog("auto", "Tự đọc từ khi lật thẻ", "Phát âm tiếng Anh ngay khi hiện đáp án", PREF.auto)}${tog("ipa", "Hiện phiên âm ở mặt trước", "Tắt đi để tự nhớ cách đọc", PREF.ipa)}${tog("autoAI", "🤖 Tự bổ sung AI khi ôn", "Câu ví dụ, mẹo nhớ, ảnh cho thẻ chưa có (cần API key)", PREF.autoAI !== false)}${tog("skipSetup", "Lần sau vào thẳng lượt ôn", "Bỏ qua màn hình này — vẫn mở lại được bằng nút ⚙️ trong trang ôn", !!PREF.skipSetup)}</div>
  <div class="sgo"><div class="sgo-i"><b>${fmt(pv.q.length)} thẻ</b><small>≈ ${pv.q.length ? mn(pv.q.length) : 0} phút</small></div>${pv.q.length ? `<button class="btn" data-act="setgo" data-go="${go}">${saved && left > 0 ? "Bắt đầu lượt mới" : "Bắt đầu ôn"} ${ico("right")}</button>` : `<a class="btn ghost" href="#/lich">Không có thẻ nào · xem lịch ôn</a>`}</div>
  </div>`;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-sp]"); if (!b) return;
  const k = b.dataset.sp; PREF[k] = k === "perSes" ? +b.dataset.v : b.dataset.v; savePref();
  const y = window.scrollY; SETUP_FORCE = true; route(); window.scrollTo(0, y);
});
/* ---------- ô “Tra từ” trên Tổng quan (10/12/2026) ---------- */
function hsGo(q) {
  q = String(q || "").trim(); if (!q) return; const lk = q.toLowerCase();
  if (KEY[lk]) location.hash = "#/w/" + encodeURIComponent(lk);   // có trong sổ → trang từ
  else if (/^[a-z][a-z'’ -]*$/i.test(q) && q.split(/\s+/).length <= 4) location.hash = "#/add/" + encodeURIComponent(q);   // từ tiếng Anh chưa có → tra bằng AI ở Thêm từ
  else location.hash = "#/mine/" + encodeURIComponent(q);   // nghĩa tiếng Việt / cụm dài → tìm trong sổ
}
function hsDraw() {
  const i = $("#hsq"), l = $("#hsl"); if (!i || !l) return; const q = i.value.trim();
  if (!q) { l.hidden = true; l.innerHTML = ""; return; }
  const r = qsFind(q).slice(0, 6), lk = q.toLowerCase();
  l.innerHTML = r.map(w => `<a href="#/w/${encodeURIComponent(w.k)}"><b>${esc(w.w)}</b><span>${w.s.slice(0, 2).map(x => (x[0] ? x[0] + " · " : "") + esc(x[2])).join("; ")}</span></a>`).join("")
    + (KEY[lk] ? "" : /^[a-z][a-z'’ -]*$/i.test(q) ? `<a class="all" href="#/add/${encodeURIComponent(q)}">➕ Tra “${esc(q)}” bằng AI và thêm vào sổ</a>` : `<a class="all" href="#/mine/${encodeURIComponent(q)}">↵ Tìm “${esc(q)}” trong Từ của tôi</a>`);
  l.hidden = false;
}
document.addEventListener("submit", e => { if (e.target.id !== "hsf") return; e.preventDefault(); hsGo($("#hsq").value); });
document.addEventListener("input", e => { if (e.target.id === "hsq") hsDraw(); });
document.addEventListener("click", e => { if (!e.target.closest("#hsf")) { const l = $("#hsl"); if (l) l.hidden = true; } });
/* ---------- 🔍 tìm nhanh ---------- */
let QSI = -1;
function qsFind(q) {
  const lq = q.toLowerCase().trim(), nq = norm(lq); if (!lq) return [];
  const a = [], b = [], c = [], seen = new Set(), push = (arr, w) => { if (!seen.has(w.k)) { seen.add(w.k); arr.push(w); } };
  for (const w of WORDS) { if (w.k.startsWith(lq)) push(a, w); else if (w.k.includes(lq)) push(b, w); }
  a.sort((x, y) => x.k.length - y.k.length);
  const d = [];   // tìm theo nghĩa tiếng Việt: khớp đúng dấu trước, rồi mới tới khớp bỏ dấu
  if (a.length + b.length < 8 && nq.length >= 2) {
    for (const w of WORDS) { if (c.length >= 8) break; if (!seen.has(w.k) && w.s.some(x => String(x[2] || "").toLowerCase().includes(lq))) push(c, w); }
    for (const w of WORDS) { if (c.length + d.length >= 8) break; if (!seen.has(w.k) && w.s.some(x => norm(x[2] || "").includes(nq))) push(d, w); }
  }
  return a.concat(b, c, d).slice(0, 8);
}
function qsDraw() {
  const q = $("#qs").value.trim(), l = $("#qsl"); if (!q) { qsHide(); return; }
  const r = qsFind(q); QSI = r.length ? 0 : -1;
  l.innerHTML = (r.length ? r.map((w, i) => `<a href="#/w/${encodeURIComponent(w.k)}"${i === 0 ? ' class="sel"' : ""}><b>${esc(w.w)}</b><span>${w.s.slice(0, 2).map(x => (x[0] ? x[0] + " · " : "") + esc(x[2])).join("; ")}</span></a>`).join("") : `<div class="none">Không có từ nào khớp “${esc(q)}” trong sổ.</div>`)
    + `<a class="all" href="#/mine/${encodeURIComponent(q)}">↵ Tìm “${esc(q)}” trong Từ của tôi${r.length ? "" : " · hoặc ➕ thêm từ mới"}</a>`;
  l.hidden = false;
}
function qsHide() { const l = $("#qsl"); if (l) { l.hidden = true; l.innerHTML = ""; } QSI = -1; }
function qsGo(href) { const i = $("#qs"); i.value = ""; i.blur(); qsHide(); document.documentElement.classList.remove("qs-open"); location.hash = href.replace(/^.*#/, "#"); }
document.addEventListener("input", e => { if (e.target.id === "qs") qsDraw(); });
document.addEventListener("focusin", e => { if (e.target.id === "qs" && e.target.value.trim()) qsDraw(); });
document.addEventListener("keydown", e => {
  if (e.target.id === "qs") {
    const its = $$("#qsl a");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!its.length) return; QSI = (QSI + (e.key === "ArrowDown" ? 1 : -1) + its.length) % its.length; its.forEach((x, i) => x.classList.toggle("sel", i === QSI)); its[QSI].scrollIntoView({ block: "nearest" }); }
    else if (e.key === "Enter") { e.preventDefault(); const q = e.target.value.trim(); if (!q) return; const sel = its[QSI >= 0 ? QSI : 0]; qsGo(sel ? sel.getAttribute("href") : "#/mine/" + encodeURIComponent(q)); }
    else if (e.key === "Escape") { e.target.value = ""; e.target.blur(); qsHide(); document.documentElement.classList.remove("qs-open"); }
    e.stopPropagation(); return;
  }
  if (e.key === "Escape" && $(".dd.open")) { ddClose(); return; }
  if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.target.matches("input,select,textarea,[contenteditable]") && !$("#peek")) { e.preventDefault(); if (getComputedStyle($(".qsrch")).display === "none") document.documentElement.classList.add("qs-open"); $("#qs").focus(); }
}, true);
document.addEventListener("click", e => { const a = e.target.closest("#qsl a"); if (a) { e.preventDefault(); qsGo(a.getAttribute("href")); } });
navInit();
const tb = $("#theme"); function setTheme(d) { document.body.classList.toggle("dark", d); tb.textContent = d ? "☀️" : "🌙"; put("dark", d); }
tb.onclick = () => setTheme(!document.body.classList.contains("dark")); setTheme(get("dark", false));
window.addEventListener("hashchange", route);
// khởi động ở cuối stv_add.js (build nối stv_app.js + stv_add.js)
