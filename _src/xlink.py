"""Nối từ vựng giữa các khoá + mở rộng cho Passage (Oxford 5000).  Chạy:  python _src/xlink.py   (finalize.py tự gọi)

Đọc:  passage/oxford5000-passages/index.html (DATA), _src/word_form/families.txt, _src/goc_tu/data.js, tu_vung/so_tu_vung.html
Ghi:
  1. Khối <!-- OXX START … END --> vào passage/oxford5000-passages/index.html:
     - link sâu: #p<số đoạn>, #w/<alias>, #review (trang tổng và các khoá khác dùng)
     - popover từ: thêm dòng 🔤 Họ từ (Word form) · 🧬 Gốc từ · 📒 Sổ từ vựng nếu từ đó có ở khoá kia
  2. _src/word_form/ox.json  {dạng từ: [số đoạn, cấp, alias]}  → trang họ từ của Word form hiện “📖 Gặp trong Passage” (cần build lại word_form)
  3. _src/hub/ch.json khoá "ox" = danh sách 114 đoạn cho trang tổng (cần build lại hub)
Passage build lại (./build.sh) thì khối OXX mất → chạy lại file này (hoặc finalize.py).
"""
import os, re, json

S = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(S)
PX = os.path.join(R, "passage", "oxford5000-passages", "index.html")

def load_passage():
    s = open(PX, encoding="utf8").read()
    m = re.search(r"const DATA = (\{.*?\});\s*\nconst P = ", s, re.S)
    return s, json.loads(m.group(1))

def heads(w):  # "a, an" → ["a", "an"]; "bank" → ["bank"]
    return [x.strip().lower() for x in re.split(r",|/", w) if x.strip()]

def word_form_index():
    idx = {}
    for l in open(os.path.join(S, "word_form", "families.txt"), encoding="utf8").read().split("\n"):
        if not l or l.startswith("#"): continue
        f = l.split("|"); cols = [[] if c == "-" else c.split("/") for c in f[:6]]
        key = (cols[0] or cols[2] or cols[3])[0]
        for c in cols:
            for w in c: idx.setdefault(w.lower(), key)
    return idx

def goc_tu_index():
    js = open(os.path.join(S, "goc_tu", "data.js"), encoding="utf8").read()
    out = {}
    # MODULES: mỗi bài {id,…, items:[{…, ex:[[từ, …], …]}, …]} — đọc thô bằng regex theo thứ tự bài/mục
    mods = re.split(r"\n\s*\{\s*id:\s*(\d+)", js)
    for i in range(1, len(mods), 2):
        mid, body = mods[i], mods[i + 1]
        for k, item in enumerate(re.split(r"\{\s*f:", body)[1:]):
            for w in re.findall(r'\[\s*"([A-Za-z][A-Za-z\- ]*)"\s*,\s*"', item.split("challenge")[0]):
                out.setdefault(w.lower(), f"{mid}/{k}")
    return out

def notebook():
    s = open(os.path.join(R, "tu_vung", "so_tu_vung.html"), encoding="utf8").read()
    D = json.loads(re.search(r'<script id="data"[^>]*>(.*?)</script>', s, re.S).group(1))
    nb, roots = {}, {}
    for x in D["words"]:
        k = x[0].lower(); nb[k] = k
        if len(x) > 2 and x[2]: roots[k] = f"{x[2][0][0]}/{x[2][0][1]}"
    return nb, roots

BLOCK = r"""<!-- OXX START · nối liên khoá + link sâu cho Passage (tạo bởi _src/xlink.py, đừng sửa tay) -->
<style id="oxx-style">
#pop .xl{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px;padding-top:8px;border-top:1px dashed rgba(127,127,127,.35)}
#pop .xl a{font-size:12.5px;font-weight:600;text-decoration:none;padding:3px 9px;border-radius:99px;border:1px solid rgba(127,127,127,.35);color:inherit;white-space:nowrap}
#pop .xl a:hover{border-color:currentColor}
</style>
<script>
(function(){
  var XL=__XL__;
  var UP="../../";
  function links(a){var x=XL[a];if(!x)return "";var h="";
    if(x[0])h+='<a href="'+UP+'word_form/word_form.html#/f/'+encodeURIComponent(x[0])+'" title="Xem cả họ từ trong khoá Word form">🔤 Họ từ</a>';
    if(x[1])h+='<a href="'+UP+'goc_tu.html#/m/'+x[1]+'" title="Xem gốc từ trong khoá Gốc từ">🧬 Gốc từ</a>';
    if(x[2])h+='<a href="'+UP+'tu_vung/so_tu_vung.html#/w/'+encodeURIComponent(x[2])+'" title="Từ này có trong Sổ từ vựng của bạn">📒 Sổ từ vựng</a>';
    return h?'<div class="xl">'+h+'</div>':"";}
  var pop=document.getElementById("pop");
  if(pop)new MutationObserver(function(){if(pop.querySelector(".xl"))return;var b=pop.querySelector("[data-learn]");if(!b)return;var h=links(b.getAttribute("data-learn"));if(h)pop.insertAdjacentHTML("beforeend",h);}).observe(pop,{childList:true});
  function hash(){var h=decodeURIComponent((location.hash||"").slice(1));if(!h)return;
    try{var m=h.match(/^p(\d+)$/);
      if(m){var i=+m[1]-1;if(i>=0&&i<P.length)go(i);}
      else if(h==="review"){if(view!=="review")document.getElementById("revBtn").click();}
      else if(h.indexOf("w/")===0){var a=h.slice(2);if(a in firstPara)go(firstPara[a],a);}
    }catch(e){console.warn("OXX",e);}}
  addEventListener("hashchange",hash);setTimeout(hash,0);
})();
</script>
<!-- OXX END -->
"""

def main():
    if not os.path.exists(PX): print("xlink: chưa có passage, bỏ qua"); return
    html, D = load_passage()
    wf, gt = word_form_index(), goc_tu_index()
    nb, roots = notebook()
    XL, OX = {}, {}
    first = {}
    for i, p in enumerate(D["paras"]):
        for w in p["w"]: first.setdefault(w["a"], i)
    for a, d in D["dict"].items():
        hs = heads(d["w"])
        f = next((wf[h] for h in hs if h in wf), "")
        g = next((gt[h] for h in hs if h in gt), "") or next((roots[h] for h in hs if h in roots), "")
        n = next((nb[h] for h in hs if h in nb), "")
        if f or g or n: XL[a] = [f, g, n]
        if a in first:
            p = D["paras"][first[a]]
            for h in hs:
                if h in wf: OX.setdefault(h, [p["n"], p["lv"], a])   # chỉ từ có trong kho họ từ của Word form
    blk = BLOCK.replace("__XL__", json.dumps(XL, ensure_ascii=False, separators=(",", ":")))
    html = re.sub(r"<!-- OXX START.*?<!-- OXX END -->\n?", "", html, flags=re.S)
    i = html.lower().rfind("</body>"); i = len(html) if i < 0 else i
    open(PX, "w", encoding="utf8", newline="\n").write(html[:i] + blk + html[i:])
    json.dump(OX, open(os.path.join(S, "word_form", "ox.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    chp = os.path.join(S, "hub", "ch.json"); ch = json.load(open(chp, encoding="utf8"))
    ch["ox"] = [[str(p["n"]), f'{p["lv"]} · {p["t"]}'] for p in D["paras"]]
    json.dump(ch, open(chp, "w", encoding="utf8"), ensure_ascii=False)
    c = lambda k: sum(1 for v in XL.values() if v[k])
    print(f"xlink: {len(XL)} mục Passage có link (họ từ {c(0)}, gốc từ {c(1)}, sổ {c(2)}); {len(OX)} dạng từ trong Word form có đoạn Passage")

def notebook_xi():
    """Chỉ mục liên khoá cho Sổ từ vựng (từ tự thêm): {"f": {từ: họ từ Word form}, "g": {từ: "bài/mục" Gốc từ}, "o": {từ: đoạn Passage}}.
    build.py tu_vung nhúng vào <script id="xi">; trang dùng để báo từ mới có ở khoá nào."""
    wf, gt = word_form_index(), goc_tu_index()
    ox = {}
    if os.path.exists(PX):
        _, D = load_passage()
        first = {}
        for p in D["paras"]:
            for w in p["w"]: first.setdefault(w["a"], p["n"])
        for a, d in D["dict"].items():
            for h in heads(d["w"]):
                if re.fullmatch(r"[a-z][a-z' -]*", h): ox.setdefault(h, [a, first.get(a, 0)])
    # gọn: f = họ từ (1 nếu khoá họ từ trùng chính từ đó), g = "bài/mục" Gốc từ, o = số đoạn Passage hoặc [alias, số đoạn] nếu alias khác từ
    xi = {"f": {w: (1 if k == w else k) for w, k in wf.items()},
          "g": dict(gt),
          "o": {w: (n if a == w else [a, n]) for w, (a, n) in ox.items()}}
    return xi

if __name__ == "__main__":
    main()
