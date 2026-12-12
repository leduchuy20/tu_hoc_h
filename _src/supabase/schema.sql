-- =====================================================================
-- Góc tự học — schema Supabase (giai đoạn 0, 09/12/2026; 10/12/2026: thêm kv_history = lịch sử tiến độ)
-- Chạy trong Supabase Dashboard → SQL Editor → dán cả file → Run.
-- Chạy lại nhiều lần vẫn an toàn (create if not exists / create or replace).
--
-- Ba bảng, mọi bảng đều có user_id và Row Level Security:
--   kv     một dòng = một khoá localStorage được đồng bộ (tiến độ mọi khoá học, aikey:*)
--   docs   dữ liệu theo từ của Sổ từ vựng, nhóm theo coll:
--            stvx = phần AI tự bổ sung · stvi = ảnh tự chọn (data URL)
--            stvr = Từ liên quan · stve = định nghĩa Anh – Anh  (thêm coll mới không cần sửa schema)
--   inbox  hộp thư: extension “Thêm vào sổ” ghi vào, Sổ từ vựng đọc rồi xoá
--   kv_history  bản cũ của kv (một bản / khoá / ngày, 30 ngày) — trigger tự ghi, người dùng chỉ đọc
--   docs_history bản cũ của docs nhóm stvs / stvm (một bản / dòng / ngày, 30 ngày) — 12/12/2026
--   sync_ping   tín hiệu “vừa đổi” cho Realtime (một dòng / tài khoản) — trigger tự ghi, người dùng chỉ đọc
-- Kiểu dữ liệu cố ý giữ đơn giản (text, bigint, boolean, thời gian) để sau này
-- dựng lại y hệt trên Cloudflare D1 (SQLite) nếu cần.
-- =====================================================================

-- ---------- 1. Bảng ----------
create table if not exists public.kv (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  k          text        not null check (length(k) between 1 and 200),
  v          text        not null,
  h          text        not null default '',          -- băm nội dung do trình duyệt tính (so nhanh, khỏi tải v)
  rev        bigint      not null default 1,           -- tăng 1 mỗi lần sửa → ghi có điều kiện (chống ghi đè khi 2 máy cùng sửa)
  updated_at timestamptz not null default now(),
  primary key (user_id, k)
);

create table if not exists public.docs (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  coll       text        not null check (coll ~ '^[a-z0-9_]{1,32}$'),
  id         text        not null check (length(id) between 1 and 300),
  v          text,                                     -- JSON (stvx / stvr / stve) hoặc data URL ảnh (stvi)
  del        boolean     not null default false,       -- true = đã xoá trên một máy (để máy khác cũng xoá)
  updated_at timestamptz not null default now(),
  primary key (user_id, coll, id)
);
-- kéo dữ liệu mới theo con trỏ (updated_at, id) — xem README mục “Cách kéo dữ liệu”
create index if not exists docs_pull on public.docs (user_id, coll, updated_at, id);

create table if not exists public.inbox (
  user_id    uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  id         text        not null check (length(id) between 1 and 200),   -- id cố định → extension gửi lại cũng không trùng
  data       jsonb       not null,                     -- {w, act: add|due|sense, ctx, url, title, t, ai, sense}
  created_at timestamptz not null default now(),
  primary key (user_id, id)
);

-- ---------- 2. Trigger: giờ máy chủ + rev ----------
-- updated_at luôn do máy chủ ghi (clock_timestamp: mỗi dòng một giờ riêng, kể cả trong cùng một lệnh ghi nhiều dòng);
-- không cho đổi user_id của dòng đã có.
create or replace function public.gth_touch() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  if tg_op = 'UPDATE' then
    new.user_id := old.user_id;
    if tg_table_name = 'kv' then new.rev := old.rev + 1; end if;
  elsif tg_table_name = 'kv' then
    new.rev := 1;
  end if;
  return new;
end $$;

drop trigger if exists kv_touch on public.kv;
create trigger kv_touch before insert or update on public.kv for each row execute function public.gth_touch();
drop trigger if exists docs_touch on public.docs;
create trigger docs_touch before insert or update on public.docs for each row execute function public.gth_touch();

-- ---------- 3. Row Level Security ----------
-- mfa_ok(): tài khoản đã bật xác thực 2 bước thì phiên đăng nhập phải qua bước 2 (aal2) mới đọc / ghi được dữ liệu;
-- chưa bật thì aal1 là đủ. Dạng security definer để không cần cấp quyền đọc bảng auth.mfa_factors.
create or replace function public.mfa_ok() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt() ->> 'aal', '') = 'aal2'
      or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified');
$$;
revoke all on function public.mfa_ok() from public, anon;
grant execute on function public.mfa_ok() to authenticated;

alter table public.kv    enable row level security;
alter table public.docs  enable row level security;
alter table public.inbox enable row level security;

drop policy if exists kv_own    on public.kv;
drop policy if exists docs_own  on public.docs;
drop policy if exists inbox_own on public.inbox;
create policy kv_own    on public.kv    for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy docs_own  on public.docs  for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy inbox_own on public.inbox for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists kv_mfa    on public.kv;
drop policy if exists docs_mfa  on public.docs;
drop policy if exists inbox_mfa on public.inbox;
create policy kv_mfa    on public.kv    as restrictive for all to authenticated using ((select public.mfa_ok())) with check ((select public.mfa_ok()));
create policy docs_mfa  on public.docs  as restrictive for all to authenticated using ((select public.mfa_ok())) with check ((select public.mfa_ok()));
create policy inbox_mfa on public.inbox as restrictive for all to authenticated using ((select public.mfa_ok())) with check ((select public.mfa_ok()));

revoke all on public.kv, public.docs, public.inbox from anon, public;
grant select, insert, update, delete on public.kv, public.docs, public.inbox to authenticated;

-- ---------- 4. RPC: ghi kv có điều kiện ----------
-- POST /rest/v1/rpc/kv_put  {"items": [{"k": "...", "v": "...", "h": "...", "rev": N}, {"k": "...", "del": true, "rev": N}]}
--   rev bỏ trống / null = ghi không điều kiện · 0 = chỉ tạo mới (đã có thì báo xung đột) · N > 0 = chỉ ghi khi rev trên mây đúng bằng N
-- Trả mỗi mục một dòng: key, ok (false = xung đột: máy khác vừa sửa → kéo bản mới về gộp rồi ghi lại), rev_now, at.
-- Mục xung đột không làm hỏng các mục khác trong cùng lệnh.
create or replace function public.kv_put(items jsonb)
returns table (key text, ok boolean, rev_now bigint, at timestamptz)
language plpgsql security invoker set search_path = '' as $$
declare
  it jsonb; kk text; ex bigint; rv bigint; ra timestamptz; uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authenticated' using errcode = '28000'; end if;
  if jsonb_typeof(items) <> 'array' then raise exception 'items must be an array' using errcode = '22023'; end if;
  for it in select value from jsonb_array_elements(items) loop
    kk := it ->> 'k';
    ex := (it ->> 'rev')::bigint;
    rv := null; ra := null;
    if coalesce((it ->> 'del')::boolean, false) then
      delete from public.kv t where t.user_id = uid and t.k = kk and (ex is null or t.rev = ex);
      if found or ex is null then
        key := kk; ok := true; rev_now := 0; at := clock_timestamp(); return next; continue;
      end if;
    elsif ex is null then
      insert into public.kv as t (user_id, k, v, h) values (uid, kk, it ->> 'v', coalesce(it ->> 'h', ''))
        on conflict (user_id, k) do update set v = excluded.v, h = excluded.h
        returning t.rev, t.updated_at into rv, ra;
    elsif ex = 0 then
      insert into public.kv as t (user_id, k, v, h) values (uid, kk, it ->> 'v', coalesce(it ->> 'h', ''))
        on conflict (user_id, k) do nothing
        returning t.rev, t.updated_at into rv, ra;
    else
      update public.kv t set v = it ->> 'v', h = coalesce(it ->> 'h', '')
        where t.user_id = uid and t.k = kk and t.rev = ex
        returning t.rev, t.updated_at into rv, ra;
    end if;
    if rv is not null then
      key := kk; ok := true; rev_now := rv; at := ra; return next;
    else   -- xung đột: báo rev hiện tại trên mây (0 = không có dòng)
      select t.rev, t.updated_at into rv, ra from public.kv t where t.user_id = uid and t.k = kk;
      key := kk; ok := false; rev_now := coalesce(rv, 0); at := ra; return next;
    end if;
  end loop;
end $$;
revoke all on function public.kv_put(jsonb) from public, anon;
grant execute on function public.kv_put(jsonb) to authenticated;

-- ---------- 5. Lịch sử tiến độ (10/12/2026) ----------
-- Mỗi khoá kv giữ tối đa MỘT bản cũ cho mỗi ngày (giờ Việt Nam), 30 ngày gần nhất: lần sửa (hoặc xoá) ĐẦU TIÊN trong ngày
-- chép giá trị ngay trước đó vào kv_history. Dùng khi một lần gộp / một máy làm hỏng tiến độ → trang tổng “🕘 Lịch sử tiến độ”
-- chọn bản cũ để khôi phục. Postgres tự nén giá trị dài (TOAST) nên tốn ít chỗ. Người dùng chỉ ĐỌC được lịch sử của chính mình.
create table if not exists public.kv_history (
  user_id  uuid        not null references auth.users (id) on delete cascade,
  k        text        not null,
  day      date        not null,                     -- ngày (giờ Việt Nam) của lần sửa đã làm bản này bị thay
  v        text        not null,                     -- giá trị TRƯỚC lần sửa đó
  h        text        not null default '',
  rev      bigint      not null,
  ver_at   timestamptz not null,                     -- lúc giá trị này được ghi lên mây
  saved_at timestamptz not null default now(),
  primary key (user_id, k, day)
);

create or replace function public.gth_kv_hist() returns trigger
language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
  if tg_op = 'UPDATE' and new.v is not distinct from old.v then return null; end if;
  if tg_op = 'DELETE' and not exists (select 1 from auth.users u where u.id = old.user_id) then return null; end if;   -- đang xoá cả tài khoản
  insert into public.kv_history (user_id, k, day, v, h, rev, ver_at)
    values (old.user_id, old.k, d, old.v, old.h, old.rev, old.updated_at)
    on conflict (user_id, k, day) do nothing;
  if found then
    delete from public.kv_history x where x.user_id = old.user_id and x.k = old.k and x.day < d - 30;
  end if;
  return null;
end $$;
revoke all on function public.gth_kv_hist() from public, anon, authenticated;

drop trigger if exists kv_hist on public.kv;
create trigger kv_hist after update or delete on public.kv for each row execute function public.gth_kv_hist();

alter table public.kv_history enable row level security;
drop policy if exists kvh_own on public.kv_history;
drop policy if exists kvh_mfa on public.kv_history;
create policy kvh_own on public.kv_history for select to authenticated using (user_id = (select auth.uid()));
create policy kvh_mfa on public.kv_history as restrictive for select to authenticated using ((select public.mfa_ok()));
revoke all on public.kv_history from anon, public, authenticated;
grant select on public.kv_history to authenticated;

-- ---------- 5b. Lịch sử từng thẻ ôn / từ tự thêm (12/12/2026) ----------
-- docs nhóm stvs (thẻ ôn của Sổ từ vựng, mỗi từ một dòng) và stvm (từ tự thêm): trước mỗi lần sửa / xoá, chép bản ĐANG CÓ
-- vào docs_history — mỗi dòng giữ một bản / ngày (bản đầu ngày, giờ Việt Nam), 30 ngày. Trang từ “🕘 Lịch sử thẻ” đọc bảng này;
-- khôi phục = trang ghi lại bản cũ như một lần sửa bình thường. Nhóm khác (stvx, stvr, stve, stvi) không ghi để bảng không phình.
create table if not exists public.docs_history (
  user_id  uuid        not null references auth.users (id) on delete cascade,
  coll     text        not null,
  id       text        not null,
  day      date        not null,                     -- ngày (giờ Việt Nam) của lần sửa đã làm bản này bị thay
  v        text,                                     -- giá trị TRƯỚC lần sửa đó
  del      boolean     not null default false,
  ver_at   timestamptz not null,                     -- lúc giá trị này được ghi lên mây
  saved_at timestamptz not null default now(),
  primary key (user_id, coll, id, day)
);

create or replace function public.gth_docs_hist() returns trigger
language plpgsql security definer set search_path = '' as $$
declare d date := (now() at time zone 'Asia/Ho_Chi_Minh')::date;
begin
  if old.coll not in ('stvs', 'stvm') then return null; end if;
  if tg_op = 'UPDATE' and new.v is not distinct from old.v and new.del = old.del then return null; end if;
  if tg_op = 'DELETE' and not exists (select 1 from auth.users u where u.id = old.user_id) then return null; end if;   -- đang xoá cả tài khoản
  insert into public.docs_history (user_id, coll, id, day, v, del, ver_at)
    values (old.user_id, old.coll, old.id, d, old.v, old.del, old.updated_at)
    on conflict (user_id, coll, id, day) do nothing;
  if found then
    delete from public.docs_history x where x.user_id = old.user_id and x.coll = old.coll and x.id = old.id and x.day < d - 30;
  end if;
  return null;
end $$;
revoke all on function public.gth_docs_hist() from public, anon, authenticated;

drop trigger if exists docs_hist on public.docs;
create trigger docs_hist after update or delete on public.docs for each row
  when (old.coll in ('stvs', 'stvm')) execute function public.gth_docs_hist();

alter table public.docs_history enable row level security;
drop policy if exists dh_own on public.docs_history;
drop policy if exists dh_mfa on public.docs_history;
create policy dh_own on public.docs_history for select to authenticated using (user_id = (select auth.uid()));
create policy dh_mfa on public.docs_history as restrictive for select to authenticated using ((select public.mfa_ok()));
revoke all on public.docs_history from anon, public, authenticated;
grant select on public.docs_history to authenticated;

-- ---------- 6. Realtime: bảng tín hiệu sync_ping (10/12/2026) ----------
-- Mỗi tài khoản một dòng: lần cuối kv / docs / inbox đổi, từ máy nào (dev = header x-client-info "gth/<mã tab>" của PostgREST).
-- Trình duyệt nghe bảng NHỎ này qua Supabase Realtime (postgres_changes, lọc user_id) rồi tự kéo phần mới bằng đường đồng bộ có sẵn
-- — không gửi cả dữ liệu (thẻ ôn, ảnh) qua Realtime. Trigger chạy MỘT lần mỗi câu lệnh (gửi 100 mục cùng lúc = 1 tín hiệu).
create table if not exists public.sync_ping (
  user_id uuid        primary key references auth.users (id) on delete cascade,
  at      timestamptz not null default now(),
  dev     text        not null default '',
  what    text        not null default ''      -- kv | docs | inbox
);

create or replace function public.gth_dev() returns text
language plpgsql stable set search_path = '' as $$
begin
  return coalesce(nullif(current_setting('request.headers', true), '')::json ->> 'x-client-info', '');
exception when others then return '';
end $$;

create or replace function public.gth_ping_new() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.sync_ping as p (user_id, at, dev, what)
    select x.user_id, clock_timestamp(), public.gth_dev(), tg_table_name from (select distinct n.user_id from nt n) x
     where exists (select 1 from auth.users u where u.id = x.user_id)
  on conflict (user_id) do update set at = excluded.at, dev = excluded.dev, what = excluded.what;
  return null;
end $$;
create or replace function public.gth_ping_old() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.sync_ping as p (user_id, at, dev, what)
    select x.user_id, clock_timestamp(), public.gth_dev(), tg_table_name from (select distinct o.user_id from ot o) x
     where exists (select 1 from auth.users u where u.id = x.user_id)      -- đang xoá cả tài khoản → bỏ qua
  on conflict (user_id) do update set at = excluded.at, dev = excluded.dev, what = excluded.what;
  return null;
end $$;
revoke all on function public.gth_ping_new() from public, anon, authenticated;
revoke all on function public.gth_ping_old() from public, anon, authenticated;

do $$ declare t text; begin
  foreach t in array array['kv', 'docs', 'inbox'] loop
    execute format('drop trigger if exists %I on public.%I', t || '_ping_i', t);
    execute format('drop trigger if exists %I on public.%I', t || '_ping_u', t);
    execute format('drop trigger if exists %I on public.%I', t || '_ping_d', t);
    execute format('create trigger %I after insert on public.%I referencing new table as nt for each statement execute function public.gth_ping_new()', t || '_ping_i', t);
    execute format('create trigger %I after update on public.%I referencing new table as nt for each statement execute function public.gth_ping_new()', t || '_ping_u', t);
    execute format('create trigger %I after delete on public.%I referencing old table as ot for each statement execute function public.gth_ping_old()', t || '_ping_d', t);
  end loop;
end $$;

alter table public.sync_ping enable row level security;
drop policy if exists ping_own on public.sync_ping;
drop policy if exists ping_mfa on public.sync_ping;
create policy ping_own on public.sync_ping for select to authenticated using (user_id = (select auth.uid()));
create policy ping_mfa on public.sync_ping as restrictive for select to authenticated using ((select public.mfa_ok()));
revoke all on public.sync_ping from anon, public, authenticated;
grant select on public.sync_ping to authenticated;

-- đưa sync_ping vào publication của Supabase Realtime (chỉ khi có — Postgres thử nghiệm cục bộ không có)
do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'sync_ping') then
    alter publication supabase_realtime add table public.sync_ping;
  end if;
end $$;

-- ---------- 7. RPC: dung lượng đã dùng (cho thẻ ☁️ trên trang tổng) ----------
-- Gói Free: database tối đa 500 MB (vượt thì chuyển sang chỉ đọc).
create or replace function public.gth_usage()
returns table (tbl text, my_rows bigint, my_bytes bigint, db_bytes bigint)
language sql stable security definer set search_path = '' as $$
  select 'kv',    count(*), coalesce(sum(octet_length(v) + octet_length(k)), 0), pg_database_size(current_database())
    from public.kv where user_id = auth.uid()
  union all
  select 'docs',  count(*), coalesce(sum(coalesce(octet_length(v), 0) + octet_length(id)), 0), pg_database_size(current_database())
    from public.docs where user_id = auth.uid()
  union all
  select 'inbox', count(*), coalesce(sum(octet_length(data::text)), 0), pg_database_size(current_database())
    from public.inbox where user_id = auth.uid()
  union all
  select 'kv_history', count(*), coalesce(sum(octet_length(v) + octet_length(k)), 0), pg_database_size(current_database())
    from public.kv_history where user_id = auth.uid();
$$;
revoke all on function public.gth_usage() from public, anon;
grant execute on function public.gth_usage() to authenticated;
