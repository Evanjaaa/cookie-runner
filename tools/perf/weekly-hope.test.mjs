import test from 'node:test';
import assert from 'node:assert/strict';
import { CLASH_COST, WeeklyAdventure } from '../../src/weekly-adventure.js';
import { WEEKS } from '../../src/weekly-boss.js';

test('หักห้าดาว เก็บยอดส่วนเกิน และไม่เริ่มปะทะซ้ำ', () => {
  const run = new WeeklyAdventure(WEEKS[0]);
  assert.equal(run.beginClash(), null);
  run.stars = CLASH_COST - 1;
  assert.equal(run.beginClash(), null);
  run.stars = 12;
  const ticket = run.beginClash();
  assert.ok(ticket);
  assert.equal(run.stars, 7);
  assert.equal(run.beginClash(), null);
  assert.equal(run.resolveClash(ticket, true), true);
  assert.equal(run.stars, 7);
  assert.equal(run.resolveClash(ticket, false), false);
  assert.equal(run.stars, 7);
});

test('คืนสามดาวครั้งเดียวและปฏิเสธเหตุการณ์จากรอบปะทะก่อนหน้า', () => {
  const run = new WeeklyAdventure(WEEKS[0]);
  run.stars = 8;
  const first = run.beginClash();
  assert.equal(run.resolveClash(first, false), true);
  assert.equal(run.stars, 6);
  const second = run.beginClash();
  assert.equal(run.resolveClash(first, false), false);
  assert.equal(run.stars, 1);
  assert.equal(run.resolveClash(second, false), true);
  assert.equal(run.stars, 4);
});

test('ดาวใหม่ในสนามเติมจากศูนย์ได้และจบรอบแล้วรับผลปะทะเดิมไม่ได้', () => {
  const run = new WeeklyAdventure(WEEKS[0]);
  for (let i = 0; i < 5; i++) run.stars++;
  const ticket = run.beginClash();
  assert.equal(run.stars, 0);
  run.finish('quit');
  assert.equal(run.resolveClash(ticket, false), false);
  assert.equal(run.beginClash(), null);
  assert.equal(run.stars, 0);
});
