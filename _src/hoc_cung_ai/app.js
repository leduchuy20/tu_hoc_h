"use strict";
/* ================= tiện ích ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const P = "hca:";
const get = (k, d) => { try { const v = localStorage.getItem(P + k); return v === null ? d : (JSON.parse(v) ?? d); } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dayNum = d => { d = d || new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1800); }
function confetti() {
  if (RM) return; const c = document.createElement("canvas"); c.width = innerWidth; c.height = innerHeight; c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:99"; document.body.appendChild(c);
  const x = c.getContext("2d"), cols = ["#c2410c", "#2563eb", "#15924a", "#7c3aed", "#eab308"], ps = Array.from({ length: 110 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -12 - 3, r: Math.random() * 6, s: 6 + Math.random() * 6, c: cols[Math.random() * 5 | 0] }));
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
let QS = get("quiz", {}), FAV = get("fav", {}), FIX = get("fix", {});
const passed = id => (QS[id] ?? -1) >= 70;
const fixDone = j => !!(FIX[j] && FIX[j].s != null), nFix = () => FIXES.filter((_, j) => fixDone(j)).length;
const LOG = () => get("log", []), DEP = () => get("dep", []);
function streak() {
  const days = new Set(LOG().map(e => e.d)); let s = 0, t = dayNum();
  if (!days.has(t)) t--; while (days.has(t)) { s++; t--; } return s;
}

/* ================= chấm prompt: 7 mảnh của prompt học tập ================= */
const GR = [
  { k: "role", n: "Vai gia sư", re: /\b(ban la|dong vai|vai tro|you are|act as)\b|gia su|giam khao|ban tro chuyen/, tip: "Giao vai: “Bạn là gia sư [môn] kiên nhẫn…”." },
  { k: "goal", n: "Mục tiêu học", re: /(muc tieu|toi (dang|muon|can) (hoc|hieu|on|luyen)|de toi (hieu|nho|tu)|buoi nay|toi hoc|i want to learn|toi thi|on thi)/, tip: "Buổi này bạn muốn hiểu / làm được gì?" },
  { k: "level", n: "Trình độ", re: /(trinh do|da biet|chua biet|chua hieu|sinh vien nam|lop \d|\b(a2|b1|b2|c1)\b|moi hoc|nen tang|level|hay nham)/, tip: "Nói bạn đã biết gì, chưa biết gì, đang ở mức nào." },
  { k: "method", n: "Cách dạy", re: /(dung dua|khong dua|khong kem|dung viet|khong viet lai|goi y|tung buoc|tung cau|1 cau|mot cau|hoi toi|cho toi (tu|thu)|de toi tu|chua dua|chua viet|ma loi)/, tip: "Dặn: không đưa đáp án ngay, gợi ý từng bậc, hỏi tôi từng câu." },
  { k: "src", n: "Tài liệu / bài của bạn", re: /(\[dan|tai lieu|ghi chu|giao trinh|sgk|bai (cua toi|toi tu)|toi tu viet|toi da thu|doan van|cau tra loi cua toi|loi giai thich cua toi|code|chi dua tren)/, tip: "Đưa tài liệu, ghi chú hoặc bài làm của chính bạn." },
  { k: "fmt", n: "Định dạng", re: /(bang|dang bang|danh sach|cot|\d+ (cau|the|y|muc|vi du|collocation|bai)|toi da|moi (the|cau|muc|tieu chi)|≤|tron)/, tip: "Bao nhiêu câu, dạng bảng hay danh sách, độ dài." },
  { k: "check", n: "Tự kiểm tra", re: /(tu kiem tra|kiem tra|cham|tom tat (lai|bang loi)|tu giai thich|tu sua|tu dat|tu phan loai|tu nho|cau hoi (tu kiem tra|kiem tra)|on lai|quiz|flashcard)/, tip: "Thêm bước bạn phải tự trả lời / tự tóm tắt / tự sửa." }
];
const GB = [
  { k: "one", n: "Hỏi từng câu một", re: /(tung cau|moi lan (chi )?(hoi )?1|mot cau mot lan|cho toi tra loi)/, tip: "“Mỗi lần chỉ hỏi 1 câu, chờ tôi trả lời.”" },
  { k: "ghost", n: "Không nhờ làm hộ", re: /^(?![\s\S]*(viet (ho|giup toi mot|cho toi mot doan)|lam ho|giai ho|write .* for me))/, tip: "Tránh “viết hộ / làm hộ / giải hộ”: hãy đưa bài của bạn để AI góp ý." }
];
function grade(text) { const t = norm(text), h = {}; GR.concat(GB).forEach(g => h[g.k] = g.re.test(t)); if (!text.trim()) h.ghost = false; return { h, s: GR.filter(g => h[g.k]).length, w: text.trim() ? text.trim().split(/\s+/).length : 0 }; }
function gradeHTML(r, brief) {
  const s = r.s, msg = !r.w ? "Dán hoặc gõ prompt để chấm." : s >= 6 ? "Rất tốt: AI sẽ dạy bạn, không chỉ trả lời." : s >= 4 ? "Khá ổn, thêm các mảnh còn thiếu để AI dạy đúng cách." : "AI sẽ chỉ trả lời, bạn sẽ học được ít.";
  return `<div class="gscore"><div class="ring" style="--p:${s / 7 * 100}"><b>${s}/7</b></div><div><b>${msg}</b>${r.w && !r.h.ghost ? `<br><small class="hint" style="color:var(--bad)">⚠️ Prompt có vẻ nhờ AI làm hộ.</small>` : ""}</div></div>
  ${brief ? "" : `<div class="glist">${GR.map((g, i) => `<div class="${r.h[g.k] ? "y" : "n"}" style="animation-delay:${i * .04}s"><span class="i">${r.h[g.k] ? "✅" : "➕"}</span><div><b>${i + 1}. ${g.n}</b>${r.h[g.k] ? "" : `<small>${g.tip}</small>`}</div></div>`).join("")}
  ${GB.map(g => `<div class="${r.h[g.k] ? "y" : ""}"><span class="i">${r.h[g.k] ? "⭐" : "☆"}</span><div><b>Điểm cộng · ${g.n}</b>${r.h[g.k] ? "" : `<small>${g.tip}</small>`}</div></div>`).join("")}</div>
  <p class="hint" style="margin-top:8px">Máy chấm chỉ dò từ khoá, không hiểu nghĩa. Prompt nối tiếp trong cùng cuộc trò chuyện thường điểm thấp hơn vì AI đã có bối cảnh.</p>`}`;
}

/* ================= khung ================= */
function renderSide(cur) {
  const n = LESSONS.filter(l => passed(l.id)).length, d = DEP();
  $("#side").innerHTML = `<div class="mtools"><a class="btn sm ghost" href="#/">🏠 Trang chủ</a><button class="btn sm ghost" data-act="theme">${document.body.classList.contains("dark") ? "☀️ Sáng" : "🌙 Tối"}</button></div>
  <div class="overall">Đã qua <b>${n}/${LESSONS.length}</b> bài (quiz ≥ 70%)<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div>
  <h4>Bài học</h4>${LESSONS.map(l => `<a href="#/l/${l.id}" class="${passed(l.id) ? "done" : ""} ${cur === l.id ? "on" : ""}"><span class="num">${passed(l.id) ? "✓" : l.id + 1}</span><span>${l.t}</span>${QS[l.id] != null ? `<span class="sc">${QS[l.id]}%</span>` : ""}</a>`).join("")}
  <h4>Công cụ</h4><a href="#/log"><span class="num">📓</span>Nhật ký học<span class="sc">🔥 ${streak()}</span></a><a href="#/check"><span class="num">🧭</span>Kiểm tra lệ thuộc AI${d.length ? `<span class="sc">${d[d.length - 1].s}%</span>` : ""}</a><a href="#/lib"><span class="num">📚</span>Thư viện mẫu prompt</a><a href="#/builder"><span class="num">🛠️</span>Bộ dựng prompt</a><a href="#/fix"><span class="num">🩹</span>Sửa prompt tệ → tốt<span class="sc">${nFix()}/${FIXES.length}</span></a><a href="#/grade"><span class="num">🔎</span>Chấm prompt của bạn</a>
  <h4>Khoá liên quan</h4><a href="../goc_tu.html"><span class="num">🧬</span>Gốc từ tiếng Anh</a><a href="../word_form/word_form.html"><span class="num">🔤</span>Word form</a><a href="../ngu_phap/ngu-phap-tieng-anh-A-Z.html"><span class="num">📘</span>Ngữ pháp A–Z</a><a href="../prompt_de_tai/prompt_de_tai.html"><span class="num">🔬</span>Prompt làm đề tài</a>`;
}
const setNav = r => $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.r === r));

/* ================= trang chủ ================= */
function renderHome() {
  const n = LESSONS.filter(l => passed(l.id)).length, last = get("last", null), nx = LESSONS.find(l => !passed(l.id));
  const go = last != null && !passed(last) ? last : nx ? nx.id : 0, L = LOG(), wk = L.filter(e => e.d > dayNum() - 7).reduce((s, e) => s + (+e.m || 0), 0);
  return `<div class="view"><section class="hero"><div><div class="kicker">Kỹ năng · Tiếng Anh · Chuyên ngành · Lập trình</div>
  <h1>Học <em>cùng</em> AI, không học <em>hộ</em></h1>
  <p class="lead">Biến Claude, ChatGPT, Gemini thành gia sư: tự giải thích, tự kiểm tra, luyện viết tiếng Anh, học code mà vẫn giữ kỹ năng. Dựa trên những gì khoa học về học tập đã chứng minh.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn acc" href="#/l/${go}">${n ? "Học tiếp" : "Bắt đầu"} · Bài ${go + 1}</a><a class="btn ghost" href="#/log">📓 Ghi nhật ký hôm nay</a></div>
  <div class="overall" style="margin:18px 0 0">Đã qua <b>${n}/${LESSONS.length}</b> bài · 🔥 chuỗi <b>${streak()}</b> ngày · tuần này <b>${wk}</b> phút học<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div></div>
  <div class="deck" aria-hidden="true"><div class="sl"><b>🩼 Hỏi kiểu nạng chống</b><p>“Overfitting là gì?”
→ đọc định nghĩa, thấy hiểu, 2 ngày sau quên.</p></div><div class="sl"><b>🧑‍🏫 Hỏi kiểu gia sư</b><p>“Hỏi tôi 2 câu trước khi giải thích. Đừng đưa đáp án. Cuối buổi để tôi tự tóm tắt.”</p></div><div class="sl"><b>✍️ Luyện viết</b><p>Tự viết → tự chấm rubric
AI gắn mã lỗi [G] [V] [C]
Tự sửa → bản 2 → sổ lỗi</p></div></div></section>
  <h3>Công cụ</h3><div class="tools">
  <a class="tool" href="#/log"><div class="ic">📓</div><b>Nhật ký học</b><small>Ghi mỗi buổi, xem chuỗi ngày và tỉ lệ “AI làm hộ”</small></a>
  <a class="tool" href="#/check"><div class="ic">🧭</div><b>Kiểm tra lệ thuộc AI</b><small>12 câu tự đánh giá, làm lại mỗi tháng</small></a>
  <a class="tool" href="#/builder"><div class="ic">🛠️</div><b>Bộ dựng prompt</b><small>Chọn môn & kiểu học → chuỗi prompt cho 1 buổi học</small></a>
  <a class="tool" href="#/lib"><div class="ic">📚</div><b>Thư viện mẫu</b><small>${TEMPLATES.length} prompt · <span style="text-decoration:underline">🩹 sửa prompt</span> · <span style="text-decoration:underline">🔎 chấm</span></small></a></div>
  <h3>Bài học</h3><div class="lgrid">${LESSONS.map(l => `<a class="lcard ${passed(l.id) ? "done" : ""}" href="#/l/${l.id}"><span class="st">${passed(l.id) ? "✓ " + QS[l.id] + "%" : QS[l.id] != null ? QS[l.id] + "%" : "Bài " + (l.id + 1)}</span><div class="ic">${l.icon}</div><b>${l.t}</b><small>${l.s}</small></a>`).join("")}</div></div>`;
}

/* ================= bài học + quiz ================= */
function renderLesson(id) {
  const l = LESSONS[id]; put("last", id);
  const pv = LESSONS[id - 1], nx = LESSONS[id + 1];
  return `<div class="view"><div class="lhead"><div class="kicker">${l.icon} Bài ${id + 1}/${LESSONS.length}</div><h1>${l.t}</h1></div>${l.html}
  <section class="qbox" id="qbox"></section>
  <div class="pager">${pv ? `<a class="btn ghost" href="#/l/${pv.id}">← ${pv.t}</a>` : "<span></span>"}${nx ? `<a class="btn" href="#/l/${nx.id}">${nx.t} →</a>` : `<a class="btn acc" href="#/log">📓 Mở nhật ký học</a>`}</div></div>`;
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
const LADDER = [["Hướng nghĩ", "Bài này giống dạng nào bạn từng gặp? Hãy nghĩ xem đại lượng nào không đổi."], ["Khái niệm cần dùng", "Bạn cần dùng công thức tổ hợp C(n, k) và quy tắc nhân."], ["Bước đầu tiên", "Trước hết chọn 2 bạn nữ từ 5 bạn nữ: có bao nhiêu cách?"], ["Gần như lời giải", "C(5,2) × C(4,1), rồi nhân lại. Bạn tự tính nhé."], ["Lời giải đầy đủ", "C(5,2) × C(4,1) = 10 × 4 = 40 cách."]];
const FEYN = { name: "overfitting", need: [["Mô hình học tốt trên tập train nhưng kém trên dữ liệu mới / tập test", /(train|huan luyen).*(test|kiem tra|du lieu moi|chua thay)|(test|du lieu moi).*(kem|te|thap|sai)/], ["Mô hình “học thuộc” cả nhiễu / chi tiết ngẫu nhiên", /(hoc thuoc|nho|thuoc long|nhieu|noise|chi tiet ngau nhien)/], ["Thường do mô hình quá phức tạp so với lượng dữ liệu", /(phuc tap|qua nhieu tham so|it du lieu|du lieu it|qua lon)/], ["Phát hiện bằng tập validation / đường loss train – val tách nhau", /(validation|val\b|tap kiem dinh|loss|duong cong|do thi)/], ["Cách giảm: thêm dữ liệu, regularization, dropout, early stopping, mô hình đơn giản hơn", /(regulari|dropout|early stop|dung som|them du lieu|tang du lieu|augment|don gian hon|giam do phuc tap|l1|l2)/]] };
const BLOOM = [["Nhớ", "Nêu lại thông tin", { gd: "Công thức cập nhật trọng số trong gradient descent là gì?", pp: "Thì hiện tại hoàn thành được cấu tạo thế nào?" }], ["Hiểu", "Giải thích bằng lời của mình", { gd: "Vì sao gradient descent đi ngược hướng gradient?", pp: "Vì sao “I have lost my keys” dùng hiện tại hoàn thành chứ không phải quá khứ đơn?" }], ["Vận dụng", "Dùng vào tình huống mới", { gd: "Với f(x) = x², x₀ = 3, learning rate 0.1: tính x sau 2 bước.", pp: "Viết 3 câu kể kinh nghiệm học tiếng Anh của bạn, dùng đúng hiện tại hoàn thành." }], ["Phân tích", "So sánh, tìm nguyên nhân", { gd: "Loss dao động mạnh và không giảm. Nguyên nhân có thể là gì?", pp: "So sánh: “I lived in Hue for 3 years” và “I have lived in Hue for 3 years”. Khác nghĩa thế nào?" }], ["Đánh giá", "Nhận xét, bảo vệ lựa chọn", { gd: "Bạn chọn learning rate cố định hay giảm dần cho bài toán này? Vì sao?", pp: "Đoạn văn này dùng thì có hợp lý không? Sửa và giải thích." }], ["Sáng tạo", "Tạo ra cái mới", { gd: "Thiết kế một thí nghiệm nhỏ cho thấy ảnh hưởng của learning rate.", pp: "Viết đoạn hội thoại 6 câu dùng tự nhiên cả hai thì." }]];
const FB = [["rewrite", "🔁 Viết lại hộ", "Yesterday I went to the library and borrowed three books.", "Bạn chép câu đúng, nhưng chưa nghĩ vì sao sai. Lần sau dễ sai lại.", "bad"], ["explain", "📝 Sửa + giải thích", "Yesterday I <s>go</s> <b>went</b> to the library and <s>borrow</s> <b>borrowed</b> three <s>book</s> <b>books</b>.<br><small>“Yesterday” → quá khứ đơn; “three” → danh từ số nhiều.</small>", "Tốt hơn: thấy được quy tắc. Nhưng bạn vẫn chỉ đọc.", "mid"], ["code", "🏷️ Mã lỗi, tự sửa", "Yesterday I go<sup>[G]</sup> to the library and borrow<sup>[G]</sup> three book<sup>[G]</sup>.<br><small>[G] = lỗi ngữ pháp. Gợi ý: để ý từ chỉ thời gian và số lượng.</small>", "Học nhiều nhất: bạn phải tự tìm quy tắc và tự sửa.", "good"]];
const RUB = [["Nội dung & ý", ["Lạc đề / thiếu ý", "Có ý nhưng sơ sài", "Ý rõ, có ví dụ", "Ý sâu, ví dụ thuyết phục"]], ["Mạch lạc & liên kết", ["Rời rạc", "Có thứ tự nhưng thiếu từ nối", "Mạch lạc, từ nối đúng", "Rất mạch lạc, liên kết tự nhiên"]], ["Từ vựng", ["Lặp từ, sai nhiều", "Đơn giản, vài lỗi", "Đa dạng, ít lỗi", "Chính xác, có collocation tốt"]], ["Ngữ pháp", ["Lỗi làm khó hiểu", "Nhiều lỗi nhưng hiểu được", "Ít lỗi, có câu phức", "Gần như không lỗi, câu đa dạng"]]];
const LEAN = [["Gặp lỗi lạ, dán traceback và hỏi “sửa giúp”, rồi chép code AI đưa vào.", 0, "Dựa: bạn không biết lỗi do đâu. Thử: “dạy tôi đọc lỗi này, đừng sửa ngay”."], ["Tự thử 15 phút, rồi hỏi AI “tôi nên tra khái niệm gì?”.", 1, "Học: bạn đã tự vật lộn và chỉ xin hướng."], ["Nhờ AI viết cả hàm, rồi gõ lại từng dòng, đổi tên biến và tự giải thích cho AI nghe.", 1, "Chấp nhận được khi học: gõ lại + giải thích lại buộc bạn hiểu."], ["Dùng AI hoàn thành bài tập có chấm điểm khi giảng viên không cho phép.", 0, "Dựa và vi phạm quy định. Không học được gì."], ["Làm xong bài, nhờ AI review và hỏi “có cách nào tốt hơn không, vì sao?”.", 1, "Học: AI mở rộng góc nhìn sau khi bạn đã tự làm."], ["Không hiểu thuật toán nên nhờ AI code, chạy ra đúng kết quả là nộp.", 0, "Dựa: có kết quả nhưng không có hiểu biết. Hội đồng / bài thi sẽ lộ ra."]];
const WG = {
  duo(el) {
    let m = "base";
    const draw = () => { el.innerHTML = `<div class="wt">🎭 Hỏi: “Có 5 bạn nữ và 4 bạn nam. Chọn 2 nữ và 1 nam có bao nhiêu cách?”</div><div class="chips"><button class="${m === "base" ? "on" : ""}" data-duo="base">🩼 AI trả lời ngay</button><button class="${m === "tutor" ? "on" : ""}" data-duo="tutor">🧑‍🏫 AI gia sư</button></div>
      <div class="chat">${m === "base" ? `<div class="bub ai">Số cách = C(5,2) × C(4,1) = 10 × 4 = <b>40 cách</b>.</div><div class="bub me">Ok cảm ơn 👍 <small>(chép vào vở)</small></div><div class="verdict bad">Bài tập xong trong 10 giây. Nhưng lần sau gặp dạng tương tự, bạn vẫn chưa biết bắt đầu từ đâu.</div>`
        : `<div class="bub ai">Trước khi tính: bạn cần chọn mấy nhóm người? Việc chọn nữ và chọn nam có ảnh hưởng lẫn nhau không?</div><div class="bub me">Hai nhóm, độc lập với nhau.</div><div class="bub ai">Đúng! Vậy chọn 2 nữ từ 5 nữ: thứ tự có quan trọng không? Bạn dùng công thức nào?</div><div class="bub me">Không quan trọng thứ tự… C(5,2) = 10.</div><div class="bub ai">Chính xác. Giờ tự làm phần nam và ghép lại nhé.</div><div class="verdict good">Chậm hơn, nhưng bạn tự đi đến đáp án và hiểu vì sao dùng tổ hợp + quy tắc nhân.</div>`}</div>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-duo]"); if (b) { m = b.dataset.duo; draw(); } });
    draw();
  },
  curve(el) {
    let rev = [1, 3, 7];
    const draw = () => {
      const W = 600, H = 190, D = 30, X = d => 30 + d / D * (W - 45), Y = r => 15 + (1 - r) * (H - 40);
      let pts = [], s = 1.2, last = 0; const rs = rev.slice().sort((a, b) => a - b);
      for (let d = 0; d <= D; d += .25) { const hit = rs.find(r => r > last && r <= d); if (hit) { last = hit; s *= 2.2; } pts.push([X(d), Y(Math.exp(-(d - last) / s))]); }
      const end = Math.exp(-(D - last) / s);
      el.innerHTML = `<div class="wt">📉 Đường cong quên (minh hoạ): bấm vào trục ngày để thêm / bỏ một lần ôn</div>
      <svg viewBox="0 0 ${W} ${H}" class="curve" role="img" aria-label="Đường cong quên"><line x1="30" y1="${H - 25}" x2="${W - 15}" y2="${H - 25}" class="ax"/><line x1="30" y1="10" x2="30" y2="${H - 25}" class="ax"/>
      <text x="34" y="20" class="lb">nhớ 100%</text><text x="${W - 60}" y="${H - 8}" class="lb">ngày ${D}</text>
      <polyline points="${pts.map(p => p.map(v => v.toFixed(1)).join(",")).join(" ")}" class="ln"/>
      ${rs.map(r => `<circle cx="${X(r)}" cy="${Y(1)}" r="6" class="dot"/><text x="${X(r) - 4}" y="${H - 10}" class="lb">${r}</text>`).join("")}
      <rect x="30" y="${H - 40}" width="${W - 45}" height="40" fill="transparent" class="hit" data-cv/></svg>
      <p class="hint" style="margin:4px 0 0">Ôn ${rs.length} lần (ngày ${rs.join(", ") || "—"}) → đến ngày ${D} còn nhớ khoảng <b>${Math.round(end * 100)}%</b>. Mỗi lần ôn, đường cong dốc chậm hơn: đó là lý do khoảng cách ôn có thể giãn dần.</p>
      <div class="chips"><button data-cvp="0">Không ôn</button><button data-cvp="1">Ôn dồn (ngày 1, 2, 3)</button><button data-cvp="2">Ôn giãn cách (1, 3, 7, 16)</button></div>`;
    };
    el.addEventListener("click", e => {
      const p = e.target.closest("[data-cvp]"); if (p) { rev = [[], [1, 2, 3], [1, 3, 7, 16]][+p.dataset.cvp]; draw(); return; }
      const h = e.target.closest("[data-cv]"); if (h) { const svg = h.ownerSVGElement, pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const x = pt.matrixTransform(svg.getScreenCTM().inverse()).x, d = Math.max(1, Math.min(29, Math.round((x - 30) / (600 - 45) * 30))); rev = rev.includes(d) ? rev.filter(v => v !== d) : rev.concat(d); draw(); }
    });
    draw();
  },
  ladder(el) {
    let lv = 0;
    const draw = () => { el.innerHTML = `<div class="wt">🪜 Bài: “Có 5 bạn nữ và 4 bạn nam. Chọn 2 nữ và 1 nam có bao nhiêu cách?”</div>
      <div class="ladder">${LADDER.map((s, i) => `<div class="rung ${i < lv ? "open" : ""} ${i === LADDER.length - 1 ? "last" : ""}"><b>Bậc ${i + 1} · ${s[0]}</b>${i < lv ? `<p>${s[1]}</p>` : ""}</div>`).join("")}</div>
      <div style="text-align:center;margin-top:10px">${lv < LADDER.length ? `<button class="btn sm ${lv === LADDER.length - 1 ? "ghost" : "acc"}" data-ld>${lv === LADDER.length - 1 ? "Xem lời giải (chỉ khi đã thử hết)" : "Xin gợi ý bậc " + (lv + 1)}</button>` : `<button class="btn sm ghost" data-ld0>↺ Làm lại</button>`}</div>
      <p class="hint" style="margin-top:8px">${lv === 0 ? "Mẹo: sau mỗi bậc, dừng lại và tự thử trước khi xin bậc tiếp." : lv < 4 ? `Bạn mới dùng ${lv}/5 bậc. Càng ít bậc, bạn càng tự làm được nhiều.` : lv === 4 ? "Bậc 4 gần như là lời giải rồi; nếu cần đến đây, hãy làm thêm 1 bài tương tự." : "Đã xem lời giải: hãy xin AI một bài tương tự và tự làm lại từ đầu."}</p>`; };
    el.addEventListener("click", e => { if (e.target.closest("[data-ld]")) { lv++; draw(); } if (e.target.closest("[data-ld0]")) { lv = 0; draw(); } });
    draw();
  },
  feynman(el) {
    const draw = (t = get("feyn", "")) => { const n = norm(t), hits = FEYN.need.map(([, re]) => re.test(n)), k = hits.filter(Boolean).length;
      return `<div class="wt">🗣️ Thử Feynman: giải thích “${FEYN.name}” bằng lời của bạn</div>
      <textarea class="feyn" data-fy placeholder="Ví dụ: Overfitting là khi mô hình…">${esc(t)}</textarea>
      <div class="meter">${hits.map(h => `<i class="${h ? "on" : ""}"></i>`).join("")}</div>
      <div class="glist">${FEYN.need.map(([s], i) => `<div class="${hits[i] ? "y" : "n"}"><span class="i">${hits[i] ? "✅" : "⬜"}</span><div>${hits[i] ? s : `<small>Ý ${i + 1}: ${t.trim() ? "chưa thấy trong lời giải thích" : "…"}</small>`}</div></div>`).join("")}</div>
      <p class="hint" style="margin-top:8px">${k === 5 ? "✅ Đủ 5 ý chính! Giờ dán lời giải thích vào prompt Feynman bên dưới để AI soát độ chính xác." : "Ô kiểm chỉ dò từ khoá để gợi ý ý còn thiếu (ý bị ẩn cho tới khi bạn viết ra). AI ở prompt bên dưới mới chấm được đúng / sai."}</p>`; };
    el.innerHTML = draw();
    el.addEventListener("input", e => { if (!e.target.matches("[data-fy]")) return; put("feyn", e.target.value); const pos = e.target.selectionStart; el.innerHTML = draw(e.target.value); const ta = $("[data-fy]", el); ta.focus(); ta.setSelectionRange(pos, pos); });
  },
  bloom(el) {
    let tp = "gd", on = 0;
    const draw = () => { el.innerHTML = `<div class="wt">🏔️ Thang Bloom: chọn chủ đề, bấm từng bậc</div><div class="chips"><button class="${tp === "gd" ? "on" : ""}" data-bt="gd">🖥️ Gradient descent</button><button class="${tp === "pp" ? "on" : ""}" data-bt="pp">🇬🇧 Present perfect</button></div>
      <div class="bloom">${BLOOM.map((b, i) => `<button class="bl ${i === on ? "on" : ""}" style="--i:${i}" data-bl="${i}"><b>${i + 1}. ${b[0]}</b><small>${b[1]}</small></button>`).join("")}</div>
      <div class="route-res"><b>${BLOOM[on][0]}:</b> ${BLOOM[on][2][tp]}</div>
      <p class="hint" style="margin-top:6px">Khi xin AI câu hỏi, hãy nói rõ muốn bao nhiêu câu ở mỗi mức: đừng để chỉ toàn câu “Nhớ”.</p>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-bt]"); if (b) { tp = b.dataset.bt; draw(); } const l = e.target.closest("[data-bl]"); if (l) { on = +l.dataset.bl; draw(); } });
    draw();
  },
  feedback(el) {
    let k = "code";
    const draw = () => { const f = FB.find(x => x[0] === k); el.innerHTML = `<div class="wt">✏️ Câu của bạn: “Yesterday I go to the library and borrow three book.”</div>
      <div class="chips">${FB.map(x => `<button class="${x[0] === k ? "on" : ""}" data-fb="${x[0]}">${x[1]}</button>`).join("")}</div>
      <div class="fbout">${f[2]}</div><div class="verdict ${f[4] === "good" ? "good" : f[4] === "bad" ? "bad" : ""}">${f[3]}</div>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-fb]"); if (b) { k = b.dataset.fb; draw(); } });
    draw();
  },
  rubric(el) {
    const sc = get("rub", [2, 2, 2, 2]);
    const prompt = () => `Chấm đoạn văn tiếng Anh dưới đây theo 4 tiêu chí, thang 1–4:
${RUB.map((r, i) => `- ${r[0]}: 1 = ${r[1][0]}; 2 = ${r[1][1]}; 3 = ${r[1][2]}; 4 = ${r[1][3]}.`).join("\n")}
Mỗi tiêu chí: điểm + 1 điểm mạnh + 1 điều cần sửa, có trích câu cụ thể. Gắn mã lỗi [G] [V] [C] [S] [P] vào câu sai, KHÔNG viết lại đoạn văn.
Tôi tự chấm: ${RUB.map((r, i) => r[0] + " " + sc[i]).join(", ")}. So sánh với chấm của bạn, tiêu chí nào lệch thì giải thích vì sao.
Đề bài: [đề]
Đoạn văn: [dán]`;
    const draw = () => { el.innerHTML = `<div class="wt">📋 Tự chấm đoạn văn của bạn trước (1–4)</div>
      <div class="rub">${RUB.map((r, i) => `<div class="rr"><b>${r[0]}</b><div class="rb">${r[1].map((d, j) => `<button class="${sc[i] === j + 1 ? "on" : ""}" data-rb="${i}" data-v="${j + 1}"><span>${j + 1}</span>${d}</button>`).join("")}</div></div>`).join("")}</div>
      <p class="hint" style="margin:8px 0 4px">Tổng tự chấm: <b>${sc.reduce((a, b) => a + b, 0)}/16</b>. Prompt bên dưới đã kèm rubric và điểm tự chấm của bạn:</p>${prBox(prompt())}`; mountPR(el); };
    el.addEventListener("click", e => { const b = e.target.closest("[data-rb]"); if (b) { sc[+b.dataset.rb] = +b.dataset.v; put("rub", sc); draw(); } });
    draw();
  },
  lean(el) {
    const ans = {};
    const draw = () => { const n = Object.keys(ans).length, ok = LEAN.filter((q, i) => ans[i] === q[1]).length;
      el.innerHTML = `<div class="wt">⚖️ Đang học hay đang dựa?</div><div class="rqs">${LEAN.map((q, i) => `<div class="rq ${ans[i] == null ? "" : ans[i] === q[1] ? "ok" : "no"}"><div>${esc(q[0])}</div>${ans[i] == null ? `<div class="chips" style="margin:6px 0 0"><button data-ln="${i}" data-v="1">📈 Đang học</button><button data-ln="${i}" data-v="0">🩼 Đang dựa</button></div>` : `<small>${ans[i] === q[1] ? "✅" : "❌"} ${esc(q[2])}</small>`}</div>`).join("")}</div>
      ${n === LEAN.length ? `<p class="tip" style="margin-top:10px">Bạn đúng <b>${ok}/${LEAN.length}</b>. Muốn biết thói quen thật của mình? Làm <a href="#/check">Kiểm tra mức lệ thuộc AI</a>.</p>` : ""}`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-ln]"); if (b) { ans[+b.dataset.ln] = +b.dataset.v; draw(); } });
    draw();
  }
};

/* ================= thư viện ================= */
let LF = { st: "", sit: "", q: "", fav: false };
function renderLib(st) {
  if (st && STAGES[st]) LF.st = st;
  return `<div class="view"><div class="kicker">📚 Thư viện</div><h1 style="margin:.2em 0">Mẫu prompt để học</h1>
  <p class="lead">${TEMPLATES.length} mẫu dùng được cho Claude, ChatGPT và Gemini, đều theo kiểu “AI dạy, bạn tự làm”. Phần tô vàng <span class="pr" style="display:inline;padding:0 4px;margin:0"><span class="ph">[như thế này]</span></span> là chỗ bạn điền; bấm <b>✏️ Điền</b> để điền ngay trên trang.</p>
  <div class="chips scroll" id="fst"><button data-fst="" class="${!LF.st ? "on" : ""}">Mọi giai đoạn</button>${Object.entries(STAGES).map(([k, v]) => `<button data-fst="${k}" class="${LF.st === k ? "on" : ""}">${v[0]} ${v[1]}</button>`).join("")}</div>
  <div class="chips scroll" id="fsit"><button data-fsit="" class="${!LF.sit ? "on" : ""}">Mọi môn</button>${Object.entries(SITS).map(([k, v]) => `<button data-fsit="${k}" class="${LF.sit === k ? "on" : ""}">${v[0]} ${v[1]}</button>`).join("")}<button data-ffav class="${LF.fav ? "on" : ""}">⭐ Đã lưu</button></div>
  <input class="search" id="lq" placeholder="Tìm mẫu… (ví dụ: flashcard, collocation, đệ quy)" value="${esc(LF.q)}">
  <div class="lib" id="lib"></div></div>`;
}
function drawLib() {
  const q = norm(LF.q.trim()), L = TEMPLATES.filter(t => (!LF.st || t.st === LF.st) && (!LF.sit || t.sit === LF.sit || t.sit === "all") && (!LF.fav || FAV[t.id]) && (!q || norm(t.t + " " + t.p).includes(q)));
  $("#lib").innerHTML = L.length ? L.map(t => `<div class="card tpl" data-tpl="${t.id}"><div class="tg"><span>${STAGES[t.st].join(" ")}</span><span>${SITS[t.sit].join(" ")}</span></div>
    <h4>${esc(t.t)}<button class="fav ${FAV[t.id] ? "on" : ""}" data-fav="${t.id}" title="Lưu mẫu">⭐</button></h4>${prBox(t.p)}
    <div><button class="btn sm ghost" data-fill="${t.id}">✏️ Điền chỗ trống</button></div><div class="fill" hidden></div></div>`).join("") : `<div class="empty">Không có mẫu nào khớp bộ lọc.</div>`;
  mountPR($("#lib"));
}
const phs = p => [...new Set((p.match(/\[[^\]\n]{1,80}\]/g) || []).filter(m => !isTag(m.slice(1, -1))))];
function openFill(id) {
  const card = $(`[data-tpl="${id}"]`), box = $(".fill", card), t = TEMPLATES.find(x => x.id === id);
  if (!box.hidden) { box.hidden = true; return; }
  const F = get("fillv", {}), ps = phs(t.p);
  box.innerHTML = ps.length ? ps.map((p, i) => `<label>${esc(p)}<input data-ph="${i}" value="${esc(F[p] || "")}" placeholder="${esc(p.slice(1, -1))}"></label>`).join("") : `<small class="hint">Mẫu này không có chỗ trống.</small>`;
  box.hidden = false; card.classList.add("open");
  const upd = () => { let s = t.p; const vals = get("fillv", {}); $$("input", box).forEach(inp => { const p = ps[+inp.dataset.ph], v = inp.value.trim(); vals[p] = inp.value; if (v) s = s.split(p).join(v); }); put("fillv", vals); $(".pr", card).dataset.p = s; mountPR(card); };
  box.oninput = upd; upd(); const f = $("input", box); if (f) f.focus();
}

/* ================= bộ dựng ================= */
const BDEF = { sub: "cn", topic: "", level: "", goal: "", min: 45, mode: "hieu", lang: "vi", src: "paste", one: true };
let B = Object.assign({}, BDEF, get("builder", {}));
const BEX = {
  cn: { topic: "overfitting và regularization trong Machine Learning", level: "sinh viên năm 3, đã biết hồi quy tuyến tính và chia train / test", goal: "tự giải thích được overfitting và chọn được cách giảm phù hợp", min: 45, mode: "hieu" },
  en: { topic: "viết đoạn văn nêu quan điểm về học trực tuyến", level: "B1, hay sai thì động từ và thiếu từ nối", goal: "viết đoạn 150 từ mạch lạc, ít lỗi ngữ pháp", min: 45, mode: "viet" },
  code: { topic: "đệ quy trong Python", level: "biết vòng lặp, hàm; chưa hiểu base case", goal: "tự viết được hàm đệ quy tính giai thừa, Fibonacci, tổ hợp", min: 60, mode: "code" }
};
const BSUB = { cn: "🖥️ Chuyên ngành", en: "🇬🇧 Tiếng Anh", code: "💻 Lập trình", khac: "📚 Môn khác" };
const BMODE = { hieu: "Hiểu khái niệm mới", on: "Ôn tập trước khi thi", viet: "Luyện viết tiếng Anh", tv: "Từ vựng & ngữ pháp", code: "Luyện code", doc: "Đọc tài liệu" };
function buildPrompts(b) {
  const v = (x, d) => (String(x || "").trim() || d), sub = { cn: "chuyên ngành", en: "tiếng Anh", code: "lập trình", khac: "môn học" }[b.sub];
  const one = b.one ? "\n- Mỗi lần chỉ hỏi 1 câu, chờ tôi trả lời." : "";
  const SRC = { paste: "Tài liệu / ghi chú của tôi sẽ dán bên dưới; chỉ dựa vào đó khi ra câu hỏi.\n[dán tài liệu]", att: "Tôi đính kèm tài liệu; chỉ dựa vào đó khi ra câu hỏi.", none: "Tôi chưa có tài liệu; nếu bạn đưa thông tin nào không chắc chắn, hãy nói rõ." }[b.src];
  const p1 = `Bạn là gia sư ${sub} kiên nhẫn. Tôi học ${v(b.topic, "[chủ đề]")}, trình độ hiện tại: ${v(b.level, "[đã biết gì / chưa biết gì]")}. Mục tiêu buổi ${b.min} phút này: ${v(b.goal, "[hiểu được / làm được gì]")}.
Cách dạy:
- Hỏi 2–3 câu ngắn để kiểm tra tôi đã biết gì trước khi dạy.
- KHÔNG đưa đáp án hay lời giải hoàn chỉnh khi tôi chưa thử; gợi ý từng bậc từ nhẹ đến rõ.${one}
- Khi tôi sai, chỉ ra chỗ sai và hỏi tiếp để tôi tự sửa.${b.lang === "en" ? "\n- Dùng tiếng Anh đơn giản; từ khó thì giải thích thêm bằng tiếng Việt." : "\n- Giữ thuật ngữ tiếng Anh bên cạnh tiếng Việt."}
${SRC}`;
  const M = {
    hieu: [`Giờ tôi sẽ tự giải thích lại phần vừa học như đang dạy bạn cùng lớp. Đừng khen chung chung: chỉ ra chỗ SAI, chỗ mơ hồ, ý quan trọng bị thiếu, rồi hỏi 1 câu vào phần yếu nhất. Chưa viết lại lời giải thích hộ tôi.\nLời giải thích của tôi: [dán]`, `Với khái niệm chính của buổi này, đưa 3 ví dụ đúng và 3 phản ví dụ, trộn lẫn, không ghi đáp án. Tôi tự phân loại xong bạn mới chấm.`],
    on: [`Tạo 8 câu tự kiểm tra trộn các phần (2 nhớ, 2 hiểu, 2 vận dụng, 2 phân tích), không kèm đáp án. Tôi trả lời xong bạn chấm từng câu đúng / gần đúng / sai, câu sai chỉ gợi ý để tôi tự sửa.`, `Dựa trên các câu tôi sai, lập lịch ôn đến ngày thi (còn [số] ngày): mỗi ngày ôn gì, có 1 buổi tự kiểm tra không AI trước ngày thi.`],
    viet: [`Đề bài: [đề]. Đây là dàn ý tôi tự lên: [dán]. Đừng viết đoạn văn. Hỏi tôi 3 câu giúp ý cụ thể hơn, chỉ ra ý lạc đề. Sau đó tôi tự viết.`, `Chấm đoạn văn tôi tự viết theo 4 tiêu chí 1–4 (Nội dung, Mạch lạc, Từ vựng, Ngữ pháp), mỗi tiêu chí 1 điểm mạnh + 1 điều cần sửa, gắn mã lỗi [G] [V] [C] [S] [P], KHÔNG viết lại. Tôi tự chấm: [điểm]. So sánh với chấm của bạn.\nĐoạn văn: [dán]`],
    tv: [`Với các từ / cấu trúc hôm nay: [danh sách], cho collocation, họ từ, 1 lỗi người Việt hay mắc. Rồi yêu cầu tôi tự đặt mỗi từ 1 câu và sửa bằng mã lỗi, chưa viết lại hộ.`, `Tạo 8 câu điền chỗ trống trộn lẫn các từ / cấu trúc trên, không kèm đáp án. Tôi điền xong bạn mới chấm và giải thích câu sai.`],
    code: [`Bài tập đầu tiên: [mô tả] (hoặc bạn ra 1 bài vừa sức). Tôi sẽ tự viết code. Đừng viết lời giải; khi tôi bí, cho gợi ý theo bậc: 1 hướng nghĩ, 2 khái niệm / hàm cần tra, 3 bước đầu tiên.`, `Đây là code tôi viết và lời giải thích của tôi: [dán]. Kiểm tra lời giải thích đúng / sai / thiếu, review code (lỗi, cách viết dễ đọc hơn), rồi cho 2 bài biến thể không kèm lời giải.`],
    doc: [`Tôi vừa đọc đoạn tài liệu trên và tự tóm tắt (không nhìn tài liệu): [dán]. So sánh: ý đúng, ý hiểu sai, ý bị thiếu, trích câu làm bằng chứng. Không viết lại tóm tắt hộ tôi.`, `Lập bảng thuật ngữ tiếng Anh trong đoạn tài liệu (Thuật ngữ | Nghĩa | Giải thích 1 câu | Câu gốc), rồi hỏi tôi 3 câu vận dụng.`]
  }[b.mode];
  const p4 = `Kết thúc buổi học. Yêu cầu tôi: (1) tóm tắt 3 ý chính bằng lời của mình, (2) nêu 1 điều còn chưa chắc. Sau khi tôi trả lời, sửa chỗ sai, cho 3 câu hỏi để tôi tự ôn vào ngày mai và gợi ý ngày ôn lại tiếp theo.`;
  return [p1, M[0], M[1], p4];
}
function renderBuilder() {
  const opt = (name, list) => list.map(([k, t]) => `<option value="${k}" ${String(B[name]) === k ? "selected" : ""}>${t}</option>`).join("");
  return `<div class="view" style="max-width:1180px"><div class="kicker">🛠️ Bộ dựng</div><h1 style="margin:.2em 0">Bộ dựng prompt cho một buổi học</h1>
  <p class="lead">Chọn môn và kiểu học, nhận <b>4 prompt</b> dùng nối tiếp trong một cuộc trò chuyện: mở đầu gia sư → học & tự làm → tự kiểm tra → tổng kết. Form được lưu tự động.</p>
  <div class="bgrid"><form class="card f" id="bf" onsubmit="return false">
    <div class="row"><label>Môn<select name="sub">${opt("sub", Object.entries(BSUB))}</select></label><label>Kiểu học<select name="mode">${opt("mode", Object.entries(BMODE))}</select></label></div>
    <label>Chủ đề buổi học<input name="topic" value="${esc(B.topic)}" placeholder="overfitting, thì hiện tại hoàn thành, đệ quy…"></label>
    <label>Trình độ hiện tại <small>đã biết gì, hay sai gì</small><input name="level" value="${esc(B.level)}" placeholder="sinh viên năm 3, đã biết…"></label>
    <label>Mục tiêu buổi này<input name="goal" value="${esc(B.goal)}" placeholder="tự giải thích được… / làm được…"></label>
    <div class="row"><label>Thời lượng (phút)<input name="min" type="number" min="10" max="240" value="${esc(B.min)}"></label><label>Ngôn ngữ trao đổi<select name="lang">${opt("lang", [["vi", "Tiếng Việt"], ["en", "English (đơn giản)"]])}</select></label></div>
    <label>Tài liệu<select name="src">${opt("src", [["paste", "Tôi sẽ dán tài liệu / ghi chú"], ["att", "Tôi đính kèm file"], ["none", "Chưa có tài liệu"]])}</select></label>
    <div class="checks"><label><input type="checkbox" name="one" ${B.one ? "checked" : ""}> Mỗi lần chỉ hỏi 1 câu</label></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" type="button" data-act="bex" data-k="cn">✨ Ví dụ ML</button><button class="btn sm ghost" type="button" data-act="bex" data-k="en">✨ Ví dụ viết tiếng Anh</button><button class="btn sm ghost" type="button" data-act="bex" data-k="code">✨ Ví dụ code</button><button class="btn sm ghost" type="button" data-act="breset">↺ Xoá</button></div>
  </form><div class="bout" id="bout"></div></div></div>`;
}
function drawBuilder() {
  const ps = buildPrompts(B), T = ["Mở đầu: gia sư chẩn đoán & dạy", "Học & tự làm", "Tự kiểm tra", "Tổng kết & hẹn ôn"], r = grade(ps[0] + "\n" + ps[1]);
  $("#bout").innerHTML = `<div class="card">${gradeHTML(r, true)}<div style="margin-top:10px"><button class="btn sm acc" data-act="ball">📋 Chép cả 4 prompt</button> <a class="btn sm ghost" href="#/log">📓 Ghi nhật ký sau buổi học</a></div>
  ${ps.map((p, i) => `<h4><span class="n">${i + 1}</span>${T[i]}</h4>${prBox(p)}`).join("")}
  <p class="hint">Gửi ① và học cùng AI đến khi xong phần mới, rồi gửi ②, ③. Cuối buổi gửi ④.</p></div>`;
  mountPR($("#bout"));
}
function readForm() { const f = $("#bf"); if (!f) return; const fd = new FormData(f); ["sub", "topic", "level", "goal", "min", "mode", "lang", "src"].forEach(k => { if (fd.has(k)) B[k] = fd.get(k); }); B.one = fd.has("one"); B.min = Math.max(10, +B.min || 45); put("builder", B); }

/* ================= nhật ký ================= */
const fmtDay = d => new Date(d * 86400000).toLocaleDateString("vi-VN", { weekday: "short", day: "numeric", month: "numeric" });
function renderLog() {
  const L = LOG(), t = dayNum(), wk = L.filter(e => e.d > t - 7), mins = wk.reduce((s, e) => s + (+e.m || 0), 0);
  const ai = L.flatMap(e => e.ai || []), ghost = ai.filter(a => a === "ghost").length, used = ai.filter(a => a !== "none").length;
  const ghostPct = used ? Math.round(ghost / used * 100) : 0, tq = L.reduce((s, e) => s + (+e.qt || 0), 0), tc = L.reduce((s, e) => s + (+e.qc || 0), 0);
  const per = {}; L.forEach(e => per[e.d] = (per[e.d] || 0) + (+e.m || 0));
  const open = L.filter(e => e.open && !e.closed).slice(-6).reverse();
  const D = get("logdraft", { sub: LOGSUB[0], m: 30, what: "", ai: [], qt: "", qc: "", open: "" });
  return `<div class="view"><div class="kicker">📓 Nhật ký</div><h1 style="margin:.2em 0">Nhật ký học với AI</h1>
  <p class="lead">Ghi 1 phút sau mỗi buổi học. Lâu dần bạn sẽ thấy mình học đều không, AI giúp kiểu gì, và có đang để AI làm hộ quá nhiều không.</p>
  <div class="stats"><div><b>🔥 ${streak()}</b><small>ngày liên tiếp</small></div><div><b>${mins}</b><small>phút trong 7 ngày</small></div><div><b>${L.length}</b><small>buổi đã ghi</small></div><div class="${ghostPct >= 25 ? "warn" : ""}"><b>${ghostPct}%</b><small>lần dùng AI là “làm hộ”</small></div><div><b>${tq ? Math.round(tc / tq * 100) + "%" : "—"}</b><small>tự kiểm tra đúng</small></div></div>
  <div class="heat" title="8 tuần gần nhất">${Array.from({ length: 56 }, (_, i) => { const d = t - 55 + i, m = per[d] || 0; return `<i class="h${m ? m < 20 ? 1 : m < 45 ? 2 : m < 90 ? 3 : 4 : 0}" title="${fmtDay(d)}: ${m} phút"></i>`; }).join("")}</div>
  ${ghostPct >= 25 && used >= 4 ? `<p class="note">⚠️ Khá nhiều lần bạn để AI làm hộ. Thử áp dụng thang gợi ý (<a href="#/l/2">Bài 3</a>) và quy tắc 15 phút (<a href="#/l/8">Bài 9</a>).</p>` : ""}
  <form class="card f" id="lf" onsubmit="return false"><h3 style="margin:0">✍️ Buổi học hôm nay</h3>
    <div class="row"><label>Môn<select name="sub">${LOGSUB.map(s => `<option ${D.sub === s ? "selected" : ""}>${s}</option>`).join("")}</select></label><label>Số phút<input name="m" type="number" min="1" max="600" value="${esc(D.m)}"></label></div>
    <label>Đã học gì<input name="what" value="${esc(D.what)}" placeholder="ví dụ: overfitting, 10 từ Oxford bài 12…"></label>
    <label>AI giúp kiểu gì <small>chọn nhiều</small></label><div class="chips" id="lai">${LOGAI.map(([k, t, bad]) => `<button type="button" class="${(D.ai || []).includes(k) ? "on" : ""} ${bad ? "badc" : ""}" data-lai="${k}">${t}</button>`).join("")}</div>
    <div class="row"><label>Tự kiểm tra: số câu<input name="qt" type="number" min="0" value="${esc(D.qt)}"></label><label>Số câu đúng (không AI)<input name="qc" type="number" min="0" value="${esc(D.qc)}"></label></div>
    <label>Điều còn chưa hiểu <small>sẽ hiện ở “Câu hỏi còn mở”</small><input name="open" value="${esc(D.open)}" placeholder="để trống nếu không có"></label>
    <div><button class="btn acc sm" data-act="logsave">💾 Lưu buổi học</button></div></form>
  ${open.length ? `<h3>❓ Câu hỏi còn mở</h3><div class="openq">${open.map(e => `<div class="card"><div><b>${esc(e.open)}</b><small class="hint"> · ${e.sub} · ${fmtDay(e.d)}</small></div><div class="tlinks" style="margin:6px 0 0"><button data-act="askopen" data-id="${e.id}">📋 Prompt hỏi gia sư</button><button data-act="closeopen" data-id="${e.id}">✓ Đã hiểu</button></div><div class="tpbox" data-open="${e.id}" hidden></div></div>`).join("")}</div>` : ""}
  <h3>📜 Các buổi gần đây</h3>${L.length ? `<div class="loglist">${L.slice().reverse().slice(0, 30).map(e => `<div class="le"><div class="ld">${fmtDay(e.d)}</div><div><b>${esc(e.sub)}</b> · ${e.m} phút${e.what ? " · " + esc(e.what) : ""}<br><small>${(e.ai || []).map(a => { const x = LOGAI.find(y => y[0] === a); return x ? `<span class="tagai ${x[2] ? "badc" : ""}">${x[1]}</span>` : ""; }).join(" ")}${+e.qt ? ` · tự kiểm tra ${e.qc || 0}/${e.qt}` : ""}</small></div><button class="del" data-act="logdel" data-id="${e.id}" title="Xoá">✕</button></div>`).join("")}</div>` : `<div class="empty">Chưa có buổi nào. Ghi buổi đầu tiên ở form bên trên nhé.</div>`}</div>`;
}
function logDraft() { const f = $("#lf"); if (!f) return null; const fd = new FormData(f); const d = get("logdraft", {}); return Object.assign(d, { sub: fd.get("sub"), m: fd.get("m"), what: fd.get("what"), qt: fd.get("qt"), qc: fd.get("qc"), open: fd.get("open"), ai: $$("#lai .on").map(b => b.dataset.lai) }); }

/* ================= kiểm tra lệ thuộc ================= */
function renderCheck() {
  const H = DEP(), A = get("depans", {}), done = DEPQ.every((_, i) => A[i] != null);
  const res = done ? depScore(A) : null;
  return `<div class="view"><div class="kicker">🧭 Tự đánh giá</div><h1 style="margin:.2em 0">Kiểm tra mức lệ thuộc AI</h1>
  <p class="lead">12 câu về thói quen dùng AI khi học. Trả lời thật lòng theo <b>tháng vừa qua</b>. Làm lại mỗi tháng để xem mình thay đổi thế nào.</p>
  <p class="more">Đây là bảng tự đánh giá để điều chỉnh thói quen, không phải thang đo khoa học chuẩn hoá. Điểm càng cao = càng tự chủ.</p>
  <div class="depq">${DEPQ.map((q, i) => `<div class="card dq ${A[i] != null ? "ans" : ""}"><div class="dqt"><span class="dg">${DEPG[q[0]][0]}</span>${i + 1}. ${esc(q[1])}</div><div class="chips">${DEPA.map((a, j) => `<button class="${A[i] === j ? "on" : ""}" data-dq="${i}" data-v="${j}">${a}</button>`).join("")}</div></div>`).join("")}</div>
  ${res ? `<div class="card depres"><div class="gscore"><div class="ring" style="--p:${res.s}"><b>${res.s}%</b></div><div><b>${res.lv[0]}</b><br><small class="hint">${res.lv[1]}</small></div></div>
    <div class="glist">${Object.entries(DEPG).map(([k, g]) => `<div class="${res.g[k] >= 67 ? "y" : "n"}"><span class="i">${g[0]}</span><div><b>${g[1]}: ${res.g[k]}%</b>${res.g[k] < 67 ? `<small>${DEPTIP[k]}</small>` : ""}</div></div>`).join("")}</div>
    <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm acc" data-act="depsave">💾 Lưu kết quả tháng này</button><button class="btn sm ghost" data-act="depclear">↺ Làm lại</button></div></div>` : `<p class="hint">Còn ${DEPQ.filter((_, i) => A[i] == null).length} câu chưa trả lời.</p>`}
  ${H.length ? `<h3>📈 Các lần trước</h3><div class="dephist">${H.slice(-8).map(h => `<div><i style="height:${Math.max(6, h.s)}%"></i><b>${h.s}%</b><small>${new Date(h.d * 86400000).toLocaleDateString("vi-VN", { month: "numeric", year: "2-digit" })}</small></div>`).join("")}</div>` : ""}</div>`;
}
function depScore(A) {
  const pts = (q, i) => q[2] ? A[i] : 3 - A[i], g = {};
  Object.keys(DEPG).forEach(k => { const qs = DEPQ.map((q, i) => [q, i]).filter(([q]) => q[0] === k); g[k] = Math.round(qs.reduce((s, [q, i]) => s + pts(q, i), 0) / (qs.length * 3) * 100); });
  const s = Math.round(DEPQ.reduce((t, q, i) => t + pts(q, i), 0) / (DEPQ.length * 3) * 100);
  const lv = s >= 80 ? ["🌳 Tự chủ", "Bạn dùng AI như một gia sư. Giữ thói quen này!"] : s >= 60 ? ["🌿 Cân bằng", "Nhìn chung ổn; xem nhóm nào dưới 67% để cải thiện."] : s >= 40 ? ["🌱 Bắt đầu dựa dẫm", "Một số thói quen đang để AI làm thay phần học. Chọn 1 nhóm để sửa trong tháng này."] : ["🍂 Lệ thuộc nhiều", "AI đang làm phần lớn việc học thay bạn. Bắt đầu từ quy tắc 15 phút và buổi “tắt AI” mỗi tuần."];
  return { s, g, lv };
}

/* ================= sửa prompt ================= */
function renderFix(i) {
  i = Math.max(0, Math.min(FIXES.length - 1, +i || 0)); const x = FIXES[i], st = FIX[i];
  return `<div class="view"><div class="kicker">🩹 Sửa prompt tệ → tốt</div><h1 style="margin:.2em 0">Bài ${i + 1}/${FIXES.length}</h1>
  <div class="fixnav">${FIXES.map((_, j) => `<a href="#/fix/${j}" class="${j === i ? "on" : ""} ${fixDone(j) ? "done" : ""}">${j + 1}</a>`).join("")}</div>
  <p><b>Bối cảnh:</b> ${esc(x.ctx)}</p><div class="badp">❌ ${esc(x.bad)}</div>
  <div class="step"><h3>① Prompt này mắc những lỗi nào?</h3><div class="isl" id="isl">${Object.entries(FIXKEYS).map(([k, t]) => `<label data-k="${k}"><input type="checkbox" value="${k}"> ${t}</label>`).join("")}</div>
  <button class="btn sm acc" data-act="fixcheck" data-i="${i}">Kiểm tra</button> <span id="fixres" class="hint"></span></div>
  <div class="step fixbox"><h3>② Viết lại prompt của bạn</h3><textarea id="fixw" placeholder="Viết lại prompt tốt hơn ở đây…">${esc(st && st.w || "")}</textarea><div id="fixg"></div></div>
  <div class="step"><button class="btn sm ghost" data-act="fixans">👀 Xem đáp án mẫu</button><div id="fixans" hidden><div class="card good" style="margin-top:12px"><b>✅ Một cách viết tốt</b>${prBox(x.good)}<small><b>Vì sao bản gốc tệ:</b> ${esc(x.why)}</small></div></div></div>
  <div class="pager">${i > 0 ? `<a class="btn ghost" href="#/fix/${i - 1}">← Bài ${i}</a>` : "<span></span>"}${i < FIXES.length - 1 ? `<a class="btn" href="#/fix/${i + 1}">Bài ${i + 2} →</a>` : `<a class="btn acc" href="#/grade">🔎 Chấm prompt của bạn</a>`}</div></div>`;
}
function fixCheck(i) {
  const x = FIXES[i], sel = new Set($$("#isl input:checked").map(c => c.value)); let hit = 0, fp = 0;
  $$("#isl label").forEach(l => { const k = l.dataset.k, real = x.is.includes(k), ch = sel.has(k); l.classList.remove("hit", "miss", "fp"); if (real && ch) { l.classList.add("hit"); hit++; } else if (real) l.classList.add("miss"); else if (ch) { l.classList.add("fp"); fp++; } });
  const pct = Math.max(0, Math.round((hit - fp) / x.is.length * 100));
  $("#fixres").innerHTML = `Đúng <b>${hit}/${x.is.length}</b> lỗi${fp ? `, chọn nhầm ${fp}` : ""}. <span style="color:var(--ok)">Xanh</span> = tìm đúng · <span style="color:var(--warn)">vàng</span> = còn sót · <span style="color:var(--bad)">đỏ</span> = không phải lỗi.`;
  const was = fixDone(i); FIX[i] = Object.assign(FIX[i] || {}, { s: Math.max(pct, (FIX[i] || {}).s || 0) }); put("fix", FIX); renderSide(null);
  $$(".fixnav a")[i].classList.add("done"); if (!was && nFix() === FIXES.length) confetti();
}

/* ================= chấm prompt ================= */
const GEX = { bad: "Giải thích overfitting cho tôi.", good: TEMPLATES[0].p.replace("[môn]", "Machine Learning").replace("[chủ đề]", "overfitting").replace("[đã biết gì / chưa biết gì]", "sinh viên năm 3, đã biết chia train / test, chưa hiểu overfitting").replace("[hiểu được / làm được gì]", "tự giải thích được overfitting và 3 cách giảm") + "\nTài liệu: slide bài giảng tôi dán bên dưới. [dán]" };
function renderGrade() {
  return `<div class="view"><div class="kicker">🔎 Chấm prompt</div><h1 style="margin:.2em 0">Prompt của bạn khiến AI dạy hay chỉ trả lời?</h1>
  <p class="lead">Dán prompt bạn định dùng khi học. Danh sách bên dưới cập nhật ngay khi bạn gõ.</p>
  <div class="card gradebox"><textarea id="gtx" placeholder="Dán prompt ở đây…">${esc(get("gtx", ""))}</textarea>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm ghost" data-act="gex" data-k="bad">Thử prompt tệ</button><button class="btn sm ghost" data-act="gex" data-k="good">Thử prompt tốt</button><button class="btn sm ghost" data-act="gclr">Xoá</button></div><div id="gout"></div></div></div>`;
}
const drawGrade = () => { const t = $("#gtx").value; put("gtx", t); $("#gout").innerHTML = gradeHTML(grade(t)); };

/* ================= điều hướng ================= */
function route() {
  QZ = null;
  const parts = (location.hash || "#/").slice(2).split("/"), r = parts[0] || "", a = decodeURIComponent(parts[1] || "");
  const v = $("#view"); $("#side").classList.remove("open"); setNav(r);
  let cur = null, title = "Học cùng AI";
  if (r === "l" && LESSONS.some(l => String(l.id) === a)) { cur = +a; v.innerHTML = renderLesson(cur); initWidgets(v); startQuiz(cur); title = `Bài ${cur + 1}. ${LESSONS[cur].t} – Học cùng AI`; }
  else if (r === "lib") { v.innerHTML = renderLib(a); drawLib(); title = "Thư viện mẫu – Học cùng AI"; }
  else if (r === "builder") { v.innerHTML = renderBuilder(); drawBuilder(); title = "Bộ dựng prompt – Học cùng AI"; }
  else if (r === "log") { v.innerHTML = renderLog(); title = "Nhật ký học – Học cùng AI"; }
  else if (r === "check") { v.innerHTML = renderCheck(); title = "Kiểm tra lệ thuộc AI – Học cùng AI"; }
  else if (r === "fix") { v.innerHTML = renderFix(a); mountPR(v); const w = $("#fixw"); if (w.value) $("#fixg").innerHTML = gradeHTML(grade(w.value), true); title = "Sửa prompt – Học cùng AI"; }
  else if (r === "grade") { v.innerHTML = renderGrade(); drawGrade(); title = "Chấm prompt – Học cùng AI"; }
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
    if (act === "bex") { const k = a.dataset.k; Object.assign(B, BEX[k], { sub: k === "en" ? "en" : k === "code" ? "code" : "cn" }); put("builder", B); rerender(); }
    if (act === "breset") { B = Object.assign({}, BDEF); put("builder", B); rerender(); }
    if (act === "ball") copyText(buildPrompts(B).map((p, i) => `===== Prompt ${i + 1} =====\n${p}`).join("\n\n"), a);
    if (act === "fixcheck") fixCheck(+a.dataset.i);
    if (act === "fixans") { const b = $("#fixans"); b.hidden = !b.hidden; }
    if (act === "gex") { $("#gtx").value = GEX[a.dataset.k]; drawGrade(); }
    if (act === "gclr") { $("#gtx").value = ""; drawGrade(); }
    if (act === "logsave") { const d = logDraft(); if (!(+d.m > 0)) { toast("Nhập số phút học"); return; } const L = LOG(); L.push({ id: Date.now().toString(36), d: dayNum(), sub: d.sub, m: +d.m, what: (d.what || "").trim(), ai: d.ai.length ? d.ai : ["none"], qt: +d.qt || 0, qc: Math.min(+d.qc || 0, +d.qt || 0), open: (d.open || "").trim() }); put("log", L); put("logdraft", { sub: d.sub, m: d.m, what: "", ai: [], qt: "", qc: "", open: "" }); const s = streak(); toast(`Đã lưu · 🔥 ${s} ngày`); if (s && s % 7 === 0) confetti(); rerender(); }
    if (act === "logdel") { if (sure(a, "?")) { put("log", LOG().filter(e => e.id !== a.dataset.id)); rerender(); } }
    if (act === "closeopen") { const L = LOG(); const e2 = L.find(x => x.id === a.dataset.id); if (e2) e2.closed = 1; put("log", L); toast("Tuyệt! Đã đánh dấu hiểu"); rerender(); }
    if (act === "askopen") { const e2 = LOG().find(x => x.id === a.dataset.id), box = $(`[data-open="${a.dataset.id}"]`); if (!box.hidden) { box.hidden = true; return; } box.innerHTML = prBox(`Bạn là gia sư ${e2.sub.toLowerCase()} kiên nhẫn. Lần trước tôi học ${e2.what || "[chủ đề]"} và còn chưa hiểu: “${e2.open}”.\nHỏi tôi 2 câu để xem tôi đang hiểu sai ở đâu, rồi giải thích theo cách khác (ví dụ đời thường + ví dụ trong môn). Đừng đưa toàn bộ lời giải ngay; cuối cùng để tôi tự giải thích lại và cho 2 câu tự kiểm tra.`); mountPR(box); box.hidden = false; }
    if (act === "depsave") { const r = depScore(get("depans", {})), H = DEP(), t = dayNum(); if (H.length && H[H.length - 1].d === t) H.pop(); H.push({ d: t, s: r.s, g: r.g }); put("dep", H); toast("Đã lưu kết quả"); rerender(); }
    if (act === "depclear") { put("depans", {}); rerender(); }
    return;
  }
  const lai = e.target.closest("[data-lai]"); if (lai) { const k = lai.dataset.lai; if (k === "none") $$("#lai .on").forEach(b => b.classList.remove("on")); else { const n = $('#lai [data-lai="none"]'); if (n) n.classList.remove("on"); } lai.classList.toggle("on"); put("logdraft", logDraft()); return; }
  const dq = e.target.closest("[data-dq]"); if (dq) { const A = get("depans", {}); A[dq.dataset.dq] = +dq.dataset.v; put("depans", A); rerender(); return; }
  const o = e.target.closest(".opt[data-q]"); if (o) return answer(+o.dataset.q, +o.dataset.o);
  const fs = e.target.closest("[data-fst]"); if (fs) { LF.st = fs.dataset.fst; $$("[data-fst]").forEach(b => b.classList.toggle("on", b === fs)); drawLib(); return; }
  const fi = e.target.closest("[data-fsit]"); if (fi) { LF.sit = fi.dataset.fsit; $$("[data-fsit]").forEach(b => b.classList.toggle("on", b === fi)); drawLib(); return; }
  if (e.target.closest("[data-ffav]")) { LF.fav = !LF.fav; e.target.closest("[data-ffav]").classList.toggle("on", LF.fav); drawLib(); return; }
  const fv = e.target.closest("[data-fav]"); if (fv) { const k = fv.dataset.fav; FAV[k] ? delete FAV[k] : FAV[k] = 1; put("fav", FAV); fv.classList.toggle("on", !!FAV[k]); toast(FAV[k] ? "Đã lưu mẫu ⭐" : "Đã bỏ lưu"); if (LF.fav) drawLib(); return; }
  const fl = e.target.closest("[data-fill]"); if (fl) return openFill(fl.dataset.fill);
});
document.addEventListener("input", e => {
  if (e.target.id === "lq") { LF.q = e.target.value; drawLib(); }
  if (e.target.id === "gtx") drawGrade();
  if (e.target.id === "fixw") { const i = +((location.hash.split("/")[2]) || 0); FIX[i] = Object.assign(FIX[i] || {}, { w: e.target.value }); put("fix", FIX); $("#fixg").innerHTML = e.target.value.trim() ? gradeHTML(grade(e.target.value), true) : ""; }
  if (e.target.closest("#bf")) { readForm(); drawBuilder(); }
  if (e.target.closest("#lf")) put("logdraft", logDraft());
});
document.addEventListener("change", e => { if (e.target.closest("#lf")) put("logdraft", logDraft()); });
function setTheme(d) { document.body.classList.toggle("dark", d); $("#themeBtn").textContent = d ? "☀️" : "🌙"; put("dark", d); const m = $(".side .mtools [data-act=theme]"); if (m) m.textContent = d ? "☀️ Sáng" : "🌙 Tối"; }
setTheme(get("dark", false));
window.addEventListener("hashchange", route);
window.addEventListener("storage", e => { if (e.key && e.key.startsWith(P)) { QS = get("quiz", {}); FIX = get("fix", {}); FAV = get("fav", {}); } });
route();
