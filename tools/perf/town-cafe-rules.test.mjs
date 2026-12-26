// กติกาลานอาหารเหมียว (src/town/cafe/rules.js) — node --test tools/perf/town-cafe-rules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import './base-plan.mjs';   // ประตูร้าน = BOT_HOME เฉพาะผังตั้งต้น (ผังที่ผู้ใช้จัดเอง: fromDoor ใน cafe/index.js ยืดทางเดินให้เริ่มที่ประตูจริง)
import { newCafe, act, advance, plan, botAt, clearing, eaten, eatingNow, holdLeft, sitBlock, onTable, seatOf, T, BOT_HOME, TABLES } from '../../src/town/cafe/rules.js';
import { MENU, PICNIC, CATS, cleanOrder } from '../../src/town/cafe/menu.js';

const FULL = ['omurice', 'soda', 'cake'], ok = (r) => assert.deepEqual(r, { ok: 1 });
/** เดินเวลาทีละ 50 มิลลิวินาทีแบบในเกม จนเงื่อนไขเป็นจริง */
function until(c, t, f, max = 180000) { for (const end = t + max; t < end; t += 50) { advance(c, t); if (f(t)) return t; } assert.fail('ไม่ถึงเงื่อนไขในเวลา'); }

test('เมนูครบ 30 หมวดละ 10 และสั่งได้หมวดละ 1', () => {
  assert.equal(MENU.length, 30);
  for (const c of CATS) assert.equal(MENU.filter((m) => m.cat === c.id).length, 10);
  assert.deepEqual(cleanOrder(['cake', 'omurice']), ['omurice', 'cake']);
  assert.equal(cleanOrder(['omurice', 'curry']), null);
  assert.equal(cleanOrder(['constructor']), null);
  assert.equal(cleanOrder(['matcha']), null, 'เมนูปิกนิกสั่งที่ลานอาหารไม่ได้');
});
test('สั่งครบสามอย่าง: รอ 3 วิ หุ่นออกจากร้าน วางครบ กินหมด เก็บเสร็จ สั่งใหม่ได้', () => {
  const c = newCafe(); let t = 1e6;
  ok(act(c, { a: 'sit', ti: 1, si: 0 }, 'me', t));
  ok(act(c, { a: 'order', mine: FULL }, 'me', t));
  assert.equal(act(c, { a: 'order', mine: ['soda'] }, 'me', t + 10).why, 'eating');
  assert.equal(botAt(c[1], 1, t + T.wait - 60), null);
  assert.equal(botAt(c[1], 1, t + T.wait).x, BOT_HOME);
  t = until(c, t, (n) => c[1].s[0].food.every((_, i) => onTable(c[1], 1, 0, i, n)));
  t = until(c, t, (n) => !!eatingNow(c[1].s[0], n));
  assert.equal(eatingNow(c[1].s[0], t).id, 'omurice');
  t = until(c, t, (n) => eaten(c[1].s[0], 0, n) >= 1);
  assert.equal(c[1].s[0].food[c[1].s[0].cur].id, 'soda');
  t = until(c, t, () => c[1].s[0].end > 0);
  assert.ok(clearing(c[1], 1, t), 'กินหมดแล้วล็อกโต๊ะรอเก็บทันที');
  t = until(c, t, () => !c[1].s[0].food.length);
  assert.equal(c[1].s[0].on, 1, 'ยังนั่งอยู่ได้ระหว่างเก็บ');
  ok(act(c, { a: 'order', mine: ['mochi'] }, 'me', t));
});
test('ลุกกลางคัน: นับ 10 วิ กลับมาทันกินต่อจากเดิม · ไม่ทันหุ่นมาเก็บและนั่งไม่ได้จนเสร็จ', () => {
  const c = newCafe(); let t = 5e6;
  act(c, { a: 'sit', ti: 0, si: 1 }, 'me', t); act(c, { a: 'order', mine: ['steak'] }, 'me', t);
  t = until(c, t, (n) => eaten(c[0].s[1], 0, n) > 0.4);
  const had = eaten(c[0].s[1], 0, t);
  act(c, { a: 'stand' }, 'me', t);
  assert.equal(holdLeft(c[0].s[1], t), 10000);
  assert.equal(sitBlock(c, 0, 1, 'other', t + 100), 'hold');
  assert.ok(Math.abs(eaten(c[0].s[1], 0, t + 8000) - had) < 1e-9);
  ok(act(c, { a: 'sit', ti: 0, si: 1 }, 'me', t + 9900));
  t = until(c, t + 9900, (n) => eaten(c[0].s[1], 0, n) > had + 0.05);
  act(c, { a: 'stand' }, 'me', t);
  t += 10000; advance(c, t);
  assert.equal(sitBlock(c, 0, 1, 'me', t), 'clean');
  assert.equal(sitBlock(c, 0, 0, 'other', t), 'clean');
  t = until(c, t, (n) => !clearing(c[0], 0, n));
  assert.equal(sitBlock(c, 0, 1, 'other', t), '');
  t = until(c, t, () => !c[0].jobs.length);
  assert.equal(botAt(c[0], 0, t), null);
});
test('ลุกก่อนอาหารมา: หุ่นยังมาเสิร์ฟ แล้วค่อยเริ่มนับ 10 วิจากตอนวางครบ', () => {
  const c = newCafe(); let t = 1000;
  act(c, { a: 'sit', ti: 2, si: 0 }, 'me', t); act(c, { a: 'order', mine: FULL }, 'me', t); act(c, { a: 'stand' }, 'me', t + 500);
  assert.equal(holdLeft(c[2].s[0], t + 1000), null);
  t = until(c, t, (n) => holdLeft(c[2].s[0], n) != null);
  assert.ok(holdLeft(c[2].s[0], t) > 9900);
});
test('เลี้ยงเพื่อน: ไม่ยอมรับ = สั่งให้ไม่ได้ · ยอมแล้วสั่งแยกสองชุดได้ · ชุดเพื่อนอย่างเดียวก็ได้', () => {
  const c = newCafe(), t = 100;
  act(c, { a: 'sit', ti: 1, si: 0 }, 'a', t);
  assert.equal(act(c, { a: 'ask' }, 'a', t).why, 'alone');
  act(c, { a: 'sit', ti: 1, si: 1 }, 'b', t);
  assert.equal(act(c, { a: 'order', mine: ['curry'], gift: ['soda'] }, 'a', t).why, 'gift');
  ok(act(c, { a: 'ask' }, 'a', t)); ok(act(c, { a: 'no' }, 'b', t + 5)); assert.equal(c[1].inv, null);
  ok(act(c, { a: 'ask' }, 'a', t)); ok(act(c, { a: 'yes' }, 'b', t + 5));
  assert.equal(act(c, { a: 'order', mine: ['soda'] }, 'b', t + 6).why, 'wait');
  ok(act(c, { a: 'order', mine: [], gift: ['ebi', 'soda'] }, 'a', t + 10));
  assert.equal(c[1].s[0].food.length, 0); assert.equal(c[1].s[1].food.length, 2);
  assert.equal(c[1].inv, null);
});
test('สองคนกินเสร็จไม่พร้อมกัน: เก็บทีละฝั่ง คนที่ยังนั่งกินไม่โดนรบกวน และงานหุ่นไม่ซ้อนเวลา', () => {
  const c = newCafe(); let t = 1000;
  act(c, { a: 'sit', ti: 0, si: 0 }, 'a', t); act(c, { a: 'sit', ti: 0, si: 1 }, 'b', t);
  act(c, { a: 'ask' }, 'a', t); act(c, { a: 'yes' }, 'b', t); act(c, { a: 'order', mine: ['soda'], gift: FULL }, 'a', t);
  t = until(c, t, () => c[0].s[0].end > 0);
  act(c, { a: 'stand' }, 'a', t);
  t = until(c, t, () => !c[0].s[0].food.length);
  assert.equal(c[0].s[0].who, ''); assert.equal(c[0].s[1].food.length, 3); assert.equal(c[0].s[1].on, 1);
  let last = null;
  until(c, t, (n) => { const b = botAt(c[0], 0, n); if (b && last != null) assert.ok(Math.abs(b.x - last) < 40, 'หุ่นกระโดดข้ามที่'); last = b ? b.x : null; return !c[0].jobs.length && !c[0].s[1].food.length; });
});
test('ย้ายโต๊ะ = ลุกจากโต๊ะเดิม · คนอื่นแย่งที่ไม่ได้ · สองจอเดินเวลาคนละจังหวะได้ผลเท่ากัน', () => {
  const c = newCafe(), t = 1000;
  act(c, { a: 'sit', ti: 0, si: 0 }, 'a', t);
  assert.equal(act(c, { a: 'sit', ti: 0, si: 0 }, 'b', t).why, 'busy');
  ok(act(c, { a: 'sit', ti: 2, si: 1 }, 'a', t)); assert.deepEqual(seatOf(c, 'a'), { ti: 2, si: 1 }); assert.equal(c[0].s[0].who, '');
  act(c, { a: 'order', mine: FULL }, 'a', t);
  const d = structuredClone(c);
  for (let n = t; n < t + 120000; n += 16) advance(c, n);
  for (let n = t; n < t + 120000; n += 997) advance(d, n);
  advance(c, t + 120000); advance(d, t + 120000);
  assert.deepEqual(c, d);
});
test('สองคนบนโต๊ะเดียวกัน: เดินเวลาก้าวเล็กกับก้าวใหญ่ได้คิวหุ่นเดียวกัน', () => {
  const c = newCafe(), t = 1000;
  act(c, { a: 'sit', ti: 0, si: 0 }, 'a', t); act(c, { a: 'sit', ti: 0, si: 1 }, 'b', t);
  act(c, { a: 'ask' }, 'a', t); act(c, { a: 'yes' }, 'b', t); act(c, { a: 'order', mine: FULL, gift: ['soda'] }, 'a', t);
  const d = structuredClone(c);
  const end = until(c, t, () => c[0].s[0].end > 0);   // คนแรกกินครบสามอย่าง (อีกคนกินเสร็จและถูกเก็บไปก่อนแล้ว)
  advance(d, end);
  assert.deepEqual(c[0].jobs.map((j) => [j.s[0], j.t0]), d[0].jobs.map((j) => [j.s[0], j.t0]).slice(-c[0].jobs.length));
});
test('สลับจานเองได้ ความคืบหน้าจานเดิมไม่หาย', () => {
  const c = newCafe(); let t = 1000;
  act(c, { a: 'sit', ti: 1, si: 0 }, 'a', t); act(c, { a: 'order', mine: FULL }, 'a', t);
  t = until(c, t, (n) => eaten(c[1].s[0], 0, n) > 0.3);
  const p = eaten(c[1].s[0], 0, t);
  ok(act(c, { a: 'pick', i: 2 }, 'a', t));
  assert.equal(eatingNow(c[1].s[0], t + 10).id, 'cake');
  assert.ok(Math.abs(eaten(c[1].s[0], 0, t + 2000) - p) < 0.01);
});
test('ระยะโต๊ะ', () => { assert.equal(TABLES.length, 3); assert.ok(plan({ k: 'serve', t0: 0, x0: BOT_HOME, s: [0], f: [['soda'], []] }, 2).every((s) => s.t1 > s.t0)); });
test('ราคาใน supabase/town-cafe.sql ตรงกับเมนูในเกม', async () => {
  const sql = await (await import('node:fs/promises')).readFile(new URL('../../supabase/town-cafe.sql', import.meta.url), 'utf8');
  const js = await (await import('node:fs/promises')).readFile(new URL('../../src/town/wallet.js', import.meta.url), 'utf8');
  assert.equal(sql.match(/v_rate\s+constant bigint := (\d+)/)[1], js.match(/GEM_RATE = (\d+)/)[1]);   // อัตราอัญมณีตรงกัน
  const rows = [...sql.matchAll(/\('(\w+)',\s*'(\w+)',\s*(\d+)\)/g)].map((m) => `${m[1]} ${m[2]} ${m[3]}`).sort();
  assert.deepEqual(rows, [...MENU, ...PICNIC].map((m) => `${m.id} ${m.cat} ${m.price}`).sort());
});
test('ประตูร้านตรงกับจุดที่หุ่นออก (layout.js)', async () => {
  const { placeById, CAFE_DX } = await import('../../src/town/layout.js');
  assert.equal(placeById('food').door, BOT_HOME + CAFE_DX);
  assert.deepEqual([0, 1, 2].map((i) => placeById('cafe' + i).door), TABLES.map((t) => t.x + CAFE_DX));
});
