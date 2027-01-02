-- ลานอาหารเหมียว (ผู้ใช้ 22 ธ.ค. 2026 · src/town/cafe/) + ลานปิกนิก (24 ธ.ค. 2026 · src/town/picnic/) — จ่ายค่าอาหารด้วยทองหรืออัญมณีชมพู
-- รันหลัง town.sql (ใช้ town_state ของไฟล์นั้น) · รันซ้ำได้ ไม่ลบข้อมูลอะไร
-- เคยรันแล้ว = รันไฟล์นี้ซ้ำอีกครั้งเมื่อเมนู/ราคาเปลี่ยน (24 ธ.ค. เพิ่ม 6 เมนูลานปิกนิก · 26 ธ.ค. เพิ่มลานอาหาร 15 + ลานปิกนิก 6)
-- ยังไม่รัน = เกมให้ทานฟรีไปก่อน (payMeal ใน src/town/wallet.js)
--
-- p_items = รายการที่สั่งทั้งหมดในบิล (ของตัวเอง + ที่เลี้ยงเพื่อน) — ราคาอยู่ในนี้ที่เดียว เกมส่งราคาเองไม่ได้
-- ราคาต้องตรงกับ MENU + PICNIC ใน src/town/cafe/menu.js (มีเทสเทียบใน tools/perf/town-cafe-rules.test.mjs)
-- p_pay = 'gold' (ค่าเริ่ม) | 'gems' → จ่ายอัญมณีชมพู = ยอดทองรวม ÷ v_rate ปัดขึ้น (ต้องตรงกับ GEM_RATE ใน wallet.js และ town_order ใน town.sql)
drop function if exists public.town_cafe_pay(text[]);
create or replace function public.town_cafe_pay(p_items text[], p_pay text default 'gold')
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_uid   uuid := auth.uid();
  v_total bigint;
  v_rate  constant bigint := 10;
  v_gem   bigint;
  v_n     integer;
  v_max   integer;
begin
  if v_uid is null then raise exception 'ต้องเข้าสู่ระบบก่อน'; end if;
  if coalesce(cardinality(p_items), 0) not between 1 and 6 then raise exception 'ไม่มีเมนูนี้'; end if;

  if p_pay is null or p_pay not in ('gold', 'gems') then raise exception 'ไม่มีเมนูนี้'; end if;

  with menu(id, cat, price) as (values
    ('omurice',   'main',  280), ('salmon', 'main',  380), ('curry',   'main',  320), ('ebi',   'main',  350), ('steak', 'main',  450),
    ('strawmilk', 'drink', 150), ('soda',   'drink', 120), ('cocoa',   'drink', 160), ('peach', 'drink', 140), ('moon',  'drink', 150),
    ('pancake',   'snack', 220), ('fries',  'snack', 160), ('taiyaki', 'snack', 180), ('cake',  'snack', 240), ('mochi', 'snack', 200),
    ('friedrice', 'main',  260), ('ramen',        'main',  360), ('spaghetti',  'main',  340), ('pizza',         'main',  400), ('chickenrice',  'main',  300),
    ('thaitea',   'drink', 130), ('butterflypea', 'drink', 150), ('bananamilk', 'drink', 140), ('berrysmoothie', 'drink', 170), ('rainbowshake', 'drink', 180),
    ('donut',     'snack', 210), ('pudding',      'snack', 190), ('nugget',     'snack', 170), ('icecream',      'snack', 230), ('mangorice',    'snack', 250),
    ('nekosand',   'snack', 240), ('tailcroissant', 'snack', 200), ('flowertart', 'snack', 220),
    ('honeylemon', 'drink', 130), ('lychee',        'drink', 140), ('matcha',     'drink', 150),
    ('onigiri',    'snack', 210), ('flowerwaffle',  'snack', 230), ('fruitsand',  'snack', 240),
    ('chamomile',  'drink', 140), ('grapesoda',     'drink', 150), ('watermelon', 'drink', 160)
  ), pick as (
    select m.cat, m.price from unnest(p_items) as i(id) join menu m on m.id = i.id
  )
  select sum(price), count(*), (select max(c) from (select count(*) as c from pick group by cat) q)
  into v_total, v_n, v_max from pick;

  -- ทุกชื่อต้องมีในเมนู และหมวดละไม่เกิน 2 (ของตัวเอง 1 + ของเพื่อน 1)
  if v_n <> cardinality(p_items) or v_max > 2 then raise exception 'ไม่มีเมนูนี้'; end if;

  -- หักเงินในคำสั่งเดียว: เงินไม่พอ = ไม่มีแถวถูกแก้
  if p_pay = 'gems' then
    v_gem := (v_total + v_rate - 1) / v_rate;
    update public.players p set gems = p.gems - v_gem
    where p.id = v_uid and coalesce(p.gems, 0) >= v_gem;
    if not found then raise exception 'อัญมณีไม่พอ'; end if;
  else
    update public.players p set gold = p.gold - v_total
    where p.id = v_uid and p.gold >= v_total;
    if not found then raise exception 'ทองไม่พอ'; end if;
  end if;

  return public.town_state() || jsonb_build_object('total', v_total, 'pay', p_pay, 'gems_paid', coalesce(v_gem, 0));
end;
$fn$;

revoke all on function public.town_cafe_pay(text[], text) from public, anon;
grant execute on function public.town_cafe_pay(text[], text) to authenticated;
