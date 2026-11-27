import numpy as np
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import Ridge
from sklearn.model_selection import cross_val_score, train_test_split

rng = np.random.default_rng(1)
x = rng.uniform(-1, 1, 40); y = np.sin(3 * x) + rng.normal(0, 0.2, 40)
X = x.reshape(-1, 1)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.5, random_state=0)
mse = lambda m, A, b: np.mean((m.predict(A) - b) ** 2)

print("bậc | λ      | MSE train | MSE test")
for deg, lam in [(1, 1e-6), (4, 1e-6), (15, 1e-6), (15, 1e-3), (15, 0.1), (15, 10.0)]:
    m = make_pipeline(PolynomialFeatures(deg), StandardScaler(), Ridge(alpha=lam)).fit(Xtr, ytr)
    print(f"{deg:3d} | {lam:<6g} | {mse(m, Xtr, ytr):9.3f} | {mse(m, Xte, yte):8.3f}")

# Chọn bậc bằng 5-fold cross-validation (chỉ dùng tập train)
scores = {d: -cross_val_score(make_pipeline(PolynomialFeatures(d), StandardScaler(), Ridge(1e-3)), Xtr, ytr, cv=5, scoring="neg_mean_squared_error").mean() for d in range(1, 13)}
best = min(scores, key=scores.get)
print("bậc tốt nhất theo cross-validation:", best, "| MSE CV =", round(scores[best], 3))
