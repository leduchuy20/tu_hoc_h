"use strict";
/* ================= tiện ích ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const P = "ncc:";
const get = (k, d) => { try { const v = localStorage.getItem(P + k); return v === null ? d : (JSON.parse(v) ?? d); } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dayNum = d => { d = d || new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1800); }
function confetti() {
  if (RM) return; const c = document.createElement("canvas"); c.width = innerWidth; c.height = innerHeight; c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:99"; document.body.appendChild(c);
  const x = c.getContext("2d"), cols = ["#be123c", "#f59e0b", "#15924a", "#2563eb", "#7c3aed"], ps = Array.from({ length: 110 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -12 - 3, r: Math.random() * 6, s: 6 + Math.random() * 6, c: cols[Math.random() * 5 | 0] }));
  let f = 0; (function t() { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (++f < 130) requestAnimationFrame(t); else c.remove(); })();
}
function copyText(t, btn) {
  const ok = () => { put("copies", get("copies", 0) + 1); toast("Đã chép prompt"); if (btn) { const o = btn.textContent; btn.textContent = "✓ Đã chép"; btn.classList.add("okk"); setTimeout(() => { btn.textContent = o; btn.classList.remove("okk"); }, 1500); } };
  const fb = () => { const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (e) { toast("Không chép được, hãy bôi đen để chép"); } a.remove(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, fb); else fb();
}
const isTag = i => i === i.toUpperCase() && /[A-ZĐ]/.test(i);
const hl = raw => esc(raw).replace(/\[[^\]\n]{1,80}\]/g, m => isTag(m.slice(1, -1)) ? m : `<span class="ph">${m}</span>`);
const prBox = (t, cls = "") => `<div class="pr ${cls}" data-p="${esc(t)}"></div>`;
function mountPR(root) { $$(".pr[data-p]", root).forEach(el => { el.innerHTML = `<div class="prbar"><button data-act="copy">📋 Chép</button></div>${hl(el.dataset.p)}`; }); }
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

/* ================= trạng thái ================= */
let QS = get("quiz", {});
const passed = id => (QS[id] ?? -1) >= 70;
const CH = () => Object.assign({ start: "", done: {} }, get("ch", {}));
const nCh = () => Object.keys(CH().done).length;
const ROOMLOG = () => get("room", []);
function chStreak() { const days = new Set(Object.values(CH().done)); let s = 0, t = dayNum(); if (!days.has(t)) t--; while (days.has(t)) { s++; t--; } return s; }

/* ================= khung ================= */
function renderSide(cur) {
  const n = LESSONS.filter(l => passed(l.id)).length;
  $("#side").innerHTML = `<div class="mtools"><a class="btn sm ghost" href="#/">🏠 Trang chủ</a><button class="btn sm ghost" data-act="theme">${document.body.classList.contains("dark") ? "☀️ Sáng" : "🌙 Tối"}</button></div>
  <div class="overall">Đã qua <b>${n}/${LESSONS.length}</b> bài (quiz ≥ 70%)<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div>
  <h4>Bài học</h4>${LESSONS.map(l => `<a href="#/l/${l.id}" class="${passed(l.id) ? "done" : ""} ${cur === l.id ? "on" : ""}"><span class="num">${passed(l.id) ? "✓" : l.id + 1}</span><span>${l.t}</span>${QS[l.id] != null ? `<span class="sc">${QS[l.id]}%</span>` : ""}</a>`).join("")}
  <h4>Luyện tập</h4><a href="#/room"><span class="num">🎤</span>Phòng luyện nói<span class="sc">${ROOMLOG().length}</span></a><a href="#/analyze"><span class="num">🔍</span>Phân tích bài nói</a><a href="#/builder"><span class="num">🧩</span>Bộ dựng lời giải thích</a><a href="#/challenge"><span class="num">🔥</span>Thử thách 30 ngày<span class="sc">${nCh()}/30</span></a>
  <h4>Khoá liên quan</h4><a href="../ai_giao_vien/ai_giao_vien.html"><span class="num">🧑‍🏫</span>AI cho giáo viên</a><a href="../prompt_slide/prompt_slide.html"><span class="num">🎞️</span>Prompt tạo slide</a><a href="../tam_ly_hoc/hieu_va_day_hoc_sinh_thcs.html"><span class="num">🏫</span>Hiểu & dạy HS THCS</a>`;
}
const setNav = r => $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.r === r));

/* ================= trang chủ ================= */
function renderHome() {
  const n = LESSONS.filter(l => passed(l.id)).length, last = get("last", null), nx = LESSONS.find(l => !passed(l.id));
  const go = last != null && !passed(last) ? last : nx ? nx.id : 0;
  return `<div class="view"><section class="hero"><div><div class="kicker">Kỹ năng · Giảng bài · Giao tiếp hằng ngày</div>
  <h1>Nói chuyện <em>cuốn hút</em></h1>
  <p class="lead">Giải thích điều khó cho dễ hiểu, kể chuyện để người khác nhớ, giảng bài khiến học sinh muốn nghe, và trò chuyện tự nhiên hơn mỗi ngày. Học ít, nói nhiều, ghi âm và nghe lại.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn acc" href="#/l/${go}">${n ? "Học tiếp" : "Bắt đầu"} · Bài ${go + 1}</a><a class="btn ghost" href="#/room">🎤 Luyện nói ngay</a></div>
  <div class="overall" style="margin:18px 0 0">Đã qua <b>${n}/${LESSONS.length}</b> bài · thử thách <b>${nCh()}/30</b> ngày · 🔥 chuỗi <b>${chStreak()}</b> · <b>${ROOMLOG().length}</b> lượt luyện nói<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div></div>
  <div class="deck" aria-hidden="true"><div class="sl"><b>🥁 Gõ nhịp một bài hát…</b><p>Người gõ: “Dễ mà, chắc một nửa sẽ đoán ra!”
Thực tế: 3/120 người đoán đúng.
→ Lời nguyền tri thức</p></div><div class="sl"><b>⏱️ Chờ 3 giây</b><p>Giáo viên hỏi… im lặng… 1… 2… 3…
→ câu trả lời dài hơn, nhiều tay giơ hơn</p></div><div class="sl"><b>💬 Hỏi tiếp một câu</b><p>“Chỗ nào ở Đà Lạt làm bạn nhớ nhất?”
→ người hỏi tiếp được quý hơn</p></div></div></section>
  <h3>Luyện tập</h3><div class="tools">
  <a class="tool" href="#/room"><div class="ic">🎤</div><b>Phòng luyện nói</b><small>Bốc đề, đếm giờ, ghi âm tự nghe, Chrome có thể chép lời</small></a>
  <a class="tool" href="#/analyze"><div class="ic">🔍</div><b>Phân tích bài nói</b><small>Từ đệm, câu quá dài, tốc độ, ví dụ, câu hỏi</small></a>
  <a class="tool" href="#/builder"><div class="ic">🧩</div><b>Bộ dựng lời giải thích</b><small>Khái niệm + người nghe → khung 7 bước + prompt AI</small></a>
  <a class="tool" href="#/challenge"><div class="ic">🔥</div><b>Thử thách 30 ngày</b><small>Mỗi ngày một bài tập 5–10 phút</small></a></div>
  <h3>Bài học</h3><div class="lgrid">${LESSONS.map(l => `<a class="lcard ${passed(l.id) ? "done" : ""}" href="#/l/${l.id}"><span class="st">${passed(l.id) ? "✓ " + QS[l.id] + "%" : QS[l.id] != null ? QS[l.id] + "%" : "Bài " + (l.id + 1)}</span><div class="ic">${l.icon}</div><b>${l.t}</b><small>${l.s}</small></a>`).join("")}</div></div>`;
}

/* ================= bài học + quiz ================= */
function renderLesson(id) {
  const l = LESSONS[id]; put("last", id);
  const pv = LESSONS[id - 1], nx = LESSONS[id + 1];
  return `<div class="view"><div class="lhead"><div class="kicker">${l.icon} Bài ${id + 1}/${LESSONS.length}</div><h1>${l.t}</h1></div>${l.html}
  <section class="qbox" id="qbox"></section>
  <div class="pager">${pv ? `<a class="btn ghost" href="#/l/${pv.id}">← ${pv.t}</a>` : "<span></span>"}${nx ? `<a class="btn" href="#/l/${nx.id}">${nx.t} →</a>` : `<a class="btn acc" href="#/challenge">🔥 Bắt đầu thử thách 30 ngày</a>`}</div></div>`;
}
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

/* ================= widget ================= */
function initWidgets(root) { mountPR(root); $$(".wg", root).forEach(el => { const f = WG[el.dataset.wg]; if (f) f(el); }); }
const SONGS = [["Chúc mừng sinh nhật (Happy Birthday)", [.75, .25, 1, 1, 1, 2, .75, .25, 1, 1, 1, 2]], ["Ngôi sao lấp lánh (Twinkle Twinkle)", [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2]], ["Kìa con bướm vàng", [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2]], ["Jingle Bells", [1, 1, 2, 1, 1, 2, 1, 1, 1.5, .5, 4]]];
let AC = null;
function knock(t) { const o = AC.createOscillator(), g = AC.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + .08); g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + .12); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + .13); }
const ORDERS = {
  loop: { t: "🧩 Bấm lần lượt theo thứ tự hợp lý nhất cho lời giải thích “vòng lặp for”", items: ["Nếu phải in câu “Em sẽ làm bài tập” 100 lần, các em có gõ 100 dòng print không?", "Vòng lặp là cách bảo máy tính: “lặp lại việc này nhiều lần giúp tôi”.", "Giống như lúc chép phạt: cùng một việc, chỉ khác là đang chép lần thứ mấy.", "Ví dụ: for i in range(3): print(\"Xin chào\") in ra 3 dòng Xin chào.", "Biến i tự thay đổi mỗi lần lặp; range(3) cho i lần lượt là 0, 1, 2.", "Lưu ý: range(3) không có số 3, nhiều bạn hay nghĩ là có.", "Vậy for i in range(5): print(i) in ra những số nào?", "Tóm lại: việc gì lặp lại, hãy để vòng lặp làm."], lab: ["Móc câu", "Bức tranh lớn", "Cầu nối", "Ví dụ", "Khái niệm", "Hiểu lầm", "Kiểm tra hiểu", "Chốt"] },
  prep: { t: "🧩 Sắp lại thành câu trả lời PREP: “Có nên học ngoại ngữ từ mẫu giáo?”", items: ["Mình nghĩ cho trẻ làm quen ngoại ngữ sớm là có lợi, miễn là qua chơi chứ không ép.", "Vì trẻ nhỏ bắt chước âm thanh rất nhanh và chưa ngại sai.", "Như cháu mình 5 tuổi, xem hoạt hình tiếng Anh vài tháng đã tự hát theo, phát âm tròn hơn cả mình.", "Nên mình ủng hộ học sớm, nhưng theo kiểu chơi mà học, đừng biến thành áp lực."], lab: ["Point · ý chính", "Reason · lý do", "Example · ví dụ", "Point · nhắc lại"] }
};
const ANALOG = { bien: ["📦 Biến", "Biến giống một <b>cái hộp có dán nhãn</b>: nhãn là tên biến, đồ trong hộp là giá trị, muốn thì bỏ đồ cũ ra cho đồ mới vào.", "Có tên, chứa giá trị, thay giá trị được.", "Hộp có thể chứa nhiều đồ cùng lúc, còn biến số thường chỉ giữ một giá trị. Và khi viết a = b với số, máy <b>sao chép</b> giá trị chứ không “lấy đồ” ra khỏi hộp b."], ram: ["🧠 RAM & ổ cứng", "RAM giống <b>mặt bàn làm việc</b>, ổ cứng giống <b>tủ hồ sơ</b>. Bàn càng rộng, càng bày được nhiều việc cùng lúc.", "RAM nhanh, dùng cho việc đang làm; ổ cứng chứa lâu dài.", "Tắt máy thì RAM mất sạch, còn đồ trên bàn thật vẫn nằm đó. Nên phải “cất vào tủ” (lưu file) trước khi tắt."], net: ["🌐 Internet", "Internet giống <b>hệ thống bưu điện</b>: dữ liệu được chia thành các gói nhỏ, mỗi gói có địa chỉ, đi qua nhiều trạm để tới nơi.", "Có địa chỉ, chia gói, đi qua nhiều trạm trung chuyển.", "Không có “bưu điện trung tâm” nào điều khiển hết; các gói của cùng một tin có thể đi đường khác nhau rồi được ghép lại, và tất cả diễn ra trong mili giây."], algo: ["🍳 Thuật toán", "Thuật toán giống <b>công thức nấu ăn</b>: các bước rõ ràng, làm theo đúng thứ tự thì ra món.", "Có đầu vào, các bước theo thứ tự, có kết quả.", "Công thức nấu ăn có thể mơ hồ (“nêm vừa ăn”), còn thuật toán phải chính xác tới từng bước và chắc chắn kết thúc."] };
const STRESS = { w: ["Mình", "không", "nói", "bạn", "làm", "sai."], m: ["Người khác nói vậy, chứ không phải mình.", "Phủ nhận dứt khoát: mình hoàn toàn không hề nói thế.", "Mình không nói ra thôi… (nhưng có thể mình nghĩ vậy).", "Mình nói người khác làm sai, không phải bạn.", "Có thể bạn nói sai hoặc nghĩ sai, nhưng việc bạn làm thì không sai.", "Mình chỉ nói là chưa tối ưu, chứ không phải sai."] };
const OPENQ = [["“Cuối tuần vui không?”", ["“Cuối tuần có gì làm bạn vui nhất?”", "“Cuối tuần vui chứ?”", "“Cuối tuần bạn có đi đâu không?”"], 0, "Câu mở mời người kia kể, không chỉ trả lời có / không."], ["Bạn kể: “Hôm qua mình đi Đà Lạt về.” Bạn hỏi tiếp…", ["“Ồ mình cũng từng đi rồi, mình đi hồi năm ngoái…”", "“Chỗ nào ở đó làm bạn nhớ nhất?”", "“Đà Lạt lạnh không?”"], 1, "Câu hỏi tiếp nối đi sâu vào điều người kia vừa nói; câu đầu là “cướp chuyện”."], ["Học sinh: “Em thấy môn Tin khó quá.”", ["“Khó gì mà khó, chịu khó lên.”", "“Phần nào làm em thấy khó nhất?”", "“Ai cũng thấy vậy thôi.”"], 1, "Hỏi cụ thể giúp tìm ra chỗ thật sự cần hỗ trợ."], ["Đồng nghiệp: “Tiết vừa rồi lớp 10A ồn quá.”", ["“Lớp đó lúc nào chẳng ồn.”", "“Ồn từ lúc nào? Hoạt động gì thì các em ồn nhất?”", "“Bạn nên phạt mạnh vào.”"], 1, "Hỏi để hiểu bối cảnh trước khi khuyên."], ["Bạn mới quen: “Mình học ngành Kinh tế.”", ["“Ngành đó dễ xin việc không?”", "“Điều gì khiến bạn chọn ngành đó?”", "“Mình học CNTT nè.”"], 1, "Hỏi về động lực, câu chuyện của người kia mở ra cuộc trò chuyện sâu hơn."]];
const STORY = [["📄 Thông tin", "Vòng lặp vô hạn là lỗi khi điều kiện dừng không bao giờ sai. Cần kiểm tra biến điều kiện có thay đổi trong vòng lặp không.", "Đúng nhưng khó nhớ, học sinh nghe xong là quên."], ["📖 Câu chuyện", "Năm nhất, 11 giờ đêm trước hạn nộp, mình chạy chương trình và… màn hình cứ in số liên tục, quạt máy rú lên. Mình hoảng, tắt máy luôn. Sáng hôm sau ngồi đọc lại mới thấy: mình quên dòng <code>i = i + 1</code> trong vòng lặp while, nên i mãi bằng 0 và điều kiện không bao giờ sai. Từ đó, viết while xong mình luôn tự hỏi: <b>“Cái gì làm vòng lặp này dừng?”</b>", "Có bối cảnh, xung đột, chuyển biến và một câu hỏi dễ nhớ để mang về."]];
const WAITR = [[0, 1.5, "“Dạ… em chưa nghĩ ra ạ.”", 1, "Học sinh chưa kịp nghĩ; giáo viên dễ tự trả lời luôn."], [1.5, 3, "“Dạ… dùng vòng lặp ạ.”", 3, "Có câu trả lời nhưng ngắn, ít em tham gia."], [3, 99, "“Em nghĩ dùng vòng lặp, vì nếu viết tay 100 lần vừa lâu vừa dễ sai, mà nếu muốn đổi thành 200 lần thì chỉ sửa một số.”", 8, "Câu trả lời dài hơn, có lý do; nhiều em giơ tay hơn."]];
const WG = {
  tap(el) {
    let ans = Math.floor(Math.random() * SONGS.length), res = null, playing = false;
    const draw = () => { el.innerHTML = `<div class="wt">🥁 Nghe tiếng gõ nhịp, đoán bài hát</div>
      <div style="text-align:center;margin:8px 0"><button class="btn acc" data-tp ${playing ? "disabled" : ""}>${playing ? "🥁 Đang gõ…" : "▶ Nghe tiếng gõ"}</button></div>
      <div class="chips" style="justify-content:center">${SONGS.map((s, i) => `<button data-tg="${i}" ${res != null ? "disabled" : ""} class="${res != null && i === ans ? "on" : ""}">${s[0]}</button>`).join("")}</div>
      ${res != null ? `<div class="verdict ${res ? "good" : "bad"}">${res ? "Đoán đúng, giỏi lắm!" : "Chưa đúng: đó là “" + SONGS[ans][0] + "”."} Bạn thấy không, chỉ có nhịp mà không có giai điệu thì đoán rất khó. Người gõ thì “nghe” cả bài trong đầu nên tưởng là dễ. <button class="btn sm ghost" data-tr>↺ Bài khác</button></div>` : `<p class="hint" style="text-align:center">Bật âm thanh. Chỉ có tiếng gõ, không có giai điệu.</p>`}`; };
    el.addEventListener("click", e => {
      if (e.target.closest("[data-tp]")) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (er) { toast("Trình duyệt không phát được âm thanh"); return; } let t = AC.currentTime + .1; SONGS[ans][1].forEach(d => { knock(t); t += d * .42; }); playing = true; draw(); setTimeout(() => { playing = false; draw(); }, (t - AC.currentTime) * 1000 + 200); }
      const g = e.target.closest("[data-tg]"); if (g) { res = +g.dataset.tg === ans; draw(); }
      if (e.target.closest("[data-tr]")) { ans = (ans + 1 + Math.floor(Math.random() * (SONGS.length - 1))) % SONGS.length; res = null; draw(); }
    });
    draw();
  },
  order(el) {
    const D = ORDERS[el.dataset.x || "loop"], N = D.items.length; let mix = shuffle(D.items.map((_, i) => i)), seq = [];
    const draw = () => { const full = seq.length === N, ok = seq.filter((v, i) => v === i).length;
      el.innerHTML = `<div class="wt">${D.t}</div>
      <div class="ordsrc">${mix.filter(i => !seq.includes(i)).map(i => `<button data-oi="${i}">${esc(D.items[i])}</button>`).join("") || `<p class="hint" style="margin:0">Đã chọn hết.</p>`}</div>
      <ol class="ordseq">${seq.map((v, n) => `<li class="${full ? (v === n ? "ok" : "no") : ""}"><span>${esc(D.items[v])}</span>${full ? `<small>${v === n ? "✓ " : "Vị trí đúng: " + (v + 1) + " · "}${D.lab[v]}</small>` : ""}</li>`).join("")}</ol>
      ${full ? `<div class="verdict ${ok === N ? "good" : ""}">Đúng vị trí <b>${ok}/${N}</b>. ${ok === N ? "Hoàn hảo!" : "Không cần khớp tuyệt đối; điều quan trọng là móc câu ở đầu, ví dụ trước khái niệm, và có kiểm tra hiểu."}</div>` : ""}
      ${seq.length ? `<div style="margin-top:8px"><button class="btn sm ghost" data-or>↺ Làm lại</button></div>` : ""}`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-oi]"); if (b) { seq.push(+b.dataset.oi); draw(); } if (e.target.closest("[data-or]")) { seq = []; mix = shuffle(mix); draw(); } });
    draw();
  },
  analogy(el) {
    let k = "bien", br = false;
    const draw = () => { const a = ANALOG[k]; el.innerHTML = `<div class="wt">🌉 Chọn khái niệm, xem so sánh và chỗ gãy</div>
      <div class="chips">${Object.entries(ANALOG).map(([key, v]) => `<button class="${key === k ? "on" : ""}" data-an="${key}">${v[0]}</button>`).join("")}</div>
      <div class="fbout">${a[1]}</div><div class="verdict good">✅ Đúng ở: ${a[2]}</div>
      ${br ? `<div class="verdict bad">⚠️ Gãy ở: ${a[3]}</div>` : `<div style="margin-top:8px"><button class="btn sm acc" data-br>🔨 Tìm chỗ gãy</button></div>`}`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-an]"); if (b) { k = b.dataset.an; br = false; draw(); } if (e.target.closest("[data-br]")) { br = true; draw(); } });
    draw();
  },
  story(el) {
    let k = 0;
    const draw = () => { const s = STORY[k]; el.innerHTML = `<div class="wt">📖 Cùng một ý: “cẩn thận với vòng lặp vô hạn”</div>
      <div class="chips">${STORY.map((x, i) => `<button class="${i === k ? "on" : ""}" data-st="${i}">${x[0]}</button>`).join("")}</div>
      <div class="fbout">${s[1]}</div><div class="verdict ${k ? "good" : "bad"}">${s[2]}</div>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-st]"); if (b) { k = +b.dataset.st; draw(); } });
    draw();
  },
  stress(el) {
    let k = -1;
    const draw = () => { el.innerHTML = `<div class="wt">🎯 Bấm vào chữ bạn muốn nhấn</div>
      <div class="stress">${STRESS.w.map((w, i) => `<button class="${i === k ? "on" : ""}" data-sw="${i}">${w}</button>`).join(" ")}</div>
      <div class="fbout" style="min-height:48px">${k < 0 ? `<span class="hint">Chọn một chữ để xem câu mang nghĩa gì.</span>` : `Nhấn vào “<b>${STRESS.w[k].replace(".", "")}</b>” → ${STRESS.m[k]}`}</div>
      <p class="hint" style="margin:8px 0 0">Thử đọc to câu này 6 lần, mỗi lần nhấn một chữ (nói chậm hơn, to hơn một chút ở chữ đó).</p>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-sw]"); if (b) { k = +b.dataset.sw; draw(); } });
    draw();
  },
  breathe(el) {
    let run = false, tm = null, step = 0, cyc = 0;
    const PH = [["Hít vào", "in"], ["Giữ", "hold"], ["Thở ra", "out"], ["Giữ", "hold2"]];
    const draw = () => { const p = PH[Math.floor(step / 4) % 4], sec = 4 - step % 4;
      el.innerHTML = `<div class="wt">🌬️ Thở hộp 4 – 4 – 4 – 4, rồi nói to “Mình đang hào hứng!”</div>
      <div class="breath"><div class="bc ${run ? p[1] : ""}"><b>${run ? p[0] : "Sẵn sàng"}</b><span>${run ? sec : ""}</span></div></div>
      <p class="hint" style="text-align:center;margin:6px 0">${run ? `Vòng ${cyc + 1}/3` : cyc >= 3 ? "🎉 Xong 3 vòng. Giờ nói to: “Mình đang hào hứng!” rồi bước lên nói." : "Hít vào bằng mũi 4 giây, giữ 4 giây, thở ra 4 giây, giữ 4 giây. Làm 3 vòng."}</p>
      <div style="text-align:center"><button class="btn sm ${run ? "ghost" : "acc"}" data-bt>${run ? "⏹ Dừng" : "▶ Bắt đầu"}</button></div>`; };
    const stop = () => { run = false; clearInterval(tm); tm = null; };
    el.addEventListener("click", e => { if (!e.target.closest("[data-bt]")) return; if (run) { stop(); draw(); return; } run = true; step = 0; cyc = 0; draw(); tm = setInterval(() => { if (!el.isConnected) return stop(); step++; if (step % 16 === 0) { cyc++; if (cyc >= 3) { stop(); } } draw(); }, 1000); });
    draw();
  },
  wait(el) {
    let st = "idle", t0 = 0, tm = null, r = null;
    const draw = () => { const w = st === "wait" ? (performance.now() - t0) / 1000 : 0;
      el.innerHTML = `<div class="wt">⏱️ Bạn là giáo viên. Đặt câu hỏi rồi chờ, bấm “Gọi học sinh” khi bạn thấy đủ.</div>
      <div class="fbout"><b>Câu hỏi:</b> “Nếu phải in một câu 100 lần, các em sẽ làm thế nào?”</div>
      ${st === "wait" ? `<div class="waitbar"><i style="width:${Math.min(100, w / 5 * 100)}%"></i><span>${w.toFixed(1)} giây</span><em style="left:60%">3 giây</em></div>` : ""}
      ${st === "done" ? `<div class="verdict ${r.w >= 3 ? "good" : r.w >= 1.5 ? "" : "bad"}">Bạn chờ <b>${r.w.toFixed(1)} giây</b>. Học sinh trả lời: ${r.a}<br>🙋 ${r.h} em giơ tay. ${r.n}</div>` : ""}
      <div style="text-align:center;margin-top:10px">${st === "wait" ? `<button class="btn acc" data-wc>🙋 Gọi học sinh</button>` : `<button class="btn ${st === "done" ? "ghost" : "acc"}" data-ws>${st === "done" ? "↺ Thử lại" : "❓ Hỏi cả lớp"}</button>`}</div>`; };
    el.addEventListener("click", e => {
      if (e.target.closest("[data-ws]")) { st = "wait"; t0 = performance.now(); tm = setInterval(() => { if (!el.isConnected) { clearInterval(tm); return; } const bar = $(".waitbar", el); if (!bar) return; const w = (performance.now() - t0) / 1000; $("i", bar).style.width = Math.min(100, w / 5 * 100) + "%"; $("span", bar).textContent = w.toFixed(1) + " giây"; }, 100); draw(); }
      if (e.target.closest("[data-wc]")) { clearInterval(tm); const w = (performance.now() - t0) / 1000, x = WAITR.find(y => w >= y[0] && w < y[1]); r = { w, a: x[2], h: x[3], n: x[4] }; st = "done"; draw(); }
    });
    draw();
  },
  openq(el) {
    const ans = {};
    const draw = () => { const n = Object.keys(ans).length, ok = OPENQ.filter((q, i) => ans[i] === q[2]).length;
      el.innerHTML = `<div class="wt">💬 Chọn câu hỏi giúp cuộc trò chuyện mở ra</div><div class="rqs">${OPENQ.map((q, i) => `<div class="rq ${ans[i] == null ? "" : ans[i] === q[2] ? "ok" : "no"}"><div><b>${esc(q[0])}</b></div><div class="chips" style="margin:6px 0 0">${q[1].map((o, j) => `<button data-oq="${i}" data-v="${j}" ${ans[i] != null ? "disabled" : ""} class="${ans[i] != null && j === q[2] ? "on" : ""}">${esc(o)}</button>`).join("")}</div>${ans[i] != null ? `<small>${ans[i] === q[2] ? "✅" : "❌"} ${esc(q[3])}</small>` : ""}</div>`).join("")}</div>
      ${n === OPENQ.length ? `<p class="tip" style="margin-top:10px">Bạn đúng <b>${ok}/${OPENQ.length}</b>. Thử ngay trong cuộc trò chuyện tiếp theo: hỏi thêm ít nhất một câu trước khi kể chuyện của mình.</p>` : ""}`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-oq]"); if (b) { ans[+b.dataset.oq] = +b.dataset.v; draw(); } });
    draw();
  },
  prep(el) { el.dataset.x = "prep"; WG.order(el); }
};

/* ================= phòng luyện nói ================= */
const SRC = window.SpeechRecognition || window.webkitSpeechRecognition;
let RM_ = { cat: "giai", dur: 60, topic: "", phase: "idle", t0: 0, end: 0, tm: null, mr: null, chunks: [], url: "", sr: null, finalTxt: "", interim: "", rec: true, stt: !!SRC, secs: 0, err: "" };
function roomTopic() { const c = RM_.cat === "rand" ? Object.keys(TOPICS)[Math.floor(Math.random() * 5)] : RM_.cat; const L = TOPICS[c][2]; RM_.topicCat = c; RM_.topic = L[Math.floor(Math.random() * L.length)]; }
function renderRoom(cat) {
  if (cat && (TOPICS[cat] || cat === "rand")) RM_.cat = cat;
  if (RM_.phase === "idle" && !RM_.topic) roomTopic();
  const L = ROOMLOG().slice(-8).reverse();
  return `<div class="view"><div class="kicker">🎤 Phòng luyện nói</div><h1 style="margin:.2em 0">Bốc đề và nói</h1>
  <p class="lead">Chọn loại đề và thời lượng, bốc đề, chuẩn bị 15 giây rồi nói. Ghi âm để tự nghe lại. Trên Chrome có thể bật chép lời tự động để đếm từ đệm.</p>
  <div class="card f"><div class="chips">${Object.entries(TOPICS).map(([k, v]) => `<button class="${RM_.cat === k ? "on" : ""}" data-rc="${k}">${v[0]}</button>`).join("")}<button class="${RM_.cat === "rand" ? "on" : ""}" data-rc="rand">🎲 Ngẫu nhiên</button></div>
  <div class="chips">${[30, 60, 90, 120].map(d => `<button class="${RM_.dur === d ? "on" : ""}" data-rd="${d}">${d < 60 ? d + " giây" : d / 60 + " phút"}</button>`).join("")}</div>
  <div class="checks" style="display:flex;gap:16px;flex-wrap:wrap"><label><input type="checkbox" id="rrec" ${RM_.rec ? "checked" : ""}> 🎙️ Ghi âm (chỉ lưu tạm trên trang)</label><label><input type="checkbox" id="rstt" ${RM_.stt ? "checked" : ""} ${SRC ? "" : "disabled"}> ✍️ Chép lời tự động ${SRC ? "(cần mạng)" : "(trình duyệt không hỗ trợ)"}</label></div></div>
  <div class="card stage" id="stage"></div>
  ${L.length ? `<h3>📜 Các lượt gần đây</h3><div class="loglist">${L.map(x => `<div class="le"><div class="ld">${new Date(x.d * 86400000).toLocaleDateString("vi-VN", { day: "numeric", month: "numeric" })}</div><div><b>${esc(x.topic)}</b><br><small>${TOPICS[x.cat] ? TOPICS[x.cat][0] : ""} · ${x.secs}s${x.fill != null ? " · " + x.fill + " từ đệm" : ""}${x.rate ? " · tự chấm " + x.rate + "/5" : ""}</small></div></div>`).join("")}</div>` : ""}</div>`;
}
function drawStage() {
  const s = $("#stage"); if (!s) return; const P = RM_.phase, c = TOPICS[RM_.topicCat || RM_.cat] || TOPICS.giai;
  const left = Math.max(0, (RM_.end - performance.now()) / 1000);
  if (P === "idle") s.innerHTML = `<div class="topic"><small>${c[0]}</small><b>${esc(RM_.topic)}</b><p class="hint">💡 ${c[1]}</p></div><div class="stagebtn"><button class="btn ghost" data-act="rnew">🎲 Đổi đề</button><button class="btn acc" data-act="rgo">▶ Chuẩn bị 15 giây</button><button class="btn ghost" data-act="rtalk">🎤 Nói luôn</button></div>`;
  else if (P === "prep") s.innerHTML = `<div class="topic"><small>${c[0]} · chuẩn bị</small><b>${esc(RM_.topic)}</b><p class="hint">💡 ${c[1]}</p></div><div class="ring big" style="--p:${left / 15 * 100}"><b>${Math.ceil(left)}</b></div><div class="stagebtn"><button class="btn acc" data-act="rtalk">🎤 Nói luôn</button></div>`;
  else if (P === "talk") s.innerHTML = `<div class="topic"><small>${c[0]} · đang nói ${RM_.mr ? "· 🔴 đang ghi âm" : ""}</small><b>${esc(RM_.topic)}</b></div><div class="ring big talk" style="--p:${left / RM_.dur * 100}"><b>${Math.floor(left / 60)}:${String(Math.ceil(left) % 60 === 0 && left > 0 ? 0 : Math.ceil(left) % 60).padStart(2, "0")}</b></div>${RM_.srOn ? `<div class="live">${esc(RM_.finalTxt)}<i>${esc(RM_.interim)}</i></div>` : ""}<div class="stagebtn"><button class="btn acc" data-act="rstop">⏹ Xong</button></div>`;
  else s.innerHTML = `<div class="topic"><small>${c[0]} · xong ${RM_.secs} giây</small><b>${esc(RM_.topic)}</b></div>
    ${RM_.url ? `<audio controls src="${RM_.url}" style="width:100%"></audio><p class="hint" style="margin:4px 0 0">Bản ghi chỉ nằm tạm trong trang này. <a href="${RM_.url}" download="luyen-noi-${Date.now()}.webm">⬇ Tải về</a> nếu muốn giữ.</p>` : RM_.err ? `<p class="note">${esc(RM_.err)}</p>` : ""}
    <label class="lbl">Lời bạn vừa nói ${RM_.srOn ? "(chép tự động, có thể sửa lại)" : "(tuỳ chọn: tự gõ lại vài câu để phân tích)"}</label><textarea class="feyn" id="rtx">${esc((RM_.finalTxt + " " + RM_.interim).trim())}</textarea>
    <div class="rate"><span>Tự chấm (1–5):</span>${[1, 2, 3, 4, 5].map(n => `<button data-rr="${n}" class="${RM_.rate === n ? "on" : ""}">${n}</button>`).join("")}</div>
    <div class="stagebtn"><button class="btn ghost" data-act="ranal">🔍 Phân tích bài nói</button><button class="btn acc" data-act="rsave">💾 Lưu lượt luyện</button><button class="btn ghost" data-act="rnew">🎲 Đề mới</button></div>`;
}
function roomTick() { if (!$("#stage")) { roomStop(true); return; } const left = (RM_.end - performance.now()) / 1000; if (RM_.phase === "prep" && left <= 0) return roomTalk(); if (RM_.phase === "talk" && left <= 0) return roomStop(); const r = $("#stage .ring"); if (r) { const tot = RM_.phase === "prep" ? 15 : RM_.dur, L = Math.max(0, left); r.style.setProperty("--p", L / tot * 100); $("b", r).textContent = RM_.phase === "prep" ? Math.ceil(L) : Math.floor(Math.ceil(L) / 60) + ":" + String(Math.ceil(L) % 60).padStart(2, "0"); } const lv = $("#stage .live"); if (lv) { lv.innerHTML = esc(RM_.finalTxt) + "<i>" + esc(RM_.interim) + "</i>"; lv.scrollTop = lv.scrollHeight; } }
async function roomTalk() {
  clearInterval(RM_.tm); RM_.phase = "talk"; RM_.t0 = performance.now(); RM_.end = RM_.t0 + RM_.dur * 1000; RM_.finalTxt = ""; RM_.interim = ""; RM_.chunks = []; RM_.err = ""; RM_.rate = null; if (RM_.url) { URL.revokeObjectURL(RM_.url); RM_.url = ""; } RM_.mr = null; RM_.srOn = false;
  drawStage(); RM_.tm = setInterval(roomTick, 200);
  if (RM_.rec) { try { const st = await navigator.mediaDevices.getUserMedia({ audio: true }); if (RM_.phase !== "talk") { st.getTracks().forEach(t => t.stop()); return; } const mr = new MediaRecorder(st); RM_.mr = mr; mr.ondataavailable = e => { if (e.data.size) RM_.chunks.push(e.data); }; mr.onstop = () => { st.getTracks().forEach(t => t.stop()); if (RM_.chunks.length) { RM_.url = URL.createObjectURL(new Blob(RM_.chunks, { type: mr.mimeType || "audio/webm" })); if (RM_.phase === "done") drawStage(); } }; mr.start(); drawStage(); } catch (e) { RM_.err = "Không ghi âm được (chưa cho phép micro hoặc trình duyệt không hỗ trợ). Bạn vẫn có thể luyện nói và tự chấm."; } }
  if (RM_.stt && SRC) { try { const sr = new SRC(); sr.lang = "vi-VN"; sr.continuous = true; sr.interimResults = true; sr.onresult = ev => { let it = ""; for (let i = ev.resultIndex; i < ev.results.length; i++) { const r = ev.results[i]; if (r.isFinal) RM_.finalTxt += r[0].transcript.trim() + ". "; else it += r[0].transcript; } RM_.interim = it; }; sr.onerror = ev => { if (ev.error === "no-speech") return; RM_.srOn = false; RM_.err = (RM_.err ? RM_.err + " " : "") + "Chép lời tự động không chạy được (" + ev.error + "): thường do chưa có mạng, chưa cho phép micro, hoặc mở file trực tiếp thay vì qua trang web."; }; sr.onend = () => { if (RM_.phase === "talk" && RM_.srOn) { try { sr.start(); } catch (e) {} } }; sr.start(); RM_.sr = sr; RM_.srOn = true; drawStage(); } catch (e) { RM_.srOn = false; } }
}
function roomStop(silent) {
  clearInterval(RM_.tm); if (RM_.phase !== "talk" && RM_.phase !== "prep") return; const wasTalk = RM_.phase === "talk";
  RM_.secs = wasTalk ? Math.round((performance.now() - RM_.t0) / 1000) : 0; RM_.phase = wasTalk ? "done" : "idle";
  const srWas = RM_.srOn; RM_.srOn = false; if (RM_.sr) { try { RM_.sr.stop(); } catch (e) {} RM_.sr = null; } RM_.srOn = srWas;
  if (RM_.mr && RM_.mr.state !== "inactive") RM_.mr.stop();
  if (!silent) { drawStage(); if (RM_.secs) toast("Xong! Nghe lại bản ghi nhé"); }
}

/* ================= phân tích bài nói ================= */
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const WB = "(^|[^\\p{L}\\p{N}])", WE = "(?=$|[^\\p{L}\\p{N}])";
function analyze(text, dur) {
  const raw = text.normalize("NFC"), low = raw.toLowerCase(), toks = low.match(/[\p{L}\p{N}]+/gu) || [], n = toks.length;
  const sents = raw.split(/[.!?…]+|\n+/).map(s => s.trim()).filter(s => /[\p{L}]/u.test(s)).map(s => ({ s, n: (s.match(/[\p{L}\p{N}]+/gu) || []).length }));
  const fill = {}; let strong = 0, weak = 0;
  FILLER_STRONG.slice().sort((a, b) => b.length - a.length).forEach(f => { const m = low.match(new RegExp(WB + reEsc(f) + WE, "gu")); if (m) { fill[f] = m.length; strong += m.length; } });
  /* tránh đếm trùng cụm dài và từ đơn bên trong (ví dụ "nói chung là" và "nói chung") */
  if (fill["nói chung là"] && fill["nói chung"]) { fill["nói chung"] -= fill["nói chung là"]; strong -= fill["nói chung là"]; if (!fill["nói chung"]) delete fill["nói chung"]; }
  if (fill["đại loại là"] && fill["đại loại"]) { fill["đại loại"] -= fill["đại loại là"]; strong -= fill["đại loại là"]; if (!fill["đại loại"]) delete fill["đại loại"]; }
  const weakRe = new RegExp("(" + WB + "(" + FILLER_WEAK.join("|") + ")[\\s,]+\\3" + WE + ")|((^|[.!?…\\n]\\s*)(" + ["thì", "mà", "kiểu", "thế"].join("|") + ")[\\s,])", "gu");
  const wm = low.match(weakRe) || []; weak = wm.length;
  const freq = {}; toks.forEach(t => { if (t.length > 1 && !STOP.has(t) && !/^\d+$/.test(t)) freq[t] = (freq[t] || 0) + 1; });
  const rep = Object.entries(freq).filter(([, c]) => c >= 3).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const cnt = L => L.reduce((s, p) => s + ((low.match(new RegExp(WB + reEsc(p) + WE, "gu")) || []).length), 0);
  const q = (raw.match(/\?/g) || []).length, addr = cnt(["các bạn", "các em", "mọi người", "bạn", "em"]), ex = cnt(EXAMPLES), sg = cnt(SIGNPOSTS);
  const avg = sents.length ? n / sents.length : 0, long = sents.filter(s => s.n > 30).sort((a, b) => b.n - a.n);
  const rate = dur > 0 ? Math.round(n / (dur / 60)) : null, per100 = n ? (strong + weak) / n * 100 : 0;
  return { n, sents, fill, strong, weak, rep, q, addr, ex, sg, avg, long, rate, per100 };
}
function markText(text) {
  let h = esc(text.normalize("NFC"));
  const all = FILLER_STRONG.slice().sort((a, b) => b.length - a.length).map(reEsc).join("|");
  h = h.replace(new RegExp(WB + "(" + all + ")" + WE, "giu"), (m, p1, w) => p1 + `<mark class="fs">${w}</mark>`);
  h = h.replace(new RegExp(WB + "((" + FILLER_WEAK.join("|") + ")[\\s,]+\\3)" + WE, "giu"), (m, p1, w) => p1 + `<mark class="fw">${w}</mark>`);
  return h;
}
const SAMPLE = "À thì hôm nay mình sẽ nói về cái vòng lặp á. Kiểu như là khi mà mình muốn làm một việc nhiều lần thì mình dùng vòng lặp, ờ, ví dụ như in ra màn hình một trăm lần câu xin chào thì thay vì viết một trăm dòng thì mình chỉ cần viết một vòng lặp thôi, nói chung là rất tiện, đúng không. Ờ thì vòng lặp for nó sẽ chạy theo cái range, range ba thì nó chạy ba lần, là là không có số ba nha. Các bạn có thấy dễ không?";
function renderAnalyze() {
  return `<div class="view"><div class="kicker">🔍 Phân tích bài nói</div><h1 style="margin:.2em 0">Phân tích bài nói</h1>
  <p class="lead">Dán lời bạn nói (bản chép từ Phòng luyện nói, bản ghi tự gõ lại, hoặc kịch bản định nói). Nhập thời lượng để tính tốc độ. Mọi xử lý diễn ra ngay trên máy bạn.</p>
  <div class="card gradebox"><textarea id="atx" placeholder="Dán lời nói ở đây…">${esc(get("antext", ""))}</textarea>
  <div class="arow"><label>Thời lượng (giây)<input type="number" id="adur" min="0" value="${esc(get("adur", ""))}" placeholder="ví dụ 60"></label><button class="btn sm ghost" data-act="asample">Thử đoạn mẫu</button><button class="btn sm ghost" data-act="aclr">Xoá</button></div></div>
  <div id="aout"></div></div>`;
}
function drawAnalyze() {
  const t = $("#atx").value, d = +$("#adur").value || 0; put("antext", t); put("adur", d || "");
  if (!t.trim()) { $("#aout").innerHTML = `<p class="empty">Dán lời nói để xem phân tích.</p>`; return; }
  const A = analyze(t, d), hist = get("rates", []), prev = hist.length ? hist[hist.length - 1] : null;
  const tips = [];
  if (A.per100 >= 6) tips.push("Từ đệm khá dày (" + A.per100.toFixed(1) + " trên 100 tiếng). Thử thay bằng một khoảng lặng ngắn ở đầu câu và trước ý mới (Bài 5).");
  if (A.long.length) tips.push(A.long.length + " câu dài trên 30 tiếng. Câu nói dài khó theo; hãy tách thành 2–3 câu ngắn.");
  if (!A.ex && A.n > 60) tips.push("Chưa thấy dấu hiệu của ví dụ (“ví dụ”, “chẳng hạn”, “giống như”…). Một ví dụ cụ thể giúp người nghe hiểu nhanh hơn (Bài 3).");
  if (!A.q && A.n > 60) tips.push("Chưa có câu hỏi nào cho người nghe. Một câu hỏi giữa bài giúp họ cùng nghĩ (Bài 7).");
  if (!A.sg && A.n > 120) tips.push("Bài khá dài mà chưa có “biển chỉ đường” (thứ nhất, tiếp theo, tóm lại…). Người nghe dễ lạc (Bài 2).");
  if (A.rep.length && A.rep[0][1] >= 6) tips.push("Từ “" + A.rep[0][0] + "” lặp " + A.rep[0][1] + " lần. Có thể thay bằng từ khác hoặc lược bớt.");
  if (!tips.length) tips.push("Bài nói khá gọn gàng! Thử ghi âm lại và tập trung vào ngắt nghỉ, nhấn nhá.");
  $("#aout").innerHTML = `<div class="card" style="margin-top:14px"><div class="stats">
  <div><b>${A.n}</b><small>tiếng (âm tiết)</small></div>
  <div class="${A.per100 >= 6 ? "warn" : ""}"><b>${A.strong + A.weak}</b><small>từ đệm (${A.per100.toFixed(1)}/100 tiếng)</small></div>
  <div><b>${A.avg ? A.avg.toFixed(0) : 0}</b><small>tiếng/câu trung bình</small></div>
  <div><b>${A.rate ?? "—"}</b><small>${A.rate ? "tiếng/phút" + (prev ? ` (lần trước ${prev})` : "") : "nhập thời lượng để tính tốc độ"}</small></div>
  <div><b>${A.q} · ${A.ex}</b><small>câu hỏi · ví dụ</small></div></div>
  <h4 style="margin:12px 0 4px">Gợi ý</h4><ul class="tips">${tips.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
  ${Object.keys(A.fill).length || A.weak ? `<h4 style="margin:12px 0 4px">Từ đệm</h4><div class="chips">${Object.entries(A.fill).sort((a, b) => b[1] - a[1]).map(([f, c]) => `<span class="fchip">${esc(f)} × ${c}</span>`).join("")}${A.weak ? `<span class="fchip w">lặp “thì thì / là là…”, “Thì / Mà…” đầu câu × ${A.weak}</span>` : ""}</div>` : ""}
  ${A.rep.length ? `<h4 style="margin:12px 0 4px">Từ lặp nhiều</h4><div class="chips">${A.rep.map(([w, c]) => `<span class="fchip n">${esc(w)} × ${c}</span>`).join("")}</div>` : ""}
  ${A.long.length ? `<h4 style="margin:12px 0 4px">Câu dài nhất</h4>${A.long.slice(0, 3).map(s => `<div class="fbout" style="font-size:14.5px"><small class="hint">${s.n} tiếng</small><br>${esc(s.s)}</div>`).join("")}` : ""}
  <h4 style="margin:12px 0 4px">Bài nói được đánh dấu</h4><div class="marked">${markText(t)}</div>
  <p class="hint">Từ đệm <mark class="fs">rõ</mark> luôn được đếm; những từ như “thì, là, mà, cái” chỉ <mark class="fw">được đếm khi lặp liền</mark> hoặc đứng đầu câu, vì chúng thường là từ bình thường. Máy chỉ đếm theo chữ, không hiểu nghĩa; bản chép lời tự động có thể sai.</p>
  ${d > 0 ? `<button class="btn sm ghost" data-act="arate">💾 Lưu tốc độ này để so sánh lần sau</button>` : ""}
  <h4 style="margin:14px 0 0">Nhờ AI góp ý</h4>${prBox(`Đây là bản ghi lời nói của tôi (có thể có lỗi nhận dạng giọng nói)${d ? `, dài khoảng ${Math.round(d)} giây` : ""}. Người nghe: [ai]. Mục đích: [giải thích / kể chuyện / giảng bài].
Góp ý như huấn luyện viên nói trước công chúng: ý chính có rõ không, cấu trúc có dễ theo không, ví dụ có cụ thể không, chỗ nào lủng củng hoặc lặp ý. Chọn 2 điều quan trọng nhất để tôi sửa lần sau và viết lại giúp tôi câu mở đầu. Đừng viết lại cả bài.
---
${t.trim()}`)}</div>`;
  mountPR($("#aout"));
}

/* ================= bộ dựng lời giải thích ================= */
const BDEF = { c: "", aud: "học sinh lớp 10", know: "", min: 2, ex: "", mis: "" };
let B = Object.assign({}, BDEF, get("builder", {}));
const BEX = { c: "vòng lặp for trong Python", aud: "học sinh lớp 10", know: "câu lệnh print, biến", min: 2, ex: "chép phạt 100 lần", mis: "nghĩ range(3) có cả số 3" };
const STEPS = [["🪝 Móc câu", .1], ["🖼️ Bức tranh lớn", .1], ["🌉 Cầu nối", .1], ["🔎 Ví dụ cụ thể", .25], ["📘 Khái niệm", .15], ["⚠️ Hiểu lầm hay gặp", .1], ["❓ Kiểm tra hiểu", .1], ["📌 Chốt lại", .1]];
function bFill(b) {
  const v = (x, d) => String(x || "").trim() || d, c = v(b.c, "[khái niệm]"), au = v(b.aud, "[người nghe]");
  return [`Một câu hỏi / tình huống từ đời sống của ${au} khiến họ cần đến ${c}. Ví dụ: “Nếu phải…, bạn sẽ làm thế nào?”`,
    `Một câu: “${c} là cách để …” (nói điều quan trọng nhất trước).`,
    `“${au.charAt(0).toUpperCase() + au.slice(1)} đã biết ${v(b.know, "[điều họ đã biết]")} rồi đúng không? ${c} giống vậy, nhưng…”`,
    `Ví dụ: ${v(b.ex, "[một ví dụ cụ thể, quen thuộc với " + au + "]")}. Đi từng bước, có thể vẽ / viết lên bảng.`,
    `Giờ mới gọi tên: định nghĩa ngắn gọn của ${c}, dùng đúng thuật ngữ.`,
    `“Nhiều bạn hay ${v(b.mis, "[hiểu lầm thường gặp]")}. Thực ra là…”`,
    `Một câu hỏi buộc người nghe dùng ${c} vào tình huống mới. Chờ 3 giây.`,
    `Một câu dễ nhớ, nhắc lại bức tranh lớn.`];
}
function bPrompts(b) {
  const v = (x, d) => String(x || "").trim() || d, c = v(b.c, "[khái niệm]"), au = v(b.aud, "[người nghe]");
  return [`Tôi cần giải thích ${c} cho ${au} trong khoảng ${b.min} phút. Họ đã biết: ${v(b.know, "[điều họ đã biết]")}.
Đề xuất: (1) 3 câu móc câu mở đầu khiến họ tò mò, (2) 5 phép so sánh / ví dụ từ đời sống của họ, mỗi cái ghi rõ đúng ở đâu và GÃY ở đâu, (3) 3 hiểu lầm hay gặp về ${c}, (4) 2 câu hỏi kiểm tra hiểu không phải kiểu “hiểu chưa?”.`,
  `Đóng vai ${au} đang nghe tôi giải thích ${c}. Tôi sẽ giải thích từng đoạn. Sau mỗi đoạn, hãy phản ứng như người nghe thật: hỏi lại chỗ chưa hiểu, nói ra cách bạn đang hiểu (kể cả hiểu sai). Đừng khen xã giao. Khi tôi gõ “xong”, nhận xét: chỗ nào rõ, chỗ nào khó hiểu, thuật ngữ nào chưa được giải thích.`,
  `Đây là bản nháp lời giải thích ${c} cho ${au}, dự định nói trong ${b.min} phút:
[dán bản nháp]
Góp ý theo khung: móc câu → bức tranh lớn → cầu nối → ví dụ → khái niệm → hiểu lầm → kiểm tra hiểu → chốt. Phần nào thiếu hoặc yếu? Câu nào quá dài để nói? Thuật ngữ nào cần giải thích thêm? Chỉ góp ý và gợi ý sửa, không viết lại toàn bộ.`];
}
function renderBuilder() {
  return `<div class="view" style="max-width:1180px"><div class="kicker">🧩 Bộ dựng</div><h1 style="margin:.2em 0">Bộ dựng lời giải thích</h1>
  <p class="lead">Điền khái niệm và người nghe, nhận <b>khung 8 bước có phân bổ thời gian</b>, chỗ viết bản nháp và 3 prompt để AI giúp tìm ví dụ, đóng vai người nghe, góp ý bản nháp. Form được lưu tự động.</p>
  <div class="bgrid"><form class="card f" id="bf" onsubmit="return false">
    <label>Khái niệm cần giải thích<input name="c" value="${esc(B.c)}" placeholder="vòng lặp for, lãi suất, quang hợp…"></label>
    <label>Người nghe<input name="aud" value="${esc(B.aud)}" placeholder="học sinh lớp 10, bà ngoại, bạn khác ngành…" list="audl"><datalist id="audl"><option>học sinh lớp 6</option><option>học sinh lớp 10</option><option>bạn cùng lớp khác ngành</option><option>người lớn tuổi</option><option>phụ huynh học sinh</option></datalist></label>
    <label>Họ đã biết gì? <small>để làm cầu nối</small><input name="know" value="${esc(B.know)}" placeholder="câu lệnh print, biến…"></label>
    <div class="row"><label>Thời lượng (phút)<input name="min" type="number" min="1" max="20" value="${esc(B.min)}"></label><label>Ví dụ đời thường <small>tuỳ chọn</small><input name="ex" value="${esc(B.ex)}" placeholder="chép phạt 100 lần"></label></div>
    <label>Hiểu lầm hay gặp <small>tuỳ chọn</small><input name="mis" value="${esc(B.mis)}" placeholder="nghĩ range(3) có số 3"></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" type="button" data-act="bex">✨ Ví dụ</button><button class="btn sm ghost" type="button" data-act="breset">↺ Xoá</button></div>
  </form><div class="bout" id="bout"></div></div>
  <h3>✍️ Bản nháp của bạn</h3><div class="card"><textarea class="feyn" id="bdraft" style="min-height:160px" placeholder="Viết lời giải thích như bạn sẽ nói (văn nói)…">${esc(get("bdraft", ""))}</textarea>
  <div class="stagebtn" style="justify-content:flex-start"><span class="hint" id="bcount"></span><button class="btn sm ghost" data-act="banal">🔍 Phân tích bản nháp</button></div></div></div>`;
}
function drawBuilder() {
  const tot = Math.max(1, +B.min || 2) * 60, F = bFill(B), ps = bPrompts(B), T = ["Tìm móc câu, so sánh, hiểu lầm", "AI đóng vai người nghe", "Góp ý bản nháp"];
  $("#bout").innerHTML = `<div class="card"><b>🗺️ Khung lời giải thích · ${B.min} phút</b><div class="skel">${STEPS.map((s, i) => `<div style="animation-delay:${i * .05}s"><div class="sh"><b>${i + 1}. ${s[0]}</b><span>~${Math.max(5, Math.round(tot * s[1] / 5) * 5)}s</span></div><small>${esc(F[i])}</small></div>`).join("")}</div>
  ${ps.map((p, i) => `<h4><span class="n">${i + 1}</span>${T[i]}</h4>${prBox(p)}`).join("")}</div>`;
  mountPR($("#bout")); bCount();
}
function bCount() { const d = $("#bdraft"); if (!d) return; const n = (d.value.match(/[\p{L}\p{N}]+/gu) || []).length; $("#bcount").textContent = n ? `${n} tiếng · thử đọc to bằng đồng hồ xem có vừa ${B.min} phút không` : ""; }
function readB() { const f = $("#bf"); if (!f) return; const fd = new FormData(f); ["c", "aud", "know", "min", "ex", "mis"].forEach(k => B[k] = fd.get(k)); B.min = Math.max(1, Math.min(20, +B.min || 2)); put("builder", B); }

/* ================= thử thách 30 ngày ================= */
function renderChallenge() {
  const C = CH(), n = nCh(), today = C.start ? Math.min(30, Math.max(1, dayNum() - dayNum(new Date(C.start + "T00:00:00")) + 1)) : null;
  const next = CHALLENGE.findIndex((_, i) => !C.done[i + 1]) + 1;
  return `<div class="view"><div class="kicker">🔥 Thử thách</div><h1 style="margin:.2em 0">Thử thách 30 ngày nói chuyện cuốn hút</h1>
  <p class="lead">Mỗi ngày một bài tập 5–10 phút. Không cần hoàn hảo, chỉ cần làm đều. Lỡ một ngày thì làm tiếp ngày sau, đừng bỏ.</p>
  <div class="stats"><div><b>${n}/30</b><small>ngày đã xong</small></div><div><b>🔥 ${chStreak()}</b><small>ngày liên tiếp</small></div><div><b>${today ? "Ngày " + today : "—"}</b><small>${C.start ? "kể từ " + new Date(C.start + "T00:00:00").toLocaleDateString("vi-VN") : "chưa bắt đầu"}</small></div><div><b>${next > 0 ? next : "🎉"}</b><small>${next > 0 ? "bài tiếp theo" : "đã hoàn thành!"}</small></div></div>
  <div class="bar" style="height:10px;margin:0 0 14px"><i style="width:${n / 30 * 100}%"></i></div>
  ${C.start ? "" : `<div class="card" style="text-align:center"><p style="margin-top:0">Bắt đầu hôm nay? Bài 1 chỉ mất 3 phút.</p><button class="btn acc" data-act="chstart">🔥 Bắt đầu thử thách</button></div>`}
  <div class="chgrid">${CHALLENGE.map((c, i) => { const d = i + 1, done = !!C.done[d]; return `<div class="chd ${done ? "done" : ""} ${d === next ? "next" : ""}"><div class="chn"><span>Ngày ${d}</span>${d === next ? "<em>👉 tiếp theo</em>" : ""}</div><p>${esc(c[0])}</p><div class="tlinks" style="margin:0">${c[1] ? `<a href="#/room/${c[1]}">🎤 Luyện</a>` : ""}<a href="#/l/${c[2]}">📖 Bài ${c[2] + 1}</a><button data-act="chdone" data-d="${d}" class="${done ? "okk" : ""}">${done ? "✓ Đã xong" : "Đánh dấu xong"}</button></div></div>`; }).join("")}</div>
  ${C.start ? `<p style="margin-top:14px"><button class="btn sm ghost" data-act="chreset">↺ Làm lại từ đầu</button></p>` : ""}</div>`;
}

/* ================= điều hướng ================= */
function route() {
  QZ = null; if (RM_.phase === "prep" || RM_.phase === "talk") roomStop(true);
  const parts = (location.hash || "#/").slice(2).split("/"), r = parts[0] || "", a = decodeURIComponent(parts[1] || "");
  const v = $("#view"); $("#side").classList.remove("open"); setNav(r);
  let cur = null, title = "Nói chuyện cuốn hút";
  if (r === "l" && LESSONS.some(l => String(l.id) === a)) { cur = +a; v.innerHTML = renderLesson(cur); initWidgets(v); startQuiz(cur); title = `Bài ${cur + 1}. ${LESSONS[cur].t} – Nói chuyện cuốn hút`; }
  else if (r === "room") { v.innerHTML = renderRoom(a); drawStage(); title = "Phòng luyện nói – Nói chuyện cuốn hút"; }
  else if (r === "analyze") { v.innerHTML = renderAnalyze(); drawAnalyze(); title = "Phân tích bài nói – Nói chuyện cuốn hút"; }
  else if (r === "builder") { v.innerHTML = renderBuilder(); drawBuilder(); title = "Bộ dựng lời giải thích – Nói chuyện cuốn hút"; }
  else if (r === "challenge") { v.innerHTML = renderChallenge(); title = "Thử thách 30 ngày – Nói chuyện cuốn hút"; }
  else { v.innerHTML = renderHome(); }
  document.title = title; renderSide(cur);
  window.scrollTo(0, 0);
}
const rerender = () => { const y = scrollY; route(); scrollTo(0, y); };
function sure(b, label) { if (b.dataset.sure) return true; b.dataset.sure = 1; const o = b.textContent; b.textContent = label; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = o; } }, 3000); return false; }
document.addEventListener("click", e => {
  const a = e.target.closest("[data-act]");
  if (a) {
    const act = a.dataset.act;
    if (act === "menu") $("#side").classList.toggle("open");
    if (act === "theme") setTheme(!document.body.classList.contains("dark"));
    if (act === "copy") copyText(a.closest(".pr").dataset.p, a);
    if (act === "requiz") { startQuiz(QZ.id); $("#qbox").scrollIntoView({ behavior: RM ? "auto" : "smooth" }); }
    if (act === "rnew") { RM_.phase = "idle"; roomTopic(); drawStage(); }
    if (act === "rgo") { RM_.phase = "prep"; RM_.end = performance.now() + 15000; drawStage(); clearInterval(RM_.tm); RM_.tm = setInterval(roomTick, 200); }
    if (act === "rtalk") roomTalk();
    if (act === "rstop") roomStop();
    if (act === "ranal") { const t = $("#rtx").value; put("antext", t); put("adur", RM_.secs || ""); location.hash = "#/analyze"; }
    if (act === "rsave") { const t = $("#rtx") ? $("#rtx").value : "", A = t.trim() ? analyze(t, RM_.secs) : null, L = ROOMLOG(); L.push({ d: dayNum(), cat: RM_.topicCat || RM_.cat, topic: RM_.topic, secs: RM_.secs, fill: A ? A.strong + A.weak : null, rate: RM_.rate || null }); put("room", L.slice(-200)); toast("Đã lưu lượt luyện"); RM_.phase = "idle"; roomTopic(); rerender(); }
    if (act === "asample") { $("#atx").value = SAMPLE; $("#adur").value = 40; drawAnalyze(); }
    if (act === "aclr") { $("#atx").value = ""; $("#adur").value = ""; drawAnalyze(); }
    if (act === "arate") { const A = analyze($("#atx").value, +$("#adur").value); if (A.rate) { const h = get("rates", []); h.push(A.rate); put("rates", h.slice(-20)); toast("Đã lưu tốc độ " + A.rate + " tiếng/phút"); } }
    if (act === "bex") { B = Object.assign({}, BEX); put("builder", B); rerender(); }
    if (act === "breset") { B = Object.assign({}, BDEF); put("builder", B); rerender(); }
    if (act === "banal") { put("antext", $("#bdraft").value); put("adur", ""); location.hash = "#/analyze"; }
    if (act === "chstart") { const C = CH(); const d = new Date(); C.start = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); put("ch", C); rerender(); }
    if (act === "chdone") { const C = CH(), d = +a.dataset.d; if (C.done[d]) delete C.done[d]; else { C.done[d] = dayNum(); if (!C.start) { const t = new Date(); C.start = new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 10); } } put("ch", C); if (Object.keys(C.done).length === 30) confetti(); else if (C.done[d]) toast("Tuyệt! 🔥 " + chStreak() + " ngày liên tiếp"); rerender(); }
    if (act === "chreset") { if (sure(a, "Bấm lần nữa để xoá tiến độ")) { put("ch", { start: "", done: {} }); rerender(); } }
    return;
  }
  const rc = e.target.closest("[data-rc]"); if (rc) { RM_.cat = rc.dataset.rc; $$("[data-rc]").forEach(b => b.classList.toggle("on", b === rc)); if (RM_.phase === "idle" || RM_.phase === "done") { RM_.phase = "idle"; roomTopic(); drawStage(); } return; }
  const rd = e.target.closest("[data-rd]"); if (rd) { RM_.dur = +rd.dataset.rd; $$("[data-rd]").forEach(b => b.classList.toggle("on", b === rd)); return; }
  const rr = e.target.closest("[data-rr]"); if (rr) { RM_.rate = +rr.dataset.rr; $$("[data-rr]").forEach(b => b.classList.toggle("on", b === rr)); return; }
  const o = e.target.closest(".opt[data-q]"); if (o) return answer(+o.dataset.q, +o.dataset.o);
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "atx" || t.id === "adur") drawAnalyze();
  if (t.closest("#bf")) { readB(); drawBuilder(); }
  if (t.id === "bdraft") { put("bdraft", t.value); bCount(); }
});
document.addEventListener("change", e => { if (e.target.id === "rrec") RM_.rec = e.target.checked; if (e.target.id === "rstt") RM_.stt = e.target.checked; });
function setTheme(d) { document.body.classList.toggle("dark", d); $("#themeBtn").textContent = d ? "☀️" : "🌙"; put("dark", d); const m = $(".side .mtools [data-act=theme]"); if (m) m.textContent = d ? "☀️ Sáng" : "🌙 Tối"; }
setTheme(get("dark", false));
window.addEventListener("hashchange", route);
window.addEventListener("storage", e => { if (e.key && e.key.startsWith(P)) QS = get("quiz", {}); });
route();
