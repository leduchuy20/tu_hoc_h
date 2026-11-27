/* ===== Dữ liệu khoá "Train model" ===== */
const QUIZ = {
0: [
 { q: "Thành phần nào trả lời câu hỏi “mô hình đang sai bao nhiêu”?", o: ["Optimizer", "Hàm loss", "DataLoader", "Scheduler"], a: 1, e: "Loss là con số đo mức sai; optimizer dựa vào gradient của loss để cập nhật tham số." },
 { q: "Bạn có LLM 4B tham số và một GPU T4. Kiểu train nào hợp lý nhất?", o: ["Train từ đầu", "Fine-tune toàn bộ với AdamW", "Fine-tune hiệu quả tham số như QLoRA", "Không train được gì"], a: 2, e: "Full fine-tune cần khoảng 16 byte/tham số (≈ 64 GB) cho riêng trọng số, gradient và optimizer; QLoRA vừa với T4." },
 { q: "Theo tinh thần “công thức” của Karpathy, vì sao phải đi từng bước nhỏ?", o: ["Vì GPU yếu", "Vì mạng nơ-ron thường hỏng âm thầm, không báo lỗi", "Vì PyTorch chậm", "Vì dữ liệu ít"], a: 1, e: "Code sai vẫn chạy, chỉ cho kết quả kém hơn; kiểm chứng từng bước giúp bắt lỗi sớm." },
 { q: "Metric đánh giá nên được tính trên dữ liệu nào?", o: ["Dữ liệu train", "Dữ liệu mô hình chưa thấy khi train", "Bất kỳ", "Dữ liệu sinh ngẫu nhiên"], a: 1, e: "Mục tiêu là khả năng tổng quát hoá, không phải nhớ tập train." }
],
1: [
 { q: "Vì sao không nên dùng bf16 khi train trên Tesla T4?", o: ["T4 không có bộ nhớ", "Tensor core của T4 (Turing) không hỗ trợ bf16 ở mức phần cứng; PyTorch giả lập nên rất chậm", "bf16 cho kết quả sai", "bf16 tốn gấp đôi bộ nhớ"], a: 1, e: "Trên T4 dùng fp16 + GradScaler; bf16 hợp với Ampere (A100, RTX 30xx) trở lên." },
 { q: "Checkpoint để chạy tiếp sau khi Colab ngắt nên chứa gì?", o: ["Chỉ trọng số mô hình", "Trọng số, trạng thái optimizer, scheduler, scaler, số epoch", "Chỉ số epoch", "Chỉ file log"], a: 1, e: "Thiếu trạng thái optimizer/scheduler thì “chạy tiếp” sẽ khác với chạy liền một mạch." },
 { q: "Dữ liệu ảnh lớn đặt trên Google Drive. Nên làm gì trước khi train?", o: ["Đọc thẳng từ Drive mỗi batch", "Chép (hoặc giải nén) vào ổ của phiên như /content rồi đọc từ đó", "Tải lên GitHub", "Chuyển sang CPU"], a: 1, e: "Đọc trực tiếp từ Drive rất chậm, làm GPU ngồi chờ dữ liệu." },
 { q: "Phát biểu nào đúng về GPU miễn phí của Colab?", o: ["Luôn có A100", "Không được bảo đảm, phiên có giới hạn thời gian và có thể bị ngắt", "Không giới hạn thời gian", "Chỉ có CPU"], a: 1, e: "Google không công bố hạn mức cố định; hãy viết code chịu được việc bị ngắt." }
],
2: [
 { q: "Bạn chỉnh siêu tham số dựa trên kết quả tập test qua 30 lần chạy. Vấn đề là gì?", o: ["Không có vấn đề", "Tập test đã thành tập validation, con số báo cáo bị thổi phồng", "Train sẽ chậm hơn", "Mô hình bị underfit"], a: 1, e: "Test chỉ nên dùng một lần ở cuối." },
 { q: "Bộ ảnh mã độc có nhiều biến thể gần giống nhau của cùng một mẫu gốc. Chia ngẫu nhiên từng ảnh có rủi ro gì?", o: ["Không có rủi ro", "Biến thể gần trùng nằm ở cả train và test → rò rỉ, điểm đẹp giả", "Thiếu lớp", "Ảnh bị xoay"], a: 1, e: "Nên khử trùng lặp hoặc chia theo nhóm (mẫu gốc) để test thật sự là dữ liệu mới." },
 { q: "Chuẩn hoá (mean/std) dữ liệu nên được tính trên tập nào?", o: ["Toàn bộ dữ liệu", "Chỉ tập train, rồi dùng lại cho val/test", "Chỉ tập test", "Mỗi tập tự tính"], a: 1, e: "Tính trên toàn bộ là để thông tin của val/test rò vào quá trình train." },
 { q: "Stratified split dùng để làm gì?", o: ["Tăng số mẫu", "Giữ tỉ lệ các lớp giống nhau giữa các tập", "Xoá mẫu trùng", "Tăng tốc DataLoader"], a: 1, e: "Đặc biệt quan trọng khi có lớp hiếm." }
],
3: [
 { q: "Trong θ ← θ − η·∇L(θ), η là gì?", o: ["Hàm loss", "Learning rate (độ dài bước)", "Số epoch", "Batch size"], a: 1, e: "Learning rate thường là siêu tham số quan trọng nhất." },
 { q: "Loss nhảy lung tung rồi thành NaN ngay từ đầu. Nguyên nhân hay gặp nhất?", o: ["LR quá nhỏ", "LR quá lớn", "Quá nhiều dữ liệu", "Batch quá lớn"], a: 1, e: "Bước quá dài làm “nhảy qua” đáy thung lũng và phân kỳ." },
 { q: "Momentum giúp gì trong thung lũng hẹp và dài?", o: ["Làm LR nhỏ lại", "Tích luỹ hướng đi ổn định, đi nhanh dọc thung lũng và bớt lắc ngang", "Tăng số tham số", "Tắt gradient"], a: 1, e: "Các thành phần gradient đổi dấu liên tục (lắc ngang) triệt tiêu nhau, còn hướng dọc được cộng dồn." },
 { q: "LR khởi đầu hợp lý để fine-tune toàn bộ PhoBERT là khoảng?", o: ["1e-1", "2e-5 đến 5e-5", "1", "1e-9"], a: 1, e: "Dải mà bài báo BERT đề xuất; LoRA thường dùng LR lớn hơn (1e-4 đến 2e-4)." }
],
4: [
 { q: "Quên gọi opt.zero_grad() mỗi bước thì sao?", o: ["Không sao", "Gradient bị cộng dồn qua các bước, cập nhật sai", "Mô hình chạy nhanh hơn", "Loss luôn bằng 0"], a: 1, e: "PyTorch cộng dồn gradient vào .grad; phải xoá trước mỗi lần backward (trừ khi cố ý tích luỹ)." },
 { q: "Vì sao cần model.eval() khi đánh giá?", o: ["Để tính gradient", "Tắt dropout và để BatchNorm dùng thống kê đã học", "Để lưu checkpoint", "Để tăng LR"], a: 1, e: "Quên eval() làm kết quả đánh giá dao động và thấp hơn thực tế." },
 { q: "nn.CrossEntropyLoss nên nhận đầu vào gì?", o: ["Xác suất sau softmax", "Logits chưa qua softmax và nhãn là chỉ số lớp", "Nhãn one-hot dạng chuỗi", "Ảnh gốc"], a: 1, e: "Hàm này đã gộp log-softmax bên trong." },
 { q: "torch.no_grad() khi đánh giá giúp gì?", o: ["Tăng độ chính xác", "Không lưu đồ thị tính gradient → tiết kiệm bộ nhớ và nhanh hơn", "Đổi seed", "Tắt GPU"], a: 1, e: "Khi đánh giá không cần backward." }
],
5: [
 { q: "Dữ liệu có 95% mẫu lớp A. Mô hình luôn đoán A đạt accuracy bao nhiêu?", o: ["50%", "95%", "5%", "100%"], a: 1, e: "Accuracy cao nhưng vô dụng; macro-F1 sẽ lộ ra vấn đề." },
 { q: "Macro-F1 khác weighted-F1 ở đâu?", o: ["Không khác", "Macro coi mọi lớp nặng như nhau; weighted theo số mẫu mỗi lớp", "Macro chỉ dùng cho hồi quy", "Weighted bỏ lớp hiếm"], a: 1, e: "Macro-F1 phản ánh tốt hơn chất lượng trên lớp hiếm." },
 { q: "Bài toán mỗi câu có thể có nhiều khía cạnh cùng lúc (multi-label). Loss nào hợp?", o: ["CrossEntropy một nhãn", "BCEWithLogits", "MSE", "Không cần loss"], a: 1, e: "Mỗi nhãn là một bài toán có/không độc lập." },
 { q: "Vì sao cần baseline đơn giản (đoán lớp nhiều nhất, TF-IDF + LR)?", o: ["Để làm đẹp bảng", "Để biết mô hình sâu có thật sự học được gì hơn mức tối thiểu", "Vì bắt buộc", "Để train nhanh"], a: 1, e: "Không vượt baseline đơn giản là dấu hiệu có lỗi hoặc dữ liệu có vấn đề." }
],
6: [
 { q: "Loss train giảm đều, loss val giảm rồi tăng dần từ epoch 4. Chẩn đoán?", o: ["Underfit", "Overfit từ khoảng epoch 4", "LR quá nhỏ", "Rò rỉ dữ liệu"], a: 1, e: "Giữ checkpoint ở điểm val tốt nhất, thêm regularization hoặc dữ liệu." },
 { q: "Cả loss train và val đều cao và gần nhau. Nên thử gì trước?", o: ["Thêm dropout", "Mô hình lớn hơn, train lâu hơn, kiểm tra LR", "Giảm dữ liệu", "Dừng sớm hơn"], a: 1, e: "Đây là underfit; regularization thêm chỉ làm tệ hơn." },
 { q: "Early stopping làm gì?", o: ["Dừng khi loss train bằng 0", "Dừng khi metric val không cải thiện sau N lần đánh giá, giữ checkpoint tốt nhất", "Dừng sau 1 epoch", "Giảm batch"], a: 1, e: "Một dạng regularization rẻ và hiệu quả." },
 { q: "Biện pháp nào thường hiệu quả nhất để giảm overfit, nếu làm được?", o: ["Tăng LR", "Thêm dữ liệu thật", "Tăng số epoch", "Bỏ tập validation"], a: 1, e: "Augmentation, weight decay, dropout đều hữu ích, nhưng dữ liệu thật thường mạnh nhất." }
],
7: [
 { q: "Warmup learning rate là gì?", o: ["Tăng LR dần từ gần 0 trong vài phần trăm số bước đầu", "Giảm LR về 0 cuối cùng", "Giữ LR cố định", "Đặt LR ngẫu nhiên"], a: 0, e: "Giúp ổn định lúc đầu, nhất là khi fine-tune Transformer." },
 { q: "Lịch LR mặc định của Hugging Face Trainer là gì?", o: ["Hằng số", "Giảm tuyến tính (có thể kèm warmup)", "Cosine bắt buộc", "OneCycle"], a: 1, e: "lr_scheduler_type mặc định là linear." },
 { q: "Gradient clipping (max_norm=1.0) để làm gì?", o: ["Tăng tốc", "Giới hạn độ lớn gradient, tránh một batch bất thường làm nổ trọng số", "Giảm bộ nhớ", "Tắt dropout"], a: 1, e: "Đặt giữa backward() và step(); với AMP thì unscale trước khi clip." },
 { q: "Tăng batch size lên 4 lần khi train bằng SGD. Quy tắc kinh nghiệm với LR?", o: ["Giữ nguyên", "Tăng khoảng 4 lần (kèm warmup)", "Giảm 4 lần", "Đặt về 0"], a: 1, e: "Linear scaling rule (Goyal và cộng sự, 2017); với Adam nên dò lại." }
],
8: [
 { q: "Full fine-tune với AdamW và mixed precision cần khoảng bao nhiêu byte mỗi tham số (chưa tính activation)?", o: ["2", "4", "16", "64"], a: 2, e: "Trọng số fp16 + bản fp32, gradient, hai trạng thái Adam ≈ 16 byte/tham số." },
 { q: "batch_size=8, gradient_accumulation_steps=4. Batch hiệu dụng là?", o: ["8", "12", "32", "2"], a: 2, e: "Cộng dồn gradient 4 bước nhỏ rồi mới cập nhật một lần." },
 { q: "Gradient checkpointing đánh đổi gì?", o: ["Tốn thêm bộ nhớ để nhanh hơn", "Tiết kiệm bộ nhớ activation, đổi lại chậm hơn do tính lại", "Giảm độ chính xác nhiều", "Không đổi gì"], a: 1, e: "Thường chậm hơn khoảng 20–30%, nhưng cho phép chuỗi dài / batch lớn hơn." },
 { q: "Khi train fp16 trên T4, GradScaler để làm gì?", o: ["Tăng LR", "Nhân loss lên để gradient nhỏ không bị tròn về 0 trong fp16", "Giảm batch", "Chuyển sang bf16"], a: 1, e: "Với bf16 thì thường không cần GradScaler." }
],
9: [
 { q: "Bài toán 10 lớp cân bằng, loss cross-entropy ở bước đầu tiên nên vào khoảng?", o: ["0", "2,30 (ln 10)", "10", "100"], a: 1, e: "Mô hình khởi tạo đoán gần đều nhau; lệch xa là có vấn đề ở đầu ra hoặc nhãn." },
 { q: "Phép thử “overfit một batch” không đưa được loss về gần 0. Kết luận?", o: ["Cần thêm dữ liệu", "Có lỗi ở mô hình, loss, nhãn hoặc vòng lặp", "LR quá nhỏ là chắc chắn", "Mọi thứ ổn"], a: 1, e: "Một mô hình đủ lớn phải học thuộc được 16 mẫu." },
 { q: "Loss đứng yên đúng bằng ln(C) suốt nhiều epoch. Nghi ngờ đầu tiên?", o: ["Overfit", "Mô hình không học: LR = 0, tham số bị đóng băng, nhãn không khớp dữ liệu…", "Dữ liệu quá nhiều", "Đã hội tụ tốt"], a: 1, e: "Kiểm tra optimizer nhận đúng tham số, requires_grad, và nhãn." },
 { q: "Vì sao nên chạy thử toàn bộ pipeline với 1% dữ liệu trước?", o: ["Để có kết quả tốt", "Bắt lỗi lưu checkpoint, đánh giá, log trước khi tốn nhiều giờ GPU", "Để tăng accuracy", "Vì bắt buộc"], a: 1, e: "Lỗi ở bước cuối (lưu, đánh giá) sau 3 giờ train là rất đắt." }
],
10: [
 { q: "Mô hình B hơn A 0,6 điểm F1 khi mỗi bên chạy 1 seed. Kết luận hợp lý?", o: ["B tốt hơn chắc chắn", "Chưa đủ bằng chứng; cần nhiều seed và xem độ lệch", "A tốt hơn", "Cả hai như nhau chắc chắn"], a: 1, e: "Chênh lệch giữa các seed có thể lớn hơn 0,6 điểm." },
 { q: "Ablation study là gì?", o: ["Train lâu hơn", "Bỏ / đổi từng thành phần một để đo đóng góp của nó", "Dùng nhiều GPU", "Xoá dữ liệu"], a: 1, e: "Đổi nhiều thứ cùng lúc thì không biết cái gì tạo ra cải thiện." },
 { q: "Đặt seed cố định có bảo đảm kết quả giống hệt trên GPU không?", o: ["Có, luôn luôn", "Không hoàn toàn; một số phép toán GPU không tất định", "Không bao giờ giống", "Chỉ trên CPU mới cần seed"], a: 1, e: "Kết quả gần giống; tái lập tuyệt đối cần thêm cài đặt." },
 { q: "Mỗi lần chạy nên lưu thông tin gì?", o: ["Chỉ kết quả cuối", "Config đầy đủ, log theo bước, checkpoint tốt nhất, commit code", "Chỉ ảnh chụp màn hình", "Không cần lưu"], a: 1, e: "Giúp trả lời “lần nào tốt nhất và dùng cấu hình gì”." }
],
11: [
 { q: "Dữ liệu ít và khá giống ImageNet. Chiến lược fine-tune nào hợp?", o: ["Train từ đầu", "Đóng băng backbone, chỉ train đầu phân loại (có thể mở băng nhẹ sau)", "Fine-tune toàn bộ với LR lớn", "Không dùng pretrained"], a: 1, e: "Ít dữ liệu mà mở hết dễ overfit và làm hỏng đặc trưng tốt sẵn có." },
 { q: "Vì sao dùng LR nhỏ cho backbone và lớn hơn cho đầu mới?", o: ["Cho đẹp", "Backbone đã tốt chỉ cần chỉnh nhẹ; đầu mới khởi tạo ngẫu nhiên cần học nhiều", "Vì backbone không có gradient", "Để tiết kiệm bộ nhớ"], a: 1, e: "Gọi là discriminative learning rates." },
 { q: "Với ảnh hoá từ file nhị phân, augmentation nào cần thận trọng nhất?", o: ["Chuẩn hoá", "Lật / xoay ảnh, vì có thể phá cấu trúc theo hàng byte", "Đổi kiểu dữ liệu tensor", "Chia batch"], a: 1, e: "Chỉ dùng biến đổi giữ nguyên ý nghĩa nhãn." },
 { q: "Khi dùng trọng số ImageNet, ảnh đầu vào nên chuẩn hoá thế nào?", o: ["Không cần", "Theo mean/std của ImageNet", "Theo mean/std của tập test", "Chia cho 1000"], a: 1, e: "Giữ phân bố đầu vào giống lúc mô hình được pretrain." }
],
12: [
 { q: "Đầu vào cho PhoBERT nên được xử lý thế nào?", o: ["Để nguyên văn bản thô", "Tách từ bằng RDRSegmenter (VnCoreNLP) như lúc pre-train", "Bỏ dấu tiếng Việt", "Viết hoa toàn bộ"], a: 1, e: "Mô hình được pretrain trên văn bản đã tách từ; dùng giống vậy cho kết quả tốt hơn." },
 { q: "Trong Transformers v5, tokenizer truyền vào Trainer qua tham số nào?", o: ["tokenizer", "processing_class", "vocab", "encoder"], a: 1, e: "processing_class thay cho tokenizer (đã đổi từ các bản 4.x cuối)." },
 { q: "load_best_model_at_end=True cùng metric_for_best_model=\"f1\" làm gì?", o: ["Lưu mô hình cuối cùng", "Cuối quá trình nạp lại checkpoint có F1 val cao nhất", "Tăng LR", "Bỏ qua đánh giá"], a: 1, e: "Kết hợp với EarlyStoppingCallback để không dùng nhầm checkpoint đã overfit." },
 { q: "Độ dài tối đa của PhoBERT là bao nhiêu token?", o: ["128", "256", "512", "4096"], a: 1, e: "Văn bản dài hơn bị cắt; xem phân bố độ dài để chọn max_length." }
],
13: [
 { q: "LoRA học thay đổi trọng số dưới dạng nào?", o: ["Toàn bộ ma trận W", "Tích hai ma trận hạng thấp B·A", "Chỉ bias", "Một số vô hướng"], a: 1, e: "W đóng băng; chỉ A và B (r nhỏ) được train." },
 { q: "Ma trận 4096 × 4096, LoRA r = 16. Số tham số LoRA cho ma trận này?", o: ["16", "131.072", "16.777.216", "65.536"], a: 1, e: "r × (d + k) = 16 × 8192 = 131.072, chưa tới 1% của 16,7 triệu." },
 { q: "QLoRA khác LoRA ở điểm chính nào?", o: ["Không dùng adapter", "Mô hình gốc được lượng tử hoá 4 bit (NF4) để tiết kiệm bộ nhớ", "Train toàn bộ trọng số", "Chỉ chạy trên CPU"], a: 1, e: "Kèm double quantization và paged optimizer." },
 { q: "Trên T4, bnb_4bit_compute_dtype nên đặt là?", o: ["torch.bfloat16", "torch.float16", "torch.int8", "Không quan trọng"], a: 1, e: "T4 không có bf16 phần cứng; fp16 nhanh hơn nhiều." }
],
14: [
 { q: "Với dataset dạng prompt / completion, TRL SFTTrainer mặc định tính loss ở đâu?", o: ["Toàn bộ chuỗi", "Chỉ phần completion (câu trả lời)", "Chỉ phần prompt", "Không tính loss"], a: 1, e: "Mô hình học cách trả lời, không học lặp lại câu hỏi." },
 { q: "Loss eval của SFT giảm đều. Đã đủ để kết luận mô hình tốt chưa?", o: ["Đủ", "Chưa; cần sinh câu trả lời trên test và chấm bằng metric của bài toán", "Chỉ cần nhìn loss train", "Chỉ cần đọc vài câu"], a: 1, e: "Ví dụ F1 trên các cặp khía cạnh–cảm xúc và tỉ lệ JSON hợp lệ." },
 { q: "Baseline quan trọng nhất để so với mô hình SFT là gì?", o: ["Mô hình ngẫu nhiên", "Chính mô hình gốc với prompt tốt (few-shot)", "Mô hình nhỏ hơn 10 lần", "Không cần baseline"], a: 1, e: "Nếu prompt tốt đã đủ, SFT không đáng công." },
 { q: "Catastrophic forgetting là gì?", o: ["Quên lưu checkpoint", "Mô hình giảm năng lực chung sau khi fine-tune hẹp", "Mất dữ liệu", "Quên seed"], a: 1, e: "Kiểm tra vài câu hỏi chung trước và sau khi SFT." }
],
15: [
 { q: "Thứ tự hợp lý nhất khi bắt đầu một dự án train?", o: ["Train mô hình lớn nhất ngay", "Hiểu dữ liệu → chia tập → baseline → overfit một batch → train thật → đánh giá", "Đánh giá trên test trước", "Chọn GPU trước"], a: 1, e: "Đi từ đơn giản tới phức tạp, kiểm chứng từng bước." },
 { q: "Bảng kết quả trong báo cáo nên có gì ngoài metric?", o: ["Không cần gì thêm", "Số seed (trung bình ± độ lệch), số tham số train, thời gian / phần cứng", "Màu sắc đẹp", "Tên GPU của bạn bè"], a: 1, e: "Giúp người đọc đánh giá công bằng chi phí và độ tin cậy." },
 { q: "Khi nào được xem tập test?", o: ["Sau mỗi epoch", "Một lần, khi mọi lựa chọn đã chốt dựa trên validation", "Bất cứ lúc nào", "Trước khi train"], a: 1, e: "Giữ test sạch để con số báo cáo đáng tin." },
 { q: "Nhờ AI rà soát kế hoạch thí nghiệm, nên yêu cầu nó làm gì?", o: ["Viết hết code và báo cáo", "Phản biện: rò rỉ dữ liệu, metric, baseline, ablation, rủi ro tài nguyên", "Chọn kết quả đẹp nhất", "Bịa số liệu"], a: 1, e: "Dùng AI để tìm lỗ hổng, còn quyết định và số liệu là của bạn." }
],
16: [
 { q: "Vì sao forward pass phải giữ lại các giá trị trung gian như z₁, a₁?", o: ["Để in log cho đẹp", "Vì backward cần chúng để tính đạo hàm cục bộ", "Để forward chạy nhanh hơn", "Không cần giữ, chỉ là thói quen"], a: 1, e: "Ví dụ ∂W = xᵀ·g cần x, đạo hàm ReLU cần z. Đó là “bộ nhớ activation” chiếm nhiều VRAM khi batch lớn." },
 { q: "Với softmax + cross-entropy, gradient của loss theo logits (một mẫu) bằng gì?", o: ["p − onehot(y)", "−log p_y", "p · (1 − p)", "onehot(y) / p"], a: 0, e: "Xác suất dự đoán trừ đáp án: dự đoán đúng và tự tin thì gradient gần 0." },
 { q: "Một nơ-ron ReLU có z = −2. Gradient đi qua nó về phía trước là bao nhiêu?", o: ["Bằng gradient phía sau", "0", "−2 lần gradient phía sau", "Không xác định"], a: 1, e: "Đạo hàm ReLU bằng 0 khi z âm. Nơ-ron có z luôn âm sẽ không bao giờ học (dead ReLU)." },
 { q: "Kiểm tra gradient bằng sai phân hữu hạn dùng để làm gì?", o: ["Thay backprop khi train để chính xác hơn", "Kiểm tra code backward tự viết có đúng không", "Tăng tốc train", "Chọn learning rate"], a: 1, e: "Mỗi tham số cần hai lần forward nên quá chậm để train; chỉ dùng để đối chiếu, nên tính bằng float64." },
 { q: "Mạng 30 lớp dùng sigmoid ở mọi lớp ẩn; các lớp đầu gần như không học. Nguyên nhân chính?", o: ["Learning rate quá lớn", "Gradient là tích của nhiều đạo hàm sigmoid (≤ 0,25) nên tiêu biến", "Batch size quá nhỏ", "Thiếu dữ liệu"], a: 1, e: "Nhiều thừa số nhỏ hơn 1 nhân nhau thì tích tiến về 0. Dùng ReLU, khởi tạo đúng, normalization, residual." }
],
17: [
 { q: "Trong __init__, bạn lưu các lớp con trong một list Python thường. Điều gì xảy ra?", o: ["Báo lỗi ngay khi tạo mô hình", "Tham số không được đăng ký: optimizer và .to(device) bỏ sót, nhưng không báo lỗi", "Mô hình chạy chậm hơn", "Không sao cả"], a: 1, e: "Dùng nn.ModuleList / nn.Sequential. Lỗi này im lặng: mô hình vẫn chạy, chỉ không học." },
 { q: "Conv2d với kernel 3, stride 2, padding 1 trên ảnh 64×64 cho đầu ra kích thước bao nhiêu?", o: ["64×64", "62×62", "32×32", "31×31"], a: 2, e: "⌊(64 + 2 − 3) / 2⌋ + 1 = 31 + 1 = 32." },
 { q: "nn.Conv2d(3, 64, kernel_size=3) có bao nhiêu tham số (có bias)?", o: ["576", "1.728", "1.792", "36.864"], a: 2, e: "3 · 64 · 3 · 3 = 1.728 trọng số, cộng 64 bias = 1.792. Không phụ thuộc kích thước ảnh." },
 { q: "Trong khối residual, khi stride = 2 hoặc số kênh thay đổi, đường tắt cần gì?", o: ["Không cần gì", "Một conv 1×1 (cùng stride) để hai nhánh cùng shape trước khi cộng", "Bỏ đường tắt", "Thêm Dropout"], a: 1, e: "Phép cộng yêu cầu hai tensor cùng shape [B, C, H, W]." },
 { q: "Mô hình 10 lớp tự dựng có loss ban đầu 9,7. Điều đó gợi ý gì?", o: ["Mô hình rất tốt", "Có vấn đề ở khởi tạo hoặc đầu ra; kỳ vọng khoảng ln(10) ≈ 2,3", "Cần train lâu hơn là được", "Learning rate quá nhỏ"], a: 1, e: "Loss lúc khởi tạo lệch xa ln(C) thường do logits khởi tạo quá lớn, đầu vào chưa chuẩn hoá, hoặc sai loss." }
],
18: [
 { q: "Vì sao điểm attention được chia cho √dₖ?", o: ["Để tính nhanh hơn", "Để tích vô hướng không quá lớn làm softmax bão hoà và gradient quá nhỏ", "Để mỗi hàng cộng lại bằng 1", "Để thêm thông tin vị trí"], a: 1, e: "Tích vô hướng của hai vector dₖ chiều lớn dần theo √dₖ; không chia thì softmax gần như one-hot." },
 { q: "Causal mask dùng để làm gì?", o: ["Che token đệm", "Ngăn mỗi vị trí nhìn các token phía sau khi train mô hình sinh văn bản", "Giảm số tham số", "Tăng độ dài ngữ cảnh"], a: 1, e: "Nếu được nhìn token phía sau, mô hình chỉ cần chép đáp án thay vì học đoán." },
 { q: "Bỏ hoàn toàn embedding vị trí khỏi Transformer thì sao?", o: ["Không ảnh hưởng gì", "Mô hình không phân biệt được thứ tự từ", "Mô hình không chạy được", "Attention thành causal"], a: 1, e: "Attention xử lý tập hợp token như nhau bất kể thứ tự; vị trí phải được đưa vào riêng." },
 { q: "Trong ma trận trọng số attention (sau softmax), điều gì luôn đúng?", o: ["Mỗi cột cộng lại bằng 1", "Mỗi hàng cộng lại bằng 1", "Đường chéo luôn lớn nhất", "Ma trận đối xứng"], a: 1, e: "Softmax theo từng hàng: mỗi token phân bổ 100% sự chú ý của mình cho các token nó được nhìn." },
 { q: "Mini-GPT với 65 ký tự khác nhau, loss lúc khởi tạo nên khoảng bao nhiêu?", o: ["0", "Khoảng 1", "Khoảng ln 65 ≈ 4,2", "Khoảng 65"], a: 2, e: "Mô hình chưa học đoán gần đều trên 65 ký tự: −log(1/65) = ln 65." }
],
19: [
 { q: "Lớp dương chỉ chiếm 1%, mô hình có ROC-AUC 0,97. Kết luận nào đúng?", o: ["Mô hình chắc chắn dùng được", "Vẫn phải xem precision ở ngưỡng sẽ dùng hoặc PR-AUC, vì precision có thể rất thấp", "ROC-AUC không áp dụng cho dữ liệu lệch", "Cần đổi sang accuracy"], a: 1, e: "ROC-AUC không phụ thuộc tỉ lệ lớp; khi lớp dương hiếm, vô số mẫu âm khiến báo động giả áp đảo." },
 { q: "Ngưỡng quyết định nên chọn trên tập nào?", o: ["Tập test, để kết quả tốt nhất", "Tập validation, theo mục tiêu thực tế, rồi cố định khi chạy test", "Tập train", "Luôn để 0,5"], a: 1, e: "Chọn trên test là rò rỉ: con số test không còn khách quan." },
 { q: "Temperature scaling thay đổi điều gì?", o: ["Accuracy tăng mạnh", "Xác suất (độ tự tin) trở nên trung thực hơn; argmax không đổi nên accuracy giữ nguyên", "Số tham số của mô hình", "Ngưỡng quyết định"], a: 1, e: "Chia mọi logits cho cùng một số T > 0 không đổi thứ tự, chỉ đổi độ nhọn của softmax." },
 { q: "Hai mô hình trên cùng 500 mẫu test đạt 86,0% và 86,8%. Cách so sánh phù hợp?", o: ["Kết luận mô hình 86,8% tốt hơn", "Kiểm định ghép cặp (McNemar hoặc bootstrap ghép cặp) trên cùng tập test", "So khoảng tin cậy rời của từng mô hình là đủ", "Chạy lại đúng một lần nữa"], a: 1, e: "Với 500 mẫu, sai số khoảng ±3 điểm; khác biệt 0,8 điểm cần kiểm định trên các mẫu hai mô hình bất đồng." },
 { q: "Khi phân tích lỗi, nên xem những mẫu nào trước?", o: ["Mẫu đúng mà ít tự tin", "Mẫu sai mà mô hình tự tin nhất", "Mẫu ngẫu nhiên trong tập train", "Không cần xem, nhìn metric là đủ"], a: 1, e: "Sai mà tự tin thường lộ nhãn sai hoặc mô hình học dấu hiệu sai (đường tắt)." }
]
};

/* ---------- Máy tính VRAM: mô hình mẫu ----------
   p = số tham số (triệu), h = hidden, L = số lớp, a = số head, V = vocab, lm = có đầu sinh token (logits theo vocab) */
const VPRE = [
  { k: "bert", n: "BERT-base / PhoBERT-base", p: 135, h: 768, L: 12, a: 12, V: 64000, lm: false, s: 256 },
  { k: "bertl", n: "PhoBERT-large / XLM-R-large", p: 370, h: 1024, L: 24, a: 16, V: 64000, lm: false, s: 256 },
  { k: "q06", n: "Qwen3-0.6B", p: 600, h: 1024, L: 28, a: 16, V: 151936, lm: true, s: 1024 },
  { k: "q17", n: "Qwen3-1.7B", p: 1700, h: 2048, L: 28, a: 16, V: 151936, lm: true, s: 1024 },
  { k: "q4", n: "Qwen3-4B", p: 4000, h: 2560, L: 36, a: 32, V: 151936, lm: true, s: 1024 },
  { k: "q8", n: "Qwen3-8B", p: 8200, h: 4096, L: 36, a: 32, V: 151936, lm: true, s: 1024 }
];
const VGPU = [["T4 (Colab / Kaggle)", 15], ["RTX 3060 12GB", 12], ["RTX 4060 8GB", 8], ["L4", 22.5], ["A100 40GB", 40], ["A100 80GB / H100", 80]];

/* ---------- Checklist dự án ---------- */
const CHECK = [
  ["Dữ liệu", ["Xem tận mắt ít nhất 100 mẫu và phân bố nhãn", "Khử trùng lặp / gần trùng giữa các tập", "Chia train / val / test có stratify (và theo nhóm nếu cần)", "Ghi lại nguồn, giấy phép, cách tiền xử lý"]],
  ["Chuẩn bị", ["Baseline đơn giản (lớp nhiều nhất, TF-IDF + LR…)", "Kiểm tra loss khởi tạo ≈ ln(C)", "Overfit được một batch nhỏ", "Chạy thử toàn pipeline với 1% dữ liệu"]],
  ["Train", ["Config + seed lưu ra file", "Checkpoint lưu ra Drive / /kaggle/working, chạy tiếp được", "Log loss/metric theo bước", "Mixed precision đúng phần cứng (T4 → fp16)", "Early stopping theo metric val"]],
  ["Đánh giá", ["Metric hợp bài toán (macro-F1, ma trận nhầm lẫn…)", "Ít nhất 3 seed, báo cáo trung bình ± độ lệch", "Ablation: đổi một yếu tố mỗi lần", "Xem lỗi sai cụ thể, không chỉ nhìn con số", "Đánh giá test một lần duy nhất"]],
  ["Báo cáo", ["Bảng kết quả kèm số tham số train và thời gian / GPU", "Nêu giới hạn và rủi ro (dữ liệu, thiên lệch)", "Lưu code, config, checkpoint để người khác tái lập"]]
];
