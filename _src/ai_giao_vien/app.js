"use strict";
/* ================= tiện ích ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const P = "agv:";
const get = (k, d) => { try { const v = localStorage.getItem(P + k); return v === null ? d : (JSON.parse(v) ?? d); } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dayNum = d => { d = d || new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1800); }
function confetti() {
  if (RM) return; const c = document.createElement("canvas"); c.width = innerWidth; c.height = innerHeight; c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:99"; document.body.appendChild(c);
  const x = c.getContext("2d"), cols = ["#0369a1", "#f59e0b", "#15924a", "#e11d48", "#7c3aed"], ps = Array.from({ length: 110 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -12 - 3, r: Math.random() * 6, s: 6 + Math.random() * 6, c: cols[Math.random() * 5 | 0] }));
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
const CS = () => get("case", {}), nCase = () => CASES.filter(c => CS()[c.id] && CS()[c.id].pick != null).length;

/* ================= chấm prompt: 7 mảnh của prompt giáo viên ================= */
const GR = [
  { k: "role", n: "Vai trò", re: /\b(ban la|dong vai|vai tro|you are|act as)\b/, tip: "“Bạn là giáo viên [môn] THPT nhiều kinh nghiệm…”." },
  { k: "yccd", n: "Bài & YCCĐ", re: /(yccd|yeu cau can dat|\bbai[: ]|chu de|muc tieu|noi dung bai|cau lenh|vong lap|khai niem)/, tip: "Bài nào? Dán đúng yêu cầu cần đạt trong chương trình." },
  { k: "hs", n: "Học sinh", re: /(hoc sinh|lop \d|\d+ em|si so|trinh do|phu huynh|\bhs\d)/, tip: "Lớp mấy, sĩ số, trình độ, đặc điểm cần lưu ý." },
  { k: "ctx", n: "Bối cảnh lớp", re: /(\d+\s*(tiet|phut)|phong may|may chieu|thoi luong|\d+ may|cong van|\btiet\b|truc tiep|zalo|so lien lac)/, tip: "Thời lượng, thiết bị, hình thức (trên lớp / tin nhắn / họp…)." },
  { k: "src", n: "Tài liệu", re: /(\[dan|sgk|sach giao khoa|chuong trinh|bo sach|ma tran|rubric|bai lam|ghi chu|tai lieu|ke hoach|tin nhan)/, tip: "Dựa vào đâu: SGK, YCCĐ, ma trận, bài làm, ghi chú…" },
  { k: "fmt", n: "Định dạng", re: /(bang|dang bang|theo khung|phieu|a\)|4 buoc|toi da|\d+ chu|phien ban|\bcot\b|muc:|gom|trinh bay)/, tip: "Theo khung nào, dạng bảng gì, dài bao nhiêu." },
  { k: "check", n: "Tiêu chí / kiểm tra", re: /(kiem tra|soat|tieu chi|dap an|giai thich|khong (bia|them|quy ket|neu ten)|tong (dung|thoi gian)|gan voi|doi chieu|neu thieu|chi mo ta)/, tip: "Thế nào là đạt? Có yêu cầu đáp án, giải thích, đối chiếu YCCĐ không?" }
];
const GB = [
  { k: "ask", n: "Cho AI hỏi lại", re: /(hoi (toi|lai)|neu (chua ro|can them|thieu))/, tip: "“Nếu thiếu thông tin, hãy hỏi tôi trước.”" },
  { k: "anon", n: "Ẩn danh học sinh", re: /(an danh|\bhs\d|hs\[|khong neu ten|da xoa ho ten|toi se tu dien ten)/, tip: "Dùng mã HS01… thay họ tên khi có thông tin học sinh." }
];
function grade(text) { const t = norm(text), h = {}; GR.concat(GB).forEach(g => h[g.k] = g.re.test(t)); h.priv = /(ho ten|so dien thoai|ngay sinh)/.test(t) && !h.anon; return { h, s: GR.filter(g => h[g.k]).length, w: text.trim() ? text.trim().split(/\s+/).length : 0 }; }
function gradeHTML(r, brief) {
  const s = r.s, msg = !r.w ? "Dán hoặc gõ prompt để chấm." : s >= 6 ? "Rất đầy đủ. AI có đủ bối cảnh lớp học của bạn." : s >= 4 ? "Khá ổn, bổ sung các mảnh còn thiếu sẽ sát lớp học hơn." : "Còn thiếu nhiều bối cảnh, kết quả sẽ chung chung.";
  return `<div class="gscore"><div class="ring" style="--p:${s / 7 * 100}"><b>${s}/7</b></div><div><b>${msg}</b>${r.h.priv ? `<br><small class="hint" style="color:var(--bad)">⚠️ Prompt có vẻ chứa thông tin cá nhân học sinh.</small>` : ""}</div></div>
  ${brief ? "" : `<div class="glist">${GR.map((g, i) => `<div class="${r.h[g.k] ? "y" : "n"}" style="animation-delay:${i * .04}s"><span class="i">${r.h[g.k] ? "✅" : "➕"}</span><div><b>${i + 1}. ${g.n}</b>${r.h[g.k] ? "" : `<small>${g.tip}</small>`}</div></div>`).join("")}
  ${GB.map(g => `<div class="${r.h[g.k] ? "y" : ""}"><span class="i">${r.h[g.k] ? "⭐" : "☆"}</span><div><b>Điểm cộng · ${g.n}</b>${r.h[g.k] ? "" : `<small>${g.tip}</small>`}</div></div>`).join("")}</div>
  <p class="hint" style="margin-top:8px">Máy chấm chỉ dò từ khoá, không hiểu nghĩa. Prompt nối tiếp trong cùng cuộc trò chuyện thường điểm thấp hơn vì AI đã có bối cảnh.</p>`}`;
}

/* ================= khung ================= */
function renderSide(cur) {
  const n = LESSONS.filter(l => passed(l.id)).length;
  $("#side").innerHTML = `<div class="mtools"><a class="btn sm ghost" href="#/">🏠 Trang chủ</a><button class="btn sm ghost" data-act="theme">${document.body.classList.contains("dark") ? "☀️ Sáng" : "🌙 Tối"}</button></div>
  <div class="overall">Đã qua <b>${n}/${LESSONS.length}</b> bài (quiz ≥ 70%)<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div>
  <h4>Bài học</h4>${LESSONS.map(l => `<a href="#/l/${l.id}" class="${passed(l.id) ? "done" : ""} ${cur === l.id ? "on" : ""}"><span class="num">${passed(l.id) ? "✓" : l.id + 1}</span><span>${l.t}</span>${QS[l.id] != null ? `<span class="sc">${QS[l.id]}%</span>` : ""}</a>`).join("")}
  <h4>Công cụ</h4><a href="#/khbd"><span class="num">📝</span>Trợ lý soạn KHBD</a><a href="#/matrix"><span class="num">🧮</span>Ma trận đề</a><a href="#/case"><span class="num">🧭</span>Phòng tình huống<span class="sc">${nCase()}/${CASES.length}</span></a><a href="#/lib"><span class="num">📚</span>Thư viện mẫu prompt</a><a href="#/fix"><span class="num">🩹</span>Sửa prompt tệ → tốt<span class="sc">${nFix()}/${FIXES.length}</span></a><a href="#/grade"><span class="num">🔎</span>Chấm prompt của bạn</a>
  <h4>Khoá liên quan</h4><a href="../tam_ly_hoc/hieu_va_day_hoc_sinh_thcs.html"><span class="num">🏫</span>Hiểu & dạy HS THCS</a><a href="../tam_ly_hoc/tam_ly_hoc_hanh_vi.html"><span class="num">🧠</span>Tâm lý học hành vi</a><a href="../prompt_slide/prompt_slide.html"><span class="num">🎞️</span>Prompt tạo slide</a><a href="../hoc_cung_ai/hoc_cung_ai.html"><span class="num">🧑‍🎓</span>Học cùng AI</a>`;
}
const setNav = r => $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.r === r));

/* ================= trang chủ ================= */
function renderHome() {
  const n = LESSONS.filter(l => passed(l.id)).length, last = get("last", null), nx = LESSONS.find(l => !passed(l.id));
  const go = last != null && !passed(last) ? last : nx ? nx.id : 0;
  return `<div class="view"><section class="hero"><div><div class="kicker">Sư phạm · Tin học THPT · THCS · GDPT 2018</div>
  <h1><em>AI</em> cho giáo viên</h1>
  <p class="lead">Soạn kế hoạch bài dạy, ra đề theo ma trận, xây rubric, phân hoá nhiệm vụ, liên lạc phụ huynh và tập xử lý tình huống sư phạm cùng AI, an toàn với dữ liệu học sinh.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn acc" href="#/l/${go}">${n ? "Học tiếp" : "Bắt đầu"} · Bài ${go + 1}</a><a class="btn ghost" href="#/khbd">📝 Soạn KHBD ngay</a></div>
  <div class="overall" style="margin:18px 0 0">Đã qua <b>${n}/${LESSONS.length}</b> bài · tình huống <b>${nCase()}/${CASES.length}</b> · sửa <b>${nFix()}/${FIXES.length}</b> prompt tệ<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div></div>
  <div class="deck" aria-hidden="true"><div class="sl"><b>📝 KHBD</b><p>YCCĐ → mục tiêu
→ 4 hoạt động (10' · 40' · 25' · 15')
→ a) mục tiêu b) nội dung c) sản phẩm d) tổ chức</p></div><div class="sl"><b>🧮 Ma trận đề</b><p>Nhiều lựa chọn 3đ · Đúng–Sai 2đ
Trả lời ngắn 2đ · Tự luận 3đ
Biết 40% · Hiểu 30% · Vận dụng 30%</p></div><div class="sl"><b>🧭 Tình huống</b><p>“Phụ huynh nhắn tin lúc 22h phản đối điểm…”
→ AI đóng vai để bạn tập trả lời</p></div></div></section>
  <h3>Công cụ</h3><div class="tools">
  <a class="tool" href="#/khbd"><div class="ic">📝</div><b>Trợ lý soạn KHBD</b><small>Điền bài, YCCĐ, số tiết → phân bổ thời gian + 5 prompt</small></a>
  <a class="tool" href="#/matrix"><div class="ic">🧮</div><b>Ma trận đề</b><small>Chủ đề & số tiết → chia câu theo dạng, mức độ</small></a>
  <a class="tool" href="#/case"><div class="ic">🧭</div><b>Phòng tình huống</b><small>${CASES.length} tình huống THCS / THPT, chọn cách xử lý, tập với AI</small></a>
  <a class="tool" href="#/lib"><div class="ic">📚</div><b>Thư viện mẫu</b><small>${TEMPLATES.length} prompt · <span style="text-decoration:underline">🩹 sửa</span> · <span style="text-decoration:underline">🔎 chấm</span></small></a></div>
  <h3>Bài học</h3><div class="lgrid">${LESSONS.map(l => `<a class="lcard ${passed(l.id) ? "done" : ""}" href="#/l/${l.id}"><span class="st">${passed(l.id) ? "✓ " + QS[l.id] + "%" : QS[l.id] != null ? QS[l.id] + "%" : "Bài " + (l.id + 1)}</span><div class="ic">${l.icon}</div><b>${l.t}</b><small>${l.s}</small></a>`).join("")}</div></div>`;
}

/* ================= bài học + quiz ================= */
function renderLesson(id) {
  const l = LESSONS[id]; put("last", id);
  const pv = LESSONS[id - 1], nx = LESSONS[id + 1];
  return `<div class="view"><div class="lhead"><div class="kicker">${l.icon} Bài ${id + 1}/${LESSONS.length}</div><h1>${l.t}</h1></div>${l.html}
  <section class="qbox" id="qbox"></section>
  <div class="pager">${pv ? `<a class="btn ghost" href="#/l/${pv.id}">← ${pv.t}</a>` : "<span></span>"}${nx ? `<a class="btn" href="#/l/${nx.id}">${nx.t} →</a>` : `<a class="btn acc" href="#/case">🧭 Vào phòng tình huống</a>`}</div></div>`;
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
const SORT = [["Soạn nháp phiếu học tập cho bài vòng lặp", 0, "AI soạn nháp rất nhanh; bạn chỉnh cho vừa lớp."], ["Quyết định điểm tổng kết của một học sinh", 2, "Đánh giá và chịu trách nhiệm là của giáo viên."], ["Viết 20 câu trắc nghiệm theo ma trận đã có", 1, "AI viết nháp, bạn tự giải lại và chỉnh nhiễu, mức độ."], ["Đọc tin nhắn riêng tư của học sinh để “phân tích tâm lý”", 2, "Vi phạm quyền riêng tư; không đưa dữ liệu kiểu này vào AI."], ["Gợi ý 3 cách giải thích khác cho khái niệm khó", 0, "Việc AI làm rất tốt; bạn chọn cách hợp lớp."], ["Soạn tin nhắn mời phụ huynh họp", 0, "AI soạn, bạn kiểm tra thông tin ngày giờ."], ["Xử lý một học sinh có dấu hiệu tự gây hại", 2, "Báo ngay theo quy trình nhà trường, cần người có chuyên môn."], ["Xây rubric chấm sản phẩm dự án", 1, "AI đề xuất, bạn đối chiếu YCCĐ và thực tế lớp."]];
const SORTL = ["🤖 Giao AI soạn nháp", "🤝 Cùng làm", "🧑‍🏫 Giáo viên giữ"];
const ANAT = [
  ["role", "Bạn là giáo viên Tin học THPT nhiều kinh nghiệm dạy Python.", "giọng văn chung chung, ví dụ không đặc trưng môn Tin"],
  ["yccd", "Bài câu lệnh rẽ nhánh if, lớp 10. YCCĐ: [dán đúng YCCĐ].", "AI tự đoán mục tiêu, dễ lệch chương trình"],
  ["hs", "Lớp 40 em, khoảng 1/3 chưa từng lập trình.", "hoạt động quá khó hoặc quá dễ so với lớp thật"],
  ["ctx", "2 tiết, phòng máy 20 máy (2 em/máy), có máy chiếu.", "hoạt động không chạy được với số máy và thời gian thật"],
  ["src", "Bám nội dung SGK tôi dán dưới đây.", "ví dụ, thuật ngữ khác sách học sinh đang dùng"],
  ["fmt", "Theo khung KHBD: mỗi hoạt động có Mục tiêu, Nội dung, Sản phẩm, Tổ chức thực hiện.", "trả về văn xuôi, phải tự chép lại vào mẫu"],
  ["check", "Mỗi hoạt động gắn ít nhất một ý YCCĐ; tổng thời gian đúng 90 phút.", "không có cách kiểm tra, KHBD dễ “đẹp mà không dạy được”"]
];
const ANATN = ["Vai trò", "Bài & YCCĐ", "Học sinh", "Bối cảnh lớp", "Tài liệu", "Định dạng", "Tiêu chí"];
const KHBD = [
  ["I. Mục tiêu", "Kiến thức; năng lực chung; năng lực đặc thù môn; phẩm chất. Mỗi mục tiêu viết bằng động từ đo được, gắn với YCCĐ.", null],
  ["II. Thiết bị dạy học và học liệu", "Máy chiếu, phòng máy, phiếu học tập, file code mẫu…", null],
  ["HĐ1. Mở đầu", "Tạo hứng thú, làm xuất hiện vấn đề cần học.", ["Nhận ra nhu cầu chương trình phải “tự chọn” theo điều kiện.", "Tình huống: tính tiền điện theo bậc / xếp loại điểm. Câu hỏi: làm sao máy tính tự quyết định?", "Câu trả lời của học sinh: cần “nếu… thì…”.", "GV chiếu tình huống (chuyển giao) → HS thảo luận cặp 2' (thực hiện) → 2–3 cặp trả lời (báo cáo) → GV dẫn vào bài (kết luận)."]],
  ["HĐ2. Hình thành kiến thức mới", "Học sinh tự khám phá kiến thức qua nhiệm vụ.", ["Viết được câu lệnh if, if–else đúng cú pháp.", "Phiếu: dự đoán kết quả 3 đoạn code, chạy thử, rút ra cú pháp và vai trò thụt lề.", "Phiếu đã điền + quy tắc cú pháp nhóm tự rút ra.", "Giao phiếu → cặp đôi dự đoán – chạy – so sánh → nhóm trình bày → GV chuẩn hoá cú pháp, lỗi thụt lề hay gặp."]],
  ["HĐ3. Luyện tập", "Củng cố, rèn kỹ năng.", ["Vận dụng if để giải bài toán quen thuộc.", "3 bài theo 3 mức: điền chỗ trống / viết chương trình xếp loại / thêm kiểm tra dữ liệu nhập.", "Chương trình chạy đúng với bộ dữ liệu thử.", "Giao bài theo mức → HS làm trên máy → chấm nhanh bằng bộ test → GV chữa lỗi phổ biến."]],
  ["HĐ4. Vận dụng", "Giải quyết vấn đề thực tế, có thể làm ở nhà.", ["Liên hệ thực tế, sáng tạo bài toán mới.", "Mỗi cặp tự đặt một bài toán đời sống cần rẽ nhánh và viết chương trình.", "Đề bài + code + 2 bộ test, nộp trên nền tảng của lớp.", "Giao nhiệm vụ cuối giờ → làm ở nhà → trình bày đầu tiết sau → GV nhận xét, chọn bài hay."]]
];
const TECH = { kd: ["🚀 Khởi động / tạo hứng thú", [["Câu hỏi tình huống đời sống", "Nhanh, dẫn vào bài tự nhiên"], ["Trò chơi đoán / thử thách 3 phút", "Tạo năng lượng đầu giờ"], ["Dự đoán – chạy – giải thích", "Gây tò mò khi kết quả khác dự đoán"]]], kn: ["💡 Hình thành khái niệm", [["Unplugged / đóng vai", "Hiểu ý tưởng trước cú pháp"], ["Dự đoán – chạy – giải thích", "Học sinh tự rút ra quy tắc"], ["Mảnh ghép (jigsaw)", "Mỗi nhóm học một phần rồi dạy lại"]]], ky: ["🛠️ Luyện kỹ năng", [["Lập trình cặp", "Hai em hỗ trợ nhau, đổi vai"], ["Sắp xếp code (Parsons)", "Tập trung vào logic"], ["Nhiệm vụ 3 mức", "Ai cũng có việc vừa sức"]]], ht: ["🤝 Hợp tác, thảo luận", [["Khăn trải bàn", "Mỗi em có ý riêng trước khi thống nhất"], ["Think – pair – share", "Nhanh, ai cũng phải nghĩ"], ["Dạy học theo trạm", "Xoay vòng nhiệm vụ khác nhau"]]], on: ["🔁 Ôn tập, củng cố", [["Săn lỗi (debug challenge)", "Ôn lỗi thường gặp"], ["Câu hỏi trắc nghiệm nhanh", "Kiểm tra cả lớp trong vài phút"], ["Sơ đồ tư duy nhóm", "Hệ thống kiến thức"]]] };
const MCQ = [
  ["Câu lệnh nào dùng để rẽ nhánh trong Python?  A. if   B. for   C. while   D. Tất cả các đáp án trên", "all", "Dùng “tất cả các đáp án trên” khi chỉ A đúng: phương án D gây nhiễu kiểu đánh đố, không đo hiểu biết."],
  ["Phát biểu nào KHÔNG phải là không đúng về biến trong Python?", "neg", "Phủ định kép (“không phải là không đúng”) làm học sinh sai vì đọc đề chứ không vì kiến thức."],
  ["Kết quả của 7 // 2 là?  A. 3   B. 3.5   C. Ba (vì phép chia lấy phần nguyên làm tròn xuống, bỏ phần thập phân)   D. 4", "len", "Phương án C dài hẳn và có giải thích: học sinh đoán được đáp án nhờ độ dài, không nhờ hiểu."],
  ["Thủ đô của Việt Nam là gì?  A. Hà Nội   B. Con mèo   C. 123   D. Python", "silly", "Phương án nhiễu vô lý, không ai chọn: câu hỏi mất khả năng phân loại."],
  ["Kiểu dữ liệu nào lưu được số?  A. int   B. float   C. str   D. bool", "two", "Có 2 đáp án đúng (int và float) mà đề chỉ cho chọn 1."]
];
const MCQK = { all: "“Tất cả các đáp án trên”", neg: "Phủ định kép", len: "Lộ đáp án qua độ dài", silly: "Nhiễu vô lý", two: "Có 2 đáp án đúng" };
const FB = [["chung", "😐 Chung chung", "Bài làm khá, em cần cố gắng hơn.", "Học sinh không biết mình làm tốt gì, cần sửa gì.", "bad"], ["che", "😟 Chỉ chỉ lỗi", "Sai thụt lề dòng 4, thiếu dấu hai chấm dòng 6, biến đặt tên khó hiểu, chưa kiểm tra dữ liệu nhập.", "Chính xác nhưng dễ làm học sinh nản; không có hướng đi tiếp.", "mid"], ["tot", "🌱 Khen – gợi ý – bước tiếp", "Em đã chia bài toán thành các trường hợp rất hợp lý (if – elif – else đúng thứ tự). Dòng 4 và 6 còn lỗi thụt lề và thiếu dấu “:”, em đối chiếu lại quy tắc ở phiếu nhé. Bước tiếp: thử nhập điểm âm xem chương trình xử lý thế nào.", "Cụ thể, có điểm mạnh, có gợi ý tự sửa và việc làm ngay.", "good"]];
const TIER = [["Mức 1 · Cần hỗ trợ", "Điền vào chỗ trống để in các số từ 1 đến n:", "n = int(input())\nfor i in range(____, ____):\n    print(i)", "Gợi ý: range(a, b) chạy từ a đến b − 1."], ["Mức 2 · Cơ bản", "Viết chương trình nhập n, in tổng 1 + 2 + … + n.", "", "Gợi ý: dùng một biến tong = 0 và cộng dồn trong vòng lặp."], ["Mức 3 · Nâng cao", "Nhập n, in tổng các số chia hết cho 3 hoặc 5 nhỏ hơn hoặc bằng n. Thử với n = 1 000 000: chương trình chạy bao lâu? Có cách nào nhanh hơn?", "", "Mở rộng: so sánh với cách tính bằng công thức."]];
const ABC = { A: "Giáo viên giảng lý thuyết dài 20 phút, chiếu nhiều chữ.", B: "Học sinh trêu bạn bàn bên, nói to một câu đùa.", C: [["Cả lớp cười, giáo viên dừng giảng để nhắc to tên em.", "Em được chú ý và được “nghỉ” khỏi phần lý thuyết → hành vi dễ lặp lại."], ["Giáo viên đi lại gần, giao em một nhiệm vụ nhỏ (điều khiển slide / đọc ví dụ), chia phần lý thuyết thành các đoạn ngắn có câu hỏi.", "Em vẫn được chú ý nhưng theo cách tích cực; tác nhân (giảng dài) giảm → hành vi giảm."]] };
const TONE = [["gay", "😠 Gay gắt", "Con chị/anh dạo này rất lười, 3 lần không làm bài, nói mãi không nghe. Đề nghị gia đình quản lý chặt hơn.", "Quy kết tính cách, đổ trách nhiệm: phụ huynh dễ phòng thủ."], ["lanh", "🧊 Hành chính lạnh lùng", "Thông báo: học sinh không nộp bài tập ngày 3/11, 10/11, 17/11. Đề nghị phụ huynh nhắc nhở.", "Đúng thông tin nhưng thiếu quan tâm; phụ huynh khó hợp tác lâu dài."], ["hop", "🤝 Hướng hợp tác", "Chào anh/chị, em là GV Tin của cháu. Ba tuần gần đây cháu chưa nộp bài tập về nhà (3/11, 10/11, 17/11), trong khi ở lớp cháu thực hành khá tốt. Anh/chị có thể hỏi giúp em xem cháu có gặp khó khăn gì không (máy tính ở nhà, bài khó…)? Em sẵn sàng trao đổi thêm ạ.", "Mô tả hành vi, ghi nhận điểm tốt, hỏi nguyên nhân, mời hợp tác."]];
const REDES = [["Gốc", "Viết đoạn văn 200 chữ về vai trò của mạng Internet.", "AI viết trong 5 giây; giáo viên không phân biệt được."], ["Gắn trải nghiệm cá nhân", "Ghi lại 1 ngày dùng Internet của em (giờ, mục đích), rồi viết 150 chữ: em thấy điều gì bất ngờ? Đính kèm bảng ghi chép.", "Dữ liệu là của riêng em, AI không có."], ["Yêu cầu quá trình", "Nộp kèm dàn ý viết tay và 2 lần sửa nháp; ghi rõ phần nào có dùng AI và em đã sửa gì.", "Đánh giá cả quá trình, minh bạch việc dùng AI."], ["Bảo vệ ngắn trên lớp", "Mỗi em trình bày 1 phút và trả lời 1 câu hỏi của bạn về bài viết.", "Kiểm tra sự hiểu thật; AI không nói thay được."]];
const WG = {
  sort(el) {
    const ans = {};
    const draw = () => { const n = Object.keys(ans).length, ok = SORT.filter((q, i) => ans[i] === q[1]).length;
      el.innerHTML = `<div class="wt">🗂️ Phân loại: giao AI, cùng làm hay giáo viên giữ?</div><div class="rqs">${SORT.map((q, i) => `<div class="rq ${ans[i] == null ? "" : ans[i] === q[1] ? "ok" : "no"}"><div>${esc(q[0])}</div>${ans[i] == null ? `<div class="chips" style="margin:6px 0 0">${SORTL.map((l, j) => `<button data-so="${i}" data-v="${j}">${l}</button>`).join("")}</div>` : `<small>${ans[i] === q[1] ? "✅" : "❌"} ${SORTL[q[1]]}: ${esc(q[2])}</small>`}</div>`).join("")}</div>
      ${n === SORT.length ? `<p class="tip" style="margin-top:10px">Bạn đúng <b>${ok}/${SORT.length}</b>. Quy tắc chung: AI làm nháp càng nhiều càng tốt; quyết định về học sinh và an toàn luôn là của người.</p>` : ""}`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-so]"); if (b) { ans[+b.dataset.so] = +b.dataset.v; draw(); } });
    draw();
  },
  anatomy(el) {
    const on = new Set(ANAT.map(a => a[0]));
    const draw = () => {
      const miss = ANAT.filter(a => !on.has(a[0])), lv = miss.length === 0 ? 2 : miss.length <= 2 ? 1 : 0;
      el.innerHTML = `<div class="wt">🧩 Bật / tắt từng mảnh, xem prompt thay đổi</div><div class="chips">${ANAT.map((a, i) => `<button class="${on.has(a[0]) ? "on" : ""}" data-an="${a[0]}"><span class="pc c${i + 1}">${i + 1}</span> ${ANATN[i]}</button>`).join("")}</div>
      <div class="meter">${ANAT.map(a => `<i class="${on.has(a[0]) ? "on" : ""}"></i>`).join("")}</div>
      <div class="anat-out">${ANAT.map((a, i) => on.has(a[0]) ? `<span style="box-shadow:inset 0 -3px 0 var(--c${i + 1})">${a[1]}</span> ` : "").join("")}Hãy soạn kế hoạch bài dạy.</div>
      <div class="anat-res lv${lv}">${lv === 2 ? "✅ Đủ 7 mảnh: AI biết dạy bài gì, cho ai, trong điều kiện nào, theo khung nào và kiểm tra bằng gì." : "<b>Có thể xảy ra:</b> " + miss.map(a => a[2]).join("; ") + "."}</div>`;
    };
    el.addEventListener("click", e => { const b = e.target.closest("[data-an]"); if (!b) return; const k = b.dataset.an; on.has(k) ? on.delete(k) : on.add(k); draw(); });
    draw();
  },
  khbd(el) {
    let k = 2;
    const draw = () => { const s = KHBD[k];
      el.innerHTML = `<div class="wt">🗂️ Bấm từng phần · ví dụ: bài câu lệnh rẽ nhánh if (Tin học 10, minh hoạ)</div>
      <div class="khbd">${KHBD.map((x, i) => `<button class="${i === k ? "on" : ""} ${x[2] ? "act" : ""}" data-kb="${i}">${x[0]}</button>`).join("")}</div>
      <div class="kbody"><p style="margin-top:0"><b>${s[0]}</b>: ${s[1]}</p>${s[2] ? `<div class="abcd">${["a) Mục tiêu", "b) Nội dung", "c) Sản phẩm", "d) Tổ chức thực hiện"].map((h, i) => `<div style="animation-delay:${i * .07}s"><b>${h}</b><span>${s[2][i]}</span></div>`).join("")}</div>` : ""}</div>
      <p class="hint" style="margin:8px 0 0">Phần III. Tiến trình dạy học gồm 4 hoạt động. Mục d) đi theo 4 bước: chuyển giao nhiệm vụ → thực hiện → báo cáo, thảo luận → kết luận, nhận định.</p>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-kb]"); if (b) { k = +b.dataset.kb; draw(); } });
    draw();
  },
  tech(el) {
    let k = "kn";
    const draw = () => { el.innerHTML = `<div class="wt">🎯 Mục tiêu của hoạt động là gì?</div><div class="chips">${Object.entries(TECH).map(([key, v]) => `<button class="${key === k ? "on" : ""}" data-te="${key}">${v[0]}</button>`).join("")}</div>
      <div class="tasks">${TECH[k][1].map((t, i) => `<div class="tk" style="animation-delay:${i * .07}s"><b>${t[0]}</b><small>${t[1]}</small></div>`).join("")}</div>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-te]"); if (b) { k = b.dataset.te; draw(); } });
    draw();
  },
  mcq(el) {
    const ans = {};
    const draw = () => { const n = Object.keys(ans).length, ok = MCQ.filter((q, i) => ans[i] === q[1]).length;
      el.innerHTML = `<div class="wt">🔍 Mỗi câu có một lỗi. Lỗi gì?</div><div class="rqs">${MCQ.map((q, i) => `<div class="rq ${ans[i] == null ? "" : ans[i] === q[1] ? "ok" : "no"}"><div class="mono">${esc(q[0])}</div>${ans[i] == null ? `<div class="chips" style="margin:6px 0 0">${Object.entries(MCQK).map(([k, t]) => `<button data-mq="${i}" data-v="${k}">${t}</button>`).join("")}</div>` : `<small>${ans[i] === q[1] ? "✅" : "❌"} ${MCQK[q[1]]}: ${esc(q[2])}</small>`}</div>`).join("")}</div>
      ${n === MCQ.length ? `<p class="tip" style="margin-top:10px">Bạn đúng <b>${ok}/${MCQ.length}</b>. Hãy dán đề do AI viết vào mẫu “Soát đề như người phản biện” trong Thư viện để AI tìm những lỗi này.</p>` : ""}`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-mq]"); if (b) { ans[+b.dataset.mq] = b.dataset.v; draw(); } });
    draw();
  },
  fb(el) {
    let k = "tot";
    const draw = () => { const f = FB.find(x => x[0] === k); el.innerHTML = `<div class="wt">💬 Cùng một bài code của HS07, ba kiểu nhận xét</div>
      <div class="chips">${FB.map(x => `<button class="${x[0] === k ? "on" : ""}" data-fb="${x[0]}">${x[1]}</button>`).join("")}</div>
      <div class="fbout">${esc(f[2])}</div><div class="verdict ${f[4] === "good" ? "good" : f[4] === "bad" ? "bad" : ""}">${f[3]}</div>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-fb]"); if (b) { k = b.dataset.fb; draw(); } });
    draw();
  },
  tier(el) {
    let k = 0;
    const draw = () => { const t = TIER[k]; el.innerHTML = `<div class="wt">🪜 Mục tiêu chung: dùng vòng lặp for để tính toán trên dãy số</div>
      <div class="chips">${TIER.map((x, i) => `<button class="${i === k ? "on" : ""}" data-ti="${i}">${x[0]}</button>`).join("")}</div>
      <div class="fbout"><b>${t[1]}</b>${t[2] ? `<pre class="code" style="margin:8px 0 0">${esc(t[2])}</pre>` : ""}<p class="hint" style="margin:8px 0 0">${t[3]}</p></div>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-ti]"); if (b) { k = +b.dataset.ti; draw(); } });
    draw();
  },
  abc(el) {
    let c = 0;
    const draw = () => { el.innerHTML = `<div class="wt">🔄 Đổi hệ quả, hành vi thay đổi</div>
      <div class="abcrow"><div><span>A · Tác nhân</span>${ABC.A}</div><div><span>B · Hành vi</span>${ABC.B}</div><div class="${c ? "good" : "bad"}"><span>C · Hệ quả</span>${ABC.C[c][0]}</div></div>
      <div class="verdict ${c ? "good" : "bad"}">${ABC.C[c][1]}</div>
      <div style="text-align:center;margin-top:10px"><button class="btn sm ${c ? "ghost" : "acc"}" data-ab>${c ? "↺ Cách cũ" : "🔄 Thử cách khác"}</button></div>`; };
    el.addEventListener("click", e => { if (e.target.closest("[data-ab]")) { c = 1 - c; draw(); } });
    draw();
  },
  tone(el) {
    let k = "hop";
    const draw = () => { const f = TONE.find(x => x[0] === k); el.innerHTML = `<div class="wt">✉️ Cùng sự việc: học sinh 3 lần chưa nộp bài</div>
      <div class="chips">${TONE.map(x => `<button class="${x[0] === k ? "on" : ""}" data-to="${x[0]}">${x[1]}</button>`).join("")}</div>
      <div class="chat"><div class="bub me">${esc(f[2])}</div></div><div class="verdict ${k === "hop" ? "good" : k === "gay" ? "bad" : ""}">${f[3]}</div>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-to]"); if (b) { k = b.dataset.to; draw(); } });
    draw();
  },
  redesign(el) {
    let k = 0;
    const draw = () => { const r = REDES[k]; el.innerHTML = `<div class="wt">🛡️ Một bài tập, ba cách thiết kế lại</div>
      <div class="chips">${REDES.map((x, i) => `<button class="${i === k ? "on" : ""}" data-rd="${i}">${x[0]}</button>`).join("")}</div>
      <div class="fbout">${esc(r[1])}</div><div class="verdict ${k ? "good" : "bad"}">${r[2]}</div>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-rd]"); if (b) { k = +b.dataset.rd; draw(); } });
    draw();
  }
};

/* ================= thư viện ================= */
let LF = { st: "", sit: "", q: "", fav: false };
function renderLib(st) {
  if (st && STAGES[st]) LF.st = st;
  return `<div class="view"><div class="kicker">📚 Thư viện</div><h1 style="margin:.2em 0">Mẫu prompt cho giáo viên</h1>
  <p class="lead">${TEMPLATES.length} mẫu dùng được cho Claude, ChatGPT và Gemini, ví dụ thiên về Tin học và lớp THCS. Phần tô vàng <span class="pr" style="display:inline;padding:0 4px;margin:0"><span class="ph">[như thế này]</span></span> là chỗ bạn điền; bấm <b>✏️ Điền</b> để điền ngay trên trang.</p>
  <div class="chips scroll" id="fst"><button data-fst="" class="${!LF.st ? "on" : ""}">Mọi giai đoạn</button>${Object.entries(STAGES).map(([k, v]) => `<button data-fst="${k}" class="${LF.st === k ? "on" : ""}">${v[0]} ${v[1]}</button>`).join("")}</div>
  <div class="chips scroll" id="fsit"><button data-fsit="" class="${!LF.sit ? "on" : ""}">Mọi nhóm</button>${Object.entries(SITS).map(([k, v]) => `<button data-fsit="${k}" class="${LF.sit === k ? "on" : ""}">${v[0]} ${v[1]}</button>`).join("")}<button data-ffav class="${LF.fav ? "on" : ""}">⭐ Đã lưu</button></div>
  <input class="search" id="lq" placeholder="Tìm mẫu… (ví dụ: rubric, phụ huynh, Python)" value="${esc(LF.q)}">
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

/* ================= trợ lý KHBD ================= */
const KDEF = { mon: "Tin học", cap: "THPT", lop: "10", sach: "Cánh Diều", bai: "", tiet: 2, yccd: "", hs: "", tb: "", pp: [], ph: true };
let K = Object.assign({}, KDEF, get("khbd", {}));
const PP = ["Lập trình cặp", "Unplugged", "Sắp xếp code (Parsons)", "Săn lỗi", "Dự đoán – chạy – giải thích", "Khăn trải bàn", "Mảnh ghép", "Trò chơi", "Dự án nhỏ"];
const KEX = { mon: "Tin học", cap: "THPT", lop: "10", sach: "Cánh Diều", bai: "Câu lệnh rẽ nhánh if", tiet: 2, yccd: "[dán đúng YCCĐ của bài trong chương trình môn Tin học / sách giáo viên]", hs: "40 em, khoảng 1/3 chưa từng lập trình, vài em đã tự học Python", tb: "phòng máy 20 máy (2 em/máy), máy chiếu, không có internet ổn định", pp: ["Lập trình cặp", "Dự đoán – chạy – giải thích", "Săn lỗi"], ph: true };
function kPlan(k) { const T = Math.max(1, +k.tiet || 1) * 45, r5 = x => Math.max(5, Math.round(x / 5) * 5); const a = r5(T * .1), c = r5(T * .25), d = r5(T * .15); return [["Mở đầu", a], ["Hình thành kiến thức", T - a - c - d], ["Luyện tập", c], ["Vận dụng", d]]; }
function kPrompts(k) {
  const v = (x, d) => (String(x || "").trim() || d), T = Math.max(1, +k.tiet || 1) * 45, plan = kPlan(k);
  const ctx = `Bạn là giáo viên ${v(k.mon, "[môn]")} ${k.cap} nhiều kinh nghiệm soạn kế hoạch bài dạy theo Chương trình GDPT 2018.
Bài: ${v(k.bai, "[tên bài]")}, lớp ${v(k.lop, "[lớp]")}, bộ sách ${v(k.sach, "[bộ sách]")}, ${k.tiet} tiết (${T} phút).
Yêu cầu cần đạt (đúng theo chương trình): ${v(k.yccd, "[dán YCCĐ]")}
Học sinh: ${v(k.hs, "[sĩ số, trình độ, đặc điểm]")}. Điều kiện: ${v(k.tb, "[phòng máy, máy chiếu…]")}.${k.pp.length ? `\nPhương pháp / kỹ thuật tôi muốn ưu tiên: ${k.pp.join(", ")}.` : ""}`;
  const p1 = `${ctx}
Lượt này CHỈ làm 2 việc:
(1) Mục tiêu: kiến thức; năng lực chung; năng lực đặc thù môn ${v(k.mon, "[môn]")}; phẩm chất — động từ đo được, ghi rõ gắn với ý nào của YCCĐ.
(2) Chuỗi 4 hoạt động với thời gian gợi ý: ${plan.map(p => p[0] + " " + p[1] + "'").join(", ")} (tổng ${T} phút; điều chỉnh nếu thấy cần và giải thích). Mỗi hoạt động: tên + 1 câu mô tả.
Chưa viết chi tiết. Nếu YCCĐ hoặc bối cảnh chưa rõ, hãy hỏi tôi trước.`;
  const p2 = `Chuỗi hoạt động đã ổn. Viết chi tiết lần lượt từng hoạt động (bắt đầu từ Hoạt động 1) theo đúng 4 mục:
a) Mục tiêu (gắn ý nào của YCCĐ), b) Nội dung (câu hỏi / nhiệm vụ cụ thể giao cho học sinh), c) Sản phẩm (học sinh nộp / trình bày gì, tiêu chí đạt), d) Tổ chức thực hiện theo 4 bước: chuyển giao nhiệm vụ; thực hiện nhiệm vụ; báo cáo, thảo luận; kết luận, nhận định.
Ghi rõ giáo viên làm gì, học sinh làm gì, thời gian từng bước. Viết xong 1 hoạt động thì dừng để tôi duyệt.`;
  const p3 = `Soạn học liệu cho KHBD trên:
- Phiếu học tập cho Hoạt động 2 và 3 (vừa 1 trang A4 mỗi phiếu, ngôn ngữ học sinh lớp ${v(k.lop, "[lớp]")}).${k.ph ? "\n- Hoạt động Luyện tập chia 3 mức (cần hỗ trợ / cơ bản / nâng cao), cùng một tiêu chí hoàn thành." : ""}
- 5 câu hỏi kiểm tra nhanh cuối giờ (có đáp án).
- Đáp án / gợi ý chấm riêng cho giáo viên.${/tin/i.test(k.mon) ? "\nVới code Python: kiểm tra kỹ kết quả chạy của từng đoạn code." : ""}`;
  const p4 = `Đóng vai tổ trưởng chuyên môn, soát toàn bộ KHBD và học liệu ở trên:
(1) mỗi hoạt động có gắn YCCĐ không, có ý nào của YCCĐ chưa được dạy;
(2) câu lệnh / nhiệm vụ có đủ rõ để học sinh biết phải làm gì và nộp gì;
(3) thời gian có khả thi với lớp ${v(k.hs, "[sĩ số]")} và điều kiện ${v(k.tb, "[thiết bị]")};
(4) chỗ nào giáo viên nói quá nhiều, học sinh hoạt động quá ít;
(5) lỗi kiến thức, thuật ngữ.
Trả lời bảng: Mục | Vấn đề | Đề xuất sửa.`;
  const p5 = `Dự đoán 5 khó khăn / câu hỏi học sinh lớp ${v(k.lop, "[lớp]")} có thể gặp khi học bài ${v(k.bai, "[tên bài]")} (hiểu sai, lỗi hay mắc${/tin/i.test(k.mon) ? ", lỗi cú pháp / thụt lề" : ""}), mỗi khó khăn kèm: dấu hiệu nhận biết trong giờ, câu hỏi gợi mở giáo viên có thể dùng, cách xử lý nhanh tại lớp.`;
  return [p1, p2, p3, p4, p5];
}
const KCHK = ["Mục tiêu viết bằng động từ đo được, gắn với YCCĐ", "Mỗi hoạt động có sản phẩm cụ thể học sinh phải nộp / trình bày", "Câu hỏi / nhiệm vụ đủ rõ để học sinh tự làm", "Tổng thời gian khớp số tiết, có dự phòng", "Có hoạt động phân hoá hoặc hỗ trợ học sinh yếu", "Học liệu (phiếu, code, câu hỏi) đã được tự kiểm tra", "Không có thông tin cá nhân học sinh trong tài liệu", "Đã đối chiếu với SGK / yêu cầu của tổ chuyên môn"];
function renderKhbd() {
  const sel = (n, list) => list.map(x => `<option ${String(K[n]) === x ? "selected" : ""}>${x}</option>`).join(""), chk = get("kchk", {});
  return `<div class="view" style="max-width:1180px"><div class="kicker">📝 Trợ lý</div><h1 style="margin:.2em 0">Trợ lý soạn kế hoạch bài dạy</h1>
  <p class="lead">Điền thông tin bài một lần, nhận <b>phân bổ thời gian gợi ý</b> và <b>5 prompt</b> dùng nối tiếp trong một cuộc trò chuyện: mục tiêu & chuỗi hoạt động → chi tiết hoạt động → học liệu → soát lại → dự đoán khó khăn. Form được lưu tự động.</p>
  <div class="bgrid"><form class="card f" id="kf" onsubmit="return false">
    <div class="row"><label>Môn<input name="mon" value="${esc(K.mon)}"></label><label>Cấp<select name="cap">${sel("cap", ["THPT", "THCS"])}</select></label></div>
    <div class="row"><label>Lớp<input name="lop" value="${esc(K.lop)}"></label><label>Bộ sách<select name="sach">${sel("sach", ["Cánh Diều", "Kết nối tri thức với cuộc sống", "Chân trời sáng tạo", "Khác"])}</select></label></div>
    <div class="row"><label>Tên bài<input name="bai" value="${esc(K.bai)}" placeholder="Câu lệnh rẽ nhánh if"></label><label>Số tiết<input name="tiet" type="number" min="1" max="10" value="${esc(K.tiet)}"></label></div>
    <label>Yêu cầu cần đạt <small>dán đúng từ chương trình / sách giáo viên</small><textarea name="yccd" rows="3" placeholder="Dán YCCĐ của bài…">${esc(K.yccd)}</textarea></label>
    <label>Học sinh <small>sĩ số, trình độ, đặc điểm</small><input name="hs" value="${esc(K.hs)}" placeholder="40 em, 1/3 chưa từng lập trình"></label>
    <label>Thiết bị & điều kiện<input name="tb" value="${esc(K.tb)}" placeholder="phòng máy 20 máy, máy chiếu"></label>
    <label>Phương pháp / kỹ thuật ưu tiên <small>chọn nhiều</small></label><div class="chips" id="kpp">${PP.map(p => `<button type="button" class="${K.pp.includes(p) ? "on" : ""}" data-pp="${esc(p)}">${p}</button>`).join("")}</div>
    <div class="checks"><label><input type="checkbox" name="ph" ${K.ph ? "checked" : ""}> Luyện tập có 3 mức phân hoá</label></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" type="button" data-act="kex">✨ Ví dụ Tin 10</button><button class="btn sm ghost" type="button" data-act="kreset">↺ Xoá</button></div>
  </form><div class="bout" id="kout"></div></div>
  <h3>✅ Checklist tự soát trước khi dạy</h3><div class="card checklist">${KCHK.map((c, i) => `<label><input type="checkbox" data-kc="${i}" ${chk[i] ? "checked" : ""}> ${c}</label>`).join("")}</div></div>`;
}
function drawKhbd() {
  const ps = kPrompts(K), plan = kPlan(K), T = plan.reduce((s, p) => s + p[1], 0), cols = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c5)"], TT = ["Mục tiêu & chuỗi hoạt động", "Chi tiết từng hoạt động", "Phiếu học tập & câu hỏi", "Soát như tổ trưởng chuyên môn", "Dự đoán khó khăn của học sinh"];
  $("#kout").innerHTML = `<div class="card"><b>⏱️ Phân bổ thời gian gợi ý · ${T} phút</b><div class="tline">${plan.map((p, i) => `<div style="flex:${p[1]};background:${cols[i]}" title="${p[0]}"><span>${p[1]}'</span></div>`).join("")}</div>
  <div class="tleg">${plan.map((p, i) => `<span><i style="background:${cols[i]}"></i>${p[0]} ${p[1]}'</span>`).join("")}</div>
  ${gradeHTML(grade(ps[0]), true)}<div style="margin-top:10px"><button class="btn sm acc" data-act="kall">📋 Chép cả 5 prompt</button></div>
  ${ps.map((p, i) => `<h4><span class="n">${i + 1}</span>${TT[i]}</h4>${prBox(p)}`).join("")}
  <p class="hint">Gửi ① trước và duyệt mục tiêu + chuỗi hoạt động, rồi mới gửi ② (từng hoạt động), ③, ④, ⑤.</p></div>`;
  mountPR($("#kout"));
}
function readK() { const f = $("#kf"); if (!f) return; const fd = new FormData(f); ["mon", "cap", "lop", "sach", "bai", "tiet", "yccd", "hs", "tb"].forEach(k => { if (fd.has(k)) K[k] = fd.get(k); }); K.ph = fd.has("ph"); K.tiet = Math.max(1, Math.min(10, +K.tiet || 1)); K.pp = $$("#kpp .on").map(b => b.dataset.pp); put("khbd", K); }

/* ================= ma trận đề ================= */
const LV = ["Biết", "Hiểu", "Vận dụng"];
const MDEF = { topics: [["Chủ đề A. Máy tính và xã hội tri thức", 4], ["Chủ đề B. Mạng máy tính và Internet", 3], ["Chủ đề F. Giải quyết vấn đề với sự trợ giúp của máy tính (Python)", 10]],
  types: [{ k: "mc", n: "Nhiều lựa chọn", u: "câu", pt: .25, lv: [8, 4, 0] }, { k: "ds", n: "Đúng – Sai", u: "ý", pt: .25, lv: [4, 4, 0] }, { k: "tln", n: "Trả lời ngắn", u: "câu", pt: .5, lv: [2, 2, 0] }, { k: "tl", n: "Tự luận", u: "câu", pt: 1.5, lv: [0, 0, 2] }], target: [40, 30, 30], mon: "Tin học", lop: "10", ky: "cuối học kì I", time: 45 };
let MX = JSON.parse(JSON.stringify(Object.assign({}, MDEF, get("mx", {}))));
const r2 = x => Math.round(x * 100) / 100;
function mxCompute() {
  const tp = MX.topics.filter(t => t[0].trim()), W = tp.reduce((s, t) => s + Math.max(0, +t[1] || 0), 0) || 1;
  const cells = tp.map(() => MX.types.map(() => [0, 0, 0]));
  /* chia từng câu / ý cho chủ đề đang thiếu điểm nhiều nhất so với tỉ lệ số tiết (xử lý dạng điểm lớn trước) */
  const wt = tp.map(t => Math.max(0, +t[1] || 0) / W), got = tp.map(() => 0); let done = 0;
  MX.types.map((ty, j) => [ty, j]).sort((x, y) => y[0].pt - x[0].pt).forEach(([ty, j]) => ty.lv.forEach((c, l) => {
    c = Math.max(0, +c || 0); const fl = wt.map(() => 0);
    for (let u = 0; u < c; u++) { done += ty.pt; let bi = 0, bd = -1e9; wt.forEach((w, i) => { const d = w * done - got[i]; if (d > bd) { bd = d; bi = i; } }); fl[bi]++; got[bi] += ty.pt; }
    fl.forEach((v, i) => cells[i][j][l] = v);
  }));
  const ptsTopic = tp.map((_, i) => r2(MX.types.reduce((s, ty, j) => s + cells[i][j].reduce((a, b) => a + b, 0) * ty.pt, 0)));
  const ptsLv = [0, 1, 2].map(l => r2(MX.types.reduce((s, ty) => s + (+ty.lv[l] || 0) * ty.pt, 0)));
  const ptsType = MX.types.map(ty => r2(ty.lv.reduce((a, b) => a + (+b || 0), 0) * ty.pt));
  const total = r2(ptsLv.reduce((a, b) => a + b, 0));
  return { tp, cells, ptsTopic, ptsLv, ptsType, total, W };
}
function mxTable(R, plain) {
  const head1 = ["TT", "Chủ đề", "Số tiết"].concat(MX.types.flatMap(t => LV.map(l => `${t.n} – ${l}`))).concat(["Điểm", "Tỉ lệ"]);
  const rows = R.tp.map((t, i) => [i + 1, t[0], t[1]].concat(MX.types.flatMap((_, j) => R.cells[i][j])).concat([R.ptsTopic[i], Math.round(R.ptsTopic[i] / (R.total || 1) * 100) + "%"]));
  const tot = ["", "Tổng số " + MX.types.map(t => t.u).filter((v, i, a) => a.indexOf(v) === i).join(" / "), R.W].concat(MX.types.flatMap(t => t.lv.map(x => +x || 0))).concat([R.total, "100%"]);
  if (plain) return [head1].concat(rows, [tot]);
  return `<div class="mxwrap"><table class="tbl mxt"><tr><th rowspan="2">TT</th><th rowspan="2">Chủ đề</th><th rowspan="2">Tiết</th>${MX.types.map(t => `<th colspan="3" class="tg">${t.n}<small>${t.pt}đ/${t.u}</small></th>`).join("")}<th rowspan="2">Điểm</th><th rowspan="2">%</th></tr>
  <tr>${MX.types.map(() => LV.map(l => `<th class="lv">${l[0]}</th>`).join("")).join("")}</tr>
  ${rows.map(r => `<tr>${r.map((c, i) => `<td class="${i >= 3 && i < 3 + MX.types.length * 3 ? (c ? "nz" : "z") : ""}">${esc(c)}</td>`).join("")}</tr>`).join("")}
  <tr class="tot">${tot.map(c => `<td>${esc(c)}</td>`).join("")}</tr></table></div>`;
}
function mxPrompt(R) {
  const md = mxTable(R, true).map(r => "| " + r.join(" | ") + " |"); md.splice(1, 0, "|" + md[0].split("|").slice(1, -1).map(() => "---").join("|") + "|");
  return `Bạn là giáo viên ${MX.mon} ra đề kiểm tra định kỳ theo Công văn 7991/BGDĐT-GDTrH.
Đề kiểm tra ${MX.ky}, môn ${MX.mon} lớp ${MX.lop}, thời gian ${MX.time} phút, thang 10 điểm. Ma trận (số ${MX.types.map(t => t.u + " " + t.n.toLowerCase()).join(", ")} theo mức Biết – Hiểu – Vận dụng):
${md.join("\n")}
Quy ước điểm: ${MX.types.map(t => `${t.n} ${t.pt} điểm/${t.u}`).join("; ")}${MX.types.some(t => t.k === "ds") ? "; mỗi câu Đúng – Sai gồm 4 ý a–d" : ""}.
Yêu cầu cần đạt từng chủ đề (đúng theo chương trình): [dán YCCĐ].
Làm lần lượt, mỗi lượt một phần và dừng chờ tôi duyệt:
(1) Bản đặc tả: mỗi ô khác 0 → mô tả cụ thể học sinh cần làm được gì (động từ đo được) và số câu / ý.
(2) Phần I: câu nhiều lựa chọn đúng theo đặc tả, 4 phương án, nhiễu dựa trên lỗi sai thường gặp.
(3) Phần II, III, tự luận theo đặc tả.
(4) Đáp án, hướng dẫn chấm; tự giải lại mọi câu có tính toán / code để kiểm tra.
Không thêm nội dung ngoài YCCĐ. Nếu ma trận có ô bất hợp lý (ví dụ chủ đề ít tiết mà nhiều câu Vận dụng), hãy chỉ ra.`;
}
function renderMatrix() {
  return `<div class="view" style="max-width:1180px"><div class="kicker">🧮 Công cụ</div><h1 style="margin:.2em 0">Ma trận đề kiểm tra</h1>
  <p class="lead">Nhập chủ đề và số tiết, chỉnh số câu theo dạng và mức độ. Công cụ chia câu cho từng chủ đề theo tỉ lệ số tiết, kiểm tra tỉ lệ Biết – Hiểu – Vận dụng, và tạo prompt viết bản đặc tả + đề. Mặc định theo cấu trúc 7 – 3 của Công văn 7991; hãy chỉnh theo hướng dẫn của Sở / tổ chuyên môn.</p>
  <div class="card f" id="mf">
    <div class="row4"><label>Môn<input data-m="mon" value="${esc(MX.mon)}"></label><label>Lớp<input data-m="lop" value="${esc(MX.lop)}"></label><label>Kỳ kiểm tra<input data-m="ky" value="${esc(MX.ky)}"></label><label>Phút<input data-m="time" type="number" min="15" max="180" value="${esc(MX.time)}"></label></div>
    <h4 style="margin:6px 0 0">Chủ đề & số tiết <small class="hint">(chủ đề trong Chương trình Tin học GDPT 2018 — sửa theo kế hoạch dạy học của bạn)</small></h4>
    <div id="mtp">${MX.topics.map((t, i) => `<div class="trow"><input data-tp="${i}" data-f="0" value="${esc(t[0])}" placeholder="Tên chủ đề"><input data-tp="${i}" data-f="1" type="number" min="0" value="${esc(t[1])}" title="Số tiết"><button type="button" class="del" data-act="mtdel" data-i="${i}" title="Xoá">✕</button></div>`).join("")}</div>
    <div><button type="button" class="btn sm ghost" data-act="mtadd">＋ Thêm chủ đề</button></div>
    <h4 style="margin:10px 0 0">Số câu / ý theo dạng và mức độ</h4>
    <div class="mxwrap"><table class="tbl sm mtype"><tr><th>Dạng</th><th>Điểm / đơn vị</th>${LV.map(l => `<th>${l}</th>`).join("")}<th>Điểm</th></tr>
    ${MX.types.map((t, j) => `<tr><td><b>${t.n}</b> <small class="hint">(${t.u})</small></td><td><input type="number" step="0.05" min="0" data-ty="${j}" data-f="pt" value="${t.pt}"></td>${t.lv.map((c, l) => `<td><input type="number" min="0" data-ty="${j}" data-f="${l}" value="${c}"></td>`).join("")}<td class="tp" data-tpt="${j}"></td></tr>`).join("")}</table></div>
    <div class="row4"><label>Mục tiêu % Biết<input type="number" data-tg="0" value="${MX.target[0]}"></label><label>% Hiểu<input type="number" data-tg="1" value="${MX.target[1]}"></label><label>% Vận dụng<input type="number" data-tg="2" value="${MX.target[2]}"></label><label>&nbsp;<button type="button" class="btn sm ghost" data-act="mreset">↺ Mặc định 7991</button></label></div>
  </div>
  <div id="mout"></div></div>`;
}
function drawMatrix() {
  const R = mxCompute();
  MX.types.forEach((_, j) => { const c = $(`[data-tpt="${j}"]`); if (c) c.textContent = R.ptsType[j]; });
  const lvPct = R.ptsLv.map(p => Math.round(p / (R.total || 1) * 100)), dev = lvPct.map((p, i) => p - (+MX.target[i] || 0));
  $("#mout").innerHTML = `<div class="card" style="margin-top:14px"><div class="mxsum"><div class="${Math.abs(R.total - 10) < .01 ? "ok" : "warn"}"><b>${R.total}</b><small>tổng điểm ${Math.abs(R.total - 10) < .01 ? "✓" : "(nên là 10)"}</small></div>${LV.map((l, i) => `<div class="${Math.abs(dev[i]) <= 5 ? "ok" : "warn"}"><b>${lvPct[i]}%</b><small>${l} (mục tiêu ${MX.target[i]}%)</small></div>`).join("")}</div>
  <div class="lvbar">${R.ptsLv.map((p, i) => `<i style="flex:${p || .0001}" class="l${i}">${p ? LV[i] + " " + p + "đ" : ""}</i>`).join("")}</div>
  ${mxTable(R)}
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn sm ghost" data-act="mtsv">📋 Chép bảng (dán vào Excel / Word)</button></div>
  <h4 style="margin:16px 0 0">Prompt viết bản đặc tả & đề từ ma trận này</h4>${prBox(mxPrompt(R))}
  <p class="hint">Công cụ chia lần lượt từng câu / ý cho chủ đề đang thiếu điểm nhiều nhất so với tỉ lệ số tiết, nên tổng điểm mỗi chủ đề gần đúng tỉ lệ nhưng mức độ trong từng chủ đề có thể chưa hợp lý. Hãy chỉnh lại cho hợp lý, nhất là các câu Đúng – Sai (4 ý của một câu nên cùng một chủ đề).</p></div>`;
  mountPR($("#mout"));
}

/* ================= phòng tình huống ================= */
function renderCases() {
  const S = CS();
  return `<div class="view"><div class="kicker">🧭 Phòng tình huống</div><h1 style="margin:.2em 0">Tình huống sư phạm</h1>
  <p class="lead">${CASES.length} tình huống thường gặp ở THCS và THPT. Với mỗi tình huống: chọn cách xử lý, đọc phân tích, ghi suy nghĩ của bạn, rồi dùng AI đóng vai để tập nói.</p>
  <div class="lgrid">${CASES.map((c, i) => { const s = S[c.id]; return `<a class="lcard ${s && s.pick != null ? "done" : ""}" href="#/case/${i}"><span class="st">${s && s.pick != null ? "✓ " + ["Chưa tốt", "Tạm ổn", "Tốt"][c.opts[s.pick][1]] : c.lv}</span><div class="ic">${["🎮", "📄", "🧍", "📱", "🗯️", "📭", "🚀", "⚡", "🤖", "💧"][i]}</div><b>${c.t}</b><small>${esc(c.d.slice(0, 90))}…</small></a>`; }).join("")}</div></div>`;
}
function renderCase(i) {
  i = Math.max(0, Math.min(CASES.length - 1, +i || 0)); const c = CASES[i], s = CS()[c.id] || {}, picked = s.pick != null;
  if (!s.ord) { s.ord = shuffle(c.opts.map((_, j) => j)); const S = CS(); S[c.id] = s; put("case", S); }
  const abc = `Tôi là giáo viên ${c.lv}. Tình huống (đã ẩn danh): ${c.d}
Phân tích theo mô hình ABC (tác nhân – hành vi – hệ quả): điều gì có thể đã dẫn tới hành vi, hành vi giúp học sinh “được” gì, hệ quả nào đang duy trì hành vi. Đề xuất: 2 cách xử lý ngay tại lớp, 1 cách trao đổi riêng sau giờ, 1 điều chỉnh lâu dài; điều KHÔNG nên làm. Không chẩn đoán bệnh lý; nếu có dấu hiệu cần chuyên gia, hãy nói rõ.`;
  const role = `Đóng vai ${c.role}. Bối cảnh: ${c.d}
Phản ứng như người thật, không quá dễ chịu, mỗi lần 1–3 câu. Tôi sẽ trả lời như giáo viên. Sau khoảng 6 lượt, dừng vai và nhận xét: câu nào của tôi làm căng thẳng tăng / giảm, gợi ý cách nói khác.`;
  return `<div class="view"><div class="kicker">🧭 Tình huống ${i + 1}/${CASES.length} · ${c.lv}</div><h1 style="margin:.2em 0">${c.t}</h1>
  <div class="fixnav">${CASES.map((x, j) => `<a href="#/case/${j}" class="${j === i ? "on" : ""} ${CS()[x.id] && CS()[x.id].pick != null ? "done" : ""}">${j + 1}</a>`).join("")}</div>
  <div class="card casebox">${esc(c.d)}</div>
  <h3>Bạn sẽ làm gì trước tiên?</h3><div class="opts">${s.ord.map((j, n) => { const o = c.opts[j], cls = !picked ? "" : o[1] === 2 ? "right" : j === s.pick ? "wrong" : ""; return `<button class="opt ${cls}" data-cp="${j}" ${picked ? "disabled" : ""}><span class="k">${"ABC"[n]}</span>${esc(o[0])}</button>`; }).join("")}</div>
  ${picked ? `<div class="expl">${s.ord.map(j => { const o = c.opts[j]; return `<p style="margin:4px 0"><b>${["❌ Không nên", "⚠️ Tạm ổn", "✅ Tốt"][o[1]]}:</b> ${esc(o[2])}</p>`; }).join("")}<p class="hint" style="margin:6px 0 0">Không có “đáp án duy nhất” cho tình huống sư phạm. Phân tích trên dựa trên nguyên tắc chung: giữ an toàn và thể diện cho học sinh, tìm nguyên nhân trước khi xử lý, phối hợp đúng người.</p></div>
  <h3>Suy nghĩ của bạn</h3><textarea class="feyn" data-cn="${c.id}" placeholder="Nếu là lớp của bạn, bạn sẽ nói câu đầu tiên thế nào? Còn cần biết thêm thông tin gì?">${esc(s.note || "")}</textarea>
  <h3>Tập với AI</h3><h4 style="margin:0">① Phân tích theo ABC</h4>${prBox(abc)}<h4 style="margin:10px 0 0">② AI đóng vai để bạn tập nói</h4>${prBox(role)}` : ""}
  <div class="pager">${i > 0 ? `<a class="btn ghost" href="#/case/${i - 1}">← Tình huống ${i}</a>` : `<a class="btn ghost" href="#/case">← Danh sách</a>`}${i < CASES.length - 1 ? `<a class="btn" href="#/case/${i + 1}">Tình huống ${i + 2} →</a>` : `<a class="btn acc" href="#/case">Danh sách tình huống</a>`}</div></div>`;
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
const GEX = { bad: "Soạn giáo án bài vòng lặp.", good: TEMPLATES[1].p.replace("[tên bài]", "Câu lệnh lặp for").replace("[lớp]", "10").replace("[số] tiết", "2 tiết").replace("[dán]", "[dán đúng YCCĐ]").replace("[số phút]", "90") + "\nHọc sinh: 40 em, 1/3 chưa từng lập trình. Điều kiện: phòng máy 20 máy, máy chiếu. Bạn là giáo viên Tin học THPT nhiều kinh nghiệm. Nếu thiếu thông tin, hỏi tôi trước." };
function renderGrade() {
  return `<div class="view"><div class="kicker">🔎 Chấm prompt</div><h1 style="margin:.2em 0">Prompt của bạn đủ bối cảnh lớp học chưa?</h1>
  <p class="lead">Dán prompt bạn định dùng để soạn bài, ra đề, viết nhận xét… Danh sách bên dưới cập nhật ngay khi bạn gõ.</p>
  <div class="card gradebox"><textarea id="gtx" placeholder="Dán prompt ở đây…">${esc(get("gtx", ""))}</textarea>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm ghost" data-act="gex" data-k="bad">Thử prompt tệ</button><button class="btn sm ghost" data-act="gex" data-k="good">Thử prompt tốt</button><button class="btn sm ghost" data-act="gclr">Xoá</button></div><div id="gout"></div></div></div>`;
}
const drawGrade = () => { const t = $("#gtx").value; put("gtx", t); $("#gout").innerHTML = gradeHTML(grade(t)); };

/* ================= điều hướng ================= */
function route() {
  QZ = null;
  const parts = (location.hash || "#/").slice(2).split("/"), r = parts[0] || "", a = decodeURIComponent(parts[1] || "");
  const v = $("#view"); $("#side").classList.remove("open"); setNav(r);
  let cur = null, title = "AI cho giáo viên";
  if (r === "l" && LESSONS.some(l => String(l.id) === a)) { cur = +a; v.innerHTML = renderLesson(cur); initWidgets(v); startQuiz(cur); title = `Bài ${cur + 1}. ${LESSONS[cur].t} – AI cho giáo viên`; }
  else if (r === "lib") { v.innerHTML = renderLib(a); drawLib(); title = "Thư viện mẫu – AI cho giáo viên"; }
  else if (r === "khbd") { v.innerHTML = renderKhbd(); drawKhbd(); title = "Trợ lý soạn KHBD – AI cho giáo viên"; }
  else if (r === "matrix") { v.innerHTML = renderMatrix(); drawMatrix(); title = "Ma trận đề – AI cho giáo viên"; }
  else if (r === "case") { v.innerHTML = a === "" ? renderCases() : renderCase(a); mountPR(v); title = "Tình huống sư phạm – AI cho giáo viên"; }
  else if (r === "fix") { v.innerHTML = renderFix(a); mountPR(v); const w = $("#fixw"); if (w.value) $("#fixg").innerHTML = gradeHTML(grade(w.value), true); title = "Sửa prompt – AI cho giáo viên"; }
  else if (r === "grade") { v.innerHTML = renderGrade(); drawGrade(); title = "Chấm prompt – AI cho giáo viên"; }
  else { v.innerHTML = renderHome(); }
  document.title = title; renderSide(cur);
  window.scrollTo(0, 0);
}
const rerender = () => { const y = scrollY; route(); scrollTo(0, y); };
function saveMX() { put("mx", MX); }
document.addEventListener("click", e => {
  const a = e.target.closest("[data-act]");
  if (a) {
    const act = a.dataset.act;
    if (act === "menu") $("#side").classList.toggle("open");
    if (act === "theme") setTheme(!document.body.classList.contains("dark"));
    if (act === "copy") copyText(a.closest(".pr").dataset.p, a);
    if (act === "requiz") { startQuiz(QZ.id); $("#qbox").scrollIntoView({ behavior: RM ? "auto" : "smooth" }); }
    if (act === "kex") { K = Object.assign({}, KEX); put("khbd", K); rerender(); }
    if (act === "kreset") { K = Object.assign({}, KDEF); put("khbd", K); rerender(); }
    if (act === "kall") copyText(kPrompts(K).map((p, i) => `===== Prompt ${i + 1} =====\n${p}`).join("\n\n"), a);
    if (act === "mtadd") { MX.topics.push(["", 2]); saveMX(); rerender(); }
    if (act === "mtdel") { MX.topics.splice(+a.dataset.i, 1); saveMX(); rerender(); }
    if (act === "mreset") { MX = JSON.parse(JSON.stringify(Object.assign({}, MDEF, { topics: MX.topics, mon: MX.mon, lop: MX.lop, ky: MX.ky, time: MX.time }))); saveMX(); rerender(); }
    if (act === "mtsv") copyText(mxTable(mxCompute(), true).map(r => r.join("\t")).join("\n"), a);
    if (act === "fixcheck") fixCheck(+a.dataset.i);
    if (act === "fixans") { const b = $("#fixans"); b.hidden = !b.hidden; }
    if (act === "gex") { $("#gtx").value = GEX[a.dataset.k]; drawGrade(); }
    if (act === "gclr") { $("#gtx").value = ""; drawGrade(); }
    return;
  }
  const pp = e.target.closest("[data-pp]"); if (pp) { pp.classList.toggle("on"); readK(); drawKhbd(); return; }
  const cp = e.target.closest("[data-cp]"); if (cp) { const i = +((location.hash.split("/")[2]) || 0), c = CASES[i], S = CS(); S[c.id] = Object.assign(S[c.id] || {}, { pick: +cp.dataset.cp }); put("case", S); if (nCase() === CASES.length) confetti(); rerender(); return; }
  const o = e.target.closest(".opt[data-q]"); if (o) return answer(+o.dataset.q, +o.dataset.o);
  const fs = e.target.closest("[data-fst]"); if (fs) { LF.st = fs.dataset.fst; $$("[data-fst]").forEach(b => b.classList.toggle("on", b === fs)); drawLib(); return; }
  const fi = e.target.closest("[data-fsit]"); if (fi) { LF.sit = fi.dataset.fsit; $$("[data-fsit]").forEach(b => b.classList.toggle("on", b === fi)); drawLib(); return; }
  if (e.target.closest("[data-ffav]")) { LF.fav = !LF.fav; e.target.closest("[data-ffav]").classList.toggle("on", LF.fav); drawLib(); return; }
  const fv = e.target.closest("[data-fav]"); if (fv) { const k = fv.dataset.fav; FAV[k] ? delete FAV[k] : FAV[k] = 1; put("fav", FAV); fv.classList.toggle("on", !!FAV[k]); toast(FAV[k] ? "Đã lưu mẫu ⭐" : "Đã bỏ lưu"); if (LF.fav) drawLib(); return; }
  const fl = e.target.closest("[data-fill]"); if (fl) return openFill(fl.dataset.fill);
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "lq") { LF.q = t.value; drawLib(); }
  if (t.id === "gtx") drawGrade();
  if (t.id === "fixw") { const i = +((location.hash.split("/")[2]) || 0); FIX[i] = Object.assign(FIX[i] || {}, { w: t.value }); put("fix", FIX); $("#fixg").innerHTML = t.value.trim() ? gradeHTML(grade(t.value), true) : ""; }
  if (t.closest("#kf")) { readK(); drawKhbd(); }
  if (t.matches("[data-cn]")) { const S = CS(); S[t.dataset.cn] = Object.assign(S[t.dataset.cn] || {}, { note: t.value }); put("case", S); }
  if (t.matches("[data-tp]")) { const i = +t.dataset.tp, f = +t.dataset.f; MX.topics[i][f] = f ? Math.max(0, +t.value || 0) : t.value; saveMX(); drawMatrix(); }
  if (t.matches("[data-ty]")) { const j = +t.dataset.ty, f = t.dataset.f; if (f === "pt") MX.types[j].pt = Math.max(0, +t.value || 0); else MX.types[j].lv[+f] = Math.max(0, Math.round(+t.value || 0)); saveMX(); drawMatrix(); }
  if (t.matches("[data-tg]")) { MX.target[+t.dataset.tg] = +t.value || 0; saveMX(); drawMatrix(); }
  if (t.matches("[data-m]")) { MX[t.dataset.m] = t.dataset.m === "time" ? (+t.value || 45) : t.value; saveMX(); drawMatrix(); }
});
document.addEventListener("change", e => { if (e.target.matches("[data-kc]")) { const c = get("kchk", {}); c[e.target.dataset.kc] = e.target.checked; put("kchk", c); } });
function setTheme(d) { document.body.classList.toggle("dark", d); $("#themeBtn").textContent = d ? "☀️" : "🌙"; put("dark", d); const m = $(".side .mtools [data-act=theme]"); if (m) m.textContent = d ? "☀️ Sáng" : "🌙 Tối"; }
setTheme(get("dark", false));
window.addEventListener("hashchange", route);
window.addEventListener("storage", e => { if (e.key && e.key.startsWith(P)) { QS = get("quiz", {}); FIX = get("fix", {}); FAV = get("fav", {}); } });
route();
