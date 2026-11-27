import numpy as np
from scipy import stats
np.set_printoptions(precision=3, suppress=True)

# Bảng xác suất đồng thời p(thời tiết, đi học muộn)
P = np.array([[0.30, 0.05],     # nắng: [đúng giờ, muộn]
              [0.25, 0.15],     # mưa
              [0.15, 0.10]])    # bão
print("tổng =", P.sum())
p_weather = P.sum(axis=1); p_late = P.sum(axis=0)          # xác suất biên: cộng theo hàng/cột
print("p(thời tiết) =", p_weather, "| p(đúng giờ, muộn) =", p_late)
print("p(muộn | mưa) =", round(P[1, 1] / p_weather[1], 3))   # có điều kiện = đồng thời / biên
print("p(mưa | muộn) =", round(P[1, 1] / p_late[1], 3), "(quy tắc Bayes)")
print("độc lập?", np.allclose(P, np.outer(p_weather, p_late)))

# Phân phối chuẩn nhiều chiều: lấy mẫu rồi ước lượng lại kỳ vọng và hiệp phương sai
rng = np.random.default_rng(0)
mu, Sigma = np.array([1.0, -1.0]), np.array([[2.0, 1.2], [1.2, 1.0]])
X = rng.multivariate_normal(mu, Sigma, size=20000)
print("kỳ vọng ước lượng:", X.mean(0)); print("hiệp phương sai ước lượng:\n", np.cov(X.T))

# Một vài phân phối khác
print("Bernoulli(0.3): p(1) =", stats.bernoulli(0.3).pmf(1))
print("Beta(2, 5): mật độ tại 0.2 =", round(stats.beta(2, 5).pdf(0.2), 3), "| kỳ vọng =", round(stats.beta(2, 5).mean(), 3))
print("Dirichlet([1, 1, 1]) một mẫu:", rng.dirichlet([1, 1, 1]), "(tổng = 1)")
