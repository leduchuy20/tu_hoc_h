"""Hoàn thiện mọi trang sau khi dựng/sửa. Chạy:  python _src/finalize.py   (chạy lại bao nhiêu lần cũng được)

Việc nó làm cho từng trang trong PAGES:
  1. Khối <!-- PWA START … END --> trong <head>: manifest, icon, theme-color, đăng ký service worker (chỉ khi chạy qua http/https).
  2. Khối <!-- HUB-BACK START … END --> trước </body>: nút "← 🏠 Trang chủ" (trừ index.html); trên điện thoại tự ẩn khi cuộn xuống.
  3. Khối <!-- MOBILE-FIX START … END --> trước </body>: CSS chung cho điện thoại + CSS riêng từng trang (PER_PAGE).
  3b. Khối <!-- CLOUD START … END --> trước </body>: đồng bộ đám mây Firebase (_src/cloud.js; prefix lấy từ PREFIXES trong _src/hub/hub_shell.html,
      cấu hình mặc định từ _src/cloud_config.json nếu có).
  4. Ghi lại sw.js: danh sách file cache offline + VERSION = băm nội dung các trang (đổi nội dung → app tự cập nhật cache).
build.py tự gọi file này. Sau khi dựng so_tu_vung.html bằng tu_vung/_tools hoặc sửa tay một trang, chạy lại file này.
Thêm khoá mới: thêm đường dẫn vào PAGES (và CORE_EXTRA nếu có file phụ cần chạy offline).
"""
import os, re, hashlib, json

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

PAGES = [
    "index.html",
    "goc_tu.html",
    "ngu_phap/ngu-phap-tieng-anh-A-Z.html",
    "japan/TiengNhat_N5.html",
    "tu_vung/so_tu_vung.html",
    "tam_ly_hoc/index.html",
    "tam_ly_hoc/tam_ly_hoc_hanh_vi.html",
    "tam_ly_hoc/hieu_va_day_hoc_sinh_thcs.html",
    "lam_viec_voi_claude/lam_viec_voi_claude.html",
    "word_form/word_form.html",
    "prompt_slide/prompt_slide.html",
    "prompt_de_tai/prompt_de_tai.html",
    "hoc_cung_ai/hoc_cung_ai.html",
    "ai_giao_vien/ai_giao_vien.html",
    "noi_chuyen/noi_chuyen.html",
    "agent_tu_dong/agent_tu_dong.html",
    "train_model/train_model.html",
    "ml_co_ban/ml_co_ban.html",
    "trien_khai/trien_khai.html",
    "iot/iot.html", "ic3/ic3.html", "tap_trung/tap_trung.html",
    "passage/oxford5000-passages/index.html",
    "MOS/word/WORD/Hoc MOS Word/So tay MOS Word (ban web offline).html",
    "MOS/excel/EXCEL/TuHoc_Excel/So_tay_MOS_Excel_2019.html",
    "MOS/powerpoint/POWERPOINT/Hoc MOS PowerPoint/So tay MOS PowerPoint.html",
]
# Trang chỉ có trên máy (không đưa lên web, đã .gitignore): vẫn được chèn khối như trang khác nhưng KHÔNG cache offline.
# Thay vào đó cache bản khoá khoa.html cùng thư mục (tạo bởi _src/lock_mos.py) nếu đã có.
PRIVATE = [
    "MOS/word/WORD/Hoc MOS Word/So tay MOS Word (ban web offline).html",
    "MOS/excel/EXCEL/TuHoc_Excel/So_tay_MOS_Excel_2019.html",
    "MOS/powerpoint/POWERPOINT/Hoc MOS PowerPoint/So tay MOS PowerPoint.html",
]
CORE_EXTRA = ["./", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"]

TL_TOP = "@media (max-width:520px){.topbar .brand{min-width:0;overflow:hidden;text-overflow:ellipsis}.progress-wrap{min-width:36px}}"
PER_PAGE = {
    "tam_ly_hoc/tam_ly_hoc_hanh_vi.html": TL_TOP,
    "tam_ly_hoc/hieu_va_day_hoc_sinh_thcs.html": TL_TOP,
    "tam_ly_hoc/index.html": "@media (max-width:640px){.toc summary{padding:10px 0}.step .links{gap:8px}.step .links a{padding:6px 12px;font-size:14px}}",
    "japan/TiengNhat_N5.html": "@media (max-width:640px){.spk{min-width:34px;min-height:30px}}",
    "MOS/powerpoint/POWERPOINT/Hoc MOS PowerPoint/So tay MOS PowerPoint.html": "aside.side,#nav{padding-bottom:84px!important}",
    "MOS/word/WORD/Hoc MOS Word/So tay MOS Word (ban web offline).html": "#nav{padding-bottom:84px!important}",
    "MOS/excel/EXCEL/TuHoc_Excel/So_tay_MOS_Excel_2019.html": "#learnIndex,#projIndex{padding-bottom:84px!important}",
    "ngu_phap/ngu-phap-tieng-anh-A-Z.html": "@media (max-width:640px){.npx-say{padding:6px 8px;margin:-6px -2px -6px -8px;font-size:15px;opacity:.7}}",
}

PWA = """<!-- PWA START · cài như app + chạy offline (tạo bởi _src/finalize.py) -->
<link rel="manifest" href="{R}manifest.webmanifest">
<link rel="icon" type="image/png" href="{R}icons/icon-192.png">
<link rel="apple-touch-icon" href="{R}icons/apple-touch-icon.png">
<meta name="theme-color" content="#f6f2ea" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#16140f" media="(prefers-color-scheme: dark)">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Góc tự học">
<script>if("serviceWorker"in navigator&&/^https?:$/.test(location.protocol))addEventListener("load",function(){navigator.serviceWorker.register("{R}sw.js").catch(function(){})});</script>
<!-- PWA END -->
"""

HUB_BACK = """<!-- HUB-BACK START · nút về trang tổng Góc tự học (tạo bởi _src/finalize.py) -->
<style id="hubback-style">
#hubBack{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:9999;display:inline-flex;align-items:center;gap:8px;padding:9px 15px 9px 12px;border-radius:999px;background:#1f1b14;color:#fff!important;font:700 14px/1 "Be Vietnam Pro",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-decoration:none!important;box-shadow:0 8px 22px -8px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.08);transition:transform .25s,opacity .25s,box-shadow .2s;animation:hubIn .5s cubic-bezier(.3,1.4,.5,1) .3s both}
#hubBack:hover{transform:translateY(-2px);box-shadow:0 12px 26px -8px rgba(0,0,0,.6)}
#hubBack:focus-visible{outline:3px solid #e2560b;outline-offset:3px}
#hubBack .hb-arrow{display:inline-block;transition:transform .2s}
#hubBack:hover .hb-arrow{transform:translateX(-3px)}
#hubBack.hb-hide{animation:none;transform:translateY(calc(100% + 30px));opacity:0;pointer-events:none}
@keyframes hubIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
@media (prefers-color-scheme:dark){#hubBack{background:#f1ebdf;color:#1f1b14!important}}
:root[data-theme="dark"] #hubBack,body.dark #hubBack{background:#f1ebdf;color:#1f1b14!important}
:root[data-theme="light"] #hubBack{background:#1f1b14;color:#fff!important}
@media (max-width:640px){#hubBack{left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));padding:11px 14px}#hubBack .hb-text{display:none}}
/* chừa chỗ cuối thanh bên để nút không che mục cuối */
#side,#toc,.app>aside{padding-bottom:84px!important}
@media print{#hubBack{display:none}}
@media (prefers-reduced-motion:reduce){#hubBack{animation:none;transition:none}}
</style>
<a id="hubBack" href="{HREF}" title="Về trang chủ Góc tự học" aria-label="Về trang chủ Góc tự học"><span class="hb-arrow">←</span><span aria-hidden="true">🏠</span><span class="hb-text">Trang chủ</span></a>
<script>(function(){var b=document.getElementById("hubBack");if(!b)return;var mq=matchMedia("(max-width:640px)"),last=new WeakMap();
document.addEventListener("scroll",function(e){if(!mq.matches){b.classList.remove("hb-hide");return}
var el=e.target===document?(document.scrollingElement||document.documentElement):e.target;if(!el||el.scrollHeight-el.clientHeight<300)return;
var y=el.scrollTop,p=last.has(el)?last.get(el):y,d=y-p;last.set(el,y);
if(y<60||d<-6)b.classList.remove("hb-hide");else if(d>6&&y>120)b.classList.add("hb-hide")},{capture:true,passive:true})})();</script>
<!-- HUB-BACK END -->
"""

MOBILE = """<!-- MOBILE-FIX START · chỉnh giao diện điện thoại (tạo bởi _src/finalize.py) -->
<style id="mobilefix-style">
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
@media (max-width:640px){
  /* iPhone tự phóng to khi ô nhập có chữ < 16px */
  input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),select,textarea{font-size:16px!important}
}
{PER}
</style>
<!-- MOBILE-FIX END -->
"""

def cloud_block():
    src = open(os.path.join(R, "_src", "cloud.js"), encoding="utf8").read()
    hub = open(os.path.join(R, "_src", "hub", "hub_shell.html"), encoding="utf8").read()
    m = re.search(r"const PREFIXES = (\[[^\]]*\]);", hub)
    if not m: raise SystemExit("Không thấy PREFIXES trong hub_shell.html")
    cf = os.path.join(R, "_src", "cloud_config.json")
    cfg = json.dumps(json.load(open(cf, encoding="utf8"))) if os.path.isfile(cf) else "null"
    sf = os.path.join(R, "_src", "supabase_config.json")   # 09/12/2026: cấu hình Supabase (URL + publishable key, công khai) — chỉ lấy url, key
    sb = json.load(open(sf, encoding="utf8")) if os.path.isfile(sf) else None
    sbcfg = json.dumps({"url": sb["url"], "key": sb["key"]}) if sb else "null"
    src = src.replace("__PREFIXES__", m.group(1)).replace("__CFG__", cfg).replace("__SBCFG__", sbcfg)
    if "</script" in src.lower(): raise SystemExit("cloud.js không được chứa </script>")
    return "<!-- CLOUD START · đồng bộ đám mây Firebase / Supabase (tạo bởi _src/finalize.py từ _src/cloud.js) -->\n<script>\n" + src + "\n</script>\n<!-- CLOUD END -->\n"

def strip(s, tag):
    return re.sub(r"<!-- " + tag + r" START.*?<!-- " + tag + r" END -->\n?", "", s, flags=re.S)

def main():
    try:  # nối liên khoá + khối OXX cho Passage (phải chạy TRƯỚC khi chèn khối và băm)
        import sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import xlink; xlink.main()
    except Exception as e:
        print("xlink lỗi (bỏ qua):", e)
    h = hashlib.sha1()
    CLOUD = cloud_block()
    for rel in PAGES:
        p = os.path.join(R, rel)
        if not os.path.exists(p):
            print("THIẾU", rel); continue
        s = open(p, encoding="utf8").read()
        for t in ("PWA", "HUB-BACK", "MOBILE-FIX", "CLOUD"):
            s = strip(s, t)
        up = "../" * rel.count("/")
        i = s.lower().find("</head>")
        if i < 0: raise SystemExit("THIẾU </head>: " + rel)
        s = s[:i] + PWA.replace("{R}", up) + s[i:]
        tail = CLOUD + MOBILE.replace("{PER}", PER_PAGE.get(rel, ""))
        if rel != "index.html":
            tail = HUB_BACK.replace("{HREF}", up + "index.html") + tail
        i = s.lower().rfind("</body>")
        if i < 0: i = len(s)  # trang thiếu </body>: chèn ở cuối
        s = s[:i] + tail + s[i:]
        open(p, "w", encoding="utf8", newline="\n").write(s)
        h.update(s.encode("utf8"))
        print("ok", rel, len(s.encode("utf8")))
    for rel in CORE_EXTRA:
        f = os.path.join(R, rel)
        if os.path.isfile(f):
            h.update(open(f, "rb").read())
    sw = open(os.path.join(R, "_src", "sw_template.js"), encoding="utf8").read()
    locked = [os.path.dirname(p) + "/khoa.html" for p in PRIVATE if os.path.isfile(os.path.join(R, os.path.dirname(p), "khoa.html"))]
    for rel in locked:
        h.update(open(os.path.join(R, rel), "rb").read())
    ver = "gth-" + h.hexdigest()[:10]
    core = CORE_EXTRA + [p for p in PAGES if p not in PRIVATE] + locked
    sw = sw.replace("__VERSION__", ver).replace("__CORE__", json.dumps(core, ensure_ascii=False))
    open(os.path.join(R, "sw.js"), "w", encoding="utf8", newline="\n").write(sw)
    print("sw.js", ver)

if __name__ == "__main__":
    main()
