"use strict";
/* ================= tiện ích ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const P = "pdt:";
const get = (k, d) => { try { const v = localStorage.getItem(P + k); return v === null ? d : (JSON.parse(v) ?? d); } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dayNum = d => { d = d || new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000); };
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1800); }
function confetti() {
  if (RM) return; const c = document.createElement("canvas"); c.width = innerWidth; c.height = innerHeight; c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:99"; document.body.appendChild(c);
  const x = c.getContext("2d"), cols = ["#0f766e", "#d97706", "#15924a", "#7c3aed", "#e8553e"], ps = Array.from({ length: 110 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -12 - 3, r: Math.random() * 6, s: 6 + Math.random() * 6, c: cols[Math.random() * 5 | 0] }));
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
const ALLT = ROAD.flatMap(p => p.tasks);
const roadState = () => Object.assign({ start: "", weeks: 12, type: "nc", done: {} }, get("road", {}));
const nRoad = () => { const d = roadState().done; return ALLT.filter(t => d[t[0]]).length; };

/* ================= chấm prompt: 7 mảnh của prompt đề tài ================= */
const GR = [
  { k: "role", n: "Vai trò", re: /\b(ban la|dong vai|vai tro|voi tu cach|you are|act as)\b/, tip: "Thêm “Bạn là giảng viên hướng dẫn / người phản biện / kỹ sư …”." },
  { k: "goal", n: "Mục tiêu", re: /(muc tieu|toi can|toi muon|chung toi can|lam sao de|giup toi (chot|chon|hieu|tim|lap|viet|soat|sua)|goal|i need|\btask\b|nhiem vu|cau hoi nghien cuu|toi (dang|sap) (tim|lam|doc|khao sat|hoi)|toi chon|toi gap loi|truoc khi (viet|phan tich))/, tip: "Nói rõ lượt này bạn cần gì: chốt đề tài, hiểu lỗi, lập kế hoạch…" },
  { k: "ctx", n: "Bối cảnh", re: /(do an|khoa luan|nckh|nghien cuu khoa hoc|bai tap lon|luan van|\bmon\b|nganh|sinh vien nam|\d+\s*(tuan|thang)|han nop|deadline|giang vien|hoc ky|de tai|du an|\brepo\b|tieng viet|khao sat \d+|web app|fine-tune)/, tip: "Loại đề tài, ngành / môn, năm học, thời hạn, yêu cầu của giảng viên." },
  { k: "res", n: "Nguồn lực", re: /(gpu|colab|\bram\b|\bcpu\b|du lieu (co san|cong khai)|dataset|ky nang|biet python|pytorch|nhom \d|\d+ (nguoi|thanh vien)|lam mot minh|rang buoc|kaggle|may tinh|server|python \d|moi truong|\bt4\b|\d+\s?gb|torch|transformers|phien ban|thu vien)/, tip: "Bạn có gì: kỹ năng, máy móc / GPU, dữ liệu, số người, phiên bản thư viện." },
  { k: "src", n: "Tài liệu / đầu vào", re: /(abstract|tai lieu (toi|duoi|sau|dinh kem)|bai bao (toi|duoi|sau)|dan (duoi|sau|vao|o day)|\[dan|dinh kem|traceback|thong bao loi|code (duoi|sau|toi thieu|lien quan)|ghi chu (cua toi|duoi)|chi dua (tren|vao)|chi dung|bang ket qua|ma tran tai lieu|du lieu (khao sat|cua toi|da)|ket qua (that|cua toi)|confusion matrix|claude\.md|agents\.md|\.py\b|src\/)/, tip: "Đưa văn bản, ghi chú, code, traceback… và dặn AI chỉ dựa vào đó." },
  { k: "fmt", n: "Định dạng", re: /(bang|dang bang|dinh dang|danh sach|\bcot\b|json|markdown|gach dau dong|de cuong|dan y|checklist|moi (y|muc|dong|rui ro)|tung buoc|liet ke|\d+ (cum|chuoi|phien ban|phuong an|cau|truong hop|muc)|\|)/, tip: "Mô tả kết quả trả về: bảng với cột nào, danh sách mấy mục…" },
  { k: "check", n: "Tiêu chí", re: /(tieu chi|xong khi|dieu kien|kiem tra|kiem chung|pytest|\btest\b|chi so|macro-f1|\bf1\b|accuracy|danh gia|phai co|moi y tuong phai|phan bien|rui ro|khong (bia|them so lieu|them bai)|can kiem tra)/, tip: "Thế nào là đạt? Kiểm tra bằng gì? Dặn không bịa nguồn / số liệu." }
];
const GB = [
  { k: "ask", n: "Cho AI hỏi lại", re: /(hoi (toi|lai)|neu (chua ro|can them|thieu))/, tip: "“Nếu cần thêm thông tin, hãy hỏi tôi trước.”" },
  { k: "unsure", n: "Tách phần không chắc", re: /(khong chac|noi ro|\[can kiem tra\])/, tip: "“Chỗ nào không chắc, hãy nói rõ là không chắc.”" }
];
function grade(text) { const t = norm(text), h = {}; GR.concat(GB).forEach(g => h[g.k] = g.re.test(t)); return { h, s: GR.filter(g => h[g.k]).length, w: text.trim() ? text.trim().split(/\s+/).length : 0 }; }
function gradeHTML(r, brief) {
  const s = r.s, msg = !r.w ? "Dán hoặc gõ prompt để chấm." : s >= 6 ? "Rất đầy đủ. AI có gần như mọi thứ nó cần." : s >= 4 ? "Khá ổn, bổ sung các mảnh còn thiếu sẽ tốt hơn nhiều." : "Còn thiếu nhiều bối cảnh, AI sẽ phải tự đoán.";
  return `<div class="gscore"><div class="ring" style="--p:${s / 7 * 100}"><b>${s}/7</b></div><div><b>${msg}</b>${r.w && r.w < 25 ? `<br><small class="hint">Prompt mới ${r.w} từ, thường là quá ngắn cho việc đề tài.</small>` : ""}</div></div>
  ${brief ? "" : `<div class="glist">${GR.map((g, i) => `<div class="${r.h[g.k] ? "y" : "n"}" style="animation-delay:${i * .04}s"><span class="i">${r.h[g.k] ? "✅" : "➕"}</span><div><b>${i + 1}. ${g.n}</b>${r.h[g.k] ? "" : `<small>${g.tip}</small>`}</div></div>`).join("")}
  ${GB.map(g => `<div class="${r.h[g.k] ? "y" : ""}"><span class="i">${r.h[g.k] ? "⭐" : "☆"}</span><div><b>Điểm cộng · ${g.n}</b>${r.h[g.k] ? "" : `<small>${g.tip}</small>`}</div></div>`).join("")}</div>
  <p class="hint" style="margin-top:8px">Máy chấm chỉ dò từ khoá, không hiểu nghĩa. Prompt nối tiếp trong cùng cuộc trò chuyện thường điểm thấp hơn vì AI đã có bối cảnh, điều đó bình thường.</p>`}`;
}

/* ================= khung ================= */
function renderSide(cur) {
  const n = LESSONS.filter(l => passed(l.id)).length;
  $("#side").innerHTML = `<div class="mtools"><a class="btn sm ghost" href="#/">🏠 Trang chủ</a><button class="btn sm ghost" data-act="theme">${document.body.classList.contains("dark") ? "☀️ Sáng" : "🌙 Tối"}</button></div>
  <div class="overall">Đã qua <b>${n}/${LESSONS.length}</b> bài (quiz ≥ 70%)<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div>
  <h4>Bài học</h4>${LESSONS.map(l => `<a href="#/l/${l.id}" class="${passed(l.id) ? "done" : ""} ${cur === l.id ? "on" : ""}"><span class="num">${passed(l.id) ? "✓" : l.id + 1}</span><span>${l.t}</span>${QS[l.id] != null ? `<span class="sc">${QS[l.id]}%</span>` : ""}</a>`).join("")}
  <h4>Công cụ</h4><a href="#/road"><span class="num">🗓️</span>Lộ trình theo tuần<span class="sc">${nRoad()}/${ALLT.length}</span></a><a href="#/lib"><span class="num">📚</span>Thư viện mẫu prompt</a><a href="#/builder"><span class="num">🛠️</span>Bộ dựng prompt</a><a href="#/fix"><span class="num">🩹</span>Sửa prompt tệ → tốt<span class="sc">${nFix()}/${FIXES.length}</span></a><a href="#/grade"><span class="num">🔎</span>Chấm prompt của bạn</a>
  <h4>Khoá liên quan</h4><a href="../prompt_slide/prompt_slide.html"><span class="num">🎞️</span>Prompt tạo slide</a><a href="../lam_viec_voi_claude/lam_viec_voi_claude.html"><span class="num">🧭</span>Làm việc với Claude</a>`;
}
const setNav = r => $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.r === r));

/* ================= trang chủ ================= */
function renderHome() {
  const n = LESSONS.filter(l => passed(l.id)).length, last = get("last", null), nx = LESSONS.find(l => !passed(l.id));
  const go = last != null && !passed(last) ? last : nx ? nx.id : 0, rs = roadState();
  return `<div class="view"><section class="hero"><div><div class="kicker">Kỹ năng · Đồ án môn học · NCKH · Khoá luận</div>
  <h1>Dùng <em>prompt</em> để làm đề tài</h1>
  <p class="lead">Từ chọn đề tài, đề cương, đọc tài liệu đến code và thực nghiệm: dùng Claude, ChatGPT, Gemini và coding agent đúng cách, nhanh hơn mà vẫn trung thực, vẫn hiểu việc mình làm.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn acc" href="#/l/${go}">${n ? "Học tiếp" : "Bắt đầu"} · Bài ${go + 1}</a><a class="btn ghost" href="#/road">🗓️ ${rs.start ? "Lộ trình của tôi" : "Lập lộ trình"}</a></div>
  <div class="overall" style="margin:18px 0 0">Đã qua <b>${n}/${LESSONS.length}</b> bài · lộ trình <b>${nRoad()}/${ALLT.length}</b> việc · sửa <b>${nFix()}/${FIXES.length}</b> prompt tệ<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div></div>
  <div class="deck" aria-hidden="true"><div class="sl"><b>🎯 Chủ đề rộng</b><p>“Ứng dụng AI cho tiếng Việt”
↓ thu hẹp
“Dịch ngược có cải thiện macro-F1 của PhoBERT trên bình luận sản phẩm không?”</p></div><div class="sl"><b>🔎 Đọc tài liệu</b><p>AI: từ khoá & trích xuất
Bạn: tìm trên Scholar, đọc, kiểm chứng
❌ không xin AI danh sách bài báo</p></div><div class="sl"><b>💻 Coding agent</b><p>CLAUDE.md / AGENTS.md
Task nhỏ · Xong khi: pytest pass
git commit → đọc diff → hiểu code</p></div></div></section>
  <h3>Công cụ</h3><div class="tools">
  <a class="tool" href="#/road"><div class="ic">🗓️</div><b>Lộ trình theo tuần</b><small>Nhập ngày bắt đầu & số tuần → checklist ${ALLT.length} việc kèm mẫu prompt</small></a>
  <a class="tool" href="#/lib"><div class="ic">📚</div><b>Thư viện mẫu</b><small>${TEMPLATES.length} prompt theo giai đoạn, điền chỗ trống rồi chép</small></a>
  <a class="tool" href="#/builder"><div class="ic">🛠️</div><b>Bộ dựng prompt</b><small>Điền thông tin đề tài một lần → chuỗi 5 prompt</small></a>
  <a class="tool" href="#/fix"><div class="ic">🩹</div><b>Sửa prompt tệ</b><small>${FIXES.length} bài: tìm lỗi, viết lại, so đáp án · <span style="text-decoration:underline">🔎 chấm prompt</span></small></a></div>
  <h3>Bài học</h3><div class="lgrid">${LESSONS.map(l => `<a class="lcard ${passed(l.id) ? "done" : ""}" href="#/l/${l.id}"><span class="st">${passed(l.id) ? "✓ " + QS[l.id] + "%" : QS[l.id] != null ? QS[l.id] + "%" : "Bài " + (l.id + 1)}</span><div class="ic">${l.icon}</div><b>${l.t}</b><small>${l.s}</small></a>`).join("")}</div></div>`;
}

/* ================= bài học + quiz ================= */
function renderLesson(id) {
  const l = LESSONS[id]; put("last", id);
  const pv = LESSONS[id - 1], nx = LESSONS[id + 1];
  return `<div class="view"><div class="lhead"><div class="kicker">${l.icon} Bài ${id + 1}/${LESSONS.length}</div><h1>${l.t}</h1></div>${l.html}
  <section class="qbox" id="qbox"></section>
  <div class="pager">${pv ? `<a class="btn ghost" href="#/l/${pv.id}">← ${pv.t}</a>` : "<span></span>"}${nx ? `<a class="btn" href="#/l/${nx.id}">${nx.t} →</a>` : `<a class="btn acc" href="#/road">🗓️ Lập lộ trình đề tài</a>`}</div></div>`;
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
const ANAT = [
  ["role", "Bạn là giảng viên hướng dẫn NCKH ngành Khoa học máy tính, thực tế và khó tính.", "câu trả lời chung chung, thiếu góc nhìn học thuật"],
  ["goal", "Tôi cần chốt 1 câu hỏi nghiên cứu làm được.", "AI không biết lượt này cần gì nên trả lời lan man"],
  ["ctx", "Đề tài NCKH sinh viên năm 3 ngành CNTT, có 12 tuần.", "gợi ý quá lớn hoặc quá nhỏ so với loại đề tài và thời hạn"],
  ["res", "Biết Python, PyTorch cơ bản; chỉ có Colab miễn phí; làm một mình.", "gợi ý mô hình cần GPU mạnh hoặc kỹ năng bạn chưa có"],
  ["src", "Dựa trên 5 abstract tôi dán dưới đây, không thêm nguồn ngoài.", "AI có thể nhắc tới bài báo hoặc dataset không tồn tại"],
  ["fmt", "Trả lời bảng: Ý tưởng | Câu hỏi NC | Dữ liệu | Rủi ro | Khả thi 1–5.", "đoạn văn dài, khó so sánh các phương án"],
  ["check", "Mỗi ý tưởng phải có dataset công khai và baseline chạy được trên Colab.", "không có cách lọc, ý nào cũng “nghe hay”"]
];
const FUN = {
  nlp: ["💬 NLP tiếng Việt", ["Xử lý ngôn ngữ tiếng Việt", "Phân tích cảm xúc", "Cảm xúc theo khía cạnh trên bình luận sản phẩm", "ABSA cho bình luận điện thoại trên một bộ dữ liệu công khai", "Dịch ngược để tăng cường dữ liệu có cải thiện macro-F1 của PhoBERT không?"]],
  yte: ["🩺 AI trong y tế", ["AI trong y tế", "Chẩn đoán hình ảnh", "Ảnh X-quang ngực", "Phân loại viêm phổi / bình thường trên bộ ảnh công khai", "CNN nhỏ vs. transfer learning: recall lớp viêm phổi khi chạy trên Colab"]],
  attt: ["🛡️ An toàn thông tin", ["An toàn thông tin", "Phát hiện mã độc", "Phân loại họ mã độc Windows (PE)", "Biến file nhị phân thành ảnh xám rồi phân loại bằng CNN", "CNN tự xây vs. mô hình pretrained: accuracy & macro-F1 trên một bộ dữ liệu công khai"]]
};
const FUNL = ["Lĩnh vực", "Bài toán", "Đối tượng / dữ liệu", "Nhiệm vụ cụ thể", "Câu hỏi nghiên cứu đo được"];
const FEAS = [["data", "Dữ liệu sẵn có"], ["time", "Vừa thời gian"], ["skill", "Vừa kỹ năng"], ["hw", "Máy móc đủ"], ["like", "Bạn hứng thú"], ["value", "Có giá trị / điểm mới"]];
const FEX = { a: ["“Chatbot y tế tiếng Việt dùng LLM tự huấn luyện”", { data: 1, time: 1, skill: 2, hw: 1, like: 5, value: 4 }], b: ["“Phân loại bình luận sản phẩm theo khía cạnh, so sánh 3 mô hình”", { data: 5, time: 4, skill: 4, hw: 4, like: 3, value: 3 }] };
const RQS = [
  ["AI có giúp ích cho giáo dục không?", 0, "Quá rộng, không đo được, không rõ dữ liệu."],
  ["Tăng cường dữ liệu bằng dịch ngược có cải thiện macro-F1 của PhoBERT trên tập bình luận sản phẩm không?", 1, "Rõ phương pháp, mô hình, dữ liệu và chỉ số."],
  ["Xây dựng hệ thống nhận diện khuôn mặt tốt nhất thế giới.", 0, "Không làm được, “tốt nhất” không đo được."],
  ["Mô hình nhẹ (MobileNet) giữ được bao nhiêu % accuracy so với ResNet-50 khi phân loại 10 loại bệnh lá cây, với thời gian suy luận trên CPU dưới 100 ms?", 1, "Cụ thể, đo được, có ràng buộc thực tế."],
  ["Tìm hiểu về blockchain.", 0, "Là chủ đề tìm hiểu, chưa phải câu hỏi nghiên cứu."],
  ["Web cảnh báo tư thế ngồi sai phát hiện gù lưng chính xác đến đâu trên 200 ảnh tự thu trong điều kiện ánh sáng phòng học?", 1, "Hợp với đồ án: có sản phẩm và cách đánh giá cụ thể."]
];
const MAT = { cols: ["Ngôn ngữ", "Miền dữ liệu", "Phương pháp", "Chỉ số"], rows: [["Bài A (2021)", "Tiếng Anh", "Nhà hàng", "BERT", "F1"], ["Bài B (2019)", "Tiếng Anh", "Laptop", "LSTM", "Accuracy"], ["Bài C (2022)", "Tiếng Trung", "Điện thoại", "BERT", "F1"], ["Bài D (2020)", "Tiếng Việt", "Nhà hàng", "SVM", "Accuracy"], ["Bài E (2024)", "Tiếng Anh", "Khách sạn", "LLM prompting", "F1"]], gap: [[3, 1], [3, 3], [3, 4], [2, 2]] };
const CITE = ["Tra đúng tiêu đề trên Google Scholar / Semantic Scholar", "Đối chiếu tác giả, năm, nơi đăng (hội nghị / tạp chí)", "Mở DOI hoặc trang hội nghị, thấy bản PDF thật", "Tìm tận mắt câu / con số bạn định trích trong bài", "Lưu PDF và thêm vào trình quản lý tài liệu (ví dụ Zotero)"];
const SPLIT = [["Lấy 200 ảnh mẫu, gán nhãn đúng / sai tư thế", "file labels.csv có 200 dòng"], ["Hàm đọc webcam → keypoint (pose estimation)", "in ra toạ độ 3 điểm tai, vai, hông"], ["Hàm tính góc cổ – vai từ keypoint", "pytest pass 4 trường hợp"], ["Ngưỡng cảnh báo + đánh giá trên 200 ảnh", "in precision / recall"], ["Giao diện web hiển thị cảnh báo", "chạy được trên Chrome, cảnh báo sau 5 giây ngồi sai"], ["README + hướng dẫn chạy", "người khác chạy lại được trong 10 phút"]];
const TRAPS = [
  ["Chuẩn hoá (fit StandardScaler) trên toàn bộ dữ liệu, rồi mới chia train / test.", 1, "Rò rỉ dữ liệu: thống kê của tập test lọt vào lúc huấn luyện. Chia trước, fit trên train."],
  ["Chọn siêu tham số theo kết quả trên tập test, rồi báo cáo kết quả trên chính tập test đó.", 1, "Kết quả bị lạc quan. Dùng tập validation (hoặc cross-validation) để chọn, test chỉ dùng một lần cuối."],
  ["Dữ liệu 95% lớp “bình thường”, báo cáo accuracy 96% là kết quả chính.", 1, "Đoán toàn lớp đa số đã được 95%. Báo cáo F1 / macro-F1, confusion matrix và so với baseline."],
  ["Cố định seed, chạy 3 seed, báo trung bình ± độ lệch chuẩn; tập test tách ra trước mọi tiền xử lý.", 0, "Đây là cách làm tốt: kết quả tái lập được và thấy được độ dao động."],
  ["Ảnh của cùng một bệnh nhân xuất hiện ở cả tập train và tập test.", 1, "Rò rỉ theo đối tượng: mô hình có thể “nhớ” bệnh nhân. Chia theo bệnh nhân, không theo ảnh."],
  ["So sánh mô hình của mình (tinh chỉnh 2 tuần) với baseline để nguyên tham số mặc định.", 1, "So sánh chưa công bằng: baseline cũng cần được tinh chỉnh ở mức hợp lý, hoặc phải nói rõ hạn chế này."]
];
const WG = {
  anatomy(el) {
    const on = new Set(ANAT.map(a => a[0]));
    const draw = () => {
      const miss = ANAT.filter(a => !on.has(a[0])), lv = miss.length === 0 ? 2 : miss.length <= 2 ? 1 : 0;
      el.innerHTML = `<div class="wt">🧩 Bật / tắt từng mảnh, xem prompt thay đổi</div><div class="chips">${ANAT.map((a, i) => `<button class="${on.has(a[0]) ? "on" : ""}" data-an="${a[0]}"><span class="pc c${i + 1}">${i + 1}</span> ${GR[i].n}</button>`).join("")}</div>
      <div class="meter">${ANAT.map(a => `<i class="${on.has(a[0]) ? "on" : ""}"></i>`).join("")}</div>
      <div class="anat-out">${ANAT.map((a, i) => on.has(a[0]) ? `<span style="box-shadow:inset 0 -3px 0 var(--c${i + 1})">${a[1]}</span> ` : "").join("")}Hãy gợi ý hướng đề tài về phân tích cảm xúc tiếng Việt.</div>
      <div class="anat-res lv${lv}">${lv === 2 ? "✅ Đủ 7 mảnh: AI biết bạn là ai, cần gì, có gì, dựa vào đâu, trả về ra sao và lọc theo tiêu chí nào." : "<b>Có thể xảy ra:</b> " + miss.map(a => a[2]).join("; ") + "."}</div>`;
    };
    el.addEventListener("click", e => { const b = e.target.closest("[data-an]"); if (!b) return; const k = b.dataset.an; on.has(k) ? on.delete(k) : on.add(k); draw(); });
    draw();
  },
  funnel(el) {
    let k = "nlp", lv = 0;
    const draw = () => { const c = FUN[k][1];
      el.innerHTML = `<div class="wt">🔻 Phễu thu hẹp đề tài</div><div class="chips">${Object.entries(FUN).map(([key, v]) => `<button class="${key === k ? "on" : ""}" data-fn="${key}">${v[0]}</button>`).join("")}</div>
      <div class="funnel">${c.slice(0, lv + 1).map((t, i) => `<div class="fl" style="--i:${i}"><small>${i + 1}. ${FUNL[i]}</small><b>${esc(t)}</b></div>`).join("")}</div>
      <div style="text-align:center;margin-top:10px">${lv < c.length - 1 ? `<button class="btn sm acc" data-fnx>Thu hẹp ↓ <span class="hint" style="color:inherit;opacity:.8">(${FUNL[lv + 1]})</span></button>` : `<button class="btn sm ghost" data-fn0>↺ Làm lại</button>`}</div>
      ${lv === c.length - 1 ? `<p class="tip" style="margin-top:10px">Mỗi tầng trả lời một câu: <b>bài toán gì → đối tượng / dữ liệu nào → nhiệm vụ cụ thể → đo bằng gì</b>. Câu cuối mới đủ cụ thể để làm đề cương.</p>` : ""}`; };
    el.addEventListener("click", e => { const f = e.target.closest("[data-fn]"); if (f) { k = f.dataset.fn; lv = 0; draw(); } if (e.target.closest("[data-fnx]")) { lv++; draw(); } if (e.target.closest("[data-fn0]")) { lv = 0; draw(); } });
    draw();
  },
  feas(el) {
    let v = { data: 3, time: 3, skill: 3, hw: 3, like: 3, value: 3 }, name = "Đề tài của bạn";
    const draw = () => {
      const avg = FEAS.reduce((s, [k]) => s + v[k], 0) / FEAS.length, low = FEAS.filter(([k]) => v[k] <= 2), crit = ["data", "time", "hw"].some(k => v[k] <= 1);
      const verdict = crit ? ["lv0", "⛔ Rủi ro rất cao: thiếu điều kiện cứng (dữ liệu / thời gian / máy móc). Đổi hướng hoặc thu hẹp mạnh."] : avg >= 3.7 && !low.length ? ["lv2", "✅ Khả thi tốt. Mang phương án này đi hỏi giảng viên."] : ["lv1", "⚠️ Làm được nhưng cần xử lý điểm yếu trước khi chốt."];
      el.innerHTML = `<div class="wt">⚖️ Chấm độ khả thi (1 = rất kém, 5 = rất tốt)</div><div class="chips"><button data-fx="a">Ví dụ: ${FEX.a[0]}</button><button data-fx="b">Ví dụ: ${FEX.b[0]}</button></div>
      <p style="margin:6px 0 4px"><b>${esc(name)}</b></p><div class="feas">${FEAS.map(([k, t]) => `<label><span>${t}</span><input type="range" min="1" max="5" value="${v[k]}" data-fs="${k}"><b>${v[k]}</b></label>`).join("")}</div>
      <div class="anat-res ${verdict[0]}">${verdict[1]} <small class="hint">(trung bình ${avg.toFixed(1)}/5)</small>${low.length ? `<br>Điểm yếu: ${low.map(([, t]) => t).join(", ")}. Hỏi AI: “Với điểm yếu này, có cách thu hẹp đề tài nào để khắc phục không?”` : ""}</div>`;
    };
    el.addEventListener("input", e => { const s = e.target.closest("[data-fs]"); if (s) { v[s.dataset.fs] = +s.value; const y = s.dataset.fs; draw(); const ns = $(`[data-fs="${y}"]`, el); if (ns) ns.focus(); } });
    el.addEventListener("click", e => { const b = e.target.closest("[data-fx]"); if (b) { const x = FEX[b.dataset.fx]; name = x[0]; v = Object.assign({}, x[1]); draw(); } });
    draw();
  },
  rq(el) {
    const ans = {};
    const draw = () => { const n = Object.keys(ans).length, ok = RQS.filter((q, i) => ans[i] === q[1]).length;
      el.innerHTML = `<div class="wt">🧐 Câu hỏi nghiên cứu: tốt hay cần sửa?</div><div class="rqs">${RQS.map((q, i) => `<div class="rq ${ans[i] == null ? "" : ans[i] === q[1] ? "ok" : "no"}"><div>${esc(q[0])}</div>${ans[i] == null ? `<div class="chips" style="margin:6px 0 0"><button data-rq="${i}" data-v="1">👍 Tốt</button><button data-rq="${i}" data-v="0">✏️ Cần sửa</button></div>` : `<small>${ans[i] === q[1] ? "✅" : "❌"} ${q[1] ? "Tốt" : "Cần sửa"}: ${esc(q[2])}</small>`}</div>`).join("")}</div>
      ${n === RQS.length ? `<p class="tip" style="margin-top:10px">Bạn đúng <b>${ok}/${RQS.length}</b>. Câu tốt luôn nói rõ <b>làm gì, trên dữ liệu nào, đo bằng gì</b>.</p>` : ""}`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-rq]"); if (b) { ans[+b.dataset.rq] = +b.dataset.v; draw(); } });
    draw();
  },
  matrix(el) {
    let g = false;
    const isG = (r, c) => g && MAT.gap.some(([a, b]) => a === r && b === c);
    const draw = () => { el.innerHTML = `<div class="wt">🗂️ Ma trận tài liệu (dữ liệu minh hoạ)</div><div style="overflow-x:auto"><table class="tbl sm mat"><tr><th>Bài</th>${MAT.cols.map(c => `<th>${c}</th>`).join("")}</tr>${MAT.rows.map((r, i) => `<tr>${r.map((c, j) => `<td class="${isG(i, j) ? "gp" : ""}">${c}</td>`).join("")}</tr>`).join("")}</table></div>
      <div style="text-align:center;margin-top:8px"><button class="btn sm ${g ? "ghost" : "acc"}" data-mx>${g ? "↺ Ẩn" : "🔦 Tìm khoảng trống"}</button></div>
      ${g ? `<div class="route-res">Chỉ <b>1/5</b> bài làm tiếng Việt, và bài đó dùng <b>SVM</b> với <b>accuracy</b>, chưa có ai thử mô hình tiền huấn luyện hay đánh giá bằng F1 cho tiếng Việt; miền <b>điện thoại</b> mới chỉ có tiếng Trung.<br>👉 Khoảng trống: <b>mô hình tiền huấn luyện cho ABSA tiếng Việt, đánh giá bằng F1, trên miền mới</b>.</div>` : ""}`; };
    el.addEventListener("click", e => { if (e.target.closest("[data-mx]")) { g = !g; draw(); } });
    draw();
  },
  cite(el) {
    const d = new Set();
    const draw = () => { el.innerHTML = `<div class="wt">✅ Kiểm chứng một trích dẫn trước khi dùng</div>
      <div class="citeex">“Nguyen, T. &amp; Tran, H. (2023). <i>Aspect-based sentiment analysis for Vietnamese with large language models.</i> Proceedings of …” <small class="hint">(ví dụ do AI đưa ra: chưa rõ có thật hay không)</small></div>
      <div class="steps">${CITE.map((s, i) => `<button class="${d.has(i) ? "on" : ""}" data-ct="${i}"><span>${d.has(i) ? "✓" : i + 1}</span>${s}</button>`).join("")}</div>
      <div class="anat-res ${d.size === CITE.length ? "lv2" : "lv1"}">${d.size === CITE.length ? "✅ Đã đủ 5 bước: giờ mới được đưa vào danh mục tài liệu tham khảo." : `Còn ${CITE.length - d.size} bước. <b>Dấu hiệu nghi ngờ:</b> không tìm thấy tiêu đề; DOI dẫn sang bài khác; tác giả có thật nhưng không có bài này; năm hoặc nơi đăng không khớp.`}</div>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-ct]"); if (b) { const i = +b.dataset.ct; d.has(i) ? d.delete(i) : d.add(i); draw(); } });
    draw();
  },
  split(el) {
    let s = false;
    const draw = () => { el.innerHTML = `<div class="wt">✂️ Một task lớn → nhiều task nhỏ kiểm tra được</div>
      ${s ? `<div class="tasks">${SPLIT.map((t, i) => `<div class="tk" style="animation-delay:${i * .07}s"><b>${i + 1}. ${t[0]}</b><small>Xong khi: ${t[1]}</small></div>`).join("")}</div>` : `<div class="bigtask">❌ “Làm hệ thống web cảnh báo tư thế ngồi sai cho tôi.”</div>`}
      <div style="text-align:center;margin-top:10px"><button class="btn sm ${s ? "ghost" : "acc"}" data-sp>${s ? "↺ Gộp lại" : "✂️ Chia nhỏ"}</button></div>
      ${s ? `<p class="hint" style="margin-top:8px">Giao cho agent <b>từng task một</b>, commit sau mỗi task, đọc diff và tự chạy kiểm tra trước khi sang task tiếp.</p>` : ""}`; };
    el.addEventListener("click", e => { if (e.target.closest("[data-sp]")) { s = !s; draw(); } });
    draw();
  },
  trap(el) {
    const ans = {};
    const draw = () => { const n = Object.keys(ans).length, ok = TRAPS.filter((q, i) => ans[i] === q[1]).length;
      el.innerHTML = `<div class="wt">🪤 Ổn hay có vấn đề?</div><div class="rqs">${TRAPS.map((q, i) => `<div class="rq ${ans[i] == null ? "" : ans[i] === q[1] ? "ok" : "no"}"><div>${esc(q[0])}</div>${ans[i] == null ? `<div class="chips" style="margin:6px 0 0"><button data-tr="${i}" data-v="0">👌 Ổn</button><button data-tr="${i}" data-v="1">🚩 Có vấn đề</button></div>` : `<small>${ans[i] === q[1] ? "✅" : "❌"} ${q[1] ? "Có vấn đề" : "Ổn"}: ${esc(q[2])}</small>`}</div>`).join("")}</div>
      ${n === TRAPS.length ? `<p class="tip" style="margin-top:10px">Bạn đúng <b>${ok}/${TRAPS.length}</b>. Dán thiết kế thí nghiệm của mình vào prompt “Soát thiết kế thí nghiệm” bên dưới để AI tìm thêm.</p>` : ""}`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-tr]"); if (b) { ans[+b.dataset.tr] = +b.dataset.v; draw(); } });
    draw();
  }
};

/* ================= thư viện ================= */
let LF = { st: "", sit: "", q: "", fav: false };
function renderLib(st) {
  if (st && STAGES[st]) LF.st = st;
  return `<div class="view"><div class="kicker">📚 Thư viện</div><h1 style="margin:.2em 0">Mẫu prompt làm đề tài</h1>
  <p class="lead">${TEMPLATES.length} mẫu dùng được cho Claude, ChatGPT, Gemini và coding agent. Phần tô vàng <span class="pr" style="display:inline;padding:0 4px;margin:0"><span class="ph">[như thế này]</span></span> là chỗ bạn điền; bấm <b>✏️ Điền</b> để điền ngay trên trang.</p>
  <div class="chips scroll" id="fst"><button data-fst="" class="${!LF.st ? "on" : ""}">Mọi giai đoạn</button>${Object.entries(STAGES).map(([k, v]) => `<button data-fst="${k}" class="${LF.st === k ? "on" : ""}">${v[0]} ${v[1]}</button>`).join("")}</div>
  <div class="chips scroll" id="fsit"><button data-fsit="" class="${!LF.sit ? "on" : ""}">Mọi loại đề tài</button>${Object.entries(SITS).map(([k, v]) => `<button data-fsit="${k}" class="${LF.sit === k ? "on" : ""}">${v[0]} ${v[1]}</button>`).join("")}<button data-ffav class="${LF.fav ? "on" : ""}">⭐ Đã lưu</button></div>
  <input class="search" id="lq" placeholder="Tìm mẫu… (ví dụ: traceback, ablation, đề cương)" value="${esc(LF.q)}">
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
const BDEF = { type: "nc", field: "", topic: "", rq: "", weeks: 12, team: "1", skills: "", hw: "colab", data: "", req: "", tool: "agent", ask: true, unsure: true };
let B = Object.assign({}, BDEF, get("builder", {}));
const BEX = {
  nc: { field: "Khoa học máy tính, sinh viên năm 3", topic: "phân tích cảm xúc theo khía cạnh (ABSA) cho bình luận tiếng Việt", rq: "", weeks: 24, team: "1", skills: "Python tốt, PyTorch cơ bản, đã học NLP nhập môn", hw: "colab", data: "chưa có, ưu tiên dữ liệu công khai", req: "có thực nghiệm so sánh, viết báo cáo theo mẫu NCKH của khoa" },
  da: { field: "môn Xử lý ảnh, sinh viên năm 3", topic: "web app cảnh báo tư thế ngồi học sai bằng pose estimation", rq: "Phát hiện gù lưng chính xác đến đâu trên 200 ảnh tự thu trong điều kiện ánh sáng phòng học?", weeks: 6, team: "3", skills: "Python, OpenCV cơ bản, HTML/JS cơ bản", hw: "cpu", data: "tự thu ảnh bằng webcam", req: "có demo chạy thật, báo cáo 15–20 trang, slide bảo vệ 10 phút" }
};
const HW = { colab: "chỉ có Colab miễn phí", gpu: "có GPU cá nhân", lab: "có server / GPU của lab", cpu: "chỉ có máy tính cá nhân (CPU)" };
function buildPrompts(b) {
  const v = (x, d) => (String(x || "").trim() || d), nc = b.type === "nc", kind = nc ? "NCKH / khoá luận" : "đồ án / bài tập lớn";
  const ctx = [`Bối cảnh đề tài của tôi (dùng cho cả cuộc trò chuyện này):`,
    `- Loại: ${kind}, ${v(b.field, "[ngành / môn, năm học]")}.`,
    `- Hướng quan tâm: ${v(b.topic, "[lĩnh vực / đề tài dự kiến]")}.`,
    String(b.rq).trim() ? `- Câu hỏi nghiên cứu dự kiến: ${b.rq.trim()}` : "",
    `- Thời gian: ${b.weeks} tuần. Nhóm: ${b.team === "1" ? "làm một mình" : b.team + " người"}.`,
    `- Nguồn lực: ${v(b.skills, "[kỹ năng]")}; ${HW[b.hw]}; dữ liệu: ${v(b.data, "[có sẵn / cần thu thập / công khai]")}.`,
    String(b.req).trim() ? `- Yêu cầu của giảng viên: ${b.req.trim()}.` : "",
    [b.ask ? "Nếu cần thêm thông tin, hãy hỏi tôi trước." : "", b.unsure ? "Chỗ nào không chắc, hãy nói rõ là không chắc." : "", "Không bịa tên bài báo, dataset hay số liệu; nếu nhắc tới thì ghi [CẦN KIỂM TRA]."].filter(Boolean).join(" ")].filter(Boolean).join("\n");
  const p1 = String(b.rq).trim()
    ? `Bạn là ${nc ? "giảng viên hướng dẫn NCKH" : "giảng viên chấm đồ án"} ngành ${v(b.field, "[ngành]")}, thực tế và khó tính.\n${ctx}\n\nĐóng vai hội đồng duyệt đề tài và phản biện câu hỏi nghiên cứu trên: (1) có quá rộng / quá hẹp không, đề xuất 2 phiên bản sắc hơn, (2) 3 rủi ro lớn nhất về dữ liệu, thời gian, kỹ thuật với nguồn lực của tôi, (3) ${nc ? "điểm mới so với hướng làm phổ biến nằm ở đâu" : "chức năng tối thiểu (MVP) nên demo được sau 1/2 thời gian"}, (4) 3 câu hỏi hội đồng chắc chắn sẽ hỏi. Thẳng thắn, không khen xã giao.`
    : `Bạn là ${nc ? "giảng viên hướng dẫn NCKH" : "giảng viên hướng dẫn đồ án"} ngành ${v(b.field, "[ngành]")}, thực tế và khó tính.\n${ctx}\n\nTôi cần chốt hướng đề tài. Gợi ý 6 phương án dạng bảng: Tên | Câu hỏi nghiên cứu cụ thể, đo được | Dữ liệu có thể dùng | ${nc ? "Baseline & điểm mới" : "MVP demo được"} | Rủi ro lớn nhất | Khả thi 1–5.\nTiêu chí: làm được trong ${b.weeks} tuần với nguồn lực trên; ${HW[b.hw]}.`;
  const p2 = `Tôi chọn phương án: [tên / câu hỏi nghiên cứu đã chốt]. Ghi chú thêm của tôi: [ý tưởng về cách làm, dữ liệu].\nSắp xếp thành đề cương: Đặt vấn đề, Mục tiêu & câu hỏi nghiên cứu, Phạm vi (làm / KHÔNG làm), Phương pháp (dữ liệu, cách làm, baseline, chỉ số đánh giá), Kết quả dự kiến${nc ? ", Đóng góp dự kiến" : ", Phân công nhóm"}.\nGiữ nguyên ý của tôi; chỗ chưa rõ thì hỏi lại thay vì tự bịa. Không viết tài liệu tham khảo.`;
  const p3 = `Giúp tôi tìm tài liệu cho đề tài đã chốt. Đề xuất: (1) 10 cụm từ khoá tiếng Anh cho Google Scholar / Semantic Scholar${nc ? " / thư viện số chuyên ngành" : ""}, gồm từ đồng nghĩa và tên kỹ thuật, (2) 3 chuỗi tìm kiếm AND / OR, (3) tiêu chí chọn / loại bài, (4) mẫu bảng để tôi ghi chú mỗi bài (Vấn đề | Phương pháp | Dữ liệu | Chỉ số | Kết quả | Hạn chế | Liên quan).\nKHÔNG liệt kê tên bài báo cụ thể. Tôi sẽ tự tìm (${nc ? "khoảng 15–30" : "khoảng 5–10"} bài) và dán abstract để bạn giúp sàng lọc.`;
  const p4 = `Lập kế hoạch ${b.weeks} tuần cho đề tài đã chốt, dạng bảng: Tuần | Việc chính | ${b.team === "1" ? "" : "Người làm | "}Định nghĩa xong (kiểm tra được) | Rủi ro.\nYêu cầu: baseline chạy end-to-end trước tuần ${Math.max(1, Math.round(b.weeks / 3))}; khoảng ${Math.max(1, Math.round(b.weeks * .22))} tuần cuối cho viết báo cáo & bảo vệ; thử sớm những việc rủi ro nhất; ghi phương án cắt giảm nếu trễ 1–2 tuần.`;
  const p5 = b.tool === "agent"
    ? `Giúp tôi viết file hướng dẫn cho coding agent (CLAUDE.md cho Claude Code, hoặc AGENTS.md cho công cụ khác) ở gốc repo, dưới 60 dòng, gạch đầu dòng:\n- Đề tài & câu hỏi nghiên cứu, chỉ số chính.\n- Cấu trúc thư mục: [data/raw (không sửa), data/processed, src/, notebooks/, results/].\n- Lệnh: cài đặt [ ... ], chạy baseline [ ... ], kiểm tra [ví dụ pytest -q].\n- Quy ước: seed cố định, ghi mọi thí nghiệm vào results/log.csv, không đổi cách chia train / val / test, không thêm thư viện khi chưa hỏi.\n- Cách làm việc: mỗi task nêu kế hoạch và chờ tôi đồng ý; làm xong tóm tắt thay đổi và cách tôi tự kiểm tra.\n- Trạng thái hiện tại: [ ... ].\nChỗ tôi chưa cung cấp thì để [CẦN ĐIỀN].`
    : `Từ giờ tôi sẽ hỏi bạn khi code đề tài này trong chat. Môi trường: [Python, thư viện + phiên bản], ${HW[b.hw]}.\nMỗi khi tôi gửi lỗi, hãy: giải thích nguyên nhân trước, đưa cách sửa nhỏ nhất, chỉ ra đoạn nào cần tôi tự kiểm tra lại. Khi viết code mới: chia thành hàm nhỏ, có ví dụ chạy thử, cố định seed, không rò rỉ dữ liệu giữa train / test. Nếu tôi chưa gửi đủ code / traceback / phiên bản thì hỏi lại.`;
  return [p1, p2, p3, p4, p5];
}
function renderBuilder() {
  const opt = (name, list) => list.map(([k, t]) => `<option value="${k}" ${String(B[name]) === k ? "selected" : ""}>${t}</option>`).join("");
  return `<div class="view" style="max-width:1180px"><div class="kicker">🛠️ Bộ dựng</div><h1 style="margin:.2em 0">Bộ dựng prompt đề tài</h1>
  <p class="lead">Điền thông tin đề tài một lần, nhận <b>chuỗi 5 prompt</b> dùng nối tiếp trong cùng một cuộc trò chuyện: chọn / phản biện đề tài → đề cương → tìm tài liệu → kế hoạch → code. Form được lưu tự động.</p>
  <div class="bgrid"><form class="card f" id="bf" onsubmit="return false">
    <label>Loại đề tài<select name="type">${opt("type", [["nc", "🔬 NCKH / khoá luận"], ["da", "🛠️ Đồ án / bài tập lớn"]])}</select></label>
    <label>Ngành / môn, năm học<input name="field" value="${esc(B.field)}" placeholder="Khoa học máy tính, sinh viên năm 3"></label>
    <label>Hướng quan tâm / đề tài dự kiến<input name="topic" value="${esc(B.topic)}" placeholder="phân tích cảm xúc tiếng Việt…"></label>
    <label>Câu hỏi nghiên cứu <small>nếu đã có → prompt ① sẽ phản biện thay vì gợi ý</small><textarea name="rq" rows="2" placeholder="để trống nếu chưa chốt">${esc(B.rq)}</textarea></label>
    <div class="row"><label>Số tuần<input name="weeks" type="number" min="1" max="60" value="${esc(B.weeks)}"></label><label>Số người<input name="team" type="number" min="1" max="10" value="${esc(B.team)}"></label></div>
    <label>Kỹ năng hiện có<input name="skills" value="${esc(B.skills)}" placeholder="Python tốt, PyTorch cơ bản…"></label>
    <label>Máy móc<select name="hw">${opt("hw", Object.entries(HW))}</select></label>
    <label>Dữ liệu<input name="data" value="${esc(B.data)}" placeholder="có sẵn / cần thu thập / dùng dữ liệu công khai"></label>
    <label>Yêu cầu của giảng viên <small>tuỳ chọn</small><input name="req" value="${esc(B.req)}" placeholder="mẫu báo cáo, có demo, số trang…"></label>
    <label>Cách code với AI<select name="tool">${opt("tool", [["agent", "Coding agent (Claude Code, Copilot, Cursor…)"], ["chat", "Chỉ chat (hỏi – chép)"]])}</select></label>
    <div class="checks"><label><input type="checkbox" name="ask" ${B.ask ? "checked" : ""}> Cho AI hỏi lại nếu thiếu thông tin</label><label><input type="checkbox" name="unsure" ${B.unsure ? "checked" : ""}> Yêu cầu AI nói rõ chỗ không chắc</label></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" type="button" data-act="bex">✨ Điền ví dụ</button><button class="btn sm ghost" type="button" data-act="breset">↺ Xoá form</button></div>
  </form><div class="bout" id="bout"></div></div></div>`;
}
function drawBuilder() {
  const ps = buildPrompts(B), T = [String(B.rq).trim() ? "Phản biện đề tài" : "Chọn & thu hẹp đề tài", "Đề cương", "Tìm tài liệu", "Kế hoạch theo tuần", B.tool === "agent" ? "File hướng dẫn coding agent" : "Quy ước khi code trong chat"], r = grade(ps[0]);
  $("#bout").innerHTML = `<div class="card">${gradeHTML(r, true)}<div style="margin-top:10px"><button class="btn sm acc" data-act="ball">📋 Chép cả 5 prompt</button></div>
  ${ps.map((p, i) => `<h4><span class="n">${i + 1}</span>${T[i]}</h4>${prBox(p)}`).join("")}
  <p class="hint">Gửi ① trước và trao đổi đến khi chốt được câu hỏi nghiên cứu (nhớ hỏi giảng viên), rồi mới gửi ②, ③, ④. Prompt ⑤ dùng khi bắt đầu code.</p></div>`;
  mountPR($("#bout"));
}
function readForm() { const f = $("#bf"); if (!f) return; const fd = new FormData(f); ["type", "field", "topic", "rq", "weeks", "team", "skills", "hw", "data", "req", "tool"].forEach(k => { if (fd.has(k)) B[k] = fd.get(k); }); ["ask", "unsure"].forEach(k => B[k] = fd.has(k)); B.weeks = Math.max(1, +B.weeks || 12); B.team = String(Math.max(1, +B.team || 1)); put("builder", B); }

/* ================= lộ trình ================= */
function roadPlan(rs) {
  const W = Math.max(1, +rs.weeks || 12); let cum = 0, pe = 0;
  return ROAD.map(p => { const s = Math.min(W, pe + 1); cum += p.w; const e = Math.max(s, Math.min(W, Math.round(cum * W))); pe = e; return Object.assign({}, p, { s, e }); });
}
function renderRoad() {
  const rs = roadState(), W = Math.max(1, +rs.weeks || 12), plan = roadPlan(rs), n = nRoad();
  const wk = rs.start ? Math.floor((dayNum() - dayNum(new Date(rs.start + "T00:00:00"))) / 7) + 1 : null;
  const endDate = rs.start ? new Date(new Date(rs.start + "T00:00:00").getTime() + W * 7 * 86400000 - 86400000) : null;
  return `<div class="view"><div class="kicker">🗓️ Lộ trình</div><h1 style="margin:.2em 0">Lộ trình đề tài theo tuần</h1>
  <p class="lead">Nhập ngày bắt đầu và số tuần, khoá học chia ${ALLT.length} việc vào từng giai đoạn. Mỗi việc có bài học và mẫu prompt đi kèm. Tiến độ được lưu trên máy này.</p>
  <div class="card f road-f"><div class="row3"><label>Ngày bắt đầu<input type="date" id="rstart" value="${esc(rs.start)}"></label><label>Số tuần<input type="number" id="rweeks" min="2" max="60" value="${W}"></label>
  <label>Loại đề tài<select id="rtype"><option value="nc" ${rs.type === "nc" ? "selected" : ""}>NCKH / khoá luận</option><option value="da" ${rs.type === "da" ? "selected" : ""}>Đồ án / bài tập lớn</option></select></label></div>
  <div class="rsum">${rs.start ? `Hôm nay: <b>${wk < 1 ? "chưa bắt đầu" : wk > W ? "đã qua hạn" : "tuần " + wk + "/" + W}</b> · hạn kết thúc khoảng <b>${endDate.toLocaleDateString("vi-VN")}</b> · ` : "Chọn ngày bắt đầu để biết mình đang ở tuần nào · "}đã xong <b>${n}/${ALLT.length}</b> việc<div class="bar"><i style="width:${n / ALLT.length * 100}%"></i></div></div></div>
  <div class="road">${plan.map((p, pi) => { const dn = p.tasks.filter(t => rs.done[t[0]]).length, cur = wk && wk >= p.s && wk <= p.e, late = wk && wk > p.e && dn < p.tasks.length;
    return `<section class="phase ${cur ? "cur" : ""} ${dn === p.tasks.length ? "full" : ""}"><div class="ph-h"><span class="ph-n">${pi + 1}</span><div><b>${p.t}</b><small>Tuần ${p.s}${p.e > p.s ? "–" + p.e : ""} · ${dn}/${p.tasks.length} việc${cur ? " · <em>📍 đang ở đây</em>" : ""}${late ? " · <em class='late'>⚠️ đang trễ</em>" : ""}</small></div></div>
    ${p.tasks.map(t => { const tp = TEMPLATES.find(x => x.id === t[3]); const txt = rs.type === "da" ? t[1].replace("(đồ án 5–10, NCKH 15–30 bài)", "(5–10 bài)") : t[1].replace("(đồ án 5–10, NCKH 15–30 bài)", "(15–30 bài)");
      return `<div class="task ${rs.done[t[0]] ? "done" : ""}"><label><input type="checkbox" data-rt="${t[0]}" ${rs.done[t[0]] ? "checked" : ""}> <span>${esc(txt)}</span></label><div class="tlinks"><a href="#/l/${t[2]}">📖 Bài ${t[2] + 1}</a>${tp ? `<button data-act="rtpl" data-t="${tp.id}">📋 Mẫu prompt</button>` : `<a href="../prompt_slide/prompt_slide.html#/builder">🎞️ Bộ dựng slide</a>`}</div><div class="tpbox" data-tpbox="${t[0]}" hidden></div></div>`; }).join("")}</section>`; }).join("")}</div>
  <p style="margin-top:14px"><button class="btn sm ghost" data-act="rreset">↺ Xoá tiến độ lộ trình</button></p></div>`;
}
function saveRoad(m) { const rs = roadState(); Object.assign(rs, m); put("road", rs); }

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
const GEX = { bad: "Làm đề tài về AI cho tôi, viết luôn báo cáo có tài liệu tham khảo.", good: TEMPLATES[1].p.replace("[ngành]", "Khoa học máy tính").replace("[đồ án / NCKH / khoá luận]", "NCKH sinh viên").replace("[số]", "24").replace("[lĩnh vực]", "xử lý ngôn ngữ tiếng Việt").replace("[kỹ năng, máy móc, dữ liệu, số người]", "Python tốt, PyTorch cơ bản, chỉ có Colab miễn phí, làm một mình") + "\nMục tiêu lượt này: tôi cần chốt 1 hướng đề tài để hỏi giảng viên tuần sau.\nTiêu chí: mỗi hướng phải có dữ liệu công khai và baseline chạy được trên Colab. Nếu cần thêm thông tin, hãy hỏi tôi trước." };
function renderGrade() {
  return `<div class="view"><div class="kicker">🔎 Chấm prompt</div><h1 style="margin:.2em 0">Prompt đề tài của bạn đủ “7 mảnh” chưa?</h1>
  <p class="lead">Dán prompt bạn định gửi cho Claude, ChatGPT, Gemini hay coding agent. Danh sách bên dưới cập nhật ngay khi bạn gõ.</p>
  <div class="card gradebox"><textarea id="gtx" placeholder="Dán prompt ở đây…">${esc(get("gtx", ""))}</textarea>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm ghost" data-act="gex" data-k="bad">Thử prompt tệ</button><button class="btn sm ghost" data-act="gex" data-k="good">Thử prompt tốt</button><button class="btn sm ghost" data-act="gclr">Xoá</button></div><div id="gout"></div></div></div>`;
}
const drawGrade = () => { const t = $("#gtx").value; put("gtx", t); $("#gout").innerHTML = gradeHTML(grade(t)); };

/* ================= điều hướng ================= */
function route() {
  QZ = null;
  const parts = (location.hash || "#/").slice(2).split("/"), r = parts[0] || "", a = decodeURIComponent(parts[1] || "");
  const v = $("#view"); $("#side").classList.remove("open"); setNav(r);
  let cur = null, title = "Prompt làm đề tài";
  if (r === "l" && LESSONS.some(l => String(l.id) === a)) { cur = +a; v.innerHTML = renderLesson(cur); initWidgets(v); startQuiz(cur); title = `Bài ${cur + 1}. ${LESSONS[cur].t} – Prompt làm đề tài`; }
  else if (r === "lib") { v.innerHTML = renderLib(a); drawLib(); title = "Thư viện mẫu – Prompt làm đề tài"; }
  else if (r === "builder") { v.innerHTML = renderBuilder(); drawBuilder(); title = "Bộ dựng prompt – Prompt làm đề tài"; }
  else if (r === "road") { v.innerHTML = renderRoad(); title = "Lộ trình – Prompt làm đề tài"; }
  else if (r === "fix") { v.innerHTML = renderFix(a); mountPR(v); const w = $("#fixw"); if (w.value) $("#fixg").innerHTML = gradeHTML(grade(w.value), true); title = "Sửa prompt – Prompt làm đề tài"; }
  else if (r === "grade") { v.innerHTML = renderGrade(); drawGrade(); title = "Chấm prompt – Prompt làm đề tài"; }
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
    if (act === "theme") setTheme(!document.body.classList.contains("dark"));
    if (act === "copy") copyText(a.closest(".pr").dataset.p, a);
    if (act === "requiz") { startQuiz(QZ.id); $("#qbox").scrollIntoView({ behavior: RM ? "auto" : "smooth" }); }
    if (act === "bex") { Object.assign(B, BEX[B.type]); put("builder", B); rerender(); }
    if (act === "breset") { B = Object.assign({}, BDEF, { type: B.type }); put("builder", B); rerender(); }
    if (act === "ball") copyText(buildPrompts(B).map((p, i) => `===== Prompt ${i + 1} =====\n${p}`).join("\n\n"), a);
    if (act === "fixcheck") fixCheck(+a.dataset.i);
    if (act === "fixans") { const b = $("#fixans"); b.hidden = !b.hidden; }
    if (act === "gex") { $("#gtx").value = GEX[a.dataset.k]; drawGrade(); }
    if (act === "gclr") { $("#gtx").value = ""; drawGrade(); }
    if (act === "rtpl") { const box = $(`[data-tpbox]`, a.closest(".task")); if (!box.hidden) { box.hidden = true; return; } const t = TEMPLATES.find(x => x.id === a.dataset.t); box.innerHTML = `<small class="hint">${esc(t.t)} · <a href="#/lib/${t.st}">xem thêm mẫu cùng giai đoạn</a></small>${prBox(t.p)}`; mountPR(box); box.hidden = false; }
    if (act === "rreset") { if (confirmReset()) { saveRoad({ done: {} }); rerender(); } }
    return;
  }
  const o = e.target.closest(".opt[data-q]"); if (o) return answer(+o.dataset.q, +o.dataset.o);
  const fs = e.target.closest("[data-fst]"); if (fs) { LF.st = fs.dataset.fst; $$("[data-fst]").forEach(b => b.classList.toggle("on", b === fs)); drawLib(); return; }
  const fi = e.target.closest("[data-fsit]"); if (fi) { LF.sit = fi.dataset.fsit; $$("[data-fsit]").forEach(b => b.classList.toggle("on", b === fi)); drawLib(); return; }
  if (e.target.closest("[data-ffav]")) { LF.fav = !LF.fav; e.target.closest("[data-ffav]").classList.toggle("on", LF.fav); drawLib(); return; }
  const fv = e.target.closest("[data-fav]"); if (fv) { const k = fv.dataset.fav; FAV[k] ? delete FAV[k] : FAV[k] = 1; put("fav", FAV); fv.classList.toggle("on", !!FAV[k]); toast(FAV[k] ? "Đã lưu mẫu ⭐" : "Đã bỏ lưu"); if (LF.fav) drawLib(); return; }
  const fl = e.target.closest("[data-fill]"); if (fl) return openFill(fl.dataset.fill);
});
/* hỏi lại bằng nút trong trang (không dùng confirm() của trình duyệt) */
function confirmReset() { const b = $('[data-act="rreset"]'); if (b.dataset.sure) return true; b.dataset.sure = 1; b.textContent = "Bấm lần nữa để xoá"; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = "↺ Xoá tiến độ lộ trình"; } }, 3000); return false; }
document.addEventListener("input", e => {
  if (e.target.id === "lq") { LF.q = e.target.value; drawLib(); }
  if (e.target.id === "gtx") drawGrade();
  if (e.target.id === "fixw") { const i = +((location.hash.split("/")[2]) || 0); FIX[i] = Object.assign(FIX[i] || {}, { w: e.target.value }); put("fix", FIX); $("#fixg").innerHTML = e.target.value.trim() ? gradeHTML(grade(e.target.value), true) : ""; }
  if (e.target.closest("#bf")) { readForm(); drawBuilder(); }
});
document.addEventListener("change", e => {
  if (e.target.closest("#bf") && e.target.name === "type") { readForm(); rerender(); }
  if (e.target.matches("[data-rt]")) { const rs = roadState(); rs.done[e.target.dataset.rt] = e.target.checked; if (!e.target.checked) delete rs.done[e.target.dataset.rt]; put("road", rs); const all = nRoad() === ALLT.length; rerender(); if (all && e.target.checked) confetti(); }
  if (e.target.id === "rstart") { saveRoad({ start: e.target.value }); rerender(); }
  if (e.target.id === "rweeks") { saveRoad({ weeks: Math.max(2, Math.min(60, +e.target.value || 12)) }); rerender(); }
  if (e.target.id === "rtype") { saveRoad({ type: e.target.value }); rerender(); }
});
function setTheme(d) { document.body.classList.toggle("dark", d); $("#themeBtn").textContent = d ? "☀️" : "🌙"; put("dark", d); const m = $(".side .mtools [data-act=theme]"); if (m) m.textContent = d ? "☀️ Sáng" : "🌙 Tối"; }
setTheme(get("dark", false));
window.addEventListener("hashchange", route);
window.addEventListener("storage", e => { if (e.key && e.key.startsWith(P)) { QS = get("quiz", {}); FIX = get("fix", {}); FAV = get("fav", {}); } });
route();
