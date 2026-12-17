"""Dựng lại các file HTML từ mã nguồn trong _src.  Chạy:  python _src/build.py [goc_tu|word_form|prompt_slide|prompt_de_tai|hoc_cung_ai|ai_giao_vien|noi_chuyen|agent_tu_dong|train_model|ml_co_ban|trien_khai|iot|ic3|tap_trung|tu_vung|hub|all]
- goc_tu : _src/goc_tu/{shell.html,style.css,data.js,app.js} -> goc_tu.html
- word_form: _src/word_form/{shell.html,style.css,families.txt,nb.json,items.js,lessons.js,app.js} -> word_form/word_form.html
           (kiểm tra dữ liệu trước:  node _src/word_form/check_data.js)
- prompt_slide: _src/prompt_slide/{shell.html,style.css,data.js,lessons.js,app.js} -> prompt_slide/prompt_slide.html
- prompt_de_tai: _src/prompt_de_tai/{shell.html,style.css,data.js,lessons.js,app.js} -> prompt_de_tai/prompt_de_tai.html
- hoc_cung_ai: _src/hoc_cung_ai/{shell.html,style.css,data.js,lessons.js,app.js} -> hoc_cung_ai/hoc_cung_ai.html
- ai_giao_vien: _src/ai_giao_vien/{shell.html,style.css,data.js,lessons.js,app.js} -> ai_giao_vien/ai_giao_vien.html
- noi_chuyen: _src/noi_chuyen/{shell.html,style.css,data.js,lessons.js,app.js} -> noi_chuyen/noi_chuyen.html
- agent_tu_dong: _src/agent_tu_dong/{shell.html,style.css,data.js,lessons.js,app.js} -> agent_tu_dong/agent_tu_dong.html
- train_model: _src/train_model/{shell.html,style.css,data.js,lessons.js,app.js} -> train_model/train_model.html
- trien_khai: _src/trien_khai/{shell.html,style.css,data.js,app.js,widgets.js,lessons/*.txt,out/} -> trien_khai/trien_khai.html + app_ocr.zip
- iot: _src/iot/{shell.html,style.css,data.js,app.js,widgets.js,lessons/*.txt,out/} -> iot/iot.html + tram_moi_truong.zip
- ic3    : _src/ic3/{shell.html,style.css,data.js,app.js} -> ic3/ic3.html (ngân hàng 45 câu IC3 Level 2)
- tap_trung: _src/tap_trung/{shell.html,style.css,data.js,l1-l4.js,app1-app3.js} -> tap_trung/tap_trung.html
- ext: _src/ext_build.py -> extension/gen.js (cấu hình Supabase, từ trong sổ, câu lệnh AI chép từ stv_add.js) + extension/icons/ (cũng chạy kèm tu_vung)
- tu_vung: _src/tu_vung_data/stv_data.json + tu_vung/_tools/{stv_shell.html,stv_app.js,stv_luyen.js,stv_noi_data.js,stv_noi.js,stv_fix.js,stv_stat.js,stv_en.js,stv_rel.js,stv_add.js,stv_sync.js,stv_check.js} + câu Oxford 5000 A1–A2 (SHADOW) + chỉ mục liên khoá (xlink.notebook_xi) -> tu_vung/so_tu_vung.html
- hub    : _src/hub/hub_shell.html + ch.json                  -> index.html
Cuối cùng build.py tự chạy _src/finalize.py (PWA, nút Trang chủ, CSS điện thoại, sw.js) cho MỌI trang.
Khối animation Ngữ pháp/Tiếng Nhật: python _src/enhance/inject.py <file gốc> <np_enh.html|jp_enh.html> <file ra> <NPX|JPX>
"""
import sys, json, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(R, "_src")
def rd(*p): return open(os.path.join(S, *p), encoding="utf8").read()
def goc_tu():
    s = rd("goc_tu","shell.html").replace("/*CSS*/", rd("goc_tu","style.css")).replace("/*DATA*/", rd("goc_tu","data.js")).replace("/*APP*/", rd("goc_tu","app.js"))
    open(os.path.join(R,"goc_tu.html"),"w",encoding="utf8").write(s); print("goc_tu.html", len(s))
def word_form():
    fam = rd("word_form","families.txt")
    data = "const FAM_RAW = " + json.dumps(fam, ensure_ascii=False) + ";\nconst NB = " + rd("word_form","nb.json").strip() + ";\nconst OX = " + (rd("word_form","ox.json").strip() if os.path.exists(os.path.join(S,"word_form","ox.json")) else "{}") + ";\n" + rd("word_form","items.js") + "\n" + rd("word_form","lessons.js")
    s = rd("word_form","shell.html").replace("/*CSS*/", rd("word_form","style.css")).replace("/*APP*/", rd("word_form","app.js")).replace("/*DATA*/", data)
    os.makedirs(os.path.join(R,"word_form"), exist_ok=True)
    open(os.path.join(R,"word_form","word_form.html"),"w",encoding="utf8",newline="\n").write(s); print("word_form/word_form.html", len(s))
def prompt_slide():
    d = rd("prompt_slide","data.js") + "\n" + rd("prompt_slide","lessons.js")
    s = rd("prompt_slide","shell.html").replace("/*CSS*/", rd("prompt_slide","style.css")).replace("/*APP*/", rd("prompt_slide","app.js")).replace("/*DATA*/", d)
    os.makedirs(os.path.join(R,"prompt_slide"), exist_ok=True)
    open(os.path.join(R,"prompt_slide","prompt_slide.html"),"w",encoding="utf8",newline="\n").write(s); print("prompt_slide/prompt_slide.html", len(s))
def prompt_de_tai():
    d = rd("prompt_de_tai","data.js") + "\n" + rd("prompt_de_tai","lessons.js")
    s = rd("prompt_de_tai","shell.html").replace("/*CSS*/", rd("prompt_de_tai","style.css")).replace("/*APP*/", rd("prompt_de_tai","app.js")).replace("/*DATA*/", d)
    os.makedirs(os.path.join(R,"prompt_de_tai"), exist_ok=True)
    open(os.path.join(R,"prompt_de_tai","prompt_de_tai.html"),"w",encoding="utf8",newline="\n").write(s); print("prompt_de_tai/prompt_de_tai.html", len(s))
def hoc_cung_ai():
    d = rd("hoc_cung_ai","data.js") + "\n" + rd("hoc_cung_ai","lessons.js")
    s = rd("hoc_cung_ai","shell.html").replace("/*CSS*/", rd("hoc_cung_ai","style.css")).replace("/*APP*/", rd("hoc_cung_ai","app.js")).replace("/*DATA*/", d)
    os.makedirs(os.path.join(R,"hoc_cung_ai"), exist_ok=True)
    open(os.path.join(R,"hoc_cung_ai","hoc_cung_ai.html"),"w",encoding="utf8",newline="\n").write(s); print("hoc_cung_ai/hoc_cung_ai.html", len(s))
def ai_giao_vien():
    d = rd("ai_giao_vien","data.js") + "\n" + rd("ai_giao_vien","lessons.js")
    s = rd("ai_giao_vien","shell.html").replace("/*CSS*/", rd("ai_giao_vien","style.css")).replace("/*APP*/", rd("ai_giao_vien","app.js")).replace("/*DATA*/", d)
    os.makedirs(os.path.join(R,"ai_giao_vien"), exist_ok=True)
    open(os.path.join(R,"ai_giao_vien","ai_giao_vien.html"),"w",encoding="utf8",newline="\n").write(s); print("ai_giao_vien/ai_giao_vien.html", len(s))
def noi_chuyen():
    d = rd("noi_chuyen","data.js") + "\n" + rd("noi_chuyen","lessons.js")
    s = rd("noi_chuyen","shell.html").replace("/*CSS*/", rd("noi_chuyen","style.css")).replace("/*APP*/", rd("noi_chuyen","app.js")).replace("/*DATA*/", d)
    os.makedirs(os.path.join(R,"noi_chuyen"), exist_ok=True)
    open(os.path.join(R,"noi_chuyen","noi_chuyen.html"),"w",encoding="utf8",newline="\n").write(s); print("noi_chuyen/noi_chuyen.html", len(s))
def agent_tu_dong():
    d = rd("agent_tu_dong","data.js") + "\n" + rd("agent_tu_dong","lessons.js")
    s = rd("agent_tu_dong","shell.html").replace("/*CSS*/", rd("agent_tu_dong","style.css")).replace("/*APP*/", rd("agent_tu_dong","app.js")).replace("/*DATA*/", d)
    os.makedirs(os.path.join(R,"agent_tu_dong"), exist_ok=True)
    open(os.path.join(R,"agent_tu_dong","agent_tu_dong.html"),"w",encoding="utf8",newline="\n").write(s); print("agent_tu_dong/agent_tu_dong.html", len(s))
def tap_trung():
    d = "\n".join(rd("tap_trung", f) for f in ("data.js","l1.js","l2.js","l3.js","l4.js"))
    a = "\n".join(rd("tap_trung", f) for f in ("app1.js","app2.js","app3.js"))
    s = rd("tap_trung","shell.html").replace("/*CSS*/", rd("tap_trung","style.css")).replace("/*DATA*/", d).replace("/*APP*/", a)
    os.makedirs(os.path.join(R,"tap_trung"), exist_ok=True)
    open(os.path.join(R,"tap_trung","tap_trung.html"),"w",encoding="utf8",newline="\n").write(s); print("tap_trung/tap_trung.html", len(s))
def ic3():
    s = rd("ic3","shell.html").replace("/*CSS*/", rd("ic3","style.css")).replace("/*APP*/", rd("ic3","app.js")).replace("/*DATA*/", rd("ic3","data.js"))
    os.makedirs(os.path.join(R,"ic3"), exist_ok=True)
    open(os.path.join(R,"ic3","ic3.html"),"w",encoding="utf8",newline="\n").write(s); print("ic3/ic3.html", len(s))
def train_model():
    import importlib.util
    gspec = importlib.util.spec_from_file_location("glossary", os.path.join(R, "_src", "train_model", "glossary.py"))
    gl = importlib.util.module_from_spec(gspec); gspec.loader.exec_module(gl)
    d = rd("train_model","data.js") + "\n" + rd("train_model","lessons.js") + "\n" + gl.js()
    s = rd("train_model","shell.html").replace("/*CSS*/", rd("train_model","style.css")).replace("/*APP*/", rd("train_model","app.js")).replace("/*DATA*/", d)
    os.makedirs(os.path.join(R,"train_model"), exist_ok=True)
    open(os.path.join(R,"train_model","train_model.html"),"w",encoding="utf8",newline="\n").write(s); print("train_model/train_model.html", len(s))
    # Dự án minh hoạ: sinh notebook + đóng gói zip (cố định thời gian để zip không đổi giữa các lần dựng)
    import importlib.util, zipfile
    def pack(name, mkfile, nbname, skip):
        spec = importlib.util.spec_from_file_location("mk_" + name, os.path.join(R, "_src", "train_model", mkfile))
        mk = importlib.util.module_from_spec(spec); spec.loader.exec_module(mk)
        proj = os.path.join(R, "train_model", name)
        mk.build(os.path.join(proj, "notebooks", nbname))
        files = []
        for d, ds, fs in os.walk(proj):
            ds[:] = sorted(x for x in ds if x not in skip and not x.endswith(".egg-info"))
            files += [os.path.join(d, f) for f in sorted(fs) if not f.endswith((".pt", ".pyc", ".ttf", ".otf")) and f not in ("desktop.ini", "sanity_samples.png")]
        with zipfile.ZipFile(os.path.join(R, "train_model", name + ".zip"), "w", zipfile.ZIP_DEFLATED) as z:
            for f in files:
                zi = zipfile.ZipInfo(os.path.join(name, os.path.relpath(f, proj)).replace(os.sep, "/"), (2026, 1, 1, 0, 0, 0))
                zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = (0o755 if f.endswith(".sh") else 0o644) << 16
                z.writestr(zi, open(f, "rb").read())
        print(f"train_model/{name}.zip", len(files), "file")
    pack("du_an_cnn", "make_notebook.py", "du_an_cnn.ipynb", ("data", "runs", "splits", "__pycache__", ".pytest_cache"))
    pack("du_an_ocr", "make_notebook_ocr.py", "du_an_ocr.ipynb", ("data", "data_quick", "runs", "__pycache__", ".pytest_cache"))
def ml_co_ban():
    import importlib.util
    spec = importlib.util.spec_from_file_location("mlcb_lessons", os.path.join(R, "_src", "ml_co_ban", "build_lessons.py"))
    bl = importlib.util.module_from_spec(spec); spec.loader.exec_module(bl)
    d = rd("ml_co_ban","data.js") + "\n" + bl.js()
    app = rd("ml_co_ban","app.js").replace("/*WIDGETS*/", rd("ml_co_ban","widgets.js"))
    s = rd("ml_co_ban","shell.html").replace("/*CSS*/", rd("ml_co_ban","style.css")).replace("/*APP*/", app).replace("/*DATA*/", d)
    os.makedirs(os.path.join(R,"ml_co_ban"), exist_ok=True)
    open(os.path.join(R,"ml_co_ban","ml_co_ban.html"),"w",encoding="utf8",newline="\n").write(s); print("ml_co_ban/ml_co_ban.html", len(s))
def trien_khai():
    import importlib.util, zipfile
    spec = importlib.util.spec_from_file_location("tkm_lessons", os.path.join(R, "_src", "trien_khai", "build_lessons.py"))
    bl = importlib.util.module_from_spec(spec); spec.loader.exec_module(bl)
    d = rd("trien_khai","data.js") + "\n" + bl.js()
    app = rd("trien_khai","app.js").replace("/*WIDGETS*/", rd("trien_khai","widgets.js"))
    s = rd("trien_khai","shell.html").replace("/*CSS*/", rd("trien_khai","style.css")).replace("/*APP*/", app).replace("/*DATA*/", d)
    os.makedirs(os.path.join(R,"trien_khai"), exist_ok=True)
    open(os.path.join(R,"trien_khai","trien_khai.html"),"w",encoding="utf8",newline="\n").write(s); print("trien_khai/trien_khai.html", len(s))
    proj = os.path.join(R, "trien_khai", "app_ocr"); files = []
    for dd, ds, fs in os.walk(proj):
        ds[:] = sorted(x for x in ds if x not in ("__pycache__", ".pytest_cache"))
        files += [os.path.join(dd, f) for f in sorted(fs) if not f.endswith((".pyc", ".jsonl", ".pre.onnx")) and f != "desktop.ini"]
    with zipfile.ZipFile(os.path.join(R, "trien_khai", "app_ocr.zip"), "w", zipfile.ZIP_DEFLATED) as z:
        for f in files:
            zi = zipfile.ZipInfo(os.path.join("app_ocr", os.path.relpath(f, proj)).replace(os.sep, "/"), (2026, 1, 1, 0, 0, 0))
            zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16
            z.writestr(zi, open(f, "rb").read())
    print("trien_khai/app_ocr.zip", len(files), "file")
def iot():
    import importlib.util, zipfile
    spec = importlib.util.spec_from_file_location("iot_lessons", os.path.join(R, "_src", "iot", "build_lessons.py"))
    bl = importlib.util.module_from_spec(spec); spec.loader.exec_module(bl)
    d = rd("iot","data.js") + "\n" + bl.js()
    app = rd("iot","app.js").replace("/*WIDGETS*/", rd("iot","widgets.js"))
    s = rd("iot","shell.html").replace("/*CSS*/", rd("iot","style.css")).replace("/*APP*/", app).replace("/*DATA*/", d)
    os.makedirs(os.path.join(R,"iot"), exist_ok=True)
    open(os.path.join(R,"iot","iot.html"),"w",encoding="utf8",newline="\n").write(s); print("iot/iot.html", len(s))
    proj = os.path.join(R, "iot", "tram_moi_truong"); files = []
    for dd, ds, fs in os.walk(proj):
        ds[:] = sorted(x for x in ds if x not in ("__pycache__", ".pytest_cache", "data"))
        files += [os.path.join(dd, f) for f in sorted(fs) if not f.endswith((".pyc", ".jsonl", ".db", ".db-wal", ".db-shm")) and f not in ("desktop.ini", ".env")]
    with zipfile.ZipFile(os.path.join(R, "iot", "tram_moi_truong.zip"), "w", zipfile.ZIP_DEFLATED) as z:
        for f in files:
            zi = zipfile.ZipInfo(os.path.join("tram_moi_truong", os.path.relpath(f, proj)).replace(os.sep, "/"), (2026, 1, 1, 0, 0, 0))
            zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16
            z.writestr(zi, open(f, "rb").read())
    print("iot/tram_moi_truong.zip", len(files), "file")
def stv_shadow():   # câu nghe – nhại cho 🗣️ Luyện nói: các đoạn Oxford 5000 cấp A1–A2 → [[đoạn, cấp, tên, [[en, vi]…]]…]
    p = os.path.join(R, "passage", "oxford5000-passages", "index.html")
    if not os.path.exists(p): print("  (không thấy Oxford 5000 — SHADOW rỗng)"); return "[]"
    s = open(p, encoding="utf8").read(); d, _ = json.JSONDecoder().raw_decode(s[s.index("const DATA = ") + 13:])
    return json.dumps([[x["n"], x["lv"], x["t"], [[a[0], a[1]] for a in x["ss"]]] for x in d["paras"] if x["lv"] in ("A1", "A2")], ensure_ascii=False, separators=(",", ":"))
def tu_vung():
    T = os.path.join(R, "tu_vung", "_tools"); r = lambda f: open(os.path.join(T, f), encoding="utf8").read()
    import xlink
    xi = json.dumps(xlink.notebook_xi(), ensure_ascii=False, separators=(",", ":"), sort_keys=True)
    data = rd("tu_vung_data", "stv_data.json").strip()
    s = r("stv_shell.html").replace("/*DATA*/", data).replace("/*XI*/", xi).replace("/*APP*/", "const WFAM_RAW = " + json.dumps(rd("word_form", "families.txt"), ensure_ascii=False) + ";   // 🔤 họ từ của khoá Word form (bảng dạng từ trên trang từ)\n" + r("stv_app.js") + "\n" + r("stv_luyen.js") + "\n" + r("stv_noi_data.js") + "\nconst SHADOW = " + stv_shadow() + ";\n" + r("stv_noi.js") + "\n" + r("stv_fix.js") + "\n" + r("stv_stat.js") + "\n" + r("stv_en.js") + "\n" + r("stv_rel.js") + "\n" + r("stv_add.js") + "\n" + r("stv_sync.js") + "\n" + r("stv_check.js"))
    open(os.path.join(R, "tu_vung", "so_tu_vung.html"), "w", encoding="utf8", newline="\n").write(s); print("tu_vung/so_tu_vung.html", len(s))
def ext():   # extension Chrome “Góc tự học — Tra từ”: sinh extension/gen.js + icon (xem _src/ext_build.py)
    sys.path.insert(0, os.path.join(R, "_src")); import ext_build; ext_build.build()
def hub():
    s = rd("hub","hub_shell.html").replace("/*CH*/", json.dumps(json.loads(rd("hub","ch.json")), ensure_ascii=False))
    open(os.path.join(R,"index.html"),"w",encoding="utf8").write(s); print("index.html", len(s))
w = sys.argv[1] if len(sys.argv) > 1 else "all"
try:
    import xlink; xlink.main()   # cập nhật ox.json (Word form) và ch.json "ox" (trang tổng) trước khi dựng
except Exception as e:
    print("xlink lỗi (bỏ qua):", e)
if w in ("goc_tu","all"): goc_tu()
if w in ("word_form","all"): word_form()
if w in ("prompt_slide","all"): prompt_slide()
if w in ("prompt_de_tai","all"): prompt_de_tai()
if w in ("hoc_cung_ai","all"): hoc_cung_ai()
if w in ("ai_giao_vien","all"): ai_giao_vien()
if w in ("noi_chuyen","all"): noi_chuyen()
if w in ("agent_tu_dong","all"): agent_tu_dong()
if w in ("train_model","all"): train_model()
if w in ("ml_co_ban","all"): ml_co_ban()
if w in ("trien_khai","all"): trien_khai()
if w in ("iot","all"): iot()
if w in ("ic3","all"): ic3()
if w in ("tap_trung","all"): tap_trung()
if w in ("tu_vung","all"): tu_vung()
if w in ("ext","tu_vung","all"): ext()
if w in ("hub","all"): hub()
import finalize  # cùng thư mục _src
finalize.main()
