# Góc tự học

Kho khoá tự học cá nhân — mỗi khoá là **một file HTML tự chứa** (không cần server, không framework). Mở trên máy tính hoặc điện thoại, cài được như app (PWA) và học được khi không có mạng.

**Trang web:** `https://<tên-tài-khoản>.github.io/<tên-repo>/`

| Khoá | File |
|---|---|
| 🧬 Gốc từ tiếng Anh (16 bài) | `goc_tu.html` |
| 📘 Ngữ pháp tiếng Anh A–Z (31 chương) | `ngu_phap/ngu-phap-tieng-anh-A-Z.html` |
| 🗾 Tiếng Nhật từ 0 đến N5 | `japan/TiengNhat_N5.html` |
| 📒 Sổ từ vựng (SRS, quiz, tra cứu) | `tu_vung/so_tu_vung.html` |
| 🧠 Tâm lý học hành vi · 🏫 Hiểu & dạy học sinh THCS | `tam_ly_hoc/` |
| 🧭 Làm việc với Claude theo project | `lam_viec_voi_claude/lam_viec_voi_claude.html` |

`index.html` là trang tổng theo dõi tiến độ mọi khoá. Tiến độ lưu trong trình duyệt (`localStorage`); dùng nút **Xuất / Nhập tiến độ** ở cuối trang tổng để chuyển giữa máy tính và điện thoại.

## Cập nhật
Sửa ở `_src/` rồi chạy `python _src/build.py all` (tự chạy `_src/finalize.py`: PWA, nút Trang chủ, CSS điện thoại, `sw.js`). Sửa tay một trang khác thì chạy `python _src/finalize.py`. Chi tiết: `CLAUDE.md`.
