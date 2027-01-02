/**
 * คลื่นพลังจากแตรกล้วยเวทมนตร์ (ลูกสมุนด่าน 4) — วาดสดทั้งหมด
 *   LANES = สามระดับตามตารางของผู้ใช้: low ต่ำ → กระโดด · mid กลาง → หมอบ · high สูง → วิ่งตามปกติ · y,h = ช่วงที่ชนจริง · aim = องศาแตร · แต่ละระดับมีสีกับเสียงของตัวเอง
 */
import { GROUND_Y } from '../config.js';
import { jelly, label } from './mini-banner.js';

const TAU = Math.PI * 2, sin = Math.sin, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const LANES = {
  low: { y: GROUND_Y - 42, h: 42, aim: -0.36, word: 'กระโดด!', sound: 'hornLow', a: '#F1FFFF', b: '#3FD0F4', rim: '#0B5C94', glow: '96,224,255', dir: -Math.PI / 2 },
  mid: { y: GROUND_Y - 122, h: 84, aim: 0.1, word: 'หมอบ!', sound: 'hornMid', a: '#FFF0F9', b: '#FF69BC', rim: '#8C1C68', glow: '255,130,205', dir: Math.PI / 2 },
  high: { y: GROUND_Y - 218, h: 104, aim: 0.56, word: 'วิ่งต่อเลย!', sound: 'hornHigh', a: '#FEFFDC', b: '#A9E334', rim: '#3C7410', glow: '196,242,96', dir: 0 },
};
const BIG = { h: 96, a: '#FFFDE6', b: '#FFB92E', rim: '#9A4300', glow: '255,206,90' };

/** พระจันทร์เสี้ยวโค้งไปทางซ้าย สูง H หนา w */
function crescent(H, w) { const p = new Path2D(), b = 10 + H * 0.17; p.moveTo(b * 0.62, -H / 2); p.quadraticCurveTo(-b * 1.36, 0, b * 0.62, H / 2); p.quadraticCurveTo(-b * 1.36 + w * 2, 0, b * 0.62, -H / 2); p.closePath(); return p; }
/** ตัวโน้ตเล็ก */
function note(c, x, y, s, L, rot) { const p = new Path2D(); p.ellipse(0, 0, 5.4, 4.2, -0.35, 0, TAU); const q = new Path2D('M4 -1 L 4 -17 Q 12 -15 12 -8'); c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; for (const [col, w] of [[L.rim, 6.4], [L.a, 2.8]]) { c.strokeStyle = col; c.lineWidth = w; c.stroke(q); c.lineWidth = w - 2.8 + 0.01; c.stroke(p); c.fillStyle = col; c.fill(p); } c.restore(); }
/** (x, y) = กลางสันคลื่น · h = สูง · s = ขนาด · dir 1 พุ่งซ้าย, -1 ย้อนกลับไปทางขวา */
export function drawWave(c, x, y, L, t, { s = 1, dir = 1, a = 1 } = {}) {
  const h = L.h; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * dir, s);
  c.save(); c.translate(14, 0); c.scale(62, h * 0.72 + 14); const r = c.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(${L.glow},.62)`); r.addColorStop(1, `rgba(${L.glow},0)`); c.fillStyle = r; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
  for (let i = 0; i < 3; i++) { const Y = (i - 1) * h * 0.28, o = 52 + ((t * 2.4 + i * 17) % 30); c.globalAlpha = a * 0.7 * (1 - ((t * 2.4 + i * 17) % 30) / 30); c.fillStyle = L.a; c.beginPath(); c.moveTo(o - 10, Y - 1.8); c.lineTo(o + 30, Y); c.lineTo(o - 10, Y + 1.8); c.closePath(); c.fill(); }
  for (let i = 2; i >= 0; i--) {
    const H = h * (1 - i * 0.17) * (1 + sin(t * 0.5 - i) * 0.03), p = crescent(H, 13 - i * 3), dx = i * 17 + sin(t * 0.4 + i) * 1.6; c.save(); c.globalAlpha = a * [1, 0.86, 0.62][i]; c.translate(dx, 0); c.lineJoin = 'round'; c.strokeStyle = L.rim; c.lineWidth = 5 - i * 0.7; c.stroke(p);
    const q = c.createLinearGradient(-10 - H * 0.12, 0, 14, 0); q.addColorStop(0, L.a); q.addColorStop(0.55, L.b); q.addColorStop(1, L.b); c.fillStyle = q; c.fill(p); c.clip(p); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2.4; c.beginPath(); const b = 10 + H * 0.17; c.moveTo(b * 0.4, -H * 0.36); c.quadraticCurveTo(-b * 1.02, 0, b * 0.4, H * 0.36); c.stroke(); c.restore();
  }
  c.globalAlpha = a; if (dir > 0) { note(c, 62, -h * 0.2 + sin(t * 0.2) * 5, 0.86, L, sin(t * 0.16) * 0.2); if (h > 60) note(c, 72, h * 0.22 + sin(t * 0.2 + 2) * 5, 0.7, L, -0.2 + sin(t * 0.16 + 1) * 0.2); }
  c.restore();
}
/** แถบบอกระดับก่อนคลื่นมา: x0 (ฝั่งน้อง) – x1 (ปากแตร) · k 0..1 */
export function drawLane(c, L, x0, x1, k, t) {
  c.save(); c.globalAlpha *= k; const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, `rgba(${L.glow},0)`); g.addColorStop(0.25, `rgba(${L.glow},.3)`); g.addColorStop(1, `rgba(${L.glow},.46)`); c.fillStyle = g; c.beginPath(); c.roundRect(x0, L.y, x1 - x0, L.h, 16); c.fill();
  c.strokeStyle = `rgba(255,255,255,.75)`; c.lineWidth = 1.8; c.setLineDash([12, 9]); c.lineDashOffset = -t * 1.4 * -1; for (const y of [L.y + 1, L.y + L.h - 1]) { c.beginPath(); c.moveTo(x1 - 8, y); c.lineTo(x0 + 40, y); c.stroke(); } c.setLineDash([]);
  c.lineCap = c.lineJoin = 'round'; for (let i = 0; i < 5; i++) { const p = (t * 0.014 + i / 5) % 1, x = x1 - 20 - p * (x1 - x0 - 50), y = L.y + L.h / 2; c.globalAlpha = k * sin(p * Math.PI) * 0.95; for (const [col, w] of [[L.rim, 6.4], ['#FFFFFF', 3]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x + 6, y - 9); c.lineTo(x - 4, y); c.lineTo(x + 6, y + 9); c.stroke(); } }
  c.restore();
}
/** ป้ายบอกท่าหลบ: ลูกศร + คำ (words = false เหลือลูกศรอย่างเดียว) */
export function drawHint(c, L, x, y, k, t, words) {
  const w = words ? (L.word.length > 8 ? 152 : 128) : 44; c.save(); c.translate(x, y); c.scale(k * (1 + sin(t * 0.24) * 0.025), k * (1 + sin(t * 0.24) * 0.025)); jelly(c, w, 40, 'plum');
  c.save(); c.translate(words ? -w / 2 + 25 : 0, 0); c.rotate(L.dir); c.translate(sin(t * 0.3) * 2.4, 0); const p = new Path2D('M-10 -4 L 0 -4 L 0 -11 L 12 0 L 0 11 L 0 4 L -10 4Z'); c.lineJoin = 'round'; c.strokeStyle = L.rim; c.lineWidth = 5; c.stroke(p); c.fillStyle = L.b; c.fill(p); c.strokeStyle = L.a; c.lineWidth = 1.6; c.stroke(p); c.restore();
  if (words) { c.translate(16, 0); label(c, L.word, 19, '#FFFFFF', 'rgba(60,20,80,.5)'); } c.restore();
}
/** ลมถูกดูดเข้าหา (x, y) จากทางซ้ายรอบ ๆ · r = ไกลแค่ไหน · n เส้น */
export function drawSuck(c, x, y, r, n, t, k) {
  c.save(); c.lineCap = 'round'; for (let i = 0; i < n; i++) { const p = (t * 0.032 + i * 0.618) % 1, a = Math.PI + sin(i * 12.9) * 1.15, e = 1 - p * p, R = r * e + 10, q = Math.min(1, e + 0.24), R2 = r * q + 10, bend = sin(i * 4.1) * 0.35; c.globalAlpha = k * sin(p * Math.PI) * 0.9; c.strokeStyle = i % 3 ? '#FFFFFF' : '#F3C8FF'; c.lineWidth = 1.4 + (1 - e) * 2; c.beginPath(); c.moveTo(x + Math.cos(a + bend * q) * R2, y + sin(a + bend * q) * R2 * 0.8); c.quadraticCurveTo(x + Math.cos(a + bend * (e + q) / 2 + 0.05) * (R + R2) / 2, y + sin(a + bend * (e + q) / 2 + 0.05) * (R + R2) * 0.4, x + Math.cos(a + bend * e) * R, y + sin(a + bend * e) * R * 0.8); c.stroke(); } c.restore();
}
/** คลื่นอัดแน่นค้างที่ปากแตร แล้วย้อนกลับเข้าหน้า: k 0..1 · (x, y) ปากแตร · bx = ตำแหน่งหน้าของมัน */
export function drawRecoil(c, x, y, bx, k, t) { const out = clamp(k / 0.55), away = k < 0.55, u = clamp((k - 0.55) / 0.45), px = away ? x - 6 - 40 * (1 - (1 - out) ** 3) : x - 46 + (bx - x + 46) * u * u; drawWave(c, px + sin(t * 2.3) * 2.4, y + sin(t * 2.9) * 2, BIG, t, { s: away ? 0.25 + 0.75 * out : 1 - 0.2 * u, dir: away ? 1 : -1 }); }
/** ระเบิดเสียงใส่หน้า: วงแหวนกับแฉกแสง t = เฟรม (จบที่ 26) */
export function drawBlast(c, x, y, t) {
  const k = clamp(t / 26), e = 1 - (1 - k) ** 3; if (k >= 1) return; c.save(); c.translate(x, y); const a = 1 - k;
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 130 * e + 20); g.addColorStop(0, `rgba(255,255,240,${0.9 * a})`); g.addColorStop(0.5, `rgba(255,216,110,${0.5 * a})`); g.addColorStop(1, 'rgba(255,190,70,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 130 * e + 20, 0, TAU); c.fill();
  const n = 9, star = new Path2D(); for (let i = 0; i < n * 2; i++) { const A = i / (n * 2) * TAU + 0.2, r = (i % 2 ? 34 : 78) * (0.4 + 0.6 * clamp(t / 7)) * (1 - clamp((t - 9) / 12)); star.lineTo(Math.cos(A) * r, sin(A) * r); } star.closePath(); if (t < 21) { c.lineJoin = 'round'; c.strokeStyle = '#9A4300'; c.lineWidth = 6; c.stroke(star); c.fillStyle = '#FFD24A'; c.fill(star); c.save(); c.scale(0.62, 0.62); c.fillStyle = '#FFFDE8'; c.fill(star); c.restore(); }
  c.globalAlpha = a; for (const [r, w, col] of [[120, 9 * a + 1, '#FFE07A'], [86, 5 * a + 1, '#FFFFFF']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r * e + 8, 0, TAU); c.stroke(); } c.restore();
}
