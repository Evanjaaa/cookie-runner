// src/town/town-care.js
// ─────────────────────────────────────────────────────────────
// ร้านดูแลเหมียว (ผู้ใช้ 25 ธ.ค. 2026 ตามภาพ "ร้านดูแลเหมียวใต้หลังคาหมวกแม่มด") แทนบ้านหินสองจั่วหลังเดิม — ระบบร้านไม่เปลี่ยน
//   ทั้งหลังคา = หมวกแม่มดม่วงใบยักษ์ ปลายม้วน คาดริบบิ้นทอง · ไม่มีปล่องไฟ (ผู้ใช้สั่ง)
//   ซุ้มซ้าย = หม้อต้มยาอุ้งเท้าทอง มีไอกับฟองลอย · ตู้ขวา = สบู่ก้อน + สบู่เหลว 5 กลิ่นที่ขายจริง (SCENTS) · ตะกร้าผ้า + กระถางไม้เลื้อย
// ไม่มีเส้นขอบตัด ใช้แสงเงาไล่สีกับขอบนูน
// พิกัดในไฟล์นี้ = พิกเซลของภาพแบบ (1774 × 887) ย่อด้วย CARE.k ตอนวาด · กลางประตู = OX · พื้นถนน = OY
//   ภาพนิ่งถูกแคชโดย world.js (ทยอยวาดทีละชิ้นจาก CARE_PARTS) · ของที่ขยับ (ไอยา ฟอง บานประตู) อยู่ใน drawCareLive
// ที่ยืนบนหลังคา (layout.js) และไฟกลางคืน (town-daylight.js) ใช้พิกัดชุดเดียวกันผ่าน CARE
// ─────────────────────────────────────────────────────────────
import { GY, CARE } from './layout.js';
import { cached, cachedImage } from './world.js';
import { TAU, G, P, E, R, inside, paw } from './cafe/parts.js';
import { SCENTS } from '../soaps.js';
import { solid, box } from './town-upgrade.js';
import { feather } from './sala-bridge.js';
import { flow, ribbon } from './flow.js';

const { k: K, ox: OX, oy: OY } = CARE;
const place = (c, p) => { c.translate(p.door, GY); c.scale(K, K); c.translate(-OX, -OY); };
const rg = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, r * 0.02, x, y, r); s.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const SV = (a) => `rgba(66,18,96,${a})`;     // เงาม่วง (หมวก หม้อ ฐาน)
const SW = (a) => `rgba(150,66,24,${a})`;    // เงาทอง/ไม้
const SC = (a) => `rgba(176,96,96,${a})`;    // เงาผนังครีมอมชมพู
const SM = (a) => `rgba(24,82,52,${a})`;     // เงาประตูเขียว
const LT = (a) => `rgba(255,236,255,${a})`;
const HAT = ['#BD7CDB', '#A55DC5', '#8E48AC'], UNDER = ['#8A4AA6', '#74368F', '#9A5CB4'], CREAM = ['#FFF9F0', '#FFEFE0', '#F6D3BE'], GOLD = ['#FFE997', '#FCC24C', '#DE8B22'];
const LAV = ['#EBCBF8', '#DBB0EE', '#C592DF'], PLUM = ['#E3B6F4', '#CB92E2', '#A566C2'];
const AMBER = '255,214,128';
const glow = (c, x, y, rx, ry, col, a = 1) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(1, ry / rx); c.fillStyle = rg(c, 0, 0, rx, [0, `rgba(${col},1)`], [0.4, `rgba(${col},.42)`], [1, `rgba(${col},0)`]); c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); };
const fall = (c, x, y, w, h, a, ink = SC) => { c.fillStyle = G(c, 0, y, 0, y + h, ink(a), ink(0)); c.fillRect(x, y, w, h); };
const line = (c, d, col, w) => { c.lineCap = c.lineJoin = 'round'; P(c, d, null, col, w); };
const gold = (c, d, y0, y1, o = {}) => solid(c, d, GOLD, y0, y1, { w: 4, ink: SW, hi: 0.8, lo: 0.36, ...o });

// ── ฐาน + ผนัง ─────────────────────────────────────────────────
function plinth(c, x, y, w, h) {
  const p = solid(c, box(x, y, w, h, [9, 9, 4, 4]), PLUM, y, y + h, { w: 6, ink: SV, hi: 0.4, lo: 0.52, sh: 2 });
  inside(c, p, () => { R(c, x, y, w, 11, 0, G(c, 0, y, 0, y + 11, '#F4D6FF', '#E3B8F5')); R(c, x, y + 11, w, 2, 0, SV(0.18)); });
}
/** ผนังไม้ม่วงตั้ง */
function boards(c, x, y, w, h, step = 26) {
  const n = Math.max(1, Math.round(w / step)), q = w / n; R(c, x, y, w, h, 0, G(c, 0, y, 0, y + h, ...LAV));
  for (let i = 0; i < n; i++) { R(c, x + i * q, y, 2.200, h, 0, SV(0.26)); R(c, x + i * q + 2.200, y, 2.600, h, 0, 'rgba(255,255,255,.42)'); } R(c, x + w - 2, y, 2, h, 0, SV(0.2)); fall(c, x, y, w, 16, 0.3, SV);
}
function walls(c) {
  const w = P(c, 'M133 470 L182 418 H1587 V796 H133Z', G(c, 0, 430, 0, 796, '#F6D2C0', [0.22, '#FFEFE2'], [0.8, '#FFF1E4'], '#F8DCCB'));
  inside(c, w, () => { fall(c, 130, 424, 1460, 62, 0.46); c.fillStyle = G(c, 133, 0, 150, 0, SC(0.3), SC(0)); c.fillRect(133, 440, 18, 356); R(c, 180, 446, 1.800, 246, 0, SC(0.3)); c.fillStyle = G(c, 1568, 0, 1587, 0, SC(0), SC(0.3)); c.fillRect(1566, 440, 22, 356); });
  boards(c, 133, 690, 54, 100, 18); boards(c, 1036, 690, 551, 104, 21);
}
const pillar = (c, x0, x1) => {   // เสาครีม + ไม้ม่วงช่วงล่าง + คาดทอง
  P(c, `M${x0} 460 H${x1} V790 H${x0}Z`, G(c, x0, 0, x1, 0, '#F9DCCB', [0.14, '#FFF3E8'], [0.72, '#FFEFE1'], '#F2CDB8')); fall(c, x0, 466, x1 - x0, 30, 0.42);
  boards(c, x0, 688, x1 - x0, 100, 20); R(c, x0 - 1, 690, x1 - x0 + 2, 9, 0, SV(0.24)); gold(c, box(x0 - 3, 676, x1 - x0 + 6, 16, 4), 676, 692);
};
const capital = (c, a0, a1, b0, b1) => { solid(c, box(b0, 447, b1 - b0, 20, 6), CREAM, 447, 467, { w: 4, ink: SC, hi: 0.8 }); solid(c, box(a0, 427, a1 - a0, 22, 7), CREAM, 427, 449, { w: 4, ink: SC, hi: 0.8, sh: 3 }); };

// ── ซุ้มหม้อต้มยา ───────────────────────────────────────────────
const ALC = (e = 0) => new Path2D(`M${187 - e} 784 V590 C${187 - e} ${502 - e * 0.6} ${262 - e * 0.5} ${454 - e} 352 ${454 - e} C${442 + e * 0.5} ${454 - e} ${518 + e} ${502 - e * 0.6} ${518 + e} 590 V784Z`);
function alcove(c) {
  const o = ALC(21); c.save(); c.translate(0, 0); feather(c, o, SC, 0.4, 14, 5); c.restore(); solid(c, o, ['#FFF7EC', '#FFEEDD', '#F8DAC4'], 433, 784, { w: 5, ink: SC, hi: 0.8 });
  const g = ALC(7); c.fillStyle = G(c, 0, 447, 0, 784, '#FFD978', [0.3, '#F6B23C'], '#DE8F28'); c.fill(g); inside(c, g, () => feather(c, ALC(8), (q) => `rgba(255,246,196,${q})`, 0.7, 5, 3));
  const p = P(c, ALC(), G(c, 0, 454, 0, 784, '#8A4F52', [0.5, '#A85F52'], '#C67A54'));
  inside(c, p, () => {
    for (let i = 0; i < 14; i++) { const x = 187 + i * 24.500; R(c, x, 450, 2, 322, 0, 'rgba(74,22,30,.34)'); R(c, x + 2, 450, 1.600, 322, 0, 'rgba(255,196,160,.16)'); }
    R(c, 180, 768, 350, 20, 0, G(c, 0, 768, 0, 786, '#DDA07C', '#C6825E')); R(c, 180, 767, 350, 2, 0, 'rgba(90,30,30,.4)');
    glow(c, 352, 470, 82, 66, '255,214,120', 0.8); glow(c, 352, 500, 130, 110, '255,206,130', 0.34); glow(c, 352, 586, 150, 60, '150,255,196', 0.3);
    feather(c, ALC(), (q) => `rgba(66,14,26,${q})`, 0.66, 40, 10);
  });
  E(c, 352.500, 455, 23, 5.600, '#E08E2A'); E(c, 352.500, 454.500, 21, 4.700, '#FFC95C'); E(c, 352.500, 455.200, 17, 3.500, '#FFFDF0');
}
/** ลายม้วนทองบนหม้อ (ฝั่งซ้าย · ฝั่งขวากลับด้าน) */
const SCROLL = 'M331 704 C318 712 306 706 298 694 C290 682 284 675 272 676 C258 678 254 692 262 697 C270 700 274 692 268 688';
function cauldron(c) {
  E(c, 352, 780, 134, 9, 'rgba(60,14,34,.5)');
  // หูหม้อ → ขา → ตัวหม้อ
  for (const d of [-1, 1]) { c.save(); c.translate(351.500, 0); c.scale(d, 1); P(c, 'M104 636 C130 622 144 640 138 664 C136 672 130 678 122 680', null, '#C9791E', 14); P(c, 'M104 634 C129 621 142 639 136 662 C134 670 129 675 121 677', null, G(c, 0, 624, 0, 680, '#FFE08A', '#F0A836'), 10); c.restore(); }
  for (const x of [266, 421]) { const s = x < 352 ? 1 : -1; c.save(); c.translate(x, 0); c.scale(s, 1); gold(c, 'M-8 746 C-10 756 -10 762 -16 763 C-24 765 -24 780 -10 781 H6 C18 780 24 768 22 756 C12 748 0 744 -8 746Z', 746, 781); line(c, 'M-16 770 C-14 766 -9 768 -11 772', SW(0.5), 2); c.restore(); }
  const b = solid(c, 'M246 612 C252 626 250 636 241 644 C225 658 219 674 219 692 C220 736 262 773 351 773 C440 773 483 736 484 692 C484 674 478 658 462 644 C453 636 451 626 457 612Z', ['#8C46A6', '#7E379A', '#561E70'], 622, 772, { w: 9, ink: SV, hi: 0, lo: 0.36 });
  inside(c, b, () => { c.fillStyle = rg(c, 320, 668, 160, [0, 'rgba(192,112,216,.5)'], [1, 'rgba(192,112,216,0)']); c.fillRect(210, 610, 290, 170); c.fillStyle = G(c, 0, 700, 0, 772, SV(0), SV(0.34)); c.fillRect(210, 700, 290, 76); fall(c, 214, 622, 280, 26, 0.55, SV); feather(c, 'M219 690 C220 734 262 772 351 772 C440 772 483 734 484 690', LT, 0.22, 6, 3); c.fillStyle = G(c, 440, 0, 484, 0, SV(0), SV(0.34)); c.fillRect(436, 610, 60, 170); P(c, 'M236 664 C232 680 232 704 242 722', null, 'rgba(240,196,255,.5)', 6); });
  for (const d of [-1, 1]) { c.save(); c.translate(353, 0); c.scale(d, 1); c.translate(-353, 0); c.save(); c.translate(0, 2.500); line(c, SCROLL, SV(0.5), 7.500); c.restore(); line(c, SCROLL, '#E79C2C', 7); c.save(); c.translate(0, -1); line(c, SCROLL, '#FFD468', 4); c.restore(); c.restore(); }
  paw(c, 353.500, 679.500, 3.060, SV(0.45)); paw(c, 353.500, 677, 3.060, G(c, 0, -9, 0, 9, '#FFE27E', '#F6AC36'));
  // ขอบทอง + น้ำยา
  E(c, 351.500, 604, 113, 24, SV(0.4)); E(c, 351.500, 600, 113, 24.500, G(c, 0, 575, 0, 625, '#F7B23A', [0.7, '#FFD25E'], '#D98A22')); c.save(); c.lineWidth = 3; c.strokeStyle = 'rgba(255,248,206,.85)'; c.beginPath(); c.ellipse(351.500, 598.500, 107, 20, 0, 0.12, Math.PI - 0.12); c.stroke(); c.restore();
  const m = new Path2D(); m.ellipse(351.500, 596, 101, 16.500, 0, 0, TAU); c.fillStyle = G(c, 0, 579, 0, 613, '#3E4A5E', '#4E6B66'); c.fill(m);
  inside(c, m, () => { E(c, 351.500, 602, 97, 15, G(c, 0, 588, 0, 616, '#5FD996', '#A8F7B8')); P(c, 'M300 604 C320 612 380 612 412 600 C400 616 312 618 300 604Z', 'rgba(228,255,224,.6)'); P(c, 'M330 598 C324 604 336 610 350 608', null, 'rgba(240,255,236,.85)', 3); E(c, 292, 600, 12, 3, 'rgba(235,255,230,.7)', 0.1); });
}
function spoon(c) {   // ไม้พายพิงซุ้ม
  E(c, 462, 782, 34, 5, 'rgba(60,14,34,.45)'); c.save(); c.translate(462, 745); c.rotate(0.235);
  const d = 'M-7 -34 C-7 -60 -9 -100 -10 -138 C-10 -150 10 -150 10 -138 C9 -100 7 -60 7 -34 C22 -30 29 -14 28 4 C27 24 14 37 0 37 C-14 37 -27 24 -28 4 C-29 -14 -22 -30 -7 -34Z';
  c.save(); c.translate(-5, 4); c.fillStyle = 'rgba(60,14,34,.3)'; c.fill(new Path2D(d)); c.restore(); solid(c, d, ['#FFD98E', '#F6B452', '#DC8C2E'], -148, 37, { w: 5, ink: SW, hi: 0.6, lo: 0.4 });
  P(c, 'M0 -26 C15 -26 21 -12 20 3 C19 19 10 29 0 29 C-10 29 -19 19 -20 3 C-21 -12 -15 -26 0 -26Z', G(c, 0, -26, 0, 29, '#EDA544', '#FFC96C')); line(c, 'M-3 -30 V-126', 'rgba(255,244,200,.6)', 2.600); E(c, 0, -136, 3.200, 3.200, '#B5651E'); c.restore();
}
/** เสาซ้ายสุด: หัวเสาทองสองชั้น + คาดทอง */
function leftPost(c) {
  P(c, 'M133 460 H166 V690 H133Z', G(c, 133, 0, 166, 0, '#F2CDB8', [0.3, '#FFF1E4'], '#FFEBDC')); R(c, 165, 470, 2, 214, 0, SC(0.4)); fall(c, 133, 498, 48, 22, 0.4);
  gold(c, 'M129 478 H180 V498 H135 C131 498 129 494 129 490Z', 476, 499); gold(c, 'M126 470 C128 462 150 452 180 448 V477 H131 C127 477 125 474 126 470Z', 448, 478); R(c, 133, 690, 54, 9, 0, SV(0.24)); gold(c, box(127, 676, 59, 16, 4), 676, 692);
}

// ── ตู้โชว์สบู่ ──────────────────────────────────────────────────
const PANE = () => box(1060, 481, 488, 250, 72);
function soapBar(c, x, y, q) {
  glow(c, x, y, 46, 6, '60,16,30', 0.5); solid(c, box(x - 37, y - 47, 74, 47, 15), [q[1], q[1], q[2]], y - 47, y, { w: 4, ink: SV, hi: 0, lo: 0.3 });
  const t = P(c, box(x - 37, y - 47, 74, 39, 15), G(c, 0, y - 47, 0, y - 8, q[0], q[1])); inside(c, t, () => { feather(c, box(x - 35, y - 45, 70, 35, 13), (a) => `rgba(255,255,255,${a})`, 0.7, 7, 4); });
  R(c, x - 24, y - 42, 30, 3.600, 1.800, 'rgba(255,255,255,.85)'); paw(c, x, y - 25, 1.520, q[2] + '66'); paw(c, x, y - 26.500, 1.520, '#FFFDFA');
}
function soapPump(c, x, y, q) {
  glow(c, x, y, 40, 6, '60,16,30', 0.5); R(c, x - 5, y - 82, 10, 20, 2, G(c, x - 5, 0, x + 5, 0, '#E9D3CC', [0.4, '#FFFDF8'], '#DDC2BC')); solid(c, box(x - 22, y - 90, 44, 9.500, 4.700), ['#FFFFFF', '#FFF3EA', '#E8CFC6'], y - 90, y - 80, { w: 2.400, ink: SC }); solid(c, box(x - 10.500, y - 69, 21, 12, 3), ['#FFFFFF', '#FFF3EA', '#E8CFC6'], y - 69, y - 57, { w: 2.400, ink: SC });
  const b = solid(c, `M${x - 14} ${y - 59} H${x + 14} C${x + 27} ${y - 57} ${x + 31} ${y - 46} ${x + 31} ${y - 32} V${y - 10} Q${x + 31} ${y} ${x + 20} ${y} H${x - 20} Q${x - 31} ${y} ${x - 31} ${y - 10} V${y - 32} C${x - 31} ${y - 46} ${x - 27} ${y - 57} ${x - 14} ${y - 59}Z`, [q[0], q[1], q[1]], y - 59, y, { w: 5, ink: SV, hi: 0.7, lo: 0.3 });
  inside(c, b, () => { c.fillStyle = G(c, x - 31, 0, x + 31, 0, 'rgba(255,255,255,.4)', [0.3, 'rgba(255,255,255,0)'], [0.75, 'rgba(255,255,255,0)'], SV(0.12)); c.fillRect(x - 32, y - 60, 64, 60); R(c, x - 25, y - 46, 5, 26, 2.500, 'rgba(255,255,255,.75)'); });
  E(c, x, y - 28.500, 18, 18, q[2] + '66'); E(c, x, y - 29.500, 17, 17, '#FFFDFA'); paw(c, x, y - 29, 1.160, q[2]);
}
const SPOTS = [[1187, 438], [1325, 437], [1464, 439]];
function showcase(c) {
  // กรอบครีมล้น → เส้นทอง → กระจก
  const o = box(1041, 463, 527, 288, 94); feather(c, o, SC, 0.42, 16, 6); solid(c, o, ['#FFF7EC', '#FFEEDD', '#F8DAC4'], 463, 751, { w: 6, ink: SC, hi: 0.8 }); const g = box(1053, 475, 502, 262, 78); c.fillStyle = G(c, 0, 475, 0, 737, '#FFDA7C', [0.4, '#F5B03C'], '#DC8C26'); c.fill(g); inside(c, g, () => feather(c, g, (q) => `rgba(255,246,196,${q})`, 0.7, 6, 3));
  const p = P(c, PANE(), G(c, 0, 481, 0, 731, '#B07E70', [0.5, '#9F6B65'], '#8E5B5C'));
  inside(c, p, () => {
    R(c, 1062, 540, 488, 60, 0, 'rgba(90,40,50,.12)'); for (const [x] of SPOTS) { glow(c, x, 480, 64, 52, '255,218,124', 0.8); glow(c, x, 500, 104, 84, '255,206,140', 0.32); }
    for (const [y, h] of [[594, 15], [711, 12]]) { fall(c, 1058, y + h, 494, 26, 0.5, (a) => `rgba(60,14,30,${a})`); solid(c, box(1058, y, 494, h, 3), ['#FFD07A', '#F2A748', '#CC7C28'], y, y + h, { w: 3, ink: SW, hi: 0.8 }); }
    SCENTS.forEach((s, i) => { const q = s.id === 'apple' ? ['#DDF5A8', '#A9DC6C', '#5FA52E'] : s.c, x = 1129.500 + i * 89.700; soapBar(c, x, 594, q); soapPump(c, x, 711, q); });
    feather(c, PANE(), (a) => `rgba(66,14,30,${a})`, 0.6, 26, 8);
    for (const [x, w, a] of [[1130, 48, 0.24], [1480, 28, 0.2], [1520, 7, 0.24]]) P(c, `M${x} 478 H${x + w} L${x + w - 205} 734 H${x - 205}Z`, G(c, 0, 478, 0, 734, `rgba(255,255,255,${a * 1.5})`, [0.6, `rgba(255,255,255,${a * 0.6})`], 'rgba(255,255,255,.03)'));
  });
}

// ── หมวกแม่มด ───────────────────────────────────────────────────
const TIP_L = [[62, 476], [52, 470], [49, 458], [52, 448]];
const OUT = [[49, 462], [52, 446], [62, 430], [84, 406], [107, 384], [124, 358], [142, 329], [160, 298], [184, 238], [214, 181], [264, 116], [330, 61], [400, 25], [470, 10], [520, 14], [570, 32], [602, 58], [616, 90], [612, 112], [596, 128], [580, 129], [570, 119], [572, 107], [581, 103]];
const HOOK = [[581, 103], [572, 90], [551, 81], [522, 84], [495, 100], [475, 126], [468, 153], [477, 183], [500, 210], [530, 232], [570, 252], [600, 259], [626, 261]];
const RIDGE = [[626, 261], [680, 255], [750, 251], [830, 256], [930, 269], [1030, 291], [1160, 317], [1290, 343], [1420, 368], [1528, 389.500], [1593, 408], [1632, 429], [1648, 448], [1649, 462], [1643, 472]];
const PT = [[49, 460], [55, 447], [80, 430], [115, 414.500], [165, 403], [255, 394], [355, 390], [445, 388.500], [500, 376], [555, 352], [615, 334], [690, 323], [765, 320], [850, 322.500], [930, 332], [972, 344], [1012, 365], [1052, 383], [1095, 393], [1160, 395.500], [1290, 393], [1420, 396], [1528, 405.500], [1602, 421], [1637, 439], [1646, 456]];
const PB = [[62, 477], [70, 458], [105, 437.500], [165, 422], [265, 415], [365, 412.500], [455, 411.500], [508, 400], [560, 379], [620, 357.500], [690, 346], [765, 343], [850, 346], [925, 355], [965, 368], [1008, 387], [1052, 405], [1095, 415], [1160, 417], [1290, 414.500], [1420, 417], [1528, 427.500], [1593, 442.500], [1628, 461], [1637, 474]];
const LOW = [[62, 477], [82, 494], [108, 505], [131, 508], [131, 470], [150, 456], [181, 446], [256, 432], [349, 426], [442, 428], [511, 433], [560, 436], [1030, 440], [1062, 448], [1160, 450], [1320, 450], [1480, 451], [1540, 458], [1572, 468], [1586, 482], [1587, 500], [1612, 492], [1632, 480], [1637, 474]];
function eaves(c) {   // ใต้ปีกหมวก
  const low = flow(LOW.slice(0, 4)) + ` L131 474 ` + flow(LOW.slice(5, 20), 'L') + ' L1587 500 ' + flow(LOW.slice(20), 'L'), p = new Path2D(low + flow([...PB].reverse(), ' L') + 'Z');
  c.save(); c.beginPath(); c.rect(131, 440, 1457, 90); c.clip(); c.translate(0, 10); c.fillStyle = SC(0.2); c.fill(p); c.translate(0, 8); c.fillStyle = SC(0.12); c.fill(p); c.restore();
  c.fillStyle = G(c, 0, 344, 0, 505, '#A766C2', [0.5, UNDER[0]], UNDER[1]); c.fill(p);
  inside(c, p, () => { feather(c, flow(PB), SV, 0.72, 46, 10); feather(c, flow(LOW.slice(5, 20)), LT, 0.2, 10, 4); c.fillStyle = G(c, 60, 0, 134, 0, LT(0.16), SV(0.16)); c.fillRect(48, 440, 90, 70); c.fillStyle = G(c, 1580, 0, 1650, 0, SV(0.2), LT(0.18)); c.fillRect(1580, 440, 72, 64); });
}
function spots(c) { for (const [x, y] of SPOTS) { glow(c, x, y + 14, 60, 30, '255,226,140', 0.75); E(c, x, y, 24, 6.500, '#E08E2A'); E(c, x, y - 0.600, 22, 5.400, '#FFC95C'); E(c, x, y + 0.300, 17.500, 3.900, '#FFFDF0'); } }
const star4 = (x, y, a, b) => `M${x} ${y - b} Q${x + a * 0.11} ${y - b * 0.11} ${x + a} ${y} Q${x + a * 0.11} ${y + b * 0.11} ${x} ${y + b} Q${x - a * 0.11} ${y + b * 0.11} ${x - a} ${y} Q${x - a * 0.11} ${y - b * 0.11} ${x} ${y - b}Z`;
const SEAMS = ['M240 340 C208 350 176 376 160 404', 'M335 326 C304 340 278 366 262 392', 'M410 320 C380 338 356 362 340 390', 'M516 303 C484 322 454 352 434 388', 'M625 268 C600 294 580 318 565 346', 'M735 253 C710 270 692 294 682 322', 'M810 256 C830 272 842 294 848 320', 'M900 268 C926 286 942 308 951 336', 'M952 276 C1012 300 1064 342 1092 390', 'M1047 298 C1104 318 1160 356 1191 392', 'M1164 322 C1212 340 1256 364 1287 390', 'M1262 342 C1300 354 1336 370 1366 391', 'M1351 358 C1386 367 1420 380 1444 394', 'M1463 379 C1482 384 1500 392 1514 401'];
function hat(c) {
  const all = new Path2D(flow(OUT) + flow(HOOK.slice(1), ' L') + flow(RIDGE.slice(1), ' L') + flow([...PT].reverse().slice(1), ' L') + 'Z');
  solid(c, all, [HAT[0], [0.45, HAT[1]], '#A25CC0'], 10, 470, { w: 7, ink: SV, hi: 0, lo: 0 });
  inside(c, all, () => {
    // แสงตามหลังหมวก เงาในอุ้งม้วน แสงบนสันหลังคา
    c.fillStyle = rg(c, 300, 130, 260, [0, 'rgba(226,160,248,.36)'], [1, 'rgba(226,160,248,0)']); c.fillRect(40, 0, 600, 420);
    feather(c, flow(HOOK), (q) => `rgba(98,24,140,${q})`, 0.95, 104, 18); feather(c, flow(HOOK.slice(0, 11)), LT, 0.2, 5, 3); feather(c, flow(OUT.slice(4, 19)), LT, 0.85, 34, 10); feather(c, flow(OUT.slice(4, 17)), LT, 0.7, 10, 4); feather(c, flow(OUT.slice(16)), SV, 0.3, 12, 4);
    feather(c, flow(OUT.slice(0, 6)), LT, 0.5, 14, 5); feather(c, flow(RIDGE), LT, 0.8, 30, 9); feather(c, flow(RIDGE), LT, 0.6, 9, 4); feather(c, flow(PT), SV, 0.42, 34, 9);
    for (const d of SEAMS) { c.save(); c.translate(2.200, 0.600); line(c, d, LT(0.34), 2); c.restore(); line(c, d, SV(0.34), 2.400); }
  });
  // ริบบิ้นทอง
  const top = [[142, 328], [180, 310], [240, 292.500], [310, 284], [390, 281], [460, 277.500], [520, 267.500], [573, 253]], bot = [[107, 385], [155, 357.500], [230, 332.500], [310, 322.500], [410, 317.500], [480, 307.500], [555, 282.500], [627, 261]];
  const bd = flow(top) + ' L600 259 L627 261' + flow([...bot].reverse(), ' L') + 'Z', bp = new Path2D(bd);
  inside(c, all, () => { c.save(); c.translate(0, 7); c.fillStyle = SV(0.34); c.fill(bp); c.restore(); });
  c.fillStyle = G(c, 107, 0, 627, 0, '#FFC64E', [0.26, '#FFE88E'], [0.6, '#FBC24A'], '#EE9F30'); c.fill(bp); inside(c, bp, () => { feather(c, flow(top), (q) => `rgba(255,252,220,${q})`, 0.9, 9, 4); feather(c, flow(bot), SW, 0.62, 14, 5); });
  // อุ้งเท้า + ดาวทอง
  paw(c, 308, 239, 4.900, SV(0.4)); paw(c, 307.500, 235.500, 4.900, '#E0922A'); paw(c, 308, 234.500, 4.660, G(c, 0, -9, 0, 9, '#FFEB98', '#FBBF46'));
  for (const [x, y, a, b] of [[380, 145, 33, 37], [410, 198, 17, 20]]) { P(c, star4(x + 1, y + 3, a, b), SV(0.4)); P(c, star4(x, y, a, b), '#E79C2C'); P(c, star4(x, y - 0.500, a * 0.84, b * 0.86), G(c, 0, y - b, 0, y + b, '#FFF0A6', '#FFC94E')); }
  // ขอบปีกครีม
  const pipe = new Path2D(flow(PT) + ' L1637 474' + flow([...PB].reverse(), ' L') + 'Z'); c.fillStyle = G(c, 0, 320, 0, 476, '#FFF3E9', [0.5, '#FFEDE0'], '#FBE0D0'); c.fill(pipe);
  inside(c, pipe, () => { feather(c, flow(PB), SC, 0.72, 17, 6); feather(c, flow(PT), (q) => `rgba(255,255,255,${q})`, 1, 12, 4); });
}

// ── ประตู ──────────────────────────────────────────────────────
const DW = 152.500, DT = 470, DB = 801;
const arch = (g = 0) => new Path2D(`M${634 - g} ${DB} V580 C${634 - g} ${511 - g * 0.7} ${701 - g * 0.5} ${DT - g} ${OX} ${DT - g} C${872 + g * 0.5} ${DT - g} ${939 + g} ${511 - g * 0.7} ${939 + g} 580 V${DB}Z`);
function shopInside(c) {
  inside(c, arch(), () => {
    R(c, 630, 465, 314, 340, 0, G(c, 0, 470, 0, 801, '#FFE3A8', [0.6, '#FFDA98'], [0.8, '#F2B878'], '#FFD9A6')); glow(c, OX, 540, 170, 90, '255,248,210', 0.8);
    for (const y of [611, 661]) { R(c, 640, y, 294, 6, 3, 'rgba(255,240,206,.95)'); fall(c, 640, y + 6, 294, 10, 0.24, SW); }
    for (const [x, w, h, k] of [[668, 17, 28, 0], [694, 7, 15, 1], [716, 11, 16, 2], [735, 17, 23, 3], [812, 15, 22, 4], [838, 14, 23, 0], [866, 15, 18, 1], [893, 14, 26, 2]]) { const q = SCENTS[k].c; R(c, x, 611 - h, w, h, 5, q[1] + 'BB'); R(c, x + w * 0.3, 611 - h - 6, w * 0.4, 7, 1.500, 'rgba(255,250,240,.9)'); R(c, x + 2.500, 611 - h + 4, 2.500, h - 9, 1.200, 'rgba(255,255,255,.6)'); }
    for (let i = 0; i < 8; i++) { const x = 662 + i * 33, q = SCENTS[(i * 2 + 1) % 5].c; R(c, x, 643, 26, 18, 7, q[1] + 'B0'); R(c, x + 5, 646, 12, 2.500, 1.200, 'rgba(255,255,255,.6)'); }
    R(c, 640, 686, 294, 62, 4, G(c, 0, 686, 0, 748, '#E9BDF2', '#C98FDC')); R(c, 632, 680, 310, 9, 4, '#FFF1DE'); fall(c, 640, 748, 294, 16, 0.3, SW); feather(c, arch(), SW, 0.7, 30, 8);
  });
}
function entrance(c) {
  // ผนังครีมรอบประตู + ขอบโค้งบาง ๆ
  P(c, 'M616 450 H957 V801 H616Z', G(c, 0, 450, 0, 801, '#F9DCCB', [0.2, '#FFF2E6'], '#FFF0E2')); fall(c, 616, 452, 341, 30, 0.44); for (const x of [616, 955]) R(c, x, 460, 2.400, 330, 0, SC(0.36));
  const o = arch(19); inside(c, new Path2D('M616 450 H957 V801 H616Z'), () => { feather(c, o, SC, 0.36, 10, 4); solid(c, o, ['#FFF9F0', '#FFF1E4', '#F9DECB'], 451, 801, { w: 5, ink: SC, hi: 0.9 }); });
  c.fillStyle = '#E2A48C'; c.fill(arch(4)); shopInside(c);
}
/** บานประตูหนึ่งข้าง d = -1 ซ้าย / 1 ขวา · เปิดเข้าไปข้างใน u 0..1 (กลางประตู = 0 บานขยายไปทาง +x) */
function doorLeaf(c, d, u, night = false) {
  const a = u * 1.24, k = Math.cos(a), s = Math.sin(a), W = DW;
  c.save(); c.translate(OX, 0); c.scale(d, 1); c.translate(W, DB); c.transform(k, -s * 0.1, 0, 1 - 0.1 * s, 0, -s * 12); c.translate(-W, -DB);
  const pane = 'M22 495 C62 497 100 516 122 556 C127 568 128 574 128 584 V674 H22Z', p = new Path2D(`M0.400 ${DB} V${DT} C85.500 ${DT} ${W} 511 ${W} 580 V${DB}Z ` + pane), g = new Path2D(pane);
  inside(c, g, () => { R(c, 18, 490, 114, 190, 0, 'rgba(255,240,200,.14)'); P(c, 'M70 490 H98 L20 582 V548Z', 'rgba(255,255,255,.34)'); P(c, 'M128 520 V556 L42 676 H20 V672Z', 'rgba(255,255,255,.2)'); });
  c.fillStyle = G(c, 0, DT, 0, DB, '#C4E6A8', [0.35, '#AEDA94'], '#97C986'); c.fill(p, 'evenodd');
  c.save(); c.clip(p, 'evenodd'); c.fillStyle = G(c, 0, 0, W, 0, SM(0.34), [0.05, SM(0)], [0.86, SM(0)], SM(0.26)); c.fillRect(0, DT, W, DB - DT); feather(c, `M0 ${DT + 1} C85.500 ${DT + 1} ${W - 1} 511 ${W - 1} 580 V${DB}`, SM, 0.5, 13, 5); R(c, 0, DB - 6, W, 6, 0, SM(0.24)); R(c, 0, DT, 2, DB, 0, SM(0.62));
  // ลูกฟักล่าง
  const q = box(22, 695, 107, 79, 9); c.save(); c.translate(0, -1.500); c.lineWidth = 4; c.strokeStyle = SM(0.42); c.stroke(q); c.restore(); c.save(); c.translate(0, 2); c.lineWidth = 2.600; c.strokeStyle = 'rgba(244,255,226,.8)'; c.stroke(q); c.restore(); P(c, box(24, 697, 103, 75, 8), G(c, 0, 697, 0, 772, '#A9D690', '#A0D08A')); c.restore();
  // กรอบกระจกทอง + ซี่
  c.save(); c.translate(0, 2.500); c.lineWidth = 7; c.strokeStyle = 'rgba(240,255,226,.6)'; c.stroke(g); c.restore(); c.save(); c.lineWidth = 6; c.strokeStyle = SM(0.4); c.stroke(g); c.restore(); c.lineWidth = 4; c.strokeStyle = '#C4742A'; c.stroke(g);
  inside(c, g, () => { for (const [x, y, w, h] of [[72, 490, 6.500, 190], [18, 556, 114, 6.500], [18, 616, 114, 6.500]]) { R(c, x - 1, y - 1, w + 2, h + 2, 0, '#A85A1C'); R(c, x, y, w, h, 0, h > w ? G(c, x, 0, x + w, 0, '#FFC97C', '#D88A3A') : G(c, 0, y, 0, y + h, '#FFC97C', '#D88A3A')); } });
  // มือจับทองแท่ง
  R(c, 7, 633, 17, 74, 8, SM(0.4)); gold(c, box(6, 628, 16, 73, 8), 628, 701, { across: [6, 22] }); R(c, 9, 634, 4, 50, 2, 'rgba(255,253,226,.85)');
  if (night) { c.fillStyle = 'rgba(46,38,112,.5)'; c.fill(p, 'evenodd'); }   // บานไม้อยู่ในเงากลางคืน เหลือกระจกที่สว่าง
  const all = new Path2D(`M0 ${DB} V${DT} C85.500 ${DT} ${W} 511 ${W} 580 V${DB}Z`); c.fillStyle = `rgba(60,40,30,${0.24 * s})`; c.fill(all); c.restore();
}

// ── โคมม่วง + ป้าย ──────────────────────────────────────────────
const LAMP_X = [577, 997];
function lantern(c, x) {
  glow(c, x, 536, 60, 62, '255,226,150', 0.85); const vio = (d, y0, y1) => solid(c, d, ['#C48ADB', '#9A55B6', '#6F3490'], y0, y1, { w: 3, ink: SV, hi: 0.7 });
  vio(box(x - 9, 477, 18, 18, 9), 477, 495); vio(`M${x - 22} 510 C${x - 22} 498 ${x - 12} 492 ${x} 492 C${x + 12} 492 ${x + 22} 498 ${x + 22} 510Z`, 492, 510); vio(box(x - 9, 566, 18, 13, 6), 566, 579); vio(`M${x - 14} 558 H${x + 14} C${x + 12} 568 ${x + 8} 571 ${x} 571 C${x - 8} 571 ${x - 12} 568 ${x - 14} 558Z`, 557, 571);
  const g = P(c, `M${x - 24} 516 H${x + 24} L${x + 19} 556 H${x - 19}Z`, G(c, 0, 516, 0, 556, '#FFE79A', '#FFD874')); inside(c, g, () => { E(c, x, 538, 10, 15, '#FFFBE2'); glow(c, x, 538, 22, 24, '255,253,232', 0.9); }); P(c, `M${x - 24} 516 L${x - 19} 556`, null, '#E09A50', 3); P(c, `M${x + 24} 516 L${x + 19} 556`, null, '#E09A50', 3); R(c, x - 1.500, 516, 3, 40, 0, '#E8A45C');
  vio(box(x - 28, 507, 56, 10, 5), 507, 517); vio(box(x - 22, 553, 44, 8, 4), 553, 561);
}
const PLQ = (e = 0) => { const h = `C${625 + e * 0.4} ${357 + e} ${609 + e * 0.8} ${366 + e} ${602 + e * 0.8} ${380 + e * 0.7} C${580 + e} ${384 + e} ${565 + e} ${399 + e * 0.4} ${565 + e} 418 C${565 + e} ${442 - e * 0.3} ${588 + e * 0.6} ${459 - e} 617 ${459 - e} C630 ${459 - e} 640 ${453 - e} 654 ${453 - e}`, m = h.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${OX * 2 - x} ${y}`); const flip = (s) => { const n = s.match(/-?[\d.]+ -?[\d.]+/g); return `L${n[8]} C${n[7]} ${n[6]} ${n[5]} C${n[4]} ${n[3]} ${n[2]} C${n[1]} ${n[0]} ${OX * 2 - 645} ${357 + e}`; }; return new Path2D(`M645 ${357 + e} ${h} ${flip(m)}Z`); };
function sign(c, name) {
  const p = PLQ(); c.save(); c.translate(0, 8); c.fillStyle = SV(0.34); c.fill(p); c.restore(); solid(c, p, ['#FFE48A', '#FBB93C', '#CF7A1C'], 357, 459, { w: 6, ink: SW, hi: 0.9, lo: 0.5 });
  c.save(); c.lineWidth = 3; c.strokeStyle = SW(0.45); c.stroke(PLQ(8.500)); c.restore(); const q = PLQ(9); c.fillStyle = G(c, 0, 366, 0, 450, '#FFFAF2', '#FFF0E4'); c.fill(q); inside(c, q, () => feather(c, q, SC, 0.4, 12, 5));
  for (const x of [607, OX * 2 - 607]) { P(c, star4(x, 414, 14, 15), '#E39527'); P(c, star4(x, 413.500, 11, 12), '#FFC44A'); }
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '700 51px Mali, sans-serif'; c.lineJoin = 'round'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 7; c.strokeText(name, OX, 422, 320); c.fillStyle = G(c, 0, 380, 0, 432, '#9A44B8', '#6E248C'); c.fillText(name, OX, 422, 320);
}

// ── ของหน้าร้าน ──────────────────────────────────────────────────
const LEAF = [['#CBEE8A', '#93D05A', '#66AC3C'], ['#B4E47C', '#80C44E', '#549A36']];
function leaf(c, x, y, len, w, r, q = LEAF[0]) {
  c.save(); c.translate(x, y); c.rotate(r); const d = `M0 0 C${w} ${-len * 0.16} ${w} ${-len * 0.7} 0 ${-len} C${-w} ${-len * 0.7} ${-w} ${-len * 0.16} 0 0Z`; c.save(); c.translate(1.500, 3); c.fillStyle = 'rgba(40,80,30,.24)'; c.fill(new Path2D(d)); c.restore();
  const p = solid(c, d, q, -len, 0, { w: 3, hi: 0.6, ink: (a) => `rgba(36,86,26,${a})` }); inside(c, p, () => { P(c, `M0 0 V${-len} C${w} ${-len * 0.7} ${w} ${-len * 0.16} 0 0Z`, 'rgba(44,104,36,.16)'); P(c, `M0 0 V${-len * 0.88}`, null, 'rgba(236,250,190,.6)', 1.500); }); c.restore();
}
function planter(c) {
  solid(c, 'M1590 676 H1668 V794 H1590Z', CREAM, 676, 794, { w: 5, ink: SC, hi: 0.3 }); fall(c, 1590, 680, 78, 16, 0.44); c.fillStyle = G(c, 1648, 0, 1668, 0, SC(0), SC(0.3)); c.fillRect(1646, 680, 22, 114); solid(c, box(1586, 664, 87, 17, 6), CREAM, 664, 681, { w: 4, ink: SC, hi: 0.9 });
  line(c, 'M1634 654 C1668 656 1690 690 1684 736 C1683 750 1684 758 1686 766', '#6FA848', 3.600);
  for (const [x, y, l, w, r, q] of [[1628, 660, 46, 14, -1.720, 0], [1640, 662, 38, 13, 2.500, 1], [1632, 654, 44, 12, -1.360, 1], [1632, 648, 40, 13, -0.040, 1], [1634, 650, 38, 12, -0.620, 0], [1636, 650, 38, 13, 0.560, 0], [1630, 652, 32, 12, -2.560, 1], [1652, 656, 36, 10, 1.360, 0], [1650, 660, 40, 13, 2.900, 1], [1664, 668, 40, 12, 2.480, 0], [1674, 672, 34, 11, 1.480, 0], [1684, 692, 34, 11, 1.980, 1], [1682, 690, 28, 10, -2.500, 0], [1686, 712, 34, 11, 2.420, 0], [1684, 708, 32, 11, -2.700, 1], [1685, 736, 30, 10, -2.420, 0], [1685, 742, 32, 11, 2.760, 1], [1686, 744, 28, 9, 3.140, 0]]) leaf(c, x, y, l, w, r, LEAF[q]);
}
function basket(c) {
  E(c, 1584, 821, 66, 7, SV(0.34));
  // ผ้าพับสองผืน
  for (const [x, y, w, h, q, k] of [[1530, 707, 104, 26, ['#D6B0F8', '#B686EC', '#9058CE'], SV], [1536, 684, 92, 26, CREAM, SC]]) { const t = solid(c, box(x, y, w, h, 12), q, y, y + h, { w: 5, ink: k, hi: 0.8, lo: 0.34, sh: 2 }); inside(c, t, () => { P(c, `M${x + w - 16} ${y + 3} Q${x + w - 3} ${y + h / 2} ${x + w - 16} ${y + h - 3}`, null, k(0.3), 2.400); P(c, `M${x + 14} ${y + h * 0.62} H${x + w - 20}`, null, k(0.2), 2); }); }
  const b = solid(c, 'M1518 738 H1649 L1636 812 Q1634 822 1624 822 H1545 Q1535 822 1533 812Z', ['#F3BE66', '#E9A748', '#C97E2C'], 738, 822, { w: 6, ink: SW, hi: 0, lo: 0.4 });
  inside(c, b, () => {
    for (let r = 0; r < 6; r++) for (let i = 0; i < 6; i++) { const y = 744 + r * 14, w = 27, x = 1508 + i * w + (r % 2) * 13; P(c, box(x + 1, y + 1, w - 2, 12, 4), SW(0.36)); P(c, box(x + 1, y, w - 2, 11.500, 4), G(c, 0, y, 0, y + 12, '#FFD98C', [0.5, '#F2B656'], '#DA9236')); R(c, x + 5, y + 2, w - 12, 2, 1, 'rgba(255,250,214,.6)'); }
    fall(c, 1510, 742, 150, 18, 0.5, SW); c.fillStyle = G(c, 1518, 0, 1649, 0, SW(0.3), [0.2, SW(0)], [0.76, SW(0)], SW(0.36)); c.fillRect(1510, 738, 150, 90);
  });
  solid(c, box(1512, 727, 143, 18, 9), ['#FFDE94', '#F5B957', '#D28830'], 727, 745, { w: 4, ink: SW, hi: 0.8 }); for (let i = 0; i < 9; i++) P(c, `M${1526 + i * 15} 728 Q${1530 + i * 15} 736 ${1524 + i * 15} 744`, null, SW(0.4), 2);
  solid(c, box(1558, 750, 52, 39, 7), CREAM, 750, 789, { w: 4, ink: SC, hi: 0.9, sh: 3 }); paw(c, 1584, 771, 1.860, '#9A55B6');
}
const plinths = (c) => { plinth(c, 180, 787, 355, 35); plinth(c, 1040, 794, 651, 28); plinth(c, 115, 786, 68, 36); plinth(c, 529, 787, 93, 35); plinth(c, 956, 787, 93, 35); plinth(c, 617, 800, 340, 22); };
const ground = (c) => { c.save(); c.globalAlpha = 1; glow(c, 903, 822, 830, 10, '70,30,96', 0.3); c.restore(); };

// ── ทั้งหลัง (ภาพนิ่ง) ─────────────────────────────────────────
/** ชิ้นส่วนเรียงจากหลังมาหน้า — world.js ทยอยวาดรอไว้ทีละชิ้นก่อนร้านเข้าจอ */
export const CARE_PARTS = [ground, planter, walls, alcove, cauldron, spoon, leftPost, showcase, entrance, (c) => { pillar(c, 536, 617); pillar(c, 956, 1038); }, plinths, eaves, (c) => { capital(c, 510, 645, 525, 627); capital(c, 928, 1062, 945, 1047); }, spots, hat, (c) => LAMP_X.forEach((x) => lantern(c, x)), (c, p) => sign(c, p.name), basket]
  .map((fn) => (c, p) => { c.save(); place(c, p); c.lineCap = c.lineJoin = 'round'; fn(c, p); c.restore(); });
export function drawCare(c, p) { for (const part of CARE_PARTS) part(c, p); }

// ── ของที่ขยับ ─────────────────────────────────────────────────
const door = { u: 0, v: 0, until: 0 };
/** เปิดประตูบานคู่ค้างไว้อีก ms มิลลิวินาที */
export function openCareDoor(ms = 120) { door.until = Math.max(door.until, performance.now() + ms); }
export const careDoor = () => door.u;
let last = 0;
const DAY = 'care:', DARK = 'careN:', ICON = 'careI:';   // ชุดภาพ: ถนน / กลางคืน / ไอคอนบนแผนที่
function doors(c, u, ns) {
  c.save(); c.clip(arch(0.500));
  const dark = ns === DARK;
  if (u < 0.001) cached(c, ns + 'shut', OX - DW - 1, DT - 1, DW * 2 + 2, DB - DT + 2, (g) => { doorLeaf(g, -1, 0, dark); doorLeaf(g, 1, 0, dark); });
  else { doorLeaf(c, -1, u, dark); doorLeaf(c, 1, u, dark); }
  c.restore();
}
/** ฟองรุ้งโปร่ง (r = รัศมี) */
const bubble = (c, x, y, r, col) => { E(c, x, y, r, r, rg(c, x - r * 0.2, y - r * 0.24, r * 1.24, [0, 'rgba(255,255,255,.2)'], [0.5, 'rgba(255,255,255,.34)'], [0.82, col], [1, 'rgba(255,255,255,.9)'])); E(c, x - r * 0.36, y - r * 0.4, r * 0.3, r * 0.2, '#FFFFFF', -0.6); E(c, x + r * 0.4, y + r * 0.42, r * 0.16, r * 0.1, 'rgba(255,255,255,.8)', -0.6); };
const FLOAT = ['#FFC1E2', '#CDB8FA', '#F0C6EC', '#FFE09A', '#A9F0CC', '#BFE6FF'];
const STEAM = [[360, 604, 3], [360, 592, 8], [352, 577, 10.500], [339, 562, 11], [331, 546, 11], [334, 530, 10.500], [350, 518, 10.500], [376, 509, 11], [399, 498, 11.500], [408, 485, 10], [402, 474, 7.500], [390, 472, 5.500], [380, 478, 4], [377, 488, 2.400], [381, 494, 0.800]];
function potion(c, t) {
  c.save(); c.clip(ALC());
  // ไอม้วนตัว: ไหวตามจังหวะ ปลายสุดม้วนเข้า
  const s = ribbon(STEAM.map(([x, y, w], i) => [x + Math.sin(t * 0.03 - i * 0.55) * (1 + i * 0.5), y + Math.cos(t * 0.024 - i * 0.4) * (i * 0.22), w * (1 + 0.08 * Math.sin(t * 0.04 - i))]));
  const A = c.globalAlpha, fade = (a) => G(c, 0, 468, 0, 606, `rgba(247,230,255,${a})`, [0.7, `rgba(247,232,255,${a * 0.9})`], 'rgba(220,255,230,.2)');
  c.lineJoin = 'round'; for (const w of [16, 9]) { c.strokeStyle = fade(0.12); c.lineWidth = w; c.stroke(s); } c.fillStyle = fade(0.7); c.fill(s); c.save(); c.clip(s); c.translate(4, 1); c.strokeStyle = 'rgba(206,164,226,.34)'; c.lineWidth = 8; c.stroke(s); c.translate(-7, 0); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 5; c.stroke(s); c.restore();
  for (let i = 0; i < 7; i++) { const u = (t * 0.0034 + i * 0.147) % 1, x = 272 + ((i * 61) % 172) + Math.sin(t * 0.03 + i * 2.1) * 9; c.globalAlpha = A * Math.min(1, u * 5) * Math.min(1, (1 - u) * 4); bubble(c, x, 588 - u * 112, 6 + ((i * 5) % 4) * 2.400 + u * 3, FLOAT[i % 6]); }
  c.restore();
  // ฟองผุดบนผิวน้ำยา
  for (const [x, y, r, o] of [[314, 600, 9, 0], [385, 604, 8, 0.4], [288, 604, 6, 0.7], [420, 600, 6, 0.2], [340, 608, 5, 0.55]]) { const u = (t * 0.006 + o) % 1, k = u < 0.8 ? Math.sin((u / 0.8) * Math.PI * 0.5) : 0; if (k <= 0.05) continue; c.save(); c.beginPath(); c.rect(x - 30, y - 40, 60, 40 + r * 0.3); c.clip(); bubble(c, x, y - r * 0.4 * k, r * k, '#8FE8B6'); c.restore(); }
  c.globalAlpha = A;
}
/** ไอยาม้วน ฟองลอยจากหม้อ บานประตู · still = ภาพในแผนที่ (ประตูปิด) */
export function drawCareLive(c, p, t, still = false) {
  if (!still) {
    const now = performance.now(), dt = Math.min(50, now - last) / 16.7, want = now < door.until ? 1 : 0; last = now;
    door.v += ((want - door.u) * (want ? 0.055 : 0.038) - door.v * 0.3) * dt; door.u += door.v * dt;
    if (!want && door.u < 0.002 && Math.abs(door.v) < 0.002) door.u = door.v = 0;
  }
  c.save(); place(c, p); c.lineCap = c.lineJoin = 'round'; potion(c, t); doors(c, still ? 0 : door.u, still ? ICON : DAY); c.restore();
}

// ── กลางคืน ────────────────────────────────────────────────────
/** กลางคืน (เรียกหลังม่านแสงใน town-daylight.js): ซุ้มหม้อยา ตู้สบู่ ประตู สว่างจากข้างใน · a = มืดแค่ไหน 0..1 */
export function drawCareNight(c, p, a, t = 0) {
  const k = c.getTransform().a, dx = Math.floor(60 * k), y = GY + (454 - OY) * K - 4, dy = Math.floor((y - (GY - p.h - 10)) * k);   // มุมภาพห่างจากภาพกลางวันเป็นพิกเซลเต็ม = คมเท่าเดิม
  c.save(); c.globalAlpha = 0.86 * a;
  cached(c, 'shop:care:lit', p.x - 40 + dx / k, GY - p.h - 10 + dy / k, p.w, 132, (g) => {
    const day = cachedImage('shop:care', k), W = () => { g.setTransform(1, 0, 0, 1, 0, 0); return [0, 0, g.canvas.width, g.canvas.height]; };
    g.save(); place(g, p); const lit = PANE(); lit.addPath(ALC()); g.clip(lit);
    g.save(); if (day) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(day, -dx, -dy); } else { alcove(g); cauldron(g); spoon(g); showcase(g); } g.restore();
    g.globalCompositeOperation = 'soft-light'; g.fillStyle = '#FFD9A0'; g.fillRect(1030, 440, 560, 320); g.fillStyle = '#BDF5D6'; g.fillRect(150, 430, 420, 380); W(); g.restore();
  });
  place(c, p); c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 0.8 * a; potion(c, t);
  c.globalAlpha = 0.9 * a; cached(c, DARK + 'in', OX - DW - 1, DT - 1, DW * 2 + 2, DB - DT + 2, (g) => shopInside(g)); c.globalAlpha = Math.min(1, a); doors(c, door.u, DARK);
  c.restore();
}
/** แสงฟุ้งกลางคืน: หม้อยาเรืองเขียว ดาวน์ไลต์ ตู้สบู่ ประตู + แสงตกบนพื้น · g = ตัววาดดวงแสงของ town-daylight.js */
export function careGlows(p, a, strength, g, amber, pearl) {
  const at = (x, y, w, h, col, al) => g(p.door + (x - OX) * K, GY + (y - OY) * K, w, h, col, al), spill = a * strength, open = door.u, mint = '134,255,204', lilac = '206,166,255';
  at(352, 596, 58, 34, mint, 0.55 * a * strength); at(352, 540, 40, 36, lilac, 0.36 * a * strength); at(352, 840, 72, 18, mint, 0.5 * spill); at(352, 458, 9, 3.500, pearl, 0.8 * a); at(352, 470, 30, 18, amber, 0.5 * a * strength);
  for (const [x, y] of SPOTS) { at(x, y + 10, 32, 20, amber, 0.6 * a * strength); at(x, y, 10, 4, pearl, 0.85 * a); }
  at(1304, 838, 126, 20, amber, 0.55 * spill); at(1304, 610, 104, 46, lilac, 0.26 * spill);
  at(OX, 636, 46, 46, amber, (0.26 + 0.36 * open) * a * strength); at(OX, 842, 54 + 34 * open, 18, amber, (0.4 + 0.45 * open) * spill);
}
export const CARE_LANTERNS = LAMP_X.map((x) => [x, 537]);
