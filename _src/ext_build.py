"""Dựng phần sinh tự động của extension Chrome “Góc tự học — Tra từ” (thư mục extension/).

   python _src/build.py ext      (hoặc: python _src/ext_build.py)

Tạo extension/gen.js:
  - GTH_CFG    : cấu hình Supabase (_src/supabase_config.json) + địa chỉ Sổ từ vựng trên GitHub Pages
  - GTH_WORDS  : từ trong sổ gốc (stv_data.json) → nghĩa đã ghi, để extension báo “đã có trong sổ”
  - aiPrompt, AISCHEMA, POSC, POSMAP, normAI, canonKey, spellVars : CHÉP NGUYÊN từ tu_vung/_tools/stv_add.js → extension tra bằng đúng câu lệnh AI của
    trang ➕ Thêm từ, nên từ gửi về sổ có đủ phần AI như từ thêm tay. Sửa câu lệnh ở stv_add.js rồi dựng lại cả tu_vung và ext.
Tạo extension/icons/icon{16,32,48,128}.png từ icons/icon-192.png (cần Pillow; thiếu thì giữ icon cũ).
Không có _src/tu_vung_data/stv_data.json thì lấy dữ liệu trong tu_vung/so_tu_vung.html đã dựng."""
import os, re, json, sys

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PAGES = "https://leduchuy20.github.io/tu_hoc_h/tu_vung/so_tu_vung.html"


def grab(src, start):
    """Lấy nguyên một khai báo cấp cao nhất trong stv_add.js: từ dòng bắt đầu bằng `start` tới dòng đóng `}` / `};` ở cột 0."""
    i = src.index("\n" + start) + 1
    m = re.compile(r"\n\};?\n").search(src, i)
    if start.startswith("const POS"):   # khai báo một dòng
        return src[i:src.index("\n", i)]
    return src[i:m.end() - 1]


def build():
    T = os.path.join(R, "tu_vung", "_tools")
    add = open(os.path.join(T, "stv_add.js"), encoding="utf8").read()
    names = ("const POSMAP", "const POSC", "const WFI", "function wfNorm(", "function wfFam(", "const AISCHEMA", "function aiPrompt(", "function normAI(", "function canonKey(", "function spellVars(")
    parts = [grab(add, s) for s in names]
    for p, s in zip(parts, ("POSMAP", "POSC", "WFI", "wfNorm", "wfFam", "AISCHEMA", "aiPrompt", "normAI", "canonKey", "spellVars")):
        assert s in p.split("\n")[0], "không tìm thấy " + s + " trong stv_add.js"
    dp = os.path.join(R, "_src", "tu_vung_data", "stv_data.json")
    if os.path.exists(dp):
        data = json.load(open(dp, encoding="utf8"))
    else:
        h = open(os.path.join(R, "tu_vung", "so_tu_vung.html"), encoding="utf8").read()
        data = json.loads(re.search(r'<script id="data" type="application/json">(.*?)</script>', h, re.S).group(1))
    words = {}
    for w in data["words"]:
        k = w[0].strip().lower()
        if k and k not in words:
            words[k] = "; ".join(s[2] for s in w[1] if s[2])[:90]
    sbp = os.path.join(R, "_src", "supabase_config.json")   # 09/12/2026: Supabase (URL + publishable key, công khai)
    sb = json.load(open(sbp, encoding="utf8")) if os.path.exists(sbp) else None
    sb = {"url": sb["url"], "key": sb["key"]} if sb else None
    out = ("/* TẠO TỰ ĐỘNG bởi _src/ext_build.py — đừng sửa tay (sửa stv_add.js / supabase_config.json rồi chạy python _src/build.py ext) */\n"
           "var GTH_CFG = " + json.dumps({"sb": sb, "pages": PAGES}, ensure_ascii=False) + ";\n"
           "var GTH_WORDS = " + json.dumps(words, ensure_ascii=False, separators=(",", ":"), sort_keys=True) + ";\n"
           "var WFAM_RAW = " + json.dumps(open(os.path.join(R, "_src", "word_form", "families.txt"), encoding="utf8").read(), ensure_ascii=False) + ";   // 🔤 họ từ của khoá Word form\n"
           + "\n".join(parts) + "\n")
    E = os.path.join(R, "extension")
    open(os.path.join(E, "gen.js"), "w", encoding="utf8", newline="\n").write(out)
    print("extension/gen.js", len(out), "·", len(words), "từ trong sổ")
    try:
        src = lexi_icon(512)   # 10/12/2026: icon riêng của extension theo giao diện lexi (ô vuông chàm + quyển sách trắng)
        os.makedirs(os.path.join(E, "icons"), exist_ok=True)
        from PIL import Image
        for n in (16, 32, 48, 128):
            src.resize((n, n), Image.LANCZOS).save(os.path.join(E, "icons", "icon%d.png" % n), optimize=True)
    except Exception as e:
        print("  (bỏ qua icon:", e, ")")


def lexi_icon(S):
    """Vẽ icon extension: ô vuông bo góc màu chàm #4f46e5 + hình quyển sách mở (nét trắng, giống logo trong Sổ từ vựng). Vẽ to gấp 4 rồi thu nhỏ để mịn."""
    import math
    from PIL import Image, ImageDraw
    K = 4; W = S * K
    im = Image.new("RGBA", (W, W), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, W - 1, W - 1], radius=int(W * .23), fill=(79, 70, 229, 255))
    u = W * .62 / 24; ox = (W - 24 * u) / 2; oy = (W - 24 * u) / 2 + u * .5
    P = lambda x, y: (ox + x * u, oy + y * u)
    def arc(cx, cy, r, a0, a1, n=24):
        return [P(cx + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), cy + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]
    left = [P(2, 4), P(8, 4)] + arc(8, 8, 4, -90, 0) + [P(12, 21)] + arc(9, 21, 3, 0, -90) + [P(2, 18), P(2, 4)]
    right = [P(22 - x, y) for x, y in [((p[0] - ox) / u, (p[1] - oy) / u) for p in left]]
    lw = int(2.1 * u)
    for pts in (left, right):
        d.line(pts, fill=(255, 255, 255, 255), width=lw, joint="curve")
        for q in (pts[0], pts[1], pts[-2]): d.ellipse([q[0] - lw / 2, q[1] - lw / 2, q[0] + lw / 2, q[1] + lw / 2], fill=(255, 255, 255, 255))
    return im.resize((S, S), Image.LANCZOS)


if __name__ == "__main__":
    build()
