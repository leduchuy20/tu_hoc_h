import numpy as np
from sklearn.svm import SVC

rng = np.random.default_rng(1)                                 # hai lớp chồng lên nhau một phần
X = np.vstack([rng.normal([0, 0], 1.0, (60, 2)), rng.normal([1.6, 1.3], 1.0, (60, 2))]); y = np.r_[-np.ones(60), np.ones(60)]

for C in [0.01, 1, 100]:
    m = SVC(kernel="linear", C=C).fit(X, y); w = m.coef_[0]
    xi = np.maximum(0, 1 - y * m.decision_function(X))        # slack ξᵢ = max(0, 1 − yᵢ(wᵀxᵢ + b))
    print(f"C = {C:6}: lề 1/‖w‖ = {1 / np.linalg.norm(w):.3f} | {len(m.support_):3d} support vectors | Σξ = {xi.sum():6.2f} | accuracy {m.score(X, y):.3f}")

# Dạng không ràng buộc: min  ½‖w‖² + C Σ max(0, 1 − yᵢ(wᵀxᵢ + b))   → gradient descent trên hinge loss
C, w, b = 1.0, np.zeros(2), 0.0
for it in range(3000):
    lr = 0.01 / (1 + it / 500)
    act = y * (X @ w + b) < 1                                    # các điểm đang vi phạm lề
    w -= lr * (w - C * (y[act, None] * X[act]).sum(0)); b -= lr * (-C * y[act].sum())
sk = SVC(kernel="linear", C=1).fit(X, y)
print("hinge loss + GD: w =", np.round(w, 3), "b =", round(b, 3), "| scikit-learn:", np.round(sk.coef_[0], 3), round(sk.intercept_[0], 3))
