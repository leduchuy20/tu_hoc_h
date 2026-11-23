"use strict";
/* ================= tiện ích ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const P = "ps:";
const get = (k, d) => { try { const v = localStorage.getItem(P + k); return v === null ? d : (JSON.parse(v) ?? d); } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch (e) {} };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("on"), 1800); }
function confetti() {
  if (RM) return; const c = document.createElement("canvas"); c.width = innerWidth; c.height = innerHeight; c.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:99"; document.body.appendChild(c);
  const x = c.getContext("2d"), cols = ["#4f46e5", "#e8553e", "#15924a", "#7c3aed", "#f5b453"], ps = Array.from({ length: 110 }, () => ({ x: innerWidth / 2, y: innerHeight / 3, vx: (Math.random() - .5) * 14, vy: Math.random() * -12 - 3, r: Math.random() * 6, s: 6 + Math.random() * 6, c: cols[Math.random() * 5 | 0] }));
  let f = 0; (function t() { x.clearRect(0, 0, c.width, c.height); ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.r += .1; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }); if (++f < 130) requestAnimationFrame(t); else c.remove(); })();
}
function copyText(t, btn) {
  const ok = () => { put("copies", get("copies", 0) + 1); toast("Đã chép prompt"); if (btn) { const o = btn.textContent; btn.textContent = "✓ Đã chép"; btn.classList.add("okk"); setTimeout(() => { btn.textContent = o; btn.classList.remove("okk"); }, 1500); } };
  const fb = () => { const a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); ok(); } catch (e) { toast("Không chép được, hãy bôi đen để chép"); } a.remove(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t).then(ok, fb); else fb();
}
/* Khung prompt: tô [chỗ cần điền] (trừ nhãn VIẾT HOA như [CẦN SỐ LIỆU]) */
const hl = raw => esc(raw).replace(/\[[^\]\n]{1,70}\]/g, m => { const i = m.slice(1, -1); return i === i.toUpperCase() && /[A-ZĐ]/.test(i) ? m : `<span class="ph">${m}</span>`; });
const prBox = (t, cls = "") => `<div class="pr ${cls}" data-p="${esc(t)}"></div>`;
function mountPR(root) { $$(".pr[data-p]", root).forEach(el => { el.innerHTML = `<div class="prbar"><button data-act="copy">📋 Chép</button></div>${hl(el.dataset.p)}`; }); }
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

/* ================= trạng thái ================= */
let QS = get("quiz", {}), FAV = get("fav", {}), FIX = get("fix", {});
const passed = id => (QS[id] ?? -1) >= 70;
const fixDone = j => !!(FIX[j] && FIX[j].s != null), nFix = () => FIXES.filter((_, j) => fixDone(j)).length;

/* ================= chấm prompt theo 7 mảnh ================= */
const GR = [
  { k: "role", n: "Vai trò", c: "c1", re: /\b(ban la|dong vai|vai tro|voi tu cach|you are|act as)\b/, tip: "Thêm 1 câu “Bạn là …” để AI chọn đúng giọng và mức chuyên môn." },
  { k: "goal", n: "Mục tiêu", c: "c2", re: /(muc tieu|sau (buoi|tiet|bai|khi nghe)|de (nguoi nghe|hoc sinh|cac ban|giang vien|ban giam khao|moi nguoi|phu huynh)|nham |goal|remember|so that|muon (nguoi nghe|ho|hoc sinh))/, tip: "Nói rõ sau buổi đó người nghe cần hiểu, nhớ hay làm được gì." },
  { k: "aud", n: "Người nghe", c: "c3", re: /(nguoi nghe|hoc sinh|sinh vien|giang vien|lop \d|lop \w+ \d|ban giam khao|giam khao|nha dau tu|hoi dong|khan gia|dong nghiep|phu huynh|lanh dao|students|audience|classmates|khach hang)/, tip: "Ai nghe? Họ đã biết gì về chủ đề, quan tâm điều gì?" },
  { k: "ctx", n: "Bối cảnh", c: "c4", re: /(\d+\s*(-|–)?\s*\d*\s*(phut|slide|trang chieu|minute|slides)|\btiet\b|thoi luong|tieu chi|may chieu|\bcham\b)/, tip: "Thêm thời lượng, số slide, nơi trình bày, tiêu chí chấm." },
  { k: "src", n: "Nguồn", c: "c5", re: /(tai lieu|nguon|dinh kem|dan (duoi|sau|vao)|\bsgk\b|chi dung|chi dua tren|bao cao (cua|tren)|so lieu (tu|trong|chi)|source|\[can (so lieu|nguon|kiem tra)\])/, tip: "Nói AI lấy nội dung từ đâu, và dặn không tự bịa số liệu." },
  { k: "fmt", n: "Định dạng", c: "c6", re: /(bang|dang bang|dinh dang|moi slide (gom|ghi|co)|gach dau dong|\bcot\b|\.pptx|powerpoint|outline|dan y|ghi chu|notes|json|tieu de)/, tip: "Mô tả kết quả trả về: bảng gì, cột nào, mỗi slide gồm những phần nào." },
  { k: "style", n: "Phong cách", c: "c7", re: /(giong|phong cach|ngan gon|toi da|≤|<=|khong qua|than thien|trang trong|de hieu|\btone\b|font|\bmau\b|chu to|max \d|tu moi|chu moi)/, tip: "Đặt giới hạn có con số (≤ 4 dòng, ≤ 10 từ/dòng) và giọng văn." }
];
const GB = [
  { k: "ask", n: "Cho AI hỏi lại", re: /(hoi (toi|lai)|neu (chua ro|can them|thieu))/, tip: "“Nếu cần thêm thông tin, hãy hỏi tôi trước.”" },
  { k: "step", n: "Giới hạn từng lượt", re: /(chi (dua|lam|viet|de xuat)|chua (viet|lam|can)|truoc tien|luot sau|chi dan y)/, tip: "“Chỉ đưa dàn ý, chưa viết nội dung.”" }
];
function grade(text) { const t = norm(text), h = {}; GR.concat(GB).forEach(g => h[g.k] = g.re.test(t)); return { h, s: GR.filter(g => h[g.k]).length, w: text.trim() ? text.trim().split(/\s+/).length : 0 }; }
function gradeHTML(r, brief) {
  const s = r.s, msg = !r.w ? "Dán hoặc gõ prompt để chấm." : s >= 6 ? "Rất đầy đủ. AI có gần như mọi thứ nó cần." : s >= 4 ? "Khá ổn, bổ sung các mảnh còn thiếu sẽ tốt hơn nhiều." : "Còn thiếu nhiều bối cảnh, AI sẽ phải tự đoán.";
  return `<div class="gscore"><div class="ring" style="--p:${s / 7 * 100}"><b>${s}/7</b></div><div><b>${msg}</b>${r.w && r.w < 25 ? `<br><small class="hint">Prompt mới ${r.w} từ, thường là quá ngắn cho một bài thuyết trình.</small>` : ""}</div></div>
  ${brief ? "" : `<div class="glist">${GR.map((g, i) => `<div class="${r.h[g.k] ? "y" : "n"}" style="animation-delay:${i * .04}s"><span class="i">${r.h[g.k] ? "✅" : "➕"}</span><div><b>${i + 1}. ${g.n}</b>${r.h[g.k] ? "" : `<small>${g.tip}</small>`}</div></div>`).join("")}
  ${GB.map(g => `<div class="${r.h[g.k] ? "y" : ""}"><span class="i">${r.h[g.k] ? "⭐" : "☆"}</span><div><b>Điểm cộng · ${g.n}</b>${r.h[g.k] ? "" : `<small>${g.tip}</small>`}</div></div>`).join("")}</div>
  <p class="hint" style="margin-top:8px">Máy chấm chỉ dò từ khoá, không hiểu nghĩa. Hãy coi nó là checklist nhắc việc, không phải điểm tuyệt đối.</p>`}`;
}

/* ================= khung ================= */
function renderSide(cur) {
  const n = LESSONS.filter(l => passed(l.id)).length, fx = nFix();
  $("#side").innerHTML = `<div class="mtools"><a class="btn sm ghost" href="#/">🏠 Trang chủ</a><button class="btn sm ghost" data-act="theme">${document.body.classList.contains("dark") ? "☀️ Sáng" : "🌙 Tối"}</button></div>
  <div class="overall">Đã qua <b>${n}/${LESSONS.length}</b> bài (quiz ≥ 70%)<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div>
  <h4>Bài học</h4>${LESSONS.map(l => `<a href="#/l/${l.id}" class="${passed(l.id) ? "done" : ""} ${cur === l.id ? "on" : ""}"><span class="num">${passed(l.id) ? "✓" : l.id + 1}</span><span>${l.t}</span>${QS[l.id] != null ? `<span class="sc">${QS[l.id]}%</span>` : ""}</a>`).join("")}
  <h4>Công cụ</h4><a href="#/lib"><span class="num">📚</span>Thư viện mẫu prompt</a><a href="#/builder"><span class="num">🛠️</span>Bộ dựng prompt</a><a href="#/fix"><span class="num">🩹</span>Sửa prompt tệ → tốt<span class="sc">${fx}/${FIXES.length}</span></a><a href="#/grade"><span class="num">🔎</span>Chấm prompt của bạn</a>
  <h4>Khoá liên quan</h4><a href="../MOS/powerpoint/POWERPOINT/Hoc%20MOS%20PowerPoint/khoa.html"><span class="num">📽️</span>MOS PowerPoint 🔒</a><a href="../lam_viec_voi_claude/lam_viec_voi_claude.html"><span class="num">🧭</span>Làm việc với Claude</a>`;
}
const setNav = r => $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.r === r));

/* ================= trang chủ ================= */
function renderHome() {
  const n = LESSONS.filter(l => passed(l.id)).length, last = get("last", null), nx = LESSONS.find(l => !passed(l.id));
  const go = last != null && !passed(last) ? last : nx ? nx.id : 0;
  return `<div class="view"><section class="hero"><div><div class="kicker">Kỹ năng · Claude · ChatGPT · Gemini</div>
  <h1>Viết <em>prompt</em> ra slide thuyết trình</h1>
  <p class="lead">Từ một ý tưởng đến bộ slide có dàn ý rõ, chữ gọn, ghi chú để nói, và file .pptx sửa được, cho báo cáo nhóm, giảng bài và trình bày ý tưởng.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn acc" href="#/l/${go}">${n ? "Học tiếp" : "Bắt đầu"} · Bài ${go + 1}</a><a class="btn ghost" href="#/builder">🛠️ Dựng prompt ngay</a></div>
  <div class="overall" style="margin:18px 0 0">Đã qua <b>${n}/${LESSONS.length}</b> bài · sửa <b>${nFix()}/${FIXES.length}</b> prompt tệ · đã chép <b>${get("copies", 0)}</b> prompt<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div></div>
  <div class="deck" aria-hidden="true"><div class="sl"><b>① Prompt</b><p>Bạn là cố vấn pitching. Tôi có 5 phút trình bày cho ban giám khảo…
Chỉ đưa dàn ý, hỏi tôi nếu thiếu thông tin.</p></div><div class="sl"><b>② Dàn ý</b><p>1. Mỗi ngày sinh viên quên 70% từ mới
2. Ôn đúng lúc thay vì ôn nhiều
3. Thử nghiệm: 40 bạn, 4 tuần
4. Kế hoạch & lời mời dùng thử</p></div><div class="sl"><b>③ Slide + ghi chú</b><p>“Ôn đúng lúc, nhớ gấp đôi”
[biểu đồ cột: trước / sau]
🗣 Notes: Các bạn còn nhớ…</p></div></div></section>
  <h3>Công cụ</h3><div class="tools">
  <a class="tool" href="#/lib"><div class="ic">📚</div><b>Thư viện mẫu</b><small>${TEMPLATES.length} prompt theo giai đoạn và tình huống, điền chỗ trống rồi chép</small></a>
  <a class="tool" href="#/builder"><div class="ic">🛠️</div><b>Bộ dựng prompt</b><small>Điền form một lần → chuỗi 4 prompt hoàn chỉnh</small></a>
  <a class="tool" href="#/fix"><div class="ic">🩹</div><b>Sửa prompt tệ</b><small>${FIXES.length} bài: tìm lỗi, viết lại, so với đáp án</small></a>
  <a class="tool" href="#/grade"><div class="ic">🔎</div><b>Chấm prompt</b><small>Dán prompt của bạn, xem còn thiếu mảnh nào</small></a></div>
  <h3>Bài học</h3><div class="lgrid">${LESSONS.map(l => `<a class="lcard ${passed(l.id) ? "done" : ""}" href="#/l/${l.id}"><span class="st">${passed(l.id) ? "✓ " + QS[l.id] + "%" : QS[l.id] != null ? QS[l.id] + "%" : "Bài " + (l.id + 1)}</span><div class="ic">${l.icon}</div><b>${l.t}</b><small>${l.s}</small></a>`).join("")}</div></div>`;
}

/* ================= bài học ================= */
function renderLesson(id) {
  const l = LESSONS[id]; put("last", id);
  const pv = LESSONS[id - 1], nx = LESSONS[id + 1];
  return `<div class="view"><div class="lhead"><div class="kicker">${l.icon} Bài ${id + 1}/${LESSONS.length}</div><h1>${l.t}</h1></div>${l.html}
  <section class="qbox" id="qbox"></section>
  <div class="pager">${pv ? `<a class="btn ghost" href="#/l/${pv.id}">← ${pv.t}</a>` : "<span></span>"}${nx ? `<a class="btn" href="#/l/${nx.id}">${nx.t} →</a>` : `<a class="btn acc" href="#/builder">🛠️ Sang Bộ dựng prompt</a>`}</div></div>`;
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
function initWidgets(root) {
  mountPR(root);
  $$(".wg", root).forEach(el => { const f = WG[el.dataset.wg]; if (f) f(el); });
}
const ANAT = [
  ["role", "Bạn là giáo viên Sinh học THCS giàu kinh nghiệm thiết kế bài giảng.", "giọng văn chung chung, không theo cách một giáo viên dẫn dắt"],
  ["goal", "Mục tiêu: sau tiết học, học sinh giải thích được vì sao lá cây có màu xanh.", "AI không biết nhấn vào đâu nên nội dung dàn trải"],
  ["aud", "Người học là học sinh lớp 6, chưa học khái niệm diệp lục.", "dễ dùng thuật ngữ quá khó (quang hợp, diệp lục…) mà không giải thích"],
  ["ctx", "Tiết 45 phút, phần trình chiếu khoảng 12 slide, có máy chiếu.", "số slide tuỳ ý, có khi 25 slide cho 45 phút"],
  ["src", "Chỉ dùng nội dung trong file SGK đính kèm, không thêm số liệu ngoài.", "có thể lẫn kiến thức ngoài chương trình hoặc số liệu không kiểm chứng"],
  ["fmt", "Trả lời dạng bảng: STT | Tiêu đề | 3 ý | Gợi ý hình | Lời giáo viên.", "trả về đoạn văn dài, bạn phải tự tách ra từng slide"],
  ["style", "Câu ngắn, dễ hiểu, tối đa 25 chữ mỗi slide.", "chữ dày đặc trên slide, học sinh bàn cuối không đọc nổi"]
];
const WG = {
  anatomy(el) {
    const on = new Set(ANAT.map(a => a[0]));
    const draw = () => {
      const miss = ANAT.filter(a => !on.has(a[0])), lv = miss.length === 0 ? 2 : miss.length <= 2 ? 1 : 0;
      el.innerHTML = `<div class="wt">🧩 Bật / tắt từng mảnh, xem prompt thay đổi</div><div class="chips">${ANAT.map((a, i) => `<button class="${on.has(a[0]) ? "on" : ""}" data-an="${a[0]}"><span class="pc c${i + 1}">${i + 1}</span> ${GR[i].n}</button>`).join("")}</div>
      <div class="meter">${ANAT.map(a => `<i class="${on.has(a[0]) ? "on" : ""}"></i>`).join("")}</div>
      <div class="anat-out">${ANAT.map((a, i) => on.has(a[0]) ? `<span style="box-shadow:inset 0 -3px 0 var(--c${i + 1})">${a[1]}</span> ` : "").join("")}Hãy soạn slide cho bài “Vì sao lá cây có màu xanh”.</div>
      <div class="anat-res lv${lv}">${lv === 2 ? "✅ Đủ 7 mảnh: AI biết dạy ai, dạy để làm gì, trong bao lâu, lấy nội dung từ đâu và trả về ra sao." : "<b>Có thể xảy ra:</b> " + miss.map(a => a[2]).join("; ") + "."}</div>`;
    };
    el.addEventListener("click", e => { const b = e.target.closest("[data-an]"); if (!b) return; const k = b.dataset.an; on.has(k) ? on.delete(k) : on.add(k); draw(); });
    draw();
  },
  storyline(el) {
    const F = {
      bc: ["📊 Báo cáo môn học", [["Vấn đề", "Vì sao đề tài đáng làm"], ["Phương pháp", "Làm thế nào, dữ liệu gì"], ["Kết quả", "Số liệu, biểu đồ, demo"], ["Hạn chế", "Điểm chưa làm được"], ["Hướng phát triển", "Bước tiếp theo"]]],
      gb: ["🧑‍🏫 Giảng bài", [["Mở đầu", "Câu hỏi / tình huống khởi động"], ["Hình thành kiến thức", "Khái niệm, ví dụ, sơ đồ"], ["Luyện tập", "Câu hỏi dễ → khó"], ["Vận dụng", "Nhiệm vụ gắn đời sống"]]],
      yt: ["💡 Trình bày ý tưởng", [["Vấn đề", "Câu chuyện / con số gây chú ý"], ["Giải pháp", "Ý tưởng của bạn khác gì"], ["Bằng chứng", "Thử nghiệm, phản hồi"], ["Kế hoạch", "Lộ trình, nguồn lực"], ["Lời kêu gọi", "Bạn cần người nghe làm gì"]]],
      gt: ["🔬 Giải thích khái niệm", [["Câu hỏi", "Vì sao…? / Điều gì xảy ra nếu…?"], ["Trực giác", "Ví dụ đời thường"], ["Định nghĩa", "Nói chính xác"], ["Ví dụ & phản ví dụ", "Khi nào đúng, khi nào không"], ["Tóm tắt", "1 câu để nhớ"]]],
      tt: ["🌱 Thuyết phục đổi thói quen", [["Hiện trạng", "Điều đang diễn ra"], ["Hậu quả", "Vì sao đáng lo"], ["Thay đổi nhỏ", "1 việc làm được ngay"], ["Lợi ích", "Người nghe được gì"], ["Lời mời", "Bắt đầu từ hôm nay"]]]
    };
    let k = "bc";
    const draw = () => { el.innerHTML = `<div class="wt">🗺️ Chọn tình huống → khung câu chuyện</div><div class="chips">${Object.entries(F).map(([key, v]) => `<button class="${key === k ? "on" : ""}" data-sl="${key}">${v[0]}</button>`).join("")}</div>
      <div class="story">${F[k][1].map((s, i) => `<div class="st" style="animation-delay:${i * .08}s"><b>${i + 1}. ${s[0]}</b><small>${s[1]}</small></div>`).join("")}</div>
      <p class="hint" style="margin:10px 0 0">Đưa khung này vào prompt: “…dàn ý theo khung ${F[k][1].map(s => s[0]).join(" → ")}”.</p>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-sl]"); if (b) { k = b.dataset.sl; draw(); } });
    draw();
  },
  count(el) {
    let m = 10, t = "bc";
    const T = { bc: "Thuyết trình / báo cáo", gb: "Giảng bài có hoạt động", yt: "Pitch ngắn, ít chữ" };
    const draw = () => { const n = suggestN(t, m);
      el.innerHTML = `<div class="wt">🧮 Ước lượng số slide</div><div class="chips">${Object.entries(T).map(([k, v]) => `<button class="${k === t ? "on" : ""}" data-ct="${k}">${v}</button>`).join("")}</div>
      <div class="slider-row"><input type="range" min="3" max="60" value="${m}" id="ctm" aria-label="Thời lượng"><b><span id="ctv">${m}</span> phút</b></div>
      <p style="margin:10px 0 0">Gợi ý: <span class="big">${n}</span> slide <span class="hint">(gồm slide tiêu đề và slide kết)</span></p>
      <div class="slides-strip">${Array.from({ length: n }, (_, i) => `<i class="${i === 0 || i === n - 1 ? "t" : ""}" style="animation-delay:${i * .025}s"></i>`).join("")}</div>`;
      $("#ctm", el).oninput = e => { m = +e.target.value; draw(); $("#ctm", el).focus(); };
    };
    el.addEventListener("click", e => { const b = e.target.closest("[data-ct]"); if (b) { t = b.dataset.ct; draw(); } });
    draw();
  },
  squeeze(el) {
    let s = false;
    const draw = () => { el.innerHTML = `<div class="wt">✂️ Trước / sau khi “ép chữ”</div>
      <div class="mock">${s ? `<h5>70% sinh viên dùng túi nilon mỗi ngày</h5><ul><li>Trung bình 3 túi / người / ngày</li><li style="animation-delay:.1s">Phần lớn dùng một lần rồi bỏ</li><li style="animation-delay:.2s">Thay bằng túi vải: giảm ~90%</li></ul><div class="fig">📊<br>biểu đồ cột</div>`
        : `<h5>Kết quả khảo sát</h5><div class="dense">Qua khảo sát 200 sinh viên trong trường, nhóm chúng em nhận thấy có khoảng 70% sinh viên sử dụng túi nilon hằng ngày, trung bình mỗi người dùng khoảng 3 túi mỗi ngày, chủ yếu khi mua đồ ăn sáng và đồ dùng học tập ở căng tin, phần lớn túi chỉ được sử dụng một lần rồi bỏ đi, trong khi nếu thay thế bằng túi vải thì lượng túi nilon có thể giảm đến khoảng 90% theo ước tính của nhóm dựa trên số liệu khảo sát…</div>`}</div>
      ${s ? `<div class="notes-out">🗣 <b>Ghi chú:</b> “Nhóm mình khảo sát 200 bạn ở căng tin trường. Cứ 10 bạn thì có 7 bạn dùng túi nilon mỗi ngày…”</div>` : ""}
      <div style="text-align:center;margin-top:12px"><button class="btn sm ${s ? "ghost" : "acc"}" data-sq>${s ? "↩ Xem bản gốc" : "✂️ Ép chữ"}</button></div>`; };
    el.addEventListener("click", e => { if (e.target.closest("[data-sq]")) { s = !s; draw(); } });
    draw();
  },
  route(el) {
    const Q = [["tpl", "Bắt buộc dùng template (mẫu slide) của trường / nhóm?"], ["py", "Cần tạo lại nhiều lần / tự động hoá, và bạn quen Python?"], ["file", "Công cụ AI của bạn tạo được file .pptx ngay trong chat?"]];
    const a = {};
    const draw = () => {
      let r = "";
      if (Q.every(q => a[q[0]] != null)) {
        r = a.tpl ? ["D", "Bảng → dán vào template", "Xin bảng nội dung rồi chép vào template. Nếu AI đọc được file, đính kèm template và dùng mẫu “Đổ nội dung vào template có sẵn” trong Thư viện."]
          : a.py ? ["C", "python-pptx", "Viết script một lần, sau này sửa dữ liệu rồi chạy lại là có bộ slide mới."]
          : a.file ? ["A", "Tạo thẳng file .pptx", "Nhanh nhất. Nhớ nêu tỉ lệ, font, màu, chỗ đặt ghi chú; rồi chỉnh tiếp trong PowerPoint."]
          : ["B", "Dàn ý → Slides from Outline", "Không cần tính năng tạo file: xin dàn ý .txt đúng chuẩn thụt lề rồi nhập vào PowerPoint."];
        r = `<div class="route-res">👉 Nên dùng <b>cách ${r[0]}: ${r[1]}</b><br>${r[2]}</div>`;
      }
      el.innerHTML = `<div class="wt">🧭 Chọn cách ra slide</div><div class="qs">${Q.map(q => `<div class="qq"><span>${q[1]}</span><div class="chips" style="margin:0"><button class="${a[q[0]] === true ? "on" : ""}" data-rt="${q[0]}" data-v="1">Có</button><button class="${a[q[0]] === false ? "on" : ""}" data-rt="${q[0]}" data-v="0">Không</button></div></div>`).join("")}</div>${r}`;
    };
    el.addEventListener("click", e => { const b = e.target.closest("[data-rt]"); if (b) { a[b.dataset.rt] = b.dataset.v === "1"; draw(); } });
    draw();
  }
};
/* gợi ý số slide (dùng chung cho widget & bộ dựng) */
function suggestN(t, m) {
  m = Math.max(1, +m || 10);
  const n = t === "gb" ? Math.round(m / 4) + 2 : t === "yt" ? Math.round(m * 1.2) + 1 : Math.round(m / 1.5) + 2;
  return Math.max(3, Math.min(n, 30));
}

/* ================= thư viện ================= */
let LF = { st: "", sit: "", q: "", fav: false };
function renderLib(st) {
  if (st && STAGES[st]) LF.st = st;
  return `<div class="view"><div class="kicker">📚 Thư viện</div><h1 style="margin:.2em 0">Mẫu prompt làm slide</h1>
  <p class="lead">${TEMPLATES.length} mẫu dùng được cho Claude, ChatGPT và Gemini. Phần tô vàng <span class="pr" style="display:inline;padding:0 4px;margin:0"><span class="ph">[như thế này]</span></span> là chỗ bạn điền; bấm <b>✏️ Điền</b> để điền ngay trên trang.</p>
  <div class="chips scroll" id="fst"><button data-fst="" class="${!LF.st ? "on" : ""}">Mọi giai đoạn</button>${Object.entries(STAGES).map(([k, v]) => `<button data-fst="${k}" class="${LF.st === k ? "on" : ""}">${v[0]} ${v[1]}</button>`).join("")}</div>
  <div class="chips scroll" id="fsit"><button data-fsit="" class="${!LF.sit ? "on" : ""}">Mọi tình huống</button>${Object.entries(SITS).map(([k, v]) => `<button data-fsit="${k}" class="${LF.sit === k ? "on" : ""}">${v[0]} ${v[1]}</button>`).join("")}<button data-ffav class="${LF.fav ? "on" : ""}">⭐ Đã lưu</button></div>
  <input class="search" id="lq" placeholder="Tìm mẫu… (ví dụ: biểu đồ, học sinh, python)" value="${esc(LF.q)}">
  <div class="lib" id="lib"></div></div>`;
}
function drawLib() {
  const q = norm(LF.q.trim()), L = TEMPLATES.filter(t => (!LF.st || t.st === LF.st) && (!LF.sit || t.sit === LF.sit || (LF.sit && t.sit === "all")) && (!LF.fav || FAV[t.id]) && (!q || norm(t.t + " " + t.p).includes(q)));
  $("#lib").innerHTML = L.length ? L.map(t => `<div class="card tpl" data-tpl="${t.id}"><div class="tg"><span>${STAGES[t.st].join(" ")}</span><span>${SITS[t.sit].join(" ")}</span></div>
    <h4>${esc(t.t)}<button class="fav ${FAV[t.id] ? "on" : ""}" data-fav="${t.id}" title="Lưu mẫu">⭐</button></h4>${prBox(t.p)}
    <div><button class="btn sm ghost" data-fill="${t.id}">✏️ Điền chỗ trống</button></div><div class="fill" hidden></div></div>`).join("") : `<div class="empty">Không có mẫu nào khớp bộ lọc.</div>`;
  mountPR($("#lib"));
}
function phs(p) { return [...new Set((p.match(/\[[^\]\n]{1,70}\]/g) || []).filter(m => { const i = m.slice(1, -1); return !(i === i.toUpperCase() && /[A-ZĐ]/.test(i)); }))]; }
function openFill(id) {
  const card = $(`[data-tpl="${id}"]`), box = $(".fill", card), t = TEMPLATES.find(x => x.id === id);
  if (!box.hidden) { box.hidden = true; return; }
  const F = get("fillv", {}), ps = phs(t.p);
  box.innerHTML = ps.length ? ps.map((p, i) => `<label>${esc(p)}<input data-ph="${i}" value="${esc(F[p] || "")}" placeholder="${esc(p.slice(1, -1))}"></label>`).join("") : `<small class="hint">Mẫu này không có chỗ trống.</small>`;
  box.hidden = false; card.classList.add("open");
  const upd = () => { let s = t.p; const vals = get("fillv", {}); $$("input", box).forEach(inp => { const p = ps[+inp.dataset.ph], v = inp.value.trim(); vals[p] = inp.value; if (v) s = s.split(p).join(v); }); put("fillv", vals); const pr = $(".pr", card); pr.dataset.p = s; mountPR(card); };
  box.oninput = upd; upd(); const f = $("input", box); if (f) f.focus();
}

/* ================= bộ dựng ================= */
const BDEF = { sit: "bc", topic: "", aud: "", goal: "", min: 10, n: "", crit: "", group: "", src: "paste", out: "pptx", tone: "than", lang: "vi", ask: true, notes: true, inter: false, img: true };
let B = Object.assign({}, BDEF, get("builder", {}));
const BEX = {
  bc: { topic: "Cảnh báo tư thế ngồi sai bằng pose estimation", aud: "giảng viên và các bạn lớp Xử lý ảnh", goal: "giảng viên thấy rõ vấn đề, phương pháp và kết quả thực nghiệm của nhóm", min: 10, crit: "rõ vấn đề, phương pháp hợp lý, có kết quả thực nghiệm và demo", group: "4" },
  gb: { topic: "bài “Lực ma sát”", aud: "học sinh lớp 6 (40 em)", goal: "học sinh nêu được ma sát là gì và kể được 2 ví dụ ma sát có lợi, 2 ví dụ có hại", min: 45, crit: "", group: "" },
  yt: { topic: "ứng dụng ôn từ vựng theo lịch cho sinh viên", aud: "ban giám khảo cuộc thi khởi nghiệp sinh viên", goal: "ban giám khảo tin vấn đề có thật và muốn xem bản demo", min: 5, crit: "vấn đề có thật, giải pháp khác biệt, mô hình khả thi, đội ngũ", group: "" },
  kh: { topic: "thói quen ngủ đủ giấc của sinh viên", aud: "các bạn sinh viên năm nhất", goal: "mỗi bạn chọn được 1 thói quen ngủ để thử trong tuần này", min: 7, crit: "", group: "" }
};
const BSIT = { bc: "📊 Báo cáo môn học / nhóm", gb: "🧑‍🏫 Giảng bài", yt: "💡 Ý tưởng / dự án", kh: "🎤 Khác" };
function buildPrompts(b) {
  const v = (x, d) => (String(x || "").trim() || d), n = String(b.n).trim() || suggestN(b.sit === "kh" ? "bc" : b.sit, b.min);
  const ROLE = { bc: "trợ lý thiết kế bài báo cáo học thuật cho sinh viên", gb: "giáo viên giàu kinh nghiệm thiết kế bài giảng", yt: "cố vấn thuyết trình và pitching", kh: "chuyên gia thiết kế bài thuyết trình" }[b.sit];
  const FRAME = { bc: "Vấn đề → Phương pháp → Kết quả → Hạn chế & hướng phát triển", gb: "Mở đầu (khởi động) → Hình thành kiến thức mới → Luyện tập → Vận dụng", yt: "Vấn đề → Giải pháp → Bằng chứng → Kế hoạch → Lời kêu gọi", kh: "Mở đầu → 3 ý chính → Kết luận & lời kêu gọi" }[b.sit];
  const TONE = { than: "thân thiện, dễ hiểu", trang: "trang trọng, học thuật", truyen: "truyền cảm, nhiều hình ảnh so sánh" }[b.tone];
  const g = String(b.group).trim(), en = b.lang === "en";
  const p1 = [`Bạn là ${ROLE}.`,
    b.sit === "gb" ? `Tôi dạy ${v(b.topic, "[tên bài]")} cho ${v(b.aud, "[lớp / học sinh]")}, thời lượng ${b.min} phút.` : `Tôi cần thuyết trình ${b.min} phút cho ${v(b.aud, "[người nghe]")} về ${v(b.topic, "[chủ đề]")}.`,
    b.sit === "bc" && g ? `Nhóm tôi có ${g} người, mỗi người trình bày một phần.` : "",
    `Mục tiêu: sau buổi này ${v(b.goal, "[người nghe hiểu / nhớ / làm được gì]")}.`,
    String(b.crit).trim() ? `${b.sit === "yt" ? "Người nghe quan tâm nhất" : "Tiêu chí chấm"}: ${b.crit.trim()}.` : "",
    `Hãy đề xuất dàn ý khoảng ${n} slide theo khung ${FRAME}.`,
    `Mỗi slide ghi: tiêu đề (một câu kết luận) + 2–3 ý chính + thời lượng nói gợi ý${b.sit === "bc" && g ? " + người trình bày" : ""}.${b.sit === "gb" ? " Ghi thời gian từng hoạt động; slide chỉ hỗ trợ hoạt động của học sinh, không thay lời giáo viên." : ""}${b.sit === "yt" ? " Slide 1 mở bằng một câu chuyện hoặc con số gây chú ý." : ""}`,
    en ? "Slide sẽ viết bằng tiếng Anh; dàn ý lượt này có thể viết bằng tiếng Việt." : "",
    `Chỉ đưa dàn ý, chưa viết nội dung chi tiết.${b.ask ? " Nếu cần thêm thông tin, hãy hỏi tôi trước." : ""}`].filter(Boolean).join("\n");
  const lim = b.sit === "gb" ? "≤ 25 chữ, câu ngắn, chữ to" : b.sit === "yt" ? "1 thông điệp ≤ 15 chữ hoặc 1 con số lớn" : "tối đa 4 gạch đầu dòng, mỗi dòng ≤ 10 từ";
  const cols = ["STT", "Tiêu đề (câu kết luận, ≤ 12 từ)", `Nội dung trên slide (${lim})`].concat(b.img ? ["Gợi ý hình / biểu đồ"] : [], b.notes ? ["Ghi chú thuyết trình (60–100 từ)"] : []);
  const SRC = { att: "Chỉ dùng nội dung trong tài liệu tôi đính kèm; chỗ nào tài liệu không có thì ghi [CẦN KIỂM TRA].", paste: "Chỉ dùng nội dung trong tài liệu tôi dán dưới đây; không thêm số liệu ngoài, thiếu thì ghi [CẦN SỐ LIỆU].", none: "Bạn có thể đề xuất ý, nhưng KHÔNG tự điền số liệu, tên người hay trích dẫn: chỗ cần thì ghi [CẦN NGUỒN] để tôi tự tìm." }[b.src];
  const p2 = ["Dàn ý đã ổn. Hãy viết nội dung từng slide theo bảng:", "| " + cols.join(" | ") + " |",
    b.notes ? "Phần giải thích dài đặt vào cột Ghi chú, không đặt trên slide." : "Giữ chữ trên slide thật gọn.", SRC,
    b.inter ? (b.sit === "gb" ? "Thêm 1 câu hỏi khởi động gần gũi đời sống, 3 câu hỏi luyện tập từ dễ đến khó (đáp án để trong ghi chú) và 1 nhiệm vụ vận dụng làm theo nhóm." : "Thêm 1–2 câu hỏi tương tác với người nghe ở chỗ phù hợp.") : "",
    `Giọng ${TONE}.${en ? " Toàn bộ chữ trên slide và ghi chú viết bằng tiếng Anh, mức độ phù hợp người nghe [B1/B2]." : ""}`,
    b.src === "paste" ? "\n[dán tài liệu ở đây]" : ""].filter(Boolean).join("\n");
  const fs = b.sit === "gb" ? 28 : 20;
  const p3 = {
    pptx: `Từ bảng nội dung đã chốt, hãy tạo file PowerPoint (.pptx) để tôi tải về:\n- Tỉ lệ 16:9, font [Calibri / Arial], tiêu đề ≥ 32pt, nội dung ≥ ${fs}pt.\n- ${b.sit === "yt" ? "Phong cách tối giản, mỗi slide một thông điệp lớn ở giữa, 1 màu nhấn [màu]." : b.sit === "gb" ? "Tươi sáng nhưng không rối mắt; đáp án luyện tập đặt ở slide riêng." : "Màu chủ đạo [màu], nền sáng, nhất quán mọi slide."}${b.sit === "bc" && g ? "\n- Phần của mỗi người có một dấu màu nhỏ ở góc để dễ chuyển người nói." : ""}${b.notes ? "\n- Ghi chú thuyết trình đưa vào phần Notes của từng slide." : ""}\n- Slide có số liệu: vẽ biểu đồ đúng số liệu trong bảng, không thêm số khác.\n- Chỗ cần hình mà chưa có ảnh: để khung trống ghi “[Hình: mô tả]”.\nNếu không tạo được file, hãy đưa dàn ý .txt dùng cho Slides from Outline.`,
    outline: `Chuyển nội dung các slide ở trên thành dàn ý văn bản thuần để tôi nhập vào PowerPoint bằng Slides from Outline:\n- Mỗi tiêu đề slide nằm trên một dòng, KHÔNG thụt lề.\n- Mỗi gạch đầu dòng nằm trên một dòng, thụt lề bằng đúng 1 ký tự Tab.\n- Không dùng ký hiệu markdown (#, *, -), không đánh số, không dòng trống.\nĐặt toàn bộ trong một khối code để tôi chép nguyên văn.${b.notes ? "\nSau khối code, liệt kê riêng ghi chú thuyết trình theo số slide để tôi dán vào Notes." : ""}`,
    py: `Viết script Python dùng python-pptx tạo file [ten_file].pptx từ bảng nội dung đã chốt.\nYêu cầu: dữ liệu slide là một list dict ở đầu file; slide đầu dùng layout Title Slide, còn lại Title and Content; tỉ lệ 16:9; font [tên font], nội dung ≥ ${fs}pt;${b.notes ? " ghi chú vào notes_slide;" : ""} có hàm add_bar_chart() cho slide có số liệu.\nChỉ dùng python-pptx, giải thích ngắn cách chạy.`,
    table: `Xuất lại bảng nội dung cuối cùng thật gọn để tôi chép vào template của [trường / nhóm]: mỗi slide một hàng; tiêu đề, nội dung${b.notes ? ", ghi chú" : ""} tách cột riêng; không thêm định dạng màu mè.`
  }[b.out];
  const p4 = {
    bc: `Đóng vai giảng viên phản biện môn này, khó tính nhưng công bằng. Hỏi ${g ? "nhóm" : "tôi"} từng câu một (tổng 5 câu), từ dễ đến khó, nhắm vào điểm yếu về phương pháp, dữ liệu và kết quả. Sau mỗi câu trả lời, nhận xét ngắn và gợi ý cách trả lời tốt hơn.`,
    gb: `Đóng vai ${v(b.aud, "học sinh")} đang nghe tôi giảng ${v(b.topic, "bài này")}. Hỏi tôi 5 câu học sinh hay thắc mắc hoặc hiểu sai. Sau đó chỉ ra chỗ tôi giải thích còn trừu tượng và gợi ý ví dụ cụ thể hơn.`,
    yt: `Đóng vai ${v(b.aud, "ban giám khảo")}. Hỏi tôi 5 câu khó nhất về tính khả thi, chi phí, đối thủ và tác động, mỗi lần 1 câu. Sau cùng chấm thang 10 theo: rõ ràng, thuyết phục, khả thi, sáng tạo, kèm 1 điều cần sửa ngay.`,
    kh: `Đóng vai ${v(b.aud, "người nghe")} lần đầu nghe về chủ đề này. Hỏi tôi 5 câu họ nhiều khả năng sẽ hỏi, mỗi lần 1 câu, rồi góp ý cách trả lời. Cuối cùng ước lượng thời gian nói từng slide và chỉ ra chỗ cần cắt để vừa ${b.min} phút.`
  }[b.sit];
  return [p1, p2, p3, p4];
}
function renderBuilder() {
  const opt = (name, list) => list.map(([k, t]) => `<option value="${k}" ${String(B[name]) === k ? "selected" : ""}>${t}</option>`).join("");
  return `<div class="view" style="max-width:1180px"><div class="kicker">🛠️ Bộ dựng</div><h1 style="margin:.2em 0">Bộ dựng prompt</h1>
  <p class="lead">Điền thông tin một lần, nhận <b>chuỗi 4 prompt</b> dùng nối tiếp trong cùng một cuộc trò chuyện: dàn ý → nội dung → ra file → tập dượt. Form được lưu tự động.</p>
  <div class="bgrid"><form class="card f" id="bf" onsubmit="return false">
    <label>Tình huống<select name="sit">${opt("sit", Object.entries(BSIT))}</select></label>
    <label>${B.sit === "gb" ? "Tên bài dạy" : "Chủ đề"}<input name="topic" value="${esc(B.topic)}" placeholder="${B.sit === "gb" ? "bài “Lực ma sát”" : "Cảnh báo tư thế ngồi sai…"}"></label>
    <label>Người nghe <small>ai, đã biết gì?</small><input name="aud" value="${esc(B.aud)}" placeholder="${B.sit === "gb" ? "học sinh lớp 6 (40 em)" : "giảng viên và các bạn trong lớp"}"></label>
    <label>Mục tiêu <small>sau buổi đó người nghe…</small><input name="goal" value="${esc(B.goal)}" placeholder="hiểu / nhớ / làm được gì?"></label>
    <div class="row"><label>Thời lượng (phút)<input name="min" type="number" min="1" max="180" value="${esc(B.min)}"></label>
    <label>Số slide <small>để trống = tự tính</small><input name="n" type="number" min="1" max="60" value="${esc(B.n)}" placeholder="${suggestN(B.sit === "kh" ? "bc" : B.sit, B.min)}"></label></div>
    <label>${B.sit === "yt" ? "Người nghe quan tâm nhất" : "Tiêu chí chấm"} <small>tuỳ chọn</small><input name="crit" value="${esc(B.crit)}" placeholder="rõ vấn đề, có kết quả, có demo…"></label>
    ${B.sit === "bc" ? `<label>Số người trong nhóm <small>tuỳ chọn</small><input name="group" type="number" min="1" max="12" value="${esc(B.group)}"></label>` : ""}
    <label>Nguồn nội dung<select name="src">${opt("src", [["paste", "Tôi sẽ dán tài liệu"], ["att", "Tôi đính kèm file"], ["none", "Chưa có, để AI gợi ý (cấm bịa số)"]])}</select></label>
    <label>Cách ra slide<select name="out">${opt("out", [["pptx", "A · AI tạo thẳng file .pptx"], ["outline", "B · Dàn ý .txt → Slides from Outline"], ["py", "C · Script python-pptx"], ["table", "D · Bảng để dán vào template"]])}</select></label>
    <div class="row"><label>Giọng văn<select name="tone">${opt("tone", [["than", "Thân thiện"], ["trang", "Trang trọng"], ["truyen", "Truyền cảm"]])}</select></label>
    <label>Ngôn ngữ slide<select name="lang">${opt("lang", [["vi", "Tiếng Việt"], ["en", "English"]])}</select></label></div>
    <div class="checks"><label><input type="checkbox" name="ask" ${B.ask ? "checked" : ""}> Cho AI hỏi lại nếu thiếu thông tin</label><label><input type="checkbox" name="notes" ${B.notes ? "checked" : ""}> Có ghi chú thuyết trình</label><label><input type="checkbox" name="img" ${B.img ? "checked" : ""}> Gợi ý hình / biểu đồ</label><label><input type="checkbox" name="inter" ${B.inter ? "checked" : ""}> Câu hỏi tương tác${B.sit === "gb" ? " / luyện tập" : ""}</label></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" type="button" data-act="bex">✨ Điền ví dụ</button><button class="btn sm ghost" type="button" data-act="breset">↺ Xoá form</button></div>
  </form><div class="bout" id="bout"></div></div></div>`;
}
function drawBuilder() {
  const ps = buildPrompts(B), T = ["Dàn ý", "Nội dung từng slide", "Ra slide", "Tập dượt"], r = grade(ps[0] + "\n" + ps[1]);
  $("#bout").innerHTML = `<div class="card">${gradeHTML(r, true)}<div style="margin-top:10px"><button class="btn sm acc" data-act="ball">📋 Chép cả 4 prompt</button></div>
  ${ps.map((p, i) => `<h4><span class="n">${i + 1}</span>${T[i]}</h4>${prBox(p)}`).join("")}
  <p class="hint">Gửi prompt ① trước, trả lời câu hỏi của AI (nếu có) và duyệt dàn ý, rồi mới gửi ②, ③, ④.</p></div>`;
  mountPR($("#bout"));
  const nn = $("#bf [name=n]"); if (nn) nn.placeholder = suggestN(B.sit === "kh" ? "bc" : B.sit, B.min);
}
function readForm() { const f = $("#bf"); if (!f) return; const fd = new FormData(f); ["sit", "topic", "aud", "goal", "min", "n", "crit", "group", "src", "out", "tone", "lang"].forEach(k => { if (fd.has(k)) B[k] = fd.get(k); }); ["ask", "notes", "img", "inter"].forEach(k => B[k] = fd.has(k)); B.min = Math.max(1, +B.min || 10); put("builder", B); }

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
  $("#fixres").innerHTML = `Đúng <b>${hit}/${x.is.length}</b> lỗi${fp ? `, chọn nhầm ${fp}` : ""}. <span style="color:var(--ok)">Xanh</span> = bạn tìm đúng · <span style="color:var(--warn)">vàng</span> = còn sót · <span style="color:var(--bad)">đỏ</span> = không phải lỗi.`;
  const was = fixDone(i); FIX[i] = Object.assign(FIX[i] || {}, { s: Math.max(pct, (FIX[i] || {}).s || 0) }); put("fix", FIX); renderSide(null);
  $$(".fixnav a")[i].classList.add("done"); if (!was && nFix() === FIXES.length) confetti();
}

/* ================= chấm prompt ================= */
const GEX = { bad: "Làm slide về trí tuệ nhân tạo cho tôi, càng nhiều càng tốt.", good: TEMPLATES[0].p.replace("[vai trò]", "trợ lý thiết kế bài thuyết trình cho sinh viên").replace("[thời lượng]", "7").replace("[người nghe]", "các bạn sinh viên năm nhất").replace("[chủ đề]", "AI trong học tập").replace("[hiểu / nhớ / làm được gì]", "biết 3 cách dùng AI hỗ trợ học mà không vi phạm quy định").replace("[số]", "7") + "\nNội dung chỉ dựa trên tài liệu tôi dán sau; thiếu thì ghi [CẦN NGUỒN]. Giọng thân thiện, tối đa 4 dòng mỗi slide." };
function renderGrade() {
  return `<div class="view"><div class="kicker">🔎 Chấm prompt</div><h1 style="margin:.2em 0">Prompt của bạn đủ “7 mảnh” chưa?</h1>
  <p class="lead">Dán prompt bạn định gửi cho Claude, ChatGPT hay Gemini. Danh sách bên dưới cập nhật ngay khi bạn gõ.</p>
  <div class="card gradebox"><textarea id="gtx" placeholder="Dán prompt ở đây…">${esc(get("gtx", ""))}</textarea>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn sm ghost" data-act="gex" data-k="bad">Thử prompt tệ</button><button class="btn sm ghost" data-act="gex" data-k="good">Thử prompt tốt</button><button class="btn sm ghost" data-act="gclr">Xoá</button></div><div id="gout"></div></div></div>`;
}
const drawGrade = () => { const t = $("#gtx").value; put("gtx", t); $("#gout").innerHTML = gradeHTML(grade(t)); };

/* ================= điều hướng ================= */
function route() {
  QZ = null;
  const parts = (location.hash || "#/").slice(2).split("/"), r = parts[0] || "", a = decodeURIComponent(parts[1] || "");
  const v = $("#view"); $("#side").classList.remove("open"); setNav(r);
  let cur = null, title = "Prompt tạo slide thuyết trình";
  if (r === "l" && LESSONS.some(l => String(l.id) === a)) { cur = +a; v.innerHTML = renderLesson(cur); initWidgets(v); startQuiz(cur); title = `Bài ${cur + 1}. ${LESSONS[cur].t} – Prompt tạo slide`; }
  else if (r === "lib") { v.innerHTML = renderLib(a); drawLib(); title = "Thư viện mẫu prompt – Prompt tạo slide"; }
  else if (r === "builder") { v.innerHTML = renderBuilder(); drawBuilder(); title = "Bộ dựng prompt – Prompt tạo slide"; }
  else if (r === "fix") { v.innerHTML = renderFix(a); mountPR(v); const w = $("#fixw"); if (w.value) $("#fixg").innerHTML = gradeHTML(grade(w.value), true); title = "Sửa prompt – Prompt tạo slide"; }
  else if (r === "grade") { v.innerHTML = renderGrade(); drawGrade(); title = "Chấm prompt – Prompt tạo slide"; }
  else { v.innerHTML = renderHome(); }
  document.title = title; renderSide(cur);
  window.scrollTo(0, 0);
}
document.addEventListener("click", e => {
  const a = e.target.closest("[data-act]");
  if (a) {
    const act = a.dataset.act;
    if (act === "menu") $("#side").classList.toggle("open");
    if (act === "theme") setTheme(!document.body.classList.contains("dark"));
    if (act === "copy") { const pr = a.closest(".pr"); copyText(pr.dataset.p, a); }
    if (act === "requiz") { startQuiz(QZ.id); $("#qbox").scrollIntoView({ behavior: RM ? "auto" : "smooth" }); }
    if (act === "bex") { Object.assign(B, BEX[B.sit]); B.n = ""; put("builder", B); const y = scrollY; route(); scrollTo(0, y); }
    if (act === "breset") { B = Object.assign({}, BDEF, { sit: B.sit }); put("builder", B); const y = scrollY; route(); scrollTo(0, y); }
    if (act === "ball") copyText(buildPrompts(B).map((p, i) => `===== Prompt ${i + 1} =====\n${p}`).join("\n\n"), a);
    if (act === "fixcheck") fixCheck(+a.dataset.i);
    if (act === "fixans") { const b = $("#fixans"); b.hidden = !b.hidden; }
    if (act === "gex") { $("#gtx").value = GEX[a.dataset.k]; drawGrade(); }
    if (act === "gclr") { $("#gtx").value = ""; drawGrade(); }
    return;
  }
  const o = e.target.closest(".opt[data-q]"); if (o) return answer(+o.dataset.q, +o.dataset.o);
  const tb = e.target.closest("[data-tab]"); if (tb) { const box = tb.closest("[data-tabs]"); $$("button", box).forEach(b => b.classList.toggle("on", b === tb)); let s = box.nextElementSibling; while (s && s.classList.contains("tabp")) { s.classList.toggle("on", s.id === tb.dataset.tab); s = s.nextElementSibling; } return; }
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
});
document.addEventListener("change", e => { if (e.target.closest("#bf") && e.target.name === "sit") { readForm(); const y = scrollY; route(); scrollTo(0, y); } });
function setTheme(d) { document.body.classList.toggle("dark", d); $("#themeBtn").textContent = d ? "☀️" : "🌙"; put("dark", d); const m = $(".side .mtools [data-act=theme]"); if (m) m.textContent = d ? "☀️ Sáng" : "🌙 Tối"; }
setTheme(get("dark", false));
window.addEventListener("hashchange", route);
window.addEventListener("storage", e => { if (e.key && e.key.startsWith(P)) { QS = get("quiz", {}); FIX = get("fix", {}); FAV = get("fav", {}); } });
route();
