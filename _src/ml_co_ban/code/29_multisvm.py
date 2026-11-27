import numpy as np
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression

def svm_loss(W, X, y, lam, delta=1.0):
    """Multi-class hinge loss (dạng vector hoá). X: N×d (đã thêm cột 1 — bias trick), W: d×C."""
    N = len(y); Z = X @ W
    M = np.maximum(0, Z - Z[np.arange(N), y][:, None] + delta); M[np.arange(N), y] = 0   # lề vi phạm của mỗi lớp sai
    loss = M.sum() / N + lam / 2 * (W ** 2).sum()
    G = (M > 0).astype(float); G[np.arange(N), y] = -G.sum(1)        # lớp sai: +x, lớp đúng: −(số lớp vi phạm)·x
    return loss, X.T @ G / N + lam * W

Xd, yd = load_digits(return_X_y=True); Xd = np.column_stack([Xd / 16, np.ones(len(Xd))])
Xtr, Xte, ytr, yte = train_test_split(Xd, yd, test_size=0.3, random_state=0)
rng = np.random.default_rng(0); W = 0.01 * rng.normal(size=(65, 10))

# Kiểm tra gradient bằng sai phân hữu hạn
_, G = svm_loss(W, Xtr[:50], ytr[:50], 0.01); i, j, e = 10, 3, 1e-5
Wp, Wm = W.copy(), W.copy(); Wp[i, j] += e; Wm[i, j] -= e
num = (svm_loss(Wp, Xtr[:50], ytr[:50], 0.01)[0] - svm_loss(Wm, Xtr[:50], ytr[:50], 0.01)[0]) / (2 * e)
print(f"gradient giải tích {G[i, j]:.6f} | sai phân hữu hạn {num:.6f}")

for ep in range(30):                                            # mini-batch gradient descent
    for idx in np.array_split(rng.permutation(len(ytr)), len(ytr) // 64):
        W -= 0.5 * svm_loss(W, Xtr[idx], ytr[idx], 1e-3)[1]
    if ep % 10 == 9: print(f"epoch {ep + 1}: loss {svm_loss(W, Xtr, ytr, 1e-3)[0]:.4f} | accuracy test {((Xte @ W).argmax(1) == yte).mean():.3f}")
print("so sánh softmax regression (scikit-learn):", round(LogisticRegression(max_iter=2000).fit(Xtr, ytr).score(Xte, yte), 3))
