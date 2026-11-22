// ============ helpers ============
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const disp = k => k.startsWith("x_") ? k.slice(2) : k.replace(/\d+$/, "");
const tok = k => { const g = G[k] || ["b", ""]; return { k, d: disp(k), t: g[0], m: g[1] }; };
const parts = s => s.split("+").map(tok);
const TN = { p: "tiền tố", r: "gốc", s: "hậu tố", b: "từ có sẵn", x: "chính tả" };
const TNF = { p: "Tiền tố · prefix", r: "Gốc từ · root", s: "Hậu tố · suffix" };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uniq = a => [...new Set(a)];
const rnd = a => a[Math.floor(Math.random() * a.length)];
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase();
const ALL_EX = MODULES.flatMap(m => m.items.flatMap((it, i) => it.ex.map(e => ({ e, m: m.id, i }))));
const ALL_IT = MODULES.flatMap(m => m.items.map((it, i) => ({ it, m: m.id, i })));

// ============ storage ============
const KEY = "gocTu.v1";
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
S.quiz = S.quiz || {}; S.known = S.known || {}; S.visited = S.visited || {};
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const passed = id => (S.quiz[id] || 0) >= 70;

// ============ speech ============
let VOICE = null;
function pickVoice() {
  if (!("speechSynthesis" in window)) return;
  const vs = speechSynthesis.getVoices();
  VOICE = vs.find(v => /en-US/i.test(v.lang) && /Google|Microsoft (Aria|Jenny|Guy)|Samantha/i.test(v.name)) || vs.find(v => /en-US/i.test(v.lang)) || vs.find(v => /^en/i.test(v.lang)) || null;
}
if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(text, btn) {
  if (!("speechSynthesis" in window)) return toast("Trình duyệt này không hỗ trợ phát âm");
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = 0.85; if (VOICE) u.voice = VOICE;
    speechSynthesis.speak(u);
    if (btn) { btn.classList.remove("talk"); void btn.offsetWidth; btn.classList.add("talk"); }
  } catch (e) {}
}
function toast(msg) {
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

// ============ word lab (animation) ============
function piecesHTML(ps, cap) {
  return ps.map((p, i) => (i ? '<span class="plus">+</span>' : "") +
    `<span class="pc t-${p.t}" style="--i:${i}"><span class="pc-txt">${i === 0 && cap ? p.d[0].toUpperCase() + p.d.slice(1) : p.d}</span><span class="pc-mean">${p.m}</span><span class="pc-type">${TN[p.t]}</span></span>`).join("");
}
function labHTML(ex, big, auto = true) {
  const [w, pc, vi, lit] = ex, ps = parts(pc), cap = w[0] !== w[0].toLowerCase();
  const out = lit ? `Nghĩa đen: ${lit}` : ps.filter(p => p.t !== "x").map(p => p.d).join(" + ");
  return `<div class="lab${big ? " big" : ""}" style="--n:${ps.length}" data-word="${w}"${auto ? " data-auto" : ""}>
    <div class="lab-ctrl"><button class="icon-btn" data-act="speak" title="Nghe phát âm">🔊</button><button class="icon-btn" data-act="replay" title="Chạy lại animation">↻</button></div>
    <div class="lab-word">${piecesHTML(ps, cap)}</div>
    <div class="lab-out"><div class="lab-lit">${out}</div><div class="lab-vi">${vi}</div></div></div>`;
}
function playLab(lab, delay = 250) {
  if (!lab) return;
  lab.classList.remove("split"); void lab.offsetWidth;
  setTimeout(() => lab.classList.add("split"), delay);
}

// ============ observers & timers ============
let timers = [];
const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
const every = (fn, ms) => { const t = setInterval(fn, ms); timers.push(t); return t; };
function clearTimers() { timers.forEach(t => { clearTimeout(t); clearInterval(t); }); timers = []; }
const io = "IntersectionObserver" in window ? new IntersectionObserver(ents => {
  ents.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target; io.unobserve(el);
    if (el.classList.contains("reveal")) el.classList.add("in");
    if (el.matches(".lab[data-auto]")) playLab(el, 500);
  });
}, { threshold: .25 }) : null;
function observe() {
  $$(".reveal, .lab[data-auto]").forEach(el => { if (io) io.observe(el); else { el.classList.add("in"); if (el.matches(".lab")) playLab(el); } });
}

// ============ confetti ============
function confetti() {
  const c = document.createElement("canvas"); c.id = "confetti"; document.body.appendChild(c);
  const x = c.getContext("2d"); c.width = innerWidth; c.height = innerHeight;
  const cols = ["#2563eb", "#e2560b", "#15924a", "#7c3aed", "#f4b400"];
  const P = Array.from({ length: 160 }, () => ({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .35, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, s: Math.random() * 7 + 4, r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: rnd(cols) }));
  let f = 0;
  (function tick() {
    x.clearRect(0, 0, c.width, c.height);
    P.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); });
    if (++f < 170) requestAnimationFrame(tick); else c.remove();
  })();
}

// ============ sidebar & nav ============
function renderSide(cur) {
  const done = MODULES.filter(m => passed(m.id)).length;
  $("#side").innerHTML = `<div class="overall">Tiến độ khoá học: <b>${done}/${MODULES.length}</b> bài đã qua quiz<div class="bar"><i style="width:${done / MODULES.length * 100}%"></i></div></div>
  <h4>Bài học</h4>` + MODULES.map(m => `<a href="#/m/${m.id}" class="${cur === m.id ? "on" : ""} ${passed(m.id) ? "done" : ""}">
    <span class="num">${passed(m.id) ? "✓" : m.id}</span><span>${m.short}</span>${S.quiz[m.id] != null ? `<span class="sc">${S.quiz[m.id]}%</span>` : ""}</a>`).join("") +
  `<h4 style="margin-top:20px">Luyện tập</h4>
   <a href="#/flash"><span class="num">🃏</span><span>Flashcard</span></a>
   <a href="#/game"><span class="num">🧩</span><span>Game ghép từ</span></a>
   <a href="#/search"><span class="num">🔍</span><span>Tra cứu gốc từ</span></a>
   <div style="padding:18px 10px 0;font-size:12px" class="muted">Tiến độ được lưu trên trình duyệt này.<br><button class="chip" style="margin-top:8px;font-size:12px" data-act="reset">Xoá tiến độ</button></div>`;
}
function setNav(a) {
  $$(".nav a").forEach(l => l.classList.toggle("on", l.dataset.r === (a || "home") || (a === "q" && l.dataset.r === "m")));
}

// ============ HOME ============
const HERO = [
  ["unbelievable", "un+believ+able", "không thể tin nổi"],
  ["international", "inter+nation+al", "quốc tế", "giữa các quốc gia"],
  ["invisible", "in+vis+ible", "vô hình", "không thể nhìn thấy"],
  ["prediction", "pre+dict+ion", "sự dự đoán", "sự nói trước"],
  ["autobiography", "auto+bio+graph+y", "tự truyện", "tự viết về cuộc đời mình"],
  ["transportation", "trans+port+ation", "sự vận chuyển", "sự mang qua"],
  ["irreversible", "ir+re+vers+ible", "không thể đảo ngược", "không thể xoay trở lại"]
];
function renderHome() {
  const next = MODULES.find(m => !passed(m.id)) || MODULES[0];
  const started = Object.keys(S.quiz).length > 0;
  $("#view").innerHTML = `<div class="view">
  <section class="hero">
    <div>
      <div class="kicker">🧬 Khoá học từ vựng qua gốc từ</div>
      <h1>Hiểu một gốc từ,<br>đoán được cả trăm từ mới.</h1>
      <p class="lead">Học tiền tố, gốc từ Latin – Hy Lạp và hậu tố từ cơ bản đến nâng cao. Mỗi từ được tách ra thành từng mảnh bằng animation để bạn <b>thấy</b> nghĩa của nó được ghép lại như thế nào.</p>
      <div class="row" style="margin-top:18px">
        <a class="btn acc" href="#/m/${next.id}">${started ? "Học tiếp: Bài " + next.id : "Bắt đầu học"} →</a>
        <a class="btn ghost" href="#/game">Chơi game ghép từ</a>
      </div>
      <div class="stats">
        <div><b>${MODULES.length}</b><span>bài học</span></div>
        <div><b>${ALL_IT.length}</b><span>tiền tố · gốc · hậu tố</span></div>
        <div><b>${ALL_EX.length}</b><span>từ ví dụ có tách mảnh</span></div>
      </div>
    </div>
    <div id="heroLab"></div>
  </section>
  <div class="legend"><span><i class="t-p"></i>Tiền tố (prefix) – đứng đầu</span><span><i class="t-r"></i>Gốc từ (root) – nghĩa chính</span><span><i class="t-s"></i>Hậu tố (suffix) – từ loại</span><span><i class="t-b"></i>Từ tiếng Anh có sẵn</span></div>

  <h2>Lộ trình học</h2>
  <div class="grid">${MODULES.map(m => `<a class="card mod reveal ${passed(m.id) ? "done" : ""}" href="#/m/${m.id}">
     <span class="ic">${m.icon}</span><span class="badge" style="align-self:flex-start">Bài ${m.id} · ${LEVELS[m.lv]}</span>
     <span class="t">${m.title}</span>
     <span class="meta">${m.items.length ? m.items.length + " mục · " + m.items.reduce((a, b) => a + b.ex.length, 0) + " từ" : "Kiến thức nền"}${S.quiz[m.id] != null ? " · quiz " + S.quiz[m.id] + "%" : ""}</span>
     <div class="bar"><i style="width:${S.quiz[m.id] || 0}%"></i></div></a>`).join("")}</div>

  <h2>Cách học hiệu quả với khoá này</h2>
  <div class="steps">
    <div class="card reveal"><h3>Học từng bài</h3><span class="muted">Bấm vào từng từ ví dụ để xem animation tách mảnh, bấm 🔊 để nghe phát âm.</span></div>
    <div class="card reveal"><h3>Làm quiz</h3><span class="muted">Đạt từ 70% để mở dấu ✓. Quiz có câu “đoán nghĩa từ mới” chưa xuất hiện trong bài.</span></div>
    <div class="card reveal"><h3>Ôn bằng flashcard</h3><span class="muted">Đánh dấu thẻ đã thuộc, lọc ra thẻ chưa thuộc để ôn lại.</span></div>
    <div class="card reveal"><h3>Chơi game ghép từ</h3><span class="muted">Nhìn nghĩa tiếng Việt, ghép các mảnh để tạo thành từ tiếng Anh.</span></div>
    <div class="card reveal"><h3>Áp dụng thật</h3><span class="muted">Khi gặp từ mới trong Oxford 3000/5000, thử tách gốc và đoán nghĩa trước rồi mới tra. Viết một đoạn văn ngắn dùng 3 từ cùng gốc.</span></div>
  </div></div>`;
  let k = 0;
  const box = $("#heroLab");
  const show = () => { box.innerHTML = labHTML(HERO[k % HERO.length], true, false); playLab($(".lab", box), 500); };
  show();
  every(() => { const l = $(".lab", box); if (l) l.classList.remove("split"); later(() => { k++; show(); }, 650); }, 5200);
}

// ============ LESSON ============
function cardHTML(it, i, mid) {
  return `<article class="card item reveal t-${it.t}" data-m="${mid}" data-i="${i}" id="it-${mid}-${i}">
    <header><span class="form">${it.f}</span><span class="typ">${TNF[it.t]}</span></header>
    <div class="row" style="gap:8px"><span class="mean">${it.m}</span><span class="origin">· ${it.o}</span></div>
    ${it.n ? `<p class="note">${it.n}</p>` : ""}
    <div class="lab-slot">${labHTML(it.ex[0])}</div>
    <div class="chips">${it.ex.map((e, j) => `<button class="chip${j ? "" : " on"}" data-act="ex" data-j="${j}">${e[0]}</button>`).join("")}</div>
    ${typeof NB !== "undefined" && NB[mid + "-" + i] ? `<div class="nb">📒 <b>Trong sổ từ vựng của bạn</b> (${NB[mid + "-" + i].length}): ${NB[mid + "-" + i].slice(0, 14).map(w => `<a href="tu_vung/so_tu_vung.html#/w/${encodeURIComponent(w.toLowerCase())}">${w}</a>`).join(", ")}${NB[mid + "-" + i].length > 14 ? " …" : ""}</div>` : ""}
  </article>`;
}
function footHTML(m) {
  const nx = MODULES[m.id + 1];
  return `<div class="lesson-foot reveal"><div><b style="font-size:18px">Kiểm tra lại bài ${m.id}</b><div style="opacity:.75;font-size:14px">${m.items.length ? "Quiz gồm câu hỏi về nghĩa gốc từ, nghĩa từ ví dụ và đoán nghĩa từ mới." : "Quiz nhanh về cấu trúc từ và các cạm bẫy."} Đạt ≥ 70% để hoàn thành.</div></div>
    <div class="row"><a class="btn acc" href="#/q/${m.id}">Làm quiz →</a>${nx ? `<a class="btn" href="#/m/${nx.id}">Bài ${nx.id}: ${nx.short}</a>` : ""}</div></div>`;
}
function renderLesson(id, focus) {
  const m = MODULES[id]; if (!m) return renderHome();
  S.visited[id] = 1; save();
  const head = `<div class="lesson-head"><div class="kicker">${m.icon} Bài ${m.id} · ${LEVELS[m.lv]}</div><h1>${m.title}</h1><p class="lead">${m.intro}</p>
    <div class="legend"><span><i class="t-p"></i>Tiền tố</span><span><i class="t-r"></i>Gốc từ</span><span><i class="t-s"></i>Hậu tố</span><span><i class="t-b"></i>Từ có sẵn</span></div>
    ${m.items.length ? `<p class="muted" style="font-size:14px;margin:0">👆 Bấm vào các từ ví dụ để xem tách từ · 🔊 nghe phát âm · ↻ chạy lại animation</p>` : ""}</div>`;
  $("#view").innerHTML = `<div class="view">${head}${id === 0 ? introHTML() : `<div class="items">${m.items.map((it, i) => cardHTML(it, i, id)).join("")}</div>`}${footHTML(m)}</div>`;
  if (id === 0) initIntro();
  if (focus != null) later(() => { const el = $("#it-" + id + "-" + focus); if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.classList.add("in"); el.animate([{ boxShadow: "0 0 0 0 rgba(226,86,11,.7)" }, { boxShadow: "0 0 0 14px rgba(226,86,11,0)" }], { duration: 1200, iterations: 2 }); } }, 200);
}

// ---------- intro (module 0) ----------
function introHTML() {
  return `
  <div class="card intro-sec reveal"><h2 style="margin-top:0">1. Mỗi từ là một bộ LEGO</h2>
    <p>Một từ tiếng Anh dài thường gồm 3 loại mảnh ghép. Xem từ <b>unbelievable</b> được tách ra:</p>
    ${labHTML(["unbelievable", "un+believ+able", "không thể tin nổi"], true)}
    <div class="anat">
      <div class="t-p"><b>Tiền tố · prefix</b>Đứng <u>đầu</u> từ, thay đổi nghĩa: phủ định, thời gian, vị trí, số lượng… (un-, re-, pre-, inter-)</div>
      <div class="t-r"><b>Gốc từ · root</b>Mang <u>nghĩa chính</u>, thường đến từ Latin hoặc Hy Lạp (dict = nói, vis = thấy, port = mang)</div>
      <div class="t-s"><b>Hậu tố · suffix</b>Đứng <u>cuối</u>, thường cho biết <u>từ loại</u>: -tion (danh từ), -able (tính từ), -ize (động từ)</div>
    </div>
    <p class="muted" style="font-size:14px;margin-bottom:0">Mảnh màu tím là <b>từ tiếng Anh có sẵn</b> (believe, happy…) được gắn thêm tiền tố/hậu tố.</p></div>

  <div class="card intro-sec reveal"><h2 style="margin-top:0">2. Vì sao nên học gốc từ?</h2>
    <ul style="margin:0;padding-left:20px">
      <li>Ước tính hơn một nửa từ vựng tiếng Anh có nguồn gốc Latin hoặc Hy Lạp, và tỷ lệ này còn cao hơn ở từ học thuật, khoa học.</li>
      <li>Một gốc như <b>spect</b> (nhìn) mở ra cả họ từ: inspect, respect, prospect, spectator, perspective…</li>
      <li>Gặp từ lạ trong bài đọc, bạn có thể <b>đoán nghĩa</b> thay vì bỏ qua – kỹ năng cực kỳ quan trọng trong IELTS/TOEIC.</li>
      <li>Biết hậu tố giúp làm đúng dạng bài <b>word form</b> (điền dạng đúng của từ).</li>
    </ul></div>

  <div class="card intro-sec reveal"><h2 style="margin-top:0">3. Ba bước đoán nghĩa một từ mới</h2>
    <p>Thử với từ <b>irreversible</b> – bấm lần lượt từng bước:</p>
    <div class="steps3" id="stepBtns">
      <button class="btn sm ghost" data-act="step" data-s="1">Bước 1: Tìm hậu tố</button>
      <button class="btn sm ghost" data-act="step" data-s="2">Bước 2: Tìm tiền tố</button>
      <button class="btn sm ghost" data-act="step" data-s="3">Bước 3: Tìm gốc từ</button>
      <button class="btn sm ghost" data-act="step" data-s="4">Ghép nghĩa</button>
    </div>
    <div class="lab big" id="stepLab" style="--n:4"><div class="lab-ctrl"><button class="icon-btn" data-act="speak" title="Nghe">🔊</button></div>
      <div class="lab-word" data-word="irreversible">${parts("ir+re+vers+ible").map((p, i) => (i ? '<span class="plus" style="width:1.1em;opacity:1">+</span>' : "") + `<span class="pc t-${p.t} st" data-st="${["2", "2", "3", "1"][i]}" style="--i:0"><span class="pc-txt">${p.d}</span><span class="pc-mean">${p.m}</span><span class="pc-type">${TN[p.t]}</span></span>`).join("")}</div>
      <div class="lab-out"><div id="stepTxt" style="font-size:16px">Một từ dài trông đáng sợ… nhưng hãy tách từ cuối lên đầu.</div></div></div></div>

  <div class="card intro-sec reveal"><h2 style="margin-top:0">4. Tiền tố đổi “trang phục”</h2>
    <p>Để dễ phát âm, chữ cuối của tiền tố thường biến đổi theo chữ cái đứng sau (assimilation). Nhận ra biến thể giúp bạn không bỏ sót.</p>
    <table class="table"><tr><th>Gốc</th><th>Biến thể</th><th>Ví dụ</th></tr>
      <tr><td><b>in-</b> (không)</td><td>im- · il- · ir-</td><td>impossible, illegal, irregular</td></tr>
      <tr><td><b>con-</b> (cùng)</td><td>com- · col- · cor- · co-</td><td>combine, collaborate, correspond, coexist</td></tr>
      <tr><td><b>ad-</b> (hướng đến)</td><td>ac- · af- · at- · ap-</td><td>accept, affect, attract, approach</td></tr>
      <tr><td><b>ex-</b> (ra ngoài)</td><td>e- · ef-</td><td>emigrate, effort, effect</td></tr>
      <tr><td><b>sub-</b> (dưới)</td><td>sus- · sup- · suf-</td><td>suspend, support, suffer</td></tr>
      <tr><td><b>ob-</b> (chống lại)</td><td>op- · oc-</td><td>oppose, occur</td></tr>
      <tr><td><b>syn-</b> (cùng nhau)</td><td>sym-</td><td>sympathy, symphony</td></tr></table></div>

  <div class="intro-sec reveal" style="padding:0"><h2>5. Cạm bẫy cần tránh</h2>
    <div class="trap">
      <div class="card"><b>inflammable</b><div class="muted">= <b>dễ cháy</b> (giống flammable). in- ở đây là “vào trong”, không phải “không”.</div></div>
      <div class="card"><b>invaluable</b><div class="muted">= <b>vô giá</b>, cực kỳ quý. “Vô giá trị” là worthless.</div></div>
      <div class="card"><b>uncle, under</b><div class="muted">Không phải chữ “un” nào cũng là tiền tố phủ định. Phần còn lại phải là một từ/gốc có nghĩa.</div></div>
      <div class="card"><b>friendly, lovely</b><div class="muted">Kết thúc bằng -ly nhưng là <b>tính từ</b>, không phải trạng từ.</div></div>
      <div class="card"><b>Nghĩa đen ≠ nghĩa thật</b><div class="muted">bankrupt = “băng ghế gãy” → phá sản. Nghĩa đen chỉ là <b>gợi ý</b>; luôn kiểm tra với ngữ cảnh.</div></div>
    </div></div>`;
}
function initIntro() {
  const T = {
    1: "<b>Bước 1 · Hậu tố:</b> -ible = “có thể” → đây là một <b>tính từ</b>.",
    2: "<b>Bước 2 · Tiền tố:</b> ir- (biến thể của in-) = “không”; re- = “lại, trở lại”.",
    3: "<b>Bước 3 · Gốc từ:</b> vers (Latin vertere) = “xoay, chuyển”.",
    4: "<b>Ghép lại:</b> không + lại + xoay + có thể → “không thể xoay trở lại” → <b style='color:var(--acc)'>không thể đảo ngược</b>.<br><span class='muted'>irreversible damage = tổn hại không thể phục hồi</span>"
  };
  window.__step = s => {
    const lab = $("#stepLab");
    $$(".st", lab).forEach(p => {
      const on = +p.dataset.st <= s;
      $(".pc-txt", p).style.cssText = on ? "padding:0 .22em;background:var(--cb);color:var(--c);transform:translateY(-3px)" : "";
      $$(".pc-mean,.pc-type", p).forEach(x => { x.style.opacity = on ? 1 : 0; x.style.transform = on ? "none" : ""; });
    });
    $("#stepTxt").innerHTML = T[s];
    $$("#stepBtns .btn").forEach(b => b.classList.toggle("ghost", +b.dataset.s !== s));
    if (s === 4) speak("irreversible");
  };
}

// ============ QUIZ ============
let Q = null;
const keysOf = m => m.split(/[;,/]/).map(x => x.trim().split(/\s+/)[0].toLowerCase());
function buildQuiz(id) {
  const m = MODULES[id]; let qs = [];
  if (m.items.length) {
    shuffle(m.items.slice()).slice(0, 4).forEach(it => {
      const ks = keysOf(it.m);
      const pool = shuffle(ALL_IT.filter(x => x.it !== it && x.it.t === it.t && !keysOf(x.it.m).some(k => ks.includes(k))).map(x => x.it.m));
      qs.push({ q: `<b>${it.f}</b> (${TNF[it.t].split(" ·")[0].toLowerCase()}) nghĩa là gì?`, o: [it.m, ...uniq(pool).slice(0, 3)], a: 0,
        e: `${it.f} = ${it.m}. Ví dụ: ${it.ex.slice(0, 3).map(e => `${e[0]} (${e[2]})`).join(", ")}.`, say: it.ex[0][0] });
    });
    const exs = m.items.flatMap(it => it.ex);
    shuffle(exs.slice()).slice(0, 3).forEach(ex => {
      const ps = parts(ex[1]);
      const pool = shuffle(exs.filter(x => x !== ex && x[2] !== ex[2]).map(x => x[2]));
      qs.push({ q: `Từ <b>${ex[0]}</b> = ${ps.filter(p => p.t !== "x").map(p => p.d).join(" + ")} nghĩa là gì?`, o: [ex[2], ...uniq(pool).slice(0, 3)], a: 0,
        e: `${ps.filter(p => p.t !== "x").map(p => `${p.d} (${p.m})`).join(" + ")}${ex[3] ? " → " + ex[3] : ""} → <b>${ex[2]}</b>`, say: ex[0] });
    });
  }
  qs = shuffle(qs.concat(m.challenge.map(c => ({ ...c, say: (c.q.match(/<b>([a-zA-Z-]+)<\/b>/) || [])[1] }))));
  return qs.map(q => { const order = shuffle(q.o.map((o, i) => i)); return { ...q, o: order.map(i => q.o[i]), a: order.indexOf(q.a) }; });
}
function renderQuiz(id) {
  const m = MODULES[id]; if (!m) return renderHome();
  Q = { id, qs: buildQuiz(id), i: 0, score: 0, done: false };
  $("#view").innerHTML = `<div class="view quiz"><div class="kicker">${m.icon} Quiz · Bài ${m.id}</div><h1 style="font-size:32px">${m.title}</h1><div class="qbar"><i id="qb"></i></div><div id="qbox"></div></div>`;
  showQ();
}
function showQ() {
  const q = Q.qs[Q.i];
  $("#qb").style.width = (Q.i / Q.qs.length * 100) + "%";
  $("#qbox").innerHTML = `<div class="card qcard"><div class="muted" style="font-size:14px;font-weight:600;margin-bottom:6px">Câu ${Q.i + 1}/${Q.qs.length}</div>
    <div class="qtext">${q.q}${q.say ? ` <button class="icon-btn" style="display:inline-grid;vertical-align:middle" data-act="say" data-w="${q.say}">🔊</button>` : ""}</div>
    <div class="opts">${q.o.map((o, i) => `<button class="opt" data-act="ans" data-k="${i}"><span class="k">${"ABCD"[i]}</span><span>${o}</span></button>`).join("")}</div>
    <div id="qex"></div></div>`;
  Q.answered = false;
}
function answer(k) {
  if (Q.answered) return; Q.answered = true;
  const q = Q.qs[Q.i], ok = k === q.a; if (ok) Q.score++;
  $$(".opt").forEach((b, i) => { b.disabled = true; if (i === q.a) b.classList.add("right"); if (i === k && !ok) b.classList.add("wrong"); });
  $("#qex").innerHTML = `<div class="explain"><b class="${ok ? "ok" : "no"}">${ok ? "✓ Chính xác!" : "✗ Chưa đúng."}</b> ${q.e}</div>
    <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn" data-act="nextq">${Q.i + 1 < Q.qs.length ? "Câu tiếp" : "Xem kết quả"} → <kbd style="color:var(--ink)">Enter</kbd></button></div>`;
}
function nextQ() {
  if (!Q.answered) return;
  Q.i++; if (Q.i < Q.qs.length) return showQ();
  const pct = Math.round(Q.score / Q.qs.length * 100), m = MODULES[Q.id];
  S.quiz[Q.id] = Math.max(S.quiz[Q.id] || 0, pct); save(); renderSide(Q.id);
  $("#qb").style.width = "100%";
  const C = 2 * Math.PI * 72, nx = MODULES[Q.id + 1];
  $("#qbox").innerHTML = `<div class="card result qcard"><div class="ring"><svg width="170" height="170"><circle class="bg" cx="85" cy="85" r="72"/><circle class="fg" id="rfg" cx="85" cy="85" r="72" stroke-dasharray="${C}" stroke-dashoffset="${C}"/></svg><b>${pct}%</b></div>
    <h2 style="margin:.3em 0">${pct >= 90 ? "Xuất sắc! 🏆" : pct >= 70 ? "Hoàn thành bài! 🎉" : "Cố thêm chút nữa nhé 💪"}</h2>
    <p class="muted">Đúng ${Q.score}/${Q.qs.length} câu · Điểm cao nhất: ${S.quiz[Q.id]}% ${pct < 70 ? "· Cần ≥ 70% để hoàn thành. Câu hỏi sẽ được trộn lại khi làm lại." : ""}</p>
    <div class="row" style="justify-content:center;margin-top:16px"><button class="btn ghost" data-act="retry">↻ Làm lại</button><a class="btn ghost" href="#/m/${m.id}">Xem lại bài</a>${nx ? `<a class="btn acc" href="#/m/${nx.id}">Bài ${nx.id} →</a>` : `<a class="btn acc" href="#/game">Chơi game ghép từ →</a>`}</div></div>`;
  requestAnimationFrame(() => setTimeout(() => { const r = $("#rfg"); if (r) r.style.strokeDashoffset = C * (1 - pct / 100); }, 60));
  if (pct >= 70) setTimeout(confetti, 500);
}

// ============ FLASHCARDS ============
const F = { mode: "goc", mod: "all", onlyNew: false, deck: [], i: 0 };
function buildDeck() {
  const ms = F.mod === "all" ? MODULES : [MODULES[+F.mod]];
  let d = F.mode === "goc" ? ms.flatMap(m => m.items.map((it, i) => ({ k: `g${m.id}.${i}`, it, m: m.id })))
                           : ms.flatMap(m => m.items.flatMap(it => it.ex.map(e => ({ k: "w" + e[0], e, m: m.id }))));
  if (F.onlyNew) d = d.filter(c => !S.known[c.k]);
  F.deck = d; F.i = 0;
}
function renderFlash() {
  $("#view").innerHTML = `<div class="view"><div class="kicker">🃏 Luyện tập</div><h1>Flashcard</h1>
    <p class="lead" style="font-size:16px">Bấm vào thẻ (hoặc <kbd>Space</kbd>) để lật · <kbd>←</kbd> <kbd>→</kbd> chuyển thẻ · <kbd>K</kbd> đánh dấu đã thuộc.</p>
    <div class="fc-tools">
      <select id="fcMode"><option value="goc">Thẻ gốc từ / tiền tố / hậu tố</option><option value="tu">Thẻ từ ví dụ</option></select>
      <select id="fcMod"><option value="all">Tất cả bài</option>${MODULES.filter(m => m.items.length).map(m => `<option value="${m.id}">Bài ${m.id}: ${m.short}</option>`).join("")}</select>
      <label class="row" style="gap:6px;font-size:14px"><input type="checkbox" id="fcNew"> Chỉ thẻ chưa thuộc</label>
      <button class="btn sm ghost" data-act="fshuf">🔀 Trộn thẻ</button>
    </div>
    <div class="fc-stage" id="fcStage"></div></div>`;
  $("#fcMode").value = F.mode; $("#fcMod").value = F.mod; $("#fcNew").checked = F.onlyNew;
  $("#fcMode").onchange = e => { F.mode = e.target.value; buildDeck(); drawCard(); };
  $("#fcMod").onchange = e => { F.mod = e.target.value; buildDeck(); drawCard(); };
  $("#fcNew").onchange = e => { F.onlyNew = e.target.checked; buildDeck(); drawCard(); };
  buildDeck(); drawCard();
}
function exLine(e) { return `<span><b>${e[0]}</b> = ${parts(e[1]).filter(p => p.t !== "x").map(p => p.d).join(" + ")} → ${e[2]}</span>`; }
function drawCard(anim) {
  const st = $("#fcStage"); if (!st) return;
  const knownN = F.deck.filter(c => S.known[c.k]).length;
  if (!F.deck.length) { st.innerHTML = `<div class="card" style="padding:40px;text-align:center"><h3>🎉 Không còn thẻ nào!</h3><p class="muted">Bạn đã thuộc hết thẻ trong bộ lọc này. Bỏ chọn “Chỉ thẻ chưa thuộc” để ôn lại toàn bộ.</p></div>`; return; }
  const c = F.deck[F.i]; let front, back, say;
  if (F.mode === "goc") {
    const it = c.it; say = it.ex[0][0];
    front = `<div class="typ t-${it.t}">${TNF[it.t]}</div><div class="fc-big t-${it.t}" style="color:var(--c)">${it.f}</div><div class="muted" style="margin-top:8px">Bài ${c.m} · Nghĩa là gì?</div>`;
    back = `<div class="typ t-${it.t}">${it.f}</div><div class="fc-big" style="font-size:clamp(28px,5vw,40px)">${it.m}</div><div class="muted">${it.o}</div><div class="fc-ex">${it.ex.slice(0, 3).map(exLine).join("")}</div>`;
  } else {
    const e = c.e, ps = parts(e[1]); say = e[0];
    front = `<div class="typ">Từ vựng · Bài ${c.m}</div><div class="fc-big">${e[0]}</div><div class="muted" style="margin-top:8px">Tách thành mảnh nào? Nghĩa là gì?</div>`;
    back = `<div class="pieces">${ps.map(p => `<span class="pz t-${p.t}">${p.d}<small>${p.m}</small></span>`).join("")}</div>${e[3] ? `<div class="muted">Nghĩa đen: ${e[3]}</div>` : ""}<div class="fc-big" style="font-size:clamp(26px,4.6vw,36px);margin-top:8px">${e[2]}</div>`;
  }
  st.innerHTML = `<div class="fc${anim ? " slide" : ""}" id="fc" data-act="flip">
      <div class="fc-face">${S.known[c.k] ? '<span class="fc-known">✓ Đã thuộc</span>' : ""}<button class="icon-btn" data-act="say" data-w="${say}">🔊</button>${front}<span class="fc-hint">Bấm để lật thẻ</span></div>
      <div class="fc-face fc-back"><button class="icon-btn" data-act="say" data-w="${say}">🔊</button>${back}</div></div>
    <div class="fc-nav"><button class="btn ghost" data-act="fprev">← Trước</button><button class="btn ghost" data-act="funk">↻ Chưa thuộc</button><button class="btn" style="background:var(--ok)" data-act="fknow">✓ Đã thuộc</button><button class="btn ghost" data-act="fnext">Sau →</button></div>
    <p class="muted" style="text-align:center;font-size:14px;margin-top:12px">Thẻ ${F.i + 1}/${F.deck.length} · Đã thuộc ${knownN}/${F.deck.length}</p>
    <div class="bar" style="max-width:300px;margin:0 auto"><i style="width:${knownN / F.deck.length * 100}%"></i></div>`;
}
function fMove(d) { if (!F.deck.length) return; F.i = (F.i + d + F.deck.length) % F.deck.length; drawCard(true); }
function fMark(v) {
  const c = F.deck[F.i]; if (!c) return;
  if (v) S.known[c.k] = 1; else delete S.known[c.k]; save();
  if (F.onlyNew && v) { F.deck.splice(F.i, 1); if (F.i >= F.deck.length) F.i = 0; drawCard(true); }
  else fMove(1);
}

// ============ GAME ============
const GM = { mod: "all", showMean: true, total: 10 };
const TILE_POOL = { p: [], r: [], s: [], b: [] };
Object.keys(G).forEach(k => { const t = G[k][0]; if (TILE_POOL[t] && !/\d$/.test(k)) TILE_POOL[t].push(k); });
function gameStart() {
  const ms = GM.mod === "all" ? MODULES : [MODULES[+GM.mod]];
  GM.pool = shuffle(ms.flatMap(m => m.items.flatMap(it => it.ex)).filter(e => e[1].split("+").length >= 2));
  Object.assign(GM, { round: 0, score: 0, streak: 0, best: 0, over: false });
  nextPuzzle();
}
function nextPuzzle() {
  if (GM.round >= GM.total) return gameOver();
  const ex = GM.pool[GM.round % GM.pool.length];
  const ans = parts(ex[1]), ansD = ans.map(p => p.d);
  const ds = [];
  const need = Math.max(3, Math.min(5, ans.length + 1));
  let guard = 0;
  while (ds.length < need && guard++ < 200) {
    const t = rnd(ans.filter(p => p.t !== "x")).t;
    const k = rnd(TILE_POOL[t] || TILE_POOL.r);
    if (!ansD.includes(disp(k)) && !ds.some(x => disp(x) === disp(k))) ds.push(k);
  }
  GM.cur = { ex, ans, bank: shuffle(ans.map(p => p.k).concat(ds)).map(tok), picked: [], tries: 0, solved: false, hint: false };
  GM.round++; drawGame();
}
function renderGame() {
  $("#view").innerHTML = `<div class="view game"><div class="kicker">🧩 Luyện tập</div><h1>Game ghép từ</h1>
    <p class="lead" style="font-size:16px">Đọc nghĩa tiếng Việt, rồi bấm (hoặc kéo thả) các mảnh theo đúng thứ tự để tạo thành từ tiếng Anh. Mỗi lượt ${GM.total} từ.</p>
    <div class="fc-tools"><select id="gMod"><option value="all">Tất cả bài</option>${MODULES.filter(m => m.items.length).map(m => `<option value="${m.id}">Bài ${m.id}: ${m.short}</option>`).join("")}</select>
      <label class="row" style="gap:6px;font-size:14px"><input type="checkbox" id="gMean" checked> Hiện nghĩa từng mảnh</label>
      <button class="btn sm ghost" data-act="gnew">↻ Lượt mới</button><span class="muted" style="font-size:14px">Kỷ lục: <b id="gBest">${S.gameBest || 0}</b> điểm</span></div>
    <div id="gbox"></div></div>`;
  $("#gMod").value = GM.mod; $("#gMean").checked = GM.showMean;
  $("#gMod").onchange = e => { GM.mod = e.target.value; gameStart(); };
  $("#gMean").onchange = e => { GM.showMean = e.target.checked; $("#gbox").classList.toggle("hide-mean", !GM.showMean); };
  gameStart();
}
function tileHTML(p, idx, used, inSlot) {
  return `<button class="tile t-${p.t}${used ? " used" : ""}" draggable="${!inSlot}" data-act="${inSlot ? "untile" : "tile"}" data-idx="${idx}">${p.d}<small>${p.m}</small></button>`;
}
function drawGame() {
  const c = GM.cur, box = $("#gbox"); if (!box) return;
  box.classList.toggle("hide-mean", !GM.showMean);
  box.innerHTML = `<div class="g-head"><span class="muted" style="font-weight:700">Từ ${GM.round}/${GM.total}</span><div class="g-score"><span>⭐ ${GM.score}</span><span>🔥 ${GM.streak}</span></div></div>
    <div class="bar"><i style="width:${(GM.round - 1) / GM.total * 100}%"></i></div>
    <div class="card g-target"><div class="lbl">Ghép thành từ có nghĩa</div><div class="vi">${c.ex[2]}</div>
      <div class="muted" style="font-size:14px">${c.ans.length} mảnh${c.hint ? ` · Mảnh đầu: <b style="color:var(--acc)">${c.ans[0].d}</b>${c.ex[3] ? " · Nghĩa đen: " + c.ex[3] : ""}` : ""}</div></div>
    <div class="g-slot${c.merged ? " win" : ""}" id="gslot">${c.picked.length ? c.picked.map(i => tileHTML(c.bank[i], i, false, true)).join("") : '<span class="ph">Bấm hoặc kéo các mảnh vào đây</span>'}</div>
    <div class="g-msg" id="gmsg"></div>
    ${c.solved ? "" : `<div class="bank">${c.bank.map((p, i) => tileHTML(p, i, c.picked.includes(i), false)).join("")}</div>`}
    <div class="row" style="justify-content:center">${c.solved ? `<button class="icon-btn" data-act="say" data-w="${c.ex[0]}">🔊</button><button class="btn acc" data-act="gnext">${GM.round < GM.total ? "Từ tiếp →" : "Xem kết quả →"}</button>`
      : `<button class="btn sm ghost" data-act="ghint" ${c.hint ? "disabled" : ""}>💡 Gợi ý (−3)</button><button class="btn sm ghost" data-act="gclear">Xoá</button><button class="btn sm ghost" data-act="gskip">Bỏ qua</button>`}</div>`;
  const slot = $("#gslot");
  slot.ondragover = e => { e.preventDefault(); slot.classList.add("over"); };
  slot.ondragleave = () => slot.classList.remove("over");
  slot.ondrop = e => { e.preventDefault(); slot.classList.remove("over"); const i = +e.dataTransfer.getData("text/plain"); if (!isNaN(i)) pick(i); };
  $$(".bank .tile", box).forEach(t => t.ondragstart = e => e.dataTransfer.setData("text/plain", t.dataset.idx));
}
function pick(i) {
  const c = GM.cur; if (c.solved || c.picked.includes(i)) return;
  c.picked.push(i); drawGame();
  if (c.picked.length === c.ans.length) checkGame();
}
function checkGame() {
  const c = GM.cur, got = c.picked.map(i => c.bank[i].d).join("").toLowerCase();
  if (got === c.ex[0].toLowerCase()) {
    c.solved = true; const pts = Math.max(2, (c.tries ? 5 : 10) - (c.hint ? 3 : 0));
    GM.score += pts; GM.streak++; drawGame(); speak(c.ex[0]); setTimeout(() => { c.merged = true; $("#gslot")?.classList.add("win"); }, 120);
    $("#gmsg").className = "g-msg ok"; $("#gmsg").innerHTML = `✓ <b>${c.ex[0]}</b> · +${pts} điểm${GM.streak >= 3 ? ` · Chuỗi ${GM.streak} 🔥` : ""}`;
    if (GM.streak > 0 && GM.streak % 5 === 0) confetti();
  } else {
    c.tries++; GM.streak = 0;
    const slot = $("#gslot"); slot.classList.add("lose");
    $("#gmsg").className = "g-msg no";
    if (c.tries >= 2) {
      $("#gmsg").innerHTML = `Đáp án: <b>${c.ans.map(p => p.d).join(" + ")}</b> = ${c.ex[0]}`;
      setTimeout(() => { const used = []; c.picked = c.ans.map(p => { const j = c.bank.findIndex((b, j2) => b.d === p.d && !used.includes(j2)); used.push(j); return j; }); c.solved = true; drawGame(); setTimeout(() => { c.merged = true; $("#gslot")?.classList.add("win"); }, 120); speak(c.ex[0]); $("#gmsg").className = "g-msg no"; $("#gmsg").innerHTML = `Đáp án đúng là <b>${c.ex[0]}</b> – không sao, ôn lại nhé!`; }, 900);
    } else {
      $("#gmsg").textContent = "Chưa đúng, thử lại nhé!";
      setTimeout(() => { c.picked = []; drawGame(); $("#gmsg").className = "g-msg no"; $("#gmsg").textContent = "Chưa đúng, thử lại nhé! (còn 1 lần)"; }, 700);
    }
  }
}
function gameOver() {
  GM.over = true;
  const nb = GM.score > (S.gameBest || 0); if (nb) { S.gameBest = GM.score; save(); }
  $("#gbox").innerHTML = `<div class="card result"><div style="font-size:60px">${GM.score >= 80 ? "🏆" : GM.score >= 50 ? "🎉" : "💪"}</div><h2 style="margin:.2em 0">${GM.score} điểm</h2>
    <p class="muted">${nb ? "Kỷ lục mới! " : ""}Tối đa ${GM.total * 10} điểm · Kỷ lục: ${S.gameBest || 0}</p>
    <button class="btn acc" data-act="gnew">Chơi lượt mới →</button></div>`;
  $("#gBest").textContent = S.gameBest || 0;
  if (nb && GM.score > 0) confetti();
}

// ============ SEARCH ============
function renderSearch() {
  $("#view").innerHTML = `<div class="view"><div class="kicker">🔍 Tra cứu</div><h1>Tra cứu gốc từ</h1>
    <p class="lead" style="font-size:16px">Gõ một gốc từ (spect), một từ tiếng Anh (transport) hoặc nghĩa tiếng Việt (nhìn, mang, không…).</p>
    <input type="search" class="search-box" id="sq" placeholder="Ví dụ: vis, port, nhìn, cùng nhau…" autofocus>
    <div class="res" id="sres"></div></div>`;
  const run = () => {
    const q = norm($("#sq").value.trim()); const out = $("#sres");
    if (q.length < 2) { out.innerHTML = `<p class="muted">Nhập ít nhất 2 ký tự.</p>`; return; }
    const items = ALL_IT.filter(x => norm(x.it.f).includes(q) || norm(x.it.m).includes(q)).slice(0, 30);
    const words = ALL_EX.filter(x => norm(x.e[0]).includes(q) || norm(x.e[2]).includes(q)).slice(0, 40);
    out.innerHTML = (items.length ? `<h3>Gốc từ · tiền tố · hậu tố (${items.length})</h3>` + items.map(x => `<a class="card res-item t-${x.it.t}" href="#/m/${x.m}/${x.i}" style="text-decoration:none">
        <span class="form">${x.it.f}</span><div style="flex:1;min-width:200px"><b>${x.it.m}</b> <span class="muted">· ${x.it.o} · Bài ${x.m}</span><div class="res-ex">${x.it.ex.map(e => e[0]).join(" · ")}</div></div></a>`).join("") : "") +
      (words.length ? `<h3 style="margin-top:18px">Từ vựng (${words.length})</h3>` + words.map(x => `<a class="card res-item" href="#/m/${x.m}/${x.i}" style="text-decoration:none;align-items:center">
        <b style="font-size:18px;min-width:150px">${x.e[0]}</b><span class="pieces" style="margin:0">${parts(x.e[1]).map(p => `<span class="pz t-${p.t}" style="font-size:15px">${p.d}</span>`).join("")}</span><span>${x.e[2]}</span><span class="muted" style="margin-left:auto;font-size:13px">Bài ${x.m}</span></a>`).join("") : "") ||
      `<p class="muted">Không tìm thấy “${$("#sq").value}”. Thử từ khoá khác nhé.</p>`;
  };
  $("#sq").oninput = run; run();
}

// ============ events ============
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return;
  const a = b.dataset.act;
  if (a === "speak") { const w = b.closest(".lab")?.dataset.word || b.closest(".lab")?.querySelector("[data-word]")?.dataset.word; if (w) speak(w, b); }
  else if (a === "say") { e.stopPropagation(); speak(b.dataset.w, b); }
  else if (a === "replay") playLab(b.closest(".lab"), 150);
  else if (a === "ex") {
    const card = b.closest(".item"), it = MODULES[+card.dataset.m].items[+card.dataset.i], ex = it.ex[+b.dataset.j];
    $(".lab-slot", card).innerHTML = labHTML(ex, false, false);
    $$(".chip", card).forEach(c => c.classList.toggle("on", c === b));
    playLab($(".lab", card), 60);
  }
  else if (a === "step") window.__step && window.__step(+b.dataset.s);
  else if (a === "ans") answer(+b.dataset.k);
  else if (a === "nextq") nextQ();
  else if (a === "retry") renderQuiz(Q.id);
  else if (a === "flip") { if (!e.target.closest(".icon-btn")) b.classList.toggle("flip"); }
  else if (a === "fprev") fMove(-1);
  else if (a === "fnext") fMove(1);
  else if (a === "fknow") fMark(true);
  else if (a === "funk") fMark(false);
  else if (a === "fshuf") { shuffle(F.deck); F.i = 0; drawCard(true); toast("Đã trộn thẻ"); }
  else if (a === "tile") pick(+b.dataset.idx);
  else if (a === "untile") { const c = GM.cur; if (c.solved) return; c.picked = c.picked.filter(i => i !== +b.dataset.idx); drawGame(); }
  else if (a === "gclear") { GM.cur.picked = []; drawGame(); }
  else if (a === "ghint") { GM.cur.hint = true; drawGame(); }
  else if (a === "gskip") { GM.streak = 0; nextPuzzle(); }
  else if (a === "gnext") nextPuzzle();
  else if (a === "gnew") gameStart();
  else if (a === "reset") { if (confirm("Xoá toàn bộ tiến độ (điểm quiz, thẻ đã thuộc, kỷ lục game)?")) { S = { quiz: {}, known: {}, visited: {} }; save(); route(); toast("Đã xoá tiến độ"); } }
  else if (a === "menu") $("#side").classList.toggle("open");
});
document.addEventListener("keydown", e => {
  if (e.target.matches("input,select,textarea")) return;
  const r = location.hash.split("/")[1];
  if (r === "q" && Q) {
    if (/^[1-4]$/.test(e.key)) answer(+e.key - 1);
    else if ("abcd".includes(e.key.toLowerCase()) && e.key.length === 1) answer("abcd".indexOf(e.key.toLowerCase()));
    else if (e.key === "Enter") nextQ();
  } else if (r === "flash") {
    if (e.key === " ") { e.preventDefault(); $("#fc")?.classList.toggle("flip"); }
    else if (e.key === "ArrowRight") fMove(1);
    else if (e.key === "ArrowLeft") fMove(-1);
    else if (e.key.toLowerCase() === "k") fMark(true);
  } else if (r === "game" && GM.cur) {
    if (e.key === "Enter" && GM.cur.solved) nextPuzzle();
    else if (e.key === "Backspace" && !GM.cur.solved) { GM.cur.picked.pop(); drawGame(); }
  }
});

// ============ router ============
function route() {
  clearTimers(); if ("speechSynthesis" in window) speechSynthesis.cancel();
  const [, a, b, c] = (location.hash || "#/").split("/");
  if (a === "m") renderLesson(+b, c != null && c !== "" ? +c : null);
  else if (a === "q") renderQuiz(+b);
  else if (a === "flash") renderFlash();
  else if (a === "game") renderGame();
  else if (a === "search") renderSearch();
  else renderHome();
  setNav(a); renderSide(a === "m" || a === "q" ? +b : null);
  $("#side").classList.remove("open");
  if (!(a === "m" && c)) window.scrollTo(0, 0);
  observe();
}
window.addEventListener("hashchange", route);
route();
