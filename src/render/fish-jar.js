/**
 * โหลแก้วหูแมวใส่ปลา ลอยตามหลังน้อง (แนวคิดผู้ใช้ 29 ธ.ค. 2026 · ภาพร่าง — ภาพจริงวางใน fish-slots/ ช่อง J1 J2)
 * พิกัดในโหล: (0,0) = กลางโหล · ตัวโหลสูงราว -33..31 กว้าง ±34 · ปากโหลอยู่ที่ JAR.mouth
 * อนาคตทำสกินภาชนะอื่น: เปลี่ยน bowl / rim / ของแต่ง แต่คงช่องปลาว่าย (SLOTS) กับปากโหลไว้
 */
import { drawSlot, hasArt } from './fish-art.js';

const TAU = Math.PI * 2, INK = '#55719E';
export const JAR = { mouth: -34, r: 6.6, top: -20, bottom: 30 };
/** ที่ประจำของปลาในโหล เรียงจากก้นขึ้นบน — ยิ่งเก็บมากยิ่งอัดเต็ม */
export const SLOTS = [[20, [-8, 8]], [11.5, [-16, 0, 16]], [3, [-19, -2, 15]], [-5.5, [-15, 2, 19]], [-13, [-15, 0, 15]], [20, [0]], [-9, [8]]].flatMap(([y, xs]) => xs.map((x) => [x, y]));

function bowl(c, e = 0) {
  c.beginPath(); c.moveTo(-17 - e, -27 - e); c.bezierCurveTo(-43 - e, -19 - e, -41 - e, 30 + e, -15, 31 + e); c.lineTo(15, 31 + e); c.bezierCurveTo(41 + e, 30 + e, 43 + e, -19 - e, 17 + e, -27 - e); c.closePath();
}
function ear(c, s) {
  c.beginPath(); c.moveTo(s * 9, -32); c.quadraticCurveTo(s * 13, -46, s * 20, -46.5); c.quadraticCurveTo(s * 25, -42, s * 23.5, -31); c.closePath();
}

/** fill 0..1 = น้ำกับปลาเต็มแค่ไหน · slosh = เอียงของผิวน้ำ · wave = แรงกระเพื่อม · fish(c) = วาดปลาในโหล */
export function drawFishJar(ctx, x, y, s, { rot = 0, sx = 1, sy = 1, fill = 0, slosh = 0, wave = 0, t = 0, fish } = {}) {
  const c = ctx; c.save(); c.translate(x, y); c.rotate(rot); c.scale(s * sx, s * sy); c.lineJoin = c.lineCap = 'round';
  const back = drawSlot(c, 'J1', 100, t / 8), front = hasArt('J2');
  // หูแก้ว (หลังขอบปาก)
  if (!back) for (const k of [-1, 1]) { ear(c, k); c.fillStyle = 'rgba(236,250,255,.72)'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); c.save(); c.translate(k * 17.5, -36.5); c.scale(0.5, 0.5); c.beginPath(); c.moveTo(-6, 5); c.quadraticCurveTo(0, -14, 6, 5); c.closePath(); c.fillStyle = '#FFB3CF'; c.fill(); c.restore(); }
  // เนื้อแก้ว + น้ำ + ปลา
  if (!back) { bowl(c); c.fillStyle = 'rgba(238,251,255,.5)'; c.fill(); }
  c.save(); bowl(c, -1); c.clip();
  const lv = 27 - 43 * (0.34 + fill * 0.66), surf = (dy) => { c.beginPath(); c.moveTo(-46, 40); for (let i = 0; i <= 12; i++) { const u = -46 + i * 7.67; c.lineTo(u, lv + dy + u * slosh + Math.sin(u * 0.16 + t * 0.22) * (0.9 + wave)); } c.lineTo(46, 40); c.closePath(); };
  const g = c.createLinearGradient(0, lv, 0, 31); g.addColorStop(0, 'rgba(158,232,255,.72)'); g.addColorStop(1, 'rgba(92,190,240,.74)');
  surf(0); c.fillStyle = g; c.fill();
  fish?.(c);
  surf(0); c.fillStyle = 'rgba(150,225,255,.16)'; c.fill();
  c.beginPath(); for (let i = 0; i <= 12; i++) { const u = -46 + i * 7.67; c.lineTo(u, lv + u * slosh + Math.sin(u * 0.16 + t * 0.22) * (0.9 + wave)); } c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 1.8; c.stroke();
  // ฟองลอยขึ้น
  c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) { const k = (t * 0.011 + i * 0.27) % 1, by = 26 - k * (26 - lv); c.beginPath(); c.arc(-14 + i * 10 + Math.sin(t * 0.08 + i) * 2, by, 1 + (i % 2) * 0.7, 0, TAU); c.fill(); }
  if (front) { c.restore(); drawSlot(c, 'J2', 100, t / 8); c.restore(); return; }
  // แสงบนแก้ว อยู่ในขอบโหล
  c.strokeStyle = 'rgba(255,255,255,.88)'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(-27.5, -9); c.quadraticCurveTo(-31.5, 3, -27, 14); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(-23.5, 20); c.lineTo(-22.8, 20.8); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(28, 16); c.quadraticCurveTo(31, 6, 28.5, -5); c.stroke();
  c.restore();
  bowl(c); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
  // ขอบปากโหล
  c.beginPath(); c.roundRect(-21, -33, 42, 8, 4); const q = c.createLinearGradient(0, -33, 0, -25); q.addColorStop(0, '#FFFFFF'); q.addColorStop(1, '#C5E6F7'); c.fillStyle = q; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  // โบว์ชมพูที่คอโหล
  c.save(); c.translate(15, -22); c.rotate(0.22); c.strokeStyle = '#A83C6C'; c.lineWidth = 1.7;
  for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(k * 4, -8, k * 12, -8, k * 11.5, 0); c.bezierCurveTo(k * 12, 7, k * 4, 6, 0, 0); c.fillStyle = '#FF9CC2'; c.fill(); c.stroke(); }
  c.beginPath(); c.arc(0, 0, 3.3, 0, TAU); c.fillStyle = '#FF7DAE'; c.fill(); c.stroke(); c.restore();
  c.restore();
}
