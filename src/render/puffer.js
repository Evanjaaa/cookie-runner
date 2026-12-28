/**
 * ปลาปักเป้า — ปลาหัวหน้าฝูงตัวแรก (หน้าทดลอง fish-lab.html · 29 ธ.ค. 2026 · แบบร่าง รอผู้ใช้ดู)
 * หันขวา · (x, y) = กลางตัว · r = รัศมีตอนปกติ · puff 0..1 = พองรับการชน · dizzy = ตาหมุนหลังชน
 */
import { drawSlot, hasArt } from './fish-art.js';

const TAU = Math.PI * 2, INK = '#7A4420';

export function drawPuffer(ctx, x, y, r, { t = 0, puff = 0, dizzy = false, rot = 0, alpha = 1 } = {}) {
  const c = ctx, R = r * (1 + puff * 1.25), sq = 1 + Math.sin(t * 0.13) * 0.03, flap = Math.sin(t * (0.32 + puff * 0.4));
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot); c.scale(sq, 2 - sq);
  const slot = puff > 0.35 && hasArt('P2') ? 'P2' : 'P1';
  if (hasArt(slot)) { drawSlot(c, slot, slot === 'P2' ? R * 3.2 : R * 4.3, t / 8); c.restore(); return; }
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = Math.max(1.6, r * 0.13);
  const body = () => { c.beginPath(); c.ellipse(0, 0, R * (1.1 - puff * 0.08), R * (0.92 + puff * 0.08), 0, 0, TAU); };
  // หาง
  c.save(); c.translate(-R * 0.98, 0); c.rotate(flap * 0.28);
  c.beginPath(); c.moveTo(R * 0.14, -r * 0.2); c.quadraticCurveTo(-r * 0.5, -r * 0.75, -r * 0.78, -r * 0.5); c.quadraticCurveTo(-r * 0.56, 0, -r * 0.78, r * 0.5); c.quadraticCurveTo(-r * 0.5, r * 0.75, R * 0.14, r * 0.2); c.closePath();
  c.fillStyle = '#FF9E5C'; c.fill(); c.stroke(); c.restore();
  // หนาม: ปกติเป็นตุ่มสั้น พองแล้วกางออก
  const n = 13, h = r * (0.16 + puff * 0.42);
  c.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU + 0.24; if (Math.abs(Math.sin(a / 2)) < 0.26 || Math.abs(Math.cos(a / 2)) < 0.2) continue;      // เว้นหน้ากับโคนหาง
    const ex = R * (1.1 - puff * 0.08), ey = R * (0.92 + puff * 0.08), w = 0.13;
    c.moveTo(Math.cos(a - w) * ex, Math.sin(a - w) * ey); c.lineTo(Math.cos(a) * (ex + h), Math.sin(a) * (ey + h)); c.lineTo(Math.cos(a + w) * ex, Math.sin(a + w) * ey);
  }
  c.fillStyle = '#FFE3A8'; c.stroke(); c.fill();
  // ลำตัว: หลังส้มทอง ท้องครีม
  body(); const g = c.createLinearGradient(0, -R, 0, R); g.addColorStop(0, '#FFB155'); g.addColorStop(0.5, '#FFD07A'); g.addColorStop(0.72, '#FFF3D6'); g.addColorStop(1, '#FFE6BE');
  c.fillStyle = g; c.fill();
  c.save(); body(); c.clip();
  c.fillStyle = 'rgba(226,122,52,.5)';
  for (const [px, py, pr] of [[-0.5, -0.5, 0.15], [-0.12, -0.68, 0.12], [-0.72, -0.16, 0.1], [0.24, -0.72, 0.09]]) { c.beginPath(); c.ellipse(px * R, py * R, pr * R, pr * R * 0.8, 0, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-R * 0.16, -R * 0.6, R * 0.3, R * 0.1, -0.2, 0, TAU); c.fill();      // แสงอยู่ในตัว
  c.restore(); body(); c.stroke();
  // ครีบข้าง
  c.save(); c.translate(-R * 0.3, R * 0.2); c.rotate(0.5 + flap * 0.4);
  c.beginPath(); c.moveTo(0, -r * 0.16); c.quadraticCurveTo(-r * 0.62, -r * 0.2, -r * 0.6, r * 0.14); c.quadraticCurveTo(-r * 0.3, r * 0.4, 0, r * 0.16); c.closePath();
  c.fillStyle = '#FF9E5C'; c.fill(); c.stroke(); c.restore();
  // หน้า
  const ex = R * 0.44, ey = -R * 0.1, er = r * (0.27 + puff * 0.1);
  if (dizzy) { c.beginPath(); for (let i = 0; i <= 22; i++) { const a = i * 0.52 + t * 0.2, q = er * i / 22; c.lineTo(ex + Math.cos(a) * q, ey + Math.sin(a) * q); } c.stroke(); }
  else {
    c.beginPath(); c.ellipse(ex, ey, er * 0.86, er, 0, 0, TAU); c.fillStyle = '#3B2230'; c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(ex + er * 0.24, ey - er * 0.36, er * 0.36, 0, TAU); c.fill(); c.beginPath(); c.arc(ex - er * 0.26, ey + er * 0.38, er * 0.17, 0, TAU); c.fill();
    if (puff > 0.4) { c.beginPath(); c.moveTo(ex - er, ey - er * 1.5); c.lineTo(ex + er * 0.9, ey - er * 1.02); c.stroke(); }                    // คิ้วฮึด
  }
  c.fillStyle = 'rgba(255,120,130,.55)'; c.beginPath(); c.ellipse(ex - er * 0.5, ey + er * 1.75, r * 0.2, r * 0.12, 0, 0, TAU); c.fill();
  c.beginPath(); c.ellipse(R * 0.86, R * 0.14, r * 0.12, r * (0.1 + puff * 0.05), 0, 0, TAU); c.fillStyle = '#D9584F'; c.fill(); c.lineWidth *= 0.75; c.stroke();
  c.restore();
}
