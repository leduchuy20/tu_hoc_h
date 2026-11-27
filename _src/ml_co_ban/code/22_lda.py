import numpy as np
from sklearn.datasets import load_digits
from sklearn.discriminant_analysis import LinearDiscriminantAnalysis
from sklearn.decomposition import PCA
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier

# Hai lớp hình elip dài, nằm song song: hướng phương sai lớn nhất (PCA) KHÔNG tách được chúng
rng = np.random.default_rng(0); R = np.array([[np.cos(.5), -np.sin(.5)], [np.sin(.5), np.cos(.5)]])
X0 = rng.normal(size=(100, 2)) * [3, .5] @ R.T; X1 = rng.normal(size=(100, 2)) * [3, .5] @ R.T + R @ [0, 1.6]
m0, m1 = X0.mean(0), X1.mean(0)
Sw = (X0 - m0).T @ (X0 - m0) + (X1 - m1).T @ (X1 - m1)      # within-class scatter
w = np.linalg.solve(Sw, m1 - m0); w /= np.linalg.norm(w)    # nghiệm LDA hai lớp: w ∝ Sw⁻¹(m1 − m0)
pc = PCA(1).fit(np.vstack([X0, X1])).components_[0]
def fisher(v):
    a, b = X0 @ v, X1 @ v
    return (a.mean() - b.mean()) ** 2 / (a.var() + b.var())
print("hướng LDA:", np.round(w, 3), "| tỉ số Fisher:", round(fisher(w), 2))
print("hướng PCA:", np.round(pc, 3), "| tỉ số Fisher:", round(fisher(pc), 2))

X, y = load_digits(return_X_y=True)                          # 10 lớp → LDA cho tối đa 9 chiều
for name, Z in [("PCA 2 chiều", PCA(2).fit_transform(X)), ("LDA 2 chiều", LinearDiscriminantAnalysis(n_components=2).fit_transform(X, y)),
                ("LDA 9 chiều", LinearDiscriminantAnalysis().fit_transform(X, y))]:
    print(f"{name}: KNN 5-fold accuracy {cross_val_score(KNeighborsClassifier(5), Z, y, cv=5).mean():.3f}")
