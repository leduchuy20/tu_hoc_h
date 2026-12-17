/* ================= 🩺 KIỂM TRA SỔ (#/kiemtra) — 17/12/2026 =================
   CHỈ ĐỌC: so dữ liệu trên máy này với bản trên mây, nút “🔧 Đồng bộ lại” (ktFix) mới ghi, và không bao giờ xoá dữ liệu trên máy.
   ① Đợt 1 (A1–A3) — thẻ ôn (docs coll stvs) + từ tự thêm (stvm), so TỪNG TỪ cả nội dung (đọc toàn bộ, xem stv_sync.js). Bên nào đổi được biết
     nhờ băm dòng lần khớp gần nhất (cloud:pullh:<coll>): bản máy khác băm đó = máy đã đổi; bản mây khác băm đó = mây đã đổi. Nhóm KTG.
   ② Đợt 2 · A4 — phần AI (stvx ↔ AUTO), Anh – Anh (stve ↔ EN), Từ liên quan (stvr ↔ REL), ảnh của bạn (stvi ↔ MINE.img.src = own + blob
     trong IndexedDB): chỉ so CÓ / KHÔNG (docs.list = id, del, updated_at — không tải nội dung, Từ liên quan ~6.700 mục) + hàng chờ gửi
     (cloud:xdirty / idirty / edirty / rdirty). Mục trên mây đổi SAU mốc kéo (cloud:pull2:<coll>, lùi 60 giây như docsPull) = máy chưa kéo tới. Nhóm KIG.
   ③ Đợt 2 · A5 — hộp thư extension (bảng inbox): còn mục là Sổ chưa nhận (bình thường Sổ nhận ngay khi mở / đồng bộ rồi xoá khỏi hộp thư).
   ④ Đợt 2 · A6 — lịch sử 30 ngày (docs_history = bản TRƯỚC lần sửa đầu tiên mỗi ngày): thẻ ôn có bản cũ ôn NHIỀU lần hơn hiện tại = mất lượt ôn
     (hoặc bạn đã ↶ hoàn tác / 🕘 khôi phục); thẻ / từ tự thêm đã xoá trong 30 ngày. Từng từ: “↩ Lấy lại bản cũ” / “Bỏ qua” (stv:ktok, đồng bộ). */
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
      if (Q.has(id)) g.up.push(id); else if (live) (newer(d) ? g.down : g.miss).push(id); else g.imglost.push(id);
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
    KT = { t: Date.now(), res, idb, inbox, hist: { dec: hs.dec, gone: hs.gone.concat(hm.gone) }, st: GTHCloud.state() };
  } catch (e) { KT = { err: (window.GTHCloud && GTHCloud.vnErr ? GTHCloud.vnErr(e) : String(e)) }; }
  ktDraw();
}
const ktCount = (r, ks) => ks.reduce((n, k) => n + r.g[k].length, 0);
const INBOX_OLD = 5 * 60000;   // còn trong hộp thư quá 5 phút (lúc kiểm tra Sổ vừa đồng bộ xong) = không nhận được
function ktTotals() {
  const R = Object.values(KT.res), I = Object.values(KT.idb), old = KT.inbox.filter(x => Date.now() - x.t > INBOX_OLD).length;
  return {
    warn: R.reduce((n, r) => n + ktCount(r, KTWARN), 0) + I.reduce((n, r) => n + ktCount(r, KIWARN), 0) + old + KT.hist.dec.length,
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
  <p class="muted" style="margin-top:0">So sổ trên máy này với bản trên mây: thẻ ôn và từ tự thêm (từng từ), phần AI, Anh – Anh, Từ liên quan, ảnh, hộp thư extension, và lịch sử 30 ngày. Chỉ đọc, không đổi gì — có lệch thì bấm <b>🔧 Đồng bộ lại</b> (gộp, không xoá dữ liệu của bạn).</p>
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
    ${ktInbox()}${ktHistHTML()}`;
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
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([L.join("\n")], { type: "text/plain;charset=utf-8" }));
  a.download = "kiem-tra-so-" + new Date().toISOString().slice(0, 10) + ".txt"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function ktOpen() {   // route() gọi; lần mở trang đầu tiên route() chạy trước stv_sync.js / cloud.js → đợi trang nạp xong
  let rs = false; try { rs = !!RSYNC; } catch (e) {}   // RSYNC là const của stv_sync.js: chưa chạy tới thì typeof cũng ném lỗi
  if (!window.GTHCloud || !rs) { if (!ktOpen.w) { ktOpen.w = 1; window.addEventListener("load", () => { if ((location.hash.split("/")[1] || "") === "kiemtra") ktOpen(); }, { once: true }); } return ktDraw(); }
  if (!KT || KT.err || (KT.t && Date.now() - KT.t > 30000)) { if (KT && KT.run) return ktDraw(); KT = null; ktRun(); } else ktDraw(); }
document.addEventListener("click", e => {
  const h = e.target.closest("[data-kth]"); if (h) { e.preventDefault(); ktHistAct(h.dataset.kth, h.dataset.c, h.dataset.id); return; }
  const b = e.target.closest("[data-kt]"); if (!b) return; e.preventDefault();
  const a = b.dataset.kt;
  if (a === "run") { KT = null; ktRun(); }
  else if (a === "fix") ktFix();
  else if (a === "dl" && KT && KT.res) ktReport();
  else if (a === "login" && window.GTHCloud) GTHCloud.login("in");
});
