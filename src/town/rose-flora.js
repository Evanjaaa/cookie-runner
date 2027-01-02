// src/town/rose-flora.js
// ─────────────────────────────────────────────────────────────
// กุหลาบ ใบ เถา พุ่ม ของศาลาแก้วกุหลาบ (rose-pavilion.js · ผู้ใช้ 24 ธ.ค. 2026)
//   วาดลงภาพแคชครั้งเดียว · ไม่มีเส้นขอบตัด: กลีบแยกกันด้วยเงาใต้กลีบ + ขอบกลีบรับแสง
//   ไม่ใช้ ctx.filter (Safari บน iPhone ไม่รองรับ)
// ─────────────────────────────────────────────────────────────
import { TAU, G, P, E, inside } from './cafe/parts.js';

/** สีกุหลาบ: rim ขอบกลีบ · body เนื้อกลีบ · deep โคนกลีบ · core ใจกลาง · sh เงาใต้กลีบ */
export const ROSES = {
  pink: { rim: '#FFC4D6', body: '#F98FB2', deep: '#E8648F', core: '#CB4577', sh: '190,44,96' },
  blush: { rim: '#FFDCE0', body: '#FCB0BD', deep: '#EF8399', core: '#D9607E', sh: '196,66,96' },
  peach: { rim: '#FFE6D6', body: '#FEC5AC', deep: '#F39F84', core: '#DE7E65', sh: '200,92,66' },
  cream: { rim: '#FFFCF3', body: '#FFEFD6', deep: '#F5D3AA', core: '#E0AC78', sh: '196,128,70' },
};
const LEAVES = [['#C9E58A', '#83C158', '#4E9A48'], ['#ADD774', '#69AE4C', '#3D8743'], ['#8CC262', '#4F9845', '#2F743C']];

// ── กุหลาบ ────────────────────────────────────────────────────
/** กลีบหนึ่งกลีบ (หน่วย: รัศมีดอก = 1) โคนอยู่กลางดอก ปลายชี้ขึ้น ยาว r กว้างครึ่ง w */
const petal = (r, w) => `M0 .04 C${-w * 0.72} ${-r * 0.1} ${-w * 1.16} ${-r * 0.62} ${-w * 0.74} ${-r * 0.9} C${-w * 0.48} ${-r * 1.06} ${-w * 0.16} ${-r * 0.95} 0 ${-r * 0.985} C${w * 0.2} ${-r * 1.04} ${w * 0.56} ${-r * 1.04} ${w * 0.78} ${-r * 0.86} C${w * 1.14} ${-r * 0.56} ${w * 0.7} ${-r * 0.1} 0 .04Z`;
const RINGS = [
  { p: new Path2D(petal(1, 0.62)), at: [-90, -30, 210, 28, 152, 90].map((d) => d + 90 - 8), g: [0.4, 1.02] },
  { p: new Path2D(petal(0.76, 0.52)), at: [-62, -128, 4, 176, 58, 122].map((d) => d + 90), g: [0.22, 0.78] },
  { p: new Path2D(petal(0.53, 0.42)), at: [-100, -20, 200, 40, 140].map((d) => d + 90), g: [0.06, 0.55] },
];
const WHOLE = (() => { const p = new Path2D(); for (const { p: q, at } of RINGS.slice(0, 1)) for (const a of at) p.addPath(q, new DOMMatrix().rotate(a)); return p; })();
const ramps = new Map();
/** ไล่สีจากกลางดอก (ใช้ซ้ำทุกดอกสีเดียวกัน — พิกัดเป็นหน่วยรัศมีดอก) */
function ramp(c, key, i, [a, b]) {
  const id = key + i; let g = ramps.get(id);
  if (!g) {
    const q = ROSES[key]; g = c.createRadialGradient(0, 0, a * 0.4, 0, 0, b);
    g.addColorStop(0, q.deep); g.addColorStop(0.42, i > 1 ? q.deep : q.body); g.addColorStop(0.74, q.body); g.addColorStop(1, q.rim); ramps.set(id, g);
  }
  return g;
}
/** กุหลาบบาน: กลาง (x, y) รัศมี r · key = สีใน ROSES · rot = หมุน (เรเดียน) */
export function rose(c, x, y, r, key = 'pink', rot = 0) {
  const q = ROSES[key], fine = r > 12;
  c.save(); c.translate(x, y);
  // เงาใต้ดอก — ทาเฉพาะบนของที่วาดไว้แล้วในภาพแคช (source-atop) ไม่เลอะฟ้า
  c.save(); c.globalCompositeOperation = 'source-atop';
  const s = c.createRadialGradient(0, r * 0.2, r * 0.5, 0, r * 0.2, r * 1.24); s.addColorStop(0, 'rgba(30,72,34,.42)'); s.addColorStop(1, 'rgba(30,72,34,0)');
  c.fillStyle = s; c.beginPath(); c.arc(0, r * 0.2, r * 1.24, 0, TAU); c.fill();
  c.restore(); c.scale(r, r * 0.95); c.rotate(rot); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = q.deep; c.beginPath(); c.arc(0, 0, 0.7, 0, TAU); c.fill();
  RINGS.forEach(({ p, at, g }, i) => {
    const fill = ramp(c, key, i, g);
    for (const a of at) {
      c.save(); c.rotate((a * Math.PI) / 180);
      // เงาที่กลีบทอดลงบนกลีบข้างใต้
      if (i || fine) { c.globalCompositeOperation = 'source-atop'; c.strokeStyle = `rgba(${q.sh},${i ? 0.17 : 0.1})`; for (const w of i ? [0.15, 0.07] : [0.1]) { c.lineWidth = w; c.stroke(p); } c.globalCompositeOperation = 'source-over'; }
      c.fillStyle = fill; c.fill(p);
      if (fine) { c.save(); c.clip(p); c.translate(0, 0.02); c.lineWidth = 0.075; c.strokeStyle = 'rgba(255,255,255,.4)'; c.stroke(p); c.restore(); }
      c.restore();
    }
  });
  // ใจดอก: กลีบม้วนเป็นก้นหอย
  E(c, 0, -0.03, 0.25, 0.24, q.body); E(c, 0.02, -0.05, 0.17, 0.155, q.deep);
  P(c, 'M.02 -.05 C.1 -.13 .17 0 .07 .06 C-.05 .12 -.17 .02 -.12 -.1 C-.06 -.24 .16 -.25 .23 -.09 C.28 .05 .18 .19 .03 .2', null, q.core, 0.05);
  P(c, 'M-.2 .02 C-.23 -.16 -.08 -.29 .1 -.27', null, q.rim, 0.05);
  P(c, 'M-.34 .1 C-.22 .3 .16 .34 .33 .12', null, q.rim, 0.045);
  c.rotate(-rot);
  // แสงจากบนซ้าย → เงาล่าง ทั้งดอก
  c.save(); c.rotate(rot); c.clip(WHOLE); c.rotate(-rot);
  c.fillStyle = G(c, -0.5, -1, 0.4, 1, 'rgba(255,255,255,.3)', [0.36, 'rgba(255,255,255,0)'], [0.62, `rgba(${q.sh},0)`], `rgba(${q.sh},.3)`); c.fillRect(-1.2, -1.2, 2.4, 2.4);
  c.restore(); c.restore();
}
/** ดอกตูม: โคนอยู่ที่ (x, y) ชี้ไปทาง rot (0 = ขึ้น) สูง ~2r มีกลีบเลี้ยงเขียว */
export function bud(c, x, y, r, key = 'pink', rot = 0) {
  const q = ROSES[key];
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(r, r);
  const p = P(c, 'M0 .1 C-.8 .02 -.92 -.98 -.42 -1.5 C-.2 -1.72 .1 -1.86 .24 -1.9 C.34 -1.66 .6 -1.6 .72 -1.16 C.86 -.6 .66 .02 0 .1Z', G(c, -0.8, -1, 0.8, -0.6, q.rim, q.body, q.deep));
  inside(c, p, () => {
    P(c, 'M.24 -1.9 C-.3 -1.5 -.3 -.7 .5 -.1 L1 -.2 V-1.8Z', G(c, 0, -1.6, 0, 0, q.body, q.deep)); P(c, 'M.24 -1.9 C-.26 -1.5 -.26 -.8 .4 -.16', null, `rgba(${q.sh},.34)`, 0.1);
    P(c, 'M-.5 -1.3 C-.7 -.9 -.62 -.5 -.4 -.24', null, 'rgba(255,255,255,.55)', 0.13);
  });
  P(c, 'M0 .34 C-.5 .3 -.86 -.1 -.72 -.66 C-.46 -.5 -.34 -.36 -.24 -.16 C-.16 -.5 -.08 -.7 .06 -.86 C.18 -.62 .22 -.4 .26 -.18 C.4 -.4 .52 -.5 .74 -.6 C.84 -.08 .5 .32 0 .34Z', G(c, -0.6, -0.6, 0.6, 0.3, '#9ACB68', '#5C9F48', '#39803F'));
  c.restore();
}

// ── ใบ เถา ────────────────────────────────────────────────────
/** ใบกุหลาบ: โคน (x, y) ชี้ไปทาง deg (0 = ขวา · −90 = ขึ้น) ยาว len · tone 0 อ่อน → 2 เข้ม */
export function leaf(c, x, y, deg, len, tone = 1, fat = 0.31) {
  const [hi, mid, lo] = LEAVES[tone], w = len * fat, a = (deg * Math.PI) / 180, f = Math.cos(a) < 0 ? -1 : 1;
  c.save(); c.translate(x, y); c.rotate(a); c.scale(1, f);
  const d = new Path2D(`M0 0 C${len * 0.1} ${-w * 1.18} ${len * 0.56} ${-w * 1.3} ${len} 0 C${len * 0.6} ${w * 1.24} ${len * 0.12} ${w * 1.18} 0 0Z`);
  c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(60,70,50,.16)'; c.translate(0, len * 0.05 * f); c.fill(d); c.restore();   // เงาบาง ๆ ใต้ใบ
  c.fillStyle = G(c, 0, 0, len, 0, lo, [0.34, mid], [0.8, hi], hi); c.fill(d);
  inside(c, d, () => {
    // ครึ่งล่างของใบอยู่ในเงา + ขอบบนรับแสง
    c.fillStyle = G(c, 0, 0, len, 0, lo, [0.7, mid], mid); c.globalAlpha = 0.78; c.fill(new Path2D(`M0 0 Q${len * 0.5} ${-w * 0.2} ${len} 0 L${len} ${w * 2} H0Z`)); c.globalAlpha = 1;
    if (len > 15) { c.translate(0, 1); P(c, `M${len * 0.12} ${-w * 0.62} C${len * 0.3} ${-w * 1.02} ${len * 0.58} ${-w * 0.98} ${len * 0.88} ${-w * 0.2}`, null, 'rgba(246,255,206,.5)', Math.max(1, w * 0.13)); }
  });
  c.lineCap = 'round'; P(c, `M0 0 Q${len * 0.5} ${-w * 0.2} ${len * 0.86} ${-w * 0.03}`, null, 'rgba(30,92,42,.42)', Math.max(0.9, w * 0.11));
  c.restore();
}
/** ใบหลายใบ: [x, y, องศา, ยาว, โทน] — โคนใบต้องอยู่ใต้ดอกหรือบนเถาเสมอ (ไม่มีใบลอย) */
export const leaves = (c, list) => { for (const [x, y, deg, len, tone] of list) leaf(c, x, y, deg, len, tone); };
/** เถา: เส้นทาง d หนา w ไล่แสงในเนื้อ */
export function vine(c, d, w = 6) {
  const p = new Path2D(d); c.save(); c.lineCap = c.lineJoin = 'round';
  P(c, p, null, '#3A7B3C', w); P(c, p, null, '#5D9E48', w * 0.66);
  c.translate(-w * 0.14, -w * 0.14); P(c, p, null, 'rgba(190,224,128,.75)', w * 0.2); c.restore();
}
/** ดอกจิ๋วห้ากลีบ */
export function tiny(c, x, y, r, col = '#FFF8EA', eye = '#F5B94E', rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(r, r);
  for (const [dy, fill] of [[0.14, 'rgba(26,72,34,.3)'], [0, col]]) for (let i = 0; i < 5; i++) { c.save(); c.translate(0, dy); c.rotate((i * TAU) / 5); P(c, 'M0 0 C-.62 -.3 -.5 -1 -.12 -.98 Q0 -.86 .12 -.98 C.5 -1 .62 -.3 0 0Z', fill); c.restore(); }
  E(c, 0, 0, 0.42, 0.42, 'rgba(240,150,110,.22)'); E(c, 0, 0, 0.24, 0.24, eye); E(c, -0.06, -0.07, 0.09, 0.08, '#FFF0B4');
  c.restore();
}

// ── พุ่ม แปลง ──────────────────────────────────────────────────
const rnd = (seed) => { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
/** พุ่มกลมตัดแต่ง: กลาง (x, y) รัศมี rx, ry ตัดเรียบที่ y = floor */
export function bush(c, x, y, rx, ry, floor, seed = 1) {
  const p = new Path2D(), n = Math.round((rx + ry) / 7.4), rand = rnd(seed);
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU, q = (rx + ry) * 0.092 * (0.9 + 0.3 * rand()), px = x + Math.cos(a) * (rx - q * 0.7), py = y + Math.sin(a) * (ry - q * 0.7); p.moveTo(px + q, py); p.arc(px, py, q, 0, TAU); }
  p.moveTo(x + rx * 0.95, y); p.ellipse(x, y, rx * 0.95, ry * 0.95, 0, 0, TAU);
  if (floor > y) { p.rect(x - rx * 0.95, y, rx * 1.9, floor - y); for (let q = y; q < floor; q += 13) for (const d of [-1, 1]) { const r = 8 + 4 * rand(); p.moveTo(x + d * rx * 0.93 + r, q); p.arc(x + d * rx * 0.93, q, r, 0, TAU); } }
  c.save(); c.beginPath(); c.rect(x - rx * 1.3, y - ry * 1.4, rx * 2.6, floor - y + ry * 1.4); c.clip();
  c.fillStyle = G(c, x - rx * 0.2, y - ry, x + rx * 0.2, floor, '#B9DD72', [0.3, '#8CC658'], [0.64, '#5DA148'], '#3C813F'); c.fill(p, 'nonzero');
  inside(c, p, () => {
    // กลุ่มใบ: แต้มสว่างด้านบนซ้าย แต้มเงาด้านล่าง
    for (let i = 0, m = Math.round((rx * (floor - y + ry)) / 95); i < m; i++) {
      const u = rand() * 2 - 1, v = rand(), px = x + u * rx, py = y - ry + v * (floor - y + ry), light = v < 0.42 + 0.2 * rand();
      c.save(); c.translate(px, py); c.rotate(rand() * 2 - 1); c.globalAlpha = light ? 0.5 : 0.34;
      P(c, 'M-7 2 C-6 -4 -1 -6 6 -3 C4 3 -1 6 -7 2Z', light ? '#D5EE93' : '#2F743A'); c.restore();
    }
    const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.55, 0, x - rx * 0.35, y - ry * 0.55, rx * 1.1); g.addColorStop(0, 'rgba(240,255,190,.42)'); g.addColorStop(1, 'rgba(240,255,190,0)'); c.fillStyle = g; c.fillRect(x - rx * 1.3, y - ry * 1.3, rx * 2.6, ry * 2.6);
  });
  c.restore();
}
/** แปลงเตี้ย: ใบแน่น ๆ ตั้งแต่ x0 ถึง x1 โคนอยู่ที่ floor สูง h (ใบแถวหน้าทับโคน) */
export function hedge(c, x0, x1, floor, h, seed = 1, size = 24) {
  const rand = rnd(seed), w = x1 - x0;
  c.save(); c.beginPath(); c.rect(x0 - size * 2, floor - h * 3, w + size * 4, h * 3); c.clip();
  c.fillStyle = G(c, 0, floor - h, 0, floor, '#579B46', '#2F713A'); c.beginPath(); c.roundRect(x0 + 5, floor - h * 0.8, w - 10, h, h * 0.3); c.fill();
  // แถวหลัง (ชี้ขึ้น สีอ่อน) → แถวหน้า (แผ่ลง สีเข้ม) · โคนใบทุกใบอยู่ในเนื้อแปลง
  for (let row = 0; row < 5; row++) {
    const k = row / 4, y = floor - h * (0.74 - k * 0.66), n = Math.round(w / (size * 0.52));
    for (let i = 0; i <= n; i++) {
      const u = Math.max(0, Math.min(1, (i + (row % 2) * 0.5) / n)), x = x0 + 8 + (w - 16) * u, out = (u - 0.5) * 2, turn = (rand() - 0.5) * (70 + 50 * k);
      const deg = -90 + out * (58 + 62 * k) + turn + (k > 0.6 ? (out + (rand() - 0.5) * 0.6 < 0 ? -1 : 1) * 60 * k : 0);
      leaf(c, x, y + (rand() - 0.5) * 5, deg, size * (0.82 + 0.34 * rand()) * (1 - 0.2 * k), rand() < 0.55 - 0.5 * k ? 0 : rand() < 0.75 - 0.35 * k ? 1 : 2);
    }
  }
  c.fillStyle = G(c, 0, floor - h * 0.42, 0, floor, 'rgba(24,70,40,0)', 'rgba(24,70,40,.3)'); c.globalCompositeOperation = 'source-atop'; c.fillRect(x0 - size, floor - h * 0.42, w + size * 2, h * 0.42);
  c.restore();
}
