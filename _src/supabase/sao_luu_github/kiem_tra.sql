-- Kiểm tra dữ liệu Góc tự học hằng ngày (21/12/2026) — CHỈ ĐỌC, không sửa gì. Chạy bởi kiem_tra.sh trong workflow sao lưu.
-- Mỗi dòng ra: email | mã | mức (loi = workflow đỏ + email · canh_bao = vàng · tt = thông tin) | số | ví dụ (≤ 5 khoá) | mô tả
-- Ngày ôn như Sổ từ vựng: số ngày tính từ 1/1/1970 theo giờ Việt Nam, đổi ngày lúc 4 giờ sáng → floor((epoch + 3 giờ) / 1 ngày).
with u as (select id, coalesce(email, id::text) as email from auth.users),
td as (select floor((extract(epoch from now()) + 3 * 3600) / 86400)::int as t),
raw as (select d.user_id, d.coll, d.id, d.del, case when pg_input_is_valid(d.v, 'jsonb') then d.v::jsonb end as j
        from public.docs d where d.coll in ('stvs', 'stvm')),
c as (select user_id, id, j,
        case when jsonb_typeof(j->'d') = 'number' then (j->>'d')::numeric end as d,
        case when jsonb_typeof(j->'i') = 'number' then (j->>'i')::numeric end as i,
        case when jsonb_typeof(j->'e') = 'number' then (j->>'e')::numeric end as e,
        case when jsonb_typeof(j->'r') = 'number' then (j->>'r')::numeric end as r,
        case when jsonb_typeof(j->'l') = 'number' then (j->>'l')::numeric end as l,
        case when jsonb_typeof(j->'n') = 'number' then (j->>'n')::numeric end as n,
        case when jsonb_typeof(j->'t') = 'number' then (j->>'t')::numeric end as tm
      from raw where coll = 'stvs' and not del and jsonb_typeof(j) = 'object'),
ktok as (select user_id, case when pg_input_is_valid(v, 'jsonb') then v::jsonb end as o from public.kv where k = 'stv:ktok'),
hn as (select h.user_id, h.id, max(case when pg_input_is_valid(h.v, 'jsonb') and jsonb_typeof(h.v::jsonb->'n') = 'number' then (h.v::jsonb->>'n')::numeric end) as n
       from public.docs_history h where h.coll = 'stvs' group by 1, 2),
f as (
  -- 1. dòng hỏng: không đọc được JSON / không phải object
  select user_id, 'dong_hong' as ma, 'loi' as muc, count(*) as so, string_agg(coll || ':' || id, ', ' order by id) as vd,
         'Dòng dữ liệu Sổ không đọc được (JSON hỏng)' as mo_ta
    from raw where not del and (j is null or jsonb_typeof(j) <> 'object') group by user_id
  union all
  -- 2. thẻ ôn sai luật next() (giống 🩺 Kiểm tra sổ B2)
  select user_id, 'the_sai_luat', 'loi', count(*), string_agg(id, ', ' order by id),
         'Thẻ ôn sai luật: hạn ôn trống / sai, khoảng ôn âm, độ dễ ngoài 1,3–6, số lần ôn < nhớ + quên, bậc giờ thiếu mốc giờ'
    from c, td where d is null or d < 10000 or d > td.t + 36500 or (j ? 'i' and (i is null or i < 0))
      or (j ? 'e' and (e is null or e < 1.3 or e > 6)) or (j ? 'n' and (n is null or n < coalesce(r, 0) + coalesce(l, 0)))
      or (j ? 'h' and tm is null) or (j ? 'r' and (r is null or r < 0)) or (j ? 'l' and (l is null or l < 0))
    group by user_id
  union all
  -- 3. thẻ giảm số lần ôn so với bản cũ trong docs_history (30 ngày), trừ thẻ đã “Bỏ qua” ở 🩺 Kiểm tra sổ (stv:ktok {id: n})
  select c.user_id, 'giam_luot', 'loi', count(*), string_agg(c.id || ' (' || hn.n || '→' || coalesce(c.n, 0) || ')', ', ' order by c.id),
         'Thẻ có bản cũ ôn NHIỀU lần hơn hiện tại (có thể mất lượt ôn). Đã khôi phục / Bỏ qua có chủ ý thì bỏ qua trong 🩺 Kiểm tra sổ'
    from c join hn on hn.user_id = c.user_id and hn.id = c.id left join ktok k on k.user_id = c.user_id
   where hn.n > coalesce(c.n, 0) and coalesce(case when jsonb_typeof(k.o->c.id) = 'number' then (k.o->>c.id)::numeric end, 0) < hn.n
   group by c.user_id
  union all
  -- 4. thẻ biến mất: có trong docs_history mà không còn dòng nào trong docs (Sổ không bao giờ xoá hẳn dòng, chỉ đánh dấu del)
  select hn.user_id, 'mat_dong', 'loi', count(*), string_agg(hn.id, ', ' order by hn.id), 'Thẻ có lịch sử nhưng dòng trên mây đã MẤT hẳn'
    from hn where not exists (select 1 from public.docs d where d.user_id = hn.user_id and d.coll = 'stvs' and d.id = hn.id) group by hn.user_id
  union all
  -- 5. khối kv cũ quay lại (Giai đoạn 3: thẻ ôn / từ tự thêm chỉ đồng bộ từng dòng)
  select kv.user_id, 'khoi_cu', 'loi', count(*), string_agg(kv.k, ', '), 'Khối kv stv:srs / stv:mine quay lại (có trang bản cũ còn mở?)'
    from public.kv where kv.k in ('stv:srs', 'stv:mine') and exists (select 1 from public.docs d where d.user_id = kv.user_id and d.coll = 'stvs') group by kv.user_id
  union all
  -- 6. hộp thư extension kẹt > 1 ngày (Sổ chưa mở hoặc không nhận được)
  select user_id, 'hop_thu', 'canh_bao', count(*), string_agg(id, ', ' order by id), 'Từ gửi từ extension nằm trong hộp thư hơn 1 ngày — mở Sổ từ vựng để nhận'
    from public.inbox where created_at < now() - interval '1 day' group by user_id
  union all
  -- 7. từ tự thêm: tên trống / khoá có chữ hoa / tên viết HOA toàn bộ (> 4 chữ cái)
  select user_id, 'tu_tu_them', 'canh_bao', count(*), string_agg(id, ', ' order by id),
         'Từ tự thêm có tên trống, khoá có chữ hoa hoặc tên viết HOA toàn bộ (mở Sổ để tự sửa)'
    from raw where coll = 'stvm' and not del and jsonb_typeof(j) = 'object'
      and (coalesce(j->>'w', '') = '' or id <> lower(id) or (j->>'w' !~ '[a-z]' and length(regexp_replace(j->>'w', '[^A-Za-z]', '', 'g')) > 4))
    group by user_id
  union all
  -- 8. thông tin: thẻ quá hạn > 30 ngày, ngày đông nhất trong 7 ngày tới
  select user_id, 'qua_han', 'tt', count(*), null, 'Thẻ quá hạn hơn 30 ngày'
    from c, td where d < td.t - 30 group by user_id
  union all
  (select distinct on (user_id) user_id, 'dong_nhat_7_ngay', 'tt', so, ngay, 'Ngày nhiều thẻ đến hạn nhất trong 7 ngày tới (số thẻ · ngày)'
    from (select c.user_id, count(*) as so, to_char(date '1970-01-01' + c.d::int, 'DD/MM') as ngay, c.d
            from c, td where c.d between td.t + 1 and td.t + 7 group by c.user_id, c.d) x order by user_id, so desc, d)
)
select u.email, f.ma, f.muc, f.so, coalesce(left(f.vd, 300), ''), f.mo_ta from f join u on u.id = f.user_id
union all
select '(database)', 'dung_luong', case when pg_database_size(current_database()) > 400 * 1024 * 1024 then 'canh_bao' else 'tt' end,
       (pg_database_size(current_database()) / 1024 / 1024)::bigint, '', 'Dung lượng database (MB) — gói Free 500 MB, cảnh báo khi > 400 MB'
order by 1, 3, 2;
