// กติกาลานปิกนิก (src/town/picnic/rules.js) — node --test tools/perf/town-picnic-rules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { newPicnic, act, advance, plan, botAt, clearing, eaten, eatingNow, sitBlock, onTable, seatOf, quietSince, holdLeft, T, TABLES } from '../../src/town/picnic/rules.js';
import { PICNIC, cleanOrder } from '../../src/town/cafe/menu.js';
import { BOT_HOME, BOT_AT } from '../../src/town/picnic/spots.js';

const ok = (r) => assert.deepEqual(r, { ok: 1 }), sit = (c, si, who, t) => ok(act(c, { a: 'sit', ti: 0, si }, who, t));
function until(c, t, f, max = 240000) { for (const end = t + max; t < end; t += 50) { advance(c, t); if (f(t)) return t; } assert.fail('ไม่ถึงเงื่อนไขในเวลา'); }

test('เมนู 6 อย่าง ของทานเล่น 3 เครื่องดื่ม 3 · สั่งข้ามร้านไม่ได้', () => {
  assert.deepEqual([PICNIC.filter((m) => m.cat === 'snack').length, PICNIC.filter((m) => m.cat === 'drink').length], [3, 3]);
  assert.deepEqual(cleanOrder(['nekosand', 'matcha'], PICNIC), ['matcha', 'nekosand']);
  assert.equal(cleanOrder(['soda'], PICNIC), null); assert.equal(cleanOrder(['matcha', 'lychee'], PICNIC), null);
});
test('สั่งขนม+น้ำ: หยิบจากตู้ กดน้ำ เดินมาหดตัววางสองมือพร้อมกัน กินหมด เก็บ ล้าง กลับบ้าน', () => {
  const c = newPicnic(); let t = 1e6; const seen = [];
  sit(c, 0, 'me', t); ok(act(c, { a: 'order', mine: ['flowertart', 'lychee'] }, 'me', t));
  const st = c[0].s[0];
  assert.equal(st.food[0].tb, st.food[1].tb, 'สองมือวางพร้อมกัน');
  t = until(c, t, (n) => { const b = botAt(c[0], 0, n); if (b && seen.at(-1) !== b.step.k) seen.push(b.step.k); return !!eatingNow(st, n); });
  t = until(c, t, (n) => { const b = botAt(c[0], 0, n); if (b && seen.at(-1) !== b.step.k) seen.push(b.step.k); return !c[0].jobs.length && st.end > 0 === false && !st.food.length; });
  assert.deepEqual(seen, ['ready', 'toCase', 'case', 'toTap', 'tap', 'lift', 'go', 'greet', 'down', 'place', 'up', 'bye', 'back', 'home', 'go', 'greet', 'down', 'pick', 'sweep', 'up', 'bye', 'back', 'wash']);
  assert.equal(st.on, 1); assert.equal(botAt(c[0], 0, t), null);
});
test('หุ่นตัวเดียว: สองโต๊ะสั่งพร้อมกัน = เข้าคิว ไม่กระโดดข้ามที่ ไม่ทำสองงานพร้อมกัน', () => {
  const c = newPicnic(); let t = 1000, last = null;
  sit(c, 1, 'a', t); sit(c, 2, 'b', t); sit(c, 3, 'd', t);
  ok(act(c, { a: 'order', mine: ['matcha'] }, 'a', t)); ok(act(c, { a: 'order', mine: ['nekosand', 'matcha'] }, 'b', t + 90));
  assert.ok(c[0].jobs[1].t0 >= plan(c[0].jobs[0]).at(-1).t1);
  until(c, t, (n) => { const b = botAt(c[0], 0, n); if (b && last != null) assert.ok(Math.abs(b.x - last) < 30, 'หุ่นกระโดดข้ามที่ ' + b.step.k); last = b ? b.x : last; assert.ok(c[0].jobs.filter((j) => n >= j.t0 && n < (j.cut || plan(j).at(-1).t1)).length <= 1); return !c[0].jobs.length && c[0].s.every((s) => !s.food.length); });
});
test('โต๊ะเดียวกันสั่งต่อกันขณะหุ่นติดงาน = ขึ้นถาดเดียวกัน และเวลาวางของคนแรกขยับตาม', () => {
  const c = newPicnic(), t = 1000;
  sit(c, 0, 'x', t); sit(c, 2, 'a', t); sit(c, 3, 'b', t);
  ok(act(c, { a: 'order', mine: ['matcha'] }, 'x', t));
  ok(act(c, { a: 'order', mine: ['lychee'] }, 'b', t + 3000)); ok(act(c, { a: 'order', mine: ['nekosand', 'matcha'] }, 'a', t + 4000));
  assert.equal(c[0].jobs.length, 2); assert.deepEqual(c[0].jobs[1].s, [2, 3]);
  const steps = plan(c[0].jobs[1]);
  assert.deepEqual(steps.filter((s) => s.k === 'place').map((s) => s.si), [2, 3]);
  for (const si of [2, 3]) { const p = steps.find((s) => s.k === 'place' && s.si === si); for (const f of c[0].s[si].food) assert.ok(f.tb > p.t0 && f.tb < p.t1); }
  assert.equal(steps.find((s) => s.k === 'tap').items.length, 2);
});
test('เก็บโต๊ะหนึ่งไม่ล็อกอีกโต๊ะ · เลี้ยงเพื่อนแยกคำชวนของแต่ละโต๊ะ', () => {
  const c = newPicnic(); let t = 1000;
  sit(c, 0, 'a', t); ok(act(c, { a: 'order', mine: ['tailcroissant'] }, 'a', t));
  t = until(c, t, (n) => clearing(c[0], 0, n));
  assert.equal(sitBlock(c, 0, 1, 'z', t), 'clean'); assert.equal(sitBlock(c, 0, 2, 'z', t), '');
  sit(c, 2, 'p', t); sit(c, 3, 'q', t);
  ok(act(c, { a: 'ask' }, 'p', t)); assert.equal(c[0].inv, null); assert.equal(c[0].inv2.from, 2);
  ok(act(c, { a: 'yes' }, 'q', t)); ok(act(c, { a: 'order', mine: ['matcha', 'nekosand'], gift: ['matcha', 'flowertart'] }, 'p', t));
  assert.equal(c[0].s[3].food.length, 2); assert.equal(c[0].inv2, null);
});
test('เก็บสองที่ติดกัน: จานเที่ยวก่อนยังอยู่บนถาด (got)', () => {
  const c = newPicnic(); let t = 1000, got = null;
  sit(c, 0, 'a', t); sit(c, 1, 'b', t); act(c, { a: 'ask' }, 'a', t); act(c, { a: 'yes' }, 'b', t);
  ok(act(c, { a: 'order', mine: ['tailcroissant'], gift: ['nekosand', 'lychee'] }, 'a', t));
  until(c, t, () => { for (const j of c[0].jobs) if (j.got) got = j.got; return !c[0].jobs.length && c[0].s.every((s) => !s.food.length); });
  assert.ok(!got || got.includes('tailcroissant'));
});
test('ลุกกลางคัน นับ 20 วิ · ไม่มีลูกค้า = งีบ · มีคนนั่ง = ตื่น', () => {
  const c = newPicnic(); let t = 1e6;
  assert.ok(t - quietSince(c[0]) > T.nap, 'เข้าเมืองมาตอนว่าง = หลับอยู่');
  sit(c, 3, 'a', t); assert.equal(quietSince(c[0]), 0); assert.equal(c[0].woke, t); assert.ok(c[0].nap > T.nap);
  ok(act(c, { a: 'order', mine: ['honeylemon'] }, 'a', t));
  t = until(c, t, (n) => eaten(c[0].s[3], 0, n) > 0.3); act(c, { a: 'stand' }, 'a', t);
  assert.equal(holdLeft(c[0].s[3], t), 20000); assert.equal(quietSince(c[0]), 0);
  t = until(c, t, () => quietSince(c[0]) > 0); assert.ok(t - quietSince(c[0]) < 200, 'เริ่มนับจากเก็บเสร็จ');
  sit(c, 0, 'b', t + 100); act(c, { a: 'stand' }, 'b', t + 5000); assert.equal(quietSince(c[0]), t + 5000);
  assert.equal(seatOf(c, 'b'), null);
});
test('สองจอเดินเวลาคนละจังหวะได้ผลเท่ากัน', () => {
  const c = newPicnic(), t = 1000;
  sit(c, 0, 'a', t); sit(c, 3, 'b', t); act(c, { a: 'order', mine: ['nekosand', 'matcha'] }, 'a', t); act(c, { a: 'order', mine: ['lychee'] }, 'b', t + 500);
  const d = structuredClone(c);
  for (let n = t; n < t + 200000; n += 16) advance(c, n);
  for (let n = t; n < t + 200000; n += 1997) advance(d, n);
  advance(c, t + 200000); advance(d, t + 200000);
  assert.deepEqual(c, d);
});
test('จุดยืน', () => { assert.equal(TABLES.length, 2); assert.equal(BOT_AT.length, 2); assert.ok(plan({ k: 'serve', t0: 0, x0: BOT_HOME, s: [2, 3], f: [[], [], ['matcha', 'nekosand'], ['matcha']] }).every((s) => s.t1 > s.t0)); });
