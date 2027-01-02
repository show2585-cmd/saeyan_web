-- 관리자 페이지(/admin) 권한. 명단(private.admins)에 있는 계정만 고칠 수 있음.
-- 로그인만 해서는 아무것도 못 고치고, 명단은 Supabase 관리 화면(SQL)에서만 바꿀 수 있음

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table private.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.admins enable row level security;

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from private.admins where user_id = (select auth.uid())) $$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

create policy "관리자 전체" on public.booth_items for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "관리자 전체" on public.faqs for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "관리자 전체" on public.work_status for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "관리자 전체" on public.commission_settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "관리자 전체" on public.commission_sets for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "관리자 전체" on public.commission_singles for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "관리자 전체" on public.commission_option_groups for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "관리자 전체" on public.commission_options for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- 가격은 지우면 견적이 깨지므로 고치기만 (옵션은 추가도 가능, 안 쓰는 옵션은 숨기기)
grant insert, update, delete on public.booth_items, public.faqs to authenticated;
grant insert, update on public.work_status, public.commission_options to authenticated;
grant update on public.commission_settings, public.commission_sets, public.commission_singles,
  public.commission_option_groups to authenticated;
