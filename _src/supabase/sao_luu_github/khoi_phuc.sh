#!/usr/bin/env bash
# Dựng lại file khôi phục của MỘT NGÀY từ lịch sử git (sao lưu từng dòng, 20/12/2026). Workflow “Khôi phục theo ngày” gọi script này.
#   bash khoi_phuc.sh 2026-12-20 out     # bản cuối cùng của ngày 20/12/2026 (giờ Việt Nam)
#   bash khoi_phuc.sh "" out             # bản mới nhất
# Kết quả: out/goc-tu-hoc-khoi-phuc-<ngày>-<email>.json.gz — mỗi tài khoản một file → “⬆ Khôi phục từ file” trên trang tổng
# (chọn thẳng file .zip tải từ GitHub cũng được). Cần lịch sử đầy đủ (actions/checkout với fetch-depth: 0).
set -euo pipefail
NGAY="${1:-}"; OUT="${2:-out}"; HERE="$(cd "$(dirname "$0")" && pwd)"
if [ -n "$NGAY" ]; then
  [[ "$NGAY" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || { echo "❌ Ngày phải có dạng YYYY-MM-DD (vd. 2026-12-20), nhận được: $NGAY" >&2; exit 1; }
  C=$(git rev-list -1 --before="$NGAY 23:59:59 +0700" HEAD -- du_lieu)
else
  C=$(git rev-list -1 HEAD -- du_lieu)
fi
[ -n "$C" ] || { echo "❌ Không có bản sao lưu nào${NGAY:+ trước hết ngày $NGAY}." >&2; exit 1; }
T=$(git show -s --format=%ct "$C"); D=$(TZ=Asia/Ho_Chi_Minh date -d "@$T" +%F)
echo "Lấy bản sao lưu lúc $(TZ=Asia/Ho_Chi_Minh date -d "@$T" '+%H:%M %d/%m/%Y') (commit ${C:0:7})"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT
git archive "$C" du_lieu | tar -x -C "$TMP"
mkdir -p "$OUT"; n=0
for d in "$TMP"/du_lieu/*/; do
  [ -f "$d/meta.json" ] || continue
  a=$(basename "$d")
  python3 "$HERE/dung_lai.py" "$d" "$OUT/goc-tu-hoc-khoi-phuc-$D-$a.json.gz" "$T"
  n=$((n + 1))
done
[ "$n" -gt 0 ] || { echo "❌ Bản $C không có tài khoản nào." >&2; exit 1; }
echo "### ♻️ Khôi phục bản $D (commit ${C:0:7}) — $n tài khoản" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
