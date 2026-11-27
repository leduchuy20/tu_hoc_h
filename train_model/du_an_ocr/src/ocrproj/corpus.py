"""Sinh văn bản tiếng Việt để làm nhãn cho ảnh tổng hợp.

Ba nguồn trộn lẫn (tỉ lệ đặt trong config `text.mix`):
- "words": ghép từ một kho từ thông dụng theo vài mẫu câu → giống văn bản thật;
- "syll":  âm tiết giả ghép ngẫu nhiên phụ âm đầu + vần + thanh → phủ đều MỌI chữ có dấu,
           kể cả chữ hiếm (ỹ, ẳ, ỡ…) mà văn bản thật ít khi có, và không để mô hình học vẹt câu;
- "num":   số, ngày, tiền, mã số, số điện thoại → chữ số và dấu câu.
Có thể thêm file văn bản của bạn (`text.file`, mỗi dòng một câu): dòng dài sẽ được cắt khúc.
"""
from __future__ import annotations

import random

from .charset import TONES, nfc

WORDS = """
học sinh giáo viên trường lớp bài tập kiểm tra điểm số thời khoá biểu sách vở bút chì thư viện
gia đình bố mẹ anh chị em ông bà con cháu bạn bè hàng xóm đồng nghiệp người dân
nhà cửa phòng khách bếp ăn cửa sổ bàn ghế giường tủ quần áo đồng hồ điện thoại máy tính
thành phố nông thôn đường phố ngã tư công viên bệnh viện chợ siêu thị nhà ga sân bay bến xe
mùa xuân mùa hạ mùa thu mùa đông buổi sáng buổi trưa buổi chiều buổi tối hôm nay ngày mai
trời nắng trời mưa gió mạnh sương mù nhiệt độ thời tiết dự báo cơn bão lũ lụt
ăn uống ngủ nghỉ đi lại làm việc học tập vui chơi đọc sách viết bài nghe nhạc xem phim
cơm phở bánh mì cà phê trà sữa nước cam rau củ trái cây thịt cá trứng gạo muối đường
sức khoẻ khám bệnh thuốc men bác sĩ y tá điều trị phòng ngừa tiêm chủng
kinh tế xã hội văn hoá lịch sử địa lý khoa học công nghệ giáo dục môi trường pháp luật
hợp đồng hoá đơn biên bản báo cáo kế hoạch đề xuất quyết định thông báo công văn
khách hàng sản phẩm dịch vụ giá cả thanh toán chuyển khoản giao hàng bảo hành đổi trả
máy học dữ liệu mô hình huấn luyện đánh giá độ chính xác mạng nơ-ron thuật toán
tiếng Việt chữ quốc ngữ dấu thanh nguyên âm phụ âm câu văn đoạn văn chính tả
đẹp xấu nhanh chậm mới cũ lớn nhỏ cao thấp dài ngắn nóng lạnh vui buồn khó dễ quan trọng
rất khá hơi quá cũng đã đang sẽ vẫn còn chưa không có là của và với cho để từ đến trong ngoài
người ta chúng tôi chúng ta các bạn mọi người ai cũng nên phải cần muốn thích yêu ghét
xin chào cảm ơn xin lỗi tạm biệt hẹn gặp lại chúc mừng năm mới thành công may mắn
Hà Nội Hải Phòng Đà Nẵng Huế Cần Thơ Nha Trang Đà Lạt Quy Nhơn Vũng Tàu Hạ Long Sa Pa
Nguyễn Trần Lê Phạm Hoàng Huỳnh Phan Vũ Võ Đặng Bùi Đỗ Hồ Ngô Dương Lý
""".split()

GIVEN = "An Bình Chi Dũng Giang Hà Hải Hùng Hương Khánh Lan Linh Long Mai Minh Nam Ngọc Nhung Phúc Quang Quỳnh Sơn Thảo Thắng Thư Trang Tuấn Uyên Việt Xuân Yến".split()
MIDDLE = "Văn Thị Đức Minh Ngọc Thanh Quốc Hữu Thu Gia".split()
FAMILY = "Nguyễn Trần Lê Phạm Hoàng Huỳnh Phan Vũ Võ Đặng Bùi Đỗ Hồ Ngô Dương Lý".split()
STREETS = "Lê Lợi|Trần Hưng Đạo|Nguyễn Huệ|Hai Bà Trưng|Lý Thường Kiệt|Điện Biên Phủ|Hoàng Diệu|Phan Đình Phùng|Võ Thị Sáu|Bạch Đằng".split("|")
CITIES = "Hà Nội|TP. Hồ Chí Minh|Đà Nẵng|Hải Phòng|Cần Thơ|Huế|Quảng Ninh|Nghệ An|Khánh Hoà|Lâm Đồng|Bình Dương|Đắk Lắk".split("|")

ONSETS = ["", "b", "c", "ch", "d", "đ", "g", "gh", "gi", "h", "k", "kh", "l", "m", "n", "ng", "ngh", "nh",
          "p", "ph", "qu", "r", "s", "t", "th", "tr", "v", "x"]
# vần: (phần trước nguyên âm mang dấu, nguyên âm mang dấu, phần sau)
RHYMES = [("", "a", ""), ("", "a", "n"), ("", "a", "ng"), ("", "a", "nh"), ("", "a", "i"), ("", "a", "o"), ("", "a", "y"),
          ("", "ă", "n"), ("", "ă", "ng"), ("", "ă", "m"), ("", "â", "n"), ("", "â", "u"), ("", "â", "y"), ("", "â", "m"),
          ("", "e", ""), ("", "e", "n"), ("", "e", "o"), ("", "ê", ""), ("", "ê", "nh"), ("", "ê", "u"), ("", "i", ""),
          ("", "i", "nh"), ("", "i", "a"), ("", "o", ""), ("", "o", "ng"), ("", "o", "i"), ("", "ô", ""), ("", "ô", "ng"),
          ("", "ô", "i"), ("", "ơ", ""), ("", "ơ", "n"), ("", "ơ", "i"), ("", "u", ""), ("", "u", "ng"), ("", "u", "i"),
          ("", "ư", ""), ("", "ư", "ng"), ("", "ư", "a"), ("", "y", ""), ("i", "ê", "n"), ("i", "ê", "u"), ("u", "ô", "ng"),
          ("u", "ô", "i"), ("ư", "ơ", "ng"), ("ư", "ơ", "i"), ("o", "a", ""), ("o", "a", "n"), ("o", "ă", "n"), ("u", "y", "ên"),
          ("u", "y", ""), ("o", "e", ""), ("", "a", "c"), ("", "ă", "t"), ("", "ê", "t"), ("", "i", "ch"), ("", "ô", "c"), ("", "u", "t")]
STOP_CODAS = ("c", "t", "ch", "p")


def pseudo_syllable(r: random.Random) -> str:
    """Âm tiết 'giống tiếng Việt' (có thể không có nghĩa). Vần kết thúc bằng c/t/ch/p chỉ nhận thanh sắc hoặc nặng."""
    pre, v, post = r.choice(RHYMES)
    tones = [TONES[2], TONES[5]] if post.endswith(STOP_CODAS) else TONES
    s = r.choice(ONSETS) + pre + nfc(v + r.choice(tones)) + post
    return nfc(s)


def _cap(s: str) -> str:
    return s[:1].upper() + s[1:]


def _number(r: random.Random) -> str:
    k = r.randrange(11)
    if k == 8:                                   # chữ Latin ngoài tiếng Việt: f j w z, email, ký hiệu
        w = "".join(r.choice("abcdefghijklmnopqrstuvwxyzfjwz") for _ in range(r.randint(3, 8)))
        return r.choice([f"{w}@gmail.com", f"#{r.randint(1, 99)} {w.title()}", f"{w.upper()}_{r.randint(1, 9)}", f"[{r.randint(1, 30)}]",
                         f"Wi-Fi: {w}", f"Zalo {w}", f"{r.randint(2, 9)} * {r.randint(2, 9)} = {r.randint(4, 81)}"])
    if k == 9:
        return f"{r.randint(1, 99)} + {r.randint(1, 99)} – {r.randint(1, 9)}" if r.random() < .5 else f"A&{r.choice('BCDJWZ')} '{r.choice(GIVEN)}'"
    if k == 10:
        return r.choice(["Facebook", "YouTube", "Jazz", "Quiz", "Zoom", "WhatsApp", "fanpage", "website", "Java", "pizza", "jeans", "fax"]) + " " + r.choice(WORDS)
    if k == 0:
        return f"{r.randint(1, 28):02d}/{r.randint(1, 12):02d}/{r.randint(1990, 2030)}"
    if k == 1:
        return f"{r.randint(1, 999) * 1000:,}".replace(",", ".") + r.choice([" đ", " đồng", " VNĐ", "đ"])
    if k == 2:
        return "0" + r.choice("389753") + "".join(r.choice("0123456789") for _ in range(8))
    if k == 3:
        return f"Số {r.randint(1, 999)}/{r.choice(['QĐ', 'TB', 'CV', 'HĐ', 'BC'])}-{r.choice(['UBND', 'BGD', 'SYT', 'CT'])}"
    if k == 4:
        return f"{r.randint(1, 500)} {r.choice(STREETS)}, {r.choice(CITIES)}"
    if k == 5:
        return f"{r.uniform(0, 100):.{r.randint(0, 2)}f}%".replace(".", ",")
    if k == 6:
        return f"Mã: {r.choice('ABCDEFGHK')}{r.randint(100, 99999)}"
    return f"{r.randint(0, 23):02d}:{r.randint(0, 59):02d} ngày {r.randint(1, 28)} tháng {r.randint(1, 12)}"


def _words(r: random.Random) -> str:
    k = r.randrange(5)
    if k == 0:
        return f"{r.choice(FAMILY)} {r.choice(MIDDLE)} {r.choice(GIVEN)}"
    n = r.randint(2, 9)
    s = " ".join(r.choice(WORDS) for _ in range(n))
    if r.random() < 0.5:
        s = _cap(s)
    if r.random() < 0.35:
        s += r.choice([".", ",", ":", "!", "?", ";", "..."])
    if r.random() < 0.1:
        s = s.upper()
    if r.random() < 0.1:
        s = f"({s})" if r.random() < 0.5 else f"\"{s}\""
    return s


def _sylls(r: random.Random) -> str:
    s = " ".join(pseudo_syllable(r) for _ in range(r.randint(1, 7)))
    u = r.random()
    return s.upper() if u < 0.15 else _cap(s) if u < 0.5 else s


class TextSource:
    def __init__(self, cfg: dict, seed: int):
        self.r = random.Random(seed)
        self.mix = cfg.get("mix", {"words": 0.5, "syll": 0.3, "num": 0.2})
        self.max_len = cfg.get("max_len", 40)
        self.lines: list[str] = []
        if cfg.get("file"):
            with open(cfg["file"], encoding="utf-8") as f:
                self.lines = [nfc(l.strip()) for l in f if l.strip()]
            self.mix = dict(self.mix, file=cfg.get("file_weight", 0.5))

    def _from_file(self, r: random.Random) -> str:
        line = r.choice(self.lines).split()
        n = r.randint(1, min(10, len(line)))
        i = r.randint(0, len(line) - n)
        return " ".join(line[i:i + n])

    def __call__(self, r: random.Random | None = None) -> str:
        r = r or self.r                                  # truyền r riêng để mỗi mẫu tái lập được theo chỉ số
        kinds, w = zip(*self.mix.items())
        k = r.choices(kinds, w)[0]
        s = {"words": _words, "syll": _sylls, "num": _number}.get(k, lambda rr: self._from_file(rr))(r)
        if len(s) > self.max_len:                       # cắt ở ranh giới từ cho gọn
            s = s[: self.max_len].rsplit(" ", 1)[0] or s[: self.max_len]
        return s.strip() or "a"
