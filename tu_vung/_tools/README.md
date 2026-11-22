# Công cụ dựng lại "Sổ từ vựng" (dành cho Claude)

Nguồn: `H:\My Drive\learn_english\pdf\Eng Th <tháng>\english_day_<ngày>-<tháng>.pdf` (mỗi dòng: `word,/IPA/ (loại từ) nghĩa`).
Chạy trong sandbox có `pdftotext` (poppler) + Python 3 + Node:

1. `parse.py`  → đọc mọi PDF (sửa đường dẫn glob nếu cần) → `raw.json`
2. `parse2.py` → tách từ / IPA / loại từ / nghĩa → `ent.json`
3. `merge.py`  → chuẩn hoá loại từ, gộp từ trùng thành 1 thẻ nhiều nghĩa → `merged.json`
4. `roots.py`  → gắn gốc từ (bảng regex R + danh sách loại trừ EXC, đã rà tay) → `tags.json`
   (cần `gt_ex.json` xuất từ data.js của goc_tu.html: map từ ví dụ → [bài, mục, mảnh, nghĩa])
5. Đóng gói `stv_data.json` (days, words, items) rồi thay `/*DATA*/` và `/*APP*/` trong `stv_shell.html` bằng dữ liệu và `stv_app.js`.
6. Cập nhật hằng `NB` cuối khối data trong `goc_tu.html` (gốc → từ trong sổ) và danh sách tháng `CH.stv` trong `index.html`.

Lưu ý: khoá thẻ SRS là từ viết thường, nên dựng lại dữ liệu KHÔNG làm mất tiến độ của các từ cũ.
