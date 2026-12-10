# _src/supabase — database Supabase của Góc tự học

Kế hoạch chuyển từ Firebase sang Supabase: xem mục “🗄️ Chuyển sang Supabase” trong `CLAUDE.md`.

| File | Việc |
|---|---|
| `schema.sql` | Toàn bộ cấu trúc database: 3 bảng `kv`, `docs`, `inbox` + Row Level Security + trigger + RPC `kv_put`, `gth_usage`. Chạy lại nhiều lần vẫn an toàn. |
| `tests/shim.sql` | Giả lập phần Supabase có sẵn (role `anon` / `authenticated`, schema `auth`) để thử `schema.sql` trên Postgres thường. |
| `tests/t_schema.py` | 32 kiểm tra: ghi có điều kiện, RLS giữa 2 người dùng, kéo theo con trỏ, hộp thư, xác thực 2 bước (aal1 / aal2), xoá tài khoản. |

## Tạo project (làm một lần, khoảng 5 phút)

1. Vào **supabase.com** → Sign in (đăng nhập bằng GitHub là nhanh nhất) → **New project**.
2. Điền:
   - Name: `goc-tu-hoc`
   - Database password: bấm Generate rồi **lưu lại ở chỗ an toàn** (trang web không cần mật khẩu này, chỉ dùng khi quản trị).
   - Region: **Southeast Asia (Singapore)** — gần Việt Nam nhất.
   - Gói: **Free**.
3. Đợi project tạo xong (1–2 phút).
4. Menu trái → **SQL Editor** → New query → dán **toàn bộ** nội dung `schema.sql` → **Run**. Thấy “Success. No rows returned” là xong.
5. Lấy 2 thông tin để gửi Claude (cả hai đều **công khai**, giống apiKey của Firebase — trang web nào dùng Supabase cũng để lộ chúng):
   - **Project URL**: dạng `https://xxxxxxxx.supabase.co`
   - **Publishable key** (`sb_publishable_…`) — nếu project chỉ có “anon key” (chuỗi dài bắt đầu bằng `eyJ…`) thì gửi anon key.
   - Cả hai nằm trong Project Settings → mục API / API Keys (hoặc nút **Connect** ở trên cùng).
6. ⚠️ **KHÔNG gửi** `service_role` key hay secret key (`sb_secret_…`): key đó bỏ qua mọi quyền, ai có nó là đọc / xoá được hết dữ liệu.

Phần cài đặt đăng nhập (Site URL, email, xác thực 2 bước) để tới giai đoạn 3.

## Mô hình dữ liệu (Firebase → Supabase)

| Firestore hiện tại | Supabase |
|---|---|
| `users/{uid}/kv/{id}` (+ `{id}@1`, `@2`… khi dài) | `kv (user_id, k, v, h, rev, updated_at)` — một dòng, không cần chia phần |
| `users/{uid}/stvx|stvi|stvr|stve/{từ}` (field `v`, `del`, `s`) | `docs (user_id, coll, id, v, del, updated_at)` |
| `users/{uid}/inbox/{id}` | `inbox (user_id, id, data jsonb, created_at)` |
| `users/{uid}/meta/stamp` | bỏ — Supabase không tính tiền theo lượt đọc nên không cần dấu thay đổi |
| `currentDocument.updateTime` (ghi có điều kiện) | cột `rev` + RPC `kv_put` |

Ảnh tự chọn (`stvi`) để ngay trong bảng `docs` (data URL), không dùng Supabase Storage: một nơi lưu, một kiểu API, ảnh của người dùng ít và đã thu nhỏ ≤ 640 px. Nếu sau này ảnh nhiều thì chuyển sang Storage.

## Cách gọi (cho các giai đoạn sau)

REST của Supabase (PostgREST), header `apikey: <publishable key>` + `Authorization: Bearer <access token của người dùng>`:

- Liệt kê khoá: `GET /rest/v1/kv?select=k,h,rev` (một request cho mọi khoá).
- Đọc giá trị: `GET /rest/v1/kv?select=k,v,h,rev&k=in.(…)`.
- Ghi có điều kiện: `POST /rest/v1/rpc/kv_put` body `{"items": [{"k", "v", "h", "rev"}]}` — `rev` null = không điều kiện, 0 = chỉ tạo mới, N = chỉ ghi khi trên mây đúng rev N; dòng trả về `ok = false` là xung đột (kéo bản mới, gộp, ghi lại).
- Ghi docs theo gói: `POST /rest/v1/docs?on_conflict=user_id,coll,id` + header `Prefer: resolution=merge-duplicates` (không gửi `user_id`, mặc định là người đang đăng nhập).
- **Cách kéo dữ liệu** mới của một coll: sắp theo `(updated_at, id)`, con trỏ = dòng cuối đã nhận:
  `GET /rest/v1/docs?coll=eq.stvr&or=(updated_at.gt.T,and(updated_at.eq.T,id.gt.ID))&order=updated_at,id&limit=1000`.
  Mốc lưu trên máy **lùi lại 60 giây** so với dòng cuối: một lệnh ghi đang chạy dở có thể mang giờ sớm hơn nhưng hiện ra muộn hơn; đọc lại vài dòng trùng không tốn gì, còn bỏ sót thì mất dữ liệu.
- Dung lượng: `POST /rest/v1/rpc/gth_usage` → số dòng, số byte của người dùng và cả database (gói Free tối đa 500 MB).

## Chạy thử schema trên máy

Cần Postgres 16 và `psycopg2-binary`:

```
initdb -D /tmp/pg -U postgres -A trust && pg_ctl -D /tmp/pg -o "-k /tmp -p 5544" start
psql -h /tmp -p 5544 -U postgres -f _src/supabase/tests/shim.sql
psql -h /tmp -p 5544 -U postgres -f _src/supabase/schema.sql
python _src/supabase/tests/t_schema.py
```

## Chạy test giai đoạn 2 (đồng bộ qua Supabase, 2 máy)

`tests/t_supa.py` chạy trang thật trong Playwright; `tests/sbmock.py` giả phần đăng nhập (GoTrue) bằng Python, còn `/rest/v1/*` được chuyển tới **PostgREST thật** chạy cục bộ trên Postgres có `shim.sql` + `schema.sql` — truy vấn, RLS, RPC giống hệt Supabase.

1. Postgres 16 (cổng 5544, socket `/tmp`), tạo vai trò + database:
   ```
   psql -h /tmp -p 5544 -U postgres -c "create role anon nologin; create role authenticated nologin; create role authenticator noinherit login; grant anon, authenticated to authenticator;"
   psql -h /tmp -p 5544 -U postgres -c "create database sbtest"
   sed '/^create role/d; /^insert into auth.users/d' _src/supabase/tests/shim.sql | psql -h /tmp -p 5544 -U postgres -d sbtest
   psql -h /tmp -p 5544 -U postgres -d sbtest -f _src/supabase/schema.sql
   ```
2. PostgREST 12 (tải bản `linux-static-x64` từ github.com/PostgREST/postgrest/releases): `./postgrest _src/supabase/tests/pgrst.conf` (cổng 3555, cùng jwt-secret với `sbmock.py`).
3. Dựng trang bản test (không nhúng `_src/supabase_config.json` — test tự đặt `cloud:sbcfg` trỏ tới Supabase giả), server tĩnh cổng 8765 phục vụ thư mục CHA của `goc_tu_hoc`.
4. `python _src/supabase/tests/t_supa.py` (cần `pip install psycopg2-binary playwright`). Mỗi lần chạy, `SB()` xoá sạch dữ liệu trong `sbtest`.

Đã kiểm tra trên project thật (09/12/2026, qua trình duyệt, chưa đăng nhập): mọi URL truy vấn mà `cloud.js` dùng đều được PostgREST nhận đúng cú pháp (trả 401 quyền, không phải 400), lỗi đăng nhập có dạng `{"code": 400, "error_code": "invalid_credentials", "msg": …}` giống `sbmock.py`.

## Giai đoạn 3 — bảo mật tài khoản (09/12/2026)

- **Xác thực 2 bước TOTP** (miễn phí, bật sẵn trên mọi project): `POST /auth/v1/factors` (tạo, `friendly_name` “App xác thực”, `issuer` “Góc tự học”) → `POST /auth/v1/factors/{id}/challenge` → `POST /auth/v1/factors/{id}/verify {challenge_id, code}` trả phiên **aal2**. Đăng nhập bằng mật khẩu chỉ được aal1; tài khoản có factor đã xác minh thì `cloud.js` KHÔNG lưu phiên aal1 mà hỏi mã, và RLS (`mfa_ok()` trong schema.sql) chặn mọi dữ liệu với phiên aal1. Đổi mật khẩu, tắt 2 bước cần aal2.
- **Link trong thư** (xác nhận email, đặt lại mật khẩu): `redirect_to` = trang tổng; Supabase quay về với `#access_token=…&refresh_token=…&type=signup|recovery` → trang tổng tự đăng nhập (signup) hoặc mở hộp “Đặt mật khẩu mới” (recovery, kèm ô mã nếu đã bật 2 bước). `#error_code=otp_expired` → báo link hết hạn.
- **Cấu hình cần làm trong Dashboard** (một lần): Authentication → URL Configuration → **Site URL** = địa chỉ trang tổng trên GitHub Pages, và thêm vào **Redirect URLs** cùng địa chỉ đó với `**` ở cuối. Không có thì link trong thư quay về `localhost:3000` (lỗi), nhưng việc xác nhận vẫn được ghi nhận.
- **Mất cả app lẫn khoá thiết lập**: Dashboard → SQL Editor:
  `delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'EMAIL_CUA_BAN');` rồi đăng nhập lại bằng mật khẩu.
- Test: `tests/t_supa_sec.py` (37 kiểm tra; `sbmock.py` giả factors / aal2 / link trong thư).

## Giai đoạn 5 — extension (09/12/2026)

Extension 1.3.0 (`extension/`, lịch sử — 1.4.0 đã bỏ phần chọn nơi lưu): popup có dòng **🗄️ Nơi lưu** (chỉ đổi được khi chưa đăng nhập; `chrome.storage.local "store"` = `supabase` hoặc không có = Firebase) — chọn giống nơi lưu của trang tổng. `gen.js` có `GTH_CFG.sb` (từ `_src/supabase_config.json`, `ext_build.py`). Bản Supabase trong `lib.js` (`sbSignIn` / `sbMfaDone` / `sbRefresh` — làm mới một lần cho mọi lời gọi cùng lúc / `sbKv` đọc 8 khoá bằng một request `k=in.(…)` / `sbInbox` upsert bảng `inbox`). `manifest.json` thêm quyền `https://*.supabase.co/*`. Test: `tests/t_ext_supa.py` (26 kiểm tra, chạy extension thật trong Chromium).

## Giai đoạn 6 — chỉ còn Supabase (09–10/12/2026)

- **6a (09/12)**: máy mới mặc định Supabase; công cụ “⤵ Chép dữ liệu từ Firebase sang Supabase” trên trang tổng (người dùng đã chép xong); 📦 dung lượng database trên thẻ ☁️ (`STORE.usage()`, RPC `gth_usage`, 5 phút / lần; lỗi thì thử lại sau 1 phút).
- **6b (10/12) — đã gỡ Firebase**: `cloud.js` chỉ còn `SUPABASE` (`STORE = SUPABASE`), bỏ object `FIREBASE`, dấu thay đổi (`STORE.stamp`, `cloud:seen:*`), chọn nơi lưu / ngăn riêng (`cloud:provider`, `cloud:@*`), công cụ chép từ Firebase, hướng dẫn tạo project Firebase / Rules / TOTP Cloud Shell. `_src/cloud_config.json` không còn dùng (finalize / ext_build chỉ đọc `supabase_config.json`). Extension 1.4.0: chỉ Supabase, bỏ quyền `identitytoolkit` / `securetoken` / `firestore`.
- **Máy / extension còn phiên Firebase cũ**: `dropFirebase()` (cloud.js, chạy lúc mở trang) — phiên ghi `p: "firebase"`, hoặc `cloud:provider = "firebase"`, hoặc token không phải JWT của Supabase (không có `role: authenticated` / `aal`) → bỏ phiên đó (dữ liệu trên máy giữ nguyên); có ngăn `cloud:@supabase` thì lấy phiên + hàng chờ trong đó ra dùng; xoá `cloud:cfg / provider / dev / migrated / seen:* / @*`. Extension: `FBGONE` (lib.js) — `auth` không có `sb` → bỏ, `auth@supabase` có thì dùng; xoá `store`, `auth@*`.
- **Test** (đều chạy trên Supabase cục bộ, `sbmock.py` có thêm `deny` = RLS từ chối, `revoke(uid)` = thu hồi phiên, `uid(email)`): `_src/tests/t_cloud.py`, `t_login.py`, `t_rel.py`, `t_en.py`, `t_ext.py` (chuyển từ Firebase giả) + `tests/t_schema.py`, `t_supa.py`, `t_supa_sec.py`, `t_ext_supa.py`. Đã bỏ `fsmock.py`, `t_sync.py` (dấu thay đổi), `t_2fa.py` (2 bước Firebase — `t_supa_sec.py` thay), `t_switch.py`, `t_migrate.py` (bản cũ ở `_backup/truoc-go-firebase/`).
- Ghi chú: kéo `docs` có thể lấy lại vài mục cuối (xem mốc kéo bên dưới); hook của Sổ so `at` (phần AI, Từ liên quan, Anh – Anh) và kích thước ảnh để không coi đó là dữ liệu mới.

## 🕘 Lịch sử tiến độ (10/12/2026)

- Bảng `kv_history` + trigger `kv_hist` (schema.sql mục 5): lần sửa / xoá đầu tiên trong ngày (giờ VN) của một khoá kv chép giá trị cũ vào `kv_history (user_id, k, day, v, h, rev, ver_at)`; mỗi khoá một bản / ngày, xoá bản > 30 ngày khi có bản mới. Chỉ đọc (RLS + mfa), không có quyền ghi.
- REST: `GET /rest/v1/kv_history?select=k,day,ver_at,rev&order=k.asc,day.desc` (danh sách), `...?select=v&k=eq.X&day=eq.D` (giá trị).
- Trang tổng: “🕘 Lịch sử tiến độ” → khôi phục = thay khoá đó (`forcePut`: đọc rev hiện tại rồi ghi đè, thử lại khi xung đột), `cloud:undo` để hoàn tác. Test: `tests/t_schema.py`, `tests/t_history.py`.

## 🤖 Tự sao lưu hằng tuần (GĐ B, 10/12/2026)

- `sao_luu_github/`: `sao_luu.sh` + `sao-luu.yml` + `README.md` (hướng dẫn) — dùng trong một repo GitHub RIÊNG TƯ, secret `SUPABASE_DB_URL` (Session pooler). Kết quả là artifact `.zip` (90 ngày) chứa file cùng định dạng nút 💾; trang tổng khôi phục nhận thẳng `.zip`. Test `tests/t_backup_job.py`.

## Tốc độ + sao lưu (10/12/2026)

- **Mốc kéo** `cloud:pull2:<coll>` = {t, id, r}: `t`/`id` = mục mới nhất đã thấy, `r` = giờ máy chủ lúc đọc trang đầu (header `Date` của PostgREST — trình duyệt đọc được, đã thử trên project thật). Lần sau bắt đầu từ `(t, id)` nếu `r − 60 giây ≥ t`, không thì từ `r − 60 giây` (một ghi đang chạy dở lúc đọc có updated_at sớm hơn nhưng hiện ra muộn). Mốc cũ không có `r` → lùi 60 giây từ `t` một lần. Trước đây luôn lùi từ `t` → mục ghi dồn bị kéo lại mỗi lần mở Sổ.
- Trang 1.000 mục (`stvi` 100), trang sau tải trước trong lúc trang này ghi vào IndexedDB (`IDB.batch`: một transaction / trang); các hook chạy song song (`hooksRun`).
- `tests/t_speed.py`: đo máy mới kéo dữ liệu cỡ thật + mở lại + ghi dồn + mục đến muộn. Kết quả lúc soạn (máy chủ cục bộ): 6,7 → ~2,5 giây, 34 → 12 lần đọc; mở lại 4 lần đọc rỗng.
- **💾 Sao lưu**: `STORE.dump(step)` (kv theo offset, docs theo con trỏ `(coll, id)` trang 200, inbox ≤ 1.000) → `GTHCloud.backup()` tải `goc-tu-hoc-sao-luu-YYYY-MM-DD.json.gz` (`{app: "goc-tu-hoc-backup", v: 1, at, email, kv, docs: {coll: {id: v | null}}, inbox}`); `GTHCloud.restore(file)` gộp (xem CLAUDE.md). Test `tests/t_backup.py`. Gói Free không có sao lưu tự động của Supabase.

## ⚡ Realtime (GĐ D, 10/12/2026)

- `schema.sql` mục 6: `sync_ping (user_id, at, dev, what)` — trigger mức câu lệnh trên kv / docs / inbox cập nhật dòng của tài khoản; `dev` = header `x-client-info` (`gth/<mã tab>`, hàm `gth_dev()`) để tab bỏ qua tin của chính mình. Bảng nằm trong publication `supabase_realtime`; RLS chỉ đọc của mình (+ mfa).
- Kết nối (đã thử bắt tay trên project thật): `wss://<ref>.supabase.co/realtime/v1/websocket?apikey=<publishable>&vsn=1.0.0` → `phx_join` topic `realtime:<tên>`, `payload.config.postgres_changes = [{event: "*", schema: "public", table: "sync_ping", filter: "user_id=eq.<uid>"}]`, `access_token` = JWT; trả `phx_reply {status: "ok"}`; heartbeat topic `phoenix` mỗi 25 giây.
- Trong `cloud.js`: docs / inbox → chạy hook kéo tại chỗ; kv → đồng bộ đủ khi người dùng rảnh ≥ 30 giây, không thì hiện thanh “Máy khác vừa lưu…”. Chưa chạy mục 6 thì không có tin nào — mọi thứ chạy như trước.
- Test: `tests/t_realtime.py` (WebSocket giả bằng `page.route_web_socket`; có vá lỗi `KeyError 'code'` của Playwright 1.63 khi đóng trang), `tests/t_schema.py` (sync_ping).
