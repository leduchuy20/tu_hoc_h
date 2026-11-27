/* ===== widget của khoá Triển khai mô hình (số liệu thật lấy từ OUTD, do build_lessons.py nhúng) ===== */
const pct = (x, d = 1) => (x * 100).toFixed(d).replace(".", ",") + "%";
const vn = (x, d = 1) => x.toFixed(d).replace(".", ",");

/* Bài 1: chọn kiểu triển khai */
WG.kieu = el => {
  const SC = [
    ["Mỗi đêm quét lại 20.000 trang hồ sơ cũ đã scan, sáng hôm sau cần kết quả", "batch", "Không ai ngồi chờ từng trang: chạy theo lô (batch) trên một máy trong vài giờ là đủ, rẻ và đơn giản. Không cần API luôn bật."],
    ["Trang web: người dùng tải ảnh lên và chờ đọc xong ngay", "api", "Người dùng đang chờ, nên cần dịch vụ luôn sẵn sàng trả lời trong vài trăm ms: API thời gian thực."],
    ["App điện thoại đọc chữ trên giấy khi không có mạng", "device", "Không có mạng thì không gọi được máy chủ: mô hình phải chạy ngay trên máy (ONNX / TFLite / Core ML), và phải đủ nhỏ."],
    ["Cho giảng viên hướng dẫn xem thử mô hình trong buổi báo cáo", "demo", "Chỉ cần một giao diện chạy được trong vài ngày: Gradio với link chia sẻ tạm thời hoặc một Space là đủ, không cần lo chịu tải."],
    ["Phần mềm kế toán gọi OCR cho từng hoá đơn khi nhân viên bấm nút", "api", "Một chương trình khác gọi tới và chờ kết quả: API (REST) là “hợp đồng” giữa hai hệ thống."]
  ];
  const OPT = { batch: "🗂️ Chạy theo lô (batch)", api: "🌐 API thời gian thực", device: "📱 Chạy trên thiết bị", demo: "🎪 Demo tạm thời" };
  let i = 0, pick = null;
  el.innerHTML = `<div class="wt">🧭 Tình huống nào hợp với kiểu triển khai nào?</div><div data-ko></div>`;
  const draw = () => {
    const s = SC[i];
    $("[data-ko]", el).innerHTML = `<p><b>Tình huống ${i + 1}/${SC.length}:</b> ${s[0]}</p><div class="chips">${Object.entries(OPT).map(([k, v]) => `<button data-kp="${k}" class="${pick ? (k === s[1] ? "on" : k === pick ? "bad" : "") : ""}" ${pick ? "disabled" : ""}>${v}</button>`).join("")}</div>
    ${pick ? `<div class="verdict ${pick === s[1] ? "good" : "bad"}">${pick === s[1] ? "Đúng. " : `Hợp hơn là “${OPT[s[1]]}”. `}${s[2]}</div><button class="btn sm ghost" data-kn>${i < SC.length - 1 ? "Tình huống tiếp →" : "↺ Làm lại"}</button>` : ""}`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-kp]"); if (b && !pick) { pick = b.dataset.kp; draw(); } if (e.target.closest("[data-kn]")) { i = (i + 1) % SC.length; pick = null; draw(); } });
  draw();
};

/* Bài 2: lệch tiền xử lý (kết quả thật từ scripts/skew_check.py) */
WG.skew = el => {
  const V = [["Đúng như lúc train", 3.73, "Hoá đơn bán lê số .004821", "Hàm fit_height + to_array dùng chung với lúc train."],
    ["Chuẩn hoá về [0, 1] thay vì [-1, 1]", 3.53, "Hoá đơn bán lê số 004821", "Gần như không hại: lúc train ảnh đã bị đổi sáng / tối, tương phản nhiều nên mô hình quen với dịch chuyển kiểu này. May mắn, không phải quy luật."],
    ["Quên chuẩn hoá (giá trị pixel 0–255)", 17.61, "Huá đơn bán lễ số 0004l", "Đầu vào lớn gấp hơn 100 lần lúc train. Mô hình vẫn trả về chữ, không báo lỗi gì."],
    ["Bóp ảnh về đúng 32×256, không giữ tỉ lệ", 32.72, "Hoá đơn bán lê số 0o04821", "Dòng dài bị nén, dòng ngắn bị kéo giãn: nét chữ khác hẳn lúc train. Lỗi kiểu này rất hay gặp khi “cho tiện” resize mọi ảnh về một cỡ."],
    ["Đảo màu (chữ trắng trên nền đen)", 5.53, "Hoá đơn bán lè số Q00-321", "Hại vừa phải vì 8% ảnh train có chữ sáng trên nền tối."],
    ["Thu nhỏ bằng NEAREST thay vì BILINEAR", 5.23, "Hoá đơn bán lê số 004821", "Chi tiết nhỏ như cách thu nhỏ ảnh cũng làm CER tăng 40%."],
    ["Chiều cao 48 thay vì 32", null, "LỖI: INVALID_ARGUMENT …", "Trường hợp “may”: ONNX Runtime báo lỗi ngay vì sai kích thước. Lỗi ồn ào dễ sửa hơn nhiều so với lỗi im lặng ở các dòng trên."]];
  let k = 3;
  el.innerHTML = `<div class="wt">🧪 Cùng mô hình, cùng 90 dòng ảnh: chỉ đổi MỘT bước tiền xử lý</div><div class="chips" style="flex-direction:column;align-items:stretch">${V.map((v, j) => `<button data-sk="${j}" style="text-align:left">${v[0]}</button>`).join("")}</div><div data-so></div>`;
  const draw = () => {
    $$("[data-sk]", el).forEach(b => b.classList.toggle("on", +b.dataset.sk === k));
    const v = V[k], base = V[0][1];
    $("[data-so]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:1fr 2fr"><div class="${v[1] == null || v[1] > 2 * base ? "warn" : ""}"><b>${v[1] == null ? "báo lỗi" : vn(v[1], 2) + "%"}</b><small>CER (đúng: ${vn(base, 2)}%)</small></div><div><b style="font-size:16px">${esc(v[2])}</b><small>đọc “Hoá đơn bán lẻ số 0004821”</small></div></div>
    <div style="height:14px;border-radius:7px;background:var(--line);overflow:hidden;margin:6px 0"><i style="display:block;height:100%;width:${v[1] == null ? 100 : Math.min(100, v[1] / 35 * 100)}%;background:${v[1] == null ? "var(--muted)" : v[1] > 2 * base ? "var(--bad)" : "var(--ok)"}"></i></div><p class="hint">${v[3]}</p>`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-sk]"); if (b) { k = +b.dataset.sk; draw(); } });
  draw();
};

/* Bài 3: mang gì lên máy chủ */
WG.onnx = el => {
  const A = [["torch (bản đang cài, kèm CUDA)", 1153], ["onnxruntime", 66], ["numpy", 43], ["pillow", 8], ["fastapi", 2]];
  let mode = "onnx";
  el.innerHTML = `<div class="wt">📦 Máy chủ cần cài những gì để chạy mô hình?</div><div class="chips"><button data-om="torch">Chạy bằng PyTorch (.pt)</button><button data-om="onnx">Chạy bằng ONNX Runtime (.onnx)</button></div><div data-oo></div>`;
  const draw = () => {
    $$("[data-om]", el).forEach(b => b.classList.toggle("on", b.dataset.om === mode));
    const need = mode === "torch" ? ["torch (bản đang cài, kèm CUDA)", "numpy", "pillow", "fastapi"] : ["onnxruntime", "numpy", "pillow", "fastapi"];
    const rows = A.filter(a => need.includes(a[0])), tot = rows.reduce((s, a) => s + a[1], 0);
    $("[data-oo]", el).innerHTML = rows.map(a => `<div style="display:flex;align-items:center;gap:8px;margin:4px 0"><span style="width:190px;font-size:13.5px">${a[0]}</span><i style="height:14px;border-radius:5px;background:var(--acc);width:${Math.max(.5, a[1] / 1153 * 100) * .6}%"></i><small>${a[1]} MB</small></div>`).join("")
      + `<div class="fbout">Tổng thư viện: <b>${tot} MB</b>${mode === "torch" ? ", cộng code mô hình (lớp CRNN) phải copy theo, và phải đúng phiên bản torch." : ". File mô hình 3,15 MB chứa cả kiến trúc lẫn trọng số: không cần code lớp CRNN."}</div>
      <p class="hint">Đo bằng <code>du -sm</code> trên máy soạn khoá. Bản torch chỉ-CPU nhỏ hơn bản kèm CUDA, nhưng onnxruntime vẫn nhẹ hơn nhiều. Ảnh Docker nhỏ thì build nhanh, đẩy lên nhanh, khởi động lại nhanh.</p>`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-om]"); if (b) { mode = b.dataset.om; draw(); } });
  draw();
};

/* Bài 4: phân bố độ trễ (300 lần đo thật) */
WG.latency = el => {
  const ms = OUTD.latency_samples.ms.slice().sort((a, b) => a - b), cold = OUTD.latency_samples.cold;
  let p = 95;
  el.innerHTML = `<div class="wt">⏱️ 300 lần đọc một dòng (ONNX, 1 luồng): một con số trung bình không đủ</div>
  <div class="slider-row"><label>Phân vị p</label><input type="range" min="50" max="100" value="95" data-lp aria-label="phân vị"><b data-lpv></b></div><div data-cv></div><div data-lo></div>`;
  const P = mkCv(el, 520, 220), lo = ms[0], hi = ms[ms.length - 1], nb = 30, bw = (hi - lo) / nb;
  const H = Array(nb).fill(0); ms.forEach(v => H[Math.min(nb - 1, Math.floor((v - lo) / bw))]++);
  const draw = () => {
    $("[data-lpv]", el).textContent = "p" + p;
    const q = ms[Math.min(ms.length - 1, Math.floor(p / 100 * (ms.length - 1)))], mean = ms.reduce((s, v) => s + v, 0) / ms.length, x = P.x, W = P.W, Hh = P.H - 28, m = Math.max(...H);
    clr(P);
    H.forEach((h, i) => { x.fillStyle = lo + (i + 1) * bw <= q ? hexA(COLS[0], .75) : hexA(COLS[0], .25); x.fillRect(10 + i * (W - 20) / nb + 1, 8 + Hh - h / m * Hh, (W - 20) / nb - 2, h / m * Hh); });
    const X = v => 10 + (v - lo) / (hi - lo) * (W - 20);
    [[q, "#d97706", "p" + p], [mean, COLS[1], "TB"]].forEach(([v, c, t], j) => { x.strokeStyle = c; x.lineWidth = 2; x.beginPath(); x.moveTo(X(v), 6); x.lineTo(X(v), 8 + Hh); x.stroke(); x.fillStyle = c; x.font = "600 12px system-ui"; x.fillText(t, X(v) + 4, 18 + j * 14); });
    x.fillStyle = cssv("--muted"); x.font = "12px system-ui"; x.fillText(vn(lo, 2) + " ms", 10, P.H - 6); x.fillText(vn(hi, 2) + " ms", W - 60, P.H - 6);
    $("[data-lo]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(4,1fr)"><div><b>${vn(ms[149], 2)}</b><small>p50 (ms)</small></div><div><b>${vn(q, 2)}</b><small>p${p} (ms)</small></div><div><b>${vn(mean, 2)}</b><small>trung bình</small></div><div><b>${vn(hi, 2)}</b><small>chậm nhất</small></div></div>
    <p class="hint">p${p} nghĩa là ${p}% request nhanh hơn con số này, ${100 - p}% chậm hơn. Người dùng nhớ những lần chậm, nên cam kết dịch vụ (SLO) thường viết theo p95 hoặc p99. Lần chạy đầu tiên của một phiên mới mất ${vn(cold, 1)} ms; mô hình này nhỏ nên chênh ít, mô hình lớn thì warm-up quan trọng hơn nhiều.</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-lp]")) { p = +e.target.value; draw(); } });
  el.addEventListener("redraw", draw); draw();
};

/* Bài 5: mô phỏng request tới API */
WG.apisim = el => {
  const F = { png: ["trang_mau.png", "image/png", 67_000, [720, 520], true], line: ["dong_chu.jpg", "image/jpeg", 12_000, [420, 38], true], empty: ["rong.png", "image/png", 0, [0, 0], false], txt: ["ghi_chu.txt", "text/plain", 3_000, null, false], huge: ["anh_dien_thoai.jpg", "image/jpeg", 7_400_000, [4000, 3000], true], big: ["scan_600dpi.png", "image/png", 4_100_000, [5000, 4000], true], tiny: ["icon.png", "image/png", 300, [4, 4], true] };
  let f = "png", route = "page";
  el.innerHTML = `<div class="wt">📮 Gửi thử một request (mô phỏng đúng các quy tắc trong api.py)</div>
  <div class="simrow"><span class="hint">File:</span><div class="chips">${Object.entries(F).map(([k, v]) => `<button data-af="${k}">${v[0]}</button>`).join("")}</div></div>
  <div class="simrow"><span class="hint">Đường dẫn:</span><div class="chips"><button data-ar="page">POST /v1/ocr/page</button><button data-ar="line">POST /v1/ocr/line</button></div></div><div data-ao></div>`;
  const draw = () => {
    $$("[data-af]", el).forEach(b => b.classList.toggle("on", b.dataset.af === f)); $$("[data-ar]", el).forEach(b => b.classList.toggle("on", b.dataset.ar === route));
    const [name, type, bytes, dim, img] = F[f]; let code, body, why;
    if (bytes === 0) { code = 400; body = `{"detail": "File rỗng."}`; why = "Kiểm tra rẻ nhất làm trước: không tốn công mở ảnh."; }
    else if (bytes > 5_000_000) { code = 413; body = `{"detail": "File quá lớn (${(bytes / 1e6).toFixed(1)} MB), tối đa 5 MB."}`; why = "413 Payload Too Large: chặn trước khi đọc cả file vào bộ nhớ (server chỉ đọc tối đa 5 MB + 1 byte)."; }
    else if (!img) { code = 415; body = `{"detail": "Không đọc được ảnh. Hãy gửi PNG, JPEG hoặc WebP."}`; why = "415 Unsupported Media Type: không tin phần đuôi file hay Content-Type do máy khách gửi, mà thử mở bằng Pillow."; }
    else if (dim[0] * dim[1] > 12_000_000) { code = 413; body = `{"detail": "Ảnh quá lớn (${dim[0]}×${dim[1]} pixel)."}`; why = "File PNG chỉ 4 MB nhưng giải nén ra 20 triệu pixel (60 MB bộ nhớ): kiểm tra số pixel TRƯỚC khi giải nén, chống “bom giải nén”."; }
    else if (Math.min(...dim) < 8) { code = 400; body = `{"detail": "Ảnh quá nhỏ."}`; why = "Ảnh 4×4 pixel không thể chứa chữ: báo lỗi rõ ràng thay vì trả về kết quả vô nghĩa."; }
    else { code = 200; const n = route === "page" ? (f === "png" ? 9 : 1) : 1; body = `{"lines": [ …${n} dòng… ], "text": "…", "ms": ${route === "page" ? 47 : 6}, "model": "ocr-crnn-vi@1.0.0", "request_id": "c583d2ff6548"}`; why = route === "page" && f === "line" ? "Ảnh một dòng gửi vào /page vẫn chạy: bước tách dòng tìm được đúng một dòng." : route === "line" && f === "png" ? "Gửi cả trang vào /line: mô hình cố đọc cả trang như một dòng, nén ngang tới 640 pixel, kết quả sẽ vô nghĩa. API không thể tự biết bạn chọn sai đường dẫn: tài liệu /docs phải nói rõ." : "Thành công: trả về từng dòng kèm độ tin cậy, thời gian xử lý, phiên bản mô hình và mã request để tra log."; }
    $("[data-ao]", el).innerHTML = `<div class="req">curl -F "file=@${name};type=${type}" http://localhost:7860/v1/ocr/${route}\n<span class="${code < 300 ? "c2" : "c4"}">HTTP ${code}</span>\n${esc(body)}</div><p class="hint">${why}</p>`;
  };
  el.addEventListener("click", e => { const a = e.target.closest("[data-af]"), b = e.target.closest("[data-ar]"); if (a) f = a.dataset.af; if (b) route = b.dataset.ar; if (a || b) draw(); });
  draw();
};

/* Bài 6: độ tin cậy của từng dòng (kết quả thật khi đọc samples/trang_mau.png) */
WG.conf = el => {
  const D = OUTD.page_lines; let th = .6, kind = "min";
  el.innerHTML = `<div class="wt">🚦 Dòng nào nên tô vàng để người dùng kiểm tra lại?</div>
  <div class="chips"><button data-cfk="mean">Theo độ tin cậy trung bình của dòng</button><button data-cfk="min">Theo ký tự kém chắc chắn nhất</button></div>
  <div class="slider-row"><label>Ngưỡng</label><input type="range" min="0.3" max="1" step="0.01" value="0.6" data-ct aria-label="ngưỡng"><b data-ctv></b></div><ul class="ocl" data-co></ul><div data-cs></div>`;
  const draw = () => {
    $$("[data-cfk]", el).forEach(b => b.classList.toggle("on", b.dataset.cfk === kind)); $("[data-ctv]", el).textContent = vn(th, 2);
    let tp = 0, fp = 0, fn = 0;
    $("[data-co]", el).innerHTML = D.map(([t, mean, mn, truth]) => { const v = kind === "mean" ? mean : mn, low = v < th, wrong = t !== truth; tp += low && wrong; fp += low && !wrong; fn += !low && wrong;
      return `<li class="${low ? "low" : ""}">${esc(t)} <small>· ${kind === "mean" ? "TB" : "min"} ${vn(v, 2)} · ${wrong ? "❌ sai, đúng là: " + esc(truth) : "✓ đúng"}</small></li>`; }).join("");
    $("[data-cs]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${tp}</b><small>dòng sai được tô vàng</small></div><div class="${fn ? "warn" : ""}"><b>${fn}</b><small>dòng sai bị bỏ lọt</small></div><div><b>${fp}</b><small>dòng đúng bị tô thừa</small></div></div>
    <p class="hint">Cả 9 dòng có độ tin cậy trung bình trên 0,94, kể cả dòng sai: một ký tự sai bị “pha loãng” bởi 40 ký tự đúng. Ký tự kém chắc chắn nhất (min) bắt lỗi tốt hơn nhiều. Nhưng vẫn có lỗi mô hình rất tự tin (“3o”, thiếu chữ “n”): độ tin cậy là tín hiệu hỗ trợ, không phải bảo đảm.</p>`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-cfk]"); if (b) { kind = b.dataset.cfk; draw(); } });
  el.addEventListener("input", e => { if (e.target.matches("[data-ct]")) { th = +e.target.value; draw(); } });
  draw();
};

/* Bài 7: lỗi nào bị test nào bắt */
WG.bugs = el => {
  const T = { pre: "test_preprocess_matches_training_contract", gold: "test_golden_lines", api: "test_bad_inputs / test_too_large", page: "test_page_split", none: "Không test nào bắt được" };
  const B = [["Ai đó “dọn code”, đổi chuẩn hoá thành pixel / 255", "pre", "Test hợp đồng tiền xử lý kiểm tra ảnh trắng phải ra đúng +1. Với chuẩn hoá [0, 1] CER gần như không đổi nên test đề vàng KHÔNG bắt được: cần test riêng cho hợp đồng."],
    ["Thay mô hình mới train vội, đọc kém hơn bản cũ", "gold", "Đề vàng: CER trên 90 dòng cố định phải dưới ngưỡng của phiên bản đang chạy."],
    ["Quên giới hạn kích thước file, người dùng gửi ảnh 40 MB làm server hết RAM", "api", "Test gửi file lớn hơn giới hạn và chờ mã 413."],
    ["Đổi ngưỡng tách dòng, trang mẫu bị gộp hai dòng làm một", "page", "Test đọc trang mẫu, chờ đúng 9 dòng có toạ độ."],
    ["Server bị dừng giữa chừng vì Render hết 750 giờ miễn phí trong tháng", "none", "Kiểm thử chỉ bảo vệ code. Vận hành (giới hạn nền tảng, hết quota, mạng) cần giám sát và cảnh báo (Bài 11)."]];
  let i = 0, pick = null;
  el.innerHTML = `<div class="wt">🐛 Lỗi này sẽ bị test nào bắt?</div><div data-bo></div>`;
  const draw = () => {
    const b = B[i];
    $("[data-bo]", el).innerHTML = `<p><b>Lỗi ${i + 1}/${B.length}:</b> ${b[0]}</p><div class="bugm">${Object.entries(T).map(([k, v]) => `<button class="btn sm ${pick ? (k === b[1] ? "acc" : k === pick ? "bad" : "ghost") : "ghost"}" data-bp="${k}" ${pick ? "disabled" : ""}><code>${v}</code></button>`).join("")}</div>
    ${pick ? `<div class="verdict ${pick === b[1] ? "good" : "bad"}">${b[2]}</div><button class="btn sm ghost" data-bn>${i < B.length - 1 ? "Lỗi tiếp →" : "↺ Làm lại"}</button>` : ""}`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-bp]"); if (b && !pick) { pick = b.dataset.bp; draw(); } if (e.target.closest("[data-bn]")) { i = (i + 1) % B.length; pick = null; draw(); } });
  draw();
};

/* Bài 8: bộ nhớ đệm các lớp của Docker */
WG.layers = el => {
  const GOOD = [["FROM python:3.12-slim", "base", 0], ["RUN useradd -m -u 1000 user", "none", 1], ["COPY requirements.txt .", "req", 0], ["RUN pip install -r requirements.txt", "dep", 95], ["COPY ocr_service ./ocr_service", "code", 0], ["COPY models ./models", "model", 1]];
  const BAD = [["FROM python:3.12-slim", "base", 0], ["RUN useradd -m -u 1000 user", "none", 1], ["COPY . .", "all", 1], ["RUN pip install -r requirements.txt", "dep", 95]];
  let order = "good", change = "code";
  el.innerHTML = `<div class="wt">🧱 Sửa một dòng code rồi build lại: Docker phải làm lại những bước nào?</div>
  <div class="simrow"><span class="hint">Dockerfile:</span><div class="chips"><button data-lo2="good">Chép requirements trước, code sau</button><button data-lo2="bad">COPY . . rồi mới pip install</button></div></div>
  <div class="simrow"><span class="hint">Bạn vừa đổi:</span><div class="chips"><button data-lc="code">một dòng trong api.py</button><button data-lc="model">file mô hình</button><button data-lc="req">requirements.txt</button><button data-lc="none2">không đổi gì</button></div></div><div class="layers" data-lyo></div><div data-lys></div>`;
  const touches = (kind) => ({ code: ["code", "all"], model: ["model", "all"], req: ["req", "all"], none2: [] }[change].includes(kind));
  const draw = () => {
    $$("[data-lo2]", el).forEach(b => b.classList.toggle("on", b.dataset.lo2 === order)); $$("[data-lc]", el).forEach(b => b.classList.toggle("on", b.dataset.lc === change));
    const L = order === "good" ? GOOD : BAD; let broken = false, sec = 0;
    $("[data-lyo]", el).innerHTML = L.map(([cmd, kind, s]) => { if (touches(kind)) broken = true; const run = broken && kind !== "base"; if (run) sec += s; return `<div class="${run ? "run" : "cache"}"><span>${run ? "🔨" : "✓"}</span><code>${esc(cmd)}</code><span class="t">${run ? `chạy lại${s ? " ~" + s + " s" : ""}` : "dùng cache"}</span></div>`; }).join("");
    $("[data-lys]", el).innerHTML = `<div class="fbout">Thời gian build ước lượng: <b>${sec ? "~" + sec + " giây" : "vài giây"}</b>${order === "bad" && change !== "none2" ? ". Mỗi lần sửa một dòng code là cài lại toàn bộ thư viện." : ""}</div><p class="hint">Mỗi lệnh trong Dockerfile tạo một lớp (layer). Khi nội dung một lớp đổi, lớp đó và MỌI lớp phía sau phải làm lại. Thư viện ít đổi nên đặt trước, code hay đổi đặt sau. Số giây chỉ để minh hoạ thứ tự lớn nhỏ.</p>`;
  };
  el.addEventListener("click", e => { const a = e.target.closest("[data-lo2]"), b = e.target.closest("[data-lc]"); if (a) order = a.dataset.lo2; if (b) change = b.dataset.lc; if (a || b) draw(); });
  draw();
};

/* Bài 9: chọn nơi deploy */
WG.platform = el => {
  const P = [["Render, Free (Docker)", { free: 1, api: 1, docker: 1, card: 1, awake: 0, gpu: 0 }, "512 MB RAM, 0,1 CPU; ngủ sau 15 phút không có request, thức dậy ~1 phút; ổ đĩa không giữ dữ liệu khi khởi động lại."],
    ["Hugging Face Space, Gradio trên ZeroGPU", { free: 1, api: 0, docker: 0, card: 1, awake: 0, gpu: 1 }, "Miễn phí cho tài khoản ≥ 30 ngày, đã xác minh email, tối đa 2 Space. Chỉ hỗ trợ Gradio; GPU chỉ cấp trong hàm có @spaces.GPU, tài khoản miễn phí có hạn mức GPU mỗi ngày. Có API qua gradio_client chứ không phải REST tự thiết kế."],
    ["Hugging Face Space, Docker / Gradio trên CPU", { free: 0, api: 1, docker: 1, card: 0, awake: 0, gpu: 0 }, "Cần gói PRO (trả phí) theo tài liệu hiện tại; 2 vCPU, 16 GB RAM; ngủ khi lâu không dùng."],
    ["python app_gradio.py --share", { free: 1, api: 0, docker: 0, card: 1, awake: 0, gpu: 0 }, "Gradio cấp một link công khai tạm thời; máy bạn phải bật và chạy chương trình suốt thời gian đó. Hợp để demo nhanh."],
    ["Render, gói trả phí / máy chủ riêng (VPS)", { free: 0, api: 1, docker: 1, card: 0, awake: 1, gpu: 0 }, "Không ngủ, CPU / RAM theo gói. Khi đã có người dùng thật."]];
  const N = { free: "Miễn phí", card: "Không cần thẻ thanh toán", api: "API REST của riêng mình", docker: "Chạy Dockerfile của mình", awake: "Luôn thức (không có cold start)", gpu: "Có GPU" };
  const want = { free: 1, card: 1 };
  el.innerHTML = `<div class="wt">🗺️ Bạn cần gì? (thông tin kiểm tra 11/2026, chính sách các nền tảng đổi thường xuyên)</div><div class="chips">${Object.entries(N).map(([k, v]) => `<button data-pw="${k}">${v}</button>`).join("")}</div><div data-po></div>`;
  const draw = () => {
    $$("[data-pw]", el).forEach(b => b.classList.toggle("on", !!want[b.dataset.pw]));
    const ok = P.filter(p => Object.keys(want).every(k => p[1][k]));
    $("[data-po]", el).innerHTML = ok.length ? ok.map(p => `<div class="card" style="margin:8px 0;padding:10px 14px"><b>${p[0]}</b><p class="hint" style="margin:.3em 0 0">${p[2]}</p></div>`).join("") : `<div class="verdict bad">Không lựa chọn nào trong danh sách đáp ứng hết. Thường phải đánh đổi: miễn phí thì chấp nhận ngủ / cold start, luôn thức thì trả tiền.</div>`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-pw]"); if (b) { const k = b.dataset.pw; if (want[k]) delete want[k]; else want[k] = 1; draw(); } });
  draw();
};

/* Bài 10: hàng đợi */
WG.queue = el => {
  let lam = 30, svc = 47, c = 2;
  el.innerHTML = `<div class="wt">🚶‍♂️🚶‍♀️ Request đến ngẫu nhiên, mỗi request đọc một trang mất trung bình ${svc} ms</div>
  <div class="slider-row"><label>Request mỗi giây</label><input type="range" min="2" max="60" value="30" data-ql aria-label="request mỗi giây"><b data-qlv></b></div>
  <div class="slider-row"><label>Số request xử lý song song (nhân CPU)</label><input type="range" min="1" max="4" value="2" data-qc aria-label="song song"><b data-qcv></b></div><div data-cv></div><div data-qo></div>`;
  const P = mkCv(el, 520, 200);
  const sim = (lam, c) => { const r = rng(7), N = 4000, free = Array(c).fill(0), lat = []; let t = 0;
    for (let i = 0; i < N; i++) { t += -Math.log(1 - r()) / lam * 1000; const s = svc * (0.6 + 0.8 * r()); free.sort((a, b) => a - b); const st = Math.max(t, free[0]); free[0] = st + s; if (i > 200) lat.push(st + s - t); }
    lat.sort((a, b) => a - b); return { p50: lat[lat.length >> 1], p95: lat[Math.floor(.95 * lat.length)], util: Math.min(1, lam * svc / 1000 / c) }; };
  const draw = () => {
    $("[data-qlv]", el).textContent = lam; $("[data-qcv]", el).textContent = c;
    const cap = c * 1000 / svc, xs = Array.from({ length: 30 }, (_, i) => 2 + i * 2), ys = xs.map(l => Math.min(1500, sim(l, c).p95));
    clr(P); const x = P.x, W = P.W, H = P.H - 24, X = l => 30 + (l - 2) / 58 * (W - 40), Y = v => 6 + H - v / 1500 * H;
    x.strokeStyle = cssv("--line"); x.beginPath(); x.moveTo(30, 6); x.lineTo(30, 6 + H); x.lineTo(W - 10, 6 + H); x.stroke();
    x.strokeStyle = COLS[0]; x.lineWidth = 2.4; x.beginPath(); xs.forEach((l, i) => i ? x.lineTo(X(l), Y(ys[i])) : x.moveTo(X(l), Y(ys[i]))); x.stroke();
    if (cap <= 60) { x.strokeStyle = COLS[1]; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(X(cap), 6); x.lineTo(X(cap), 6 + H); x.stroke(); x.setLineDash([]); x.fillStyle = COLS[1]; x.font = "12px system-ui"; x.fillText("sức chứa " + vn(cap, 0) + " req/s", Math.min(X(cap) + 4, W - 110), 18); }
    const s = sim(lam, c); x.fillStyle = "#d97706"; x.beginPath(); x.arc(X(lam), Y(Math.min(1500, s.p95)), 6, 0, 7); x.fill();
    x.fillStyle = cssv("--muted"); x.font = "12px system-ui"; x.fillText("p95 (ms) theo số request/giây", 36, 18); x.fillText("60 req/s", W - 56, P.H - 4);
    $("[data-qo]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${pct(s.util, 0)}</b><small>mức bận của CPU</small></div><div><b>${s.p50 > 5000 ? "> 5 s" : vn(s.p50, 0) + " ms"}</b><small>p50</small></div><div class="${s.p95 > 500 ? "warn" : ""}"><b>${s.p95 > 5000 ? "> 5 s" : vn(s.p95, 0) + " ms"}</b><small>p95</small></div></div>
    <p class="hint">Khi CPU bận gần 100%, request phải xếp hàng và độ trễ tăng vọt dù mỗi request vẫn chỉ cần ${svc} ms. Đường đứt đỏ là sức chứa tối đa = số nhân ÷ thời gian xử lý. Đo thật trên máy 2 nhân: 1 người dùng 20 req/s, p95 66 ms; 8 người dùng gửi liên tục: vẫn ~40 req/s nhưng p95 286 ms.</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-ql]")) lam = +e.target.value; if (e.target.matches("[data-qc]")) c = +e.target.value; draw(); });
  el.addEventListener("redraw", draw); draw();
};

/* Bài 11: đọc bảng số liệu vận hành */
WG.dash = el => {
  const C = [
    [{ req: "12.400", err: "0,2%", p50: 48, p95: 70, conf: "0,961", low: "0,4%" }, { req: "12.900", err: "0,3%", p50: 52, p95: 610, conf: "0,958", low: "0,5%" }, "slow", "p50 gần như không đổi nhưng p95 tăng gần 9 lần: phần lớn request vẫn nhanh, một nhóm nhỏ rất chậm. Thường do ảnh rất lớn / trang rất nhiều dòng, hoặc lúc đông request phải xếp hàng. Xem log các request chậm nhất: kích thước ảnh, số dòng."],
    [{ req: "12.400", err: "0,2%", p50: 48, p95: 70, conf: "0,961", low: "0,4%" }, { req: "11.800", err: "0,3%", p50: 47, p95: 69, conf: "0,82", low: "31%" }, "drift", "Tốc độ, lỗi bình thường nhưng độ tin cậy tụt mạnh: ảnh đầu vào đã khác. Có thể người dùng bắt đầu gửi ảnh chụp điện thoại thay vì scan. Lấy mẫu ảnh, gán nhãn, đo CER thật (Bài 12)."],
    [{ req: "12.400", err: "0,2%", p50: 48, p95: 70, conf: "0,961", low: "0,4%" }, { req: "13.100", err: "18%", p50: 3, p95: 9, conf: "0,960", low: "0,4%" }, "input", "Lỗi tăng vọt nhưng độ trễ lại GIẢM: các request lỗi bị từ chối ngay từ bước kiểm tra đầu vào. Xem mã lỗi trong log: nhiều 413 → có thể một ứng dụng mới gửi ảnh gốc từ điện thoại (lớn hơn 5 MB). Sửa phía gửi (nén ảnh) hoặc tăng giới hạn có cân nhắc."],
    [{ req: "12.400", err: "0,2%", p50: 48, p95: 70, conf: "0,961", low: "0,4%" }, { req: "12.200", err: "0,2%", p50: 49, p95: 72, conf: "0,963", low: "0,4%" }, "ok", "Mọi chỉ số ổn định. Đừng hành động chỉ vì con số dao động nhỏ."]];
  const O = { slow: "Có nhóm request rất chậm", drift: "Dữ liệu đầu vào đã đổi", input: "Đầu vào bị từ chối hàng loạt", ok: "Bình thường" };
  let i = 0, pick = null;
  el.innerHTML = `<div class="wt">📊 Tuần trước và tuần này: chuyện gì đang xảy ra?</div><div data-do></div>`;
  const row = (k, l, a, b) => `<tr><td>${l}</td><td>${a[k]}</td><td><b>${b[k]}</b></td></tr>`;
  const draw = () => {
    const [a, b, ans, ex] = C[i];
    $("[data-do]", el).innerHTML = `<div class="xkwrap"><table class="tbl sm"><tr><th>Chỉ số</th><th>Tuần trước</th><th>Tuần này</th></tr>${row("req", "Số request", a, b)}${row("err", "Tỉ lệ lỗi", a, b)}${row("p50", "p50 độ trễ (ms)", a, b)}${row("p95", "p95 độ trễ (ms)", a, b)}${row("conf", "Độ tin cậy TB", a, b)}${row("low", "Dòng tin cậy thấp", a, b)}</table></div>
    <div class="chips">${Object.entries(O).map(([k, v]) => `<button data-dp="${k}" class="${pick ? (k === ans ? "on" : k === pick ? "bad" : "") : ""}" ${pick ? "disabled" : ""}>${v}</button>`).join("")}</div>
    ${pick ? `<div class="verdict ${pick === ans ? "good" : "bad"}">${ex}</div><button class="btn sm ghost" data-dn>${i < C.length - 1 ? "Tình huống tiếp →" : "↺ Làm lại"}</button>` : ""}`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-dp]"); if (b && !pick) { pick = b.dataset.dp; draw(); } if (e.target.closest("[data-dn]")) { i = (i + 1) % C.length; pick = null; draw(); } });
  draw();
};

/* Bài 12: ngưỡng chuyển người kiểm tra (180 dòng thật: 90 bình thường + 90 ảnh xấu đi) */
WG.calib = el => {
  const D = OUTD.calib; let th = .9;
  el.innerHTML = `<div class="wt">🧑‍⚖️ Dòng có độ tin cậy dưới ngưỡng thì chuyển cho người kiểm tra</div>
  <div class="slider-row"><label>Ngưỡng tin cậy</label><input type="range" min="0.5" max="0.99" step="0.01" value="0.9" data-kt aria-label="ngưỡng"><b data-ktv></b></div><div data-cv></div><div data-kto></div>`;
  const P = mkCv(el, 520, 210);
  const draw = () => {
    $("[data-ktv]", el).textContent = vn(th, 2);
    const acc = D.filter(d => d[0] >= th), rev = D.filter(d => d[0] < th), cer = a => a.reduce((s, d) => s + d[1], 0) / Math.max(1, a.reduce((s, d) => s + d[2], 0));
    clr(P); const x = P.x, W = P.W, H = P.H - 22, X = v => 14 + (v - .2) / .8 * (W - 28), Y = v => 6 + H - Math.min(1, v) * H;
    x.fillStyle = hexA("#d97706", .12); x.fillRect(14, 6, X(th) - 14, H);
    D.forEach(d => { x.fillStyle = d[3] ? hexA(COLS[1], .7) : hexA(COLS[0], .7); x.beginPath(); x.arc(X(Math.max(.2, d[0])), Y(d[1] / d[2]), 3.5, 0, 7); x.fill(); });
    x.strokeStyle = "#d97706"; x.lineWidth = 2; x.beginPath(); x.moveTo(X(th), 6); x.lineTo(X(th), 6 + H); x.stroke();
    x.fillStyle = cssv("--muted"); x.font = "12px system-ui"; x.fillText("CER của dòng ↑", 18, 18); x.fillText("độ tin cậy →", W - 90, P.H - 4); x.fillText("chuyển người kiểm tra", 18, 6 + H - 6);
    $("[data-kto]", el).innerHTML = `<div class="legend"><span class="k0">ảnh bình thường</span><span class="k1">ảnh mờ / tối / nghiêng</span></div><div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${pct(rev.length / D.length, 0)}</b><small>dòng chuyển cho người</small></div><div><b>${pct(cer(acc))}</b><small>CER của phần máy tự nhận</small></div><div><b>${pct(cer(D))}</b><small>CER nếu nhận hết</small></div></div>
    <p class="hint">Mỗi chấm là một dòng thật (mô hình 1.0.0). Độ tin cậy thấp đi kèm CER cao, nên ngưỡng giúp tách phần máy làm tốt khỏi phần cần người. Đánh đổi: ngưỡng cao thì phần tự động chính xác hơn nhưng người phải xem nhiều dòng hơn. Chọn ngưỡng theo chi phí của một lỗi trong việc cụ thể của bạn.</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-kt]")) { th = +e.target.value; draw(); } });
  el.addEventListener("redraw", draw); draw();
};
