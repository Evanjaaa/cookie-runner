// src/town/boat-call.js
// ─────────────────────────────────────────────────────────────
// บอกว่า "นั่งเรือลำนี้ได้" (ผู้ใช้ 2 ม.ค. 2027): แทนป้าย "ล่องเรือกับ… · กด E" เหนือหัว กับปุ่มชมพูบนมือถือ
//   ออร่าฟ้าจาง ๆ ที่เบาะผู้โดยสารของเรือที่จอดว่าง (วาดในลำเรือ หลังกราบหน้า) — แตะ/คลิกเรือ = ขึ้นลำนั้น · ปุ่ม E ยังใช้ได้เงียบ ๆ
//   กรอบข้อความ "แตะเพื่อนั่งเรือ" ชี้ที่เบาะ: ครั้งแรกที่เดินมาถึงท่า ค้าง 4.8 วิ แล้วไม่ขึ้นอีก (จำในเครื่อง)
// ─────────────────────────────────────────────────────────────
import { BOAT_Y, BOAT_SEAT } from './boat-art.js';

const TAU = Math.PI * 2, CY = -31;   // กลางผิวเบาะ (พิกัดเรือ: กลางลำที่ระดับน้ำ)
const blue = (a) => `rgba(84,190,255,${a.toFixed(3)})`, ice = (a) => `rgba(232,249,255,${a.toFixed(3)})`;

/** แสงนุ่มทรงรี (rx × ry) */
function soft(c, x, y, rx, ry, stops) {
  c.save(); c.translate(x, y); c.scale(rx, ry);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [p, col] of stops) g.addColorStop(p, col);
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
}
function sparkle(c, x, y, r) {
  c.beginPath(); c.moveTo(x, y - r);
  for (const [px, py, qx, qy] of [[r, 0, .18, -.18], [0, r, .18, .18], [-r, 0, -.18, .18], [0, -r, -.18, -.18]]) c.quadraticCurveTo(x + qx * r, y + qy * r, x + px, y + py);
  c.fill();
}
/** ออร่าที่เบาะผู้โดยสาร · เรียกในช่อง passenger ของ drawBoat (พิกัดเรือ ไม่กลับด้าน) · near = อยู่ใกล้ท่า (สว่างขึ้น) */
export function seatGlow(c, b, t, near) {
  const x = b.dir * BOAT_SEAT.x, br = 0.5 + 0.5 * Math.sin(t * 0.045 + b.i), a = (near ? 1 : 0.66) * (0.8 + 0.2 * br);
  c.save();
  // ม่านแสงลอยขึ้นจากเบาะ (ขอบฟุ้งทุกด้าน) + แสงนวลรอบเบาะ
  c.save(); c.beginPath(); c.rect(x - 50, CY - 80, 100, 82); c.clip();
  soft(c, x, CY + 2, 27, 62 + 5 * br, [[0, ice(0.66 * a)], [0.3, blue(0.5 * a)], [0.65, blue(0.24 * a)], [1, blue(0)]]);
  c.restore();
  soft(c, x, CY, 36, 15, [[0, ice(0.7 * a)], [0.4, blue(0.5 * a)], [1, blue(0)]]);
  // วงแสงแผ่ออกจากเบาะช้า ๆ
  for (let j = 0; j < 2; j++) {
    const u = (t * 0.0085 + j / 2) % 1;
    const q = a * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.05));
    c.beginPath(); c.ellipse(x, CY, 11 + 21 * u, 3.4 + 6.4 * u, 0, 0, TAU);
    c.strokeStyle = blue(0.3 * q); c.lineWidth = 4; c.stroke(); c.strokeStyle = ice(0.6 * q); c.lineWidth = 1; c.stroke();
  }
  // ประกายลอยขึ้น
  for (let i = 0; i < 7; i++) {
    const u = (t * 0.0056 + i * 0.381) % 1, sx = x + Math.sin(i * 2.4) * 15 + Math.sin(t * 0.03 + i * 1.7) * 2.6, sy = CY - 2 - u * 50;
    c.fillStyle = i % 3 ? ice(a * Math.sin(u * Math.PI)) : `rgba(168,226,255,${(a * Math.sin(u * Math.PI)).toFixed(3)})`;
    sparkle(c, sx, sy, 1.9 + (i % 3) * 0.8);
  }
  c.restore();
}

// ── กรอบข้อความครั้งแรก ──
const KEY = 'meowTown.boatHint', SHOW = 4800;
let seen = false, hint = null;
try { seen = localStorage.getItem(KEY) === '1'; } catch { /* โหมดส่วนตัว: ขึ้นครั้งเดียวต่อการเปิด */ }
if (import.meta.env.DEV && new URLSearchParams(location.search).has('boathint')) seen = false;   // ทดสอบ: ให้ขึ้นใหม่
export const boatHintOn = () => !!hint;
/** เรียกทุกเฟรม · b = เรือว่างที่ควรชี้ (null = ไม่ได้อยู่ที่ท่า/เรือไม่ว่าง) · นับเวลาจริง สลับแท็บไป = ไม่นับ */
export function stepBoatHint(b, now) {
  if (hint) {
    hint.ms += Math.min(100, now - hint.last); hint.last = now;
    if (b && b !== hint.b) hint.b = b;   // เดินไปอีกข้างของท่า = ชี้ลำที่ใกล้กว่า
    if (hint.b.st !== 'home') hint.ms = Math.max(hint.ms, SHOW - 260);   // มีคนขึ้นลำนี้แล้ว = จางหาย
    if (hint.ms >= SHOW) hint = null;
  } else if (b && !seen) {
    seen = true; hint = { b, ms: 0, last: now };
    try { localStorage.setItem(KEY, '1'); } catch { /* เก็บไม่ได้ก็แค่ขึ้นซ้ำ */ }
  }
}
export function endBoatHint() { hint = null; }
/** พิกัดโลก · view = [x0, x1] ขอบจอ · กรอบเยื้องไปทางหัวเรือ ไม่บังหน้าคนพาย (ปลายยังชี้กลางเบาะ) */
export function drawBoatHint(c, t, view) {
  if (!hint) return;
  const { b, ms } = hint, inn = Math.min(1, ms / 260), a = Math.min(inn, (SHOW - ms) / 260, 1), text = 'แตะเพื่อนั่งเรือ';
  const sx = b.x + b.dir * BOAT_SEAT.x, tip = BOAT_Y - b.up + CY - 9 + Math.sin(t * 0.13) * 3.2;
  c.save();
  c.globalAlpha = Math.max(0, a);
  c.font = '700 13.5px Mali, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(text).width + 28, h = 29, x = Math.max(view[0] + w / 2, Math.min(view[1] - w / 2, sx + b.dir * 24)), y = tip - 11 - h;
  const z = 0.7 + 0.3 * inn + Math.sin(inn * Math.PI) * 0.08;   // เด้งเข้าจากปลายที่ชี้
  c.translate(sx, tip); c.scale(z, z); c.translate(-sx, -tip);
  const box = new Path2D(); box.roundRect(x - w / 2, y, w, h, 14.5);
  const tail = new Path2D(); tail.moveTo(sx - 8, y + h - 1.5); tail.quadraticCurveTo(sx - 2, y + h + 3, sx, tip); tail.quadraticCurveTo(sx + 2, y + h + 3, sx + 8, y + h - 1.5); tail.closePath();
  c.save(); c.shadowColor = 'rgba(40,110,190,.45)'; c.shadowBlur = 12 * c.getTransform().a; c.shadowOffsetY = 2 * c.getTransform().a; c.fillStyle = '#fff'; c.fill(box); c.restore();
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#FFFFFF'); g.addColorStop(1, '#DDF3FF');
  c.fillStyle = g; c.fill(box); c.fillStyle = '#DDF3FF'; c.fill(tail);
  c.fillStyle = '#2C74B8'; c.fillText(text, x, y + h / 2 + 1);
  c.restore();
}
