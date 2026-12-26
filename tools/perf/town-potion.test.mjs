// ลานน้ำยาวิเศษ (src/town/potion/) — node --test tools/perf/town-potion.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './base-plan.mjs';   // เช็คลำดับโซนของผังตั้งต้น (ผังที่ผู้ใช้จัดเองย้ายโซนได้)
import { POTIONS, potion, fxOf, speedOf, sizeOf, LASTS } from '../../src/town/potion/potions.js';
import { PLACES, LAMPS, PROPS, DISTRICTS, BOAT_STOPS, WORLD_W, MILL } from '../../src/town/layout.js';

const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');

test('น้ำยา 4 ชนิดตามที่กำหนด: ราคา เวลา ผล', () => {
  assert.deepEqual(POTIONS.map((p) => [p.id, p.price]), [['zoom', 300], ['giant', 400], ['tiny', 400], ['soap', 900]]);
  assert.equal(LASTS, 600000);
  assert.equal(speedOf(fxOf(['zoom'])), 1.5); assert.equal(speedOf(fxOf(['giant', 'soap'])), 1);
  assert.equal(sizeOf(fxOf(['giant'])), 1.5); assert.equal(sizeOf(fxOf(['tiny', 'zoom'])), 0.5); assert.equal(sizeOf(''), 1);
  assert.equal(potion('giant').slot, potion('tiny').slot);   // ยักษ์กับจิ๋วแทนกัน ใช้พร้อมกันไม่ได้
});
test('ราคาในฐานข้อมูลตรงกับในเกม', () => {
  const sql = read('supabase/town-potion.sql'), rows = [...sql.matchAll(/\('([a-z]+)', (\d+)\)/g)].map((m) => [m[1], +m[2]]);
  assert.deepEqual(rows, POTIONS.map((p) => [p.id, p.price]));
  // จ่ายด้วยอัญมณี: อัตราเดียวกับ GEM_RATE ของเกม
  assert.equal(+/v_rate\s+constant bigint := (\d+)/.exec(sql)[1], +/export const GEM_RATE = (\d+)/.exec(read('src/town/wallet.js'))[1]);
});
test('หม้อวางห่างกัน ไม่ชนร้านและเสาไฟ มีจุดแวะเรือ', () => {
  const pots = PLACES.filter((p) => p.kind === 'potion'), care = PLACES.find((p) => p.id === 'care'), mill = DISTRICTS.find((d) => d.id === 'mill');
  assert.equal(pots.length, 4);
  assert.ok(pots[0].x > care.x + care.w + 40 && pots[3].x + pots[3].w < mill.x - 214 && mill.x === MILL.x);   // 214 = ขอบซ้ายของรั้วกังหัน (field ใน town-districts.js)
  for (let i = 1; i < 4; i++) assert.ok(pots[i].x - (pots[i - 1].x + pots[i - 1].w) >= 70, 'ห่างกันอย่างน้อย 70');
  for (const [x] of [...LAMPS, ...PROPS.map(([, x]) => [x])]) for (const p of pots) assert.ok(x < p.x - 10 || x > p.x + p.w + 10, 'ของอื่นทับหม้อ ' + p.id + ' ที่ ' + x);
  assert.ok(BOAT_STOPS.some((s) => s.id === 'brew'));
});
test('ลำดับโซนฝั่งร้านค้า (ผู้ใช้ 24 ธ.ค. 2026) ไม่เบียดกัน', async () => {
  const { LAWN, PIER, BRIDGE } = await import('../../src/town/layout.js'), at = (id) => PLACES.find((p) => p.id === id), end = (id) => at(id).x + at(id).w;
  const zones = [[at('care').x - 60, end('pot-soap') + 51], [at('food').x - 34, end('cafe2') + 157], [MILL.x - 214, MILL.x + 298], LAWN, [at('pierA').x, at('pierA').x + PIER.half * 2], [at('home').x - 126, at('home').x + 1038], [BRIDGE.x0 - 93, 0]];
  for (let i = 1; i < zones.length; i++) assert.ok(zones[i][0] - zones[i - 1][1] >= (i === 6 ? 70 : 100), `โซน ${i} ห่างแค่ ${zones[i][0] - zones[i - 1][1]}`);
  assert.deepEqual(BOAT_STOPS.map((s) => s.id).slice(0, 8), ['care', 'brew', 'food', 'pastel', 'mill', 'picnic', 'pierA', 'home']);
});
test('ห้องออนไลน์รับตำแหน่งได้ทั้งเมือง ความเร็วตอนดื่มน้ำยา และรหัสฤทธิ์', async () => {
  const srv = read('realtime/src/index.js');
  // เมืองยาวกว่าที่เซิร์ฟเวอร์รับ → ย่อ x บนสาย (town/wire.js) · น้องเดินได้ถึงขอบเมือง − 40 (town/main.js)
  const { toWire, fromWire, WIRE_X } = await import('../../src/town/wire.js'), max = +/const WORLD_X = (\d+)/.exec(srv)[1];
  assert.equal(WIRE_X, max);
  const w = toWire({ w: 'town', x: WORLD_W - 40, goal: WORLD_W - 40 }); assert.ok(w.x <= max && w.goal <= max);
  for (const x of [0, 40, 1000, 14695, WORLD_W - 40]) assert.ok(Math.abs(fromWire({ w: 'town', x: Math.round(toWire({ w: 'town', x }).x * 10) / 10 }).x - x) < 0.1, 'ไปกลับแล้วเพี้ยนที่ ' + x);
  assert.equal(toWire({ w: 'hall', x: 800 }).x, 800); assert.equal('goal' in toWire({ w: 'town', x: 5 }), false);
  assert.ok(+/Math\.min\(([\d.]+), m\.vx\)/.exec(srv)[1] >= 5.6 * 1.5);
  const cut = srv.match(/fx: typeof m\.fx === 'string' \? m\.fx\.replace\((\/[^/]+\/g), ''\)/)[1];
  assert.equal(POTIONS.map((p) => p.fx).join('').replace(new RegExp(cut.slice(1, -2), 'g'), '').length, 4);
});
