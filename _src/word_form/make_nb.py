"""Tạo nb.json: dạng từ trong families.txt → từ khoá tương ứng trong Sổ từ vựng (tu_vung/so_tu_vung.html).
Chạy lại khi Sổ từ vựng có từ mới:  python _src/word_form/make_nb.py   rồi  python _src/build.py word_form"""
import json, re, os
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(os.path.dirname(D))
s = open(os.path.join(R, "tu_vung", "so_tu_vung.html"), encoding="utf8").read()
words = {x[0].lower() for x in json.loads(re.search(r'<script id="data"[^>]*>(.*?)</script>', s, re.S).group(1))["words"]}
fam = [l.split("|") for l in open(os.path.join(D, "families.txt"), encoding="utf8").read().split("\n") if l and not l.startswith("#")]
forms = {w for f in fam for c in f[:6] for w in c.split("/") if w != "-"}
def uk(w):  # cách viết Anh-Anh có thể có trong sổ
    return {w, re.sub(r"iz(e|ed|es|ing|ation|er)$", r"is\1", w), re.sub(r"yze$", "yse", w)}
nb = {}
for w in sorted(forms):
    for v in uk(w):
        if v in words: nb[w] = v; break
json.dump(nb, open(os.path.join(D, "nb.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print(len(nb), "dạng từ có trong Sổ từ vựng")
