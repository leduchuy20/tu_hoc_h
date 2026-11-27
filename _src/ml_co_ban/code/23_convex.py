import numpy as np
rng = np.random.default_rng(0)

def looks_convex(f, dim, trials=20000, lo=-3, hi=3):
    """Kiểm tra bất đẳng thức Jensen f(θx + (1−θ)y) ≤ θf(x) + (1−θ)f(y) trên nhiều cặp điểm ngẫu nhiên.
    Tìm được phản ví dụ ⇒ chắc chắn không lồi; không tìm được thì chỉ là 'có vẻ lồi'."""
    for _ in range(trials):
        x, y, t = rng.uniform(lo, hi, dim), rng.uniform(lo, hi, dim), rng.random()
        if f(t * x + (1 - t) * y) > t * f(x) + (1 - t) * f(y) + 1e-9:
            return False, np.round(x, 2), np.round(y, 2)
    return True, None, None

tests = {"‖x‖₂ (chuẩn)": (lambda x: np.linalg.norm(x), 2), "max(x₁, x₂)": (lambda x: x.max(), 2),
         "log-sum-exp": (lambda x: np.log(np.exp(x).sum()), 2), "x₁·x₂": (lambda x: x[0] * x[1], 2),
         "sin(x)": (lambda x: np.sin(x[0]), 1), "−log(x), x ∈ (0, 3)": (lambda x: -np.log(x[0]), 1, 0.01), "log(x), x ∈ (0, 3)": (lambda x: np.log(x[0]), 1, 0.01)}
for name, (f, d, *lo) in tests.items():
    ok, x, y = looks_convex(f, d, lo=lo[0] if lo else -3)
    print(f"{name:20s}: {'có vẻ lồi' if ok else f'KHÔNG lồi, phản ví dụ x = {x}, y = {y}'}")

# Hàm bậc hai f(x) = xᵀAx lồi ⇔ A nửa xác định dương ⇔ mọi trị riêng ≥ 0
for A in [np.array([[2., 1], [1, 2]]), np.array([[1., 3], [3, 1]])]:
    print(A.tolist(), "trị riêng:", np.linalg.eigvalsh(A), "→", "lồi" if np.linalg.eigvalsh(A).min() >= 0 else "không lồi")
