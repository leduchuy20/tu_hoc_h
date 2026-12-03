/* Logic nền của extension (chạy trong service worker bg.js qua importScripts, cần gen.js nạp trước).
   - Đăng nhập Firebase (cùng tài khoản ☁️ của Góc tự học), tự làm mới token.
   - Lấy API key AI đã đồng bộ (users/{uid}/kv/aikey:*), trạng thái từ trong sổ (stv:mine, stv:srs).
   - Tra từ bằng ĐÚNG câu lệnh của trang ➕ Thêm từ (aiPrompt / normAI trong gen.js) hoặc dịch đoạn văn.
   - “Thêm vào sổ” = ghi users/{uid}/inbox/{id}; Sổ từ vựng đọc hộp thư này khi mở / quay lại tab rồi xoá.
   Lưu trong chrome.storage.local: auth, keys (key nhập tay hoặc lấy từ mây), nb (trạng thái sổ), opt (cài đặt), stat, dev (chỉ dùng khi test). */
const ST = {
  get: k => new Promise(r => chrome.storage.local.get(k, o => r(o[k]))),
  set: (k, v) => new Promise(r => chrome.storage.local.set({ [k]: v }, r)),
  del: k => new Promise(r => chrome.storage.local.remove(k, r))
};
const OPTDEF = { btn: true, dbl: false, pages: "" };
async function opt() { return Object.assign({}, OPTDEF, (await ST.get("opt")) || {}); }
async function url(u) {   // test: chrome.storage.local.dev = { "https://api.deepseek.com/": "http://localhost:8799/ds/", … }
  const d = await ST.get("dev"); if (d) for (const k of Object.keys(d)) if (u.startsWith(k)) return d[k] + u.slice(k.length);
  return u;
}
function E(m, st, code) { const e = new Error(m); e.status = st; e.code = code; return e; }
async function req(u, o) {
  let r; try { r = await fetch(await url(u), o); } catch (e) { throw E("Không kết nối được mạng", 0, "NET"); }
  let j = null; try { j = await r.json(); } catch (e) {}
  if (Array.isArray(j) && j[0] && j[0].error) j = j[0];
  if (!r.ok) { const er = (j && j.error) || {}; throw E(typeof er === "string" ? er : er.message || "HTTP " + r.status, r.status, er.status || er.message); }
  return j;
}
function vnErr(e) {
  const m = String((e && [e.code, e.message].filter(Boolean).join(" ")) || e);
  if (/INVALID_LOGIN|INVALID_PASSWORD|EMAIL_NOT_FOUND|INVALID_EMAIL/.test(m)) return "Sai email hoặc mật khẩu.";
  if (/TOO_MANY/.test(m)) return "Thử sai quá nhiều lần — đợi vài phút rồi thử lại.";
  if (/NET/.test(m)) return "Không kết nối được mạng.";
  if (/PERMISSION_DENIED/.test(m)) return "Firebase từ chối quyền (kiểm tra Rules của Firestore).";
  if (e && e.status === 401) return "API key AI không đúng hoặc đã bị thu hồi.";
  if (e && e.status === 402) return "Tài khoản DeepSeek hết tiền — nạp thêm ở platform.deepseek.com.";
  if (e && e.status === 429) return "AI đang quá tải / hết lượt — thử lại sau ít phút.";
  return (e && e.message) || m;
}

/* ---------- Firebase ---------- */
const FB = () => GTH_CFG.fb;
async function signIn(email, pw) {
  if (!FB()) throw E("Bản extension này chưa có cấu hình Firebase");
  const j = await req("https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=" + encodeURIComponent(FB().apiKey),
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password: pw, returnSecureToken: true }) });
  const a = { uid: j.localId, email: j.email, tok: j.idToken, ref: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 - 120000 };
  await ST.set("auth", a); await ST.del("nb");
  await refreshCloud(true).catch(() => {});
  return a;
}
async function signOut() { await ST.del("auth"); await ST.del("nb"); const k = (await ST.get("keys")) || {}; if (k.from === "cloud") await ST.del("keys"); }
async function token() {
  const a = await ST.get("auth"); if (!a) throw E("Chưa đăng nhập", 401, "NOAUTH");
  if (Date.now() < a.exp) return a;
  const j = await req("https://securetoken.googleapis.com/v1/token?key=" + encodeURIComponent(FB().apiKey),
    { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(a.ref) });
  a.tok = j.id_token; a.ref = j.refresh_token || a.ref; a.exp = Date.now() + (+j.expires_in || 3600) * 1000 - 120000;
  await ST.set("auth", a); return a;
}
const did = k => String(k).replace(/[^A-Za-z0-9_.-]/g, c => "~" + ("000" + c.charCodeAt(0).toString(16)).slice(-4));
const docs = () => "projects/" + FB().projectId + "/databases/(default)/documents";
async function fs(path, o = {}) { const a = await token(); return req("https://firestore.googleapis.com/v1/" + path, Object.assign({}, o, { headers: { "Authorization": "Bearer " + a.tok, "Content-Type": "application/json" } })); }
const unF = f => { const o = {}; Object.keys(f || {}).forEach(k => { const v = f[k]; o[k] = "stringValue" in v ? v.stringValue : "integerValue" in v ? +v.integerValue : "booleanValue" in v ? v.booleanValue : null; }); return o; };
async function kv(uid, k) {   // một khoá localStorage đã đồng bộ (gộp các phần @1, @2…); không có → null
  const base = docs() + "/users/" + uid + "/kv/" + did(k);
  let d; try { d = await fs(base); } catch (e) { if (e.status === 404) return null; throw e; }
  const f = unF(d.fields); let v = f.v || "";
  for (let i = 1; i < (f.n || 1); i++) v += unF((await fs(base + "@" + i)).fields).v || "";
  return v;
}
// Lấy key AI (nếu không nhập tay) + danh sách từ của tôi + trạng thái SRS. force = bỏ qua hạn 15 phút.
async function refreshCloud(force) {
  const a = await ST.get("auth"); if (!a) return null;
  const nb = await ST.get("nb"); if (!force && nb && Date.now() - nb.at < 15 * 60000) return nb;
  const keys = (await ST.get("keys")) || {};
  if (keys.from !== "manual") {
    const [p, ds, dm, g, gm] = await Promise.all(["aikey:provider", "aikey:deepseek", "aikey:dsmodel", "aikey:gemini", "aikey:model"].map(k => kv(a.uid, k)));
    await ST.set("keys", { from: "cloud", provider: p === "deepseek" ? "deepseek" : g && !ds ? "gemini" : ds ? "deepseek" : "gemini", deepseek: ds || "", dsmodel: dm || "", gemini: g || "", gmodel: gm || "", at: Date.now() });
  }
  let mine = {}, srs = {};
  try { mine = JSON.parse((await kv(a.uid, "stv:mine")) || "{}"); } catch (e) {}
  try { srs = JSON.parse((await kv(a.uid, "stv:srs")) || "{}"); } catch (e) {}
  const out = { at: Date.now(), mine: {}, srs: {} };
  Object.keys(mine).forEach(k => { const m = mine[k] || {}; out.mine[k] = ((m.s || []).map(s => s[2]).filter(Boolean).join("; ") || (m.ai && m.ai.senses || []).map(s => s.vi).join("; ")).slice(0, 90); });
  Object.keys(srs).forEach(k => { const s = srs[k]; if (s) out.srs[k] = [s.i || 0, s.l || 0]; });
  await ST.set("nb", out); return out;
}
function forms(w) {   // các dạng có thể là gốc của từ đang bôi đen (để tìm trong sổ)
  w = w.toLowerCase().trim(); const f = [w];
  const add = x => { if (x && x.length > 1 && !f.includes(x)) f.push(x); };
  add(w.replace(/ies$/, "y")); add(w.replace(/ied$/, "y")); add(w.replace(/es$/, "")); add(w.replace(/s$/, "")); add(w.replace(/'s$/, ""));
  add(w.replace(/ed$/, "")); add(w.replace(/ed$/, "e")); add(w.replace(/d$/, "")); add(w.replace(/ing$/, "")); add(w.replace(/ing$/, "e"));
  add(w.replace(/([bdfgklmnprtvz])\1(ed|ing)$/, "$1")); add(w.replace(/er$/, "")); add(w.replace(/est$/, "")); add(w.replace(/ly$/, ""));
  return f;
}
// Từ (hoặc dạng gốc của nó) đã có trong sổ chưa: { k, w, vi, st: "n" chưa học | "l" đang học | "k" đã thuộc, mine, l: số lần quên }
async function status(w, lemma) {
  const nb = (await ST.get("nb")) || { mine: {}, srs: {} };
  for (const k of [...(lemma ? forms(lemma) : []), ...forms(w)]) {
    const base = GTH_WORDS[k], mi = nb.mine[k];
    if (base !== undefined || mi !== undefined) { const s = nb.srs[k]; return { k, vi: mi || base || "", mine: mi !== undefined, st: !s ? "n" : s[0] >= 21 ? "k" : "l", l: s ? s[1] : 0, synced: !!nb.at }; }
  }
  return null;
}

/* ---------- AI ---------- */
async function keys() { return (await ST.get("keys")) || {}; }
async function dsJSON(prompt, maxTok, sys) {
  const K = await keys(); if (!K.deepseek) throw E("NOKEY", 0, "NOKEY");
  let ms = [K.dsmodel, "deepseek-flash", "deepseek-chat"].filter((x, i, a) => x && a.indexOf(x) === i), last;
  for (const m of ms.slice(0, 2)) for (const think of [false, true]) {
    try {
      const body = { model: m, messages: [{ role: "system", content: sys || "Bạn là từ điển Anh – Việt. Luôn trả về một đối tượng JSON hợp lệ (json), không thêm chữ nào khác." }, { role: "user", content: prompt }], response_format: { type: "json_object" }, max_tokens: maxTok, temperature: .3 };
      if (!think) body.thinking = { type: "disabled" };
      const j = await req("https://api.deepseek.com/chat/completions", { method: "POST", headers: { "Authorization": "Bearer " + K.deepseek, "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const t = (j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || "";
      if (!t.trim()) throw E("AI trả về rỗng — thử lại", 0);
      return parseJSON(t);
    } catch (e) { last = e; if ([401, 402].includes(e.status) || e.code === "NET") throw e; if (e.status === 400 && !think && /thinking/i.test(e.message)) continue; break; }
  }
  throw last;
}
async function gemJSON(prompt, schema) {
  const K = await keys(); if (!K.gemini) throw E("NOKEY", 0, "NOKEY");
  let ms = [K.gmodel, "gemini-flash-latest", "gemini-flash-lite-latest"].filter((x, i, a) => x && a.indexOf(x) === i), last;
  for (const m of ms) for (const sc of [true, false]) {
    try {
      const body = { contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseMimeType: "application/json", temperature: .3 } };
      if (sc && schema) body.generationConfig.responseJsonSchema = schema;
      const j = await req("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent?key=" + encodeURIComponent(K.gemini), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const t = ((j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || []).filter(p => !p.thought).map(p => p.text || "").join("");
      if (!t) throw E("AI không trả lời", 0);
      return parseJSON(t);
    } catch (e) { last = e; if (/API key|API_KEY/i.test(e.message) || e.code === "NET") throw e; if (e.status === 400 && sc && /schema|Unknown name|response_json|responseJson/i.test(e.message)) continue; break; }
  }
  throw last;
}
function parseJSON(t) {
  t = String(t).trim().replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "");
  try { return JSON.parse(t); } catch (e) {}
  const a = t.indexOf("{"), b = t.lastIndexOf("}"); if (a >= 0 && b > a) return JSON.parse(t.slice(a, b + 1));
  throw E("Kết quả AI không phải JSON hợp lệ");
}
async function ai(prompt, schema, maxTok) { const K = await keys(); return K.provider === "gemini" || (!K.deepseek && K.gemini) ? gemJSON(prompt, schema) : dsJSON(prompt, maxTok); }
const TRSCHEMA = { type: "object", properties: { vi: { type: "string" }, words: { type: "array", items: { type: "object", properties: { w: { type: "string" }, pos: { type: "string" }, vi: { type: "string" } }, required: ["w", "vi"] } } }, required: ["vi", "words"] };
function trPrompt(t) {
  return `Dịch đoạn tiếng Anh sau sang tiếng Việt tự nhiên, đúng nghĩa trong ngữ cảnh (người đọc là sinh viên Việt Nam, trình độ khoảng B1–B2):
"""${t}"""
Trả về MỘT đối tượng JSON: {"vi": "bản dịch", "words": [{"w": "", "pos": "", "vi": ""}]}
- words: tối đa 6 mục đáng học trong đoạn, ƯU TIÊN thành ngữ (idiom), cụm động từ (phrasal verb) và cụm từ cố định / collocation có trong đoạn, sau đó mới tới từ đơn B1 trở lên (bỏ từ quá dễ).
- w ở dạng gốc như trong từ điển (thành ngữ / cụm động từ viết đủ cả cụm, động từ ở nguyên mẫu); pos dùng mã n, v, adj, adv, phr (cụm từ), phrv (cụm động từ), idiom (thành ngữ), prep, conj; vi = nghĩa trong đoạn này, ngắn gọn.`;
}
const CACHE = new Map();
const clean = t => String(t || "").replace(/[\u00a0\s]+/g, " ").replace(/^[^A-Za-z0-9'’(]+|[^A-Za-z0-9')’.!?]+$/g, "").trim();
const nWords = t => t.split(" ").filter(Boolean).length;
// Đoán: cụm ≤ 8 chữ, không có dấu chấm câu ở giữa → tra như từ / cụm từ / thành ngữ; dài hơn → dịch đoạn.
const isWord = t => nWords(t) <= 8 && t.length <= 80 && !/[.!?;:]\s/.test(t);
const PHRASE_NOTE = "\nLưu ý: đây là một nhóm nhiều chữ. Nếu nó là thành ngữ, cụm động từ, cụm từ cố định hoặc collocation thì phân tích như một mục từ điển (pos idiom / phrv / phr). Nếu nó chỉ là một câu hay mệnh đề bình thường, không phải cụm cố định, đặt found = false.";
// mode: "w" tra như từ / cụm · "t" dịch đoạn · bỏ trống = tự đoán (cụm 3+ chữ mà AI bảo không phải cụm cố định → tự chuyển sang dịch)
async function lookup(text, ctx, mode) {
  const raw = clean(text); if (!raw) throw E("Chưa chọn chữ nào");
  const word = mode ? mode === "w" : isWord(raw), t = word ? raw.replace(/[.!?]+$/, "") : raw;
  const key = (word ? "w:" + t.toLowerCase() + "|" + (ctx || "").slice(0, 200) : "t:" + t);
  if (CACHE.has(key)) return CACHE.get(key);
  await refreshCloud(false).catch(() => {});
  let r;
  if (word) {
    const multi = nWords(t) >= 3;
    const a = normAI(await ai(aiPrompt(t, ctx && ctx !== t ? ctx : "") + (multi ? PHRASE_NOTE : ""), AISCHEMA, 1800));
    if (!mode && multi && !a.found) { const tr = await lookup(text, ctx, "t"); CACHE.set(key, tr); return tr; }   // không phải cụm cố định → dịch như câu
    if (!(ctx || "").trim()) a.context_vi = "";
    const add = a.found && a.lemma && a.lemma.toLowerCase() !== t.toLowerCase() && nWords(a.lemma) <= 8 ? a.lemma : (a.found ? t : (a.suggestion || t));
    r = { mode: "w", text: t, add, ai: a, have: await status(t, a.lemma), multi: nWords(t) >= 2 };
  } else {
    const j = await ai(trPrompt(t.slice(0, 1500)), TRSCHEMA, 1500);
    const words = (Array.isArray(j.words) ? j.words : []).slice(0, 6).map(x => ({ w: String(x.w || "").trim(), pos: String(x.pos || ""), vi: String(x.vi || "").trim() })).filter(x => x.w);
    for (const x of words) x.have = await status(x.w);
    r = { mode: "t", text: t, vi: String(j.vi || "").trim(), words, canPhrase: nWords(t) <= 12 };
  }
  CACHE.set(key, r); if (CACHE.size > 80) CACHE.delete(CACHE.keys().next().value);
  return r;
}

/* ---------- gửi vào Sổ từ vựng ---------- */
// act: "add" thêm từ mới (kèm phần AI) · "due" đưa từ đã có vào ôn hôm nay
async function sendInbox(it) {
  const a = await token(), id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const f = { w: it.w, act: it.act || "add", ctx: (it.ctx || "").slice(0, 400), url: (it.url || "").slice(0, 500), title: (it.title || "").slice(0, 200), t: Date.now(), ai: it.ai ? JSON.stringify(it.ai) : "" };
  const fields = {}; Object.keys(f).forEach(k => { fields[k] = typeof f[k] === "number" ? { integerValue: String(f[k]) } : { stringValue: String(f[k]) }; });
  await fs(docs() + ":commit", { method: "POST", body: JSON.stringify({ writes: [{ update: { name: docs() + "/users/" + a.uid + "/inbox/" + id, fields } }] }) });
  const nb = await ST.get("nb"); if (nb && it.act !== "due") { nb.mine[it.w.toLowerCase()] = ((it.ai && it.ai.senses) || []).map(s => s.vi).join("; ").slice(0, 90) || "(vừa thêm)"; await ST.set("nb", nb); }
  const s = (await ST.get("stat")) || { n: 0 }; s.n++; s.last = Date.now(); await ST.set("stat", s);
  return { ok: true, id };
}
async function pagesUrl() { const o = await opt(); return (o.pages || GTH_CFG.pages || "").trim(); }
async function info() {
  const a = await ST.get("auth"), K = await keys(), nb = await ST.get("nb"), s = await ST.get("stat");
  return { email: a ? a.email : "", fb: !!FB(), provider: K.provider || "", hasKey: !!(K.provider === "gemini" ? K.gemini : K.deepseek || K.gemini), keyFrom: K.from || "", mine: nb ? Object.keys(nb.mine).length : 0, nbAt: nb ? nb.at : 0, sent: s ? s.n : 0, opt: await opt(), pages: await pagesUrl() };
}
