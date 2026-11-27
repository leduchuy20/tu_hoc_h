# Dự án minh hoạ: phân loại ảnh vệ tinh EuroSAT bằng CNN

Dự án đi kèm khoá **Train model** trong *Góc tự học*. Mục tiêu không chỉ là đạt điểm cao, mà là đi đủ một quy trình train đáng tin cậy:
dữ liệu → kiểm tra nhanh → baseline → transfer learning → nhiều seed → đánh giá test → phân tích lỗi → báo cáo.

- **Dữ liệu:** [EuroSAT](https://github.com/phelber/EuroSAT) bản RGB: 27.000 ảnh vệ tinh Sentinel-2, kích thước 64×64, 10 lớp sử dụng đất (rừng, sông, khu dân cư, cánh đồng…). torchvision tự tải (khoảng 90 MB).
- **Mô hình:** CNN nhỏ train từ đầu (baseline) và ResNet-18 pretrained trên ImageNet (linear probe, fine-tune 2 giai đoạn).
- **Phần cứng:** Colab / Kaggle T4 là đủ. Code tự chọn fp16 trên T4 và chạy tiếp từ checkpoint khi phiên bị ngắt.
- **Mốc tham chiếu:** bài báo gốc (Helber và cộng sự, 2019) báo cáo độ chính xác 98,57% với ResNet-50 trên bản RGB, theo cách chia dữ liệu riêng của họ. Đây là mốc để so, không phải đáp án bạn phải đạt đúng.

## Chạy nhanh nhất: notebook

Mở `notebooks/du_an_cnn.ipynb` trên Colab (Runtime → Change runtime type → T4 GPU) hoặc Kaggle (Accelerator: GPU, Internet: On) rồi chạy từ trên xuống.
Đặt `QUICK = True` ở ô cấu hình để chạy thử toàn bộ pipeline trong khoảng 1 phút với dữ liệu giả.

## Chạy bằng dòng lệnh

```bash
pip install -e .                      # hoặc: pip install -r requirements.txt
pytest -q                             # 4 kiểm thử trên dữ liệu giả, chạy được trên CPU

python scripts/sanity_check.py --config configs/resnet18_ft.yaml     # xem ảnh, loss khởi tạo, overfit 1 batch
python -m cnnproj.train --config configs/smallcnn_scratch.yaml        # baseline
python -m cnnproj.train --config configs/resnet18_linear.yaml         # linear probe
python -m cnnproj.train --config configs/resnet18_ft.yaml             # fine-tune (cấu hình chính)
python -m cnnproj.train --config configs/resnet18_ft.yaml --set train.seed=43   # thêm seed
python -m cnnproj.evaluate --run runs/resnet18_ft_s42                 # đánh giá TEST (làm ở cuối)
python scripts/summarize.py                                           # bảng trung bình ± độ lệch chuẩn
bash scripts/run_all.sh                                               # tất cả: 4 cấu hình × 3 seed
```

Ghi đè bất kỳ tham số nào bằng `--set khoá=giá_trị`, ví dụ `--set data.img_size=64 train.lr=1e-3 out_dir=/content/drive/MyDrive/runs`.

## Cấu trúc

```
du_an_cnn/
├── configs/                  cấu hình YAML cho từng thí nghiệm
│   ├── smallcnn_scratch.yaml     baseline: CNN nhỏ train từ đầu
│   ├── resnet18_linear.yaml      chỉ train lớp cuối (backbone đóng băng)
│   ├── resnet18_ft.yaml          fine-tune 2 giai đoạn (cấu hình chính)
│   ├── resnet18_ft_noaug.yaml    ablation: tắt augmentation
│   └── my_folder.yaml            mẫu cho dữ liệu của bạn (ImageFolder)
├── src/cnnproj/
│   ├── config.py             đọc YAML + ghi đè từ dòng lệnh
│   ├── data.py               tải dữ liệu, chia tập có stratify (lưu ra splits/), kiểm tra ảnh trùng giữa các tập
│   ├── models.py             SmallCNN, ResNet / EfficientNet / ConvNeXt từ torchvision
│   ├── engine.py             vòng lặp train/eval, mixed precision, seed
│   ├── train.py              train một cấu hình: log.csv, best.pt, last.pt (chạy tiếp), early stopping
│   └── evaluate.py           báo cáo, ma trận nhầm lẫn, lưới ảnh bị đoán sai
├── scripts/                  sanity_check.py, summarize.py, run_all.sh
├── tests/                    pytest trên dữ liệu giả
└── notebooks/du_an_cnn.ipynb chạy toàn bộ trên Colab / Kaggle
```

Mỗi lần chạy nằm trong `runs/<tên>_s<seed>/`: `config.yaml`, `log.csv`, `best.pt`, `last.pt`, `metrics.json` và (sau khi đánh giá) `report_test.txt`, `confusion_test.png`, `errors_test.png`.
`log.csv` dán thẳng được vào công cụ **Bác sĩ đường cong loss** của khoá học.

## Những quyết định đáng chú ý

- **Chia tập một lần, dùng chung:** `split_seed` cố định và file chia tập lưu trong `splits/`, nên mọi mô hình, mọi seed đều đánh giá trên cùng một tập. `train.seed` chỉ đổi khởi tạo và thứ tự batch.
- **Kiểm tra trùng lặp:** trước khi train, code băm (MD5) từng file và cảnh báo nếu có ảnh giống hệt nhau nằm ở hai tập khác nhau.
- **Augmentation hợp nghĩa:** ảnh vệ tinh nhìn từ trên xuống nên lật và xoay 90° không đổi nhãn. Với ảnh hoá file nhị phân (mã độc) thì tắt đi (xem `my_folder.yaml`).
- **Metric:** macro-F1 trên validation để chọn checkpoint và early stopping; tập test chỉ dùng ở cuối.

## Dùng dữ liệu của bạn

Đặt ảnh theo dạng `my_images/<tên lớp>/*.png`, sửa `configs/my_folder.yaml`, rồi chạy như trên. Nếu dữ liệu có nhiều biến thể gần giống nhau của cùng một mẫu gốc (thường gặp với mã độc), cảnh báo trùng lặp chỉ bắt được bản giống hệt; hãy cân nhắc chia theo nhóm.

## Trích dẫn dữ liệu

Helber, P., Bischke, B., Dengel, A., & Borth, D. (2019). EuroSAT: A Novel Dataset and Deep Learning Benchmark for Land Use and Land Cover Classification. *IEEE Journal of Selected Topics in Applied Earth Observations and Remote Sensing.*
