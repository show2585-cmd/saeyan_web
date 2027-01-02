-- 1) VTYLE SHOP 상품도 저장할 수 있게 번호 형식을 넓힘
-- 2) 의상 느낌 분류 칸(styles)을 만들고 지금 있는 의상 50벌을 채움
-- 상품을 지우지 않고, 두 번 실행해도 괜찮음 (이미 분류한 상품은 그대로 둠)
begin;

alter table public.booth_items drop constraint if exists booth_items_id_check;
alter table public.booth_items add constraint booth_items_id_check check (id ~ '^((eden|vtyle):)?[0-9]+$');

-- cute 큐트, sexy 섹시, casual 캐주얼, gothic 고딕·시크, concept 컨셉. 앞에 적은 것이 대표 분류
alter table public.booth_items add column if not exists styles text[] not null default '{}';
alter table public.booth_items drop constraint if exists booth_items_styles_check;
alter table public.booth_items add constraint booth_items_styles_check
  check (cardinality(styles) <= 2 and styles <@ array['cute', 'sexy', 'casual', 'gothic', 'concept']);

update public.booth_items as b
set styles = string_to_array(v.styles, ',')
from (values
  ('9405249', 'cute,concept'), -- Lunar Wish
  ('9356083', 'cute,casual'), -- Ama_Eru
  ('9342425', 'cute,casual'), -- Chéri Puff
  ('9339874', 'cute,concept'), -- Reinbell
  ('9115871', 'cute,casual'), -- Sweet Hug
  ('9057384', 'cute,casual'), -- Dear Winter
  ('8716868', 'cute'), -- Breeze Day
  ('8685183', 'cute,concept'), -- Bubble Sailor
  ('8644793', 'cute'), -- Teddy Nap
  ('eden:1431', 'cute,concept'), -- Awayuki 淡雪
  ('7902859', 'cute,concept'), -- Mochi Sailor
  ('7782295', 'cute'), -- Snow Pom Cape
  ('7487600', 'cute'), -- Fluffy Meow
  ('7328397', 'cute,sexy'), -- Bunny Bomb
  ('6617286', 'cute,concept'), -- Artemis Sailor Grace
  ('6495255', 'cute'), -- Snow Kid
  ('eden:350', 'cute,concept'), -- Manuka ballet clothes
  ('9573356', 'sexy,concept'), -- Niyantreet-Maid
  ('9280373', 'sexy,concept'), -- Velvet Noël
  ('9234406', 'sexy,casual'), -- 24.26
  ('9170453', 'sexy'), -- Bunny Blanc
  ('8952285', 'sexy,casual'), -- Leisure
  ('7727034', 'sexy,gothic'), -- Blackout Cityshade
  ('9521990', 'casual'), -- Cocoa Days
  ('9487512', 'casual,gothic'), -- Stray Cat
  ('9239042', 'casual,cute'), -- Knit Letter
  ('9162135', 'casual'), -- Cozy Errand
  ('9102148', 'casual,gothic'), -- Lazy Bite
  ('9054533', 'casual'), -- Komorebi
  ('8948214', 'casual'), -- Cloudy
  ('8836714', 'casual'), -- OFF HOURS
  ('8700454', 'casual'), -- Sporty Windbreaker
  ('8148935', 'casual'), -- Lax Tie Shirts
  ('7973730', 'casual,sexy'), -- STRYDE
  ('7442741', 'casual,gothic'), -- Street Born
  ('6535469', 'casual'), -- Chill Days
  ('6493290', 'casual'), -- Conform Knit
  ('9337687', 'gothic,concept'), -- Chain Belt Onepiece
  ('9219957', 'gothic'), -- Eloria
  ('9086245', 'gothic,casual'), -- RAVEN
  ('eden:1705', 'gothic,casual'), -- Mini Stack!
  ('7251275', 'gothic,casual'), -- Stay Broken
  ('9417330', 'concept'), -- Starlight Psalter
  ('9286139', 'concept'), -- Maple Class
  ('9180019', 'concept,gothic'), -- Arcana
  ('9023571', 'concept,cute'), -- Melo
  ('eden:1873', 'concept,sexy'), -- Kitsunebi 狐火
  ('eden:1658', 'concept'), -- Classic Sailor Vol.1
  ('7575411', 'concept'), -- Moonveil Witch
  ('6079516', 'concept') -- Draconic Chant
) as v (id, styles)
where b.id = v.id and b.styles = '{}';

commit;

-- 결과에 50이 나오면 끝
select count(*) as "분류된 의상" from public.booth_items where styles <> '{}';
