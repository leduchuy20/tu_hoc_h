"use strict";
/* ================= tiện ích ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const P = "iot:";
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
  <h4>Thực hành và tra cứu</h4><a href="#/project"><span class="num">🛠️</span>Dự án trạm môi trường<span class="sc">${pjDone()}/${PROJ_STEPS.length}</span></a><a href="#/checklist"><span class="num">✅</span>Checklist<span class="sc">${ckDone()}/${ckTot()}</span></a><a href="#/linh-kien"><span class="num">🧰</span>Linh kiện cần mua</a><a href="#/thuat-ngu"><span class="num">📗</span>Thuật ngữ (${GLOSS.length})</a>
  <h4>Khoá liên quan</h4><a href="../agent_tu_dong/agent_tu_dong.html"><span class="num">🤖</span>Agent & tự động hoá</a><a href="../trien_khai/trien_khai.html"><span class="num">🚀</span>Triển khai mô hình</a>`;
}
const setNav = r => $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.r === r));

/* ================= trang chủ ================= */
const lcard = l => `<a class="lcard ${passed(l.id) ? "done" : ""}" href="#/l/${l.id}"><span class="st">${passed(l.id) ? "✓ " + QS[l.id] + "%" : QS[l.id] != null ? QS[l.id] + "%" : "Bài " + (l.id + 1)}</span><div class="ic">${l.icon}</div><b>${l.t}</b><small>${l.s}</small></a>`;
function heroArt() {
  const B = [["Cảm biến", 6, 20], ["ESP32", 108, 20], ["Wi-Fi", 210, 20], ["Broker", 210, 100], ["Server", 108, 100], ["Dashboard", 6, 100]];
  return `<svg viewBox="0 0 300 150"><defs><marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="currentColor"/></marker></defs>
  ${B.map(b => `<rect class="bx" x="${b[1]}" y="${b[2]}" width="84" height="34" rx="9"/><text x="${b[1] + 42}" y="${b[2] + 21}" text-anchor="middle">${b[0]}</text>`).join("")}
  <path class="ar" d="M90,37 L106,37"/><path class="ar" d="M192,37 L208,37"/><path class="ar" d="M252,54 L252,98"/><path class="ar" d="M208,117 L194,117"/><path class="ar" d="M106,117 L92,117"/><path class="ar" d="M150,98 L150,56"/></svg>`;
}
function renderHome() {
  const n = LESSONS.filter(l => passed(l.id)).length, last = get("last", null), nx = LESSONS.find(l => !passed(l.id));
  const go = last != null && LESSONS[last] && !passed(last) ? last : nx ? nx.id : 0;
  return `<div class="view"><section class="hero"><div><div class="kicker">Từ số 0 · không cần mua phần cứng</div>
  <h1>IoT: cho đồ vật <em>đo, nói và nghe</em></h1>
  <p class="lead">20 bài đi từ định luật Ohm và chân GPIO tới một hệ thống hoàn chỉnh: ESP32 đo nhiệt độ, độ ẩm, ánh sáng, CO₂, tự bật quạt, gửi dữ liệu qua MQTT; server Python lưu trữ, vẽ dashboard thời gian thực, cảnh báo và gửi lệnh ngược lại. Code viết bằng MicroPython (có bản Arduino C++ để đối chiếu), chạy trên ESP32 ảo của Wokwi hoặc ngay trên máy tính.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn acc" href="#/l/${go}">${n ? "Học tiếp" : "Bắt đầu"} · Bài ${go + 1}</a><a class="btn ghost" href="#/project">🛠️ Dự án trạm môi trường</a><a class="btn ghost" href="#/linh-kien">🧰 Linh kiện</a><a class="btn ghost" href="#/thuat-ngu">📗 Thuật ngữ</a></div>
  <div class="overall" style="margin:18px 0 0">Quiz đạt <b>${n}/${LESSONS.length}</b> bài · dự án <b>${pjDone()}/${PROJ_STEPS.length}</b> bước · checklist <b>${ckDone()}/${ckTot()}</b><div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div></div>
  <div class="heroplot tkh" aria-hidden="true">${heroArt()}</div></section>
  <h3>Mỗi bài học thế nào?</h3><div class="howto"><div><b>💡</b>Giải thích từ gốc và <i>vì sao</i> làm như vậy</div><div><b>🎛️</b>Mô phỏng để tự thử: mạch, tín hiệu, giao thức</div><div><b>🛠️</b>Code thật trong dự án, đã chạy, kèm kết quả</div><div><b>📝</b>Quiz, đạt 70% là xong bài</div></div>
  ${PARTS.map(p => `<section class="part"><h3>Phần ${p.n} · ${p.t} <small>Bài ${p.a + 1}–${p.b + 1}</small></h3><p>${p.d}</p><div class="lgrid">${LESSONS.filter(l => l.id >= p.a && l.id <= p.b).map(lcard).join("")}</div></section>`).join("")}
  <p class="more" style="margin-top:22px">Chỉ cần trình duyệt (Wokwi) và Python trên máy. Muốn làm với phần cứng thật: xem <a href="#/linh-kien">danh sách linh kiện</a>, tổng khoảng 350–500 nghìn đồng.</p></div>`;
}

/* ================= bài học ================= */
function renderLesson(id) {
  const l = LESSONS[id], p = partOf(id); put("last", id);
  const pv = LESSONS[id - 1], nx = LESSONS[id + 1];
  return `<div class="view"><div class="lhead"><div class="kicker">${l.icon} Phần ${p.n} · Bài ${id + 1}/${LESSONS.length}</div><h1>${l.t}</h1></div>
  ${l.proj.length ? `<div class="projbox">🛠️ <b>Trong dự án trạm môi trường:</b> ${l.proj.map(f => `<a href="${REPO}/blob/main/${PROJ_PATH}/${f}" target="_blank" rel="noopener"><code>${f}</code></a>`).join(" · ")}</div>` : ""}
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
  return `<div class="view" style="max-width:1100px"><div class="kicker">🛠️ Dự án xuyên suốt</div><h1 style="margin:.2em 0">Trạm môi trường phòng học</h1>
  <p class="lead">ESP32 đo nhiệt độ, độ ẩm, ánh sáng, CO₂; tự bật quạt khi nóng; gửi MQTT lên server; server lưu SQLite, vẽ dashboard, cảnh báo, gửi lệnh ngược. Dự án <code>${PROJ_PATH}</code> đã chạy được: làm lần lượt 12 bước, mỗi bước có lệnh và lý do.</p>
  <div class="pjbtn" style="display:flex;gap:10px;flex-wrap:wrap;margin:12px 0"><a class="btn acc" href="${REPO}/tree/main/${PROJ_PATH}" target="_blank" rel="noopener">📂 Xem code trên GitHub</a><a class="btn ghost" href="tram_moi_truong.zip" download>⬇ Tải project (.zip)</a><a class="btn ghost" href="#/linh-kien">🧰 Linh kiện</a></div>
  <div class="overall">Tiến độ: <b>${pjDone()}/${PROJ_STEPS.length}</b> bước<div class="bar"><i style="width:${pjDone() / PROJ_STEPS.length * 100}%"></i></div></div>
  <ol class="pjs">${PROJ_STEPS.map((s, i) => `<li class="${PJ[i] ? "done" : ""}"><label class="chk"><input type="checkbox" data-pj="${i}" ${PJ[i] ? "checked" : ""}> <b>Bước ${i + 1}. ${s.t}</b></label>
  <div><span class="octag">Làm gì</span><pre class="code sm">${esc(s.cmd)}</pre></div><div><span class="octag why">Vì sao</span><p style="margin:.2em 0">${s.why}</p></div><div class="tlinks"><a href="#/l/${s.l}">📖 Bài ${s.l + 1}: ${LESSONS[s.l].t}</a></div></li>`).join("")}</ol>
  <h3>Kiến trúc</h3><pre class="code sm"> ESP32 (Wokwi / board thật / chạy giả)     broker MQTT          máy bạn
 ┌─────────────────────────────┐ telemetry ┌────────┐ subscribe ┌──────────────────────┐
 │ DHT22 · quang trở · CO₂     │ ────────▶ │        │ ────────▶ │ server/app.py        │
 │ nút · quạt (relay) · LED    │ ◀──────── │ broker │ ◀──────── │ SQLite · cảnh báo    │
 │ firmware/main.py            │ cmd,config└────────┘  publish  │ dashboard :8000      │
 └─────────────────────────────┘                                └──────────────────────┘</pre>
  <h3>Cấu trúc project</h3><pre class="code sm">tram_moi_truong/
├── firmware/            MicroPython: main.py · config.py · sensors.py · actuators.py · net.py · filters.py · ssd1306.py
│   └── buoc/            script nhỏ từng bài: b04_blink … b12_mqtt · b18_ngu_sau
├── firmware_cpp/        bản Arduino C++ đối chiếu (PubSubClient, DHTesp, ArduinoJson)
├── wokwi/diagram.json   mạch ảo: ESP32 + DHT22 + quang trở + biến trở + relay + LED + nút + OLED
├── host/                phần cứng GIẢ để chạy firmware trên máy: machine · network · dht · căn phòng mô phỏng
├── server/              app.py (FastAPI) · bridge.py (MQTT) · store.py (SQLite) · rules.py · static/index.html · sim_device.py
└── tests/               13 test: lọc, trễ, lưu trữ, quy tắc, đầu-cuối qua broker thật</pre></div>`;
}
function renderChecklist() {
  return `<div class="view" style="max-width:900px"><div class="kicker">✅ Ôn tập</div><h1 style="margin:.2em 0">Checklist cho một thiết bị IoT</h1>
  <p class="lead">Dùng cho trạm môi trường và mọi dự án sau này. Mỗi mục dẫn về bài giải thích vì sao cần.</p>
  <div class="overall">Đã đánh dấu <b>${ckDone()}/${ckTot()}</b><div class="bar"><i style="width:${ckDone() / ckTot() * 100}%"></i></div></div>
  ${CHECKLIST.map((g, gi) => `<h3>${g[0]}</h3><ul class="ckl">${g[1].map((c, ci) => { const k = gi + "." + ci; return `<li class="${CK[k] ? "done" : ""}"><label class="chk"><input type="checkbox" data-ck="${k}" ${CK[k] ? "checked" : ""}> ${c[0]}</label><small><a href="#/l/${c[1]}">Bài ${c[1] + 1}: ${LESSONS[c[1]].t}</a></small></li>`; }).join("")}</ul>`).join("")}
  <h3>📌 Cần nhớ của tất cả các bài</h3>${LESSONS.map(l => `<p style="margin:.8em 0 .3em"><a href="#/l/${l.id}"><b>Bài ${l.id + 1}. ${l.t}</b></a></p><div class="nho">${l.nho.map(f => `<div><b>${f[0]}</b>${f[1]}</div>`).join("")}</div>`).join("")}</div>`;
}
function renderParts() {
  return `<div class="view" style="max-width:1000px"><div class="kicker">🧰 Khi muốn làm thật</div><h1 style="margin:.2em 0">Linh kiện cho trạm môi trường</h1>
  <p class="lead">Không bắt buộc: cả khoá làm được trên Wokwi. Giá tham khảo tại các cửa hàng linh kiện trong nước, 11/2026; giá thay đổi theo nơi bán.</p>
  <div class="xkwrap"><table class="tbl"><tr><th>Linh kiện</th><th>SL</th><th>Giá</th><th>Lưu ý</th></tr>${BOM.map(b => `<tr><td>${b[0]}</td><td>${b[1]}</td><td style="white-space:nowrap">${b[2]}</td><td>${b[3]}</td></tr>`).join("")}</table></div>
  <h3>Nạp MicroPython lên ESP32 thật</h3><pre class="code sm">pip install esptool mpremote
# tải firmware ESP32_GENERIC (.bin) từ micropython.org/download/ESP32_GENERIC
esptool.py --port COM5 erase_flash
esptool.py --port COM5 --baud 460800 write_flash 0x1000 ESP32_GENERIC-xxxx.bin
mpremote connect COM5 cp config.py filters.py sensors.py actuators.py net.py ssd1306.py main.py :
mpremote connect COM5 repl          # xem log; Ctrl+] để thoát</pre>
  <p class="hint">Trên Windows, cổng là COM3, COM5…; xem trong Device Manager. Không thấy cổng: thử cáp khác (cáp chỉ sạc không truyền dữ liệu) hoặc cài driver CP210x / CH340 theo chip USB trên bo. Lệnh nạp chính xác cho từng loại chip có trên trang tải của MicroPython: đọc lại ở đó trước khi chạy.</p>
  <h3>An toàn</h3><ul><li>Khoá học chỉ dùng điện một chiều 3,3 V / 5 V từ cổng USB. <b>Không tự đấu relay vào điện lưới 220 V</b> khi chưa có người có chuyên môn hướng dẫn: điện lưới gây chết người và cháy nổ.</li><li>Rút USB trước khi cắm / gỡ dây. Kiểm tra không chập 3V3 hoặc 5V với GND trước khi cắm.</li></ul></div>`;
}
function renderGloss(q = "") {
  const k = norm(q), list = GLOSS.filter(g => !k || norm(g[0] + " " + g[1]).includes(k));
  return `<div class="view" style="max-width:900px"><div class="kicker">📗 Tra cứu</div><h1 style="margin:.2em 0">Thuật ngữ IoT (${GLOSS.length})</h1>
  <input class="gsearch" data-gq placeholder="Tìm: mqtt, adc, trễ…" value="${esc(q)}" aria-label="Tìm thuật ngữ" style="width:100%;padding:10px 14px;border-radius:12px;border:1.5px solid var(--line);font:inherit;background:var(--paper);color:var(--ink)">
  <dl class="gl">${list.map(g => `<dt>${esc(g[0])}</dt><dd>${esc(g[1])} <a href="#/l/${g[2]}">Bài ${g[2] + 1}</a></dd>`).join("") || "<p>Không tìm thấy.</p>"}</dl></div>`;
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
  let cur = null, title = "IoT từ số 0";
  if (r === "l" && LESSONS.some(l => String(l.id) === a)) { cur = +a; v.innerHTML = renderLesson(cur); decorateCode(v); initWidgets(v); startQuiz(cur); title = `Bài ${cur + 1}. ${LESSONS[cur].t} – IoT từ số 0`; }
  else if (r === "project") { v.innerHTML = renderProject(); title = "Dự án trạm môi trường – IoT từ số 0"; }
  else if (r === "checklist") { v.innerHTML = renderChecklist(); title = "Checklist – IoT từ số 0"; }
  else if (r === "linh-kien") { v.innerHTML = renderParts(); title = "Linh kiện – IoT từ số 0"; }
  else if (r === "thuat-ngu") { v.innerHTML = renderGloss(a); title = "Thuật ngữ – IoT từ số 0"; }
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
document.addEventListener("input", e => {
  if (e.target.matches("[data-gq]")) { const q = e.target.value, pos = e.target.selectionStart; $("#view").innerHTML = renderGloss(q); const i = $("[data-gq]"); i.focus(); i.setSelectionRange(pos, pos); history.replaceState(null, "", "#/thuat-ngu/" + encodeURIComponent(q)); }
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
