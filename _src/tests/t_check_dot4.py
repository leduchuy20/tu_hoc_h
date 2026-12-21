"""Test 🩺 Kiểm tra sổ · đợt 4 (ktData + ktDataHTML, không cần mạng) và sửa từ IN HOA nhận từ extension (bug 6, 21/12/2026).
Chạy: server tĩnh cổng 8765 phục vụ thư mục CHA của goc_tu_hoc, rồi  python _src/tests/t_check_dot4.py"""
from playwright.sync_api import sync_playwright
BASE = "http://localhost:8765/goc_tu_hoc/tu_vung/so_tu_vung.html"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx = b.new_context(viewport={"width": 1200, "height": 900})
    ctx.route("https://fonts.googleapis.com/**", lambda r: r.fulfill(status=200, body=""))
    pg = ctx.new_page(); cons = []; pg.on("pageerror", lambda e: cons.append(str(e)))
    pg.goto(BASE); pg.wait_for_timeout(5500)   # qua mốc mineCaseFix (4,5 giây)
    # ---------- bug 6: wCase ----------
    r = pg.evaluate("""() => [wCase("VERSE", {word: "VERSE", lemma: "verse"}), wCase("NASA", {word: "NASA", lemma: "NASA"}), wCase("CEO"), wCase("HOALONG"),
      wCase("Verse"), wCase("verse"), wCase("PUT UP WITH", {word: "put up with"}), wCase("A"), wCase("IPHONE", {word: "iPhone"})]""")
    ok(r == ["verse", "NASA", "CEO", "hoalong", "Verse", "verse", "put up with", "A", "iPhone"], "wCase: VERSE→verse, NASA / CEO giữ, không AI + dài → thường, chữ thường / có chữ thường giữ, cụm, iPhone (%s)" % r)
    # nhận từ extension: chữ in hoa → chữ thường, ai.word cũng sửa; viết tắt giữ
    r = pg.evaluate("""() => { const ai = JSON.stringify({ found: true, word: "QUIXOTIC", lemma: "quixotic", senses: [{ pos: "adj", ipa: "/kwɪkˈsɒtɪk/", vi: "viển vông", ex: "a quixotic plan" }], examples: [{ en: "a quixotic plan", vi: "" }] });
      const ai2 = JSON.stringify({ found: true, word: "UNESCO", lemma: "UNESCO", senses: [{ pos: "n", ipa: "", vi: "tổ chức UNESCO", ex: "x" }], examples: [{ en: "x", vi: "" }] });
      const r = inboxApply([{ w: "QUIXOTIC", act: "add", ctx: "a QUIXOTIC plan", t: Date.now(), ai }, { w: "UNESCO", act: "add", ctx: "", t: Date.now(), ai: ai2 }]);
      const m = get("mine", {}); return [r.add, m.quixotic && m.quixotic.w, m.quixotic && m.quixotic.ai.word, m.unesco && m.unesco.w, KEY.quixotic && KEY.quixotic.w]; }""")
    ok(r == [2, "quixotic", "quixotic", "UNESCO", "quixotic"], "nhận từ extension: QUIXOTIC → quixotic (cả ai.word, thẻ hiện chữ thường); UNESCO giữ (%s)" % r)
    # sửa bản ghi cũ đã lưu (như “verse” trên mây)
    r = pg.evaluate("""() => { const m = get("mine", {}); m.verse = { w: "VERSE", at: 1, up: 5, s: [["n", "", "thơ"]], ai: { word: "VERSE", lemma: "verse", senses: [] }, lemma: "verse", tags: [] };
      m.nasa = { w: "NASA", at: 1, up: 5, s: [["n", "", "NASA"]], ai: { word: "NASA", lemma: "NASA", senses: [] }, tags: [] }; put("mine", m);
      const n = mineCaseFix(); const x = get("mine", {}); return [n, x.verse.w, x.verse.ai.word, x.verse.up > 5, x.nasa.w, x.nasa.up, mineCaseFix()]; }""")
    ok(r == [1, "verse", "verse", True, "NASA", 5, 0], "mineCaseFix: VERSE → verse, up mới (để mọi máy lấy bản này); NASA giữ; chạy lại không đổi gì (%s)" % r)
    # ---------- đợt 4 ----------
    pg.evaluate("""() => { const t = today();
      const w1 = WORDS.find(w => !w.mine && w.s.length >= 2 && !FIX[w.k]); window.__w1 = w1.k; SRS[w1.k] = { r: 3, i: 10, e: 2.5, l: 0, n: 3, d: t - 40 };
      const m = get("mine", {}); m.zzfake = { w: "zzfake", at: Date.now(), up: Date.now(), s: [["n", "", "không có"]], ai: { found: false, word: "zzfake", senses: [] }, ctx: "", tags: [] };
      m.zzctx = { w: "zzctx", at: Date.now(), up: Date.now(), s: [["n", "", "thử"]], ai: { found: true, word: "zzctx", senses: [{ pos: "n", vi: "thử", ex: "zzctx here" }], examples: [{ en: "zzctx here" }] }, ctx: "This sentence has nothing in it.", tags: [] };
      m.zzdup = { w: "zzdup", at: Date.now(), up: Date.now(), s: [["n", "", "sự thử nghiệm"], ["n", "", "Sự thử  nghiệm."]], ai: { found: true, word: "zzdup", senses: [{ pos: "n", vi: "x", ex: "zzdup" }], examples: [{ en: "zzdup" }] }, ctx: "", tags: [] };
      m.zzpos = { w: "zzpos", at: Date.now(), up: Date.now(), s: [["n", "", "thuê"], ["v", "", "thuê"]], ai: { found: true, word: "zzpos", senses: [{ pos: "n", vi: "x", ex: "zzpos" }], examples: [{ en: "zzpos" }] }, ctx: "", tags: [] };
      put("mine", m); MINE = m; syncMine();
      FIX.zznone = { v: { 0: "nghĩa mồ côi" }, at: 1 }; XS.zznone2 = [{ p: "n", v: "web", t: 1 }];
      const w2 = WORDS.find(w => !w.mine && w.s.length === 1 && !FIX[w.k]); window.__w2 = w2.k; FIX[w2.k] = { v: { 3: "nghĩa ở chỗ không có" }, at: 1 };
      saveSRS(); }""")
    D = pg.evaluate("() => { const D = ktData(); return { pdf: D.pdf.map(x => x.k), pdfwhy: D.pdf.map(x => x.why.join('; ')), nf: D.nf, old: D.old, ctx: D.ctx.map(x => x.k), en: D.en.length, d2: D.d2.map(x => x.k + ':' + x.a + '=' + x.b), dang: D.dang.map(x => x.k), chk: D.chk.length }; }")
    known = {"term", "process", "spread", "tile", "burn the midnight oil", "bit", "clutter", "admission", "(constant)+companion", "deflate/ˌdiːˈfleɪt/", "get by (+on/in/with sth)"}
    got = set(D["pdf"])
    print("   F:", sorted(got)); print("   D2:", D["d2"][:8])
    ok(known <= got and len(got - known) == 0, "F lỗi tách PDF: đúng 11 mục đã biết, không thừa (%d)" % len(got))
    ok(any("phiên âm" in w for w in D["pdfwhy"]) and any("tên thẻ lạ" in w for w in D["pdfwhy"]) and any("loại từ thừa" in w for w in D["pdfwhy"]), "F ghi rõ lý do (phiên âm / tên thẻ / loại từ)")
    ok(D["nf"] == ["zzfake"], "C4 AI báo không phải từ thật: zzfake")
    ok(pg.evaluate("window.__w1") in D["old"], "B3 thẻ quá hạn 40 ngày được liệt kê")
    ok("zzctx" in D["ctx"], "C6 câu gặp không chứa từ: zzctx")
    ok("zzdup:1=2" in D["d2"] and not any(x.startswith("zzpos:") for x in D["d2"]) and not any(x.startswith(("worry:", "hire:", "rest:", "junior:")) for x in D["d2"]), "D2 nghĩa lặp (cùng loại từ, khác hoa / dấu câu) bị bắt; khác loại từ (thuê n / v, các từ sổ PDF) thì không")
    ok("zznone" in D["dang"] and "zznone2" in D["dang"] and pg.evaluate("window.__w2") in D["dang"], "D3 nghĩa sửa / nghĩa web trỏ tới từ không còn, nghĩa sửa ở vị trí không có")
    # ✏️ Sửa nghĩa đúng chỗ sai thì hết báo F
    pg.evaluate("() => { const w = KEY.term; const i = baseS(w).findIndex(s => /[ˈɜ]/.test(s[2])); FIX.term = { v: { [i]: 'Gọi là, đặt tên là' }, at: Date.now() }; applyFix(w); }")
    ok("term" not in pg.evaluate("() => ktData().pdf.map(x => x.k)"), "sửa nghĩa bằng ✏️ Sửa nghĩa → F không báo nữa")
    # Bỏ qua
    pg.evaluate("() => { const o = get('ktok', {}); o['pdf:bit'] = 1; o['nf:zzfake'] = 1; o['ctx:zzctx'] = 1; o['d2:zzdup'] = 1; put('ktok', o); }")
    D2 = pg.evaluate("() => { const D = ktData(); return [D.pdf.some(x => x.k === 'bit'), D.nf.length, D.ctx.some(x => x.k === 'zzctx'), D.d2.some(x => x.k === 'zzdup')]; }")
    ok(D2 == [False, 0, False, False], "Bỏ qua (stv:ktok) ẩn đúng mục ở F / C4 / C6 / D2")
    # vẽ: các khung mới, ⚠️ đếm vào tổng
    pg.evaluate("() => { const o = get('ktok', {}); delete o['d2:zzdup']; put('ktok', o); }")
    h = pg.evaluate("() => { KT = { data: ktData() }; const d = document.createElement('div'); d.innerHTML = ktDataHTML(); document.body.appendChild(d); return [d.innerText, ktDataWarn(), d.querySelectorAll('[data-kti]').length]; }")
    t = h[0]
    ok(all(x in t for x in ["F · Lỗi khi tách sổ PDF", "B3 · Thẻ quá hạn", "D2 · Nghĩa lặp", "D3 · Ghi chép trỏ tới"]), "vẽ các khung đợt 4")
    ok(h[1] >= 9 and h[2] > 0, "mục ⚠️ (F…) cộng vào tổng cần xem (%d), có nút Bỏ qua" % h[1])
    ok(not cons, "không lỗi JS " + str(cons[:3]))
    b.close()
print("\n%s" % ("TẤT CẢ ĐẠT" if not errs else "%d LỖI" % len(errs)))
