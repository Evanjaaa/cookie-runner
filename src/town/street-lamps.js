// src/town/street-lamps.js
// ─────────────────────────────────────────────────────────────
// เสาไฟประจำโซนร้าน (ผู้ใช้ 24 ธ.ค. 2026 ตามแบบ "โคมไฟแมวคู่เสาโล่งบนพื้นขาว")
//   care = ร้านดูแลเหมียว: โคมหมวกแม่มดหูแมว ม่วงพลัม ดาวทอง
//   home = ร้านอัปเกรดอุปกรณ์: เสาเขียวโค้ง หัวโคมจอแมวเหมียว (dir -1 = หันหัวไปทางซ้าย)
//   xchg = ซุ้มแลกของรางวัล: เสากรมท่าปลอกทอง โคมดวงเดียวกับข้างประตูซุ้ม ติดหูแมว (หน่วยเมือง ไม่ใช้ S)
// พิกัดในไฟล์ = พิกเซลของภาพแบบ (1536 × 1024) ย่อด้วย S · จุด 0,0 ตอนวาด = กลางฐานที่พื้น
// ไม่มีเส้นขอบตัด ใช้แสงเงาไล่นุ่ม · ความสูงที่ยืนได้/ตำแหน่งดวงไฟอยู่ใน LAMP_ART (layout.js) · เสาโซนร้านอาหาร = cafe/street-art.js
// ─────────────────────────────────────────────────────────────
import { G, P, E, R, inside } from './cafe/parts.js';
import { solid, box } from './town-upgrade.js';
import { lantern } from './town-exchange.js';
import { paleLit } from './street-set.js';

const S = 0.16;
const PLUM = ['#A980BB', '#7C5790', '#533566'], LILAC = ['#E6C8F4', '#C598DA', '#9A6EB2'], TEAL = ['#6CA59A', '#3D7D73', '#21544D'];   // เข้มกว่าแบบเล็กน้อย เผื่อแสงโคมกลางวันทับให้อ่อนลง
const GOLD = ['#FFEDB0', '#F6C865', '#CE9140'], DARK = '#4C3160';
const IP = (a) => `rgba(58,28,78,${a})`, IT = (a) => `rgba(12,52,50,${a})`, IG = (a) => `rgba(132,78,22,${a})`;   // เงาพลัม · เขียว · ทอง
const flip = (d, cx) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${2 * cx - x} ${y}`);   // กลับซ้ายขวารอบ cx (พาธที่มีแต่คู่ x y)
const both = (d, cx, fn) => { fn(d); fn(flip(d, cx)); };
const mid = (x0, x1, q) => ['across', [x0, x1], [q[1], [0.3, q[0]], [0.62, q[1]], q[2]]];
/** เสา/ก้านกลม: สว่างค่อนซ้าย มืดขวา */
const tube = (c, d, x0, x1, q, ink) => { const [, across, cols] = mid(x0, x1, q); return solid(c, d, cols, 0, 1024, { across, hi: 0, lo: 0, ink }); };
const gold = (c, x, y, w, h, r) => { solid(c, box(x, y, w, h, r), GOLD, y, y + h, { w: 5, sh: 4, ink: IG }); R(c, x + w * 0.14, y + h * 0.2, w * 0.46, Math.max(2.4, h * 0.14), 2, 'rgba(255,255,255,.75)'); };
const base = (c, x, y, w, h, q, ink) => {
  E(c, x + w / 2, y + h - 1, w * 0.62, 11, 'rgba(84,44,108,.2)');
  const p = solid(c, box(x, y, w, h, [27, 27, 11, 11]), q, y, y + h, { w: 7, ink });
  inside(c, p, () => { c.fillStyle = G(c, x, 0, x + w, 0, ink(0), [0.6, ink(0)], ink(0.26)); c.fillRect(x, y, w, h); }); R(c, x + w * 0.16, y + 7, w * 0.5, 5, 2.5, 'rgba(255,255,255,.42)');
};
// ช่องที่แสงออก: กระจกสามช่องของโคมหมวก · จอกับในหูของโคมแมว (วาดเสา + ไฟกลางคืนใช้ชุดเดียวกัน)
const PANES = ['M419 199 H477 L471 279 H425Z', 'M374 206 L408 200 L416 279 L396 280Z', 'M522 206 L488 200 L480 279 L500 280Z'];
const SCREEN = 'M1049 164 C1049 146 1058 138 1078 136 Q1135 130 1192 136 C1212 138 1221 146 1221 164 V191 C1221 210 1212 217 1193 218 H1077 C1058 217 1049 210 1049 191Z', EAR = 'M1052 130 C1055 108 1062 93 1069 85 Q1074 79 1080 85 C1091 95 1100 107 1108 122Z';
const GLASS = (c, y0, y1) => G(c, 0, y0, 0, y1, '#FFFCE8', [0.42, '#FFF1B8'], '#FFD98A');

/** โคมหมวกแม่มดหูแมว */
export function drawCareLamp(c) {
  c.save(); c.scale(S, S); c.translate(-448, -980); c.lineCap = c.lineJoin = 'round';
  base(c, 383, 926, 132, 54, PLUM, IP);
  tube(c, box(432, 336, 33, 574), 432, 465, PLUM, IP); c.fillStyle = G(c, 0, 340, 0, 372, IP(0.42), IP(0)); c.fillRect(432, 340, 33, 32);
  gold(c, 418, 902, 62, 24, 11);
  solid(c, 'M406 304 H490 C488 319 476 326 463 326 H433 C420 326 408 319 406 304Z', PLUM, 304, 326, { w: 4, ink: IP });
  gold(c, 422, 321, 52, 21, 9.5);
  // ใต้ปีกหมวก → ตัวโคม → กระจกสามช่อง
  P(c, 'M325 210 C340 224 360 230 382 230 H514 C536 230 556 224 571 210 C530 198 490 193 448 193 C406 193 366 198 325 210Z', G(c, 0, 194, 0, 230, DARK, '#6E4C82'));
  const b = tube(c, 'M368 200 H528 L505 294 H391Z', 368, 528, PLUM, IP);
  const g = GLASS(c, 200, 284);
  for (const d of PANES) { P(c, d, null, IP(0.5), 5); P(c, d, g, g, 2.5); }
  E(c, 448, 252, 17, 24, 'rgba(255,255,246,.75)'); P(c, 'M432 218 L434 262', null, 'rgba(255,255,255,.85)', 5); P(c, 'M389 218 L397 258', null, 'rgba(255,255,255,.6)', 3.6);
  inside(c, b, () => { c.fillStyle = G(c, 0, 192, 0, 222, IP(0.42), IP(0)); c.fillRect(360, 190, 180, 34); });
  gold(c, 387, 290, 122, 18, 8.5);
  // หูแมว (หลังปีกหมวก) → กรวยหมวกปลายงอ + แถบม่วงอ่อน → ปีกหมวก → ขอบทอง
  const cone = solid(c, 'M400 164 C406 126 416 92 431 74 C439 65 451 63 461 69 C476 75 488 86 491 99 Q491 107 484 105 C478 99 472 97 467 99 C464 102 466 110 469 118 L494 164Z', PLUM, 62, 160, { w: 8, ink: IP });
  inside(c, cone, () => { c.fillStyle = G(c, 404, 0, 494, 0, 'rgba(255,255,255,.14)', [0.42, 'rgba(255,255,255,0)'], IP(0.3)); c.fillRect(396, 60, 104, 106);
    solid(c, 'M396 143 C424 133 468 133 500 143 V170 H396Z', LILAC, 134, 164, { w: 4, ink: IP }); });
  P(c, 'M424 118 C428 100 434 88 442 80', null, 'rgba(255,255,255,.4)', 5);
  both('M362 186 C364 160 370 138 377 124 Q382 115 392 120 C405 127 417 143 427 166Z', 448, (d) => solid(c, d, PLUM, 116, 180, { w: 6, ink: IP }));
  both('M374 176 C376 158 380 145 385 137 Q387 133 391 137 C399 144 406 153 411 164Z', 448, (d) => P(c, d, G(c, 0, 134, 0, 174, '#FFD9D2', '#F0A6A8')));
  const brim = solid(c, 'M322 206 C340 197 352 189 364 180 C388 164 420 157 448 157 C476 157 508 164 532 180 C544 189 556 197 574 206 C530 191 490 185 448 185 C406 185 366 191 322 206Z', PLUM, 157, 206, { w: 6, ink: IP });
  inside(c, brim, () => { c.fillStyle = G(c, 322, 0, 574, 0, IP(0), [0.6, IP(0)], IP(0.24)); c.fillRect(320, 150, 256, 60); });
  P(c, 'M372 184 C396 171 424 166 456 166', null, 'rgba(255,255,255,.42)', 5);
  P(c, 'M322 205 C366 190 406 184 448 184 C490 184 530 190 574 205 Q578 212 570 213.500 C530 200 490 194 448 194 C406 194 366 200 326 213.500 Q318 212 322 205Z', G(c, 322, 0, 574, 0, GOLD[1], [0.3, GOLD[0]], [0.6, GOLD[1]], GOLD[2]));
  // ดาวทองปลายหมวก
  const star = new Path2D(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 10.5 : 22; star[i ? 'lineTo' : 'moveTo'](448.5 + Math.cos(a) * r, 49 + Math.sin(a) * r); } star.closePath();
  c.lineWidth = 6; const sg = G(c, 0, 25, 0, 74, ...GOLD); c.save(); c.translate(0, 3); c.strokeStyle = c.fillStyle = IG(0.45); c.stroke(star); c.fill(star); c.restore(); c.strokeStyle = c.fillStyle = sg; c.stroke(star); c.fill(star);
  P(c, 'M437 44 L446 41 L449 33', null, 'rgba(255,255,248,.85)', 3.4);
  c.restore();
}

/** ไฟติดตอนกลางคืน (ทับหลังม่านมืด ใน town-daylight.js): ช่องแสงสว่างเต็มช่อง · a = ความสว่าง 0..1 · จุด 0,0 = โคนเสา */
export function litLamp(c, kind, dir, a) {
  if (kind === 'xchg') { c.save(); c.globalAlpha *= a; xchgHead(c); c.restore(); return; }
  if (kind === 'pale') { c.save(); c.globalAlpha *= a; paleLit(c); c.restore(); return; }
  if (kind !== 'care' && kind !== 'home') return;
  c.save(); c.globalAlpha *= a; c.scale(S * dir, S);
  if (kind === 'care') { c.translate(-448, -980); const g = G(c, 0, 200, 0, 284, '#FFF0B4', '#FFCE74'); for (const d of PANES) P(c, d, g); }
  else { c.translate(-975, -980); P(c, SCREEN, G(c, 0, 132, 0, 218, '#FFF6CC', '#FFDC8C')); c.globalAlpha *= 0.7; both(EAR, 1135, (d) => P(c, d, '#FFD98A')); }
  c.restore();
}

const xchgHead = (c) => { c.save(); c.translate(0, -88); c.scale(0.35, 0.35); lantern(c); c.restore(); };
/** เสากรมท่าปลอกทอง โคมทองหูแมว */
export function drawXchgLamp(c) {
  const IN = (a) => `rgba(12,10,48,${a})`, NV = ['#6060B8', '#3A3A86', '#22225A'], ring = (x, y, w, h, r) => solid(c, box(x, y, w, h, r), GOLD, y, y + h, { w: 1, ink: IG, hi: 0.8 });
  c.save(); c.lineCap = c.lineJoin = 'round';
  E(c, 0, -0.4, 14, 2.4, 'rgba(60,40,110,.24)');
  solid(c, box(-10.5, -8, 21, 8, [4, 4, 2, 2]), NV, -8, 0, { w: 1.4, ink: IN }); ring(-8, -11, 16, 4, 1.6);
  tube(c, box(-3, -86, 6, 76, 1), -3, 3, NV, IN); ring(-5, -50, 10, 3.4, 1.5); ring(-6, -90, 12, 4.4, 2);
  for (const d of [-1, 1]) { solid(c, `M${d * 3} -127 L${d * 9.4} -135.500 Q${d * 11} -136.500 ${d * 11.2} -134 L${d * 11.4} -121Z`, GOLD, -136, -121, { w: 1, ink: IG, hi: 0.8 }); P(c, `M${d * 6} -127 L${d * 9.4} -132 L${d * 9.6} -124Z`, '#B9793A'); }
  xchgHead(c);
  c.restore();
}

/** เสาเขียวโค้ง หัวโคมจอแมวเหมียว */
export function drawHomeLamp(c, dir = 1) {
  c.save(); c.scale(S * dir, S); c.translate(-975, -980); c.lineCap = c.lineJoin = 'round';
  base(c, 904, 925, 144, 55, TEAL, IT);
  // เสา + โค้งขึ้นหาหัวโคม (ปลายฝังหลังหัว)
  const pole = P(c, 'M957 906 V246 C957 194 990 157 1050 156 V196 C1012 197 993 218 993 250 V906Z', G(c, 957, 0, 993, 0, TEAL[1], [0.3, TEAL[0]], [0.64, TEAL[1]], TEAL[2]));
  inside(c, pole, () => {
    c.fillStyle = G(c, 0, 150, 0, 200, TEAL[0], TEAL[2]); c.globalAlpha = 1; const bend = new Path2D('M993 252 V150 H1056 V200 C1014 198 993 220 993 252Z'); c.fill(bend);
    c.lineCap = 'butt'; P(c, 'M967 420 V246 C967 200 996 167 1050 166', null, G(c, 0, 230, 0, 420, 'rgba(206,240,230,.5)', 'rgba(206,240,230,0)'), 6); P(c, 'M990 420 V250 C990 216 1010 194 1050 193', null, G(c, 0, 240, 0, 420, IT(0.34), IT(0)), 8);   // แสง/เงาบนโค้ง จางหายลงเสาตรง
    c.fillStyle = G(c, 1000, 0, 1034, 0, IT(0), IT(0.3)); c.fillRect(1000, 150, 40, 56);
  });
  gold(c, 939, 898, 74, 27, 12);
  // จุกทองใต้หัว → หู → หัวโคม → จอ
  solid(c, 'M1094 230 H1176 V240 Q1174 256 1160 256 H1110 Q1096 256 1094 240Z', GOLD, 230, 256, { w: 5, ink: IG }); c.fillStyle = IG(0.3); c.fillRect(1095, 234, 80, 6);
  both('M1040 146 C1043 110 1052 84 1062 72 Q1071 62 1083 70 C1099 82 1113 101 1124 126Z', 1135, (d) => solid(c, d, TEAL, 66, 140, { w: 7, ink: IT }));
  both(EAR, 1135, (d) => P(c, d, G(c, 0, 80, 0, 126, '#FFF6CE', '#FFDE92')));
  const head = solid(c, 'M1030 172 C1030 141 1042 127 1066 121 Q1135 107 1204 121 C1228 127 1240 141 1240 172 V186 C1240 218 1226 231 1196 234 Q1135 239 1074 234 C1044 231 1030 218 1030 186Z', TEAL, 112, 238, { w: 9, sh: 4, ink: IT });
  inside(c, head, () => { c.fillStyle = G(c, 1030, 0, 1240, 0, 'rgba(255,255,255,.1)', [0.3, 'rgba(255,255,255,0)'], [0.7, IT(0)], IT(0.24)); c.fillRect(1028, 108, 214, 132); });
  P(c, SCREEN, null, IT(0.55), 7); const s = P(c, SCREEN, GLASS(c, 132, 218));
  inside(c, s, () => { c.fillStyle = G(c, 0, 132, 0, 152, IG(0.2), IG(0)); c.fillRect(1046, 130, 180, 24); E(c, 1135, 182, 62, 28, 'rgba(255,255,244,.55)'); P(c, 'M1096 128 L1064 222 H1088 L1120 128Z', 'rgba(255,255,255,.5)'); P(c, 'M1132 128 L1100 222 H1108 L1140 128Z', 'rgba(255,255,255,.36)'); });
  c.restore();
}
