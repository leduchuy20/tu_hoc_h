# Lọc nhiễu và điều khiển có trễ. Toàn hàm "thuần" (không đụng phần cứng)
# nên chạy được cả trên MicroPython lẫn Python thường và có test riêng (tests/test_filters.py).


def median(xs):
    """Trung vị: không bị một giá trị hỏng kéo lệch như trung bình."""
    s = sorted(xs)
    n = len(s)
    if n == 0:
        return None
    m = n // 2
    return s[m] if n % 2 else (s[m - 1] + s[m]) / 2


def valid(x, lo, hi):
    """Giá trị có thật và nằm trong dải vật lý của cảm biến? (x != x là cách bắt NaN)."""
    return x is not None and x == x and lo <= x <= hi


class Window:
    """Giữ n mẫu gần nhất (cửa sổ trượt)."""

    def __init__(self, n):
        self.n = n
        self.v = []

    def add(self, x):
        if x is None:
            return
        self.v.append(x)
        if len(self.v) > self.n:
            self.v.pop(0)

    def median(self):
        return median(self.v)

    def clear(self):
        self.v = []


class EMA:
    """Trung bình trượt mũ: y = y + a * (x - y). a nhỏ → mượt hơn nhưng phản ứng chậm hơn."""

    def __init__(self, alpha):
        self.a = alpha
        self.y = None

    def add(self, x):
        if x is not None:
            self.y = x if self.y is None else self.y + self.a * (x - self.y)
        return self.y


class Hysteresis:
    """Bật khi x >= on_at, chỉ tắt khi x <= off_at. Khoảng giữa giữ nguyên trạng thái cũ
    → không bật / tắt liên tục khi nhiệt độ dao động quanh ngưỡng."""

    def __init__(self, on_at, off_at, state=False):
        if off_at >= on_at:
            raise ValueError("off_at phải nhỏ hơn on_at")
        self.on_at = on_at
        self.off_at = off_at
        self.state = state

    def update(self, x):
        if x is None:
            return self.state
        if not self.state and x >= self.on_at:
            self.state = True
        elif self.state and x <= self.off_at:
            self.state = False
        return self.state
