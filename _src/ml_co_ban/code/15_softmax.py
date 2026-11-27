import numpy as np
from sklearn.datasets import make_blobs
from sklearn.linear_model import LogisticRegression

def softmax(Z):
    Z = Z - Z.max(axis=1, keepdims=True)                 # trừ max: kết quả không đổi nhưng không tràn số
    E = np.exp(Z); return E / E.sum(axis=1, keepdims=True)
print("softmax([1, 2, 3])      =", np.round(softmax(np.array([[1., 2, 3]])), 3))
print("softmax([1001,1002,1003])=", np.round(softmax(np.array([[1001., 1002, 1003]])), 3), "(bản không trừ max sẽ ra nan)")

X, y = make_blobs(n_samples=450, centers=[[0, 4], [4, 0], [-3, -2]], cluster_std=1.3, random_state=0)
Xb = np.column_stack([np.ones(len(X)), X]); C = 3; Y = np.eye(C)[y]      # one-hot
W = np.zeros((3, C)); lr = 0.1
for it in range(2000):
    P = softmax(Xb @ W)
    W -= lr * Xb.T @ (P - Y) / len(X)                     # gradient cross-entropy: Xᵀ(P − Y)/N
loss = -np.mean(np.log(softmax(Xb @ W)[np.arange(len(y)), y]))
print(f"tự viết: loss = {loss:.3f}, accuracy = {(softmax(Xb @ W).argmax(1) == y).mean():.3f}")
sk = LogisticRegression(C=1e6, max_iter=2000).fit(X, y)    # scikit-learn mặc định dùng softmax khi nhiều lớp
print(f"scikit-learn: accuracy = {sk.score(X, y):.3f}")
