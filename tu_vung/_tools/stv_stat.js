/* ================= 📊 THỐNG KÊ + 🔥 STREAK + 🏅 HUY HIỆU (04/12/2026) =================
   stv:log = { ngày ôn (dayOf, đổi ngày lúc 4 giờ sáng): { mã máy: { r: số lần chấm, nw: thẻ mới, q: [Quên, Khó, Nhớ, Dễ] của thẻ cũ, ms: thời gian (≤ 60 s / thẻ), cl: 1 nếu đã ôn hết thẻ đến hạn } } }
     — tách theo máy để đồng bộ mây gộp được (merge của cloud.js hợp các khoá con); mã máy ở localStorage "gth:dev" (không đồng bộ).
   Ngày tính vào streak: đã chấm ≥ 1 thẻ VÀ (ôn hết thẻ đến hạn HOẶC chấm ≥ 20 thẻ).
   🧊 Mỗi tuần (thứ Hai – Chủ nhật) được nghỉ 1 ngày mà không mất chuỗi — tự dùng khi lỡ một ngày (chỉ khi đang có chuỗi).
   stv:badge = { mã huy hiệu: ngày đạt }. Trang tổng (hub_shell.html) tính lại streak y hệt từ stv:log (hàm stkCalc).
   File này được nối giữa stv_fix.js và stv_add.js (xem _src/build.py). */
let LOG = get("log", {});
const STK_MIN = 20;
const devId = () => { try { let d = localStorage.getItem("gth:dev"); if (!d) { d = Math.random().toString(36).slice(2, 8); localStorage.setItem("gth:dev", d); } return d; } catch (e) { return "x"; } };
const wkOf = d => Math.floor((d + 3) / 7);   // tuần bắt đầu thứ Hai (ngày 0 = thứ Năm 1/1/1970)
function dayAgg(d) {
  const e = LOG[d]; if (!e) return null;
  const o = { r: 0, nw: 0, q: [0, 0, 0, 0], ms: 0, cl: 0 };
  Object.values(e).forEach(x => { if (!x) return; o.r += x.r || 0; o.nw += x.nw || 0; o.ms += x.ms || 0; if (x.cl) o.cl = 1; (x.q || []).forEach((v, i) => { o.q[i] += v || 0; }); });
  return o;
}
const dayOk = a => !!a && a.r >= 1 && (a.cl || a.r >= STK_MIN);
function stkCalc() {   // { cur, best, today: đã tính hôm nay?, fz: {ngày: 1} ngày nghỉ đã dùng, first, fzWeek: đã dùng nghỉ tuần này? }
  const t = today(), ks = Object.keys(LOG).map(Number).filter(d => d <= t), first = ks.length ? Math.min(...ks) : t;
  let run = 0, best = 0; const fz = {}, used = {};
  for (let d = first; d < t; d++) {
    if (dayOk(dayAgg(d))) { run++; best = Math.max(best, run); }
    else if (run > 0 && !used[wkOf(d)]) { used[wkOf(d)] = 1; fz[d] = 1; }
    else run = 0;
  }
  const td = dayOk(dayAgg(t)), cur = run + (td ? 1 : 0);
  return { cur, best: Math.max(best, cur), today: td, fz, first, fzWeek: !!used[wkOf(t)] };
}
function logRate(q, isNew, ms) {
  LOG = get("log", {});   // 12/12/2026: đọc lại từ localStorage (đồng bộ mây có thể vừa gộp số của máy khác) — không ghi đè bằng bản cũ trong bộ nhớ
  const t = today(), id = devId(), before = dayOk(dayAgg(t));
  const e = LOG[t] = LOG[t] || {}, x = e[id] = e[id] || { r: 0, nw: 0, q: [0, 0, 0, 0], ms: 0 };
  x.r++; if (isNew) x.nw++; else x.q[q - 1]++; x.ms += Math.max(0, Math.min(60000, ms || 0));
  if (!WORDS.some(isDue)) x.cl = 1;
  put("log", LOG);
  if (!before && dayOk(dayAgg(t))) { const s = stkCalc(); setTimeout(() => toast(`🔥 Hôm nay đã tính vào chuỗi — ${s.cur} ngày liên tiếp!`), 300); }
  checkBadges(true);
}
function unlogRate(q, isNew, ms) {   // ↶ hoàn tác lần chấm vừa rồi (giao diện ôn)
  LOG = get("log", {});
  const e = LOG[today()], x = e && e[devId()]; if (!x || !x.r) return;
  x.r--; if (isNew) x.nw = Math.max(0, x.nw - 1); else x.q[q - 1] = Math.max(0, x.q[q - 1] - 1); x.ms = Math.max(0, x.ms - Math.max(0, Math.min(60000, ms || 0)));
  if (WORDS.some(isDue)) delete x.cl;
  put("log", LOG);
}
function todayNeed() {   // còn thiếu gì để hôm nay tính vào streak
  const a = dayAgg(today()) || { r: 0 }, due = WORDS.filter(isDue).length;
  if (dayOk(a)) return "";
  return due ? `ôn hết <b>${due}</b> thẻ đến hạn${a.r < STK_MIN ? ` hoặc chấm thêm <b>${STK_MIN - a.r}</b> thẻ` : ""}` : a.r ? "" : "ôn hoặc học ít nhất 1 thẻ";
}
function streakLine() {   // dòng streak ở thẻ “Xong lượt ôn”
  const s = stkCalc(), n = todayNeed();
  return s.today ? `<p style="font-weight:700;margin:4px 0 10px">🔥 Chuỗi ${s.cur} ngày liên tiếp${s.cur >= s.best && s.cur > 1 ? " · kỷ lục mới!" : ""}</p>` : n ? `<p class="muted" style="margin:4px 0 10px">🔥 Giữ chuỗi ${s.cur} ngày: ${n}</p>` : "";
}
function stkChip() {   // chip trên Tổng quan
  const s = stkCalc();
  return `<a class="btn sm ghost stkchip" href="#/thongke" title="Thống kê, streak, huy hiệu">🔥 ${s.cur} ngày${s.today ? " ✓" : ""}</a>`;
}

/* ---------- huy hiệu ---------- */
const BADGES = [
  ...[[3, "Khởi động"], [7, "Một tuần"], [14, "Hai tuần"], [30, "Một tháng"], [60, "Hai tháng"], [100, "Trăm ngày"], [200, "Bền bỉ"], [365, "Tròn năm"]].map(([n, t]) => ({ id: "s" + n, ic: "🔥", t, d: `Chuỗi ${n} ngày liên tiếp`, v: S => S.best, n })),
  ...[[50, "Thuộc 50 từ"], [100, "Thuộc 100 từ"], [250, "Thuộc 250 từ"], [500, "Thuộc 500 từ"], [1000, "Nghìn từ"], [2500, "Kho từ vựng"], [5000, "Từ điển sống"]].map(([n, t]) => ({ id: "k" + n, ic: "🟢", t, d: `${fmt(n)} từ đã thuộc (khoảng ôn ≥ 21 ngày)`, v: S => S.known, n })),
  ...[[100, "Trăm từ"], [500, "Năm trăm từ"], [1000, "Một nghìn từ"], [2500, "Hai nghìn rưỡi"], [5000, "Năm nghìn từ"]].map(([n, t]) => ({ id: "l" + n, ic: "📒", t, d: `Đã học ${fmt(n)} từ`, v: S => S.learned, n })),
  ...[[500, "500 lượt ôn"], [2000, "2.000 lượt ôn"], [5000, "5.000 lượt ôn"], [10000, "10.000 lượt ôn"], [25000, "25.000 lượt ôn"]].map(([n, t]) => ({ id: "r" + n, ic: "🔁", t, d: `Tổng ${fmt(n)} lượt chấm thẻ`, v: S => S.revs, n })),
  ...[[100, "Ngày chăm chỉ"], [300, "Ngày bùng nổ"]].map(([n, t]) => ({ id: "d" + n, ic: "⚡", t, d: `${n} thẻ trong một ngày`, v: S => S.maxDay, n })),
  ...[[10, "Ôn sạch ×10"], [50, "Ôn sạch ×50"]].map(([n, t]) => ({ id: "c" + n, ic: "🧹", t, d: `${n} ngày ôn hết thẻ đến hạn`, v: S => S.clean, n })),
  { id: "p30", ic: "🎯", t: "Không quên thẻ nào", d: "Một ngày chấm ≥ 30 thẻ cũ mà không bấm Quên lần nào", v: S => S.perfect, n: 1 },
];
function statSum() {
  const days = Object.keys(LOG).map(Number), ag = days.map(dayAgg).filter(Boolean), s = stkCalc();
  return { best: s.best, known: WORDS.filter(w => st(w) === "k").length, learned: Object.keys(SRS).length, revs: Object.values(SRS).reduce((a, x) => a + revN(x), 0),
    maxDay: Math.max(0, ...ag.map(a => a.r)), clean: ag.filter(a => a.cl && a.r).length, perfect: ag.some(a => a.q[0] === 0 && a.q[1] + a.q[2] + a.q[3] >= 30) ? 1 : 0 };
}
function checkBadges(notify) {
  let B = get("badge", null); const first = !B; B = B || {};
  const S = statSum(), t = today(), got = [];
  BADGES.forEach(b => { if (!B[b.id] && b.v(S) >= b.n) { B[b.id] = t; got.push(b); } });
  if (got.length || first) put("badge", B);
  if (notify && !first && got.length) setTimeout(() => toast(`🏅 Huy hiệu mới: ${got.map(b => b.ic + " " + b.t).join(", ")}`), 900);
  return B;
}

/* ---------- trang 📊 Thống kê ---------- */
function rangeAgg(a, b) {   // cộng dồn các ngày a..b
  const o = { r: 0, nw: 0, q: [0, 0, 0, 0], ms: 0, days: 0 };
  for (let d = a; d <= b; d++) { const x = dayAgg(d); if (!x) continue; o.r += x.r; o.nw += x.nw; o.ms += x.ms; x.q.forEach((v, i) => { o.q[i] += v; }); if (x.r) o.days++; }
  return o;
}
const retention = o => { const n = o.q[0] + o.q[1] + o.q[2] + o.q[3]; return n ? Math.round((n - o.q[0]) / n * 100) : null; };
const mins = ms => ms < 60000 ? (ms ? "<1" : "0") : Math.round(ms / 60000);
function barChart(ds) {   // 30 ngày: thẻ cũ (xanh) + thẻ mới (cam) chồng lên nhau; dấu chấm = tỉ lệ nhớ
  const W = 640, H = 190, P = 26, bw = (W - P) / ds.length, mx = Math.max(10, ...ds.map(x => x.a ? x.a.r : 0));
  const y = v => H - 22 - v / mx * (H - 40);
  let g = `<line x1="${P}" y1="${H - 22}" x2="${W}" y2="${H - 22}" class="ax"/><text x="0" y="${y(mx) + 4}" class="tk">${mx}</text><text x="0" y="${H - 18}" class="tk">0</text>`;
  ds.forEach((x, i) => {
    const X = P + i * bw + 2, a = x.a, old = a ? a.r - a.nw : 0, nw = a ? a.nw : 0, dt = new Date(x.d * 86400000);
    if (a && a.r) g += `<g><title>${dt.getUTCDate()}/${dt.getUTCMonth() + 1}: ${a.r} thẻ (${nw} mới) · ${mins(a.ms)} phút${retention(a) != null ? " · nhớ " + retention(a) + "%" : ""}</title><rect x="${X}" y="${y(old)}" width="${bw - 4}" height="${H - 22 - y(old)}" class="b1" rx="2"/><rect x="${X}" y="${y(old + nw)}" width="${bw - 4}" height="${y(old) - y(old + nw)}" class="b2" rx="2"/></g>`;
    if (i % 5 === 4 || i === ds.length - 1) g += `<text x="${X + (bw - 4) / 2}" y="${H - 6}" class="tk" text-anchor="middle">${i === ds.length - 1 ? "Nay" : dt.getUTCDate() + "/" + (dt.getUTCMonth() + 1)}</text>`;
  });
  return `<svg class="schart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Số thẻ ôn 30 ngày">${g}</svg>`;
}
function lineChart30(ds) {   // tỉ lệ nhớ (%) những ngày có ≥ 5 thẻ cũ
  const W = 640, H = 150, P = 30, bw = (W - P) / ds.length, pts = [];
  ds.forEach((x, i) => { const a = x.a; if (a && a.q[0] + a.q[1] + a.q[2] + a.q[3] >= 5) pts.push([P + i * bw + bw / 2, retention(a), x.d]); });
  const y = v => H - 20 - v / 100 * (H - 34);
  let g = [0, 50, 80, 100].map(v => `<line x1="${P}" x2="${W}" y1="${y(v)}" y2="${y(v)}" class="${v === 80 ? "gl80" : "gl"}"/><text x="0" y="${y(v) + 4}" class="tk">${v}%</text>`).join("");
  if (pts.length > 1) g += `<polyline points="${pts.map(p => p[0] + "," + y(p[1])).join(" ")}" class="ln"/>`;
  g += pts.map(p => `<circle cx="${p[0]}" cy="${y(p[1])}" r="3.5" class="dt"><title>${p[1]}%</title></circle>`).join("");
  return pts.length ? `<svg class="schart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tỉ lệ nhớ">${g}</svg>` : `<p class="muted" style="font-size:14px">Chưa đủ số liệu (cần những ngày ôn ≥ 5 thẻ cũ).</p>`;
}
function viewStats() {
  const t = today(), s = stkCalc(), B = checkBadges(false), S = statSum(), need = todayNeed();
  const td = rangeAgg(t, t), w7 = rangeAgg(t - 6, t), w30 = rangeAgg(t - 29, t);
  const ds = []; for (let d = t - 29; d <= t; d++) ds.push({ d, a: dayAgg(d) });
  const cal = []; const start = t - ((t + 3) % 7) - 21;   // 4 tuần, bắt đầu từ thứ Hai
  for (let d = start; d < start + 28; d++) { const ok = dayOk(dayAgg(d)); cal.push({ d, c: d > t ? "fut" : ok ? "ok" : s.fz[d] ? "fz" : d === t ? "td" : d < s.first ? "pre" : "miss" }); }
  const card = (h, o) => `<div class="card sbox"><div class="kicker">${h}</div><div class="sg"><div><b>${fmt(o.r)}</b><span>lượt chấm thẻ</span></div><div><b>${fmt(o.nw)}</b><span>từ mới</span></div><div><b>${retention(o) == null ? "–" : retention(o) + "%"}</b><span>tỉ lệ nhớ</span></div><div><b>${mins(o.ms)}</b><span>phút</span></div></div></div>`;
  const earned = BADGES.filter(b => B[b.id]), dd = n => dayDate(n);
  const nextOf = {}; BADGES.forEach(b => { const g = b.id[0]; if (!B[b.id] && !nextOf[g]) nextOf[g] = b.id; });   // mỗi nhóm hiện huy hiệu kế tiếp, còn lại thu gọn
  const bShow = BADGES.filter(b => B[b.id] || Object.values(nextOf).includes(b.id)), bRest = BADGES.filter(b => !bShow.includes(b));
  const bdCard = b => { const v = Math.min(b.v(S), b.n), on = !!B[b.id];
    return `<div class="card bd ${on ? "on" : ""}" title="${esc(b.d)}"><div class="bi">${b.ic}</div><b>${esc(b.t)}</b><span>${esc(b.d)}</span>${on ? `<small>Đạt ${dd(B[b.id])}</small>` : `<div class="qbar" style="margin:6px 0 0"><i style="width:${v / b.n * 100}%"></i></div><small>${fmt(v)} / ${fmt(b.n)}</small>`}</div>`; };
  return `<div class="view stpage"><div class="kicker">📊 Thống kê</div><h1>Thống kê & chuỗi ngày học</h1>
  <section class="shero">
    <div class="card stk ${s.today ? "on" : ""}"><div class="flame">🔥</div><div><b class="big">${s.cur}</b> <span style="font-size:18px;font-weight:700">ngày liên tiếp</span>
      <div class="muted" style="margin-top:4px">${s.today ? "✓ Hôm nay đã tính vào chuỗi." : need ? `Hôm nay: ${need} để giữ chuỗi.` : ""}</div>
      <div class="muted" style="font-size:14px">🏆 Kỷ lục: <b>${s.best}</b> ngày · 🧊 ${s.fzWeek ? "đã dùng ngày nghỉ của tuần này" : "tuần này còn 1 ngày nghỉ giữ chuỗi"}</div></div></div>
    <div class="card"><div class="kicker">4 tuần gần đây</div><div class="scal">${["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map(x => `<i>${x}</i>`).join("")}${cal.map(x => `<span class="${x.c}" title="${dd(x.d)}${{ ok: " · đã học 🔥", fz: " · ngày nghỉ 🧊", miss: " · bỏ lỡ", td: " · hôm nay", pre: " · chưa ghi số liệu", fut: "" }[x.c]}">${x.c === "ok" ? "🔥" : x.c === "fz" ? "🧊" : new Date(x.d * 86400000).getUTCDate()}</span>`).join("")}</div>
      <div class="muted" style="font-size:12.5px;margin-top:6px">Một ngày được tính khi bạn ôn hết thẻ đến hạn (hoặc chấm ≥ ${STK_MIN} thẻ). Lỡ một ngày thì tự dùng 🧊 ngày nghỉ của tuần (1 lần / tuần).</div></div>
  </section>
  <div class="sgrid">${card("Hôm nay", td)}${card("7 ngày", w7)}${card("30 ngày", w30)}</div>
  <h2>Số thẻ ôn mỗi ngày <small class="muted">30 ngày · <span class="lg b1"></span> thẻ cũ <span class="lg b2"></span> thẻ mới</small></h2>
  <div class="card">${ds.some(x => x.a && x.a.r) ? barChart(ds) : `<p class="muted">Chưa có số liệu — ôn một lượt là có cột đầu tiên.</p>`}</div>
  <h2>Tỉ lệ nhớ <small class="muted">phần trăm thẻ cũ không bấm “Quên” · mục tiêu ~80–90%</small></h2>
  <div class="card">${lineChart30(ds)}</div>
  <h2>Kỷ lục</h2>
  <div class="sgrid rec"><div class="card"><b>${s.best}</b><span>ngày · chuỗi dài nhất</span></div><div class="card"><b>${fmt(S.maxDay)}</b><span>thẻ · nhiều nhất một ngày</span></div><div class="card"><b>${fmt(S.revs)}</b><span>lượt chấm thẻ từ trước tới nay</span></div><div class="card"><b>${fmt(S.known)}</b><span>từ đã thuộc / ${fmt(S.learned)} đã học</span></div></div>
  <h2>🏅 Huy hiệu <small class="muted">${earned.length}/${BADGES.length}</small></h2>
  <div class="bgrid">${bShow.map(bdCard).join("")}</div>
  ${bRest.length ? `<details class="brest"><summary>Xem thêm ${bRest.length} huy hiệu chưa mở</summary><div class="bgrid" style="margin-top:10px">${bRest.map(bdCard).join("")}</div></details>` : ""}
  <p class="muted" style="font-size:13px;margin-top:18px">Số liệu theo ngày bắt đầu ghi từ ${dd(s.first)} (trước đó sổ chưa lưu lịch sử ôn). “Tổng lượt chấm thẻ” cộng từ số lần ôn của từng thẻ nên tính được cả trước đó (thẻ cũ là con số tối thiểu). Số liệu gộp mọi máy bạn đăng nhập ☁️.</p></div>`;
}
