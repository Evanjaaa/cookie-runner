// ด่าน 1: node tools/bake-weekly-bg.mjs [vale|meadow|tree|clump|wood|marks]  (ไม่ใส่ = ทั้งหมดของด่าน 1)
// ด่าน 2: node tools/bake-weekly-bg.mjs jungle [deep|woods|floor|trees|roof|vines|under|springs]
// ด่าน 3: node tools/bake-weekly-bg.mjs river [peaks|cliffs|water|banks|isles|shore|boughs]
// อบฉากไกลของผจญภัยรายสัปดาห์ จากต้นฉบับ tools/weekly-bg/*.js → src/render/banana/*.webp src/render/jungle/*.webp หรือ src/render/river/*.webp (เฉพาะไฟล์ชุดนี้ ไม่แตะภาพอื่น)
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { launch, prepare } from './perf/lib/cdp.mjs';
import { startServer, ROOT } from './perf/lib/server.mjs';

const jungle = process.argv[2] === 'jungle', river = process.argv[2] === 'river', only = process.argv[jungle || river ? 3 : 2] || '', OUT = path.join(ROOT, 'src/render', jungle ? 'jungle' : river ? 'river' : 'banana'); mkdirSync(OUT, { recursive: true });
const srv = await startServer({ port: 5198 }), ch = await launch({ gpu: !!process.env.GPU });
let code = 0;
try {
  await prepare(ch.cdp);
  await ch.cdp.send('Page.navigate', { url: srv.url + 'tools/level-bg/blank.html' });
  await new Promise((r) => setTimeout(r, 800));
  const list = await ch.cdp.evaluate(river ? `(async()=>{
    const R = await import('/tools/weekly-bg/river.js'), A = await import('/src/render/river-art.js'), out = [];
    for (const [k, q, make] of [['peaks', 0.86, () => R.paintPeaks(A.PEAKS.Q)], ['cliffs', 0.86, R.paintCliffs], ['water', 0.84, () => R.paintWater(A.WATER.Q)], ['banks', 0.86, R.paintBanks], ['isles', 0.88, R.paintIsles], ['shore', 0.88, R.paintShore], ['boughs', 0.88, () => R.paintBoughs(A.BOUGHS.Q)]]) { if ('${only}' && '${only}' !== k) continue; const cv = make(); out.push([k, cv.width, cv.height, cv.toDataURL('image/webp', q).split(',')[1]]); }
    return out; })()` : jungle ? `(async()=>{
    const J = await import('/tools/weekly-bg/jungle.js'), A = await import('/src/render/jungle-art.js'), out = [], want = (k) => !'${only}' || '${only}' === k;
    const save = (name, cv, q = 0.86) => out.push([name, cv.width, cv.height, cv.toDataURL('image/webp', q).split(',')[1]]);
    if (want('deep')) save('deep', J.paintDeep(A.DEEP.Q)); if (want('woods')) for (const k of ['far', 'near']) save('wood-' + k, J.paintWoods(k, A.WOODS.Q), 0.84);
    if (want('floor')) for (const k of ['back', 'front']) save('floor-' + k, J.paintFloor(k, A.FLOOR.Q)); if (want('trees')) for (const k of ['near', 'mid']) save('tree-' + k, J.paintTallTrees(k, 2), 0.84);
    if (want('roof')) save('roof', J.paintRoof(A.ROOF.Q), 0.84); if (want('vines')) save('vines', J.paintVines(2), 0.88); if (want('under')) save('under', J.paintUnder(2), 0.88); if (want('springs')) save('springs', J.paintSprings(2), 0.88);
    return out; })()` : `(async()=>{
    const { VALE, MEADOW, WOOD } = await import('/src/render/banana-vale.js'), out = [], only = '${only}';
    const save = (name, cv, q) => out.push([name, cv.width, cv.height, cv.toDataURL('image/webp', q).split(',')[1]]);
    if (!only || only === 'vale') { const { paintVale } = await import('/tools/weekly-bg/vale.js'), { cv } = paintVale(VALE.Q), w = VALE.SLICE * VALE.Q, lap = VALE.LAP * VALE.Q;
      for (let i = 0; i * VALE.SLICE < VALE.W; i++) { const s = document.createElement('canvas'); s.width = Math.min(w + lap, cv.width - i * w); s.height = cv.height; s.getContext('2d').drawImage(cv, -i * w, 0); save('vale-' + i, s, 0.86); } }
    if (!only || only === 'meadow') { const { paintMeadow } = await import('/tools/weekly-bg/meadow.js'); for (const k of ['back', 'front']) save('meadow-' + k, paintMeadow(k, MEADOW.Q), 0.86); }
    if (!only || only === 'clump') { const { paintClumps } = await import('/tools/weekly-bg/banana-tree.js'); save('clump', paintClumps(MEADOW.Q), 0.88); }
    if (!only || only === 'wood') { const { paintWood } = await import('/tools/weekly-bg/banana-tree.js'); for (const k of ['far', 'near']) save('wood-' + k, paintWood(k, WOOD.Q), 0.84); }
    if (!only || only === 'tree') { const { paintTrees } = await import('/tools/weekly-bg/banana-tree.js'); for (const k of ['near', 'mid']) save('tree-' + k, paintTrees(k, 2), 0.84); }
    if (!only || only === 'marks') { const { paintMarks } = await import('/tools/weekly-bg/homestead.js'); save('marks', paintMarks(2), 0.9); }
    return out; })()`, { timeout: 120000 });
  let sum = 0;
  for (const [name, w, h, d] of list) { const b = Buffer.from(d, 'base64'); writeFileSync(path.join(OUT, name + '.webp'), b); sum += b.length; console.log(`${name}.webp  ${w}×${h}  ${(b.length / 1024).toFixed(1)} KB`); }
  console.log('รวม', (sum / 1024).toFixed(0), 'KB');
} catch (e) { console.error(e); code = 1; }
await Promise.race([Promise.allSettled([ch.close(), srv.close()]), new Promise((r) => setTimeout(r, 3000))]);
process.exit(code);
