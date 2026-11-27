import numpy as np
from scipy.optimize import minimize
from sklearn.svm import SVC

rng = np.random.default_rng(2)
X = np.vstack([rng.normal([2, 2], .6, (10, 2)), rng.normal([4.5, 4.5], .6, (10, 2))]); y = np.r_[-np.ones(10), np.ones(10)]

# Bài toán đối ngẫu: max Σλ − ½ λᵀKλ (K_ij = yᵢyⱼxᵢᵀxⱼ) với λ ≥ 0, Σλᵢyᵢ = 0  → giải dạng min bằng SLSQP
K = (y[:, None] * X) @ (y[:, None] * X).T
res = minimize(lambda l: 0.5 * l @ K @ l - l.sum(), np.zeros(20), jac=lambda l: K @ l - 1,
               bounds=[(0, None)] * 20, constraints=[{"type": "eq", "fun": lambda l: l @ y}], method="SLSQP")
lam = res.x; S = np.where(lam > 1e-5)[0]                     # support vectors: λ > 0
w = ((lam * y)[:, None] * X).sum(0); b = np.mean(y[S] - X[S] @ w)
print("support vectors (chỉ số):", S.tolist(), "| λ =", np.round(lam[S], 4))
print("tự giải đối ngẫu: w =", np.round(w, 4), "b =", round(b, 4), "| lề (margin) = 1/‖w‖ =", round(1 / np.linalg.norm(w), 4))
print("yᵢ(wᵀxᵢ + b) nhỏ nhất =", round((y * (X @ w + b)).min(), 4), "(= 1 tại các support vector)")

sk = SVC(kernel="linear", C=1e6).fit(X, y)                  # C rất lớn ≈ hard-margin
print("scikit-learn:        w =", np.round(sk.coef_[0], 4), "b =", round(sk.intercept_[0], 4), "| support vectors:", sorted(sk.support_.tolist()))
