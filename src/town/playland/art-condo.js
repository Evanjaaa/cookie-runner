// src/town/playland/art-condo.js
// ─────────────────────────────────────────────────────────────
// คอนโดแมวยักษ์พร้อมสไลเดอร์ (ผู้ใช้ 24 ธ.ค. 2026 ตามภาพ "ชุดเครื่องเล่นสนามแมวพาสเทล")
//   พิกัด = พิกเซลของภาพแบบ (แถวบน) · ชั้นล่างเตี้ยลงและซุ้มสไลเดอร์สูงขึ้นจากแบบเล็กน้อย ให้น้องยืน/นั่งข้างในได้พอดีตัว
//   back = ทุกอย่างหลังตัวน้อง · front = เสาหน้า ซุ้มโค้ง หลังคา ซุ้มสไลเดอร์ (ทับตัวน้องที่ขึ้นไปอยู่ข้างบน) · near = ผนังสไลเดอร์ใกล้ตา (ทับน้องที่กำลังไถลด้วย)
// ไม่มีเส้นขอบตัด ใช้ไล่สี แสงเงา และขอบนูน
// ─────────────────────────────────────────────────────────────
import { G, P, E, R, inside } from '../cafe/parts.js';
import { solid, box } from '../town-upgrade.js';
import { feather, blob } from '../sala-bridge.js';
import { slideBack, slideWall, slideRing, slideNear } from './art-slide.js';

export const SW = (a) => `rgba(138,70,26,${a})`, SR = (a) => `rgba(168,44,84,${a})`, SC = (a) => `rgba(160,98,52,${a})`;
const SM = (a) => `rgba(26,112,84,${a})`, SP = (a) => `rgba(92,46,142,${a})`;
export const WOOD = ['#FFDFA4', '#F9C079', '#E09A50'], CREAM = ['#FFFBEE', '#FDECCF', '#EFD2A6'], PINK = ['#FFD0DA', '#FDA6BA', '#EA7F9B'];
const MINT = ['#DDFBE6', '#A9EFC4', '#74D09E'], LILAC = ['#F1DBFC', '#D3ABF0', '#AB80D6'];

/** ไม้หน้าตรง (ขอบมน มีเส้นแสงที่สันบน) */
export function plank(c, x, y, w, h, r = 7, cols = WOOD) {
  const p = solid(c, box(x, y, w, h, r), cols, y, y + h, { w: 4.5, ink: SW, hi: 0.72, lo: 0.3 });
  if (w > 200) inside(c, p, () => { for (const [u, l] of [[0.52, 0.34], [0.7, 0.22]]) P(c, `M${x + w * (u - l)} ${y + h * u} q${w * l} 3 ${w * l * 2} 0`, null, SW(0.1), 1.8); });
}
/** แผ่นพื้น: ผิวบนเห็นลึกเข้าไป + ขอบหน้า */
function floorSlab(c, x0, x1, y, h, depth, inL = 26, inR = 26) {
  P(c, `M${x0 + inL} ${y - depth} H${x1 - inR} L${x1 - 4} ${y + 5} H${x0 + 4}Z`, G(c, 0, y - depth, 0, y + 4, '#EDB168', '#FFDFA2'));
  for (let i = 1; i < 3; i++) { const v = y - depth + (depth * i) / 3, u = i / 3; P(c, `M${x0 + 5 + inL * (1 - u)} ${v} H${x1 - 5 - inR * (1 - u)}`, null, SW(0.14), 1.4); }
  plank(c, x0, y, x1 - x0, h);
}
/** เสาไม้ก๊อกสีครีม (มุมกลมด้วยแสงด้านข้าง) · dark = เสาแถวหลัง */
function post(c, x, y, w, h, dark = false) {
  R(c, x, y, w, h, 0, dark ? G(c, x, 0, x + w, 0, '#D9B081', '#CFA272', '#B98A5C') : G(c, x, 0, x + w, 0, '#F6DDB2', [0.24, '#FFF8E6'], [0.6, '#FDEBCB'], '#E3BF8E'));
  if (!dark) { c.fillStyle = G(c, 0, y, 0, y + Math.min(26, h * 0.5), SC(0.3), SC(0)); c.fillRect(x, y, w, Math.min(26, h * 0.5)); }
}
/** ปลอกหนังสีชมพูรัดเสา */
function sleeve(c, x, y, w, h, dark = false) { solid(c, box(x, y, w, h, 7), dark ? ['#E889A0', '#D5708A', '#BD5874'] : PINK, y, y + h, { w: 4.5, ink: SR, hi: dark ? 0.2 : 0.72, lo: 0.3 }); }
/** ราวไม้: ราวบน + ซี่ */
function rail(c, x0, x1, y, bottom, xs, h = 12) {
  for (const x of xs) { R(c, x, y + h - 3, 11.5, bottom - y - h + 4, 2, G(c, x, 0, x + 11.5, 0, '#FBCB86', '#E8A65C', '#C98440')); c.fillStyle = G(c, 0, y + h - 2, 0, y + h + 10, SW(0.34), SW(0)); c.fillRect(x, y + h - 2, 11.5, 12); }
  solid(c, box(x0, y, x1 - x0, h, 4), WOOD, y, y + h, { w: 3, ink: SW, hi: 0.7 });
}

/** หลังคาหมวกหูแมว (กลาง cx · ชายล่างสุด y) */
function roof(c, cx, y, cols, ear, ink) {
  c.save(); c.translate(cx, y);
  for (const d of [-1, 1]) {
    solid(c, `M${d * 111} -58 C${d * 108} -84 ${d * 100} -110 ${d * 91} -117 C${d * 82} -123 ${d * 66} -116 ${d * 30} -90 L${d * 40} -56Z`, cols, -118, -50, { w: 6, ink, hi: 0.66 });
    P(c, `M${d * 95} -67 C${d * 94} -88 ${d * 89} -100 ${d * 84} -104 C${d * 78} -104 ${d * 66} -97 ${d * 56} -86 C${d * 66} -82 ${d * 82} -76 ${d * 95} -67Z`, G(c, 0, -104, 0, -66, ear[0], ear[1]));
  }
  // ใต้ชายหมวก (ผิวคว่ำเข้าไป) → ปีกหมวก → ตัวหมวก
  const under = P(c, 'M-141 -28 C-141 -12 -122 3 -106 3 C-60 -13 60 -13 106 3 C122 3 141 -12 141 -28 C90 -50 -90 -50 -141 -28Z', cols[2]);
  c.fillStyle = ink(0.32); c.fill(under);
  const brim = solid(c, 'M-141 -28 C-141 -40 -122 -54 -112 -61 C-60 -74 60 -74 112 -61 C122 -54 141 -40 141 -28 C141 -21 137 -14 131 -9 C70 -24 -70 -24 -131 -9 C-137 -14 -141 -21 -141 -28Z', [cols[0], cols[1], cols[1]], -72, -6, { w: 7, ink, hi: 0.6, lo: 0.1 });
  inside(c, brim, () => { P(c, 'M-144 -30 C-80 -42 80 -42 144 -30 V4 H-144Z', cols[2]); feather(c, 'M-144 -30 C-80 -42 80 -42 144 -30', (a) => `rgba(255,255,255,${a})`, 0.4, 5, 4); });
  const crown = solid(c, 'M-115 -58 C-88 -82 -48 -95 0 -96 C48 -95 88 -82 115 -58 C60 -72 -60 -72 -115 -58Z', [cols[0], cols[1], cols[1]], -96, -58, { w: 6, ink, hi: 0.7, lo: 0.06 });
  inside(c, crown, () => blob(c, -40, -86, 70, 16, (a) => `rgba(255,255,255,${a})`, 0.4));
  P(c, 'M-118 -56 C-60 -70 60 -70 118 -56 L116 -52 C60 -65 -60 -65 -116 -52Z', ink(0.26));   // ร่องระหว่างตัวหมวกกับปีก
  E(c, -98, -42, 15, 4.4, 'rgba(255,255,255,.5)', -0.5);
  c.restore();
}
/** ซุ้มโค้งชมพูระหว่างเสาหน้า */
function arch(c, x0, x1, y0, y1, r) {
  const cx = (x0 + x1) / 2, sp = y0 + 14 + r;
  const p = new Path2D(`M${x0} ${y0 - 8} H${x1} V${y1} H${cx + r} V${sp} A${r} ${r} 0 0 0 ${cx - r} ${sp} V${y1} H${x0}Z`);
  c.fillStyle = G(c, 0, y0, 0, y1, '#E98299', '#FBA5B8', '#FDB3C3'); c.fill(p);
  inside(c, p, () => { feather(c, `M${cx + r} ${y1} V${sp} A${r} ${r} 0 0 0 ${cx - r} ${sp} V${y1}`, (a) => `rgba(255,236,240,${a})`, 0.85, 6, 5); c.fillStyle = G(c, 0, y0 - 8, 0, y0 + 26, SR(0.36), SR(0)); c.fillRect(x0, y0 - 8, x1 - x0, 34); });
}

function stairs(c) {
  // ราวหลังพร้อมหัวเสากลม → ชานพัก → คานเอียงหลัง → ขั้น → คานเอียงหน้า
  rail(c, 98, 210, 355, 418, [123, 165], 11);
  solid(c, box(84, 352, 19, 78, 4), WOOD, 352, 430, { w: 4, ink: SW, across: [84, 103] });
  E(c, 93.5, 345, 13.5, 13.5, G(c, 0, 332, 0, 358, '#FFE9B8', '#F9C079', '#DE974C')); E(c, 89, 340, 4.4, 3.2, 'rgba(255,255,255,.75)', -0.6);
  const treads = [[74, 462, 104], [56, 492, 108], [38, 522, 104]];
  treads.forEach(([x, y, w], i) => { c.fillStyle = SW(0.5); c.fillRect(x + 12, y - 16, w - 8, 18); P(c, `M${x + 15} ${y - 9} H${x + w + 5} L${x + w} ${y + 3} H${x + 3}Z`, '#FFDDA0'); plank(c, x, y, w, 24, 6); if (!i) return; });
  for (const [a, b] of [[73, 12], [184, 132]]) {
    const d = `M${a} 447 C${a} 441 ${a + 3} 438 ${a + 8} 438 H${a + 22} C${a + 26} 438 ${a + 28} 441 ${a + 26} 446 L${b + 41} 528 V548 C${b + 41} 553 ${b + 38} 556 ${b + 33} 556 H${b + 6} C${b + 2} 556 ${b} 553 ${b} 549 V537 C${b} 534 ${b + 1} 531 ${b + 2} 529Z`;
    const p = solid(c, d, CREAM, 438, 556, { w: 5, ink: SC, hi: 0.9, lo: 0.34 });
    inside(c, p, () => P(c, `M${a + 16} 436 L${b + 26} 536 V560 H${b + 50} V520 L${a + 40} 440Z`, SC(0.13)));
  }
}
function catDoor(c) {
  c.save(); c.translate(493, 552); c.scale(0.86, 0.86);
  const head = 'M-83 -2 C-92 -4 -101 -26 -101 -58 C-101 -84 -92 -104 -82 -116 C-80 -132 -72 -146 -60 -148 C-50 -149 -38 -140 -28 -133 C-10 -137 10 -137 28 -133 C38 -140 50 -149 60 -148 C72 -146 80 -132 82 -116 C92 -104 101 -84 101 -58 C101 -26 92 -4 83 -2 H56 C46 -4 44 -10 47 -14 A58 58 0 1 0 -47 -14 C-44 -10 -46 -4 -56 -2Z';
  // ข้างในอุโมงค์: ผ้ากำมะหยี่ชมพูเข้ม → ผนังไกล → พื้นไม้
  c.save(); c.beginPath(); c.arc(0, -50, 60, 0, Math.PI * 2); c.clip(); c.beginPath(); c.rect(-70, -120, 140, 118); c.clip();
  c.fillStyle = G(c, -60, 0, 60, 0, '#B84A68', '#CF5F7C', '#F490A8'); c.fillRect(-64, -112, 128, 116);
  E(c, -16, -46, 47, 62, G(c, 0, -108, 0, 10, '#A53D5B', '#C75874')); feather(c, 'M22 -96 C38 -74 38 -30 16 -2', (a) => `rgba(255,190,204,${a})`, 0.5, 6, 5);
  c.fillStyle = G(c, 0, -30, 0, 4, '#CF8E50', '#F3BC78'); c.beginPath(); c.moveTo(-64, 4); c.lineTo(-52, -32); c.quadraticCurveTo(0, -36, 24, -31); c.lineTo(64, -12); c.lineTo(64, 4); c.fill();
  c.fillStyle = G(c, 0, -112, 0, -60, SR(0.5), SR(0)); c.fillRect(-64, -112, 128, 52);
  c.restore();
  plank(c, -52, -14, 104, 14, 3);
  E(c, 0, 1, 104, 5, SW(0.2));
  const p = solid(c, head, CREAM, -148, 0, { w: 7, ink: SC, hi: 0.95, lo: 0.34 });
  inside(c, p, () => { feather(c, 'M47 -14 A58 58 0 1 0 -47 -14', SC, 0.5, 9, 6); for (const d of [-1, 1]) [[-66, 84, 100], [-50, 80, 103], [-34, 82, 100]].forEach(([y, a, b], i) => { c.lineCap = 'round'; P(c, `M${d * a} ${y + 2} L${d * b} ${y + (i - 1) * 2}`, null, '#E3A366', 8); }); });
  for (const d of [-1, 1]) P(c, `M${d * 67} -110 C${d * 66} -124 ${d * 62} -132 ${d * 57} -134 C${d * 50} -133 ${d * 41} -126 ${d * 35} -120 C${d * 46} -119 ${d * 58} -116 ${d * 67} -110Z`, G(c, 0, -134, 0, -110, '#FFB6C6', '#F78DA6'));
  c.restore();
}
const mirrorPost = (c, x, y0, y1) => post(c, x, y0, 34, y1 - y0, true);

export function condoBack(c) {
  // เงาบนพื้น
  blob(c, 570, 560, 500, 16, SP, 0.3);
  // เสาแถวหลัง
  for (const [x, a, b] of [[238, 317, 420], [388, 462, 530], [628, 462, 530]]) mirrorPost(c, x, a, b);
  for (const x of [238]) mirrorPost(c, x, 462, 530);
  for (const [x, y] of [[234, 506], [383, 506], [623, 506], [234, 392]]) sleeve(c, x, y, 42, 24, true);
  // ฐานไม้
  plank(c, 156, 527, 836, 29, 9);
  // ชั้นหนึ่ง
  rail(c, 648, 884, 366, 416, [678, 718, 758, 798, 838], 11);
  floorSlab(c, 72, 982, 436, 28, 22, 34, 14);
  stairs(c);
  // บันไดลอยสามแผ่น (แผ่นล่างสุดเอาออก ผู้ใช้ 25 ธ.ค. 2026)
  for (const x of [591, 644]) blob(c, x + 3, 417, 34, 7, SW, 0.5);
  post(c, 572, 300, 38, 114); post(c, 625, 324, 38, 92);
  for (const [x, y, w, h] of [[562, 286, 70, 20], [606, 318, 78, 24], [549, 364, 78, 24]]) { for (const [a, b] of [[572, 610], [625, 663]]) if (a >= x && b <= x + w && y < 390) { c.fillStyle = G(c, 0, y + h - 2, 0, y + h + 14, SC(0.42), SC(0)); c.fillRect(a, y + h - 2, 38, 16); } plank(c, x, y, w, h, 7); }
  // หอซ้าย: ราวหลัง → พื้น
  rail(c, 244, 384, 241, 288, [262, 305, 348], 11);
  floorSlab(c, 199, 430, 300, 26, 16, 8, 8);
  // สะพานบน + หอขวา: ราวหลัง → พื้น
  rail(c, 404, 676, 213, 262, [449, 494, 539, 584, 629], 12);
  rail(c, 708, 868, 201, 252, [741, 784, 827], 11);
  P(c, 'M408 252 H944 L950 268 H404Z', G(c, 0, 250, 0, 268, '#EDB168', '#FFDFA2'));
  plank(c, 404, 264, 548, 27, 9);
  slideBack(c, post, sleeve);
  catDoor(c);
}
export function condoFront(c) {
  // หอซ้าย
  post(c, 207, 176, 40, 110); post(c, 380, 176, 40, 110); arch(c, 246, 381, 158, 300, 62);
  post(c, 207, 326, 40, 104); post(c, 380, 326, 40, 112); post(c, 207, 462, 40, 70);
  for (const [x, y, h] of [[203, 158, 18], [376, 158, 18], [202, 276, 24], [376, 276, 24], [205, 322, 10], [378, 322, 10], [202, 434, 32], [202, 528, 30]]) sleeve(c, x, y, x === 205 || x === 378 ? 44 : 49, h);
  roof(c, 314, 176, MINT, ['#FFB4C6', '#F98CA8'], SM);
  slideWall(c);
  // หอขวา
  post(c, 673, 124, 40, 116); post(c, 865, 124, 40, 116); arch(c, 712, 866, 108, 258, 66);
  for (const [x, y, h] of [[668, 108, 18], [860, 108, 18], [668, 236, 24], [860, 236, 24]]) sleeve(c, x, y, 50, h);
  post(c, 865, 290, 40, 122); post(c, 865, 462, 40, 70);
  // ชานรับซุ้มสไลเดอร์: คานไม้ยื่นจากเสาหอ มีเสาหน้าของตัวเองลงถึงพื้น
  post(c, 924, 380, 36, 56); post(c, 924, 462, 36, 70);
  plank(c, 856, 360, 150, 25, 8);
  for (const [x, y, w, h] of [[860, 412, 50, 24], [860, 528, 50, 30], [919, 412, 46, 24], [919, 528, 46, 30]]) sleeve(c, x, y, w, h);
  roof(c, 789, 126, LILAC, ['#FFE0C6', '#FFC3AA'], SP);
  slideRing(c);
}
export const condoNear = slideNear;
