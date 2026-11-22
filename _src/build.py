"""Dựng lại các file HTML từ mã nguồn trong _src.  Chạy:  python _src/build.py [goc_tu|hub|all]
- goc_tu : _src/goc_tu/{shell.html,style.css,data.js,app.js} -> goc_tu.html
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
def hub():
    s = rd("hub","hub_shell.html").replace("/*CH*/", json.dumps(json.loads(rd("hub","ch.json")), ensure_ascii=False))
    open(os.path.join(R,"index.html"),"w",encoding="utf8").write(s); print("index.html", len(s))
w = sys.argv[1] if len(sys.argv) > 1 else "all"
if w in ("goc_tu","all"): goc_tu()
if w in ("hub","all"): hub()
import finalize  # cùng thư mục _src
finalize.main()
