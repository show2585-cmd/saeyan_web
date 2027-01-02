-- 개인작 예시 구성 (작품 사진에 쓴 헤어 · 의상 등). 작품 하나에 여러 개. 관리자 페이지의 개인작 탭에서 고침
create table public.work_outfits (
  id bigint generated always as identity primary key, -- 추가한 순서대로 보임
  work_id text not null, -- works.ts의 id
  name text not null check (length(name) between 1 and 50),
  item_ids text[] not null check (cardinality(item_ids) between 1 and 50) -- booth_items의 id. 지우거나 숨긴 상품은 사이트에서 빠짐
);

alter table public.work_outfits enable row level security;

create policy "누구나 읽기" on public.work_outfits for select to anon, authenticated using (true);
create policy "관리자 전체" on public.work_outfits for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

revoke all on public.work_outfits from anon, authenticated;
grant select on public.work_outfits to anon, authenticated;
grant insert, update, delete on public.work_outfits to authenticated;
