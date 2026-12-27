// tools/bake-manee-tone.mjs — แผ่นสีลำตัว/แขน/ขาของน้องแมวขาว จากไฟล์ท่ายืนของคุณโมจิ
//   ในไฟล์ สีไล่ลำตัว แขน ขา เป็นภาพฝัง 5 ภาพ (ขาซ้าย ขาขวา ตัว แขนซ้าย แขนขวา — ซ้อนกันตามลำดับนี้)
//   รวมเป็นแผ่นเดียวตามที่ตาเห็น กลืนรอยต่อระหว่างชิ้น แล้วต่อสีออกนอกตัว (แขน/ตัวขยับแล้วไม่มีขอบขาวโผล่)
//   สีไล่นุ่มทั้งแผ่น เก็บช่องละ CELL หน่วยก็พอ ตอนวาดขยายให้เนียนเอง (~20 KB แทนภาพในไฟล์ 330 KB)
//   ท่าโบกมือ (สองไฟล์): ใช้เฉพาะภาพแขนขวา — ตัวแรก = มือยก · V.2 = มือลงข้างตัว (ลำตัวเป็นสีเดียวกับไฟล์ท่ายืน)
// ใช้: node tools/bake-manee-tone.mjs <ท่ายืน.svg> <โบกมือ.svg> <โบกมือ V.2.svg>   → src/render/cat2/manee-tone.js
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';

const CELL = 5, PAD = 6, BLUR = 3.2;   // หน่วยในไฟล์ · PAD = ช่องที่ต่อสีออกนอกตัว

function readPng(b) {
  let p = 8, w = 0, h = 0;
  const parts = [];
  while (p < b.length) {
    const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n);
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8 || d[9] !== 6) throw new Error('ต้องเป็น PNG RGBA 8 บิต'); }
    if (t === 'IDAT') parts.push(d);
    p += 12 + n;
  }
  const r = inflateSync(Buffer.concat(parts)), st = w * 4, o = Buffer.alloc(st * h);
  for (let y = 0; y < h; y++) {
    const f = r[y * (st + 1)];
    for (let x = 0; x < st; x++) {
      const v = r[y * (st + 1) + 1 + x], a = x > 3 ? o[y * st + x - 4] : 0, u = y ? o[(y - 1) * st + x] : 0, c = x > 3 && y ? o[(y - 1) * st + x - 4] : 0;
      const z = a + u - c, pa = Math.abs(z - a), pb = Math.abs(z - u), pc = Math.abs(z - c);
      o[y * st + x] = (v + [0, a, u, (a + u) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? u : c][f]) & 255;
    }
  }
  // นอกรูปในภาพ = โปร่ง หรือขาวล้วน (เนื้อขาวสุดในไฟล์คือ 255,254,244)
  const ok = (x, y) => { if (x < 0 || y < 0 || x >= w || y >= h) return false; const i = (y * w + x) * 4; return o[i + 3] === 255 && o[i + 2] < 252; };
  return { w, h, ok, rgb: (x, y) => { const i = (y * w + x) * 4; return [o[i], o[i + 1], o[i + 2]]; } };
}

const imgsOf = (file) => [...readFileSync(file, 'utf8').matchAll(/<image [^>]*?transform="translate\(([\d.]+) ([\d.]+)\) scale\(([\d.]+)\)" xlink:href="data:image\/png;base64,([^"]+)"/g)]
  .map((m) => ({ x: +m[1], y: +m[2], k: +m[3], p: readPng(Buffer.from(m[4].replace(/\s/g, ''), 'base64')) }));

/** ภาพที่ซ้อนกันตามลำดับ → แผ่นสีเดียว · at = เลื่อนพิกัดไฟล์ */
function bake(imgs, at = [0, 0]) {
const X0 = Math.floor(Math.min(...imgs.map((q) => q.x))), Y0 = Math.floor(Math.min(...imgs.map((q) => q.y)));
const X1 = Math.max(...imgs.map((q) => q.x + q.p.w * q.k)), Y1 = Math.max(...imgs.map((q) => q.y + q.p.h * q.k));
const W = Math.ceil(X1 - X0), H = Math.ceil(Y1 - Y0), px = new Array(W * H).fill(null);
for (const { x, y, k, p } of imgs) for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
  const u = Math.round((X0 + i + 0.5 - x) / k), v = Math.round((Y0 + j + 0.5 - y) / k);
  if (p.ok(u, v) && p.ok(u - 3, v) && p.ok(u + 3, v) && p.ok(u, v - 3) && p.ok(u, v + 3)) px[j * W + i] = p.rgb(u, v);   // เว้นขอบที่ปนขาว
}
const w = Math.ceil(W / CELL) + PAD * 2, h = Math.ceil(H / CELL) + PAD * 2, R = Math.ceil(BLUR * 3);
let g = new Array(w * h).fill(null);
for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
  const cx = (i - PAD + 0.5) * CELL, cy = (j - PAD + 0.5) * CELL, s = [0, 0, 0];
  let n = 0;
  for (let y = Math.max(0, Math.floor(cy - R)); y < Math.min(H, cy + R); y++) for (let x = Math.max(0, Math.floor(cx - R)); x < Math.min(W, cx + R); x++) {
    const c = px[y * W + x];
    if (!c) continue;
    const q = Math.exp(-((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2) / (2 * BLUR * BLUR));
    n += q; for (let e = 0; e < 3; e++) s[e] += c[e] * q;
  }
  if (n > 0.6) g[j * w + i] = s.map((v) => v / n);
}
while (g.some((c) => !c)) {
  g = g.map((c, at) => {
    if (c) return c;
    const i = at % w, j = (at - i) / w, near = [];
    for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const q = i + x >= 0 && i + x < w && j + y >= 0 && j + y < h && g[(j + y) * w + i + x]; if (q) near.push(q); }
    return near.length ? [0, 1, 2].map((e) => near.reduce((a, q) => a + q[e], 0) / near.length) : null;
  });
}
const rgb = Buffer.from(g.flatMap((c) => c.map((v) => Math.round(v)))).toString('base64');
console.log(`${w}×${h} ช่อง · ${(rgb.length / 1024).toFixed(1)} KB`);
return `{ x: ${+(X0 - PAD * CELL + at[0]).toFixed(3)}, y: ${+(Y0 - PAD * CELL + at[1]).toFixed(3)}, cell: ${CELL}, w: ${w}, h: ${h}, rgb: '${rgb}' }`;
}
const [stand, up, down] = process.argv.slice(2, 5).map(imgsOf);
if (stand?.length < 5 || !up?.[4] || !down?.[5]) throw new Error('ภาพในไฟล์ไม่ครบ');
writeFileSync(new URL('../src/render/cat2/manee-tone.js', import.meta.url), `// สร้างจาก tools/bake-manee-tone.mjs — ห้ามแก้มือ
// สีไล่ลำตัว แขน ขา ของน้องแมวขาวท่ายืน V.2 (คุณโมจิ · ผู้ใช้ 27 ธ.ค. · public/cat-White-khaomanee-front(1).svg)
//   x, y = มุมซ้ายบนในพิกัดไฟล์ · cell = หน่วยต่อช่อง · rgb = สีทีละช่อง ซ้ายไปขวา บนลงล่าง
export const MANEE_TONE = ${bake(stand.slice(0, 5))};
// แขนขวาท่าโบกมือ (คุณโมจิ · ผู้ใช้ 27 ธ.ค. · public/cat-White-khaomanee-wave.svg = มือยก · … V.2.svg = มือลง) — พิกัดเดียวกับแขนในไฟล์น้องส้ม FILES.wave / FILES.waveDown (เส้นแขนจุดเริ่มตรงกัน)
export const MANEE_ARM_UP = ${bake([up[4]], [41.227, 6.686])};
export const MANEE_ARM_DOWN = ${bake([down[5]], [-296.474, 44.237])};   // แขนชิ้นแยก (เห็นไหล่ครบ)
`);
