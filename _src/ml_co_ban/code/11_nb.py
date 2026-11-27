import numpy as np
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB, GaussianNB
from sklearn.datasets import load_iris
from sklearn.model_selection import cross_val_score

# Dữ liệu tự tạo: tin nhắn quảng cáo (1) hay bình thường (0)
docs = ["khuyến mãi lớn giảm giá sốc hôm nay", "nhận quà miễn phí bấm vào link", "giảm giá 50 phần trăm mua ngay",
        "trúng thưởng miễn phí nhận ngay", "mai đi học nhóm lúc mấy giờ", "tối nay ăn cơm ở nhà nhé",
        "gửi mình file bài tập hôm nay", "chiều nay họp nhóm ở thư viện"]
y = np.array([1, 1, 1, 1, 0, 0, 0, 0])
vec = CountVectorizer(token_pattern=r"(?u)\b\w+\b"); X = vec.fit_transform(docs).toarray()
nb = MultinomialNB(alpha=1.0).fit(X, y)

q = ["hôm nay giảm giá miễn phí", "hôm nay học nhóm ở thư viện"]
print("sklearn dự đoán:", nb.predict(vec.transform(q)).tolist(), "| xác suất lớp 1:", np.round(nb.predict_proba(vec.transform(q))[:, 1], 3).tolist())

# Tự tính: log p(c) + Σ_từ đếm × log p(từ | c), với làm trơn Laplace (α = 1)
x = vec.transform(q[:1]).toarray()[0]
for c in [0, 1]:
    cnt = X[y == c].sum(0); p_w = (cnt + 1) / (cnt.sum() + len(cnt))
    print(f"lớp {c}: log p(c) + Σ log p(từ|c) = {np.log((y == c).mean()) + x @ np.log(p_w):.3f}")

# Gaussian NB cho đặc trưng liên tục
X2, y2 = load_iris(return_X_y=True)
print("Gaussian NB trên iris, 5-fold accuracy:", round(cross_val_score(GaussianNB(), X2, y2, cv=5).mean(), 3))
