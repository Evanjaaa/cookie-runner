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

test('จบด่านแล้วส่งของต่อ · แพ้หรือออกกลางทางได้ของเท่าตอนเข้าด่าน', () => {
  const one = new WeeklyAdventure(WEEKS[0]);
  one.stars = 2; one.items = { 'banana-sample': 1 };
  assert.equal(one.finish('cleared', { lives: 7, score: 900, fish: 30 }), true);
  assert.deepEqual(one.save, { week: 1, index: 1, lives: 7, score: 900, stars: 2, fish: 30, items: { 'banana-sample': 1 } });
  const two = new WeeklyAdventure(WEEKS[0], one.save);
  assert.equal(two.stage.name, WEEKS[0].previewAdventure.stages[1].name);
  two.stars = 6; two.items['banana-sample'] = 3;
  two.finish('lost', { lives: 0, score: 2000 });
  const again = new WeeklyAdventure(WEEKS[0], two.save);
  assert.deepEqual([again.index, again.lives, again.stars, again.score, again.itemCount], [1, 7, 2, 900, 1]);
  const boss = new WeeklyAdventure(WEEKS[0], { ...one.save, index: 4 });
  boss.finish('won', { lives: 3, score: 5000 });
  const fresh = new WeeklyAdventure(WEEKS[0], boss.save);
  assert.deepEqual([fresh.index, fresh.lives, fresh.stars, fresh.score, fresh.itemCount], [0, 9, 0, 0, 0]);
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
