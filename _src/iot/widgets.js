/* ===== Widget khoá IoT ===== */
const pct = (x, d = 1) => (x * 100).toFixed(d).replace(".", ",") + "%";
const vn = (x, d = 1) => (+x).toFixed(d).replace(".", ",");
const vnum = x => Math.round(x).toLocaleString("vi-VN");

/* Bài 1: xếp thành phần vào 4 tầng */
WG.kientruc = el => {
  const L = ["① Thiết bị", "② Kết nối", "③ Nền tảng", "④ Ứng dụng"];
  const S = {
    "Trạm môi trường": [["DHT22, quang trở", 0], ["ESP32 + relay quạt", 0], ["Wi-Fi + MQTT", 1], ["Broker MQTT", 2], ["Server Python + SQLite", 2], ["Dashboard web", 3], ["Tin nhắn Telegram khi nóng", 3]],
    "Vườn tưới tự động": [["Cảm biến độ ẩm đất", 0], ["Van điện từ + bơm", 0], ["LoRa (vườn xa nhà)", 1], ["Gateway LoRa + máy chủ", 2], ["Lịch tưới, quy tắc “đất khô thì tưới”", 2], ["Ứng dụng điện thoại xem lịch sử", 3]],
    "Đồng hồ điện thông minh": [["Mạch đo dòng / áp", 0], ["NB-IoT (sóng di động)", 1], ["Hệ thống của công ty điện", 2], ["Hoá đơn, biểu đồ tiêu thụ trên app", 3]]
  };
  let sc = "Trạm môi trường", pick = {};
  el.innerHTML = `<div class="wt">🧩 Mỗi thành phần thuộc tầng nào? Bấm tầng cho từng dòng</div><div class="chips" data-ks>${Object.keys(S).map(k => `<button data-k="${k}">${k}</button>`).join("")}</div><div data-ko></div>`;
  const draw = () => {
    $$("[data-k]", el).forEach(b => b.classList.toggle("on", b.dataset.k === sc));
    const items = S[sc], done = items.filter((_, i) => pick[i] != null).length, ok = items.filter((it, i) => pick[i] === it[1]).length;
    $("[data-ko]", el).innerHTML = `<div class="xkwrap"><table class="tbl sm">${items.map((it, i) => `<tr><td>${it[0]}</td><td><div class="chips" style="margin:0">${L.map((l, j) => `<button data-ki="${i}" data-kj="${j}" class="${pick[i] === j ? (j === it[1] ? "on" : "badc on") : ""}">${l}</button>`).join("")}</div></td></tr>`).join("")}</table></div>
    <p class="hint">${done < items.length ? `Đã chọn ${done}/${items.length}.` : ok === items.length ? "✅ Đúng hết. Hệ thống nào cũng đủ 4 tầng, chỉ khác công nghệ ở từng tầng." : `Đúng ${ok}/${items.length}. Ô đỏ là chọn sai: thử lại.`}</p>`;
  };
  el.addEventListener("click", e => { const k = e.target.closest("[data-k]"), b = e.target.closest("[data-ki]"); if (k) { sc = k.dataset.k; pick = {}; } if (b) pick[+b.dataset.ki] = +b.dataset.kj; if (k || b) draw(); });
  draw();
};

/* Bài 2: điện trở cho LED */
WG.ohm = el => {
  const LED = { "Đỏ": [2.0, "#ef4444"], "Vàng": [2.1, "#f59e0b"], "Xanh lá": [2.2, "#22c55e"], "Xanh dương": [3.0, "#3b82f6"], "Trắng": [3.0, "#e5e7eb"] };
  const E12 = [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82];
  const up = r => { for (let d = 1; d < 1e6; d *= 10) for (const e of E12) if (e * d >= r) return e * d; return r; };
  let vs = 3.3, c = "Đỏ", ma = 10, R = 220;
  el.innerHTML = `<div class="wt">💡 Máy tính điện trở hạn dòng cho LED</div>
  <div class="chips" data-vs><button data-v="3.3">Nguồn 3,3 V (chân GPIO)</button><button data-v="5">Nguồn 5 V</button></div>
  <div class="chips" data-cs>${Object.keys(LED).map(k => `<button data-c="${k}">LED ${k}</button>`).join("")}</div>
  <div class="slider-row"><label>Dòng mong muốn</label><input type="range" min="1" max="30" value="10" data-ma aria-label="dòng mA"><b data-mav></b></div>
  <div class="slider-row"><label>Điện trở bạn có</label><input type="range" min="0" max="23" value="12" data-r aria-label="điện trở"><b data-rv></b></div><div data-oo></div>`;
  const RS = []; for (const d of [10, 100, 1000]) for (const e of E12) RS.push(e * d);
  $("[data-r]", el).max = RS.length - 1; $("[data-r]", el).value = RS.indexOf(220);
  const draw = () => {
    $$("[data-v]", el).forEach(b => b.classList.toggle("on", +b.dataset.v === vs)); $$("[data-c]", el).forEach(b => b.classList.toggle("on", b.dataset.c === c));
    const vf = LED[c][0], need = (vs - vf) / (ma / 1000), pick = up(need), real = Math.max(0, (vs - vf) / R * 1000);
    $("[data-mav]", el).textContent = ma + " mA"; $("[data-rv]", el).textContent = R >= 1000 ? vn(R / 1000, 1) + " kΩ" : R + " Ω";
    const warn = real > 20 ? `<div class="verdict bad">⚠️ ${vn(real)} mA vượt mức an toàn mặc định 20 mA của một chân GPIO: dùng điện trở lớn hơn.</div>` : vs - vf < 0.5 ? `<div class="verdict">Nguồn chỉ hơn sụt áp LED ${vn(vs - vf, 2)} V: dòng rất nhạy với sai lệch nhỏ, LED sáng mờ, không đều. Dùng nguồn 5 V qua transistor nếu cần sáng.</div>` : `<div class="verdict good">An toàn: ${vn(real)} mA.</div>`;
    const glow = Math.min(1, real / 15);
    $("[data-oo]", el).innerHTML = `<div style="display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:8px"><svg viewBox="0 0 60 60" width="60" aria-hidden="true"><circle cx="30" cy="30" r="24" fill="${LED[c][1]}" opacity="${.15 + .85 * glow}"/><circle cx="30" cy="30" r="${10 + 18 * glow}" fill="${LED[c][1]}" opacity="${.25 * glow}"/></svg>
    <div class="stats sm" style="grid-template-columns:repeat(3,1fr);flex:1;min-width:240px"><div><b>${vn(need, 0)} Ω</b><small>R = (${vn(vs)} − ${vn(vf)}) / ${ma} mA</small></div><div><b>${pick >= 1000 ? vn(pick / 1000, 1) + " kΩ" : pick + " Ω"}</b><small>giá trị chuẩn E12 gần nhất ≥ R</small></div><div><b>${vn(real)} mA</b><small>dòng thật với ${R} Ω · ${vn(real * real * R / 1000, 1)} mW trên điện trở</small></div></div></div>${warn}`;
  };
  el.addEventListener("click", e => { const v = e.target.closest("[data-v]"), k = e.target.closest("[data-c]"); if (v) vs = +v.dataset.v; if (k) c = k.dataset.c; if (v || k) draw(); });
  el.addEventListener("input", e => { if (e.target.matches("[data-ma]")) ma = +e.target.value; if (e.target.matches("[data-r]")) R = RS[+e.target.value]; draw(); });
  draw();
};

/* Bài 3: sơ đồ chân ESP32 */
WG.pinout = el => {
  const P = {};
  const add = (ns, cls, txt) => ns.forEach(n => { P[n] = P[n] || { c: "ok", t: [] }; if (cls === "bad" || (cls === "warn" && P[n].c === "ok")) P[n].c = cls; P[n].t.push(txt); });
  add([0, 2, 4, 5, 12, 13, 14, 15, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33], "ok", "Vào / ra số, PWM, có pull-up / pull-down trong chip");
  add([34, 35, 36, 39], "warn", "CHỈ ĐỌC (input-only), không xuất được, không có pull-up / pull-down");
  add([6, 7, 8, 9, 10, 11], "bad", "Nối bộ nhớ flash bên trong module: KHÔNG dùng");
  add([0, 2, 5, 12, 15], "warn", "Chân strapping: mức lúc cấp điện quyết định chế độ khởi động. Dùng được nhưng đừng để mạch ngoài kéo sai mức lúc bật");
  add([1, 3], "warn", "TX0 / RX0: cổng nối máy tính (REPL, nạp code)");
  add([32, 33, 34, 35, 36, 39], "ok", "ADC1: đọc analog được cả khi bật Wi-Fi");
  add([0, 2, 4, 12, 13, 14, 15, 25, 26, 27], "warn", "ADC2: KHÔNG đọc analog được khi Wi-Fi đang chạy");
  add([25, 26], "ok", "Có DAC (xuất điện áp analog thật)");
  add([16, 17], "warn", "Dùng được trên module WROOM; trên module WROVER (có PSRAM) bị chiếm cho PSRAM");
  add([21, 22], "ok", "I2C mặc định trên bo DevKit (SDA 21, SCL 22)");
  const USE = { "": "Tất cả", led: "Bật LED / relay", adc: "Đọc analog khi có Wi-Fi", btn: "Nút nhấn (cần pull-up)" };
  const fit = { led: n => ![6, 7, 8, 9, 10, 11, 34, 35, 36, 39, 1, 3].includes(n), adc: n => [32, 33, 34, 35, 36, 39].includes(n), btn: n => ![6, 7, 8, 9, 10, 11, 34, 35, 36, 39, 1, 3].includes(n) };
  const pins = Object.keys(P).map(Number).sort((a, b) => a - b);
  let sel = 27, use = "";
  el.innerHTML = `<div class="wt">📍 ESP32: bấm một chân để xem</div><div class="chips">${Object.entries(USE).map(([k, v]) => `<button data-u="${k}">${v}</button>`).join("")}</div><div class="pins" data-pp></div><div data-po></div>
  <p class="hint"><span style="color:var(--ok)">■</span> dùng thoải mái · <span style="color:var(--warn)">■</span> có lưu ý · <span style="color:var(--bad)">■</span> không dùng</p>`;
  const draw = () => {
    $$("[data-u]", el).forEach(b => b.classList.toggle("on", b.dataset.u === use));
    $("[data-pp]", el).innerHTML = pins.map(n => `<button data-pn="${n}" class="${P[n].c} ${n === sel ? "on" : ""}" style="${use && !fit[use](n) ? "opacity:.25" : ""}">${n}</button>`).join("");
    const p = P[sel], inProj = { 27: "DHT22", 34: "quang trở", 35: "biến trở CO₂", 4: "nút", 26: "relay quạt", 18: "LED", 21: "OLED SDA", 22: "OLED SCL" }[sel];
    $("[data-po]", el).innerHTML = `<div class="verdict ${p.c === "bad" ? "bad" : p.c === "ok" ? "good" : ""}"><b>GPIO ${sel}</b>${inProj ? ` · trong dự án: <b>${inProj}</b>` : ""}<ul style="margin:.3em 0 0">${p.t.map(t => `<li>${t}</li>`).join("")}</ul></div>`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-pn]"), u = e.target.closest("[data-u]"); if (b) sel = +b.dataset.pn; if (u) use = u.dataset.u; if (b || u) draw(); });
  draw();
};

/* Bài 4: chặn và không chặn */
WG.nonblock = el => {
  let mode = "sleep", presses = [];
  el.innerHTML = `<div class="wt">⏱️ 6 giây, LED nháy 1 Hz, bạn nhấn nút vài lần: chương trình có thấy không?</div>
  <div class="chips"><button data-m="sleep">Cách 1: sleep(0.5) trong vòng lặp, hỏi nút mỗi vòng</button><button data-m="tick">Cách 2: ticks_ms, vòng lặp 5 ms</button></div>
  <div class="chips"><button data-pr>👆 Thêm lần nhấn ngẫu nhiên (dài 80 ms)</button><button data-cl>Xoá</button></div><div data-cv></div><div data-no></div>`;
  const P = mkCv(el, 560, 150);
  const draw = () => {
    $$("[data-m]", el).forEach(b => b.classList.toggle("on", b.dataset.m === mode));
    const x = P.x, W = P.W, X = t => 20 + t / 6000 * (W - 40); clr(P);
    x.font = "12px system-ui"; x.fillStyle = cssv("--muted"); x.fillText("vòng lặp đọc nút tại các vạch:", 20, 16);
    const step = mode === "sleep" ? 500 : 5, reads = []; for (let t = 0; t <= 6000; t += step) reads.push(t);
    x.strokeStyle = cssv("--line"); reads.forEach(t => { x.beginPath(); x.moveTo(X(t), 24); x.lineTo(X(t), mode === "sleep" ? 60 : 34); x.stroke(); });
    x.fillStyle = cssv("--muted"); x.fillText("lần nhấn nút (ô màu = được phát hiện, ô đỏ = bị bỏ lỡ):", 20, 84);
    let seen = 0;
    presses.forEach(p => { const hit = reads.some(t => t >= p && t <= p + 80); seen += hit; x.fillStyle = hit ? cssv("--acc") : "#e11d48"; x.fillRect(X(p), 92, Math.max(3, X(p + 80) - X(p)), 22); });
    x.fillStyle = cssv("--muted"); for (let s = 0; s <= 6; s++) x.fillText(s + " s", X(s * 1000) - 6, 140);
    $("[data-no]", el).innerHTML = presses.length ? `<div class="verdict ${seen === presses.length ? "good" : "bad"}">Phát hiện ${seen}/${presses.length} lần nhấn. ${mode === "sleep" ? "Vòng lặp chỉ “thức” mỗi 0,5 giây: lần nhấn ngắn rơi vào lúc ngủ là mất. (Ngắt IRQ ở Bài 5 cũng giải quyết được.)" : "Vòng lặp đọc nút mỗi 5 ms và vẫn nháy LED đúng nhịp nhờ so ticks_ms."}</div>` : `<p class="hint">Bấm “Thêm lần nhấn” vài lần.</p>`;
  };
  const r = rng(11);
  el.addEventListener("click", e => { const m = e.target.closest("[data-m]"); if (m) mode = m.dataset.m; if (e.target.closest("[data-pr]")) presses.push(Math.floor(r() * 5800)); if (e.target.closest("[data-cl]")) presses = []; draw(); });
  el.addEventListener("redraw", draw);
  for (let i = 0; i < 4; i++) presses.push(Math.floor(r() * 5800));
  draw();
};

/* Bài 5: dội phím */
WG.debounce = el => {
  let db = 0;
  const r = rng(5), sig = []; // tín hiệu 0..120 ms, bước 0,5 ms: nhấn lúc 20 ms có dội 6 ms, thả lúc 80 ms có dội 4 ms
  for (let t = 0; t <= 120; t += 0.5) { let v = 1; if (t >= 20 && t < 80) v = 0; if (t >= 20 && t < 26) v = r() < .5 ? 0 : 1; if (t >= 80 && t < 84) v = r() < .5 ? 0 : 1; sig.push([t, v]); }
  el.innerHTML = `<div class="wt">〰️ Một lần nhấn nút, nhìn rất gần (mức 1 = thả, 0 = nhấn)</div><div class="slider-row"><label>Thời gian chống dội</label><input type="range" min="0" max="60" step="1" value="0" data-db aria-label="chống dội ms"><b data-dbv></b></div><div data-cv></div><div data-do></div>`;
  const P = mkCv(el, 560, 140);
  const draw = () => {
    $("[data-dbv]", el).textContent = db + " ms";
    let last = -1e9, count = 0, prev = 1; const acc = [];
    sig.forEach(([t, v]) => { if (prev === 1 && v === 0) { if (t - last > db) { count++; acc.push(t); } } if (v !== prev) last = t; prev = v; });
    clr(P); const x = P.x, X = t => 20 + t / 120 * (P.W - 40), Y = v => 30 + (1 - v) * 60;
    x.strokeStyle = cssv("--acc"); x.lineWidth = 2; x.beginPath(); sig.forEach(([t, v], i) => i ? (x.lineTo(X(t), Y(sig[i - 1][1])), x.lineTo(X(t), Y(v))) : x.moveTo(X(t), Y(v))); x.stroke();
    acc.forEach(t => { x.fillStyle = "#e11d48"; x.beginPath(); x.arc(X(t), Y(0) + 14, 5, 0, 7); x.fill(); });
    x.fillStyle = cssv("--muted"); x.font = "12px system-ui"; [0, 20, 40, 60, 80, 100, 120].forEach(t => x.fillText(t + " ms", X(t) - 10, 132)); x.fillText("● = lần nhấn được đếm", 20, 16);
    $("[data-do]", el).innerHTML = `<div class="verdict ${count === 1 ? "good" : "bad"}">Đếm được <b>${count}</b> lần nhấn. ${count > 1 ? "Mỗi lần tiếp điểm nảy lên rồi chạm lại được tính là một lần nhấn mới." : db > 45 ? "Đúng 1 lần, nhưng chống dội quá dài sẽ bỏ lỡ người nhấn nhanh liên tiếp." : "Đúng 1 lần: bỏ qua mọi thay đổi trong khoảng chống dội sau thay đổi trước."}</div>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-db]")) { db = +e.target.value; draw(); } }); el.addEventListener("redraw", draw);
  draw();
};

/* Bài 6: quang trở → điện áp → ADC → lux */
WG.adc = el => {
  let lg = Math.log10(350), rf = 10000;
  el.innerHTML = `<div class="wt">🔆 Từ ánh sáng tới con số</div>
  <div class="slider-row"><label>Ánh sáng</label><input type="range" min="-1" max="5" step="0.01" value="${lg}" data-lx aria-label="lux"><b data-lxv></b></div>
  <div class="chips"><button data-rf="10000">Điện trở cố định 10 kΩ (module Wokwi)</button><button data-rf="2200">2,2 kΩ</button><button data-rf="47000">47 kΩ</button></div><div data-ao></div>`;
  const draw = () => {
    $$("[data-rf]", el).forEach(b => b.classList.toggle("on", +b.dataset.rf === rf));
    const lux = 10 ** lg, R = 50000 * 10 ** 0.7 / lux ** 0.7, V = 3.3 * R / (R + rf), raw = Math.round(Math.min(V, 3.3) / 3.3 * 4095);
    const lin = V >= 0.15 && V <= 2.45, back = (50000 * 10 ** 0.7 / (rf * V / (3.3 - V))) ** (1 / 0.7);
    const place = lux < 1 ? "đêm không đèn" : lux < 50 ? "chạng vạng" : lux < 150 ? "hành lang" : lux < 700 ? "phòng học / văn phòng" : lux < 20000 ? "ngoài trời râm" : "nắng trực tiếp";
    $("[data-lxv]", el).textContent = (lux < 10 ? vn(lux, 1) : vnum(lux)) + " lux · " + place;
    $("[data-ao]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(4,1fr)"><div><b>${R >= 1000 ? vn(R / 1000, 1) + " kΩ" : vn(R, 0) + " Ω"}</b><small>điện trở quang trở</small></div><div class="${lin ? "" : "warn"}"><b>${vn(V, 2)} V</b><small>chân AO (${lin ? "trong vùng tuyến tính" : "NGOÀI vùng 0,15–2,45 V"})</small></div><div><b>${raw}</b><small>giá trị ADC 12 bit (0–4095)</small></div><div><b>${isFinite(back) ? vnum(back) : "∞"}</b><small>lux tính ngược</small></div></div>
    <div style="height:14px;border-radius:7px;background:linear-gradient(90deg,var(--bad-bg) 0 4.5%,var(--ok-bg) 4.5% 74%,var(--bad-bg) 74%);position:relative;margin:6px 0"><i style="position:absolute;top:-4px;left:calc(${Math.min(100, V / 3.3 * 100)}% - 2px);width:4px;height:22px;background:var(--ink);border-radius:2px"></i></div>
    <p class="hint">Thanh: 0 → 3,3 V; xanh là vùng ADC đo tốt với suy giảm 11 dB. Đổi điện trở cố định để dịch vùng ánh sáng quan tâm vào giữa thanh: 2,2 kΩ hợp nơi tối, 47 kΩ hợp nơi rất sáng.</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-lx]")) { lg = +e.target.value; draw(); } });
  el.addEventListener("click", e => { const b = e.target.closest("[data-rf]"); if (b) { rf = +b.dataset.rf; draw(); } });
  draw();
};

/* Bài 7: PWM */
WG.pwm = el => {
  let f = 1000, d = 30, mode = "led";
  el.innerHTML = `<div class="wt">〽️ PWM: tần số và duty cycle</div><div class="chips"><button data-pm="led">LED</button><button data-pm="servo">Servo (50 Hz)</button></div>
  <div class="slider-row" data-fr><label>Tần số</label><input type="range" min="0" max="4" step="0.01" value="3" data-pf aria-label="tần số"><b data-pfv></b></div>
  <div class="slider-row"><label data-dl>Duty</label><input type="range" min="0" max="100" value="30" data-pd aria-label="duty"><b data-pdv></b></div><div data-cv></div><div data-po></div>`;
  const P = mkCv(el, 560, 120);
  const draw = () => {
    $$("[data-pm]", el).forEach(b => b.classList.toggle("on", b.dataset.pm === mode)); $("[data-fr]", el).style.display = mode === "servo" ? "none" : "";
    const freq = mode === "servo" ? 50 : f, per = 1000 / freq, wus = mode === "servo" ? 500 + d / 100 * 2000 : per * d / 100 * 1000, duty = mode === "servo" ? wus / 1000 / per : d / 100;
    $("[data-pfv]", el).textContent = freq >= 1000 ? vn(freq / 1000, 1) + " kHz" : vn(freq, freq < 10 ? 1 : 0) + " Hz";
    $("[data-dl]", el).textContent = mode === "servo" ? "Độ rộng xung" : "Duty"; $("[data-pdv]", el).textContent = mode === "servo" ? vn(wus / 1000, 2) + " ms" : d + " %";
    clr(P); const x = P.x, W = P.W, span = mode === "servo" ? 40 : Math.min(3 * per, 3000), X = t => 20 + t / span * (W - 40);
    x.strokeStyle = cssv("--acc"); x.lineWidth = 2; x.beginPath(); x.moveTo(X(0), 90);
    for (let t0 = 0; t0 < span; t0 += per) { const on = Math.min(span, t0 + duty * per); x.lineTo(X(t0), 90); x.lineTo(X(t0), 30); x.lineTo(X(on), 30); x.lineTo(X(on), 90); x.lineTo(X(Math.min(span, t0 + per)), 90); }
    x.stroke(); x.fillStyle = cssv("--muted"); x.font = "12px system-ui"; x.fillText("3,3 V", 22, 24); x.fillText("0 V", 22, 104); x.fillText(vn(span, span < 10 ? 2 : 0) + " ms", W - 60, 114);
    const flick = mode === "led" && freq < 60, ang = Math.max(0, Math.min(180, (wus - 500) / 2000 * 180));
    $("[data-po]", el).innerHTML = mode === "led" ? `<div style="display:flex;gap:14px;align-items:center"><div style="width:46px;height:46px;border-radius:50%;background:#ef4444;opacity:${.08 + .92 * (d / 100)};${flick && !RM ? `animation:blink ${per}ms steps(1) infinite` : ""}"></div><div class="verdict ${flick ? "bad" : "good"}" style="flex:1">${flick ? "Tần số quá thấp: mắt thấy nhấp nháy." : `Mắt thấy LED sáng đều ~${d} % công suất (duty_u16 = ${Math.round(d / 100 * 65535)}). Độ sáng cảm nhận không tỉ lệ thẳng với duty.`}</div></div><style>@keyframes blink{0%{opacity:1}${d}%{opacity:.05}}</style>`
      : `<div style="display:flex;gap:14px;align-items:center"><svg viewBox="0 0 100 60" width="110" aria-hidden="true"><path d="M10,55 A40,40 0 0 1 90,55" fill="none" stroke="var(--line)" stroke-width="3"/><line x1="50" y1="55" x2="${50 - 38 * Math.cos(ang * Math.PI / 180)}" y2="${55 - 38 * Math.sin(ang * Math.PI / 180)}" stroke="var(--acc)" stroke-width="5" stroke-linecap="round"/></svg><div class="verdict good" style="flex:1">Góc ≈ ${vn(ang, 0)}°. Servo đọc <b>độ rộng xung</b> (0,5–2,5 ms ở servo kiểu SG90; mỗi loại hơi khác), lặp lại mỗi 20 ms. MicroPython: <code>pwm.duty_ns(${Math.round(wus * 1000)})</code>.</div></div>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-pf]")) f = 10 ** +e.target.value; if (e.target.matches("[data-pd]")) d = +e.target.value; draw(); });
  el.addEventListener("click", e => { const b = e.target.closest("[data-pm]"); if (b) { mode = b.dataset.pm; draw(); } }); el.addEventListener("redraw", draw);
  draw();
};

/* Bài 8: bốn chuẩn giao tiếp + dò I2C */
WG.bus = el => {
  const B = { I2C: ["SDA, SCL (+ GND)", "nhiều thiết bị, gọi bằng địa chỉ 7 bit", "100–400 kHz thường gặp", "OLED, SCD40, BH1750, ADS1115, cảm biến IMU"], SPI: ["SCK, MOSI, MISO, CS mỗi thiết bị", "nhiều thiết bị, mỗi cái một chân CS", "tới hàng chục MHz", "màn TFT, thẻ microSD, LoRa SX127x"], UART: ["TX → RX, RX ← TX (bắt chéo)", "đúng 2 thiết bị", "9.600–115.200 baud thường gặp", "GPS, module SIM, cảm biến bụi PMS5003, cổng REPL"], "1 dây": ["1 dây dữ liệu (+ nguồn, GND)", "1-Wire: nhiều cảm biến; DHT: mỗi cảm biến một chân", "chậm", "DS18B20 (1-Wire), DHT22 (giao thức riêng)"] };
  let b = "I2C", devs = [["OLED SSD1306", 0x3c, true], ["SCD40 (CO₂)", 0x62, false], ["BH1750 (ánh sáng)", 0x23, false], ["OLED thứ hai", 0x3c, false]];
  el.innerHTML = `<div class="wt">🔌 So sánh nhanh</div><div class="chips">${Object.keys(B).map(k => `<button data-b="${k}">${k}</button>`).join("")}</div><div data-bo></div>
  <div class="wt" style="margin-top:14px">🔎 Giả lập i2c.scan(): bật / tắt thiết bị trên bus</div><div class="chips" data-dv></div><div data-so></div>`;
  const draw = () => {
    $$("[data-b]", el).forEach(x => x.classList.toggle("on", x.dataset.b === b)); const r = B[b];
    $("[data-bo]", el).innerHTML = `<div class="xkwrap"><table class="tbl sm"><tr><td>Dây</td><td>${r[0]}</td></tr><tr><td>Số thiết bị</td><td>${r[1]}</td></tr><tr><td>Tốc độ</td><td>${r[2]}</td></tr><tr><td>Hay gặp</td><td>${r[3]}</td></tr></table></div>`;
    $("[data-dv]", el).innerHTML = devs.map((d, i) => `<button data-dvi="${i}" class="${d[2] ? "on" : ""}">${d[0]} · 0x${d[1].toString(16)}</button>`).join("");
    const on = devs.filter(d => d[2]), addr = [...new Set(on.map(d => d[1]))].sort((a, b) => a - b), clash = addr.filter(a => on.filter(d => d[1] === a).length > 1);
    $("[data-so]", el).innerHTML = `<pre class="code out sm">&gt;&gt;&gt; [hex(a) for a in i2c.scan()]\n${JSON.stringify(addr.map(a => "0x" + a.toString(16))).replace(/"/g, "'")}</pre>${clash.length ? `<div class="verdict bad">Hai thiết bị cùng địa chỉ 0x${clash[0].toString(16)}: scan vẫn chỉ thấy một địa chỉ, nhưng cả hai cùng trả lời và dữ liệu hỏng. Đổi địa chỉ (nhiều module có cầu hàn chọn 0x3D) hoặc dùng bus I2C thứ hai.</div>` : on.length ? `<div class="verdict good">Mỗi thiết bị một địa chỉ: chip gọi đúng từng cái trên cùng 2 dây.</div>` : `<div class="verdict">Danh sách rỗng: không có gì trả lời (hoặc sai dây / thiếu nguồn).</div>`}`;
  };
  el.addEventListener("click", e => { const x = e.target.closest("[data-b]"), d = e.target.closest("[data-dvi]"); if (x) b = x.dataset.b; if (d) devs[+d.dataset.dvi][2] = !devs[+d.dataset.dvi][2]; if (x || d) draw(); });
  draw();
};

/* Bài 9: lọc nhiễu */
WG.filter = el => {
  const r = rng(9), N = 90, truth = [], raw = [];
  for (let i = 0; i < N; i++) { const t = 26 + 1.2 * Math.sin(i / 14) + (i > 55 ? 1.5 : 0); truth.push(t); let v = t + gauss(r) * 0.25; const u = r(); if (u < .06) v = 85; else if (u < .1) v = NaN; raw.push(v); }
  let f = "median", n = 5, a = 0.3;
  el.innerHTML = `<div class="wt">🧹 90 lần đọc DHT22: có nhiễu, số vô lý (85 °C) và lần lỗi (trống)</div><div class="chips">${[["none", "Không lọc"], ["mean", "Trung bình trượt"], ["median", "Trung vị trượt"], ["ema", "EMA"], ["valid", "Loại số vô lý + trung vị"]].map(([k, v]) => `<button data-f="${k}">${v}</button>`).join("")}</div>
  <div class="slider-row" data-nr><label>Cửa sổ</label><input type="range" min="3" max="11" step="2" value="5" data-n aria-label="cửa sổ"><b data-nv></b></div><div class="slider-row" data-ar><label>α (EMA)</label><input type="range" min="0.05" max="1" step="0.05" value="0.3" data-a aria-label="alpha"><b data-av></b></div><div data-fo></div>`;
  const med = xs => { const s = xs.filter(isFinite).sort((p, q) => p - q); return s.length ? s[s.length >> 1] : NaN; };
  const draw = () => {
    $$("[data-f]", el).forEach(b => b.classList.toggle("on", b.dataset.f === f)); $("[data-nr]", el).style.display = ["mean", "median", "valid"].includes(f) ? "" : "none"; $("[data-ar]", el).style.display = f === "ema" ? "" : "none";
    $("[data-nv]", el).textContent = n + " mẫu"; $("[data-av]", el).textContent = vn(a, 2);
    let y = NaN; const out = raw.map((v, i) => { const w = raw.slice(Math.max(0, i - n + 1), i + 1);
      if (f === "none") return v; if (f === "mean") { const g = w.filter(isFinite); return g.length ? g.reduce((s, x) => s + x, 0) / g.length : NaN; }
      if (f === "median") return med(w); if (f === "valid") return med(w.filter(x => x >= -40 && x <= 80));
      if (isFinite(v)) y = isNaN(y) ? v : y + a * (v - y); return y; });
    const err = out.map((v, i) => Math.abs(v - truth[i])).filter(isFinite), mae = err.reduce((s, x) => s + x, 0) / err.length, worst = Math.max(...err);
    $("[data-fo]", el).innerHTML = lineChart([{ n: "giá trị thật", v: truth, c: "curve" }, { n: "sau lọc", v: out, c: "s1" }], { min: 22, max: 32, xl: "lần đọc", label: "lọc nhiễu" }) +
      `<div class="stats sm" style="grid-template-columns:repeat(2,1fr)"><div class="${mae > .5 ? "warn" : ""}"><b>${vn(mae, 2)} °C</b><small>sai số trung bình</small></div><div class="${worst > 2 ? "warn" : ""}"><b>${vn(worst, 1)} °C</b><small>sai số lớn nhất</small></div></div>
      <p class="hint">${{ none: "Số 85 °C đi thẳng ra ngoài: cảnh báo “phòng nóng” giả, biểu đồ hỏng.", mean: "Trung bình bị số 85 kéo lệch vài độ trong cả cửa sổ.", median: "Trung vị bỏ qua được số hỏng đơn lẻ; cửa sổ lớn thì mượt hơn nhưng trễ hơn ở chỗ nhiệt độ tăng bậc (lần đọc 56).", ema: "EMA mượt và rẻ, nhưng mỗi số 85 °C vẫn kéo nó lên một lúc. α nhỏ: mượt hơn, chậm hơn.", valid: "Cách của dự án: loại số ngoài dải vật lý trước, rồi trung vị. Tốt nhất ở cả hai cột." }[f]}</p>`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-f]"); if (b) { f = b.dataset.f; draw(); } });
  el.addEventListener("input", e => { if (e.target.matches("[data-n]")) n = +e.target.value; if (e.target.matches("[data-a]")) a = +e.target.value; draw(); });
  draw();
};

/* Bài 10: hysteresis */
WG.hyst = el => {
  const r = rng(21), T = []; for (let i = 0; i < 160; i++) T.push(29.6 + 0.9 * Math.sin(i / 18) + 0.6 * Math.sin(i / 5.3) + gauss(r) * 0.18);
  let on = 30, gap = 0;
  el.innerHTML = `<div class="wt">🌀 Nhiệt độ dao động quanh 30 °C trong 160 lần đo</div><div class="slider-row"><label>Ngưỡng bật</label><input type="range" min="29" max="31" step="0.1" value="30" data-on aria-label="ngưỡng bật"><b data-onv></b></div>
  <div class="slider-row"><label>Khoảng trễ</label><input type="range" min="0" max="2" step="0.1" value="0" data-g aria-label="khoảng trễ"><b data-gv></b></div><div data-ho></div>`;
  const draw = () => {
    $("[data-onv]", el).textContent = vn(on) + " °C"; $("[data-gv]", el).textContent = gap ? `${vn(gap)} °C → tắt khi ≤ ${vn(on - gap)} °C` : "0 (một ngưỡng)";
    let st = false, sw = 0; const fan = T.map(t => { const ns = gap ? (st ? t > on - gap : t >= on) : t >= on; if (ns !== st) sw++; st = ns; return ns ? 28 : 27.4; });
    $("[data-ho]", el).innerHTML = lineChart([{ n: "nhiệt độ", v: T, c: "s1" }, { n: "quạt (cao = bật)", v: fan, c: "s2" }, { n: "ngưỡng tắt", v: T.map(() => on - gap), c: "curve" }], { min: 27, max: 31.5, xl: "lần đo", label: "hysteresis" }) +
      `<div class="verdict ${sw > 12 ? "bad" : "good"}">Quạt đổi trạng thái <b>${sw}</b> lần. ${sw > 12 ? "Relay “nhấp nhả” liên tục: ồn, mòn tiếp điểm, động cơ khởi động liên tục." : "Mỗi đợt nóng bật một lần, mát hẳn mới tắt."}</div>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-on]")) on = +e.target.value; if (e.target.matches("[data-g]")) gap = +e.target.value; draw(); });
  draw();
};

/* Bài 11: hỏi vòng (HTTP) và đẩy (MQTT) */
WG.poll = el => {
  let iv = 10;
  el.innerHTML = `<div class="wt">📮 Muốn thiết bị nhận lệnh nhanh: HTTP hỏi vòng hay MQTT giữ kết nối?</div><div class="slider-row"><label>HTTP: hỏi server mỗi</label><input type="range" min="1" max="300" value="10" data-iv aria-label="chu kỳ hỏi"><b data-ivv></b></div><div data-po></div>`;
  const draw = () => {
    $("[data-ivv]", el).textContent = iv + " giây";
    const req = 86400 / iv, kb = req * 0.7, wait = iv / 2, keep = 86400 / 30;
    $("[data-po]", el).innerHTML = `<div class="xkwrap"><table class="tbl sm"><tr><th></th><th>HTTP hỏi vòng mỗi ${iv} s</th><th>MQTT (keepalive 30 s)</th></tr>
    <tr><td>Yêu cầu / gói tin mỗi ngày (khi không có lệnh nào)</td><td><b>${vnum(req)}</b> lần hỏi</td><td>${vnum(keep)} gói PING rất nhỏ</td></tr>
    <tr><td>Dữ liệu mỗi ngày (ước lượng)</td><td>~${vnum(kb)} KB (mỗi lần hỏi ~0,7 KB tính cả HTTP header, chưa kể TLS)</td><td>~${vnum(keep * 4 / 1024)} KB</td></tr>
    <tr><td>Lệnh tới thiết bị sau</td><td>trung bình ${vn(wait, wait < 10 ? 1 : 0)} s, tệ nhất ${iv} s</td><td>gần như ngay lập tức</td></tr>
    <tr><td>Server phải chịu (1000 thiết bị)</td><td>${vnum(1000 / iv)} yêu cầu / giây</td><td>1000 kết nối giữ mở, gần như im lặng</td></tr></table></div>
    <p class="hint">Hỏi thưa thì lệnh đến chậm; hỏi dày thì tốn điện, tốn băng thông, server phải trả lời hàng loạt câu “chưa có gì”. Giữ một kết nối và để bên kia đẩy tin xuống giải quyết cả hai. Con số là ước lượng minh hoạ.</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-iv]")) { iv = +e.target.value; draw(); } });
  draw();
};

/* MQTT: so khớp bộ lọc topic */
function topicMatch(filter, topic) {
  const f = filter.split("/"), t = topic.split("/");
  for (let i = 0; i < f.length; i++) { if (f[i] === "#") return i === f.length - 1; if (i >= t.length) return false; if (f[i] !== "+" && f[i] !== t[i]) return false; }
  return f.length === t.length;
}
const filterOk = f => !!f && f.split("/").every((p, i, a) => p === "#" ? i === a.length - 1 : p === "+" || !/[+#]/.test(p));

/* Bài 12: broker mini */
WG.mqttsim = el => {
  const subs = [["Server", "gth-iot/+/telemetry"], ["Dashboard", "gth-iot/tram-01/#"], ["Bạn (gỡ lỗi)", "gth-iot/#"]];
  let log = [], retained = {};
  el.innerHTML = `<div class="wt">📨 Broker mini: publish một tin và xem ai nhận</div>
  <div class="mq"><div class="box"><b>Publish</b><input class="gsearch" data-tp value="gth-iot/tram-01/telemetry" aria-label="topic" style="width:100%;margin:4px 0;padding:7px 10px;border-radius:10px;border:1.5px solid var(--line);font:inherit;background:var(--paper);color:var(--ink)"><input data-pl value='{"t":29.4,"h":61}' aria-label="nội dung" style="width:100%;margin:4px 0;padding:7px 10px;border-radius:10px;border:1.5px solid var(--line);font:inherit;background:var(--paper);color:var(--ink)">
  <div class="chips"><button data-pub>📤 Publish</button><button data-q="gth-iot/tram-02/telemetry">tram-02/telemetry</button><button data-q="gth-iot/tram-01/cmd">tram-01/cmd</button><button data-q="lop-khac/tram-01/telemetry">lop-khac/…</button></div></div>
  <div class="box"><b>Subscribe (bộ lọc)</b><div data-sl></div><div class="chips"><button data-add>+ Thêm người nhận</button></div></div></div><div class="mlog" data-lg aria-live="polite"></div>`;
  const draw = () => {
    $("[data-sl]", el).innerHTML = subs.map((s, i) => `<div style="display:flex;gap:6px;align-items:center;margin:4px 0"><span style="min-width:92px;font-weight:700;font-size:14px">${esc(s[0])}</span><input data-sf="${i}" value="${esc(s[1])}" aria-label="bộ lọc ${esc(s[0])}" style="flex:1;min-width:0;padding:6px 9px;border-radius:9px;border:1.5px solid ${filterOk(s[1]) ? "var(--line)" : "var(--bad)"};font:13px ui-monospace,monospace;background:var(--paper);color:var(--ink)"></div>`).join("");
    $("[data-lg]", el).innerHTML = log.length ? log.slice(-12).map(l => l).join("\n") : "Chưa có tin nào. Bấm Publish.";
  };
  const pub = () => {
    const t = $("[data-tp]", el).value.trim(), p = $("[data-pl]", el).value;
    if (!t || /[+#]/.test(t) || t.startsWith("/")) { log.push(`<span class="x">✗ "${esc(t)}": topic publish không được chứa + hoặc #, không nên bắt đầu bằng /</span>`); return draw(); }
    const who = subs.filter(s => filterOk(s[1]) && topicMatch(s[1], t)).map(s => s[0]);
    log.push(`→ ${esc(t)}  ${esc(p)}\n   <span class="${who.length ? "m" : "d"}">${who.length ? "broker chuyển cho: " + who.map(esc).join(", ") : "không ai subscribe bộ lọc khớp: tin bị bỏ (QoS 0, không retained)"}</span>`);
    draw();
  };
  el.addEventListener("click", e => { if (e.target.closest("[data-pub]")) pub(); const q = e.target.closest("[data-q]"); if (q) { $("[data-tp]", el).value = q.dataset.q; pub(); } if (e.target.closest("[data-add]")) { subs.push(["Người " + (subs.length + 1), "gth-iot/+/+"]); draw(); } });
  el.addEventListener("change", e => { const f = e.target.closest("[data-sf]"); if (f) { subs[+f.dataset.sf][1] = f.value.trim(); draw(); } });
  draw();
};

/* Bài 13: QoS trên đường truyền chập chờn */
WG.qos = el => {
  let q = 0, loss = 20, res = null;
  el.innerHTML = `<div class="wt">📦 Gửi 100 lệnh qua đường truyền mất gói</div><div class="chips">${[0, 1, 2].map(k => `<button data-qq="${k}">QoS ${k}</button>`).join("")}</div>
  <div class="slider-row"><label>Tỉ lệ mất gói</label><input type="range" min="0" max="50" value="20" data-ls aria-label="mất gói"><b data-lsv></b></div><div class="chips"><button data-run>▶ Gửi 100 tin</button></div><div data-qo></div>`;
  const sim = () => {
    const r = rng(1000 + q * 7 + loss), L = loss / 100, ok = () => r() >= L; let got = 0, dup = 0, lost = 0, pk = 0;
    for (let i = 0; i < 100; i++) {
      if (q === 0) { pk++; if (ok()) got++; else lost++; continue; }
      let delivered = 0, done = false, tries = 0;
      while (!done && tries < 20) { tries++; pk++; if (ok()) { delivered++; if (q === 1) { pk++; if (ok()) done = true; } else { pk++; if (ok()) { pk++; while (!ok()) pk++; pk++; done = true; } } } }
      if (q === 2) delivered = delivered ? 1 : 0;
      if (delivered) { got++; dup += delivered - 1; } else lost++;
    }
    res = { got, dup, lost, pk };
  };
  const draw = () => {
    $$("[data-qq]", el).forEach(b => b.classList.toggle("on", +b.dataset.qq === q)); $("[data-lsv]", el).textContent = loss + " %";
    $("[data-qo]", el).innerHTML = res ? `<div class="stats sm" style="grid-template-columns:repeat(4,1fr)"><div><b>${res.got}</b><small>tin tới nơi</small></div><div class="${res.lost ? "warn" : ""}"><b>${res.lost}</b><small>tin mất</small></div><div class="${res.dup ? "warn" : ""}"><b>${res.dup}</b><small>bản trùng</small></div><div><b>${res.pk}</b><small>gói tin đã gửi</small></div></div>
    <p class="hint">${q === 0 ? "QoS 0: gửi một lần, mất là mất. Rẻ nhất: hợp với số đo gửi định kỳ." : q === 1 ? "QoS 1: gửi lại tới khi thấy xác nhận PUBACK. Không mất, nhưng mất PUBACK thì bên nhận có bản trùng: bên nhận phải tự bỏ trùng hoặc lệnh phải làm hai lần cũng không sao." : "QoS 2: bắt tay 4 bước, đúng một lần, tốn gói tin nhất."} Mô phỏng đơn giản hoá: thực tế TCP đã tự gửi lại khi kết nối còn sống; QoS phát huy khi kết nối đứt và nối lại.</p>` : `<p class="hint">Chọn QoS, chỉnh tỉ lệ mất gói, bấm Gửi.</p>`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-qq]"); if (b) { q = +b.dataset.qq; sim(); } if (e.target.closest("[data-run]")) sim(); draw(); });
  el.addEventListener("input", e => { if (e.target.matches("[data-ls]")) { loss = +e.target.value; if (res) sim(); draw(); } });
  draw();
};

/* Bài 14: máy trạng thái kết nối + bộ đệm */
WG.statem = el => {
  let st = "online", wifi = true, broker = true, buf = 0, dropped = 0, backoff = 1, wait = 0, t = 0, sent = 0, lateSent = 0, logs = [], timer = null;
  el.innerHTML = `<div class="wt">🔁 Firmware khi mạng chập chờn (1 bước = 10 giây = 1 bản tin)</div><div class="sm-states" data-ss></div>
  <div class="chips"><button data-tg="wifi"></button><button data-tg="broker"></button><button data-step>⏭ 1 bước</button><button data-auto>▶ Tự chạy</button></div>
  <div data-sv></div><div class="mlog" data-sm></div>`;
  const L = m => { logs.push(`<span class="t">${String(t * 10).padStart(4)} s</span> ${m}`); };
  const step = () => {
    t++;
    if (st === "online" && (!wifi || !broker)) { st = "offline"; wait = backoff; L(`<span class="x">rớt kết nối (${!wifi ? "mất Wi-Fi" : "broker không trả lời"}) → offline, thử lại sau ${backoff * 10} s</span>`); }
    if (st !== "online") {
      buf++; if (buf > 60) { buf = 60; dropped++; }
      if (--wait <= 0) {
        if (!wifi) { st = "wifi"; L("thử nối Wi-Fi… thất bại"); st = "offline"; backoff = Math.min(backoff * 2, 6); wait = backoff; L(`chờ ${backoff * 10} s (tăng gấp đôi, tối đa 60 s)`); }
        else if (!broker) { st = "mqtt"; L("Wi-Fi ok, nối MQTT… thất bại"); st = "offline"; backoff = Math.min(backoff * 2, 6); wait = backoff; L(`chờ ${backoff * 10} s`); }
        else { st = "online"; backoff = 1; L(`<span class="m">online lại · gửi bù ${buf} tin trong bộ đệm</span>`); lateSent += buf; buf = 0; }
      }
    } else { sent++; }
    draw();
  };
  const draw = () => {
    $("[data-ss]", el).innerHTML = ["offline", "wifi", "mqtt", "online"].map(s => `<span class="${s === st ? "on" : ""}">${s}</span>`).join("→");
    $("[data-tg=wifi]", el).textContent = wifi ? "📶 Wi-Fi: có (bấm để cắt)" : "📵 Wi-Fi: MẤT (bấm để có lại)";
    $("[data-tg=broker]", el).textContent = broker ? "🖥️ Broker: chạy" : "💥 Broker: SẬP";
    $("[data-auto]", el).textContent = timer ? "⏸ Dừng" : "▶ Tự chạy";
    $("[data-sv]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(5,1fr)"><div><b>${sent}</b><small>gửi đúng giờ</small></div><div><b>${buf}</b><small>đang đệm (tối đa 60)</small></div><div><b>${lateSent}</b><small>gửi bù (late)</small></div><div class="${dropped ? "warn" : ""}"><b>${dropped}</b><small>bỏ vì đầy</small></div><div><b>✅</b><small>quạt vẫn điều khiển tại chỗ</small></div></div>`;
    const m = $("[data-sm]", el); m.innerHTML = logs.slice(-10).join("\n") || "Cắt Wi-Fi rồi bấm vài bước."; m.scrollTop = 1e6;
  };
  el.addEventListener("click", e => {
    const g = e.target.closest("[data-tg]"); if (g) { if (g.dataset.tg === "wifi") wifi = !wifi; else broker = !broker; L(g.dataset.tg === "wifi" ? (wifi ? "Wi-Fi có lại" : "Wi-Fi mất") : (broker ? "broker chạy lại" : "broker sập")); draw(); }
    if (e.target.closest("[data-step]")) step();
    if (e.target.closest("[data-auto]")) { if (timer) { clearInterval(timer); timer = null; } else timer = setInterval(() => { if (!document.body.contains(el)) { clearInterval(timer); return; } step(); }, 600); draw(); }
  });
  draw();
};

/* Bài 15: lượng dữ liệu */
WG.storage = el => {
  let n = 10, iv = 10, days = 365, agg = 0;
  el.innerHTML = `<div class="wt">🗄️ Bao nhiêu dữ liệu?</div><div class="slider-row"><label>Số trạm</label><input type="range" min="1" max="1000" value="10" data-sn aria-label="số trạm"><b data-snv></b></div>
  <div class="slider-row"><label>Gửi mỗi</label><input type="range" min="1" max="600" value="10" data-si aria-label="chu kỳ"><b data-siv></b></div>
  <div class="chips"><button data-ag="0">Giữ dữ liệu thô 1 năm</button><button data-ag="1">Thô 30 ngày + trung bình 5 phút cả năm</button></div><div data-so></div>`;
  const draw = () => {
    $("[data-snv]", el).textContent = n; $("[data-siv]", el).textContent = iv + " giây"; $$("[data-ag]", el).forEach(b => b.classList.toggle("on", +b.dataset.ag === agg));
    const perDay = n * 86400 / iv, B = 90, rows = agg ? perDay * 30 + n * 288 * 365 : perDay * days, size = rows * B, mps = n / iv;
    const fmt = b => b > 1e9 ? vn(b / 1e9, 1) + " GB" : b > 1e6 ? vn(b / 1e6, 0) + " MB" : vn(b / 1e3, 0) + " KB";
    $("[data-so]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(4,1fr)"><div><b>${vn(mps, mps < 10 ? 1 : 0)}</b><small>tin / giây vào server</small></div><div><b>${vnum(perDay)}</b><small>dòng / ngày</small></div><div><b>${vnum(rows)}</b><small>dòng phải giữ</small></div><div class="${size > 5e9 ? "warn" : ""}"><b>${fmt(size)}</b><small>dung lượng (~${B} byte / dòng gồm chỉ mục)</small></div></div>
    <p class="hint">${size < 2e9 ? "SQLite một file xử lý thoải mái cỡ này nếu có chỉ mục (thiết bị, thời gian)." : "Lớn rồi: nên gộp dữ liệu cũ, xoá dữ liệu thô sau một thời gian, hoặc dùng CSDL chuỗi thời gian."} Ước lượng thô; dung lượng thật tuỳ số cột và cách lưu.</p>`;
  };
  el.addEventListener("input", e => { if (e.target.matches("[data-sn]")) n = +e.target.value; if (e.target.matches("[data-si]")) iv = +e.target.value; draw(); });
  el.addEventListener("click", e => { const b = e.target.closest("[data-ag]"); if (b) { agg = +b.dataset.ag; draw(); } });
  draw();
};

/* Bài 16: lệnh và xác nhận */
WG.cmdack = el => {
  let dev = "online", steps = [];
  el.innerHTML = `<div class="wt">🎛️ Bấm “Bật quạt”: chuyện gì xảy ra trên đường đi</div><div class="chips"><button data-ds="online">Thiết bị online</button><button data-ds="slow">Mạng chậm (ack sau 3 s)</button><button data-ds="offline">Thiết bị mất mạng</button><button data-ds="sleep">Thiết bị đang ngủ sâu</button></div><div class="chips"><button data-go>🌀 Bật quạt</button></div><div class="mlog" data-co></div>`;
  const draw = () => { $$("[data-ds]", el).forEach(b => b.classList.toggle("on", b.dataset.ds === dev)); $("[data-co]", el).innerHTML = steps.join("\n") || "Chọn tình huống rồi bấm Bật quạt."; };
  const go = () => {
    const id = Math.random().toString(16).slice(2, 10);
    steps = [`0,00 s  trình duyệt → POST /api/cmd {"device":"tram-01","fan":"on"}`, `0,01 s  server → publish gth-iot/…/tram-01/cmd {"id":"${id}","fan":"on"} (QoS 1), bắt đầu chờ ack 5 s`];
    if (dev === "online") steps.push(`0,02 s  broker → thiết bị (đang subscribe …/cmd)`, `0,05 s  thiết bị: fan.set_mode("on"), relay đóng`, `0,06 s  thiết bị → publish …/ack {"id":"${id}","ok":true,"fan":1,"mode":"on"}`, `<span class="m">0,07 s  server khớp id → trả 200 cho trình duyệt; dashboard hiện “ép bật”</span>`);
    else if (dev === "slow") steps.push(`0,02 s  broker → thiết bị (mạng chậm)`, `3,00 s  thiết bị làm lệnh, gửi ack`, `<span class="m">3,01 s  vẫn trong 5 s chờ → 200 OK. Người dùng thấy chậm nhưng đúng.</span>`);
    else steps.push(`0,02 s  broker: không có thiết bị nào đang nhận topic này (QoS 1 phiên mới: tin không được giữ)`, `<span class="x">5,00 s  hết giờ chờ → 504 “thiết bị không xác nhận”. Server KHÔNG giả vờ thành công.</span>`, dev === "sleep" ? `<span class="d">Thiết bị ngủ sâu nên dùng cấu hình retained (PUT /api/config): thức dậy là nhận.</span>` : `<span class="d">Khi thiết bị online lại, nó không nhận lệnh cũ này: người dùng biết để bấm lại.</span>`);
    draw();
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-ds]"); if (b) { dev = b.dataset.ds; steps = []; draw(); } if (e.target.closest("[data-go]")) go(); });
  draw();
};

/* Bài 17: cảnh báo */
WG.alerts = el => {
  const r = rng(17), C = []; for (let i = 0; i < 240; i++) C.push(900 + 260 * Math.sin(i / 40) + 120 * Math.sin(i / 7) + gauss(r) * 40 + (i > 150 && i < 175 ? 250 : 0));
  let mode = "one", quiet = 30;
  el.innerHTML = `<div class="wt">🚨 CO₂ trong 4 giờ (1 điểm / phút): cảnh báo ≥ 1200 ppm</div><div class="chips"><button data-am="one">Một ngưỡng</button><button data-am="hyst">Hai ngưỡng (mở 1200, đóng 1000)</button><button data-am="quiet">Hai ngưỡng + im lặng</button></div>
  <div class="slider-row" data-qr><label>Im lặng</label><input type="range" min="5" max="120" step="5" value="30" data-qt aria-label="im lặng"><b data-qtv></b></div><div data-ao></div>`;
  const draw = () => {
    $$("[data-am]", el).forEach(b => b.classList.toggle("on", b.dataset.am === mode)); $("[data-qr]", el).style.display = mode === "quiet" ? "" : "none"; $("[data-qtv]", el).textContent = quiet + " phút";
    let open = false, opens = 0, msgs = 0, lastMsg = -1e9; const marks = [];
    C.forEach((v, i) => { const on = v >= 1200, off = mode === "one" ? v < 1200 : v <= 1000;
      if (!open && on) { open = true; opens++; if (mode !== "quiet" || i - lastMsg > quiet) { msgs++; lastMsg = i; marks.push({ i, t: "📩", c: "" }); } }
      else if (open && off) open = false; });
    $("[data-ao]", el).innerHTML = lineChart([{ n: "CO₂ (ppm)", v: C, c: "s1" }, { n: "ngưỡng mở", v: C.map(() => 1200), c: "s2" }].concat(mode === "one" ? [] : [{ n: "ngưỡng đóng", v: C.map(() => 1000), c: "curve" }]), { min: 500, max: 1600, xl: "phút", marks, label: "cảnh báo CO2" }) +
      `<div class="stats sm" style="grid-template-columns:repeat(2,1fr)"><div class="${opens > 6 ? "warn" : ""}"><b>${opens}</b><small>lần cảnh báo mở</small></div><div class="${msgs > 6 ? "warn" : ""}"><b>${msgs}</b><small>tin nhắn gửi đi (📩)</small></div></div>
      <p class="hint">${mode === "one" ? "Dao động quanh 1200 làm cảnh báo mở / đóng liên tục, mỗi lần một tin nhắn." : mode === "hyst" ? "Phải xuống dưới 1000 mới đóng: số lần mở giảm hẳn." : "Mở lại trong thời gian im lặng thì vẫn ghi nhận trên dashboard nhưng không nhắn lại."}</p>`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-am]"); if (b) { mode = b.dataset.am; draw(); } });
  el.addEventListener("input", e => { if (e.target.matches("[data-qt]")) { quiet = +e.target.value; draw(); } });
  draw();
};

/* Bài 18: pin */
WG.battery = el => {
  let cap = 2000, every = 10, awake = 5, iA = 120, iS = 0.01, board = "chip";
  el.innerHTML = `<div class="wt">🔋 Thức dậy, đo, gửi, ngủ tiếp: pin chạy được bao lâu?</div>
  <div class="slider-row"><label>Pin</label><input type="range" min="300" max="6000" step="100" value="2000" data-bc aria-label="dung lượng"><b data-bcv></b></div>
  <div class="slider-row"><label>Thức dậy mỗi</label><input type="range" min="1" max="120" value="10" data-be aria-label="chu kỳ"><b data-bev></b></div>
  <div class="slider-row"><label>Mỗi lần thức</label><input type="range" min="0.5" max="15" step="0.5" value="5" data-ba aria-label="thời gian thức"><b data-bav></b></div>
  <div class="chips"><button data-bb="chip">Ngủ sâu ~10 µA (chip / bo thiết kế cho pin)</button><button data-bb="dev">Ngủ sâu trên bo DevKit (~5 mA)</button><button data-bb="none">Không ngủ, Wi-Fi luôn bật (~80 mA)</button></div><div data-bo></div>`;
  const draw = () => {
    $$("[data-bb]", el).forEach(b => b.classList.toggle("on", b.dataset.bb === board));
    $("[data-bcv]", el).textContent = vnum(cap) + " mAh"; $("[data-bev]", el).textContent = every + " phút"; $("[data-bav]", el).textContent = vn(awake) + " giây (lúc thức ~" + iA + " mA)";
    iS = board === "chip" ? 0.01 : 5;
    const per = every * 60, avg = board === "none" ? 80 : (iA * awake + iS * (per - awake)) / per, hours = cap * 0.75 / avg, shareAwake = board === "none" ? 1 : iA * awake / (iA * awake + iS * (per - awake));
    const life = hours > 24 * 365 ? vn(hours / 24 / 365, 1) + " năm" : hours > 48 ? vn(hours / 24, 0) + " ngày" : vn(hours, 0) + " giờ";
    $("[data-bo]", el).innerHTML = `<div class="stats sm" style="grid-template-columns:repeat(3,1fr)"><div><b>${vn(avg, avg < 1 ? 3 : 1)} mA</b><small>dòng trung bình</small></div><div><b>${life}</b><small>thời lượng (đã trừ 25 % hao hụt)</small></div><div><b>${pct(shareAwake, 0)}</b><small>năng lượng tiêu cho lúc thức</small></div></div>
    <p class="hint">${board === "none" ? "Luôn bật Wi-Fi thì pin điện thoại cỡ này chỉ được khoảng một ngày." : board === "dev" ? "Dòng ngủ của bo phát triển chiếm phần lớn: chip ngủ ngon nhưng ổn áp, chip USB vẫn “ăn” điện." : shareAwake > .8 ? "Gần hết năng lượng dành cho lúc thức: rút ngắn thời gian nối Wi-Fi, gửi gộp nhiều lần đo." : "Khi đã thức rất ít, dòng ngủ bắt đầu đáng kể."} Con số minh hoạ; đo thật bằng đồng hồ đo dòng.</p>`;
  };
  el.addEventListener("input", e => { const t = e.target; if (t.matches("[data-bc]")) cap = +t.value; if (t.matches("[data-be]")) every = +t.value; if (t.matches("[data-ba]")) awake = +t.value; draw(); });
  el.addEventListener("click", e => { const b = e.target.closest("[data-bb]"); if (b) { board = b.dataset.bb; draw(); } });
  draw();
};

/* Bài 19: bảo mật */
WG.secu = el => {
  const F = [["own", "Broker riêng, tắt khách ẩn danh"], ["acct", "Mỗi thiết bị một tài khoản"], ["acl", "Phân quyền topic (ACL)"], ["tls", "MQTT qua TLS, kiểm tra chứng chỉ"], ["git", "Mật khẩu ra khỏi code / Git"], ["vpn", "Dashboard sau VPN / đăng nhập"], ["sign", "Cập nhật firmware có ký số"]];
  const A = [["Người lạ đọc dữ liệu và bật tắt quạt qua broker công khai", ["own"]], ["Nghe lén Wi-Fi quán cà phê thấy mật khẩu MQTT", ["tls"]], ["Lấy trộm một trạm, đọc flash, dùng mật khẩu đó điều khiển mọi trạm", ["acct", "acl"]], ["Thấy mật khẩu Wi-Fi / MQTT trong repo GitHub công khai", ["git"]], ["Tìm thấy dashboard trên Internet, bấm nút điều khiển", ["vpn"]], ["Giả máy chủ cập nhật, nạp firmware độc vào cả đàn thiết bị", ["sign", "tls"]]];
  const on = {};
  el.innerHTML = `<div class="wt">🛡️ Bật biện pháp, xem tấn công nào còn làm được</div><div class="chips">${F.map(f => `<button data-sf="${f[0]}">${f[1]}</button>`).join("")}</div><div data-sc></div>`;
  const draw = () => {
    $$("[data-sf]", el).forEach(b => b.classList.toggle("on", !!on[b.dataset.sf]));
    const left = A.filter(a => !a[1].every(k => on[k]));
    $("[data-sc]", el).innerHTML = `<ul class="ckl">${A.map(a => { const blk = a[1].every(k => on[k]); return `<li class="${blk ? "done" : ""}">${blk ? "✅" : "⚠️"} ${a[0]} <small>${blk ? "đã chặn" : "cần: " + a[1].map(k => F.find(f => f[0] === k)[1]).join(" + ")}</small></li>`; }).join("")}</ul>
    <div class="verdict ${left.length ? "bad" : "good"}">${left.length ? `Còn ${left.length}/${A.length} cách tấn công. Dự án học hiện ở trạng thái “chưa bật gì”: đủ để học, không đủ để dùng thật.` : "Đã chặn các cách tấn công phổ biến trong danh sách. Bảo mật là quá trình: vẫn phải cập nhật, theo dõi, thu hồi tài khoản khi cần."}</div>`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-sf]"); if (b) { on[b.dataset.sf] = !on[b.dataset.sf]; draw(); } });
  draw();
};

/* Bài 20: chọn công nghệ kết nối */
WG.proto = el => {
  const T = [["Wi-Fi", "trong nhà, ~vài chục m", "cao", "cao", "không", "router sẵn có", "trạm môi trường, camera"], ["BLE", "~10–30 m", "trung bình thấp", "rất thấp", "không", "cần điện thoại / gateway", "vòng tay, cảm biến đeo, cài đặt ban đầu"], ["Zigbee / Thread", "~10–100 m, mạng lưới", "thấp", "rất thấp", "không", "cần hub / border router", "nhà thông minh: công tắc, cảm biến cửa"], ["LoRa / LoRaWAN", "vài km (thoáng có thể hơn)", "rất thấp (vài chục byte / lần)", "cực thấp", "không (băng tần miễn phép, có giới hạn thời gian phát)", "cần gateway LoRa", "nông nghiệp, đo nước, bãi đỗ xe"], ["NB-IoT / LTE-M", "phủ sóng nhà mạng", "thấp đến trung bình", "thấp", "SIM / thuê bao", "hạ tầng nhà mạng", "đồng hồ điện nước, định vị tài sản"], ["4G / LTE", "phủ sóng nhà mạng", "cao", "cao", "SIM / thuê bao", "hạ tầng nhà mạng", "xe, camera di động"]];
  const Q = { far: ["Xa hơn 1 km", r => /km|nhà mạng/.test(r[1])], batt: ["Chạy pin nhiều tháng", r => /thấp/.test(r[3])], data: ["Nhiều dữ liệu (ảnh, âm thanh)", r => r[2] === "cao"], free: ["Không trả thuê bao", r => r[4].startsWith("không")] };
  const want = {};
  el.innerHTML = `<div class="wt">🗺️ Bạn cần gì? (bấm để lọc)</div><div class="chips">${Object.entries(Q).map(([k, v]) => `<button data-pq="${k}">${v[0]}</button>`).join("")}</div><div data-pt></div>`;
  const draw = () => {
    $$("[data-pq]", el).forEach(b => b.classList.toggle("on", !!want[b.dataset.pq]));
    const ok = T.filter(r => Object.keys(want).filter(k => want[k]).every(k => Q[k][1](r)));
    $("[data-pt]", el).innerHTML = ok.length ? `<div class="xkwrap"><table class="tbl sm"><tr><th>Công nghệ</th><th>Tầm</th><th>Tốc độ</th><th>Điện năng</th><th>Thuê bao</th><th>Hạ tầng</th><th>Ví dụ</th></tr>${ok.map(r => `<tr>${r.map((c, i) => `<td>${i ? c : "<b>" + c + "</b>"}</td>`).join("")}</tr>`).join("")}</table></div>`
      : `<div class="verdict bad">Không công nghệ nào đáp ứng hết: luôn phải đánh đổi giữa tầm xa, điện năng và lượng dữ liệu.</div>`;
  };
  el.addEventListener("click", e => { const b = e.target.closest("[data-pq]"); if (b) { want[b.dataset.pq] = !want[b.dataset.pq]; draw(); } });
  draw();
};
