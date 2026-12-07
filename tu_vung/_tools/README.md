# Công cụ dựng lại "Sổ từ vựng" (dành cho Claude)

Nguồn: `H:\My Drive\learn_english\pdf\Eng Th <tháng>\english_day_<ngày>-<tháng>.pdf` (mỗi dòng: `word,/IPA/ (loại từ) nghĩa`).
Chạy trong sandbox có `pdftotext` (poppler) + Python 3 + Node:

1. `parse.py`  → đọc mọi PDF (sửa đường dẫn glob nếu cần) → `raw.json`
2. `parse2.py` → tách từ / IPA / loại từ / nghĩa → `ent.json`
3. `merge.py`  → chuẩn hoá loại từ, gộp từ trùng thành 1 thẻ nhiều nghĩa → `merged.json`
4. `roots.py`  → gắn gốc từ (bảng regex R + danh sách loại trừ EXC, đã rà tay) → `tags.json`
   (cần `gt_ex.json` xuất từ data.js của goc_tu.html: map từ ví dụ → [bài, mục, mảnh, nghĩa])
5. Đóng gói (days, words, items) vào `_src/tu_vung_data/stv_data_base.json`, rồi `python tu_vung/_tools/ejoy.py` (thêm từ eJOY từ `_src/tu_vung_data/ejoy_works.csv`, xem đầu file ejoy.py) → `_src/tu_vung_data/stv_data.json`, rồi chạy `python _src/build.py tu_vung` (thay `/*DATA*/`, `/*XI*/`, `/*APP*/` = `stv_app.js` + `stv_add.js` trong `stv_shell.html`, rồi finalize).
6. Cập nhật hằng `NB` cuối khối data trong `goc_tu.html` (gốc → từ trong sổ) và danh sách tháng `CH.stv` trong `index.html`.

Lưu ý: khoá thẻ SRS là từ viết thường, nên dựng lại dữ liệu KHÔNG làm mất tiến độ của các từ cũ.

Mã nguồn giao diện: `stv_shell.html` (khung + CSS), `stv_app.js` (sổ, SRS, quiz, tra cứu), `stv_add.js` (Thêm từ, Từ của tôi, AI Gemini, ảnh; khởi động trang ở cuối file này). `stv_en.js` (📖 định nghĩa Anh – Anh, nối ngay TRƯỚC `stv_add.js`; chỉ khai báo — `loadEn()` được gọi ở cuối `stv_add.js`). `stv_rel.js` (🔗 từ liên quan: đồng / trái nghĩa, collocation, họ từ — nối sau `stv_en.js`, trước `stv_add.js`; `loadRel()` gọi ở cuối `stv_add.js`). Sửa xong: `python _src/build.py tu_vung`, test: `_src/tests/t_tu_vung_add.py`, `t_en.py`.
