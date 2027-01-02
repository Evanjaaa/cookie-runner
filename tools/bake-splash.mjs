// node tools/bake-splash.mjs [run|land]   (ไม่ใส่ = ทั้งสอง · SRV=http://localhost:5181/ = ใช้ dev server ที่เปิดอยู่แล้ว)
// อบน้องวิ่งบนหน้าโหลด (src/splash.html) จากตัววาดท่าวิ่งของเกม → public/ui/load-run-<ชื่อ>.webp
//   แถบภาพ N เฟรมต่อกันแนวนอน = หนึ่งรอบก้าวพอดี (หน้าโหลดเลื่อนแถบทีละช่องด้วย transform + steps — ไม่ค้างตอนเครื่องกำลังอ่านโค้ดเกม)
//   แก้ท่าวิ่ง/สีน้องในเกมแล้วอยากให้หน้าโหลดตาม = รันไฟล์นี้ซ้ำ
// + เมืองแมวกับปราสาทของเกมจริงในหมอกไกล ๆ → public/ui/load-land.webp (โผล่พ้นชั้นเมฆ ฐานจึงจางหายได้)
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { launch, prepare } from './perf/lib/cdp.mjs';
import { startServer, ROOT } from './perf/lib/server.mjs';

const only = process.argv[2] || '';
const N = 12, H = 264, Q = 0.86;   // เฟรม · ความสูงช่อง (พิกเซล) · คุณภาพ webp
const OUT = path.join(ROOT, 'public/ui'); mkdirSync(OUT, { recursive: true });
const srv = process.env.SRV ? { url: process.env.SRV, close: async () => {} } : await startServer({ port: 5197 });
const ch = await launch({ gpu: true });
let code = 0;
try {
  await prepare(ch.cdp);
  await ch.cdp.send('Page.navigate', { url: srv.url + 'tools/level-bg/blank.html' });
  await new Promise((r) => setTimeout(r, 800));
  if (!only || only === 'land') {
    const [w, h, d] = await ch.cdp.evaluate(`(async()=>{
      const [T, K] = await Promise.all([import('/src/town/world.js'), import('/src/town/castle.js')]);
      const W = 2400, H = 430, Z = 2, B = 400;   // วาดละเอียดสองเท่าแล้วย่อ
      const big = document.createElement('canvas'); big.width = W * Z; big.height = H * Z;
      const c = big.getContext('2d'); c.scale(Z, Z);
      const tree = (x, r, col) => { const g = c.createRadialGradient(x - r * 0.3, B - r * 1.9, r * 0.1, x, B - r * 1.5, r * 1.25); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]); c.fillStyle = '#C9A8C8'; c.fillRect(x - r * 0.08, B - r * 0.9, r * 0.16, r); c.fillStyle = g; for (const [dx, dy, k] of [[-0.55, -1.15, 0.62], [0.55, -1.15, 0.62], [0, -1.75, 0.78], [0, -1.1, 0.7]]) { c.beginPath(); c.arc(x + dx * r, B + dy * r, k * r, 0, 7); c.fill(); } };
      const PINK = ['#FFE3F1', '#F3A9CF'], MINT = ['#E4FBEF', '#A5DDCB'], LILAC = ['#F2E6FF', '#C3A6EA'];
      // แถวหลัง: พุ่มไม้พาสเทล
      for (const [x, r, k] of [[60, 60, 0], [190, 44, 1], [330, 66, 2], [505, 52, 0], [690, 60, 1], [930, 70, 2], [1075, 50, 0], [1210, 62, 1], [1330, 48, 2], [1940, 66, 0], [2070, 50, 1], [2200, 68, 2], [2330, 52, 0]]) tree(x, r, [PINK, MINT, LILAC][k]);
      // เมืองฝั่งซ้าย · ปราสาทฝั่งขวา (กลางภาพเว้นโปร่งไว้ให้ป้ายชื่อเกม)
      for (const [id, x, s] of [['toy', 250, 0.72], ['care', 520, 0.86], ['food', 820, 0.92], ['exchange', 2140, 0.78]]) for (let k = 0; k < 2; k++) T.drawShopAt(c, id, x, B, s, 0, false);
      K.drawCastleAt(c, 1610, B, 1.06, 0, 'body');
      for (const [x, s] of [[660, 0.7], [1010, 0.72], [1290, 0.7], [1960, 0.7]]) T.drawTownPieceAt(c, 'lamp', x, B, s);
      await new Promise((r) => setTimeout(r, 1500));
      for (const [id, x, s] of [['toy', 250, 0.72], ['care', 520, 0.86], ['food', 820, 0.92], ['exchange', 2140, 0.78]]) T.drawShopAt(c, id, x, B, s, 0, false);
      // หมอก: ทาสีฟ้าลาเวนเดอร์ทับเฉพาะพิกเซลที่มีภาพ ยิ่งต่ำยิ่งจม
      c.globalCompositeOperation = 'source-atop';
      const f = c.createLinearGradient(0, 40, 0, B); f.addColorStop(0, 'rgba(226,214,255,.38)'); f.addColorStop(0.55, 'rgba(240,214,250,.52)'); f.addColorStop(1, 'rgba(250,222,244,.82)');
      c.fillStyle = f; c.fillRect(0, 0, W, H);
      const o = document.createElement('canvas'); o.width = W; o.height = H; const q = o.getContext('2d'); q.imageSmoothingQuality = 'high'; q.filter = 'blur(.7px)'; q.drawImage(big, 0, 0, W, H);
      // ฐานจางหาย (อยู่หลังเมฆ)
      q.filter = 'none'; q.globalCompositeOperation = 'destination-in'; const e = q.createLinearGradient(0, B - 60, 0, B + 4); e.addColorStop(0, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = e; q.fillRect(0, 0, W, H);
      return [W, H, o.toDataURL('image/webp', 0.8).split(',')[1]]; })()`, { timeout: 60000 });
    const b = Buffer.from(d, 'base64'); writeFileSync(path.join(OUT, 'load-land.webp'), b);
    console.log(`load-land.webp  ${w}×${h} · ${(b.length / 1024).toFixed(0)} KB`);
  }
  const out = only === 'land' ? [] : await ch.cdp.evaluate(`(async()=>{
    const [R, C, S] = await Promise.all([import('/src/render/cat2-run.js'), import('/src/render/cat2.js'), import('/src/skins.js')]);
    const N = ${N}, H = ${H}, RUN4 = 3.06, res = [];
    for (const [id, name] of [['orange', 'orange'], ['pearl', 'white']]) {
      const skin = { ...C.mojiSkin(S.skinById(id)), outfit: null };
      // วิ่งจริงหลายรอบให้ค่าที่กรองนุ่ม (หู หาง หัวโยก) เข้าที่ก่อน แล้วเก็บหนึ่งรอบเต็ม (4 จังหวะ)
      const A = R.createRunAnim(), P = { onGround: true, jumps: 0, vy: 0, runPhase: 0, squash: 0, sliding: false, y: 0, fainting: false }, per = 36, step = RUN4 * 4 / per, K = 3;
      const big = document.createElement('canvas'); big.width = 900; big.height = 900;
      const g = big.getContext('2d', { willReadFrequently: true }), shots = [];
      let x0 = 9e9, y0 = 9e9, x1 = 0, y1 = 0;
      for (let i = 0; i < per * 6; i++) {
        P.runPhase += step;
        const r = R.stepRunAnim(A, P, { catId: skin.id, speed: 0, scale: K, dt: 1 });
        const k = i - per * 5;
        if (i < per * 2 || (k < 0 && i > per * 2 + 2) || (k >= 0 && k % (per / N))) continue;   // รอบแรก ๆ วาดเผื่อภาพชิ้นส่วนโหลด
        for (let w = 0; w < (k < 0 ? 1 : 1); w++) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 900, 900); R.drawCat2Run(g, 430, 760, K, skin, i, { ...r, parts: null, ribbon: null }); }
        if (k < 0) { await new Promise((q) => setTimeout(q, 600)); continue; }
        const d = g.getImageData(0, 0, 900, 900).data;
        for (let y = 0; y < 900; y += 1) for (let x = 0; x < 900; x += 1) if (d[(y * 900 + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        const c = document.createElement('canvas'); c.width = c.height = 900; c.getContext('2d').drawImage(big, 0, 0); shots.push(c);
      }
      const pad = 6; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
      const w = x1 - x0, h = y1 - y0, z = H / h, W = Math.ceil(w * z), o = document.createElement('canvas'); o.width = W * N; o.height = H;
      const q = o.getContext('2d'); q.imageSmoothingQuality = 'high';
      shots.forEach((c, i) => q.drawImage(c, x0, y0, w, h, i * W + (W - w * z) / 2, 0, w * z, H));
      res.push([name, W, H, shots.length, +((760 - y0) / h).toFixed(4), o.toDataURL('image/webp', ${Q}).split(',')[1]]);
    }
    return res; })()`, { timeout: 60000 });
  for (const [name, W, h, n, feet, d] of out) {
    const b = Buffer.from(d, 'base64'); writeFileSync(path.join(OUT, `load-run-${name}.webp`), b);
    console.log(`load-run-${name}.webp  ช่องละ ${W}×${h} · ${n} เฟรม · เท้าอยู่ที่ ${feet} ของความสูง · ${(b.length / 1024).toFixed(0)} KB`);
  }
} catch (e) { console.error(e); code = 1; }
await Promise.race([Promise.allSettled([ch.close(), srv.close()]), new Promise((r) => setTimeout(r, 3000))]);
process.exit(code);
