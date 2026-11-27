/* Widget của các bài: mỗi hàm WG.tên(el) dựng widget trong <div class="wg" data-wg="tên"> */

/* ---------- Bài 1: biến đổi tuyến tính 2×2 ---------- */
WG.lintrans = el => {
  const PRE = [["Co giãn", [2, 0, 0, .5]], ["Quay 30°", [.866, -.5, .5, .866]], ["Trượt", [1, 1, 0, 1]], ["Đối xứng", [1.5, .5, .5, 1]], ["Phản xạ", [1, 0, 0, -1]], ["Suy biến", [1, 2, .5, 1]]];
  let M = [1.5, .5, .5, 1];
  el.innerHTML = `<div class="wt">🔲 Ma trận 2×2 là một phép biến đổi mặt phẳng</div>
  <div class="chips">${PRE.map((p, i) => `<button data-lt="${i}">${p[0]}</button>`).join("")}</div>
  <div class="wrow">${["a", "b", "c", "d"].map((k, i) => `<label>${k} <input type="range" min="-2" max="2" step="0.1" data-lm="${i}" aria-label="${k}"></label><b data-lmv="${i}"></b>`).join("")}</div>
  <div data-cv></div><div data-lto></div>`;
  const P = mkCv(el, 520, 380), F = frm(P, [-3.4, 3.4, -2.5, 2.5]);
  const draw = () => {
    const [a, b, c, d] = M, T = (x, y) => [a * x + b * y, c * x + d * y];
    $$("[data-lm]", el).forEach(s => { s.value = M[+s.dataset.lm]; $(`[data-lmv="${s.dataset.lm}"]`, el).textContent = M[+s.dataset.lm].toFixed(2); });
    clr(P); grid(P, F, 1);
    const x = P.x; x.save(); x.strokeStyle = hexA(cssv("--acc"), .45); x.lineWidth = 1;
    for (let k = -6; k <= 6; k++) { poly(P, F, [T(k, -6), T(k, 6)], { col: x.strokeStyle, w: 1 }); poly(P, F, [T(-6, k), T(6, k)], { col: x.strokeStyle, w: 1 }); }
    x.restore();
    const sq = [T(0, 0), T(1, 0), T(1, 1), T(0, 1)]; x.save(); x.fillStyle = hexA("#d97706", .3); x.beginPath(); sq.forEach((p, i) => i ? x.lineTo(F.sx(p[0]), F.sy(p[1])) : x.moveTo(F.sx(p[0]), F.sy(p[1]))); x.closePath(); x.fill(); x.restore();
    const tr = a + d, det = a * d - b * c, disc = tr * tr / 4 - det, ev = [];
    if (disc >= -1e-12) { const s = Math.sqrt(Math.max(0, disc)); [tr / 2 + s, tr / 2 - s].forEach(l => { let v = Math.abs(b) > 1e-9 ? [b, l - a] : Math.abs(c) > 1e-9 ? [l - d, c] : (Math.abs(l - a) < 1e-9 ? [1, 0] : [0, 1]); const n = Math.hypot(...v); if (n > 1e-9) ev.push([l, v[0] / n, v[1] / n]); }); }
    ev.forEach((e, i) => { ln(P, F, e[2], -e[1], 0, { col: "#7c3aed", dash: [6, 5], w: 1.6 }); txt(P, F, `λ${i + 1} = ${e[0].toFixed(2)}`, [e[1] * 2.3 * (i ? -1 : 1), e[2] * 2.3 * (i ? -1 : 1)], { col: "#7c3aed", b: 1, dx: 4 }); });
    arrow(P, F, [0, 0], T(1, 0), { col: COLS[1] }); arrow(P, F, [0, 0], T(0, 1), { col: COLS[2] });
    txt(P, F, "A·e₁", T(1, 0), { col: COLS[1], b: 1, dx: 5, dy: -4 }); txt(P, F, "A·e₂", T(0, 1), { col: COLS[2], b: 1, dx: 5, dy: -4 });
    const rank = Math.abs(det) > 1e-9 ? 2 : (a || b || c || d) ? 1 : 0;
    $("[data-lto]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${det.toFixed(2)}</b><small>định thức det(A)</small></div><div><b>${ev.length ? ev.map(e => e[0].toFixed(2)).join(" ; ") : "phức"}</b><small>trị riêng</small></div><div><b>${rank}</b><small>hạng (rank)</small></div></div>
    <div class="verdict ${Math.abs(det) < 1e-9 ? "bad" : ""}">${Math.abs(det) < 1e-9 ? "det = 0: cả mặt phẳng bị ép xuống một đường thẳng. Ma trận suy biến, không có nghịch đảo (không thể “gỡ” phép biến đổi), hạng chỉ còn 1." : `Hình vuông đơn vị (cam) biến thành hình bình hành có diện tích |det| = ${Math.abs(det).toFixed(2)}${det < 0 ? "; det âm nghĩa là mặt phẳng bị lật" : ""}. ${ev.length ? "Đường tím là hướng vector riêng: điểm trên đó chỉ bị co giãn (nhân λ), không bị xoay hướng." : "Không có vector riêng thực: phép biến đổi xoay mọi hướng."}`}</div>`;
  };
  el.addEventListener("input", e => { const i = e.target.dataset.lm; if (i != null) { M[+i] = +e.target.value; draw(); } });
  el.addEventListener("click", e => { const b = e.target.closest("[data-lt]"); if (b) { M = PRE[+b.dataset.lt][1].slice(); $$("[data-lt]", el).forEach(x => x.classList.toggle("on", x === b)); draw(); } });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- Bài 2: gradient trên mặt phẳng ---------- */
WG.gradfield = el => {
  const FN = {
    round: ["Bát tròn: x² + y²", (x, y) => x * x + y * y, (x, y) => [2 * x, 2 * y]],
    flat: ["Bát dẹt: x² + 6y²", (x, y) => x * x + 6 * y * y, (x, y) => [2 * x, 12 * y]],
    tilt: ["Dạng toàn phương: ½xᵀAx, A = [[3,1],[1,1]]", (x, y) => 1.5 * x * x + x * y + .5 * y * y, (x, y) => [3 * x + y, x + y]],
    rosen: ["Thung lũng cong: (1−x)² + 3(y−x²)²", (x, y) => (1 - x) ** 2 + 3 * (y - x * x) ** 2, (x, y) => [-2 * (1 - x) - 12 * x * (y - x * x), 6 * (y - x * x)]]
  };
  let k = "tilt", pt = [1.2, -.6];
  el.innerHTML = `<div class="wt">🧭 Gradient: kéo điểm đỏ trên bản đồ đường mức</div><div class="chips">${Object.entries(FN).map(([key, v]) => `<button data-gf="${key}">${v[0]}</button>`).join("")}</div><div data-cv></div><div data-gfo></div>`;
  const P = mkCv(el, 520, 360), F = frm(P, [-2.4, 2.4, -1.65, 1.65]);
  const draw = () => {
    $$("[data-gf]", el).forEach(b => b.classList.toggle("on", b.dataset.gf === k));
    const [, f, g] = FN[k]; clr(P); const x = P.x, acc = cssv("--acc"), st = 4;
    for (let px = 0; px < P.W; px += st) for (let py = 0; py < P.H; py += st) { const v = f(F.ix(px + 2), F.iy(py + 2)), lv = Math.floor(Math.sqrt(Math.max(0, v)) * 3); x.fillStyle = hexA(acc, lv % 2 ? .07 : .17); x.fillRect(px, py, st, st); }
    grid(P, F, 1);
    const gv = g(...pt), n = Math.hypot(...gv), s = n > 1e-9 ? Math.min(1.1, .45 + n * .08) / n : 0;
    arrow(P, F, pt, [pt[0] + gv[0] * s, pt[1] + gv[1] * s], { col: COLS[1] }); arrow(P, F, pt, [pt[0] - gv[0] * s, pt[1] - gv[1] * s], { col: COLS[0] });
    txt(P, F, "∇f", [pt[0] + gv[0] * s, pt[1] + gv[1] * s], { col: COLS[1], b: 1, dx: 4 }); txt(P, F, "−∇f", [pt[0] - gv[0] * s, pt[1] - gv[1] * s], { col: COLS[0], b: 1, dx: 4 });
    dots(P, F, [[pt[0], pt[1], 1]], { r: 7 });
    const e = 1e-5, num = [(f(pt[0] + e, pt[1]) - f(pt[0] - e, pt[1])) / (2 * e), (f(pt[0], pt[1] + e) - f(pt[0], pt[1] - e)) / (2 * e)];
    $("[data-gfo]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>(${pt[0].toFixed(2)}, ${pt[1].toFixed(2)})</b><small>điểm đang xét</small></div><div><b>(${gv[0].toFixed(3)}, ${gv[1].toFixed(3)})</b><small>gradient theo công thức</small></div><div><b>(${num[0].toFixed(3)}, ${num[1].toFixed(3)})</b><small>gradient số (sai phân)</small></div></div>
    <p class="hint" style="margin:4px 0 0">Mũi tên đỏ ∇f chỉ hướng f <b>tăng nhanh nhất</b> và luôn vuông góc với đường mức (ranh giới các dải màu). Mũi tên xanh −∇f là hướng gradient descent sẽ đi (Bài 12). Độ dài ∇f = ${n.toFixed(2)}: càng gần đáy càng ngắn, ở đáy bằng 0.</p>`;
  };
  onDrag(P, F, p => { pt = [Math.max(-2.3, Math.min(2.3, p[0])), Math.max(-1.6, Math.min(1.6, p[1]))]; draw(); });
  el.addEventListener("click", e => { const b = e.target.closest("[data-gf]"); if (b) { k = b.dataset.gf; draw(); } });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- Bài 3: quy tắc Bayes với 1000 người ---------- */
WG.bayes = el => {
  const S = { prev: 1, sens: 95, spec: 95 };
  el.innerHTML = `<div class="wt">🧪 Xét nghiệm dương tính: khả năng thật sự mắc bệnh là bao nhiêu?</div>
  <div class="slider-row"><label>Tỉ lệ mắc bệnh p(B)</label><input type="range" min="0.1" max="30" step="0.1" value="1" data-by="prev" aria-label="Tỉ lệ mắc bệnh"><b data-byv="prev"></b></div>
  <div class="slider-row"><label>Độ nhạy p(+ | B)</label><input type="range" min="50" max="99.9" step="0.1" value="95" data-by="sens" aria-label="Độ nhạy"><b data-byv="sens"></b></div>
  <div class="slider-row"><label>Độ đặc hiệu p(− | không B)</label><input type="range" min="50" max="99.9" step="0.1" value="95" data-by="spec" aria-label="Độ đặc hiệu"><b data-byv="spec"></b></div><div data-byo></div>`;
  const upd = () => {
    Object.keys(S).forEach(k => $(`[data-byv=${k}]`, el).textContent = S[k] + "%");
    const N = 1000, sick = Math.round(N * S.prev / 100), tp = Math.round(sick * S.sens / 100), fp = Math.round((N - sick) * (1 - S.spec / 100)), fn = sick - tp, post = tp + fp ? tp / (tp + fp) : 0;
    const exact = (S.prev / 100 * S.sens / 100) / (S.prev / 100 * S.sens / 100 + (1 - S.prev / 100) * (1 - S.spec / 100));
    const cells = []; for (let i = 0; i < N; i++) cells.push(i < tp ? "tp" : i < sick ? "fn" : i < sick + fp ? "fp" : "tn");
    $("[data-byo]", el).innerHTML = `<div class="bygrid" aria-label="1000 người">${cells.map(c => `<i class="${c}"></i>`).join("")}</div>
    <div class="legend"><span class="tp">■ bệnh, dương tính: ${tp}</span><span class="fn">■ bệnh, âm tính: ${fn}</span><span class="fp">■ không bệnh, dương tính: ${fp}</span><span class="tn">■ không bệnh, âm tính: ${N - sick - fp}</span></div>
    <div class="fbout">p(B | +) = p(+ | B)·p(B) / p(+) = ${tp} / (${tp} + ${fp}) ≈ <b>${(exact * 100).toFixed(1)}%</b></div>
    <div class="verdict ${exact < .5 ? "bad" : "good"}">${exact < .5 ? `Dù xét nghiệm “chính xác ${S.sens}%”, người có kết quả dương tính chỉ có khoảng ${(exact * 100).toFixed(0)}% khả năng mắc bệnh, vì người khoẻ đông hơn rất nhiều nên số dương tính giả (${fp}) lấn át. Đây là lý do prior p(B) quan trọng.` : `Khi bệnh đủ phổ biến hoặc xét nghiệm đủ đặc hiệu, kết quả dương tính mới đáng tin (${(exact * 100).toFixed(0)}%).`}</div>`;
  };
  el.addEventListener("input", e => { const k = e.target.dataset.by; if (k) { S[k] = +e.target.value; upd(); } });
  upd();
};

/* ---------- Bài 4: MLE và MAP cho đồng xu ---------- */
WG.coin = el => {
  const S = { n: 10, k: 9, a: 2, b: 2 };
  el.innerHTML = `<div class="wt">🪙 Đồng xu: ước lượng xác suất ngửa θ</div>
  ${[["n", "Số lần tung n", 0, 100], ["k", "Số lần ngửa k", 0, 100], ["a", "Prior Beta: a", 1, 30], ["b", "Prior Beta: b", 1, 30]].map(r => `<div class="slider-row"><label>${r[1]}</label><input type="range" min="${r[2]}" max="${r[3]}" step="1" value="${S[r[0]]}" data-cn="${r[0]}" aria-label="${r[1]}"><b data-cnv="${r[0]}"></b></div>`).join("")}<div data-cno></div>`;
  const upd = () => {
    S.k = Math.min(S.k, S.n); const ks = $("[data-cn=k]", el); ks.max = S.n; ks.value = S.k;
    Object.keys(S).forEach(k => $(`[data-cnv=${k}]`, el).textContent = S[k]);
    const th = Array.from({ length: 201 }, (_, i) => Math.min(.9995, Math.max(.0005, i / 200)));
    const logb = (a, b) => th.map(t => (a - 1) * Math.log(t) + (b - 1) * Math.log(1 - t)), sc = l => { const m = Math.max(...l); return l.map(v => Math.exp(v - m)); };
    const lik = sc(logb(S.k + 1, S.n - S.k + 1)), pri = sc(logb(S.a, S.b)), pos = sc(logb(S.k + S.a, S.n - S.k + S.b));
    const mle = S.n ? S.k / S.n : null, map = (S.k + S.a - 1) / (S.n + S.a + S.b - 2), pm = (S.k + S.a) / (S.n + S.a + S.b);
    const marks = [mle != null ? { i: Math.round(mle * 200), t: "MLE" } : null, { i: Math.round(map * 200), t: "MAP", c: "s3" }].filter(Boolean);
    $("[data-cno]", el).innerHTML = lineChart([{ n: "likelihood (theo dữ liệu)", v: S.n ? lik : th.map(() => NaN), c: "s1" }, { n: "prior Beta(a, b)", v: pri, c: "s2" }, { n: "posterior", v: pos, c: "s3" }], { h: 200, min: 0, max: 1, x0: "θ = 0", xn: "θ = 1", marks, label: "Likelihood, prior và posterior" }) +
      `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${mle == null ? "—" : mle.toFixed(3)}</b><small>MLE = k / n</small></div><div><b>${map.toFixed(3)}</b><small>MAP = (k+a−1)/(n+a+b−2)</small></div><div><b>${pm.toFixed(3)}</b><small>kỳ vọng posterior</small></div></div>
      <div class="verdict ${S.n && S.n <= 5 && (S.k === 0 || S.k === S.n) ? "bad" : ""}">${S.n && S.n <= 5 && (S.k === 0 || S.k === S.n) ? `Chỉ ${S.n} lần tung mà toàn ${S.k ? "ngửa" : "sấp"}: MLE kết luận θ = ${mle}, tức đồng xu <b>không bao giờ</b> ra mặt kia. MAP nhờ prior nên thận trọng hơn (${map.toFixed(2)}): đó là cách MAP chống overfitting khi ít dữ liệu.` : "Dữ liệu càng nhiều thì likelihood càng nhọn và lấn át prior: MLE và MAP tiến lại gần nhau. Prior a, b lớn giống như “đã thấy trước” a − 1 lần ngửa và b − 1 lần sấp."}</div>`;
  };
  el.addEventListener("input", e => { const k = e.target.dataset.cn; if (k) { S[k] = +e.target.value; upd(); } });
  upd();
};

/* ---------- Bài 5: nhận diện loại bài toán ---------- */
WG.tasktype = el => {
  const T = ["Phân loại", "Hồi quy", "Phân cụm", "Dịch máy", "Hoàn thiện dữ liệu"];
  const Q = [["Dự đoán giá căn hộ từ diện tích, số phòng, quận", 1, "Đầu ra là một số thực: hồi quy, học có giám sát (có giá thật để học)."],
    ["Lọc email: spam hay không spam", 0, "Đầu ra là một trong hai nhãn: phân loại, có giám sát."],
    ["Chia khách hàng thành các nhóm có hành vi mua sắm giống nhau, không có nhãn nhóm sẵn", 2, "Không có nhãn, chỉ gom điểm gần nhau: phân cụm, học không giám sát."],
    ["Chuyển câu tiếng Anh thành câu tiếng Việt", 3, "Đầu vào và đầu ra đều là chuỗi: dịch máy, học từ các cặp câu song ngữ."],
    ["Đoán điểm đánh giá còn trống trong bảng người dùng × phim", 4, "Điền các ô thiếu của một ma trận: completion, nền tảng của hệ gợi ý (Phần V)."],
    ["Nhận diện chữ số viết tay 0–9 trong ảnh", 0, "10 lớp rời rạc: phân loại nhiều lớp."],
    ["Dự báo nhiệt độ cao nhất ngày mai", 1, "Một số thực liên tục: hồi quy."],
    ["Gom các bài báo cùng chủ đề khi không ai gán nhãn chủ đề", 2, "Không nhãn: phân cụm (có thể dùng K-means trên vector đặc trưng của văn bản)."]];
  let i = 0, pick = null, score = 0, done = 0;
  const draw = () => {
    const q = Q[i];
    el.innerHTML = `<div class="wt">🧩 Đây là bài toán gì? (${i + 1}/${Q.length} · đúng ${score}/${done})</div><div class="fbout" style="margin-top:0">${esc(q[0])}</div>
    <div class="chips" style="margin-top:10px">${T.map((t, k) => `<button data-tt="${k}" class="${pick == null ? "" : k === q[1] ? "on" : k === pick ? "bad" : ""}" ${pick != null ? "disabled" : ""}>${t}</button>`).join("")}</div>
    ${pick != null ? `<div class="verdict ${pick === q[1] ? "good" : "bad"}">${pick === q[1] ? "✅ Đúng. " : `❌ Đáp án: ${T[q[1]]}. `}${esc(q[2])}</div><div class="tmacts"><button class="btn sm acc" data-ttn>${i + 1 < Q.length ? "Câu tiếp →" : "↺ Làm lại"}</button></div>` : ""}`;
  };
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-tt]"); if (b && pick == null) { pick = +b.dataset.tt; done++; if (pick === Q[i][1]) score++; draw(); }
    if (e.target.closest("[data-ttn]")) { if (i + 1 < Q.length) i++; else { i = 0; score = 0; done = 0; } pick = null; draw(); }
  });
  draw();
};

/* ---------- Bài 6: bag of words ---------- */
WG.bow = el => {
  let mode = "count";
  el.innerHTML = `<div class="wt">👜 Bag of words: mỗi dòng là một văn bản</div>
  <textarea data-bw rows="3" style="width:100%;font:inherit;padding:8px 10px;border-radius:10px;border:1.5px solid var(--line);background:var(--paper)">Học máy rất thú vị và học máy không khó
Học sâu là một nhánh của học máy
Hôm nay trời rất đẹp</textarea>
  <div class="chips"><button data-bm="count">Đếm số lần</button><button data-bm="bin">Có / không</button><button data-bm="unit">Chuẩn hoá độ dài 1</button></div><div data-bwo></div>`;
  const upd = () => {
    $$("[data-bm]", el).forEach(b => b.classList.toggle("on", b.dataset.bm === mode));
    const docs = $("[data-bw]", el).value.split("\n").map(s => s.trim()).filter(Boolean).slice(0, 6);
    const toks = docs.map(d => d.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []), voc = [...new Set(toks.flat())].sort((a, b) => a.localeCompare(b, "vi"));
    const M = toks.map(t => { let v = voc.map(w => t.filter(x => x === w).length); if (mode === "bin") v = v.map(x => +(x > 0)); if (mode === "unit") { const n = Math.hypot(...v) || 1; v = v.map(x => x / n); } return v; });
    const cos = (a, b) => { const n = Math.hypot(...a) * Math.hypot(...b); return n ? dot(a, b) / n : 0; };
    const f = v => mode === "unit" ? v.toFixed(2) : v;
    $("[data-bwo]", el).innerHTML = docs.length ? `<div class="xkwrap"><table class="mtx"><tr><th></th>${voc.map(w => `<th>${esc(w)}</th>`).join("")}</tr>${M.map((r, i) => `<tr><th>VB ${i + 1}</th>${r.map(v => `<td class="${v ? "pred" : ""}">${f(v)}</td>`).join("")}</tr>`).join("")}</table></div>
    <p class="hint">Từ điển có <b>${voc.length}</b> từ, nên mỗi văn bản thành một vector ${voc.length} chiều, phần lớn là số 0 (vector thưa). Thứ tự từ bị bỏ qua: “chó cắn mèo” và “mèo cắn chó” có cùng vector.</p>
    ${docs.length > 1 ? `<div class="fbout">Độ giống nhau cosine: ${docs.map((_, i) => docs.map((_, j) => j > i ? `VB${i + 1}–VB${j + 1}: <b>${cos(M[i], M[j]).toFixed(2)}</b>` : "").filter(Boolean).join(" · ")).filter(Boolean).join(" · ")}</div>` : ""}` : "";
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-bw]")) upd(); });
  el.addEventListener("click", e => { const b = e.target.closest("[data-bm]"); if (b) { mode = b.dataset.bm; upd(); } });
  upd();
};

/* ---------- Bài 7: linear regression kéo thả ---------- */
WG.linreg = el => {
  const r = rng(3), base = () => Array.from({ length: 12 }, (_, i) => { const x = .6 + i * .75 + (r() - .5) * .4; return [x, 1.2 + .65 * x + gauss(r) * .55]; });
  let pts = base(), man = false, mw = .4, mb = 3, drag = -1;
  el.innerHTML = `<div class="wt">📈 Kéo điểm, bấm chỗ trống để thêm điểm</div>
  <div class="tmacts" style="margin:4px 0"><button class="btn sm ghost" data-lr="out">+ Điểm ngoại lai</button><button class="btn sm ghost" data-lr="reset">Đặt lại</button><label class="chk" style="margin:0"><input type="checkbox" data-lrm> Tự chỉnh đường thẳng của tôi</label></div>
  <div data-lrs hidden><div class="slider-row"><label>hệ số góc w</label><input type="range" min="-1" max="2" step="0.01" value="0.4" data-lrw aria-label="hệ số góc"><b data-lrwv></b></div><div class="slider-row"><label>hệ số chặn b</label><input type="range" min="-3" max="8" step="0.05" value="3" data-lrb aria-label="hệ số chặn"><b data-lrbv></b></div></div><div data-cv></div><div data-lro></div>`;
  const P = mkCv(el, 520, 340), F = frm(P, [0, 10, 0, 10]);
  const fit = () => { const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n; let sxy = 0, sxx = 0; pts.forEach(p => { sxy += (p[0] - mx) * (p[1] - my); sxx += (p[0] - mx) ** 2; }); const w = sxx ? sxy / sxx : 0; return [w, my - w * mx]; };
  const loss = (w, b) => pts.reduce((s, p) => s + (p[1] - w * p[0] - b) ** 2, 0) / (2 * pts.length);
  const draw = () => {
    const [w, b] = fit(); clr(P); grid(P, F, 1);
    const x = P.x; x.save(); x.strokeStyle = hexA("#e11d48", .55); x.lineWidth = 1.5; x.setLineDash([3, 3]);
    pts.forEach(p => { const yy = (man ? mw : w) * p[0] + (man ? mb : b); x.beginPath(); x.moveTo(F.sx(p[0]), F.sy(p[1])); x.lineTo(F.sx(p[0]), F.sy(yy)); x.stroke(); }); x.restore();
    ln(P, F, w, -1, b, { col: cssv("--acc"), w: 3, a: man ? .45 : 1 }); if (man) ln(P, F, mw, -1, mb, { col: "#d97706", w: 3 });
    dots(P, F, pts.map(p => [p[0], p[1], 0]), { r: 6 });
    $("[data-lrwv]", el).textContent = mw.toFixed(2); $("[data-lrbv]", el).textContent = mb.toFixed(2);
    $("[data-lro]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(${man ? 3 : 2},1fr)"><div><b>ŷ = ${w.toFixed(2)}x ${b < 0 ? "−" : "+"} ${Math.abs(b).toFixed(2)}</b><small>nghiệm bình phương tối thiểu (${pts.length} điểm)</small></div><div><b>${loss(w, b).toFixed(3)}</b><small>L nhỏ nhất có thể</small></div>${man ? `<div class="warn"><b>${loss(mw, mb).toFixed(3)}</b><small>L của đường cam</small></div>` : ""}</div>
    <p class="hint" style="margin:4px 0 0">Đoạn nét đứt là sai số của từng điểm; L = (1/2N)·Σ(sai số)². Thử thêm một điểm ngoại lai: vì sai số bị <b>bình phương</b>, một điểm ở xa kéo cả đường lệch đi đáng kể.</p>`;
  };
  onDrag(P, F, (p, k) => {
    if (k === "down") { drag = pts.findIndex(q => Math.hypot(F.sx(q[0]) - F.sx(p[0]), F.sy(q[1]) - F.sy(p[1])) < 14); if (drag < 0 && pts.length < 40) { pts.push(p); drag = pts.length - 1; } }
    else if (drag >= 0 && k === "move") pts[drag] = [Math.max(0, Math.min(10, p[0])), Math.max(0, Math.min(10, p[1]))];
    if (k === "up") drag = -1; draw();
  });
  el.addEventListener("click", e => { const b = e.target.closest("[data-lr]"); if (!b) return; if (b.dataset.lr === "out") pts.push([8.8, .6]); else pts = base(); draw(); });
  el.addEventListener("change", e => { if (e.target.matches("[data-lrm]")) { man = e.target.checked; $("[data-lrs]", el).hidden = !man; draw(); } });
  el.addEventListener("input", e => { if (e.target.matches("[data-lrw]")) mw = +e.target.value; if (e.target.matches("[data-lrb]")) mb = +e.target.value; draw(); });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- Bài 8: overfitting và regularization ---------- */
function solveLin(A, b) {
  const n = b.length, M = A.map((r, i) => [...r, b[i]]);
  for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; const d = M[c][c] || 1e-12; for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c] / d; for (let j = c; j <= n; j++) M[r][j] -= f * M[c][j]; } }
  return M.map((r, i) => r[n] / (r[i] || 1e-12));
}
function ridgePoly(P, d, lam) { const Phi = P.map(p => Array.from({ length: d + 1 }, (_, i) => p[0] ** i)), A = Array.from({ length: d + 1 }, (_, i) => Array.from({ length: d + 1 }, (_, j) => Phi.reduce((s, r) => s + r[i] * r[j], 0) + (i === j && i > 0 ? lam : 0))), b = Array.from({ length: d + 1 }, (_, i) => Phi.reduce((s, r, k) => s + r[i] * P[k][1], 0)); const w = solveLin(A, b); return x => w.reduce((s, wi, i) => s + wi * x ** i, 0); }
WG.overfit = el => {
  const r = rng(11), f0 = x => Math.sin(3 * x), TR = Array.from({ length: 15 }, (_, i) => { const x = -1 + 2 * i / 14 + (r() - .5) * .08; return [x, f0(x) + gauss(r) * .2]; }), VA = Array.from({ length: 60 }, () => { const x = -1 + 2 * r(); return [x, f0(x) + gauss(r) * .2]; });
  let d = 3, ll = -10;
  el.innerHTML = `<div class="wt">🎯 Hồi quy đa thức bậc d, có regularization λ‖w‖²</div>
  <div class="slider-row"><label>Bậc d</label><input type="range" min="1" max="14" value="3" data-ofd aria-label="Bậc đa thức"><b data-ofdv></b></div>
  <div class="slider-row"><label>log₁₀ λ</label><input type="range" min="-10" max="2" step="0.5" value="-10" data-ofl aria-label="log lambda"><b data-oflv></b></div><div data-cv></div><div data-ofo></div>`;
  const P = mkCv(el, 520, 280), F = frm(P, [-1.08, 1.08, -2.2, 2.2]);
  const mse = (g, S) => S.reduce((s, p) => s + (g(p[0]) - p[1]) ** 2, 0) / S.length;
  const draw = () => {
    const lam = 10 ** ll, g = ridgePoly(TR, d, lam); $("[data-ofdv]", el).textContent = d; $("[data-oflv]", el).textContent = ll <= -10 ? "≈ 0" : ll;
    clr(P); grid(P, F, 1); poly(P, F, Array.from({ length: 121 }, (_, i) => { const x = -1.05 + 2.1 * i / 120; return [x, f0(x)]; }), { col: cssv("--muted"), dash: [5, 5], w: 1.5 });
    dots(P, F, VA.map(p => [p[0], p[1], 3]), { r: 3 }); dots(P, F, TR.map(p => [p[0], p[1], 0]), { r: 5.5 });
    poly(P, F, Array.from({ length: 241 }, (_, i) => { const x = -1.05 + 2.1 * i / 240; return [x, Math.max(-2.3, Math.min(2.3, g(x)))]; }), { col: COLS[1], w: 2.6 });
    const tr = mse(g, TR), va = mse(g, VA), curves = Array.from({ length: 14 }, (_, k) => { const h = ridgePoly(TR, k + 1, lam); return [mse(h, TR), Math.min(3, mse(h, VA))]; });
    const st = va > tr * 2.5 && va > .08 ? ["bad", "Overfit: đường uốn theo cả nhiễu của 15 điểm train (xanh), lỗi train rất nhỏ nhưng lỗi trên dữ liệu mới (cam) lớn."] : tr > .12 ? ["", "Underfit: mô hình quá đơn giản (hoặc λ quá lớn), sai nhiều ở cả train lẫn dữ liệu mới."] : ["good", "Vừa: bắt được hình dạng chính, lỗi trên dữ liệu mới thấp."];
    $("[data-ofo]", el).innerHTML = `<div class="legend"><span class="k0">● train (15 điểm)</span><span class="k3">● dữ liệu mới</span><span class="k1">━ mô hình</span><span class="hint">┄ hàm thật</span></div>
    <div class="stats sm" style="grid-template-columns:repeat(2,1fr)"><div><b>${tr.toFixed(3)}</b><small>MSE train</small></div><div class="${va > .1 ? "warn" : ""}"><b>${va > 9.99 ? ">10" : va.toFixed(3)}</b><small>MSE dữ liệu mới</small></div></div><div class="verdict ${st[0]}">${st[1]}</div>
    ${lineChart([{ n: "MSE train", v: curves.map(c => c[0]), c: "s1" }, { n: "MSE dữ liệu mới", v: curves.map(c => c[1]), c: "s2" }], { h: 170, min: 0, x0: "bậc 1", xn: "bậc 14", marks: [{ i: d - 1, t: "đang chọn" }], label: "Lỗi theo bậc đa thức" })}`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-ofd]")) d = +e.target.value; if (e.target.matches("[data-ofl]")) ll = +e.target.value; draw(); });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- bộ sinh dữ liệu 2D dùng chung ---------- */
const DS = {
  blobs: (seed, C, n, sd) => { const r = rng(seed), out = []; C.forEach((c, k) => { for (let i = 0; i < n; i++) out.push([c[0] + gauss(r) * sd, c[1] + gauss(r) * sd, k]); }); return out; },
  spiral: (seed, n = 60, K = 3, noise = .18) => { const r = rng(seed), out = []; for (let k = 0; k < K; k++) for (let i = 0; i < n; i++) { const rr = .08 + .92 * i / (n - 1), t = k * 4.2 + rr * 4.4 + gauss(r) * noise; out.push([rr * Math.sin(t) * 2.4, rr * Math.cos(t) * 2.4, k]); } return out; },
  xor: (seed, n = 40) => { const r = rng(seed), out = []; for (let i = 0; i < 4 * n; i++) { const x = (r() - .5) * 4.6, y = (r() - .5) * 4.6; if (Math.abs(x) < .2 || Math.abs(y) < .2) continue; out.push([x, y, +(x * y > 0)]); } return out; },
  circles: (seed, n = 80) => { const r = rng(seed), out = []; for (let i = 0; i < n; i++) { const t = r() * 6.283, a = r() < .5, rr = a ? .75 + gauss(r) * .15 : 1.9 + gauss(r) * .18; out.push([rr * Math.cos(t), rr * Math.sin(t), a ? 0 : 1]); } return out; }
};

/* ---------- Bài 9: KNN ---------- */
WG.knn = el => {
  const pts = DS.blobs(4, [[-1.3, 1], [1.4, 1.2], [0, -1.4]], 18, .85).concat([[1.2, -.9, 0], [-1.6, -1.5, 1]]);
  let K = 5, wt = false, q = [.2, .1];
  el.innerHTML = `<div class="wt">📍 Bấm hoặc kéo trên hình để đặt điểm cần phân loại (★)</div>
  <div class="slider-row"><label>Số láng giềng K</label><input type="range" min="1" max="25" step="1" value="5" data-kk aria-label="K"><b data-kkv></b></div>
  <label class="chk"><input type="checkbox" data-kw> Láng giềng gần hơn được bầu nặng hơn (trọng số 1/khoảng cách)</label><div data-cv></div><div data-ko></div>`;
  const P = mkCv(el, 520, 360), F = frm(P, [-3.6, 3.6, -3.4, 3.4]);
  const vote = (x, y, k) => { const d = pts.map(p => [Math.hypot(p[0] - x, p[1] - y), p[2]]).sort((a, b) => a[0] - b[0]).slice(0, k), s = [0, 0, 0]; d.forEach(e => s[e[1]] += wt ? 1 / (e[0] + 1e-6) : 1); return { s, d, c: s.indexOf(Math.max(...s)) }; };
  const draw = () => {
    $("[data-kkv]", el).textContent = K; clr(P); bgMap(P, F, (x, y) => vote(x, y, K).c, 7); grid(P, F, 1);
    const v = vote(q[0], q[1], K), R = v.d[v.d.length - 1][0];
    P.x.save(); P.x.strokeStyle = cssv("--ink"); P.x.setLineDash([4, 4]); P.x.beginPath(); P.x.arc(F.sx(q[0]), F.sy(q[1]), F.sx(R) - F.sx(0), 0, 7); P.x.stroke(); P.x.restore();
    const near = new Set(v.d.map(e => e)); dots(P, F, pts, { r: 5, ring: p => v.d.some(e => Math.abs(Math.hypot(p[0] - q[0], p[1] - q[1]) - e[0]) < 1e-9 && e[1] === p[2]) });
    txt(P, F, "★", q, { sz: 26, al: "center", dy: 9, col: COLS[v.c] });
    const nm = ["xanh", "đỏ", "lục"];
    $("[data-ko]", el).innerHTML = `<div class="fbout">K = ${K} láng giềng gần nhất (viền đen): ${v.s.map((s, i) => `${nm[i]} <b>${wt ? s.toFixed(1) : s}</b>`).join(" · ")} → ★ thuộc lớp <b style="color:${COLS[v.c]}">${nm[v.c]}</b></div>
    <p class="hint">Màu nền là lớp KNN sẽ dự đoán ở mỗi vị trí. K = 1: ranh giới lởm chởm, đi vòng qua cả hai điểm “lạc” (overfit). K lớn: ranh giới trơn, nhưng K quá lớn thì lớp đông điểm lấn át (underfit).</p>`;
  };
  onDrag(P, F, p => { q = p; draw(); });
  el.addEventListener("input", e => { if (e.target.matches("[data-kk]")) { K = +e.target.value; draw(); } });
  el.addEventListener("change", e => { if (e.target.matches("[data-kw]")) { wt = e.target.checked; draw(); } });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- Bài 10: K-means từng bước ---------- */
WG.kmeans = el => {
  const SETS = { blobs: ["3 cụm tròn", () => DS.blobs(7, [[-1.6, 1.3], [1.7, 1.1], [0, -1.6]], 35, .55).map(p => [p[0], p[1]])], four: ["4 cụm lệch cỡ", () => DS.blobs(9, [[-2, 1.8], [2, 2], [-1.8, -1.8], [1.5, -1.2]], 30, .5).map((p, i) => [p[0] * (i >= 90 ? 1.8 : 1), p[1], 0]).map(p => [p[0], p[1]])], moons: ["2 vầng trăng", () => { const r = rng(3), o = []; for (let i = 0; i < 120; i++) { const t = Math.PI * r(), a = i % 2; o.push(a ? [1.6 * Math.cos(t) - .8, 1.6 * Math.sin(t) - .4 + gauss(r) * .12] : [1.6 * Math.cos(t + Math.PI) + .8, 1.6 * Math.sin(t + Math.PI) + .4 + gauss(r) * .12]); } return o; }] };
  let set = "blobs", X = SETS[set][1](), K = 3, C = [], lab = [], hist = [], phase = 0, seed = 1;
  el.innerHTML = `<div class="wt">🎯 K-means: xen kẽ “gán điểm” và “dời tâm”</div>
  <div class="chips">${Object.entries(SETS).map(([k, v]) => `<button data-kmd="${k}">${v[0]}</button>`).join("")}</div>
  <div class="slider-row"><label>Số cụm K</label><input type="range" min="1" max="6" value="3" data-kmk aria-label="K"><b data-kmkv></b></div>
  <div class="tmacts"><button class="btn sm ghost" data-kma="init">🎲 Khởi tạo lại</button><button class="btn sm acc" data-kma="step">Bước tiếp</button><button class="btn sm ghost" data-kma="run">Chạy đến khi hội tụ</button></div><div data-cv></div><div data-kmo></div>`;
  const J = () => X.reduce((s, p, i) => s + (lab[i] == null ? 0 : (p[0] - C[lab[i]][0]) ** 2 + (p[1] - C[lab[i]][1]) ** 2), 0);
  const init = () => { const r = rng(seed++); C = Array.from({ length: K }, () => { const p = X[Math.floor(r() * X.length)]; return [p[0], p[1]]; }); lab = X.map(() => null); hist = []; phase = 0; };
  const assign = () => { let ch = 0; X.forEach((p, i) => { let b = 0, bd = 1e9; C.forEach((c, k) => { const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2; if (d < bd) { bd = d; b = k; } }); if (lab[i] !== b) ch++; lab[i] = b; }); return ch; };
  const update = () => { let mv = 0; C = C.map((c, k) => { const m = X.filter((_, i) => lab[i] === k); if (!m.length) return c; const n = [m.reduce((s, p) => s + p[0], 0) / m.length, m.reduce((s, p) => s + p[1], 0) / m.length]; mv += Math.hypot(n[0] - c[0], n[1] - c[1]); return n; }); return mv; };
  const P = mkCv(el, 520, 340), F = frm(P, [-4, 4, -3.4, 3.4]);
  const draw = (msg = "") => {
    $$("[data-kmd]", el).forEach(b => b.classList.toggle("on", b.dataset.kmd === set)); $("[data-kmkv]", el).textContent = K;
    clr(P); if (lab[0] != null) bgMap(P, F, (x, y) => { let b = 0, bd = 1e9; C.forEach((c, k) => { const d = (x - c[0]) ** 2 + (y - c[1]) ** 2; if (d < bd) { bd = d; b = k; } }); return b; }, 8);
    grid(P, F, 1); dots(P, F, X.map((p, i) => [p[0], p[1], lab[i]]), { r: 4.2 });
    C.forEach((c, k) => { txt(P, F, "✚", c, { sz: 26, al: "center", dy: 9, col: cssv("--ink") }); txt(P, F, "✚", c, { sz: 20, al: "center", dy: 7, col: COLS[k] }); });
    $("[data-kmo]", el).innerHTML = `<div class="fbout">${msg || (lab[0] == null ? "Đã chọn ngẫu nhiên K tâm (✚). Bấm “Bước tiếp” để gán mỗi điểm về tâm gần nhất." : phase ? "Vừa gán xong: mỗi điểm mang màu của tâm gần nhất. Bước tiếp: dời mỗi tâm về trung bình các điểm của nó." : "Vừa dời tâm. Bước tiếp: gán lại các điểm.")}</div>
    ${hist.length > 1 ? lineChart([{ n: "J = tổng bình phương khoảng cách tới tâm", v: hist, c: "s1" }], { h: 140, min: 0, x0: 1, xn: hist.length, xl: "bước", label: "Hàm mất mát K-means" }) : ""}
    <p class="hint">J không bao giờ tăng sau mỗi bước, nên thuật toán luôn dừng; nhưng có thể dừng ở nghiệm chưa tốt nhất. Thử “Khởi tạo lại” vài lần, hoặc đổi sang “2 vầng trăng” để thấy K-means chỉ tạo được các cụm dạng lồi.</p>`;
  };
  const step = () => { if (phase === 0) { const ch = assign(); phase = 1; hist.push(J()); return ch; } const mv = update(); phase = 0; hist.push(J()); return mv > 1e-9 ? 1 : 0; };
  el.addEventListener("click", e => {
    const d = e.target.closest("[data-kmd]"), a = e.target.closest("[data-kma]");
    if (d) { set = d.dataset.kmd; X = SETS[set][1](); init(); draw(); }
    if (a) { const k = a.dataset.kma; if (k === "init") { init(); draw(); } if (k === "step") { step(); draw(); } if (k === "run") { let n = 0, ch = 1; while (n < 200) { ch = step(); n++; if (phase === 1 && ch === 0 && n > 1) break; } draw(`Hội tụ: không điểm nào đổi cụm nữa. J = ${J().toFixed(2)}.`); } }
  });
  el.addEventListener("input", e => { if (e.target.matches("[data-kmk]")) { K = +e.target.value; init(); draw(); } });
  el.addEventListener("redraw", () => draw()); init(); draw();
};

/* ---------- Bài 11: Naive Bayes cho tin nhắn ---------- */
WG.nbtext = el => {
  const TR = [["khuyến mãi lớn giảm giá sốc hôm nay", 1], ["nhận quà miễn phí bấm vào link", 1], ["giảm giá 50 phần trăm mua ngay", 1], ["trúng thưởng miễn phí nhận ngay", 1], ["ưu đãi độc quyền đăng ký ngay hôm nay", 1],
    ["mai đi học nhóm lúc mấy giờ", 0], ["tối nay ăn cơm ở nhà nhé", 0], ["gửi mình file bài tập hôm nay", 0], ["chiều nay họp nhóm ở thư viện", 0], ["nhớ mua sữa khi về nhà", 0]];
  const tok = s => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [], V = [...new Set(TR.flatMap(t => tok(t[0])))];
  let a = 1;
  el.innerHTML = `<div class="wt">✉️ Naive Bayes đa thức: tin nhắn quảng cáo hay tin bình thường?</div>
  <input data-nbq value="hôm nay nhận quà giảm giá" style="width:100%;font:inherit;padding:9px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--paper)" aria-label="Tin nhắn">
  <div class="slider-row"><label>Làm trơn Laplace α</label><input type="range" min="0" max="3" step="0.1" value="1" data-nba aria-label="alpha"><b data-nbav></b></div><div data-nbo></div>
  <details><summary class="hint">Xem 10 tin nhắn huấn luyện</summary><ul>${TR.map(t => `<li>${t[1] ? "📢" : "💬"} ${esc(t[0])}</li>`).join("")}</ul></details>`;
  const upd = () => {
    $("[data-nbav]", el).textContent = a.toFixed(1);
    const q = tok($("[data-nbq]", el).value), cnt = [0, 1].map(c => { const m = {}; TR.filter(t => t[1] === c).forEach(t => tok(t[0]).forEach(w => m[w] = (m[w] || 0) + 1)); return m; }), tot = cnt.map(m => Object.values(m).reduce((s, v) => s + v, 0));
    const pw = (w, c) => ((cnt[c][w] || 0) + a) / (tot[c] + a * V.length);
    const known = q.filter(w => V.includes(w)), unk = q.filter(w => !V.includes(w));
    const sc = [0, 1].map(c => Math.log(.5) + known.reduce((s, w) => s + Math.log(pw(w, c)), 0)), pr = softmaxArr(sc);
    const rows = known.map(w => { const l = [0, 1].map(c => pw(w, c)); return `<tr><td>${esc(w)}</td><td>${l[0] ? l[0].toFixed(3) : "0"}</td><td>${l[1] ? l[1].toFixed(3) : "0"}</td><td>${l[0] && l[1] ? (Math.log(l[1] / l[0]) > 0 ? "📢 +" : "💬 ") + Math.log(l[1] / l[0]).toFixed(2) : "—"}</td></tr>`; }).join("");
    const zero = a === 0 && known.some(w => !cnt[0][w] || !cnt[1][w]);
    $("[data-nbo]", el).innerHTML = `<div class="xkwrap"><table class="tbl sm"><tr><th>Từ</th><th>p(từ | bình thường)</th><th>p(từ | quảng cáo)</th><th>log tỉ số</th></tr>${rows}</table></div>
    ${unk.length ? `<p class="hint">Bỏ qua từ không có trong từ điển: ${unk.map(esc).join(", ")}</p>` : ""}
    <div class="verdict ${zero ? "bad" : pr[1] > .5 ? "" : "good"}">${zero ? "α = 0: có từ chưa từng xuất hiện trong một lớp nên p(từ | lớp) = 0, kéo cả tích về 0. Đó là lý do cần làm trơn Laplace." : `p(quảng cáo | tin nhắn) ≈ <b>${(pr[1] * 100).toFixed(1)}%</b> → ${pr[1] > .5 ? "📢 quảng cáo" : "💬 bình thường"}`}</div>
    <p class="hint">“Naive” vì giả sử các từ độc lập với nhau khi đã biết lớp, nên p(tin nhắn | lớp) chỉ là tích các p(từ | lớp). Giả sử này sai về mặt ngôn ngữ nhưng mô hình vẫn hoạt động tốt và rất nhanh.</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-nba]")) a = +e.target.value; upd(); });
  upd();
};

/* ---------- Bài 12: gradient descent một biến ---------- */
WG.gd1d = el => {
  const f = x => x * x + 6 * Math.sin(2 * x), df = x => 2 * x + 12 * Math.cos(2 * x);
  const S = { x0: 4, lg: -2, g: 0, nag: false }; let path = [], anim = 0;
  el.innerHTML = `<div class="wt">⛰️ f(x) = x² + 6·sin(2x): một đáy toàn cục, vài đáy cục bộ</div>
  <div class="slider-row"><label>Điểm xuất phát x₀</label><input type="range" min="-5" max="5" step="0.1" value="4" data-gx="x0" aria-label="x0"><b data-gxv="x0"></b></div>
  <div class="slider-row"><label>Learning rate η</label><input type="range" min="-3" max="-0.4" step="0.05" value="-2" data-gx="lg" aria-label="learning rate"><b data-gxv="lg"></b></div>
  <div class="slider-row"><label>Momentum γ</label><input type="range" min="0" max="0.95" step="0.05" value="0" data-gx="g" aria-label="momentum"><b data-gxv="g"></b></div>
  <label class="chk"><input type="checkbox" data-gnag> Nesterov (NAG): tính gradient tại điểm “nhìn trước” x − γv</label>
  <div class="tmacts"><button class="btn sm acc" data-grun>▶ Chạy 100 bước</button></div><div data-cv></div><div data-gxo></div>`;
  const P = mkCv(el, 520, 300), F = frm(P, [-5.3, 5.3, -8, 32]);
  const sim = () => { let x = S.x0, v = 0; const lr = 10 ** S.lg, out = [x]; for (let t = 0; t < 100; t++) { const g = S.nag ? df(x - S.g * v) : df(x); v = S.g * v + lr * g; x -= v; out.push(x); if (!isFinite(x) || Math.abs(x) > 50) break; } return out; };
  const draw = (k = path.length) => {
    ["x0", "lg", "g"].forEach(kk => $(`[data-gxv=${kk}]`, el).textContent = kk === "lg" ? (10 ** S.lg).toFixed(3) : S[kk].toFixed(2));
    clr(P); grid(P, F, 2); poly(P, F, Array.from({ length: 300 }, (_, i) => { const x = -5.3 + 10.6 * i / 299; return [x, f(x)]; }), { col: cssv("--muted"), w: 2 });
    const pp = path.slice(0, k).filter(x => Math.abs(x) < 6); poly(P, F, pp.map(x => [x, f(x)]), { col: COLS[1], w: 1.4 });
    dots(P, F, pp.map((x, i) => [x, f(x), i === pp.length - 1 ? 1 : 3]), { r: 4 }); dots(P, F, [[S.x0, f(S.x0), 0]], { r: 6 });
    const xe = path[Math.min(k, path.length) - 1], bad = !isFinite(xe) || Math.abs(xe) > 6;
    $("[data-gxo]", el).innerHTML = path.length ? `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${bad ? "phân kỳ" : xe.toFixed(3)}</b><small>x sau ${Math.min(k, path.length) - 1} bước</small></div><div><b>${bad ? "—" : f(xe).toFixed(3)}</b><small>f(x)</small></div><div><b>${bad ? "—" : df(xe).toFixed(3)}</b><small>f′(x)</small></div></div>
    <div class="verdict ${bad ? "bad" : f(xe) < -5 ? "good" : ""}">${bad ? "η quá lớn: mỗi bước nhảy vượt qua đáy rồi xa dần." : f(xe) < -5 ? "Tới được đáy toàn cục (x ≈ −0,72)." : Math.abs(df(xe)) > .5 ? "Chưa hội tụ: đang dao động hoặc đi quá chậm. Thử đổi η." : "Dừng ở một đáy cục bộ. Gradient descent chỉ nhìn độ dốc tại chỗ; thử momentum γ ≈ 0,9 để có “đà” vượt qua gờ."}</div>` : `<p class="hint">Chọn điểm xuất phát, learning rate, momentum rồi bấm Chạy.</p>`;
  };
  el.addEventListener("input", e => { const k = e.target.dataset.gx; if (k) { S[k] = +e.target.value; cancelAnimationFrame(anim); path = []; draw(); } });
  el.addEventListener("change", e => { if (e.target.matches("[data-gnag]")) { S.nag = e.target.checked; path = []; draw(); } });
  el.addEventListener("click", e => { if (!e.target.closest("[data-grun]")) return; cancelAnimationFrame(anim); path = sim(); if (RM) return draw(); let k = 1; const go = () => { draw(k); if (k++ < path.length) anim = setTimeout(() => requestAnimationFrame(go), 60); }; go(); });
  el.addEventListener("redraw", () => draw()); draw();
};

/* ---------- Bài 13: perceptron learning algorithm ---------- */
WG.pla = el => {
  const mk = noisy => { const r = rng(5), o = []; while (o.length < 40) { const x = (r() - .5) * 6, y = (r() - .5) * 6, s = .4 + x * .9 - y; if (Math.abs(s) < .45) continue; o.push([x, y, s > 0 ? 1 : 0]); } if (noisy) o.push([1.8, -1.4, 0], [-1.6, 1.2, 1]); return o; };
  let noisy = false, X = mk(false), w = [.2, -1, .4], old = null, pick = -1, n = 0;
  el.innerHTML = `<div class="wt">✂️ Perceptron: mỗi bước sửa một điểm bị phân loại sai</div>
  <div class="tmacts"><button class="btn sm acc" data-pl="step">Một bước</button><button class="btn sm ghost" data-pl="run">Chạy tới khi hết điểm sai</button><button class="btn sm ghost" data-pl="reset">Đặt lại</button><label class="chk" style="margin:0"><input type="checkbox" data-pln> Thêm 2 điểm làm dữ liệu không tách được</label></div><div data-cv></div><div data-plo></div>`;
  const P = mkCv(el, 520, 340), F = frm(P, [-3.4, 3.4, -3.2, 3.2]);
  const yy = p => p[2] ? 1 : -1, wrong = () => X.map((p, i) => [p, i]).filter(([p]) => Math.sign(w[0] + w[1] * p[0] + w[2] * p[1]) !== yy(p)).map(e => e[1]);
  const step = () => { const W = wrong(); if (!W.length) return false; pick = W[Math.floor(Math.random() * W.length)]; old = w.slice(); const p = X[pick], s = yy(p); w = [w[0] + s, w[1] + s * p[0], w[2] + s * p[1]]; n++; return true; };
  const draw = (msg) => {
    clr(P); bgMap(P, F, (x, y) => w[0] + w[1] * x + w[2] * y > 0 ? 1 : 0, 8); grid(P, F, 1);
    if (old) ln(P, F, old[1], old[2], old[0], { col: cssv("--muted"), dash: [5, 5], w: 1.6 });
    ln(P, F, w[1], w[2], w[0], { w: 2.6 });
    const W = new Set(wrong()); dots(P, F, X, { r: 5.5, ring: p => W.has(X.indexOf(p)) });
    if (pick >= 0) { const p = X[pick]; P.x.save(); P.x.strokeStyle = "#d97706"; P.x.lineWidth = 3; P.x.beginPath(); P.x.arc(F.sx(p[0]), F.sy(p[1]), 11, 0, 7); P.x.stroke(); P.x.restore(); }
    $("[data-plo]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${n}</b><small>lần cập nhật</small></div><div class="${W.size ? "warn" : ""}"><b>${W.size}</b><small>điểm sai (viền đen)</small></div><div><b>[${w.map(v => v.toFixed(1)).join(", ")}]</b><small>w = [b, w₁, w₂]</small></div></div>
    <div class="verdict ${W.size ? "" : "good"}">${msg || (W.size ? (pick >= 0 ? "Điểm khoanh cam vừa bị sai nên w ← w + y·x: đường biên (liền) bị kéo về phía điểm đó so với đường cũ (nét đứt). Có thể làm điểm khác thành sai." : "Mỗi bước chọn một điểm đang sai và cộng (hoặc trừ) nó vào w.") : "Không còn điểm sai: PLA dừng. Với dữ liệu tách được tuyến tính, điều này luôn xảy ra sau hữu hạn bước.")}</div>`;
  };
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-pl]"); if (!b) return; const k = b.dataset.pl;
    if (k === "reset") { w = [.2, -1, .4]; old = null; pick = -1; n = 0; draw(); }
    if (k === "step") { step(); draw(); }
    if (k === "run") { let t = 0; while (t < 1000 && step()) t++; draw(wrong().length ? `Đã cập nhật thêm ${t} lần mà vẫn còn điểm sai: dữ liệu không tách được bằng đường thẳng nên PLA không bao giờ dừng. Cần giới hạn số vòng, hoặc dùng mô hình khác (logistic regression, SVM lề mềm).` : `Xong sau ${t} lần cập nhật nữa.`); }
  });
  el.addEventListener("change", e => { if (e.target.matches("[data-pln]")) { noisy = e.target.checked; X = mk(noisy); old = null; pick = -1; draw(); } });
  el.addEventListener("redraw", () => draw()); draw();
};

/* ---------- Bài 14: logistic regression một chiều ---------- */
WG.logreg1d = el => {
  const r = rng(8), D = Array.from({ length: 40 }, () => { const h = r() * 8; return [h, r() < 1 / (1 + Math.exp(-1.5 * (h - 4.2))) ? 1 : 0]; });
  let w = .5, b = -1, hist = [], anim = 0;
  el.innerHTML = `<div class="wt">🎓 Số giờ ôn tập → xác suất đỗ: p = σ(w·giờ + b)</div>
  <div class="slider-row"><label>w</label><input type="range" min="-1" max="4" step="0.05" data-lgw aria-label="w"><b data-lgwv></b></div>
  <div class="slider-row"><label>b</label><input type="range" min="-16" max="4" step="0.1" data-lgb aria-label="b"><b data-lgbv></b></div>
  <div class="tmacts"><button class="btn sm acc" data-lgt>▶ Huấn luyện bằng gradient descent</button></div><div data-cv></div><div data-lgo></div>`;
  const P = mkCv(el, 520, 280), F = frm(P, [-.3, 8.3, -.12, 1.12]);
  const loss = (w, b) => -D.reduce((s, d) => { const p = Math.min(1 - 1e-9, Math.max(1e-9, sig(w * d[0] + b))); return s + (d[1] ? Math.log(p) : Math.log(1 - p)); }, 0) / D.length;
  const draw = () => {
    $("[data-lgw]", el).value = w; $("[data-lgb]", el).value = b; $("[data-lgwv]", el).textContent = w.toFixed(2); $("[data-lgbv]", el).textContent = b.toFixed(2);
    clr(P); grid(P, F, 1); poly(P, F, Array.from({ length: 200 }, (_, i) => { const x = -.3 + 8.6 * i / 199; return [x, sig(w * x + b)]; }), { col: cssv("--acc"), w: 3 });
    const th = -b / w; if (w > 0 && th > -.3 && th < 8.3) { ln(P, F, 1, 0, -th, { col: "#d97706", dash: [5, 4], w: 1.6 }); txt(P, F, "p = 0,5", [th, .5], { dx: 5, col: "#d97706", b: 1 }); }
    dots(P, F, D.map((d, i) => [d[0], d[1] ? 1 - .03 * (i % 3) : .03 * (i % 3), d[1]]), { r: 5 });
    $("[data-lgo]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(2,1fr)"><div><b>${loss(w, b).toFixed(3)}</b><small>cross-entropy (âm log-likelihood)</small></div><div><b>${w > 0 ? th.toFixed(2) + " giờ" : "—"}</b><small>ngưỡng quyết định (p = 0,5)</small></div></div>
    ${hist.length > 1 ? lineChart([{ n: "loss trong lúc huấn luyện", v: hist, c: "s1" }], { h: 130, min: 0, x0: 0, xn: (hist.length - 1) * 50, xl: "bước", label: "Loss" }) : ""}
    <p class="hint">Chấm đỏ (dưới) là trượt, xanh (trên) là đỗ. Đầu ra σ(·) luôn nằm trong (0, 1) nên đọc được như xác suất; ranh giới quyết định σ = 0,5 tương ứng w·x + b = 0, một ngưỡng (trong nhiều chiều: một siêu phẳng).</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-lgw]")) w = +e.target.value; if (e.target.matches("[data-lgb]")) b = +e.target.value; hist = []; draw(); });
  el.addEventListener("click", e => { if (!e.target.closest("[data-lgt]")) return; cancelAnimationFrame(anim); hist = [loss(w, b)]; let k = 0;
    const go = () => { for (let t = 0; t < 50; t++) { let gw = 0, gb = 0; D.forEach(d => { const e2 = sig(w * d[0] + b) - d[1]; gw += e2 * d[0]; gb += e2; }); w -= .05 * gw / D.length; b -= .05 * gb / D.length * 6; } hist.push(loss(w, b)); draw(); if (++k < 60) anim = requestAnimationFrame(go); }; go(); });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- mạng nơ-ron nhỏ dùng chung cho Bài 15–16 (H = 0 là softmax regression) ---------- */
function makeNet(H, C, act, seed) {
  const r = rng(seed), he = s => gauss(r) * s, net = { H, C, act };
  if (H) { net.W1 = Array.from({ length: 2 }, () => Array.from({ length: H }, () => he(act === "relu" ? 1 : .8))); net.b1 = Array(H).fill(act === "relu" ? .1 : 0); net.W2 = Array.from({ length: H }, () => Array.from({ length: C }, () => he(Math.sqrt(1 / H)))); }
  else net.W2 = Array.from({ length: 2 }, () => Array(C).fill(0));
  net.b2 = Array(C).fill(0); return net;
}
function netFwd(n, x, y) {
  let a = [x, y], z = null;
  if (n.H) { z = n.b1.map((b, j) => b + x * n.W1[0][j] + y * n.W1[1][j]); a = z.map(v => n.act === "relu" ? Math.max(0, v) : Math.tanh(v)); }
  const o = n.b2.map((b, c) => b + a.reduce((s, v, j) => s + v * n.W2[j][c], 0)); return { z, a, p: softmaxArr(o) };
}
function netStep(n, D, lr, lam = 1e-3) {
  const gW2 = n.W2.map(r => r.map(() => 0)), gb2 = n.b2.map(() => 0), gW1 = n.H ? n.W1.map(r => r.map(() => 0)) : null, gb1 = n.H ? n.b1.map(() => 0) : null; let L = 0;
  D.forEach(d => {
    const f = netFwd(n, d[0], d[1]), e = f.p.map((p, c) => p - (c === d[2] ? 1 : 0)); L -= Math.log(Math.max(1e-12, f.p[d[2]]));
    f.a.forEach((av, j) => e.forEach((ev, c) => gW2[j][c] += av * ev)); e.forEach((ev, c) => gb2[c] += ev);
    if (n.H) for (let j = 0; j < n.H; j++) { let s = 0; for (let c = 0; c < n.C; c++) s += e[c] * n.W2[j][c]; const dz = s * (n.act === "relu" ? (f.z[j] > 0 ? 1 : 0) : 1 - f.a[j] * f.a[j]); gW1[0][j] += dz * d[0]; gW1[1][j] += dz * d[1]; gb1[j] += dz; }
  });
  const N = D.length;
  n.W2.forEach((r, j) => r.forEach((_, c) => r[c] -= lr * (gW2[j][c] / N + lam * r[c]))); n.b2.forEach((_, c) => n.b2[c] -= lr * gb2[c] / N);
  if (n.H) { n.W1.forEach((r, i) => r.forEach((_, j) => r[j] -= lr * (gW1[i][j] / N + lam * r[j]))); n.b1.forEach((_, j) => n.b1[j] -= lr * gb1[j] / N); }
  return L / N;
}
function netWidget(el, o) {
  let ds = o.def, H = o.H, act = "relu", lr = o.lr, net, hist, it, run = false, anim = 0, D;
  el.innerHTML = `<div class="wt">${o.title}</div>
  <div class="chips">${Object.entries(o.sets).map(([k, v]) => `<button data-nd="${k}">${v[0]}</button>`).join("")}</div>
  ${o.mlp ? `<div class="slider-row"><label>Số nơ-ron lớp ẩn</label><input type="range" min="0" max="32" value="${H}" data-nh aria-label="Số nơ-ron ẩn"><b data-nhv></b></div><div class="chips"><span class="hint">Hàm kích hoạt:</span><button data-na="relu">ReLU</button><button data-na="tanh">tanh</button></div>` : ""}
  <div class="tmacts"><button class="btn sm acc" data-nr>▶ Huấn luyện</button><button class="btn sm ghost" data-nx>↺ Khởi tạo lại</button></div><div data-cv></div><div data-no></div>`;
  const P = mkCv(el, 520, 360), F = frm(P, [-3, 3, -3, 3]);
  const reset = () => { D = o.sets[ds][1](); const C = Math.max(...D.map(d => d[2])) + 1; net = makeNet(o.mlp ? H : 0, C, act, 7); hist = []; it = 0; };
  const draw = () => {
    $$("[data-nd]", el).forEach(b => b.classList.toggle("on", b.dataset.nd === ds)); $$("[data-na]", el).forEach(b => b.classList.toggle("on", b.dataset.na === act));
    if (o.mlp) $("[data-nhv]", el).textContent = H ? H : "0 (= softmax)"; $("[data-nr]", el).textContent = run ? "⏸ Tạm dừng" : "▶ Huấn luyện";
    clr(P); bgMap(P, F, (x, y) => { const p = netFwd(net, x, y).p, m = Math.max(...p); return [p.indexOf(m), (m - 1 / p.length) / (1 - 1 / p.length)]; }, 6); grid(P, F, 1); dots(P, F, D, { r: 4.5 });
    const acc = D.filter(d => { const p = netFwd(net, d[0], d[1]).p; return p.indexOf(Math.max(...p)) === d[2]; }).length / D.length;
    $("[data-no]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${it}</b><small>vòng gradient descent</small></div><div><b>${hist.length ? hist[hist.length - 1].toFixed(3) : "—"}</b><small>cross-entropy</small></div><div class="${acc < .9 && it > 300 ? "warn" : ""}"><b>${(acc * 100).toFixed(1)}%</b><small>accuracy trên dữ liệu</small></div></div>
    ${hist.length > 1 ? lineChart([{ n: "loss", v: hist, c: "s1" }], { h: 120, min: 0, x0: 0, xn: it, xl: "vòng", label: "Loss" }) : ""}<p class="hint">${o.hint(net, acc, it)}</p>`;
  };
  const loop = () => { if (!run) return; for (let t = 0; t < o.per; t++) { const L = netStep(net, D, lr); it++; if (t === o.per - 1) hist.push(L); } draw(); if (it >= o.max) { run = false; draw(); return; } anim = requestAnimationFrame(loop); };
  el.addEventListener("click", e => {
    const d = e.target.closest("[data-nd]"), a = e.target.closest("[data-na]");
    if (d) { ds = d.dataset.nd; run = false; reset(); draw(); }
    if (a) { act = a.dataset.na; run = false; reset(); draw(); }
    if (e.target.closest("[data-nx]")) { run = false; reset(); draw(); }
    if (e.target.closest("[data-nr]")) { run = !run; if (run) { if (it >= o.max) reset(); loop(); } else draw(); }
  });
  el.addEventListener("input", e => { if (e.target.matches("[data-nh]")) { H = +e.target.value; run = false; reset(); draw(); } });
  el.addEventListener("redraw", draw); reset(); draw();
}
WG.softmax2d = el => netWidget(el, {
  title: "🎨 Softmax regression: các vùng quyết định luôn được ngăn bằng đường thẳng", def: "b3", H: 0, lr: .5, per: 10, max: 1500, mlp: false,
  sets: { b3: ["3 cụm", () => DS.blobs(2, [[-1.4, 1.2], [1.5, 1.1], [0, -1.5]], 30, .6)], b4: ["4 cụm", () => DS.blobs(6, [[-1.6, 1.4], [1.6, 1.5], [-1.5, -1.5], [1.5, -1.4]], 25, .55)], xor: ["XOR (không tách tuyến tính)", () => DS.xor(3, 30).map(p => [p[0] * .6, p[1] * .6, p[2]])] },
  hint: (n, acc, it) => it > 300 && acc < .8 ? "Với XOR, không có cách nào dùng các đường thẳng để tách hai lớp: softmax regression bế tắc. Cần lớp ẩn phi tuyến (Bài 16)." : "Độ đậm của nền là xác suất của lớp thắng. Ranh giới giữa hai lớp là nơi hai logit bằng nhau, tức một đường thẳng."
});

/* ---------- Bài 16: mạng nơ-ron nhiều lớp ---------- */
WG.mlp2d = el => netWidget(el, {
  title: "🧠 Mạng 2 → H → C, huấn luyện ngay trên trình duyệt bằng backpropagation", def: "spiral", H: 16, lr: .3, per: 15, max: 4000, mlp: true,
  sets: { spiral: ["Xoắn ốc 3 nhánh", () => DS.spiral(1, 50, 3, .12)], xor: ["XOR", () => DS.xor(4, 30).map(p => [p[0] * .6, p[1] * .6, p[2]])], circles: ["Hai vòng tròn", () => DS.circles(2, 140)] },
  hint: (n, acc, it) => n.H === 0 ? "0 nơ-ron ẩn: chính là softmax regression, chỉ vẽ được ranh giới thẳng." : n.H <= 3 ? "Rất ít nơ-ron ẩn: mỗi nơ-ron ReLU chỉ thêm một “nếp gấp” thẳng, chưa đủ để uốn quanh dữ liệu phức tạp." : it > 1500 && acc > .98 ? "Lớp ẩn biến đổi dữ liệu sang không gian mới nơi các lớp tách được bằng đường thẳng; nhìn từ không gian gốc, ranh giới trở nên cong." : "Đang học… mỗi vòng: feedforward, tính loss, backpropagation, cập nhật W bằng gradient descent."
});

/* ---------- Bài 17: content-based ---------- */
WG.contentrec = el => {
  const G = ["Hành động", "Hài", "Tình cảm", "Viễn tưởng"];
  const M = [["🦸 Siêu anh hùng", [1, 1, 0, 0]], ["😂 Phi vụ cười", [0, 1, 0, 0]], ["🍂 Mùa thu Hà Nội", [0, 0, 1, 0]], ["🚀 Du hành sao Hoả", [0, 0, 0, 1]], ["🏫 Hài hước học đường", [0, 1, 1, 0]], ["🤖 Chiến binh robot", [1, 0, 0, 1]], ["💘 Tình yêu ngoài vũ trụ", [0, 0, 1, 1]], ["🔫 Đặc vụ vui tính", [1, 1, 0, 0]]];
  const r = [5, 1, 0, 4, 0, 0, 0, 0]; let lam = .5;
  el.innerHTML = `<div class="wt">🎬 Bạn là user mới: chấm vài phim, mô hình học “gu” của bạn theo thể loại</div>
  <div class="slider-row"><label>Regularization λ</label><input type="range" min="0" max="3" step="0.1" value="0.5" data-crl aria-label="lambda"><b data-crlv></b></div><div data-cro></div>`;
  const fit = () => { // ridge với bias không bị phạt: giải (XᵀX + λI')θ = Xᵀy
    const idx = r.map((v, i) => v ? i : -1).filter(i => i >= 0); if (idx.length < 1) return null;
    const X = idx.map(i => [1, ...M[i][1]]), y = idx.map(i => r[i]), d = 5;
    const A = Array.from({ length: d }, (_, a) => Array.from({ length: d }, (_, b) => X.reduce((s, x) => s + x[a] * x[b], 0) + (a === b && a ? lam + 1e-6 : 0) + (a === b && !a ? 1e-6 : 0)));
    return solveLin(A, Array.from({ length: d }, (_, a) => X.reduce((s, x, k) => s + x[a] * y[k], 0)));
  };
  const draw = () => {
    $("[data-crlv]", el).textContent = lam.toFixed(1); const th = fit();
    const pred = i => th ? th[0] + M[i][1].reduce((s, v, j) => s + v * th[j + 1], 0) : null;
    $("[data-cro]", el).innerHTML = `<div class="xkwrap"><table class="tbl sm"><tr><th>Phim</th>${G.map(g => `<th>${g}</th>`).join("")}<th>Bạn chấm</th><th>Dự đoán</th></tr>
    ${M.map((m, i) => `<tr><td>${m[0]}</td>${m[1].map(v => `<td>${v ? "●" : ""}</td>`).join("")}<td><select data-crr="${i}" aria-label="Chấm ${m[0]}">${["–", 1, 2, 3, 4, 5].map((s, k) => `<option value="${k}" ${r[i] === k ? "selected" : ""}>${s}</option>`).join("")}</select></td><td>${r[i] ? "" : th ? `<b>${Math.min(5, Math.max(1, pred(i))).toFixed(1)}</b>${pred(i) > 5.05 || pred(i) < .95 ? ` <small class="hint">(${pred(i).toFixed(1)})</small>` : ""}` : ""}</td></tr>`).join("")}</table></div>
    ${th ? `<p><b>Gu của bạn</b> (trọng số mỗi thể loại): ${G.map((g, j) => `${g} <b style="color:${th[j + 1] >= 0 ? "var(--ok,#15803d)" : "#dc2626"}">${th[j + 1] >= 0 ? "+" : ""}${th[j + 1].toFixed(2)}</b>`).join(" · ")} · bias ${th[0].toFixed(2)}</p>` : ""}
    <p class="hint">Mỗi phim là một vector thể loại (item profile). Với mỗi user, ta khớp một mô hình linear regression (có ridge) từ vector đó ra điểm số, chỉ dùng các phim user đã chấm. Số trong ngoặc là giá trị trước khi cắt về khoảng [1, 5]. λ lớn kéo trọng số về 0, dự đoán dồn về mức trung bình của bạn.</p>`;
  };
  el.addEventListener("change", e => { const s = e.target.closest("[data-crr]"); if (s) { r[+s.dataset.crr] = +s.value; draw(); } });
  el.addEventListener("input", e => { if (e.target.matches("[data-crl]")) { lam = +e.target.value; draw(); } });
  draw();
};

/* ---------- Bài 18: neighborhood-based collaborative filtering ---------- */
WG.cfsim = el => {
  const Y0 = [[5, 4, 0, 2, 2, 0], [5, 0, 4, 2, 0, 1], [2, 0, 1, 5, 4, 0], [0, 1, 2, 4, 0, 5], [4, 5, 0, 0, 1, 2]];
  const U = ["An", "Bình", "Chi", "Dũng", "Em"], I = ["i1", "i2", "i3", "i4", "i5", "i6"];
  let mode = "uu", k = 2, sel = [0, 2];
  el.innerHTML = `<div class="wt">👥 Bấm một ô trống (?) để xem nó được dự đoán từ những ai</div>
  <div class="chips"><button data-cfm="uu">User-user</button><button data-cfm="ii">Item-item</button></div>
  <div class="slider-row"><label>Số láng giềng k</label><input type="range" min="1" max="4" value="2" data-cfk aria-label="k"><b data-cfkv></b></div><div data-cfo></div>`;
  const run = Y => { const mk = Y.map(r => r.map(v => v > 0)), mu = Y.map((r, i) => { const v = r.filter(x => x > 0); return v.reduce((a, b) => a + b, 0) / v.length; });
    const Yb = Y.map((r, i) => r.map((v, j) => mk[i][j] ? v - mu[i] : 0)), nr = Yb.map(r => Math.hypot(...r) + 1e-9);
    const S = Yb.map((a, i) => Yb.map((b, j) => a.reduce((s, v, t) => s + v * b[t], 0) / nr[i] / nr[j]));
    const pr = (u, i) => { const nb = S[u].map((s, v) => [s, v]).filter(e => e[1] !== u && mk[e[1]][i]).sort((a, b) => b[0] - a[0]).slice(0, k); const den = nb.reduce((s, e) => s + Math.abs(e[0]), 0) + 1e-9; return { v: mu[u] + nb.reduce((s, e) => s + e[0] * Yb[e[1]][i], 0) / den, nb, mu: mu[u] }; };
    return { S, pr, mk }; };
  const draw = () => {
    $$("[data-cfm]", el).forEach(b => b.classList.toggle("on", b.dataset.cfm === mode)); $("[data-cfkv]", el).textContent = k;
    const uu = mode === "uu", Y = uu ? Y0 : Y0[0].map((_, j) => Y0.map(r => r[j])), R = run(Y), [su, si] = sel, a = uu ? su : si, b = uu ? si : su, P = R.pr(a, b);
    const L = uu ? U : I, nbSet = new Set(P.nb.map(e => e[1]));
    const cell = (u, i) => { const v = Y0[u][i], me = u === su && i === si, isNb = uu ? nbSet.has(u) && i === si : nbSet.has(i) && u === su;
      return `<td ${v ? "" : `data-cfc="${u},${i}"`} class="${me ? "pred hl" : v ? "" : "miss"}" style="min-width:38px;${v ? "" : "cursor:pointer;"}${isNb ? "background:var(--acc-bg);font-weight:700" : ""}">${v || (me ? P.v.toFixed(2) : "?")}</td>`; };
    $("[data-cfo]", el).innerHTML = `<div class="xkwrap"><table class="mtx" style="font-size:15px"><tr><th></th>${I.map(x => `<th>${x}</th>`).join("")}</tr>${Y0.map((r, u) => `<tr><th>${U[u]}</th>${r.map((_, i) => cell(u, i)).join("")}</tr>`).join("")}</table></div>
    <div class="fbout">Dự đoán ${U[su]} chấm ${I[si]}: trung bình của ${L[a]} (${P.mu.toFixed(2)}) + trung bình có trọng số độ lệch của ${P.nb.length} ${uu ? "user" : "item"} giống nhất (ô tô màu):<br>${P.nb.map(e => `${L[e[1]]}: độ giống <b>${e[0].toFixed(2)}</b>`).join(" · ") || "không có láng giềng nào"} → <b>${P.v.toFixed(2)}</b></div>
    <p class="hint">Độ giống là cosine similarity sau khi trừ trung bình của mỗi ${uu ? "user" : "item"}: hai người cùng thích (hoặc cùng ghét) các món giống nhau sẽ có độ giống gần 1, gu ngược nhau thì âm. Bấm “Item-item” để làm y hệt trên các cột.</p>`;
  };
  el.addEventListener("click", e => { const m = e.target.closest("[data-cfm]"), c = e.target.closest("[data-cfc]"); if (m) { mode = m.dataset.cfm; draw(); } if (c) { sel = c.dataset.cfc.split(",").map(Number); draw(); } });
  el.addEventListener("input", e => { if (e.target.matches("[data-cfk]")) { k = +e.target.value; draw(); } });
  draw();
};

/* ---------- Bài 19: matrix factorization ---------- */
WG.mfdemo = el => {
  const M = 80, N = 60, r0 = rng(11), A = Array.from({ length: M }, () => [gauss(r0) * .9, gauss(r0) * .9]), genre = Array.from({ length: N }, (_, j) => j % 3);
  const B = genre.map(g => { const t = g * 2.094 + .4; return [Math.cos(t) * 1.1 + gauss(r0) * .15, Math.sin(t) * 1.1 + gauss(r0) * .15]; });
  const R = A.map(a => B.map(b => Math.min(5, Math.max(1, Math.round(3 + a[0] * b[0] + a[1] * b[1] + gauss(r0) * .35)))));
  const obs = []; for (let u = 0; u < M; u++) for (let i = 0; i < N; i++) if (r0() < .2) obs.push([u, i, R[u][i], r0() < .8]);
  const tr = obs.filter(o => o[3]), te = obs.filter(o => !o[3]), mu = tr.reduce((s, o) => s + o[2], 0) / tr.length;
  let K = 2, lam = .5, X, W, h, ep, run = false, anim;
  el.innerHTML = `<div class="wt">🧩 Phân tích ma trận đánh giá (${M} user × ${N} phim, biết ${Math.round(obs.length / M / N * 100)}%) thành X·Wᵀ</div>
  <div class="slider-row"><label>Số chiều ẩn K</label><input type="range" min="1" max="12" value="2" data-mfk aria-label="K"><b data-mfkv></b></div>
  <div class="slider-row"><label>Regularization λ</label><input type="range" min="-3" max="1" step="0.1" value="-0.3" data-mfl aria-label="lambda"><b data-mflv></b></div>
  <div class="tmacts"><button class="btn sm acc" data-mfr>▶ Huấn luyện</button></div><div class="wrow"><div data-cv style="flex:1;min-width:240px"></div><div data-mfo style="flex:1;min-width:240px"></div></div>`;
  const P = mkCv(el, 320, 300), F = frm(P, [-2.2, 2.2, -2.2, 2.2]);
  const rm = S => Math.sqrt(S.reduce((s, o) => { let p = mu; for (let k = 0; k < K; k++) p += X[o[0]][k] * W[o[1]][k]; return s + (p - o[2]) ** 2; }, 0) / S.length);
  const reset = () => { const r = rng(3); X = A.map(() => Array.from({ length: K }, () => gauss(r) * .1)); W = B.map(() => Array.from({ length: K }, () => gauss(r) * .1)); h = { tr: [], te: [] }; ep = 0; };
  const epoch = () => { const lr = .03; for (const o of tr) { const x = X[o[0]], w = W[o[1]]; let p = mu; for (let k = 0; k < K; k++) p += x[k] * w[k]; const e = p - o[2]; for (let k = 0; k < K; k++) { const xk = x[k]; x[k] -= lr * (e * w[k] + lam * xk / 10); w[k] -= lr * (e * xk + lam * w[k] / 10); } } ep++; };
  const draw = () => {
    $("[data-mfkv]", el).textContent = K; $("[data-mflv]", el).textContent = lam.toFixed(3); $("[data-mfr]", el).textContent = run ? "⏸ Tạm dừng" : "▶ Huấn luyện";
    clr(P); grid(P, F, 1);
    if (K >= 2) { const s = Math.max(.5, ...W.map(w => Math.hypot(w[0], w[1]))) / 2; dots(P, F, W.map((w, j) => [w[0] / s, w[1] / s, genre[j]]), { r: 4.5 }); }
    else txt(P, F, "K = 1: không vẽ được mặt phẳng", [0, 0], { al: "center" });
    $("[data-mfo]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:1fr 1fr"><div><b>${h.tr.length ? h.tr.at(-1).toFixed(3) : "—"}</b><small>RMSE train</small></div><div><b>${h.te.length ? h.te.at(-1).toFixed(3) : "—"}</b><small>RMSE test</small></div></div>
    ${h.tr.length > 1 ? lineChart([{ n: "train", v: h.tr, c: "s1" }, { n: "test", v: h.te, c: "s2" }], { h: 150, min: 0, x0: 1, xn: ep, xl: "epoch", label: "RMSE" }) : ""}
    <div class="legend"><span class="k0">phim nhóm A</span><span class="k1">nhóm B</span><span class="k2">nhóm C</span></div>
    <p class="hint">Hình bên trái vẽ 2 chiều đầu của vector ẩn mỗi phim. Mô hình không hề biết thể loại, nhưng sau khi học, phim cùng nhóm tự tụ lại gần nhau. Thử K = 12 với λ rất nhỏ: train giảm mãi, test đi lên (overfit).</p>`;
  };
  const loop = () => { if (!run) return; for (let t = 0; t < 2; t++) epoch(); h.tr.push(rm(tr)); h.te.push(rm(te)); draw(); if (ep >= 160) { run = false; draw(); return; } anim = requestAnimationFrame(loop); };
  el.addEventListener("click", e => { if (e.target.closest("[data-mfr]")) { run = !run; if (run) { if (ep >= 160) reset(); loop(); } else draw(); } });
  el.addEventListener("input", e => { if (e.target.matches("[data-mfk]")) K = +e.target.value; if (e.target.matches("[data-mfl]")) lam = 10 ** +e.target.value; if (e.target.matches("[data-mfk],[data-mfl]")) { run = false; reset(); draw(); } });
  el.addEventListener("redraw", draw); lam = 10 ** -.3; reset(); draw();
};

/* ---------- trị riêng ma trận đối xứng bằng phương pháp Jacobi ---------- */
function jacobiEig(S0) {
  const n = S0.length, S = S0.map(r => r.slice()), V = S.map((_, i) => S.map((_, j) => +(i === j)));
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += S[i][j] ** 2; if (off < 1e-18) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(S[p][q]) < 1e-14) continue;
      const th = (S[q][q] - S[p][p]) / (2 * S[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const a = S[k][p], b = S[k][q]; S[k][p] = c * a - s * b; S[k][q] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = S[p][k], b = S[q][k]; S[p][k] = c * a - s * b; S[q][k] = s * a + c * b; }
      for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - s * b; V[k][q] = s * a + c * b; }
    }
  }
  const ord = S.map((_, i) => i).sort((a, b) => S[b][b] - S[a][a]);
  return { val: ord.map(i => S[i][i]), vec: ord.map(i => V.map(r => r[i])) }; // vec[k] là vector riêng thứ k
}

/* ---------- Bài 20: SVD nén ảnh ---------- */
WG.svdimg = el => {
  const n = 64, oc = document.createElement("canvas"); oc.width = oc.height = n; const g = oc.getContext("2d");
  const gr = g.createLinearGradient(0, 0, n, n); gr.addColorStop(0, "#ddd"); gr.addColorStop(1, "#555"); g.fillStyle = gr; g.fillRect(0, 0, n, n);
  g.fillStyle = "#111"; g.beginPath(); g.arc(22, 22, 13, 0, 7); g.fill(); g.fillStyle = "#fff"; g.save(); g.translate(44, 40); g.rotate(.5); g.fillRect(-12, -8, 24, 16); g.restore();
  g.fillStyle = "#222"; g.font = "bold 18px sans-serif"; g.fillText("ML", 8, 58);
  const d = g.getImageData(0, 0, n, n).data, A = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (d[(i * n + j) * 4] + d[(i * n + j) * 4 + 1] + d[(i * n + j) * 4 + 2]) / 765));
  const AtA = A[0].map((_, a) => A[0].map((_, b) => A.reduce((s, r) => s + r[a] * r[b], 0))), E = jacobiEig(AtA);
  const sv = E.val.map(v => Math.sqrt(Math.max(0, v))), Vk = E.vec, Uk = Vk.map((v, k) => A.map(r => r.reduce((s, x, j) => s + x * v[j], 0) / (sv[k] || 1)));
  const tot = sv.reduce((s, v) => s + v * v, 0); let k = 5;
  el.innerHTML = `<div class="wt">🖼️ Ảnh 64×64 = ma trận A. Giữ k singular value lớn nhất: A ≈ U<sub>k</sub>Σ<sub>k</sub>V<sub>k</sub>ᵀ</div>
  <div class="slider-row"><label>Rank k</label><input type="range" min="1" max="40" value="5" data-svk aria-label="k"><b data-svkv></b></div>
  <div class="wrow" style="justify-content:center"><figure style="margin:0;text-align:center"><canvas data-svo width="64" height="64" style="width:180px;height:180px;image-rendering:pixelated;border-radius:10px"></canvas><figcaption class="hint">Ảnh gốc</figcaption></figure><figure style="margin:0;text-align:center"><canvas data-svr width="64" height="64" style="width:180px;height:180px;image-rendering:pixelated;border-radius:10px"></canvas><figcaption class="hint" data-svc></figcaption></figure></div><div data-svs></div>`;
  const paint = (cv, M) => { const c = cv.getContext("2d"), im = c.createImageData(n, n); M.forEach((r, i) => r.forEach((v, j) => { const q = Math.max(0, Math.min(255, v * 255)); im.data.set([q, q, q, 255], (i * n + j) * 4); })); c.putImageData(im, 0, 0); };
  paint($("[data-svo]", el), A);
  const draw = () => {
    $("[data-svkv]", el).textContent = k;
    const R = A.map((_, i) => A[0].map((_, j) => { let s = 0; for (let t = 0; t < k; t++) s += Uk[t][i] * sv[t] * Vk[t][j]; return s; })); paint($("[data-svr]", el), R);
    const err = Math.sqrt(A.reduce((s, r, i) => s + r.reduce((a, v, j) => a + (v - R[i][j]) ** 2, 0), 0) / tot), keep = sv.slice(0, k).reduce((s, v) => s + v * v, 0) / tot;
    $("[data-svc]", el).textContent = `Rank ${k}`;
    $("[data-svs]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${(err * 100).toFixed(1)}%</b><small>sai số tương đối ‖A − A<sub>k</sub>‖<sub>F</sub> / ‖A‖<sub>F</sub></small></div><div><b>${(keep * 100).toFixed(2)}%</b><small>“năng lượng” Σσ² giữ lại</small></div><div><b>${(k * (2 * n + 1) / n / n * 100).toFixed(0)}%</b><small>số cần lưu: k(64 + 64 + 1) so với 64²</small></div></div>
    ${lineChart([{ n: "σᵢ (đã chia cho σ₁)", v: sv.slice(0, 40).map(v => v / sv[0]), c: "s1" }], { h: 130, min: 0, x0: 1, xn: 40, xl: "chỉ số i", label: "Singular values giảm rất nhanh" })}
    <p class="hint">Ảnh tự nhiên có nhiều cấu trúc lặp lại nên vài singular value đầu đã mang phần lớn thông tin. Theo định lý Eckart–Young, cắt bớt SVD là cách xấp xỉ rank k tốt nhất (theo chuẩn Frobenius).</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-svk]")) { k = +e.target.value; draw(); } });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- Bài 21: PCA hai chiều ---------- */
WG.pca2d = el => {
  const r = rng(21), X = Array.from({ length: 70 }, () => { const a = gauss(r) * 1.6, b = gauss(r) * .45; return [a * .87 - b * .5 + .3, a * .5 + b * .87 - .2]; });
  const mx = X.reduce((s, p) => s + p[0], 0) / X.length, my = X.reduce((s, p) => s + p[1], 0) / X.length, C = X.map(p => [p[0] - mx, p[1] - my]);
  const sxx = C.reduce((s, p) => s + p[0] * p[0], 0) / C.length, syy = C.reduce((s, p) => s + p[1] * p[1], 0) / C.length, sxy = C.reduce((s, p) => s + p[0] * p[1], 0) / C.length;
  const pc = Math.atan2(2 * sxy, sxx - syy) / 2, tv = sxx + syy; let th = 1.6;
  el.innerHTML = `<div class="wt">📏 Xoay trục chiếu: phương sai giữ lại + sai số khôi phục luôn bằng tổng phương sai</div>
  <div class="slider-row"><label>Góc của trục (độ)</label><input type="range" min="0" max="179" value="92" data-pca aria-label="góc"><b data-pcav></b></div>
  <div class="tmacts"><button class="btn sm acc" data-pcb>Đặt theo thành phần chính thứ nhất</button></div><div data-cv></div><div data-pco></div>`;
  const P = mkCv(el, 520, 330), F = frm(P, [-4.2, 4.2, -3.2, 3.2]);
  const vr = t => { const u = [Math.cos(t), Math.sin(t)]; return C.reduce((s, p) => s + (p[0] * u[0] + p[1] * u[1]) ** 2, 0) / C.length; };
  const draw = () => {
    $("[data-pca]", el).value = Math.round(th * 180 / Math.PI) % 180; $("[data-pcav]", el).textContent = `${Math.round(th * 180 / Math.PI) % 180}°`;
    const u = [Math.cos(th), Math.sin(th)], v = vr(th); clr(P); grid(P, F, 1);
    ln(P, F, -u[1], u[0], u[1] * mx - u[0] * my, { col: cssv("--acc"), w: 2.6 });
    X.forEach(p => { const t = (p[0] - mx) * u[0] + (p[1] - my) * u[1], q = [mx + t * u[0], my + t * u[1]]; poly(P, F, [p, q], { col: "#d97706", w: 1 }); dots(P, F, [[q[0], q[1], 1]], { r: 2.6 }); });
    dots(P, F, X.map(p => [p[0], p[1], 0]), { r: 4 });
    $("[data-pco]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${v.toFixed(2)}</b><small>phương sai trên trục (giữ lại)</small></div><div class="${tv - v > .5 ? "warn" : ""}"><b>${(tv - v).toFixed(2)}</b><small>TB bình phương đoạn cam (mất đi)</small></div><div><b>${tv.toFixed(2)}</b><small>tổng phương sai (không đổi)</small></div></div>
    ${lineChart([{ n: "phương sai giữ lại theo góc", v: Array.from({ length: 36 }, (_, i) => vr(i * Math.PI / 36)), c: "s1" }], { h: 120, min: 0, x0: 0, xn: 175, xl: "độ", label: "Phương sai theo góc trục" })}
    <p class="hint">Theo định lý Pythagoras, mỗi điểm: (khoảng cách tới tâm)² = (toạ độ trên trục)² + (đoạn cam)². Vì vậy “giữ nhiều phương sai nhất” và “khôi phục sai ít nhất” là cùng một bài toán, và nghiệm là vector riêng ứng với trị riêng lớn nhất của ma trận hiệp phương sai (ở đây khoảng ${(((pc * 180 / Math.PI) % 180) + 180) % 180 | 0}°).</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-pca]")) { th = +e.target.value * Math.PI / 180; draw(); } });
  el.addEventListener("click", e => { if (e.target.closest("[data-pcb]")) { th = (pc + Math.PI) % Math.PI; draw(); } });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- Bài 22: LDA hai lớp ---------- */
WG.lda2d = el => {
  const r = rng(22), rot = (a, b, t) => [a * Math.cos(t) - b * Math.sin(t), a * Math.sin(t) + b * Math.cos(t)];
  const D = []; for (let c = 0; c < 2; c++) for (let i = 0; i < 45; i++) { const p = rot(gauss(r) * 1.7, gauss(r) * .35, .5), o = rot(0, c ? .75 : -.75, .5); D.push([p[0] + o[0], p[1] + o[1] - .4, c]); }
  const mean = c => { const s = D.filter(d => d[2] === c); return [s.reduce((a, d) => a + d[0], 0) / s.length, s.reduce((a, d) => a + d[1], 0) / s.length]; }, m = [mean(0), mean(1)];
  let Sw = [[0, 0], [0, 0]]; D.forEach(d => { const e = [d[0] - m[d[2]][0], d[1] - m[d[2]][1]]; Sw[0][0] += e[0] * e[0]; Sw[0][1] += e[0] * e[1]; Sw[1][1] += e[1] * e[1]; }); Sw[1][0] = Sw[0][1];
  const lw = solveLin(Sw, [m[1][0] - m[0][0], m[1][1] - m[0][1]]), tL = (Math.atan2(lw[1], lw[0]) + 2 * Math.PI) % Math.PI;
  const g = [(m[0][0] + m[1][0]) / 2, (m[0][1] + m[1][1]) / 2], C = D.map(d => [d[0] - g[0], d[1] - g[1]]);
  const sxx = C.reduce((s, p) => s + p[0] * p[0], 0), syy = C.reduce((s, p) => s + p[1] * p[1], 0), sxy = C.reduce((s, p) => s + p[0] * p[1], 0), tP = ((Math.atan2(2 * sxy, sxx - syy) / 2) + Math.PI) % Math.PI;
  let th = .3;
  el.innerHTML = `<div class="wt">🔦 Chiếu hai lớp xuống một trục: trục nào làm chúng tách nhau nhất?</div>
  <div class="slider-row"><label>Góc của trục (độ)</label><input type="range" min="0" max="179" value="17" data-lda aria-label="góc"><b data-ldav></b></div>
  <div class="tmacts"><button class="btn sm ghost" data-ldb="p">Hướng PCA</button><button class="btn sm acc" data-ldb="l">Hướng LDA</button></div><div data-cv></div><div data-ldo></div>`;
  const P = mkCv(el, 520, 400), F = frm(P, [-4, 4, -4.9, 2.6]);
  const proj = t => D.map(d => [(d[0] - g[0]) * Math.cos(t) + (d[1] - g[1]) * Math.sin(t), d[2]]);
  const fisher = t => { const z = proj(t), st = c => { const v = z.filter(e => e[1] === c).map(e => e[0]), mu = v.reduce((a, b) => a + b, 0) / v.length; return [mu, v.reduce((a, b) => a + (b - mu) ** 2, 0)]; }, a = st(0), b = st(1); return (a[0] - b[0]) ** 2 / (a[1] + b[1]) * D.length / 2; };
  const draw = () => {
    const deg = Math.round(th * 180 / Math.PI) % 180; $("[data-lda]", el).value = deg; $("[data-ldav]", el).textContent = deg + "°";
    clr(P); grid(P, F, 1); const u = [Math.cos(th), Math.sin(th)]; ln(P, F, -u[1], u[0], u[1] * g[0] - u[0] * g[1], { col: cssv("--acc"), w: 2.4 }); dots(P, F, D, { r: 4 });
    const z = proj(th), x = P.x, base = P.H - 14, bins = 34, H = [new Array(bins).fill(0), new Array(bins).fill(0)];
    z.forEach(e => { const b = Math.floor((e[0] + 3.4) / 6.8 * bins); if (b >= 0 && b < bins) H[e[1]][b]++; });
    x.save(); x.fillStyle = cssv("--paper"); x.globalAlpha = .85; x.fillRect(0, base - 70, P.W, 84); x.restore();
    const bw = P.W / bins; [0, 1].forEach(c => H[c].forEach((h, b) => { x.fillStyle = hexA(COLS[c], .55); x.fillRect(b * bw + 1, base - h * 6, bw - 2, h * 6); }));
    txt(P, F, "phân bố sau khi chiếu", F.iy ? [F.ix(8), F.iy(base - 58)] : [0, 0], { sz: 12, col: cssv("--muted") });
    const fr = fisher(th);
    $("[data-ldo]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(2,1fr)"><div><b>${fr.toFixed(2)}</b><small>tỉ số Fisher = (khoảng cách hai trung bình)² / tổng phương sai trong lớp</small></div><div><b>${fisher(tL).toFixed(2)}</b><small>giá trị lớn nhất (đạt tại hướng LDA)</small></div></div>
    <p class="hint">Hướng PCA (trục dài của cả đám) giữ nhiều phương sai nhất nhưng hai lớp chồng lên nhau hoàn toàn. LDA dùng nhãn: muốn hai trung bình xa nhau <b>và</b> mỗi lớp co cụm, nghiệm là w ∝ S<sub>W</sub>⁻¹(m₁ − m₀).</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-lda]")) { th = +e.target.value * Math.PI / 180; draw(); } });
  el.addEventListener("click", e => { const b = e.target.closest("[data-ldb]"); if (b) { th = b.dataset.ldb === "l" ? tL : tP; draw(); } });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- Bài 23: hàm lồi ---------- */
WG.convexfn = el => {
  const FN = { sq: ["x²", x => x * x, [-2.5, 2.5, -.5, 6.5]], abs: ["|x| + 1", x => Math.abs(x) + 1, [-3, 3, -.5, 4.5]], exp: ["eˣ", x => Math.exp(x), [-3, 2, -.5, 7.5]], w: ["x⁴ − 3x²", x => x ** 4 - 3 * x * x, [-2.1, 2.1, -3, 5]], sin: ["sin x", x => Math.sin(x), [-4, 4, -1.6, 1.6]], nlog: ["−log x", x => -Math.log(x), [.05, 4, -1.6, 3.2]] };
  let k = "w", a = -1.8, b = .3;
  el.innerHTML = `<div class="wt">⌣ Hàm lồi: dây cung nối hai điểm bất kỳ luôn nằm trên đồ thị</div>
  <div class="chips">${Object.entries(FN).map(([kk, v]) => `<button data-cxf="${kk}">${v[0]}</button>`).join("")}</div><p class="hint" style="margin:4px 0">Kéo hai điểm A, B trên đồ thị (hoặc bấm gần chúng rồi kéo).</p><div data-cv></div><div data-cxo></div>`;
  let P, F;
  const setup = () => { const old = $("canvas", el); if (old) old.remove(); P = mkCv(el, 520, 300); F = frm(P, FN[k][2]); const [lo, hi] = FN[k][2]; a = lo + (hi - lo) * .12; b = lo + (hi - lo) * .6; bind(); };
  const draw = () => {
    $$("[data-cxf]", el).forEach(x => x.classList.toggle("on", x.dataset.cxf === k));
    const f = FN[k][1], [lo, hi] = FN[k][2]; clr(P); grid(P, F, 1);
    const xs = Array.from({ length: 300 }, (_, i) => lo + (hi - lo) * i / 299); poly(P, F, xs.map(x => [x, f(x)]), { col: cssv("--muted"), w: 2.4 });
    const l = Math.min(a, b), r = Math.max(a, b), ch = x => f(l) + (f(r) - f(l)) * (x - l) / (r - l || 1); let bad = 0;
    for (let i = 0; i <= 80; i++) { const x = l + (r - l) * i / 80; if (f(x) > ch(x) + 1e-9) { bad++; poly(P, F, [[x, f(x)], [x, ch(x)]], { col: "#dc2626", w: 2 }); } }
    poly(P, F, [[l, f(l)], [r, f(r)]], { col: bad ? "#dc2626" : cssv("--acc"), w: 2.6 });
    dots(P, F, [[a, f(a), 0], [b, f(b), 0]], { r: 7 }); txt(P, F, "A", [a, f(a)], { dx: 9, dy: -8, b: 1 }); txt(P, F, "B", [b, f(b)], { dx: 9, dy: -8, b: 1 });
    $("[data-cxo]", el).innerHTML = `<div class="verdict ${bad ? "bad" : "good"}">${bad ? "Có đoạn đồ thị nằm <b>trên</b> dây cung (vạch đỏ): bất đẳng thức f(θA + (1−θ)B) ≤ θf(A) + (1−θ)f(B) bị vi phạm, nên hàm <b>không lồi</b>." : "Với cặp điểm này, dây cung nằm trên đồ thị. Hàm lồi khi điều này đúng với <b>mọi</b> cặp điểm; thử kéo A, B tới nhiều chỗ khác."}</div>
    <p class="hint">Hàm lồi có tính chất quý: mọi cực tiểu địa phương đều là cực tiểu toàn cục, nên gradient descent không thể bị kẹt. So sánh x⁴ − 3x² (hai đáy) với x².</p>`;
  };
  let drag = null;
  const bind = () => onDrag(P, F, (p, kind) => { const f = FN[k][1], [lo, hi] = FN[k][2]; if (kind === "down") drag = Math.abs(p[0] - a) < Math.abs(p[0] - b) ? "a" : "b"; const x = Math.min(hi, Math.max(lo, p[0])); if (drag === "a") a = x; else b = x; draw(); });
  el.addEventListener("click", e => { const c = e.target.closest("[data-cxf]"); if (c) { k = c.dataset.cxf; setup(); draw(); } });
  el.addEventListener("redraw", () => draw()); setup(); a = -1.8; b = .3; draw();
};

/* ---------- Bài 24: linear programming hai biến ---------- */
WG.lp2d = el => {
  const V = [[0, 0], [8, 0], [6, 4], [3, 5], [0, 5]]; let p2 = 5;
  el.innerHTML = `<div class="wt">🥖 Tiệm bánh: x₁ mẻ bánh mì (lãi 3), x₂ mẻ bánh ngọt (lãi c₂). Lãi lớn nhất ở đâu?</div>
  <div class="slider-row"><label>Lãi mỗi mẻ bánh ngọt c₂</label><input type="range" min="0.5" max="12" step="0.5" value="5" data-lpc aria-label="c2"><b data-lpcv></b></div><div data-cv></div><div data-lpo></div>`;
  const P = mkCv(el, 520, 330), F = frm(P, [-.8, 10.5, -.8, 7.2]);
  const draw = () => {
    $("[data-lpcv]", el).textContent = p2; clr(P); grid(P, F, 1);
    const x = P.x; x.save(); x.fillStyle = hexA(COLS[2], .22); x.beginPath(); V.forEach((v, i) => i ? x.lineTo(F.sx(v[0]), F.sy(v[1])) : x.moveTo(F.sx(v[0]), F.sy(v[1]))); x.closePath(); x.fill(); x.restore();
    ln(P, F, 2, 1, -16, { col: cssv("--muted"), w: 1.4, dash: [4, 4] }); ln(P, F, 1, 3, -18, { col: cssv("--muted"), w: 1.4, dash: [4, 4] }); ln(P, F, 0, 1, -5, { col: cssv("--muted"), w: 1.4, dash: [4, 4] });
    txt(P, F, "bột: 2x₁ + x₂ ≤ 16", [8.1, 1.6], { sz: 12, col: cssv("--muted") }); txt(P, F, "giờ lò: x₁ + 3x₂ ≤ 18", [6.6, 4.5], { sz: 12, col: cssv("--muted") }); txt(P, F, "đường: x₂ ≤ 5", [.3, 5.25], { sz: 12, col: cssv("--muted") });
    const val = v => 3 * v[0] + p2 * v[1], best = Math.max(...V.map(val)), opt = V.filter(v => Math.abs(val(v) - best) < 1e-9);
    [best * .35, best * .7, best].forEach((z, i) => ln(P, F, 3, p2, -z, { col: i === 2 ? "#d97706" : hexA("#d97706", .5), w: i === 2 ? 2.6 : 1.4 }));
    dots(P, F, V.map(v => [v[0], v[1], opt.includes(v) ? 1 : 0]), { r: 6 }); V.forEach(v => txt(P, F, `(${v})`, v, { dx: 8, dy: 16, sz: 12 }));
    $("[data-lpo]", el).innerHTML = `<div class="fbout">Lãi lớn nhất <b>${best}</b> tại ${opt.map(v => `(x₁, x₂) = (${v})`).join(" và ")}${opt.length > 1 ? ": đường lãi song song với một cạnh, cả cạnh đó đều tối ưu." : "."}</div>
    <p class="hint">Vùng xanh là miền khả thi (giao của các nửa mặt phẳng, nên lồi). Các đường cam là đường đồng mức 3x₁ + c₂x₂ = hằng số; đẩy chúng ra xa nhất có thể mà vẫn chạm miền khả thi, ta luôn dừng ở một <b>đỉnh</b>. Đổi c₂ để nghiệm nhảy giữa các đỉnh.</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-lpc]")) { p2 = +e.target.value; draw(); } });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- Bài 25: đối ngẫu Lagrange ---------- */
WG.duality = el => {
  let bb = 1, lam = .8;
  el.innerHTML = `<div class="wt">⚖️ min x² với ràng buộc x ≥ b. Lagrangian L(x, λ) = x² + λ(b − x), λ ≥ 0</div>
  <div class="slider-row"><label>Ràng buộc b</label><input type="range" min="-1.5" max="2" step="0.1" value="1" data-dub aria-label="b"><b data-dubv></b></div>
  <div class="slider-row"><label>Nhân tử λ</label><input type="range" min="0" max="5" step="0.05" value="0.8" data-dul aria-label="lambda"><b data-dulv></b></div>
  <div class="wrow"><div data-cv style="flex:1;min-width:240px"></div><div data-cv2 style="flex:1;min-width:240px"></div></div><div data-duo></div>`;
  const P = mkCv(el, 320, 260), F = frm(P, [-2.5, 2.8, -1.5, 5.5]);
  const host = $("[data-cv2]", el), P2 = (() => { const t = document.createElement("div"); t.setAttribute("data-cv", ""); host.appendChild(t); const o = mkCv(host, 320, 260); return o; })(), F2 = frm(P2, [-.3, 5.2, -3, 4.5]);
  const draw = () => {
    $("[data-dubv]", el).textContent = bb.toFixed(1); $("[data-dulv]", el).textContent = lam.toFixed(2);
    const ps = Math.max(bb, 0) ** 2, xs = Math.max(bb, 0), g = l => l * bb - l * l / 4, ls = Math.max(0, 2 * bb), xl = lam / 2;
    clr(P); grid(P, F, 1); const x = P.x; x.save(); x.fillStyle = hexA(COLS[2], .14); x.fillRect(F.sx(bb), 0, P.W - F.sx(bb), P.H); x.restore();
    ln(P, F, 1, 0, -bb, { col: COLS[2], w: 1.6, dash: [5, 4] });
    const X = Array.from({ length: 200 }, (_, i) => -2.5 + 5.3 * i / 199);
    poly(P, F, X.map(t => [t, t * t]), { col: cssv("--muted"), w: 2.4 }); poly(P, F, X.map(t => [t, t * t + lam * (bb - t)]), { col: cssv("--acc"), w: 2.4 });
    ln(P, F, 0, 1, -g(lam), { col: "#d97706", w: 1.6, dash: [6, 4] }); dots(P, F, [[xs, ps, 1], [xl, g(lam), 3]], { r: 5.5 });
    txt(P, F, "x²", [-2.2, 4.9], { col: cssv("--muted"), b: 1 }); txt(P, F, "L(x, λ)", [1.6, 1.6 ** 2 + lam * (bb - 1.6) + .35], { col: cssv("--acc"), b: 1 }); txt(P, F, "miền khả thi →", [bb, 5.1], { dx: 6, sz: 12, col: COLS[2] });
    clr(P2); grid(P2, F2, 1); poly(P2, F2, Array.from({ length: 200 }, (_, i) => { const l = 5.2 * i / 199; return [l, g(l)]; }), { col: "#d97706", w: 2.4 });
    ln(P2, F2, 0, 1, -ps, { col: COLS[1], w: 1.6, dash: [5, 4] }); txt(P2, F2, "p*", [4.6, ps], { dy: -6, col: COLS[1], b: 1 }); txt(P2, F2, "g(λ)", [.2, 3.9], { col: "#d97706", b: 1 });
    dots(P2, F2, [[lam, g(lam), 3], [ls, g(ls), 1]], { r: 5.5 }); txt(P2, F2, "λ", [5, -2.6], { b: 1 });
    $("[data-duo]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${g(lam).toFixed(3)}</b><small>g(λ) = min<sub>x</sub> L(x, λ) (cam)</small></div><div><b>${ps.toFixed(3)}</b><small>p* (đỏ): luôn ≥ g(λ)</small></div><div><b>λ* = ${ls.toFixed(2)}</b><small>d* = g(λ*) = ${g(ls).toFixed(3)}</small></div></div>
    <div class="verdict ${Math.abs(lam - ls) < .03 ? "good" : ""}">${bb > 0 ? `Ràng buộc đang “có hiệu lực” (x* = b): λ* = 2b &gt; 0.` : `b ≤ 0: nghiệm x* = 0 nằm hẳn trong miền khả thi, ràng buộc không cần tới nên λ* = 0 (complementary slackness: λ*·(b − x*) = 0).`} ${Math.abs(lam - ls) < .03 ? "Bạn đang ở λ*: g(λ) chạm p*, strong duality." : "Kéo λ để tìm điểm cao nhất của g(λ)."}</div>
    <p class="hint">Với mỗi λ ≥ 0, đường xanh L(x, λ) nằm dưới x² trên miền khả thi, nên đáy của nó, g(λ), là một <b>chặn dưới</b> của p* (weak duality). Bài toán đối ngẫu tìm chặn dưới tốt nhất; với bài toán lồi thoả điều kiện Slater, chặn dưới này bằng đúng p*.</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-dub]")) bb = +e.target.value; if (e.target.matches("[data-dul]")) lam = +e.target.value; draw(); });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- SVM: SMO với cách chọn cặp vi phạm nhiều nhất (như LIBSVM), dùng chung cho Bài 26–28 ---------- */
function smo(X, y, C, kf, eps = 1e-3) {
  const n = X.length, K = X.map(a => X.map(b => kf(a, b))), a = new Array(n).fill(0), G = new Array(n).fill(-1);
  const up = t => (a[t] < C && y[t] > 0) || (a[t] > 0 && y[t] < 0), low = t => (a[t] < C && y[t] < 0) || (a[t] > 0 && y[t] > 0);
  for (let it = 0; it < 100000; it++) {
    let i = -1, j = -1, gi = -Infinity, gmin = Infinity, best = Infinity;
    for (let t = 0; t < n; t++) { const v = -y[t] * G[t]; if (up(t) && v > gi) { gi = v; i = t; } }
    if (i < 0) break;
    for (let t = 0; t < n; t++) { if (!low(t)) continue; const v = -y[t] * G[t]; if (v < gmin) gmin = v; const bb = gi - v; if (bb > 0) { const q = Math.max(1e-12, K[i][i] + K[t][t] - 2 * K[i][t]), o = -bb * bb / q; if (o < best) { best = o; j = t; } } }
    if (j < 0 || gi - gmin < eps) break;
    const Qij = y[i] * y[j] * K[i][j], ai = a[i], aj = a[j];
    if (y[i] !== y[j]) {
      const q = Math.max(1e-12, K[i][i] + K[j][j] + 2 * Qij), d = (-G[i] - G[j]) / q, df = a[i] - a[j]; a[i] += d; a[j] += d;
      if (df > 0) { if (a[j] < 0) { a[j] = 0; a[i] = df; } } else if (a[i] < 0) { a[i] = 0; a[j] = -df; }
      if (df > 0) { if (a[i] > C) { a[i] = C; a[j] = C - df; } } else if (a[j] > C) { a[j] = C; a[i] = C + df; }
    } else {
      const q = Math.max(1e-12, K[i][i] + K[j][j] - 2 * Qij), d = (G[i] - G[j]) / q, sm = a[i] + a[j]; a[i] -= d; a[j] += d;
      if (sm > C) { if (a[i] > C) { a[i] = C; a[j] = sm - C; } } else if (a[j] < 0) { a[j] = 0; a[i] = sm; }
      if (sm > C) { if (a[j] > C) { a[j] = C; a[i] = sm - C; } } else if (a[i] < 0) { a[i] = 0; a[j] = sm; }
    }
    const di = a[i] - ai, dj = a[j] - aj; for (let t = 0; t < n; t++) G[t] += y[t] * (y[i] * K[i][t] * di + y[j] * K[j][t] * dj);
  }
  let ub = Infinity, lb = -Infinity, nf = 0, sf = 0;
  for (let t = 0; t < n; t++) { const yg = y[t] * G[t];
    if (a[t] >= C - 1e-12) { if (y[t] < 0) ub = Math.min(ub, yg); else lb = Math.max(lb, yg); }
    else if (a[t] <= 1e-12) { if (y[t] > 0) ub = Math.min(ub, yg); else lb = Math.max(lb, yg); }
    else { nf++; sf += yg; } }
  const b = -(nf ? sf / nf : (ub + lb) / 2), sv = a.map((v, t) => v > 1e-8 ? t : -1).filter(t => t >= 0);
  return { a, b, sv, dec: x => sv.reduce((s, t) => s + a[t] * y[t] * kf(X[t], x), b) };
}
const KLIN = (u, v) => u[0] * v[0] + u[1] * v[1];
function svmPlot(P, F, D, M, o = {}) {
  clr(P); bgMap(P, F, (x, y) => { const d = M.dec([x, y]); return [d > 0 ? 1 : 0, Math.min(1, Math.abs(d) / 2.5)]; }, o.st || 6); grid(P, F, 1);
  if (o.lin) { const w = [0, 0]; M.sv.forEach(i => { w[0] += M.a[i] * D[i][3] * D[i][0]; w[1] += M.a[i] * D[i][3] * D[i][1]; }); [-1, 0, 1].forEach(m => ln(P, F, w[0], w[1], M.b - m, { w: m ? 1.4 : 2.6, dash: m ? [6, 5] : null })); return w; }
  const x = P.x, st = 4; x.save(); x.fillStyle = cssv("--ink");
  for (let px = 0; px < P.W; px += st) for (let py = 0; py < P.H; py += st) { const d1 = M.dec([F.ix(px), F.iy(py)]), d2 = M.dec([F.ix(px + st), F.iy(py)]), d3 = M.dec([F.ix(px), F.iy(py + st)]); if (d1 * d2 <= 0 || d1 * d3 <= 0) x.fillRect(px, py, 2, 2); }
  x.restore();
}

/* ---------- Bài 26: hard-margin SVM ---------- */
WG.svmhard = el => {
  const r = rng(26), D = []; while (D.length < 24) { const c = D.length % 2, p = c ? [1.3 + gauss(r) * .6, 1 + gauss(r) * .6] : [-1.4 + gauss(r) * .6, -.9 + gauss(r) * .6]; if ((c ? 1 : -1) * (p[0] + p[1]) > .7) D.push([p[0], p[1], c, c ? 1 : -1]); }
  let M, drag = -1;
  el.innerHTML = `<div class="wt">🛣️ Đường phân chia có “con đường” rộng nhất giữa hai lớp. Kéo thử bất kỳ điểm nào!</div><div data-cv></div><div data-svo></div>`;
  const P = mkCv(el, 520, 360), F = frm(P, [-3.6, 3.6, -3.2, 3.2]);
  const draw = () => {
    M = smo(D.map(d => [d[0], d[1]]), D.map(d => d[3]), 1e4, KLIN); const w = svmPlot(P, F, D, M, { lin: true }), sv = new Set(M.sv), mg = 1 / Math.hypot(w[0], w[1]);
    const ok = D.every(d => d[3] * (w[0] * d[0] + w[1] * d[1] + M.b) > .98);
    dots(P, F, D, { r: 6, ring: p => sv.has(D.indexOf(p)) });
    $("[data-svo]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${ok ? mg.toFixed(3) : "—"}</b><small>lề = 1/‖w‖ (nửa bề rộng con đường)</small></div><div><b>${M.sv.length}</b><small>support vector (viền đen)</small></div><div><b>[${w.map(v => v.toFixed(2)).join(", ")}]</b><small>w</small></div></div>
    <div class="verdict ${ok ? "good" : "bad"}">${ok ? "Chỉ các support vector (nằm đúng trên mép đường nét đứt) quyết định nghiệm. Kéo một điểm <b>không</b> phải support vector đi chỗ khác (miễn chưa chạm lề): đường biên đứng yên." : "Dữ liệu hiện không tách được tuyến tính: bài toán hard-margin vô nghiệm. Cần soft-margin (Bài 27)."}</div>`;
  };
  onDrag(P, F, (p, kind) => { if (kind === "down") { let bd = .35; drag = -1; D.forEach((d, i) => { const dd = Math.hypot(d[0] - p[0], d[1] - p[1]); if (dd < bd) { bd = dd; drag = i; } }); } if (drag >= 0 && kind !== "up") { D[drag][0] = p[0]; D[drag][1] = p[1]; draw(); } if (kind === "up") drag = -1; });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- Bài 27: soft-margin SVM ---------- */
WG.svmsoft = el => {
  const r = rng(27), D = []; for (let i = 0; i < 30; i++) D.push([-.8 + gauss(r) * .85, -.6 + gauss(r) * .85, 0, -1], [.8 + gauss(r) * .85, .6 + gauss(r) * .85, 1, 1]);
  let lc = 0;
  el.innerHTML = `<div class="wt">🧽 Soft-margin: cho phép vài điểm “lấn” vào con đường, đổi lại phạt C·Σξ</div>
  <div class="slider-row"><label>C</label><input type="range" min="-2" max="3" step="0.25" value="0" data-ssc aria-label="C"><b data-sscv></b></div><div data-cv></div><div data-sso></div>`;
  const P = mkCv(el, 520, 360), F = frm(P, [-3.6, 3.6, -3, 3]);
  const draw = () => {
    const C = 10 ** lc; $("[data-sscv]", el).textContent = C < 1 ? C.toFixed(2) : C.toFixed(0);
    const M = smo(D.map(d => [d[0], d[1]]), D.map(d => d[3]), C, KLIN), w = svmPlot(P, F, D, M, { lin: true });
    const xi = D.map(d => Math.max(0, 1 - d[3] * (w[0] * d[0] + w[1] * d[1] + M.b))), sv = new Set(M.sv);
    dots(P, F, D, { r: 5, ring: p => sv.has(D.indexOf(p)) });
    D.forEach((d, i) => { if (xi[i] > 1e-3) txt(P, F, xi[i] > 1 ? "✕" : "·", [d[0], d[1]], { al: "center", dy: xi[i] > 1 ? -8 : -4, sz: 13, col: "#d97706", b: 1 }); });
    const wrong = xi.filter(v => v > 1).length;
    $("[data-sso]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(4,1fr)"><div><b>${(1 / Math.hypot(...w)).toFixed(2)}</b><small>lề 1/‖w‖</small></div><div><b>${M.sv.length}</b><small>support vector</small></div><div><b>${xi.reduce((s, v) => s + v, 0).toFixed(1)}</b><small>Σξ (tổng slack)</small></div><div class="${wrong ? "warn" : ""}"><b>${wrong}</b><small>điểm sai phía (ξ &gt; 1, dấu ✕)</small></div></div>
    <p class="hint">C nhỏ: ưu tiên lề rộng, chấp nhận nhiều điểm lấn vào lề, nhiều support vector (gần với regularization mạnh). C lớn: cố ép mọi điểm ra khỏi lề, lề hẹp lại và nhạy với điểm nhiễu; C → ∞ là hard-margin. Điểm có 0 &lt; ξ ≤ 1 nằm trong lề nhưng vẫn đúng phía.</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-ssc]")) { lc = +e.target.value; draw(); } });
  el.addEventListener("redraw", draw); draw();
};

/* ---------- Bài 28: kernel SVM ---------- */
WG.kernelsvm = el => {
  const SETS = { circles: ["Hai vòng tròn", () => DS.circles(4, 110)], xor: ["XOR", () => DS.xor(6, 22).map(p => [p[0] * .6, p[1] * .6, p[2]])], blobs: ["Gần tách tuyến tính", () => DS.blobs(5, [[-1, -.8], [1, .8]], 45, .75)] };
  let ds = "circles", kern = "rbf", lg = 0, lc = 0, D;
  el.innerHTML = `<div class="wt">🌀 Kernel trick: ranh giới cong trong không gian gốc là siêu phẳng trong không gian đặc trưng</div>
  <div class="chips">${Object.entries(SETS).map(([k, v]) => `<button data-ksd="${k}">${v[0]}</button>`).join("")}</div>
  <div class="chips"><span class="hint">Kernel:</span><button data-ksk="lin">linear</button><button data-ksk="poly">poly bậc 2</button><button data-ksk="rbf">RBF</button></div>
  <div class="slider-row" data-ksgr><label>γ (RBF)</label><input type="range" min="-2" max="2" step="0.25" value="0" data-ksg aria-label="gamma"><b data-ksgv></b></div>
  <div class="slider-row"><label>C</label><input type="range" min="-1" max="3" step="0.25" value="0" data-ksc aria-label="C"><b data-kscv></b></div><div data-cv></div><div data-kso></div>`;
  const P = mkCv(el, 520, 360), F = frm(P, [-3, 3, -3, 3]);
  const draw = () => {
    $$("[data-ksd]", el).forEach(b => b.classList.toggle("on", b.dataset.ksd === ds)); $$("[data-ksk]", el).forEach(b => b.classList.toggle("on", b.dataset.ksk === kern));
    const g = 10 ** lg, C = 10 ** lc; $("[data-ksgv]", el).textContent = g < 1 ? g.toFixed(2) : g.toFixed(1); $("[data-kscv]", el).textContent = C < 1 ? C.toFixed(2) : C.toFixed(0); $("[data-ksgr]", el).style.opacity = kern === "rbf" ? 1 : .4;
    const kf = kern === "lin" ? KLIN : kern === "poly" ? (u, v) => (KLIN(u, v) + 1) ** 2 : (u, v) => Math.exp(-g * ((u[0] - v[0]) ** 2 + (u[1] - v[1]) ** 2));
    const y = D.map(d => d[2] ? 1 : -1), X = D.map(d => [d[0], d[1]]), M = smo(X, y, C, kf), sv = new Set(M.sv);
    svmPlot(P, F, D, M, { st: 6 }); dots(P, F, D, { r: 4.5, ring: p => sv.has(D.indexOf(p)) });
    const acc = X.filter((x, i) => M.dec(x) * y[i] > 0).length / X.length;
    $("[data-kso]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(2,1fr)"><div class="${acc < .85 ? "warn" : ""}"><b>${(acc * 100).toFixed(1)}%</b><small>accuracy trên dữ liệu train</small></div><div><b>${M.sv.length} / ${X.length}</b><small>support vector (viền đen)</small></div></div>
    <p class="hint">Chấm đen nhỏ là ranh giới (quyết định = 0). Kernel linear không vẽ được đường cong. RBF: γ lớn thì mỗi điểm chỉ ảnh hưởng một vùng rất nhỏ quanh nó, ranh giới vặn vẹo bao quanh từng điểm (overfit); γ nhỏ thì ranh giới gần như thẳng.</p>`;
  };
  el.addEventListener("click", e => { const a = e.target.closest("[data-ksd]"), b = e.target.closest("[data-ksk]"); if (a) { ds = a.dataset.ksd; D = SETS[ds][1](); draw(); } if (b) { kern = b.dataset.ksk; draw(); } });
  el.addEventListener("input", e => { if (e.target.matches("[data-ksg]")) lg = +e.target.value; if (e.target.matches("[data-ksc]")) lc = +e.target.value; if (e.target.matches("[data-ksg],[data-ksc]")) draw(); });
  el.addEventListener("redraw", draw); D = SETS[ds][1](); draw();
};

/* ---------- Bài 29: multi-class hinge loss ---------- */
WG.multihinge = el => {
  const L = ["🐱 mèo", "🐶 chó", "🐸 ếch"], z = [3.2, 5.1, -1.7]; let yt = 0, dl = 1;
  el.innerHTML = `<div class="wt">🎯 Một ảnh, ba điểm số (score). Nhãn đúng là gì, và mất mát bao nhiêu?</div>
  <div class="chips"><span class="hint">Nhãn đúng:</span>${L.map((l, i) => `<button data-mhy="${i}">${l}</button>`).join("")}</div>
  ${L.map((l, i) => `<div class="slider-row"><label>Score ${l}</label><input type="range" min="-4" max="8" step="0.1" value="${z[i]}" data-mhz="${i}" aria-label="score ${l}"><b data-mhzv="${i}"></b></div>`).join("")}
  <div class="slider-row"><label>Lề Δ</label><input type="range" min="0" max="3" step="0.1" value="1" data-mhd aria-label="delta"><b data-mhdv></b></div><div data-mho></div>`;
  const draw = () => {
    $$("[data-mhy]", el).forEach(b => b.classList.toggle("on", +b.dataset.mhy === yt)); z.forEach((v, i) => $(`[data-mhzv="${i}"]`, el).textContent = v.toFixed(1)); $("[data-mhdv]", el).textContent = dl.toFixed(1);
    const parts = z.map((v, i) => i === yt ? null : Math.max(0, v - z[yt] + dl)), hinge = parts.reduce((s, v) => s + (v || 0), 0), pr = softmaxArr(z), ce = -Math.log(pr[yt]);
    $("[data-mho]", el).innerHTML = `<div class="xkwrap"><table class="tbl sm"><tr><th>Lớp</th><th>Score</th><th>Đóng góp hinge: max(0, z<sub>j</sub> − z<sub>đúng</sub> + Δ)</th><th>Xác suất softmax</th></tr>
    ${z.map((v, i) => `<tr><td>${L[i]}${i === yt ? " ✔" : ""}</td><td>${v.toFixed(1)}</td><td>${i === yt ? "—" : `<b style="color:${parts[i] > 0 ? "#dc2626" : "inherit"}">${parts[i].toFixed(2)}</b>${parts[i] > 0 ? " (vi phạm lề)" : ""}`}</td><td>${(pr[i] * 100).toFixed(1)}%</td></tr>`).join("")}</table></div>
    <div class="stats sm" style="grid-template-columns:1fr 1fr"><div class="${hinge > 0 ? "warn" : ""}"><b>${hinge.toFixed(2)}</b><small>multi-class hinge loss (SVM)</small></div><div><b>${ce.toFixed(3)}</b><small>cross-entropy (softmax)</small></div></div>
    <p class="hint">Hinge loss chỉ cần score lớp đúng cao hơn mỗi lớp sai ít nhất Δ; đạt rồi thì loss = 0 và không “cố” thêm. Cross-entropy thì không bao giờ bằng 0, luôn muốn đẩy xác suất lớp đúng lên gần 100%. Thử tăng score lớp đúng thật cao và so sánh hai cột.</p>`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-mhy]"); if (b) { yt = +b.dataset.mhy; draw(); } });
  el.addEventListener("input", e => { const t = e.target; if (t.dataset.mhz != null) z[+t.dataset.mhz] = +t.value; if (t.matches("[data-mhd]")) dl = +t.value; draw(); });
  draw();
};
