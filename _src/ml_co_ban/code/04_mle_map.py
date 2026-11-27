import numpy as np
from scipy.optimize import minimize_scalar

# 1) MLE cho đồng xu: tung 10 lần được 7 mặt ngửa
n, k = 10, 7
nll = lambda t: -(k * np.log(t) + (n - k) * np.log(1 - t))     # âm log-likelihood
t_num = minimize_scalar(nll, bounds=(1e-6, 1 - 1e-6), method="bounded").x
print(f"MLE tối ưu số: {t_num:.4f} | công thức k/n: {k / n}")

# 2) MAP với prior Beta(a, b): nghiệm (k + a − 1) / (n + a + b − 2)
for a, b in [(1, 1), (2, 2), (10, 10)]:
    print(f"prior Beta({a},{b}) -> MAP = {(k + a - 1) / (n + a + b - 2):.3f}")

# 3) Ít dữ liệu: tung 3 lần, cả 3 lần ngửa
print("3/3 ngửa: MLE =", 3 / 3, "| MAP với Beta(2,2) =", (3 + 1) / (3 + 2))

# 4) MLE cho phân phối chuẩn: trung bình mẫu và phương sai CHIA N (bị lệch, hơi nhỏ hơn thực tế)
rng = np.random.default_rng(1)
var_mle, var_unb = [], []
for _ in range(20000):
    x = rng.normal(5.0, 2.0, size=5)                       # phương sai thật = 4
    var_mle.append(x.var()); var_unb.append(x.var(ddof=1))
print(f"trung bình của phương sai MLE (chia N)      : {np.mean(var_mle):.3f}")
print(f"trung bình của phương sai không chệch (N−1) : {np.mean(var_unb):.3f}  (thật: 4)")
