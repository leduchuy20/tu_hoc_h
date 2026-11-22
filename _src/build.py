"""Dựng lại các file HTML từ mã nguồn trong _src.  Chạy:  python _src/build.py [goc_tu|word_form|hub|all]
- goc_tu : _src/goc_tu/{shell.html,style.css,data.js,app.js} -> goc_tu.html
- word_form: _src/word_form/{shell.html,style.css,families.txt,nb.json,items.js,lessons.js,app.js} -> word_form/word_form.html
           (kiểm tra dữ liệu trước:  node _src/word_form/check_data.js)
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
if w in ("hub","all"): hub()
import finalize  # cùng thư mục _src
finalize.main()
