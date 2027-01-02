-- 문의 양식을 복사할 때 함께 저장되는 문의. 손님은 넣을 수만 있고(submit_inquiry), 읽고 고치는 것은 관리자만.
-- 6개월이 지나면 지움: /api/keep-alive가 매일 purge_old_inquiries()를 부름

create table public.inquiries (
  id bigint generated always as identity primary key,
  token uuid not null unique, -- 손님 화면마다 하나. 고쳐서 다시 복사하면 새 줄 대신 같은 줄을 바꿈
  created_at timestamptz not null default now(),
  name text not null check (length(name) <= 100), -- 영문 활동명
  discord text not null check (length(discord) <= 100), -- 디스코드 아이디 (선택이라 비어 있을 수 있음)
  work text not null check (length(work) <= 300),
  estimate integer not null check (estimate between 0 and 100000000),
  body text not null check (length(body) between 1 and 20000), -- 복사한 글 전체
  status text not null default 'new' check (status in ('new', 'talking', 'done')), -- 새 문의 · 상담 중 · 완료
  memo text not null default ''
);
create index inquiries_created_at on public.inquiries (created_at);

alter table public.inquiries enable row level security;
create policy "관리자 전체" on public.inquiries for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
revoke all on public.inquiries from anon, authenticated;
grant select, delete on public.inquiries to authenticated;
grant update (status, memo) on public.inquiries to authenticated;

-- 도배 방지: 전체 합쳐 10분에 30건, 하루 200건까지. 넘으면 저장만 안 되고 손님의 복사는 그대로 됨
create function public.submit_inquiry(p_token uuid, p_name text, p_discord text, p_work text, p_estimate integer, p_body text)
returns void language plpgsql security definer set search_path = ''
as $$
begin
  update public.inquiries set name = p_name, discord = p_discord, work = p_work, estimate = p_estimate, body = p_body
    where token = p_token;
  if found then return; end if;
  if (select count(*) >= 30 from public.inquiries where created_at > now() - interval '10 minutes')
    or (select count(*) >= 200 from public.inquiries where created_at > now() - interval '1 day') then
    raise exception 'too many inquiries';
  end if;
  insert into public.inquiries (token, name, discord, work, estimate, body)
    values (p_token, p_name, p_discord, p_work, p_estimate, p_body)
    on conflict (token) do nothing;
end $$;

-- 기간이 지난 것만 지우므로 누가 불러도 괜찮음
create function public.purge_old_inquiries() returns void
language sql security definer set search_path = ''
as $$ delete from public.inquiries where created_at < now() - interval '6 months' $$;

revoke all on function public.submit_inquiry(uuid, text, text, text, integer, text), public.purge_old_inquiries() from public;
grant execute on function public.submit_inquiry(uuid, text, text, text, integer, text), public.purge_old_inquiries() to anon, authenticated;
