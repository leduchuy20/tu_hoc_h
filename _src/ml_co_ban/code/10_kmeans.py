import numpy as np
from sklearn.datasets import make_blobs
from sklearn.cluster import KMeans

X, _ = make_blobs(n_samples=600, centers=[[2, 2], [8, 3], [3, 8]], cluster_std=1.1, random_state=0)

def kmeans(X, K, seed=0, iters=100):
    rng = np.random.default_rng(seed)
    C = X[rng.choice(len(X), K, replace=False)]                     # khởi tạo: K điểm ngẫu nhiên
    for it in range(iters):
        lab = ((X[:, None] - C[None]) ** 2).sum(-1).argmin(1)          # bước 1: gán về tâm gần nhất
        newC = np.array([X[lab == k].mean(0) for k in range(K)])       # bước 2: tâm = trung bình cụm
        if np.allclose(newC, C): break
        C = newC
    J = ((X - C[lab]) ** 2).sum()                                      # hàm mất mát: tổng bình phương khoảng cách
    return C, lab, J, it

C, lab, J, it = kmeans(X, 3)
print("tự viết: hội tụ sau", it, "vòng, J =", round(J, 1)); print("tâm:", np.round(C[np.argsort(C[:, 0])], 2).tolist())
sk = KMeans(3, n_init=10, random_state=0).fit(X)
print("scikit-learn: J (inertia) =", round(sk.inertia_, 1))

# Chọn K: J luôn giảm khi K tăng, tìm “khuỷu tay”
print("K -> J:", {k: round(KMeans(k, n_init=10, random_state=0).fit(X).inertia_) for k in range(1, 7)})

# Nén ảnh bằng K-means: thay mỗi pixel bằng màu của tâm cụm gần nhất (ảnh tự tạo 64x64, 3 kênh)
yy, xx = np.mgrid[0:64, 0:64] / 63
img = np.stack([xx, yy, 0.5 + 0.5 * np.sin(6 * xx * yy)], -1)          # dải màu chuyển mượt
px = img.reshape(-1, 3)
for K in [4, 16]:
    q = KMeans(K, n_init=4, random_state=0).fit(px)
    err = np.abs(q.cluster_centers_[q.labels_] - px).mean()
    print(f"K = {K:2d} màu: sai số trung bình mỗi kênh {err:.3f}; lưu {K} màu + {int(np.ceil(np.log2(K)))} bit/pixel thay vì 24 bit")
