/* ================= THÊM TỪ · TỪ CỦA TÔI · AI (Gemini) · ẢNH =================
   Nối sau stv_app.js (build.py tu_vung). Dữ liệu:
   - stv:mine  {từ viết thường: {w, at, s:[[loại, IPA, nghĩa]], ai, dict, img, emoji, ctx, ref, tags, ok, t, lemma}}
               từ CHƯA có trong sổ → thẻ mới (w.mine); từ ĐÃ có → s = [] và thông tin gắn vào thẻ cũ (w.x)
   - aikey:provider (gemini | deepseek), aikey:gemini / aikey:model / aikey:models, aikey:deepseek / aikey:dsmodel / aikey:dsmodels
     — API key + model, KHÔNG mang prefix stv: nên không nằm trong Xuất tiến độ; cloud.js đồng bộ lên mây (EXTRA, nay là Supabase) từ 03/12/2026
   - IndexedDB "stv-img" / store "img": ảnh (Blob JPEG đã thu nhỏ), khoá = từ viết thường
*/
const XI = (() => { try { return JSON.parse(document.getElementById("xi").textContent); } catch (e) { return { f: {}, g: {}, o: {} }; } })();
const POSMAP = { noun: "n", verb: "v", adjective: "adj", adverb: "adv", preposition: "prep", conjunction: "conj", pronoun: "pron", determiner: "det", interjection: "excl", exclamation: "excl", article: "det", phrase: "phr", idiom: "idiom", "phrasal verb": "phrv" };
const lget = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
const lput = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
const AIK = "aikey:gemini", AIM = "aikey:model", AIMS = "aikey:models";
const GEM = "https://generativelanguage.googleapis.com/v1beta/";
const DEF_MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest"];

function saveMine() {
  try { localStorage.setItem(P + "mine", JSON.stringify(MINE)); return true; }
  catch (e) { toast("⚠️ Bộ nhớ trình duyệt đã đầy — hãy Xuất từ của tôi rồi xoá bớt"); return false; }
}
function addedLabel(m) { if (!m || !m.at) return ""; const d = new Date(m.at); return d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear(); }
function copyText(t) {
  const fb = () => { const a = document.createElement("textarea"); a.value = t; a.style.position = "fixed"; a.style.opacity = "0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); } catch (e) {} a.remove(); };
  try { navigator.clipboard.writeText(t).catch(fb); } catch (e) { fb(); }
  toast("Đã chép");
}
const lemmaGuess = w => { const c = [w]; if (/ies$/.test(w)) c.push(w.slice(0, -3) + "y"); if (/es$/.test(w)) c.push(w.slice(0, -2)); if (/s$/.test(w)) c.push(w.slice(0, -1)); if (/ed$/.test(w)) c.push(w.slice(0, -2), w.slice(0, -1)); if (/ing$/.test(w)) c.push(w.slice(0, -3), w.slice(0, -3) + "e"); if (/ly$/.test(w)) c.push(w.slice(0, -2)); return c; };

/* ---------- liên khoá: Oxford 5000 · Word form · Gốc từ ---------- */
function xiFind(word, lemma) {
  const cands = [...new Set([word, lemma, ...lemmaGuess(word)].filter(Boolean).map(x => x.toLowerCase().trim()))];
  const r = {};
  for (const c of cands) {
    if (!r.f && XI.f[c] !== undefined) r.f = XI.f[c] === 1 ? c : XI.f[c];
    if (!r.g && XI.g[c]) r.g = XI.g[c];
    if (!r.o && XI.o[c] !== undefined) { const o = XI.o[c]; r.o = Array.isArray(o) ? { a: o[0], n: o[1] } : { a: c, n: o }; }
  }
  return r;
}
function xiLinks(word, lemma) {
  const r = xiFind(word, lemma), h = [];
  if (r.o) h.push(`<a href="../passage/oxford5000-passages/index.html#w/${encodeURIComponent(r.o.a)}" title="Từ thuộc danh sách Oxford 5000">📖 Oxford 5000${r.o.n ? " · đoạn " + r.o.n : ""}</a>`);
  if (r.f) h.push(`<a href="../word_form/word_form.html#/f/${encodeURIComponent(r.f)}" title="Xem cả họ từ trong khoá Word form">🔤 Họ từ (Word form)</a>`);
  if (r.g) { const [m, i] = r.g.split("/"); h.push(`<a href="${GT}#/m/${m}/${i}" title="Từ này là ví dụ trong khoá Gốc từ">🧬 Gốc từ · bài ${m}</a>`); }
  return h.length ? `<div class="xl">${h.join("")}</div>` : "";
}
// So khớp mục từ: bỏ (…), sb/sth…, “+ …”, dấu câu → “(be) keen on” = “keen on”, “look forward to sth” = “look forward to”.
// Dùng lúc nhận từ từ extension; _src/ext_build.py CHÉP NGUYÊN hai hàm này sang extension/gen.js (sửa ở đây rồi dựng lại cả tu_vung).
function canonKey(w) {
  return String(w || "").toLowerCase().replace(/[’‘]/g, "'").replace(/\([^)]*\)/g, " ").replace(/\+.*$/, " ")
    .replace(/\b(sb|sth|st|smb|smt|somebody|someone|something|one's|oneself|someone's|somebody's)\b/g, " ").replace(/[^a-z0-9' -]/g, " ").replace(/\s+/g, " ").trim();
}
function spellVars(k) {   // biến thể chính tả Anh ↔ Mỹ phổ biến (colour/color, realise/realize, centre/center, analyse/analyze); chỉ chữ ≥ 6 ký tự (tránh four/for)
  const out = new Set([k]), a = k.split(" ");
  a.forEach((x, i) => {
    if (x.length < 6) return;
    [[/our$/, "or"], [/or$/, "our"], [/ise$/, "ize"], [/ize$/, "ise"], [/is(e[sd]|ing|ation)$/, "iz$1"], [/iz(e[sd]|ing|ation)$/, "is$1"], [/yse$/, "yze"], [/yze$/, "yse"], [/tre$/, "ter"], [/ter$/, "tre"], [/ogue$/, "og"]]
      .forEach(([r, t]) => { if (r.test(x)) { const b = a.slice(); b[i] = x.replace(r, t); out.add(b.join(" ")); } });
  });
  return [...out];
}
function findKey(w) {   // khoá thẻ đã có trong sổ ứng với w (đúng chữ / bỏ ngoặc, sb/sth / chính tả Anh–Mỹ), không có → ""
  const k = String(w || "").toLowerCase().trim(); if (KEY[k]) return k;
  if (!WORDS._alias) { WORDS._alias = new Map(); WORDS.forEach(x => { const c = canonKey(x.k); if (c && !WORDS._alias.has(c)) WORDS._alias.set(c, x.k); }); }
  for (const v of spellVars(canonKey(k))) if (WORDS._alias.has(v)) return WORDS._alias.get(v);
  return "";
}
function rootsFor(word, lemma, parts) {
  const out = [], seen = new Set(), add = (m, i) => { const k = m + "-" + i; if (D.items[k] && !seen.has(k)) { seen.add(k); out.push([+m, +i]); } };
  const r = xiFind(word, lemma); if (r.g) { const [m, i] = r.g.split("/"); add(m, i); }
  const wl = word.toLowerCase();
  (parts || []).forEach(p => {
    const t = String(p.part || "").toLowerCase().replace(/[^a-z]/g, ""); if (t.length < 2 || !wl.includes(t)) return;
    Object.entries(D.items).forEach(([k, it]) => { const toks = it[0].toLowerCase().split(/[\s\/,]+/).map(x => x.replace(/[^a-z]/g, "")).filter(x => x.length >= 2); if (toks.includes(t)) { const [m, i] = k.split("-"); add(m, i); } });
  });
  return out;
}

/* ---------- IndexedDB cho ảnh ---------- */
const IDB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    if (this.opening) return this.opening;   // nhiều hook gọi cùng lúc (chạy song song) → mở một lần
    return (this.opening = this.open1().finally(() => { this.opening = null; }));
  },
  open1() {
    // v2: thêm store "x" = phần AI tự bổ sung cho từ cũ (quá lớn cho localStorage: ~2 KB × 5.516 từ)
    // v3 (05/12/2026): thêm store "en" = định nghĩa Anh – Anh (stv_en.js)
    // v4 (07/12/2026): thêm store "rel" = từ liên quan: đồng / trái nghĩa, collocation, họ từ (stv_rel.js)
    return new Promise((ok, no) => { try { const r = indexedDB.open("stv-img", 4); r.onupgradeneeded = () => { const d = r.result; ["img", "x", "en", "rel"].forEach(n => { if (!d.objectStoreNames.contains(n)) d.createObjectStore(n); }); }; r.onsuccess = () => { this.db = r.result; this.db.onversionchange = () => { try { this.db.close(); } catch (e) {} this.db = null; }; ok(this.db); }; r.onerror = () => no(r.error); r.onblocked = () => toast("Có tab Sổ từ vựng bản cũ đang mở — đóng tab đó rồi tải lại trang này"); } catch (e) { no(e); } });
  },
  async op(mode, fn, store = "img") { const db = await this.open(); return new Promise((ok, no) => { const tx = db.transaction(store, mode), st = tx.objectStore(store), r = fn(st); tx.oncomplete = () => ok(r && r.result); tx.onerror = () => no(tx.error); }); },
  get(k) { return this.op("readonly", s => s.get(k)); },
  // ghi nhiều mục trong MỘT transaction (10/12/2026 — kéo từ mây trước đây ghi từng mục một): ops = [[khoá, giá trị | undefined = xoá]]
  async batch(store, ops) { if (!ops.length) return; const db = await this.open(); return new Promise((ok, no) => { const tx = db.transaction(store, "readwrite"), st = tx.objectStore(store); ops.forEach(([k, v]) => v === undefined ? st.delete(k) : st.put(v, k)); tx.oncomplete = () => ok(); tx.onerror = () => no(tx.error); tx.onabort = () => no(tx.error); }); },
  put(k, b) { return this.op("readwrite", s => s.put(b, k)); },
  del(k) { return this.op("readwrite", s => s.delete(k)); },
  all() { return this.op("readonly", s => s.getAllKeys()); },
  xput(k, v) { return this.op("readwrite", s => s.put(v, k), "x"); },
  xdel(k) { return this.op("readwrite", s => s.delete(k), "x"); },
  eput(k, v) { return this.op("readwrite", s => s.put(v, k), "en"); },
  edel(k) { return this.op("readwrite", s => s.delete(k), "en"); },
  eall() { return this.xall("en"); },
  rput(k, v) { return this.op("readwrite", s => s.put(v, k), "rel"); },
  rdel(k) { return this.op("readwrite", s => s.delete(k), "rel"); },
  rall() { return this.xall("rel"); },
  async xall(store = "x") { const db = await this.open(); return new Promise((ok, no) => { const tx = db.transaction(store, "readonly"), st = tx.objectStore(store), out = {}; const c = st.openCursor(); c.onsuccess = () => { const cur = c.result; if (cur) { out[cur.key] = cur.value; cur.continue(); } }; tx.oncomplete = () => ok(out); tx.onerror = () => no(tx.error); }); }
};
const URLC = {};
async function shrink(blob, max = 640) {
  let src;
  try { src = await createImageBitmap(blob); }
  catch (e) { src = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = URL.createObjectURL(blob); }); }
  const w = src.width, h = src.height, sc = Math.min(1, max / Math.max(w, h));
  const c = document.createElement("canvas"); c.width = Math.round(w * sc); c.height = Math.round(h * sc);
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0, c.width, c.height);
  return new Promise(ok => c.toBlob(b => ok(b || blob), "image/jpeg", .82));
}
async function cacheWebImg(k, url) {   // tải bản sao ảnh web để xem offline; lỗi (CORS / mạng) thì bỏ qua
  try { const ctl = new AbortController(); setTimeout(() => ctl.abort(), 8000); const r = await fetch(url, { mode: "cors", signal: ctl.signal }); if (!r.ok) return false; await IDB.put(k, await shrink(await r.blob())); delete URLC[k]; return true; } catch (e) { return false; }
}
function picTag(k, cls = "pic") { return `<img class="${cls}" data-ik="${esc(k)}" alt="">`; }
function rowPic(w) { const m = w.x; if (!m) return ""; if (m.img) return `<img class="thumb" data-ik="${esc(w.k)}" alt="" style="margin-left:auto">`; if (m.emoji) return `<span style="margin-left:auto;font-size:28px">${esc(m.emoji)}</span>`; return ""; }
async function hydrateImgs() {
  for (const im of $$("img[data-ik]:not([src])")) {
    const k = im.dataset.ik, m = ED && ED.k === k && im.closest("#ed") ? ED.img : (MINE[k] || AUTO[k] || {}).img;
    if (!m) { im.remove(); continue; }
    let src = "";
    if (m.idb) { try { if (!URLC[k]) { const b = await IDB.get(k); if (b) URLC[k] = URL.createObjectURL(b); } src = URLC[k] || ""; } catch (e) {} }
    if (!src) src = m.u || "";
    if (src) im.src = src; else im.remove();
  }
}
document.addEventListener("error", e => { const im = e.target; if (im && im.tagName === "IMG" && im.dataset && im.dataset.ik !== undefined) { const m = MINE[im.dataset.ik] || AUTO[im.dataset.ik]; if (m && m.emoji && !im.classList.contains("thumb")) im.insertAdjacentHTML("afterend", im.closest(".ph") ? `<span class="em">${esc(m.emoji)}</span>` : `<div class="emo">${esc(m.emoji)}</div>`); im.remove(); } }, true);
function credit(img) {
  if (!img || img.src === "own") return img ? `<span class="credit">Ảnh của bạn</span>` : "";
  const src = img.src === "openverse" ? "Openverse" : "Wikimedia Commons";
  return `<span class="credit">${img.by ? "Ảnh: " + esc(img.by) + " · " : ""}${img.lic ? esc(img.lic) + " · " : ""}${img.page ? `<a href="${esc(img.page)}" target="_blank" rel="noopener">${src}</a>` : src}</span>`;
}

/* ---------- thông tin bổ sung trên trang từ + thẻ ôn ---------- */
function partsHTML(parts) {
  if (!parts || !parts.length) return "";
  return `<div class="pieces">${parts.map((p, i) => { const t = String(p.part || ""); const c = /-$/.test(t) ? "p" : /^-/.test(t) ? "s" : "r"; return `<span class="pz ${c}" style="animation-delay:${i * .1}s">${esc(t)}<small>${esc(p.meaning || "")}</small></span>`; }).join("")}</div>`;
}
function wordChip(x) { const k = String(x).toLowerCase(); return KEY[k] ? `<a class="chip" href="#/w/${encodeURIComponent(k)}">${esc(x)}</a>` : `<span class="chip">${esc(x)}</span>`; }
function xInfo(w) {
  const m = w.x, links = xiLinks(w.k, m && m.lemma);
  if (!m) return `<div id="sugsec">${sugHTML(w)}</div>` + (links ? `<div class="kicker" style="margin-top:14px">Ở các khoá khác</div>${links}` : "");
  const a = m.ai || {}, d = m.dict || {}, sec = (t, h, ai) => h ? `<div class="sec" style="margin-top:12px"><h3>${t}${ai ? ` <span class="aibadge">AI</span>` : ""}</h3>${h}</div>` : "";
  const pic = m.img ? `<div class="picbox" style="margin-top:12px">${picTag(w.k)}${credit(m.img)}</div>` : m.emoji ? `<div class="emo" style="margin-top:12px">${esc(m.emoji)}</div>` : "";
  // 10/12/2026 (người dùng): bỏ các dòng cảnh báo “do AI tự bổ sung / chưa kiểm” — phần nào AI viết chỉ gắn nhãn AI ở tiêu đề mục
  return `${pic}
    <div id="sugsec">${sugHTML(w)}</div>
    ${m.ctx ? sec("📌 Gặp trong câu", `<div class="ex"><i>“${esc(m.ctx)}”</i> ${sayBtn(m.ctx)}${m.ref ? `<div class="muted" style="font-size:13px">Nguồn: ${/^https?:\/\//.test(m.ref) ? `<a href="${esc(m.ref)}" target="_blank" rel="noopener">${esc(m.ref)}</a>` : esc(m.ref)}</div>` : ""}</div>${a.context_vi ? `<div><b>Nghĩa trong câu này:</b> ${esc(a.context_vi)}</div>` : ""}`) : ""}
    ${sec("Câu ví dụ", (a.examples || []).map(e => `<div class="ex">${esc(e.en)} ${sayBtn(e.en)}<div class="vi">${esc(e.vi || "")}</div></div>`).join(""), 1)}
    ${sec("Cấu tạo từ", partsHTML(a.parts), 1)}
    ${w.preview ? relBlock(w, a) : ""}
    ${sec("Dễ nhầm với", (a.confusables || []).map(c => `<div style="margin:3px 0"><b>${esc(c.w)}</b> — ${esc(c.diff)}</div>`).join(""), 1)}
    ${sec("Lưu ý cách dùng", a.note ? esc(a.note) : "", 1)}
    <div id="memosec">${memoSec(w)}</div>
    ${d.means && d.means.length ? `<details class="sec" style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">📗 Định nghĩa tiếng Anh (Free Dictionary)${d.audio ? "" : ""}</summary>${d.means.map(x => `<div style="margin:6px 0">${posTag(x.pos)}${x.defs.map(f => `<div>• ${esc(f.d)}${f.ex ? `<div class="vi muted" style="font-size:14px">“${esc(f.ex)}”</div>` : ""}</div>`).join("")}</div>`).join("")}</details>` : ""}
    ${(m.tags || []).length ? `<div class="chips" style="margin-top:10px">${m.tags.map(t => `<a class="chip" href="#/mine" data-tag="${esc(t)}">#${esc(t)}</a>`).join("")}</div>` : ""}
    ${links ? `<div class="kicker" style="margin-top:14px">Ở các khoá khác</div>${links}` : ""}`;
}
function wordActs(w) {
  const dA = w.x && w.x.dict && w.x.dict.audio ? `<button class="btn ghost sm" data-aa="audio" data-u="${esc(w.x.dict.audio)}" data-w="${esc(w.w)}">🔈 Giọng thật</button>` : "";
  if (w.mine) return `${dA}<a class="btn ghost sm" href="#/add/${encodeURIComponent(w.k)}/edit">✏️ Sửa</a><button class="btn ghost sm" data-aa="del" data-k="${esc(w.k)}">🗑 Xoá từ</button>`;
  return `${dA}<a class="btn ghost sm" href="#/add/${encodeURIComponent(w.k)}/edit">${MINE[w.k] ? "✏️ Sửa phần bổ sung" : w.x ? "✏️ Sửa / kiểm tra phần AI" : "🤖 Bổ sung: AI, ảnh, câu gặp"}</a>${w.x ? `<button class="btn ghost sm" data-aa="del" data-k="${esc(w.k)}">🗑 Xoá phần ${MINE[w.k] ? "bổ sung" : "AI"}</button>` : ""}`;
}
// phần eJOY của từ: câu bạn gặp, ví dụ, nghĩa bạn lưu trong eJOY (nếu khác chữ với nghĩa trong sổ)
function ejInfo(w) {
  const j = w.ej; if (!j) return "";
  return `<div class="sec ejx" style="margin-top:12px"><h3>📥 Từ eJOY của bạn</h3>
    ${j.c ? `<div class="ex"><i>“${esc(j.c)}”</i> ${sayBtn(j.c)}<div class="muted" style="font-size:13px">Câu bạn gặp khi lưu từ</div></div>` : ""}
    ${j.e ? `<div class="ex">${esc(j.e)} ${sayBtn(j.e)}<div class="muted" style="font-size:13px">Câu ví dụ trong eJOY</div></div>` : ""}
    ${(j.v || []).length ? `<div style="margin-top:4px"><b>Nghĩa bạn lưu trong eJOY:</b> ${j.v.map(esc).join("; ")}</div>` : ""}</div>`;
}
function cardExtra(w) {
  const m = w.x, j = w.ej || {};
  if (!m) return j.c || j.e ? `<div class="ex" style="margin-top:6px"><i>${esc(j.c || j.e)}</i> ${sayBtn(j.c || j.e)}</div>` : "";
  const a = m.ai || {}, ex = m.ctx || j.c || (a.examples && a.examples[0] && a.examples[0].en) || "";
  return `${m.img ? `<div style="margin-top:8px">${picTag(w.k, "pic sm")}</div>` : m.emoji ? `<div class="emo" style="font-size:44px;margin-top:6px">${esc(m.emoji)}</div>` : ""}
    ${ex ? `<div class="ex" style="margin-top:6px"><i>${esc(ex)}</i> ${sayBtn(ex)}</div>` : ""}${a.mnemonic ? `<div class="muted" style="font-size:13.5px;margin-top:4px">💡 ${esc(a.mnemonic)}</div>` : ""}`;
}

/* ---------- từ điển miễn phí (dictionaryapi.dev) ---------- */
async function dictLookup(w) {
  const r = await fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(w));
  if (r.status === 404) return { none: true };
  if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json(), ph = j.flatMap(e => e.phonetics || []);
  let audio = (ph.find(p => /-us\.mp3$/.test(p.audio || "")) || ph.find(p => p.audio) || {}).audio || "";
  if (audio.startsWith("//")) audio = "https:" + audio;
  const ipa = j.map(e => e.phonetic).find(Boolean) || (ph.find(p => p.text) || {}).text || "";
  const by = {};
  j.flatMap(e => e.meanings || []).forEach(m => { const p = POSMAP[m.partOfSpeech] || ""; const b = by[p] = by[p] || { pos: p, defs: [] }; (m.definitions || []).forEach(d => { if (b.defs.length < 3) b.defs.push({ d: d.definition, ex: d.example || "" }); }); });
  return { ipa, audio, means: Object.values(by).slice(0, 4) };
}

/* ---------- Gemini ---------- */
function aiErr(e) {
  const m = String(e && e.message || e);
  if (e && e.ds) {
    if (e.name === "TypeError") return "Không gọi được DeepSeek từ trình duyệt — có thể DeepSeek chặn gọi trực tiếp từ trang web (CORS), hoặc mất mạng / phần mềm diệt virus chặn. Hãy dùng Gemini, hoặc “Chép prompt” rồi dán vào chat.deepseek.com.";
    if (e.status === 401) return "API key DeepSeek không đúng — kiểm tra lại ở ⚙️ Cài đặt AI.";
    if (e.status === 402) return "Tài khoản DeepSeek hết tiền — nạp thêm ở platform.deepseek.com (Top up).";
    if (e.status === 429) return "DeepSeek đang giới hạn tốc độ — đợi một lát rồi thử lại.";
    if (e.status >= 500) return "Máy chủ DeepSeek đang bận, thử lại sau ít phút.";
    return "DeepSeek: " + m;
  }
  if (e && e.name === "TypeError") return "Không kết nối được tới Gemini (mất mạng hoặc trình duyệt / phần mềm diệt virus chặn).";
  if (/API key|API_KEY/i.test(m)) return "API key không hợp lệ — kiểm tra lại ở ⚙️ Cài đặt AI.";
  if (e && e.status === 429) return "Tạm hết lượt dùng miễn phí (giới hạn theo phút / theo ngày). Đợi một lát rồi thử lại, hoặc dùng “Chép prompt”.";
  if (e && e.status === 403) return "Key không có quyền dùng Gemini API (" + m + ").";
  if (e && e.status >= 500) return "Máy chủ Gemini đang bận, thử lại sau ít phút.";
  return m;
}
async function gemFetch(path, opt = {}, key = lget(AIK, "")) {
  const r = await fetch(GEM + path, Object.assign({}, opt, { headers: { "x-goog-api-key": key, "Content-Type": "application/json" } }));
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((j && j.error && j.error.message) || "HTTP " + r.status); e.status = r.status; throw e; }
  return j;
}
function rankModels(names) {
  const ver = n => { const m = n.match(/gemini-(\d+(?:\.\d+)?)/); return m ? +m[1] : 0; };
  const ok = n => /^gemini-/.test(n) && /flash/.test(n) && !/(image|tts|live|audio|embed|transcribe|translate|computer|omni|robotics|exp|thinking|8b)/.test(n);
  const sc = n => (/-latest$/.test(n) ? 1000 : 0) + ver(n) * 10 - (/preview/.test(n) ? 60 : 0) - (/lite/.test(n) ? 5 : 0) - (/-\d{3}$/.test(n) ? 1 : 0);
  return names.filter(ok).sort((a, b) => sc(b) - sc(a));
}
async function gemModels(key) {
  const j = await gemFetch("models?pageSize=1000", {}, key);
  return rankModels((j.models || []).filter(m => (m.supportedGenerationMethods || []).includes("generateContent")).map(m => m.name.replace(/^models\//, "")));
}
function modelOrder() {
  let ms = []; try { ms = JSON.parse(lget(AIMS, "[]")); } catch (e) {}
  if (!ms.length) ms = DEF_MODELS.slice();
  const pick = lget(AIM, ""); if (pick) ms = [pick, ...ms.filter(x => x !== pick)];
  return ms;
}
async function gemJSON(prompt, schema, words = 1) {
  const key = lget(AIK, ""); if (!key) throw new Error("Chưa có API key");
  let ms = modelOrder();
  if (!lget(AIMS, "")) { try { const l = await gemModels(key); if (l.length) { lput(AIMS, JSON.stringify(l.slice(0, 8))); ms = modelOrder(); } } catch (e) { if (/API key|API_KEY/i.test(e.message)) throw e; } }
  let last;
  for (const m of ms.slice(0, 4)) {
    for (const useSchema of [true, false]) {
      try {
        const body = { contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: .3 } };
        if (useSchema) body.generationConfig.responseJsonSchema = schema;
        const j = await gemFetch("models/" + m + ":generateContent", { method: "POST", body: JSON.stringify(body) });
        const txt = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).filter(p => !p.thought).map(p => p.text || "").join("");
        if (!txt) { const e = new Error("AI không trả lời (có thể bị bộ lọc an toàn chặn)."); e.status = 0; throw e; }
        if (j.usageMetadata) addUsage("gemini", j.usageMetadata.promptTokenCount, j.usageMetadata.candidatesTokenCount, words);
        GEMLAST = m; return parseAIText(txt);
      } catch (e) {
        last = e;
        if (/API key|API_KEY/i.test(e.message)) throw e;
        if (e.status === 400 && useSchema && /schema|Unknown name|response_json|responseJson/i.test(e.message)) continue;   // model không nhận JSON Schema → thử lại chỉ với JSON
        break;   // 404 (model không có), 429 (hết lượt), 5xx… → sang model kế
      }
    }
  }
  throw last;
}
let GEMLAST = "";

/* ---------- DeepSeek (API kiểu OpenAI, trả phí theo token) ---------- */
const AIP = "aikey:provider", DSK = "aikey:deepseek", DSM = "aikey:dsmodel", DSMS = "aikey:dsmodels";
const DS = "https://api.deepseek.com/";
const prov = () => lget(AIP, "gemini") === "deepseek" ? "deepseek" : "gemini";
const provName = p => (p || prov()) === "deepseek" ? "DeepSeek" : "Gemini";
const aiKey = () => lget(prov() === "deepseek" ? DSK : AIK, "");
async function dsFetch(path, opt = {}, key = lget(DSK, "")) {
  let r;
  try { r = await fetch(DS + path, Object.assign({}, opt, { headers: { "Authorization": "Bearer " + key, "Content-Type": "application/json" } })); }
  catch (e) { const x = new Error("DS_NET"); x.name = "TypeError"; x.ds = 1; throw x; }
  let j = null; try { j = await r.json(); } catch (e) {}
  if (!r.ok) { const e = new Error((j && j.error && (j.error.message || j.error)) || "HTTP " + r.status); e.status = r.status; e.ds = 1; throw e; }
  return j;
}
function rankDS(ids) { const sc = n => (/flash/.test(n) ? 100 : 0) + (/chat/.test(n) ? 50 : 0) - (/vision|exp|reason/.test(n) ? 40 : 0) - (/pro/.test(n) ? 10 : 0); return ids.slice().sort((a, b) => sc(b) - sc(a)); }
// DeepSeek bỏ hai tên model deepseek-chat / deepseek-reasoner từ 24/07/2026 (gọi sẽ lỗi) → lọc khỏi danh sách đã lưu, model đã chọn và phương án dự phòng (08/12/2026)
const dsLive = ms => (ms || []).filter(x => x && !/^deepseek-(chat|reasoner)$/.test(x));
async function dsModels(key) { const j = await dsFetch("models", {}, key); return rankDS((j.data || []).map(m => m.id)); }
function addUsage(p, inT, outT, words) {
  let u = {}; try { u = JSON.parse(lget("aikey:usage", "{}")); } catch (e) {}
  const x = u[p] = u[p] || { in: 0, out: 0, calls: 0, words: 0 }; x.in += inT || 0; x.out += outT || 0; x.calls++; x.words += words || 0;
  lput("aikey:usage", JSON.stringify(u));
}
async function dsJSON(prompt, maxTok = 4000, words = 1) {
  const key = lget(DSK, ""); if (!key) throw new Error("Chưa có API key");
  let ms = []; try { ms = dsLive(JSON.parse(lget(DSMS, "[]"))); } catch (e) {}
  if (!ms.length) ms = ["deepseek-flash"];
  const pick = dsLive([lget(DSM, "")])[0]; if (pick) ms = [pick, ...ms.filter(x => x !== pick)];
  let last;
  for (const m of ms.slice(0, 2)) {
    for (const think of [false, true]) {   // tắt “suy nghĩ” cho rẻ + nhanh; model không nhận tham số thì gửi lại không có nó
      try {
        const body = { model: m, messages: [{ role: "system", content: "Bạn là từ điển Anh – Việt. Luôn trả về một đối tượng JSON hợp lệ (json), không thêm chữ nào khác." }, { role: "user", content: prompt }], response_format: { type: "json_object" }, temperature: .3, max_tokens: maxTok };
        if (!think) body.thinking = { type: "disabled" };
        const j = await dsFetch("chat/completions", { method: "POST", body: JSON.stringify(body) });
        if (j.usage) addUsage("deepseek", j.usage.prompt_tokens, j.usage.completion_tokens, words);
        const txt = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || "";
        if (!txt.trim()) { const e = new Error("DeepSeek trả về rỗng — thử lại."); e.status = 0; throw e; }
        GEMLAST = m; return parseAIText(txt);
      } catch (e) {
        last = e; if (e.status === 401 || e.status === 402 || e.name === "TypeError") throw e;
        if (e.status === 400 && !think && /thinking/i.test(e.message)) continue;
        break;
      }
    }
  }
  throw last;
}
async function aiJSON(prompt, schema, word, ctx) { return prov() === "deepseek" ? dsJSON(aiPrompt(word, ctx, true)) : gemJSON(prompt, schema); }
function parseAIText(t) {
  t = String(t).trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  try { return JSON.parse(t); } catch (e) {}
  const a = t.indexOf("{"), b = t.lastIndexOf("}");
  if (a >= 0 && b > a) return JSON.parse(t.slice(a, b + 1));
  throw new Error("Kết quả không phải JSON hợp lệ");
}
const POSC = ["n", "v", "adj", "adv", "phr", "phrv", "idiom", "prep", "conj", "pron", "det", "excl"];
// 🔤 Word form (08/12/2026): bảng dạng từ (n / p người / v / a / r trạng từ / neg phủ định), mỗi dạng có nghĩa + câu ví dụ, và biến thể ngữ pháp (inf).
// _src/ext_build.py CHÉP NGUYÊN WFI, wfNorm, wfFam sang extension/gen.js (sửa ở đây rồi dựng lại cả tu_vung). WFAM_RAW = _src/word_form/families.txt (build.py nhúng).
const WFI = {
  n: "Danh từ", p: "Danh từ chỉ người", v: "Động từ", a: "Tính từ", r: "Trạng từ", neg: "Phủ định / trái nghĩa",
  v2: "V2 · quá khứ", v3: "V3 · phân từ II", ing: "V-ing", s: "V-s / es", pl: "Số nhiều", cmp: "So sánh hơn", sup: "So sánh nhất"
};
function wfNorm(x) {   // phần word form do AI viết → {n, p, v, a, r, neg: [{w, vi, ex}], inf: [{k, f}]}; không có → null
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  const arr = y => Array.isArray(y) ? y : [], str = y => typeof y === "string" ? y.trim() : "", o = {};
  ["n", "p", "v", "a", "r", "neg"].forEach(k => { o[k] = arr(x[k]).map(y => typeof y === "string" ? { w: y.trim(), vi: "", ex: "" } : { w: str(y && y.w), vi: str(y && y.vi), ex: str(y && y.ex) }).filter(y => y.w && y.w !== "-").slice(0, 4); });
  o.inf = arr(x.inf).map(y => ({ k: str(y && y.k).toLowerCase().replace(/[^a-z0-9]/g, ""), f: str(y && y.f) })).filter(y => ["v2", "v3", "ing", "s", "pl", "cmp", "sup"].includes(y.k) && y.f && y.f !== "-").slice(0, 7);
  return o;
}
function wfFam(...ws) {   // họ từ trong khoá Word form có chứa một trong các từ → {k, vi, n, p, v, a, r, neg: [từ]}; không có → null
  if (typeof WFAM_RAW !== "string") return null;
  if (!wfFam.ix) {
    wfFam.ix = {};
    WFAM_RAW.split("\n").filter(l => l.trim() && l[0] !== "#").forEach(l => {
      const c = l.split("|"); if (c.length < 7) return;
      const f = { vi: c[6].trim() };
      ["n", "p", "v", "a", "r", "neg"].forEach((k, i) => { f[k] = c[i].trim() === "-" ? [] : c[i].split("/").map(x => x.trim()).filter(Boolean); });
      f.k = f.n[0] || f.v[0] || f.a[0];
      ["n", "p", "v", "a", "r", "neg"].forEach(k => f[k].forEach(w => { const lw = w.toLowerCase(); if (!wfFam.ix[lw]) wfFam.ix[lw] = f; }));
    });
  }
  for (const w of ws) { const f = w && wfFam.ix[String(w).toLowerCase().trim()]; if (f) return f; }
  return null;
}
const AISCHEMA = {
  type: "object",
  properties: {
    word: { type: "string" }, lemma: { type: "string" }, found: { type: "boolean" }, suggestion: { type: "string" },
    senses: { type: "array", items: { type: "object", properties: { pos: { type: "string", enum: POSC }, ipa: { type: "string" }, vi: { type: "string" }, en: { type: "string" }, cefr: { type: "string" }, ex: { type: "string" }, ex_vi: { type: "string" } }, required: ["pos", "ipa", "vi", "en", "cefr"] } },
    context_vi: { type: "string" },
    examples: { type: "array", items: { type: "object", properties: { en: { type: "string" }, vi: { type: "string" } }, required: ["en", "vi"] } },
    collocations: { type: "array", items: { type: "object", properties: { c: { type: "string" }, vi: { type: "string" }, ex: { type: "string" } }, required: ["c", "vi", "ex"] } },
    family: { type: "array", items: { type: "object", properties: { w: { type: "string" }, pos: { type: "string", enum: POSC }, vi: { type: "string" } }, required: ["w", "pos", "vi"] } },
    parts: { type: "array", items: { type: "object", properties: { part: { type: "string" }, meaning: { type: "string" } }, required: ["part", "meaning"] } },
    idioms: { type: "array", items: { type: "object", properties: { i: { type: "string" }, vi: { type: "string" }, ex: { type: "string" } }, required: ["i", "vi", "ex"] } },
    synonyms: { type: "array", items: { type: "object", properties: { w: { type: "string" }, vi: { type: "string" }, note: { type: "string" } }, required: ["w", "vi", "note"] } }, antonyms: { type: "array", items: { type: "object", properties: { w: { type: "string" }, vi: { type: "string" }, note: { type: "string" } }, required: ["w", "vi", "note"] } },
    confusables: { type: "array", items: { type: "object", properties: { w: { type: "string" }, diff: { type: "string" } }, required: ["w", "diff"] } },
    note: { type: "string" }, mnemonic: { type: "string" }, emoji: { type: "string" }, image_query: { type: "string" },
    forms: (() => {   // 🔤 word form
      const L = { type: "array", items: { type: "object", properties: { w: { type: "string" }, vi: { type: "string" }, ex: { type: "string" } }, required: ["w", "vi", "ex"] } };
      return { type: "object", properties: { n: L, p: L, v: L, a: L, r: L, neg: L,
        inf: { type: "array", items: { type: "object", properties: { k: { type: "string", enum: ["v2", "v3", "ing", "s", "pl", "cmp", "sup"] }, f: { type: "string" } }, required: ["k", "f"] } } },
        required: ["n", "p", "v", "a", "r", "neg", "inf"] };
    })()
  },
  required: ["word", "lemma", "found", "senses", "examples", "collocations", "family", "parts", "synonyms", "antonyms", "idioms", "confusables", "note", "mnemonic", "emoji", "image_query", "forms"]
};
function aiPrompt(word, ctx, manual) {
  return `Bạn là từ điển Anh – Việt cho người Việt đang học tiếng Anh (khoảng B1–B2). Phân tích từ / cụm từ tiếng Anh: "${word}".
${ctx ? `Người học gặp nó trong câu: "${ctx}". Ghi nghĩa của từ TRONG CÂU NÀY vào context_vi.\n` : ""}Yêu cầu:
- senses: tối đa 4 nghĩa phổ biến nhất, sắp theo độ phổ biến. pos dùng mã: n, v, adj, adv, phr (cụm từ), phrv (cụm động từ), idiom, prep, conj, pron, det, excl. ipa theo giọng Mỹ, đặt trong /…/. vi = nghĩa tiếng Việt ngắn gọn (tối đa 12 chữ). en = định nghĩa tiếng Anh đơn giản. cefr = A1…C2, để "" nếu không chắc. ex = một câu ví dụ ngắn (≤ 14 từ) dùng ĐÚNG nghĩa đó, ex_vi = dịch câu đó.
- examples: 3 câu ví dụ tự nhiên, ngắn (tối đa 15 từ), mỗi câu kèm bản dịch tiếng Việt.
- collocations: 3–6 collocation hay dùng nhất có chứa từ này, mỗi cụm {"c": cụm, "vi": nghĩa tiếng Việt ngắn, "ex": một câu ví dụ ngắn (≤ 14 từ)}.
- family: các dạng khác cùng họ từ (không lặp lại chính từ này), kèm mã loại từ và nghĩa ngắn.
- parts: tách tiền tố / gốc / hậu tố (ví dụ "re-", "spect", "-able") kèm nghĩa tiếng Việt, CHỈ khi cấu tạo rõ ràng và đúng từ nguyên; không chắc thì để mảng rỗng. Không bịa từ nguyên.
- synonyms: tối đa 5, antonyms: tối đa 4 từ / cụm thông dụng, ĐÚNG với nghĩa chính; mỗi mục {"w", "vi": nghĩa tiếng Việt ngắn, "note": sắc thái / cách dùng khác từ gốc thế nào (≤ 10 chữ, "" nếu như nhau)}; không có thì [].
- idioms: tối đa 3 thành ngữ / cách nói cố định thông dụng CÓ CHỨA từ này hoặc gắn với nghĩa chính, mỗi mục {"i": thành ngữ, "vi": nghĩa tiếng Việt, "ex": câu ví dụ ≤ 14 từ}; chỉ đưa thành ngữ có thật; không có thì [].
- forms (word form — để người học luyện dạng từ): n (danh từ chỉ vật / khái niệm), p (danh từ chỉ người), v (động từ), a (tính từ), r (trạng từ), neg (dạng phủ định / trái nghĩa có tiền tố như un-, in-, im-, dis-, ir-…) — mỗi ô là mảng {"w", "vi": nghĩa ngắn, "ex": một câu ví dụ tự nhiên, ngắn (≤ 12 từ) dùng ĐÚNG dạng này}, GỒM CẢ chính từ này ở đúng ô, chỉ ghi dạng có thật, thông dụng; ô không có thì []. inf = biến thể ngữ pháp của CHÍNH từ này, mỗi mục {"k", "f"} với k: v2, v3, ing, s (động từ), pl (danh từ đếm được), cmp, sup (tính từ / trạng từ so sánh được); không áp dụng thì bỏ mục đó. Cụm từ / thành ngữ: các mảng để [].
- confusables: tối đa 2 từ dễ nhầm, diff = cách phân biệt bằng tiếng Việt.
- note: lưu ý cách dùng (trang trọng / thân mật, đếm được hay không, giới từ đi kèm…), tiếng Việt, tối đa 2 câu.
- mnemonic: một mẹo nhớ ngắn bằng tiếng Việt, dễ hình dung.
- emoji: đúng 1 emoji gần nghĩa chính nhất.
- image_query: 1–3 từ tiếng Anh mô tả một hình ảnh cụ thể minh hoạ nghĩa chính (dùng để tìm ảnh trên Wikimedia Commons).
- lemma: mục từ trong từ điển: chỉ đưa về dạng gốc khi đây đơn thuần là dạng chia của CÙNG một từ, cùng nghĩa ("running" → "run", "studies" → "study"); nếu là một từ riêng có nghĩa riêng thì giữ nguyên (goods = hàng hoá ≠ good, glasses = kính mắt, savings = tiền tiết kiệm, building = toà nhà). found = false nếu đây không phải từ tiếng Anh có thật hoặc bị viết sai; khi đó điền suggestion là từ đúng gần nhất.
${manual ? `Chỉ trả về đúng một khối JSON (không giải thích thêm) theo mẫu:
{"word":"","lemma":"","found":true,"suggestion":"","senses":[{"pos":"n","ipa":"/…/","vi":"","en":"","cefr":"","ex":"","ex_vi":""}],"context_vi":"","examples":[{"en":"","vi":""}],"collocations":[{"c":"","vi":"","ex":""}],"family":[{"w":"","pos":"adj","vi":""}],"parts":[{"part":"","meaning":""}],"synonyms":[{"w":"","vi":"","note":""}],"antonyms":[{"w":"","vi":"","note":""}],"idioms":[{"i":"","vi":"","ex":""}],"confusables":[{"w":"","diff":""}],"note":"","mnemonic":"","emoji":"","image_query":"","forms":{"n":[{"w":"","vi":"","ex":""}],"p":[],"v":[],"a":[],"r":[],"neg":[],"inf":[{"k":"v2","f":""}]}}` : "Chỉ trả về JSON."}`;
}
function normAI(j) {
  const arr = x => Array.isArray(x) ? x : [], str = x => typeof x === "string" ? x.trim() : "";
  const pos = p => { p = str(p).toLowerCase(); return POSC.includes(p) ? p : POSMAP[p] || ""; };
  return {
    word: str(j.word), lemma: str(j.lemma), found: j.found !== false, suggestion: str(j.suggestion),
    senses: arr(j.senses).slice(0, 4).map(s => ({ pos: pos(s.pos), ipa: str(s.ipa), vi: str(s.vi), en: str(s.en), cefr: str(s.cefr).toUpperCase().slice(0, 2), ex: str(s.ex), exvi: str(s.ex_vi || s.exvi) })).filter(s => s.vi),   // 12/12/2026: tối đa 4 nghĩa, mỗi nghĩa có câu ví dụ
    context_vi: str(j.context_vi),
    examples: arr(j.examples).slice(0, 4).map(e => ({ en: str(e.en), vi: str(e.vi) })).filter(e => e.en),
    collocations: arr(j.collocations).map(c => typeof c === "string" ? { c: c.trim(), vi: "", ex: "" } : { c: str(c && (c.c || c.w)), vi: str(c && c.vi), ex: str(c && c.ex) }).filter(c => c.c).slice(0, 8),   // 07/12/2026: cụm + nghĩa + ví dụ (bản cũ chỉ là chuỗi)
    family: arr(j.family).slice(0, 8).map(f => ({ w: str(f.w), pos: pos(f.pos), vi: str(f.vi) })).filter(f => f.w),
    parts: arr(j.parts).slice(0, 5).map(p => ({ part: str(p.part), meaning: str(p.meaning) })).filter(p => p.part),
    synonyms: arr(j.synonyms).map(x => typeof x === "string" ? { w: x.trim(), vi: "", note: "" } : { w: str(x && x.w), vi: str(x && x.vi), note: str(x && x.note) }).filter(x => x.w).slice(0, 6),
    antonyms: arr(j.antonyms).map(x => typeof x === "string" ? { w: x.trim(), vi: "", note: "" } : { w: str(x && x.w), vi: str(x && x.vi), note: str(x && x.note) }).filter(x => x.w).slice(0, 5),
    idioms: arr(j.idioms).map(x => typeof x === "string" ? { i: x.trim(), vi: "", ex: "" } : { i: str(x && (x.i || x.w)), vi: str(x && x.vi), ex: str(x && x.ex) }).filter(x => x.i).slice(0, 4),
    confusables: arr(j.confusables).slice(0, 3).map(c => ({ w: str(c.w), diff: str(c.diff) })).filter(c => c.w),
    note: str(j.note), mnemonic: str(j.mnemonic), emoji: str(j.emoji).slice(0, 8), image_query: str(j.image_query),
    forms: wfNorm(j.forms)   // 08/12/2026: bảng dạng từ (kèm câu ví dụ) + biến thể (null nếu AI không trả)
  };
}

/* ---------- tìm ảnh: Wikimedia Commons / Openverse (không cần key) ---------- */
const stripHTML = h => { try { return (new DOMParser().parseFromString(String(h || ""), "text/html").body.textContent || "").trim().replace(/\s+/g, " ").slice(0, 80); } catch (e) { return ""; } };
async function imgCommons(q) {
  const u = "https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=16&gsrsearch=" + encodeURIComponent(q + " filetype:bitmap") + "&prop=imageinfo&iiprop=url|extmetadata|mime&iiurlwidth=400";
  const r = await fetch(u); if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json(), ps = Object.values((j.query && j.query.pages) || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
  return ps.map(p => { const ii = (p.imageinfo || [])[0] || {}, md = ii.extmetadata || {}; return { src: "commons", u: ii.thumburl || ii.url, page: ii.descriptionurl, by: stripHTML(md.Artist && md.Artist.value), lic: stripHTML(md.LicenseShortName && md.LicenseShortName.value), title: (p.title || "").replace(/^File:/, "") }; })
    .filter(x => x.u && /\.(jpe?g|png|webp|gif)$/i.test(x.u.split("?")[0]));
}
async function imgOpenverse(q) {
  const r = await fetch("https://api.openverse.org/v1/images/?page_size=16&mature=false&q=" + encodeURIComponent(q)); if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json(), L = l => l === "cc0" ? "CC0" : l === "pdm" ? "Public domain" : "CC " + String(l).toUpperCase();
  return (j.results || []).map(x => ({ src: "openverse", u: x.thumbnail || x.url, page: x.foreign_landing_url || "", by: String(x.creator || "").slice(0, 80), lic: x.license ? L(x.license) + (x.license_version && !/cc0|pdm/.test(x.license) ? " " + x.license_version : "") : "", title: x.title || "" })).filter(x => x.u);
}

/* ================= TRANG THÊM TỪ ================= */
let ED = null, PASTE = "", PNOTE = false;
// 10/12/2026 (người dùng dán cả đoạn văn vào ô “Một từ” → trang tra cả đoạn như một từ, chữ khổng lồ): đoạn dài / có nhiều câu → chuyển sang tab “Dán đoạn văn” để chọn từ
const isPassage = t => { t = String(t || "").trim(); return t.split(/\s+/).length > 8 || t.length > 80 || /[.!?;:]["'”’)]?\s+\S/.test(t); };
function toPara(t) { PASTE = String(t).trim(); PSEL = new Set(); PNOTE = true; sessionStorage.setItem("stvAddTab", "para"); if (location.hash === "#/add") route(); else location.hash = "#/add"; }
const getQ = () => { try { return JSON.parse(sessionStorage.getItem("stvQueue") || "[]"); } catch (e) { return []; } };
const setQ = q => { try { sessionStorage.setItem("stvQueue", JSON.stringify(q)); } catch (e) {} };
const STOP = new Set("the and for are but not you all any can her was one our out his has had have him how its may new now old see two way who did get got let put say she too use with that this from they will would there their what about which when your been were more some them than then into only also just like over such very much most even back after where these those while being does here each other could should might must shall upon".split(" "));
function aiStatus() {
  const k = aiKey(), m = lget(prov() === "deepseek" ? DSM : AIM, "");
  return k ? `<span class="muted" style="font-size:13.5px">🤖 ${provName()} đã kết nối${m ? " · " + esc(m) : ""} · <a href="#/ai">⚙️ Cài đặt AI</a></span>`
    : `<span class="muted" style="font-size:13.5px">🤖 Chưa có API key Gemini — <a href="#/ai">tạo key miễn phí (2 phút)</a>, hoặc dùng nút “Chép prompt” sau khi tra.</span>`;
}
function viewAdd(word, mode) {
  const q = getQ(), qi = q.findIndex(x => x.w.toLowerCase() === (word || "").toLowerCase());
  const tab = word ? "one" : (sessionStorage.getItem("stvAddTab") || "one");
  return `<div class="view"><div class="kicker">➕ Thêm từ vào sổ</div><h1 style="font-size:34px">Thêm từ mới</h1>
  ${q.length && qi >= 0 ? `<div class="note" style="margin-bottom:12px">📋 Đang thêm theo danh sách: từ ${qi + 1}/${q.length} · <a href="#" data-aa="qclear">huỷ danh sách</a></div>` : ""}
  ${word ? "" : `<div class="tabs" style="margin-bottom:12px"><button class="${tab === "one" ? "on" : ""}" data-aa="tab" data-v="one">Một từ</button><button class="${tab === "para" ? "on" : ""}" data-aa="tab" data-v="para">Dán đoạn văn</button></div>`}
  ${tab === "para" && !word ? `<div class="card addbox"><label style="font-weight:700">Dán đoạn văn bạn đang đọc, rồi bấm chọn những từ muốn học
      <textarea id="ptext" rows="6" placeholder="Paste an English paragraph here…">${esc(PASTE)}</textarea></label>
      <div class="row"><button class="btn ghost" data-aa="ptr" id="ptrb">🌐 Dịch đoạn</button><span class="muted" id="ptrs" style="font-size:13px">${aiKey() ? "AI dịch cả đoạn + gợi ý từ đáng học (" + provName() + ")" : `Cần <a href="#/ai">API key AI</a> để dịch`}</span></div>
      <div id="ptrbox"></div>
      <div class="muted" style="font-size:13px">Từ viền nét đứt là từ đã có trong sổ (vẫn chọn được để bổ sung). Câu chứa từ sẽ được lưu làm “câu gặp”.</div>
      <div class="tok" id="ptok"></div>
      <div class="row"><button class="btn acc" data-aa="pgo" disabled>Tra các từ đã chọn →</button><span class="muted" id="pcount" style="font-size:14px"></span></div></div>`
    : `<div class="card addbox">
      <div class="row"><input type="text" class="big" id="aw" placeholder="Gõ từ hoặc cụm từ tiếng Anh…" value="${esc(word)}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn acc" data-aa="look">🔎 Tra</button></div>
      ${word ? "" : `<label style="font-weight:700;font-size:14px">Câu bạn gặp từ này <span class="muted" style="font-weight:500">(không bắt buộc — AI sẽ giải nghĩa đúng ngữ cảnh)</span>
        <textarea id="actx" rows="2" placeholder="Ví dụ: The new policy had a profound impact on rural schools."></textarea></label>`}
      ${aiStatus()}</div>`}
  <div id="ed"></div></div>`;
}
function bindAdd() {
  const [, , b, c] = (location.hash || "").split("/"), word = b ? decodeURIComponent(b) : "", mode = c;
  const aw = $("#aw");
  if (aw) { aw.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); goLook(); } }; if (!word) aw.focus(); }
  const pt = $("#ptext"); if (pt) { pt.oninput = () => { PASTE = pt.value; drawTok(); }; drawTok(); }
  if (word) { if (mode === "edit") openEdit(word.toLowerCase()); else if (isPassage(word)) { toPara(word); return; } else startLookup(word); }
  if (pt && PNOTE) { PNOTE = false; const n = document.createElement("div"); n.className = "note"; n.style.marginBottom = "10px"; n.textContent = "📋 Bạn vừa dán một đoạn văn — bấm chọn những từ muốn học bên dưới, câu chứa từ sẽ được lưu làm “câu gặp”."; pt.closest(".addbox").before(n); }
}
function goLook() { const w = ($("#aw").value || "").trim().replace(/\s+/g, " "); if (!w) return; if (isPassage(w)) return toPara(w); const ctx = ($("#actx") || $("#ectx") || {}).value || ""; NEXTCTX = ctx; const h = "#/add/" + encodeURIComponent(w); if (location.hash === h) startLookup(w); else location.hash = h; }
let NEXTCTX = "", PSEL = new Set();
function sentences(t) { return (String(t).match(/[^.!?\n]+[.!?]*/g) || []).map(s => s.trim()).filter(Boolean); }
function drawTok() {
  const box = $("#ptok"); if (!box) return;
  const toks = [...new Set((PASTE.match(/[A-Za-z]+(?:['’-][A-Za-z]+)*/g) || []).map(x => x.toLowerCase().replace(/’/g, "'")))].filter(x => x.length >= 3 && !STOP.has(x));
  PSEL = new Set([...PSEL].filter(x => toks.includes(x) || (PTR && PTR.text === PASTE.trim() && PTR.words.some(y => y.k === x))));
  drawPtr();
  box.innerHTML = toks.map(t => `<button class="${KEY[t] ? "have" : ""} ${PSEL.has(t) ? "sel" : ""}" data-aa="ptok" data-t="${esc(t)}" title="${KEY[t] ? "Đã có trong sổ: " + esc(KEY[t].s.map(s => s[2]).join("; ")) : "Chưa có trong sổ"}">${esc(t)}</button>`).join("") || `<span class="muted">Dán đoạn văn tiếng Anh vào ô trên.</span>`;
  $("#pcount").textContent = PSEL.size ? PSEL.size + " từ đã chọn" : "";
  const g = $("[data-aa=pgo]"); if (g) g.disabled = !PSEL.size;
}
/* 🌐 Dịch đoạn (10/12/2026): AI dịch cả đoạn đã dán + gợi ý ≤ 6 mục đáng học (ưu tiên thành ngữ / cụm động từ / collocation), tự chọn sẵn các mục đó.
   Câu lệnh giống extension (trPrompt trong extension/lib.js). PTR = {text, vi, words: [{w, k, pos, vi}]} — chỉ trong bộ nhớ trang. */
let PTR = null, PTR_BUSY = false;
const PTRSCH = { type: "object", properties: { vi: { type: "string" }, words: { type: "array", items: { type: "object", properties: { w: { type: "string" }, pos: { type: "string" }, vi: { type: "string" } }, required: ["w", "vi"] } } }, required: ["vi", "words"] };
function parPrompt(t) {
  return `Dịch đoạn tiếng Anh sau sang tiếng Việt tự nhiên, đúng nghĩa trong ngữ cảnh (người đọc là sinh viên Việt Nam, trình độ khoảng B1–B2):
"""${t}"""
Trả về MỘT đối tượng JSON: {"vi": "bản dịch", "words": [{"w": "", "pos": "", "vi": ""}]}
- words: tối đa 6 mục đáng học trong đoạn, ƯU TIÊN thành ngữ (idiom), cụm động từ (phrasal verb) và cụm từ cố định / collocation có trong đoạn, sau đó mới tới từ đơn B1 trở lên (bỏ từ quá dễ).
- w ở dạng gốc như trong từ điển (thành ngữ / cụm động từ viết đủ cả cụm, động từ ở nguyên mẫu); pos dùng mã n, v, adj, adv, phr (cụm từ), phrv (cụm động từ), idiom (thành ngữ), prep, conj; vi = nghĩa trong đoạn này, ngắn gọn.`;
}
async function parTranslate() {
  const t = PASTE.trim(); if (!t || PTR_BUSY) return;
  if (!aiKey()) { toast("Chưa có API key AI — vào ⚙️ Cài đặt AI"); location.hash = "#/ai"; return; }
  PTR_BUSY = true; drawPtr();
  try {
    const j = await aiJSONs(parPrompt(t.slice(0, 4000)), PTRSCH, 2500), str = x => typeof x === "string" ? x.trim() : "";
    const words = (Array.isArray(j.words) ? j.words : []).map(x => ({ w: str(x && x.w), pos: str(x && x.pos), vi: str(x && x.vi) })).filter(x => x.w).slice(0, 6).map(x => Object.assign(x, { k: x.w.toLowerCase() }));
    if (!str(j.vi)) throw new Error("AI không trả bản dịch");
    PTR = { text: t, vi: str(j.vi), words, err: "" };
    words.forEach(x => PSEL.add(x.k));   // chọn sẵn các mục AI gợi ý
  } catch (e) { PTR = { text: t, vi: "", words: [], err: aiErr(e) }; }
  PTR_BUSY = false; drawTok();
}
function drawPtr() {
  const box = $("#ptrbox"), b = $("#ptrb"); if (!box) return;
  if (b) { b.disabled = PTR_BUSY || !PASTE.trim(); b.innerHTML = PTR_BUSY ? `<span class="spin"></span> Đang dịch…` : PTR && PTR.text === PASTE.trim() && PTR.vi ? "🌐 Dịch lại" : "🌐 Dịch đoạn"; }
  if (!PTR || PTR_BUSY) { box.innerHTML = ""; return; }
  if (PTR.err) { box.innerHTML = `<div class="note warn" style="margin-top:10px">⚠️ ${esc(PTR.err)}</div>`; return; }
  const stale = PTR.text !== PASTE.trim();
  box.innerHTML = `<div class="ptr${stale ? " stale" : ""}"><div class="ptl">Bản dịch · VI${stale ? ` <span>· đoạn văn đã đổi, bấm Dịch lại</span>` : ""}</div><div class="ptv">${esc(PTR.vi)}</div>
    ${PTR.words.length ? `<div class="ptl" style="margin-top:12px">Đáng học trong đoạn <span>· bấm để chọn / bỏ chọn</span></div><div class="ptw">${PTR.words.map(x => `<button class="${PSEL.has(x.k) ? "sel" : ""}${KEY[x.k] ? " have" : ""}" data-aa="ptok" data-t="${esc(x.k)}" title="${KEY[x.k] ? "Đã có trong sổ" : "Chưa có trong sổ"}"><b>${esc(x.w)}</b>${x.pos ? posTag(x.pos) : ""}<small>${esc(x.vi)}</small></button>`).join("")}</div>` : ""}</div>`;
}
function newED(w) {
  const k = w.toLowerCase();
  return { w, k, base: !!(KEY[k] && !KEY[k].mine), ctx: "", ref: "", tags: [], s: [], ai: null, dict: null, img: null, emoji: "", ok: false, lemma: "",
    st: { dict: "", ai: "" }, err: { dict: "", ai: "" }, pics: null, picSrc: "commons", picQ: "", picBusy: false, blob: null, manual: false, at: 0 };
}
function fromMine(k) {
  const m = MINE[k] || AUTO[k], e = newED(m.w || (KEY[k] && KEY[k].w) || k);
  Object.assign(e, { ctx: m.ctx || "", ref: m.ref || "", tags: m.tags || [], s: (m.s || []).map(x => x.slice(0, 3)), ai: m.ai || null, dict: m.dict || null, img: m.img || null, emoji: m.emoji || "", ok: !!m.ok, lemma: m.lemma || "", at: m.at || 0 });
  return e;
}
function openEdit(k) {
  if (MINE[k] || AUTO[k]) ED = fromMine(k);
  else if (KEY[k]) ED = newED(KEY[k].w);
  else { startLookup(k); return; }
  ED.editing = true; drawEd();
  if (!ED.dict) runDict(ED);
}
async function startLookup(word) {
  const k = word.toLowerCase();
  if (MINE[k]) { ED = fromMine(k); ED.editing = true; toast("Từ này bạn đã thêm — mở để sửa"); drawEd(); return; }
  ED = newED(KEY[k] ? KEY[k].w : word);
  const q = getQ(), qi = q.find(x => x.w.toLowerCase() === k);
  ED.ctx = NEXTCTX || (qi && qi.ctx) || ""; NEXTCTX = "";
  drawEd();
  const me = ED;
  me.st.dict = "load";
  runDict(me);
  if (aiKey()) runAI(me); else { me.st.ai = "nokey"; drawEd(); }
}
function runDict(me) {
  me.st.dict = "load";
  dictLookup(me.w).then(d => { me.dict = d.none ? null : d; me.st.dict = d.none ? "none" : "ok"; }).catch(e => { me.st.dict = "err"; me.err.dict = e.message; }).finally(() => { if (ED === me) { readForm(); drawEd(); } });
}
async function runAI(e) {
  e.st.ai = "load"; e.err.ai = ""; ED === e && drawEd();
  if (ED === e) readForm();
  try { const r = normAI(await aiJSON(aiPrompt(e.w, e.ctx), AISCHEMA, e.w, e.ctx)); if (ED === e) readForm(); applyAI(e, r); e.st.ai = "ok"; }
  catch (x) { if (ED === e) readForm(); e.st.ai = "err"; e.err.ai = aiErr(x); }
  ED === e && drawEd(true);
}
function applyAI(e, a) {
  if (!(e.ctx || "").trim()) a.context_vi = "";   // không có câu gặp thì bỏ “nghĩa trong câu” (AI hay tự điền ghi chú chung vào đây)
  e.ai = a; e.ok = false;
  if (a.lemma) e.lemma = a.lemma;
  if (!e.emoji && a.emoji) e.emoji = a.emoji;
  if (!e.base && a.senses.length && (!e.s.length || e.s.every(s => !s[2]))) e.s = a.senses.map(s => [s.pos, s.ipa || (e.dict && e.dict.ipa) || "", s.vi]);
  e.picQ = a.image_query || e.picQ;
  if (!e.img && !e.pics && e.picQ) searchPics(e);
}
async function searchPics(e, srcName) {
  e.picBusy = true; if (srcName) e.picSrc = srcName; ED === e && drawEd(true);   // trạng thái đã mới hơn DOM (gọi sau readForm / applyAI)
  const q = (e.picQ || e.lemma || e.w).trim();
  try { e.pics = (e.picSrc === "openverse" ? await imgOpenverse(q) : await imgCommons(q)).slice(0, 12); e.picErr = ""; }
  catch (x) { e.pics = []; e.picErr = "Không tải được ảnh (" + x.message + ")"; }
  e.picBusy = false; ED === e && drawEd();
}
function senseRows(e) {
  return e.s.map((s, i) => `<div class="srow" data-i="${i}"><select data-f="0"><option value="">loại từ…</option>${POSC.map(p => `<option value="${p}" ${s[0] === p ? "selected" : ""}>${p} · ${POSN[p]}</option>`).join("")}</select>
    <input type="text" data-f="1" placeholder="/IPA/" value="${esc(s[1] || "")}"><input type="text" class="vi" data-f="2" placeholder="Nghĩa tiếng Việt" value="${esc(s[2] || "")}"><button class="x" data-aa="sdel" data-i="${i}" title="Xoá nghĩa này">✕</button></div>`).join("");
}
function drawEd(noRead) {
  const box = $("#ed"); if (!box || !ED) return;
  if (!noRead) readForm();   // giữ lại những gì người dùng đang gõ trước khi vẽ lại
  const e = ED, a = e.ai, base = e.base ? KEY[e.k] : null, q = getQ(), qi = q.findIndex(x => x.w.toLowerCase() === e.k), hasNext = qi >= 0 && qi < q.length - 1;
  const spin = t => `<span class="spin"></span> <span class="muted">${t}</span>`;
  const aiBlock = e.st.ai === "load" ? `<div>${spin(provName() + " đang phân tích từ…")}</div>`
    : e.st.ai === "err" ? `<div class="note bad">⚠️ ${esc(e.err.ai)}</div><div class="row" style="margin-top:8px"><button class="btn sm ghost" data-aa="airetry">↻ Thử lại</button><button class="btn sm ghost" data-aa="manual">📋 Chép prompt</button></div>`
    : e.st.ai === "nokey" && !a ? `<div class="note">Chưa có API key nên AI không tự chạy. <a href="#/ai">Cài key Gemini (miễn phí) hoặc DeepSeek</a>, hoặc <a href="#" data-aa="manual">chép prompt</a> dán vào Claude / ChatGPT / Gemini rồi dán kết quả lại đây.</div>`
    : a ? `<div class="row" style="justify-content:space-between"><span class="muted" style="font-size:13px">Kết quả AI${GEMLAST && e.st.ai === "ok" ? " · " + esc(GEMLAST) : ""} — kiểm tra lại trước khi lưu.</span><span class="row">${aiKey() ? `<button class="btn sm ghost" data-aa="airetry">↻ Tra lại</button>` : ""}<button class="btn sm ghost" data-aa="manual">📋 Chép prompt</button></span></div>`
    : `<div class="row">${aiKey() ? `<button class="btn sm acc" data-aa="airetry">🤖 Tra bằng AI</button>` : `<a class="btn sm ghost" href="#/ai">⚙️ Cài key AI</a>`}<button class="btn sm ghost" data-aa="manual">📋 Chép prompt</button></div>`;
  const manual = e.manual ? `<div class="note" style="display:grid;gap:8px"><b>Cách dùng không cần key</b><div style="font-size:14px">1) Chép prompt → 2) dán vào Claude / ChatGPT / Gemini → 3) chép toàn bộ câu trả lời (khối JSON) → 4) dán vào ô dưới, bấm “Dùng kết quả”.</div>
      <textarea readonly rows="4" id="mprompt">${esc(aiPrompt(e.w, e.ctx, true))}</textarea><div class="row"><button class="btn sm" data-aa="mcopy">📋 Chép prompt</button></div>
      <textarea rows="4" id="mpaste" placeholder='Dán kết quả JSON vào đây: {"word": …}'></textarea><div class="row"><button class="btn sm acc" data-aa="muse">Dùng kết quả</button><button class="btn sm ghost" data-aa="mclose">Đóng</button></div></div>` : "";
  const d = e.dict;
  const dictLine = e.st.dict === "load" ? spin("Đang tra từ điển…") : e.st.dict === "none" ? `<span class="muted" style="font-size:13.5px">📗 Free Dictionary không có mục này (cụm từ / từ hiếm thường không có).</span>` : e.st.dict === "err" ? `<span class="muted" style="font-size:13.5px">📗 Không tra được từ điển (${esc(e.err.dict)}).</span>`
    : d ? `<span class="row" style="gap:8px">${d.ipa ? `<span class="ipa" style="font-size:16px">${esc(d.ipa)}</span>` : ""}${d.audio ? `<button class="btn sm ghost" data-aa="audio" data-u="${esc(d.audio)}" data-w="${esc(e.w)}">🔈 Giọng thật</button>` : ""}<span class="muted" style="font-size:13px">📗 Free Dictionary</span></span>` : "";
  const pics = e.picBusy ? spin("Đang tìm ảnh…") : e.pics ? (e.pics.length ? `<div class="igrid">${e.pics.map((p, i) => `<button data-aa="pick" data-i="${i}" class="${e.img && e.img.u === p.u ? "on" : ""}" title="${esc(p.title)}${p.by ? " · " + esc(p.by) : ""}"><img src="${esc(p.u)}" alt="${esc(p.title)}" loading="lazy" referrerpolicy="no-referrer"></button>`).join("")}</div>` : `<div class="muted" style="font-size:14px">${esc(e.picErr || "Không tìm thấy ảnh — thử từ khoá khác (tiếng Anh, cụ thể) hoặc nguồn khác.")}</div>`) : "";
  const exists = base ? `<div class="note ok">✅ <b>${esc(base.w)}</b> đã có trong sổ (${base.days.length ? "ghi ngày " + base.days.map(dayLabel).join(", ") : "tự thêm"}): ${base.s.map(s => `${posTag(s[0])}${esc(s[2])}`).join(" · ")}<div style="font-size:13.5px;margin-top:4px">Phần bạn thêm (câu gặp, AI, ảnh) sẽ được gắn vào thẻ cũ — tiến độ ôn giữ nguyên.</div></div>` : "";
  box.innerHTML = `<div class="card edit" style="margin-top:16px" data-k="${esc(e.k)}">
    <div class="row" style="justify-content:space-between"><div class="row"><span class="w" style="font-size:clamp(30px,5vw,44px);font-weight:800;letter-spacing:-.03em">${esc(e.w)}</span>${sayBtn(e.w)}${e.emoji ? `<span style="font-size:30px">${esc(e.emoji)}</span>` : ""}</div>${dictLine}</div>
    ${xiLinks(e.k, e.lemma)}
    ${exists}
    ${a && !a.found ? `<div class="note warn">🤔 AI cho rằng “${esc(e.w)}” không phải từ tiếng Anh chuẩn hoặc viết sai.${a.suggestion ? ` Có phải ý bạn là <a href="#/add/${encodeURIComponent(a.suggestion)}"><b>${esc(a.suggestion)}</b></a>?` : ""}</div>` : ""}
    ${e.base ? "" : `<div><div class="kicker" style="margin-bottom:6px">Nghĩa sẽ lưu vào thẻ ôn</div><div style="display:grid;gap:8px" id="srows">${senseRows(e) || `<div class="muted" style="font-size:14px">${e.st.ai === "load" ? "Đợi AI gợi ý nghĩa, hoặc tự gõ." : "Chưa có nghĩa — bấm “+ Thêm nghĩa” để tự gõ."}</div>`}</div><button class="btn sm ghost" style="margin-top:8px" data-aa="sadd">+ Thêm nghĩa</button></div>`}
    <div class="sec"><h3>🤖 AI phân tích</h3>${aiBlock}${manual}</div>
    ${a ? `<div>${xInfoPreview(e)}</div>` : ""}
    <div class="sec"><h3>🖼 Hình minh hoạ</h3>
      ${e.img ? `<div class="picbox">${picTag(e.k)}${credit(e.img)}<button class="btn sm ghost" data-aa="unpick">Bỏ ảnh</button></div>` : e.emoji ? `<div class="muted" style="font-size:14px">Chưa chọn ảnh — thẻ sẽ hiện emoji ${esc(e.emoji)}. Với từ trừu tượng, emoji hoặc câu ví dụ thường dễ nhớ hơn ảnh.</div>` : ""}
      <div class="row" style="margin:8px 0"><input type="text" id="picq" placeholder="Từ khoá tìm ảnh (tiếng Anh)" value="${esc(e.picQ || e.lemma || e.w)}" style="flex:1;min-width:160px"><select id="picsrc"><option value="commons" ${e.picSrc === "commons" ? "selected" : ""}>Wikimedia Commons</option><option value="openverse" ${e.picSrc === "openverse" ? "selected" : ""}>Openverse</option></select><button class="btn sm" data-aa="psearch">Tìm ảnh</button></div>
      ${pics}
      <div class="row" style="margin-top:8px"><label class="btn sm ghost" style="cursor:pointer">📁 Chọn / chụp ảnh của bạn<input type="file" id="pfile" accept="image/*" hidden></label><span class="muted" style="font-size:13px">hoặc dán ảnh (Ctrl + V) khi đang ở trang này</span></div>
      <div class="muted" style="font-size:12.5px;margin-top:6px">Ảnh từ Commons / Openverse có giấy phép mở; trang lưu tên tác giả + giấy phép và cố lưu một bản thu nhỏ để xem offline.</div></div>
    <div class="sec"><h3>📌 Câu gặp & ghi chú</h3>
      <div style="display:grid;gap:8px"><textarea id="ectx" rows="2" placeholder="Câu bạn gặp từ này (không bắt buộc) — AI dựa vào câu này để giải nghĩa đúng ngữ cảnh">${esc(e.ctx)}</textarea>
      <input type="text" id="eref" placeholder="Nguồn: tên bài, sách hoặc link (không bắt buộc)" value="${esc(e.ref)}">
      <input type="text" id="etag" placeholder="Tag chủ đề, cách nhau bằng dấu phẩy: education, IELTS…" value="${esc(e.tags.join(", "))}"></div></div>
    <div class="sec row" style="justify-content:space-between">
      <label class="row" style="gap:8px;font-size:14.5px"><input type="checkbox" id="eok" ${e.ok ? "checked" : ""}> Tôi đã kiểm tra nghĩa ${a ? "(AI có thể sai)" : ""}</label>
      <div class="row">${hasNext ? `<button class="btn ghost" data-aa="skip">Bỏ qua →</button>` : ""}<button class="btn acc" data-aa="save" ${!e.base && !e.s.some(s => (s[2] || "").trim()) ? "disabled" : ""}>💾 ${e.editing ? "Lưu thay đổi" : e.base ? "Lưu phần bổ sung" : "Lưu vào sổ"}${hasNext ? " & từ tiếp" : ""}</button></div></div>
  </div>`;
  hydrateImgs();
}
function xInfoPreview(e) {   // xem trước phần AI giống trang từ, dùng chung xInfo
  const fake = { k: e.k, w: e.w, mine: !e.base, preview: 1, x: { ai: e.ai, ok: true, lemma: e.lemma } };
  return (e.ai && e.ai.context_vi && (e.ctx || "").trim() ? `<div class="note ok" style="margin-top:4px"><b>📌 Nghĩa trong câu bạn gặp:</b> ${esc(e.ai.context_vi)}</div>` : "") + xInfo(fake).replace(/<div class="kicker" style="margin-top:14px">Ở các khoá khác<\/div>[\s\S]*$/, "");
}
function readForm() {
  const e = ED, card = $("#ed .edit"); if (!e || !card || card.dataset.k !== e.k) return;
  $$("#srows .srow").forEach(r => { const i = +r.dataset.i; if (e.s[i]) $$("[data-f]", r).forEach(f => { e.s[i][+f.dataset.f] = f.value.trim(); }); });
  if ($("#ectx")) e.ctx = $("#ectx").value.trim();
  if ($("#eref")) e.ref = $("#eref").value.trim();
  if ($("#etag")) e.tags = [...new Set($("#etag").value.split(",").map(t => t.trim().toLowerCase()).filter(Boolean))].slice(0, 10);
  if ($("#eok")) e.ok = $("#eok").checked;
  if ($("#picq")) e.picQ = $("#picq").value.trim();
  if ($("#picsrc")) e.picSrc = $("#picsrc").value;
}
async function saveED() {
  readForm(); const e = ED; if (!e) return;
  const s = e.base ? [] : e.s.map(x => [x[0] || "", (x[1] || "").trim(), (x[2] || "").trim()]).filter(x => x[2]);
  if (!e.base && !s.length) return toast("Cần ít nhất một nghĩa");
  const btn = $("[data-aa=save]"); if (btn) { btn.disabled = true; btn.innerHTML = `<span class="spin"></span> Đang lưu…`; }
  let img = e.img ? Object.assign({}, e.img) : null;
  try {
    if (img && img.src === "own" && e.blob) { await IDB.put(e.k, e.blob); img.idb = true; delete URLC[e.k]; }
    else if (img && img.src !== "own" && (!MINE[e.k] || !MINE[e.k].img || MINE[e.k].img.u !== img.u)) img.idb = await cacheWebImg(e.k, img.u);
    if (!img && MINE[e.k] && MINE[e.k].img && MINE[e.k].img.idb) { IDB.del(e.k).catch(() => {}); delete URLC[e.k]; }
  } catch (x) { if (img && img.src === "own") { toast("Không lưu được ảnh (trình duyệt chặn IndexedDB)"); img = null; } }
  const d = e.dict ? { ipa: e.dict.ipa || "", audio: e.dict.audio || "", means: (e.dict.means || []).map(m => ({ pos: m.pos, defs: m.defs.slice(0, 2) })) } : null;
  const m = { w: e.w, at: e.at || Date.now(), s, ai: e.ai, dict: d, img, emoji: e.emoji || (e.ai && e.ai.emoji) || "", ctx: e.ctx, ref: e.ref, tags: e.tags, ok: e.ok, lemma: e.lemma,
    t: e.base ? [] : rootsFor(e.w, e.lemma, e.ai && e.ai.parts) };
  if (e.editing && MINE[e.k]) m.up = Date.now();
  const old = MINE[e.k]; MINE[e.k] = m;
  if (!saveMine()) { if (old) MINE[e.k] = old; else delete MINE[e.k]; if (btn) { btn.disabled = false; btn.textContent = "💾 Thử lưu lại"; } return; }
  if (AUTO[e.k]) { delete AUTO[e.k]; IDB.xdel(e.k).catch(() => {}); markX(e.k); }   // đã thành phần bạn tự bổ sung
  if ((img && img.src === "own") || (old && old.img && old.img.src === "own")) markI(e.k);   // ảnh của mình: đẩy lên / xoá trên mây
  syncMine(); saveSRS();
  const q = getQ(), qi = q.findIndex(x => x.w.toLowerCase() === e.k);
  toast(e.base ? "Đã gắn phần bổ sung vào thẻ cũ" : e.editing ? "Đã lưu thay đổi" : "Đã thêm vào sổ — từ này sẽ có trong phiên ôn tới");
  ED = null;
  if (qi >= 0 && qi < q.length - 1) location.hash = "#/add/" + encodeURIComponent(q[qi + 1].w);
  else { if (qi >= 0) setQ([]); location.hash = "#/w/" + encodeURIComponent(e.k); }
}
async function useBlob(file) {
  if (!ED || !file || !/^image\//.test(file.type)) return;
  try { const b = await shrink(file); ED.blob = b; if (URLC[ED.k]) URL.revokeObjectURL(URLC[ED.k]); URLC[ED.k] = URL.createObjectURL(b); ED.img = { src: "own", idb: true }; readForm(); drawEd(); toast("Đã dùng ảnh của bạn"); }
  catch (e) { toast("Không đọc được ảnh này"); }
}
document.addEventListener("paste", e => {
  if ((location.hash.split("/")[1] || "") !== "add" || !ED) return;
  const it = [...((e.clipboardData && e.clipboardData.items) || [])].find(x => /^image\//.test(x.type));
  if (it) { e.preventDefault(); useBlob(it.getAsFile()); }
});
document.addEventListener("change", e => { if (e.target.id === "pfile" && e.target.files[0]) useBlob(e.target.files[0]); });

/* ================= 📚 TỪ CỦA TÔI — thư viện chung mọi từ trong sổ (ghi từ PDF + tự thêm) =================
   Bộ lọc LIB lưu ở sessionStorage “stvLib” → ôn / quiz / bổ sung AI “các từ đang lọc” (#/srs/list, #/quiz/list, #/enrich/list) dùng lại. */
let LIBKEEP = false;
const LIBDEF = { q: "", st: "", pos: "", m: "", tag: "", has: "", sort: "new", view: "grid", n: 60 };
let LIB = Object.assign({}, LIBDEF, (() => { try { return JSON.parse(sessionStorage.getItem("stvLib") || "{}"); } catch (e) { return {}; } })());
const saveLib = () => { try { sessionStorage.setItem("stvLib", JSON.stringify(LIB)); } catch (e) {} };
const lapses = w => (SRS[w.k] && SRS[w.k].l) || 0;
const STF = { "": ["Tất cả", () => true], hoc: ["📖 Đã học", w => !!SRS[w.k]], n: ["Chưa học", w => st(w) === "n"], l: ["Đang học", w => st(w) === "l"], due: ["🔁 Đến hạn ôn", isDue], k: ["✓ Đã thuộc", w => st(w) === "k"], hard: ["😵 Hay quên", w => lapses(w) >= 2] };
function libList(ignoreSt) {
  const q = norm(LIB.q.trim());
  const res = WORDS.filter(w => (ignoreSt || STF[LIB.st || ""][1](w)) && (!LIB.pos || w.s.some(s => s[0].split("/").includes(LIB.pos))) && (!LIB.m || monthOf(w.first) == LIB.m)
    && (!LIB.tag || (w.x && (w.x.tags || []).includes(LIB.tag)))
    && (!LIB.has || (LIB.has === "img" ? w.x && (w.x.img || (w.x.emoji && false)) : LIB.has === "ai" ? w.x && w.x.ai : LIB.has === "noai" ? !(w.x && w.x.ai) : LIB.has === "unchk" ? w.x && w.x.ai && !w.x.ok : true))
    && (!q || w.k.includes(q) || w.s.some(s => norm(s[2]).includes(q)) || (w.x && (w.x.tags || []).some(t => t.includes(q)))));
  const at = w => (w.x && w.x.at) || 0, by = {
    new: (a, b) => b.first - a.first || at(b) - at(a) || b.i - a.i, old: (a, b) => a.first - b.first || a.i - b.i, az: (a, b) => a.k.localeCompare(b.k),
    due: (a, b) => ((SRS[a.k] ? SRS[a.k].d : 1e9) - (SRS[b.k] ? SRS[b.k].d : 1e9)) || a.first - b.first, hard: (a, b) => lapses(b) - lapses(a) || a.first - b.first, rv: (a, b) => revN(SRS[b.k]) - revN(SRS[a.k]) || a.first - b.first };
  res.sort(by[LIB.sort] || by.new);
  if (q && LIB.sort === "new") res.sort((a, b) => (+b.k.startsWith(q) - +a.k.startsWith(q)) || (+(b.k === q) - +(a.k === q)));
  return res;
}
function libLabel() {
  const p = [];
  if (LIB.q.trim()) p.push("“" + LIB.q.trim() + "”"); if (LIB.st) p.push(STF[LIB.st][0].replace(/^[^\p{L}]+/u, "").toLowerCase()); if (LIB.pos) p.push(POSN[LIB.pos]); if (LIB.m) p.push("tháng " + LIB.m); if (LIB.tag) p.push("#" + LIB.tag);
  if (LIB.has) p.push({ img: "có ảnh", ai: "có phần AI", noai: "chưa bổ sung AI", unchk: "AI chưa kiểm" }[LIB.has]);
  return p.length ? p.join(" · ") : "tất cả từ";
}
function libCard(w) {
  const s = st(w), r = SRS[w.k], m = w.x, pos = (w.s.find(x => x[0]) || [""])[0].split("/")[0], ipa = (w.s.find(x => x[1]) || [])[1];
  const ph = m && m.img ? `<img data-ik="${esc(w.k)}" alt="" loading="lazy">` : m && m.emoji ? `<span class="em">${esc(m.emoji)}</span>` : `<span class="lt">${esc((w.w[0] || "?").toUpperCase())}</span>`;
  const [c, t] = !r ? ["new", "Chưa học"] : isDue(w) ? ["due", "🔁 Đến hạn ôn"] : r.t ? ["lrn", "⏱ ôn " + inDays(r.d, r.t)] : [s === "k" ? "ok" : "lrn", (s === "k" ? "✓ Thuộc · " : "") + "ôn sau " + ivLabel(r.d - today()) + " (" + dayDate(r.d) + ")"];
  return `<a class="wc" href="#/w/${encodeURIComponent(w.k)}"><div class="ph pc-${esc(pos || "x")}${m && m.img ? "" : " noimg"}">${ph}</div>
    <div class="bd"><div class="hw">${esc(w.w)} ${sayBtn(w.w)}</div>${ipa ? `<div class="ipa">${esc(ipa)}</div>` : ""}
    <div class="mn">${w.s.slice(0, 2).map((x, i) => `<div>${posTag(x[0])}${esc(x[2])}${i ? "" : enLine(w, 0, 1)}</div>`).join("")}${w.s.length > 2 ? `<div class="muted">+${w.s.length - 2} nghĩa</div>` : ""}</div>
    <div class="ft"><span class="stt ${c}">${t}</span>${revN(r) ? `<span class="stt rv" title="${revInfo(r)}">🔁 ${revInfo(r, 1)}</span>` : ""}${lapses(w) >= 2 ? `<span class="stt hard" title="Quên ${lapses(w)} lần">😵 ${lapses(w)}</span>` : ""}<span class="dt" title="Ngày ghi vào sổ">${dayLabel(w.first)}</span></div></div></a>`;
}
function viewMine(q) {
  if (q !== null && q !== undefined) { LIB.q = q; LIB.n = LIBDEF.n; saveLib(); }
  const cnt = k => WORDS.filter(STF[k][1]).length, tags = [...new Set(WORDS.flatMap(w => (w.x && w.x.tags) || []))].sort();
  return `<div class="view lib-view"><div class="kicker">📚 Sổ từ vựng</div>
  <div class="row" style="justify-content:space-between;align-items:flex-end"><h1 style="font-size:34px;margin-bottom:4px">Từ của tôi</h1><a class="btn acc sm" href="#/add">➕ Thêm từ</a></div>
  <div class="lsearch"><span>🔍</span><input type="search" id="lq" placeholder="Tìm từ tiếng Anh, nghĩa tiếng Việt (không dấu cũng được) hoặc #tag…" value="${esc(LIB.q)}" autocomplete="off"></div>
  <div class="stchips">${Object.keys(STF).map(k => `<button class="${(LIB.st || "") === k ? "on" : ""}" data-lst="${k}">${STF[k][0]} <b>${fmt(cnt(k))}</b></button>`).join("")}</div>
  <div class="lfil">
    <select id="lpos"><option value="">Mọi loại từ</option>${Object.keys(POSN).map(p => `<option value="${p}" ${LIB.pos === p ? "selected" : ""}>${POSN[p]}</option>`).join("")}</select>
    <select id="lm"><option value="">Mọi tháng</option>${MONTHS.map(m => `<option value="${m}" ${LIB.m == m ? "selected" : ""}>Tháng ${m}</option>`).join("")}</select>
    ${tags.length ? `<select id="ltag"><option value="">Mọi tag</option>${tags.map(t => `<option value="${esc(t)}" ${LIB.tag === t ? "selected" : ""}>#${esc(t)}</option>`).join("")}</select>` : ""}
    <select id="lhas"><option value="">Ảnh / AI: tất cả</option><option value="img" ${LIB.has === "img" ? "selected" : ""}>🖼 Có ảnh</option><option value="ai" ${LIB.has === "ai" ? "selected" : ""}>🤖 Có phần AI</option><option value="noai" ${LIB.has === "noai" ? "selected" : ""}>Chưa bổ sung AI</option><option value="unchk" ${LIB.has === "unchk" ? "selected" : ""}>AI chưa kiểm</option></select>
    <select id="lsort"><option value="new" ${LIB.sort === "new" ? "selected" : ""}>↓ Mới ghi trước</option><option value="old" ${LIB.sort === "old" ? "selected" : ""}>↑ Cũ trước</option><option value="az" ${LIB.sort === "az" ? "selected" : ""}>A → Z</option><option value="due" ${LIB.sort === "due" ? "selected" : ""}>Sắp đến hạn ôn</option><option value="hard" ${LIB.sort === "hard" ? "selected" : ""}>Hay quên nhất</option><option value="rv" ${LIB.sort === "rv" ? "selected" : ""}>Ôn nhiều nhất</option></select>
    <div class="vt"><button class="${LIB.view === "grid" ? "on" : ""}" data-lview="grid" title="Dạng thẻ">▦</button><button class="${LIB.view === "list" ? "on" : ""}" data-lview="list" title="Dạng danh sách">☰</button></div>
  </div>
  <div class="lbar"><span id="lcount"></span><span class="row" style="gap:6px"><a class="btn sm acc" id="llearn" href="#/batdau/list">▶ Học & ôn các từ này</a><a class="btn sm ghost" id="lquiz" href="#/quiz/list">📝 Quiz</a><a class="btn sm ghost" href="#/luyen/lib">🎯 Luyện gõ</a><a class="btn sm ghost" id="lenr" href="#/enrich/list">🤖 Bổ sung AI</a><button class="btn sm ghost" data-lreset ${JSON.stringify(Object.assign({}, LIB, { n: 60, view: 0 })) === JSON.stringify(Object.assign({}, LIBDEF, { view: 0 })) ? "hidden" : ""}>✕ Bỏ lọc</button></span></div>
  <div id="llist"></div><button class="btn ghost more" id="lmore">Xem thêm</button>
  <details class="card lbk"><summary>💾 Sao lưu riêng từ đã thêm, ảnh và phần AI</summary><p class="muted" style="font-size:13.5px">Tiến độ và từ đã thêm tự lưu lên mây nếu bạn đã đăng nhập ☁️ ở trang tổng. Nút dưới tạo file sao lưu thủ công (gồm cả ảnh và phần AI lưu trong trình duyệt).</p>
    <div class="row"><button class="btn ghost sm" data-aa="mexp">⬇ Xuất file</button><label class="btn ghost sm" style="cursor:pointer">⬆ Nhập file<input type="file" id="mimp" accept=".json,application/json" hidden></label></div></details></div>`;
}
function drawMine(reset) {
  const box = $("#llist"); if (!box) return;
  if (reset) LIB.n = LIBDEF.n;
  const l = libList(); saveLib();
  $("#lcount").innerHTML = `<b>${fmt(l.length)}</b> từ${LIB.q || LIB.st || LIB.pos || LIB.m || LIB.tag || LIB.has ? ` · ${esc(libLabel())}` : ""}`;
  ["llearn", "lquiz", "lenr"].forEach(id => { const a = $("#" + id); if (a) a.classList.toggle("dis", !l.length); });
  box.className = LIB.view === "list" ? "wl" : "lib";
  box.innerHTML = l.slice(0, LIB.n).map(LIB.view === "list" ? wordRow : libCard).join("") || `<div class="card done-card"><div style="font-size:44px">🔎</div><p class="muted">Không có từ nào khớp.${LIB.q.trim() ? ` <a href="#/add/${encodeURIComponent(LIB.q.trim())}">➕ Thêm “${esc(LIB.q.trim())}” vào sổ</a>` : ""}</p></div>`;
  $("#lmore").hidden = l.length <= LIB.n;
  const rb = $("[data-lreset]"); if (rb) rb.hidden = !(LIB.q || LIB.st || LIB.pos || LIB.m || LIB.tag || LIB.has || LIB.sort !== "new");
  hydrateImgs();
}
function bindMine() {
  drawMine();
  const q = $("#lq"); if (q) { let t; q.oninput = () => { clearTimeout(t); t = setTimeout(() => { LIB.q = q.value; drawMine(true); }, 150); }; if (!matchMedia("(max-width:640px)").matches) q.focus(); }
  [["lpos", "pos"], ["lm", "m"], ["ltag", "tag"], ["lhas", "has"], ["lsort", "sort"]].forEach(([id, k]) => { const el = $("#" + id); if (el) el.onchange = () => { LIB[k] = el.value; drawMine(true); }; });
  $("#lmore").onclick = () => { LIB.n += 60; drawMine(); };
  const im = $("#mimp"); if (im) im.onchange = () => im.files[0] && importMine(im.files[0]);
}
document.addEventListener("click", e => {
  const s = e.target.closest("[data-lst]"); if (s) { LIB.st = s.dataset.lst; $$(".stchips button").forEach(b => b.classList.toggle("on", b === s)); drawMine(true); return; }
  const v = e.target.closest("[data-lview]"); if (v) { LIB.view = v.dataset.lview; $$(".vt button").forEach(b => b.classList.toggle("on", b === v)); drawMine(); return; }
  if (e.target.closest("[data-lreset]")) { LIB = Object.assign({}, LIBDEF, { view: LIB.view }); saveLib(); route(); return; }
  const d = e.target.closest("a.dis"); if (d) e.preventDefault();
});
const b2d = b => new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(b); });
async function exportMine() {
  const imgs = {};
  for (const k of Object.keys(MINE)) if (MINE[k].img && MINE[k].img.idb) { try { const b = await IDB.get(k); if (b) imgs[k] = await b2d(b); } catch (e) {} }
  const blob = new Blob([JSON.stringify({ app: "so-tu-vung-mine", v: 1, at: new Date().toISOString(), mine: MINE, imgs, auto: AUTO, en: EN, rel: REL })], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "tu-cua-toi-" + new Date().toISOString().slice(0, 10) + ".json"; document.body.appendChild(a); a.click(); a.remove();
  toast("Đã xuất " + Object.keys(MINE).length + " từ" + (Object.keys(imgs).length ? " + " + Object.keys(imgs).length + " ảnh" : "") + (Object.keys(AUTO).length ? " + phần AI của " + Object.keys(AUTO).length + " từ cũ" : ""));
}
async function importMine(file) {
  try {
    const j = JSON.parse(await file.text()); if (j.app !== "so-tu-vung-mine" || !j.mine) throw new Error("Không phải file “Từ của tôi”");
    let n = 0, ni = 0;
    for (const [k, m] of Object.entries(j.mine)) { if (!m || !m.w) continue; const o = MINE[k]; if (!o || (m.up || m.at || 0) >= (o.up || o.at || 0)) { MINE[k] = m; n++; } }
    for (const [k, d] of Object.entries(j.imgs || {})) { try { const b = await (await fetch(d)).blob(); await IDB.put(k, b); delete URLC[k]; ni++; markI(k); } catch (e) {} }
    let na = 0; for (const [k, v] of Object.entries(j.auto || {})) { if (!v || MINE[k] || (AUTO[k] && (AUTO[k].at || 0) >= (v.at || 0))) continue; try { await IDB.xput(k, v); AUTO[k] = v; markX(k); na++; } catch (e) {} }
    for (const [k, v] of Object.entries(j.rel || {})) { if (!v || (REL[k] && (REL[k].at || 0) >= (v.at || 0))) continue; try { await IDB.rput(k, v); REL[k] = v; markSet(RD_K, k); } catch (e) {} }
    for (const [k, v] of Object.entries(j.en || {})) { if (!v || !v.d || (EN[k] && (EN[k].at || 0) >= (v.at || 0))) continue; try { await IDB.eput(k, v); EN[k] = v; markSet(ED_K, k); } catch (e) {} }
    if (saveMine()) { syncMine(); saveSRS(); toast(`Đã nhập ${n} từ${ni ? ", " + ni + " ảnh" : ""}${na ? ", phần AI của " + na + " từ" : ""}`); route(); }
  } catch (e) { toast("Lỗi nhập: " + e.message); }
}

/* ================= CÀI ĐẶT AI ================= */
function viewAI() {
  const p = prov(), ds = p === "deepseek", k = lget(ds ? DSK : AIK, ""), sel = lget(ds ? DSM : AIM, "");
  let ms = []; try { ms = JSON.parse(lget(ds ? DSMS : AIMS, "[]")); if (ds) ms = dsLive(ms); } catch (e) {}
  const other = lget(ds ? AIK : DSK, "");
  return `<div class="view" style="max-width:760px"><div class="kicker"><a href="#/add" style="text-decoration:none">← Thêm từ</a></div><h1 style="font-size:34px">⚙️ Cài đặt AI</h1>
  <div class="tabs" style="margin-bottom:12px"><button class="${ds ? "" : "on"}" data-aa="prov" data-v="gemini">Gemini · miễn phí</button><button class="${ds ? "on" : ""}" data-aa="prov" data-v="deepseek">DeepSeek · trả phí, rất rẻ</button></div>
  <p class="muted" style="margin-top:0">Đang dùng: <b>${provName(p)}</b>${other ? ` · bạn cũng đã lưu key ${provName(ds ? "gemini" : "deepseek")} (bấm tab để đổi)` : ""}. Key dùng để tra nghĩa, câu ví dụ, họ từ, mẹo nhớ… ngay trong trang.</p>
  ${ds ? `<div class="card addbox"><b>Tạo key DeepSeek</b>
    <ol class="steps"><li>Mở <a href="https://platform.deepseek.com/" target="_blank" rel="noopener"><b>platform.deepseek.com</b></a>, đăng ký / đăng nhập.</li>
      <li>Vào <b>Top up</b> nạp ít tiền (API DeepSeek trả theo lượng dùng; vài USD dùng rất lâu cho việc tra từ).</li>
      <li>Vào <b>API keys</b> → <b>Create new API key</b> → chép key (bắt đầu bằng <code>sk-</code>, chỉ hiện một lần).</li>
      <li>Dán vào ô dưới → <b>Lưu & kiểm tra</b>.</li></ol>
    <div class="note warn" style="font-size:14px">⚠️ Có báo cáo DeepSeek <b>chặn gọi API trực tiếp từ trình duyệt</b> (trang này chạy hoàn toàn trong trình duyệt, không có máy chủ). Nút “Lưu & kiểm tra” sẽ cho biết ngay máy bạn gọi được hay không. Nếu bị chặn: dùng Gemini, hoặc nút “Chép prompt” rồi dán vào <a href="https://chat.deepseek.com/" target="_blank" rel="noopener">chat.deepseek.com</a> (miễn phí).</div></div>`
  : `<div class="card addbox"><b>Tạo key miễn phí (khoảng 2 phút)</b>
    <ol class="steps"><li>Mở <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener"><b>Google AI Studio → API keys</b></a> và đăng nhập tài khoản Google (lần đầu phải đồng ý điều khoản).</li>
      <li>Bấm <b>Create API key</b> (nếu được hỏi project thì chọn project có sẵn hoặc tạo mới).</li>
      <li>Bấm biểu tượng chép để copy key (một chuỗi dài, thường bắt đầu bằng <code>AIza</code>).</li>
      <li>Dán vào ô dưới → <b>Lưu & kiểm tra</b>.</li></ol></div>`}
  <div class="card addbox" style="margin-top:14px">
    <label style="font-weight:700">API key ${provName(p)}<div class="row" style="margin-top:6px"><input type="password" id="kin" style="flex:1;min-width:200px" placeholder="Dán API key vào đây" value="${esc(k)}" autocomplete="off"><button class="btn sm ghost" data-aa="kshow">👁</button></div></label>
    <div class="row"><button class="btn acc" data-aa="ksave">💾 Lưu & kiểm tra</button>${k ? `<button class="btn ghost" data-aa="kdel">🗑 Xoá key khỏi máy này</button>` : ""}</div>
    <div id="kres"></div>
    ${k && ms.length ? `<label style="font-weight:700">Model<select id="kmodel" style="margin-top:6px"><option value="">Tự chọn (khuyên dùng)</option>${ms.map(m => `<option ${sel === m ? "selected" : ""}>${esc(m)}</option>`).join("")}</select></label>
      <div class="muted" style="font-size:13px">${ds ? "“Tự chọn” dùng model Flash (rẻ, nhanh) — đủ cho tra từ." : "“Tự chọn” dùng model Flash mới nhất mà key của bạn có; hết lượt hoặc lỗi thì tự chuyển sang model kế."}</div>` : ""}
  </div>
  <div class="card addbox" style="margin-top:14px"><b>🔒 Lưu ý</b>
    <ul class="steps" style="font-size:14.5px">
      <li>Key lưu trong trình duyệt (<code>${ds ? DSK : AIK}</code>) và — nếu bạn đã đăng nhập ☁️ ở trang tổng — trên Supabase của bạn (chỉ tài khoản của bạn đọc được), nên <b>máy mới chỉ cần đăng nhập là có key</b>. Key không nằm trong file Xuất tiến độ và không lên GitHub.</li>
      <li>Đừng chia sẻ key. Lỡ lộ thì vào ${ds ? "platform.deepseek.com" : "AI Studio"} xoá key cũ và tạo key mới.</li>
      ${ds ? `<li>Chi phí ước tính (giá Flash 11/2026): mỗi lần tra khoảng 1.000 token vào + 1.000–3.000 token ra (gồm phần “suy nghĩ” mặc định bật) ≈ 0,002–0,004 USD, tức khoảng 250–500 lần tra mỗi 1 USD; giờ thấp điểm rẻ bằng nửa. Theo dõi chi tiêu trong trang Usage của DeepSeek.</li>
      <li>Nội dung bạn gửi được xử lý và lưu trên máy chủ của DeepSeek theo chính sách của họ — đừng dán thông tin cá nhân vào ô “câu gặp”.</li>`
      : `<li>Ở gói miễn phí, Google có thể dùng nội dung bạn gửi để cải thiện sản phẩm — tra từ vựng thì không sao, nhưng đừng dán thông tin cá nhân vào ô “câu gặp”.</li>
      <li>Gói miễn phí giới hạn số lần gọi mỗi phút / mỗi ngày (xem trong AI Studio). Hết lượt thì đợi, hoặc dùng “Chép prompt”.</li>`}
      <li>AI có thể sai (nhất là phiên âm, nghĩa hiếm, từ nguyên). Trang luôn cho bạn sửa trước khi lưu và đánh dấu “đã kiểm tra”.</li>
      <li>Từ điển tiếng Anh (Free Dictionary) và tìm ảnh (Wikimedia Commons, Openverse) không cần key.</li></ul></div></div>`;
}
function bindAI() {
  const s = $("#kmodel"), ds = prov() === "deepseek"; if (s) s.onchange = () => { lput(ds ? DSM : AIM, s.value || null); toast(s.value ? "Dùng " + s.value : "Tự chọn model"); };
  const i = $("#kin"); if (i) i.onkeydown = e => { if (e.key === "Enter") testKey(); };
}
async function testKey() {
  const k = ($("#kin").value || "").trim(), r = $("#kres"), ds = prov() === "deepseek"; if (!k) return toast("Chưa dán key");
  r.innerHTML = `<span class="spin"></span> <span class="muted">Đang kiểm tra…</span>`;
  let used = "", note = "";
  try {
    if (ds) {
      let ms = []; try { ms = dsLive(await dsModels(k)); } catch (e) { if (e.status === 401 || e.name === "TypeError") throw e; }
      if (!ms.length) ms = ["deepseek-flash"];
      lput(DSK, k); lput(DSMS, JSON.stringify(ms.slice(0, 8)));
      try { await dsJSON('Trả về đúng JSON sau: {"ok": true}', 50, 0); used = GEMLAST; }
      catch (e) { note = aiErr(e); if (e.status === 401 || e.status === 402 || e.name === "TypeError") throw e; }
    } else {
      const ms = await gemModels(k); if (!ms.length) throw new Error("Key hợp lệ nhưng không thấy model Gemini Flash nào");
      lput(AIK, k); lput(AIMS, JSON.stringify(ms.slice(0, 8)));
      for (const m of [lget(AIM, ""), ...ms].filter(Boolean).slice(0, 3)) {
        try { const j = await gemFetch("models/" + m + ":generateContent", { method: "POST", body: JSON.stringify({ contents: [{ parts: [{ text: "Reply with exactly: OK" }] }] }) }, k); if (j.candidates) { used = m; break; } }
        catch (e) { note = aiErr(e); if (/API key/i.test(e.message)) throw e; }
      }
    }
    r.innerHTML = used ? `<div class="note ok">✅ Key ${provName()} hoạt động · model: <b>${esc(used)}</b>. Giờ vào <a href="#/add">➕ Thêm từ</a> để thử.</div>` : `<div class="note warn">Key đã lưu nhưng chưa gọi được model: ${esc(note)}</div>`;
    setTimeout(() => { if ((location.hash.split("/")[1] || "") === "ai" && used) { const html = r.innerHTML; $("#app").innerHTML = viewAI(); bindAI(); $("#kres").innerHTML = html; } }, 50);
  } catch (e) { r.innerHTML = `<div class="note bad">❌ ${esc(aiErr(e))}</div>`; }
}

/* ================= BỔ SUNG AI CHO TỪ CŨ (hàng loạt + khi ôn) =================
   Kết quả lưu IndexedDB store "x" (AUTO[k] = {w, at, auto: 1, ai, emoji, img?, lemma}); nghĩa trong sổ không đổi.
   Mỗi lần gọi AI gộp tối đa 8 từ; DeepSeek tắt “suy nghĩ”, chạy 3 luồng; Gemini 1 luồng, nghỉ giữa các lần gọi. */
const EB = 8;
const DSPRICE = { inP: .3, outP: 1.2, inO: .15, outO: .6 };   // USD / 1 triệu token, deepseek-flash 11/2026 (giờ cao điểm / thấp điểm)
const sleep = ms => new Promise(r => setTimeout(r, ms));
const needAI = w => !w.x;   // từ chưa có phần AI / phần bổ sung nào
const thinW = w => !w.mine && w.s.every(s => !s[1]);   // sổ chưa có IPA (từ nhập từ eJOY) → xin thêm loại từ + IPA + nghĩa
function dsPeak(d = new Date()) { const h = d.getUTCHours(), wd = d.getUTCDay(); return wd >= 1 && wd <= 5 && ((h >= 1 && h < 4) || (h >= 6 && h < 10)); }
function enrPrompt(ws) {
  return `Bạn là từ điển Anh – Việt cho người Việt học tiếng Anh (khoảng B1–B2). Dưới đây là các từ / cụm từ trong sổ của người học, kèm nghĩa họ đã ghi. Với MỖI mục, soạn tư liệu học KHỚP VỚI NGHĨA ĐÃ GHI (nhiều nghĩa thì ưu tiên nghĩa đầu):
${ws.map((w, i) => `${i + 1}. ${w.w} — ${numMeans(w, 160)}${thinW(w) ? ` [+nghĩa]${w.ej && w.ej.c ? ` (gặp trong câu: "${w.ej.c.slice(0, 160)}")` : ""}` : ""}`).join("\n")}
Mỗi mục gồm:
- check: soát các nghĩa đã ghi (đánh số 1), 2)…): {"ok", "bad": số thứ tự nghĩa sai, "fix": nghĩa đúng tương ứng (≤ 12 chữ), "why": lý do ngắn}. ${CHK_RULE}
- senses: tối đa 4 nghĩa phổ biến nhất (sắp theo độ phổ biến, nghĩa đã ghi nếu đúng phải có; mục đánh dấu [+nghĩa] thì nghĩa ĐẦU khớp nghĩa đã ghi và câu gặp nếu có), dạng {"pos","ipa","vi","cefr","ex","ex_vi"} — pos theo mã n/v/adj/adv/phr/phrv/idiom/…, ipa giọng Mỹ trong /…/, vi tối đa 12 chữ, ex = câu ví dụ ≤ 14 từ dùng ĐÚNG nghĩa đó, ex_vi = dịch.
- word: viết y nguyên như danh sách; lemma: dạng gốc; cefr: A1…C2 hoặc "".
- examples: 2 câu ví dụ tự nhiên, ngắn (tối đa 15 từ), kèm bản dịch tiếng Việt.
- collocations: tối đa 4 collocation hay dùng, mỗi cụm {"c", "vi": nghĩa ngắn, "ex": câu ví dụ ≤ 12 từ}.
- family: tối đa 4 dạng khác cùng họ từ (w, pos theo mã n/v/adj/adv/phr/phrv/idiom/prep/conj/pron/det/excl, vi ngắn); không có thì [].
- parts: tách tiền tố / gốc / hậu tố kèm nghĩa tiếng Việt CHỈ khi chắc chắn đúng từ nguyên; không chắc thì []. Không bịa.
- synonyms, antonyms: tối đa 4 / 3, mỗi mục {"w", "vi": nghĩa ngắn, "note": sắc thái khác (≤ 8 chữ hoặc "")}, đúng với nghĩa đã ghi. confusables: tối đa 1 từ dễ nhầm (w, diff tiếng Việt), không có thì [].
- note: lưu ý cách dùng, tối đa 1 câu tiếng Việt, không có gì đặc biệt thì "".
- memo: mẹo nhớ chi tiết tiếng Việt {"hook": câu chốt ≤ 18 chữ, "sound": liên tưởng âm với chữ tiếng Việt / từ quen rồi nối sang nghĩa (gượng ép thì ""), "parts": tách tiền tố / gốc / hậu tố → nghĩa (chỉ khi đúng từ nguyên, không thì ""), "story": cảnh hình dung 1–2 câu có chính từ tiếng Anh đó, "tip": phân biệt / lưu ý (không có thì "")}. mnemonic: chép lại hook. emoji: đúng 1 emoji.
- picturable: true nếu nghĩa là đồ vật / con vật / hành động / cảnh cụ thể chụp ảnh được; false nếu trừu tượng.
- image_query: 1–3 từ tiếng Anh mô tả ảnh minh hoạ nghĩa đó.
Trả về JSON dạng {"items": [ … ]} đúng thứ tự và đủ ${ws.length} mục, ví dụ một mục:
{"word":"","lemma":"","cefr":"","check":{"ok":true,"bad":[],"fix":[],"why":""},"senses":[{"pos":"n","ipa":"/…/","vi":"","cefr":"","ex":"","ex_vi":""}],"examples":[{"en":"","vi":""}],"collocations":[{"c":"","vi":"","ex":""}],"family":[{"w":"","pos":"n","vi":""}],"parts":[],"synonyms":[{"w":"","vi":"","note":""}],"antonyms":[],"confusables":[],"note":"","memo":{"hook":"","sound":"","parts":"","story":"","tip":""},"mnemonic":"","emoji":"","picturable":true,"image_query":""}`;
}
const EITEM = { type: "object", properties: Object.assign({ memo: { type: "object", properties: Object.assign({}, ...["hook", "sound", "parts", "story", "tip"].map(k => ({ [k]: { type: "string" } }))) } }, ...["word", "lemma", "cefr", "senses", "examples", "collocations", "family", "parts", "synonyms", "antonyms", "confusables", "note", "mnemonic", "emoji", "image_query"].map(k => ({ [k]: AISCHEMA.properties[k] || { type: "string" } })), { picturable: { type: "boolean" }, check: CHKP }),
  required: ["word", "lemma", "cefr", "examples", "collocations", "family", "parts", "synonyms", "antonyms", "confusables", "note", "mnemonic", "emoji", "picturable", "image_query"] };
const ESCHEMA = { type: "object", properties: { items: { type: "array", items: EITEM } }, required: ["items"] };
async function enrBatch(ws, withImg) {
  const p = enrPrompt(ws);
  const j = prov() === "deepseek" ? await dsJSON(p, 1300 * ws.length + 400, ws.length) : await gemJSON(p, ESCHEMA, ws.length);
  const items = Array.isArray(j.items) ? j.items : Array.isArray(j) ? j : [];
  let n = 0;
  await Promise.all(ws.map(async (w, i) => {
    const it = items.find(x => x && String(x.word || "").toLowerCase().trim() === w.k) || (items.length === ws.length ? items[i] : null);
    if (!it || needAI(w) === false) return;
    if (!w.mine) recordChk(w, it.check);   // 🔎 soát nghĩa luôn (stv_fix.js)
    const a = normAI(Object.assign({}, it, { found: true, senses: Array.isArray(it.senses) ? it.senses.slice(0, 4) : [] })); a.cefr = String(it.cefr || "").toUpperCase().slice(0, 2); { const mm = normMemo(it.memo); if (mm) { a.memo = mm; if (!a.mnemonic) a.mnemonic = mm.hook; } }
    const rec = { w: w.w, at: Date.now(), auto: 1, ai: a, emoji: a.emoji, lemma: a.lemma, ok: false };
    if (withImg && it.picturable && a.image_query) { try { const r = (await imgCommons(a.image_query))[0]; if (r) rec.img = r; } catch (e) {} }
    try { await IDB.xput(w.k, rec); } catch (e) { return; }
    AUTO[w.k] = rec; markX(w.k); if (!MINE[w.k]) { w.x = rec; aiFill(w); } n++;
  }));
  saveChk();
  return n;
}
function fatalAI(e) { return e && (e.status === 401 || e.status === 402 || e.status === 403 || e.name === "TypeError" || /API key|API_KEY|Chưa có API key/i.test(e.message || "")); }
/* chạy một danh sách từ: dùng cho cả hàng loạt (JOB) và khi ôn (JIT) */
async function runEnrich(job) {
  job.running = true; job.stop = false; job.err = "";
  const ds = prov() === "deepseek", par = ds ? 3 : 1, gap = ds ? 0 : 4500;
  const q = []; const ws = job.words.filter(needAI); for (let i = 0; i < ws.length; i += EB) q.push({ ws: ws.slice(i, i + EB), tries: 0 });
  job.total = ws.length; job.done = 0; job.fail = 0; job.onTick && job.onTick();
  async function worker() {
    while (q.length && !job.stop) {
      const b = q.shift();
      try { const n = await enrBatch(b.ws, job.img); job.done += n; job.fail += b.ws.length - n; }
      catch (e) {
        job.err = aiErr(e);
        if (fatalAI(e)) { job.stop = true; job.fatal = true; }
        else if (e.status === 429 && b.tries < 3) { b.tries++; q.unshift(b); job.wait = true; job.onTick && job.onTick(); await sleep(ds ? 15000 : 60000); job.wait = false; }
        else job.fail += b.ws.length;
      }
      job.onTick && job.onTick();
      if (gap && q.length && !job.stop) await sleep(gap);
    }
  }
  await Promise.all(Array.from({ length: par }, worker));
  job.running = false; saveSRS(); job.onTick && job.onTick(); job.onEnd && job.onEnd();
}
/* --- khi ôn: bổ sung trước các thẻ của phiên --- */
let JIT = null, AUTO_READY = null;
async function jitEnrich(words) {
  const el = () => $("#jit");
  if (AUTO_READY) await AUTO_READY;   // chờ nạp phần AI đã có, khỏi gọi lại (tốn tiền) cho từ đã bổ sung
  if (PREF.autoAI === false || !aiKey() || (JOB && JOB.running)) return;
  const need = [...new Set(words)].filter(needAI).slice(0, 40); if (!need.length) return;
  if (JIT && JIT.running) { JIT.words.push(...need.filter(w => !JIT.words.includes(w))); return; }
  JIT = { words: need, img: true, onTick() { const e = el(); if (!e) return; e.innerHTML = this.running ? `🤖 Đang bổ sung ví dụ / mẹo nhớ / ảnh cho ${this.total} thẻ… ${this.done}/${this.total}${this.wait ? " (chờ hết giới hạn tốc độ)" : ""}` : this.fatal ? `🤖 Không tự bổ sung được: ${esc(this.err)} · <a href="#/ai">⚙️ Cài đặt AI</a>` : this.done ? `🤖 Đã bổ sung ${this.done} thẻ — lật thẻ để xem.` : ""; } };
  runEnrich(JIT);
}
/* --- hàng loạt --- */
let JOB = null;
function scopeList(scope, id) {
  if (scope === "day") return { t: "Ngày " + dayLabel(+id), ws: DAYW[+id] || [] };
  if (scope === "month") return { t: "Tháng " + id, ws: MONW[+id] || [] };
  if (scope === "learned") return { t: "Từ đã học / đang ôn", ws: WORDS.filter(w => SRS[w.k]) };
  if (scope === "due") return { t: "Thẻ đến hạn ôn", ws: WORDS.filter(isDue) };
  if (scope === "list") return { t: "Từ đang lọc · " + libLabel(), ws: libList() };
  return { t: "Cả sổ", ws: WORDS.slice().sort((a, b) => (+!!SRS[b.k] - +!!SRS[a.k]) || a.first - b.first) };   // từ đã học trước
}
function usageLine() {
  let u = {}; try { u = JSON.parse(lget("aikey:usage", "{}")); } catch (e) {}
  const d = u.deepseek, g = u.gemini, out = [];
  if (d && d.calls) out.push(`DeepSeek: ${fmt(d.calls)} lần gọi · ${fmt(d.in)} token vào · ${fmt(d.out)} token ra ≈ ${"$" + ((d.in * DSPRICE.inO + d.out * DSPRICE.outO) / 1e6).toFixed(3)}–${"$" + ((d.in * DSPRICE.inP + d.out * DSPRICE.outP) / 1e6).toFixed(3)}${d.words ? ` (trung bình ${Math.round((d.in + d.out) / d.words)} token / từ)` : ""}`);
  if (g && g.calls) out.push(`Gemini: ${fmt(g.calls)} lần gọi · ${fmt(g.in + g.out)} token`);
  return out.join("<br>");
}
function estCost(n) {
  let u = {}; try { u = JSON.parse(lget("aikey:usage", "{}")).deepseek || {}; } catch (e) {}
  const pin = u.words > 20 ? u.in / u.words : 160, pout = u.words > 20 ? u.out / u.words : 480;   // chưa đủ số liệu thì dùng ước lượng
  return [n * (pin * DSPRICE.inO + pout * DSPRICE.outO) / 1e6, n * (pin * DSPRICE.inP + pout * DSPRICE.outP) / 1e6];
}
function viewEnrich(scope, id) {
  const S = scopeList(scope, id), need = S.ws.filter(needAI), has = S.ws.filter(w => w.x && w.x.ai).length, ds = prov() === "deepseek", k = aiKey();
  const running = JOB && JOB.running;
  const lim = Math.min(need.length, ds ? 500 : 80);
  const [c1, c2] = estCost(need.length);
  return `<div class="view" style="max-width:820px"><div class="kicker"><a href="#/" style="text-decoration:none">Tổng quan</a> › 🤖 Bổ sung AI</div><h1 style="font-size:32px">Bổ sung AI · ${esc(S.t)}</h1>
  <p class="muted" style="margin-top:0">AI thêm câu ví dụ, cụm hay đi kèm, họ từ, cấu tạo từ, đồng / trái nghĩa, mẹo nhớ, emoji và ảnh (với từ cụ thể) cho từ trong sổ. <b>Nghĩa bạn đã ghi giữ nguyên.</b> Kết quả lưu trong trình duyệt này; từ nào thấy sai thì mở trang từ bấm ✏️ để sửa hoặc xoá phần AI.</p>
  <div class="card addbox">
    <div class="row" style="gap:22px"><div><b style="font-size:30px">${fmt(S.ws.length)}</b><div class="muted">từ trong phạm vi</div></div><div><b style="font-size:30px;color:var(--ok)">${fmt(has)}</b><div class="muted">đã bổ sung</div></div><div><b style="font-size:30px;color:var(--acc2)">${fmt(need.length)}</b><div class="muted">chưa có</div></div></div>
    <label>Phạm vi <select id="escope"><option value="all" ${scope === "all" ? "selected" : ""}>Cả sổ (từ đã học trước)</option><option value="list" ${scope === "list" ? "selected" : ""}>Từ đang lọc ở 📚 Từ của tôi</option><option value="learned" ${scope === "learned" ? "selected" : ""}>Từ đã học / đang ôn</option><option value="due" ${scope === "due" ? "selected" : ""}>Thẻ đến hạn ôn</option>${MONTHS.map(m => `<option value="month/${m}" ${scope === "month" && id == m ? "selected" : ""}>Tháng ${m}</option>`).join("")}${scope === "day" ? `<option value="day/${id}" selected>${esc(S.t)}</option>` : ""}</select></label>
    ${!k ? `<div class="note warn">Chưa có API key. <a href="#/ai">⚙️ Cài key DeepSeek hoặc Gemini</a> trước.</div>` : `
    <div class="row"><label class="row" style="gap:6px">Số từ lần này <input type="number" id="elim" min="1" max="${need.length || 1}" value="${lim || 1}" style="width:90px;padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--paper)"></label>
      <label class="row" style="gap:6px"><input type="checkbox" id="eimg" checked> Tìm ảnh tự động (Wikimedia, chỉ cho từ cụ thể)</label></div>
    <div class="muted" style="font-size:13.5px">🤖 Dùng <b>${provName()}</b>${ds ? ` · ước tính cho ${fmt(need.length)} từ còn thiếu: <b>$${c1.toFixed(2)}–$${c2.toFixed(2)}</b> (thấp điểm – cao điểm; tính lại theo số token thật sau vài lần chạy)` : ` · gói miễn phí giới hạn số lần gọi mỗi phút / ngày (mỗi lần 8 từ) — hết lượt trang tự dừng, mai chạy tiếp`}.</div>
    ${ds && dsPeak() ? `<div class="note warn">⏰ Đang là <b>giờ cao điểm</b> của DeepSeek (giá gấp đôi). Giờ cao điểm theo giờ Việt Nam: 8–11 giờ và 13–17 giờ, thứ Hai – thứ Sáu. Chạy buổi tối hoặc cuối tuần sẽ rẻ bằng nửa.</div>` : ""}
    <div class="row"><button class="btn acc" data-ea="estart" ${running || !need.length ? "disabled" : ""}>▶ Bắt đầu bổ sung</button><button class="btn ghost" data-ea="estop" ${running ? "" : "disabled"}>⏸ Dừng</button></div>`}
    <div id="eprog"></div>
    ${usageLine() ? `<div class="muted" style="font-size:12.5px">Đã dùng tới nay: ${usageLine()}</div>` : ""}
    <div id="ecloud"></div>
    ${(n => `<div style="font-size:14px">🔎 Bổ sung AI cũng soát luôn nghĩa đã ghi${n ? ` — <a href="#/soat"><b>⚠️ ${n} nghĩa AI nghi sai, bấm để xem lại</b></a>` : ` · <a href="#/soat">mở trang Soát nghĩa</a>`}</div>`)(chkOpen().length)}
  </div>
  ${sugEnrichCard(S)}
  ${memoEnrichCard(S)}
  ${need.length && need.length < S.ws.length ? "" : ""}
  <p class="muted" style="font-size:13px;margin-top:14px">Mẹo: không cần bổ sung cả sổ một lúc — bật “🤖 Tự bổ sung AI cho thẻ khi ôn” ở trang Tổng quan, mỗi phiên ôn sẽ tự bổ sung đúng những thẻ bạn sắp học. Phần AI tự đồng bộ lên mây nếu bạn đã đăng nhập ☁️ ở trang tổng.</p></div>`;
}
function drawJob() {
  const b = $("#eprog"), j = JOB; if (b && j) {
    const pct = j.total ? Math.round((j.done + j.fail) / j.total * 100) : 0;
    b.innerHTML = `<div class="qbar" style="margin:6px 0"><i style="width:${pct}%"></i></div><div style="font-size:14px">${j.running ? `<span class="spin"></span> ` : ""}${fmt(j.done)} / ${fmt(j.total)} từ đã bổ sung${j.fail ? ` · ${j.fail} từ lỗi` : ""}${j.wait ? " · đang chờ hết giới hạn tốc độ…" : ""}${!j.running ? (j.fatal ? " · đã dừng" : j.stop ? " · đã tạm dừng" : " · xong ✅") : ""}</div>${j.err ? `<div class="note ${j.fatal ? "bad" : "warn"}" style="margin-top:6px">${esc(j.err)}</div>` : ""}`;
  }
  let c = $("#jobchip");
  const on = j && j.running && (location.hash.split("/")[1] || "") !== "enrich";
  if (on && !c) { c = document.createElement("a"); c.id = "jobchip"; c.href = "#/enrich/" + j.route; c.style.cssText = "position:fixed;right:16px;bottom:16px;z-index:40;background:var(--ink);color:var(--bg);padding:8px 14px;border-radius:999px;font-size:13.5px;font-weight:700;text-decoration:none;box-shadow:var(--shadow)"; document.body.appendChild(c); }
  if (c) { if (on) c.textContent = `🤖 Bổ sung AI ${j.done}/${j.total}`; else c.remove(); }
}
function bindEnrich() {
  const sc = $("#escope"); if (sc) sc.onchange = () => { location.hash = "#/enrich/" + sc.value; };
  drawJob(); cloudCompare();
}
async function cloudCompare() {   // so số từ có phần AI: máy này ↔ mây
  const el = $("#ecloud"), C = window.GTHCloud; if (!el || !C || !C.auth || !C.auth()) return;
  el.innerHTML = `<div class="muted" style="font-size:13px"><span class="spin"></span> Đang so với Supabase…</div>`;
  try {
    if (AUTO_READY) await AUTO_READY;
    const tot = await C.docs.count("stvx"), del = await C.docs.count("stvx", true), cloud = tot - del, local = Object.keys(AUTO).length, dirty = (JSON.parse(lget("cloud:xdirty", "[]")) || []).length;
    const okk = cloud === local && !dirty;
    el.innerHTML = `<div class="note ${okk ? "ok" : "warn"}" style="font-size:14px">☁️ Phần AI trên <b>Supabase: ${fmt(cloud)}</b> từ · trên <b>máy này: ${fmt(local)}</b> từ${dirty ? ` · ${dirty} từ đang chờ đẩy lên` : ""}. ${okk ? "Khớp ✓" : `Chưa khớp — <a href="#" data-aa="ecsync">⤵ đồng bộ lại toàn bộ phần AI</a> (đẩy phần máy này có mà mây thiếu, kéo phần mây có mà máy thiếu).`}</div>`;
  } catch (e) { el.innerHTML = `<div class="muted" style="font-size:13px">Không so được với dữ liệu trên mây: ${esc(C.vnErr(e))}</div>`; }
}
document.addEventListener("click", async e => {
  const t = e.target.closest("[data-aa=ecsync]"); if (!t) return; e.preventDefault();
  const C = window.GTHCloud; if (!C) return;
  t.outerHTML = `<span class="spin"></span> đang đồng bộ lại…`;
  try { lput("cloud:pull2:stvx", null); lput("cloud:pull2:stvi", null); await cloudIDB(C, "full"); await cloudIDB(C, "quick"); } catch (er) { toast("Lỗi: " + C.vnErr(er)); }
  cloudCompare();
});
document.addEventListener("click", e => {
  const t = e.target.closest("[data-ea]"); if (!t) return;
  if (t.dataset.ea === "estart") {
    const [, , b, c] = location.hash.split("/"), S = scopeList(b || "all", c), n = Math.max(1, +($("#elim") || {}).value || 1);
    JOB = { words: S.ws.filter(needAI).slice(0, n), img: !!($("#eimg") || {}).checked, route: (b || "all") + (c ? "/" + c : ""), onTick: drawJob, onEnd() { if ((location.hash.split("/")[1] || "") === "enrich") { const h = $("#eprog") ? $("#eprog").innerHTML : ""; route(); if ($("#eprog")) $("#eprog").innerHTML = h; } toast(this.fatal ? "Đã dừng bổ sung AI" : "Bổ sung AI: xong " + this.done + " từ"); } };
    t.disabled = true; const s = $("[data-ea=estop]"); if (s) s.disabled = false;
    (AUTO_READY || Promise.resolve()).then(() => { JOB.words = JOB.words.filter(needAI); runEnrich(JOB); });
  }
  if (t.dataset.ea === "estop" && JOB) { JOB.stop = true; JOB.err = "Đang dừng sau lượt gọi hiện tại…"; drawJob(); t.disabled = true; }
});
async function loadAuto() {
  try { AUTO = Object.assign(await IDB.xall(), AUTO); } catch (e) {}
  if (!Object.keys(AUTO).length) return;
  syncMine(); saveSRS();
  const a = location.hash.split("/")[1] || "";
  if (["", "w", "day", "browse", "mine", "enrich"].includes(a)) route();   // trang ôn / quiz / thêm từ không vẽ lại để khỏi mất thao tác
}

/* ================= ĐỒNG BỘ ĐÁM MÂY phần trong IndexedDB (cloud.js gọi qua window.GTH_CLOUD_HOOKS) =================
   users/{uid}/stvx/{từ} = phần AI tự bổ sung (v = JSON; del = true nếu đã xoá) · users/{uid}/stvi/{từ} = ảnh bạn tự chọn (v = data URL JPEG).
   stv:mine (từ tự thêm) và tiến độ đi theo đồng bộ localStorage chung. Khoá đánh dấu chờ đẩy: cloud:xdirty, cloud:idirty (không đồng bộ). */
const XD = "cloud:xdirty", IDR = "cloud:idirty";
// Đẩy hàng chờ dk (mảng khoá) lên bộ sưu tập coll theo GÓI NHỎ (≤ 100 mục, ≤ ~3 MB) và bỏ từng gói khỏi hàng chờ NGAY khi gói đó lên mây
// (09/12/2026: trước đây gói 400 mục, chỉ dọn hàng chờ khi xong hết → lỗi giữa chừng thì lần thử sau ghi lại từ đầu, đốt hết hạn mức ghi của Firestore).
// valOf(k) → chuỗi v để lưu, null = xoá trên mây, undefined = bỏ qua (không gửi, bỏ khỏi hàng chờ).
async function pushDirty(C, dk, coll, valOf) {
  let ks = []; try { ks = JSON.parse(lget(dk, "[]")); } catch (e) {}
  for (let i = 0; i < ks.length;) {
    const part = [], items = []; let bytes = 0;
    while (i < ks.length && part.length < 100) {
      const k = ks[i], v = await valOf(k), n = (v ? v.length : 0) + 300;
      if (part.length && bytes + n > 3e6) break;
      part.push(k); if (v !== undefined) items.push({ id: k, v: v != null ? v : null }); bytes += n; i++;   // undefined = bỏ khỏi hàng chờ, không gửi gì (17/12/2026)
    }
    await C.docs.push(coll, items);   // lớp STORE của cloud.js (Supabase)
    const done = new Set(part); let now = []; try { now = JSON.parse(lget(dk, "[]")); } catch (e) {}
    lput(dk, JSON.stringify(now.filter(k => !done.has(k))));
  }
}
function markSet(key, k) { markMany(key, [k]); }
function markMany(key, ks) { if (!ks.length) return; let a = []; try { a = JSON.parse(lget(key, "[]")); } catch (e) {} const h = new Set(a); let n = 0; ks.forEach(k => { if (!h.has(k)) { h.add(k); a.push(k); n++; } }); if (n) lput(key, JSON.stringify(a)); }   // thêm nhiều khoá vào hàng chờ, ghi localStorage một lần
const markX = k => markSet(XD, k), markI = k => markSet(IDR, k);
const ownImg = k => !!(MINE[k] && MINE[k].img && MINE[k].img.src === "own");
async function cloudIDB(C, mode) {
  if (!C.auth() || !C.cfg()) return;
  if (AUTO_READY) await AUTO_READY;
  let changed = 0;
  if (mode !== "quick") {
    for (const coll of ["stvx", "stvi"]) {
      // mốc kéo {s, n}; khoá đổi tên “pull2” (02/12/2026) để mọi máy kéo lại TOÀN BỘ một lần sau lỗi phân trang cũ
      const pk = "cloud:pull2:" + coll; let mark = null; try { mark = JSON.parse(lget(pk, "null")); } catch (e) {}
      const full = !mark, seen = new Set();
      const apply = async docs => { const ops = [];   // ghi cả trang vào IndexedDB trong một transaction
        for (const d of docs) {
          const k = d.id; seen.add(k);
          if (coll === "stvx") {
            if (d.del) { if (AUTO[k]) { delete AUTO[k]; ops.push([k, undefined]); changed++; } }
            else { let rec = null; try { rec = JSON.parse(d.v); } catch (e) {} if (rec && (!AUTO[k] || (AUTO[k].at || 0) < (rec.at || 0))) { AUTO[k] = rec; ops.push([k, rec]); changed++; } }
          } else if (d.del) { if (!ownImg(k)) { ops.push([k, undefined]); delete URLC[k]; changed++; } }
          else { try { const nb = await (await fetch(d.v)).blob(), ob = await IDB.get(k).catch(() => null); if (!ob || ob.size !== nb.size || ob.type !== nb.type) { ops.push([k, nb]); delete URLC[k]; changed++; } } catch (e) {} }   // ảnh giống bản đang có (kéo lại do mốc lùi 60 giây) → bỏ qua
        }
        await IDB.batch(coll === "stvx" ? "x" : "img", ops).catch(() => {});
      };
      if (!full) { const r = await C.docs.pull(coll, mark, async (docs, cur) => { await apply(docs); lput(pk, JSON.stringify(cur)); }); if (r.mark) lput(pk, JSON.stringify(r.mark)); continue; }   // lưu mốc sau mỗi trang (+ giờ máy chủ lúc kéo)
      const res = await C.docs.pull(coll, null); await apply(res.docs);
      if (res.mark) lput(pk, JSON.stringify(res.mark));
      if (full) {   // vừa kéo toàn bộ → thứ gì máy này có mà mây chưa có thì đẩy lên (không bao giờ xoá dữ liệu trên máy vì mây thiếu)
        if (coll === "stvx") markMany(XD, Object.keys(AUTO).filter(k => !seen.has(k)));
        else markMany(IDR, Object.keys(MINE).filter(k => ownImg(k) && !seen.has(k)));
      }
    }
  }
  await pushDirty(C, XD, "stvx", k => AUTO[k] ? JSON.stringify(AUTO[k]) : null);
  // 17/12/2026 (🩺 Kiểm tra sổ): thẻ vẫn ghi là ảnh của bạn mà máy mất file → KHÔNG gửi lệnh xoá (trước đây gửi null = xoá luôn ảnh trên mây); lần kéo sau lấy lại
  await pushDirty(C, IDR, "stvi", async k => { let b = null; try { if (ownImg(k)) b = await IDB.get(k); } catch (e) {} return b ? await b2d(b) : ownImg(k) ? undefined : null; });
  if (changed) { syncMine(); saveSRS(); const a = location.hash.split("/")[1] || ""; if (["", "w", "day", "browse", "mine", "enrich"].includes(a)) route(); }
}
(window.GTH_CLOUD_HOOKS = window.GTH_CLOUD_HOOKS || []).push(cloudIDB);

/* ================= 📥 HỘP THƯ ĐẾN từ extension Chrome “Góc tự học — Tra từ” (thư mục extension/) =================
   Extension ghi users/{uid}/inbox/{id} = { w, act: "add" | "due", ctx (câu gặp), url, title, t, ai (JSON kết quả aiPrompt + normAI) }.
   Trang nhận khi mở / đồng bộ đủ / quay lại tab: “add” → thêm vào stv:mine như từ thêm tay (đủ phần AI), “due” → đưa từ vào ôn hôm nay; rồi xoá doc. */
let INBOX_AT = 0;
async function cloudInbox(C, mode) {
  if (!C.auth() || !C.cfg()) return;
  if (mode !== "full" && Date.now() - INBOX_AT < (mode === "vis" ? 3000 : 60000)) return;
  INBOX_AT = Date.now();
  const ds = await C.inbox.list(); if (!ds.length) return;   // [{id, w, act, ctx, url, t, ai, sense}] — lớp STORE của cloud.js
  const its = ds.filter(x => x.w).sort((a, b) => a.t - b.t);
  if (AUTO_READY) await AUTO_READY;
  const r = inboxApply(its);
  await C.inbox.del(ds.map(d => d.id));
  if (r.add || r.due || r.sense) {
    toast("📥 Nhận từ extension: " + [r.add ? r.add + " từ mới" : "", r.sense ? r.sense + " nghĩa mới cho từ đã có" : "", r.due ? r.due + " từ đưa vào ôn hôm nay" : ""].filter(Boolean).join(" · ") + (r.need ? " (" + r.need + " từ chưa có nghĩa → ➕ Thêm từ)" : ""));
    const a = location.hash.split("/")[1] || ""; if (["", "w", "day", "mine", "lich", "add"].includes(a)) route();
  }
}
/* ---------- từ bôi đen chữ IN HOA trên web (21/12/2026, bug 6: thẻ “VERSE”) ----------
   Cả cụm viết hoa (≥ 2 chữ cái, không có chữ thường) → lấy cách viết của AI (ai.lemma / lemma / ai.word) nếu chỉ khác hoa / thường và có chữ thường;
   AI cũng viết hoa hết → viết tắt thật (NASA, CEO), giữ nguyên; không có AI → ≤ 4 chữ cái giữ nguyên (có thể là viết tắt), dài hơn thì viết thường. */
function wCase(w, a, lemma) {
  w = String(w || "").trim(); const L = w.replace(/[^A-Za-z]/g, "");
  if (L.length < 2 || /[a-z]/.test(w)) return w;
  const lw = w.toLowerCase(), cs = [a && a.lemma, lemma, a && a.word].map(x => String(x || "").trim()).filter(x => x && x.toLowerCase() === lw);
  const c = cs.find(x => /[a-z]/.test(x)); if (c) return c;
  if (cs.length) return w;
  return L.length <= 4 ? w : lw;
}
function caseOne(m) {   // sửa tại chỗ một từ tự thêm; true nếu có đổi
  if (!m || !m.w) return false; const w2 = wCase(m.w, m.ai, m.lemma); if (w2 === m.w) return false;
  m.w = w2; if (m.ai && String(m.ai.word || "").toLowerCase() === w2.toLowerCase()) m.ai.word = w2; return true;
}
function mineCaseFix() {   // một lần sau khi mở Sổ (sau lượt đồng bộ đầu): sửa các từ đã nhận trước khi có wCase
  MINE = get("mine", {}); let n = 0;
  for (const k of Object.keys(MINE)) if (caseOne(MINE[k])) { MINE[k].up = Date.now(); n++; }
  if (n) { saveMine(); syncMine(); if (typeof liveRedraw === "function") liveRedraw(); }
  return n;
}
function inboxApply(its) {
  MINE = get("mine", {}); SRS = get("srs", SRS); XS = get("xs", {}); syncMine();   // đọc lại bản mới nhất (vừa đồng bộ xong có thể đã kéo dữ liệu máy khác về)
  let add = 0, due = 0, sense = 0; const need = [];
  for (const it of its) {
    const k = findKey(it.w) || it.w.toLowerCase();
    if (it.act === "sense" && KEY[k]) {   // nghĩa mới (gặp trên web) cho thẻ đã có — không tạo thẻ mới, tiến độ giữ nguyên
      let sn = null; try { sn = JSON.parse(it.sense || "null"); } catch (e) {}
      const v = sn && String(sn.v || "").trim(); if (!v) continue;
      const nv = x => norm(String(x || "")).replace(/^((mot|su|cai|viec|nhung|cac)\s+)+/, "").trim();
      if (KEY[k].s.some(x => nv(x[2]) === nv(v))) continue;
      (XS[k] = XS[k] || []).push({ p: String(sn.p || ""), i: String(sn.i || ""), v, c: it.ctx || "", u: it.url || "", t: it.t }); sense++; continue;
    }
    if (it.act === "due" || (KEY[k] && !KEY[k].mine)) { if (KEY[k]) { dueToday(KEY[k]); due++; } continue; }
    if (MINE[k]) { if (!MINE[k].ctx && it.ctx) { MINE[k].ctx = it.ctx; MINE[k].ref = MINE[k].ref || it.url; } continue; }
    let a = null; try { a = it.ai ? normAI(JSON.parse(it.ai)) : null; } catch (e) {}
    if (a && !(it.ctx || "").trim()) a.context_vi = "";
    const s = a ? a.senses.map(x => [x.pos, x.ipa, x.vi]) : [];
    MINE[k] = { w: it.w, at: it.t, s, ai: a, dict: null, img: null, emoji: (a && a.emoji) || "", ctx: it.ctx || "", ref: it.url || "", tags: [], ok: false, lemma: (a && a.lemma) || "",
      t: rootsFor(it.w, a && a.lemma, a && a.parts), src: "ext" };
    caseOne(MINE[k]);   // bôi đen chữ in hoa (VERSE) → verse
    if (!s.length) need.push({ w: wCase(it.w, a), ctx: it.ctx || "" });
    add++;
  }
  if (sense) put("xs", XS);
  saveMine(); syncMine(); saveSRS();
  if (need.length) { const q = getQ(); need.forEach(x => { if (!q.some(y => y.w.toLowerCase() === x.w.toLowerCase())) q.push(x); }); setQ(q); }
  if (add) lfSoon();   // từ gửi từ extension cũ (≤ 1.5.4) có thể lệch dạng
  return { add, due, sense, need: need.length };
}
(window.GTH_CLOUD_HOOKS = window.GTH_CLOUD_HOOKS || []).push(cloudInbox);
document.addEventListener("visibilitychange", () => { if (!document.hidden && window.GTHCloud && GTHCloud.auth()) cloudInbox(GTHCloud, "vis").catch(() => {}); });

/* ================= 💡 MẸO NHỚ CHI TIẾT (12/12/2026, người dùng yêu cầu) =================
   ai.memo = {v: 2, hook: câu chốt, sound: liên tưởng âm, parts: cấu tạo từ, story: cảnh hình dung, tip: lưu ý / phân biệt}; ai.mnemonic = hook (giữ cho extension, bản cũ).
   Từ đã có phần AI mà chưa có memo v2 → DeepSeek / Gemini viết lại: tự động khi ôn (cả lượt, gộp 8 từ / lần), khi lật thẻ, khi mở trang từ; hàng loạt ở 🤖 Bổ sung AI. */
const MEMO_V = 2, MEMO_BUSY = {};
function normMemo(o) {
  if (!o || typeof o !== "object") return null;
  const s = x => String(x == null ? "" : x).replace(/\s+/g, " ").trim().slice(0, 280);
  const m = { v: MEMO_V, hook: s(o.hook), sound: s(o.sound), parts: s(o.parts), story: s(o.story), tip: s(o.tip) };
  return m.hook || m.story ? m : null;
}
const memoOf = w => { const a = w && w.x && w.x.ai; return a && a.memo && a.memo.v === MEMO_V ? a.memo : null; };
const memoNeed = w => !!(w && w.x && w.x.ai) && !w.preview && !memoOf(w);
function memoHTML(w, badge) {   // phần thân mẹo nhớ (dùng ở mặt sau thẻ ôn + trang từ)
  const m = memoOf(w), a = (w.x && w.x.ai) || {}, b = badge ? ` <span class="aibadge">AI</span>` : "";
  if (!m) return a.mnemonic ? `<div class="mn">💡 ${esc(a.mnemonic)}${b}${MEMO_BUSY[w.k] ? ` <span class="muted mbusy"><span class="spin"></span> đang viết bản chi tiết…</span>` : ""}</div>` : "";
  const rows = [["🔊", "Nghe giống", m.sound], ["🧩", "Cấu tạo", m.parts], ["🎬", "Hình dung", m.story], ["⚠️", "Lưu ý", m.tip]].filter(r => r[2]);
  return `<div class="mnd">${m.hook ? `<div class="mn mhook">💡 <b>${esc(m.hook)}</b>${b}</div>` : ""}${rows.map(([ic, l, t]) => `<div class="mrow"><span class="ml">${ic} ${l}</span><span class="mt">${l === "Hình dung" ? hlWord(t, w) : esc(t)}</span></div>`).join("")}</div>`;
}
function memoSec(w) {   // khối 💡 Mẹo nhớ ở trang từ (có nút viết lại — khung xem nhanh trong lượt ôn ẩn nút này)
  const body = memoHTML(w, false), k = aiKey() && w.x && w.x.ai && !w.preview;
  if (!body && !k) return "";
  const foot = k ? `<div class="rfoot mfoot rdone">${MEMO_BUSY[w.k] ? `<span class="spin"></span> Đang viết mẹo nhớ…` : `Do AI viết · <a href="#" data-memo="one" data-k="${esc(w.k)}">↻ viết lại${memoOf(w) ? "" : " (chi tiết hơn)"}</a>`}</div>` : "";
  return `<div class="sec" style="margin-top:12px"><h3>💡 Mẹo nhớ <span class="aibadge">AI</span></h3>${body || `<div class="muted">Chưa có mẹo nhớ.</div>`}${foot}</div>`;
}
function memoPrompt(ws) {
  return `Bạn giúp người Việt (trình độ khoảng B1) nhớ từ vựng tiếng Anh lâu. Viết MẸO NHỚ CHI TIẾT cho từng từ dưới đây, bám đúng nghĩa đã ghi (nghĩa đầu là chính).
${ws.map((w, i) => `${i + 1}. ${w.w} — ${w.s.map((x, j) => `${j + 1}) ${x[0] ? "[" + x[0] + "] " : ""}${x[2]}`).join(" ").slice(0, 200)}`).join("\n")}
Mỗi mục gồm (viết tiếng Việt, tự nhiên, cụ thể, không sáo rỗng):
- hook: một câu chốt ngắn (≤ 18 chữ) gói gọn cách nhớ, đọc là nhớ nghĩa.
- sound: liên tưởng âm — cách đọc gần giống chữ / cụm tiếng Việt hoặc một từ tiếng Anh quen, rồi nối sang nghĩa (vd crest đọc gần “cờ rét” → lá cờ cắm trên đỉnh núi rét buốt). Chỉ viết khi liên tưởng tự nhiên; gượng ép thì "".
- parts: tách tiền tố / gốc / hậu tố và nghĩa từng phần, rồi ghép ra nghĩa (vd "un (ngược lại) + wind (cuộn) → tháo cuộn → thả lỏng"). CHỈ khi đúng từ nguyên, không chắc thì "". Không bịa.
- story: một cảnh / câu chuyện ngắn 1–2 câu, giàu hình ảnh, có chính từ tiếng Anh đó (viết nguyên dạng tiếng Anh) để gắn nghĩa.
- tip: phân biệt với từ dễ nhầm hoặc một lưu ý dùng (1 câu); không có thì "".
Trả về JSON {"items": [ … ]} đủ ${ws.length} mục đúng thứ tự, mỗi mục dạng {"word":"","hook":"","sound":"","parts":"","story":"","tip":""}.`;
}
const MSCHEMA = { type: "object", properties: { items: { type: "array", items: { type: "object", properties: Object.assign({ word: { type: "string" } }, ...["hook", "sound", "parts", "story", "tip"].map(k => ({ [k]: { type: "string" } }))), required: ["word", "hook", "sound", "parts", "story", "tip"] } } }, required: ["items"] };
async function memoSave(w, memo) {
  const k = w.k, hook = memo.hook || memo.story;
  if (MINE[k] && MINE[k].ai) { MINE[k].ai = Object.assign({}, MINE[k].ai, { memo, mnemonic: hook }); MINE[k].up = Date.now(); saveMine(); w.x = MINE[k]; return true; }
  const o = AUTO[k]; if (!o || !o.ai) return false;
  const rec = Object.assign({}, o, { ai: Object.assign({}, o.ai, { memo, mnemonic: hook }), at: Date.now() });
  try { await IDB.xput(k, rec); } catch (e) { return false; }
  AUTO[k] = rec; markX(k); if (!MINE[k]) w.x = rec; return true;
}
async function memoAsk(ws) {
  const p = memoPrompt(ws), ds = prov() === "deepseek";
  const j = ds ? await dsJSON(p, 340 * ws.length + 300, ws.length) : await gemJSON(p, MSCHEMA, ws.length);
  const items = Array.isArray(j.items) ? j.items : Array.isArray(j) ? j : [];
  let ok = 0;
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], it = items.find(x => x && String(x.word || "").toLowerCase().trim() === w.k) || (items.length === ws.length ? items[i] : null), m = normMemo(it);
    if (m && await memoSave(w, m)) ok++;
  }
  return ok;
}
function memoPaint(w) {   // vẽ lại tại chỗ: mặt sau thẻ đang lật + trang từ / khung xem nhanh
  const c = typeof SES !== "undefined" && SES && SES.q[SES.pos], b = $(".ans .blk.memo");
  if (c && c.w === w && SES.flipped && b) { b.outerHTML = memoBlock(w); hydrateImgs(); }
  const r = $("#peek .peek-word[data-k]"), cur = r ? KEY[r.dataset.k] : enCur();
  if (cur === w) { const s = (r || document).querySelector("#memosec"); if (s) s.innerHTML = memoSec(w); }
}
async function memoOne(w, force) {
  if (!w || MEMO_BUSY[w.k] || !aiKey() || !(w.x && w.x.ai) || (!force && memoOf(w))) return;
  MEMO_BUSY[w.k] = 1; memoPaint(w);
  try { await memoAsk([w]); } catch (e) { if (force) toast("⚠️ Không viết được mẹo nhớ: " + aiErr(e)); }
  delete MEMO_BUSY[w.k]; memoPaint(w);
}
const memoAuto = w => { if (PREF.autoAI !== false && memoNeed(w)) (AUTO_READY || Promise.resolve()).then(() => { if (memoNeed(w)) memoOne(w); }); };
let MJOB = null;
async function memoRun(job, K) {   // K: loại việc (mặc định mẹo nhớ; SUGK = nghĩa gợi ý)
  K = K || { ask: memoAsk, has: memoOf, busy: MEMO_BUSY, paint: memoPaint };   // nhiều từ: gộp 8 từ / lần gọi, DeepSeek 3 luồng
  job.running = true; job.done = job.done || 0; job.fail = 0; job.err = "";
  job.words.forEach(w => K.busy[w.k] = 1);   // giữ chỗ: lật thẻ / mở trang từ không gọi trùng
  const ds = prov() === "deepseek", q = [];
  for (let i = 0; i < job.words.length; i += 8) q.push({ ws: job.words.slice(i, i + 8), tries: 0 });
  job.total = job.words.length; job.onTick && job.onTick();
  async function worker() {
    while (q.length && !job.stop) {
      const b = q.shift(), ws = b.ws.filter(w => !K.has(w) || job.force);
      b.ws.forEach(w => { if (!ws.includes(w)) delete K.busy[w.k]; });
      if (!ws.length) continue;
      try { const n = await K.ask(ws); job.done += n; job.fail += ws.length - n; }
      catch (e) {
        job.err = aiErr(e);
        if (fatalAI(e)) { job.stop = true; job.fatal = true; }
        else if (e.status === 429 && b.tries < 3) { b.tries++; q.unshift(b); await sleep(ds ? 15000 : 60000); }
        else job.fail += ws.length;
      }
      ws.forEach(w => { delete K.busy[w.k]; K.paint(w); });
      job.onTick && job.onTick();
      if (!ds && q.length && !job.stop) await sleep(4500);
    }
  }
  await Promise.all(Array.from({ length: ds ? 3 : 1 }, worker));
  job.words.forEach(w => { if (K.busy[w.k]) { delete K.busy[w.k]; K.paint(w); } });
  job.running = false; job.onTick && job.onTick(); job.onEnd && job.onEnd();
}
async function memoJit(words) {   // đầu lượt ôn: viết sẵn mẹo nhớ chi tiết cho các thẻ của lượt (tối đa 40)
  if (AUTO_READY) await AUTO_READY;
  if (PREF.autoAI === false || !aiKey() || (MJOB && MJOB.running)) return;
  const ws = [...new Set(words)].filter(w => memoNeed(w) && !MEMO_BUSY[w.k]).slice(0, 40); if (!ws.length) return;
  memoRun({ words: ws });
}
function memoEnrichCard(S) {   // khối trên trang 🤖 Bổ sung AI
  const has = S.ws.filter(w => w.x && w.x.ai), need = has.filter(memoNeed), run = MJOB && MJOB.running, k = aiKey();
  const out = 330, inn = 70, c1 = need.length * (inn * DSPRICE.inO + out * DSPRICE.outO) / 1e6, c2 = need.length * (inn * DSPRICE.inP + out * DSPRICE.outP) / 1e6;
  return `<div class="card addbox" id="mcard"><h3 style="margin:0">💡 Mẹo nhớ chi tiết</h3>
    <div class="muted" style="font-size:14px">Mỗi mẹo nhớ gồm: câu chốt, liên tưởng âm, cấu tạo từ, một cảnh để hình dung và lưu ý dễ nhầm. <b>${fmt(has.length - need.length)}</b> / ${fmt(has.length)} từ đã có phần AI đã có bản chi tiết.${prov() === "deepseek" && need.length ? ` Ước tính cho ${fmt(need.length)} từ còn lại: <b>$${c1.toFixed(2)}–$${c2.toFixed(2)}</b>.` : ""}</div>
    ${k ? `<div class="row"><button class="btn acc" data-mj="start" ${run || !need.length ? "disabled" : ""}>▶ Viết lại mẹo nhớ cho ${fmt(need.length)} từ</button><button class="btn ghost" data-mj="stop" ${run ? "" : "disabled"}>⏸ Dừng</button></div>` : ""}
    <div id="mprog">${memoProg()}</div></div>`;
}
function memoProg() {
  const j = MJOB; if (!j || !j.total) return "";
  const pct = Math.round((j.done + j.fail) / j.total * 100);
  return `<div class="qbar" style="margin:6px 0"><i style="width:${pct}%"></i></div><div style="font-size:14px">${j.running ? `<span class="spin"></span> ` : ""}${fmt(j.done)} / ${fmt(j.total)} từ đã có mẹo nhớ mới${j.fail ? ` · ${j.fail} từ lỗi` : ""}${j.err ? ` · ${esc(j.err)}` : ""}${!j.running ? " · xong" : ""}</div>`;
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-memo],[data-mj]"); if (!t) return;
  e.preventDefault(); e.stopPropagation();
  if (t.dataset.memo) { const w = KEY[t.dataset.k]; if (w) memoOne(w, true); return; }
  if (t.dataset.mj === "start") {
    const [, , b, c] = location.hash.split("/"), S = scopeList(b || "all", c);
    MJOB = { words: S.ws.filter(w => memoNeed(w) && !MEMO_BUSY[w.k]), onTick() { const p = $("#mprog"); if (p) p.innerHTML = memoProg(); }, onEnd() { const m = $("#mcard"); if (m && (location.hash.split("/")[1] || "") === "enrich") m.outerHTML = memoEnrichCard(scopeList(b || "all", c)); } };
    t.disabled = true; const s = $("[data-mj=stop]"); if (s) s.disabled = false; memoRun(MJOB);
  }
  if (t.dataset.mj === "stop" && MJOB) { MJOB.stop = true; MJOB.err = "Đang dừng sau lượt gọi hiện tại…"; t.disabled = true; const p = $("#mprog"); if (p) p.innerHTML = memoProg(); }
}, true);

/* ================= 📚 NGHĨA GỢI Ý (12/12/2026, người dùng yêu cầu) =================
   ai.senses = tối đa 4 nghĩa phổ biến {pos, ipa, vi, en?, cefr, ex: câu ví dụ đúng nghĩa đó, exvi: dịch}. Mọi từ có phần AI đều hiện khối này ở trang từ.
   Từ có phần AI mà nghĩa gợi ý chưa có câu ví dụ → AI viết lại (gộp 8 từ / lần): khi mở trang từ / khung xem nhanh, hàng loạt ở 🤖 Bổ sung AI. Gộp với nghĩa AI cũ bằng sugMerge: nghĩa khớp chữ giữ “en” cũ, nghĩa cũ không khớp vẫn giữ (tối đa 4) — sửa lỗi 12/12/2026 làm mất định nghĩa Anh – Anh / bớt nghĩa của từ tự thêm. */
const SUG_BUSY = {};
const sugOf = w => { const a = w && w.x && w.x.ai; return !!(a && Array.isArray(a.senses) && a.senses.length && a.senses.some(s => s.ex)); };
const sugNeed = w => !!(w && w.x && w.x.ai) && !w.preview && !sugOf(w);
function normSenses(list) {
  const str = x => typeof x === "string" ? x.replace(/\s+/g, " ").trim() : "";
  const pos = p => { p = str(p).toLowerCase(); return POSC.includes(p) ? p : POSMAP[p] || ""; };
  return (Array.isArray(list) ? list : []).slice(0, 4).map(s => s && ({ pos: pos(s.pos), ipa: str(s.ipa), vi: str(s.vi).slice(0, 80), en: str(s.en), cefr: str(s.cefr).toUpperCase().slice(0, 2), ex: str(s.ex).slice(0, 200), exvi: str(s.ex_vi || s.exvi).slice(0, 200) })).filter(s => s && s.vi);
}
function sugHTML(w) {
  const a = (w.x && w.x.ai) || {}, ss = (a.senses || []).slice(0, 4);
  const busy = SUG_BUSY[w.k] ? `<div class="muted" style="font-size:13px"><span class="spin"></span> AI đang viết nghĩa gợi ý kèm ví dụ…</div>` : "";
  if (!ss.length) return busy ? `<div class="sec" style="margin-top:12px"><h3>📚 Nghĩa gợi ý <span class="aibadge">AI</span></h3>${busy}</div>` : "";
  const k = aiKey() && !w.preview;
  return `<div class="sec" style="margin-top:12px"><h3>📚 Nghĩa gợi ý <span class="aibadge">AI</span></h3><div class="sugl">${ss.map((s, i) => `<div class="sgi"><span class="sgn">${i + 1}</span><div class="sgb"><div class="sgh">${posTag(s.pos)}${s.ipa ? `<span class="ipa">${esc(s.ipa)}</span> ` : ""}<span class="sgv">${esc(s.vi)}</span>${s.cefr ? ` <span class="sglv">${esc(s.cefr)}</span>` : ""}</div>${s.ex ? `<div class="sgx">${hlWord(s.ex, w)} ${sayBtn(s.ex)}${s.exvi ? `<div class="vi">${esc(s.exvi)}</div>` : ""}</div>` : ""}</div></div>`).join("")}</div>${busy}${k && !SUG_BUSY[w.k] ? `<div class="rfoot rdone">Do AI viết · <a href="#" data-sug="one" data-k="${esc(w.k)}">↻ viết lại${sugOf(w) ? "" : " (thêm ví dụ)"}</a></div>` : ""}</div>`;
}
function sugPrompt(ws) {
  return `Bạn là từ điển Anh – Việt cho người Việt học tiếng Anh (khoảng B1–B2). Viết NGHĨA GỢI Ý cho từng từ dưới đây (sau dấu — là nghĩa người học đã ghi trong sổ).
${ws.map((w, i) => `${i + 1}. ${w.w} — ${w.s.map((x, j) => `${j + 1}) ${x[0] ? "[" + x[0] + "] " : ""}${x[2]}`).join(" ").slice(0, 200)}`).join("\n")}
Mỗi từ: senses = tối đa 4 nghĩa phổ biến nhất, sắp theo độ phổ biến; nghĩa đã ghi trong sổ (nếu đúng) phải có trong danh sách; từ ít nghĩa thì ít mục, không bịa nghĩa hiếm. Mỗi nghĩa:
- pos: mã loại từ n, v, adj, adv, phr (cụm từ), phrv (cụm động từ), idiom, prep, conj, pron, det, excl.
- ipa: phiên âm giọng Mỹ trong /…/ (nghĩa khác cách đọc thì ghi đúng cách đọc của nghĩa đó).
- vi: nghĩa tiếng Việt ngắn gọn (≤ 12 chữ). en: định nghĩa tiếng Anh đơn giản kiểu từ điển cho người học (≤ 15 từ). cefr: A1…C2, không chắc thì "".
- ex: một câu ví dụ tiếng Anh tự nhiên, ngắn (≤ 14 từ), dùng ĐÚNG nghĩa này; ex_vi: dịch câu đó.
Trả về JSON {"items": [ … ]} đủ ${ws.length} mục đúng thứ tự, mỗi mục dạng {"word":"","senses":[{"pos":"n","ipa":"/…/","vi":"","en":"","cefr":"","ex":"","ex_vi":""}]}.`;
}
const SSCHEMA = { type: "object", properties: { items: { type: "array", items: { type: "object", properties: { word: { type: "string" }, senses: { type: "array", items: { type: "object", properties: Object.assign({ pos: { type: "string", enum: POSC } }, ...["ipa", "vi", "en", "cefr", "ex", "ex_vi"].map(k => ({ [k]: { type: "string" } }))), required: ["pos", "ipa", "vi", "en", "cefr", "ex", "ex_vi"] } } }, required: ["word", "senses"] } } }, required: ["items"] };
function sugMerge(old, ss) {   // 12/12/2026 (sửa lỗi): gộp nghĩa gợi ý mới với nghĩa AI cũ — không làm mất nghĩa / định nghĩa Anh – Anh cũ
  old = (Array.isArray(old) ? old : []).filter(o => o && o.vi); const used = new Set();
  const out = ss.map(s => {
    const t = vtok(s.vi); let bi = -1, bn = 0;
    old.forEach((o, i) => { if (used.has(i) || (s.pos && o.pos && s.pos !== o.pos)) return; const u = vtok(o.vi); let n = 0; u.forEach(x => { if (t.has(x)) n++; }); if (n > bn && n >= Math.max(1, Math.ceil(Math.min(t.size, u.size) / 2))) { bn = n; bi = i; } });
    if (bi < 0) return s; used.add(bi); const o = old[bi];
    return Object.assign({}, s, { en: s.en || o.en || "", ipa: s.ipa || o.ipa || "", cefr: s.cefr || o.cefr || "" });
  });
  old.forEach((o, i) => { if (!used.has(i) && out.length < 4) out.push(o); });   // AI trả ít nghĩa hơn → giữ nghĩa cũ chưa khớp
  return out;
}
async function sugSave(w, ss) {
  const k = w.k, keep = old => sugMerge(old, ss);
  if (MINE[k] && MINE[k].ai) { MINE[k].ai = Object.assign({}, MINE[k].ai, { senses: keep(MINE[k].ai.senses) }); MINE[k].up = Date.now(); saveMine(); w.x = MINE[k]; aiFill(w); return true; }
  const o = AUTO[k]; if (!o || !o.ai) return false;
  const rec = Object.assign({}, o, { ai: Object.assign({}, o.ai, { senses: keep(o.ai.senses) }), at: Date.now() });
  try { await IDB.xput(k, rec); } catch (e) { return false; }
  AUTO[k] = rec; markX(k); if (!MINE[k]) { w.x = rec; aiFill(w); } return true;
}
async function sugAsk(ws) {
  const p = sugPrompt(ws), ds = prov() === "deepseek";
  const j = ds ? await dsJSON(p, 520 * ws.length + 300, ws.length) : await gemJSON(p, SSCHEMA, ws.length);
  const items = Array.isArray(j.items) ? j.items : Array.isArray(j) ? j : [];
  let ok = 0;
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i], it = items.find(x => x && String(x.word || "").toLowerCase().trim() === w.k) || (items.length === ws.length ? items[i] : null), ss = normSenses(it && it.senses);
    if (ss.length && await sugSave(w, ss)) ok++;
  }
  return ok;
}
function sugPaint(w) {
  const r = $("#peek .peek-word[data-k]"), cur = r ? KEY[r.dataset.k] : enCur();
  if (cur === w) { const s = (r || document).querySelector("#sugsec"); if (s) s.innerHTML = sugHTML(w); }
}
async function sugOne(w, force) {
  if (!w || SUG_BUSY[w.k] || !aiKey() || !(w.x && w.x.ai) || (!force && sugOf(w))) return;
  SUG_BUSY[w.k] = 1; sugPaint(w);
  try { await sugAsk([w]); } catch (e) { if (force) toast("⚠️ Không viết được nghĩa gợi ý: " + aiErr(e)); }
  delete SUG_BUSY[w.k]; sugPaint(w);
}
const sugAuto = w => { if (PREF.autoAI !== false && sugNeed(w)) (AUTO_READY || Promise.resolve()).then(() => { if (sugNeed(w)) sugOne(w); }); };
const SUGK = { ask: sugAsk, has: sugOf, busy: SUG_BUSY, paint: sugPaint };
let SJOB = null;
function sugEnrichCard(S) {
  const has = S.ws.filter(w => w.x && w.x.ai), need = has.filter(sugNeed), run = SJOB && SJOB.running, k = aiKey();
  const c1 = need.length * (70 * DSPRICE.inO + 400 * DSPRICE.outO) / 1e6, c2 = need.length * (70 * DSPRICE.inP + 400 * DSPRICE.outP) / 1e6;
  return `<div class="card addbox" id="scard"><h3 style="margin:0">📚 Nghĩa gợi ý kèm ví dụ</h3>
    <div class="muted" style="font-size:14px">Tối đa 4 nghĩa phổ biến, mỗi nghĩa có nhãn từ loại, phiên âm và một câu ví dụ. <b>${fmt(has.length - need.length)}</b> / ${fmt(has.length)} từ đã có phần AI đã có bản mới.${prov() === "deepseek" && need.length ? ` Ước tính cho ${fmt(need.length)} từ còn lại: <b>$${c1.toFixed(2)}–$${c2.toFixed(2)}</b>.` : ""}</div>
    ${k ? `<div class="row"><button class="btn acc" data-sj="start" ${run || !need.length ? "disabled" : ""}>▶ Viết nghĩa gợi ý cho ${fmt(need.length)} từ</button><button class="btn ghost" data-sj="stop" ${run ? "" : "disabled"}>⏸ Dừng</button></div>` : ""}
    <div id="sprog">${sugProg()}</div></div>`;
}
function sugProg() {
  const j = SJOB; if (!j || !j.total) return "";
  const pct = Math.round((j.done + j.fail) / j.total * 100);
  return `<div class="qbar" style="margin:6px 0"><i style="width:${pct}%"></i></div><div style="font-size:14px">${j.running ? `<span class="spin"></span> ` : ""}${fmt(j.done)} / ${fmt(j.total)} từ đã có nghĩa gợi ý mới${j.fail ? ` · ${j.fail} từ lỗi` : ""}${j.err ? ` · ${esc(j.err)}` : ""}${!j.running ? " · xong" : ""}</div>`;
}
document.addEventListener("click", e => {
  const t = e.target.closest("[data-sug],[data-sj]"); if (!t) return;
  e.preventDefault(); e.stopPropagation();
  if (t.dataset.sug) { const w = KEY[t.dataset.k]; if (w) sugOne(w, true); return; }
  if (t.dataset.sj === "start") {
    const [, , b, c] = location.hash.split("/"), S = scopeList(b || "all", c);
    SJOB = { words: S.ws.filter(w => sugNeed(w) && !SUG_BUSY[w.k]), onTick() { const p = $("#sprog"); if (p) p.innerHTML = sugProg(); }, onEnd() { const m = $("#scard"); if (m && (location.hash.split("/")[1] || "") === "enrich") m.outerHTML = sugEnrichCard(scopeList(b || "all", c)); } };
    t.disabled = true; const s = $("[data-sj=stop]"); if (s) s.disabled = false; memoRun(SJOB, SUGK);
  }
  if (t.dataset.sj === "stop" && SJOB) { SJOB.stop = true; SJOB.err = "Đang dừng sau lượt gọi hiện tại…"; t.disabled = true; const p = $("#sprog"); if (p) p.innerHTML = sugProg(); }
}, true);

/* ================= XEM NHANH (không rời lượt ôn) ================= */
function peek(html) {
  closePeek();
  const d = document.createElement("div"); d.id = "peek"; d.className = "peek";
  d.innerHTML = `<div class="peek-in card" role="dialog" aria-modal="true"><button class="x peek-x" data-peekclose title="Đóng (Esc)">✕</button><div class="peek-sc">${html}</div></div>`;   // 12/12/2026: cuộn ở lớp trong → thanh cuộn không làm vuông 2 góc phải
  document.body.appendChild(d); document.body.classList.add("peeking"); hydrateImgs();
}
function closePeek() { const d = $("#peek"); if (d) d.remove(); document.body.classList.remove("peeking"); }
window.addEventListener("hashchange", closePeek);   // 12/12/2026: bấm link trong khung xem nhanh sang trang khác (vd ✏️ Sửa / kiểm tra phần AI) → đóng khung
function peekRoot(m, i) {
  const it = D.items[m + "-" + i]; if (!it) return;
  const ws = WORDS.filter(w => w.t.some(([a, b]) => a == m && b == i));
  peek(`<div class="kicker">🧬 Gốc từ · bài ${m}</div><h2 style="font-size:30px;margin:.1em 0">${esc(it[0])}</h2><p style="font-size:17px;margin:.2em 0">${esc(it[1])}</p><p class="muted" style="margin-top:0">${esc(it[2] || "")}</p>
    <div class="kicker" style="margin-top:12px">${ws.length} từ trong sổ có gốc này</div>
    <div class="peek-list">${ws.slice(0, 60).map(w => `<a href="#/w/${encodeURIComponent(w.k)}" data-peekw="${esc(w.k)}"><b>${esc(w.w)}</b> <span class="muted">${esc(w.s.map(s => s[2]).join("; ").slice(0, 70))}</span></a>`).join("")}</div>
    <div class="row" style="margin-top:12px"><a class="btn ghost sm" href="${GT}#/m/${m}/${i}" target="_blank" rel="noopener">Mở bài trong khoá Gốc từ ↗</a><button class="btn sm" data-peekclose>Quay lại ôn tập</button></div>`);
}
document.addEventListener("click", e => {
  if (e.target.closest("[data-peekclose]") || e.target.id === "peek") { e.preventDefault(); closePeek(); return; }
  const inSrs = (location.hash.split("/")[1] || "") === "srs" || e.target.closest("#peek");
  if (!inSrs) return;
  const rt = e.target.closest("a.rt");
  if (rt) { const m = (rt.getAttribute("href") || "").match(/#\/m\/(\d+)\/(\d+)/); if (m) { e.preventDefault(); e.stopPropagation(); peekRoot(+m[1], +m[2]); } return; }
  const pw = e.target.closest("[data-peekw]");
  if (pw && KEY[pw.dataset.peekw]) { e.preventDefault(); e.stopPropagation(); peek(viewWord(pw.dataset.peekw).replace(/^<div class="view([^"]*)">/, (m, c) => `<div class="peek-word${c}" data-k="${esc(pw.dataset.peekw)}">`)); sugAuto(KEY[pw.dataset.peekw]); }
}, true);   // capture: thẻ gốc từ có onclick stopPropagation

/* ================= 📅 LỊCH ÔN — từ đã học + còn bao lâu tới lần ôn ================= */
function viewLich() {
  const t = today(), ws = WORDS.filter(w => SRS[w.k]).sort((a, b) => SRS[a.k].d - SRS[b.k].d || a.k.localeCompare(b.k));
  const due = ws.filter(isDue).length, known = ws.filter(w => st(w) === "k").length;
  const G = [["⏰ Quá hạn", w => SRS[w.k].d < t], ["🔁 Hôm nay", w => SRS[w.k].d === t], ["Ngày mai", w => SRS[w.k].d === t + 1], ["2 – 7 ngày tới", w => SRS[w.k].d > t + 1 && SRS[w.k].d <= t + 7], ["8 – 30 ngày tới", w => SRS[w.k].d > t + 7 && SRS[w.k].d <= t + 30], ["Hơn 30 ngày nữa", w => SRS[w.k].d > t + 30]];
  const fc = Array.from({ length: 14 }, (_, i) => ws.filter(w => i === 0 ? SRS[w.k].d <= t : SRS[w.k].d === t + i).length), mx = Math.max(1, ...fc);
  const row = w => { const r = SRS[w.k]; return `<a class="lrow" href="#/w/${encodeURIComponent(w.k)}"><span class="lw">${esc(w.w)}</span><span class="lm">${esc(w.s.map(s => s[2]).join("; "))}</span><span class="ld ${isDue(w) ? "due" : ""}" title="Lần ôn tới: ${dayDate(r.d)}">${r.t ? "⏱ " + inDays(r.d, r.t) : inDays(r.d) + " · " + dayDate(r.d)}</span><span class="li" title="Khoảng cách hiện tại giữa hai lần ôn">chu kỳ ${r.i ? ivLabel(r.i) : r.h ? r.h + " tiếng" : "mới học"}${r.l ? ` · 😵 ${r.l}` : ""}</span></a>`; };
  return `<div class="view lich"><div class="kicker">📅 Lịch ôn</div><h1 style="font-size:32px;margin-bottom:4px">Từ đã học & lần ôn tới</h1>
  <div class="row" style="gap:22px;margin:8px 0 14px"><div><b class="big">${fmt(ws.length)}</b><div class="muted">từ đã học</div></div><div><b class="big" style="color:var(--ok)">${fmt(known)}</b><div class="muted">đã thuộc (chu kỳ ≥ 21 ngày)</div></div><div><b class="big" style="color:var(--acc2)">${fmt(due)}</b><div class="muted">cần ôn ngay</div></div>
    <div style="margin-left:auto">${due ? `<a class="btn acc" href="#/batdau">▶ Ôn ngay</a>` : ""}</div></div>
  ${ws.length ? `<div class="card fcast"><div class="kicker">Số thẻ đến hạn 14 ngày tới</div><div class="bars">${fc.map((n, i) => `<div class="bc" title="${i ? dayDate(t + i) : "Hôm nay (kể cả quá hạn)"}: ${n} thẻ"><span>${n || ""}</span><i style="height:${n / mx * 100}%"></i><small>${i === 0 ? "Nay" : i === 1 ? "Mai" : dayDate(t + i)}</small></div>`).join("")}</div></div>
  ${G.map(([lb, f], gi) => { const g = ws.filter(f); if (!g.length) return ""; return `<details class="lgrp" ${gi < 3 ? "open" : ""}><summary><b>${lb}</b> <span class="muted">${fmt(g.length)} từ</span></summary>${g.slice(0, 150).map(row).join("")}${g.length > 150 ? `<a class="btn ghost sm" style="margin:8px 0" href="#/mine" data-lichall>Xem cả ${fmt(g.length)} từ ở 📚 Từ của tôi →</a>` : ""}</details>`; }).join("")}`
    : `<div class="card done-card"><div style="font-size:48px">🌱</div><p class="muted">Chưa học từ nào. Bắt đầu một lượt ôn để từ xuất hiện ở đây.</p><a class="btn acc" href="#/srs">▶ Ôn một lượt</a></div>`}</div>`;
}
document.addEventListener("click", e => { if (e.target.closest("[data-lichall]")) { LIB = Object.assign({}, LIBDEF, { st: "hoc", sort: "due", view: "list" }); saveLib(); } });

/* ================= sự kiện ================= */
let DELARM = "";
document.addEventListener("click", e => {
  const t = e.target.closest("[data-aa]"); if (!t) return;
  const a = t.dataset.aa;
  if (t.tagName === "A") e.preventDefault();
  if (a === "look") goLook();
  else if (a === "tab") { sessionStorage.setItem("stvAddTab", t.dataset.v); route(); }
  else if (a === "ptr") parTranslate();
  else if (a === "ptok") { const w = t.dataset.t; PSEL.has(w) ? PSEL.delete(w) : PSEL.add(w); drawTok(); }
  else if (a === "pgo") { const ss = sentences(PASTE), rq = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");   // câu gặp: khớp đúng chữ, không thấy thì khớp dạng chia (cease → ceases, keep on → kept on)
    const find = w => ss.find(s => new RegExp("\\b" + rq(w) + "\\b", "i").test(s)) || ss.find(s => new RegExp("\\b" + w.split(" ").map(p => rq(p.length > 3 ? p.replace(/(e|y)$/i, "") : p) + "[a-z'’]*").join("\\s+"), "i").test(s)) || "";
    const q = [...PSEL].map(w => ({ w, ctx: find(w).slice(0, 300) })); setQ(q); PSEL.clear(); location.hash = "#/add/" + encodeURIComponent(q[0].w); }
  else if (a === "qclear") { setQ([]); route(); }
  else if (a === "audio") { const au = new Audio(t.dataset.u); au.play().catch(() => speak(t.dataset.w)); }
  else if (a === "prov") { lput(AIP, t.dataset.v === "deepseek" ? "deepseek" : null); route(); return; }
  else if (!ED && !["del", "mexp", "kshow", "ksave", "kdel"].includes(a)) return;
  if (a === "airetry") { readForm(); runAI(ED); }
  else if (a === "manual") { readForm(); ED.manual = true; drawEd(); $("#mprompt") && $("#mprompt").scrollIntoView({ block: "center", behavior: "smooth" }); }
  else if (a === "mcopy") copyText($("#mprompt").value);
  else if (a === "mclose") { readForm(); ED.manual = false; drawEd(); }
  else if (a === "muse") { try { readForm(); applyAI(ED, normAI(parseAIText($("#mpaste").value))); ED.manual = false; ED.st.ai = "ok"; GEMLAST = ""; drawEd(true); toast("Đã dùng kết quả"); } catch (x) { toast("Chưa đọc được JSON: " + x.message); } }
  else if (a === "sadd") { readForm(); ED.s.push(["", (ED.dict && ED.dict.ipa) || "", ""]); drawEd(); const r = $$("#srows .srow input.vi"); r.length && r[r.length - 1].focus(); }
  else if (a === "sdel") { readForm(); ED.s.splice(+t.dataset.i, 1); drawEd(true); }
  else if (a === "psearch") { readForm(); searchPics(ED); }
  else if (a === "pick") { readForm(); const p = ED.pics[+t.dataset.i]; ED.img = Object.assign({}, p); ED.blob = null; drawEd(); }
  else if (a === "unpick") { readForm(); ED.img = null; ED.blob = null; drawEd(); }
  else if (a === "skip") { const q = getQ(), qi = q.findIndex(x => x.w.toLowerCase() === ED.k); ED = null; location.hash = qi >= 0 && qi < q.length - 1 ? "#/add/" + encodeURIComponent(q[qi + 1].w) : "#/mine"; }
  else if (a === "save") saveED();
  else if (a === "del") {
    const k = t.dataset.k;
    if (DELARM !== k) { DELARM = k; t.textContent = "Bấm lần nữa để xoá"; t.style.borderColor = "var(--bad)"; setTimeout(() => { if (DELARM === k) DELARM = ""; }, 4000); return; }
    DELARM = ""; const wasMine = KEY[k] && KEY[k].mine, m = MINE[k] || AUTO[k];
    if (m && m.img && m.img.idb) IDB.del(k).catch(() => {});
    const hadOwn = ownImg(k);
    if (MINE[k]) { delete MINE[k]; saveMine(); } else if (AUTO[k]) { delete AUTO[k]; IDB.xdel(k).catch(() => {}); markX(k); }
    if (hadOwn) markI(k);
    if (wasMine) delete SRS[k]; syncMine(); saveSRS();
    toast(wasMine ? "Đã xoá từ" : "Đã xoá phần bổ sung"); location.hash = wasMine ? "#/mine" : "#/w/" + encodeURIComponent(k); if (!wasMine) route();
  }
  else if (a === "mexp") exportMine();
  else if (a === "kshow") { const i = $("#kin"); i.type = i.type === "password" ? "text" : "password"; }
  else if (a === "ksave") testKey();
  else if (a === "kdel") { if (prov() === "deepseek") { lput(DSK, null); lput(DSMS, null); lput(DSM, null); } else { lput(AIK, null); lput(AIMS, null); lput(AIM, null); } toast("Đã xoá key khỏi máy này"); route(); }
});
document.addEventListener("input", e => { if (ED && e.target.closest && e.target.closest("#srows") && e.target.dataset.f === "2") { const b = $("[data-aa=save]"); if (b && !ED.base) { readForm(); b.disabled = !ED.s.some(s => (s[2] || "").trim()); } } });
document.addEventListener("click", e => { const t = e.target.closest("a[data-tag]"); if (t) { MF.tag = t.dataset.tag; } }, true);

/* ================= 14/12/2026: thẻ lệch dạng từ extension ≤ 1.5.4 =================
   Bôi đen DẠNG CHIA (mediating, awaits, formalities…) → thẻ mang tên dạng gốc (mediate) nhưng phần AI là của dạng chia
   (ví dụ, collocation, nghĩa, IPA theo -ing). lfNeed nhận ra: ai.word khác tên thẻ mà lemma = tên thẻ. lfRun nhờ AI viết lại
   phần AI theo tên thẻ — giữ câu gặp + nghĩa trong câu (context_vi), mẹo nhớ, tiến độ ôn, nghĩa / emoji người dùng đã sửa.
   Chạy khi mở Sổ và sau khi nhận hộp thư (máy còn extension cũ vẫn gửi kiểu cũ); tôn trọng “tự bổ sung AI” (PREF.autoAI). */
const LF_BUSY = {};
function lfNeed(k) {
  const m = MINE[k], a = m && m.ai; if (!a || !a.word) return false;
  const aw = String(a.word).toLowerCase().trim(), lm = String(a.lemma || m.lemma || "").toLowerCase().trim();
  return aw !== k && lm === k;
}
const lfS = a => (a && Array.isArray(a.senses) ? a.senses : []).map(x => [x.pos || "", x.ipa || "", x.vi || ""]);
async function lfFix(k) {
  const m0 = MINE[k]; if (!m0 || LF_BUSY[k]) return false;
  LF_BUSY[k] = 1;
  try {
    const r = normAI(await aiJSON(aiPrompt(m0.w, ""), AISCHEMA, m0.w, ""));
    const m = MINE[k]; if (!m || !lfNeed(k) || !r.found || !r.senses.length) return false;   // trong lúc chờ AI: thẻ bị xoá / máy khác đã sửa
    const old = m.ai, nv = x => norm(String(x || "")).trim(), oldV = new Set(lfS(old).map(x => nv(x[2]))), oldI = new Set(lfS(old).map(x => x[1]).filter(Boolean));
    const a = Object.assign({}, r, { word: m.w, context_vi: old.context_vi || "", lf: Date.now() });
    if (old.memo) { a.memo = old.memo; a.mnemonic = old.mnemonic || a.mnemonic; }   // mẹo nhớ do Sổ viết theo tên thẻ → giữ
    const ns = lfS(a), ipa0 = (ns[0] || [])[1] || "";
    const ai_ = (m.s || []).every(x => oldV.has(nv(x[2])));   // mọi nghĩa trong thẻ đều là nghĩa AI cũ → người dùng chưa sửa → thay bằng nghĩa mới
    m.s = ai_ ? ns : (m.s || []).map(x => oldI.has(x[1]) ? [x[0], ipa0, ...x.slice(2)] : x);   // đã sửa → giữ nghĩa, chỉ thay IPA của dạng chia
    if (!m.emoji || m.emoji === old.emoji) m.emoji = a.emoji || m.emoji;
    m.ai = a; m.lemma = a.lemma || k; m.t = rootsFor(m.w, m.lemma, a.parts); m.up = Date.now();
    saveMine(); syncMine();
    return true;
  } catch (e) { console.warn("lfFix", k, e); return false; }
  finally { delete LF_BUSY[k]; }
}
let LF_T = 0, LF_RUN = false;
function lfSoon(ms) { clearTimeout(LF_T); LF_T = setTimeout(lfRun, ms == null ? 1500 : ms); }
async function lfRun() {
  if (LF_RUN || !aiKey() || PREF.autoAI === false) return;
  const ks = Object.keys(MINE).filter(lfNeed); if (!ks.length) return;
  LF_RUN = true; let n = 0;
  try { for (const k of ks) if (await lfFix(k)) n++; } finally { LF_RUN = false; }
  if (!n) return;
  toast(`🔧 Đã viết lại phần AI theo dạng gốc cho ${n} từ (${ks.slice(0, 3).join(", ")}${ks.length > 3 ? "…" : ""})`);
  if (typeof liveRedraw === "function") liveRedraw(); else route();
}

/* ================= khởi động ================= */
AUTO_READY = loadAuto(); EN_READY = loadEn(); REL_READY = loadRel(); saveSRS(); route();
lfSoon(4000);   // sau lần kéo dữ liệu đầu tiên của đồng bộ mây
setTimeout(mineCaseFix, 4500);   // từ in hoa nhận trước 21/12 (VERSE)
