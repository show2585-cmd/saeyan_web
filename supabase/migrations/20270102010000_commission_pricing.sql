-- 커미션 가격 · 옵션 · 할인. 누구나 읽을 수 있고, 수정은 Supabase 관리 화면에서만 함
-- 옵션 이름(name)과 묶음 제목(title)은 코드의 용어 설명 · 예시 · 선택 규칙이 찾아 쓰므로, 바꾸면 코드도 같이 고쳐야 함

create table public.commission_settings (
  id boolean primary key default true check (id), -- 한 줄만 있는 표
  open_discount integer not null default 0 check (open_discount >= 0), -- 오픈 할인. 끝나면 0
  review_discount integer not null default 0 check (review_discount >= 0) -- 후기 할인. 끝나면 0
);

create table public.commission_sets (
  kind text not null check (kind in ('debut', 'personal')),
  program text not null check (program in ('VSF', 'Meligo', 'Warudo')),
  price integer not null check (price > 0), -- heysaeyan.shop 직거래 가격
  artmug_price integer not null check (artmug_price > 0), -- 아트머그 커미션 페이지 가격
  primary key (kind, program)
);

create table public.commission_singles (
  label text primary key,
  work text not null, -- 문의 글에 들어가는 이름
  description text not null,
  price integer not null check (price > 0),
  artmug_name text, -- 커미션 페이지에 적힌 이름 (없으면 그쪽 단독 작업에 없음)
  artmug_price integer check (artmug_price > 0),
  sort_order integer not null,
  check ((artmug_name is null) = (artmug_price is null))
);

create table public.commission_option_groups (
  title text primary key,
  soon boolean not null default false, -- 켜면 가격 대신 준비중
  visible boolean not null default true,
  sort_order integer not null
);

create table public.commission_options (
  name text primary key,
  group_title text not null references public.commission_option_groups (title) on update cascade,
  description text,
  price integer not null check (price >= 0),
  visible boolean not null default true,
  sort_order integer not null
);
create index on public.commission_options (group_title);

alter table public.commission_settings enable row level security;
alter table public.commission_sets enable row level security;
alter table public.commission_singles enable row level security;
alter table public.commission_option_groups enable row level security;
alter table public.commission_options enable row level security;

create policy "누구나 읽기" on public.commission_settings for select to anon, authenticated using (true);
create policy "누구나 읽기" on public.commission_sets for select to anon, authenticated using (true);
create policy "누구나 읽기" on public.commission_singles for select to anon, authenticated using (true);
create policy "보이는 묶음만 읽기" on public.commission_option_groups for select to anon, authenticated using (visible);
create policy "보이는 옵션만 읽기" on public.commission_options for select to anon, authenticated using (visible);

-- 사이트가 한 번에 읽는 모양 (src/entities/commission/model/types.ts의 PricingData)
create view public.commission_pricing with (security_invoker = true) as
select jsonb_build_object(
  'openDiscount', s.open_discount,
  'reviewDiscount', s.review_discount,
  'sets', (
    select jsonb_object_agg(kind, list) from (
      select kind, jsonb_agg(
        jsonb_build_object('name', program, 'price', price, 'artmugPrice', artmug_price)
        order by array_position(array['VSF', 'Meligo', 'Warudo'], program)
      ) as list
      from public.commission_sets group by kind
    ) k
  ),
  'singles', (
    select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'label', label, 'work', work, 'desc', description, 'price', price,
      'artmugName', artmug_name, 'artmugPrice', artmug_price
    )) order by sort_order)
    from public.commission_singles
  ),
  'groups', (
    select jsonb_agg(jsonb_strip_nulls(jsonb_build_object(
      'title', g.title, 'soon', nullif(g.soon, false), 'rows', o.rows
    )) order by g.sort_order)
    from public.commission_option_groups g
    join (
      select group_title, jsonb_agg(jsonb_build_object(
        'name', name, 'desc', description, 'price', price
      ) order by sort_order) as rows
      from public.commission_options where visible group by group_title
    ) o on o.group_title = g.title
    where g.visible
  )
) as data
from public.commission_settings s;

revoke all on public.commission_settings, public.commission_sets, public.commission_singles,
  public.commission_option_groups, public.commission_options, public.commission_pricing from anon, authenticated;
grant select on public.commission_settings, public.commission_sets, public.commission_singles,
  public.commission_option_groups, public.commission_options, public.commission_pricing to anon, authenticated;
