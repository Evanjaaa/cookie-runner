// ด่าน 1: node tools/bake-weekly-bg.mjs [vale|meadow|tree|clump|wood|marks]  (ไม่ใส่ = ทั้งหมดของด่าน 1)
// ด่าน 2: node tools/bake-weekly-bg.mjs jungle [deep|woods|floor|trees|roof|vines|under|springs]
// ด่าน 3: node tools/bake-weekly-bg.mjs river [peaks|cliffs|water|banks|isles|shore|boughs|near|spray|bank]  (near กับ spray = น้ำหน้าเวที tools/weekly-bg/water.js · bank = ริมตลิ่ง paintBank ใน tools/weekly-bg/ground.js)
// ด่าน 4: node tools/bake-weekly-bg.mjs valley [sky|peaks|castle|cliffs|mist|terrace|ruins|trees|brush|gate|post]  (post = ป้อมประตูกับป้อมยามของเจ้ากล้วยยาม tools/weekly-bg/keep.js)
// ด่าน 5: node tools/bake-weekly-bg.mjs throne [night-castle|dawn-sky|…]  (night / dawn × sky far castle yard props)
// กรอบสรุปผลด่าน: node tools/bake-weekly-bg.mjs board [board|leaf|banana|chip|plate|cloud|sprout]  → src/render/journey/board-*.webp
// พื้นที่วิ่งด่าน 1–5: node tools/bake-weekly-bg.mjs ground [banana|jungle|river|valley|night|dawn] [tile|deep|cap|tuft|rim|mound]  → src/render/ground/*.webp
// เปลี่ยนด่าน: node tools/bake-weekly-bg.mjs journey [leaves|vines|stone]  → src/render/journey/wall-*.webp
// อบฉากไกลของผจญภัยรายสัปดาห์ จากต้นฉบับ tools/weekly-bg/*.js → src/render/banana/*.webp src/render/jungle/*.webp src/render/river/*.webp หรือ src/render/valley/*.webp (เฉพาะไฟล์ชุดนี้ ไม่แตะภาพอื่น)
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { launch, prepare } from './perf/lib/cdp.mjs';
import { startServer, ROOT } from './perf/lib/server.mjs';

const jungle = process.argv[2] === 'jungle', river = process.argv[2] === 'river', valley = process.argv[2] === 'valley', throne = process.argv[2] === 'throne', journey = process.argv[2] === 'journey', board = process.argv[2] === 'board', ground = process.argv[2] === 'ground', only = process.argv[jungle || river || valley || throne || journey || board || ground ? 3 : 2] || '', OUT = path.join(ROOT, 'src/render', jungle ? 'jungle' : river ? 'river' : valley ? 'valley' : throne ? 'throne' : journey || board ? 'journey' : ground ? 'ground' : 'banana'); mkdirSync(OUT, { recursive: true });
const srv = await startServer({ port: +process.env.BAKE_PORT || 5198 }), ch = await launch({ gpu: !!process.env.GPU });
let code = 0;
try {
  await prepare(ch.cdp);
  await ch.cdp.send('Page.navigate', { url: srv.url + 'tools/level-bg/blank.html' });
  await new Promise((r) => setTimeout(r, 800));
  const list = await ch.cdp.evaluate(ground ? `(async()=>{
    const { THEMES, paintTile, paintCap, paintRim, paintTufts, paintMound } = await import('/tools/weekly-bg/ground.js'), { MOUND } = await import('/src/render/grass-mound.js'), G = await import('/src/render/weekly-ground.js'), out = [];
    const part = '${process.argv[4] || ''}', want = (p) => !part || part === p, save = (name, cv, q) => out.push([name, cv.width, cv.height, cv.toDataURL('image/webp', q).split(',')[1]]), cut = (cv, y, h) => { const o = document.createElement('canvas'); o.width = cv.width; o.height = Math.round(h); o.getContext('2d').drawImage(cv, 0, -Math.round(y)); return o; };
    for (const k in THEMES) { if ('${only}' && '${only}' !== k) continue; if (want('tile')) save(k, cut(paintTile(k, G.Q, G.UP + G.LOW), 0, (G.UP + G.LOW) * G.Q), 0.88); if (want('deep')) save(k + '-deep', cut(paintTile(k, G.DQ), (G.UP + G.LOW) * G.DQ, G.DEEP * G.DQ), 0.84); if (!THEMES[k].castle) { if (!THEMES[k].basin && want('cap')) save(k + '-cap', paintCap(k, G.CAP.Q), 0.9); if (want('tuft')) save(k + '-tuft', paintTufts(k, G.TUFT.Q), 0.9); if (want('mound')) save(k + '-mound', paintMound(k, MOUND.Q), 0.86); if (!THEMES[k].basin && want('rim')) save(k + '-rim', paintRim(k, G.RIM.Q), 0.86); } }
    return out; })()` : board ? `(async()=>{
    const { paintPart } = await import('/tools/weekly-bg/board.js'), out = [];
    for (const k of ['board', 'leaf', 'banana', 'chip', 'plate', 'cloud', 'sprout']) { if ('${only}' && '${only}' !== k) continue; const cv = paintPart(k); out.push(['board-' + k, cv.width, cv.height, cv.toDataURL('image/webp', 0.9).split(',')[1]]); }
    return out; })()` : journey ? `(async()=>{
    const { ART } = await import('/tools/weekly-bg/journey.js'), out = [];
    for (const k in ART) { if ('${only}' && '${only}' !== k) continue; const cv = ART[k](); out.push(['wall-' + k, cv.width, cv.height, cv.toDataURL('image/webp', 0.82).split(',')[1]]); }
    return out; })()` : throne ? `(async()=>{
    const T = await import('/tools/weekly-bg/throne.js'), out = [];
    for (const k of ['night', 'dawn']) for (const [n, q, make] of [['sky', 0.86, T.paintSky], ['far', 0.84, T.paintFar], ['castle', 0.88, T.paintCastle], ['yard', 0.86, T.paintYard], ['props', 0.88, T.paintProps]]) { const id = k + '-' + n; if ('${only}' && !'${only}'.split(',').includes(id)) continue; const cv = make(k); out.push([id, cv.width, cv.height, cv.toDataURL('image/webp', q).split(',')[1]]); }
    return out; })()` : valley ? `(async()=>{
    const V = await import('/tools/weekly-bg/valley.js'), { paintPost } = await import('/tools/weekly-bg/keep.js'), out = [];
    for (const [k, q, make] of [['sky', 0.86, V.paintSky], ['peaks', 0.86, V.paintPeaks], ['castle', 0.9, V.paintCastle], ['cliffs', 0.86, V.paintCliffs], ['mist', 0.82, V.paintMist], ['terrace', 0.86, V.paintTerrace], ['ruins', 0.88, V.paintRuins], ['trees', 0.86, V.paintTrees], ['brush', 0.88, V.paintBrush], ['gate', 0.9, V.paintGate], ['post', 0.9, paintPost]]) { if ('${only}' && !'${only}'.split(',').includes(k)) continue; const cv = make(); out.push([k, cv.width, cv.height, cv.toDataURL('image/webp', q).split(',')[1]]); }
    return out; })()` : river ? `(async()=>{
    const R = await import('/tools/weekly-bg/river.js'), N = await import('/tools/weekly-bg/water.js'), { paintBank } = await import('/tools/weekly-bg/ground.js'), A = await import('/src/render/river-art.js'), out = [];
    for (const [k, q, make] of [['peaks', 0.86, () => R.paintPeaks(A.PEAKS.Q)], ['cliffs', 0.86, R.paintCliffs], ['water', 0.84, () => R.paintWater(A.WATER.Q)], ['banks', 0.86, R.paintBanks], ['isles', 0.88, R.paintIsles], ['shore', 0.88, R.paintShore], ['boughs', 0.88, () => R.paintBoughs(A.BOUGHS.Q)], ['near', 0.84, N.paintNear], ['spray', 0.9, N.paintSpray], ['bank', 0.9, () => paintBank(A.BANK.Q)]]) { if ('${only}' && '${only}' !== k) continue; const cv = make(); out.push([k, cv.width, cv.height, cv.toDataURL('image/webp', q).split(',')[1]]); }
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
