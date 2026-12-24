// src/town/street-toys.js
// ─────────────────────────────────────────────────────────────
// รถเข็นดอกไม้ + กองตัวต่อ MEOW ริมถนน (ผู้ใช้ 25 ธ.ค. 2026 ส่งภาพแบบในแชต "ของเดิมมีอยู่แล้ว ปรับให้สวยขึ้น")
//   พิกัด = พิกเซลของภาพแบบ ย่อด้วย CART.k / CUBES.k (layout.js — ผิวเหยียบใช้ตัวเลขชุดเดียวกัน) · (0, 0) ตอนเรียก = กลางฐานบนพื้นถนน
// ไม่มีเส้นขอบตัด: ขอบมนนูนด้วยหน้าสว่างลอยบนเนื้อเข้ม + แสงริมบนซ้าย
// ─────────────────────────────────────────────────────────────
import { CART, CUBES } from './layout.js';
import { TAU, G, P, E, inside, paw } from './cafe/parts.js';
import { box } from './town-upgrade.js';
import { feather, blob } from './sala-bridge.js';

const WH = (a) => `rgba(255,255,255,${a})`, SP = (a) => `rgba(92,46,142,${a})`, SB = (a) => `rgba(150,78,40,${a})`, SG = (a) => `rgba(44,92,40,${a})`;
const VIOLET = '#7C4AA8';
/** ชิ้นมนนูน: เนื้อเข้ม (ขอบขวา/ล่าง) → หน้าสว่างเหลื่อมไปทางบนซ้าย → แสงริมบน */
function puffy(c, whole, face, [hi, mid, lo, deep], y0, y1, gloss = 0.7) {
  c.fillStyle = G(c, 0, y0, 0, y1, lo, deep); c.fill(whole);
  inside(c, whole, () => {
    feather(c, face, () => mid, 1, 9, 3); c.fillStyle = G(c, 0, y0, 0, y1, hi, mid, mid); c.fill(face);
    c.save(); c.translate(3, 4); feather(c, whole, WH, gloss, 13, 6); c.restore();
  });
}

// ── รถเข็นดอกไม้ ───────────────────────────────────────────────
const LEAF = ['#BFE297', '#97CB74', '#74AC58'];
const BLOOMS = [   // [x, y, ขนาด, สี, เอียง, หลังพุ่ม?]
  [262, 236, 55, 'gold', 0.1, 1], [358, 203, 56, 'lilac', -0.15, 1], [609, 203, 54, 'white', 0.2, 1], [730, 256, 55, 'lilac', 0.05, 1], [503, 248, 57, 'pink', -0.1, 1],
  [165, 290, 59, 'pink', 0.12], [412, 298, 52, 'white', 0.02], [643, 302, 53, 'gold', -0.2],
];
const PETAL = {
  pink: [['#FFA9C6', '#FB7EA9', '#E25F90'], '#FFD96A'], gold: [['#FFDD86', '#FBC453', '#E3A033'], '#FFEBC6'],
  lilac: [['#D2AEF2', '#B287E0', '#9465C6'], '#FFD96A'], white: [['#FFFFFF', '#FDF4EA', '#E6D3C6'], '#FBC04A'],
};
function bloom(c, [x, y, r, col, rot]) {
  const [[hi, mid, lo], eye] = PETAL[col], pts = [];
  for (let i = 0; i < 80; i++) { const a = (i / 80) * TAU, q = r * (0.74 + 0.34 * Math.abs(Math.cos(2.5 * a)) ** 0.55); pts.push(`${(Math.sin(a) * q).toFixed(1)} ${(-Math.cos(a) * q).toFixed(1)}`); }
  const p = new Path2D(`M${pts.join(' L')}Z`);
  c.save(); c.translate(x, y); c.rotate(rot);
  c.save(); c.translate(4, 9); feather(c, p, SG, 0.36, 12, 4); c.restore();
  c.fillStyle = lo; c.fill(p);
  inside(c, p, () => {
    c.save(); c.translate(-3.5, -5); c.scale(0.95, 0.95); c.fillStyle = G(c, 0, -r, 0, r, hi, mid, mid); c.fill(p); c.restore();
    c.save(); c.translate(2, 3); feather(c, p, WH, 0.62, 8, 4); c.restore();
    for (let i = 0; i < 5; i++) { c.save(); c.rotate(((i + 0.5) / 5) * TAU); P(c, `M0 ${-r * 0.4} V${-r * 0.7}`, null, lo, 3); c.restore(); }   // ร่องระหว่างกลีบ
  });
  E(c, 1, 2.4, r * 0.31, r * 0.31, lo); E(c, 0, 0, r * 0.3, r * 0.3, G(c, 0, -r * 0.3, 0, r * 0.3, '#FFF6D2', eye)); E(c, -r * 0.08, -r * 0.1, r * 0.1, r * 0.07, WH(0.8), -0.5);
  c.restore();
}
/** พุ่มกลมหนึ่งก้อน */
function tuft(c, x, y, r, cols = LEAF, ry = r) {
  const p = new Path2D(); p.ellipse(x, y, r, ry, 0, 0, TAU); c.fillStyle = cols[2]; c.fill(p);
  inside(c, p, () => { const g = c.createRadialGradient(x - r * 0.28, y - ry * 0.42, r * 0.1, x - r * 0.1, y - ry * 0.12, r * 1.12); g.addColorStop(0, cols[0]); g.addColorStop(0.6, cols[1]); g.addColorStop(1, cols[2]); c.fillStyle = g; c.fillRect(x - r, y - ry, r * 2, ry * 2); });
}
export function drawFlowerCart(c) {
  c.save(); c.scale(CART.k, CART.k); c.translate(-CART.ox, -CART.oy); c.lineCap = c.lineJoin = 'round';
  blob(c, 440, 782, 360, 26, SP, 0.42);
  // ด้ามเข็นไม้ (โผล่จากหลังตัวรถ)
  P(c, 'M744 480 L884 343', null, '#A2622D', 47); P(c, 'M740 474 L880 337', null, '#D29454', 34); feather(c, 'M742 462 L876 330', (a) => `rgba(255,226,170,${a})`, 0.8, 12, 5);
  // พุ่มหลัง → ก้าน → ดอกแถวหลัง
  const DEEP = ['#8FC16F', '#6FA757', '#568C44'];
  for (const [x, y, r] of [[182, 372, 58], [700, 366, 62], [455, 372, 62], [560, 352, 62], [262, 352, 62], [345, 342, 64], [630, 366, 56]]) tuft(c, x, y, r, DEEP);
  for (const [x, y, , , , rear] of BLOOMS) if (rear) { const f = 437 + (x - 437) * 0.92; P(c, `M${x} ${y + 30} Q${x} 330 ${f} 372`, null, '#5E9A49', 15); P(c, `M${x - 3} ${y + 34} Q${x - 3} 330 ${f - 3} 370`, null, '#86BE68', 5); }
  for (const b of BLOOMS) if (b[5]) bloom(c, b);
  // ตัวรถ: กล่องไม้สีพีช ก้นมน + แถบชมพู + อุ้งเท้า
  const whole = new Path2D('M120 404 Q120 396 128 396 H748 Q756 396 756 404 V588 Q756 645 699 645 H177 Q120 645 120 588Z'), face = new Path2D('M126 390 H722 V578 Q722 616 684 616 H186 Q126 616 126 566Z');
  puffy(c, whole, face, ['#FFE3BE', '#FCD3A6', '#EFB586', '#DE9A6C'], 396, 645, 0.5);
  inside(c, whole, () => {
    c.fillStyle = G(c, 0, 522, 0, 564, '#FF9CC4', '#F57DB0'); c.fillRect(120, 522, 603, 42); c.fillStyle = '#D9638F'; c.fillRect(723, 522, 34, 42); c.fillStyle = WH(0.45); c.fillRect(120, 522, 603, 3.4);
    c.fillStyle = G(c, 0, 396, 0, 452, SB(0.42), SB(0)); c.fillRect(120, 396, 640, 56);   // เงาพุ่มไม้บนตัวรถ
    for (const x of [268, 607]) { const w = new Path2D(); w.arc(x, 688, 102, 0, TAU); feather(c, w, SB, 0.55, 26, 7); }
  });
  paw(c, 445, 484, 4.5, '#D07C86');
  // พุ่มหน้า: ก้อนกลมเรียงห้อยขอบรถ (ปลายสองข้างก่อน กลางทับ)
  for (const [x, y, r, ry] of [[148, 386, 42, 38], [740, 387, 41, 36], [236, 380, 49, 46], [662, 382, 47, 42], [411, 386, 46, 40], [492, 386, 46, 40], [324, 377, 49, 48], [576, 378, 50, 47]]) { c.save(); c.translate(2, 7); E(c, x, y, r, ry, SG(0.22)); c.restore(); tuft(c, x, y, r, LEAF, ry); }
  for (const b of BLOOMS) if (!b[5]) bloom(c, b);
  // ล้อม่วง ดุมครีม
  for (const x of [268, 607]) {
    const w = new Path2D(), f = new Path2D(); w.arc(x, 688, 98, 0, TAU); f.arc(x - 9, 680, 85, 0, TAU);
    puffy(c, w, f, ['#C79BE8', '#A673D0', '#8A58B6', '#734299'], 590, 786, 0.6);
    E(c, x + 1, 690, 43, 43, '#7A489F'); E(c, x, 686, 40, 40, G(c, 0, 646, 0, 726, '#F6DCC0', '#FFF1DE', '#FFF6EA')); E(c, x - 40, 634, 16, 9, WH(0.6), -0.75);
  }
  c.restore();
}

// ── กองตัวต่อ MEOW ─────────────────────────────────────────────
const TONE = {
  pink: ['#FFB3CC', '#FC8BB0', '#E9709A', '#CC5480'], blue: ['#AFD6FF', '#86BAF5', '#649CE0', '#4B80C4'], gold: ['#FFD98A', '#FBC457', '#E9A73C', '#CB8527'],
  mint: ['#B9E8C6', '#8FD0A4', '#6CB486', '#4F966B'], lilac: ['#E2C5F9', '#C79FEE', '#A87CD6', '#8A5EBB'],
};
const HEART = 'M1541 494 C1500 466 1474 440 1474 412 C1474 392 1488 384 1504 384 C1522 384 1535 394 1541 408 C1547 394 1560 384 1578 384 C1594 384 1608 392 1608 412 C1608 440 1582 466 1541 494Z';
const STAR = (() => { const p = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - Math.PI / 2, r = i % 2 ? 25 : 54; p.push(`${(1416 + Math.cos(a) * r).toFixed(1)} ${(229 + Math.sin(a) * r).toFixed(1)}`); } return `M${p.join(' L')}Z`; })();
/** [x, y, กว้าง, สูง, สี, ลาย] ล่างขึ้นบน */
const BRICKS = [
  [1045, 536, 262, 240, 'pink', 'M1131 697 L1143 620 L1179 668 L1215 620 L1228 697'], [1299, 536, 243, 240, 'blue', 'M1440 620 H1394 V697 H1440 M1394 658 H1434'], [1535, 536, 258, 240, 'gold', 'O'],
  [1164, 318, 255, 228, 'mint', 'M1246 402 L1264 475 L1293 424 L1322 475 L1341 402'], [1417, 318, 260, 228, 'lilac', HEART], [1284, 97, 272, 234, 'gold', STAR],
];
export function drawMeowBlocks(c) {
  c.save(); c.scale(CUBES.k, CUBES.k); c.translate(-CUBES.ox, -CUBES.oy); c.lineCap = c.lineJoin = 'round';
  blob(c, 1420, 774, 420, 24, SP, 0.42);
  BRICKS.forEach(([x, y, w, h, tone, art], i) => {
    const whole = box(x, y, w, h, 54), face = box(x + 5, y + 4, w - 34, h - 32, 46), cx = x + w / 2 - 9, cy = y + h / 2 + 1;
    puffy(c, whole, face, TONE[tone], y, y + h, 0.78);
    if (i < 5) inside(c, whole, () => blob(c, i < 3 ? 1420 : 1420, y - 6, i < 3 ? 292 : 150, 24, SP, 0.4));   // เงาก้อนบนที่วางทับ
    // แผ่นครีมฝังลงในหน้าก้อน + ลาย
    const pane = box(cx - 87, cy - 81, 174, 162, 36);
    c.save(); c.translate(1.5, 3); feather(c, pane, WH, 0.55, 7, 3); c.restore();
    c.fillStyle = G(c, 0, cy - 81, 0, cy + 81, '#F8D5B2', '#FDE5CC', '#FFEFDD'); c.fill(pane);
    inside(c, pane, () => { feather(c, pane, SB, 0.24, 9, 4); });
    const dx = cx - { pink: 1179, blue: 1416, mint: 1293, lilac: 1541 }[tone] || 0;
    c.save(); if (art !== 'O' && art !== STAR) c.translate(dx, 0);
    if (art === 'O') { c.lineWidth = 24; c.strokeStyle = VIOLET; c.beginPath(); c.ellipse(cx, cy, 41, 38, 0, 0, TAU); c.stroke(); }
    else if (art === HEART) { P(c, art, G(c, 0, 384, 0, 494, '#FF7D78', '#F4545E')); E(c, 1505, 408, 12, 7.5, WH(0.55), -0.6); }
    else if (art === STAR) { c.translate(cx - 1416, cy - 226); P(c, art, VIOLET, VIOLET, 11); }
    else P(c, art, null, VIOLET, 26);
    c.restore();
  });
  c.restore();
}
