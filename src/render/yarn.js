/**
 * ลูกไหมพรม — อาวุธแก้ป่วนของน้อง · ภาพผู้ใช้ pastel-pink-yarn-v01.svg (29 ธ.ค. 2026)
 *   drawYarnBall  ลูกไหม (tail = ปลายไหมที่ห้อย) · drawYarnString  เส้นไหมที่ลากตามตอนปา
 */
import text from './fish-art/pastel-pink-yarn-v01.svg?raw';
import { bakePart, openSvg, pivot, put } from './svg-parts.js';

const INK = '#824030', BASE = '#FDA4BA', LIT = '#FFC6D5', CX = 728, CY = 532, R = 409;
let ball = null, end = null;

export async function loadYarn() {
  const svg = openSvg(text);
  [ball, end] = await Promise.all([
    bakePart(svg, { show: ['yarn-ball-base', 'yarn-rear-wraps', 'yarn-center-wraps', 'yarn-right-sweep', 'yarn-top-diagonal'], box: [310, 112, 838, 840], k: 0.17 }),
    bakePart(svg, { show: ['yarn-loose-end'], box: [900, 770, 326, 160], k: 0.17 }),
  ]);
}
export function drawYarnBall(ctx, x, y, r, rot = 0, { tail = true, swing = 0 } = {}) {
  const c = ctx; if (!ball) return; c.save(); c.translate(x, y); c.rotate(rot); c.scale(r / R, r / R); c.translate(-CX, -CY);
  if (tail) pivot(c, end, 960, 850, { rot: swing }); put(c, ball); c.restore();
}

/** เส้นไหมหย่อนจากอุ้งเท้าถึงลูก · t ทำให้พลิ้ว */
export function drawYarnString(ctx, x0, y0, x1, y1, t = 0, a = 1) {
  const c = ctx, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 8 + Math.sin(t * 0.5) * 5; c.save(); c.globalAlpha *= a; c.lineCap = 'round';
  for (const [w, col, d] of [[5, INK, 0], [3, BASE, 0], [1, LIT, -0.6]]) { c.beginPath(); c.moveTo(x0, y0 + d); c.bezierCurveTo(mix(x0, mx, 0.6), my - 18 + d, mix(x1, mx, 0.6), my + 10 + d, x1, y1 + d); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
  c.restore();
}
const mix = (a, b, k) => a + (b - a) * k;

/**
 * เส้นไหมหมุนพันรอบตัว: ลูกไหมวิ่งวนนำหน้า ลากเส้นเป็นวงจากหัวลงเท้า แล้วรัดเข้าหาตัว
 * (x, y) = กลางตัว · k 0..1 · front = false วาดครึ่งที่อยู่หลังตัวก่อน แล้ววาดตัว แล้ว true วาดครึ่งหน้า
 */
const TURNS = 2.4, WIDE = 58, SNUG = 29, ease = (k) => k * k * (3 - 2 * k), lim = (v) => Math.max(0, Math.min(1, v));
export function coilPoint(k, p) {          // p = มุมที่ลูกไหมเดินมาแล้ว (0..TURNS รอบ)
  const tight = ease(lim((k - 0.52) / 0.3)), a = Math.PI - p * Math.PI * 2, r = mix(WIDE, SNUG, tight) * (1 + 0.1 * Math.sin(p * 5) * (1 - tight));
  return [Math.cos(a) * r, mix(mix(-27, 25, p / TURNS), mix(-1, 20, p / TURNS), tight) + Math.sin(a) * r * 0.27 - Math.cos(a) * mix(8, 3, tight), Math.sin(a) >= 0];
}
export const COIL_START = coilPoint(0, 0);
export function drawYarnCoil(ctx, x, y, k, front, t = 0) {
  const c = ctx, head = TURNS * (1 - (1 - lim(k / 0.72)) ** 1.5), cut = [0]; for (let h = 0.5; h < head; h += 0.5) cut.push(h); cut.push(head);
  c.save(); c.translate(x, y); c.lineJoin = 'round';
  for (let i = 0; i + 1 < cut.length; i++) {
    if ((i % 2 === 0) !== front) continue; const a = cut[i] - (i ? 0.012 : 0), b = cut[i + 1] + (i + 2 < cut.length ? 0.012 : 0), n = Math.max(2, Math.ceil((b - a) * 40)), pts = Array.from({ length: n + 1 }, (_, j) => coilPoint(k, a + (b - a) * j / n));
    if (!i) { const [ex, ey] = pts[0]; c.fillStyle = '#441902'; c.beginPath(); c.arc(ex, ey, 3.7, 0, 7); c.fill(); }
    for (const [w, col, d] of [[7.4, '#441902', 0], [4.6, '#FF9DBE', 0], [2.6, '#FFC4D8', -0.8]]) { c.beginPath(); pts.forEach(([px, py], j) => (j ? c.lineTo(px, py + d) : c.moveTo(px, py + d))); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'butt'; c.stroke(); }
    if (!i) { const [ex, ey] = pts[0]; c.fillStyle = '#FF9DBE'; c.beginPath(); c.arc(ex, ey, 2.3, 0, 7); c.fill(); }
  }
  const [bx, by, near] = coilPoint(k, head); if (near === front) { c.save(); c.translate(-x, -y); drawYarnBall(c, x + bx, y + by, 12.5, t * 0.5, { tail: false }); c.restore(); }
  c.restore();
}
