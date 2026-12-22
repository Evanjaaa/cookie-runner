// node tools/bake-play-art.mjs [ชื่อขึ้นต้น] (ไม่ใส่ = ทั้งหมด)
// แปลงภาพหน้าเวลาเล่น + มินิเกม จากต้นฉบับ tools/play-art/*.js → public/play/*.webp
// ผู้ใช้วาดเองทีหลังได้: วางไฟล์ชื่อเดิม ขนาดเท่าเดิมทับใน public/play/ ไม่ต้องรันไฟล์นี้อีก (รันแล้วจะทับของที่วางไว้!)
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { launch, prepare } from './perf/lib/cdp.mjs';
import { startServer, ROOT } from './perf/lib/server.mjs';

const only = process.argv[2] || '';
const OUT = path.join(ROOT, 'public/play'); mkdirSync(OUT, { recursive: true });
const srv = await startServer({ port: 5197 });
const ch = await launch({ gpu: !!process.env.GPU });   // GPU=1 = วาดด้วยการ์ดจอ (ภาพที่ใช้ความฟุ้งเยอะเร็วขึ้นมาก)
let code = 0;
try {
  await prepare(ch.cdp);
  await ch.cdp.send('Page.navigate', { url: srv.url + 'tools/level-bg/blank.html' });
  await new Promise((r) => setTimeout(r, 800));
  await ch.cdp.evaluate(`(async()=>{
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Mali:wght@700&display=swap'; document.head.append(l);
    await new Promise((r) => { l.onload = r; setTimeout(r, 5000); }); await document.fonts.load('700 30px Mali', 'เหมียวกรุบกก.123');
    const PK = await import('/tools/play-art/peek.js'), HB = await import('/tools/play-art/hub.js'), MD = await import('/tools/play-art/melody.js'), CL = await import('/tools/play-art/claw.js'), CR = await import('/tools/play-art/claw-room.js'), BD = await import('/tools/play-art/backdrop.js'), BN = await import('/tools/play-art/banner.js');
    const PL = await import('/src/town/play/peek-layout.js'), ID = PL.SPOTS.map((s) => s.id), PZ = PL.ART_K / PK.SS;   // ที่ซ่อนของจ๊ะเอ๋ย่อให้เท่าห้อง (ห้องคืนมาที่ ART_K แล้ว · ขอบต้องทับกันสนิท)
    // ชื่อ: [ฟังก์ชัน, ย่อ/ขยาย, คุณภาพ, ชื่อไฟล์ย่อย]
    window.JOBS = {
      'peek-room': [PK.room, 1, 0.88], 'peek-front': [PK.fronts, PZ, 0.92, (i) => ID[i]],
      'hub-chest': [HB.chest, 1, 0.9, (i) => ['back', 'front'][i]], 'hub-toy': [HB.toys, 1, 0.9, (i) => HB.TOY_IDS[i]], 'hub-card': [HB.cards, 1, 0.9, (i) => ['peek', 'melody', 'claw'][i]],
      'melody-room': [MD.room, 1, 0.86], 'melody-piano': [MD.piano, 1, 0.9],
      'claw-room': [CR.room, 1, 0.88], 'claw-front': [CR.front, 0.5, 0.92], 'claw-items': [CL.items, 1, 0.92],
      'sky': [BD.skies, 0.7, 0.84, (i) => BD.SKY_IDS[i]], 'cloud': [BD.clouds, 0.75, 0.86, (i) => BD.CLOUD_IDS[i]], 'banner': [BN.banners, 0.62, 0.88, (i) => BN.BANNER_IDS[i]],
    }; })()`, { timeout: 60000 });
  let sum = 0;
  for (const n of ['peek-room', 'peek-front', 'hub-chest', 'hub-toy', 'hub-card', 'melody-room', 'melody-piano', 'claw-room', 'claw-front', 'claw-items', 'sky', 'cloud', 'banner']) {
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
