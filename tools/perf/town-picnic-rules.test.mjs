// กติกาลานปิกนิก (src/town/picnic/rules.js) — node --test tools/perf/town-picnic-rules.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { newPicnic, act, advance, plan, botAt, clearing, eaten, eatingNow, sitBlock, onTable, seatOf, quietSince, holdLeft, trayOf, T, TABLES } from '../../src/town/picnic/rules.js';
import { PICNIC, cleanOrder } from '../../src/town/cafe/menu.js';
import { BOT_HOME, BOT_AT, BOT_BIN, TAPS } from '../../src/town/picnic/spots.js';

const ok = (r) => assert.deepEqual(r, { ok: 1 }), sit = (c, si, who, t) => ok(act(c, { a: 'sit', ti: 0, si }, who, t));
function until(c, t, f, max = 240000) { for (const end = t + max; t < end; t += 50) { advance(c, t); if (f(t)) return t; } assert.fail('ไม่ถึงเงื่อนไขในเวลา'); }

test('เมนู 12 อย่าง ของทานเล่น 6 เครื่องดื่ม 6 · สั่งข้ามร้านไม่ได้', () => {
  assert.deepEqual([PICNIC.filter((m) => m.cat === 'snack').length, PICNIC.filter((m) => m.cat === 'drink').length], [6, 6]);
  assert.deepEqual(PICNIC.filter((m) => m.cat === 'drink').map((m) => m.id), TAPS);   // ทุกแก้วมีโถของตัวเองบนซุ้ม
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
  assert.ok(!got || got.some((g) => g[0] === 'tailcroissant' && g[1] === 1));
});
// ── ของเหลือ (ผู้ใช้ 26 ธ.ค. 2026) ──
const clearJob = (f, e, o) => ({ k: 'clear', t0: 0, x0: BOT_HOME, s: [2], f: [[], [], f, []], e: [[], [], e, []], ...o });
const names = (job) => plan(job).map((s) => s.k).slice(7).join(' ');   // ตั้งแต่หลัง bye
test('ของเหลือ: ยังไม่แตะ = กลับไปกินเอง · กินค้าง = เททิ้งก่อน · หมดแล้ว = ล้างเลย · ปนกัน = ทิ้งก่อนค่อยกิน', () => {
  const two = ['matcha', 'nekosand'];
  assert.equal(names(clearJob(two, [1, 1])), 'back wash');
  assert.equal(names(clearJob(two, [0, 0])), 'back sip nom wash');
  assert.equal(names(clearJob(two, [0.5, 0.4])), 'toBin toss back wash');       // จานกับแก้วเทพร้อมกัน
  assert.equal(names(clearJob(two, [0.5, 0])), 'toBin toss back nom wash');
  assert.equal(names(clearJob(two, [1, 0.4])), 'toBin toss back wash');
  assert.equal(names(clearJob(two, [0.05, 0.1])), 'back sip nom wash');          // ยังไม่ทันได้คำแรก (ภาพยังเต็มจาน) = ถือว่ายังไม่แตะ
  assert.equal(names(clearJob(two, undefined, { e: undefined })), 'back wash');   // งานจากห้องออนไลน์รุ่นเก่า (ไม่มี e) = ทำแบบเดิม
  assert.equal(names(clearJob(['nekosand'], [0.4], { got: [['flowertart', 0.6], ['lychee', 0.2], ['onigiri', 0], 'matcha'] })), 'toBin toss toss back nom wash');
  const at = plan(clearJob(two, [0.5, 0])), toss = at.find((s) => s.k === 'toss'), nom = at.find((s) => s.k === 'nom');
  assert.equal(toss.x, BOT_BIN); assert.equal(nom.x, BOT_HOME); assert.deepEqual(toss.items.map((q) => q.id), ['matcha']); assert.equal(nom.item.id, 'nekosand');
  const many = plan(clearJob([], [], { got: Array(8).fill(['matcha', 0]) })).filter((s) => s.k === 'sip'); assert.equal(many.length, 8); assert.ok(many.at(-1).t1 - many[0].t0 <= T.meal + 1);
});
test('ลุกทิ้งไว้จนหมดเวลา: หุ่นรู้ว่าเหลือแค่ไหน แล้วเดินครบขั้น', () => {
  const run = (eat) => {
    const c = newPicnic(); let t = 1e6; const seen = [];
    sit(c, 3, 'a', t); ok(act(c, { a: 'order', mine: ['lychee', 'tailcroissant'] }, 'a', t));
    t = until(c, t, (n) => eaten(c[0].s[3], 0, n) + eaten(c[0].s[3], 1, n) >= eat && n > c[0].s[3].got + 100); act(c, { a: 'stand' }, 'a', t);
    until(c, t, (n) => { const b = botAt(c[0], 0, n); if (b?.job.k === 'clear' && seen.at(-1) !== b.step.k) seen.push(b.step.k); return !c[0].jobs.length && !c[0].s[3].food.length; });
    return seen.join(' ');
  };
  assert.equal(run(0), 'go greet down pick sweep up bye back sip nom wash');
  assert.match(run(0.5), /^go greet down pick sweep up bye toBin toss back (nom|sip) wash$/);
  assert.match(run(1.4), /^go greet down pick sweep up bye toBin toss back wash$/);
});
test('มีโต๊ะเรียกเก็บระหว่างทาง: ไปเก็บก่อน ของค้างยังอยู่บนถาด · เทแล้ว = จานเปล่า ไม่เทซ้ำ', () => {
  const go = (pick) => {   // โต๊ะ 1 กินค้าง → ระหว่างขั้น pick โต๊ะ 2 หมดเวลาพอดี
    const c = newPicnic(); let t = 1e6;
    const st = c[0].s[0]; Object.assign(st, { who: 'a', food: [{ id: 'nekosand', p: 4000, tb: 0 }, { id: 'matcha', p: 0, tb: 0 }], left: t - T.hold - 1, got: t - 60000 });
    advance(c, t);
    const prev = c[0].jobs[0], s = plan(prev).find((q) => q.k === pick), when = (s.t0 + s.t1) / 2;
    Object.assign(c[0].s[2], { who: 'b', food: [{ id: 'lychee', p: 0, tb: 0 }], left: when - T.hold, got: t - 60000 });
    advance(c, when + 1);
    return { j: [prev, c[0].jobs.at(-1)], when };
  };
  const a = go('toBin'); assert.notEqual(a.j[0], a.j[1]); assert.equal(a.j[0].cut, a.when); assert.deepEqual(a.j[1].got.map((g) => g[0]), ['nekosand', 'matcha']); assert.ok(a.j[1].got[0][1] > 0.2 && a.j[1].got[0][1] < 1);
  assert.equal(names(a.j[1]), 'toBin toss back sip sip wash');
  const b = go('toss'); assert.equal(b.j[1].t0, plan(b.j[0]).find((s) => s.k === 'back').t0); assert.deepEqual(b.j[1].got, [['nekosand', 1], ['matcha', 0]]); assert.equal(names(b.j[1]), 'back sip sip wash');
  const d = go('sip'); assert.ok(!d.j[0].cut); assert.ok(d.j[1].t0 >= plan(d.j[0]).at(-1).t1); assert.equal(d.j[1].got, undefined);   // กำลังกินอยู่ = กินกับล้างให้เสร็จก่อน
  assert.equal(trayOf(a.j[1]).length, 3);
});
test('ลุกกลางคัน นับ 10 วิ · ไม่มีลูกค้า = งีบ · มีคนนั่ง = ตื่น', () => {
  const c = newPicnic(); let t = 1e6;
  assert.ok(t - quietSince(c[0]) > T.nap, 'เข้าเมืองมาตอนว่าง = หลับอยู่');
  sit(c, 3, 'a', t); assert.equal(quietSince(c[0]), 0); assert.equal(c[0].woke, t); assert.ok(c[0].nap > T.nap);
  ok(act(c, { a: 'order', mine: ['honeylemon'] }, 'a', t));
  t = until(c, t, (n) => eaten(c[0].s[3], 0, n) > 0.3); act(c, { a: 'stand' }, 'a', t);
  assert.equal(holdLeft(c[0].s[3], t), 10000); assert.equal(quietSince(c[0]), 0);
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
test('จุดยืน', () => { assert.equal(TABLES.length, 2); assert.equal(BOT_AT.length, 2); assert.ok(plan({ k: 'serve', t0: 0, x0: BOT_HOME, s: [2, 3], f: [[], [], ['matcha', 'nekosand'], ['matcha']] }).every((s) => s.t1 > s.t0)); assert.ok(BOT_BIN > BOT_HOME + 300); });
