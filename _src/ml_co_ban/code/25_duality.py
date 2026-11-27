import numpy as np
from scipy.optimize import minimize

# Bài toán gốc: min x₁² + x₂²  với ràng buộc  x₁ + 2x₂ ≥ 2   (viết lại: 2 − x₁ − 2x₂ ≤ 0)
# Lagrangian L(x, λ) = ‖x‖² + λ(2 − x₁ − 2x₂). Cực tiểu theo x: x = (λ/2, λ) ⇒ g(λ) = 2λ − 5λ²/4
g = lambda lam: 2 * lam - 1.25 * lam ** 2
primal = minimize(lambda x: x @ x, [0, 0], constraints=[{"type": "ineq", "fun": lambda x: x[0] + 2 * x[1] - 2}])
print("p* (bài toán gốc) =", round(primal.fun, 4), "tại x* =", np.round(primal.x, 4))
for lam in [0, 0.4, 0.8, 1.2, 1.6]:
    print(f"g({lam}) = {g(lam):.4f}  ≤ p*")                            # weak duality: mọi g(λ) là chặn dưới
lam_star = 0.8                                                           # g'(λ) = 2 − 2.5λ = 0
print("d* = max g(λ) =", round(g(lam_star), 6), "tại λ* =", lam_star, "→ duality gap =", round(primal.fun - g(lam_star), 6))

# Kiểm tra KKT tại (x*, λ*)
x = np.array([lam_star / 2, lam_star])
print("KKT | khả thi:", x[0] + 2 * x[1] >= 2 - 1e-9, "| λ* ≥ 0:", lam_star >= 0,
      "| complementary slackness λ*·(2 − x₁ − 2x₂) =", round(lam_star * (2 - x[0] - 2 * x[1]), 9),
      "| ∇ₓL = 2x − λ*(1, 2) =", 2 * x - lam_star * np.array([1, 2]))
