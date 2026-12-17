/* Logic nền của extension (chạy trong service worker bg.js qua importScripts, cần gen.js nạp trước).
   - Đăng nhập Supabase (cùng tài khoản ☁️ của Góc tự học), tự làm mới token. 10/12/2026 (giai đoạn 6b): đã gỡ Firebase.
   - Lấy API key AI đã đồng bộ (bảng kv: aikey:*), trạng thái từ trong sổ (stv:mine, stv:srs).
   - Tra từ bằng ĐÚNG câu lệnh của trang ➕ Thêm từ (aiPrompt / normAI trong gen.js) hoặc dịch đoạn văn.
   - “Thêm vào sổ” = ghi bảng inbox; Sổ từ vựng đọc hộp thư này khi mở / quay lại tab rồi xoá.
   Lưu trong chrome.storage.local: auth, keys (key nhập tay hoặc lấy từ mây), nb (trạng thái sổ), opt (cài đặt), stat, outbox, dev (chỉ dùng khi test). */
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
  if (/invalid_credentials/.test(m)) return "Sai email hoặc mật khẩu.";
  if (/email_not_confirmed/.test(m)) return "Email chưa được xác nhận — mở thư xác nhận của Supabase (xem cả Spam), hoặc đăng nhập một lần ở trang tổng Góc tự học.";
  if (/mfa_verification_failed|mfa_challenge_expired/.test(m)) return "Mã 6 số không đúng — xem lại app xác thực (mã đổi mỗi 30 giây; kiểm tra giờ trên điện thoại).";
  if (/42501|row-level security/.test(m)) return "Supabase từ chối quyền (đăng nhập lại; nếu đã bật 2 bước thì cần nhập mã).";
  if (/refresh_token_|session_not_found|bad_jwt|PGRST30/.test(m)) return "Phiên đăng nhập đã hết — bấm icon 📒 của extension để đăng nhập lại.";
  if (/NET/.test(m)) return "Không kết nối được mạng.";
  if (e && e.status === 401) return "API key AI không đúng hoặc đã bị thu hồi.";
  if (e && e.status === 402) return "Tài khoản DeepSeek hết tiền — nạp thêm ở platform.deepseek.com.";
  if (e && e.status === 429) return "AI đang quá tải / hết lượt — thử lại sau ít phút.";
  return (e && e.message) || m;
}

/* ---------- nơi lưu: Supabase (10/12/2026: đã gỡ Firebase) ---------- */
const SB = () => GTH_CFG.sb;
// Bản cũ (≤ 1.3.1) có thể còn phiên Firebase (auth không có sb) hoặc phiên Supabase cất trong "auth@supabase" → bỏ phiên Firebase, lấy phiên Supabase ra
const FBGONE = (async () => {
  const a = await ST.get("auth"), box = await ST.get("auth@supabase");
  if (a && !a.sb) { await ST.del("auth"); await ST.del("nb"); const k = (await ST.get("keys")) || {}; if (k.from === "cloud") await ST.del("keys"); }
  if (box && !(a && a.sb)) await ST.set("auth", Object.assign(box, { sb: 1 }));
  for (const k of ["store", "auth@supabase", "auth@firebase"]) await ST.del(k);
})().catch(() => {});
function jwtUid(t) { try { const p = JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); return p.user_id || p.sub; } catch (e) { return null; } }
async function setAuth(uid, email, j) {
  const a = { uid: uid || jwtUid(j.idToken), email, tok: j.idToken, ref: j.refreshToken, exp: Date.now() + (+j.expiresIn || 3600) * 1000 - 120000, sb: 1 };
  await ST.set("auth", a); await ST.del("nb");
  await refreshCloud(true).catch(() => {});
  return a;
}
// Tài khoản đã bật xác thực 2 bước (app xác thực): trả { mfa } để popup hỏi mã 6 số.
const signIn = (email, pw) => sbSignIn(email, pw);
const mfaDone = (p, code) => sbMfaDone(p, code);
async function signOut() { await ST.del("auth"); await ST.del("nb"); const k = (await ST.get("keys")) || {}; if (k.from === "cloud") await ST.del("keys"); }
async function token() {
  const a = await ST.get("auth"); if (!a) throw E("Chưa đăng nhập", 401, "NOAUTH");
  if (Date.now() < a.exp) return a;
  return sbRefresh();
}
const kvMany = (uid, ks) => sbKv(ks);   // nhiều khoá một lúc → {khoá: giá trị | null}
// Lấy key AI (nếu không nhập tay) + danh sách từ của tôi + trạng thái SRS. force = bỏ qua hạn 15 phút.
async function refreshCloud(force) {
  const a = await ST.get("auth"); if (!a) return null;
  const nb = await ST.get("nb"); if (!force && nb && Date.now() - nb.at < 15 * 60000) return nb;
  if (!force && Date.now() - ((await ST.get("nbfail")) || 0) < 5 * 60000) return nb;   // vừa lỗi (máy chủ lỗi / mất mạng) → 5 phút sau mới đọc lại, không đọc mỗi lần tra từ
  try { return await refreshCloud2(a, nb); } catch (e) { await ST.set("nbfail", Date.now()); throw e; }
}
async function refreshCloud2(a, nb) {
  const keys = (await ST.get("keys")) || {};
  const AK = ["aikey:provider", "aikey:deepseek", "aikey:dsmodel", "aikey:gemini", "aikey:model"];
  const V = await kvMany(a.uid, (keys.from !== "manual" ? AK : []).concat(["stv:xs"]));
  if (keys.from !== "manual") {
    const [p, ds, dm, g, gm] = AK.map(k => V[k]);
    await ST.set("keys", { from: "cloud", provider: p === "deepseek" ? "deepseek" : g && !ds ? "gemini" : ds ? "deepseek" : "gemini", deepseek: ds || "", dsmodel: dm || "", gemini: g || "", gmodel: gm || "", at: Date.now() });
  }
  let xs = {};
  try { xs = JSON.parse(V["stv:xs"] || "{}"); } catch (e) {}
  // 17/12/2026 (Giai đoạn 3): thẻ ôn / từ tự thêm chỉ còn TỪNG DÒNG trên mây (docs stvs / stvm) → đọc các dòng đổi từ lần trước (mốc nb.rk), không đọc cả khối
  const inc = !!(nb && nb.rk), out = { at: Date.now(), mine: inc ? nb.mine || {} : {}, srs: inc ? nb.srs || {} : {}, xs: {}, rk: inc ? nb.rk : {} };
  Object.keys(xs).forEach(k => { out.xs[k] = (xs[k] || []).map(e => e.v).filter(Boolean).join("; ").slice(0, 120); });
  const vi = m => ((m.s || []).map(s => s[2]).filter(Boolean).join("; ") || (m.ai && m.ai.senses || []).map(s => s.vi).join("; ")).slice(0, 90);
  const S = await sbRows("stvs", out.rk.stvs), M = await sbRows("stvm", out.rk.stvm);
  S.docs.forEach(d => { if (d.del) { delete out.srs[d.id]; return; } try { const c = JSON.parse(d.v); if (c) out.srs[d.id] = [c.i || 0, c.l || 0]; } catch (e) {} });
  M.docs.forEach(d => { if (d.del) { delete out.mine[d.id]; return; } try { const m = JSON.parse(d.v); if (m) out.mine[d.id] = vi(m); } catch (e) {} });
  out.rk = { stvs: S.mark || out.rk.stvs || null, stvm: M.mark || out.rk.stvm || null };
  if (!inc && !Object.keys(out.srs).length && !Object.keys(out.mine).length) {   // tài khoản chưa có dòng nào (chưa mở Sổ bản từ 12/12) → khối kv cũ như trước
    const O = await kvMany(a.uid, ["stv:srs", "stv:mine", "stv:srs.old", "stv:mine.old"]);
    let srs = {}, mine = {}; try { srs = JSON.parse(O["stv:srs"] || O["stv:srs.old"] || "{}") || {}; } catch (e) {} try { mine = JSON.parse(O["stv:mine"] || O["stv:mine.old"] || "{}") || {}; } catch (e) {}
    Object.keys(srs).forEach(k => { const c = srs[k]; if (c) out.srs[k] = [c.i || 0, c.l || 0]; });
    Object.keys(mine).forEach(k => { out.mine[k] = vi(mine[k] || {}); });
    out.rk = {};   // lần sau vẫn đọc đủ (chưa có dòng)
  }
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
// Từ (hoặc dạng gốc của nó) đã có trong sổ chưa: { k, vi, st: "n" chưa học | "l" đang học | "k" đã thuộc, mine, l: số lần quên }
// So khớp: đúng chữ → bỏ (…), sb/sth… (canonKey) → chính tả Anh–Mỹ (spellVars) — hai hàm chép từ stv_add.js qua gen.js.
let ALIAS = null, ALIAS_AT = -1;
function aliasOf(nb) {
  if (ALIAS && ALIAS_AT === nb.at) return ALIAS;
  ALIAS = new Map(); ALIAS_AT = nb.at;
  [...Object.keys(GTH_WORDS), ...Object.keys(nb.mine || {})].forEach(k => { const c = canonKey(k); if (c && !ALIAS.has(c)) ALIAS.set(c, k); });
  return ALIAS;
}
async function status(w, lemma, exact) {   // exact (từ riêng / “Tra đúng chữ”): không tìm dạng bỏ đuôi (goods ≠ good, building ≠ build)
  const nb = (await ST.get("nb")) || { mine: {}, srs: {}, xs: {}, at: 0 }, al = aliasOf(nb);
  const found = k => {
    const base = GTH_WORDS[k], mi = (nb.mine || {})[k];
    if (base === undefined && mi === undefined) return null;
    const s = (nb.srs || {})[k], xs = (nb.xs || {})[k];
    return { k, vi: [mi || base || "", xs || ""].filter(Boolean).join("; "), mine: mi !== undefined, st: !s ? "n" : s[0] >= 21 ? "k" : "l", l: s ? s[1] : 0, synced: !!nb.at };
  };
  const ex = exact || keepW(w), fs_ = ex ? [String(w).toLowerCase().trim()] : [...(lemma ? forms(lemma) : []), ...forms(w)];
  for (const k of fs_) { const r = found(k); if (r) return r; }
  for (const k of fs_) for (const v of spellVars(canonKey(k))) if (al.has(v)) return found(al.get(v));
  return null;
}

/* ---------- AI ---------- */
async function keys() { return (await ST.get("keys")) || {}; }
async function dsJSON(prompt, maxTok, sys) {
  const K = await keys(); if (!K.deepseek) throw E("NOKEY", 0, "NOKEY");
  let ms = [K.dsmodel, "deepseek-flash"].filter((x, i, a) => x && a.indexOf(x) === i && !/^deepseek-(chat|reasoner)$/.test(x)), last;   // bỏ tên model DeepSeek đã ngừng (24/07/2026)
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
const clean = t => String(t || "").replace(/[\u00a0\s]+/g, " ").replace(/^[^A-Za-z0-9'’(]+|[^A-Za-z0-9')’.!?]+$/g, "").trim();
const nWords = t => t.split(" ").filter(Boolean).length;
// Đoán: cụm ≤ 8 chữ, không có dấu chấm câu ở giữa → tra như từ / cụm từ / thành ngữ; dài hơn → dịch đoạn.
const isWord = t => nWords(t) <= 8 && t.length <= 80 && !/[.!?;:]\s/.test(t);
const PHRASE_NOTE = "\nLưu ý: đây là một nhóm nhiều chữ. Nếu nó là thành ngữ, cụm động từ, cụm từ cố định hoặc collocation thì phân tích như một mục từ điển (pos idiom / phrv / phr). Nếu nó chỉ là một câu hay mệnh đề bình thường, không phải cụm cố định, đặt found = false.";
/* ---------- bộ nhớ tra từ (chrome.storage.local, khoá "c:…", giữ ~500 mục gần nhất) ----------
   q:<từ>|<câu>  bản tra nhanh theo câu  ·  f:<từ>  phần đầy đủ (không phụ thuộc câu, dùng lại cho mọi câu)  ·  t:<đoạn>  bản dịch */
const MEM = new Map(), PEND = new Map();
async function cget(k) {
  if (MEM.has(k)) return MEM.get(k);
  const o = await ST.get("c:" + k); if (!o) return null; MEM.set(k, o.v); return o.v;
}
async function cput(k, v) {
  MEM.set(k, v); if (MEM.size > 200) MEM.delete(MEM.keys().next().value);
  await ST.set("c:" + k, { t: Date.now(), v });
  if (Math.random() < .1) pruneCache();
}
async function pruneCache(keep = 500) {
  const all = await new Promise(r => chrome.storage.local.get(null, r)), ks = Object.keys(all).filter(k => k.startsWith("c:"));
  if (ks.length > keep) { ks.sort((a, b) => all[a].t - all[b].t); await new Promise(r => chrome.storage.local.remove(ks.slice(0, ks.length - keep), r)); }
  return Math.min(ks.length, keep);
}
async function cacheCount() { const all = await new Promise(r => chrome.storage.local.get(null, r)); return Object.keys(all).filter(k => k.startsWith("c:")).length; }
async function cacheClear() { const n = await pruneCache(0); MEM.clear(); return n; }

/* ---------- tra 2 bước: câu lệnh ngắn (hiện ngay) + câu lệnh đầy đủ của trang Thêm từ (chạy ngầm, dùng khi thêm vào sổ) ---------- */
const QSCHEMA = { type: "object", properties: { found: { type: "boolean" }, suggestion: { type: "string" }, lemma: { type: "string" }, ipa: { type: "string" }, context_vi: { type: "string" },
  senses: { type: "array", items: { type: "object", properties: { pos: { type: "string" }, vi: { type: "string" } }, required: ["pos", "vi"] } },
  example: { type: "object", properties: { en: { type: "string" }, vi: { type: "string" } }, required: ["en", "vi"] }, same: { type: "boolean" }, context_pos: { type: "string" } }, required: ["found", "lemma", "ipa", "context_vi", "senses", "example"] };
function quickPrompt(t, ctx, multi, nbvi) {
  return `Tra nhanh từ / cụm từ tiếng Anh "${t}" cho người Việt (trình độ khoảng B1–B2).${ctx ? ` Người học gặp nó trong câu: "${ctx}".` : ""}
Trả về MỘT đối tượng JSON: {"found": true, "suggestion": "", "lemma": "", "ipa": "/…/", "context_vi": "", "senses": [{"pos": "n", "vi": ""}], "example": {"en": "", "vi": ""}}
- context_vi: nghĩa tiếng Việt của nó TRONG CÂU trên, ngắn gọn${ctx ? "" : " (không có câu thì để \"\")"}.
- senses: tối đa 3 nghĩa phổ biến nhất, sắp theo độ phổ biến; pos dùng mã n, v, adj, adv, phr, phrv, idiom, prep, conj, pron, det, excl; vi ngắn (tối đa 10 chữ).
- example: 1 câu ví dụ tự nhiên, ngắn, kèm bản dịch. ipa theo giọng Mỹ.
- lemma: mục từ trong từ điển ứng với nghĩa${ctx ? " TRONG CÂU trên" : " phổ biến nhất"}. Chỉ đưa về dạng gốc khi đây đơn thuần là dạng chia của CÙNG một từ, cùng nghĩa (running → run, mediating → mediate, studies → study, went → go). Nếu dạng này là một từ riêng có mục từ và nghĩa riêng thì lemma GIỮ NGUYÊN, ví dụ: goods (hàng hoá, không phải good), glasses (kính mắt), savings (tiền tiết kiệm), belongings (đồ đạc), manners (phép lịch sự), building (toà nhà; nhưng "are building a house" → build), concerned (lo lắng), interesting (thú vị).
- found = false nếu không phải từ tiếng Anh có thật hoặc bị viết sai (điền suggestion là từ đúng gần nhất)${multi ? ", hoặc nếu đây chỉ là một câu / mệnh đề bình thường chứ không phải thành ngữ, cụm động từ, cụm từ cố định hay collocation" : ""}.${ctx && nbvi ? `
- Sổ của người học đã ghi nghĩa: "${nbvi}". Thêm vào JSON: "same": true nếu nghĩa trong câu trên TRÙNG hoặc rất gần với một nghĩa đã ghi (chỉ khác cách diễn đạt), false nếu là một nghĩa KHÁC hẳn; "context_pos": mã loại từ của nghĩa trong câu.` : ""}`;
}
function fromQuick(t, q) {   // bản tra nhanh → cùng dạng normAI để thẻ vẽ được ngay
  const ss = (Array.isArray(q.senses) ? q.senses : []).slice(0, 3);
  return normAI({ word: t, lemma: q.lemma || "", found: q.found !== false, suggestion: q.suggestion || "", context_vi: q.context_vi || "",
    senses: ss.map((s, i) => ({ pos: s.pos, vi: s.vi, ipa: i === 0 ? q.ipa || "" : "", en: "", cefr: "" })), examples: q.example && q.example.en ? [q.example] : [] });
}
function mergeFull(f, q, t, b) {   // phần đầy đủ (của dạng gốc b) + nghĩa trong câu (từ bản tra nhanh của chữ bôi đen t)
  const a = JSON.parse(JSON.stringify(f)); a.word = b || t; a.context_vi = (q && q.context_vi) || "";
  if (q && !(a.senses || []).length) { const k = fromQuick(t, q); a.senses = k.senses; if (!(a.examples || []).length) a.examples = k.examples; }   // phòng hờ: thiếu nghĩa thì dùng bản nhanh
  if (!a.lemma && q && q.lemma) a.lemma = q.lemma; return a;
}
// 14/12/2026: bôi đen dạng chia (mediating, awaits, formalities…) → thẻ thêm vào sổ mang tên dạng gốc, nên phần đầy đủ
// (nghĩa, ví dụ, collocation, word form…) cũng phải tra theo DẠNG GỐC; chỉ nghĩa trong câu + phiên âm ở đầu thẻ theo chữ bôi đen.
// 14/12/2026 (2): từ có đuôi nhưng là MỤC TỪ RIÊNG → luôn giữ nguyên chữ bôi đen, không đưa về dạng gốc, không tìm dạng bỏ đuôi trong sổ.
// Chỉ ghi từ gần như không bao giờ là dạng chia (tính từ không thêm -s, danh từ luôn số nhiều…); từ hai mặt (building, arms, customs, proceeds…)
// để AI xét theo câu đang đọc (quy tắc lemma trong quickPrompt), sai thì người dùng bấm “Tra đúng chữ …” (data-act=keepw).
const KEEPW = new Set(("goods glasses savings belongings clothes news earnings surroundings outskirts whereabouts congratulations odds riches valuables sweets " +
  "scissors trousers jeans pants shorts pyjamas pajamas binoculars pliers tongs manners series species headquarters " +
  "economics physics politics mathematics statistics ethics athletics linguistics electronics genetics gymnastics logistics " +
  "interesting amazing fascinating outstanding").split(" "));
const keepW = t => KEEPW.has(String(t || "").toLowerCase().trim());
const INFL = t => nWords(t) === 1 && t.length > 4 && /(s|ed|ing|er|est)$/i.test(t) && !keepW(t);   // có thể là dạng chia → chờ bản nhanh cho biết dạng gốc
function baseOf(t, q, keep) {
  if (keep || keepW(t)) return t;
  const L = q && q.found !== false ? String(q.lemma || "").trim() : "";
  return L && L.toLowerCase() !== t.toLowerCase() && nWords(L) <= 8 && !/[.!?;]/.test(L) ? L : t;
}
function setLemma(a, t, q, b, keep) {   // tên thẻ = quyết định của bản nhanh / danh sách / nút “Tra đúng chữ”, không để phần đầy đủ (tra theo b) đổi lại
  if (keep || keepW(t)) a.lemma = t; else if (q && q.lemma) a.lemma = b === t ? (String(q.lemma).toLowerCase() === t.toLowerCase() ? t : a.lemma) : b;
  return a;
}
function addForm(t, a) { return a.found && a.lemma && a.lemma.toLowerCase() !== t.toLowerCase() && nWords(a.lemma) <= 8 ? a.lemma : (a.found ? t : (a.suggestion || t)); }
// phần đầy đủ đã lưu có word form dạng mới (mỗi dạng có câu ví dụ “ex”); AI không trả forms (null) cũng tính là xong
function wfFresh(c) { return !!c && "forms" in c && (!c.forms || ["n", "p", "v", "a", "r", "neg"].every(function (k) { return (c.forms[k] || []).every(function (x) { return x && "ex" in x; }); })); }
// 14/12/2026 (3): phần đầy đủ HỎNG (DeepSeek trả sai cấu trúc → 0 nghĩa) không được coi là xong: trước đây vẫn lưu vào bộ nhớ → lần nào tra cũng ra thẻ rỗng
const fullOk = c => wfFresh(c) && !(c.found !== false && !(c.senses || []).length);
function fullOf(t) {   // phần đầy đủ của một từ: bộ nhớ → đang chạy → gọi AI (câu lệnh của trang Thêm từ, không kèm câu để dùng lại được)
  const fk = "f:" + t.toLowerCase();
  if (PEND.has(fk)) return PEND.get(fk);
  const p = (async () => {
    const c = await cget(fk); if (fullOk(c)) return c;   // bản lưu trước 08/12/2026 chưa có word form (hoặc word form chưa có câu ví dụ) → tra lại
    // kèm mẫu JSON (manual = true) như trang Thêm từ: DeepSeek không có schema, thiếu mẫu thì đôi khi tự đặt tên trường khác → mất hết nghĩa / ví dụ
    const a = normAI(await ai(aiPrompt(t, "", true) + (nWords(t) >= 3 ? PHRASE_NOTE : ""), AISCHEMA, 2800)); a.context_vi = "";
    if (a.found && !a.senses.length) throw E("AI trả về thiếu nghĩa — thử lại", 0);   // không lưu bản hỏng
    await cput(fk, a); return a;
  })().finally(() => PEND.delete(fk));
  PEND.set(fk, p); return p;
}
// mode: "w" tra như từ / cụm · "t" dịch đoạn · bỏ trống = tự đoán (cụm 3+ chữ mà AI bảo không phải cụm cố định → tự chuyển sang dịch)
async function lookup(text, ctx, mode, keep) {   // keep: người dùng bấm “Tra đúng chữ …” → không đưa về dạng gốc
  const raw = clean(text); if (!raw) throw E("Chưa chọn chữ nào");
  const word = mode ? mode === "w" : isWord(raw), t = word ? raw.replace(/[.!?]+$/, "") : raw;
  ctx = ctx && ctx !== t ? ctx : "";
  refreshCloud(false).catch(() => {});
  if (word) {
    const multi = nWords(t) >= 3, h0 = await status(t), nbvi = h0 && h0.vi ? h0.vi.slice(0, 200) : "";
    const qk = "q:" + t.toLowerCase() + "|" + ctx.slice(0, 200) + (nbvi ? "|" + nbvi : "");   // sổ ghi thêm nghĩa → so lại
    let q = await cget(qk);
    if (!q) {
      const fp = INFL(t) && !keep ? null : fullOf(t).catch(() => null);   // chạy song song: phần đầy đủ bắt đầu ngay, không đợi bản nhanh (trừ chữ có thể là dạng chia)
      q = await ai(quickPrompt(t, ctx, multi, nbvi), QSCHEMA, 500);
      q = { found: q.found !== false, suggestion: String(q.suggestion || ""), lemma: String(q.lemma || ""), ipa: String(q.ipa || ""), context_vi: ctx ? String(q.context_vi || "") : "", senses: Array.isArray(q.senses) ? q.senses.slice(0, 3) : [], example: q.example || null,
        same: ctx && nbvi && typeof q.same === "boolean" ? q.same : null, cpos: String(q.context_pos || "") };
      await cput(qk, q); void fp;
    }
    await cput("qq:" + t.toLowerCase() + "|" + ctx.slice(0, 200), q);   // bản nhanh mới nhất của (từ, câu) — lookupFull ghép nghĩa trong câu từ đây
    if (!mode && multi && !q.found) return lookup(text, ctx, "t");   // không phải cụm cố định → dịch như câu
    const kp = !!keep || keepW(t), b = baseOf(t, q, kp), tipa = b !== t ? q.ipa : "";   // b: dạng gốc dùng cho phần đầy đủ · tipa: phiên âm của chữ bôi đen
    let f = await cget("f:" + b.toLowerCase()); if (!fullOk(f)) f = null;
    const a = setLemma(f ? mergeFull(f, q, t, b) : fromQuick(t, q), t, q, b, kp);
    if (!f) fullOf(b).catch(() => {});
    const have = await status(t, a.lemma, kp);
    // nghĩa trong câu khác nghĩa sổ đã ghi → đề nghị “➕ Thêm nghĩa này vào sổ” (gắn vào thẻ cũ, không tạo thẻ mới)
    const diff = !!(have && q.same === false && q.context_vi);
    return { mode: "w", text: t, ctx, add: addForm(t, a), ai: a, full: !!f, have, wfam: wfFam(t, a.lemma, addForm(t, a)), multi: nWords(t) >= 2, diff, tipa, keep: kp,
      csense: diff ? { p: q.cpos || (q.senses[0] || {}).pos || "", v: q.context_vi, i: b !== t ? ((f && f.senses && f.senses[0]) || {}).ipa || "" : q.ipa || "" } : null };   // nghĩa thêm vào thẻ dạng gốc → không ghi IPA của dạng chia
  }
  const tk = "t:" + t.slice(0, 1500); let r = await cget(tk);
  if (!r) {
    const j = await ai(trPrompt(t.slice(0, 1500)), TRSCHEMA, 1500);
    const words = (Array.isArray(j.words) ? j.words : []).slice(0, 6).map(x => ({ w: String(x.w || "").trim(), pos: String(x.pos || ""), vi: String(x.vi || "").trim() })).filter(x => x.w);
    r = { mode: "t", text: t, vi: String(j.vi || "").trim(), words, canPhrase: nWords(t) <= 12 }; await cput(tk, r);
  }
  r = JSON.parse(JSON.stringify(r)); for (const x of r.words) x.have = await status(x.w);   // trạng thái sổ luôn lấy mới
  return r;
}
// Phần đầy đủ cho thẻ đang mở (ctl.js gọi sau khi đã vẽ bản nhanh)
async function lookupFull(text, ctx, keep) {
  const t = clean(text).replace(/[.!?]+$/, ""); ctx = ctx && ctx !== t ? ctx : "";
  const kp = !!keep || keepW(t), q = await cget("qq:" + t.toLowerCase() + "|" + ctx.slice(0, 200)), b = baseOf(t, q, kp), f = await fullOf(b);
  const a = setLemma(mergeFull(f, q, t, b), t, q, b, kp); return { ai: a, add: addForm(t, a), have: await status(t, a.lemma, kp), wfam: wfFam(t, a.lemma, addForm(t, a)) };
}

/* ---------- gửi vào Sổ từ vựng ---------- */
// act: "add" thêm từ mới (kèm phần AI) · "due" đưa từ đã có vào ôn hôm nay
async function postInbox(it) { return sbInbox(it); }   // ghi một mục vào bảng inbox (id cố định → gửi lại nhiều lần cũng chỉ là một mục)
async function afterSend(it) {   // cập nhật trạng thái sổ trên máy (để khung tra biết từ đã thêm) + đếm
  const nb = await ST.get("nb");
  if (nb && it.act === "sense" && it.sense) { const k = it.w.toLowerCase(); nb.xs = nb.xs || {}; nb.xs[k] = [nb.xs[k], it.sense.v].filter(Boolean).join("; "); await ST.set("nb", nb); }
  else if (nb && it.act === "add") { nb.mine[it.w.toLowerCase()] = ((it.ai && it.ai.senses) || []).map(s => s.vi).join("; ").slice(0, 90) || "(vừa thêm)"; await ST.set("nb", nb); }
  const s = (await ST.get("stat")) || { n: 0 }; s.n++; s.last = Date.now(); await ST.set("stat", s);
}
async function sendInbox(it) {
  it = Object.assign({}, it, { id: it.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 8), t: it.t || Date.now() });
  try { await postInbox(it); }
  catch (e) {
    if (!RETRY(e)) throw e;
    await qPut(it, e); await afterSend(it);   // máy chủ / mạng lỗi → giữ lại, tự gửi sau
    return { ok: true, id: it.id, queued: true, err: qErr(e), n: ((await ST.get("outbox")) || []).length };
  }
  await afterSend(it);
  if (((await ST.get("outbox")) || []).length) flushOutbox().catch(() => {});   // vừa gửi được → gửi luôn các mục đang chờ
  return { ok: true, id: it.id };
}

/* ---------- 📤 hàng chờ (08/12/2026): máy chủ lưu trữ / mạng lỗi lúc “Thêm vào sổ” → giữ mục ở chrome.storage.local "outbox"
   [{ it, at: lúc thêm, n: số lần thử, last: lần thử gần nhất, err }] (tối đa 300), tự gửi lại: chrome.alarms mỗi phút khi còn mục,
   lúc service worker khởi động, lúc mở popup, lúc tra từ, nút “Gửi lại ngay”. Lỗi không thử lại được (Rules từ chối…) vẫn GIỮ mục, ghi err. */
const RETRY = e => !!e && e.code !== "NOAUTH" && (e.code === "NET" || !e.status || e.status === 408 || e.status === 429 || e.status >= 500 || /UNAVAILABLE|RESOURCE_EXHAUSTED|DEADLINE_EXCEEDED|INTERNAL|ABORTED|QUOTA/i.test(String(e.code) + " " + e.message));
function qErr(e) {   // lỗi khi ghi hộp thư, nói bằng tiếng Việt cho người dùng biết vì sao chưa gửi được
  if (!e) return "";
  if (e.code === "NET" || !e.status) return "Không kết nối được mạng / máy chủ lưu trữ.";
  if (e.status === 429) return "Máy chủ lưu trữ đang bận (gửi quá nhiều) — sẽ tự gửi lại.";
  if (e.status >= 500) return "Máy chủ lưu trữ đang lỗi (HTTP " + e.status + ").";
  return vnErr(e);
}
async function qPut(it, e) {
  const q = ((await ST.get("outbox")) || []).filter(x => !(x.it.id === it.id || (x.it.act === it.act && x.it.act !== "sense" && x.it.w.toLowerCase() === it.w.toLowerCase())));   // thêm lại cùng từ → thay mục cũ
  q.push({ it, at: Date.now(), n: 1, last: Date.now(), err: qErr(e) });
  await ST.set("outbox", q.slice(-300)); await qBadge();
}
async function qBadge() {
  const n = ((await ST.get("outbox")) || []).length;
  try { await chrome.action.setBadgeText({ text: n ? String(n) : "" }); if (n) { await chrome.action.setBadgeBackgroundColor({ color: "#d97706" }); if (chrome.action.setBadgeTextColor) await chrome.action.setBadgeTextColor({ color: "#ffffff" }); } } catch (e) {}
  try { if (n) chrome.alarms.create("outbox", { periodInMinutes: 1 }); else chrome.alarms.clear("outbox"); } catch (e) {}
  return n;
}
let QBUSY = null;
function flushOutbox() { if (!QBUSY) QBUSY = doFlush().finally(() => { QBUSY = null; }); return QBUSY; }
async function doFlush() {
  let q = (await ST.get("outbox")) || [], sent = 0, err = "";
  if (!q.length) { await qBadge(); return { sent: 0, left: 0 }; }
  if (!(await ST.get("auth"))) { await qBadge(); return { sent: 0, left: q.length, err: "Chưa đăng nhập" }; }
  for (const x of q.slice()) {
    try { await postInbox(x.it); q = q.filter(y => y.it.id !== x.it.id); sent++; await ST.set("outbox", q); }
    catch (e) {
      err = qErr(e); x.n = (x.n || 0) + 1; x.last = Date.now(); x.err = err; await ST.set("outbox", q);
      if (RETRY(e) || e.code === "NOAUTH") break;   // máy chủ vẫn lỗi / chưa đăng nhập → thôi, lần sau thử tiếp
    }
  }
  await qBadge();
  return { sent, left: q.length, err: q.length ? err : "" };
}
async function outbox() { const q = (await ST.get("outbox")) || []; return q.map(x => ({ w: x.it.w, act: x.it.act, at: x.at, n: x.n, last: x.last, err: x.err })); }

async function pagesUrl() { const o = await opt(); return (o.pages || GTH_CFG.pages || "").trim(); }
async function info() {
  const a = await ST.get("auth"), K = await keys(), nb = await ST.get("nb"), s = await ST.get("stat");
  return { email: a ? a.email : "", store: "supabase", fb: !!SB(), provider: K.provider || "", hasKey: !!(K.provider === "gemini" ? K.gemini : K.deepseek || K.gemini), keyFrom: K.from || "", mine: nb ? Object.keys(nb.mine).length : 0, nbAt: nb ? nb.at : 0, sent: s ? s.n : 0, last: s ? s.last || 0 : 0, opt: await opt(), pages: await pagesUrl(), q: await outbox() };
}

/* ---------- Supabase (từ 09/12/2026) — GoTrue + PostgREST, schema _src/supabase/schema.sql ----------
   Đăng nhập mật khẩu → phiên aal1; tài khoản có factor TOTP đã xác minh → trả { mfa } (popup hỏi mã) rồi challenge + verify → aal2.
   kv: đọc bảng kv (k=in.(…)); hộp thư: upsert bảng inbox (id cố định, on_conflict=user_id,id), data = {w, act, ctx, url, title, t, ai, sense}. */
const sql = s => '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
async function sbreq(path, o = {}) {
  if (!SB()) throw E("Bản extension này chưa có cấu hình Supabase");
  let r; try { r = await fetch(await url(SB().url + path), Object.assign({}, o, { headers: Object.assign({ apikey: SB().key, "Content-Type": "application/json" }, o.headers || {}) })); }
  catch (e) { throw E("Không kết nối được mạng", 0, "NET"); }
  const txt = await r.text().catch(() => ""); let j = null; try { j = txt ? JSON.parse(txt) : null; } catch (e) {}
  if (!r.ok) {
    const code = j ? String(j.error_code || (typeof j.code === "string" ? j.code : "") || j.error || "") : "", msg = j ? String(j.msg || j.message || j.error_description || "") : "";
    const er = E((code ? code + ": " : "") + (msg || "HTTP " + r.status), r.status, code || "HTTP" + r.status); er.sb = 1; throw er;
  }
  return j;
}
const sbTotp = u => ((u && u.factors) || []).filter(f => f.status === "verified" && f.factor_type === "totp")[0] || null;
const sbSave = (j, p) => setAuth((j.user && j.user.id) || p.uid, (j.user && j.user.email) || p.email, { idToken: j.access_token, refreshToken: j.refresh_token, expiresIn: j.expires_in });
async function sbSignIn(email, pw) {
  const j = await sbreq("/auth/v1/token?grant_type=password", { method: "POST", body: JSON.stringify({ email, password: pw }) }), f = sbTotp(j.user);
  if (f) return { mfa: { tok: j.access_token, factor: f.id, uid: j.user.id, email: j.user.email || email } };
  return sbSave(j, { email });
}
async function sbMfaDone(p, code) {
  const h = { Authorization: "Bearer " + p.tok };
  const ch = await sbreq("/auth/v1/factors/" + encodeURIComponent(p.factor) + "/challenge", { method: "POST", headers: h, body: "{}" });
  const j = await sbreq("/auth/v1/factors/" + encodeURIComponent(p.factor) + "/verify", { method: "POST", headers: h, body: JSON.stringify({ challenge_id: ch.id, code: String(code || "").replace(/\D/g, "") }) });
  return sbSave(j, p);
}
let SBREF = null;   // refresh token của Supabase chỉ dùng được MỘT lần → mọi lời gọi cùng lúc chờ chung một lần làm mới
function sbRefresh() {
  if (!SBREF) SBREF = (async () => {
    const a = await ST.get("auth"); if (!a) throw E("Chưa đăng nhập", 401, "NOAUTH");
    if (Date.now() < a.exp) return a;
    let j;
    try { j = await sbreq("/auth/v1/token?grant_type=refresh_token", { method: "POST", body: JSON.stringify({ refresh_token: a.ref }) }); }
    catch (e) { if (e.code !== "NET" && [400, 401, 403].includes(e.status)) { await signOut(); throw E("Phiên đăng nhập đã hết — đăng nhập lại", 401, "NOAUTH"); } throw e; }
    a.tok = j.access_token; a.ref = j.refresh_token || a.ref; a.exp = Date.now() + (+j.expires_in || 3600) * 1000 - 120000;
    await ST.set("auth", a); return a;
  })().finally(() => { SBREF = null; });
  return SBREF;
}
async function sbRest(path, o = {}, again) {   // PostgREST báo JWT hết hạn / hỏng (401) → làm mới một lần rồi gọi lại
  const a = await token();
  try { return await sbreq(path, Object.assign({}, o, { headers: Object.assign({ Authorization: "Bearer " + a.tok }, o.headers || {}) })); }
  catch (e) { if (e.status === 401 && !again && /PGRST30|JWT|bad_jwt/i.test(e.message)) { a.exp = 0; await ST.set("auth", a); return sbRest(path, o, true); } throw e; }
}
async function sbKv(ks) {
  const rows = (await sbRest("/rest/v1/kv?select=k,v&k=in." + encodeURIComponent("(" + ks.map(sql).join(",") + ")"))) || [], out = {};
  ks.forEach(k => { out[k] = null; }); rows.forEach(r => { out[r.k] = r.v; }); return out;
}
async function sbRows(coll, mark) {   // dòng của bảng docs (coll) đổi sau mốc (lùi 60 giây cho lần ghi đang chạy dở) → { docs: [{id, v, del}], mark: {t, id} }
  let cur = mark && mark.t ? { t: new Date(Date.parse(mark.t) - 60000).toISOString(), id: "" } : null, last = mark && mark.t ? mark : null;
  const out = [];
  for (let page = 0; page < 200; page++) {
    let q = "/rest/v1/docs?select=id,v,del,updated_at&coll=eq." + coll + "&order=updated_at.asc,id.asc&limit=1000";
    if (cur) q += "&or=" + encodeURIComponent("(updated_at.gt." + sql(cur.t) + ",and(updated_at.eq." + sql(cur.t) + ",id.gt." + sql(cur.id) + "))");
    const rows = (await sbRest(q)) || [];
    rows.forEach(r => out.push({ id: r.id, v: r.v, del: !!r.del }));
    if (rows.length) { cur = { t: rows[rows.length - 1].updated_at, id: rows[rows.length - 1].id }; last = cur; }
    if (rows.length < 1000) break;
  }
  return { docs: out, mark: last };
}
async function sbInbox(it) {
  const a = await token();
  const data = { w: it.w, act: it.act || "add", ctx: (it.ctx || "").slice(0, 400), url: (it.url || "").slice(0, 500), title: (it.title || "").slice(0, 200), t: it.t || Date.now(), ai: it.ai ? JSON.stringify(it.ai) : "", sense: it.sense ? JSON.stringify(it.sense) : "" };
  await sbRest("/rest/v1/inbox?on_conflict=user_id,id", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify([{ user_id: a.uid, id: it.id, data }]) });
}
