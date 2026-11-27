"""Tìm font, kiểm tra font có đủ ký tự tiếng Việt, chia font cho train / test.

Vì sao kiểm tra từng font? Font thiếu glyph sẽ vẽ ô vuông "tofu" (hoặc bỏ trống) nhưng nhãn vẫn là chữ
đúng: đó là NHÃN SAI, mô hình học điều vô lý. Nên chỉ giữ font có đủ mọi ký tự trong bộ ký tự.
Vì sao chia font? Giống chia tập theo nhóm: nếu test dùng đúng các font đã train, ta chỉ đo được
"đọc lại font quen", không đo được khả năng đọc font lạ, thứ mà ảnh thật luôn có.
"""
from __future__ import annotations

import hashlib
import os
import sys
from pathlib import Path

from fontTools.ttLib import TTFont

SKIP_WORDS = ("emoji", "symbol", "math", "icon", "lastresort", "stix", "cmex", "cmsy", "cmmi", "dingbat", "wingding")


def system_font_dirs() -> list[Path]:
    home = Path.home()
    if sys.platform.startswith("win"):
        return [Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts", home / "AppData/Local/Microsoft/Windows/Fonts"]
    if sys.platform == "darwin":
        return [Path("/System/Library/Fonts"), Path("/Library/Fonts"), home / "Library/Fonts"]
    return [Path("/usr/share/fonts"), Path("/usr/local/share/fonts"), home / ".fonts", home / ".local/share/fonts"]


def matplotlib_font_dir() -> Path | None:
    try:
        import matplotlib
        return Path(matplotlib.get_data_path()) / "fonts" / "ttf"
    except Exception:
        return None


def font_info(path: Path) -> tuple[str, set[int]] | None:
    """(tên họ font, tập mã Unicode có glyph) hoặc None nếu không đọc được."""
    try:
        f = TTFont(str(path), fontNumber=0, lazy=True)
        names = {r.nameID: r.toUnicode() for r in f["name"].names if r.nameID in (1, 16) and r.platformID in (1, 3)}
        family = names.get(16) or names.get(1) or path.stem
        cmap = set(f.getBestCmap() or {})
        f.close()
        return family, cmap
    except Exception:
        return None


def find_fonts(charset_chars: str, dirs: list[str] | None = None, use_system: bool = True, max_per_family: int = 4) -> dict[str, list[str]]:
    """Trả về {họ font: [đường dẫn file]} chỉ gồm các font vẽ được MỌI ký tự của bộ ký tự."""
    need = {ord(c) for c in charset_chars}
    roots = [Path(d) for d in (dirs or [])]
    mpl = matplotlib_font_dir()
    if mpl:
        roots.append(mpl)
    if use_system:
        roots += system_font_dirs()
    fams: dict[str, list[str]] = {}
    seen = set()
    for root in roots:
        if not root.exists():
            continue
        for p in sorted(root.rglob("*")):
            if p.suffix.lower() not in (".ttf", ".otf") or any(w in p.name.lower() for w in SKIP_WORDS):
                continue
            info = font_info(p)
            if not info or not need <= info[1]:
                continue
            fam = info[0]
            key = (fam, p.name.lower())
            if key in seen or len(fams.get(fam, [])) >= max_per_family:
                continue
            seen.add(key)
            fams.setdefault(fam, []).append(str(p))
    return dict(sorted(fams.items()))


def split_fonts(fams: dict[str, list[str]], test_families: list[str] | str = "auto", frac: float = 0.2) -> tuple[list[str], list[str]]:
    """Chia THEO HỌ FONT (DejaVu Sans và DejaVu Sans Bold không được nằm ở hai phía)."""
    names = list(fams)
    if test_families == "auto":
        if len(names) < 3:
            print("⚠️ Chỉ có", len(names), "họ font: không giữ riêng font cho test (kết quả test sẽ lạc quan).")
            test = []
        else:
            k = max(1, round(frac * len(names)))
            test = sorted(names, key=lambda n: hashlib.md5(n.encode()).hexdigest())[:k]   # cố định, không phụ thuộc seed
    else:
        test = [n for n in names if any(t.lower() in n.lower() for t in test_families)]
        if not test and len(names) >= 3:
            print("⚠️ Không thấy họ font nào trong fonts.test_families; chuyển sang chọn tự động.")
            return split_fonts(fams, "auto", frac)
    train = [p for n in names if n not in test for p in fams[n]]
    held = [p for n in test for p in fams[n]]
    return train, held
