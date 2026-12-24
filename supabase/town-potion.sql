-- ลานน้ำยาวิเศษ (ผู้ใช้ 23 ธ.ค. 2026 · src/town/potion/) — ซื้อน้ำยาหนึ่งขวดด้วยทองหรืออัญมณีชมพู
-- รันหลัง town.sql (ใช้ town_state ของไฟล์นั้น) · รันซ้ำได้ ไม่ลบข้อมูลอะไร
-- แก้ราคาแล้วต้องรันไฟล์นี้ใหม่ทั้งไฟล์ (25 ธ.ค. 2026: ฟองสบู่ 300 → 900)
-- ยังไม่รัน = เกมให้ดื่มฟรีไปก่อน (payPotion ใน src/town/wallet.js)
--
-- ราคาอยู่ในนี้เท่านั้น เกมส่งมาแค่รหัสน้ำยา · ต้องตรงกับ POTIONS ใน src/town/potion/potions.js
--   (มีเทสเทียบใน tools/perf/town-potion.test.mjs)
-- p_pay = 'gold' (ค่าเริ่ม) | 'gems' → จ่ายอัญมณีชมพู = ราคาทอง ÷ v_rate ปัดขึ้น (ต้องตรงกับ GEM_RATE ใน wallet.js)
-- เวลาออกฤทธิ์เก็บในเครื่องผู้เล่น (เป็นแค่ภาพกับความเร็วเดินเล่นในเมือง ไม่มีผลกับคะแนนหรือของรางวัล)
create or replace function public.town_potion_buy(p_potion text, p_pay text default 'gold')
returns jsonb
language plpgsql
security definer
set search_path = public
as $fn$
declare
  v_uid   uuid := auth.uid();
  v_price bigint;
  v_rate  constant bigint := 10;
  v_gem   bigint;
begin
  if v_uid is null then raise exception 'ต้องเข้าสู่ระบบก่อน'; end if;
  if p_pay is null or p_pay not in ('gold', 'gems') then raise exception 'ไม่มีสินค้านี้'; end if;

  select m.price into v_price from (values
    ('zoom', 300), ('giant', 400), ('tiny', 400), ('soap', 900)
  ) as m(id, price) where m.id = p_potion;
  if v_price is null then raise exception 'ไม่มีสินค้านี้'; end if;

  -- หักเงินในคำสั่งเดียว: เงินไม่พอ = ไม่มีแถวถูกแก้
  if p_pay = 'gems' then
    v_gem := (v_price + v_rate - 1) / v_rate;
    update public.players p set gems = p.gems - v_gem
    where p.id = v_uid and coalesce(p.gems, 0) >= v_gem;
    if not found then raise exception 'อัญมณีไม่พอ'; end if;
  else
    update public.players p set gold = p.gold - v_price
    where p.id = v_uid and p.gold >= v_price;
    if not found then raise exception 'ทองไม่พอ'; end if;
  end if;

  return public.town_state() || jsonb_build_object('potion', p_potion, 'pay', p_pay, 'total', v_price, 'gems_paid', coalesce(v_gem, 0));
end;
$fn$;

revoke all on function public.town_potion_buy(text, text) from public, anon;
grant execute on function public.town_potion_buy(text, text) to authenticated;
