/* ================= ☁️ THẺ ÔN + TỪ TỰ THÊM: MỖI TỪ MỘT DÒNG TRÊN MÂY (12/12/2026) =================
   Kế hoạch: Claude Doc “Tách tiến độ ôn (stv:srs) theo từng từ: kế hoạch”. Giai đoạn 2 (12/12/2026) ghi song song khối kv cũ + từng dòng;
   GIAI ĐOẠN 3 (17/12/2026): CHỈ còn từng dòng — cloud.js không đồng bộ khối kv stv:srs / stv:mine nữa (ROWK), chỉ gộp một lần khối kv do bản trang
   cũ ghi lại (legacyKv); Sổ ghi stv:srs / stv:mine vẫn hẹn lưu → hook này gửi. Trang tổng chỉ kéo (rowsRead của cloud.js). Bảng docs:
     stvs/{từ} = thẻ ôn {r, i, e, l, d, t?, h?, n?} · stvm/{từ} = mục từ tự thêm (cả phần AI) · del = true khi máy này xoá.
   Mỗi lần sửa / xoá một dòng, trigger docs_hist (schema.sql 5b) giữ bản cũ — một bản / dòng / ngày, 30 ngày → “🕘 Lịch sử thẻ” ở trang từ.
   Trên máy: cloud:pullh:<coll> = băm từng dòng lần khớp với mây gần nhất (biết dòng nào cần gửi / bị xoá); cloud:pull2:<coll> = mốc kéo.
   Cả hai mang tiền tố cloud:pull nên tự quên khi đổi tài khoản (clearPull của cloud.js).
   Gộp khi hai máy cùng sửa một từ: thẻ ôn nhiều lần hơn thắng (giống cloud.js); từ tự thêm: bản có up / at mới hơn thắng.
   🛡️ Không gửi xoá hàng loạt: xoá > 20 dòng, hoặc số dòng tụt > 5% → băng đỏ của cloud.js (GTHCloud.guard), chờ bạn xác nhận. */
const RSYNC = [
  { coll: "stvs", k: "stv:srs", hk: "cloud:pullh:stvs", pk: "cloud:pull2:stvs", get: () => SRS,
    pick: (l, r) => (typeof l.r === "number" && typeof r.r === "number" && (r.r > l.r || (r.r === l.r && (r.d || 0) > (l.d || 0)))) ? r : l, save: () => saveSRS() },
  { coll: "stvm", k: "stv:mine", hk: "cloud:pullh:stvm", pk: "cloud:pull2:stvm", get: () => MINE,
    pick: (l, r) => ((r.up || r.at || 0) > (l.up || l.at || 0)) ? r : l, save: () => { saveMine(); syncMine(); } }
];
const rowH = s => (window.GTHCloud ? GTHCloud.hash(s) : String(s.length));
function rowHashes(S) { try { return JSON.parse(lget(S.hk, "{}")) || {}; } catch (e) { return {}; } }
function rowDiff(S) {   // dòng cần gửi (đổi / mới) và dòng cần xoá so với lần khớp với mây gần nhất
  const L = S.get() || {}, H = rowHashes(S), up = [], del = [];
  for (const k of Object.keys(L)) if (L[k] && rowH(JSON.stringify(L[k])) !== H[k]) up.push(k);
  for (const k of Object.keys(H)) if (!(k in L)) del.push(k);
  return { L, H, up, del };
}
function rowPending() {   // cloud.js cộng vào “chờ gửi” (nhãn ☁️) và chạy hook “quick” khi > 0
  if (!window.GTHCloud || !GTHCloud.auth()) return 0;
  let n = 0;
  for (const S of RSYNC) { extMerge(S); if (lget(S.pk, null) === null) { n++; continue; } const d = rowDiff(S); n += d.up.length + d.del.length; }   // chưa kéo lần đầu → coi như còn việc
  return n;
}
(window.GTH_CLOUD_PENDING = window.GTH_CLOUD_PENDING || []).push(rowPending);

function memMerge(S) {   // localStorage có thể vừa được ghi từ ngoài trang (cloud.js kéo khối kv của máy khác, tab khác) → gộp vào bộ nhớ trước, để lần lưu sau không ghi đè mất
  let o = null; try { o = JSON.parse(localStorage.getItem(S.k) || "{}"); } catch (e) { return 0; }
  if (!o || typeof o !== "object") return 0;
  const L = S.get(); let n = 0;
  for (const k of Object.keys(o)) {
    const a = L[k], b = o[k]; if (!b || typeof b !== "object") continue;
    if (!a) { L[k] = b; n++; } else if (JSON.stringify(a) !== JSON.stringify(b)) { const m = S.pick(a, b); if (m !== a) { L[k] = m; n++; } }
  }
  return n;
}
/* Bộ nhớ trang (SRS, MINE) là nguồn ghi vào localStorage. Nếu localStorage bị ghi từ NGOÀI trang (cloud.js kéo khối kv của máy khác mà chưa
   mở lại trang, tab khác…) thì lần lưu sau của trang sẽ ghi đè mất phần đó → trước mỗi lần lưu / đồng bộ, thấy khác bản trang ghi lần cuối thì gộp
   vào bộ nhớ trước. Chỉ gộp khi đúng là có thay đổi từ ngoài, để ↶ Hoàn tác / khôi phục (làm thẻ “ít lần ôn hơn”) không bị gộp ngược lại. */
const LASTRAW = {};
RSYNC.forEach(S => { try { LASTRAW[S.k] = localStorage.getItem(S.k); } catch (e) {} });
function extMerge(S) { let raw = null; try { raw = localStorage.getItem(S.k); } catch (e) {} if (raw === LASTRAW[S.k] || raw === null) return 0; return memMerge(S); }
/* Ghi theo THỨ TỰ KHOÁ CỐ ĐỊNH (12/12/2026): hai máy cùng nội dung → cùng chuỗi → cùng băm. Trước đây máy B nhận lượt ôn của máy A qua từng dòng
   rồi lưu lại với thứ tự khoá khác → băm khác → B gửi lại khối kv → máy A (đang ôn) thấy “Máy khác vừa lưu tiến độ mới” / tự mở lại trang. */
const sortedJSON = o => { const r = {}; Object.keys(o || {}).sort().forEach(k => { r[k] = o[k]; }); return JSON.stringify(r); };
saveSRS = function () {
  const n = extMerge(RSYNC[0]);
  try { localStorage.setItem(P + "srs", sortedJSON(SRS)); } catch (e) {}
  saveSum(); badge();
  try { LASTRAW["stv:srs"] = localStorage.getItem("stv:srs"); } catch (e) {}
  return n;
};
saveMine = function () {
  extMerge(RSYNC[1]);
  try { localStorage.setItem(P + "mine", sortedJSON(MINE)); } catch (e) { toast("⚠️ Bộ nhớ trình duyệt đã đầy — hãy Xuất từ của tôi rồi xoá bớt"); return false; }
  try { LASTRAW["stv:mine"] = localStorage.getItem("stv:mine"); } catch (e) {}
  return true;
};
/* ---------- ⚡ Cập nhật tại chỗ khi máy khác lưu (12/12/2026): Sổ từ vựng không mở lại trang vì bất kỳ khoá nào ----------
   cloud.js kéo khoá mới về localStorage rồi gọi GTH_CLOUD_PULLED(keys): đọc lại các bản trang giữ trong bộ nhớ (SRS, MINE gộp; FIX, XS, CHK, PREF, LOG
   thay), áp lại nghĩa sửa / nghĩa bổ sung (syncMine), vẽ lại trang đang xem. Đang ôn, đang gõ, đang mở khung xem nhanh → chờ xong mới vẽ lại. */
window.GTH_CLOUD_LIVE = () => true;
let LIVE_WAIT = false;
function liveBusy() {
  const a = document.activeElement;
  return document.documentElement.classList.contains("srs-on") || !!$("#peek") || !!(a && a.matches && a.matches("input, textarea, select, [contenteditable=true]"));
}
function liveRedraw() {
  if (liveBusy()) { LIVE_WAIT = true; return; }
  LIVE_WAIT = false; const y = window.scrollY; route(); window.scrollTo(0, y);
}
document.addEventListener("focusout", () => setTimeout(() => { if (LIVE_WAIT && !liveBusy()) liveRedraw(); }, 60));
document.addEventListener("click", () => setTimeout(() => { if (LIVE_WAIT && !liveBusy()) liveRedraw(); }, 400));   // đóng khung xem nhanh, thoát lượt ôn…
window.addEventListener("hashchange", () => { LIVE_WAIT = false; });   // đổi trang thì route() vẽ mới
(window.GTH_CLOUD_PULLED = window.GTH_CLOUD_PULLED || []).push(keys => {
  let redraw = false, sm = false;
  for (const S of RSYNC) if (keys.includes(S.k)) {
    const m = extMerge(S);
    if (m) { S.save(); redraw = true; } else { try { LASTRAW[S.k] = localStorage.getItem(S.k); } catch (e) {} }
    if (S.k === "stv:mine") sm = true;
  }
  const has = k => keys.includes("stv:" + k);
  if (has("fix")) { FIX = get("fix", {}); sm = true; }
  if (has("xs")) { XS = get("xs", {}); sm = true; }
  if (has("chk")) CHK = get("chk", {});
  if (has("prefs")) Object.assign(PREF, get("prefs", {}));
  if (has("log")) LOG = get("log", {});
  if (has("dark")) setTheme(get("dark", false));
  if (sm) syncMine();
  badge();
  if (redraw || keys.some(k => k.startsWith("stv:") && !["stv:srs", "stv:mine", "stv:summary", "stv:newlog", "stv:dark"].includes(k))) liveRedraw();
});
async function rowSync(C, S, mode) {
  let H = rowHashes(S), changed = extMerge(S);
  /* 17/12/2026 (Giai đoạn 3): LUÔN kéo dòng mới trước khi gửi, kể cả lần lưu nhanh (chỉ dòng đổi sau mốc — thường rỗng). Trước đây lần lưu nhanh gửi
     thẳng: máy B (đang mở bản cũ) ôn cùng thẻ với máy A rồi gửi → ghi đè lượt ôn của A trên mây, A kéo về thì mất lượt của mình. Giai đoạn 2 khối kv
     gộp lại nên không lộ; giờ chỉ còn từng dòng → kéo + gộp (thẻ ôn nhiều lần hơn thắng) rồi mới gửi. */
  if (mode !== "quick" || lget(S.pk, null) === null || rowDiff(S).up.length) {
    let mark = null; try { mark = JSON.parse(lget(S.pk, "null")); } catch (e) {}
    const full = !mark, seen = new Set();
    const apply = docs => {
      const L = S.get();
      for (const d of docs) {
        const k = d.id; seen.add(k);
        const l = L[k], lh = l ? rowH(JSON.stringify(l)) : null, mine = lh === H[k];   // mine: máy này chưa sửa từ lần khớp với mây
        if (d.del) { if (l && mine) { delete L[k]; changed++; } delete H[k]; continue; }
        let c = null; try { c = JSON.parse(d.v); } catch (e) {}
        if (!c || typeof c !== "object") continue;
        const ch = rowH(d.v);
        if (ch === H[k]) continue;   // mây không đổi so với lần khớp (vd. chính máy này vừa gửi) → giữ thay đổi của máy này
        if (!l || mine) { if (lh !== ch) { L[k] = c; changed++; } }   // chỉ mây đổi (hoặc máy này chưa có) → lấy bản trên mây
        else if (lh !== ch) { const m = S.pick(l, c); if (m !== l) { L[k] = m; changed++; } }   // cả hai cùng đổi → gộp
        H[k] = ch;
      }
      lput(S.hk, JSON.stringify(H));
    };
    if (full) {
      const res = await C.docs.pull(S.coll, null); apply(res.docs);
      for (const k of Object.keys(H)) if (!seen.has(k)) delete H[k];   // mây không có dòng này → gửi lại
      lput(S.hk, JSON.stringify(H));
      if (res.mark) lput(S.pk, JSON.stringify(res.mark)); else lput(S.pk, JSON.stringify({ t: "", id: "" }));
    } else { const r = await C.docs.pull(S.coll, mark, async (docs, cur) => { apply(docs); lput(S.pk, JSON.stringify(cur)); }); if (r.mark) lput(S.pk, JSON.stringify(r.mark)); }
  }
  if (changed) {
    S.save();
    const a = location.hash.split("/")[1] || "";
    if (["", "w", "day", "mine", "lich", "thongke"].includes(a)) { const y = window.scrollY; route(); window.scrollTo(0, y); }
  }
  // gửi: dòng đổi / mới, và dòng đã xoá (trừ khi xoá hàng loạt chưa được xác nhận)
  const d = rowDiff(S), hc = Object.keys(d.H).length, lc = Object.keys(d.L).length;
  let dels = d.del;
  if (dels.length && (dels.length > 20 || C.tooFew(hc, lc)) && !C.guardOk(S.k, lc)) { C.guard(S.k, hc, lc, "out"); dels = []; }
  const items = d.up.map(k => ({ id: k, v: JSON.stringify(d.L[k]) })).concat(dels.map(k => ({ id: k, v: null })));
  H = d.H;
  for (let i = 0; i < items.length;) {
    const part = []; let bytes = 0;
    while (i < items.length && part.length < 100) { const n = (items[i].v ? items[i].v.length : 0) + 200; if (part.length && bytes + n > 2e6) break; part.push(items[i]); bytes += n; i++; }
    await C.docs.push(S.coll, part);
    const cur = rowHashes(S);   // đọc lại: lần kéo khác có thể vừa ghi
    part.forEach(it => { if (it.v == null) delete cur[it.id]; else cur[it.id] = rowH(it.v); });
    lput(S.hk, JSON.stringify(cur));
  }
}
const ROWRUN = {};
async function cloudRows(C, mode) {
  if (!C.auth() || !C.cfg() || !C.guard) return;
  for (const S of RSYNC) {   // tuần tự, mỗi nhóm một khoá chạy: không để hai lần đồng bộ cùng nhóm chồng nhau (băm dòng ghi đè nhau)
    while (ROWRUN[S.coll]) { try { await ROWRUN[S.coll]; } catch (e) {} if (mode === "quick") break; }
    if (ROWRUN[S.coll]) continue;
    ROWRUN[S.coll] = rowSync(C, S, mode);
    try { await ROWRUN[S.coll]; } finally { delete ROWRUN[S.coll]; }
  }
}
(window.GTH_CLOUD_HOOKS = window.GTH_CLOUD_HOOKS || []).push(cloudRows);

/* ---------- 🕘 Lịch sử thẻ (trang từ): các bản cũ của thẻ ôn trong 30 ngày (docs_history), khôi phục một bản ---------- */
let SHIST = null;   // { k, rows: [{day, v, del}], undo: thẻ trước khi khôi phục }
function srsBrief(c) {
  if (!c) return "chưa vào lịch ôn";
  const st = c.i >= 21 ? "đã thuộc" : c.r ? "đang học" : "mới / vừa quên";
  return `${st} · đã ôn ${revN(c) || 0} lần · khoảng ôn ${c.h ? c.h + " giờ" : (c.i || 0) + " ngày"} · hạn ${dayDate(c.d)}`;
}
function shistDraw() {
  const box = $("#shist"); if (!box || !SHIST) return;
  const cur = SRS[SHIST.k], rows = SHIST.rows;
  box.innerHTML = `<div class="kicker">🕘 Lịch sử thẻ · ${esc(KEY[SHIST.k] ? KEY[SHIST.k].w : SHIST.k)}</div>
    <div class="shr now"><div><b>Hiện tại</b><div class="muted">${esc(srsBrief(cur))}</div></div></div>
    ${SHIST.err ? `<div class="note warn">${esc(SHIST.err)}</div>` : rows == null ? `<div class="muted"><span class="spin"></span> Đang đọc lịch sử trên mây…</div>`
      : !rows.length ? `<div class="muted" style="font-size:14px">Chưa có bản cũ. Mỗi ngày thẻ đổi, máy chủ giữ lại bản đầu ngày trong 30 ngày.</div>`
      : rows.map((r, i) => { let c = null; try { c = r.del ? null : JSON.parse(r.v); } catch (e) {} const same = JSON.stringify(c) === JSON.stringify(cur || null);
          return `<div class="shr"><div><b>Trước lần sửa ngày ${esc(r.day.split("-").reverse().slice(0, 2).join("/"))}</b><div class="muted">${r.del ? "thẻ đã bị bỏ khỏi lịch" : esc(srsBrief(c))}</div></div>${same ? `<span class="muted" style="font-size:13px">giống hiện tại</span>` : `<button class="btn ghost sm" data-shr="${i}">Khôi phục bản này</button>`}</div>`; }).join("")}
    ${SHIST.undo !== undefined ? `<div class="row" style="margin-top:10px"><button class="btn sm" data-shr="undo">↶ Hoàn tác lần khôi phục</button></div>` : ""}
    <p class="muted" style="font-size:12.5px;margin:10px 0 0">Khôi phục ghi bản đó thành thẻ hiện tại (và gửi lên mây như một lần sửa bình thường). Từ tự thêm và thẻ ôn đều được giữ lịch sử.</p>`;
}
async function shistOpen(k) {
  if (!window.GTHCloud || !GTHCloud.auth()) { toast("☁️ Đăng nhập để xem lịch sử thẻ trên mây"); return; }
  SHIST = { k, rows: null }; peek(`<div id="shist"></div>`); shistDraw();
  try { SHIST.rows = await GTHCloud.docs.hist("stvs", k); } catch (e) { SHIST.err = "Không đọc được lịch sử: " + GTHCloud.vnErr(e); }
  shistDraw();
}
document.addEventListener("click", e => {
  const o = e.target.closest("[data-shist]"); if (o) { e.preventDefault(); e.stopPropagation(); shistOpen(o.dataset.shist); return; }
  const b = e.target.closest("#shist [data-shr]"); if (!b || !SHIST) return;
  e.preventDefault(); const k = SHIST.k;
  if (b.dataset.shr === "undo") { if (SHIST.undo) SRS[k] = SHIST.undo; else delete SRS[k]; delete SHIST.undo; saveSRS(); toast("↶ Đã hoàn tác"); }
  else {
    const r = SHIST.rows[+b.dataset.shr]; let c = null; try { c = r.del ? null : JSON.parse(r.v); } catch (er) { return; }
    SHIST.undo = SRS[k] ? JSON.parse(JSON.stringify(SRS[k])) : null;
    if (c) SRS[k] = c; else delete SRS[k];
    saveSRS(); toast("🕘 Đã khôi phục thẻ về bản ngày " + r.day.split("-").reverse().slice(0, 2).join("/"));
  }
  shistDraw();
  if ((location.hash.split("/")[1] || "") === "w") { const y = window.scrollY; route(); window.scrollTo(0, y); }
}, true);
