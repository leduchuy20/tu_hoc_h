"""Sinh train_model/du_an_cnn/notebooks/du_an_cnn.ipynb (được build.py gọi ở target train_model).
Sửa nội dung notebook ở ĐÂY, không sửa trực tiếp file .ipynb."""
import json
import os

REPO = "leduchuy20/tu_hoc_h"
PATH = "train_model/du_an_cnn"
COLAB = f"https://colab.research.google.com/github/{REPO}/blob/main/{PATH}/notebooks/du_an_cnn.ipynb"

CELLS = [
("md", f"""# Dự án minh hoạ: phân loại ảnh vệ tinh EuroSAT bằng CNN

<a href="{COLAB}" target="_blank"><img src="https://colab.research.google.com/assets/colab-badge.svg" alt="Open In Colab"></a>

Notebook này chạy dự án `du_an_cnn` của khoá **Train model** (Góc tự học) từ đầu tới cuối:

1. Kiểm tra GPU, lấy code, chọn nơi lưu kết quả
2. Xem dữ liệu và các phép thử nhanh (loss khởi tạo, overfit 1 batch)
3. Baseline: CNN nhỏ train từ đầu
4. Linear probe: ResNet-18 pretrained, chỉ train lớp cuối
5. Fine-tune ResNet-18 hai giai đoạn (cấu hình chính) + đọc đường cong
6. Thêm seed và ablation
7. Đánh giá trên tập test, xem ảnh bị đoán sai
8. Bảng kết quả trung bình ± độ lệch chuẩn

**Colab:** Runtime → Change runtime type → **T4 GPU**. **Kaggle:** Settings → Accelerator **GPU**, **Internet On**.
Muốn thử nhanh cả pipeline trong khoảng 1 phút (dữ liệu giả, không cần GPU): đặt `QUICK = True` ở ô cấu hình bên dưới."""),
("md", "## 0. Chuẩn bị"),
("code", """import torch, platform
print("PyTorch", torch.__version__, "| Python", platform.python_version())
if torch.cuda.is_available():
    p = torch.cuda.get_device_properties(0)
    print("GPU:", p.name, f"{p.total_memory / 1e9:.1f} GB | compute capability {p.major}.{p.minor}",
          "→ fp16" if p.major < 8 else "→ bf16")
else:
    print("⚠️ Không có GPU: vẫn chạy được với QUICK = True, còn train thật sẽ rất chậm.")"""),
("code", f"""# Lấy code của dự án (chỉ thư mục du_an_cnn) từ GitHub
import os
if not os.path.exists("tu_hoc_h/{PATH}"):
    !git clone -q --depth 1 --filter=blob:none --sparse https://github.com/{REPO}.git
    !cd tu_hoc_h && git sparse-checkout set {PATH}
%cd tu_hoc_h/{PATH}
!pip install -q -e .
# Không clone được? Tải du_an_cnn.zip từ trang khoá học, upload lên notebook, rồi: !unzip -q du_an_cnn.zip && %cd du_an_cnn"""),
("code", """# ===== Cấu hình chung =====
QUICK = False          # True: chạy thử nhanh với dữ liệu giả (kiểm tra pipeline), False: train thật trên EuroSAT
SAVE_TO_DRIVE = True   # Colab: lưu runs/ lên Google Drive để không mất khi phiên bị ngắt

import os
OUT = os.path.abspath("runs")
try:
    from google.colab import drive
    if SAVE_TO_DRIVE and not QUICK:
        drive.mount("/content/drive")
        OUT = "/content/drive/MyDrive/du_an_cnn/runs"
except ImportError:
    if os.path.exists("/kaggle/working"):
        OUT = "/kaggle/working/runs"     # nhớ "Save Version" để giữ lại kết quả
os.makedirs(OUT, exist_ok=True)
EXTRA = ("data.source=fake data.fake_per_class=30 data.img_size=32 model.pretrained=false "
         "train.epochs=2 train.batch_size=32") if QUICK else ""
print("Kết quả lưu ở:", OUT, "| QUICK =", QUICK)"""),
("md", """## 1. Nhìn dữ liệu trước khi train

Script dưới đây tải EuroSAT (lần đầu khoảng 90 MB), chia train/val/test **có stratify** và lưu cách chia vào `splits/` để mọi mô hình dùng chung, kiểm tra ảnh trùng giữa các tập, rồi làm ba phép thử của Bài 10:
lưới ảnh **sau augmentation**, loss lúc khởi tạo so với ln(10) ≈ 2,30, và overfit một batch 16 ảnh."""),
("code", """!python scripts/sanity_check.py --config configs/resnet18_ft.yaml --set out_dir={OUT} {EXTRA}
from IPython.display import Image, display
display(Image(f"{OUT}/sanity_batch.png"))"""),
("md", """**Tự hỏi:** nhãn có khớp với ảnh không? Ảnh sau khi lật / xoay còn hợp lý không? Overfit một batch có về gần 0 không?"""),
("md", """## 2. Baseline: CNN nhỏ train từ đầu

Khoảng 0,4 triệu tham số, ảnh 64×64 gốc. Đây là mốc để biết transfer learning giúp được bao nhiêu."""),
("code", "!python -m cnnproj.train --config configs/smallcnn_scratch.yaml --set out_dir={OUT} {EXTRA}"),
("md", """## 3. Linear probe: ResNet-18 pretrained, chỉ train lớp cuối

Backbone ImageNet đóng băng suốt quá trình. Đo xem đặc trưng “có sẵn” từ ảnh tự nhiên dùng được tới đâu cho ảnh vệ tinh."""),
("code", "!python -m cnnproj.train --config configs/resnet18_linear.yaml --set out_dir={OUT} {EXTRA}"),
("md", """## 4. Fine-tune ResNet-18 hai giai đoạn (cấu hình chính)

2 epoch đầu chỉ train đầu phân loại, sau đó mở băng toàn bộ với LR backbone 3e-4, đầu phân loại 3e-3, warmup + cosine, label smoothing 0,1, early stopping theo macro-F1."""),
("code", "!python -m cnnproj.train --config configs/resnet18_ft.yaml --set out_dir={OUT} {EXTRA}"),
("code", """# Đường cong của 3 lần chạy vừa rồi
import pandas as pd, matplotlib.pyplot as plt
runs = ["smallcnn_scratch_s42", "resnet18_linear_s42", "resnet18_ft_s42"]
fig, ax = plt.subplots(1, 2, figsize=(12, 4))
for r in runs:
    p = f"{OUT}/{r}/log.csv"
    if not os.path.exists(p):
        continue
    d = pd.read_csv(p)
    ax[0].plot(d.epoch, d.train_loss, "--", label=f"{r} train"); ax[0].plot(d.epoch, d.val_loss, label=f"{r} val")
    ax[1].plot(d.epoch, d.val_f1, marker="o", label=r)
ax[0].set_title("Loss"); ax[1].set_title("Val macro-F1"); ax[0].legend(fontsize=7); ax[1].legend(fontsize=8)
plt.show()
print(open(f"{OUT}/resnet18_ft_s42/log.csv").read())   # dán vào công cụ “Bác sĩ đường cong loss” của khoá học"""),
("md", """**Đọc đường cong:** khoảng cách train – val ra sao? Val loss có tăng lại không (overfit)? Linear probe và fine-tune khác nhau thế nào?"""),
("md", """## 5. Thêm seed và một ablation

Một seed chưa đủ để kết luận. Chạy thêm 2 seed cho cấu hình chính và baseline, cùng ablation tắt augmentation (chỉ đổi đúng một yếu tố).
Trên T4 phần này tốn thời gian nhất; có thể chạy dần qua nhiều phiên vì code tự tiếp tục từ checkpoint."""),
("code", """for seed in [43, 44]:
    for cfg in ["resnet18_ft", "smallcnn_scratch"]:
        !python -m cnnproj.train --config configs/{cfg}.yaml --set out_dir={OUT} train.seed={seed} {EXTRA}
!python -m cnnproj.train --config configs/resnet18_ft_noaug.yaml --set out_dir={OUT} {EXTRA}"""),
("md", """## 6. Đánh giá trên tập test (chỉ làm khi đã chốt mọi lựa chọn bằng validation)"""),
("code", """import glob
for ck in sorted(glob.glob(f"{OUT}/*_s*/best.pt")):
    run_dir = os.path.dirname(ck)
    !python -m cnnproj.evaluate --run {run_dir} --split test
display(Image(f"{OUT}/resnet18_ft_s42/confusion_test.png"))
if os.path.exists(f"{OUT}/resnet18_ft_s42/errors_test.png"):
    display(Image(f"{OUT}/resnet18_ft_s42/errors_test.png"))"""),
("md", """**Phân tích lỗi:** lớp nào hay bị nhầm với nhau (ví dụ cánh đồng hằng năm ↔ cây lâu năm, sông ↔ đường cao tốc)? Những ảnh bị đoán sai mà mô hình rất tự tin có gì đặc biệt? Có ảnh nào nhãn có vẻ sai không?"""),
("md", "## 7. Bảng kết quả"),
("code", """!python scripts/summarize.py --runs {OUT}
from IPython.display import Markdown
if os.path.exists(f"{OUT}/summary.md"):
    display(Markdown(open(f"{OUT}/summary.md").read()))"""),
("md", """## 8. Viết báo cáo và đi tiếp

- Điền bảng kết quả vào trang **Dự án** của khoá học (tự tính trung bình ± độ lệch chuẩn, xuất Markdown).
- Trả lời: transfer learning hơn baseline bao nhiêu? Augmentation có giúp không, chênh lệch có lớn hơn độ dao động giữa các seed không?
- Bài tập mở rộng: `--set data.img_size=64` vs 224; `model.arch=efficientnet_b0`; `train.lr=1e-3`; giảm dữ liệu train (sửa `data.split`) để xem pretrained giúp nhiều hơn khi ít dữ liệu.
- Dữ liệu của bạn: sửa `configs/my_folder.yaml` (ví dụ ảnh hoá file mã độc) và chạy lại các ô trên với cấu hình đó."""),
]


def build(out_path):
    nb = {"nbformat": 4, "nbformat_minor": 5,
          "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"},
                       "language_info": {"name": "python"}, "accelerator": "GPU", "colab": {"provenance": []}},
          "cells": []}
    for i, (kind, src) in enumerate(CELLS):
        lines = src.split("\n")
        cell = {"cell_type": "markdown" if kind == "md" else "code", "id": f"c{i:02d}", "metadata": {},
                "source": [l + "\n" for l in lines[:-1]] + [lines[-1]]}
        if kind == "code":
            cell.update({"execution_count": None, "outputs": []})
        nb["cells"].append(cell)
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    with open(out_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(nb, f, ensure_ascii=False, indent=1)
        f.write("\n")
    return out_path


if __name__ == "__main__":
    import sys
    print(build(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "..", PATH, "notebooks", "du_an_cnn.ipynb")))
