-- 색칠 '내 사진' (2026-12-18): 가족이 사진을 보내면, 처리 도구(관리 계정)가 재미나이로 일러스트를 그려 칸을 나눈 뒤 돌려준다.
-- 사진·결과는 보낸 사람만 본다(관리 계정 제외). 다른 사용자는 볼 수 없다.
-- 이미 schema.sql 을 실행한 프로젝트에서, 이 파일을 SQL Editor 에 통째로 붙여넣고 Run. 여러 번 실행해도 된다.
-- 맨 아래 관리 계정 줄의 uuid 는 처리 도구(tools/coloring/photo-jobs.mjs login)가 알려 주는 값으로 바꾼다.

-- 요청 목록: 한 줄 = 사진 한 장
create table if not exists public.color_photo_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lv text not null check (lv in ('easy', 'normal', 'adv', 'hard')),
  status text not null default 'wait' check (status in ('wait', 'done', 'fail')),
  note text,
  created_at timestamptz not null default now(),
  done_at timestamptz
);
create index if not exists color_photo_jobs_user on public.color_photo_jobs (user_id, created_at);

-- 관리 계정(처리 도구). 사용자 화면에서는 읽을 수 없다
create table if not exists public.color_photo_admins (user_id uuid primary key);
alter table public.color_photo_admins enable row level security;

create or replace function public.is_photo_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from color_photo_admins where user_id = auth.uid());
$$;
revoke all on function public.is_photo_admin() from public;
grant execute on function public.is_photo_admin() to authenticated;

-- 이 요청의 주인인지(사진 파일 권한에서 씀)
create or replace function public.owns_photo_job(p_job text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from color_photo_jobs where id::text = p_job and user_id = auth.uid());
$$;
revoke all on function public.owns_photo_job(text) from public;
grant execute on function public.owns_photo_job(text) to authenticated;

alter table public.color_photo_jobs enable row level security;
drop policy if exists "own photo jobs read" on public.color_photo_jobs;
create policy "own photo jobs read" on public.color_photo_jobs for select to authenticated
  using (user_id = auth.uid() or public.is_photo_admin());
-- 보낼 수 있는 대기 요청은 한 사람에 5장까지, 가진 요청(기다림·완성·실패 모두)은 30장까지(사용자 2026-12-18)
drop policy if exists "own photo jobs insert" on public.color_photo_jobs;
create policy "own photo jobs insert" on public.color_photo_jobs for insert to authenticated
  with check (user_id = auth.uid() and status = 'wait'
    and (select count(*) from public.color_photo_jobs j where j.user_id = auth.uid() and j.status = 'wait') < 5
    and (select count(*) from public.color_photo_jobs j where j.user_id = auth.uid()) < 30);
drop policy if exists "own photo jobs delete" on public.color_photo_jobs;
create policy "own photo jobs delete" on public.color_photo_jobs for delete to authenticated
  using (user_id = auth.uid() or public.is_photo_admin());
drop policy if exists "admin photo jobs update" on public.color_photo_jobs;
create policy "admin photo jobs update" on public.color_photo_jobs for update to authenticated
  using (public.is_photo_admin()) with check (public.is_photo_admin());

-- 파일 보관함(비공개). 경로 = <요청 id>/<파일>. 사진은 photo.jpg, 결과는 pic.json·map.png·line.webp·done.webp·blank.webp
insert into storage.buckets (id, name, public, file_size_limit)
  values ('color-photos', 'color-photos', false, 15728640)
  on conflict (id) do update set public = false, file_size_limit = 15728640;
drop policy if exists "color photos read" on storage.objects;
create policy "color photos read" on storage.objects for select to authenticated
  using (bucket_id = 'color-photos' and (public.owns_photo_job((storage.foldername(name))[1]) or public.is_photo_admin()));
drop policy if exists "color photos insert" on storage.objects;
create policy "color photos insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'color-photos' and (
    (public.owns_photo_job((storage.foldername(name))[1]) and storage.filename(name) = 'photo.jpg')
    or public.is_photo_admin()));
drop policy if exists "color photos update" on storage.objects;
create policy "color photos update" on storage.objects for update to authenticated
  using (bucket_id = 'color-photos' and public.is_photo_admin());
drop policy if exists "color photos delete" on storage.objects;
create policy "color photos delete" on storage.objects for delete to authenticated
  using (bucket_id = 'color-photos' and (public.owns_photo_job((storage.foldername(name))[1]) or public.is_photo_admin()));

-- 기기 옮기기(이어하기 코드)로 계정이 바뀌면 사진 요청도 따라간다
create or replace function public.redeem_transfer_code(p_code text)
returns boolean language plpgsql security definer set search_path = public as $$
declare old uuid; me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in'; end if;
  select user_id into old from transfer_codes
    where code = upper(trim(p_code)) and expires_at > now();
  if old is null then return false; end if;
  delete from transfer_codes where code = upper(trim(p_code));
  if old = me then return true; end if;
  delete from saves where user_id = me;
  update saves set user_id = me where user_id = old;
  update scores set user_id = me where user_id = old;
  update color_photo_jobs set user_id = me where user_id = old;
  insert into profiles (id, nickname, updated_at)
    select me, nickname, now() from profiles where id = old
    on conflict (id) do update set nickname = excluded.nickname, updated_at = now();
  delete from profiles where id = old;
  return true;
end $$;
revoke all on function public.redeem_transfer_code(text) from public;
grant execute on function public.redeem_transfer_code(text) to authenticated;

-- 재미나이 한도 상태(한 줄). 한도에 걸리면 처리 도구가 locked_until 을 넣고, 앱은 '내일 완성돼요' / '5분 뒤에 다시 확인' 을 보여 준다
create table if not exists public.color_photo_status (id int primary key default 1 check (id = 1), locked_until timestamptz, updated_at timestamptz not null default now());
insert into public.color_photo_status (id) values (1) on conflict do nothing;
alter table public.color_photo_status enable row level security;
drop policy if exists "photo status read" on public.color_photo_status;
create policy "photo status read" on public.color_photo_status for select to authenticated using (true);
drop policy if exists "photo status admin" on public.color_photo_status;
create policy "photo status admin" on public.color_photo_status for update to authenticated using (public.is_photo_admin()) with check (public.is_photo_admin());

-- 관리 계정 등록(처리 도구가 알려 준 uuid 로 바꿔서 실행)
insert into public.color_photo_admins (user_id) values ('00000000-0000-0000-0000-000000000000') on conflict do nothing;
