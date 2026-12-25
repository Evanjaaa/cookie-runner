// ผังเมือง + เครื่องมือจัดวางของหน้าจัดเมือง — node --test tools/perf/town-plan.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { PIECES, TYPES, GROUPS, BANKS, MID, WORLD_W, cleanPlan, planText, depthOf, rowOf } from '../../src/town/plan/pieces.js';
import BASE from '../../src/town/plan/base.js';
import ACTIVE from '../../src/town/plan/active.js';
import { span, clampMove, snap, push, distribute, check } from '../../src/town-lab/tools.js';
import { mergePlans, HEAD } from '../town-plan-save.mjs';

const size = () => [-50, 50];   // ทุกชิ้นกว้าง 100 พอสำหรับเทสสูตร
const cat = (x, t = 'cart') => ({ t, x });
const near = (a, b, d = 0.2) => assert.ok(Math.abs(a - b) <= d, `${a} ≠ ${b}`);

test('ทุกชิ้นมีชื่อ อยู่ในหมวดที่มีจริง และชิ้นที่ผูกกับเกมบอกเหตุผลเสมอ', () => {
  const g = new Set(GROUPS.map((o) => o.id));
  for (const t of TYPES) { assert.ok(PIECES[t].name, t); assert.ok(g.has(PIECES[t].g), t); if (PIECES[t].only) assert.ok(PIECES[t].why, t); }
});
test('ผังปัจจุบันครบทุกร้าน (ยกเว้นน้ำพุที่เก็บไว้) และผังที่เกมใช้อ่านแล้วได้เท่าเดิม', () => {
  const has = new Set(BASE.items.map((q) => q.t));
  assert.deepEqual(TYPES.filter((t) => PIECES[t].only && !has.has(t)), ['fountain']);
  for (const p of [BASE, ACTIVE]) assert.deepEqual(cleanPlan(p).items, p.items);
});
test('สองฝั่งกว้างเท่าที่ตกลง: ขยายจากศาลากลางสะพานออกไปฝั่งละ 20%', () => {
  assert.ok(BANKS[0][1] < MID && BANKS[1][0] > MID && BANKS[1][1] === WORLD_W);
  near(BANKS[0][1] - MID, MID - BANKS[1][0], 1);
});
test('ไฟล์ผังแปลก ๆ: ทิ้งชนิดที่ไม่รู้จัก ของซ้ำที่มีได้ชิ้นเดียว และเลขหลุดเมือง', () => {
  const p = cleanPlan({ id: '../x', name: 'a\nb', items: [{ t: 'food', x: 9 }, { t: 'food', x: 20 }, { t: 'constructor', x: 1 }, { t: 'cart', x: 1e9 }, { t: 'cart', x: NaN }, null, { t: 'cart', x: 5, k: 1, z: 'x' }] });
  assert.equal(p.id, 'plan'); assert.equal(p.name, 'a b');
  assert.deepEqual(p.items, [{ t: 'food', x: 9 }, { t: 'cart', x: WORLD_W }, { t: 'cart', x: 5, k: 1 }]);
  assert.throws(() => cleanPlan({ items: 'x' }));
});
test('ไฟล์ผังที่เขียนลงเกม อ่านกลับได้เท่าเดิม แม้ชื่อมีเครื่องหมายคำพูด', async () => {
  const p = cleanPlan({ id: 'p1', name: 'ผัง "ใหม่" \\ `${1}`', items: [{ t: 'food', x: 2000 }, { t: 'd-sakura', x: 3000.5, s: 1.2, b: 1 }] });
  assert.deepEqual((await import('data:text/javascript,' + encodeURIComponent(planText(p, HEAD)))).default, p);
});
test('ของประดับฉาก 35 ชิ้น + หินเล็ก 6 ก้อน ครบทุกหมวด (รหัสซ้ำกัน = หายไปเงียบ ๆ)', () => {
  const n = (g) => TYPES.filter((t) => PIECES[t].g === g).length;
  assert.deepEqual(['plant', 'flower', 'water', 'path', 'stone'].map(n), [9, 8, 9, 9, 6]);
  assert.equal(PIECES['d-violet'].name, 'ต้นไม้ม่วงห้อยโคม');
});
test('ความลึก (y): เก็บในผัง ไม่เกินขอบ · ไม่มี = ค่าตั้งต้น · ชิ้นที่ปรับไม่ได้ไม่มี y · คนละแถวแยกกัน', () => {
  const [lo, hi, d] = PIECES['d-stone-one'].y, at = (y, t = 'd-stone-one') => cleanPlan({ items: [{ t, x: 1000, y }] }).items[0];
  assert.equal(depthOf(at(20)), 20); assert.equal(depthOf(at(999)), hi); assert.equal(depthOf(at(-999)), lo); assert.equal(depthOf(at('x')), d); assert.equal(depthOf(at(undefined)), d);
  assert.equal(at(20, 'cart').y, undefined); assert.equal(depthOf(at(20, 'cart')), 0);
  assert.equal(rowOf(at(0)), 'road'); assert.equal(rowOf(at(30)), 'front'); assert.equal(rowOf({ t: 'd-duck', x: 1 }), 'water'); assert.equal(rowOf({ t: 'd-paw-stones', x: 1 }), 'floor');
});
test('รวมผังสองเครื่อง: อันที่แก้ล่าสุดชนะ ลบแล้วไม่กลับมา ยังไม่เคยแก้ = ไม่เก็บ', () => {
  const P = (id, at, x) => ({ id, name: id, at, items: [cat(x)] });
  const m = mergePlans({ list: [P('a', 5, 1), P('b', 5, 1)], gone: {} }, { list: [P('a', 9, 2), P('b', 3, 2), P('c', 4, 3), P('now', 0, 1)], gone: { c: 6 } });
  assert.deepEqual(m.list.map((p) => [p.id, p.items[0].x]).sort(), [['a', 2], ['b', 1]]);
  assert.deepEqual(m.gone, { c: 6 });
});
test('ลากแล้วไม่ตกขอบเมืองและไม่ทับสะพาน · ข้ามฝั่งได้เมื่อปลายนิ้วข้ามไป', () => {
  const q = cat(5000);
  near(q.x + clampMove([q], -99999, 0, size), BANKS[0][0] + 50); near(q.x + clampMove([q], MID - 5000, 0, size), BANKS[0][1] - 50);
  near(q.x + clampMove([q], MID + 10 - 5000, 1, size), BANKS[1][0] + 50);
});
test('แม่เหล็ก: ดูดเข้าชิดขอบ และเข้ากลางช่องว่าง', () => {
  const o = [cat(1000), cat(2000)], L = 1052;
  near(L + snap([L, L + 100], [o[0]], size, 8).dx, 1050);
  near(snap([1447, 1547], o, size, 8).dx, 3);
  assert.equal(snap([1300, 1400], [o[0]], size, 8).guide, null);
});
test('ดันของข้าง ๆ: ของหลีกพอดี ของล็อกไม่ขยับ ลากกลับ = ของกลับที่เดิม', () => {
  const me = cat(3000, 'food'), a = cat(3200, 'toy'), far = cat(6000, 'mill'), lock = { ...cat(3400, 'care'), k: 1 }, all = [a, far, lock], at = new Map([me, ...all].map((q) => [q, q.x]));
  const r = push([me], 150, all, at, size);
  assert.equal(r.dx, 150); assert.ok(r.moved.get(a) - 50 >= 3150 + 50); assert.ok(!r.moved.has(far) && !r.moved.has(lock));
  assert.equal(push([me], 0, all, at, size).moved.size, 0);
});
test('เว้นระยะเท่ากัน: หัวท้ายอยู่ที่เดิม ช่องว่างเท่ากันทุกช่อง', () => {
  const s = [cat(1000), cat(1150), cat(1700), cat(2200)]; assert.equal(distribute(s, size), 4);
  const e = s.map((q) => span(q, size)), g = e.slice(1).map((v, i) => v[0] - e[i][1]);
  assert.deepEqual([s[0].x, s[3].x], [1000, 2200]); for (const v of g) near(v, g[0]);
  assert.ok(distribute([cat(1), cat(500)], size) < 3);
});
test('ตรวจผัง: บอกของที่ยังไม่ได้วางและของที่ทับกัน', () => {
  const r = check([cat(1000, 'food'), cat(1020, 'toy'), cat(5000, 'mill')], size);
  assert.equal(r.overlap.length, 1); assert.ok(r.missing.includes('care') && !r.missing.includes('mill'));
});
test('ลานปิกนิก: ทุกตัวเดินบนหญ้าแถวหน้าแถวเดียวกัน ไม่มีผิวพิเศษของคนสั่งอาหาร', async () => {
  const { SURFACES, walkDip } = await import('../../src/town/layout.js'), { lawnDip, LAWN_WALK } = await import('../../src/town/plan/pieces.js');
  assert.ok(!SURFACES.some((s) => s.lawn || s.id === 'picLawn'));
  assert.equal(lawnDip(5000 - 1122, 5000), 0); assert.equal(lawnDip(5000 + 1002, 5000), 0);   // สุดขอบ = พื้นเสมอถนน เดินเข้าออกไม่สะดุด
  for (let x = 5000 - 1000; x <= 5000 + 880; x += 40) assert.equal(lawnDip(x, 5000), LAWN_WALK);
  assert.ok(LAWN_WALK > 8 && LAWN_WALK < 19);   // อยู่บนหญ้า (ขอบล่างเสื่อ ~19) ไม่ลงไปถึงแนวดิน
  assert.equal(walkDip(-1e6), 0);
});
