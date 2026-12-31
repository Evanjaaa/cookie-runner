// src/town/town-pier.js
// ─────────────────────────────────────────────────────────────
// ท่าเรือหลังใหญ่ (ผู้ใช้ 24 ธ.ค. 2026 — ไฟล์ "ท่าเรือ Meowzing ปรับเสากั้นเชือกเรียงตรง") ใช้ทั้งสองฝั่งแม่น้ำ ต่างกันที่ชื่อบนป้าย
//   ตัวศาลา: วาดด้วยพิกเซลของภาพแบบ (PIER.k / ox / oy ใน layout.js) · พื้นไม้ น้ำ เสาเข็ม: หน่วยเมือง 0,0 = กลางท่า/เส้นเท้า
//   พื้นไม้คลุมถนนทั้งช่วง ขอบหน้าถอยเข้ามาเป็นน้ำเว้าสองข้าง (ที่จอดเรือ) แล้วมีไม้ยื่นกลางให้ลงเรือ — ท่าดูลึกกว่าของเดิม
//   ชั้นภาพ: drawPier (หลังตัวน้อง) → น้อง → drawPierRope (เสาเชือกริมหน้า ทับเท้าน้อง) → เรือ (ferries.js)
// ไม่มีเส้นขอบตัด: แยกชิ้นด้วยแสง/เงา · ทุกปลายไม้/เสา/เชือกฝังในชิ้นข้าง ๆ
// ─────────────────────────────────────────────────────────────
import { GY, H, ROAD_B, PIER, PLACES } from './layout.js';
import { cached, cachedImage } from './world.js';
import { litImage } from './lit-hook.js';
import { riverOn } from './river/index.js';
import { TAU, G, P, E, R, inside, paw } from './cafe/parts.js';
import { solid, box } from './town-upgrade.js';

const K = PIER.k, HALF = PIER.half, JET = PIER.jet, FRONT = PIER.front, TIP = PIER.tip, BOT = H - GY, RIVER = ROAD_B + 16 - GY;
const PIERS = PLACES.filter((p) => p.kind === 'pier');
const ink = (a) => `rgba(94,50,40,${a})`, sea = (a) => `rgba(18,58,104,${a})`, white = (a) => `rgba(255,255,255,${a})`;
const NAVY = ['#4C94EC', '#2C6EC6', '#1C529C'], CREAM = ['#FFFCF1', '#FFF4DE', '#F3DFBF'], WOOD = ['#F2B878', '#DD9A58', '#BC7840'], GOLD = ['#FFF2B4', '#F8CB52', '#DB9A30'];
const art = (c, fn) => { c.save(); c.scale(K, K); c.translate(-PIER.ox, -PIER.oy); fn(c); c.restore(); };
/** วาดซ้ำแบบสะท้อนซ้าย-ขวารอบกลางท่า (พิกเซลภาพแบบ) */
const pair = (c, fn) => { fn(c); c.save(); c.translate(2 * PIER.ox, 0); c.scale(-1, 1); fn(c); c.restore(); };
/** เงาไล่จาง: ลงล่าง / ไปทางขวา (w ติดลบ = ไปทางซ้าย) */
const fall = (c, x, y, w, h, a, col = ink) => { c.fillStyle = G(c, 0, y, 0, y + h, col(a), col(0)); c.fillRect(x, y, w, h); };
const side = (c, x, y, w, h, a, col = ink) => { c.fillStyle = G(c, x, 0, x + w, 0, col(a), col(0)); c.fillRect(Math.min(x, x + w), y, Math.abs(w), h); };
const line = (c, d, col, w) => P(c, d, null, col, w);

// ── หลังคาคลื่น ───────────────────────────────────────────────
// ครึ่งซ้าย (พิกเซลภาพแบบ) เป็นจุดเบซิเยร์ต่อกัน · ครึ่งขวาสะท้อนเอง — ขอบบน กลาง → ซ้าย · ที่เหลือ ซ้าย → กลาง
const TIPX = 88, TIPY = 412;
const ROOF_TOP = [[886, 190], [812, 190], [742, 203], [672, 233], [600, 264], [552, 300], [470, 324], [392, 345], [300, 339], [214, 354], [150, 366], [90, 384], [TIPX, TIPY]];
const ROOF_LOW = [[TIPX, TIPY], [100, 398], [150, 397], [214, 395], [300, 391], [392, 393], [474, 372], [556, 350], [604, 306], [676, 276], [746, 247], [812, 234], [886, 234]];
const FASCIA = [[TIPX, TIPY], [82, 430], [94, 440], [114, 434], [146, 422], [190, 420], [240, 420], [330, 420], [400, 422], [466, 413], [548, 402], [592, 352], [668, 314], [734, 282], [806, 267], [886, 267]];
const flip = ([x, y]) => [2 * PIER.ox - x, y];
/** เดินเส้นเบซิเยร์ตามจุด (จุดแรก = ปลายที่ปากกาอยู่แล้ว) */
const run = (p, pts) => { for (let i = 1; i + 2 < pts.length + 0.5; i += 3) p.bezierCurveTo(...pts[i], ...pts[i + 1], ...pts[i + 2]); };
/** แถบสมมาตรระหว่างขอบบน (กลาง → ซ้าย) กับขอบล่าง (ซ้าย → กลาง) */
function band(top, low) {
  const p = new Path2D(), back = [...top].reverse();
  p.moveTo(...back[0]); run(p, back); run(p, top.map(flip)); run(p, low.map(flip)); run(p, [...low].reverse()); p.closePath();
  return p;
}
/** เส้นเปิดตลอดแนวหลังคา (ไว้ลากแสง/เงาตามขอบ) — จุด ซ้าย → กลาง */
function ridge(half) { const p = new Path2D(), r = half[0][0] === 886 ? [...half].reverse() : half; p.moveTo(...r[0]); run(p, r); run(p, [...r].reverse().map(flip)); return p; }

function roof(c) {
  // ปั้นลมครีม (หนา เห็นขอบล่าง)
  const f = band(ROOF_LOW.slice().reverse(), FASCIA), low = ridge(FASCIA), blue = band(ROOF_TOP, ROOF_LOW), top = ridge(ROOF_TOP), seam = ridge(ROOF_LOW);
  c.save(); c.translate(0, 9); c.filter = 'blur(5px)'; c.fillStyle = ink(0.3); c.fill(f); c.restore();
  c.fillStyle = G(c, 0, 240, 0, 440, '#FFFDF4', '#FFF5E1', '#F6E3C4'); c.fill(f);
  inside(c, f, () => {
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(222,178,124,.55)'; c.lineWidth = 13; c.stroke(low); c.strokeStyle = 'rgba(196,140,84,.35)'; c.lineWidth = 5; c.stroke(low);
    c.save(); c.translate(0, 9); c.strokeStyle = ink(0.16); c.lineWidth = 12; c.stroke(seam); c.restore();
    c.save(); c.translate(0, -9); c.strokeStyle = white(0.85); c.lineWidth = 4; c.stroke(low); c.restore();
  });
  // แผ่นหลังคาน้ำเงิน: แถบบนรับแสง ท้องเข้มลง
  c.fillStyle = G(c, 0, 190, 0, 415, '#3C88E4', '#2E74CF', '#2A6CC4'); c.fill(blue);
  inside(c, blue, () => {
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = 'rgba(22,74,150,.5)'; c.lineWidth = 16; c.stroke(seam); c.strokeStyle = 'rgba(16,58,126,.4)'; c.lineWidth = 6; c.stroke(seam);
    // รอยต่อแผ่นหลังคาบาง ๆ ตามแนวลาด
    for (let i = 0; i < 27; i++) { const x = 118 + i * 59.1, d = (x - 886) * 0.02; line(c, `M${x + d} 170 Q${x} 300 ${x - d * 2.4} 430`, 'rgba(18,66,142,.13)', 3); line(c, `M${x + d + 3} 170 Q${x + 3} 300 ${x - d * 2.4 + 3} 430`, white(0.09), 2); }
    c.strokeStyle = '#59A6F8'; c.lineWidth = 34; c.stroke(top); c.strokeStyle = '#74B9FF'; c.lineWidth = 17; c.stroke(top);
    c.save(); c.translate(0, 7); c.strokeStyle = G(c, 90, 0, 1684, 0, white(0.1), [0.2, white(0.75)], [0.42, white(0.35)], [0.62, white(0.7)], [0.84, white(0.5)], white(0.05)); c.lineWidth = 4.5; c.stroke(top); c.restore();
  });
  // ประกายลูกอมบนสันหลังคา
  for (const [x, y, rx, rot] of [[560, 306, 21, -0.55], [604, 284, 8, -0.5], [1176, 292, 25, 0.5], [1222, 318, 9, 0.5], [268, 357, 26, -0.08]]) E(c, x, y, rx, 4.4, white(0.62), rot);
}
/** ฝ้าไม้ใต้ชายคา (เห็นจากข้างล่าง) + ดวงไฟฝังฝ้า */
const DOWN = [[418, 437], [1306, 437], [1522, 437]];
function soffit(c) {
  // ผนังครีมเหนือฝ้า ระหว่างซุ้มกับปั้นลม (ไม่ให้ทะลุเห็นฉากหลัง)
  pair(c, () => {
    const w = new Path2D('M500 336 H614 V398 H500Z'); c.fillStyle = G(c, 0, 340, 0, 398, '#F3DFBE', '#FFF3DC'); c.fill(w);
    inside(c, w, () => { c.save(); c.translate(0, 9); c.strokeStyle = ink(0.24); c.lineWidth = 30; c.filter = 'blur(5px)'; c.stroke(ridge(FASCIA)); c.restore(); side(c, 612, 336, -26, 64, 0.2); line(c, 'M500 396.5 H614', ink(0.22), 2.6); });
  });
  pair(c, () => {
    const p = new Path2D('M92 420 C96 446 160 462 246 462 H612 V396 H92Z');
    c.fillStyle = G(c, 0, 416, 0, 464, '#EBAC6A', '#DB9A5A', '#C07F46'); c.fill(p);
    inside(c, p, () => {
      for (const y of [429, 440, 451]) { line(c, `M96 ${y - 3} C170 ${y + 1} 240 ${y} 620 ${y}`, ink(0.17), 2); line(c, `M96 ${y - 1} C170 ${y + 3} 240 ${y + 2} 620 ${y + 2}`, white(0.16), 1.6); }
      fall(c, 92, 414, 522, 20, 0.26); side(c, 612, 396, -70, 80, 0.26);
    });
  });
  for (const [x, y] of DOWN) { E(c, x, y + 1.5, 25, 8.4, ink(0.24)); E(c, x, y, 24, 7.8, G(c, 0, y - 8, 0, y + 8, '#F7DDB0', '#D9A867')); E(c, x, y, 19, 5.6, '#FFF9E4'); }
}
/** เสากลมครีม หัวเสา/ฐานน้ำเงิน — x0..x1 = ตัวเสา · y0 = ใต้หัวเสา · top = บนหัวเสา · y1 = พื้น */
function column(c, x0, x1, top, y0, y1, base = true) {
  const w = x1 - x0, m = (x0 + x1) / 2, a = [x0, x1];
  solid(c, box(x0, y0 - 8, w, y1 - y0 + 8, 3), ['#F4E0BE', '#FFF8E8', '#FFFDF6', '#FBECD2', '#E2C499'], 0, 0, { hi: 0, lo: 0, across: a });
  fall(c, x0, y0 - 2, w, 30, 0.3);
  if (base) solid(c, `M${x0 - 6} ${y1 - 13} Q${x0 - 7} ${y1 - 16} ${x0 - 2} ${y1 - 16} H${x1 + 2} Q${x1 + 7} ${y1 - 16} ${x1 + 6} ${y1 - 13} L${x1 + 5} ${y1 - 2} Q${m} ${y1 + 4} ${x0 - 5} ${y1 - 2}Z`, ['#2A66B8', '#3E86DE', '#2B6BC0', '#1B4C92'], 0, 0, { hi: 0, lo: 0, across: [x0 - 6, x1 + 6] });
  // หัวเสา: ปากบานรับฝ้า
  const h = y0 - top, k = w * 0.2;
  const cap = `M${x0 - k} ${top + 3} Q${x0 - k} ${top} ${x0 - k + 4} ${top} H${x1 + k - 4} Q${x1 + k} ${top} ${x1 + k} ${top + 3} L${x1 + k - 1} ${top + h * 0.46} Q${x1 + 2} ${top + h * 0.56} ${x1 + 1} ${y0 - 3} Q${x1 + 1} ${y0} ${x1 - 2} ${y0} H${x0 + 2} Q${x0 - 1} ${y0} ${x0 - 1} ${y0 - 3} Q${x0 - 2} ${top + h * 0.56} ${x0 - k + 1} ${top + h * 0.46}Z`;
  solid(c, cap, ['#2F72C8', '#4C95EC', '#357CD4', '#1D539E'], top, y0, { hi: 0, lo: 0.3, w: 5, across: [x0 - k, x1 + k], ink: sea });
  line(c, `M${x0 - k + 6} ${top + 4} H${x1 + k - 6}`, white(0.5), 3);
}
/** กระถางครีมก้นน้ำเงิน — cx กลาง · y0..y1 สูง · w กว้างปาก */
function pot(c, cx, y0, y1, w) {
  const a = w / 2, b = a * 0.8, h = y1 - y0;
  E(c, cx, y1 - 2, b + 13, 6, ink(0.26));
  const body = solid(c, `M${cx - a} ${y0 + 4} L${cx - b} ${y1 - 5} Q${cx} ${y1 + 4} ${cx + b} ${y1 - 5} L${cx + a} ${y0 + 4}Z`, ['#F3DEBC', '#FFFBF0', '#FFF3DC', '#DDBE94'], 0, 0, { hi: 0, lo: 0, across: [cx - a, cx + a] });
  inside(c, body, () => { c.fillStyle = G(c, cx - a, 0, cx + a, 0, '#2B69BC', '#4A92E8', '#2C6CC2', '#1A4B91'); P(c, `M${cx - a} ${y1 - h * 0.34} Q${cx} ${y1 - h * 0.24} ${cx + a} ${y1 - h * 0.34} V${y1 + 6} H${cx - a}Z`, c.fillStyle); fall(c, cx - a, y0 + 2, w, 13, 0.24); });
  solid(c, box(cx - a - 4, y0 - 4, w + 8, 12, 6), CREAM, y0 - 4, y0 + 8, { hi: 0.8, lo: 0.2, w: 4 });
}
/** ใบไม้มนใหญ่หนึ่งใบ จากโคน (x,y) ยาว l กว้าง w เอียง rot */
function leaf(c, x, y, l, w, rot, cols) {
  c.save(); c.translate(x, y); c.rotate(rot);
  const p = `M0 0 C${-w * 0.5} ${-l * 0.2} ${-w * 1.08} ${-l * 0.62} ${-w * 0.62} ${-l * 0.88} C${-w * 0.36} ${-l * 1.04} ${w * 0.36} ${-l * 1.04} ${w * 0.62} ${-l * 0.88} C${w * 1.08} ${-l * 0.62} ${w * 0.5} ${-l * 0.2} 0 0Z`;
  solid(c, p, cols, 0, 0, { hi: 0, lo: 0, across: [-w, w] });
  inside(c, new Path2D(p), () => { line(c, `M0 0 Q${w * 0.06} ${-l * 0.5} 0 ${-l * 0.92}`, 'rgba(24,96,44,.3)', 2.6); line(c, `M${w * 0.07} 0 Q${w * 0.14} ${-l * 0.5} ${w * 0.05} ${-l * 0.9}`, 'rgba(226,255,190,.6)', 1.8); c.save(); c.translate(-w * 0.44, -l * 0.66); c.rotate(-0.16); E(c, 0, 0, w * 0.13, l * 0.17, white(0.34)); c.restore(); });
  c.restore();
}
const LEAF = ['#8CD468', '#5DB74C', '#3C963E'], LEAF2 = ['#6FC257', '#479F43', '#2C7D37'];

/** ปีกซ้าย (โล่ง): คานหลัง เสาหลัง ต้นไม้ ที่นั่งรอเรือ เสาหน้า */
function leftWing(c) {
  // คานหลังใต้ฝ้า ปลายซ้ายสอดเข้าหัวเสาหลัง ปลายขวาเข้าซุ้มกลาง
  const beam = new Path2D('M236 442 H640 V492 Q612 492 604 482 Q598 473 584 473 H336 Q316 473 306 488 L298 500 H262 V478 Q258 462 236 460Z');
  c.fillStyle = G(c, 0, 442, 0, 492, '#EFD5AC', '#FBEBCF', '#F2DBB6'); c.fill(beam);
  inside(c, beam, () => { fall(c, 236, 440, 410, 24, 0.34); line(c, 'M300 471.5 H590', white(0.7), 3); });
  column(c, 259, 298, 478, 508, 678);
  // ต้นไม้ใบใหญ่
  for (const [rot, l, w, col] of [[-1.24, 66, 19, LEAF2], [1.2, 66, 19, LEAF2], [-0.66, 84, 21, LEAF], [0.62, 86, 21, LEAF], [-0.18, 78, 17, LEAF2], [0.2, 76, 16, LEAF2]]) leaf(c, 317 + rot * 6, 624, l, w, rot, col);
  leaf(c, 303, 626, 54, 17, -1.02, LEAF); leaf(c, 332, 626, 56, 17, 1.0, LEAF);
  pot(c, 317, 621, 690, 66);
  // ที่นั่งคู่: ขาน้ำเงิน → พนัก → เบาะยาว
  E(c, 478, 679, 124, 8, ink(0.26));
  for (const x of [392, 470, 552]) solid(c, box(x, 646, 13, 33, 4), ['#3C82D8', '#2A68BC', '#1B4C92'], 0, 0, { hi: 0, lo: 0, across: [x, x + 13] });
  for (const x of [377, 479]) {
    solid(c, box(x, 579, 101, 66, 17), CREAM, 579, 645, { hi: 0.9, lo: 0.24, w: 6 });
    const pad = solid(c, box(x + 9, 588, 83, 46, 9), NAVY, 588, 634, { hi: 0.42, lo: 0.4, w: 6, ink: sea });
    inside(c, pad, () => { c.fillStyle = white(0.09); P(c, `M${x + 20} 580 L${x + 48} 580 L${x + 28} 640 H${x + 2}Z`, c.fillStyle); });
  }
  solid(c, 'M366 640 Q366 629 380 629 H577 Q592 629 592 640 V648 Q592 657 580 657 H378 Q366 657 366 648Z', ['#FFFDF5', '#FFF3DC', '#E9CFA6'], 629, 657, { hi: 0.9, lo: 0.34, w: 6 });
  line(c, 'M478.5 631 V655', ink(0.22), 2.4); line(c, 'M481 631 V655', white(0.8), 2);
  fall(c, 384, 657, 190, 8, 0.3);
  column(c, 169, 223, 431, 467, 698);
}
/** ปีกขวา (ผนังทึบ): เคาน์เตอร์ขายตั๋ว ช่องกลมทอง กระถางดอกไม้ เสาหน้า */
function rightWing(c) {
  const wall = new Path2D('M1130 440 H1606 V680 H1130Z');
  c.fillStyle = G(c, 0, 440, 0, 684, '#FBEACB', [0.25, '#FFF6E4'], '#F6E5C8'); c.fill(wall);
  inside(c, wall, () => {
    fall(c, 1130, 440, 480, 42, 0.36); side(c, 1160, 440, 46, 250, 0.26);
    // บัวเชิงผนัง
    c.fillStyle = G(c, 0, 656, 0, 682, '#F1D9B2', '#E2C393'); c.fillRect(1130, 657, 480, 26); line(c, 'M1130 657.5 H1610', white(0.75), 3); line(c, 'M1130 655 H1610', ink(0.12), 2);
  });
  // กรอบเคาน์เตอร์น้ำเงิน (ช่องลึกเข้าไป)
  c.save(); c.translate(3, 6); c.fillStyle = ink(0.18); c.fill(box(1186, 467, 235, 146, 32)); c.restore();
  solid(c, box(1186, 467, 235, 150, 32), ['#66AEFA', '#357ED8', '#1F5AA8'], 467, 610, { hi: 0.6, lo: 0.2, w: 6, ink: sea });
  const room = box(1201, 482, 205, 140, 19); c.fillStyle = G(c, 0, 482, 0, 606, '#6FB7DC', '#93D2EA', '#A9DEEF'); c.fill(room);
  inside(c, room, () => {
    fall(c, 1201, 480, 206, 20, 0.36, sea); side(c, 1201, 480, 16, 130, 0.3, sea);
    // ป้ายเส้นทางเรือ
    c.save(); c.translate(0, 4); c.fillStyle = sea(0.24); c.fill(box(1211, 487, 187, 56, 13)); c.restore();
    solid(c, box(1211, 485, 187, 56, 13), ['#FFFEF8', '#FFF6E3', '#F4E2C4'], 485, 541, { hi: 0.9, lo: 0.16, w: 5 });
    line(c, 'M1244 514 H1366', '#2B6FC8', 7); line(c, 'M1258 512 H1354', white(0.4), 2);
    for (const [x, a, b, d] of [[1243, '#FFA6BC', '#F0708F', '#D0506F'], [1305, '#FFD26E', '#F8AE35', '#D98A1E'], [1366, '#74E0E0', '#36BEC6', '#1F9AA6']]) { E(c, x, 515.5, 16.4, 16.4, sea(0.18)); solid(c, circle(x, 513.5, 15.6), [a, b, d], 498, 529, { hi: 0.7, lo: 0.2, w: 5 }); }
    // จอคิดเงิน + ใบราคา
    c.fillStyle = sea(0.2); c.fill(box(1222, 562, 66, 44, 8));
    solid(c, box(1217, 558, 66, 38, 8), ['#4A90E6', '#2C6CC0', '#1B4C92'], 558, 596, { hi: 0.4, lo: 0.3, w: 5, ink: sea });
    c.fillStyle = G(c, 1222, 0, 1276, 0, '#255FAE', '#3B80D6'); c.fill(box(1223, 563, 54, 26, 5)); P(c, 'M1230 588 L1246 563 H1258 L1242 588Z', white(0.16));
    solid(c, box(1240, 594, 22, 14, 3), ['#3C82D8', '#1F569F'], 594, 608, { hi: 0, lo: 0 });
    c.fillStyle = sea(0.2); c.fill(box(1353, 565, 41, 44, 5)); solid(c, box(1350, 561, 41, 46, 5), ['#FFFFFF', '#FFF6E2', '#F1DDBB'], 561, 607, { hi: 0.6, lo: 0.12, w: 3 });
    for (const y of [573, 582, 591]) line(c, `M1358 ${y} H1382`, 'rgba(222,146,82,.85)', 3);
  });
  // หน้าเคาน์เตอร์: แผ่นไม้ครีมตั้ง ใต้ท็อปไม้
  const front = new Path2D('M1196 616 H1418 V681 H1196Z');
  c.save(); c.translate(6, 0); c.fillStyle = ink(0.14); c.fill(front); c.restore();
  c.fillStyle = G(c, 0, 616, 0, 682, '#F3DDB8', '#FFF6E4', '#F0DAB4'); c.fill(front);
  inside(c, front, () => { for (let x = 1233; x < 1416; x += 37) { line(c, `M${x} 616 V682`, ink(0.16), 2.4); line(c, `M${x + 2.6} 616 V682`, white(0.8), 2); } fall(c, 1196, 622, 224, 17, 0.36); c.fillStyle = G(c, 0, 668, 0, 682, 'rgba(47,114,204,.0)', 'rgba(47,114,204,.0)'); });
  solid(c, box(1194, 668, 226, 14, 3), ['#3E86DE', '#2A68BC', '#1D529C'], 668, 682, { hi: 0.4, lo: 0.2, w: 3, ink: sea });
  solid(c, box(1174, 603, 258, 23, 9), ['#F9C98C', '#E5A25C', '#C07C40'], 603, 626, { hi: 0.75, lo: 0.3, w: 5 });
  line(c, 'M1190 613 Q1290 610 1416 614', ink(0.13), 1.8);
  // ช่องกลมขอบทอง
  E(c, 1498, 531, 46, 45, ink(0.2));
  solid(c, circle(1495, 525, 44), ['#FFEFA6', '#F6C64C', '#D08F2A'], 481, 569, { hi: 0.75, lo: 0.3, w: 7 });
  for (let i = 0; i < 8; i++) { const q = i * TAU / 8 + 0.39, x = 1495 + Math.cos(q) * 37, y = 525 + Math.sin(q) * 37; E(c, x, y + 0.8, 3.4, 3.4, 'rgba(150,92,20,.6)'); E(c, x - 0.4, y - 0.2, 2.6, 2.6, '#FFF3BE'); }
  E(c, 1495, 525, 31.5, 31.5, 'rgba(150,92,24,.55)');
  const glass = circle(1495, 526, 29.5); c.fillStyle = G(c, 1470, 500, 1520, 552, '#D6F4FF', '#93D6F6', '#63B4E8'); c.fill(glass);
  inside(c, glass, () => { P(c, 'M1478 556 L1506 496 L1519 496 L1491 556Z', white(0.55)); P(c, 'M1498 556 L1524 500 L1530 500 L1504 556Z', white(0.4)); c.fillStyle = sea(0.16); c.beginPath(); c.arc(1495, 526, 29.5, Math.PI, 0); c.arc(1495, 531, 29.5, 0, Math.PI, true); c.fill(); });
  // พุ่มดอกชบาชมพู
  for (const [rot, l, w, col] of [[-1.3, 46, 16, LEAF2], [1.3, 46, 16, LEAF2], [-0.74, 52, 17, LEAF], [0.74, 52, 17, LEAF], [0, 50, 17, LEAF2]]) leaf(c, 1490 + rot * 5, 646, l, w, rot, col);
  leaf(c, 1476, 648, 34, 14, -1.5, LEAF); leaf(c, 1504, 648, 34, 14, 1.5, LEAF);
  blossom(c, 1491, 617, 24);
  pot(c, 1490, 640, 692, 56);
  column(c, 1567, 1613, 436, 467, 698);
}
const circle = (x, y, r) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
function blossom(c, x, y, r) {
  c.save(); c.translate(x, y); c.save(); c.translate(1, 3); for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * TAU / 5); E(c, 0, -r * 0.56, r * 0.46, r * 0.5, 'rgba(120,40,70,.18)'); c.restore(); } c.restore();
  for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * TAU / 5 + 0.1); E(c, 0, -r * 0.56, r * 0.46, r * 0.5, G(c, 0, -r, 0, 0, '#FFD3DE', '#FFA3B8', '#EE7695')); E(c, -r * 0.12, -r * 0.7, r * 0.14, r * 0.2, white(0.4)); c.restore(); }
  E(c, 0, 0, r * 0.24, r * 0.24, '#F3A637'); E(c, -1, -1.4, r * 0.16, r * 0.15, '#FFE38A'); c.restore();
}

/** ซุ้มกลาง: ตัวซุ้มครีม → ท้องโค้งไม้ → ฐานน้ำเงิน → ป้ายชื่อ */
const OPEN = 'M693 690 V476 C693 418 772 393 886 393 C1000 393 1079 418 1079 476 V690';
function portal(c) {
  // เงาซุ้มทอดเข้าปีกสองข้าง + หัวเสาน้ำเงินที่แอบอยู่หลังซุ้ม (รับฝ้า)
  pair(c, () => {
    side(c, 610, 440, -34, 240, 0.24);
    solid(c, 'M616 428 H593 Q588 428 588 433 L589 447 Q596 452 597 463 Q597 468 602 468 H616Z', ['#2F72C8', '#4C95EC', '#2C6CC0', '#1D539E'], 428, 468, { hi: 0.35, lo: 0.3, w: 5, ink: sea });
    side(c, 610, 428, -16, 40, 0.2, sea);
  });
  // ความหนาของซุ้มด้านใน (ลึกเข้าไป): ข้าง + ท้องโค้งไม้
  pair(c, () => { c.fillStyle = G(c, 690, 0, 709, 0, '#E9CDA2', '#D7B384'); c.fillRect(690, 470, 18, 206); side(c, 708, 470, -8, 206, 0.16); fall(c, 690, 470, 18, 60, 0.26); });
  const vault = new Path2D('M688 486 V470 C690 412 770 388 886 388 C1002 388 1082 412 1084 470 V486 L1064 486 C1060 448 990 435 886 435 C782 435 712 448 708 486Z');
  c.fillStyle = G(c, 0, 390, 0, 486, '#E8A764', '#D39150', '#B87840'); c.fill(vault);
  inside(c, vault, () => {
    for (const [a, b, d, e] of [[752, 400, 778, 446], [822, 386, 832, 440], [950, 386, 940, 440], [1020, 400, 994, 446]]) { line(c, `M${a} ${b} L${d} ${e}`, ink(0.2), 2.4); line(c, `M${a + 2.6} ${b} L${d + 2.6} ${e}`, white(0.18), 2); }
    line(c, 'M694 484 C700 432 780 413 886 413 C992 413 1072 432 1078 484', ink(0.15), 2.4);
    line(c, 'M693 476 C693 418 772 393 886 393 C1000 393 1079 418 1079 476', ink(0.34), 15);
    line(c, 'M708 486 C712 448 782 435 886 435 C990 435 1060 448 1064 486', 'rgba(255,214,158,.5)', 3);
  });
  // หน้าซุ้ม
  const body = new Path2D('M608 682 V356 C660 316 744 262 886 256 C1028 262 1112 316 1164 356 V682 H1079 V476 C1079 418 1000 393 886 393 C772 393 693 418 693 476 V682Z');
  c.fillStyle = G(c, 0, 256, 0, 690, '#F6E2BE', [0.2, '#FFF7E6'], [0.6, '#FFF8EA'], '#F7E6CB'); c.fill(body);
  inside(c, body, () => {
    // แผ่นไม้จั่วบาง ๆ + เงาใต้ปั้นลม
    for (const y of [292, 420]) { line(c, `M600 ${y} H1172`, ink(0.1), 2); line(c, `M600 ${y + 2.4} H1172`, white(0.7), 2); }
    c.save(); c.translate(0, 17); c.strokeStyle = ink(0.2); c.lineWidth = 40; c.filter = 'blur(6px)'; c.stroke(ridge(FASCIA)); c.restore();
    pair(c, () => { c.fillStyle = G(c, 608, 0, 624, 0, 'rgba(255,255,255,.9)', 'rgba(255,255,255,0)'); c.fillRect(608, 350, 16, 340); side(c, 693, 470, -15, 220, 0.12); });
    line(c, OPEN, 'rgba(206,154,98,.42)', 9); line(c, OPEN, 'rgba(255,255,255,.0)', 3);
    c.save(); c.translate(0, -7); line(c, 'M686 476 C688 410 768 385 886 385 C1004 385 1084 410 1086 476', white(0.7), 3); c.restore();
  });
  // ฐานเสาซุ้ม (เนื้อเสาจบอยู่หลังฐาน ไม่โผล่ใต้ฐาน) + เงาแนบพื้นไม้
  pair(c, () => { E(c, 648, 686, 56, 5.5, ink(0.3)); solid(c, 'M600 661 Q600 655 607 655 H687 Q694 655 694 661 V680 Q694 687 687 687 H607 Q600 687 600 680Z', ['#5CA4F2', '#3179D2', '#1D539E'], 655, 687, { hi: 0.6, lo: 0.3, w: 6, ink: sea }); });
  // ป้ายชื่อท่า: กรอบครีมนูน + แผ่นน้ำเงิน + หมุดทอง
  c.save(); c.translate(0, 7); c.filter = 'blur(4px)'; c.fillStyle = ink(0.26); c.fill(box(615, 289, 542, 109, 51)); c.restore();
  solid(c, box(615, 288, 542, 109, 51), ['#FFFEF8', '#FFF5E0', '#EFD8B2'], 288, 397, { hi: 0.9, lo: 0.24, w: 7 });
  c.fillStyle = ink(0.2); c.fill(box(633, 297, 506, 91, 43));
  const plate = solid(c, box(636, 300, 500, 86, 40), ['#2C6DC4', '#1F57A8', '#1A4C96'], 300, 386, { hi: 0.36, lo: 0.3, w: 6, ink: sea });
  inside(c, plate, () => { P(c, 'M700 296 H790 L748 392 H658Z', white(0.05)); P(c, 'M806 296 H832 L790 392 H764Z', white(0.045)); });
  for (const x of [673, 1099]) { E(c, x, 346, 14.5, 14.5, sea(0.4)); solid(c, circle(x, 343.5, 13), GOLD, 331, 357, { hi: 0.8, lo: 0.3, w: 4 }); E(c, x - 4, 339, 3.6, 2.8, white(0.9)); }
  // ห่วงโคมกลางซุ้ม (ตัวโคมแกว่งอยู่ในชั้นขยับ)
  solid(c, box(870, 396, 32, 13, 6), GOLD, 396, 409, { hi: 0.8, lo: 0.3, w: 3 });
}
/** พังงาเรือหูแมวบนยอดหลังคา */
function wheel(c) {
  const x = 886, y = 219;
  c.save(); c.translate(x, y + 7); c.filter = 'blur(4px)'; c.strokeStyle = 'rgba(14,48,104,.34)'; c.lineWidth = 19; c.beginPath(); c.arc(0, 0, 53, 0, TAU); c.stroke(); c.restore();
  c.save(); c.translate(x, y);
  // หูแมว (สอดหลังวงล้อ)
  for (const d of [-1, 1]) {
    c.save(); c.scale(d, 1);
    solid(c, 'M22 -48 C36 -70 58 -80 72 -76 C80 -73 79 -46 66 -18 L44 -20Z', ['#FFFDF4', '#FFF0D4', '#EBCFA4'], -78, -18, { hi: 0.7, lo: 0.2, w: 5 });
    solid(c, 'M35 -47 C45 -60 58 -67 67 -65 C70 -56 67 -40 59 -26 L46 -28Z', ['#FFB9C6', '#FF93A8', '#F27A94'], -66, -26, { hi: 0, lo: 0.2, w: 4 });
    c.restore();
  }
  // ด้ามจับ 8 ด้าม → ซี่ → วงล้อ → ดุมอุ้งเท้า
  for (let i = 0; i < 8; i++) {
    c.save(); c.rotate(i * TAU / 8);
    solid(c, 'M-7 -54 L-7 -64 C-13 -70 -13 -84 -5 -86.5 Q0 -88 5 -86.5 C13 -84 13 -70 7 -64 L7 -54Z', ['#FFE99A', '#F9CB52', '#D2902C'], 0, 0, { hi: 0, lo: 0, across: [-11, 12] });
    E(c, -4, -77, 2.2, 5.4, white(0.75)); line(c, 'M-8 -63.5 Q0 -60 8 -63.5', 'rgba(158,96,20,.45)', 2.6);
    solid(c, box(-5.5, -47, 11, 30, 2), ['#FFE08A', '#EFB945', '#C7862A'], 0, 0, { hi: 0, lo: 0, across: [-6, 6] });
    c.restore();
  }
  const ring = new Path2D(); ring.arc(0, 0, 62, 0, TAU); ring.arc(0, 0, 44, 0, TAU, true);
  c.fillStyle = G(c, -44, -48, 44, 50, '#FFEFA4', '#F9CC55', '#E2A238'); c.fill(ring);
  inside(c, ring, () => {
    c.lineWidth = 5; c.strokeStyle = 'rgba(158,94,18,.42)'; c.beginPath(); c.arc(0, 0, 62, 0.1, 2.4); c.stroke(); c.beginPath(); c.arc(0, 0, 44, 3.3, 5.6); c.stroke();
    c.strokeStyle = white(0.85); c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 57, 3.5, 5.2); c.stroke(); c.strokeStyle = white(0.45); c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 48, 0.5, 1.8); c.stroke();
  });
  for (let i = 0; i < 8; i++) { const q = i * TAU / 8 + TAU / 16; E(c, Math.cos(q) * 53, Math.sin(q) * 53 + 0.6, 2.7, 2.7, 'rgba(158,94,18,.5)'); E(c, Math.cos(q) * 53 - 0.4, Math.sin(q) * 53 - 0.4, 2, 2, '#FFF4C4'); }
  E(c, 0, 2, 27, 27, 'rgba(158,94,18,.3)'); solid(c, circle(0, 0, 25.5), ['#FFE896', '#F6C54C', '#DB9A32'], -26, 26, { hi: 0.75, lo: 0.3, w: 5 });
  paw(c, 0, 2.4, 1.72, 'rgba(158,94,18,.35)'); paw(c, 0, 0.6, 1.72, '#FFFDF4');
  c.restore();
}
/** ธงแฉกสมอขาวบนราวทอง (แขวนหน้าเสาซุ้ม) */
function banner(c) {
  c.save(); c.translate(4, 6); P(c, 'M620 474 H674 V578 L647 556 L620 578Z', ink(0.17)); c.restore();
  for (const x of [629, 664]) solid(c, box(x - 2.5, 452, 5, 26, 2), ['#F4D9A6', '#CFA468'], 452, 478, { hi: 0, lo: 0 });
  const cloth = solid(c, 'M619 474 Q619 471 622 471 H671 Q674 471 674 474 V576 Q674 580 670 577 L650 559 Q646.5 556 643 559 L623 577 Q619 580 619 576Z', ['#1E58AA', '#2F75D0', '#2565B8', '#184A92'], 0, 0, { hi: 0, lo: 0, across: [619, 674] });
  inside(c, cloth, () => { side(c, 634, 470, 9, 110, 0.12, sea); side(c, 657, 470, -8, 110, 0.12, sea); fall(c, 618, 471, 58, 12, 0.34, sea); line(c, 'M621 575 L646.5 553 L672 575', white(0.4), 2.4); });
  // สมอ
  c.save(); c.translate(646.5, 516); c.strokeStyle = '#FFFFFF'; c.lineCap = c.lineJoin = 'round';
  for (const [o, col] of [[1.8, sea(0.3)], [0, '#FFFFFF']]) { c.save(); c.translate(0, o); c.strokeStyle = col; c.lineWidth = 4.6; c.beginPath(); c.arc(0, -17, 4.6, 0, TAU); c.stroke(); c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 17); c.moveTo(-8, -6); c.lineTo(8, -6); c.moveTo(-15, 5); c.quadraticCurveTo(-13, 17, 0, 18); c.quadraticCurveTo(13, 17, 15, 5); c.stroke(); c.restore(); }
  c.restore();
  solid(c, box(612, 446, 69, 14, 7), ['#FFEFA8', '#F6C54C', '#CB8A28'], 446, 460, { hi: 0.85, lo: 0.3, w: 4 });
}
/** โคมกลางซุ้ม (จุดหมุน = 0,0 ที่ห่วง) */
function lantern(c) {
  solid(c, box(-9, -2, 5, 26, 2), GOLD, 0, 0, { hi: 0, lo: 0, across: [-9, -3] }); solid(c, box(4, -2, 5, 26, 2), GOLD, 0, 0, { hi: 0, lo: 0, across: [4, 10] });
  const glass = new Path2D('M-23 48 C-26 66 -17 82 0 84 C17 82 26 66 23 48Z');
  c.fillStyle = G(c, 0, 46, 0, 84, '#FFF3C4', '#FFE9A4', '#FFD67C'); c.fill(glass); inside(c, glass, () => { c.fillStyle = G(c, -24, 0, 24, 0, 'rgba(206,132,44,.42)', [0.3, 'rgba(255,255,255,0)'], [0.7, 'rgba(255,255,255,0)'], 'rgba(206,132,44,.45)'); c.fillRect(-26, 44, 52, 42); E(c, -8, 60, 4, 9, white(0.85), 0.12); });
  for (const x of [-11, 0, 11]) line(c, `M${x} 46 Q${x * 1.3} 66 ${x * 0.5} 84`, 'rgba(214,150,52,.85)', 3);
  E(c, 0, 84, 8, 4, '#D9982F'); E(c, 0, 83, 6, 2.6, '#FFE58E');
  solid(c, 'M-28 49 C-24 30 -14 21 0 21 C14 21 24 30 28 49 Q0 57 -28 49Z', ['#FFF0AC', '#F6C64E', '#C98727'], 21, 53, { hi: 0.8, lo: 0.34, w: 5 });
  E(c, -12, 34, 4, 7, white(0.7), 0.7);
}

// ── พื้นไม้ น้ำเว้า เสาเข็ม (หน่วยเมือง · 0,0 = กลางท่าที่เส้นเท้า) ──
const BACK = -7;   // ขอบหลังพื้นไม้ (สอดใต้ตัวศาลา)
const edge = (y) => HALF - 17 * (1 - (y - BACK) / (FRONT - BACK));   // ครึ่งความกว้างพื้นที่ความลึก y (ไกล = แคบเข้า)
const jet = (y) => JET - 15 * (1 - (y - FRONT) / (TIP - FRONT));
/** แถวไม้แผ่นขวาง จาก y0 ถึง y1 (ใกล้ตา = แผ่นกว้างขึ้น) · half(y) = ขอบ */
function planks(c, y0, y1, n, half, seed) {
  const s = []; let sum = 0; for (let i = 0; i < n; i++) { s.push(1 + i * 0.26); sum += s[i]; }
  let y = y0;
  for (let r = 0; r < n; r++) {
    const h = (s[r] / sum) * (y1 - y0), a = half(y), b = half(y + h), m = (y + h / 2 - BACK) / (TIP - BACK);
    const row = new Path2D(`M${-a} ${y} H${a} L${b} ${y + h} H${-b}Z`);
    c.fillStyle = G(c, 0, y, 0, y + h, `rgb(${236 + m * 14},${178 + m * 24},${116 + m * 34})`, `rgb(${224 + m * 16},${160 + m * 26},${98 + m * 34})`); c.fill(row);
    inside(c, row, () => {
      // แผ่นไม้สลับสีอ่อน/เข้ม + ลายเนื้อไม้ + หมุดหัวแผ่น
      const len = 0.46, off = ((r * 0.37 + seed) % len);
      for (let u = -1.4 + off, i = 0; u < 1.2; u += len * (0.8 + 0.4 * (((i * 7 + r * 3) % 5) / 5)), i++) {
        const x0 = u * a, x1 = u * b, v = (i * 5 + r * 3) % 4, e = u + len * 1.2;
        if (v !== 1) { c.fillStyle = v === 0 ? 'rgba(255,226,170,.28)' : v === 2 ? 'rgba(176,100,46,.12)' : 'rgba(255,240,206,.16)'; P(c, `M${x0} ${y} H${e * a} L${e * b} ${y + h} H${x1}Z`, c.fillStyle); }
        line(c, `M${x0} ${y} L${x1} ${y + h}`, 'rgba(128,66,24,.3)', 0.9); line(c, `M${x0 + 1} ${y} L${x1 + 1} ${y + h}`, 'rgba(255,240,206,.5)', 0.7);
        const gx = x0 + 26 + ((i * 31) % 40), gy = y + h * (0.36 + 0.22 * (i % 2)); line(c, `M${gx} ${gy} Q${gx + 24} ${gy - h * 0.14} ${gx + 52} ${gy + h * 0.05}`, 'rgba(150,84,34,.17)', 0.8);
        if (h > 5) for (const d of [-4, 5]) { E(c, (x0 + x1) / 2 + d, y + h * 0.5, 0.9, 0.75, 'rgba(112,58,22,.5)'); E(c, (x0 + x1) / 2 + d - 0.2, y + h * 0.5 - 0.25, 0.4, 0.3, 'rgba(255,236,196,.8)'); }
      }
      c.fillStyle = 'rgba(255,240,208,.6)'; c.fillRect(-a - 2, y, a * 2 + 4, 0.8); c.fillStyle = 'rgba(122,62,22,.34)'; c.fillRect(-b - 2, y + h - 0.9, b * 2 + 4, 0.9);
    });
    y += h;
  }
}
/** เสาเข็มไม้ — y0 ใต้พื้น · y1 ระดับน้ำ */
function pile(c, x, y0, y1, w, dark = 0) {
  E(c, x, y1 + 1, w * 0.95, 2.6, sea(0.3));
  solid(c, box(x - w / 2, y0, w, y1 - y0 + 1.5, 2), ['#7E4A30', '#B57748', '#A2653C', '#6A3B28'], 0, 0, { hi: 0, lo: 0, across: [x - w / 2, x + w / 2] });
  if (dark) { c.fillStyle = `rgba(24,40,72,${dark})`; c.fill(box(x - w / 2, y0, w, y1 - y0 + 1.5, 2)); }
  c.strokeStyle = white(0.7); c.lineWidth = 1; c.beginPath(); c.ellipse(x, y1 + 1, w * 0.78, 2, 0, 0.1, Math.PI - 0.1); c.stroke();
}
/** น้ำทึบในช่องใต้ท่า (แผนที่ · เครื่องที่ใช้น้ำใสไม่ได้): ใต้พื้นไม้มืด → สว่างขึ้นจนเท่าสีแม่น้ำ */
function still0(c) {
  const y0 = FRONT + 6;
  c.fillStyle = G(c, 0, y0, 0, RIVER + 0.5, '#2F6C98', [0.3, '#4F98C6'], [0.62, '#7CC1E8'], '#8FD0F5'); c.fillRect(-HALF, y0, HALF * 2, RIVER - y0 + 0.5);
  c.lineCap = 'round';
  for (let i = 0; i < 34; i++) { const d = i % 2 ? 1 : -1, x = d * (JET + 16 + ((i * 53) % 262)), y = 56 + ((i * 29) % 13), w = 7 + (i * 7) % 13; line(c, `M${x - w} ${y} Q${x} ${y - 1.5} ${x + w} ${y}`, white(0.16 + (i % 4) * 0.07), 1.1); }
}
/** ช่องน้ำใต้ท่า: น้ำใสมาจาก river/ (วาดไว้ก่อนแล้ว) — ตรงนี้มีแค่เงาพื้นไม้ที่ทอดลงน้ำ + คันตลิ่งหักมุม */
function inlet(c) {
  const y0 = FRONT + 6;
  c.fillStyle = G(c, 0, y0, 0, RIVER + 4, sea(0.62), [0.34, sea(0.4)], [0.7, sea(0.14)], sea(0)); c.fillRect(-HALF, y0, HALF * 2, RIVER + 4 - y0);
  // ไม้ยื่นบังแสง: เงานุ่มสองข้าง
  for (const d of [-1, 1]) side(c, d * (JET - 4), y0, d * 44, RIVER - y0, 0.22, sea);
  // ขอบถนนสองข้าง: หินคันตลิ่งหักมุมลงน้ำ
  for (const d of [-1, 1]) {
    c.save(); c.scale(d, 1);
    solid(c, box(HALF - 3, FRONT + 4, 9, RIVER - FRONT + 1, 2), ['#E9DCF8', '#C3ACE2', '#9A80C6'], 0, 0, { hi: 0, lo: 0, across: [HALF - 3, HALF + 6] }); side(c, HALF - 3, FRONT + 4, -9, RIVER - FRONT - 2, 0.3, sea);
    c.restore();
  }
}
function deck(c) {
  inlet(c);
  // คานล่าง + เสาเข็มสองแถวใต้พื้น (อยู่ในเงา)
  for (const d of [-1, 1]) for (const x of [178, 246, 316, 382]) pile(c, d * x, FRONT + 5, FRONT + 17, 10, 0.34);
  c.fillStyle = 'rgba(30,38,72,.4)'; c.fillRect(-HALF + 3, FRONT + 7, HALF * 2 - 6, 4.6);
  for (const d of [-1, 1]) for (const x of [146, 212, 282, 350, 398]) pile(c, d * x, FRONT + 5, FRONT + 23, 13);
  fall(c, -HALF + 4, FRONT + 8, HALF * 2 - 8, 13, 0.42, sea);
  // พื้นไม้หลัก
  planks(c, BACK, FRONT, 6, edge, 0.11);
  // เงาชายคา/ตัวศาลาทอดบนพื้น
  fall(c, -edge(0), BACK, edge(0) * 2, 26, 0.36);
  // ขอบหน้าหนา
  solid(c, box(-HALF - 2, FRONT - 0.6, HALF * 2 + 4, 11.6, 3), ['#D79A62', '#B06F42', '#87502F'], FRONT, FRONT + 11, { hi: 0.7, lo: 0.4, w: 2.6 });
  for (let x = -HALF + 40; x < HALF; x += 68) if (Math.abs(x) > JET) { line(c, `M${x} ${FRONT + 1} V${FRONT + 10}`, ink(0.24), 1); line(c, `M${x + 1.2} ${FRONT + 1} V${FRONT + 10}`, 'rgba(255,226,180,.3)', 0.8); }
}
/** ไม้ที่ยื่นลงน้ำ + เสาคู่หน้า + หลักผูกเรือ */
function jetty(c) {
  // เสาคู่หน้า (ผ้าใบน้ำเงิน/เชือกครีมพันหัวเสา)
  for (const d of [-1, 1]) {
    const x = d * 97, w = 31;
    for (const dx of [-40, 34]) if (d < 0) pile(c, x * 0.36 + dx * 0.9, TIP + 9, BOT - 3, 13, 0.3);
    E(c, x, BOT - 2, 23, 3.4, sea(0.34));
    solid(c, box(x - w / 2, TIP + 8, w, BOT - TIP, 3), ['#7C472D', '#BB7B4C', '#A4663C', '#653726'], 0, 0, { hi: 0, lo: 0, across: [x - w / 2, x + w / 2] });
    for (const dx of [-7, 1, 8]) line(c, `M${x + dx} ${TIP + 20} V${BOT}`, ink(0.18), 1);
    solid(c, box(x - w / 2 - 1.6, TIP + 8, w + 3.2, 11.6, 3), ['#E6CDA2', '#FFF9EA', '#FBEBD0', '#D5B485'], 0, 0, { hi: 0, lo: 0, across: [x - w / 2, x + w / 2] });
    line(c, `M${x - w / 2 - 1} ${TIP + 15.6} Q${x} ${TIP + 17.4} ${x + w / 2 + 1} ${TIP + 15.6}`, ink(0.2), 0.9);
    solid(c, box(x - w / 2 - 1.8, TIP + 8, w + 3.6, 5, 2), ['#2866BA', '#4B93EA', '#2F73CA', '#1A4C94'], 0, 0, { hi: 0, lo: 0, across: [x - w / 2, x + w / 2] });
    fall(c, x - w / 2 - 2, TIP + 8, w + 4, 6, 0.4, sea);
  }
  fall(c, -JET + 5, TIP + 10, JET * 2 - 10, 9, 0.3, sea);
  planks(c, FRONT - 1, TIP, 4, jet, 0.27);
  // รอยต่อกับพื้นหลัก + เงาข้าง
  c.fillStyle = 'rgba(255,240,206,.5)'; c.fillRect(-jet(FRONT), FRONT - 1, jet(FRONT) * 2, 0.9);
  for (const d of [-1, 1]) { c.save(); c.scale(d, 1); const s = new Path2D(`M${jet(FRONT) - 5} ${FRONT - 1} L${JET - 5} ${TIP} H${JET + 1} L${jet(FRONT) + 1} ${FRONT - 1}Z`); c.fillStyle = G(c, jet(FRONT) - 5, 0, JET + 1, 0, 'rgba(255,238,200,0)', 'rgba(255,238,200,.6)'); c.fill(s); c.restore(); }
  solid(c, box(-JET - 2.6, TIP - 0.8, JET * 2 + 5.2, 12.4, 3.6), ['#DDA069', '#B47244', '#855030'], TIP, TIP + 12, { hi: 0.75, lo: 0.42, w: 2.8 });
  for (const x of [-72, -8, 52]) { line(c, `M${x} ${TIP + 1} V${TIP + 11}`, ink(0.24), 1); line(c, `M${x + 1.2} ${TIP + 1} V${TIP + 11}`, 'rgba(255,226,180,.3)', 0.8); }
  // หลักผูกเรือสองมุม (น้ำเงิน หัวทอง)
  for (const d of [-1, 1]) post(c, d * (JET - 11), TIP - 5, 21, 0.72);
}
/** หลักกลม: ฐานทอง ตัวน้ำเงิน คอทอง ลูกแก้วทอง — y = พื้น · h = สูงทั้งหมด · k = ย่อ (1 = เสาเชือก) */
function post(c, x, y, h, k = 1) {
  c.save(); c.translate(x, y); E(c, 2 * k, 0.6, 12 * k, 2.8 * k, ink(0.3)); const t = -h / k; c.scale(k, k);
  const g = (x0, y0, w, hh, r) => solid(c, box(x0, y0, w, hh, r), ['#E3A43A', '#FFE58C', '#F6C54A', '#C5832A'], 0, 0, { hi: 0, lo: 0, across: [x0, x0 + w] });
  solid(c, box(-6.6, t + 18, 13.2, -t - 21, 2), ['#1C5099', '#4189E2', '#2B6BC2', '#153F80'], 0, 0, { hi: 0, lo: 0, across: [-6.6, 6.6] });
  g(-9, -6.4, 18, 7, 3); line(c, 'M-7 -5 H7', white(0.55), 1); g(-7.8, t + 13.4, 15.6, 6.4, 2.8); line(c, `M-6 ${t + 14.8} H6`, white(0.5), 1);
  solid(c, circle(0, t + 7.6, 8), GOLD, t, t + 16, { hi: 0.8, lo: 0.34, w: 2.6 }); E(c, -2.8, t + 4.6, 2.3, 1.7, white(0.95), -0.5);
  c.restore();
}
/** เสาเชือกกั้นริมหน้าพื้นไม้ (วาดทับตัวน้อง) — เชือกหย่อน ปลายสอดใต้คอเสาทั้งสองข้าง */
const POSTS = [392, 313, 233, 153], ROPE = { x: -404, y: FRONT - 55, w: 808, h: 60 };
function ropes(c) {
  for (const d of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const a = d * POSTS[i], b = d * POSTS[i + 1], y = FRONT - 33, q = `M${a} ${y} Q${(a + b) / 2} ${y + 32} ${b} ${y}`;
      c.lineCap = 'butt'; c.save(); c.translate(0, 1.6); line(c, q, 'rgba(120,74,40,.3)', 7.4); c.restore();
      line(c, q, '#D9BC90', 6.8); c.save(); c.translate(0, -0.7); line(c, q, '#FFF3DA', 5.2); c.translate(0, -1); line(c, q, white(0.9), 1.7); c.restore();
      // เกลียวเชือก
      for (let j = 1; j < 14; j++) { const u = j / 14, x = (1 - u) ** 2 * a + 2 * (1 - u) * u * (a + b) / 2 + u * u * b, yy = y + 2 * (1 - u) * u * 32; line(c, `M${x - 1.4} ${yy + 2.6} L${x + 1.4} ${yy - 2.8}`, 'rgba(178,126,74,.42)', 0.9); }
    }
    for (const x of POSTS) post(c, d * x, FRONT - 1.6, 51);
  }
}

// ── ภาพรวม + แคช ──────────────────────────────────────────────
const BOX = [-HALF - 10, -(PIER.oy - 128) * K, HALF * 2 + 20, (PIER.oy - 128) * K + BOT];
/** ชิ้นส่วนเรียงจากหลังมาหน้า — ทยอยวาดทีละชิ้นก่อนเข้าจอได้ (ไม่กระตุก) */
const PARTS = [deck, (c) => art(c, () => { soffit(c); leftWing(c); }), (c) => art(c, rightWing), (c) => art(c, portal), (c) => art(c, () => { roof(c); wheel(c); pair(c, banner); }), jetty];
// ป้ายชื่ออยู่ในชั้นแยก (สองฝั่งใช้ภาพท่าเดียวกัน ต่างแค่ชื่อ)
const SPR = {
  rope: [[ROPE.x, ROPE.y, ROPE.w, ROPE.h], ropes],
  lantern: [[-15, -2, 30, 47], (c) => { c.scale(K, K); lantern(c); }],
};
let tiny = null, prep = null;
function image(key, b, draw, s) {
  let cv = cachedImage(key, s);
  if (!cv) {
    tiny ||= Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d');
    tiny.setTransform(s, 0, 0, s, 0, 0); cached(tiny, key, ...b, (c) => { c.lineCap = c.lineJoin = 'round'; draw(c); }); cv = cachedImage(key, s);
  }
  return cv;
}
const put = (c, n, s) => { const [b, fn] = SPR[n]; c.drawImage(image('pier:' + n, b, fn, s), ...b); };
/** ทยอยวาดภาพท่าเรือไม่เกิน ms มิลลิวินาที (Infinity = ให้จบ) */
function bake(s, ms) {
  if (cachedImage('pier', s)) return;
  if (!prep || Math.abs(prep.s - s) > 0.01) { const cv = document.createElement('canvas'); cv.width = Math.ceil(BOX[2] * s); cv.height = Math.ceil(BOX[3] * s); const g = cv.getContext('2d'); g.scale(s, s); g.translate(-BOX[0], -BOX[1]); g.lineCap = g.lineJoin = 'round'; prep = { s, cv, g, i: 0 }; }
  const t0 = performance.now();
  while (prep.i < PARTS.length) { const g = prep.g; g.save(); PARTS[prep.i++](g); g.restore(); if (performance.now() - t0 > ms) return; }
  const { cv } = prep; prep = null; image('pier', BOX, (c) => { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(cv, 0, 0); c.restore(); }, s);
}
/** ชื่อท่าบนแผ่นน้ำเงิน · lit = ตัวหนังสือสว่างตอนกลางคืน (ไม่มีเงา ทับหลังม่านแสง) */
function sign(c, p, lit = false) {
  c.scale(K, K); c.translate(-PIER.ox, -PIER.oy); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  // ขนาด/แนวตัวอักษรคิดจากความสูงจริงรวมสระกับวรรณยุกต์ — ไม้เอกบน "ฝั่ง" ต้องไม่ชนขอบแผ่นน้ำเงิน (300..386)
  let f = 60, m; do { f -= 2; c.font = `700 ${f}px Mali, sans-serif`; m = c.measureText(p.name); } while (m.width > 372 || m.actualBoundingBoxAscent + m.actualBoundingBoxDescent > 68);
  const y = 343 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  if (!lit) { c.fillStyle = sea(0.45); c.fillText(p.name, 886, y + 4); }
  c.fillStyle = lit ? '#FFF6DC' : '#FFFFFF'; c.fillText(p.name, 886, y);
}
const signBox = [-124, -198, 248, 52];
function still(c, p, s) { c.drawImage(litImage(c, 'pier', ...BOX, cachedImage('pier', s)), ...BOX); c.drawImage(image('pierSign:' + p.id, signBox, (g) => sign(g, p), s), ...signBox); }

/** ท่าเรือที่อยู่ในจอ (หลังตัวน้อง) · ใกล้ถึงแล้ว = ทยอยวาดภาพรอไว้ */
export function drawPiers(c, camX, vw, t) {
  const s = c.getTransform().a;
  for (const p of PIERS) {
    const d = p.door;
    if (d + HALF + 20 < camX || d - HALF - 20 > camX + vw) { if (Math.abs(d - camX - vw / 2) < 1700) bake(s, 4); continue; }
    bake(s, Infinity);
    c.save(); c.translate(d, GY); const clear = riverOn(); if (!clear) still0(c); still(c, p, s); live(c, t, s, d, clear); c.restore();
  }
}
/** ของขยับ: โคมแกว่งตามลม · วงคลื่นรอบเสา · แสงวิบบนน้ำ */
function live(c, t, s, d, clear) {
  c.save(); c.translate(0, (404 - PIER.oy) * K); c.rotate(Math.sin(t * 0.021 + d) * 0.045 + Math.sin(t * 0.047) * 0.018); put(c, 'lantern', s); c.restore();
  if (clear) return;   // น้ำใส: วงคลื่นรอบเสากับแสงวิบเป็นคลื่นจริงแล้ว (stepRiver)
  c.lineWidth = 1.1; c.strokeStyle = '#FFFFFF';
  [[-97, BOT - 3, 17], [97, BOT - 3, 17], [-146, FRONT + 24, 8], [212, FRONT + 24, 8], [-282, FRONT + 24, 8], [350, FRONT + 24, 8]].forEach(([x, y, r], i) => {
    const u = (t * 0.011 + i * 0.37) % 1; c.globalAlpha = (1 - u) * 0.6; c.beginPath(); c.ellipse(x, y, r + u * 12, 2 + u * 2.4, 0, 0, TAU); c.stroke();
  });
  c.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const a = Math.sin(t * 0.032 + i * 2.3); if (a < 0.1) continue; const e = i % 2 ? 1 : -1, x = e * (JET + 26 + (i * 47) % 250) + Math.sin(t * 0.01 + i) * 5, y = 55 + (i * 17) % 12; c.globalAlpha = a * 0.6; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, y); c.stroke(); }
  c.globalAlpha = 1;
}
let layer = null;
/** เสาเชือกริมหน้า — วาดหลังตัวน้องทุกตัว · veil = ม่านแสงเย็น/กลางคืนทาเฉพาะชิ้นนี้ */
export function drawPierRope(c, camX, vw, veil) {
  const s = c.getTransform().a;
  for (const p of PIERS) {
    if (p.door + ROPE.x > camX + vw || p.door - ROPE.x < camX) continue;
    if (!veil) { c.save(); c.translate(p.door, GY); put(c, 'rope', s); c.restore(); continue; }
    const m = c.getTransform(), W = c.canvas.width, y0 = Math.floor((GY + ROPE.y) * m.d + m.f), h = Math.ceil(ROPE.h * m.d) + 2;
    if (y0 > c.canvas.height || y0 + h < 0) continue;
    layer ||= document.createElement('canvas'); if (layer.width < W || layer.height < h) { layer.width = W; layer.height = h; }
    const g = layer.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, h); g.setTransform(m.a, 0, 0, m.d, m.e, m.f - y0);
    g.save(); g.translate(p.door, GY); put(g, 'rope', s); g.restore();
    g.save(); g.globalCompositeOperation = 'source-atop'; veil(g); g.restore();
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layer, 0, 0, W, h, 0, y0, W, h); c.restore();
  }
}
/** แสงกลางคืน (หลังม่านแสง · พิกัดโลก): โคมกลางซุ้ม ไฟฝังฝ้า ช่องขายตั๋ว ช่องกลม + แสงสะท้อนบนพื้นไม้/ผิวน้ำ */
export function drawPierNight(c, p, a, level, glow) {
  const amber = '255,190,104', pearl = '255,247,208', spill = a * (0.24 + 0.22 * level);
  c.save(); c.translate(p.door, GY);
  const at = (x, y) => [(x - PIER.ox) * K, (y - PIER.oy) * K];
  c.save(); c.scale(K, K); c.translate(-PIER.ox, -PIER.oy); c.globalAlpha = 0.85 * a;
  for (const [x, y] of DOWN) E(c, x, y, 19, 5.6, '#FFF6D2');
  c.globalAlpha = 0.34 * a; c.fillStyle = '#FFE9AE'; c.fill(box(1201, 482, 205, 121, 19)); c.globalAlpha = 0.62 * a; c.fillStyle = G(c, 0, 497, 0, 555, '#FFF3C2', '#FFD182'); c.fill(circle(1495, 526, 29.5)); c.restore();
  for (const [x, y] of DOWN) { const [u, v] = at(x, y + 4); glow(c, u, v, 34, 15, pearl, 0.75 * a); glow(c, u, v + 52, 46, 62, amber, 0.24 * a); if (level) glow(c, u, 10, 58, 13, amber, spill); }
  { const [u, v] = at(1303, 540); glow(c, u, v, 74, 48, amber, 0.4 * a); }
  { const [u, v] = at(1495, 526); glow(c, u, v, 27, 27, amber, 0.44 * a); }
  { const [u, v] = at(886, 470); glow(c, u, v, 74, 78, amber, 0.66 * a); glow(c, u, v, 24, 26, pearl, 0.8 * a); if (level) { glow(c, 0, 14, 112, 24, amber, 1.25 * spill); glow(c, 0, 52, 104, 15, amber, 0.8 * spill); } }
  { const [u, v] = at(886, 343); glow(c, u, v, 136, 34, pearl, 0.2 * a); c.save(); c.globalAlpha = 0.72 * a; c.drawImage(image('pierSignLit:' + p.id, signBox, (g) => sign(g, p, true), c.getTransform().a), ...signBox); c.restore(); }
  if (level) for (const d of [-1, 1]) glow(c, d * 232, 66, 78, 9, amber, 0.5 * spill);
  c.restore();
}
/** ท่าเรือวางที่ไหนก็ได้ (แผนที่โลกเหมียว · แผนที่ล่องเรือ): กลางท่า cx · ฐาน baseY · สเกล s — ภาพนิ่ง · land = เอาแค่ศาลา + พื้นไม้ (ไม่มีน้ำ/ไม้ยื่น) */
export function drawPierAt(c, id, cx, baseY, s, land = false) {
  const p = PIERS.find((q) => q.id === id) || PIERS[0];
  c.save(); c.translate(cx, baseY); c.scale(s, s); const k = c.getTransform().a;
  if (land) { c.beginPath(); c.rect(BOX[0], BOX[1], BOX[2], FRONT + 10.4 - BOX[1]); c.clip(); }
  c.drawImage(image('pierMap', BOX, (g) => { still0(g); for (const fn of PARTS) { g.save(); fn(g); g.restore(); } ropes(g); g.save(); g.translate(0, (404 - PIER.oy) * K); g.scale(K, K); lantern(g); g.restore(); }, k), ...BOX);
  c.drawImage(image('pierMapSign:' + p.id, signBox, (g) => sign(g, p), k), ...signBox);
  c.restore();
}
