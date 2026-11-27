"use strict";
/* ================= tiện ích ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const P = "tkm:";
const get = (k, d) => { try { const v = localStorage.getItem(P + k); return v === null ? d : (JSON.parse(v) ?? d); } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dayNum = d => { d = d || new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1800); }
function confetti() {
  if (RM) return; const c = document.createElement("canvas"); c.width = innerWidth; c.height = innerHeight; c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:99"; document.body.appendChild(c);
  const x = c.getContext("2d"), cols = ["#1d4ed8", "#f59e0b", "#16a34a", "#e11d48", "#7c3aed"], ps = Array.from({ length: 110 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -12 - 3, r: Math.random() * 6, s: 6 + Math.random() * 6, c: cols[Math.random() * 5 | 0] }));
  let f = 0; (function t() { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (++f < 130) requestAnimationFrame(t); else c.remove(); })();
}
function copyText(t, btn) {
  const ok = () => { put("copies", get("copies", 0) + 1); toast("Đã chép"); if (btn) { const o = btn.textContent; btn.textContent = "✓ Đã chép"; btn.classList.add("okk"); setTimeout(() => { btn.textContent = o; btn.classList.remove("okk"); }, 1500); } };
  const fb = () => { const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (e) { toast("Không chép được, hãy bôi đen để chép"); } a.remove(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, fb); else fb();
}
const isTag = i => i === i.toUpperCase() && /[A-ZĐ]/.test(i);
const hl = raw => esc(raw).replace(/\[[^\]\n]{1,80}\]/g, m => isTag(m.slice(1, -1)) ? m : `<span class="ph">${m}</span>`);
const prBox = (t, cls = "") => `<div class="pr ${cls}" data-p="${esc(t)}"></div>`;
function mountPR(root) { $$(".pr[data-p]", root).forEach(el => { el.innerHTML = `<div class="prbar"><button data-act="copy">📋 Chép</button></div>${hl(el.dataset.p)}`; }); }
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

/* ================= trạng thái ================= */
let QS = get("quiz", {}), PJ = get("proj", {}) || {}, CK = get("check", {}) || {};
const passed = id => (QS[id] ?? -1) >= 70;
const partOf = id => PARTS.find(p => id >= p.a && id <= p.b);
const pjDone = () => PROJ_STEPS.filter((_, i) => PJ[i]).length;
const ckTot = () => CHECKLIST.reduce((s, g) => s + g[1].length, 0), ckDone = () => Object.values(CK).filter(Boolean).length;

/* ================= khung ================= */
function renderSide(cur) {
  const n = LESSONS.filter(l => passed(l.id)).length;
  $("#side").innerHTML = `<div class="mtools"><a class="btn sm ghost" href="#/">🏠 Trang chủ</a><button class="btn sm ghost" data-act="theme">${document.body.classList.contains("dark") ? "☀️ Sáng" : "🌙 Tối"}</button></div>
  <div class="overall">Quiz đạt <b>${n}/${LESSONS.length}</b> · dự án <b>${pjDone()}/${PROJ_STEPS.length}</b><div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div>
  ${PARTS.map(p => `<h5>Phần ${p.n} · ${p.t}</h5>${LESSONS.filter(l => l.id >= p.a && l.id <= p.b).map(l => `<a href="#/l/${l.id}" class="${passed(l.id) ? "done" : ""} ${cur === l.id ? "on" : ""}"><span class="num">${passed(l.id) ? "✓" : l.id + 1}</span><span>${l.t}</span>${QS[l.id] != null ? `<span class="sc">${QS[l.id]}%</span>` : ""}</a>`).join("")}`).join("")}
  <h4>Thực hành</h4><a href="#/project"><span class="num">🛠️</span>Dự án App OCR<span class="sc">${pjDone()}/${PROJ_STEPS.length}</span></a><a href="#/checklist"><span class="num">✅</span>Checklist trước khi deploy<span class="sc">${ckDone()}/${ckTot()}</span></a>
  <h4>Khoá liên quan</h4><a href="../train_model/train_model.html#/ocr"><span class="num">🔠</span>Train model: dự án OCR</a><a href="../train_model/train_model.html"><span class="num">🏋️</span>Train model</a><a href="../ml_co_ban/ml_co_ban.html"><span class="num">📘</span>ML cơ bản</a>`;
}
const setNav = r => $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.r === r));

/* ================= trang chủ ================= */
const lcard = l => `<a class="lcard ${passed(l.id) ? "done" : ""}" href="#/l/${l.id}"><span class="st">${passed(l.id) ? "✓ " + QS[l.id] + "%" : QS[l.id] != null ? QS[l.id] + "%" : "Bài " + (l.id + 1)}</span><div class="ic">${l.icon}</div><b>${l.t}</b><small>${l.s}</small></a>`;
function heroArt() {
  const B = [["best.pt", 8, 20], ["ONNX", 108, 20], ["API", 208, 20], ["Docker", 208, 100], ["Internet", 108, 100], ["Giám sát", 8, 100]];
  return `<svg viewBox="0 0 300 150"><defs><marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="currentColor"/></marker></defs>
  ${B.map(b => `<rect class="bx" x="${b[1]}" y="${b[2]}" width="84" height="34" rx="9"/><text x="${b[1] + 42}" y="${b[2] + 21}" text-anchor="middle">${b[0]}</text>`).join("")}
  <path class="ar" d="M92,37 L106,37"/><path class="ar" d="M192,37 L206,37"/><path class="ar" d="M250,54 L250,98"/><path class="ar" d="M206,117 L194,117"/><path class="ar" d="M106,117 L94,117"/><path class="ar" d="M50,98 Q40,70 60,56"/></svg>`;
}
function renderHome() {
  const n = LESSONS.filter(l => passed(l.id)).length, last = get("last", null), nx = LESSONS.find(l => !passed(l.id));
  const go = last != null && LESSONS[last] && !passed(last) ? last : nx ? nx.id : 0;
  return `<div class="view"><section class="hero"><div><div class="kicker">Nối tiếp khoá Train model</div>
  <h1>Đưa mô hình vào <em>dùng thật</em></h1>
  <p class="lead">Train xong, có file <code>best.pt</code> trong notebook. Rồi sao? 12 bài này đưa chính mô hình OCR tiếng Việt bạn đã train thành một dịch vụ người khác dùng được: xuất ONNX, đo tốc độ, viết API, làm giao diện, kiểm thử, đóng Docker, deploy miễn phí, chịu tải, giám sát và phát hiện khi dữ liệu thật bắt đầu khác lúc train.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn acc" href="#/l/${go}">${n ? "Học tiếp" : "Bắt đầu"} · Bài ${go + 1}</a><a class="btn ghost" href="#/project">🛠️ Dự án App OCR</a><a class="btn ghost" href="#/checklist">✅ Checklist</a></div>
  <div class="overall" style="margin:18px 0 0">Quiz đạt <b>${n}/${LESSONS.length}</b> bài · dự án <b>${pjDone()}/${PROJ_STEPS.length}</b> bước · checklist <b>${ckDone()}/${ckTot()}</b><div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div></div>
  <div class="heroplot tkh" aria-hidden="true">${heroArt()}</div></section>
  <h3>Mỗi bài học thế nào?</h3><div class="howto"><div><b>💡</b>Giải thích vấn đề và <i>vì sao</i> làm như vậy</div><div><b>🎛️</b>Mô phỏng để thử các lựa chọn</div><div><b>🛠️</b>Code thật trong dự án App OCR, kèm kết quả đã chạy</div><div><b>📝</b>Quiz, đạt 70% là xong bài</div></div>
  ${PARTS.map(p => `<section class="part"><h3>Phần ${p.n} · ${p.t} <small>Bài ${p.a + 1}–${p.b + 1}</small></h3><p>${p.d}</p><div class="lgrid">${LESSONS.filter(l => l.id >= p.a && l.id <= p.b).map(lcard).join("")}</div></section>`).join("")}
  <p class="more" style="margin-top:22px">Cần mô hình để triển khai? Làm <a href="../train_model/train_model.html#/ocr">dự án OCR của khoá Train model</a> trước, hoặc dùng mô hình có sẵn trong <code>${PROJ_PATH}/models</code>.</p></div>`;
}

/* ================= bài học ================= */
function renderLesson(id) {
  const l = LESSONS[id], p = partOf(id); put("last", id);
  const pv = LESSONS[id - 1], nx = LESSONS[id + 1];
  return `<div class="view"><div class="lhead"><div class="kicker">${l.icon} Phần ${p.n} · Bài ${id + 1}/${LESSONS.length}</div><h1>${l.t}</h1></div>
  ${l.proj.length ? `<div class="projbox">🛠️ <b>Trong dự án App OCR:</b> ${l.proj.map(f => `<a href="${REPO}/blob/main/${PROJ_PATH}/${f}" target="_blank" rel="noopener"><code>${f}</code></a>`).join(" · ")}</div>` : ""}
  ${l.html}
  ${l.nho && l.nho.length ? `<h3>📌 Cần nhớ</h3><div class="nho">${l.nho.map(f => `<div><b>${f[0]}</b>${f[1]}</div>`).join("")}</div>` : ""}
  <section class="qbox" id="qbox"></section>
  <div class="pager">${pv ? `<a class="btn ghost" href="#/l/${pv.id}">← ${pv.t}</a>` : "<span></span>"}${nx ? `<a class="btn" href="#/l/${nx.id}">${nx.t} →</a>` : `<a class="btn acc" href="#/project">🛠️ Làm dự án</a>`}</div></div>`;
}
function decorateCode(root) { $$("pre.code:not(.out)", root).forEach(p => { const b = document.createElement("div"); b.className = "codebar"; b.innerHTML = `<span>${p.dataset.lang || "🐍 Python"}</span><button data-act="copycode">📋 Chép code</button>`; p.before(b); }); }
let QZ = null;
function startQuiz(id) { QZ = { id, items: QUIZ[id].map(q => ({ ...q, ord: shuffle(q.o.map((_, i) => i)) })), ans: [] }; drawQuiz(); }
function drawQuiz() {
  const b = $("#qbox"); if (!b || !QZ) return; const { id, items, ans } = QZ, done = ans.filter(a => a != null).length;
  const right = items.filter((q, i) => ans[i] === q.a).length, pct = Math.round(right / items.length * 100);
  b.innerHTML = `<h3>📝 Kiểm tra nhanh · ${items.length} câu ${QS[id] != null ? `<small class="hint">(cao nhất: ${QS[id]}%)</small>` : ""}</h3>
  ${items.map((q, i) => `<div class="card qitem"><div class="qtext">${i + 1}. ${esc(q.q)}</div><div class="opts">${q.ord.map((k, j) => { const cls = ans[i] == null ? "" : k === q.a ? "right" : k === ans[i] ? "wrong" : ""; return `<button class="opt ${cls}" data-q="${i}" data-o="${k}" ${ans[i] != null ? "disabled" : ""}><span class="k">${"ABCD"[j]}</span>${esc(q.o[k])}</button>`; }).join("")}</div>${ans[i] != null ? `<div class="expl">${ans[i] === q.a ? "✅ Đúng. " : "❌ Chưa đúng. "}${esc(q.e)}</div>` : ""}</div>`).join("")}
  ${done === items.length ? `<div class="card qscore"><div class="big">${pct}%</div><p>${pct >= 70 ? "Đạt! Bài này đã được đánh dấu hoàn thành." : "Chưa đạt 70%. Đọc lại phần giải thích rồi làm lại nhé."}</p><button class="btn ghost" data-act="requiz">↺ Làm lại</button></div>` : ""}`;
}
function answer(i, k) {
  if (!QZ || QZ.ans[i] != null) return; QZ.ans[i] = k; const y = window.scrollY; drawQuiz(); window.scrollTo(0, y);
  if (QZ.ans.filter(a => a != null).length === QZ.items.length) {
    const pct = Math.round(QZ.items.filter((q, j) => QZ.ans[j] === q.a).length / QZ.items.length * 100), was = passed(QZ.id);
    if (pct > (QS[QZ.id] ?? -1)) { QS[QZ.id] = pct; put("quiz", QS); }
    if (pct >= 70 && !was) confetti(); renderSide(QZ.id);
  }
}

/* ================= dự án & checklist ================= */
function renderProject() {
  return `<div class="view" style="max-width:1100px"><div class="kicker">🛠️ Dự án thực hành</div><h1 style="margin:.2em 0">App OCR: từ best.pt tới dịch vụ trên mạng</h1>
  <p class="lead">Dự án <code>${PROJ_PATH}</code> đã chạy được sẵn với mô hình nhỏ train trên CPU. Làm lần lượt 10 bước để thay vào mô hình của bạn, kiểm tra, đóng gói và đưa lên mạng. Mỗi bước có lệnh cần chạy và lý do làm.</p>
  <div class="pjbtn" style="display:flex;gap:10px;flex-wrap:wrap;margin:12px 0"><a class="btn acc" href="${REPO}/tree/main/${PROJ_PATH}" target="_blank" rel="noopener">📂 Xem code trên GitHub</a><a class="btn ghost" href="app_ocr.zip" download>⬇ Tải project (.zip)</a></div>
  <div class="overall">Tiến độ: <b>${pjDone()}/${PROJ_STEPS.length}</b> bước<div class="bar"><i style="width:${pjDone() / PROJ_STEPS.length * 100}%"></i></div></div>
  <ol class="pjs">${PROJ_STEPS.map((s, i) => `<li class="${PJ[i] ? "done" : ""}"><label class="chk"><input type="checkbox" data-pj="${i}" ${PJ[i] ? "checked" : ""}> <b>Bước ${i + 1}. ${s.t}</b></label>
  <div><span class="octag">Làm gì</span><pre class="code sm">${esc(s.cmd)}</pre></div><div><span class="octag why">Vì sao</span><p style="margin:.2em 0">${s.why}</p></div><div class="tlinks"><a href="#/l/${s.l}">📖 Bài ${s.l + 1}: ${LESSONS[s.l].t}</a></div></li>`).join("")}</ol>
  <h3>Cấu trúc project</h3><pre class="code sm">app_ocr/
├── app.py · app_gradio.py         điểm vào: API (uvicorn) · giao diện Gradio
├── ocr_service/
│   ├── config.py                  cấu hình từ biến môi trường
│   ├── preprocess.py              tiền xử lý giống hệt lúc train + tách dòng
│   ├── engine.py                  ONNX Runtime, gom batch, giải mã CTC, độ tin cậy
│   ├── api.py                     FastAPI: /v1/ocr/line · /v1/ocr/page · /health · /v1/info · /metrics
│   ├── monitor.py                 log JSON + số liệu tức thời
│   └── static/index.html          trang web nhỏ
├── models/                        ocr_crnn.onnx · ocr_crnn.int8.onnx · charset.txt · meta.json
├── scripts/                       export_onnx · quantize · benchmark · skew_check · load_test · simulate_traffic · drift_report
├── tests/                         test_engine.py · test_api.py
└── Dockerfile · render.yaml · MODEL_CARD.md · README.md</pre></div>`;
}
function renderChecklist() {
  return `<div class="view" style="max-width:900px"><div class="kicker">✅ Ôn tập</div><h1 style="margin:.2em 0">Checklist trước khi đưa mô hình lên mạng</h1>
  <p class="lead">Dùng cho App OCR và cho mọi mô hình sau này. Mỗi mục dẫn về bài giải thích vì sao cần.</p>
  <div class="overall">Đã đánh dấu <b>${ckDone()}/${ckTot()}</b><div class="bar"><i style="width:${ckDone() / ckTot() * 100}%"></i></div></div>
  ${CHECKLIST.map((g, gi) => `<h3>${g[0]}</h3><ul class="ckl">${g[1].map((c, ci) => { const k = gi + "." + ci; return `<li class="${CK[k] ? "done" : ""}"><label class="chk"><input type="checkbox" data-ck="${k}" ${CK[k] ? "checked" : ""}> ${c[0]}</label><small><a href="#/l/${c[1]}">Bài ${c[1] + 1}: ${LESSONS[c[1]].t}</a></small></li>`; }).join("")}</ul>`).join("")}
  <h3>📌 Cần nhớ của tất cả các bài</h3>${LESSONS.map(l => `<p style="margin:.8em 0 .3em"><a href="#/l/${l.id}"><b>Bài ${l.id + 1}. ${l.t}</b></a></p><div class="nho">${l.nho.map(f => `<div><b>${f[0]}</b>${f[1]}</div>`).join("")}</div>`).join("")}</div>`;
}
/* ================= tiện ích vẽ ================= */
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (!u) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function lineChart(series, o = {}) {
  const W = o.w || 520, H = o.h || 220, pl = 40, pr = 10, pt = 12, pb = 26, all = series.flatMap(s => s.v.filter(x => isFinite(x)));
  if (!all.length) return "";
  let lo = o.min ?? Math.min(...all), hi = o.max ?? Math.max(...all); if (hi - lo < 1e-9) { hi += 1; lo -= 1; } const pad = (hi - lo) * .06; lo = o.min ?? lo - pad; hi += pad;
  const n = Math.max(...series.map(s => s.v.length)), X = i => pl + (n <= 1 ? 0 : i / (n - 1)) * (W - pl - pr), Y = v => pt + (1 - (v - lo) / (hi - lo)) * (H - pt - pb);
  const path = s => { let d = "", pen = false; s.v.forEach((v, i) => { if (!isFinite(v) || v > hi * 3) { pen = false; return; } d += (pen ? "L" : "M") + X(i).toFixed(1) + " " + Y(Math.min(v, hi)).toFixed(1) + " "; pen = true; }); return d; };
  const ticks = [lo, (lo + hi) / 2, hi].map(v => `<text x="${pl - 4}" y="${Y(v) + 4}" text-anchor="end">${Math.abs(v) < .01 && v !== 0 ? v.toExponential(0) : +v.toFixed(v < 10 ? 2 : 0)}</text><line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" class="grid"/>`).join("");
  const marks = (o.marks || []).map(m => `<line x1="${X(m.i)}" x2="${X(m.i)}" y1="${pt}" y2="${H - pb}" class="mk ${m.c || ""}"/><text x="${X(m.i) + 3}" y="${pt + 11}" class="mkt">${m.t}</text>`).join("");
  return `<svg class="lchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.label || "biểu đồ")}">${ticks}<line x1="${pl}" y1="${H - pb}" x2="${W - pr}" y2="${H - pb}" class="ax"/>${marks}${series.map(s => `<path d="${path(s)}" class="${s.c}"/>`).join("")}<text x="${pl}" y="${H - 6}">${o.x0 ?? 1}</text><text x="${W - pr}" y="${H - 6}" text-anchor="end">${o.xn ?? n} ${o.xl || ""}</text></svg>
  <div class="legend">${series.map(s => `<span class="${s.c}">━ ${s.n}</span>`).join("")}</div>`;
}

const COLS = ["#2563eb", "#e11d48", "#16a34a", "#d97706", "#7c3aed"];
const cssv = n => getComputedStyle(document.body).getPropertyValue(n).trim();
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
/* Canvas sắc nét trên màn hình retina. P = {c, x (context), W, H} */
function mkCv(el, W = 520, H = 340, sel = ".pcv") {
  let c = el.querySelector(sel); if (!c) { c = document.createElement("canvas"); c.className = "pcv"; (el.querySelector("[data-cv]") || el).appendChild(c); }
  const d = Math.min(2, devicePixelRatio || 1); c.width = W * d; c.height = H * d; c.style.aspectRatio = W + " / " + H;
  const x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); return { c, x, W, H };
}
/* Khung toạ độ: b = [xmin, xmax, ymin, ymax] */
function frm(P, b) {
  return { b, sx: v => (v - b[0]) / (b[1] - b[0]) * P.W, sy: v => P.H - (v - b[2]) / (b[3] - b[2]) * P.H,
    ix: p => b[0] + p / P.W * (b[1] - b[0]), iy: p => b[2] + (P.H - p) / P.H * (b[3] - b[2]) };
}
function evXY(e, P, F) { const r = P.c.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [F.ix((t.clientX - r.left) / r.width * P.W), F.iy((t.clientY - r.top) / r.height * P.H)]; }
function clr(P) { P.x.clearRect(0, 0, P.W, P.H); }
function grid(P, F, step = 1) {
  const x = P.x; x.save(); x.strokeStyle = cssv("--line"); x.lineWidth = 1;
  for (let v = Math.ceil(F.b[0] / step) * step; v <= F.b[1]; v += step) { x.globalAlpha = Math.abs(v) < 1e-9 ? 1 : .45; x.beginPath(); x.moveTo(F.sx(v), 0); x.lineTo(F.sx(v), P.H); x.stroke(); }
  for (let v = Math.ceil(F.b[2] / step) * step; v <= F.b[3]; v += step) { x.globalAlpha = Math.abs(v) < 1e-9 ? 1 : .45; x.beginPath(); x.moveTo(0, F.sy(v)); x.lineTo(P.W, F.sy(v)); x.stroke(); }
  x.restore();
}
/* Tô nền theo lớp: f(x, y) trả về chỉ số lớp (hoặc null), hoặc [lớp, độ đậm 0..1] */
function bgMap(P, F, f, st = 6) {
  const x = P.x;
  for (let px = 0; px < P.W; px += st) for (let py = 0; py < P.H; py += st) {
    let k = f(F.ix(px + st / 2), F.iy(py + st / 2)), a = .17; if (k == null) continue; if (Array.isArray(k)) { a = .06 + .22 * k[1]; k = k[0]; }
    x.fillStyle = hexA(COLS[k % COLS.length], a); x.fillRect(px, py, st, st);
  }
}
function dots(P, F, pts, o = {}) {
  const x = P.x, pap = cssv("--paper");
  pts.forEach(p => { x.beginPath(); x.arc(F.sx(p[0]), F.sy(p[1]), o.r || 5, 0, 7); x.fillStyle = p[2] == null ? cssv("--muted") : COLS[p[2] % COLS.length]; x.fill(); x.lineWidth = o.lw || 1.5; x.strokeStyle = o.ring && o.ring(p) ? cssv("--ink") : pap; if (o.ring && o.ring(p)) x.lineWidth = 2.5; x.stroke(); });
}
/* Đường thẳng a·x + b·y + c = 0 */
function ln(P, F, a, b, c, o = {}) {
  const x = P.x, [x0, x1, y0, y1] = F.b; let p1, p2;
  if (Math.abs(b) > Math.abs(a)) { p1 = [x0, -(a * x0 + c) / b]; p2 = [x1, -(a * x1 + c) / b]; } else if (Math.abs(a) > 1e-12) { p1 = [-(b * y0 + c) / a, y0]; p2 = [-(b * y1 + c) / a, y1]; } else return;
  x.save(); x.strokeStyle = o.col || cssv("--ink"); x.lineWidth = o.w || 2; if (o.dash) x.setLineDash(o.dash); x.globalAlpha = o.a ?? 1;
  x.beginPath(); x.moveTo(F.sx(p1[0]), F.sy(p1[1])); x.lineTo(F.sx(p2[0]), F.sy(p2[1])); x.stroke(); x.restore();
}
function poly(P, F, pts, o = {}) { const x = P.x; if (pts.length < 2) return; x.save(); x.strokeStyle = o.col || cssv("--acc"); x.lineWidth = o.w || 2.4; if (o.dash) x.setLineDash(o.dash); x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(F.sx(p[0]), F.sy(p[1])) : x.moveTo(F.sx(p[0]), F.sy(p[1]))); x.stroke(); x.restore(); }
function arrow(P, F, a, b, o = {}) {
  const x = P.x, X1 = F.sx(a[0]), Y1 = F.sy(a[1]), X2 = F.sx(b[0]), Y2 = F.sy(b[1]), t = Math.atan2(Y2 - Y1, X2 - X1), L = Math.hypot(X2 - X1, Y2 - Y1); if (L < 2) return;
  x.save(); x.strokeStyle = x.fillStyle = o.col || cssv("--ink"); x.lineWidth = o.w || 2.2; x.beginPath(); x.moveTo(X1, Y1); x.lineTo(X2, Y2); x.stroke();
  x.beginPath(); x.moveTo(X2, Y2); x.lineTo(X2 - 10 * Math.cos(t - .4), Y2 - 10 * Math.sin(t - .4)); x.lineTo(X2 - 10 * Math.cos(t + .4), Y2 - 10 * Math.sin(t + .4)); x.fill(); x.restore();
}
function txt(P, F, s, p, o = {}) { const x = P.x; x.save(); x.font = `${o.b ? 700 : 500} ${o.sz || 13}px "Be Vietnam Pro",system-ui,sans-serif`; x.fillStyle = o.col || cssv("--ink"); x.textAlign = o.al || "left"; x.fillText(s, F.sx(p[0]) + (o.dx || 0), F.sy(p[1]) + (o.dy || 0)); x.restore(); }
/* Toán vector nhỏ */
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const sig = z => 1 / (1 + Math.exp(-z));
const softmaxArr = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };
/* Lắng nghe kéo / chạm trên canvas */
function onDrag(P, F, cb) {
  let on = false; const h = (e, kind) => { if (kind === "down") on = true; if (!on && kind === "move") return; if (e.cancelable) e.preventDefault(); cb(evXY(e, P, F), kind); if (kind === "up") on = false; };
  P.c.addEventListener("pointerdown", e => { P.c.setPointerCapture(e.pointerId); h(e, "down"); }); P.c.addEventListener("pointermove", e => h(e, "move")); P.c.addEventListener("pointerup", e => h(e, "up"));
}

/* ================= widget ================= */
const WG = {};
function initWidgets(root) { $$(".wg", root).forEach(el => { const f = WG[el.dataset.wg]; if (f) try { f(el); } catch (err) { el.innerHTML = `<div class="verdict bad">Lỗi widget: ${esc(err.message)}</div>`; console.error(err); } }); }
/*WIDGETS*/

/* ================= điều hướng ================= */
function route() {
  QZ = null;
  const parts = (location.hash || "#/").slice(2).split("/"), r = parts[0] || "", a = decodeURIComponent(parts[1] || "");
  const v = $("#view"); $("#side").classList.remove("open"); setNav(r);
  let cur = null, title = "Triển khai mô hình";
  if (r === "l" && LESSONS.some(l => String(l.id) === a)) { cur = +a; v.innerHTML = renderLesson(cur); decorateCode(v); initWidgets(v); startQuiz(cur); title = `Bài ${cur + 1}. ${LESSONS[cur].t} – Triển khai mô hình`; }
  else if (r === "project") { v.innerHTML = renderProject(); title = "Dự án App OCR – Triển khai mô hình"; }
  else if (r === "checklist") { v.innerHTML = renderChecklist(); title = "Checklist – Triển khai mô hình"; }
  else { v.innerHTML = renderHome(); }
  document.title = title; renderSide(cur);
  window.scrollTo(0, 0);
}
const rerender = () => { const y = scrollY; route(); scrollTo(0, y); };
document.addEventListener("click", e => {
  const a = e.target.closest("[data-act]");
  if (a) {
    const act = a.dataset.act;
    if (act === "menu") $("#side").classList.toggle("open");
    if (act === "theme") { setTheme(!document.body.classList.contains("dark")); $$(".wg").forEach(w => w.dispatchEvent(new Event("redraw"))); }
    if (act === "requiz") { startQuiz(QZ.id); $("#qbox").scrollIntoView({ behavior: RM ? "auto" : "smooth" }); }
    if (act === "copycode") copyText(a.closest(".codebar").nextElementSibling.textContent, a);
    return;
  }
  const o = e.target.closest(".opt[data-q]"); if (o) return answer(+o.dataset.q, +o.dataset.o);
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.pj != null) { PJ[t.dataset.pj] = t.checked; put("proj", PJ); if (t.checked && pjDone() === PROJ_STEPS.length) confetti(); rerender(); }
  if (t.dataset.ck != null) { CK[t.dataset.ck] = t.checked; put("check", CK); if (t.checked && ckDone() === ckTot()) confetti(); rerender(); }
});
function setTheme(d) { document.body.classList.toggle("dark", d); $("#themeBtn").textContent = d ? "☀️" : "🌙"; put("dark", d); const m = $(".side .mtools [data-act=theme]"); if (m) m.textContent = d ? "☀️ Sáng" : "🌙 Tối"; }
setTheme(get("dark", false));
window.addEventListener("hashchange", route);
window.addEventListener("storage", e => { if (e.key && e.key.startsWith(P)) { QS = get("quiz", {}); PJ = get("proj", {}) || {}; CK = get("check", {}) || {}; } });
route();
