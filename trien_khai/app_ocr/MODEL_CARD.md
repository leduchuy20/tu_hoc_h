# Model card: ocr-crnn-vi 1.0.0

**Làm gì:** đọc ảnh MỘT dòng chữ in tiếng Việt (đã cắt sẵn) thành văn bản. Kèm hàm tách dòng đơn giản cho trang scan thẳng, một cột.

**Không làm được:** chữ viết tay; chữ cong / xiên nhiều; ảnh ngoài trời (biển hiệu); bảng biểu nhiều cột; công thức. Không phát hiện vùng chữ bằng học máy.

## Dữ liệu và huấn luyện
- Dữ liệu train **tổng hợp hoàn toàn**: văn bản tự sinh (từ thông dụng, âm tiết giả, số / ngày / tiền) vẽ bằng 18 họ font OFL, có làm bẩn ảnh. Không dùng ảnh hay văn bản của người thật.
- Kiến trúc CRNN (CNN + BiLSTM 2 lớp × 96) + CTC, 0,75 triệu tham số, cấu hình `cpu_demo` của dự án `du_an_ocr` (24 epoch × 6.400 ảnh, CPU).
- Bộ ký tự: 220 ký tự (chữ Việt hoa / thường có dấu, chữ Latin, chữ số, 24 dấu câu), chuẩn hoá Unicode NFC.

## Kết quả (CER, càng thấp càng tốt)
| Tập | CER | Ghi chú |
|---|---|---|
| val | 2,11% | font đã thấy khi train, ảnh tổng hợp |
| test | 6,59% | 5 họ font chưa thấy; Playfair Display (chữ số kiểu cổ) và Patrick Hand (kiểu viết tay) kém nhất |
| web_lines | 3,71% | 90 dòng chụp từ trình duyệt, 4 font khác |

Bản ONNX khớp PyTorch (sai khác logits < 1e-4, cùng CER). Bản int8 (`ocr_crnn.int8.onnx`, chỉ lượng tử hoá LSTM / MatMul) cùng CER, nhỏ hơn ~45%.

## Lỗi đã biết
- Hơn nửa lỗi là lỗi dấu (ề ↔ ể, ổ ↔ ố, Õ → Ô).
- Chữ số kiểu cổ (0 giống o) đọc kém; nhầm S / 5, I / l; dấu "=" và "(" hiếm trong dữ liệu train.
- Ảnh trắng / không có chữ: có thể "bịa" vài ký tự nhưng độ tin cậy thấp → API gắn cờ `low_confidence`.
- Lỗi một ký tự trong dòng dài thường KHÔNG làm độ tin cậy trung bình giảm; API gắn cờ thêm theo ký tự kém chắc chắn nhất (`min_char_conf` < 0,6), nhưng vẫn có lỗi mô hình rất tự tin ("30" → "3o").
- Ảnh chụp mờ, tối, nghiêng: CER có thể vượt 70%; độ tin cậy trung bình giảm rõ (dùng để giám sát).

## Dùng có trách nhiệm
- Kết quả có `low_confidence` nên để người kiểm tra lại. Không dùng cho việc mà sai một chữ số gây hậu quả (số tiền, số tài khoản, hồ sơ) nếu không có người duyệt.
- Dịch vụ không lưu ảnh; log chỉ chứa kích thước ảnh, độ trễ, độ tin cậy.
