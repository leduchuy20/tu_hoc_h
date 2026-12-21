# 💾 Tự sao lưu Góc tự học hằng ngày (GitHub Actions)

Gói miễn phí của Supabase **không tự sao lưu**. Repo này (để **RIÊNG TƯ**) chạy mỗi ngày lúc 3:17 sáng giờ Việt Nam, và bạn cũng bấm chạy tay được. Mỗi lần chạy làm 2 việc:

1. **File `.zip` giữ 30 ngày** (mục Artifacts của lần chạy): mỗi tài khoản một file `.json.gz` giống hệt file của nút “💾 Tải bản sao lưu toàn bộ”, có cả API key AI. Dùng để khôi phục nhanh.
2. **Lịch sử từng dòng giữ mãi** (thư mục `du_lieu/` của repo, từ 20/12/2026): mỗi từ / mỗi khoá tiến độ là một dòng chữ, mỗi ngày một commit. Git chỉ lưu những dòng thay đổi, nên giữ được bản của **mọi ngày** mà mỗi ngày chỉ tốn vài chục KB (thử với dữ liệu thật: 12 tuần ≈ 7 MB, so với 84 MB nếu giữ file zip). **Không có API key** trong phần này.

- Gồm: tiến độ mọi khoá, thẻ ôn, từ của tôi, phần AI, Từ liên quan, Anh – Anh, ảnh, hộp thư.
- Không gồm: bảng tài khoản (mật khẩu), lịch sử 30 ngày trên Supabase (`kv_history`, `docs_history`).
- **Kiểm tra dữ liệu** (từ 21/12/2026, `kiem_tra.sh` + `kiem_tra.sql`, CHỈ ĐỌC): sau khi sao lưu, đối chiếu dữ liệu trên Supabase:
  - ❌ lỗi (lần chạy đỏ + email): dòng dữ liệu Sổ hỏng (JSON), thẻ ôn sai luật (hạn ôn, khoảng ôn, độ dễ, số lần ôn), thẻ có bản cũ trong 30 ngày ôn NHIỀU lần hơn hiện tại (mất lượt ôn — thẻ đã “Bỏ qua” trong 🩺 Kiểm tra sổ thì thôi), thẻ có lịch sử mà dòng trên mây biến mất, khối kv `stv:srs` / `stv:mine` cũ quay lại;
  - ⚠️ cảnh báo (vàng, không đỏ): từ extension nằm trong hộp thư > 1 ngày, từ tự thêm tên trống / viết HOA toàn bộ, database > 400 MB;
  - ℹ️ thông tin: thẻ quá hạn > 30 ngày, ngày nhiều thẻ đến hạn nhất trong 7 ngày tới, dung lượng database.
  Kết quả nằm trong bảng tóm tắt của mỗi lần chạy (tab Actions → bấm lần chạy).
- Lần chạy nào lỗi (mất kết nối, số thẻ ôn tụt bất thường, dữ liệu có lỗi, repo bị chuyển sang công khai) thì GitHub gửi email báo.
- Repo **phải để riêng tư**: workflow tự kiểm tra và dừng nếu repo công khai.

## Thư mục `du_lieu/`

```
du_lieu/<email>/meta.json                 số mục mỗi nhóm
du_lieu/<email>/kv.jsonl                  tiến độ mọi khoá học — mỗi dòng {"k": tên khoá, "v": giá trị}
du_lieu/<email>/docs/stvs/a.jsonl         thẻ ôn các từ bắt đầu bằng “a” — mỗi dòng {"id": từ, "v": {d, e, i, l, n, r}}
du_lieu/<email>/docs/stvm|stvx|stve|stvr|stvi/…   từ tự thêm · phần AI · Anh – Anh · Từ liên quan · ảnh
du_lieu/<email>/inbox.jsonl               hộp thư extension
```

Thẻ ôn: `n` tổng số lần ôn · `r` số lần nhớ liên tiếp · `l` số lần quên · `i` khoảng ôn (ngày) · `e` độ dễ · `d` ngày đến hạn. Mục đã xoá: `{"id": …, "xoa": true}`.
Xem lịch sử một nhóm từ: mở file trên GitHub → **History**, bấm một commit để thấy đúng các dòng đã đổi hôm đó.

## Cài đặt lần đầu (khoảng 10 phút)

1. **Tạo repo riêng tư**: vào <https://github.com/new>, đặt tên ví dụ `tu_hoc_sao_luu`, chọn **Private**, bấm Create repository. Không dùng repo công khai `tu_hoc_h`.
2. **Đưa file vào repo** (làm ngay trên trang GitHub của repo):
   - **Add file → Upload files**: kéo vào 7 file `sao_luu.sh`, `xuat_dong.py`, `luu_dong.sh`, `dung_lai.py`, `khoi_phuc.sh`, `kiem_tra.sh`, `kiem_tra.sql` (lấy từ `D:\experiences\goc_tu_hoc\_src\supabase\sao_luu_github\`; kéo cả `README.md` này nếu muốn) → Commit changes.
   - **Add file → Create new file**: ô tên file gõ đúng `.github/workflows/sao-luu.yml` (gõ cả dấu `/`). Mở file `sao-luu.yml` ở thư mục trên máy bằng Notepad, chép toàn bộ, dán vào → Commit changes.
   - Làm tương tự cho `.github/workflows/khoi-phuc.yml` (nội dung = file `khoi-phuc.yml`).
3. **Lấy chuỗi kết nối database**: Supabase Dashboard → project Góc tự học → nút **Connect** ở trên cùng → **Session pooler** → chép chuỗi dạng
   `postgresql://postgres.lnpuoaaydygfwbzpbcne:[YOUR-PASSWORD]@aws-…pooler.supabase.com:5432/postgres`
   - Phải dùng **Session pooler**: GitHub Actions chỉ kết nối được IPv4, mà kết nối trực tiếp của gói Free chỉ có IPv6.
   - Thay `[YOUR-PASSWORD]` bằng **mật khẩu database**. Quên thì vào Project Settings → Database → **Reset database password**. Nên đặt mật khẩu chỉ gồm chữ và số (ký tự như `@ # / : ?` phải mã hoá kiểu URL, ví dụ `@` thành `%40`).
   - Mình (Claude) không cần và không nên thấy chuỗi này. Bạn tự dán ở bước 4.
4. **Dán vào GitHub Secrets**: repo → Settings → Secrets and variables → Actions → **New repository secret** · Name: `SUPABASE_DB_URL` · Secret: chuỗi ở bước 3 → Add secret.
5. **Chạy thử**: tab **Actions** → “Sao lưu Supabase hằng ngày” → **Run workflow** → đợi khoảng 1 phút để thấy dấu ✓ xanh. Trong lần chạy có bảng tóm tắt, mục **Artifacts** `sao-luu-<ngày>`, và trên trang repo xuất hiện thư mục `du_lieu/` cùng commit “Sao lưu <ngày>”.

## Thêm bước kiểm tra dữ liệu (21/12/2026, đã cài sao lưu hằng ngày từ trước)

1. **Add file → Upload files**: kéo vào 2 file `kiem_tra.sh`, `kiem_tra.sql` → Commit changes.
2. Mở `.github/workflows/sao-luu.yml` trong repo → bấm ✏️ (Edit) → xoá hết, dán nội dung file `sao-luu.yml` mới → Commit changes.
3. Chạy tay “Sao lưu Supabase hằng ngày” một lần → mở lần chạy, xem bảng “🩺 Kiểm tra dữ liệu” trong phần tóm tắt.

## Nâng cấp từ bản hằng tuần (đã cài từ trước)

1. **Add file → Upload files**: kéo vào 5 file `sao_luu.sh`, `xuat_dong.py`, `luu_dong.sh`, `dung_lai.py`, `khoi_phuc.sh` (file trùng tên sẽ được thay) → Commit changes.
2. Mở `.github/workflows/sao-luu.yml` trong repo → bấm ✏️ (Edit) → xoá hết, dán nội dung file `sao-luu.yml` mới → Commit changes.
3. **Add file → Create new file** `.github/workflows/khoi-phuc.yml` → dán nội dung file `khoi-phuc.yml` → Commit changes.
4. Chạy tay “Sao lưu Supabase hằng ngày” một lần như bước 5 ở trên. Secret `SUPABASE_DB_URL` giữ nguyên, không cần làm lại.

Các bản `.zip` 90 ngày cũ vẫn còn tới khi hết hạn; từ nay bản mới giữ 30 ngày.

## Khôi phục

**Nhanh (trong 30 ngày):** tab Actions → chọn lần chạy → tải artifact `sao-luu-<ngày>` (file `.zip`).

**Bất kỳ ngày nào (lịch sử từng dòng):** tab Actions → **Khôi phục theo ngày** → **Run workflow** → nhập ngày, ví dụ `2026-12-20` (để trống = bản mới nhất) → đợi xong → tải artifact `khoi-phuc-<ngày>`. File này **không có API key**: khôi phục xong vào ⚙️ Cài đặt AI của Sổ từ vựng dán lại key.

Sau đó: trang tổng Góc tự học → đăng nhập → thẻ ☁️ → **⬆ Khôi phục từ file** → chọn thẳng file `.zip` (không cần giải nén, trang tự lấy file của tài khoản đang đăng nhập).
Khôi phục chỉ **gộp thêm**, không xoá gì:
- Thẻ ôn: bản đã ôn **nhiều lần hơn** thắng (thẻ bạn ôn thêm sau lúc sao lưu không bị lùi lại); thẻ bị mất hoặc bị đánh dấu xoá được lấy lại.
- Từ tự thêm: bản sửa muộn hơn thắng; từ bị xoá được lấy lại.
- Phần AI, Anh – Anh, Từ liên quan, ảnh: mục bị mất được ghi lại, bản mới hơn đang có giữ nguyên, mục bạn đã xoá sau lúc sao lưu vẫn là đã xoá.

Muốn quay một khoá tiến độ về hôm trước thì dùng “🕘 Lịch sử tiến độ” trên trang tổng (30 ngày, có ↶ Hoàn tác), không cần file sao lưu.

## Ghi chú

- Đổi lịch chạy: sửa dòng `cron` trong `.github/workflows/sao-luu.yml`. Giờ trong đó là **giờ UTC** (giờ Việt Nam − 7).
- Đổi mật khẩu database thì cập nhật lại secret `SUPABASE_DB_URL`, nếu không lần chạy sau sẽ lỗi và GitHub gửi email.
- Chạy mỗi ngày cũng giữ cho Supabase không coi project là bỏ không (gói Free tạm dừng sau 7 ngày không hoạt động).
- Chạy thử trên máy: `SUPABASE_DB_URL="…" bash sao_luu.sh out && PUSH=0 bash luu_dong.sh out` (cần `psql`, `python3`, đứng trong một repo git).
- Mã nguồn gốc: `_src/supabase/sao_luu_github/` trong thư mục Góc tự học. Test: `_src/supabase/tests/t_backup_job.py`, `t_sao_luu_dong.py`, `t_restore_dong.py`, `t_kiem_tra.py`.
- Chạy thử kiểm tra trên máy: `SUPABASE_DB_URL="…" bash kiem_tra.sh` (chỉ cần `psql`).
