// tools/measure-cat-box.mjs
// ─────────────────────────────────────────────────────────────
// "กรอบพอดีตัว" ของน้องในปราสาท (src/town/cat-box.js): วัดจากภาพจริง + ตรวจว่าไม่มีอะไรหลุดกรอบ
//   node tools/measure-cat-box.mjs                   ตรวจทุกชุด ทุกท่า ทั้งสองทิศ (เราและเพื่อน)
//   node tools/measure-cat-box.mjs sweet,princess    ตรวจเฉพาะชุด
//   node tools/measure-cat-box.mjs --measure sweet   วัด แล้วพิมพ์บรรทัดสำหรับตาราง BOX
// ชุดใหม่ หรือวาดชุดเดิมให้ใหญ่ขึ้น: --measure → แก้ตาราง → ตรวจซ้ำ
//   (ชุดที่ไม่มีในตารางไม่พัง: ทำแสงทั้งผืน ภาพถูกต้อง แค่ช้ากว่า)
// ใช้ Chrome หรือ Edge แบบไม่มีหน้าต่าง โปรไฟล์ใหม่ ไม่ล็อกอิน บล็อกฐานข้อมูลจริง · ชุดละราว 1–2 นาที
// ─────────────────────────────────────────────────────────────
import { existsSync } from 'node:fs';

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
if (!process.env.CHROME && !existsSync('C:/Program Files/Google/Chrome/Application/chrome.exe') && existsSync(EDGE)) process.env.CHROME = EDGE;
const { launch, prepare, assertNoSession, sleep } = await import('./perf/lib/cdp.mjs');
const { startServer } = await import('./perf/lib/server.mjs');

const args = process.argv.slice(2), MEASURE = args.includes('--measure'), pick = args.find((a) => !a.startsWith('--'));
const FAINT = 2;   // ปลายแสงฟุ้งที่จางกว่านี้ (จาก 255) ตามองไม่เห็น ไม่นับเป็นเนื้อภาพ
const CATS = ['orange', 'grey'];   // ตัวโมจิ + ตัววาดแบบเดิม (พันธุ์อื่นไม่ใหญ่กว่าสองตัวนี้)

// ── ตัวแทรก (เฉพาะในเบราว์เซอร์ทดสอบ ไม่แตะไฟล์เกม) ──
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('โค้ดเกมเปลี่ยนไป ไม่เจอจุดแทรก: ' + a.slice(0, 70)); return s.replace(a, () => b); };
const SEE = 'window.__box?.(O, W, H, snug(), at, m, dx0, dy0);';
const PATCH = {
  '/src/town/sun-light.js': (s) => swap(swap(s, 'if (B || g.canvas !== O) return;', 'if (B || g.canvas !== O) return; ' + SEE),
    'finally { CAT_LIGHT.L = CAT_LIGHT.onHead = CAT_LIGHT.g = null; }', 'finally { CAT_LIGHT.L = CAT_LIGHT.onHead = CAT_LIGHT.g = null; } ' + SEE),
  // วาดแค่ตัวน้อง ไม่วาดฉาก
  '/src/town/main.js': (s) => swap(swap(s, '  back(ctx, camX, vw, tick);\n  world(ctx, camX, vw, tick);', '  if (window.__catOnly) ctx.clearRect(0, 0, vw, H); else { back(ctx, camX, vw, tick); world(ctx, camX, vw, tick); }'),
    'function sceneLightFx() {', 'function sceneLightFx() { if (window.__catOnly) return;')
    + '\nwindow.__tst = { act: (k) => { act = k == null ? null : k === "tea" ? startAct("tea") : startAct("snack", SNACKS[+k]); return 1; }, startAct, snacks: SNACKS, peers, cat, use, places: () => WD.places, get tick() { return tick; } };\n',
  ...(MEASURE ? { '/src/render/cat2.js': (s) => swap(s, 'export function drawTrail(', 'export function drawTrail() {}\nfunction drawTrail0(') } : {}),   // ของโปรยคิดกรอบแยก (ตำแหน่งจริงของแต่ละเม็ด)
};
/** รันในหน้าเกมก่อนโค้ดเกม: คุมเฟรมเอง + ดูพิกเซลของผืนตัวน้อง */
function inject(measure, faint) {
  const raf = window.requestAnimationFrame.bind(window);
  let Q = [], ice = false, T = 0, U = null, lab = '';
  window.requestAnimationFrame = (f) => { if (ice) { Q.push(f); return 0; } return raf(f); };
  const look = (O, W, H, q, at, m, dx0, dy0) => {
    U.n++;
    const full = q.w >= W && q.h >= H;
    if (!measure && full) { U.full[lab] = (U.full[lab] || 0) + 1; return; }
    const d = O.getContext('2d').getImageData(0, 0, W, H).data, x1 = q.x + q.w, y1 = q.y + q.h, e = [1e9, 1e9, -1e9, -1e9];
    let bad = 0, top = 0;
    for (let y = 0, i = 3; y < H; y++) {
      const row = !measure && y >= q.y && y < y1;
      for (let x = 0; x < W; x++, i += 4) {
        if (row && x === q.x) { x = x1 - 1; i += (q.w - 1) * 4; continue; }   // ในกรอบ = ไม่ต้องดู
        if (d[i] > faint) { bad++; if (d[i] > top) top = d[i]; if (x < e[0]) e[0] = x; if (y < e[1]) e[1] = y; if (x + 1 > e[2]) e[2] = x + 1; if (y + 1 > e[3]) e[3] = y + 1; }
      }
    }
    if (!bad) return;
    const s = at.tall / 60, f = at.feet ?? at.floor, b = (U.bad[lab] ||= { n: 0, px: 0, a: 0, e: [1e9, 1e9, -1e9, -1e9] });
    const v = [(e[0] + dx0 - m.e) / m.a - at.x, (e[1] + dy0 - m.f) / m.d - f, (e[2] + dx0 - m.e) / m.a - at.x, (e[3] + dy0 - m.f) / m.d - f].map((z) => z / s);
    b.n++; b.px = Math.max(b.px, bad); b.a = Math.max(b.a, top); b.e = [Math.min(b.e[0], v[0]), Math.min(b.e[1], v[1]), Math.max(b.e[2], v[2]), Math.max(b.e[3], v[3])];
  };
  window.__lab = (s) => { lab = s; return 1; };
  window.__ice = (on) => { ice = on; if (!on) Q.splice(0).forEach((f) => raf(f)); return 1; };
  window.__zero = () => { U = { n: 0, full: {}, bad: {} }; return 1; };
  window.__res = () => JSON.stringify(U);
  window.__run = (k, every) => {
    T = Math.max(T, performance.now());
    for (let i = 0; i < k; i++) { window.__box = every && i % every === 0 ? look : null; const q = Q; Q = []; T += 17; for (const f of q) f(T); }
    window.__box = null; return 1;
  };
}

const server = await startServer({ port: +(process.env.PORT || 5196) }), B = await launch({ gpu: false }), c = B.cdp;
let failed = '';
try {
  const { logs } = await prepare(c);
  await c.send('Fetch.enable', { patterns: Object.keys(PATCH).map((p) => ({ urlPattern: '*' + p + '*', requestStage: 'Response' })) });
  c.on('Fetch.requestPaused', async (p) => {
    try {
      const r = await c.send('Fetch.getResponseBody', { requestId: p.requestId }), s = (r.base64Encoded ? Buffer.from(r.body, 'base64').toString('utf8') : r.body).replace(/\r\n/g, '\n');
      await c.send('Fetch.fulfillRequest', { requestId: p.requestId, responseCode: 200, responseHeaders: [{ name: 'content-type', value: 'text/javascript' }], body: Buffer.from(PATCH[new URL(p.request.url).pathname](s), 'utf8').toString('base64') });
    } catch (e) { failed ||= e.message; await c.send('Fetch.continueRequest', { requestId: p.requestId }).catch(() => {}); }
  });
  await c.send('Page.addScriptToEvaluateOnNewDocument', { source: `(${inject})(${MEASURE}, ${FAINT});` });
  await c.send('Emulation.setDeviceMetricsOverride', { width: 500, height: 390, deviceScaleFactor: 1, mobile: false });
  const ev = (s) => c.evaluate(s);
  await c.send('Page.navigate', { url: server.url + 'town.html?demo&spot=lounge&hour=15' });
  for (let i = 0; i < 200 && !failed; i++) { await sleep(150); if (await ev('!!window.__tst').catch(() => 0)) break; }
  if (failed) throw new Error(failed);
  await assertNoSession(c);
  await sleep(3500);
  await ev(`Promise.all([import('/src/town/emotes.js'), import('/src/outfits.js'), import('/src/town/cat-box.js')]).then(([e, o, b]) => { window.__em = e; window.__of = o; window.__cb = b; return 1; })`);

  const all = JSON.parse(await ev('JSON.stringify(window.__cb.BOX_OUTFITS)')), list = pick ? pick.split(',') : all;
  const wear = (tab, id) => ev(`(() => { document.querySelector('[data-tab="${tab}"]')?.click(); const b = document.createElement('button'); b.className = 'ward'; b.dataset.id = '${id}'; document.getElementById('wardGrid').append(b); b.click(); b.remove(); return 1; })()`);
  const key = (t, k) => ev(`dispatchEvent(new KeyboardEvent('${t}', { code: '${k}', key: '${k}' })); 1`), run = (n, every = 2) => ev(`window.__run(${n}, ${every})`);
  // ป้ายช่วง = "<ท่าในตาราง>|<บอกคน>" — โหมดวัดรวมตามท่าในตาราง
  const step = (how, text) => ev(`window.__lab(${JSON.stringify(how + '|' + text)})`);
  const HOLDS = ['sit', 'loaf', 'groom', 'yawn'], MOVES = ['wave', 'heart', 'scratch', 'curl', 'float'];
  const press = async (k, n = 3) => { await key('keydown', k); await run(n, 1); await key('keyup', k); };

  for (const [n, o] of list.entries()) {
    const box = {};
    for (const cat of CATS) {
      const t0 = Date.now(), outfit = `window.__of.outfitById('${o}')`, emote = (id) => ev(`(window.__em.startEmote('${id}', ${outfit}, window.__tst.tick), 1)`), relax = async () => { await ev('(window.__em.stopEmote(false), 1)'); await run(26); };
      await wear('cat', 'try:' + cat); await sleep(400); await wear('outfit', o); await sleep(o === 'none' ? 400 : 2600);   // รอภาพชุดโหลด
      await ev('window.__tp(900); window.__tst.cat.sit = null; window.__zero(); window.__catOnly = 1; window.__ice(true)'); await sleep(60);
      for (const d of MEASURE ? ['ArrowRight'] : ['ArrowRight', 'ArrowLeft']) {
        const right = d === 'ArrowRight', side = right ? 'หันขวา' : 'หันซ้าย', back = right ? 'ArrowLeft' : 'ArrowRight';
        await step('run', 'วิ่ง ' + side); await key('keydown', d); await run(60);
        await step('run', 'กระโดดสองชั้น ' + side); await press('Space'); await run(14); await press('Space'); await run(56);
        await step('run', 'หยุด ' + side); await key('keyup', d); await run(40);
        await step('stand', 'ยืน ' + side); await run(MEASURE ? 700 : right ? 160 : 40, MEASURE ? 7 : 3);
        for (const e of right ? HOLDS : ['loaf']) { await step('pose', `ท่า ${e} ${side}`); await emote(e); await run(right ? 300 : 60, 3); await relax(); }
        for (const e of right ? MOVES : ['heart', 'float']) {   // จนจบท่าเอง
          await step('pose', `ท่า ${e} ${side}`); await emote(e);
          for (let i = 0; i < 12 && await ev('!!window.__em.emoteId()'); i++) await run(25, 3);
          await run(6, 1);
        }
        for (const a of right ? ['tea', ...(o === 'none' ? [0, 1, 2, 3, 4, 5, 6] : [n % 7])] : [1]) {   // ชา + ขนม (ชุดเปล่าลองครบทุกชิ้น)
          await step('pose', `${a === 'tea' ? 'จิบชา' : 'กินขนม ' + a} ${side}`); await ev(`window.__tst.act('${a}')`); await run(306, 3); await ev('window.__tst.act(null)'); await run(60, 3);
        }
        if (MEASURE) continue;
        await step('pose', 'ท่าประจำชุดแล้วเปลี่ยนท่า ' + side); await emote('act'); await run(50); await emote('wave'); await run(40, 1); await relax();
        await step('run', 'ตัดท่าด้วยการวิ่ง ' + side); await emote('heart'); await run(30, 0); await press(d, 12); await run(20);
        await step('run', 'กลับทิศทันที ' + side); await key('keydown', d); await run(24); await key('keyup', d); await press(back, 24); await run(30);
      }
      if (!MEASURE) {
        for (const id of ['lSofa', 'lChair', 'lCushion']) for (const dir of [1, -1]) {
          const at = `window.__tst.places().find((q) => q.id === '${id}')`;
          await step('pose', `นั่ง ${id} ${dir}`); await ev(`(() => { const t = window.__tst, p = ${at}; window.__tp((p.seats?.[0] ?? p.x + p.w / 2) + ${dir * 30}); t.cat.dir = ${dir}; t.use(p); return 1; })()`); await run(40, 1); await run(90, 3);
          await step('run', `ลุกจาก ${id} ${dir}`); await press(dir > 0 ? 'ArrowLeft' : 'ArrowRight', 26); await run(20); await ev('window.__tst.cat.sit = null; 1');
        }
        // เพื่อนในห้องเดียวกัน (วาดด้วยทางของเพื่อนใน main.js)
        const P = '[...window.__tst.peers.values()][0]', put = (s) => ev(`(() => { const t = window.__tst, q = ${P}; ${s}; return 1; })()`);
        await ev(`window.__tst.peers.clear(); window.__tp(1300); window.__addPeer(-120, { skin: '${cat}', outfit: '${o}' }); 1`); await step('stand', 'เพื่อนยืน'); await run(20);
        for (const dir of [1, -1]) {
          await step('run', 'เพื่อนวิ่ง ' + dir); await put(`q.dir = ${dir}; q.run = true; q.mv = 1`); await run(40); await put('q.air = true; q.vy = -9; q.on = null'); await run(60); await put('q.mv = 0'); await run(50);
          for (const e of dir > 0 ? ['sit', 'heart', 'float', 'act'] : ['wave']) { await step('pose', `เพื่อนท่า ${e} ${dir}`); await put(`q.emId = '${e}'; q.emT0 = t.tick`); await run(260, 4); await put('q.emId = null'); await run(2, 1); }
          await step('pose', `เพื่อน${dir > 0 ? 'จิบชา' : 'กินขนม'} ${dir}`); await put(`q.act = t.startAct('${dir > 0 ? 'tea' : 'snack'}', t.snacks[2])`); await run(300, 4); await put('q.act = null'); await run(40);
          await step('pose', 'เพื่อนนั่ง ' + dir); await put(`q.sit = t.places().find((p) => p.id === 'lSofa'); q.x = q.sit.seats[0]; window.__tp(q.sit.seats[2])`); await run(40); await put('q.sit = null'); await run(3, 1);
        }
        await ev('window.__tst.peers.clear(); 1');
      }
      const R = JSON.parse(await ev('window.__res()')), bad = Object.entries(R.bad); await ev('window.__catOnly = 0; window.__ice(false)');
      if (!R.n) throw new Error('ไม่มีภาพตัวน้องให้ดูเลย (แสงแบบใหม่ปิดอยู่?)');
      if (MEASURE) for (const [k, b] of bad) { const h = k.split('|')[0], a = box[h]; box[h] = a ? [Math.min(a[0], b.e[0]), Math.min(a[1], b.e[1]), Math.max(a[2], b.e[2]), Math.max(a[3], b.e[3])] : b.e; }
      else {
        console.log(`${bad.length ? '✗' : '✓'} ${(o + ' / ' + cat).padEnd(18)} ดู ${R.n} ภาพ ${bad.length ? '— มีส่วนหลุดกรอบ' : Object.keys(R.full).some((k) => k.startsWith('stand')) ? '— ไม่มีในตาราง (ทำทั้งผืน)' : 'อยู่ในกรอบทั้งหมด'} · ${Math.round((Date.now() - t0) / 1000)} วิ`);
        for (const [k, b] of bad) console.log(`    ${k.split('|')[1]}: ${b.n} ภาพ มากสุด ${b.px} จุด ทึบสุด ${b.a}/255 · ส่วนที่หลุดอยู่ใน [${b.e.map((v) => v.toFixed(1)).join(', ')}]`);
        if (bad.length) process.exitCode = 1;
      }
    }
    if (MEASURE) console.log(`  ${o}: { ${['stand', 'run', 'pose'].map((h) => `${h}: [${box[h].map((v, i) => (i < 2 ? Math.floor(v) : Math.ceil(v))).join(', ')}]`).join(', ')} },`);
  }
  const err = logs.filter((l) => l.level === 'exception');
  if (err.length) { console.log('ข้อผิดพลาดในหน้า:', err[0].text); process.exitCode = 1; }
} finally { await B.close(); await server.close(); }
