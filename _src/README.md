# _src — mã nguồn để dựng lại các trang (dành cho Claude)

| Thư mục | Nội dung | Dựng ra |
|---|---|---|
| `goc_tu/` | `shell.html` (khung), `style.css`, `data.js` (G glossary, MODULES 0–15, NB), `app.js` | `goc_tu.html` |
| `word_form/` | `shell.html`, `style.css`, `families.txt` (họ từ), `nb.json` (nối Sổ từ vựng, tạo bằng `make_nb.py`), `items.js` (câu luyện), `lessons.js` (12 bài), `app.js`, `check_data.js` (kiểm tra dữ liệu) | `word_form/word_form.html` |
| `hub/` | `hub_shell.html` (COURSES, giao diện), `ch.json` (danh sách chương từng khoá: gt, np, jp, k1, k2, stv, lvc, wf) | `index.html` |
| `enhance/` | `np_enh.html` (khối NPX – Ngữ pháp), `jp_enh.html` (khối JPX – Tiếng Nhật), `mos_enh.html` (khối MOSX – 3 sổ tay MOS), `inject.py` | chèn vào cuối file khoá học |
| `tu_vung_data/` | `merged.json` (5.516 từ đã gộp), `tags.json` (gắn gốc), `gt_ex.json`, `gt_info.json` | dùng với `tu_vung/_tools` để dựng `so_tu_vung.html` |

Lệnh: `python _src/build.py all` → dựng `goc_tu.html` + `index.html`, rồi tự chạy `finalize.py`.

| File | Việc |
|---|---|
| `xlink.py` | nối từ vựng liên khoá: khối OXX cho Passage, `word_form/ox.json`, `hub/ch.json["ox"]` (finalize & build tự gọi) |
| `finalize.py` | chèn khối PWA / HUB-BACK / MOBILE-FIX vào mọi trang trong `PAGES`, tạo `sw.js` từ `sw_template.js`. Chạy lại sau mọi lần sửa tay một trang. |
| `sw_template.js` | khuôn service worker (`__VERSION__`, `__CORE__` được điền tự động) |
Sửa nội dung khoá Gốc từ = sửa `_src/goc_tu/data.js` rồi dựng lại (không sửa trực tiếp goc_tu.html).
