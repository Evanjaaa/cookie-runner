// คิดตาข่ายรอยแก้ของชุดบนท่าวิ่ง/กระโดดเก็บเป็นไฟล์ → public/skins/sweet2/mesh.bin (เกมไม่ต้องคิดใหม่ทุกครั้งที่เปิดหน้า)
// รันทุกครั้งหลังจัดชุดใน fit-lab แล้วบันทึก (moji-run-fit.js / moji-run-edit.js เปลี่ยน) — ลืมรัน = เกมยังถูกต้อง แค่เตรียมชุดช้าลง
// ใช้:  เปิด dev server ไว้  แล้ว  node tools/bake-moji-mesh.mjs [http://localhost:5181]
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { launch, prepare, sleep, BLOCKED } from './perf/lib/cdp.mjs';

const ORIGIN = process.argv[2] || 'http://localhost:5181', OUT = new URL('../public/skins/sweet2/mesh.bin', import.meta.url);
const B = await launch({ gpu: true });
try {
  const { cdp } = B;
  await prepare(cdp);
  await cdp.send('Network.setBlockedURLs', { urls: [...BLOCKED, '*mesh.bin*'] });   // ห้ามใช้ไฟล์เก่า ต้องคิดใหม่ทั้งหมด
  await cdp.send('Page.navigate', { url: ORIGIN + '/package.json' });   // หน้าเปล่าต้นทางเดียวกัน
  await sleep(1500);
  const r = await cdp.evaluate(`(async () => {
    const M = await import('/src/render/cat2.js');
    M.MOJI_RUN_OUTFIT.on = M.MOJI_RUN_OUTFIT.baked = true;
    if (!(await M.warmMojiOutfit('sweet', 2.5))) throw new Error('เตรียมชุดไม่สำเร็จ (ต้องมี WebGL2)');
    const b = M.mojiMeshPack();
    let s = '';
    for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
    return btoa(s);
  })()`);
  const raw = Buffer.from(r, 'base64'), gz = gzipSync(raw, { level: 9 });
  writeFileSync(OUT, gz);
  console.log(`mesh.bin ${(gz.length / 1024).toFixed(0)} KB (ก่อนบีบ ${(raw.length / 1024).toFixed(0)} KB)`);
} finally { await B.close(); }
process.exit(0);
