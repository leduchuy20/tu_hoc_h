"use strict";
/* ================= tiện ích ================= */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const P = "trm:";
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
const DOCS = () => get("doc", {});
const nDoc = () => Object.values(DOCS()).filter(Boolean).length;

/* ================= khung ================= */
function renderSide(cur) {
  const n = LESSONS.filter(l => passed(l.id)).length;
  $("#side").innerHTML = `<div class="mtools"><a class="btn sm ghost" href="#/">🏠 Trang chủ</a><button class="btn sm ghost" data-act="theme">${document.body.classList.contains("dark") ? "☀️ Sáng" : "🌙 Tối"}</button></div>
  <div class="overall">Đã qua <b>${n}/${LESSONS.length}</b> bài (quiz ≥ 70%)<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div>
  <h4>Bài học</h4>${LESSONS.map(l => `${l.id === 16 ? "<h4>Hiểu sâu bên trong</h4>" : ""}<a href="#/l/${l.id}" class="${passed(l.id) ? "done" : ""} ${cur === l.id ? "on" : ""}"><span class="num">${passed(l.id) ? "✓" : l.id + 1}</span><span>${l.t}</span>${QS[l.id] != null ? `<span class="sc">${QS[l.id]}%</span>` : ""}</a>`).join("")}
  <h4>Công cụ</h4><a href="#/glossary"><span class="num">📖</span>Từ điển thuật ngữ<span class="sc">${nKnown()}/${GL.length}</span></a><a href="#/flash"><span class="num">🃏</span>Flashcard thuật ngữ${nDue() ? `<span class="sc">${nDue()} đến hạn</span>` : ""}</a><a href="#/gd"><span class="num">📉</span>Mô phỏng gradient descent</a><a href="#/doctor"><span class="num">🩺</span>Bác sĩ đường cong loss<span class="sc">${nDoc()}/${DCASES.length}</span></a><a href="#/vram"><span class="num">🧮</span>Máy tính VRAM</a><a href="#/gen"><span class="num">🧪</span>Bộ sinh script train<span class="sc">${get("gens", 0)}</span></a><a href="#/project"><span class="num">🏗️</span>Dự án EuroSAT<span class="sc">${Object.values(get("proj", {}).steps || {}).filter(Boolean).length}/8</span></a><a href="#/ocr"><span class="num">🔠</span>Dự án OCR tiếng Việt<span class="sc">${ocDone()}/${OC_STEPS.length}</span></a>
  <h4>Khoá liên quan</h4><a href="../prompt_de_tai/prompt_de_tai.html"><span class="num">🧪</span>Prompt làm đề tài</a><a href="../agent_tu_dong/agent_tu_dong.html"><span class="num">🤖</span>Agent & tự động hoá</a><a href="../hoc_cung_ai/hoc_cung_ai.html"><span class="num">🧠</span>Học cùng AI</a>`;
}
const setNav = r => $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.r === r));

/* ================= trang chủ ================= */
const lcard = l => `<a class="lcard ${passed(l.id) ? "done" : ""}" href="#/l/${l.id}"><span class="st">${passed(l.id) ? "✓ " + QS[l.id] + "%" : QS[l.id] != null ? QS[l.id] + "%" : "Bài " + (l.id + 1)}</span><div class="ic">${l.icon}</div><b>${l.t}</b><small>${l.s}</small></a>`;
function renderHome() {
  const n = LESSONS.filter(l => passed(l.id)).length, last = get("last", null), nx = LESSONS.find(l => !passed(l.id));
  const go = last != null && LESSONS[last] && !passed(last) ? last : nx ? nx.id : 0;
  const pts = Array.from({ length: 40 }, (_, i) => { const t = i / 39; return [t, .85 * Math.exp(-4 * t) + .08 + .03 * Math.sin(i * 1.7) * (1 - t)]; });
  const pv = Array.from({ length: 40 }, (_, i) => { const t = i / 39; return [t, .85 * Math.exp(-3.4 * t) + .14 + .22 * Math.max(0, t - .55) ** 2 * 3]; });
  const pl = P2 => P2.map(p => `${(10 + p[0] * 280).toFixed(1)},${(170 - p[1] * 160).toFixed(1)}`).join(" ");
  return `<div class="view"><section class="hero"><div><div class="kicker">Kỹ năng · PyTorch · Hugging Face · Colab / Kaggle</div>
  <h1>Train <em>model</em></h1>
  <p class="lead">Từ vòng lặp PyTorch đầu tiên tới fine-tune PhoBERT và QLoRA cho LLM trên GPU miễn phí: chia dữ liệu đúng, chọn learning rate, đọc đường cong loss, tiết kiệm VRAM, debug và báo cáo kết quả đáng tin.</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><a class="btn acc" href="#/l/${go}">${n ? "Học tiếp" : "Bắt đầu"} · Bài ${go + 1}</a><a class="btn ghost" href="#/gen">🧪 Sinh script train</a></div>
  <div class="overall" style="margin:18px 0 0">Đã qua <b>${n}/${LESSONS.length}</b> bài · bác sĩ loss <b>${nDoc()}/${DCASES.length}</b> ca · <b>${get("gens", 0)}</b> script đã sinh<div class="bar"><i style="width:${n / LESSONS.length * 100}%"></i></div></div></div>
  <div class="heroplot" aria-hidden="true"><svg viewBox="0 0 300 190"><line x1="10" y1="172" x2="292" y2="172" class="ax"/><line x1="10" y1="8" x2="10" y2="172" class="ax"/><polyline points="${pl(pts)}" class="tr"/><polyline points="${pl(pv)}" class="va"/><line x1="${10 + .52 * 280}" y1="20" x2="${10 + .52 * 280}" y2="172" class="best"/><text x="${14 + .52 * 280}" y="30">checkpoint tốt nhất</text></svg><div class="hlg"><span class="tr">━ train</span><span class="va">━ validation</span></div></div></section>
  <h3>Công cụ</h3><div class="tools">
  <a class="tool" href="#/gd"><div class="ic">📉</div><b>Mô phỏng gradient descent</b><small>Kéo learning rate, momentum, nhiễu batch; so sánh SGD, momentum, Adam</small></a>
  <a class="tool" href="#/doctor"><div class="ic">🩺</div><b>Bác sĩ đường cong loss</b><small>10 ca bệnh để luyện mắt, hoặc dán log của bạn để chẩn đoán</small></a>
  <a class="tool" href="#/vram"><div class="ic">🧮</div><b>Máy tính VRAM</b><small>Full fine-tune, LoRA, QLoRA trên T4 có vừa không?</small></a>
  <a class="tool" href="#/gen"><div class="ic">🧪</div><b>Bộ sinh script train</b><small>Ảnh (PyTorch), văn bản (Trainer), LLM (QLoRA + TRL)</small></a></div>
  <a class="pjcard" href="#/glossary"><div class="ic">📖</div><div><b>Từ điển ${GL.length} thuật ngữ train model</b><small>Định nghĩa, ví von, lỗi hay nhầm, code / công thức · flashcard ôn theo lịch · quiz · đã thuộc ${nKnown()}/${GL.length}</small></div><span class="btn sm acc">Mở →</span></a>
  <a class="pjcard" href="#/project"><div class="ic">🏗️</div><div><b>Dự án minh hoạ: phân loại ảnh vệ tinh EuroSAT</b><small>Project Python có cấu trúc + notebook Colab / Kaggle: baseline → linear probe → fine-tune ResNet-18 → 3 seed → test → báo cáo</small></div><span class="btn sm acc">Bắt đầu →</span></a>
  <a class="pjcard" href="#/ocr"><div class="ic">🔠</div><div><b>Dự án minh hoạ 2: đọc chữ in tiếng Việt (OCR)</b><small>Tự sinh dữ liệu bằng font, train CRNN + CTC từ đầu, đánh giá trên font chưa thấy và ảnh thật · mỗi bước có giải thích “vì sao làm vậy”</small></div><span class="btn sm acc">Bắt đầu →</span></a>
  <h3>Bài học</h3><div class="lgrid">${LESSONS.filter(l => l.id < 16).map(lcard).join("")}</div>
  <h3>Hiểu sâu bên trong</h3><p class="hint">Mở hộp đen: gradient được tính thế nào, tự dựng CNN và Transformer, đánh giá kỹ hơn. Học sau các bài chính tương ứng (Bài 4–6, 13).</p><div class="lgrid">${LESSONS.filter(l => l.id >= 16).map(lcard).join("")}</div></div>`;
}

/* ================= bài học + quiz ================= */
function renderLesson(id) {
  const l = LESSONS[id]; put("last", id);
  const pv = LESSONS[id - 1], nx = LESSONS[id + 1];
  return `<div class="view"><div class="lhead"><div class="kicker">${l.icon} Bài ${id + 1}/${LESSONS.length}</div><h1>${l.t}</h1></div>${l.html}
  <section class="qbox" id="qbox"></section>
  <div class="pager">${pv ? `<a class="btn ghost" href="#/l/${pv.id}">← ${pv.t}</a>` : "<span></span>"}${nx ? `<a class="btn" href="#/l/${nx.id}">${nx.t} →</a>` : `<a class="btn acc" href="#/gen">🧪 Sinh script train đầu tiên</a>`}</div></div>`;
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

/* ================= widget ================= */
function initWidgets(root) { mountPR(root); $$(".wg", root).forEach(el => { const f = WG[el.dataset.wg]; if (f) f(el); }); }
const KARP = ["Hoà mình vào dữ liệu: xem thật nhiều mẫu, phân bố nhãn, lỗi gán nhãn", "Dựng khung train + đánh giá hoàn chỉnh, kèm baseline “ngốc”", "Overfit: dùng mô hình đủ mạnh để học thuộc tập train", "Regularize: thêm dữ liệu, augmentation, dropout, weight decay để val tốt lên", "Tinh chỉnh siêu tham số (LR trước tiên)", "Vắt kiệt: train lâu hơn, ensemble…"];
const LEAKQ = [["Tính mean/std chuẩn hoá trên toàn bộ dữ liệu rồi mới chia tập", 1, "Thông tin thống kê của val/test lọt vào train (rò nhẹ). Tính trên train thôi."], ["Ảnh của cùng một mẫu mã độc gốc (các biến thể gần giống) nằm ở cả train và test", 1, "Mô hình “nhận ra” mẫu đã gặp thay vì tổng quát hoá. Khử trùng lặp hoặc chia theo nhóm."], ["Bình luận spam đăng lại y hệt nhiều lần, rơi vào cả train và test", 1, "Mẫu trùng làm điểm test đẹp giả. Khử trùng lặp trước khi chia."], ["Dữ liệu theo thời gian: train bằng bình luận 2024, test bằng bình luận 2025", 0, "Không rò; đây là cách chia tốt vì giống điều kiện dùng thật (dự đoán tương lai)."], ["Oversampling (nhân bản) lớp hiếm trước khi chia tập", 1, "Bản sao của cùng một mẫu nằm ở cả train và test. Chỉ oversample trên train sau khi chia."], ["Chọn epoch tốt nhất dựa trên tập validation", 0, "Không rò; đó chính là vai trò của validation. Miễn là test vẫn để riêng."], ["Dùng đặc trưng “số lượt báo cáo vi phạm” được cập nhật sau khi bình luận đã bị gỡ để dự đoán bình luận vi phạm", 1, "Target leakage: đặc trưng chứa thông tin chỉ có sau khi biết nhãn."]];
const BUGQ = [
  [`for x, y in train_dl:\n    loss = loss_fn(model(x), y)\n    loss.backward()\n    opt.step()`, ["Thiếu opt.zero_grad(): gradient bị cộng dồn qua các bước", "Phải gọi opt.step() trước backward()", "loss_fn nhận sai thứ tự tham số", "Không có lỗi"], 0],
  [`logits = model(x)\nprobs = torch.softmax(logits, dim=1)\nloss = nn.CrossEntropyLoss()(probs, y)`, ["Không có lỗi", "CrossEntropyLoss đã gồm log-softmax; đưa xác suất vào là softmax hai lần", "Phải dùng dim=0", "y phải là float"], 1],
  [`def evaluate(model, dl):\n    correct = 0\n    for x, y in dl:\n        correct += (model(x).argmax(1) == y).sum().item()\n    return correct / len(dl.dataset)`, ["Chia sai mẫu số", "Thiếu model.eval() và torch.no_grad(): dropout vẫn bật, tốn bộ nhớ lưu đồ thị", "argmax phải dùng dim=0", "Không có lỗi"], 1],
  [`total = 0\nfor x, y in train_dl:\n    loss = loss_fn(model(x), y)\n    opt.zero_grad(); loss.backward(); opt.step()\n    total += loss`, ["Phải gọi backward hai lần", "total += loss giữ cả đồ thị tính toán → rò bộ nhớ; dùng loss.item()", "opt.zero_grad() đặt sai chỗ", "Không có lỗi"], 1],
  [`train_dl = DataLoader(train_ds, batch_size=64, shuffle=False)\n# train_ds xếp theo nhãn: toàn lớp 0, rồi toàn lớp 1, ...`, ["batch_size quá lớn", "shuffle=False với dữ liệu xếp theo nhãn: mỗi đoạn mô hình chỉ thấy một lớp, học lệch", "Phải dùng drop_last", "Không có lỗi"], 1]];
const DBGQ = [["Loss thành NaN sau vài trăm bước", "LR quá lớn hoặc fp16 tràn số: giảm LR, dùng GradScaler, clip gradient"], ["Loss đứng yên ở ln(C) ngay từ đầu", "Không tham số nào được cập nhật (requires_grad / optimizer nhận sai tham số) hoặc nhãn không khớp dữ liệu"], ["Train acc 99%, val acc ngang đoán ngẫu nhiên", "Tiền xử lý / nhãn của val khác train (thứ tự nhãn, tokenizer, chuẩn hoá)"], ["Val tốt bất thường, cao hơn cả train ngay từ đầu", "Nghi rò rỉ dữ liệu (nếu chỉ hơi thấp hơn thì có thể do dropout / augmentation chỉ bật lúc train)"], ["GPU-Util chỉ khoảng 20%, train rất chậm", "Nút thắt ở đọc dữ liệu: tăng num_workers, chép dữ liệu khỏi Drive"], ["CUDA out of memory ngay batch đầu", "Giảm batch / max_length, mixed precision, gradient checkpointing, gradient accumulation"]];
const SEEDS = { A: [84.1, 85.6, 83.9, 85.0, 84.6], B: [85.9, 84.2, 85.1, 83.8, 84.9] };
const FREEZE = { "ít|giống": ["Đóng băng backbone, chỉ train đầu phân loại", "Đặc trưng sẵn có đã hợp; mở hết dễ overfit vì ít dữ liệu."], "ít|khác": ["Đóng băng phần đầu, fine-tune vài khối cuối với LR nhỏ + augmentation mạnh", "Đặc trưng tầng thấp (cạnh, kết cấu) vẫn dùng được; tầng cao cần thích nghi nhưng dữ liệu ít nên phải thận trọng."], "nhiều|giống": ["Fine-tune toàn bộ với LR nhỏ (có thể khởi động bằng vài epoch chỉ train đầu)", "Đủ dữ liệu để chỉnh cả mạng mà không overfit."], "nhiều|khác": ["Fine-tune toàn bộ; khởi tạo từ pretrained vẫn thường tốt hơn từ đầu", "Ví dụ ảnh hoá từ file mã độc: khác ImageNet, nhưng khởi tạo pretrained thường hội tụ nhanh hơn. Hãy so sánh với train từ đầu như một ablation."] };
const SCHED = { const: "Hằng số", step: "Giảm theo bậc", lin: "Warmup + tuyến tính", cos: "Warmup + cosine", one: "OneCycle" };
const lrAt = (k, t) => { const w = .06; if (k === "const") return 1; if (k === "step") return t < .5 ? 1 : t < .8 ? .1 : .01; if (k === "lin") return t < w ? t / w : (1 - t) / (1 - w); if (k === "cos") return t < w ? t / w : .5 * (1 + Math.cos(Math.PI * (t - w) / (1 - w))); if (k === "one") return t < .3 ? .04 + .96 * (.5 - .5 * Math.cos(Math.PI * t / .3)) : .5 * (1 + Math.cos(Math.PI * (t - .3) / .7)) * .999 + .001; return 1; };
const CHATM = { p: "Trích các cặp (khía cạnh, cảm xúc) dạng JSON: Pin trâu nhưng camera hơi mờ.", c: '[{"aspect": "pin", "sentiment": "positive"}, {"aspect": "camera", "sentiment": "negative"}]' };
function polyFit(xs, ys, d) {
  const n = d + 1, A = Array.from({ length: n }, () => Array(n + 1).fill(0));
  xs.forEach((x, k) => { const p = Array.from({ length: n }, (_, i) => x ** i); for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) A[i][j] += p[i] * p[j]; A[i][n] += p[i] * ys[k]; } });
  for (let i = 0; i < n; i++) A[i][i] += 1e-7;
  for (let c = 0; c < n; c++) { let m = c; for (let r = c + 1; r < n; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r; [A[c], A[m]] = [A[m], A[c]]; for (let r = 0; r < n; r++) if (r !== c) { const f = A[r][c] / A[c][c]; for (let j = c; j <= n; j++) A[r][j] -= f * A[c][j]; } }
  const w = A.map((r, i) => r[n] / r[i]); return x => w.reduce((s, wi, i) => s + wi * x ** i, 0);
}
const FITR = rng(7), FITF = x => Math.sin(2.6 * x) + .3 * x;
const FITTR = Array.from({ length: 14 }, (_, i) => { const x = -1 + 2 * i / 13 + (FITR() - .5) * .08; return [x, FITF(x) + gauss(FITR) * .18]; });
const FITVA = Array.from({ length: 40 }, () => { const x = -1 + 2 * FITR(); return [x, FITF(x) + gauss(FITR) * .18]; });
const WG = {
  pipeline(el) {
    let mix = shuffle(KARP.map((_, i) => i)), seq = [];
    const draw = () => { const full = seq.length === KARP.length, ok = seq.filter((v, i) => v === i).length;
      el.innerHTML = `<div class="wt">🧭 Bấm theo thứ tự bạn nghĩ là đúng (6 bước của Karpathy)</div>
      <div class="ordsrc">${mix.filter(i => !seq.includes(i)).map(i => `<button data-oi="${i}">${esc(KARP[i])}</button>`).join("") || `<p class="hint" style="margin:0">Đã chọn hết.</p>`}</div>
      <ol class="ordseq">${seq.map((v, n) => `<li class="${full ? (v === n ? "ok" : "no") : ""}">${esc(KARP[v])}${full && v !== n ? `<small>Vị trí đúng: ${v + 1}</small>` : ""}</li>`).join("")}</ol>
      ${full ? `<div class="verdict ${ok === KARP.length ? "good" : ""}">Đúng vị trí <b>${ok}/${KARP.length}</b>. Ý chính: <b>hiểu dữ liệu trước</b>, có <b>khung + baseline</b> trước khi làm mô hình mạnh, <b>overfit trước rồi mới regularize</b>.</div>` : ""}
      ${seq.length ? `<div style="margin-top:8px"><button class="btn sm ghost" data-or>↺ Làm lại</button></div>` : ""}`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-oi]"); if (b) { seq.push(+b.dataset.oi); draw(); } if (e.target.closest("[data-or]")) { seq = []; mix = shuffle(mix); draw(); } });
    draw();
  },
  leak(el) {
    const ans = {};
    const draw = () => { const n = Object.keys(ans).length, ok = LEAKQ.filter((q, i) => ans[i] === q[1]).length;
      el.innerHTML = `<div class="wt">🕵️ Có rò rỉ dữ liệu không?</div><div class="rqs">${LEAKQ.map((q, i) => `<div class="rq ${ans[i] == null ? "" : ans[i] === q[1] ? "ok" : "no"}"><b>${esc(q[0])}</b><div class="chips" style="margin:6px 0 0">${["Không rò", "Có rò"].map((t, v) => `<button data-lk="${i}" data-v="${v}" ${ans[i] != null ? "disabled" : ""} class="${ans[i] != null && v === q[1] ? "on" : ""}">${v ? "💧 " : "✅ "}${t}</button>`).join("")}</div>${ans[i] != null ? `<small>${ans[i] === q[1] ? "✅" : "❌"} ${esc(q[2])}</small>` : ""}</div>`).join("")}</div>
      ${n === LEAKQ.length ? `<p class="tip" style="margin-top:10px">Bạn đúng <b>${ok}/${LEAKQ.length}</b>.</p>` : ""}`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-lk]"); if (b) { ans[+b.dataset.lk] = +b.dataset.v; draw(); } });
    draw();
  },
  lrmini(el) {
    let lr = .1;
    el.innerHTML = `<div class="wt">⛰️ Gradient descent trên f(x) = x², bắt đầu từ x = 3, 12 bước</div>
    <div class="slider-row"><label>Learning rate</label><input type="range" min="0" max="1" step=".001" value="${Math.log10(lr / .005) / Math.log10(1.15 / .005)}" data-lr aria-label="Learning rate"><b data-lv></b></div><div data-lo></div>
    <div class="chips"><button data-lp=".02">Quá nhỏ</button><button data-lp=".3">Vừa</button><button data-lp=".85">Dao động</button><button data-lp="1.05">Quá lớn</button></div>`;
    const upd = () => { const xs = [3]; for (let i = 0; i < 12; i++) xs.push(xs[i] - lr * 2 * xs[i]); const W = 520, H = 200, X = x => W / 2 + x / 6.5 * (W / 2 - 10), Y = y => H - 14 - Math.min(y, 40) / 40 * (H - 30);
      const curve = Array.from({ length: 81 }, (_, i) => { const x = -6.5 + 13 * i / 80; return `${X(x).toFixed(1)},${Y(x * x).toFixed(1)}`; }).join(" ");
      const fin = Math.abs(xs[12]), st = fin > 3 ? ["bad", "Phân kỳ: mỗi bước nhảy xa hơn, loss tăng vọt (LR > 1 với hàm này)."] : lr < .06 ? ["", "Quá chậm: sau 12 bước vẫn còn xa đáy."] : lr > .6 ? ["", "Dao động qua lại hai bên đáy, vẫn hội tụ nhưng lãng phí bước."] : ["good", "Vừa phải: tiến nhanh về đáy x = 0."];
      $("[data-lv]", el).textContent = lr.toFixed(3);
      $("[data-lo]", el).innerHTML = `<svg class="lchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Các bước gradient descent"><polyline points="${curve}" class="curve"/>${xs.map((x, i) => i ? `<line x1="${X(xs[i - 1])}" y1="${Y(xs[i - 1] ** 2)}" x2="${X(Math.max(-6.4, Math.min(6.4, x)))}" y2="${Y(x * x)}" class="step"/>` : "").join("")}${xs.map((x, i) => Math.abs(x) <= 6.4 ? `<circle cx="${X(x)}" cy="${Y(x * x)}" r="${i ? 4 : 6}" class="pt ${i ? "" : "st"}"/>` : "").join("")}</svg>
      <div class="verdict ${st[0]}">x sau 12 bước = <b>${Math.abs(xs[12]) > 1e4 ? xs[12].toExponential(1) : xs[12].toFixed(4)}</b>. ${st[1]}</div>`; };
    const setLR = v => { lr = v; $("[data-lr]", el).value = Math.log10(lr / .005) / Math.log10(1.15 / .005); upd(); };
    el.addEventListener("input", e => { if (e.target.matches("[data-lr]")) { lr = .005 * (1.15 / .005) ** +e.target.value; upd(); } });
    el.addEventListener("click", e => { const b = e.target.closest("[data-lp]"); if (b) setLR(+b.dataset.lp); });
    upd();
  },
  loopbug(el) {
    let r = 0, pick = null, score = 0;
    const draw = () => { if (r >= BUGQ.length) { el.innerHTML = `<div class="wt">🐛 Tìm lỗi</div><div class="verdict good">Bạn bắt đúng <b>${score}/${BUGQ.length}</b> lỗi. <button class="btn sm ghost" data-br>↺ Làm lại</button></div>`; return; }
      const q = BUGQ[r];
      el.innerHTML = `<div class="wt">🐛 Tìm lỗi · ${r + 1}/${BUGQ.length}</div><pre class="code sm">${esc(q[0])}</pre>
      <div class="opts">${q[1].map((o, i) => `<button class="opt ${pick == null ? "" : i === q[2] ? "right" : i === pick ? "wrong" : ""}" data-bq="${i}" ${pick != null ? "disabled" : ""}><span class="k">${"ABCD"[i]}</span>${esc(o)}</button>`).join("")}</div>
      ${pick != null ? `<div style="margin-top:8px"><button class="btn sm acc" data-bn>Tiếp →</button></div>` : ""}`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-bq]"); if (b && pick == null) { pick = +b.dataset.bq; if (pick === BUGQ[r][2]) score++; draw(); } if (e.target.closest("[data-bn]")) { r++; pick = null; draw(); } if (e.target.closest("[data-br]")) { r = 0; pick = null; score = 0; draw(); } });
    draw();
  },
  imbalance(el) {
    el.innerHTML = `<div class="wt">⚖️ Mô hình “lười” luôn đoán lớp nhiều nhất</div><div class="slider-row"><label>Tỉ lệ lớp nhiều nhất</label><input type="range" min="50" max="99" value="90" data-im aria-label="Tỉ lệ lớp nhiều nhất"><b data-iv></b></div><div data-io></div>`;
    const upd = () => { const p = +$("[data-im]", el).value / 100, acc = p, f1maj = 2 * p / (1 + p), mac = f1maj / 2;
      $("[data-iv]", el).textContent = Math.round(p * 100) + "%";
      $("[data-io]", el).innerHTML = `<div class="bars">${[["Accuracy", acc], ["F1 lớp nhiều", f1maj], ["F1 lớp hiếm", 0], ["Macro-F1", mac]].map(b => `<div><span>${b[0]}</span><i style="width:${b[1] * 100}%" class="${b[0] === "Accuracy" ? "hi" : ""}"></i><b>${(b[1] * 100).toFixed(1)}%</b></div>`).join("")}</div>
      <div class="verdict ${p > .8 ? "bad" : ""}">Accuracy <b>${(acc * 100).toFixed(0)}%</b> nghe rất tốt, nhưng mô hình không bắt được mẫu nào của lớp hiếm. Macro-F1 chỉ <b>${(mac * 100).toFixed(1)}%</b> mới phản ánh đúng.</div>`; };
    el.addEventListener("input", e => { if (e.target.matches("[data-im]")) upd(); });
    upd();
  },
  fit(el) {
    el.innerHTML = `<div class="wt">🎯 Độ phức tạp mô hình: khớp đa thức bậc d vào 14 điểm có nhiễu</div><div class="slider-row"><label>Bậc đa thức d</label><input type="range" min="1" max="12" value="3" data-fd aria-label="Bậc đa thức"><b data-fv></b></div><div data-fo></div>`;
    const upd = () => { const d = +$("[data-fd]", el).value, f = polyFit(FITTR.map(p => p[0]), FITTR.map(p => p[1]), d);
      const mse = P => P.reduce((s, p) => s + (f(p[0]) - p[1]) ** 2, 0) / P.length, tr = mse(FITTR), va = mse(FITVA);
      const W = 520, H = 210, X = x => 14 + (x + 1.05) / 2.1 * (W - 28), Y = y => H / 2 - y / 2.4 * (H / 2 - 10);
      const cur = Array.from({ length: 161 }, (_, i) => { const x = -1.03 + 2.06 * i / 160, y = Math.max(-3, Math.min(3, f(x))); return `${X(x).toFixed(1)},${Y(y).toFixed(1)}`; }).join(" ");
      const truth = Array.from({ length: 81 }, (_, i) => { const x = -1.03 + 2.06 * i / 80; return `${X(x).toFixed(1)},${Y(FITF(x)).toFixed(1)}`; }).join(" ");
      const st = d <= 2 ? ["", "Underfit: đường quá đơn giản, sai nhiều ở cả train và validation."] : d <= 6 ? ["good", "Vừa: bắt được hình dạng chính, lỗi validation thấp."] : ["bad", "Overfit: uốn theo cả nhiễu của 14 điểm train; lỗi train rất thấp nhưng validation tăng."];
      $("[data-fv]", el).textContent = d;
      $("[data-fo]", el).innerHTML = `<svg class="lchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Đa thức khớp dữ liệu"><polyline points="${truth}" class="truth"/>${FITVA.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="3" class="vpt"/>`).join("")}${FITTR.map(p => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="4.5" class="tpt"/>`).join("")}<polyline points="${cur}" class="fitc"/></svg>
      <div class="legend"><span class="tpt">● train</span><span class="vpt">● validation</span><span class="fitc">━ mô hình</span><span class="truth">┄ hàm thật</span></div>
      <div class="stats sm"><div><b>${tr.toFixed(3)}</b><small>lỗi train (MSE)</small></div><div class="${va > .1 ? "warn" : ""}"><b>${va > 99 ? ">99" : va.toFixed(3)}</b><small>lỗi validation</small></div></div><div class="verdict ${st[0]}">${st[1]}</div>`; };
    el.addEventListener("input", e => { if (e.target.matches("[data-fd]")) upd(); });
    upd();
  },
  sched(el) {
    let k = "cos";
    const draw = () => { const W = 520, H = 170, X = t => 34 + t * (W - 44), Y = v => H - 22 - v * (H - 36);
      el.innerHTML = `<div class="wt">📈 Learning rate theo số bước</div><div class="chips">${Object.entries(SCHED).map(([kk, n]) => `<button class="${kk === k ? "on" : ""}" data-sc="${kk}">${n}</button>`).join("")}</div>
      <svg class="lchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Lịch learning rate"><line x1="34" y1="${H - 22}" x2="${W - 10}" y2="${H - 22}" class="ax"/><line x1="34" y1="10" x2="34" y2="${H - 22}" class="ax"/>
      ${Object.keys(SCHED).map(kk => `<polyline points="${Array.from({ length: 201 }, (_, i) => `${X(i / 200).toFixed(1)},${Y(lrAt(kk, i / 200)).toFixed(1)}`).join(" ")}" class="${kk === k ? "sel" : "faint"}"/>`).join("")}
      <text x="30" y="16" text-anchor="end">LR tối đa</text><text x="34" y="${H - 6}">0</text><text x="${W - 10}" y="${H - 6}" text-anchor="end">bước cuối</text></svg>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-sc]"); if (b) { k = b.dataset.sc; draw(); } });
    draw();
  },
  accum(el) {
    el.innerHTML = `<div class="wt">🧱 Batch nhỏ × tích luỹ = batch hiệu dụng</div>
    <div class="slider-row"><label>Batch mỗi bước (vừa GPU)</label><input type="range" min="1" max="64" value="8" data-ab aria-label="Batch mỗi bước"><b data-abv></b></div>
    <div class="slider-row"><label>gradient_accumulation_steps</label><input type="range" min="1" max="16" value="4" data-aa aria-label="Số bước tích luỹ"><b data-aav></b></div><div data-ao></div>`;
    const upd = () => { const b = +$("[data-ab]", el).value, a = +$("[data-aa]", el).value; $("[data-abv]", el).textContent = b; $("[data-aav]", el).textContent = a;
      $("[data-ao]", el).innerHTML = `<div class="accv">${Array.from({ length: a }, (_, i) => `<span style="--w:${Math.min(100, b / 64 * 100)}%">bước ${i + 1}: ${b} mẫu → backward</span>`).join("")}<span class="up">⬆ optimizer.step() một lần</span></div>
      <div class="stats sm"><div><b>${b * a}</b><small>batch hiệu dụng</small></div><div><b>∝ ${b}</b><small>bộ nhớ activation (theo batch mỗi bước)</small></div><div><b>×${a}</b><small>số lượt forward/backward cho mỗi lần cập nhật</small></div></div>
      <p class="hint" style="margin:6px 0 0">Gradient tích luỹ gần tương đương batch ${b * a} (chia loss cho ${a}). Khác biệt nhỏ: BatchNorm vẫn chỉ thấy ${b} mẫu mỗi lần.</p>`; };
    el.addEventListener("input", e => { if (e.target.closest("[data-ab],[data-aa]")) upd(); });
    upd();
  },
  debug(el) {
    const ans = {}, opts = DBGQ.map((q, i) => shuffle([i, ...shuffle(DBGQ.map((_, j) => j).filter(j => j !== i)).slice(0, 2)]));
    const draw = () => { const n = Object.keys(ans).length, ok = DBGQ.filter((q, i) => ans[i] === i).length;
      el.innerHTML = `<div class="wt">🩻 Chọn nguyên nhân hợp lý nhất</div><div class="rqs">${DBGQ.map((q, i) => `<div class="rq ${ans[i] == null ? "" : ans[i] === i ? "ok" : "no"}"><b>${esc(q[0])}</b><div class="chips" style="margin:6px 0 0">${opts[i].map(j => `<button data-dq="${i}" data-v="${j}" ${ans[i] != null ? "disabled" : ""} class="${ans[i] != null && j === i ? "on" : ""}">${esc(DBGQ[j][1])}</button>`).join("")}</div></div>`).join("")}</div>
      ${n === DBGQ.length ? `<p class="tip" style="margin-top:10px">Đúng <b>${ok}/${DBGQ.length}</b>.</p>` : ""}`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-dq]"); if (b) { ans[+b.dataset.dq] = +b.dataset.v; draw(); } });
    draw();
  },
  seeds(el) {
    let all = false;
    const m = a => a.reduce((s, x) => s + x, 0) / a.length, sd = a => Math.sqrt(a.reduce((s, x) => s + (x - m(a)) ** 2, 0) / (a.length - 1));
    const draw = () => { const X = v => 20 + (v - 83) / 3.5 * 460;
      el.innerHTML = `<div class="wt">🎲 Mô hình A và B, macro-F1 trên validation</div><div class="chips"><button class="${all ? "" : "on"}" data-sd="0">Chỉ 1 seed</button><button class="${all ? "on" : ""}" data-sd="1">5 seed</button></div>
      <svg class="lchart" viewBox="0 0 500 120" role="img" aria-label="Kết quả theo seed">${[83, 84, 85, 86].map(v => `<line x1="${X(v)}" x2="${X(v)}" y1="10" y2="100" class="grid"/><text x="${X(v)}" y="114" text-anchor="middle">${v}</text>`).join("")}
      ${["A", "B"].map((k, r) => (all ? SEEDS[k] : SEEDS[k].slice(0, 1)).map(v => `<circle cx="${X(v)}" cy="${35 + r * 40}" r="7" class="sd${k}"/>`).join("") + `<text x="6" y="${39 + r * 40}">${k}</text>`).join("")}</svg>
      <div class="verdict ${all ? "good" : "bad"}">${all ? `A: <b>${m(SEEDS.A).toFixed(2)} ± ${sd(SEEDS.A).toFixed(2)}</b>, B: <b>${m(SEEDS.B).toFixed(2)} ± ${sd(SEEDS.B).toFixed(2)}</b>. Hai mô hình gần như ngang nhau; chênh lệch nhỏ hơn nhiều so với độ dao động giữa các seed.` : `A: ${SEEDS.A[0]}, B: ${SEEDS.B[0]}. Nhìn 1 seed, B “hơn” A tới ${(SEEDS.B[0] - SEEDS.A[0]).toFixed(1)} điểm. Kết luận vội?`}</div>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-sd]"); if (b) { all = b.dataset.sd === "1"; draw(); } });
    draw();
  },
  freeze(el) {
    let s = "ít", g = "giống";
    const draw = () => { const r = FREEZE[s + "|" + g];
      el.innerHTML = `<div class="wt">🧊 Bạn có bao nhiêu dữ liệu, và nó giống ImageNet tới đâu?</div>
      <div class="chips"><span class="hint">Dữ liệu:</span>${["ít", "nhiều"].map(x => `<button class="${s === x ? "on" : ""}" data-fs="${x}">${x === "ít" ? "Ít (vài trăm – vài nghìn ảnh)" : "Nhiều (hàng chục nghìn+)"}</button>`).join("")}</div>
      <div class="chips"><span class="hint">So với ảnh tự nhiên:</span>${["giống", "khác"].map(x => `<button class="${g === x ? "on" : ""}" data-fg="${x}">${x === "giống" ? "Giống (ảnh vật thể, động vật…)" : "Khác (ảnh y khoa, ảnh hoá file nhị phân…)"}</button>`).join("")}</div>
      <div class="fbout"><b>${esc(r[0])}</b><br><small>${esc(r[1])}</small></div>`; };
    el.addEventListener("click", e => { const a = e.target.closest("[data-fs]"), b = e.target.closest("[data-fg]"); if (a) { s = a.dataset.fs; draw(); } if (b) { g = b.dataset.fg; draw(); } });
    draw();
  },
  tokenize(el) {
    let seg = false;
    const raw = "Nhân viên phục vụ rất nhiệt tình nhưng thời gian chờ món hơi lâu", sg = "Nhân_viên phục_vụ rất nhiệt_tình nhưng thời_gian chờ món hơi lâu";
    const draw = () => { const ws = (seg ? sg : raw).split(" ");
      el.innerHTML = `<div class="wt">✂️ Văn bản trước và sau khi tách từ</div><div class="chips"><button class="${seg ? "" : "on"}" data-tk="0">Văn bản thô</button><button class="${seg ? "on" : ""}" data-tk="1">Sau RDRSegmenter</button></div>
      <div class="toks">${ws.map(w => `<span class="${w.includes("_") ? "cmp" : ""}">${esc(w)}</span>`).join("")}</div>
      <div class="verdict ${seg ? "good" : ""}">${seg ? `${ws.length} đơn vị; các từ ghép như “nhân_viên”, “thời_gian” là một đơn vị, giống cách PhoBERT được pretrain.` : `${ws.length} âm tiết rời. PhoBERT được pretrain trên văn bản đã tách từ, nên đưa văn bản thô vào thì mô hình thấy đầu vào khác với lúc học.`}</div>
      <p class="hint" style="margin:6px 0 0">Minh hoạ ở mức từ. Sau bước này tokenizer BPE của PhoBERT còn có thể chia tiếp từ hiếm thành mảnh nhỏ hơn.</p>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-tk]"); if (b) { seg = b.dataset.tk === "1"; draw(); } });
    draw();
  },
  lora(el) {
    const v = { d: 4096, k: 4096, r: 16 };
    el.innerHTML = `<div class="wt">🧮 Một ma trận d × k: fine-tune toàn bộ vs LoRA hạng r</div>
    <div class="row3"><label>d<input type="number" data-lv="d" value="${v.d}" min="1"></label><label>k<input type="number" data-lv="k" value="${v.k}" min="1"></label><label>r<input type="number" data-lv="r" value="${v.r}" min="1" max="512"></label></div><div data-lo></div>
    <div class="chips"><button data-lq>Cả mô hình Qwen3-1.7B, all-linear, r = 16</button></div><div data-lq2></div>`;
    const upd = () => { const full = v.d * v.k, lo = v.r * (v.d + v.k);
      $("[data-lo]", el).innerHTML = `<div class="bars">${[["Toàn bộ W", full, 1], ["LoRA B·A", lo, lo / full]].map(b => `<div><span>${b[0]}</span><i style="width:${Math.max(.6, Math.min(100, b[2] * 100))}%"></i><b>${b[1].toLocaleString("vi-VN")}</b></div>`).join("")}</div>
      <div class="verdict good">LoRA chỉ train <b>${(lo / full * 100).toFixed(2)}%</b> số tham số của ma trận này.</div>`; };
    el.addEventListener("input", e => { const t = e.target.closest("[data-lv]"); if (t) { v[t.dataset.lv] = Math.max(1, +t.value || 1); upd(); } });
    el.addEventListener("click", e => { if (!e.target.closest("[data-lq]")) return; const h = 2048, kv = 1024, ff = 6144, per = [[h, h], [h, kv], [h, kv], [h, h], [h, ff], [h, ff], [ff, h]], s = per.reduce((a, m) => a + m[0] + m[1], 0) * 16 * 28;
      $("[data-lq2]", el).innerHTML = `<div class="fbout">Mỗi lớp có 7 ma trận tuyến tính (q, k, v, o, gate, up, down). 28 lớp × r = 16 → <b>${(s / 1e6).toFixed(1)} triệu</b> tham số LoRA, khoảng <b>${(s / 1.7e9 * 100).toFixed(1)}%</b> của 1,7 tỉ.</div>`; });
    upd();
  },
  chatmask(el) {
    let only = true;
    const draw = () => { el.innerHTML = `<div class="wt">🎭 Phần nào được tính loss?</div><div class="chips"><button class="${only ? "on" : ""}" data-cm="1">Chỉ completion (mặc định với prompt / completion)</button><button class="${only ? "" : "on"}" data-cm="0">Toàn bộ chuỗi</button></div>
      <div class="chatm"><div class="${only ? "nol" : "l"}"><small>user (prompt)</small>${esc(CHATM.p)}</div><div class="l"><small>assistant (completion)</small>${esc(CHATM.c)}</div></div>
      <p class="hint" style="margin:6px 0 0">Ô viền đậm là phần có loss. ${only ? "Mô hình chỉ bị “chấm” ở câu trả lời: tập trung học cách trả lời đúng định dạng." : "Mô hình bị chấm cả ở câu hỏi: tốn công học lặp lại câu hỏi, thường không cần cho SFT."}</p>`; };
    el.addEventListener("click", e => { const b = e.target.closest("[data-cm]"); if (b) { only = b.dataset.cm === "1"; draw(); } });
    draw();
  },
  checklist(el) {
    const st = get("check", {}), tot = CHECK.reduce((s, g) => s + g[1].length, 0);
    const draw = () => { const n = Object.values(st).filter(Boolean).length;
      el.innerHTML = `<div class="wt">✅ Checklist dự án · ${n}/${tot}</div><div class="bar" style="height:8px;margin-bottom:10px"><i style="width:${n / tot * 100}%"></i></div>${CHECK.map((g, gi) => `<div class="ckg"><b>${g[0]}</b>${g[1].map((t, i) => { const k = gi + "-" + i; return `<label class="chk"><input type="checkbox" data-ck="${k}" ${st[k] ? "checked" : ""}> ${esc(t)}</label>`; }).join("")}</div>`).join("")}
      ${n === tot ? `<div class="verdict good">🎉 Đủ cả ${tot} mục. Dự án của bạn đã sẵn sàng để báo cáo!</div>` : ""}`; };
    el.addEventListener("change", e => { const c = e.target.closest("[data-ck]"); if (c) { st[c.dataset.ck] = c.checked; put("check", st); draw(); if (Object.values(st).filter(Boolean).length === tot) confetti(); } });
    draw();
  }
};

/* ================= widget hiểu sâu (Bài 17–20) ================= */
const sig = z => 1 / (1 + Math.exp(-z));
const nf = (v, d = 3) => !isFinite(v) ? "∞" : (Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-3 && v !== 0)) ? v.toExponential(2) : v.toFixed(d);
function erf(x) { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + .3275911 * x); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - .284496736) * t + .254829592) * t * Math.exp(-x * x)); }
const Phi = x => .5 * (1 + erf(x / Math.SQRT2));
/* mô phỏng dòng chảy gradient qua L lớp ngẫu nhiên (rộng 32, batch 16) */
function gfSim(L, act, init, res) {
  const n = 32, B = 16, r = rng(7), N = () => gauss(r);
  const sd = { small: .05, xavier: Math.sqrt(1 / n), he: Math.sqrt(2 / n), big: .5 }[init];
  const F = { sigmoid: sig, tanh: Math.tanh, relu: z => z > 0 ? z : 0 }[act];
  const D = { sigmoid: (z, a) => a * (1 - a), tanh: (z, a) => 1 - a * a, relu: z => z > 0 ? 1 : 0 }[act];
  const Ws = [], hs = [], zs = [], as = [];
  for (let l = 0; l < L; l++) Ws.push(Float64Array.from({ length: n * n }, () => N() * sd));
  let h = Float64Array.from({ length: B * n }, N); hs.push(h);
  for (let l = 0; l < L; l++) {
    const W = Ws[l], z = new Float64Array(B * n), a = new Float64Array(B * n), hn = new Float64Array(B * n);
    for (let i = 0; i < B; i++) for (let j = 0; j < n; j++) { let s = 0; for (let k = 0; k < n; k++) s += h[i * n + k] * W[k * n + j]; const v = F(s); z[i * n + j] = s; a[i * n + j] = v; hn[i * n + j] = v + (res ? h[i * n + j] : 0); }
    zs.push(z); as.push(a); h = hn; hs.push(h);
  }
  let g = Float64Array.from({ length: B * n }, N); const norms = Array(L);
  for (let l = L - 1; l >= 0; l--) {
    const z = zs[l], a = as[l], W = Ws[l], hp = hs[l], dz = new Float64Array(B * n);
    for (let t = 0; t < B * n; t++) dz[t] = g[t] * D(z[t], a[t]);
    let s2 = 0; for (let k = 0; k < n; k++) for (let j = 0; j < n; j++) { let s = 0; for (let i = 0; i < B; i++) s += hp[i * n + k] * dz[i * n + j]; s2 += s * s; }
    norms[l] = Math.sqrt(s2);
    const gn = new Float64Array(B * n);
    for (let i = 0; i < B; i++) for (let k = 0; k < n; k++) { let s = 0; for (let j = 0; j < n; j++) s += dz[i * n + j] * W[k * n + j]; gn[i * n + k] = s + (res ? g[i * n + k] : 0); }
    g = gn;
  }
  return norms;
}
const CVIMG = [[0, 0, 1, 3, 3, 3], [0, 0, 1, 3, 3, 3], [0, 1, 1, 3, 3, 2], [0, 0, 1, 3, 3, 3], [0, 0, 1, 2, 3, 3], [0, 0, 1, 3, 3, 3]];
const CVK = { edge: ["Cạnh dọc", [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]]], hedge: ["Cạnh ngang", [[-1, -1, -1], [0, 0, 0], [1, 1, 1]]], sharp: ["Làm nét", [[0, -1, 0], [-1, 5, -1], [0, -1, 0]]], id: ["Giữ nguyên", [[0, 0, 0], [0, 1, 0], [0, 0, 0]]] };
const SCT = { conv: "Conv2d", bn: "BatchNorm2d", relu: "ReLU", pool: "MaxPool2d", gap: "AdaptiveAvgPool2d(1)", flat: "Flatten", fc: "Linear" };
const SCP = {
  b5: ["Bài 5: Fashion-MNIST 1×28×28", { c: 1, h: 28, w: 28 }, [{ t: "conv", o: 32, k: 3, s: 1, p: 1 }, { t: "relu" }, { t: "pool", k: 2, s: 2 }, { t: "conv", o: 64, k: 3, s: 1, p: 1 }, { t: "relu" }, { t: "pool", k: 2, s: 2 }, { t: "flat" }, { t: "fc", i: 3136, o: 128 }, { t: "relu" }, { t: "fc", i: 128, o: 10 }]],
  b5big: ["Cùng mô hình, đổi sang ảnh 3×64×64", { c: 3, h: 64, w: 64 }, [{ t: "conv", o: 32, k: 3, s: 1, p: 1 }, { t: "relu" }, { t: "pool", k: 2, s: 2 }, { t: "conv", o: 64, k: 3, s: 1, p: 1 }, { t: "relu" }, { t: "pool", k: 2, s: 2 }, { t: "flat" }, { t: "fc", i: 3136, o: 128 }, { t: "relu" }, { t: "fc", i: 128, o: 10 }]],
  gap: ["Sửa bằng AdaptiveAvgPool2d", { c: 3, h: 64, w: 64 }, [{ t: "conv", o: 32, k: 3, s: 1, p: 1 }, { t: "bn" }, { t: "relu" }, { t: "conv", o: 64, k: 3, s: 2, p: 1 }, { t: "bn" }, { t: "relu" }, { t: "conv", o: 128, k: 3, s: 2, p: 1 }, { t: "bn" }, { t: "relu" }, { t: "gap" }, { t: "flat" }, { t: "fc", i: 128, o: 10 }]]
};
function scRun(inp, Ls) {
  let s = [inp.c, inp.h, inp.w], err = null; const out = [];
  Ls.forEach(l => {
    if (err) { out.push({ shape: "—", p: 0 }); return; }
    let p = 0, e = null;
    if (["conv", "bn", "pool", "gap"].includes(l.t) && s.length !== 3) e = `${SCT[l.t]} cần tensor 4 chiều [B, C, H, W], nhưng đầu vào đã bị làm phẳng.`;
    else if (l.t === "conv") { const H = Math.floor((s[1] + 2 * l.p - l.k) / l.s) + 1, W = Math.floor((s[2] + 2 * l.p - l.k) / l.s) + 1; if (H < 1 || W < 1 || l.k < 1 || l.s < 1) e = "Kernel lớn hơn ảnh (sau padding): không còn ô nào để trượt."; else { p = s[0] * l.o * l.k * l.k + l.o; s = [l.o, H, W]; } }
    else if (l.t === "pool") { const H = Math.floor((s[1] - l.k) / l.s) + 1, W = Math.floor((s[2] - l.k) / l.s) + 1; if (H < 1 || W < 1) e = "Ảnh đã quá nhỏ để pooling."; else s = [s[0], H, W]; }
    else if (l.t === "bn") p = 2 * s[0];
    else if (l.t === "gap") s = [s[0], 1, 1];
    else if (l.t === "flat") s = [s.reduce((a, b) => a * b, 1)];
    else if (l.t === "fc") { if (s.length !== 1) e = "Linear ở đây cần đầu vào đã làm phẳng [B, N]: thêm Flatten trước."; else if (s[0] !== l.i) e = `mat1 and mat2 shapes cannot be multiplied: lớp trước ra ${s[0]} đặc trưng, nhưng Linear khai báo in_features = ${l.i}.`; else { p = l.i * l.o + l.o; s = [l.o]; } }
    if (e) { err = e; out.push({ err: e, fix: l.t === "fc" && s.length === 1 ? s[0] : null }); } else out.push({ shape: "[B, " + s.join(", ") + "]", p });
  });
  return { out, err, total: out.reduce((a, o) => a + (o.p || 0), 0) };
}
const AMT = ["Con", "mèo", "đuổi", "con", "chuột", "vì", "nó", "đói"];
const AMQ = [[1, 0, 0, 0], [0, 0, 0, 1], [1, 0, 0, 0], [1, 0, 0, 0], [0, 1, 0, 1], [0, 1, 0, 0], [1, 0, 1, 0], [0, 0, 1, 0]];
const AMK = [[0, 0, 0, 1], [1, 0, .3, 0], [0, 1, 0, 0], [0, 0, 0, 1], [.8, 0, .1, 0], [0, .3, 0, 0], [0, 0, 1, 0], [0, .9, 0, 0]];
function lnFact(n) { const a = [0]; for (let i = 1; i <= n; i++) a.push(a[i - 1] + Math.log(i)); return a; }
function mcnemarP(b, c) { const m = b + c; if (!m) return 1; const f = lnFact(m), k = Math.min(b, c); let s = 0; for (let i = 0; i <= k; i++) s += Math.exp(f[m] - f[i] - f[m - i] - m * Math.LN2); return Math.min(1, 2 * s); }
const wilson = (p, n, z = 1.96) => { const d = 1 + z * z / n, c = (p + z * z / (2 * n)) / d, h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d; return [c - h, c + h]; };
Object.assign(WG, {
  gradgraph(el) {
    const S = { w: 1.2, b: -.5, x: 1.5, y: 1, h: [] };
    el.innerHTML = `<div class="wt">🔗 Đồ thị tính toán của một nơ-ron: z = w·x + b → a = σ(z) → L = (a − y)²</div>
    ${["w", "b", "x"].map(k => `<div class="slider-row"><label>${k}</label><input type="range" min="${k === "x" ? -3 : -6}" max="${k === "x" ? 3 : 6}" step="0.1" data-gg="${k}" aria-label="${k}"><b data-ggv="${k}"></b></div>`).join("")}
    <div class="chips"><span class="hint">Nhãn đúng:</span><button data-ggy="0">y = 0</button><button data-ggy="1">y = 1</button></div>
    <div data-ggo></div>
    <div class="tmacts"><button class="btn sm acc" data-ggstep>Một bước gradient descent (lr = 1)</button><button class="btn sm ghost" data-ggnum>Kiểm tra bằng sai phân</button><button class="btn sm ghost" data-ggreset>Đặt lại</button></div><div data-ggn></div><div data-ggh></div>`;
    const calc = (w = S.w, b = S.b) => { const z = w * S.x + b, a = sig(z), L = (a - S.y) ** 2, dLa = 2 * (a - S.y), daz = a * (1 - a), dz = dLa * daz; return { z, a, L, dLa, daz, dz, dw: dz * S.x, db: dz, dx: dz * w }; };
    const upd = () => {
      ["w", "b", "x"].forEach(k => { $(`[data-gg="${k}"]`, el).value = S[k]; $(`[data-ggv="${k}"]`, el).textContent = S[k].toFixed(2); });
      $$("[data-ggy]", el).forEach(bt => bt.classList.toggle("on", +bt.dataset.ggy === S.y));
      const c = calc();
      $("[data-ggo]", el).innerHTML = `<div class="xkwrap"><table class="tbl sm ggt"><tr><th>Nút</th><th>Forward</th><th>∂L/∂nút</th><th>Cách tính (đi ngược từ L)</th></tr>
      <tr><td>L</td><td>${nf(c.L)}</td><td>1</td><td>điểm xuất phát</td></tr>
      <tr><td>a = σ(z)</td><td>${nf(c.a)}</td><td>${nf(c.dLa)}</td><td>2(a − y)</td></tr>
      <tr><td>z = w·x + b</td><td>${nf(c.z)}</td><td>${nf(c.dz)}</td><td>∂L/∂a × a(1 − a) = ${nf(c.dLa)} × ${nf(c.daz)}</td></tr>
      <tr class="hl"><td>w</td><td>${nf(S.w, 2)}</td><td><b>${nf(c.dw)}</b></td><td>∂L/∂z × x = ${nf(c.dz)} × ${nf(S.x, 2)}</td></tr>
      <tr class="hl"><td>b</td><td>${nf(S.b, 2)}</td><td><b>${nf(c.db)}</b></td><td>∂L/∂z × 1</td></tr>
      <tr><td>x</td><td>${nf(S.x, 2)}</td><td>${nf(c.dx)}</td><td>∂L/∂z × w (chuyển tiếp cho lớp phía trước)</td></tr></table></div>
      <div class="verdict ${c.daz < .02 ? "bad" : c.L < .01 ? "good" : ""}">${c.daz < .02 ? `σ đang <b>bão hoà</b> (z = ${nf(c.z, 2)}): đạo hàm cục bộ a(1 − a) chỉ còn ${nf(c.daz)}, nên gradient gần như bị chặn lại dù loss còn ${nf(c.L)}. Đây là gradient tiêu biến thu nhỏ.` : c.L < .01 ? "Loss đã rất nhỏ nên gradient cũng nhỏ: mô hình gần như không cần sửa nữa." : "∂L/∂w âm thì tăng w làm loss giảm, dương thì ngược lại. Một bước gradient descent: w ← w − lr · ∂L/∂w (b cũng vậy)."}</div>`;
      $("[data-ggh]", el).innerHTML = S.h.length > 1 ? lineChart([{ n: "Loss sau mỗi bước", v: S.h, c: "s1" }], { h: 150, min: 0, x0: 0, xn: S.h.length - 1, xl: "bước", label: "Loss qua các bước gradient descent" }) : "";
    };
    el.addEventListener("input", e => { const k = e.target.dataset.gg; if (k) { S[k] = +e.target.value; S.h = []; $("[data-ggn]", el).innerHTML = ""; upd(); } });
    el.addEventListener("click", e => {
      const yb = e.target.closest("[data-ggy]"); if (yb) { S.y = +yb.dataset.ggy; S.h = []; upd(); }
      if (e.target.closest("[data-ggstep]")) { const c = calc(); if (!S.h.length) S.h.push(c.L); S.w = Math.max(-6, Math.min(6, S.w - c.dw)); S.b = Math.max(-6, Math.min(6, S.b - c.db)); S.h.push(calc().L); upd(); }
      if (e.target.closest("[data-ggnum]")) { const eps = 1e-5, num = (calc(S.w + eps).L - calc(S.w - eps).L) / (2 * eps); $("[data-ggn]", el).innerHTML = `<div class="fbout">Sai phân (L(w + ε) − L(w − ε)) / 2ε với ε = 10⁻⁵: <b>${num.toFixed(6)}</b> · backprop: <b>${calc().dw.toFixed(6)}</b>. Hai cách cho cùng một số.</div>`; }
      if (e.target.closest("[data-ggreset]")) { Object.assign(S, { w: 1.2, b: -.5, x: 1.5, y: 1, h: [] }); $("[data-ggn]", el).innerHTML = ""; upd(); }
    });
    upd();
  },
  gradflow(el) {
    const S = { act: "sigmoid", init: "xavier", L: 20, res: false };
    el.innerHTML = `<div class="wt">🌊 Độ lớn gradient của trọng số từng lớp (mạng ngẫu nhiên rộng 32, batch 16)</div>
    <div class="chips"><span class="hint">Kích hoạt:</span>${["sigmoid", "tanh", "relu"].map(a => `<button data-gfa="${a}">${a === "relu" ? "ReLU" : a}</button>`).join("")}</div>
    <div class="chips"><span class="hint">Khởi tạo:</span>${[["small", "Quá nhỏ (σ = 0,05)"], ["xavier", "Xavier"], ["he", "He"], ["big", "Quá lớn (σ = 0,5)"]].map(a => `<button data-gfi="${a[0]}">${a[1]}</button>`).join("")}</div>
    <div class="slider-row"><label>Số lớp</label><input type="range" min="2" max="40" value="20" data-gfl aria-label="Số lớp"><b data-gflv></b></div>
    <label class="chk"><input type="checkbox" data-gfr> Thêm kết nối tắt (residual): h ← h + f(h)</label><div data-gfo></div>`;
    const upd = () => {
      $$("[data-gfa]", el).forEach(b => b.classList.toggle("on", b.dataset.gfa === S.act)); $$("[data-gfi]", el).forEach(b => b.classList.toggle("on", b.dataset.gfi === S.init));
      $("[data-gflv]", el).textContent = S.L;
      const nm = gfSim(S.L, S.act, S.init, S.res), lg = nm.map(v => v > 0 && isFinite(v) ? Math.log10(v) : v === 0 ? -99 : 99);
      const W = 520, H = 200, pl = 40, pr = 8, pt = 10, pb = 24, lo = -14, hi = 10, Y = v => pt + (1 - (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo)) * (H - pt - pb), bw = (W - pl - pr) / S.L;
      const bars = lg.map((v, i) => `<rect x="${(pl + i * bw + bw * .12).toFixed(1)}" y="${Math.min(Y(v), Y(lo)).toFixed(1)}" width="${(bw * .76).toFixed(1)}" height="${Math.abs(Y(lo) - Y(v)).toFixed(1)}" class="${v < -6 || v > 6 ? "bad" : "ok"}"><title>Lớp ${i + 1}: 10^${v.toFixed(1)}</title></rect>`).join("");
      const tk = [-12, -6, 0, 6].map(v => `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" class="${Math.abs(v) === 6 ? "lim" : "grid"}"/><text x="${pl - 4}" y="${Y(v) + 4}" text-anchor="end">10^${v}</text>`).join("");
      const mn = Math.min(...lg), mx = Math.max(...lg), r = lg[0] - lg[S.L - 1];
      const v = mx > 6 ? ["bad", `<b>Bùng nổ</b>: gradient lớn tới khoảng 10^${Math.min(99, mx).toFixed(0)}; một bước cập nhật có thể phá hỏng trọng số (loss vọt lên, NaN).${S.res ? " Residual giữ được đường cho gradient, nhưng không có normalization thì tín hiệu cộng dồn qua các lớp và phình to; mạng thật đặt BatchNorm/LayerNorm trong mỗi khối." : ""}`]
        : mn < -6 ? ["bad", `<b>Tiêu biến</b>: có lớp chỉ nhận gradient cỡ 10^${Math.max(-99, mn).toFixed(0)}, gần như không học được gì.`]
        : r < -3 ? ["", `Lớp đầu nhận gradient nhỏ hơn lớp cuối khoảng 10^${(-r).toFixed(0)} lần: các lớp đầu học rất chậm.`]
        : ["good", "Gradient các lớp cùng cỡ: tín hiệu học tới được mọi lớp."];
      $("[data-gfo]", el).innerHTML = `<svg class="lchart gfc" viewBox="0 0 ${W} ${H}" role="img" aria-label="Độ lớn gradient theo lớp">${tk}<line x1="${pl}" y1="${H - pb}" x2="${W - pr}" y2="${H - pb}" class="ax"/>${bars}<text x="${pl}" y="${H - 6}">lớp 1 (gần đầu vào)</text><text x="${W - pr}" y="${H - 6}" text-anchor="end">lớp ${S.L} (gần loss)</text></svg>
      <div class="stats sm gfs"><div><b>10^${lg[0].toFixed(1)}</b><small>gradient lớp 1</small></div><div><b>10^${lg[S.L - 1].toFixed(1)}</b><small>gradient lớp cuối</small></div><div><b>10^${r.toFixed(1)}</b><small>lớp 1 / lớp cuối</small></div></div>
      <div class="verdict ${v[0]}">${v[1]}</div><p class="hint" style="margin:6px 0 0">Mô phỏng một mạng ngẫu nhiên chưa train, đường đỏ là 10^±6. Mạng thật còn có normalization nên ít nhạy với khởi tạo hơn.</p>`;
    };
    el.addEventListener("click", e => { const a = e.target.closest("[data-gfa]"), i = e.target.closest("[data-gfi]"); if (a) { S.act = a.dataset.gfa; upd(); } if (i) { S.init = i.dataset.gfi; upd(); } });
    el.addEventListener("input", e => { if (e.target.matches("[data-gfl]")) { S.L = +e.target.value; upd(); } });
    el.addEventListener("change", e => { if (e.target.matches("[data-gfr]")) { S.res = e.target.checked; upd(); } });
    upd();
  },
  convstep(el) {
    const S = { k: "edge", s: 1, p: 0, i: 0, j: 0 };
    el.innerHTML = `<div class="wt">🔍 Tích chập 3×3 trên ảnh 6×6</div>
    <div class="chips"><span class="hint">Bộ lọc:</span>${Object.entries(CVK).map(([k, v]) => `<button data-cvk="${k}">${v[0]}</button>`).join("")}</div>
    <div class="chips"><span class="hint">Stride:</span>${[1, 2].map(s => `<button data-cvs="${s}">${s}</button>`).join("")}<span class="hint">Padding:</span>${[0, 1].map(p => `<button data-cvp="${p}">${p}</button>`).join("")}</div><div data-cvo></div>`;
    const draw = () => {
      $$("[data-cvk]", el).forEach(b => b.classList.toggle("on", b.dataset.cvk === S.k)); $$("[data-cvs]", el).forEach(b => b.classList.toggle("on", +b.dataset.cvs === S.s)); $$("[data-cvp]", el).forEach(b => b.classList.toggle("on", +b.dataset.cvp === S.p));
      const K = CVK[S.k][1], P = 6 + 2 * S.p, O = Math.floor((P - 3) / S.s) + 1, px = (r, c) => { r -= S.p; c -= S.p; return r < 0 || c < 0 || r > 5 || c > 5 ? 0 : CVIMG[r][c]; };
      if (S.i >= O) S.i = O - 1; if (S.j >= O) S.j = O - 1;
      const val = (i, j) => { let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) s += px(i * S.s + a, j * S.s + b) * K[a][b]; return s; };
      const outs = Array.from({ length: O }, (_, i) => Array.from({ length: O }, (_, j) => val(i, j))), mx = Math.max(1, ...outs.flat().map(Math.abs));
      const r0 = S.i * S.s, c0 = S.j * S.s, inWin = (r, c) => r >= r0 && r < r0 + 3 && c >= c0 && c < c0 + 3;
      const terms = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) terms.push(`${px(r0 + a, c0 + b)}×${K[a][b] < 0 ? "(" + K[a][b] + ")" : K[a][b]}`);
      const heat = v => v === 0 ? "" : `style="background:${v > 0 ? "rgba(37,99,235," : "rgba(225,29,72,"}${(.15 + .6 * Math.abs(v) / mx).toFixed(2)})"`;
      $("[data-cvo]", el).innerHTML = `<div class="cvrow">
      <div><div class="cvl">Đầu vào ${P}×${P}${S.p ? " (viền 0 là padding)" : ""}</div><div class="cvg" style="grid-template-columns:repeat(${P},1fr)">${Array.from({ length: P * P }, (_, t) => { const r = Math.floor(t / P), c = t % P, pad = r < S.p || c < S.p || r >= P - S.p || c >= P - S.p; return `<span class="${pad ? "pad" : ""} ${inWin(r, c) ? "win" : ""}">${px(r, c)}</span>`; }).join("")}</div></div>
      <div><div class="cvl">Bộ lọc 3×3</div><div class="cvg k" style="grid-template-columns:repeat(3,1fr)">${K.flat().map(v => `<span>${v}</span>`).join("")}</div></div>
      <div><div class="cvl">Đầu ra ${O}×${O} (bấm vào ô)</div><div class="cvg o" style="grid-template-columns:repeat(${O},1fr)">${outs.flat().map((v, t) => `<button data-cvc="${t}" class="${Math.floor(t / O) === S.i && t % O === S.j ? "sel" : ""}" ${heat(v)}>${v}</button>`).join("")}</div></div></div>
      <div class="fbout cvf">Ô (${S.i}, ${S.j}): ${terms.join(" + ")} = <b>${val(S.i, S.j)}</b></div>
      <div class="tmacts"><button class="btn sm ghost" data-cvmv="-1">◀ Ô trước</button><button class="btn sm acc" data-cvmv="1">Ô tiếp ▶</button></div>
      <p class="hint">Kích thước đầu ra = ⌊(6 + 2·${S.p} − 3) / ${S.s}⌋ + 1 = <b>${O}</b>. ${S.k === "edge" ? "Bộ lọc cạnh dọc cho số lớn ở chỗ bên phải sáng hơn bên trái (cột 2→3 của ảnh), gần 0 ở vùng phẳng." : S.k === "hedge" ? "Ảnh gần như không có cạnh ngang nên đầu ra phần lớn gần 0: bộ lọc chỉ “thấy” đúng kiểu hoa văn nó được thiết kế (hay học) để tìm." : S.k === "sharp" ? "Bộ lọc làm nét khuếch đại chênh lệch giữa một ô và hàng xóm." : "Bộ lọc giữ nguyên chỉ chép lại ô ở giữa cửa sổ."} Trong mạng thật, giá trị của bộ lọc là tham số <b>học</b> được. (PyTorch thực chất tính tương quan chéo, không lật bộ lọc; với tham số học được thì không khác gì.)</p>`;
    };
    el.addEventListener("click", e => {
      const k = e.target.closest("[data-cvk]"), s = e.target.closest("[data-cvs]"), p = e.target.closest("[data-cvp]"), c = e.target.closest("[data-cvc]"), m = e.target.closest("[data-cvmv]");
      if (k) S.k = k.dataset.cvk; if (s) S.s = +s.dataset.cvs; if (p) S.p = +p.dataset.cvp;
      const O = Math.floor((6 + 2 * S.p - 3) / S.s) + 1;
      if (c) { const t = +c.dataset.cvc; S.i = Math.floor(t / O); S.j = t % O; }
      if (m) { let t = (S.i * O + S.j + +m.dataset.cvmv + O * O) % (O * O); S.i = Math.floor(t / O); S.j = t % O; }
      if (k || s || p || c || m) draw();
    });
    draw();
  },
  shapecalc(el) {
    let inp = { ...SCP.b5[1] }, Ls = SCP.b5[2].map(l => ({ ...l }));
    const fields = { conv: [["o", "out"], ["k", "k"], ["s", "s"], ["p", "p"]], pool: [["k", "k"], ["s", "s"]], fc: [["i", "in"], ["o", "out"]] };
    const build = () => {
      el.innerHTML = `<div class="wt">🧱 Lắp CNN và theo dõi shape từng lớp</div>
      <div class="chips">${Object.entries(SCP).map(([k, v]) => `<button data-scpre="${k}">${v[0]}</button>`).join("")}</div>
      <div class="scin">Đầu vào [B, ${["c", "h", "w"].map(f => `<input type="number" min="1" max="1024" value="${inp[f]}" data-scin="${f}" aria-label="${f}">`).join(", ")}]</div>
      <div class="scl">${Ls.map((l, i) => `<div class="scr" data-scr="${i}"><span class="sct">${SCT[l.t]}</span>${(fields[l.t] || []).map(f => `<label>${f[1]}<input type="number" min="${f[0] === "p" ? 0 : 1}" value="${l[f[0]]}" data-sl="${i}" data-sf="${f[0]}"></label>`).join("")}<span class="scs" data-scs="${i}"></span><button class="scx" data-scx="${i}" aria-label="Xoá lớp">✕</button></div>`).join("")}</div>
      <div class="chips"><span class="hint">Thêm:</span>${Object.keys(SCT).map(t => `<button data-sca="${t}">+ ${SCT[t].replace("AdaptiveAvgPool2d(1)", "GAP")}</button>`).join("")}</div><div data-sco></div>`;
      calc();
    };
    const calc = () => {
      const R = scRun(inp, Ls);
      R.out.forEach((o, i) => { const s = $(`[data-scs="${i}"]`, el); if (!s) return; s.className = "scs " + (o.err ? "err" : o.shape === "—" ? "dim" : ""); s.innerHTML = o.err ? `⚠️ ${esc(o.err)}${o.fix ? ` <button class="btn sm" data-scfix="${i}" data-v="${o.fix}">Sửa: in = ${o.fix}</button>` : ""}` : `→ ${o.shape}${o.p ? ` <small>${o.p.toLocaleString("vi-VN")} tham số</small>` : ""}`; });
      $("[data-sco]", el).innerHTML = R.err ? `<div class="verdict bad">Mô hình này sẽ báo lỗi khi chạy forward. Sửa lớp được đánh dấu ⚠️.</div>` : `<div class="verdict good">Chạy được. Tổng <b>${R.total.toLocaleString("vi-VN")}</b> tham số (≈ ${(R.total * 4 / 2 ** 20).toFixed(1)} MB ở fp32).</div>`;
    };
    el.addEventListener("input", e => {
      const t = e.target, v = Math.max(+t.min || 0, Math.round(+t.value || 0));
      if (t.dataset.scin) { inp[t.dataset.scin] = Math.max(1, v); calc(); }
      if (t.dataset.sl != null) { Ls[+t.dataset.sl][t.dataset.sf] = v; calc(); }
    });
    el.addEventListener("click", e => {
      const p = e.target.closest("[data-scpre]"), a = e.target.closest("[data-sca]"), x = e.target.closest("[data-scx]"), f = e.target.closest("[data-scfix]");
      if (p) { inp = { ...SCP[p.dataset.scpre][1] }; Ls = SCP[p.dataset.scpre][2].map(l => ({ ...l })); build(); }
      if (a) { const t = a.dataset.sca; Ls.push(t === "conv" ? { t, o: 64, k: 3, s: 1, p: 1 } : t === "pool" ? { t, k: 2, s: 2 } : t === "fc" ? { t, i: 128, o: 10 } : { t }); build(); }
      if (x) { Ls.splice(+x.dataset.scx, 1); build(); }
      if (f) { Ls[+f.dataset.scfix].i = +f.dataset.v; build(); }
    });
    build();
  },
  attnmap(el) {
    const S = { sharp: 3, causal: false, q: 6 };
    el.innerHTML = `<div class="wt">👀 Bản đồ attention: mỗi hàng là một token đang “hỏi”, mỗi cột là token được nhìn</div>
    <div class="slider-row"><label>Độ sắc (độ lớn Q·K)</label><input type="range" min="0.3" max="10" step="0.1" value="3" data-amsh aria-label="Độ sắc"><b data-amv></b></div>
    <label class="chk"><input type="checkbox" data-amc> Causal mask (mô hình sinh văn bản: chỉ nhìn token phía trước)</label><div data-amo></div>`;
    const upd = () => {
      $("[data-amv]", el).textContent = S.sharp.toFixed(1);
      const n = AMT.length, Wt = AMQ.map((q, i) => { const sc = AMK.map((k, j) => S.causal && j > i ? -Infinity : S.sharp * q.reduce((s, x, d) => s + x * k[d], 0)); const m = Math.max(...sc), e = sc.map(v => Math.exp(v - m)), z = e.reduce((a, b) => a + b, 0); return e.map(v => v / z); });
      const row = Wt[S.q], top = row.map((w, j) => [w, j]).sort((a, b) => b[0] - a[0]).slice(0, 3);
      $("[data-amo]", el).innerHTML = `<div class="xkwrap"><table class="amt"><tr><th></th>${AMT.map(t => `<th>${esc(t)}</th>`).join("")}</tr>${Wt.map((r, i) => `<tr class="${i === S.q ? "sel" : ""}"><th><button data-amq="${i}">${esc(AMT[i])}</button></th>${r.map((w, j) => `<td style="background:rgba(37,99,235,${(w * .9).toFixed(2)});color:${w > .5 ? "#fff" : "inherit"}" class="${S.causal && j > i ? "mask" : ""}">${S.causal && j > i ? "" : w.toFixed(2)}</td>`).join("")}</tr>`).join("")}</table></div>
      <div class="fbout">“<b>${esc(AMT[S.q])}</b>” chú ý nhiều nhất tới: ${top.filter(t => t[0] >= .005).map(t => `${esc(AMT[t[1]])} <b>${(t[0] * 100).toFixed(0)}%</b>`).join(", ")}. Mỗi hàng cộng lại bằng 100%.</div>
      <div class="verdict ${S.sharp > 7 ? "bad" : S.sharp < .8 ? "" : "good"}">${S.sharp > 7 ? "Rất sắc: gần như dồn hết vào một token (gần one-hot). Đó là điều xảy ra nếu không chia cho √dₖ: softmax bão hoà, gradient rất nhỏ." : S.sharp < .8 ? "Rất phẳng: token chú ý gần như đều tới mọi token, không lấy được thông tin cụ thể nào." : `Vừa phải: phân bố có trọng tâm nhưng vẫn mềm. ${S.q === 6 ? "“nó” chú ý mạnh tới “mèo”: đó là cách mô hình giải quyết đại từ chỉ ai." : ""}`}</div>
      <p class="hint" style="margin:6px 0 0">Bấm tên token ở cột trái để chọn hàng. Q, K ở đây được đặt tay cho dễ thấy; mô hình thật học chúng từ dữ liệu, và mỗi đầu attention học một kiểu quan hệ riêng.</p>`;
    };
    el.addEventListener("input", e => { if (e.target.matches("[data-amsh]")) { S.sharp = +e.target.value; upd(); } });
    el.addEventListener("change", e => { if (e.target.matches("[data-amc]")) { S.causal = e.target.checked; upd(); } });
    el.addEventListener("click", e => { const b = e.target.closest("[data-amq]"); if (b) { S.q = +b.dataset.amq; upd(); } });
    upd();
  },
  thresh(el) {
    const S = { prev: 10, dp: 2.5, t: .5 }, sd = .12, N = 10000;
    el.innerHTML = `<div class="wt">🎚️ Ngưỡng quyết định, ROC và precision–recall (10.000 mẫu)</div>
    <div class="slider-row"><label>Ngưỡng</label><input type="range" min="0" max="1" step="0.01" value="0.5" data-thv="t" aria-label="Ngưỡng"><b data-thb="t"></b></div>
    <div class="slider-row"><label>Tỉ lệ lớp dương</label><input type="range" min="1" max="50" step="1" value="10" data-thv="prev" aria-label="Tỉ lệ lớp dương"><b data-thb="prev"></b></div>
    <div class="slider-row"><label>Độ tách hai lớp</label><input type="range" min="0.3" max="4" step="0.1" value="2.5" data-thv="dp" aria-label="Độ tách hai lớp"><b data-thb="dp"></b></div><div data-tho></div>`;
    const rates = (t, mn, mp) => [1 - Phi((t - mp) / sd), 1 - Phi((t - mn) / sd)];
    const upd = () => {
      const prev = S.prev / 100, mn = .5 - S.dp * sd / 2, mp = .5 + S.dp * sd / 2, P = prev * N, Nn = N - P;
      $("[data-thb=t]", el).textContent = S.t.toFixed(2); $("[data-thb=prev]", el).textContent = S.prev + "%"; $("[data-thb=dp]", el).textContent = S.dp.toFixed(1);
      const [tpr, fpr] = rates(S.t, mn, mp), TP = P * tpr, FN = P - TP, FP = Nn * fpr, TN = Nn - FP, prec = TP + FP > 0 ? TP / (TP + FP) : 1, f1 = prec + tpr > 0 ? 2 * prec * tpr / (prec + tpr) : 0, acc = (TP + TN) / N;
      const ts = Array.from({ length: 241 }, (_, i) => 1.6 - i * .01 - .3), pts = ts.map(t => { const [a, b] = rates(t, mn, mp), tp = P * a, fp = Nn * b; return { tpr: a, fpr: b, p: tp + fp > 1e-9 ? tp / (tp + fp) : 1 }; });
      let ap = 0; for (let i = 1; i < pts.length; i++) ap += (pts[i].tpr - pts[i - 1].tpr) * pts[i].p;
      const auc = Phi(S.dp / Math.SQRT2);
      const W = 520, H = 150, X = x => 10 + x * (W - 20), dens = (x, m) => Math.exp(-((x - m) ** 2) / (2 * sd * sd));
      const xs = Array.from({ length: 201 }, (_, i) => i / 200), mxD = Math.max(prev, 1 - prev), Yd = v => H - 18 - v / mxD * (H - 30);
      const curve = (m, w) => xs.map(x => `${X(x).toFixed(1)},${Yd(w * dens(x, m)).toFixed(1)}`).join(" ");
      const area = (m, w) => `M${X(S.t).toFixed(1)},${Yd(0)} ` + xs.filter(x => x >= S.t).map(x => `L${X(x).toFixed(1)},${Yd(w * dens(x, m)).toFixed(1)}`).join(" ") + ` L${X(1)},${Yd(0)} Z`;
      const mini = (pp, fx, fy, cx, cy, lab) => { const s = 150, M = v => 8 + v * (s - 16); return `<svg class="lchart thm" viewBox="0 0 ${s} ${s}" role="img" aria-label="${lab}"><rect x="8" y="8" width="${s - 16}" height="${s - 16}" class="frame"/><polyline points="${pp.map(q => `${M(fx(q)).toFixed(1)},${(s - M(fy(q))).toFixed(1)}`).join(" ")}" class="s1"/><circle cx="${M(cx)}" cy="${s - M(cy)}" r="5" class="dot"/><text x="${s / 2}" y="${s - 1}" text-anchor="middle">${lab}</text></svg>`; };
      $("[data-tho]", el).innerHTML = `<svg class="lchart thd" viewBox="0 0 ${W} ${H}" role="img" aria-label="Phân bố điểm của hai lớp"><path d="${area(mn, 1 - prev)}" class="fpa"/><path d="${area(mp, prev)}" class="tpa"/><polyline points="${curve(mn, 1 - prev)}" class="neg"/><polyline points="${curve(mp, prev)}" class="pos"/><line x1="${X(S.t)}" x2="${X(S.t)}" y1="6" y2="${H - 18}" class="mk"/><text x="10" y="${H - 4}">điểm 0</text><text x="${W - 10}" y="${H - 4}" text-anchor="end">điểm 1</text><text x="${X(S.t) + 4}" y="16" class="mkt">ngưỡng</text></svg>
      <div class="legend"><span class="neg">━ lớp âm</span><span class="pos">━ lớp dương</span><span class="hint">vùng tô bên phải ngưỡng = bị đoán là dương</span></div>
      <div class="throw"><div class="xkwrap"><table class="tbl sm"><tr><th></th><th>Đoán dương</th><th>Đoán âm</th></tr><tr><th>Thật dương</th><td class="okc">TP ${Math.round(TP)}</td><td class="badc">FN ${Math.round(FN)}</td></tr><tr><th>Thật âm</th><td class="badc">FP ${Math.round(FP)}</td><td class="okc">TN ${Math.round(TN)}</td></tr></table></div>
      ${mini(pts, q => q.fpr, q => q.tpr, fpr, tpr, `ROC · AUC ${auc.toFixed(3)}`)}${mini(pts, q => q.tpr, q => q.p, tpr, prec, `PR · AP ${ap.toFixed(3)}`)}</div>
      <div class="stats sm"><div><b>${(prec * 100).toFixed(1)}%</b><small>precision</small></div><div><b>${(tpr * 100).toFixed(1)}%</b><small>recall</small></div><div><b>${(f1 * 100).toFixed(1)}%</b><small>F1</small></div><div><b>${(fpr * 100).toFixed(1)}%</b><small>FPR</small></div><div><b>${(acc * 100).toFixed(1)}%</b><small>accuracy</small></div></div>
      <div class="verdict ${prec < .5 && S.prev <= 10 ? "bad" : ""}">${prec < .5 && S.prev <= 10 ? `Lớp dương chỉ ${S.prev}%: ROC-AUC ${auc.toFixed(2)} trông rất tốt, nhưng trong ${Math.round(TP + FP)} lần báo dương chỉ ${Math.round(TP)} lần đúng. PR-AUC (${ap.toFixed(2)}, mức đoán bừa ${prev.toFixed(2)}) phản ánh điều này trung thực hơn.` : `Hạ ngưỡng thì recall tăng, precision giảm; nâng ngưỡng thì ngược lại. Ngưỡng tốt tuỳ vào giá của mỗi loại lỗi, không phải lúc nào cũng là 0,5.`}</div>`;
    };
    el.addEventListener("input", e => { const k = e.target.dataset.thv; if (k) { S[k] = +e.target.value; upd(); } });
    upd();
  },
  cicalc(el) {
    const S = { nv: 40, acc: 90, b: 30, c: 18 }, nOf = v => Math.round(50 * 400 ** (v / 100));
    el.innerHTML = `<div class="wt">📐 Khoảng tin cậy 95% của accuracy, và kiểm định McNemar</div>
    <div class="slider-row"><label>Số mẫu test</label><input type="range" min="0" max="100" value="40" data-civ="nv" aria-label="Số mẫu test"><b data-cib="nv"></b></div>
    <div class="slider-row"><label>Accuracy đo được</label><input type="range" min="50" max="99.5" step="0.5" value="90" data-civ="acc" aria-label="Accuracy"><b data-cib="acc"></b></div><div data-cio></div>
    <div class="scin">So hai mô hình trên cùng tập test: A đúng mà B sai <input type="number" min="0" max="5000" value="30" data-cim="b" aria-label="A đúng B sai"> mẫu, A sai mà B đúng <input type="number" min="0" max="5000" value="18" data-cim="c" aria-label="A sai B đúng"> mẫu</div><div data-cim2></div>`;
    const upd = () => {
      const n = nOf(S.nv), p = S.acc / 100, [lo, hi] = wilson(p, n);
      $("[data-cib=nv]", el).textContent = n.toLocaleString("vi-VN"); $("[data-cib=acc]", el).textContent = S.acc + "%";
      $("[data-cio]", el).innerHTML = `<div class="cibar"><i style="left:${lo * 100}%;width:${(hi - lo) * 100}%"></i><b style="left:${p * 100}%"></b></div>
      <div class="fbout">Accuracy ${S.acc}% trên ${n.toLocaleString("vi-VN")} mẫu: khoảng tin cậy 95% là <b>[${(lo * 100).toFixed(1)}%, ${(hi * 100).toFixed(1)}%]</b>, tức khoảng ±${((hi - lo) * 50).toFixed(1)} điểm (khoảng Wilson). Hai mô hình chênh nhau ít hơn cỡ đó thì trên tập này rất khó nói bên nào hơn; hãy dùng kiểm định ghép cặp bên dưới.</div>`;
      const pv = mcnemarP(S.b, S.c);
      $("[data-cim2]", el).innerHTML = `<div class="verdict ${pv < .05 ? "good" : ""}">McNemar (chính xác): p = <b>${pv < 1e-4 ? pv.toExponential(1) : pv.toFixed(3)}</b>. ${pv < .05 ? `Khác biệt có ý nghĩa thống kê ở mức 5%: mô hình ${S.b > S.c ? "A" : "B"} đúng ở nhiều mẫu bất đồng hơn.` : "Chưa đủ bằng chứng để nói hai mô hình khác nhau; cần thêm mẫu test hoặc khác biệt lớn hơn."} Chỉ ${S.b + S.c} mẫu bất đồng là quan trọng; các mẫu cả hai cùng đúng hay cùng sai không nói gì về việc mô hình nào hơn.</div>`;
    };
    el.addEventListener("input", e => { const k = e.target.dataset.civ, m = e.target.dataset.cim; if (k) { S[k] = +e.target.value; upd(); } if (m) { S[m] = Math.max(0, Math.min(5000, Math.round(+e.target.value || 0))); upd(); } });
    upd();
  }
});

/* ================= mô phỏng gradient descent ================= */
const SURF = {
  bowl: { n: "Lòng chảo dẹt", f: (x, y) => .5 * (x * x + 12 * y * y), g: (x, y) => [x, 12 * y], b: [-3, 3, -2, 2], s: [-2.6, 1.5], m: "Một đáy duy nhất nhưng rất dốc theo trục dọc, thoải theo trục ngang: SGD dễ lắc ngang." },
  valley: { n: "Thung lũng cong", f: (x, y) => (1 - x) ** 2 + 8 * (y - x * x) ** 2, g: (x, y) => [-2 * (1 - x) - 32 * x * (y - x * x), 16 * (y - x * x)], b: [-2, 2, -1, 3], s: [-1.6, 2.4], m: "Kiểu Rosenbrock: rơi vào lòng thung lũng thì dễ, đi dọc nó tới đáy (1, 1) thì khó." },
  two: { n: "Hai hố", f: (x, y) => (x * x - 1) ** 2 + .6 * y * y + .3 * x, g: (x, y) => [4 * x * (x * x - 1) + .3, 1.2 * y], b: [-2, 2, -2, 2], s: [1.7, 1.6], m: "Hố bên trái sâu hơn (cực tiểu toàn cục), hố bên phải nông hơn. Bắt đầu bên phải dễ kẹt; momentum hoặc nhiễu đôi khi giúp vượt qua." }
};
const OPTN = { sgd: ["SGD", "s1"], mom: ["Momentum 0,9", "s2"], adam: ["Adam", "s3"] };
let GD = Object.assign({ surf: "bowl", opt: "sgd", lr: .08, beta: .9, noise: 0, steps: 120, cmp: false, start: null }, get("gd", {}));
const GDP = [["LR quá nhỏ", { surf: "bowl", opt: "sgd", lr: .004, noise: 0, cmp: false }], ["LR vừa", { surf: "bowl", opt: "sgd", lr: .08, noise: 0, cmp: false }], ["LR quá lớn", { surf: "bowl", opt: "sgd", lr: .17, noise: 0, cmp: false }], ["So sánh 3 optimizer", { surf: "valley", lr: .01, noise: 0, cmp: true }], ["Kẹt ở hố nông", { surf: "two", opt: "sgd", lr: .05, noise: 0, cmp: false }], ["Nhiễu mini-batch", { surf: "bowl", opt: "sgd", lr: .05, noise: 1.2, cmp: false }]];
function gdRun(opt) {
  const S = SURF[GD.surf], r = rng(11), st = GD.start || S.s; let [x, y] = st, vx = 0, vy = 0, m = [0, 0], v = [0, 0]; const path = [[x, y]], loss = [S.f(x, y)]; let div = false;
  const lr = opt === "adam" ? GD.lr * (GD.cmp ? 6 : 1) : GD.lr;
  for (let t = 1; t <= GD.steps; t++) {
    let [gx, gy] = S.g(x, y); if (GD.noise) { gx += GD.noise * gauss(r) * 2; gy += GD.noise * gauss(r) * 2; }
    if (opt === "sgd") { x -= lr * gx; y -= lr * gy; }
    else if (opt === "mom") { vx = GD.beta * vx + gx; vy = GD.beta * vy + gy; x -= lr * vx; y -= lr * vy; }
    else { m = [.9 * m[0] + .1 * gx, .9 * m[1] + .1 * gy]; v = [.999 * v[0] + .001 * gx * gx, .999 * v[1] + .001 * gy * gy]; const mh = m.map(q => q / (1 - .9 ** t)), vh = v.map(q => q / (1 - .999 ** t)); x -= lr * mh[0] / (Math.sqrt(vh[0]) + 1e-8); y -= lr * mh[1] / (Math.sqrt(vh[1]) + 1e-8); }
    if (!isFinite(x) || !isFinite(y) || Math.abs(x) > 50 || Math.abs(y) > 50) { div = true; break; }
    path.push([x, y]); loss.push(S.f(x, y));
  }
  return { opt, path, loss, div };
}
let GDHEAT = {};
function gdHeat(k, W, H) {
  const key = k + W; if (GDHEAT[key]) return GDHEAT[key]; const S = SURF[k], [x0, x1, y0, y1] = S.b, c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), im = g.createImageData(W, H);
  let lo = Infinity, hi = -Infinity; const val = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = S.f(x0 + (x1 - x0) * i / W, y1 - (y1 - y0) * j / H); val[j * W + i] = v; lo = Math.min(lo, v); hi = Math.max(hi, v); }
  const ST = [[68, 1, 84], [59, 82, 139], [33, 145, 140], [94, 201, 98], [253, 231, 37]];
  for (let p = 0; p < W * H; p++) { const t = Math.log(1 + val[p] - lo) / Math.log(1 + hi - lo), band = Math.abs(((t * 14) % 1) - .5) < .04 ? .8 : 1, u = Math.max(0, Math.min(.999, t)) * 4, k = Math.floor(u), f = u - k;
    for (let c = 0; c < 3; c++) im.data[p * 4 + c] = (ST[k][c] + (ST[k + 1][c] - ST[k][c]) * f) * band; im.data[p * 4 + 3] = 255; }
  g.putImageData(im, 0, 0); GDHEAT[key] = c; return c;
}
function renderGD() {
  return `<div class="view" style="max-width:1180px"><div class="kicker">📉 Công cụ</div><h1 style="margin:.2em 0">Mô phỏng gradient descent</h1>
  <p class="lead">Mỗi điểm trên bản đồ là một bộ tham số (x, y); màu càng tối càng thấp loss. Chọn mặt loss và optimizer, kéo learning rate, rồi bấm vào bản đồ để chọn điểm xuất phát.</p>
  <div class="card f"><div class="chips"><span class="hint">Thử nhanh:</span>${GDP.map((p, i) => `<button data-gp="${i}">${p[0]}</button>`).join("")}</div>
  <div class="chips"><span class="hint">Mặt loss:</span>${Object.entries(SURF).map(([k, s]) => `<button class="${GD.surf === k ? "on" : ""}" data-gs="${k}">${s.n}</button>`).join("")}</div>
  <div class="chips"><span class="hint">Optimizer:</span>${Object.entries(OPTN).map(([k, o]) => `<button class="${!GD.cmp && GD.opt === k ? "on" : ""}" data-go="${k}">${o[0]}</button>`).join("")}<button class="${GD.cmp ? "on" : ""}" data-gcmp>⚖️ So sánh cả ba</button></div>
  <div class="slider-row"><label>Learning rate</label><input type="range" min="0" max="1" step=".001" value="${Math.log10(GD.lr / 1e-3) / 3}" data-gl aria-label="Learning rate"><b data-glv>${GD.lr.toPrecision(2)}</b></div>
  <div class="slider-row"><label>Momentum β</label><input type="range" min="0" max=".99" step=".01" value="${GD.beta}" data-gb aria-label="Momentum"><b data-gbv>${GD.beta}</b></div>
  <div class="slider-row"><label>Nhiễu mini-batch</label><input type="range" min="0" max="2" step=".1" value="${GD.noise}" data-gn aria-label="Nhiễu"><b data-gnv>${GD.noise}</b></div>
  <div class="slider-row"><label>Số bước</label><input type="range" min="10" max="400" step="10" value="${GD.steps}" data-gt aria-label="Số bước"><b data-gtv>${GD.steps}</b></div></div>
  <div class="gdgrid"><div class="card"><canvas id="gdc" width="560" height="400" aria-label="Bản đồ loss"></canvas><p class="hint" id="gdm" style="margin:6px 0 0"></p></div><div class="card" id="gdo"></div></div></div>`;
}
function drawGD() {
  const c = $("#gdc"); if (!c) return; const S = SURF[GD.surf], [x0, x1, y0, y1] = S.b, W = c.width, H = c.height, g = c.getContext("2d");
  g.drawImage(gdHeat(GD.surf, W, H), 0, 0);
  const X = x => (x - x0) / (x1 - x0) * W, Y = y => (y1 - y) / (y1 - y0) * H, runs = GD.cmp ? ["sgd", "mom", "adam"].map(gdRun) : [gdRun(GD.opt)], col = { sgd: "#ffffff", mom: "#fb7185", adam: "#38bdf8" };
  runs.forEach(R => { g.strokeStyle = col[R.opt]; g.lineWidth = 2.2; g.beginPath(); R.path.forEach((p, i) => { const px = Math.max(-5, Math.min(W + 5, X(p[0]))), py = Math.max(-5, Math.min(H + 5, Y(p[1]))); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke();
    const e = R.path[R.path.length - 1]; g.fillStyle = col[R.opt]; g.beginPath(); g.arc(X(e[0]), Y(e[1]), 5, 0, 7); g.fill(); });
  const s = GD.start || S.s; g.fillStyle = "#facc15"; g.strokeStyle = "#111"; g.lineWidth = 2; g.beginPath(); g.arc(X(s[0]), Y(s[1]), 6, 0, 7); g.fill(); g.stroke();
  $("#gdm").textContent = S.m;
  const fmin = GD.surf === "valley" ? 0 : GD.surf === "bowl" ? 0 : Math.min(...Array.from({ length: 400 }, (_, i) => S.f(-2 + i / 100, 0)));
  $("#gdo").innerHTML = `<h4 style="margin-top:0">Loss theo bước (thang log, đã trừ giá trị nhỏ nhất)</h4>${lineChart(runs.map(R => ({ n: OPTN[R.opt][0], c: OPTN[R.opt][1], v: R.loss.map(l => Math.log10(Math.max(1e-6, l - fmin + 1e-6))) })), { label: "loss theo bước", x0: 0, xn: GD.steps, xl: "bước", h: 200 })}
  <div class="rqs">${runs.map(R => { const L = R.loss[R.loss.length - 1] - fmin, e = R.path[R.path.length - 1]; const st = R.div ? ["no", "💥 Phân kỳ: tham số chạy ra vô cực. Giảm learning rate."] : L < 1e-3 ? ["ok", "✅ Đã tới đáy."] : GD.surf === "two" && e[0] > 0 ? ["no", "😴 Kẹt ở hố nông bên phải (cực tiểu cục bộ)."] : L < .05 ? ["ok", "Gần đáy."] : ["", "⏳ Chưa tới đáy: tăng số bước hoặc learning rate."]; return `<div class="rq ${st[0]}"><b>${OPTN[R.opt][0]}</b>${GD.cmp && R.opt === "adam" ? " <small>(LR × 6 cho dễ so)</small>" : ""} · loss cuối ${R.div ? "∞" : L.toExponential(2)}<small>${st[1]}</small></div>`; }).join("")}</div>`;
}
function gdSave() { put("gd", GD); }

/* ================= bác sĩ đường cong loss ================= */
const DLAB = { over: "Overfitting", under: "Underfitting", good: "Train ổn", lrhi: "Learning rate quá lớn", lrlo: "Learning rate quá nhỏ / train chưa đủ", nan: "Mất ổn định số học (NaN)", leak: "Nghi rò rỉ dữ liệu", noisy: "Tập validation quá nhỏ", stuck: "Mô hình không học", drop: "Lịch LR giảm bậc (bình thường)" };
const DCASES = [
  { id: "over", d: "Phân loại ảnh 10 lớp, ResNet-18 train từ đầu trên 3.000 ảnh.", gen: (r, i) => [1.9 * Math.exp(-i / 6) + .05 + .02 * gauss(r), 1.9 * Math.exp(-i / 5) + .55 + Math.max(0, i - 8) * .045 + .03 * gauss(r)], fix: ["Lấy checkpoint ở epoch val thấp nhất (khoảng epoch 8)", "Augmentation, weight decay, dropout", "Thêm dữ liệu hoặc dùng mô hình pretrained / nhỏ hơn", "Early stopping"], why: "Train tiếp tục giảm, validation giảm rồi tăng: mô hình bắt đầu học thuộc tập train." },
  { id: "under", d: "Phân loại văn bản 5 lớp, mô hình 1 lớp tuyến tính trên bag-of-words.", gen: (r, i) => [1.25 + .45 * Math.exp(-i / 3) + .015 * gauss(r), 1.3 + .45 * Math.exp(-i / 3) + .02 * gauss(r)], fix: ["Mô hình mạnh hơn (thêm lớp, dùng pretrained)", "Train lâu hơn, kiểm tra LR", "Đặc trưng tốt hơn", "Bớt regularization nếu đang dùng nhiều"], why: "Cả hai đường cao và chững lại gần nhau: mô hình chưa đủ khả năng." },
  { id: "good", d: "Fine-tune PhoBERT phân loại cảm xúc, 5 epoch, LR 2e-5.", gen: (r, i) => [.9 * Math.exp(-i / 3) + .18 + .015 * gauss(r), .9 * Math.exp(-i / 3) + .26 + .015 * gauss(r)], fix: ["Giữ nguyên; đánh giá test một lần", "Chạy thêm seed để báo cáo trung bình ± độ lệch"], why: "Cả hai giảm và chững, khoảng cách nhỏ, ổn định." },
  { id: "lrhi", d: "Fine-tune BERT với LR 5e-3, không warmup.", gen: (r, i) => [1.0 + .35 * Math.abs(gauss(r)) + .25 * Math.sin(i * 1.3), 1.05 + .3 * Math.abs(gauss(r)) + .2 * Math.sin(i * 1.1 + 1)], fix: ["Giảm LR 10–100 lần (2e-5 cho BERT)", "Thêm warmup", "Gradient clipping"], why: "Loss nhảy lên xuống mạnh, không có xu hướng giảm rõ: bước cập nhật quá lớn." },
  { id: "lrlo", d: "CNN train với SGD LR 1e-5, 30 epoch.", gen: (r, i) => [2.3 - i * .028 + .01 * gauss(r), 2.32 - i * .027 + .012 * gauss(r)], fix: ["Tăng LR (dò 1e-3, 3e-3, 1e-2 với SGD)", "Train lâu hơn nếu không đổi được LR", "Dùng Adam / AdamW"], why: "Giảm rất đều nhưng rất chậm, tới cuối vẫn chưa chững: còn nhiều chỗ để học." },
  { id: "nan", d: "Train fp16 trên T4, không dùng GradScaler, LR khá lớn.", gen: (r, i) => i < 12 ? [1.6 * Math.exp(-i / 5) + .3 + .02 * gauss(r), 1.6 * Math.exp(-i / 5) + .38 + .02 * gauss(r)] : i === 12 ? [6, 7] : [NaN, NaN], fix: ["Dùng torch.amp.GradScaler với fp16", "Giảm LR, thêm warmup", "Gradient clipping (max_norm=1.0)", "Kiểm tra dữ liệu có giá trị lạ (inf, NaN)"], why: "Đang ổn thì vọt lên rồi thành NaN: tràn số hoặc gradient nổ." },
  { id: "leak", d: "Ảnh mã độc, chia ngẫu nhiên từng ảnh; nhiều biến thể gần giống nhau.", gen: (r, i) => [1.4 * Math.exp(-i / 4) + .12 + .015 * gauss(r), 1.2 * Math.exp(-i / 3) + .02 + .01 * gauss(r)], fix: ["Khử trùng lặp / gần trùng giữa các tập", "Chia theo nhóm (mẫu gốc)", "Kiểm tra lại cách chia và tiền xử lý"], why: "Validation thấp hơn hẳn train và gần như hoàn hảo: rất có thể test/val chứa bản sao của train." },
  { id: "noisy", d: "Validation chỉ có 40 mẫu.", gen: (r, i) => [1.2 * Math.exp(-i / 4) + .2 + .01 * gauss(r), 1.2 * Math.exp(-i / 4) + .3 + .18 * gauss(r)], fix: ["Tăng kích thước validation (hoặc dùng k-fold)", "Đừng chọn checkpoint dựa trên dao động nhỏ", "Làm mượt (trung bình trượt) khi đọc"], why: "Train mượt, validation nhảy lung tung quanh một xu hướng: đánh giá trên quá ít mẫu." },
  { id: "stuck", d: "Phân loại 5 lớp; quên truyền tham số mô hình mới vào optimizer.", gen: (r, i) => [1.609 + .006 * gauss(r), 1.611 + .006 * gauss(r)], fix: ["Kiểm tra optimizer nhận đúng model.parameters()", "Kiểm tra requires_grad, LR khác 0", "Phép thử overfit một batch"], why: "Loss đứng yên đúng ở ln(5) ≈ 1,609: mô hình đoán đều mọi lớp, không học gì." },
  { id: "drop", d: "ResNet với lịch LR giảm 10 lần ở epoch 20.", gen: (r, i) => i < 20 ? [.9 * Math.exp(-i / 5) + .55 + .03 * gauss(r), .9 * Math.exp(-i / 5) + .65 + .04 * gauss(r)] : [.22 + .18 * Math.exp(-(i - 20) / 2) + .01 * gauss(r), .38 + .14 * Math.exp(-(i - 20) / 2) + .015 * gauss(r)], fix: ["Không cần sửa: đây là tác dụng của việc giảm LR", "Có thể thử cosine để mượt hơn"], why: "Chững lại một thời gian rồi tụt bậc đột ngột đúng lúc LR giảm: hành vi bình thường." }
];
let DQ = { i: 0, pick: null, opts: null };
function dCurve(c) { const r = rng(c.id.length * 97 + 13), tr = [], va = []; for (let i = 0; i < 30; i++) { const [a, b] = c.gen(r, i); tr.push(a); va.push(b); } return [tr, va]; }
function renderDoctor() {
  return `<div class="view" style="max-width:1180px"><div class="kicker">🩺 Công cụ</div><h1 style="margin:.2em 0">Bác sĩ đường cong loss</h1>
  <p class="lead">Luyện mắt với 10 ca bệnh hay gặp, hoặc dán log train của bạn (CSV, cột epoch / train_loss / val_loss, hoặc log_history của Hugging Face Trainer) để nhận chẩn đoán sơ bộ.</p>
  <div class="tabs"><button class="on" data-dt="cases">🩻 Ca bệnh (${nDoc()}/${DCASES.length})</button><button data-dt="mine">📋 Log của bạn</button></div>
  <div id="dcases"></div><div id="dmine" hidden></div></div>`;
}
function drawCase() {
  const o = $("#dcases"); if (!o) return; const c = DCASES[DQ.i], [tr, va] = dCurve(c), done = DOCS();
  if (!DQ.opts) DQ.opts = shuffle([c.id, ...shuffle(Object.keys(DLAB).filter(k => k !== c.id)).slice(0, 3)]);
  o.innerHTML = `<div class="chips">${DCASES.map((x, i) => `<button class="${i === DQ.i ? "on" : ""} ${done[x.id] === true ? "okc" : done[x.id] === false ? "noc" : ""}" data-dc="${i}">Ca ${i + 1}${done[x.id] === true ? " ✓" : ""}</button>`).join("")}</div>
  <div class="card"><p style="margin-top:0"><b>Ca ${DQ.i + 1}.</b> ${esc(c.d)}</p>${lineChart([{ n: "train loss", c: "s1", v: tr }, { n: "val loss", c: "s2", v: va }], { label: "đường cong loss", xl: "epoch", h: 220 })}
  <h4>Chẩn đoán của bạn?</h4><div class="opts">${DQ.opts.map((k, j) => `<button class="opt ${DQ.pick == null ? "" : k === c.id ? "right" : k === DQ.pick ? "wrong" : ""}" data-dp="${k}" ${DQ.pick != null ? "disabled" : ""}><span class="k">${"ABCD"[j]}</span>${DLAB[k]}</button>`).join("")}</div>
  ${DQ.pick != null ? `<div class="verdict ${DQ.pick === c.id ? "good" : "bad"}">${DQ.pick === c.id ? "✅ Đúng." : "❌ Đây là: <b>" + DLAB[c.id] + "</b>."} ${esc(c.why)}</div><h4>Hướng xử lý</h4><ul class="tips">${c.fix.map(f => `<li>${esc(f)}</li>`).join("")}</ul><button class="btn sm acc" data-dn>Ca tiếp theo →</button>` : ""}</div>`;
}
function parseLog(t) {
  t = t.trim(); if (!t) return null;
  if (t[0] === "[" || t[0] === "{") { try { let j = JSON.parse(t); if (!Array.isArray(j)) j = j.log_history || []; const tr = [], va = []; j.forEach(e => { if (e.loss != null) tr.push(+e.loss); if (e.eval_loss != null) va.push(+e.eval_loss); }); return { tr, va, src: "log_history" }; } catch (e) {} }
  const rows = t.split(/\r?\n/).map(l => l.trim()).filter(l => l && !/^[a-z_ ,;\t]+$/i.test(l)).map(l => (l.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?|nan|inf/gi) || []).map(x => /nan|inf/i.test(x) ? NaN : +x)).filter(r => r.length);
  if (!rows.length) return null; const w = Math.max(...rows.map(r => r.length));
  if (w >= 3) return { tr: rows.map(r => r[1]), va: rows.map(r => r[2]), src: "cột 2, 3" };
  if (w === 2) return { tr: rows.map(r => r[0]), va: rows.map(r => r[1]), src: "cột 1, 2" };
  return { tr: rows.map(r => r[0]), va: [], src: "một cột" };
}
function diagnose(tr, va) {
  const F = [], fin = a => a.filter(isFinite), n = tr.length; if (n < 3) return [["warn", "Cần ít nhất 3 điểm dữ liệu."]];
  if (tr.some(x => !isFinite(x)) || va.some(x => !isFinite(x))) F.push(["bad", "Có NaN / inf: tràn số hoặc gradient nổ. Dùng GradScaler với fp16, giảm LR, thêm warmup, clip gradient."]);
  const t = fin(tr), tail = t.slice(-Math.max(3, Math.floor(t.length / 5))), head = t.slice(0, Math.max(3, Math.floor(t.length / 5))), mean = a => a.reduce((s, x) => s + x, 0) / a.length;
  const drop = (mean(head) - mean(tail)) / Math.abs(mean(head) || 1);
  if (Math.abs(drop) < .03) F.push(["bad", "Loss train gần như không đổi suốt quá trình: mô hình có thể không học (LR = 0, tham số bị đóng băng, nhãn sai). Thử overfit một batch."]);
  else if (drop < 0) F.push(["bad", "Loss train cuối cao hơn đầu: train đang phân kỳ. Giảm LR."]);
  const diffs = t.slice(1).map((x, i) => x - t[i]), ups = diffs.filter(d => d > 0).length / diffs.length, sd = Math.sqrt(mean(diffs.map(d => d * d)));
  if (ups > .4 && sd > .08 * mean(t)) F.push(["warn", "Loss train dao động mạnh (nhiều bước tăng): LR có thể quá lớn, batch quá nhỏ, hoặc thiếu warmup."]);
  const tailSlope = (tail[0] - tail[tail.length - 1]) / Math.abs(tail[0] || 1);
  if (drop > .03 && tailSlope > .05) F.push(["info", "Loss train vẫn đang giảm rõ ở cuối: có thể train thêm hoặc tăng LR một chút."]);
  const v = fin(va);
  if (v.length >= 3) { const im = v.indexOf(Math.min(...v)), vl = v[v.length - 1];
    if (vl > v[im] * 1.08 && im < v.length - 2) F.push(["warn", `Val loss thấp nhất ở điểm thứ ${im + 1} rồi tăng ${((vl / v[im] - 1) * 100).toFixed(0)}%: dấu hiệu overfit. Dùng checkpoint ở điểm đó, thêm regularization hoặc early stopping.`]);
    const L = Math.min(v.length, t.length), gap = mean(v.slice(-3)) - mean(t.slice(L - 3, L));
    if (v.length === t.length && gap < -.1 * mean(t.slice(-3))) F.push(["warn", "Val loss thấp hơn train khá nhiều. Nếu chênh lệch lớn và val gần hoàn hảo: nghi rò rỉ dữ liệu. Nếu chỉ hơi thấp: có thể do dropout / augmentation chỉ bật khi train."]);
    if (v.length === t.length && gap > .5 * mean(t.slice(-3)) && !F.some(f => f[1].includes("overfit"))) F.push(["warn", "Khoảng cách val – train lớn: mô hình tổng quát hoá kém. Thêm dữ liệu / regularization."]);
    const vd = v.slice(1).map((x, i) => x - v[i]), vsd = Math.sqrt(mean(vd.map(d => d * d)));
    if (vsd > 2.5 * sd && vsd > .05 * mean(v)) F.push(["info", "Val dao động mạnh hơn train nhiều: tập validation có thể quá nhỏ; đừng chọn checkpoint theo dao động nhỏ."]);
  } else F.push(["info", "Không có val loss: chỉ chẩn đoán được phía train. Hãy log thêm validation."]);
  if (!F.length) F.push(["good", "Không thấy vấn đề rõ ràng: loss giảm và chững lại hợp lý."]);
  return F;
}
const LOGEX = "epoch,train_loss,val_loss\n1,1.92,1.75\n2,1.31,1.24\n3,0.98,1.02\n4,0.77,0.91\n5,0.61,0.86\n6,0.49,0.85\n7,0.39,0.88\n8,0.31,0.93\n9,0.25,0.99\n10,0.2,1.06";
function drawMine() {
  const o = $("#dmine"); if (!o) return; const t = get("doclog", "");
  o.innerHTML = `<div class="card gradebox"><textarea id="dlog" placeholder="epoch,train_loss,val_loss&#10;1,1.92,1.75&#10;...">${esc(t)}</textarea><div class="stagebtn" style="justify-content:flex-start"><button class="btn sm ghost" data-act="dex">Thử log mẫu</button><button class="btn sm ghost" data-act="dclr">Xoá</button><span class="hint">Script sinh từ <a href="#/gen">Bộ sinh script</a> (ảnh) ghi sẵn log.csv đúng định dạng này.</span></div></div><div id="dres"></div>`;
  drawDiag();
}
function drawDiag() {
  const o = $("#dres"); if (!o) return; const P = parseLog($("#dlog").value);
  if (!P || !P.tr.length) { o.innerHTML = `<p class="empty">Dán log để xem biểu đồ và chẩn đoán.</p>`; return; }
  const F = diagnose(P.tr, P.va);
  o.innerHTML = `<div class="card">${lineChart([{ n: "train loss", c: "s1", v: P.tr }].concat(P.va.length ? [{ n: "val loss", c: "s2", v: P.va }] : []), { label: "log của bạn", xl: "điểm" })}<p class="hint">Đọc được ${P.tr.length} điểm train${P.va.length ? ", " + P.va.length + " điểm val" : ""} (${P.src}).</p>
  <h4>Chẩn đoán sơ bộ</h4><ul class="warns">${F.map(f => `<li class="${f[0]}">${esc(f[1])}</li>`).join("")}</ul><p class="hint">Quy tắc đơn giản dựa trên hình dạng đường cong; luôn đối chiếu với hiểu biết về dữ liệu và code của bạn.</p>
  <h4>Nhờ AI đọc cùng</h4>${prBox(`Đây là log train của tôi (train loss, val loss theo ${P.src === "log_history" ? "bước" : "epoch"}):
train: ${P.tr.map(x => +(+x).toFixed(4)).join(", ")}
val: ${P.va.map(x => +(+x).toFixed(4)).join(", ") || "(không có)"}
Bài toán: [mô tả], mô hình: [..], LR: [..], batch: [..], số mẫu train / val: [..].
Hãy chẩn đoán (overfit, underfit, LR, rò rỉ dữ liệu, val quá nhỏ…), giải thích dựa trên số liệu, và đề xuất 3 thay đổi theo thứ tự ưu tiên. Nếu cần thêm thông tin để kết luận, hãy hỏi.`)}</div>`;
  mountPR(o);
}

/* ================= máy tính VRAM ================= */
const VMETH = { inf: "Chỉ suy luận (fp16)", fp32: "Full fine-tune FP32 + AdamW", mix: "Full fine-tune mixed precision + AdamW", mix8: "Full fine-tune mixed + AdamW 8-bit", lora: "LoRA (mô hình gốc fp16)", qlora: "QLoRA (mô hình gốc 4-bit NF4)" };
let VV = Object.assign({ pre: "q17", p: 1700, h: 2048, L: 28, a: 16, V: 151936, lm: true, meth: "qlora", b: 2, s: 1024, r: 16, gc: true, fa: true, gpu: 0 }, get("vram", {}));
function vramCalc(v) {
  const G = 1e9, P = v.p * 1e6, emb = v.V * v.h, lora = v.r * 19 * v.h * v.L, train = v.meth !== "inf";
  let w = 0, gr = 0, op = 0;
  if (v.meth === "inf") w = 2 * P;
  else if (v.meth === "fp32" || v.meth === "mix") { w = 4 * P; gr = 4 * P; op = 8 * P; }
  else if (v.meth === "mix8") { w = 4 * P; gr = 4 * P; op = 2 * P; }
  else if (v.meth === "lora") { w = 2 * P + 4 * lora; gr = 4 * lora; op = 8 * lora; }
  else { w = .5 * Math.max(0, P - emb) + 2 * emb + 4 * lora; gr = 4 * lora; op = 8 * lora; }
  const by = v.meth === "fp32" ? 2 : 1, sbh = v.s * v.b * v.h;
  let act = 0;
  if (train) { const per = sbh * (34 + (v.fa ? 0 : 5 * v.a * v.s / v.h)) * by; act = v.gc ? 2 * sbh * v.L * by + per : per * v.L; }
  else act = 2 * 2 * v.L * v.b * v.s * v.h / 2 + sbh * 20;
  const lg = v.lm ? v.b * v.s * v.V * (train ? 8 : 4) : 0, oh = .8 * G;
  const parts = [["Trọng số", w], ["Gradient", gr], ["Optimizer", op], ["Activation", act], ["Logits", lg], ["CUDA + phân mảnh", oh]];
  const tot = parts.reduce((s, x) => s + x[1], 0) * 1.08;
  return { parts, tot: tot / G, lora, P };
}
function renderVram() {
  return `<div class="view" style="max-width:1180px"><div class="kicker">🧮 Công cụ</div><h1 style="margin:.2em 0">Máy tính VRAM</h1>
  <p class="lead">Ước lượng bộ nhớ GPU khi train hoặc suy luận một Transformer. Đây là <b>ước lượng thô</b> (có thể lệch 30–50%) dựa trên công thức byte/tham số và công thức activation của Korthikanti và cộng sự (2022); dùng để so sánh phương án, rồi kiểm lại bằng <code>torch.cuda.max_memory_allocated()</code>.</p>
  <div class="bgrid"><div class="card f" id="vform"></div><div id="vout"></div></div></div>`;
}
function drawVform() {
  const f = $("#vform"); if (!f) return;
  f.innerHTML = `<label>Mô hình<select id="vpre">${VPRE.map(m => `<option value="${m.k}" ${VV.pre === m.k ? "selected" : ""}>${m.n}</option>`).join("")}<option value="custom" ${VV.pre === "custom" ? "selected" : ""}>Tự nhập…</option></select></label>
  <div class="row3"><label>Tham số (triệu)<input type="number" data-vv="p" value="${VV.p}" min="1"></label><label>hidden<input type="number" data-vv="h" value="${VV.h}" min="64"></label><label>số lớp<input type="number" data-vv="L" value="${VV.L}" min="1"></label></div>
  <div class="row3"><label>số head<input type="number" data-vv="a" value="${VV.a}" min="1"></label><label>vocab<input type="number" data-vv="V" value="${VV.V}" min="100"></label><label>Đầu sinh token<select data-vv="lm"><option value="1" ${VV.lm ? "selected" : ""}>Có (LLM)</option><option value="0" ${VV.lm ? "" : "selected"}>Không (phân loại)</option></select></label></div>
  <label>Cách train<select id="vmeth">${Object.entries(VMETH).map(([k, n]) => `<option value="${k}" ${VV.meth === k ? "selected" : ""}>${n}</option>`).join("")}</select></label>
  <div class="row3"><label>Batch / GPU<input type="number" data-vv="b" value="${VV.b}" min="1"></label><label>Độ dài chuỗi<input type="number" data-vv="s" value="${VV.s}" min="8" step="8"></label><label>LoRA r<input type="number" data-vv="r" value="${VV.r}" min="1"></label></div>
  <label class="chk"><input type="checkbox" id="vgc" ${VV.gc ? "checked" : ""}> Gradient checkpointing</label>
  <label class="chk"><input type="checkbox" id="vfa" ${VV.fa ? "checked" : ""}> Attention hiệu quả bộ nhớ (SDPA / FlashAttention, không lưu ma trận attention)</label>
  <label>GPU<select id="vgpu">${VGPU.map((g, i) => `<option value="${i}" ${+VV.gpu === i ? "selected" : ""}>${g[0]} · ${g[1]} GB</option>`).join("")}</select></label>`;
}
function drawVram() {
  const o = $("#vout"); if (!o) return; const R = vramCalc(VV), cap = VGPU[VV.gpu][1], fit = R.tot <= cap;
  let maxb = 0; for (let b = 1; b <= 256; b *= 2) { if (vramCalc(Object.assign({}, VV, { b })).tot <= cap) maxb = b; else break; }
  const tips = [];
  if (!fit) { if (!VV.gc && VV.meth !== "inf") tips.push("Bật gradient checkpointing (activation giảm mạnh, chậm hơn khoảng 20–30%)."); if (VV.b > 1) tips.push("Giảm batch, bù bằng gradient_accumulation_steps."); if (VV.s > 512) tips.push("Giảm độ dài chuỗi; xem phân bố độ dài thật của dữ liệu."); if (["fp32", "mix", "mix8"].includes(VV.meth)) tips.push("Chuyển sang LoRA hoặc QLoRA."); if (VV.meth === "lora") tips.push("Chuyển sang QLoRA (mô hình gốc 4-bit)."); tips.push("Chọn mô hình nhỏ hơn."); }
  if (VV.meth === "fp32") tips.push("Mixed precision giảm một nửa activation và nhanh hơn trên tensor core.");
  if (cap === 15 && VV.meth !== "inf") tips.push("T4: dùng fp16 (không dùng bf16).");
  o.innerHTML = `<div class="card"><div class="stats sm"><div class="${fit ? "" : "warn"}"><b>${R.tot.toFixed(1)} GB</b><small>ước lượng tổng</small></div><div><b>${cap} GB</b><small>${VGPU[VV.gpu][0]}</small></div><div><b>${maxb || "—"}</b><small>batch tối đa ước lượng (luỹ thừa 2)</small></div></div>
  <div class="vbar">${R.parts.map((p, i) => `<i class="v${i}" style="width:${p[1] / 1e9 / Math.max(R.tot, cap) * 100}%" title="${p[0]}: ${(p[1] / 1e9).toFixed(2)} GB"></i>`).join("")}<span class="cap" style="left:${cap / Math.max(R.tot, cap) * 100}%"></span></div>
  <table class="tbl sm">${R.parts.map((p, i) => `<tr><td><i class="dot v${i}"></i>${p[0]}</td><td>${(p[1] / 1e9).toFixed(2)} GB</td></tr>`).join("")}<tr><td>+8% dự phòng</td><td><b>${R.tot.toFixed(2)} GB</b></td></tr></table>
  ${["lora", "qlora"].includes(VV.meth) ? `<p class="hint">Tham số LoRA ước lượng (all-linear): <b>${(R.lora / 1e6).toFixed(1)} triệu</b> (${(R.lora / R.P * 100).toFixed(2)}% mô hình).</p>` : ""}
  <div class="verdict ${fit ? "good" : "bad"}">${fit ? "✅ Có vẻ vừa. Thực tế còn phụ thuộc thư viện, độ dài chuỗi thật và phân mảnh bộ nhớ." : "❌ Có thể hết bộ nhớ (CUDA out of memory)."}</div>
  ${tips.length ? `<h4>Gợi ý</h4><ul class="tips">${tips.map(t => `<li>${t}</li>`).join("")}</ul>` : ""}</div>`;
}

/* ================= bộ sinh script train ================= */
const GDEF = { task: "img", plat: "colab", name: "run1", seed: 42, epochs: 10, bs: 32, acc: 1, lr: "", amp: "auto", pat: 3, log: "none",
  arch: "resnet18", img: 224, freeze: 2, flip: true, cw: false, data: "data",
  model: "vinai/phobert-base-v2", seg: true, maxlen: 256, train: "train.csv", val: "val.csv", tcol: "text", lcol: "label",
  llm: "Qwen/Qwen3-1.7B", q4: true, r: 16, alpha: 32, mlen: 512, jtrain: "train.jsonl", jval: "val.jsonl" };
let GN = Object.assign({}, GDEF, get("gen", {}));
const GLR = { img: "3e-4", txt: "2e-5", llm: "2e-4" };
const pyb = b => b ? "True" : "False";
function outDir(g) { return g.plat === "colab" ? `/content/drive/MyDrive/runs/${g.name}` : g.plat === "kaggle" ? `/kaggle/working/${g.name}` : `runs/${g.name}`; }
function drivePy(g) { return g.plat === "colab" ? `\ntry:  # Colab: lưu kết quả lên Google Drive để không mất khi phiên bị ngắt\n    from google.colab import drive\n    drive.mount("/content/drive")\nexcept ImportError:\n    pass\n` : ""; }
function ampPy(g) { return `def pick_amp(choice):\n    if not torch.cuda.is_available() or choice == "fp32":\n        return None\n    if choice == "bf16":\n        return torch.bfloat16\n    if choice == "fp16":\n        return torch.float16\n    major, _ = torch.cuda.get_device_capability()\n    return torch.bfloat16 if major >= 8 else torch.float16   # T4 (7.5) -> fp16\n`; }
function genImg(g) {
  const lr = g.lr || GLR.img, A = { resnet18: ["resnet18", "ResNet18_Weights", "m.fc = nn.Linear(m.fc.in_features, n_classes)", "fc."], resnet50: ["resnet50", "ResNet50_Weights", "m.fc = nn.Linear(m.fc.in_features, n_classes)", "fc."], efficientnet_b0: ["efficientnet_b0", "EfficientNet_B0_Weights", "m.classifier[1] = nn.Linear(m.classifier[1].in_features, n_classes)", "classifier."], convnext_tiny: ["convnext_tiny", "ConvNeXt_Tiny_Weights", "m.classifier[2] = nn.Linear(m.classifier[2].in_features, n_classes)", "classifier."] }[g.arch];
  return `"""Fine-tune ${g.arch} phân loại ảnh (sinh bởi khoá Train model).
Dữ liệu: ${g.data}/train/<lớp>/*.png và ${g.data}/val/<lớp>/*.png
Chạy:    python train_img.py      (chạy lại sẽ tự tiếp tục từ checkpoint last.pt)
"""
import csv, math, os, random, time
import numpy as np
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, models, transforms
from sklearn.metrics import f1_score, classification_report
${drivePy(g)}
CFG = dict(data_dir="${g.data}", out_dir="${outDir(g)}", arch="${g.arch}", img_size=${g.img},
           epochs=${g.epochs}, batch_size=${g.bs}, accum=${g.acc}, lr=${lr}, weight_decay=1e-4,
           freeze_epochs=${g.freeze}, patience=${g.pat}, seed=${g.seed}, amp="${g.amp}",
           hflip=${pyb(g.flip)}, class_weights=${pyb(g.cw)}, num_workers=2)
os.makedirs(CFG["out_dir"], exist_ok=True)


def set_seed(s):
    random.seed(s); np.random.seed(s); torch.manual_seed(s); torch.cuda.manual_seed_all(s)


${ampPy(g)}

def build_model(n_classes):
    m = models.${A[0]}(weights=models.${A[1]}.DEFAULT)
    ${A[2]}
    return m


def main():
    set_seed(CFG["seed"])
    dev = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    amp_dtype = pick_amp(CFG["amp"])
    norm = transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
    size = (CFG["img_size"], CFG["img_size"])
    aug = [transforms.RandomHorizontalFlip()] if CFG["hflip"] else []
    train_tf = transforms.Compose([transforms.Resize(size), *aug, transforms.ToTensor(), norm])
    val_tf = transforms.Compose([transforms.Resize(size), transforms.ToTensor(), norm])
    train_ds = datasets.ImageFolder(os.path.join(CFG["data_dir"], "train"), transform=train_tf)
    val_ds = datasets.ImageFolder(os.path.join(CFG["data_dir"], "val"), transform=val_tf)
    classes = train_ds.classes
    assert classes == val_ds.classes, "Thư mục lớp của train và val phải giống nhau"
    print(f"{len(train_ds)} ảnh train, {len(val_ds)} ảnh val, {len(classes)} lớp")
    train_dl = DataLoader(train_ds, batch_size=CFG["batch_size"], shuffle=True,
                          num_workers=CFG["num_workers"], pin_memory=True, drop_last=True)
    val_dl = DataLoader(val_ds, batch_size=CFG["batch_size"] * 2, shuffle=False,
                        num_workers=CFG["num_workers"], pin_memory=True)

    model = build_model(len(classes)).to(dev)
    head = [p for n, p in model.named_parameters() if n.startswith("${A[3]}")]
    body = [p for n, p in model.named_parameters() if not n.startswith("${A[3]}")]
    opt = torch.optim.AdamW([{"params": body, "lr": CFG["lr"]}, {"params": head, "lr": CFG["lr"] * 10}],
                            weight_decay=CFG["weight_decay"])
    steps = math.ceil(len(train_dl) / CFG["accum"]) * CFG["epochs"]
    warm = max(1, int(0.05 * steps))
    sched = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: (s + 1) / warm if s < warm
                                              else 0.5 * (1 + math.cos(math.pi * (s - warm) / max(1, steps - warm))))
    scaler = torch.amp.GradScaler("cuda", enabled=(amp_dtype == torch.float16))
    if CFG["class_weights"]:
        counts = np.bincount(train_ds.targets, minlength=len(classes))
        w = torch.tensor(len(train_ds) / (len(classes) * np.maximum(counts, 1)), dtype=torch.float32)
        loss_fn = nn.CrossEntropyLoss(weight=w.to(dev))
    else:
        loss_fn = nn.CrossEntropyLoss()

    last_path, best_path = os.path.join(CFG["out_dir"], "last.pt"), os.path.join(CFG["out_dir"], "best.pt")
    start, best, bad = 0, -1.0, 0
    if os.path.exists(last_path):                      # chạy tiếp sau khi phiên bị ngắt
        ck = torch.load(last_path, map_location=dev)
        model.load_state_dict(ck["model"]); opt.load_state_dict(ck["opt"])
        sched.load_state_dict(ck["sched"]); scaler.load_state_dict(ck["scaler"])
        start, best, bad = ck["epoch"] + 1, ck["best"], ck["bad"]
        print(f"Tiếp tục từ epoch {start}, best macro-F1 = {best:.4f}")
    log_path = os.path.join(CFG["out_dir"], "log.csv")
    if not os.path.exists(log_path):
        with open(log_path, "w", newline="") as f:
            csv.writer(f).writerow(["epoch", "train_loss", "val_loss", "val_acc", "val_f1", "lr", "sec"])

    for epoch in range(start, CFG["epochs"]):
        frozen = epoch < CFG["freeze_epochs"]          # giai đoạn đầu: chỉ train đầu phân loại
        for p in body:
            p.requires_grad = not frozen
        model.train(); t0 = time.time(); tot, n = 0.0, 0
        opt.zero_grad(set_to_none=True)
        for i, (x, y) in enumerate(train_dl):
            x, y = x.to(dev, non_blocking=True), y.to(dev, non_blocking=True)
            with torch.autocast(device_type=dev.type, dtype=amp_dtype or torch.float32, enabled=amp_dtype is not None):
                loss = loss_fn(model(x), y)
            scaler.scale(loss / CFG["accum"]).backward()
            if (i + 1) % CFG["accum"] == 0 or i + 1 == len(train_dl):
                scaler.unscale_(opt)
                torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
                scaler.step(opt); scaler.update(); opt.zero_grad(set_to_none=True); sched.step()
            tot += loss.item() * len(y); n += len(y)
        model.eval(); vl, preds, gold = 0.0, [], []
        with torch.no_grad():
            for x, y in val_dl:
                x, y = x.to(dev, non_blocking=True), y.to(dev, non_blocking=True)
                with torch.autocast(device_type=dev.type, dtype=amp_dtype or torch.float32, enabled=amp_dtype is not None):
                    out = model(x)
                vl += nn.functional.cross_entropy(out.float(), y, reduction="sum").item()
                preds += out.argmax(1).tolist(); gold += y.tolist()
        acc = float(np.mean(np.array(preds) == np.array(gold)))
        f1 = f1_score(gold, preds, average="macro")
        lr_now = opt.param_groups[0]["lr"]
        print(f"epoch {epoch} | train {tot / n:.4f} | val {vl / len(val_ds):.4f} | acc {acc:.4f} | "
              f"macro-F1 {f1:.4f}{' | (đóng băng backbone)' if frozen else ''}")
        with open(log_path, "a", newline="") as f:
            csv.writer(f).writerow([epoch, round(tot / n, 5), round(vl / len(val_ds), 5), round(acc, 5),
                                    round(f1, 5), lr_now, round(time.time() - t0, 1)])
        if f1 > best:
            best, bad = f1, 0
            torch.save({"model": model.state_dict(), "classes": classes, "cfg": CFG}, best_path)
        else:
            bad += 1
        torch.save({"epoch": epoch, "model": model.state_dict(), "opt": opt.state_dict(),
                    "sched": sched.state_dict(), "scaler": scaler.state_dict(), "best": best, "bad": bad}, last_path)
        if bad >= CFG["patience"]:
            print(f"Early stopping: macro-F1 không cải thiện sau {CFG['patience']} epoch")
            break

    ck = torch.load(best_path, map_location=dev)
    model.load_state_dict(ck["model"]); model.eval(); preds, gold = [], []
    with torch.no_grad():
        for x, y in val_dl:
            preds += model(x.to(dev)).argmax(1).tolist(); gold += y.tolist()
    print(f"Best macro-F1 (val) = {best:.4f}")
    print(classification_report(gold, preds, target_names=classes, digits=4))


if __name__ == "__main__":
    main()
`;
}
function genTxt(g) {
  const lr = g.lr || GLR.txt, phob = /phobert/i.test(g.model);
  return `"""Fine-tune ${g.model} phân loại văn bản (sinh bởi khoá Train model).
Dữ liệu: ${g.train}, ${g.val} có cột "${g.tcol}" (văn bản) và "${g.lcol}" (nhãn).
Cần: transformers >= 5 (warmup_steps nhận số thực = tỉ lệ).
"""
import json, os
import numpy as np
import pandas as pd
import torch
from datasets import Dataset, DatasetDict
from sklearn.metrics import f1_score, classification_report
from transformers import (AutoTokenizer, AutoModelForSequenceClassification, TrainingArguments,
                          Trainer, EarlyStoppingCallback, set_seed)
from transformers.trainer_utils import get_last_checkpoint
${drivePy(g)}
CFG = dict(model="${g.model}", train_csv="${g.train}", val_csv="${g.val}", text_col="${g.tcol}",
           label_col="${g.lcol}", out_dir="${outDir(g)}", max_len=${g.maxlen}, epochs=${g.epochs},
           batch_size=${g.bs}, accum=${g.acc}, lr=${lr}, patience=${g.pat}, seed=${g.seed}, amp="${g.amp}",
           word_segment=${pyb(g.seg)}, class_weights=${pyb(g.cw)})
set_seed(CFG["seed"])

train_df, val_df = pd.read_csv(CFG["train_csv"]), pd.read_csv(CFG["val_csv"])
labels = sorted(train_df[CFG["label_col"]].astype(str).unique())
label2id = {l: i for i, l in enumerate(labels)}
id2label = {i: l for l, i in label2id.items()}
print(len(train_df), "mẫu train,", len(val_df), "mẫu val, nhãn:", labels)

if CFG["word_segment"]:
    # PhoBERT cần văn bản đã tách từ bằng RDRSegmenter (VnCoreNLP). Cần Java; nếu thiếu: apt-get -y install default-jre
    import py_vncorenlp
    vn_dir = os.path.abspath("vncorenlp")
    os.makedirs(vn_dir, exist_ok=True)
    if not os.path.isdir(os.path.join(vn_dir, "models")):
        py_vncorenlp.download_model(save_dir=vn_dir)
    cwd = os.getcwd()
    seg = py_vncorenlp.VnCoreNLP(annotators=["wseg"], save_dir=vn_dir)
    os.chdir(cwd)

    def segment(t):
        return " ".join(seg.word_segment(str(t))) or str(t)
    for df in (train_df, val_df):
        df[CFG["text_col"]] = df[CFG["text_col"]].map(segment)
    print("Ví dụ sau tách từ:", train_df[CFG["text_col"]].iloc[0])


def to_ds(df):
    return Dataset.from_dict({"text": df[CFG["text_col"]].astype(str).tolist(),
                              "label": [label2id[str(x)] for x in df[CFG["label_col"]]]})


ds = DatasetDict(train=to_ds(train_df), validation=to_ds(val_df))
CLASS_COUNTS = np.bincount([label2id[str(x)] for x in train_df[CFG["label_col"]]], minlength=len(labels))
tok = AutoTokenizer.from_pretrained(CFG["model"])
ds = ds.map(lambda b: tok(b["text"], truncation=True, max_length=CFG["max_len"]), batched=True,
            remove_columns=["text"])
model = AutoModelForSequenceClassification.from_pretrained(
    CFG["model"], num_labels=len(labels), id2label=id2label, label2id=label2id)

major = torch.cuda.get_device_capability()[0] if torch.cuda.is_available() else 0
use_bf16 = torch.cuda.is_available() and (CFG["amp"] == "bf16" or (CFG["amp"] == "auto" and major >= 8))
use_fp16 = torch.cuda.is_available() and not use_bf16 and CFG["amp"] != "fp32"   # T4 -> fp16


def compute_metrics(p):
    pred = np.argmax(p.predictions, axis=-1)
    return {"acc": float((pred == p.label_ids).mean()), "f1": f1_score(p.label_ids, pred, average="macro")}


class WeightedTrainer(Trainer):
    """Trainer với trọng số lớp trong loss (khi dữ liệu mất cân bằng)."""
    def compute_loss(self, model, inputs, return_outputs=False, **kwargs):
        labels_t = inputs.pop("labels")
        out = model(**inputs)
        w = torch.tensor(CLASS_COUNTS.sum() / (len(labels) * np.maximum(CLASS_COUNTS, 1)), dtype=torch.float32)
        loss = torch.nn.functional.cross_entropy(out.logits.float(), labels_t, weight=w.to(out.logits.device))
        return (loss, out) if return_outputs else loss


args = TrainingArguments(
    output_dir=CFG["out_dir"], learning_rate=CFG["lr"], num_train_epochs=CFG["epochs"],
    per_device_train_batch_size=CFG["batch_size"], per_device_eval_batch_size=CFG["batch_size"] * 2,
    gradient_accumulation_steps=CFG["accum"], weight_decay=0.01, warmup_steps=0.06,
    lr_scheduler_type="linear", eval_strategy="epoch", save_strategy="epoch", save_total_limit=2,
    load_best_model_at_end=True, metric_for_best_model="f1", greater_is_better=True,
    logging_steps=50, fp16=use_fp16, bf16=use_bf16, seed=CFG["seed"], report_to="${g.log}")
TrainerCls = WeightedTrainer if CFG["class_weights"] else Trainer
trainer = TrainerCls(model=model, args=args, train_dataset=ds["train"], eval_dataset=ds["validation"],
                     processing_class=tok, compute_metrics=compute_metrics,
                     callbacks=[EarlyStoppingCallback(early_stopping_patience=CFG["patience"])])
last = get_last_checkpoint(CFG["out_dir"]) if os.path.isdir(CFG["out_dir"]) else None
trainer.train(resume_from_checkpoint=last)            # chạy lại sẽ tiếp tục từ checkpoint gần nhất

pred = trainer.predict(ds["validation"])
y_pred = np.argmax(pred.predictions, axis=-1)
print(classification_report(pred.label_ids, y_pred, target_names=labels, digits=4))
best_dir = os.path.join(CFG["out_dir"], "best")
trainer.save_model(best_dir); tok.save_pretrained(best_dir)
json.dump(CFG, open(os.path.join(best_dir, "run_config.json"), "w"), ensure_ascii=False, indent=2)
print("Đã lưu mô hình tốt nhất vào", best_dir)
`;
}
function genLlm(g) {
  const lr = g.lr || GLR.llm;
  return `"""Fine-tune ${g.llm} bằng ${g.q4 ? "QLoRA (4-bit NF4 + LoRA)" : "LoRA"} với TRL SFTTrainer (sinh bởi khoá Train model).
Dữ liệu: ${g.jtrain}, ${g.jval}; mỗi dòng một JSON dạng prompt / completion:
{"prompt": [{"role": "user", "content": "..."}], "completion": [{"role": "assistant", "content": "..."}]}
Với dạng này TRL chỉ tính loss trên phần completion.
"""
import json, os
import torch
from datasets import load_dataset
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig, set_seed
from transformers.trainer_utils import get_last_checkpoint
from trl import SFTConfig, SFTTrainer
${drivePy(g)}
CFG = dict(model="${g.llm}", train="${g.jtrain}", val="${g.jval}", out_dir="${outDir(g)}",
           quant_4bit=${pyb(g.q4)}, lora_r=${g.r}, lora_alpha=${g.alpha}, max_length=${g.mlen},
           epochs=${g.epochs}, batch_size=${g.bs}, accum=${g.acc}, lr=${lr}, seed=${g.seed}, amp="${g.amp}")
set_seed(CFG["seed"])
major = torch.cuda.get_device_capability()[0] if torch.cuda.is_available() else 0
if not torch.cuda.is_available() or CFG["amp"] == "fp32":
    DT, use_fp16, use_bf16 = torch.float32, False, False    # chạy thử trên CPU / tắt mixed precision
else:
    use_bf16 = CFG["amp"] == "bf16" or (CFG["amp"] == "auto" and major >= 8)
    use_fp16 = not use_bf16
    DT = torch.bfloat16 if use_bf16 else torch.float16      # T4 -> float16

tok = AutoTokenizer.from_pretrained(CFG["model"])
if tok.pad_token is None:
    tok.pad_token = tok.eos_token
bnb = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4", bnb_4bit_use_double_quant=True,
                         bnb_4bit_compute_dtype=DT) if CFG["quant_4bit"] else None
model = AutoModelForCausalLM.from_pretrained(CFG["model"], quantization_config=bnb, device_map="auto", dtype=DT)
if CFG["quant_4bit"]:
    model = prepare_model_for_kbit_training(model, use_gradient_checkpointing=True)
else:
    model.gradient_checkpointing_enable()
    model.enable_input_require_grads()
model = get_peft_model(model, LoraConfig(r=CFG["lora_r"], lora_alpha=CFG["lora_alpha"], lora_dropout=0.05,
                                         target_modules="all-linear", task_type="CAUSAL_LM"))
model.print_trainable_parameters()

ds = load_dataset("json", data_files={"train": CFG["train"], "validation": CFG["val"]})
print(ds)
cfg = SFTConfig(
    output_dir=CFG["out_dir"], max_length=CFG["max_length"], num_train_epochs=CFG["epochs"],
    per_device_train_batch_size=CFG["batch_size"], per_device_eval_batch_size=CFG["batch_size"],
    gradient_accumulation_steps=CFG["accum"], learning_rate=CFG["lr"], lr_scheduler_type="cosine",
    warmup_steps=0.03, logging_steps=10, eval_strategy="steps", eval_steps=100,
    save_strategy="steps", save_steps=100, save_total_limit=2,
    fp16=use_fp16, bf16=use_bf16, gradient_checkpointing=True, seed=CFG["seed"], report_to="${g.log}")
trainer = SFTTrainer(model=model, args=cfg, train_dataset=ds["train"], eval_dataset=ds["validation"],
                     processing_class=tok)
last = get_last_checkpoint(CFG["out_dir"]) if os.path.isdir(CFG["out_dir"]) else None
trainer.train(resume_from_checkpoint=last)

adapter_dir = os.path.join(CFG["out_dir"], "adapter")
trainer.save_model(adapter_dir); tok.save_pretrained(adapter_dir)
json.dump(CFG, open(os.path.join(adapter_dir, "run_config.json"), "w"), ensure_ascii=False, indent=2)
print("Đã lưu adapter LoRA vào", adapter_dir)

# Thử sinh câu trả lời cho 3 mẫu validation (đánh giá thật: chấm bằng metric của bài toán trên tập test)
model.eval()
for ex in ds["validation"].select(range(min(3, len(ds["validation"])))):
    inputs = tok.apply_chat_template(ex["prompt"], add_generation_prompt=True, return_tensors="pt",
                                     return_dict=True, enable_thinking=False).to(model.device)
    with torch.no_grad():
        out = model.generate(input_ids=inputs["input_ids"], attention_mask=inputs["attention_mask"],
                             max_new_tokens=256, do_sample=False)
    print("PROMPT:", ex["prompt"][-1]["content"][:200])
    print("MÔ HÌNH:", tok.decode(out[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True))
    print("ĐÁP ÁN:", ex["completion"][-1]["content"][:200], "\\n")
`;
}
function genPip(g) { return g.task === "img" ? "pip install -q torch torchvision scikit-learn" : g.task === "txt" ? `pip install -q "transformers>=5" datasets scikit-learn pandas accelerate${g.seg ? " py_vncorenlp" : ""}` : `pip install -q "transformers>=5" datasets peft trl accelerate${g.q4 ? " bitsandbytes" : ""}`; }
function genCode(g) { return g.task === "img" ? genImg(g) : g.task === "txt" ? genTxt(g) : genLlm(g); }
function genFile(g) { return { img: "train_img.py", txt: "train_text.py", llm: "train_llm_sft.py" }[g.task]; }
function renderGen() {
  return `<div class="view" style="max-width:1220px"><div class="kicker">🧪 Công cụ</div><h1 style="margin:.2em 0">Bộ sinh script train</h1>
  <p class="lead">Chọn bài toán và cấu hình, nhận một script Python chạy được trên Colab / Kaggle: tự chọn fp16 trên T4, lưu checkpoint và chạy tiếp khi bị ngắt, early stopping, báo cáo macro-F1. Đọc kỹ trước khi chạy; mỗi dòng đều có thể sửa.</p>
  <div class="ggrid"><div class="card f" id="gform"></div><div id="gout"></div></div></div>`;
}
function drawGform() {
  const f = $("#gform"); if (!f) return; const g = GN, T = g.task;
  const inp = (k, lab, type = "text", extra = "") => `<label>${lab}<input ${type === "number" ? 'type="number"' : ""} data-gv="${k}" value="${esc(g[k])}" ${extra}></label>`;
  const sel = (k, lab, opts) => `<label>${lab}<select data-gv="${k}">${opts.map(o => `<option value="${o[0]}" ${String(g[k]) === String(o[0]) ? "selected" : ""}>${o[1]}</option>`).join("")}</select></label>`;
  const chk = (k, lab) => `<label class="chk"><input type="checkbox" data-gc="${k}" ${g[k] ? "checked" : ""}> ${lab}</label>`;
  f.innerHTML = `<div class="chips">${[["img", "🖼️ Phân loại ảnh (PyTorch)"], ["txt", "📝 Phân loại văn bản (Trainer)"], ["llm", "💬 Fine-tune LLM (QLoRA + TRL)"]].map(t => `<button class="${T === t[0] ? "on" : ""}" data-gtask="${t[0]}">${t[1]}</button>`).join("")}</div>
  <div class="row3">${sel("plat", "Chạy trên", [["colab", "Colab"], ["kaggle", "Kaggle"], ["local", "Máy riêng"]])}${inp("name", "Tên lần chạy")}${inp("seed", "Seed", "number")}</div>
  ${T === "img" ? `<div class="row3">${sel("arch", "Kiến trúc", [["resnet18", "ResNet-18"], ["resnet50", "ResNet-50"], ["efficientnet_b0", "EfficientNet-B0"], ["convnext_tiny", "ConvNeXt-Tiny"]])}${inp("img", "Kích thước ảnh", "number")}${inp("freeze", "Epoch đóng băng backbone", "number")}</div>${inp("data", "Thư mục dữ liệu")}${chk("flip", "Augmentation lật ngang (tắt nếu lật làm đổi nghĩa ảnh, ví dụ ảnh hoá file nhị phân)")}` : ""}
  ${T === "txt" ? `${sel("model", "Mô hình", [["vinai/phobert-base-v2", "PhoBERT-base-v2 (cần tách từ, AGPL-3.0)"], ["vinai/phobert-base", "PhoBERT-base (cần tách từ, MIT)"], ["xlm-roberta-base", "XLM-RoBERTa-base (đa ngôn ngữ)"], ["uitnlp/visobert", "ViSoBERT (mạng xã hội tiếng Việt)"]])}
  <div class="row3">${inp("train", "File train")}${inp("val", "File val")}${inp("maxlen", "max_length", "number")}</div><div class="row3">${inp("tcol", "Cột văn bản")}${inp("lcol", "Cột nhãn")}<span></span></div>${chk("seg", "Tách từ tiếng Việt bằng VnCoreNLP (bật cho PhoBERT)")}` : ""}
  ${T === "llm" ? `${sel("llm", "Mô hình", [["Qwen/Qwen3-0.6B", "Qwen3-0.6B"], ["Qwen/Qwen3-1.7B", "Qwen3-1.7B (vừa T4 với QLoRA)"], ["Qwen/Qwen3-4B", "Qwen3-4B (T4: chuỗi ngắn, batch nhỏ)"]])}
  <div class="row3">${inp("jtrain", "File train (.jsonl)")}${inp("jval", "File val (.jsonl)")}${inp("mlen", "max_length", "number")}</div><div class="row3">${inp("r", "LoRA r", "number")}${inp("alpha", "lora_alpha", "number")}<span></span></div>${chk("q4", "Lượng tử hoá 4-bit (QLoRA)")}` : ""}
  <div class="row3">${inp("epochs", "Số epoch", "number")}${inp("bs", "Batch / GPU", "number")}${inp("acc", "Tích luỹ gradient", "number")}</div>
  <div class="row3">${inp("lr", "Learning rate", "text", `placeholder="${GLR[T]}"`)}${sel("amp", "Precision", [["auto", "Tự chọn (T4 → fp16)"], ["fp16", "fp16"], ["bf16", "bf16 (Ampere+)"], ["fp32", "fp32"]])}${T !== "llm" ? inp("pat", "Early stopping (patience)", "number") : "<span></span>"}</div>
  ${T !== "llm" ? chk("cw", "Trọng số lớp trong loss (dữ liệu mất cân bằng)") : ""}${T !== "img" ? sel("log", "Ghi log ra", [["none", "Không (chỉ in)"], ["tensorboard", "TensorBoard"], ["wandb", "Weights & Biases"]]) : ""}
  <div class="stagebtn" style="justify-content:flex-start"><button class="btn sm ghost" data-act="greset">↺ Về mặc định</button></div>`;
}
function drawGen() {
  const o = $("#gout"); if (!o) return; const g = GN, code = genCode(g), eff = g.bs * g.acc;
  const warn = [];
  if (g.amp === "bf16" && g.plat !== "local") warn.push("Colab / Kaggle miễn phí thường là T4: bf16 sẽ rất chậm. Nên để “Tự chọn”.");
  if (g.task === "txt" && /phobert/i.test(g.model) && !g.seg) warn.push("PhoBERT cần văn bản đã tách từ; nên bật tách từ.");
  if (g.task === "txt" && !/phobert/i.test(g.model) && g.seg) warn.push("Mô hình này không cần tách từ kiểu PhoBERT; nên tắt.");
  if (g.task === "txt" && /phobert/i.test(g.model) && +g.maxlen > 256) warn.push("PhoBERT có độ dài tối đa 256 token.");
  if (g.task === "llm" && /4B/.test(g.llm) && +g.mlen > 512 && g.plat !== "local") warn.push("Qwen3-4B trên T4: giữ max_length ≤ 512, batch 1–2; xem Máy tính VRAM.");
  if (g.task === "llm" && !g.q4 && g.plat !== "local") warn.push("Không lượng tử hoá trên T4: mô hình 1.7B fp16 vẫn có thể vừa, 4B thì khó.");
  if (g.lr && !isFinite(+g.lr)) warn.push("Learning rate không hợp lệ.");
  o.innerHTML = `<div class="card"><div class="stats sm"><div><b>${eff}</b><small>batch hiệu dụng</small></div><div><b>${g.lr || GLR[g.task]}</b><small>learning rate</small></div><div><b>${genFile(g)}</b><small>tên file gợi ý</small></div></div>
  ${warn.length ? `<ul class="warns">${warn.map(w => `<li class="warn">${esc(w)}</li>`).join("")}</ul>` : ""}
  <h4>1. Cài thư viện</h4><pre class="code sm">${g.plat === "local" ? "" : "!"}${esc(genPip(g))}</pre>
  <h4>2. Script</h4><div class="stagebtn" style="justify-content:flex-start;margin:0 0 6px"><button class="btn sm acc" data-act="gcopy">📋 Chép script</button><button class="btn sm ghost" data-act="gdl">⬇ Tải ${genFile(g)}</button></div><pre class="code sm gcode">${esc(code)}</pre>
  <h4>3. Trước khi chạy thật</h4><ul class="tips"><li>Chạy với 1 epoch và một phần nhỏ dữ liệu để chắc pipeline chạy hết (lưu, đánh giá, log).</li><li>Xem vài mẫu dữ liệu sau tiền xử lý${g.task === "txt" && g.seg ? " (đã tách từ chưa?)" : ""}.</li>${g.task === "img" ? `<li>Kiểm tra loss epoch đầu gần ln(số lớp). Dán <code>log.csv</code> vào <a href="#/doctor">Bác sĩ loss</a> sau khi chạy.</li>` : ""}<li>Chạy ít nhất 3 seed cho cấu hình cuối cùng; giữ tập test cho lần đánh giá cuối.</li>${g.task === "llm" ? "<li>Đánh giá bằng cách sinh câu trả lời trên test và chấm bằng metric của bài toán, so với mô hình gốc + prompt few-shot.</li>" : ""}</ul></div>`;
}
const gsave = () => put("gen", GN);

/* ================= dự án minh hoạ ================= */
const PJ_REPO = "https://github.com/leduchuy20/tu_hoc_h", PJ_PATH = "train_model/du_an_cnn";
const PJ_COLAB = `https://colab.research.google.com/github/leduchuy20/tu_hoc_h/blob/main/${PJ_PATH}/notebooks/du_an_cnn.ipynb`;
const PJ_CFG = [["smallcnn_scratch", "CNN nhỏ train từ đầu", "Baseline: mạng 0,4 triệu tham số, ảnh 64×64. Transfer learning phải hơn mốc này.", 4], ["resnet18_linear", "ResNet-18, chỉ train lớp cuối", "Đặc trưng ImageNet có sẵn dùng được tới đâu cho ảnh vệ tinh?", 11], ["resnet18_ft", "ResNet-18 fine-tune 2 giai đoạn", "Cấu hình chính: đóng băng 2 epoch rồi mở băng, LR backbone 3e-4, đầu 3e-3, warmup + cosine.", 11], ["resnet18_ft_noaug", "Như trên, tắt augmentation", "Ablation: chỉ đổi đúng một yếu tố để đo tác dụng của lật / xoay ảnh.", 6]];
const PJ_STEPS = [
  ["Mở notebook, bật GPU, lấy code", "Colab: Runtime → Change runtime type → T4 GPU (Kaggle: Accelerator GPU, Internet On). Chạy các ô phần 0. Muốn thử nhanh toàn bộ pipeline trước: đặt QUICK = True.", "GPU có phải T4 không, và code đã chọn fp16?", [[1, "Bài 2"]]],
  ["Nhìn dữ liệu và chạy các phép thử nhanh", "!python scripts/sanity_check.py --config configs/resnet18_ft.yaml", "Nhãn có khớp ảnh không? Loss khởi tạo có gần ln(10) ≈ 2,30 không? Overfit một batch có về gần 0 không? Có cảnh báo ảnh trùng giữa các tập không?", [[2, "Bài 3"], [9, "Bài 10"]]],
  ["Baseline: CNN nhỏ train từ đầu", "!python -m cnnproj.train --config configs/smallcnn_scratch.yaml", "Ghi lại val macro-F1 tốt nhất và epoch đạt được.", [[5, "Bài 6"]]],
  ["Linear probe ResNet-18", "!python -m cnnproj.train --config configs/resnet18_linear.yaml", "Đặc trưng ImageNet đóng băng hơn hay kém baseline train từ đầu? Vì sao có thể như vậy với ảnh vệ tinh?", [[11, "Bài 12"]]],
  ["Fine-tune ResNet-18 và đọc đường cong", "!python -m cnnproj.train --config configs/resnet18_ft.yaml", "Dán runs/resnet18_ft_s42/log.csv vào Bác sĩ đường cong loss. Có dấu hiệu overfit không? Bước nhảy khi mở băng ở epoch 2 trông thế nào?", [[11, "Bài 12"], [6, "Bài 7"], ["doctor", "Bác sĩ loss"]]],
  ["Thêm seed và ablation", "for seed in [43, 44]:\n    !python -m cnnproj.train --config configs/resnet18_ft.yaml --set train.seed={seed}\n!python -m cnnproj.train --config configs/resnet18_ft_noaug.yaml", "Độ dao động giữa các seed lớn cỡ nào so với chênh lệch giữa các cấu hình?", [[10, "Bài 11"]]],
  ["Đánh giá test và phân tích lỗi", "!python -m cnnproj.evaluate --run runs/resnet18_ft_s42 --split test", "Lớp nào hay bị nhầm với nhau? Ảnh sai mà mô hình rất tự tin có gì đặc biệt? Có nhãn nào có vẻ sai?", [[5, "Bài 6"]]],
  ["Bảng kết quả và báo cáo", "!python scripts/summarize.py", "Điền bảng bên dưới (hoặc dán runs_all.csv), rồi viết 1 trang báo cáo theo khung mẫu.", [[15, "Bài 16"]]]
];
let PR = Object.assign({ steps: {}, res: {} }, get("proj", {}));
const PJ_SEEDS = [42, 43, 44];
const pjDone = () => Object.values(PR.steps).filter(Boolean).length;
const msd = a => { const v = a.filter(x => isFinite(x)); if (!v.length) return null; const m = v.reduce((s, x) => s + x, 0) / v.length; const sd = v.length > 1 ? Math.sqrt(v.reduce((s, x) => s + (x - m) ** 2, 0) / (v.length - 1)) : null; return { m, sd, n: v.length }; };
const fmtMS = r => r ? (r.sd == null ? r.m.toFixed(2) : `${r.m.toFixed(2)} ± ${r.sd.toFixed(2)}`) : "—";
function pjRow(c, k) { return PJ_SEEDS.map(s => parseFloat(((PR.res[c] || {})[s] || {})[k])); }
function renderProject() {
  return `<div class="view" style="max-width:1180px"><div class="kicker">🏗️ Dự án minh hoạ</div><h1 style="margin:.2em 0">Phân loại ảnh vệ tinh EuroSAT bằng CNN</h1>
  <p class="lead">Một dự án thật, chạy trên Colab / Kaggle T4, đi đủ quy trình của khoá: dữ liệu → phép thử nhanh → baseline → transfer learning → nhiều seed → đánh giá test → phân tích lỗi → báo cáo. Có cả <b>project Python có cấu trúc</b> (để chạy bằng dòng lệnh, đưa lên GitHub) và <b>notebook</b> chạy từ trên xuống.</p>
  <div class="pjbtn"><a class="btn acc" href="${PJ_COLAB}" target="_blank" rel="noopener">▶ Mở notebook trên Colab</a><a class="btn ghost" href="du_an_cnn.zip" download>⬇ Tải project (.zip)</a><a class="btn ghost" href="${PJ_REPO}/tree/main/${PJ_PATH}" target="_blank" rel="noopener">📂 Xem code trên GitHub</a></div>
  <p class="hint">Link Colab và GitHub hoạt động sau khi thư mục <code>${PJ_PATH}</code> đã được đẩy lên repo. Kaggle: tải notebook trong file zip rồi “File → Import Notebook”.</p>
  <div class="overall">Tiến độ dự án: <b>${pjDone()}/${PJ_STEPS.length}</b> bước<div class="bar"><i style="width:${pjDone() / PJ_STEPS.length * 100}%"></i></div></div>
  <h3>Dữ liệu</h3>
  <div class="grid2"><div class="card"><h4>🛰️ EuroSAT (bản RGB)</h4><ul><li>27.000 ảnh vệ tinh Sentinel-2, 64×64 pixel, 10 lớp sử dụng đất: rừng, sông, biển/hồ, khu dân cư, khu công nghiệp, đường cao tốc, đồng cỏ, cánh đồng hằng năm, cây lâu năm, thảm thực vật.</li><li>torchvision tự tải (khoảng 90 MB).</li><li>Project chia 70 / 15 / 15 có stratify, lưu cách chia vào <code>splits/</code> để mọi mô hình dùng chung.</li></ul></div>
  <div class="card"><h4>📌 Mốc tham chiếu</h4><p>Bài báo gốc (Helber và cộng sự, 2019) báo cáo <b>98,57%</b> độ chính xác với ResNet-50 trên bản RGB, theo cách chia dữ liệu của họ. Dùng để biết mình đang ở đâu, không phải đáp án phải đạt đúng.</p><p class="hint" style="margin:0">Vì sao chọn bộ này: ảnh vệ tinh <b>khác</b> ảnh ImageNet, nên câu hỏi “đóng băng hay fine-tune?” thật sự có ý nghĩa; ảnh nhỏ nên train nhanh trên T4.</p></div></div>
  <h3>Bốn thí nghiệm</h3>
  <table class="tbl"><tr><th>Cấu hình</th><th>Mô hình</th><th>Trả lời câu hỏi</th><th>Liên quan</th></tr>${PJ_CFG.map(c => `<tr><td><code>${c[0]}</code></td><td>${c[1]}</td><td>${c[2]}</td><td><a href="#/l/${c[3]}">Bài ${c[3] + 1}</a></td></tr>`).join("")}</table>
  <h3>Cấu trúc project</h3>
  <pre class="code sm">du_an_cnn/
├── configs/            cấu hình YAML cho từng thí nghiệm (+ my_folder.yaml cho dữ liệu của bạn)
├── src/cnnproj/
│   ├── config.py       đọc YAML, ghi đè bằng --set khoá=giá_trị
│   ├── data.py         tải dữ liệu, chia tập stratify, kiểm tra ảnh trùng giữa các tập, augmentation
│   ├── models.py       SmallCNN, ResNet / EfficientNet / ConvNeXt (torchvision)
│   ├── engine.py       vòng lặp train / eval, mixed precision (T4 → fp16), seed
│   ├── train.py        log.csv, best.pt, last.pt (chạy tiếp khi bị ngắt), early stopping
│   └── evaluate.py     báo cáo, ma trận nhầm lẫn, lưới ảnh bị đoán sai
├── scripts/            sanity_check.py · summarize.py · run_all.sh
├── tests/              pytest trên dữ liệu giả (chạy được trên CPU)
└── notebooks/du_an_cnn.ipynb</pre>
  <h3>Tám bước</h3><div id="pjsteps"></div>
  <h3>Bảng kết quả</h3>
  <p>Điền <b>macro-F1 (%)</b> của từng seed, hoặc dán nội dung file <code>runs/runs_all.csv</code> (do <code>scripts/summarize.py</code> tạo) để tự điền. Bảng tự tính trung bình ± độ lệch chuẩn và nhận xét.</p>
  <div class="card"><div class="xkwrap"><table class="tbl pjres"><tr><th rowspan="2">Cấu hình</th><th colspan="3">Val macro-F1 (%)</th><th colspan="3">Test macro-F1 (%)</th><th rowspan="2">Val TB ± ĐLC</th><th rowspan="2">Test TB ± ĐLC</th></tr><tr>${PJ_SEEDS.map(s => `<th>s${s}</th>`).join("")}${PJ_SEEDS.map(s => `<th>s${s}</th>`).join("")}</tr>
  ${PJ_CFG.map(c => `<tr><td><code>${c[0]}</code></td>${["val", "test"].map(k => PJ_SEEDS.map(s => `<td><input type="number" step="0.01" min="0" max="100" data-pr="${c[0]}|${s}|${k}" value="${esc(((PR.res[c[0]] || {})[s] || {})[k] ?? "")}" aria-label="${c[0]} seed ${s} ${k}"></td>`).join("")).join("")}<td data-pm="${c[0]}|val"></td><td data-pm="${c[0]}|test"></td></tr>`).join("")}</table></div>
  <details style="margin-top:10px"><summary>📋 Dán runs_all.csv để tự điền</summary><textarea class="feyn" id="pjcsv" placeholder="name,arch,seed,best_val_f1,..."></textarea><button class="btn sm ghost" data-act="pjparse" style="margin-top:6px">Điền vào bảng</button></details>
  <div id="pjnote"></div><div class="stagebtn" style="justify-content:flex-start"><button class="btn sm ghost" data-act="pjmd">📋 Chép bảng Markdown</button><button class="btn sm ghost" data-act="pjclr">↺ Xoá bảng</button></div></div>
  <h3>Khung báo cáo một trang</h3><div id="pjreport"></div>
  <h3>Đi tiếp</h3>
  <div class="grid2"><div class="card"><h4>🔬 Bài tập mở rộng</h4><ul><li><code>--set data.img_size=64</code> so với 224: độ phân giải ảnh ảnh hưởng thế nào tới mô hình pretrained?</li><li><code>--set model.arch=efficientnet_b0</code> hoặc <code>convnext_tiny</code>.</li><li>Giảm dữ liệu train (vd <code>data.split=[0.1,0.45,0.45]</code>): pretrained giúp nhiều hơn khi ít dữ liệu?</li><li>Dò learning rate: 1e-4, 3e-4, 1e-3 cho fine-tune.</li></ul></div>
  <div class="card"><h4>🧬 Dùng dữ liệu của bạn</h4><p>Đặt ảnh dạng <code>my_images/&lt;lớp&gt;/*.png</code> và sửa <code>configs/my_folder.yaml</code>. Mẫu đã <b>tắt lật / xoay</b> (ảnh hoá file nhị phân có cấu trúc theo hàng byte), bật <b>trọng số lớp</b> và <b>kiểm tra ảnh trùng</b> giữa các tập. Các biến thể gần giống của cùng một mẫu gốc không bị bắt bởi kiểm tra trùng tuyệt đối: hãy cân nhắc chia theo nhóm.</p></div></div></div>`;
}
function drawPjSteps() {
  const o = $("#pjsteps"); if (!o) return;
  o.innerHTML = `<ol class="pjs">${PJ_STEPS.map((s, i) => `<li class="${PR.steps[i] ? "done" : ""}"><label class="chk"><input type="checkbox" data-ps="${i}" ${PR.steps[i] ? "checked" : ""}> <b>${s[0]}</b></label>
  <pre class="code sm">${esc(s[1])}</pre><p class="hint" style="margin:4px 0">🤔 ${esc(s[2])}</p><div class="tlinks" style="margin:0">${s[3].map(l => typeof l[0] === "number" ? `<a href="#/l/${l[0]}">📖 ${l[1]}</a>` : `<a href="#/${l[0]}">🩺 ${l[1]}</a>`).join("")}</div></li>`).join("")}</ol>`;
}
function pjTable() {
  const rows = PJ_CFG.map(c => ({ c: c[0], v: msd(pjRow(c[0], "val")), t: msd(pjRow(c[0], "test")) }));
  return rows;
}
function drawPjRes() {
  const R = pjTable();
  R.forEach(r => { const a = $(`[data-pm="${r.c}|val"]`), b = $(`[data-pm="${r.c}|test"]`); if (a) a.textContent = fmtMS(r.v); if (b) b.textContent = fmtMS(r.t); });
  const by = Object.fromEntries(R.map(r => [r.c, r])), N = [];
  const cmp = (a, b, what) => { const A = by[a].v, B = by[b].v; if (!A || !B) return; const d = A.m - B.m, noise = Math.max(A.sd || 0, B.sd || 0); const sure = A.n >= 3 && B.n >= 3; N.push(`${what}: <b>${d >= 0 ? "+" : ""}${d.toFixed(2)}</b> điểm val macro-F1${noise ? ` (độ lệch chuẩn giữa các seed tới ${noise.toFixed(2)})` : ""}. ${!sure ? "Cần đủ 3 seed mỗi bên để kết luận." : Math.abs(d) > 2 * noise ? "Chênh lệch lớn hơn nhiều so với dao động giữa các seed: khá tin cậy." : "Chênh lệch không lớn hơn rõ so với dao động giữa các seed: chưa nên kết luận."}`); };
  cmp("resnet18_ft", "smallcnn_scratch", "Fine-tune so với baseline");
  cmp("resnet18_ft", "resnet18_linear", "Fine-tune so với linear probe");
  cmp("resnet18_ft", "resnet18_ft_noaug", "Có augmentation so với không");
  const ft = by.resnet18_ft;
  if (ft.v && ft.t && Math.abs(ft.v.m - ft.t.m) > 3) N.push(`Val và test của cấu hình chính lệch ${Math.abs(ft.v.m - ft.t.m).toFixed(1)} điểm: kiểm tra lại cách chia tập và xem có chọn siêu tham số dựa trên test không.`);
  $("#pjnote").innerHTML = N.length ? `<ul class="warns" style="margin-top:10px">${N.map(n => `<li class="info">${n}</li>`).join("")}</ul>` : `<p class="hint" style="margin-top:10px">Điền vài con số để nhận nhận xét tự động.</p>`;
  const rep = `# Phân loại ảnh vệ tinh EuroSAT bằng CNN

## 1. Bài toán và dữ liệu
EuroSAT RGB: 27.000 ảnh 64×64, 10 lớp. Chia train / val / test = 70 / 15 / 15 có stratify (split_seed = 42), dùng chung cho mọi mô hình. Kiểm tra ảnh trùng giữa các tập: [kết quả].

## 2. Phương pháp
- Baseline: CNN nhỏ train từ đầu (0,39M tham số), ảnh 64×64.
- ResNet-18 pretrained ImageNet, ảnh 128×128: (a) linear probe, (b) fine-tune 2 giai đoạn (2 epoch đóng băng, LR backbone 3e-4, đầu 3e-3, AdamW, warmup + cosine, label smoothing 0,1, early stopping theo val macro-F1).
- Augmentation: lật ngang, lật dọc, xoay 90°. Ablation: tắt augmentation.
- Mỗi cấu hình 3 seed (42, 43, 44); mixed precision fp16 trên [GPU].

## 3. Kết quả (macro-F1 %, trung bình ± độ lệch chuẩn qua các seed)
${pjMarkdown()}

## 4. Phân tích
- Transfer learning so với baseline: [..]
- Linear probe so với fine-tune: [..] (gợi ý: ảnh vệ tinh khác ảnh ImageNet)
- Tác dụng của augmentation: [..]
- Lỗi hay gặp (ma trận nhầm lẫn, ảnh sai tự tin nhất): [..]

## 5. Giới hạn và hướng tiếp
[..]`;
  $("#pjreport").innerHTML = prBox(rep) + prBox(`Đây là báo cáo dự án train mô hình của tôi:
[dán báo cáo]
Hãy phản biện như giảng viên hướng dẫn: kết luận nào chưa được số liệu ủng hộ (chú ý độ lệch giữa các seed), phần phương pháp còn thiếu chi tiết gì để người khác tái lập, và đề xuất 2 thí nghiệm bổ sung đáng làm nhất. Không viết lại báo cáo.`);
  mountPR($("#pjreport"));
}
function pjMarkdown() {
  const R = pjTable();
  return "| Cấu hình | Val macro-F1 | Test macro-F1 | Số seed |\n|---|---|---|---|\n" + R.map(r => `| ${r.c} | ${fmtMS(r.v)} | ${fmtMS(r.t)} | ${r.v ? r.v.n : 0} |`).join("\n");
}
function pjParse(t) {
  const L = t.trim().split(/\r?\n/).filter(Boolean); if (L.length < 2) return 0;
  const H = L[0].split(",").map(x => x.trim()), iN = H.indexOf("name"), iS = H.indexOf("seed"), iV = H.indexOf("best_val_f1"), iT = H.indexOf("test_f1");
  if (iN < 0 || iS < 0 || iV < 0) return 0; let n = 0;
  L.slice(1).forEach(l => { const c = l.split(","), name = c[iN], seed = +c[iS]; if (!PJ_CFG.some(x => x[0] === name) || !PJ_SEEDS.includes(seed)) return; const cell = ((PR.res[name] = PR.res[name] || {})[seed] = (PR.res[name] || {})[seed] || {}); const pct = v => { v = parseFloat(v); return isFinite(v) ? +(v <= 1 ? v * 100 : v).toFixed(2) : ""; }; cell.val = pct(c[iV]); if (iT >= 0 && c[iT] !== "") cell.test = pct(c[iT]); n++; });
  return n;
}

/* ================= dự án OCR ================= */
const OC_PATH = "train_model/du_an_ocr";
const OC_COLAB = `https://colab.research.google.com/github/leduchuy20/tu_hoc_h/blob/main/${OC_PATH}/notebooks/du_an_ocr.ipynb`;
const OC_CFG = [["crnn_base", "Cấu hình chính", "CRNN 2,1 triệu tham số, 18 họ font, ảnh train có augmentation."], ["crnn_noaug", "Tắt augmentation", "Ảnh train sạch. Val / test vẫn “bẩn” như ảnh thật."], ["crnn_fewfonts", "Chỉ 2 họ font DejaVu", "Như khi không tải thêm font: thiếu đa dạng nét chữ."], ["crnn_nolstm", "Bỏ BiLSTM", "Mỗi cột tự đoán, không có ngữ cảnh trái / phải."]];
const OC_STEPS = [
  { t: "Chuẩn bị: GPU, code và font", cmd: "pip install -e .\npython scripts/get_fonts.py      # ~20 font có tiếng Việt (SIL OFL)\npython -m pytest -q             # 6 kiểm thử, vài giây trên CPU",
    why: `<p>Ở dự án này, dữ liệu được <b>vẽ ra bằng font</b>, nên font chính là nguồn dữ liệu: chỉ có 2–3 font thì mô hình “thuộc” đúng vài nét chữ đó và đọc kém mọi font khác. Script tải khoảng 20 font từ kho Google Fonts (giấy phép SIL OFL, được phép dùng lại).</p><p><b>5 họ font được giữ riêng cho tập test</b> (Lora, Merriweather, Literata, Playfair Display, Patrick Hand), mô hình không bao giờ thấy chúng khi train. Lý do giống <a href="#/l/2">chia tập theo nhóm ở Bài 3</a>: test bằng font đã thấy chỉ đo được “đọc lại chữ quen”, không đo được khả năng đọc chữ lạ, thứ mà ảnh thật luôn có. Việc chia làm <b>theo họ font</b>: DejaVu Sans và DejaVu Sans Bold không được nằm ở hai phía.</p><p>Chạy pytest trước để chắc code chạy đúng trên máy bạn rồi mới bắt đầu dùng GPU.</p>`,
    chk: "Dòng in ra có dạng “Font train: 18 họ (25 file) | font test riêng: [Literata, Lora, …]” và pytest báo 6 passed.", links: [[1, "Bài 2"], [2, "Bài 3"]] },
  { t: "Chốt bộ ký tự và chuẩn hoá Unicode", cmd: "python -c \"from ocrproj.charset import Charset; c = Charset(); print(len(c.chars), 'ký tự +1 blank'); print(c.chars)\"",
    why: `<p>Mô hình phân loại <b>mỗi bước thời gian</b> vào một trong 221 lớp: 220 ký tự (93 chữ thường gồm 72 nguyên âm có thanh, đ và chữ Latin; 93 chữ hoa; 10 chữ số; 24 dấu câu) cộng 1 lớp đặc biệt <b>blank</b> mà CTC cần (bước 5).</p><p>Mỗi chữ có dấu là <b>một</b> lớp, viết ở dạng Unicode <b>NFC</b>. Cùng chữ “ế” có thể lưu thành 1 ký tự (NFC) hoặc 3 ký tự (NFD: e + dấu mũ + dấu sắc); nhìn giống hệt nhưng so sánh, đếm độ dài, tính CER đều khác. Văn bản copy từ PDF, web hay gõ trên macOS rất hay ở dạng NFD hoặc trộn lẫn. Nếu nhãn trộn hai dạng, mô hình phải học hai đáp án cho cùng một hình. Vì vậy chuẩn hoá <b>cả nhãn train, nhãn test và đầu ra</b> trước khi chấm.</p><p>Có thể chọn cách khác: tách thanh điệu thành ký tự riêng (ít lớp hơn, mỗi lớp nhiều dữ liệu hơn). Đổi lại, dấu nằm cùng cột với chữ nên CTC phải nhả 2–3 ký hiệu trên cùng một vùng ảnh. Với CRNN, mỗi chữ một lớp đơn giản và hợp hơn.</p>`,
    wg: "nfc", chk: "Gõ thử vào ô dưới: cùng một chữ ở hai dạng có bằng nhau không?", links: [[12, "Bài 13"], ["glossary/unicode-normalization", "Chuẩn hoá Unicode"]] },
  { t: "Sinh dữ liệu tổng hợp và NHÌN nó", cmd: "python -m ocrproj.make_data --config configs/crnn_base.yaml\n# → data/val (2.000 dòng, font train), data/test (2.000 dòng, font giữ riêng), data/preview_*.png",
    why: `<p><b>Vì sao tự sinh?</b> Không có sẵn bộ dữ liệu dòng chữ in tiếng Việt lớn, sạch, giấy phép rõ ràng. Tự vẽ thì nhãn đúng tuyệt đối, số lượng vô hạn, điều khiển được độ khó. Cái giá là <b>khoảng cách với ảnh thật</b> (domain gap): bước 7 đo đúng điều này.</p>
    <p><b>Văn bản</b> trộn ba nguồn: ghép từ thông dụng theo mẫu câu (giống văn bản thật); <b>âm tiết giả</b> ghép phụ âm đầu + vần + thanh (phủ đều mọi chữ có dấu, kể cả chữ hiếm như ỹ, ẳ, ỡ mà văn bản thật ít có, và không để mô hình đoán chữ theo từ quen thay vì nhìn ảnh); số, ngày, tiền, mã số, email. 20.000 dòng sinh ra phủ đủ 220 ký tự.</p>
    <p><b>Làm bẩn ảnh</b> (augmentation): nghiêng, xoay ±2°, mờ, nhiễu, nén JPEG, thu nhỏ rồi phóng lại (giả độ phân giải thấp), nền loang, đường kẻ dòng, 8% chữ sáng trên nền tối. Ảnh vẽ bằng máy sạch tuyệt đối; train chỉ trên ảnh sạch thì mô hình dựa vào những chi tiết chỉ ảnh sạch mới có.</p>
    <p><b>Khung dọc cố định theo font</b>: mỗi font lấy chiều cao từ chữ cao nhất (Ẩ, Ỗ) tới chữ thấp nhất (g, y), rồi đưa ảnh về cao 32 pixel, <b>giữ tỉ lệ</b>. Nếu canh theo hộp bao của từng câu thì câu “aaa” bị phóng to gấp đôi câu “Ẩ”, cỡ chữ nhảy lung tung giữa các mẫu.</p>
    <p><b>Train vẽ mới mỗi epoch, val / test cố định trên đĩa</b>: mô hình không bao giờ thấy lại cùng một ảnh train nên khó học vẹt; còn val / test là “đề thi chung” cho mọi cấu hình.</p>`,
    chk: "Mở data/preview_val.png và preview_test.png: chữ có khớp nhãn không, dấu phía trên chữ hoa có bị cắt không, ảnh có “bẩn” giống ảnh chụp / scan không?", links: [[2, "Bài 3"], [6, "Bài 7"], ["glossary/synthetic-data", "Dữ liệu tổng hợp"]] },
  { t: "Phép thử nhanh trước khi tốn GPU", cmd: "python scripts/sanity_check.py --config configs/crnn_base.yaml",
    why: `<ul><li><b>Xem ảnh kèm nhãn</b> (sanity_samples.png): nhãn sai là lỗi đắt nhất vì không metric nào báo cho bạn.</li><li><b>Kiểm tra độ dài</b>: mô hình giảm chiều rộng 4 lần nên ảnh rộng W cho T = W/4 bước. CTC cần T ≥ số ký tự, cộng thêm một bước blank giữa hai ký tự giống nhau đứng liền (“oo”, “ll”). Ảnh quá hẹp thì không có cách căn nào hợp lệ, loss thành vô cùng; <code>zero_infinity=True</code> sẽ lặng lẽ bỏ qua mẫu đó, nghĩa là mô hình không bao giờ học được những dòng như vậy. Script in tỉ lệ T / số bước cần.</li><li><b>Overfit 1 batch</b>: tắt dropout và weight decay (ở đây ta <i>muốn</i> mô hình học thuộc), cho nó học đi học lại 16 dòng trong 500 bước. Không thuộc nổi 16 dòng thì lỗi nằm ở pipeline (nhãn lệch ảnh, sai độ dài, sai giải mã), có thêm dữ liệu cũng vô ích.</li></ul>`,
    chk: "Tỉ lệ T / số bước cần thấp nhất phải > 1 (khi soạn khoá: thấp nhất 1,62×, trung vị 2,89×, 0/400 ảnh không đủ bước). Overfit: loss về gần 0 và đọc đúng ít nhất 12/16 dòng (khi soạn khoá: loss 14,2 → 0,02, đọc đúng 16/16; với 300 bước thì mới đúng 1/16, nên đừng vội kết luận khi bước quá ít).", links: [[9, "Bài 10"], ["glossary/overfit-one-batch", "Học thuộc một batch"]] },
  { t: "Hiểu mô hình: CRNN + CTC", cmd: "python -c \"import torch; from ocrproj.model import CRNN; print(CRNN(221)(torch.zeros(1, 1, 32, 200)).shape)\"\n# → torch.Size([50, 1, 221]): ảnh rộng 200 pixel → 50 bước, mỗi bước 221 điểm số (220 ký tự + blank)",
    why: `<p>Đường đi của dữ liệu: ảnh 1×32×W → <b>CNN</b> → 256×1×(W/4) → xem như chuỗi T = W/4 vector → <b>BiLSTM</b> 2 lớp → lớp tuyến tính → T×221 logits.</p><ul>
    <li><b>CNN gom hết chiều cao nhưng chỉ giảm chiều rộng 4 lần</b> (hai lần gộp 2×2, hai lần chỉ gộp theo chiều cao): mỗi bước nhìn một dải dọc rộng khoảng 4 pixel. Dấu tiếng Việt nằm trên / dưới chữ cái, cùng cột, nên CNN thấy chữ và dấu cùng lúc. Giảm chiều rộng nhiều hơn thì T có thể nhỏ hơn số ký tự.</li>
    <li><b>BiLSTM</b> cho mỗi bước biết cả bên trái lẫn bên phải: phân biệt l / I / 1, nối các mảnh của chữ rộng như m, W, và dấu bị lệch sang cột bên cạnh. Bước 8 đo nó giúp bao nhiêu.</li>
    <li><b>CTC</b>: ta chỉ có ảnh và chuỗi đáp án, không biết ký tự nào nằm ở cột nào; gán nhãn từng cột bằng tay là không thể. CTC thêm lớp <b>blank</b> và cộng xác suất của <b>mọi</b> cách gán nhãn cho T bước mà sau khi gộp ký tự lặp liền nhau rồi bỏ blank ra đúng đáp án. Thử ở ô bên dưới.</li>
    <li><b>Giải mã tham lam</b>: lấy lớp có xác suất cao nhất ở mỗi bước, gộp lặp, bỏ blank. Đơn giản, nhanh, đủ tốt khi không dùng mô hình ngôn ngữ.</li></ul>`,
    wg: "ctc", chk: "Vì sao muốn ra “ll” thì giữa hai chữ l phải có ít nhất một blank?", links: [[17, "Bài 18"], [16, "Bài 17"], ["glossary/ctc-loss", "CTC"], ["glossary/crnn", "CRNN"]] },
  { t: "Train cấu hình chính và đọc đường cong", cmd: "python -m ocrproj.train --config configs/crnn_base.yaml\n# phiên bị ngắt: chạy lại đúng lệnh này, tự tiếp tục từ last.pt",
    why: `<ul><li><b>AdamW + OneCycle</b> (tăng learning rate trong 10% đầu rồi giảm dần): đầu train CTC dễ dao động, warmup giúp ổn định.</li>
    <li><b>Cắt gradient ở 5</b>: LSTM thỉnh thoảng có gradient rất lớn; một bước nhảy quá đà có thể làm hỏng cả quá trình.</li>
    <li><b>fp16 cho CNN / LSTM, nhưng CTC tính ở float32</b>: CTC cộng xác suất của rất nhiều đường đi, toàn số cực nhỏ; ở fp16 dễ tràn dưới thành 0 hoặc mất chính xác.</li>
    <li><b>Chọn checkpoint theo CER val</b>, không theo loss: thứ ta cần là đọc đúng.</li>
    <li><b>Đừng hoảng ở đầu</b>: mấy trăm bước đầu mô hình thường chỉ in ra chuỗi rỗng, CER 100%. Đó là giai đoạn nó học đoán blank ở mọi nơi (cách nhanh nhất để giảm loss) trước khi bắt đầu nhả ra ký tự. Lần chạy thật khi soạn khoá: epoch 0 đọc “170.000 đồng” thành chuỗi rỗng, epoch 1 thành “M ”, epoch 2 thành “00 đng”, tới cuối thì đọc đúng.</li>
    <li><b>Val loss có thể thấp hơn train loss</b>: train có dropout và luôn là ảnh mới, val cùng kiểu dữ liệu. Khoảng cách đáng lo nằm ở val ↔ test / ảnh thật (bước 7).</li></ul>`,
    chk: "Dán runs/crnn_base_s42/log.csv vào Bác sĩ đường cong loss. CER val có giảm đều không, dừng ở đâu?", links: [[7, "Bài 8"], [8, "Bài 9"], ["doctor", "Bác sĩ loss"]] },
  { t: "Đánh giá trên 3 tập và phân tích lỗi", cmd: "python -m ocrproj.evaluate --run runs/crnn_base_s42 --split val\npython -m ocrproj.evaluate --run runs/crnn_base_s42 --split test\npython -m ocrproj.evaluate --run runs/crnn_base_s42 --split samples/web_lines",
    why: `<p><b>Ba tập, ba câu hỏi:</b> <b>val</b> (font đã thấy): mô hình có học được không? <b>test</b> (5 họ font chưa thấy): có tổng quát sang nét chữ lạ không? <b>web_lines</b> (90 dòng chụp từ trình duyệt với 4 font khác, công cụ vẽ chữ khác hẳn): dữ liệu tự vẽ cách ảnh không do mình vẽ bao xa?</p>
    <p><b>Vì sao CER thay vì accuracy?</b> Một dòng 30 ký tự sai đúng một dấu thì “đúng cả dòng” = 0 nhưng CER chỉ 3%. CER cho biết mô hình gần đúng tới đâu và so sánh được giữa các mô hình.</p>
    <p>Script còn in <b>CER khi bỏ dấu</b> (phần chênh với CER là lỗi do dấu: đúng chữ gốc, sai thanh / dấu phụ), <b>CER theo từng font</b>, <b>các cặp ký tự hay nhầm</b> và ảnh các dòng sai nặng nhất. Mở ảnh đó ra xem: đôi khi chính nhãn sai, hoặc ảnh khó tới mức người cũng đọc nhầm.</p>`,
    wg: "cer", chk: "Font test nào khó nhất? Bao nhiêu phần trăm lỗi là lỗi dấu? Nhầm nhiều nhất là cặp nào?", links: [[5, "Bài 6"], [19, "Bài 20"], ["glossary/cer-wer", "CER / WER"]] },
  { t: "Ablation: mỗi lần chỉ đổi một thứ", cmd: "python -m ocrproj.train --config configs/crnn_noaug.yaml      # ảnh train sạch\npython -m ocrproj.train --config configs/crnn_fewfonts.yaml   # chỉ 2 họ font DejaVu\npython -m ocrproj.train --config configs/crnn_nolstm.yaml     # bỏ BiLSTM\n# rồi chạy evaluate --split test và --split samples/web_lines cho từng run",
    why: `<p>Mỗi cấu hình giữ nguyên mọi thứ, chỉ đổi đúng <b>một</b> yếu tố, nên chênh lệch CER trả lời đúng một câu hỏi: augmentation giúp bao nhiêu, đa dạng font quan trọng thế nào, ngữ cảnh hai chiều đáng bao nhiêu. Đổi hai thứ cùng lúc thì không biết công của cái nào.</p><p>Để ý <b>tập nào</b> chênh: tắt augmentation có thể chẳng hại gì trên web_lines (ảnh chụp màn hình vốn sạch) nhưng hại rõ trên test (ảnh “bẩn”). Mỗi cấu hình chỉ chạy 1 seed vì OCR tốn thời gian: chênh lệch dưới khoảng 0,5 điểm CER thì nên chạy thêm seed trước khi kết luận (<a href="#/l/10">Bài 11</a>).</p>`,
    chk: "Điền bảng kết quả bên dưới. Ablation nào làm CER test tăng nhiều nhất?", links: [[10, "Bài 11"], ["glossary/ablation", "Ablation"]] },
  { t: "Dùng mô hình: đọc cả trang và làm tập test thật", cmd: "python -m ocrproj.predict --run runs/crnn_base_s42 --page samples/trang_mau.png\npython -m ocrproj.predict --run runs/crnn_base_s42 --page anh_cua_ban.jpg --save-lines data/real\n# sửa nhãn trong data/real/labels.tsv rồi: python -m ocrproj.evaluate --run runs/crnn_base_s42 --split data/real",
    why: `<p>Mô hình chỉ đọc <b>một dòng đã cắt sẵn</b> (text recognition). Muốn đọc cả trang phải tìm các dòng trước (text detection). Với trang scan / chụp thẳng, một cột chữ, cách cổ điển là đủ: cộng độ đậm theo từng hàng pixel, khoảng trống giữa hai dòng có tổng gần 0. Ảnh ngoài đời (biển hiệu, chữ xiên, nhiều cột) cần một mô hình phát hiện vùng chữ riêng như DBNet hay CRAFT.</p><p><b>Tập test thật đầu tiên của bạn:</b> <code>--save-lines</code> lưu từng dòng kèm <b>nhãn nháp</b> (chính là dự đoán của mô hình). Sửa lại nhãn nháp nhanh hơn nhiều so với gõ từ đầu. Vài chục dòng chụp từ đúng loại tài liệu bạn cần đọc là con số duy nhất nói mô hình dùng được cho việc của bạn hay chưa.</p>`,
    chk: "Mô hình sai nhiều ở đâu trên ảnh thật: tách dòng sai, dấu, hay chữ cái? Sửa nhãn nháp có nhanh hơn gõ tay không?", links: [["glossary/text-detection", "Phát hiện vùng chữ"]] },
  { t: "Tổng kết, so với mô hình có sẵn, viết báo cáo", cmd: "python scripts/summarize.py                 # → runs/runs_all.csv, dán vào bảng bên dưới\n# tuỳ chọn: mốc so sánh là VietOCR (mô hình train trên chữ thật)\npip install --no-deps vietocr && pip install einops gdown\npython scripts/compare_vietocr.py --split samples/web_lines --n 90",
    why: `<p>Một mô hình đã train trên lượng lớn chữ thật (VietOCR) là <b>mốc trần</b>: biết mình còn cách bao xa và lỗi nào do thiếu dữ liệu thật chứ không do kiến trúc. Cài <code>--no-deps</code> vì gói này ghim phiên bản cũ của Pillow / albumentations, cài thường sẽ làm hỏng môi trường Colab. (Script so sánh chưa được chạy thử khi soạn khoá vì không tải được trọng số; nếu thư viện đổi giao diện, xem README của vietocr.)</p><p>Báo cáo nên nói rõ dữ liệu là tổng hợp, font nào giữ riêng, và kết quả trên ảnh không do mình vẽ, vì đó mới là con số người dùng quan tâm.</p>`,
    chk: "Điền bảng, chép khung báo cáo, nhờ AI phản biện như giảng viên.", links: [[15, "Bài 16"]] }
];
let OCR = Object.assign({ steps: {}, res: {} }, get("ocr", {}) || {});
const ocDone = () => Object.values(OCR.steps).filter(Boolean).length;
function renderOcr() {
  return `<div class="view" style="max-width:1180px"><div class="kicker">🔠 Dự án minh hoạ 2</div><h1 style="margin:.2em 0">Đọc dòng chữ in tiếng Việt (OCR) bằng CRNN + CTC</h1>
  <p class="lead">Dự án EuroSAT là bài toán <b>phân loại</b>: mỗi ảnh một nhãn. Ở đây là bài toán <b>chuỗi</b>: ảnh một dòng chữ → một chuỗi ký tự dài ngắn tuỳ ý, và không ai nói cho mô hình biết ký tự nào nằm ở cột pixel nào. Bạn sẽ tự sinh dữ liệu, train một CRNN từ đầu, rồi kiểm tra nó trên chữ chưa từng thấy. Mỗi bước bên dưới có phần <b>Làm gì</b> và <b>Vì sao làm vậy</b>.</p>
  <div class="pjbtn"><a class="btn acc" href="${OC_COLAB}" target="_blank" rel="noopener">▶ Mở notebook trên Colab</a><a class="btn ghost" href="du_an_ocr.zip" download>⬇ Tải project (.zip)</a><a class="btn ghost" href="${PJ_REPO}/tree/main/${OC_PATH}" target="_blank" rel="noopener">📂 Xem code trên GitHub</a></div>
  <p class="hint">Link Colab và GitHub hoạt động sau khi thư mục <code>${OC_PATH}</code> đã được đẩy lên repo. Không có GPU: dùng <code>configs/cpu_demo.yaml</code> (~45 phút trên CPU 2 nhân).</p>
  <div class="overall">Tiến độ dự án: <b>${ocDone()}/${OC_STEPS.length}</b> bước<div class="bar"><i style="width:${ocDone() / OC_STEPS.length * 100}%"></i></div></div>
  <h3>Bức tranh tổng thể</h3>
  <div class="ocflow"><div><b>📄 Trang ảnh</b><small>scan / chụp</small></div><i>→</i><div><b>✂️ Tách dòng</b><small>chiếu ngang (bước 9)</small></div><i>→</i><div class="on"><b>🧠 CRNN</b><small>ảnh 32×W → T×221 xác suất</small></div><i>→</i><div class="on"><b>🔗 Giải mã CTC</b><small>gộp lặp, bỏ blank</small></div><i>→</i><div><b>📝 Văn bản</b><small>chấm bằng CER</small></div></div>
  <p class="hint">Phần tô màu là phần bạn train. Dữ liệu train do chính bạn vẽ ra (bước 3), nên phần đánh giá trên chữ chưa thấy (bước 7) là phần quan trọng nhất.</p>
  <div class="grid2"><div class="card"><h4>🆚 Khác gì EuroSAT?</h4><div class="xkwrap"><table class="tbl sm"><tr><th></th><th>EuroSAT</th><th>OCR</th></tr><tr><td>Đầu ra</td><td>1 trong 10 lớp</td><td>chuỗi, dài tuỳ ý</td></tr><tr><td>Nhãn</td><td>có sẵn</td><td>tự sinh khi vẽ ảnh</td></tr><tr><td>Loss</td><td>cross-entropy</td><td>CTC</td></tr><tr><td>Metric</td><td>macro-F1</td><td>CER, WER</td></tr><tr><td>Mô hình</td><td>pretrained, fine-tune</td><td>train từ đầu</td></tr><tr><td>Rủi ro lớn nhất</td><td>rò rỉ giữa các tập</td><td>dữ liệu vẽ ≠ ảnh thật</td></tr></table></div></div>
  <div class="card"><h4>📦 Trong project</h4><pre class="code sm">du_an_ocr/
├── configs/      crnn_base · crnn_noaug · crnn_fewfonts
│                 crnn_nolstm · cpu_demo · quick
├── src/ocrproj/  charset · corpus · fonts · render · data
│                 model · metrics · engine · train
│                 make_data · evaluate · predict
├── scripts/      get_fonts · sanity_check · summarize
│                 compare_vietocr
├── samples/      web_lines/ (90 dòng có nhãn) · trang_mau.png
└── notebooks/du_an_ocr.ipynb</pre></div></div>
  <h3>Mười bước</h3><div id="ocsteps"></div>
  <h3>Kết quả tham khảo (chạy thật khi soạn khoá)</h3><div id="ocref"></div>
  <h3>Bảng kết quả của bạn</h3>
  <p>Điền <b>CER (%)</b> cho từng cấu hình, hoặc dán nội dung <code>runs/runs_all.csv</code> (do <code>scripts/summarize.py</code> tạo). CER càng thấp càng tốt.</p>
  <div class="card"><div class="xkwrap"><table class="tbl pjres"><tr><th>Cấu hình</th><th>Đổi gì</th><th>Val CER</th><th>Test CER<br><small>font chưa thấy</small></th><th>Web CER<br><small>ảnh trình duyệt</small></th></tr>
  ${OC_CFG.map(c => `<tr><td><code>${c[0]}</code></td><td>${c[1]}</td>${["val", "test", "web"].map(k => `<td><input type="number" step="0.01" min="0" max="300" data-or="${c[0]}|${k}" value="${esc((OCR.res[c[0]] || {})[k] ?? "")}" aria-label="${c[0]} ${k}"></td>`).join("")}</tr>`).join("")}</table></div>
  <details style="margin-top:10px"><summary>📋 Dán runs_all.csv để tự điền</summary><textarea class="feyn" id="occsv" placeholder="name,seed,best_val_cer,...,test_cer,web_cer"></textarea><button class="btn sm ghost" data-act="ocparse" style="margin-top:6px">Điền vào bảng</button></details>
  <div id="ocnote"></div><div class="stagebtn" style="justify-content:flex-start"><button class="btn sm ghost" data-act="ocmd">📋 Chép bảng Markdown</button><button class="btn sm ghost" data-act="occlr">↺ Xoá bảng</button></div></div>
  <h3>Khung báo cáo một trang</h3><div id="ocreport"></div>
  <h3>Đi tiếp</h3>
  <div class="grid2"><div class="card"><h4>🔬 Bài tập mở rộng</h4><ul><li><code>--set text.file=van_ban_cua_ban.txt</code>: trộn văn bản thật đúng lĩnh vực của bạn (hoá đơn, sách giáo khoa…) vào dữ liệu train.</li><li>Tăng chiều cao ảnh lên 48: dấu có bớt nhầm không, tốn thêm bao nhiêu thời gian?</li><li>Thay giải mã tham lam bằng beam search + danh sách từ tiếng Việt.</li><li>Fine-tune mô hình đã train trên vài trăm dòng thật (<code>data/real</code>) với learning rate nhỏ.</li></ul></div>
  <div class="card"><h4>⚠️ Giới hạn cần nói rõ</h4><ul><li>Chỉ chữ in, một dòng, chữ ngang. Chữ viết tay cần dữ liệu viết tay thật.</li><li>Tách dòng bằng chiếu ngang chỉ hợp với trang thẳng, một cột.</li><li>Dữ liệu tổng hợp không thay được ảnh thật: luôn báo cáo kết quả trên ảnh không do mình vẽ.</li></ul></div></div>
  <div class="card" style="margin-top:16px;border-left:4px solid #4338ca"><b>🚀 Bước tiếp theo: đưa mô hình này vào dùng thật.</b> Khoá <a href="../trien_khai/trien_khai.html">Triển khai mô hình</a> (12 bài) lấy đúng mô hình của dự án này, xuất ONNX, dựng API FastAPI và giao diện Gradio, viết test, đóng gói Docker, deploy Render / Hugging Face, đo tải và giám sát lệch dữ liệu.</div></div>`;
}
function drawOcSteps() {
  const o = $("#ocsteps"); if (!o) return;
  const lk = l => typeof l[0] === "number" ? `<a href="#/l/${l[0]}">📖 ${l[1]}</a>` : l[0].startsWith("glossary") ? `<a href="#/${l[0]}">📗 ${l[1]}</a>` : `<a href="#/${l[0]}">🩺 ${l[1]}</a>`;
  o.innerHTML = `<ol class="pjs ocs">${OC_STEPS.map((s, i) => `<li class="${OCR.steps[i] ? "done" : ""}"><label class="chk"><input type="checkbox" data-os="${i}" ${OCR.steps[i] ? "checked" : ""}> <b>Bước ${i + 1}. ${s.t}</b></label>
  <div class="ocwhat"><span class="octag">Làm gì</span><pre class="code sm">${esc(s.cmd)}</pre></div>
  <div class="ocwhy"><span class="octag why">Vì sao làm vậy</span>${s.why}</div>${s.wg ? `<div class="wg ocwg" data-ocw="${s.wg}"></div>` : ""}
  <p class="hint" style="margin:6px 0 4px">✅ ${esc(s.chk)}</p><div class="tlinks" style="margin:0">${s.links.map(lk).join("")}</div></li>`).join("")}</ol>`;
  $$("[data-ocw]", o).forEach(el => OCW[el.dataset.ocw](el));
}
const ocStrip = s => s.normalize("NFD").replace(/\p{Mn}/gu, "").replace(/đ/g, "d").replace(/Đ/g, "D");
function ocEdit(a, b) {
  a = [...a]; b = [...b]; const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, (_, i) => [i, ...Array(m).fill(0)]);
  for (let j = 1; j <= m; j++) D[0][j] = j;
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
  const ops = []; let i = n, j = m;
  while (i || j) {
    if (i && j && D[i][j] === D[i - 1][j - 1] + (a[i - 1] !== b[j - 1])) { ops.push(a[i - 1] === b[j - 1] ? ["ok", a[i - 1]] : ["sub", a[i - 1], b[j - 1]]); i--; j--; }
    else if (i && D[i][j] === D[i - 1][j] + 1) { ops.push(["del", a[i - 1]]); i--; }
    else { ops.push(["ins", b[j - 1]]); j--; }
  }
  return { d: D[n][m], ops: ops.reverse() };
}
const OCW = {
  nfc(el) {
    el.innerHTML = `<div class="wt">🔤 Cùng một chữ, hai cách lưu</div><input class="ocin" data-nfc value="Tiếng Việt" aria-label="Văn bản"><div data-nfco></div>`;
    const cp = s => [...s].map(c => `<span class="occp" title="U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0")}">${/\p{Mn}/u.test(c) ? "◌" + c : c === " " ? "␠" : esc(c)}</span>`).join("");
    const upd = () => { const v = $("[data-nfc]", el).value, a = v.normalize("NFC"), b = v.normalize("NFD");
      $("[data-nfco]", el).innerHTML = `<div class="ocrow"><b>NFC</b> ${[...a].length} ký tự<div class="occps">${cp(a)}</div></div><div class="ocrow"><b>NFD</b> ${[...b].length} ký tự<div class="occps">${cp(b)}</div></div>
      <p class="hint">Hai dạng nhìn giống hệt nhưng <code>NFC === NFD</code> là <b>${a === b}</b>${a === b ? " (văn bản này không có chữ có dấu)" : ""}. Dự án luôn đưa về NFC: mỗi chữ có dấu là một lớp đầu ra. Rê chuột lên từng ô để xem mã Unicode.</p>`; };
    el.addEventListener("input", upd); upd();
  },
  ctc(el) {
    const P = { ok: ["hello", "hh-e-ll-l-oo"], miss: ["hello", "hheelllloo"], blank: ["hello", "------------"], short: ["hello", "helo"], viet: ["Việt", "VV-iiệệ--t"] };
    el.innerHTML = `<div class="wt">🔗 Giải mã CTC: gộp ký tự lặp liền nhau, rồi bỏ blank (−)</div>
    <div class="ocrow2"><label>Đáp án <input class="ocin" data-cy value="hello" aria-label="Đáp án"></label><label>Đầu ra từng bước (− là blank) <input class="ocin" data-cf value="hh-e-ll-l-oo" aria-label="Đầu ra từng bước"></label></div>
    <div class="chips"><button data-cp="ok">Hợp lệ</button><button data-cp="miss">Quên blank giữa “ll”</button><button data-cp="blank">Chỉ đoán blank</button><button data-cp="short">Ít bước quá</button><button data-cp="viet">Tiếng Việt</button></div><div data-co></div>`;
    const upd = () => {
      const y = $("[data-cy]", el).value.normalize("NFC"), f = [...$("[data-cf]", el).value.normalize("NFC")], out = []; let prev = null;
      const cls = f.map(c => { const keep = c !== "-" && c !== prev; prev = c; if (keep) out.push(c); return keep ? "k" : c === "-" ? "b" : "r"; });
      const yy = [...y], need = yy.length + yy.filter((c, i) => i && c === yy[i - 1]).length, s = out.join("");
      $("[data-co]", el).innerHTML = `<div class="ocframes">${f.map((c, i) => `<span class="${cls[i]}">${c === "-" ? "−" : esc(c)}<small>${i + 1}</small></span>`).join("")}</div>
      <p>Kết quả: <b class="ocres">${esc(s) || "(chuỗi rỗng)"}</b> ${s === y ? "<span class=\"ocok\">✓ khớp đáp án: đây là một đường đi hợp lệ, CTC cộng xác suất của nó vào loss</span>" : "<span class=\"ocbad\">✗ không khớp đáp án</span>"}</p>
      <p class="hint">Ô xanh: ký tự được giữ · ô mờ: lặp lại nên bị gộp · ô gạch: blank. Đáp án “${esc(y)}” cần tối thiểu <b>${need}</b> bước${need > yy.length ? " (thêm blank giữa các ký tự giống nhau liền nhau)" : ""}; đầu ra này có ${f.length} bước. ${f.length < need ? "<b>Không đủ bước: không có đường đi hợp lệ nào, loss = vô cùng.</b>" : ""}</p>`; };
    el.addEventListener("input", upd);
    el.addEventListener("click", e => { const b = e.target.closest("[data-cp]"); if (!b) return; const [y, f] = P[b.dataset.cp]; $("[data-cy]", el).value = y; $("[data-cf]", el).value = f; upd(); });
    upd();
  },
  cer(el) {
    el.innerHTML = `<div class="wt">📏 Tự tính CER: đáp án và dự đoán</div><div class="ocrow2"><label>Đáp án <input class="ocin" data-r value="Tổng cộng: 83.000 đồng" aria-label="Đáp án"></label><label>Mô hình đoán <input class="ocin" data-h value="Tông cộng: 83.000 dồng" aria-label="Dự đoán"></label></div><div data-ro></div>`;
    const upd = () => {
      const r = $("[data-r]", el).value.normalize("NFC"), h = $("[data-h]", el).value.normalize("NFC"), E = ocEdit(r, h), n = [...r].length || 1;
      const nt = ocEdit(ocStrip(r), ocStrip(h)).d, wr = r.split(/\s+/).filter(Boolean), wh = h.split(/\s+/).filter(Boolean), we = ocEdit(wr, wh).d;
      $("[data-ro]", el).innerHTML = `<div class="ocdiff">${E.ops.map(o => o[0] === "ok" ? `<span>${esc(o[1])}</span>` : o[0] === "sub" ? `<span class="s" title="thay">${esc(o[1])}<i>${esc(o[2])}</i></span>` : o[0] === "del" ? `<span class="d" title="thiếu">${esc(o[1])}</span>` : `<span class="i" title="thừa">${esc(o[1])}</span>`).join("")}</div>
      <div class="stats sm" style="grid-template-columns:repeat(4,1fr)"><div><b>${(E.d / n * 100).toFixed(1)}%</b><small>CER (${E.d} lỗi / ${n} ký tự)</small></div><div><b>${(nt / n * 100).toFixed(1)}%</b><small>CER khi bỏ dấu</small></div><div><b>${(we / Math.max(1, wr.length) * 100).toFixed(1)}%</b><small>WER (${we} / ${wr.length} từ)</small></div><div><b>${r === h ? "1" : "0"}</b><small>đúng cả dòng</small></div></div>
      <p class="hint">Gạch đỏ: ký tự đáp án bị thay (chữ nhỏ là chữ mô hình đoán) · cam: thiếu · tím: thừa. ${E.d && nt < E.d ? `<b>${Math.round((1 - nt / E.d) * 100)}%</b> lỗi ở đây là lỗi dấu: bỏ dấu đi thì hết lỗi.` : ""}</p>`; };
    el.addEventListener("input", upd); upd();
  }
};
const OC_REF = /*OCREF*/"<div class=\"card\"><p style=\"margin-top:0\">Cấu hình <code>cpu_demo</code> (0,75 triệu tham số, 24 epoch × 6.400 ảnh mới, batch 32) chạy trên <b>CPU 2 nhân, 48 phút</b>. Đây là bản nhỏ; <code>crnn_base</code> trên GPU chưa được chạy khi soạn khoá, nên các con số dưới đây là mốc tham khảo, không phải đáp án.</p>\n<div class=\"xkwrap\"><table class=\"tbl\"><tr><th>Tập</th><th>CER</th><th>CER khi bỏ dấu</th><th>WER</th><th>Đúng cả dòng</th></tr>\n<tr><td>val (font đã thấy)</td><td><b>2,11%</b></td><td>0,90%</td><td>8,67%</td><td>77,0%</td></tr>\n<tr><td>test (5 họ font chưa thấy)</td><td><b>6,59%</b></td><td>4,26%</td><td>22,33%</td><td>47,9%</td></tr>\n<tr><td>web_lines (ảnh trình duyệt)</td><td><b>3,71%</b></td><td>2,70%</td><td>14,02%</td><td>23,3%</td></tr>\n<tr><td colspan=\"5\"><b>Ablation: tắt augmentation</b> (dừng tay ở epoch 13/24 vì kết quả đã rõ)</td></tr>\n<tr><td>val / test / web_lines</td><td colspan=\"4\"><b>83,84% / 85,81% / 9,76%</b> (train loss lại thấp hơn: 0,03 so với 0,10)</td></tr></table></div>\n<h4>Đọc kết quả</h4><ul>\n<li><b>Đường học</b>: CER val 100% (epoch 0–1, đầu ra gần như rỗng) → 36% (epoch 3) → 11% (epoch 7) → 2,2% (epoch 21). Đúng giai đoạn “chỉ đoán blank” mô tả ở bước 6.</li>\n<li><b>Font lạ khó gấp 3 lần, nhưng không đều</b>: Merriweather 1,9%, Lora 2,4%, Literata 3,7% (gần mức val), còn Playfair Display 12,8% và Patrick Hand (chữ kiểu viết tay) 12,6% kéo cả tập lên. Với Playfair, dòng <i>có chữ số</i> có CER 35%, dòng không có số chỉ 9,8%: font này dùng <b>chữ số kiểu cổ</b> (oldstyle: số 0 trông như chữ o, chữ số lên xuống dòng như chữ thường), không font train nào có kiểu số đó. Bài học: dữ liệu tổng hợp chỉ tốt khi phủ được mọi <i>kiểu</i> có trong ảnh thật. Cách sửa đúng là thêm font có số kiểu cổ vào train, không phải bỏ Playfair khỏi tập test (test dễ đi nhưng mô hình không giỏi lên).</li>\n<li><b>Hơn nửa lỗi trên val là lỗi dấu</b> (58%: ề ↔ ể, ổ ↔ ố, Õ → Ô, ỵ → y): dấu chỉ rộng vài pixel ở ảnh cao 32. Thử ảnh cao 48 hoặc mô hình lớn hơn (crnn_base).</li>\n<li><b>Ảnh trình duyệt</b>: CER 3,7% nhưng chỉ 23% dòng đúng hoàn toàn, vì dòng dài (khoảng 40 ký tự) nên chỉ cần sai một ký tự là trượt cả dòng. Lỗi đáng chú ý: “epoch” → “cpach” (mô hình đã quen âm tiết tiếng Việt nên đọc lệch từ tiếng Anh), mất dấu cách trong “0912 345”, dấu “=” và “(” bị đọc thành “s”, “t” vì hiếm trong dữ liệu train.</li>\n<li><b>Tắt augmentation</b>: train loss còn thấp hơn (học ảnh sạch rất dễ) nhưng gần như không đọc được ảnh “bẩn”: CER 84–86%, lỗi chủ yếu là bỏ sót (mô hình in ra gần như rỗng). Ngay cả trên ảnh chụp màn hình vốn sạch, CER cũng tệ hơn (9,8% so với 3,7%). Augmentation không chỉ giúp với ảnh bẩn: nó buộc mô hình học những đặc trưng bền hơn. Đây là ví dụ rõ của <a href=\"#/l/6\">train loss thấp không có nghĩa là mô hình tốt</a>.</li></ul>\n<h4>Đọc cả trang <code>samples/trang_mau.png</code> (font Gelasio, chưa thấy khi train)</h4>\n<div class=\"xkwrap\"><table class=\"tbl sm\"><tr><th>Đúng</th><th>Mô hình đọc</th></tr><tr><td>Thông báo lịch họp phụ huynh học kỳ I</td><td>Thông báo lịch họp phụ huynh học kỳ l</td></tr><tr><td>Thời gian: 7 giờ 30 sáng Chủ nhật, ngày 15/12/2024</td><td>Thời gian: 7 giờ 3o sáng Chủ nhật, ngày 15/12/2024</td></tr><tr><td>Địa điểm: phòng 204, nhà B, trường THCS Lê Lợi</td><td>Địa điểm: phòng 204, nhà B, trường THC5 Lê Lợi</td></tr><tr><td>Kính mong quý phụ huynh sắp xếp tham dự đầy đủ.</td><td>Kính mong quý phụ huynh sắp xếp tham dự đẩy đủ.</td></tr><tr><td>Hoá đơn bán lẻ số 0004821</td><td>Hoá đơn bán l số 004821</td></tr><tr><td>Cà phê sữa đá x 2 = 58.000 đ</td><td>Cà phê sữa đá x 2 s 58.000 đ</td></tr><tr><td>Bánh mì thịt nướng x 1 = 25.000 đ</td><td>Bánh mì thịt nướng x 1 s 25.000 đ</td></tr><tr><td>Tổng cộng: 83.000 đồng (đã gồm VAT)</td><td>Tồng cộng: 83.000 đồng tdã gồm VAT)</td></tr><tr><td>Cảm ơn quý khách, hẹn gặp lại!</td><td>Cảm ơ quý khách, hẹn gặp lại!</td></tr></table></div>\n<p class=\"hint\">Tách đúng 9/9 dòng. Gelasio cũng có chữ số kiểu cổ nên “30” thành “3o”; “S” thành “5” và “I” thành “l” là các cặp kinh điển của OCR. Bạn làm được gì để sửa từng loại lỗi này?</p></div>";
function drawOcRef() {
  const o = $("#ocref"); if (!o) return;
  if (!OC_REF) { o.innerHTML = `<p class="hint">Chưa có.</p>`; return; }
  o.innerHTML = OC_REF;
}
function ocRows() { return OC_CFG.map(c => ({ c: c[0], ...Object.fromEntries(["val", "test", "web"].map(k => [k, parseFloat((OCR.res[c[0]] || {})[k])])) })); }
function drawOcRes() {
  const R = ocRows(), by = Object.fromEntries(R.map(r => [r.c, r])), N = [], b = by.crnn_base;
  const f = (x) => isFinite(x) ? x.toFixed(2) : "—";
  [["crnn_noaug", "Tắt augmentation"], ["crnn_fewfonts", "Chỉ 2 họ font"], ["crnn_nolstm", "Bỏ BiLSTM"]].forEach(([k, what]) => {
    const a = by[k]; const parts = ["test", "web"].filter(s => isFinite(a[s]) && isFinite(b[s])).map(s => `${s === "test" ? "test" : "web"}: <b>${a[s] - b[s] >= 0 ? "+" : ""}${(a[s] - b[s]).toFixed(2)}</b> điểm CER`);
    if (parts.length) N.push(`${what} so với cấu hình chính: ${parts.join(", ")}. ${parts.some(p => /\+[0-9]/.test(p)) ? "CER tăng = yếu tố bị bỏ đi có ích." : ""} ${["test", "web"].every(s => !isFinite(a[s]) || !isFinite(b[s]) || Math.abs(a[s] - b[s]) < .5) ? "Chênh dưới 0,5 điểm: chạy thêm seed trước khi kết luận." : ""}`);
  });
  if (isFinite(b.val) && isFinite(b.test) && b.test > 2 * b.val + 1) N.push(`CER test (${f(b.test)}%) cao hơn nhiều val (${f(b.val)}%): mô hình đọc font quen tốt hơn hẳn font lạ. Thêm font train là cách cải thiện đầu tiên.`);
  if (isFinite(b.web) && isFinite(b.test) && b.web > b.test + 2) N.push(`Ảnh trình duyệt khó hơn cả font test: khoảng cách giữa dữ liệu tự vẽ và ảnh không do mình vẽ là đáng kể. Cần thêm dữ liệu thật hoặc augmentation sát với ảnh thật hơn.`);
  $("#ocnote").innerHTML = N.length ? `<ul class="warns" style="margin-top:10px">${N.map(n => `<li class="info">${n}</li>`).join("")}</ul>` : `<p class="hint" style="margin-top:10px">Điền vài con số để nhận nhận xét tự động.</p>`;
  const rep = `# Đọc dòng chữ in tiếng Việt bằng CRNN + CTC

## 1. Bài toán và dữ liệu
Nhận dạng ảnh một dòng chữ in tiếng Việt (đã cắt sẵn) thành văn bản. Dữ liệu train tổng hợp: vẽ văn bản (ghép từ thông dụng, âm tiết giả, số / ngày / tiền) bằng 18 họ font, có augmentation (nghiêng, mờ, nhiễu, JPEG, độ phân giải thấp, nền loang). Bộ ký tự 220 ký tự, chuẩn hoá NFC.
Đánh giá: val 2.000 dòng (font train), test 2.000 dòng (5 họ font giữ riêng: Lora, Merriweather, Literata, Playfair Display, Patrick Hand), 90 dòng chụp từ trình duyệt với 4 font khác.

## 2. Phương pháp
CRNN (CNN 6 lớp tích chập → BiLSTM 2 lớp × 128 → Linear), ~2,1 triệu tham số, train từ đầu bằng CTC loss. AdamW, OneCycle LR 1e-3, cắt gradient 5, [số] epoch × 40.000 ảnh mới mỗi epoch, fp16 (CTC ở float32) trên [GPU]. Chọn checkpoint theo CER val. Giải mã tham lam.

## 3. Kết quả (CER %, càng thấp càng tốt; 1 seed)
${ocMarkdown()}

## 4. Phân tích
- Khoảng cách val → test (font lạ) → ảnh trình duyệt: [..]
- Tỉ lệ lỗi do dấu (CER so với CER khi bỏ dấu): [..]
- Các cặp ký tự hay nhầm, font khó nhất: [..]
- Tác dụng của augmentation / số font / BiLSTM: [..]

## 5. Giới hạn và hướng tiếp
[..]`;
  $("#ocreport").innerHTML = prBox(rep) + prBox(`Đây là báo cáo dự án OCR của tôi (dữ liệu train tự sinh):
[dán báo cáo]
Hãy phản biện như giảng viên hướng dẫn: kết luận nào chưa đủ căn cứ (chỉ 1 seed, tập test có đại diện cho ảnh thật không), phần nào còn thiếu để người khác tái lập, và 2 thí nghiệm bổ sung đáng làm nhất để mô hình đọc tốt ảnh thật. Không viết lại báo cáo.`);
  mountPR($("#ocreport"));
}
function ocMarkdown() {
  const f = x => isFinite(x) ? x.toFixed(2) : "—";
  return "| Cấu hình | Val CER | Test CER (font lạ) | Web CER |\n|---|---|---|---|\n" + ocRows().map(r => `| ${r.c} | ${f(r.val)} | ${f(r.test)} | ${f(r.web)} |`).join("\n");
}
function ocParse(t) {
  const L = t.trim().split(/\r?\n/).filter(Boolean); if (L.length < 2) return 0;
  const H = L[0].split(",").map(x => x.trim()), iN = H.indexOf("name"), col = { val: H.indexOf("best_val_cer"), test: H.indexOf("test_cer"), web: H.indexOf("web_cer") };
  if (iN < 0 || col.val < 0) return 0; let n = 0;
  L.slice(1).forEach(l => { const c = l.split(","), name = c[iN]; if (!OC_CFG.some(x => x[0] === name)) return; const cell = (OCR.res[name] = OCR.res[name] || {});
    Object.entries(col).forEach(([k, i]) => { if (i < 0 || c[i] === undefined || c[i] === "") return; const v = parseFloat(c[i]); if (isFinite(v)) cell[k] = +(v <= 1.5 ? v * 100 : v).toFixed(2); }); n++; });
  return n;
}

/* ================= từ điển thuật ngữ ================= */
const GLM = {}; GL.forEach(t => { GLM[t.id] = t; });
const GCAT = {}; GLC.forEach(c => { GCAT[c.id] = c; });
const GLV = ["", "Cơ bản", "Trung cấp", "Nâng cao"];
const SRS_INT = [0, 1, 3, 7, 16, 35];
let GS = Object.assign({ k: {}, s: {}, q: { best: 0, n: 0 } }, get("gl", {}) || {});
const known = id => !!GS.k[id] || !!(GS.s[id] && GS.s[id][0] >= 3);
const nKnown = () => GL.filter(t => known(t.id)).length;
const isDue = id => !!(GS.s[id] && GS.s[id][1] <= dayNum());
const nDue = () => GL.filter(t => isDue(t.id)).length;
const gsSave = () => { GS.tot = GL.length; GS.kn = nKnown(); put("gl", GS); };
let GF = Object.assign({ c: "", lv: 0, unk: false, sort: "cat" }, get("glf", {}) || {}), GQ = "";
const TXT = document.createElement("div");
const txt = h => { TXT.innerHTML = h; return TXT.textContent; };
GL.forEach(t => { t._k = norm([t.en, t.vi].concat(t.aka || []).join(" ")); t._d = norm(txt(t.d + " " + t.an + " " + (t.cf || ""))); });
const SAY = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
function say(t) { if (!SAY) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t.en.replace(/\s*\(.*?\)/g, "")); u.lang = "en-US"; u.rate = .95; speechSynthesis.speak(u); } catch (e) {} }
const reEsc = s => s.replace(/[.*+?^$()|[\]\\{}]/g, "\\$&");
const B0 = "(?<![\\p{L}\\p{N}_])", B1 = "(?![\\p{L}\\p{N}_])";
/* Mẫu gắn link: tên tiếng Anh + aka. Mẫu ngắn viết hoa (ReLU, EM, LN) phải khớp đúng hoa/thường. */
const TMP = (() => {
  const m = new Map();
  GL.forEach(t => { if (t.nl) return; [t.en].concat(t.aka || []).forEach(p => { if (p.length < 2 || !/[A-Za-z]/.test(p)) return; const k = p.toLowerCase(); if (!m.has(k)) m.set(k, { id: t.id, cs: (p.match(/[A-Z]/g) || []).length >= 2 && p.length <= 6 ? p : null }); }); });
  const keys = [...m.keys()].sort((a, b) => b.length - a.length).map(reEsc);
  return { m, re: new RegExp(B0 + "(?:" + keys.join("|") + ")" + B1, "giu") };
})();
const TM_SKIP = "pre,code,a,button,h1,h2,h3,h4,script,style,textarea,select,label,.pr,.wg,.qbox,.tmin,.kicker,.pager,svg,.tmpop";
function linkTerms(root, link = true) {
  const seen = new Set(), nodes = [];
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.trim() && !n.parentElement.closest(TM_SKIP) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT });
  while (tw.nextNode()) nodes.push(tw.currentNode);
  nodes.forEach(n => {
    const s = n.nodeValue; let m, last = 0, frag = null; TMP.re.lastIndex = 0;
    while ((m = TMP.re.exec(s))) {
      const e = TMP.m.get(m[0].toLowerCase());
      if (!e || (e.cs && m[0] !== e.cs) || seen.has(e.id)) continue;
      seen.add(e.id); if (!link) continue;
      frag = frag || document.createDocumentFragment();
      frag.append(s.slice(last, m.index));
      const a = document.createElement("a"); a.className = "tmk"; a.href = "#/glossary/" + e.id; a.dataset.tm = e.id; a.textContent = m[0]; frag.append(a);
      last = m.index + m[0].length;
    }
    if (frag) { frag.append(s.slice(last)); n.replaceWith(frag); }
  });
  return [...seen];
}
let LIDX = null;
function lessonIndex() {
  if (LIDX) return LIDX; LIDX = { by: {}, of: {} };
  LESSONS.forEach(l => { const d = document.createElement("div"); d.innerHTML = l.html; const ids = linkTerms(d, false); LIDX.of[l.id] = ids; ids.forEach(id => (LIDX.by[id] = LIDX.by[id] || []).push(l.id)); });
  return LIDX;
}
function tmLessonBox(id, ids) {
  if (!ids.length) return "";
  return `<section class="tmin"><h3>📖 Thuật ngữ trong bài · ${ids.length} <small class="hint">(đã thuộc ${ids.filter(known).length})</small></h3>
  <p class="hint">Bấm vào từ có gạch chấm trong bài (hoặc thẻ bên dưới) để xem nhanh định nghĩa.</p>
  <div class="tmchips">${ids.map(i => `<a class="tmchip ${known(i) ? "kn" : ""}" href="#/glossary/${i}" data-tm="${i}">${esc(GLM[i].en)}</a>`).join("")}</div>
  <div class="tmacts"><a class="btn sm" href="#/flash/l${id}">🃏 Ôn flashcard bài này</a><a class="btn sm ghost" href="#/gquiz/l${id}">📝 Quiz thuật ngữ bài này</a></div></section>`;
}
/* ---- khung xem nhanh ---- */
let POPA = null;
function tmPop(id, anchor) {
  const t = GLM[id], p = $("#tmpop"); if (!t || !p) return; POPA = anchor || POPA;
  p.innerHTML = `<div class="tmph"><div><b>${esc(t.en)}</b> <span class="tmlv l${t.lv}">${GLV[t.lv]}</span><div class="tmvi">${esc(t.vi)}${t.aka ? " · " + t.aka.slice(0, 3).map(esc).join(", ") : ""}</div></div><button class="icon-btn" data-act="tmclose" aria-label="Đóng">✕</button></div>
  <div class="tmpb"><div>${t.d}</div><p class="tman">💡 ${t.an}</p>${t.cf ? `<p class="tmcfp">⚠️ ${t.cf}</p>` : ""}</div>
  <div class="tmpf">${SAY ? `<button class="btn sm ghost" data-act="tmsay" data-id="${id}" aria-label="Phát âm">🔊</button>` : ""}<button class="btn sm ${known(id) ? "" : "ghost"}" data-act="tmknow" data-id="${id}">${known(id) ? "✓ Đã thuộc" : "Đánh dấu đã thuộc"}</button><a class="btn sm acc" href="#/glossary/${id}">Xem đầy đủ →</a></div>`;
  p.hidden = false; p.scrollTop = 0;
  const sheet = innerWidth < 640 || !POPA; p.classList.toggle("sheet", sheet);
  if (!sheet) {
    const r = POPA.getBoundingClientRect(), h = p.offsetHeight, w = p.offsetWidth;
    let top = r.bottom + 8; if (top + h > innerHeight - 8) top = Math.max(8, r.top - h - 8);
    p.style.top = top + "px"; p.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + "px";
  } else { p.style.top = ""; p.style.left = ""; }
}
function tmClose() { const p = $("#tmpop"); if (p && !p.hidden) { p.hidden = true; POPA = null; } }
function tmToggleKnown(id) {
  if (known(id)) { delete GS.k[id]; if (GS.s[id] && GS.s[id][0] >= 3) GS.s[id] = [2, dayNum() + SRS_INT[2]]; } else GS.k[id] = 1;
  gsSave(); const k = known(id);
  $$(`[data-act=tmknow][data-id="${id}"]`).forEach(b => { b.textContent = k ? "✓ Đã thuộc" : "Đánh dấu đã thuộc"; b.classList.toggle("ghost", !k); });
  $$(`.tmcard[data-tid="${id}"]`).forEach(c => c.classList.toggle("kn", k));
  $$(`.tmchip[data-tm="${id}"]`).forEach(c => c.classList.toggle("kn", k));
  const ov = $("#tmov"); if (ov) ov.innerHTML = glOverall();
  renderSide(null); toast(k ? "Đã đánh dấu thuộc" : "Đã bỏ đánh dấu");
}
/* ---- trang từ điển ---- */
const glOverall = () => { const k = nKnown(); return `Đã thuộc <b>${k}/${GL.length}</b> · đến hạn ôn hôm nay <b>${nDue()}</b> · quiz cao nhất <b>${GS.q.best || 0}%</b><div class="bar"><i style="width:${k / GL.length * 100}%"></i></div>`; };
function renderGlossary() {
  const d = nDue();
  return `<div class="view"><div class="lhead"><div class="kicker">📖 Từ điển thuật ngữ</div><h1>${GL.length} thuật ngữ khi train model</h1></div>
  <p class="lead">Mỗi thuật ngữ có định nghĩa, ví von dễ hiểu, lỗi hay nhầm và ví dụ code hoặc công thức khi cần. Trong các bài học, từ có gạch chấm bấm vào là xem nhanh.</p>
  <div class="overall" id="tmov">${glOverall()}</div>
  <div class="tmacts"><a class="btn acc" href="#/flash">🃏 Flashcard${d ? ` · ${d} thẻ đến hạn` : ""}</a><a class="btn ghost" href="#/gquiz">📝 Quiz 10 câu</a></div>
  <div class="tmsearch"><input id="tmq" type="search" placeholder="Tìm: learning rate, mất cân bằng, LoRA, NaN…" value="${esc(GQ)}" autocomplete="off" aria-label="Tìm thuật ngữ"></div>
  <div class="tmtools"><div class="chips scroll" id="tmcats"></div><div class="chips" id="tmfil"></div></div>
  <div id="tmlist"></div></div>`;
}
function drawGlFilters() {
  const cnt = c => GL.filter(t => !c || t.c === c).length;
  const cb = $("#tmcats"), fb = $("#tmfil"); if (!cb) return;
  cb.innerHTML = `<button data-tmc="" class="${GF.c ? "" : "on"}">Tất cả <small>${GL.length}</small></button>` + GLC.map(c => `<button data-tmc="${c.id}" class="${GF.c === c.id ? "on" : ""}">${c.i} ${esc(c.n)} <small>${cnt(c.id)}</small></button>`).join("");
  fb.innerHTML = [0, 1, 2, 3].map(l => `<button data-tml="${l}" class="${GF.lv === l ? "on" : ""}">${l ? GLV[l] : "Mọi mức"}</button>`).join("") +
    `<button data-tmu="1" class="${GF.unk ? "on" : ""}">Chỉ chưa thuộc</button><button data-tms="${GF.sort === "az" ? "cat" : "az"}">${GF.sort === "az" ? "Xếp A–Z ⇄ theo nhóm" : "Xếp theo nhóm ⇄ A–Z"}</button>`;
}
function glFiltered() {
  const q = norm(GQ.trim());
  let L = GL.filter(t => (!GF.c || t.c === GF.c) && (!GF.lv || t.lv === GF.lv) && (!GF.unk || !known(t.id)));
  if (q) L = L.map(t => [t, t._k.startsWith(q) ? 0 : (" " + t._k).includes(" " + q) ? 1 : t._k.includes(q) ? 2 : t._d.includes(q) ? 3 : 9]).filter(x => x[1] < 9).sort((a, b) => a[1] - b[1] || a[0].en.localeCompare(b[0].en)).map(x => x[0]);
  return L;
}
const tmCard = t => `<details class="tmcard ${known(t.id) ? "kn" : ""}" id="t-${t.id}" data-tid="${t.id}"><summary><span class="tmen">${esc(t.en)}</span><span class="tmvi">${esc(t.vi)}</span>${t.aka ? `<span class="tmaka">${t.aka.slice(0, 3).map(esc).join(" · ")}</span>` : ""}<span class="tmlv l${t.lv}">${GLV[t.lv]}</span><span class="tmok" title="Đã thuộc">✓</span></summary><div class="tmbody"></div></details>`;
function tmBody(t) {
  const L = lessonIndex().by[t.id] || [], c = GCAT[t.c];
  return `<div class="tmd">${t.d}</div><div class="tmbox an"><b>💡 Ví von</b><p>${t.an}</p></div>
  ${t.cf ? `<div class="tmbox cf"><b>⚠️ Hay nhầm / lỗi thường gặp</b><p>${t.cf}</p></div>` : ""}
  ${t.ex ? `<pre class="code">${esc(t.ex)}</pre>` : ""}
  ${t.see ? `<div class="tmrow"><b>Liên quan:</b> ${t.see.map(i => `<a class="tmchip ${known(i) ? "kn" : ""}" href="#/glossary/${i}" data-tm="${i}">${esc(GLM[i].en)}</a>`).join("")}</div>` : ""}
  ${L.length ? `<div class="tmrow"><b>Gặp trong bài:</b> ${L.map(i => `<a class="tmchip ls" href="#/l/${i}">Bài ${i + 1}</a>`).join("")}</div>` : ""}
  <div class="tmrow tmfoot"><span class="tmcat">${c.i} ${esc(c.n)}${t.aka ? " · tên khác: " + t.aka.map(esc).join(", ") : ""}</span><span class="sp"></span>${SAY ? `<button class="btn sm ghost" data-act="tmsay" data-id="${t.id}">🔊 Phát âm</button>` : ""}<button class="btn sm ${known(t.id) ? "" : "ghost"}" data-act="tmknow" data-id="${t.id}">${known(t.id) ? "✓ Đã thuộc" : "Đánh dấu đã thuộc"}</button></div>`;
}
function drawGlList() {
  const box = $("#tmlist"); if (!box) return; const L = glFiltered();
  let h = `<p class="hint">${L.length} thuật ngữ${GQ.trim() ? ` khớp “${esc(GQ.trim())}”` : ""}</p>`;
  if (!L.length) h += `<div class="card empty">Không tìm thấy. Thử từ khác (tiếng Anh hoặc tiếng Việt, có dấu hay không dấu đều được), hoặc bỏ bớt bộ lọc.</div>`;
  else if (GQ.trim()) h += L.map(tmCard).join("");
  else if (GF.sort === "az") {
    const g = {}; L.slice().sort((a, b) => a.en.localeCompare(b.en)).forEach(t => { const k = /[a-z]/i.test(t.en[0]) ? t.en[0].toUpperCase() : "#"; (g[k] = g[k] || []).push(t); });
    h += Object.keys(g).sort().map(k => `<h3 class="tmg">${k} <small>${g[k].length}</small></h3>${g[k].map(tmCard).join("")}`).join("");
  } else h += GLC.map(c => { const a = L.filter(t => t.c === c.id); return a.length ? `<h3 class="tmg">${c.i} ${esc(c.n)} <small>${a.length}</small></h3>${a.map(tmCard).join("")}` : ""; }).join("");
  box.innerHTML = h;
}
function glOpen(d) { const b = d.querySelector(".tmbody"); if (b && !b.innerHTML) b.innerHTML = tmBody(GLM[d.dataset.tid]); }
function glFocus(id) {
  if (!GLM[id]) return; let d = document.getElementById("t-" + id);
  if (!d) { GQ = ""; GF.c = ""; GF.lv = 0; GF.unk = false; const q = $("#tmq"); if (q) q.value = ""; drawGlFilters(); drawGlList(); d = document.getElementById("t-" + id); }
  if (!d) return; d.open = true; glOpen(d); d.classList.remove("hl"); void d.offsetWidth; d.classList.add("hl");
  d.scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" });
}
/* ---- bộ thẻ (dùng chung cho flashcard và quiz) ---- */
function deckPool(deck) {
  if (/^l\d+$/.test(deck)) return (lessonIndex().of[+deck.slice(1)] || []).slice();
  if (/^lv[123]$/.test(deck)) return GL.filter(t => t.lv === +deck[2]).map(t => t.id);
  if (deck.startsWith("c-")) return GL.filter(t => t.c === deck.slice(2)).map(t => t.id);
  if (deck === "unk") return GL.filter(t => !known(t.id)).map(t => t.id);
  if (deck === "new") return GL.filter(t => !GS.s[t.id] && !GS.k[t.id]).map(t => t.id);
  return GL.map(t => t.id);
}
const byLvShuffle = ids => [1, 2, 3].flatMap(l => shuffle(ids.filter(i => GLM[i].lv === l)));
function deckCards(deck) {
  if (deck === "due") { const due = shuffle(GL.filter(t => isDue(t.id)).map(t => t.id)).slice(0, 50); return due.concat(byLvShuffle(deckPool("new")).slice(0, Math.max(0, 20 - due.length))); }
  if (deck === "new") return byLvShuffle(deckPool("new")).slice(0, 20);
  const p = shuffle(deckPool(deck)); return p.filter(i => !known(i)).concat(p.filter(known)).slice(0, 30);
}
function deckOptions(sel, quiz) {
  const o = (v, t) => `<option value="${v}" ${v === sel ? "selected" : ""}>${t}</option>`;
  const idx = lessonIndex();
  return (quiz ? o("all", `Tất cả thuật ngữ (${GL.length})`) + o("unk", "Chỉ thuật ngữ chưa thuộc") : o("due", `Đến hạn hôm nay + thẻ mới (${nDue()} đến hạn)`) + o("new", "20 thẻ mới") + o("unk", "Thuật ngữ chưa thuộc"))
    + `<optgroup label="Theo mức">${[1, 2, 3].map(l => o("lv" + l, GLV[l])).join("")}</optgroup>`
    + `<optgroup label="Theo nhóm">${GLC.map(c => o("c-" + c.id, `${c.i} ${c.n} (${GL.filter(t => t.c === c.id).length})`)).join("")}</optgroup>`
    + `<optgroup label="Theo bài học">${LESSONS.filter(l => (idx.of[l.id] || []).length).map(l => o("l" + l.id, `Bài ${l.id + 1}. ${l.t} (${idx.of[l.id].length})`)).join("")}</optgroup>`;
}
function mask(s, t) {
  let r = s; [t.en, t.en.replace(/\s*\(.*?\)/g, ""), t.vi].concat(t.aka || []).filter(p => p.length >= 2).sort((a, b) => b.length - a.length).forEach(p => { r = r.replace(new RegExp(B0 + reEsc(p) + B1, "giu"), "▢▢▢"); });
  return r;
}
const short = (s, n) => { const ps = s.split(/(?<=[.!?])\s+/); let r = ""; for (const p of ps) { if (r && (r + " " + p).length > n) break; r = r ? r + " " + p : p; } return r.length > n + 60 ? r.slice(0, n) + "…" : r; };
/* ---- flashcard ---- */
let FC = null;
function renderFlash(deck) {
  const dir = get("fcdir", "en");
  FC = { deck, dir, q: deckCards(deck), i: 0, flip: false, again: new Set(), ok: 0, bad: 0 };
  return `<div class="view"><div class="lhead"><div class="kicker">🃏 Flashcard thuật ngữ</div><h1>Ôn thuật ngữ</h1></div>
  <div class="fcbar"><label>Bộ thẻ <select id="fcdeck">${deckOptions(deck)}</select></label><div class="chips" id="fcdir"></div></div>
  <div id="fcbox" aria-live="polite"></div>
  <p class="hint">Phím tắt: Space lật thẻ · 1 chưa nhớ · 2 nhớ · 3 dễ. Thẻ “nhớ” quay lại sau 1, 3, 7, 16, 35 ngày; lên tới hộp 3 trở đi thì tính là đã thuộc. <a href="#/glossary">← Về từ điển</a></p></div>`;
}
function drawFlash() {
  const b = $("#fcbox"); if (!b || !FC) return;
  const dz = $("#fcdir"); if (dz) dz.innerHTML = `<button data-fcd="en" class="${FC.dir === "en" ? "on" : ""}">Thuật ngữ → nghĩa</button><button data-fcd="vi" class="${FC.dir === "vi" ? "on" : ""}">Nghĩa → thuật ngữ</button>`;
  if (!FC.q.length) { b.innerHTML = `<div class="card empty">${FC.deck === "due" ? "Hôm nay không còn thẻ đến hạn và bạn đã học hết thẻ mới 🎉" : "Bộ thẻ này đang trống."} Chọn bộ khác ở trên.</div>`; return; }
  if (FC.i >= FC.q.length) {
    b.innerHTML = `<div class="card qscore"><div class="big">${FC.ok}/${FC.ok + FC.bad}</div><p>Xong phiên: ${FC.ok} lần nhớ, ${FC.bad} lần chưa nhớ. Đã thuộc tổng cộng <b>${nKnown()}/${GL.length}</b> thuật ngữ.</p><div class="tmacts" style="justify-content:center"><button class="btn acc" data-act="fcre">↺ Phiên mới</button><a class="btn ghost" href="#/gquiz">📝 Làm quiz</a><a class="btn ghost" href="#/glossary">📖 Từ điển</a></div></div>`;
    if (FC.ok + FC.bad >= 5 && FC.bad <= FC.ok / 4) confetti(); return;
  }
  const t = GLM[FC.q[FC.i]], st = GS.s[t.id], aka = t.aka ? `<div class="tmaka">${t.aka.slice(0, 3).map(esc).join(" · ")}</div>` : "";
  const term = `<div class="fcterm">${esc(t.en)}</div>${aka}`;
  const front = FC.dir === "en" ? `${term}<p class="hint">Nghĩa là gì? Bấm để lật.</p>` : `<div class="fcvi">${esc(t.vi)}</div><p>${esc(mask(short(txt(t.d), 260), t))}</p><p class="hint">Thuật ngữ tiếng Anh là gì? Bấm để lật.</p>`;
  const back = FC.dir === "en" ? `<div class="fcen">${esc(t.en)}</div><div class="fcvi">${esc(t.vi)}</div><div class="tmd">${t.d}</div><p class="tman">💡 ${t.an}</p>${t.cf ? `<p class="tmcfp">⚠️ ${t.cf}</p>` : ""}` : `${term}<div class="tmd">${t.d}</div><p class="tman">💡 ${t.an}</p>`;
  b.innerHTML = `<div class="fcprog">Thẻ ${FC.i + 1}/${FC.q.length} · <span class="tmlv l${t.lv}">${GLV[t.lv]}</span> · ${GCAT[t.c].i} ${esc(GCAT[t.c].n)} · ${st ? "hộp " + st[0] : "thẻ mới"}</div><div class="bar"><i style="width:${FC.i / FC.q.length * 100}%"></i></div>
  <div class="fc ${FC.flip ? "flip" : ""}" data-act="fcflip" tabindex="0" role="button" aria-label="Lật thẻ"><div class="fcin"><div class="fcf">${front}</div><div class="fcb" ${FC.flip ? "" : 'aria-hidden="true"'}>${back}</div></div></div>
  <div class="fcbtns">${FC.flip ? `<button class="btn bad" data-act="fcans" data-v="0">😕 Chưa nhớ<kbd>1</kbd></button><button class="btn" data-act="fcans" data-v="1">🙂 Nhớ<kbd>2</kbd></button><button class="btn acc" data-act="fcans" data-v="2">😎 Dễ<kbd>3</kbd></button>${SAY ? `<button class="btn ghost" data-act="tmsay" data-id="${t.id}" aria-label="Phát âm">🔊</button>` : ""}` : `<button class="btn acc" data-act="fcflip">Lật thẻ<kbd>Space</kbd></button>`}</div>`;
}
function fcFlip() { if (!FC || FC.i >= FC.q.length) return; FC.flip = !FC.flip; const c = $(".fc"); if (c) { c.classList.toggle("flip", FC.flip); } drawFlash(); }
function fcAnswer(v) {
  if (!FC || !FC.flip || FC.i >= FC.q.length) return;
  const id = FC.q[FC.i], box = v === 0 ? 0 : Math.min(5, (GS.s[id] ? GS.s[id][0] : 0) + v);
  GS.s[id] = [box, dayNum() + SRS_INT[box]];
  if (v === 0) { FC.bad++; if (!FC.again.has(id)) { FC.again.add(id); FC.q.push(id); } } else FC.ok++;
  gsSave(); FC.i++; FC.flip = false; drawFlash(); renderSide(null);
}
/* ---- quiz thuật ngữ ---- */
let GQZ = null;
function makeGQuiz(deck) {
  let pool = deckPool(deck); if (pool.length < 4) pool = GL.map(t => t.id);
  const ids = shuffle(pool).slice(0, 10), types = shuffle(["def", "def", "def", "def", "term", "term", "term", "an", "an", "an"]);
  const items = ids.map((id, i) => {
    const t = GLM[id], type = types[i];
    let ds = shuffle(GL.filter(x => x.c === t.c && x.id !== id).map(x => x.id)); if (ds.length < 3) ds = ds.concat(shuffle(GL.filter(x => x.c !== t.c).map(x => x.id)));
    const opts = shuffle([id].concat(ds.slice(0, 3)));
    if (type === "term") return { id, type, q: `“${t.en}” nghĩa là gì?`, o: opts.map(o => ({ id: o, t: mask(short(txt(GLM[o].d), 150), GLM[o]) })) };
    const src = type === "def" ? short(txt(t.d), 260) : txt(t.an);
    return { id, type, q: type === "def" ? "Định nghĩa sau nói về thuật ngữ nào?" : "Ví von sau nói về thuật ngữ nào?", s: mask(src, t), o: opts.map(o => ({ id: o, t: GLM[o].en })) };
  });
  return { deck, items, ans: [] };
}
function renderGQuiz(deck) {
  GQZ = makeGQuiz(deck);
  return `<div class="view"><div class="lhead"><div class="kicker">📝 Quiz thuật ngữ</div><h1>10 câu kiểm tra thuật ngữ</h1></div>
  <div class="fcbar"><label>Phạm vi <select id="gqdeck">${deckOptions(deck, true)}</select></label><button class="btn sm ghost" data-act="gqnew">↺ Bộ câu khác</button></div>
  <p class="hint">Câu sai được đưa vào flashcard đến hạn hôm nay. Tên thuật ngữ trong đề được che bằng ▢▢▢.</p><section class="qbox" id="gqbox"></section></div>`;
}
function drawGQuiz() {
  const b = $("#gqbox"); if (!b || !GQZ) return; const { items, ans } = GQZ;
  const done = ans.filter(a => a != null).length, right = items.filter((q, i) => ans[i] === q.id).length, pct = Math.round(right / items.length * 100);
  b.innerHTML = items.map((q, i) => { const t = GLM[q.id];
    return `<div class="card qitem"><div class="qtext">${i + 1}. ${esc(q.q)}</div>${q.s ? `<blockquote class="gqs">${esc(q.s)}</blockquote>` : ""}<div class="opts">${q.o.map((o, j) => { const cls = ans[i] == null ? "" : o.id === q.id ? "right" : o.id === ans[i] ? "wrong" : ""; return `<button class="opt ${cls}" data-gqi="${i}" data-gqo="${o.id}" ${ans[i] != null ? "disabled" : ""}><span class="k">${"ABCD"[j]}</span>${esc(o.t)}</button>`; }).join("")}</div>
    ${ans[i] != null ? `<div class="expl">${ans[i] === q.id ? "✅ Đúng. " : "❌ Chưa đúng. "}<b>${esc(t.en)}</b> (${esc(t.vi)}): ${esc(short(txt(t.d), 200))} <a href="#/glossary/${t.id}" data-tm="${t.id}">Xem thêm</a></div>` : ""}</div>`; }).join("")
  + (done === items.length ? `<div class="card qscore"><div class="big">${pct}%</div><p>${pct >= 80 ? "Rất tốt!" : pct >= 50 ? "Khá ổn, ôn thêm các thẻ sai nhé." : "Ôn lại bằng flashcard rồi thử lại nhé."} Cao nhất: ${GS.q.best || 0}%.</p><div class="tmacts" style="justify-content:center"><button class="btn acc" data-act="gqnew">↺ 10 câu khác</button><a class="btn ghost" href="#/flash/due">🃏 Ôn thẻ đến hạn</a></div></div>` : "");
}
function gqAnswer(i, id) {
  if (!GQZ || GQZ.ans[i] != null) return; GQZ.ans[i] = id; const q = GQZ.items[i];
  if (id !== q.id) GS.s[q.id] = [0, dayNum()];
  const y = scrollY; drawGQuiz(); scrollTo(0, y);
  if (GQZ.ans.filter(a => a != null).length === GQZ.items.length) {
    const pct = Math.round(GQZ.items.filter((x, j) => GQZ.ans[j] === x.id).length / GQZ.items.length * 100);
    GS.q.n = (GS.q.n || 0) + 1; if (pct > (GS.q.best || 0)) GS.q.best = pct; if (pct >= 80) confetti(); drawGQuiz(); scrollTo(0, y);
  }
  gsSave(); renderSide(null);
}

/* ================= điều hướng ================= */
let GDT = null;
function route() {
  QZ = null; cancelAnimationFrame(GDT);
  const parts = (location.hash || "#/").slice(2).split("/"), r = parts[0] || "", a = decodeURIComponent(parts[1] || "");
  tmClose();
  if (r === "glossary" && a && $("#tmlist")) { setNav(r); glFocus(a); return; }
  const v = $("#view"); $("#side").classList.remove("open"); setNav(["flash", "gquiz"].includes(r) ? "glossary" : r);
  let cur = null, title = "Train model";
  if (r === "l" && LESSONS.some(l => String(l.id) === a)) { cur = +a; v.innerHTML = renderLesson(cur); $("#qbox").insertAdjacentHTML("beforebegin", tmLessonBox(cur, linkTerms(v))); initWidgets(v); startQuiz(cur); title = `Bài ${cur + 1}. ${LESSONS[cur].t} – Train model`; }
  else if (r === "gd") { v.innerHTML = renderGD(); drawGD(); title = "Mô phỏng gradient descent – Train model"; }
  else if (r === "doctor") { v.innerHTML = renderDoctor(); drawCase(); drawMine(); title = "Bác sĩ đường cong loss – Train model"; }
  else if (r === "vram") { v.innerHTML = renderVram(); drawVform(); drawVram(); title = "Máy tính VRAM – Train model"; }
  else if (r === "gen") { v.innerHTML = renderGen(); drawGform(); drawGen(); title = "Bộ sinh script train – Train model"; }
  else if (r === "glossary") { v.innerHTML = renderGlossary(); drawGlFilters(); drawGlList(); title = "Từ điển thuật ngữ – Train model"; if (a) setTimeout(() => glFocus(a), 30); }
  else if (r === "flash") { v.innerHTML = renderFlash(a || "due"); drawFlash(); title = "Flashcard thuật ngữ – Train model"; }
  else if (r === "gquiz") { v.innerHTML = renderGQuiz(a || "all"); drawGQuiz(); title = "Quiz thuật ngữ – Train model"; }
  else if (r === "project") { v.innerHTML = renderProject(); drawPjSteps(); drawPjRes(); title = "Dự án EuroSAT – Train model"; }
  else if (r === "ocr") { v.innerHTML = renderOcr(); drawOcSteps(); drawOcRef(); drawOcRes(); title = "Dự án OCR tiếng Việt – Train model"; }
  else { v.innerHTML = renderHome(); }
  document.title = title; renderSide(cur);
  window.scrollTo(0, 0);
}
const rerender = () => { const y = scrollY; route(); scrollTo(0, y); };
function gdSet(o) { Object.assign(GD, o); gdSave(); }
document.addEventListener("click", e => {
  const tm = e.target.closest("a[data-tm]");
  if (tm && !(location.hash || "").startsWith("#/glossary")) { e.preventDefault(); tmPop(tm.dataset.tm, tm); return; }
  const pop = $("#tmpop"); if (pop && !pop.hidden && !e.target.closest("#tmpop")) tmClose();
  const a = e.target.closest("[data-act]");
  if (a) {
    const act = a.dataset.act;
    if (act === "menu") $("#side").classList.toggle("open");
    if (act === "theme") setTheme(!document.body.classList.contains("dark"));
    if (act === "copy") copyText(a.closest(".pr").dataset.p, a);
    if (act === "requiz") { startQuiz(QZ.id); $("#qbox").scrollIntoView({ behavior: RM ? "auto" : "smooth" }); }
    if (act === "dex") { $("#dlog").value = LOGEX; put("doclog", LOGEX); drawDiag(); }
    if (act === "dclr") { $("#dlog").value = ""; put("doclog", ""); drawDiag(); }
    if (act === "gcopy") { copyText(genCode(GN), a); put("gens", get("gens", 0) + 1); }
    if (act === "gdl") { const b = new Blob([genCode(GN)], { type: "text/x-python" }), u = URL.createObjectURL(b), l = document.createElement("a"); l.href = u; l.download = genFile(GN); document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 1000); put("gens", get("gens", 0) + 1); toast("Đã tải " + genFile(GN)); }
    if (act === "pjparse") { const n = pjParse($("#pjcsv").value); put("proj", PR); toast(n ? `Đã điền ${n} dòng` : "Không đọc được: cần cột name, seed, best_val_f1"); if (n) rerender(); }
    if (act === "pjmd") copyText(pjMarkdown(), a);
    if (act === "pjclr") { if (sure(a, "Bấm lần nữa để xoá")) { PR.res = {}; put("proj", PR); rerender(); } }
    if (act === "ocparse") { const n = ocParse($("#occsv").value); put("ocr", OCR); toast(n ? `Đã điền ${n} dòng` : "Không đọc được: cần cột name, best_val_cer"); if (n) rerender(); }
    if (act === "ocmd") copyText(ocMarkdown(), a);
    if (act === "occlr") { if (sure(a, "Bấm lần nữa để xoá")) { OCR.res = {}; put("ocr", OCR); rerender(); } }
    if (act === "tmclose") tmClose();
    if (act === "tmsay") say(GLM[a.dataset.id]);
    if (act === "tmknow") tmToggleKnown(a.dataset.id);
    if (act === "fcflip") fcFlip();
    if (act === "fcans") fcAnswer(+a.dataset.v);
    if (act === "fcre") { FC = null; rerender(); }
    if (act === "gqnew") { GQZ = makeGQuiz(GQZ ? GQZ.deck : "all"); drawGQuiz(); scrollTo(0, 0); }
    if (act === "greset") { GN = Object.assign({}, GDEF); gsave(); drawGform(); drawGen(); }
    return;
  }
  const gp = e.target.closest("[data-gp]"); if (gp) { gdSet(Object.assign({ start: null, beta: .9, steps: 120 }, GDP[+gp.dataset.gp][1])); rerender(); return; }
  const gs = e.target.closest("[data-gs]"); if (gs) { gdSet({ surf: gs.dataset.gs, start: null }); rerender(); return; }
  const go = e.target.closest("[data-go]"); if (go) { gdSet({ opt: go.dataset.go, cmp: false }); rerender(); return; }
  if (e.target.closest("[data-gcmp]")) { gdSet({ cmp: !GD.cmp }); rerender(); return; }
  const cv = e.target.closest("#gdc"); if (cv) { const r = cv.getBoundingClientRect(), S = SURF[GD.surf], [x0, x1, y0, y1] = S.b; gdSet({ start: [x0 + (e.clientX - r.left) / r.width * (x1 - x0), y1 - (e.clientY - r.top) / r.height * (y1 - y0)] }); drawGD(); return; }
  const dt = e.target.closest("[data-dt]"); if (dt) { $$("[data-dt]").forEach(b => b.classList.toggle("on", b === dt)); $("#dcases").hidden = dt.dataset.dt !== "cases"; $("#dmine").hidden = dt.dataset.dt !== "mine"; return; }
  const dc = e.target.closest("[data-dc]"); if (dc) { DQ = { i: +dc.dataset.dc, pick: null, opts: null }; drawCase(); return; }
  const dp = e.target.closest("[data-dp]"); if (dp && DQ.pick == null) { DQ.pick = dp.dataset.dp; const d = DOCS(), c = DCASES[DQ.i]; if (d[c.id] !== true) d[c.id] = DQ.pick === c.id; put("doc", d); if (nDoc() === DCASES.length && DQ.pick === c.id) confetti(); drawCase(); renderSide(null); const tb = $("[data-dt=cases]"); if (tb) tb.textContent = `🩻 Ca bệnh (${nDoc()}/${DCASES.length})`; return; }
  if (e.target.closest("[data-dn]")) { DQ = { i: (DQ.i + 1) % DCASES.length, pick: null, opts: null }; drawCase(); $("#dcases").scrollIntoView({ behavior: RM ? "auto" : "smooth", block: "start" }); return; }
  const gt = e.target.closest("[data-gtask]"); if (gt) { GN.task = gt.dataset.gtask; gsave(); drawGform(); drawGen(); return; }
  const tc = e.target.closest("[data-tmc]"); if (tc) { GF.c = tc.dataset.tmc; put("glf", GF); drawGlFilters(); drawGlList(); return; }
  const tl = e.target.closest("[data-tml]"); if (tl) { GF.lv = +tl.dataset.tml; put("glf", GF); drawGlFilters(); drawGlList(); return; }
  if (e.target.closest("[data-tmu]")) { GF.unk = !GF.unk; put("glf", GF); drawGlFilters(); drawGlList(); return; }
  const ts = e.target.closest("[data-tms]"); if (ts) { GF.sort = ts.dataset.tms; put("glf", GF); drawGlFilters(); drawGlList(); return; }
  const fd = e.target.closest("[data-fcd]"); if (fd && FC) { FC.dir = fd.dataset.fcd; put("fcdir", FC.dir); FC.flip = false; drawFlash(); return; }
  const gq = e.target.closest("[data-gqo]"); if (gq) return gqAnswer(+gq.dataset.gqi, gq.dataset.gqo);
  const o = e.target.closest(".opt[data-q]"); if (o) return answer(+o.dataset.q, +o.dataset.o);
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.matches("[data-gl]")) { GD.lr = +(1e-3 * 1000 ** +t.value).toPrecision(2); $("[data-glv]").textContent = GD.lr; gdSave(); drawGD(); }
  if (t.matches("[data-gb]")) { GD.beta = +t.value; $("[data-gbv]").textContent = GD.beta; gdSave(); drawGD(); }
  if (t.matches("[data-gn]")) { GD.noise = +t.value; $("[data-gnv]").textContent = GD.noise; gdSave(); drawGD(); }
  if (t.matches("[data-gt]")) { GD.steps = +t.value; $("[data-gtv]").textContent = GD.steps; gdSave(); drawGD(); }
  if (t.id === "tmq") { GQ = t.value; clearTimeout(drawGlList.t); drawGlList.t = setTimeout(drawGlList, 120); }
  if (t.id === "dlog") { put("doclog", t.value); drawDiag(); }
  if (t.dataset.or) { const [c, k] = t.dataset.or.split("|"); (OCR.res[c] = OCR.res[c] || {})[k] = t.value; put("ocr", OCR); drawOcRes(); }
  if (t.dataset.pr) { const [c, sd, k] = t.dataset.pr.split("|"); ((PR.res[c] = PR.res[c] || {})[sd] = (PR.res[c] || {})[sd] || {})[k] = t.value; put("proj", PR); drawPjRes(); }
  if (t.dataset.vv && t.tagName === "INPUT") { const v = +t.value; if (v > 0) { VV[t.dataset.vv] = v; VV.pre = ["b", "s", "r"].includes(t.dataset.vv) ? VV.pre : "custom"; if (VV.pre === "custom") { const p = $("#vpre"); if (p) p.value = "custom"; } put("vram", VV); drawVram(); } }
  if (t.dataset.gv && t.tagName === "INPUT") { const k = t.dataset.gv; GN[k] = t.type === "number" ? Math.max(0, +t.value || 0) : t.value.replace(/["\\\n]/g, ""); gsave(); drawGen(); }
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.id === "fcdeck") location.hash = "#/flash/" + t.value;
  if (t.id === "gqdeck") location.hash = "#/gquiz/" + t.value;
  if (t.id === "vpre") { const m = VPRE.find(x => x.k === t.value); VV.pre = t.value; if (m) Object.assign(VV, { p: m.p, h: m.h, L: m.L, a: m.a, V: m.V, lm: m.lm, s: m.s }); put("vram", VV); drawVform(); drawVram(); }
  if (t.id === "vmeth") { VV.meth = t.value; put("vram", VV); drawVram(); }
  if (t.dataset.vv === "lm") { VV.lm = t.value === "1"; VV.pre = "custom"; $("#vpre").value = "custom"; put("vram", VV); drawVram(); }
  if (t.id === "vgc") { VV.gc = t.checked; put("vram", VV); drawVram(); }
  if (t.id === "vfa") { VV.fa = t.checked; put("vram", VV); drawVram(); }
  if (t.id === "vgpu") { VV.gpu = +t.value; put("vram", VV); drawVram(); }
  if (t.dataset.gv && t.tagName === "SELECT") { GN[t.dataset.gv] = t.value; if (t.dataset.gv === "model") GN.seg = /phobert/i.test(t.value); gsave(); drawGform(); drawGen(); }
  if (t.dataset.gc) { GN[t.dataset.gc] = t.checked; gsave(); drawGen(); }
  if (t.dataset.ps) { PR.steps[t.dataset.ps] = t.checked; put("proj", PR); if (pjDone() === PJ_STEPS.length && t.checked) confetti(); rerender(); }
  if (t.dataset.os) { OCR.steps[t.dataset.os] = t.checked; put("ocr", OCR); if (ocDone() === OC_STEPS.length && t.checked) confetti(); rerender(); }
});
function setTheme(d) { document.body.classList.toggle("dark", d); $("#themeBtn").textContent = d ? "☀️" : "🌙"; put("dark", d); const m = $(".side .mtools [data-act=theme]"); if (m) m.textContent = d ? "☀️ Sáng" : "🌙 Tối"; }
setTheme(get("dark", false));
window.addEventListener("hashchange", route);
document.addEventListener("toggle", e => { const d = e.target; if (d.matches && d.matches("details.tmcard") && d.open) glOpen(d); }, true);
document.addEventListener("keydown", e => {
  if (e.key === "Escape") tmClose();
  const ae = document.activeElement, tag = ae ? ae.tagName : "";
  if (!FC || !$("#fcbox") || /INPUT|SELECT|TEXTAREA/.test(tag)) return;
  if (e.key === " " && !/BUTTON|^A$/.test(tag) || (e.key === " " || e.key === "Enter") && ae && ae.classList.contains("fc")) { e.preventDefault(); fcFlip(); }
  else if (FC.flip && ["1", "2", "3"].includes(e.key)) fcAnswer(+e.key - 1);
});
addEventListener("scroll", () => {
  const p = $("#tmpop"); if (!p || p.hidden || p.classList.contains("sheet") || !POPA) return;
  const r = POPA.getBoundingClientRect(); if (!POPA.isConnected || r.bottom < 0 || r.top > innerHeight) return tmClose();
  let top = r.bottom + 8; if (top + p.offsetHeight > innerHeight - 8) top = Math.max(8, r.top - p.offsetHeight - 8); p.style.top = top + "px";
}, { passive: true });
window.addEventListener("storage", e => { if (e.key && e.key.startsWith(P)) QS = get("quiz", {}); });
route();
