import numpy as np
from sklearn.linear_model import Ridge

# 6 bộ phim, đặc trưng = thể loại (item profile): hành động, hài, tình cảm, khoa học viễn tưởng
items = ["Siêu anh hùng", "Phi vụ cười", "Mùa thu Hà Nội", "Du hành sao Hoả", "Hài hước học đường", "Chiến binh robot"]
P = np.array([[1, 1, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 0, 1]], float)
# Ma trận utility: hàng = user, cột = phim; NaN = chưa đánh giá
Y = np.array([[5, 1, np.nan, 4, np.nan, np.nan],
              [np.nan, 5, 4, 1, 5, np.nan],
              [2, np.nan, 5, np.nan, 4, 1]])
for u, name in enumerate(["An", "Bình", "Chi"]):
    known = ~np.isnan(Y[u])
    m = Ridge(alpha=0.5).fit(P[known], Y[u, known])          # mỗi user một mô hình tuyến tính riêng
    pred = m.predict(P[~known])
    print(f"{name}: trọng số theo thể loại {np.round(m.coef_, 2)}, bias {m.intercept_:.2f}")
    print("   dự đoán:", {items[i]: round(float(v), 2) for i, v in zip(np.where(~known)[0], pred)})
