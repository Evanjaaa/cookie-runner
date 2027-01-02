-- ร้านสายไหม & ลูกโป่ง (ผู้ใช้ 24 ธ.ค. 2026 · src/town/candy/) — ซื้อสายไหมหนึ่งไม้หรือลูกโป่งหนึ่งใบด้วยทองหรืออัญมณีชมพู
-- รันหลัง town.sql (ใช้ town_state ของไฟล์นั้น) · รันซ้ำได้ ไม่ลบข้อมูลอะไร
-- ยังไม่รัน = เกมแจกฟรีไปก่อน (payCandy ใน src/town/wallet.js)
--
-- ราคาอยู่ในนี้เท่านั้น เกมส่งมาแค่ชนิดของ · ต้องตรงกับ PRICE ใน src/town/candy/goods.js
--   (มีเทสเทียบใน tools/perf/town-candy.test.mjs)
-- p_pay = 'gold' (ค่าเริ่ม) | 'gems' → จ่ายอัญมณีชมพู = ราคาทอง ÷ v_rate ปัดขึ้น (ต้องตรงกับ GEM_RATE ใน wallet.js)
-- ของที่ถืออยู่เก็บในเครื่องผู้เล่น (เป็นแค่ภาพตอนเดินเล่นในเมือง ไม่มีผลกับคะแนนหรือของรางวัล)
create or replace function public.town_candy_buy(p_item text, p_pay text default 'gold')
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
    ('floss', 120), ('balloon', 100)
  ) as m(id, price) where m.id = p_item;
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

  return public.town_state() || jsonb_build_object('candy', p_item, 'pay', p_pay, 'total', v_price, 'gems_paid', coalesce(v_gem, 0));
end;
$fn$;

revoke all on function public.town_candy_buy(text, text) from public, anon;
grant execute on function public.town_candy_buy(text, text) to authenticated;
