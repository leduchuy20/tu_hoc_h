# Cập nhật firmware KIỂU FILE qua mạng (Bài 20): tải các file .py mới theo một "bản kê" (manifest),
# kiểm tra mã băm SHA-256, giữ bản cũ để quay lui, rồi khởi động lại.
# manifest.json trên máy chủ:  {"version": "1.1.0", "files": {"main.py": "<sha256 hex>", ...}}
# Dùng:  import ota; ota.check("http://192.168.1.10:8001/manifest.json", current="1.0.0")
import os
import json
import hashlib
import binascii


def _sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        while True:
            b = f.read(1024)
            if not b:
                break
            h.update(b)
    return binascii.hexlify(h.digest()).decode()


def _download(url, path):
    import requests
    r = requests.get(url)
    try:
        if r.status_code != 200:
            raise OSError("HTTP %d" % r.status_code)
        with open(path, "wb") as f:
            f.write(r.content)
    finally:
        r.close()


def check(manifest_url, current, reboot=True):
    """Trả về phiên bản mới nếu đã cập nhật, None nếu không có gì mới. Lỗi giữa chừng: bản cũ còn nguyên."""
    import requests
    r = requests.get(manifest_url)
    man = r.json()
    r.close()
    if man["version"] == current:
        return None
    base = manifest_url.rsplit("/", 1)[0] + "/"
    files = man["files"]
    # 1) Tải hết về file tạm và kiểm tra băm TRƯỚC khi đụng vào file đang chạy
    for name, digest in files.items():
        _download(base + name, name + ".new")
        if _sha256(name + ".new") != digest:
            for n in files:
                try:
                    os.remove(n + ".new")
                except OSError:
                    pass
            raise ValueError("sai mã băm: " + name)
    # 2) Giữ bản cũ (.bak) rồi thay
    for name in files:
        try:
            os.rename(name, name + ".bak")
        except OSError:
            pass                                  # file mới hoàn toàn
        os.rename(name + ".new", name)
    with open("version.json", "w") as f:
        json.dump({"version": man["version"], "previous": current}, f)
    print("[ota] đã cập nhật", current, "→", man["version"])
    if reboot:
        import machine
        machine.reset()
    return man["version"]


def rollback():
    """Quay lại bản trước: đổi các file .bak về chỗ cũ."""
    for name in os.listdir():
        if name.endswith(".bak"):
            os.rename(name, name[:-4])
    print("[ota] đã quay lại bản trước")
