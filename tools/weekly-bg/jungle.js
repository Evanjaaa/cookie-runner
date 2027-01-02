// tools/weekly-bg/jungle.js — ต้นฉบับภาพด่าน 2 "ป่ากล้วยลึกลับ" (ผู้ใช้ 28 ธ.ค. 2026) แบบระบาย ไม่มีเส้นขอบ แสงเข้าจากซ้ายบน
//   ใบ/ลำต้น/หญ้าใช้ตัววาดของด่าน 1 (banana-tree.js, meadow.js) ในชุดสีมรกต · ที่เพิ่มใหม่: เถาวัลย์ เฟิร์น พุ่มใบ เห็ด หินมอส น้ำตก เพดานใบไม้
import { TAU, clamp, mix, smooth, rng, noise, fbm, rgb, mixc, css, ramp, sheet, lg, glow, oval } from './brush.js';
import { leaf, paintTree, flatLeaf, flatTree, tussock, blossom } from './banana-tree.js';
import { paintMeadow } from './meadow.js';
import { DEEP, WOODS, FLOOR, TALL_TREES, ROOF, VINES, UNDER, SPRINGS } from '/src/render/jungle-art.js';

const FOG = rgb('#C4EEDB');
const LEAF = ramp([[0, '#0A4C40'], [0.2, '#0F6E4E'], [0.42, '#1F9A58'], [0.62, '#52C25C'], [0.8, '#9CE064'], [1, '#F0FA94']]);
const SHADE = ramp([[0, '#0B4745'], [0.3, '#146C55'], [0.6, '#2F9964'], [0.85, '#6AC777'], [1, '#C2EC9A']]);
const EMERALD = {
  top: LEAF, back: SHADE, rim: ['#E0F682', '#12704A'], rib: ['#3E9A6C', '#3FA04F', '#A5DD95', '#E4F5A0'],
  bark: ramp([[0, '#5C4433'], [0.28, '#936A41'], [0.55, '#C4955D'], [0.8, '#E9C587'], [1, '#FFECB9']]), moss: ramp([[0, '#2C6243'], [0.4, '#5B9B4F'], [0.75, '#A5CD69'], [1, '#E5F1A2']]),
};
const TURF = ramp([[0, '#0F6A4A'], [0.25, '#1F8E52'], [0.5, '#4BB457'], [0.75, '#8AD75F'], [1, '#DCF68E']]);
const VINE = ramp([[0, '#1B5A38'], [0.35, '#3F8A3E'], [0.65, '#7DBB48'], [1, '#D9EF86']]);
const ROCK = ramp([[0, '#3E5D66'], [0.3, '#5F8085'], [0.55, '#8CA7A6'], [0.8, '#BFD0C6'], [1, '#F1F4E4']]);
const tuft = (c, x, y, h, R, o = {}) => tussock(c, x, y, h, R, { tone: TURF, mist: FOG, ...o });

// ── เถาวัลย์ ──
/** เส้นเถาตามเส้นทาง path(t) → [x, y] · อวบกลางเรียวปลาย มีแสงด้านซ้ายบน */
function cord(c, path, w, { k = 0, taper = 0.45, lit = 0, n = 60 } = {}) {
  const P = Array.from({ length: n + 1 }, (_, i) => path(i / n)); c.lineCap = c.lineJoin = 'round';
  for (const [l, s, o] of [[0.12, 1, 0.22], [0.42, 0.82, 0], [0.72, 0.42, -0.16], [0.95, 0.16, -0.24]]) for (let i = 0; i < n; i++) {
    const t = i / n, ww = w * mix(1, taper, t) * (0.92 + 0.16 * noise(t * 14, w)); c.strokeStyle = css(mixc(VINE(clamp(l + lit + 0.1 * (noise(t * 9, 3) - 0.5))), FOG, k)); c.lineWidth = Math.max(0.4, ww * s);
    c.beginPath(); c.moveTo(P[i][0] + o * ww, P[i][1] + o * ww); c.lineTo(P[i + 1][0] + o * ww, P[i + 1][1] + o * ww); c.stroke();
  }
}
/** ใบเถารูปหัวใจ ก้านที่ (x, y) ปลายชี้มุม a (0 = ลง) */
function heart(c, x, y, s, a, lit = 0, k = 0) {
  const z = (l) => css(mixc(LEAF(clamp(l + lit)), FOG, k)); c.save(); c.translate(x, y); c.rotate(-a);
  c.strokeStyle = z(0.5); c.lineWidth = s * 0.09; c.beginPath(); c.moveTo(0, -s * 0.22); c.lineTo(0, s * 0.2); c.stroke();
  for (const g of [-1, 1]) {
    c.beginPath(); c.moveTo(0, s * 0.2); c.bezierCurveTo(g * s * 0.16, s * 0.0, g * s * 0.52, s * 0.06, g * s * 0.46, s * 0.42); c.bezierCurveTo(g * s * 0.42, s * 0.72, g * s * 0.14, s * 0.9, 0, s * 1.16); c.closePath();
    c.fillStyle = lg(c, 0, 0, g * s * 0.2, s * 1.1, g < 0 ? [[0, z(0.62)], [0.5, z(0.78)], [1, z(0.96)]] : [[0, z(0.32)], [0.55, z(0.5)], [1, z(0.68)]]); c.fill();
  }
  c.strokeStyle = css(mixc(rgb('#E9F8AE'), FOG, k), 0.85); c.lineWidth = Math.max(0.5, s * 0.05); c.beginPath(); c.moveTo(0, s * 0.18); c.lineTo(0, s * 1.02); c.stroke();
  c.lineWidth = Math.max(0.35, s * 0.03); c.strokeStyle = css(mixc(rgb('#E9F8AE'), FOG, k), 0.4); for (const g of [-1, 1]) for (const v of [0.36, 0.58]) { c.beginPath(); c.moveTo(0, s * (v + 0.06)); c.quadraticCurveTo(g * s * 0.16, s * v, g * s * 0.3, s * (v + 0.02)); c.stroke(); }
  c.restore();
}
export function creeper(c, path, len, w, { seed = 1, k = 0, lit = 0, size = 15, from = 0.08, gap = 19 } = {}) {
  const R = rng(seed), n = Math.max(1, Math.round(len * (1 - from) / gap)), L = [];
  for (let i = 0; i < n; i++) { const t = from + (1 - from) * (i + 0.3 + R() * 0.4) / n, g = i % 2 ? 1 : -1; L.push([t, g, size * (0.72 + R() * 0.5) * mix(1.08, 0.78, t), g * (0.5 + R() * 0.6), R() * 0.3 - 0.16]); }
  for (const [t, g, s, a, l] of L) if (l < -0.02) { const [x, y] = path(t); heart(c, x + g * w * 0.4, y, s, a, lit + l - 0.1, k); }
  cord(c, path, w, { k, lit });
  for (const [t, g, s, a, l] of L) if (l >= -0.02) { const [x, y] = path(t); heart(c, x + g * w * 0.4, y, s, a, lit + l, k); }
  if (from < 0.5) { const [x, y] = path(1); heart(c, x, y - 1, size * 0.8, 0.1, lit + 0.1, k); }
}
/** เถาพันรอบลำต้น: เห็นเฉพาะช่วงที่พาดด้านหน้า */
const wrapVine = (T) => (c, x, y) => {
  const mid = (v) => x + T.lean * v * v * 0.75 + T.lean * 0.25 * v, half = (v) => T.w * (0.5 - 0.17 * v + 0.13 * Math.pow(1 - v, 5)), big = T.w > 32;
  [[0.05, 0.27, 1], [0.35, 0.55, 1], [0.64, 0.8, 1]].forEach(([a, b], i) => {
    const path = (t) => { const v = mix(a, b, t), u = -Math.cos(Math.PI * t) * 1.12; return [mid(v) + u * half(v), y - T.h * v - 4 * Math.sin(Math.PI * t)]; };
    // ตัวเถาตัดตามเงาลำต้น ปลายสองข้างจึงอ้อมหายไปข้างหลัง ไม่เป็นท่อนลอย
    c.save(); c.beginPath(); for (let j = 0; j <= 20; j++) c.lineTo(mid(j / 20) - half(j / 20) - 0.6, y - T.h * j / 20); for (let j = 20; j >= 0; j--) c.lineTo(mid(j / 20) + half(j / 20) + 0.6, y - T.h * j / 20); c.closePath(); c.clip();
    c.globalAlpha = 0.45; c.translate(1.5, 5); cord(c, path, T.w * 0.13, { taper: 1, lit: -0.6, k: T.k || 0, n: 30 }); c.translate(-1.5, -5); c.globalAlpha = 1; cord(c, path, T.w * 0.13, { taper: 1, k: T.k || 0, n: 30 }); c.restore();
    const S = big ? 17 : 10; for (const [t, g, s, l] of [[0.1, -1, 1, 0], [0.3, 1, 0.72, -0.08], [0.5, -1, 0.85, 0.06], [0.74, 1, 0.8, -0.04], [0.92, 1, 1.05, 0.04], [0.97, -1, 0.7, -0.1]]) { const [X, Y] = path(t); heart(c, X, Y, S * s * (0.9 + 0.2 * noise(i * 3 + t * 9, T.seed)), g * (0.5 + 0.5 * noise(t * 7, i)), l, T.k || 0); }
  });
};

// ── เฟิร์น หน่อ พุ่ม ──
function frond(c, x, y, { el, side, L, drop, w, lit = 0, k = 0, seed = 1 }) {
  const N = Math.round(L / 1.7), P = []; let a = el * Math.PI / 180, px = x, py = y;
  for (let i = 0; i <= N; i++) { P.push([px, py, a]); px += Math.cos(a) * side * L / N; py -= Math.sin(a) * L / N; a -= drop * (0.3 + 1.6 * i / N) / N; }
  const z = (l) => css(mixc(LEAF(clamp(l + lit)), FOG, k));
  for (const s of [1, 0]) for (let i = 3; i < N; i += 2) {   // ใบย่อยสองข้างแกน ข้างล่างในร่มก่อน
    const t = i / N, [bx, by, b] = P[i], q = w * Math.pow(Math.sin(Math.PI * Math.pow(clamp(t * 0.97 + 0.03), 0.6)), 0.8) * (0.9 + 0.2 * noise(i, seed)), dir = b + (s ? -1 : 1) * 1.02, ex = bx + Math.cos(dir) * side * q, ey = by - Math.sin(dir) * q + (s ? q * 0.12 : 0), m = Math.max(1.8, 4.6 * L / 90);
    const nx = -(ey - by) / (q || 1) * m * 0.62, ny = (ex - bx) / (q || 1) * m * 0.62, l = (s ? 0.34 : 0.58) + 0.2 * t + (noise(i * 1.7, seed) - 0.5) * 0.14 + (side < 0 ? 0.04 : -0.02);
    c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(mix(bx, ex, 0.4) + nx, mix(by, ey, 0.4) + ny, ex, ey); c.quadraticCurveTo(mix(bx, ex, 0.4) - nx, mix(by, ey, 0.4) - ny, bx, by); c.fillStyle = lg(c, bx, by, ex, ey, [[0, z(l - 0.18)], [0.6, z(l + 0.04)], [1, z(l + 0.24)]]); c.fill();
  }
  for (let i = 0; i < N; i++) { c.strokeStyle = z(0.82); c.lineWidth = Math.max(0.5, 2.1 * (1 - i / N) * L / 100); c.beginPath(); c.moveTo(P[i][0], P[i][1]); c.lineTo(P[i + 1][0], P[i + 1][1]); c.stroke(); }
}
export function fern(c, x, y, h, wide, seed, { k = 0, lit = 0 } = {}) {
  const R = rng(seed); glow(c, x, y, wide * 0.4, 6, '#0C5A40', 0.5 * (1 - k));
  const A = [[84, 1, 0.92, 0.7, -0.16], [76, -1, 0.96, 0.9, -0.16], [62, 1, 1.02, 1.3, -0.1], [60, -1, 1.04, 1.3, -0.1], [46, 1, 1.02, 1.5, 0], [48, -1, 1, 1.5, 0], [30, 1, 0.86, 1.3, 0.06], [32, -1, 0.86, 1.3, 0.06], [70, -1, 0.66, 1.4, 0.1], [66, 1, 0.62, 1.4, 0.1]];
  for (const [el, side, l, d, z] of A) frond(c, x + side * 3, y - 2, { el: el + (R() - 0.5) * 10, side, L: h * l * (0.92 + R() * 0.16), drop: d + (R() - 0.5) * 0.3, w: h * 0.19, lit: z + lit, k, seed: seed + el });
}
/** ยอดเฟิร์นม้วน */
function curl(c, x, y, h, side, seed, lit = 0) {
  const r0 = h * 0.23, cx = x + side * r0 * 1.05, cy = y - h + r0, P = [];
  for (let i = 0; i <= 30; i++) { const t = i / 30, u = 1 - t; P.push([u * u * x + 2 * u * t * (x - side * h * 0.13) + t * t * (cx - side * r0), u * u * y + 2 * u * t * (y - h * 0.5) + t * t * cy]); }
  for (let i = 1; i <= 74; i++) { const t = i / 74, a = t * 9.6, r = r0 * Math.pow(1 - t, 0.72) + 0.4; P.push([cx - side * Math.cos(a) * r, cy - Math.sin(a) * r]); }
  const n = P.length; for (let i = 6; i < n * 0.66; i += 2) { const A = P[i], B = P[i + 1], d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / d * side * -1, ny = (B[0] - A[0]) / d * side * -1, q = h * 0.055 * (0.6 + 0.7 * noise(i, seed)); c.strokeStyle = css(LEAF(clamp(0.5 + lit + 0.3 * noise(i * 1.3, seed)))); c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(A[0], A[1]); c.lineTo(A[0] + nx * q * -1, A[1] + ny * q * -1); c.stroke(); }
  for (const [l, s, o] of [[0.3, 1, 0.2], [0.6, 0.78, 0], [0.92, 0.3, -0.2]]) for (let i = 0; i < n - 1; i++) { const w = h * 0.072 * mix(1.1, 0.42, i / n); c.strokeStyle = css(LEAF(clamp(l + lit))); c.lineWidth = w * s; c.beginPath(); c.moveTo(P[i][0] + o * w, P[i][1] + o * w); c.lineTo(P[i + 1][0] + o * w, P[i + 1][1] + o * w); c.stroke(); }
}
/** หน่อกล้วย: ใบกล้วยอ่อนแทงจากดิน */
export function sprout(c, x, y, h, seed, { k = 0, lit = 0, n = 7 } = {}) {
  const R = rng(seed); glow(c, x, y, h * 0.5, 7, '#0C5A40', 0.5 * (1 - k));
  const A = [[86, 1, 1, 0.5, 1], [74, -1, 0.98, 0.9, 1], [58, 1, 1, 1.4, 0], [54, -1, 1.02, 1.4, 0], [34, 1, 0.92, 1.5, 0], [36, -1, 0.9, 1.5, 0], [66, -1, 0.7, 1.3, 0]].slice(0, n);
  A.forEach(([el, side, l, d, b], i) => leaf(c, x + side * 2, y, { el: el + (R() - 0.5) * 12, side, L: h * l * (0.94 + R() * 0.12), drop: d + (R() - 0.5) * 0.3, w: h * 0.17, seed: seed * 13 + i, back: b, k, tear: 0.55, pet: 0.12, mist: FOG, pal: EMERALD, lit: lit + (i - 3) * 0.02 }));
}
/** พุ่มไม้: ใบรีเล็กซ้อนกันเป็นก้อน บนซ้ายสว่าง ล่างจมเงา */
export function bush(c, x, y, w, h, seed, { k = 0, lit = 0, size = 1, mist = FOG, tone = LEAF } = {}) {
  const R = rng(seed), top = (u) => h * Math.pow(1 - Math.pow(Math.abs(u), 2.6), 0.6) * (0.78 + 0.3 * noise(u * 2.6 + seed * 3, seed)), z = (l) => css(mixc(tone(clamp(l)), mist, k));
  glow(c, x, y, w * 0.5, 6, '#0C5A40', 0.5 * (1 - k)); c.fillStyle = z(0.1 + lit); c.beginPath(); c.moveTo(x - w * 0.48, y); for (let i = 0; i <= 40; i++) { const u = i / 20 - 1; c.lineTo(x + u * w * 0.48, y - top(u) * 0.86); } c.lineTo(x + w * 0.48, y); c.closePath(); c.fill();
  const n = Math.round(w * h / 21 / size), L = Array.from({ length: n }, () => { const u = R() * 2 - 1, v = Math.pow(R(), 0.8); return [u, v, R()]; }).sort((a, b) => b[1] - a[1]);   // ยอดก่อน แล้วไล่ลงหน้า
  for (const [u, v, r] of L) {
    const px = x + u * w * 0.48, py = y - top(u) * v, a = u * 1.1 + (r - 0.5) * 1.3, s = (6.5 + r * 5) * size, clump = fbm(px * 0.035 + seed, py * 0.05, 2), l = 0.16 + 0.42 * v - u * 0.12 + (clump - 0.5) * 0.75 + (r - 0.5) * 0.16 + lit;
    c.save(); c.translate(px, py); c.rotate(a); c.beginPath(); c.moveTo(0, s * 0.3); c.quadraticCurveTo(-s * 0.42, -s * 0.25, 0, -s); c.quadraticCurveTo(s * 0.42, -s * 0.25, 0, s * 0.3); c.fillStyle = lg(c, -s * 0.3, -s, s * 0.3, s * 0.3, [[0, z(l + 0.2)], [0.5, z(l + 0.02)], [1, z(l - 0.14)]]); c.fill();
    c.strokeStyle = z(l + 0.26); c.globalAlpha = 0.5; c.lineWidth = 0.5; c.beginPath(); c.moveTo(0, s * 0.2); c.lineTo(0, -s * 0.86); c.stroke(); c.restore();
  }
}

// ── เห็ด ดอกไม้ หิน ──
const CAPS = {
  amber: { cap: ramp([[0, '#A8461F'], [0.3, '#DE7427'], [0.6, '#F9A33B'], [0.85, '#FFCF6E'], [1, '#FFF0B8']]), spot: '#FFF3D6' },
  glow: { cap: ramp([[0, '#2A7F8C'], [0.3, '#3FB4AE'], [0.6, '#78DDC4'], [0.85, '#BDF5DA'], [1, '#F4FFF0']]), spot: '#F6FFE6' },
};
function mushroom(c, x, y, h, kind = 'amber', seed = 1, lean = 0) {
  const K = CAPS[kind], w = h * 1.12, cy = y - h * 0.6, cx = x + lean * h * 0.2, R = rng(seed); glow(c, x + 1, y, h * 0.5, h * 0.12, '#0C4F3A', 0.55);
  c.beginPath(); c.moveTo(x - h * 0.15, y); c.bezierCurveTo(x - h * 0.17, y - h * 0.2, cx - h * 0.1, cy + h * 0.2, cx - h * 0.1, cy); c.lineTo(cx + h * 0.1, cy); c.bezierCurveTo(cx + h * 0.1, cy + h * 0.2, x + h * 0.18, y - h * 0.2, x + h * 0.16, y); c.quadraticCurveTo(x, y + h * 0.05, x - h * 0.15, y); c.closePath();
  c.fillStyle = lg(c, x - h * 0.16, 0, x + h * 0.18, 0, [[0, '#FFFBEA'], [0.45, '#F6E6C4'], [1, '#C7A97E']]); c.fill(); c.save(); c.clip(); glow(c, cx, cy + h * 0.04, h * 0.3, h * 0.16, '#8A6240', 0.6); glow(c, x, y, h * 0.3, h * 0.12, '#5E8F4C', 0.5); c.restore();
  c.save(); c.translate(cx, cy); c.rotate(lean * 0.22);
  c.fillStyle = kind === 'amber' ? '#E9B98A' : '#BFE9D2'; oval(c, 0, h * 0.01, w * 0.44, h * 0.09); c.fillStyle = kind === 'amber' ? '#B97A4C' : '#7FC7B4'; oval(c, 0, h * 0.02, w * 0.3, h * 0.055);
  const dome = () => { c.beginPath(); c.moveTo(-w * 0.5, 0); c.bezierCurveTo(-w * 0.5, -h * 0.3, -w * 0.26, -h * 0.46, 0, -h * 0.46); c.bezierCurveTo(w * 0.26, -h * 0.46, w * 0.5, -h * 0.3, w * 0.5, 0); c.bezierCurveTo(w * 0.34, h * 0.075, w * 0.2, -h * 0.005, 0, -h * 0.005); c.bezierCurveTo(-w * 0.2, -h * 0.005, -w * 0.34, h * 0.075, -w * 0.5, 0); c.closePath(); };
  dome(); const g = c.createRadialGradient(-w * 0.18, -h * 0.34, h * 0.02, 0, -h * 0.12, w * 0.6); for (const [p, l] of [[0, 0.95], [0.25, 0.78], [0.55, 0.56], [0.85, 0.3], [1, 0.12]]) g.addColorStop(p, css(K.cap(l))); c.fillStyle = g; c.fill();
  c.save(); dome(); c.clip(); for (const [u, v, r] of [[-0.24, -0.26, 0.075], [0.08, -0.35, 0.062], [0.27, -0.18, 0.07], [-0.04, -0.14, 0.05], [-0.4, -0.08, 0.045], [0.41, -0.04, 0.04]]) { c.fillStyle = css(rgb(K.spot), 0.92); oval(c, u * w, v * h, r * h * (0.9 + R() * 0.3), r * h * 0.74, u); }
  glow(c, -w * 0.2, -h * 0.36, w * 0.2, h * 0.09, '#FFFFFF', 0.55); glow(c, 0, 0, w * 0.55, h * 0.09, css(K.cap(0)).startsWith('rgba') ? K.cap(0.05) : '#000000', 0.35); c.restore(); c.restore();
}
export function boulder(c, x, y, w, h, seed, { moss = 1, k = 0, lit = 0, wet = 0, tone = ROCK, mist = FOG } = {}) {
  const N = 44, rim = (a, s = 1) => { const q = 0.86 + 0.26 * fbm(a * 1.3 + seed * 5, seed, 2), cx = Math.cos(a), sx = Math.sign(cx) * Math.pow(Math.abs(cx), 0.86); return [x - sx * w * 0.5 * q * s, y - Math.pow(Math.max(0, Math.sin(a)), 0.74) * h * q * s]; };
  const path = () => { c.beginPath(); for (let i = 0; i <= N; i++) { const [X, Y] = rim(Math.PI * i / N); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.quadraticCurveTo(x, y + h * 0.05, ...rim(0)); c.closePath(); }, z = (l) => mixc(tone(clamp(l + lit)), mist, k), R = rng(seed);
  path(); c.fillStyle = lg(c, x - w * 0.4, y - h, x + w * 0.42, y, [[0, css(z(0.8))], [0.4, css(z(0.52))], [1, css(z(0.12))]]); c.fill(); c.save(); path(); c.clip();
  for (let i = 0; i < 13; i++) { const px = x + (R() - 0.5) * w, py = y - R() * h, r = (0.16 + R() * 0.26) * w, up = R() > 0.5; c.fillStyle = css(z(up ? 0.84 : 0.16), 0.13 + R() * 0.1); c.beginPath(); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + R(); c.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r * 0.55); } c.closePath(); c.fill(); }   // เหลี่ยมหิน
  for (let i = 0; i < w * h / 40; i++) { const px = x + (R() - 0.5) * w, py = y - R() * h; c.fillStyle = css(z(R() > 0.5 ? 0.9 : 0.1), 0.16); oval(c, px, py, 1 + R() * 3, 0.6 + R() * 1.2, -0.3); }
  glow(c, x - w * 0.2, y - h * 0.72, w * 0.3, h * 0.3, '#FFF9DC', 0.42 * (1 - k)); glow(c, x + w * 0.2, y, w * 0.6, h * 0.34, wet ? '#2FA9B8' : '#1C6B4A', 0.6);
  if (moss) { const dep = (a) => 1 - (0.14 + 0.2 * noise(a * 2.2 + seed, seed) + 0.1 * Math.abs(Math.sin(a * 5 + seed))) * moss * smooth(0.1, 0.75, Math.sin(a));
    glow(c, x, y - h * 0.62, w * 0.5, h * 0.3, '#1E5A4E', 0.35); c.beginPath(); for (let i = 0; i <= N; i++) { const [X, Y] = rim(Math.PI * i / N, 1.05); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } for (let i = N; i >= 0; i--) { const a = Math.PI * i / N, [X, Y] = rim(a, dep(a)); c.lineTo(X, Y); } c.closePath(); c.fillStyle = lg(c, x - w * 0.4, y - h, x + w * 0.4, y - h * 0.4, [[0, css(mixc(rgb('#BDE66C'), FOG, k))], [0.5, css(mixc(rgb('#67B955'), FOG, k))], [1, css(mixc(rgb('#2C8450'), FOG, k))]]); c.fill(); }
  c.restore();
  if (moss) for (let i = 0; i < w * 2.6; i++) { const a = mix(0.3, Math.PI - 0.3, R()), low = R() > 0.4, [X, Y] = rim(a, low ? 1 - 0.27 * R() * Math.sin(a) : 1), l = 1.4 + R() * 2.2, dx = -Math.cos(a) * 1.8; c.strokeStyle = css(mixc(TURF(clamp(0.72 + Math.cos(a) * 0.3 + (R() - 0.5) * 0.3 + (low ? -0.1 : 0.06))), FOG, k)); c.lineWidth = 1; c.beginPath(); c.moveTo(X, Y + 1); c.quadraticCurveTo(X + dx * 0.4, Y - l * 0.6, X + dx + (R() - 0.5) * 2, Y - l); c.stroke(); }
}
/** เนินดินปูมอสหลังจุดน้ำ: ทุกอย่างยืนบนพื้น ไม่มีก้นพุ่มลอย */
function knoll(c, x0, x1, top, seed) {
  const f = (x) => -top * Math.pow(Math.sin(Math.PI * clamp((x - x0) / (x1 - x0))), 0.24) + 3 * (noise(x * 0.03, seed) - 0.5), R = rng(seed);
  c.beginPath(); c.moveTo(x0, 6); for (let x = x0; x <= x1; x += 4) c.lineTo(x, f(x)); c.lineTo(x1, 6); c.closePath(); c.fillStyle = lg(c, 0, -top, 0, 4, [[0, '#6FC78A'], [0.5, '#4DB069'], [1, '#3C9C57']]); c.fill();
  for (let i = 0; i < (x1 - x0) / 5; i++) { const x = mix(x0 + 8, x1 - 8, R()), y = mix(f(x), 3, i % 2 ? 0 : R()); tuft(c, x, y + 2, 5 + R() * 6, R, { n: 9, lit: 0.02, k: 0.06 }); }
}
export const hem = (c, x0, x1, y, n, h, seed, lit = 0) => { const R = rng(seed); for (let i = 0; i < n; i++) tuft(c, mix(x0, x1, (i + R() * 0.8) / n), y + R() * 1.5, h * (0.7 + R() * 0.6), R, { n: 16, lit }); };

export function paintUnder(q) {
  const L = Object.entries(UNDER), c = sheet(Math.max(...L.map(([, u]) => u.x + u.w)), Math.max(...L.map(([, u]) => u.y + u.h)), q);
  const P = {
    fern0: (w, h) => fern(c, w / 2, h - 3, 84, w, 3), fern1: (w, h) => fern(c, w / 2, h - 3, 64, w, 8, { lit: 0.05 }),
    curl: (w, h) => { fern(c, w * 0.5, h - 3, 44, w * 0.8, 5, { lit: -0.06 }); curl(c, w * 0.4, h - 3, 70, 1, 1); curl(c, w * 0.62, h - 3, 48, 1, 2, 0.06); curl(c, w * 0.3, h - 2, 36, -1, 3, 0.04); hem(c, w * 0.2, w * 0.8, h - 1, 8, 10, 4); },
    sprout0: (w, h) => sprout(c, w / 2, h - 3, 106, 4), sprout1: (w, h) => sprout(c, w / 2, h - 3, 78, 9, { lit: 0.04 }),
    bush0: (w, h) => { bush(c, w / 2, h - 3, w - 14, h - 14, 2); hem(c, 16, w - 16, h - 1, 14, 11, 5); }, bush1: (w, h) => { bush(c, w / 2, h - 3, w - 14, h - 12, 6, { lit: 0.04 }); hem(c, 14, w - 14, h - 1, 11, 10, 6); },
    shroom0: (w, h) => { hem(c, 12, w - 12, h - 4, 9, 13, 7, -0.1); mushroom(c, w * 0.42, h - 4, 44, 'amber', 1, -0.2); mushroom(c, w * 0.72, h - 2, 25, 'amber', 2, 0.4); mushroom(c, w * 0.2, h - 2, 17, 'amber', 3, -0.3); hem(c, 10, w - 10, h - 1, 9, 8, 8); },
    shroom1: (w, h) => { hem(c, 8, w - 8, h - 3, 7, 10, 9, -0.1); mushroom(c, w * 0.58, h - 3, 30, 'amber', 4, 0.2); mushroom(c, w * 0.28, h - 2, 18, 'amber', 5, -0.3); hem(c, 8, w - 8, h - 1, 7, 7, 10); },
    glow0: (w, h) => { glow(c, w / 2, h * 0.55, w * 0.5, h * 0.55, '#A8FFE2', 0.5); hem(c, 10, w - 10, h - 4, 8, 12, 11, -0.14); mushroom(c, w * 0.4, h - 4, 38, 'glow', 6, -0.15); mushroom(c, w * 0.7, h - 2, 24, 'glow', 7, 0.3); mushroom(c, w * 0.18, h - 2, 15, 'glow', 8, -0.3); hem(c, 8, w - 8, h - 1, 8, 7, 12, -0.06); },
    flower0: (w, h) => { hem(c, 8, w - 8, h - 1, 14, 24, 13); for (const [x, y, r, t] of [[24, 27, 7.4, 'white'], [46, 35, 8.6, 'white'], [66, 22, 6.6, 'white'], [82, 14, 5.4, 'pink'], [36, 14, 5, 'pink']]) { c.strokeStyle = css(TURF(0.5)); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x + 2, h - 2); c.quadraticCurveTo(x + 2, h - y * 0.5, x, h - y); c.stroke(); blossom(c, x, h - y, r, t, 0); } },
    flower1: (w, h) => { hem(c, 8, w - 8, h - 1, 11, 18, 14); for (const [x, y, r, t] of [[20, 20, 5.6, 'pink'], [40, 28, 6.4, 'pink'], [58, 17, 6, 'white'], [30, 10, 4.4, 'white']]) { c.strokeStyle = css(TURF(0.5)); c.lineWidth = 1.2; c.beginPath(); c.moveTo(x + 1, h - 2); c.lineTo(x, h - y); c.stroke(); blossom(c, x, h - y, r, t, 0); } },
    rock0: (w, h) => { boulder(c, w * 0.42, h - 3, 74, 44, 3); boulder(c, w * 0.76, h - 2, 42, 25, 5); hem(c, 8, w - 8, h - 1, 11, 10, 15); }, rock1: (w, h) => { boulder(c, w * 0.48, h - 3, 54, 28, 8); hem(c, 8, w - 8, h - 1, 8, 9, 16); },
  };
  for (const [k, u] of L) { c.save(); c.beginPath(); c.rect(u.x, u.y, u.w, u.h); c.clip(); c.translate(u.x, u.y); P[k](u.w, u.h); c.restore(); }
  return c.canvas;
}

// ── ต้นกล้วยสูง ──
export function paintTallTrees(kind, q) {
  const S = TALL_TREES[kind], c = sheet(S.w * S.list.length, S.h, q);
  S.list.forEach((T, i) => { c.save(); c.beginPath(); c.rect(i * S.w, 0, S.w, S.h); c.clip(); paintTree(c, i * S.w + S.w / 2 - T.lean * 0.5, S.base, { ...T, mist: FOG, pal: EMERALD, wrap: T.vine ? wrapVine(T) : null }); hem(c, i * S.w + S.w / 2 - T.lean * 0.5 - T.w, i * S.w + S.w / 2 - T.lean * 0.5 + T.w, S.base + 4, 9, T.w * 0.5, 30 + i, -0.06); c.restore(); });
  return c.canvas;
}
/** พื้นป่า: ตัววาดทุ่งของด่าน 1 ในชุดสีมรกต · ลายเบา ของที่อยู่หน้าต้องเด่น */
const GLADE = {
  back: [[0, '#9ADBAE'], [0.4, '#7CCB93'], [1, '#62BB79']], front: [[0, '#6CC57E'], [0.28, '#58B76D'], [0.7, '#47A75F'], [1, '#3A9854']],
  sun: '#D8F59A', shade: '#1E8457', tip: '#C9F09A', hi: '#BDEB84', lo: '#1F8A55', stalk: '#1F7F4C', seed: 5, pet: [['#FFFFFF', '#FFD95A'], ['#FFD0E2', '#FFF1A8'], ['#E9F7FF', '#FFE27A'], ['#FFFFFF', '#FFD95A']],
};
export const paintFloor = (kind, q) => paintMeadow(kind, q, GLADE);

// ── ป่าในหมอก ──
const both = (P, x, r, f) => { for (const o of [-P, 0, P]) if (x + o + r > 0 && x + o - r < P) f(x + o); };
/** เสาต้นไม้ไกลสุด: ลำต้นตรงสูงทะลุเพดาน จางเข้าหมอก ชั้นใบบนสุดเป็นเงานุ่ม */
export function paintDeep(q) {
  const { P, h: H } = DEEP, c = sheet(P, H, q), R = rng(17);
  const veil = (y0, y1, a) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = lg(c, 0, y0, 0, y1, [[0, css(rgb('#D9F6E6'), 0)], [1, css(rgb('#D9F6E6'), a)]]); c.fillRect(0, 0, P, H); c.restore(); };
  for (const [n, w, col, dk, top] of [[30, 15, '#C2ECD9', '#B6E5D0', 60], [20, 23, '#AEE2CC', '#A0D9C1', 52], [11, 33, '#96D5BC', '#87CAAF', 44]]) {
    for (let i = 0; i < n; i++) {
      const x = (i + 0.15 + R() * 0.7) * P / n, ww = w * (0.7 + R() * 0.6), ln = (R() - 0.5) * 16, br = R();
      both(P, x, ww * 3 + 60, (X) => {
        c.fillStyle = lg(c, X - ww / 2, 0, X + ww / 2, 0, [[0, col], [0.45, col], [1, dk]]); c.beginPath(); c.moveTo(X - ww * 0.42 + ln, -2); c.bezierCurveTo(X - ww * 0.42 + ln * 0.6, H * 0.5, X - ww * 0.5, H * 0.72, X - ww * 1.05, H); c.lineTo(X + ww * 1.05, H); c.bezierCurveTo(X + ww * 0.5, H * 0.72, X + ww * 0.42 + ln * 0.6, H * 0.5, X + ww * 0.42 + ln, -2); c.closePath(); c.fill();
        c.fillStyle = col; if (br > 0.5) { const s = br > 0.75 ? 1 : -1, y = 62 + br * 34, e = X + ln * 0.8, tx = e + s * ww * 1.9, ty = y - 74; c.beginPath(); c.moveTo(e, y); c.quadraticCurveTo(e + s * ww * 0.9, y - 22, tx, ty); c.lineTo(tx + s * ww * 0.12, ty); c.quadraticCurveTo(e + s * ww * 1.1, y - 8, e, y + 26); c.closePath(); c.fill(); }   // กิ่งใหญ่ปลายหายเข้าเพดานใบ
      });
    }
    for (let i = 0; i < n * 2.2; i++) { const x = R() * P, y = R() * 22 - 16, L = 46 + R() * top, s = R() > 0.5 ? 1 : -1, el = -10 - R() * 46; both(P, x, L + 20, (X) => flatLeaf(c, X, y, el, s, L, 0.8, L * 0.17, col, dk, i * 7 + n)); }
    veil(H * 0.4, H * 0.95, 0.55);
  }
  c.globalCompositeOperation = 'destination-in'; c.fillStyle = lg(c, 0, H - 60, 0, H, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]); c.fillRect(0, 0, P, H); return c.canvas;
}
export function paintWoods(kind, q) {
  const { P, h: H, base } = WOODS[kind], near = kind === 'near', c = sheet(P, H, q), R = rng(near ? 72 : 71);
  const line = (n, f) => { for (let i = 0; i < n; i++) f((i + 0.2 + R() * 0.6) * P / n, i); }, wave = (x, s) => 0.5 + 0.3 * Math.sin(x / P * TAU * 2 + s) + 0.2 * Math.sin(x / P * TAU * 5 + s * 2);
  const veil = (col, y0, y1, a) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = lg(c, 0, y0, 0, y1, [[0, css(rgb(col), 0)], [1, css(rgb(col), a)]]); c.fillRect(0, 0, P, H); c.restore(); };
  if (!near) {
    for (const [n, h0, h1, hi, lo, tr] of [[13, 150, 90, '#9BDBBC', '#88CFB0', '#A9D9BA'], [10, 112, 110, '#7FCDA5', '#69BE95', '#98CAA6']]) {
      line(n, (x, i) => { const h = h0 + wave(x, h0) * h1 + R() * 14; both(P, x, h * 0.7, (X) => flatTree(c, X, base + 4, h, tr, hi, lo, i * 13 + n)); });
      line(26, (x, i) => { const w = 60 + R() * 60, h = 22 + R() * 26; both(P, x, w, (X) => bush(c, X, base + 2, w, h, 200 + i + n, { k: n > 15 ? 0.6 : 0.48, size: 1.1, lit: 0.02 })); });
      veil('#CDF2DF', base - 110, base, 0.7);
    }
  } else {
    const mist = rgb('#9FDCC2');
    line(10, (x, i) => { const h = 128 + (i % 3) * 38 + R() * 20; both(P, x, h * 0.7, (X) => flatTree(c, X, base + 4, h, '#7DB596', '#5FBE8D', '#45A67C', i * 17 + 5)); });
    veil('#A9E2C6', base - 120, base, 0.6);
    line(11, (x, i) => { const T = { h: 96 + (i % 3) * 34 + R() * 22, lean: (R() - 0.5) * 30, L: 80 + R() * 14, w: 17, seed: 60 + i, k: 0.36, fruit: i % 3 ? 0 : i % 2 ? 1 : -1, fs: 0.8, mist, pal: EMERALD }; both(P, x, 120, (X) => paintTree(c, X, base + 2, { ...T, wrap: i % 2 ? wrapVine(T) : null })); });
    line(24, (x, i) => { const w = 90 + R() * 80, h = 30 + R() * 30; both(P, x, w, (X) => bush(c, X, base + 4, w, h, 400 + i, { k: 0.34, mist, lit: -0.04 })); });
    line(13, (x, i) => { const h = 46 + R() * 18; both(P, x, 80, (X) => (i % 2 ? sprout(c, X, base + 4, h, 500 + i, { k: 0.3 }) : fern(c, X, base + 4, h, 80, 500 + i, { k: 0.3 }))); });
    veil('#B4E7CE', base - 40, base, 0.5);
  }
  return c.canvas;
}

// ── เพดานใบไม้กับเถาวัลย์ห้อย ──
export function paintRoof(q) {
  const { P, h: H, up } = ROOF, c = sheet(P, H, q), R = rng(29);
  c.fillStyle = lg(c, 0, 0, 0, up, [[0, '#0C3F3B'], [0.6, '#0F5546'], [0.8, '#126049'], [0.93, 'rgba(18,96,73,0)']]); c.fillRect(0, 0, P, up);
  const put = (n, y0, y1, L0, L1, opt) => { const A = Array.from({ length: n }, (_, i) => [(i + R()) * P / n, mix(y0, y1, R()), R(), R(), i]).sort((a, b) => b[1] - a[1]); for (const [x, y, r, s, i] of A) { const L = mix(L0, L1, r), side = s > 0.5 ? 1 : -1, o = { el: opt.el + (R() - 0.5) * 40, side, L, drop: 0.5 + R() * 0.8, w: L * (0.17 + R() * 0.04), seed: opt.seed + i, back: opt.back, lit: opt.lit + (R() - 0.5) * 0.1, tear: 1, pal: EMERALD, mist: FOG, k: opt.k || 0, fine: 0.9 }; both(P, x, L + 40, (X) => leaf(c, X, y, o)); } };
  // ซ้อนแบบกระเบื้อง: แถวล่างก่อน แถวบนทับโคนก้านของแถวล่าง ไม่เห็นก้านลอย
  put(26, up - 70, up - 30, 100, 150, { el: -30, back: 1, lit: -0.16, seed: 300 });
  put(13, up - 66, up - 26, 130, 200, { el: -8, back: 0, lit: -0.06, seed: 500 });
  put(8, up - 60, up - 24, 150, 215, { el: 6, back: 0, lit: 0.05, seed: 700 });
  put(34, up - 104, up - 62, 90, 130, { el: -6, back: 1, lit: -0.2, seed: 900 });
  put(80, 0, up - 104, 110, 160, { el: -4, back: 1, lit: -0.3, seed: 100 });
  return c.canvas;
}
export function paintVines(q) {
  const L = VINES.list, c = sheet(L.at(-1).x + L.at(-1).w, VINES.h, q);
  L.forEach((V, i) => { c.save(); c.beginPath(); c.rect(V.x, 0, V.w, VINES.h); c.clip(); c.translate(V.x + V.w / 2, 0);
    if (!V.loop) creeper(c, (t) => [Math.sin(t * 5 + i * 2) * 7 * t, t * V.len], V.len, 4.2, { seed: 40 + i, size: 17, gap: 17 });
    else for (const [d, o, sd] of [[0.72, 12, 1], [1, 0, 0]]) { const hw = V.w / 2 - 22; creeper(c, (t) => [mix(-hw, hw, t) + o, -8 + V.len * d * (1 - Math.pow(Math.abs(t * 2 - 1), 2.2)) + 4 * Math.sin(t * 9)], V.w * 1.5, sd ? 3.4 : 5, { seed: 60 + i * 3 + sd, size: sd ? 13 : 17, gap: 25, from: 0.02 + 0.5 * 0, lit: sd ? -0.16 : 0 }); }
    c.restore(); });
  return c.canvas;
}

// ── น้ำตกกับลำธาร ──
const POOL = [[0, '#5FC4AE'], [0.25, '#62D3CB'], [0.6, '#45C4D4'], [1, '#27A2C4']];
function pool(c, path, x, y, w, h, seed) {
  const R = rng(seed); c.save(); path(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(16,92,70,.22)'; c.lineWidth = 4; c.stroke(); c.fillStyle = lg(c, 0, y, 0, y + h, POOL); c.fill(); c.clip();
  for (let i = 0; i < w / 24; i++) glow(c, x + R() * w, y + 2, 18 + R() * 22, h * (0.2 + R() * 0.3), i % 2 ? '#1F8A6C' : '#38A87C', 0.4);
  for (let i = 0; i < w / 34; i++) glow(c, x + R() * w, y + h * (0.4 + R() * 0.6), 26 + R() * 40, 2 + R() * 3, '#D6FFF7', 0.42);
  for (let i = 0; i < w * 0.8; i++) { const t = Math.pow(R(), 0.8), l = 2 + R() * 13 * (0.35 + t); c.globalAlpha = 0.14 + R() * 0.4; c.fillStyle = R() > 0.42 ? '#FFFFFF' : '#1B8FB4'; oval(c, x + R() * w, y + t * h, l, 0.35 + 0.5 * t * R()); }
  c.globalAlpha = 1; path(); c.strokeStyle = 'rgba(14,96,104,.26)'; c.lineWidth = 2.4; c.stroke(); c.restore();
}
/** ผืนน้ำตก F = [ซ้ายบน, ขวาบน, ซ้ายล่าง, ขวาล่าง, บน, ล่าง] เทียบหมุด (0, 0) · เส้นน้ำที่ไหลจริงวาดทับในเกม */
export function curtain(c, [a, b, d, e, y0, y1], seed) {
  const R = rng(seed), path = () => { c.beginPath(); c.moveTo(a - 5, y0 + 4); c.quadraticCurveTo((a + b) / 2, y0 - 5, b + 5, y0 + 4); c.bezierCurveTo(b + 2, y0 + 16, e, mix(y0, y1, 0.5), e, y1); c.lineTo(d, y1); c.bezierCurveTo(d, mix(y0, y1, 0.5), a - 2, y0 + 16, a - 5, y0 + 4); c.closePath(); };
  path(); c.fillStyle = lg(c, 0, y0, 0, y1, [[0, '#7FCFC4'], [0.07, '#D9FFF8'], [0.16, '#9FEBE8'], [0.5, '#66D3DF'], [1, '#C9F8F7']]); c.fill(); c.save(); path(); c.clip();
  for (let i = 0; i < (b - a) * 1.5; i++) { const u = R(), x0 = mix(a, b, u), x1 = mix(d, e, u), s = R() * 0.5, f = s + 0.25 + R() * 0.7; const ya = mix(y0, y1, s), yb = mix(y0, y1, Math.min(1, f)), col = rgb(R() > 0.38 ? '#FFFFFF' : '#2FA6C4'); c.strokeStyle = lg(c, 0, ya, 0, yb, [[0, css(col, s < 0.06 ? 0.8 : 0)], [0.45, css(col, 0.9)], [1, css(col, 0)]]); c.globalAlpha = 0.2 + R() * 0.45; c.lineWidth = 0.6 + R() * 2.2; c.beginPath(); c.moveTo(mix(x0, x1, s), mix(y0, y1, s)); c.lineTo(mix(x0, x1, Math.min(1, f)), mix(y0, y1, Math.min(1, f))); c.stroke(); }
  c.globalAlpha = 1; glow(c, a, (y0 + y1) / 2, 9, (y1 - y0) * 0.6, '#1C8CA6', 0.5); glow(c, b, (y0 + y1) / 2, 9, (y1 - y0) * 0.6, '#1C8CA6', 0.4); c.restore();
}
export function foam(c, x, y, w, seed) { const R = rng(seed); glow(c, x, y - 3, w * 0.8, 15, '#FFFFFF', 0.75); for (let i = 0; i < w * 0.8; i++) { const u = R() * 2 - 1, r = 2 + R() * 4.4 * (1 - Math.abs(u) * 0.5); c.fillStyle = R() > 0.3 ? 'rgba(255,255,255,.86)' : 'rgba(196,244,246,.9)'; oval(c, x + u * w * 0.62, y + 3 - R() * 8 * (1 - Math.abs(u)), r, r * 0.72); } }
const SPOT = {
  fall(c, F) {   // หมุด (0, 0) = กลางฐาน
    knoll(c, -352, 352, 46, 30);
    for (const [x, w, h, s] of [[-228, 190, 120, 21], [226, 200, 128, 22], [-120, 150, 168, 23], [128, 160, 172, 24]]) bush(c, x, -38, w, h, s, { k: 0.12, lit: -0.08 });
    sprout(c, -196, -40, 96, 31, { k: 0.08 }); sprout(c, 206, -40, 100, 32, { k: 0.08 });
    // ผาหินสองข้าง ก้อนหลังสูง ก้อนหน้าเตี้ย
    boulder(c, 0, -52, 150, 104, 40, { moss: 0, lit: -0.14, wet: 1 }); boulder(c, -88, -44, 132, 128, 41, { lit: -0.03 }); boulder(c, 92, -44, 138, 134, 42, { lit: -0.03 });
    curtain(c, F[0], 5); fern(c, -48, F[0][4] + 12, 30, 40, 38, { lit: 0.04 }); fern(c, 50, F[0][4] + 12, 32, 40, 39, { lit: 0.04 }); tuft(c, -30, F[0][4] + 6, 13, rng(3), { n: 14 }); tuft(c, 32, F[0][4] + 6, 12, rng(4), { n: 14 });
    pool(c, () => { c.beginPath(); c.moveTo(-232, 6); c.bezierCurveTo(-210, -26, -150, -40, -70, -46); c.bezierCurveTo(-20, -52, 40, -52, 84, -46); c.bezierCurveTo(156, -40, 214, -26, 236, 6); c.closePath(); }, -236, -52, 476, 58, 6);
    foam(c, 0, -48, 58, 7);
    boulder(c, -142, -26, 104, 62, 43, { wet: 1 }); boulder(c, 142, -28, 112, 68, 44, { wet: 1 }); boulder(c, -78, -26, 52, 28, 45, { wet: 1 }); boulder(c, 86, -26, 46, 24, 46, { wet: 1 }); boulder(c, 26, -6, 62, 24, 47, { wet: 1 }); boulder(c, -196, -4, 78, 40, 48, { wet: 1 }); boulder(c, 204, -4, 84, 42, 49, { wet: 1 });
    for (const [x, w] of [[26, 74], [-78, 62], [86, 56]]) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(x, x === 26 ? -5 : -25, w * 0.54, 3.6, 0, 0.1, Math.PI - 0.1); c.stroke(); }
    fern(c, -250, -2, 66, 110, 51); fern(c, 262, -2, 70, 110, 52); fern(c, -176, -52, 44, 70, 53, { k: 0.06 }); fern(c, 180, -56, 46, 70, 54, { k: 0.06 }); hem(c, -330, -222, 0, 13, 15, 55); hem(c, 226, 334, 0, 13, 15, 56);
    creeper(c, (t) => [-62 - 6 * Math.sin(t * 4), -166 + t * 84], 84, 3, { seed: 57, size: 10, gap: 15 }); creeper(c, (t) => [70 + 5 * Math.sin(t * 4), -170 + t * 66], 66, 3, { seed: 58, size: 10, gap: 15 });
  },
  steps(c, F) {
    knoll(c, -256, 256, 38, 60);
    for (const [x, w, h, s] of [[-140, 170, 100, 61], [150, 170, 84, 62], [-30, 180, 132, 63]]) bush(c, x, -30, w, h, s, { k: 0.12, lit: -0.08 });
    sprout(c, 172, -32, 76, 64, { k: 0.08 });
    boulder(c, -34, -68, 100, 62, 65, { moss: 0, lit: -0.14, wet: 1 }); boulder(c, -88, -34, 100, 92, 66, { lit: -0.03 }); boulder(c, 24, -40, 96, 62, 67, { lit: -0.06, moss: 0.7 }); curtain(c, F[0], 8);
    pool(c, () => { c.beginPath(); c.ellipse(-8, -75, 60, 8, 0, 0, TAU); c.closePath(); }, -70, -84, 130, 18, 9); foam(c, -33, -76, 26, 10); boulder(c, 26, -34, 80, 40, 68, { moss: 0, lit: -0.14, wet: 1 }); curtain(c, F[1], 11);
    boulder(c, 84, -28, 86, 62, 69, { wet: 1 }); boulder(c, -34, -30, 62, 40, 70, { wet: 1 });
    pool(c, () => { c.beginPath(); c.moveTo(-162, 6); c.bezierCurveTo(-140, -22, -80, -34, 0, -38); c.bezierCurveTo(70, -40, 140, -26, 168, 6); c.closePath(); }, -166, -40, 336, 46, 12); foam(c, 25, -37, 42, 13);
    boulder(c, -112, -10, 74, 40, 71, { wet: 1 }); boulder(c, 120, -10, 70, 38, 72, { wet: 1 }); boulder(c, -20, -5, 44, 17, 73, { wet: 1 }); fern(c, -180, -2, 58, 90, 74); fern(c, 188, -2, 54, 90, 75); hem(c, -250, -150, 0, 12, 14, 76); hem(c, 150, 250, 0, 12, 14, 77);
  },
  brook(c) {
    const way = () => { c.beginPath(); c.moveTo(-6, -46); c.bezierCurveTo(46, -40, -40, -32, -28, -22); c.bezierCurveTo(-18, -12, -70, -8, -112, 6); c.lineTo(110, 6); c.bezierCurveTo(80, -8, 20, -12, 22, -22); c.bezierCurveTo(26, -32, 74, -38, 12, -46); c.closePath(); };
    knoll(c, -236, 236, 47, 79);
    bush(c, -62, -36, 118, 46, 93, { k: 0.1, lit: -0.05 }); bush(c, 66, -36, 124, 52, 94, { k: 0.1, lit: -0.05 });   // น้ำไหลออกมาจากดงพุ่ม
    pool(c, way, -112, -46, 224, 52, 80); fern(c, -20, -38, 24, 40, 95, { k: 0.05 }); fern(c, 24, -39, 24, 40, 96, { k: 0.05 }); tuft(c, 2, -39, 12, rng(97), { n: 16 }); for (const [x, y, w, s] of [[-98, 0, 52, 81], [92, 0, 56, 82], [-48, -20, 30, 83], [44, -18, 34, 84], [60, -32, 20, 85], [6, -4, 30, 86]]) boulder(c, x, y, w, w * 0.5, s, { wet: 1 });
    fern(c, -138, -2, 44, 70, 87); fern(c, 136, -2, 48, 70, 88); hem(c, -226, -100, 0, 14, 13, 89); hem(c, 100, 226, 0, 14, 13, 90); hem(c, -70, -50, -26, 3, 9, 91); hem(c, 50, 90, -30, 4, 8, 92);
  },
};
export function paintSprings(q) {
  const L = Object.entries(SPRINGS), c = sheet(Math.max(...L.map(([, m]) => m.x + m.w)), Math.max(...L.map(([, m]) => m.y + m.h)), q);
  for (const [k, m] of L) { c.save(); c.beginPath(); c.rect(m.x, m.y, m.w, m.h); c.clip(); c.translate(m.x + m.w / 2, m.y + m.h); SPOT[k](c, m.falls); c.restore(); }
  return c.canvas;
}
