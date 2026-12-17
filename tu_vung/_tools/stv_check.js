/* ================= 🩺 KIỂM TRA SỔ (#/kiemtra) — 17/12/2026, đợt 1: A1–A3 =================
   So TỪNG TỪ trên máy với bản trên mây (bảng docs: coll stvs = thẻ ôn, stvm = từ tự thêm — xem stv_sync.js). Bên nào đổi được biết nhờ băm dòng
   lần khớp gần nhất (cloud:pullh:<coll>, RSYNC[].hk): bản trên máy khác băm đó = máy đã đổi; bản trên mây khác băm đó = mây đã đổi.
   Nhóm (KTG): ok khớp · up máy đổi, chưa gửi · down mây đổi, máy chưa nhận (gồm “máy khác đã xoá”) · both cả hai cùng đổi khác nhau ·
     gone máy có (đã sửa) mà mây đánh dấu xoá · lost từng khớp mà mây không còn dòng · miss mây có mà máy chưa từng có · del máy xoá, chưa gửi xoá.
   CHỈ ĐỌC. Nút “🔧 Đồng bộ lại” (ktFix) mới ghi: lấy bản mây khi chỉ mây đổi, gộp khi cả hai đổi (S.pick: thẻ ôn nhiều lần hơn thắng / từ tự thêm
   bản mới hơn thắng), giữ bản máy + gửi lại khi mây xoá / mất dòng, lấy về máy khi máy thiếu — KHÔNG xoá gì của máy (trừ “máy khác đã xoá” khi máy
   chưa đổi từ đó — giống đồng bộ thường) rồi đồng bộ đủ, kiểm tra lại. */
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
var KT = null;   // { run, err, t, res: {coll: {g: {nhóm: [id]}, loc, cloud, C: {id: doc}}} }
const ktCanon = v => JSON.stringify(v, (k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, kk) => (o[kk] = x[kk], o), {}) : x);
function ktClass(S, L, H, C) {   // phân nhóm từng từ của một nhóm dữ liệu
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
const ktSleep = ms => new Promise(r => setTimeout(r, ms));
async function ktIdle() {   // mở thẳng #/kiemtra: chờ lượt đồng bộ lúc mở trang (bắt đầu sau 0,6 giây) chạy xong, để không so giữa lúc đang kéo dữ liệu
  if (performance.now() < 2500) await ktSleep(2500 - performance.now());
  for (let i = 0; i < 40 && GTHCloud.state() === "saving"; i++) await ktSleep(300);
}
async function ktRun() {
  if (KT && KT.run) return;
  if (!window.GTHCloud || !GTHCloud.auth()) { KT = { err: "auth" }; return ktDraw(); }
  KT = { run: true }; ktDraw();
  try {
    await ktIdle();
    const res = {};
    for (const S of RSYNC) {
      extMerge(S);   // localStorage vừa được ghi từ ngoài (tab khác) → gộp vào bộ nhớ trước khi so
      const L = S.get() || {}, H = rowHashes(S), C = {};
      (await GTHCloud.docs.pull(S.coll, null)).docs.forEach(d => { C[d.id] = d; });
      res[S.coll] = { g: ktClass(S, L, H, C), loc: Object.keys(L).length, cloud: Object.values(C).filter(d => !d.del).length, C };
    }
    KT = { t: Date.now(), res };
  } catch (e) { KT = { err: (window.GTHCloud && GTHCloud.vnErr ? GTHCloud.vnErr(e) : String(e)) }; }
  ktDraw();
}
const ktCount = (r, ks) => ks.reduce((n, k) => n + r.g[k].length, 0);
function ktFixable() { return KT && KT.res ? Object.values(KT.res).reduce((n, r) => n + ktCount(r, ["both", "gone", "lost", "miss", "up", "down"]), 0) : 0; }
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
    await GTHCloud.sync("kiemtra");
    toast("🔧 Đã đồng bộ lại — đang kiểm tra lại…");
  } catch (e) { toast("⚠️ Chưa đồng bộ lại được: " + (GTHCloud.vnErr ? GTHCloud.vnErr(e) : e)); }
  KT.fixing = false; KT.run = false;
  await ktRun();
}
function ktBrief(coll, v) {
  if (!v) return "—";
  if (coll === "stvs") return srsBrief(v);
  const s = (v.s || []).map(x => x[2]).filter(Boolean), ai = v.ai && (v.ai.senses || []).map(x => x.vi).filter(Boolean);
  return (s.length ? s : ai || []).slice(0, 2).join("; ") + (v.up || v.at ? " · sửa " + new Date(v.up || v.at).toLocaleString("vi-VN") : "");
}
function ktRow(coll, id) {
  const S = RSYNC.find(x => x.coll === coll), l = (S.get() || {})[id], d = KT.res[coll].C[id];
  let c = null; try { c = d && !d.del ? JSON.parse(d.v) : null; } catch (e) {}
  const w = KEY[id], name = w ? w.w : (l && l.w) || (c && c.w) || id;
  return `<div class="ktr"><a href="#/w/${encodeURIComponent(id)}" class="ktw">${esc(name)}</a><div class="ktv"><span><b>Máy này:</b> ${esc(l ? ktBrief(coll, l) : "không có")}</span><span><b>Trên mây:</b> ${esc(d ? (d.del ? "đã đánh dấu xoá" : ktBrief(coll, c)) : "không có dòng")}</span></div></div>`;
}
function ktGroups(coll) {
  const r = KT.res[coll];
  return KTG.filter(([k]) => r.g[k].length).map(([k, ic, t, d]) => {
    const ids = r.g[k].slice().sort();
    return `<details class="card ktg ${KTWARN.includes(k) ? "warn" : ""}" data-ktg="${coll}-${k}"${KTWARN.includes(k) ? " open" : ""}><summary><span>${ic} ${t}</span><b>${fmt(ids.length)}</b></summary>
      <p class="muted">${d}</p>${ids.slice(0, 60).map(id => ktRow(coll, id)).join("")}${ids.length > 60 ? `<p class="muted">… và ${fmt(ids.length - 60)} từ nữa (xem đủ trong báo cáo tải về).</p>` : ""}</details>`;
  }).join("");
}
function viewKiemTra() {
  return `<div class="view kt" style="max-width:860px"><div class="kicker"><a href="#/" style="text-decoration:none">Tổng quan</a> › 🩺 Kiểm tra sổ</div><h1 style="font-size:32px">🩺 Kiểm tra sổ</h1>
  <p class="muted" style="margin-top:0">So <b>từng từ</b> trên máy này với bản trên mây: thẻ ôn và từ tự thêm. Chỉ đọc, không đổi gì — có lệch thì bấm <b>🔧 Đồng bộ lại</b> (gộp, không xoá dữ liệu của bạn).</p>
  <div id="ktbox"></div></div>`;
}
function ktDraw() {
  const box = $("#ktbox"); if (!box) return;
  if (!KT || (KT.run && !KT.res)) { box.innerHTML = `<div class="card addbox"><span class="spin"></span> Đang đọc dữ liệu trên mây và so với máy này…</div>`; return; }
  if (KT.err === "auth") { box.innerHTML = `<div class="card addbox"><b>Chưa đăng nhập ☁️.</b><p class="muted">Đăng nhập để so sổ trên máy này với bản trên mây.</p><button class="btn acc" data-kt="login">🔐 Đăng nhập</button></div>`; return; }
  if (KT.err) { box.innerHTML = `<div class="note warn">Không kiểm tra được: ${esc(KT.err)}</div><button class="btn" data-kt="run">↻ Thử lại</button>`; return; }
  const R = KT.res, warn = Object.values(R).reduce((n, r) => n + ktCount(r, KTWARN), 0), other = Object.values(R).reduce((n, r) => n + ktCount(r, ["up", "down", "del"]), 0), fx = ktFixable();
  const head = warn ? `<div class="ktsum bad">⚠️ <b>${fmt(warn)}</b> từ lệch giữa máy này và mây${other ? ` · ${fmt(other)} từ đang chờ đồng bộ` : ""}</div>`
    : other ? `<div class="ktsum mid">⏳ Không có gì lệch · <b>${fmt(other)}</b> từ đang chờ đồng bộ</div>` : `<div class="ktsum good">✓ Sổ khớp với mây — không lệch từ nào</div>`;
  box.innerHTML = `${head}
    <div class="ktst">${Object.keys(R).map(c => `<div class="card"><div class="muted">${KTN[c]}</div><b>${fmt(R[c].g.ok.length)}</b> / ${fmt(R[c].loc)} khớp<div class="muted" style="font-size:13px">trên máy ${fmt(R[c].loc)} · trên mây ${fmt(R[c].cloud)}</div></div>`).join("")}</div>
    <div class="row" style="margin:12px 0">${fx ? `<button class="btn acc" data-kt="fix" ${KT.fixing ? "disabled" : ""}>${KT.fixing ? '<span class="spin"></span> Đang đồng bộ lại…' : `🔧 Đồng bộ lại ${fmt(fx)} từ`}</button>` : ""}<button class="btn ghost" data-kt="run" ${KT.run || KT.fixing ? "disabled" : ""}>↻ Kiểm tra lại</button><button class="btn ghost" data-kt="dl">⬇ Tải báo cáo</button></div>
    <p class="muted" style="font-size:13px">Kiểm tra lúc ${new Date(KT.t).toLocaleString("vi-VN")}.</p>
    ${Object.keys(R).map(c => ktCount(R[c], KTG.map(x => x[0])) ? `<h2 style="margin-top:18px">${KTN[c]}</h2>${ktGroups(c)}` : "").join("")}`;
}
function ktReport() {
  const L = [`Kiểm tra sổ — ${new Date(KT.t).toLocaleString("vi-VN")} — ${(GTHCloud.auth() || {}).email || ""}`, ""];
  for (const c of Object.keys(KT.res)) {
    const r = KT.res[c]; L.push(`[${KTN[c]}] trên máy ${r.loc} · trên mây ${r.cloud} · khớp ${r.g.ok.length}`);
    KTG.forEach(([k, ic, t]) => { if (r.g[k].length) L.push(`  ${ic} ${t} (${r.g[k].length}): ${r.g[k].slice().sort().join(", ")}`); });
    L.push("");
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([L.join("\n")], { type: "text/plain;charset=utf-8" }));
  a.download = "kiem-tra-so-" + new Date().toISOString().slice(0, 10) + ".txt"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
}
function ktOpen() {   // route() gọi; lần mở trang đầu tiên route() chạy trước stv_sync.js / cloud.js → đợi trang nạp xong
  let rs = false; try { rs = !!RSYNC; } catch (e) {}   // RSYNC là const của stv_sync.js: chưa chạy tới thì typeof cũng ném lỗi
  if (!window.GTHCloud || !rs) { if (!ktOpen.w) { ktOpen.w = 1; window.addEventListener("load", () => { if ((location.hash.split("/")[1] || "") === "kiemtra") ktOpen(); }, { once: true }); } return ktDraw(); }
  if (!KT || KT.err || (KT.t && Date.now() - KT.t > 30000)) { if (KT && KT.run) return ktDraw(); KT = null; ktRun(); } else ktDraw(); }
document.addEventListener("click", e => {
  const b = e.target.closest("[data-kt]"); if (!b) return; e.preventDefault();
  const a = b.dataset.kt;
  if (a === "run") { KT = null; ktRun(); }
  else if (a === "fix") ktFix();
  else if (a === "dl" && KT && KT.res) ktReport();
  else if (a === "login" && window.GTHCloud) GTHCloud.login("in");
});
