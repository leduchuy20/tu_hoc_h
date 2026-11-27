import numpy as np
from sklearn.linear_model import Perceptron

rng = np.random.default_rng(2)
X = rng.uniform(-3, 3, (200, 2)); s = 0.5 + X @ np.array([1.0, -1.2])
X, y = X[np.abs(s) > 0.3][:60], np.sign(s[np.abs(s) > 0.3][:60])   # 60 điểm tách được bằng một đường thẳng, nhãn ±1
Xb = np.column_stack([np.ones(len(X)), X])               # bias trick

def pla(Xb, y, max_iter=1000):
    w = np.zeros(Xb.shape[1]); updates = 0
    for _ in range(max_iter):
        wrong = np.where(np.sign(Xb @ w) != y)[0]        # các điểm bị phân loại sai (sign(0) = 0 cũng tính là sai)
        if len(wrong) == 0: return w, updates
        i = rng.choice(wrong)
        w += y[i] * Xb[i]                                # cập nhật: kéo đường biên về phía điểm sai
        updates += 1
    return w, updates

w, n = pla(Xb, y)
print("hội tụ sau", n, "lần cập nhật; w =", np.round(w, 2), "| sai:", int((np.sign(Xb @ w) != y).sum()))
print("scikit-learn Perceptron accuracy:", Perceptron(random_state=0).fit(X, y).score(X, y))

# Dữ liệu KHÔNG tách được tuyến tính (XOR): PLA không bao giờ dừng
Xx = np.array([[0, 0], [1, 1], [0, 1], [1, 0]]); yx = np.array([-1, -1, 1, 1])
w, n = pla(np.column_stack([np.ones(4), Xx]), yx, max_iter=1000)
print("XOR: sau", n, "lần cập nhật vẫn còn", int((np.sign(np.column_stack([np.ones(4), Xx]) @ w) != yx).sum()), "điểm sai")
