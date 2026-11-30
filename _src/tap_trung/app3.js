/* ================= hành vi widget ================= */
let MW = null, BR = null, SP = null, SW = null;
function mwStart() {
  if (MW) return; MW = { n: 0, end: performance.now() + 60000 }; $("#mwhit").disabled = false; $("#mwgo").disabled = true; $("#mwn").textContent = 0; $("#mwres").textContent = "";
  const tick = () => { if (!MW || !$("#mwr")) { MW = null; return; } const left = (MW.end - performance.now()) / 1000; const r = $("#mwr"); r.style.setProperty("--p", Math.max(0, left / 60 * 100)); $("b", r).textContent = Math.max(0, Math.ceil(left));
    if (left <= 0) { const n = MW.n, H = get("mw", []); H.push(n); put("mw", H.slice(-20)); MW = null; $("#mwhit").disabled = true; $("#mwgo").disabled = false; $("#mwgo").textContent = "↺ Làm lại";
      $("#mwres").innerHTML = `Bạn đã <b>bắt quả tang ${n} lần</b> trong 60 giây. ${n === 0 ? "Có thể bạn tập trung rất tốt, hoặc chưa nhận ra lúc mình trôi; thử lại và để ý hơn." : "Mỗi lần nhận ra là một lần tập quay về. Con số này không phải điểm “tốt/xấu”, nó cho thấy bạn đang nhận ra được."}`; return; }
    wlater(tick, 200); };
  tick();
}
function iseDemo(k) {
  if (!actx()) return toast("Trình duyệt không hỗ trợ âm thanh"); stopMix(); AU.mix = {}; if (HAS_TTS) speechSynthesis.cancel();
  if (k === 2) { const u = new SpeechSynthesisUtterance("Hôm qua mình đi chợ mua rau, gặp cô bạn cũ, hai đứa đứng nói chuyện cả buổi, quên luôn giờ về nấu cơm."); const v = vnVoice(); if (v) u.voice = v; u.lang = v ? v.lang : "vi-VN"; u.volume = Math.min(1, AU.vol / .5 * .8); speechSynthesis.speak(u); return; }
  const c = AU.ctx, bus = c.createGain(); bus.gain.value = 1; bus.connect(AU.master); let t = c.currentTime + .05;
  for (let i = 0; i < 24; i++) { const v = k === 0 ? VOW[0] : VOW[i % VOW.length], f0 = k === 0 ? 130 : pick([110, 130, 160, 200, 230]); syl(t, v, f0, .2, .3, bus); t += .25; }
}
function colorDemo(k) {
  if (!playMix({ [k]: .6 })) return toast("Trình duyệt không hỗ trợ âm thanh");
  const H = { white: [5, 5, 5, 5, 5, 5, 5, 5, 5, 5], pink: [10, 9, 8, 7, 6, 5.2, 4.5, 3.8, 3.2, 2.6], brown: [10, 8, 6.2, 4.8, 3.6, 2.7, 2, 1.5, 1.1, .8] }[k];
  $$("#spec i").forEach((el, i) => el.style.height = H[i] * 9 + "%"); $$("[data-act=ncol]").forEach(b => b.classList.toggle("on", b.dataset.k === k));
}
function spNext() {
  const b = $("#spbox"); if (!b || !SP) return; SP.seq = Array.from({ length: SP.len }, () => Math.floor(Math.random() * 9) + 1); SP.inp = "";
  b.innerHTML = `<div class="digit" id="spd">·</div><p class="hint">Độ dài: ${SP.len} · sai ${SP.fail}/2</p>`;
  SP.seq.forEach((d, i) => { wlater(() => { const e = $("#spd"); if (e) e.textContent = d; }, 600 + i * 1000); wlater(() => { const e = $("#spd"); if (e) e.textContent = "·"; }, 600 + i * 1000 + 700); });
  wlater(() => { if (!$("#spbox")) return; SP.ask = true; b.innerHTML = `<p>Gõ lại ${SP.len} chữ số:</p>${padHTML("sp")}<div class="digit sm" id="spin">&nbsp;</div>`; }, 600 + SP.len * 1000);
}
function spKey(d) {
  if (!SP || !SP.ask) return; if (d === "back") SP.inp = SP.inp.slice(0, -1); else if (/\d/.test(d) && SP.inp.length < SP.len) SP.inp += d;
  const e = $("#spin"); if (e) e.textContent = SP.inp || " ";
  if (SP.inp.length === SP.len) { SP.ask = false; const ok = SP.inp === SP.seq.join("");
    wlater(() => { if (ok) { SP.best = SP.len; SP.len++; SP.fail = 0; } else SP.fail++;
      if (SP.fail >= 2 || SP.len > 12) { const best = SP.best; if (best > get("span", 0)) put("span", best); $("#spbox").innerHTML = `<p>${ok ? "✅" : "❌"} Kết thúc. Bạn nhớ chắc được <b>${best || "dưới 4"}</b> chữ số theo thứ tự.</p><p class="hint">Người lớn thường nhớ được khoảng 5–8 chữ số khi được nhẩm lại; con số này tăng nhờ “gom cụm” (ví dụ 19-45-...).</p><button class="btn ghost" data-act="spgo">↺ Làm lại</button>`; SP = null; }
      else { toast(ok ? "✅ Đúng! Thêm 1 số" : "❌ Sai, thử lại độ dài này"); spNext(); } }, 350); }
}
const padHTML = p => `<div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-pad="${p}" data-d="${d}">${d}</button>`).join("")}<button data-pad="${p}" data-d="back">⌫</button></div>`;
function swRound(r) {
  const box = $("#swbox"); if (!box) return; const L = "ABCDEFGHIJKL".split(""), N = Array.from({ length: 12 }, (_, i) => String(i + 1));
  const target = r === 0 ? N : r === 1 ? L : Array.from({ length: 12 }, (_, i) => i % 2 ? L[i >> 1] : N[i >> 1]);
  SW = SW && r ? SW : { times: [], err: 0 }; SW.r = r; SW.target = target; SW.i = 0; SW.t0 = performance.now(); SW.err = SW.err || 0;
  box.innerHTML = `<p class="hint">Vòng ${"ABC"[r]} · bấm: <b>${target.slice(0, 4).join(" → ")} → …</b></p><div class="swg">${shuffle(N.concat(L)).map(x => `<button data-sw="${x}">${x}</button>`).join("")}</div>`;
}
function swHit(x, btn) {
  if (!SW) return; if (x !== SW.target[SW.i]) { SW.err++; btn.classList.add("bad"); setTimeout(() => btn.classList.remove("bad"), 300); return; }
  btn.classList.add("ok"); btn.disabled = true; SW.i++;
  if (SW.i === 12) { const dt = (performance.now() - SW.t0) / 1000; SW.times[SW.r] = dt; const box = $("#swbox");
    if (SW.r < 2) box.innerHTML = `<p>Vòng ${"ABC"[SW.r]}: <b>${dt.toFixed(1)} giây</b>.</p><button class="btn acc" data-act="swgo" data-r="${SW.r + 1}">▶ Vòng ${"ABC"[SW.r + 1]}: ${SW.r === 0 ? "A → L" : "1 → A → 2 → B …"}</button>`;
    else { const [a, b, c] = SW.times, avg = (a + b) / 2, cost = c - avg; box.innerHTML = `<div class="stats" style="grid-template-columns:repeat(4,1fr)"><div><b>${a.toFixed(1)}s</b><small>A: số</small></div><div><b>${b.toFixed(1)}s</b><small>B: chữ</small></div><div><b>${c.toFixed(1)}s</b><small>C: xen kẽ</small></div><div class="${cost > 0 ? "warn" : ""}"><b>${cost > 0 ? "+" : ""}${cost.toFixed(1)}s</b><small>chi phí chuyển (${avg ? Math.round(cost / avg * 100) : 0}%)</small></div></div><p class="hint">Bấm nhầm: ${SW.err} lần. Vòng C cùng số lần bấm nhưng mỗi bước phải đổi “luật” (số ↔ chữ) và nhớ mình đang ở đâu trong hai dãy. Phần chậm hơn chính là chi phí chuyển việc. Ở việc thật (đọc ↔ trả lời tin nhắn), chi phí lớn hơn nhiều.</p><button class="btn ghost" data-act="swgo" data-r="0">↺ Làm lại</button>`; SW = null; } }
}
function brStart() {
  if (BR) { BR = null; $("#brgo").textContent = "▶ Bắt đầu"; $("#brt").textContent = "Sẵn sàng"; $("#brc").className = "brc"; return; }
  BR = { end: performance.now() + 120000, n: 0 }; $("#brgo").textContent = "⏹ Dừng";
  const cyc = () => { if (!BR || !$("#brc")) { BR = null; return; } const c = $("#brc"), t = $("#brt"), left = Math.ceil((BR.end - performance.now()) / 1000);
    if (left <= 0) { BR = null; t.textContent = "Xong 🎉"; c.className = "brc"; $("#brgo").textContent = "↺ Lại"; return; }
    c.className = "brc in"; t.textContent = "Hít vào… " + mmss(left); wlater(() => { if (!BR || !$("#brc")) return; c.className = "brc out"; t.textContent = "Thở ra… " + mmss((BR.end - performance.now()) / 1000); BR.n++; wlater(cyc, 6000); }, 4000); };
  cyc();
}

/* ================= PHÒNG LUYỆN ================= */
let T = null;
const lvSel = () => Math.min(get("lsel", 1), maxLevel());
function renderLab() {
  const L = LAB(), mx = maxLevel(L), sel = lvSel();
  return `<div class="view"><div class="kicker">🎧 Phòng luyện</div><h1 style="margin:.2em 0">Luyện tập trung với tiếng ồn tăng dần</h1>
  <p class="lead">Chọn cấp tiếng ồn, chọn bài đo. Làm mỗi bài <b>2 lần ở cấp 1</b> để có mức nền; sau đó đạt <b>≥ 90% mức nền</b> ở một cấp thì mở cấp tiếp theo. Âm thanh được tạo ngay trong trình duyệt (Web Audio), không cần tải gì.</p>
  ${volBox()}
  <h3>1 · Chọn cấp</h3><div class="lvls">${LEVELS.map(v => { const lock = v.n > mx; return `<button class="lv ${v.n === sel ? "on" : ""} ${lock ? "lock" : ""}" data-lv="${v.n}" ${lock ? "disabled" : ""}><span class="ln">${lock ? "🔒" : v.ic}</span><b>Cấp ${v.n}</b><small>${v.t}</small></button>`; }).join("")}</div>
  <div class="lvinfo"><b>Cấp ${sel} · ${LEVELS[sel - 1].t}:</b> ${LEVELS[sel - 1].d}. ${sel > 1 ? `<button class="btn sm ghost" data-act="lvprev">🔈 Nghe thử 8 giây</button>` : ""} ${sel >= 7 && !HAS_TTS ? `<span class="hint">(Trình duyệt không có giọng đọc; dùng giọng giả lập không rõ lời.)</span>` : ""}${sel >= 7 && HAS_TTS && !vnVoice() ? `<span class="hint">(Không thấy giọng tiếng Việt trên máy; giọng đọc có thể là tiếng nước ngoài, vẫn tạo tiếng nói rõ âm.)</span>` : ""}</div>
  <label class="free"><input type="checkbox" id="free" ${L.free ? "checked" : ""}> Mở khoá tất cả cấp (luyện tự do, bỏ qua quy tắc 90%)</label>
  <h3>2 · Chọn bài đo</h3><div class="tgrid">${Object.entries(TESTS).map(([k, t]) => { const b = baseline(k, L.runs), rs = L.runs.filter(r => r.t === k && r.l === sel), best = rs.reduce((m, r) => Math.max(m, r.rel || 0), 0);
    return `<div class="tcard"><div class="ic">${t.ic}</div><b>${t.t}</b><small>${t.d} · ${t.m}</small><div class="tb">${b ? `Mức nền: <b>${fmtS(k, b.v)}</b> <small>(${b.n} lượt yên lặng)</small>` : `<span class="warn">Chưa có mức nền</span>`}${sel > 1 && rs.length ? `<br>Tốt nhất cấp ${sel}: <b class="${best >= .9 ? "okc" : ""}">${Math.round(best * 100)}%</b>` : ""}${sel === 1 ? `<br><small>${L.runs.filter(r => r.t === k && r.l === 1).length} lượt cấp 1</small>` : ""}</div><button class="btn acc sm" data-act="tgo" data-t="${k}">▶ Làm bài</button></div>`; }).join("")}</div>
  <p class="more">Mẹo: dùng tai nghe để âm thanh nhất quán giữa các lần đo. Trên điện thoại, bấm vào vùng lớn trên màn hình thay cho phím. Xem lý do từng bài trong <a href="#/l/16">bài 17</a>; xem biểu đồ ở <a href="#/log">Tiến độ</a>.</p></div>`;
}
const fmtS = (k, v) => k === "flank" || k === "sub7" ? v.toFixed(1) : Math.round(v) + "%";
function levelPreview() { const m = LEVELS[lvSel() - 1].mix; if (!playMix(m)) return toast("Trình duyệt không hỗ trợ âm thanh"); toast("Đang phát thử 8 giây"); clearTimeout(levelPreview.t); levelPreview.t = setTimeout(() => { if (!T) stopMix(); }, 8000); }
function tov(html) { let o = $("#tov"); if (!o) { o = document.createElement("div"); o.id = "tov"; o.className = "tov"; document.body.appendChild(o); document.body.classList.add("noscroll"); } o.innerHTML = html; return o; }
function tclose() { if (T) T.tm.forEach(clearTimeout); T = null; stopMix(); const o = $("#tov"); if (o) o.remove(); document.body.classList.remove("noscroll"); }
const tbar = () => `<div class="tbar"><span>${TESTS[T.k].ic} <b>${TESTS[T.k].t}</b> · Cấp ${T.l} ${LEVELS[T.l - 1].ic}</span><span id="tinfo"></span><button class="btn sm ghost" data-act="tabort">✕ Dừng</button></div>`;
const TINTRO = {
  sart: "Các chữ số 1–9 sẽ hiện liên tục, mỗi số khoảng 1 giây. <b>Bấm Space (hoặc chạm vùng giữa) với mọi số, TRỪ số 3.</b> Gặp số 3 thì đừng bấm. Làm vừa nhanh vừa chính xác như nhau. Có 90 số, khoảng 1 phút 45 giây.",
  flank: "Năm mũi tên hiện ra. Chỉ quan tâm <b>mũi tên ở giữa</b>: chỉ trái bấm ← (hoặc F), chỉ phải bấm → (hoặc J). Trên điện thoại dùng hai nút lớn. Làm nhanh và chính xác trong 60 giây.",
  sub7: "Một số có 3 chữ số sẽ hiện ra. Trừ 7, gõ kết quả, Enter; rồi tiếp tục trừ 7 từ kết quả <b>của bạn</b> (số cũ sẽ bị ẩn, phải tự nhớ). Sai thì máy cho số đúng để đi tiếp. 90 giây.",
  span: "7 chữ số hiện lần lượt từng cái. Sau đó gõ lại <b>đúng thứ tự</b>. Có 8 lượt. Cố đừng “nghe” tiếng ồn, chỉ nhẩm dãy số.",
  read: "Đọc 2 đoạn văn ngắn. Đọc xong một đoạn, đoạn văn sẽ ẩn đi và bạn trả lời 3 câu hỏi. Đọc kỹ, không cần vội."
};
function startTest(k) {
  stopMix(); T = { k, l: lvSel(), tm: [], ph: "intro" };
  tov(`${tbar()}<div class="tarea"><div class="tin"><div class="ic">${TESTS[k].ic}</div><h2>${TESTS[k].t}</h2><p>${TINTRO[k]}</p>${T.l > 1 && !baseline(k) ? `<p class="note">⚠️ Bài này chưa có mức nền nên kết quả sẽ không so sánh được và không giúp mở cấp. <button class="btn sm" data-act="tbase">Đo ở cấp 1 trước</button></p>` : ""}${T.l > 1 ? `<p class="hint">Tiếng ồn cấp ${T.l} (${LEVELS[T.l - 1].t}) sẽ phát suốt bài. Âm lượng trang: ${Math.round(AU.vol * 100)}%.</p>` : `<p class="hint">Cấp 1: yên lặng. Kết quả dùng làm mức nền.</p>`}<button class="btn acc" data-act="trun">▶ Bắt đầu</button></div></div>`);
}
const tt = (fn, ms) => { if (!T) return; const id = setTimeout(() => { if (T) fn(); }, ms); T.tm.push(id); };
function trun() {
  if (!T || T.ph !== "intro") return; T.ph = "cd";
  if (T.l > 1 && !playMix(LEVELS[T.l - 1].mix)) toast("Không phát được âm thanh: kết quả sẽ như cấp yên lặng");
  const a = $("#tov .tarea"); let n = 3; const cd = () => { if (!T) return; if (n === 0) { T.ph = "run"; RUN[T.k](); return; } a.innerHTML = `<div class="cd">${n}</div>`; n--; tt(cd, 800); }; cd();
}
const tinfo = s => { const e = $("#tinfo"); if (e) e.textContent = s; };
const RUN = {
  sart() {
    const seq = shuffle(Array(10).fill(3).concat(Array.from({ length: 80 }, () => pick([1, 2, 4, 5, 6, 7, 8, 9])))), sz = [44, 64, 84, 104, 124];
    T.d = { seq, resp: Array(seq.length).fill(null), i: -1, on: 0 };
    $("#tov .tarea").innerHTML = `<div class="sart" data-act="sarthit"><div class="sd" id="sd"></div><p class="hint">Space / chạm vào đây · bỏ qua số 3</p></div>`;
    const step = () => { const D = T.d; D.i++; if (D.i >= seq.length) return finish(); const el = $("#sd"); D.on = performance.now(); el.textContent = seq[D.i]; el.style.fontSize = pick(sz) + "px"; el.className = "sd";
      tinfo(`${D.i + 1}/${seq.length}`); tt(() => { const e = $("#sd"); if (e) { e.textContent = "⊗"; e.className = "sd mask"; } }, 250); tt(step, 1150); };
    step();
  },
  flank() {
    T.d = { tr: [], t0: performance.now(), cur: null };
    $("#tov .tarea").innerHTML = `<div class="fl"><div class="fs" id="fs">+</div><div class="fbtn"><button data-fl="L">←</button><button data-fl="R">→</button></div></div>`;
    const next = () => { const D = T.d, left = 60 - (performance.now() - D.t0) / 1000; if (left <= 0) return finish(); tinfo(mmss(left)); $("#fs").textContent = "+"; D.cur = null;
      tt(() => { const dir = Math.random() < .5 ? "L" : "R", con = Math.random() < .5, c = dir === "L" ? "←" : "→", o = dir === "L" ? "→" : "←";
        $("#fs").textContent = con ? c.repeat(5) : o + o + c + o + o; D.cur = { dir, con, on: performance.now() };
        D.to = setTimeout(() => { if (T && T.d.cur) flResp(null); }, 1800); T.tm.push(D.to); }, 350); };
    T.d.next = next; next();
  },
  sub7() {
    const st = Math.floor(rnd(400, 999)); T.d = { exp: st - 7, ok: 0, bad: 0, t0: performance.now(), st };
    $("#tov .tarea").innerHTML = `<div class="s7"><p>Bắt đầu từ</p><div class="digit" id="s7n">${st}</div><p class="hint" id="s7m">Trừ 7 rồi gõ kết quả</p><input id="s7i" inputmode="numeric" autocomplete="off" placeholder="?" maxlength="4"><button class="btn acc" data-act="s7ok">OK ↵</button><p class="hint">Đúng: <b id="s7c">0</b></p></div>`;
    setTimeout(() => { const i = $("#s7i"); if (i) i.focus(); }, 50);
    const tick = () => { const left = 90 - (performance.now() - T.d.t0) / 1000; if (left <= 0) return finish(); tinfo(mmss(left)); tt(tick, 250); }; tick();
  },
  span() {
    T.d = { k: 0, n: 8, ok: 0, tot: 0, inp: "", seq: null, ask: false };
    const trial = () => { const D = T.d; if (D.k >= D.n) return finish(); D.seq = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 7); D.inp = ""; D.ask = false; tinfo(`Lượt ${D.k + 1}/${D.n}`);
      $("#tov .tarea").innerHTML = `<div class="spt"><div class="digit big" id="tsd">·</div></div>`;
      D.seq.forEach((d, i) => { tt(() => { const e = $("#tsd"); if (e) e.textContent = d; }, 700 + i * 1000); tt(() => { const e = $("#tsd"); if (e) e.textContent = "·"; }, 700 + i * 1000 + 700); });
      tt(() => { D.ask = true; $("#tov .tarea").innerHTML = `<div class="spt"><p>Gõ lại 7 chữ số theo thứ tự</p><div class="digit sm" id="tsin">&nbsp;</div>${padHTML("t")}</div>`; }, 700 + 7000); };
    T.d.trial = trial; trial();
  },
  read() {
    const used = get("rdused", []), order = PASSAGES.map((_, i) => i).sort((a, b) => used.indexOf(a) - used.indexOf(b)), ps = order.slice(0, 2);
    put("rdused", used.filter(i => !ps.includes(i)).concat(ps));
    T.d = { ps, j: 0, ans: [], ok: 0, t0: performance.now(), rt: [] }; rdShow();
  }
};
function sartHit() { if (!T || T.k !== "sart" || T.ph !== "run") return; const D = T.d; if (D.i < 0 || D.resp[D.i] != null) return; D.resp[D.i] = performance.now() - D.on; const e = $("#sd"); if (e) { e.classList.add("hit"); } }
function flResp(dir) {
  const D = T && T.d; if (!D || !D.cur || T.k !== "flank" || T.ph !== "run") return; clearTimeout(D.to);
  const rt = dir ? performance.now() - D.cur.on : 1800; D.tr.push({ ok: dir === D.cur.dir, rt, con: D.cur.con }); D.cur = null;
  const f = $("#fs"); if (f) f.textContent = ""; tt(D.next, 250);
}
function s7ok() {
  if (!T || T.k !== "sub7" || T.ph !== "run") return; const i = $("#s7i"), v = parseInt(i.value, 10); if (isNaN(v)) return; const D = T.d;
  if (v === D.exp) { D.ok++; D.exp -= 7; $("#s7m").textContent = "✓ Tiếp tục trừ 7"; $("#s7m").className = "hint okc"; }
  else { D.bad++; $("#s7m").innerHTML = `❌ Đúng là <b>${D.exp}</b>. Tiếp tục từ ${D.exp}`; $("#s7m").className = "hint"; D.exp -= 7; }
  $("#s7n").textContent = "…"; $("#s7c").textContent = D.ok; i.value = ""; i.focus();
}
function tPad(d) {
  const D = T && T.d; if (!D || T.k !== "span" || !D.ask) return; if (d === "back") D.inp = D.inp.slice(0, -1); else if (D.inp.length < 7) D.inp += d;
  const e = $("#tsin"); if (e) e.textContent = D.inp || " ";
  if (D.inp.length === 7) { D.ask = false; let c = 0; for (let i = 0; i < 7; i++) if (+D.inp[i] === D.seq[i]) c++; D.ok += c; D.tot += 7; D.k++;
    $("#tov .tarea").innerHTML = `<div class="spt"><p>${c === 7 ? "✅ Đúng cả 7" : `Đúng ${c}/7 vị trí`}</p><p class="hint">Dãy: ${D.seq.join(" ")}</p></div>`; tt(D.trial, 1100); }
}
function rdShow() {
  const D = T.d, p = PASSAGES[D.ps[D.j]]; tinfo(`Đoạn ${D.j + 1}/2`); D.rs = performance.now();
  $("#tov .tarea").innerHTML = `<div class="rd"><h3>${esc(p.t)}</h3><p>${esc(p.p)}</p><button class="btn acc" data-act="rdq">Đã đọc xong → trả lời câu hỏi</button></div>`;
}
function rdQ() {
  const D = T.d, p = PASSAGES[D.ps[D.j]]; D.rt.push((performance.now() - D.rs) / 1000); D.cur = p.q.map(q => ({ q, ord: shuffle(q[1].map((_, i) => i)), a: null }));
  $("#tov .tarea").innerHTML = `<div class="rd">${D.cur.map((x, i) => `<div class="card qitem"><div class="qtext">${i + 1}. ${esc(x.q[0])}</div><div class="opts">${x.ord.map((k, j) => `<button class="opt" data-rq="${i}" data-o="${k}"><span class="k">${"ABCD"[j]}</span>${esc(x.q[1][k])}</button>`).join("")}</div></div>`).join("")}</div>`;
}
function rdAns(i, k, btn) {
  const D = T.d, x = D.cur[i]; if (x.a != null) return; x.a = k; $$(`[data-rq="${i}"]`).forEach(b => { b.disabled = true; if (+b.dataset.o === k) b.classList.add("sel"); });
  if (D.cur.every(y => y.a != null)) { D.cur.forEach(y => { D.ans.push(y.a === y.q[2]); }); D.j++; tt(() => D.j < 2 ? rdShow() : finish(), 500); }
}
function finish() {
  if (!T || T.ph !== "run") return; T.ph = "done"; T.tm.forEach(clearTimeout); stopMix();
  const k = T.k, D = T.d; let s = 0, x = {}, det = "";
  if (k === "sart") { const n = D.seq.length; let ok = 0, com = 0, om = 0; const rts = [];
    D.seq.forEach((d, i) => { const r = D.resp[i]; if (d === 3) { if (r == null) ok++; else com++; } else { if (r != null) { ok++; rts.push(r); } else om++; } });
    const m = rts.length ? rts.reduce((a, b) => a + b, 0) / rts.length : 0, sd = rts.length > 1 ? Math.sqrt(rts.reduce((a, b) => a + (b - m) ** 2, 0) / (rts.length - 1)) : 0;
    s = ok / n * 100; x = { com, om, rt: Math.round(m), cv: m ? +(sd / m).toFixed(2) : 0 };
    det = `Bấm nhầm số 3: <b>${com}/10</b> · bỏ sót: <b>${om}/80</b> · thời gian phản ứng TB: <b>${x.rt} ms</b> · độ dao động (CV): <b>${x.cv}</b>${x.cv > .3 ? " <small>(dao động lớn: dấu hiệu tâm trí hay trôi)</small>" : ""}`; }
  if (k === "flank") { const tr = D.tr, ok = tr.filter(t => t.ok).length, sum = tr.reduce((a, t) => a + t.rt, 0) / 1000; s = sum ? ok / sum * 60 : 0;
    const mc = a => { const q = a.filter(t => t.ok); return q.length ? q.reduce((s, t) => s + t.rt, 0) / q.length : 0; }, c = mc(tr.filter(t => t.con)), ic = mc(tr.filter(t => !t.con));
    x = { n: tr.length, acc: tr.length ? Math.round(ok / tr.length * 100) : 0, cost: Math.round(ic - c) };
    det = `${tr.length} lượt · chính xác <b>${x.acc}%</b> · chi phí nhiễu (ngược chiều − cùng chiều): <b>${x.cost} ms</b>`; }
  if (k === "sub7") { s = D.ok / 1.5; x = { ok: D.ok, bad: D.bad }; det = `Đúng <b>${D.ok}</b> · sai <b>${D.bad}</b> trong 90 giây (bắt đầu từ ${D.st})`; }
  if (k === "span") { s = D.tot ? D.ok / D.tot * 100 : 0; x = { ok: D.ok, tot: D.tot }; det = `Đúng vị trí <b>${D.ok}/${D.tot}</b> chữ số`; }
  if (k === "read") { const ok = D.ans.filter(Boolean).length; s = ok / D.ans.length * 100; x = { ok, sec: Math.round(D.rt.reduce((a, b) => a + b, 0)) }; det = `Đúng <b>${ok}/${D.ans.length}</b> câu · thời gian đọc ${x.sec} giây`; }
  s = Math.round(s * 10) / 10;
  const Lb = LAB(), b = baseline(k, Lb.runs), before = realMax(), rel = b && T.l > 1 ? s / b.v : null;
  Lb.runs.push({ t: k, l: T.l, s, rel: rel == null ? null : Math.round(rel * 1000) / 1000, d: dayNum(), ts: Date.now(), x }); Lb.runs = Lb.runs.slice(-600); put("lab", Lb);
  const after = realMax(), b2 = baseline(k, Lb.runs), same = Lb.runs.filter(r => r.t === k && r.l === T.l).slice(-2);
  let msg = "";
  if (T.l === 1) msg = b2.n < 2 ? "Đã lưu lượt yên lặng đầu tiên. Làm thêm ít nhất 1 lượt cấp 1 nữa (có thể hôm khác) để mức nền ổn định." : `Mức nền hiện tại: <b>${fmtS(k, b2.v)}</b> (trung bình ${b2.n} lượt yên lặng gần nhất).`;
  else if (rel == null) msg = "Chưa có mức nền cho bài này nên chưa so sánh được. Hãy làm bài này ở cấp 1 trước.";
  else if (rel >= .9) msg = `🎯 Đạt <b>${Math.round(rel * 100)}%</b> mức nền: tiếng ồn cấp này gần như không kéo được bạn.`;
  else if (rel >= .8) msg = `Đạt <b>${Math.round(rel * 100)}%</b> mức nền. Gần rồi! Luyện thêm ở cấp này.`;
  else msg = `Đạt <b>${Math.round(rel * 100)}%</b> mức nền. Tiếng ồn cấp này đang lấy đi khá nhiều hiệu suất. ${same.length === 2 && same.every(r => r.rel != null && r.rel < .8) ? "Hai lượt liên tiếp dưới 80%: nên quay lại cấp dưới vài buổi." : "Thử lại, và ghi lại loại âm nào kéo bạn đi nhiều nhất."}`;
  if (after > before) { msg += `<div class="unlock">🔓 Mở khoá <b>cấp ${after}: ${LEVELS[after - 1].t}</b>${after === 2 ? "<br><small>Nên đo đủ mức nền (2 lượt cấp 1) cho các bài khác trước khi lên cấp.</small>" : ""}<br><button class="btn sm acc" data-act="golv" data-l="${after}">Chuyển sang cấp ${after}</button></div>`; confetti(); }
  tov(`${tbar()}<div class="tarea"><div class="tres"><div class="kicker">Kết quả</div><div class="big">${fmtS(k, s)}</div><small>${TESTS[k].unit}</small>${rel != null ? `<div class="relbar"><i style="width:${Math.min(100, rel * 100)}%" class="${rel >= .9 ? "ok" : rel >= .8 ? "mid" : "low"}"></i><span>${Math.round(rel * 100)}% mức nền</span></div>` : ""}<p>${det}</p><p>${msg}</p><div class="tact"><button class="btn acc" data-act="tagain">↺ Làm lại</button><button class="btn ghost" data-act="tabort">Đóng</button></div></div></div>`);
}

/* ================= PHIÊN TẬP TRUNG ================= */
const PRE = { quiet: ["🤫 Yên lặng", {}], pink: ["🌫️ Tiếng hồng", { pink: .5 }], brown: ["🌊 Tiếng nâu", { brown: .6 }], rain: ["🌧️ Mưa", { rain: .6 }], lib: ["📚 Thư viện", { babble: .12, pink: .2, keys: .12 }], cafe: ["☕ Quán cà phê", { babble: .3, cups: .25, pink: .1 }], lvl: ["📶 Theo cấp luyện", null], custom: ["🎛️ Tự chọn", null] };
let FS = Object.assign({ pre: "brown", min: 25, task: "", lvl: 3, cm: { brown: .4 }, ph: "setup" }, get("fs", {}), { ph: "setup" });
const fsMix = () => FS.pre === "lvl" ? LEVELS[Math.min(FS.lvl, 8) - 1].mix : FS.pre === "custom" ? FS.cm : PRE[FS.pre][1];
const fsSave = () => put("fs", { pre: FS.pre, min: FS.min, task: FS.task, lvl: FS.lvl, cm: FS.cm });
function renderMix() {
  return `<div class="view"><div class="kicker">⏱️ Phiên tập trung</div><h1 style="margin:.2em 0">Làm việc thật, có âm nền và hẹn giờ</h1>
  <p class="lead">Dùng cho hai mục đích: <b>che</b> tiếng ồn xung quanh bằng âm đều khi học/làm, hoặc <b>luyện</b> với việc thật ở một cấp tiếng ồn. Mỗi lần nhận ra mình bị kéo đi, bấm nút “Vừa bị kéo đi” (hoặc phím Space) rồi quay lại việc.</p>
  ${volBox()}<div id="fsbox"></div>
  <h3>Các phiên gần đây</h3>${focusList(8)}</div>`;
}
function focusList(n) {
  const F = FOC().slice(-n).reverse(); if (!F.length) return `<p class="hint">Chưa có phiên nào.</p>`;
  return `<table class="tbl sm"><tr><th>Ngày</th><th>Việc</th><th>Âm</th><th>Phút</th><th>Bị kéo đi</th><th>Tập trung</th></tr>${F.map(f => `<tr><td>${fmtDay(f.d)}</td><td>${esc(f.task || "—")}</td><td>${esc(f.p)}</td><td>${f.min}</td><td>${f.n}</td><td>${"★".repeat(f.r || 0)}${"☆".repeat(5 - (f.r || 0))}</td></tr>`).join("")}</table>`;
}
function drawFS() {
  const b = $("#fsbox"); if (!b) return;
  if (FS.ph === "setup") {
    const mx = realMax();
    b.innerHTML = `<div class="card fset"><label>Việc sẽ làm <input id="fstask" value="${esc(FS.task)}" placeholder="VD: làm đề số 3, viết phần 2 báo cáo"></label>
    <div><b>Âm nền</b><div class="chips">${Object.entries(PRE).map(([k, v]) => `<button data-fp="${k}" class="${FS.pre === k ? "on" : ""}">${v[0]}</button>`).join("")}</div></div>
    ${FS.pre === "lvl" ? `<div class="chips">${LEVELS.map(v => `<button data-fl2="${v.n}" class="${FS.lvl === v.n ? "on" : ""}" ${v.n > mx ? "disabled" : ""}>${v.n > mx ? "🔒" : v.ic} Cấp ${v.n}</button>`).join("")}</div>` : ""}
    ${FS.pre === "custom" ? `<div class="mixer">${Object.entries(SOUNDS).map(([k, lb]) => `<label><span>${lb}</span><input type="range" min="0" max="1" step="0.05" data-cm="${k}" value="${FS.cm[k] || 0}"></label>`).join("")}</div>` : ""}
    <div><b>Thời lượng</b><div class="chips">${[15, 25, 40, 50, 60, 90].map(m => `<button data-fm="${m}" class="${FS.min === m ? "on" : ""}">${m} phút</button>`).join("")}</div></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn acc" data-act="fsgo">▶ Bắt đầu phiên</button><button class="btn ghost" data-act="fstry">🔈 Nghe thử</button></div></div>`;
  } else if (FS.ph === "run" || FS.ph === "pause") {
    const left = FS.ph === "run" ? (FS.end - Date.now()) / 1000 : FS.left;
    b.innerHTML = `<div class="card frun"><div class="ring big" id="fsr" style="--p:${Math.max(0, left / (FS.min * 60) * 100)}"><b>${mmss(left)}</b></div><div class="fri"><div class="kicker">${PRE[FS.pre][0]}${FS.pre === "lvl" ? " " + FS.lvl : ""}</div><h2>${esc(FS.task || "Phiên tập trung")}</h2>
    <button class="btn acc big2" data-act="fspull">🧠 Vừa bị kéo đi · <span id="fsn">${FS.n}</span></button>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn ghost sm" data-act="fspause">${FS.ph === "run" ? "⏸ Tạm dừng" : "▶ Tiếp tục"}</button><button class="btn ghost sm" data-act="fsend">⏹ Kết thúc sớm</button></div>
    <p class="hint">Bị kéo đi → bấm nút → đọc lại dòng cuối cùng → làm tiếp. Không cần tự trách.</p></div></div>`;
  } else if (FS.ph === "rate") {
    b.innerHTML = `<div class="card"><h3 style="margin-top:0">🎉 Xong phiên ${FS.done} phút</h3><p>Bạn đã bấm “vừa bị kéo đi” <b>${FS.n}</b> lần. Tự chấm mức tập trung của phiên này:</p>
    <div class="stars">${[1, 2, 3, 4, 5].map(i => `<button data-star="${i}" class="${FS.r >= i ? "on" : ""}">★</button>`).join("")}</div>
    <label>Ghi chú (âm nào kéo mình đi? làm được bao nhiêu?) <input id="fsnote" placeholder="tuỳ chọn"></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn acc" data-act="fssave">Lưu phiên</button><button class="btn ghost" data-act="fsskip">Bỏ qua</button></div></div>`;
  } else if (FS.ph === "break") {
    const left = (FS.bend - Date.now()) / 1000;
    b.innerHTML = `<div class="card frun"><div class="ring big" id="fsr" style="--p:${Math.max(0, left / (FS.bmin * 60) * 100)}"><b>${mmss(left)}</b></div><div class="fri"><div class="kicker">☕ Giờ nghỉ</div><h2>Đứng dậy, đi lại, nhìn ra xa</h2><p class="hint">Tránh lướt video ngắn: dễ kéo dài và để lại “cặn chú ý”.</p><button class="btn ghost sm" data-act="fsbx">⏹ Kết thúc nghỉ</button></div></div>`;
  } else if (FS.ph === "saved") {
    b.innerHTML = `<div class="card"><h3 style="margin-top:0">✅ Đã lưu phiên</h3><p>Nghỉ một chút trước phiên tiếp theo?</p><div class="chips"><button data-act="fsbreak" data-m="5">☕ Nghỉ 5 phút</button><button data-act="fsbreak" data-m="10">🚶 Nghỉ 10 phút</button><button data-act="fsnew">▶ Phiên mới</button></div></div>`;
  }
}
let FSI = 0;
function fsTick() {
  clearInterval(FSI); FSI = setInterval(() => {
    if (FS.ph === "run") { const left = (FS.end - Date.now()) / 1000; const r = $("#fsr"); if (r) { r.style.setProperty("--p", Math.max(0, left / (FS.min * 60) * 100)); $("b", r).textContent = mmss(left); } if (left <= 0) { fsStop(true); } }
    else if (FS.ph === "break") { const left = (FS.bend - Date.now()) / 1000; const r = $("#fsr"); if (r) { r.style.setProperty("--p", Math.max(0, left / (FS.bmin * 60) * 100)); $("b", r).textContent = mmss(left); } if (left <= 0) { clearInterval(FSI); chime(); FS.ph = "setup"; toast("Hết giờ nghỉ"); drawFS(); } }
    else clearInterval(FSI);
  }, 250);
}
function fsStart() { FS.task = ($("#fstask") || {}).value || FS.task; fsSave(); FS.n = 0; FS.r = 0; FS.end = Date.now() + FS.min * 60000; FS.t0 = Date.now(); FS.used = 0; FS.ph = "run"; playMix(fsMix()); drawFS(); fsTick(); }
function fsStop(full) { clearInterval(FSI); stopMix(); const used = FS.used + (FS.ph === "run" ? Date.now() - FS.t0 : 0); FS.done = full ? FS.min : Math.max(1, Math.round(used / 60000)); FS.ph = "rate"; chime(); drawFS(); }
function fsPause() { if (FS.ph === "run") { FS.left = (FS.end - Date.now()) / 1000; FS.used += Date.now() - FS.t0; FS.ph = "pause"; stopMix(); clearInterval(FSI); } else if (FS.ph === "pause") { FS.end = Date.now() + FS.left * 1000; FS.t0 = Date.now(); FS.ph = "run"; playMix(fsMix()); fsTick(); } drawFS(); }

/* ================= LỘ TRÌNH ================= */
function renderPlan() {
  const C = PL(), n = nPl(), next = PLAN.findIndex((_, i) => !C.done[i + 1]) + 1, today = C.start ? Math.min(28, Math.max(1, dayNum() - dayNum(new Date(C.start + "T00:00:00")) + 1)) : null;
  return `<div class="view"><div class="kicker">🗓️ Lộ trình</div><h1 style="margin:.2em 0">Lộ trình 4 tuần</h1><p class="lead">Mỗi ngày một nhiệm vụ 10–30 phút. Lỡ một ngày thì làm tiếp ngày sau. Chi tiết từng tuần ở <a href="#/l/17">bài 18</a>.</p>
  <div class="stats"><div><b>${n}/28</b><small>ngày đã xong</small></div><div><b>🔥 ${plStreak()}</b><small>ngày liên tiếp</small></div><div><b>${today ? "Ngày " + today : "—"}</b><small>${C.start ? "kể từ " + new Date(C.start + "T00:00:00").toLocaleDateString("vi-VN") : "chưa bắt đầu"}</small></div><div><b>${next > 0 ? next : "🎉"}</b><small>${next > 0 ? "nhiệm vụ tiếp theo" : "đã hoàn thành!"}</small></div><div><b>${realMax()}/8</b><small>cấp đã mở</small></div></div>
  <div class="bar" style="height:10px;margin:0 0 14px"><i style="width:${n / 28 * 100}%"></i></div>
  ${C.start ? "" : `<div class="card" style="text-align:center"><p style="margin-top:0">Bắt đầu hôm nay? Ngày 1 chỉ mất khoảng 15 phút.</p><button class="btn acc" data-act="plstart">🗓️ Bắt đầu lộ trình</button></div>`}
  ${[0, 1, 2, 3].map(w => `<h3>Tuần ${w + 1} · ${["Đo & dọn môi trường", "Ồn đều & rì rầm", "Ồn ngắt quãng", "Tiếng nói & tổng hợp"][w]}</h3><div class="chgrid">${PLAN.slice(w * 7, w * 7 + 7).map((c, j) => { const d = w * 7 + j + 1, done = !!C.done[d]; return `<div class="chd ${done ? "done" : ""} ${d === next ? "next" : ""}"><div class="chn"><span>Ngày ${d}</span>${d === next ? "<em>👉 tiếp theo</em>" : ""}</div><p>${esc(c[0])}</p><div class="tlinks"><a href="${c[1]}">Mở →</a><button data-act="pldone" data-d="${d}" class="${done ? "okk" : ""}">${done ? "✓ Đã xong" : "Đánh dấu xong"}</button></div></div>`; }).join("")}</div>`).join("")}
  ${C.start ? `<p style="margin-top:14px"><button class="btn sm ghost" data-act="plreset">↺ Làm lại từ đầu</button></p>` : ""}</div>`;
}

/* ================= TIẾN ĐỘ ================= */
let LOGT = "span";
function renderLog() {
  const L = LAB(), F = FOC(), fm = F.reduce((a, f) => a + (f.min || 0), 0), avgR = F.length ? (F.reduce((a, f) => a + (f.r || 0), 0) / F.filter(f => f.r).length || 0) : 0;
  const days = new Set(L.runs.map(r => r.d).concat(F.map(f => f.d))).size;
  return `<div class="view"><div class="kicker">📈 Tiến độ</div><h1 style="margin:.2em 0">Tiến độ & biểu đồ</h1>
  <div class="stats"><div><b>${L.runs.length}</b><small>lượt đo</small></div><div><b>${realMax()}/8</b><small>cấp đã mở</small></div><div><b>${F.length}</b><small>phiên tập trung</small></div><div><b>${fm}</b><small>phút tập trung</small></div><div><b>${days}</b><small>ngày có luyện</small></div></div>
  <h3>Bảng % so với mức nền (tốt nhất mỗi cấp)</h3>
  <div class="tblwrap"><table class="tbl sm heatt"><tr><th>Bài</th><th>Mức nền</th>${LEVELS.slice(1).map(v => `<th title="${esc(v.t)}">${v.ic}${v.n}</th>`).join("")}</tr>
  ${Object.entries(TESTS).map(([k, t]) => { const b = baseline(k, L.runs); return `<tr><td>${t.ic} ${t.t}</td><td>${b ? fmtS(k, b.v) : "—"}</td>${LEVELS.slice(1).map(v => { const rs = L.runs.filter(r => r.t === k && r.l === v.n && r.rel != null); if (!rs.length) return "<td></td>"; const m = Math.max(...rs.map(r => r.rel)); return `<td class="h ${m >= .9 ? "g" : m >= .8 ? "m" : "b"}">${Math.round(m * 100)}%</td>`; }).join("")}</tr>`; }).join("")}</table></div>
  <p class="hint">Xanh: ≥ 90% (tiếng ồn cấp đó gần như không ảnh hưởng) · vàng: 80–89% · đỏ: dưới 80%.</p>
  <h3>Biểu đồ theo bài</h3><div class="chips">${Object.entries(TESTS).map(([k, t]) => `<button data-lt="${k}" class="${LOGT === k ? "on" : ""}">${t.ic} ${t.t}</button>`).join("")}</div><div id="chart">${chart(LOGT, L.runs)}</div>
  <h3>Phiên tập trung</h3>${F.length ? `<p class="hint">Trung bình: ${(F.reduce((a, f) => a + f.n, 0) / F.length).toFixed(1)} lần bị kéo đi mỗi phiên · tự chấm ${avgR ? avgR.toFixed(1) + "/5" : "—"} · trung bình ${(F.reduce((a, f) => a + f.n / Math.max(1, f.min), 0) / F.length * 25).toFixed(1)} lần mỗi 25 phút.</p>` : ""}${focusList(15)}
  <h3>Bắt quả tang tâm trí (bài 1)</h3><p class="hint">${(get("mw", []) || []).length ? (get("mw", []) || []).slice(-10).join(" · ") + " lần / 60 giây" : "Chưa làm."}</p>
  <p style="margin-top:24px"><button class="btn sm ghost" data-act="labreset">🗑️ Xoá toàn bộ dữ liệu phòng luyện & phiên</button></p></div>`;
}
function chart(k, runs) {
  const rs = runs.filter(r => r.t === k); if (!rs.length) return `<p class="hint">Chưa có lượt nào cho bài này. <a href="#/lab">Vào phòng luyện</a></p>`;
  const W = 640, H = 230, pl = 44, pr = 12, pt = 14, pb = 30, ys = rs.map(r => r.s), b = baseline(k, runs);
  let lo = Math.min(...ys, b ? b.v * .85 : Infinity), hi = Math.max(...ys, b ? b.v : 0); if (k !== "flank" && k !== "sub7") { lo = Math.max(0, Math.min(lo, 50)); hi = 100; } else { lo = Math.max(0, lo * .9); hi = hi * 1.1 || 1; }
  const X = i => pl + (rs.length === 1 ? (W - pl - pr) / 2 : i / (rs.length - 1) * (W - pl - pr)), Y = v => pt + (1 - (v - lo) / (hi - lo || 1)) * (H - pt - pb);
  const hue = l => `hsl(${220 - (l - 1) * 30},70%,${l === 1 ? 45 : 50}%)`;
  const grid = [0, .25, .5, .75, 1].map(f => { const v = lo + f * (hi - lo); return `<line x1="${pl}" x2="${W - pr}" y1="${Y(v)}" y2="${Y(v)}" class="gl"/><text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end">${k === "flank" || k === "sub7" ? v.toFixed(0) : Math.round(v)}</text>`; }).join("");
  const line = rs.map((r, i) => `${i ? "L" : "M"}${X(i).toFixed(1)},${Y(r.s).toFixed(1)}`).join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="chartsvg" role="img" aria-label="Điểm ${TESTS[k].t} theo từng lượt">${grid}
  ${b ? `<line x1="${pl}" x2="${W - pr}" y1="${Y(b.v)}" y2="${Y(b.v)}" class="bl"/><text x="${W - pr}" y="${Y(b.v) - 5}" text-anchor="end" class="blt">mức nền</text><line x1="${pl}" x2="${W - pr}" y1="${Y(b.v * .9)}" y2="${Y(b.v * .9)}" class="bl9"/><text x="${W - pr}" y="${Y(b.v * .9) + 13}" text-anchor="end" class="blt">90%</text>` : ""}
  <path d="${line}" class="ln"/>${rs.map((r, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(r.s).toFixed(1)}" r="5" fill="${hue(r.l)}"><title>${fmtDay(r.d)} · cấp ${r.l} · ${fmtS(k, r.s)}${r.rel != null ? " · " + Math.round(r.rel * 100) + "% mức nền" : ""}</title></circle>`).join("")}
  <text x="${pl}" y="${H - 8}">lượt 1</text><text x="${W - pr}" y="${H - 8}" text-anchor="end">lượt ${rs.length}</text></svg>
  <div class="lgd">${[...new Set(rs.map(r => r.l))].sort().map(l => `<span><i style="background:${hue(l)}"></i>Cấp ${l}</span>`).join("")} · đơn vị: ${TESTS[k].unit}</div>`;
}

/* ================= điều hướng ================= */
function route() {
  QZ = null; MW = null; BR = null; SP = null; SW = null; clearWidgets(); if (T) tclose(); stopMix();
  if (FS.ph === "run") { FS.left = (FS.end - Date.now()) / 1000; FS.used += Date.now() - FS.t0; FS.ph = "pause"; clearInterval(FSI); }
  const parts = (location.hash || "#/").slice(2).split("/"), r = parts[0] || "", a = decodeURIComponent(parts[1] || "");
  const v = $("#view"); $("#side").classList.remove("open"); setNav(r === "l" ? "l" : r);
  let cur = null, title = "Tập trung giữa tiếng ồn";
  if (r === "l" && LESSONS.some(l => String(l.id) === a)) { cur = +a; v.innerHTML = renderLesson(cur); initWidgets(v); startQuiz(cur); title = `Bài ${cur + 1}. ${LESSONS[cur].t} – Tập trung giữa tiếng ồn`; }
  else if (r === "lab") { cur = "lab"; v.innerHTML = renderLab(); title = "Phòng luyện – Tập trung giữa tiếng ồn"; }
  else if (r === "mix") { cur = "mix"; v.innerHTML = renderMix(); drawFS(); title = "Phiên tập trung – Tập trung giữa tiếng ồn"; }
  else if (r === "plan") { cur = "plan"; v.innerHTML = renderPlan(); title = "Lộ trình 4 tuần – Tập trung giữa tiếng ồn"; }
  else if (r === "log") { cur = "log"; v.innerHTML = renderLog(); title = "Tiến độ – Tập trung giữa tiếng ồn"; }
  else { v.innerHTML = renderHome(); }
  document.title = title; renderSide(cur); window.scrollTo(0, 0);
}
const rerender = () => { const y = scrollY; route(); scrollTo(0, y); };
document.addEventListener("click", e => {
  const a = e.target.closest("[data-act]");
  if (a) {
    const act = a.dataset.act;
    if (act === "menu") $("#side").classList.toggle("open");
    if (act === "theme") setTheme(!document.body.classList.contains("dark"));
    if (act === "requiz") { startQuiz(QZ.id); $("#qbox").scrollIntoView({ behavior: RM ? "auto" : "smooth" }); }
    if (act === "ack") { put("ack", true); const n = a.closest(".note"); if (n) n.remove(); }
    if (act === "mwgo") mwStart();
    if (act === "mwhit" && MW) { MW.n++; $("#mwn").textContent = MW.n; }
    if (act === "ise") iseDemo(+a.dataset.k);
    if (act === "isestop") { stopMix(); $$("[data-act=ncol]").forEach(b => b.classList.remove("on")); }
    if (act === "ncol") colorDemo(a.dataset.k);
    if (act === "spgo") { SP = { len: 4, fail: 0, best: 0 }; spNext(); }
    if (act === "swgo") swRound(+a.dataset.r);
    if (act === "brgo") brStart();
    if (act === "iiex") { const x = II_EX[+a.dataset.i]; $("#iiif").value = x[0]; $("#iithen").value = x[1]; }
    if (act === "iiadd") { const i = $("#iiif").value.trim(), t = $("#iithen").value.trim(); if (!i || !t) return toast("Điền cả hai ô Nếu và thì"); const L = get("ii", []); L.push([i, t]); put("ii", L.slice(-20)); $("#iiif").value = $("#iithen").value = ""; drawII(); }
    if (act === "iidel") { const L = get("ii", []); L.splice(+a.dataset.i, 1); put("ii", L); drawII(); }
    if (act === "iicopy") copyText(get("ii", []).map(x => `Nếu ${x[0]}, thì mình sẽ ${x[1]}.`).join("\n"), a);
    if (act === "mecopy") copyText(meText(), a);
    if (act === "meprint") { const w = window.open("", "_blank"); if (!w) return toast("Trình duyệt chặn cửa sổ in"); w.document.write(`<meta charset="utf-8"><title>Kế hoạch tập trung</title><pre style="font:15px/1.6 system-ui;white-space:pre-wrap;max-width:720px;margin:30px auto">${esc(meText())}</pre>`); w.document.close(); w.focus(); w.print(); }
    if (act === "meex") { put("me", Object.assign({}, ME_EX)); $$("[data-me]").forEach(t => t.value = ME_EX[t.dataset.me] || ""); drawMe(); }
    if (act === "my") { const i = +a.dataset.i, v = a.dataset.v === "1", m = MYTHS[i], box = $("#my" + i); if (box.dataset.done) return; box.dataset.done = v === m[1] ? "1" : "0"; box.classList.add(v === m[1] ? "ok" : "no"); $(".myr", box).innerHTML = `<b>${m[1] ? "✅ Sự thật." : "❌ Lầm tưởng."}</b> ${esc(m[2])}`;
      const ds = $$(".myth[data-done]"); $("#myscore").textContent = `Đúng ${ds.filter(d => d.dataset.done === "1").length}/${ds.length}`; }
    if (act === "lvprev") levelPreview();
    if (act === "tgo") startTest(a.dataset.t);
    if (act === "trun") trun();
    if (act === "tabort") { tclose(); rerender(); }
    if (act === "golv") { put("lsel", +a.dataset.l); tclose(); rerender(); }
    if (act === "tbase") { const k = T.k; tclose(); put("lsel", 1); rerender(); startTest(k); }
    if (act === "tagain") { const k = T.k; tclose(); startTest(k); }
    if (act === "sarthit") sartHit();
    if (act === "s7ok") s7ok();
    if (act === "rdq") rdQ();
    if (act === "fsgo") fsStart();
    if (act === "fstry") { FS.task = ($("#fstask") || {}).value || FS.task; if (playMix(fsMix())) { toast("Đang phát thử 8 giây"); clearTimeout(levelPreview.t); levelPreview.t = setTimeout(() => { if (FS.ph !== "run") stopMix(); }, 8000); } }
    if (act === "fspull" && FS.ph === "run") { FS.n++; $("#fsn").textContent = FS.n; a.classList.add("pulse"); setTimeout(() => a.classList.remove("pulse"), 400); }
    if (act === "fspause") fsPause();
    if (act === "fsend") fsStop(false);
    if (act === "fssave" || act === "fsskip") { if (act === "fssave") { const F = FOC(); F.push({ d: dayNum(), min: FS.done, p: PRE[FS.pre][0] + (FS.pre === "lvl" ? " " + FS.lvl : ""), task: FS.task, n: FS.n, r: FS.r || 0, note: ($("#fsnote") || {}).value || "" }); put("focus", F.slice(-300)); renderSide("mix"); } FS.ph = act === "fssave" ? "saved" : "setup"; if (act === "fssave") $("#view").innerHTML = renderMix(); drawFS(); }
    if (act === "fsbreak") { FS.bmin = +a.dataset.m; FS.bend = Date.now() + FS.bmin * 60000; FS.ph = "break"; drawFS(); fsTick(); }
    if (act === "fsbx") { clearInterval(FSI); FS.ph = "setup"; drawFS(); }
    if (act === "fsnew") { FS.ph = "setup"; drawFS(); }
    if (act === "plstart") { const C = PL(); const d = new Date(); C.start = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); put("plan", C); rerender(); }
    if (act === "pldone") { const C = PL(), d = +a.dataset.d; if (C.done[d]) delete C.done[d]; else { C.done[d] = dayNum(); if (!C.start) { const t = new Date(); C.start = new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 10); } } put("plan", C); if (Object.keys(C.done).length === 28) confetti(); else if (C.done[d]) toast("Tuyệt! 🔥 " + plStreak() + " ngày liên tiếp"); rerender(); }
    if (act === "plreset") { if (sure(a, "Bấm lần nữa để xoá tiến độ lộ trình")) { put("plan", { start: "", done: {} }); rerender(); } }
    if (act === "labreset") { if (sure(a, "Bấm lần nữa: xoá mọi lượt đo và phiên tập trung")) { put("lab", { runs: [], free: false }); put("focus", []); put("lsel", 1); rerender(); } }
    return;
  }
  const lv = e.target.closest("[data-lv]"); if (lv && !lv.disabled) { put("lsel", +lv.dataset.lv); stopMix(); rerender(); return; }
  const fp = e.target.closest("[data-fp]"); if (fp) { FS.task = ($("#fstask") || {}).value || FS.task; FS.pre = fp.dataset.fp; fsSave(); stopMix(); drawFS(); return; }
  const fl2 = e.target.closest("[data-fl2]"); if (fl2) { FS.task = ($("#fstask") || {}).value || FS.task; FS.lvl = +fl2.dataset.fl2; fsSave(); drawFS(); return; }
  const fm = e.target.closest("[data-fm]"); if (fm) { FS.task = ($("#fstask") || {}).value || FS.task; FS.min = +fm.dataset.fm; fsSave(); drawFS(); return; }
  const st = e.target.closest("[data-star]"); if (st) { FS.r = +st.dataset.star; $$("[data-star]").forEach(b => b.classList.toggle("on", +b.dataset.star <= FS.r)); return; }
  const lt = e.target.closest("[data-lt]"); if (lt) { LOGT = lt.dataset.lt; $$("[data-lt]").forEach(b => b.classList.toggle("on", b === lt)); $("#chart").innerHTML = chart(LOGT, LAB().runs); return; }
  const pd = e.target.closest("[data-pad]"); if (pd) { if (pd.dataset.pad === "sp") spKey(pd.dataset.d); else tPad(pd.dataset.d); return; }
  const fb = e.target.closest("[data-fl]"); if (fb) return flResp(fb.dataset.fl);
  const rq = e.target.closest("[data-rq]"); if (rq && T) return rdAns(+rq.dataset.rq, +rq.dataset.o, rq);
  const sw = e.target.closest("[data-sw]"); if (sw) return swHit(sw.dataset.sw, sw);
  const o = e.target.closest(".opt[data-q]"); if (o) return answer(+o.dataset.q, +o.dataset.o);
});
document.addEventListener("pointerdown", e => { if (T && T.k === "sart" && e.target.closest(".sart")) { e.preventDefault(); sartHit(); } });
document.addEventListener("keydown", e => {
  const inField = /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "");
  if (T && T.ph === "run") {
    if (T.k === "sart" && (e.code === "Space" || e.key === " ")) { e.preventDefault(); sartHit(); }
    if (T.k === "flank") { if (e.key === "ArrowLeft" || e.key === "f" || e.key === "F") { e.preventDefault(); flResp("L"); } if (e.key === "ArrowRight" || e.key === "j" || e.key === "J") { e.preventDefault(); flResp("R"); } }
    if (T.k === "sub7" && e.key === "Enter") { e.preventDefault(); s7ok(); }
    if (T.k === "span" && T.d.ask) { if (/^[1-9]$/.test(e.key)) tPad(e.key); if (e.key === "Backspace") tPad("back"); }
    return;
  }
  if (T && T.ph === "intro" && e.key === "Enter") { e.preventDefault(); return trun(); }
  if (T && e.key === "Escape") { tclose(); return rerender(); }
  if (inField) { if (e.target.id === "iithen" && e.key === "Enter") $("[data-act=iiadd]").click(); return; }
  if (SP && SP.ask) { if (/^[1-9]$/.test(e.key)) spKey(e.key); if (e.key === "Backspace") spKey("back"); }
  if (MW && (e.code === "Space" || e.key === " ")) { e.preventDefault(); MW.n++; $("#mwn").textContent = MW.n; }
  if (FS.ph === "run" && (e.code === "Space" || e.key === " ") && $("#fsn")) { e.preventDefault(); FS.n++; $("#fsn").textContent = FS.n; }
});
document.addEventListener("input", e => {
  const t = e.target;
  if (t.id === "vol") { setVol(+t.value); $("#volv").textContent = Math.round(+t.value * 100) + "%"; if (AU.speech) AU.speech = AU.speech; }
  if (t.dataset.au != null) { const S = get("audit", {}); S[t.dataset.au] = t.checked; put("audit", S); drawAudit(); }
  if (t.dataset.me) { const M = get("me", {}); M[t.dataset.me] = t.value; put("me", M); drawMe(); }
  if (t.id === "wake") drawSleep();
  if (t.dataset.cm) { FS.cm[t.dataset.cm] = +t.value; fsSave(); clearTimeout(drawFS.t); drawFS.t = setTimeout(() => { if (AU.mix && FS.pre === "custom") playMix(fsMix()); }, 300); }
  if (t.id === "fstask") { FS.task = t.value; fsSave(); }
});
document.addEventListener("change", e => { if (e.target.id === "free") { const L = LAB(); L.free = e.target.checked; put("lab", L); rerender(); } });
function setTheme(d) { document.body.classList.toggle("dark", d); $("#themeBtn").textContent = d ? "☀️" : "🌙"; put("dark", d); const m = $(".side .mtools [data-act=theme]"); if (m) m.textContent = d ? "☀️ Sáng" : "🌙 Tối"; }
setTheme(get("dark", false));
window.addEventListener("hashchange", route);
window.addEventListener("storage", e => { if (e.key && e.key.startsWith(P)) QS = get("quiz", {}); });
document.addEventListener("visibilitychange", () => { if (document.hidden && T && T.ph === "run") { tclose(); toast("Đã dừng bài đo vì bạn rời tab"); rerender(); } });
route();
