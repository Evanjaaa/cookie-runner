// src/town/town-restaurant.js
// ─────────────────────────────────────────────────────────────
// ร้านอาหารเหมียว (ผู้ใช้ 25 ธ.ค. 2026 ตามภาพ "คาเฟ่หลังคาหูแมวยักษ์สีชมพู") แทนบ้านนิทานหลังคากระเบื้องหลังเดิม — ระบบร้านไม่เปลี่ยน
//   หลังคาชมพูทรงหูแมวยักษ์สองฝั่ง ปลายหู = ปล่องควันในตัว · ชายคาโค้งชั้นล่าง + ไฟดาวน์ไลต์ · ประตูมิ้นต์บานคู่มือจับอุ้งเท้าทอง
//   ตู้โชว์ซ้าย = เบเกอรี (cafe/window-food.js) · ตู้โชว์ขวา = จานหลัก (cafe/food-art.js) + เครื่องดื่ม · ช่องรับอาหารมีกระดิ่ง
// ไม่มีเส้นขอบตัด ใช้แสงเงาไล่สีกับขอบนูน
// พิกัดในไฟล์นี้ = พิกเซลของภาพแบบ (1774 × 887) ย่อด้วย RESTO.k ตอนวาด · กลางประตู = OX · พื้นถนน = OY
//   ภาพนิ่งถูกแคชโดย world.js (ทยอยวาดทีละชิ้นจาก RESTAURANT_PARTS) · ของที่ขยับ (บานประตู ควัน) อยู่ใน drawRestaurantLive
// ที่ยืนบนหลังคา (layout.js) และไฟกลางคืน (town-daylight.js) ใช้พิกัดชุดเดียวกันผ่าน RESTO
// ─────────────────────────────────────────────────────────────
import { GY, RESTO } from './layout.js';
import { cached, cachedImage } from './world.js';
import { TAU, G, P, E, R, inside, paw, catShape } from './cafe/parts.js';
import { drawDish } from './cafe/food-art.js';
import { solid, box } from './town-upgrade.js';
import { feather } from './sala-bridge.js';
import { flow, mir, twin, ribbon } from './flow.js';
import * as food from './cafe/window-food.js';

const { k: K, ox: OX, oy: OY } = RESTO;
const place = (c, p) => { c.translate(p.door, GY); c.scale(K, K); c.translate(-OX, -OY); };
const rg = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, r * 0.02, x, y, r); s.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const SR = (a) => `rgba(150,34,58,${a})`;    // เงาชมพู (หลังคา ชายคา)
const SW = (a) => `rgba(140,66,24,${a})`;    // เงาไม้ (กรอบ ไม้กระดาน ผนังครีม)
const SM = (a) => `rgba(26,92,62,${a})`;     // เงามิ้นต์ (ประตู กระเบื้อง)
const LT = (a) => `rgba(255,236,226,${a})`;
const WOOD = ['#F8BE7C', '#EBA55F', '#D2843F'], CREAM = ['#FFF6E4', '#FFEAD0', '#F6D0A8'], ROOF = ['#FFBDB6', '#FCA09D', '#F28886'], DEEP = ['#DB6B69', '#C45356'];
const AMBER = '255,214,128';
const glow = (c, x, y, rx, ry, col, a = 1) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(1, ry / rx); c.fillStyle = rg(c, 0, 0, rx, [0, `rgba(${col},1)`], [0.4, `rgba(${col},.42)`], [1, `rgba(${col},0)`]); c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); };
const fall = (c, x, y, w, h, a, ink = SW) => { c.fillStyle = G(c, 0, y, 0, y + h, ink(a), ink(0)); c.fillRect(x, y, w, h); };
const line = (c, d, col, w) => { c.lineCap = c.lineJoin = 'round'; P(c, d, null, col, w); };

// ── รูปทรงหลัก ────────────────────────────────────────────────
const MID = 886, CM = 867;   // กลางหลังคา · กลางชายคา
const { rise: RISE, foot: FOOT } = RESTO, hi = (y) => FOOT - (FOOT - y) * RISE, high = (pts) => pts.map(([x, y]) => [x, hi(y)]);   // หลังคาสูงกว่าภาพแบบ RISE เท่า (ผู้ใช้ 25 ธ.ค.) ยืดจากปลายปีกขึ้นไป
const TIP = hi(117) - 117;   // ปลายหูเลื่อนขึ้นจากภาพแบบกี่พิกเซล
const EAR = high([[69, 428], [54, 420], [45, 405], [43, 385], [51, 358], [76, 312], [105, 259], [133, 212], [165, 171], [197, 139], [230, 117]]);
const SLOPE = high([[284, 117], [314, 135], [350, 165], [386, 196], [428, 222], [474, 242], [528, 254], [600, 259], [700, 258], [800, 255.500], [MID, 255]]);
const UNDER = high([[69, 428], [74, 410], [94, 394], [119, 381], [172, 362], [243, 344], [332, 326], [421, 313], [510, 306], [600, 301], [740, 297], [MID, 296]]);
const FACE = high([[55, 420], [62, 406], [82, 392], [119, 373], [208, 350], [332, 317], [457, 299], [563, 290], [700, 284], [MID, 282]]);
const top = () => flow(EAR) + ` L${SLOPE[0]} ` + flow(SLOPE, 'L') + flow(twin(SLOPE, MID).slice(1), ' L') + ' L' + twin(EAR, MID)[0] + flow(twin(EAR, MID), ' L');
const ROOF_ALL = () => new Path2D(top() + flow(mir(UNDER, MID), ' L') + flow([...UNDER].reverse(), ' L') + 'Z');
const ROOF_FACE = () => new Path2D(top() + flow(mir(FACE, MID), ' L') + flow([...FACE].reverse(), ' L') + 'Z');
const EDGE = [[113, 434], [112, 410], [119, 396], [137, 380], [172, 370], [226, 364], [297, 361.500], [420, 361]], LIP = [[128, 435], [131, 424], [143, 411], [166, 401], [204, 394.500], [262, 390.500], [350, 389]], INNER = [[151, 435], [152, 424], [165, 414], [186, 409], [222, 406.500], [300, 406]];
const canopyPath = (bot) => new Path2D(flow(EDGE) + ` L${CM * 2 - 420} 361` + flow(twin(EDGE, CM), ' L') + flow(mir(bot, CM), ' L') + flow([...bot].reverse(), ' L') + 'Z');

// ── พื้น + ผนัง ─────────────────────────────────────────────────
function base(c) {
  solid(c, 'M66 770 C50 774 34 784 34 796 V806 Q34 817 47 817 H1723 Q1736 817 1736 806 V796 C1736 784 1720 774 1704 770Z', ['#D79A90', '#C58780', '#AE6E6C'], 770, 817, { w: 5, ink: SR, hi: 0 });
  const t = P(c, 'M66 768 C48 773 36 781 36 789 C36 795 42 798 52 798 H1718 C1728 798 1734 795 1734 789 C1734 781 1722 773 1704 768Z', G(c, 0, 768, 0, 798, '#F6CDBB', '#FFDFD2')); inside(c, t, () => { R(c, 34, 794.500, 1702, 3.500, 0, 'rgba(255,255,255,.7)'); fall(c, 60, 780, 1640, 12, 0.34, SR); });
}
/** ไม้กระดานตั้ง */
function planks(c, d, x0, x1, y0, y1, seams, cols = WOOD) {
  const p = P(c, d, G(c, x0, 0, x1, 0, cols[2], [0.16, cols[1]], [0.45, cols[0]], [0.8, cols[1]], cols[2]));
  inside(c, p, () => { for (const x of seams) { R(c, x - 1.300, y0, 2.600, y1 - y0, 0, SW(0.5)); R(c, x + 1.500, y0, 1.800, y1 - y0, 0, 'rgba(255,236,196,.42)'); } for (let i = 0; i < (x1 - x0) / 6; i++) { const x = x0 + 3 + i * 6 + Math.sin(i * 7.3) * 2; R(c, x, y0 + ((i * 53) % 60), 1, y1 - y0 - ((i * 37) % 90), 0, SW(0.07)); } });
  return p;
}
function walls(c) {
  // ผนังชั้นบนใต้หลังคา + แผงไม้หลังป้าย
  const up = P(c, `M90 440 V${hi(380)} L330 ${hi(316)} L600 ${hi(296)} H1172 L1442 ${hi(316)} L1690 ${hi(380)} V440Z`, G(c, 0, hi(296), 0, 440, '#F9DDBB', '#FFEFDA'));
  inside(c, up, () => { feather(c, flow(UNDER) + flow(twin(UNDER, MID).slice(1), ' L'), SW, 0.62, 66, 12); });
  for (const x of [558, 1132]) { R(c, x - 3, 244, 88, 126, 0, SW(0.26)); planks(c, `M${x} 244 H${x + 82} V366 H${x}Z`, x - 40, x + 122, 244, 366, [x + 25, x + 48, x + 71]); fall(c, x, hi(292), 82, 34, 0.5); }
  // เสาไม้ซ้ายสุด (มุมมน)
  const L = planks(c, 'M69 400 H152 V783 H96 C80 783 69 779 69 772Z', 66, 158, 400, 784, [80, 95, 117, 146]); inside(c, L, () => { fall(c, 60, 420, 100, 60, 0.5); c.fillStyle = G(c, 0, 730, 0, 784, SW(0), SW(0.26)); c.fillRect(60, 730, 100, 54); });
  // ผนังครีมชั้นล่าง
  const w = P(c, 'M152 400 H1593 V784 H152Z', G(c, 0, 400, 0, 784, '#FCDDB8', [0.2, '#FFEBD1'], [0.8, '#FFE9CD'], '#F8D6AE'));
  inside(c, w, () => { fall(c, 150, 404, 1450, 46, 0.42); for (const x of [660, 1098]) { R(c, x - 1.600, 400, 3.200, 384, 0, SW(0.26)); R(c, x + 1.600, 400, 2, 384, 0, 'rgba(255,255,255,.55)'); } });
  // ปีกขวา (มุมมน) + ช่องรับอาหาร
  const r = P(c, 'M1591 372 H1690 C1695 372 1697 376 1697 384 V770 C1697 779 1690 784 1680 784 H1591Z', G(c, 1591, 0, 1697, 0, '#F6D2A8', [0.1, '#FFEBD1'], [0.72, '#FFE6C8'], '#EFC190'));
  inside(c, r, () => { feather(c, flow(twin(UNDER, MID)), SW, 0.6, 60, 12); c.fillStyle = G(c, 1591, 0, 1604, 0, SW(0.3), SW(0)); c.fillRect(1591, 400, 14, 384); P(c, 'M1590 436 H1622 C1622 452 1606 462 1590 464Z', SW(0.16)); });
}
function tiles(c) {
  for (const [a, b] of [[152, 660], [1098, 1593]]) {
    R(c, a, 735, b - a, 4, 0, SW(0.3)); const p = P(c, `M${a} 738 H${b} V784 H${a}Z`, G(c, 0, 738, 0, 784, '#A9D6A4', '#96C896'));
    inside(c, p, () => { const n = Math.round((b - a) / 30), w = (b - a) / n; for (let i = 0; i < n; i++) { const x = a + i * w; P(c, box(x + 1.400, 740, w - 2.800, 42, 2), G(c, 0, 740, 0, 782, ['#B7E0B0', '#AEDAAA', '#BCE2B6'][i % 3], ['#97CB97', '#92C693', '#9DCF9B'][i % 3])); R(c, x + 3, 741, w - 6, 2, 1, 'rgba(255,255,255,.4)'); } for (let i = 0; i <= n; i++) R(c, a + i * w - 1.200, 738, 2.400, 46, 0, '#E4F1D4'); fall(c, a, 738, b - a, 14, 0.4, SM); });
  }
}

// ── ตู้โชว์ ─────────────────────────────────────────────────────
const GLASS_L = () => box(185, 453, 445, 258, 55), GLASS_R = () => box(1125, 455, 442, 256, 55);
function showcase(c, x0, x1, y0, y1, glass, shelf, fill) {
  // กรอบไม้นูน + ขอบสว่างบนผนัง
  const fr = box(x0, y0, x1 - x0, y1 - y0, 70); c.save(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,252,240,.8)'; c.stroke(fr); c.translate(0, 6); c.fillStyle = SW(0.24); c.fill(fr); c.restore();
  solid(c, fr, WOOD, y0, y1, { w: 7, ink: SW, hi: 0.66, lo: 0.34 }); const g = glass();
  c.save(); c.lineWidth = 9; c.strokeStyle = '#A9612C'; c.stroke(g); c.restore(); feather(c, g, SW, 0.35, 22, 6);
  c.fillStyle = G(c, 0, y0, 0, y1, '#DDB48B', [0.45, '#CB9C78'], '#BB8A6B'); c.fill(g);
  const a = x0 + 16, b = x1 - 16, w = b - a, mx = a + w * 0.72;
  inside(c, g, () => {
    // ในร้าน (เบลอ ๆ): ชั้นโถ + ช่องส่งอาหาร + โคม
    R(c, a + 10, y0 + 80, w * 0.56, 78, 8, 'rgba(150,96,66,.2)'); R(c, a + 60, y0 + 74, w * 0.46, 6, 3, 'rgba(255,222,176,.26)'); for (let i = 0; i < 3; i++) R(c, a + w * 0.43 + i * 24, y0 + 54, 17, 21, 4, 'rgba(255,228,188,.34)');
    R(c, mx - 48, y0 + 44, 120, 130, 24, 'rgba(160,102,68,.26)'); R(c, mx - 38, y0 + 54, 100, 120, 18, 'rgba(255,214,150,.3)'); glow(c, mx, y0 + 50, 88, 56, '255,216,142', 0.75); E(c, mx, y0 + 21, 12, 3.500, '#FFF3CC');
    // ชั้นวาง
    for (const [y, h, s] of [[shelf, 17, 1], [y1 - 26, 30, 0]]) { fall(c, a, y + h, w, 30, 0.42); R(c, a, y, w, h, s ? 3 : 0, G(c, 0, y, 0, y + h, '#F9C587', [0.3, '#EAA763'], '#C97F40')); R(c, a, y, w, 4.500, 2, 'rgba(255,238,204,.7)'); }
    fill();
    // เงาขอบใน + เงาสะท้อนกระจก
    feather(c, g, SW, 0.6, 26, 8);
    for (const [x, q, al] of [[a + 80, 44, 0.24], [a + 144, 13, 0.24], [a + w - 74, 28, 0.2], [a + w + 24, 16, 0.13]]) { const d = y1 - y0, s = 0.7; P(c, `M${x} ${y0} H${x + q} L${x + q - d * s} ${y1} H${x - d * s}Z`, G(c, 0, y0, 0, y1, `rgba(255,255,255,${al * 1.5})`, [0.6, `rgba(255,255,255,${al * 0.7})`], 'rgba(255,255,255,.04)')); }
  });
}
const dish = (c, id, x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); drawDish(c, id, 0); c.restore(); };
/** ตู้ซ้าย = ของในร้านนี้ (ผู้ใช้ 25 ธ.ค.: ให้เหมือนร้านหลังก่อน): ของกินเล่น + อาหารแมวเด็กที่แลกได้ */
const leftCase = (c) => showcase(c, 169, 644, 436, 725, GLASS_L, 589, () => {
  ['taiyaki', 'pancake', 'cake', 'mochi', 'fries'].forEach((id, i) => { const x = 233 + i * 87.500; glow(c, x, 590, 46, 7, '110,56,30', 0.4); dish(c, id, x, 591, 0.42); });
  ['bowl', 'pink', 'salmon', 'violet', 'fish', 'cubes'].forEach((id, i) => food.kittenFood(c, id, 228 + i * 72, 700, 2.700));
});
const rightCase = (c) => showcase(c, 1111, 1585, 437, 725, GLASS_R, 589, () => {
  ['omurice', 'salmon', 'steak', 'ebi'].forEach((id, i) => { glow(c, 1190 + i * 108, 590, 56, 7, '110,56,30', 0.4); dish(c, id, 1190 + i * 108, 591, 0.545); });
  food.strawberryMilk(c, 1184, 700); food.blueSoda(c, 1267, 700); food.catLatte(c, 1350, 700); food.berrySmoothie(c, 1436, 700); food.lemonSoda(c, 1517, 700);
});

// ── ช่องรับอาหาร + กระดิ่ง ──────────────────────────────────────
const NICHE = () => new Path2D('M1612 660 V534 C1612 510 1626 498 1647.500 498 C1669 498 1683 510 1683 534 V660Z');
function niche(c) {
  P(c, 'M1601 660 V534 C1601 504 1620 487 1647.500 487 C1675 487 1694 504 1694 534 V660Z', SW(0.2)); solid(c, 'M1603 660 V534 C1603 506 1621 489 1647.500 489 C1674 489 1692 506 1692 534 V660Z', WOOD, 489, 680, { w: 6, ink: SW, hi: 0.7 });
  const n = P(c, NICHE(), G(c, 0, 498, 0, 660, '#C98548', [0.4, '#E3A462'], '#C78346'));
  inside(c, n, () => { for (let i = 0; i < 6; i++) R(c, 1616 + i * 12, 498, 1.200, 160, 0, SW(0.12)); feather(c, NICHE(), SW, 0.8, 24, 8); glow(c, 1647, 520, 44, 60, '255,214,132', 0.8); });
  // กระดิ่งทอง
  E(c, 1647, 657, 38, 5, SW(0.4)); solid(c, box(1616, 645, 62, 11, 5), ['#A06A3E', '#7C4A28', '#5E3418'], 645, 656, { w: 2.400, hi: 0.34, ink: SW }); solid(c, box(1620, 639, 54, 8, 4), ['#FFE28E', '#E2A63A'], 639, 647, { w: 2, ink: SW });
  solid(c, 'M1621 641 C1621 625 1632 615 1647 615 C1662 615 1673 625 1673 641Z', ['#FFF0A8', '#FBCB50', '#D9922E'], 615, 641, { w: 4, ink: SW, hi: 0.8 }); E(c, 1636, 626, 6, 3, 'rgba(255,255,255,.75)', -0.7); solid(c, box(1642, 603, 10, 13, 5), ['#FFF0A8', '#E5A93C'], 603, 616, { w: 2, ink: SW });
  // เคาน์เตอร์ + ไม้กระดานล่าง
  const q = planks(c, 'M1605 672 H1686 V784 H1605Z', 1600, 1692, 672, 784, [1627, 1648, 1668]); inside(c, q, () => { fall(c, 1600, 674, 92, 22, 0.6); c.fillStyle = G(c, 0, 744, 0, 784, SW(0), SW(0.2)); c.fillRect(1600, 744, 92, 40); });
  solid(c, box(1598, 655, 102, 21, 5), WOOD, 655, 676, { w: 5, ink: SW, hi: 0.8, lo: 0.36 });
}

// ── ประตู ──────────────────────────────────────────────────────
const DW = 148, DT = 438, DB = 783;
const arch = (g = 0) => new Path2D(`M${733 - g} ${DB} V540 C${733 - g} ${478 - g * 0.6} ${775 - g * 0.4} ${DT - g} 836 ${DT - g} H926 C${987 + g * 0.4} ${DT - g} ${1029 + g} ${478 - g * 0.6} ${1029 + g} 540 V${DB}Z`);
/** ในร้านหลังประตู (เห็นผ่านกระจก และเห็นเต็มเมื่อประตูเปิด) */
function shopInside(c) {
  inside(c, arch(), () => {
    R(c, 730, 430, 302, 356, 0, G(c, 0, 438, 0, 783, '#F6D3A6', [0.5, '#F3CDA0'], [0.84, '#DDA673'], '#F4CC9A'));
    glow(c, 822, 520, 86, 80, '255,238,196', 0.8); glow(c, 946, 520, 86, 80, '255,238,196', 0.8);
    // ชั้นหลังร้าน กรอบรูป ประตูครัว
    R(c, 808, 556, 40, 34, 5, 'rgba(255,236,200,.7)'); R(c, 754, 548, 34, 40, 4, 'rgba(255,240,210,.45)'); P(c, 'M886 680 V552 C886 520 932 520 932 552 V680Z', 'rgba(196,132,86,.4)'); R(c, 934, 560, 26, 14, 3, 'rgba(132,176,128,.5)'); R(c, 992, 552, 20, 22, 4, 'rgba(132,176,128,.42)');
    // ต้นไม้ในกระถาง
    for (const [r, l] of [[-0.9, 26], [-0.4, 32], [0.05, 36], [0.5, 32], [1, 26]]) { c.save(); c.translate(773, 620); c.rotate(r); E(c, 0, -l * 0.6, 7, l * 0.56, 'rgba(120,164,104,.8)'); c.restore(); } P(c, 'M760 618 H786 L782 650 H764Z', 'rgba(222,146,100,.85)');
    // ตู้เค้กสองตู้ + เคาน์เตอร์
    for (const [x, w] of [[830, 106], [962, 70]]) { R(c, x, 588, w, 72, 6, 'rgba(255,244,222,.9)'); R(c, x + 5, 594, w - 10, 62, 4, 'rgba(236,188,140,.75)'); for (const y of [616, 642]) { R(c, x + 5, y, w - 10, 3, 0, 'rgba(255,246,226,.95)'); for (let i = 0; i < Math.floor((w - 16) / 20); i++) P(c, `M${x + 10 + i * 20} ${y} q8 -14 16 0Z`, ['#EFB46C', '#FFE6BE', '#F6A9A4'][(i + (y > 620 ? 1 : 0)) % 3]); } }
    R(c, 730, 656, 302, 9, 3, 'rgba(255,238,206,.95)'); R(c, 730, 665, 302, 60, 0, G(c, 0, 665, 0, 725, '#C98A5A', '#D99D6A')); for (let i = 0; i < 8; i++) R(c, 748 + i * 38, 672, 2, 50, 0, SW(0.16)); fall(c, 730, 725, 302, 16, 0.3);
    // โคมห้อย
    for (const x of [822, 946]) { R(c, x - 1.500, 438, 3, 54, 0, '#B9784A'); R(c, x - 5, 488, 10, 8, 4, '#C98A56'); solid(c, `M${x - 25} 521 C${x - 25} 503 ${x - 13} 494 ${x} 494 C${x + 13} 494 ${x + 25} 503 ${x + 25} 521Z`, ['#F2BC84', '#DF9A60', '#C67E46'], 494, 521, { w: 3, ink: SW }); E(c, x, 521, 24, 4.500, '#FFFBE4'); glow(c, x, 528, 40, 22, '255,240,190', 0.8); }
    feather(c, arch(), SW, 0.8, 30, 8);
  });
}
function entrance(c) {
  // วงกบไม้ (ส่วนบนสอดใต้ชายคา)
  const f = new Path2D('M705 784 V462 C705 424 726 400 766 392 H996 C1036 400 1050 424 1050 462 V784Z');
  c.save(); c.translate(0, 0); feather(c, f, SW, 0.26, 20, 6); c.restore(); solid(c, f, ['#D98F4C', '#EBA864', '#DB9350'], 392, 784, { w: 6, ink: SW, hi: 0, lo: 0.2 });
  inside(c, f, () => { P(c, new Path2D('M720 790 V506 C722 452 760 415 816 414 H944 C1004 415 1036 452 1038 506 V790Z'), G(c, 0, 414, 0, 784, '#F8C486', [0.4, '#EDAA66'], '#DC9450')); feather(c, 'M705 784 V462 C705 424 726 400 766 392', LT, 0.5, 9, 4); glow(c, 884, 412, 90, 34, '255,226,140', 0.9); });
  c.fillStyle = '#B4682F'; c.fill(arch(8)); inside(c, arch(8), () => feather(c, arch(8), SW, 0.5, 10, 5));
  shopInside(c);
}
/** บานประตูหนึ่งข้าง d = -1 ซ้าย / 1 ขวา · เปิดเข้าไปข้างใน u 0..1 (วาดในพิกัดที่กลางประตู = 0 บานขยายไปทาง +x) */
function doorLeaf(c, d, u, night = false) {
  const a = u * 1.24, k = Math.cos(a), s = Math.sin(a);
  c.save(); c.translate(OX, 0); c.scale(d, 1); c.translate(DW, DB); c.transform(k, -s * 0.1, 0, 1 - 0.1 * s, 0, -s * 12); c.translate(-DW, -DB);
  const p = new Path2D(`M0.500 ${DB} V${DT} H45 C106 ${DT} 148 478 148 540 V${DB}Z M23 573 H126 V547 C126 500 96 463 42 462 H23Z M23 583 V736 H66 V583Z M74 583 V736 H126 V583Z`), g = new Path2D('M23 462 H42 C96 463 126 500 126 547 V736 H23Z');
  // กระจก: อุ่นบาง ๆ + เงาสะท้อน
  inside(c, g, () => { R(c, 20, 455, 110, 290, 0, 'rgba(255,240,214,.16)'); P(c, 'M74 455 H100 L20 610 V566Z', 'rgba(255,255,255,.26)'); P(c, 'M112 480 H124 L20 690 V672Z', 'rgba(255,255,255,.2)'); });
  c.save(); c.translate(0, 2.500); c.strokeStyle = SM(0.42); c.lineWidth = 3; for (const q of ['M23 573 H126 V547 C126 500 96 463 42 462 H23Z', 'M23 583 V736 H66 V583Z', 'M74 583 V736 H126 V583Z']) c.stroke(new Path2D(q)); c.restore();
  c.fillStyle = G(c, 0, DT, 0, DB, '#B9E3B8', [0.3, '#A6D6A8'], '#8FC495'); c.fill(p, 'evenodd');
  c.save(); c.clip(p, 'evenodd');
  c.fillStyle = G(c, 0, 0, 148, 0, SM(0.3), [0.05, SM(0)], [0.82, SM(0)], SM(0.26)); c.fillRect(0, DT, 148, DB - DT);
  feather(c, `M0 ${DT + 2} H45 C106 ${DT + 2} 146 480 146 540 V${DB}`, (q) => `rgba(240,255,236,${q})`, 0.55, 8, 4);
  for (const [x, y, w, h] of [[23, 573, 103, 10], [66, 583, 8, 153]]) R(c, x, y, w, h, 0, G(c, 0, y, 0, y + 10, '#D2F0CE', '#A3D3A6')); R(c, 20, 736, 109, 4, 2, 'rgba(235,252,228,.85)'); R(c, 20, 740, 109, 2.500, 1, SM(0.3)); R(c, 0, DB - 6, 148, 6, 0, SM(0.24)); R(c, 0, DT, 1.800, DB, 0, SM(0.62));
  c.restore();
  // มือจับอุ้งเท้าทอง
  const h = 'M0 17 C-9 18 -15 13 -15 5 C-19 1 -20 -7 -14 -9 C-13 -16 -5 -18 0 -14 C5 -18 13 -16 14 -9 C20 -7 19 1 15 5 C15 13 9 18 0 17Z';
  c.save(); c.translate(24, 661); c.save(); c.translate(1, 4); c.fillStyle = SM(0.4); c.fill(new Path2D(h)); c.restore(); solid(c, h, ['#FFE48C', '#F5B53E', '#CE7F22'], -17, 18, { w: 4, ink: SW, hi: 0.8, lo: 0.4 }); paw(c, 0, 1.500, 1.24, G(c, 0, -9, 0, 9, '#FFF2AE', '#FFCE5C')); E(c, -4, 2, 3, 1.500, 'rgba(255,255,255,.8)', -0.4); c.restore();
  if (night) { c.fillStyle = 'rgba(46,38,112,.5)'; c.fill(p, 'evenodd'); }   // บานไม้อยู่ในเงากลางคืน เหลือกระจกที่สว่าง
  R(c, 0, DT, 148, DB - DT, 0, `rgba(66,40,30,${0.24 * s})`);
  c.restore();
}

// ── ไฟ ─────────────────────────────────────────────────────────
const SPOTS = [[401, 404], [884, 404], [1367, 405]], SCONCE = [684, 1075];
function lamps(c) {
  for (const x of SCONCE) {
    glow(c, x, 536, 56, 66, '255,232,170', 0.8); P(c, box(x - 17, 480, 36, 84, 14), SW(0.14));
    solid(c, box(x - 8, 475, 16, 26, 8), ['#A8713F', '#86512A', '#6C3D1C'], 475, 501, { w: 3, ink: SW, hi: 0.4 }); solid(c, box(x - 13.500, 510, 27, 48, [3, 3, 12, 12]), ['#C78442', '#A8662E'], 510, 558, { w: 2, ink: SW, hi: 0 });
    P(c, box(x - 11.500, 512, 23, 42, [2, 2, 9, 9]), G(c, x - 12, 0, x + 12, 0, '#FFEFB0', [0.45, '#FFFDEB'], '#FFE498')); solid(c, 'M' + (x - 16) + ' 514 V506 C' + (x - 16) + ' 499 ' + (x - 9) + ' 496 ' + x + ' 496 C' + (x + 9) + ' 496 ' + (x + 16) + ' 499 ' + (x + 16) + ' 506 V514Z', ['#B67D48', '#8E582E', '#6C3D1C'], 496, 514, { w: 3, ink: SW, hi: 0.5 });
  }
}
function spots(c) {
  for (const [x, y] of SPOTS) {
    c.save(); c.beginPath(); c.rect(x - 90, y, 180, 60); c.clip(); P(c, `M${x - 18} ${y} H${x + 18} L${x + 62} ${y + 58} H${x - 62}Z`, G(c, 0, y, 0, y + 54, 'rgba(255,232,140,.62)', 'rgba(255,226,140,0)')); glow(c, x, y, 58, 40, '255,232,150', 0.6); c.restore();
    E(c, x, y, 24, 6.500, '#E08E2A'); E(c, x, y - 0.600, 22, 5.400, '#FFC95C'); E(c, x, y + 0.400, 17.500, 3.900, '#FFFDF0');
  }
}

// ── ชายคา + หลังคาหูแมว ──────────────────────────────────────────
function canopy(c) {
  const all = canopyPath(INNER); c.save(); c.translate(0, 0); c.beginPath(); c.rect(100, 400, 1540, 60); c.clip(); c.translate(3, 9); c.fillStyle = SW(0.18); c.fill(all); c.restore();
  c.fillStyle = G(c, 0, 386, 0, 435, ...DEEP); c.fill(all); inside(c, all, () => feather(c, flow(INNER) + ` L${CM * 2 - 300} 406` + flow(twin(INNER, CM), ' L'), SR, 0.5, 14, 5));
  const f = canopyPath(LIP); solid(c, f, ['#FFB9B3', '#FFA6A4', '#F68F8E'], 361, 436, { w: 5, ink: SR, hi: 0.8, lo: 0.2 });
  inside(c, f, () => { feather(c, flow(LIP) + ` L${CM * 2 - 350} 389` + flow(twin(LIP, CM), ' L'), SR, 0.34, 10, 4); feather(c, `M190 370 C260 363 330 363 420 363 H1310 C1410 363 1480 363 1544 370`, LT, 0.55, 14, 6); });
}
function roof(c) {
  const all = ROOF_ALL(), f = ROOF_FACE();
  c.fillStyle = G(c, 0, hi(280), 0, 428, ...DEEP); c.fill(all); inside(c, all, () => feather(c, flow(UNDER) + flow(twin(UNDER, MID).slice(1), ' L'), SR, 0.55, 14, 5));
  solid(c, f, ['#FFBBB4', [0.36, '#FCA4A0'], '#F18785'], hi(112), 424, { w: 6, ink: SR, hi: 0, lo: 0.16 });
  inside(c, f, () => {
    for (const m of [0, 1]) {
      c.save(); if (m) { c.translate(MID * 2, 0); c.scale(-1, 1); }
      // แสงนุ่มไล่ตามสันหู · เงาฝั่งล่าง
      c.fillStyle = rg(c, 300, hi(200), 240, [0, 'rgba(255,214,206,.5)'], [1, 'rgba(255,214,206,0)']); c.fillRect(40, hi(90), 520, 430 - hi(90));
      feather(c, flow(EAR), LT, 0.72, 20, 8);
      c.restore();
    }
    const up = flow(SLOPE) + flow(twin(SLOPE, MID).slice(1), ' L'), lo = flow(FACE) + flow(twin(FACE, MID).slice(1), ' L');
    feather(c, up, LT, 0.9, 40, 12); feather(c, up, LT, 0.9, 11, 5); feather(c, lo, SR, 0.5, 34, 10); feather(c, lo, LT, 0.5, 4, 2);
  });
  // ในหูครีม (เว้าเข้าไป)
  for (const m of [0, 1]) {
    c.save(); if (m) { c.translate(MID * 2, 0); c.scale(-1, 1); } c.translate(0, FOOT); c.scale(1, RISE); c.translate(0, -FOOT);
    const e = new Path2D('M245 163 C257 163 265 167 275 176 C304 200 334 238 355 268 C362 278 360 284 350 286 C300 295 214 314 144 332 C131 335 125 328 129 316 C142 272 172 226 208 186 C222 170 234 163 245 163Z');
    feather(c, e, SR, 0.62, 17, 6); c.save(); c.translate(1.500, 3); c.lineWidth = 5; c.strokeStyle = LT(0.5); c.stroke(e); c.restore();
    c.fillStyle = G(c, 0, 163, 0, 334, '#FBE0BE', [0.35, '#FFEDD2'], '#FFF3E0'); c.fill(e); inside(c, e, () => { c.save(); c.translate(-2, -4); feather(c, 'M129 316 C142 272 172 226 208 186 C222 166 262 160 275 176 C304 200 334 238 355 268', SW, 0.72, 34, 10); c.restore(); });
    c.restore();
  }
  // ปล่องควันที่ปลายหู
  c.translate(0, TIP);
  for (const x of [257, MID * 2 - 257]) {
    E(c, x, 126, 34, 8, SR(0.26)); solid(c, `M${x - 28} 108 V119 C${x - 24} 129 ${x + 24} 129 ${x + 28} 119 V108Z`, ['#FFB6B0', '#F78F8E', '#DC6A6C'], 106, 128, { w: 4, ink: SR, hi: 0, across: [x - 28, x + 28] });
    E(c, x, 108.500, 28, 8.500, G(c, 0, 100, 0, 117, '#FFCFC8', '#FFB0AB')); E(c, x, 108, 20.500, 5.600, '#B9504F'); E(c, x, 109, 19.500, 4.800, G(c, 0, 103, 0, 114, '#5E241F', '#8E423A')); P(c, `M${x - 23} 105 C${x - 14} 100.500 ${x + 14} 100.500 ${x + 23} 105`, null, 'rgba(255,255,255,.7)', 2);
  }
}
function sign(c, name) {
  c.translate(886, 311); c.scale(1.160, 1.160); c.translate(-886, -323);   // ป้ายโตตามผนังใต้หลังคาที่สูงขึ้น
  R(c, 664, 288, 450, 86, 43, SW(0.34)); solid(c, box(659, 279, 455, 88, 44), ['#E9A35C', '#CB7F3C', '#A35E28'], 279, 367, { w: 5, ink: SW, hi: 0.6 });
  solid(c, box(664, 283, 445, 78, 39), ['#FFE9CF', '#FFD9B4', '#F4BF90'], 283, 361, { w: 5, ink: SW, hi: 0.85, lo: 0.24 }); R(c, 674, 292, 425, 60, 30, '#DDA06A'); const p = P(c, box(676, 294, 421, 57, 28.500), G(c, 0, 294, 0, 351, '#FFF4E0', '#FFEDD4')); inside(c, p, () => fall(c, 670, 293, 440, 9, 0.18));
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '700 53px Mali, sans-serif'; c.lineJoin = 'round'; c.strokeStyle = '#FFFFFF'; c.lineWidth = 7; c.strokeText(name, 887, 342, 372); c.fillStyle = G(c, 0, 300, 0, 344, '#A55A28', '#7E3C16'); c.fillText(name, 887, 342, 372);
}

// ── กระถางหน้าร้าน ───────────────────────────────────────────────
function plant(c) {
  E(c, 1072, 794, 46, 6, SW(0.34));
  const leafAt = (x, y, len, w, r) => { c.save(); c.translate(x, y); c.rotate(r); const d = `M0 0 C${w * 0.7} ${-len * 0.12} ${w * 1.02} ${-len * 0.62} 0 ${-len} C${-w * 1.02} ${-len * 0.62} ${-w * 0.7} ${-len * 0.12} 0 0Z`; c.save(); c.translate(2, 4); c.fillStyle = 'rgba(40,80,30,.2)'; c.fill(new Path2D(d)); c.restore(); const p = solid(c, d, ['#B4DB74', '#8CC158', '#66A03E'], -len, 0, { w: 4, hi: 0.6, ink: (a) => `rgba(40,92,30,${a})` }); inside(c, p, () => { P(c, `M0 ${-len} C${w * 1.02} ${-len * 0.62} ${w * 0.7} ${-len * 0.12} 0 0Z`, 'rgba(50,110,40,.16)'); P(c, `M0 0 V${-len * 0.9}`, null, 'rgba(226,246,170,.6)', 2); }); c.restore(); };
  line(c, 'M1071 734 V692', '#6E9E44', 4.500); leafAt(1070, 697, 52, 18, 0); leafAt(1068, 712, 50, 16, -0.92); leafAt(1074, 712, 52, 16, 0.86); leafAt(1066, 731, 44, 14, -1.26); leafAt(1077, 731, 48, 14, 1.18);
  solid(c, 'M1036 734 Q1036 727 1044 727 H1099 Q1107 727 1107 734 L1099 780 C1098 788 1092 792 1084 792 H1059 C1051 792 1045 788 1044 780Z', ['#FFF6E4', '#FFECD2', '#EECBA0'], 727, 792, { w: 5, ink: SW, hi: 0.8, lo: 0.3 }); E(c, 1071.500, 731, 33, 4, '#B98658');
  c.save(); c.translate(1072, 762); c.scale(2.200, 1.900); P(c, catShape, '#A3D5AE'); c.restore();
}

// ── ทั้งหลัง (ภาพนิ่ง) ─────────────────────────────────────────
/** ชิ้นส่วนเรียงจากหลังมาหน้า — world.js ทยอยวาดรอไว้ทีละชิ้นก่อนร้านเข้าจอ */
export const RESTAURANT_PARTS = [base, walls, tiles, leftCase, rightCase, niche, entrance, lamps, canopy, spots, roof, (c, p) => sign(c, p.name), plant]
  .map((fn) => (c, p) => { c.save(); place(c, p); c.lineCap = c.lineJoin = 'round'; fn(c, p); c.restore(); });
export function drawRestaurant(c, p) { for (const part of RESTAURANT_PARTS) part(c, p); }

// ── ของที่ขยับ ─────────────────────────────────────────────────
const door = { u: 0, v: 0, until: 0 };
/** มีคน/หุ่นจะผ่านประตู: เปิดค้างไว้อีก ms มิลลิวินาที (เรียกซ้ำได้ทุกเฟรม) */
export function openRestaurantDoor(ms = 120) { door.until = Math.max(door.until, performance.now() + ms); }
export const restaurantDoor = () => door.u;
let last = 0;
const DAY = 'resto:', DARK = 'restoN:', ICON = 'restoI:';   // ชุดภาพ: ถนน / กลางคืน / ไอคอนบนแผนที่
function doors(c, u, ns) {
  c.save(); c.clip(arch(0.500));
  const dark = ns === DARK;
  if (u < 0.001) cached(c, ns + 'shut', OX - DW - 1, DT - 1, DW * 2 + 2, DB - DT + 2, (g) => { doorLeaf(g, -1, 0, dark); doorLeaf(g, 1, 0, dark); });
  else { doorLeaf(c, -1, u, dark); doorLeaf(c, 1, u, dark); }
  c.restore();
}
/** ควันจากปลายหู: ริ้วม้วนตัว S ไหลขึ้น + ปุยนุ่มลอยตาม · d = ฝั่ง (ม้วนสลับข้างกัน) */
function smoke(c, x, d, t) {
  const N = 28, H = 118, mid = [];
  for (let i = 0; i <= N; i++) { const s = i / N, sway = Math.sin(s * 6.2 - t * 0.032 + (d > 0 ? 0 : 1.7)); mid.push([x + d * (sway * (19 * Math.min(1, s * 2.2) + 7 * s) + s * 14), 107 - s * H, 1.500 + 10.500 * Math.sin(Math.PI * Math.min(1, s * 0.94 + 0.05)) ** 0.8]); }
  const p = ribbon(mid); c.save();
  const fade = (q, col) => G(c, 0, 107 - H, 0, 107, `rgba(${col},0)`, [0.32, `rgba(${col},${q * 0.7})`], [0.8, `rgba(${col},${q})`], `rgba(${col},${q * 0.4})`);
  for (let i = 0; i < 3; i++) { const u = (t * 0.0042 + i / 3 + (d > 0 ? 0 : 0.17)) % 1; glow(c, x + d * (Math.sin(u * 6 + i * 2) * 12 + 18 * u), 90 - u * 116, 13 + u * 17, 11 + u * 15, '255,248,234', Math.min(1, u * 5) * (1 - u) * 0.85); }
  c.lineJoin = 'round'; for (const w of [14, 9, 4]) { c.strokeStyle = fade(0.13, '255,244,226'); c.lineWidth = w; c.stroke(p); }
  c.fillStyle = fade(0.94, '255,246,228'); c.fill(p); c.clip(p); c.translate(d * 6, 2); for (const w of [12, 7]) { c.strokeStyle = fade(0.24, '240,206,166'); c.lineWidth = w; c.stroke(p); } c.restore();
}
/** ควันสองปล่อง + บานประตูสปริงเบา ๆ · still = ภาพในแผนที่/หน้าแรก (ประตูปิด ไม่ผูกกับหุ่นในเมือง) */
export function drawRestaurantLive(c, p, t, still = false) {
  if (!still) {
    const now = performance.now(), dt = Math.min(50, now - last) / 16.7, want = now < door.until ? 1 : 0; last = now;
    door.v += ((want - door.u) * (want ? 0.055 : 0.038) - door.v * 0.3) * dt; door.u += door.v * dt;   // เปิดไว เด้งนิด · ปิดนุ่ม
    if (!want && door.u < 0.002 && Math.abs(door.v) < 0.002) door.u = door.v = 0;
  }
  c.save(); place(c, p); c.lineCap = c.lineJoin = 'round';
  c.save(); c.translate(0, TIP); smoke(c, 257, 1, t); smoke(c, MID * 2 - 257, -1, t); c.restore(); doors(c, still ? 0 : door.u, still ? ICON : DAY);
  c.restore();
}

// ── กลางคืน ────────────────────────────────────────────────────
/** กลางคืน (เรียกหลังม่านแสงใน town-daylight.js): ตู้โชว์สองฝั่ง ช่องรับอาหาร และประตูสว่างจากข้างใน · a = มืดแค่ไหน 0..1 */
export function drawRestaurantNight(c, p, a) {
  const k = c.getTransform().a, dx = Math.floor(60 * k), y = GY + (453 - OY) * K - 4, dy = Math.floor((y - (GY - p.h - 10)) * k);   // มุมภาพห่างจากภาพกลางวันเป็นพิกเซลเต็ม = คมเท่าเดิม
  c.save(); c.globalAlpha = 0.76 * a;
  cached(c, 'shop:food:lit', p.x - 40 + dx / k, GY - p.h - 10 + dy / k, p.w, 104, (g) => {
    const day = cachedImage('shop:food', k);
    g.save(); place(g, p); const lit = GLASS_L(); lit.addPath(GLASS_R()); lit.addPath(NICHE()); g.clip(lit);
    if (day) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(day, -dx, -dy); } else { leftCase(g); rightCase(g); niche(g); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'soft-light'; g.fillStyle = '#FFD79A'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
  });
  place(c, p); c.lineCap = c.lineJoin = 'round';
  c.globalAlpha = 0.9 * a; cached(c, DARK + 'in', OX - DW - 1, DT - 1, DW * 2 + 2, DB - DT + 2, (g) => shopInside(g)); c.globalAlpha = Math.min(1, a); doors(c, door.u, DARK);
  c.restore();
}
/** แสงฟุ้งกลางคืน: ไฟในตู้ ดาวน์ไลต์ โคมผนัง ประตู + แสงตกบนพื้น · g = ตัววาดดวงแสงของ town-daylight.js */
export function restaurantGlows(p, a, strength, g, amber, pearl) {
  const at = (x, y, w, h, col, al) => g(p.door + (x - OX) * K, GY + (y - OY) * K, w, h, col, al), spill = a * strength, open = door.u;
  for (const [x, y] of SPOTS) { at(x, y + 8, 34, 20, amber, 0.62 * a * strength); at(x, y, 10, 4, pearl, 0.85 * a); }
  for (const x of [407, 1348]) { at(x, 832, 118, 20, amber, 0.55 * spill); at(x, 590, 110, 52, amber, 0.26 * spill); at(x + 100, 480, 34, 30, amber, 0.5 * a * strength); }
  at(1647, 540, 18, 26, amber, 0.55 * a * strength); at(1647, 836, 26, 12, amber, 0.4 * spill);
  at(OX, 610, 46, 48, amber, (0.26 + 0.36 * open) * a * strength); at(OX, 838, 54 + 34 * open, 18, amber, (0.42 + 0.45 * open) * spill);
}
