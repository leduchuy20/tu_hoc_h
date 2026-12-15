
/* ================= 🔗 TỪ LIÊN QUAN (07/12/2026): đồng nghĩa · trái nghĩa · collocation · họ từ · thành ngữ (idiom) =================
   Mỗi mục có nghĩa tiếng Việt: đồng / trái nghĩa {w, vi, note = sắc thái khác}, collocation {c, vi, ex = câu ví dụ}, họ từ {w, pos, vi},
   thành ngữ {i, vi, ex} (thêm tối 07/12; bản REL cũ chưa có khoá idi → coi như thiếu, mở trang từ có key thì tìm lại).
   Nguồn: REL[từ] (AI viết riêng, IndexedDB store "rel", đồng bộ mây users/{uid}/stvr/{từ}, khoá chờ cloud:rdirty) — không có thì
   lấy phần AI sẵn có của từ (MINE / AUTO; bản cũ chỉ có chuỗi, không nghĩa). Trang từ: 1 khối 4 tab (radio thuần CSS);
   thiếu hoặc chưa có nghĩa mà có key → AI tự viết cho riêng từ đó. Trang #/lienquan: viết cho nhiều từ một lần.
   File nối TRƯỚC stv_add.js (sau stv_en.js): chỉ khai báo, REL_READY = loadRel() gọi ở cuối stv_add.js.
   🔤 Word form (08/12/2026): cùng bản ghi REL có thêm wf = {n, p, v, a, r, neg: [{w, vi, ex = câu ví dụ}], inf: [{k, f}]}
   (wfNorm / wfFam / WFI ở stv_add.js; phần AI của từ: ai.forms). Khối riêng trên trang từ: 2 tab Dạng từ (kèm câu ví dụ) · Biến thể.
   (Bản đầu 08/12 có tab “Luyện” điền dạng từ — người dùng bỏ; wf bản đó chưa có câu ví dụ → wfNew = false → tìm lại.)
   Bảng dạng từ ưu tiên họ từ của khoá Word form (WFAM_RAW, build.py nhúng), AI chỉ bổ sung nghĩa / dạng khi khoá không có.
   REL cũ chưa có wf → relOk = false → mở trang từ có key thì tìm lại (cả từ liên quan lẫn word form, một lần gọi). */
var REL = {}, REL_READY = null, RJOB = null, REL_BUSY = {}, RTAB = "";
const RB = 5, RD_K = "cloud:rdirty";   // 5 từ / lần gọi (thêm word form → mỗi từ ~1.100 token ra, DeepSeek tối đa 8K)
function relNorm(a) {   // nhận cả dạng cũ (chuỗi) lẫn dạng mới (đối tượng)
  const arr = x => Array.isArray(x) ? x : [], str = x => typeof x === "string" ? x.trim() : "";
  const wv = x => typeof x === "string" ? { w: x.trim(), vi: "", note: "" } : { w: str(x && x.w), vi: str(x && x.vi), note: str(x && x.note) };
  a = a || {};
  return {
    syn: arr(a.syn || a.synonyms).map(wv).filter(x => x.w).slice(0, 8),
    ant: arr(a.ant || a.antonyms).map(wv).filter(x => x.w).slice(0, 6),
    col: arr(a.col || a.collocations).map(c => typeof c === "string" ? { c: c.trim(), vi: "", ex: "" } : { c: str(c && (c.c || c.w)), vi: str(c && c.vi), ex: str(c && c.ex) }).filter(c => c.c).slice(0, 8),
    fam: arr(a.fam || a.family).map(f => ({ w: str(f && f.w), pos: str(f && f.pos), vi: str(f && f.vi) })).filter(f => f.w).slice(0, 8),
    idi: arr(a.idi || a.idioms).map(x => typeof x === "string" ? { i: x.trim(), vi: "", ex: "" } : { i: str(x && (x.i || x.w)), vi: str(x && x.vi), ex: str(x && x.ex) }).filter(x => x.i).slice(0, 5),
    wf: wfNorm(a.wf || a.forms)
  };
}
const relAI = w => { const m = MINE[w.k] || AUTO[w.k]; return m && m.ai ? m.ai : null; };
function relOf(w, fb) { return REL[w.k] ? relNorm(REL[w.k]) : relNorm(fb || relAI(w)); }
const relCount = r => r.syn.length + r.ant.length + r.col.length + r.fam.length + r.idi.length;
const relRich = r => relCount(r) > 0 && r.syn.concat(r.ant).every(x => x.vi) && r.col.every(c => c.vi);   // đã có nghĩa tiếng Việt
const wfNew = f => !!f && typeof f === "object" && ["n", "p", "v", "a", "r", "neg"].every(k => (Array.isArray(f[k]) ? f[k] : []).every(x => x && typeof x === "object" && "ex" in x));   // word form có câu ví dụ cho từng dạng
const relOk = w => { if (REL[w.k]) return Array.isArray(REL[w.k].idi) && wfNew(REL[w.k].wf); const a = relAI(w); return !!(a && Array.isArray(a.idioms) && wfNew(a.forms) && relRich(relNorm(a))); };   // REL trước khi có thành ngữ / word form, phần AI dạng cũ → coi như thiếu, tìm lại
function relWord(x, cls) {   // từ / cụm: có trong sổ thì bấm sang trang từ (xem nhanh)
  const k = String(x).toLowerCase().trim(), w = KEY[k];
  return w ? `<a class="${cls}" href="#/w/${encodeURIComponent(k)}" data-peekw="${esc(k)}" title="Có trong sổ của bạn">${esc(x)} <span class="rin">📒</span></a>` : `<span class="${cls}">${esc(x)}</span>`;
}
function relRows(r, t, w) {
  if (t === "syn" || t === "ant") return r[t].map(x => `<div class="rr">${relWord(x.w, "rw")}${sayBtn(x.w)}<span class="rv">${esc(x.vi)}</span>${x.note ? `<span class="rn">${esc(x.note)}</span>` : ""}</div>`).join("");
  if (t === "col") return r.col.map(c => `<div class="rr rc"><div><b class="rw">${w ? hlWord(c.c, w) : esc(c.c)}</b>${sayBtn(c.c)}<span class="rv">${esc(c.vi)}</span></div>${c.ex ? `<div class="rx">${w ? hlWord(c.ex, w) : esc(c.ex)} ${sayBtn(c.ex)}</div>` : ""}</div>`).join("");
  if (t === "idi") return r.idi.map(x => `<div class="rr rc"><div><b class="rw">${esc(x.i)}</b>${sayBtn(x.i)}<span class="rv">${esc(x.vi)}</span></div>${x.ex ? `<div class="rx">${esc(x.ex)} ${sayBtn(x.ex)}</div>` : ""}</div>`).join("");
  return r.fam.map(f => `<div class="rr">${posTag(f.pos)}${relWord(f.w, "rw")}${sayBtn(f.w)}<span class="rv">${esc(f.vi)}</span></div>`).join("");
}
let RELN = 0;
function relBlock(w, fb) {   // khối 4 tab — dùng ở trang từ và xem trước kết quả AI (trang ➕ Thêm từ)
  const r = relOf(w, fb), n = ++RELN, tabs = [["syn", "Đồng nghĩa"], ["ant", "Trái nghĩa"], ["col", "Collocation"], ["idi", "Thành ngữ"], ["fam", "Họ từ"]];
  const first = (tabs.find(([t]) => t === RTAB && r[t].length) || tabs.find(([t]) => r[t].length) || tabs[0])[0];
  const busy = REL_BUSY[w.k], k = typeof aiKey === "function" && aiKey();
  const foot = w.preview ? "" : `<div class="rfoot${!busy && relCount(r) ? " rdone" : ""}" id="relfoot">${busy ? `<span class="spin"></span> Đang tìm từ liên quan…` : !relCount(r) ? (k ? `<a href="#" data-rel="one" data-k="${esc(w.k)}">🔗 Tìm từ liên quan bằng AI</a>` : `Chưa có từ liên quan · <a href="#/ai">cài key AI</a> để AI tìm`) : `${REL[w.k] ? "Do AI tìm" : "Từ phần Bổ sung AI"}${k ? ` · <a href="#" data-rel="one" data-k="${esc(w.k)}">↻ tìm lại${relRich(r) ? "" : " (thêm nghĩa tiếng Việt)"}</a>` : ""}`}</div>`;
  if (!relCount(r)) return w.preview ? "" : `<div class="relb" id="relw"><h3>🔗 Từ liên quan</h3>${foot}</div>`;
  return `<div class="relb" id="relw"><h3>🔗 Từ liên quan</h3>
    ${tabs.map(([t]) => `<input type="radio" name="rt${n}" id="rt${n}${t}" class="rti rti-${t}" ${t === first ? "checked" : ""}${r[t].length ? "" : " disabled"}>`).join("")}
    <div class="rtabs">${tabs.map(([t, l]) => `<label for="rt${n}${t}" class="rtl rtl-${t}${r[t].length ? "" : " off"}" data-rtab="${t}">${l} <b>${r[t].length}</b></label>`).join("")}</div>
    ${tabs.map(([t]) => `<div class="rp rp-${t}">${relRows(r, t, w) || `<div class="muted" style="font-size:13.5px">Không có.</div>`}</div>`).join("")}${foot}</div>`;
}
const relStr = x => typeof x === "string" ? x.trim() : "";
function relPrompt(ws) {
  return `Bạn là từ điển Anh – Việt cho người Việt học tiếng Anh (khoảng B1–B2). Với MỖI từ / cụm từ dưới đây (kèm nghĩa tiếng Việt người học đã ghi), liệt kê các từ liên quan KHỚP VỚI NGHĨA ĐÃ GHI (nhiều nghĩa thì ưu tiên nghĩa đầu, có thể thêm cho nghĩa khác):
${ws.map((w, i) => { const f = wfCur(w); return `${i + 1}. ${w.w} — ${w.s.slice(0, 4).map((x, j) => `${j + 1}) ${x[0] ? "[" + x[0] + "] " : ""}${x[2]}`).join(" ")}${f ? ` {họ từ: ${["n", "p", "v", "a", "r", "neg"].filter(k => f[k].length).map(k => k + ": " + f[k].join(", ")).join("; ")}}` : ""}`; }).join("\n")}
Mỗi mục gồm:
- syn: tối đa 5 từ / cụm đồng nghĩa thông dụng, mỗi mục {"w", "vi": nghĩa tiếng Việt ngắn (≤ 8 chữ), "note": khác từ gốc chỗ nào — sắc thái, mức trang trọng, ngữ cảnh (≤ 10 chữ; "" nếu như nhau)}.
- ant: tối đa 4 từ / cụm trái nghĩa, cùng dạng {"w", "vi", "note"}; không có thì [].
- col: 3–5 collocation hay dùng nhất CÓ CHỨA từ này, mỗi cụm {"c": cụm, "vi": nghĩa tiếng Việt, "ex": một câu ví dụ tự nhiên ≤ 14 từ chứa cụm đó}.
- fam: các dạng khác cùng họ từ (không lặp chính từ này), mỗi mục {"w", "pos": n / v / adj / adv / phr / phrv / idiom…, "vi": nghĩa ngắn}; không có thì [].
- idi: tối đa 3 thành ngữ (idiom) / cách nói cố định thông dụng CÓ CHỨA từ này hoặc gắn chặt với nghĩa của nó, mỗi mục {"i": thành ngữ, "vi": nghĩa tiếng Việt (nghĩa bóng), "ex": một câu ví dụ ≤ 14 từ}; chỉ đưa thành ngữ có thật, người bản xứ hay dùng; không có thì [].
- wf (word form): {"n": danh từ chỉ vật / khái niệm, "p": danh từ chỉ người, "v": động từ, "a": tính từ, "r": trạng từ, "neg": dạng phủ định / trái nghĩa có tiền tố un-, in-, im-, dis-, ir-…} — mỗi ô là mảng {"w", "vi": nghĩa ngắn, "ex": một câu ví dụ tự nhiên, ngắn (≤ 12 từ) dùng ĐÚNG dạng này}, GỒM CẢ chính từ này ở đúng ô, chỉ dạng có thật, thông dụng, ô không có thì []; mục có ghi {họ từ: …} thì dùng đúng các dạng đó, đúng ô đó; "inf": biến thể ngữ pháp của CHÍNH từ này, mảng {"k", "f"} với k: v2, v3, ing, s (động từ), pl (danh từ đếm được), cmp, sup (tính / trạng từ so sánh được), không áp dụng thì bỏ.
Mục là cụm từ / thành ngữ: syn / ant là cụm tương đương, fam, idi và các mảng trong wf có thể []. Chỉ đưa từ có thật và đúng nghĩa; không chắc thì bỏ.
Trả về JSON {"items": [ … ]} đủ ${ws.length} mục theo đúng thứ tự, mỗi mục dạng {"word":"","syn":[{"w":"","vi":"","note":""}],"ant":[],"col":[{"c":"","vi":"","ex":""}],"fam":[{"w":"","pos":"n","vi":""}],"idi":[{"i":"","vi":"","ex":""}],"wf":{"n":[{"w":"","vi":"","ex":""}],"p":[],"v":[],"a":[],"r":[],"neg":[],"inf":[{"k":"v2","f":""}]}}.`;
}
const RWV = { type: "array", items: { type: "object", properties: { w: { type: "string" }, vi: { type: "string" }, note: { type: "string" } }, required: ["w", "vi", "note"] } };
const RSCHEMA = () => ({ type: "object", properties: { items: { type: "array", items: { type: "object", properties: { word: { type: "string" }, syn: RWV, ant: RWV,
  col: { type: "array", items: { type: "object", properties: { c: { type: "string" }, vi: { type: "string" }, ex: { type: "string" } }, required: ["c", "vi", "ex"] } },
  fam: { type: "array", items: { type: "object", properties: { w: { type: "string" }, pos: { type: "string" }, vi: { type: "string" } }, required: ["w", "pos", "vi"] } },
  idi: { type: "array", items: { type: "object", properties: { i: { type: "string" }, vi: { type: "string" }, ex: { type: "string" } }, required: ["i", "vi", "ex"] } },
  wf: AISCHEMA.properties.forms }, required: ["word", "syn", "ant", "col", "fam", "idi", "wf"] } } }, required: ["items"] });   // hàm: AISCHEMA khai báo sau (stv_add.js)
function relSave(w, it) {
  if (!it) return false;
  const r = relNorm(it), lw = w.k;
  ["syn", "ant", "fam"].forEach(t => { r[t] = r[t].filter(x => x.w.toLowerCase() !== lw); });
  r.fam = r.fam.map(f => ({ w: f.w, pos: (typeof POSC !== "undefined" && POSC.includes(f.pos.toLowerCase())) ? f.pos.toLowerCase() : (typeof POSMAP !== "undefined" && POSMAP[f.pos.toLowerCase()]) || "", vi: f.vi }));
  if (!relCount(r) && !(it && Array.isArray(it.idi)) && !r.wf) return false;
  if (!r.wf) r.wf = { n: [], p: [], v: [], a: [], r: [], neg: [], inf: [] };   // AI không trả word form → lưu bảng rỗng, để không hỏi lại AI (tốn tiền) mỗi lần mở trang từ / chạy lô
  const rec = Object.assign(r, { at: Date.now(), m: typeof GEMLAST === "string" ? GEMLAST : "" });
  REL[w.k] = rec; IDB.rput(w.k, rec).catch(() => {}); markSet(RD_K, w.k);
  return true;
}
async function relAsk(ws) {
  const p = relPrompt(ws), ds = prov() === "deepseek";
  const j = ds ? await dsJSON(p, Math.min(8000, 1150 * ws.length + 400), ws.length) : await gemJSON(p, RSCHEMA(), ws.length);
  const items = Array.isArray(j.items) ? j.items : Array.isArray(j) ? j : [];
  let ok = 0; ws.forEach((w, i) => { const it = items.find(x => x && String(x.word || "").toLowerCase().trim() === w.k) || (items.length === ws.length ? items[i] : null); if (relSave(w, it)) ok++; });
  return ok;
}
// 12/12/2026: trang từ có thể đang mở trong khung xem nhanh (#peek) của lượt ôn (địa chỉ vẫn #/srs)
const relCur = () => { const pk = $("#peek .peek-word[data-k]"); if (pk) return KEY[pk.dataset.k] || null; const [, a, b] = location.hash.split("/"); return a === "w" ? KEY[decodeURIComponent(b || "")] : null; };
function relPaint(w) { if (relCur() !== w) return; const r = $("#peek .peek-word") || document, el = r.querySelector("#relw"); if (el) el.outerHTML = relBlock(w); const f = r.querySelector("#wfw"); if (f) f.outerHTML = wfBlock(w); }
async function relOne(w, force) {
  if (!w || REL_BUSY[w.k] || !aiKey() || (!force && relOk(w))) return;
  REL_BUSY[w.k] = 1; const f = $("#relfoot"); if (f) f.innerHTML = `<span class="spin"></span> Đang tìm từ liên quan…`; const g = $("#wffoot"); if (g) g.innerHTML = `<span class="spin"></span> Đang viết word form…`;
  try { await relAsk([w]); } catch (e) { delete REL_BUSY[w.k]; ["#relfoot", "#wffoot"].forEach(id => { const g = $(id); if (g) g.innerHTML = `⚠️ ${esc(aiErr(e))} · <a href="#" data-rel="one" data-k="${esc(w.k)}">thử lại</a>`; }); return; }
  delete REL_BUSY[w.k]; relPaint(w);
}
function relAuto(w) { if (!w || !aiKey() || relOk(w)) return; (REL_READY || Promise.resolve()).then(() => { if (!relOk(w)) relOne(w); }); }
function relRedraw() {
  const a = location.hash.split("/")[1] || "", w = relCur();
  if (w) relPaint(w); else if (a === "lienquan" && !(RJOB && RJOB.running)) route();
}
async function loadRel() { try { REL = Object.assign(await IDB.rall(), REL); } catch (e) {} if (Object.keys(REL).length) relRedraw(); }
document.addEventListener("change", e => { if (e.target.classList && e.target.classList.contains("rti")) RTAB = e.target.id.replace(/^rt\d+/, ""); });   // nhớ tab đang xem khi chuyển từ

/* ---------- 🔤 Word form: khối 2 tab trên trang từ (Dạng từ kèm câu ví dụ · Biến thể) ---------- */
let WFN = 0, WTAB = "";
function wfCur(w) {   // họ từ của khoá Word form: thử chính từ, khoá họ từ trong chỉ mục liên khoá (XI), dạng gốc đoán
  const xf = typeof xiFind === "function" ? (xiFind(w.w).f || "") : "";
  return wfFam(w.k, w.w, xf, ...(typeof lemmaGuess === "function" ? lemmaGuess(w.k) : []));
}
function wfBlock(w) {
  const f = relOf(w).wf, cur = wfCur(w), busy = REL_BUSY[w.k], k = typeof aiKey === "function" && aiKey(), n = ++WFN;
  const foot = `<div class="rfoot${!busy && f ? " rdone" : ""}" id="wffoot">${busy ? `<span class="spin"></span> Đang viết word form…` : !f ? (k ? `<a href="#" data-rel="one" data-k="${esc(w.k)}">🔤 Viết nghĩa, câu ví dụ, biến thể bằng AI</a>` : `<a href="#/ai">Cài key AI</a> để AI viết nghĩa, câu ví dụ và biến thể`) : `${cur ? "Dạng từ theo khoá Word form · nghĩa, câu ví dụ, biến thể do AI viết" : "Do AI viết"}${k ? ` · <a href="#" data-rel="one" data-k="${esc(w.k)}">↻ viết lại</a>` : ""}`}</div>`;
  if (!f && !cur) return `<div class="relb wfb" id="wfw"><h3>🔤 Word form</h3>${foot}</div>`;
  const same = x => x.toLowerCase() === w.k;
  const rows = ["n", "p", "v", "a", "r", "neg"].map(c => {
    const ai = f ? f[c] : [], L = cur ? cur[c].map(x => Object.assign({ w: x, vi: "", ex: "" }, ai.find(y => y.w.toLowerCase() === x.toLowerCase()) || {}, { w: x })) : ai;
    return L.length ? `<tr><th>${WFI[c]}</th><td>${L.map(x => `<div class="wfw${same(x.w) ? " me" : ""}"><div>${same(x.w) ? `<b class="rw">${esc(x.w)}</b>` : relWord(x.w, "rw")}${sayBtn(x.w)}${x.vi ? `<small>${esc(x.vi)}</small>` : ""}</div>${x.ex ? `<div class="wfx">${hlWord(x.ex, { w: x.w })} ${sayBtn(x.ex)}</div>` : ""}</div>`).join("")}</td></tr>` : "";
  }).join("");
  const nT = (rows.match(/class="wfw/g) || []).length, inf = f ? f.inf : [];
  const tabs = [["tb", "Dạng từ", nT], ["inf", "Biến thể", inf.length]];
  const first = (tabs.find(([t, , c]) => t === WTAB && c) || tabs.find(([, , c]) => c) || tabs[0])[0];
  const pane = {
    tb: rows ? `<table class="wft">${rows}</table>${cur ? `<div class="wfsrc">🔤 Họ từ “${esc(cur.vi)}” trong khoá Word form · <a href="../word_form/word_form.html#/f/${encodeURIComponent(cur.k)}">Mở trang họ từ →</a></div>` : ""}` : "",
    inf: inf.map(x => `<div class="rr"><span class="wfk">${WFI[x.k]}</span><b class="rw">${esc(x.f)}</b>${sayBtn(x.f)}</div>`).join("") || (f ? `<div class="muted" style="font-size:13.5px">Từ này không có biến thể (không chia động từ, không có số nhiều / so sánh).</div>` : "")
  };
  return `<div class="relb wfb" id="wfw"><h3>🔤 Word form</h3>
    ${tabs.map(([t, , c]) => `<input type="radio" name="wt${n}" id="wt${n}${t}" class="wti wti-${t}" ${t === first ? "checked" : ""}${c ? "" : " disabled"}>`).join("")}
    <div class="rtabs">${tabs.map(([t, l, c]) => `<label for="wt${n}${t}" class="rtl rtl-${t}${c ? "" : " off"}">${l} <b>${c}</b></label>`).join("")}</div>
    ${tabs.map(([t]) => `<div class="rp rp-${t}">${pane[t] || `<div class="muted" style="font-size:13.5px">${busy ? "Đang viết…" : f ? "Không có." : "Chưa có — AI sẽ viết khi có key."}</div>`}</div>`).join("")}${foot}</div>`;
}
document.addEventListener("change", e => { if (e.target.classList && e.target.classList.contains("wti")) WTAB = e.target.id.replace(/^wt\d+/, ""); });

/* ---------- trang #/lienquan: tìm từ liên quan cho nhiều từ một lần ---------- */
function estRel(n) { return [n * (180 * DSPRICE.inO + 900 * DSPRICE.outO) / 1e6, n * (180 * DSPRICE.inP + 900 * DSPRICE.outP) / 1e6]; }
function drawRJob() {
  const b = $("#relprog"), j = RJOB; if (!b || !j) return;
  const pct = j.total ? Math.round((j.done + j.fail) / j.total * 100) : 0;
  b.innerHTML = `<div class="qbar" style="margin:6px 0"><i style="width:${pct}%"></i></div><div style="font-size:14px">${j.running ? `<span class="spin"></span> ` : ""}${fmt(j.done)} / ${fmt(j.total)} từ đã có từ liên quan${j.fail ? ` · ${j.fail} từ lỗi` : ""}${j.wait ? " · đang chờ hết giới hạn tốc độ…" : ""}${!j.running ? (j.fatal ? " · đã dừng" : j.stop ? " · đã tạm dừng" : " · xong") : ""}</div>${j.err ? `<div class="note ${j.fatal ? "bad" : "warn"}" style="font-size:14px">${esc(j.err)}</div>` : ""}${j.last ? `<div class="muted" style="font-size:13px;margin-top:6px">Vừa xong: ${j.last.map(w => `<a href="#/w/${encodeURIComponent(w.k)}">${esc(w.w)}</a>`).join(", ")}</div>` : ""}`;
}
function viewRel(scope, id) {
  const S = scopeList(scope, id), need = S.ws.filter(w => !relOk(w)), done = WORDS.filter(relOk).length;
  const ds = prov() === "deepseek", k = aiKey(), running = RJOB && RJOB.running, [c1, c2] = estRel(need.length);
  return `<div class="view" style="max-width:820px"><div class="kicker"><a href="#/" style="text-decoration:none">Tổng quan</a> › 🔗 Từ liên quan</div><h1 style="font-size:32px">🔗 Từ liên quan</h1>
  <p class="muted" style="margin-top:0">Mỗi từ có 5 phần từ liên quan: <b>đồng nghĩa</b> và <b>trái nghĩa</b> (kèm nghĩa tiếng Việt và sắc thái khác), <b>collocation</b> (cụm hay dùng + nghĩa + câu ví dụ), <b>thành ngữ</b> (idiom có chứa từ, nghĩa bóng + ví dụ), <b>họ từ</b> (các dạng cùng gốc), kèm khối <b>🔤 Word form</b>: bảng dạng từ (danh / động / tính / trạng từ, phủ định) có câu ví dụ cho từng dạng, và biến thể (V2 / V3, V-ing, số nhiều, so sánh). Từ nào có sẵn trong sổ thì có 📒, bấm sang được. Mở trang một từ chưa có thì AI tự tìm cho từ đó; trang này để chạy cho cả sổ một lần.</p>
  <div class="card addbox">
    <div class="row" style="gap:22px"><div><b style="font-size:30px">${fmt(done)}</b><div class="muted">/ ${fmt(WORDS.length)} từ đã có (kèm nghĩa)</div></div><div><b style="font-size:30px;color:var(--acc2)">${fmt(need.length)}</b><div class="muted">còn thiếu trong phạm vi</div></div></div>
    <label>Phạm vi <select id="relscope"><option value="all" ${scope === "all" ? "selected" : ""}>Cả sổ</option><option value="learned" ${scope === "learned" ? "selected" : ""}>Từ đã học / đang ôn</option><option value="due" ${scope === "due" ? "selected" : ""}>Thẻ đến hạn ôn</option>${MONTHS.map(m => `<option value="month/${m}" ${scope === "month" && +id === m ? "selected" : ""}>Tháng ${m}</option>`).join("")}</select></label>
    ${!k ? `<div class="note warn">Chưa có API key. <a href="#/ai">⚙️ Cài key DeepSeek hoặc Gemini</a> trước.</div>` : `
    <div class="row"><label class="row" style="gap:6px">Số từ lần này <input type="number" id="rellim" min="1" max="${need.length || 1}" value="${Math.min(need.length, ds ? 5000 : 150) || 1}" style="width:90px;padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--paper)"></label></div>
    <div class="muted" style="font-size:13.5px">🤖 Dùng <b>${provName()}</b> · mỗi lần gọi ${RB} từ${ds ? ` · ước tính cho ${fmt(need.length)} từ: <b>$${c1.toFixed(2)}–$${c2.toFixed(2)}</b> (thấp điểm – cao điểm)` : " · gói miễn phí giới hạn số lần gọi — hết lượt trang tự dừng, mai chạy tiếp"}. Tắt trang giữa chừng thì lần sau bấm chạy tiếp (từ đã xong không mất).</div>
    ${ds && dsPeak() ? `<div class="note warn">⏰ Đang là giờ cao điểm của DeepSeek (giá gấp đôi): 8–11 giờ và 13–17 giờ, thứ Hai – thứ Sáu.</div>` : ""}
    <div class="row"><button class="btn acc" data-rla="start" ${running || !need.length ? "disabled" : ""}>▶ Tìm từ liên quan</button><button class="btn ghost" data-rla="stop" ${running ? "" : "disabled"}>⏸ Dừng</button></div>`}
    <div id="relprog"></div></div></div>`;
}
async function runRel(job) {
  job.running = true; job.stop = false; job.err = ""; job.fatal = false;
  const ds = prov() === "deepseek", par = ds ? 3 : 1, gap = ds ? 0 : 4500;
  const q = []; for (let i = 0; i < job.words.length; i += RB) q.push({ ws: job.words.slice(i, i + RB), tries: 0 });
  job.total = job.words.length; job.done = 0; job.fail = 0; drawRJob();
  async function worker() {
    while (q.length && !job.stop) {
      const b = q.shift();
      try { const n = await relAsk(b.ws); job.done += n; job.fail += b.ws.length - n; job.last = b.ws.filter(w => REL[w.k]).slice(0, 6); }
      catch (e) {
        job.err = aiErr(e);
        if (fatalAI(e)) { job.stop = true; job.fatal = true; }
        else if (e.status === 429 && b.tries < 3) { b.tries++; q.unshift(b); job.wait = true; drawRJob(); await sleep(ds ? 15000 : 60000); job.wait = false; }
        else if (b.tries < 1) { b.tries++; q.push(b); }
        else job.fail += b.ws.length;
      }
      drawRJob();
      if (gap && q.length && !job.stop) await sleep(gap);
    }
  }
  await Promise.all(Array.from({ length: par }, worker));
  job.running = false; drawRJob();
  if ((location.hash.split("/")[1] || "") === "lienquan") { const h = $("#relprog") ? $("#relprog").innerHTML : ""; route(); if ($("#relprog")) $("#relprog").innerHTML = h; }
  toast(job.fatal ? "Đã dừng tìm từ liên quan" : `Đã tìm từ liên quan cho ${job.done} từ`);
}
document.addEventListener("change", e => { if (e.target.id === "relscope") location.hash = "#/lienquan/" + e.target.value; });
document.addEventListener("click", e => {
  const t = e.target.closest("[data-rla],[data-rel]"); if (!t) return;
  if (t.dataset.rel) { e.preventDefault(); e.stopPropagation(); const w = KEY[t.dataset.k]; if (w) relOne(w, true); return; }
  if (t.dataset.rla === "start") {
    const [, , b, c] = location.hash.split("/"), S = scopeList(b || "all", c), n = Math.max(1, +($("#rellim") || {}).value || 1);
    RJOB = { words: S.ws.filter(w => !relOk(w)).slice(0, n) };
    t.disabled = true; const s = $("[data-rla=stop]"); if (s) s.disabled = false;
    (REL_READY || Promise.resolve()).then(() => { RJOB.words = RJOB.words.filter(w => !relOk(w)); runRel(RJOB); });
  }
  if (t.dataset.rla === "stop" && RJOB) { RJOB.stop = true; RJOB.err = "Đang dừng sau lượt gọi hiện tại…"; drawRJob(); t.disabled = true; }
});

/* ---------- đồng bộ đám mây (cloud.js gọi qua GTH_CLOUD_HOOKS) ---------- */
async function cloudREL(C, mode) {
  if (!C.auth() || !C.cfg()) return;
  if (REL_READY) await REL_READY;
  let changed = 0;
  if (mode !== "quick") {
    const pk = "cloud:pull2:stvr"; let mark = null; try { mark = JSON.parse(lget(pk, "null")); } catch (e) {}
    const full = !mark, seen = new Set();
    const apply = async docs => { const ops = [];   // ghi cả trang vào IndexedDB trong một transaction (10/12/2026)
      for (const d of docs) {
        const k = d.id; seen.add(k);
        if (d.del) { if (REL[k]) { delete REL[k]; ops.push([k, undefined]); changed++; } continue; }
        let rec = null; try { rec = JSON.parse(d.v); } catch (e) {}
        if (rec && (!REL[k] || (REL[k].at || 0) < (rec.at || 0))) { REL[k] = rec; ops.push([k, rec]); changed++; }
      }
      await IDB.batch("rel", ops).catch(() => {});
    };
    if (full) {   // lần đầu: kéo hết rồi mới biết mục nào máy này có mà mây chưa có
      const res = await C.docs.pull("stvr", null); await apply(res.docs);
      if (res.mark) lput(pk, JSON.stringify(res.mark));
      markMany(RD_K, Object.keys(REL).filter(k => !seen.has(k)));
    } else { const r = await C.docs.pull("stvr", mark, async (docs, cur) => { await apply(docs); lput(pk, JSON.stringify(cur)); }); if (r.mark) lput(pk, JSON.stringify(r.mark)); }   // lưu mốc sau mỗi trang (+ giờ máy chủ lúc kéo)
  }
  await pushDirty(C, RD_K, "stvr", k => REL[k] ? JSON.stringify(REL[k]) : null);   // gói nhỏ, xong gói nào bỏ gói đó khỏi hàng chờ (stv_add.js)
  if (changed) relRedraw();
}
(window.GTH_CLOUD_HOOKS = window.GTH_CLOUD_HOOKS || []).push(cloudREL);
// 15/12/2026 (người dùng báo: khung xem nhanh “Chi tiết từ” trong lượt ôn, bấm tab Đồng nghĩa / Họ từ… → nội dung bị đẩy lên, nửa dưới trắng):
// tab là <label for> của ô radio ẩn (.rti / .wti); bấm nhãn thì trình duyệt FOCUS ô radio rồi cuộn mọi khung chứa để thấy nó — kể cả .peek-in
// (overflow:hidden, chỉ để bo góc) → lệch hẳn. Cùng lỗi extension 1.5.1 (10/12/2026): tự chọn tab, không để trình duyệt focus.
document.addEventListener("click", e => {
  const lb = e.target.closest && e.target.closest("label.rtl"); if (!lb) return;
  e.preventDefault();
  const ip = lb.htmlFor && document.getElementById(lb.htmlFor); if (ip && !ip.disabled) ip.checked = true;
}, true);
