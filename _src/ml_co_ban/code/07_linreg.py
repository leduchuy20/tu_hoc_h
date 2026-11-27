import numpy as np
from sklearn.linear_model import LinearRegression

# Dữ liệu tự tạo: diện tích căn hộ (m²) -> giá (tỷ đồng), có nhiễu
rng = np.random.default_rng(0)
area = rng.uniform(30, 120, size=40)
price = 0.035 * area + 0.4 + rng.normal(0, 0.25, size=40)

# Bias trick: thêm cột toàn 1 để gộp hệ số chặn vào w
Xbar = np.column_stack([np.ones_like(area), area])                     # shape (N, 2)
w = np.linalg.pinv(Xbar.T @ Xbar) @ Xbar.T @ price                     # w = (XᵀX)⁺ Xᵀ y
print("nghiệm theo công thức: b =", round(w[0], 4), "| hệ số =", round(w[1], 5))

lr = LinearRegression().fit(area.reshape(-1, 1), price)                # sklearn cần X 2 chiều (N, d)
print("scikit-learn:          b =", round(lr.intercept_, 4), "| hệ số =", round(lr.coef_[0], 5))

loss = np.mean((price - Xbar @ w) ** 2) / 2
print("hàm mất mát L = (1/2N)‖y − Xw‖² =", round(loss, 4))
print("dự đoán căn 75 m²:", round(lr.predict([[75]])[0], 2), "tỷ")

# Linear regression vẫn học được quan hệ phi tuyến nếu ta tự tạo đặc trưng phi tuyến (x, x²)
x = np.linspace(-2, 2, 30); y = 1 - 2 * x + 0.8 * x ** 2 + rng.normal(0, 0.1, 30)
w2 = np.linalg.lstsq(np.column_stack([np.ones_like(x), x, x ** 2]), y, rcond=None)[0]
print("khớp y = w0 + w1 x + w2 x²:", np.round(w2, 2), "(thật: 1, -2, 0.8)")
