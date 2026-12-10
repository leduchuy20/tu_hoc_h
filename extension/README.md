# 📒 Góc tự học — Tra từ (extension Chrome / Edge)

Bôi đen một từ tiếng Anh trên bất kỳ trang web nào → bấm nút 📒 → xem nghĩa (đúng nghĩa trong câu đang đọc), phiên âm, ví dụ → **➕ Thêm vào sổ**.
Bôi đen cả câu / đoạn → bản dịch + các từ đáng học. Từ đã có trong Sổ từ vựng thì báo “Đang học / Đã thuộc” và có nút **🔁 Ôn từ này hôm nay**.

## Cài (một lần, khoảng 1 phút)
1. Mở `chrome://extensions` (Edge: `edge://extensions`).
2. Bật **Chế độ dành cho nhà phát triển** (Developer mode, góc trên bên phải).
3. Bấm **Tải tiện ích đã giải nén** (Load unpacked) → chọn thư mục `extension` này (`D:\experiences\goc_tu_hoc\extension`).
4. Bấm icon mảnh ghép trên thanh công cụ → ghim 📒 **Góc tự học — Tra từ**.
5. Bấm icon của extension (ô vuông tím có hình quyển sách — từ bản 1.5.0; bản cũ là 📒) → **đăng nhập** bằng email / mật khẩu ☁️ đã tạo ở trang tổng Góc tự học. Tài khoản lưu trên Supabase (từ bản 1.4.0, 10/12/2026, đã gỡ Firebase — bản cũ đang đăng nhập Firebase sẽ hiện lại ô đăng nhập); tài khoản có xác thực 2 bước thì hỏi thêm mã 6 số.
   Extension tự lấy API key DeepSeek / Gemini bạn đã lưu trong Sổ từ vựng (không phải dán lại).
   Tài khoản đã bật **🔐 xác thực 2 bước** (thẻ ☁️ trên trang tổng → Bảo mật tài khoản): sau mật khẩu, nhập mã 6 số đang hiện trong app xác thực (gõ đủ 6 số là tự xác nhận). Phiên đăng nhập được giữ, không phải nhập mã mỗi lần mở.

Sau khi sửa code trong thư mục này: vào `chrome://extensions` bấm ↻ (Tải lại) ở thẻ extension, rồi tải lại các trang đang mở.

## Dùng
- **Bôi đen** một từ → nút 📒 cạnh vùng chọn → bấm để tra. `Esc` hoặc bấm ra ngoài để đóng.
- **Chuột phải** vào chữ đã bôi đen → “📒 Tra … · Góc tự học”, hoặc phím **Alt + Shift + L** (đổi ở `chrome://extensions/shortcuts`).
- **Chữ trong khung nhúng (iframe)** — ví dụ bài Word of the Year trên dictionaryblog.cambridge.org nằm trọn trong iframe view.ceros.com: từ bản 1.1.0 extension chạy trong mọi khung, bôi đen là có nút 📒 như bình thường. Cập nhật xong nhớ ↻ Reload extension và tải lại trang.
- **Trang PDF / trang không chạy được extension**: chuột phải → Tra (mở cửa sổ nhỏ), hoặc bấm icon 📒 rồi gõ / dán từ.
- Cài đặt (trong popup): tắt nút 📒 khi bôi đen, bật “nhấp đúp là tra ngay”, địa chỉ Sổ từ vựng, API key nhập tay (khi không đăng nhập).

## Từ thêm vào sổ đi đâu?
Extension ghi vào “hộp thư đến” (bảng `inbox` trên Supabase). **Sổ từ vựng** (máy tính hay điện thoại, bản GitHub Pages hay file trên máy — miễn đã đăng nhập ☁️) nhận khi mở trang hoặc quay lại tab: từ mới vào 📚 Từ của tôi kèm câu gặp, đường dẫn trang nguồn và đủ phần AI như từ thêm tay; “Ôn hôm nay” đưa từ vào lượt ôn hôm nay. Nhận xong thì xoá khỏi hộp thư.
Chưa đăng nhập: nút Thêm mở trang ➕ Thêm từ của Sổ từ vựng với từ và câu gặp điền sẵn.

## Riêng tư
- Extension chỉ gửi chữ bạn bôi đen (và câu chứa nó) tới DeepSeek / Gemini khi bạn bấm tra; không đọc gì khác trên trang.
- Chrome cảnh báo “đọc và thay đổi dữ liệu trên mọi trang web” vì nút 📒 phải xuất hiện được trên mọi trang.
- Email, token đăng nhập và API key chỉ nằm trong bộ nhớ của extension trên máy này (`chrome.storage.local`).

## Mã nguồn
| File | Việc |
|---|---|
| `manifest.json` | khai báo (Manifest V3), quyền, phím tắt |
| `bg.js` + `lib.js` | service worker: đăng nhập Supabase (các hàm `sb*` cuối lib.js), lấy key AI + trạng thái sổ, gọi AI, ghi hộp thư |
| `content.js` | chạy trong trang: nút 📒, khung tra (shadow DOM), lấy câu chứa từ |
| `ui.js` + `ctl.js` | vẽ thẻ tra + xử lý nút (dùng chung cho trang và popup) |
| `popup.html` / `popup.js` | đăng nhập, ô tra, cài đặt; cũng là cửa sổ tra cho trang PDF |
| `gen.js`, `icons/` | **tạo tự động** bởi `python _src/build.py ext`: cấu hình Supabase, danh sách 5.516 từ trong sổ, câu lệnh AI chép từ `tu_vung/_tools/stv_add.js` |

Test: `python _src/tests/t_ext.py` (tra từ, khung tra, hàng chờ — Supabase cục bộ + DeepSeek giả) và `python _src/supabase/tests/t_ext_supa.py` (đăng nhập, 2 bước, hộp thư) — cần server tĩnh cổng 8765 ở thư mục cha của `goc_tu_hoc` và Supabase cục bộ (xem _src/supabase/README.md).
