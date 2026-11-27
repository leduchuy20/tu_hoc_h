"""Chạy mọi file code/*.py (hoặc các file truyền vào) và lưu output vào code/*.out để build chèn vào bài.
Dùng: python _src/ml_co_ban/run_code.py            # chạy hết
      python _src/ml_co_ban/run_code.py 07_linreg.py  # chạy một file"""
import os, sys, subprocess, glob, time
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "code")
files = sys.argv[1:] or sorted(os.path.basename(f) for f in glob.glob(os.path.join(HERE, "*.py")))
bad = 0
for f in files:
    t = time.time()
    r = subprocess.run([sys.executable, f], cwd=HERE, capture_output=True, text=True, timeout=900, env={**os.environ, "MPLBACKEND": "Agg", "PYTHONHASHSEED": "0"})
    if r.returncode: bad += 1; print("LỖI", f, r.stderr[-800:]); continue
    open(os.path.join(HERE, f[:-3] + ".out"), "w", encoding="utf8").write(r.stdout)
    print(f"ok {f} ({time.time() - t:.1f}s)")
sys.exit(1 if bad else 0)
