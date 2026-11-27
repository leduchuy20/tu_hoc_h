import numpy as np
from sklearn.svm import SVC
from sklearn.datasets import make_circles, load_digits
from sklearn.model_selection import train_test_split, cross_val_score

X, y = make_circles(300, noise=0.1, factor=0.4, random_state=0)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0)
for name, m in [("linear", SVC(kernel="linear")), ("poly bậc 2", SVC(kernel="poly", degree=2, coef0=1)), ("RBF", SVC(kernel="rbf"))]:
    m.fit(Xtr, ytr); print(f"hai vòng tròn, kernel {name:10s}: accuracy test {m.score(Xte, yte):.3f}")

for g in [0.1, 1, 10, 100, 1000]:                             # γ lớn: mỗi điểm chỉ "ảnh hưởng" vùng rất nhỏ quanh nó
    m = SVC(kernel="rbf", gamma=g).fit(Xtr, ytr)
    print(f"RBF γ = {g:6}: train {m.score(Xtr, ytr):.3f} | test {m.score(Xte, yte):.3f} | {len(m.support_)} support vectors")

# Kernel trick: k(x, z) = (xᵀz + 1)² bằng tích vô hướng của ánh xạ φ 6 chiều, mà không cần tính φ
phi = lambda v: np.array([1, np.sqrt(2) * v[0], np.sqrt(2) * v[1], v[0] ** 2, v[1] ** 2, np.sqrt(2) * v[0] * v[1]])
a, c = np.array([1., 2]), np.array([3., -1])
print("(aᵀc + 1)² =", (a @ c + 1) ** 2, "| φ(a)ᵀφ(c) =", round(phi(a) @ phi(c), 6))

Xd, yd = load_digits(return_X_y=True)
for k in ["linear", "rbf"]:
    print(f"chữ số viết tay, kernel {k}: 5-fold accuracy {cross_val_score(SVC(kernel=k), Xd / 16, yd, cv=5).mean():.3f}")
