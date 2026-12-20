#!/usr/bin/env bash
# Sau sao_luu.sh: ghi các file out/*.json.gz thành dạng từng dòng trong du_lieu/ (xuat_dong.py) rồi commit vào repo này (20/12/2026).
# Git chỉ lưu những dòng đổi → giữ bản của MỌI NGÀY mãi mãi mà chỉ tốn vài chục KB mỗi ngày. Không có gì đổi → không commit.
#   bash luu_dong.sh out            # PUSH=0 để không push (chạy thử trên máy)
set -euo pipefail
OUT="${1:-out}"; HERE="$(cd "$(dirname "$0")" && pwd)"
NGAY="${NGAY:-$(TZ=Asia/Ho_Chi_Minh date +%F)}"
python3 "$HERE/xuat_dong.py" "$OUT" du_lieu
git add -A du_lieu
SUM="${GITHUB_STEP_SUMMARY:-/dev/null}"
if git diff --cached --quiet; then
  echo "Không có gì thay đổi so với lần sao lưu trước — không tạo commit."
  echo "📚 Lịch sử từng dòng: không có gì thay đổi so với lần trước." >> "$SUM"
  exit 0
fi
ST=$(git diff --cached --shortstat | sed 's/^ *//')
git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
  commit -q -m "Sao lưu $NGAY" -m "$(python3 "$HERE/xuat_dong.py" --tom-tat du_lieu)" -m "$ST"
echo "✅ Đã ghi lịch sử: $ST"
echo "📚 Lịch sử từng dòng: commit \`$(git rev-parse --short HEAD)\` — $ST" >> "$SUM"
if [ "${PUSH:-1}" = "1" ]; then git push -q; fi
