/**
 * ลูกไหมพรม — อาวุธแก้ป่วนของน้อง (หน้าทดลอง fish-lab.html · 29 ธ.ค. 2026 · แบบร่าง)
 *   drawYarnBall  ลูกไหม · drawYarnString  เส้นไหมที่ลากตาม · drawYarnWrap  เส้นไหมพันรอบตัว
 */
import { drawSlot, hasArt } from './fish-art.js';

const TAU = Math.PI * 2, INK = '#8A2F63', BASE = '#FF8DBB', LOW = '#E9609A', LIT = '#FFD0E3';

export function drawYarnBall(ctx, x, y, r, rot = 0) {
  const c = ctx; c.save(); c.translate(x, y);
  if (hasArt('Y1')) { c.rotate(rot); drawSlot(c, 'Y1', r * 2.86); c.restore(); return; }
  c.beginPath(); c.arc(0, 0, r, 0, TAU);
  const g = c.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r * 1.05); g.addColorStop(0, '#FFB9D6'); g.addColorStop(0.55, BASE); g.addColorStop(1, LOW);
  c.fillStyle = g; c.fill(); c.save(); c.clip(); c.rotate(rot); c.lineCap = 'round';
  // เส้นไหมสามกลุ่มไขว้กัน
  for (const [a, col, n] of [[0.2, LOW, 5], [2.2, LIT, 4], [1.2, '#D94B88', 4]]) {
    c.save(); c.rotate(a); c.strokeStyle = col; c.lineWidth = r * 0.11;
    for (let i = 0; i < n; i++) { const q = (i - (n - 1) / 2) * r * 0.27 + (col === LIT ? r * 0.12 : 0); c.beginPath(); c.moveTo(-r * 1.05, q - r * 0.15); c.quadraticCurveTo(0, q + r * 0.42, r * 1.05, q - r * 0.15); c.stroke(); }
    c.restore();
  }
  c.restore(); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.strokeStyle = INK; c.lineWidth = Math.max(1.4, r * 0.13); c.stroke();
  c.restore();
}

/** เส้นไหมหย่อนจากอุ้งเท้าถึงลูก · t ทำให้พลิ้ว */
export function drawYarnString(ctx, x0, y0, x1, y1, t = 0, a = 1) {
  const c = ctx, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + 8 + Math.sin(t * 0.5) * 5; c.save(); c.globalAlpha *= a; c.lineCap = 'round';
  for (const [w, col] of [[4.4, INK], [2.4, BASE]]) { c.beginPath(); c.moveTo(x0, y0); c.bezierCurveTo(mix(x0, mx, 0.6), my - 18, mix(x1, mx, 0.6), my + 10, x1, y1); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
  c.restore();
}
const mix = (a, b, k) => a + (b - a) * k;

/** พันรอบตัว: (x, y) = กลางตัว · w ครึ่งความกว้าง · h ครึ่งความสูงช่วงที่พัน · k 0..1 พันไปแล้วกี่ส่วน */
export function drawYarnWrap(ctx, x, y, w, h, k, t = 0) {
  const c = ctx, n = 6; c.save(); c.translate(x, y); c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const q = Math.min(1, Math.max(0, k * n - i)); if (!q) break;
    const v = (i / (n - 1) - 0.5) * 2, yy = v * h, ww = w * (1 - 0.14 * v * v - (v < 0 ? 0.24 * -v : 0)), tilt = (i % 2 ? 1 : -1) * 3.4 + Math.sin(t * 0.5 + i) * 0.5;
    for (const [lw, col] of [[7.4, INK], [4.6, i % 3 === 1 ? LIT : BASE]]) { c.beginPath(); c.moveTo(-ww, yy - tilt); c.quadraticCurveTo((q * 2 - 1) * ww * 0.5 - ww * 0.5, yy + 7, (q * 2 - 1) * ww, yy + tilt * (q * 2 - 1)); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); }
  }
  c.restore();
}
