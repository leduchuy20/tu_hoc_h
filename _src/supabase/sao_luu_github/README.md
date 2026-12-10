# 💾 Tự sao lưu Góc tự học hằng tuần (GitHub Actions)

Gói miễn phí của Supabase **không tự sao lưu**. Repo này (để **RIÊNG TƯ**) chạy mỗi Chủ nhật lúc 3:17 sáng giờ Việt Nam, và bạn cũng bấm chạy tay được.
Mỗi lần chạy, nó xuất dữ liệu của mỗi tài khoản thành một file `.json.gz` **giống hệt** file của nút “💾 Tải bản sao lưu toàn bộ” trên trang tổng, rồi giữ file đó trên GitHub **90 ngày**.

- File gồm: tiến độ mọi khoá, từ của tôi, phần AI, Từ liên quan, Anh – Anh, ảnh, hộp thư, **API key AI**. Repo phải để riêng tư và không chia sẻ.
- File không gồm: bảng tài khoản (mật khẩu), lịch sử tiến độ 30 ngày (đã nằm sẵn trên Supabase).
- Lần chạy nào lỗi thì GitHub gửi email báo cho bạn.

## Cài đặt (làm một lần, khoảng 10 phút)

1. **Tạo repo riêng tư**: vào <https://github.com/new>, đặt tên ví dụ `tu_hoc_sao_luu`, chọn **Private**, bấm Create repository.
   Không dùng repo công khai `tu_hoc_h`.
2. **Đưa 2 file vào repo** (làm ngay trên trang GitHub của repo vừa tạo):
   - **Add file → Upload files**: kéo file `sao_luu.sh` vào (lấy từ `D:\experiences\goc_tu_hoc\_src\supabase\sao_luu_github\`; kéo cả `README.md` này nếu muốn) → Commit changes.
   - **Add file → Create new file**: ô tên file gõ đúng `.github/workflows/sao-luu.yml` (gõ cả dấu `/`, GitHub tự tạo thư mục).
     Mở file `sao-luu.yml` ở thư mục trên máy bằng Notepad, chép toàn bộ, dán vào → Commit changes.
3. **Lấy chuỗi kết nối database**: vào Supabase Dashboard, mở project Góc tự học, bấm nút **Connect** ở trên cùng, chọn **Session pooler**, rồi chép chuỗi dạng
   `postgresql://postgres.lnpuoaaydygfwbzpbcne:[YOUR-PASSWORD]@aws-…pooler.supabase.com:5432/postgres`
   - Phải dùng **Session pooler**: GitHub Actions chỉ kết nối được IPv4, mà kết nối trực tiếp (`db.<mã>.supabase.co`) của gói Free chỉ có IPv6.
   - Thay `[YOUR-PASSWORD]` bằng **mật khẩu database** (đặt lúc tạo project). Quên thì vào Project Settings → Database → **Reset database password**.
     Nên đặt mật khẩu chỉ gồm chữ và số. Mật khẩu có ký tự như `@ # / : ?` thì phải mã hoá kiểu URL, ví dụ `@` thành `%40`.
   - Mình (Claude) không cần và không nên thấy chuỗi này. Bạn tự dán ở bước 4.
4. **Dán vào GitHub Secrets**: trong repo riêng tư, vào Settings → Secrets and variables → Actions → **New repository secret**.
   Name: `SUPABASE_DB_URL` · Secret: chuỗi ở bước 3 (đã thay mật khẩu) → Add secret.
5. **Chạy thử**: vào tab **Actions**, chọn “Sao lưu Supabase hằng tuần”, bấm **Run workflow**, rồi đợi khoảng 1 phút để thấy dấu ✓ xanh.
   Bấm vào lần chạy sẽ thấy bảng tóm tắt (số khoá tiến độ / mục Sổ / từ hộp thư) và mục **Artifacts** `sao-luu-<ngày>`.

## Khôi phục

1. Vào tab Actions, chọn một lần chạy, rồi tải artifact `sao-luu-<ngày>` (một file `.zip`).
2. Vào trang tổng Góc tự học, đăng nhập, mở thẻ ☁️ → **⬆ Khôi phục từ file** → chọn thẳng file `.zip`.
   Không cần giải nén: trang tự lấy file của tài khoản đang đăng nhập.
3. Khôi phục chỉ **gộp thêm**, không xoá gì:
   - Mục bị mất được ghi lại.
   - Bản mới hơn đang có được giữ nguyên.
   - Mục bạn đã xoá sau lúc sao lưu vẫn là đã xoá.

Muốn quay một khoá tiến độ về đúng ngày hôm trước thì dùng “🕘 Lịch sử tiến độ” trên trang tổng (30 ngày, có ↶ Hoàn tác). Mục đó không cần đến file sao lưu.

## Ghi chú

- Đổi lịch chạy: sửa dòng `cron` trong `.github/workflows/sao-luu.yml` của repo riêng tư. Giờ ghi trong đó là **giờ UTC**, tức giờ Việt Nam − 7.
- Đổi mật khẩu database thì nhớ cập nhật lại secret `SUPABASE_DB_URL`. Nếu không, lần chạy sau sẽ lỗi và GitHub gửi email báo.
- Mỗi tuần có một lần kết nối database, thường đủ để Supabase không coi project là bỏ không (gói Free tạm dừng project sau 7 ngày không hoạt động). Nếu vẫn bị tạm dừng, vào Dashboard bấm Restore là xong, dữ liệu không mất.
- Chạy thử trên máy: `SUPABASE_DB_URL="…" bash sao_luu.sh out` (cần `psql`).
- Mã nguồn gốc: `_src/supabase/sao_luu_github/` trong thư mục Góc tự học (`sao_luu.sh`, `sao-luu.yml` = nội dung file workflow). Test: `_src/supabase/tests/t_backup_job.py`.
