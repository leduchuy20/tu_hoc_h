#!/usr/bin/env bash
# Sao lưu Góc tự học từ Supabase — mỗi tài khoản một file .json.gz, ĐÚNG định dạng của nút “💾 Tải bản sao lưu toàn bộ”
# trên trang tổng → khôi phục bằng “⬆ Khôi phục từ file” (chỉ gộp, không xoá gì). Chỉ dùng psql (không cần pg_dump cùng phiên bản máy chủ).
# Gồm: tiến độ mọi khoá (bảng kv, kể cả API key AI), dữ liệu Sổ từ vựng (bảng docs: phần AI, ảnh, Từ liên quan, Anh – Anh), hộp thư.
# KHÔNG gồm bảng tài khoản (mật khẩu đã băm) và lịch sử tiến độ (kv_history).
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
echo "✅ Xong: $n tài khoản → $OUT"
