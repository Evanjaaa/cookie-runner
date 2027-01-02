// src/town/boat-art.js
// ─────────────────────────────────────────────────────────────
// ภาพเรือแมว + น้องแมวคนพาย (แยกจาก play.js 24 ธ.ค. 2026 — เปลี่ยนแบบเรือแก้ไฟล์นี้ที่เดียว)
// ตัวเรือวาดตามภาพผู้ใช้ "เรือพายไม้กับเบาะฟ้าสองใบ" (24 ธ.ค. 2026) พิกัด = พิกเซลของภาพแบบ ย่อด้วย ART
// ใช้ร่วมกัน: เรือ 4 ลำในเมือง (ferries.js) · แม่น้ำหน้าแรก (render/riverside.js) · แผนที่โลกเหมียว (render/world-map.js)
// ─────────────────────────────────────────────────────────────
import { H } from './layout.js';
import { river } from './river/on.js';
import { dreamBoat, boatBeat, boatUnder, boatMid, boatOver, DIP } from './river/boat-water.js';   // น้ำตอนพายแบบใหม่ (ผู้ใช้ 31 ธ.ค. 2026)
import { G, P, E, inside, paw } from './cafe/parts.js';
import { solid } from './town-upgrade.js';
import { drawCat2, CAT2_BREEDS } from '../render/cat2.js';
import { skinById } from '../skins.js';

const TAU = Math.PI * 2;
export const BOAT_Y = H - 6;   // ระดับน้ำที่เรือลอย

/**
 * คนพาย: ลูกแมววัยเด็กใส่ชุดกะลาสีน้อย (ผู้ใช้ 1 พ.ย. · 24 ธ.ค. "ชุดผู้พายก็ชุดเหมือนกัน") — id = สายพันธุ์
 * ลงข้อมูลสายพันธุ์เอง (สีแต้ม/หน้ากาก/สีตา) เพื่อแต่งตาได้: ประกายในตาจุดเดียวแต่ใหญ่ขึ้น สมเป็นแมวเด็ก
 */
export function rowerSkin(id) {
  const s = skinById(id), b = CAT2_BREEDS.find((x) => x.id === id), base = { age: 'baby', outfit: { id: 'sailor' } };
  if (!s || !b) return { ...skinById('orange'), ...base };
  const eye = (e) => ({ ...e, hlK: 1.75 });
  return { ...s, palette: id, ...base, pal: b.pal, art: b.art, eyeStyle: b.eyeStyle, lashStyle: b.lashStyle,
    eyeDots: b.eyeDots, stripes: b.stripes, sex: b.sex, eyes: { left: eye(b.eyes.left), right: eye(b.eyes.right) } };
}
const ROWER = rowerSkin('siamese');   // คนพายของภาพหน้าแรก/แผนที่โลก

// b = เรือ { x กลางลำ · dir ทางที่หัวเรือชี้ · up จอดลึกเข้าไปจากแนวแม่น้ำเท่าไร · skin คนพาย · key ชื่อคนพายในแคชแสงขอบ }
/** ย่อภาพแบบ → หน่วยเมือง: k = กี่เท่า · ox = กลางลำ · oy = แนวน้ำ */
const ART = { k: 0.145, ox: 884, oy: 692 };
const px = (x, y) => [(x - ART.ox) * ART.k, (y - ART.oy) * ART.k];
/** ท่านั่งบนเบาะ (พิกัดเรือ: กลางลำที่ระดับน้ำ) — เบาะหลัง = คนพาย · เบาะหน้า = ผู้โดยสาร */
const ROW = { x: px(615, 0)[0], y: -20 };
const ROW_BOX = { x0: ROW.x - 28, x1: ROW.x + 27, y0: -80, y1: -12 };   // กรอบพอดีตัวคนพาย (วัดจากภาพจริงทั้ง 4 คนทุกจังหวะ −60..−19, −73..−19 + เผื่อ 6) — แก้ท่า/ชุดคนพายต้องวัดใหม่
export const BOAT_SEAT = { x: px(1070, 0)[0], y: -20 };
/** เท้าผู้โดยสารในพิกัดโลก (ท่านั่งวาดที่ BOAT_SEAT.y = จุดนี้ + 4) */
export const boatSeat = (b) => ({ x: b.x + b.dir * BOAT_SEAT.x, y: BOAT_Y + BOAT_SEAT.y - 4 - (b.up || 0) });
const floatY = (b, t) => BOAT_Y - (b.up || 0) + Math.sin(t * 0.05 + b.x * 0.01) * 1.2;
/** หัวคนพาย (พิกัดโลก) — ฟองคำพูดลอยเหนือจุดนี้ (main.js) */
export const ferryHead = (b, t) => ({ x: b.x + b.dir * ROW.x, y: floatY(b, t) + ROW.y - 52 });

/** ตัววาดแสงขอบของคนพาย (main.js → rim-light.js) · fn(c, draw, box, at) · null = วาดธรรมดา */
let boatLit = null;
export function setBoatLit(fn) { boatLit = fn; }

// ── ตัวเรือ (พิกเซลภาพแบบ · หัวเรือชี้ขวา) — ไม่มีเส้นขอบตัด แยกชิ้นด้วยแสง/เงา ──
const IB = (a) => `rgba(96,46,14,${a})`, white = (a) => `rgba(255,255,255,${a})`;
const CREAM = ['#FFFEF8', '#FFF6E4', '#EFD8B4'], GOLD = ['#FFEFA6', '#F9CB4E', '#D9962E'], OAR = ['#FFD07E', '#F3A948', '#CF7F2A'];
const INNER = 'M314 470 C316 440 362 420 440 420 H1270 C1330 420 1360 406 1404 390 C1350 420 1296 446 1254 486 C1194 540 1100 556 900 556 C690 556 318 566 314 470Z';
const BACKRIM = 'M276 470 C280 424 340 391 430 390 H1270 C1320 390 1352 380 1388 370 L1412 392 C1366 408 1330 428 1270 428 H446 C372 428 326 440 318 478Z';
const HULL = 'M290 500 C370 552 470 574 600 580 C740 586 1000 586 1110 574 C1210 560 1262 508 1320 474 C1370 446 1420 430 1474 410 L1404 572 C1364 650 1300 730 1170 730 H490 C384 730 342 650 322 590Z';
const RIM = 'M330 412 C312 426 312 456 317 472 C332 502 402 528 480 536 C600 547 760 549 900 547 C1030 545 1122 534 1182 509 C1250 480 1282 444 1342 416 C1366 404 1384 398 1390 392 C1372 384 1370 360 1390 351 C1420 342 1462 342 1482 353 C1500 368 1496 402 1468 414 C1420 430 1370 446 1322 474 C1264 508 1212 560 1112 574 C1000 587 740 587 600 581 C470 575 366 552 302 512 C278 496 270 482 276 462 C284 436 302 422 330 412Z';
/** เบาะฟ้าขอบกุ๊นขาว · x = กลางเบาะ */
function cushion(c, x, f) {
  c.save(); c.translate(x, 486); c.scale(f, 1);
  E(c, 2, 40, 112, 12, IB(0.3));
  solid(c, 'M-108 -4 C-112 26 -96 41 -66 41 H64 C98 41 112 16 110 -8Z', ['#4E97DF', '#3B80CC', '#2D6AB4'], -4, 41, { w: 7, hi: 0.1, lo: 0.3, ink: (a) => `rgba(14,48,104,${a})` });
  P(c, 'M-108 4 C-104 24 -88 31 -62 31 H60 C92 31 110 8 110 -12', null, '#FFFDF6', 6);
  const p = solid(c, 'M-108 2 C-110 -12 -90 -26 -78 -33 C-70 -38 -60 -39 -48 -39 H72 C96 -39 110 -30 109 -10 C108 12 88 26 60 26 H-62 C-92 26 -106 18 -108 2Z', ['#86C4F8', '#66B1F1', '#4F9CE4'], -39, 26, { w: 9, hi: 0.55, lo: 0.16, ink: (a) => `rgba(14,48,104,${a})` });
  inside(c, p, () => E(c, -30, -22, 44, 6, white(0.3), -0.06));
  c.restore();
}
/** ชั้นหลัง: กราบหลัง + ผนังใน + พื้นไม้ + เบาะสองใบ */
function drawBack(c) {
  const p = P(c, INNER, G(c, 0, 420, 0, 556, '#B9682A', [0.3, '#CC7E38'], [0.31, '#E8A153'], '#F0B064'));
  inside(c, p, () => {
    for (const [x, y] of [[404, 462], [770, 462], [946, 462], [1262, 462]]) P(c, `M${x} 420 V${y}`, null, IB(0.24), 4);
    c.fillStyle = G(c, 0, 462, 0, 480, IB(0.24), IB(0)); c.fillRect(300, 462, 1100, 18);
    for (const y of [491, 519]) { P(c, `M330 ${y} H1240`, null, IB(0.2), 4); P(c, `M330 ${y + 4} H1240`, null, 'rgba(255,226,166,.5)', 3); }
    c.fillStyle = G(c, 300, 0, 430, 0, IB(0.4), IB(0)); c.fillRect(300, 400, 140, 170);
    c.fillStyle = G(c, 0, 420, 0, 446, IB(0.42), IB(0)); c.fillRect(300, 420, 1110, 28);
  });
  solid(c, BACKRIM, ['#FFFFFB', '#FFF5E2', '#E9D0AA'], 372, 428, { w: 8, hi: 0.9, lo: 0.26, ink: IB });
  cushion(c, 615, 1); cushion(c, 1070, -1);
}
/** ชั้นหน้า: ลำเรือครีม แถบเหลือง ท้องน้ำเงิน อุ้งเท้าทอง กราบหน้า ลูกแก้วทองหัวเรือ · ใต้แนวน้ำตัดออก */
function drawFront(c) {
  c.save();
  const sea = new Path2D('M200 200 H1600 V676 C1400 706 1200 716 884 716 C560 716 400 706 200 676Z'); c.clip(sea);
  const h = P(c, HULL, G(c, 0, 500, 0, 640, '#FFF7E6', '#FFF1DA'));
  inside(c, h, () => {
    P(c, 'M300 566 C440 640 700 634 900 629 C1120 622 1290 598 1420 540 V760 H300Z', G(c, 300, 0, 1420, 0, '#F2B93E', [0.3, '#FFD968'], [0.7, '#FFD257'], '#F4BE46'));
    P(c, 'M300 566 C440 640 700 634 900 629 C1120 622 1290 598 1420 540', null, 'rgba(255,246,196,.9)', 5);
    const b = P(c, 'M300 590 C440 660 700 660 900 655 C1120 648 1290 626 1420 564 V760 H300Z', G(c, 0, 600, 0, 716, '#2F7AD6', [0.45, '#2264BE'], '#184C9C'));
    inside(c, b, () => { P(c, 'M300 598 C440 668 700 668 900 663 C1120 656 1290 634 1420 572', null, 'rgba(12,42,96,.32)', 10); P(c, 'M360 662 C520 688 760 686 900 682 C1080 677 1230 662 1350 626', null, white(0.16), 9); });
    // ปริมาตรลำเรือ: หัว-ท้ายเข้มลง · เงาใต้กราบ
    c.fillStyle = G(c, 290, 0, 1470, 0, IB(0.3), [0.09, IB(0.06)], [0.2, IB(0)], [0.86, IB(0)], IB(0.2)); c.fillRect(280, 400, 1200, 340);
    c.save(); c.translate(0, 15); P(c, RIM, IB(0.2)); c.restore();
    for (const [dy, col] of [[2.5, 'rgba(255,252,232,.95)'], [0, G(c, 0, -10, 0, 9, '#FFDB70', '#EDAA35')]]) paw(c, 1343, 522 + dy, 4.5, col, 0.1);
  });
  c.restore();
  const r = solid(c, RIM, CREAM, 340, 585, { w: 13, hi: 0, lo: 0, ink: IB });
  inside(c, r, () => {
    P(c, 'M300 516 C366 554 470 577 600 583 C740 589 1000 589 1112 576 C1212 562 1264 510 1322 476 C1370 448 1420 432 1468 416', null, 'rgba(206,160,104,.42)', 15);
    P(c, 'M288 484 C300 520 420 552 560 558 C760 566 940 562 1060 552 C1180 540 1240 486 1310 448 C1370 416 1430 404 1484 386', null, white(0.95), 9);
    c.fillStyle = G(c, 0, 344, 0, 400, 'rgba(206,160,104,0)', 'rgba(206,160,104,.3)'); c.fillRect(1368, 344, 60, 60);
  });
  // ลูกแก้วทอง
  E(c, 1428, 362, 44, 8, IB(0.28));
  solid(c, 'M1390 344 C1390 334 1400 332 1428 332 C1456 332 1466 334 1466 344 C1467 356 1456 361 1428 361 C1400 361 1389 356 1390 344Z', GOLD, 332, 361, { w: 6, hi: 0.7, lo: 0.4, ink: IB });
  solid(c, 'M1397 338 V328 C1397 308 1411 300 1428 300 C1445 300 1459 308 1459 328 V338 C1446 345 1410 345 1397 338Z', GOLD, 300, 342, { w: 6, hi: 0.5, lo: 0.36, ink: IB });
  E(c, 1420, 317, 10, 7, white(0.85), -0.4);
}
/** พาย (หมุนรอบหลักพายที่ LOCK) + หลักพายทองบนกราบ */
const LOCK = [596, 545];
function drawOar(c) {
  solid(c, 'M436 486 C436 470 450 466 466 470 L560 508 L640 548 L744 622 C756 616 780 610 800 618 C840 636 880 676 910 704 C918 716 912 740 898 756 C884 772 862 776 846 768 C812 752 776 726 760 700 C750 684 750 664 738 646 L620 568 L540 530 L450 504 C440 500 436 494 436 486Z', OAR, 468, 776, { w: 10, hi: 0.55, lo: 0.34, ink: IB });
  for (const d of ['M772 652 L872 742', 'M790 636 L890 720']) P(c, d, null, 'rgba(176,96,28,.4)', 4);
  E(c, 460, 486, 12, 9, white(0.4), 0.4);
}
function drawLock(c) {
  solid(c, 'M560 566 H624 C636 568 634 578 628 584 C638 598 628 604 616 603 H568 C552 604 548 594 556 584 C548 576 552 566 560 566Z', GOLD, 566, 604, { w: 6, hi: 0.6, lo: 0.36, ink: IB });
  E(c, 570, 586, 4.6, 4.6, '#C98528'); E(c, 612, 586, 4.6, 4.6, '#C98528');
  P(c, 'M563 548 C564 572 602 576 606 552 C607 540 600 534 604 526 C612 516 628 520 632 534', null, '#C98528', 15); P(c, 'M563 546 C564 570 602 574 606 550 C607 538 600 532 604 525 C612 515 628 519 632 532', null, '#FACB50', 11);
  P(c, 'M566 552 C570 564 592 568 599 556', null, '#FFF0AE', 3.4);
}
/** ภาพชิ้นเรือในแคช (แยกตามทิศหัวเรือกับความละเอียด) — คืน canvas เอง เพราะพายต้องหมุน · เก็บล่าสุดไม่เกิน 16 ภาพ (แผนที่โลกซูมได้) */
const LAYERS = { back: [drawBack, [262, 362, 1160, 210]], front: [drawFront, [262, 290, 1244, 440]], oar: [drawOar, [426, 456, 500, 330]], lock: [drawLock, [540, 508, 104, 106]] };
const pics = new Map();
/** สีม่านแสงเย็น/กลางคืนที่ทาบนตัวเรือ (เรือวาดหลังม่านของฉาก) — main.js ตั้งทุกเฟรม · null = ไม่ทา */
let shade = null;
export function setBoatShade(tone) { shade = tone; }
/** ภาพชิ้นเรือ + ม่านแสง (จำสีล่าสุดไว้ ทาใหม่เมื่อฟ้าเปลี่ยนสี) */
function shaded(cv) {
  if (!shade) return cv;
  if (cv.tone !== shade) {
    const t = cv.dim ||= Object.assign(document.createElement('canvas'), { width: cv.width, height: cv.height }), g = t.getContext('2d');
    g.globalCompositeOperation = 'copy'; g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = shade; g.fillRect(0, 0, t.width, t.height);
    cv.tone = shade;
  }
  return cv.dim;
}
function pic(name, s) {
  const key = name + Math.round(s * 100); let cv = pics.get(key);
  if (cv) return cv;
  const [fn, [x, y, w, h]] = LAYERS[name], k = s * ART.k;
  cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w * k)); cv.height = Math.max(1, Math.ceil(h * k));
  const g = cv.getContext('2d'); g.scale(k, k); g.translate(-x, -y); g.lineCap = g.lineJoin = 'round'; fn(g);
  pics.set(key, cv); if (pics.size > 16) pics.delete(pics.keys().next().value);
  return cv;
}
const put = (c, name, s) => { const [x, y, w, h] = LAYERS[name][1]; c.drawImage(shaded(pic(name, s)), (x - ART.ox) * ART.k, (y - ART.oy) * ART.k, w * ART.k, h * ART.k); };

/** จังหวะพาย: มุมหมุนของพาย (จอดอยู่ = แกว่งเบา ๆ) · ใบพายกวาดไปท้ายเรือแล้วยกกลับ */
const sweep = (t, moving) => ({ rot: Math.sin(t * 0.06) * (moving ? 0.17 : 0.06) + 0.02, dip: Math.cos(t * 0.06) * (moving ? 3 : 0.8) });
/** ปลายใบพายที่ผิวน้ำ (พิกัดเรือ) */
const bladeX = (o) => { const [lx, ly] = px(...LOCK), [bx, by] = px(838, 700), dx = bx - lx, dy = by - ly; return lx + dx * Math.cos(o.rot) - dy * Math.sin(o.rot); };

/** ช่วงที่ผิวน้ำตัดไม้พาย [ซ้าย, ขวา] ในพิกัดเรือ (จากเส้นรอบใบใน drawOar) · null = ใบพ้นน้ำ — วงน้ำล้อมไม้พอดีทุกจังหวะ */
const BLADE = [[620, 568], [738, 646], [752, 684], [776, 718], [812, 746], [846, 766], [872, 770], [896, 754], [912, 726], [908, 703], [872, 667], [838, 638], [800, 619], [744, 621], [640, 548]].map(([x, y]) => px(x, y));
const bladeCut = (o, w) => {
  const [lx, ly] = px(...LOCK), C = Math.cos(o.rot), S = Math.sin(o.rot), q = BLADE.map(([x, y]) => [lx + (x - lx) * C - (y - ly) * S, ly + o.dip * 0.5 + (x - lx) * S + (y - ly) * C]); let a = Infinity, z = -Infinity;
  for (let i = 0; i < q.length; i++) { const [x0, y0] = q[i], [x1, y1] = q[(i + 1) % q.length]; if (y0 > w === y1 > w) continue; const x = x0 + ((x1 - x0) * (w - y0)) / (y1 - y0); a = Math.min(a, x); z = Math.max(z, x); }
  return z > a ? [a, z] : null;
};

/**
 * เรือพายไม้: กราบครีม ท้องน้ำเงินแถบเหลือง อุ้งเท้าทองที่หัวเรือ เบาะฟ้าสองใบ (คนพายนั่งเบาะหลัง ผู้โดยสารเบาะหน้า)
 * passenger(c) = วาดผู้โดยสาร (ระหว่างในเรือกับกราบหน้า · พิกัด: กลางลำที่ระดับน้ำ ไม่กลับซ้ายขวา)
 * moving = เรือกำลังแล่น → ฟองคลื่นท้ายเรือ + ละอองหัวเรือ · พายจ้วงน้ำทุกจังหวะ (จอดอยู่ก็พายเบา ๆ)
 */
export function drawBoat(c, b, t, passenger = null, moving = false) {
  const { x, dir } = b, y = floatY(b, t), s = Math.min(6, Math.abs(c.getTransform().a)), o = sweep(t, moving);
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  const dream = dreamBoat(b), cut = dream && bladeCut(o, DIP), bx = cut ? (cut[0] + cut[1]) / 2 : bladeX(o), fx = dream && boatBeat(b, t, moving, bx);   // null/false = น้ำรอบเรือแบบเดิม
  if (fx) { const [X, Y, W] = LAYERS.front[1], cv = shaded(pic('front', s)); boatUnder(c, b, t, fx, [cv, (y) => ((y / ART.k + ART.oy - Y) * cv.height) / LAYERS.front[1][3], (X - ART.ox) * ART.k, W * ART.k]); }
  // เงาเรือบนผิวน้ำ + คลื่นท้ายเรือ
  else E(c, 0, 4, 90, 6, 'rgba(28,78,140,.28)'); if (!river.on) E(c, -1, 3, 84, 4.4, white(shade ? 0.24 : 0.45));
  if (moving && !river.on) boatWake(c, t);   // น้ำใส: ท้ายเรือเป็นคลื่นจริง (river/ stepRiver)
  put(c, 'back', s);
  // คนพาย · ฉากมีชั้นแสง = วาดผ่านแสงขอบ (main.js ตั้ง setBoatLit — ผู้ใช้ 16 พ.ย.)
  const capt = (g) => drawCat2(g, ROW.x, ROW.y, 0.86, b.skin || ROWER, t, { k: 1, shape: { sit: 1, turn: -0.2, noHang: 1 } });
  if (boatLit) boatLit(c, capt, { x0: -120, x1: 30, y0: -135, y1: 4 }, { x: x + dir * ROW.x, y: y + ROW.y - 30, lx: ROW.x, ly: ROW.y - 30, neck: ROW.y - 26, gain: 1.5, tint: 0.5, sprite: b.key || 'ferry', snug: ROW_BOX });
  else capt(c);
  if (passenger) { c.save(); c.scale(dir, 1); passenger(c); c.restore(); }
  put(c, 'front', s); if (fx) boatMid(c, b, t, fx, bx, cut);
  // พาย: เหนือน้ำชัด ใต้น้ำจาง
  const [lx, ly] = px(...LOCK);
  for (const [y0, h, a] of fx ? [[-90, 90 + DIP, 1], [DIP, 40, 0.34]] : [[-90, 91.5, 1], [1.5, 40, 0.4]]) {
    c.save(); c.beginPath(); c.rect(-110, y0, 220, h); c.clip(); c.globalAlpha = a;
    c.translate(lx, ly + o.dip * 0.5); c.rotate(o.rot); c.translate(-lx, -ly); put(c, 'oar', s); c.restore();
  }
  put(c, 'lock', s);
  if (fx) boatOver(c, b, t, fx, bx, cut); else boatFoam(c, t, bladeX(o), moving);
  c.restore();
}
/** คลื่นท้ายเรือตอนแล่น (หลังลำเรือ): ฟองแตกเป็นทาง + คลื่นรูปตัว V */
function boatWake(c, t) {
  c.save(); c.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const u = (t * 0.02 + i / 10) % 1, side = i % 2 ? 1 : -1; E(c, -82 - u * 116, 4 + side * u * 6, 3 + 6 * u, 1.4 + 1.6 * u, white(0.6 * (1 - u))); }
  c.strokeStyle = white(0.55); c.lineWidth = 1.6; c.setLineDash([8, 6]); c.lineDashOffset = -((t * 0.6) % 14);
  for (const q of [-1, 1]) { c.beginPath(); c.moveTo(74, 4); c.quadraticCurveTo(-20, 6 + q * 5, -122, 7 + q * 13); c.stroke(); }
  c.restore();
}
/** น้ำหน้าเรือ (ทับลำเรือ): เส้นฟองตามแนวน้ำ · วงคลื่น + หยดกระเซ็นตรงใบพาย · ละอองหัวเรือตอนแล่น */
function boatFoam(c, t, bx, moving) {
  c.save(); c.lineCap = 'round';
  if (shade) c.globalAlpha = 0.62;
  // ฟองแนวน้ำ: ริ้วเรียวปลายแหลม ขอบล่างเป็นลอนไหลช้า ๆ (ไม่เป็นก้อน)
  const rip = (y, a, h, f, half) => {
    const at = (i) => { const u = i / 28 - 0.5; return [u * 2 * half - 1, y - Math.pow(Math.abs(u) * 2, 2.6) * 4, Math.cos(u * Math.PI)]; };
    c.fillStyle = white(a); c.beginPath(); c.moveTo(...at(0).slice(0, 2));
    for (let i = 1; i <= 28; i++) c.lineTo(...at(i).slice(0, 2));
    for (let i = 27; i > 0; i--) { const [X, Y, q] = at(i); c.lineTo(X, Y + q * h * (0.75 + 0.45 * Math.sin(t * 0.05 + i * f))); }
    c.closePath(); c.fill();
  };
  rip(2.2, 0.85, 2, 1.3, 80); rip(5, 0.3, 1.8, 0.9, 70);
  for (let j = 0; j < 2; j++) { const u = (t * 0.0095 + j * 0.5) % 1; c.strokeStyle = white(0.75 * (1 - u)); c.lineWidth = 1.3; c.beginPath(); c.ellipse(bx, 3, 6 + 22 * u, 1.4 + 2.6 * u, 0, 0, TAU); c.stroke(); }
  // น้ำกระเซ็นขึ้นตอนใบพายถูกดึงไปท้ายเรือ
  for (let i = 0; i < 7; i++) {
    const u = ((((t * 0.06 + i * 0.55) % TAU) + TAU) % TAU) / TAU; if (u > 0.7) continue;
    const k = u / 0.7, q = moving ? 1 : 0.55;
    c.globalAlpha = (shade ? 0.55 : 0.9) * (1 - k); E(c, bx + (i % 2 ? -1 : 0.5) * (5 + 20 * k), 2 - (22 * k - 26 * k * k) * q, 1.1 + (i % 3) * 0.5, 1.1 + (i % 3) * 0.5, i % 3 ? '#FFFFFF' : '#CDEBFF');
  }
  if (moving) {
    for (let i = 0; i < 8; i++) { const u = (t * 0.035 + i / 8) % 1, q = i % 2 ? 1 : -0.6, r = 1.3 + (i % 3) * 0.5; c.globalAlpha = 0.8 * (1 - u); E(c, 78 + u * 18, 1 - 16 * u + 18 * u * u + q * 3 * u, r, r, i % 3 ? '#FFFFFF' : '#CDEBFF'); }
    c.globalAlpha = 0.8; for (let i = 0; i < 3; i++) E(c, 70 + i * 5, 2.4 + Math.sin(t * 0.3 + i) * 1.1, 3 - i * 0.6, 2.4 - i * 0.5, '#FFFFFF');
  }
  c.restore();
}
