// src/town/playland/art-slide.js
// ─────────────────────────────────────────────────────────────
// สไลเดอร์ของคอนโดแมว (ผู้ใช้ 24 ธ.ค. 2026 ให้วาดใหม่ตามรูปสไลเดอร์จริง: ชิ้นเดียวหล่อเรียบ ปลายเปิดโค้งมนลงพื้น)
//   พิกัด = พิกเซลของภาพแบบเหมือน art-condo.js · เส้นขอบมาจาก slideRims() ใน spots.js (ทางไถลใช้เส้นเดียวกัน)
//   back = เสาค้ำ ขอบไกล พื้นลื่น ปลายโค้ง (หลังตัวน้อง) · ring = ซุ้มอุ้งเท้า · near = ผนังข้างใกล้ตา (ทับตัวน้อง)
// ไม่มีเส้นขอบตัด ใช้ไล่สี แสงเงา และขอบนูน
// ─────────────────────────────────────────────────────────────
import { G, P, E, inside } from '../cafe/parts.js';
import { solid, box } from '../town-upgrade.js';
import { feather, blob } from '../sala-bridge.js';
import { slideRims } from './spots.js';

const SR = (a) => `rgba(168,44,84,${a})`, SC = (a) => `rgba(160,98,52,${a})`, SP = (a) => `rgba(92,46,142,${a})`, WH = (a) => `rgba(255,255,255,${a})`;
const PINK = ['#FFD0DA', '#FDA6BA', '#EA7F9B'], CREAM = ['#FFFBEE', '#FDECCF', '#EFD2A6'];
const N = 48, RIMS = slideRims(N), near = RIMS.map(([x, y]) => [x, y]), far = RIMS.map(([, , x, y]) => [x, y]);
const line = (pts) => pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L'), down = (pts, f) => pts.map(([x, y], i) => [x, y + f(i / N)]);
const [NX, NY] = near[N], [FX, FY] = far[N], FOOT = 559 - NY, FFOOT = 551.5 - FY;   // ปลาย: ขอบใกล้/ไกล · สูงจากพื้น (สองฝั่งจรดพื้น)
/** ผนังในฝั่งไกล: ลึกจากสันถึงพื้นลื่น (ปากซุ้มเสมอธรณี แล้วค่อยลึกลง · ปลายตื้นลงจนเสมอพื้น) */
const wall = (u) => 19 * Math.min(1, u / 0.22) ** 0.7 * (1 - Math.max(0, (u - 0.72) / 0.28) ** 2 * 0.86);
/** สันกลมตามแนวเส้น (ท่อหล่อ): เงา → เนื้อ → แสง */
function rim(c, d, w) {
  c.save(); c.lineCap = c.lineJoin = 'round';
  P(c, d, null, '#EE8AA4', w); c.translate(0, -w * 0.07); P(c, d, null, '#FBA9BC', w * 0.84); c.translate(0, -w * 0.1); P(c, d, null, '#FFC3D0', w * 0.52); c.translate(0, -w * 0.1); P(c, d, null, 'rgba(255,240,244,.85)', w * 0.2);
  c.restore();
}

export function slideBack(c, post, sleeve) {
  blob(c, 1180, 560, 130, 7, SP, 0.3); feather(c, `M${NX + 6} 561 L${FX + 12} ${FY + FFOOT + 1}`, SP, 0.42, 18, 8);
  // ในซุ้ม: ผนังด้านในเห็นความหนา
  const hole = new Path2D('M956 326 V235 A66 66 0 0 1 1088 235 V316 H1040 V246 A48 48 0 0 0 956 224Z');
  c.fillStyle = G(c, 960, 0, 1086, 0, '#F2A0B4', '#DB7C95', '#C4607D'); c.fill(hole);
  inside(c, hole, () => { c.fillStyle = G(c, 0, 170, 0, 216, SR(0.34), SR(0)); c.fillRect(950, 166, 144, 52); feather(c, 'M1040 320 V246 A48 48 0 0 0 956 224', (a) => `rgba(255,214,224,${a})`, 0.6, 6, 5); });
  // เสาค้ำแถวหลังใต้ชานซุ้ม
  post(c, 978, 372, 34, 160, true); sleeve(c, 974, 506, 42, 26, true);
  // ผนังด้านในฝั่งไกล
  const inner = new Path2D(`M${line(far)} L${line(down(far, (u) => wall(u) + 7).reverse())}Z`);
  c.fillStyle = G(c, 0, 300, 0, 520, '#EB8BA4', '#F29BB1', '#EE92AA'); c.fill(inner);
  // พื้นลื่นสีลาเวนเดอร์ ไหลพ้นปลายโค้งมนลงพื้น (ใต้ปลาย = หน้าตัดโค้ง)
  const floor = down(far, wall), end = floor[N], lip = `C${end[0] + 15} ${end[1] + 2} ${end[0] + 20} ${end[1] + 10} ${end[0] + 17} ${FY + FFOOT} L${NX + 15} ${NY + FOOT} L${NX - 8} ${NY + 14}`;
  const bed = new Path2D(`M${line(floor)} ${lip} L${line([...near].reverse())}Z`);
  c.fillStyle = G(c, 960, 312, 1300, 540, '#F7F1FE', '#EADFFA', '#F2EBFD'); c.fill(bed);
  inside(c, bed, () => {
    feather(c, `M1044 296 L${line(floor)}`, SP, 0.42, 30, 10);                                  // เงาจากขอบไกล
    feather(c, `M${line(near)}`, WH, 0.9, 40, 12);                                    // แสงสะท้อนริมขอบใกล้
    // ปลายโค้ง: พื้นม้วนลง → สว่างที่สันโค้ง แล้วเข้มลงถึงพื้น
    const cross = (d, e = 0) => `M${end[0] + d} ${end[1] + e} L${NX - 8 + d} ${NY + 16 + e}`;
    P(c, `M${end[0] + 6} ${end[1] - 2} L${NX - 4} ${NY + 12} L${NX - 4} ${NY + 40} H${end[0] + 40} V${end[1]}Z`, G(c, 1290, 520, 1312, 552, 'rgba(196,164,232,0)', [0.3, 'rgba(196,164,232,.5)'], 'rgba(158,118,206,.85)'));
    feather(c, cross(2, -1), WH, 0.95, 13, 7);
  });
  // พื้นในซุ้ม: ลาเวนเดอร์ผืนเดียวกับทางลื่น เรียบเสมอกัน ไม่มีธรณี (ผู้ใช้ 25 ธ.ค. 2026) · ลึกเข้าไปในซุ้มเข้มขึ้นนิดเดียว
  const deck = new Path2D('M940 303.500 L1040 294 L1092 310.500 L1050 330 L940 338Z');
  c.fillStyle = G(c, 1000, 296, 1003, 330, '#D6C4F0', [0.35, '#E4D8F8'], [0.66, '#EFE7FC'], 'rgba(243,236,253,0)'); c.fill(deck);
  inside(c, deck, () => feather(c, 'M1036 291 L1096 310', SP, 0.3, 12, 6));                // เงาตรงมุมผนังด้านใน
  // ขอบไกล: ท่อยาวเส้นเดียว ปลายโค้งมนจรดพื้น
  c.save(); c.beginPath(); c.rect(900, 200, 520, FY + FFOOT - 200); c.clip();
  rim(c, `M1092 ${far[0][1]} L${line(far.slice(1))} C${FX + 11} ${FY + 1} ${FX + 17} ${FY + 7} ${FX + 17} ${FY + 20} V${FY + 46}`, 15); c.restore();
}

/** ผนังนอกของซุ้ม: ความหนาของอุโมงค์ลากจากขอบซุ้มไปจนชิดเสาหอ (ผู้ใช้ 25 ธ.ค. 2026 ขีดให้เติมเต็ม) — วาดก่อนเสาหอ เสาทับรอยต่อเอง */
export function slideWall(c) {
  const outer = 'M899 330 V235 A92 92 0 0 1 991 143 H1022', p = new Path2D(`${outer} V156 A79 79 0 0 0 943 235 V330Z`);
  c.fillStyle = G(c, 0, 143, 0, 326, '#FFC4D0', [0.22, '#FBA9BC'], [0.7, '#F08FA8'], '#E17A95'); c.fill(p);
  inside(c, p, () => {
    feather(c, 'M899 330 V235 A92 92 0 0 1 991 143 H1022', WH, 0.75, 9, 5);                  // แสงบนสันนอก
    feather(c, 'M930 330 V235 A92 92 0 0 1 1022 143', SR, 0.5, 13, 7);                       // ร่องตรงที่ขอบซุ้มนูนขึ้นมา
    feather(c, 'M903 330 V188', SR, 0.4, 16, 8);                                             // เงาของเสาหอ
    c.fillStyle = G(c, 0, 296, 0, 328, SR(0), SR(0.4)); c.fillRect(895, 296, 60, 34);        // เข้มลงตรงโคน
  });
}
/** ซุ้มอุ้งเท้า: ขาสองข้างเสียบลงปลอกบนหัวขอบสไลเดอร์ */
export function slideRing(c) {
  const p = solid(c, 'M930 314 V235 A92 92 0 0 1 1114 235 V300 H1085 V235 A63 63 0 0 0 959 235 V314Z', ['#FFC9D4', '#FDA6BA', '#F690A8'], 143, 314, { w: 9, ink: SR, hi: 0.85, lo: 0.2 });
  inside(c, p, () => { feather(c, 'M1085 306 V235 A63 63 0 0 0 959 235 V320', SR, 0.42, 8, 5); for (const [x, y] of [[930, 300], [1085, 284]]) { c.fillStyle = G(c, 0, y - 22, 0, y, SR(0), SR(0.3)); c.fillRect(x, y - 22, 29, 22); } });
  // ปลอกครีมตรงรอยต่อขาซุ้มกับขอบสไลเดอร์
  //   ปลอกฝั่งใกล้หุ้มมาถึงผนังนอกด้วย จึงยาวไปทางเสาหอ
  solid(c, 'M930 299 H957 Q965 299 965 307 V315 Q965 323 957 323 H914 Q907 323 907 316 C907 308 917 299 930 299Z', CREAM, 299, 323, { w: 5, ink: SC, hi: 0.95, lo: 0.4 });
  solid(c, box(1079, 284, 41, 24, 8), CREAM, 284, 308, { w: 5, ink: SC, hi: 0.95, lo: 0.4 });
  // ป้ายอุ้งเท้า
  c.save(); c.translate(1022, 133);
  const pad = 'M0 -40 C8 -46 20 -43 24 -34 C36 -34 43 -24 40 -13 C39 -4 33 -1 32 4 C33 12 36 18 34 28 C32 39 22 41 12 40 H-12 C-22 41 -32 39 -34 28 C-36 18 -33 12 -32 4 C-33 -1 -39 -4 -40 -13 C-43 -24 -36 -34 -24 -34 C-20 -43 -8 -46 0 -40Z';
  c.save(); c.translate(0, 5); c.fillStyle = SR(0.3); c.fill(new Path2D(pad)); c.restore();
  solid(c, pad, CREAM, -44, 41, { w: 6, ink: SC, hi: 0.9, lo: 0.4 });
  solid(c, 'M0 -6 C11 -6 22 8 21 19 C20 29 9 30 0 30 C-9 30 -20 29 -21 19 C-22 8 -11 -6 0 -6Z', PINK, -6, 30, { w: 4, ink: SR, hi: 0.6 });
  for (const [x, y, r] of [[-26, -12, -0.4], [-10, -25, -0.12], [10, -25, 0.12], [26, -12, 0.4]]) { E(c, x, y, 6.4, 7.8, G(c, 0, y - 8, 0, y + 8, ...PINK), r); E(c, x - 1.5, y - 3, 2.4, 1.8, WH(0.6), r); }
  c.restore();
}

const LX = 899;   // หัวขอบใกล้ชิดเสาหอ (ผู้ใช้ 25 ธ.ค. 2026 วงให้ต่อเส้นชมพูถึงเสา)
/** ผนังข้างใกล้ตา: สันบนตามเส้นขอบ ใต้ท้องขนานกัน หัวปิดมนชิดเสาหอ ปลายโค้งมนนั่งบนพื้น */
export function slideNear(c) {
  const under = near.map(([x, y], i) => { const [ax, ay] = near[Math.max(0, i - 1)], [bx, by] = near[Math.min(N, i + 1)], L = Math.hypot(bx - ax, by - ay); return [x - ((by - ay) / L) * 45, Math.min(559, y + ((bx - ax) / L) * 45)]; });
  const body = new Path2D(`M${line(near)} C${NX + 13} ${NY + 1} ${NX + 20} ${NY + 9} ${NX + 19} ${NY + FOOT - 7} Q${NX + 19} 559 ${NX + 12} 559 L${line([...under].reverse())} L${LX + 9} ${near[0][1] + 45} Q${LX} ${near[0][1] + 45} ${LX} ${near[0][1] + 36} V${near[0][1] + 8} Q${LX} ${near[0][1]} ${LX + 8} ${near[0][1]}Z`);
  c.fillStyle = G(c, 960, 340, 1230, 560, '#FBA0B5', '#F791A9', '#EE829D'); c.fill(body);
  inside(c, body, () => {
    feather(c, `M${LX - 14} ${near[0][1] + 45} L${line(under)} L${NX + 20} 559`, SR, 0.42, 26, 9);              // ใต้ท้องเข้มลง
    feather(c, `M${LX - 9} ${near[0][1] + 19} L${line(down(near, () => 19))}`, SR, 0.22, 9, 5);                 // ร่องใต้สัน (ผนังหล่อสองระดับ)
    feather(c, `M${LX - 9} ${near[0][1] + 26} L${line(down(near, () => 26))}`, WH, 0.3, 6, 4);
    feather(c, `M${LX} ${near[0][1]} V${near[0][1] + 45}`, SR, 0.3, 9, 5);          // หัวมนฝั่งเสา
  });
  inside(c, body, () => rim(c, `M${LX + 7.5} ${near[0][1] + 7} L${line(down(near.slice(1), () => 7))} C${NX + 7} ${NY + 8} ${NX + 11.5} ${NY + 13} ${NX + 11.5} ${NY + 24} V570`, 15));
}
