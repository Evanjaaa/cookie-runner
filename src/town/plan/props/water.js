// src/town/plan/props/water.js — ของประดับริมน้ำ 9 ชิ้น (แผ่นตัวอย่าง "ชุดของตกแต่งริมน้ำพาสเทล-4")
//   แม่น้ำหน้าเมืองเห็นเป็นแถบเฉียง ใบบัวจึงแบนกว่าแผ่นตัวอย่าง · bob = ลอยขึ้นลงเบา ๆ · wave = วงน้ำรอบตัว (วาดสดใน decor.js) [x, y, กว้างครึ่ง, สูงครึ่ง] หน่วยเมือง
import { G, P, E, TAU, inside, art, ground, gloss, solid, bloom, ROUND, ribbon, leaflet, stem, cloud, rnd } from './kit.js';

const D = Math.PI / 180;
export const POND = '26,78,132';
/** ใบบัว: กลาง (x, y) ครึ่งกว้าง rx ครึ่งสูง ry · cut = มุมรอยแหว่ง (องศา) */
export function pad(c, x, y, rx, ry, cut, veins = true) {
  const a = cut * D, w = 0.13, p = new Path2D(), pt = (g, k = 1) => [x + Math.cos(g) * rx * k, y + Math.sin(g) * ry * k];
  ground(c, x, y + ry * 0.34, rx * 1.08, ry * 1.06, 0.3, POND);
  p.moveTo(...pt(a, 0.22)); p.lineTo(...pt(a + w, 0.97)); p.quadraticCurveTo(...pt(a + w * 1.1, 1.02), ...pt(a + w * 1.7)); p.ellipse(x, y, rx, ry, 0, a + w * 1.7, a - w * 1.7 + TAU); p.quadraticCurveTo(...pt(a - w * 1.1, 1.02), ...pt(a - w, 0.97)); p.closePath();
  c.save(); c.translate(0, ry * 0.13); P(c, p, G(c, x - rx, 0, x + rx, 0, '#6FA03C', '#5E9038', '#4C7F36')); c.restore();   // ความหนาขอบใบ
  solid(c, p, G(c, x - rx * 0.6, y - ry, x + rx * 0.5, y + ry, '#CBE06C', [0.42, '#A8CB52'], '#7FB245'), { ao: 0, lo: 0.24, lw: 6, hi: 0.5, hw: 3.4 });
  inside(c, p, () => {
    if (veins) for (let i = 0; i < 8; i++) { const g = a + 0.42 + (i * (TAU - 0.84)) / 7, [X, Y] = pt(g, 0.76); P(c, ribbon([x, y, (x + X) / 2, (y + Y) / 2 - ry * 0.04, X, Y], (u) => 5 * (1 - u * 0.75)), 'rgba(92,142,46,.5)'); c.save(); c.translate(0, -1.8); P(c, ribbon([x, y, (x + X) / 2, (y + Y) / 2 - ry * 0.04, X, Y], (u) => 2 * (1 - u * 0.7)), 'rgba(240,252,178,.4)'); c.restore(); }
    gloss(c, x - rx * 0.52, y - ry * 0.46, rx * 0.2, ry * 0.17, -0.3, 0.7); gloss(c, x - rx * 0.2, y - ry * 0.66, rx * 0.06, ry * 0.07, 0, 0.5);
  });
}

const LOTUS = { pink: { cols: ['#FFD0D8', '#FFAFBE', '#F0839B'], sh: '176,56,88', tip: '#FF8FA8' }, white: { cols: ['#FFFEF8', '#FFF6E2', '#F2DDB4'], sh: '158,118,62', tip: '#FFF3D8' } };
/** กลีบบัว: โคน → ปลายแหลม กว้าง w */
function sepal(c, [x0, y0, cx, cy, x1, y1], w, q, dark = 0) {
  const s = [x0, y0, cx, cy, x1, y1], p = ribbon(s, (u) => w * Math.max(0.3 * (1 - u), Math.sin(Math.PI * Math.min(1, 0.1 + u * 0.9)) ** 0.72) + 0.6, 30);
  solid(c, p, G(c, x1, y1, x0, y0, q.cols[0], [0.45, q.cols[1]], q.cols[2]), { sh: q.sh, ao: 0.36, aw: 5, lo: 0.24 + dark, lw: 7, hi: 0.6, hw: 3.6 });
  inside(c, p, () => { for (const k of [-0.2, 0.06]) { c.save(); c.translate(k * w, 2); P(c, ribbon(s, (u) => 2.6 * (1 - u)), `rgba(${q.sh},.13)`); c.restore(); } });
}
function lotus(c, x, y, q) {
  c.save(); c.translate(x - 664, y - 330);
  sepal(c, [664, 322, 654, 250, 672, 186], 84, q); sepal(c, [648, 324, 590, 270, 600, 204], 66, q); sepal(c, [680, 324, 740, 270, 736, 204], 66, q);
  sepal(c, [640, 328, 566, 304, 558, 244], 56, q); sepal(c, [688, 328, 762, 304, 772, 244], 56, q);
  E(c, 664, 276, 44, 26, `rgba(${q.sh},.2)`);
  for (const [X, Y, r] of [[636, 254, -0.36], [650, 244, -0.18], [667, 238, 0], [683, 245, 0.18], [696, 256, 0.36], [659, 256, -0.08], [676, 257, 0.1]]) { c.save(); c.translate(X, Y); c.rotate(r); solid(c, 'M-4.6 26 L-5.4 -6 C-5.4 -15 5.400 -15 5.400 -6 L4.600 26Z', G(c, 0, -14, 0, 26, '#FFE27A', '#FFC23E', '#EE9A28'), { sh: '170,92,20', ao: 0.26, aw: 3, lo: 0.2, lw: 3, hi: 0.5, hw: 2 }); c.restore(); }
  sepal(c, [650, 330, 604, 344, 572, 312], 30, q, 0.06); sepal(c, [680, 330, 726, 344, 758, 312], 30, q, 0.06);
  const p = solid(c, 'M664 246 C690 258 706 282 704 302 C701 326 684 336 664 336 C644 336 627 326 624 302 C622 282 638 258 664 246Z', G(c, 640, 250, 690, 336, q.cols[0], [0.5, q.cols[1]], q.cols[2]), { sh: q.sh, ao: 0.42, aw: 6, lo: 0.24, lw: 8, hi: 0.6, hw: 4 });
  inside(c, p, () => { gloss(c, 648, 282, 9, 15, 0.5, 0.6, '255,255,255'); P(c, 'M664 250 C662 280 662 306 664 332', null, `rgba(${q.sh},.12)`, 3); });
  c.restore();
}
/** ดอกลอยน้ำ */
const FL = { pink: { cols: ['#FFD6DD', '#FFB9C5', '#F491A5'], sh: '178,60,92', ray: 'rgba(222,96,126,.4)' }, white: { cols: ['#FFFFFA', '#FFF8E8', '#F3E0B6'], sh: '158,118,62', ray: 'rgba(222,178,104,.5)' } };
const anther = (c) => { for (let i = 0; i < 5; i++) { c.save(); c.rotate((i * TAU) / 5 + 0.6); P(c, 'M0 0 L0 -.27', null, '#F2A93A', 0.045); E(c, 0, -0.3, 0.07, 0.08, '#FFC94F'); E(c, -0.02, -0.33, 0.028, 0.026, '#FFF0B4'); c.restore(); } E(c, 0, 0, 0.09, 0.09, '#FFD766'); };
const floaty = (c, x, y, r, q, rot) => { ground(c, x, y + r * 0.3, r * 1.12, r * 0.62, 0.32, POND); bloom(c, x, y, r, { at: 5, d: ROUND, sy: 0.6, rot, eye: anther, ...q }); };

const STONE = { sh: '92,66,62' };
/** หินก้อนมน: ทรง d · [ซ้าย, บน, ขวา, ล่าง] */
export function rock(c, d, [x0, y0, x1, y1], cols = ['#F0E3D5', '#CFBDAF', '#A89489', '#8C786F'], k = 1) {
  const w = x1 - x0, h = y1 - y0, p = solid(c, d, G(c, x0 + w * 0.3, y0, x0 + w * 0.62, y1, cols[0], [0.36, cols[1]], [0.74, cols[2]], cols[3]), { ...STONE, ao: 0.42, aw: 7 * k, lo: 0.26, lw: 9 * k, hi: 0.4, hw: 4 * k });
  inside(c, p, () => {
    const g = c.createRadialGradient(x0 + w * 0.34, y0 + h * 0.3, 0, x0 + w * 0.34, y0 + h * 0.3, w * 0.52); g.addColorStop(0, 'rgba(255,248,236,.62)'); g.addColorStop(1, 'rgba(255,248,236,0)'); c.fillStyle = g; c.fillRect(x0, y0, w, h);
    const r = rnd(Math.round(x0 * 7 + w)); for (let i = 0; i < 13; i++) { const u = r(), v = r(); E(c, x0 + w * (0.1 + 0.8 * u), y0 + h * (0.2 + 0.7 * v), (2.2 + (i % 3)) * k, (1.5 + (i % 2)) * k, i % 3 ? 'rgba(110,84,76,.2)' : 'rgba(255,250,240,.4)', 0.3); }
    gloss(c, x0 + w * 0.3, y0 + h * 0.24, w * 0.12, h * 0.08, -0.45, 0.6, '255,250,238');
  });
  return p;
}
/** มอสเกาะหิน (อยู่ในรูปหิน) */
export const moss = (c, p, pts) => inside(c, p, () => { const q = cloud(pts, 0.6); solid(c, q, G(c, pts[0][0], Math.min(...pts.map((a) => a[1])), pts[0][0], Math.max(...pts.map((a) => a[1])), '#CBE068', '#A2C74C', '#7CAA40'), { ao: 0.34, aw: 5, lo: 0.24, lw: 6, hi: 0.5, hw: 3.4 }); });

export const WATER = {
  'lily-one': art(0.25, 112, 300, [0, 246, 222, 352], (c) => pad(c, 112, 298, 104, 40, 62), { bob: 0.8, wave: [[0, 2, 30, 8]] }),
  'lily-three': art(0.25, 356, 300, [222, 214, 494, 352], (c) => { pad(c, 332, 256, 96, 36, 200); pad(c, 428, 282, 60, 23, -40); pad(c, 310, 312, 76, 29, 70); }, { bob: 0.7, wave: [[-6, 2, 38, 11]] }),
  'lotus-pink': art(0.21, 664, 338, [546, 176, 782, 374], (c) => { pad(c, 664, 340, 108, 28, 80, false); E(c, 664, 334, 84, 16, 'rgba(60,96,30,.3)'); lotus(c, 664, 332, LOTUS.pink); }, { bob: 0.8, wave: [[0, 2, 27, 7]] }),
  'lotus-white': art(0.21, 664, 338, [546, 176, 782, 374], (c) => { pad(c, 664, 340, 108, 28, 100, false); E(c, 664, 334, 84, 16, 'rgba(60,96,30,.3)'); lotus(c, 664, 332, LOTUS.white); }, { bob: 0.8, wave: [[0, 2, 27, 7]] }),
  // 5 ก้อนหินริมตลิ่ง
  'bank-rocks': art(0.19, 1290, 366, [1062, 126, 1520, 386], (c) => {
    ground(c, 1290, 366, 236, 16, 0.32, '46,60,110');
    for (const [x, y, l] of [[1172, 250, [[-98, 58], [-160, 48], [-52, 52]]], [1464, 290, [[-68, 58], [-112, 44], [-24, 46]]]]) { stem(c, [x, y + 20, x, y, x + 2, y - 14], 7, 1); for (const [d, n] of l) leaflet(c, x, y - 4, d, n, 0, 0.44); }
    const big = rock(c, 'M1190 352 C1182 250 1226 144 1322 142 C1402 142 1446 226 1448 352Z', [1186, 142, 1448, 352]); moss(c, big, [[1304, 160], [1318, 134], [1352, 128], [1384, 138], [1412, 160], [1430, 188], [1420, 206], [1404, 216], [1384, 198], [1362, 184], [1336, 176]]);
    const left = rock(c, 'M1072 340 C1072 282 1110 246 1172 246 C1236 246 1278 290 1276 340 C1272 368 1240 370 1172 370 C1102 370 1074 364 1072 340Z', [1072, 246, 1276, 370]); moss(c, left, [[1146, 298], [1164, 272], [1196, 264], [1232, 254], [1250, 268], [1230, 288], [1204, 304], [1180, 312], [1156, 314]]); moss(c, left, [[1096, 352], [1104, 326], [1128, 314], [1152, 326], [1144, 350], [1130, 372], [1102, 374]]);
    rock(c, 'M1355 344 C1360 304 1394 282 1432 282 C1476 282 1510 314 1510 346 C1508 370 1480 373 1432 373 C1386 373 1354 370 1355 344Z', [1355, 282, 1510, 373]);
    rock(c, 'M1255 352 C1256 330 1276 319 1298 319 C1322 319 1342 336 1342 354 C1340 372 1320 376 1298 376 C1274 376 1254 372 1255 352Z', [1255, 319, 1342, 376], undefined, 0.7);
  }, { top: [[-18, 28, 41]] }),
  // 6 เป็ดน้อย · 9 กบน้อยบนใบบัว = critters.js (ขยับได้)
  'float-pink': art(0.2, 836, 662, [686, 576, 960, 740], (c) => { floaty(c, 762, 640, 70, FL.pink, 4); floaty(c, 894, 690, 55, FL.pink, -14); }, { bob: 0.7, wave: [[-15, -2, 18, 7], [11.6, 8, 14.5, 5.500]] }),
  'float-white': art(0.2, 836, 662, [686, 576, 960, 740], (c) => { floaty(c, 892, 634, 54, FL.white, -8); floaty(c, 768, 676, 70, FL.white, 18); }, { bob: 0.7, wave: [[-13.6, 5, 18, 7], [11.2, -3, 14.5, 5.500]] }),
};
