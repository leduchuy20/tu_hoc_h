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
   - Khoá Agent & tự động hoá → `_src/agent_tu_dong/` (`lessons.js` 13 bài, `data.js` có `QUIZ`, `FTRIG`/`FSTEP`/`FPRESET` cho bộ thiết kế workflow, `SAFEQ`/`SAFEFIX` cho bảng kiểm an toàn; các tình huống mô phỏng `SIMS` nằm trong `app.js`), rồi `python _src/build.py agent_tu_dong`.
   - Khoá Train model → `_src/train_model/` (`lessons.js` 20 bài: id 0–15 là bài chính, id 16–19 là phần "Hiểu sâu bên trong"; `data.js` có `QUIZ`, `VPRE`/`VGPU` cho máy tính VRAM, `CHECK` checklist dự án; ca bệnh `DCASES`, mặt loss `SURF`, mẫu script `genImg/genTxt/genLlm` nằm trong `app.js`), rồi `python _src/build.py train_model`.
   - Khoá Machine Learning cơ bản → `_src/ml_co_ban/` (mỗi bài một file `lessons/NN.txt` 01–29, `code/` + `run_code.py`, `widgets.js`, `data.js`), rồi `python _src/build.py ml_co_ban`. **Định dạng bài / quiz / code đầy đủ: `CLAUDE.ghi-chu.md`, mục “Mã nguồn từng khoá — định dạng chi tiết”.**
   - Khoá Triển khai mô hình → `_src/trien_khai/` (mỗi bài một file `lessons/NN.txt` 01–12, `{{SRC:…}}` trích code thật của `app_ocr` — sửa app_ocr thì kiểm tra lại số dòng trích), rồi `python _src/build.py trien_khai`. **Định dạng đầy đủ: `CLAUDE.ghi-chu.md`, mục “Mã nguồn từng khoá — định dạng chi tiết”.**
   - Dự án App OCR của khoá Triển khai → `trien_khai/app_ocr/` (project Python thật, **sửa trực tiếp**): `ocr_service/` (config, preprocess, engine, metrics, monitor, api, static/index.html), `app.py`, `app_gradio.py`, `models/` (ocr_crnn.onnx fp32, ocr_crnn.int8.onnx, charset.txt, meta.json), `scripts/` (export_onnx, quantize, benchmark, skew_check, load_test, simulate_traffic, drift_report), `tests/` (12 test, `python -m pytest -q`), Dockerfile, render.yaml, MODEL_CARD.md. Đổi mô hình: chạy lại `scripts/export_onnx.py` từ checkpoint của `train_model/du_an_ocr` rồi đề vàng.
   - Khoá IoT từ số 0 → `_src/iot/`: cùng định dạng bài học với Triển khai (`lessons/01.txt`–`20.txt`, `proj:` / `nho:` / `q:`, `{{SRC:đường/dẫn[:a-b]}}` trích code thật của `iot/tram_moi_truong`, `{{OUT:tên}}` trích `_src/iot/out/tên.txt`). `data.js` có `PARTS`, `PROJ_STEPS` (12 bước), `CHECKLIST` (26 mục), `BOM` (linh kiện + giá tham khảo), `GLOSS` (50 thuật ngữ, trường thứ 3 là id bài). Widget trong `widgets.js`. **Sửa code dự án thì kiểm tra lại số dòng trích** (xem mục ghi chú IoT). Rồi `python _src/build.py iot` (tạo `iot/iot.html` và `iot/tram_moi_truong.zip`, bỏ `__pycache__`, `server/data/`, `*.db`, `.env`).
   - Dự án trạm môi trường → `iot/tram_moi_truong/` (**sửa trực tiếp**): `firmware/` (MicroPython: main, config, sensors, actuators, net, filters, ota, ssd1306 + `buoc/` script từng bài), `firmware_cpp/` (Arduino C++ đối chiếu), `wokwi/diagram.json`, `host/` (phần cứng giả: machine, network, dht, ntptime, world.py căn phòng mô phỏng; `cpython/umqtt/simple.py` = umqtt giả bằng paho; `chay_tren_may.py` chạy firmware bằng Python thường, ghi đè cấu hình bằng biến `TRAM_CFG_<TÊN>`), `server/` (app.py FastAPI + SSE, bridge.py MQTT, store.py SQLite, rules.py cảnh báo, static/index.html dashboard, sim_device.py), `tests/` (13 test, `python -m pytest -q`, cần `pip install pytest amqtt`).
   - Khoá Tập trung giữa tiếng ồn → `_src/tap_trung/`: `data.js` (`QUIZ` 24 bài × 4 câu, `SPEECH` câu cho giọng đọc cấp 7–8, `PASSAGES` 10 đoạn đọc hiểu tự viết × 3 câu, `LEVELS` 8 cấp = bảng trộn âm `{nguồn: 0–1}`, `SOUNDS`, `TESTS`, `PLAN` 28 ngày, `MYTHS`), `l1.js`–`l4.js` (`PARTS` + `LESSONS` 24 bài, widget `data-wg`), `app1.js` (tiện ích, trạng thái, bộ tạo âm Web Audio `SRC`), `app2.js` (khung, trang chủ, bài + quiz, widget), `app3.js` (Phòng luyện + 5 bài đo, Phiên tập trung, Lộ trình, Tiến độ, router), `style.css`. Rồi `python _src/build.py tap_trung`.
   - Ôn IC3 Level 2 → `_src/ic3/` (`data.js`: `TOPICS`, `QS` 304 câu chia 7 bộ TRAINING, câu trùng qua `mkDup`, `FIG`, `NOTES`), rồi `python _src/build.py ic3`. **Định dạng câu hỏi đầy đủ (giữ `id` cũ): `CLAUDE.ghi-chu.md`, mục “Mã nguồn từng khoá — định dạng chi tiết”.**
   - Từ điển thuật ngữ của khoá Train model → `_src/train_model/glossary/*.txt` (mỗi nhóm một file, cú pháp ghi ở đầu `_src/train_model/glossary.py`); `build.py train_model` kiểm tra id trùng, link `[[id]]`/`see:` tới thuật ngữ không tồn tại, trường thiếu, mẫu gắn link trùng giữa hai thuật ngữ — rồi nhúng thành hằng `GLC`, `GL`. Xem thống kê: `python _src/train_model/glossary.py`.
   - Dự án minh hoạ của khoá Train model → `train_model/du_an_cnn/` (project Python thật, **sửa trực tiếp**, không có bản trong `_src`): `src/cnnproj/`, `configs/`, `scripts/`, `tests/`. Notebook `notebooks/du_an_cnn.ipynb` được **sinh** từ `_src/train_model/make_notebook.py`, và `train_model/du_an_cnn.zip` được đóng gói lại mỗi lần `python _src/build.py train_model` (zip cố định thời gian nên không đổi nếu nội dung không đổi). Sửa code dự án xong: `cd train_model/du_an_cnn && pytest -q`.
   - Dự án OCR của khoá Train model → `train_model/du_an_ocr/` (project Python thật, **sửa trực tiếp**): `src/ocrproj/` (charset, corpus, fonts, render, data, model, metrics, engine, train, make_data, evaluate, predict), `configs/`, `scripts/` (get_fonts, sanity_check, summarize, compare_vietocr), `samples/web_lines/` (90 dòng chụp từ trình duyệt, có nhãn) + `samples/trang_mau.png`, `tests/`. Notebook sinh từ `_src/train_model/make_notebook_ocr.py`; `du_an_ocr.zip` đóng gói lại mỗi lần `build.py train_model` (bỏ data/, runs/, font .ttf). Sửa code xong: `cd train_model/du_an_ocr && python -m pytest -q`. Trang hướng dẫn `#/ocr` nằm trong `_src/train_model/app.js` (khối `/* dự án OCR */`: `OC_STEPS` 10 bước, mỗi bước có `cmd`, `why` (vì sao), `chk`, `links`, `wg` widget `OCW.nfc/ctc/cer`; `OC_REF` kết quả tham khảo).
   - Trang tổng → `_src/hub/hub_shell.html` (COURSES) + `_src/hub/ch.json` (danh sách chương), rồi `python _src/build.py hub`.
   - Animation Ngữ pháp / Tiếng Nhật → `_src/enhance/np_enh.html`, `jp_enh.html`, chèn lại bằng `_src/enhance/inject.py`.
   - Tương tác 3 sổ tay MOS → `_src/enhance/mos_enh.html` (khối MOSX), chèn: `python _src/enhance/inject.py <file> _src/enhance/mos_enh.html <file> MOSX` rồi `python _src/finalize.py`. Nội dung sổ tay thì sửa trực tiếp file HTML bằng script.
   - Sổ từ vựng → `tu_vung/_tools/stv_shell.html` (khung + CSS), `stv_app.js` (sổ, SRS, quiz, tra cứu), `stv_add.js` (Thêm từ, Từ của tôi, AI Gemini, ảnh), `stv_sync.js` (thẻ ôn / từ tự thêm mỗi từ một dòng), `stv_check.js` (🩺 Kiểm tra sổ); dữ liệu 5.516 từ ở `_src/tu_vung_data/stv_data.json`; rồi `python _src/build.py tu_vung` (nhúng thêm chỉ mục liên khoá `XI` từ `xlink.notebook_xi()`). Dựng lại dữ liệu từ PDF: script ở `tu_vung/_tools/` (README trong đó) → ghi đè `stv_data.json`. **Dữ liệu sổ** = `_src/tu_vung_data/stv_data_base.json` (sổ PDF) + `ejoy_works.csv` (từ eJOY) qua `python tu_vung/_tools/ejoy.py` → `stv_data.json`; dựng lại sổ PDF thì ghi vào `stv_data_base.json` rồi chạy lại ejoy.py; có file eJOY mới thì thay `ejoy_works.csv` rồi chạy lại.
   - 🗣️ Luyện nói (trong Sổ từ vựng) → `tu_vung/_tools/stv_noi_data.js` (nội dung: chủ đề, mẫu câu, tình huống, nhóm âm) + `stv_noi.js` (nhận giọng nói, chấm, 5 trang); câu nghe – nhại lấy tự động từ Oxford 5000 A1–A2 khi `python _src/build.py tu_vung` (sửa Oxford 5000 xong thì dựng lại cả tu_vung).
   - Extension Chrome “Góc tự học — Tra từ” → `extension/` (sửa trực tiếp `lib.js` nền, `content.js` trang, `ui.js` + `ctl.js` thẻ tra, `popup.*`; **không sửa `gen.js`**: sinh bởi `python _src/build.py ext` từ `stv_add.js` + `cloud_config.json` + `stv_data.json`). Sửa câu lệnh AI ở `stv_add.js` thì dựng lại `tu_vung` (đã kèm `ext`); người dùng bấm ↻ ở `chrome://extensions` để nạp bản mới. Xem `extension/README.md`.
   - Hai khoá tâm lý và nội dung gốc của Ngữ pháp/Tiếng Nhật không có mã nguồn riêng: sửa trực tiếp file HTML bằng script.
4. `python _src/build.py all` tự chạy `_src/finalize.py` (gắn khối PWA, nút Trang chủ, CSS điện thoại, **khối đồng bộ đám mây CLOUD** (từ `_src/cloud.js`) vào mọi trang + tạo lại `sw.js`). Sửa đồng bộ đám mây → sửa `_src/cloud.js` rồi `python _src/finalize.py`. Sửa tay một trang hoặc dựng lại Sổ từ vựng → chạy `python _src/finalize.py`. (`_backup/add_hub_back.py` cũ giờ chỉ gọi finalize.)
5. Trước khi sửa lớn: chép bản cũ vào `_backup/<tên-đợt>/`. Sau khi sửa: chạy thử bằng Playwright, kiểm tra cả màn hình hẹp và chế độ tối. Script test có sẵn ở `_src/tests/` (`t_tap_trung.py`, `t_hub_tap_trung.py`, `t_ic3.py`, `t_tu_vung_add.py` (giả lập mọi API ngoài), `t_cloud.py` (2 thiết bị, gộp, nhãn ☁️), `t_login.py` (hộp đăng nhập nổi), `t_ext.py`; test đăng nhập / 2 bước / link trong thư / extension Supabase ở `_src/supabase/tests/` (`t_supa.py`, `t_supa_sec.py`, `t_ext_supa.py`, `t_schema.py`); test có đồng bộ mây dùng Supabase giả `sbmock.py` + Postgres / PostgREST cục bộ (xem `_src/supabase/README.md`); cần server tĩnh cổng 8765 phục vụ thư mục cha của `goc_tu_hoc`).
6. Ổ D mount được trong `device_bash` (`$HOME/mnt/goc_tu_hoc`). Khi ghi file từ sandbox bằng `device_commit_files`, **đợi vài giây rồi kiểm tra kích thước file trên máy** trước khi chạy script khác lên file đó (đã từng bị ghi đè bằng bản cũ).

## Luật tra cứu (bắt buộc)

- Từ 20/12/2026 ghi chép chia 3 file: `CLAUDE.md` (file này — cốt lõi, tự nạp mỗi phiên), `CLAUDE.nhat-ky.md` (nhật ký chi tiết mọi đợt việc, mới nhất ở trên), `CLAUDE.ghi-chu.md` (ghi chú riêng từng khoá + lịch sử Firebase / chuyển sang Supabase). Bản gốc trước khi tách: `_backup/CLAUDE.truoc-tach-2012.md`.
- **Trước khi sửa một phần**: tìm tên hàm / tên khoá / tên file liên quan trong cả hai file phụ, ví dụ `grep -n "rowSync\|stv_sync" CLAUDE.nhat-ky.md CLAUDE.ghi-chu.md`. Chỉ khi tìm không thấy mới được nói “chưa có ghi chép”. Không đoán theo trí nhớ; không đọc hết file phụ, chỉ đọc mục tìm được.
- **Sau mỗi bước làm xong** (không đợi chốt phiên): thêm một mục ở ĐẦU `CLAUDE.nhat-ky.md` theo mẫu ghi trong file đó; khi bắt đầu / xong một việc nhiều bước thì cập nhật mục “Đang làm dở” bên dưới.
- **Chốt phiên**: thêm MỘT dòng vào “Nhật ký tóm tắt”, thêm quyết định / bẫy mới, viết lại “Đang làm dở” và “Việc tiếp theo”. Giữ file này dưới ~60 KB; chi tiết dài đưa sang file phụ.

## Đang làm dở

—

## Bảng chỉ đường

| Phần | Ghi chú kỹ thuật | Tìm trong nhật ký (từ khoá) |
|---|---|---|
| Sổ từ vựng (`tu_vung/`) | ghi-chu: “Sổ từ vựng”, “Sổ từ vựng · Thêm từ”; bản đồ mã nguồn ở mục “Bắt đầu phiên mới” | `stv_`, `#/`, Ôn tập, dàn đều (`spreadIv`, `fuzzRange`), Thêm từ, Nghĩa gợi ý, Mẹo nhớ, Word form, Từ liên quan, Anh – Anh, eJOY |
| 🩺 Kiểm tra sổ | — | `stv_check.js`, `#/kiemtra`, Kiểm tra sổ · đợt |
| 🩺 Kiểm tra dữ liệu hằng ngày (GitHub Actions) | `_src/supabase/sao_luu_github/README.md` | `kiem_tra.sql`, `kiem_tra.sh`, Kiểm tra dữ liệu |
| 🗣️ Luyện nói (trong Sổ) | — | `stv_noi`, Luyện nói |
| 📊 Thống kê / 🔥 Streak | mục “Bảng khoá lưu trữ” (`stv:log`) | `stv_stat.js`, Streak, Huy hiệu |
| Extension Chrome | `extension/README.md` | Extension 1., `lib.js`, `ui.js`, `ctl.js`, `gen.js` |
| ☁️ Đồng bộ mây (Supabase) | mục ☁️ bên dưới + `_src/supabase/README.md`; lịch sử: ghi-chu “🗄️ Chuyển sang Supabase”, “Lịch sử Firebase” | `cloud.js`, Giai đoạn, `stvs`, `stvm`, `docs_history`, Realtime, `pick`, `rowSync` |
| 💾 Sao lưu / khôi phục | `_src/supabase/sao_luu_github/` | Sao lưu, `sao_luu`, `khoi_phuc`, `restoreBackup` |
| Trang tổng (`index.html`) | mục “Trang tổng” bên dưới; ghi-chu: “Trang tổng · Hôm nay cần ôn” | `hub_shell`, Lộ trình hôm nay, `planAuto`, `DUE` |
| Gốc từ | ghi-chu: “goc_tu.html”, “Bài 12–15 của Gốc từ”, “Liên kết Gốc từ ↔ Sổ từ vựng” | Gốc từ, `NB` |
| Oxford 5000 Passages | ghi-chu: “Oxford 5000 Passages” | Oxford 5000, `xlink`, OXX |
| Ngữ pháp / Tiếng Nhật / animation | ghi-chu: “ngu_phap / japan”, “Khối nâng cấp animation” | `np_enh`, `jp_enh`, `inject.py` |
| MOS + 🔒 khoá mật khẩu | ghi-chu: “MOS”, “🔒 Khoá MOS bằng mật khẩu” | MOS, `lock_mos.py`, MOSX |
| Word form (khoá) | ghi-chu: “Word form” | `word_form`, `wf:` |
| Các khoá kỹ năng (Làm việc với Claude, Prompt tạo slide, Prompt làm đề tài, Học cùng AI, AI cho giáo viên, Nói chuyện, Agent) | ghi-chu: mục cùng tên | prefix `lvc:`, `ps:`, `pdt:`, `hca:`, `agv:`, `ncc:`, `atd:` |
| Train model + EuroSAT + OCR + từ điển thuật ngữ | ghi-chu: “Train model”, “Dự án EuroSAT”, “Dự án OCR”, “Từ điển thuật ngữ Train model” | `trm:`, `du_an_cnn`, `du_an_ocr`, glossary |
| Machine Learning cơ bản | ghi-chu: “Machine Learning cơ bản” + “Mã nguồn từng khoá — định dạng chi tiết” | `mlcb:`, `run_code.py` |
| Triển khai mô hình + App OCR | ghi-chu: “Triển khai mô hình” + “Mã nguồn từng khoá — định dạng chi tiết” | `tkm:`, `app_ocr` |
| IoT + trạm môi trường | ghi-chu: “IoT từ số 0” | `iot:`, `tram_moi_truong`, Wokwi |
| Tập trung giữa tiếng ồn | ghi-chu: “Tập trung giữa tiếng ồn” | `ttn:`, Phòng luyện |
| Ôn IC3 Level 2 | ghi-chu: “Ôn IC3 Level 2” + “Mã nguồn từng khoá — định dạng chi tiết” | `ic3:`, TRAINING |
| Tâm lý học | ghi-chu: “tam_ly_hoc” | `tlhh_`, `thcs_` |
| GitHub Pages & PWA | mục “Triển khai GitHub Pages & PWA” bên dưới | `sw.js`, `finalize.py`, `.gitignore` |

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
├── extension/                      ← Extension Chrome “Góc tự học — Tra từ” (tra / dịch / thêm từ vào Sổ từ vựng qua hộp thư Supabase; gen.js + icons/ do build.py ext tạo; README.md = cách cài)
├── tu_vung/
│   ├── so_tu_vung.html             ← Sổ từ vựng: 5.516 từ từ 194 file PDF + từ tự thêm (AI Gemini, ảnh) · SRS, quiz, tra cứu, nối Gốc từ — dựng bằng build.py tu_vung
│   └── _tools/                     ← stv_shell.html / stv_app.js / stv_add.js (mã nguồn trang) + script dựng lại dữ liệu từ PDF (README.md)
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
├── noi_chuyen/
│   └── noi_chuyen.html             ← Kỹ năng: Nói chuyện cuốn hút (10 bài + phòng luyện nói + phân tích + bộ dựng + thử thách 30 ngày) — dựng từ _src/noi_chuyen
├── agent_tu_dong/
│   └── agent_tu_dong.html          ← Kỹ năng: Agent & tự động hoá (13 bài + mô phỏng agent + thiết kế workflow + hoà vốn + kiểm tra an toàn) — dựng từ _src/agent_tu_dong
├── ml_co_ban/
│   └── ml_co_ban.html              ← Kỹ năng: Machine Learning cơ bản (29 bài đồng hành sách Vũ Hữu Tiệp + bảng công thức + về sách) — dựng từ _src/ml_co_ban
├── iot/
│   ├── iot.html                    ← Kỹ năng: IoT từ số 0 (20 bài + dự án 12 bước + checklist + linh kiện + thuật ngữ) — dựng từ _src/iot
├── tap_trung/
│   └── tap_trung.html              ← Kỹ năng: Tập trung giữa tiếng ồn (24 bài + Phòng luyện 8 cấp × 5 bài đo + Phiên tập trung + Lộ trình 4 tuần) — dựng từ _src/tap_trung
├── ic3_lv2/                      ← Tài liệu gốc IC3 (PDF + 27 ảnh chụp đề + video “IC3 LV2 TRAINING 3.mp4”, “IC3 LV2 TRAINING 4.mkv”, “IC3 LV2 TRAINING 5.mkv”, “IC3 LV2 TRAINING 6.mkv”, “IC3 LV2 TRAINING 1.mkv”, “IC3 LV2 TRAINING 2.mkv”) — CHỈ trên máy (.gitignore)
├── ic3/
│   └── ic3.html                    ← Tin học văn phòng: Ôn IC3 Level 2 (91 câu, luyện / thi thử / đáp án / lý thuyết) — dựng từ _src/ic3
│   ├── tram_moi_truong/            ← dự án: firmware MicroPython / C++, Wokwi, phần cứng giả, server + dashboard, test
│   └── tram_moi_truong.zip         ← bản đóng gói để tải (build.py tạo)
├── trien_khai/
│   ├── trien_khai.html             ← Kỹ năng: Triển khai mô hình (12 bài + dự án 10 bước + checklist) — dựng từ _src/trien_khai
│   ├── app_ocr/                    ← App OCR chạy được: FastAPI + Gradio + ONNX, test, Dockerfile, render.yaml (logs/*.jsonl bị .gitignore)
│   └── app_ocr.zip                 ← bản đóng gói để tải (build.py tạo)
└── train_model/
    ├── train_model.html            ← Kỹ năng: Train model (16 bài + 4 bài hiểu sâu + mô phỏng gradient + bác sĩ loss + máy tính VRAM + sinh script + trang dự án + từ điển 484 thuật ngữ + dự án OCR) — dựng từ _src/train_model
    ├── du_an_cnn/                  ← Dự án minh hoạ EuroSAT (project Python + notebook; runs/, data/, splits/ bị .gitignore)
    ├── du_an_cnn.zip               ← bản đóng gói để tải từ trang dự án (build.py tạo)
    ├── du_an_ocr/                  ← Dự án OCR tiếng Việt CRNN + CTC (data/, runs/, fonts/*.ttf bị .gitignore của chính thư mục)
    └── du_an_ocr.zip               ← bản đóng gói (build.py tạo)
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
| Sổ từ vựng | `tu_vung/so_tu_vung.html` | prefix `stv:` → `stv:srs` (thẻ SRS, khoá = từ viết thường: `{r,i,e,l,d,t?,h?,n?}`, `n` = tổng số lần đã chấm), `stv:fix` (nghĩa bạn sửa cho từ trong sổ), `stv:chk` (kết quả 🔎 soát nghĩa), `stv:log` (số liệu ôn theo ngày × máy, cho 📊 / 🔥), `stv:badge` (huy hiệu đã đạt), `stv:mine` (từ tự thêm / phần bổ sung, khoá = từ viết thường: `{w, at, up?, s:[[loại, IPA, nghĩa]] (rỗng nếu từ đã có trong sổ), ai, dict:{ipa,audio,means}, img:{src: commons\|openverse\|own, u, page, by, lic, idb}, emoji, ctx, ref, tags, ok, lemma, t}`), `stv:summary` (tóm tắt theo tháng cho trang tổng, thêm `mine`, `extra`), `stv:newlog`, `stv:prefs` (`perSes`, `first`, `dir` = kiểu thẻ…), `stv:quiz`, `stv:prac` (kết quả trang Luyện), `stv:write` (câu đã viết + kết quả AI chấm), `stv:xs` (nghĩa bổ sung gặp trên web, từ extension), định nghĩa Anh – Anh ở IndexedDB `stv-img` / store `en` (không phải localStorage; mây: `stve`), từ liên quan ở store `rel` (mây: `stvr`), `stv:noi` (🗣️ Luyện nói: tiến độ nghe – nhại, mẫu câu, điểm âm khó, các buổi trò chuyện AI, bài nói 1 phút), `stv:dark` | đã học hết từ của tháng (mỗi tháng = 1 “chương”) | `#/srs/month/<3-10>`, `#/day/<i>`, `#/w/<từ>` |
| Làm việc với Claude | `lam_viec_voi_claude/lam_viec_voi_claude.html` | prefix `lvc:` → `lvc:done` (`{l1:true…}`), `lvc:quiz` (điểm cao nhất %), `lvc:check` (checklist chốt phiên), `lvc:form` (công cụ bài 7), `lvc:last`, `lvc:dark` | nút “Đánh dấu đã học” | `#l1`…`#l8` |
| Prompt tạo slide | `prompt_slide/prompt_slide.html` | prefix `ps:` → `ps:quiz` (`{bài: % cao nhất}`), `ps:fix` (`{chỉ số: {s: % tìm lỗi, w: bản viết lại}}`), `ps:fav` (mẫu đã lưu), `ps:fillv` (giá trị điền chỗ trống), `ps:builder` (form bộ dựng), `ps:gtx` (ô chấm prompt), `ps:copies`, `ps:last`, `ps:dark` | quiz bài ≥ 70% | `#/l/<0-8>`, `#/lib[/giai-đoạn]`, `#/builder`, `#/fix/<0-7>`, `#/grade` |
| Prompt làm đề tài | `prompt_de_tai/prompt_de_tai.html` | prefix `pdt:` → `pdt:quiz` (`{bài: %}`), `pdt:road` (`{start:"YYYY-MM-DD", weeks, type:"nc"|"da", done:{r1..r22:true}}`), `pdt:fix`, `pdt:fav`, `pdt:fillv`, `pdt:builder`, `pdt:gtx`, `pdt:copies`, `pdt:last`, `pdt:dark` | quiz bài ≥ 70% | `#/l/<0-9>`, `#/road`, `#/lib[/giai-đoạn]`, `#/builder`, `#/fix/<0-7>`, `#/grade` |
| Học cùng AI | `hoc_cung_ai/hoc_cung_ai.html` | prefix `hca:` → `hca:quiz` (`{bài: %}`), `hca:log` (mảng `{id, d: số ngày, sub, m: phút, what, ai: [khoá LOGAI], qt, qc, open, closed?}`), `hca:logdraft`, `hca:dep` (mảng `{d, s: %, g: {nhóm: %}}`), `hca:depans`, `hca:rub`, `hca:feyn`, `hca:fix`, `hca:fav`, `hca:fillv`, `hca:builder`, `hca:gtx`, `hca:copies`, `hca:last`, `hca:dark` | quiz bài ≥ 70% | `#/l/<0-9>`, `#/log`, `#/check`, `#/lib[/kiểu]`, `#/builder`, `#/fix/<0-7>`, `#/grade` |
| AI cho giáo viên | `ai_giao_vien/ai_giao_vien.html` | prefix `agv:` → `agv:quiz` (`{bài: %}`), `agv:khbd` (form trợ lý KHBD), `agv:kchk` (checklist tự soát), `agv:mx` (ma trận: `{topics:[[tên, tiết]], types:[{k,n,u,pt,lv:[B,H,V]}], target, mon, lop, ky, time}`), `agv:case` (`{c1: {pick, ord, note}}`), `agv:fix`, `agv:fav`, `agv:fillv`, `agv:gtx`, `agv:copies`, `agv:last`, `agv:dark` | quiz bài ≥ 70% | `#/l/<0-9>`, `#/khbd`, `#/matrix`, `#/case[/<0-9>]`, `#/lib[/nhóm]`, `#/fix/<0-7>`, `#/grade` |
| Nói chuyện cuốn hút | `noi_chuyen/noi_chuyen.html` | prefix `ncc:` → `ncc:quiz` (`{bài: %}`), `ncc:room` (mảng lượt luyện `{d, cat, topic, secs, fill, rate}`, giữ 200 lượt cuối; **không lưu âm thanh**), `ncc:ch` (`{start: "YYYY-MM-DD", done: {ngày: dayNum}}`), `ncc:builder`, `ncc:bdraft`, `ncc:antext`, `ncc:adur`, `ncc:rates`, `ncc:last`, `ncc:dark` | quiz bài ≥ 70% | `#/l/<0-9>`, `#/room[/giai\|ke\|y\|giang\|ung]`, `#/analyze`, `#/builder`, `#/challenge` |
| Agent & tự động hoá | `agent_tu_dong/agent_tu_dong.html` | prefix `atd:` → `atd:quiz` (`{bài: %}`), `atd:simdone` (`{paper, dl, mail, price: 1}` tình huống mô phỏng đã chạy hết), `atd:flow` (workflow đang soạn `{name, goal, trig, freq, steps:[{k, n}]}`), `atd:flows` (tối đa 20 workflow đã lưu), `atd:worth`, `atd:worthq`, `atd:safe` (`{name, on:{a1…k9}}`), `atd:brief`, `atd:copies`, `atd:last`, `atd:dark` | quiz bài ≥ 70% | `#/l/<0-12>`, `#/sim[/paper\|dl\|mail\|price]`, `#/flow`, `#/worth`, `#/safe` |
| Train model | `train_model/train_model.html` | prefix `trm:` → `trm:quiz` (`{bài: %}`), `trm:doc` (`{id ca: true/false}` bác sĩ loss), `trm:doclog`, `trm:gd` (cấu hình mô phỏng), `trm:vram`, `trm:gen` (form bộ sinh script), `trm:gens` (số lần chép / tải script), `trm:check` (checklist Bài 16), `trm:proj` (`{steps: {0..7: bool}, res: {cấu hình: {seed: {val, test}}}}` trang dự án), `trm:ocr` (`{steps: {0..9: bool}, res: {cấu hình: {val, test, web}}}` trang dự án OCR, CER %), `trm:gl` (`{k: {id: 1} đánh dấu thuộc tay, s: {id: [hộp 0-5, ngày đến hạn]} flashcard, q: {best, n} quiz, kn, tot}` — "đã thuộc" = đánh dấu tay hoặc hộp ≥ 3), `trm:glf` (bộ lọc từ điển), `trm:fcdir`, `trm:copies`, `trm:last`, `trm:dark` | quiz bài ≥ 70% | `#/l/<0-19>`, `#/gd`, `#/doctor`, `#/vram`, `#/gen`, `#/project`, `#/ocr`, `#/glossary[/<id>]`, `#/flash[/<bộ>]`, `#/gquiz[/<bộ>]` |
| Machine Learning cơ bản | `ml_co_ban/ml_co_ban.html` | prefix `mlcb:` → `mlcb:quiz` (`{bài: %}`), `mlcb:read` (`{bài: 1}` đã đọc chương trong sách), `mlcb:last`, `mlcb:dark` | quiz bài ≥ 70% | `#/l/<0-28>`, `#/formulas`, `#/about` |
| Triển khai mô hình | `trien_khai/trien_khai.html` | prefix `tkm:` → `tkm:quiz` (`{bài: %}`), `tkm:proj` (`{bước: true}` 10 bước dự án), `tkm:check` (`{"nhóm.mục": true}` 18 mục checklist), `tkm:last`, `tkm:dark`, `tkm:copies` | quiz bài ≥ 70% | `#/l/<0-11>`, `#/project`, `#/checklist` |
| IoT từ số 0 | `iot/iot.html` | prefix `iot:` → `iot:quiz` (`{bài: %}`), `iot:proj` (`{bước: true}` 12 bước), `iot:check` (`{"nhóm.mục": true}` 26 mục), `iot:last`, `iot:dark`, `iot:copies` | quiz bài ≥ 70% | `#/l/<0-19>`, `#/project`, `#/checklist`, `#/linh-kien`, `#/thuat-ngu[/từ khoá]` |
| Tập trung giữa tiếng ồn | `tap_trung/tap_trung.html` | prefix `ttn:` → `ttn:quiz` (`{bài: %}`), `ttn:lab` (`{runs: [{t: sart\|flank\|sub7\|span\|read, l: cấp 1–8, s: điểm, rel: điểm / mức nền (null ở cấp 1), d: dayNum, ts, x}], free}`; mức nền = TB ≤ 3 lượt cấp 1 gần nhất), `ttn:lsel` (cấp đang chọn), `ttn:focus` (phiên tập trung `{d, min, p, task, n, r, note}`), `ttn:fs` (cài đặt phiên), `ttn:plan` (`{start, done: {ngày: dayNum}}`), `ttn:vol`, `ttn:ack`, `ttn:mw`, `ttn:span`, `ttn:audit`, `ttn:ii`, `ttn:me`, `ttn:wake`, `ttn:rdused`, `ttn:last`, `ttn:dark` | quiz bài đạt ≥ 70% | `#/l/<0-23>`, `#/lab`, `#/mix`, `#/plan`, `#/log` |
| Ôn IC3 Level 2 | `ic3/ic3.html` | prefix `ic3:` → `ic3:stat` (`{id câu: {n, ok, last 1/0, ts}}`), `ic3:sum` (`{bs: {ok, total}, t3: {…}, t4: {…}, t1…t6}`), `ic3:setdone` (`{bs, t1…t6: bool}`), `ic3:best:<bộ>`, `ic3:hist:<bộ>`, `ic3:flag`, `ic3:last`, `ic3:dark` (cũ, không dùng nữa: `ic3:topicdone`, `ic3:best`, `ic3:hist` — `best`/`hist` cũ được chép sang `:bs` một lần) | mọi câu của bộ đúng ở lần làm gần nhất | `#/<bs\|t1\|t2\|t3\|t4\|t5\|t6>`, `#/<bộ>/hoc/<all\|sai\|chua\|flag\|chủ đề>`, `#/<bộ>/thi`, `#/<bộ>/xem`, `#/ly-thuyet` (đường dẫn cũ `#/hoc/…` tự chuyển sang `#/bs/hoc/…`) |
| Word form | `word_form/word_form.html` | prefix `wf:` → `wf:quiz` (`{bài: % cao nhất}`), `wf:prac` (`{r,t,ok:{chỉ số câu:1}}`), `wf:srs` (khoá = từ đầu cột danh từ của họ: `{r,i,e,d}`), `wf:newlog`, `wf:prefs`, `wf:game`, `wf:last`, `wf:dark` | quiz bài ≥ 70% | `#/l/<0-11>`, `#/practice[/bài]`, `#/families`, `#/f/<khoá>`, `#/srs`, `#/game` |
| MOS Word | `MOS/word/WORD/Hoc MOS Word/So tay MOS Word (ban web offline).html` | prefix `mosw:` → `mosw:skills` (mảng id kỹ năng), `mosw:tasks`, `mosw:best` (`{s,t}`), `mosw:pfilter` | tick “Đã nắm” mọi kỹ năng của chương | `#overview`, `#c1`…`#c6`, `#projects`, `#quiz`, `#tips` |
| MOS Excel | `MOS/excel/EXCEL/TuHoc_Excel/So_tay_MOS_Excel_2019.html` | prefix `mosx_` → `mosx_read` (`{"1.1":true}`), `mosx_done` (`{"P01T3":true}`), `mosx_best`, `mosx_mock`, `mosx_lesson`, `mosx_view`, `mosx_mode` | đọc hết bài của cấp | `#L1`…`#L6`, `#5.1` (bài), `#learn`/`#proj`/`#quiz`/`#mock` — hash do khối MOSX thêm |
| MOS PowerPoint | `MOS/powerpoint/POWERPOINT/Hoc MOS PowerPoint/So tay MOS PowerPoint.html` | prefix `mosppt-` → `mosppt-done` (`{"l:5.1":true,"t:3-2":true}`), `mosppt-quiz` (`{best}`), `mosppt-lang` | “Đã học” mọi bài của chương | `#home`, `#c0`…`#c5`, `#p1`…`#p3`, `#quiz` |
| Oxford 5000 Passages | `passage/oxford5000-passages/index.html` | prefix `ox5k_` → `ox5k_learned`, `ox5k_srs` (`{alias:{i,d,r,l}}`), `ox5k_cur` (chỉ số đoạn), `ox5k_rc_<n>` (`{ans,sub,best,open}`), `ox5k_bt_/dc_/ty_<n>`, `ox5k_tyhist`, `ox5k_revlog`, `ox5k_opts`, `ox5k_theme` | đã nộp bài đọc hiểu của đoạn (`rc_<n>.sub`) | `#p<1-114>`, `#w/<alias>`, `#review` — do khối OXX thêm |
| Trang tổng | `index.html` | prefix `hub:` → `hub:snap` (ảnh chụp số bài xong theo ngày), `hub:dark`; đọc `stv:log` cho thẻ 🔥 streak, `hub:plan` (lộ trình hôm nay: `{min, rcLast, days}`) | — | — |
| ☁️ Đồng bộ (mọi trang) | `_src/cloud.js` | prefix `cloud:` (**không** đồng bộ, không xuất): `cloud:sbcfg` (cấu hình Supabase ghi tay, thường không có — dùng cấu hình nhúng sẵn), `cloud:auth` {uid, email, tok, ref, exp, p: "supabase"}, `cloud:meta` {khoá: {h băm, u = rev trên mây, n}}, `cloud:last`, `cloud:err`, `cloud:sec` (trạng thái xác minh email / xác thực 2 bước), `cloud:pull2:<coll>` (mốc đã kéo của bảng docs: {t, id, r = giờ máy chủ lúc kéo}), `cloud:bk` (lần sao lưu toàn bộ gần nhất trên máy này), `cloud:undo` ({k, v, t}: giá trị trước lần 🕘 khôi phục gần nhất, để hoàn tác trong 24 giờ), `cloud:xdirty` / `idirty` / `edirty` / `rdirty` (Sổ từ vựng: mục chờ đẩy); khoá cũ thời Firebase (`cloud:cfg`, `provider`, `dev`, `seen:*`, `@*`, `migrated`) bị `dropFirebase()` xoá lúc mở trang | — | — |

**Không đổi tên các key này** — đổi là mất tiến độ của người dùng và trang tổng không đọc được nữa. Nếu buộc phải đổi cấu trúc, viết code migrate từ key cũ.

Trên web (GitHub Pages) mọi trang cùng origin nên dùng chung `localStorage` ở mọi trình duyệt; nhưng tiến độ ở bản `file://`, ở máy tính và ở điện thoại là **ba nơi riêng** → dùng nút Xuất/Nhập tiến độ trên trang tổng (file `.json` dạng `{app:"goc-tu-hoc",v:1,at,data:{key:chuỗi}}`, chỉ lấy key có prefix trong `PREFIXES`). Bản `file://`: Chrome/Edge dùng chung `localStorage` cho mọi file `file://`, nhờ vậy trang tổng đọc được tiến độ các khoá ở thư mục con. Firefox có thể không chia sẻ → khuyên người dùng dùng Chrome/Edge.

## Trang tổng `index.html`

- Danh sách chương của từng khoá được **nhúng sẵn** trong hằng `CH` (trích từ các file khoá học). Khi một khoá thêm/bớt/đổi tên chương → cập nhật `CH` tương ứng.
- Mảng `COURSES` mô tả từng khoá: `id, group, icon, c (màu), name, desc, file, list, href(id), unit, rule, read()`. `read()` trả về `{done, extra[], last?}`.
- **Thêm khoá mới**: (1) đặt khoá trong thư mục con riêng, (2) chọn prefix localStorage mới, (3) thêm danh sách chương vào `CH`, (4) thêm 1 object vào `COURSES`, (5) thêm prefix vào `PREFIXES` (Xuất/Nhập) trong `_src/hub/hub_shell.html`, (6) thêm đường dẫn vào `PAGES` trong `_src/finalize.py` (PWA + cache offline + nút Trang chủ), (7) cập nhật bảng ở trên.
- Bố cục (04/12/2026): 2 thẻ trọng tâm (Sổ từ vựng, Oxford 5000 — `FOC = ["stv", "ox"]` trong `render()`), các khoá khác thu gọn trong “📚 Các khoá khác”. Thêm khoá mới vẫn chỉ cần thêm vào `COURSES` (tự vào danh sách thu gọn).
- Trang tự render lại khi người dùng quay lại tab (`visibilitychange`) và khi có sự kiện `storage`.

## ☁️ Đồng bộ đám mây (Supabase — từ 10/12/2026 chỉ còn Supabase, đã gỡ Firebase)

- **Kiến trúc**: trang vẫn đọc / ghi `localStorage` và IndexedDB như cũ (học offline được); `_src/cloud.js` (chèn vào mọi trang trong `PAGES`, sau script của trang) đồng bộ lên project Supabase `lnpuoaaydygfwbzpbcne` (cấu hình `_src/supabase_config.json`, nhúng sẵn — máy mới chỉ cần đăng nhập). Không dùng SDK: GoTrue REST (`/auth/v1/…`) + PostgREST (`/rest/v1/…`). Mọi lệnh gọi mạng nằm trong object `SUPABASE` sau lớp `STORE` (để sau này thêm Cloudflare D1). Chi tiết schema, REST, test: `_src/supabase/README.md`.
- **Dữ liệu trên mây** (`_src/supabase/schema.sql`, RLS: chỉ chủ tài khoản; đã bật 2 bước thì phiên phải aal2): bảng `kv` = một khoá `localStorage` có prefix trong `PREFIXES` của `hub_shell.html` (thêm khoá học mới chỉ cần thêm prefix ở đó) + `aikey:*` (API key AI, `EXTRA`; không có trong Xuất tiến độ), trừ `aikey:usage` (`NOSYNC`), `cloud:*`, `ses:*` và — từ Giai đoạn 3 (17/12/2026) — `stv:srs` / `stv:mine` (`ROWK`: chỉ đồng bộ từng dòng `docs` coll `stvs` / `stvm`, xem nhật ký 17/12); ghi có điều kiện theo `rev` qua RPC `kv_put`. Bảng `docs` (`coll` = `stvx` phần AI / `stvi` ảnh của mình / `stvr` Từ liên quan / `stve` Anh – Anh; kéo theo con trỏ `(updated_at, id)`, trang 1.000 mục (ảnh 100); lần sau quét lại từ min(mục mới nhất, giờ máy chủ lúc kéo trước − 60 giây) để không sót ghi đang chạy dở). Bảng `inbox` = từ extension gửi vào Sổ.
- **Khi nào đồng bộ**: mở trang (sau 0,6 s), quay lại tab sau ≥ 2 phút, bấm “Đồng bộ ngay” → **đồng bộ đủ** (liệt kê kv = 1 request; so băm máy này / mây / lần trước: chỉ một bên đổi thì lấy bên đó, cả hai đổi thì **gộp**); mỗi 30 giây khi đang mở + khi rời tab → **chỉ đẩy** khoá đã đổi (xung đột rev → chỉ đọc lại khoá đó + gộp). Kéo được dữ liệu mới khi trang đang mở → **tải lại trang** (tối đa 2 lần / phiên tab) — **trừ Sổ từ vựng** (12/12/2026): Sổ khai báo `window.GTH_CLOUD_LIVE`, cloud.js `isLive(k)` coi các khoá đó là “im lặng” → không tải lại, gọi `window.GTH_CLOUD_PULLED(keys)` để `stv_sync.js` đọc lại bộ nhớ (SRS / MINE gộp `extMerge`; FIX, XS, CHK, PREF, LOG, dark) rồi vẽ lại tại chỗ, chờ khi đang ôn / gõ / mở khung xem nhanh. Hook trang (`window.GTH_CLOUD_HOOKS`, `(API, "full"|"quick")`): dữ liệu IndexedDB của Sổ chỉ Sổ gửi / kéo (trang tổng chỉ đếm hàng chờ và báo “mở Sổ để gửi”). Lỗi → nhãn đỏ, thử lại giãn dần 30 giây → 10 phút (429: 30 phút).
- **Gộp** (`merge` / `pick` trong cloud.js; từ 12/12/2026 gộp SÂU từng khoá con — `stv:log` ngày × máy không còn mất số của máy kia; mảng số cùng độ dài như `q` → max từng phần tử): JSON object → hợp các khoá; trùng khoá: thẻ SRS (`r`, `d`) lấy thẻ ôn nhiều hơn, mục có `up`/`at`/`ts` lấy bản mới hơn, số lấy lớn hơn (điểm cao nhất), `true` thắng (đã học); mảng → hợp bỏ trùng; còn lại: lần đầu trên máy này ưu tiên mây, sau đó ưu tiên máy này. Không bao giờ xoá dữ liệu trên máy vì mây thiếu (mây thiếu → đẩy lên).
- **Phục hồi tài khoản Supabase** (chủ project): mất app + khoá thiết lập → Dashboard → SQL Editor: `delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'EMAIL');`; quên mật khẩu mà không nhận được thư → Dashboard → Authentication → Users → chọn người dùng → gửi thư đặt lại (hoặc xoá 2 bước bằng lệnh trên rồi dùng “Quên mật khẩu?”).
- **Quyết định đã chốt (12–13/12/2026)**: (1) trong đợt chạy thử Giai đoạn 2 vẫn gửi cả khối `stv:srs` / `stv:mine` mỗi lần lưu (~97 KB) — **đã bỏ ở Giai đoạn 3 (17/12/2026)**, giờ mỗi lượt chấm chỉ gửi vài dòng; (2) 📚 Nghĩa gợi ý **gộp** với nghĩa AI cũ (`sugMerge`), không bao giờ thay hẳn `ai.senses`; (3) Mẹo nhớ / Nghĩa gợi ý / Từ liên quan chưa tự viết lại khi người dùng sửa nghĩa (chỉ Anh – Anh tự viết lại theo `enSig`) — đã đề xuất, người dùng chưa yêu cầu.
- **Quyết định đã chốt (17–20/12/2026)**: (1) thẻ ôn / từ tự thêm CHỈ đồng bộ từng dòng (`docs` `stvs` / `stvm`); khối kv cũ đã bỏ khỏi `kv` (bản chép `sao_luu.kv_stv_cu_20261220` đã xoá cùng schema `sao_luu` tối 20/12) — KHÔNG đổi tên kiểu `stv:srs.old` (prefix `stv:` → mọi máy sẽ kéo về như khoá mới); (2) nút ⬆ Khôi phục với thẻ ôn: bản ôn NHIỀU LẦN hơn (`n`) thắng, không so `r` (Quên làm `r` về 0); thẻ / từ bị xoá được lấy lại; (3) sao lưu GitHub HẰNG NGÀY: zip 30 ngày (có API key) + lịch sử từng dòng giữ mãi trong `du_lieu/` (không có API key, một commit / ngày, workflow dừng nếu repo công khai); (4) 🩺 Kiểm tra sổ chỉ đọc, sửa chỉ khi bấm, không bao giờ xoá dữ liệu trên máy; (5) thao tác xoá trên Supabase thật luôn: đối chiếu → thử trong sandbox → chép sao lưu + so md5 → xoá có điều kiện md5 → kiểm tra lại.
- **Chi tiết** (nhãn trạng thái lưu `#cloudBadge`, hàng chờ extension, ⚡ Realtime, 💾 Sao lưu toàn bộ / Khôi phục, gói Free, lỗi mạng 13/12) → `CLAUDE.ghi-chu.md`, mục “☁️ Đồng bộ đám mây — chi tiết”.
- **Lịch sử Firebase (02–10/12/2026)** → đã chuyển sang `CLAUDE.ghi-chu.md` (mục “Lịch sử Firebase”).

## 🗄️ Chuyển sang Supabase (09–10/12/2026, đã xong)

→ Nội dung đầy đủ (bảng giai đoạn, kế hoạch đã làm) đã chuyển sang `CLAUDE.ghi-chu.md`, mục cùng tên. Mục này giữ lại tiêu đề vì `_src/cloud.js` và `_src/supabase/README.md` trỏ tới.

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


## Bẫy đã gặp

(Trích từ nhật ký; chi tiết theo ngày trong `CLAUDE.nhat-ky.md`.)
- `device_commit_files` từng ghi đè file trên máy bằng bản cũ → đợi vài giây, kiểm tra kích thước / md5 trước khi chạy script khác lên file đó.
- Sửa thẳng file HTML đã dựng thì lần `build.py` / `finalize.py` sau sẽ ghi đè mất → sửa ở `_src/` (trừ phần ghi rõ “sửa trực tiếp”).
- Đặt tên khoá mới mang prefix đồng bộ (vd `stv:srs.old`) là nó bị đồng bộ như khoá tiến độ: `own()` chỉ bỏ qua đúng `stv:srs` / `stv:mine` (20/12).
- Gửi `null` lên `docs` = XOÁ trên mây; muốn bỏ qua thì `undefined` (`pushDirty`, 17/12 C7).
- Khoá mỗi máy tự tính (`stv:summary`) mà đồng bộ → hai máy ghi qua lại, vòng lặp tải lại trang (12/12) → khoá QUIET, `afterPull` không mở lại trang.
- Băm JSON phụ thuộc thứ tự khoá → cùng dữ liệu mà băm khác, gửi lại vô cớ, kéo theo tín hiệu Realtime (12/12).
- Gộp nông (`pick`) lấy nguyên object một bên → mất số của máy kia; phải gộp sâu từng khoá con và đọc lại localStorage trước khi ghi (12/12 khuya).
- Phân trang bằng `thời gian > mốc` khi nhiều bản ghi cùng giờ → mất bản ghi; dùng con trỏ (thời gian, id) (03/12).
- Hàng chờ gửi theo gói mà chỉ dọn khi xong hết → một gói lỗi là gửi lại từ đầu (09/12).
- Tab làm bằng `<label for>` + radio ẩn → trình duyệt focus radio và cuộn khung cha (cả trang web khi ở extension) → chặn click, tự đặt `checked` (10/12, 15/12).
- Chrome *scroll anchoring* bám thanh dính `#rates` → trang tự cuộn khi lật thẻ (11/12).
- Không lồng `<a>` trong `<a>`: trình duyệt tách thành nhiều khối (10/12).
- Thanh cuộn dọc làm khung tra của extension hẹp lại (07/12).
- DeepSeek không có JSON schema → luôn kèm mẫu JSON trong prompt và kiểm tra có nghĩa rồi mới lưu cache (14/12); model `deepseek-chat` / `deepseek-reasoner` đã ngừng từ 24/07/2026 (08/12).
- Mở thẳng một route lúc tải trang: `route()` chạy trước `stv_sync.js` / `cloud.js` → đợi `load`, khai báo `var` tránh TDZ (17/12).
- Câu quiz của ml_co_ban / trien_khai / iot đi qua `esc()` → không dùng thẻ HTML, dùng Unicode.
- Sửa code `app_ocr` / `tram_moi_truong` → kiểm tra lại số dòng trích `{{SRC:…:a-b}}`.
- GitHub Pages phân biệt hoa / thường trong đường dẫn; PWA (service worker) không chạy qua `file://`.
- Máy người dùng: Kaspersky chặn `pip install` (CERTIFICATE_VERIFY_FAILED) → việc cần thư viện ngoài (Playwright, pytest…) chạy trong sandbox.
- Test chập chờn khi chạy dồn (`t_rel`, `t_login`, `t_en`, toast của `t_stat`); `t_hub` có câu phụ thuộc thứ trong tuần → chạy lại riêng trước khi kết luận lỗi.
- Sổ PDF có sẵn 11 thẻ lỗi tách PDF → 🩺 Kiểm tra sổ (mục F) luôn báo ⚠️; test nào kiểm “Sổ khớp với mây” phải Bỏ qua sẵn các mục này (xem `t_check.py`) (21/12).
- `next(s, q)` (không khoá thẻ) phải giữ KHÔNG ngẫu nhiên: nhãn nút chấm và nhiều test dựa vào nó; dàn đều ngày đến hạn chỉ chạy khi `rate()` truyền khoá (`next(s, q, k)`) (21/12).
- Xoá dữ liệu trên Supabase: sao lưu + đối chiếu trước; Supabase hỏi xác nhận và có thể hết giờ (20/12).

## Nhật ký tóm tắt

(Mỗi ngày một dòng · chi tiết: `CLAUDE.nhat-ky.md`.)
- 22/11/2026 · tạo Gốc từ, trang tổng, animation Ngữ pháp / Tiếng Nhật, Sổ từ vựng; khoá Làm việc với Claude; GitHub Pages + PWA; Word form; gộp MOS + khoá mật khẩu; gộp Oxford 5000 Passages
- 23/11/2026 · khoá Prompt tạo slide, Prompt làm đề tài, Học cùng AI, AI cho giáo viên
- 25/11/2026 · khoá Nói chuyện cuốn hút
- 26/11/2026 · khoá Agent & tự động hoá, Train model, dự án EuroSAT, từ điển 478 thuật ngữ
- 27/11/2026 · Train model thêm 4 bài “Hiểu sâu”, khoá Machine Learning cơ bản, dự án OCR tiếng Việt
- 28/11/2026 · khoá Triển khai mô hình, Ôn IC3 Level 2, IoT từ số 0
- 30/11/2026 · khoá Tập trung giữa tiếng ồn
- 02/12/2026 · lưu test Playwright, Bổ sung AI cho 5.516 từ, đồng bộ mây Firebase, nhãn trạng thái lưu, gộp từ sổ + từ tự thêm
- 03/12/2026 · sửa kéo phần AI thiếu (phân trang con trỏ), số thẻ mỗi lượt, chu kỳ ôn, ngày ôn từ 4 giờ, Sổ đợt 2 (luyện), extension Chrome
- 04/12/2026 · trang tổng gọn lại, Luyện nói A1→A2, Lộ trình hôm nay, đếm số lần ôn, nhập eJOY, Sửa / Soát nghĩa AI, Thống kê + Streak + Huy hiệu
- 05/12/2026 · bảo mật tài khoản, hộp đăng nhập nổi, sửa phiên hết hạn, định nghĩa Anh – Anh
- 06/12/2026 · extension tra trong iframe, giao diện ôn tập mới, trang Tổng quan mới
- 07/12/2026 · thanh điều hướng Sổ, Từ liên quan (+ tab Thành ngữ), sửa khung tra extension
- 08/12/2026 · Word form ở trang từ + extension, hàng chờ extension, bỏ model DeepSeek đã ngừng
- 09/12/2026 · sửa đồng bộ Từ liên quan / ảnh, giảm lượt đọc Firestore, quyết định + các giai đoạn 1–6a chuyển sang Supabase
- 10/12/2026 · gỡ hẳn Firebase, sao lưu / khôi phục, GĐ A lịch sử, GĐ B sao lưu GitHub Actions, GĐ D Realtime, giao diện “lexi” (Sổ + extension 1.5.x), màn hình chuẩn bị lượt ôn, Dịch đoạn
- 11/12/2026 · ôn tập: nhãn AI + nút Chi tiết từ, sửa cuộn khi lật thẻ, bỏ Cài đặt ôn tập ở Tổng quan
- 12/12/2026 · sửa khung xem nhanh, Mẹo nhớ chi tiết, Nghĩa gợi ý 4 nghĩa, sao lưu + tách `stv:srs` GĐ 1–2, sửa vòng lặp tải lại / gộp sâu / số thẻ tụt, cập nhật tại chỗ
- 13/12/2026 · mạng chập chờn không báo Offline, extension 1.5.4 nút Cambridge, chốt phiên
- 14/12/2026 · extension 1.5.5–1.5.8 (tra theo dạng gốc, từ có đuôi riêng, phần đầy đủ trống, nút ➕ chờ đủ)
- 15/12/2026 · sửa tab trong khung xem nhanh bị cuộn lệch
- 17/12/2026 · tách `stv:srs` GĐ 3 (chỉ đồng bộ từng dòng), 🩺 Kiểm tra sổ đợt 1–3
- 20/12/2026 · bỏ khối kv cũ, sao lưu hằng ngày GitHub, GĐ 4 xoá schema `sao_luu`, kiểm thử toàn bộ Sổ + sửa 4 bug, tách CLAUDE.md thành 3 file
- 21/12/2026 · Sổ: dàn đều ngày đến hạn (fuzz + load balancer như Anki); kiểm tra dữ liệu thật; sửa từ IN HOA (bug 6); kiểm tra dữ liệu hằng ngày trong GitHub Actions; 🩺 Kiểm tra sổ đợt 4

## Việc tiếp theo
- **Đề xuất cho phiên sau (người dùng chưa chọn)**: sửa bug 4 = 11 mục F của 🩺 Kiểm tra sổ (nghĩa dính phiên âm / chữ thừa → sửa trong `_src/tu_vung_data/stv_data_base.json` rồi chạy lại `ejoy.py`; 3 tên thẻ lạ đổi khoá thì CHUYỂN tiến độ `stvs` sang khoá mới — `get by` có tiến độ) · dàn lại các ngày đang đông (cách 3) · cảnh báo chấm quá nhanh. CLAUDE.md đang ~61 KB: nếu thêm nhiều nữa thì chuyển bớt mục “Cấu trúc” chi tiết sang `CLAUDE.ghi-chu.md`.
- ~~Tách CLAUDE.md thành 3 file~~ **XONG 20/12 (khuya)** (xem nhật ký). Còn: người dùng hỏi thử vài chi tiết cũ để kiểm tra; hụt thì gộp lại từ `_backup/CLAUDE.truoc-tach-2012.md`.
- **Bug từ đợt kiểm thử 20/12** — ĐÃ SỬA (tối 20/12): 1, 2, 3, 5. CÒN: 4, 7 (bug 6 xong 21/12: `wCase` / `mineCaseFix`; bug 4 = 11 mục hiện ở 🩺 Kiểm tra sổ mục F). Danh sách gốc: (1) trang tổng · Lộ trình hôm nay: việc tự nhận ra (`planAuto`) không được lưu vào `hub:plan` → dải T2–CN luôn trống; (2) việc Từ vựng chỉ tự tick khi 0 thẻ đến hạn (thẻ bậc 6 / 12 tiếng làm gần như không bao giờ đạt) → nên dùng luật chuỗi ngày (`cl` hoặc ≥ 20 thẻ trong `stv:log`); (3) điện thoại: biểu đồ “Đã ôn 14 ngày qua” ở Tổng quan tràn khung (ô con của `.pcharts` cần `min-width:0`); (4) dữ liệu tách PDF lỗi 11 mục: key `(constant)+Companion`, `deflate/ˌdiːˈfleɪt/`, `get by (+on/in/with sth)` (có tiến độ); IPA lọt vào nghĩa: term, process, tile, bit, burn the midnight oil (“khyua”); từ khác dính vào nghĩa: spread (+circular), clutter (+geothermal); admission “N(n)” — sửa trong `stv_data_base.json`, đổi key thì chuyển tiến độ; (5) trang từ chưa có phần AI hiện một khung trắng rỗng (`.card.wcard.wx` chỉ chứa `#sugsec` rỗng); (6) `stvm` “verse” có `w` = “VERSE” (bôi đen chữ in hoa trên web) → nên đưa về chữ thường khi nhận hộp thư; (7) điện thoại chưa đăng nhập: nhãn ☁️ dài che nút Bắt đầu ôn ở `#/batdau`.
- **Đề xuất từ đợt kiểm thử 20/12**: ~~dàn đều ngày đến hạn~~ xong 21/12 (fuzz + load balancer khi chấm; CHƯA dàn lại các thẻ đang dồn sẵn — “cách 3”, chờ người dùng quyết: sửa ngày hẹn hàng loạt trên mây, cần sao lưu + xem trước); xem lại thói quen chấm (7 ngày qua thẻ cũ gần như 100 % bấm Dễ, 0 lần Quên → “đã thuộc” có thể cao hơn thực tế); `stv:chk` 110 KB đồng bộ cả khối mỗi lần soát nghĩa (tách từng dòng nếu dùng nhiều); thêm kiểm tra “nghĩa có phiên âm / từ khác dính vào” vào Kiểm tra sổ đợt 4; sửa test `t_hub` theo thứ trong tuần.
- **Người dùng**: (đã xong 20/12: push repo; sao lưu hằng ngày chạy xanh) — còn: **chép `kiem_tra.sh`, `kiem_tra.sql` + thay `sao-luu.yml` trong repo sao lưu riêng tư rồi chạy tay một lần (21/12)**; xoá `_backup/_tam_kiem_thu/gth.tgz` (~90 MB, file tạm); thử workflow “Khôi phục theo ngày” nếu chưa thử; (3) cất file zip sao lưu 20/12 lên Drive (có API key — giữ kín); (4) mở 🩺 Kiểm tra sổ trên các máy, báo nếu có mục lạ.
- ~~Giai đoạn 4~~ xong 20/12/2026 (tối): đã xoá schema `sao_luu`.
- **Giai đoạn 5**: số thẻ đến hạn trên icon extension (badge) + nhắc ôn hằng ngày.
- ~~🩺 Kiểm tra sổ đợt 4~~ xong 21/12 (F, C4, E, B3, C6, C8, D2, D3; KHÔNG làm C5 IPA dạng chia). Kiểm tra tự động hằng ngày bằng SQL: xong 21/12 trong workflow sao lưu GitHub (`kiem_tra.sh`) — **người dùng cần chép `kiem_tra.sh`, `kiem_tra.sql` + `sao-luu.yml` mới vào repo sao lưu riêng tư**.
- **Khi người dùng nói “kiểm tra”**: SQL trên Supabase (tài khoản huyhuyleduc@gmail.com): số dòng `stvs` / `stvm` chưa xoá, khối kv `stv:srs` / `stv:mine` KHÔNG được quay lại, `docs_history` không thẻ nào có bản cũ `n` lớn hơn hiện tại. Lần gần nhất 21/12 (13:30): 2.656 thẻ, 14 từ, 0 thẻ giảm lượt, 0 thẻ sai luật (B2 bằng SQL), khối cũ không quay lại; `stv:log` hôm nay r = 896 = số dòng `stvs` đổi hôm nay; dàn đều chạy đúng trên dữ liệu thật (xem nhật ký 21/12 chiều).
- **Đề xuất chờ người dùng quyết**: thêm từ bằng nút Chia sẻ trên Android (share target PWA); Mẹo nhớ / Nghĩa gợi ý / Từ liên quan tự viết lại khi sửa nghĩa (chữ ký nghĩa như `enSig`); làm mờ ô “Mục tiêu trong ngày” khi đang kéo dữ liệu lúc mở trang. Để sau / không cần: ảnh sang Supabase Storage (database 72 MB / 500 MB), Cloudflare D1.
- Ý tưởng người dùng **chưa** muốn làm: tự chuyển sang Gemini khi DeepSeek lỗi; nhắc sao lưu định kỳ trên trang tổng.
- Test hay chập chờn: `t_rel.py` (tạo tài khoản, ~1/5 lần), `t_login.py` (~1/3 lần), `t_en.py` khi chạy dồn nhiều bộ; `t_hub.py` lỗi sẵn mục “việc gắn với dữ liệu thật” (phụ thuộc ngày). Chạy lại riêng thì đạt.
- Khoá khác: **Sổ từ vựng** — dùng thử DeepSeek thật cho chấm câu viết, Bổ sung AI (xem token thật / từ ở `#/enrich`); **Tập trung giữa tiếng ồn** — chờ phản hồi Phòng luyện; **Ôn IC3** — thêm câu khi có ảnh / video mới (giữ `id` cũ); **Gốc từ** — Bài 16 (medi, prim, vac, fin, tact, mut, pet, prehend, nom/nym), cập nhật Sổ khi có PDF mới.
