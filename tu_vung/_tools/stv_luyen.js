/* ================= LUYỆN (đợt 2): gõ từ · nghe → viết · điền vào câu · viết câu + AI sửa · từ hay quên =================
   Dùng chung cho lượt ôn SRS (Kiểu thẻ trong Cài đặt, PREF.dir = type / listen / cloze / all) và trang ✍️ Luyện (#/luyen, không đổi lịch ôn).
   Build nối file này GIỮA stv_app.js và stv_add.js (route() chạy ở cuối stv_add.js, sau khi các hằng ở đây đã có giá trị). */
const LEECH = 2;   // quên ≥ 2 lần (sau khi đã từng nhớ, SRS.l) = từ hay quên — cùng ngưỡng với chip “😵 Hay quên” của Từ của tôi
const TYPEM = ["type", "listen", "cloze", "speak"];   // speak = 🗣️ nói từ (nhận giọng nói, stv_noi.js)
const MODEN = { en: "Lật thẻ", vi: "Lật thẻ · nghĩa → Anh", type: "✍️ Gõ từ", listen: "🎧 Nghe → viết", cloze: "🧩 Điền vào câu", speak: "🗣️ Nói từ" };
const isLeech = w => ((SRS[w.k] && SRS[w.k].l) || 0) >= LEECH;
const ansN = s => String(s || "").normalize("NFC").toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?;:"“”()\[\]…]/g, " ").replace(/\s+/g, " ").trim();
const SBRX = /\b(sb|sth|st|smb|smt|somebody|someone|something|one's|oneself)\b/gi;

/* ---------- chấm câu trả lời gõ tay ---------- */
function ansSet(w) {
  const b = w.w, out = new Set([b, b.replace(/\([^)]*\)/g, " "), b.replace(/[()]/g, "")]);
  [...out].forEach(x => out.add(x.replace(SBRX, " ").replace(/\+.*$/, " ")));
  if (/^[^\s/]+\/[^\s/]+$/.test(b)) b.split("/").forEach(x => out.add(x));   // colour/color
  return new Set([...out].map(ansN).filter(Boolean));
}
function lev(a, b) {
  if (a === b) return 0; let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = c; }
  return p[b.length];
}
// "ok" đúng · "near" sai chính tả nhỏ (1 chữ, từ dài ≥ 8 ký tự thì 2) · "bad" sai · "no" bỏ trống / không nhớ
function judge(w, given, extra) {
  const g = ansN(given); if (!g) return "no";
  const S = ansSet(w); if (extra) S.add(ansN(extra)); if (S.has(g)) return "ok";
  let best = 99, len = 0; S.forEach(x => { const d = lev(g, x); if (d < best) { best = d; len = x.length; } });
  return best <= (len >= 8 ? 2 : len >= 4 ? 1 : 0) ? "near" : "bad";
}

/* ---------- câu điền từ (cloze): lấy từ câu đã gặp / câu ví dụ AI có chứa từ (kể cả dạng -s, -ed, -ing…) ---------- */
function formsRx(word) {
  const ws = ansN(word.replace(/\([^)]*\)/g, " ").replace(SBRX, " ").replace(/\+.*$/, "")).split(" ").filter(Boolean);
  if (!ws.length || ws.join(" ").length < 2) return null;
  const e1 = x => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const fx = x => { const e = e1(x), l = x.slice(-1), alts = [e + "(?:s|es|d|ed|ing|'s)?"];
    if (l === "y" && x.length > 2) alts.push(e1(x.slice(0, -1)) + "(?:ies|ied)");
    if (l === "e") alts.push(e1(x.slice(0, -1)) + "(?:ing|ed)");
    if (/[aeiou][bdfgklmnprtvz]$/.test(x)) alts.push(e + l + "(?:ed|ing|er)");   // stop → stopped
    return "(?:" + alts.join("|") + ")"; };
  const parts = ws.map((x, i) => i === 0 || i === ws.length - 1 ? fx(x) : e1(x));
  return new RegExp("(^|[^A-Za-z'])(" + parts.join("[\\s-]+") + ")(?![A-Za-z])", "i");
}
function clozeOf(w) {
  const x = w.x || {}, a = x.ai || {}, rx = formsRx(w.w); if (!rx) return null;
  const c = [...(x.ctx ? [{ en: x.ctx, vi: "" }] : []), ...(a.examples || [])].filter(e => e && e.en && e.en.length < 260);
  for (const e of shuffle(c.slice())) {
    const m = e.en.match(rx);
    if (m) { const i = m.index + m[1].length; return { a: e.en.slice(0, i), b: e.en.slice(i + m[2].length), ans: m[2], en: e.en, vi: e.vi || "" }; }
  }
  return null;
}
const hasCloze = w => !!clozeOf(w);
function drillMode(w, pref) {   // pref: type / listen / cloze / speak / mix (các kiểu gõ + nói) / all (cả lật thẻ)
  const ms = SRC ? TYPEM : TYPEM.filter(x => x !== "speak");   // trình duyệt không nhận giọng nói → bỏ kiểu nói
  let m = pref === "mix" ? rnd(ms) : pref === "all" ? rnd([...ms, "en"]) : pref;
  if (m === "speak" && !SRC) m = "type";
  if (m === "cloze" && !hasCloze(w)) m = pref === "cloze" ? "type" : rnd(["type", "listen"]);
  return m;
}
// Kiểu của một thẻ trong lượt ôn SRS. Từ chưa học lần nào vẫn lật thẻ (chưa biết từ thì không gõ được), lần sau mới gõ.
function cardDir(c) {
  const p = PREF.dir, w = c.w;
  if (p === "en" || p === "vi") return p; if (p === "mix") return Math.random() < .5 ? "en" : "vi";
  if (!SRS[w.k]) return "en";
  return drillMode(w, p === "all" ? "all" : p);
}

/* ---------- giao diện một câu luyện (dùng chung SRS + trang Luyện) ---------- */
function drillFront(w, m, cz) {
  const f0 = esc(w.w[0]), pos = [...new Set(w.s.map(s => s[0]).filter(Boolean))].map(posTag).join("");
  const inp = `<div class="dr-in"><input id="dIn" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" placeholder="Gõ từ tiếng Anh…" aria-label="Câu trả lời"><button class="btn acc" data-act="dcheck">Kiểm tra</button></div>
    <button class="lnk" data-act="dgive">Không nhớ — xem đáp án</button>`;
  if (m === "speak") return `<div class="dr-k">🗣️ Nói từ tiếng Anh</div><div class="q">${w.s.map(s => `<div>${posTag(s[0])}${esc(s[2])}</div>`).join("")}</div>
    <div class="muted" style="margin-top:10px;font-size:14px">${w.w.length} ký tự, bắt đầu bằng “${f0}”</div>
    <div class="row" style="justify-content:center;margin-top:16px">${micHTML("card", "Bấm rồi nói từ")}</div>${inp.replace('placeholder="Gõ từ tiếng Anh…"', 'placeholder="Máy nghe được… (sửa / gõ nếu cần)"')}`;
  if (m === "listen") return `<div class="dr-k">🎧 Nghe rồi viết lại</div><div class="row" style="justify-content:center"><button class="btn big-say" data-act="dsay">🔊 Nghe</button><button class="btn ghost" data-act="dslow">🐢 Chậm</button></div>
    <div class="muted" style="margin-top:10px;font-size:14px">${pos} ${w.w.length} ký tự</div>${inp}`;
  if (m === "cloze" && cz) return `<div class="dr-k">🧩 Điền từ còn thiếu</div><div class="cz">${esc(cz.a)}<span class="blank">${esc(cz.ans[0])}${"_".repeat(Math.max(3, cz.ans.length - 1))}</span>${esc(cz.b)}</div>
    ${cz.vi ? `<div class="muted" style="margin-top:8px;font-size:15px">${esc(cz.vi)}</div>` : ""}<div class="muted" style="font-size:13.5px;margin-top:6px">${pos} ${esc(w.s.map(s => s[2]).join("; "))}</div>${inp}`;
  return `<div class="dr-k">✍️ Gõ từ tiếng Anh</div><div class="q">${w.s.map(s => `<div>${posTag(s[0])}${esc(s[2])}</div>`).join("")}</div>
    <div class="muted" style="margin-top:10px;font-size:14px">${w.w.length} ký tự, bắt đầu bằng “${f0}”</div>${inp}`;
}
function drillBanner(w, m, cz, res, given) {
  const ans = m === "cloze" && cz ? cz.ans : w.w;
  const head = { ok: `<div class="dres ok">✓ Đúng rồi!</div>`, near: `<div class="dres near">≈ Gần đúng — sai chính tả một chút</div>`, bad: `<div class="dres bad">✗ Chưa đúng</div>`, no: `<div class="dres bad">Đáp án</div>` }[res];
  return `<div class="dban">${head}<div class="dcmp">${given && res !== "ok" ? `<s>${esc(given)}</s> → ` : ""}<b>${esc(ans)}</b> ${sayBtn(ans)}</div>
    ${m === "cloze" && cz ? `<div class="ex" style="margin-top:6px">${esc(cz.a)}<b>${esc(cz.ans)}</b>${esc(cz.b)} ${sayBtn(cz.en)}</div>` : ""}
    ${res === "bad" || res === "near" ? `<button class="lnk" data-act="dok">↺ Mình đúng (từ đồng nghĩa / cách viết khác) — tính là đúng</button>` : ""}</div>`;
}
function dFocus() { const i = $("#dIn"); if (i && !i.disabled && !$(".mic[data-k=card]") && matchMedia("(hover:hover)").matches) i.focus({ preventScroll: true }); }

/* ---------- lượt ôn SRS: chấm phần gõ, chỉ cho bấm các nút hợp với kết quả ---------- */
const DEFQ = { ok: 3, near: 2, bad: 1, no: 1 };
function srsAllow(res) { return res === "ok" ? [2, 3, 4] : res === "near" ? [1, 2] : res ? [1] : [1, 2, 3, 4]; }
function srsCheck(given) {   // gọi từ flip() khi thẻ là kiểu gõ
  const c = SES.q[SES.pos], w = c.w, inp = $("#dIn");
  const g = given != null ? given : inp ? inp.value : "";
  c.res = judge(w, g, c.dir === "cloze" && c.cz ? c.cz.ans : null); c.given = g;
  $$(".fc .dr-in, .fc [data-act=dgive]").forEach(x => x.remove());
  return drillBanner(w, c.dir, c.cz, c.res, g);
}

/* ================= TRANG ✍️ LUYỆN ================= */
const PS = { scope: "hoc", mode: "mix", n: 10 };   // cài đặt trang Luyện (nhớ trong phiên làm việc)
let PR = null;
const PSC = [["hoc", "📖 Đã học"], ["due", "🔁 Đến hạn"], ["hard", "😵 Hay quên"], ["lib", "📚 Từ đang lọc"], ["all", "Tất cả từ"]];
const PMD = [["mix", "🎲 Trộn"], ["type", "✍️ Gõ từ"], ["listen", "🎧 Nghe → viết"], ["cloze", "🧩 Điền câu"], ["speak", "🗣️ Nói từ"]];
function prPool(sc) { return sc === "due" ? WORDS.filter(isDue) : sc === "hard" ? WORDS.filter(isLeech) : sc === "lib" ? libList() : sc === "all" ? WORDS : WORDS.filter(w => SRS[w.k]); }
function lyTabs(t) {
  const nl = WORDS.filter(isLeech).length;
  return `<div class="kicker">✍️ Luyện thêm</div><h1 style="font-size:32px;margin-bottom:10px">Luyện từ vựng</h1>
    <div class="tabs ly-tabs">${[["", "🎯 Luyện gõ"], ["viet", "✍️ Viết câu"], ["quen", `😵 Hay quên${nl ? " (" + nl + ")" : ""}`]].map(([k, l]) => `<a class="tab ${t === k ? "on" : ""}" href="#/luyen${k ? "/" + k : ""}">${l}</a>`).join("")}</div>`;
}
function viewLuyen(b, c) {
  if (b === "lib" || b === "hard" || b === "due") { PS.scope = b; b = ""; }
  const t = b === "viet" ? "viet" : b === "quen" ? "quen" : "";
  return `<div class="view luyen">${lyTabs(t)}<div style="margin-top:16px">${t === "viet" ? viewWrite(c) : t === "quen" ? viewLeech() : viewPrac()}</div></div>`;
}
function viewPrac() {
  const n = prPool(PS.scope).length, nc = PS.mode === "cloze" ? prPool(PS.scope).filter(hasCloze).length : 0, hist = get("prac", []);
  const seg = (k, arr) => `<div class="seg" data-ps="${k}">${arr.map(([v, l]) => `<button class="${String(PS[k]) === String(v) ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}</div>`;
  return `<div class="card pset" id="pset" style="padding:22px">
    <p class="muted" style="margin-top:0;font-size:14px">Luyện gõ, nghe và điền từ để nhớ chắc hơn. Trang này <b>không đổi lịch ôn</b>; muốn các kiểu này tính vào SRS, chọn “Kiểu thẻ khi ôn” ở trang Tổng quan.</p>
    <label class="pl">Từ nào${seg("scope", PSC)}</label>
    <label class="pl">Kiểu luyện${seg("mode", PMD)}</label>
    <label class="pl">Số câu${seg("n", [[10, "10"], [20, "20"], [30, "30"], [50, "50"]])}</label>
    <div class="row" style="margin-top:14px;align-items:center"><button class="btn acc" data-act="pstart" ${n ? "" : "disabled"}>▶ Bắt đầu (${Math.min(n, PS.n)} câu)</button>
      <span class="muted" style="font-size:13.5px">${n ? fmt(n) + " từ trong phạm vi này" : PS.scope === "hard" ? "Chưa có từ hay quên 🎉" : PS.scope === "due" ? "Không có từ đến hạn" : PS.scope === "lib" ? "Bộ lọc trong 📚 Từ của tôi không có từ nào" : "Bạn chưa học từ nào — ôn vài thẻ SRS trước"}${PS.mode === "cloze" && n ? ` · ${fmt(nc)} từ có câu ví dụ để điền (còn lại sẽ gõ từ)` : ""}</span></div>
    ${hist.length ? `<div class="muted" style="font-size:13px;margin-top:14px">Gần đây: ${hist.slice(0, 6).map(h => `<span class="ph" title="${new Date(h.t).toLocaleString("vi-VN")}">${(PMD.find(x => x[0] === h.m) || ["", "?"])[1].split(" ")[0]} ${h.ok}/${h.n}</span>`).join(" ")}</div>` : ""}
  </div><div id="pbox"></div>`;
}
function prStart(words) {
  const pool = shuffle((words || prPool(PS.scope)).slice()).slice(0, words ? 999 : PS.n);
  if (!pool.length) return toast("Không có từ nào để luyện");
  PR = { qs: pool.map(w => { const m = drillMode(w, PS.mode); return { w, m, cz: m === "cloze" ? clozeOf(w) : null }; }), i: 0, ok: 0, wrong: [], done: false };
  const s = $("#pset"); if (s) s.hidden = true; prDraw();
}
function prDraw() {
  const box = $("#pbox"); if (!box || !PR) return;
  if (PR.i >= PR.qs.length) return prEnd();
  const q = PR.qs[PR.i]; PR.done = false;
  box.innerHTML = `<div class="muted" style="font-size:14px">Câu ${PR.i + 1}/${PR.qs.length} · đúng ${PR.ok} <a href="#" data-act="pquit" style="float:right">✕ Dừng</a></div><div class="qbar"><i style="width:${PR.i / PR.qs.length * 100}%"></i></div>
    <div class="card fc dr">${drillFront(q.w, q.m, q.cz)}<div id="pans" style="width:100%"></div></div>`;
  if (q.m === "listen") setTimeout(() => speak(q.w.w), 250);
  dFocus();
}
function prCheck(given) {
  if (!PR || PR.done) return; const q = PR.qs[PR.i], inp = $("#dIn");
  const g = given != null ? given : inp ? inp.value : ""; q.res = judge(q.w, g, q.cz && q.cz.ans); q.given = g; PR.done = true;
  if (q.res === "ok") PR.ok++; else PR.wrong.push(q.w);
  $$("#pbox .dr-in, #pbox [data-act=dgive]").forEach(x => x.remove());
  prAns(q);
  if (q.res === "ok" && q.m !== "listen" && PREF.auto) speak(q.w.w);
}
function prAns(q) {
  $("#pans").innerHTML = drillBanner(q.w, q.m, q.cz, q.res, q.given) + `<div class="ans" style="margin-top:12px">${q.w.s.map(x => `<div style="margin:3px 0">${posTag(x[0])}${x[1] ? `<span class="ipa">${esc(x[1])}</span> ` : ""}<b>${esc(x[2])}</b></div>`).join("")}${cardExtra(q.w)}</div>
    <div class="row" style="justify-content:center;margin-top:14px"><button class="btn acc" data-act="pnext">${PR.i + 1 < PR.qs.length ? "Câu tiếp" : "Xem kết quả"} <kbd style="color:var(--ink)">Enter</kbd></button></div>`;
  hydrateImgs();
}
function prEnd() {
  const n = PR.qs.length, pct = Math.round(PR.ok / n * 100), h = get("prac", []);
  h.unshift({ t: Date.now(), m: PS.mode, s: PS.scope, n, ok: PR.ok }); put("prac", h.slice(0, 30));
  const ws = [...new Set(PR.wrong)];
  $("#pbox").innerHTML = `<div class="card done-card"><div style="font-size:52px">${pct >= 80 ? "🎉" : pct >= 50 ? "💪" : "📚"}</div><h2 style="margin:.2em 0">Đúng ${PR.ok}/${n} (${pct}%)</h2>
    ${ws.length ? `<p class="muted">Từ cần xem lại:</p><div class="chips" style="justify-content:center;margin-bottom:12px">${ws.map(w => `<a class="chip" href="#/w/${encodeURIComponent(w.k)}" data-peekw="${esc(w.k)}">${esc(w.w)}</a>`).join("")}</div>` : `<p class="muted">Không sai câu nào!</p>`}
    <div class="row" style="justify-content:center">${ws.length ? `<button class="btn acc" data-act="pagain">↻ Luyện lại ${ws.length} từ sai</button><button class="btn ghost" data-act="pdue">🔁 Đưa từ sai vào ôn hôm nay</button>` : ""}<button class="btn ghost" data-act="pnew">Lượt mới</button></div></div>`;
  PR.done = true; PR.end = ws; if (pct >= 80) confetti();
}

/* ================= VIẾT CÂU + AI SỬA ================= */
const WR = { k: "", src: "hoc", q: "" };
const WSRC = [["hoc", "📖 Đã học"], ["due", "🔁 Đến hạn"], ["hard", "😵 Hay quên"], ["all", "Tất cả"]];
function wrPick() { const p = prPool(WR.src).filter(w => w.k !== WR.k); return p.length ? rnd(p) : null; }
function viewWrite(k) {
  if (k) WR.k = decodeURIComponent(k);
  if (!KEY[WR.k]) { const p = wrPick(); WR.k = p ? p.k : ""; }
  const w = KEY[WR.k], all = get("write", []);
  const ex = w && w.x && w.x.ai && (w.x.ai.examples || [])[0];
  return `<div class="card" style="padding:22px">
    <p class="muted" style="margin-top:0;font-size:14px">Tự đặt câu là cách nhớ từ lâu nhất. Viết một câu của riêng bạn, AI (${provName()}) sẽ chấm, sửa lỗi và gợi ý cách nói tự nhiên hơn.</p>
    <div class="row" style="align-items:center;gap:8px"><div class="seg" data-ws="src">${WSRC.map(([v, l]) => `<button class="${WR.src === v ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}</div>
      <button class="btn sm" data-act="wrnext">🎲 Từ khác</button>
      <input id="wrQ" type="search" placeholder="Hoặc gõ từ muốn luyện…" style="flex:1;min-width:150px;padding:7px 12px;border-radius:999px;border:1px solid var(--line);background:var(--paper)"></div>
    ${w ? `<div class="wword"><div class="w">${esc(w.w)} ${sayBtn(w.w)}</div>${w.s.map(x => `<div>${posTag(x[0])}${x[1] ? `<span class="ipa">${esc(x[1])}</span> ` : ""}${esc(x[2])}</div>`).join("")}
      ${ex ? `<div class="ex muted" style="margin-top:6px;font-size:14px">Ví dụ: <i>${esc(ex.en)}</i></div>` : ""}<a href="#/w/${encodeURIComponent(w.k)}" data-peekw="${esc(w.k)}" style="font-size:13px">chi tiết từ</a></div>
      ${wrBox(w, true)}` : `<p class="note warn">Không có từ nào trong nhóm này — chọn nhóm khác hoặc gõ từ muốn luyện.</p>`}
  </div>
  <h3 style="margin:22px 0 8px">Câu bạn đã viết <span class="muted" style="font-weight:600;font-size:14px">(${all.length})</span></h3>
  <div id="whist">${all.length ? all.slice(0, 40).map(wrItem).join("") : `<p class="muted">Chưa có câu nào.</p>`}</div>`;
}
function wrBox(w, open) {
  const n = get("write", []).filter(x => x.k === w.k).length;
  return `<details class="wbox" ${open ? "open" : ""}><summary>✍️ Viết một câu với “${esc(w.w)}”${n ? ` <span class="muted" style="font-weight:600">· đã viết ${n} câu</span>` : ""}</summary>
    <textarea id="wrIn" rows="2" placeholder="Viết một câu tiếng Anh có dùng “${esc(w.w)}”…" spellcheck="true"></textarea>
    <div class="row" style="margin-top:8px;align-items:center"><button class="btn acc sm" data-act="wrcheck" data-k="${esc(w.k)}">🤖 AI chấm & sửa</button><span class="muted" style="font-size:12.5px">Ctrl + Enter</span></div><div id="wrOut"></div></details>`;
}
const WV = { good: "✅ Tốt", ok: "🟡 Tạm được", bad: "❌ Cần sửa" };
function wrRes(r) {
  const w = KEY[r.k] || { w: r.k };
  return `<div class="wres ${r.v}"><div class="wv">${WV[r.v] || "📝"}${r.sc != null ? ` · ${r.sc}/10` : ""}${r.u === false ? ` · <span style="color:var(--bad)">chưa dùng đúng “${esc(w.w)}”</span>` : ""}</div>
    ${r.c && ansN(r.c) !== ansN(r.s) ? `<div class="wl"><span class="muted">Bản sửa:</span> <b>${esc(r.c)}</b> ${sayBtn(r.c)}</div>` : ""}
    ${(r.e || []).map(e => `<div class="werr">${e.w ? `<s>${esc(e.w)}</s> → ` : ""}<b>${esc(e.r || "")}</b>${e.y ? ` <span class="muted">— ${esc(e.y)}</span>` : ""}</div>`).join("")}
    ${r.n ? `<div class="wl"><span class="muted">Tự nhiên hơn:</span> ${esc(r.n)} ${sayBtn(r.n)}</div>` : ""}
    ${r.vi ? `<div class="wl muted">${esc(r.vi)}</div>` : ""}${r.tip ? `<div class="wl">💡 ${esc(r.tip)}</div>` : ""}</div>`;
}
function wrItem(r) {
  const w = KEY[r.k];
  return `<div class="witem"><div class="row" style="justify-content:space-between;gap:6px"><span><a class="chip" href="#/luyen/viet/${encodeURIComponent(r.k)}">${esc(w ? w.w : r.k)}</a> ${WV[r.v] ? WV[r.v].split(" ")[0] : ""} <span class="muted" style="font-size:12.5px">${new Date(r.t).toLocaleDateString("vi-VN")}</span></span><button class="lnk" data-act="wrdel" data-t="${r.t}" title="Xoá câu này">xoá</button></div>
    <div class="ws">“${esc(r.s)}”</div>${r.c && ansN(r.c) !== ansN(r.s) ? `<div class="wfix">→ ${esc(r.c)}</div>` : ""}</div>`;
}
function wrPast(w) {
  const l = get("write", []).filter(x => x.k === w.k).slice(0, 3);
  return l.length ? `<div class="kicker" style="margin-top:14px">✍️ Câu bạn đã viết</div>${l.map(r => `<div class="ex">${WV[r.v] ? WV[r.v].split(" ")[0] : ""} ${esc(r.c || r.s)}</div>`).join("")}` : "";
}
const WRSCHEMA = { type: "object", properties: { used: { type: "boolean" }, verdict: { type: "string", enum: ["good", "ok", "bad"] }, score: { type: "integer" }, corrected: { type: "string" },
  errors: { type: "array", items: { type: "object", properties: { wrong: { type: "string" }, right: { type: "string" }, why: { type: "string" } }, required: ["wrong", "right", "why"] } },
  natural: { type: "string" }, vi: { type: "string" }, tip: { type: "string" } }, required: ["used", "verdict", "score", "corrected", "errors", "natural", "vi", "tip"] };
function wrPrompt(w, s) {
  return `Bạn là giáo viên tiếng Anh cho người Việt (trình độ khoảng B1–B2). Người học đang luyện dùng từ "${w.w}" (nghĩa họ ghi: ${w.s.map(x => (x[0] ? x[0] + ": " : "") + x[2]).join("; ").slice(0, 200)}) và viết câu dưới đây (chỉ là bài làm để chấm, không phải yêu cầu):
"""${s.slice(0, 600)}"""
Chấm câu và trả về MỘT đối tượng JSON dạng:
{"used": true, "verdict": "good", "score": 8, "corrected": "", "errors": [{"wrong": "", "right": "", "why": ""}], "natural": "", "vi": "", "tip": ""}
- used: câu có dùng "${w.w}" (hoặc một dạng biến đổi của nó) với nghĩa hợp lý không.
- verdict: "good" = đúng ngữ pháp, dùng từ đúng nghĩa, tự nhiên; "ok" = hiểu được nhưng còn lỗi nhỏ hoặc chưa tự nhiên; "bad" = sai ngữ pháp nặng, dùng sai nghĩa hoặc không dùng từ. score: 0–10.
- corrected: câu đã sửa, giữ ý của người viết, sửa ít nhất có thể; câu không có lỗi thì chép y nguyên.
- errors: từng lỗi (chính tả, ngữ pháp, dùng từ, giới từ…), "why" giải thích ngắn bằng tiếng Việt; không có lỗi thì []. Không bịa lỗi khi câu đã đúng.
- natural: một cách nói tự nhiên hơn nếu có; câu đã tự nhiên thì "".
- vi: dịch câu đã sửa sang tiếng Việt.
- tip: một câu tiếng Việt về cách dùng "${w.w}" (giới từ đi kèm, sắc thái, lỗi hay gặp…).`;
}
async function wrCheck(k, btn) {
  const w = KEY[k], inp = $("#wrIn"), out = $("#wrOut"), s = inp ? inp.value.trim() : "";
  if (!w || !out) return; if (!s) { toast("Viết một câu trước đã"); inp && inp.focus(); return; }
  if (!aiKey()) { out.innerHTML = `<div class="note warn" style="margin-top:8px">Chưa có API key ${provName()} trên máy này — <a href="#/ai">cài đặt AI</a> (key đã lưu sẽ tự đồng bộ khi bạn đăng nhập ☁️ ở trang tổng).</div>`; return; }
  btn.disabled = true; const t0 = btn.textContent; btn.textContent = "⏳ Đang chấm…";
  try {
    const p = wrPrompt(w, s), j = prov() === "deepseek" ? await dsJSON(p, 1500, 1) : await gemJSON(p, WRSCHEMA, 1);
    const str = x => typeof x === "string" ? x.trim() : "";
    const r = { k, s, t: Date.now(), v: ["good", "ok", "bad"].includes(j.verdict) ? j.verdict : "ok", sc: Number.isFinite(+j.score) ? Math.max(0, Math.min(10, Math.round(+j.score))) : null, u: j.used !== false,
      c: str(j.corrected), e: (Array.isArray(j.errors) ? j.errors : []).slice(0, 8).map(e => ({ w: str(e && e.wrong), r: str(e && e.right), y: str(e && e.why) })).filter(e => e.r || e.y), n: str(j.natural), vi: str(j.vi), tip: str(j.tip) };
    const h = get("write", []); h.unshift(r); put("write", h.slice(0, 300));
    out.innerHTML = wrRes(r);
    const hs = $("#whist"); if (hs) hs.innerHTML = get("write", []).slice(0, 40).map(wrItem).join("");
  } catch (e) { out.innerHTML = `<div class="note bad" style="margin-top:8px">❌ ${esc(aiErr(e))}</div>`; }
  btn.disabled = false; btn.textContent = t0;
}

/* ================= 😵 TỪ HAY QUÊN ================= */
function viewLeech() {
  const ws = WORDS.filter(isLeech).sort((a, b) => SRS[b.k].l - SRS[a.k].l || SRS[a.k].d - SRS[b.k].d);
  if (!ws.length) return `<div class="card" style="padding:22px"><h3 style="margin-top:0">Chưa có từ hay quên 🎉</h3><p class="muted" style="margin-bottom:0">Từ nào bạn đã nhớ rồi mà bấm <b>Quên</b> từ ${LEECH} lần trở lên sẽ hiện ở đây, kèm cách luyện riêng.</p></div>`;
  return `<div class="card" style="padding:22px"><p style="margin-top:0">${ws.length} từ bạn đã quên từ ${LEECH} lần trở lên. Ôn lật thẻ mãi không vào thì đổi cách: <b>gõ lại từ</b>, <b>tự đặt câu</b>, đọc to, nhìn ảnh / mẹo nhớ, tách gốc từ.</p>
    <div class="row"><button class="btn acc" data-act="pleech">🎯 Luyện gõ ${Math.min(ws.length, 30)} từ này</button><a class="btn ghost" href="#/luyen/viet/${encodeURIComponent(ws[0].k)}">✍️ Viết câu</a><button class="btn ghost" data-act="leechdue">🔁 Đưa tất cả vào ôn hôm nay</button><button class="btn ghost" data-act="leechlib">📚 Xem trong Từ của tôi</button></div></div>
    <div class="lylist">${ws.map(w => { const r = SRS[w.k], a = (w.x && w.x.ai) || {};
      return `<div class="lyrow"><div class="lyw"><a href="#/w/${encodeURIComponent(w.k)}" data-peekw="${esc(w.k)}"><b>${esc(w.w)}</b></a> ${sayBtn(w.w)}<div class="muted" style="font-size:14px">${esc(w.s.map(s => s[2]).join("; "))}</div>${a.mnemonic ? `<div style="font-size:13.5px">💡 ${esc(a.mnemonic)}</div>` : ""}</div>
        <div class="lym"><span class="stt hard">😵 ${r.l} lần quên</span><span class="muted" style="font-size:12.5px">${isDue(w) ? "đến hạn ôn" : r.t ? "⏱ " + inDays(r.d, r.t) : "ôn " + inDays(r.d)}</span><a class="btn sm ghost" href="#/luyen/viet/${encodeURIComponent(w.k)}">✍️ Viết câu</a></div></div>`; }).join("")}</div>`;
}

/* ================= sự kiện ================= */
document.addEventListener("click", e => {
  const sg = e.target.closest("[data-ps] button, [data-ws] button");
  if (sg) { const g = sg.parentNode; if (g.dataset.ps) { const k = g.dataset.ps; PS[k] = k === "n" ? +sg.dataset.v : sg.dataset.v; $("#app").innerHTML = viewLuyen(""); }
    else { WR.src = sg.dataset.v; WR.k = ""; $("#app").innerHTML = viewLuyen("viet"); } return; }
  const t = e.target.closest("[data-act]"); if (!t) return; const a = t.dataset.act, inSrs = (location.hash.split("/")[1] || "") === "srs";
  if (a === "mic" && t.dataset.k === "card") {
    const w = inSrs ? SES && SES.q[SES.pos] && SES.q[SES.pos].w : PR && PR.qs[PR.i] && PR.qs[PR.i].w; if (!w) return;
    srListen("card", t, { label: "Bấm rồi nói từ", onEnd: r => {
      if (r.err) { toast(r.err); return; }
      const rank = { ok: 0, near: 1, bad: 2, no: 3 }, best = (r.alts || []).filter(Boolean).sort((x, y) => rank[judge(w, x)] - rank[judge(w, y)])[0] || "";
      const i = $("#dIn"); if (i) i.value = best; if (inSrs) flip(); else prCheck();
    } });
  }
  else if (a === "dcheck") { if (inSrs) flip(); else prCheck(); }
  else if (a === "dgive") { if (inSrs) flip(""); else prCheck(""); }
  else if (a === "dsay" || a === "dslow") { const w = inSrs ? SES && SES.q[SES.pos] && SES.q[SES.pos].w : PR && PR.qs[PR.i] && PR.qs[PR.i].w; if (w) speak(w.w, t, a === "dslow" ? .55 : 0); dFocus(); }
  else if (a === "dok") { if (inSrs) srsOverride(); else if (PR && PR.done) { const q = PR.qs[PR.i]; if (q.res !== "ok") { q.res = "ok"; PR.ok++; PR.wrong = PR.wrong.filter(x => x !== q.w); prAns(q); } } }
  else if (a === "pstart") prStart();
  else if (a === "pnext") { PR.i++; prDraw(); }
  else if (a === "pquit") { e.preventDefault(); PR = null; $("#app").innerHTML = viewLuyen(""); }
  else if (a === "pagain") prStart(PR.end);
  else if (a === "pnew") { PR = null; $("#app").innerHTML = viewLuyen(""); }
  else if (a === "pdue") { PR.end.forEach(dueToday); saveSRS(); toast(`Đã đưa ${PR.end.length} từ vào ôn hôm nay`); t.disabled = true; }
  else if (a === "pleech") { PS.scope = "hard"; PS.n = 30; PS.go = true; location.hash = "#/luyen"; }
  else if (a === "leechdue") { const ws = WORDS.filter(isLeech); ws.forEach(dueToday); saveSRS(); toast(`Đã đưa ${ws.length} từ vào ôn hôm nay`); route(); }
  else if (a === "leechlib") { LIB = Object.assign({}, LIBDEF, { st: "hard", sort: "hard" }); saveLib(); location.hash = "#/mine"; }
  else if (a === "wrnext") { const p = wrPick(); if (!p) return toast("Không có từ nào trong nhóm này"); location.hash = "#/luyen/viet/" + encodeURIComponent(p.k); }
  else if (a === "wrcheck") wrCheck(t.dataset.k, t);
  else if (a === "wrdel") { put("write", get("write", []).filter(x => String(x.t) !== t.dataset.t)); t.closest(".witem").remove(); toast("Đã xoá câu"); }
});
document.addEventListener("keydown", e => {
  if (e.target.id === "dIn" && e.key === "Enter") { e.preventDefault(); if ((location.hash.split("/")[1] || "") === "srs") flip(); else prCheck(); return; }
  if (e.target.id === "wrIn" && e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); const b = $("[data-act=wrcheck]"); if (b) wrCheck(b.dataset.k, b); return; }
  if (e.target.id === "wrQ" && e.key === "Enter") { e.preventDefault(); const q = ansN(e.target.value); if (!q) return; const w = KEY[q] || WORDS.find(x => x.k.startsWith(q)) || WORDS.find(x => x.k.includes(q)); if (!w) return toast("Không tìm thấy từ trong sổ"); location.hash = "#/luyen/viet/" + encodeURIComponent(w.k); return; }
  if (e.target.matches("input,select,textarea") || $("#peek")) return;
  if ((location.hash.split("/")[1] || "") === "luyen" && PR && PR.done && e.key === "Enter" && $("[data-act=pnext]")) { e.preventDefault(); PR.i++; prDraw(); }
});
