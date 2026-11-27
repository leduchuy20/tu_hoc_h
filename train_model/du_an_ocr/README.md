# Dự án minh hoạ: đọc dòng chữ in tiếng Việt (OCR) bằng CRNN + CTC

Dự án thứ hai đi kèm khoá **Train model** trong *Góc tự học*. Dự án EuroSAT dạy quy trình với bài toán **phân loại** (mỗi ảnh một nhãn).
Dự án này là bài toán **chuỗi**: ảnh một dòng chữ → một chuỗi ký tự có độ dài thay đổi, không biết trước ký tự nào nằm ở cột pixel nào.

- **Bài toán:** nhận dạng chữ trên ảnh đã cắt sẵn **từng dòng** (text recognition). Việc tìm vị trí các dòng trên trang (text detection) chỉ làm bằng cách đơn giản cho trang scan, xem `predict.py --page`.
- **Dữ liệu:** **tự sinh** bằng cách vẽ văn bản tiếng Việt lên ảnh với ~20 font (giấy phép OFL), làm bẩn ảnh cho giống ảnh chụp / scan. Không cần tải bộ dữ liệu nào.
- **Mô hình:** CRNN (CNN + BiLSTM) huấn luyện bằng **CTC loss**, ~2,1 triệu tham số, train từ đầu.
- **Đánh giá:** CER, WER; tập val (font đã thấy), tập test (**5 họ font chưa từng thấy khi train**), và 90 dòng chụp từ trình duyệt với 4 font khác (`samples/web_lines`).
- **Phần cứng:** Colab / Kaggle T4. Không có GPU: dùng `configs/cpu_demo.yaml` (~45 phút trên CPU 2 nhân).

## Chạy nhanh nhất: notebook

Mở `notebooks/du_an_ocr.ipynb` trên Colab (Runtime → Change runtime type → T4 GPU) hoặc Kaggle (Accelerator GPU, Internet On) rồi chạy từ trên xuống. Đặt `QUICK = True` để thử cả quy trình trong 2–3 phút.

## Chạy bằng dòng lệnh

```bash
pip install -e .                       # hoặc: pip install -r requirements.txt
python scripts/get_fonts.py            # tải ~20 font có tiếng Việt về fonts/ (cần Internet)
python -m pytest -q                    # 6 kiểm thử, vài giây trên CPU

python -m ocrproj.make_data --config configs/crnn_base.yaml      # tạo tập val / test cố định trong data/
python scripts/sanity_check.py --config configs/crnn_base.yaml   # xem ảnh + nhãn, kiểm tra độ dài, overfit 1 batch
python -m ocrproj.train --config configs/crnn_base.yaml          # cấu hình chính
python -m ocrproj.train --config configs/crnn_noaug.yaml         # ablation: tắt augmentation
python -m ocrproj.train --config configs/crnn_fewfonts.yaml      # ablation: chỉ 2 họ font
python -m ocrproj.train --config configs/crnn_nolstm.yaml        # ablation: bỏ BiLSTM
python -m ocrproj.evaluate --run runs/crnn_base_s42 --split test                 # font chưa thấy
python -m ocrproj.evaluate --run runs/crnn_base_s42 --split samples/web_lines    # ảnh từ trình duyệt
python -m ocrproj.predict  --run runs/crnn_base_s42 --page samples/trang_mau.png # đọc cả trang
python scripts/summarize.py                                      # bảng tổng hợp → runs/runs_all.csv
```

Ghi đè tham số bằng `--set khoá=giá_trị`, ví dụ `--set train.epochs=30 out_dir=/content/drive/MyDrive/ocr_runs`.

## Cấu trúc

```
du_an_ocr/
├── configs/          crnn_base · crnn_noaug · crnn_fewfonts · crnn_nolstm · cpu_demo · quick
├── src/ocrproj/
│   ├── charset.py    bộ 220 ký tự (tiếng Việt, chữ số, dấu câu) + blank, chuẩn hoá Unicode NFC, bỏ dấu để phân tích lỗi
│   ├── corpus.py     sinh văn bản: ghép từ thông dụng, âm tiết giả phủ mọi chữ có dấu, số / ngày / tiền
│   ├── fonts.py      tìm font, kiểm tra font đủ ký tự (fontTools), chia font train / test theo họ
│   ├── render.py     vẽ dòng chữ + augmentation (nghiêng, mờ, nhiễu, JPEG, độ phân giải thấp, nền loang)
│   ├── data.py       train vẽ mới mỗi epoch; val / test cố định (PNG + labels.tsv); gom batch khác chiều rộng
│   ├── model.py      CRNN, giải mã CTC tham lam
│   ├── metrics.py    CER, WER, CER khi bỏ dấu, các cặp ký tự hay nhầm
│   ├── engine.py     vòng lặp train / đánh giá, mixed precision (CTC luôn tính ở float32)
│   ├── train.py      log.csv, best.pt (CER val thấp nhất), last.pt (chạy tiếp khi bị ngắt), dừng sớm
│   ├── make_data.py  tạo tập val / test + ảnh xem trước
│   ├── evaluate.py   CER theo font, lỗi do dấu, ảnh các dòng sai nặng nhất
│   └── predict.py    đọc ảnh dòng / cả trang (tách dòng bằng chiếu ngang), lưu dòng để tự gán nhãn
├── scripts/          get_fonts.py · sanity_check.py · summarize.py · compare_vietocr.py
├── samples/          web_lines/ (90 dòng chụp từ trình duyệt, có nhãn) · trang_mau.png
├── tests/            pytest
└── notebooks/du_an_ocr.ipynb
```

`log.csv` có các cột `epoch, train_loss, val_loss, …` nên dán thẳng được vào **Bác sĩ đường cong loss** của khoá học.

## Những quyết định đáng chú ý (và vì sao)

- **Dữ liệu tự sinh** thay vì bộ dữ liệu có sẵn: nhãn đúng tuyệt đối, vô hạn, điều khiển được độ khó; cái giá là khoảng cách với ảnh thật, nên phải làm bẩn ảnh và luôn kiểm tra trên ảnh không do mình vẽ.
- **Chuẩn hoá NFC**: một chữ có dấu = một nhãn. Trộn NFC và NFD làm cùng một chữ thành hai chuỗi khác nhau.
- **Chia font theo họ** giữa train và test: đo khả năng đọc font lạ, giống chia theo nhóm để tránh rò rỉ.
- **CTC**: không cần biết ký tự nằm ở cột nào; chỉ cần ảnh + chuỗi. Loss tính ở float32 kể cả khi bật fp16.
- **Chiều cao 32, giữ tỉ lệ**: chữ không bị bóp méo; chiều rộng chỉ giảm 4 lần nên mỗi ký tự có vài bước thời gian.
- **Chọn mô hình theo CER val**, không theo loss: thứ ta quan tâm là đọc đúng.
- **Font**: `scripts/get_fonts.py` tải font từ kho Google Fonts (SIL Open Font License). Font không được đưa vào repo (`fonts/*.ttf` nằm trong `.gitignore`).
