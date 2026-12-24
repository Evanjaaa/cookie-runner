// src/town/cafe/table-art.js
// ─────────────────────────────────────────────────────────────
// โต๊ะร่ม + เก้าอี้คู่ 3 แบบ (ผู้ใช้ 22 ธ.ค. 2026 · ตามแบบ "ชุดโต๊ะคาเฟ่พาสเทลสามสไตล์") + ฉากลานอาหาร
//   ชมพู = พนักซี่โค้ง · มินต์ = พนักโค้งคานเดียว · ม่วงเหลือง = พนักกลีบทึบ
// หน่วยโลก · กลางโต๊ะที่พื้น = 0,0 · ขนาดพอดีตัวน้อง: เบาะสูง SEAT_H · ร่มกว้างคลุมหัวน้องทั้งสองที่นั่ง
// แยกสองชั้น: back (เก้าอี้ ขาโต๊ะ เสา ร่ม — อยู่หลังน้อง) / top (หน้าโต๊ะ — อยู่หน้าน้องที่นั่ง)
// ─────────────────────────────────────────────────────────────
import { cached } from '../world.js';
import { meadow } from '../town-grove.js';
import { spray } from '../roof-garden.js';
import { drawMenuBoard } from './street-art.js';
import { SEAT_DX, TABLES, TOP_RX, CANOPY_W } from './rules.js';
import { G, P, E, R, inside, paw, catShape, THEMES, WOOD, TAU } from './parts.js';

export const SEAT_H = 27;      // หน้าเบาะ
export const TOP_Y = -46;      // กลางหน้าโต๊ะ
export const CANOPY = { w: CANOPY_W, edge: -141, top: -199 };

/**
 * เก้าอี้ฝั่งขวา (พนักอยู่ขวา) · กลางเบาะ = 0 · style = ลายพนักของโต๊ะนั้น (0 ซี่ตั้ง · 1 คานขวาง · 2 หูแมว)
 * เสาพนักเป็นชิ้นเดียวกับขาหลัง และโคนพนักจมอยู่หลังเบาะทั้งสองข้าง — ไม่มีปลายไม้ลอยข้างเบาะ (ผู้ใช้ 22 ธ.ค.)
 */
function chair(c, th, style) {
  const [W0, W1, W2] = WOOD, leg = (x, dx, s = 1) => { P(c, `M${x - 2.8 * s} -20 H${x + 2.8 * s} L${x + dx + 2.1 * s} -1.4 Q${x + dx} 0.8 ${x + dx - 2.1 * s} -1.4Z`, G(c, x - 3, 0, x + 3, 0, W0, W1, W2)); };
  // ขาคู่ไกล (เข้มกว่า) → คาน → ขาคู่ใกล้
  for (const x of [-9.5, 11]) P(c, `M${x - 1.9} -19 H${x + 1.9} L${x + 1.4} -3.6 H${x - 1.4}Z`, G(c, 0, -19, 0, -3, '#A8714A', '#C08A5C'));
  R(c, -15.4, -10.8, 31, 3, 1.5, G(c, 0, -11, 0, -7.6, W1, W2)); leg(-15.6, -1.6); leg(15.8, 2.6);
  // พนัก: กรอบโค้งเอนหลัง โคนทั้งสองข้างอยู่หลังเบาะ
  const post = (d, w) => { P(c, d, null, W2, w); P(c, d, null, W1, w - 1.3); c.save(); c.translate(-0.7, -0.5); P(c, d, null, 'rgba(255,236,204,.75)', w * 0.24); c.restore(); };
  c.lineCap = c.lineJoin = 'round';
  if (style === 2) {   // หูแมวสองข้างบนกรอบ
    for (const [x, y, r] of [[14.2, -61, -0.1], [26, -58.6, 0.42]]) { c.save(); c.translate(x, y); c.rotate(r); P(c, 'M-5.4 5 Q-3.4 -4.6 0 -7.6 Q3.4 -4.6 5.4 5Z', G(c, 0, -8, 0, 5, W0, W1)); P(c, 'M-2.6 4 Q-1.6 -1.6 0 -3.6 Q1.6 -1.6 2.6 4Z', th.a); c.restore(); }
  }
  const frame = 'M7.6 -22 C7.6 -36 6.6 -48 11.4 -57 C15.4 -64.6 27.4 -63.4 29 -54 C30.4 -45 21.6 -36 17.8 -20', gap = new Path2D(frame + ' Z');
  inside(c, gap, () => {
    if (style === 0) for (const d of ['M11.4 -20 C11.4 -36 12 -48 16.4 -60', 'M14.6 -20 C16.4 -36 19 -46 23 -61']) post(d, 2.6);
    else if (style === 1) for (const [y, h] of [[-52, 6.4], [-40, 5.4]]) P(c, `M4 ${y} Q17 ${y - 3.4} 32 ${y + 1.4} V${y + h + 1.4} Q17 ${y + h - 3.4} 4 ${y + h}Z`, G(c, 0, y - 3, 0, y + h, W0, W1, W2));
    else { R(c, 2, -66, 32, 50, 0, G(c, 6, 0, 30, 0, th.hi, th.a, th.a2)); R(c, 2, -66, 32, 50, 0, 'rgba(255,255,255,.28)'); c.save(); c.translate(17.4, -46); c.scale(0.86, 0.86); P(c, catShape, 'rgba(255,255,255,.85)'); c.restore(); }
  });
  post(frame, 4.6);
  // โครงเบาะ + เบาะนุ่ม (ทับโคนพนัก)
  R(c, -21, -22.8, 42.6, 5.6, 2.8, G(c, 0, -23, 0, -17, W0, W1, W2));
  const cu = P(c, 'M-21.6 -23 C-23.4 -29.4 -15 -30.4 0 -30.4 C15 -30.4 23.6 -29.4 22 -23 C21 -20.8 -20.6 -20.8 -21.6 -23Z', G(c, 0, -30.6, 0, -20.6, th.hi, th.a, th.a2));
  inside(c, cu, () => { P(c, 'M-17 -27 Q0 -30 16 -27.4', null, 'rgba(255,255,255,.55)', 1.5); P(c, 'M-21 -22.4 Q0 -20.6 21.4 -22.4', null, 'rgba(120,50,80,.16)', 1.6); });
}
function chairs(c, th, i) {
  for (const d of [-1, 1]) { c.save(); c.translate(d * SEAT_DX, 0); c.scale(d, 1); chair(c, th, i); c.restore(); }
}
/** เส้นตะเข็บร่มจากยอดลงถึงชาย ที่ x */
const seam = (x, y, rev) => { const T = CANOPY.top + 3; return rev ? `C${x * 0.93} ${y - 27} ${x * 0.56} ${T + 1} 0 ${T}` : `C${x * 0.56} ${T + 1} ${x * 0.93} ${y - 27} ${x} ${y}`; };
function canopy(c, th) {
  const W = CANOPY.w, X = [-W, -W * 0.69, -W * 0.26, W * 0.26, W * 0.69, W], Y = [-140, -144, -143, -143, -144, -140], D = [13, 14, 16, 14, 13], T = CANOPY.top + 3;
  E(c, 0, -143, W - 10, 7, th.deep); E(c, 0, -142, W - 18, 5, 'rgba(80,36,70,.32)');
  for (let i = 0; i < 5; i++) {
    const main = i % 2 === 0, a = X[i], b = X[i + 1], m = (a + b) / 2, ya = Y[i], yb = Y[i + 1], bot = Math.max(ya, yb) + D[i];
    const p = new Path2D(`M0 ${T} ${seam(a, ya)} C${a + (b - a) * 0.02} ${bot + 1} ${b - (b - a) * 0.02} ${bot + 1} ${b} ${yb} ${seam(b, yb, true)}Z`);
    P(c, p, G(c, m * 0.4 - 20, T, m + 14, bot, ...(main ? [th.hi, th.a, th.a2] : ['#FFFFFF', th.b, th.b2])));
    inside(c, p, () => {   // ชายร่มเข้มลง + เงาตะเข็บ
      P(c, `M${a} ${ya - 4} Q${m} ${ya + 5} ${b} ${yb - 4} L${b + 4} ${bot + 6} L${a - 4} ${bot + 6}Z`, main ? th.a2 : th.b2);
      P(c, `M${a} ${ya - 4} Q${m} ${ya + 5} ${b} ${yb - 4}`, null, 'rgba(255,255,255,.7)', 1.3);
      P(c, `M0 ${T} ${seam(b, yb)}`, null, 'rgba(120,56,90,.14)', 5);
    });
  }
  // แสงบนหลังร่ม (อยู่ในเนื้อผ้า)
  P(c, `M${-W * 0.72} -158 C${-W * 0.57} -180 ${-W * 0.33} -190 ${-W * 0.17} -192`, null, 'rgba(255,255,255,.5)', 3.4);
  for (let i = 1; i < 5; i++) { E(c, X[i], Y[i] + 1, 2.6, 2.6, '#E3A956'); E(c, X[i] - 0.6, Y[i] + 0.2, 1.3, 1.2, '#FFF3C4'); }
  E(c, 0, -205, 6.6, 6.6, G(c, -5, -211, 5, -199, '#FFF2C8', '#F6C98B', '#CE8F55')); E(c, -2, -207.6, 2.2, 1.6, 'rgba(255,255,255,.9)');
  R(c, -5, -200.5, 10, 4, 2, G(c, 0, -201, 0, -196, '#FFE4AE', '#CE8F55'));
}
function base(c) {
  P(c, 'M-20 0 C-20 -9 -8 -12 -3.6 -14 L-3.6 -42 L3.6 -42 L3.6 -14 C8 -12 20 -9 20 0 C16 2 13 0 12 -2 C8 -6 -8 -6 -12 -2 C-13 0 -16 2 -20 0Z', G(c, -8, 0, 8, 0, WOOD[0], WOOD[1], WOOD[2]));
  P(c, 'M-1.6 -38 V-16', null, 'rgba(255,255,255,.5)', 1.4);
}
/** เก้าอี้ ขาโต๊ะ เสา ร่ม (หลังน้องที่นั่ง · หลังหน้าโต๊ะ) */
export function drawSetBack(c, i) {
  const th = THEMES[i];
  cached(c, 'cafe:chairs:' + i, -SEAT_DX - 52, -80, SEAT_DX * 2 + 104, 92, (g) => {
    g.lineCap = g.lineJoin = 'round';
    E(g, 0, 2, SEAT_DX + 34, 9, 'rgba(84,44,108,.15)'); for (const x of [-SEAT_DX, 0, SEAT_DX]) E(g, x, 1, 25, 4.6, 'rgba(84,44,108,.17)');
    chairs(g, th, i); base(g);
  }, 3);
}
/** เสา + ร่ม (หน้าหุ่นยนต์ที่ยืนหลังโต๊ะ) */
export function drawSetRoof(c, i) {
  const th = THEMES[i];
  cached(c, 'cafe:roof:' + i, -CANOPY.w - 4, -216, CANOPY.w * 2 + 8, 178, (g) => {
    g.lineCap = g.lineJoin = 'round';
    R(g, -2.7, -190, 5.4, 146, 2.7, G(g, -3, 0, 3, 0, WOOD[0], WOOD[1], WOOD[2])); R(g, -2.7, -146, 5.4, 16, 0, 'rgba(90,40,70,.26)');
    canopy(g, th);
  }, 3);
}
/** ก้านร่มท่อนเหนือโต๊ะ + วงแหวนด้านหน้า — วาดทับแขนหุ่นที่เอื้อมมาจากหลังเสา (ผู้ใช้ 22 ธ.ค.: แขนทะลุร่ม) */
export function drawSetPole(c, i) {
  cached(c, 'cafe:pole:' + i, -8, -124, 16, 80, (g) => {
    const hy = TOP_Y - 0.6; g.lineCap = 'round';
    P(g, `M-2.7 -124 H2.7 V${hy - 0.1} Q0 ${hy + 1.5} -2.7 ${hy - 0.1}Z`, G(g, -3, 0, 3, 0, WOOD[0], WOOD[1], WOOD[2])); P(g, `M-2.7 ${hy - 5} H2.7 V${hy - 0.1} Q0 ${hy + 1.5} -2.7 ${hy - 0.1}Z`, G(g, 0, hy - 5, 0, hy + 1, 'rgba(110,60,40,0)', 'rgba(110,60,40,.34)'));
    g.beginPath(); g.ellipse(0, hy, 6.3, 2.2, 0, 0.12 * Math.PI, 0.88 * Math.PI); g.strokeStyle = G(g, -6, 0, 6, 0, '#FFF3CC', '#EFC27A', '#C98B4C'); g.lineWidth = 1.7; g.stroke();
  }, 3);
}
/** หน้าโต๊ะ (หน้าน้องที่นั่ง) */
export function drawSetTop(c, i) {
  const th = THEMES[i];
  const w = TOP_RX;
  cached(c, 'cafe:top:' + i, -w - 6, -63, w * 2 + 12, 32, (g) => {
    g.lineCap = g.lineJoin = 'round';
    P(g, `M${-w} -46 C${-w} -34 ${-w * 0.56} -31 0 -31 C${w * 0.56} -31 ${w} -34 ${w} -46Z`, G(g, 0, -46, 0, -31, '#F7DDBE', '#E9C095', '#C98F63'));
    P(g, `M${0.6 - w} -43.4 C${4 - w} -35.4 ${-w * 0.52} -33.1 0 -33.1 C${w * 0.52} -33.1 ${w - 4} -35.4 ${w - 0.6} -43.4`, null, th.a, 1.9);
    E(g, 0, TOP_Y, w, 10.2, G(g, -w * 0.83, -56, w * 0.62, -36, '#FFFFFF', '#FFF8EA', '#F6E2C8'));
    g.beginPath(); g.ellipse(0, TOP_Y, w - 4.4, 8.1, 0, 0, TAU); g.strokeStyle = th.hi; g.lineWidth = 1.6; g.stroke();
    P(g, `M${-w * 0.79} -51 Q${-w * 0.46} -54.7 ${-w * 0.12} -54.9`, null, 'rgba(255,255,255,.95)', 1.5);
    // รูกลางโต๊ะ + ก้านร่มเสียบลงไป (ท่อนบนอยู่ใน drawSetRoof หลังโต๊ะ ท่อนนี้ต่อลงมาถึงรู) + วงแหวนทองเหลืองคาดหน้าก้าน (ผู้ใช้ 22 ธ.ค.)
    const hy = TOP_Y - 0.6; E(g, 1.6, hy + 1.5, 10.4, 2.7, 'rgba(120,70,60,.2)'); E(g, 0, hy, 7.4, 2.7, G(g, -7, 0, 7, 0, '#FFE9B8', '#E6B066', '#B9793F')); E(g, 0, hy - 0.3, 5.2, 1.7, '#7A4A34');
    P(g, `M-2.7 ${hy - 13} H2.7 V${hy - 0.1} Q0 ${hy + 1.5} -2.7 ${hy - 0.1}Z`, G(g, -3, 0, 3, 0, WOOD[0], WOOD[1], WOOD[2])); P(g, `M-2.7 ${hy - 5} H2.7 V${hy - 0.1} Q0 ${hy + 1.5} -2.7 ${hy - 0.1}Z`, G(g, 0, hy - 5, 0, hy + 1, 'rgba(110,60,40,0)', 'rgba(110,60,40,.34)'));
    g.beginPath(); g.ellipse(0, hy, 6.3, 2.2, 0, 0.12 * Math.PI, 0.88 * Math.PI); g.strokeStyle = G(g, -6, 0, 6, 0, '#FFF3CC', '#EFC27A', '#C98B4C'); g.lineWidth = 1.7; g.stroke();
  }, 3);
}

// ── ฉากลานอาหาร (แทนบ้านสองหลัง) ────────────────────────────────
function fence(c, x0, x1) {
  for (const h of [14, 33]) R(c, x0, -h, x1 - x0, 5, 2, '#E3C6CC');
  for (let x = x0 + 4; x < x1 - 6; x += 17) {
    P(c, `M${x} 0 V-37 Q${x + 5.5} -47 ${x + 11} -37 V0Z`, G(c, 0, -44, 0, 0, '#FFFDF3', '#FBE3E1', '#E3C0D2'));
    E(c, x + 5.5, -30, 1.5, 1.5, '#E6AD63');
  }
}
function planter(c, x, i) {
  c.save(); c.translate(x, 0);
  E(c, 0, 1, 25, 4, 'rgba(84,44,108,.18)');
  for (const [dx, dy, s, d] of [[-10, -27, 0.86, -1], [10, -27, 0.86, 1], [0, -34, 1.05, 1]]) spray(c, dx, dy, s, d);
  P(c, 'M-20 -24 H20 L16.5 -2 Q16 0 13 0 H-13 Q-16 0 -16.5 -2Z', G(c, -20, 0, 20, 0, THEMES[i].hi, THEMES[i].a, THEMES[i].a2));
  R(c, -22, -27, 44, 6, 3, G(c, 0, -27, 0, -21, '#FFFDF4', '#F1D5B8'));
  c.save(); c.translate(0, -10); P(c, catShape, 'rgba(255,255,255,.75)'); c.restore();
  c.restore();
}
/** ไฟราวลูกกลมห้อยระหว่างเสา: จุดของหลอดไฟ (แสงกลางคืน town-districts.js ใช้ชุดเดียวกัน) */
const GAP = TABLES[1].x - TABLES[0].x, POSTS = [-GAP - 115, -GAP / 2, GAP / 2, GAP + 115];   // เสาไฟราว: ปลายสองข้าง + กึ่งกลางระหว่างโต๊ะ
export const PATIO_R = GAP + 200;
export const BULBS = (() => {
  const out = [], posts = POSTS;
  for (let k = 0; k < 3; k++) for (let i = 1; i < 11; i++) { const u = i / 11; out.push([posts[k] + (posts[k + 1] - posts[k]) * u, -226 + 62 * u * (1 - u)]); }
  return out;
})();
export function drawPatio(c) {
  fence(c, POSTS[0] - 12, POSTS[3] + 12);
  const beds = Math.round((POSTS[3] - POSTS[0]) / 116), bw = (POSTS[3] - POSTS[0]) / beds;
  for (let i = 0; i < beds; i++) meadow(c, POSTS[0] + (i + 0.5) * bw + (i % 2 ? 8 : -8), 1, bw - 4, 3 * i + 7);
  // เสาไฟราวสี่ต้น
  for (const x of POSTS) {
    E(c, x, 1, 12, 3, 'rgba(84,44,108,.2)');
    R(c, x - 2.6, -226, 5.2, 226, 2.6, G(c, x - 3, 0, x + 3, 0, '#C9B0EC', '#A78AD6', '#7F62B4')); R(c, x - 7, -7, 14, 7, 3, '#8E70C2');
    E(c, x, -229, 5.4, 5.4, G(c, 0, -234, 0, -223, '#FFF3C4', '#F0BE72', '#CB8E50'));
  }
  const wire = POSTS;
  for (let k = 0; k < 3; k++) P(c, `M${wire[k]} -226 Q${(wire[k] + wire[k + 1]) / 2} -195 ${wire[k + 1]} -226`, null, '#9B7BC8', 1.3);
  BULBS.forEach(([x, y], i) => { R(c, x - 1.6, y, 3.2, 3.4, 1, '#C99556'); E(c, x, y + 7, 4.2, 4.8, G(c, x - 3, y + 3, x + 3, y + 12, '#FFFFFF', ['#FFD9E4', '#D9F2DC', '#FFEFB8'][i % 3], ['#F49AB4', '#8DCBA0', '#F3C466'][i % 3])); E(c, x - 1.3, y + 5.2, 1.3, 1.1, '#fff'); });
  planter(c, POSTS[1], 0); planter(c, POSTS[2], 2);
  c.save(); c.translate(POSTS[0] - 36, 0); drawMenuBoard(c); c.restore();   // ป้ายเมนูอยู่ซ้ายเสา ไม่ชิดเก้าอี้ (ผู้ใช้ 22 ธ.ค.)
  planter(c, POSTS[3], 1);
}
/** ไอคอนโต๊ะร่มจิ๋วบนแผนที่เรือ */
export function drawCafeIcon(c) { c.save(); c.scale(0.92, 0.92); drawSetBack(c, 0); drawSetRoof(c, 0); drawSetTop(c, 0); c.restore(); }
