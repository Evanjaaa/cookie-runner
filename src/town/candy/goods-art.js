// src/town/candy/goods-art.js
// ─────────────────────────────────────────────────────────────
// ภาพสายไหม 5 รูป กับลูกโป่ง 5 แบบ (ผู้ใช้ 24 ธ.ค. 2026 ตามภาพ "ชุดไอเทมสายไหมและลูกโป่งแมวสีพาสเทล")
// พิกัด: กลางก้อน = 0,0 · ก้อนกว้างราว 100 · ไม้สายไหมปลายล่างอยู่ที่ y = STICK · ปมลูกโป่งอยู่ที่ y = KNOT
// ขอบฟูของสายไหมสร้างจากจุดรอบรูป (outline) จึงไล่จากก้อนกลมเป็นรูปที่เลือกได้ตอนหุ่นปั่น (flossGrow)
// ไม่มีเส้นขอบตัด: ขอบเข้มเป็นสีเดียวกับเนื้อ ฟุ้งเข้าด้านใน
// ─────────────────────────────────────────────────────────────
import { TAU, G, P, E, inside } from '../cafe/parts.js';
import { bake, put, scaleOf } from '../picnic/bake.js';

export const STICK = 76, KNOT = 47;
export const HUE = {
  pink:   { a: '#FFEAF1', b: '#FFC9DA', c: '#FB9FBC', d: '#DD6C92', ink: '#8C3752', in: '#FF9FB4', s: '221,108,146' },
  yellow: { a: '#FFFADB', b: '#FFEA9C', c: '#F8CE5C', d: '#D69A30', ink: '#80500F', in: '#F8B84E', s: '206,142,36' },
  blue:   { a: '#EAF6FF', b: '#C2E4FF', c: '#90C8F8', d: '#5B97D2', ink: '#335C8E', in: '#8FB8F0', s: '78,136,200' },
  purple: { a: '#F8EBFF', b: '#E4C8FB', c: '#C89CF0', d: '#9966CA', ink: '#61388C', in: '#D39AF0', s: '146,92,200' },
  mint:   { a: '#E8FCEF', b: '#C2F2D1', c: '#92DBAB', d: '#56AB7A', ink: '#28684B', in: '#7FCFA0', s: '76,162,112' },
  white:  { a: '#FFFEFB', b: '#FFF2E9', c: '#F8DBD2', d: '#D8AB9F', ink: '#7C4B3E', in: '#FFB9C2', s: '206,150,132' },
};

/** แปะภาพอบชิ้น key — ความละเอียดปัดขึ้นเป็นขั้น (×1.3) ของชิ้นเดียวกันจึงใช้ได้พร้อมกันหลายขนาดโดยไม่ต้องอบใหม่ทุกเฟรม */
export function stamp(c, key, box, draw, max = 5) {
  const k = 1.3 ** Math.ceil(Math.log(Math.max(0.12, scaleOf(c, max))) / Math.log(1.3) - 0.05);
  put(c, bake(`${key}@${k.toFixed(2)}`, box, k, draw));
}

// ── รูปทรง ─────────────────────────────────────────────────────
const star = (R, r, k, rot = -Math.PI / 2) => {   // ดาวปลายมน: แต่ละปลายเป็นเส้นโค้งผ่านจุดสองข้าง
  const at = (q, a) => [q * Math.cos(a), q * Math.sin(a)], o = [];
  for (let i = 0; i < 5; i++) {
    const a = rot + (i * TAU) / 5, v = a + TAU / 10, t = at(R, a), v0 = at(r, a - TAU / 10), v1 = at(r, v), L = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
    const e0 = L(v0, t, 1 - k), e1 = L(t, v1, k), m0 = L(v0, t, 0.22), m1 = L(t, v1, 0.78);
    if (!i) o.push(`M${m0.join(' ')}`);
    o.push(`C${[...L(m0, e0, 0.5), ...L(m0, e0, 0.8), ...e0].join(' ')}`, `C${[...L(e0, t, 0.72), ...L(e1, t, 0.72), ...e1].join(' ')}`, `C${[...L(e1, m1, 0.2), ...L(e1, m1, 0.6), ...m1].join(' ')}`);
    const n = at(R, a + TAU / 5), m2 = L(v1, n, 0.22); o.push(`C${[...L(m1, v1, 0.7), ...L(m2, v1, 0.7), ...m2].join(' ')}`);
  }
  return o.join('') + 'Z';
};
const FLOSS = {
  cat: 'M-41 -17 C-45 -30 -42 -45 -34 -45 C-27 -45 -19 -38 -13 -33 C-6 -35 6 -35 13 -33 C19 -38 27 -45 34 -45 C42 -45 45 -30 41 -17 C49 -8 52 4 49 14 C45 31 26 41 0 41 C-26 41 -45 31 -49 14 C-52 4 -49 -8 -41 -17Z',
  star: star(57, 33, 0.42),
  cloud: 'M-34 33 C-58 36 -60 3 -39 1 C-44 -20 -26 -29 -15 -22 C-12 -46 21 -48 25 -22 C40 -27 48 -8 41 2 C60 3 58 36 34 33 C24 41 9 39 1 34 C-8 41 -24 41 -34 33Z',
  heart: 'M0 -27 C8 -46 46 -48 50 -18 C52 9 24 29 0 44 C-24 29 -52 9 -50 -18 C-46 -48 -8 -46 0 -27Z',
  fish: 'M-52 2 C-52 -22 -33 -39 -10 -39 C9 -39 21 -27 28 -12 C33 -20 41 -27 49 -26 C56 -25 51 -10 43 1 C51 11 57 25 49 27 C41 28 33 21 28 13 C21 29 9 40 -10 40 C-35 40 -52 25 -52 2Z',
};
const BALL = {
  cat: 'M-41 -15 C-46 -32 -43 -46 -36 -46 C-28 -46 -20 -39 -15 -34 C-6 -37 6 -37 15 -34 C20 -39 28 -46 36 -46 C43 -46 46 -32 41 -15 C50 -5 53 8 48 19 C41 35 24 41 0 41 C-24 41 -41 35 -48 19 C-53 8 -50 -5 -41 -15Z',
  star: star(58, 36, 0.36),
  moon: 'M19 -46 C-20 -49 -48 -26 -46 5 C-44 34 -16 46 8 44 C29 42 43 27 45 13 C46 7 40 7 35 9 C17 16 -1 5 0 -15 C1 -27 11 -35 20 -40 C25 -43 24 -46 19 -46Z',
  heart: 'M0 -25 C7 -46 46 -48 50 -18 C52 9 24 29 0 42 C-24 29 -52 9 -50 -18 C-46 -48 -7 -46 0 -25Z',
  paw: 'M0 -34 C5 -45 28 -49 34 -35 C37 -28 36 -24 34 -19 C45 -24 55 -13 53 1 C51 14 43 19 37 19 C36 36 22 42 0 42 C-22 42 -36 36 -37 19 C-43 19 -51 14 -53 1 C-55 -13 -45 -24 -34 -19 C-36 -24 -37 -28 -34 -35 C-28 -49 -5 -45 0 -34Z',
};
/** จุด n จุดห่างเท่ากันรอบรูป (path เป็น M/C/Z พิกัดเต็ม) เริ่มจากจุดบนสุดของแนวกลาง ให้จุดของทุกรูปเรียงตรงกัน */
function points(d, n) {
  const f = d.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number), raw = [];
  let x = f[0], y = f[1];
  for (let i = 2; i + 5 < f.length + 0.5; i += 6) {
    const [a, b, e, g, u, v] = f.slice(i, i + 6);
    for (let j = 1; j <= 24; j++) { const t = j / 24, s = 1 - t; raw.push([s * s * s * x + 3 * s * s * t * a + 3 * s * t * t * e + t * t * t * u, s * s * s * y + 3 * s * s * t * b + 3 * s * t * t * g + t * t * t * v]); }
    x = u; y = v;
  }
  let k = 0, best = 1e9; raw.forEach(([p, q], i) => { const m = Math.abs(p) * 3 + q; if (m < best) { best = m; k = i; } });
  const loop = [...raw.slice(k), ...raw.slice(0, k + 1)], at = [0];
  for (let i = 1; i < loop.length; i++) at.push(at[i - 1] + Math.hypot(loop[i][0] - loop[i - 1][0], loop[i][1] - loop[i - 1][1]));
  const L = at[at.length - 1], out = []; let j = 1;
  for (let i = 0; i < n; i++) { const s = (L * i) / n; while (at[j] < s) j++; const u = (s - at[j - 1]) / (at[j] - at[j - 1] || 1); out.push([loop[j - 1][0] + (loop[j][0] - loop[j - 1][0]) * u, loop[j - 1][1] + (loop[j][1] - loop[j - 1][1]) * u]); }
  return out;
}
const NP = 104, STEP = 4, pts = new Map();
const outline = (id) => { if (!pts.has(id)) pts.set(id, id === 'ball' ? Array.from({ length: NP }, (_, i) => [Math.sin((i / NP) * TAU) * 40, -Math.cos((i / NP) * TAU) * 40]) : points(FLOSS[id], NP)); return pts.get(id); };
/** ขอบฟู: หยักนุ่มไม่เท่ากันรอบรูป (k = ขนาดหยัก) */
const BUMP = [4, 3, 4, 5, 3, 4, 4, 3, 5, 4, 3, 5, 4, 4, 3, 5, 4, 3, 4, 5, 3, 4, 4, 5, 4, 5], AMP = [1, 0.7, 1.15, 1.3, 0.75, 1.1, 0.9, 0.7, 1.35, 1, 0.8, 1.25, 0.95];
function fluff(q, k = 1) {
  const p = new Path2D(), n = q.length; p.moveTo(q[0][0], q[0][1]);
  for (let i = 0, j = 0; i < n; j++) {
    const w = BUMP[j % BUMP.length], e = Math.min(n, i + w), a = q[i], b = q[e % n], m = q[Math.floor((i + e) / 2) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, o = 3.1 * k * AMP[j % AMP.length];
    const u = 2 * m[0] - (a[0] + b[0]) / 2, v = 2 * m[1] - (a[1] + b[1]) / 2, ox = (dy / l) * o * 1.35, oy = (-dx / l) * o * 1.35;
    p.bezierCurveTo(a[0] + (u - a[0]) * 0.55 + ox, a[1] + (v - a[1]) * 0.55 + oy, b[0] + (u - b[0]) * 0.55 + ox, b[1] + (v - b[1]) * 0.55 + oy, b[0], b[1]); i = e;
  }
  p.closePath(); return p;
}
export const soft = (c, x, y, rx, ry, col, a = 1) => {   // ก้อนฟุ้งขอบจาง
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  g.addColorStop(0, col + 'FF'); g.addColorStop(0.45, col + 'B4'); g.addColorStop(0.8, col + '30'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
};
/** เงาขอบล่างขวา: ส่วนของรูปที่อยู่นอกรูปเดิมซึ่งเลื่อนไป (dx, dy) */
const crescent = (c, p, dx, dy, col) => { const q = new Path2D('M-200 -200H200V200H-200Z'); q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy])); c.fillStyle = col; c.fill(q, 'evenodd'); };

export function drawStick(c, y0 = 30, y1 = STICK, w = 9) {
  c.save(); const p = new Path2D(); p.roundRect(-w / 2, y0, w, y1 - y0, w * 0.46);
  P(c, p, G(c, -w / 2, 0, w / 2, 0, '#E9B177', '#FFE3B8', [0.62, '#F6CD98'], '#CF8F55'));
  inside(c, p, () => { c.fillStyle = G(c, 0, y0, 0, y0 + 24, 'rgba(140,76,40,.42)', 'rgba(140,76,40,0)'); c.fillRect(-w, y0, w * 2, 26); P(c, `M${-w} ${y1 - 3} Q0 ${y1 + 3} ${w} ${y1 - 3}`, null, 'rgba(150,86,44,.35)', 3); });
  c.restore();
}
const smile = (c, x, y, s, ink, w = 3.6) => { c.lineCap = 'round'; P(c, `M${x - 7 * s} ${y + 2.6 * s} C${x - 5.4 * s} ${y - 5.6 * s} ${x + 5.4 * s} ${y - 5.6 * s} ${x + 7 * s} ${y + 2.6 * s}`, null, ink, w * s); };
const muzzle = (c, x, y, s, ink) => { c.lineCap = c.lineJoin = 'round'; P(c, `M${x - 6.4 * s} ${y + 0.4 * s} C${x - 6 * s} ${y + 5 * s} ${x - 0.6 * s} ${y + 4.6 * s} ${x} ${y} C${x + 0.6 * s} ${y + 4.6 * s} ${x + 6 * s} ${y + 5 * s} ${x + 6.4 * s} ${y + 0.4 * s}`, null, ink, 2.6 * s); };
const whisk = (c, s, ink) => { c.lineCap = 'round'; for (const d of [-1, 1]) for (const [y, e] of [[0, -0.6], [8, 1.8]]) P(c, `M${d * 27 * s} ${(3 + y) * s} L${d * 38 * s} ${(3 + y + e) * s}`, null, ink, 2.7 * s); };

// ── สายไหม ─────────────────────────────────────────────────────
// ปุยน้ำตาล: ก้อนนูนเล็ก ๆ ซ้อนกัน [x, y, กว้าง, สูง, เอียง] — แต่ละก้อนสว่างด้านบน เงาอ่อนใต้ก้อน
const PUFF = [[-31, -24, 15, 10, -0.5], [31, -26, 15, 10, 0.3], [0, -24, 20, 11, -0.3], [-34, 2, 16, 11, -0.6], [32, 0, 18, 11, -0.5], [-3, -3, 23, 12, -0.45], [-24, 21, 20, 11, -0.35], [22, 21, 21, 11, -0.4], [0, 34, 20, 9, -0.1], [-46, 20, 11, 8, -0.4], [46, 18, 11, 9, -0.3]];
function puffs(c, h) {
  c.lineCap = 'round';
  for (const [x, y, w, t, r] of PUFF) {
    c.save(); c.translate(x, y); c.rotate(r);
    for (const [b, a] of [[8, 0.05], [5, 0.07], [2.6, 0.1]]) { c.strokeStyle = `rgba(${h.s},${a})`; c.lineWidth = b; c.beginPath(); c.ellipse(0, 0, w, t, 0, 0.12 * Math.PI, 0.86 * Math.PI); c.stroke(); }
    soft(c, -w * 0.12, -t * 0.34, w * 0.95, t * 0.95, h.a, 0.8); soft(c, -w * 0.3, -t * 0.62, w * 0.5, t * 0.4, '#FFFFFF', 0.5);
    c.restore();
  }
}
function flossBody(c, q, h, face, spin = 0, k = 1) {
  const p = fluff(q, k);
  P(c, p, G(c, -26, -46, 24, 44, h.a, h.b, [0.62, h.b], h.c));
  inside(c, p, () => {
    crescent(c, p, -4, -9, `rgba(${h.s},.2)`); crescent(c, p, -2, -4.5, `rgba(${h.s},.2)`);
    c.save(); c.rotate(spin); puffs(c, h); c.restore();
    for (const [w, a] of [[7, 0.12], [4, 0.2], [1.8, 0.42]]) P(c, p, null, `rgba(${h.s},${a})`, w);
    soft(c, -24, -26, 15, 9, '#FFFFFF', 0.75);
    if (face === 'cat') {
      for (const s of [-1, 1]) { c.save(); c.scale(s, 1); const e = new Path2D('M20 -28 C25 -34 31 -38 34 -37 C38 -35 38 -26 36 -18 C32 -24 26 -27 20 -28Z'); P(c, e, h.in); for (const [w, a] of [[5, 0.16], [2.4, 0.2]]) P(c, e, null, `rgba(${h.s},${a})`, w); c.restore(); }
      for (const s of [-1, 1]) { soft(c, s * 27, 11, 8, 5, h.in, 0.55); smile(c, s * 18, 0, 0.98, h.ink); }
      muzzle(c, 0, 4, 0.92, h.ink); whisk(c, 1, `rgba(${h.s},.95)`);
    } else if (face === 'fish') {
      E(c, -28, -4, 5.4, 6, h.ink); E(c, -29.8, -6.4, 1.8, 2, '#fff'); soft(c, -22, 9, 8, 5, h.in, 0.6); c.lineCap = 'round';
      P(c, 'M-2 -16 C6 -14 7 -6 2 -3 C9 -1 9 8 2 10 C7 12 5 19 -1 20', null, `rgba(${h.s},.85)`, 3.2); P(c, 'M14 -8 C21 -5 21 6 14 9', null, `rgba(${h.s},.7)`, 3);
    }
  });
}
const flossArt = (c, shape, hue) => { drawStick(c, shape === 'star' ? 26 : 32); flossBody(c, outline(shape), HUE[hue], shape); };
const BOX_F = [-62, -62, 124, 142];
/** สายไหมทั้งไม้ (อบเป็นภาพไว้ หมุน/ขยายได้) */
export const drawFloss = (c, shape, hue) => stamp(c, `floss:${shape}:${hue}`, BOX_F, (g) => flossArt(g, shape, hue));
/** สายไหมที่ถูกกัดไป n คำ (0–4) */
const BITES = [[36, -34, 19], [8, -42, 20], [44, 2, 20], [-26, -32, 23]];
export function drawFlossBit(c, shape, hue, n) {
  c.save();
  for (const [x, y, r] of BITES.slice(0, n)) { const q = new Path2D('M-90 -90H90V110H-90Z'); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; q.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } const m = new Path2D(); m.arc(x, y, r, 0, TAU); q.addPath(m); c.clip(q, 'evenodd'); }
  drawFloss(c, shape, hue); c.restore();
}
/** ตอนปั่น: g 0→1 = ใยบาง ๆ พอกเป็นก้อนกลม → พองเป็นรูปที่เลือก (m 0→1) */
export function flossGrow(c, shape, hue, g, m, spin) {
  drawStick(c, 16); if (g <= 0) return;
  const a = outline('ball'), b = outline(shape), r = 0.16 + 0.84 * g, q = a.map(([x, y], i) => [(x + (b[i][0] - x) * m) * (r + (1 - r) * m), (y + (b[i][1] - y) * m) * (r + (1 - r) * m) + 34 * (1 - g) * (1 - m)]);
  c.save(); c.globalAlpha *= Math.min(1, 0.5 + g); flossBody(c, q, HUE[hue], m > 0.86 ? shape : null, spin * (1 - m), r + (1 - r) * m); c.restore();
}

// ── ลูกโป่ง ─────────────────────────────────────────────────────
const SHINE = { cat: [-25, -11, 9, 5.6, -0.5], star: [-7, -29, 3.6, 9, 0.42], moon: [-27, -17, 6.4, 10, 0.55], heart: [-29, -23, 7.6, 5.4, -0.5], paw: [-21, -34, 6, 3.4, -0.5] };
function balloonArt(c, shape, hue, face) {
  const h = HUE[hue], p = new Path2D(BALL[shape]), up = shape === 'star' ? 16 : 8;
  // ปม
  const k = new Path2D(`M-2.6 ${KNOT - up} C-3.4 ${KNOT - 3} -7.6 ${KNOT + 1.6} -8 ${KNOT + 3.4} C-6 ${KNOT + 6} 6 ${KNOT + 6} 8 ${KNOT + 3.4} C7.6 ${KNOT + 1.6} 3.4 ${KNOT - 3} 2.6 ${KNOT - up}Z`);
  P(c, k, G(c, -7, 0, 7, 0, h.c, h.b, h.d)); inside(c, k, () => { c.fillStyle = G(c, 0, KNOT - 7, 0, KNOT, `rgba(${h.s},.7)`, `rgba(${h.s},0)`); c.fillRect(-10, KNOT - 9, 20, 9); P(c, `M-8 ${KNOT + 5.4} Q0 ${KNOT + 7} 8 ${KNOT + 5.4}`, null, `rgba(${h.s},.8)`, 2); });
  P(c, p, G(c, -26, -46, 26, 46, h.b, [0.42, h.c], [0.78, h.c], h.d));
  inside(c, p, () => {
    soft(c, -14, -14, 46, 38, h.b, 0.9); soft(c, -20, -20, 26, 20, h.a, 0.62);
    crescent(c, p, -6, -11, `rgba(${h.s},.3)`); crescent(c, p, -3, -5, `rgba(${h.s},.3)`);
    if (shape === 'cat') for (const s of [-1, 1]) { const e = new Path2D(`M${s * 21} -29 C${s * 26} -35 ${s * 32} -39 ${s * 35} -38 C${s * 39} -35 ${s * 38} -26 ${s * 36} -19 C${s * 32} -25 ${s * 27} -28 ${s * 21} -29Z`); P(c, e, h.in); P(c, e, null, `rgba(${h.s},.3)`, 2.4); }
    if (shape === 'paw') for (const [x, y, rx, ry, a] of [[-37, 0, 8, 9.4, -0.3], [-14, -21, 8, 10, -0.08], [14, -21, 8, 10, 0.08], [37, 0, 8, 9.4, 0.3]]) { E(c, x + 0.6, y + 1.8, rx, ry, `rgba(${h.s},.55)`, a); E(c, x, y, rx, ry, G(c, 0, y - ry, 0, y + ry, '#FFFDF2', '#FFEFD6'), a); }
    if (shape === 'paw') { const d = 'M0 -5 C10 -5 26 10 25 21 C24 30 12 28 0 28 C-12 28 -24 30 -25 21 C-26 10 -10 -5 0 -5Z'; c.save(); c.translate(0.6, 2); P(c, d, `rgba(${h.s},.5)`); c.restore(); P(c, d, G(c, 0, -5, 0, 29, '#FFFDF2', '#FFEBCF')); }
    for (const [w, a] of [[6.4, 0.14], [3.4, 0.26], [1.5, 0.5]]) P(c, p, null, `rgba(${h.s},${a})`, w);
    P(c, p, null, 'rgba(255,255,255,0)', 1);
    const [x, y, rx, ry, a] = SHINE[shape]; E(c, x, y, rx, ry, 'rgba(255,255,255,.95)', a); E(c, x - 8 * Math.cos(a) + (shape === 'star' ? 6 : 2), y + (shape === 'star' ? 14 : 11), 2.3, 3, 'rgba(255,255,255,.85)', 0.5);
    if (shape !== 'moon' && shape !== 'paw') E(c, 33, shape === 'star' ? -12 : -24, 5, 2.4, 'rgba(255,255,255,.62)', 0.6);
    if (shape === 'cat') {
      const f = face || 'laugh';
      for (const s of [-1, 1]) { soft(c, s * 30, 13, 8, 5, h.in, 0.7); if (f === 'open') { E(c, s * 18, 1, 4.4, 5.2, h.ink); E(c, s * 18 - 1.4, -1, 1.5, 1.7, '#fff'); } else smile(c, s * 19, 2, 1.02, h.ink, 3.8); }
      if (f === 'laugh') { P(c, 'M-7 10 C-6 21 6 21 7 10 C4 11 1.6 10.4 0 8.6 C-1.6 10.4 -4 11 -7 10Z', h.ink); P(c, 'M-4 15.6 C-2.6 19.6 2.6 19.6 4 15.6 C2 13.8 -2 13.8 -4 15.6Z', '#FF7E92'); }
      muzzle(c, 0, 6, 0.95, h.ink); whisk(c, 1.02, h.ink);
    }
  });
}
const BOX_B = [-62, -62, 124, 120];
/** ลูกโป่งใบเดียว ไม่มีเชือก (เชือกวาดสดด้วย string) */
export const drawBalloon = (c, shape, hue, face) => stamp(c, `ball:${shape}:${hue}:${face || ''}`, BOX_B, (g) => balloonArt(g, shape, hue, face));
/** เชือกจากปม (x0,y0) ถึงมือ (x1,y1) · bend = โก่ง, w = หนา */
export function string(c, x0, y0, x1, y1, bend = 0, w = 1.1, col = '#B98474') {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = w;
  c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(x0 + bend * 0.7, y0 + (y1 - y0) * 0.34, mx * 0.4 + x1 * 0.6 - bend, my + (y1 - y0) * 0.16, x1, y1); c.stroke();
}
/** ภาพลูกโป่งพร้อมเชือกหยิก (ไอคอนในหน้าสั่ง) */
export function balloonIcon(c, shape, hue) { P(c, `M0 ${KNOT + 4} C3 ${KNOT + 14} -7 ${KNOT + 20} -5 ${KNOT + 30} C-3 ${KNOT + 38} 4 ${KNOT + 40} 1 ${KNOT + 50}`, null, '#B07A66', 2.2); drawBalloon(c, shape, hue); }
