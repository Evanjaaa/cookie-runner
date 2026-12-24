// src/town/town-toy.js
// ─────────────────────────────────────────────────────────────
// ร้านของเล่น (ผู้ใช้ 24 ธ.ค. 2026 ตามภาพ "ร้านของเล่นแมวสีพาสเทล") แทนร้านหัวแมวหลังเล็กเดิม
//   หัวแมวชมพูผูกโบว์เกาะป้ายชื่อ · หลังคา = กล่องของขวัญม่วงผูกริบบิ้นเหลือง + ชายคาลายลูกกวาด
//   ตู้โชว์ซ้าย (ไหมพรม ตุ๊กตาแมว ปลา ไม้ตกแมว หนู ห่วงซ้อน ลูกบอล) · ตู้โชว์ขวา (ตุ๊กตาแมว + รถไฟวิ่งได้) · ประตูมิ้นต์มืออุ้งเท้า
// ไม่มีเส้นขอบตัด ใช้แสงเงาไล่สีกับขอบนูน
// พิกัดในไฟล์นี้ = พิกเซลของภาพแบบ (1774 × 887) ย่อด้วย TOY.k ตอนวาด · กลางประตู = OX · พื้นถนน = OY
//   ภาพนิ่งถูกแคชโดย world.js (ทยอยวาดทีละชิ้นจาก TOY_PARTS) · ของที่ขยับ (ประตู ลูกโป่ง รถไฟ) อยู่ใน drawToyLive
// ที่ยืนบนหลังคา (layout.js) และไฟกลางคืน (town-daylight.js) ใช้พิกัดชุดเดียวกันผ่าน TOY
// ─────────────────────────────────────────────────────────────
import { GY, TOY } from './layout.js';
import { cached, cachedImage } from './world.js';
import { TAU, G, P, E, R, inside, paw } from './cafe/parts.js';
import { solid, box } from './town-upgrade.js';

const { k: K, ox: OX, oy: OY } = TOY;
const place = (c, p) => { c.translate(p.door, GY); c.scale(K, K); c.translate(-OX, -OY); };
const rg = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, r * 0.02, x, y, r); s.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const SR = (a) => `rgba(158,52,88,${a})`;    // เงากุหลาบ (ผนัง หลังคา หัวแมว)
const SP = (a) => `rgba(94,48,140,${a})`;    // เงาม่วง (กล่องของขวัญ ฐาน)
const SW = (a) => `rgba(146,78,40,${a})`;    // เงาไม้ (ตู้โชว์ ทอง ครีม)
const SM = (a) => `rgba(28,98,82,${a})`;     // เงามิ้นต์ (ประตู)
const PINK = ['#FFDCE5', '#FFC4D3', '#F6A3BA'], WALL = ['#F9A9C3', '#FFC2D5', '#FFCBDB'], LILAC = ['#EFDAFA', '#DDB9F2', '#C595E2'];
const YEL = ['#FFF4C6', '#FFE29A', '#F6C468'], MINT = ['#DDF5E0', '#BDE7CA', '#93CFAE'], CREAM = ['#FFFBF0', '#FFEFDA', '#F6D3B4'], GOLD = ['#FFF0AE', '#FACB62', '#DE9636'];
const NONE = ['rgba(255,255,255,0)', 'rgba(255,255,255,0)'];
const glow = (c, x, y, rx, ry, col, a = 1) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(1, ry / rx); c.fillStyle = rg(c, 0, 0, rx, [0, `rgba(${col},1)`], [0.4, `rgba(${col},.42)`], [1, `rgba(${col},0)`]); c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); };
const fall = (c, x, y, w, h, a, ink = SR) => { c.fillStyle = G(c, 0, y, 0, y + h, ink(a), ink(0)); c.fillRect(x, y, w, h); };
const line = (c, d, col, w) => { c.lineCap = c.lineJoin = 'round'; P(c, d, null, col, w); };
/** เงานุ่มตามรูปทรง (วาดก่อนตัวจริง) */
const under = (c, p, dx, dy, col) => { c.save(); c.globalCompositeOperation = 'source-atop'; c.translate(dx, dy); c.fillStyle = col; c.fill(p); c.restore(); };   // source-atop = ไม่เลอะฟ้า
const AMBER = '255,226,150', PEARL = '255,250,226';

// ── หลังคา: กล่องของขวัญ ────────────────────────────────────────
function loop(c) {   // ห่วงริบบิ้นฝั่งซ้าย (ฝั่งขวากลับด้าน) โคนอยู่บนฝากล่อง ปลายสอดหลังหัวแมว
  P(c, 'M481 197 C482 178 500 162 530 162 C562 162 592 172 624 190 L602 233 C576 212 546 203 519 204 C505 205 495 210 487 219 C483 212 481 205 481 197Z', G(c, 0, 162, 0, 236, '#F2C184', [0.5, '#E3A664'], '#D08F50'));
  const p = solid(c, 'M423 246 C416 214 424 186 446 167 C470 148 500 146 530 148 C565 151 602 164 630 184 L620 192 C590 173 560 162 530 162 C500 162 481 178 481 197 C481 216 491 232 507 246Z', YEL, 146, 246, { w: 6, ink: SW, hi: 0.75 });
  inside(c, p, () => { c.fillStyle = G(c, 0, 214, 0, 246, SW(0), SW(0.16)); c.fillRect(415, 214, 100, 34); });
}
function present(c) {
  // ซ้าย
  loop(c);
  const l = solid(c, 'M241 344 V300 C241 262 300 241 371 241 H646 V344Z', LILAC, 241, 344, { w: 8, ink: SP, hi: 0.7 });
  inside(c, l, () => { P(c, 'M262 346 C276 332 300 327 330 327 H650 V346Z', SP(0.15)); c.fillStyle = G(c, 560, 0, 640, 0, SP(0), SP(0.3)); c.fillRect(560, 240, 90, 104); });
  const rb = 'M390 344 V290 C390 262 405 247 427 241 H520 C499 247 481 262 481 290 V344Z', q = new Path2D(rb);
  inside(c, l, () => { under(c, q, 5, 2, SP(0.2)); solid(c, q, YEL, 241, 344, { w: 6, ink: SW, hi: 0.7 }); });
  // ขวา: ตัวกล่องโผล่ใต้ฝา
  c.save(); c.translate(1739, 0); c.scale(-1, 1); loop(c); c.restore();
  const b = solid(c, 'M1150 320 H1499 V382 H1150Z', ['#CFA0E8', '#C692E2', '#B67FD6'], 320, 382, { w: 6, ink: SP, hi: 0.1 });
  inside(c, b, () => { fall(c, 1150, 336, 352, 26, 0.4, SP); const s = solid(c, 'M1268 320 H1352 V384 H1268Z', ['#F8D184', '#F3C370', '#E6AE58'], 320, 384, { w: 4, ink: SW, hi: 0 }); inside(c, s, () => fall(c, 1260, 336, 100, 24, 0.34, SW)); });
  const r = solid(c, 'M1150 243 H1440 C1484 243 1505 264 1505 294 V329 Q1505 338 1496 338 H1150Z', LILAC, 243, 344, { w: 8, ink: SP, hi: 0.7 });
  const rq = new Path2D('M1265 344 V290 C1265 264 1250 248 1227 243 H1317 C1340 248 1355 264 1355 290 V344Z');
  inside(c, r, () => { c.fillStyle = G(c, 1160, 0, 1226, 0, SP(0.28), SP(0)); c.fillRect(1150, 240, 80, 100); under(c, rq, 5, 2, SP(0.2)); solid(c, rq, YEL, 243, 334, { w: 6, ink: SW, hi: 0.7 }); });
}

// ── ฐานร้าน ────────────────────────────────────────────────────
function base(c) {
  const top = P(c, 'M98 806 H1662 L1720 825 Q1730 829 1730 842 H30 Q30 829 40 825Z', G(c, 0, 806, 0, 838, '#FFE9DC', '#FFF3EA'));
  inside(c, top, () => { for (const [x, d] of [[268, 14], [540, 10], [1364, -12], [1580, -16]]) P(c, `M${x + d} 806 L${x} 838`, null, SR(0.16), 2.4); });
  const f = solid(c, box(30, 834, 1700, 28, [3, 3, 13, 13]), ['#FAD2C6', '#F4BFB4', '#E2A19A'], 834, 862, { w: 5, hi: 0.72, ink: SR });
  inside(c, f, () => { for (const x of [267, 539, 1365, 1581]) { R(c, x - 1.2, 836, 2.4, 28, 0, SR(0.24)); R(c, x + 1.2, 838, 1.8, 24, 0, 'rgba(255,255,255,.4)'); } });
}
function plinths(c) {
  for (const [d, a, b] of [['M95 826 V790 C95 772 108 765 130 765 H800 V828 H97Z', 95, 800], ['M1270 828 V765 H1628 C1650 765 1662 774 1662 790 V826 L1660 828Z', 1270, 1662]]) {
    inside(c, new Path2D('M20 806 H1740 V834 H20Z'), () => under(c, new Path2D(d), 0, 6, SR(0.2)));
    const p = solid(c, d, ['#F1DCFB', '#E2BFF3', '#CC9DE4'], 765, 828, { w: 6, ink: SP, hi: 0.5 });
    inside(c, p, () => { P(c, a < 500 ? 'M95 791 C104 799 124 802 150 802 H800' : 'M1662 791 C1654 799 1634 802 1608 802 H1270', null, 'rgba(255,255,255,.55)', 3.4); c.fillStyle = G(c, 0, 803, 0, 828, SP(0), SP(0.14)); c.fillRect(a, 803, b - a, 26); });
  }
}

// ── ของเล่นในตู้ ─────────────────────────────────────────────────
const FACE = '#86433A';
const shade = (c, x, y, w, a = 0.26) => glow(c, x, y, w, 6, '136,70,40', a);
/** ลูกไหมพรม: พื้นกลม + แถบเส้นพันสามทิศ */
function yarn(c, x, y, rx, ry, [hi, mid, lo], seed) {
  c.save(); c.translate(x, y); c.scale(1, ry / rx);
  const p = new Path2D(); p.arc(0, 0, rx, 0, TAU);
  c.fillStyle = rg(c, -rx * 0.3, -rx * 0.4, rx * 1.5, [0, hi], [0.55, mid], [1, lo]); c.fill(p);
  const W = rx * 1.1, base = rg(c, -rx * 0.3, -rx * 0.4, rx * 1.5, [0, hi], [0.55, mid], [1, lo]);
  inside(c, p, () => {
    for (const [a, w, b, o] of [[0.5, 1.1, 0.5, 0], [-0.85, 0.42, 0.32, -0.12], [0.25, 0.3, -0.34, 0.34], [1.9, 0.24, 0.3, 0.42]]) {
      c.save(); c.rotate(a + seed); c.translate(0, o * rx);
      const y0 = -w * rx, y1 = w * rx, q = b * rx, n = Math.max(4, Math.round(w * 11));
      const band = new Path2D(`M${-W} ${y0} Q0 ${y0 + q} ${W} ${y0} V${y1} Q0 ${y1 + q} ${-W} ${y1}Z`);
      if (w < 1) { c.save(); c.translate(0, 2.4); c.fillStyle = 'rgba(120,30,70,.16)'; c.fill(band); c.restore(); c.save(); c.clip(band); c.rotate(-a - seed); c.fillStyle = base; c.fillRect(-W * 1.5, -W * 1.5, W * 3, W * 3); c.restore(); }
      for (let i = 0; i <= n; i++) { const v = y0 + ((y1 - y0) * i) / n; P(c, `M${-W} ${v} Q0 ${v + q} ${W} ${v}`, null, 'rgba(140,36,80,.24)', 1.7); P(c, `M${-W} ${v + 1.9} Q0 ${v + 1.9 + q} ${W} ${v + 1.9}`, null, 'rgba(255,255,255,.3)', 1.3); }
      c.restore();
    }
    c.fillStyle = rg(c, -rx * 0.34, -rx * 0.44, rx * 1.5, [0, 'rgba(255,255,255,.34)'], [0.4, 'rgba(255,255,255,0)'], [0.8, 'rgba(130,30,80,.1)'], [1, 'rgba(130,30,80,.3)']); c.fillRect(-rx, -rx, rx * 2, rx * 2);
  });
  c.restore();
}
/** โบว์เล็กผูกคอ/ผูกก้านลูกโป่ง — สองห่วง หางสองข้าง ปมกลาง (กลางปม = 0,0 · ครึ่งกว้าง ~22) */
function ribbon(c, x, y, s, [hi, mid, lo] = ['#FFA9BF', '#F77F9F', '#DE5C82'], tail = true) {
  c.save(); c.translate(x, y); c.scale(s, s);
  if (tail) for (const d of [-1, 1]) solid(c, `M${d * 2} 2 C${d * 7} 8 ${d * 13} 16 ${d * 16} 25 L${d * 10} 23.500 L${d * 6} 28 C${d * 4} 18 ${d * 1} 10 ${d * -1} 3Z`, [mid, lo], 2, 28, { w: 2, hi: 0.2 });
  for (const d of [-1, 1]) {
    solid(c, `M0 0 C${d * 6} -9 ${d * 15} -14 ${d * 21} -11.500 C${d * 24} -8 ${d * 24} 7 ${d * 21} 11 C${d * 15} 13 ${d * 6} 8 0 0Z`, [hi, mid, lo], -13, 12, { w: 2.6, hi: 0.6 });
    P(c, `M${d * 3} -0.5 C${d * 8} -4 ${d * 13} -5 ${d * 16} -2.500 C${d * 13} 1 ${d * 8} 2.500 ${d * 3} 0.500Z`, 'rgba(176,40,88,.3)');
  }
  solid(c, box(-5, -6, 10, 12, 4.5), [hi, mid, lo], -6, 6, { w: 2, hi: 0.6 });
  c.restore();
}
/** ตุ๊กตาแมวนั่ง ตาหยีปากยิ้ม · (x, y) = กลางก้น/พื้น · สูง ~126 ที่ s = 1 */
function plush(c, x, y, s, { fur, ear = '#FFB3BE', patch, stripes, neck = 'bow', legs = false }) {
  const [hi, mid, lo] = fur, ink = (a) => `rgba(${patch || stripes ? '178,104,58' : '104,66,150'},${a})`;
  c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round';
  // หาง → ตัว → เท้า
  P(c, 'M36 -8 C52 -4 64 -12 62 -25', null, lo, 13); P(c, 'M37 -10 C51 -7 61 -14 60 -25', null, mid, 9);
  const body = solid(c, 'M-33 -2 C-46 -14 -34 -44 -20 -56 H20 C36 -44 46 -14 34 -2 C24 2 -24 2 -33 -2Z', [mid, hi, mid], -56, 0, { w: 5, ink, hi: 0.2 });
  inside(c, body, () => glow(c, 0, -54, 42, 15, legs ? '104,66,150' : '178,104,58', 0.36));
  if (legs) for (const d of [-1, 1]) { solid(c, box(d * 17 - 10, -34, 20, 34, 10), [mid, hi, mid], -34, 0, { w: 3.4, ink, hi: 0.1, sh: 0 }); for (const k of [-3, 3]) line(c, `M${d * 17 + k} -2 V-6`, ink(0.4), 1.5); }
  else for (const d of [-1, 1]) { const u = d * 31; E(c, u, -16.500, 18.5, 17, ink(0.2)); E(c, u, -18, 17.5, 16.500, rg(c, u - 4, -25, 24, [0, hi], [0.7, mid], [1, lo])); paw(c, u, -17, 0.86, ear); }
  // หู + หัว
  for (const d of [-1, 1]) {
    solid(c, `M${d * 50} -84 C${d * 50} -104 ${d * 47} -119 ${d * 41} -125 C${d * 31} -124 ${d * 20} -116 ${d * 13} -107Z`, [hi, mid, lo], -125, -86, { w: 3.4, ink });
    P(c, `M${d * 43} -94 C${d * 43} -106 ${d * 41} -114 ${d * 38} -117 C${d * 31} -115 ${d * 25} -111 ${d * 20} -106Z`, ear);
  }
  const head = solid(c, 'M0 -114 C36 -114 53 -100 53 -81 C53 -62 34 -52 0 -52 C-34 -52 -53 -62 -53 -81 C-53 -100 -36 -114 0 -114Z', [hi, mid, lo], -114, -46, { w: 6, ink, hi: 0.6, lo: 0.16 });
  inside(c, head, () => {
    if (patch) P(c, 'M4 -116 C6 -98 20 -86 44 -88 L60 -92 V-124Z', patch);
    if (stripes) for (const [a, h] of [[-10, 14], [0, 17], [10, 14]]) line(c, `M${a} -118 Q${a * 0.9} -108 ${a * 0.8} ${-118 + h}`, stripes, 5);
  });
  for (const d of [-1, 1]) {
    glow(c, d * 34, -72, 13, 9, '255,128,150', 0.42);
    line(c, `M${d * 24 - 9} -79 C${d * 24 - 6} -88 ${d * 24 + 6} -88 ${d * 24 + 9} -79`, FACE, 3.6);
    if (!legs) { line(c, `M${d * 46} -80 L${d * 59} -83`, FACE, 2.2); line(c, `M${d * 46} -74 L${d * 57} -71`, FACE, 2.2); }
  }
  P(c, 'M-4 -78 Q0 -80 4 -78 Q3 -74 0 -72.500 Q-3 -74 -4 -78Z', '#EE7F8C'); line(c, 'M-10 -71 C-8 -65 -2 -65 0 -71 C2 -65 8 -65 10 -71', FACE, 2.8);
  if (neck === 'bow') ribbon(c, 0, -46, 0.96); else { E(c, 0, -42, 10.5, 10, SW(0.4)); E(c, 0, -43.500, 10, 9.5, rg(c, -3, -47, 14, [0, '#FFF7C8'], [0.5, '#FFD768'], [1, '#DE9C34'])); line(c, 'M-6 -42 H6', '#B9792A', 1.8); E(c, 0, -38.500, 1.8, 1.8, '#B9792A'); }
  c.restore();
}
function fish(c) {
  shade(c, 620, 643, 72);
  solid(c, box(640, 631, 72, 12, 3), CREAM, 631, 643, { w: 3, ink: SW });
  solid(c, 'M664 608 C676 588 692 581 706 583 C709 594 704 603 698 609 C705 616 707 627 702 634 C688 633 674 624 664 612Z', YEL, 582, 634, { w: 4, ink: SW }); for (const d of ['M674 607 Q688 594 701 589', 'M674 612 Q688 622 699 628']) line(c, d, SW(0.3), 1.8);
  solid(c, 'M598 580 C604 563 634 558 650 584Z', YEL, 562, 584, { w: 3, ink: SW });
  const p = solid(c, 'M546 611 C554 586 588 573 620 573 C650 575 670 590 680 609 C668 631 642 642 612 642 C580 642 554 632 546 611Z', ['#CBE8F8', '#A3D0EC', '#79ABD4'], 573, 642, { w: 6, ink: SP, hi: 0.6 });
  inside(c, p, () => {
    c.lineCap = 'butt';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { const x = 608 + i * 14, y = 572 + j * 14 + (i % 2) * 7; P(c, `M${x} ${y - 7} C${x + 13} ${y - 6} ${x + 13} ${y + 6} ${x} ${y + 7}`, null, 'rgba(56,104,160,.28)', 1.8); P(c, `M${x - 2} ${y - 5} C${x + 9} ${y - 4} ${x + 9} ${y + 4} ${x - 2} ${y + 5}`, null, 'rgba(255,255,255,.22)', 2.4); }
    c.lineCap = 'round';
    P(c, 'M605 568 Q620 608 604 646 H540 V568Z', G(c, 0, 574, 0, 642, '#DDF2FC', '#A9D2EA')); P(c, 'M605 568 Q620 608 604 646', null, 'rgba(56,104,160,.34)', 2.6);
    P(c, 'M556 604 C566 588 588 580 616 579', null, 'rgba(255,255,255,.7)', 4);
  });
  line(c, 'M574 598 L586 610 M586 598 L574 610', '#4B5A78', 3.6); line(c, 'M549 615 Q556 619 562 617', '#D98A9C', 2.6);
}
/** ขนนก: โคน → ปลาย */
function plume(c, x0, y0, x1, y1, w, [a, b]) {
  const L = Math.hypot(x1 - x0, y1 - y0); c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0));
  const p = P(c, `M0 0 C${L * 0.2} ${-w} ${L * 0.72} ${-w * 1.1} ${L} 0 C${L * 0.76} ${w} ${L * 0.24} ${w * 1.1} 0 0Z`, G(c, 0, 0, L, 0, a, b));
  inside(c, p, () => { P(c, `M0 0 Q${L * 0.5} ${-w * 0.2} ${L} 0 V${w * 2} H0Z`, 'rgba(120,60,130,.12)'); line(c, `M0 0 Q${L * 0.5} ${-w * 0.2} ${L * 0.92} 0`, 'rgba(255,255,255,.85)', 1.8); for (let i = 2; i < 7; i++) line(c, `M${L * i * 0.12} ${-w * 0.12} l${L * 0.09} ${-w * 0.6}`, 'rgba(255,255,255,.35)', 1.2); });
  c.restore();
}
function wandBox(c) {
  shade(c, 282, 763, 76);
  solid(c, box(234, 708, 110, 20, 3), ['#FFE3C2', '#FAD0A6', '#EDB88C'], 708, 728, { w: 3, ink: SW });
  solid(c, 'M322 722 H344 Q348 722 348 726 V756 Q348 762 342 762 H322Z', ['#CDEBCB', '#AFDCB8', '#8EC6A0'], 722, 762, { w: 3, ink: SM });
  const f = solid(c, box(214, 722, 114, 40, 4), ['#FFE6AE', '#FAD28A', '#E9B567'], 722, 762, { w: 4, ink: SW }); inside(c, f, () => { R(c, 262, 720, 15, 44, 0, 'rgba(255,255,255,.4)'); fall(c, 214, 722, 114, 8, 0.12, SW); });
  c.save(); c.globalAlpha = 0.3; line(c, 'M228 764 L297 684', SW(1), 7); c.restore();
  for (const a of [[298, 676, 346, 706, 9, ['#EBD9FF', '#B99BEA']], [298, 678, 336, 730, 9.5, ['#D8E6FF', '#97B8EE']], [297, 678, 319, 744, 10.5, ['#FFF8D8', '#FFDF8A']], [295, 678, 289, 737, 10.5, ['#FFE0EE', '#F79CC4']]]) plume(c, ...a);
  line(c, 'M222 761 L294 676', '#8E4A40', 7.6); line(c, 'M221.500 759.500 L293 675', '#C27A66', 4.6); line(c, 'M232 746 L284 684', 'rgba(255,224,200,.6)', 1.6); line(c, 'M279 693 L290 680', '#F9A3B4', 8);
  for (const [x, y, r] of [[289, 673, 6.500], [304, 676, 5.5], [297, 672, 7.500]]) E(c, x, y, r, r, rg(c, x - 2, y - 3, r * 1.5, [0, '#FFE9DC'], [0.6, '#F8BFA6'], [1, '#E0957F']));
}
function mouse(c) {
  shade(c, 418, 764, 66);
  line(c, 'M458 740 C474 724 492 730 491 746 C490 758 497 763 504 759', '#C9707C', 6.400); line(c, 'M458 739 C474 723 491 729 490 745 C489 757 496 761.500 503 758', '#F2A3AC', 3.8);
  E(c, 392, 713, 15, 14, '#B9A6B6'); E(c, 392, 712, 14, 13, '#EADFE8'); E(c, 392, 713.500, 9.5, 9, '#F9A9B8');
  const b = solid(c, 'M361 750 C364 737 379 721 400 713 C426 704 453 712 461 734 C465 750 463 762 451 763 H380 C367 763 359 757 361 750Z', ['#F7F1F5', '#E3D7E0', '#C4B3C4'], 706, 763, { w: 6, ink: SP, hi: 0.7 });
  inside(c, b, () => { glow(c, 404, 750, 13, 9, '255,128,150', 0.46); P(c, 'M376 764 C396 752 436 752 456 764Z', 'rgba(255,255,255,.2)'); });
  E(c, 425, 722, 17, 15.5, 'rgba(94,48,140,.22)'); E(c, 424, 720, 16.5, 15, '#EFE6EC'); E(c, 424, 721, 11.500, 10.5, G(c, 0, 710, 0, 732, '#F792A8', '#FFBCC8'));
  E(c, 392.500, 742, 4.6, 5, '#5B3D4A'); E(c, 391, 740, 1.6, 1.7, '#FFF'); E(c, 363.500, 748, 4.4, 3.8, '#F27F94'); line(c, 'M367 755 Q374 760 381 756', '#A8606E', 2.2);
}
function rings(c) {
  shade(c, 567, 766, 66);
  for (const [y, w, h, q] of [[751, 52, 26, ['#B7DBF8', '#8FBDEB', '#6A97D4']], [732, 43.5, 23, ['#CFF1CF', '#A2DBAE', '#78BD8E']], [714, 36.5, 21.500, ['#FFC4D2', '#F896AE', '#DF6E8E']], [696.500, 28.5, 20, ['#FFF0B0', '#FFD978', '#EDB24A']]]) {
    const p = solid(c, box(567 - w, y - h / 2, w * 2, h, h / 2), q, y - h / 2, y + h / 2, { w: 5, ink: SP, hi: 0.7, lo: 0.26 }); inside(c, p, () => R(c, 567 - w + 10, y - h / 2 + 3.6, w * 0.9, 4, 2, 'rgba(255,255,255,.6)'));
  }
  E(c, 567, 676.500, 14.5, 14.5, rg(c, 562, 670, 23, [0, '#FFFBDC'], [0.5, '#FFDB74'], [1, '#E7A53E']));
}
function beachBall(c, x, y, r) {
  shade(c, x, 766, r * 1.15);
  const p = new Path2D(); p.arc(x, y, r, 0, TAU); const px = x + r * 0.3, py = y - r * 0.5;
  inside(c, p, () => {
    const A = [-2.3, -1.2, -0.2, 0.75, 1.6, 2.55, 3.55], cols = ['#FFB9C9', '#FFE79C', '#A9DFD2', '#FF9DB4', '#FFE38E', '#FFB4C4', '#B6E6D6'];
    const pt = (a) => [x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * 1.02], ctl = (a) => { const [u, v] = pt(a), mx = (u + px) / 2, my = (v + py) / 2; return [mx + (mx - x) * 0.55, my + (my - y) * 0.4]; };
    A.forEach((a, i) => { const b = i < 6 ? A[i + 1] : A[0] + TAU, [u0, v0] = pt(a), [u1, v1] = pt(b), q0 = ctl(a), q1 = ctl(b); c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(...q0, u0, v0); c.arc(x, y, r * 1.02, a, b); c.lineTo(u1, v1); c.quadraticCurveTo(...q1, px, py); c.closePath(); c.fillStyle = c.strokeStyle = cols[i]; c.lineWidth = 0.8; c.fill(); c.stroke(); });
    E(c, px, py, 11, 9, '#FFF9E8', 0.4);
    c.fillStyle = rg(c, x - r * 0.3, y - r * 0.42, r * 1.5, [0, 'rgba(255,255,255,.5)'], [0.4, 'rgba(255,255,255,0)'], [0.78, 'rgba(140,50,90,.1)'], [1, 'rgba(140,50,90,.34)']); c.fillRect(x - r, y - r, r * 2, r * 2);
  });
}
/** ดาวมุมมน: ขอบทองนูน หน้าเหลืองนวล */
function starPath(x, y, r) { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.56 : r; d += `${i ? 'L' : 'M'}${x + Math.cos(a) * q} ${y + Math.sin(a) * q}`; } return new Path2D(d + 'Z'); }
function star(c, x, y, r, lit = 1) {
  c.lineJoin = 'round'; if (lit) glow(c, x, y, r * 2.1, r * 2.1, AMBER, 0.75 * lit);
  const lay = (dy, q, w, col) => { const p = starPath(x, y + dy + 1, r * q); c.fillStyle = c.strokeStyle = col; c.lineWidth = w; c.stroke(p); c.fill(p); };
  lay(r * 0.12, 0.76, r * 0.4, SR(0.3)); lay(r * 0.045, 0.76, r * 0.4, '#D98C2E'); lay(0, 0.76, r * 0.38, G(c, 0, y - r, 0, y + r, '#FFE68E', '#F2B244')); lay(-r * 0.02, 0.62, r * 0.24, G(c, 0, y - r * 0.7, 0, y + r * 0.7, '#FFFBDA', [0.5, '#FFEFA0'], '#FFDC72'));
  line(c, `M${x - r * 0.16} ${y - r * 0.46} L${x - r * 0.02} ${y - r * 0.7}`, 'rgba(255,255,255,.85)', r * 0.1);
}

// ── ตู้โชว์ ──────────────────────────────────────────────────────
const GLASS_L = () => box(156, 501, 603, 271, [112, 100, 26, 26]), GLASS_R = () => box(1307, 502, 316, 276, [88, 72, 24, 24]);
/** กระจก: ฟิล์มสีบาง + แสงสะท้อนเฉียง */
function sheen(c, x, y, w, h, cuts) {
  c.fillStyle = G(c, x, y, x + w * 0.6, y + h, 'rgba(255,255,255,.3)', [0.4, 'rgba(255,240,250,.07)'], 'rgba(226,190,240,.12)'); c.fillRect(x, y, w, h);
  for (const [a, b, k, al] of cuts) P(c, `M${a} ${y} H${a + b} L${a + b - k} ${y + h * 0.62} H${a - k}Z`, G(c, 0, y, 0, y + h * 0.62, `rgba(255,255,255,${al})`, 'rgba(255,255,255,0)'));
}
/** กรอบตู้: ครีมกว้าง → ทองนูน → ร่องเข้ม แล้วให้ fn วาดในกระจก */
function frame(c, outer, gold, glass, y0, y1, fn) {
  solid(c, outer, ['#FFF6E8', '#FFEAD6', '#FBD3BE'], y0 - 13, y1 + 12, { w: 6, ink: SR, hi: 0.7 });
  under(c, gold, 0, 3, SW(0.26)); solid(c, gold, ['#FFE08A', '#F6BE58', '#E39F3E'], y0, y1, { w: 5, ink: SW, hi: 0.8, lo: 0.4 });
  c.lineWidth = 5; c.strokeStyle = '#A9642C'; c.stroke(glass); inside(c, glass, fn);
}
function shelf(c, x0, x1, y, h, b0, b1) { fall(c, b0, y + h, b1 - b0, 26, 0.3, SW); solid(c, box(x0, y, x1 - x0, h, 4), ['#FFF3DC', '#FFE0BC', '#EDBE92'], y, y + h, { w: 4, ink: SW, hi: 0.8 }); }
const strip = (c, x0, x1, y) => { const m = (x0 + x1) / 2; P(c, `M${x0} ${y} H${x1} L${x1 + 34} ${y + 122} H${x0 - 34}Z`, G(c, 0, y, 0, y + 122, 'rgba(255,240,186,.34)', 'rgba(255,240,186,0)')); glow(c, m, y + 3, (x1 - x0) * 0.72, 22, AMBER, 0.8); R(c, x0, y, x1 - x0, 7, 3.5, '#FFFDEB'); };
function leftWall(c) {   // ผนังตู้ซ้าย + ตู้ทั้งใบ
  const w = P(c, 'M117 768 V544 C119 500 160 464 300 462 H800 V792 H152 Q117 792 117 768Z', G(c, 0, 462, 0, 792, '#F39FBA', [0.16, '#FDB8CD'], [0.5, '#FFCBD8'], '#FFE2D6'));
  inside(c, w, () => { fall(c, 110, 460, 700, 34, 0.26); c.fillStyle = G(c, 117, 0, 141, 0, SR(0.2), SR(0)); c.fillRect(117, 460, 26, 340); });
}
function leftWindow(c) {
  frame(c, new Path2D('M139 766 V604 C139 522 194 479 276 479 H696 C754 479 786 516 786 572 V793 H166 Q139 793 139 766Z'), box(143, 491, 629, 291, [122, 111, 34, 34]), GLASS_L(), 491, 782, () => {
    // ผนังไม้อุ่น + ผนังข้างม่วงนม
    c.fillStyle = G(c, 156, 0, 760, 0, '#D3BBD6', [0.07, '#E9D0DC'], [0.93, '#E6CAD8'], '#C9ACCB'); c.fillRect(150, 495, 615, 280);
    c.fillStyle = G(c, 0, 501, 0, 752, '#EDBB88', [0.3, '#F7CD9C'], [0.62, '#EDB984'], '#F5C795'); c.fillRect(200, 495, 502, 262);
    for (const x of [200, 268, 336, 404, 472, 540, 608, 676, 702]) { R(c, x - 1.4, 495, 2.8, 262, 0, SW(0.2)); R(c, x + 1.4, 495, 2, 262, 0, 'rgba(255,255,255,.2)'); }
    c.fillStyle = G(c, 200, 0, 232, 0, SW(0.24), SW(0)); c.fillRect(200, 495, 32, 262); c.fillStyle = G(c, 670, 0, 702, 0, SW(0), SW(0.24)); c.fillRect(670, 495, 32, 262);
    fall(c, 150, 498, 615, 16, 0.24, SW); for (const [a, b] of [[320, 407], [467, 550], [595, 680]]) strip(c, a, b, 506);
    P(c, 'M156 778 V764 L200 750 H702 L760 764 V778Z', G(c, 0, 750, 0, 772, '#F6CFA4', '#FFEBD0')); fall(c, 200, 750, 502, 7, 0.2, SW);
    // หิ้ง + ไฟใต้หิ้ง
    shelf(c, 184, 742, 643, 15, 200, 702); for (const [a, b] of [[244, 362], [416, 500], [590, 676]]) { glow(c, (a + b) / 2, 662, (b - a) * 0.7, 20, AMBER, 0.62); R(c, a, 658.500, b - a, 5, 2.5, '#FFF7D2'); }
    // ชั้นบน
    shade(c, 300, 643, 92); line(c, 'M250 636 C236 634 236 645 220 640', '#D9657F', 6); line(c, 'M250 635 C236 633 236 643.500 220 639', '#F68FA2', 3.4);
    yarn(c, 358, 614, 31, 28.5, ['#EBD8FF', '#CDABF2', '#A57FD6'], 0.7); yarn(c, 283, 599, 53, 43, ['#FFC4C8', '#F98DA0', '#DB6480'], 0);
    shade(c, 454, 644, 62); plush(c, 454, 644, 0.99, { fur: ['#FFFAEC', '#FFEACB', '#F3CDA0'], stripes: '#F1B878' }); fish(c);
    // ชั้นล่าง
    wandBox(c); mouse(c); rings(c); beachBall(c, 681, 720, 44);
    sheen(c, 150, 495, 615, 280, [[262, 26, 118, 0.62], [226, 22, 118, 0.5], [306, 8, 118, 0.42], [706, 14, 60, 0.3]]);
    c.fillStyle = G(c, 736, 0, 760, 0, 'rgba(255,255,255,0)', 'rgba(255,255,255,.3)'); c.fillRect(736, 495, 26, 280);
  });
}
function rightWall(c) {
  const w = P(c, 'M1270 792 V462 H1552 C1606 466 1636 500 1637 548 V770 Q1637 792 1612 792Z', G(c, 0, 462, 0, 792, '#F39FBA', [0.16, '#FDB8CD'], [0.5, '#FFCBD8'], '#FFE2D6'));
  inside(c, w, () => fall(c, 1270, 460, 370, 34, 0.26));
}
function rightWindow(c) {
  frame(c, new Path2D('M1284 793 V584 C1284 520 1330 482 1396 482 H1556 C1606 482 1637 520 1637 572 V768 Q1637 793 1610 793Z'), box(1298, 493, 335, 291, [98, 82, 32, 32]), GLASS_R(), 493, 784, () => {
    c.fillStyle = G(c, 0, 502, 0, 760, '#DCC3DF', [0.5, '#E6CCDF'], '#EBCFD8'); c.fillRect(1300, 495, 330, 290);
    // ซุ้มโค้งม่วงนม + ดาวเรืองแสง
    const n = P(c, 'M1366 660 V588 C1366 540 1406 508 1457 508 C1508 508 1548 540 1548 588 V660Z', G(c, 0, 508, 0, 660, '#C9A6CF', [0.6, '#D7B7D8'], '#E0C4DC')); inside(c, n, () => { c.lineWidth = 9; c.strokeStyle = SP(0.16); c.stroke(n); });
    P(c, 'M1366 660 V588 C1366 540 1406 508 1457 508 C1508 508 1548 540 1548 588 V660', null, 'rgba(255,255,255,.5)', 2.6);
    c.fillStyle = G(c, 0, 672, 0, 762, '#EDBB88', '#F7CD9C'); c.fillRect(1338, 670, 236, 96); for (const x of [1338, 1397, 1456, 1515, 1574]) { R(c, x - 1.2, 670, 2.4, 96, 0, SW(0.2)); R(c, x + 1.2, 670, 1.8, 96, 0, 'rgba(255,255,255,.2)'); }
    glow(c, 1535, 512, 40, 13, AMBER, 0.7); R(c, 1514, 506, 42, 6, 3, '#FFFBE4');
    star(c, 1457, 557, 47, 0.9);
    P(c, 'M1300 782 V768 L1338 758 H1574 L1626 768 V782Z', G(c, 0, 758, 0, 780, '#F6CFA4', '#FFEBD0'));
    shelf(c, 1321, 1601, 658, 14, 1338, 1574); glow(c, 1457, 680, 110, 26, AMBER, 0.5);
    solid(c, box(1436, 634, 58, 24, 3), ['#FFE3B8', '#F9CB94', '#E6AE74'], 634, 658, { w: 3, ink: SW });
    shade(c, 1378, 658, 48); plush(c, 1377, 658, 0.7, { fur: ['#F5EBFF', '#DECBF6', '#BFA2E4'], ear: '#FFB6CC', neck: 'bell', legs: true });
    shade(c, 1535, 658, 50); plush(c, 1535, 658, 0.755, { fur: ['#FFFAEC', '#FFEACB', '#F3CDA0'], patch: '#FAC98C' });
    // แท่นรถไฟ
    E(c, 1464, 778, 136, 7, SW(0.2)); solid(c, box(1336, 752, 256, 26, [13, 13, 9, 9]), ['#FFF1EE', '#FBD3D3', '#EBB0B8'], 752, 778, { w: 4, hi: 0.8 }); P(c, 'M1344 762 H1584', null, 'rgba(255,255,255,.7)', 2.4);
    sheen(c, 1300, 495, 330, 290, [[1372, 22, 84, 0.6], [1408, 8, 84, 0.44], [1588, 12, 40, 0.34]]); fall(c, 1300, 498, 330, 14, 0.2, SW);
    c.fillStyle = G(c, 1600, 0, 1624, 0, 'rgba(255,248,232,0)', 'rgba(255,248,232,.6)'); c.fillRect(1600, 495, 24, 290);
  });
}

// ── ชายคา ──────────────────────────────────────────────────────
const LIP_IN = 'C300 434 245 437 206 442 C160 448 125 455 103 463 C66 476 48 494 47 520';
const downlight = (c, x, y, w = 21) => { glow(c, x, y + 3, w * 2.6, 26, AMBER, 0.85); E(c, x, y, w + 3, 9.5, '#F7B95C'); E(c, x, y + 0.5, w, 7.400, '#FFFDEC'); };
function soffits(c) {
  const l = P(c, `M806 434 H371 ${LIP_IN} C58 538 92 548 130 549 H806Z`, G(c, 40, 0, 330, 0, '#F2B4A8', [0.5, '#EC9DAF'], '#EA94AE'));
  inside(c, l, () => { fall(c, 30, 430, 780, 24, 0.24); });
  const r = P(c, 'M1170 442 H1559 C1622 443 1668 462 1671 487 C1671 502 1660 516 1636 528 L1560 540 H1170Z', G(c, 1300, 0, 1680, 0, '#EA94AE', [0.7, '#EC9DB2'], '#F4B2BC'));
  inside(c, r, () => { fall(c, 1170, 440, 520, 24, 0.24); });
}
function lights(c) { for (const [x, y, w] of [[279, 457], [474, 452], [712, 457, 18], [1385, 460], [1553, 460]]) downlight(c, x, y, w); inside(c, new Path2D('M0 440 H140 V488 C126 500 119 520 118 560 H0Z'), () => downlight(c, 119, 500, 18)); }
function canopies(c) {
  // ซ้าย: ลายลูกกวาด ชมพู-มิ้นต์-เหลือง-ครีม
  const cp = new Path2D('M660 336 H371 C320 336 280 338 247 342 C185 350 126 370 91 397 C62 420 44 450 40 488 C62 460 104 441 161 431 C240 417 340 412 441 412 H660Z');
  inside(c, cp, () => {
    const fill = (d, q) => P(c, d, G(c, 0, 336, 0, 440, ...q));
    c.fillStyle = G(c, 0, 336, 0, 412, '#FFFBF2', '#FFE9D8'); c.fillRect(30, 330, 640, 170);
    fill('M474 330 C452 350 441 380 441 420 V510 H0 V330Z', ['#FFF2BE', '#FFE08E']); fill('M376 330 C346 352 328 382 328 424 V510 H0 V330Z', ['#D8F4DC', '#ACE0BE']); fill('M268 330 C206 356 172 392 164 450 V510 H0 V330Z', ['#FFDCE6', '#FFB9CD']);
    for (const d of ['M474 330 C452 350 441 380 441 420', 'M376 330 C346 352 328 382 328 424', 'M268 330 C206 356 172 392 164 450']) { P(c, d, null, SR(0.13), 3); c.save(); c.translate(3, 0); P(c, d, null, 'rgba(255,255,255,.4)', 2.4); c.restore(); }
  });
  solid(c, cp, NONE, 336, 470, { w: 9, hi: 0.72, lo: 0.07 }); inside(c, cp, () => { fall(c, 230, 336, 430, 12, 0.18, SP); c.fillStyle = G(c, 570, 0, 640, 0, SR(0), SR(0.22)); c.fillRect(570, 330, 90, 90); });
  const lip = solid(c, `M40 488 C62 460 104 441 161 431 C240 417 340 412 441 412 H660 V434 H371 ${LIP_IN} Q40 512 40 500Z`, ['#FFFCF2', '#FFEFDC', '#F8D6BE'], 412, 512, { w: 5, hi: 0.8, lo: 0.24 });
  inside(c, lip, () => { c.fillStyle = G(c, 570, 0, 640, 0, SR(0), SR(0.2)); c.fillRect(570, 408, 90, 30); });
  // ขวา: แผ่นชมพูโค้ง
  const r = solid(c, 'M1150 378 H1585 C1642 378 1687 406 1687 448 V492 C1687 512 1662 523 1636 528 C1660 516 1671 502 1671 487 C1668 462 1622 443 1559 443 H1150Z', ['#FFDFE8', '#FFC9D7', '#FAAFC5'], 378, 500, { w: 9, hi: 0.76, lo: 0.22 });
  inside(c, r, () => { fall(c, 1150, 378, 354, 12, 0.26, SP); c.fillStyle = G(c, 1160, 0, 1224, 0, SR(0.34), SR(0)); c.fillRect(1150, 376, 80, 70); P(c, 'M1230 389 H1580 C1626 389 1662 408 1673 436', null, 'rgba(255,255,255,.55)', 4); });
}

// ── ทางเข้า ─────────────────────────────────────────────────────
const DW = 140, DT = 482, DB = 816, DS = 580;   // ครึ่งช่องประตู · ยอดโค้ง · พื้น · โคนโค้ง
const doorPath = (e, b = DB) => new Path2D(`M${OX - DW - e} ${b} V${DS} A${DW + e} ${DS - DT + e} 0 0 1 ${OX + DW + e} ${DS} V${b}Z`);
function shopInside(c) {   // ข้างในร้านที่เห็นลอดประตู: ชั้นกล่องของเล่นพาสเทล ไฟอุ่น
  inside(c, doorPath(0), () => {
    c.fillStyle = G(c, 0, DT, 0, 760, '#FFE6BC', [0.35, '#FBD2AA'], '#F6C6A2'); c.fillRect(OX - DW, DT, DW * 2, DB - DT);
    P(c, `M${OX - DW} ${DB} V776 L${OX - 74} 748 H${OX + 74} L${OX + DW} 776 V${DB}Z`, G(c, 0, 748, 0, DB, '#F6CCA6', '#FFE9D0'));
    glow(c, OX, 520, 118, 50, PEARL, 0.95);
    const gifts = [['#FFC4D2', '#FF9DB8'], ['#C6E9D0', '#97D0AE'], ['#D9C6F2', '#B89AE0'], ['#FFE6A6', '#F8C666'], ['#BFDDF4', '#92BCE4']];
    for (const [i, y] of [[0, 602], [1, 654], [2, 706]]) for (const d of [-1, 1]) {
      const x0 = d < 0 ? OX - DW : OX + 50, w = 90;
      for (let j = 0; j < 3; j++) { const q = gifts[(i * 2 + j + (d > 0 ? 3 : 0)) % 5], h = 19 + ((i + j * 2) % 3) * 6, gw = 21, gx = x0 + 6 + j * 28; R(c, gx, y - h, gw, h, 2.5, G(c, 0, y - h, 0, y, ...q)); R(c, gx + gw / 2 - 2, y - h, 4, h, 0, 'rgba(255,255,255,.6)'); R(c, gx - 1, y - h - 1, gw + 2, 5, 2, q[1]); }
      R(c, x0, y, w, 7, 2, G(c, 0, y, 0, y + 7, '#FFF0D8', '#EDBE94')); fall(c, x0, y + 7, w, 10, 0.2, SW);
    }
    for (const x of [OX - 53, OX + 48]) R(c, x, 576, 6, 180, 2, G(c, x, 0, x + 6, 0, '#FFEBD0', '#EBBB90'));
    // เคาน์เตอร์กลางร้าน + ตุ๊กตาหมีหัวแมว
    solid(c, box(OX - 112, 728, 224, 40, 6), ['#FFD3E0', '#FFB6CB', '#EE96B2'], 728, 768, { w: 4 }); solid(c, box(OX - 118, 719, 236, 12, 5), CREAM, 719, 731, { w: 3, ink: SW }); for (const d of [-1, 0, 1]) paw(c, OX + d * 72, 749, 1.5, '#FFF6EA');
    plush(c, OX, 719, 0.42, { fur: ['#FFFAEC', '#FFEACB', '#F3CDA0'], patch: '#FAC98C' });
    fall(c, OX - DW, DT, DW * 2, 46, 0.2, SW); c.fillStyle = 'rgba(255,238,220,.2)'; c.fillRect(OX - DW, DT, DW * 2, DB - DT);
  });
}
function entrance(c) {
  const w = P(c, 'M760 440 H1310 C1298 456 1286 470 1284 498 V836 H785 V498 C785 474 776 458 760 440Z', G(c, 0, 440, 0, 836, '#F59DBC', [0.12, '#FFB4CD'], [0.6, '#FFC0D5'], '#FFC9DA'));
  inside(c, w, () => {
    fall(c, 760, 440, 550, 58, 0.36); for (const [w, al] of [[14, 0.12], [8, 0.16], [4, 0.2]]) { P(c, 'M760 440 C776 458 785 474 785 498 V836', null, `rgba(255,255,255,${al})`, w); P(c, 'M1310 440 C1298 456 1286 470 1284 498 V836', null, SR(al * 0.6), w * 1.5); }
    c.save(); c.translate(0, 5); c.fillStyle = SR(0.16); c.fill(doorPath(33, 850)); c.restore();
  });
  solid(c, doorPath(30, 836), ['#FFFBF0', '#FFF0DC', '#FBD9C0'], DT - 30, 836, { w: 7, ink: SR, hi: 0.7 });
  P(c, doorPath(7), G(c, 0, DT, 0, DB, '#D89A78', '#EDBB98')); P(c, doorPath(3), '#5E9E84');
  shopInside(c);
  solid(c, box(884, 814, 294, 24, [7, 7, 5, 5]), ['#FFF8EC', '#FFE8D6', '#F2C5AC'], 814, 838, { w: 5, hi: 0.8 });
}
/** บานประตูหนึ่งข้าง (d = -1 ซ้าย / 1 ขวา) เปิดเข้าไปข้างใน u 0..1 */
const PANE = 'M17 -27 V-303 Q17 -311 26 -310 C76 -304 117 -270 117 -224 V-27 Q117 -19 109 -19 H25 Q17 -19 17 -27Z', PANE_IN = 'M25 -33 V-296 Q25 -302 32 -301 C74 -295 109 -264 109 -222 V-33 Q109 -27 103 -27 H31 Q25 -27 25 -33Z';
function doorLeaf(c, d, u) {
  const a = u * 1.24, k = Math.cos(a), s = Math.sin(a), H = DB - DT, Q = DS - DT;
  c.save(); c.translate(OX, DB); c.scale(d, 1); c.translate(DW, 0); c.transform(k, -s * 0.1, 0, 1 - 0.1 * s, 0, -s * 11); c.translate(-DW, 0);
  const slab = new Path2D(`M0 0 V${-H} A${DW} ${Q} 0 0 1 ${DW} ${-H + Q} V0Z`), pane = new Path2D(PANE), glass = new Path2D(PANE_IN), body = new Path2D(slab); body.addPath(pane);
  c.fillStyle = G(c, 0, -H, 0, 0, '#A9DDBE', [0.45, '#B9E7C8'], '#9BD3B2'); c.fill(body, 'evenodd');
  c.save(); c.clip(body, 'evenodd'); c.lineWidth = 7; c.save(); c.translate(0, 3); c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke(slab); c.restore(); c.save(); c.translate(0, -3); c.strokeStyle = SM(0.26); c.stroke(pane); c.restore(); R(c, 0, -H, 2.2, H, 0, SM(0.6)); R(c, 2.2, -H, 9, H, 0, G(c, 2, 0, 11, 0, SM(0.24), SM(0))); R(c, 0, -12, DW, 12, 0, G(c, 0, -12, 0, 0, SM(0), SM(0.24))); c.restore();
  // กรอบครีมในบาน + กระจกใส
  const rim = new Path2D(pane); rim.addPath(glass); c.fillStyle = G(c, 0, -310, 0, -20, '#FFF9EA', '#FFE4C6'); c.fill(rim, 'evenodd'); c.lineWidth = 2; c.strokeStyle = SW(0.4); c.stroke(glass);
  inside(c, glass, () => { c.fillStyle = 'rgba(255,240,222,.26)'; c.fillRect(20, -305, 95, 285); P(c, d > 0 ? 'M88 -310 H112 L40 -110 H16Z' : 'M44 -310 H16 L92 -100 H120Z', 'rgba(255,255,255,.36)'); c.lineWidth = 7; c.strokeStyle = SW(0.12); c.stroke(glass); });
  P(c, slab, `rgba(70,40,80,${0.3 * s})`);
  goldPaw(c, 31, -128, 2.55); c.restore();
}
function goldPaw(c, x, y, s) {
  paw(c, x + 1, y + 6, s * 1.06, SM(0.4)); for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2.4], [1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5]]) paw(c, x + a, y + b, s, '#C98330');
  paw(c, x, y, s, G(c, 0, -9, 0, 9, '#FFF0A8', [0.55, '#FFD468'], '#F1AE3E'));
  for (const [a, b, r] of [[-8, -2.6, 1.1], [-3.4, -7.200, 1.2], [3.4, -7.200, 1.2], [8, -2.6, 1.1]]) E(c, x + a * s - 1, y + b * s, r * s, r * s * 0.8, 'rgba(255,255,255,.62)'); E(c, x - 2 * s, y + 1.6 * s, 2.8 * s, 1.1 * s, 'rgba(255,255,255,.55)', -0.2);
}

// ── หัวแมว + ป้าย ────────────────────────────────────────────────
const HEAD = 'M640 344 C612 316 599 282 599 246 C600 216 609 192 622 172 C648 134 724 61 887 61 C1050 61 1126 134 1152 172 C1165 192 1174 216 1175 246 C1175 282 1162 316 1134 344Z';
function catHead(c) {
  const h = new Path2D(HEAD);
  under(c, h, 0, 5, SR(0.2));
  // หู
  for (const d of [-1, 1]) {
    c.save(); c.translate(887, 0); c.scale(d, 1);
    solid(c, 'M266 178 C262 122 234 46 208 18 Q196 6 182 11 C150 26 112 54 82 78Z', ['#FFDDE7', '#FFC6D5', '#FBB2C6'], 8, 176, { w: 8, hi: 0.76 });
    const e = P(c, 'M224 142 C220 108 202 62 184 45 Q177 39 169 44 C150 56 128 74 114 92Z', G(c, 0, 40, 0, 140, '#F98FAA', '#FBA9BE')); inside(c, e, () => { c.lineWidth = 7; c.strokeStyle = SR(0.17); c.translate(0, 1.5); c.stroke(e); });
    c.restore();
  }
  solid(c, h, ['#FFDCE6', '#FFC5D5', '#F9AAC0'], 61, 344, { w: 14, hi: 0.66, lo: 0.2 });
  inside(c, h, () => {
    c.fillStyle = rg(c, 850, 130, 380, [0, 'rgba(255,255,255,.34)'], [0.5, 'rgba(255,255,255,.08)'], [1, 'rgba(255,255,255,0)']); c.fillRect(590, 50, 600, 300);
    c.fillStyle = G(c, 0, 262, 0, 330, SR(0), SR(0.16)); c.fillRect(590, 262, 600, 90);
    for (const x of [768, 1005]) glow(c, x, 241, 38, 30, '255,118,150', 0.5);
  });
  E(c, 787, 114, 55, 23, 'rgba(255,255,255,.62)', -0.3); E(c, 718, 150, 11, 7, 'rgba(255,255,255,.5)', -0.7);
  // หน้า
  const ink = '#86393C';
  for (const x of [814, 961]) line(c, `M${x - 29} 206 C${x - 24} 174 ${x + 24} 174 ${x + 29} 206`, ink, 9.5);
  line(c, 'M851 240 C855 256 881 257 887.500 238 C894 257 920 256 924 240', ink, 8.5); solid(c, 'M875 219 Q887.500 213 900 219 Q902 223 897 227 L891 232 Q887.500 235 884 232 L878 227 Q873 223 875 219Z', ['#FA94A6', '#EE7089'], 216, 234, { w: 3, hi: 0.6 });
  for (const d of ['M704 206 Q735 213 762 227', 'M701 245 H757', 'M1070 206 Q1039 213 1012 227', 'M1073 245 H1017']) line(c, d, ink, 7);
}
const TAIL_TILT = 0.32;
function bow(c) {   // โบว์สองสีคาดครีม ผูกข้างหูขวา
  const dk = ['#E8688A', '#D9527A'], pk = ['#FFA8BE', '#F984A2', '#EE6A8E'];
  const all = new Path2D('M1016 118 C980 122 950 119 915 104 C906 98 905 92 908 84 L937 29 C942 20 950 19 960 21 C990 28 1016 48 1036 72 L1071 88 C1100 86 1130 90 1152 98 C1168 104 1170 114 1166 124 L1154 150 C1150 164 1148 172 1138 175 C1112 176 1080 158 1052 128Z');
  under(c, all, 2, 9, SR(0.24));
  // หางสองข้างเหมือนกัน (ผู้ใช้ 25 ธ.ค.): ข้างซ้าย = ข้างขวาพลิกรอบแกนเอียงของปม ปลายอยู่เหนือตา ไม่บังหน้า
  const pt = new Path2D('M1064 124 C1100 158 1138 192 1167 216 L1147 217 L1144 226 C1112 196 1078 162 1050 128Z'), ct = new Path2D('M1046 126 C1064 160 1084 200 1099 236 Q1101 240 1104 236 L1119 214 L1146 224 C1112 190 1082 156 1060 122Z');
  const tails = () => { solid(c, pt, pk, 124, 226, { w: 4 }); solid(c, ct, ['#FFF6D4', '#FFE9AE', '#F3CD80'], 124, 238, { w: 5, ink: SW }); };
  c.save(); c.translate(1045, 104); c.rotate(TAIL_TILT); c.scale(-1, 1); c.rotate(-TAIL_TILT); c.translate(-1045, -104); under(c, pt, -3.600, 4.800, SR(0.2)); under(c, ct, -3.600, 4.800, SR(0.22)); tails(); c.restore();
  tails();
  // ห่วงซ้าย: ในห่วง → นอกห่วง → แถบครีม
  P(c, 'M912 82 C926 72 948 74 974 84 C998 92 1016 100 1040 108 V122 C985 125 950 119 917 104 C908 98 907 90 912 82Z', G(c, 0, 74, 0, 122, ...dk)); line(c, 'M925 101 C950 113 982 117 1008 115', 'rgba(255,190,206,.35)', 3);
  const L = solid(c, 'M909 88 C907 82 910 78 912 74 L937 29 C942 20 950 19 960 21 C990 28 1018 50 1038 76 L1020 114 C1004 98 984 86 962 80 C940 74 918 76 909 88Z', pk, 20, 112, { w: 5 });
  inside(c, L, () => { const q = P(c, 'M914 70 L932 40 C966 46 1002 66 1032 96 L1020 116 C1000 94 962 70 914 70Z', G(c, 0, 44, 0, 112, '#FFF7DA', '#FFE4A4')); c.lineWidth = 2; c.strokeStyle = SW(0.16); c.stroke(q); c.fillStyle = G(c, 992, 70, 1026, 96, SR(0), SR(0.24)); c.fillRect(980, 40, 70, 90); });
  line(c, 'M910 85 C920 76 940 74 962 80 C984 86 1004 98 1020 114', 'rgba(150,24,70,.4)', 2.2);
  // ห่วงขวา
  P(c, 'M1052 124 C1082 118 1112 134 1134 152 C1146 162 1146 172 1138 175 C1112 177 1078 158 1050 128Z', G(c, 0, 120, 0, 176, ...dk)); line(c, 'M1072 143 C1092 159 1112 168 1132 169', 'rgba(255,190,206,.35)', 3);
  const Rr = solid(c, 'M1068 89 C1100 86 1130 90 1152 98 C1168 104 1170 114 1166 124 L1154 150 C1150 162 1148 171 1140 174 C1146 164 1142 156 1132 148 C1110 132 1084 121 1054 123Z', pk, 88, 172, { w: 5 });
  inside(c, Rr, () => { const q = P(c, 'M1064 100 C1100 98 1136 112 1160 138 L1150 160 C1128 132 1094 114 1056 116Z', G(c, 0, 100, 0, 156, '#FFF7DA', '#FFE4A4')); c.lineWidth = 2; c.strokeStyle = SW(0.16); c.stroke(q); c.fillStyle = G(c, 1062, 0, 1092, 0, SR(0.26), SR(0)); c.fillRect(1050, 80, 44, 60); });
  line(c, 'M1058 123 C1084 121 1110 132 1132 148 C1141 155 1146 163 1141 172', '#C04A72', 3.4);
  // ปม
  c.save(); c.translate(1045, 102); c.rotate(0.36); R(c, -20, -25, 42, 56, 13, SR(0.28)); solid(c, box(-21, -28, 42, 56, 13), ['#FFF9DC', '#FFE8AC', '#F5CC7C'], -28, 28, { w: 6, ink: SW, hi: 0.8 }); line(c, 'M-8 -14 Q-10 0 -7 14', SW(0.16), 3); line(c, 'M7 -14 Q9 0 6 14', SW(0.16), 3); c.restore();
}
function sign(c, name) {
  R(c, 604, 318, 580, 133, 66, SR(0.3)); solid(c, box(600, 312, 588, 134, 67), ['#FFF0B6', '#FFD98A', '#EDAF56'], 312, 446, { w: 7, ink: SW, hi: 0.85, lo: 0.34 });
  R(c, 616, 326, 556, 106, 53, '#DFA052'); const p = P(c, box(618, 329, 552, 101, 50.5), G(c, 0, 329, 0, 430, '#FFFAEC', '#FFEED2')); inside(c, p, () => fall(c, 616, 328, 556, 11, 0.16, SW));
  for (const x of [668, 1120]) { paw(c, x + 1, 389, 2.1, 'rgba(255,255,255,.9)'); paw(c, x, 387, 2.1, G(c, 0, -9, 0, 9, '#FFAEC2', '#F786A2')); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 60px Mali, sans-serif'; c.lineJoin = 'round'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 9; c.strokeText(name, 896, 388.500, 380); c.fillStyle = G(c, 0, 354, 0, 418, '#CC4F69', '#AE3853'); c.fillText(name, 896, 388.500, 380);
}
function paws(c) {
  for (const x of [709, 1064]) {
    E(c, x, 313, 56, 30, SR(0.24)); const p = solid(c, `M${x - 55} 308 C${x - 56} 284 ${x - 30} 268 ${x} 268 C${x + 30} 268 ${x + 56} 284 ${x + 55} 308 C${x + 55} 326 ${x + 40} 336 ${x + 26} 336 C${x + 20} 341 ${x - 20} 341 ${x - 26} 336 C${x - 40} 336 ${x - 55} 326 ${x - 55} 308Z`, ['#FFEDF2', '#FFDAE4', '#F9B8CA'], 268, 340, { w: 8, hi: 0.8, lo: 0.24 });
    inside(c, p, () => E(c, x - 14, 283, 20, 7, 'rgba(255,255,255,.6)', -0.2)); inside(c, p, () => { for (const d of [-1, 1]) line(c, `M${x + d * 19} 342 Q${x + d * 17} 326 ${x + d * 20} 315`, SR(0.32), 4); });
  }
}

// ── ของหน้าร้าน ──────────────────────────────────────────────────
function planter(c) {
  E(c, 1240, 837, 56, 6, SR(0.26));
  const p = solid(c, 'M1194 770 H1286 V826 Q1286 835 1277 835 H1203 Q1194 835 1194 826Z', CREAM, 770, 835, { w: 6, ink: SR, hi: 0.5 });
  inside(c, p, () => { P(c, 'M1190 766 H1290 V784 C1284 794 1272 794 1266 786 C1260 796 1244 796 1238 786 C1232 796 1218 796 1212 786 C1206 794 1196 794 1190 784Z', G(c, 0, 770, 0, 794, '#A9DDBE', '#CDF0D8')); fall(c, 1190, 770, 100, 12, 0.3, SM); });
  // พุ่ม: ก้อนใบเล็กซ้อนกัน ไล่มืด → สว่าง
  const tuft = (x, y, r, hi, lo) => { const d = new Path2D(); d.moveTo(x + r, y); const n = 9; for (let i = 1; i <= n; i++) { const a = (i / n) * TAU, m = ((i - 0.5) / n) * TAU; d.quadraticCurveTo(x + Math.cos(m) * r * 1.28, y + Math.sin(m) * r * 1.2, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.92); } c.fillStyle = G(c, 0, y - r, 0, y + r, hi, lo); c.fill(d); };
  for (const [x, y, r] of [[1206, 758, 21], [1240, 764, 24], [1274, 758, 21], [1222, 736, 23], [1260, 736, 23], [1240, 728, 18]]) tuft(x, y + 3, r, '#6FA850', '#4F8A44');
  for (const [x, y, r] of [[1202, 756, 16], [1226, 762, 17], [1254, 762, 17], [1279, 756, 16], [1216, 738, 17], [1264, 738, 17], [1240, 744, 18], [1240, 724, 16]]) tuft(x, y, r, '#A5D37A', '#6FAF57');
  for (const [x, y, r] of [[1204, 751, 9], [1236, 737, 10], [1262, 731, 9], [1238, 717, 9], [1277, 751, 8], [1216, 732, 8]]) tuft(x, y, r, '#CBEA9C', '#96CB70');
  for (const [x, y] of [[1220, 749], [1251, 731], [1260, 758]]) { E(c, x + 1, y + 3, 11, 9, 'rgba(48,96,50,.3)'); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * TAU) / 5; E(c, x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, 4.4, i % 2 ? '#FFF1E6' : '#FFFBF4', a); } E(c, x, y, 3.6, 3.6, '#FFC76A'); }
}
function standFoot(c) { E(c, 832, 838, 38, 5, SR(0.26)); R(c, 828.500, 770, 7, 46, 3, G(c, 828, 0, 836, 0, '#FFF4E0', '#E3B088')); solid(c, box(802, 811, 60, 25, 6), CREAM, 811, 836, { w: 5, ink: SW, hi: 0.8 }); }
const wallStars = (c) => { star(c, 832, 530, 37, 1); star(c, 1234, 530, 37, 1); };

// ── ทั้งหลัง (ภาพนิ่ง) ─────────────────────────────────────────
/** ชิ้นส่วนเรียงจากหลังมาหน้า — world.js ทยอยวาดรอไว้ทีละชิ้นก่อนร้านเข้าจอ */
export const TOY_PARTS = [base, plinths, present, soffits, leftWall, rightWall, lights, leftWindow, rightWindow, entrance, wallStars, canopies, catHead, bow, (c, p) => { sign(c, p.name); paws(c); }, standFoot, planter]
  .map((fn) => (c, p) => { c.save(); place(c, p); c.lineCap = c.lineJoin = 'round'; fn(c, p); c.restore(); });
export function drawToy(c, p) { for (const part of TOY_PARTS) part(c, p); }

// ── ของที่ขยับ ─────────────────────────────────────────────────
const door = { u: 0, v: 0, until: 0 };
/** เปิดประตูบานคู่ค้างไว้อีก ms มิลลิวินาที */
export function openToyDoor(ms = 120) { door.until = Math.max(door.until, performance.now() + ms); }
export const toyDoor = () => door.u;
let last = 0;
const DAY = 'toy:', DARK = 'toyN:', ICON = 'toyI:';   // ชุดภาพ: ถนน / กลางคืน / ไอคอนบนแผนที่

/** รถไฟของเล่น: ตัวรถ (0,0 = หน้าสุดของหัวรถ/ระดับราง) ยาว 212 */
const WHEELS = [[28, -13, 13, '#FFD98A', '#E9A95A'], [66, -13, 13, '#FFD98A', '#E9A95A'], [105, -8.5, 8.5, '#9ED8BE', '#6DB596'], [132, -8.5, 8.5, '#9ED8BE', '#6DB596'], [167, -8.5, 8.5, '#FBA7BC', '#E27F9C'], [195, -8.5, 8.5, '#FBA7BC', '#E27F9C']];
function trainBody(c) {
  E(c, 106, 1, 110, 4, SW(0.3)); R(c, 78, -13, 84, 5, 2, '#DDA45E');
  solid(c, 'M-1 -10 Q-1 -20 9 -20 H22 V-4 H5 Q-1 -4 -1 -10Z', ['#FF9FB4', '#EE7A98'], -20, -4, { w: 3 });
  solid(c, 'M18 -58 Q15 -61 17 -63 H36 Q38 -61 35 -58 L33 -42 H20Z', GOLD, -63, -42, { w: 3, ink: SW });
  solid(c, box(6, -46, 48, 33, [14, 4, 4, 10]), ['#FFD6EC', '#F6B0D8', '#DE8CBE'], -46, -13, { w: 4, hi: 0.8 }); E(c, 11, -30, 6.5, 13.5, '#7FA9CE'); E(c, 10.5, -30, 5, 12, '#CFE8F8');
  solid(c, box(45, -61, 39, 48, 4), ['#D9D0FA', '#C3B4F0', '#EFA9D6'], -61, -13, { w: 4, hi: 0.6 }); R(c, 55, -53, 19, 17, 3.5, '#8E7CC8'); R(c, 56.5, -51.500, 16, 14, 2.5, '#CFF0D6'); solid(c, box(40, -70, 48, 13, 6), ['#FFB4C8', '#F78FAC', '#DF6C90'], -70, -57, { w: 4, hi: 0.8 });
  // ตู้สอง-สาม
  solid(c, box(92, -44, 54, 37, 4), ['#FFE6A8', '#FBCF86', '#F2BC6E'], -44, -20, { w: 3, ink: SW }); solid(c, box(92, -26, 54, 19, [0, 0, 5, 5]), ['#BDEACF', '#92D0AE', '#6EB492'], -26, -7, { w: 3, ink: SM }); R(c, 102, -40, 34, 11, 3, '#FFEFF2'); R(c, 118, -40, 2.4, 11, 0, '#F2BC6E'); solid(c, box(89, -53, 60, 11, 5), YEL, -53, -42, { w: 3.4, ink: SW, hi: 0.8 });
  solid(c, box(155, -36, 55, 29, 4), ['#FFC2DA', '#F79FC2', '#E27FA8'], -36, -7, { w: 3 }); R(c, 164, -32, 36, 10, 3, '#E9E2FA'); R(c, 181, -32, 2.4, 10, 0, '#F79FC2'); solid(c, box(152, -45, 60, 11, 5), YEL, -45, -34, { w: 3.4, ink: SW, hi: 0.8 });
  for (const [x, y, r, a, b] of WHEELS) { E(c, x, y + 0.6, r + 0.8, r + 0.8, SW(0.34)); E(c, x, y, r, r, G(c, 0, y - r, 0, y + r, a, b)); E(c, x, y, r * 0.62, r * 0.62, b); E(c, x, y - 0.4, r * 0.5, r * 0.5, '#FFF3E0'); }
}
const TRAIN = (t) => Math.sin(t * 0.006) * 17;
/** รถไฟวิ่งไป-กลับบนแท่น ล้อหมุนตามระยะ ควันปุยจากปล่อง (อยู่หลังกระจกตู้ขวา) */
function moving(c, t, ns) {
  const dx = TRAIN(t), x0 = 1358 + dx, y0 = 757;
  c.save(); c.clip(GLASS_R());
  for (let i = 0; i < 3; i++) { const u = (t * 0.007 + i / 3) % 1, A = c.globalAlpha; c.globalAlpha = A * Math.min(1, u * 5) * (1 - u) * 0.8; E(c, x0 + 27 + u * 14 + Math.sin(u * 6 + i) * 3, y0 - 66 - u * 21, 3 + u * 6, 2.600 + u * 5, '#FFFFFF'); c.globalAlpha = A; }
  c.translate(x0, y0); cached(c, ns + 'train', -8, -76, 228, 84, trainBody);
  for (const [x, y, r, , b] of WHEELS) { const a = dx / r; for (const q of [0, Math.PI]) E(c, x + Math.cos(a + q) * r * 0.78, y + Math.sin(a + q) * r * 0.78, r * 0.12 + 0.5, r * 0.12 + 0.5, b === '#E9A95A' ? '#B97732' : b === '#6DB596' ? '#3F8468' : '#B9506F'); }
  c.restore();
}
/** ลูกโป่งหนึ่งใบ (กลางใบ = 0,0) */
function balloon(c, r, [hi, mid, lo]) {
  P(c, `M-6 ${r + 10} Q0 ${r + 3} 6 ${r + 10} Q0 ${r + 14} -6 ${r + 10}Z`, lo);
  const p = P(c, `M0 ${-r} C${r * 0.6} ${-r} ${r} ${-r * 0.56} ${r} 0 C${r} ${r * 0.6} ${r * 0.4} ${r * 0.94} 3 ${r + 6} H-3 C${-r * 0.4} ${r * 0.94} ${-r} ${r * 0.6} ${-r} 0 C${-r} ${-r * 0.56} ${-r * 0.6} ${-r} 0 ${-r}Z`, rg(c, -r * 0.3, -r * 0.4, r * 1.7, [0, hi], [0.5, mid], [1, lo]));
  inside(c, p, () => { c.lineWidth = 5; c.save(); c.translate(-2, -2.4); c.strokeStyle = 'rgba(255,255,255,.34)'; P(c, `M${r * 0.94} ${r * 0.2} C${r * 0.8} ${r * 0.7} ${r * 0.4} ${r * 0.94} 0 ${r}`, null, 'rgba(255,255,255,.3)', 4); c.restore(); });
  E(c, -r * 0.4, -r * 0.46, r * 0.25, r * 0.17, 'rgba(255,255,255,.85)', -0.7); E(c, -r * 0.62, -r * 0.1, r * 0.07, r * 0.1, 'rgba(255,255,255,.6)', 0.2);
}
const BALLOONS = [['y', 857, 676, 32, ['#FFF6C4', '#FFE08A', '#F0BA56']], ['p', 837, 620, 37, ['#FFC6D4', '#FB94AC', '#E06A8A']], ['b', 803, 666, 35, ['#DDF1FC', '#ABD5F0', '#7DB0DA']]];
function balloons(c, t, ns) {
  const at = BALLOONS.map(([k, x, y, r, q], i) => [k, x + Math.sin(t * 0.022 + i * 2.1) * 5, y + Math.sin(t * 0.031 + i * 1.7) * 3.4, r, q]);
  for (const [, x, y, r] of at) line(c, `M832 764 Q${832 + (x - 832) * 0.36} ${(y + r + 766) / 2} ${x} ${y + r + 11}`, '#C98C98', 2.6);
  for (const [k, x, y, r, q] of at) { c.save(); c.translate(x, y); cached(c, ns + 'bal' + k, -r - 4, -r - 4, r * 2 + 8, r * 2 + 22, (g) => balloon(g, r, q)); c.restore(); }
  c.save(); c.translate(832, 764); cached(c, ns + 'balbow', -42, -28, 84, 80, (g) => ribbon(g, 0, 0, 1.55)); c.restore();
}
function doors(c, u, ns) {
  c.save(); c.clip(doorPath(0));
  if (u < 0.001) cached(c, ns + 'shut', OX - DW, DT, DW * 2, DB - DT, (g) => { doorLeaf(g, -1, 0); doorLeaf(g, 1, 0); });
  else { doorLeaf(c, -1, u); doorLeaf(c, 1, u); }
  c.restore();
}
/** บานประตู ลูกโป่งไหว รถไฟในตู้ · still = ภาพในแผนที่ (ประตูปิด) */
export function drawToyLive(c, p, t, still = false) {
  if (!still) {
    const now = performance.now(), dt = Math.min(50, now - last) / 16.7, want = now < door.until ? 1 : 0; last = now;
    door.v += ((want - door.u) * (want ? 0.055 : 0.038) - door.v * 0.3) * dt; door.u += door.v * dt;
    if (!want && door.u < 0.002 && Math.abs(door.v) < 0.002) door.u = door.v = 0;
  }
  const ns = still ? ICON : DAY;
  c.save(); place(c, p); c.lineCap = c.lineJoin = 'round';
  moving(c, t, ns); doors(c, still ? 0 : door.u, ns); balloons(c, t, ns);
  c.restore();
}

// ── กลางคืน ────────────────────────────────────────────────────
/** กลางคืน (เรียกหลังม่านแสงใน town-daylight.js): ตู้โชว์สองฝั่งกับประตูสว่างจากข้างใน · a = มืดแค่ไหน 0..1 */
export function drawToyNight(c, p, a, t) {
  const k = c.getTransform().a, dx = Math.floor(80 * k), dy = Math.floor(190 * k), h = 126;   // มุมภาพห่างจากภาพกลางวันเป็นพิกเซลเต็ม = คมเท่าเดิม
  c.save(); c.globalAlpha = 0.76 * a;
  cached(c, 'shop:toy:lit', p.x - 40 + dx / k, GY - p.h - 10 + dy / k, p.w - 60, h, (g) => {
    const day = cachedImage('shop:toy', k);
    g.save(); place(g, p); const lit = GLASS_L(); lit.addPath(GLASS_R()); g.clip(lit);
    if (day) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(day, -dx, -dy); } else { leftWindow(g); rightWindow(g); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'soft-light'; g.fillStyle = '#FFDDA6'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
  });
  place(c, p); c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 0.76 * a; moving(c, t, DAY);
  c.globalAlpha = 0.8 * a; cached(c, DARK + 'in', OX - DW, DT, DW * 2, DB - DT, (g) => shopInside(g)); c.globalAlpha = 0.62 * a; doors(c, door.u, DAY);
  c.restore();
}
