import numpy as np
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier

X, y = load_digits(return_X_y=True)                        # 1797 ảnh 8×8 = 64 chiều (mỗi hàng một ảnh)
mu = X.mean(0); Xc = X - mu
C = Xc.T @ Xc / len(X)                                     # ma trận hiệp phương sai 64 × 64
lam, V = np.linalg.eigh(C); lam, V = lam[::-1], V[:, ::-1]  # sắp trị riêng giảm dần
for k in [2, 10, 30]:
    Z = Xc @ V[:, :k]; Xr = Z @ V[:, :k].T + mu            # chiếu xuống k chiều rồi khôi phục
    print(f"k = {k:2d}: giữ {lam[:k].sum() / lam.sum():.1%} phương sai | sai số khôi phục TB {((X - Xr) ** 2).sum(1).mean():.1f}")
sk = PCA(10).fit(X)
print("scikit-learn, tỉ lệ phương sai 10 thành phần:", round(sk.explained_variance_ratio_.sum(), 3))
print("PCA tự viết khớp scikit-learn (sai khác dấu):", np.allclose(np.abs(sk.components_), np.abs(V[:, :10].T), atol=1e-6))
for k in [64, 20, 5]:
    Z = PCA(k).fit_transform(X) if k < 64 else X
    print(f"KNN trên {k:2d} chiều, 5-fold accuracy: {cross_val_score(KNeighborsClassifier(3), Z, y, cv=5).mean():.3f}")
