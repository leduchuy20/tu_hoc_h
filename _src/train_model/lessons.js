/* 20 bài của khoá "Train model" (16 bài chính + 4 bài "hiểu sâu": 17–20) (nền tảng PyTorch → fine-tune Transformer / LLM, chạy trên Colab / Kaggle).
   <div class="pr" data-p="...">  = khung prompt có nút Chép ([..] = chỗ điền, KHÔNG dùng dấu " thẳng bên trong)
   <div class="wg" data-wg="..."></div> = widget (xem WG trong app.js)
   <pre class="code"> = code: phải viết &lt; &gt; &amp; thay cho < > & ; không dùng dấu backtick và ${ */
const LESSONS = [
{ id: 0, icon: "🗺️", t: "Train model là gì? Bức tranh lớn", s: "5 thành phần, 3 kiểu train, công thức của Karpathy",
html: `
<p class="lead">“Train model” nghe to tát, nhưng lõi chỉ là: cho mô hình xem dữ liệu, đo nó sai bao nhiêu, rồi chỉnh tham số một chút để lần sau sai ít hơn. Lặp lại hàng nghìn lần.</p>
<p class="tip">📖 Gặp thuật ngữ lạ? Bấm vào từ có gạch chấm để xem nhanh định nghĩa, hoặc mở <a href="#/glossary">Từ điển thuật ngữ</a> (gần 500 mục, có flashcard ôn theo lịch và quiz).</p>
<h3>Năm thành phần của mọi lần train</h3>
<div class="grid3">
<div class="card"><h4>📦 Dữ liệu</h4><p>Cặp (đầu vào, nhãn), chia train / validation / test.</p></div>
<div class="card"><h4>🧠 Mô hình</h4><p>Hàm có tham số θ: CNN, Transformer… Có thể khởi tạo ngẫu nhiên hoặc lấy từ mô hình đã train sẵn.</p></div>
<div class="card"><h4>📉 Hàm loss</h4><p>Một con số đo mức sai: cross-entropy cho phân loại, MSE cho hồi quy…</p></div>
<div class="card"><h4>🧭 Optimizer</h4><p>Quy tắc cập nhật θ theo gradient: SGD, Adam, AdamW…</p></div>
<div class="card"><h4>🔁 Vòng lặp</h4><p>Lấy batch → dự đoán → tính loss → backward → cập nhật → thỉnh thoảng đánh giá.</p></div>
<div class="card"><h4>📏 Đánh giá</h4><p>Metric trên dữ liệu mô hình <b>chưa thấy</b>: accuracy, macro-F1…</p></div>
</div>
<h3>Ba kiểu train bạn sẽ gặp</h3>
<table class="tbl">
<tr><th>Kiểu</th><th>Khi nào</th><th>Ví dụ</th></tr>
<tr><td><b>Train từ đầu</b></td><td>Mô hình nhỏ, dữ liệu riêng, hoặc để học</td><td>CNN nhỏ cho Fashion-MNIST</td></tr>
<tr><td><b>Fine-tune toàn bộ</b></td><td>Có mô hình pretrained gần với bài toán, dữ liệu vừa phải, GPU đủ</td><td>ResNet cho ảnh mã độc; PhoBERT cho phân loại cảm xúc</td></tr>
<tr><td><b>Fine-tune hiệu quả tham số</b> (LoRA, QLoRA)</td><td>Mô hình lớn, GPU nhỏ (Colab T4)</td><td>Dạy một LLM 1–8B trả lời theo định dạng ABSA</td></tr>
</table>
<h3>Công thức train mô hình của Karpathy</h3>
<p>Andrej Karpathy (2019, “A Recipe for Training Neural Networks”) nhấn mạnh: mạng nơ-ron hỏng <b>âm thầm</b>, nên phải đi từng bước nhỏ và kiểm chứng từng bước. Khoá học đi theo tinh thần đó:</p>
<div class="wg" data-wg="pipeline"></div>
<p class="tip">🧰 Bốn công cụ đi kèm: <a href="#/gd">📉 Mô phỏng gradient descent</a>, <a href="#/doctor">🩺 Bác sĩ đường cong loss</a>, <a href="#/vram">🧮 Máy tính VRAM</a>, <a href="#/gen">🧪 Bộ sinh script train</a>.</p>`},

{ id: 1, icon: "☁️", t: "Môi trường: Colab và Kaggle", s: "Kiểm tra GPU, lưu checkpoint, sống chung với giới hạn",
html: `
<p class="lead">GPU miễn phí rất tốt để học, nhưng nó có thể <b>biến mất giữa chừng</b>. Thói quen quan trọng nhất: luôn lưu checkpoint ra nơi bền vững và viết code chạy tiếp được.</p>
<table class="tbl">
<tr><th></th><th>Google Colab (miễn phí)</th><th>Kaggle Notebooks</th></tr>
<tr><td>GPU</td><td>Thường là T4 (khoảng 15 GB dùng được), không được bảo đảm</td><td>T4 (có lựa chọn 2×T4)</td></tr>
<tr><td>Thời gian</td><td>Mỗi phiên tối đa khoảng 12 giờ, ngắt khi để không; Google không công bố hạn mức cố định</td><td>Hạn mức GPU theo tuần (thường khoảng 30 giờ, xem trong tài khoản), mỗi phiên tối đa 12 giờ</td></tr>
<tr><td>Lưu trữ</td><td>Ổ đĩa phiên bị xoá khi ngắt → lưu vào Google Drive</td><td><code>/kaggle/working</code> được lưu khi “Save Version”</td></tr>
<tr><td>Hợp với</td><td>Thử nhanh, tương tác</td><td>Chạy dài không cần ngồi canh (“Save &amp; Run All”)</td></tr>
</table>
<p class="hint">Hạn mức thay đổi theo thời gian; xem trang FAQ của Colab và phần cài đặt tài khoản Kaggle.</p>
<h3>Ô code đầu tiên của mọi notebook</h3>
<pre class="code">import torch, platform
print("PyTorch", torch.__version__, "| Python", platform.python_version())
print("CUDA:", torch.cuda.is_available())
if torch.cuda.is_available():
    p = torch.cuda.get_device_properties(0)
    print(p.name, f"{p.total_memory / 1e9:.1f} GB", "| compute capability", f"{p.major}.{p.minor}")
# !nvidia-smi   ← xem GPU đang dùng bao nhiêu bộ nhớ</pre>
<h3>T4 và bfloat16: cái bẫy nhỏ</h3>
<p>T4 thuộc kiến trúc Turing (compute capability 7.5): tensor core hỗ trợ <b>fp16</b> nhưng <b>không hỗ trợ bf16 ở mức phần cứng</b>. Lệnh <code>torch.cuda.is_bf16_supported()</code> vẫn có thể trả về True vì PyTorch giả lập bf16 bằng phần mềm. Code chạy đúng nhưng chậm hơn hẳn. Trên T4: dùng <b>fp16 + GradScaler</b>. Từ Ampere (A100, RTX 30xx) trở lên mới nên dùng bf16.</p>
<pre class="code">major, _ = torch.cuda.get_device_capability()
AMP_DTYPE = torch.bfloat16 if major &gt;= 8 else torch.float16   # T4 (7.5) → fp16</pre>
<h3>Lưu checkpoint để chạy tiếp</h3>
<pre class="code"># Colab: gắn Google Drive
from google.colab import drive
drive.mount("/content/drive")
CKPT = "/content/drive/MyDrive/ckpt/run1.pt"     # Kaggle: "/kaggle/working/run1.pt"

def save_ckpt(epoch, model, opt, sched, scaler, best):
    torch.save({"epoch": epoch, "model": model.state_dict(), "opt": opt.state_dict(),
                "sched": sched.state_dict(), "scaler": scaler.state_dict(), "best": best}, CKPT)

# Khi mở lại notebook:
# ck = torch.load(CKPT, map_location="cuda"); model.load_state_dict(ck["model"]); ...
# start_epoch = ck["epoch"] + 1</pre>
<ul>
<li>Lưu <b>cả optimizer, scheduler, scaler</b>, không chỉ trọng số; thiếu chúng thì chạy tiếp sẽ khác chạy liền.</li>
<li>Dữ liệu lớn: chép từ Drive vào ổ của phiên (<code>/content</code>) trước khi train; đọc trực tiếp từ Drive rất chậm.</li>
<li>Ghi log ra file (không chỉ in ra màn hình) để còn đọc lại sau khi phiên bị ngắt.</li>
</ul>`},

{ id: 2, icon: "📦", t: "Dữ liệu: chia tập, rò rỉ, mất cân bằng", s: "Phần quyết định kết quả nhiều hơn mô hình",
html: `
<p class="lead">Karpathy khuyên bước đầu tiên là “hoà mình vào dữ liệu”: xem hàng trăm mẫu bằng mắt trước khi viết dòng code train nào. Dữ liệu sai thì mô hình tốt cũng vô ích.</p>
<h3>Ba tập, ba vai trò</h3>
<table class="tbl">
<tr><th>Tập</th><th>Dùng để</th><th>Được xem bao nhiêu lần?</th></tr>
<tr><td><b>Train</b></td><td>Cập nhật tham số</td><td>Liên tục</td></tr>
<tr><td><b>Validation</b></td><td>Chọn siêu tham số, chọn checkpoint, early stopping</td><td>Thường xuyên</td></tr>
<tr><td><b>Test</b></td><td>Báo cáo kết quả cuối</td><td><b>Một lần</b>, lúc cuối</td></tr>
</table>
<p>Nhìn test nhiều lần rồi chỉnh theo nó, test sẽ biến thành validation thứ hai và con số báo cáo bị thổi phồng.</p>
<h3>Rò rỉ dữ liệu (data leakage)</h3>
<p>Rò rỉ là khi thông tin từ tập đánh giá “lọt” vào lúc train, làm kết quả đẹp giả. Dấu hiệu: điểm cao bất thường, rồi sụp khi dùng thật.</p>
<div class="wg" data-wg="leak"></div>
<h3>Mất cân bằng lớp</h3>
<ul>
<li>Chia tập theo <b>tỉ lệ lớp</b> (stratified split) để lớp hiếm có mặt ở mọi tập.</li>
<li>Báo cáo <b>macro-F1</b> bên cạnh accuracy (Bài 6).</li>
<li>Cân nhắc <b>trọng số lớp</b> trong loss hoặc lấy mẫu lại (oversampling) cho lớp hiếm; chỉ làm trên tập train.</li>
</ul>
<pre class="code">from sklearn.model_selection import train_test_split
tr, tmp = train_test_split(df, test_size=0.2, stratify=df["label"], random_state=42)
va, te = train_test_split(tmp, test_size=0.5, stratify=tmp["label"], random_state=42)
# Có nhóm (cùng người, cùng file gốc, cùng họ mã độc...)? → GroupShuffleSplit / StratifiedGroupKFold</pre>
<h3>Dataset và DataLoader trong PyTorch</h3>
<pre class="code">from torch.utils.data import Dataset, DataLoader

class TextDS(Dataset):
    def __init__(self, texts, labels): self.x, self.y = texts, labels
    def __len__(self): return len(self.x)
    def __getitem__(self, i): return self.x[i], self.y[i]

train_dl = DataLoader(TextDS(xtr, ytr), batch_size=32, shuffle=True,
                      num_workers=2, pin_memory=True, drop_last=True)
val_dl = DataLoader(TextDS(xva, yva), batch_size=64, shuffle=False, num_workers=2)</pre>
<p class="tip">💡 <b>shuffle=True</b> cho train, <b>False</b> cho val/test. Quên shuffle khi dữ liệu xếp theo lớp, mô hình sẽ học “lớp của đoạn này” thay vì học đặc trưng.</p>
<p class="tip">💡 Augmentation (lật ảnh, cắt ngẫu nhiên…) chỉ áp dụng cho <b>train</b>. Chuẩn hoá (mean/std) tính trên train rồi dùng lại cho val/test.</p>`},

{ id: 3, icon: "⛰️", t: "Gradient descent và learning rate", s: "Đi xuống dốc trong sương mù",
html: `
<p class="lead">Hình dung bạn đứng trên núi trong sương mù, chỉ cảm được độ dốc dưới chân. Gradient descent là: bước một bước theo hướng dốc xuống nhất, rồi cảm lại, rồi bước tiếp.</p>
<h3>Công thức</h3>
<p style="text-align:center;font-size:18px"><b>θ ← θ − η · ∇L(θ)</b></p>
<ul>
<li><b>∇L(θ)</b>: gradient, hướng làm loss tăng nhanh nhất (nên ta đi ngược lại).</li>
<li><b>η</b> (learning rate, LR): độ dài bước. Đây là siêu tham số <b>quan trọng nhất</b>.</li>
<li><b>Mini-batch</b>: tính gradient trên một nhóm nhỏ mẫu thay vì toàn bộ dữ liệu → nhanh hơn, có “nhiễu” giúp thoát chỗ kẹt.</li>
</ul>
<h3>Learning rate quá nhỏ, vừa, quá lớn</h3>
<div class="wg" data-wg="lrmini"></div>
<p class="tip">🔬 Gradient ∇L(θ) được tính ra sao cho hàng triệu tham số? Xem <a href="#/l/16">Bài 17</a>: backprop từ đầu bằng NumPy.</p>
<h3>Momentum và Adam</h3>
<table class="tbl">
<tr><th>Optimizer</th><th>Ý tưởng</th><th>Ghi chú</th></tr>
<tr><td><b>SGD</b></td><td>Đi đúng theo gradient hiện tại</td><td>Đơn giản; dễ dao động trong thung lũng hẹp</td></tr>
<tr><td><b>SGD + momentum</b></td><td>Giữ “quán tính” của các bước trước (thường β = 0,9)</td><td>Đi nhanh dọc thung lũng, bớt lắc ngang; vẫn rất phổ biến cho CNN</td></tr>
<tr><td><b>Adam / AdamW</b></td><td>Momentum + tự điều chỉnh bước cho từng tham số theo độ lớn gradient</td><td>Mặc định tốt cho Transformer; AdamW tách weight decay đúng cách</td></tr>
</table>
<p class="more">📉 Thử trên mặt loss 2 chiều trong <a href="#/gd">Mô phỏng gradient descent</a>: kéo LR, bật momentum, so sánh SGD với Adam trên thung lũng hẹp và mặt có hai hố.</p>
<h3>Điểm khởi đầu hợp lý cho LR</h3>
<table class="tbl">
<tr><th>Tình huống</th><th>LR thường dùng để bắt đầu</th></tr>
<tr><td>Train từ đầu với Adam/AdamW</td><td>khoảng 1e-3 đến 3e-4</td></tr>
<tr><td>Fine-tune BERT / PhoBERT toàn bộ</td><td>2e-5 đến 5e-5 (dải bài báo BERT đề xuất)</td></tr>
<tr><td>Fine-tune CNN pretrained với SGD</td><td>khoảng 1e-2 đến 1e-3, phần backbone nhỏ hơn đầu ra</td></tr>
<tr><td>LoRA / QLoRA cho LLM</td><td>khoảng 1e-4 đến 2e-4</td></tr>
</table>
<p class="hint">Đây chỉ là điểm xuất phát. Luôn thử vài giá trị cách nhau khoảng 3 lần (1e-4, 3e-4, 1e-3) và nhìn đường cong loss.</p>`},

{ id: 4, icon: "🔁", t: "Vòng lặp train trong PyTorch", s: "Năm dòng quan trọng nhất và các lỗi kinh điển",
html: `
<p class="lead">Thư viện cấp cao (Hugging Face Trainer, Lightning…) giấu vòng lặp đi. Tự viết nó ít nhất một lần giúp bạn hiểu và debug mọi thứ phía sau.</p>
<h3>Ví dụ đầy đủ: CNN nhỏ cho Fashion-MNIST</h3>
<pre class="code">import torch, torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import datasets, transforms

dev = "cuda" if torch.cuda.is_available() else "cpu"
tf = transforms.Compose([transforms.ToTensor(), transforms.Normalize((0.286,), (0.353,))])
tr = datasets.FashionMNIST("data", train=True, download=True, transform=tf)
va = datasets.FashionMNIST("data", train=False, download=True, transform=tf)
train_dl = DataLoader(tr, batch_size=128, shuffle=True, num_workers=2)
val_dl = DataLoader(va, batch_size=256)

model = nn.Sequential(
    nn.Conv2d(1, 32, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Conv2d(32, 64, 3, padding=1), nn.ReLU(), nn.MaxPool2d(2),
    nn.Flatten(), nn.Linear(64 * 7 * 7, 128), nn.ReLU(), nn.Dropout(0.3),
    nn.Linear(128, 10)).to(dev)
loss_fn = nn.CrossEntropyLoss()
opt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-4)

for epoch in range(10):
    model.train()                                  # bật dropout / batchnorm chế độ train
    for x, y in train_dl:
        x, y = x.to(dev), y.to(dev)
        logits = model(x)                          # 1. forward
        loss = loss_fn(logits, y)                  # 2. loss
        opt.zero_grad(set_to_none=True)            # 3. xoá gradient cũ
        loss.backward()                            # 4. backward: tính gradient
        opt.step()                                 # 5. cập nhật tham số
    model.eval()                                   # tắt dropout, batchnorm dùng thống kê đã học
    correct = n = 0
    with torch.no_grad():                          # không lưu đồ thị tính gradient khi đánh giá
        for x, y in val_dl:
            x, y = x.to(dev), y.to(dev)
            correct += (model(x).argmax(1) == y).sum().item(); n += len(y)
    print(f"epoch {epoch} | loss cuối {loss.item():.3f} | val acc {correct / n:.3f}")</pre>
<p class="tip">🔬 Muốn biết <code>loss.backward()</code> thật sự làm gì, và tự lắp mô hình thay cho <code>nn.Sequential</code>: xem <a href="#/l/16">Bài 17</a> và <a href="#/l/17">Bài 18</a>.</p>
<h3>Tìm lỗi trong vòng lặp</h3>
<div class="wg" data-wg="loopbug"></div>
<h3>Những điều hay quên</h3>
<ul>
<li><code>nn.CrossEntropyLoss</code> nhận <b>logits</b> (chưa qua softmax) và nhãn là <b>chỉ số lớp</b> kiểu long. Thêm softmax trước nó là lỗi kinh điển.</li>
<li><code>loss.item()</code> khi ghi log; cộng dồn <code>loss</code> (tensor) qua nhiều bước sẽ giữ cả đồ thị trong bộ nhớ.</li>
<li>Mô hình và dữ liệu phải cùng thiết bị (<code>.to(dev)</code>).</li>
</ul>`},

{ id: 5, icon: "📏", t: "Loss, metric và đánh giá", s: "Vì sao accuracy 95% có thể là mô hình vô dụng",
html: `
<p class="lead"><b>Loss</b> là thứ mô hình tối ưu (cần khả vi). <b>Metric</b> là thứ bạn quan tâm và báo cáo. Hai thứ này thường khác nhau.</p>
<h3>Hàm loss hay dùng</h3>
<table class="tbl">
<tr><th>Bài toán</th><th>Loss</th><th>Ghi chú</th></tr>
<tr><td>Phân loại nhiều lớp</td><td>Cross-entropy</td><td>Có <code>label_smoothing</code> (vd 0,1) để mô hình bớt tự tin thái quá</td></tr>
<tr><td>Nhiều nhãn cùng lúc (multi-label)</td><td>BCEWithLogits</td><td>Mỗi nhãn là một bài toán có/không; dùng cho ABSA dạng nhiều khía cạnh</td></tr>
<tr><td>Hồi quy</td><td>MSE / L1 / Huber</td><td>Huber ít nhạy với điểm ngoại lai</td></tr>
<tr><td>Sinh văn bản (LLM)</td><td>Cross-entropy trên token tiếp theo</td><td>Thường chỉ tính trên phần trả lời (Bài 15)</td></tr>
</table>
<h3>Accuracy đánh lừa khi lớp mất cân bằng</h3>
<div class="wg" data-wg="imbalance"></div>
<h3>Bộ metric nên báo cáo cho phân loại</h3>
<ul>
<li><b>Precision</b> (trong các dự đoán là X, bao nhiêu đúng), <b>recall</b> (trong các mẫu thật là X, bắt được bao nhiêu), <b>F1</b> (trung bình điều hoà của hai cái).</li>
<li><b>Macro-F1</b>: trung bình F1 các lớp, mỗi lớp nặng như nhau. <b>Weighted-F1</b>: theo số mẫu mỗi lớp.</li>
<li><b>Ma trận nhầm lẫn</b>: xem lớp nào bị nhầm với lớp nào. Hữu ích hơn mọi con số tổng.</li>
</ul>
<pre class="code">from sklearn.metrics import classification_report, confusion_matrix, f1_score
print(classification_report(y_true, y_pred, digits=4))
print("macro-F1:", f1_score(y_true, y_pred, average="macro"))
print(confusion_matrix(y_true, y_pred))</pre>
<p class="tip">🔬 Chọn ngưỡng, ROC/PR, calibration, khoảng tin cậy và phân tích lỗi: <a href="#/l/19">Bài 20</a>.</p>
<p class="tip">💡 Luôn có <b>baseline ngốc</b> để so: đoán lớp nhiều nhất, hoặc TF-IDF + Logistic Regression cho văn bản. Mô hình sâu không vượt được baseline đơn giản thì có vấn đề ở đâu đó.</p>`},

{ id: 6, icon: "🎯", t: "Overfitting, underfitting và regularization", s: "Đọc khoảng cách giữa train và validation",
html: `
<p class="lead">Mục tiêu không phải loss train thấp nhất, mà là <b>làm tốt trên dữ liệu chưa thấy</b>. Hai đường cong train và validation kể cho bạn biết mô hình đang ở đâu.</p>
<div class="wg" data-wg="fit"></div>
<table class="tbl">
<tr><th>Triệu chứng</th><th>Chẩn đoán</th><th>Thử</th></tr>
<tr><td>Train cao, val cao, gần nhau</td><td><b>Underfit</b>: mô hình chưa học đủ</td><td>Mô hình lớn hơn, train lâu hơn, LR phù hợp hơn, bớt regularization</td></tr>
<tr><td>Train thấp, val cao dần lên</td><td><b>Overfit</b>: học thuộc tập train</td><td>Thêm dữ liệu / augmentation, weight decay, dropout, early stopping, mô hình nhỏ hơn</td></tr>
<tr><td>Cả hai thấp, gần nhau</td><td>Ổn</td><td>Kiểm tra trên test một lần, rồi dừng</td></tr>
</table>
<h3>Các kỹ thuật regularization</h3>
<ul>
<li><b>Thêm dữ liệu</b>: hiệu quả nhất, nếu làm được.</li>
<li><b>Data augmentation</b>: lật, cắt, xoay ảnh; với văn bản thì thay từ đồng nghĩa, dịch ngược (cẩn thận làm đổi nhãn).</li>
<li><b>Weight decay</b> (AdamW: thường 0,01 với Transformer).</li>
<li><b>Dropout</b>: tắt ngẫu nhiên một phần nơ-ron khi train.</li>
<li><b>Early stopping</b>: dừng khi metric val không cải thiện sau N lần đánh giá, giữ checkpoint tốt nhất.</li>
<li><b>Label smoothing</b>, <b>mô hình nhỏ hơn</b>, <b>đóng băng</b> bớt lớp khi fine-tune.</li>
</ul>
<p class="more">🩺 Luyện mắt đọc đường cong trong <a href="#/doctor">Bác sĩ đường cong loss</a>, hoặc dán log train của bạn để nhận chẩn đoán.</p>`},

{ id: 7, icon: "📈", t: "Optimizer và lịch learning rate", s: "AdamW, warmup, cosine, batch size, gradient clipping",
html: `
<p class="lead">LR không cần cố định suốt quá trình. Bắt đầu nhẹ nhàng (warmup), học mạnh ở giữa, rồi giảm dần để “hạ cánh” vào vùng tốt: đó là công thức của hầu hết lần train hiện đại.</p>
<h3>Các lịch LR phổ biến</h3>
<div class="wg" data-wg="sched"></div>
<table class="tbl">
<tr><th>Lịch</th><th>Dùng khi</th></tr>
<tr><td><b>Warmup + giảm tuyến tính</b></td><td>Mặc định của Hugging Face Trainer; fine-tune Transformer</td></tr>
<tr><td><b>Warmup + cosine</b></td><td>Train dài, LLM, nhiều bài báo hiện nay</td></tr>
<tr><td><b>OneCycle</b></td><td>CNN, train nhanh trong số epoch cố định</td></tr>
<tr><td><b>Giảm khi chững</b> (ReduceLROnPlateau)</td><td>Chưa biết train bao lâu; giảm LR khi val không cải thiện</td></tr>
</table>
<pre class="code">from transformers import get_cosine_schedule_with_warmup
total = len(train_dl) * EPOCHS
sched = get_cosine_schedule_with_warmup(opt, num_warmup_steps=int(0.06 * total), num_training_steps=total)
# trong vòng lặp, sau opt.step():  sched.step()</pre>
<h3>Vì sao cần warmup?</h3>
<p>Ở những bước đầu, Adam chưa có ước lượng ổn định về độ lớn gradient, và trọng số mới khởi tạo (như đầu phân loại) còn ngẫu nhiên. Bước lớn ngay lúc này dễ làm hỏng trọng số pretrained. Warmup tăng LR dần từ 0 trong vài phần trăm số bước đầu.</p>
<h3>Batch size và learning rate</h3>
<ul>
<li>Batch lớn hơn → gradient ít nhiễu hơn → thường dùng được LR lớn hơn. Quy tắc kinh nghiệm với SGD: nhân batch lên k lần thì nhân LR lên khoảng k lần (Goyal và cộng sự, 2017), kèm warmup.</li>
<li>Với Adam, quan hệ không tuyến tính như vậy; khi đổi batch, hãy dò lại LR.</li>
<li>Batch quá nhỏ (1–4) làm BatchNorm kém ổn định; Transformer dùng LayerNorm nên ít bị hơn.</li>
</ul>
<h3>Gradient clipping</h3>
<p>Giới hạn độ lớn (norm) của gradient, thường là 1,0, để một batch “dị” không làm nổ trọng số. Hugging Face Trainer bật sẵn (<code>max_grad_norm=1.0</code>).</p>
<pre class="code">torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)   # giữa backward() và step()</pre>`},

{ id: 8, icon: "⚡", t: "Train nhanh hơn, ít VRAM hơn", s: "Mixed precision, gradient accumulation, checkpointing",
html: `
<p class="lead">Lỗi bạn sẽ gặp nhiều nhất trên Colab: <code>CUDA out of memory</code>. Hiểu bộ nhớ GPU đi đâu giúp bạn sửa có chủ đích thay vì giảm batch size mò mẫm.</p>
<h3>Bộ nhớ GPU đi đâu?</h3>
<table class="tbl">
<tr><th>Phần</th><th>Full fine-tune với AdamW + mixed precision</th></tr>
<tr><td>Trọng số</td><td>2 byte/tham số (fp16) + 4 byte bản fp32 gốc</td></tr>
<tr><td>Gradient</td><td>2 byte/tham số</td></tr>
<tr><td>Trạng thái Adam (m, v)</td><td>8 byte/tham số</td></tr>
<tr><td><b>Cộng</b></td><td><b>khoảng 16 byte/tham số</b>, chưa tính activation (theo phân tích trong bài báo ZeRO)</td></tr>
<tr><td>Activation</td><td>Tăng theo batch × độ dài chuỗi × số lớp; thường là phần lớn nhất với chuỗi dài</td></tr>
</table>
<p>Ví dụ: mô hình 1 tỉ tham số cần khoảng 16 GB chỉ cho trọng số + gradient + optimizer, đã vượt T4. Đó là lý do LoRA / QLoRA (Bài 14) tồn tại.</p>
<h3>Mixed precision trên T4 (fp16)</h3>
<pre class="code">scaler = torch.amp.GradScaler("cuda")
for x, y in train_dl:
    x, y = x.to(dev, non_blocking=True), y.to(dev, non_blocking=True)
    with torch.autocast(device_type="cuda", dtype=torch.float16):
        loss = loss_fn(model(x), y)
    opt.zero_grad(set_to_none=True)
    scaler.scale(loss).backward()        # nhân loss lên để gradient fp16 không bị tròn về 0
    scaler.unscale_(opt)                 # trả gradient về đúng thang trước khi clip
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    scaler.step(opt); scaler.update()</pre>
<p class="hint">Với bf16 (A100, RTX 30xx trở lên) không cần GradScaler.</p>
<h3>Gradient accumulation: batch lớn trên GPU nhỏ</h3>
<div class="wg" data-wg="accum"></div>
<pre class="code">ACC = 4                                   # batch hiệu dụng = 8 × 4 = 32
for i, (x, y) in enumerate(train_dl):     # DataLoader batch_size=8
    with torch.autocast(device_type="cuda", dtype=torch.float16):
        loss = loss_fn(model(x.to(dev)), y.to(dev)) / ACC   # chia để trung bình đúng
    scaler.scale(loss).backward()
    if (i + 1) % ACC == 0:
        scaler.step(opt); scaler.update(); opt.zero_grad(set_to_none=True); sched.step()</pre>
<h3>Các cách khác</h3>
<ul>
<li><b>Gradient checkpointing</b>: không lưu activation giữa các lớp, tính lại khi backward. Tiết kiệm nhiều bộ nhớ, chậm hơn khoảng 20–30%. Hugging Face: <code>model.gradient_checkpointing_enable()</code>.</li>
<li><b>Giảm độ dài chuỗi</b> (max_length): activation của attention tăng nhanh theo độ dài. Xem phân bố độ dài thật trước khi chọn.</li>
<li><b>Optimizer 8-bit</b> (bitsandbytes): giảm bộ nhớ trạng thái Adam khoảng 4 lần.</li>
<li><b>DataLoader</b>: <code>num_workers</code>, <code>pin_memory=True</code>. Nếu GPU-Util trong <code>nvidia-smi</code> thấp, nút thắt có thể là đọc dữ liệu chứ không phải GPU.</li>
<li><b>torch.compile(model)</b>: có thể nhanh hơn trên GPU mới; lần chạy đầu tốn thời gian biên dịch.</li>
</ul>
<p class="more">🧮 Ước lượng trước khi chạy bằng <a href="#/vram">Máy tính VRAM</a>.</p>`},

{ id: 9, icon: "🐞", t: "Debug khi train hỏng", s: "Overfit một batch, loss ban đầu, NaN, loss không giảm",
html: `
<p class="lead">Code train sai hiếm khi báo lỗi; nó chỉ cho kết quả <b>kém hơn một chút</b>. Vì vậy cần các phép thử nhỏ, rẻ, có đáp án biết trước.</p>
<h3>Năm phép thử trước khi train thật</h3>
<ol class="flow">
<li><b>Nhìn dữ liệu ngay trước khi vào mô hình</b>: in vài batch (ảnh sau augmentation, token sau tokenizer, nhãn tương ứng). Rất nhiều lỗi nằm ở đây.</li>
<li><b>Loss lúc khởi tạo</b>: với C lớp cân bằng, cross-entropy ban đầu ≈ ln(C). 10 lớp → khoảng 2,30; 3 lớp → khoảng 1,10. Lệch xa là có vấn đề.</li>
<li><b>Overfit một batch</b>: train lặp đi lặp lại trên đúng 1 batch nhỏ; loss phải về gần 0. Không về được nghĩa là mô hình, loss hoặc nhãn đang sai.</li>
<li><b>Baseline đơn giản</b>: so với đoán lớp nhiều nhất hoặc mô hình tuyến tính.</li>
<li><b>Chạy nhanh toàn bộ pipeline</b> với 1% dữ liệu, 1 epoch: kiểm tra lưu checkpoint, đánh giá, ghi log đều chạy trước khi đốt 3 giờ GPU.</li>
</ol>
<pre class="code">xb, yb = next(iter(train_dl)); xb, yb = xb[:16].to(dev), yb[:16].to(dev)
for step in range(300):                    # phép thử overfit một batch
    loss = loss_fn(model(xb), yb)
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 50 == 0: print(step, round(loss.item(), 4))   # phải giảm về gần 0</pre>
<h3>Triệu chứng → nguyên nhân hay gặp</h3>
<div class="wg" data-wg="debug"></div>
<p class="more">🩺 Có log thật? Dán vào <a href="#/doctor">Bác sĩ đường cong loss</a>.</p>`},

{ id: 10, icon: "🧾", t: "Theo dõi thí nghiệm và tái lập kết quả", s: "Seed, config, log, so sánh công bằng",
html: `
<p class="lead">Sau 20 lần chạy, câu hỏi “lần nào là tốt nhất, và nó dùng cấu hình gì?” sẽ đến. Hãy chuẩn bị từ lần chạy đầu tiên.</p>
<h3>Mỗi lần chạy cần lưu</h3>
<ul>
<li><b>Config</b> đầy đủ (model, LR, batch, epoch, seed, max_length, phiên bản thư viện) ra file JSON/YAML.</li>
<li><b>Log</b> loss/metric theo bước: TensorBoard, Weights &amp; Biases, MLflow, hoặc đơn giản là CSV.</li>
<li><b>Checkpoint tốt nhất</b> theo metric val, kèm số epoch.</li>
<li><b>Commit git</b> của code lúc chạy.</li>
</ul>
<pre class="code">import random, numpy as np, torch, json, time
def set_seed(s):
    random.seed(s); np.random.seed(s); torch.manual_seed(s); torch.cuda.manual_seed_all(s)
cfg = {"model": "vinai/phobert-base-v2", "lr": 2e-5, "bs": 16, "epochs": 5, "seed": 42,
       "torch": torch.__version__, "time": time.strftime("%Y-%m-%d %H:%M")}
set_seed(cfg["seed"]); json.dump(cfg, open("run_config.json", "w"), ensure_ascii=False, indent=2)</pre>
<p class="hint">Seed giúp kết quả gần giống nhau giữa các lần chạy, nhưng trên GPU vẫn có thể lệch nhẹ do phép toán không tất định. Tái lập tuyệt đối cần thêm cài đặt (và chậm hơn); với nghiên cứu, báo cáo trung bình nhiều seed quan trọng hơn.</p>
<h3>So sánh công bằng</h3>
<div class="wg" data-wg="seeds"></div>
<ul>
<li>Chạy <b>ít nhất 3 seed</b> cho mỗi cấu hình quan trọng; báo cáo <b>trung bình ± độ lệch chuẩn</b>.</li>
<li>Đổi <b>một thứ mỗi lần</b> (ablation) để biết cái gì thật sự tạo ra cải thiện.</li>
<li>Các mô hình so sánh phải dùng <b>cùng tập chia</b>, cùng tiền xử lý, cùng ngân sách tinh chỉnh siêu tham số.</li>
</ul>
<div class="pr" data-p="Đây là bảng kết quả các lần chạy của tôi (mỗi dòng: cấu hình, seed, metric val, metric test):
[dán bảng]
Bài toán: [mô tả]. Hãy: (1) tính trung bình ± độ lệch chuẩn theo từng cấu hình, (2) cho biết khác biệt nào có thể chỉ do nhiễu giữa các seed, (3) đề xuất 3 thí nghiệm ablation tiếp theo, mỗi cái chỉ đổi một yếu tố. Không kết luận vượt quá những gì số liệu cho thấy."></div>`},

{ id: 11, icon: "🖼️", t: "Transfer learning với ảnh (CNN)", s: "Đóng băng, mở băng và LR theo từng phần",
html: `
<p class="lead">Mô hình train trên ImageNet đã biết nhận cạnh, kết cấu, hình dạng. Dùng lại chúng cho bài toán của bạn (ví dụ phân loại ảnh hoá từ file mã độc) thường tốt hơn và nhanh hơn nhiều so với train từ đầu.</p>
<h3>Chọn chiến lược</h3>
<div class="wg" data-wg="freeze"></div>
<h3>Code: fine-tune ResNet-18 với torchvision</h3>
<pre class="code">import torch, torch.nn as nn
from torchvision import datasets, models, transforms

w = models.ResNet18_Weights.DEFAULT
model = models.resnet18(weights=w)
model.fc = nn.Linear(model.fc.in_features, NUM_CLASSES)      # thay đầu phân loại

norm = transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
train_tf = transforms.Compose([transforms.Resize((224, 224)), transforms.RandomHorizontalFlip(),
                               transforms.ToTensor(), norm])
val_tf = transforms.Compose([transforms.Resize((224, 224)), transforms.ToTensor(), norm])
train_ds = datasets.ImageFolder("data/train", transform=train_tf)   # data/train/&lt;lớp&gt;/*.png
val_ds = datasets.ImageFolder("data/val", transform=val_tf)

# Giai đoạn 1: đóng băng backbone, chỉ train đầu mới
for p in model.parameters(): p.requires_grad = False
for p in model.fc.parameters(): p.requires_grad = True
opt = torch.optim.AdamW(model.fc.parameters(), lr=1e-3)
# ... train 2–3 epoch ...

# Giai đoạn 2: mở băng, LR nhỏ cho backbone, lớn hơn cho đầu
for p in model.parameters(): p.requires_grad = True
opt = torch.optim.AdamW([
    {"params": [p for n, p in model.named_parameters() if not n.startswith("fc.")], "lr": 1e-4},
    {"params": model.fc.parameters(), "lr": 1e-3}], weight_decay=1e-4)</pre>
<h3>Lưu ý theo loại ảnh</h3>
<ul>
<li><b>Augmentation phải hợp nghĩa</b>: lật ngang ảnh mèo không sao, nhưng ảnh hoá từ file nhị phân có cấu trúc theo hàng byte; lật hay xoay có thể tạo mẫu vô nghĩa. Hãy tự hỏi “biến đổi này có giữ nguyên nhãn không?”.</li>
<li><b>Resize</b> ảnh mã độc có kích thước khác nhau làm méo cấu trúc; cân nhắc cắt / đệm, hoặc so sánh vài cách và báo cáo.</li>
<li><b>Chuẩn hoá</b> theo mean/std của ImageNet khi dùng trọng số ImageNet.</li>
<li>Ảnh xám vẫn dùng được: <code>ImageFolder</code> mặc định chuyển sang RGB.</li>
</ul>
<p class="more">🧪 <a href="#/gen">Bộ sinh script</a> có mẫu “Phân loại ảnh” với vòng lặp PyTorch đầy đủ: AMP, scheduler, early stopping, checkpoint chạy tiếp.</p>`},

{ id: 12, icon: "📝", t: "Fine-tune Transformer cho văn bản", s: "Tokenizer, Trainer, PhoBERT và tách từ tiếng Việt",
html: `
<p class="lead">Với phân loại văn bản (cảm xúc, chủ đề, ABSA dạng câu), fine-tune một encoder như PhoBERT hay XLM-R vẫn là lựa chọn mạnh, rẻ và nhanh so với LLM.</p>
<p class="tip">🔬 Bên trong PhoBERT là các khối Transformer: <a href="#/l/18">Bài 19</a> tự viết attention và một mini-GPT.</p>
<h3>Tokenizer: văn bản thành số</h3>
<ul>
<li>Mỗi mô hình có tokenizer riêng: phải dùng <b>đúng tokenizer</b> của checkpoint.</li>
<li><code>max_length</code>: chuỗi dài hơn bị cắt. PhoBERT có độ dài tối đa 256 token.</li>
<li><b>PhoBERT cần văn bản đã tách từ</b> (word-segmented) bằng RDRSegmenter của VnCoreNLP, như lúc pre-train. Bỏ qua bước này, mô hình vẫn chạy nhưng thường kém hơn.</li>
</ul>
<div class="wg" data-wg="tokenize"></div>
<pre class="code"># pip install py_vncorenlp   (cần Java; nếu thiếu: !apt-get -y install default-jre)
import py_vncorenlp, os
os.makedirs("/content/vncorenlp", exist_ok=True)
py_vncorenlp.download_model(save_dir="/content/vncorenlp")
seg = py_vncorenlp.VnCoreNLP(annotators=["wseg"], save_dir="/content/vncorenlp")
" ".join(seg.word_segment("Nhân viên phục vụ rất nhiệt tình"))
# → "Nhân_viên phục_vụ rất nhiệt_tình"   (từ ghép được nối bằng dấu gạch dưới)</pre>
<h3>Hugging Face Trainer</h3>
<pre class="code"># transformers &gt;= 5
import numpy as np
from datasets import load_dataset
from sklearn.metrics import f1_score
from transformers import (AutoTokenizer, AutoModelForSequenceClassification,
                          TrainingArguments, Trainer, EarlyStoppingCallback)

NAME = "vinai/phobert-base-v2"
ds = load_dataset("csv", data_files={"train": "train.csv", "validation": "val.csv"})  # cột text, label
tok = AutoTokenizer.from_pretrained(NAME)
ds = ds.map(lambda b: tok(b["text"], truncation=True, max_length=256), batched=True)
model = AutoModelForSequenceClassification.from_pretrained(NAME, num_labels=3)

def metrics(p):
    pred = np.argmax(p.predictions, axis=-1)
    return {"acc": float((pred == p.label_ids).mean()),
            "f1": f1_score(p.label_ids, pred, average="macro")}

args = TrainingArguments(
    output_dir="out", learning_rate=2e-5, num_train_epochs=5,
    per_device_train_batch_size=16, per_device_eval_batch_size=64,
    weight_decay=0.01, warmup_steps=0.06,          # v5: số thực &lt; 1 = tỉ lệ số bước
    eval_strategy="epoch", save_strategy="epoch", save_total_limit=2,
    load_best_model_at_end=True, metric_for_best_model="f1",
    fp16=True, logging_steps=50, seed=42, report_to="none")
trainer = Trainer(model=model, args=args, train_dataset=ds["train"], eval_dataset=ds["validation"],
                  processing_class=tok, compute_metrics=metrics,
                  callbacks=[EarlyStoppingCallback(early_stopping_patience=2)])
trainer.train()</pre>
<p class="hint">Transformers v5 đã đổi vài tên: <code>processing_class</code> thay cho <code>tokenizer</code>, <code>eval_strategy</code> thay cho <code>evaluation_strategy</code>, <code>warmup_steps</code> nhận số thực thay cho <code>warmup_ratio</code>, <code>dtype</code> thay cho <code>torch_dtype</code>. Ví dụ cũ trên mạng có thể báo lỗi hoặc cảnh báo.</p>
<p class="tip">💡 PhoBERT-base-v2 dùng giấy phép AGPL-3.0, còn phobert-base / phobert-large dùng MIT. Nếu sản phẩm có thể dùng thương mại, hãy đọc kỹ giấy phép.</p>`},

{ id: 13, icon: "🧩", t: "LoRA và QLoRA", s: "Train 1% tham số, vừa GPU 15 GB",
html: `
<p class="lead">Fine-tune toàn bộ một LLM 7B cần hơn 100 GB bộ nhớ. LoRA chỉ train vài triệu tham số thêm vào; QLoRA nén phần còn lại xuống 4 bit. Nhờ đó LLM vài tỉ tham số fine-tune được trên T4.</p>
<h3>Ý tưởng của LoRA</h3>
<p>Thay vì cập nhật cả ma trận trọng số W (kích thước d × k), LoRA giữ W đóng băng và học một thay đổi có <b>hạng thấp</b>: <b>ΔW = B · A</b>, với B có kích thước d × r, A có kích thước r × k, và r nhỏ (8, 16, 32). Đầu ra của lớp thành W·x + (α/r)·B·A·x.</p>
<div class="wg" data-wg="lora"></div>
<ul>
<li>Bài báo LoRA (Hu và cộng sự, 2021): với GPT-3 175B, giảm số tham số cần train khoảng 10.000 lần và bộ nhớ GPU khoảng 3 lần, chất lượng ngang fine-tune toàn bộ.</li>
<li>Sau khi train, có thể <b>gộp</b> B·A vào W nên suy luận không chậm hơn; hoặc giữ adapter riêng (vài chục MB) để đổi qua lại.</li>
</ul>
<h3>QLoRA</h3>
<p>QLoRA (Dettmers và cộng sự, 2023) lượng tử hoá mô hình gốc xuống <b>4 bit</b> rồi train LoRA phía trên, với ba ý chính: kiểu dữ liệu <b>NF4</b>, <b>double quantization</b> (lượng tử hoá cả hằng số lượng tử), và <b>paged optimizer</b> để tránh đột biến bộ nhớ. Bài báo fine-tune được mô hình 65B trên một GPU 48 GB mà vẫn giữ chất lượng như fine-tune 16 bit.</p>
<h3>Siêu tham số LoRA thường dùng</h3>
<table class="tbl">
<tr><th>Tham số</th><th>Giá trị khởi đầu</th><th>Ý nghĩa</th></tr>
<tr><td><code>r</code></td><td>8–32</td><td>Hạng; lớn hơn = nhiều tham số hơn, linh hoạt hơn</td></tr>
<tr><td><code>lora_alpha</code></td><td>bằng r hoặc 2r</td><td>Hệ số nhân phần LoRA (α/r)</td></tr>
<tr><td><code>target_modules</code></td><td>“all-linear”</td><td>Gắn LoRA vào mọi lớp tuyến tính (QLoRA khuyến nghị)</td></tr>
<tr><td><code>lora_dropout</code></td><td>0–0,1</td><td>Dropout trên nhánh LoRA</td></tr>
<tr><td>learning rate</td><td>1e-4–2e-4</td><td>Lớn hơn fine-tune toàn bộ khá nhiều</td></tr>
</table>
<pre class="code">import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, BitsAndBytesConfig
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
tok = AutoTokenizer.from_pretrained("Qwen/Qwen3-1.7B")

bnb = BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4",
                         bnb_4bit_use_double_quant=True, bnb_4bit_compute_dtype=torch.float16)  # T4: fp16
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-1.7B", quantization_config=bnb,
                                             device_map="auto", dtype=torch.float16)
model = prepare_model_for_kbit_training(model, use_gradient_checkpointing=True)
model = get_peft_model(model, LoraConfig(r=16, lora_alpha=32, lora_dropout=0.05,
                                         target_modules="all-linear", task_type="CAUSAL_LM"))
model.print_trainable_parameters()   # thường dưới 1–2% tổng số tham số</pre>
<p class="more">🧮 Xem LoRA / QLoRA tiết kiệm bao nhiêu bộ nhớ trong <a href="#/vram">Máy tính VRAM</a>.</p>`},

{ id: 14, icon: "💬", t: "Fine-tune LLM theo chỉ dẫn (SFT)", s: "Định dạng dữ liệu, chỉ tính loss phần trả lời, đánh giá",
html: `
<p class="lead">Supervised fine-tuning (SFT) dạy LLM làm theo một kiểu chỉ dẫn cụ thể: ví dụ đọc câu đánh giá tiếng Việt rồi trả về các cặp (khía cạnh, cảm xúc) đúng định dạng JSON, như hướng InstructABSA.</p>
<h3>Khi nào nên SFT, khi nào chỉ cần prompt?</h3>
<table class="tbl">
<tr><th>Dùng prompt / ví dụ trong prompt</th><th>Nên SFT</th></tr>
<tr><td>Ít dữ liệu, cần làm nhanh</td><td>Có vài trăm đến vài nghìn ví dụ chất lượng</td></tr>
<tr><td>Mô hình lớn qua API đã làm tốt</td><td>Cần mô hình nhỏ chạy riêng, rẻ, ổn định định dạng</td></tr>
<tr><td>Yêu cầu hay thay đổi</td><td>Tác vụ cố định, cần kết quả đồng đều</td></tr>
</table>
<h3>Định dạng dữ liệu</h3>
<p>Dạng <b>prompt / completion</b> theo hội thoại (mỗi dòng một JSON trong file .jsonl). Với dạng này, thư viện TRL mặc định <b>chỉ tính loss trên phần completion</b>, nên mô hình học cách trả lời chứ không học lặp lại câu hỏi:</p>
<pre class="code">{"prompt": [{"role": "user", "content": "Trích các cặp (khía cạnh, cảm xúc) dạng JSON: Pin trâu nhưng camera hơi mờ."}],
 "completion": [{"role": "assistant", "content": "[{\\"aspect\\": \\"pin\\", \\"sentiment\\": \\"positive\\"}, {\\"aspect\\": \\"camera\\", \\"sentiment\\": \\"negative\\"}]"}]}</pre>
<div class="wg" data-wg="chatmask"></div>
<h3>Train với TRL SFTTrainer</h3>
<pre class="code">from datasets import load_dataset
from trl import SFTConfig, SFTTrainer
ds = load_dataset("json", data_files={"train": "train.jsonl", "validation": "val.jsonl"})
cfg = SFTConfig(output_dir="out-sft", max_length=512, num_train_epochs=2,
                per_device_train_batch_size=2, gradient_accumulation_steps=8,
                learning_rate=2e-4, lr_scheduler_type="cosine", warmup_steps=0.03,
                logging_steps=10, eval_strategy="steps", eval_steps=100, save_steps=100,
                fp16=True, gradient_checkpointing=True, report_to="none")
trainer = SFTTrainer(model=model, args=cfg, train_dataset=ds["train"],
                     eval_dataset=ds["validation"], processing_class=tok)   # model: từ Bài 14
trainer.train()
trainer.save_model("adapter-absa")          # chỉ lưu adapter LoRA (vài chục MB)</pre>
<h3>Đánh giá đúng cách</h3>
<ul>
<li><b>Loss eval giảm chưa đủ</b>: hãy sinh câu trả lời trên tập test và chấm bằng metric của bài toán (F1 trên các cặp khía cạnh–cảm xúc, tỉ lệ JSON hợp lệ).</li>
<li>So sánh với <b>mô hình gốc + prompt tốt</b> (few-shot). SFT phải thắng baseline này mới đáng.</li>
<li>Kiểm tra <b>quên kiến thức cũ</b> (catastrophic forgetting): thử vài câu hỏi chung trước và sau SFT.</li>
<li>Dữ liệu ít mà train nhiều epoch dễ học thuộc; theo dõi loss eval và kết quả sinh.</li>
</ul>
<p class="tip">💡 Chất lượng dữ liệu quan trọng hơn số lượng: QLoRA ghi nhận fine-tune trên tập nhỏ nhưng chất lượng cao cho kết quả rất tốt. Vài trăm ví dụ sạch, nhất quán thường hơn hàng chục nghìn ví dụ nhiễu.</p>`},

{ id: 15, icon: "🏁", t: "Dự án cuối và checklist", s: "Từ dữ liệu tới báo cáo, không bỏ sót bước nào",
html: `
<p class="lead">Ghép mọi thứ lại cho một dự án thật: đồ án, NCKH hay khoá luận. Dưới đây là checklist bạn có thể đánh dấu dần; trạng thái được lưu trên trình duyệt.</p>
<p class="tip">🏗️ Muốn thực hành ngay trên dữ liệu thật? Làm <a href="#/project">Dự án minh hoạ: phân loại ảnh vệ tinh EuroSAT</a>: project Python có cấu trúc + notebook Colab / Kaggle, đi đủ mọi bước trong checklist này.</p>
<div class="wg" data-wg="checklist"></div>
<h3>Mẫu bảng kết quả trong báo cáo</h3>
<table class="tbl">
<tr><th>Mô hình</th><th>Val macro-F1</th><th>Test macro-F1</th><th>Tham số train</th><th>Thời gian / GPU</th></tr>
<tr><td>Baseline TF-IDF + LR</td><td>…</td><td>…</td><td>—</td><td>vài giây / CPU</td></tr>
<tr><td>PhoBERT-base (3 seed)</td><td>… ± …</td><td>… ± …</td><td>135M</td><td>… / T4</td></tr>
<tr><td>LLM + QLoRA r=16 (3 seed)</td><td>… ± …</td><td>… ± …</td><td>…M</td><td>… / T4</td></tr>
</table>
<h3>Nhờ AI rà soát kế hoạch thí nghiệm</h3>
<div class="pr" data-p="Tôi sắp train mô hình cho bài toán [mô tả], dữ liệu [số mẫu, số lớp, tỉ lệ lớp, nguồn], GPU [Colab T4 / ..].
Kế hoạch: [mô hình, cách chia tập, metric, siêu tham số, số seed, baseline].
Hãy đóng vai người phản biện: (1) chỉ ra nguy cơ rò rỉ dữ liệu, (2) metric có phù hợp không, (3) baseline đã đủ chưa, (4) thiếu ablation nào, (5) rủi ro hết VRAM hoặc hết thời gian phiên và cách giảm. Đừng viết code, chỉ góp ý kế hoạch."></div>
<p class="more">🎓 Khoá <a href="../prompt_de_tai/prompt_de_tai.html">Prompt làm đề tài</a> giúp bạn viết phần phương pháp và báo cáo kết quả; khoá <a href="../agent_tu_dong/agent_tu_dong.html">Agent &amp; tự động hoá</a> có bài về giao việc cho coding agent.</p>`},

{ id: 16, icon: "🧮", t: "Bên trong mạng nơ-ron: forward và backprop", s: "Gradient được tính thế nào? Tự viết MLP bằng NumPy rồi so với PyTorch",
html: `
<p class="lead">Ở Bài 5, một dòng <code>loss.backward()</code> “tự” tính gradient cho hàng triệu tham số. Bài này mở chiếc hộp đó ra: gradient được tính bằng cách nào, vì sao phải lưu activation, và vì sao mạng sâu có lúc không học nổi.</p>
<p class="tip">🧭 Nên học sau Bài 4 và Bài 5. Chỉ cần nhớ đạo hàm cơ bản: đạo hàm của x² là 2x, và đạo hàm của hàm hợp f(g(x)) là f′(g(x)) · g′(x).</p>
<h3>1. Mạng nơ-ron chỉ là một hàm ghép</h3>
<p>Một mạng phân loại nhỏ gồm hai lớp <b>Linear</b> kẹp một <b>ReLU</b>:</p>
<div class="chain"><span>x</span><span>z₁ = x·W₁ + b₁</span><span>a₁ = ReLU(z₁)</span><span>z₂ = a₁·W₂ + b₂ (logits)</span><span>p = softmax(z₂)</span><span>L = −log p<sub>đúng</sub></span></div>
<table class="tbl">
<tr><th>Đại lượng</th><th>Shape (N mẫu, 2 đặc trưng, 32 nơ-ron ẩn, 2 lớp)</th><th>Ghi chú</th></tr>
<tr><td>x</td><td>[N, 2]</td><td>Mỗi hàng là một mẫu</td></tr>
<tr><td>W₁, b₁</td><td>[2, 32], [32]</td><td>Tham số lớp 1: 2·32 + 32 = 96 số</td></tr>
<tr><td>z₁, a₁</td><td>[N, 32]</td><td>Kết quả trung gian, <b>phải lưu lại</b> cho backward</td></tr>
<tr><td>W₂, b₂</td><td>[32, 2], [2]</td><td>Tham số lớp 2: 66 số</td></tr>
<tr><td>z₂ (logits)</td><td>[N, 2]</td><td>Điểm thô cho từng lớp</td></tr>
</table>
<p><b>Forward pass</b> tính lần lượt từ trái sang phải và giữ lại z₁, a₁… vì bước sau cần chúng. Đó chính là “bộ nhớ activation” ở Bài 9: batch càng lớn, chuỗi càng dài thì càng tốn.</p>
<h3>2. Quy tắc dây chuyền trên đồ thị tính toán</h3>
<p>Nếu L phụ thuộc w qua chuỗi w → z → a → L thì</p>
<p style="text-align:center"><b>∂L/∂w = ∂L/∂a · ∂a/∂z · ∂z/∂w</b></p>
<p>Backward đi <b>ngược</b> đồ thị: mỗi nút nhận gradient từ phía sau (“upstream”), nhân với đạo hàm cục bộ của chính nó rồi chuyển tiếp về phía trước. Mỗi phép tính chỉ cần biết đạo hàm của riêng nó, nên máy tự động hoá được cho mọi mạng, dù dài bao nhiêu. Kéo thử các thanh trượt dưới đây:</p>
<div class="wg" data-wg="gradgraph"></div>
<h3>3. Công thức backward của các khối hay gặp</h3>
<p>Gọi g là gradient của loss theo <b>đầu ra</b> của khối (đã tính xong ở phía sau). Khối cần trả về gradient theo đầu vào và theo tham số của nó:</p>
<table class="tbl">
<tr><th>Khối</th><th>Forward</th><th>Backward</th></tr>
<tr><td>Linear</td><td>out = x·W + b</td><td>∂W = xᵀ·g · ∂b = tổng g theo batch · ∂x = g·Wᵀ</td></tr>
<tr><td>ReLU</td><td>a = max(0, z)</td><td>∂z = g ⊙ [z &gt; 0] (chỗ z âm thì gradient bằng 0)</td></tr>
<tr><td>Sigmoid</td><td>a = σ(z)</td><td>∂z = g ⊙ a(1 − a), tối đa chỉ 0,25·g</td></tr>
<tr><td>Softmax + cross-entropy</td><td>L = −log p<sub>y</sub></td><td>∂z = (p − onehot(y)) / N</td></tr>
<tr><td>MSE</td><td>L = trung bình (ŷ − y)²</td><td>∂ŷ = 2(ŷ − y) / N</td></tr>
<tr><td>Cộng (residual)</td><td>out = x + F(x)</td><td>∂x = g + (phần đi qua F): gradient luôn có đường đi thẳng</td></tr>
</table>
<p>Dòng softmax + cross-entropy rất đẹp: gradient theo logits chính là <b>xác suất dự đoán trừ đáp án</b>. Dự đoán đúng và tự tin thì gradient gần 0; tự tin mà sai thì gradient lớn.</p>
<p class="hint">PyTorch lưu trọng số của <code>nn.Linear</code> dạng [out, in] và tính x·Wᵀ; công thức vẫn như trên, chỉ khác chiều chuyển vị.</p>
<h3>4. Tự viết MLP và backprop bằng NumPy</h3>
<p>Không dùng PyTorch, chỉ NumPy. Mỗi dòng trong phần backward khớp với một dòng của forward, theo thứ tự ngược lại:</p>
<pre class="code">import numpy as np
from sklearn.datasets import make_moons

rng = np.random.default_rng(0)
X, y = make_moons(n_samples=600, noise=0.2, random_state=0)       # X: [600, 2], y: 0/1
Xtr, ytr, Xva, yva = X[:500], y[:500], X[500:], y[500:]

# Mạng 2 -&gt; 32 -&gt; 2, khởi tạo He cho lớp có ReLU
W1 = rng.normal(0, np.sqrt(2 / 2), (2, 32)); b1 = np.zeros(32)
W2 = rng.normal(0, np.sqrt(2 / 32), (32, 2)); b2 = np.zeros(2)

def forward(X):
    z1 = X @ W1 + b1          # [N, 32]
    a1 = np.maximum(z1, 0)    # ReLU
    z2 = a1 @ W2 + b2         # [N, 2] logits
    return z1, a1, z2

def softmax(z):
    z = z - z.max(1, keepdims=True)           # trừ max cho ổn định số học
    e = np.exp(z); return e / e.sum(1, keepdims=True)

lr = 0.1
for step in range(2001):
    i = rng.choice(len(Xtr), 64, replace=False); xb, yb = Xtr[i], ytr[i]
    z1, a1, z2 = forward(xb)
    p = softmax(z2)
    loss = -np.log(p[np.arange(len(yb)), yb]).mean()
    # ---- backward: đi ngược từng lớp theo quy tắc dây chuyền ----
    dz2 = p.copy(); dz2[np.arange(len(yb)), yb] -= 1; dz2 /= len(yb)   # softmax + CE: p - onehot
    dW2 = a1.T @ dz2;  db2 = dz2.sum(0)
    da1 = dz2 @ W2.T
    dz1 = da1 * (z1 &gt; 0)                                             # đạo hàm ReLU
    dW1 = xb.T @ dz1;  db1 = dz1.sum(0)
    # ---- cập nhật (gradient descent) ----
    for P, G in ((W1, dW1), (b1, db1), (W2, dW2), (b2, db2)):
        P -= lr * G
    if step % 500 == 0:
        acc = (forward(Xva)[2].argmax(1) == yva).mean()
        print(f"step {step:4d} | loss {loss:.3f} | val acc {acc:.3f}")</pre>
<pre class="code out">step    0 | loss 1.077 | val acc 0.330
step  500 | loss 0.181 | val acc 0.930
step 1000 | loss 0.103 | val acc 0.950
step 1500 | loss 0.104 | val acc 0.950
step 2000 | loss 0.162 | val acc 0.950</pre>
<p>Loss dao động giữa các bước vì mỗi bước chỉ dùng một batch 64 mẫu ngẫu nhiên (SGD); xu hướng chung vẫn giảm và accuracy validation lên khoảng 95%.</p>
<h3>5. Đối chiếu với autograd của PyTorch</h3>
<p>Autograd làm đúng việc trên nhưng tự động: trong forward nó ghi lại từng phép tính (thuộc tính <code>grad_fn</code>), khi gọi <code>backward()</code> thì duyệt ngược danh sách đó.</p>
<pre class="code">import torch
x = torch.tensor(2.0, requires_grad=True)
y = x ** 2 * 3          # PyTorch ghi lại: y.grad_fn = &lt;MulBackward0 ...&gt;
print(y.grad_fn)
y.backward()            # đi ngược đồ thị: dy/dx = 6x
print(x.grad)           # tensor(12.)</pre>
<p>Hai cách kiểm tra gradient tự viết: so với autograd, và so với <b>sai phân hữu hạn</b> (L(w + ε) − L(w − ε)) / 2ε. Sai phân chỉ dùng để kiểm tra vì quá chậm (mỗi tham số cần hai lần forward), và nên tính bằng float64:</p>
<pre class="code">import numpy as np, torch
import torch.nn.functional as F

rng = np.random.default_rng(1)
xb = rng.normal(size=(8, 2)); yb = rng.integers(0, 2, 8)
W1 = rng.normal(size=(2, 32)); b1 = rng.normal(size=32)
W2 = rng.normal(size=(32, 2)); b2 = rng.normal(size=2)

# 1) Gradient tự tính (giống hệt phần backward ở trên)
z1 = xb @ W1 + b1; a1 = np.maximum(z1, 0); z2 = a1 @ W2 + b2
p = np.exp(z2 - z2.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
dz2 = p.copy(); dz2[np.arange(8), yb] -= 1; dz2 /= 8
dW2 = a1.T @ dz2; dW1 = xb.T @ ((dz2 @ W2.T) * (z1 &gt; 0))

# 2) Gradient của PyTorch autograd
t = lambda a: torch.tensor(a, dtype=torch.float64, requires_grad=True)
tW1, tb1, tW2, tb2 = t(W1), t(b1), t(W2), t(b2)
logits = torch.relu(torch.tensor(xb) @ tW1 + tb1) @ tW2 + tb2
F.cross_entropy(logits, torch.tensor(yb)).backward()
print("dW1 khớp:", np.allclose(dW1, tW1.grad.numpy()), "| dW2 khớp:", np.allclose(dW2, tW2.grad.numpy()))

# 3) Kiểm tra bằng sai phân hữu hạn cho một phần tử
def loss_at(W):
    z = np.maximum(xb @ W + b1, 0) @ W2 + b2
    q = np.exp(z - z.max(1, keepdims=True)); q /= q.sum(1, keepdims=True)
    return -np.log(q[np.arange(8), yb]).mean()
eps = 1e-6; Wp = W1.copy(); Wp[0, 3] += eps; Wm = W1.copy(); Wm[0, 3] -= eps
num = (loss_at(Wp) - loss_at(Wm)) / (2 * eps)
print(f"sai phân: {num:.8f} | backprop: {dW1[0, 3]:.8f}")</pre>
<pre class="code out">dW1 khớp: True | dW2 khớp: True
sai phân: 0.47436563 | backprop: 0.47436563</pre>
<h3>6. Vì sao gradient tiêu biến hoặc bùng nổ</h3>
<p>Gradient ở lớp đầu là <b>tích</b> của rất nhiều đạo hàm cục bộ của mọi lớp phía sau. Nhiều thừa số nhỏ hơn 1 nhân với nhau thì tích tiến về 0 (tiêu biến, lớp đầu không học); lớn hơn 1 thì tích phình to (bùng nổ, loss vọt lên hoặc NaN). Thử đổi hàm kích hoạt, cách khởi tạo và độ sâu:</p>
<div class="wg" data-wg="gradflow"></div>
<p>Những kỹ thuật bạn gặp ở các bài trước đều nhằm giữ gradient ở mức vừa phải:</p>
<ul>
<li><b>ReLU / GELU</b> thay sigmoid ở lớp ẩn: đạo hàm bằng 1 ở vùng dương.</li>
<li><b>Khởi tạo Xavier / He</b>: chọn độ lớn trọng số ban đầu để phương sai tín hiệu không đổi qua các lớp.</li>
<li><b>BatchNorm / LayerNorm</b>: kéo activation về thang đo ổn định ở mỗi lớp.</li>
<li><b>Residual</b> (Bài 18): đường cộng thẳng cho gradient chảy về lớp đầu.</li>
<li><b>Gradient clipping và warmup</b> (Bài 8): chặn những bước cập nhật quá lớn.</li>
</ul>
<h3>Tóm tắt</h3>
<ul>
<li>Forward tính và <b>lưu</b> giá trị trung gian; backward dùng chúng để tính gradient theo quy tắc dây chuyền, từ loss ngược về đầu vào.</li>
<li>Backprop chỉ <b>tính</b> gradient; optimizer mới <b>cập nhật</b> tham số.</li>
<li>Tự viết backward thì luôn kiểm tra bằng autograd hoặc sai phân hữu hạn.</li>
</ul>
<p class="more">🎥 Muốn đi sâu hơn: loạt video “Neural Networks: Zero to Hero” của Andrej Karpathy (bắt đầu bằng micrograd) dựng autograd từ đầu trong khoảng 100 dòng Python.</p>`},

{ id: 17, icon: "🧱", t: "Tự dựng model bằng nn.Module", s: "Viên gạch, công thức shape, residual block và cách kiểm tra mô hình tự viết",
html: `
<p class="lead">Bài 12 dùng ResNet có sẵn, Bài 5 viết một CNN bằng <code>nn.Sequential</code>. Bài này dạy bạn tự lắp mô hình từ các viên gạch của PyTorch: hiểu từng lớp làm gì, tính được shape và số tham số, và kiểm tra mô hình tự viết trước khi tốn giờ train.</p>
<p class="tip">🧭 Nên học sau Bài 17 (forward, backprop).</p>
<h3>1. Khung của mọi mô hình PyTorch</h3>
<p>Mỗi mô hình là một lớp con của <code>nn.Module</code> với hai phần: <code>__init__</code> khai báo các lớp có tham số, <code>forward</code> mô tả dữ liệu chảy qua chúng như thế nào. Backward thì autograd tự lo (Bài 17).</p>
<ul>
<li>Luôn gọi <code>super().__init__()</code> đầu tiên.</li>
<li>Gán lớp con làm <b>thuộc tính</b> (<code>self.conv1 = …</code>) để PyTorch tự đăng ký tham số của nó.</li>
<li>Nhiều lớp thì dùng <code>nn.ModuleList</code>, <code>nn.ModuleDict</code> hoặc <code>nn.Sequential</code>, <b>không</b> dùng list Python thường:</li>
</ul>
<pre class="code">import torch, torch.nn as nn

class Bad(nn.Module):
    def __init__(self):
        super().__init__()
        self.layers = [nn.Linear(8, 8) for _ in range(3)]               # list thường: PyTorch KHÔNG thấy
class Good(nn.Module):
    def __init__(self):
        super().__init__()
        self.layers = nn.ModuleList([nn.Linear(8, 8) for _ in range(3)])  # được đăng ký
    def forward(self, x):
        for f in self.layers:
            x = torch.relu(f(x))
        return x

count = lambda m: sum(p.numel() for p in m.parameters())
print("Bad :", count(Bad()), "tham số")    # 0 -&gt; optimizer không có gì để học
print("Good:", count(Good()), "tham số")   # 3 * (8*8 + 8) = 216</pre>
<pre class="code out">Bad : 0 tham số
Good: 216 tham số</pre>
<p>Lỗi này không báo gì cả: mô hình vẫn chạy, nhưng optimizer không thấy tham số nào để học, và <code>.to("cuda")</code> cũng bỏ sót các lớp đó.</p>
<h3>2. Những viên gạch cơ bản</h3>
<table class="tbl">
<tr><th>Lớp</th><th>Làm gì</th><th>Shape vào → ra</th><th>Số tham số</th></tr>
<tr><td><code>nn.Linear(i, o)</code></td><td>Tổ hợp tuyến tính mọi đầu vào</td><td>[B, i] → [B, o]</td><td>i·o + o</td></tr>
<tr><td><code>nn.Conv2d(ci, co, k, s, p)</code></td><td>Trượt co bộ lọc k×k khắp ảnh</td><td>[B, ci, H, W] → [B, co, H′, W′]</td><td>ci·co·k² + co</td></tr>
<tr><td><code>nn.MaxPool2d(2)</code></td><td>Lấy giá trị lớn nhất mỗi ô 2×2</td><td>H, W giảm một nửa</td><td>0</td></tr>
<tr><td><code>nn.BatchNorm2d(c)</code></td><td>Chuẩn hoá từng kênh theo batch</td><td>Giữ nguyên</td><td>2c (γ, β)</td></tr>
<tr><td><code>nn.ReLU</code>, <code>nn.GELU</code></td><td>Phi tuyến</td><td>Giữ nguyên</td><td>0</td></tr>
<tr><td><code>nn.Dropout(p)</code></td><td>Tắt ngẫu nhiên nơ-ron khi train</td><td>Giữ nguyên</td><td>0</td></tr>
<tr><td><code>nn.AdaptiveAvgPool2d(1)</code></td><td>Trung bình toàn ảnh mỗi kênh</td><td>[B, C, H, W] → [B, C, 1, 1]</td><td>0</td></tr>
<tr><td><code>nn.Flatten()</code></td><td>Duỗi thành vector (giữ chiều batch)</td><td>[B, C, H, W] → [B, C·H·W]</td><td>0</td></tr>
<tr><td><code>nn.Embedding(V, d)</code></td><td>Tra bảng: id → vector</td><td>[B, T] → [B, T, d]</td><td>V·d</td></tr>
<tr><td><code>nn.LayerNorm(d)</code></td><td>Chuẩn hoá theo đặc trưng của từng mẫu</td><td>Giữ nguyên</td><td>2d</td></tr>
</table>
<h3>3. Tích chập nhìn gần</h3>
<p>Một bộ lọc 3×3 trượt khắp ảnh; ở mỗi vị trí nó nhân từng ô với trọng số tương ứng rồi cộng lại. Cùng một bộ lọc dùng cho mọi vị trí, nên số tham số không phụ thuộc kích thước ảnh và vật thể dịch chỗ vẫn được nhận ra. Bấm vào ô đầu ra để xem phép tính:</p>
<div class="wg" data-wg="convstep"></div>
<p>Công thức kích thước đầu ra (nhớ thuộc lòng): <b>H′ = ⌊(H + 2p − k) / s⌋ + 1</b>. Với k = 3: <code>padding=1, stride=1</code> giữ nguyên kích thước; <code>stride=2</code> giảm một nửa.</p>
<h3>4. Lắp mô hình và theo dõi shape</h3>
<p>Lỗi hay gặp nhất khi tự dựng CNN là lớp Linear cuối không khớp số chiều (<code>mat1 and mat2 shapes cannot be multiplied</code>), thường xảy ra khi đổi kích thước ảnh. Thử lắp mô hình, đổi ảnh đầu vào và xem shape từng lớp:</p>
<div class="wg" data-wg="shapecalc"></div>
<p class="tip">💡 Để khỏi phụ thuộc kích thước ảnh: đặt <code>nn.AdaptiveAvgPool2d(1)</code> trước lớp Linear cuối (như ResNet). Muốn PyTorch tự suy số chiều vào thì có <code>nn.LazyLinear(o)</code>.</p>
<h3>5. Residual block và một ResNet nhỏ tự viết</h3>
<p>Khối residual tính y = ReLU(F(x) + x): nhánh chính F học phần “chênh lệch”, đường tắt cho gradient đi thẳng về các lớp đầu (Bài 17). Khi khối thu nhỏ ảnh hoặc đổi số kênh, đường tắt cần một conv 1×1 để hai nhánh cùng shape mới cộng được.</p>
<pre class="code">import torch, torch.nn as nn

class ResBlock(nn.Module):
    """conv-bn-relu-conv-bn, cộng đường tắt; stride 2 thì thu nhỏ ảnh và đổi số kênh."""
    def __init__(self, c_in, c_out, stride=1):
        super().__init__()
        self.f = nn.Sequential(
            nn.Conv2d(c_in, c_out, 3, stride, padding=1, bias=False), nn.BatchNorm2d(c_out), nn.ReLU(inplace=True),
            nn.Conv2d(c_out, c_out, 3, 1, padding=1, bias=False), nn.BatchNorm2d(c_out))
        # đường tắt phải có cùng shape với nhánh chính mới cộng được
        self.skip = nn.Identity() if stride == 1 and c_in == c_out else nn.Sequential(
            nn.Conv2d(c_in, c_out, 1, stride, bias=False), nn.BatchNorm2d(c_out))
    def forward(self, x):
        return torch.relu(self.f(x) + self.skip(x))

class TinyResNet(nn.Module):
    def __init__(self, n_classes=10, w=32):
        super().__init__()
        self.stem = nn.Sequential(nn.Conv2d(3, w, 3, padding=1, bias=False), nn.BatchNorm2d(w), nn.ReLU(inplace=True))
        self.body = nn.Sequential(ResBlock(w, w), ResBlock(w, 2 * w, 2), ResBlock(2 * w, 4 * w, 2), ResBlock(4 * w, 8 * w, 2))
        self.pool = nn.AdaptiveAvgPool2d(1)
        self.head = nn.Linear(8 * w, n_classes)
    def forward(self, x):                 # x: [B, 3, 64, 64]
        x = self.stem(x)                  # [B, 32, 64, 64]
        x = self.body(x)                  # [B, 256, 8, 8]
        x = self.pool(x).flatten(1)       # [B, 256]
        return self.head(x)               # [B, 10] logits

model = TinyResNet()
x = torch.randn(4, 3, 64, 64)
for name, m in [("stem", model.stem)] + [(f"body[{i}]", b) for i, b in enumerate(model.body)]:
    x = m(x); print(f"{name:8s} -&gt; {tuple(x.shape)}")
out = model(torch.randn(4, 3, 64, 64))
assert out.shape == (4, 10)
print(f"Tổng tham số: {sum(p.numel() for p in model.parameters()) / 1e6:.2f}M")</pre>
<pre class="code out">stem     -&gt; (4, 32, 64, 64)
body[0]  -&gt; (4, 32, 64, 64)
body[1]  -&gt; (4, 64, 32, 32)
body[2]  -&gt; (4, 128, 16, 16)
body[3]  -&gt; (4, 256, 8, 8)
Tổng tham số: 1.23M</pre>
<ul>
<li><code>bias=False</code> ở conv đứng trước BatchNorm vì BatchNorm đã có tham số dịch β.</li>
<li>Mỗi lần thu nhỏ ảnh một nửa thì nhân đôi số kênh: lượng tính toán mỗi khối gần như không đổi.</li>
<li>1,23 triệu tham số, nhỏ hơn ResNet-18 (11,7 triệu) gần 10 lần, hợp với ảnh 64×64 như EuroSAT.</li>
</ul>
<h3>6. Kiểm tra mô hình tự dựng trước khi train</h3>
<ol class="flow">
<li><b>Forward thử với tensor ngẫu nhiên</b> và <code>assert</code> shape đầu ra, như đoạn code trên.</li>
<li><b>Đếm tham số</b> và so với ước lượng của bạn. Lệch nhiều lần là có lớp bị lặp, bị thiếu, hoặc khai báo trong list thường.</li>
<li><b>Loss lúc khởi tạo</b> phải gần ln(C): 10 lớp thì khoảng 2,30.</li>
<li><b>Overfit một batch</b>: loss phải về gần 0. Không về được thì mô hình hoặc vòng lặp có lỗi.</li>
<li><b>Thử <code>model.eval()</code></b>: đầu ra phải ổn định giữa hai lần chạy (dropout tắt, BatchNorm dùng thống kê đã học).</li>
</ol>
<pre class="code"># tiếp theo ô định nghĩa TinyResNet ở trên
torch.manual_seed(0)
model = TinyResNet()
xb, yb = torch.randn(16, 3, 64, 64), torch.randint(0, 10, (16,))   # MỘT batch cố định
opt = torch.optim.AdamW(model.parameters(), lr=1e-3)
for step in range(60):
    loss = nn.functional.cross_entropy(model(xb), yb)
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 20 == 0 or step == 59: print(f"step {step:2d} | loss {loss.item():.4f}")</pre>
<pre class="code out">step  0 | loss 2.2171
step 20 | loss 0.0026
step 40 | loss 0.0009
step 59 | loss 0.0006</pre>
<p>Loss ban đầu 2,22 gần ln(10) ≈ 2,30, rồi về gần 0 sau 60 bước: mô hình đủ sức học thuộc, luồng gradient thông suốt.</p>
<h3>7. Khi nào tự thiết kế, khi nào dùng kiến trúc có sẵn?</h3>
<table class="tbl">
<tr><th>Dữ liệu</th><th>Điểm xuất phát tốt</th></tr>
<tr><td>Ảnh</td><td>ResNet / ConvNeXt / EfficientNet pretrained (Bài 12)</td></tr>
<tr><td>Văn bản</td><td>PhoBERT, XLM-R (phân loại); LLM + LoRA (sinh văn bản)</td></tr>
<tr><td>Bảng số liệu</td><td>Gradient boosting (XGBoost, LightGBM) trước, MLP sau</td></tr>
<tr><td>Âm thanh</td><td>CNN trên spectrogram, hoặc Whisper / wav2vec 2.0</td></tr>
<tr><td>Chuỗi thời gian</td><td>Gradient boosting với đặc trưng trễ, CNN 1D, Transformer cho chuỗi</td></tr>
</table>
<p>Tự dựng là hợp lý khi bạn đang học, khi đầu vào lạ (ví dụ ảnh hoá file nhị phân kích thước tuỳ ý), khi cần mô hình rất nhỏ, hoặc khi chỉ thay đầu ra hay thêm một nhánh vào backbone có sẵn. Dù thế nào cũng nên so với một kiến trúc chuẩn làm baseline.</p>
<h3>Tóm tắt</h3>
<ul>
<li><code>__init__</code> khai báo lớp, <code>forward</code> nối chúng; dùng <code>nn.ModuleList</code> thay cho list thường.</li>
<li>Thuộc công thức shape của conv và số tham số của từng lớp; viết chú thích shape cạnh mỗi dòng forward.</li>
<li>Kiểm tra mô hình mới bằng: shape, số tham số, loss ban đầu, overfit một batch.</li>
</ul>`},

{ id: 18, icon: "🔍", t: "Transformer từ bên trong", s: "Embedding, self-attention, khối Transformer tự viết và một mini-GPT",
html: `
<p class="lead">Ở Bài 13–15 bạn dùng PhoBERT và LLM như hộp đen. Bài này dựng một khối Transformer từ đầu: biến chữ thành vector, cho các token “nhìn” nhau bằng attention, ghép thành khối, rồi train một mini-GPT sinh văn bản theo từng ký tự.</p>
<p class="tip">🧭 Nên học sau Bài 17 và Bài 18.</p>
<h3>1. Từ chữ thành vector</h3>
<p>Tokenizer biến văn bản thành dãy số nguyên (token id). Lớp <code>nn.Embedding</code> tra mỗi id ra một vector d chiều học được. Attention tự nó không biết thứ tự (“chó cắn người” và “người cắn chó” giống nhau), nên phải cộng thêm vector vị trí.</p>
<table class="tbl">
<tr><th>Bước</th><th>Shape</th></tr>
<tr><td>Token id</td><td>[B, T] (B câu, mỗi câu T token)</td></tr>
<tr><td>Embedding token + embedding vị trí</td><td>[B, T, d]</td></tr>
<tr><td>Qua N khối Transformer (shape giữ nguyên)</td><td>[B, T, d]</td></tr>
<tr><td>Lớp đầu ra (phân loại câu hoặc đoán token tiếp theo)</td><td>[B, C] hoặc [B, T, V]</td></tr>
</table>
<h3>2. Self-attention từng bước</h3>
<ol class="flow">
<li><b>Chiếu</b> mỗi token thành ba vector: Q (tôi đang tìm gì), K (tôi có gì để người khác tìm), V (nội dung tôi đưa ra).</li>
<li><b>Chấm điểm</b> mọi cặp: điểm = Q·Kᵀ / √dₖ, được ma trận T×T.</li>
<li><b>Che</b> những ô không được nhìn: token đệm, và với mô hình sinh văn bản thì mọi token phía sau (causal mask). Ô bị che gán −∞.</li>
<li><b>Softmax theo từng hàng</b>: mỗi token có một bộ trọng số cộng lại bằng 1.</li>
<li><b>Lấy tổng có trọng số</b> các vector V: token cập nhật biểu diễn của mình bằng thông tin từ những token nó chú ý.</li>
</ol>
<p>Chia cho √dₖ vì tích vô hướng của hai vector ngẫu nhiên dₖ chiều lớn dần theo √dₖ; không chia thì softmax quá nhọn (gần one-hot) và gradient rất nhỏ. Kéo thanh “độ sắc” để thấy điều đó:</p>
<div class="wg" data-wg="attnmap"></div>
<h3>3. Một khối Transformer</h3>
<div class="chain"><span>x</span><span>LayerNorm</span><span>Multi-head attention</span><span>+ x</span><span>LayerNorm</span><span>FFN (d → 4d → d)</span><span>+</span></div>
<ul>
<li><b>Multi-head</b>: chia d chiều thành h đầu, mỗi đầu làm attention riêng rồi ghép lại, để mỗi đầu học một kiểu quan hệ (cú pháp, đồng tham chiếu, vị trí gần…).</li>
<li><b>FFN</b>: MLP hai lớp áp riêng cho từng token, sau khi các token đã trao đổi thông tin qua attention.</li>
<li><b>Residual + LayerNorm</b> (Bài 17, 18) giúp xếp chồng hàng chục khối mà vẫn train được. Kiểu “pre-norm” ở đây (chuẩn hoá trước) là cách GPT-2, Llama dùng.</li>
<li>Mỗi khối có khoảng <b>12·d²</b> tham số (4d² cho attention, 8d² cho FFN). Với d = 4096 là khoảng 200 triệu mỗi khối; 32 khối là phần lớn của một LLM 7B.</li>
</ul>
<h3>4. Tự viết attention và khối Transformer</h3>
<pre class="code">import math, torch, torch.nn as nn, torch.nn.functional as F

class SelfAttention(nn.Module):
    def __init__(self, d, n_heads):
        super().__init__()
        assert d % n_heads == 0
        self.h, self.dk = n_heads, d // n_heads
        self.qkv = nn.Linear(d, 3 * d)       # chiếu ra Q, K, V cùng lúc
        self.out = nn.Linear(d, d)
    def forward(self, x, causal=True):       # x: [B, T, d]
        B, T, d = x.shape
        q, k, v = self.qkv(x).split(d, dim=-1)
        # tách thành h đầu: [B, h, T, dk]
        q, k, v = (t.view(B, T, self.h, self.dk).transpose(1, 2) for t in (q, k, v))
        scores = q @ k.transpose(-2, -1) / math.sqrt(self.dk)        # [B, h, T, T]
        if causal:                                                    # cấm nhìn token phía sau
            mask = torch.triu(torch.ones(T, T, dtype=torch.bool), diagonal=1)
            scores = scores.masked_fill(mask, float("-inf"))
        w = scores.softmax(dim=-1)                                    # mỗi hàng cộng lại = 1
        y = (w @ v).transpose(1, 2).reshape(B, T, d)                  # ghép các đầu lại
        return self.out(y)

class Block(nn.Module):
    """Khối Transformer kiểu GPT (pre-norm): x + Attn(LN(x)), rồi x + FFN(LN(x))."""
    def __init__(self, d, n_heads):
        super().__init__()
        self.ln1, self.ln2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.attn = SelfAttention(d, n_heads)
        self.ffn = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))
    def forward(self, x):
        x = x + self.attn(self.ln1(x))
        return x + self.ffn(self.ln2(x))

torch.manual_seed(0)
att = SelfAttention(64, 4); x = torch.randn(2, 10, 64)
# So với hàm có sẵn của PyTorch (dùng FlashAttention khi có thể)
q, k, v = (t.view(2, 10, 4, 16).transpose(1, 2) for t in att.qkv(x).split(64, -1))
ref = att.out(F.scaled_dot_product_attention(q, k, v, is_causal=True).transpose(1, 2).reshape(2, 10, 64))
print("khớp SDPA:", torch.allclose(att(x), ref, atol=1e-5))
# Kiểm tra tính nhân quả: đổi token cuối không được làm đổi đầu ra ở các vị trí trước
x2 = x.clone(); x2[:, -1] += 1.0
print("vị trí 0..8 không đổi:", torch.allclose(att(x)[:, :-1], att(x2)[:, :-1], atol=1e-6))
print("tham số 1 khối d=64:", sum(p.numel() for p in Block(64, 4).parameters()))</pre>
<pre class="code out">khớp SDPA: True
vị trí 0..8 không đổi: True
tham số 1 khối d=64: 49984</pre>
<p>Ba phép kiểm tra: khớp với hàm có sẵn <code>F.scaled_dot_product_attention</code>, đổi token cuối không ảnh hưởng các vị trí trước (causal mask đúng), và số tham số đúng bằng 12·64² (trọng số) + 9·64 (bias) + 4·64 (LayerNorm) = 49.984. Khi dùng thật, hãy gọi hàm có sẵn vì nó dùng FlashAttention hoặc kernel tiết kiệm bộ nhớ.</p>
<h3>5. Encoder, decoder và mô hình bạn đã dùng</h3>
<table class="tbl">
<tr><th>Loại</th><th>Mask</th><th>Train bằng</th><th>Ví dụ</th></tr>
<tr><td>Encoder</td><td>Không che tương lai: nhìn cả hai phía</td><td>Đoán từ bị che (MLM)</td><td>BERT, PhoBERT, XLM-R: phân loại, gán nhãn</td></tr>
<tr><td>Decoder</td><td>Causal: chỉ nhìn phía trước</td><td>Đoán token tiếp theo</td><td>GPT, Llama, Qwen: sinh văn bản</td></tr>
<tr><td>Encoder–decoder</td><td>Encoder hai chiều, decoder causal + cross-attention</td><td>Sinh đầu ra từ đầu vào</td><td>T5, ViT5, Whisper: dịch, tóm tắt, giọng nói</td></tr>
</table>
<h3>6. Mini-GPT: tự train một mô hình sinh văn bản</h3>
<p>Ghép embedding + 4 khối ở trên + lớp đầu ra, train bằng cách đoán <b>ký tự tiếp theo</b> ở mọi vị trí. Dữ liệu: một file văn bản tiếng Việt bạn có quyền dùng (bài viết của chính bạn, Wikipedia tiếng Việt…), vài trăm KB là đủ để thấy mô hình học.</p>
<pre class="code">import torch, torch.nn as nn, torch.nn.functional as F
from l18_attn import Block          # (trong notebook: dùng lớp Block ở ô trên)
torch.manual_seed(0)
dev = "cuda" if torch.cuda.is_available() else "cpu"

text = open("input.txt", encoding="utf-8").read()             # vài trăm KB văn bản tiếng Việt bất kỳ
chars = sorted(set(text)); stoi = {c: i for i, c in enumerate(chars)}
data = torch.tensor([stoi[c] for c in text])
n = int(0.9 * len(data)); train, val = data[:n], data[n:]      # chia theo vị trí, không xáo
V, T, d, STEPS = len(chars), 64, 128, 3000

class MiniGPT(nn.Module):
    def __init__(self):
        super().__init__()
        self.tok = nn.Embedding(V, d)                 # mỗi ký tự -&gt; vector d chiều
        self.pos = nn.Embedding(T, d)                 # vị trí 0..T-1 -&gt; vector (học được)
        self.blocks = nn.Sequential(*[Block(d, 4) for _ in range(4)])
        self.ln = nn.LayerNorm(d)
        self.head = nn.Linear(d, V)                   # vector -&gt; logits trên V ký tự
    def forward(self, idx):                           # idx: [B, t]
        x = self.tok(idx) + self.pos(torch.arange(idx.shape[1], device=idx.device))
        return self.head(self.ln(self.blocks(x)))     # [B, t, V]

def batch(src, B=32):
    i = torch.randint(len(src) - T - 1, (B,))
    x = torch.stack([src[j:j + T] for j in i]); y = torch.stack([src[j + 1:j + T + 1] for j in i])
    return x.to(dev), y.to(dev)                       # y là x dịch sang phải 1 ký tự

model = MiniGPT().to(dev); opt = torch.optim.AdamW(model.parameters(), lr=3e-3)
for step in range(STEPS):
    x, y = batch(train)
    loss = F.cross_entropy(model(x).view(-1, V), y.view(-1))
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 500 == 0 or step == STEPS - 1:
        with torch.no_grad():
            xv, yv = batch(val); vl = F.cross_entropy(model(xv).view(-1, V), yv.view(-1))
        print(f"step {step:4d} | train {loss.item():.3f} | val {vl.item():.3f}")

@torch.no_grad()
def generate(prompt, n=200, temp=0.8):
    idx = torch.tensor([[stoi[c] for c in prompt]], device=dev)
    for _ in range(n):
        logits = model(idx[:, -T:])[:, -1] / temp     # chỉ lấy dự đoán ở vị trí cuối
        nxt = torch.multinomial(logits.softmax(-1), 1)
        idx = torch.cat([idx, nxt], dim=1)
    return "".join(chars[i] for i in idx[0].tolist())
print(generate("Học máy "))</pre>
<ul>
<li><code>y</code> là <code>x</code> dịch sang phải một ký tự, nên mỗi vị trí học đoán ký tự kế tiếp. Nhờ causal mask, một chuỗi T ký tự cho T bài toán dự đoán cùng lúc.</li>
<li>Loss ban đầu phải gần ln(V): khoảng 4,2 nếu có 65 ký tự khác nhau (Bài 10).</li>
<li>Sinh văn bản là một vòng lặp: lấy logits ở vị trí cuối, chia cho temperature, lấy mẫu một ký tự, nối vào rồi lặp lại. Mô hình nhỏ thì chỉ bắt chước được chính tả và cách ghép từ, chưa có nghĩa.</li>
<li>Trên T4 chạy 3.000 bước mất vài phút; trên CPU chậm hơn nhiều, giảm <code>STEPS</code> hoặc <code>d</code> để thử. Ký tự nào trong prompt không có trong dữ liệu sẽ gây <code>KeyError</code>.</li>
</ul>
<p>GPT thật hoạt động y như vậy, chỉ khác quy mô: tokenizer BPE thay cho ký tự, hàng tỉ tham số, hàng nghìn tỉ token, rồi thêm SFT và alignment (Bài 15) để biết trò chuyện.</p>
<h3>7. Chi phí của attention</h3>
<ul>
<li>Ma trận điểm có T×T ô cho mỗi đầu, nên bộ nhớ và tính toán tăng theo <b>bình phương</b> độ dài chuỗi: gấp đôi <code>max_length</code> thì phần attention tốn gấp bốn. Đó là lý do Bài 9 khuyên giảm độ dài chuỗi khi hết VRAM.</li>
<li>FlashAttention tính chính xác như vậy nhưng chia khối, không lưu cả ma trận T×T, nên bộ nhớ chỉ tăng tuyến tính.</li>
<li>Khi sinh văn bản, KV cache lưu K, V của các token đã xử lý để không phải tính lại từ đầu mỗi bước.</li>
</ul>
<h3>Tóm tắt</h3>
<ul>
<li>Transformer = embedding (token + vị trí) → N khối (attention + FFN, có residual và LayerNorm) → lớp đầu ra.</li>
<li>Attention: softmax(Q·Kᵀ/√dₖ + mask)·V; mỗi hàng trọng số cộng lại bằng 1.</li>
<li>Encoder nhìn hai chiều, decoder chỉ nhìn phía trước; GPT là decoder train bằng đoán token tiếp theo.</li>
</ul>
<p class="more">🎥 Video “Let's build GPT: from scratch, in code, spelled out” của Andrej Karpathy dựng một mô hình tương tự mini-GPT ở trên, từng dòng một.</p>`},

{ id: 19, icon: "🔬", t: "Đánh giá nâng cao: ngưỡng, độ tin cậy, phân tích lỗi", s: "ROC/PR, calibration, khoảng tin cậy, McNemar, phân tích lỗi và đánh giá LLM",
html: `
<p class="lead">Bài 6 dạy các metric cơ bản. Khi viết báo cáo hay đưa mô hình vào dùng, bạn còn phải trả lời bốn câu hỏi: đặt ngưỡng ở đâu, xác suất mô hình đưa ra có tin được không, con số đo được chắc chắn tới đâu, và mô hình sai ở chỗ nào.</p>
<p class="tip">🧭 Nên học sau Bài 6 và Bài 11.</p>
<h3>1. Điểm số, ngưỡng và hai loại lỗi</h3>
<p>Mô hình phân loại nhị phân trả về một <b>điểm</b> (xác suất lớp dương). Bạn chọn <b>ngưỡng</b>: điểm cao hơn thì đoán dương. Hạ ngưỡng thì bắt được nhiều hơn (recall tăng) nhưng báo động giả cũng nhiều hơn (precision giảm). Kéo thử, nhất là thanh tỉ lệ lớp dương:</p>
<div class="wg" data-wg="thresh"></div>
<ul>
<li><b>ROC-AUC</b>: xác suất một mẫu dương ngẫu nhiên được chấm điểm cao hơn một mẫu âm ngẫu nhiên. Không phụ thuộc ngưỡng, cũng không phụ thuộc tỉ lệ lớp, nên trông lạc quan khi lớp dương rất hiếm.</li>
<li><b>PR-AUC</b> (average precision): nhạy với tỉ lệ lớp. Mức “đoán bừa” của nó bằng tỉ lệ lớp dương (ví dụ 0,01), không phải 0,5.</li>
<li>Chọn ngưỡng <b>trên tập validation</b> theo mục tiêu thật (ví dụ “recall tối thiểu 90%”), rồi cố định và áp lên test đúng một lần.</li>
</ul>
<pre class="code">import numpy as np
from sklearn.metrics import roc_auc_score, average_precision_score, precision_recall_curve

# y_val, p_val: nhãn thật (0/1) và xác suất lớp dương của mô hình trên tập VALIDATION
rng = np.random.default_rng(0)
y_val = (rng.random(2000) &lt; 0.1).astype(int)                       # lớp dương hiếm: 10%
p_val = np.clip(rng.normal(0.25 + 0.4 * y_val, 0.15), 0, 1)        # (dữ liệu giả để chạy thử)

print(f"ROC-AUC {roc_auc_score(y_val, p_val):.3f} | PR-AUC (AP) {average_precision_score(y_val, p_val):.3f} | mức ngẫu nhiên của AP = {y_val.mean():.2f}")
prec, rec, thr = precision_recall_curve(y_val, p_val)
# Mục tiêu nghiệp vụ: recall &gt;= 0.90, trong đó chọn ngưỡng có precision cao nhất
ok = rec[:-1] &gt;= 0.90
best = np.argmax(np.where(ok, prec[:-1], -1))
print(f"ngưỡng {thr[best]:.3f} -&gt; precision {prec[best]:.3f}, recall {rec[best]:.3f}")
# Sau đó CỐ ĐỊNH ngưỡng này và chỉ áp lên tập test một lần.</pre>
<pre class="code out">ROC-AUC 0.966 | PR-AUC (AP) 0.828 | mức ngẫu nhiên của AP = 0.10
ngưỡng 0.434 -&gt; precision 0.476, recall 0.900</pre>
<p>ROC-AUC 0,97 nghe rất tốt, nhưng muốn bắt 90% mẫu dương thì cứ hai lần báo dương chỉ khoảng một lần đúng. Con số nào quan trọng tuỳ vào việc mô hình được dùng thế nào.</p>
<h3>2. Xác suất có đáng tin không? (calibration)</h3>
<p>Mô hình <b>hiệu chuẩn tốt</b> nếu trong những lần nó nói “80% chắc chắn” thì đúng khoảng 80%. Mạng sâu hiện đại thường tự tin quá mức. Đo bằng <b>ECE</b>: chia dự đoán thành các khoảng độ tin cậy, mỗi khoảng so độ tin cậy trung bình với tỉ lệ đúng thật, rồi lấy trung bình có trọng số.</p>
<p>Cách sửa rẻ nhất là <b>temperature scaling</b>: học đúng một số T trên validation, chia logits cho T. Dự đoán (argmax) không đổi nên accuracy giữ nguyên, chỉ xác suất trở nên trung thực hơn:</p>
<pre class="code">import numpy as np, torch, torch.nn.functional as F

def ece(probs, y, n_bins=15):
    """Expected Calibration Error: chênh lệch trung bình giữa độ tự tin và độ đúng theo từng khoảng."""
    conf, pred = probs.max(1), probs.argmax(1)
    bins = np.linspace(0, 1, n_bins + 1); e = 0.0
    for lo, hi in zip(bins[:-1], bins[1:]):
        m = (conf &gt; lo) &amp; (conf &lt;= hi)
        if m.any(): e += m.mean() * abs((pred[m] == y[m]).mean() - conf[m].mean())
    return e

# logits_val, y_val: đầu ra (chưa softmax) và nhãn trên tập validation (ở đây là dữ liệu giả, cố tình quá tự tin)
torch.manual_seed(0)
y_val = torch.randint(0, 10, (3000,))
logits_val = torch.randn(3000, 10) + 2.0 * F.one_hot(y_val, 10)
flip = torch.rand(3000) &lt; 0.3; logits_val[flip] = torch.randn(int(flip.sum()), 10)  # 30% mẫu khó
logits_val *= 3                                                                       # phóng đại -&gt; quá tự tin

# Temperature scaling: học MỘT số T &gt; 0 trên validation, chia logits cho T
logT = torch.zeros(1, requires_grad=True)
opt = torch.optim.LBFGS([logT], lr=0.1, max_iter=100)
def closure():
    opt.zero_grad(); loss = F.cross_entropy(logits_val / logT.exp(), y_val); loss.backward(); return loss
opt.step(closure)
T = logT.exp().item()
before = ece(logits_val.softmax(1).numpy(), y_val.numpy())
after = ece((logits_val / T).softmax(1).numpy(), y_val.numpy())
print(f"T = {T:.2f} | ECE trước {before:.3f} -&gt; sau {after:.3f} | accuracy không đổi: {(logits_val.argmax(1) == y_val).float().mean():.3f}")</pre>
<pre class="code out">T = 2.56 | ECE trước 0.249 -&gt; sau 0.061 | accuracy không đổi: 0.490</pre>
<p>Cần quan tâm calibration khi xác suất được dùng để ra quyết định: chọn ngưỡng, chuyển ca khó cho người xem, kết hợp nhiều mô hình, hay báo “độ tin cậy” cho người dùng.</p>
<h3>3. Con số của bạn chắc chắn tới đâu?</h3>
<p>Accuracy đo trên một tập test hữu hạn chỉ là <b>ước lượng</b>. Tập càng nhỏ, sai số càng lớn:</p>
<div class="wg" data-wg="cicalc"></div>
<p>Khi so hai mô hình trên <b>cùng</b> tập test, hãy dùng phép so sánh ghép cặp: <b>bootstrap ghép cặp</b> (lấy mẫu lại tập test, tính hiệu số trên cùng mẫu) hoặc <b>McNemar</b> (chỉ xét các mẫu hai mô hình bất đồng):</p>
<pre class="code">import numpy as np
from scipy.stats import binomtest

# pred_a, pred_b: dự đoán của hai mô hình trên CÙNG tập test; y: nhãn thật (dữ liệu giả để chạy thử)
rng = np.random.default_rng(0); n = 1000
y = rng.integers(0, 5, n)
pred_a = np.where(rng.random(n) &lt; 0.86, y, rng.integers(0, 5, n))
pred_b = np.where(rng.random(n) &lt; 0.88, y, rng.integers(0, 5, n))
ca, cb = pred_a == y, pred_b == y
print(f"acc A {ca.mean():.3f} | acc B {cb.mean():.3f}")

# 1) Khoảng tin cậy 95% bằng bootstrap: lấy mẫu lại tập test có hoàn lại
idx = rng.integers(0, n, (2000, n))
for name, c in (("A", ca), ("B", cb)):
    lo, hi = np.percentile(c[idx].mean(1), [2.5, 97.5]); print(f"{name}: 95% CI [{lo:.3f}, {hi:.3f}]")
diff = (cb[idx].mean(1) - ca[idx].mean(1))                   # paired bootstrap: cùng chỉ số cho cả hai
print(f"B - A: {cb.mean() - ca.mean():+.3f}, 95% CI [{np.percentile(diff, 2.5):+.3f}, {np.percentile(diff, 97.5):+.3f}]")

# 2) McNemar (chính xác): chỉ nhìn các mẫu hai mô hình bất đồng
b = int((ca &amp; ~cb).sum()); c = int((~ca &amp; cb).sum())          # A đúng B sai / A sai B đúng
p = binomtest(b, b + c, 0.5).pvalue
print(f"A đúng-B sai: {b} | A sai-B đúng: {c} | p = {p:.3f}")</pre>
<pre class="code out">acc A 0.907 | acc B 0.903
A: 95% CI [0.889, 0.924]
B: 95% CI [0.884, 0.921]
B - A: -0.004, 95% CI [-0.031, +0.023]
A đúng-B sai: 91 | A sai-B đúng: 87 | p = 0.822</pre>
<p>Hai mô hình chênh 0,4 điểm, khoảng tin cậy của hiệu số chứa 0, p = 0,82: <b>chưa thể</b> nói mô hình nào tốt hơn. Báo cáo kiểu “B hơn A 0,4 điểm” lúc này là sai.</p>
<ul>
<li>Kiểm định trên tập test đo độ bất định do <b>mẫu test</b>; độ bất định do <b>seed khi train</b> thì đo bằng nhiều lần chạy (Bài 11). Báo cáo nghiêm túc nên có cả hai.</li>
<li>Thử 20 cấu hình rồi chỉ báo cái có p nhỏ nhất là “chọn kết quả đẹp”: kiểu gì cũng sẽ có một cái trông có ý nghĩa do may mắn.</li>
</ul>
<h3>4. Phân tích lỗi có hệ thống</h3>
<ol class="flow">
<li><b>Lấy các mẫu sai</b> trên validation, xếp theo độ tự tin giảm dần: sai mà tự tin thường lộ nhãn sai hoặc mô hình học “đường tắt”.</li>
<li><b>Xem tận mắt 50–100 mẫu</b>, ghi một nguyên nhân ngắn cho từng mẫu.</li>
<li><b>Gom nhóm và đếm</b>: nhóm nào chiếm nhiều lỗi nhất?</li>
<li><b>Sửa nhóm lớn nhất trước</b>: sửa nhãn, thêm dữ liệu kiểu đó, đổi tiền xử lý, hay đổi mô hình.</li>
<li><b>Đo lại theo lát cắt</b> (slice): accuracy riêng cho từng nhóm (độ dài câu, nguồn dữ liệu, điều kiện ảnh…) để chắc rằng không nhóm nào bị bỏ rơi.</li>
</ol>
<table class="tbl">
<tr><th>Nhóm lỗi hay gặp</th><th>Hướng xử lý</th></tr>
<tr><td>Nhãn gốc sai hoặc mơ hồ</td><td>Sửa nhãn, viết lại hướng dẫn gán nhãn; báo cáo cả số mẫu đã sửa</td></tr>
<tr><td>Hai lớp thật sự khó phân biệt</td><td>Thêm dữ liệu ở biên giữa hai lớp, cân nhắc gộp lớp</td></tr>
<tr><td>Một kiểu đầu vào ít gặp (câu rất dài, ảnh tối, tiếng lóng)</td><td>Thu thêm dữ liệu kiểu đó, augmentation phù hợp</td></tr>
<tr><td>Bị cắt mất thông tin (truncation, crop)</td><td>Tăng độ dài tối đa, đổi cách cắt</td></tr>
<tr><td>Mô hình dựa vào dấu hiệu sai (nền ảnh, logo, dấu câu)</td><td>Kiểm tra bằng Grad-CAM hoặc xoá dấu hiệu đó, cân bằng lại dữ liệu</td></tr>
</table>
<pre class="code">import pandas as pd, numpy as np
# probs: [N, C] xác suất trên tập validation; y: nhãn; texts: văn bản gốc; meta: thông tin phụ (nguồn, độ dài...)
def error_table(probs, y, texts, class_names, meta=None, k=50):
    pred, conf = probs.argmax(1), probs.max(1)
    df = pd.DataFrame({"text": texts, "true": [class_names[i] for i in y], "pred": [class_names[i] for i in pred],
                       "conf": conf.round(3), "correct": pred == y})
    if meta is not None: df = pd.concat([df, meta.reset_index(drop=True)], axis=1)
    wrong = df[~df.correct].sort_values("conf", ascending=False)   # sai mà tự tin nhất lên đầu
    wrong.head(k).assign(nguyen_nhan="").to_csv("loi_can_xem.csv", index=False)  # mở bằng Excel, tự ghi nguyên nhân
    return df

# Đánh giá theo lát cắt (slice): accuracy theo từng nhóm, cùng số mẫu của nhóm
rng = np.random.default_rng(0); n = 600
probs = rng.dirichlet(np.ones(3), n); y = rng.integers(0, 3, n)
meta = pd.DataFrame({"do_dai": np.where(rng.random(n) &lt; 0.3, "dài (&gt;50 từ)", "ngắn")})
df = error_table(probs, y, [f"câu {i}" for i in range(n)], ["tiêu cực", "trung tính", "tích cực"], meta)
print(df.groupby("do_dai").correct.agg(["mean", "size"]).round(3))</pre>
<h3>5. Đánh giá mô hình sinh văn bản (LLM)</h3>
<p>Không có một metric duy nhất. Đi từ rẻ và khách quan tới đắt và chủ quan:</p>
<ol class="flow">
<li><b>Kiểm tra định dạng tự động</b>: tỉ lệ đầu ra parse được (JSON hợp lệ, đúng nhãn cho phép).</li>
<li><b>So khớp có cấu trúc</b>: exact match, precision/recall/F1 trên từng phần tử (cặp khía cạnh–cảm xúc, thực thể…).</li>
<li><b>Metric chồng lấp từ</b> (BLEU, ROUGE) cho dịch, tóm tắt: rẻ nhưng không hiểu diễn đạt khác.</li>
<li><b>LLM làm giám khảo</b> với rubric rõ ràng: nhanh, nhưng thiên vị câu dài, thiên vị vị trí đứng trước và văn phong giống mình; hãy đảo thứ tự và đối chiếu với người chấm trên một mẫu nhỏ.</li>
<li><b>Người đánh giá</b> trên 50–200 mẫu, không biết đầu ra nào của mô hình nào.</li>
</ol>
<pre class="code">import json

def parse(s):
    """Đầu ra mong đợi: danh sách JSON [{"aspect": ..., "sentiment": ...}]. Trả None nếu sai định dạng."""
    try:
        out = json.loads(s)
        return {(d["aspect"].strip().lower(), d["sentiment"]) for d in out}
    except (json.JSONDecodeError, KeyError, TypeError, AttributeError):
        return None

def evaluate(preds, golds):
    tp = fp = fn = bad = 0
    for p, g in zip(preds, golds):
        P, G = parse(p), {(a.lower(), s) for a, s in g}
        if P is None: bad += 1; P = set()          # sai định dạng = không dự đoán được cặp nào
        tp += len(P &amp; G); fp += len(P - G); fn += len(G - P)
    prec = tp / (tp + fp) if tp + fp else 0.0; rec = tp / (tp + fn) if tp + fn else 0.0
    f1 = 2 * prec * rec / (prec + rec) if prec + rec else 0.0
    return {"parse_ok": 1 - bad / len(preds), "precision": prec, "recall": rec, "f1": f1}

golds = [[("pin", "positive"), ("camera", "negative")], [("giá", "negative")], [("màn hình", "positive")]]
preds = ['[{"aspect": "Pin", "sentiment": "positive"}, {"aspect": "camera", "sentiment": "positive"}]',
         'Khía cạnh: giá, cảm xúc: tiêu cực',                      # đúng ý nhưng sai định dạng
         '[{"aspect": "màn hình", "sentiment": "positive"}]']
print({k: round(v, 3) for k, v in evaluate(preds, golds).items()})</pre>
<pre class="code out">{'parse_ok': 0.667, 'precision': 0.667, 'recall': 0.5, 'f1': 0.571}</pre>
<p>Câu thứ hai đúng ý nhưng sai định dạng, nên bị tính là không dự đoán được cặp nào. Báo cáo cả tỉ lệ parse được và F1 để người đọc thấy lỗi nằm ở định dạng hay ở nội dung. Khi đo, cố định cách sinh (greedy hoặc temperature 0) và giữ tập đánh giá riêng, soạn trước khi fine-tune.</p>
<h3>6. Bảng kiểm báo cáo đánh giá</h3>
<ul>
<li>Tập test tách riêng từ đầu, không dùng để chọn ngưỡng, epoch hay siêu tham số.</li>
<li>Có baseline đơn giản và nêu rõ mức “đoán bừa” của metric.</li>
<li>Metric hợp với bài toán: macro-F1 hoặc PR-AUC khi lệch lớp; nêu rõ ngưỡng nếu báo precision/recall.</li>
<li>Có độ bất định: trung bình ± độ lệch qua nhiều seed, khoảng tin cậy hoặc kiểm định ghép cặp khi so hai mô hình.</li>
<li>Có ma trận nhầm lẫn, kết quả theo lát cắt và vài ví dụ lỗi tiêu biểu, kèm nguyên nhân.</li>
<li>Với LLM: tỉ lệ đầu ra hợp lệ, cách sinh, cách chấm, và kiểm tra dữ liệu test không lọt vào dữ liệu train.</li>
</ul>`}
];
