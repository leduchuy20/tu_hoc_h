"""Khoá khoá học MOS bằng mật khẩu (mã hoá AES-256-GCM, giải mã trong trình duyệt bằng WebCrypto).

  python _src/lock_mos.py --password   đặt / đổi mật khẩu (hỏi 2 lần, KHÔNG lưu mật khẩu), rồi mã hoá luôn
  python _src/lock_mos.py              mã hoá lại 3 sổ tay sau khi sửa (không cần nhập mật khẩu)

Cách hoạt động (khoá 2 lớp):
  - Khoá nội dung (DEK, 32 byte ngẫu nhiên) nằm trong _src/.mos_key  → CHỈ ở trên máy, đã .gitignore, ĐỪNG chia sẻ.
  - _src/mos_lock.json chứa DEK đã được bọc bằng khoá sinh từ mật khẩu (PBKDF2-SHA256) → đưa lên GitHub được.
  - Mỗi sổ tay gốc → khoa.html cùng thư mục (nội dung mã hoá bằng DEK). Trình duyệt: mật khẩu → mở DEK → mở trang.
  - "Ghi nhớ trên thiết bị này" lưu DEK vào localStorage key "mosk:dek" (không nằm trong Xuất tiến độ).
Đổi mật khẩu không đổi DEK nên thiết bị đã ghi nhớ vẫn mở được. Muốn thu hồi mọi thiết bị: xoá _src/.mos_key rồi chạy --password.
Bước --password chỉ dùng thư viện chuẩn của Python (không cần cài gì).
Bước mã hoá trang cần:  pip install cryptography  (nếu máy không cài được, ví dụ bị antivirus chặn,
thì nhờ Claude chạy  python _src/lock_mos.py  — bước này KHÔNG cần mật khẩu).
Bọc khoá nội dung: PBKDF2-SHA256(mật khẩu, salt) → 64 byte; 32 byte đầu XOR với DEK, 32 byte sau làm khoá HMAC-SHA256 để kiểm tra mật khẩu.
"""
import os, sys, json, base64, getpass, secrets, hashlib
import hmac
try:
    from cryptography.hazmat.primitives.ciphers.aead import AESGCM
except ImportError:
    AESGCM = None   # đặt mật khẩu vẫn chạy được (chỉ cần thư viện chuẩn); mã hoá trang thì cần cryptography

S = os.path.dirname(os.path.abspath(__file__)); R = os.path.dirname(S)
KEYF, LOCKF = os.path.join(S, ".mos_key"), os.path.join(S, "mos_lock.json")
PAGES = {  # bản gốc → bản khoá (cùng thư mục để mọi đường dẫn tương đối vẫn đúng)
    "MOS/word/WORD/Hoc MOS Word/So tay MOS Word (ban web offline).html": "Sổ tay MOS Word",
    "MOS/excel/EXCEL/TuHoc_Excel/So_tay_MOS_Excel_2019.html": "Sổ tay MOS Excel 2019",
    "MOS/powerpoint/POWERPOINT/Hoc MOS PowerPoint/So tay MOS PowerPoint.html": "Sổ tay MOS PowerPoint",
}
ITER = 310000
b64 = lambda b: base64.b64encode(b).decode()

def locked(rel):
    return os.path.dirname(rel) + "/khoa.html"

def set_password():
    p1 = getpass.getpass("Mật khẩu mới cho khoá MOS: "); p2 = getpass.getpass("Nhập lại: ")
    if p1 != p2: sys.exit("Hai lần nhập không khớp.")
    if len(p1) < 8: sys.exit("Mật khẩu nên dài ít nhất 8 ký tự.")
    if not os.path.exists(KEYF):
        open(KEYF, "w").write(b64(secrets.token_bytes(32))); print("Đã tạo khoá nội dung mới:", KEYF)
    dek = base64.b64decode(open(KEYF).read().strip())
    salt = secrets.token_bytes(16)
    km = hashlib.pbkdf2_hmac("sha256", p1.encode("utf8"), salt, ITER, 64)
    wdek = bytes(a ^ b for a, b in zip(dek, km[:32]))
    tag = hmac.new(km[32:], wdek, hashlib.sha256).digest()
    json.dump({"v": 2, "it": ITER, "salt": b64(salt), "wdek": b64(wdek), "tag": b64(tag)}, open(LOCKF, "w"), indent=1)
    print("Đã đặt mật khẩu →", LOCKF)

LOCK_BTN = """<!-- MOSLOCK START (chỉ có trong bản khoá) -->
<button id="mosLockBtn" title="Khoá lại: quên mật khẩu đã ghi nhớ trên thiết bị này" onclick="try{localStorage.removeItem('mosk:dek')}catch(e){};location.reload()" style="position:fixed;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:9998;border:0;border-radius:999px;padding:8px 12px;background:rgba(31,27,20,.82);color:#fff;font:700 13px system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px -8px rgba(0,0,0,.5)">🔒 Khoá</button>
<!-- MOSLOCK END -->
"""

WRAP = """<!DOCTYPE html>
<html lang="vi"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>🔒 __TITLE__</title>
<link rel="icon" type="image/png" href="__UP__icons/icon-192.png"><meta name="theme-color" content="#f6f2ea">
<style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f6f2ea;color:#1f1b14;font:16px/1.55 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:20px}
@media (prefers-color-scheme:dark){body{background:#16140f;color:#f1ebdf}.card{background:#201d17!important;border-color:#363127!important}input[type=password]{background:#16140f!important;color:#f1ebdf!important;border-color:#4a4335!important}}
.card{width:min(100%,400px);background:#fffdf8;border:1px solid #e7dfd0;border-radius:20px;padding:28px 24px;box-shadow:0 12px 34px -16px rgba(31,27,20,.3);text-align:center}
.ic{font-size:44px;line-height:1}h1{font-size:21px;margin:10px 0 4px}p{margin:0 0 16px;opacity:.75;font-size:14.5px}
input[type=password]{width:100%;font:inherit;font-size:17px;padding:11px 14px;border-radius:12px;border:1.5px solid #e7dfd0;background:#fff;color:#1f1b14}
input[type=password]:focus{outline:none;border-color:#107c41}
label{display:flex;gap:8px;align-items:center;justify-content:center;margin:12px 0;font-size:14px;opacity:.85}
button{width:100%;border:0;border-radius:999px;padding:12px;font:700 16px system-ui,sans-serif;background:#107c41;color:#fff;cursor:pointer}
button:disabled{opacity:.6}.err{color:#d93025;font-weight:600;min-height:22px;margin-top:10px;font-size:14px}
a{color:inherit;opacity:.7;font-size:14px}.shake{animation:sh .4s}@keyframes sh{25%{transform:translateX(-6px)}50%{transform:translateX(6px)}75%{transform:translateX(-3px)}}
</style></head><body>
<form class="card" id="f" autocomplete="off"><div class="ic">🔒</div><h1>__TITLE__</h1><p>Khoá học này cần mật khẩu.</p>
<input type="password" id="pw" placeholder="Mật khẩu" autofocus autocomplete="current-password">
<label><input type="checkbox" id="rm" checked> Ghi nhớ trên thiết bị này</label>
<button id="go">Mở khoá</button><div class="err" id="er"></div><a href="__UP__index.html">← Về trang chủ Góc tự học</a></form>
<script>
(function(){
var L=__LOCK__,P=__PAGE__;
function u8(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function b64(a){var s="";a=new Uint8Array(a);for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s)}
var er=document.getElementById("er"),go=document.getElementById("go"),f=document.getElementById("f");
if(!window.crypto||!crypto.subtle){er.textContent="Trình duyệt này không hỗ trợ giải mã (cần Chrome/Edge/Safari/Firefox mới, mở qua https).";go.disabled=true;return}
function show(dek){return crypto.subtle.importKey("raw",dek,"AES-GCM",false,["decrypt"]).then(function(k){return crypto.subtle.decrypt({name:"AES-GCM",iv:u8(P.iv)},k,u8(P.ct))}).then(function(pt){var h=new TextDecoder().decode(pt);function w(){document.open();document.write(h);document.close()}if(document.readyState==="complete")w();else window.addEventListener("load",w)})}
var saved=null;try{saved=localStorage.getItem("mosk:dek")}catch(e){}
if(saved){show(u8(saved)).catch(function(){try{localStorage.removeItem("mosk:dek")}catch(e){}er.textContent="Khoá đã ghi nhớ không còn đúng, hãy nhập lại mật khẩu."})}
f.addEventListener("submit",function(e){e.preventDefault();var pw=document.getElementById("pw").value;if(!pw)return;go.disabled=true;go.textContent="Đang mở…";er.textContent="";
var km;crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveBits"]).then(function(k){return crypto.subtle.deriveBits({name:"PBKDF2",salt:u8(L.salt),iterations:L.it,hash:"SHA-256"},k,512)})
.then(function(bits){km=new Uint8Array(bits);return crypto.subtle.importKey("raw",km.slice(32),{name:"HMAC",hash:"SHA-256"},false,["verify"])})
.then(function(mk){return crypto.subtle.verify("HMAC",mk,u8(L.tag),u8(L.wdek))})
.then(function(ok){if(!ok)throw 0;var w=u8(L.wdek),dek=new Uint8Array(32);for(var i=0;i<32;i++)dek[i]=w[i]^km[i];return dek.buffer})
.then(function(dek){if(document.getElementById("rm").checked){try{localStorage.setItem("mosk:dek",b64(dek))}catch(e){}}return show(new Uint8Array(dek))})
.catch(function(){go.disabled=false;go.textContent="Mở khoá";er.textContent="Sai mật khẩu.";f.classList.remove("shake");void f.offsetWidth;f.classList.add("shake");document.getElementById("pw").select()})});
})();
</script></body></html>
"""

def encrypt_all():
    if not (os.path.exists(KEYF) and os.path.exists(LOCKF)):
        sys.exit("Chưa đặt mật khẩu. Chạy:  python _src/lock_mos.py --password")
    if AESGCM is None:
        print("\n⚠️  Máy này chưa có thư viện cryptography nên CHƯA mã hoá 3 sổ tay.")
        print("   Mật khẩu đã đặt xong. Nhắn Claude: 'mã hoá lại MOS' (không cần gửi mật khẩu),")
        print("   hoặc tự cài:  pip install cryptography  rồi chạy  python _src/lock_mos.py"); return
    dek = base64.b64decode(open(KEYF).read().strip()); lock = json.load(open(LOCKF))
    if lock.get("v") != 2: sys.exit("mos_lock.json kiểu cũ — chạy lại: python _src/lock_mos.py --password")
    for rel, title in PAGES.items():
        src = os.path.join(R, rel)
        if not os.path.exists(src): print("THIẾU", rel); continue
        html = open(src, encoding="utf8").read()
        i = html.lower().rfind("</body>"); i = len(html) if i < 0 else i
        html = html[:i] + LOCK_BTN + html[i:]
        iv = secrets.token_bytes(12)
        page = {"iv": b64(iv), "ct": b64(AESGCM(dek).encrypt(iv, html.encode("utf8"), None))}
        up = "../" * rel.count("/")
        out = (WRAP.replace("__TITLE__", title).replace("__UP__", up)
               .replace("__LOCK__", json.dumps({k: lock[k] for k in ("it", "salt", "wdek", "tag")}))
               .replace("__PAGE__", json.dumps(page)))
        dst = os.path.join(R, locked(rel)); open(dst, "w", encoding="utf8", newline="\n").write(out)
        print("🔒", locked(rel), len(out))
    sys.path.insert(0, S); import finalize; finalize.main()   # cập nhật sw.js (cache offline bản khoá)

if __name__ == "__main__":
    if "--password" in sys.argv: set_password()
    encrypt_all()
