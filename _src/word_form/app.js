"use strict";
/* ================= tiện ích ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const P = "wf:";
const get = (k, d) => { try { const v = localStorage.getItem(P + k); return v === null ? d : (JSON.parse(v) ?? d); } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
let timers = [];
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const every = (fn, ms) => { const t = setInterval(fn, ms); timers.push(t); return t; };
const clearTimers = () => { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; };
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1800); }
function confetti() {
  if (RM) return; const c = document.createElement("canvas"); c.id = "confetti"; document.body.appendChild(c); const x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
  const cols = ["#2563eb", "#e2560b", "#15924a", "#7c3aed", "#0e7490"]; const ps = Array.from({ length: 120 }, () => ({ x: innerWidth / 2, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 4, s: Math.random() * 7 + 4, r: Math.random() * 6, c: cols[Math.floor(Math.random() * 5)] }));
  let f = 0; (function t() { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (++f < 140) requestAnimationFrame(t); else c.remove(); })();
}
/* phát âm */
let VOICE = null;
function pickVoice() { const vs = speechSynthesis.getVoices(); VOICE = vs.find(v => /en-US/i.test(v.lang) && /Google|Samantha|Aria|Jenny|Guy/i.test(v.name)) || vs.find(v => /^en/i.test(v.lang)) || null; }
if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(t) { if (!("speechSynthesis" in window)) return toast("Trình duyệt này không hỗ trợ phát âm"); speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = "en-US"; if (VOICE) u.voice = VOICE; u.rate = .9; speechSynthesis.speak(u); }
const sayBtn = w => `<button class="say" data-say="${esc(w)}" title="Nghe" aria-label="Nghe ${esc(w)}">🔊</button>`;

/* ================= dữ liệu ================= */
const COLS = ["n", "np", "v", "a", "av", "neg"];
const POS = { n: ["danh từ", "n"], np: ["danh từ chỉ người", "n · người"], v: ["động từ", "v"], a: ["tính từ", "adj"], av: ["trạng từ", "adv"], neg: ["phủ định / trái nghĩa", "phủ định"] };
const FAM = FAM_RAW.split("\n").filter(l => l && !l.startsWith("#")).map((l, i) => {
  const f = l.split("|"), o = { i, vi: f[6] }; COLS.forEach((c, k) => o[c] = f[k] === "-" ? [] : f[k].split("/"));
  o.k = o.n[0] || o.v[0] || o.a[0]; o.forms = [...new Set(COLS.flatMap(c => o[c]))]; return o;
});
const IDX = {}; FAM.forEach(f => COLS.forEach(c => f[c].forEach(w => { if (!IDX[w]) IDX[w] = { f, c }; })));
const BYK = {}; FAM.forEach(f => BYK[f.k] = f);
const famOf = w => IDX[(w || "").toLowerCase()] ? IDX[w.toLowerCase()].f : null;
const famTitle = f => [f.v[0], f.n[0], f.a[0], f.av[0]].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i).slice(0, 3).join(" · ");
const nbLink = w => NB[w] ? `<a class="nb" href="../tu_vung/so_tu_vung.html#/w/${encodeURIComponent(NB[w])}" title="Có trong Sổ từ vựng của bạn — mở thẻ từ">📒</a>` : "";
const famInNB = f => f.forms.some(w => NB[w]);
const ITEM = ITEMS.map((x, i) => ({ i, L: x[0], s: x[1], b: x[2], a: x[3], p: x[4], h: x[5], o: x[6] || null }));
const norm = s => String(s).toLowerCase().replace(/[’`]/g, "'").replace(/[.!?,;:"“”]+$/g, "").replace(/\s+/g, " ").trim()
  .replace(/is(e|ed|es|ing|ation|ations|er|ers)\b/g, "iz$1").replace(/ys(e|ed|es|ing)\b/g, "yz$1");
const isRight = (it, v) => it.a.split("/").some(x => norm(x) === norm(v));
const firstAns = it => it.a.split("/")[0];

/* ================= trạng thái ================= */
let QUIZ = get("quiz", {});            // {bài: % cao nhất}
let PRAC = get("prac", { r: 0, t: 0, ok: {} });
let SRS = get("srs", {});              // {khoá họ từ: {r,i,e,d}}
let PREF = get("prefs", { newPer: 10, nbFirst: true });
let NEWLOG = get("newlog", {});
const passed = id => (QUIZ[id] || 0) >= 70;
const dueList = () => FAM.filter(f => SRS[f.k] && SRS[f.k].d <= today());
const newToday = () => NEWLOG[today()] || 0;
function updateBadge() { const n = dueList().length, b = $("#dueBadge"); b.textContent = n; b.hidden = !n; }

/* ================= khung: thanh bên, menu ================= */
function renderSide(cur) {
  const n = LESSONS.filter(l => passed(l.id)).length;
  $("#side").innerHTML = `<div class="mtools"><a class="btn sm ghost" href="#/">🏠 Trang chủ</a><button class="btn sm ghost" data-act="theme">${document.body.classList.contains("dark") ? "☀️ Sáng" : "🌙 Tối"}</button></div><div class="overall">Đã qua <b>${n}/${LESSONS.length}</b> bài (quiz ≥ 70%)<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div>
  <h4>Bài học</h4>${LESSONS.map(l => `<a href="#/l/${l.id}" class="${passed(l.id) ? "done" : ""} ${cur === l.id ? "on" : ""}"><span class="num">${passed(l.id) ? "✓" : l.id}</span><span>${l.t}</span>${QUIZ[l.id] != null ? `<span class="sc">${QUIZ[l.id]}%</span>` : ""}</a>`).join("")}
  <h4>Công cụ</h4><a href="#/practice"><span class="num">✏️</span>Luyện điền dạng từ</a><a href="#/families"><span class="num">📚</span>Tra cứu họ từ</a><a href="#/srs"><span class="num">🔁</span>Ôn thẻ (SRS)</a><a href="#/game"><span class="num">🎮</span>Game ghép hậu tố</a>
  <h4>Khoá liên quan</h4><a href="../goc_tu.html"><span class="num">🧬</span>Gốc từ tiếng Anh</a><a href="../tu_vung/so_tu_vung.html"><span class="num">📒</span>Sổ từ vựng</a>`;
}
function setNav(r) { $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.r === r)); }

/* ================= trang chủ ================= */
function renderHome() {
  const n = LESSONS.filter(l => passed(l.id)).length, last = get("last", null);
  const next = LESSONS.find(l => l.id === last && !passed(l.id)) || LESSONS.find(l => !passed(l.id)) || LESSONS[0];
  const known = Object.values(SRS).filter(s => s.i >= 21).length, learned = Object.keys(SRS).length;
  const nbFam = FAM.filter(famInNB).length, due = dueList().length;
  return `<div class="view">
  <section class="hero"><div class="card">
    <div class="kicker">Khoá học · 12 bài · ${FAM.length} họ từ · ${ITEM.length} câu luyện</div>
    <h1>Word form: chọn đúng dạng từ, viết đúng câu</h1>
    <p class="lead">Học theo quy trình <b>vị trí → loại từ → hậu tố → kiểm tra</b>. Áp dụng cho bài “cho dạng đúng của từ” trong đề thi và khi tự viết đoạn văn.</p>
    <div class="wrow"><a class="btn acc" href="#/l/${next.id}">▶ ${n ? "Học tiếp" : "Bắt đầu"}: Bài ${next.id}</a><a class="btn ghost" href="#/practice">✏️ Luyện ngay</a></div>
  </div><div class="stats">
    <div class="stat"><b>${n}/${LESSONS.length}</b><small>bài đã qua</small></div>
    <div class="stat"><b>${PRAC.r}</b><small>câu luyện làm đúng</small></div>
    <div class="stat"><b>${learned}</b><small>họ từ đang ôn · ${known} đã thuộc</small></div>
    <div class="stat"><b>${get("game", 0)}</b><small>kỷ lục game</small></div>
  </div></section>
  <h3>Bài học</h3><div class="lessons">${LESSONS.map(l => `<a class="lcard" href="#/l/${l.id}"><span class="ic">${l.icon}</span><span><b>Bài ${l.id}. ${l.t}</b><small>${l.s}</small></span>${QUIZ[l.id] != null ? `<span class="st">${passed(l.id) ? "✓ " : ""}${QUIZ[l.id]}%</span>` : ""}</a>`).join("")}</div>
  <h3>Công cụ luyện</h3><div class="tools">
    <a class="tool" href="#/practice"><span class="ic">✏️</span><b>Luyện điền dạng từ</b><small>${ITEM.filter(x => x.L > 0).length} câu, gợi ý từng bước</small></a>
    <a class="tool" href="#/families"><span class="ic">📚</span><b>Tra cứu họ từ</b><small>${FAM.length} họ · ${nbFam} họ có từ trong sổ của bạn</small></a>
    <a class="tool" href="#/srs"><span class="ic">🔁</span><b>Ôn thẻ (SRS)</b><small>${due ? due + " thẻ đến hạn hôm nay" : "Học họ từ mỗi ngày"}</small></a>
    <a class="tool" href="#/game"><span class="ic">🎮</span><b>Game ghép hậu tố</b><small>60 giây · kỷ lục ${get("game", 0)}</small></a>
  </div></div>`;
}

/* ================= bài học ================= */
function renderLesson(id) {
  const L = LESSONS.find(l => l.id === id); if (!L) return renderHome();
  put("last", id);
  const prev = LESSONS.find(l => l.id === id - 1), next = LESSONS.find(l => l.id === id + 1);
  const nq = ITEM.filter(x => x.L === id).length;
  return `<div class="view"><div class="kicker">Bài ${id} / ${LESSONS.length - 1}</div>
  <div class="lhead"><span class="ic">${L.icon}</span><h1>${L.t}</h1></div>
  <div class="lbody">${L.html}</div>
  <section class="card qbox" id="qbox"><div class="kicker">Kiểm tra cuối bài</div>
    <p style="margin:.4em 0 .8em">${Math.min(5, nq)} câu trắc nghiệm rút ngẫu nhiên từ ${nq} câu của bài này. Đạt từ 70% là qua bài. ${QUIZ[id] != null ? `Điểm cao nhất: <b>${QUIZ[id]}%</b>.` : ""}</p>
    <button class="btn acc" data-act="quiz" data-id="${id}">📝 Làm bài kiểm tra</button>${id > 0 ? ` <a class="btn ghost" href="#/practice/${id}">✏️ Luyện thêm câu của bài này</a>` : ""}
  </section>
  <div class="lnav">${prev ? `<a class="btn ghost" href="#/l/${prev.id}">← Bài ${prev.id}</a>` : "<span></span>"}${next ? `<a class="btn" href="#/l/${next.id}">Bài ${next.id}: ${next.t} →</a>` : `<a class="btn" href="#/practice">Sang phần luyện tập →</a>`}</div></div>`;
}
/* ---- widget trong bài ---- */
function initWidgets(root) {
  $$(".wg", root).forEach(el => {
    const t = el.dataset.wg; let x = null; try { x = el.dataset.x ? JSON.parse(el.dataset.x) : null; } catch (e) { console.warn(e); }
    ({ steps: wgSteps, morph: wgMorph, adv: wgAdv, prefix: wgPrefix, feel: wgFeel, pairs: wgPairs, fix: wgFix }[t] || (() => {}))(el, x);
  });
}
function sentHTML(s, b, marks, fill) {
  let h = esc(s);
  (marks || []).forEach(m => { h = h.replace(new RegExp("(^|[^\\w])(" + m.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")(?=[^\\w]|$)"), "$1<mark>$2</mark>"); });
  return h.replace("___", `<span class="blank${fill ? " fill" : ""}">${fill ? esc(fill) : "&nbsp;"}</span>`) + (b ? ` <span class="basew">(${esc(b)})</span>` : "");
}
function wgSteps(el, x) {
  let k = 0;
  const draw = () => {
    el.innerHTML = `<div class="wt">🔎 Phân tích từng bước</div><div class="sent">${sentHTML(x.s, x.b, k ? x.mark : [], k >= x.steps.length ? x.a : "")}</div>
    <ol class="stp">${x.steps.slice(0, k).map(s => `<li>${s}</li>`).join("")}</ol>
    <div class="wrow">${k < x.steps.length ? `<button class="btn sm acc" data-k="n">Bước tiếp ▶ <small>(${k + 1}/${x.steps.length})</small></button>` : `<span class="res-ok">✓ Đáp án: ${esc(x.a)}</span>`}${k ? `<button class="btn sm ghost" data-k="r">↻ Xem lại</button>` : ""}</div>`;
    $$("[data-k]", el).forEach(b => b.onclick = () => { k = b.dataset.k === "n" ? k + 1 : 0; draw(); });
  };
  draw();
}
function wgMorph(el, list) {
  let i = 0, auto = !RM;
  const draw = () => {
    const [p1, p2, res, pos, note] = list[i], pre = p1.endsWith("-");
    const base = pre ? p2 : p1, aff = pre ? p1 : p2;
    el.innerHTML = `<div class="wt">✨ Ghép hậu tố${pre ? " / tiền tố" : ""}</div>
    <div class="morph-stage">${pre ? `<span class="chip suf pre">${esc(aff)}</span><span class="chip">${esc(base)}</span>` : `<span class="chip">${esc(base)}</span><span class="chip suf">${esc(aff)}</span>`}<span class="arr">→</span><span class="w ${pos} res">${esc(res)}</span>${sayBtn(res)}</div>
    <div class="morph-note">${note ? "✍️ " + esc(note) : "&nbsp;"} · <span class="pos ${pos}">${POS[pos][1]}</span></div>
    <div class="dots">${list.map((_, j) => `<i class="${j === i ? "on" : ""}" data-j="${j}"></i>`).join("")}</div>
    <div class="wrow" style="justify-content:center"><button class="btn sm ghost" data-m="-1">←</button><button class="btn sm ghost" data-m="p">${auto ? "⏸ Dừng" : "▶ Tự chạy"}</button><button class="btn sm ghost" data-m="1">→</button></div>`;
    $$("[data-m]", el).forEach(b => b.onclick = () => { const m = b.dataset.m; if (m === "p") auto = !auto; else { auto = false; i = (i + +m + list.length) % list.length; } draw(); });
    $$(".dots i", el).forEach(d => d.onclick = () => { auto = false; i = +d.dataset.j; draw(); });
  };
  draw(); every(() => { if (auto && el.isConnected) { i = (i + 1) % list.length; draw(); } }, 3200);
}
function toAdv(a) {
  a = a.toLowerCase().trim(); if (!a) return null;
  const SAME = { fast: "", early: "", daily: "", straight: "", hard: "Lưu ý: hardly = hầu như không!", late: "Lưu ý: lately = gần đây!", high: "Lưu ý: highly = rất, hết sức!" };
  const EXC = { good: ["well", "bất quy tắc: good → well"], public: ["publicly", "ngoại lệ của quy tắc -ic"], whole: ["wholly", "ngoại lệ: bỏ e"], shy: ["shyly", "ngoại lệ: giữ y"], due: ["duly", "-ue → -uly"], true: ["truly", "-ue → -uly"] };
  if (a in SAME) return [a, "Trạng từ giống hệt tính từ. " + SAME[a]];
  if (EXC[a]) return EXC[a];
  if (/ly$/.test(a)) return ["in a " + a + " way", "Tính từ đã tận cùng bằng -ly → dùng cụm “in a … way”"];
  if (/ic$/.test(a)) return [a + "ally", "-ic → -ically"];
  if (/[^aeiou]y$/.test(a)) return [a.slice(0, -1) + "ily", "-y → -ily"];
  if (/[^aeiou]le$/.test(a)) return [a.slice(0, -1) + "y", "-le → -ly"];
  if (/ll$/.test(a)) return [a + "y", "-ll → -lly"];
  return [a + "ly", "thêm -ly"];
}
function wgAdv(el) {
  const Q = ["careful", "happy", "easy", "possible", "terrible", "basic", "economic", "public", "true", "full", "friendly", "lonely", "fast", "hard", "late", "good"];
  el.innerHTML = `<div class="wt">⚙️ Máy làm trạng từ</div><div class="adv-in"><input class="inp" id="advIn" placeholder="Gõ một tính từ, ví dụ: happy" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
  <div class="qchips">${Q.map(q => `<button data-q="${q}">${q}</button>`).join("")}</div><div class="adv-out" id="advOut"></div>`;
  const out = $("#advOut", el), inp = $("#advIn", el);
  const show = v => { const r = toAdv(v); if (!r) { out.innerHTML = ""; return; } const f = famOf(v); out.innerHTML = `<span class="w a">${esc(v.toLowerCase())}</span> → <span class="w av">${esc(r[0])}</span> ${sayBtn(r[0])}<small>${esc(r[1])}${f ? ` · <a href="#/f/${encodeURIComponent(f.k)}">xem họ từ</a>` : ""}</small>`; };
  inp.oninput = () => show(inp.value);
  $$(".qchips button", el).forEach(b => b.onclick = () => { inp.value = b.dataset.q; show(b.dataset.q); });
}
function wgPrefix(el) {
  const D = [["possible", "im", "trước p"], ["patient", "im", "trước p"], ["perfect", "im", "trước p"], ["mature", "im", "trước m"], ["legal", "il", "trước l"], ["logical", "il", "trước l"], ["literate", "il", "trước l"], ["regular", "ir", "trước r"], ["responsible", "ir", "trước r"], ["relevant", "ir", "trước r"], ["happy", "un", "un- phổ biến nhất"], ["employed", "un", "un- phổ biến nhất"], ["clear", "un", "un- phổ biến nhất"], ["correct", "in", "in- (gốc Latin)"], ["accurate", "in", "in- (gốc Latin)"], ["formal", "in", "in- (gốc Latin)"], ["honest", "dis", "dis- = ngược lại"], ["agree", "dis", "dis- = ngược lại"], ["obedient", "dis", "dis- = ngược lại"], ["understand", "mis", "mis- = SAI, nhầm"], ["use", "mis", "mis- = SAI, nhầm"], ["violent", "non-", "non- = không phải"]];
  el.innerHTML = `<div class="wt">🚫 Máy gắn tiền tố phủ định</div><p style="margin:0">Bấm một từ để xem nó nhận tiền tố nào và vì sao:</p><div class="qchips">${D.map((d, i) => `<button data-i="${i}">${d[0]}</button>`).join("")}</div><div class="pre-stage" id="preSt"></div><div class="morph-note" id="preNote"></div>`;
  $$(".qchips button", el).forEach(b => b.onclick = () => {
    $$(".qchips button", el).forEach(x => x.classList.toggle("on", x === b));
    const [w, p, why] = D[+b.dataset.i], full = p + w;
    $("#preSt", el).innerHTML = `<span class="px">${esc(p)}</span><span>${esc(w)}</span>&nbsp;${sayBtn(full)}`;
    $("#preNote", el).innerHTML = `<b>${esc(full)}</b> — ${esc(why)}`;
  });
}
function wgFeel(el) {
  const D = [["bore", "lecture", "😴", "📚"], ["interest", "book", "🤩", "📖"], ["excite", "match", "🥳", "⚽"], ["tire", "journey", "😩", "🚌"], ["surprise", "result", "😮", "📊"], ["shock", "news", "😱", "📰"], ["embarrass", "mistake", "😳", "🙈"], ["disappoint", "ending", "😞", "🎬"], ["confuse", "map", "😵‍💫", "🗺️"], ["amaze", "view", "😲", "🏔️"], ["annoy", "noise", "😤", "📢"], ["frighten", "film", "😨", "👻"], ["relax", "music", "😌", "🎵"], ["exhaust", "hike", "🥵", "⛰️"], ["fascinate", "story", "🤓", "📜"], ["satisfy", "meal", "😋", "🍜"]];
  const ing = v => v.endsWith("e") ? v.slice(0, -1) + "ing" : v + "ing", ed = v => v.endsWith("e") ? v + "d" : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + "ied" : v + "ed";
  el.innerHTML = `<div class="wt">🎭 Ai gây ra – ai cảm thấy?</div><div class="qchips">${D.map((d, i) => `<button data-i="${i}">${d[0]}</button>`).join("")}</div><div id="feelOut"></div>`;
  const show = i => { const [v, th, face, obj] = D[i]; $$(".qchips button", el).forEach((b, j) => b.classList.toggle("on", j === i));
    $("#feelOut", el).innerHTML = `<div class="feel"><div><div class="em">${obj}</div><div class="lab">vật GÂY ra cảm xúc → -ing</div><p>The ${th} was <b class="w a">${ing(v)}</b>. ${sayBtn("The " + th + " was " + ing(v))}</p></div><div><div class="em">${face}</div><div class="lab">người CẢM THẤY → -ed</div><p>I was <b class="w a">${ed(v)}</b>. ${sayBtn("I was " + ed(v))}</p></div></div>`; };
  $$(".qchips button", el).forEach(b => b.onclick = () => show(+b.dataset.i)); show(0);
}
function wgPairs(el, list) {
  el.innerHTML = `<div class="wt">⚖️ Bấm vào thẻ để lật</div><div class="pairs">${list.map(p => `<div class="pair" tabindex="0"><div class="in"><div class="fc"><span>${esc(p[0])}</span><small>vs</small><span>${esc(p[3])}</span></div><div class="bc"><div><b>${esc(p[0])}</b>: ${esc(p[1])}<br><i>${esc(p[2])}</i></div><div><b>${esc(p[3])}</b>: ${esc(p[4])}<br><i>${esc(p[5])}</i></div></div></div></div>`).join("")}</div>`;
  $$(".pair", el).forEach(c => { const t = () => c.classList.toggle("flip"); c.onclick = t; c.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } }; });
}
function wgFix(el, x) {
  let n = 0; const tot = (x.t.match(/\[\[[^\]|]+\|/g) || []).length;
  const html = esc(x.t).replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, w, f) => `<span class="fixw" data-f="${f ? esc(f) : ""}" tabindex="0">${w}</span>`);
  el.innerHTML = `<div class="wt">🔍 Tìm <span class="cnt">0</span>/${tot} lỗi</div><div class="fixp">${html}</div><div class="wrow"><button class="btn sm ghost" data-a="show">Hiện đáp án</button><span class="morph-note" style="text-align:left"></span></div>`;
  const msg = $(".wrow .morph-note", el);
  const fix = s => { if (s.classList.contains("got")) return; s.classList.add("got"); s.innerHTML = `<s>${s.textContent}</s><b>${esc(s.dataset.f)}</b>`; };
  $$(".fixw", el).forEach(s => { const go = () => {
    if (s.classList.contains("got") || s.classList.contains("okw")) return;
    if (s.dataset.f) { fix(s); n++; $(".cnt", el).textContent = n; msg.textContent = n === tot ? "🎉 Bạn đã tìm đủ lỗi!" : "✓ Đúng là lỗi!"; if (n === tot) confetti(); }
    else { s.classList.add("okw", "shake"); msg.textContent = "Từ này đúng rồi — không phải lỗi."; }
  }; s.onclick = go; s.onkeydown = e => { if (e.key === "Enter") go(); }; });
  $("[data-a=show]", el).onclick = () => $$(".fixw", el).forEach(s => s.dataset.f && fix(s));
}

/* ================= câu trắc nghiệm (quiz bài + luyện câu có lựa chọn riêng) ================= */
function mcq(it) {
  const ans = firstAns(it);
  if (it.o) return shuffle(it.o);
  const f = famOf(it.b), alts = it.a.split("/").map(norm);
  let pool = f ? f.forms.filter(w => !alts.includes(norm(w))) : [];
  const picks = [];
  if ((it.p === "n" || it.p === "np") && /s$/.test(ans)) { const sg = ans.replace(/ies$/, "y").replace(/s$/, ""); if (pool.includes(sg)) picks.push(sg); }
  if (it.L === 11) { const w = (it.s.match(/\[\[(.+?)\]\]/) || [])[1]; if (w && !alts.includes(norm(w)) && !picks.includes(w)) picks.push(w); }
  shuffle(pool).forEach(w => { if (picks.length < 3 && !picks.includes(w)) picks.push(w); });
  return shuffle([ans, ...picks]);
}
function qPrompt(it) {
  if (it.L === 0) return esc(it.s);
  if (it.L === 11) return esc(it.s).replace(/\[\[(.+?)\]\]/, '<span class="wrongw">$1</span>') + `<div class="kicker" style="margin-top:6px">Từ gạch chân bị sai dạng — chọn từ thay thế</div>`;
  return sentHTML(it.s, it.o ? "" : it.b);
}
/* quiz cuối bài */
let QZ = null;
function startQuiz(id) {
  const pool = ITEM.filter(x => x.L === id);
  QZ = { id, list: shuffle(pool).slice(0, Math.min(5, pool.length)), k: 0, s: 0 };
  QZ.list = QZ.list.map(it => ({ it, opts: mcq(it) })); drawQuiz();
}
function drawQuiz() {
  const box = $("#qbox"); if (!box) return; const q = QZ.list[QZ.k];
  if (!q) {
    const pct = Math.round(QZ.s / QZ.list.length * 100), was = QUIZ[QZ.id]; QUIZ[QZ.id] = Math.max(was || 0, pct); put("quiz", QUIZ); renderSide(QZ.id);
    box.innerHTML = `<div style="text-align:center"><div style="font-size:50px">${pct >= 70 ? "🏆" : "💪"}</div><h3 style="margin:.2em 0">${QZ.s}/${QZ.list.length} câu đúng (${pct}%)</h3>
    <p>${pct >= 70 ? "Bạn đã qua bài này!" : "Cần 70% để qua bài — đọc lại phần lý thuyết rồi thử lần nữa nhé."} Điểm cao nhất: <b>${QUIZ[QZ.id]}%</b></p>
    <div class="wrow" style="justify-content:center"><button class="btn ghost" data-act="quiz" data-id="${QZ.id}">↻ Làm lại</button>${QZ.id > 0 ? `<a class="btn ghost" href="#/practice/${QZ.id}">✏️ Luyện thêm</a>` : ""}${LESSONS[QZ.id + 1] ? `<a class="btn acc" href="#/l/${QZ.id + 1}">Bài tiếp →</a>` : ""}</div></div>`;
    if (pct >= 70 && !(was >= 70)) confetti(); return;
  }
  box.innerHTML = `<div class="kicker">Câu ${QZ.k + 1}/${QZ.list.length}</div><div class="qprog"><i style="width:${QZ.k / QZ.list.length * 100}%"></i></div>
  <div class="qtext">${qPrompt(q.it)}</div><div class="opts">${q.opts.map((o, i) => `<button class="opt" data-o="${esc(o)}"><span class="k">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div><div id="qex"></div>`;
  $$(".opt", box).forEach(b => b.onclick = () => {
    if (q.done) return; q.done = true; const ok = isRight(q.it, b.dataset.o); if (ok) QZ.s++;
    $$(".opt", box).forEach(x => { x.disabled = true; if (isRight(q.it, x.dataset.o)) x.classList.add("right"); });
    if (!ok) b.classList.add("wrong");
    $("#qex").innerHTML = `<div class="explain"><span class="${ok ? "res-ok" : "res-bad"}">${ok ? "✓ Chính xác!" : "✗ Chưa đúng."}</span> ${q.it.L > 0 ? `Đáp án: <b>${esc(firstAns(q.it))}</b>. ` : ""}${esc(q.it.h)}</div><div class="wrow" style="justify-content:flex-end"><button class="btn sm" id="qNext">${QZ.k + 1 < QZ.list.length ? "Câu tiếp →" : "Xem kết quả →"}</button></div>`;
    $("#qNext").onclick = () => { QZ.k++; drawQuiz(); }; $("#qNext").focus({ preventScroll: true });
  });
}

/* ================= luyện tập ================= */
let PR = null;
function renderPractice(filter) {
  const f = filter === undefined || filter === "" ? "all" : filter;
  const pool = ITEM.filter(x => x.L > 0 && (f === "all" || String(x.L) === f));
  const order = [...shuffle(pool.filter(x => !PRAC.ok[x.i])), ...shuffle(pool.filter(x => PRAC.ok[x.i]))];
  PR = { f, list: order, k: 0, hint: 0, done: false };
  const okN = pool.filter(x => PRAC.ok[x.i]).length;
  return `<div class="view"><div class="kicker">Luyện tập</div><h1 style="margin:.15em 0 .2em">✏️ Điền đúng dạng từ</h1>
  <p class="lead" style="margin:0">Gõ dạng đúng của từ trong ngoặc. Bí thì bấm <b>💡 Gợi ý</b>: lần 1 chỉ ra vị trí và loại từ, lần 2 hiện cả họ từ. Phím <b>Enter</b> để kiểm tra và sang câu tiếp.</p>
  <div class="filters">${[["all", "Tất cả"], ...LESSONS.filter(l => l.id > 0).map(l => [String(l.id), "Bài " + l.id])].map(([v, t]) => `<button data-pf="${v}" class="${v === f ? "on" : ""}">${t}</button>`).join("")}</div>
  <div class="kicker" id="prStat">Đã làm đúng ${okN}/${pool.length} câu trong nhóm này · tổng ${PRAC.r} câu đúng</div>
  <div class="card pcard" id="prCard" style="margin-top:10px"></div></div>`;
}
function drawPractice() {
  const box = $("#prCard"); if (!box) return; const it = PR.list[PR.k % PR.list.length]; PR.hint = 0; PR.done = false;
  const isFix = it.L === 11;
  box.innerHTML = `<div class="kicker">Câu ${PR.k + 1} · Bài ${it.L}: ${LESSONS[it.L].t} ${PRAC.ok[it.i] ? "· ✓ đã từng làm đúng" : ""}</div>
  <div class="qtext" style="margin-top:8px">${isFix ? esc(it.s).replace(/\[\[(.+?)\]\]/, '<span class="wrongw">$1</span>') : sentHTML(it.s, it.o ? "" : it.b)}</div>
  ${isFix ? `<div class="kicker">Từ gạch chân bị sai dạng — gõ từ đúng để thay vào</div>` : ""}
  ${it.o ? `<div class="opts" style="margin-top:10px">${shuffle(it.o).map((o, i) => `<button class="opt" data-o="${esc(o)}"><span class="k">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>`
    : `<div class="adv-in" style="margin-top:10px"><input class="inp" id="prIn" placeholder="Gõ đáp án…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done"></div>
  <div class="prow"><button class="btn acc" id="prCheck">Kiểm tra</button><button class="btn ghost" id="prHint">💡 Gợi ý (0/2)</button><button class="btn ghost" id="prSkip">Bỏ qua →</button></div>`}
  <div id="prHintBox"></div><div id="prRes"></div>`;
  if (it.o) $$(".opt", box).forEach(b => b.onclick = () => { if (PR.done) return; $$(".opt", box).forEach(x => { x.disabled = true; if (isRight(it, x.dataset.o)) x.classList.add("right"); }); const ok = isRight(it, b.dataset.o); if (!ok) b.classList.add("wrong"); prResult(it, ok); });
  else {
    const inp = $("#prIn"); if (matchMedia("(hover:hover)").matches) inp.focus({ preventScroll: true });
    $("#prCheck").onclick = () => { if (!inp.value.trim()) { inp.classList.add("shake"); setTimeout(() => inp.classList.remove("shake"), 400); return; } inp.disabled = true; prResult(it, isRight(it, inp.value)); };
    $("#prHint").onclick = () => { PR.hint = Math.min(2, PR.hint + 1); $("#prHint").textContent = `💡 Gợi ý (${PR.hint}/2)`; $("#prHintBox").innerHTML = hintHTML(it, PR.hint); };
    $("#prSkip").onclick = () => { PR.k++; drawPractice(); };
    inp.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); $("#prCheck").click(); } };
  }
}
function famMini(f, target) {
  return `<div class="mini">${COLS.filter(c => f[c].length).map(c => `<div class="${c === target ? "tg" : ""}"><span class="pos ${c}">${POS[c][1]}</span><br>${f[c].map(esc).join(" / ")}</div>`).join("")}</div>`;
}
function hintHTML(it, lv) {
  let h = `<div class="hint">💡 <b>Vị trí:</b> ${esc(it.h)}`;
  if (lv >= 2) {
    const f = famOf(it.b), ans = firstAns(it);
    if (f) h += `<div style="margin-top:8px"><b>Họ từ của “${esc(it.b)}”</b> (ô viền đứt = loại từ cần tìm):<div class="mini">${COLS.filter(c => f[c].length).map(c => `<div class="${c === it.p ? "tg" : ""}"><span class="pos ${c}">${POS[c][1]}</span><br>${c === it.p ? `<b>${esc(ans[0])}${"_".repeat(Math.max(0, ans.length - 1)).split("").join(" ")}</b> <small>(${ans.length} chữ)</small>` : f[c].map(esc).join(" / ")}</div>`).join("")}</div></div>`;
  }
  return h + "</div>";
}
function prResult(it, ok) {
  PR.done = true; PRAC.t++; if (ok) { PRAC.r++; PRAC.ok[it.i] = 1; } put("prac", PRAC);
  const f = famOf(it.b), ans = firstAns(it);
  const filled = it.L === 11 ? esc(it.s).replace(/\[\[(.+?)\]\]/, `<s>$1</s> <span class="blank fill">${esc(ans)}</span>`) : sentHTML(it.s, "", [], ans);
  $("#prRes").innerHTML = `<div class="explain"><div class="${ok ? "res-ok" : "res-bad"}">${ok ? "✓ Chính xác!" : "✗ Chưa đúng — đáp án: " + esc(it.a.replace("/", " / "))}</div>
  <div style="margin:6px 0">${filled} ${sayBtn(it.s.replace("___", ans).replace(/\[\[.+?\]\]/, ans))}</div><div>${esc(it.h)}</div>
  ${f ? `<details style="margin-top:8px"><summary>Xem cả họ từ “${esc(famTitle(f))}”</summary>${famMini(f, it.p)}<a href="#/f/${encodeURIComponent(f.k)}">Mở trang họ từ →</a></details>` : ""}</div>
  <div class="prow" style="justify-content:flex-end"><button class="btn" id="prNext">Câu tiếp →</button></div>`;
  const pool = ITEM.filter(x => x.L > 0 && (PR.f === "all" || String(x.L) === PR.f)); $("#prStat").textContent = `Đã làm đúng ${pool.filter(x => PRAC.ok[x.i]).length}/${pool.length} câu trong nhóm này · tổng ${PRAC.r} câu đúng`;
  const nx = $("#prNext"); nx.onclick = () => { PR.k++; drawPractice(); }; nx.focus({ preventScroll: true });
  if (ok && PR.k > 0 && PRAC.r % 25 === 0) confetti();
}

/* ================= họ từ ================= */
let FQ = { q: "", flt: "all" };
function famMatch(f) {
  const q = norm(FQ.q); if (q && !(f.forms.some(w => w.includes(q)) || norm(f.vi).includes(q))) return false;
  if (FQ.flt === "nb") return famInNB(f); if (FQ.flt === "srs") return !!SRS[f.k]; if (FQ.flt === "new") return !SRS[f.k]; return true;
}
function renderFamilies() {
  return `<div class="view"><div class="kicker">Tra cứu</div><h1 style="margin:.15em 0 .3em">📚 Họ từ</h1>
  <p class="lead" style="margin-top:0">${FAM.length} họ từ thông dụng (Oxford 3000/5000). Từ có 📒 nằm trong Sổ từ vựng của bạn; bấm vào 📒 để mở thẻ từ đó.</p>
  <div class="search"><input class="inp" id="fq" placeholder="Tìm từ hoặc nghĩa tiếng Việt…" value="${esc(FQ.q)}" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
  <div class="filters">${[["all", "Tất cả"], ["nb", "📒 Có trong sổ của bạn"], ["srs", "🔁 Đang ôn"], ["new", "Chưa học"]].map(([v, t]) => `<button data-ff="${v}" class="${FQ.flt === v ? "on" : ""}">${t}</button>`).join("")}</div>
  <div class="kicker" id="fcount"></div><div id="flist"></div></div>`;
}
function drawFamList() {
  const L = FAM.filter(famMatch), cell = (f, c) => f[c].length ? f[c].map(w => `${esc(w)}${nbLink(w)}`).join(", ") : `<span class="dash">—</span>`;
  $("#fcount").textContent = `${L.length} họ từ`;
  $("#flist").innerHTML = `<table class="tbl ftbl"><tr><th>Danh từ</th><th>Người</th><th>Động từ</th><th>Tính từ</th><th>Trạng từ</th><th>Phủ định</th><th>Nghĩa</th></tr>
  ${L.map(f => `<tr data-k="${esc(f.k)}">${COLS.map(c => `<td>${cell(f, c)}</td>`).join("")}<td class="vi">${esc(f.vi)}${SRS[f.k] ? " 🔁" : ""}</td></tr>`).join("")}</table>
  <div class="fcards">${L.map(f => `<a href="#/f/${encodeURIComponent(f.k)}"><b>${esc(famTitle(f))}</b>${famInNB(f) ? " 📒" : ""}${SRS[f.k] ? " 🔁" : ""}<br><small>${esc(f.vi)}</small></a>`).join("")}</div>`;
  $$("#flist tr[data-k]").forEach(r => r.onclick = e => { if (e.target.closest("a,button")) return; location.hash = "#/f/" + encodeURIComponent(r.dataset.k); });
}
function renderFam(k) {
  const f = BYK[k]; if (!f) return `<div class="view"><p>Không tìm thấy họ từ này.</p><a href="#/families">← Về danh sách</a></div>`;
  const s = SRS[f.k], its = ITEM.filter(x => x.L > 0 && famOf(x.b) === f);
  return `<div class="view"><a href="#/families">← Tất cả họ từ</a><div class="famhead"><div class="kicker" style="margin-top:10px">Họ từ</div><h1>${esc(famTitle(f))}</h1><p class="lead" style="margin:0">${esc(f.vi)}</p></div>
  <div class="slots">${COLS.map(c => `<div class="slot ${f[c].length ? "" : "empty"}"><span class="pos ${c}">${POS[c][0]}</span><div class="fw">${f[c].length ? f[c].map(w => `<span>${esc(w)}</span>${sayBtn(w)}${nbLink(w)}`).join(" ") : "—"}</div></div>`).join("")}</div>
  ${(() => { const ox = f.forms.filter(w => typeof OX !== "undefined" && OX[w]); return ox.length ? `<div class="card" style="margin-bottom:12px"><b>📖 Gặp trong Oxford 5000 qua đoạn văn:</b><div class="wrow">${ox.map(w => `<a class="btn sm ghost" href="../passage/oxford5000-passages/index.html#w/${encodeURIComponent(OX[w][2])}">${esc(w)} · Đoạn ${OX[w][0]} (${OX[w][1]})</a>`).join("")}</div></div>` : ""; })()}
  <div class="card"><b>🔁 Ôn tập:</b> ${s ? `đang ôn · lần ôn tiếp theo ${s.d <= today() ? "<b>hôm nay</b>" : "sau " + (s.d - today()) + " ngày"}${s.i >= 21 ? " · ✓ đã thuộc" : ""}` : "chưa học"}
   <div class="wrow"><button class="btn sm acc" data-act="learn" data-k="${esc(f.k)}">${s ? "Ôn lại hôm nay" : "＋ Thêm vào ôn tập hôm nay"}</button>${famInNB(f) ? `<span class="kicker">📒 Có từ trong Sổ từ vựng của bạn</span>` : ""}</div></div>
  ${its.length ? `<h3>Câu luyện có họ từ này</h3>${its.map(it => `<div class="card" style="margin:8px 0"><div>${it.L === 11 ? esc(it.s).replace(/\[\[(.+?)\]\]/, '<span class="wrongw">$1</span>') : sentHTML(it.s, it.o ? "" : it.b)}</div><details><summary>Đáp án</summary><b>${esc(it.a)}</b> — ${esc(it.h)}</details></div>`).join("")}` : ""}
  <p class="more" style="margin-top:20px">🧬 Hậu tố, tiền tố trong họ từ này được giải thích ở Gốc từ: <a href="../goc_tu.html#/m/5">hậu tố danh từ</a> · <a href="../goc_tu.html#/m/6">hậu tố tính/động/trạng từ</a> · <a href="../goc_tu.html#/m/1">tiền tố phủ định</a></p></div>`;
}

/* ================= SRS ================= */
let SR = null;
function rate(k, q) {
  const s = SRS[k] || { r: 0, i: 0, e: 2.5, d: today() };
  if (q === 0) { s.r = 0; s.i = 0; s.e = Math.max(1.3, s.e - .2); s.d = today(); }
  else if (q === 1) { s.i = Math.max(1, Math.round((s.i || 1) * 1.2)); s.e = Math.max(1.3, s.e - .15); s.r++; s.d = today() + s.i; }
  else if (q === 2) { s.i = s.r === 0 ? 1 : s.r === 1 ? 3 : Math.round(s.i * s.e); s.r++; s.d = today() + s.i; }
  else { s.i = s.r === 0 ? 4 : Math.round(Math.max(s.i, 1) * s.e * 1.3); s.e += .15; s.r++; s.d = today() + s.i; }
  SRS[k] = s; put("srs", SRS); updateBadge();
}
const ivlText = (k, q) => { const s = SRS[k] || { r: 0, i: 0, e: 2.5 }; if (q === 0) return "ôn lại ngay"; const i = q === 1 ? Math.max(1, Math.round((s.i || 1) * 1.2)) : q === 2 ? (s.r === 0 ? 1 : s.r === 1 ? 3 : Math.round(s.i * s.e)) : (s.r === 0 ? 4 : Math.round(Math.max(s.i, 1) * s.e * 1.3)); return i + " ngày"; };
function buildSession() {
  const due = shuffle(dueList()), room = Math.max(0, PREF.newPer - newToday());
  let fresh = FAM.filter(f => !SRS[f.k]); fresh = PREF.nbFirst ? [...shuffle(fresh.filter(famInNB)), ...shuffle(fresh.filter(f => !famInNB(f)))] : shuffle(fresh);
  SR = { q: [...due.map(f => f.k), ...fresh.slice(0, room).map(f => f.k)], flip: false, seen: 0, isNew: new Set(fresh.slice(0, room).map(f => f.k)) };
}
function renderSRS() {
  buildSession();
  const known = Object.values(SRS).filter(s => s.i >= 21).length;
  return `<div class="view srs-wrap"><div class="kicker">Ôn tập ngắt quãng (SRS)</div><h1 style="margin:.15em 0 .2em">🔁 Ôn thẻ họ từ</h1>
  <p class="lead" style="margin-top:0">Nhìn một từ, tự nhớ các dạng còn lại của họ, rồi lật thẻ và tự chấm. Thẻ nhớ tốt sẽ được hẹn ôn thưa dần.</p>
  <div class="kicker">${Object.keys(SRS).length} họ đã học · ${known} đã thuộc (≥ 21 ngày) · mỗi ngày tối đa
    <select id="newPer" class="icon-btn" style="padding:3px 6px">${[5, 10, 15, 20, 30].map(n => `<option ${n === PREF.newPer ? "selected" : ""}>${n}</option>`).join("")}</select> họ mới
    · <label style="text-transform:none;letter-spacing:0;font-weight:600"><input type="checkbox" id="nbFirst" ${PREF.nbFirst ? "checked" : ""}> ưu tiên từ trong sổ của tôi</label></div>
  <div id="srsBox" style="margin-top:12px"></div></div>`;
}
function drawSRS() {
  const box = $("#srsBox"); if (!box) return; const k = SR.q[0];
  if (!k) { box.innerHTML = `<div class="card fcard"><div style="font-size:48px">🎉</div><h3 style="margin:.3em 0">Xong phần ôn hôm nay!</h3><p class="lead">${SR.seen ? `Bạn vừa ôn ${SR.seen} lượt.` : "Chưa có thẻ nào đến hạn."} Quay lại vào ngày mai, hoặc tăng số họ mới mỗi ngày ở trên.</p><div class="wrow" style="justify-content:center"><a class="btn ghost" href="#/practice">✏️ Luyện điền từ</a><a class="btn ghost" href="#/game">🎮 Chơi game</a></div></div>`; if (SR.seen) confetti(); return; }
  const f = BYK[k], cue = f.v[0] ? "v" : f.a[0] ? "a" : "n", cw = f[cue][0], cols = COLS.filter(c => f[c].length);
  box.innerHTML = `<div class="kicker">Còn ${SR.q.length} thẻ${SR.isNew.has(k) ? " · 🆕 họ mới" : ""}</div>
  <div class="card fcard"><div class="vi">${esc(f.vi)}</div><div class="cue">${esc(cw)} ${sayBtn(cw)}</div><span class="pos ${cue}" style="align-self:center">${POS[cue][0]}</span>
   <div class="fslots">${cols.map(c => `<div class="${c === cue || SR.flip ? "" : "q"}"><span class="pos ${c}">${POS[c][1]}</span><br>${c === cue || SR.flip ? f[c].map(w => esc(w) + nbLink(w)).join(" / ") : "?"}</div>`).join("")}</div></div>
  ${SR.flip ? `<div class="rates">${["Quên", "Khó", "Nhớ", "Dễ"].map((t, q) => `<button class="r${q}" data-rate="${q}">${t}<small>${ivlText(k, q)}</small></button>`).join("")}</div>`
    : `<div class="wrow" style="justify-content:center"><button class="btn acc" data-act="flip">Lật thẻ <small>(Space)</small></button></div>`}`;
}
function srsRate(q) {
  const k = SR.q.shift(); if (SR.isNew.has(k) && !SRS[k]) { NEWLOG[today()] = newToday() + 1; put("newlog", NEWLOG); }
  rate(k, q); SR.seen++; SR.flip = false; if (q === 0) SR.q.push(k); drawSRS();
}

/* ================= game ghép hậu tố ================= */
const SUF = { n: ["ation", "ition", "tion", "sion", "ment", "ness", "ity", "ty", "ance", "ence", "ure", "ship", "hood", "dom", "ism", "age", "th", "al", "y"], np: ["ian", "ist", "ant", "ent", "ee", "er", "or"], v: ["ize", "ify", "ate", "en"], a: ["ful", "less", "ous", "ive", "ical", "ic", "able", "ible", "ish", "ary", "al", "ent", "ant", "y"], av: ["ly"] };
const PUZ = (() => {
  const out = [];
  FAM.forEach(f => ["n", "np", "v", "a", "av"].forEach(c => f[c].forEach(w => {
    if (c === "a" && /(ing|ed)$/.test(w)) return;
    const s = [...SUF[c]].sort((x, y) => y.length - x.length).find(x => w.endsWith(x) && w.length - x.length >= 3); if (!s) return;
    const base = ["v", "a", "n"].filter(x => x !== c).flatMap(x => f[x]).filter(b => b !== w && !b.endsWith(s) && b.length <= w.length && w.startsWith(b.slice(0, Math.max(3, b.length - 2)))).sort((x, y) => x.length - y.length)[0]; if (!base) return;
    const same = f[c].concat(c === "n" ? f.np : c === "np" ? f.n : []);
    const bad = SUF[c].filter(x => x !== s && !w.endsWith(x) && !same.some(o => o.endsWith(x)));
    if (bad.length < 3) return; out.push({ f: f.k, c, w, s, base, bad });
  })));
  return out;
})();
let G = null;
function renderGame() {
  return `<div class="view game"><div class="kicker">Game · 60 giây</div><h1 style="margin:.15em 0 .3em">🎮 Ghép hậu tố</h1>
  <p class="lead" style="margin-top:0">Cho một từ và loại từ cần tạo — chọn hậu tố đúng. Trả lời đúng liên tiếp để nhân điểm. Kỷ lục: <b id="gBest">${get("game", 0)}</b></p>
  <div class="card" id="gBox" style="padding:22px"><p>${PUZ.length} câu đố được tạo từ kho họ từ.</p><button class="btn acc" data-act="gstart">▶ Bắt đầu</button></div></div>`;
}
function gStart() { clearTimers(); G = { t: 60, score: 0, streak: 0, miss: [], n: 0, lock: false, used: new Set() }; gNext(); every(() => { if (!$("#gBox")) return; G.t--; const tb = $(".gtime i"); if (tb) tb.style.width = G.t / 60 * 100 + "%"; const tt = $("#gT"); if (tt) tt.textContent = G.t + "s"; if (G.t <= 0) gEnd(); }, 1000); }
function gNext() {
  let p; do { p = PUZ[Math.floor(Math.random() * PUZ.length)]; } while (G.used.has(p.w) && G.used.size < PUZ.length - 1); G.used.add(p.w);
  G.cur = { p, opts: shuffle([p.s, ...shuffle(p.bad).slice(0, 3)]) }; G.lock = false;
  $("#gBox").innerHTML = `<div class="ghud"><span>⭐ ${G.score}</span><span class="combo">${G.streak >= 2 ? "🔥 x" + G.streak : ""}</span><span id="gT">${G.t}s</span></div><div class="gtime"><i style="width:${G.t / 60 * 100}%"></i></div>
  <div class="gq">${esc(p.base)}</div><div class="gto">→ tạo <span class="pos ${p.c}">${POS[p.c][0]}</span></div>
  <div class="gopts">${G.cur.opts.map(o => `<button data-g="${o}">-${o}</button>`).join("")}</div><div class="gfb" id="gfb"></div>`;
}
function gPick(o, btn) {
  if (G.lock || G.t <= 0) return; G.lock = true; G.n++; const p = G.cur.p, ok = o === p.s;
  $$(".gopts button").forEach(b => { b.disabled = true; if (b.dataset.g === p.s) b.classList.add("right"); }); if (!ok) btn.classList.add("wrong");
  if (ok) { G.streak++; G.score += 10 + Math.min(G.streak - 1, 5) * 2; } else { G.streak = 0; G.miss.push(p); }
  $("#gfb").innerHTML = `${ok ? "✓" : "✗"} ${esc(p.base)} → <span class="w ${p.c}">${esc(p.w)}</span>`;
  later(() => { if (G.t > 0 && $("#gBox")) gNext(); }, ok ? 650 : 1500);
}
function gEnd() {
  clearTimers(); const best = get("game", 0), rec = G.score > best; if (rec) put("game", G.score);
  const miss = [...new Map(G.miss.map(p => [p.w, p])).values()];
  $("#gBox").innerHTML = `<div style="font-size:50px">${rec ? "🏆" : "⏱️"}</div><h3 style="margin:.2em 0">${G.score} điểm ${rec ? "— kỷ lục mới!" : ""}</h3><p>${G.n} câu đã trả lời · kỷ lục ${Math.max(best, G.score)}</p>
  ${miss.length ? `<div style="text-align:left"><b>Ôn lại các từ đã sai:</b><div class="mini">${miss.map(p => `<div><a href="#/f/${encodeURIComponent(p.f)}">${esc(p.base)} → <b>${esc(p.w)}</b></a></div>`).join("")}</div></div>` : ""}
  <div class="wrow" style="justify-content:center"><button class="btn acc" data-act="gstart">↻ Chơi lại</button></div>`;
  $("#gBest").textContent = Math.max(best, G.score); if (rec) confetti();
}

/* ================= router ================= */
function route() {
  clearTimers(); QZ = null; if ("speechSynthesis" in window) speechSynthesis.cancel();
  const parts = (location.hash || "#/").slice(2).split("/"), r = parts[0] || "", a = decodeURIComponent(parts[1] || "");
  const v = $("#view"); $("#side").classList.remove("open"); setNav(r === "f" ? "families" : r);
  let cur = null, title = "Word form – Dạng từ tiếng Anh";
  if (r === "l" && LESSONS.some(l => String(l.id) === a)) { cur = +a; v.innerHTML = renderLesson(cur); initWidgets(v); title = `Bài ${a}. ${LESSONS[cur].t} – Word form`; }
  else if (r === "practice") { v.innerHTML = renderPractice(a); drawPractice(); title = "Luyện tập – Word form"; }
  else if (r === "families") { v.innerHTML = renderFamilies(); drawFamList(); title = "Họ từ – Word form"; }
  else if (r === "f") { v.innerHTML = renderFam(a); title = a + " – Họ từ – Word form"; }
  else if (r === "srs") { v.innerHTML = renderSRS(); drawSRS(); title = "Ôn thẻ – Word form"; }
  else if (r === "game") { v.innerHTML = renderGame(); title = "Game ghép hậu tố – Word form"; }
  else { v.innerHTML = renderHome(); }
  document.title = title; renderSide(cur); updateBadge();
  if (!location.hash.includes("#qbox")) window.scrollTo(0, 0);
}
document.addEventListener("click", e => {
  const s = e.target.closest("[data-say]"); if (s) { e.preventDefault(); e.stopPropagation(); speak(s.dataset.say); return; }
  const a = e.target.closest("[data-act]");
  if (a) {
    const act = a.dataset.act;
    if (act === "menu") $("#side").classList.toggle("open");
    if (act === "theme") setTheme(!document.body.classList.contains("dark"));
    if (act === "quiz") { startQuiz(+a.dataset.id); $("#qbox").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" }); }
    if (act === "flip") { SR.flip = true; drawSRS(); }
    if (act === "learn") { const k = a.dataset.k; if (!SRS[k]) { NEWLOG[today()] = newToday() + 1; put("newlog", NEWLOG); SRS[k] = { r: 0, i: 0, e: 2.5, d: today() }; } else SRS[k].d = today(); put("srs", SRS); updateBadge(); toast("Đã đưa vào ôn tập hôm nay"); location.hash = "#/srs"; }
    if (act === "gstart") gStart();
    return;
  }
  const rb = e.target.closest("[data-rate]"); if (rb) return srsRate(+rb.dataset.rate);
  const g = e.target.closest("[data-g]"); if (g) return gPick(g.dataset.g, g);
  const pf = e.target.closest("[data-pf]"); if (pf) { location.hash = "#/practice" + (pf.dataset.pf === "all" ? "" : "/" + pf.dataset.pf); return; }
  const ff = e.target.closest("[data-ff]"); if (ff) { FQ.flt = ff.dataset.ff; $$("[data-ff]").forEach(b => b.classList.toggle("on", b === ff)); drawFamList(); return; }
});
document.addEventListener("input", e => { if (e.target.id === "fq") { FQ.q = e.target.value; drawFamList(); } });
document.addEventListener("change", e => {
  if (e.target.id === "newPer") { PREF.newPer = +e.target.value; put("prefs", PREF); route(); }
  if (e.target.id === "nbFirst") { PREF.nbFirst = e.target.checked; put("prefs", PREF); route(); }
});
document.addEventListener("keydown", e => {
  if (e.target.matches("input,select,textarea")) return; const r = (location.hash || "#/").slice(2).split("/")[0];
  if (r === "srs" && SR && SR.q.length) { if (!SR.flip && (e.key === " " || e.key === "Enter")) { e.preventDefault(); SR.flip = true; drawSRS(); } else if (SR.flip && /^[1-4]$/.test(e.key)) srsRate(+e.key - 1); }
  if (r === "practice" && e.key === "Enter") { const n = $("#prNext"); if (n) { e.preventDefault(); n.click(); } }
  if (r === "game" && G && G.t > 0 && /^[1-4]$/.test(e.key)) { const b = $$(".gopts button")[+e.key - 1]; if (b) gPick(b.dataset.g, b); }
});
function setTheme(d) { document.body.classList.toggle("dark", d); $("#themeBtn").textContent = d ? "☀️" : "🌙"; put("dark", d); const m = $(".side .mtools [data-act=theme]"); if (m) m.textContent = d ? "☀️ Sáng" : "🌙 Tối"; }
setTheme(get("dark", false));
window.addEventListener("hashchange", route);
route();
