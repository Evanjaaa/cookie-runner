// node tools/bake-level-bg.mjs [ธีม,ธีม]   (ไม่ใส่ = ทุกธีม: room flower cloud rainbow sunset night)
// วาดพื้นหลังหน้ารางวัลเลเวลจาก tools/level-bg/paint.js → public/level/<ธีม>-<ชั้น>.webp
// ชั้น: sky 2400×1130 (ทึบ อยู่นิ่ง) · far / mid / near กว้าง 2400 ต่อซ้าย-ขวาได้ไม่มีรอย เกาะขอบล่างจอ (ความสูงอยู่ใน THEMES ของ paint.js และตาราง BG_H ใน src/level-road/road.js)
// ผู้ใช้วาดเองทีหลังได้: วางไฟล์ชื่อเดิม ขนาดเดิมทับใน public/level/ ไม่ต้องรันไฟล์นี้อีก (รันแล้วจะทับของที่วางไว้!)
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { launch, prepare } from './perf/lib/cdp.mjs';
import { startServer, ROOT } from './perf/lib/server.mjs';

const only = process.argv[2] ? process.argv[2].split(',') : ['room', 'flower', 'cloud', 'rainbow', 'sunset', 'night'];
const OUT = path.join(ROOT, 'public/level'); mkdirSync(OUT, { recursive: true });
const srv = await startServer({ port: 5198 });
const ch = await launch();
try {
  await prepare(ch.cdp);
  await ch.cdp.send('Page.navigate', { url: srv.url + 'tools/level-bg/blank.html' });
  await new Promise((r) => setTimeout(r, 800));
  await ch.cdp.evaluate(`(async()=>{ window.P = await import('/tools/level-bg/paint.js'); const s = await import('/src/render/softbg.js');
    window.soft = (c,w,h) => s.paintSoftSky(c, w, h, 'peach', 7, { near: false }); })()`);
  let sum = 0;
  for (const t of only) for (const l of ['sky', 'far', 'mid', 'near']) {
    const r = await ch.cdp.evaluate(`(()=>{ const c = P.paint('${t}','${l}',1,{softSky:soft}); if (!c) return null; return { w: c.width, h: c.height, d: c.toDataURL('image/webp', ${l === 'sky' ? 0.92 : 0.86}).split(',')[1] }; })()`, { timeout: 120000 });
    if (!r) continue;
    const b = Buffer.from(r.d, 'base64'); writeFileSync(path.join(OUT, `${t}-${l}.webp`), b); sum += b.length;
    console.log(`${t}-${l}.webp  ${r.w}×${r.h}  ${(b.length / 1024).toFixed(0)} KB`);
  }
  console.log('รวม', (sum / 1048576).toFixed(2), 'MB');
} finally { await ch.close(); await srv.close(); }
process.exit(0);
