# CLAUDE.md — Góc tự học

Thư mục này là **kho khoá học tự học cá nhân** của led_huy, mỗi khoá là một file HTML mở trực tiếp bằng trình duyệt (không cần server). `index.html` ở thư mục gốc là **trang tổng** để theo dõi tiến độ tất cả khoá.

Đường dẫn trên máy: `D:\experiences\goc_tu_hoc` (trước đây ở `H:\My Drive\tro giang\ALL\goc_tu` trên Google Drive, nay đã chuyển sang ổ D và đổi tên thành `goc_tu_hoc`).

## Bắt đầu phiên mới (đọc trước tiên)

1. Thư mục cần kết nối: `D:\experiences\goc_tu_hoc` (bắt buộc). Chỉ khi cập nhật Sổ từ vựng mới cần thêm `H:\My Drive\learn_english\pdf`.
2. Đọc file này → `_src/README.md` → (nếu đụng tới Sổ từ vựng) `tu_vung/_tools/README.md`.
3. **Sửa ở mã nguồn, không sửa trực tiếp file HTML đã dựng**:
   - Khoá Gốc từ → `_src/goc_tu/data.js` (nội dung) / `app.js` / `style.css`, rồi `python _src/build.py goc_tu`.
   - Khoá Word form → `_src/word_form/` (`families.txt` họ từ, `items.js` câu luyện, `lessons.js` 12 bài, `app.js`, `style.css`); kiểm tra `node _src/word_form/check_data.js` rồi `python _src/build.py word_form`.
   - Khoá Prompt tạo slide → `_src/prompt_slide/` (`lessons.js` 9 bài, `data.js` thư viện mẫu `TEMPLATES` + bài sửa `FIXES` + `QUIZ`, `app.js`, `style.css`, `shell.html`), rồi `python _src/build.py prompt_slide`.
   - Khoá Prompt làm đề tài → `_src/prompt_de_tai/` (`lessons.js` 10 bài, `data.js` có `TEMPLATES`, `FIXES`, `QUIZ`, `ROAD` lộ trình), rồi `python _src/build.py prompt_de_tai`.
   - Khoá Học cùng AI → `_src/hoc_cung_ai/` (`lessons.js` 10 bài, `data.js` có `TEMPLATES`, `FIXES`, `QUIZ`, `DEPQ` câu kiểm tra lệ thuộc, `LOGAI`), rồi `python _src/build.py hoc_cung_ai`.
   - Khoá AI cho giáo viên → `_src/ai_giao_vien/` (`lessons.js` 10 bài, `data.js` có `TEMPLATES`, `FIXES`, `QUIZ`, `CASES` 10 tình huống), rồi `python _src/build.py ai_giao_vien`.
   - Khoá Nói chuyện cuốn hút → `_src/noi_chuyen/` (`lessons.js` 10 bài, `data.js` có `QUIZ`, `TOPICS` đề luyện nói, `CHALLENGE` 30 ngày, danh sách từ đệm `FILLER_STRONG`/`FILLER_WEAK`, `SIGNPOSTS`, `EXAMPLES`, `STOP`), rồi `python _src/build.py noi_chuyen`.
   - Trang tổng → `_src/hub/hub_shell.html` (COURSES) + `_src/hub/ch.json` (danh sách chương), rồi `python _src/build.py hub`.
   - Animation Ngữ pháp / Tiếng Nhật → `_src/enhance/np_enh.html`, `jp_enh.html`, chèn lại bằng `_src/enhance/inject.py`.
   - Tương tác 3 sổ tay MOS → `_src/enhance/mos_enh.html` (khối MOSX), chèn: `python _src/enhance/inject.py <file> _src/enhance/mos_enh.html <file> MOSX` rồi `python _src/finalize.py`. Nội dung sổ tay thì sửa trực tiếp file HTML bằng script.
   - Sổ từ vựng → dữ liệu trung gian ở `_src/tu_vung_data/` + script ở `tu_vung/_tools/`.
   - Hai khoá tâm lý và nội dung gốc của Ngữ pháp/Tiếng Nhật không có mã nguồn riêng: sửa trực tiếp file HTML bằng script.
4. `python _src/build.py all` tự chạy `_src/finalize.py` (gắn khối PWA, nút Trang chủ, CSS điện thoại vào mọi trang + tạo lại `sw.js`). Sửa tay một trang hoặc dựng lại Sổ từ vựng → chạy `python _src/finalize.py`. (`_backup/add_hub_back.py` cũ giờ chỉ gọi finalize.)
5. Trước khi sửa lớn: chép bản cũ vào `_backup/<tên-đợt>/`. Sau khi sửa: chạy thử bằng Playwright, kiểm tra cả màn hình hẹp và chế độ tối.
6. Ổ D mount được trong `device_bash` (`$HOME/mnt/goc_tu_hoc`). Khi ghi file từ sandbox bằng `device_commit_files`, **đợi vài giây rồi kiểm tra kích thước file trên máy** trước khi chạy script khác lên file đó (đã từng bị ghi đè bằng bản cũ).

## Nhật ký thay đổi
- 22/11/2026: tạo khoá Gốc từ (bài 0–11) → trang tổng `index.html` → animation + widget cho Ngữ pháp & Tiếng Nhật → Sổ từ vựng (194 PDF, SRS/quiz/tra cứu, nối Gốc từ) → nút Trang chủ ở mọi khoá → Gốc từ bài 12–15 (32 gốc lấy từ Sổ từ vựng) → lưu mã nguồn vào `_src/`.
- 22/11/2026 (sau): thêm khoá kỹ năng "Làm việc với Claude theo project" (`lam_viec_voi_claude/`, prefix `lvc:`), thẻ trên trang tổng (nhóm Kỹ năng), nút Trang chủ.
- 22/11/2026 (tối): chuẩn bị GitHub Pages (.gitignore, .nojekyll, README) + PWA (manifest, icons, sw.js offline) + tối ưu điện thoại (biểu đồ trang tổng tràn ngang, thanh trên khoá Tâm lý tràn, vùng bấm nhỏ, ô nhập 16px, nút Trang chủ tự ẩn) + Xuất/Nhập tiến độ trên trang tổng. Gộp các bước sau khi dựng vào `_src/finalize.py`. Bản cũ: `_backup/truoc-mobile-pwa/`.
- 22/11/2026 (khuya): thêm khoá **Word form** (`word_form/`, prefix `wf:`, nguồn `_src/word_form/`), thẻ trên trang tổng (nhóm Ngôn ngữ), thêm vào `PAGES` (finalize) và `PREFIXES` (Xuất/Nhập). Bản cũ: `_backup/truoc-word-form/`.
- 22/11/2026 (khuya 2): gộp thư mục **MOS** (3 sổ tay Word/Excel/PowerPoint) vào trang tổng + khối tương tác MOSX; `.gitignore` bỏ đề Practice/đáp án (bên thứ ba, ~90 MB), đổi `*.docx` toàn cục thành `ngu_phap/*.docx`, `japan/*.docx`; finalize/inject chịu được trang thiếu `</body>`. Bản cũ: `_backup/truoc-mos/`.
- 22/11/2026 (khuya 3): khoá riêng khoá MOS bằng mật khẩu (`_src/lock_mos.py`, `khoa.html`), `.gitignore` chỉ cho `MOS/**/khoa.html` lên GitHub. Bản cũ: `_backup/truoc-khoa-mos/`.
- 25/11/2026: thêm khoá kỹ năng **Nói chuyện cuốn hút** (`noi_chuyen/`, nguồn `_src/noi_chuyen/`, prefix `ncc:`): 10 bài (lời nguyền tri thức, cấu trúc lời giải thích, ví dụ & ẩn dụ, kể chuyện, giọng nói, ngôn ngữ cơ thể, giảng bài, trò chuyện hằng ngày, ứng biến PREP, luyện tập có chủ đích), phòng luyện nói (bốc đề, đếm giờ, ghi âm, chép lời trên Chrome), phân tích bài nói (từ đệm, câu dài, tốc độ), bộ dựng lời giải thích 8 bước, thử thách 30 ngày, quiz; thẻ trên trang tổng (nhóm Kỹ năng).
- 23/11/2026 (khuya 2): thêm khoá **AI cho giáo viên** (`ai_giao_vien/`, nguồn `_src/ai_giao_vien/`, prefix `agv:`): 10 bài (KHBD khung 5512, đề theo 7991, rubric, phân hoá, tình huống, phụ huynh, đạo đức & dữ liệu học sinh), trợ lý soạn KHBD, công cụ ma trận đề, phòng 10 tình huống sư phạm, thư viện 35 mẫu, 8 bài sửa prompt, quiz; thẻ ở nhóm “Tâm lý & sư phạm” trên trang tổng.
- 23/11/2026 (khuya): thêm khoá kỹ năng **Học cùng AI** (`hoc_cung_ai/`, nguồn `_src/hoc_cung_ai/`, prefix `hca:`): 10 bài (khoa học học tập + AI gia sư, ví dụ tiếng Anh & chuyên ngành), nhật ký học, kiểm tra mức lệ thuộc AI (12 câu), thư viện 35 mẫu, bộ dựng prompt 1 buổi học, 8 bài sửa prompt, quiz; thẻ trên trang tổng (nhóm Kỹ năng).
- 23/11/2026 (tối): thêm khoá kỹ năng **Prompt làm đề tài** (`prompt_de_tai/`, nguồn `_src/prompt_de_tai/`, prefix `pdt:`): 10 bài (đồ án + NCKH/khoá luận), lộ trình theo tuần 22 việc, thư viện 36 mẫu, bộ dựng chuỗi 5 prompt, 8 bài sửa prompt tệ, máy chấm 7 mảnh, quiz; thẻ trên trang tổng (nhóm Kỹ năng).
- 23/11/2026: thêm khoá kỹ năng **Prompt tạo slide thuyết trình** (`prompt_slide/`, nguồn `_src/prompt_slide/`, prefix `ps:`): 9 bài, thư viện 32 mẫu, bộ dựng chuỗi 4 prompt, 8 bài sửa prompt tệ, máy chấm 7 mảnh, quiz cuối bài; thẻ trên trang tổng (nhóm Kỹ năng).
- 22/11/2026 (tối 4): gộp **Oxford 5000 Passages** vào repo (bỏ git riêng), thẻ trên trang tổng, nối từ vựng liên khoá (`_src/xlink.py`, khối OXX), mục “Hôm nay cần ôn” trên trang tổng. Bản cũ: `_backup/truoc-passage/`.
- Việc có thể làm tiếp: Bài 16 cho các gốc ít gặp (medi, prim, vac, fin, tact, mut, pet, prehend, nom/nym); cập nhật Sổ từ vựng khi có PDF mới.

## Người dùng & cách giao tiếp

- Trả lời bằng **tiếng Việt**, giữ nguyên **thuật ngữ chuyên môn bằng tiếng Anh** (prefix, root, localStorage, SRS…).
- Người dùng là sinh viên, tự học; nền tảng Python tốt. Học tiếng Anh theo danh sách Oxford 3000/5000 (CEFR) và luyện viết đoạn văn.
- Người dùng hoan nghênh câu hỏi làm rõ trước khi làm việc lớn — hỏi ngắn gọn, đưa lựa chọn khuyến nghị.

## Cấu trúc

```
goc_tu_hoc/
├── index.html                      ← Trang tổng "Góc tự học" (dashboard tiến độ, Xuất/Nhập tiến độ, nút Cài app)
├── CLAUDE.md
├── README.md                       ← mô tả repo GitHub
├── .gitignore / .nojekyll          ← bỏ _backup, *.docx, desktop.ini; .nojekyll để GitHub Pages không chạy Jekyll
├── manifest.webmanifest, sw.js     ← PWA (sw.js TẠO TỰ ĐỘNG từ _src/sw_template.js — đừng sửa tay)
├── icons/                          ← icon app 192/512/maskable/apple-touch
├── _src/                          ← MÃ NGUỒN: build.py, finalize.py, sw_template.js, goc_tu/, hub/, enhance/ (xem _src/README.md)
├── _backup/                        ← Bản gốc trước khi thêm animation (*.truoc-animation.html)
├── goc_tu.html                     ← Khoá Gốc từ tiếng Anh (16 bài, 129 mục, 601 từ)
├── tu_vung/
│   ├── so_tu_vung.html             ← Sổ từ vựng: 5.516 từ từ 194 file PDF ghi chép hằng ngày (SRS, quiz, tra cứu, nối Gốc từ)
│   └── _tools/                     ← Script dựng lại dữ liệu từ PDF (xem README.md trong đó)
├── MOS/                            ← Ôn thi MOS 2019 — 🔒 KHOÁ BẰNG MẬT KHẨU: chỉ 3 file khoa.html (bản mã hoá) lên GitHub, mọi thứ khác trong MOS/ chỉ ở trên máy
│   ├── word/WORD/Hoc MOS Word/So tay MOS Word (ban web offline).html
│   ├── excel/EXCEL/TuHoc_Excel/So_tay_MOS_Excel_2019.html
│   └── powerpoint/POWERPOINT/Hoc MOS PowerPoint/So tay MOS PowerPoint.html
├── passage/oxford5000-passages/    ← Oxford 5000 qua đoạn văn (114 đoạn A1→C1); dự án có build riêng, ĐỌC passage/oxford5000-passages/CLAUDE.md (bản mới nhất; passage/CLAUDE.md bên ngoài là bản cũ)
├── word_form/
│   └── word_form.html              ← Word form — Dạng từ (12 bài, 396 họ từ, 165 câu luyện; dựng từ _src/word_form)
├── ngu_phap/
│   ├── ngu-phap-tieng-anh-A-Z.html ← Ngữ pháp tiếng Anh A–Z (31 chương + 2 bảng tra)
│   └── ngu-phap-tieng-anh-A-Z.docx
├── japan/
│   ├── TiengNhat_N5.html           ← Tiếng Nhật từ 0 đến N5 (12 chương)
│   └── TiengNhat_N5.docx
├── tam_ly_hoc/
│   ├── index.html                  ← Trang tổng riêng của 2 khoá tâm lý (SRS, ghi chú)
│   ├── tam_ly_hoc_hanh_vi.html     ← Tâm lý học hành vi (24 bài)
│   └── hieu_va_day_hoc_sinh_thcs.html ← Hiểu & dạy học sinh THCS (15 bài)
├── lam_viec_voi_claude/
│   └── lam_viec_voi_claude.html    ← Kỹ năng: Làm việc với Claude theo project (8 bài) — viết tay, không có bước build
├── prompt_slide/
│   └── prompt_slide.html           ← Kỹ năng: Prompt tạo slide thuyết trình (9 bài) — dựng từ _src/prompt_slide
├── prompt_de_tai/
│   └── prompt_de_tai.html          ← Kỹ năng: Prompt làm đề tài (10 bài + lộ trình) — dựng từ _src/prompt_de_tai
├── hoc_cung_ai/
│   └── hoc_cung_ai.html            ← Kỹ năng: Học cùng AI (10 bài + nhật ký + kiểm tra lệ thuộc) — dựng từ _src/hoc_cung_ai
├── ai_giao_vien/
│   └── ai_giao_vien.html           ← Sư phạm: AI cho giáo viên (10 bài + trợ lý KHBD + ma trận đề + tình huống) — dựng từ _src/ai_giao_vien
└── noi_chuyen/
    └── noi_chuyen.html             ← Kỹ năng: Nói chuyện cuốn hút (10 bài + phòng luyện nói + phân tích + bộ dựng + thử thách 30 ngày) — dựng từ _src/noi_chuyen
```

Các file `desktop.ini` là của Windows/Google Drive — bỏ qua, không sửa.

## Quy ước chung cho mọi khoá

- **Một file HTML tự chứa** (CSS + JS + dữ liệu nằm trong file). Không dùng framework, không build step bắt buộc, không thư viện ngoài. Ngoại lệ duy nhất: Google Fonts "Be Vietnam Pro" (có font dự phòng nếu offline).
- **Giao diện tiếng Việt**, thuật ngữ tiếng Anh giữ nguyên; có ví dụ minh hoạ, animation nhẹ, quiz có giải thích.
- **Tiến độ lưu trong `localStorage`**, luôn bọc `try/catch`. Mỗi khoá dùng **prefix riêng** để không đè lên nhau (xem bảng dưới).
- Phát âm dùng Web Speech API (`speechSynthesis`), có kiểm tra trình duyệt hỗ trợ.
- Tôn trọng `prefers-reduced-motion`; responsive cho điện thoại.
- Link sâu vào chương bằng `#id` (hash).
- **Nút “← 🏠 Trang chủ”** cố định góc dưới trái ở mọi khoá, link về `index.html` (đường dẫn tương đối). Nằm trong khối `<!-- HUB-BACK START -->…<!-- HUB-BACK END -->` trước `</body>`, kèm CSS chừa 84px cuối thanh bên (`#side`, `#toc`, `.app>aside`). Chèn/cập nhật bằng `python _src/finalize.py` (chạy lại an toàn). Trên điện thoại (≤640px) nút chỉ còn icon và tự ẩn khi cuộn xuống, hiện lại khi cuộn lên.
- **Khối do `finalize.py` chèn** (đừng sửa tay trong file HTML, sửa trong script): `<!-- PWA START… -->` trong `<head>` (manifest, icon, theme-color, đăng ký `sw.js` khi chạy http/https), `HUB-BACK` và `<!-- MOBILE-FIX START… -->` trước `</body>` (CSS chung: ô nhập 16px để iPhone không tự phóng to; CSS riêng từng trang trong `PER_PAGE`).

## Bảng khoá lưu trữ (localStorage) — trang tổng đọc các khoá này

| Khoá học | File | Key / prefix | "Hoàn thành" nghĩa là | Link chương |
|---|---|---|---|---|
| Gốc từ | `goc_tu.html` | `gocTu.v1` → `{quiz:{id:%}, known:{}, gameBest}` | quiz bài đạt ≥ 70% | `goc_tu.html#/m/<0-15>` |
| Ngữ pháp A–Z | `ngu_phap/…A-Z.html` | `npaz-done` → `{ch1:true…}`; `npaz-theme` | tick "Đã học" | `#ch1`…`#ch31` |
| Tiếng Nhật N5 | `japan/TiengNhat_N5.html` | prefix `jpN5:` → `jpN5:done`, `jpN5:quiz:<id>`, `jpN5:prefs`, `jpN5:theme`, `jpN5:particles` (bật/tắt tô màu trợ từ) | nút "Đánh dấu đã học xong" | `#tong-quan`, `#hiragana`… |
| Tâm lý học hành vi | `tam_ly_hoc/tam_ly_hoc_hanh_vi.html` | prefix `tlhh_` → `done`, `last`, `quiz2`, `srs`, `notes`, `dark` | đánh dấu hoàn thành bài | `#l1`…`#l23`, `#tongket` |
| Hiểu & dạy HS THCS | `tam_ly_hoc/hieu_va_day_hoc_sinh_thcs.html` | prefix `thcs_` (như trên) + `thcs_rel`, `thcs_careplan` | đánh dấu hoàn thành bài | `#l1`…`#l14`, `#tongket` |
| Sổ từ vựng | `tu_vung/so_tu_vung.html` | prefix `stv:` → `stv:srs` (thẻ SRS, khoá = từ viết thường: `{r,i,e,l,d}`), `stv:summary` (tóm tắt theo tháng cho trang tổng), `stv:newlog`, `stv:prefs`, `stv:quiz`, `stv:dark` | đã học hết từ của tháng (mỗi tháng = 1 “chương”) | `#/srs/month/<3-10>`, `#/day/<i>`, `#/w/<từ>` |
| Làm việc với Claude | `lam_viec_voi_claude/lam_viec_voi_claude.html` | prefix `lvc:` → `lvc:done` (`{l1:true…}`), `lvc:quiz` (điểm cao nhất %), `lvc:check` (checklist chốt phiên), `lvc:form` (công cụ bài 7), `lvc:last`, `lvc:dark` | nút “Đánh dấu đã học” | `#l1`…`#l8` |
| Prompt tạo slide | `prompt_slide/prompt_slide.html` | prefix `ps:` → `ps:quiz` (`{bài: % cao nhất}`), `ps:fix` (`{chỉ số: {s: % tìm lỗi, w: bản viết lại}}`), `ps:fav` (mẫu đã lưu), `ps:fillv` (giá trị điền chỗ trống), `ps:builder` (form bộ dựng), `ps:gtx` (ô chấm prompt), `ps:copies`, `ps:last`, `ps:dark` | quiz bài ≥ 70% | `#/l/<0-8>`, `#/lib[/giai-đoạn]`, `#/builder`, `#/fix/<0-7>`, `#/grade` |
| Prompt làm đề tài | `prompt_de_tai/prompt_de_tai.html` | prefix `pdt:` → `pdt:quiz` (`{bài: %}`), `pdt:road` (`{start:"YYYY-MM-DD", weeks, type:"nc"|"da", done:{r1..r22:true}}`), `pdt:fix`, `pdt:fav`, `pdt:fillv`, `pdt:builder`, `pdt:gtx`, `pdt:copies`, `pdt:last`, `pdt:dark` | quiz bài ≥ 70% | `#/l/<0-9>`, `#/road`, `#/lib[/giai-đoạn]`, `#/builder`, `#/fix/<0-7>`, `#/grade` |
| Học cùng AI | `hoc_cung_ai/hoc_cung_ai.html` | prefix `hca:` → `hca:quiz` (`{bài: %}`), `hca:log` (mảng `{id, d: số ngày, sub, m: phút, what, ai: [khoá LOGAI], qt, qc, open, closed?}`), `hca:logdraft`, `hca:dep` (mảng `{d, s: %, g: {nhóm: %}}`), `hca:depans`, `hca:rub`, `hca:feyn`, `hca:fix`, `hca:fav`, `hca:fillv`, `hca:builder`, `hca:gtx`, `hca:copies`, `hca:last`, `hca:dark` | quiz bài ≥ 70% | `#/l/<0-9>`, `#/log`, `#/check`, `#/lib[/kiểu]`, `#/builder`, `#/fix/<0-7>`, `#/grade` |
| AI cho giáo viên | `ai_giao_vien/ai_giao_vien.html` | prefix `agv:` → `agv:quiz` (`{bài: %}`), `agv:khbd` (form trợ lý KHBD), `agv:kchk` (checklist tự soát), `agv:mx` (ma trận: `{topics:[[tên, tiết]], types:[{k,n,u,pt,lv:[B,H,V]}], target, mon, lop, ky, time}`), `agv:case` (`{c1: {pick, ord, note}}`), `agv:fix`, `agv:fav`, `agv:fillv`, `agv:gtx`, `agv:copies`, `agv:last`, `agv:dark` | quiz bài ≥ 70% | `#/l/<0-9>`, `#/khbd`, `#/matrix`, `#/case[/<0-9>]`, `#/lib[/nhóm]`, `#/fix/<0-7>`, `#/grade` |
| Nói chuyện cuốn hút | `noi_chuyen/noi_chuyen.html` | prefix `ncc:` → `ncc:quiz` (`{bài: %}`), `ncc:room` (mảng lượt luyện `{d, cat, topic, secs, fill, rate}`, giữ 200 lượt cuối; **không lưu âm thanh**), `ncc:ch` (`{start: "YYYY-MM-DD", done: {ngày: dayNum}}`), `ncc:builder`, `ncc:bdraft`, `ncc:antext`, `ncc:adur`, `ncc:rates`, `ncc:last`, `ncc:dark` | quiz bài ≥ 70% | `#/l/<0-9>`, `#/room[/giai\|ke\|y\|giang\|ung]`, `#/analyze`, `#/builder`, `#/challenge` |
| Word form | `word_form/word_form.html` | prefix `wf:` → `wf:quiz` (`{bài: % cao nhất}`), `wf:prac` (`{r,t,ok:{chỉ số câu:1}}`), `wf:srs` (khoá = từ đầu cột danh từ của họ: `{r,i,e,d}`), `wf:newlog`, `wf:prefs`, `wf:game`, `wf:last`, `wf:dark` | quiz bài ≥ 70% | `#/l/<0-11>`, `#/practice[/bài]`, `#/families`, `#/f/<khoá>`, `#/srs`, `#/game` |
| MOS Word | `MOS/word/WORD/Hoc MOS Word/So tay MOS Word (ban web offline).html` | prefix `mosw:` → `mosw:skills` (mảng id kỹ năng), `mosw:tasks`, `mosw:best` (`{s,t}`), `mosw:pfilter` | tick “Đã nắm” mọi kỹ năng của chương | `#overview`, `#c1`…`#c6`, `#projects`, `#quiz`, `#tips` |
| MOS Excel | `MOS/excel/EXCEL/TuHoc_Excel/So_tay_MOS_Excel_2019.html` | prefix `mosx_` → `mosx_read` (`{"1.1":true}`), `mosx_done` (`{"P01T3":true}`), `mosx_best`, `mosx_mock`, `mosx_lesson`, `mosx_view`, `mosx_mode` | đọc hết bài của cấp | `#L1`…`#L6`, `#5.1` (bài), `#learn`/`#proj`/`#quiz`/`#mock` — hash do khối MOSX thêm |
| MOS PowerPoint | `MOS/powerpoint/POWERPOINT/Hoc MOS PowerPoint/So tay MOS PowerPoint.html` | prefix `mosppt-` → `mosppt-done` (`{"l:5.1":true,"t:3-2":true}`), `mosppt-quiz` (`{best}`), `mosppt-lang` | “Đã học” mọi bài của chương | `#home`, `#c0`…`#c5`, `#p1`…`#p3`, `#quiz` |
| Oxford 5000 Passages | `passage/oxford5000-passages/index.html` | prefix `ox5k_` → `ox5k_learned`, `ox5k_srs` (`{alias:{i,d,r,l}}`), `ox5k_cur` (chỉ số đoạn), `ox5k_rc_<n>` (`{ans,sub,best,open}`), `ox5k_bt_/dc_/ty_<n>`, `ox5k_tyhist`, `ox5k_revlog`, `ox5k_opts`, `ox5k_theme` | đã nộp bài đọc hiểu của đoạn (`rc_<n>.sub`) | `#p<1-114>`, `#w/<alias>`, `#review` — do khối OXX thêm |
| Trang tổng | `index.html` | prefix `hub:` → `hub:snap` (ảnh chụp số bài xong theo ngày), `hub:dark` | — | — |

**Không đổi tên các key này** — đổi là mất tiến độ của người dùng và trang tổng không đọc được nữa. Nếu buộc phải đổi cấu trúc, viết code migrate từ key cũ.

Trên web (GitHub Pages) mọi trang cùng origin nên dùng chung `localStorage` ở mọi trình duyệt; nhưng tiến độ ở bản `file://`, ở máy tính và ở điện thoại là **ba nơi riêng** → dùng nút Xuất/Nhập tiến độ trên trang tổng (file `.json` dạng `{app:"goc-tu-hoc",v:1,at,data:{key:chuỗi}}`, chỉ lấy key có prefix trong `PREFIXES`). Bản `file://`: Chrome/Edge dùng chung `localStorage` cho mọi file `file://`, nhờ vậy trang tổng đọc được tiến độ các khoá ở thư mục con. Firefox có thể không chia sẻ → khuyên người dùng dùng Chrome/Edge.

## Trang tổng `index.html`

- Danh sách chương của từng khoá được **nhúng sẵn** trong hằng `CH` (trích từ các file khoá học). Khi một khoá thêm/bớt/đổi tên chương → cập nhật `CH` tương ứng.
- Mảng `COURSES` mô tả từng khoá: `id, group, icon, c (màu), name, desc, file, list, href(id), unit, rule, read()`. `read()` trả về `{done, extra[], last?}`.
- **Thêm khoá mới**: (1) đặt khoá trong thư mục con riêng, (2) chọn prefix localStorage mới, (3) thêm danh sách chương vào `CH`, (4) thêm 1 object vào `COURSES`, (5) thêm prefix vào `PREFIXES` (Xuất/Nhập) trong `_src/hub/hub_shell.html`, (6) thêm đường dẫn vào `PAGES` trong `_src/finalize.py` (PWA + cache offline + nút Trang chủ), (7) cập nhật bảng ở trên.
- Trang tự render lại khi người dùng quay lại tab (`visibilitychange`) và khi có sự kiện `storage`.

## Ghi chú riêng từng khoá

- **goc_tu.html**: dữ liệu nằm trong script đầu tiên — `G` (glossary: token → [loại, nghĩa]; loại `p` tiền tố, `r` gốc, `s` hậu tố, `b` từ có sẵn, `x` chữ đệm) và `MODULES` (bài → items → `ex: [từ, "mảnh+mảnh", nghĩa, nghĩa đen?]`). Token có số cuối (`in2`, `man2`) để phân biệt nghĩa, khi hiển thị sẽ bỏ số; `x_e` hiển thị là "e". **Ràng buộc**: ghép các mảnh (đã bỏ số) phải đúng bằng từ, và mọi token phải có trong `G` — kiểm tra lại sau mỗi lần thêm từ. Quiz tự sinh câu hỏi + `challenge` (câu đoán nghĩa từ mới viết tay, `a` là chỉ số đáp án đúng trước khi trộn).
- **ngu_phap / japan**: có bản `.docx` song song. Nếu sửa nội dung HTML, hỏi người dùng có muốn cập nhật `.docx` không (animation/widget thì không cần đưa vào .docx).
- **Khối nâng cấp animation** (thêm 22/11/2026): nằm ở cuối file, ngay trước `</body>`, giữa 2 comment `<!-- NPX-ENHANCE START … -->` / `<!-- NPX-ENHANCE END -->` (Ngữ pháp) và `<!-- JPX-ENHANCE START … -->` / `<!-- JPX-ENHANCE END -->` (Tiếng Nhật). Khối này **không sửa HTML gốc**: nó tự chèn widget vào DOM lúc chạy, CSS/JS dùng prefix `npx-` / `jpx-`. Muốn sửa → thay nguyên khối (regex giữa 2 comment); muốn gỡ → xoá khối là về bản gốc. Bản gốc trước khi nâng cấp nằm trong `_backup/`.
  - Ngữ pháp (`npx`): hiện dần khi cuộn; công thức `.f-row` dạng chữ thuần được tách thành chip màu (S xanh dương · V cam · O/từ loại xanh lá); lỗi sai bị gạch rồi câu đúng hiện ra; 🔊 đọc câu ví dụ tiếng Anh; 4 widget chèn sau tiêu đề mục: `#ch10-s1` dòng thời gian 12 thì, `#ch13-s1` chủ động → bị động (FLIP animation), `#ch15-s1` so sánh câu điều kiện 0/1/2/3/hỗn hợp, `#ch17-s1` trực tiếp → gián tiếp. Dữ liệu widget là các mảng `TENSES`, `PASS`, `COND`, `REP` trong khối script.
  - Tiếng Nhật (`jpx`): hiện dần khi cuộn, ô kana nảy + gợn sóng khi bấm; tô màu trợ từ trong `.ex .jp`, `.gp .form`, `.reading li` (bảng `P` = trợ từ → vai trò; `EXC` = từ kết thúc giống trợ từ nhưng không phải; có công tắc trong thanh Tuỳ chọn và bảng chú giải đầu chương `#ngu-phap`); máy chia động từ chèn đầu chương `#chia-dong-tu`, đọc dữ liệu từ các block `conj` trong JSON `#data` (3 nhóm), dùng hàm `speak()` sẵn có của trang.
- **Sổ từ vựng** (`tu_vung/so_tu_vung.html`, thêm 22/11/2026): nguồn là thư mục `H:\My Drive\learn_english\pdf\Eng Th <tháng>\english_day_<ngày>-<tháng>.pdf` (194 file, tháng 3→10; `english_day_1 2-5.pdf` = ngày 1–2/5). Mỗi dòng PDF dạng `word,/IPA/ (loại từ) nghĩa`. Từ trùng được gộp thành 1 thẻ nhiều nghĩa (758 từ nhiều nghĩa). Dữ liệu JSON nằm trong `<script id="data">`: `days` [[tháng,ngày,ngày2]], `words` [[từ, [[loại, IPA, nghĩa, [chỉ số ngày]]], [[bài, mục] gốc từ], mảnh tách?]], `items` (gốc từ của khoá Gốc từ). SRS kiểu SM-2 rút gọn (Quên/Khó/Nhớ/Dễ), "đã thuộc" = khoảng ôn ≥ 21 ngày. Gắn gốc từ bằng bảng regex đã rà tay trong `_tools/roots.py` (có danh sách loại trừ như pigeon, present, airport…) — **khi thêm gốc mới phải rà lại kết quả, không gắn bừa**. Khi người dùng thêm PDF mới: chạy lại pipeline trong `_tools/README.md`; tiến độ SRS cũ được giữ vì khoá thẻ là chính từ đó.
- **Bài 12–15 của Gốc từ** (thêm 22/11/2026) được soạn từ các gốc xuất hiện nhiều trong Sổ từ vựng mà khoá chưa có: 12 sta/sist, ced/cess, grad/gress, mov/mot, cur/curs, fer, tend/tens, tain/ten · 13 quer/quest, lect/leg, cogn, sign, spir, memor, simil/simul, nat · 14 serv, plic/ply, press, plen/plet, solv/solu, volv, trib, clud/clus · 15 rect/reg, gen, val/vail, equ, jud/jur/jus, soci, polis/polit, astr/aster. Ví dụ là từ thông dụng chuẩn (không lấy từ sổ). Token `it2` = đuôi Latin (spirit, explicit, deposit, credit); `it` = “đi” (exit). Các gốc ít gặp hơn chưa đưa vào: medi, prim, vac, fin, tact, mut, pet, prehend, nom/nym. Sau khi dựng lại `goc_tu.html`/`so_tu_vung.html` phải chạy lại `_backup/add_hub_back.py` (đợi file ghi xong rồi mới chạy).
- **Liên kết Gốc từ ↔ Sổ từ vựng**: cuối khối data của `goc_tu.html` có hằng `NB` ("<bài>-<mục>" → danh sách từ trong sổ); mỗi thẻ gốc từ hiện dòng "📒 Trong sổ từ vựng của bạn". Sổ từ vựng link ngược về `../goc_tu.html#/m/<bài>/<mục>`. Nếu sửa `goc_tu.html` thì giữ nguyên `NB`.
- **Oxford 5000 Passages** (gộp 22/11/2026, trước là repo riêng `leduchuy20/passage_h`; `.git` cũ ở `_backup/passage_h.git`): dự án có pipeline riêng (`./build.sh` → `index.html`, xem CLAUDE.md trong thư mục). **Sau mỗi lần build Passage phải chạy `python _src/finalize.py`** để chèn lại khối OXX + PWA + nút Trang chủ. Khối **OXX** do `_src/xlink.py` tạo (finalize/build.py tự gọi): link sâu `#p<n>`, `#w/<alias>`, `#review` và dòng link trong popover từ: 🔤 Họ từ (Word form) · 🧬 Gốc từ (`goc_tu.html#/m/<bài>/<mục>`, lấy từ ví dụ của Gốc từ hoặc gốc gắn trong Sổ từ vựng) · 📒 Sổ từ vựng. `xlink.py` cũng ghi `_src/word_form/ox.json` (trang họ từ Word form hiện “📖 Gặp trong Oxford 5000”, link `#w/<alias>`) và `ch.json["ox"]` (114 đoạn cho trang tổng).
- **Trang tổng · “Hôm nay cần ôn”**: mảng `DUE` trong `hub_shell.html` (Sổ từ vựng `stv:srs`, Passage `ox5k_srs`, Word form `wf:srs`, Tâm lý `tlhh_srs`/`thcs_srs`) — đếm mục có `d <= dayNum()`. Khoá mới có SRS (lưu `d` = số ngày local) → thêm 1 dòng vào `DUE`.
- **🔒 Khoá MOS bằng mật khẩu** (22/11/2026, người dùng yêu cầu chỉ khoá MOS): `_src/lock_mos.py` mã hoá AES-256-GCM 3 sổ tay gốc → `khoa.html` cùng thư mục (giữ đúng đường dẫn tương đối). Khoá 2 lớp: khoá nội dung `_src/.mos_key` (chỉ trên máy, .gitignore, KHÔNG BAO GIỜ commit/hiển thị) + `_src/mos_lock.json` (khoá nội dung đã bọc bằng mật khẩu qua PBKDF2, commit được). **Sau mọi lần sửa sổ tay MOS phải chạy `python _src/lock_mos.py`** (không cần mật khẩu; máy ảo device_bash có sẵn `cryptography`). Đặt/đổi mật khẩu: người dùng tự chạy `python _src/lock_mos.py --password` — bước này chỉ dùng thư viện chuẩn (máy người dùng bị Kaspersky chặn `pip install`, lỗi CERTIFICATE_VERIFY_FAILED); Claude không hỏi, không lưu mật khẩu. Sau đó Claude chạy `python _src/lock_mos.py` trong device_bash (có `cryptography`) để tạo/cập nhật 3 `khoa.html`. Trang tổng link tới `khoa.html`; `finalize.py` có danh sách `PRIVATE` (bản gốc không cache offline, thay bằng khoa.html). Trình duyệt ghi nhớ khoá ở `mosk:dek` (không nằm trong Xuất tiến độ); bản giải mã có nút “🔒 Khoá” góc phải dưới để quên khoá. Repo GitHub: `leduchuy20/tu_hoc_h`.
- **MOS** (gộp 22/11/2026): 3 sổ tay có sẵn từ trước, viết tay (không có `_src`), trang tổng nhóm “Tin học văn phòng (MOS)”, danh sách chương/kỹ năng nhúng trong `ch.json` (`mw/mwS/mwT`, `mx/mxS/mxT`, `mp/mpS/mpT`). Khối **MOSX** (`_src/enhance/mos_enh.html`, nhận biết sổ tay qua `<title>`): (1) đường đi lệnh động — chuỗi nút lệnh `.ui` (Word) / `.cmd` (PPT) / `.path .crumb` (Excel) cách nhau bởi “›” sáng lần lượt khi cuộn tới hoặc bấm; (2) Excel: mô phỏng ở bài 5.1 (Fill Handle, $, F4), 5.4 (SUM/AVERAGE/COUNT…), 5.5 (IF/SUMIF/COUNTIF/AVERAGEIF), 5.6 (LEFT/RIGHT/MID…) + hỗ trợ link `#L1…`; (3) PowerPoint: xem trước Transition (bài 5.1), Animation 4 nhóm (5.2), Animation Pane/Start (5.3), tên hiệu ứng trong bảng thành nút ▶. Dùng MutationObserver vì 3 sổ tay vẽ nội dung bằng JS. File Word gốc thiếu `<!DOCTYPE>/<head>/<meta charset>/viewport` — đã bổ sung (bản gốc ở `_backup/truoc-mos/`). Nếu người dùng thay sổ tay bằng bản mới: chạy lại inject MOSX + finalize, kiểm tra `<head>`/`</body>` có đủ.
- **Word form** (`word_form/`, thêm 22/11/2026): 12 bài (0 tổng quan & quy trình 3 bước; 1–4 vị trí danh/tính/trạng/động từ; 5–7 hậu tố; 8 tiền tố phủ định; 9 -ed/-ing & người -er/-ee; 10 cặp dễ nhầm; 11 lỗi khi viết) + luyện điền có 2 mức gợi ý + tra cứu họ từ + SRS theo họ từ + game ghép hậu tố (câu đố sinh tự động từ họ từ). Dữ liệu: `families.txt` mỗi dòng `N|người|V|Adj|Adv|phủ định|nghĩa` (một từ chỉ thuộc MỘT họ); `items.js` `[bài, câu ___ (bài 11: [[từ sai]]), từ cho, đáp án a/b, loại từ, gợi ý, lựa chọn riêng?]`. Chấp nhận cả -ise/-ize khi gõ. `nb.json` = dạng từ ↔ từ trong Sổ từ vựng (tạo bằng `make_nb.py`, chạy lại khi sổ có từ mới), hiện 📒 và link `../tu_vung/so_tu_vung.html#/w/<từ>`; link sang Gốc từ bài 1, 5, 6. **Thêm câu/họ từ xong luôn chạy `check_data.js`.**
- **Làm việc với Claude** (`lam_viec_voi_claude/`, thêm 22/11/2026): khoá kỹ năng về CLAUDE.md, quản lý phiên, 3 câu prompt (khởi tạo / chốt phiên / phiên mới — khớp với skill `project-memory`). File tự chứa, sửa trực tiếp (không có `_src`). Mảng `LESSONS` trong script phải khớp `ch.lvc` trong `_src/hub/ch.json`. Nhóm "Kỹ năng" trên trang tổng.
- **Prompt tạo slide** (`prompt_slide/`, thêm 23/11/2026): cho Claude / ChatGPT / Gemini, 3 tình huống (báo cáo nhóm, giảng bài, trình bày ý tưởng). Quy trình 5 bước: dàn ý → nội dung → ra slide (A .pptx trực tiếp / B dàn ý .txt + Slides from Outline / C python-pptx / D bảng → template) → thiết kế → ghi chú & tập dượt. Widget trong bài: `anatomy`, `storyline`, `count`, `squeeze`, `route` (`WG` trong app.js); khung prompt viết `<div class="pr" data-p="…">` (không dùng dấu " thẳng bên trong). Hàm `suggestN()` dùng chung cho widget và bộ dựng. Máy chấm `grade()` chỉ dò từ khoá đã bỏ dấu (regex trong `GR`). Bài 5 liên kết sổ tay MOS PowerPoint `khoa.html#c2`. Danh sách bài phải khớp `ch.ps` trong `_src/hub/ch.json` (id "0"…"8").
- **Prompt làm đề tài** (`prompt_de_tai/`, thêm 23/11/2026): cùng khung code với khoá Prompt tạo slide (app.js tách riêng, prefix khác). 7 mảnh prompt đề tài: vai trò, mục tiêu, bối cảnh, nguồn lực, tài liệu, định dạng, tiêu chí (regex `GR`). Widget: `anatomy`, `funnel`, `feas`, `rq`, `matrix`, `cite`, `split`, `trap`. Lộ trình `ROAD`: mỗi giai đoạn có tỉ lệ thời gian `w` (tổng = 1), việc = `[id, chữ, chỉ số bài, id mẫu prompt]`; trang tổng đếm `/22` việc — thêm/bớt việc thì sửa cả số này trong `hub_shell.html`. Số liệu về trích dẫn bịa ở Bài 5 lấy từ Walters & Wilder (2023) và Zhao et al. (2026, arXiv:2605.07723); quy định arXiv ở Bài 10. Danh sách bài khớp `ch.pdt`.
- **Học cùng AI** (`hoc_cung_ai/`, thêm 23/11/2026): cùng khung code với hai khoá prompt (phần tiện ích, bài học + quiz, thư viện, sửa prompt chép từ `prompt_de_tai/app.js`; sửa lỗi chung thì sửa cả 3 khoá). Widget: `duo`, `curve` (đường cong quên, mô hình minh hoạ), `ladder`, `feynman` (dò 5 ý của overfitting bằng regex), `bloom`, `feedback`, `rubric` (rubric 4 tiêu chí × 1–4, tự sinh prompt chấm), `lean`. Máy chấm 7 mảnh cho prompt học tập + cảnh báo “làm hộ”. Kiểm tra lệ thuộc: `DEPQ` = `[nhóm, câu, đảo điểm]`, điểm cao = tự chủ; ghi rõ là bảng tự đánh giá, không phải thang đo chuẩn hoá. Số liệu Bài 1 từ Bastani và cộng sự (PNAS 2025); hiệu ứng kiểm tra từ Roediger & Karpicke (2006). Danh sách bài khớp `ch.hca`.
- **AI cho giáo viên** (`ai_giao_vien/`, thêm 23/11/2026): cùng khung code với các khoá prompt. Ví dụ Tin học THPT (Python) + tình huống THCS. Nội dung quy định đã kiểm tra (11/2026): khung KHBD Phụ lục IV CV 5512 (CV 2613: phụ lục để tham khảo); đề định kỳ CV 7991 (TN 7đ: nhiều lựa chọn 3 / Đúng–Sai 2 / trả lời ngắn 2, tự luận 3; tỉ lệ mức độ tham khảo 40-30-30); TT 22/2021 sửa bởi TT 89/2026 (hiệu lực 01/12/2026: học bạ số, lớp 9 & 12 đề chung của Sở); Luật BVDLCN 91/2025/QH15 (hiệu lực 01/01/2026); khung năng lực số giáo viên (4/2026); giáo dục AI đại trà từ 2026–2027; sổ tay AI của Cục Nhà giáo + RMIT (11/2026). Khi văn bản thay đổi, sửa Bài 1, 3, 5, 6, 10 và QUIZ tương ứng. Ma trận đề: `mxCompute()` chia từng câu/ý cho chủ đề đang thiếu điểm nhất so với tỉ lệ số tiết (dạng điểm lớn trước). Chủ đề mặc định A, B, F theo Chương trình Tin học GDPT 2018. Danh sách bài khớp `ch.agv`.
- **Nói chuyện cuốn hút** (`noi_chuyen/`, thêm 25/11/2026): phần tiện ích + bài học/quiz chép từ `hoc_cung_ai/app.js`; phần còn lại riêng. Widget: `tap` (gõ nhịp bằng WebAudio, bài hát dân gian/phổ biến), `order`/`prep` (xếp thứ tự, dữ liệu `ORDERS`), `analogy`, `story`, `stress` (nhấn chữ đổi nghĩa), `breathe` (thở hộp 4-4-4-4), `wait` (wait time ~3 giây), `openq`. Phòng luyện nói: `MediaRecorder` (bản ghi chỉ ở bộ nhớ trang, có nút tải) + `webkitSpeechRecognition` vi-VN (chỉ Chrome/Edge, cần mạng, tự bật lại khi `onend`). Máy phân tích `analyze()`: đếm theo tiếng (âm tiết); từ đệm mạnh luôn đếm, từ yếu (thì, là, mà…) chỉ khi lặp liền hoặc đứng đầu câu; câu dài > 30 tiếng. Nguồn: Newton (1990) gõ nhịp 3/120; Rowe (1974/1986) wait time; Huang và cộng sự (2017) câu hỏi tiếp nối; Brooks (2014) “nói mình hào hứng” + bản lặp lại 2025; thuyết 7-38-55 của Mehrabian bị hiểu sai (ghi rõ trong Bài 1). Danh sách bài khớp `ch.ncc`.
- **tam_ly_hoc**: có trang tổng riêng `tam_ly_hoc/index.html` (đọc `tlhh_`/`thcs_`, đồng bộ chế độ tối giữa 2 khoá). Giữ nguyên nó; trang tổng gốc chỉ liên kết tới.

## Triển khai GitHub Pages & PWA

- Repo công khai, người dùng tự push bằng GitHub Desktop từ thư mục `D:\experiences\goc_tu_hoc`; Pages: Settings → Pages → Deploy from a branch → `main` / `(root)`. Mã nguồn `_src/`, `tu_vung/_tools/`, CLAUDE.md cũng được đẩy lên (đã quyết định); `_backup/`, `*.docx`, `desktop.ini` bị `.gitignore` bỏ.
- GitHub Pages **phân biệt chữ hoa/thường** trong đường dẫn (Windows thì không) → giữ đúng tên file như `japan/TiengNhat_N5.html`; kiểm tra link trước khi push.
- `sw.js`: trang HTML lấy từ mạng trước (chờ ≤4 giây) rồi mới dùng bản lưu → push xong mở lại là thấy bản mới; mất mạng vẫn học được. `VERSION` = băm nội dung các trang nên mỗi lần `finalize.py` chạy sau khi sửa, app tự làm mới cache. Google Fonts được cache khi online lần đầu.
- Kiểm tra PWA phải chạy qua http (vd `python -m http.server` rồi mở `http://localhost:8000/`); mở bằng `file://` thì service worker không chạy (bình thường).

## Làm việc với thư mục này (dành cho Claude)

- Thư mục nằm trên ổ `D:` và được mount trong shell của máy (`device_bash`) tại `$HOME/mnt/goc_tu_hoc` → đọc, tìm, sửa file trực tiếp ở đó. Chỉ đưa file về sandbox (`device_stage_files` → sửa → `device_commit_files`) khi cần công cụ mà máy không có (ví dụ Playwright để chạy thử).
- Xoá file trong shell mặc định bị chặn; nếu thật sự cần xoá thì xin quyền, hoặc chuyển file vào `_to_delete/` để người dùng tự xoá.
- Các đường dẫn trong `index.html` đều là **đường dẫn tương đối** (`goc_tu.html`, `ngu_phap/…`), nên đổi tên/di chuyển cả thư mục gốc không làm hỏng link — chỉ cần giữ nguyên cấu trúc bên trong.
- File khoá học khá lớn (300–600 KB): sửa bằng script (Python/regex) trên bản đã stage, **không gõ lại toàn bộ file**.
- Trước khi giao: chạy thử bằng headless browser (Playwright), kiểm tra không có lỗi JS, link `#id` mở đúng chương, giao diện ổn trên màn hình hẹp (~390px).
- Nội dung học thuật (từ nguyên, ngữ pháp, tâm lý học) phải chính xác; khi không chắc thì kiểm tra lại trước khi đưa vào.
