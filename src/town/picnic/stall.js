// src/town/picnic/stall.js
// ─────────────────────────────────────────────────────────────
// ซุ้มขนมลานปิกนิก (ผู้ใช้ 24 ธ.ค. 2026 · แบบ "ซุ้มขนมปิกนิกแมวชมพูครีม") — หลังคาหูแมว กันสาดหยัก ตู้โชว์ โถน้ำสามหัวกด
//   26 ธ.ค.: ต่อซุ้มออกทางขวา (STALL.ext) เพิ่มโถน้ำเป็น 6 · ตู้ขนมชั้นละ 3 อย่าง (แบบ "ซุ้มปิกนิกหูแมวกับเครื่องดื่มหกโถ")
//   ในตู้โชว์เป็นภาพขนมเมนูจริง · แก้วบนชั้นเป็นแก้วใบเดียวกับที่เสิร์ฟ · หุ่นหยิบแล้วชิ้นนั้นหายจากตู้จริง (CASE)
//   บานกระจกเลื่อนขึ้นตอนหุ่นหยิบ (open) · หัวกดยุบตอนกดน้ำ (press) · น้ำในโถไหวตาม
// วาดด้วยพิกเซลของแผ่นแบบ (1534×1025) ย่อ S เท่า · ไม่มีเส้นขอบตัด
// ─────────────────────────────────────────────────────────────
import { cached, GY } from '../world.js';
import { G, P, E, R, inside, paw, TAU } from '../cafe/parts.js';
import { drawDish, drawPour, JUICE } from './food.js';
import { daisy } from './food2.js';
import { STALL, TAPS, TAP0, TAP_GAP } from './spots.js';

export const S = STALL.k, FOOT = GY - 4;
const X = STALL.ext, XM = X / 2;   // ต่อขวาเท่าไร (พิกเซลแผ่นแบบ) · กลางซุ้มเลื่อนไปครึ่งหนึ่ง
/** พิกัดแผ่นแบบ → พิกัดโลก */
export const wx = (x) => STALL.x + (x - 766) * S, wy = (y) => FOOT - (1003 - y) * S;
const toRef = (c) => { c.translate(STALL.x, FOOT); c.scale(S, S); c.translate(-766, -1003); };
/** ช่องขนมในตู้ [x, ฐานจาน] · หัวกด · แก้วบนชั้น (พิกัดแผ่นแบบ) */
// ช่องที่สองของแต่ละเมนู = ของในสต็อกหลังจานที่โชว์ (สั่งซ้ำสองชิ้น หุ่นหยิบออกมาพร้อมกันได้) ไม่ได้วาดในตู้
const SHELF = [['onigiri', 'flowerwaffle', 'fruitsand'], ['nekosand', 'tailcroissant', 'flowertart']];
export const CASE = Object.fromEntries(SHELF.flatMap((l, j) => l.map((id, i) => [id, [[352 + i * 163, j ? 711 : 587], [378 + i * 163, j ? 711 : 587]]])));
export const DISH_K = 0.66;                     // ขนาดจานในตู้ (ต่อหน่วยภาพ 200) ในพิกัดแผ่นแบบ
const row = (x0, gap) => Object.fromEntries(TAPS.map((id, i) => [id, x0 + i * gap]));
export const TAP = row(TAP0, TAP_GAP), SPOUT = 672, CUP_Y = 752;
export const RACK = row(984, 65), RACK_Y = 459, CUP_K = 0.6;

const CREAM = ['#FFFCF2', '#FFF0D8', '#F0D6B4'], PINK = ['#FFC3CB', '#FBA8B4', '#EC8C9C'], WD = ['#FAD09A', '#EDB06C', '#D0904F'], GRN = ['#DCE9AE', '#BDD28A', '#96B266'];
const TX = [178, 316, 443, 572, 702, 825, 948, 1078, 1208, 1337, 1464, 1602], BX2 = [154, 277, 411, 550, 692, 826, 954, 1088, 1230, 1369, 1503, 1626], END = TX.length - 2;
const bandY = (x) => 222 + ((x - 767 - XM) / (590 + XM)) ** 2 * 44 + Math.max(0, Math.abs(x - 767 - XM) - 440 - XM) ** 2 * 0.0011;

function planks(c, x0, x1, y0, y1, step, col = 'rgba(214,104,126,.34)') {
  for (let x = x0 + step * 0.5; x < x1; x += step) { c.fillStyle = col; c.fillRect(x, y0, 3.2, y1 - y0); c.fillStyle = 'rgba(255,236,236,.42)'; c.fillRect(x + 3.2, y0, 2.6, y1 - y0); }
}
function jar(c, x, id) {
  const [a, b] = JUICE[id];
  R(c, x - 38, 556, 76, 112, 13, 'rgba(235,246,250,.72)');
  const body = new Path2D(); body.roundRect(x - 34, 582, 68, 82, [4, 4, 11, 11]); P(c, body, id === 'watermelon' ? G(c, 0, 582, 0, 664, '#FF9088', '#FF9A8C', '#FBE2BC', '#C4E084', '#A6D05C') : G(c, 0, 582, 0, 664, a, b));
  inside(c, body, () => {
    if (id === 'honeylemon') { E(c, x + 1, 612, 27, 27, '#FFF7CE'); E(c, x + 1, 612, 23, 23, '#FFE05A'); for (let i = 0; i < 8; i++) { const g = (i / 8) * TAU; P(c, `M${x + 1} 612 L${x + 1 + Math.cos(g) * 23} ${612 + Math.sin(g) * 23}`, null, 'rgba(255,250,214,.9)', 3); } }
    else if (id === 'lychee') for (const [u, v] of [[-13, 616], [13, 612]]) { E(c, x + u, v, 17, 17, G(c, x + u - 10, v - 14, x + u + 10, v + 14, '#FFFDFA', '#FFE9E2', '#F6C9C2')); E(c, x + u - 5, v - 6, 4, 3, '#fff'); }
    else if (id === 'chamomile') { daisy(c, x - 11, 610, 0.86, 0.2); daisy(c, x + 14, 632, 0.8, 0.5); }
    else if (id === 'grapesoda') { for (const [u, v] of [[-16, 606], [0, 604], [16, 607], [-8, 620], [8, 621], [0, 635]]) { E(c, x + u, v, 9.5, 9.5, G(c, x + u - 6, v - 9, x + u + 6, v + 9, '#C07AD8', '#8A3C9C', '#6E2A84')); E(c, x + u - 3, v - 3.5, 3, 2, 'rgba(255,255,255,.8)'); } P(c, `M${x} 596 C${x + 2} 588 ${x + 12} 586 ${x + 15} 592`, null, '#8CC04E', 3.4); E(c, x - 9, 594, 8, 4.6, '#8CC04E', null, 0, 0.4); }
    else if (id === 'watermelon') { P(c, `M${x - 25} 620 Q${x} 648 ${x + 25} 620 L${x + 20} 616 L${x - 20} 616Z`, '#6FB04A'); P(c, `M${x - 22} 617 Q${x} 641 ${x + 22} 617Z`, '#F2F7D0'); P(c, `M${x} 590 L${x + 20} 615 Q${x} 635 ${x - 20} 615Z`, G(c, 0, 590, 0, 632, '#FF8C80', '#EE5656')); for (const [u, v] of [[-8, 614], [8, 614], [0, 604], [0, 622]]) E(c, x + u, v, 1.8, 3, '#6B3328'); }
    else { P(c, `M${x - 24} 632 C${x - 18} 604 ${x + 10} 594 ${x + 26} 600 C${x + 22} 626 ${x - 4} 640 ${x - 24} 632Z`, 'rgba(88,130,44,.6)'); P(c, `M${x - 22} 630 Q${x} 612 ${x + 22} 603`, null, 'rgba(206,226,150,.6)', 2.4); }
    c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x - 34, 580, 68, 6);
  });
  R(c, x - 31, 566, 8, 84, 4, 'rgba(255,255,255,.72)');
  c.fillStyle = G(c, x - 40, 0, x + 40, 0, '#F3E3CC', '#FFFFFA', '#E9D3B6'); c.beginPath(); c.roundRect(x - 40, 549, 80, 18, 8); c.fill(); P(c, `M${x - 34} 551 C${x - 26} 538 ${x + 26} 538 ${x + 34} 551Z`, G(c, 0, 538, 0, 552, '#FFFFFC', '#FBEAD2')); E(c, x, 536, 10.5, 10, G(c, x - 6, 528, x + 6, 546, '#FFFFFF', '#F2DDC0'));
}
function base(c) {
  c.save(); toRef(c); c.lineCap = c.lineJoin = 'round';
  // เงาบนหญ้า
  c.save(); c.translate(766 + XM, 1003); c.scale(1 + XM / 680, 0.052); const sh = c.createRadialGradient(0, 0, 300, 0, 0, 680); sh.addColorStop(0, 'rgba(44,70,22,.36)'); sh.addColorStop(1, 'rgba(44,70,22,0)'); c.fillStyle = sh; c.fillRect(-690, -690, 1380, 1380); c.restore();
  // ผนังใน
  c.fillStyle = G(c, 0, 330, 0, 720, '#E98FA0', '#F7A6B3', '#FBB4BE'); c.fillRect(236, 320, 1062 + X, 400); planks(c, 236, 1298 + X, 320, 720, 57);
  c.fillStyle = G(c, 0, 330, 0, 450, 'rgba(150,50,84,.34)', 'rgba(150,50,84,0)'); c.fillRect(236, 330, 1062 + X, 130);
  // ชั้นวางแก้ว
  P(c, 'M940 488 L956 520 L966 520 L960 488Z M1353 488 L1337 520 L1327 520 L1333 488Z', '#C98A4E'); c.fillStyle = 'rgba(150,50,84,.2)'; c.fillRect(930, 490, 433, 12);
  R(c, 922, 459, 449, 31, 9, G(c, 0, 459, 0, 490, ...WD)); R(c, 928, 461, 437, 7, 4, 'rgba(255,240,208,.75)');
  // เสา + ค้ำโค้ง
  for (const m of [1, -1]) {
    c.save(); if (m < 0) { c.translate(1533 + X, 0); c.scale(-1, 1); }
    P(c, 'M247 516 C250 446 296 402 362 374 L296 366 C262 388 244 416 243 452Z', G(c, 244, 520, 350, 370, '#D0904F', '#EDB06C', '#DB9C58'));
    P(c, 'M194 730 L194 470 C194 420 200 392 208 364 L262 364 C250 396 244 424 244 474 L244 730Z', m > 0 ? G(c, 194, 0, 246, 0, '#D0904F', '#F3BD7E', '#E0A25E') : G(c, 194, 0, 246, 0, '#FAD09A', '#EDB06C', '#C98A4E'));
    P(c, 'M206 720 L206 476 C206 430 210 402 218 380', null, 'rgba(255,238,204,.5)', 5);
    R(c, 176, 512, 76, 37, 13, G(c, 0, 512, 0, 549, ...GRN)); R(c, 184, 516, 58, 8, 4, 'rgba(255,255,236,.6)');
    c.restore();
  }
  // เคาน์เตอร์ด้านหน้า
  R(c, 186, 770, 1162 + X, 186, 14, G(c, 186, 0, 1348 + X, 0, '#EF92A2', '#FBACB7', '#FFBDC5', '#FBACB7')); planks(c, 190, 1344 + X, 812, 944, 64); c.fillStyle = G(c, 0, 812, 0, 850, 'rgba(150,50,84,.26)', 'rgba(150,50,84,0)'); c.fillRect(186, 812, 1162 + X, 40);
  R(c, 186, 776, 1162 + X, 38, 12, G(c, 0, 776, 0, 814, ...GRN)); R(c, 200, 782, 1134 + X, 7, 3, 'rgba(255,255,236,.5)');
  R(c, 178, 934, 1178 + X, 69, 28, G(c, 0, 934, 0, 1003, ...CREAM)); R(c, 196, 941, 1142 + X, 12, 6, 'rgba(255,255,255,.75)');
  // ป้ายอุ้งเท้า (กลางซุ้ม)
  c.save(); c.translate(XM, 0);
  const pd = new Path2D(); for (const [x, y, r] of [[766, 876, 50], [722, 868, 23], [743, 846, 25], [789, 846, 25], [810, 868, 23], [726, 896, 25], [806, 896, 25]]) { pd.moveTo(x + r, y); pd.arc(x, y, r, 0, TAU); }
  c.save(); c.translate(0, 6); P(c, pd, 'rgba(150,50,84,.3)'); c.restore(); P(c, pd, G(c, 700, 830, 830, 940, '#FFFFFA', '#FFF0DA')); paw(c, 766, 879, 4.9, '#F792A2');
  c.restore();
  // พื้นเคาน์เตอร์
  R(c, 160, 704, 1212 + X, 76, 32, G(c, 0, 744, 0, 780, '#FBE3BE', '#E9C391')); R(c, 160, 704, 1212 + X, 46, 24, G(c, 0, 704, 0, 750, '#FFF2DC', '#FFFCF0')); c.fillStyle = 'rgba(180,120,70,.18)'; c.fillRect(252, 726, 536, 8);
  // ตู้โชว์: โครง + ด้านใน + ชั้น
  const fr = P(c, 'M244 731 L244 590 C244 490 292 433 380 433 L650 433 C738 433 787 490 787 572 L787 731Z', G(c, 244, 433, 787, 731, '#FFFFFA', '#FFF3DE', '#EED3B0')); inside(c, fr, () => P(c, 'M250 590 C252 496 298 439 380 439 L650 439', null, '#FFFFFF', 5));
  const inn = P(c, INNER, G(c, 0, 452, 0, 712, '#EBD0D4', '#E0BFC6', '#F0DAD9'));
  inside(c, inn, () => { c.fillStyle = G(c, 0, 452, 0, 520, 'rgba(255,240,206,.85)', 'rgba(255,240,206,0)'); c.fillRect(250, 450, 530, 90); P(c, 'M262 712 L286 690 L746 690 L768 712Z', '#FFF3E4'); P(c, 'M262 604 L290 572 L742 572 L768 604Z', G(c, 0, 572, 0, 604, '#F3DCD6', '#FFFAF2')); c.fillStyle = 'rgba(150,80,90,.16)'; c.fillRect(262, 610, 508, 12); });
  R(c, 262, 594, 506, 14, 4, G(c, 0, 594, 0, 608, '#FFFFFC', '#EED6BE'));
  // โถน้ำ + แท่นไม้
  R(c, 800, 662, 258 + X, 48, 10, G(c, 0, 662, 0, 710, ...WD)); R(c, 806, 665, 246 + X, 8, 4, 'rgba(255,240,208,.75)'); c.fillStyle = 'rgba(120,70,30,.2)'; c.fillRect(806, 704, 246 + X, 7);
  for (const id of TAPS) jar(c, TAP[id], id);
  // เครื่องคิดเงิน
  c.save(); c.translate(X, 0);
  c.fillStyle = 'rgba(160,100,60,.2)'; c.fillRect(1078, 718, 176, 8);
  R(c, 1164, 592, 28, 26, 4, '#E9CFAE'); R(c, 1122, 550, 112, 50, 11, G(c, 0, 550, 0, 600, ...CREAM)); R(c, 1131, 558, 94, 33, 6, G(c, 0, 558, 0, 591, '#CFE9DC', '#A9D3C2')); paw(c, 1178, 574, 1.25, '#FFFFFF');
  P(c, 'M1100 612 L1228 612 C1238 612 1242 616 1243 626 L1250 704 C1250 716 1244 721 1234 721 L1084 721 C1074 721 1068 716 1070 704 L1086 626 C1088 616 1092 612 1100 612Z', G(c, 0, 612, 0, 721, '#FFFCF0', '#FFF0D8', '#E8CDA8')); P(c, 'M1074 688 L1248 688 L1250 706 C1250 716 1244 721 1234 721 L1084 721 C1074 721 1068 716 1070 704Z', 'rgba(206,160,110,.3)');
  for (const [x, y] of [[1162, 628], [1197, 628], [1160, 655], [1197, 655]]) { R(c, x, y, 28, 20, 5, G(c, 0, y, 0, y + 20, '#FFC6CC', '#F29CAA')); }
  R(c, 1098, 632, 46, 34, 6, '#F6DFC0'); E(c, 1121, 649, 8, 8, '#BDD28A');
  c.restore();
  // หลังคาหูแมว
  const roof = P(c, `M260 176 C282 104 310 40 338 20 C356 8 376 13 394 23 C438 48 480 78 512 102 C${680 + X * 0.33} 54 ${856 + X * 0.67} 54 ${1022 + X} 102 C${1056 + X} 78 ${1098 + X} 48 ${1140 + X} 23 C${1158 + X} 13 ${1178 + X} 8 ${1196 + X} 20 C${1224 + X} 40 ${1252 + X} 104 ${1274 + X} 176 C${1316 + X} 200 ${1350 + X} 236 ${1360 + X} 286 L174 286 C184 236 218 200 260 176Z`, G(c, 0, 10, 0, 290, '#FFFDF4', '#FFF4DE', '#F6E0BE'));
  inside(c, roof, () => {
    c.fillStyle = G(c, 170, 0, 560, 0, 'rgba(206,150,104,.3)', 'rgba(206,150,104,0)'); c.fillRect(160, 0, 420, 300); c.fillStyle = G(c, 0, 150, 0, 262, 'rgba(206,150,104,0)', 'rgba(206,150,104,.24)'); c.fillRect(160, 150, 1220 + X, 140);
    P(c, `M560 96 C${700 + X * 0.33} 66 ${860 + X * 0.67} 66 ${980 + X} 98`, null, 'rgba(255,255,255,.95)', 9);
  });
  P(c, 'M312 156 C322 108 338 74 352 62 C360 56 368 60 376 64 C404 80 432 100 453 118 C402 124 352 140 312 156Z', G(c, 312, 60, 440, 150, '#FFB9C4', '#F88FA1'));
  c.save(); c.translate(X, 0); P(c, 'M1222 156 C1212 108 1196 74 1182 62 C1174 56 1166 60 1158 64 C1130 80 1102 100 1081 118 C1132 124 1182 140 1222 156Z', G(c, 1222, 60, 1090, 150, '#FFC6CE', '#F999AA')); c.restore();
  // กันสาดลายทาง
  for (let i = 0; i <= END; i++) {
    const a = TX[i], b = TX[i + 1], q = BX2[i], r = BX2[i + 1], mid = (q + r) / 2, side = i === 0 || i === END ? 372 : 384;
    const ka = i === 0 ? 10 : 34, kb = i === END ? 10 : 34, d = `M${a} ${bandY(a) - 8} C${a + (q - a) * 0.6} ${bandY(a) + ka} ${q} ${i ? 288 : 304} ${q} 322 C${q} ${side} ${r} ${side} ${r} 322 C${r} ${i < END ? 288 : 304} ${b + (r - b) * 0.6} ${bandY(b) + kb} ${b} ${bandY(b) - 8}Z`;
    const p = P(c, d, i % 2 ? G(c, 0, 200, 0, 372, '#FFFBEE', '#FFF3DC', '#F7E0BC') : G(c, 0, 200, 0, 372, '#FFBCC6', '#FBA3B1', '#F28A9C'));
    inside(c, p, () => { c.fillStyle = i % 2 ? 'rgba(222,176,120,.24)' : 'rgba(214,84,112,.24)'; c.fillRect(140, 322, 1260 + X, 60); P(c, `M${q + 9} 322 C${q + 9} ${side - 12} ${r - 9} ${side - 12} ${r - 9} 322`, null, 'rgba(255,255,255,.34)', 5); if (i % END) P(c, `M${mid - 26} ${bandY(mid) + 6} Q${mid - 34} 270 ${mid - 36} 312`, null, 'rgba(255,255,255,.35)', 9); });
  }
  const band = new Path2D(); band.moveTo(174, 286); for (let x = 178; x <= 1356 + X; x += 14) band.lineTo(x, bandY(x) - 27 - (x < 200 || x > 1334 + X ? -10 : 0)); band.lineTo(1360 + X, 286); for (let x = 1356 + X; x >= 178; x -= 14) band.lineTo(x, bandY(x)); band.closePath();
  P(c, band, G(c, 0, 190, 0, 290, ...GRN)); c.beginPath(); for (let x = 210; x <= 1324 + X; x += 14) c[x === 210 ? 'moveTo' : 'lineTo'](x, bandY(x) - 20); c.strokeStyle = 'rgba(255,255,236,.6)'; c.lineWidth = 5; c.stroke();
  c.restore();
}
const INNER = 'M262 712 L262 590 C264 506 306 453 386 453 L645 453 C726 453 768 500 768 576 L768 712Z';
/** ขนมในตู้ (ข้าม slot ที่หุ่นหยิบไปแล้ว) */
function goods(c, gone) {
  c.save(); toRef(c);
  for (const id of SHELF.flat()) { if (gone.has(id + 0)) continue; const [x, y] = CASE[id][0]; c.save(); c.translate(x, y); c.scale(DISH_K, DISH_K); drawDish(c, id, 0); c.restore(); }
  c.restore();
}
const NONE = new Set();
/**
 * วาดซุ้มทั้งหลัง · st = { gone: Set('nekosand0'…) ชิ้นที่ถูกหยิบ, back: {key: 0..1} ชิ้นที่กำลังเติมกลับ, open: 0..1 บานกระจก, press: {id: 0..1}, cups: Set(id) แก้วที่หยิบไป }
 */
export function drawStall(c, camX, vw, t, st = {}) {
  if (STALL.right + 20 < camX || STALL.x - 150 > camX + vw) return;
  cached(c, 'pk:stall', STALL.x - 146, FOOT - 218, 292 + X * S, 230, base);
  const gone = st.gone || NONE, key = [...gone].sort().join(',');
  cached(c, 'pk:goods' + key, STALL.x - 116, wy(440), 126, 62, (q) => goods(q, gone));
  for (const k in st.back || {}) { if (k.at(-1) !== '0') continue; const id = k.slice(0, -1), [x, y] = CASE[id][+k.at(-1)], v = st.back[k], s = DISH_K * S * (v < 1 ? 1 + 0.25 * Math.sin(v * Math.PI) : 1) * Math.min(1, v * 1.6); c.save(); c.translate(wx(x), wy(y)); c.scale(s, s); drawDish(c, id, 0); c.restore(); }
  c.save(); toRef(c); c.lineCap = 'round';
  // แก้วบนชั้น
  for (const id in RACK) if (!st.cups?.has(id)) { c.save(); c.translate(RACK[id], RACK_Y); c.scale(CUP_K, CUP_K); cup(c, id); c.restore(); }
  // บานกระจกเลื่อนขึ้น
  const o = st.open || 0, up = o * 236, inn = new Path2D(INNER);
  c.save(); c.clip(inn); c.translate(0, -up);
  c.fillStyle = G(c, 262, 453, 768, 712, 'rgba(255,255,255,.34)', 'rgba(255,255,255,.06)', 'rgba(255,255,255,.2)'); c.fillRect(255, 440, 520, 280);
  P(c, 'M300 520 C316 490 338 474 362 470 M292 548 L290 560', null, 'rgba(255,255,255,.95)', 10); P(c, 'M640 453 L706 453 L560 712 L500 712Z', 'rgba(255,255,255,.14)'); P(c, 'M724 470 L744 486 L614 712 L596 712Z', 'rgba(255,255,255,.12)');
  c.restore();
  c.save(); c.clip(inn); R(c, 258, 700 - up, 514, 13, 5, G(c, 0, 700 - up, 0, 713 - up, '#FFFFFA', '#EBD0AE')); R(c, 478, 694 - up, 74, 11, 5, G(c, 0, 694 - up, 0, 705 - up, ...WD)); c.restore();
  // หัวกดน้ำ
  for (const id in TAP) { const x = TAP[id], pr = st.press?.[id] || 0; R(c, x - 6, 654, 12, 20, 3, G(c, x - 6, 0, x + 6, 0, '#E0C4A0', '#FFF6E6', '#D9BB95')); c.save(); c.translate(x, 640); c.rotate(-pr * 0.42); R(c, -11, -7 + pr * 3, 22, 25, 7, G(c, -11, 0, 11, 0, '#FFFFFC', '#FFF3DE', '#EACDA8')); E(c, 0, 5 + pr * 3, 5, 5, JUICE[id][1]); c.restore(); }
  c.restore();
}
/** แก้วเปล่าใบเดียวกับที่ใช้เสิร์ฟ */
function cup(c, id) { cachedCup(c, id); }
function cachedCup(c, id) { cached(c, 'pk:cup' + id, -58, -138, 116, 148, (q) => drawPour(q, id, 0)); }
export { cup as drawCup };
