import numpy as np
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline

X, y = load_iris(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=1, stratify=y)

def knn_predict(Xtr, ytr, Xq, k):
    d = ((Xq[:, None, :] - Xtr[None, :, :]) ** 2).sum(-1)          # bình phương khoảng cách Euclid [nq, ntr]
    idx = np.argsort(d, axis=1)[:, :k]                                # chỉ số k láng giềng gần nhất
    return np.array([np.bincount(ytr[i], minlength=3).argmax() for i in idx])   # bầu chọn đa số

for k in [1, 5, 15]:
    mine = (knn_predict(Xtr, ytr, Xte, k) == yte).mean()
    sk = KNeighborsClassifier(n_neighbors=k).fit(Xtr, ytr).score(Xte, yte)
    print(f"K = {k:2d} | tự viết {mine:.3f} | scikit-learn {sk:.3f}")

# Chọn K bằng cross-validation trên tập train
for k in [1, 5, 15, 45, 75]:
    print(f"K = {k:2d}: accuracy 5-fold CV trên train = {cross_val_score(KNeighborsClassifier(k), Xtr, ytr, cv=5).mean():.3f}")

# KNN rất nhạy với thang đo: phóng to một đặc trưng lên 100 lần
Xs = X.copy(); Xs[:, 1] *= 100
raw = cross_val_score(KNeighborsClassifier(5), Xs, y, cv=5).mean()
scaled = cross_val_score(make_pipeline(StandardScaler(), KNeighborsClassifier(5)), Xs, y, cv=5).mean()
print(f"một đặc trưng bị phóng 100 lần: {raw:.3f} | sau StandardScaler: {scaled:.3f}")
