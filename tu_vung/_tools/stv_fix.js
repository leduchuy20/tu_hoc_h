/* ================= ✏️ SỬA NGHĨA + 🔎 SOÁT NGHĨA BẰNG AI (04/12/2026) =================
   - Sửa nghĩa: ghi đè nghĩa của từ trong sổ (file PDF / eJOY) — lưu stv:fix { từ: { v: { chỉ số nghĩa: "nghĩa mới" }, at } };
     nghĩa gốc giữ ở w.o (applyFix trong stv_app.js), ô để trống = dùng lại nghĩa gốc. Từ bạn tự thêm sửa ở trang ✏️ Sửa như cũ.
   - Soát nghĩa: AI (DeepSeek / Gemini) chấm nghĩa đã ghi có đúng là nghĩa của từ không → stv:chk; nghĩa nghi sai hiện ⚠️ trên thẻ ôn,
     trang từ và danh sách #/soat — AI KHÔNG tự sửa, bạn chọn: dùng nghĩa đề xuất / tự sửa / giữ nguyên.
     Soát riêng (trang #/soat, 20 từ mỗi lần gọi) hoặc soát luôn khi “🤖 Bổ sung AI” (trường check trong enrPrompt).
   File này được nối giữa stv_noi.js và stv_add.js (xem _src/build.py). */
const CHKP = { type: "object", properties: { ok: { type: "boolean" }, bad: { type: "array", items: { type: "integer" } }, fix: { type: "array", items: { type: "string" } }, why: { type: "string" } } };
const CSCHEMA = { type: "object", properties: { items: { type: "array", items: { type: "object", properties: Object.assign({ word: { type: "string" } }, CHKP.properties), required: ["word", "ok"] } } }, required: ["items"] };
const CHK_RULE = `SAI chỉ khi nghĩa rõ ràng KHÔNG phải nghĩa của từ: dịch nhầm sang từ khác (vd từ gần giống chữ), ngược nghĩa, sai loại từ làm đổi nghĩa, gõ sai làm đổi nghĩa. Nghĩa đúng nhưng diễn đạt khác, thiếu sắc thái, hơi rộng / hẹp, nghĩa hiếm, nghĩa bóng hoặc nghĩa trong một ngữ cảnh cụ thể vẫn là ĐÚNG; lỗi chính tả tiếng Việt nhỏ không đổi nghĩa vẫn là ĐÚNG; phân vân thì coi là ĐÚNG.`;
const chkOpen = () => WORDS.filter(w => !w.mine && CHK[w.k] && typeof CHK[w.k] === "object" && CHK[w.k].st === "o");
const saveChk = () => put("chk", CHK), saveFix = () => put("fix", FIX);
const numMeans = (w, max = 220) => baseS(w).map((x, j) => `${j + 1}) ${x[0] ? x[0] + ": " : ""}${x[2]}`).join("; ").slice(0, max);

function ansSenses(w) {   // nghĩa ở mặt sau thẻ ôn: đánh số, nghĩa tiếng Việt to + dòng Anh – Anh (stv_en.js) dưới mỗi nghĩa; IPA hiện một lần ở đầu thẻ
  const multi = w.s.length > 1; let tag = 0;   // 10/12/2026: nhãn AI một lần, ở dòng định nghĩa Anh – Anh đầu tiên (AI viết)
  const enl = i => { const h = typeof enLine === "function" ? enLine(w, i) : ""; return h && !tag++ ? h.replace(/<\/div>$/, ' <span class="aibadge">AI</span></div>') : h; };
  return w.s.map((x, i) => `<div class="as">${multi ? `<span class="an">${i + 1}</span>` : ""}<div class="ab"><div class="av">${posTag(x[0])}<b>${esc(x[2])}</b>${!x[4] && !w.mine && isFixed(w, i) ? ` <span class="pos" title="Nghĩa gốc trong file: ${esc(w.o[i])}">✏️ đã sửa</span>` : ""}${x[4] ? ` <span class="pos" title="Nghĩa gặp trên web">🌐</span>` : ""}</div>${enl(i)}</div></div>`).join("");
}
function chkBanner(w) {
  const c = CHK[w.k]; if (w.mine || !c || typeof c !== "object" || c.st !== "o") return "";
  const bs = baseS(w);
  return `<div class="note warn chkb" data-k="${esc(w.k)}" style="margin-top:10px;font-size:14.5px;text-align:left">⚠️ <b>AI nghi nghĩa này chưa đúng</b>
    ${c.b.map((i, j) => `<div style="margin:4px 0">“${esc(bs[i] ? bs[i][2] : "")}” → đề xuất: <b>${esc(c.f[j] || "")}</b></div>`).join("")}
    ${c.y ? `<div class="muted" style="font-size:13.5px">${esc(c.y)}</div>` : ""}
    <div class="row" style="margin-top:6px;gap:6px"><button class="btn sm acc" data-fx="use" data-k="${esc(w.k)}">✓ Dùng nghĩa đề xuất</button><button class="btn sm ghost" data-fx="open" data-k="${esc(w.k)}">✏️ Tự sửa</button><button class="btn sm ghost" data-fx="keep" data-k="${esc(w.k)}">Giữ nguyên</button></div></div>`;
}
function fixEditor(w) {
  const bs = baseS(w), c = CHK[w.k], sug = {}; if (c && typeof c === "object") c.b.forEach((i, j) => { sug[i] = c.f[j]; });
  return `<div id="fixe" class="card fixe" data-k="${esc(w.k)}"><b>✏️ Sửa nghĩa “${esc(w.w)}”</b>
    ${bs.map((x, i) => `<div class="fxr">${posTag(x[0])}<input data-fi="${i}" value="${esc(x[2])}" placeholder="${esc(w.o[i])}">${isFixed(w, i) ? `<button class="btn sm ghost" data-fx="orig" data-i="${i}" title="Dùng lại nghĩa gốc">↺ Gốc</button>` : ""}
      ${isFixed(w, i) || sug[i] ? `<div class="muted" style="font-size:13px;flex-basis:100%">${isFixed(w, i) ? `Nghĩa gốc trong file: <i>${esc(w.o[i])}</i>` : ""}${sug[i] ? `${isFixed(w, i) ? " · " : ""}AI đề xuất: <a href="#" data-fx="sug" data-i="${i}" data-v="${esc(sug[i])}">${esc(sug[i])}</a>` : ""}</div>` : ""}</div>`).join("")}
    <div class="row" style="gap:6px"><button class="btn acc sm" data-fx="save">💾 Lưu</button><button class="btn ghost sm" data-fx="cancel">Huỷ</button></div>
    <div class="muted" style="font-size:12.5px">Nghĩa trong file gốc vẫn được giữ: xoá trắng một ô hoặc bấm ↺ là dùng lại. Tiến độ ôn không đổi.</div></div>`;
}
function fixRefresh(w) {   // vẽ lại chỗ đang mở sau khi sửa
  if ((location.hash.split("/")[1] || "") === "srs" && $("#ansm")) {
    $("#ansm").innerHTML = ansSenses(w); const b = $("#ans .chkb"); if (b) b.outerHTML = chkBanner(w); const e = $("#fixe"); if (e) e.remove();
  } else route();
}
function setFix(w, v) {
  FIX[w.k] = { v, at: Date.now() };   // không xoá khoá (đồng bộ mây gộp theo khoá) — v rỗng = dùng nghĩa gốc
  const c = CHK[w.k]; if (c && typeof c === "object" && c.st === "o") { c.st = "f"; c.at = Date.now(); saveChk(); }
  saveFix(); applyFix(w); saveSRS();
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-fx]"); if (!t) return; e.preventDefault(); e.stopPropagation();
  const act = t.dataset.fx, box = t.closest("#fixe"), w = KEY[(box && box.dataset.k) || t.dataset.k]; if (!w) return;
  if (act === "open") {
    const old = $("#fixe"); if (old) old.remove();
    const host = t.closest(".chki") || $("#fixw") || $("#ans"); if (!host) return;
    host.insertAdjacentHTML(host.id === "fixw" ? "afterbegin" : "beforeend", fixEditor(w));
    const i = $("#fixe input"); if (i) { i.focus(); i.select(); } return;
  }
  if (act === "cancel") { box.remove(); return; }
  if (act === "orig") { const i = box.querySelector(`[data-fi="${t.dataset.i}"]`); i.value = w.o[+t.dataset.i]; i.focus(); return; }
  if (act === "sug") { const i = box.querySelector(`[data-fi="${t.dataset.i}"]`); i.value = t.dataset.v; i.focus(); return; }
  if (act === "save") {
    const v = {}; box.querySelectorAll("[data-fi]").forEach(i => { const x = i.value.trim(), n = +i.dataset.fi; if (x && x !== w.o[n]) v[n] = x; });
    setFix(w, v); toast(Object.keys(v).length ? "Đã lưu nghĩa mới" : "Dùng lại nghĩa gốc"); fixRefresh(w); return;
  }
  const c = CHK[w.k]; if (!c || typeof c !== "object") return;
  if (act === "use") { const v = Object.assign({}, FIX[w.k] && FIX[w.k].v); c.b.forEach((i, j) => { const f = c.f[j] || c.f[0]; if (f) v[i] = f; }); setFix(w, v); toast("Đã dùng nghĩa đề xuất"); fixRefresh(w); }
  if (act === "keep") { c.st = "k"; c.at = Date.now(); saveChk(); toast("Giữ nguyên nghĩa của bạn"); fixRefresh(w); }
});
document.addEventListener("keydown", e => {
  const box = e.target.closest && e.target.closest("#fixe"); if (!box) return;
  if (e.key === "Enter") { e.preventDefault(); const b = box.querySelector("[data-fx=save]"); if (b) b.click(); }
  if (e.key === "Escape") { e.preventDefault(); box.remove(); }
});

/* ---------- ghi kết quả soát (dùng chung cho soát riêng và Bổ sung AI) ---------- */
function recordChk(w, it) {
  if (w.mine || !it || typeof it.ok !== "boolean") return false;
  const old = CHK[w.k]; if (old && typeof old === "object" && old.st !== "o") return true;   // bạn đã xử lý → không ghi đè
  const n = baseS(w).length, arr = x => Array.isArray(x) ? x : [], str = x => typeof x === "string" ? x.trim() : "";
  const bad = [], fix = [], fx = arr(it.fix).map(str);
  arr(it.bad).forEach((x, j) => { const i = Math.round(+x) - 1; if (i >= 0 && i < n && !bad.includes(i)) { bad.push(i); fix.push(fx[j] || fx[0] || ""); } });
  CHK[w.k] = it.ok || !bad.length ? 1 : { b: bad, f: fix, y: str(it.why).slice(0, 200), at: Date.now(), st: "o" };
  return true;
}

/* ---------- soát riêng: trang #/soat ---------- */
const CB = 20;
function chkPrompt(ws) {
  return `Bạn là giáo viên tiếng Anh, soát sổ từ vựng của một người Việt. Mỗi mục là một từ / cụm từ tiếng Anh và các nghĩa tiếng Việt người học đã ghi (đánh số 1), 2)…).
Với MỖI mục, xét TỪNG nghĩa có đúng là một nghĩa của từ đó không. ${CHK_RULE}
ok = true nếu mọi nghĩa đều đúng. Nếu có nghĩa sai: ok = false, bad = số thứ tự các nghĩa sai, fix = nghĩa đúng tương ứng (tiếng Việt, tối đa 12 chữ, sát với điều người học có lẽ định ghi), why = lý do ngắn bằng tiếng Việt (tối đa 20 chữ).
${ws.map((w, i) => `${i + 1}. ${w.w} — ${numMeans(w)}${w.ej && w.ej.c ? ` (gặp trong câu: "${w.ej.c.slice(0, 120)}")` : ""}`).join("\n")}
Trả về JSON {"items": [ … ]} đúng thứ tự và đủ ${ws.length} mục, mỗi mục dạng {"word":"","ok":true,"bad":[],"fix":[],"why":""}.`;
}
function estCheck(n) { return [n * (70 * DSPRICE.inO + 35 * DSPRICE.outO) / 1e6, n * (70 * DSPRICE.inP + 35 * DSPRICE.outP) / 1e6]; }
let CJOB = null;
async function runCheck(job) {
  job.running = true; job.stop = false; job.err = ""; job.flag = 0;
  const ds = prov() === "deepseek", par = ds ? 3 : 1, gap = ds ? 0 : 4500;
  const q = []; for (let i = 0; i < job.words.length; i += CB) q.push({ ws: job.words.slice(i, i + CB), tries: 0 });
  job.total = job.words.length; job.done = 0; job.fail = 0; drawCJob();
  async function worker() {
    while (q.length && !job.stop) {
      const b = q.shift();
      try {
        const p = chkPrompt(b.ws), j = ds ? await dsJSON(p, 70 * b.ws.length + 400, b.ws.length) : await gemJSON(p, CSCHEMA, b.ws.length);
        const items = Array.isArray(j.items) ? j.items : Array.isArray(j) ? j : [];
        b.ws.forEach((w, i) => { const it = items.find(x => x && String(x.word || "").toLowerCase().trim() === w.k) || (items.length === b.ws.length ? items[i] : null); if (recordChk(w, it)) { job.done++; if (typeof CHK[w.k] === "object" && CHK[w.k].st === "o") job.flag++; } else job.fail++; });
        saveChk();
      } catch (e) {
        job.err = aiErr(e);
        if (fatalAI(e)) { job.stop = true; job.fatal = true; }
        else if (e.status === 429 && b.tries < 3) { b.tries++; q.unshift(b); job.wait = true; drawCJob(); await sleep(ds ? 15000 : 60000); job.wait = false; }
        else job.fail += b.ws.length;
      }
      drawCJob();
      if (gap && q.length && !job.stop) await sleep(gap);
    }
  }
  await Promise.all(Array.from({ length: par }, worker));
  job.running = false; saveChk(); drawCJob();
  if ((location.hash.split("/")[1] || "") === "soat") { const h = $("#cprog") ? $("#cprog").innerHTML : ""; route(); if ($("#cprog")) $("#cprog").innerHTML = h; }
  toast(job.fatal ? "Đã dừng soát nghĩa" : `Soát xong ${job.done} từ · ${job.flag} từ cần xem lại`);
}
function drawCJob() {
  const b = $("#cprog"), j = CJOB; if (!b || !j) return;
  const pct = j.total ? Math.round((j.done + j.fail) / j.total * 100) : 0;
  b.innerHTML = `<div class="qbar" style="margin:6px 0"><i style="width:${pct}%"></i></div><div style="font-size:14px">${j.running ? `<span class="spin"></span> ` : ""}${fmt(j.done)} / ${fmt(j.total)} từ đã soát · <b>${j.flag}</b> từ nghi sai${j.fail ? ` · ${j.fail} từ lỗi` : ""}${j.wait ? " · đang chờ hết giới hạn tốc độ…" : ""}${!j.running ? (j.fatal ? " · đã dừng" : j.stop ? " · đã tạm dừng" : " · xong") : ""}</div>${j.err ? `<div class="note ${j.fatal ? "bad" : "warn"}" style="font-size:14px">${esc(j.err)}</div>` : ""}`;
}
function viewSoat(scope, id) {
  const S = scopeList(scope, id), base = S.ws.filter(w => !w.mine), need = base.filter(w => !CHK[w.k]), open = chkOpen();
  const allBase = WORDS.filter(w => !w.mine), done = allBase.filter(w => CHK[w.k]).length;
  const handled = allBase.filter(w => CHK[w.k] && typeof CHK[w.k] === "object" && CHK[w.k].st !== "o").length, nfix = allBase.filter(w => FIX[w.k] && Object.keys(FIX[w.k].v || {}).length).length;
  const ds = prov() === "deepseek", k = aiKey(), running = CJOB && CJOB.running, [c1, c2] = estCheck(need.length);
  return `<div class="view" style="max-width:820px"><div class="kicker"><a href="#/" style="text-decoration:none">Tổng quan</a> › 🔎 Soát nghĩa</div><h1 style="font-size:32px">🔎 Soát nghĩa bằng AI</h1>
  <p class="muted" style="margin-top:0">AI đọc nghĩa bạn đã ghi (file PDF, eJOY) và đánh dấu ⚠️ những nghĩa <b>rõ ràng sai</b> (dịch nhầm từ, ngược nghĩa…), kèm nghĩa đề xuất. <b>AI không tự sửa sổ của bạn</b>: mỗi từ bị đánh dấu, bạn chọn dùng nghĩa đề xuất, tự sửa hoặc giữ nguyên. AI cũng có thể nhầm — xem kỹ trước khi đổi. Từ bạn tự thêm không cần soát (nghĩa do bạn duyệt lúc thêm).</p>
  <div class="card addbox">
    <div class="row" style="gap:22px"><div><b style="font-size:30px">${fmt(done)}</b><div class="muted">/ ${fmt(allBase.length)} từ đã soát</div></div><div><b style="font-size:30px;color:var(--acc2)">${fmt(open.length)}</b><div class="muted">cần xem lại</div></div><div><b style="font-size:30px;color:var(--ok)">${fmt(handled)}</b><div class="muted">đã xử lý</div></div><div><b style="font-size:30px">${fmt(nfix)}</b><div class="muted">từ bạn đã sửa nghĩa</div></div></div>
    <label>Phạm vi <select id="cscope"><option value="all" ${scope === "all" ? "selected" : ""}>Cả sổ (từ đã học trước)</option><option value="learned" ${scope === "learned" ? "selected" : ""}>Từ đã học / đang ôn</option><option value="due" ${scope === "due" ? "selected" : ""}>Thẻ đến hạn ôn</option>${MONTHS.map(m => `<option value="month/${m}" ${scope === "month" && +id === m ? "selected" : ""}>Tháng ${m}</option>`).join("")}</select></label>
    ${!k ? `<div class="note warn">Chưa có API key. <a href="#/ai">⚙️ Cài key DeepSeek hoặc Gemini</a> trước.</div>` : `
    <div class="row"><label class="row" style="gap:6px">Số từ lần này <input type="number" id="clim" min="1" max="${need.length || 1}" value="${Math.min(need.length, ds ? 2000 : 200) || 1}" style="width:90px;padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--paper)"></label><span class="muted">${fmt(need.length)} từ chưa soát trong phạm vi</span></div>
    <div class="muted" style="font-size:13.5px">🤖 Dùng <b>${provName()}</b> · mỗi lần gọi ${CB} từ${ds ? ` · ước tính cho ${fmt(need.length)} từ: <b>$${c1.toFixed(2)}–$${c2.toFixed(2)}</b> (thấp điểm – cao điểm)` : " · gói miễn phí giới hạn số lần gọi — hết lượt trang tự dừng, mai chạy tiếp"}. Từ chưa có phần AI thì “🤖 Bổ sung AI” cũng soát luôn.</div>
    ${ds && dsPeak() ? `<div class="note warn">⏰ Đang là giờ cao điểm của DeepSeek (giá gấp đôi): 8–11 giờ và 13–17 giờ, thứ Hai – thứ Sáu.</div>` : ""}
    <div class="row"><button class="btn acc" data-ca="start" ${running || !need.length ? "disabled" : ""}>▶ Bắt đầu soát</button><button class="btn ghost" data-ca="stop" ${running ? "" : "disabled"}>⏸ Dừng</button></div>`}
    <div id="cprog"></div></div>
  <h2 style="margin-top:22px">⚠️ Nghĩa cần xem lại ${open.length ? `<small class="muted">(${open.length})</small>` : ""}</h2>
  ${open.length ? `<div class="chkl">${open.map(w => `<div class="card chki"><div class="row" style="justify-content:space-between"><a class="w" href="#/w/${encodeURIComponent(w.k)}" style="font-weight:800;font-size:19px;text-decoration:none">${esc(w.w)}</a>${sayBtn(w.w)}</div>
    <div class="muted" style="font-size:14px">${baseS(w).map((x, i) => `${i + 1}) ${esc(x[2])}`).join(" · ")}</div>${chkBanner(w)}</div>`).join("")}</div>` : `<p class="muted">${done ? "Không còn nghĩa nào cần xem lại. 🎉" : "Chưa soát từ nào."}</p>`}</div>`;
}
document.addEventListener("change", e => { if (e.target.id === "cscope") location.hash = "#/soat/" + e.target.value; });
document.addEventListener("click", e => {
  const t = e.target.closest("[data-ca]"); if (!t) return;
  if (t.dataset.ca === "start") {
    const [, , b, c] = location.hash.split("/"), S = scopeList(b || "all", c), n = Math.max(1, +($("#clim") || {}).value || 1);
    CJOB = { words: S.ws.filter(w => !w.mine && !CHK[w.k]).slice(0, n) };
    t.disabled = true; const s = $("[data-ca=stop]"); if (s) s.disabled = false; runCheck(CJOB);
  }
  if (t.dataset.ca === "stop" && CJOB) { CJOB.stop = true; CJOB.err = "Đang dừng sau lượt gọi hiện tại…"; drawCJob(); t.disabled = true; }
});
