-- 보유 상품. 누구나 읽을 수 있고, 수정은 Supabase 관리 화면에서만 함
create table public.booth_items (
  id text primary key check (id ~ '^(eden:)?[0-9]+$'), -- BOOTH는 숫자, EDEN은 eden:숫자
  name text not null,
  shop text not null,
  thumb text not null,
  released date not null,
  tabs text[] not null
    check (cardinality(tabs) > 0 and tabs <@ array['avatar', 'hair', 'outfit', 'makeup', 'eye', 'etc']),
  avatars text[] not null default '{}',
  avatar_count integer not null default 0 check (avatar_count >= 0),
  free boolean not null default false,
  all_avatars boolean not null default false,
  note text,
  visible boolean not null default true, -- 끄면 사이트에서 숨김
  sort_order integer not null default 0 -- 출시일이 같을 때의 순서 (작을수록 먼저)
);

alter table public.booth_items enable row level security;

create policy "공개 상품은 누구나 읽기" on public.booth_items
  for select to anon, authenticated using (visible);

revoke all on public.booth_items from anon, authenticated;
grant select on public.booth_items to anon, authenticated;
