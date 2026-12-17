// tools/bath-art/room.js — ห้องน้ำแมว: ฉากหลังหน้าอาบน้ำ (ผู้ใช้ 17 ธ.ค. 2026) · พู่กันชุดเดียวกับครัว/ห้องนอนแมว
// บทเรียนจากครัวรอบ 2: ของน้อย ๆ ผนังโล่ง กระเบื้องเกือบสีเดียว หมอก+เบลอ ให้ตัวน้องเด่น
// ผืน 3000×1250 เกาะขอบล่าง · หน้าเลือกน้องเห็นฝั่งซ้าย · ตอนอาบกล้องเลื่อนไปฝั่งขวา (หน้าต่างโค้งใหญ่อยู่หลังอ่าง)
import { THEMES } from '../level-bg/paint.js';

const K = THEMES.room.kit;
const { TAU, rng, rgba, mix, vgrad, glow, P, rr, el, vol, shadow, paw, heart, star5, catWindow, pot, shelf, cloud } = K;
const WHITE = '#FFFFFF', W = 3000, H = 1250, RAIL = 552, FLOOR = 934;

/** ผ้าขนหนูม้วน/พับ */
const roll = (c, x, y, r, col) => { shadow(c, x + 2, y + r - 1, r, 6, 0.24); vol(c, el(x, y, r, r), [x - r, y - r, r * 2, r * 2], col, { b: 6 }); c.save(); c.strokeStyle = rgba('#FFFFFF', 0.75); c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 40; i++) { const a = i * 0.32, q = r * 0.82 * (1 - i / 46); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.stroke(); c.restore(); };
const fold = (c, x, y, w, h, col) => { shadow(c, x + 2, y, w * 0.5, 6, 0.24); vol(c, rr(x - w / 2, y - h, w, h, h * 0.45), [x - w / 2, y - h, w, h], col, { b: 5 }); c.save(); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2 + 12, y - h * 0.5); c.lineTo(x + w / 2 - 6, y - h * 0.5); c.stroke(); c.restore(); };

/** กระจกหูแมว + ตู้อ่างล้างหน้า */
function vanity(c, x) {
  // กระจก
  const my = 322, r = 128;
  const fr = P((p) => { p.addPath(el(x, my, r + 24, r + 24)); for (const sg of [-1, 1]) { const q = new Path2D(); q.moveTo(x + sg * 60, my - r - 2); q.quadraticCurveTo(x + sg * 96, my - r - 92, x + sg * 118, my - r - 76); q.quadraticCurveTo(x + sg * 160, my - r - 10, x + sg * 162, my - 76); q.closePath(); p.addPath(q); } });
  c.save(); c.filter = 'blur(14px)'; c.globalAlpha = 0.24; c.translate(6, 16); c.fillStyle = '#7A4FB6'; c.fill(fr); c.restore();
  vol(c, fr, [x - r - 24, my - r - 92, r * 2 + 48, r * 2 + 116], '#FBDCEB', { b: 10 });
  c.save(); c.clip(el(x, my, r, r)); c.fillStyle = vgrad(c, my - r, my + r, [[0, '#DDEBFD'], [0.6, '#EAE2FB'], [1, '#FCEAF4']]); c.fillRect(x - r, my - r, r * 2, r * 2);
  c.filter = 'blur(6px)'; c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(x - 110, my + 150); c.lineTo(x - 20, my - 150); c.lineTo(x + 30, my - 150); c.lineTo(x - 60, my + 150); c.fill(); c.restore();
  // ตู้
  const cw = 440, ty = 640, x0 = x - cw / 2;
  shadow(c, x + 6, FLOOR + 8, 240, 20, 0.3);
  vol(c, rr(x0, ty + 20, cw, FLOOR - ty - 20, 26), [x0, ty + 20, cw, FLOOR - ty - 20], '#E4D6F8', { b: 13 });
  for (const sg of [-1, 1]) { const dx = x + sg * 104; vol(c, rr(dx - 92, ty + 56, 184, 214, 22), [dx - 92, ty + 56, 184, 214], '#F3E9FD', { b: 7, lo: 0.28 }); c.save(); c.globalAlpha = 0.4; c.fillStyle = '#E79CC4'; c.fill(heart(dx, ty + 180, 24)); c.restore(); vol(c, el(x + sg * 26, ty + 178, 10, 10), [x + sg * 26 - 10, ty + 168, 20, 20], '#FFDC94', { b: 3, dark: '#D98E3C' }); }
  vol(c, rr(x0 - 22, ty, cw + 44, 34, 17), [x0 - 22, ty, cw + 44, 34], '#FFF8FB', { b: 6, lo: 0.3 });
  vol(c, P((p) => { p.moveTo(x - 116, ty - 46); p.lineTo(x + 116, ty - 46); p.quadraticCurveTo(x + 104, ty + 6, x + 60, ty + 8); p.lineTo(x - 60, ty + 8); p.quadraticCurveTo(x - 104, ty + 6, x - 116, ty - 46); }), [x - 116, ty - 46, 232, 54], '#FFFDFE', { b: 8, dark: '#9AA8D6', lo: 0.34 });
  vol(c, rr(x - 126, ty - 58, 252, 20, 10), [x - 126, ty - 58, 252, 20], '#FFFFFF', { b: 4, dark: '#9AA8D6' });
  c.save(); c.lineCap = 'round'; for (const [col, lw, o] of [['#E0A24E', 17, 2], ['#FFDC94', 14, 0], ['rgba(255,255,255,.75)', 3.5, -3]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(x + 66 + o, ty - 56); c.lineTo(x + 66 + o, ty - 110); c.bezierCurveTo(x + 66 + o, ty - 156, x + 4, ty - 154, x + 6, ty - 112 + o); c.stroke(); } c.restore();
}
/** บันไดพาดผ้าขนหนู */
function ladder(c, x) {
  const top = 250, rail = (dx) => vol(c, P((p) => { p.moveTo(x + dx - 9, FLOOR + 10); p.lineTo(x + dx * 0.86 - 9, top); p.quadraticCurveTo(x + dx * 0.86, top - 14, x + dx * 0.86 + 9, top); p.lineTo(x + dx + 9, FLOOR + 10); p.closePath(); }), [x + dx - 12, top, 26, FLOOR - top], '#F3CFA6', { b: 5, dark: '#B57A4C' });
  shadow(c, x, FLOOR + 10, 130, 12, 0.24); rail(-100); rail(100);
  for (const y of [330, 500, 670, 840]) vol(c, rr(x - 96, y, 192, 15, 7), [x - 96, y, 192, 15], '#F7DAB6', { b: 4, dark: '#B57A4C' });
  const towel = (tx, y, w, h, col, st) => { const q = P((p) => { p.moveTo(tx - w / 2, y - 6); p.quadraticCurveTo(tx, y - 16, tx + w / 2, y - 6); p.lineTo(tx + w / 2 + 3, y + h); p.quadraticCurveTo(tx + w * 0.2, y + h + 8, tx, y + h); p.quadraticCurveTo(tx - w * 0.25, y + h - 6, tx - w / 2 - 3, y + h + 3); p.closePath(); }); c.save(); c.filter = 'blur(8px)'; c.globalAlpha = 0.22; c.translate(4, 10); c.fillStyle = '#7A4FB6'; c.fill(q); c.restore(); vol(c, q, [tx - w / 2, y - 10, w, h + 14], col, { b: 9 }); c.save(); c.clip(q); c.fillStyle = st; c.fillRect(tx - w, y + h - 40, w * 2, 11); c.fillRect(tx - w, y + h - 22, w * 2, 5); c.restore(); };
  towel(x - 10, 336, 150, 140, '#FBD3E2', 'rgba(255,255,255,.8)'); towel(x + 10, 676, 154, 126, '#CFE7F6', 'rgba(255,255,255,.85)');
}

/** โคมแขวนหัวแมวแก้วขุ่น (ผู้ใช้ 18 ธ.ค. 2026: แสงตามเวลา — เย็นเริ่มเปิด กลางคืนสว่าง) · on 0..1 */
const LAMPS = [[820, 330], [1270, 322], [2424, 322]];
function lantern(c, x, y, on) {
  c.save(); c.strokeStyle = '#D9B9E6'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, -10); c.lineTo(x, y - 58); c.stroke(); c.restore();
  const q = P((p) => { p.moveTo(x - 12, y - 35); p.quadraticCurveTo(x - 24, y - 56, x - 33, y - 55); p.quadraticCurveTo(x - 43, y - 36, x - 40, y - 12); p.bezierCurveTo(x - 50, y + 22, x - 24, y + 39, x, y + 39); p.bezierCurveTo(x + 24, y + 39, x + 50, y + 22, x + 40, y - 12); p.quadraticCurveTo(x + 43, y - 36, x + 33, y - 55); p.quadraticCurveTo(x + 24, y - 56, x + 12, y - 35); p.quadraticCurveTo(x, y - 39, x - 12, y - 35); p.closePath(); });
  c.save(); c.filter = 'blur(9px)'; c.globalAlpha = 0.2; c.translate(5, 12); c.fillStyle = '#7A4FB6'; c.fill(q); c.restore();
  vol(c, q, [x - 44, y - 62, 88, 102], on > 0.05 ? mix('#FFF6EC', '#FFE2A6', on) : '#FFF6F2', { b: 7, lo: 0.28 - on * 0.16, dark: on > 0.3 ? '#F0A45E' : '#9A86C8' });
  vol(c, rr(x - 15, y - 60, 30, 13, 6), [x - 15, y - 60, 30, 13], '#FFDC94', { b: 3, dark: '#D98E3C' });
}
/** ฟ้านอกหน้าต่างตามเวลา · ดวงจันทร์ข้างขึ้นข้างแรมวาดทับตอนเปิดหน้า (care-light.js) ที่นี่มีแค่แสงรอบจันทร์ */
const SUN = { day: [0.64, 0.5], dusk: [0.56, 0.3], night: [0.706, 0.47] };   // ต่ำพอให้พ้นหัวข้อบนจอ
export const view = (ph, sun = SUN[ph], z = 1) => (c, { x, y, w, h, R }) => {   // sun = ตำแหน่งดวง · z = ย่อดวง/เมฆ (หน้าต่างครัวเล็กกว่า)
  const V = {
    day: { sky: [[0, '#8CC4FB'], [0.4, '#B4DDFF'], [0.75, '#DDF0FF'], [1, '#FFF6E8']], pal: ['#B9CFF2', '#D8E6FB', '#EFF5FF', '#FFFFFF', '#FFFFFF'] },
    dusk: { sky: [[0, '#A98FD8'], [0.26, '#E3A3BE'], [0.5, '#FFB98C'], [0.74, '#FFD08A'], [1, '#FFE6AE']], pal: ['#C98BB0', '#EBA7A8', '#FFC6A0', '#FFE0B4', '#FFF3D2'] },
    night: { sky: [[0, '#27256C'], [0.4, '#433C94'], [0.75, '#6F5DB6'], [1, '#A78BD2']], pal: ['#4A4292', '#625AAC', '#8378C6', '#A79CDE', '#CFC6F2'] },
  }[ph];
  c.fillStyle = vgrad(c, y - h, y, V.sky); c.fillRect(x - R - 10, y - h - 10, w + 20, h + 20);
  const [sx, sy] = [x + R * sun[0], y - h * sun[1]], r = rng(44);
  if (ph === 'night') { for (let i = 0; i < 46; i++) { const px = x - R + r() * w, py = y - h + 14 + r() * h * 0.66, k = r(); c.fillStyle = k < 0.2 ? '#FFE9A8' : WHITE; c.globalAlpha = 0.45 + r() * 0.5; c.fill(k < 0.3 ? star5(px, py, 5 + r() * 6) : el(px, py, 1.8 + r() * 1.6, 1.8 + r() * 1.6)); } c.globalAlpha = 1; glow(c, sx, sy, 190 * z, '#DCD8FF', 0.6); }
  if (ph === 'day') { const q = 46 * z; glow(c, sx, sy, 240 * z, '#FFF6CF', 0.9); vol(c, el(sx, sy, q, q), [sx - q, sy - q, q * 2, q * 2], '#FFF3B8', { b: 7, dark: '#FFC873', lo: 0.3 }); }
  if (ph === 'dusk') { glow(c, sx, sy, 420 * z, '#FFC46A', 0.95); glow(c, sx, sy, 190 * z, '#FFF0B8', 0.95); c.fillStyle = '#FFF6D2'; c.fill(el(sx, sy, 50 * z, 50 * z)); }
  cloud(c, rng(7), x - R * 0.62, y - h * 0.42, 260 * z, 86 * z, V.pal, { alpha: 0.95 }); cloud(c, rng(12), x + R * 0.66, y - h * (ph === 'dusk' ? 0.5 : 0.3), 250 * z, 80 * z, V.pal, { alpha: 0.95 }); cloud(c, rng(23), x - R * 0.1, y + 26, 620 * z, 150 * z, V.pal, { foot: 0 });
  if (ph === 'dusk') { c.save(); c.globalCompositeOperation = 'screen'; glow(c, sx, sy + 20, 300 * z, '#FFB84E', 0.6); c.restore(); }
};
/** หน้าต่างทาบลงพื้น/ผนังเป็นช่องแสงเฉียงไปทางซ้ายล่าง (แดดอยู่ขวาบน) — มีเงาไม้กากบาท */
function pool(c, col, a, blur, sk) {
  const FY = FLOOR + 14, quad = (x0, x1, y0, y1) => { const X = (u, y) => 2010 + u + (y - FY) * -sk + u * (y - FY) * 0.0011 - 400; c.beginPath(); c.moveTo(X(x0, y0), y0); c.lineTo(X(x1, y0), y0); c.lineTo(X(x1, y1), y1); c.lineTo(X(x0, y1), y1); c.closePath(); c.fill(); };
  c.save(); c.filter = `blur(${blur}px)`; const g = c.createLinearGradient(0, FY, 0, H); g.addColorStop(0, rgba(col, a)); g.addColorStop(1, rgba(col, a * 0.55)); c.fillStyle = g;
  for (const [a0, b0] of [[-300, -14], [14, 300]]) { quad(a0, b0, FY, FY + 96); quad(a0, b0, FY + 112, H + 20); }
  c.restore();
}
/** ลำแสงในอากาศจากหน้าต่างลงซ้ายล่าง */
export function beams(c, col, a, blur = 26) {
  c.save(); c.filter = `blur(${blur}px)`;
  for (const [x0, w0, x1, w1, k] of [[1760, 120, 980, 330, 1], [1930, 90, 1380, 260, 0.75], [2090, 130, 1640, 380, 0.9], [2270, 70, 2080, 220, 0.6]]) { const g = c.createLinearGradient(x0, 180, x1, H); g.addColorStop(0, rgba(col, a * k)); g.addColorStop(0.55, rgba(col, a * k * 0.6)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x0, 150); c.lineTo(x0 + w0, 150); c.lineTo(x1 + w1, H + 30); c.lineTo(x1, H + 30); c.closePath(); c.fill(); }
  c.restore();
}
const LIT = {
  day: { mul: [[0, '#F7F6FF'], [0.45, '#FBF7FF'], [1, '#EFE6FA']], edge: ['#C9BEEA', 0.5], warm: ['#FFEFC4', 0.5, 0.3], pool: ['#FFF6D6', 0.85, 11, 0.95], beam: ['#FFF8DC', 0.34], lamp: 0, dots: ['#FFFBE6', 0.5], haze: 'rgba(255,252,246,.2)', vig: ['#7A63B4', 0.2] },
  dusk: { mul: [[0, '#E6BFCB'], [0.45, '#E3B6C4'], [0.75, '#D0A0C0'], [1, '#B98BBB']], edge: ['#A878AE', 0.55], warm: ['#FF9E45', 0.66, 0.42], pool: ['#FFC45C', 1, 8, 1.15], beam: ['#FFC978', 0.42], lamp: 0.55, dots: ['#FFE2A0', 0.85], haze: 'rgba(255,214,180,.12)', vig: ['#4E2558', 0.5] },
  night: { mul: [[0, '#8C86D0'], [0.45, '#978ED6'], [0.75, '#8A7FCB'], [1, '#7A6DBE']], edge: ['#6C60B4', 0.5], warm: ['#A9B8FF', 0.4, 0.34], pool: ['#CBD6FF', 0.6, 12, 0.8], beam: ['#C6D2FF', 0.24], lamp: 1, dots: ['#FFE9B8', 0.55], haze: 'rgba(160,150,230,.08)', vig: ['#1C1450', 0.55] },
};
/** แสงทั้งห้อง: มืดลงตามเวลา → แดด/จันทร์จากหน้าต่าง → โคม → ฝุ่นแสง → ขอบภาพ */
function relight(c, ph) {
  const L = LIT[ph], wx = 2010, wy = 360, fill = (s) => { c.fillStyle = s; c.fillRect(0, 0, W, H); }, rad = (x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([k, s]) => g.addColorStop(k, s)); return g; };
  const sky = document.createElement('canvas'); sky.width = W; sky.height = H; sky.getContext('2d').drawImage(c.canvas, 0, 0);   // ฟ้าในหน้าต่างไม่โดนย้อมมืด
  c.save(); c.globalCompositeOperation = 'multiply'; fill(vgrad(c, 0, H, L.mul)); fill(rad(wx - 200, wy + 180, 420, 2300, [[0, WHITE], [0.35, WHITE], [1, mix(WHITE, L.edge[0], L.edge[1])]])); c.restore();
  c.save(); c.globalCompositeOperation = 'soft-light'; fill(rad(wx, wy, 60, 1500, [[0, rgba(L.warm[0], L.warm[1])], [1, rgba(L.warm[0], 0)]])); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; fill(rad(wx + 60, wy, 60, 980, [[0, rgba(L.warm[0], L.warm[2])], [0.5, rgba(L.warm[0], L.warm[2] * 0.36)], [1, rgba(L.warm[0], 0)]])); c.restore();
  // ช่องแสงบนพื้น
  c.save(); c.beginPath(); c.rect(0, FLOOR, W, H - FLOOR); c.clip(); c.globalCompositeOperation = 'soft-light'; pool(c, L.pool[0], L.pool[1], L.pool[2], L.pool[3]); c.globalCompositeOperation = 'screen'; pool(c, L.pool[0], L.pool[1] * 0.42, L.pool[2] + 4, L.pool[3]); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; beams(c, L.beam[0], L.beam[1]); c.restore();
  // เพิ่มมิติ: สว่างสว่างขึ้น มืดมืดลง (ไม่ให้ซีดเป็นหมอก)
  { const t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').drawImage(c.canvas, 0, 0); c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = { day: 0.22, dusk: 0.5, night: 0.3 }[ph]; c.drawImage(t, 0, 0); c.restore(); }
  // หน้าต่าง: เอาฟ้าเดิมกลับมา
  const R = 320, cy = 624 - 520 + R; c.save(); const pane = P((p) => { p.moveTo(2010 - R + 2, 624); p.lineTo(2010 - R + 2, cy); p.arc(2010, cy, R - 2, Math.PI, 0); p.lineTo(2010 + R - 2, 624); p.closePath(); }); c.clip(pane); c.globalAlpha = 0.94; c.drawImage(sky, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'multiply'; c.fillStyle = mix(L.mul[1][1], ph === 'dusk' ? '#FFC890' : WHITE, 0.45); c.fillRect(2003, 106, 14, cy - 112); c.fillRect(2003, cy + 7, 14, 624 - cy - 7); c.fillRect(2010 - R, cy - 6, R * 2, 13); c.restore();
  // โคม + ดาวบนชั้น
  if (L.lamp) {
    for (const [x, y] of LAMPS) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, x, y + 20, 430 * (0.6 + 0.4 * L.lamp), '#FFB765', 0.42 * L.lamp); glow(c, x, y, 150, '#FFE0A0', 0.7 * L.lamp); c.restore(); lantern(c, x, y, L.lamp); }
    c.save(); c.globalCompositeOperation = 'screen'; glow(c, 1520, 366, 210, '#FFC56E', 0.55 * L.lamp); c.restore(); vol(c, star5(1520, 366, 32), [1488, 334, 64, 64], mix('#FFE39A', '#FFF2B8', L.lamp), { b: 5, dark: '#F0A44C', lo: 0.2 });
  }
  // วงแสงลอย + ฝุ่นแสง
  const r = rng(91); c.save(); c.globalCompositeOperation = 'screen';
  for (let i = 0; i < (ph === 'dusk' ? 9 : 4); i++) { const x = 1000 + r() * 1900, y = 260 + r() * 620, q = 26 + r() * 62; c.globalAlpha = (0.1 + r() * 0.16) * L.dots[1]; c.filter = 'blur(3px)'; c.fillStyle = L.dots[0]; c.fill(el(x, y, q, q)); }
  for (let i = 0; i < 60; i++) { const x = 700 + r() * 2200, y = 240 + r() * 900, q = 1.6 + r() * 4; c.globalAlpha = (0.25 + r() * 0.6) * L.dots[1]; c.filter = `blur(${(0.5 + r() * 2).toFixed(1)}px)`; c.fillStyle = L.dots[0]; c.fill(el(x, y, q, q)); } c.restore();
  fill(L.haze);
  c.save(); c.translate(1500, 700); c.scale(2.1, 1); c.fillStyle = rad(0, 0, 430, 900, [[0, rgba(L.vig[0], 0)], [1, rgba(L.vig[0], L.vig[1])]]); c.fillRect(-W, -H, W * 2, H * 2); c.restore();   // วงรีกลางห้อง ฝั่งหน้าเลือกน้องไม่จม
}

/** ph = เวลา · lit = ใส่แสงเงาด้วย (ไม่ใส่ = ห้องเดิม เปลี่ยนแค่ฟ้านอกหน้าต่าง — ใช้ตอนผู้เล่นปิดแสงเงา และผสมตามระดับ อ่อน/กลาง/เข้ม) */
export function room(ph = 'day', lit = false) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  // ── ผนัง: ฟ้า-ลาเวนเดอร์-ชมพูอ่อน + ฟองจาง ๆ ──
  c.fillStyle = vgrad(c, 0, RAIL, [[0, '#D9E2FB'], [0.5, '#E8E1FB'], [1, '#FAE8F4']]); c.fillRect(0, 0, W, RAIL + 10);
  const r = rng(23); for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * (RAIL - 40), q = 9 + r() * 26; c.save(); c.globalAlpha = 0.34; c.strokeStyle = WHITE; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, q, 0, TAU); c.stroke(); c.fillStyle = WHITE; c.globalAlpha = 0.3; c.beginPath(); c.arc(x - q * 0.35, y - q * 0.35, q * 0.2, 0, TAU); c.fill(); c.restore(); }
  // ── กระเบื้องครึ่งล่าง: แผ่นใหญ่ ฟ้าขาวเกือบสีเดียว ──
  c.fillStyle = '#D5E3F3'; c.fillRect(0, RAIL, W, FLOOR - RAIL);
  const tw = 126, th = 100; for (let j = 0; j < 4; j++) for (let i = -1; i < W / tw + 1; i++) { const x = i * tw + (j % 2) * tw / 2, y = RAIL + 22 + j * th, k = r(); vol(c, rr(x + 3, y, tw - 6, th - 6, 16), [x, y, tw, th], k < 0.1 ? '#E9E2F9' : k < 0.18 ? '#FBE9F2' : '#E9F3FA', { b: 5, hi: 0.5, lo: 0.1 }); }
  c.save(); c.filter = 'blur(7px)'; c.fillStyle = 'rgba(96,86,176,.24)'; c.fillRect(-20, RAIL + 14, W + 40, 12); c.restore();
  vol(c, rr(-20, RAIL - 14, W + 40, 34, 14), [0, RAIL - 14, W, 34], '#FBD9E8', { b: 6, lo: 0.3 });
  // ── พื้น ──
  c.fillStyle = vgrad(c, FLOOR, H, [[0, '#DCC9EE'], [1, '#E9D9F5']]); c.fillRect(0, FLOOR, W, H - FLOOR);
  c.save(); c.beginPath(); c.rect(0, FLOOR, W, H - FLOOR); c.clip(); const rows = [0, 36, 92, 180, 322]; for (let j = 0; j < 4; j++) for (let i = -16; i < 16; i++) if ((i + j) & 1) { const a = rows[j], b = rows[j + 1], q = (v, y) => W / 2 + v * (170 + y * 0.66); c.fillStyle = 'rgba(255,250,255,.6)'; c.beginPath(); c.moveTo(q(i, a), FLOOR + a); c.lineTo(q(i + 1, a), FLOOR + a); c.lineTo(q(i + 1, b), FLOOR + b); c.lineTo(q(i, b), FLOOR + b); c.fill(); }
  c.filter = 'blur(9px)'; c.fillStyle = 'rgba(96,70,172,.3)'; c.fillRect(-20, FLOOR - 4, W + 40, 18); c.restore();
  vol(c, rr(-20, FLOOR - 26, W + 40, 28, 8), [0, FLOOR - 26, W, 28], '#F5E6FA', { b: 5 });
  // ── หน้าต่างโค้งใหญ่หลังอ่าง ──
  catWindow(c, 2010, 624, 640, 520, true, view(ph)); if (!lit || ph === 'day') for (const [x, y] of LAMPS) lantern(c, x, y, 0);
  // ── ของตกแต่ง (น้อยชิ้น) ──
  vanity(c, 560); ladder(c, 1130);
  shelf(c, 1440, 400, 250); roll(c, 1376, 372, 28, '#FBD3E2'); roll(c, 1436, 372, 28, '#D6EAF8'); roll(c, 1406, 324, 28, '#E4D6FA'); vol(c, star5(1520, 366, 32), [1488, 334, 64, 64], '#FFE39A', { b: 5, dark: '#E9A44C' });
  shelf(c, 2640, 372, 300); fold(c, 2590, 372, 130, 34, '#FBD3E2'); fold(c, 2590, 338, 124, 34, '#D6EAF8'); fold(c, 2590, 304, 118, 34, '#FFF3DA'); pot(c, 2726, 372, 0.9);
  for (const [x, s] of [[190, 2.2], [2880, 2.3]]) { c.save(); c.translate(x, FLOOR + 46); c.scale(s, s); pot(c, 0, 0, 1, ['#8CCDAE', '#A5DDBC'], ['#FFE3A3', '#FFB3D2', '#FFFFFF']); c.restore(); }
  if (lit) relight(c, ph); else {
  // แสงจากหน้าต่างทาบผนัง
  c.save(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(26px)'; const lg = c.createLinearGradient(0, RAIL, 0, H); lg.addColorStop(0, 'rgba(255,236,220,.5)'); lg.addColorStop(1, 'rgba(255,224,240,.05)'); c.fillStyle = lg; c.beginPath(); c.moveTo(1790, RAIL); c.lineTo(2230, RAIL); c.lineTo(2420, H); c.lineTo(1700, H); c.fill(); c.restore();
  glow(c, 2010, 360, 620, '#FFF0E0', 0.35, 420);
  c.save(); c.fillStyle = vgrad(c, 0, H, [[0, 'rgba(246,240,255,.34)'], [0.5, 'rgba(250,246,255,.4)'], [1, 'rgba(236,222,246,.32)']]); c.fillRect(0, 0, W, H); c.restore(); }
  const out = document.createElement('canvas'); out.width = W; out.height = H; const g = out.getContext('2d'); g.drawImage(cv, 0, 0); g.filter = 'blur(3.4px)'; g.drawImage(cv, 0, 0); g.filter = 'none';
  void mix; void paw;
  return out;
}
