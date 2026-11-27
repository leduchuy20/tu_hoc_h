import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

sigmoid = lambda z: 1 / (1 + np.exp(-z))
# Dữ liệu tự tạo: số giờ ôn tập -> đỗ (1) / trượt (0)
rng = np.random.default_rng(0)
hours = rng.uniform(0, 8, 60); passed = (rng.random(60) < sigmoid(1.6 * (hours - 4))).astype(int)
X = np.column_stack([np.ones(60), hours])

w, lr, lam = np.zeros(2), 0.05, 1e-4
for epoch in range(300):                                   # SGD: mỗi lần một điểm
    for i in rng.permutation(60):
        w -= lr * ((sigmoid(X[i] @ w) - passed[i]) * X[i] + lam * w)   # gradient của cross-entropy + weight decay
p = sigmoid(X @ w)
loss = -np.mean(passed * np.log(p) + (1 - passed) * np.log(1 - p))
print(f"w = {np.round(w, 3)} | loss = {loss:.3f} | ngưỡng 0.5 tại {-w[0] / w[1]:.2f} giờ")
sk = LogisticRegression(C=1e6).fit(hours.reshape(-1, 1), passed)
print(f"scikit-learn: b = {sk.intercept_[0]:.3f}, w = {sk.coef_[0, 0]:.3f}")
print("xác suất đỗ khi ôn 3 / 5 giờ:", np.round(sigmoid(np.array([[1, 3], [1, 5]]) @ w), 3))

# Phân biệt chữ số 0 và 1 (ảnh 8x8 của scikit-learn)
Xd, yd = load_digits(return_X_y=True); m = yd < 2
Xtr, Xte, ytr, yte = train_test_split(Xd[m] / 16, yd[m], test_size=0.3, random_state=0)
print("chữ số 0 vs 1, accuracy test:", LogisticRegression(max_iter=1000).fit(Xtr, ytr).score(Xte, yte))
