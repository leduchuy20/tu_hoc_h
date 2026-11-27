# Kiểm tra phần logic "thuần" của firmware ngay trên máy tính, không cần board.
import pytest
from filters import median, valid, Window, EMA, Hysteresis


def test_median_khong_bi_gia_tri_hong_keo_lech():
    assert median([24.1, 24.2, 85.0, 24.0, 24.3]) == 24.2      # trung bình sẽ là 36,3
    assert median([]) is None
    assert median([1, 3]) == 2


def test_valid_loai_nan_va_ngoai_dai():
    assert valid(25, -40, 80)
    assert not valid(None, -40, 80)
    assert not valid(float("nan"), -40, 80)
    assert not valid(85, -40, 80)


def test_window_giu_n_mau_moi_nhat():
    w = Window(3)
    for x in (1, 2, None, 3, 4):
        w.add(x)
    assert w.v == [2, 3, 4]


def test_ema_muot_dan():
    e = EMA(0.5)
    assert e.add(10) == 10
    assert e.add(20) == 15


def test_hysteresis_khong_bat_tat_lien_tuc():
    h = Hysteresis(30, 28.5)
    seq = [29.8, 30.1, 29.9, 30.0, 29.2, 28.6, 28.4, 29.0, 29.9]
    states = [h.update(x) for x in seq]
    assert states == [False, True, True, True, True, True, False, False, False]
    assert sum(a != b for a, b in zip(states, states[1:])) == 2   # chỉ đổi 2 lần
    assert h.update(None) is False                                 # mất số liệu: giữ nguyên


def test_hysteresis_kiem_tra_nguong():
    with pytest.raises(ValueError):
        Hysteresis(28, 30)
