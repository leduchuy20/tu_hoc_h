import numpy as np

# 1) Gradient descent cho linear regression, so với nghiệm đóng
rng = np.random.default_rng(0)
X = np.column_stack([np.ones(200), rng.uniform(-2, 2, 200)]); y = X @ np.array([1.5, -3.0]) + rng.normal(0, 0.3, 200)
grad = lambda w, Xb, yb: Xb.T @ (Xb @ w - yb) / len(yb)                 # gradient của (1/2N)‖Xw − y‖²
w = np.zeros(2)
for it in range(500):
    g = grad(w, X, y)
    if np.linalg.norm(g) < 1e-6: break                                  # điều kiện dừng: gradient đủ nhỏ
    w -= 0.1 * g
print("GD:", np.round(w, 4), "sau", it, "vòng | nghiệm đóng:", np.round(np.linalg.lstsq(X, y, rcond=None)[0], 4))

# 2) Hàm một biến không lồi: f(x) = x² + 6 sin(2x); thử learning rate và momentum
f, df = lambda x: x ** 2 + 6 * np.sin(2 * x), lambda x: 2 * x + 12 * np.cos(2 * x)
def run(x, lr, gamma=0.0, nag=False, steps=100):
    v = 0.0
    for t in range(steps):
        g = df(x - gamma * v) if nag else df(x)                          # NAG: tính gradient tại điểm “nhìn trước”
        v = gamma * v + lr * g; x -= v
        if abs(df(x)) < 1e-4 and abs(v) < 1e-5: break
    return x, t
for name, kw in [("GD lr=0.01", dict(lr=0.01)), ("GD lr=0.1", dict(lr=0.1)), ("GD lr=0.3", dict(lr=0.3)),
                 ("momentum γ=0.9", dict(lr=0.01, gamma=0.9)), ("NAG γ=0.9", dict(lr=0.01, gamma=0.9, nag=True))]:
    x, t = run(4.0, **kw)
    print(f"{name:16s} bắt đầu x=4 -> x = {x:7.3f}, f = {f(x):7.3f} ({t + 1} bước)")

# 3) Mini-batch SGD: mỗi bước chỉ dùng 16 điểm
w = np.zeros(2)
for epoch in range(20):
    for i in np.array_split(rng.permutation(200), 200 // 16):
        w -= 0.1 * grad(w, X[i], y[i])
print("mini-batch SGD sau 20 epoch:", np.round(w, 3))
