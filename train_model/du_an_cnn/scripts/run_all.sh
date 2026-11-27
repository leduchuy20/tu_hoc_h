#!/usr/bin/env bash
# Chạy toàn bộ thí nghiệm: 4 cấu hình × 3 seed, rồi đánh giá test và tổng hợp.
# Trên T4 mất khá lâu; có thể chạy từng dòng trong notebook thay vì cả file.
set -e
cd "$(dirname "$0")/.."
for cfg in smallcnn_scratch resnet18_linear resnet18_ft resnet18_ft_noaug; do
  for seed in 42 43 44; do
    python -m cnnproj.train --config configs/$cfg.yaml --set train.seed=$seed "$@"
  done
done
for run in runs/*_s*/; do
  python -m cnnproj.evaluate --run "$run" --split test
done
python scripts/summarize.py
