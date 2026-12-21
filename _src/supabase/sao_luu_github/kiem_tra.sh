#!/usr/bin/env bash
# Kiểm tra dữ liệu Góc tự học HẰNG NGÀY (21/12/2026) — chạy sau bước sao lưu trong workflow sao-luu.yml. CHỈ ĐỌC (không sửa gì trên Supabase).
# Có lỗi (mức “loi”: dòng hỏng, thẻ sai luật, thẻ giảm lượt ôn, thẻ mất dòng, khối kv cũ quay lại) → thoát 1 → lần chạy đỏ → GitHub gửi email.
# Cảnh báo (hộp thư kẹt > 1 ngày, từ tự thêm tên lạ, database > 400 MB) → dòng vàng, không đỏ. Kết quả ghi vào tóm tắt lần chạy (Summary).
#   SUPABASE_DB_URL="postgresql://…pooler.supabase.com:5432/postgres" bash kiem_tra.sh
set -euo pipefail
: "${SUPABASE_DB_URL:?Thiếu biến SUPABASE_DB_URL (chuỗi kết nối Session pooler)}"
export PGCONNECT_TIMEOUT=20
case "$SUPABASE_DB_URL" in *supabase.com*|*supabase.co*) export PGSSLMODE="${PGSSLMODE:-require}" ;; esac
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SUM="${GITHUB_STEP_SUMMARY:-/dev/null}"
D=$(TZ=Asia/Ho_Chi_Minh date +%F)
OUT=$(psql "$SUPABASE_DB_URL" -X -q -v ON_ERROR_STOP=1 -At -F $'\x1f' -f "$HERE/kiem_tra.sql")
loi=0; canh=0
{ echo "### 🩺 Kiểm tra dữ liệu — $D"; echo "| | Tài khoản | Mục | Số | Ví dụ |"; echo "|---|---|---|---|---|"; } >> "$SUM"
while IFS=$'\x1f' read -r email ma muc so vd mota; do
  [ -n "$email" ] || continue
  case "$muc" in
    loi)      loi=1;  ico="❌"; echo "::error::$email · $mota: $so${vd:+ ($vd)}" ;;
    canh_bao) canh=1; ico="⚠️"; echo "::warning::$email · $mota: $so${vd:+ ($vd)}" ;;
    *)        ico="ℹ️"; echo "• $email · $mota: $so${vd:+ · $vd}" ;;
  esac
  echo "| $ico | $email | $mota | $so | ${vd//|//} |" >> "$SUM"
done <<< "$OUT"
if [ "$loi" -eq 1 ]; then echo "❌ Có lỗi dữ liệu (xem các dòng ::error:: ở trên). Chưa sửa gì — mở 🩺 Kiểm tra sổ trên Sổ từ vựng hoặc nhờ Claude xem." >&2; exit 1; fi
[ "$canh" -eq 1 ] && echo "⚠️ Có cảnh báo (không phải lỗi)." || echo "✅ Dữ liệu ổn: không có lỗi, không có cảnh báo."
echo "✅ Không có lỗi dữ liệu." >> "$SUM"
