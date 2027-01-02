// src/render/timing-arc.js
// ─────────────────────────────────────────────────────────────
// แถบจับจังหวะทรงโค้งยิ้มของมินิเกมด่าน 2 — ผู้ใช้ออกแบบ 2 ม.ค. 2027: หลอดเขียวโค้ง ช่องแดง กล้วยวิ่งไปมา กดให้ตรงช่องแดง
// หลอดวุ้นใสขอบครีม (โทนเดียวกับปุ่มของเกม: นูนด้วยแสงในเนื้อ เงาฟุ้ง) ปลายสองข้างมีใบเถา
//
//   drawTimingArc(c, b, t)
//   b = { k โผล่แค่ไหน 0..1 · u ตำแหน่งกล้วย 0 ซ้าย..1 ขวา · way กำลังไปทางไหน -1/1 · mid, zone กลางช่องแดงกับความกว้าง (ส่วนของทั้งหลอด)
//         hit / miss = 0..1 กำลังเล่นท่า "โดน" / "พลาด" (0 = ไม่เล่น) · left, total = พลาดได้อีกกี่ครั้ง จากทั้งหมด · text = ข้อความในป้าย · tone = สีป้าย }
// ─────────────────────────────────────────────────────────────
import { heartLeaf } from './thief-vine.js';
import { jelly, label } from './mini-banner.js';

const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k);
/** วงของหลอด: กลางวง รัศมี ครึ่งมุม (หน่วยฉาก 960 × 420) — ใต้ตัวที่โหนพอดี อยู่บนเนื้อดิน */
export const ARC = { x: 480, y: 170, r: 224, half: 0.93, w: 25 };
const ang = (u) => Math.PI / 2 + ARC.half * (1 - 2 * u);
/** จุดบนหลอด [x, y] ที่ส่วน u · out = ออกจากกลางหลอดกี่หน่วย */
export const arcAt = (u, out = 0) => [ARC.x + Math.cos(ang(u)) * (ARC.r + out), ARC.y + Math.sin(ang(u)) * (ARC.r + out)];

// ── กล้วยตัววิ่ง ── วาดครั้งเดียว (ไม่มีเส้นขอบเข้ม ไล่แสงแบบกล้วยในฉาก) แล้วหมุนใช้
const S = 8; let sprite = null;
function banana() {
  if (sprite) return sprite;
  sprite = document.createElement('canvas'); sprite.width = 44 * S; sprite.height = 64 * S; const c = sprite.getContext('2d'); c.scale(S, S); c.translate(21, 32); c.lineCap = c.lineJoin = 'round';
  const body = () => { c.beginPath(); c.moveTo(-9.4, -21.5); c.bezierCurveTo(3, -20.5, 11.5, -10, 11, 2); c.bezierCurveTo(10.6, 12, 5, 20, -4.2, 24.4); c.bezierCurveTo(-7, 25.4, -8.6, 23.2, -7, 21); c.bezierCurveTo(-1.6, 14, -0.4, 7, -1.8, -0.6); c.bezierCurveTo(-3, -7.4, -6.6, -12, -11.6, -16.2); c.closePath(); };
  c.save(); c.shadowColor = 'rgba(92,44,6,.55)'; c.shadowBlur = 3.2 * S; c.shadowOffsetY = 1.4 * S; c.fillStyle = '#F2A91E'; body(); c.fill(); c.restore();
  let g = c.createLinearGradient(-6, 0, 11.5, 3); g.addColorStop(0, '#FFF6A6'); g.addColorStop(0.34, '#FFE052'); g.addColorStop(0.7, '#FFC62C'); g.addColorStop(1, '#F09A18'); c.fillStyle = g; body(); c.fill();
  c.save(); body(); c.clip();
  c.fillStyle = 'rgba(233,132,16,.34)'; c.beginPath(); c.moveTo(-8, -22); c.bezierCurveTo(7, -14, 9, 6, -2, 25); c.lineTo(14, 26); c.lineTo(16, -22); c.closePath(); c.fill();          // เหลี่ยมฝั่งเงา
  c.strokeStyle = 'rgba(255,255,236,.9)'; c.lineWidth = 1.9; c.beginPath(); c.moveTo(-3.4, -14.5); c.bezierCurveTo(2.2, -8, 3.2, 2, 1, 10); c.stroke(); c.lineWidth = 1.5; c.beginPath(); c.moveTo(-0.6, 14); c.lineTo(-1.6, 16); c.stroke();
  c.fillStyle = 'rgba(132,176,46,.5)'; c.beginPath(); c.ellipse(-10.5, -19, 5.6, 4.4, 0.6, 0, TAU); c.fill(); c.fillStyle = '#7A4B1E'; c.beginPath(); c.ellipse(-6.6, 24.4, 3.2, 2.6, -0.5, 0, TAU); c.fill(); c.restore();
  // ขั้ว
  g = c.createLinearGradient(-14, -26, -8, -18); g.addColorStop(0, '#6E4620'); g.addColorStop(0.5, '#A9853A'); g.addColorStop(1, '#D9C24A'); c.strokeStyle = g; c.lineWidth = 4.4; c.beginPath(); c.moveTo(-10.2, -18.8); c.quadraticCurveTo(-12, -21, -12.8, -24); c.stroke();
  c.strokeStyle = '#5B381A'; c.lineWidth = 4.6; c.beginPath(); c.moveTo(-12.7, -24.3); c.lineTo(-12.9, -25); c.stroke();
  return sprite;
}
function star(c, r, fill) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.5 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.lineJoin = 'round'; c.fillStyle = fill; c.strokeStyle = fill; c.lineWidth = r * 0.3; c.fill(); c.stroke(); }
/** ตราอุ้งเท้าหนึ่งดวง = พลาดได้อีกหนึ่งครั้ง · on 1 ยังอยู่ → 0 ใช้ไปแล้ว */
function paw(c, x, y, on) {
  c.save(); c.translate(x, y); const z = 1 + 0.5 * Math.sin(clamp(on) * Math.PI); c.scale(z, z); const pad = (cx, cy, rx, ry, r) => { c.beginPath(); c.ellipse(cx, cy, rx, ry, r, 0, TAU); c.fill(); };
  const shape = (e) => { pad(0, 2.6, 5 + e, 4 + e, 0); pad(-5.2, -1.6, 2 + e, 2.6 + e, -0.45); pad(-1.9, -4.5, 2.1 + e, 2.8 + e, -0.12); pad(1.9, -4.5, 2.1 + e, 2.8 + e, 0.12); pad(5.2, -1.6, 2 + e, 2.6 + e, 0.45); };
  c.fillStyle = 'rgba(74,30,58,.5)'; shape(1.5); c.fillStyle = on > 0.5 ? '#FFF2F7' : 'rgba(150,118,140,.85)'; shape(1.1); c.fillStyle = on > 0.5 ? '#FF7FB0' : 'rgba(112,82,104,.9)'; shape(-0.2); c.restore();
}

export function drawTimingArc(c, b, t) {
  const k = clamp(b.k); if (k < 0.02) return; const { x, y, r, half, w } = ARC, A = Math.PI / 2 - half, B = Math.PI / 2 + half;
  const arc = (from, to, width, style, dr = 0, cap = 'round') => { c.beginPath(); c.arc(x, y, r + dr, from, to); c.lineWidth = width; c.lineCap = cap; c.strokeStyle = style; c.stroke(); }, down = (list) => { const g = c.createLinearGradient(0, y + r * Math.cos(half) - w, 0, y + r + w * 0.6); for (const [q, v] of list) g.addColorStop(q, v); return g; };
  c.save(); c.globalAlpha *= clamp(k * 1.6);
  // เด้งขึ้นจากกลางหลอด · พลาด = สั่นซ้ายขวา · โดน = พองวูบ
  const pop = k < 1 ? 1 + 1.9 * (k - 1) ** 3 + 0.9 * (k - 1) ** 2 : 1, z = pop * (1 + 0.035 * Math.sin(clamp(b.hit || 0) * Math.PI)); c.translate(480, 360); c.scale(z, z); c.translate(-480 + (b.miss ? Math.sin(b.miss * 34) * 5 * (1 - b.miss) : 0), -360);
  // ใบเถาที่ปลายสองข้าง อยู่หลังหลอด
  for (const g of [-1, 1]) { const [lx, ly] = arcAt(g < 0 ? 0 : 1); heartLeaf(c, lx, ly - 2, 25, g * 1.9 + 0.05 * Math.sin(t * 2 + g), 2); heartLeaf(c, lx + g * 3, ly + 2, 20, g * 0.95 + 0.05 * Math.sin(t * 2.3), 1); heartLeaf(c, lx - g * 2, ly - 5, 17, g * 2.9 + 0.06 * Math.sin(t * 1.8), 3); }
  // เงาฟุ้ง → ขอบครีม → ร่องเข้ม → เนื้อวุ้นเขียว
  c.save(); c.translate(0, 5); for (const e of [18, 13, 9]) arc(A, B, w + e, 'rgba(44,18,52,.13)'); c.restore();
  arc(A, B, w + 8, down([[0, '#FFFDF4'], [0.5, '#FFF0D8'], [1, '#F3CFA4']])); arc(A, B, w + 2.4, 'rgba(14,92,70,.9)');
  arc(A, B, w, down([[0, '#8FF0B4'], [0.45, '#46CF8C'], [1, '#1E9E72']])); arc(A, B, w * 0.34, 'rgba(10,104,80,.26)', w * 0.3);
  // ช่องแดง
  const a0 = ang(b.mid + b.zone / 2), a1 = ang(b.mid - b.zone / 2), glow = 0.5 + 0.5 * Math.sin(t * 7), lit = clamp(b.hit || 0) ? 1 : 0;
  c.save(); c.beginPath(); c.arc(x, y, r + w / 2 + 14, A - 0.2, B + 0.2); c.arc(x, y, r - w / 2 - 14, B + 0.2, A - 0.2, true); c.closePath(); c.clip();
  arc(a0, a1, w + 9 + glow * 3, `rgba(255,92,110,${0.3 + 0.16 * glow})`, 0, 'butt'); c.restore();
  const cap = 5 / r, zone = (d, style, dr = 0) => { c.beginPath(); const R0 = r + dr - w / 2 + d, R1 = r + dr + w / 2 - d, e = d / r, q = cap * 1.1; c.arc(x, y, R1, a0 + e + q, a1 - e - q); c.quadraticCurveTo(x + Math.cos(a1 - e) * R1, y + Math.sin(a1 - e) * R1, x + Math.cos(a1 - e) * (R1 - 5), y + Math.sin(a1 - e) * (R1 - 5)); c.lineTo(x + Math.cos(a1 - e) * (R0 + 5), y + Math.sin(a1 - e) * (R0 + 5)); c.quadraticCurveTo(x + Math.cos(a1 - e) * R0, y + Math.sin(a1 - e) * R0, x + Math.cos(a1 - e - q) * R0, y + Math.sin(a1 - e - q) * R0); c.arc(x, y, R0, a1 - e - q, a0 + e + q, true); c.quadraticCurveTo(x + Math.cos(a0 + e) * R0, y + Math.sin(a0 + e) * R0, x + Math.cos(a0 + e) * (R0 + 5), y + Math.sin(a0 + e) * (R0 + 5)); c.lineTo(x + Math.cos(a0 + e) * (R1 - 5), y + Math.sin(a0 + e) * (R1 - 5)); c.quadraticCurveTo(x + Math.cos(a0 + e) * R1, y + Math.sin(a0 + e) * R1, x + Math.cos(a0 + e + q) * R1, y + Math.sin(a0 + e + q) * R1); c.closePath(); c.fillStyle = style; c.fill(); };
  zone(-1.6, '#FFF3EC'); zone(0.4, down([[0, '#FF9AA2'], [0.4, '#FF5468'], [1, '#DC2447']]));
  if (lit) { c.save(); c.globalAlpha *= 0.55 * (1 - clamp(b.hit)); zone(0.4, '#FFF6D0'); c.restore(); }
  { const [sx, sy] = arcAt(b.mid); c.save(); c.translate(sx, sy); c.rotate(ang(b.mid) - Math.PI / 2 + 0.08 * Math.sin(t * 3)); const q = 1 + 0.1 * glow; c.scale(q, q); c.translate(0, 0.9); star(c, 6.2, 'rgba(150,14,44,.45)'); c.translate(0, -0.9); star(c, 5.6, '#FFF6EE'); c.restore(); }
  // แสงในเนื้อวุ้น
  arc(A + 0.05, B - 0.05, 3.6, 'rgba(255,255,255,.5)', -w * 0.29); arc(B - 0.13, B - 0.04, 3.6, 'rgba(255,255,255,.75)', -w * 0.29);
  // หางแสงตามหลังกล้วย → กล้วย
  const now = ang(b.u), from = clamp(b.u - b.way * 0.17); if (!b.still && Math.abs(from - b.u) > 0.01) { const g = c.createLinearGradient(...arcAt(from), ...arcAt(b.u)); g.addColorStop(0, 'rgba(255,240,130,0)'); g.addColorStop(1, 'rgba(255,240,130,.72)'); arc(Math.min(now, ang(from)), Math.max(now, ang(from)), w * 0.56, g, 0, 'butt'); }
  const inside = Math.abs(b.u - b.mid) < b.zone / 2, [mx, my] = arcAt(b.u, -2), big = 1.06 + (inside ? 0.08 : 0) + 0.34 * Math.sin(clamp(b.hit || 0) * Math.PI);
  if (inside) { const g = c.createRadialGradient(mx, my, 4, mx, my, 34); g.addColorStop(0, 'rgba(255,250,200,.75)'); g.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = g; c.beginPath(); c.arc(mx, my, 34, 0, TAU); c.fill(); }
  c.save(); c.translate(mx, my); c.rotate(now - Math.PI / 2 - (b.still ? 0 : b.way * 0.16) + (b.miss ? Math.sin(b.miss * 30) * 0.3 * (1 - b.miss) : 0)); c.scale(big, big); c.drawImage(banana(), -21 - 1, -32, 44, 64); c.restore();
  // โดน: ดาวแตกออกจากช่องแดง
  if (b.hit > 0 && b.hit < 1) { const e = 1 - (1 - b.hit) ** 3, [sx, sy] = arcAt(b.u); for (let i = 0; i < 9; i++) { const q = (i / 9) * TAU + 0.3, d = 14 + e * (44 + (i % 3) * 12); c.save(); c.globalAlpha *= 1 - ease(b.hit); c.translate(sx + Math.cos(q) * d, sy + Math.sin(q) * d); c.rotate(q + e * 2); star(c, 5.4 * (1 - 0.5 * e), i % 2 ? '#FFE27A' : '#FFFFFF'); c.restore(); } }
  // ป้ายบอกวิธี + อุ้งเท้าที่เหลือ อยู่ในอ้อมโค้ง
  if (b.text) { c.save(); c.translate(480, 311); c.font = '700 17px Mali, Mitr, sans-serif'; jelly(c, c.measureText(b.text).width + 40, 33, b.tone || 'plum'); label(c, b.text, 17, '#FFFFFF', b.tone === 'gold' ? 'rgba(150,82,0,.6)' : 'rgba(58,22,72,.6)'); c.restore(); }
  for (let i = 0; i < b.total; i++) paw(c, 480 + (i - (b.total - 1) / 2) * 23, 347, clamp(b.left - i));
  c.restore();
}
