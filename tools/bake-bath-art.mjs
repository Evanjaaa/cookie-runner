// node tools/bake-bath-art.mjs [ชื่อขึ้นต้น] (ไม่ใส่ = ทั้งหมด)
// แปลงห้องน้ำแมว + ของใช้อาบน้ำ จากต้นฉบับ tools/bath-art/*.js → public/bath/*.webp
// ผู้ใช้วาดเองทีหลังได้: วางไฟล์ชื่อเดิม สัดส่วนเดิมทับใน public/bath/ ไม่ต้องรันไฟล์นี้อีก (รันแล้วจะทับของที่วางไว้!)
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { launch, prepare } from './perf/lib/cdp.mjs';
import { startServer, ROOT } from './perf/lib/server.mjs';

const only = process.argv[2] || '';
const OUT = path.join(ROOT, 'public/bath'); mkdirSync(OUT, { recursive: true });
const srv = await startServer({ port: 5198 });
const ch = await launch();
let code = 0;
try {
  await prepare(ch.cdp);
  await ch.cdp.send('Page.navigate', { url: srv.url + 'tools/level-bg/blank.html' });
  await new Promise((r) => setTimeout(r, 800));
  const names = await ch.cdp.evaluate(`(async()=>{
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Mali:wght@700&display=swap'; document.head.append(l);
    await new Promise((r) => { l.onload = r; setTimeout(r, 5000); }); await document.fonts.load('700 30px Mali', 'กุหลาบลาเวนเดอร์ทะเลใสส้มพีชแอปเปิล');
    const R = await import('/tools/bath-art/room.js'), I = await import('/tools/bath-art/items.js'), S = await import('/tools/bath-art/soaps.js'), { caustics } = await import('/tools/bath-art/caustics.js'), { SCENTS } = await import('/src/soaps.js');
    const sc = (i) => SCENTS[i].id, nm = (i) => i;
    // ชื่อ: [ฟังก์ชัน, ย่อ/ขยาย, คุณภาพ, ชื่อไฟล์ย่อย]
    window.JOBS = {
      room: [() => R.room('day'), .8, .86], lit: [() => ['day', 'dusk', 'night'].map((p) => R.room(p, true)), .8, .86, (i) => ['day', 'dusk', 'night'][i]],
      beam: [() => { const c = document.createElement('canvas'); c.width = 3000; c.height = 1250; R.beams(c.getContext('2d'), '#FFFFFF', 1, 34); return c; }, .25, .8],
      win: [() => ['dusk', 'night'].map((p) => { const s = R.room(p), c = document.createElement('canvas'); c.width = 700; c.height = 560; c.getContext('2d').drawImage(s, -1660, -80); return c; }), .8, .88, (i) => ['dusk', 'night'][i]], tub: [I.tubs, 1, .9, (i) => ((i >> 1) + 1) + (i % 2 ? '-front' : '-back')], mat: [I.mats, 1, .9, nm], shower: [I.shower, 1, .92], mount: [I.mount, 1, .9],
      caustics: [caustics, 1, .96], sponge: [I.sponge, 1, .92], duck: [I.duck, 1, .92], cap: [I.caps, 1, .9, nm], foam: [I.foams, 1, .9, nm], bubble: [I.bubble, 1, .92],
      bar: [S.bars, 1, .92, sc], box: [S.boxes, 1, .9, (i) => sc(i >> 1) + (i % 2 ? '-front' : '-back')], lid: [S.lids, 1, .9, sc], bow: [S.bow, 1, .9, (i) => ['band', 'top'][i]],
      boxed: [S.boxed, .8, .9, sc], liq: [S.bottles, 1, .92, sc], pump: [S.pump, 1, .92], bottled: [S.bottled, .7, .9, sc],
    }; return Object.keys(JOBS); })()`, { timeout: 60000 });
  let sum = 0;
  for (const n of names) {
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
