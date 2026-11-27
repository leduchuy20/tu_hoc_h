import numpy as np
np.set_printoptions(precision=3, suppress=True)

# Vector cột như trong sách: shape (d, 1). NumPy hay dùng vector 1 chiều shape (d,)
x = np.array([[1.0], [2.0], [3.0]]); print("x có shape", x.shape)

A = np.array([[2.0, 1.0], [1.0, 3.0]])
B = np.array([[0.0, 1.0], [1.0, 0.0]])
print("AB:\n", A @ B, "\nBA:\n", B @ A)              # nhân ma trận không giao hoán
print("A * B (nhân từng phần tử, KHÔNG phải nhân ma trận):\n", A * B)
print("(AB)^T == B^T A^T:", np.allclose((A @ B).T, B.T @ A.T))

# Giải Ax = b: dùng solve, đừng tính nghịch đảo rồi nhân (chậm và kém chính xác hơn)
b = np.array([3.0, 5.0])
print("nghiệm:", np.linalg.solve(A, b), "| det(A) =", round(np.linalg.det(A), 3))

# Trị riêng, vector riêng của ma trận ĐỐI XỨNG: dùng eigh (trị riêng thực, vector riêng trực chuẩn)
lam, V = np.linalg.eigh(A)
print("trị riêng:", lam, "| V^T V = I:", np.allclose(V.T @ V, np.eye(2)))
print("A v = λ v:", np.allclose(A @ V[:, 0], lam[0] * V[:, 0]))
print("chéo hoá A = V diag(λ) V^T:", np.allclose(V @ np.diag(lam) @ V.T, A))
print("A xác định dương (mọi trị riêng > 0):", bool(np.all(lam > 0)))

# Hạng: ma trận có một cột là tổ hợp tuyến tính của các cột khác
C = np.array([[1.0, 2.0, 3.0], [2.0, 4.0, 1.0], [3.0, 6.0, 0.0]])   # cột 2 = 2 × cột 1
print("rank(C) =", np.linalg.matrix_rank(C))

# Các chuẩn
v = np.array([3.0, -4.0])
print("L1 =", np.linalg.norm(v, 1), "| L2 =", np.linalg.norm(v), "| L∞ =", np.linalg.norm(v, np.inf))
print("Frobenius(A) =", round(np.linalg.norm(A, "fro"), 3), "= sqrt(trace(A^T A)) =", round(np.sqrt(np.trace(A.T @ A)), 3))
