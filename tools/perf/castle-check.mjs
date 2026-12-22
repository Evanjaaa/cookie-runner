// node tools/perf/castle-check.mjs — สองหน้าเกม ห้องชั่วคราว ไม่ใช้บัญชีจริง
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { createServer } from 'vite';
import { launch, prepare, emulate, assertNoSession } from './lib/cdp.mjs';
import { waitFor } from './scenarios.mjs';

const requireWorker = createRequire(new URL('../../realtime/package.json', import.meta.url));
const { Miniflare, convertV4MiniflareOptions } = requireWorker('miniflare');
const host = '127.0.0.1';
const origin = 'http://127.0.0.1:5289';
const options = {
  host, port: 8795, modules: true, scriptPath: 'realtime/src/index.js',
  compatibilityDate: '2025-10-01', durableObjectsPersist: false,
  durableObjects: { CASTLE: { className: 'CastleRoom', useSQLite: true } },
  outboundService: () => new Response('', { status: 403 }),
};
const worker = new Miniflare(convertV4MiniflareOptions ? convertV4MiniflareOptions(options) : options);

function observe() {
  window.sent = [];
  window.received = 0;
  window.WebSocket = class extends WebSocket {
    constructor(...args) {
      super(...args);
      if (!this.url.includes('/castle?')) return;
      window.socket = this;
      this.addEventListener('message', e => {
        if (e.data !== 'pong' && JSON.parse(e.data).t === 'st') window.received++;
      });
    }
    send(data) {
      if (this === window.socket && data !== 'ping') {
        const m = JSON.parse(data);
        if (m.t === 'st') window.sent.push([window.townTest.tick(), data.length]);
      }
      return super.send(data);
    }
  };
}

async function compare() {
  const a = window.townTest, b = window.B.townTest;
  const p = window.__town.cat;
  const key = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code }));
  const runs = {};
  async function measure(label, count) {
    const start = window.sent.length;
    let dx = 0, dy = 0, phase = 0, air = false;
    for (let i = 0; i < count; i++) {
      const sent = window.sent.length, received = window.B.received;
      b.update(1);
      a.update(1);
      // รอแพ็กเก็ตจริงก่อนก้าวถัดไป แยกความคลาดเคลื่อนของสูตรออกจาก latency
      if (window.sent.length !== sent) {
        for (let n = 0; window.B.received === received; n++) {
          if (n === 300) throw Error('ไม่ได้รับข้อความ ' + label);
          await new Promise(resolve => window.wallTimeout(resolve, 10));
        }
      }
      const q = b.peers.get(a.onlineMe().id);
      dx = Math.max(dx, Math.abs(p.x - q.x - q.ox));
      dy = Math.max(dy, Math.abs(p.y - q.y - q.oy));
      phase = Math.max(phase, Math.abs(p.P.runPhase - q.P.runPhase));
      air ||= q.air;
    }
    runs[label] = { dx, dy, phase, air, messages: window.sent.length - start };
  }
  key('keydown', 'ArrowRight');
  await measure('run', 110);
  key('keyup', 'ArrowRight');
  await measure('stop', 65);
  key('keydown', 'ArrowLeft');
  await measure('left', 45);
  key('keyup', 'ArrowLeft');
  key('keydown', 'ArrowRight');
  await measure('turn', 50);
  key('keyup', 'ArrowRight');
  await measure('release', 45);
  p.target = p.x - 245;
  await measure('tap', 110);
  key('keydown', 'ArrowUp');
  await measure('jump', 65);
  key('keyup', 'ArrowUp');
  await measure('idle', 130);
  return { runs, sent: window.sent };
}

let server, browser;
try {
  await worker.ready;
  Object.assign(process.env, {
    VITE_CASTLE_WS: 'ws://127.0.0.1:8795',
    VITE_SUPABASE_URL: 'http://127.0.0.1:1', VITE_SUPABASE_ANON_KEY: 'offline',
  });
  server = await createServer({
    logLevel: 'error', server: { host, port: 5289, strictPort: true, open: false, watch: null, hmr: false },
    plugins: [{
      name: 'castle-test',
      transform(code, id) {
        if (id.endsWith('/src/town/main.js')) {
          return code + '\nwindow.townTest = { peers, update, onlineMe, tick: () => tick };';
        }
      },
    }],
  });
  await server.listen();
  browser = await launch();
  const { cdp } = browser, ev = cdp.evaluate;
  const { logs } = await prepare(cdp);
  await emulate(cdp, 'phone');
  const clock = fs.readFileSync('tools/perf/inject/determinism.js', 'utf8');
  await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
    source: 'window.wallTimeout=setTimeout.bind(window);' + clock + '\n(' + observe.toString() + ')()',
  });
  await cdp.send('Page.navigate', { url: origin + '/town.html?demo&spot=hall' });
  await waitFor(cdp, 'document.readyState==="complete" && window.townTest', 120000);
  await assertNoSession(cdp);
  await ev('__det.step(4)');
  await waitFor(cdp, '!!townTest.onlineMe()');
  await ev("const f=document.createElement('iframe'); f.width=874; f.height=402; f.src=location.href; document.body.appendChild(f); window.B=f.contentWindow; true");
  await waitFor(cdp, 'B.townTest && B.document.readyState==="complete"', 120000);
  await ev('B.__det.step(4)');
  await waitFor(cdp, 'townTest.peers.size===1 && B.townTest.peers.size===1');
  await ev('B.__det.step(3)');
  await ev('__det.step(3)');
  await waitFor(cdp, 'B.received>0');
  const result = await ev('(' + compare.toString() + ')()');
  console.table(result.runs);
  for (const [label, r] of Object.entries(result.runs)) {
    assert(r.dx < (label === 'tap' ? 2 : 1) && r.dy < 1 && r.phase < 0.1, label);
  }
  assert(result.runs.jump.air);
  assert.equal(result.runs.idle.messages, 0);
  assert.equal(result.runs.run.messages, 2);
  assert.equal(result.runs.stop.messages, 2);
  assert(result.sent.every(([t, size], i, list) => size <= 600 && (!i || t - list[i-1][0] >= 3)));
  await ev("socket.close(4000,'local-test');true");
  await waitFor(cdp, '!townTest.onlineMe() && !townTest.peers.size && !B.townTest.peers.size');
  await ev('__det.step(1,1100)');
  await waitFor(cdp, 'townTest.peers.size===1 && B.townTest.peers.size===1');
  await ev('B.__det.step(2)');
  assert.deepEqual(await ev('[...__det.errors,...B.__det.errors]'), []);
  assert.deepEqual(logs.filter(l => l.level === 'exception'), []);
} finally {
  try { await browser?.close(); } finally {
    try { await server?.close(); } finally { await worker.dispose(); }
  }
}
