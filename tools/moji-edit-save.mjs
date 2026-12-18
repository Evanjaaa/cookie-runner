// tools/moji-edit-save.mjs — บันทึก "การแก้ภาพเฉพาะชั้นด้วยแลสโซ่" จากหน้า fit-lab ลงไฟล์เกม (ผู้ใช้ 13 ธ.ค. 2026)
// ─────────────────────────────────────────────────────────────
// หน้า run-lab โหมด "👗 จัดชุดเอง" → ➰ แลสโซ่ → 💾 บันทึกลงเกม → POST /__moji-edit → ตรวจรูปแบบ → เขียน src/render/moji-run-edit.js ทับทั้งไฟล์
// มีเฉพาะตอน dev server (apply: 'serve') · ปฏิเสธคำขอจากเว็บอื่น + ต้องมีหัว x-moji-fit (แบบเดียวกับ moji-fit-save.mjs)
// รับเฉพาะเฟรม/ชั้น/ขั้นการแก้ที่รู้จัก ตัวเลขทุกตัวต้องอยู่ในช่วง · ไฟล์ปลายทางตายตัว
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { FIT_FRAMES, FIT_LAYER_IDS, XID, cleanName } from './moji-fit-save.mjs';

export const EDIT_FILE = resolve(import.meta.dirname, '../src/render/moji-run-edit.js');
const OUTFITS = ['sweet'];
// ชั้นที่แก้ "ทุกเฟรม" ได้ (ชิ้นชุดที่มีพิกัดในตัวชิ้น — ตรงกับ MR_EDIT_PC ใน cat2.js)
const SHARED = new Set(['earTailS', 'earTail', 'earBow', 'hat', 'wand', 'sleeveF', 'sleeveB', 'cuffF', 'cuffN', 'skirtLining', 'skirt', 'bodice', 'bodiceFront', 'neck', 'bow', 'tailBow', 'bkLining', 'bkSkirt', 'bkBodice', 'bkCollar', 'bkBow']);
const LAYERS = new Set([...FIT_LAYER_IDS]);
const MAX_PTS = 6000;   // ตัวเลขต่อเส้น (x, y สลับกัน)
// ชั้นที่แยกเอง (คลิกขวา "แยกเป็นเลเยอร์ใหม่" · cat2.js mrOpsRaw): $x = { x1: { src, name } } · จุดแยก = ขั้น cut/tag ที่มี x ในชั้นต้นทาง
const MAX_X = 200;

const bad = (what) => { throw new Error('ค่าไม่ถูกต้อง: ' + what); };
const num = (v, lo, hi, what) => (typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi ? v : bad(what));
const r10 = (v) => Math.round(v * 10) / 10;
const pts = (a, what, min = 6) => {
  if (!Array.isArray(a) || a.length < min || a.length > MAX_PTS || a.length % 2) bad(what);
  return a.map((n) => r10(num(n, -5000, 5000, what)));
};
const col = (c, what) => (c === null ? null : typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c) ? c.toLowerCase() : bad(what));

function cleanOp(op, what) {
  if (!op || typeof op !== 'object') bad(what);
  if (op.x != null && (!XID.test(op.x) || (op.k !== 'cut' && op.k !== 'tag'))) bad(what + '.x');
  if (op.k === 'tag') { if (op.x == null) bad(what + '.x'); return op.p == null ? { k: 'tag', x: op.x } : { k: 'tag', p: pts(op.p, what + '.p'), x: op.x }; }
  const p = op.p == null && op.k === 'brush' ? null : pts(op.p, what + '.p');
  if (op.k === 'cut') return op.x != null ? { k: 'cut', p, x: op.x } : { k: 'cut', p };
  if (op.k === 'xf') {
    if (!Array.isArray(op.m) || op.m.length !== 6) bad(what + '.m');
    const m = op.m.map((n, i) => Math.round(num(n, i < 4 ? -50 : -20000, i < 4 ? 50 : 20000, what + '.m') * 1e4) / 1e4);
    if (Math.abs(m[0] * m[3] - m[1] * m[2]) < 1e-4) bad(what + '.m (ย่อจนแบน)');
    return { k: 'xf', p, m };
  }
  if (op.k === 'warp') {
    // ดัดรูป: มุมมอง (v = 1 · 2×2 จุด) / ตาข่าย (v = 0 · ช่อง 1–8 ต่อแกน)
    const v = op.v ? 1 : 0;
    if (!Array.isArray(op.n) || op.n.length !== 2) bad(what + '.n');
    const n = op.n.map((k) => num(k, 1, 8, what + '.n'));
    if (!n.every(Number.isInteger) || (v && (n[0] !== 1 || n[1] !== 1))) bad(what + '.n');
    if (!Array.isArray(op.r) || op.r.length !== 4) bad(what + '.r');
    const r = op.r.map((k) => r10(num(k, -5000, 5000, what + '.r')));
    if (r[2] - r[0] < 1 || r[3] - r[1] < 1) bad(what + '.r (กรอบเล็กเกิน)');
    const q = pts(op.q, what + '.q', 8);
    if (q.length !== (n[0] + 1) * (n[1] + 1) * 2) bad(what + '.q (จำนวนจุดไม่ตรงตาราง)');
    return { k: 'warp', p, r, n, q, s: Math.round(num(op.s ?? 0.7, 0, 1, what + '.s') * 100) / 100, v };
  }
  const a = Math.round(num(op.a ?? 1, 0, 1, what + '.a') * 1000) / 1000, top = op.top ? 1 : 0;
  if (op.k === 'fill') return { k: 'fill', p, c: col(op.c, what + '.c') ?? bad(what + '.c'), a, top };
  if (op.k === 'brush') {
    if (!Array.isArray(op.s) || !op.s.length || op.s.length > 400) bad(what + '.s');
    const s = op.s.map((q, i) => pts(q, `${what}.s[${i}]`, 2));
    return { k: 'brush', p, c: col(op.c ?? null, what + '.c'), a, w: Math.round(num(op.w, 0.2, 600, what + '.w') * 10) / 10, top, s };
  }
  return bad(what + '.k');
}

/** ตรวจ + ปัดเศษ (เฟรม/ชั้น/ขั้นที่ไม่รู้จัก = ปฏิเสธทั้งก้อน) · ชั้นว่าง/เฟรมว่าง = ตัดทิ้ง */
export function cleanEdit(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('ไม่ใช่ข้อมูลการแก้');
  const out = {};
  for (const of of Object.keys(data)) {
    if (!OUTFITS.includes(of)) throw new Error('ไม่รู้จักชุด ' + of);
    const src = data[of], dst = (out[of] = {});
    if (!src || typeof src !== 'object' || Array.isArray(src)) throw new Error('ชุด ' + of);
    // ชั้นแยก: ต้นทางต้องเป็นชั้นที่รู้จัก/ชั้นแยกอื่น (ไม่วน) · แก้ "ทุกเฟรม" ได้เมื่อชั้นจริงข้างใต้แก้ได้
    const X = src.$x ?? {}, xs = {};
    if (typeof X !== 'object' || Array.isArray(X) || Object.keys(X).length > MAX_X) throw new Error('ชั้นแยก $x');
    for (const [id, d] of Object.entries(X)) {
      if (!XID.test(id) || !d || typeof d !== 'object' || typeof d.src !== 'string') throw new Error('ชั้นแยก ' + id);
      xs[id] = { src: d.src, name: cleanName(d.name, 'เลเยอร์ใหม่') };
    }
    const root = (id) => { for (let i = 0; i <= MAX_X && XID.test(id); i++) id = xs[id]?.src; return id && LAYERS.has(id) ? id : null; };
    for (const id of Object.keys(xs)) if (!root(id)) throw new Error('ชั้นแยก ' + id + ' ไม่มีต้นทาง');
    const tags = new Set();
    for (const f of Object.keys(src)) {
      if (f === '$x') continue;
      if (f !== '*' && !FIT_FRAMES.includes(f)) throw new Error('ไม่รู้จักเฟรม ' + f);
      for (const id of Object.keys(src[f] || {})) {
        if (!LAYERS.has(id) && !xs[id]) throw new Error('ไม่รู้จักชั้น ' + id);
        if (f === '*' && !SHARED.has(root(id))) throw new Error(`ชั้น ${id} แก้ทุกเฟรมไม่ได้`);
        const ops = src[f][id];
        if (!Array.isArray(ops) || ops.length > 300) throw new Error(`ขั้นการแก้ ${f}.${id}`);
        if (!ops.length) continue;
        (dst[f] ||= {})[id] = ops.map((op, i) => cleanOp(op, `${f}.${id}[${i}]`));
        for (const op of dst[f][id]) if (op.x) {
          if (!xs[op.x] || xs[op.x].src !== id) throw new Error(`จุดแยก ${op.x} ไม่ตรงต้นทาง ${id}`);
          tags.add(op.x);
        }
      }
    }
    // ชั้นแยกที่ไม่มีจุดแยกแล้ว (ลบไปแล้ว) = ตัดทิ้ง
    const keep = Object.keys(xs).filter((id) => tags.has(id)).sort((a, b) => a.slice(1) - b.slice(1));
    if (keep.length) dst.$x = Object.fromEntries(keep.map((id) => [id, xs[id]]));
    for (const f of Object.keys(dst)) if (f !== '$x') for (const id of Object.keys(dst[f])) if (XID.test(id) && !keep.includes(id)) delete dst[f][id];
  }
  for (const of of OUTFITS) out[of] ||= {};
  return out;
}

const HEAD = `// การแก้ภาพเฉพาะชั้นด้วยแลสโซ่ บนชุดท่าวิ่ง/กระโดดของโมจิ (ผู้ใช้ 13 ธ.ค. 2026) — cat2.js อ่านจากไฟล์นี้ วาดด้วย src/render/layer-edit.js
// ไฟล์นี้เขียนใหม่ทั้งไฟล์จากหน้า run-lab (โหมด "👗 จัดชุดเอง" → ➰ แลสโซ่ → 💾 บันทึกลงเกม · tools/moji-edit-save.mjs)
// รูปแบบ: ชุด → เฟรม (r1–r4 j1–j3 d1–d2 · '*' = ทุกเฟรม เฉพาะชิ้นชุด) → ชั้น → ขั้นการแก้ตามลำดับ (อธิบายใน layer-edit.js)
//   $x = ชั้นที่แยกเอง { x1: { src: ชั้นต้นทาง, name } } · จุดแยก = ขั้น cut/tag ที่มี x ในชั้นต้นทาง (cat2.js mrOpsRaw)
//   พิกัด: ชิ้นชุด = พิกัดในตัวชิ้น (ย้ายชิ้นทีหลัง รอยแก้ตามไป) · ส่วนตัวแมว/ออร่า/ประกาย = พิกัดจังหวะ
`;
/** ข้อมูล → เนื้อไฟล์ (ขั้นละบรรทัด) */
export function formatEdit(data) {
  let s = HEAD + 'export const MOJI_RUN_EDIT = {\n';
  for (const [of, frames] of Object.entries(data)) {
    s += `  ${of}: {\n`;
    if (frames.$x) {
      s += '    $x: {\n';
      for (const [id, d] of Object.entries(frames.$x)) s += `      ${id}: { src: '${d.src}', name: ${JSON.stringify(d.name)} },\n`;
      s += '    },\n';
    }
    const keys = Object.keys(frames).filter((f) => f !== '$x').sort((a, b) => (a === '*' ? -1 : b === '*' ? 1 : FIT_FRAMES.indexOf(a) - FIT_FRAMES.indexOf(b)));
    for (const f of keys) {
      s += `    '${f}': {\n`;
      for (const [id, ops] of Object.entries(frames[f])) {
        s += `      ${id}: [\n`;
        for (const op of ops) s += `        ${JSON.stringify(op)},\n`;
        s += '      ],\n';
      }
      s += '    },\n';
    }
    s += '  },\n';
  }
  return s + '};\n';
}

/** ปลั๊กอิน dev server: POST /__moji-edit (JSON ทั้งก้อน { sweet: { r1: { hat: [...] }, '*': {...} } }) */
export function mojiEditSave() {
  return {
    name: 'moji-edit-save',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__moji-edit', (req, res) => {
        const end = (code, msg) => { res.statusCode = code; res.setHeader('content-type', 'text/plain; charset=utf-8'); res.end(msg); };
        if (req.method !== 'POST') return end(405, 'POST เท่านั้น');
        if (req.headers['x-moji-fit'] !== '1') return end(403, 'ไม่ใช่คำขอจากหน้า run-lab');
        const origin = req.headers.origin;
        if (origin) { try { if (new URL(origin).host !== req.headers.host) return end(403, 'คำขอจากเว็บอื่น'); } catch { return end(403, 'Origin ไม่ถูกต้อง'); } }
        let body = '', big = false;
        req.on('data', (c) => { body += c; if (body.length > 3 * 1024 * 1024) { big = true; req.destroy(); } });
        req.on('end', () => {
          if (big) return end(413, 'ข้อมูลใหญ่เกิน');
          try {
            writeFileSync(EDIT_FILE, formatEdit(cleanEdit(JSON.parse(body))));
            end(200, 'ok');
          } catch (e) { end(400, String(e.message || e)); }
        });
      });
    },
  };
}
