// tools/weekly-bg/homestead.js — บ้านฟาง บ่อบัว สะพาน รั้ว ของเก็บเกี่ยว ทางเดิน ลำธาร แบบระบายไม่มีเส้นขอบ
//   (ผู้ใช้ 28 ธ.ค. 2026: ลายเส้นโซนบ้านกับน้ำต้องเข้ากับฉากอื่น) แสงซ้ายบน · เนื้อไม้/ฟาง/ปูนไล่ด้วยแต้มสี · กรอบแต่ละชิ้นดู MARKS
import { TAU, clamp, mix, smooth, rng, noise, rgb, mixc, css, ramp, sheet, lg, glow, oval } from './brush.js';
import { tussock, blossom, stone, finger } from './banana-tree.js';
import { MARKS } from '/src/render/banana-vale.js';

const WOOD = ramp([[0, '#7A5236'], [0.25, '#A97646'], [0.5, '#D3A162'], [0.78, '#F1CF92'], [1, '#FFF3CE']]);
const STRAW = ramp([[0, '#8F6430'], [0.22, '#BF8A3C'], [0.48, '#E8B753'], [0.74, '#FADB80'], [1, '#FFF6C6']]);
const GRASS = [[0, '#CFF08A'], [0.5, '#B9E66C'], [1, '#A9DC58']];

/** ท่อนไม้ตามเส้นทาง path(t) → [x, y] กว้าง w · ระบายเป็นช่องเล็ก ๆ โค้งมนตามหน้าตัด มีลายไม้ */
export function beam(c, path, w, { seed = 1, lit = 0, flat = 0, len = 40, end = 1 } = {}) {
  const N = Math.max(6, Math.round(len * 0.9)), U = Math.max(6, Math.round(w * 1.4));
  const at = (t) => { const [x, y] = path(t), [a, b] = path(Math.min(1, t + 0.01)), [p, q] = path(Math.max(0, t - 0.01)), d = Math.hypot(a - p, b - q) || 1; return [x, y, -(b - q) / d, (a - p) / d]; };
  const P = Array.from({ length: N + 1 }, (_, i) => at(i / N)), s0 = Math.sign(P[0][3] || -P[0][2]) || 1;   // ด้านรับแสง = บน/ซ้าย
  for (let i = 0; i < N; i++) for (let j = 0; j < U; j++) {
    const u0 = j / U * 2 - 1, u1 = Math.min(1, (j + 1.25) / U * 2 - 1), um = (j + 0.5) / U * 2 - 1, A = P[i], B = P[Math.min(N, i + 1)], h = w / 2 * s0;
    const cv = 1 - 0.1 * Math.pow(Math.abs(i / N * 2 - 1), 14);   // ปลายมนนิดเดียว
    let l = 0.6 - (flat ? 0.16 * um : 0.34 * Math.pow(clamp((um + 0.5) / 1.5), 1.4) + 0.16 * smooth(-0.55, -1, um)) + (noise(um * 5 + seed * 7, i * 0.09 + seed) - 0.5) * 0.24 + (noise(um * 15 + seed, i * 0.04) - 0.5) * 0.2 + lit;
    if (flat) l += 0.16 * smooth(-0.72, -0.95, um) - 0.22 * smooth(0.7, 1, um);
    c.fillStyle = css(WOOD(clamp(l))); c.beginPath(); c.moveTo(A[0] + A[2] * u0 * h * cv, A[1] + A[3] * u0 * h * cv); c.lineTo(A[0] + A[2] * u1 * h * cv, A[1] + A[3] * u1 * h * cv);
    const e = i === N - 1 ? 0 : 0.35, bx = B[0] + (B[0] - A[0]) * e, by = B[1] + (B[1] - A[1]) * e; c.lineTo(bx + B[2] * u1 * h * cv, by + B[3] * u1 * h * cv); c.lineTo(bx + B[2] * u0 * h * cv, by + B[3] * u0 * h * cv); c.closePath(); c.fill();
  }
}
export const line = (x0, y0, x1, y1, sag = 0) => (t) => [mix(x0, x1, t), mix(y0, y1, t) + sag * 4 * t * (1 - t)];
/** เสาตั้ง หัวตัดมน เห็นหน้าไม้ด้านบน */
export function post(c, x, y, w, h, seed = 1, lit = 0) {
  glow(c, x + w * 0.3, y, w * 1.1, w * 0.28, '#3F7F35', 0.5);
  beam(c, line(x, y, x + (noise(seed, 3) - 0.5) * 1.4, y - h), w, { seed, len: h, lit });
  c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [[0, css(WOOD(0.98))], [1, css(WOOD(0.72))]]); oval(c, x, y - h, w * 0.5, w * 0.24); c.fillStyle = css(WOOD(0.5), 0.45); oval(c, x + w * 0.04, y - h + 0.2, w * 0.24, w * 0.1);
}
function tufts(c, x0, x1, y, n, h, seed, lit = 0.05) { const R = rng(seed); for (let i = 0; i < n; i++) tussock(c, mix(x0, x1, (i + R() * 0.8) / n), y + R() * 1.5, h * (0.7 + R() * 0.6), R, { k: 0.06, n: 16, lit }); }

/** ผิวน้ำในรูปทรงใด ๆ: ฝั่งไกลสะท้อนเงาดงเขียว ฝั่งใกล้ฟ้าใส มีริ้วแสงแนวนอน ริมตลิ่งทรายอ่อน */
function water(c, path, x, y, w, h, seed) {
  const R = rng(seed);
  c.save(); path(); c.lineJoin = 'round'; c.strokeStyle = 'rgba(96,160,84,.35)'; c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(236,232,190,.95)'; c.lineWidth = 3.4; c.stroke();
  c.fillStyle = lg(c, 0, y, 0, y + h, [[0, '#8FD3B8'], [0.22, '#93DECF'], [0.55, '#7FD9E2'], [1, '#57C4DE']]); c.fill(); c.clip();
  for (let i = 0; i < w / 26; i++) glow(c, x + R() * w, y + 2, 16 + R() * 18, h * (0.24 + R() * 0.26), i % 2 ? '#5FB58C' : '#74C79C', 0.42);   // เงาสะท้อนดงไม้
  for (let i = 0; i < w / 40; i++) glow(c, x + R() * w, y + h * (0.45 + R() * 0.5), 30 + R() * 40, 3 + R() * 3, '#E9FCFF', 0.4);
  for (let i = 0; i < w * 0.7; i++) { const t = Math.pow(R(), 0.8), l = 2 + R() * 13 * (0.35 + t); c.globalAlpha = 0.12 + R() * 0.4; c.fillStyle = R() > 0.4 ? '#FFFFFF' : '#3BA6C6'; oval(c, x + R() * w, y + t * h, l, 0.35 + 0.5 * t * R()); }
  c.globalAlpha = 1; path(); c.strokeStyle = 'rgba(52,128,120,.32)'; c.lineWidth = 3; c.stroke(); c.restore();
}
export function lily(c, x, y, s, bloom, seed = 1) {
  const R = rng(seed + 9); c.save(); c.translate(x, y); c.scale(s, s); glow(c, 2, 3, 27, 5, '#1F7F86', 0.5);
  const pad = () => { c.beginPath(); c.moveTo(3, 0); c.ellipse(0, 0, 22, 5.4, 0, 0.3, TAU - 0.1); c.closePath(); };
  pad(); c.fillStyle = lg(c, -20, -4, 20, 5, [[0, '#C6EC7C'], [0.5, '#86CC5C'], [1, '#4FA653']]); c.fill(); c.save(); pad(); c.clip(); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; c.strokeStyle = 'rgba(224,248,168,.42)'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(1, 0); c.lineTo(Math.cos(a) * 23, Math.sin(a) * 6); c.stroke(); } c.restore();
  if (bloom) {
    glow(c, -2, 0, 13, 4, '#2F7F45', 0.5);
    for (const [row, n, L, sp] of [[0, 7, 14, 1.35], [1, 6, 11.5, 0.95], [2, 4, 9, 0.5]]) for (let i = 0; i < n; i++) { const a = (i / (n - 1) * 2 - 1) * sp, l = L * (0.94 + R() * 0.1); c.save(); c.translate(-2, -1 + row * 0.4); c.rotate(a); c.beginPath(); c.moveTo(0, 0.6); c.bezierCurveTo(-4.4, -l * 0.35, -3, -l * 0.8, 0, -l); c.bezierCurveTo(3, -l * 0.8, 4.4, -l * 0.35, 0, 0.6); c.fillStyle = lg(c, 0, 0, 0, -l, [[0, '#FFF3E4'], [0.5, row ? '#FFFDFB' : '#FFE9F0'], [1, row ? '#FFD9E6' : '#F9B9D0']]); c.fill(); c.restore(); }
    glow(c, -2, -3.4, 4, 2.6, '#FFC93F', 1);
  }
  c.restore();
}
/** เนินหญ้าใต้ชิ้นงาน · คืนฟังก์ชันความสูงผิวเนินที่ตำแหน่ง X (ของที่ปักบนเนินต้องใช้ค่านี้ ไม่งั้นโคนลอยตรงปลายเนิน) */
function mound(c, x0, x1, top, y, seed) {
  const R = rng(seed), path = () => { c.beginPath(); c.moveTo(x0, y); c.bezierCurveTo(mix(x0, x1, 0.12), y - (y - top) * 0.9, mix(x0, x1, 0.3), top, mix(x0, x1, 0.5), top); c.bezierCurveTo(mix(x0, x1, 0.7), top, mix(x0, x1, 0.88), y - (y - top) * 0.9, x1, y); c.closePath(); };
  path(); c.fillStyle = lg(c, 0, top, 0, y, GRASS); c.fill(); c.save(); path(); c.clip(); for (let i = 0; i < 26; i++) glow(c, mix(x0, x1, R()), mix(top, y, R()), 14 + R() * 34, 2 + R() * 5, i % 3 ? '#F2FBA8' : '#74C255', 0.32); c.restore();
  return (X) => {
    const f = clamp(Math.min(X - x0, x1 - X) / (x1 - x0), 0, 0.5); let a = 0, b = 1;
    for (let i = 0; i < 20; i++) { const t = (a + b) / 2, r = 1 - t; if (3 * r * r * t * 0.12 + 3 * r * t * t * 0.3 + t * t * t * 0.5 < f) a = t; else b = t; }
    const r = 1 - a; return y - (y - top) * (3 * r * r * a * 0.9 + 3 * r * a * a + a * a * a);
  };
}

// ── บ้านฟาง ──
function house(c, w, h) {
  const x = w / 2, base = h - 34, R = rng(12);
  const hill = mound(c, 6, w - 6, base - 9, h, 4);
  // ทางเดินดินเข้าบ้าน
  const way = () => { c.beginPath(); c.moveTo(x - 10, base - 3); c.bezierCurveTo(x - 4, base + 8, x - 34, base + 16, x - 40, h); c.lineTo(x + 26, h); c.bezierCurveTo(x + 24, base + 16, x + 26, base + 8, x + 16, base - 3); c.closePath(); };
  c.save(); way(); c.fillStyle = lg(c, 0, base, 0, h, [[0, '#E4CD93'], [1, '#F1E2B4']]); c.fill(); c.clip(); for (let i = 0; i < 40; i++) { c.fillStyle = i % 2 ? 'rgba(255,248,216,.6)' : 'rgba(178,136,82,.35)'; oval(c, x - 40 + R() * 70, base + R() * 34, 1.5 + R() * 4, 0.6 + R()); } c.restore();
  for (const side of [-1, 1]) { const X = (i) => x + side * (82 + i * 23), Y = (i) => Math.max(base + 3, hill(X(i)) + 7); for (let i = 0; i < 2; i++) for (const dy of [16, 8.5]) beam(c, line(X(i), Y(i) - dy, X(i + 1), Y(i + 1) - dy, 0.6), 4.2, { seed: 3 + i + dy, len: 24 }); for (let i = 0; i < 3; i++) { post(c, X(i), Y(i), 6.4, 22, 5 + i + side); tufts(c, X(i) - 7, X(i) + 7, Y(i) + 2, 3, 7, 90 + i + side); } }
  // ปล่องไฟหิน
  c.fillStyle = lg(c, x + 34, 0, x + 54, 0, [[0, '#E9DDC8'], [0.5, '#CDBBA2'], [1, '#9C8874']]); c.beginPath(); c.roundRect(x + 35, base - 122, 18, 40, 2); c.fill();
  for (let r = 0; r < 5; r++) for (let i = 0; i < 2; i++) { const sx = x + 39.5 + i * 9 + (r % 2) * 2 - 1, sy = base - 117 + r * 6.4; c.fillStyle = lg(c, sx - 4, sy - 2, sx + 4, sy + 3, [[0, '#FFF7E6'], [1, i ? '#B9A58E' : '#D9C8AE']]); oval(c, sx, sy, 4.2, 2.6); }
  c.fillStyle = lg(c, x + 32, 0, x + 56, 0, [[0, '#F6EBD6'], [1, '#A8927A']]); c.beginPath(); c.roundRect(x + 32, base - 126, 24, 6, 3); c.fill();
  // ผนังปูนอุ่น ด้านซ้ายรับแดด
  const wall = () => { c.beginPath(); c.moveTo(x - 60, base); c.quadraticCurveTo(x - 63, base - 30, x - 60, base - 62); c.lineTo(x + 60, base - 62); c.quadraticCurveTo(x + 63, base - 30, x + 60, base); c.closePath(); };
  glow(c, x + 8, base + 1, 80, 8, '#3F7A35', 0.55);
  wall(); c.fillStyle = lg(c, x - 62, 0, x + 62, 0, [[0, '#FFF8E4'], [0.4, '#FDEFD2'], [0.75, '#F2DAB2'], [1, '#DDBB8E']]); c.fill(); c.save(); wall(); c.clip();
  for (let i = 0; i < 260; i++) { const px = x - 62 + R() * 124, py = base - 62 + R() * 62; c.fillStyle = R() > 0.5 ? 'rgba(255,255,246,.22)' : 'rgba(206,160,104,.12)'; oval(c, px, py, 2 + R() * 6, 0.8 + R() * 1.6, (R() - 0.5) * 0.6); }
  for (const [sx, sy, sw] of [[-54, -4, 13], [-42, -4, 11], [-51, -10, 10], [54, -4, 13], [43, -4, 10], [52, -11, 11], [-55, -30, 9], [55, -34, 9], [-31, -3, 10], [32, -3, 9]]) { c.fillStyle = lg(c, x + sx - 5, base + sy - 3, x + sx + 5, base + sy + 3, [[0, '#F7EBD2'], [1, '#C6AB86']]); oval(c, x + sx, base + sy, sw * 0.5, 3.3); }
  c.fillStyle = lg(c, 0, base - 62, 0, base - 24, [[0, 'rgba(122,72,40,.62)'], [0.45, 'rgba(150,92,52,.3)'], [1, 'rgba(150,92,52,0)']]); c.fillRect(x - 70, base - 62, 140, 40);
  glow(c, x, base + 2, 70, 8, '#8F9A4E', 0.5); c.restore();
  // ประตูโค้ง กรอบหิน
  const arch = (ax, ay, aw, ah) => { c.beginPath(); c.moveTo(ax - aw / 2, ay); c.lineTo(ax - aw / 2, ay - ah + aw / 2); c.arc(ax, ay - ah + aw / 2, aw / 2, Math.PI, 0); c.lineTo(ax + aw / 2, ay); c.closePath(); };
  const dx = x + 3; for (let i = 0; i <= 14; i++) { const t = i / 14, a = Math.PI * (1.18 - 1.36 * t); const px = t < 0.14 || t > 0.86 ? dx + (t < 0.5 ? -17 : 17) : dx + Math.cos(a) * 17, py = t < 0.14 ? base - 4 - t * 120 : t > 0.86 ? base - 4 - (1 - t) * 120 : base - 26 - Math.sin(a) * 17; c.fillStyle = lg(c, px - 4, py - 3, px + 4, py + 4, [[0, '#FBF1DC'], [1, i % 2 ? '#BFA684' : '#CDB693']]); oval(c, px, py, 4.4, 3.5, a); }
  c.save(); arch(dx, base, 28, 42); c.clip(); for (let i = 0; i < 5; i++) beam(c, line(dx - 11.6 + i * 5.8, base + 1, dx - 11.6 + i * 5.8, base - 44), 6, { flat: 1, seed: 20 + i, len: 44, lit: -0.12 - i * 0.02 }); for (const yy of [-10, -28]) beam(c, line(dx - 14, base + yy, dx + 14, base + yy), 3, { flat: 1, seed: 31, len: 28, lit: -0.3 }); c.fillStyle = lg(c, 0, base - 42, 0, base - 22, [[0, 'rgba(70,38,20,.5)'], [1, 'rgba(70,38,20,0)']]); c.fillRect(dx - 15, base - 43, 30, 24); c.restore();
  glow(c, dx + 8.5, base - 18, 2.6, 2.6, '#FFE9A0', 1);
  // หน้าต่างอุ่น + กระบะดอกไม้
  for (const [wx, ww] of [[-37, 21], [41, 20]]) {
    arch(x + wx, base - 15, ww + 5, 27); c.fillStyle = lg(c, x + wx - 12, 0, x + wx + 12, 0, [[0, css(WOOD(0.86))], [1, css(WOOD(0.42))]]); c.fill();
    c.save(); arch(x + wx, base - 17, ww, 22.5); c.fillStyle = lg(c, 0, base - 40, 0, base - 17, [[0, '#8E6A3E'], [0.45, '#EDB45C'], [1, '#FFE9A4']]); c.fill(); c.clip(); glow(c, x + wx, base - 22, 9, 8, '#FFF9D0', 0.8); beam(c, line(x + wx, base - 16, x + wx, base - 41), 1.8, { flat: 1, len: 24, lit: 0.22 }); beam(c, line(x + wx - 11, base - 27, x + wx + 11, base - 27), 1.8, { flat: 1, len: 22, lit: 0.22 }); c.restore();
    beam(c, line(x + wx - ww * 0.68, base - 12, x + wx + ww * 0.68, base - 12), 6, { flat: 1, seed: wx, len: 26, lit: 0.02 }); for (let i = 0; i < 5; i++) tussock(c, x + wx - 11 + i * 5.5, base - 14, 6.5, R, { n: 9, lit: 0.02 }); for (let i = 0; i < 5; i++) blossom(c, x + wx - 11 + i * 5.4, base - 17 - (i % 2) * 2, 2.5, i % 2 ? 'white' : 'pink', 0);
  }
  // หลังคาฟางหนานุ่ม ชายคาเลิกเหนือประตู
  const eave = (u) => base - 45 - 13 * Math.exp(-(((u - 0.03) / 0.27) ** 2)) + 7 * Math.pow(Math.abs(u), 3), ridge = (u) => base - 122 + 62 * u * u, HW = 88;
  const side = (v) => mix(0.5, 1, Math.pow(v, 0.72)) + 0.03 * Math.sin(v * 3.1);   // v 0 สัน → 1 ชายคา
  const pt = (u, v) => { const X = x + u * HW * side(v), y0 = ridge(u * 0.5), y1 = eave(u); return [X, mix(y0, y1, v) + (1 - v) * 9 * Math.pow(Math.abs(u), 5)]; };
  const roof = () => { c.beginPath(); for (let i = 0; i <= 30; i++) { const p = pt(i / 15 - 1, 0); i ? c.lineTo(...p) : c.moveTo(...p); } for (let i = 0; i <= 20; i++) c.lineTo(...pt(1, i / 20)); for (let i = 0; i <= 40; i++) c.lineTo(...pt(1 - i / 20, 1)); for (let i = 20; i >= 0; i--) c.lineTo(...pt(-1, i / 20)); c.closePath(); };
  // ความหนาชายคา (ด้านล่างในเงา)
  for (let i = 0; i < 560; i++) { const u = R() * 2 - 1, [ax, ay] = pt(u, 0.95), l = 7 + R() * 5; c.strokeStyle = css(STRAW(0.12 + R() * 0.3 - u * 0.05)); c.lineWidth = 0.9; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + u * 3 + (R() - 0.5) * 2, ay + l * (1 - 0.35 * Math.pow(Math.abs(u), 6))); c.stroke(); }
  roof(); c.fillStyle = lg(c, x - 80, base - 110, x + 80, base - 40, [[0, '#FBDC84'], [0.5, '#EDBE5A'], [1, '#CC9742']]); c.fill();
  const S = []; for (let i = 0; i < 5200; i++) S.push([Math.pow(R(), 0.9), R() * 2 - 1, R()]); S.sort((a, b) => a[0] - b[0]);
  for (const [v, u, t] of S) {
    const row = v * 4.2 + 0.1 * Math.sin(u * 9), f = row - Math.floor(row), [ax, ay] = pt(u, v), v2 = Math.min(1.035, v + 0.07 + t * 0.07), [bx, by] = pt(u * 1.004 + (t - 0.5) * 0.012, v2);
    const l = 0.6 - u * 0.2 + (t - 0.5) * 0.46 + (noise(u * 7, v * 5) - 0.5) * 0.3 - 0.32 * Math.exp(-f * 7) + 0.16 * smooth(0.55, 1, f) - 0.1 * v - 0.12 * smooth(0.75, 1, Math.abs(u));
    c.strokeStyle = css(STRAW(clamp(l)), 0.8); c.lineWidth = 0.7 + t * 0.7; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
  }
  glow(c, x - 40, base - 92, 38, 18, '#FFFBD2', 0.42);
  // สันหลังคาถักหนา
  for (let i = 0; i < 900; i++) { const u = R() * 2 - 1, [ax, ay] = pt(u * 1.03, 0), l = 9 + R() * 4 + 2.6 * Math.sin(u * 20), t = R(); c.strokeStyle = css(STRAW(clamp(0.5 - u * 0.16 + (t - 0.5) * 0.5))); c.lineWidth = 1; c.beginPath(); c.moveTo(ax + (t - 0.5) * 3, ay - 3 - R() * 2); c.lineTo(ax + u * 3 + (R() - 0.5) * 2, ay + l * 0.8); c.stroke(); }
  c.strokeStyle = 'rgba(140,92,40,.6)'; c.lineWidth = 1.3; for (const o of [2.2, 5.2]) { c.beginPath(); for (let i = 0; i <= 24; i++) { const [ax, ay] = pt((i / 12 - 1) * 1.01, 0); i ? c.lineTo(ax, ay + o + (i % 2 ? 1.3 : -1.3)) : c.moveTo(ax, ay + o); } c.stroke(); }
  // หญ้ากับดอกไม้ติดโคนบ้าน
  tufts(c, x - 74, x - 18, base + 4, 9, 12, 3); tufts(c, x + 26, x + 76, base + 4, 8, 12, 5); for (const [fx, fy, r, k] of [[-66, 1, 4, 'white'], [-50, 4, 3.4, 'pink'], [-30, 3, 3, 'white'], [36, 3, 3.4, 'pink'], [56, 3, 4, 'white'], [70, 5, 3.2, 'pink']]) blossom(c, x + fx, base + fy, r, k, 0);
  tufts(c, 14, w - 14, h - 2, 26, 9, 8);
}

// ── บ่อบัวกับสะพาน ──
function pond(c, w0, h) {
  const o = (w0 - 600) / 2, w = 600, top = h - 33; c.save(); c.translate(o, 0);
  mound(c, 236, 588, top - 11, h, 23);   // ตลิ่งฝั่งไกล ให้สะพานพาดบนดิน ไม่ใช่บนหมอก
  tufts(c, 262, 560, top - 6, 22, 8, 24, 0.1); tufts(c, 60, 372, top + 3, 24, 11, 21); tufts(c, 372, 552, top + 4, 15, 11, 22);
  water(c, () => { c.beginPath(); c.moveTo(14, h + 4); c.bezierCurveTo(26, top + 15, 58, top + 6, 118, top + 3); c.bezierCurveTo(180, top - 2, 250, top + 3, 320, top); c.bezierCurveTo(400, top - 3, 450, top, 480, top + 2); c.bezierCurveTo(545, top + 6, 574, top + 15, w - 12, h + 4); c.closePath(); }, 10, top - 2, w - 20, 36, 4);
  const bx = 398, by = top + 9, bw = 98, arc = (lift, a = 0, b = 1) => (t) => { const s = mix(a, b, t); return [bx - bw + s * bw * 2, by - Math.sin(Math.PI * s) * 25 - lift]; }, at = (t, l) => arc(l)(t);
  glow(c, bx, h - 12, bw * 0.96, 8, '#2F8A84', 0.5); glow(c, bx, h - 7, bw * 0.7, 5, '#C99A5E', 0.3);   // เงาสะพานในน้ำ
  // ราวหลัง
  for (const t of [0.14, 0.38, 0.62, 0.86]) { const [px, py] = at(t, 9); beam(c, line(px + 3, py, px + 3, py - 15), 4.6, { seed: t * 40, len: 15, lit: -0.12 }); } beam(c, arc(25, 0.03, 0.97), 4, { seed: 4, len: 190, lit: -0.12 });
  // พื้นไม้: คานโค้ง + หัวกระดานเรียง
  beam(c, arc(5), 9, { seed: 6, len: 210, lit: -0.24 }); for (let i = 0; i < 34; i++) { const s = (i + 0.5) / 34, [px, py] = at(s, 11.5); c.save(); c.translate(px, py); c.rotate(-Math.cos(Math.PI * s) * 0.38); c.fillStyle = lg(c, 0, -3.6, 0, 4, [[0, css(WOOD(0.96 - (i % 3) * 0.07))], [0.45, css(WOOD(0.7 - (i % 2) * 0.08))], [1, css(WOOD(0.36))]]); c.beginPath(); c.roundRect(-2.75, -3.6, 5.3, 7.6, 1.3); c.fill(); c.restore(); }
  // ราวหน้า + เสา
  beam(c, arc(20.5), 4.2, { seed: 9, len: 200, lit: -0.02 }); beam(c, arc(29), 5.4, { seed: 8, len: 200, lit: 0.08 });
  for (const [t, ph] of [[0.02, 33], [0.27, 31], [0.5, 31], [0.73, 31], [0.98, 33]]) { const [px, py] = at(t, 3); beam(c, line(px, py + 3, px, py + 3 - ph), 8.4, { seed: 50 + t * 30, len: ph, lit: 0.02 }); const yy = py + 2 - ph; c.fillStyle = css(WOOD(0.5)); oval(c, px, yy + 1, 5.6, 2.2); const g = c.createRadialGradient(px - 1.6, yy - 4.4, 0.4, px, yy - 2.6, 5.4); for (const [p, l] of [[0, 1], [0.45, 0.74], [1, 0.34]]) g.addColorStop(p, css(WOOD(l))); c.fillStyle = g; oval(c, px, yy - 2.6, 4.9, 4.7); }
  for (const [rx, ry, rw] of [[96, h - 1, 38], [66, h + 1, 24], [146, top + 8, 22], [292, top + 8, 32], [312, top + 10, 20], [498, top + 12, 32], [522, h - 1, 38], [548, h + 1, 24]]) { glow(c, rx, ry, rw * 0.6, 3, '#2B7F80', 0.4); stone(c, rx, ry, rw, 0.05); }
  tufts(c, 60, 118, h + 1, 6, 15, 31); tufts(c, 500, 566, h + 1, 7, 16, 32); tufts(c, 284, 302, top + 9, 3, 13, 33); tufts(c, 488, 506, top + 12, 3, 13, 34);
  lily(c, 182, h - 10, 1, true, 1); lily(c, 238, h - 19, 0.62, false, 2); lily(c, 452, h - 9, 0.95, true, 3); lily(c, 338, h - 9, 0.66, false, 4); lily(c, 262, h - 8, 0.5, false, 5);
  c.restore();
}
function pool(c, w0, h) {
  const w = 300, top = h - 24; c.save(); c.translate((w0 - w) / 2, 0); tufts(c, 44, 256, top + 3, 16, 11, 41);
  water(c, () => { c.beginPath(); c.moveTo(6, h + 4); c.bezierCurveTo(22, top + 7, 70, top + 1, 150, top); c.bezierCurveTo(230, top + 1, 278, top + 7, w - 6, h + 4); c.closePath(); }, 4, top - 1, w - 8, 27, 7);
  for (const [rx, ry, rw] of [[56, h - 1, 32], [36, h + 1, 20], [246, h - 1, 30], [266, h + 1, 19], [94, top + 5, 21]]) stone(c, rx, ry, rw, 0.05); tufts(c, 28, 74, h + 1, 5, 14, 42); tufts(c, 232, 280, h + 1, 5, 14, 43);
  lily(c, 122, h - 9, 0.88, true, 6); lily(c, 206, h - 8, 0.72, false, 7); lily(c, 160, h - 15, 0.46, false, 8); c.restore();
}
function fence(c, w, h) {
  const y = h - 6; for (const [a, b, s] of [[30, 88, 1], [88, 146, 2]]) { beam(c, line(a - 4, y - 27, b + 4, y - 25 - s, 1), 8, { seed: s, len: 64, lit: 0.04 }); beam(c, line(a - 4, y - 13, b + 4, y - 12 - s, 0.8), 7, { seed: s + 5, len: 64 }); }
  post(c, 30, y, 12, 38, 1); post(c, 88, y, 13, 42, 2, 0.02); post(c, 146, y, 12, 37, 3); tufts(c, 14, 162, y + 4, 17, 13, 51);
  for (const [x, s, k] of [[12, 4.6, 'white'], [22, 3.6, 'pink'], [156, 4.8, 'white'], [166, 3.8, 'pink'], [112, 3.6, 'white'], [66, 3.2, 'pink']]) blossom(c, x, y - 3 - (s > 4 ? 3 : 0), s, k, 0.03);
}
// ── ของเก็บเกี่ยว ──
function crate(c, x, y, w, h, seed) {
  glow(c, x + w / 2 + 3, y, w * 0.62, 5, '#3F7A35', 0.5); c.fillStyle = lg(c, x, 0, x + w, 0, [[0, '#A8763F'], [1, '#7A5030']]); c.fillRect(x + 2, y - h + 3, w - 4, h - 3);
  const n = Math.max(2, Math.round(h / 12)), b = h / n; for (let i = 0; i < n; i++) beam(c, line(x + 1, y - b * (i + 0.5), x + w - 1, y - b * (i + 0.5)), b - 1.6, { flat: 1, seed: seed + i, len: w, lit: -0.06 });
  beam(c, line(x + 6, y - 4, x + w - 6, y - h + 5), 6.4, { flat: 1, seed: seed + 11, len: w * 1.2, lit: 0.02 });
  for (const X of [x + 3.4, x + w - 3.4]) beam(c, line(X, y, X, y - h), 7, { flat: 1, seed: seed + X, len: h, lit: 0.06 }); beam(c, line(x - 2, y - h, x + w + 2, y - h), 6, { flat: 1, seed: seed + 7, len: w, lit: 0.16 });
}
function basket(c, x, y, w) {
  const h = w * 0.44, R = rng(Math.round(w)), top = y - h; glow(c, x + 3, y, w * 0.5, 5, '#3F7A35', 0.55);
  // กล้วยเป็นหวี ๆ คว่ำซ้อนกัน พาดล้นปากตะกร้า
  for (const [ox, oy, s, tilt] of [[-0.2, -0.14, 0.86, 0.32], [0.21, -0.14, 0.86, -0.32], [0.01, -0.25, 1, 0]]) { c.save(); c.translate(x + ox * w, top + oy * w); c.rotate(-tilt); for (const row of [1, 0]) for (let i = 0; i < 5 - row; i++) { const u = (i + 0.5) / (5 - row) * 2 - 1; finger(c, u * w * 0.1 * s, row ? -1 : 0.5, w * 0.36 * s, w * 0.128 * s, -u * 0.62, -u * 0.26, 0.03, row); } c.fillStyle = lg(c, 0, -5, 0, 4, [[0, '#A98548'], [1, '#C9D27A']]); c.beginPath(); c.roundRect(-w * 0.085 * s, -w * 0.065, w * 0.17 * s, w * 0.085, 3); c.fill(); c.restore(); }
  const half = (v) => w * mix(0.35, 0.47, Math.pow(v, 0.7)), rows = Math.round(h / 4.4);   // v 0 ก้น → 1 ปาก
  for (let r = 0; r < rows; r++) { const v = (r + 0.5) / rows, hw = half(v), n = Math.round(w / 6.6); c.fillStyle = css(WOOD(0.26)); c.fillRect(x - hw, y - h * (r + 1) / rows, hw * 2, h / rows + 0.6); for (let i = 0; i < n; i++) { const u = ((i + (r % 2) * 0.5) / n) * 2 - 1 + 0.05; if (u > 0.97) continue; const l = 0.72 - Math.pow(Math.max(0, u + 0.25), 1.6) * 0.34 - 0.14 * smooth(-0.7, -1, u) + (R() - 0.5) * 0.12 - (1 - v) * 0.1; const px = x + u * hw, py = y - h * v; c.fillStyle = lg(c, 0, py - 2.4, 0, py + 2.6, [[0, css(STRAW(clamp(l + 0.2)))], [1, css(mixc(STRAW(clamp(l - 0.24)), rgb('#A9713C'), 0.3))]]); oval(c, px, py, hw / n * 1.12, 2.4); } }
  beam(c, line(x - w * 0.5, top + 1, x + w * 0.5, top + 1, 1.4), 6.6, { seed: 3, len: w, lit: 0.12 }); for (let i = 0; i < 12; i++) { const px = x - w * 0.46 + i * w * 0.084; c.strokeStyle = 'rgba(122,80,42,.4)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(px, top - 2); c.lineTo(px + 3.4, top + 5); c.stroke(); }
}
function harvest(i) { return (c, w, h) => { const y = h - 4; if (!i) { crate(c, 96, y, 56, 47, 1); crate(c, 146, y + 1, 42, 26, 5); basket(c, 54, y + 1, 72); } else { crate(c, 22, y, 48, 40, 2); basket(c, 112, y + 1, 74); basket(c, 176, y + 2, 50); } tufts(c, 6, w - 6, y + 4, 24, 10, 60 + i); for (const [x, k] of [[12, 'white'], [92, 'pink'], [198, 'white']]) blossom(c, x, y - 1, 3.4, k, 0.03); }; }
// ── ทางเดิน / ลำธาร ──
function lane(stream) { return (c, w, h) => {
  const x = w / 2, R = rng(stream ? 71 : 72); mound(c, x - 170, x + 170, h - 42, h + 2, 9);
  const way = () => { c.beginPath(); c.moveTo(x - 4, h - 41); c.bezierCurveTo(x + 40, h - 32, x - 46, h - 26, x - 30, h - 16); c.bezierCurveTo(x - 24, h - 8, x - 42, h - 4, x - 66, h + 3); c.lineTo(x + 56, h + 3); c.bezierCurveTo(x + 46, h - 8, x + 14, h - 12, x + 10, h - 18); c.bezierCurveTo(x + 4, h - 26, x + 62, h - 30, x + 8, h - 41); c.closePath(); };
  if (stream) { water(c, way, x - 66, h - 41, 130, 43, 5); for (const [rx, ry, rw] of [[-54, 0, 26], [-36, 1, 16], [52, 0, 26], [-33, -18, 14], [28, -17, 15], [36, -28, 9]]) stone(c, x + rx, h + ry, rw, 0.05); }
  else { way(); c.strokeStyle = 'rgba(110,164,70,.4)'; c.lineWidth = 5; c.stroke(); c.fillStyle = lg(c, 0, h - 41, 0, h, [[0, '#F4E9C0'], [1, '#E6CB90']]); c.fill(); c.save(); way(); c.clip(); for (let i = 0; i < 120; i++) { c.fillStyle = i % 2 ? 'rgba(255,250,224,.55)' : 'rgba(180,136,82,.3)'; const t = R(); oval(c, x - 66 + R() * 124, h - 41 + t * 42, (1 + R() * 5) * (0.4 + t), 0.4 + t * R()); } c.restore(); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const t = i / 8; tussock(c, x + s * mix(14, 66, t * t) + (s < 0 ? -10 * Math.sin(t * 5) : 6 * Math.sin(t * 5)), h - 38 + t * 38, 5 + t * 9, R, { n: 14, k: 0.08, lit: 0.05 }); }
  tufts(c, x - 160, x - 70, h, 9, 10, 81); tufts(c, x + 72, x + 160, h, 9, 10, 82); for (const [fx, fy, k] of [[-80, -5, 'white'], [-60, -14, 'pink'], [76, -6, 'pink'], [62, -16, 'white']]) blossom(c, x + fx, h + fy, 3, k, 0.05);
}; }

const PAINT = { house, pond, pool, fence, harvest0: harvest(0), harvest1: harvest(1), path: lane(false), stream: lane(true) };
export function paintMarks(q) {
  const L = Object.entries(MARKS), c = sheet(Math.max(...L.map(([, m]) => m.x + m.w)), Math.max(...L.map(([, m]) => m.y + m.h)), q);
  for (const [k, m] of L) { c.save(); c.beginPath(); c.rect(m.x, m.y, m.w, m.h); c.clip(); c.translate(m.x, m.y); PAINT[k](c, m.w, m.h); c.restore(); }
  return c.canvas;
}
