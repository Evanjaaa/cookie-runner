// tools/feed-art/kitchen.js — ครัวอาหารน้องแมว: ฉากหลังของหน้าให้อาหาร (ผู้ใช้ 17 ธ.ค. 2026 "วาดเป็นครัวอาหารน้องแมวน่ารัก ๆ เหมือนพื้นหลังหน้ารางวัลเลเวล")
// รอบ 2 (ผู้ใช้ 17 ธ.ค. "ฉากหลังลดความเด่นจากตัวแมว ลดความตาลาย เรียบง่ายขึ้น ลดสิ่งของเครื่องใช้"): ของบนเคาน์เตอร์/ชั้น/ผนังเหลือเท่าที่จำเป็น
//   กระเบื้องสีเรียบไม่มีลาย · หมอกครีมหนาขึ้น + เบลอระยะโฟกัส ให้น้องกับชามเด่นกว่า
// พู่กันชุดเดียวกับห้องนอนแมว (tools/level-bg/room.js → kit): ทรงอวบมน ลงเงาด้วยแสงในเนื้อ ไม่มีเส้นขอบตัด
// วาดครั้งเดียวเป็นไฟล์ภาพ: node tools/bake-feed-art.mjs kitchen → public/feed/kitchen.webp
// ผืนกว้าง 3000 สูง 1250 (หน่วยแบบ · จอแบบสูง 1030 เกาะขอบล่าง) — หน้าเลือกน้องเห็นฝั่งซ้าย หน้าเทอาหารกล้องเลื่อนไปทางขวา
// 18 ธ.ค. 2026 (ผู้ใช้ "ทำหน้าให้อาหารได้เลย" ต่อจากหน้าอาบน้ำ): ครัวพร้อมแสง 3 เวลา — แดดจากหน้าต่างซ้ายลงมาทางโต๊ะ · โคมกับเตาอบสว่างตอนเย็น/กลางคืน
import { THEMES } from '../level-bg/paint.js';
import { view } from '../bath-art/room.js';

export const KW = 3000, KH = 1250;
const K = THEMES.room.kit;
const { TAU, rng, rgba, mix, vgrad, glow, cloud, P, rr, el, vol, shadow, paw, heart, star5, ear, catWindow, pot, curtain, shelf, clock, frameArt, fish } = K;
const WHITE = '#FFFFFF', PLUM = '#8A5FC2';
const TILE = 566, TOP = 776, CAB = 812, FLOOR = 1112;   // ขอบบนกระเบื้อง · หน้าเคาน์เตอร์ · ตู้ล่าง · พื้น

/** ตู้เย็นหูแมว */
const FRIDGE = [186, FLOOR + 24, 296, 800];
const fridgeBody = (x, y, w, h) => {
  const x0 = x - w / 2, t = y - h;
  return P((p) => {
    p.moveTo(x0, y - 30); p.lineTo(x0, t + 70); p.quadraticCurveTo(x0 - 2, t - 6, x0 + 10, t - 44); p.quadraticCurveTo(x0 + 18, t - 66, x0 + 38, t - 50); p.lineTo(x0 + 92, t - 6);
    p.quadraticCurveTo(x, t - 16, x0 + w - 92, t - 6); p.lineTo(x0 + w - 38, t - 50); p.quadraticCurveTo(x0 + w - 18, t - 66, x0 + w - 10, t - 44); p.quadraticCurveTo(x0 + w + 2, t - 6, x0 + w, t + 70);
    p.lineTo(x0 + w, y - 30); p.quadraticCurveTo(x0 + w, y, x0 + w - 30, y); p.lineTo(x0 + 30, y); p.quadraticCurveTo(x0, y, x0, y - 30); p.closePath();
  });
};
function fridge(c, x, y, w, h) {
  const x0 = x - w / 2, t = y - h;
  shadow(c, x + 10, y, w * 0.6, 20, 0.34);
  const body = fridgeBody(x, y, w, h);
  vol(c, body, [x0, t - 60, w, h + 60], '#BFE7EA', { b: 16, lo: 0.36, dark: '#5C9FC4' });
  for (const sg of [-1, 1]) vol(c, P((p) => { const ex = x + sg * (w / 2 - 14); p.moveTo(ex, t + 14); p.quadraticCurveTo(ex + sg * 4, t - 16, ex - sg * 6, t - 34); p.quadraticCurveTo(ex - sg * 10, t - 42, ex - sg * 20, t - 34); p.lineTo(ex - sg * 54, t - 4); p.quadraticCurveTo(ex - sg * 24, t - 2, ex, t + 14); }), [x - w / 2, t - 44, w, 60], '#FFC6DC', { b: 5, hi: 0.35 });
  // ร่องบานบน/ล่าง
  c.save(); c.clip(body); c.filter = 'blur(2.5px)'; c.fillStyle = 'rgba(74,128,160,.42)'; c.fillRect(x0, t + h * 0.4, w, 7); c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(x0, t + h * 0.4 + 8, w, 4); c.restore();
  for (const [hy, hh] of [[t + h * 0.4 - 96, 74], [t + h * 0.4 + 30, 130]]) vol(c, rr(x0 + w - 46, hy, 17, hh, 9), [x0 + w - 46, hy, 17, hh], '#FFF6FB', { b: 4, lo: 0.4 });
  // หน้าน้องแมวหลับยิ้มบนบานบน
  const fy = t + h * 0.19;
  c.save(); c.globalAlpha = 0.6; c.strokeStyle = '#5F8FB4'; c.lineWidth = 6; c.lineCap = 'round';
  for (const sg of [-1, 1]) { c.beginPath(); c.arc(x + sg * 46, fy, 15, 0.2, Math.PI - 0.2); c.stroke(); c.save(); c.globalAlpha = 0.3; c.lineWidth = 4; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + sg * 92, fy + 18 + d * 8); c.lineTo(x + sg * 118, fy + 14 + d * 14); c.stroke(); } c.restore(); }
  c.beginPath(); c.moveTo(x - 14, fy + 24); c.quadraticCurveTo(x - 7, fy + 34, x, fy + 25); c.quadraticCurveTo(x + 7, fy + 34, x + 14, fy + 24); c.stroke();
  c.fillStyle = '#FF9FC0'; c.beginPath(); c.ellipse(x, fy + 16, 7, 5, 0, 0, TAU); c.fill();
  c.filter = 'blur(5px)'; c.globalAlpha = 0.55; for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(x + sg * 74, fy + 22, 17, 10, 0, 0, TAU); c.fill(); } c.restore();
}

/** ตู้ล่าง + หน้าเคาน์เตอร์ยาว */
function counter(c, x0, x1) {
  c.fillStyle = vgrad(c, CAB, FLOOR, [[0, '#E9D6F7'], [1, '#CFB4EC']]); c.fillRect(x0, CAB, x1 - x0, FLOOR - CAB);
  const n = Math.round((x1 - x0) / 196), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const dx = x0 + i * w + 12, dw = w - 24, y = CAB + 26, h = FLOOR - CAB - 62, col = ['#F8CFE4', '#E3CDF7', '#FFE3CF'][i % 3], m = dx + dw / 2;
    const door = P((p) => { p.moveTo(dx, y + h - 16); p.lineTo(dx, y + 16); p.quadraticCurveTo(dx, y, dx + 16, y); p.lineTo(dx + dw - 16, y); p.quadraticCurveTo(dx + dw, y, dx + dw, y + 16); p.lineTo(dx + dw, y + h - 16); p.quadraticCurveTo(dx + dw, y + h, dx + dw - 16, y + h); p.lineTo(dx + 16, y + h); p.quadraticCurveTo(dx, y + h, dx, y + h - 16); });
    vol(c, door, [dx, y, dw, h], col, { b: 7, lo: 0.3 });
    // ช่องบานทรงหัวแมว
    const a = 22, top = y + 44, q = P((p) => { p.moveTo(dx + a, y + h - 34); p.lineTo(dx + a, top + 26); p.lineTo(dx + a + 5, top - 12); p.quadraticCurveTo(dx + a + 9, top - 22, dx + a + 19, top - 14); p.lineTo(dx + a + 42, top + 4); p.quadraticCurveTo(m, top - 3, dx + dw - a - 42, top + 4); p.lineTo(dx + dw - a - 19, top - 14); p.quadraticCurveTo(dx + dw - a - 9, top - 22, dx + dw - a - 5, top - 12); p.lineTo(dx + dw - a, top + 26); p.lineTo(dx + dw - a, y + h - 34); p.quadraticCurveTo(dx + dw - a, y + h - 18, dx + dw - a - 16, y + h - 18); p.lineTo(dx + a + 16, y + h - 18); p.quadraticCurveTo(dx + a, y + h - 18, dx + a, y + h - 34); });
    vol(c, q, [dx + a, top - 20, dw - a * 2, h], mix(col, WHITE, 0.35), { b: 6, hi: 0.35, lo: 0.36 });
    if (i % 2) paw(c, m, y + h * 0.62, 2, mix(col, '#E77FB2', 0.4), 0.5); else { c.save(); c.globalAlpha = 0.55; c.fillStyle = mix(col, '#E77FB2', 0.4); c.fill(heart(m, y + h * 0.6, 20)); c.restore(); }
    const kx = i % 2 ? dx + 14 : dx + dw - 14; vol(c, heart(kx, y + 96, 11), [kx - 12, y + 84, 24, 22], '#FFD27E', { b: 3, dark: '#D98E3C' });
  }
  c.save(); c.filter = 'blur(6px)'; c.fillStyle = 'rgba(96,56,160,.34)'; c.fillRect(x0, CAB - 2, x1 - x0, 15); c.restore();
  c.fillStyle = vgrad(c, FLOOR - 34, FLOOR, [[0, '#B492D8'], [1, '#9C7AC8']]); c.fillRect(x0, FLOOR - 26, x1 - x0, 26);
  vol(c, rr(x0 - 16, TOP, x1 - x0 + 32, CAB - TOP + 6, 18), [x0 - 16, TOP, x1 - x0 + 32, CAB - TOP + 6], '#FFF4F3', { b: 7, lo: 0.36 });
  c.save(); c.globalAlpha = 0.6; c.fillStyle = WHITE; c.fillRect(x0, TOP + 5, x1 - x0, 4); c.restore();
}

/** เตาอบหน้าแมว + หม้อบนเตา */
function stove(c, x) {
  const w = 330, x0 = x - w / 2, y = CAB - 8, h = FLOOR - CAB - 12;
  vol(c, rr(x0, y, w, h, 26), [x0, y, w, h], '#FFB9D3', { b: 12, lo: 0.36 });
  vol(c, rr(x0 + 12, y + 10, w - 24, 52, 20), [x0 + 12, y + 10, w - 24, 52], '#FFE6F0', { b: 5, lo: 0.3 });
  for (let i = 0; i < 5; i++) { const kx = x0 + 52 + i * 56.5; vol(c, el(kx, y + 36, 15, 15), [kx - 15, y + 21, 30, 30], i === 2 ? '#FFE08E' : '#D5BDF5', { b: 4, dark: i === 2 ? '#DE9A48' : PLUM }); c.save(); c.strokeStyle = WHITE; c.lineWidth = 4; c.lineCap = 'round'; c.translate(kx, y + 36); c.rotate((i - 2) * 0.5); c.beginPath(); c.moveTo(0, -3); c.lineTo(0, -10); c.stroke(); c.restore(); }
  const win = P((p) => { const a = x0 + 46, b = x0 + w - 46, t = y + 100; p.moveTo(a, t + 120); p.lineTo(a, t + 18); p.quadraticCurveTo(a + 4, t - 20, a + 22, t - 10); p.lineTo(a + 48, t + 8); p.quadraticCurveTo(x, t - 2, b - 48, t + 8); p.lineTo(b - 22, t - 10); p.quadraticCurveTo(b - 4, t - 20, b, t + 18); p.lineTo(b, t + 120); p.quadraticCurveTo(b, t + 140, b - 20, t + 140); p.lineTo(a + 20, t + 140); p.quadraticCurveTo(a, t + 140, a, t + 120); });
  c.save(); c.lineWidth = 16; c.lineJoin = 'round'; c.strokeStyle = '#FFF2F8'; c.stroke(win); c.restore();
  c.save(); c.clip(win); c.fillStyle = vgrad(c, y + 80, y + 250, [[0, '#C9744F'], [0.5, '#F2A05E'], [1, '#FFD28A']]); c.fillRect(x0, y + 70, w, 200);
  glow(c, x, y + 230, 170, '#FFF0B0', 0.9, 90);
  // คุกกี้ปลาในเตา
  c.save(); c.fillStyle = 'rgba(120,60,50,.35)'; c.fillRect(x0, y + 206, w, 6); c.restore();
  for (const [dx, s, r] of [[-66, 0.44, -0.12], [4, 0.5, 0.06], [72, 0.42, -0.06]]) { c.save(); c.translate(x + dx, y + 188); c.scale(s, s); fish(c, 0, 0, 1, '#F4C27E', r); c.restore(); }
  c.filter = 'blur(3px)'; c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.moveTo(x0 + 70, y + 80); c.lineTo(x0 + 130, y + 80); c.lineTo(x0 + 70, y + 250); c.lineTo(x0 + 10, y + 250); c.fill(); c.restore();
  vol(c, rr(x0 + 60, y + 72, w - 120, 13, 7), [x0 + 60, y + 72, w - 120, 13], '#FFE3A6', { b: 3, dark: '#D98E3C' });
  // หน้าเตา
  vol(c, rr(x0 - 6, TOP - 4, w + 12, 24, 12), [x0 - 6, TOP - 4, w + 12, 24], '#A98AD8', { b: 5 });
  catPot(c, x - 74, TOP - 2, 1, '#FF9FC4'); catPot(c, x + 86, TOP - 2, 0.78, '#9FDCCB');
}
/** หม้อฝาหูแมว */
function catPot(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const sg of [-1, 1]) { c.save(); c.strokeStyle = mix(col, PLUM, 0.2); c.lineWidth = 13; c.beginPath(); c.arc(sg * 72, -48, 15, 0, TAU); c.stroke(); c.restore(); }
  vol(c, P((p) => { p.moveTo(-72, -78); p.lineTo(72, -78); p.quadraticCurveTo(74, -8, 48, 0); p.lineTo(-48, 0); p.quadraticCurveTo(-74, -8, -72, -78); }), [-72, -78, 144, 78], col, { b: 10, lo: 0.4 });
  vol(c, P((p) => { p.moveTo(-76, -80); p.bezierCurveTo(-72, -104, -64, -116, -54, -134); p.quadraticCurveTo(-48, -144, -40, -134); p.lineTo(-24, -118); p.quadraticCurveTo(0, -124, 24, -118); p.lineTo(40, -134); p.quadraticCurveTo(48, -144, 54, -134); p.bezierCurveTo(64, -116, 72, -104, 76, -80); p.quadraticCurveTo(0, -70, -76, -80); }), [-76, -140, 152, 66], mix(col, WHITE, 0.25), { b: 8 });
  vol(c, rr(-80, -86, 160, 14, 7), [-80, -86, 160, 14], '#FFF5FA', { b: 3 }); vol(c, el(0, -130, 13, 11), [-13, -141, 26, 22], '#FFE08E', { b: 3, dark: '#DE9A48' });
  paw(c, 0, -42, 1.6, WHITE, 0.85); c.restore();
}
/** ปล่องดูดควันหูแมว */
function hood(c, x, y) {
  vol(c, rr(x - 54, -20, 108, y - 150, 10), [x - 54, -20, 108, y - 150], '#F4DDF3', { b: 9 });
  const q = P((p) => { p.moveTo(x - 178, y); p.bezierCurveTo(x - 168, y - 60, x - 120, y - 100, x - 112, y - 168); p.quadraticCurveTo(x - 106, y - 196, x - 86, y - 180); p.lineTo(x - 46, y - 146); p.quadraticCurveTo(x, y - 154, x + 46, y - 146); p.lineTo(x + 86, y - 180); p.quadraticCurveTo(x + 106, y - 196, x + 112, y - 168); p.bezierCurveTo(x + 120, y - 100, x + 168, y - 60, x + 178, y); p.quadraticCurveTo(x, y + 14, x - 178, y); });
  c.save(); c.filter = 'blur(14px)'; c.globalAlpha = 0.24; c.translate(6, 16); c.fillStyle = '#7A4FB6'; c.fill(q); c.restore();
  vol(c, q, [x - 178, y - 190, 356, 196], '#E2CCF8', { b: 13, lo: 0.36 });
  for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(x + sg * 104, y - 146); p.quadraticCurveTo(x + sg * 106, y - 166, x + sg * 98, y - 170); p.quadraticCurveTo(x + sg * 92, y - 172, x + sg * 86, y - 166); p.lineTo(x + sg * 66, y - 150); p.quadraticCurveTo(x + sg * 86, y - 152, x + sg * 104, y - 146); }), [x + sg * 85 - 20, y - 172, 40, 26], '#FFC3DC', { b: 3, hi: 0.3 });
  vol(c, rr(x - 190, y - 12, 380, 30, 15), [x - 190, y - 12, 380, 30], '#FFF1F8', { b: 6 });
  vol(c, heart(x, y - 72, 30), [x - 32, y - 102, 64, 60], '#FF9FC6', { b: 6 });
  glow(c, x, y + 60, 250, '#FFE9B8', 0.5, 150);
}
/** โหลแก้วใส่ของกินแมว */
function jar(c, x, y, w, h, lid, fill) {
  shadow(c, x + 3, y - 1, w * 0.5, 7, 0.28);
  const q = rr(x - w / 2, y - h, w, h, w * 0.24);
  c.save(); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill(q); c.clip(q); fill(c, x, y, w, h);
  c.filter = 'blur(5px)'; c.lineWidth = 9; c.strokeStyle = 'rgba(150,170,220,.5)'; c.stroke(q); c.restore();
  c.save(); c.clip(q); c.fillStyle = 'rgba(255,255,255,.62)'; c.fill(rr(x - w * 0.36, y - h * 0.86, w * 0.12, h * 0.62, w * 0.06)); c.restore();
  vol(c, rr(x - w * 0.42, y - h - 17, w * 0.84, 22, 9), [x - w * 0.42, y - h - 17, w * 0.84, 22], lid, { b: 4 });
  vol(c, el(x, y - h - 21, 9, 8), [x - 9, y - h - 29, 18, 16], mix(lid, WHITE, 0.3), { b: 3 });
}
const bits = (cols, seed, top, shape = 0) => (c, x, y, w, h) => {
  const r = rng(seed);
  for (let i = 0; i < 80; i++) { const px = x + (r() - 0.5) * w, py = y - r() * h * top, q = 7 + r() * 4, col = cols[i % cols.length]; const p = shape === 1 ? heart(px, py, q) : shape === 2 ? star5(px, py, q + 2) : el(px, py, q, q * 0.85); c.fillStyle = mix(col, '#7A4A3A', 0.18); c.save(); c.translate(0, 1.6); c.fill(p); c.restore(); c.fillStyle = col; c.fill(p); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(px - 2, py - 2.4, 1.9, 0, TAU); c.fill(); }
};
function can(c, x, y, col, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); shadow(c, 3, -1, 40, 7, 0.28);
  vol(c, rr(-38, -50, 76, 50, 9), [-38, -50, 76, 50], '#E6EBF5', { b: 5, dark: '#8F9CC0' }); vol(c, rr(-38, -42, 76, 34, 3), [-38, -42, 76, 34], col, { b: 4 });
  c.save(); c.translate(0, -25); c.scale(0.27, 0.27); fish(c, -4, 0, 1, WHITE); c.restore(); c.restore();
}
function milk(c, x, y) {
  shadow(c, x + 2, y - 1, 30, 6, 0.28);
  vol(c, P((p) => { p.moveTo(x - 27, y - 8); p.lineTo(x - 27, y - 74); p.quadraticCurveTo(x - 26, y - 94, x - 13, y - 102); p.lineTo(x - 13, y - 122); p.lineTo(x + 13, y - 122); p.lineTo(x + 13, y - 102); p.quadraticCurveTo(x + 26, y - 94, x + 27, y - 74); p.lineTo(x + 27, y - 8); p.quadraticCurveTo(x + 27, y, x + 19, y); p.lineTo(x - 19, y); p.quadraticCurveTo(x - 27, y, x - 27, y - 8); }), [x - 27, y - 122, 54, 122], '#FBF7FF', { b: 6, lo: 0.3 });
  vol(c, rr(x - 16, y - 134, 32, 17, 7), [x - 16, y - 134, 32, 17], '#8FC9F0', { b: 3 }); paw(c, x, y - 42, 1.2, '#8FC9F0', 0.95);
}
/** ถุงข้าวแมวตั้งพื้น/บนชั้น */
function sack(c, x, y, w, h, col) {
  shadow(c, x + 4, y - 1, w * 0.54, 9, 0.3);
  vol(c, P((p) => { p.moveTo(x - w * 0.42, y - h); p.quadraticCurveTo(x, y - h + 8, x + w * 0.42, y - h); p.lineTo(x + w * 0.5, y - h * 0.82); p.quadraticCurveTo(x + w * 0.54, y - h * 0.3, x + w * 0.48, y - 6); p.quadraticCurveTo(x, y + 6, x - w * 0.48, y - 6); p.quadraticCurveTo(x - w * 0.54, y - h * 0.3, x - w * 0.5, y - h * 0.82); p.closePath(); }), [x - w / 2, y - h, w, h], col, { b: 9 });
  vol(c, rr(x - w * 0.44, y - h - 10, w * 0.88, 26, 7), [x - w * 0.44, y - h - 10, w * 0.88, 26], mix(col, '#E0609E', 0.28), { b: 4 });
  vol(c, el(x, y - h * 0.46, w * 0.31, w * 0.31), [x - w * 0.31, y - h * 0.46 - w * 0.31, w * 0.62, w * 0.62], '#FFF8FB', { b: 5, lo: 0.2 }); paw(c, x, y - h * 0.46, w * 0.017, mix(col, '#D2509A', 0.45), 1);
}
/** ตู้เสบียงทรงบ้านแมว */
function larder(c, x, y) {
  const w = 430, h = 800, x0 = x - w / 2, t = y - h; shadow(c, x + 6, y + 2, 250, 22, 0.34);
  const body = P((p) => { p.moveTo(x0, y - 22); p.lineTo(x0, t + 110); p.lineTo(x0 + 12, t - 34); p.quadraticCurveTo(x0 + 20, t - 64, x0 + 48, t - 44); p.lineTo(x0 + 148, t + 26); p.quadraticCurveTo(x, t + 6, x0 + w - 148, t + 26); p.lineTo(x0 + w - 48, t - 44); p.quadraticCurveTo(x0 + w - 20, t - 64, x0 + w - 12, t - 34); p.lineTo(x0 + w, t + 110); p.lineTo(x0 + w, y - 22); p.quadraticCurveTo(x0 + w, y, x0 + w - 22, y); p.lineTo(x0 + 22, y); p.quadraticCurveTo(x0, y, x0, y - 22); });
  vol(c, body, [x0, t - 60, w, h + 60], '#F9CFE3', { b: 16 });
  for (const sg of [-1, 1]) vol(c, P((p) => { const ex = x + sg * (w / 2 - 18); p.moveTo(ex, t + 24); p.lineTo(ex - sg * 8, t - 20); p.quadraticCurveTo(ex - sg * 14, t - 36, ex - sg * 28, t - 26); p.lineTo(ex - sg * 84, t + 16); p.quadraticCurveTo(ex - sg * 40, t + 14, ex, t + 24); }), [x - w / 2, t - 40, w, 70], '#FF9FC6', { b: 5, hi: 0.35 });
  vol(c, rr(x - 92, t + 50, 184, 50, 25), [x - 92, t + 50, 184, 50], '#FFF4DC', { b: 5, dark: '#E3A04F', lo: 0.3 }); c.save(); c.translate(x, t + 75); c.scale(0.42, 0.42); fish(c, -6, 0, 1, '#FF9FC6'); c.restore();
  const row = [[t + 122, 168], [t + 310, 190], [t + 520, 238]];
  for (const [sy, sh] of row) { const q = rr(x0 + 32, sy, w - 64, sh, 20); c.save(); c.fillStyle = vgrad(c, sy, sy + sh, [[0, '#B08CDC'], [1, '#D0B2EE']]); c.fill(q); c.clip(q); c.filter = 'blur(12px)'; c.lineWidth = 24; c.strokeStyle = 'rgba(96,56,160,.42)'; c.translate(4, 8); c.stroke(q); c.restore(); }
  const [a, b, d] = row.map(([sy, sh]) => sy + sh);
  jar(c, x - 70, a, 92, 108, '#FFB0D0', bits(['#D69A62', '#C48450', '#E8B57E'], 5, 0.72)); milk(c, x + 66, a);
  sack(c, x - 70, b, 120, 148, '#FFB0CF'); sack(c, x + 70, b, 108, 134, '#C9B2F5');
  sack(c, x - 62, d, 176, 208, '#A9DDCB'); can(c, x + 98, d, '#FF9FC6', 1.2);
}
/** ราวแขวนเครื่องครัว */
function rail(c, x, y, w) {
  vol(c, rr(x - w / 2, y, w, 11, 6), [x - w / 2, y, w, 11], '#FFE3A6', { b: 3, dark: '#D98E3C' });
  const hang = (hx, fn) => { c.save(); c.translate(hx, y + 6); c.strokeStyle = '#E3B06A'; c.lineWidth = 4; c.beginPath(); c.arc(0, 8, 7, -Math.PI / 2, Math.PI * 0.8); c.stroke(); c.translate(0, 16); fn(); c.restore(); };
  const stick = (len, col) => vol(c, rr(-5, 0, 10, len, 5), [-5, 0, 10, len], col, { b: 3 });
  hang(x - w * 0.36, () => { stick(74, '#F3C9A0'); vol(c, el(0, 96, 25, 29), [-25, 67, 50, 58], '#F3C9A0', { b: 5, dark: '#B06F5F' }); paw(c, 0, 96, 1.1, '#FFF0DC', 0.9); });
  hang(x - w * 0.12, () => { stick(80, '#FFB9D3'); vol(c, P((p) => { p.moveTo(-23, 78); p.lineTo(23, 78); p.lineTo(26, 128); p.quadraticCurveTo(0, 138, -26, 128); p.closePath(); }), [-26, 78, 52, 58], '#FFB9D3', { b: 5 }); for (const d of [-11, 0, 11]) { c.fillStyle = 'rgba(170,60,120,.3)'; c.fill(rr(d - 2.6, 90, 5.2, 28, 2.6)); } });
  hang(x + w * 0.13, () => { stick(84, '#BFA6F0'); vol(c, P((p) => { p.arc(0, 96, 28, 0, Math.PI); p.closePath(); }), [-28, 90, 56, 36], '#BFA6F0', { b: 5 }); });
  hang(x + w * 0.37, () => { stick(62, '#9FDCCB'); c.save(); c.strokeStyle = '#C9D4EA'; c.lineWidth = 4.5; for (const q of [8, 17, 25]) { c.beginPath(); c.ellipse(0, 98, q, 38, 0, 0, TAU); c.stroke(); } c.restore(); });
}
/** เครื่องปิ้งขนมปังแมว */
function toaster(c, x, y) {
  shadow(c, x + 4, y, 84, 10, 0.32);
  for (const [dx, r] of [[-26, -0.04], [26, 0.05]]) { c.save(); c.translate(x + dx, y - 106); c.rotate(r); vol(c, P((p) => { p.moveTo(-28, 30); p.lineTo(-28, -12); p.quadraticCurveTo(-30, -34, -20, -40); p.lineTo(-10, -30); p.quadraticCurveTo(0, -33, 10, -30); p.lineTo(20, -40); p.quadraticCurveTo(30, -34, 28, -12); p.lineTo(28, 30); p.closePath(); }), [-30, -40, 60, 70], '#F6C583', { b: 6, dark: '#B5703C' }); c.restore(); }
  vol(c, rr(x - 78, y - 92, 156, 88, 30), [x - 78, y - 92, 156, 88], '#A9DDE9', { b: 10, dark: '#4F8DB8' }); vol(c, rr(x - 60, y - 94, 120, 13, 6), [x - 60, y - 94, 120, 13], '#6FA4C4', { b: 3 });
  c.save(); c.strokeStyle = '#4C7FA4'; c.lineWidth = 5; c.lineCap = 'round'; for (const sg of [-1, 1]) { c.beginPath(); c.arc(x + sg * 28, y - 52, 9, Math.PI + 0.2, -0.2); c.stroke(); } c.beginPath(); c.moveTo(x - 9, y - 38); c.quadraticCurveTo(x - 4, y - 31, x, y - 37); c.quadraticCurveTo(x + 4, y - 31, x + 9, y - 38); c.stroke(); c.restore();
  c.save(); c.filter = 'blur(4px)'; c.globalAlpha = 0.6; c.fillStyle = '#FF9FC0'; for (const sg of [-1, 1]) { c.beginPath(); c.ellipse(x + sg * 48, y - 40, 11, 7, 0, 0, TAU); c.fill(); } c.restore();
}
/** โคมห้อยหูแมว */
function lamp(c, x, y, col, on = 1) {
  c.save(); c.strokeStyle = 'rgba(150,108,196,.6)'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, -20); c.lineTo(x, y - 84); c.stroke(); c.restore();
  if (on > 0) glow(c, x, y + 24, 320, '#FFE9B4', 0.62 * on, 260);
  vol(c, P((p) => { p.moveTo(x - 92, y); p.bezierCurveTo(x - 88, y - 40, x - 64, y - 70, x - 52, y - 98); p.quadraticCurveTo(x - 46, y - 110, x - 36, y - 100); p.lineTo(x - 18, y - 86); p.quadraticCurveTo(x, y - 91, x + 18, y - 86); p.lineTo(x + 36, y - 100); p.quadraticCurveTo(x + 46, y - 110, x + 52, y - 98); p.bezierCurveTo(x + 64, y - 70, x + 88, y - 40, x + 92, y); p.quadraticCurveTo(x, y + 18, x - 92, y); }), [x - 92, y - 106, 184, 118], col, { b: 9, hi: 0.75 });
  c.save(); c.fillStyle = on < 0.5 ? mix(col, '#FFF8DA', 0.6) : '#FFF8DA'; c.beginPath(); c.ellipse(x, y + 4, 76, 11, 0, 0, TAU); c.fill(); c.restore(); if (on > 0) glow(c, x, y + 8, 120, '#FFFFFF', 0.9 * on, 60);
}
/** ธงราวสามเหลี่ยม */
function bunting(c, x0, x1, y, sag, n) {
  const at = (k) => [x0 + (x1 - x0) * k, y + sag * 4 * k * (1 - k)], cols = ['#FFB7D3', '#FFE5A8', '#BFE7DD', '#D5C2F8', '#FFD2B8'];
  c.save(); c.strokeStyle = 'rgba(170,120,190,.6)'; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 30; i++) { const q = at(i / 30); if (i) c.lineTo(...q); else c.moveTo(...q); } c.stroke(); c.restore();
  for (let i = 0; i < n; i++) { const [ax, ay] = at((i + 0.1) / n), [bx, by] = at((i + 0.9) / n), mx = (ax + bx) / 2, my = (ay + by) / 2, h = (bx - ax) * 0.95; vol(c, P((p) => { p.moveTo(ax, ay); p.lineTo(bx, by); p.quadraticCurveTo(mx + 9, my + h * 0.82, mx, my + h); p.quadraticCurveTo(mx - 9, my + h * 0.82, ax, ay); }), [ax, ay, bx - ax, h], cols[i % 5], { b: 5 }); if (i % 2) paw(c, mx, my + h * 0.32, 0.72, WHITE, 0.9); }
}

const WX = 830, WY = TILE + 18, WR = 200, WH = 404;   // หน้าต่างเหนืออ่าง (กลาง · ขอบล่าง · ครึ่งกว้าง · สูง)
const LAMPS = [[1120, 196, '#FFC3DC'], [1960, 190, '#CDB5F5']];
/** ตำแหน่งดวงอาทิตย์/ดวงจันทร์ในหน้าต่าง — ต่ำ ให้พ้นแถบหัวเรื่อง · ดวงจันทร์จริงวาดทับตอนเปิดหน้า (ART.kitchen.moon ใน src/town/feed/art.js) */
const SUN = { day: [-0.44, 0.3], dusk: [-0.42, 0.27], night: [-0.42, 0.27] };
const valance = () => P((p) => { const X = WX; p.moveTo(X - 300, 126); p.lineTo(X + 300, 126); p.lineTo(X + 306, 206); for (let i = 0; i < 8; i++) { const a = X + 306 - i * 76.5; p.quadraticCurveTo(a - 38, 252, a - 76.5, 206); } p.closePath(); });
/** ลำแสงในอากาศจากหน้าต่างลงขวาล่าง (พาดถึงฝั่งหน้าเทอาหารด้วย) */
export function beams(c, col, a, blur = 26) {
  c.save(); c.filter = `blur(${blur}px)`;
  for (const [x0, w0, x1, w1, k] of [[560, 90, 760, 260, 0.6], [680, 120, 1180, 360, 1], [830, 90, 1660, 300, 0.75], [940, 110, 2120, 380, 0.85]]) { const g = c.createLinearGradient(x0, 200, x1, H0); g.addColorStop(0, rgba(col, a * k)); g.addColorStop(0.55, rgba(col, a * k * 0.6)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x0, 170); c.lineTo(x0 + w0, 170); c.lineTo(x1 + w1, H0 + 30); c.lineTo(x1, H0 + 30); c.closePath(); c.fill(); }
  c.restore();
}
const H0 = KH;
/** ช่องแดดรูปหน้าต่าง: บนเคาน์เตอร์ (แถบแบน) และบนพื้น เฉียงไปทางขวา */
function pools(c, col, a, blur) {
  const quad = (x0, x1, y0, y1, sk) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y0); c.lineTo(x1 + (y1 - y0) * sk, y1); c.lineTo(x0 + (y1 - y0) * sk, y1); c.closePath(); c.fill(); };
  c.save(); c.filter = `blur(${blur}px)`; c.fillStyle = rgba(col, a);
  for (const [x0, x1] of [[860, 1010], [1034, 1190]]) { quad(x0, x1, TOP + 2, CAB - 2, 1.4); quad(x0 + 190, x1 + 220, FLOOR + 8, FLOOR + 56, 1.7); quad(x0 + 286, x1 + 330, FLOOR + 68, KH + 10, 1.7); }
  c.restore();
}
/** แดดบนผ้าปูโต๊ะ (หน้ากากขาว วางทับ table.webp พิกัดเดียวกัน 2120×280) */
export function sunCloth() {
  const cv = document.createElement('canvas'); cv.width = 2120; cv.height = 280; const c = cv.getContext('2d'), q = (u, v) => [1060 + u * (860 + v * 175) + (v - 0.5) * 210, 24 + v * 244];
  c.filter = 'blur(9px)'; c.fillStyle = WHITE;
  for (const [a, b] of [[-0.46, -0.2], [-0.165, 0.1]]) for (const [d, e] of [[0.05, 0.43], [0.52, 0.95]]) { c.beginPath(); c.moveTo(...q(a, d)); c.lineTo(...q(b, d)); c.lineTo(...q(b, e)); c.lineTo(...q(a, e)); c.closePath(); c.fill(); }
  return cv;
}
const LIT = {
  day: { mul: [[0, '#FBF6FF'], [0.45, '#FFFAFE'], [1, '#F1E6F8']], edge: ['#D3C4EC', 0.5], warm: ['#FFEFC4', 0.5, 0.28], pool: ['#FFF6D6', 0.8, 9], beam: ['#FFF8DC', 0.34], lamp: 0.2, oven: 0.1, over: 0.3, dots: ['#FFFBE6', 0.5], haze: 'rgba(255,248,250,.2)', vig: ['#7A63B4', 0.18] },
  dusk: { mul: [[0, '#E9BCC4'], [0.45, '#E8B6C0'], [0.75, '#D3A0BE'], [1, '#BB8BB9']], edge: ['#B07CAE', 0.5], warm: ['#FF9E45', 0.66, 0.44], pool: ['#FFC45C', 1, 7], beam: ['#FFC978', 0.42], lamp: 0.6, oven: 0.8, over: 0.4, dots: ['#FFE2A0', 0.85], haze: 'rgba(255,216,190,.2)', vig: ['#4E2558', 0.46] },
  night: { mul: [[0, '#8E86D0'], [0.45, '#988ED6'], [0.75, '#8B7FCB'], [1, '#7A6DBE']], edge: ['#6C60B4', 0.42], warm: ['#A9B8FF', 0.4, 0.34], pool: ['#CBD6FF', 0.6, 10], beam: ['#C6D2FF', 0.24], lamp: 1, oven: 1, over: 0.24, dots: ['#FFE9B8', 0.55], haze: 'rgba(160,150,230,.14)', vig: ['#1C1450', 0.5] },
};
/** แสงทั้งครัว: มืดลงตามเวลา → แดด/จันทร์จากหน้าต่าง → โคม + เตาอบ → ฝุ่นแสง → ขอบภาพ (แบบเดียวกับ tools/bath-art/room.js) */
function relight(c, ph) {
  const W = KW, H = KH, L = LIT[ph], cy = WY - WH + WR, fill = (s) => { c.fillStyle = s; c.fillRect(0, 0, W, H); }, rad = (x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([k, s]) => g.addColorStop(k, s)); return g; };
  const sheet = () => { const s = document.createElement('canvas'); s.width = W; s.height = H; return s; }, old = sheet(); old.getContext('2d').drawImage(c.canvas, 0, 0);
  c.save(); c.globalCompositeOperation = 'multiply'; fill(vgrad(c, 0, H, L.mul)); fill(rad(WX + 420, WY, 700, 2500, [[0, WHITE], [0.3, WHITE], [1, mix(WHITE, L.edge[0], L.edge[1])]])); c.restore();
  c.save(); c.globalCompositeOperation = 'soft-light'; fill(rad(WX, 380, 60, 1700, [[0, rgba(L.warm[0], L.warm[1])], [1, rgba(L.warm[0], 0)]])); c.restore();
  c.save(); c.globalCompositeOperation = 'screen'; fill(rad(WX - 40, 420, 60, 1050, [[0, rgba(L.warm[0], L.warm[2])], [0.5, rgba(L.warm[0], L.warm[2] * 0.36)], [1, rgba(L.warm[0], 0)]])); c.restore();
  c.save(); c.globalCompositeOperation = 'soft-light'; pools(c, ...L.pool); c.globalCompositeOperation = 'screen'; pools(c, L.pool[0], L.pool[1] * 0.42, L.pool[2] + 4); beams(c, ...L.beam); c.restore();
  { const t = sheet(); t.getContext('2d').drawImage(c.canvas, 0, 0); c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = L.over; c.drawImage(t, 0, 0); c.restore(); }   // เพิ่มมิติ ไม่ให้ซีดเป็นหมอก
  // หน้าต่าง: เอาฟ้าเดิมกลับมา (เว้นม่านสั้น) · ม่านโดนแดดส่องทะลุ
  const val = valance(), pn = sheet(), p = pn.getContext('2d'); p.save(); p.clip(P((q) => { q.moveTo(WX - WR + 2, WY); q.lineTo(WX - WR + 2, cy); q.arc(WX, cy, WR - 2, Math.PI, 0); q.lineTo(WX + WR - 2, WY); q.closePath(); })); p.drawImage(old, 0, 0);
  p.globalCompositeOperation = 'multiply'; p.fillStyle = mix(L.mul[1][1], ph === 'dusk' ? '#FFC890' : WHITE, 0.45); p.fillRect(WX - 7, WY - WH, 14, cy - 6 - WY + WH); p.fillRect(WX - 7, cy + 7, 14, WY - cy - 7); p.fillRect(WX - WR, cy - 6, WR * 2, 13); p.restore(); p.globalCompositeOperation = 'destination-out'; p.fill(val);
  c.save(); c.globalAlpha = 0.94; c.drawImage(pn, 0, 0); c.globalAlpha = 1; c.clip(val); c.globalCompositeOperation = 'screen'; c.fillStyle = vgrad(c, 120, 250, [[0, rgba(L.warm[0], 0.05)], [1, rgba(L.warm[0], { day: 0.1, dusk: 0.42, night: 0.12 }[ph])]]); c.fillRect(WX - 310, 110, 620, 150); c.restore();
  // ขอบในหน้าต่างรับแสง (ให้กรอบยังอ่านออกตอนแดดจัด) · ตู้เย็นคงสีฟ้ามิ้นต์ไว้ ไม่กลายเป็นเทาตอนเย็น
  c.save(); c.beginPath(); c.rect(0, 226, W, H); c.clip(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(2.5px)'; c.lineWidth = 11; c.strokeStyle = rgba(L.pool[0], { day: 0.4, dusk: 0.62, night: 0.34 }[ph]); c.stroke(P((q) => { const e = WR + 7; q.moveTo(WX - e, WY - 4); q.lineTo(WX - e, cy); q.arc(WX, cy, e, Math.PI, 0); q.lineTo(WX + e, WY - 4); })); c.restore();
  if (ph !== 'day') { const f = sheet(), q = f.getContext('2d'); q.fillStyle = '#000'; q.filter = 'blur(2px)'; q.fill(fridgeBody(...FRIDGE)); q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.fillStyle = ph === 'dusk' ? '#8FA8F5' : '#86A6F2'; q.fillRect(0, 0, W, H); c.save(); c.globalCompositeOperation = 'color'; c.globalAlpha = ph === 'dusk' ? 0.62 : 0.18; c.drawImage(f, 0, 0); c.restore(); }
  // เตาอบอุ่น ๆ + โคม
  if (L.oven > 0.3) { c.save(); c.clip(rr(1452, 888, 236, 152, 22)); c.globalAlpha = 0.85 * L.oven; c.drawImage(old, 0, 0); c.restore(); c.save(); c.globalCompositeOperation = 'screen'; glow(c, 1570, 980, 330, '#FF9E55', 0.42 * L.oven); c.restore(); }
  for (const [x, y, col] of LAMPS) { if (L.lamp > 0.3) { c.save(); c.globalCompositeOperation = 'screen'; glow(c, x, y + 120, 520, '#FFB765', 0.4 * L.lamp); glow(c, x, y + 40, 210, '#FFE0A0', 0.5 * L.lamp); c.restore(); c.save(); c.globalAlpha = 0.6; lamp(c, x, y, mix(col, L.mul[0][1], 0.5), 0); c.restore(); c.save(); c.filter = 'blur(1.5px)'; c.fillStyle = '#FFF6D2'; c.beginPath(); c.ellipse(x, y + 4, 76, 11, 0, 0, TAU); c.fill(); c.restore(); glow(c, x, y + 8, 120, '#FFF6DC', 0.85 * L.lamp, 60); } }
  const r = rng(91); c.save(); c.globalCompositeOperation = 'screen';   // วงแสงลอย + ฝุ่นแสง
  for (let i = 0; i < (ph === 'dusk' ? 9 : 4); i++) { const x = 300 + r() * 2300, y = 280 + r() * 560, q = 20 + r() * 38; c.globalAlpha = (0.08 + r() * 0.12) * L.dots[1]; c.filter = 'blur(5px)'; c.fillStyle = L.dots[0]; c.fill(el(x, y, q, q)); }
  for (let i = 0; i < 60; i++) { const x = 300 + r() * 2500, y = 240 + r() * 900, q = 1.6 + r() * 3.6; c.globalAlpha = (0.22 + r() * 0.5) * L.dots[1]; c.filter = `blur(${(0.5 + r() * 2).toFixed(1)}px)`; c.fillStyle = L.dots[0]; c.fill(el(x, y, q, q)); } c.restore();
  fill(L.haze);
  c.save(); c.translate(1500, 700); c.scale(2.1, 1); c.fillStyle = rad(0, 0, 430, 900, [[0, rgba(L.vig[0], 0)], [1, rgba(L.vig[0], L.vig[1])]]); c.fillRect(-W, -H, W * 2, H * 2); c.restore();
}

/** ph = เวลา · lit = ใส่แสงเงาด้วย (ไม่ใส่ = ครัวเดิม เปลี่ยนแค่ฟ้านอกหน้าต่าง — ใช้ตอนผู้เล่นปิดแสงเงา และผสมตามระดับ อ่อน/กลาง/เข้ม) */
export function kitchen(ph = 'day', lit = false) {
  const cv = document.createElement('canvas'); cv.width = KW; cv.height = KH; const c = cv.getContext('2d'), W = KW, H = KH;
  // ── ผนัง ──
  c.fillStyle = vgrad(c, 0, TILE, [[0, '#EBD3F5'], [0.5, '#F7DDF0'], [1, '#FFE9EE']]); c.fillRect(0, 0, W, TILE + 10);
  c.fillStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i < 30; i += 2) c.fillRect(i * 100, 0, 100, TILE);
  for (let j = 0; j < 7; j++) for (let i = 0; i < 30; i++) { const x = i * 100 + 50, y = 40 + j * 84 + (i % 2) * 42; if (y < TILE - 24 && (i + j * 2) % 4 === 1) paw(c, x, y, 0.95, WHITE, 0.2, (i * 7 % 5 - 2) * 0.12); }
  // ── กระเบื้อง ──
  c.fillStyle = '#F1DDF1'; c.fillRect(0, TILE, W, TOP - TILE + 30);
  const r = rng(17), tw = 104;
  for (let j = 0; j < 3; j++) for (let i = -1; i < W / tw + 1; i++) {
    const x = i * tw + (j % 2) * tw / 2 + 3, y = TILE + 14 + j * 72, k = r(), col = k < 0.1 ? '#FCE6F0' : k < 0.2 ? '#F1E6FB' : '#FBF0F8';
    vol(c, rr(x, y, tw - 6, 66, 14), [x, y, tw - 6, 66], col, { b: 4, hi: 0.5, lo: 0.12 });
  }
  c.save(); c.filter = 'blur(6px)'; c.fillStyle = 'rgba(122,79,182,.26)'; c.fillRect(-20, TILE + 10, W + 40, 10); c.restore();
  c.fillStyle = vgrad(c, TILE - 14, TILE + 14, [[0, '#FFFBFD'], [1, '#EBCFEF']]); c.fillRect(0, TILE - 12, W, 26);
  // ── พื้นกระเบื้องตาหมากรุก ──
  c.fillStyle = '#EBC9E4'; c.fillRect(0, FLOOR, W, H - FLOOR);
  c.save(); c.beginPath(); c.rect(0, FLOOR, W, H - FLOOR); c.clip();
  const rows = [0, 26, 62, 112, 180]; for (let j = 0; j < 4; j++) for (let i = -16; i < 16; i++) if ((i + j) & 1) { const a = rows[j], b = rows[j + 1], q = (v, y) => W / 2 + v * (150 + y * 0.62); c.fillStyle = 'rgba(255,248,252,.72)'; c.beginPath(); c.moveTo(q(i, a), FLOOR + a); c.lineTo(q(i + 1, a), FLOOR + a); c.lineTo(q(i + 1, b), FLOOR + b); c.lineTo(q(i, b), FLOOR + b); c.fill(); }
  c.filter = 'blur(9px)'; c.fillStyle = 'rgba(112,70,172,.32)'; c.fillRect(-20, FLOOR - 4, W + 40, 18); c.restore();

  // ── หน้าต่างเหนืออ่าง ──
  const X = WX; catWindow(c, X, WY, WR * 2, WH, true, view(ph, SUN[ph], 0.7));
  vol(c, rr(X - 330, 116, 660, 17, 8), [X - 330, 116, 660, 17], '#FFE3A6', { b: 4, dark: '#D98E3C' });
  // ม่านสั้นบนหน้าต่าง (ลายตารางพีช เข้าชุดกับผ้าปูโต๊ะ)
  const val = valance();
  c.save(); c.filter = 'blur(10px)'; c.globalAlpha = 0.25; c.translate(4, 14); c.fillStyle = '#7A4FB6'; c.fill(val); c.restore(); vol(c, val, [X - 306, 126, 612, 110], '#FFF1E4', { b: 8, dark: '#E98F86' });
  c.save(); c.clip(val); c.globalAlpha = 0.42; c.fillStyle = '#FF9F8F'; for (let i = -6; i <= 6; i++) c.fillRect(X + i * 50 - 12, 120, 24, 130); for (const y of [146, 194]) c.fillRect(X - 320, y, 640, 20); c.restore();

  // ผนังช่วงล่างใต้กระเบื้อง (เห็นข้างตู้เย็น / ใต้เตา / หลังกระถาง) + บัวพื้น
  c.fillStyle = vgrad(c, TOP, FLOOR, [[0, '#F6E2F4'], [1, '#E2CBF0']]); c.fillRect(0, TOP, W, FLOOR - TOP);
  c.fillStyle = vgrad(c, FLOOR - 34, FLOOR, [[0, '#B492D8'], [1, '#9C7AC8']]); c.fillRect(0, FLOOR - 26, W, 26);
  c.save(); c.filter = 'blur(10px)'; c.fillStyle = 'rgba(96,56,160,.4)'; c.fillRect(1400, FLOOR - 40, 340, 30); c.restore();
  counter(c, 336, 1408); counter(c, 1732, 2452);   // เว้นช่องเตาอบตรงกลาง
  // อ่างล้าง + ก๊อก
  vol(c, rr(X - 128, TOP - 8, 256, 30, 15), [X - 128, TOP - 8, 256, 30], '#CFE6F4', { b: 6, dark: '#6FA0C8' }); c.save(); c.filter = 'blur(4px)'; c.fillStyle = 'rgba(90,120,180,.4)'; c.fill(rr(X - 104, TOP + 1, 208, 11, 6)); c.restore();
  c.save(); c.lineCap = 'round'; for (const [col, lw, o] of [['#E0A24E', 20, 2], ['#FFDC94', 17, 0], ['rgba(255,255,255,.75)', 4, -4]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(X + 86 + o, TOP - 4); c.lineTo(X + 86 + o, TOP - 96); c.bezierCurveTo(X + 86 + o, TOP - 160, X + 4, TOP - 158, X + 6, TOP - 92 + o); c.stroke(); } c.restore(); vol(c, heart(X + 86, TOP - 30, 15), [X + 70, TOP - 46, 32, 30], '#FF9FC6', { b: 3 });
  // ── ของบนเคาน์เตอร์ ──
  pot(c, 1200, TOP + 8, 0.95, ['#93D2B4', '#B2E4C6'], ['#FFB3D2', '#FFE3A3', '#FFFFFF']);
  stove(c, 1570); hood(c, 1570, 380);
  // เขียงพิงผนัง
  for (const [bx, bw, bh, col, rot] of [[1806, 104, 168, '#F1C79A', -0.06], [1890, 92, 140, '#FFDCE9', 0.07]]) { c.save(); c.translate(bx, TOP + 6); c.rotate(rot); shadow(c, 4, 0, bw * 0.5, 8, 0.26); vol(c, rr(-bw / 2, -bh, bw, bh, 24), [-bw / 2, -bh, bw, bh], col, { b: 8, dark: col === '#F1C79A' ? '#A86A50' : PLUM }); c.fillStyle = 'rgba(120,70,90,.4)'; c.beginPath(); c.arc(0, -bh + 22, 8, 0, TAU); c.fill(); paw(c, 0, -bh * 0.44, 1.9, '#FFF6EC', 0.8); c.restore(); }
  // ── ชั้นลอย ──
  shelf(c, 1250, 372, 230); jar(c, 1206, 372, 78, 90, '#FFE08E', bits(['#F4C27E', '#E0A060'], 15, 0.7, 2)); pot(c, 1304, 372, 0.8);
  shelf(c, 2030, 392, 280); sack(c, 1972, 392, 108, 130, '#C9B2F5'); jar(c, 2094, 392, 86, 100, '#FF9FC6', bits(['#D69A62', '#C48450'], 16, 0.72));
  clock(c, 2310, 330, 66);
  for (const q of LAMPS) lamp(c, ...q, lit ? 0 : 1);
  bunting(c, 1270, 1820, 24, 70, 8);
  fridge(c, ...FRIDGE);
  larder(c, 2660, FLOOR + 26);
  // ต้นไม้กระถางใหญ่ริมขวา
  c.save(); c.translate(2938, FLOOR + 40); c.scale(2.1, 2.1); pot(c, 0, 0, 1, ['#8CCDAE', '#A5DDBC'], ['#FFE3A3', '#FFB3D2', '#FFFFFF']); c.restore();
  if (lit) relight(c, ph); else {
  // แสงจากหน้าต่างทาบเคาน์เตอร์ + พื้น
  c.save(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(20px)'; for (const [a, b] of [[700, 810], [850, 960]]) { const g = c.createLinearGradient(0, TILE, 0, H); g.addColorStop(0, 'rgba(255,232,214,.5)'); g.addColorStop(1, 'rgba(255,220,236,.06)'); c.fillStyle = g; c.beginPath(); c.moveTo(a, TILE); c.lineTo(b, TILE); c.lineTo(b + 300, H); c.lineTo(a + 260, H); c.fill(); } c.restore();
  // หมอกชมพูครีมบาง ๆ ให้ครัวถอยไปหลังโต๊ะ + เบลอระยะโฟกัสนิดเดียว
  c.save(); c.fillStyle = vgrad(c, 0, H, [[0, 'rgba(253,236,247,.36)'], [0.5, 'rgba(255,241,247,.42)'], [1, 'rgba(240,216,243,.34)']]); c.fillRect(0, 0, W, H); c.restore(); }
  const out = document.createElement('canvas'); out.width = W; out.height = H; const g = out.getContext('2d'); g.drawImage(cv, 0, 0); g.filter = 'blur(3.6px)'; g.drawImage(cv, 0, 0); g.filter = 'none';
  return out;
}
