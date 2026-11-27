from sklearn.datasets import load_iris, load_diabetes
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression, LinearRegression
from sklearn.cluster import KMeans
from sklearn.metrics import accuracy_score, mean_squared_error

# Phân loại (classification): học từ dữ liệu có nhãn, đầu ra là một lớp
X, y = load_iris(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0, stratify=y)
clf = LogisticRegression(max_iter=1000).fit(Xtr, ytr)          # E: dữ liệu train
print("Phân loại iris, accuracy trên test (P):", round(accuracy_score(yte, clf.predict(Xte)), 3))

# Hồi quy (regression): đầu ra là số thực
X, y = load_diabetes(return_X_y=True)
Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.3, random_state=0)
reg = LinearRegression().fit(Xtr, ytr)
print("Hồi quy diabetes, RMSE trên test:", round(mean_squared_error(yte, reg.predict(Xte)) ** 0.5, 1))

# Phân cụm (clustering): KHÔNG dùng nhãn
X, y = load_iris(return_X_y=True)
km = KMeans(n_clusters=3, n_init=10, random_state=0).fit(X)
print("Phân cụm iris thành 3 nhóm, số điểm mỗi nhóm:", sorted(int((km.labels_ == k).sum()) for k in range(3)))
# Mọi mô hình scikit-learn đều theo cùng một kiểu: tạo -> fit(X, y) -> predict(X_moi)
