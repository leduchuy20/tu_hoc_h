/* ================= 🗣️ LUYỆN NÓI (#/noi) — trình độ A1 → A2 =================
   Trang: #/noi (tổng quan) · #/noi/nhai (nghe – nhại câu Oxford 5000 A1–A2 / câu ví dụ trong sổ) · #/noi/mau[/chủ đề] (mẫu câu)
          #/noi/ai[/tình huống] (hội thoại với AI) · #/noi/1phut (nói 1 phút + AI nhận xét) · #/noi/am[/nhóm] (âm khó).
   Kiểu thẻ “🗣️ Nói từ” trong lượt ôn SRS + trang Luyện nằm ở stv_luyen.js (dùng srListen + spJudge ở đây).
   Nhận giọng nói: Web Speech API (Chrome / Edge, cần mạng — âm thanh gửi tới máy chủ Google). Không có thì cho gõ tay.
   Lưu: stv:noi = { sh: {n, sum, pos: {A1: [đoạn, câu]}, hist}, pat: {chủ đề: {i: điểm}}, pron: {nhóm: %}, ai: [phiên], mono: [bài nói], days: {ngày: số lượt} }
   Dữ liệu: TOPICS / ROLES / PRON (stv_noi_data.js), SHADOW (build.py chèn: [[đoạn, cấp, tên, [[en, vi]…]]…]). Build nối: app + luyen + noi_data + SHADOW + noi + add. */
const SRC = window.SpeechRecognition || window.webkitSpeechRecognition || null;
function noiGet() { return Object.assign({ sh: { n: 0, sum: 0, pos: {}, hist: [] }, pat: {}, pron: {}, ai: [], mono: [], days: {} }, get("noi", {})); }
function noiPut(o, act) {   // act: ghi nhận một lượt luyện hôm nay
  if (act) { const d = today(); o.days[d] = (o.days[d] || 0) + 1; Object.keys(o.days).forEach(k => { if (+k < d - 60) delete o.days[k]; }); }
  put("noi", o);
}

/* ---------- chuẩn hoá & chấm câu nói ---------- */
const NUMW = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
function numWords(n) {
  n = +n; if (!Number.isFinite(n) || n < 0) return String(n);
  if (n < 20) return NUMW[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? " " + NUMW[n % 10] : "");
  if (n < 1000) return NUMW[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + numWords(n % 100) : "");
  if (n < 10000) return numWords(Math.floor(n / 1000)) + " thousand" + (n % 1000 ? " " + numWords(n % 1000) : "");
  return String(n);
}
const CONTR = [[/\bcan't\b/g, "can not"], [/\bcannot\b/g, "can not"], [/\bwon't\b/g, "will not"], [/\bain't\b/g, "is not"], [/n't\b/g, " not"], [/'re\b/g, " are"], [/'ve\b/g, " have"],
  [/'ll\b/g, " will"], [/'d\b/g, " would"], [/\bi'm\b/g, "i am"], [/\blet's\b/g, "let us"], [/\b(it|that|what|there|here|he|she|who|where|how|this)'s\b/g, "$1 is"]];
function amer(w) {   // chính tả Anh → Mỹ (nhận giọng nói en-US viết kiểu Mỹ); áp cho cả câu mẫu lẫn câu nghe được nên chỉ cần nhất quán
  if (w.length < 5) return w;
  return w.replace(/our/g, "or").replace(/([^aeiou])re$/, "$1er").replace(/is(e|es|ed|ing|ation)$/, "iz$1").replace(/ys(e|es|ed|ing)$/, "yz$1")
    .replace(/ll(ed|ing|er)$/, "l$1").replace(/ogue$/, "og").replace(/^grey/, "gray").replace(/amme$/, "am");
}
function spTok(t) {   // câu → mảng từ đã chuẩn hoá
  t = String(t || "").toLowerCase().replace(/[’‘`´]/g, "'").replace(/(\d+)(st|nd|rd|th)\b/g, "$1").replace(/\d+/g, m => " " + numWords(m) + " ");
  CONTR.forEach(([r, s]) => { t = t.replace(r, s); });
  return t.replace(/'s\b/g, "s").replace(/'/g, "").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean).map(amer);
}
function lcsPairs(a, b) {   // căn hai dãy từ: trả về tập chỉ số của a có cặp trong b
  const n = a.length, m = b.length, D = Array.from({ length: n + 1 }, () => new Int16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = a[i] === b[j] ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
  const ok = new Set(); let i = 0, j = 0;
  while (i < n && j < m) { if (a[i] === b[j]) { ok.add(i); i++; j++; } else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
  return ok;
}
// Chấm câu nhại: từng chữ của câu mẫu được nghe ra chưa. Trả về { sc: 0–100, words: [[chữ hiển thị, 1 đúng | 0 thiếu | .5 thiếu một phần]] }
function spScore(target, heard) {
  const disp = String(target).split(/\s+/).filter(Boolean), flat = [], owner = [];
  disp.forEach((w, k) => spTok(w).forEach(t => { flat.push(t); owner.push(k); }));
  const ok = lcsPairs(flat, spTok(heard)), per = disp.map(() => [0, 0]);
  flat.forEach((t, i) => { per[owner[i]][1]++; if (ok.has(i)) per[owner[i]][0]++; });
  return { sc: flat.length ? Math.round(ok.size / flat.length * 100) : 0, words: disp.map((w, k) => [w, !per[k][1] ? 1 : per[k][0] / per[k][1]]) };
}
function spBest(target, alts) { let best = null; (alts || []).forEach(a => { const r = spScore(target, a); r.heard = a; if (!best || r.sc > best.sc) best = r; }); return best || Object.assign(spScore(target, ""), { heard: "" }); }
function spColor(r) {   // câu mẫu tô màu theo kết quả
  return r.words.map(([w, v]) => `<span class="${v >= 1 ? "w-ok" : v > 0 ? "w-half" : "w-miss"}">${esc(w)}</span>`).join(" ");
}
const scLabel = sc => sc >= 90 ? ["🎉 Tuyệt!", "ok"] : sc >= 70 ? ["👍 Khá tốt", "mid"] : ["💪 Thử lại nhé", "low"];

/* ---------- nhận giọng nói ---------- */
let SR = null;   // phiên đang nghe: { rec, key, btn, stop, cont }
function micHTML(key, label) {
  if (!SRC) return `<div class="nomic"><input class="typed" data-typed="${esc(key)}" placeholder="Trình duyệt này không nhận giọng nói — gõ câu bạn vừa nói…" autocomplete="off"><button class="btn sm" data-act="typed" data-k="${esc(key)}">Xong</button></div>`;
  return `<button class="mic" data-act="mic" data-k="${esc(key)}"><span class="mi">🎤</span><span class="ml">${label || "Bấm rồi nói"}</span></button>`;
}
function srStop() { if (SR) { SR.stopped = true; try { SR.rec.stop(); } catch (e) {} } }
// Bắt đầu nghe; cont = nói dài (tự bật lại khi trình duyệt ngắt vì im lặng, tới khi bấm dừng / hết giờ). onText(chữ tạm) · onEnd({ text, alts, err })
function srListen(key, btn, o = {}) {
  if (!SRC) return;
  if (SR) { const same = SR.key === key; srStop(); if (same) return; }
  try { speechSynthesis.cancel(); } catch (e) {}
  const rec = new SRC(); rec.lang = "en-US"; rec.interimResults = true; rec.maxAlternatives = o.cont ? 1 : 4; rec.continuous = !!o.cont;
  const S = SR = { rec, key, btn, fin: [], alts: null, err: "", stopped: false, cont: !!o.cont };
  const set = on => { if (btn && btn.isConnected) { btn.classList.toggle("on", on); const l = btn.querySelector(".ml"); if (l) l.textContent = on ? (o.cont ? "● Đang nghe… bấm để dừng" : "● Đang nghe…") : (o.label || "Bấm rồi nói"); } };
  rec.onresult = e => {
    let it = "";
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const r = e.results[i];
      if (r.isFinal) { S.fin.push(r[0].transcript.trim()); if (!o.cont) S.alts = Array.from(r).map(a => a.transcript.trim()); }
      else it += r[0].transcript;
    }
    if (o.onText) o.onText((S.fin.join(" ") + " " + it).trim());
  };
  rec.onerror = e => { S.err = e.error || "error"; };
  rec.onend = () => {
    if (S.cont && !S.stopped && !S.err && (!o.until || Date.now() < o.until)) { try { rec.start(); return; } catch (e) {} }
    if (SR === S) SR = null; set(false);
    const text = S.fin.join(" ").trim();
    if (o.onEnd) o.onEnd({ text, alts: S.alts && S.alts.length ? S.alts : [text], err: S.err === "no-speech" && !text ? "Không nghe thấy gì — nói to và gần micro hơn" : S.err === "not-allowed" ? "Trình duyệt chặn micro — bấm biểu tượng 🔒 / 🎤 trên thanh địa chỉ để cho phép" : S.err === "network" ? "Nhận giọng nói cần mạng" : "" });
  };
  try { rec.start(); set(true); } catch (e) { SR = null; toast("Không bật được micro"); }
  return S;
}
const NOIH = {};   // xử lý khi nghe xong, theo tiền tố khoá: sh, pat, pron, ai, mono, card

/* ---------- khung trang ---------- */
const NTABS = [["", "🗣️ Tổng quan"], ["nhai", "🔁 Nghe – nhại"], ["mau", "🧩 Mẫu câu"], ["ai", "💬 Trò chuyện AI"], ["1phut", "⏱️ Nói 1 phút"], ["am", "👄 Âm khó"]];
function viewNoi(b, c) {
  srStop();
  const t = NTABS.some(x => x[0] === b) ? b : "";
  const body = t === "nhai" ? viewShadow(c) : t === "mau" ? viewPat(c) : t === "ai" ? viewRole(c) : t === "1phut" ? viewMono() : t === "am" ? viewPron(c) : viewNoiHome();
  return `<div class="view noi"><div class="kicker">🗣️ Luyện nói tiếng Anh · A1 → A2</div><h1 style="font-size:32px;margin-bottom:10px">Luyện nói</h1>
    <div class="tabs ly-tabs noi-tabs">${NTABS.map(([k, l]) => `<a class="tab ${t === k ? "on" : ""}" href="#/noi${k ? "/" + k : ""}">${l}</a>`).join("")}</div>
    ${SRC ? "" : `<p class="note warn" style="margin-top:12px">Trình duyệt này không có tính năng nhận giọng nói. Hãy mở Sổ từ vựng bằng <b>Chrome</b> hoặc <b>Edge</b> (có mạng). Tạm thời bạn có thể nói rồi gõ lại câu vừa nói.</p>`}
    <div style="margin-top:16px">${body}</div></div>`;
}
function viewNoiHome() {
  const o = noiGet(), d = today(), week = Object.keys(o.days).filter(k => +k > d - 7).length;
  const patDone = Object.values(o.pat).reduce((a, t) => a + Object.values(t).filter(v => v >= 80).length, 0), patAll = TOPICS.reduce((a, t) => a + t.p.length, 0);
  const pr = PRON.filter(g => (o.pron[g.id] || 0) >= 80).length, lastMono = o.mono[0];
  const cards = [
    ["nhai", "🔁", "Nghe – nhại", "Nghe một câu rồi nói theo ngay. Máy tô màu chữ bạn nói đúng / thiếu.", o.sh.n ? `${o.sh.n} câu · trung bình ${Math.round(o.sh.sum / o.sh.n)}%` : "Chưa luyện"],
    ["mau", "🧩", "Mẫu câu theo chủ đề", "20 chủ đề đời thường × 8 mẫu câu. Nói mẫu câu với thông tin của chính bạn.", `${patDone}/${patAll} mẫu câu đạt`],
    ["ai", "💬", "Trò chuyện với AI", "12 tình huống: gọi đồ uống, hỏi đường, làm quen… AI đóng vai, sửa lỗi cuối buổi.", o.ai.length ? `${o.ai.length} cuộc trò chuyện` : "Chưa trò chuyện"],
    ["1phut", "⏱️", "Nói 1 phút", "Nói liền về một chủ đề có gợi ý. Đếm số từ / phút, AI nhận xét và nói lại hay hơn.", lastMono ? `Lần gần nhất: ${lastMono.wpm} từ / phút` : "Chưa có bài nói"],
    ["am", "👄", "Âm khó", "11 nhóm âm người Việt hay nói sai: âm cuối, th, sh, i dài – ngắn…", `${pr}/${PRON.length} nhóm đạt ≥ 80%`]];
  return `<div class="card" style="padding:20px 22px"><b>Mỗi ngày 15–20 phút</b> <span class="muted">· tuần này đã luyện ${week}/7 ngày</span>
      <ol class="noi-plan"><li><b>5 phút nghe – nhại</b>: 5–8 câu, nói tới khi đạt từ 90% trở lên.</li><li><b>5 phút mẫu câu</b>: một chủ đề, nói mỗi mẫu bằng thông tin thật của bạn.</li><li><b>5–10 phút</b> trò chuyện với AI hoặc nói 1 phút. Cuối tuần: luyện một nhóm âm khó.</li></ol>
      <p class="muted" style="margin:6px 0 0;font-size:13.5px">Máy chỉ cho biết nó <b>nghe ra chữ gì</b> (không chấm phát âm từng âm như app chuyên). Máy nghe ra đúng chữ thì người bản xứ cũng hiểu bạn. Trong lượt ôn SRS có thêm kiểu thẻ <b>🗣️ Nói từ</b> (chọn ở trang Tổng quan → Kiểu thẻ khi ôn).</p></div>
    <div class="noi-cards">${cards.map(([k, ic, t, d2, s]) => `<a class="card noi-card" href="#/noi/${k}"><div class="ni">${ic}</div><div><h3>${t}</h3><p>${d2}</p><span class="ns">${s}</span></div></a>`).join("")}</div>`;
}

/* ================= 🔁 NGHE – NHẠI ================= */
const SH = { src: "A1", hide: false, q: null, i: 0 };
function shList(src) {
  if (src === "so") {   // câu ví dụ AI của từ đã học / đến hạn trong sổ
    const ws = shuffle(WORDS.filter(w => SRS[w.k] && w.x && w.x.ai && (w.x.ai.examples || []).length)).slice(0, 30);
    return ws.map(w => { const e = w.x.ai.examples[0]; return { en: e.en, vi: e.vi, from: "📒 " + w.w, k: w.k }; }).filter(x => x.en.split(" ").length <= 18);
  }
  const o = noiGet(), ps = SHADOW.filter(p => p[1] === src);
  if (!ps.length) return [];
  let [pi, si] = (o.sh.pos[src] || [0, 0]); if (!ps[pi]) { pi = 0; si = 0; }
  const out = [];
  for (let a = pi; a < ps.length && out.length < 40; a++) ps[a][3].forEach((s, j) => { if ((a > pi || j >= si) && s[0].split(" ").length <= 20) out.push({ en: s[0], vi: s[1], from: `Đoạn ${ps[a][0]} · ${ps[a][2]}`, p: a, j }); });
  return out;
}
function viewShadow() {
  if (!SH.q || SH.q.src !== SH.src) { SH.q = { src: SH.src, list: shList(SH.src) }; SH.i = 0; }
  const L = SH.q.list, s = L[SH.i];
  const seg = `<div class="seg" data-sh="src">${[["A1", "Oxford A1"], ["A2", "Oxford A2"], ["so", "📒 Câu ví dụ trong sổ"]].map(([v, l]) => `<button class="${SH.src === v ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}</div>`;
  if (!s) return `<div class="card" style="padding:20px">${seg}<p class="muted">${SH.src === "so" ? "Chưa có câu ví dụ: hãy học vài từ đã bổ sung AI trong sổ trước." : "Bạn đã nhại hết các câu ở cấp này 🎉 — chuyển sang cấp khác."}</p></div>`;
  return `<div class="card shd" style="padding:22px">
    <div class="row" style="justify-content:space-between;align-items:center;gap:8px">${seg}<label class="muted" style="font-size:13.5px"><input type="checkbox" data-sh="hide" ${SH.hide ? "checked" : ""}> Ẩn chữ (chỉ nghe)</label></div>
    <div class="muted" style="font-size:13px;margin-top:12px">${esc(s.from)} · câu ${SH.i + 1}/${L.length}</div>
    <div class="sh-en ${SH.hide ? "hid" : ""}" id="shEn">${esc(s.en)}</div>
    <div class="muted sh-vi">${esc(s.vi)}</div>
    <div class="row" style="margin-top:14px;align-items:center"><button class="btn" data-act="shsay">🔊 Nghe</button><button class="btn ghost" data-act="shslow">🐢 Chậm</button>${micHTML("sh")}</div>
    <div id="shOut" class="sh-out"></div>
    <div class="row" style="margin-top:14px"><button class="btn ghost sm" data-act="shprev" ${SH.i ? "" : "disabled"}>← Câu trước</button><button class="btn sm" data-act="shnext">Câu tiếp →</button></div>
  </div>
  <p class="muted" style="font-size:13.5px">Cách nhại: nghe 1–2 lần, rồi nói <b>cùng tốc độ và ngữ điệu</b>, như đang đóng vai người nói. Chữ <span class="w-miss">gạch đỏ</span> là chữ máy không nghe ra — thường do thiếu âm cuối hoặc nói lướt.</p>`;
}
NOIH.sh = r => {
  const s = SH.q && SH.q.list[SH.i], out = $("#shOut"); if (!s || !out) return;
  if (r.err) { out.innerHTML = `<p class="note warn">${esc(r.err)}</p>`; return; }
  const b = spBest(s.en, r.alts), [lab, cls] = scLabel(b.sc), o = noiGet();
  s.best = Math.max(s.best || 0, b.sc);
  if (!s.counted) { s.counted = true; o.sh.n++; o.sh.sum += b.sc; } else { o.sh.sum += Math.max(0, b.sc - (s.prev || 0)); }
  s.prev = Math.max(s.prev || 0, b.sc);
  if (s.p != null) o.sh.pos[SH.src] = [s.p, s.j + 1];
  o.sh.hist.unshift({ t: Date.now(), s: s.en.slice(0, 80), sc: b.sc }); o.sh.hist = o.sh.hist.slice(0, 30); noiPut(o, 1);
  $("#shEn").classList.remove("hid");
  out.innerHTML = `<div class="sc ${cls}"><b>${b.sc}%</b> ${lab}</div><div class="sh-col">${spColor(b)}</div><div class="muted" style="font-size:13.5px;margin-top:4px">Máy nghe được: “${esc(b.heard || "…")}”</div>`;
  if (b.sc >= 90) confetti();
};

/* ================= 🧩 MẪU CÂU ================= */
function patFixed(frame) {   // phần cố định của khung câu: bỏ ___, (s), từ hai bên dấu “/”, phần hỏi trước “—”
  let f = frame.includes("—") ? frame.split("—").pop() : frame;
  f = f.replace(/\([^)]*\)/g, " ").replace(/\S+\s*\/\s*\S+/g, " ").replace(/_+/g, " ");
  return spTok(f);
}
function viewPat(id) {
  const o = noiGet();
  if (!id || !TOPICS.find(t => t.id === id)) return `<p class="muted" style="margin-top:0">Chọn một chủ đề. Mỗi mẫu câu: nghe câu mẫu, rồi nói <b>bằng thông tin của chính bạn</b> (thay chỗ ___). Đạt khi máy nghe ra đủ phần khung câu.</p>
    <div class="pat-grid">${TOPICS.map(t => { const d = Object.values(o.pat[t.id] || {}).filter(v => v >= 80).length;
      return `<a class="card pat-t" href="#/noi/mau/${t.id}"><span class="pi">${t.icon}</span><b>${esc(t.t)}</b><span class="muted">${esc(t.e)}</span><span class="pp"><i style="width:${d / t.p.length * 100}%"></i></span><span class="muted" style="font-size:12.5px">${d}/${t.p.length} đạt</span></a>`; }).join("")}</div>`;
  const t = TOPICS.find(x => x.id === id), sc = o.pat[id] || {};
  return `<p style="margin-top:0"><a href="#/noi/mau">← Tất cả chủ đề</a></p><h2 style="margin:4px 0 2px">${t.icon} ${esc(t.t)} <span class="muted" style="font-size:16px;font-weight:600">· ${esc(t.e)}</span></h2>
    <p class="muted" style="margin:0 0 12px">Nói câu của bạn theo khung. Bí thì bấm 🔊 nghe câu mẫu trước.</p>
    <div class="pat-list">${t.p.map(([f, ex, vi], i) => `<div class="card pat-row" id="pat${i}">
      <div class="pf">${esc(f).replace(/_{2,}/g, '<span class="slot">___</span>')} ${sc[i] >= 80 ? '<span class="ok-tag">✓ đạt</span>' : ""}</div>
      <div class="muted" style="font-size:14px">${esc(vi)}</div>
      <div class="pe muted">Ví dụ: <i>${esc(ex)}</i> ${sayBtn(ex)}</div>
      <div class="row" style="margin-top:8px;align-items:center">${micHTML("pat:" + id + ":" + i, "Nói câu của bạn")}</div><div class="pat-out" id="patOut${i}"></div></div>`).join("")}</div>
    <div class="card" style="padding:16px 18px;margin-top:14px"><b>Xong chủ đề?</b> <span class="muted">Thử nói liền 1 phút về “${esc(t.t)}”:</span> <a class="btn sm" href="#/noi/1phut" data-mono="${t.id}">⏱️ Nói 1 phút về chủ đề này</a></div>`;
}
NOIH.pat = (r, key) => {
  const [, id, i] = key.split(":"), t = TOPICS.find(x => x.id === id), out = $("#patOut" + i); if (!t || !out) return;
  if (r.err) { out.innerHTML = `<p class="note warn">${esc(r.err)}</p>`; return; }
  const fx = patFixed(t.p[+i][0]);
  let best = null; r.alts.forEach(a => { const h = spTok(a), m = lcsPairs(fx, h), s = fx.length ? Math.round(m.size / fx.length * 100) : 100, extra = h.length - m.size; if (!best || s > best.s) best = { s, a, extra, m }; });
  const filled = !/_{2,}/.test(t.p[+i][0]) || best.extra > 0, pass = best.s >= 80 && filled, o = noiGet();
  o.pat[id] = o.pat[id] || {}; o.pat[id][i] = Math.max(o.pat[id][i] || 0, pass ? best.s : Math.min(best.s, 79)); noiPut(o, 1);
  const miss = fx.filter((w, k) => !best.m.has(k));
  out.innerHTML = `<div class="sc ${pass ? "ok" : "low"}"><b>${pass ? "✓ Đạt" : "Chưa đạt"}</b> · khung câu ${best.s}%</div><div>Bạn nói: “${esc(best.a || "…")}”</div>
    ${!pass && miss.length ? `<div class="muted" style="font-size:13.5px">Máy chưa nghe ra: <b>${esc(miss.join(", "))}</b></div>` : ""}${!filled ? `<div class="muted" style="font-size:13.5px">Hãy điền thông tin của bạn vào chỗ ___.</div>` : ""}`;
  if (pass && !$("#pat" + i + " .ok-tag")) $("#pat" + i + " .pf").insertAdjacentHTML("beforeend", ' <span class="ok-tag">✓ đạt</span>');
};

/* ================= 💬 TRÒ CHUYỆN VỚI AI ================= */
let CH = null;   // { id, msgs: [{ r: "ai"|"me", t, vi, fix, hints }], done, sum }
function aiNeedKey() { return `<div class="note warn">Chưa có API key ${provName()} trên máy này — <a href="#/ai">cài đặt AI</a> (key đã lưu sẽ tự đồng bộ khi bạn đăng nhập ☁️ ở trang tổng).</div>`; }
async function aiJSONs(p, schema, tok) { return prov() === "deepseek" ? dsJSON(p, tok || 1200, 1) : gemJSON(p, schema, 1); }
function viewRole(id) {
  const o = noiGet();
  if (!id || !ROLES.find(r => r.id === id)) return `<p class="muted" style="margin-top:0">AI đóng vai người bán hàng, lễ tân, bạn cùng lớp… nói câu ngắn mức A1–A2 và đọc to. Bạn trả lời bằng giọng nói (sửa lại chữ nếu máy nghe nhầm). Mỗi lượt AI gợi ý câu sửa; cuối buổi có nhận xét tổng.</p>
    <div class="pat-grid">${ROLES.map(r => { const n = o.ai.filter(x => x.id === r.id).length; return `<a class="card pat-t" href="#/noi/ai/${r.id}"><span class="pi">${r.icon}</span><b>${esc(r.t)}</b><span class="muted" style="font-size:13px">${esc(r.goal)}</span>${n ? `<span class="muted" style="font-size:12.5px">Đã luyện ${n} lần</span>` : ""}</a>`; }).join("")}</div>`;
  const R = ROLES.find(r => r.id === id);
  if (!CH || CH.id !== id) CH = { id, msgs: [{ r: "ai", t: R.open, vi: "", hints: R.useful.slice(0, 2) }], done: false, sum: null };
  return `<p style="margin-top:0"><a href="#/noi/ai">← Tất cả tình huống</a></p><h2 style="margin:4px 0 4px">${R.icon} ${esc(R.t)}</h2>
    <div class="card" style="padding:12px 16px"><b>Nhiệm vụ:</b> ${esc(R.goal)}<div class="muted" style="font-size:13.5px;margin-top:6px">Câu nên dùng: ${R.useful.map(u => `<button class="chip-say" data-act="say1" data-t="${esc(u)}">${esc(u)}</button>`).join(" ")}</div></div>
    ${aiKey() ? "" : aiNeedKey()}
    <div class="chat" id="chat">${chatHTML()}</div>
    ${CH.done ? "" : `<div class="chat-in"><div class="row" style="align-items:center">${micHTML("ai", "Nói câu trả lời")}<button class="btn ghost sm" data-act="aihint">💡 Gợi ý</button><button class="btn ghost sm" data-act="aiend">🏁 Kết thúc & nhận xét</button></div>
      <div class="row" style="margin-top:8px"><input id="aiIn" placeholder="Câu bạn nói hiện ở đây — sửa nếu máy nghe nhầm, hoặc gõ…" autocomplete="off"><button class="btn" data-act="aisend">Gửi</button></div><div id="aiHint"></div></div>`}
    <div id="aiSum">${CH.sum ? sumHTML(CH.sum) : ""}</div>`;
}
function chatHTML() {
  return CH.msgs.map((m, i) => m.r === "ai" ? `<div class="msg ai"><div class="bub">${esc(m.t)} ${sayBtn(m.t)}${m.vi ? `<details class="vi"><summary>Dịch</summary>${esc(m.vi)}</details>` : ""}</div></div>`
    : `<div class="msg me"><div class="bub">${esc(m.t)}${m.fix && !m.fix.ok && m.fix.better ? `<div class="fix">✏️ ${esc(m.fix.better)} ${sayBtn(m.fix.better)}${m.fix.why ? `<span>${esc(m.fix.why)}</span>` : ""}</div>` : m.fix && m.fix.ok ? `<div class="fix okf">✓ Câu ổn</div>` : ""}</div></div>`).join("") +
    (CH.busy ? `<div class="msg ai"><div class="bub muted"><span class="spin"></span> …</div></div>` : "");
}
function chatDraw() { const c = $("#chat"); if (c) { c.innerHTML = chatHTML(); c.scrollTop = c.scrollHeight; const i = $(".chat-in") || c.lastElementChild; if (i && i.scrollIntoView) i.scrollIntoView({ block: "nearest" }); } }   // giữ tin mới + ô trả lời trong màn hình
const CHSCHEMA = { type: "object", properties: { reply: { type: "string" }, reply_vi: { type: "string" }, fix: { type: "object", properties: { ok: { type: "boolean" }, better: { type: "string" }, why: { type: "string" } }, required: ["ok", "better", "why"] },
  hints: { type: "array", items: { type: "string" } }, done: { type: "boolean" } }, required: ["reply", "reply_vi", "fix", "hints", "done"] };
function chatPrompt(R) {
  const conv = CH.msgs.map(m => (m.r === "ai" ? "You: " : "Learner: ") + m.t).join("\n");
  return `You are role-playing as ${R.role}. The learner is a Vietnamese student at CEFR A1–A2 level practising spoken English. The learner's task: ${R.goal}
Rules: stay in character; reply in simple, natural English using A1–A2 words; 1–2 short sentences (max 25 words); usually end with a question to keep the conversation going; when the task looks complete, wrap up politely and set "done" to true.
The learner's lines come from speech recognition and may contain recognition mistakes — guess the intended meaning.
Conversation so far:
${conv}
Return ONE JSON object: {"reply": "your next line", "reply_vi": "Vietnamese translation of your line", "fix": {"ok": true, "better": "", "why": ""}, "hints": ["", ""], "done": false}
- fix: about the learner's LAST line only. ok = true if it is natural and correct enough for A2; otherwise better = a natural corrected version keeping their meaning, why = one short explanation in Vietnamese. Ignore capitals and punctuation.
- hints: 2 short example lines the learner could say next (A1–A2).`;
}
async function aiSend(text) {
  text = (text || "").trim(); const R = ROLES.find(r => r.id === (CH && CH.id)); if (!text || !R || CH.busy) return;
  if (!aiKey()) { toast("Chưa có API key AI"); return; }
  CH.msgs.push({ r: "me", t: text }); CH.busy = true; const inp = $("#aiIn"); if (inp) inp.value = ""; const h = $("#aiHint"); if (h) h.innerHTML = ""; chatDraw();
  try {
    const j = await aiJSONs(chatPrompt(R), CHSCHEMA, 700), str = x => typeof x === "string" ? x.trim() : "";
    const me = CH.msgs[CH.msgs.length - 1]; me.fix = j.fix ? { ok: j.fix.ok !== false, better: str(j.fix.better), why: str(j.fix.why) } : null;
    CH.msgs.push({ r: "ai", t: str(j.reply) || "…", vi: str(j.reply_vi), hints: (Array.isArray(j.hints) ? j.hints : []).map(str).filter(Boolean).slice(0, 3) });
    CH.busy = false; chatDraw(); if (PREF.auto !== false) speak(str(j.reply));
    if (j.done || CH.msgs.filter(m => m.r === "me").length >= 12) { const b = $("[data-act=aiend]"); if (b) { b.classList.remove("ghost"); b.textContent = "🏁 Xong rồi — xem nhận xét"; } }
  } catch (e) { CH.busy = false; CH.msgs.pop(); chatDraw(); if (inp) inp.value = text; toast("❌ " + aiErr(e)); }
}
const SUMSCHEMA = { type: "object", properties: { score: { type: "integer" }, good: { type: "array", items: { type: "string" } }, mistakes: { type: "array", items: { type: "object", properties: { you: { type: "string" }, better: { type: "string" }, why: { type: "string" } }, required: ["you", "better", "why"] } },
  phrases: { type: "array", items: { type: "string" } }, tip: { type: "string" } }, required: ["score", "good", "mistakes", "phrases", "tip"] };
async function aiEnd() {
  const R = ROLES.find(r => r.id === CH.id), mine = CH.msgs.filter(m => m.r === "me");
  if (!mine.length) { toast("Hãy nói ít nhất một câu đã"); return; }
  if (!aiKey()) { toast("Chưa có API key AI"); return; }
  const box = $("#aiSum"); box.innerHTML = `<div class="card" style="padding:16px"><span class="spin"></span> Đang nhận xét…</div>`;
  const conv = CH.msgs.map(m => (m.r === "ai" ? "Partner: " : "Learner: ") + m.t).join("\n");
  const p = `A Vietnamese learner (CEFR A1–A2) just practised this spoken role-play: ${R.t} (task: ${R.goal}). Their lines came from speech recognition.
${conv}
Give feedback as ONE JSON object: {"score": 0-10, "good": ["điểm làm tốt, tiếng Việt"], "mistakes": [{"you": "learner's line", "better": "natural version", "why": "giải thích ngắn tiếng Việt"}], "phrases": ["3 useful English phrases for this situation"], "tip": "một lời khuyên tiếng Việt cho lần sau"}
- score: how well they completed the task and were understandable (not perfect grammar). mistakes: at most 4, the most important ones. Be encouraging.`;
  try {
    const j = await aiJSONs(p, SUMSCHEMA, 1200), str = x => typeof x === "string" ? x.trim() : "", arr = x => Array.isArray(x) ? x : [];
    CH.sum = { score: Math.max(0, Math.min(10, Math.round(+j.score || 0))), good: arr(j.good).map(str).filter(Boolean), mistakes: arr(j.mistakes).map(m => ({ you: str(m && m.you), better: str(m && m.better), why: str(m && m.why) })).filter(m => m.better), phrases: arr(j.phrases).map(str).filter(Boolean), tip: str(j.tip) };
    CH.done = true; const o = noiGet(); o.ai.unshift({ t: Date.now(), id: CH.id, n: mine.length, sc: CH.sum.score }); o.ai = o.ai.slice(0, 100); noiPut(o, 1);
    $("#app").innerHTML = viewNoi("ai", CH.id); const s = $("#aiSum"); if (s) s.scrollIntoView({ block: "start" }); if (CH.sum.score >= 8) confetti();
  } catch (e) { box.innerHTML = `<div class="note bad">❌ ${esc(aiErr(e))}</div>`; }
}
function sumHTML(s) {
  return `<div class="card sumc"><h3 style="margin:0 0 6px">🏁 Nhận xét · ${s.score}/10</h3>
    ${s.good.length ? `<div class="wl"><b>👍 Làm tốt:</b><ul>${s.good.map(g => `<li>${esc(g)}</li>`).join("")}</ul></div>` : ""}
    ${s.mistakes.length ? `<div class="wl"><b>✏️ Nên sửa:</b>${s.mistakes.map(m => `<div class="werr">${m.you ? `<s>${esc(m.you)}</s> → ` : ""}<b>${esc(m.better)}</b> ${sayBtn(m.better)}${m.why ? ` <span class="muted">— ${esc(m.why)}</span>` : ""}</div>`).join("")}</div>` : ""}
    ${s.phrases.length ? `<div class="wl"><b>💬 Câu hay cho tình huống này:</b> ${s.phrases.map(x => `<button class="chip-say" data-act="say1" data-t="${esc(x)}">${esc(x)}</button>`).join(" ")}</div>` : ""}
    ${s.tip ? `<div class="wl">💡 ${esc(s.tip)}</div>` : ""}<div class="row" style="margin-top:10px"><button class="btn" data-act="aiagain">↻ Luyện lại tình huống này</button><a class="btn ghost" href="#/noi/ai">Tình huống khác</a></div></div>`;
}
NOIH.ai = r => { const inp = $("#aiIn"); if (r.err) { toast(r.err); return; } if (inp) { inp.value = r.text; } if (r.text) aiSend(r.text); };

/* ================= ⏱️ NÓI 1 PHÚT ================= */
const MO = { id: "", sec: 60, text: "", t0: 0, timer: null, res: null };
function viewMono() {
  if (!TOPICS.find(t => t.id === MO.id)) MO.id = rnd(TOPICS).id;
  const t = TOPICS.find(x => x.id === MO.id), o = noiGet();
  return `<div class="card mono" style="padding:22px">
    <div class="row" style="justify-content:space-between;align-items:center;gap:8px"><select id="monoT">${TOPICS.map(x => `<option value="${x.id}" ${x.id === MO.id ? "selected" : ""}>${x.icon} ${esc(x.t)}</option>`).join("")}</select>
      <div class="seg" data-mo="sec">${[[60, "1 phút"], [120, "2 phút"]].map(([v, l]) => `<button class="${MO.sec === v ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}</div><button class="btn ghost sm" data-act="monornd">🎲 Chủ đề khác</button></div>
    <h2 style="margin:14px 0 4px">${t.icon} ${esc(t.t)} <span class="muted" style="font-size:16px">· ${esc(t.e)}</span></h2>
    <ol class="cues">${t.m.map(m => `<li>${esc(m)}</li>`).join("")}</ol>
    <p class="muted" style="font-size:13.5px;margin:4px 0 12px">Cứ nói liên tục, sai cũng được. Bí từ thì nói cách khác đơn giản hơn, đừng dừng lại tra từ. Gợi ý mở đầu: <i>“I'd like to talk about …”</i></p>
    <div class="row" style="align-items:center">${micHTML("mono", "Bắt đầu nói")}<span class="mono-clock" id="monoClock">${MO.sec}s</span></div>
    <div class="mono-live" id="monoLive">${esc(MO.text)}</div><div id="monoRes">${MO.res ? monoResHTML() : ""}</div></div>
    ${o.mono.length ? `<h3 style="margin:22px 0 8px">Các lần nói gần đây</h3><div class="mono-hist">${o.mono.slice(0, 10).map(m => { const tt = TOPICS.find(x => x.id === m.id); return `<div class="mh"><span>${new Date(m.t).toLocaleDateString("vi-VN")}</span><span>${tt ? tt.icon + " " + esc(tt.t) : ""}</span><b>${m.wpm} từ/phút</b><span class="muted">${m.w} từ${m.lv ? " · " + esc(m.lv) : ""}</span></div>`; }).join("")}</div>` : ""}`;
}
function monoResHTML() {
  const r = MO.res;
  return `<div class="mono-st"><div><b>${r.w}</b><span>từ</span></div><div><b>${r.wpm}</b><span>từ / phút</span></div><div><b>${r.sec}s</b><span>đã nói</span></div></div>
    <p class="muted" style="font-size:13px;margin:6px 0">Tham khảo: nói chậm rãi khoảng 60–90 từ / phút là tốt ở A1–A2; người bản xứ nói chuyện khoảng 130–160.</p>
    ${r.fb ? monoFbHTML(r.fb) : `<div class="row"><button class="btn" data-act="monofb" ${r.w >= 5 ? "" : "disabled"}>🤖 AI nhận xét & nói lại hay hơn</button><button class="btn ghost" data-act="monoagain">↻ Nói lại</button></div>`}`;
}
function monoFbHTML(f) {
  return `<div class="wres ${f.level === "B1" ? "good" : ""}" style="margin-top:8px"><div class="wv">Trình độ ước lượng: ${esc(f.level || "?")}</div>${f.summary ? `<div class="wl">${esc(f.summary)}</div>` : ""}
    ${f.good.length ? `<div class="wl"><b>👍</b> ${f.good.map(esc).join(" · ")}</div>` : ""}
    ${f.errors.map(e => `<div class="werr">${e.you ? `<s>${esc(e.you)}</s> → ` : ""}<b>${esc(e.better)}</b>${e.why ? ` <span class="muted">— ${esc(e.why)}</span>` : ""}</div>`).join("")}
    ${f.better ? `<div class="wl"><b>Nói lại tự nhiên hơn:</b> ${esc(f.better)} ${sayBtn(f.better)}</div>` : ""}${f.next.length ? `<div class="wl">💡 ${f.next.map(esc).join(" · ")}</div>` : ""}</div>
    <div class="row" style="margin-top:10px"><button class="btn ghost" data-act="monoagain">↻ Nói lại chủ đề này</button><button class="btn ghost" data-act="monornd">🎲 Chủ đề khác</button></div>`;
}
function monoStart(btn) {
  if (SR && SR.key === "mono") { srStop(); return; }
  MO.text = ""; MO.res = null; $("#monoRes").innerHTML = ""; $("#monoLive").textContent = ""; MO.t0 = Date.now();
  const until = MO.t0 + MO.sec * 1000, clk = $("#monoClock");
  clearInterval(MO.timer); MO.timer = setInterval(() => { const left = Math.max(0, Math.ceil((until - Date.now()) / 1000)); if (clk && clk.isConnected) clk.textContent = left + "s"; if (left <= 0) { clearInterval(MO.timer); srStop(); } }, 250);
  srListen("mono", btn, { cont: true, until, label: "Bắt đầu nói", onText: t => { MO.text = t; const l = $("#monoLive"); if (l) l.textContent = t; }, onEnd: r => { clearInterval(MO.timer); NOIH.mono(r); } });
}
NOIH.mono = r => {
  const text = (r.text || MO.text || "").trim(), sec = Math.max(5, Math.round((Date.now() - MO.t0) / 1000)), w = spTok(text).length;
  if (!text) { if ($("#monoRes")) $("#monoRes").innerHTML = `<p class="note warn">${esc(r.err || "Không nghe thấy gì")}</p>`; return; }
  MO.text = text; MO.res = { w, sec: Math.min(sec, MO.sec), wpm: Math.round(w / (Math.min(sec, MO.sec) / 60)), fb: null };
  const o = noiGet(); o.mono.unshift({ t: Date.now(), id: MO.id, sec: MO.res.sec, w, wpm: MO.res.wpm, text: text.slice(0, 2000) }); o.mono = o.mono.slice(0, 40); noiPut(o, 1);
  const l = $("#monoLive"); if (l) l.textContent = text; const box = $("#monoRes"); if (box) box.innerHTML = monoResHTML();
};
const MONOSCHEMA = { type: "object", properties: { level: { type: "string" }, summary: { type: "string" }, good: { type: "array", items: { type: "string" } },
  errors: { type: "array", items: { type: "object", properties: { you: { type: "string" }, better: { type: "string" }, why: { type: "string" } }, required: ["you", "better", "why"] } },
  better: { type: "string" }, next: { type: "array", items: { type: "string" } } }, required: ["level", "summary", "good", "errors", "better", "next"] };
async function monoFb(btn) {
  if (!aiKey()) { $("#monoRes").insertAdjacentHTML("beforeend", aiNeedKey()); return; }
  const t = TOPICS.find(x => x.id === MO.id); btn.disabled = true; btn.innerHTML = '<span class="spin"></span> Đang nhận xét…';
  const p = `A Vietnamese learner (around CEFR A1–A2) spoke for ${MO.res.sec} seconds about "${t.e}" (${t.m.join("; ")}). This is the speech-recognition transcript (no punctuation, may contain recognition mistakes):
"""${MO.text.slice(0, 2000)}"""
Give feedback as ONE JSON object: {"level": "A1 | A2 | B1", "summary": "2 câu nhận xét chung bằng tiếng Việt", "good": ["điểm tốt, tiếng Việt"], "errors": [{"you": "learner's phrase", "better": "natural version", "why": "giải thích ngắn tiếng Việt"}], "better": "a natural improved version of what they said, same ideas, A2–B1 level, 60–120 words", "next": ["2 mẹo ngắn tiếng Việt cho lần sau"]}
- errors: at most 5, the most important (grammar, word choice, missing words); ignore punctuation and capital letters. Be encouraging.`;
  try {
    const j = await aiJSONs(p, MONOSCHEMA, 1500), str = x => typeof x === "string" ? x.trim() : "", arr = x => Array.isArray(x) ? x : [];
    MO.res.fb = { level: str(j.level).split(/[ |]/)[0], summary: str(j.summary), good: arr(j.good).map(str).filter(Boolean), errors: arr(j.errors).map(e => ({ you: str(e && e.you), better: str(e && e.better), why: str(e && e.why) })).filter(e => e.better).slice(0, 5), better: str(j.better), next: arr(j.next).map(str).filter(Boolean).slice(0, 3) };
    const o = noiGet(); if (o.mono[0]) { o.mono[0].lv = MO.res.fb.level; noiPut(o); }
    $("#monoRes").innerHTML = monoResHTML();
  } catch (e) { btn.disabled = false; btn.textContent = "🤖 AI nhận xét & nói lại hay hơn"; toast("❌ " + aiErr(e)); }
}

/* ================= 👄 ÂM KHÓ ================= */
let PRS = null;   // { id, q: [[nói, dễ nhầm]], i, ok, res }
function viewPron(id) {
  const o = noiGet(), g = PRON.find(x => x.id === id);
  if (!g) return `<p class="muted" style="margin-top:0">Mỗi nhóm: nghe hai từ dễ nhầm, rồi nói đúng từ được yêu cầu. Máy nghe ra đúng từ đó là đạt; nghe thành từ kia nghĩa là âm cần sửa.</p>
    <div class="pat-grid">${PRON.map(x => `<a class="card pat-t" href="#/noi/am/${x.id}"><b>${esc(x.t)}</b><span class="muted" style="font-size:13px">${esc(x.s)}</span><span class="muted" style="font-size:13px">${x.pairs.slice(0, 3).map(p => p.join(" – ")).join(", ")}…</span>${o.pron[x.id] != null ? `<span class="pp"><i style="width:${o.pron[x.id]}%"></i></span><span class="muted" style="font-size:12.5px">Tốt nhất: ${o.pron[x.id]}%</span>` : ""}</a>`).join("")}</div>`;
  if (!PRS || PRS.id !== id) PRS = { id, q: shuffle(g.pairs.flatMap(p => [[p[0], p[1]], [p[1], p[0]]])).slice(0, 8), i: 0, ok: 0, res: null };
  const q = PRS.q[PRS.i];
  return `<p style="margin-top:0"><a href="#/noi/am">← Tất cả nhóm âm</a></p><h2 style="margin:4px 0 4px">👄 ${esc(g.t)} <span class="muted" style="font-size:16px">· ${esc(g.s)}</span></h2>
    <div class="card" style="padding:12px 16px">💡 ${esc(g.note)}<div style="margin-top:8px">${g.pairs.map(p => `<span class="pair"><button class="chip-say" data-act="say1" data-t="${esc(p[0])}">${esc(p[0])}</button>–<button class="chip-say" data-act="say1" data-t="${esc(p[1])}">${esc(p[1])}</button></span>`).join(" ")}</div></div>
    ${q ? `<div class="card pron-q" style="padding:22px;margin-top:14px;text-align:center"><div class="muted">Câu ${PRS.i + 1}/${PRS.q.length} · nói từ:</div><div class="pw">${esc(q[0])}</div><div class="muted" style="font-size:13.5px">(không phải “${esc(q[1])}”)</div>
      <div class="row" style="justify-content:center;margin-top:12px;align-items:center"><button class="btn ghost" data-act="say1" data-t="${esc(q[0])}">🔊 Nghe</button>${micHTML("pron")}</div><div id="prOut" class="pr-out">${PRS.res || ""}</div>
      ${PRS.res ? `<button class="btn sm" style="margin-top:10px" data-act="prnext">${PRS.i + 1 < PRS.q.length ? "Từ tiếp →" : "Xem kết quả"}</button>` : ""}</div>`
    : `<div class="card" style="padding:22px;margin-top:14px;text-align:center"><div style="font-size:44px">${PRS.ok / PRS.q.length >= .8 ? "🎉" : "💪"}</div><h3>Đúng ${PRS.ok}/${PRS.q.length} (${Math.round(PRS.ok / PRS.q.length * 100)}%)</h3><button class="btn" data-act="pragain">↻ Luyện lại</button> <a class="btn ghost" href="#/noi/am">Nhóm khác</a></div>`}`;
}
NOIH.pron = r => {
  if (!PRS) return; const q = PRS.q[PRS.i]; if (!q || PRS.res) return;
  if (r.err) { const o = $("#prOut"); if (o) o.innerHTML = `<p class="note warn">${esc(r.err)}</p>`; return; }
  const has = w => r.alts.some(a => spTok(a).includes(amer(w.toLowerCase()))), first = (r.alts[0] || "").trim();
  const ok = has(q[0]) && !(spTok(r.alts[0] || "").includes(amer(q[1])) && !spTok(r.alts[0] || "").includes(amer(q[0])));
  if (ok) PRS.ok++;
  PRS.res = ok ? `<div class="sc ok"><b>✓ Đúng</b> — máy nghe ra “${esc(first)}”</div>` : spTok(first).includes(amer(q[1])) ? `<div class="sc low"><b>✗ Máy nghe thành “${esc(q[1])}”</b> — xem lại mẹo đặt miệng ở trên</div>` : `<div class="sc mid"><b>? Máy nghe ra “${esc(first || "…")}”</b> — nói rõ và chậm hơn</div>`;
  $("#app").innerHTML = viewNoi("am", PRS.id);
};

/* ================= sự kiện ================= */
document.addEventListener("click", e => {
  const sg = e.target.closest("[data-sh] button, [data-mo] button");
  if (sg) { const g = sg.parentNode; if (g.dataset.sh === "src") { SH.src = sg.dataset.v; SH.q = null; } else if (g.dataset.mo === "sec") MO.sec = +sg.dataset.v; $("#app").innerHTML = viewNoi(g.dataset.sh ? "nhai" : "1phut"); return; }
  const mm = e.target.closest("[data-mono]"); if (mm) MO.id = mm.dataset.mono;
  const t = e.target.closest("[data-act]"); if (!t) return; const a = t.dataset.act;
  if (a === "mic") {
    const k = t.dataset.k;
    if (k === "mono") return monoStart(t);
    if (k === "card") return;   // stv_luyen.js xử lý
    srListen(k, t, { onEnd: r => (NOIH[k.split(":")[0]] || (() => {}))(r, k) });
  }
  else if (a === "typed") { const k = t.dataset.k, i = document.querySelector(`[data-typed="${CSS.escape(k)}"]`), v = i ? i.value.trim() : ""; if (!v) return; if (k === "mono") { MO.t0 = Date.now() - MO.sec * 1000; NOIH.mono({ text: v, alts: [v] }); } else (NOIH[k.split(":")[0]] || (() => {}))({ text: v, alts: [v] }, k); }
  else if (a === "say1") speak(t.dataset.t, t);
  else if (a === "shsay" || a === "shslow") { const s = SH.q && SH.q.list[SH.i]; if (s) speak(s.en, t, a === "shslow" ? .6 : .9); }
  else if (a === "shnext" || a === "shprev") { SH.i = Math.max(0, SH.i + (a === "shnext" ? 1 : -1)); if (SH.q && SH.i >= SH.q.list.length) { SH.q = null; } $("#app").innerHTML = viewNoi("nhai"); }
  else if (a === "aisend") aiSend(($("#aiIn") || {}).value);
  else if (a === "aihint") { const last = [...CH.msgs].reverse().find(m => m.r === "ai"), h = $("#aiHint"); if (h) h.innerHTML = last && last.hints && last.hints.length ? `<div class="hint-box">💡 Bạn có thể nói: ${last.hints.map(x => `<button class="chip-say" data-act="say1" data-t="${esc(x)}">${esc(x)}</button>`).join(" ")}</div>` : `<div class="hint-box">Thử dùng một câu trong “Câu nên dùng” ở trên.</div>`; }
  else if (a === "aiend") aiEnd();
  else if (a === "aiagain") { CH = null; $("#app").innerHTML = viewNoi("ai", t.closest(".view") ? location.hash.split("/")[3] : ""); }
  else if (a === "monofb") monoFb(t);
  else if (a === "monoagain") { MO.text = ""; MO.res = null; $("#app").innerHTML = viewNoi("1phut"); }
  else if (a === "monornd") { MO.id = rnd(TOPICS.filter(x => x.id !== MO.id)).id; MO.text = ""; MO.res = null; $("#app").innerHTML = viewNoi("1phut"); }
  else if (a === "prnext") { PRS.i++; PRS.res = null; if (PRS.i >= PRS.q.length) { const o = noiGet(), sc = Math.round(PRS.ok / PRS.q.length * 100); o.pron[PRS.id] = Math.max(o.pron[PRS.id] || 0, sc); noiPut(o, 1); if (sc >= 80) confetti(); } $("#app").innerHTML = viewNoi("am", PRS.id); }
  else if (a === "pragain") { PRS = null; $("#app").innerHTML = viewNoi("am", location.hash.split("/")[3]); }
});
document.addEventListener("change", e => {
  if (e.target.matches("[data-sh=hide]")) { SH.hide = e.target.checked; const en = $("#shEn"); if (en) en.classList.toggle("hid", SH.hide); }
  if (e.target.id === "monoT") { MO.id = e.target.value; MO.text = ""; MO.res = null; $("#app").innerHTML = viewNoi("1phut"); }
});
document.addEventListener("keydown", e => {
  if (e.target.id === "aiIn" && e.key === "Enter") { e.preventDefault(); aiSend(e.target.value); }
  if (e.target.matches && e.target.matches(".typed") && e.key === "Enter") { e.preventDefault(); const b = e.target.parentNode.querySelector("[data-act=typed]"); if (b) b.click(); }
});
window.addEventListener("hashchange", () => { if (!location.hash.startsWith("#/noi")) srStop(); });
