-- 보유 상품에 VTYLE SHOP 상품도 넣을 수 있게 번호 형식을 넓힘 (BOOTH는 숫자, EDEN은 eden:숫자, VTYLE은 vtyle:숫자)
alter table public.booth_items drop constraint booth_items_id_check;
alter table public.booth_items add constraint booth_items_id_check check (id ~ '^((eden|vtyle):)?[0-9]+$');
