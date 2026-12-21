/* ================= 🩺 KIỂM TRA SỔ (#/kiemtra) — 17/12/2026 =================
   CHỈ ĐỌC: so dữ liệu trên máy này với bản trên mây, nút “🔧 Đồng bộ lại” (ktFix) mới ghi, và không bao giờ xoá dữ liệu trên máy.
   ① Đợt 1 (A1–A3) — thẻ ôn (docs coll stvs) + từ tự thêm (stvm), so TỪNG TỪ cả nội dung (đọc toàn bộ, xem stv_sync.js). Bên nào đổi được biết
     nhờ băm dòng lần khớp gần nhất (cloud:pullh:<coll>): bản máy khác băm đó = máy đã đổi; bản mây khác băm đó = mây đã đổi. Nhóm KTG.
   ② Đợt 2 · A4 — phần AI (stvx ↔ AUTO), Anh – Anh (stve ↔ EN), Từ liên quan (stvr ↔ REL), ảnh của bạn (stvi ↔ MINE.img.src = own + blob
     trong IndexedDB): chỉ so CÓ / KHÔNG (docs.list = id, del, updated_at — không tải nội dung, Từ liên quan ~6.700 mục) + hàng chờ gửi
     (cloud:xdirty / idirty / edirty / rdirty). Mục trên mây đổi SAU mốc kéo (cloud:pull2:<coll>, lùi 60 giây như docsPull) = máy chưa kéo tới. Nhóm KIG.
   ③ Đợt 2 · A5 — hộp thư extension (bảng inbox): còn mục là Sổ chưa nhận (bình thường Sổ nhận ngay khi mở / đồng bộ rồi xoá khỏi hộp thư).
   ④ Đợt 2 · A6 — lịch sử 30 ngày (docs_history = bản TRƯỚC lần sửa đầu tiên mỗi ngày): thẻ ôn có bản cũ ôn NHIỀU lần hơn hiện tại = mất lượt ôn
     (hoặc bạn đã ↶ hoàn tác / 🕘 khôi phục); thẻ / từ tự thêm đã xoá trong 30 ngày. Từng từ: “↩ Lấy lại bản cũ” / “Bỏ qua” (stv:ktok, đồng bộ).
   ⑤ Đợt 3 — dữ liệu TRONG MÁY (ktData, không cần mạng): B1 thẻ mồ côi (tiến độ ôn của từ không còn trong sổ) · B2 số liệu ôn vô lý (hạn ôn / khoảng ôn /
     độ dễ / số lần ôn sai luật next()) → Chuẩn hoá · C1 lệch dạng (lfNeed, viết lại bằng lfFix) · C2 phần AI hỏng (0 nghĩa / không ví dụ) → AI viết lại
     · C3 từ tự thêm không có nghĩa → mở trang sửa · D1 thẻ trùng (canonKey + chính tả Anh – Mỹ, hoặc lemma AI trỏ tới thẻ khác) → chỉ báo. C7 nằm ở ②.
   ⑥ Đợt 4 (21/12/2026, cũng trong ktData, không cần mạng, CHỈ BÁO — không nút sửa hàng loạt): F lỗi tách PDF (phiên âm lọt vào nghĩa, khoá lạ,
     rác loại từ “N(n)”) · C4 AI báo không phải từ thật · E nghĩa nghi sai của 🔎 Soát nghĩa chưa xử lý · B3 thẻ quá hạn > 30 ngày · C6 câu gặp không
     chứa từ (ktCtxHas) · C8 Anh – Anh viết cho nghĩa cũ (!enFresh) · D2 nghĩa lặp trong một thẻ (cùng loại từ) · D3 nghĩa sửa / nghĩa bổ sung /
     kết quả soát trỏ tới từ hoặc nghĩa không còn. Bỏ qua → stv:ktok "<loại>:<khoá>". C5 (IPA của dạng chia) không làm: không kiểm chứng được nếu không có từ điển. */
var KTG = [
  ["both", "⚠️", "Cả hai cùng đổi, khác nhau", "Máy này và máy khác cùng sửa từ này từ lần khớp trước. Sửa = gộp (thẻ ôn nhiều lần hơn thắng; từ tự thêm bản mới hơn thắng)."],
  ["gone", "⚠️", "Trên mây đã đánh dấu xoá", "Máy này có (và đã sửa) nhưng trên mây ghi là đã xoá. Sửa = giữ bản trên máy, gửi lại lên mây."],
  ["lost", "⚠️", "Mất trên mây", "Đã từng khớp với mây nhưng giờ trên mây không còn dòng của từ này. Sửa = gửi lại từ máy."],
  ["miss", "⚠️", "Máy này thiếu", "Trên mây có nhưng máy này chưa từng có. Sửa = lấy về máy."],
  ["up", "⏫", "Máy này mới hơn, chưa gửi", "Đổi trên máy này mà chưa lên mây (thường tự gửi sau vài giây). Sửa = gửi ngay."],
  ["down", "⏬", "Trên mây mới hơn, máy chưa nhận", "Máy khác đã ôn / sửa (hoặc xoá) mà máy này chưa kéo về. Sửa = lấy bản trên mây."],
  ["del", "ℹ️", "Đã xoá trên máy, chưa gửi xoá", "Bạn đã xoá trên máy này. Đồng bộ thường sẽ gửi (xoá nhiều cùng lúc sẽ hỏi lại trước)."]
];
var KTWARN = ["both", "gone", "lost", "miss"];
var KTN = { stvs: "Thẻ ôn", stvm: "Từ tự thêm" };
var KIG = [
  ["lostq", "⚠️", "Máy có, mây chưa có — không nằm trong hàng chờ gửi", "Mục này sẽ không bao giờ tự lên mây (máy khác không thấy). Sửa = đưa vào hàng chờ rồi gửi."],
  ["gone", "⚠️", "Trên mây đã xoá từ trước, máy này vẫn còn", "Máy này đã kéo qua lần xoá đó mà vẫn giữ mục này. Sửa = giữ bản trên máy, gửi lại lên mây."],
  ["miss", "⚠️", "Máy này thiếu", "Trên mây có, máy này đã kéo qua mà không có. Sửa = kéo lại toàn bộ nhóm này từ mây (có thể mất vài chục giây)."],
  ["imglost", "⚠️", "Ảnh mất ở cả máy lẫn mây", "Từ ghi là dùng ảnh của bạn nhưng không còn ảnh ở đâu. Mở trang từ để chọn lại ảnh."],
  ["up", "⏫", "Đang chờ gửi lên mây", "Nằm trong hàng chờ, sẽ tự gửi ở lần lưu tới. Sửa = gửi ngay."],
  ["down", "⏬", "Trên mây mới hơn, máy chưa kéo về", "Máy khác vừa thêm / xoá. Sửa = kéo về ngay."]
];
var KIWARN = ["lostq", "gone", "miss", "imglost"];
var KIC = [   // nhóm dữ liệu IndexedDB: coll, tên, hàng chờ, danh sách khoá trên máy
  ["stvx", "🤖 Phần AI", "cloud:xdirty", () => Object.keys(AUTO)],
  ["stve", "📖 Anh – Anh", "cloud:edirty", () => Object.keys(EN)],
  ["stvr", "🔗 Từ liên quan", "cloud:rdirty", () => Object.keys(REL)],
  ["stvi", "🖼️ Ảnh của bạn", "cloud:idirty", () => Object.keys(MINE).filter(ownImg)]
];
var KT = null;   // { run, err, t, res: {coll: {g, loc, cloud, C}}, idb: {coll: {g, loc, cloud, q}}, inbox: [...], hist: {dec: [], gone: []}, st }
const ktCanon = v => JSON.stringify(v, (k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, kk) => (o[kk] = x[kk], o), {}) : x);
const ktSleep = ms => new Promise(r => setTimeout(r, ms));
const ktQ = k => { try { return JSON.parse(lget(k, "[]")) || []; } catch (e) { return []; } };
const ktName = id => (KEY[id] && KEY[id].w) || (MINE[id] && MINE[id].w) || id;

/* ---------- ① thẻ ôn + từ tự thêm ---------- */
function ktClass(S, L, H, C) {
  const g = { ok: [] }; KTG.forEach(([k]) => { g[k] = []; });
  for (const id of new Set([...Object.keys(L), ...Object.keys(C)])) {
    const l = L[id], d = C[id], hh = H[id];
    if (l) {
      const lh = rowH(JSON.stringify(l));
      if (!d) { (hh !== undefined ? g.lost : g.up).push(id); continue; }
      if (d.del) { (hh !== undefined && lh === hh ? g.down : g.gone).push(id); continue; }   // máy chưa đổi từ lần khớp → máy khác xoá có chủ ý
      let c = null; try { c = JSON.parse(d.v); } catch (e) {}
      if (!c || typeof c !== "object") { g.lost.push(id); continue; }   // dòng trên mây hỏng → coi như mất, gửi lại
      if (ktCanon(l) === ktCanon(c)) { g.ok.push(id); continue; }
      const ch = rowH(d.v);
      if (lh === hh) g.down.push(id); else if (ch === hh) g.up.push(id); else g.both.push(id);
    } else if (d && !d.del) (hh !== undefined ? g.del : g.miss).push(id);
  }
  return g;
}
/* ---------- ② phần AI / Anh – Anh / Từ liên quan / ảnh ---------- */
function ktSince(coll) {   // mốc của lần kéo tới (như docsPull): mục đổi sau mốc này máy chưa kéo; null = chưa kéo lần nào
  let m = null; try { m = JSON.parse(lget("cloud:pull2:" + coll, "null")); } catch (e) {}
  if (!m || !m.t) return null;
  const mt = Date.parse(m.t), rt = m.r ? Date.parse(m.r) - 60000 : mt - 60000;
  return Math.min(mt, rt);
}
function ktIdbClass(coll, local, blobs, list, q) {
  const g = { ok: [] }; KIG.forEach(([k]) => { g[k] = []; });
  const C = {}; list.forEach(d => { C[d.id] = d; });
  const L = new Set(local), Q = new Set(q), since = ktSince(coll), newer = d => since === null || Date.parse(d.at) > since;
  for (const id of new Set([...local, ...list.map(d => d.id), ...q])) {
    const d = C[id], live = d && !d.del;
    let l = L.has(id);
    if (coll === "stvi" && l && !blobs.has(id)) {   // ghi là ảnh của bạn mà máy không có ảnh
      if (live) (newer(d) ? g.down : g.miss).push(id); else g.imglost.push(id);   // C7 · dù đang trong hàng chờ: gửi đi chỉ thành lệnh xoá (pushDirty đã chặn)
      continue;
    }
    if (Q.has(id)) { g.up.push(id); continue; }
    if (l) {
      if (!d) (since === null ? g.up : g.lostq).push(id);   // chưa kéo toàn bộ lần nào: lần kéo đầu tự đưa mục máy có mà mây thiếu vào hàng chờ
      else if (d.del) (newer(d) ? g.down : g.gone).push(id);
      else g.ok.push(id);   // có ở cả hai (không so nội dung: bên mới hơn thắng khi kéo)
    } else if (live) (newer(d) ? g.down : g.miss).push(id);
  }
  return g;
}
/* ---------- ④ lịch sử 30 ngày ---------- */
function ktHist(rows, coll, cloudC) {
  const ign = get("ktok", {}), by = {}, dec = [], gone = [];
  rows.forEach(r => { if (r.del || !r.v) return; let v = null; try { v = JSON.parse(r.v); } catch (e) {} if (v && typeof v === "object") (by[r.id] = by[r.id] || []).push({ day: r.day, v }); });
  for (const id of Object.keys(by)) {
    const d = cloudC[id]; let cv = null; try { cv = d && !d.del ? JSON.parse(d.v) : null; } catch (e) {}
    const lv = coll === "stvs" ? SRS[id] : MINE[id], has = !!(lv || cv);
    if (!has) {   // không còn ở máy lẫn mây: đã xoá (đặt lại thẻ / xoá từ)
      if (ign["d:" + coll + ":" + id]) continue;
      const last = by[id][by[id].length - 1]; gone.push({ coll, id, day: last.day, v: last.v }); continue;
    }
    if (coll !== "stvs") continue;
    const cur = Math.max(revN(lv), revN(cv)); let best = null;
    by[id].forEach(x => { const n = revN(x.v); if (!best || n > best.n) best = { n, day: x.day, v: x.v }; });
    if (best && best.n > cur && best.n > (ign[id] || 0)) dec.push({ coll, id, from: best.n, to: cur, day: best.day, v: best.v });
  }
  return { dec, gone };
}
const ktDay = s => { const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ""); return m ? +m[3] + "/" + +m[2] : s; };

/* ---------- ⑤ dữ liệu trong máy (đợt 3) ---------- */
const ktNum = x => typeof x === "number" && isFinite(x);
function ktCardBad(s) {   // B2: lý do thẻ ôn sai luật next() + bản đã chuẩn hoá
  if (!s || typeof s !== "object" || Array.isArray(s)) return { why: ["thẻ không đúng dạng"], fix: { r: 0, i: 0, e: 2.5, l: 0, d: today() } };
  const why = [], f = Object.assign({}, s), td = today();
  if (!ktNum(s.d) || s.d < 10000 || s.d > td + 36500) { why.push("hạn ôn trống / sai"); f.d = td; }
  if (s.i != null && (!ktNum(s.i) || s.i < 0)) { why.push("khoảng ôn âm / sai"); f.i = 0; }
  if (s.e != null && (!ktNum(s.e) || s.e < 1.3 || s.e > 6)) { why.push("độ dễ ngoài 1,3–6"); f.e = ktNum(s.e) ? Math.min(6, Math.max(1.3, s.e)) : 2.5; }
  ["r", "l"].forEach(k => { if (s[k] != null && (!ktNum(s[k]) || s[k] < 0)) { why.push(k === "r" ? "số lần nhớ liên tiếp âm / sai" : "số lần quên âm / sai"); f[k] = 0; } });
  if (s.n != null && (!ktNum(s.n) || s.n < (f.r || 0) + (f.l || 0))) { why.push("số lần ôn nhỏ hơn nhớ + quên"); f.n = (f.r || 0) + (f.l || 0); }
  if (s.h != null && (!ktNum(s.h) || !ktNum(s.t))) { why.push("bậc giờ thiếu mốc giờ"); delete f.h; delete f.t; }
  else if (s.t != null && !ktNum(s.t)) { why.push("mốc giờ sai"); delete f.t; }
  return why.length ? { why, fix: f } : null;
}
const ktNoEx = a => !(a.examples || []).length && !(a.senses || []).some(x => x.ex);
function ktData() {
  const ign = get("ktok", {}), D = { orph: [], bad: [], lf: [], aib: [], nom: [], dup: [] };
  for (const k of Object.keys(SRS)) {
    if (!KEY[k] && !ign["o:" + k]) D.orph.push(k);
    const b = ktCardBad(SRS[k]); if (b) D.bad.push({ k, why: b.why, fix: b.fix });
  }
  for (const k of Object.keys(MINE)) {
    const m = MINE[k], a = m && m.ai;
    if (lfNeed(k)) { D.lf.push(k); continue; }
    if (a && a.found !== false && (!(a.senses || []).length || ktNoEx(a))) { D.aib.push({ k, src: "mine", why: !(a.senses || []).length ? "0 nghĩa" : "không có câu ví dụ" }); continue; }   // sửa C2 điền luôn nghĩa → không đếm lại ở C3
    if (KEY[k] && KEY[k].mine && !(m.s || []).some(x => x && String(x[2] || "").trim())) D.nom.push(k);
  }
  for (const k of Object.keys(AUTO)) { const a = AUTO[k] && AUTO[k].ai; if (!MINE[k] && KEY[k] && a && ktNoEx(a)) D.aib.push({ k, src: "auto", why: "không có câu ví dụ" }); }
  // D1: cùng một từ (bỏ ngoặc, sb / sth, chính tả Anh – Mỹ) hoặc AI ghi dạng gốc là một thẻ khác
  const pairs = new Map(), addP = (a, b, why) => { if (a === b) return; const [x, y] = [a, b].sort(), id = x + "|" + y; if (!pairs.has(id) && !ign["dup:" + id]) pairs.set(id, { a: x, b: y, why }); };
  // put somebody down (chê bai) ≠ put something down (ghi lại): hai cụm cùng có chỗ trống mà khác loại (người / vật) → không tính là trùng
  const obj = k => { const p = /\b(sb|somebody|someone|smb|someone's|somebody's|one's|oneself)\b/.test(k), t = /\b(sth|something|st|smt)\b/.test(k); return p && !t ? "p" : t && !p ? "t" : p ? "pt" : ""; };
  const grp = new Map();
  WORDS.forEach(w => { spellVars(canonKey(w.k)).forEach(v => { if (!v) return; const g = grp.get(v) || []; g.forEach(o => { const A = obj(o), B = obj(w.k); if (A && B && A !== B) return;
    addP(o, w.k, canonKey(o) === canonKey(w.k) ? "cùng một từ (khác ngoặc / sb, sth)" : "chính tả Anh – Mỹ"); }); if (!g.includes(w.k)) g.push(w.k); grp.set(v, g); }); });
  WORDS.forEach(w => { const x = w.x, lm = String((x && (x.lemma || (x.ai && x.ai.lemma))) || "").toLowerCase().trim(); if (!lm || lm === w.k || !ktInfl(w.k, lm)) return; const b = KEY[lm] ? lm : findKey(lm); if (b && b !== w.k) addP(w.k, b, `“${w.w}” là dạng chia của “${lm}” (theo phần AI)`); });
  D.dup = [...pairs.values()];
  // ---------- ⑥ đợt 4 (21/12/2026) ----------
  const td = today(), IPAC = /[ˈˌəʃʒθðŋɪʊɔæɑʌːɜɒ]/, nvS = x => norm(String(x || "")).replace(/\([^)]*\)/g, " ").replace(/[^a-z0-9]+/g, " ").replace(/^((mot|su|cai|viec|nhung|cac|nguoi|dieu)\s+)+/, "").trim();
  D.pdf = []; D.nf = []; D.old = []; D.ctx = []; D.en = []; D.d2 = []; D.dang = [];
  WORDS.forEach(w => {
    const k = w.k;
    if (!w.mine && !ign["pdf:" + k]) {   // F: lỗi tách PDF (nghĩa đang hiện — đã sửa bằng ✏️ Sửa nghĩa thì thôi)
      const why = [];
      if (IPAC.test(w.w) || /\+/.test(w.w.replace(/\([^)]*\)/g, "")) || /\(\s*\+/.test(w.w)) why.push("tên thẻ lạ (dính phiên âm / ghi chú ngữ pháp)");
      baseS(w).forEach((x, i) => { const v = String(x[2] || ""); if (IPAC.test(v)) why.push(`nghĩa ${i + 1} có phiên âm lọt vào`); if (/(^|\s)[NVA]\s*\((n|v|adj|adv)\)/i.test(v)) why.push(`nghĩa ${i + 1} có chữ loại từ thừa`); });
      if (why.length) D.pdf.push({ k, why });
    }
    const s0 = SRS[k]; if (s0 && typeof s0.d === "number" && !s0.t && s0.d < td - 30) D.old.push(k);   // B3
    const c = (w.x && w.x.ctx) || (w.ej && w.ej.c) || "";   // C6
    if (c && !ign["ctx:" + k] && !ktCtxHas(w.w, c)) D.ctx.push({ k, c });
    if (enOk(w) && !enFresh(w)) D.en.push(k);   // C8
    if (!ign["d2:" + k]) { const seen = {}; w.s.forEach((x, i) => { const n = nvS(x[2]); if (!n) return; const id = (x[0] || "") + "|" + n; if (seen[id] != null) D.d2.push({ k, a: seen[id] + 1, b: i + 1, v: x[2] }); else seen[id] = i; }); }   // D2
  });
  for (const k of Object.keys(MINE)) { const a = MINE[k] && MINE[k].ai; if (a && a.found === false && !ign["nf:" + k]) D.nf.push(k); }   // C4
  for (const k of Object.keys(FIX)) { const w = KEY[k], v = FIX[k] && FIX[k].v || {}; if (!Object.keys(v).length) continue;   // D3
    if (!w) D.dang.push({ k, why: "nghĩa bạn sửa cho từ không còn trong sổ" }); else { const n = (w.o || []).length; const bad = Object.keys(v).filter(i => +i >= n && v[i] !== ""); if (bad.length) D.dang.push({ k, why: `nghĩa sửa ở vị trí ${bad.map(i => +i + 1).join(", ")} mà thẻ chỉ có ${n} nghĩa` }); } }
  for (const k of Object.keys(XS)) if ((XS[k] || []).length && !KEY[k]) D.dang.push({ k, why: "nghĩa gặp trên web cho từ không còn trong sổ" });
  for (const k of Object.keys(CHK)) { const c = CHK[k]; if (!c || typeof c !== "object") continue; const w = KEY[k];
    if (!w) { if (c.st === "o") D.dang.push({ k, why: "kết quả 🔎 Soát nghĩa cho từ không còn trong sổ" }); continue; }
    const n = baseS(w).length, bad = (c.b || []).filter(i => +i >= n); if (bad.length && c.st === "o") D.dang.push({ k, why: `🔎 Soát nghĩa chỉ vào nghĩa ${bad.map(i => +i + 1).join(", ")} mà thẻ chỉ có ${n} nghĩa` }); }
  D.dang = D.dang.filter(x => !ign["dang:" + x.k]);
  D.chk = chkOpen().map(w => w.k);   // E
  return D;
}
// C6: câu gặp có chứa từ không — dễ dãi hơn formsRx (thẻ điền từ): mỗi chữ chính của từ (≥ 3 ký tự, bỏ sb / sth / someone…) phải có trong câu,
// so theo gốc bỏ 2 chữ cuối (glory → glorifies, depend → dependent, finite → infinitely), không cần liền nhau (sort something out).
function ktCtxHas(word, c) {
  const q = x => String(x || "").toLowerCase().replace(/[’‘`´]/g, "'");
  const t = q(c), ws = q(word).replace(/\([^)]*\)/g, " ").replace(/\+.*$/, "").replace(SBRX, " ").replace(/\b(someone's|somebody's|one's|someone|something)\b/g, " ").split(/[^a-z']+/).filter(x => x.replace(/'/g, "").length >= 3);
  if (!ws.length) return true;
  return ws.every(x => t.includes(x.length > 4 ? x.slice(0, -2) : x.length === 4 ? x.slice(0, 3) : x));
}
function ktInfl(w, b) {   // w có phải dạng chia (-s, -ed, -ing, -er/-est…) của từ đơn b không — tránh bắt cụm (used to → use) hay từ ghép
  if (/[^a-z]/.test(w) || /[^a-z]/.test(b) || w.length <= b.length) return false;
  const st = b.replace(/e$/, ""), y = b.replace(/y$/, "i"), dd = b + b.slice(-1);
  return [b + "s", b + "es", b + "ed", b + "d", b + "ing", st + "ing", y + "es", y + "ed", dd + "ed", dd + "ing", b + "er", b + "est", b + "r", b + "st", y + "er", y + "est", dd + "er", dd + "est"].includes(w);
}
const KD_WARN = ["bad", "lf", "aib", "nom", "pdf", "nf", "chk"];   // ⚠️ (đếm vào tổng cần xem); còn lại ℹ️
const ktDataWarn = () => KT.data ? KD_WARN.reduce((n, k) => n + KT.data[k].length, 0) : 0;
async function ktDataFix(act, btn) {   // nút của từng nhóm đợt 3 (bấm mới chạy)
  const D = KT.data; if (!D || KT.dfix) return;
  if ((act === "lf" || act === "aib") && !aiKey()) { toast("Cần API key AI — mở ⚙️ Cài đặt AI"); return; }
  KT.dfix = act; ktDraw();
  let ok = 0, tot = 0;
  try {
    if (act === "bad") { D.bad.forEach(x => { SRS[x.k] = x.fix; ok++; }); tot = D.bad.length; saveSRS(); }
    else if (act === "lf") { tot = D.lf.length; for (const k of D.lf) if (await lfFix(k)) ok++; }
    else if (act === "aib") {
      const mine = D.aib.filter(x => x.src === "mine").map(x => x.k), auto = D.aib.filter(x => x.src === "auto").map(x => KEY[x.k]).filter(Boolean); tot = mine.length + auto.length;
      for (const k of mine) if (await ktAiMine(k)) ok++;
      for (let i = 0; i < auto.length; i += EB) {   // chạy lại đúng hàm Bổ sung AI: tạm coi như chưa có phần AI, lỗi thì giữ bản cũ
        const ws = auto.slice(i, i + EB); ws.forEach(w => { w.x = null; });
        try { ok += await enrBatch(ws, false); } catch (e) { toast("⚠️ " + aiErr(e)); if (fatalAI(e)) break; }
        finally { ws.forEach(w => { if (!w.x) w.x = MINE[w.k] || AUTO[w.k] || null; }); }
      }
      saveSRS();
    }
    if (window.GTHCloud) GTHCloud.save();
    toast(`🔧 Đã sửa ${ok} / ${tot} mục`);
  } catch (e) { toast("⚠️ " + (typeof aiErr === "function" ? aiErr(e) : e)); }
  KT.dfix = null; KT.data = ktData(); ktDraw();
}
async function ktAiMine(k) {   // C2 · từ tự thêm có phần AI hỏng → AI viết lại (giữ câu gặp, mẹo nhớ; nghĩa bạn đã sửa thì giữ)
  const m0 = MINE[k]; if (!m0) return false;
  try {
    const r = normAI(await aiJSON(aiPrompt(m0.w, m0.ctx || ""), AISCHEMA, m0.w, m0.ctx || ""));
    const m = MINE[k]; if (!m || !r.found || !r.senses.length || ktNoEx(r)) return false;
    const old = m.ai || {}, nv = x => norm(String(x || "")).trim(), oldV = new Set(lfS(old).map(x => nv(x[2])));
    const a = Object.assign({}, r, { word: m.w });
    if (old.memo) { a.memo = old.memo; a.mnemonic = old.mnemonic || a.mnemonic; }
    if (!(m.s || []).length || (m.s || []).every(x => oldV.has(nv(x[2])))) m.s = lfS(a);
    if (!m.emoji) m.emoji = a.emoji || "";
    m.ai = a; m.lemma = m.lemma || a.lemma; m.up = Date.now();
    saveMine(); syncMine(); return true;
  } catch (e) { console.warn("ktAiMine", k, e); return false; }
}
function ktDataHTML() {
  const D = KT.data; if (!D) return "";
  const busy = KT.dfix, key = aiKey(), btn = (act, t) => `<div class="row" style="padding:4px 16px 14px"><button class="btn acc sm" data-ktd="${act}" ${busy ? "disabled" : ""}>${busy === act ? '<span class="spin"></span> Đang sửa…' : t}</button>${(act === "lf" || act === "aib") && !key ? ' <a href="#/ai" class="muted" style="font-size:13px">Cần API key — ⚙️ Cài đặt AI</a>' : ""}</div>`;
  const ign = (kind, id) => `<button class="btn ghost sm" data-kti="${kind}" data-id="${esc(id)}">Bỏ qua</button>`;
  const lst = (ids, f) => ids.slice(0, 60).map(f).join("") + ktMore(ids.length);
  let h = "";
  if (D.bad.length) h += ktBox("d-bad", true, "⚠️", "B2 · Thẻ ôn có số liệu sai", D.bad.length, "Hạn ôn, khoảng ôn, độ dễ hoặc số lần ôn không đúng luật chấm thẻ — thẻ có thể không bao giờ đến hạn hoặc tính sai lịch. Chuẩn hoá = sửa đúng chỗ sai về giá trị an toàn, giữ nguyên phần còn lại.",
    lst(D.bad, x => `<div class="ktr">${ktW(x.k)}<div class="ktv"><span>${esc(x.why.join(" · "))}</span></div></div>`) + btn("bad", `🔧 Chuẩn hoá ${D.bad.length} thẻ`));
  if (D.lf.length) h += ktBox("d-lf", true, "⚠️", "C1 · Phần AI viết cho dạng chia, không phải từ gốc", D.lf.length, "Ví dụ thẻ “mediate” mà nghĩa, phiên âm, ví dụ lại của “mediating”. Sửa = AI viết lại theo dạng gốc (giữ câu gặp, mẹo nhớ; nghĩa bạn đã sửa thì giữ).",
    `<div class="ktchips">${D.lf.slice(0, 60).map(k => ktW(k) + `<span class="muted"> ← ${esc(MINE[k].ai.word)}</span>`).join("")}</div>` + ktMore(D.lf.length) + btn("lf", `🤖 Viết lại ${D.lf.length} từ theo dạng gốc`));
  if (D.aib.length) h += ktBox("d-aib", true, "⚠️", "C2 · Phần AI bị hỏng", D.aib.length, "Phần AI không có nghĩa nào hoặc không có câu ví dụ (lỗi lúc AI trả về). Sửa = AI viết lại phần đó (tốn một ít tiền AI).",
    lst(D.aib, x => `<div class="ktr">${ktW(x.k)}<div class="ktv"><span>${x.src === "mine" ? "từ tự thêm" : "phần AI tự bổ sung"} · ${x.why}</span></div></div>`) + btn("aib", `🤖 Viết lại ${D.aib.length} phần AI`));
  if (D.nom.length) h += ktBox("d-nom", true, "⚠️", "C3 · Từ tự thêm chưa có nghĩa", D.nom.length, "Khi ôn chỉ thấy “(chưa có nghĩa)”. Thường là từ gửi từ extension lúc AI lỗi. Mở trang sửa để tra lại bằng AI hoặc tự ghi nghĩa.",
    lst(D.nom, k => `<div class="ktr">${ktW(k)}<div class="ktv"><span><a class="btn ghost sm" href="#/add/${encodeURIComponent(k)}/edit">✏️ Mở trang sửa</a></span></div></div>`));
  if (D.orph.length) h += ktBox("d-orph", false, "ℹ️", "B1 · Thẻ mồ côi", D.orph.length, "Có tiến độ ôn nhưng từ không còn trong sổ (đã xoá từ). Thẻ này không bao giờ hiện khi ôn; giữ lại để thêm lại từ thì có tiến độ cũ.",
    lst(D.orph, k => `<div class="ktr"><b class="ktw">${esc(k)}</b><div class="ktv"><span>${esc(srsBrief(SRS[k]))}</span><span>${ign("o", k)}</span></div></div>`));
  if (D.dup.length) h += ktBox("d-dup", false, "ℹ️", "D1 · Có thể là thẻ trùng", D.dup.length, "Hai thẻ có vẻ là cùng một từ, ôn riêng nên tiến độ bị chia đôi. Chỉ báo — xem rồi tự quyết (xoá một thẻ ở trang từ) hoặc Bỏ qua.",
    lst(D.dup, x => `<div class="ktr"><span class="ktw">${ktW(x.a)} ⇄ ${ktW(x.b)}</span><div class="ktv"><span>${esc(x.why)}</span><span>${esc(x.a)}: ${esc(srsBrief(SRS[x.a]))}</span><span>${esc(x.b)}: ${esc(srsBrief(SRS[x.b]))}</span><span>${ign("dup", x.a + "|" + x.b)}</span></div></div>`));
  // ⑥ đợt 4 — chỉ báo
  if (D.pdf.length) h += ktBox("d-pdf", true, "⚠️", "F · Lỗi khi tách sổ PDF", D.pdf.length, "Phiên âm hoặc chữ thừa lọt vào nghĩa / tên thẻ lúc đọc file PDF. Nghĩa sai: mở trang từ → ✏️ Sửa nghĩa. Tên thẻ lạ: cần sửa trong dữ liệu sổ (nhờ Claude — tiến độ ôn được chuyển theo).",
    lst(D.pdf, x => `<div class="ktr">${ktW(x.k)}<div class="ktv"><span>${esc(x.why.join(" · "))}</span><span>${esc(baseS(KEY[x.k]).map(s => s[2]).join(" | ").slice(0, 160))}</span><span>${ign("pdf", x.k)}</span></div></div>`));
  if (D.nf.length) h += ktBox("d-nf", true, "⚠️", "C4 · AI báo không phải từ thật", D.nf.length, "Lúc thêm từ, AI trả lời “không tìm thấy từ này” — có thể gõ / bôi đen nhầm chữ, hoặc là tên riêng. Mở trang sửa để tra lại, xoá nếu nhầm, hoặc Bỏ qua.",
    lst(D.nf, k => `<div class="ktr">${ktW(k)}<div class="ktv"><span><a class="btn ghost sm" href="#/add/${encodeURIComponent(k)}/edit">✏️ Mở trang sửa</a> ${ign("nf", k)}</span></div></div>`));
  if (D.chk.length) h += ktBox("d-chk", true, "⚠️", "E · Nghĩa nghi sai chưa xử lý (🔎 Soát nghĩa)", D.chk.length, "AI soát nghĩa thấy có nghĩa có thể dịch sai mà bạn chưa chọn dùng nghĩa đề xuất / tự sửa / giữ nguyên. Khi ôn, mặt sau các thẻ này có dòng ⚠️.",
    `<div class="ktchips">${D.chk.slice(0, 60).map(ktW).join("")}</div>` + ktMore(D.chk.length) + `<div class="row" style="padding:4px 16px 14px"><a class="btn acc sm" href="#/soat">🔎 Mở danh sách Nghĩa cần xem lại</a></div>`);
  if (D.old.length) h += ktBox("d-old", false, "ℹ️", "B3 · Thẻ quá hạn hơn 30 ngày", D.old.length, "Đến hạn từ hơn một tháng trước mà chưa ôn. Lượt ôn luôn lấy thẻ quá hạn lâu nhất trước, nên chỉ cần ôn đều là hết — không cần sửa.",
    `<div class="ktchips">${D.old.slice(0, 60).map(ktW).join("")}</div>` + ktMore(D.old.length));
  if (D.ctx.length) h += ktBox("d-ctx", false, "ℹ️", "C6 · Câu gặp không chứa từ", D.ctx.length, "Câu bạn gặp từ này (dán / bôi đen / eJOY) không có chữ của từ (kể cả dạng -s, -ed, -ing) — thẻ “điền vào câu” sẽ không dùng được câu này. Thường do bôi đen lệch hoặc từ đổi dạng đặc biệt.",
    lst(D.ctx, x => `<div class="ktr">${ktW(x.k)}<div class="ktv"><span>“${esc(x.c.slice(0, 140))}”</span><span>${ign("ctx", x.k)}</span></div></div>`));
  if (D.en.length) h += ktBox("d-en", false, "ℹ️", "C8 · Anh – Anh viết cho nghĩa cũ", D.en.length, "Nghĩa tiếng Việt đã đổi (bạn sửa / thêm nghĩa) sau khi AI viết định nghĩa tiếng Anh. Mở trang từ là tự viết lại (cần API key), hoặc viết hàng loạt ở trang 📖 Anh – Anh.",
    `<div class="ktchips">${D.en.slice(0, 60).map(ktW).join("")}</div>` + ktMore(D.en.length) + `<div class="row" style="padding:4px 16px 14px"><a class="btn ghost sm" href="#/anhanh">📖 Mở trang Anh – Anh</a></div>`);
  if (D.d2.length) h += ktBox("d-d2", false, "ℹ️", "D2 · Nghĩa lặp trong một thẻ", D.d2.length, "Hai nghĩa giống hệt nhau (cùng loại từ) trong cùng một thẻ — thường do sổ PDF ghi từ đó ở hai ngày. Không ảnh hưởng ôn tập; muốn gọn thì ✏️ Sửa nghĩa.",
    lst(D.d2, x => `<div class="ktr">${ktW(x.k)}<div class="ktv"><span>nghĩa ${x.a} = nghĩa ${x.b}: ${esc(x.v)}</span><span>${ign("d2", x.k)}</span></div></div>`));
  if (D.dang.length) h += ktBox("d-dang", false, "ℹ️", "D3 · Ghi chép trỏ tới chỗ không còn", D.dang.length, "Nghĩa bạn sửa, nghĩa gặp trên web hoặc kết quả Soát nghĩa gắn với một từ / một vị trí nghĩa không còn (từ bị xoá, sổ dựng lại). Không hiện ở đâu, không ảnh hưởng ôn tập — giữ lại phòng khi thêm lại từ.",
    lst(D.dang, x => `<div class="ktr"><b class="ktw">${KEY[x.k] ? ktW(x.k) : esc(x.k)}</b><div class="ktv"><span>${esc(x.why)}</span><span>${ign("dang", x.k)}</span></div></div>`));
  return h ? `<h2 style="margin-top:18px">🧪 Dữ liệu trong máy</h2>${h}` : "";
}
async function ktIdle() {   // mở thẳng #/kiemtra: chờ lượt đồng bộ lúc mở trang (bắt đầu sau 0,6 giây) chạy xong, để không so giữa lúc đang kéo dữ liệu
  if (performance.now() < 2500) await ktSleep(2500 - performance.now());
  for (let i = 0; i < 40 && GTHCloud.state() === "saving"; i++) await ktSleep(300);
}
async function ktRun() {
  if (KT && KT.run) return;
  if (!window.GTHCloud || !GTHCloud.auth()) { KT = { err: "auth" }; return ktDraw(); }
  KT = { run: true, step: "thẻ ôn và từ tự thêm" }; ktDraw();
  try {
    await ktIdle();
    const res = {}, idb = {}, D = GTHCloud.docs;
    for (const S of RSYNC) {
      extMerge(S);   // localStorage vừa được ghi từ ngoài (tab khác) → gộp vào bộ nhớ trước khi so
      const L = S.get() || {}, H = rowHashes(S), C = {};
      (await D.pull(S.coll, null)).docs.forEach(d => { C[d.id] = d; });
      res[S.coll] = { g: ktClass(S, L, H, C), loc: Object.keys(L).length, cloud: Object.values(C).filter(d => !d.del).length, C };
    }
    KT.step = "phần AI, Anh – Anh, Từ liên quan, ảnh"; ktDraw();
    await Promise.all([AUTO_READY, EN_READY, REL_READY].filter(Boolean));
    const blobs = new Set(await IDB.all().catch(() => []));
    for (const [coll, , qk, loc] of KIC) {
      const local = loc(), list = await D.list(coll), q = ktQ(qk);
      idb[coll] = { g: ktIdbClass(coll, local, blobs, list, q), loc: local.length, cloud: list.filter(d => !d.del).length, q: q.length };
    }
    KT.step = "hộp thư extension và lịch sử 30 ngày"; ktDraw();
    const inbox = (await GTHCloud.inbox.list()).sort((a, b) => a.t - b.t);
    const hs = ktHist(await D.histAll("stvs"), "stvs", res.stvs.C), hm = ktHist(await D.histAll("stvm"), "stvm", res.stvm.C);
    KT = { t: Date.now(), res, idb, inbox, hist: { dec: hs.dec, gone: hs.gone.concat(hm.gone) }, st: GTHCloud.state(), data: ktData() };
  } catch (e) { KT = { err: (window.GTHCloud && GTHCloud.vnErr ? GTHCloud.vnErr(e) : String(e)) }; }
  ktDraw();
}
const ktCount = (r, ks) => ks.reduce((n, k) => n + r.g[k].length, 0);
const INBOX_OLD = 5 * 60000;   // còn trong hộp thư quá 5 phút (lúc kiểm tra Sổ vừa đồng bộ xong) = không nhận được
function ktTotals() {
  const R = Object.values(KT.res), I = Object.values(KT.idb), old = KT.inbox.filter(x => Date.now() - x.t > INBOX_OLD).length;
  return {
    warn: R.reduce((n, r) => n + ktCount(r, KTWARN), 0) + I.reduce((n, r) => n + ktCount(r, KIWARN), 0) + old + KT.hist.dec.length + ktDataWarn(),
    other: R.reduce((n, r) => n + ktCount(r, ["up", "down", "del"]), 0) + I.reduce((n, r) => n + ktCount(r, ["up", "down"]), 0) + (KT.inbox.length - old),
    fix: R.reduce((n, r) => n + ktCount(r, ["both", "gone", "lost", "miss", "up", "down"]), 0) + I.reduce((n, r) => n + ktCount(r, ["lostq", "gone", "miss", "up", "down"]), 0) + KT.inbox.length
  };
}
async function ktFix() {
  if (!KT || !KT.res || KT.fixing) return;
  KT.fixing = true; ktDraw();
  try {
    for (const S of RSYNC) {
      extMerge(S);
      const L = S.get(), H = rowHashes(S), C = {};
      (await GTHCloud.docs.pull(S.coll, null)).docs.forEach(d => { C[d.id] = d; });   // đọc lại: có thể vừa đổi từ lúc kiểm tra
      const g = ktClass(S, L, H, C);
      for (const id of g.down) { const d = C[id]; if (d.del) { delete L[id]; delete H[id]; } else { L[id] = JSON.parse(d.v); H[id] = rowH(d.v); } }
      for (const id of g.miss) { L[id] = JSON.parse(C[id].v); H[id] = rowH(C[id].v); }
      for (const id of g.both) { const d = C[id], c = JSON.parse(d.v), m = S.pick(L[id], c); L[id] = m; H[id] = rowH(d.v); }   // m khác bản mây → băm khác H → gửi
      for (const id of g.gone.concat(g.lost)) delete H[id];   // chưa khớp → đồng bộ gửi lại bản trên máy
      lput(S.hk, JSON.stringify(H));
      S.save();
    }
    for (const [coll, , qk] of KIC) {   // ② mục máy có mà không chờ gửi → vào hàng chờ; máy thiếu → quên mốc để lần đồng bộ này kéo lại toàn bộ nhóm
      const g = KT.idb[coll].g;
      markMany(qk, g.lostq.concat(g.gone));
      if (g.miss.length) lput("cloud:pull2:" + coll, null);
    }
    await GTHCloud.sync("kiemtra");   // đồng bộ đủ: kéo, gửi hàng chờ, nhận hộp thư (cloudInbox)
    toast("🔧 Đã đồng bộ lại — đang kiểm tra lại…");
  } catch (e) { toast("⚠️ Chưa đồng bộ lại được: " + (GTHCloud.vnErr ? GTHCloud.vnErr(e) : e)); }
  KT.fixing = false; KT.run = false;
  await ktRun();
}
async function ktHistAct(act, coll, id) {   // ④ ↩ lấy lại bản cũ / bỏ qua
  const H = KT && KT.hist; if (!H) return;
  const it = H.dec.concat(H.gone).find(x => x.coll === coll && x.id === id); if (!it) return;
  if (act === "r") {
    if (coll === "stvs") { SRS[id] = it.v; saveSRS(); } else { MINE[id] = it.v; saveMine(); syncMine(); }
    toast(`↩ Đã lấy lại “${ktName(id)}” (bản ${ktDay(it.day)}${it.from ? ", " + it.from + " lần ôn" : ""})`);
    if (window.GTHCloud) GTHCloud.save();
  } else { const ign = get("ktok", {}); if (it.from) ign[id] = it.from; else ign["d:" + coll + ":" + id] = 1; put("ktok", ign); }
  H.dec = H.dec.filter(x => x !== it); H.gone = H.gone.filter(x => x !== it);
  ktDraw();
}

/* ---------- vẽ ---------- */
function ktBrief(coll, v) {
  if (!v) return "—";
  if (coll === "stvs") return srsBrief(v);
  const s = (v.s || []).map(x => x[2]).filter(Boolean), ai = v.ai && (v.ai.senses || []).map(x => x.vi).filter(Boolean);
  return (s.length ? s : ai || []).slice(0, 2).join("; ") + (v.up || v.at ? " · sửa " + new Date(v.up || v.at).toLocaleString("vi-VN") : "");
}
const ktW = id => `<a href="#/w/${encodeURIComponent(id)}" class="ktw">${esc(ktName(id))}</a>`;
function ktRow(coll, id) {
  const S = RSYNC.find(x => x.coll === coll), l = (S.get() || {})[id], d = KT.res[coll].C[id];
  let c = null; try { c = d && !d.del ? JSON.parse(d.v) : null; } catch (e) {}
  return `<div class="ktr">${ktW(id)}<div class="ktv"><span><b>Máy này:</b> ${esc(l ? ktBrief(coll, l) : "không có")}</span><span><b>Trên mây:</b> ${esc(d ? (d.del ? "đã đánh dấu xoá" : ktBrief(coll, c)) : "không có dòng")}</span></div></div>`;
}
const ktMore = n => n > 60 ? `<p class="muted">… và ${fmt(n - 60)} mục nữa (xem đủ trong báo cáo tải về).</p>` : "";
function ktBox(key, warn, ic, t, n, desc, body) {
  return `<details class="card ktg ${warn ? "warn" : ""}" data-ktg="${key}"${warn ? " open" : ""}><summary><span>${ic} ${t}</span><b>${fmt(n)}</b></summary><p class="muted">${desc}</p>${body}</details>`;
}
function ktGroups(coll) {
  const r = KT.res[coll];
  return KTG.filter(([k]) => r.g[k].length).map(([k, ic, t, d]) => { const ids = r.g[k].slice().sort();
    return ktBox(coll + "-" + k, KTWARN.includes(k), ic, t, ids.length, d, ids.slice(0, 60).map(id => ktRow(coll, id)).join("") + ktMore(ids.length)); }).join("");
}
function ktIdbGroups(coll) {
  const r = KT.idb[coll];
  return KIG.filter(([k]) => r.g[k].length).map(([k, ic, t, d]) => { const ids = r.g[k].slice().sort();
    return ktBox(coll + "-" + k, KIWARN.includes(k), ic, t, ids.length, d, `<div class="ktchips">${ids.slice(0, 60).map(ktW).join("")}</div>` + ktMore(ids.length)); }).join("");
}
const ACTN = { add: "➕ thêm vào sổ", due: "🔁 đưa vào ôn hôm nay", sense: "➕ nghĩa mới" };
function ktInbox() {
  if (!KT.inbox.length) return "";
  const old = KT.inbox.filter(x => Date.now() - x.t > INBOX_OLD);
  return `<h2 style="margin-top:18px">📥 Hộp thư extension</h2>` + ktBox("inbox", !!old.length, old.length ? "⚠️" : "⏬", old.length ? "Extension đã gửi mà Sổ chưa nhận" : "Vừa gửi từ extension, Sổ chưa nhận", KT.inbox.length,
    `Từ bạn bấm “Thêm vào sổ” trên extension nằm trong hộp thư cho tới khi Sổ nhận (bình thường vài giây sau khi mở Sổ).${old.length ? " Còn mục để lâu là Sổ nhận không được." : ""} Sửa = nhận ngay.`,
    KT.inbox.slice(0, 60).map(x => { let h = ""; try { h = x.url ? new URL(x.url).hostname : ""; } catch (e) {}
      return `<div class="ktr"><b class="ktw">${esc(x.w || "(không có chữ)")}</b><div class="ktv"><span>${ACTN[x.act] || esc(x.act)} · gửi ${new Date(x.t).toLocaleString("vi-VN")}${h ? " · " + esc(h) : ""}</span><span>${x.ai ? "có phần AI ✓" : "chưa có phần AI (sẽ vào hàng chờ Thêm từ)"}</span></div></div>`; }).join("") + ktMore(KT.inbox.length));
}
function ktHistHTML() {
  const { dec, gone } = KT.hist; if (!dec.length && !gone.length) return "";
  const row = (x, info) => `<div class="ktr">${ktW(x.id)}<div class="ktv"><span>${info}</span><span class="row" style="gap:6px;margin-top:4px"><button class="btn ghost sm" data-kth="r" data-c="${x.coll}" data-id="${esc(x.id)}">↩ Lấy lại bản ${ktDay(x.day)}</button><button class="btn ghost sm" data-kth="i" data-c="${x.coll}" data-id="${esc(x.id)}">Bỏ qua</button></span></div></div>`;
  const ds = dec.slice().sort((a, b) => (b.from - b.to) - (a.from - a.to)), gs = gone.slice().sort((a, b) => String(b.day).localeCompare(String(a.day)));
  return `<h2 style="margin-top:18px">🕘 Lịch sử 30 ngày</h2>`
    + (ds.length ? ktBox("hist-dec", true, "⚠️", "Thẻ ôn bị giảm số lần ôn", ds.length, "Có bản cũ (đầu ngày ghi bên dưới) đã ôn NHIỀU lần hơn bây giờ → có lượt ôn bị mất, thường do hai máy ghi đè nhau. Nếu bạn vừa ↶ hoàn tác hoặc 🕘 khôi phục thẻ đó thì là bình thường — bấm Bỏ qua.",
      ds.slice(0, 60).map(x => row(x, `<b>${x.from}</b> lần ôn (đầu ngày ${ktDay(x.day)}) → bây giờ <b>${x.to}</b> lần`)).join("") + ktMore(ds.length)) : "")
    + (gs.length ? ktBox("hist-gone", false, "ℹ️", "Đã xoá trong 30 ngày", gs.length, "Không còn ở máy lẫn mây (bạn đặt lại thẻ / xoá từ tự thêm). Xoá nhầm thì lấy lại được.",
      gs.slice(0, 60).map(x => row(x, `${KTN[x.coll]} · bản cuối ngày ${ktDay(x.day)}: ${esc(ktBrief(x.coll, x.v))}`)).join("") + ktMore(gs.length)) : "");
}
function viewKiemTra() {
  return `<div class="view kt" style="max-width:860px"><div class="kicker"><a href="#/" style="text-decoration:none">Tổng quan</a> › 🩺 Kiểm tra sổ</div><h1 style="font-size:32px">🩺 Kiểm tra sổ</h1>
  <p class="muted" style="margin-top:0">So sổ trên máy này với bản trên mây: thẻ ôn và từ tự thêm (từng từ), phần AI, Anh – Anh, Từ liên quan, ảnh, hộp thư extension, lịch sử 30 ngày; rồi soát lỗi dữ liệu ngay trong máy. Chỉ đọc, không đổi gì — có lệch thì bấm <b>🔧 Đồng bộ lại</b> (gộp, không xoá dữ liệu của bạn).</p>
  <div id="ktbox"></div></div>`;
}
function ktDraw() {
  const box = $("#ktbox"); if (!box) return;
  if (!KT || (KT.run && !KT.res)) { box.innerHTML = `<div class="card addbox"><span class="spin"></span> Đang so ${esc((KT && KT.step) || "dữ liệu")} với bản trên mây…</div>`; return; }
  if (KT.err === "auth") { box.innerHTML = `<div class="card addbox"><b>Chưa đăng nhập ☁️.</b><p class="muted">Đăng nhập để so sổ trên máy này với bản trên mây.</p><button class="btn acc" data-kt="login">🔐 Đăng nhập</button></div>`; return; }
  if (KT.err) { box.innerHTML = `<div class="note warn">Không kiểm tra được: ${esc(KT.err)}</div><button class="btn" data-kt="run">↻ Thử lại</button>`; return; }
  const R = KT.res, I = KT.idb, T = ktTotals();
  const head = T.warn ? `<div class="ktsum bad">⚠️ <b>${fmt(T.warn)}</b> mục lệch hoặc cần xem${T.other ? ` · ${fmt(T.other)} mục đang chờ đồng bộ` : ""}</div>`
    : T.other ? `<div class="ktsum mid">⏳ Không có gì lệch · <b>${fmt(T.other)}</b> mục đang chờ đồng bộ</div>` : `<div class="ktsum good">✓ Sổ khớp với mây — không lệch mục nào</div>`;
  const err = ["error", "flaky", "offline"].includes(KT.st) ? (() => { let e = null; try { e = JSON.parse(lget("cloud:err", "null")); } catch (x) {} return `<div class="note warn">☁️ Lần lưu gần nhất chưa xong${e && e.m ? ": " + esc(e.m) : ""} — hàng chờ còn nguyên, sẽ gửi lại.</div>`; })() : "";
  const stat = (name, ok, loc, cloud, q) => `<div class="card"><div class="muted">${name}</div><b>${fmt(ok)}</b> / ${fmt(loc)} khớp<div class="muted" style="font-size:13px">trên máy ${fmt(loc)} · trên mây ${fmt(cloud)}${q ? ` · ${fmt(q)} chờ gửi` : ""}</div></div>`;
  box.innerHTML = `${head}${err}
    <div class="ktst">${Object.keys(R).map(c => stat(KTN[c], R[c].g.ok.length, R[c].loc, R[c].cloud)).join("")}${KIC.map(([c, n]) => stat(n, I[c].g.ok.length, I[c].loc, I[c].cloud, I[c].q)).join("")}</div>
    <div class="row" style="margin:12px 0">${T.fix ? `<button class="btn acc" data-kt="fix" ${KT.fixing ? "disabled" : ""}>${KT.fixing ? '<span class="spin"></span> Đang đồng bộ lại…' : `🔧 Đồng bộ lại ${fmt(T.fix)} mục`}</button>` : ""}<button class="btn ghost" data-kt="run" ${KT.run || KT.fixing ? "disabled" : ""}>↻ Kiểm tra lại</button><button class="btn ghost" data-kt="dl">⬇ Tải báo cáo</button></div>
    <p class="muted" style="font-size:13px">Kiểm tra lúc ${new Date(KT.t).toLocaleString("vi-VN")}. Phần AI, Anh – Anh, Từ liên quan, ảnh: chỉ so có / không có (bản nào mới hơn sẽ thắng khi đồng bộ).</p>
    ${Object.keys(R).map(c => ktCount(R[c], KTG.map(x => x[0])) ? `<h2 style="margin-top:18px">${KTN[c]}</h2>${ktGroups(c)}` : "").join("")}
    ${KIC.map(([c, n]) => ktCount(I[c], KIG.map(x => x[0])) ? `<h2 style="margin-top:18px">${n}</h2>${ktIdbGroups(c)}` : "").join("")}
    ${ktInbox()}${ktHistHTML()}${ktDataHTML()}`;
}
function ktReport() {
  const L = [`Kiểm tra sổ — ${new Date(KT.t).toLocaleString("vi-VN")} — ${(GTHCloud.auth() || {}).email || ""}`, ""];
  for (const c of Object.keys(KT.res)) {
    const r = KT.res[c]; L.push(`[${KTN[c]}] trên máy ${r.loc} · trên mây ${r.cloud} · khớp ${r.g.ok.length}`);
    KTG.forEach(([k, ic, t]) => { if (r.g[k].length) L.push(`  ${ic} ${t} (${r.g[k].length}): ${r.g[k].slice().sort().join(", ")}`); });
    L.push("");
  }
  for (const [c, n] of KIC) {
    const r = KT.idb[c]; L.push(`[${n.replace(/^\S+ /, "")}] trên máy ${r.loc} · trên mây ${r.cloud} · có ở cả hai ${r.g.ok.length} · hàng chờ ${r.q}`);
    KIG.forEach(([k, ic, t]) => { if (r.g[k].length) L.push(`  ${ic} ${t} (${r.g[k].length}): ${r.g[k].slice().sort().join(", ")}`); });
    L.push("");
  }
  L.push(`[Hộp thư extension] ${KT.inbox.length} mục chưa nhận`); KT.inbox.forEach(x => L.push(`  ${x.w} · ${x.act} · ${new Date(x.t).toLocaleString("vi-VN")} · ${x.url || ""}`)); L.push("");
  L.push(`[Lịch sử 30 ngày] ${KT.hist.dec.length} thẻ giảm số lần ôn · ${KT.hist.gone.length} mục đã xoá`);
  KT.hist.dec.forEach(x => L.push(`  ⚠️ ${x.id}: ${x.from} lần (đầu ngày ${x.day}) → ${x.to} lần`));
  KT.hist.gone.forEach(x => L.push(`  ℹ️ ${KTN[x.coll]} đã xoá: ${x.id} (bản ${x.day})`));
  const DD = KT.data; L.push("", `[Dữ liệu trong máy] B2 ${DD.bad.length} · C1 ${DD.lf.length} · C2 ${DD.aib.length} · C3 ${DD.nom.length} · B1 ${DD.orph.length} · D1 ${DD.dup.length}`);
  DD.bad.forEach(x => L.push(`  ⚠️ B2 ${x.k}: ${x.why.join(", ")} · ${JSON.stringify(SRS[x.k])}`));
  DD.lf.forEach(k => L.push(`  ⚠️ C1 ${k} ← ${MINE[k].ai.word}`));
  DD.aib.forEach(x => L.push(`  ⚠️ C2 ${x.k} (${x.src}): ${x.why}`));
  DD.nom.forEach(k => L.push(`  ⚠️ C3 ${k}: chưa có nghĩa`));
  DD.orph.forEach(k => L.push(`  ℹ️ B1 ${k}: ${JSON.stringify(SRS[k])}`));
  DD.dup.forEach(x => L.push(`  ℹ️ D1 ${x.a} ⇄ ${x.b}: ${x.why}`));
  L.push("", `[Đợt 4] F ${DD.pdf.length} · C4 ${DD.nf.length} · E ${DD.chk.length} · B3 ${DD.old.length} · C6 ${DD.ctx.length} · C8 ${DD.en.length} · D2 ${DD.d2.length} · D3 ${DD.dang.length}`);
  DD.pdf.forEach(x => L.push(`  ⚠️ F ${x.k}: ${x.why.join(", ")}`));
  DD.nf.forEach(k => L.push(`  ⚠️ C4 ${k}: AI báo không phải từ thật`));
  DD.chk.forEach(k => L.push(`  ⚠️ E ${k}: nghĩa nghi sai chưa xử lý`));
  if (DD.old.length) L.push(`  ℹ️ B3 quá hạn > 30 ngày: ${DD.old.join(", ")}`);
  DD.ctx.forEach(x => L.push(`  ℹ️ C6 ${x.k}: ${x.c}`));
  if (DD.en.length) L.push(`  ℹ️ C8 Anh – Anh theo nghĩa cũ: ${DD.en.join(", ")}`);
  DD.d2.forEach(x => L.push(`  ℹ️ D2 ${x.k}: nghĩa ${x.a} = nghĩa ${x.b} (${x.v})`));
  DD.dang.forEach(x => L.push(`  ℹ️ D3 ${x.k}: ${x.why}`));
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([L.join("\n")], { type: "text/plain;charset=utf-8" }));
  a.download = "kiem-tra-so-" + new Date().toISOString().slice(0, 10) + ".txt"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function ktOpen() {   // route() gọi; lần mở trang đầu tiên route() chạy trước stv_sync.js / cloud.js → đợi trang nạp xong
  let rs = false; try { rs = !!RSYNC; } catch (e) {}   // RSYNC là const của stv_sync.js: chưa chạy tới thì typeof cũng ném lỗi
  if (!window.GTHCloud || !rs) { if (!ktOpen.w) { ktOpen.w = 1; window.addEventListener("load", () => { if ((location.hash.split("/")[1] || "") === "kiemtra") ktOpen(); }, { once: true }); } return ktDraw(); }
  if (!KT || KT.err || (KT.t && Date.now() - KT.t > 30000)) { if (KT && KT.run) return ktDraw(); KT = null; ktRun(); } else ktDraw(); }
document.addEventListener("click", e => {
  const fd = e.target.closest("[data-ktd]"); if (fd) { e.preventDefault(); ktDataFix(fd.dataset.ktd); return; }
  const ig = e.target.closest("[data-kti]"); if (ig) { e.preventDefault(); const o = get("ktok", {}); o[ig.dataset.kti + ":" + ig.dataset.id] = 1; put("ktok", o); if (KT && KT.res) { KT.data = ktData(); ktDraw(); } return; }
  const h = e.target.closest("[data-kth]"); if (h) { e.preventDefault(); ktHistAct(h.dataset.kth, h.dataset.c, h.dataset.id); return; }
  const b = e.target.closest("[data-kt]"); if (!b) return; e.preventDefault();
  const a = b.dataset.kt;
  if (a === "run") { KT = null; ktRun(); }
  else if (a === "fix") ktFix();
  else if (a === "dl" && KT && KT.res) ktReport();
  else if (a === "login" && window.GTHCloud) GTHCloud.login("in");
});
