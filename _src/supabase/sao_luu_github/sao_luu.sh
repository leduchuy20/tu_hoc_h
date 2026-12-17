#!/usr/bin/env bash
# Sao lưu Góc tự học từ Supabase — mỗi tài khoản một file .json.gz, ĐÚNG định dạng của nút “💾 Tải bản sao lưu toàn bộ”
# trên trang tổng → khôi phục bằng “⬆ Khôi phục từ file” (chỉ gộp, không xoá gì). Chỉ dùng psql (không cần pg_dump cùng phiên bản máy chủ).
# Gồm: tiến độ mọi khoá (bảng kv, kể cả API key AI), dữ liệu Sổ từ vựng (bảng docs: phần AI, ảnh, Từ liên quan, Anh – Anh), hộp thư.
# KHÔNG gồm bảng tài khoản (mật khẩu đã băm) và lịch sử tiến độ (kv_history, docs_history).
#   SUPABASE_DB_URL="postgresql://postgres.<mã project>:<mật khẩu>@<vùng>.pooler.supabase.com:5432/postgres" bash sao_luu.sh out
set -euo pipefail
: "${SUPABASE_DB_URL:?Thiếu biến SUPABASE_DB_URL (chuỗi kết nối Session pooler)}"
OUT="${1:-out}"; mkdir -p "$OUT"
export PGCONNECT_TIMEOUT=20
case "$SUPABASE_DB_URL" in *supabase.com*|*supabase.co*) export PGSSLMODE="${PGSSLMODE:-require}" ;; esac
D=$(TZ=Asia/Ho_Chi_Minh date +%F)
Q() { psql "$SUPABASE_DB_URL" -X -q -v ON_ERROR_STOP=1 -At "$@"; }
SUM="${GITHUB_STEP_SUMMARY:-/dev/null}"
echo "### 💾 Sao lưu Góc tự học — $D" >> "$SUM"
echo "| Tài khoản | Tiến độ (kv) | Dữ liệu Sổ (docs) | Hộp thư | File |" >> "$SUM"
echo "|---|---|---|---|---|" >> "$SUM"
n=0
while IFS='|' read -r uid email; do
  [ -n "$uid" ] || continue
  safe=$(printf '%s' "${email:-$uid}" | tr -c 'A-Za-z0-9._-' '_')
  f="$OUT/goc-tu-hoc-sao-luu-$D-$safe.json"
  Q -v uid="$uid" > "$f" <<'SQL'
select json_build_object(
  'app', 'goc-tu-hoc-backup', 'v', 1, 'src', 'github-actions',
  'at', (extract(epoch from now()) * 1000)::bigint,
  'email', (select email from auth.users where id = :'uid'),
  'kv', coalesce((select json_object_agg(k, v) from public.kv where user_id = :'uid'), '{}'::json),
  'docs', coalesce((select json_object_agg(coll, m) from (
            select coll, json_object_agg(id, case when del then null else v end) as m
              from public.docs where user_id = :'uid' group by coll) x), '{}'::json),
  'inbox', coalesce((select json_agg(json_build_object('id', id, 'data', data) order by created_at)
              from public.inbox where user_id = :'uid'), '[]'::json));
SQL
  c=$(Q -v uid="$uid" <<'SQL'
select (select count(*) from public.kv where user_id = :'uid') || '|' || (select count(*) from public.docs where user_id = :'uid') || '|' || (select count(*) from public.inbox where user_id = :'uid');
SQL
)
  IFS='|' read -r nkv ndocs ninbox <<< "$c"
  gzip -9 -f "$f"
  sz=$(du -h "$f.gz" | cut -f1)
  echo "• ${email:-$uid}: $nkv khoá tiến độ · $ndocs mục Sổ · $ninbox từ hộp thư → $(basename "$f.gz") ($sz)"
  echo "| ${email:-$uid} | $nkv | $ndocs | $ninbox | $(basename "$f.gz") ($sz) |" >> "$SUM"
  if [ "$nkv" -eq 0 ] && [ "$ndocs" -eq 0 ]; then echo "  ⚠ tài khoản này chưa có dữ liệu"; fi
  n=$((n + 1))
done < <(Q -c "select id || '|' || coalesce(email, '') from auth.users order by email")
if [ "$n" -eq 0 ]; then echo "❌ Không thấy tài khoản nào — kiểm tra SUPABASE_DB_URL (phải là chuỗi của project Góc tự học)." >&2; exit 1; fi
tot=$(Q -c "select count(*) from public.kv")
if [ "$tot" -eq 0 ]; then echo "❌ Bảng kv trống — có thể nhầm project / database. Không coi là sao lưu thành công." >&2; exit 1; fi
# 🛡️ thẻ ôn của Sổ từ vựng tụt bất thường → báo lỗi (GitHub gửi email), file sao lưu hôm nay VẪN được lưu như thường.
# 17/12/2026 (Giai đoạn 3): thẻ ôn chỉ còn TỪNG DÒNG (docs coll stvs), khối kv stv:srs không còn được ghi → đếm dòng:
#   trước = dòng còn + dòng bị xoá trong 2 ngày qua; tụt > 5% (≥ 20 thẻ) → lỗi. Sổ không bao giờ xoá hẳn dòng (chỉ đánh dấu del), nên mất thẻ luôn hiện ở phép này.
#   Không có dòng nào mà khối cũ (stv:srs / .old) có thẻ → chỉ THÔNG BÁO: tài khoản chưa mở Sổ từ bản 12/12 (vd. tài khoản test dừng dùng từ 09/12), không phải mất thẻ.
bad=0
while IFS='|' read -r email now prev old; do
  [ -n "$email" ] || continue
  if [ "$prev" -ge 20 ] && [ $((now * 100)) -lt $((prev * 95)) ]; then
    bad=1
    echo "::error::Thẻ ôn của $email giảm từ $prev xuống $now ($((prev - now)) dòng stvs bị xoá trong 2 ngày qua) — kiểm tra trước khi tin bản sao lưu hôm nay"
    echo "| ⚠️ $email | thẻ ôn giảm từ $prev xuống $now | | | |" >> "$SUM"
  elif [ "$now" -eq 0 ] && [ "$old" -gt 0 ]; then
    echo "::notice::$email chưa có dòng thẻ ôn nào (stvs) — $old thẻ chỉ nằm trong khối cũ (tài khoản chưa mở Sổ từ bản 12/12). Không phải lỗi; vẫn có trong file sao lưu."
    echo "• $email: $old thẻ ôn trong khối cũ (chưa có từng dòng)"
  else
    echo "• $email: $now thẻ ôn (từng dòng; xoá trong 2 ngày qua: $((prev - now)))"
  fi
done < <(Q -c "select coalesce(u.email, u.id::text) || '|' ||
  (select count(*) from public.docs d where d.user_id = u.id and d.coll = 'stvs' and not d.del) || '|' ||
  (select count(*) from public.docs d where d.user_id = u.id and d.coll = 'stvs' and (not d.del or d.updated_at >= now() - interval '2 days')) || '|' ||
  coalesce((select count(*) from json_object_keys((select v from public.kv where user_id = u.id and k in ('stv:srs', 'stv:srs.old') order by k limit 1)::json)), 0)
  from auth.users u order by u.email")
echo "✅ Xong: $n tài khoản → $OUT"
if [ "$bad" -eq 1 ]; then echo "❌ Số thẻ ôn tụt bất thường (xem dòng ::error:: ở trên)." >&2; exit 1; fi
