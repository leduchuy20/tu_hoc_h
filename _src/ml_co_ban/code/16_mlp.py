import numpy as np
from sklearn.neural_network import MLPClassifier

# Dữ liệu xoắn ốc 3 nhánh (tự sinh): không tách được bằng đường thẳng
rng = np.random.default_rng(0); N, C = 100, 3
X = np.zeros((N * C, 2)); y = np.repeat(np.arange(C), N)
for c in range(C):
    r = np.linspace(0.05, 1, N); t = np.linspace(c * 4, (c + 1) * 4, N) + rng.normal(0, 0.2, N)
    X[c * N:(c + 1) * N] = np.column_stack([r * np.sin(t), r * np.cos(t)])

def softmax(Z): E = np.exp(Z - Z.max(1, keepdims=True)); return E / E.sum(1, keepdims=True)
d0, d1, d2 = 2, 100, C
W1, b1 = 0.01 * rng.normal(size=(d0, d1)), np.zeros(d1)
W2, b2 = 0.01 * rng.normal(size=(d1, d2)), np.zeros(d2)
Y = np.eye(C)[y]; lr, lam = 1.0, 1e-3
for it in range(10001):
    Z1 = X @ W1 + b1; A1 = np.maximum(Z1, 0)            # feedforward
    P = softmax(A1 @ W2 + b2)
    if it % 2500 == 0:
        loss = -np.mean(np.log(P[np.arange(len(y)), y])) + lam / 2 * ((W1 ** 2).sum() + (W2 ** 2).sum())
        print(f"vòng {it:5d} | loss {loss:.4f} | accuracy {(P.argmax(1) == y).mean():.3f}")
    E2 = (P - Y) / len(y)                                 # backpropagation
    dW2 = A1.T @ E2 + lam * W2; db2 = E2.sum(0)
    E1 = (E2 @ W2.T) * (Z1 > 0)
    dW1 = X.T @ E1 + lam * W1; db1 = E1.sum(0)
    W1 -= lr * dW1; b1 -= lr * db1; W2 -= lr * dW2; b2 -= lr * db2

sk = MLPClassifier(hidden_layer_sizes=(100,), alpha=1e-3, max_iter=3000, random_state=0).fit(X, y)
print("scikit-learn MLPClassifier accuracy:", round(sk.score(X, y), 3))
