"""Sinh train_model/du_an_ocr/notebooks/du_an_ocr.ipynb (được build.py gọi ở target train_model).
Sửa nội dung notebook ở ĐÂY, không sửa trực tiếp file .ipynb."""
import json
import os

REPO = "leduchuy20/tu_hoc_h"
PATH = "train_model/du_an_ocr"
COLAB = f"https://colab.research.google.com/github/{REPO}/blob/main/{PATH}/notebooks/du_an_ocr.ipynb"

CELLS = [
("md", f"""# Dự án minh hoạ: đọc dòng chữ in tiếng Việt (OCR) bằng CRNN + CTC

<a href="{COLAB}" target="_blank"><img src="https://colab.research.google.com/assets/colab-badge.svg" alt="Open In Colab"></a>

Notebook chạy dự án `du_an_ocr` của khoá **Train model** (Góc tự học) từ đầu tới cuối. Mỗi phần có một đoạn **“Vì sao?”**: đọc nó trước khi bấm chạy.

1. Chuẩn bị: GPU, code, font
2. Tạo dữ liệu tổng hợp và **nhìn** nó
3. Phép thử nhanh: độ dài chuỗi, loss ban đầu, overfit 1 batch
4. Train cấu hình chính, đọc đường cong
5. Đánh giá trên font chưa thấy và ảnh không do mình vẽ, phân tích lỗi
6. Ablation: augmentation, số font, BiLSTM
7. Dùng mô hình: đọc cả trang, ảnh của bạn
8. Bảng kết quả (+ so với VietOCR nếu muốn)

**Colab:** Runtime → Change runtime type → **T4 GPU**. **Kaggle:** Accelerator **GPU**, **Internet On**.
Muốn thử cả quy trình trong 2–3 phút: đặt `QUICK = True` ở ô cấu hình."""),
("md", "## 1. Chuẩn bị"),
("code", """import torch, platform
print("PyTorch", torch.__version__, "| Python", platform.python_version())
if torch.cuda.is_available():
    p = torch.cuda.get_device_properties(0)
    print("GPU:", p.name, f"{p.total_memory / 1e9:.1f} GB", "→ fp16" if p.major < 8 else "→ bf16")
else:
    print("⚠️ Không có GPU: dùng QUICK = True, hoặc cấu hình cpu_demo (~45 phút).")"""),
("code", f"""# Lấy code của dự án (chỉ thư mục du_an_ocr) từ GitHub
import os
if not os.path.exists("tu_hoc_h/{PATH}"):
    !git clone -q --depth 1 --filter=blob:none --sparse https://github.com/{REPO}.git
    !cd tu_hoc_h && git sparse-checkout set {PATH}
%cd tu_hoc_h/{PATH}
!pip install -q -e .
# Không clone được? Tải du_an_ocr.zip từ trang khoá học, upload lên notebook, rồi: !unzip -q du_an_ocr.zip && %cd du_an_ocr"""),
("code", """# ===== Cấu hình chung =====
QUICK = False          # True: chạy thử cả quy trình trong vài phút (kết quả KHÔNG dùng để báo cáo)
SAVE_TO_DRIVE = True   # Colab: lưu runs/ lên Google Drive để không mất khi phiên bị ngắt

import os
OUT = os.path.abspath("runs")
try:
    from google.colab import drive
    if SAVE_TO_DRIVE and not QUICK:
        drive.mount("/content/drive")
        OUT = "/content/drive/MyDrive/du_an_ocr/runs"
except ImportError:
    if os.path.exists("/kaggle/working"):
        OUT = "/kaggle/working/runs"     # nhớ "Save Version" để giữ lại kết quả
os.makedirs(OUT, exist_ok=True)

def cfg(name, extra=""):
    \"\"\"Chuỗi tham số cho một thí nghiệm; QUICK thì dùng cấu hình nhỏ nhưng giữ tên và thay đổi của thí nghiệm.\"\"\"
    if QUICK:
        extra = " ".join(f"'{e}'" for e in extra.split())      # nháy đơn: để shell không hiểu [..] là mẫu tên file
        return f"--config configs/quick.yaml --set name={name} out_dir={OUT} {extra}"
    return f"--config configs/{name}.yaml --set out_dir={OUT}"
DATA = "data_quick" if QUICK else "data"
print("Kết quả lưu ở:", OUT, "| QUICK =", QUICK)"""),
("md", """**Font.** Ảnh train được *vẽ* bằng font, nên số font quyết định độ đa dạng của dữ liệu. Lệnh dưới tải khoảng 20 font có tiếng Việt (giấy phép SIL OFL) từ kho Google Fonts.
5 họ font (Lora, Merriweather, Literata, Playfair Display, Patrick Hand) được **giữ riêng cho tập test**: mô hình không bao giờ thấy chúng khi train.

**Vì sao?** Giống chia dữ liệu theo nhóm (Bài 3): nếu test dùng lại font đã train, ta chỉ đo được “đọc lại nét chữ quen”, không đo được khả năng đọc chữ lạ, thứ mà ảnh thật luôn có."""),
("code", "!python scripts/get_fonts.py"),
("md", """## 2. Tạo dữ liệu và nhìn nó

Tập train **không lưu ra đĩa**: mỗi epoch vẽ mới 40.000 dòng. Tập val (2.000 dòng, font train) và test (2.000 dòng, font giữ riêng) được vẽ **một lần, cố định**, lưu thành PNG + `labels.tsv`.

**Vì sao train vẽ mới còn val / test cố định?** Train vẽ mới thì mô hình không thấy lại cùng một ảnh, rất khó học vẹt. Val / test cố định để mọi cấu hình được chấm trên cùng một đề."""),
("code", """!python -m ocrproj.make_data {cfg('crnn_base')}
from IPython.display import Image, display
display(Image(f"{DATA}/preview_val.png"))
!head -n 8 {DATA}/val/labels.tsv"""),
("md", """**Tự hỏi:** chữ có khớp nhãn không? Dấu (nhất là chữ hoa có hai dấu như Ẩ, Ỗ) có bị cắt mất phần trên không? Ảnh có “bẩn” giống ảnh chụp / scan không?"""),
("md", """## 3. Phép thử nhanh trước khi train

Script kiểm tra: bộ ký tự và chuẩn hoá Unicode, font, 16 ảnh train kèm nhãn, **độ dài chuỗi** và **overfit 1 batch**.

**Vì sao kiểm tra độ dài?** CTC cần số bước đầu ra T ≥ số ký tự (cộng thêm 1 bước blank giữa hai ký tự giống nhau liền nhau, như “oo” trong “Zoom”). Mô hình giảm chiều rộng 4 lần, nên ảnh rộng W cho T = W/4 bước. Ảnh quá hẹp so với nhãn thì CTC không thể khớp, loss thành vô cùng.

**Vì sao overfit 1 batch?** Script tắt dropout và weight decay rồi cho mô hình học 16 dòng trong 500 bước. Nếu nó không thuộc nổi 16 dòng đã thấy 500 lần, lỗi nằm ở pipeline (nhãn lệch ảnh, sai độ dài, sai giải mã), không phải do thiếu dữ liệu."""),
("code", """!python scripts/sanity_check.py {cfg('crnn_base')}
display(Image("sanity_samples.png"))"""),
("md", """## 4. Train cấu hình chính

CRNN khoảng 2,1 triệu tham số: CNN gom chiều cao 32 về 1 → BiLSTM 2 lớp đọc ngữ cảnh hai chiều → lớp tuyến tính ra 221 lớp (220 ký tự + blank). AdamW, OneCycle LR, cắt gradient ở 5, fp16 trên T4 (riêng CTC tính ở float32). Mô hình tốt nhất được chọn theo **CER val**.

**Đừng hoảng** nếu vài trăm bước đầu mô hình chỉ in ra chuỗi rỗng và CER = 100%: đó là giai đoạn quen thuộc của CTC, mô hình học đoán “blank” ở mọi nơi trước, rồi mới bắt đầu nhả ra ký tự.

T4: khoảng 2–4 phút mỗi epoch; nút cổ chai thường là CPU vẽ ảnh chứ không phải GPU. Phiên bị ngắt thì chạy lại đúng lệnh: tự tiếp tục từ `last.pt`."""),
("code", "!python -m ocrproj.train {cfg('crnn_base')}"),
("code", """import pandas as pd, matplotlib.pyplot as plt, glob
log = pd.read_csv(glob.glob(f"{OUT}/crnn_base_s*/log.csv")[0])
fig, ax = plt.subplots(1, 2, figsize=(11, 3.5))
ax[0].plot(log.epoch, log.train_loss, label="train"); ax[0].plot(log.epoch, log.val_loss, label="val"); ax[0].set_title("CTC loss"); ax[0].legend()
ax[1].plot(log.epoch, log.val_cer * 100, label="CER"); ax[1].plot(log.epoch, log.val_wer * 100, label="WER"); ax[1].set_title("Val (%)"); ax[1].legend()
plt.show(); log.tail()"""),
("md", """**Đọc đường cong:** dán `log.csv` vào công cụ *Bác sĩ đường cong loss* của khoá. Lưu ý val loss có thể **thấp hơn** train loss: train dùng ảnh mới mỗi epoch với dropout, và val ở đây cùng phân phối với train. Khoảng cách thật sự cần lo là giữa **val** và **test / ảnh thật**."""),
("md", """## 5. Đánh giá và phân tích lỗi

Ba tập, ba câu hỏi khác nhau:
- **val**: font đã thấy, văn bản mới → mô hình có học được không?
- **test**: 5 họ font chưa thấy → có tổng quát sang nét chữ lạ không?
- **samples/web_lines**: 90 dòng chụp từ trình duyệt với 4 font khác, công cụ vẽ chữ khác hẳn → khoảng cách “dữ liệu tự vẽ ↔ ảnh không do mình vẽ” lớn cỡ nào?

Script in thêm **CER khi bỏ dấu**: phần chênh với CER thường là lỗi do dấu (đúng chữ gốc, sai thanh / dấu phụ). Với tiếng Việt đây thường là phần lỗi lớn nhất."""),
("code", """RUN = glob.glob(f"{OUT}/crnn_base_s*")[0]
!python -m ocrproj.evaluate --run {RUN} --split val
!python -m ocrproj.evaluate --run {RUN} --split test
!python -m ocrproj.evaluate --run {RUN} --split samples/web_lines
display(Image(f"{RUN}/errors_test.png"))"""),
("md", """**Tự hỏi:** font test nào khó nhất, vì sao (chữ viết tay Patrick Hand? nét thanh đậm Playfair?) Các cặp nhầm nhiều nhất có phải là dấu (ả / ã, ơ / ờ) không? Có dòng nào mà nhãn sai chứ không phải mô hình sai?"""),
("md", """## 6. Ablation: mỗi thí nghiệm chỉ đổi đúng MỘT thứ

| Cấu hình | Đổi gì | Câu hỏi |
|---|---|---|
| `crnn_noaug` | ảnh train sạch | augmentation giúp bao nhiêu với ảnh “bẩn”? |
| `crnn_fewfonts` | chỉ 2 họ font DejaVu | đa dạng font quan trọng thế nào với font lạ? |
| `crnn_nolstm` | bỏ BiLSTM | ngữ cảnh hai chiều giúp bao nhiêu? |

Mỗi cấu hình chạy cỡ thời gian của cấu hình chính. Hết hạn mức GPU thì chạy dần qua nhiều phiên (kết quả nằm trên Drive)."""),
("code", """for name in ["crnn_noaug", "crnn_fewfonts", "crnn_nolstm"]:
    extra = {"crnn_noaug": "render.aug=false", "crnn_fewfonts": "fonts.only_families=[DejaVu]", "crnn_nolstm": "model.rnn=none"}[name]
    !python -m ocrproj.train {cfg(name, extra)}
    run = glob.glob(f"{OUT}/{name}_s*")[0]
    !python -m ocrproj.evaluate --run {run} --split test
    !python -m ocrproj.evaluate --run {run} --split samples/web_lines"""),
("md", """## 7. Dùng mô hình

**Cả trang:** `--page` tách trang thành từng dòng bằng cách chiếu độ đậm theo hàng ngang (không cần học máy), rồi đọc từng dòng. Cách này hợp với trang scan / chụp thẳng, một cột chữ. Ảnh ngoài đời (biển hiệu, chữ xiên, nhiều cột) cần một mô hình **phát hiện vùng chữ** riêng (DBNet, CRAFT) trước khi đưa vào mô hình nhận dạng."""),
("code", """!python -m ocrproj.predict --run {RUN} --page samples/trang_mau.png
display(Image("samples/trang_mau.png"))"""),
("md", """**Ảnh của bạn:** chụp hoặc scan một trang chữ in, upload lên, chạy lệnh dưới. `--save-lines` lưu từng dòng kèm nhãn nháp (chính là dự đoán): mở `data/real/labels.tsv`, **sửa từng nhãn cho đúng**, rồi đánh giá trên đó. Đó là tập test thật đầu tiên của bạn, và là cách gán nhãn nhanh hơn gõ tay từ đầu."""),
("code", """# from google.colab import files; up = files.upload(); PAGE = list(up)[0]
PAGE = "samples/trang_mau.png"
!python -m ocrproj.predict --run {RUN} --page {PAGE} --save-lines data/real
# sau khi sửa nhãn: !python -m ocrproj.evaluate --run {RUN} --split data/real"""),
("md", """## 8. Bảng kết quả

`summarize.py` gom mọi lần chạy thành `runs_all.csv`. Dán nội dung file vào trang **Dự án OCR** của khoá học để tự điền bảng và nhận xét."""),
("code", """!python scripts/summarize.py {OUT}
!cat {OUT}/runs_all.csv"""),
("md", """### (Tuỳ chọn) So với mô hình có sẵn: VietOCR

VietOCR được train trên lượng lớn chữ thật; dùng làm mốc “trần” để biết mô hình tự train còn cách bao xa. Cài `--no-deps` để không làm hỏng các thư viện có sẵn của Colab. Lần đầu sẽ tải trọng số từ máy chủ của VietOCR."""),
("code", """!pip install -q --no-deps vietocr && pip install -q einops gdown
!python scripts/compare_vietocr.py --split samples/web_lines --n 90
!python scripts/compare_vietocr.py --split {DATA}/test --n 300"""),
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
    print(build(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), "..", "..", PATH, "notebooks", "du_an_ocr.ipynb")))
