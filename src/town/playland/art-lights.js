// src/town/playland/art-lights.js
// ─────────────────────────────────────────────────────────────
// เสาไฟงานวัดพาสเทล + สายไฟสองเส้นพาดเหนือลานเครื่องเล่น (ผู้ใช้ 24 ธ.ค. 2026 ภาพแบบ "ซุ้มไฟงานวัดพาสเทลน่ารัก" ยืดเสาให้สูงขึ้น)
//   เสา = พิกเซลของภาพแบบ (0, 0 = กลางฐาน ขึ้นไปเป็นลบ) ย่อด้วย POLES.k · สาย/หลอดไฟ = หน่วยเมือง
//   เส้นบน = หลอดใหญ่ทรงหยดน้ำ/กลมตามแบบ · เส้นล่าง = ไฟดวงเล็กหลายทรง เว้นห่างกันพอ ๆ กับหลอดใหญ่ (ผู้ใช้ 24–25 ธ.ค.) · แต่ละดวงค่อย ๆ เปลี่ยนสีไล่กันไปตามสาย (ผู้ใช้ 25 ธ.ค.)
//   สายกับหลอดไหวตามลมเบา ๆ · กลางคืนหลอดเรืองแสงตามสี มีแสงสีตกบนพื้น · ไม่มีเส้นขอบตัด
// ─────────────────────────────────────────────────────────────
import { GY } from '../layout.js';
import { PLAN } from '../plan/index.js';
import { cached } from '../world.js';
import { bake, put, scaleOf } from '../picnic/bake.js';
import { G, P, E, inside } from '../cafe/parts.js';
import { solid, box } from '../town-upgrade.js';
import { feather, blob } from '../sala-bridge.js';
import { POLES, GACHA, CONDO } from './spots.js';

const WH = (a) => 'rgba(255,255,255,' + a + ')', SP = (a) => 'rgba(92,46,142,' + a + ')', SG = (a) => 'rgba(168,92,20,' + a + ')', SC = (a) => 'rgba(160,98,52,' + a + ')';
const GOLD = ['#FFEFA8', '#FFD25A', '#E9A93A'], LILAC = ['#EAD8FA', '#DCBFF3', '#B791DB'], CREAM = ['#FFFBEE', '#FEEFD2', '#EFD3A6'], ROPE = '#C4986C', ROPE_HI = '#EFD3AC';   // สายไฟน้ำตาลอ่อน (ผู้ใช้ 25 ธ.ค. 2026)

// ── เสา ───────────────────────────────────────────────────────
const TALL = 70, Y = (y) => y - 866 - (y < 700 ? TALL : 0) - (y < 240 ? POLES.rise : 0);   // y ในภาพแบบ → สูงจากพื้น (ช่วงเสายาวยืดขึ้น · หัวเสากับจุดผูกสายเส้นบนยกอีก POLES.rise เส้นล่างอยู่ที่เดิม — ผู้ใช้ 25 ธ.ค.)
/** เงาทอดจากชิ้นบนลงชิ้นล่าง */
const under = (c, p, y, h, a) => inside(c, p, () => { c.fillStyle = G(c, 0, y, 0, y + h, SP(a), SP(0)); c.fillRect(-100, y, 200, h); });
/** ชิ้นกลมรอบเสา: ไล่สีขวางลำตัว + ขอบนูน + แสงแนวตั้งซ้าย */
function turned(c, d, r, cols, y0, y1, ink, w = 5) {
  const p = solid(c, d, [cols[0], cols[1], [0.62, cols[1]], cols[2]], y0, y1, { across: [-r, r], w, ink, hi: 0.5, lo: 0.24 });
  inside(c, p, () => feather(c, 'M' + -r * 0.5 + ' ' + (y0 + 7) + ' V' + (y1 - 7), WH, 0.62, r * 0.34, 5));
  return p;
}
function ring(c, y, h, r) {
  const p = solid(c, box(-r, y, r * 2, h, h * 0.48), GOLD, y, y + h, { w: 4, ink: SG, hi: 0.9, lo: 0.42 });
  inside(c, p, () => { c.fillStyle = G(c, -r, 0, r, 0, SG(0.1), [0.3, SG(0)], [0.6, SG(0)], SG(0.36)); c.fillRect(-r, y, r * 2, h); });
  E(c, -r * 0.48, y + h * 0.34, r * 0.2, h * 0.14, WH(0.8));
}
/** ห่วงเชือก + ปมที่มัดสายกับเสา (วาดก่อนเสา = โผล่จากหลังเสา) */
function tie(c, d, y, x1, y1) {
  c.save(); c.scale(d, 1); c.lineCap = c.lineJoin = 'round';
  const loop = 'M20 ' + (y - 4) + ' C36 ' + (y - 15) + ' 60 ' + (y - 9) + ' ' + (x1 - 5) + ' ' + (y1 - 3) + ' M20 ' + (y + 8) + ' C34 ' + (y + 18) + ' 56 ' + (y1 + 9) + ' ' + (x1 - 5) + ' ' + (y1 + 3);
  P(c, loop, null, ROPE, 5.2); c.translate(0, -1); P(c, loop, null, ROPE_HI, 1.7); c.translate(0, 1);
  c.translate(x1, y1); c.rotate(0.42); solid(c, box(-9, -10, 17, 20, 6), ['#DDB78C', '#C4986C', '#A3764C'], -10, 10, { w: 4, ink: SC, hi: 0.4, lo: 0.3 });
  c.restore();
}
function pole(c, left, right) {
  blob(c, 0, 1, 112, 13, SP, 0.42);
  for (const [d, on] of [[-1, left], [1, right]]) if (on) { tie(c, d, Y(163), 72, Y(168)); tie(c, d, Y(288), 58, Y(301)); }
  // ลำเสา
  const s1 = turned(c, box(-23, Y(532), 46, Y(722) - Y(532)), 23, LILAC, Y(532), Y(722), SP), s2 = turned(c, box(-22, Y(346), 44, 188), 22, LILAC, Y(346), Y(534), SP), s3 = turned(c, box(-19, Y(204), 38, Y(284) - Y(204)), 19, LILAC, Y(204), Y(284), SP);
  under(c, s1, Y(541), 20, 0.3); under(c, s2, Y(355), 20, 0.3); under(c, s3, Y(212), 16, 0.3);
  // ฐาน: ฐานม่วงใหญ่ขอบทอง → ชั้นม่วง → ถ้วยครีมผายลง
  const foot = turned(c, 'M-90 -20 C-90 -52 -66 -72 -42 -74 H42 C66 -72 90 -52 90 -20 V-14 H-90Z', 90, LILAC, -74, -14, SP, 7);
  under(c, foot, -62, 16, 0.32); E(c, -56, -47, 13, 6, WH(0.55), -0.5);
  ring(c, -30, 30, 90);
  const tier = turned(c, 'M-49 -76 C-48 -94 -36 -102 -24 -103 H24 C36 -102 48 -94 49 -76Z', 49, LILAC, -103, -76, SP);
  under(c, tier, -98, 10, 0.26); ring(c, -86, 23, 55);
  const cup = turned(c, 'M-24 -140 H24 C24 -122 30 -112 33 -98 C20 -90 -20 -90 -33 -98 C-30 -112 -24 -122 -24 -140Z', 33, CREAM, -140, -92, SC);
  under(c, cup, -134, 14, 0.24); ring(c, -152, 18, 30);
  ring(c, Y(523), 18, 28);
  // ลูกกลมครีมคั่นวงแหวนทอง
  const ball = turned(c, new Path2D('M-34 ' + Y(315) + ' a34 29 0 1 1 68 0 a34 29 0 1 1 -68 0Z'), 34, CREAM, Y(286), Y(344), SC); under(c, ball, Y(290), 13, 0.24); E(c, -14, Y(305), 8, 5, WH(0.8), -0.5);
  ring(c, Y(276), 16, 26); ring(c, Y(338), 18, 26);
  // คอครีม + หัวเสาหูแมว
  const neck = turned(c, 'M-30 ' + Y(150) + ' H30 C30 ' + Y(172) + ' 23 ' + Y(180) + ' 22 ' + Y(204) + ' H-22 C-23 ' + Y(180) + ' -30 ' + Y(172) + ' -30 ' + Y(150) + 'Z', 30, CREAM, Y(150), Y(204), SC);
  under(c, neck, Y(152), 18, 0.32); ring(c, Y(196), 17, 25);
  for (const d of [-1, 1]) {
    c.save(); c.translate(0, Y(0)); c.scale(d, 1);
    solid(c, 'M49 139 C66 122 74 98 68 87 C62 81 38 90 25 101Z', CREAM, 84, 139, { w: 5, ink: SC, hi: 0.8, lo: 0.3 });
    solid(c, 'M46 127 C56 116 61 103 58 98 C54 95 42 100 34 107Z', ['#FFC4D2', '#FBA0B6', '#EE87A2'], 96, 127, { w: 3, ink: SC, hi: 0.4, lo: 0.2 });
    c.restore();
  }
  const dome = turned(c, 'M-52 ' + Y(142) + ' C-52 ' + Y(113) + ' -30 ' + Y(97) + ' 0 ' + Y(97) + ' C30 ' + Y(97) + ' 52 ' + Y(113) + ' 52 ' + Y(142) + 'Z', 52, LILAC, Y(97), Y(142), SP);
  under(c, dome, Y(98), 9, 0.22); E(c, -22, Y(114), 12, 5.5, WH(0.62), -0.55);
  ring(c, Y(130), 22, 55);
  // จุกทอง + ดาวสี่แฉก
  solid(c, 'M-13 ' + Y(74) + ' C-13 ' + Y(69) + ' 13 ' + Y(69) + ' 13 ' + Y(74) + ' V' + Y(84) + ' H-13Z', GOLD, Y(70), Y(84), { w: 4, ink: SG, hi: 0.8, lo: 0.3 }); ring(c, Y(81), 17, 19);
  c.save(); c.translate(0, Y(44));
  solid(c, 'M0 -33 C3 -33 5 -14 9 -9 C14 -5 35 -4 35 0 C35 4 14 5 9 9 C5 14 3 31 0 31 C-3 31 -5 14 -9 9 C-14 5 -35 4 -35 0 C-35 -4 -14 -5 -9 -9 C-5 -14 -3 -33 0 -33Z', GOLD, -33, 31, { w: 5, ink: SG, hi: 0.9, lo: 0.4 });
  P(c, 'M0 -24 C1 -10 -4 -4 -24 0 C-6 0 -1 -6 0 -24Z', WH(0.7)); c.restore();
}

// ── สายไฟ + หลอด ─────────────────────────────────────────────
export const HUES = [
  ['#FFD9E6', '#FF9DBD', '#E9709A', '255,140,184'], ['#FFF3BE', '#FFD75E', '#EDB02E', '255,214,96'], ['#D3FAE1', '#8FE8B6', '#54C88E', '130,240,180'],
  ['#D9F0FF', '#93CFFC', '#5CA8E8', '130,205,255'], ['#EEDCFF', '#CBA2F6', '#A274DC', '204,160,255'],
];
const SHAPE = [
  'M-4 7 C-4.600 12 -8.300 16 -8.300 22 C-8.300 27.600 -4.600 31.400 0 31.400 C4.600 31.400 8.300 27.600 8.300 22 C8.300 16 4.600 12 4 7Z',   // หยดน้ำ
  'M-4 7 C-4.400 8.600 -10 11.600 -10 18.200 C-10 23.700 -5.500 28 0 28 C5.500 28 10 23.700 10 18.200 C10 11.600 4.400 8.600 4 7Z',            // กลม
];
/** หลอดไฟหนึ่งดวง (0, 0 = จุดแขวนบนสาย): ขั้วน้ำตาล แก้วสีใส ไส้สว่างข้างใน */
function bulb(c, hue, round) {
  const [hi, mid, lo] = HUES[hue], p = new Path2D(SHAPE[round]), cy = round ? 18.4 : 21, r = round ? 10 : 8.3;
  c.fillStyle = G(c, 0, 7, 0, 31, mid, mid, lo); c.fill(p);
  inside(c, p, () => {
    const g = c.createRadialGradient(0, cy, 0, 0, cy, r * 1.12); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.34, hi); g.addColorStop(0.8, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-12, 5, 24, 30);
    c.lineWidth = 2; c.strokeStyle = lo; c.globalAlpha = 0.5; c.stroke(p); c.globalAlpha = 1;
    c.fillStyle = G(c, 0, 7, 0, 12, 'rgba(92,46,60,.34)', 'rgba(92,46,60,0)'); c.fillRect(-12, 7, 24, 5);
  });
  c.save(); c.translate(0, cy); P(c, 'M-2.700 3.600 C-2.700 -1 -2.400 -3.400 -1.400 -3.400 C-.5 -3.400 -.4 -1 0 1.800 C.4 -1 .5 -3.400 1.400 -3.400 C2.400 -3.400 2.700 -1 2.700 3.600', null, '#FFFDF0', 1.5); c.restore();
  E(c, -r * 0.52, cy - r * 0.42, 1.5, 2.7, WH(0.85), 0.5); E(c, r * 0.5, cy + r * 0.5, 0.9, 1.5, WH(0.5), 0.5);
  solid(c, 'M-2.600 -.6 C-2.600 -2.600 2.600 -2.600 2.600 -.6 L4.500 8 C4.500 9.200 -4.500 9.200 -4.500 8Z', ['#D9B086', '#BE8F64', '#9A6C46'], -2, 9, { across: [-4.5, 4.5], w: 1.4, ink: SC, hi: 0.4, lo: 0.3 });
  P(c, 'M-3.500 3.600 Q0 4.700 3.500 3.600', null, 'rgba(110,64,30,.4)', 0.9);
}
// ไฟดวงเล็กของเส้นล่าง: ดาว · หัวใจ · หน้าแมว · พระจันทร์ · ดอกไม้ · อุ้งเท้า · ปลา · เพชร (กลางดวง = 0, 0)
const petals = (n, r, R) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2, x = Math.cos(a) * R, y = Math.sin(a) * R; return 'M' + (x + r).toFixed(2) + ' ' + y.toFixed(2) + ' a' + r + ' ' + r + ' 0 1 1 -' + 2 * r + ' 0 a' + r + ' ' + r + ' 0 1 1 ' + 2 * r + ' 0Z'; }).join('');
const starPts = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 3.5 : 7; return (Math.cos(a) * r).toFixed(2) + ' ' + (Math.sin(a) * r).toFixed(2); });
const MINI = [
  'M' + starPts.join('L') + 'Z',
  'M0 6.200 C-3 3.600 -6.600 1 -6.600 -2.200 C-6.600 -5.600 -2.200 -6.600 0 -3.200 C2.200 -6.600 6.600 -5.600 6.600 -2.200 C6.600 1 3 3.600 0 6.200Z',
  'M-6.200 .8 C-6.600 -2.600 -6.600 -5.600 -5.600 -6.600 C-4.600 -6.800 -3 -5.200 -2.200 -4.600 Q0 -5.200 2.200 -4.600 C3 -5.200 4.600 -6.800 5.600 -6.600 C6.600 -5.600 6.600 -2.600 6.200 .8 C6 4.400 3.400 5.800 0 5.800 C-3.400 5.800 -6 4.400 -6.200 .8Z',
  'M2.400 -6.600 C-2.600 -7.200 -6.400 -3.800 -6.200 .6 C-6 5 -1.600 7.400 2.800 5.800 C3.800 5.400 4.800 4.600 5.400 3.600 C1.600 4 -1 1.800 -1 -1.200 C-1 -3.600 .2 -5.400 2.400 -6.600Z',
  petals(5, 2.75, 3.7) + 'M2.600 0 a2.600 2.600 0 1 1 -5.200 0 a2.600 2.600 0 1 1 5.200 0Z',
  'M0 -.6 C2.600 -.8 5 2 4.600 4.200 C4.200 6.200 2 5.400 0 5.400 C-2 5.400 -4.200 6.200 -4.600 4.200 C-5 2 -2.600 -.8 0 -.6Z' + [[-5.2, -1.2], [-1.9, -4.5], [1.9, -4.5], [5.2, -1.2]].map(([x, y]) => 'M' + (x + 1.7) + ' ' + y + ' a1.700 2 0 1 1 -3.400 0 a1.700 2 0 1 1 3.400 0Z').join(''),
  'M-7 0 C-5 -4.600 .6 -5.400 3.200 -1.400 C4.400 -2.800 5.800 -4.200 7 -4.200 C6.400 -1.800 6.400 1.800 7 4.200 C5.800 4.200 4.400 2.800 3.200 1.400 C.6 5.400 -5 4.600 -7 0Z',
  'M0 -6.800 C.8 -2.600 2.600 -.8 6.400 0 C2.600 .8 .8 2.600 0 6.800 C-.8 2.600 -2.600 .8 -6.400 0 C-2.600 -.8 -.8 -2.600 0 -6.800Z',
];
/** ไฟดวงเล็ก (0, 0 = จุดแขวนบนสาย): ขั้วทองจิ๋ว + แก้วสีเรืองข้างใน */
export function mini(c, hue, kind) {
  const [hi, mid, lo] = HUES[hue], p = new Path2D(MINI[kind]);
  c.save(); c.translate(0, 12.4);
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = G(c, 0, -7, 0, 7, mid, lo); c.lineWidth = 1.7; c.stroke(p); c.fillStyle = G(c, 0, -7, 0, 7, mid, mid, lo); c.fill(p);
  inside(c, p, () => { const g = c.createRadialGradient(0, 0.4, 0, 0, 0.4, 7); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.42, hi); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(-8, -8, 16, 16); });
  if (kind === 2) { for (const s of [-1, 1]) E(c, s * 2.3, 0.2, 0.75, 1, lo); P(c, 'M-1.200 2.100 Q-.6 2.900 0 2.200 Q.6 2.900 1.200 2.100', null, lo, 0.7); }
  if (kind === 6) E(c, -4.2, -0.8, 0.75, 0.9, lo);
  if (kind === 4) E(c, 0, 0, 1.9, 1.9, '#FFF6CF');
  E(c, kind === 6 ? -1.6 : -2.4, kind === 5 ? 1.6 : -2.6, 1.2, 0.75, WH(0.9), -0.6);
  c.restore();
  solid(c, 'M-1.600 -.8 C-1.600 -2 1.600 -2 1.600 -.8 L2.500 5 C2.500 6 -2.500 6 -2.500 5Z', GOLD, -2, 6, { across: [-2.5, 2.5], w: 1, ink: SG, hi: 0.5, lo: 0.3 });
}
const hook = (x, d, low) => { const [dx, h] = low ? POLES.low : POLES.up; return [x + d * dx, GY - h]; }, FAR = 620, WIDE = 760, NEAR = 40, EDGE = 45;   // สายยาวสุด: เสากับหลังคา · เสากับเสา · สั้นกว่านี้ไม่ผูก · เสาที่ล้ำเข้าไปหลังร้านไม่เกินนี้ยังใช้เป็นเสาข้างร้านได้
/** ร้านอื่นที่สายไฟห้ามพาดผ่านหน้า/หลัง */
const WALLS = new Set(['food', 'care', 'home', 'exchange', 'mill', 'roses', 'castle', 'fountain', 'grove']);
/**
 * สายไฟทุกเส้นจากตำแหน่งของที่วางอยู่ (ผู้ใช้ 26 ธ.ค. 2026 ย้ายเสาได้อิสระ): เสาสองต้นที่อยู่ติดกันผูกถึงกันเอง ห่างเกินไป = ไม่ผูก
 *   ร้านของเล่น / ร้านสายไหม / คอนโดแมว = สายจบที่ขอบหลังคาสองข้าง ไม่พาดผ่านตัวร้าน (ผู้ใช้ 27 ธ.ค. 2026 ไฟห้อยบังหน้าร้าน) · เสาที่ตั้งอยู่หลังร้านไม่ผูกสาย
 *   มีชิงช้าคั่น = เส้นล่างผูกกับหัวคานหูแมว · ร้านอื่นคั่นอยู่ = ไม่ผูก
 * items = ของในผัง [{ t, x }] (เกมกับหน้าจัดเมืองใช้ตัวเดียวกัน) · คืน strings, rings, poles [x, ผูกซ้าย, ผูกขวา], hidden = x ของเสาที่ร้านบังมิด (ไม่ต้องเรืองแสง)
 */
export function festoonOf(items) {
  const x = (t) => items.find((o) => o.t === t)?.x ?? 1e9;
  return stringsFor({ poles: items.filter((o) => o.t === 'pole').map((o) => o.x).sort((a, b) => a - b), toy: x('toy'), candy: x('candy'), condo: x('condo'), swings: x('swingset'), tunnel: x('tunnel'), seesaw: x('seesaw'), tall: items.filter((o) => WALLS.has(o.t)).map((o) => o.x) });
}
function stringsFor(q) {
  const A = q.poles, out = [], l = new Set(), r = new Set(), roof = (px, py) => [q.condo + (px - 12) * CONDO.k, GY + (py - CONDO.oy) * CONDO.k];
  // ร้านที่สายไปจบที่หลังคา: x0–x1 = ตัวร้าน · L/R = ขอบหลังคาสองข้าง [จุดเส้นบน, จุดเส้นล่าง] · sag/hue = [บน, ล่าง ของข้างซ้าย, บน, ล่าง ของข้างขวา] หย่อนกี่ส่วนของความยาว · solid = ทึบ บังเสาที่อยู่ข้างหลังมิด
  const toy = [[91, 104], [13, 172], [554, 101], [624, 164]].map(([d, y]) => [q.toy + d, y]), candy = [[-257, 246], [-259, 203], [257, 246], [259, 203]].map(([d, h]) => [q.candy + d, GY - h]);
  const shops = [
    { solid: true, x0: toy[1][0], x1: toy[3][0], L: [toy[0], toy[1]], R: [toy[2], toy[3]], sag: [0.09, 0.15, 0.1, 0.11], hue: [3, 2, 4, 5] },
    { solid: true, x0: candy[1][0], x1: candy[3][0], L: [candy[0], candy[1]], R: [candy[2], candy[3]], sag: [0.1, 0.17, 0.11, 0.18], hue: [2, 0, 1, 3] },
    { x0: roof(176, 0)[0], x1: roof(933, 0)[0], L: [roof(190, 138), roof(207, 262)], R: [roof(920, 90), roof(905, 96)], sag: [0.1, 0.1, 0.071, 0.115], hue: [2, 1, 1, 4] },
  ].filter((o) => o.x0 < 1e8);
  const add = (p0, p1, sag, hue, tiny) => { const d = p1[0] - p0[0]; if (d > NEAR && d < WIDE) out.push([p0, p1, sag * d, hue, tiny]); return d > NEAR && d < WIDE; };
  // เสาเรียงกับร้านจากซ้ายไปขวา: เสาที่ล้ำหลังร้านนิดเดียวยังเป็นเสาข้างร้าน · ลึกกว่านั้น = อยู่หลังร้าน ไม่ผูก
  const hidden = new Set(), row = shops.map((o) => ({ ...o, at: (o.x0 + o.x1) / 2 }));
  A.forEach((x, i) => { const o = shops.find((e) => x > e.x0 + EDGE && x < e.x1 - EDGE); if (!o) row.push({ i, x, at: x }); else if (o.solid) hidden.add(x); });
  row.sort((u, v) => u.at - v.at);
  for (let k = 0, n = 0; k + 1 < row.length; k++) {
    const u = row[k], v = row[k + 1], has = (x0, x1 = x0) => x0 > (u.x ?? u.x1) && x1 < (v.x ?? v.x0); if (u.L && v.L) continue;
    const up = [u.L ? u.R[0] : hook(u.x, 1), v.L ? v.L[0] : hook(v.x, -1)], low = [u.L ? u.R[1] : hook(u.x, 1, 1), v.L ? v.L[1] : hook(v.x, -1, 1)], L = up[1][0] - up[0][0], shop = u.L ? u : v.L ? v : null, e = u.L ? 2 : 0;
    if (L > (shop ? FAR : WIDE - 50) || q.tall.some((x) => has(x))) continue;
    const a = add(...up, shop ? shop.sag[e] : (0.097 - 0.037 * has(q.tunnel)) * 1.07, shop ? shop.hue[e] : n);
    let b;
    if (has(q.swings - 90, q.swings + 90)) { b = add(low[0], [q.swings - 90, 168], 0.045, 4, 1); b = add([q.swings + 90, 168], low[1], 0.045, 0, 1) || b; }
    else b = add(...low, shop ? shop.sag[e + 1] : Math.min(0.18, (has(q.seesaw) ? 60 : 70) / L), shop ? shop.hue[e + 1] : n + 3, 1);
    if (!shop) n++; if (a || b) { if (!u.L) r.add(u.i); if (!v.L) l.add(v.i); }
  }
  if (q.condo < 1e8) out.push([roof(440, 138), roof(657, 90), 16, 0]);   // ระหว่างหอสองหลังของคอนโด
  const strings = out.map(([[x0, y0], [x1, y1], sag, hue, tiny]) => {
    hue %= HUES.length;
    const n = Math.max(x1 - x0 < 60 ? 1 : 2, Math.round((x1 - x0) / (tiny ? 36 : 38))), at = Array.from({ length: n }, (_, j) => (j + 0.76) / (n + 0.52)).filter((u) => {   // เว้นหลอดที่จะโดนบังมิด: หลังป้ายอุ้งเท้าบนซุ้มสไลเดอร์ · หลังลูกไหมพรม · หลังเสา
      const x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + 4 * sag * u * (1 - u) + (tiny ? 12 : 20);
      return Math.abs(x - roof(1010, 0)[0]) > 52 && Math.hypot(x - q.tunnel - 8, y - GY + 98) > 112 && !(tiny && Math.abs(x - q.swings) < 106) && !A.some((p) => Math.abs(x - p) < 13);
    });
    return { x0, y0, x1, y1, sag, hue, at, tiny };
  });
  const rings = strings.flatMap((s) => [[s.x0, s.y0], [s.x1, s.y1]]).filter(([x, y]) => [...toy, ...candy].some(([a, b]) => a === x && b === y));
  return { strings, rings, poles: A.map((x, i) => [x, l.has(i), r.has(i)]), hidden };
}
const FEST = festoonOf(PLAN.items), A = POLES.x.filter((x) => !FEST.hidden.has(x)), STRINGS = FEST.strings;
const miniOf = (c, hue, kind) => bake('land:mini' + hue + kind, [-10, -4, 20, 26], scaleOf(c), (g) => mini(g, hue, kind));
/** ดวงเล็กสี hue ที่กำลังจางเป็นสี next */
const blend = (c, hue, next, f, kind) => { put(c, miniOf(c, hue, kind)); if (f > 0.01) { const a = c.globalAlpha; c.globalAlpha = a * f; put(c, miniOf(c, next, kind)); c.globalAlpha = a; } };
const breeze = (s, t) => Math.sin(t * 0.013 + s.x0 * 0.004);
/** ไฟดวงเล็ก: สีที่ผ่านไปแล้วกี่สี · f = กำลังจางไปสีถัดไปแค่ไหน — ดวงข้างกันเริ่มเปลี่ยนเหลื่อมกันนิด เห็นสีวิ่งเป็นคลื่น */
const HOLD = 92;   // เปลี่ยนหนึ่งสีทุก ~1.5 วิ (60 = 1 วิ)
const swap = (t, j) => { const p = t / HOLD + j * 0.21, n = Math.floor(p), u = Math.max(0, (p - n - 0.5) / 0.5); return [n * 2, u * u * (3 - 2 * u)]; };
/** ทุกหลอดในจอ: fn(x, y, มุมแกว่ง, สี, กลม?, ลำดับ, สาย, สีถัดไป, f) */
function eachBulb(camX, vw, t, fn, list = STRINGS) {
  for (const s of list) {
    if (s.x1 < camX - 30 || s.x0 > camX + vw + 30) continue;
    const w = breeze(s, t), sag = s.sag * (1 + w * 0.025);
    s.at.forEach((u, j) => { const x = s.x0 + (s.x1 - s.x0) * u, [n, f] = s.tiny ? swap(t, j) : [0, 0]; if (x > camX - 30 && x < camX + vw + 30) fn(x, s.y0 + (s.y1 - s.y0) * u + 4 * sag * u * (1 - u), w * 0.035 + Math.sin(t * 0.031 + j * 0.8 + s.x0) * 0.04, (s.hue + (s.tiny ? j * 2 + n : j)) % 5, s.tiny ? (s.hue + j * 3) % 8 : (s.hue + j) % 2, j, s, (s.hue + j * 2 + n + 2) % 5, f); });
  }
}

/** เสา สาย หลอด (หลังเครื่องเล่น) */
export function drawFestoon(c, camX, vw, t, { strings, rings, poles } = FEST) {
  c.save(); c.lineCap = c.lineJoin = 'round';
  for (const s of strings) {
    if (s.x1 < camX - 10 || s.x0 > camX + vw + 10) continue;
    const sag = s.sag * (1 + breeze(s, t) * 0.025), mx = (s.x0 + s.x1) / 2, my = (s.y0 + s.y1) / 2 + 2 * sag;
    for (const [w, col, dy] of s.tiny ? [[1.15, ROPE, 0], [0.38, ROPE_HI, -0.25]] : [[1.6, ROPE, 0], [0.5, ROPE_HI, -0.4]]) { c.beginPath(); c.moveTo(s.x0, s.y0 + dy); c.quadraticCurveTo(mx, my + dy, s.x1, s.y1 + dy); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
  }
  eachBulb(camX, vw, t, (x, y, a, hue, kind, j, s, next, f) => {
    c.save(); c.translate(x, y); c.rotate(s.tiny ? a * 1.8 : a);
    if (s.tiny) blend(c, hue, next, f, kind); else put(c, bake('land:bulb' + hue + kind, [-12, -4, 24, 38], scaleOf(c), (g) => bulb(g, hue, kind))); c.restore();
  }, strings);
  for (const [x, y] of rings) if (x > camX - 10 && x < camX + vw + 10) { c.lineWidth = 2.2; c.strokeStyle = '#E2A33C'; c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.stroke(); c.lineWidth = 0.8; c.strokeStyle = 'rgba(255,248,210,.9)'; c.beginPath(); c.arc(x, y, 3.4, 3.4, 4.9); c.stroke(); }
  poles.forEach(([x, l, r]) => {   // l, r = มีสายผูกข้างซ้าย/ขวา
    if (x < camX - 45 || x > camX + vw + 45) return;
    c.save(); c.translate(x, GY); c.scale(POLES.k, POLES.k); cached(c, 'land:pole' + +l + +r, -120, -935 - POLES.rise, 240, 952 + POLES.rise, (g) => { g.lineCap = g.lineJoin = 'round'; pole(g, l, r); }); c.restore();
  });
  c.restore();
}

/** กลางคืน: หลอดเรืองแสงตามสี กะพริบนุ่ม ๆ + แสงสีตกบนพื้น · ดาวหัวเสาเรืองทอง */
export function drawFestoonGlow(c, camX, vw, t, a, level, glow, list = STRINGS, posts = A) {
  const lit = level ? a * (0.25 + 0.2 * level) : 0;
  eachBulb(camX, vw, t, (x, y, ang, hue, kind, j, s, next, f) => {
    const tint = (gx, gy, rx, ry, v) => { glow(c, gx, gy, rx, ry, HUES[hue][3], v * (1 - f)); if (f > 0.01) glow(c, gx, gy, rx, ry, HUES[next][3], v * f); };   // แสงฟุ้งเปลี่ยนสีตามดวง
    const b = 0.86 + 0.14 * Math.sin(t * 0.034 + j * 2.1 + s.x0), cy = y + (s.tiny ? 12.4 : 20), cx = x - ang * (s.tiny ? 22 : 20);
    if (cy > 162 && Math.abs(cx - GACHA.x) < 44) { tint(cx, cy - 8, 26, 22, 0.3 * a * b); return; }   // หลบหลังหัวตู้กาช่า: เห็นแค่แสงฟุ้ง
    if (s.tiny) {   // ดวงเล็ก: ฟุ้งสี → ตัวดวงสว่างทับม่านกลางคืน (รูปทรงยังชัด) → แสงกลางดวงบาง ๆ
      tint(cx, cy, 19, 19, 0.8 * a * b);
      c.save(); c.globalAlpha = Math.min(1, 0.95 * a) * b; c.translate(x, y); c.rotate(ang * 1.8); blend(c, hue, next, f, kind); c.restore();
      glow(c, cx, cy, 6, 6, '255,250,228', 0.3 * a * b);
    }
    else { glow(c, cx, cy, 30, 30, HUES[hue][3], 0.72 * a * b); glow(c, cx, cy, 8, 10, '255,250,228', 0.92 * a * b); }
    if (lit && s.sag > 30 && j % (s.tiny ? 4 : 2) === 1) tint(x, GY + 10, 50, 13, 0.6 * lit * b);
  }, list);
  for (const x of posts) if (x > camX - 60 && x < camX + vw + 60) { glow(c, x, GY - 290 - POLES.rise * POLES.k, 24, 26, '255,214,110', 0.6 * a); if (lit) glow(c, x, GY + 7, 52, 14, '255,206,120', 0.6 * lit); }
}
/** แสงที่ทาตัวน้องเวลาเดินใต้สายไฟ */
export const FESTOON_LIGHTS = STRINGS.filter((s) => s.sag > 30).flatMap((s) => [0.25, 0.75].map((u) => ({ x: s.x0 + (s.x1 - s.x0) * u, y: s.y0 + s.sag * 0.75 + 20, r: 120, w: 0.6 })));
