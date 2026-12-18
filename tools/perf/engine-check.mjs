// ทดสอบใน Chrome ด้วยเวลาและ input ตายตัว เทียบภาพกับ git โดยไม่สลับ branch
// node tools/perf/engine-check.mjs 4686799 phone
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import { ROOT } from './lib/server.mjs';
import { launch, prepare, emulate, assertNoSession, sleep } from './lib/cdp.mjs';
import { waitFor } from './scenarios.mjs';
import { imgDiff, readPng } from './imgdiff.mjs';

const [, , ref = 'HEAD', device = 'phone'] = process.argv;
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 32 << 20 }).trimEnd();
const base = git('rev-parse', '--verify', '--end-of-options', ref + '^{commit}');
const changed = git('diff', '--name-only', base, '--', 'src').split('\n').filter(Boolean);
assert(changed.length && changed.every(p => p.endsWith('.js')), 'ต้องมีไฟล์ JS เปลี่ยนจากฐานเปรียบเทียบ');
const old = new Map(changed.map(p => [path.resolve(ROOT, p), git('show', base + ':' + p)]));
const parent = path.join(ROOT, 'tools/perf/out');
fs.mkdirSync(parent, { recursive: true });
const out = fs.mkdtempSync(path.join(parent, 'engine-'));
process.env.VITE_SUPABASE_URL = 'http://127.0.0.1:1';
process.env.VITE_SUPABASE_ANON_KEY = 'offline';
process.env.VITE_CASTLE_WS = 'ws://127.0.0.1:1';
const det = fs.readFileSync(path.join(ROOT, 'tools/perf/inject/determinism.js'), 'utf8');
console.log(out);

async function check(before) {
  const served = new Set();
  const server = await createServer({
    // แต่ละรอบใช้โค้ดชุดเดียว ไม่ต้องเฝ้าไฟล์ผลหรือไฟล์ที่กำลัง build บน Windows
    root: ROOT, logLevel: 'error', server: { host: '127.0.0.1', open: false, hmr: false, watch: null, port: 5287, strictPort: true },
    plugins: before ? [{
      name: 'engine-reference', enforce: 'pre',
      load(id) {
        const file = path.normalize(id.split('?')[0]);
        if (old.has(file)) { served.add(file); return old.get(file); }
      },
    }] : [],
  });
  let browser;
  try {
    await server.listen();
    browser = await launch();
    const { cdp } = browser;
    const { logs } = await prepare(cdp);
    await emulate(cdp, device);
    const ev = cdp.evaluate;
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: det });
    const shots = {}, states = [];
    async function open(town) {
      const url = 'http://127.0.0.1:5287/' + (town ? 'town.html?demo&spot=hall' : '');
      await cdp.send('Page.navigate', { url });
      await waitFor(cdp, "document.readyState==='complete' && window." + (town ? '__town' : '__game'), 120000);
      await ev('document.fonts.ready.then(()=>true)');
      await assertNoSession(cdp);
      await sleep(800);
    }
    async function shot(key, selector = '#game') {
      const png = await ev('__det.shot(' + JSON.stringify(selector) + ')');
      const file = path.join(out, (before ? 'base-' : 'new-') + key + '.png');
      fs.writeFileSync(file, Buffer.from(png.split(',')[1], 'base64'));
      shots[key] = file;
    }
    async function step(n) {
      const r = await ev('__det.step(' + n + ')');
      assert.equal(r.errors, 0, JSON.stringify(await ev('__det.errors')));
    }
    await open(false);
    await ev("document.getElementById('titlePanel').classList.add('hidden'); document.getElementById('homeBtn').click(); true", { gesture: true });
    await step(3);
    await shot('home');
    await ev("document.getElementById('stageGo').click();document.getElementById('introPanel').dispatchEvent(new Event('pointerdown'));true", { gesture: true });
    for (const [n, input] of [[3, ''], [9, 'keydown'], [18, 'keyup'], [30, '']]) {
      if (input) await ev("window.dispatchEvent(new KeyboardEvent('" + input + "',{code:'ArrowUp',key:'ArrowUp'}))");
      await step(n);
      const state = await ev('(()=>{const g=__game,p=g.player;return [g.state,g.distance,g.score,g.camera,p.y,p.vy,g.hp,g.lives]})()');
      assert.equal(state[0], 1);
      states.push(state);
      await shot('run' + states.length);
    }
    const gates = await ev(`(async()=>{
      const {GATE_LIST,gateMarks}=await import('/src/gates.js');
      const {gateViewAt}=await import('/src/gate-run.js');
      const {warmGateArt,drawGateBack,drawGateFront}=await import('/src/render/gates/index.js');
      const cv=document.createElement('canvas');cv.width=960;cv.height=420;cv.id='gateCheck';cv.hidden=true;document.body.append(cv);
      const g=cv.getContext('2d');
      const defs=GATE_LIST.filter(d=>['beach','cavern','snowstorm','space'].includes(d.art));
      window.gateShot=(i)=>{
        const def=defs[i],m=gateMarks(def,0),cam=m.doorIn-350;
        const view=gateViewAt(m,cam,120,cam+200);
        g.clearRect(0,0,960,420);g.save();drawGateBack(g,def,view);drawGateFront(g,def,view);g.restore();
      };
      let made=0;const create=document.createElement;
      document.createElement=function(tag,...args){if(tag==='canvas')made++;return create.call(this,tag,...args)};
      function warm(s){made=0;for(const d of defs)warmGateArt(d,s);return made}
      try {warm(1);return {art:defs.map(d=>d.art),same:warm(1),resize:warm(2),repeat:warm(2),back:warm(1)}}finally{document.createElement=create}
    })()`);
    assert.equal(new Set(gates.art).size, 4);
    for (const [i, art] of gates.art.entries()) {
      await ev('gateShot(' + i + ')');
      await shot(art, '#gateCheck');
    }
    const particles = process.argv.includes('--particles')
      ? await (await import('./particle-check.mjs')).checkParticles(cdp, shot, before)
      : null;
    // จำลองผู้เล่นหน้าตัวเรา หลังตัวเรา นอกจอ และอีกชั้น โดยไม่เรียก Worker
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', { source: `
      window.WebSocket = class {
        constructor() {
          this.readyState = 1;
          queueMicrotask(() => this.onopen?.());
        }
        send(raw) {
          if (raw === 'ping') return;
          const hi = JSON.parse(raw);
          if (hi.t !== 'hi') return;
          window.showPeers = () => {
            const peers = ['a', 'z', 'far', 'other'].map((id, i) => ({
              ...hi, name: id, id, x: hi.x + [-35, 38, 3000, 5][i], w: i === 3 ? 'roof' : hi.w
            }));
            this.onmessage({data: JSON.stringify({t:'welcome', id:'m', peers})});
          };
        }
        close() {}
      };
    ` });
    await open(true);
    assert.notEqual(await ev('__town.wallet.mode'), 'server');
    await step(4);
    await shot('hall', '#town');
    await ev("window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight',key:'ArrowRight'}))");
    await step(8);
    await shot('walk', '#town');
    const town = await ev('[__town.cat.x,__town.cat.y,__town.cat.P.runPhase]');
    assert(town[2] > 0);
    await ev('showPeers()');
    await step(3);
    await shot('peers', '#town');
    if (!before) {
      // เวลา rAF แรกเก่ากว่า last ราว 50 ms ตามกรณีที่ทำให้เมืองหยุดวาด
      await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
        source: 'performance.now = () => __det.now() + 1000 / 15;',
      });
      await open(true);
      await step(6);
      assert.deepEqual(await ev('[__town.cat.vx, __town.cat.P.runPhase, __town.cat.moving]'), [0, 0, false]);
      await ev("window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowRight',key:'ArrowRight'}))");
      await step(4);
      assert(await ev('__town.cat.P.runPhase > 0'), 'ต้องเดินต่อได้หลังเฟรมแรก');
    }
    assert.deepEqual(logs.filter(l => l.level === 'exception'), []);
    if (before) assert.deepEqual(served, new Set(old.keys()));
    return { shots, states, gates, town, particles };
  } finally {
    try { await browser?.close(); } finally { await server.close(); }
  }
}

const a = await check(true), b = await check(false);
// ภาพวิ่งหลังเปลี่ยนเงา PHASE 6 เทียบ RGBA ทั้งภาพ ไม่ยกเว้นพื้นที่ใต้เท้า
const fixtures = JSON.parse(fs.readFileSync(new URL('./run-reference.json', import.meta.url), 'utf8'));
const run = fixtures.base === base && fixtures[device];
const gitDiffs = Object.fromEntries(Object.keys(a.shots).map(k => [k, imgDiff(a.shots[k], b.shots[k])]));
const diffs = { ...gitDiffs };
if (run) {
  for (const [key, expected] of Object.entries(run.sha256)) {
    const { w, h, data } = readPng(b.shots[key]);
    const hash = createHash('sha256').update(data).digest('hex');
    const same = w === run.width && h === run.height && hash === expected;
    diffs[key] = { reference: 'phase6', same, pass: same, w, h, hash, expected };
  }
}
const result = { base, device, changed, a, b, diffs, gitDiffs };
fs.writeFileSync(path.join(out, 'results.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({ diffs, before: a.gates, after: b.gates }));
assert.deepEqual(a.states, b.states);
assert.deepEqual(a.town, b.town);
if (a.particles) {
  assert.deepEqual(a.particles.run, b.particles.run);
  assert.deepEqual(a.particles.trails, b.particles.trails);
  assert.deepEqual(a.particles.bursts.map(r=>r.count),b.particles.bursts.map(r=>r.count));
}
assert.equal(b.gates.repeat, 0);
assert.equal(b.gates.same, 0);
assert(b.gates.resize > 0 && b.gates.back > 0);
assert(Object.values(diffs).every(d => d.same));
