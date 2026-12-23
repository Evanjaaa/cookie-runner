// tools/moji-fit-save.mjs — บันทึกจุดยึด "ชุดบนท่าวิ่งของโมจิ" จากหน้า run-lab ลงไฟล์เกม (ผู้ใช้ 10 ธ.ค. 2026: "จัดชุดท่าวิ่งด้วยตัวเอง")
// ─────────────────────────────────────────────────────────────
// หน้า run-lab โหมด "👗 จัดชุดเอง" กด 💾 บันทึกลงเกม → POST /__moji-fit → ตรวจรูปแบบ → เขียน src/render/moji-run-fit.js ทับทั้งไฟล์
// มีเฉพาะตอน dev server (npm run dev · apply: 'serve') — เว็บจริง/เว็บแล็บที่ build แล้วไม่มีทางนี้ (หน้าแล็บจะบอกให้กด "คัดลอกค่า" แทน)
// รับเฉพาะตัวเลขของชิ้นที่รู้จักเท่านั้น ไฟล์ปลายทางตายตัว · ปฏิเสธคำขอจากเว็บอื่น (Origin ไม่ตรงเครื่องนี้) + ต้องมีหัว x-moji-fit
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

export const FIT_FILE = resolve(import.meta.dirname, '../src/render/moji-run-fit.js');
export const FIT_FRAMES = ['r1', 'r2', 'r3', 'r4', 'j1', 'j2', 'j3', 'd1', 'd2', 's1', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8', 'p9', 'p10'];   // s1 = ยืนหันข้าง (19 ธ.ค.) · p1–p7 = ท่าทาง (20 ธ.ค. · MOJI_POSE_FIT ใน cat2.js) · p8 = ยืนเฉย ๆ — เพิ่มเฟรมใน fit-lab ต้องเพิ่มที่นี่ด้วย ไม่งั้นบันทึกไม่ได้
// ชิ้น → ช่องตัวเลข (ลำดับนี้ = ลำดับที่เขียนลงไฟล์) · p = จุดยึดแขนเสื้อ 3 จุด
// sx = กว้าง (ติดลบ = กลับด้าน) · k = บิดเฉียง (ไม่มี = 0) — เพิ่มทุกชิ้น 10 ธ.ค. (กรอบจับมุม/ขอบในหน้าแล็บ)
export const FIT_FIELDS = {
  hat: ['x', 'y', 's', 'r', 'sx', 'k'],
  ear: ['x', 'y', 's', 'r', 'sx', 'k'],
  body: ['x', 'y', 'r', 's', 'sx', 'k'],
  bow: ['x', 'y', 'r', 's', 'sx', 'k'],   // โบว์อก + ชายโบว์ + จี้ (แยกจากเสื้อ 10 ธ.ค.) · x y = ปมโบว์
  collar: ['x', 'y', 'r', 's', 'sx', 'k'],   // ขนปุยคอเสื้อ (แยกจากเสื้อ 11 ธ.ค.) · x y = กลางขนสองก้อน
  skirt: ['x', 'y', 'r', 's', 'sx', 'k'],
  armF: ['p'],
  armB: ['p'],
  wand: ['x', 'y', 'r', 's', 'sx', 'k'],
  tail: ['x', 'y', 'r', 's', 'sx', 'k'],
  footN: ['x', 'y', 'r', 's', 'sx', 'k'],
  footF: ['x', 'y', 'r', 's', 'sx', 'k'],
};
const OUTFITS = ['sweet'];
// ลำดับชั้นต่อเฟรม (ไม่ใส่ = ลำดับตั้งต้น · cat2.js mrLayerOrder): ส่วนตัวแมว 7 ชิ้น + ชิ้นชุด
export const FIT_LAYER_IDS = ['farArm', 'farLeg', 'nearLeg', 'nearArm', 'tail', 'body', 'head', 'belly',   // belly = อกครีมของท่ายืนหันข้าง (s1)
  'aura', 'earTailS', 'earTail', 'earBow', 'hat', 'wand', 'sleeveF', 'sleeveB', 'cuffF', 'cuffN', 'skirtLining', 'skirt', 'bodice', 'bodiceFront', 'tailBow', 'neck', 'bow', 'sparkle',
  'bkLining', 'bkSkirt', 'bkBodice', 'bkCollar', 'bkBow',   // ชิ้นด้านหลัง (ตีลังกา d1)
  'pawL', 'pawR', 'upArm', 'upArm2', 'heart'];   // อุ้งเท้าหน้าที่เก็บอยู่ (นอนขด p3) · ต้นแขนข้างที่เลีย (p7) — 22 ธ.ค.
// ชั้นที่แยกเอง (x1, x2, … · moji-edit-save.mjs $x) อยู่ในลำดับชั้นได้ด้วย
export const XID = /^x\d{1,4}$/;
const isLayer = (id) => FIT_LAYER_IDS.includes(id) || XID.test(id);
/** ชื่อที่ผู้ใช้ตั้ง (ชั้นแยก/กลุ่ม): ตัดอักขระควบคุม ช่องว่างซ้อน · ไม่เกิน 40 ตัว */
export const cleanName = (s, def) => {
  const t = typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) : '';
  return t || def;
};
// ปัดเศษ: ตำแหน่ง 0.1 หน่วย · ขนาด/มุม 0.001
const rnd = (v, k) => Math.round(v * k) / k;
const num = (v, lo, hi, what) => {
  if (typeof v !== 'number' || !Number.isFinite(v) || v < lo || v > hi) throw new Error('ค่าไม่ถูกต้อง: ' + what);
  return v;
};

/** ตรวจ + ปัดเศษ (ชิ้นที่ไม่รู้จัก/ตัวเลขแปลก = ปฏิเสธทั้งก้อน) */
export function cleanFit(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('ไม่ใช่ข้อมูลจุดยึด');
  for (const of of OUTFITS) if (!data[of]) throw new Error('ขาดชุด ' + of);   // ต้องครบทุกชุด — กันไฟล์ว่าง/ขาดชุดทับของเดิม
  const out = {};
  for (const of of Object.keys(data)) {
    if (!OUTFITS.includes(of)) throw new Error('ไม่รู้จักชุด ' + of);
    const src = data[of], dst = (out[of] = {});
    // เฟรมที่ไม่รู้จัก = ปฏิเสธ ห้ามตัดทิ้งเงียบ ๆ (15 ธ.ค.: เซิร์ฟเวอร์ค้างตัวตรวจรุ่นเก่า → เฟรมตีลังกาหายจากไฟล์)
    for (const f of Object.keys(src || {})) if (!FIT_FRAMES.includes(f)) throw new Error('ไม่รู้จักเฟรม ' + f + ' — ต้องเปิด dev server ใหม่ (งานในหน้านี้ยังอยู่ กด 📋 คัดลอกค่าเก็บไว้ได้)');
    for (const f of FIT_FRAMES) {
      const fr = src?.[f];
      if (!fr || typeof fr !== 'object') throw new Error('ขาดจังหวะ ' + f);
      const o = (dst[f] = {});
      for (const [pc, fields] of Object.entries(FIT_FIELDS)) {
        const v = fr[pc];
        if (!v || typeof v !== 'object') throw new Error(`ขาดชิ้น ${f}.${pc}`);
        const q = (o[pc] = {});
        for (const k of fields) {
          if (k === 'p') {
            if (!Array.isArray(v.p) || v.p.length !== 3) throw new Error(`จุดแขนเสื้อ ${f}.${pc}`);
            q.p = v.p.map((pt, i) => {
              if (!Array.isArray(pt) || pt.length !== 2) throw new Error(`จุดแขนเสื้อ ${f}.${pc}[${i}]`);
              return pt.map((n) => rnd(num(n, -2000, 2000, `${f}.${pc}.p`), 10));
            });
          } else if (k === 'x' || k === 'y') q[k] = rnd(num(v[k], -2000, 2000, `${f}.${pc}.${k}`), 10);
          else if (k === 'r') q[k] = rnd(num(v[k], -20, 20, `${f}.${pc}.r`), 1000);
          else if (k === 'k') q[k] = rnd(num(v.k ?? 0, -5, 5, `${f}.${pc}.k`), 1000);
          else if (k === 'sx') {
            const sx = num(v.sx ?? 1, -5, 5, `${f}.${pc}.sx`);
            if (Math.abs(sx) < 0.05) throw new Error(`ค่าไม่ถูกต้อง: ${f}.${pc}.sx`);
            q.sx = rnd(sx, 1000);
          } else q[k] = rnd(num(v[k] ?? 1, 0.05, 5, `${f}.${pc}.${k}`), 1000);
        }
      }
      if (fr.layers != null) {
        const L = fr.layers;
        if (!Array.isArray(L) || L.length > FIT_LAYER_IDS.length + 200 || L.some((id) => !isLayer(id)) || new Set(L).size !== L.length) throw new Error(`ลำดับชั้นไม่ถูกต้อง: ${f}`);
        if (L.length) o.layers = [...L];
      }
      // ชั้นที่ลบออกจากเฟรมนี้ (ปุ่ม 🗑 ในแผงเลเยอร์ · ผู้ใช้ 22 ธ.ค.) — ไม่วาดเฉพาะเฟรมนี้ ค่าที่จัดไว้ยังอยู่ คืนได้
      if (fr.del != null) {
        const D = fr.del;
        if (!Array.isArray(D) || D.length > FIT_LAYER_IDS.length + 200 || D.some((id) => !isLayer(id)) || new Set(D).size !== D.length) throw new Error(`ชั้นที่ลบไม่ถูกต้อง: ${f}`);
        if (D.length) o.del = [...D];
      }
      // ความโปร่งแสงของชั้น (ผู้ใช้ 20 ธ.ค.) { ชั้น: 0..1 } — 1 = ปกติ ไม่เขียน
      if (fr.alpha != null) {
        const A = fr.alpha;
        if (typeof A !== 'object' || Array.isArray(A)) throw new Error(`ความโปร่งแสงไม่ถูกต้อง: ${f}`);
        const out = {};
        for (const [id, v] of Object.entries(A)) {
          if (!isLayer(id)) throw new Error(`ความโปร่งแสงไม่ถูกต้อง: ${f}.${id}`);
          const a = rnd(num(v, 0, 1, `${f}.alpha.${id}`), 100);
          if (a < 1) out[id] = a;
        }
        if (Object.keys(out).length) o.alpha = out;
      }
      // กลุ่มชั้น (หน้าแล็บ คลิกขวา "รวมกลุ่ม" — ย้ายลำดับทั้งกลุ่มพร้อมกัน · เกมไม่ได้ใช้) [{ id: 'g1', name, ids }]
      if (fr.groups != null) {
        const G = fr.groups, seen = new Set(), gid = new Set();
        if (!Array.isArray(G) || G.length > 60) throw new Error(`กลุ่มชั้นไม่ถูกต้อง: ${f}`);
        const out = [];
        for (const g of G) {
          if (!g || typeof g !== 'object' || !/^g\d{1,4}$/.test(g.id) || gid.has(g.id) || !Array.isArray(g.ids)) throw new Error(`กลุ่มชั้นไม่ถูกต้อง: ${f}`);
          const ids = g.ids.filter((id) => isLayer(id) && !seen.has(id));
          if (ids.length !== g.ids.length) throw new Error(`กลุ่มชั้นไม่ถูกต้อง: ${f}.${g.id}`);
          if (ids.length < 2) continue;
          ids.forEach((id) => seen.add(id)); gid.add(g.id);
          out.push({ id: g.id, name: cleanName(g.name, 'กลุ่ม'), ids });
        }
        if (out.length) o.groups = out;
      }
    }
  }
  return out;
}

const HEAD = `// จุดยึดชุดบนท่าวิ่ง/กระโดดของโมจิ (ผู้ใช้ 10 ธ.ค. 2026) — cat2.js (mrOutfit) อ่านจากไฟล์นี้ ทั้งเกมและหน้าแล็บใช้ค่าชุดเดียวกัน
// ไฟล์นี้เขียนใหม่ทั้งไฟล์จากหน้า run-lab (โหมด "👗 จัดชุดเอง" → 💾 บันทึกลงเกม · tools/moji-fit-save.mjs) — แก้มือได้ แต่ต้องคงรูปแบบเดิม
// พิกัดจังหวะ: x จากกลางหัว (บวก = ไปทางหน้า/ขวาจอ) · y จากพื้น (ลบ = สูงขึ้น) · หน่วยภาพวิ่งของโมจิ · r = หมุน (เรเดียน ตามเข็มนาฬิกา)
//   r1–r4 = วิ่ง 4 จังหวะ · j1–j3 = กระโดดชั้นแรก (j4 ขาลง = ภาพเดียวกับ r3 จึงใช้ค่า r3)
//   d1 = ตีลังกา ม้วนตัวหันหลัง (ชิ้นด้านหลัง: bow = โบว์หลังเอว · collar = ปกหลัง) · d2 = ตีลังกา คลายตัว — x y ของ d1/d2 นับจากกลางภาพ (จุดที่หมุน)
//   s1 = ยืนนิ่งหันข้างในเมือง (ไฟล์มุมเฉียง V.3 · 19 ธ.ค.) — x y นับแบบเดียวกับท่าวิ่ง (ตัวแมวตรงกับท่ายืนในเมือง)
//   p1–p7 = ท่าทาง (20 ธ.ค.): โบกมือ · โยกเยก · นอนขด/หมอบ · ลอยฟ้า · หาว · นั่ง · เลียอุ้งเท้า · p8 = ยืนเฉย ๆ · p9 = กอดหัวใจ · p10 = ส่งหัวใจ อ้าแขน (MOJI_POSE_FIT ใน cat2.js) — x y นับแบบเดียวกับ s1
//   hat = กลางก้นถ้วยหมวก · ear = ปมโบว์หู (s ย่อ · sx บีบแนวนอน)
//   body = กลางอกเสื้อ (r เอียง) · bow = ปมโบว์อก (+ ชายโบว์ + จี้ · แยกจากเสื้อ) · collar = ขนปุยคอเสื้อ (แยกจากเสื้อ) · skirt = กระโปรง: x y เลื่อนจากกลางเอวเสื้อ (r เอียง · s ย่อ · sx บีบแนวนอน)
//   armF = แขนเสื้อแขนที่ยื่นไปหน้า · armB = แขนเสื้อแขนถือคทา — p = จุดยึด 3 จุด [ไหล่, ตามแขน, ขวางแขนฝั่งบน]
//   wand = จุดจับคทา + มุม + ขนาด · tail = สร้อยหาง (r = มุมหางโคน→ปลาย) · footN / footF = ปลอกข้อเท้าขาใกล้ / ขาไกล
//   sx = กว้าง (ติดลบ = กลับด้าน) · k = บิดเฉียง · layers = ลำดับวาดล่าง → บน (ไม่มี = ตั้งต้น · ส่วนตัวแมว farArm farLeg nearLeg nearArm tail body head · x1… = ชั้นที่แยกเอง)
//   del = ชั้นที่ลบออกจากเฟรมนี้ (ปุ่ม 🗑 ในแผงเลเยอร์ · ไม่วาดเฉพาะเฟรมนี้ ค่ายังอยู่ คืนได้) · pawL pawR = อุ้งเท้าหน้าที่เก็บอยู่ (p3) · upArm = ต้นแขนข้างที่เลีย (p7) · heart = หัวใจที่กอด (p9)
//   groups = กลุ่มชั้นในหน้าแล็บ (ย้ายลำดับพร้อมกัน · เกมไม่ได้ใช้) · alpha = ความโปร่งแสงของชั้น (0–1 · ไม่มี = ทึบปกติ · เกมใช้ด้วย)
`;

/** ข้อมูล → เนื้อไฟล์ (ชิ้นละบรรทัด อ่านง่าย) */
export function formatFit(data) {
  const val = (k, v) => (k === 'p' ? `p: [${v.map((pt) => `[${pt.join(', ')}]`).join(', ')}]` : `${k}: ${v}`);
  let s = HEAD + 'export const MOJI_RUN_FIT = {\n';
  for (const [of, frames] of Object.entries(data)) {
    s += `  ${of}: {\n`;
    for (const f of FIT_FRAMES) {
      s += `    ${f}: {\n`;
      for (const pc of Object.keys(FIT_FIELDS)) s += `      ${pc}: { ${FIT_FIELDS[pc].map((k) => val(k, frames[f][pc][k])).join(', ')} },\n`;
      if (frames[f].layers?.length) s += `      layers: [${frames[f].layers.map((id) => `'${id}'`).join(', ')}],\n`;   // ล่าง → บน
      if (frames[f].del?.length) s += `      del: [${frames[f].del.map((id) => `'${id}'`).join(', ')}],\n`;   // ชั้นที่ลบออกจากเฟรมนี้
      if (frames[f].alpha && Object.keys(frames[f].alpha).length) s += `      alpha: { ${Object.entries(frames[f].alpha).map(([id, v]) => `${id}: ${v}`).join(', ')} },\n`;   // ความโปร่งแสง
      if (frames[f].groups?.length) s += `      groups: [${frames[f].groups.map((g) => `{ id: '${g.id}', name: ${JSON.stringify(g.name)}, ids: [${g.ids.map((id) => `'${id}'`).join(', ')}] }`).join(', ')}],\n`;
      s += '    },\n';
    }
    s += '  },\n';
  }
  return s + '};\n';
}

/** ปลั๊กอิน dev server: POST /__moji-fit (JSON ทั้งก้อน { sweet: { r1: …, … } }) */
export function mojiFitSave() {
  return {
    name: 'moji-fit-save',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__moji-fit', (req, res) => {
        const end = (code, msg) => { res.statusCode = code; res.setHeader('content-type', 'text/plain; charset=utf-8'); res.end(msg); };
        if (req.method !== 'POST') return end(405, 'POST เท่านั้น');
        if (req.headers['x-moji-fit'] !== '1') return end(403, 'ไม่ใช่คำขอจากหน้า run-lab');
        const origin = req.headers.origin;
        if (origin) { try { if (new URL(origin).host !== req.headers.host) return end(403, 'คำขอจากเว็บอื่น'); } catch { return end(403, 'Origin ไม่ถูกต้อง'); } }
        let body = '', big = false;
        req.on('data', (c) => { body += c; if (body.length > 96 * 1024) { big = true; req.destroy(); } });
        req.on('end', () => {
          if (big) return end(413, 'ข้อมูลใหญ่เกิน');
          try {
            writeFileSync(FIT_FILE, formatFit(cleanFit(JSON.parse(body))));
            end(200, 'ok');
          } catch (e) { end(400, String(e.message || e)); }
        });
      });
    },
  };
}
