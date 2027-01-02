// ร้านสายไหม & ลูกโป่ง + ลานเครื่องเล่น — node --test tools/perf/town-candy.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PRICE, SHAPES, COLORS, BALLOONS, parseGood, flossCode, balloonCode } from '../../src/town/candy/goods.js';
import { PLACES, BOAT_STOPS, WORLD_W } from '../../src/town/layout.js';

const read = (f) => readFileSync(new URL('../../' + f, import.meta.url), 'utf8');

test('ราคาในเกมตรงกับไฟล์ SQL ทั้งทองและอัตราอัญมณี', () => {
  const sql = read('supabase/town-candy.sql'), wallet = read('src/town/wallet.js');
  const db = Object.fromEntries([...sql.matchAll(/\('(\w+)', (\d+)\)/g)].map((m) => [m[1], +m[2]]));
  assert.deepEqual(db, PRICE);
  const rate = +/GEM_RATE = (\d+)/.exec(wallet)[1];
  assert.equal(+/v_rate\b[^;]*?(\d+)/.exec(sql)[1], rate);
});
test('รหัสสายไหม/ลูกโป่งทุกแบบอ่านกลับได้ และเซิร์ฟเวอร์ห้องออนไลน์รับ', () => {
  const ident = /^[\w:.-]{1,64}$/;
  for (const s of SHAPES) for (const c of COLORS) { const k = flossCode(s.id, c.id), g = parseGood(k); assert.ok(ident.test(k)); assert.deepEqual([g.kind, g.shape, g.hue], ['floss', s.id, c.id]); }
  for (const b of BALLOONS) { const k = balloonCode(b.id), g = parseGood(k); assert.ok(ident.test(k)); assert.equal(g.kind, 'balloon'); }
  assert.equal(parseGood('f:ไม่มี:จริง'), null);
});
test('ลานเครื่องเล่น ตู้กาช่า ร้านสายไหม อยู่ในเมือง ไม่ทับกัน และเรือจอดได้', () => {
  const at = (id) => PLACES.find((p) => p.id === id);
  for (const id of ['gacha', 'candy']) assert.ok(at(id), 'ไม่มี ' + id);
  assert.ok(at('gacha').x + at('gacha').w < at('candy').x && at('candy').x + at('candy').w < WORLD_W);
  for (const id of ['playland', 'candy']) assert.ok(BOAT_STOPS.some((s) => s.id === id), 'เรือไม่จอด ' + id);
});
