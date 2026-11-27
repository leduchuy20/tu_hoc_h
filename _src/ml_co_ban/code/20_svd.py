import numpy as np
from sklearn.datasets import load_sample_image

A = np.random.default_rng(0).normal(size=(4, 3))
U, s, Vt = np.linalg.svd(A)                                # full SVD: U 4×4, Vt 3×3
print("singular values:", np.round(s, 3), "| U trực giao:", np.allclose(U.T @ U, np.eye(4)))
S = np.zeros((4, 3)); S[:3, :3] = np.diag(s)
print("A = U Σ Vᵀ ?", np.allclose(A, U @ S @ Vt))
print("σ² = trị riêng của AᵀA:", np.round(s ** 2, 3), np.round(np.sort(np.linalg.eigvalsh(A.T @ A))[::-1], 3))

img = load_sample_image("china.jpg").mean(axis=2)          # ảnh xám 427 × 640 có sẵn trong scikit-learn
U, s, Vt = np.linalg.svd(img, full_matrices=False)
for k in [5, 20, 50, 100]:
    Ak = (U[:, :k] * s[:k]) @ Vt[:k]                       # truncated SVD rank k
    err = np.linalg.norm(img - Ak) / np.linalg.norm(img)
    keep = (s[:k] ** 2).sum() / (s ** 2).sum()
    print(f"k = {k:3d}: sai số tương đối {err:.3f} | giữ {keep:.4f} năng lượng | lưu {k * (427 + 640 + 1) / img.size:.1%} số")
