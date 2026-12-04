# -*- coding: utf-8 -*-
"""Đưa từ lưu trong eJOY (file xuất CSV) vào Sổ từ vựng — 04/12/2026.

Chạy (từ thư mục goc_tu_hoc):  python tu_vung/_tools/ejoy.py
  vào : _src/tu_vung_data/stv_data_base.json  (sổ PDF gốc, KHÔNG có eJOY — giữ nguyên file này)
        _src/tu_vung_data/ejoy_works.csv       (Term, Link image, Definition 1, Context 1, Example 1, …, Definition 4…)
        _src/tu_vung_data/gt_ex.json + tu_vung/_tools/roots.py (bảng gốc từ đã rà tay)
  ra  : _src/tu_vung_data/stv_data.json       (rồi python _src/build.py tu_vung)

Cách làm:
- Mọi từ eJOY ghi vào một “ngày” riêng [12, 4, None, "eJOY"] (ngày nhập, hiện là “4/12 · eJOY”).
- Từ CHƯA có trong sổ → thẻ mới: nghĩa eJOY (chưa có loại từ / IPA — “🤖 Bổ sung AI” điền sau).
- Từ ĐÃ có (đúng chữ, cách viết khác như harbor/harbour, turn down/turn something down, hoặc dạng chia như declined → decline)
  → giữ nguyên thẻ cũ (nghĩa + tiến độ), chỉ gắn câu gặp / ví dụ eJOY và nghĩa eJOY khác chữ (ej.v, hiện ở trang từ), đưa vào ngày eJOY.
- Dạng chia trùng nhau trong chính file eJOY (grasp / grasped, plateau / plateaus…) gộp về một thẻ.
- Phần tử thứ 5 của mỗi từ = {"c": câu gặp, "e": câu ví dụ, "v": [nghĩa eJOY khác — chỉ với từ đã có]} lấy từ eJOY (bỏ câu rác: danh sách từ đồng nghĩa, chữ tiếng Việt, nhãn từ điển).
- Sửa tay một số lỗi trong file eJOY (FIX_* bên dưới).
"""
import csv, json, os, re, sys, unicodedata

R = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
DD = os.path.join(R, "_src", "tu_vung_data")
if len(sys.argv) > 1: DD = sys.argv[1]
EJ_DAY = [12, 4, None, "eJOY"]

FIX_TERM = {"crumbl": "crumble", "persuade": "persuade"}
SKIP = {"quo"}                                   # = status quo (đã có mục riêng)
PROPER = {"southeast asia": "Southeast Asia", "general hospital": "General Hospital", "rome wasn't built in a day": "Rome wasn't built in a day", "post-it note": "Post-it note"}
FIX_MEAN = {   # (từ, nghĩa eJOY) → nghĩa sửa; None = bỏ nghĩa này
    ("plain", "rỏ ràng"): "rõ ràng", ("bold", "bạo dạng"): "bạo dạn", ("exponential", "có lủy thừa"): "có luỹ thừa",
    ("soul-searching", "sự suy nghỉ kỹ"): "sự suy nghĩ kỹ", ("outlet", "chổ thoát, ổ cấm, cửa hàng"): "chỗ thoát, ổ cắm, cửa hàng",
    ("have in mind", "ghi nhớ"): "định làm, đang nghĩ tới", ("pick-up service", "Dịch vụ nhận hàng"): "dịch vụ đưa đón",
    ("attic", "a space or room just below the roof of a building."): "gác mái", ("perceive", "sự thay đổi căn bản"): None,
    ("crumble", "vụn"): "vỡ vụn, sụp đổ", ("functions", "chức năng(n), nhiệm vụ(n), hoạt động(v)"): "chức năng, nhiệm vụ; hoạt động",
}
BAD_EX = {"finite", "advertent", "shape your life"}  # câu ví dụ không khớp từ
MERGE = {   # dạng chia trùng trong file eJOY → thẻ chung
    "grasped": "grasp", "weathered": "weather", "plateaus": "plateau", "reinforces": "reinforce", "deprecates": "deprecate", "deprecated": "deprecate",
    "intimidated": "intimidate", "scenarios": "scenario", "transcends": "transcend", "paralyzing": "paralyze", "envisioned": "envision",
    "fades": "fade", "hurdles": "hurdle",
}
FORM_OF_OLD = {   # dạng khác của từ đã có trong sổ (đã rà tay; các cặp khác nghĩa như fleeting / fleet, lasting / last KHÔNG gộp)
    "declined": "decline", "produces": "produce", "dabbled": "dabble", "forged": "forge", "textures": "texture", "manuals": "manual", "bonded": "bond",
    "excuses": "excuse", "advocates": "advocate", "advised": "advise", "sacrifices": "sacrifice", "remarked": "remark", "alters": "alter",
    "distorted": "distort", "gains": "gain", "striving": "strive", "dismissed": "dismiss", "aspirations": "aspiration", "involves": "involve",
    "declared": "declare", "peers": "peer", "shortcomings": "shortcoming", "prospects": "prospect", "dissolves": "dissolve",
    "distinguishes": "distinguish", "bursts": "burst", "functions": "function", "engineered": "engineer", "infinitely": "infinite",
    "harbor": "harbour", "devote something to something/someone": "devote yourself to", "seek out": "seek something out",
    "turn down": "turn something down", "carry out": "carry something out", "get by": "get by (+on/in/with sth)", "reach someone": "reach",
    "conduct yourself": "conduct", "compose yourself": "compose",
}
EXC2 = {"masterclass", "masters", "mastery", "internal", "oversee"}   # trùng chữ ngẫu nhiên với gốc (aster, inter-, vers)
VI = re.compile("[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]", re.I)


def nfc(s): return unicodedata.normalize("NFC", s or "").strip()
def low(s): return re.sub(r"\s+", " ", nfc(s).lower().replace("’", "'"))
def vnorm(s): return re.sub(r"[^\w]+", " ", unicodedata.normalize("NFD", low(s)).encode("ascii", "ignore").decode()).strip()
def cap(s): s = nfc(s); return s[:1].upper() + s[1:] if s else s


def good_ctx(c, term):
    c = re.sub(r"^\s*(Ví dụ|Example)\s*:\s*", "", nfc(c))
    c = re.sub(r"\s*\*{2,}(?:[\s*]*\*)*", " …", c).strip()   # eJOY che chữ bằng **** (câu trong bài nghe) → “…”
    if not c or c.startswith("📝") or VI.search(c) or re.search(r"browser doesn't support|\bUK\s*/|\bUS\s*/|^plural |^\(?[A-Z -]+\)?\.?$|^verb |^noun ", c): return ""
    if len([x for x in c.split() if x != "…"]) < 5 or low(c).rstrip(".:") == low(term): return ""
    return c[:300]


def good_ex(e, term):
    e = nfc(e)
    if not e or VI.search(e) or len(e.split()) < 4: return ""
    if "," in e and len(e.split()) < 9 and not re.search(r"\b(is|are|was|were|has|have|the|a|to)\b", e): return ""   # danh sách từ đồng nghĩa
    return e[:240]


def same_sense(v, olds):
    a = vnorm(v)
    if not a: return True
    for o in olds:
        b = vnorm(o)
        if a == b or a in b or b in a: return True
        pa = {p.strip() for p in re.split(r"[,;/]| va ", a) if p.strip()}
        pb = {p.strip() for p in re.split(r"[,;/]| va ", b) if p.strip()}
        if pa & pb: return True
    return False


def main():
    base = json.load(open(os.path.join(DD, "stv_data_base.json"), encoding="utf8"))
    assert not any(len(d) > 3 for d in base["days"]), "stv_data_base.json đã có ngày eJOY"
    days, words = base["days"] + [EJ_DAY], base["words"]
    di = len(days) - 1
    idx = {w[0].lower().strip(): i for i, w in enumerate(words)}
    rows = list(csv.reader(open(os.path.join(DD, "ejoy_works.csv"), encoding="utf-8-sig")))[1:]
    # 1) gom theo thẻ đích
    cards, order = {}, []
    for r in rows:
        if not r or not r[0].strip(): continue
        term = nfc(r[0]); k = low(term)
        if k in SKIP: continue
        k = FIX_TERM.get(k, k)
        tgt = MERGE.get(k, k); tgt = FORM_OF_OLD.get(tgt, tgt)
        senses = []
        for j in range(2, len(r), 3):
            d, c, e = (r[j:j + 3] + ["", "", ""])[:3]
            d = nfc(d)
            if not d: continue
            fx = FIX_MEAN.get((k, d), d)
            if fx is None: continue
            senses.append((fx, good_ctx(c, term), "" if k in BAD_EX else good_ex(e, term)))
        if not senses: continue
        if tgt not in cards:
            disp = PROPER.get(tgt) or (term if tgt == low(term) else tgt)
            if disp == term and disp[:1].isupper() and not disp.isupper() and tgt not in PROPER and not re.match(r"^[A-Z][a-z]*[A-Z]", disp): disp = disp[:1].lower() + disp[1:]
            if disp.isupper(): disp = disp.lower()
            cards[tgt] = {"w": disp, "s": [], "c": "", "e": ""}; order.append(tgt)
        cd = cards[tgt]
        for v, c, e in senses:
            if not same_sense(v, [x for x in cd["s"]]): cd["s"].append(v)
            if c and not cd["c"]: cd["c"] = c
            if e and not cd["e"]: cd["e"] = e
    # 2) gắn gốc từ cho từ mới (bảng regex của roots.py)
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "roots.py"), encoding="utf8").read()
    ns = {}; exec(src[src.index("R=["):src.index("G=json.load")], {"re": re}, ns)
    G = json.load(open(os.path.join(DD, "gt_ex.json"), encoding="utf8"))
    def roots(k):
        out = []
        if k in G: out.append([G[k][0], G[k][1]])
        for t in re.findall(r"[a-z]+", k):
            if len(t) < 4 or ns["EXC"].get(t) == 1 or t in EXC2: continue
            for mid, i, rx, _ in ns["R"]:
                if re.search(rx, t) and [mid, i] not in out: out.append([mid, i])
        return out
    # 3) ghi vào sổ
    nnew = nold = nsense = 0; newroot = []
    for k in order:
        cd = cards[k]; ej = {x: cd[x] for x in ("c", "e") if cd[x]}
        if k in idx:
            w = words[idx[k]]; olds = [s[2] for s in w[1]]; ipa = next((s[1] for s in w[1] if s[1]), "")
            add = [cap(v) for v in cd["s"] if not same_sense(v, olds)]
            if add: ej["v"] = add   # nghĩa eJOY khác chữ với nghĩa đã ghi: chỉ hiện ở trang từ (thường là cách nói khác của cùng nghĩa — không thêm vào thẻ)
            w[1][0][3] = sorted(set(w[1][0][3] + [di]))   # từ cũ cũng nằm trong ngày eJOY
            while len(w) < 4: w.append([] if len(w) == 2 else None)
            if ej: w[3:] = [w[3], ej] if len(w) >= 4 else [None, ej]
            nold += 1; nsense += bool(add)
        else:
            rt = roots(k)
            if rt: newroot.append((k, rt))
            words.append([cd["w"], [["", "", cap(v), [di]] for v in cd["s"]], rt, None] + ([ej] if ej else []))
            idx[k] = len(words) - 1; nnew += 1
    for w in words:   # bỏ None thừa ở cuối (giữ định dạng gọn như cũ)
        while len(w) > 3 and w[-1] is None: w.pop()
    json.dump({"days": days, "words": words, "items": base["items"]}, open(os.path.join(DD, "stv_data.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    print(f"eJOY: {len(rows)} dòng → {len(order)} thẻ · {nnew} từ mới · {nold} từ đã có ({nsense} có nghĩa eJOY khác chữ) · sổ còn {len(words)} từ")
    print("gốc từ gắn cho từ mới:", len(newroot))
    return newroot


if __name__ == "__main__":
    for k, rt in main(): print("  ", k, rt)
