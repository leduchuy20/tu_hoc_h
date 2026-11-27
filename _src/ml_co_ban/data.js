/* ===== Dữ liệu khoá "Machine Learning cơ bản" (học cùng sách của Vũ Hữu Tiệp) ===== */
const BOOK = { off: 12, pages: 400 };   // trang PDF = trang in + 12
const PARTS = [
  { n: "I", t: "Kiến thức toán cơ bản", a: 0, b: 3, d: "Đại số tuyến tính, đạo hàm theo vector/ma trận, xác suất, MLE và MAP: bộ công cụ để đọc mọi phần sau." },
  { n: "II", t: "Tổng quan về machine learning", a: 4, b: 7, d: "Bài toán, dữ liệu, hàm mất mát; vector đặc trưng; mô hình đầu tiên (linear regression) và hiện tượng overfitting." },
  { n: "III", t: "Khởi động", a: 8, b: 10, d: "Ba thuật toán trực quan, ít toán: KNN, K-means, Naive Bayes." },
  { n: "IV", t: "Neural networks", a: 11, b: 15, d: "Gradient descent, perceptron, logistic và softmax regression, rồi mạng nhiều lớp với backpropagation." },
  { n: "V", t: "Hệ thống khuyến nghị", a: 16, b: 18, d: "Gợi ý dựa trên nội dung, lọc cộng tác theo láng giềng và phân tích ma trận." },
  { n: "VI", t: "Giảm chiều dữ liệu", a: 19, b: 21, d: "SVD, PCA và LDA: nén dữ liệu mà giữ lại điều quan trọng." },
  { n: "VII", t: "Tối ưu lồi", a: 22, b: 24, d: "Tập lồi, hàm lồi, bài toán tối ưu lồi (LP, QP), đối ngẫu Lagrange và điều kiện KKT." },
  { n: "VIII", t: "Support vector machines", a: 25, b: 28, d: "SVM lề cứng, lề mềm, kernel và SVM nhiều lớp." }
];
