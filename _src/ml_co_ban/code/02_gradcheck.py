import numpy as np
rng = np.random.default_rng(0)

def num_grad(f, X, eps=1e-6):
    """Gradient số bằng sai phân trung tâm, cho X là vector hoặc ma trận."""
    G = np.zeros_like(X)
    for idx in np.ndindex(X.shape):
        E = np.zeros_like(X); E[idx] = eps
        G[idx] = (f(X + E) - f(X - E)) / (2 * eps)
    return G

d, n = 4, 3
a, b = rng.normal(size=d), rng.normal(size=n)
A, M = rng.normal(size=(d, d)), rng.normal(size=(n, d))
x, X = rng.normal(size=d), rng.normal(size=(d, d))

tests = {
    "f(x) = aᵀx              -> a":            (lambda x: a @ x,                    lambda x: a, x),
    "f(x) = xᵀAx             -> (A + Aᵀ)x":    (lambda x: x @ A @ x,                lambda x: (A + A.T) @ x, x),
    "f(x) = ‖Mx − b‖²        -> 2Mᵀ(Mx − b)":  (lambda x: np.sum((M @ x - b) ** 2), lambda x: 2 * M.T @ (M @ x - b), x),
    "f(X) = trace(AX)        -> Aᵀ":           (lambda X: np.trace(A @ X),          lambda X: A.T, X),
    "f(X) = ‖X‖_F²           -> 2X":           (lambda X: np.sum(X ** 2),           lambda X: 2 * X, X),
}
for name, (f, g, z) in tests.items():
    err = np.abs(num_grad(f, z) - g(z)).max()
    print(f"{name:42s} sai lệch lớn nhất {err:.1e}  {'OK' if err < 1e-5 else 'SAI'}")
