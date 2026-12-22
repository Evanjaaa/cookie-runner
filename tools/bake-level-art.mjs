// node tools/bake-level-art.mjs [bed|gift|tube|star|bead] (ไม่ใส่ = ทั้งหมด)
// แปลงแท่นที่นอน / กล่องของขวัญ / หลอดเลเวล / ดาว ของหน้ารางวัลเลเวล จากต้นฉบับ tools/level-art/*.js → public/level/*.webp
// แสงเรืองหลังชิ้นกับเงาใต้ชิ้นไม่อยู่ในภาพ (CSS .lvr-bed / .lvr-gift img วาดให้ — ไฟล์เล็กลงครึ่งหนึ่ง)
// ต้นฉบับเป็น SVG แสงเงาซ้อนหลายชั้น วาดสดบนมือถือหนักกว่าภาพสำเร็จรูปหลายเท่า เกมจึงใช้ภาพ
// ผู้ใช้วาดเองทีหลังได้: วางไฟล์ชื่อเดิม สัดส่วนเดิมทับใน public/level/ ไม่ต้องรันไฟล์นี้อีก (รันแล้วจะทับของที่วางไว้!)
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { launch, prepare } from './perf/lib/cdp.mjs';
import { startServer, ROOT } from './perf/lib/server.mjs';

const only = process.argv[2] || '';
const OUT = path.join(ROOT, 'public/level'); mkdirSync(OUT, { recursive: true });
const srv = await startServer({ port: 5198 });
const ch = await launch();
try {
  await prepare(ch.cdp);
  await ch.cdp.send('Page.navigate', { url: srv.url + 'tools/level-bg/blank.html' });
  await new Promise((r) => setTimeout(r, 800));
  const list = await ch.cdp.evaluate(`(async()=>{ const B = await import('/tools/level-art/beds.js'), G = await import('/tools/level-art/gifts.js'), T = await import('/tools/level-art/tube.js'), R = await import('/src/level-road/tube.js'), A = await import('/src/level-road/art.js');
    window.JOBS = {}; const add = (n, box, svg, k, q) => { JOBS[n] = { box, svg, k, q }; };
    for (const t of Object.keys(B.BEDS)) B.BEDS[t].forEach((_, i) => add('bed-' + t + '-' + i, A.BED_BOX, B.bedSvg(t, i), 1.6, .86));
    for (const g of Object.keys(G.GIFTS)) add('gift-' + g, A.GIFT_BOX, G.giftSvg(g), g.startsWith('big') ? 2.3 : 1.7, .86);   // กล่องใหญ่โชว์ขยาย ×1.32
    add('daily-bed', A.BED_BOX, B.bedOf(...B.DAILY_BED), 1.4, .86);   // หน้าเช็คอินรายวัน
    add('tube-back', R.PATH_BOX, T.tubeBack(), 1.6, .9); add('tube-front', R.PATH_BOX, T.tubeFront(), 1.6, .92);
    add('bead', R.BEAD_BOX, T.bead(), 2, .92); add('star', A.STAR_BOX, T.star(), 2.2, .92);
    return Object.keys(JOBS) })()`);
  let sum = 0;
  for (const n of list) {
    if (only && !n.startsWith(only)) continue;
    const r = await ch.cdp.evaluate(`(async()=>{ const { box, svg, k, q } = JOBS['${n}'], im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(svg.replace('<svg ', '<svg width="' + box[2] * k + '" height="' + box[3] * k + '" ')); await im.decode();
      const c = document.createElement('canvas'); c.width = Math.round(box[2] * k); c.height = Math.round(box[3] * k); const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height);
      // ความโปร่งปัดเป็นขั้นละ 5/255 (ตาไม่เห็น) ไฟล์เล็กลงราวหนึ่งในห้า
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data; for (let i = 3; i < p.length; i += 4) if (p[i] < 255) p[i] = p[i] < 3 ? 0 : Math.round(p[i] / 5) * 5; x.putImageData(d, 0, 0);
      return { w: c.width, h: c.height, d: c.toDataURL('image/webp', q).split(',')[1] }; })()`, { timeout: 60000 });
    const b = Buffer.from(r.d, 'base64'); writeFileSync(path.join(OUT, n + '.webp'), b); sum += b.length;
    console.log(`${n}.webp  ${r.w}×${r.h}  ${(b.length / 1024).toFixed(1)} KB`);
  }
  console.log('รวม', (sum / 1024).toFixed(0), 'KB');
} finally { await ch.close(); await srv.close(); }
process.exit(0);
