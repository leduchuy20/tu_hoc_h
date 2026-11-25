"""Dựng lại các file HTML từ mã nguồn trong _src.  Chạy:  python _src/build.py [goc_tu|word_form|prompt_slide|prompt_de_tai|hoc_cung_ai|ai_giao_vien|noi_chuyen|hub|all]
- goc_tu : _src/goc_tu/{shell.html,style.css,data.js,app.js} -> goc_tu.html
- word_form: _src/word_form/{shell.html,style.css,families.txt,nb.json,items.js,lessons.js,app.js} -> word_form/word_form.html
           (kiểm tra dữ liệu trước:  node _src/word_form/check_data.js)
- prompt_slide: _src/prompt_slide/{shell.html,style.css,data.js,lessons.js,app.js} -> prompt_slide/prompt_slide.html
- prompt_de_tai: _src/prompt_de_tai/{shell.html,style.css,data.js,lessons.js,app.js} -> prompt_de_tai/prompt_de_tai.html
- hoc_cung_ai: _src/hoc_cung_ai/{shell.html,style.css,data.js,lessons.js,app.js} -> hoc_cung_ai/hoc_cung_ai.html
- ai_giao_vien: _src/ai_giao_vien/{shell.html,style.css,data.js,lessons.js,app.js} -> ai_giao_vien/ai_giao_vien.html
- noi_chuyen: _src/noi_chuyen/{shell.html,style.css,data.js,lessons.js,app.js} -> noi_chuyen/noi_chuyen.html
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
if w in ("hub","all"): hub()
import finalize  # cùng thư mục _src
finalize.main()
