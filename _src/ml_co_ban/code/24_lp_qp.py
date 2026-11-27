import numpy as np
from scipy.optimize import linprog, minimize

# LP: tiệm bánh làm x₁ mẻ bánh mì (lãi 3) và x₂ mẻ bánh ngọt (lãi 5)
# bột: 2x₁ + x₂ ≤ 16 | giờ lò: x₁ + 3x₂ ≤ 18 | đường: x₂ ≤ 5 | x ≥ 0
res = linprog(c=[-3, -5], A_ub=[[2, 1], [1, 3], [0, 1]], b_ub=[16, 18, 5], bounds=[(0, None)] * 2)  # linprog tìm min nên đổi dấu
print("LP: x =", np.round(res.x, 3), "| lãi lớn nhất =", round(-res.fun, 3))
for v in [(0, 0), (8, 0), (6, 4), (3, 5), (0, 5)]:                       # các đỉnh của miền khả thi
    print(f"   đỉnh {v}: lãi {3 * v[0] + 5 * v[1]}")

# QP: điểm trong hình vuông [0,1]² gần p = (2, 0.5) nhất  ⇔  min ‖x − p‖² với ràng buộc tuyến tính
p = np.array([2.0, 0.5])
qp = minimize(lambda x: ((x - p) ** 2).sum(), x0=[0.5, 0.5], jac=lambda x: 2 * (x - p),
              bounds=[(0, 1), (0, 1)], method="SLSQP")
print("QP: hình chiếu của", p, "lên hình vuông =", np.round(qp.x, 4), "| khoảng cách² =", round(qp.fun, 4))
