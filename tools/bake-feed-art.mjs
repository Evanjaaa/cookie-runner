// node tools/bake-feed-art.mjs [ชื่อขึ้นต้น] (ไม่ใส่ = ทั้งหมด)
// แปลงฉากครัว + ของบนโต๊ะของหน้าให้อาหาร จากต้นฉบับ tools/feed-art/*.js → public/feed/*.webp
// ผู้ใช้วาดเองทีหลังได้: วางไฟล์ชื่อเดิม ขนาดเท่าเดิมทับใน public/feed/ ไม่ต้องรันไฟล์นี้อีก (รันแล้วจะทับของที่วางไว้!)
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { launch, prepare } from './perf/lib/cdp.mjs';
import { startServer, ROOT } from './perf/lib/server.mjs';

const only = process.argv[2] || '';
const OUT = path.join(ROOT, 'public/feed'); mkdirSync(OUT, { recursive: true });
const srv = await startServer({ port: 5198 });
const ch = await launch();
let code = 0;
try {
  await prepare(ch.cdp);
  await ch.cdp.send('Page.navigate', { url: srv.url + 'tools/level-bg/blank.html' });
  await new Promise((r) => setTimeout(r, 800));
  await ch.cdp.evaluate(`(async()=>{
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Mali:wght@700&display=swap'; document.head.append(l);
    await new Promise((r) => { l.onload = r; setTimeout(r, 5000); }); await document.fonts.load('700 30px Mali', 'เหมียวกรุบกก.123');
    const K = await import('/tools/feed-art/kitchen.js'), I = await import('/tools/feed-art/items.js'), F = await import('/tools/feed-art/fish.js');
    // ชื่อ: [ฟังก์ชัน, ย่อ/ขยาย, คุณภาพ, ชื่อไฟล์ย่อย]
    window.JOBS = {
      kitchen: [() => K.kitchen('day'), .8, .86], lit: [() => ['day', 'dusk', 'night'].map((p) => K.kitchen(p, true)), .8, .86, (i) => ['day', 'dusk', 'night'][i]], suncloth: [K.sunCloth, .25, .9],
      win: [() => ['dusk', 'night'].map((p) => { const s = K.kitchen(p), c = document.createElement('canvas'); c.width = 460; c.height = 440; c.getContext('2d').drawImage(s, -600, -170); return c; }), .8, .88, (i) => ['dusk', 'night'][i]],
      beam: [() => { const c = document.createElement('canvas'); c.width = 3000; c.height = 1250; K.beams(c.getContext('2d'), '#FFFFFF', 1, 34); return c; }, .25, .8],
      table: [I.table, 1, .88], kibbles: [I.kibbles, 1, .92], hint: [I.pawHint, 1, .9],
      bowl: [I.bowls, 1, .9, (i) => (i >> 1) + (i % 2 ? '-front' : '-back')], 'pouch-s': [I.pouchS, 1.1, .9, (i) => ['shut', 'open'][i]], 'pouch-m': [I.pouchM, 1.1, .9, (i) => ['shut', 'open'][i]],
      fish: [F.fishParts, 1, .9, (i) => i], salmon: [F.salmonParts, 1, .9, (i) => i], board: [F.board, 1, .88], knife: [F.knife, 1, .9], bed: [F.beds, 1, .9, (i) => ['fish', 'salmon'][i]],
    }; })()`, { timeout: 60000 });
  let sum = 0;
  for (const n of ['kitchen', 'lit', 'win', 'beam', 'suncloth', 'table', 'kibbles', 'hint', 'bowl', 'pouch-s', 'pouch-m', 'fish', 'salmon', 'board', 'knife', 'bed']) {
    if (only && !n.startsWith(only)) continue;
    const list = await ch.cdp.evaluate(`(()=>{ const [fn, k, q, nm] = JOBS['${n}'], r = fn(), a = Array.isArray(r) ? r : [r];
      return a.map((s, i) => { const c = document.createElement('canvas'); c.width = Math.round(s.width * k); c.height = Math.round(s.height * k); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, c.width, c.height);
        return [nm ? '${n}-' + nm(i) : '${n}', c.width, c.height, c.toDataURL('image/webp', q).split(',')[1]]; }); })()`, { timeout: 120000 });
    for (const [name, w, h, d] of list) { const b = Buffer.from(d, 'base64'); writeFileSync(path.join(OUT, name + '.webp'), b); sum += b.length; console.log(`${name}.webp  ${w}×${h}  ${(b.length / 1024).toFixed(1)} KB`); }
  }
  console.log('รวม', (sum / 1024).toFixed(0), 'KB');
} catch (e) { console.error(e); code = 1; }
// ปิดตัวเบราว์เซอร์ค้างได้บางครั้ง — งานเสร็จแล้วไม่ต้องรอเกิน 3 วินาที
await Promise.race([Promise.allSettled([ch.close(), srv.close()]), new Promise((r) => setTimeout(r, 3000))]);
process.exit(code);
