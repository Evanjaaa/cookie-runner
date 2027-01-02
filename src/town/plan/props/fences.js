// src/town/plan/props/fences.js — รั้ว 8 แบบ (ผู้ใช้ 26 ธ.ค. 2026 · แผ่นตัวอย่าง "ชุดรั้ว 8 แบบสำหรับเมืองแมวพาสเทล")
//   พิกัดตามแผ่น 1774×887 · ปลายคานสองข้างตัดตรง วางต่อกันแล้วคานชนกันพอดีเป็นแนวยาว
import { G, P, E, TAU, inside, art, ground, gloss, solid, ribbon } from './kit.js';
import { rr, grain, nail } from './path.js';

const K = 0.27;
const CREAM = ['#FFFBEF', '#FCEFD3', '#E9D2A8'], HONEY = ['#FFD998', '#F3B865', '#D3903F'], PINK = ['#FFE4E7', '#FCCBD2', '#EDA3AF'], LILAC = ['#EFE0FB', '#D6BBEE', '#AE8DD2'], STONE = ['#FFFCF3', '#F8ECD6', '#DDC8A6'], GOLD = ['#FFF0A8', '#FBD05A', '#D9962E'], NAVY = ['#7C9BD0', '#4F72AE', '#345287'], BAM = ['#FFEDA6', '#F6CE6C', '#D5A043'];
const o = (sh, more) => ({ sh, ao: 0.36, aw: 4.6, lo: 0.28, lw: 6, hi: 0.62, hw: 3.4, ...more });
const oC = o('150,98,52'), oH = o('124,66,20', { hi: 0.46 }), oP = o('176,70,94'), oL = o('92,56,136'), oG = o('146,84,14', { hi: 0.75 }), oN = o('20,34,74', { hi: 0.34 }), oB = o('140,88,18');
/** แท่งตั้ง: แสงซ้าย เงาขวา */
const post = (c, x0, y0, x1, y1, r, cols, q) => solid(c, rr(x0, y0, x1 - x0, y1 - y0, r), G(c, x0, 0, x1, 0, cols[0], [0.5, cols[1]], cols[2]), q);
/** คานนอน: แสงบน เงาล่าง */
const rail = (c, x0, y0, x1, y1, r, cols, q) => solid(c, rr(x0, y0, x1 - x0, y1 - y0, r), G(c, 0, y0, 0, y1, cols[0], [0.45, cols[1]], cols[2]), q);
function ball(c, x, y, r, cols, q) { const p = new Path2D(); p.arc(x, y, r, 0, TAU); solid(c, p, G(c, x - r * 0.6, y - r, x + r * 0.5, y + r, cols[0], [0.5, cols[1]], cols[2]), q); inside(c, p, () => { gloss(c, x - r * 0.34, y - r * 0.42, r * 0.26, r * 0.18, -0.6, 0.95, '255,255,255'); E(c, x + r * 0.2, y + r * 0.72, r * 0.5, r * 0.13, 'rgba(255,255,255,.24)'); }); }
const stud = (c, x, y, r = 7) => { E(c, x, y + 2, r * 1.16, r * 1.16, 'rgba(110,60,20,.32)'); ball(c, x, y, r, GOLD, { ...oG, ao: 0, lw: 2.6, hw: 1.4 }); };
/** เงาคานใต้ของที่ทับอยู่ */
const cast = (c, p, y, x0, x1, sh, h = 10) => inside(c, p, () => { c.fillStyle = G(c, 0, y, 0, y + h, `rgba(${sh},.34)`, `rgba(${sh},0)`); c.fillRect(x0, y, x1 - x0, h); });
/** แผ่นไม้หัวมน */
const plank = (c, x0, x1, top, by, cols, q, seed, ears) => {
  const w = x1 - x0, r = w / 2, d = ears
    ? `M${x0} ${by - 6} V${top + 30} C${x0 - 3} ${top + 18} ${x0 - 3} ${top + 4} ${x0 + 1} ${top + 1} C${x0 + 6} ${top - 1} ${x0 + 12} ${top + 6} ${x0 + 18} ${top + 13} Q${x0 + r} ${top + 9} ${x1 - 18} ${top + 13} C${x1 - 12} ${top + 6} ${x1 - 6} ${top - 1} ${x1 - 1} ${top + 1} C${x1 + 3} ${top + 4} ${x1 + 3} ${top + 18} ${x1} ${top + 30} V${by - 6} Q${x1} ${by} ${x1 - 6} ${by} H${x0 + 6} Q${x0} ${by} ${x0} ${by - 6}Z`
    : `M${x0} ${by - 6} V${top + r} A${r} ${r} 0 0 1 ${x1} ${top + r} V${by - 6} Q${x1} ${by} ${x1 - 6} ${by} H${x0 + 6} Q${x0} ${by} ${x0} ${by - 6}Z`;
  const p = solid(c, d, G(c, x0, top, x1, by, cols[0], [0.5, cols[1]], cols[2]), q); grain(c, p, x0, x1, top + 26, by - 6, `rgba(${q.sh},.17)`, seed, 7);
  if (ears) inside(c, p, () => { for (const [x, f] of [[x0 + 7, 1], [x1 - 7, -1]]) P(c, `M${x - 4 * f} ${top + 8} L${x + 7 * f} ${top + 17} L${x - 3 * f} ${top + 21}Z`, 'rgba(238,128,150,.55)'); });
  return p;
};
/** รั้วหนึ่งช่วง (ผิวที่น้องยืนได้กับขอบที่ต่อกันอยู่ใน pieces.js) */
const row = (cx, by, box, draw) => art(K, cx, by, box, draw);

export const FENCES = {
  // 1 รั้วไม้สีครีม
  'fence-cream': row(228, 338, [26, 144, 430, 350], (c) => {
    ground(c, 228, 338, 196, 11);
    for (const y of [208, 288]) rail(c, 28, y, 428, y + 30, 2, ['#FFF6E2', '#F4E0BC', '#DCC092'], { ...oC, ao: 0 });
    [[50, 113, 156], [126, 188, 163], [198, 262, 152], [272, 332, 163], [345, 410, 156]].forEach(([a, b, t], i) => { plank(c, a, b, t, 338, CREAM, oC, i + 3); stud(c, (a + b) / 2, 223); stud(c, (a + b) / 2, 302); });
  }),
  // 2 รั้วไม้สองชั้น
  'fence-double': row(670, 340, [464, 140, 876, 352], (c) => {
    ground(c, 511, 340, 44, 9); ground(c, 829, 340, 44, 9);
    for (const y of [198, 281]) { rail(c, 466, y + 9, 874, y + 38, 2, ['#F6C67C', '#E3A552', '#BE7F36'], { ...oH, ao: 0 }); const p = rail(c, 530, y, 810, y + 38, 5, HONEY, oH); grain(c, p, 0, 0, 0, 0, 'rgba(0,0,0,0)', 1, 0); inside(c, p, () => { for (const [x, yy, w, q] of [[560, 10, 150, 0], [640, 20, 130, 1], [580, 28, 110, 0], [700, 9, 90, 1]]) P(c, `M${x} ${y + yy} q${w / 4} ${q ? 6 : -5} ${w / 2} 0 t${w / 2} 0`, null, 'rgba(150,84,28,.34)', 2.4); c.fillStyle = G(c, 540, 0, 556, 0, 'rgba(124,66,20,.4)', 'rgba(124,66,20,0)'); c.fillRect(536, y, 22, 40); c.fillStyle = G(c, 784, 0, 800, 0, 'rgba(124,66,20,0)', 'rgba(124,66,20,.4)'); c.fillRect(780, y, 22, 40); }); }
    for (const [a, b, s] of [[482, 541, 4], [799, 858, 9]]) { const p = plank(c, a, b, 148, 340, HONEY, oH, s); inside(c, p, () => { E(c, (a + b) / 2, 172, 19, 13, 'rgba(255,240,206,.5)'); P(c, `M${a + 12} 176 q18 -14 36 0`, null, 'rgba(150,84,28,.28)', 2.4); }); }
    for (const x of [511, 556, 784, 828]) for (const y of [216, 299]) stud(c, x, y, 8);
  }),
  // 3 รั้วไม้หูแมว
  'fence-cat': row(1111, 338, [908, 140, 1315, 350], (c) => {
    ground(c, 1111, 338, 198, 11);
    for (const y of [208, 288]) rail(c, 910, y, 1312, y + 30, 2, ['#FFDCE0', '#F7BCC5', '#DC92A0'], { ...oP, ao: 0 });
    [[932, 998, 153], [1009, 1071, 166], [1079, 1143, 148], [1156, 1216, 165], [1227, 1291, 149]].forEach(([a, b, t], i) => { plank(c, a, b, t, 338, PINK, oP, i + 12, true); stud(c, (a + b) / 2, 223); stud(c, (a + b) / 2, 302); });
  }),
  // 4 รั้วสีม่วง
  'fence-lilac': row(1551, 340, [1354, 122, 1748, 352], (c) => {
    ground(c, 1551, 339, 186, 10);
    for (const y of [205, 305]) rail(c, 1357, y, 1745, y + 18, 1, ['#E2CDF4', '#C4A5E2', '#9C7AC4'], { ...oL, ao: 0 });
    rail(c, 1400, 307, 1702, 328, 3, LILAC, oL);
    for (const x of [1464, 1525, 1584, 1643]) post(c, x - 11, 208, x + 11, 310, 3, LILAC, { ...oL, lw: 4.6, hw: 2.6 });
    const p = rail(c, 1396, 191, 1706, 214, 5, LILAC, oL); void p;
    for (const x of [1398, 1705]) {
      const q = post(c, x - 19, 186, x + 19, 326, 4, LILAC, oL); cast(c, q, 194, x - 20, x + 20, '92,56,136', 14);
      rail(c, x - 31, 317, x + 31, 340, 6, STONE, oC); rail(c, x - 27, 180, x + 27, 194, 6, GOLD, oG); ball(c, x, 158, 27, STONE, oC);
    }
  }),
  // 5 รั้วหิน
  'fence-stone': row(226, 734, [24, 518, 428, 746], (c) => {
    ground(c, 226, 734, 200, 11);
    for (const y of [696]) rail(c, 26, y, 426, y + 22, 1, ['#F3E6CE', '#E2CFAE', '#C6AE88'], { ...oC, ao: 0 });
    rail(c, 100, 706, 350, 731, 4, STONE, oC);
    for (const x of [151, 226, 301]) { rail(c, x - 25, 690, x + 25, 708, 5, STONE, oC); const b = solid(c, `M${x - 16} 626 C${x - 14} 640 ${x - 27} 650 ${x - 27} 668 C${x - 27} 682 ${x - 17} 688 ${x - 15} 694 H${x + 15} C${x + 17} 688 ${x + 27} 682 ${x + 27} 668 C${x + 27} 650 ${x + 14} 640 ${x + 16} 626Z`, G(c, x - 27, 0, x + 27, 0, STONE[0], [0.5, STONE[1]], '#CFB891'), oC); inside(c, b, () => gloss(c, x - 11, 664, 5, 12, 0.1, 0.8, '255,255,255')); rail(c, x - 25, 612, x + 25, 630, 5, STONE, oC); }
    const t = rail(c, 96, 586, 356, 615, 4, STONE, oC); inside(c, t, () => P(c, 'M100 604 H352', null, 'rgba(150,98,52,.16)', 3));
    for (const x of [76, 375]) {
      const p = post(c, x - 33, 604, x + 33, 712, 3, STONE, oC); cast(c, p, 612, x - 34, x + 34, '150,98,52', 14);
      const n = rr(x - 18, 628, 36, 62, 3); P(c, n, G(c, x - 18, 628, x + 18, 690, '#E6D3B2', '#F4E6CC')); inside(c, n, () => { c.save(); c.translate(1.6, 2.4); P(c, n, null, 'rgba(150,98,52,.34)', 6); c.restore(); });
      rail(c, x - 42, 706, x + 42, 734, 6, STONE, oC); rail(c, x - 20, 578, x + 20, 592, 4, STONE, oC); rail(c, x - 42, 588, x + 42, 613, 6, STONE, oC); ball(c, x, 555, 28, STONE, oC);
    }
  }),
  // 6 รั้วเหล็กดัด
  'fence-iron': row(664, 734, [460, 532, 868, 746], (c) => {
    ground(c, 664, 734, 196, 10);
    for (const y of [604, 690]) for (const [a, b] of [[463, 500], [828, 865]]) rail(c, a, y, b, y + 26, 1, ['#F6E9CE', '#E6D2AE', '#C9B088'], { ...oC, ao: 0 });
    const g = { ...oG, aw: 3.4, lw: 3, hw: 1.8 };
    for (const x of [562, 664, 766]) post(c, x - 5.5, 628, x + 5.5, 714, 2, GOLD, g);
    for (const [a, b] of [[506, 562], [562, 664], [664, 766], [766, 822]]) { const half = b - a < 80, s = half ? (a < 520 ? [a, 664, (a + b) / 2 + 8, 664, b, 630] : [a, 630, (a + b) / 2 - 8, 664, b, 664]) : [a, 630, (a + b) / 2, 696, b, 630]; solid(c, ribbon(s, () => 10), G(c, 0, 630, 0, 668, ...GOLD), g); }
    for (const x of [562, 664, 766]) ball(c, x, 622, 11.5, GOLD, { ...g, ao: 0.4 });
    rail(c, 500, 711, 830, 728, 3, STONE, oC); rail(c, 500, 592, 830, 609, 4, GOLD, oG);
    for (const x of [496, 832]) { const p = post(c, x - 16, 592, x + 16, 722, 3, STONE, oC); cast(c, p, 596, x - 17, x + 17, '150,98,52', 12); rail(c, x - 23, 713, x + 23, 734, 5, STONE, oC); rail(c, x - 13, 582, x + 13, 594, 4, GOLD, oG); ball(c, x, 562, 20.5, GOLD, oG); }
  }),
  // 7 รั้วเชือก
  'fence-rope': row(1111, 734, [900, 524, 1322, 746], (c) => {
    ground(c, 949, 734, 46, 9); ground(c, 1272, 734, 46, 9);
    for (const x of [949, 1272]) {
      const p = post(c, x - 21, 584, x + 21, 706, 4, NAVY, oN); cast(c, p, 617, x - 22, x + 22, '14,24,60', 14); cast(c, p, 586, x - 22, x + 22, '14,24,60', 9); inside(c, p, () => gloss(c, x - 11, 656, 3.4, 30, 0, 0.42, '255,255,255'));
      rail(c, x - 39, 705, x + 39, 734, 7, NAVY, oN); rail(c, x - 31, 690, x + 31, 706, 7, GOLD, oG); rail(c, x - 31, 600, x + 31, 618, 8, GOLD, oG); ball(c, x, 562, 30, GOLD, oG);
    }
    // ห่วง + เชือกตีเกลียวหย่อนกลาง
    const S = [988, 610, 1111, 706, 1235, 610], at = (u) => { const v = 1 - u; return [v * v * S[0] + 2 * v * u * S[2] + u * u * S[4], v * v * S[1] + 2 * v * u * S[3] + u * u * S[5]]; };
    const p = solid(c, ribbon(S, () => 22, 40), G(c, 0, 600, 0, 672, '#FFFBEE', [0.5, '#F8EACB'], '#E2C796'), { ...oC, ao: 0.2 });
    inside(c, p, () => { for (let i = -1; i < 24; i++) { const [x, y] = at((i + 0.5) / 23), [X, Y] = at(Math.min(1, (i + 0.9) / 23)), a = Math.atan2(Y - y, X - x); c.save(); c.translate(x, y); c.rotate(a); P(c, 'M-7 13 C-4 4 3 -4 8 -13', null, 'rgba(150,98,52,.44)', 3); P(c, 'M-4 13 C-1 4 6 -4 11 -13', null, 'rgba(255,255,255,.75)', 2.2); c.restore(); } });
    for (const [x, f] of [[986, 1], [1236, -1]]) { const q = new Path2D(); q.ellipse(x, 608, 13, 15, f * -0.3, 0, TAU); c.save(); c.translate(0, 2); c.strokeStyle = 'rgba(120,70,14,.4)'; c.lineWidth = 9; c.stroke(q); c.restore(); c.strokeStyle = G(c, 0, 592, 0, 624, ...GOLD); c.lineWidth = 7.4; c.stroke(q); c.save(); c.translate(-1, -1.4); c.strokeStyle = 'rgba(255,252,214,.7)'; c.lineWidth = 2; c.stroke(q); c.restore(); }
  }),
  // 8 รั้วไม้ไผ่
  'fence-bamboo': row(1550, 734, [1346, 538, 1754, 746], (c) => {
    ground(c, 1389, 734, 34, 9); ground(c, 1711, 734, 34, 9);
    /** ปล้องไผ่: ข้อนูนที่จุด list */
    const node = (x, y, v) => { const n = v ? rr(x - 24, y - 5, 48, 10, 5) : rr(x - 5, y - 19, 10, 38, 5); solid(c, n, v ? G(c, x - 22, 0, x + 22, 0, ...BAM) : G(c, 0, y - 18, 0, y + 18, ...BAM), { ...oB, aw: 3, lw: 3, hw: 2 }); };
    for (const [y, list] of [[598, [1475, 1585, 1674]], [691, [1474, 1551, 1642]]]) { const p = rail(c, 1349, y - 17, 1751, y + 17, 3, BAM, oB); inside(c, p, () => { P(c, `M1360 ${y - 8} H1740`, null, 'rgba(255,252,220,.6)', 4); for (const x of [1440, 1520, 1620]) P(c, `M${x} ${y + 5} h34`, null, 'rgba(140,88,18,.2)', 2.4); }); for (const x of list) node(x, y); }
    for (const x of [1389, 1711]) { const p = post(c, x - 20, 546, x + 20, 735, 5, BAM, oB); inside(c, p, () => gloss(c, x - 9, 640, 3, 60, 0, 0.5, '255,255,255')); E(c, x, 552, 17, 5, '#FFF3BE'); E(c, x, 552.6, 11, 2.8, 'rgba(150,96,24,.5)'); node(x, 644, 1);
      for (const y of [598, 691]) { for (const [a, b, d, e] of [[-24, -22, 24, 22], [24, -22, -24, 22]]) for (const k of [-5, 1.500]) { const s = [x + a, y + b + k, x, y + k + 1, x + d, y + e + k]; solid(c, ribbon(s, () => 6.4, 8), G(c, 0, y - 22, 0, y + 22, '#FFE9B4', '#E9BF78', '#C08E48'), { ...oB, aw: 3, lw: 2.4, hw: 1.6 }); } } }
  }),
};
