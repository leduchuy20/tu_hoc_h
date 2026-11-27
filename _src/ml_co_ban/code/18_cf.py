import numpy as np

# 5 user × 6 item, 0 = chưa đánh giá
Y = np.array([[5, 4, 0, 2, 2, 0],
              [5, 0, 4, 2, 0, 1],
              [2, 0, 1, 5, 4, 0],
              [0, 1, 2, 4, 0, 5],
              [4, 5, 0, 0, 1, 2]], float)
mask = Y > 0

def predict(Y, mask, k=2):
    mu = np.array([Y[i, mask[i]].mean() for i in range(len(Y))])   # trung bình của mỗi user
    Yb = np.where(mask, Y - mu[:, None], 0.0)                      # chuẩn hoá: trừ trung bình, ô khuyết = 0
    n = np.linalg.norm(Yb, axis=1, keepdims=True) + 1e-9
    S = (Yb / n) @ (Yb / n).T                                      # cosine similarity giữa các user
    out = Y.copy()
    for u, i in zip(*np.where(~mask)):
        rated = [v for v in np.argsort(-S[u]) if v != u and mask[v, i]][:k]   # k user giống u nhất đã chấm item i
        w = S[u, rated]
        out[u, i] = mu[u] + (w @ Yb[rated, i]) / (np.abs(w).sum() + 1e-9)
    return S, out

S, user_user = predict(Y, mask)
print("độ giống nhau giữa các user (cosine sau chuẩn hoá):\n", np.round(S, 2))
print("user-user, ma trận đã điền:\n", np.round(user_user, 2))
S_i, item_item = predict(Y.T, mask.T)                             # item-item: làm y hệt trên ma trận chuyển vị
print("item-item, ma trận đã điền:\n", np.round(item_item.T, 2))
