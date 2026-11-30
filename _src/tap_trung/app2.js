SRC.white = v => loopNoise("white", .35 * v);
/* ================= khung ================= */
function renderSide(cur) {
  const n = LESSONS.filter(l => passed(l.id)).length, L = LAB();
  $("#side").innerHTML = `<div class="mtools"><a class="btn sm ghost" href="#/">🏠 Trang chủ</a><button class="btn sm ghost" data-act="theme">${document.body.classList.contains("dark") ? "☀️ Sáng" : "🌙 Tối"}</button></div>
  <div class="overall">Đã qua <b>${n}/${LESSONS.length}</b> bài (quiz ≥ 70%)<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div>
  <h4>Luyện tập</h4><a href="#/lab" class="${cur === "lab" ? "on" : ""}"><span class="num">🎧</span>Phòng luyện<span class="sc">cấp ${realMax()}/8</span></a><a href="#/mix" class="${cur === "mix" ? "on" : ""}"><span class="num">⏱️</span>Phiên tập trung<span class="sc">${FOC().length}</span></a><a href="#/plan" class="${cur === "plan" ? "on" : ""}"><span class="num">🗓️</span>Lộ trình 4 tuần<span class="sc">${nPl()}/28</span></a><a href="#/log" class="${cur === "log" ? "on" : ""}"><span class="num">📈</span>Tiến độ & biểu đồ<span class="sc">${L.runs.length}</span></a>
  ${PARTS.map(([ic, name, ids]) => `<h4>${ic} ${name}</h4>${ids.map(i => { const l = LESSONS[i]; return `<a href="#/l/${l.id}" class="${passed(l.id) ? "done" : ""} ${cur === l.id ? "on" : ""}"><span class="num">${passed(l.id) ? "✓" : l.id + 1}</span><span>${l.t}</span>${QS[l.id] != null ? `<span class="sc">${QS[l.id]}%</span>` : ""}</a>`; }).join("")}`).join("")}
  <h4>Khoá liên quan</h4><a href="../tam_ly_hoc/tam_ly_hoc_hanh_vi.html"><span class="num">🧠</span>Tâm lý học hành vi</a><a href="../hoc_cung_ai/hoc_cung_ai.html"><span class="num">🧑‍🏫</span>Học cùng AI</a>`;
  const on = $(".side a.on"), sd = $("#side"); if (!on) sd.scrollTop = 0; else if (innerWidth > 900 && (on.offsetTop > sd.scrollTop + sd.clientHeight - 60 || on.offsetTop < sd.scrollTop)) sd.scrollTop = on.offsetTop - 120;
}
const setNav = r => $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.r === r));

/* ================= trang chủ ================= */
function renderHome() {
  const n = LESSONS.filter(l => passed(l.id)).length, last = get("last", null), nx = LESSONS.find(l => !passed(l.id));
  const go = last != null && !passed(last) ? last : nx ? nx.id : 0, L = LAB(), fm = FOC().reduce((a, f) => a + (f.min || 0), 0);
  return `<div class="view"><section class="hero"><div><div class="kicker">Kỹ năng · Học tập + đi làm · 24 bài + phòng luyện</div>
  <h1>Tập trung <em>giữa tiếng ồn</em></h1>
  <p class="lead">Hiểu vì sao tiếng ồn, nhất là tiếng người nói, kéo bạn đi; sắp xếp môi trường và cách làm việc cho đúng; rồi luyện chịu nhiễu tăng dần qua 8 cấp âm thanh tạo ngay trên trang, có đo mức nền và theo dõi tiến bộ.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn acc" href="#/l/${go}">${n ? "Học tiếp" : "Bắt đầu"} · Bài ${go + 1}</a><a class="btn ghost" href="#/lab">🎧 Vào phòng luyện</a></div>
  <div class="stats" style="margin-top:18px"><div><b>${n}/${LESSONS.length}</b><small>bài đã qua</small></div><div><b>${realMax()}/8</b><small>cấp đã mở</small></div><div><b>${L.runs.length}</b><small>lượt đo</small></div><div><b>${fm}</b><small>phút tập trung</small></div><div><b>${nPl()}/28</b><small>ngày lộ trình</small></div></div></div>
  <div class="orbit" aria-hidden="true"><div class="ring1"></div><div class="ring2"></div><div class="ring3"></div><div class="core">🎯</div><span class="o o1">🗣️</span><span class="o o2">🔔</span><span class="o o3">🛵</span><span class="o o4">☕</span><span class="o o5">⌨️</span></div></section>
  <h3>Luyện tập</h3><div class="tools">
  <a class="tool" href="#/lab"><div class="ic">🎧</div><b>Phòng luyện</b><small>8 cấp tiếng ồn × 5 bài đo: SART, Flanker, trừ 7, nhớ dãy số, đọc hiểu</small></a>
  <a class="tool" href="#/mix"><div class="ic">⏱️</div><b>Phiên tập trung</b><small>Âm nền che tiếng ồn hoặc luyện với việc thật, hẹn giờ, đếm số lần bị kéo đi</small></a>
  <a class="tool" href="#/plan"><div class="ic">🗓️</div><b>Lộ trình 4 tuần</b><small>Mỗi ngày một nhiệm vụ 10–30 phút</small></a>
  <a class="tool" href="#/log"><div class="ic">📈</div><b>Tiến độ</b><small>Mức nền, % theo từng cấp, biểu đồ</small></a></div>
  ${PARTS.map(([ic, name, ids]) => `<h3>${ic} ${name}</h3><div class="lgrid">${ids.map(i => { const l = LESSONS[i]; return `<a class="lcard ${passed(l.id) ? "done" : ""}" href="#/l/${l.id}"><span class="st">${passed(l.id) ? "✓ " + QS[l.id] + "%" : QS[l.id] != null ? QS[l.id] + "%" : "Bài " + (l.id + 1)}</span><div class="ic">${l.icon}</div><b>${l.t}</b><small>${l.s}</small></a>`; }).join("")}</div>`).join("")}
  <p class="more" style="margin-top:28px">Nội dung khoa học được kiểm tra với các tổng hợp nghiên cứu (meta-analysis) và nghiên cứu lặp lại khi có. Khoá không thay thế tư vấn y tế; nếu bạn nghi ngờ mình có ADHD, rối loạn giấc ngủ hay vấn đề thính giác, hãy gặp chuyên gia.</p></div>`;
}

/* ================= bài học + quiz ================= */
function renderLesson(id) {
  const l = LESSONS[id]; put("last", id);
  const pv = LESSONS[id - 1], nx = LESSONS[id + 1], part = PARTS.find(p => p[2].includes(id));
  return `<div class="view"><div class="lhead"><div class="kicker">${l.icon} Bài ${id + 1}/${LESSONS.length} · ${part[1]}</div><h1>${l.t}</h1></div>${l.html}
  <section class="qbox" id="qbox"></section>
  <div class="pager">${pv ? `<a class="btn ghost" href="#/l/${pv.id}">← ${pv.t}</a>` : "<span></span>"}${nx ? `<a class="btn" href="#/l/${nx.id}">${nx.t} →</a>` : `<a class="btn acc" href="#/plan">🗓️ Xem lộ trình 4 tuần</a>`}</div></div>`;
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

/* ================= widget trong bài ================= */
let WT = []; /* hẹn giờ của widget, xoá khi đổi trang */
const wlater = (fn, ms) => { const id = setTimeout(fn, ms); WT.push(id); return id; };
function clearWidgets() { WT.forEach(clearTimeout); WT = []; cancelAnimationFrame(WG_RAF); }
let WG_RAF = 0;
function initWidgets(root) { $$(".wg", root).forEach(el => { const f = WG[el.dataset.wg]; if (f) f(el); }); }
function syl(t, vow, f0, d, g, dest) {
  const c = AU.ctx, o = c.createOscillator(); o.type = "sawtooth"; o.frequency.setValueAtTime(f0, t);
  const f1 = c.createBiquadFilter(), f2 = c.createBiquadFilter(); f1.type = f2.type = "bandpass"; f1.Q.value = 7; f2.Q.value = 9; f1.frequency.value = vow[0]; f2.frequency.value = vow[1];
  const e = c.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + .02); e.gain.setValueAtTime(g, t + d * .7); e.gain.linearRampToValueAtTime(0, t + d);
  o.connect(f1); o.connect(f2); f1.connect(e); f2.connect(e); e.connect(dest || AU.master); o.start(t); o.stop(t + d + .05);
}
const WG = {
  mw(el) {
    const H = get("mw", []);
    el.innerHTML = `<div class="wt">🧪 Bắt quả tang tâm trí · 60 giây</div><p class="hint" style="margin-top:0">Nhìn vào chấm tròn và chú ý vào hơi thở (hoặc đếm hơi thở 1→10 rồi lại từ 1). Mỗi khi <b>nhận ra</b> mình đang nghĩ chuyện khác, bấm nút (hoặc phím Space) rồi quay về hơi thở.</p>
    <div class="mwbox"><div class="ring big" id="mwr" style="--p:100"><b>60</b></div><div><button class="btn acc" data-act="mwgo" id="mwgo">▶ Bắt đầu</button> <button class="btn ghost" data-act="mwhit" id="mwhit" disabled>🧠 Mình vừa trôi đi (<span id="mwn">0</span>)</button><p class="hint" id="mwres">${H.length ? "Các lần trước: " + H.slice(-5).map(x => x + " lần").join(" · ") : ""}</p></div></div>`;
  },
  ise(el) {
    el.innerHTML = `<div class="wt">🔊 Nghe thử: âm lặp lại vs âm thay đổi</div><p class="hint" style="margin-top:0">Ba mẫu âm, mỗi mẫu 6 giây, âm lượng nhỏ. Hãy vừa nghe vừa thử nhẩm thầm dãy “7 – 2 – 9 – 4 – 1 – 8 – 3” theo đúng thứ tự. Mẫu nào làm bạn khó nhẩm nhất?</p>
    <div class="chips"><button data-act="ise" data-k="0">🔁 Một âm lặp lại “a a a a”</button><button data-act="ise" data-k="1">🔀 Chuỗi âm thay đổi “a i u e o”</button><button data-act="ise" data-k="2" ${HAS_TTS ? "" : "disabled"}>🗣️ Câu nói rõ lời${HAS_TTS ? "" : " (trình duyệt không hỗ trợ)"}</button><button data-act="isestop">⏹ Dừng</button></div>
    <p class="hint">Đa số người thấy chuỗi thay đổi và câu nói rõ lời gây khó hơn hẳn, dù độ to tương đương. Muốn đo thật: làm bài <a href="#/lab">Nhớ dãy số</a> ở cấp 1 và cấp 7.</p>`;
  },
  colors(el) {
    el.innerHTML = `<div class="wt">🎨 Tiếng ồn trắng · hồng · nâu</div><p class="hint" style="margin-top:0">Bấm để nghe (âm lượng nhỏ). Cột bên dưới minh hoạ năng lượng ở các dải tần: trắng đều mọi tần số nên nghe chói; hồng và nâu dồn năng lượng về âm trầm nên êm hơn.</p>
    <div class="chips"><button data-act="ncol" data-k="white">⚪ Trắng</button><button data-act="ncol" data-k="pink">🩷 Hồng</button><button data-act="ncol" data-k="brown">🟤 Nâu</button><button data-act="isestop">⏹ Dừng</button></div>
    <div class="spec" id="spec">${Array.from({ length: 10 }, (_, i) => `<i style="height:60%"></i>`).join("")}</div><div class="spec-l"><span>trầm</span><span>cao</span></div>`;
  },
  span(el) {
    el.innerHTML = `<div class="wt">🔢 Thử sức chứa trí nhớ ngắn hạn</div><p class="hint" style="margin-top:0">Các chữ số hiện từng cái một. Gõ lại đúng thứ tự. Bắt đầu với 4 số, đúng thì thêm 1 số, sai 2 lần ở cùng độ dài thì dừng.</p>
    <div class="spbox" id="spbox"><button class="btn acc" data-act="spgo">▶ Bắt đầu</button>${get("span", 0) ? `<p class="hint">Kỷ lục của bạn: <b>${get("span", 0)}</b> chữ số</p>` : ""}</div>`;
  },
  switch(el) {
    el.innerHTML = `<div class="wt">🔀 Đo chi phí chuyển việc của chính bạn</div><p class="hint" style="margin-top:0">Ba vòng, mỗi vòng bấm 12 ô theo thứ tự: <b>A</b> số 1→12, <b>B</b> chữ A→L, <b>C</b> xen kẽ 1→A→2→B→…→6→F. So sánh thời gian vòng C với trung bình A và B.</p>
    <div id="swbox"><button class="btn acc" data-act="swgo" data-r="0">▶ Vòng A: 1 → 12</button></div>`;
  },
  audit(el) {
    const S = get("audit", {}), items = AUDIT;
    el.innerHTML = `<div class="wt">📋 Kiểm kê: nơi bạn học/làm thường có những âm nào?</div><div class="audit">${items.map((it, i) => `<label><input type="checkbox" data-au="${i}" ${S[i] ? "checked" : ""}> ${it[0]}</label>`).join("")}</div><div id="auout"></div>`;
    drawAudit();
  },
  ii(el) {
    el.innerHTML = `<div class="wt">✍️ Viết kế hoạch Nếu… thì… của bạn</div>
    <div class="chips scroll">${II_EX.map((x, i) => `<button data-act="iiex" data-i="${i}">${esc(x[0].slice(0, 34))}…</button>`).join("")}</div>
    <div class="iif"><label>Nếu… <input id="iiif" placeholder="tình huống cụ thể: thời điểm, nơi chốn, tín hiệu"></label><label>thì mình sẽ… <input id="iithen" placeholder="một hành động nhỏ, rõ ràng"></label><button class="btn acc sm" data-act="iiadd">+ Thêm</button></div><div id="iilist"></div>`;
    drawII();
  },
  breathe(el) {
    el.innerHTML = `<div class="wt">🌬️ Thở chậm 2 phút: hít 4 giây, thở ra 6 giây</div><div class="brbox"><div class="brc" id="brc"><span id="brt">Sẵn sàng</span></div><div><button class="btn acc" data-act="brgo" id="brgo">▶ Bắt đầu</button><p class="hint">Mỗi khi tâm trí trôi đi, nhận ra và quay về với vòng tròn. Đó là một “lần tập”.</p></div></div>`;
  },
  sleep(el) {
    const w = get("wake", "06:30");
    el.innerHTML = `<div class="wt">🛏️ Tính giờ đi ngủ</div><label class="slider-row">Mình cần dậy lúc <input type="time" id="wake" value="${w}"></label><div id="slout"></div>`;
    drawSleep();
  },
  plan(el) {
    const M = get("me", {});
    el.innerHTML = `<div class="wt">🧭 Kế hoạch tập trung của tôi</div><div class="pf">${ME_F.map(([k, lb, ph]) => `<label>${lb}<textarea data-me="${k}" rows="2" placeholder="${esc(ph)}">${esc(M[k] || "")}</textarea></label>`).join("")}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn acc sm" data-act="mecopy">📋 Chép kế hoạch</button><button class="btn ghost sm" data-act="meprint">🖨️ In</button><button class="btn ghost sm" data-act="meex">Điền ví dụ</button></div><pre class="meout" id="meout"></pre>`;
    drawMe();
  },
  myth(el) {
    el.innerHTML = `<div class="mythg">${MYTHS.map((m, i) => `<div class="myth" id="my${i}"><p>${esc(m[0])}</p><div class="chips"><button data-act="my" data-i="${i}" data-v="0">❌ Lầm tưởng</button><button data-act="my" data-i="${i}" data-v="1">✅ Sự thật</button></div><div class="myr"></div></div>`).join("")}</div><p class="hint" id="myscore"></p>`;
  }
};
const AUDIT = [
 ["🗣️ Người nói chuyện gần (bạn cùng phòng, đồng nghiệp, bàn bên)", "Đây là loại gây phân tâm nhất cho việc đọc/viết. Thử: đổi chỗ xa hơn hoặc quay lưng lại → nút tai → âm che nhỏ (bài 8). Thoả thuận giờ yên tĩnh."],
 ["📺 TV, loa, nhạc người khác bật", "Loại bỏ trước: nhờ vặn nhỏ, đóng cửa. Nhạc có lời của người khác rất khó che; nên đổi chỗ cho việc khó."],
 ["🔔 Thông báo điện thoại / máy tính", "Loại bỏ hoàn toàn trong phiên tập trung: chế độ Tập trung, tắt thông báo chat desktop (bài 9)."],
 ["🛵 Xe cộ, còi ngoài đường", "Đóng cửa sổ phía đường; tiếng nâu hoặc ANC chặn tốt âm trầm; còi ngắt quãng khó quen → luyện cấp 4."],
 ["🏗️ Công trình, khoan, đập", "Rất khó che. Tránh theo giờ (công trình thường nghỉ trưa, tối) hoặc đổi chỗ; nút tai cho lúc cần."],
 ["❄️ Máy lạnh, quạt, tủ lạnh (ồn đều)", "Thường không đáng lo: ồn đều dễ quen, còn che bớt các âm khác. Chỉ xử lý nếu thấy khó chịu."],
 ["⌨️ Bàn phím, chuột, lật giấy", "Âm nhỏ, ngắt quãng; âm nền đều nhỏ thường che được."],
 ["🍽️ Tiếng ăn uống, nhai, sột soạt", "Nếu bạn phản ứng rất mạnh với loại âm này, đọc phần misophonia ở bài 22. Tai nghe + âm nền giúp nhiều."],
 ["🐶 Thú cưng, trẻ con chơi đùa", "Khó đoán, giật chú ý. Tránh theo giờ, thoả thuận với người nhà, chọn việc nhẹ cho lúc này."],
 ["🧠 Chính suy nghĩ của mình (lo lắng, nhớ việc khác)", "Không phải âm thanh nhưng tác động tương tự: bãi đỗ ý nghĩ (bài 13), viết ra lo lắng (bài 22)."]
];
function drawAudit() {
  const o = $("#auout"); if (!o) return; const S = get("audit", {}), sel = AUDIT.filter((_, i) => S[i]);
  o.innerHTML = sel.length ? `<div class="aures">${sel.map(x => `<div><b>${x[0]}</b><br><small>${x[1]}</small></div>`).join("")}</div>` : `<p class="hint">Đánh dấu các âm bạn thường gặp để xem gợi ý theo thứ bậc.</p>`;
}
const II_EX = [["ăn tối xong và dọn bàn", "mở file bài tập và làm câu đầu tiên trong 5 phút"], ["bàn bên bắt đầu nói chuyện to", "đeo nút tai, bật tiếng hồng nhỏ và đọc lại câu cuối"], ["muốn cầm điện thoại lên kiểm tra", "viết điều cần kiểm tra vào bãi đỗ ý nghĩ"], ["đồng nghiệp hỏi khi mình đang làm dở", "nói “đợi mình 30 giây”, ghi một dòng chỗ dừng"], ["đọc hết trang mà không nhớ gì", "quay lại đoạn cuối còn nhớ và tự hỏi “đoạn này trả lời câu hỏi gì?”"], ["tới 22h30", "đặt điện thoại ngoài phòng và chuẩn bị đi ngủ"]];
function drawII() {
  const o = $("#iilist"); if (!o) return; const L = get("ii", []);
  o.innerHTML = L.length ? `<ol class="iil">${L.map((x, i) => `<li><b>Nếu</b> ${esc(x[0])}, <b>thì</b> mình sẽ ${esc(x[1])}. <button class="x" data-act="iidel" data-i="${i}" title="Xoá">✕</button></li>`).join("")}</ol><button class="btn ghost sm" data-act="iicopy">📋 Chép danh sách</button>` : `<p class="hint">Chưa có kế hoạch nào. Bấm một ví dụ ở trên để điền nhanh, rồi sửa cho hợp với bạn.</p>`;
}
function drawSleep() {
  const o = $("#slout"), w = $("#wake"); if (!o || !w || !w.value) return; put("wake", w.value);
  const [h, m] = w.value.split(":").map(Number), t = h * 60 + m, f = x => { x = ((x % 1440) + 1440) % 1440; return String(Math.floor(x / 60)).padStart(2, "0") + ":" + String(x % 60).padStart(2, "0"); };
  o.innerHTML = `<div class="stats" style="grid-template-columns:repeat(4,1fr)"><div><b>${f(t - 9 * 60 - 15)}</b><small>lên giường để ngủ ~9 giờ</small></div><div><b>${f(t - 8 * 60 - 15)}</b><small>lên giường để ngủ ~8 giờ</small></div><div><b>${f(t - 7 * 60 - 15)}</b><small>muộn nhất (~7 giờ)</small></div><div class="warn"><b>${f(t - 7 * 60 - 15 - 8 * 60)}</b><small>nên dừng cà phê/trà đặc sau giờ này</small></div></div><p class="hint">Đã cộng khoảng 15 phút để chìm vào giấc ngủ. Mỗi người cần lượng ngủ khác nhau; mốc khuyến nghị cho người lớn là ít nhất 7 giờ.</p>`;
}
const ME_F = [["place", "📍 Nơi mình hay học/làm & nguồn ồn chính", "VD: phòng ký túc xá, bạn cùng phòng hay gọi video buổi tối"], ["quiet", "🤫 Việc cần chỗ yên (làm ở đâu, lúc nào)", "VD: giải đề, viết luận → thư viện tầng 3, 7h–9h sáng"], ["noisy", "☕ Việc làm được ở chỗ ồn", "VD: flashcard, định dạng slide, trả lời email"], ["phone", "📱 Thiết lập điện thoại", "VD: chế độ Tập trung 8h–11h, máy để trong cặp, xem tin lúc 11h/16h"], ["sound", "🎧 Âm nền & âm lượng của mình", "VD: tiếng nâu, âm lượng 30%, chỉ đủ để không nghe rõ chữ"], ["block", "⏱️ Khối thời gian & cách nghỉ", "VD: 40 phút / 8 phút, nghỉ thì đi lại, không lướt video"], ["ifthen", "✍️ Kế hoạch Nếu… thì…", "VD: Nếu bàn bên nói to, thì mình đeo nút tai và đọc lại câu cuối"], ["anchor", "⚓ Câu neo để quay về", "VD: “Quay lại. Câu hỏi đang là gì?”"], ["sleep", "😴 Giờ ngủ – giờ dậy", "VD: 23h – 6h30, cà phê trước 14h"], ["train", "📈 Lịch luyện", "VD: Phòng luyện 10 phút thứ 2-4-6, đo lại cấp 1 đầu mỗi tháng"]];
const ME_EX = { place: "Phòng ký túc xá 4 người; buổi tối bạn cùng phòng hay gọi video, xem phim không đeo tai nghe.", quiet: "Giải đề, đọc paper, viết báo cáo → thư viện tầng 3 từ 7h–10h sáng hoặc phòng tự học.", noisy: "Flashcard từ vựng, làm slide, định dạng tài liệu, trả lời tin nhắn nhóm.", phone: "Chế độ Tập trung 7h–11h và 14h–17h; điện thoại để trong cặp; xem tin nhắn lúc 11h, 17h.", sound: "Tiếng nâu, âm lượng trang 30%, chỉ vừa đủ để không nghe rõ chữ người nói.", block: "40 phút làm / 8 phút nghỉ; nghỉ thì đứng dậy đi lại, uống nước.", ifthen: "Nếu bạn cùng phòng gọi video, thì mình đeo nút tai + bật tiếng nâu và chuyển sang việc ở danh sách ồn.", anchor: "“Quay lại. Câu cuối mình vừa viết là gì?”", sleep: "23h – 6h30; không uống cà phê sau 14h.", train: "Phòng luyện 10 phút tối thứ 2-4-6; đo lại cấp 1 vào ngày 1 hằng tháng." };
function meText() { const M = get("me", {}); return "KẾ HOẠCH TẬP TRUNG CỦA TÔI\n\n" + ME_F.map(([k, lb]) => lb.replace(/^\S+\s/, "") + ":\n  " + (M[k] || "…")).join("\n\n"); }
function drawMe() { const o = $("#meout"); if (o) o.textContent = meText(); }
