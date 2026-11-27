import numpy as np

# Dữ liệu tổng hợp: 200 user, 120 item, "sở thích thật" có 3 chiều ẩn
rng = np.random.default_rng(0); M, N, K0 = 200, 120, 3
R = np.clip(np.round(3 + rng.normal(0, .6, (M, K0)) @ rng.normal(0, .8, (K0, N)) + rng.normal(0, .3, (M, N))), 1, 5)
obs = rng.random((M, N)) < 0.15; tr = obs & (rng.random((M, N)) < 0.8); te = obs & ~tr
print(f"{obs.sum()} đánh giá đã biết ({obs.mean():.0%} ma trận): train {tr.sum()}, test {te.sum()}")
rmse = lambda P, m: np.sqrt(((P - R)[m] ** 2).mean())

mu = R[tr].mean(); bu = np.array([(R[u, tr[u]] - mu).mean() if tr[u].any() else 0 for u in range(M)])
print(f"baseline (trung bình + độ lệch của user): RMSE test = {rmse(mu + bu[:, None] + 0 * R, te):.3f}")

def mf(K, lam, lr=0.01, epochs=400):
    r = np.random.default_rng(1); X = 0.1 * r.normal(size=(M, K)); W = 0.1 * r.normal(size=(N, K))
    b, d = np.zeros(M), np.zeros(N)
    for ep in range(epochs):
        E = np.where(tr, X @ W.T + b[:, None] + d[None] + mu - R, 0)           # sai số chỉ tính trên ô đã biết
        X, W = X - lr * (E @ W + lam * X), W - lr * (E.T @ X + lam * W)
        b -= lr * E.sum(1); d -= lr * E.sum(0)
    P = X @ W.T + b[:, None] + d[None] + mu
    return rmse(P, tr), rmse(P, te)
for K, lam in [(1, 0.1), (3, 0.1), (3, 1.0), (10, 0.1), (10, 1.0)]:
    a, c = mf(K, lam); print(f"K = {K:2d}, λ = {lam:3.1f}: RMSE train {a:.3f} | test {c:.3f}")
