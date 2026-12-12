
/* ================= 📖 ĐỊNH NGHĨA ANH – ANH (05/12/2026) =================
   Mỗi nghĩa tiếng Việt trong sổ có một dòng định nghĩa tiếng Anh kiểu từ điển cho người học (Cambridge Learner's):
   [GUIDE WORD] định nghĩa ngắn bằng tiếng Anh đơn giản + mức CEFR. AI (DeepSeek / Gemini) TỰ VIẾT — không chép từ điển nào;
   có link “Cambridge ↗” để đối chiếu. Hiện ở trang từ (dưới từng nghĩa) và danh sách từ (một dòng mờ).
   Lưu IndexedDB store "en" (EN[k] = {h: dấu vân tay các nghĩa lúc viết, d: [[gw, def, lv], …] theo thứ tự nghĩa, at, m: model}),
   đồng bộ đám mây users/{uid}/stve/{từ} (v = JSON) — khoá chờ đẩy cloud:edirty. Nghĩa trong sổ đổi (sửa nghĩa, thêm nghĩa gặp trên web)
   → dấu vân tay khác → trang từ tự viết lại (nếu có key). File này nối TRƯỚC stv_add.js: chỉ khai báo, không chạy gì lúc nạp. */
var EN = {}, EN_READY = null, EJOB = null, EN_BUSY = {};
const ENB = 25, ED_K = "cloud:edirty";
const enSig = w => { const s = w.s.map(x => x[2]).join("|"); let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36); };
const enOk = w => !!(EN[w.k] && EN[w.k].d && EN[w.k].d.length);
const enFresh = w => enOk(w) && EN[w.k].h === enSig(w) && EN[w.k].d.length >= w.s.length;
function enMineDefs(w) {   // từ tự thêm: phần AI lúc thêm đã có “en” cho từng nghĩa AI → dùng khi khớp chữ nghĩa tiếng Việt
  const m = MINE[w.k], ss = m && m.ai && m.ai.senses; if (!ss || !ss.length) return null;
  const d = w.s.map(x => { const f = ss.find(s => s.en && String(s.vi || "").trim().toLowerCase() === String(x[2] || "").trim().toLowerCase()); return f ? ["", f.en, f.cefr || ""] : null; });
  return d.some(Boolean) ? d : null;
}
function enDef(w, i) { const r = EN[w.k]; if (r && r.d && r.d[i]) return r.d[i]; const m = enMineDefs(w); return m ? m[i] : null; }
const cambUrl = w => "https://dictionary.cambridge.org/dictionary/english/" + encodeURIComponent(String((w.x && w.x.lemma) || w.w).toLowerCase().replace(/\s*\/.*$/, "").replace(/\b(somebody|someone|something|sb|sth)\b/g, "").replace(/[^a-z0-9' -]+/g, " ").trim().replace(/\s+/g, "-"));
function enLine(w, i, small) {   // một dòng định nghĩa dưới nghĩa thứ i
  const d = enDef(w, i); if (!d || !d[1]) return "";
  return `<div class="${small ? "enl" : "en"}">${d[0] && !small ? `<span class="gw">${esc(d[0])}</span> ` : ""}${esc(d[1])}${d[2] && !small ? ` <span class="lv">${esc(d[2])}</span>` : ""}</div>`;
}
function enFoot(w) {   // dưới khối nghĩa ở trang từ
  const has = w.s.some((x, i) => enDef(w, i)), k = aiKey();
  const run = EN_BUSY[w.k] ? `<span class="spin"></span> Đang viết định nghĩa tiếng Anh…` : "";
  const why = !has && !run ? (k ? `<a href="#" data-en="one" data-k="${esc(w.k)}">✍️ Viết định nghĩa tiếng Anh</a>` : `Chưa có định nghĩa tiếng Anh · <a href="#/ai">cài key AI</a> để AI viết`) : "";
  // 10/12/2026: gọn lại — “📖 Anh – Anh [AI]” + nút nhỏ (viết lại, Cambridge), không còn câu giải thích dài
  return `<div class="enfoot" id="enfoot">${run || why ? `📖 ${run || why}` : `<span class="enl-t">📖 Anh – Anh <span class="aibadge">AI</span></span>${enOk(w) && !enFresh(w) && k ? `<a class="pill" href="#" data-en="one" data-k="${esc(w.k)}">↻ Viết theo nghĩa mới</a>` : ""}${enOk(w) ? `<a class="pill" href="#" data-en="redo" data-k="${esc(w.k)}" title="AI viết lại định nghĩa Anh – Anh">↻ Viết lại</a>` : ""}`}<a class="pill" href="${cambUrl(w)}" target="_blank" rel="noopener" title="Đối chiếu từ điển Cambridge">Cambridge ↗</a></div>`;
}
const enStr = x => typeof x === "string" ? x.trim() : "";
function enPrompt(ws) {
  return `Bạn là người biên soạn từ điển tiếng Anh cho người học (phong cách Cambridge Learner's Dictionary). Viết định nghĩa tiếng Anh (Anh – Anh) cho sổ từ vựng của một người Việt. TỰ VIẾT bằng lời của bạn, không chép nguyên văn từ điển nào.
Mỗi mục: từ / cụm từ tiếng Anh, rồi các nghĩa tiếng Việt người học đã ghi, đánh số 1), 2)… (có thể kèm loại từ trong []).
Với MỖI nghĩa tiếng Việt viết đúng MỘT định nghĩa tương ứng, giữ đúng thứ tự (số định nghĩa = số nghĩa):
- def: tiếng Anh đơn giản (từ vựng khoảng B1), 5–22 từ, không viết hoa chữ đầu, không chấm cuối, không dùng chính từ đang định nghĩa. Động từ mở đầu bằng "to …"; danh từ đếm được mở đầu "a/an …"; tính từ mô tả ("very …", "having …", "used to describe …"); cụm từ / thành ngữ: định nghĩa cả cụm.
- gw: guide word kiểu Cambridge — 1–2 từ tiếng Anh VIẾT HOA cho biết nghĩa này (vd ATTRACT, MONEY); để "" nếu mục chỉ có một nghĩa.
- lv: mức CEFR của nghĩa này (A1…C2), không chắc thì "".
- Nghĩa tiếng Việt ghi sai / không khớp từ: vẫn viết định nghĩa cho nghĩa đúng gần nhất. Hai nghĩa tiếng Việt cùng một nghĩa tiếng Anh: viết cùng một định nghĩa.
${ws.map((w, i) => `${i + 1}. ${w.w} — ${w.s.map((x, j) => `${j + 1}) ${x[0] ? "[" + x[0] + "] " : ""}${x[2]}`).join(" ")}`).join("\n")}
Trả về JSON {"items": [ … ]} đủ ${ws.length} mục theo đúng thứ tự, mỗi mục dạng {"word":"","d":[{"gw":"","def":"","lv":""}]}.`;
}
const ENSCHEMA = { type: "object", properties: { items: { type: "array", items: { type: "object", properties: { word: { type: "string" }, d: { type: "array", items: { type: "object", properties: { gw: { type: "string" }, def: { type: "string" }, lv: { type: "string" } }, required: ["gw", "def", "lv"] } } }, required: ["word", "d"] } } }, required: ["items"] };
function enRecord(w, it) {
  if (!it || !Array.isArray(it.d)) return false;
  const lvOk = x => /^(A1|A2|B1|B2|C1|C2)$/.test(x) ? x : "";
  const d = it.d.slice(0, w.s.length).map(x => [enStr(x && x.gw).toUpperCase().slice(0, 24), enStr(x && x.def).replace(/\.$/, "").slice(0, 220), lvOk(enStr(x && x.lv).toUpperCase().slice(0, 2))]);
  if (!d.length || d.every(x => !x[1])) return false;
  if (w.s.length === 1) d[0][0] = "";
  while (d.length < w.s.length) d.push(d[d.length - 1]);   // AI gộp nghĩa trùng → nghĩa thiếu dùng định nghĩa gần nhất
  const rec = { h: enSig(w), d, at: Date.now(), m: typeof GEMLAST === "string" ? GEMLAST : "" };
  EN[w.k] = rec; IDB.eput(w.k, rec).catch(() => {}); markSet(ED_K, w.k);
  return true;
}
async function enAsk(ws) {
  const p = enPrompt(ws), ds = prov() === "deepseek";
  const j = ds ? await dsJSON(p, 60 * ws.reduce((n, w) => n + w.s.length, 0) + 400, ws.length) : await gemJSON(p, ENSCHEMA, ws.length);
  const items = Array.isArray(j.items) ? j.items : Array.isArray(j) ? j : [];
  let ok = 0; ws.forEach((w, i) => { const it = items.find(x => x && String(x.word || "").toLowerCase().trim() === w.k) || (items.length === ws.length ? items[i] : null); if (enRecord(w, it)) ok++; });
  return ok;
}
function enPaint(w) {   // vẽ lại riêng các dòng Anh – Anh + chân trang ở trang từ đang mở (không vẽ lại cả trang: giữ ô đang gõ, nút đang xác nhận, vị trí cuộn)
  const root = $("#peek .peek-word") || document, card = root.querySelector(".card.wp"); if (!card) return;
  $$(".sense", card).forEach((el, i) => { const o = el.querySelector(":scope > .en"); if (o) o.remove(); const vi = el.querySelector(":scope > .vi"), h = enLine(w, i); if (vi && h) vi.insertAdjacentHTML("afterend", h); });
  const f = root.querySelector("#enfoot"); if (f) f.outerHTML = enFoot(w);
}
// 12/12/2026: trang từ đang mở có thể là khung xem nhanh (#peek) trong lượt ôn — khi đó địa chỉ vẫn là #/srs (trước đây ↻ Viết lại trong khung này quay mãi vì không vẽ lại)
const enCur = () => { const pk = $("#peek .peek-word[data-k]"); if (pk) return KEY[pk.dataset.k] || null; const [, a, b] = location.hash.split("/"); return a === "w" ? KEY[decodeURIComponent(b || "")] : null; };
function enRefresh(w) {
  if (enCur() === w) enPaint(w);
  const c = typeof SES !== "undefined" && SES && SES.q[SES.pos], m = $("#ansm");   // mặt sau thẻ đang lật cũng là từ này → cập nhật dòng Anh – Anh
  if (c && c.w === w && SES.flipped && m) m.innerHTML = ansSenses(w);
}
function enRedraw() {   // dữ liệu mới (nạp từ IndexedDB / kéo từ mây): trang từ thì vẽ tại chỗ, trang danh sách thì vẽ lại
  const a = location.hash.split("/")[1] || "", w = enCur();
  if (w) enPaint(w); else if (["", "day", "mine", "anhanh"].includes(a) && !(EJOB && EJOB.running)) { const y = window.scrollY; route(); window.scrollTo(0, y); }
}
async function enOne(w, force) {   // trang từ: thiếu định nghĩa (hoặc nghĩa đã đổi) mà có key → tự viết cho riêng từ này
  if (!w || EN_BUSY[w.k] || !aiKey() || (!force && enFresh(w))) return;
  EN_BUSY[w.k] = 1; const f = $("#enfoot"); if (f) f.innerHTML = `<span class="spin"></span> Đang viết định nghĩa tiếng Anh…`;
  try { await enAsk([w]); } catch (e) { delete EN_BUSY[w.k]; const g = $("#enfoot"); if (g) g.innerHTML = `⚠️ ${esc(aiErr(e))} · <a href="#" data-en="one" data-k="${esc(w.k)}">thử lại</a>`; return; }
  delete EN_BUSY[w.k]; enRefresh(w);
}
function enAuto(w) {
  if (!w || enFresh(w) || !aiKey()) return;
  if (!enOk(w) && enMineDefs(w) && !force0(w)) return;
  (EN_READY || Promise.resolve()).then(() => { if (!enFresh(w)) enOne(w); });
}
const force0 = w => w.s.some((x, i) => !enDef(w, i));   // từ tự thêm: còn nghĩa nào chưa có “en” từ lúc thêm?
async function loadEn() { try { EN = Object.assign(await IDB.eall(), EN); } catch (e) {} if (Object.keys(EN).length) enRedraw(); }

/* ---------- trang #/anhanh: viết định nghĩa cho nhiều từ một lúc ---------- */
function estEn(n) { return [n * (90 * DSPRICE.inO + 60 * DSPRICE.outO) / 1e6, n * (90 * DSPRICE.inP + 60 * DSPRICE.outP) / 1e6]; }
function drawEJob() {
  const b = $("#enprog"), j = EJOB; if (!b || !j) return;
  const pct = j.total ? Math.round((j.done + j.fail) / j.total * 100) : 0;
  b.innerHTML = `<div class="qbar" style="margin:6px 0"><i style="width:${pct}%"></i></div><div style="font-size:14px">${j.running ? `<span class="spin"></span> ` : ""}${fmt(j.done)} / ${fmt(j.total)} từ đã có định nghĩa${j.fail ? ` · ${j.fail} từ lỗi` : ""}${j.wait ? " · đang chờ hết giới hạn tốc độ…" : ""}${!j.running ? (j.fatal ? " · đã dừng" : j.stop ? " · đã tạm dừng" : " · xong") : ""}</div>${j.err ? `<div class="note ${j.fatal ? "bad" : "warn"}" style="font-size:14px">${esc(j.err)}</div>` : ""}${j.last ? `<div class="muted" style="font-size:13px;margin-top:6px">Vừa viết: ${j.last.map(w => `<a href="#/w/${encodeURIComponent(w.k)}">${esc(w.w)}</a>`).join(", ")}</div>` : ""}`;
}
function viewEn(scope, id) {
  const S = scopeList(scope, id), need = S.ws.filter(w => !enFresh(w)), all = WORDS.length, done = WORDS.filter(enFresh).length;
  const ds = prov() === "deepseek", k = aiKey(), running = EJOB && EJOB.running, [c1, c2] = estEn(need.length);
  const ex = WORDS.filter(w => enOk(w)).slice(-3).reverse();
  return `<div class="view" style="max-width:820px"><div class="kicker"><a href="#/" style="text-decoration:none">Tổng quan</a> › 📖 Anh – Anh</div><h1 style="font-size:32px">📖 Định nghĩa Anh – Anh</h1>
  <p class="muted" style="margin-top:0">Mỗi nghĩa tiếng Việt trong sổ có thêm một dòng định nghĩa tiếng Anh kiểu từ điển cho người học (như Cambridge): <b>guide word</b> cho biết đang nói nghĩa nào, định nghĩa bằng tiếng Anh đơn giản, mức CEFR. AI <b>tự viết</b> (không chép từ điển) nên thỉnh thoảng có thể chưa chuẩn — mỗi trang từ có link <b>Cambridge ↗</b> để đối chiếu. Mở trang một từ chưa có định nghĩa thì AI tự viết cho từ đó; trang này để viết cho cả sổ một lần.</p>
  <div class="card addbox">
    <div class="row" style="gap:22px"><div><b style="font-size:30px">${fmt(done)}</b><div class="muted">/ ${fmt(all)} từ đã có định nghĩa</div></div><div><b style="font-size:30px;color:var(--acc2)">${fmt(need.length)}</b><div class="muted">còn thiếu trong phạm vi</div></div></div>
    <label>Phạm vi <select id="enscope"><option value="all" ${scope === "all" ? "selected" : ""}>Cả sổ (từ đã học trước)</option><option value="learned" ${scope === "learned" ? "selected" : ""}>Từ đã học / đang ôn</option><option value="due" ${scope === "due" ? "selected" : ""}>Thẻ đến hạn ôn</option>${MONTHS.map(m => `<option value="month/${m}" ${scope === "month" && +id === m ? "selected" : ""}>Tháng ${m}</option>`).join("")}</select></label>
    ${!k ? `<div class="note warn">Chưa có API key. <a href="#/ai">⚙️ Cài key DeepSeek hoặc Gemini</a> trước.</div>` : `
    <div class="row"><label class="row" style="gap:6px">Số từ lần này <input type="number" id="enlim" min="1" max="${need.length || 1}" value="${Math.min(need.length, ds ? 5000 : 200) || 1}" style="width:90px;padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--paper)"></label></div>
    <div class="muted" style="font-size:13.5px">🤖 Dùng <b>${provName()}</b> · mỗi lần gọi ${ENB} từ${ds ? ` · ước tính cho ${fmt(need.length)} từ: <b>$${c1.toFixed(2)}–$${c2.toFixed(2)}</b> (thấp điểm – cao điểm)` : " · gói miễn phí giới hạn số lần gọi — hết lượt trang tự dừng, mai chạy tiếp"}. Có thể để chạy rồi học việc khác ở tab này; tắt trang thì lần sau bấm chạy tiếp (từ đã viết không mất).</div>
    ${ds && dsPeak() ? `<div class="note warn">⏰ Đang là giờ cao điểm của DeepSeek (giá gấp đôi): 8–11 giờ và 13–17 giờ, thứ Hai – thứ Sáu.</div>` : ""}
    <div class="row"><button class="btn acc" data-ena="start" ${running || !need.length ? "disabled" : ""}>▶ Viết định nghĩa</button><button class="btn ghost" data-ena="stop" ${running ? "" : "disabled"}>⏸ Dừng</button></div>`}
    <div id="enprog"></div></div>
  ${ex.length ? `<h2 style="margin-top:22px">Ví dụ trong sổ của bạn</h2>${ex.map(w => `<a class="card wi" href="#/w/${encodeURIComponent(w.k)}" style="display:block;text-decoration:none;color:inherit;margin-bottom:10px"><div class="hw" style="font-weight:800;font-size:19px">${esc(w.w)}</div>${w.s.map((x, i) => `<div class="sense" style="padding:6px 0">${posTag(x[0])}<span style="font-weight:600">${esc(x[2])}</span>${enLine(w, i)}</div>`).join("")}</a>`).join("")}` : ""}</div>`;
}
async function runEn(job) {
  job.running = true; job.stop = false; job.err = ""; job.fatal = false;
  const ds = prov() === "deepseek", par = ds ? 3 : 1, gap = ds ? 0 : 4500;
  const q = []; for (let i = 0; i < job.words.length; i += ENB) q.push({ ws: job.words.slice(i, i + ENB), tries: 0 });
  job.total = job.words.length; job.done = 0; job.fail = 0; drawEJob();
  async function worker() {
    while (q.length && !job.stop) {
      const b = q.shift();
      try { const n = await enAsk(b.ws); job.done += n; job.fail += b.ws.length - n; job.last = b.ws.filter(enOk).slice(0, 6); }
      catch (e) {
        job.err = aiErr(e);
        if (fatalAI(e)) { job.stop = true; job.fatal = true; }
        else if (e.status === 429 && b.tries < 3) { b.tries++; q.unshift(b); job.wait = true; drawEJob(); await sleep(ds ? 15000 : 60000); job.wait = false; }
        else if (b.tries < 1) { b.tries++; q.push(b); }   // lỗi lẻ (JSON hỏng, mạng chập chờn) → thử lại lô này một lần ở cuối hàng
        else job.fail += b.ws.length;
      }
      drawEJob();
      if (gap && q.length && !job.stop) await sleep(gap);
    }
  }
  await Promise.all(Array.from({ length: par }, worker));
  job.running = false; drawEJob();
  if ((location.hash.split("/")[1] || "") === "anhanh") { const h = $("#enprog") ? $("#enprog").innerHTML : ""; route(); if ($("#enprog")) $("#enprog").innerHTML = h; }
  toast(job.fatal ? "Đã dừng viết định nghĩa" : `Đã viết định nghĩa Anh – Anh cho ${job.done} từ`);
}
document.addEventListener("change", e => { if (e.target.id === "enscope") location.hash = "#/anhanh/" + e.target.value; });
document.addEventListener("click", e => {
  const t = e.target.closest("[data-ena],[data-en]"); if (!t) return;
  if (t.dataset.en) { e.preventDefault(); e.stopPropagation(); const w = KEY[t.dataset.k]; if (w) enOne(w, true); return; }
  if (t.dataset.ena === "start") {
    const [, , b, c] = location.hash.split("/"), S = scopeList(b || "all", c), n = Math.max(1, +($("#enlim") || {}).value || 1);
    EJOB = { words: S.ws.filter(w => !enFresh(w)).slice(0, n) };
    t.disabled = true; const s = $("[data-ena=stop]"); if (s) s.disabled = false;
    (EN_READY || Promise.resolve()).then(() => { EJOB.words = EJOB.words.filter(w => !enFresh(w)); runEn(EJOB); });
  }
  if (t.dataset.ena === "stop" && EJOB) { EJOB.stop = true; EJOB.err = "Đang dừng sau lượt gọi hiện tại…"; drawEJob(); t.disabled = true; }
});

/* ---------- đồng bộ đám mây (cloud.js gọi qua GTH_CLOUD_HOOKS) ---------- */
async function cloudEN(C, mode) {
  if (!C.auth() || !C.cfg()) return;
  if (EN_READY) await EN_READY;
  let changed = 0;
  if (mode !== "quick") {
    const pk = "cloud:pull2:stve"; let mark = null; try { mark = JSON.parse(lget(pk, "null")); } catch (e) {}
    const full = !mark, seen = new Set();
    const apply = async docs => { const ops = [];   // ghi cả trang vào IndexedDB trong một transaction (10/12/2026)
      for (const d of docs) {
        const k = d.id; seen.add(k);
        if (d.del) { if (EN[k]) { delete EN[k]; ops.push([k, undefined]); changed++; } continue; }
        let rec = null; try { rec = JSON.parse(d.v); } catch (e) {}
        if (rec && (!EN[k] || (EN[k].at || 0) < (rec.at || 0))) { EN[k] = rec; ops.push([k, rec]); changed++; }
      }
      await IDB.batch("en", ops).catch(() => {});
    };
    if (full) {
      const res = await C.docs.pull("stve", null); await apply(res.docs);
      if (res.mark) lput(pk, JSON.stringify(res.mark));
      markMany(ED_K, Object.keys(EN).filter(k => !seen.has(k)));
    } else { const r = await C.docs.pull("stve", mark, async (docs, cur) => { await apply(docs); lput(pk, JSON.stringify(cur)); }); if (r.mark) lput(pk, JSON.stringify(r.mark)); }   // lưu mốc sau mỗi trang (+ giờ máy chủ lúc kéo)
  }
  await pushDirty(C, ED_K, "stve", k => EN[k] ? JSON.stringify(EN[k]) : null);   // gói nhỏ, xong gói nào bỏ gói đó khỏi hàng chờ (stv_add.js)
  if (changed) enRedraw();
}
(window.GTH_CLOUD_HOOKS = window.GTH_CLOUD_HOOKS || []).push(cloudEN);
