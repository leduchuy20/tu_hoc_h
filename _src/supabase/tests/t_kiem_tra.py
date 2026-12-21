"""Test kiem_tra.sh + kiem_tra.sql (kiểm tra dữ liệu hằng ngày trong workflow sao lưu, 21/12/2026).
Cần Postgres cục bộ có shim.sql + schema.sql (database sbtest, cổng 5544, socket /tmp — xem _src/supabase/README.md) và psql.
Tạo 2 tài khoản giả: một tài khoản sạch, một tài khoản có đủ từng loại lỗi → kiểm tra từng phép bắt đúng, không báo nhầm, mã thoát, bảng tóm tắt.
Chạy:  python _src/supabase/tests/t_kiem_tra.py"""
import os, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
SH = os.path.join(HERE, "..", "sao_luu_github", "kiem_tra.sh")
DB = "postgresql://postgres@/sbtest?host=/tmp&port=5544"
errs = []
def ok(c, m):
    print(("PASS " if c else "FAIL ") + m)
    if not c: errs.append(m)
def sql(q): subprocess.run(["psql", DB, "-X", "-q", "-v", "ON_ERROR_STOP=1", "-c", q], check=True)
def run():
    s = tempfile.NamedTemporaryFile(delete=False, suffix=".md"); s.close()
    r = subprocess.run(["bash", SH], env=dict(os.environ, SUPABASE_DB_URL=DB, GITHUB_STEP_SUMMARY=s.name), capture_output=True, text=True)
    return r.returncode, r.stdout + r.stderr, open(s.name, encoding="utf-8").read()
G, X = "11111111-1111-1111-1111-11111111aaaa", "22222222-2222-2222-2222-22222222bbbb"
sql("delete from auth.users where email like '%@kt.test'")
sql(f"insert into auth.users(id, email) values ('{G}', 'tot@kt.test'), ('{X}', 'xau@kt.test')")
T = "floor((extract(epoch from now()) + 3*3600)/86400)::int"
sql(f"""insert into docs(user_id, coll, id, v) values
 ('{G}', 'stvs', 'apple', json_build_object('r',2,'i',5,'e',2.5,'l',0,'n',3,'d',{T}+5)::text),
 ('{G}', 'stvs', 'book', json_build_object('r',0,'i',0,'e',2.5,'l',0,'n',1,'h',12,'t',1797900000000,'d',{T})::text),
 ('{G}', 'stvs', 'cat', json_build_object('r',0,'i',0,'e',2.5,'l',0,'d',{T}+1)::text),
 ('{G}', 'stvm', 'nasa', '{{"w":"NASA","s":[]}}'), ('{G}', 'stvm', 'verse', '{{"w":"verse","s":[]}}')""")
sql(f"""insert into docs_history(user_id, coll, id, day, v, del, ver_at, saved_at) values ('{G}', 'stvs', 'apple', current_date, '{{"r":1,"n":2,"d":20000}}', false, now(), now())""")
code, out, summ = run()
ok(code == 0, "chỉ có tài khoản sạch: thoát 0 (lần chạy xanh)")
ok("::error::" not in out and "::warning::" not in out, "không báo nhầm lỗi / cảnh báo (NASA ≤ 4 chữ cái là viết tắt, lịch sử ít lượt hơn hiện tại)")
ok("🩺 Kiểm tra dữ liệu" in summ and "tot@kt.test" in summ and "Dung lượng database" in summ, "bảng tóm tắt có tiêu đề, tài khoản, dung lượng")
sql(f"""insert into docs(user_id, coll, id, v) values
 ('{X}','stvs','hong','{{not json'),
 ('{X}','stvs','ok1','{{"r":2,"i":5,"e":2.5,"l":0,"n":3,"d":20812}}'),
 ('{X}','stvs','dnull','{{"r":2,"i":5,"e":2.5,"l":0,"n":3}}'),
 ('{X}','stvs','iam','{{"r":2,"i":-3,"e":2.5,"l":0,"n":3,"d":20812}}'),
 ('{X}','stvs','esai','{{"r":2,"i":5,"e":9,"l":0,"n":3,"d":20812}}'),
 ('{X}','stvs','nnho','{{"r":4,"i":5,"e":2.5,"l":2,"n":3,"d":20812}}'),
 ('{X}','stvs','hthieu','{{"r":0,"i":0,"e":2.5,"l":0,"n":1,"h":6,"d":20812}}'),
 ('{X}','stvs','dchu','{{"r":2,"i":5,"e":2.5,"l":0,"n":3,"d":"abc"}}'),
 ('{X}','stvs','giam','{{"r":1,"i":1,"e":2.5,"l":0,"n":2,"d":20812}}'),
 ('{X}','stvs','giamok','{{"r":1,"i":1,"e":2.5,"l":0,"n":2,"d":20812}}'),
 ('{X}','stvs','quahan','{{"r":3,"i":10,"e":2.5,"l":0,"n":3,"d":20000}}'),
 ('{X}','stvm','VerseX','{{"w":"x","s":[]}}'), ('{X}','stvm','hoa','{{"w":"HOALONG","s":[]}}'), ('{X}','stvm','trong','{{"w":"","s":[]}}')""")
sql(f"insert into docs(user_id, coll, id, v, del) values ('{X}', 'stvs', 'daxoa', '{{bad', true)")
sql(f"""insert into docs_history(user_id, coll, id, day, v, del, ver_at, saved_at) values
 ('{X}','stvs','giam',current_date-1,'{{"r":5,"n":9}}',false,now(),now()), ('{X}','stvs','giamok',current_date-1,'{{"r":5,"n":9}}',false,now(),now()),
 ('{X}','stvs','biennmat',current_date-1,'{{"r":5,"n":9}}',false,now(),now())""")
sql(f"""insert into kv(user_id, k, v) values ('{X}', 'stv:srs', '{{}}'), ('{X}', 'stv:ktok', '{{"giamok":9}}')""")
sql(f"""insert into inbox(user_id, id, data, created_at) values ('{X}','old1','{{"w":"x"}}',now()-interval '2 days'), ('{X}','new1','{{"w":"y"}}',now())""")
code, out, summ = run()
errl = [l for l in out.splitlines() if l.startswith("::error::")]; warn = [l for l in out.splitlines() if l.startswith("::warning::")]
ok(code == 1, "có lỗi: thoát 1 (lần chạy đỏ → email)")
ok(any("JSON hỏng" in l and "stvs:hong" in l for l in errl) and not any("daxoa" in l for l in out.splitlines()), "dòng JSON hỏng bị bắt, dòng đã xoá thì bỏ qua")
sai = next((l for l in errl if "sai luật" in l), "")
ok(all(k in sai for k in ["dchu", "dnull", "esai", "hthieu", "iam", "nnho"]) and ": 6 " in sai and "ok1" not in sai, "6 thẻ sai luật (d trống / chữ, i âm, e ngoài 1,3–6, n < r + l, h thiếu t), thẻ đúng không bị bắt")
gi = next((l for l in errl if "NHIỀU lần hơn" in l), "")
ok("giam (9→2)" in gi and "giamok" not in gi, "thẻ giảm lượt ôn bị bắt; thẻ đã Bỏ qua trong 🩺 Kiểm tra sổ (stv:ktok) thì không")
ok(any("MẤT hẳn" in l and "biennmat" in l for l in errl), "thẻ có lịch sử mà mất dòng bị bắt")
ok(any("stv:srs" in l for l in errl), "khối kv cũ quay lại bị bắt")
ok(any("hộp thư" in l and "old1" in l and "new1" not in l for l in warn), "hộp thư kẹt > 1 ngày: cảnh báo (mục mới thì không)")
tt = next((l for l in warn if "Từ tự thêm" in l), "")
ok(all(k in tt for k in ["VerseX", "hoa", "trong"]) and "nasa" not in tt, "từ tự thêm: khoá chữ hoa / tên HOA dài / tên trống → cảnh báo")
ok("xau@kt.test" in summ and "❌" in summ and "⚠️" in summ and "Thẻ quá hạn hơn 30 ngày" in summ, "bảng tóm tắt có ❌ / ⚠️ / thẻ quá hạn")
ok(not any("tot@kt.test" in l for l in errl + warn), "tài khoản sạch vẫn không bị báo")
sql("delete from auth.users where email like '%@kt.test'")
r = subprocess.run(["bash", SH], env=dict(os.environ, SUPABASE_DB_URL="postgresql://postgres@/khongco?host=/tmp&port=5544"), capture_output=True, text=True)
ok(r.returncode != 0, "kết nối hỏng → thoát khác 0 (không im lặng)")
print("\n%s" % ("TẤT CẢ ĐẠT" if not errs else "%d LỖI" % len(errs))); sys.exit(1 if errs else 0)
