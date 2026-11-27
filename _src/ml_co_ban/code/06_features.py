import numpy as np
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.preprocessing import MinMaxScaler, StandardScaler, Normalizer
np.set_printoptions(precision=2, suppress=True)

# Bag of words: mỗi văn bản thành vector đếm số lần xuất hiện của từng từ trong từ điển
docs = ["học máy rất thú vị", "học sâu là một nhánh của học máy", "trời hôm nay rất đẹp"]
vec = CountVectorizer(token_pattern=r"(?u)\b\w+\b")             # giữ cả từ 1 ký tự
B = vec.fit_transform(docs)
print("từ điển:", vec.get_feature_names_out().tolist())
print(B.toarray())

# Chuẩn hoá đặc trưng: chiều cao (cm) và thu nhập (triệu đồng/tháng) có thang đo rất khác nhau
X_train = np.array([[150, 8.0], [160, 12.0], [170, 30.0], [180, 15.0]])
X_new = np.array([[165, 20.0]])
for name, sc in [("min-max [0, 1]", MinMaxScaler()), ("chuẩn hoá z-score", StandardScaler()), ("độ dài 1 (theo hàng)", Normalizer())]:
    sc.fit(X_train)                                  # CHỈ fit trên dữ liệu train
    print(f"{name:22s} điểm mới -> {sc.transform(X_new)[0]}")
