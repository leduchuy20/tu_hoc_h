"""Tải một bộ font có hỗ trợ tiếng Việt (giấy phép SIL Open Font License) từ kho Google Fonts về thư mục fonts/.

    python scripts/get_fonts.py            # khoảng 20 font, ~15 MB

Vì sao cần nhiều font? Dữ liệu tổng hợp chỉ tốt khi đủ đa dạng: train trên 2–3 font thì mô hình
"thuộc" đúng nét chữ của chúng và đọc kém font lạ. Một số font được giữ riêng làm tập test
(xem `fonts.test_families` trong config) để đo đúng khả năng đọc font CHƯA từng thấy.
Không có mạng? Bỏ qua bước này: dự án vẫn chạy với font DejaVu đi kèm matplotlib và font hệ thống.
"""
from __future__ import annotations

import sys
import urllib.parse
import urllib.request
from pathlib import Path

BASE = "https://raw.githubusercontent.com/google/fonts/main/"
FILES = [
    "ofl/bevietnampro/BeVietnamPro-Regular.ttf", "ofl/bevietnampro/BeVietnamPro-Bold.ttf",
    "ofl/roboto/Roboto[wdth,wght].ttf", "ofl/notosans/NotoSans[wdth,wght].ttf", "ofl/notoserif/NotoSerif[wdth,wght].ttf",
    "ofl/opensans/OpenSans[wdth,wght].ttf", "ofl/inter/Inter[opsz,wght].ttf", "ofl/montserrat/Montserrat[wght].ttf",
    "ofl/nunito/Nunito[wght].ttf", "ofl/sourcesans3/SourceSans3[wght].ttf", "ofl/arimo/Arimo[wght].ttf",
    "ofl/tinos/Tinos-Regular.ttf", "ofl/robotomono/RobotoMono[wght].ttf", "ofl/bitter/Bitter[wght].ttf",
    "ofl/oswald/Oswald[wght].ttf", "ofl/quicksand/Quicksand[wght].ttf", "ofl/sourceserif4/SourceSerif4[opsz,wght].ttf",
    # dành cho tập test (font chưa thấy khi train): có chân, nét thanh đậm, chữ viết tay
    "ofl/lora/Lora[wght].ttf", "ofl/merriweather/Merriweather[opsz,wdth,wght].ttf", "ofl/literata/Literata[opsz,wght].ttf",
    "ofl/playfairdisplay/PlayfairDisplay[wght].ttf", "ofl/patrickhand/PatrickHand-Regular.ttf",
]


def main(dest: str = "fonts") -> None:
    out = Path(dest)
    out.mkdir(exist_ok=True)
    ok = 0
    for f in FILES:
        target = out / Path(f).name
        if target.exists():
            ok += 1
            continue
        url = BASE + urllib.parse.quote(f, safe="/")
        try:
            urllib.request.urlretrieve(url, target)
            ok += 1
            print("✓", target.name)
        except Exception as e:  # mạng chặn, đổi đường dẫn…: bỏ qua font đó
            print("✗", target.name, type(e).__name__, e)
    print(f"{ok}/{len(FILES)} font trong {out.resolve()}")


if __name__ == "__main__":
    main(*sys.argv[1:])
