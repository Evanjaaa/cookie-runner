import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const collector = readFileSync(new URL('./inject/collector.js', import.meta.url), 'utf8');

function setup(id) {
  let time = 0, ready;
  const ctx = { getTransform() {}, setTransform() {} };
  const canvas = { id, getContext: () => ctx };
  const window = { setTimeout, setInterval, clearInterval, requestAnimationFrame: cb => cb(time) };
  const document = {
    addEventListener(name, cb) { if (name === 'DOMContentLoaded') ready = cb; },
    getElementById: name => name === id ? canvas : null,
    querySelectorAll: () => [],
  };
  runInNewContext(collector, {
    window, document, performance: { now: () => time },
    Document: class {}, HTMLCanvasElement: class {}, HTMLMediaElement: class {},
  });
  return { window, ctx, ready, p: window.__perf, advance(ms) { time += ms; } };
}

test('กำหนดเกมเดิมซ้ำแล้วจับเวลาเพียงชั้นเดียว', () => {
  const { window, p, ready, advance } = setup('game');
  const game = { update() { advance(2); }, draw() { advance(7); } };
  window.__game = game;
  const draw = game.draw;
  window.__game = game;
  assert.equal(game.draw, draw);
  ready();
  p.start();
  window.requestAnimationFrame(() => { game.update(1); game.draw({}); });
  const result = p.stop();
  assert.equal(result.drawSource, 'game.draw');
  assert.equal(result.updMs.p50, 2);
  assert.equal(result.drawMs.p50, 7);
  assert.equal(result.draws, 1);
});

for (const [id, method] of [['game', 'getTransform'], ['town', 'setTransform']]) {
  test('นับเฟรม ' + id + ' ครั้งเดียวต่อ timestamp และข้ามเฟรมที่ไม่วาด', () => {
    const { window, p, ready, ctx, advance } = setup(id);
    ready();
    p.start();
    const draw = () => ctx[method]();
    draw(); // นอก rAF
    window.requestAnimationFrame(draw);
    window.requestAnimationFrame(draw);
    advance(20);
    window.requestAnimationFrame(() => advance(8));
    advance(92);
    window.requestAnimationFrame(draw);
    advance(1);
    const result = p.stop();
    assert.equal(result.drawSource, id + '.' + method);
    assert.equal(result.gameTiming, false);
    assert.equal(result.frames, 3);
    assert.equal(result.draws, 2);
    assert.equal(result.drawGap.max, 120);
    assert.equal(result.spikes[0].gap, 100);
    assert.equal(result.spikes[0].prevCb, 8);
  });
}
