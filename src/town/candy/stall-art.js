// src/town/candy/stall-art.js
// ─────────────────────────────────────────────────────────────
// ตัวร้านสายไหม & ลูกโป่ง (ผู้ใช้ 24 ธ.ค. 2026 ตามภาพ "ซุ้มบอลลูนและสายไหมแมวน้อย" — ขยายกว้างขึ้นให้หุ่นยืนขายข้างในได้)
//   หลังคาก้อนสายไหมหูแมว โบมิ้นต์+กระดิ่งทอง ชายคาหยักครีม/ชมพู/ม่วงขอบทอง เสาครีมปล้องมิ้นต์ ตัวร้านไม้ชมพู+มิ้นต์ ล้อไม้
// พิกัด: 0,0 = กลางร้านบนพื้น · ขึ้นบน = ติดลบ · ย่อด้วย STALL.k ตอนวาด (k = .5)
// วาดเป็นชั้น: ผนังใน (stallBack) → หุ่น (candy/stall.js) → เคาน์เตอร์ (stallFront) → ของบนเคาน์เตอร์ → หลังคา (stallRoof)
// ไม่มีเส้นขอบตัด ใช้แสงเงาไล่สีกับขอบนูน
// ─────────────────────────────────────────────────────────────
import { TAU, G, P, E, R, inside, paw } from '../cafe/parts.js';
import { solid, box } from '../town-upgrade.js';
import { soft, HUE } from './goods-art.js';

export const TOP = -152, W = 500;            // ระดับหลังเคาน์เตอร์ (ขอบหลัง) · ครึ่งความกว้างเคาน์เตอร์
const SP = (a) => `rgba(168,44,84,${a})`, SB = (a) => `rgba(150,88,42,${a})`, SM = (a) => `rgba(16,96,72,${a})`, SV = (a) => `rgba(96,52,150,${a})`;
const PK = ['#FFC3D3', '#FEA2B9', '#EE7F9E'], CR = ['#FFFDF3', '#FFF1DA', '#F2D6B0'], GD = ['#FFF0A8', '#FBCF58', '#DF9B30'], MT = ['#BFF0D4', '#8FDBB4', '#5DB88E'], PU = ['#EBD6FB', '#D3B2F1', '#B189DB'], WD = ['#F6C48C', '#DE9A5C', '#B5713C'];
const off = (c, p, dx, dy, col) => { const q = new Path2D('M-900 -900H900V300H-900Z'); q.addPath(p, new DOMMatrix([1, 0, 0, 1, dx, dy])); c.fillStyle = col; c.fill(q, 'evenodd'); };

// ── ผนังใน + ชั้นขวดน้ำตาล ───────────────────────────────────────
export function stallBack(c) {
  const p = box(-446, -462, 892, 400, 20);
  P(c, p, G(c, 0, -430, 0, -120, '#F7C0CC', '#FFDCE1', '#FFE9E6'));
  inside(c, p, () => {
    for (let i = 0; i < 16; i++) { const x = -446 + i * 56; c.fillStyle = i % 2 ? 'rgba(255,255,255,.3)' : 'rgba(255,190,206,.16)'; c.fillRect(x, -470, 56, 480); c.fillStyle = G(c, x, 0, x + 7, 0, SP(0.13), SP(0)); c.fillRect(x, -470, 7, 480); }
    soft(c, 0, -300, 420, 150, '#FFF7E2', 0.75);
    c.fillStyle = G(c, 0, -440, 0, -330, SP(0.36), SP(0)); c.fillRect(-460, -450, 920, 130); c.fillStyle = G(c, -446, 0, -380, 0, SP(0.24), SP(0)); c.fillRect(-446, -470, 70, 480); c.fillStyle = G(c, 446, 0, 380, 0, SP(0.24), SP(0)); c.fillRect(376, -470, 70, 480);
  });
  // ชั้นวางกระปุกน้ำตาล (ฝั่งขวา เหนือเครื่องปั่น) — ตัวกระปุกห้าสีอยู่ใน props-art.js วาดแยก เพราะหุ่นหยิบไปใช้ได้
  for (const x of [140, 392]) solid(c, `M${x - 7} -292 H${x + 7} L${x + 4} -268 Q${x} -262 ${x - 4} -268Z`, GD, -292, -262, { w: 3 });
  c.fillStyle = G(c, 0, -290, 0, -262, SP(0.26), SP(0)); c.fillRect(112, -290, 308, 28); solid(c, box(104, -302, 322, 14, 6), WD, -302, -288, { w: 4 });
}

// ── เคาน์เตอร์ + ตัวร้าน + ล้อ ───────────────────────────────────────
function wheel(c, x) {
  const y = -53; E(c, x, 0, 50, 7, 'rgba(60,40,70,.26)');
  const o = new Path2D(); o.arc(x, y, 54, 0, TAU); o.arc(x, y, 38, 0, TAU, true);
  c.save(); c.translate(2, 4); P(c, o, SB(0.4)); c.restore();
  E(c, x, y, 39, 39, 'rgba(96,48,28,.62)');
  for (let i = 0; i < 4; i++) { c.save(); c.translate(x, y); c.rotate((i * Math.PI) / 4); R(c, -40, -4, 80, 11, 4, 'rgba(90,44,22,.5)'); R(c, -40, -6, 80, 11, 4, G(c, 0, -6, 0, 5, WD[0], WD[1], WD[2])); c.restore(); }
  P(c, o, G(c, x - 40, y - 46, x + 40, y + 46, WD[0], WD[1], WD[2]));
  inside(c, o, () => { c.lineWidth = 5; c.strokeStyle = 'rgba(255,240,206,.6)'; c.beginPath(); c.arc(x, y + 2, 52, Math.PI * 1.05, Math.PI * 1.85); c.stroke(); c.strokeStyle = SB(0.45); c.beginPath(); c.arc(x, y - 1, 53, 0.1, Math.PI * 0.95); c.stroke(); c.strokeStyle = SB(0.35); c.lineWidth = 3; c.beginPath(); c.arc(x, y, 39, 0, TAU); c.stroke(); });
  E(c, x + 1, y + 3, 14, 14, SB(0.5)); E(c, x, y, 13.5, 13.5, G(c, x - 9, y - 11, x + 9, y + 11, GD[0], GD[1], GD[2])); E(c, x - 4, y - 5, 4, 2.8, 'rgba(255,255,255,.85)', -0.5);
}
const plaque = (x, y, w, h) => { const a = 9, l = x - w / 2, r = x + w / 2, t = y - h / 2, b = y + h / 2; return `M${l + a} ${t} H${r - a} Q${r - a} ${t + a} ${r} ${t + a} V${b - a} Q${r - a} ${b - a} ${r - a} ${b} H${l + a} Q${l + a} ${b - a} ${l} ${b - a} V${t + a} Q${l + a} ${t + a} ${l + a} ${t}Z`; };
export function stallFront(c) {
  E(c, 0, -2, 470, 12, 'rgba(70,50,90,.2)');
  // กระโปรงมิ้นต์ใต้ร้าน
  solid(c, box(-404, -30, 808, 24, 8), [MT[1], MT[2], '#43997A'], -30, -6, { w: 4, ink: SM });
  // ตัวร้าน: ไม้ชมพู + แผงมิ้นต์ + เสามุมครีม
  const b = box(-458, -118, 916, 74, 6); P(c, b, PK[1]);
  inside(c, b, () => {
    for (let i = 0; i < 14; i++) { const x = -266 + i * 38; c.fillStyle = G(c, x, 0, x + 38, 0, '#FFB3C5', [0.5, '#FFA5BB'], '#F78FAB'); c.fillRect(x, -120, 38, 90); c.fillStyle = 'rgba(255,255,255,.34)'; c.fillRect(x + 1.6, -120, 2, 90); c.fillStyle = SP(0.34); c.fillRect(x - 0.8, -120, 1.8, 90); }
    for (const s of [-1, 1]) { const x = s < 0 ? -430 : 266; c.fillStyle = G(c, 0, -118, 0, -44, MT[1], '#86D3AC', MT[2]); c.fillRect(x, -120, 164, 90); }
  });
  for (const s of [-1, 1]) {
    solid(c, box(s < 0 ? -272 : 260, -118, 12, 74, 3), CR, -118, -44, { w: 3, ink: SB }); solid(c, box(s < 0 ? -462 : 430, -118, 32, 78, 5), CR, -118, -40, { w: 4, ink: SB });
    const q = plaque(s * 312, -80, 76, 50); solid(c, q, CR, -105, -55, { w: 4, sh: 3, ink: SM }); c.save(); c.translate(s * 312, -80);
    // ป้ายเล็กสองข้าง: สายไหม / ลูกโป่ง (บอกของขายโดยไม่ต้องอ่าน)
    if (s > 0) { c.save(); c.scale(0.8, 0.8); R(c, -3, 6, 6, 21, 3, WD[1]); for (const [x, y, r] of [[-9, 0, 11], [9, 0, 11], [0, -9, 12], [0, 3, 11]]) E(c, x, y - 4, r, r, G(c, 0, -26, 0, 14, PK[0], PK[2])); c.restore(); }
    else { c.save(); c.scale(0.8, 0.8); P(c, 'M0 14 C2 18 -4 21 -1 27', null, '#C48A6E', 2); E(c, 0, -6, 15, 18, G(c, -10, -20, 10, 12, PU[0], PU[2])); P(c, 'M0 11 L-4 16 H4Z', PU[2]); E(c, -5, -13, 3.4, 5, 'rgba(255,255,255,.85)', 0.4); c.restore(); }
    c.restore();
  }
  // ผ้าหยักครีมขอบทองใต้เคาน์เตอร์
  for (const x of [-258, -192, -126, 60, 126, 192]) { const d = (k) => `M${x} -118 H${x + 66} C${x + 66} ${-94 + k} ${x + 44} ${-84 + k} ${x + 33} ${-84 + k} C${x + 22} ${-84 + k} ${x} ${-94 + k} ${x} -118Z`; c.save(); c.translate(0, 5); P(c, d(0), SP(0.3)); c.restore(); P(c, d(0), G(c, 0, -100, 0, -84, GD[1], GD[2])); P(c, d(-5.5), G(c, 0, -118, 0, -90, '#F4DAB8', CR[1], CR[0])); }
  // อุ้งเท้าทองกลาง
  c.save(); c.translate(0, -84); c.scale(0.8, 0.8); for (const [dy, f] of [[4, () => SP(0.36)], [0, null]]) { c.save(); c.translate(0, dy); const g = f ? f() : null; paw(c, 0, 2, 3.05, g || GD[2]); if (!g) { c.save(); c.translate(-0.6, -1.6); paw(c, 0, 2, 2.86, GD[1]); c.restore(); for (const [x, y] of [[-26, -5], [-12, -20], [9, -20], [22, -5]]) E(c, x, y, 3, 2.4, 'rgba(255,255,255,.8)', -0.4); E(c, -9, 7, 7, 4, 'rgba(255,255,255,.6)', -0.4); } c.restore(); } c.restore();
  // คานล่างครีม
  solid(c, box(-482, -52, 964, 28, 13), CR, -52, -24, { w: 6, sh: 4, ink: SB });
  wheel(c, -398); wheel(c, 398);
  // เคาน์เตอร์: หน้าโต๊ะครีม ขอบทอง
  c.fillStyle = G(c, 0, -112, 0, -94, SP(0.34), SP(0)); c.fillRect(-456, -112, 912, 18);
  solid(c, box(-W, -138, W * 2, 27, 12), GD, -138, -111, { w: 6, ink: SB });
  const t = new Path2D(`M${-W + 26} ${TOP} H${W - 26} C${W - 10} ${TOP} ${W} -142 ${W} -134 C${W} -128 ${W - 6} -126 ${W - 14} -126 H${-W + 14} C${-W + 6} -126 ${-W} -128 ${-W} -134 C${-W} -142 ${-W + 10} ${TOP} ${-W + 26} ${TOP}Z`);
  P(c, t, G(c, 0, TOP, 0, -126, '#F7DDBB', '#FFF1D9', '#FFF9EA')); inside(c, t, () => { c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(-W, -130, W * 2, 4); });
}
/** เสาหน้า (อยู่หน้าเคาน์เตอร์ ใต้หลังคา) */
export function stallPosts(c) {
  for (const x of [-452, 452]) {
    E(c, x, -134, 30, 5, SB(0.3)); solid(c, box(x - 17, -430, 34, 290, 8), ['#F3D9B4', '#FFF8E8', '#FFEFD6', '#E9C79A'], -430, -140, { w: 4, ink: SB, across: [x - 17, x + 17] });
    c.fillStyle = G(c, 0, -420, 0, -372, SB(0.4), SB(0)); c.fillRect(x - 17, -420, 34, 50);
    for (const [y, w, q] of [[-160, 25, CR], [-172, 24, MT], [-186, 21, MT], [-386, 20, MT], [-374, 23, CR]]) solid(c, box(x - w, y, w * 2, q === CR ? 22 : 15, 7), q, y, y + 20, { w: 4, ink: q === MT ? SM : SB });
  }
}

// ── หลังคา ─────────────────────────────────────────────────────
const EDGE = [-510, -424, -330, -236, -142, -47, 47, 142, 236, 330, 424, 510], VAL = [PK, CR, PU, CR, PK, CR, PK, CR, PU, CR, PK];
const drop = (x) => -444 + 18 * (x / 510) ** 2;                 // แนวบนของชายคา (โค้งลงปลาย)
const CLOUD = 'M-532 -444 C-548 -478 -512 -506 -474 -502 C-474 -540 -430 -562 -386 -550 C-370 -588 -308 -596 -268 -574 C-238 -624 -98 -640 0 -640 C98 -640 238 -624 268 -574 C308 -596 370 -588 386 -550 C430 -562 474 -540 474 -502 C512 -506 548 -478 532 -444 C528 -420 486 -412 440 -424 C400 -404 334 -412 304 -436 C250 -418 160 -424 124 -450 C60 -434 -60 -434 -124 -450 C-160 -424 -250 -418 -304 -436 C-334 -412 -400 -404 -440 -424 C-486 -412 -528 -420 -532 -444Z';
function valance(c) {
  EDGE.slice(0, -1).forEach((x0, i) => {
    const x1 = EDGE[i + 1], m = (x0 + x1) / 2, w = (x1 - x0) / 2, y = drop(m) - 6, b = -384 + 14 * (m / 510) ** 2, q = VAL[i], ink = q === CR ? SB : q === PU ? SV : SP;
    const d = (k) => `M${x0} ${y - 30} H${x1} V${b - 22 - k} C${x1} ${b - 4 - k} ${m + w * 0.5} ${b + 8 - k} ${m} ${b + 8 - k} C${m - w * 0.5} ${b + 8 - k} ${x0} ${b - 4 - k} ${x0} ${b - 22 - k}Z`;
    P(c, d(0), G(c, 0, b - 26, 0, b + 8, GD[1], GD[0], GD[2]));
    const p = P(c, d(8), G(c, x0, 0, x1, 0, q[1], q[0], [0.6, q[1]], q[2]));
    inside(c, p, () => { c.fillStyle = G(c, 0, y - 20, 0, y + 44, ink(0.42), ink(0)); c.fillRect(x0, y - 40, x1 - x0, 90); c.fillStyle = G(c, x0, 0, x0 + 12, 0, ink(0.24), ink(0)); c.fillRect(x0, y - 40, 12, 140); P(c, d(8), null, ink(0.2), 4); P(c, `M${m - w * 0.42} ${y + 26} V${b - 20}`, null, 'rgba(255,255,255,.4)', w * 0.2); });
  });
}
const PUFFS = [[-470, -462, 58, 32], [-392, -500, 66, 40], [-300, -520, 66, 42], [-410, -446, 50, 22], [-318, -458, 62, 26], [-190, -560, 88, 44], [-60, -590, 92, 36], [80, -588, 96, 38], [-210, -480, 78, 36], [200, -556, 88, 44], [306, -516, 66, 42], [398, -496, 66, 40], [470, -458, 56, 32], [414, -444, 50, 22], [322, -456, 62, 26], [214, -478, 78, 36], [-90, -500, 80, 40], [96, -498, 80, 40], [0, -540, 90, 40]];
export function stallRoof(c) {
  // เงาใต้ชายคาทอดลงในร้าน อยู่ในผนังแล้ว · หูแมว
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1); const e = solid(c, 'M176 -596 C196 -634 246 -656 268 -652 C294 -646 316 -590 314 -548 L200 -550Z', CR, -654, -550, { w: 8, ink: SB });
    P(c, 'M212 -594 C226 -618 250 -632 263 -629 C280 -622 294 -588 294 -556 L214 -556Z', G(c, 0, -630, 0, -560, PK[1], PK[0])); inside(c, e, () => { c.fillStyle = G(c, 0, -600, 0, -552, SP(0), SP(0.3)); c.fillRect(170, -600, 160, 60); }); c.restore();
  }
  valance(c);
  inside(c, box(-510, -480, 1020, 104), () => { for (const [y, a] of [[18, 0.1], [10, 0.13]]) { c.save(); c.translate(0, y); P(c, CLOUD, SP(a)); c.restore(); } });
  const p = P(c, CLOUD, G(c, 0, -640, 0, -414, '#FFDDE9', '#FFC2D8', [0.62, '#FEB2CC'], '#F292B2'));
  inside(c, p, () => {
    c.lineCap = 'round';
    for (const [x, y, w, t] of PUFFS) { for (const [b, a] of [[24, 0.05], [15, 0.07], [7, 0.08]]) { c.strokeStyle = SP(a); c.lineWidth = b; c.beginPath(); c.ellipse(x, y, w, t, 0, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke(); } soft(c, x - w * 0.1, y - t * 0.3, w * 1.02, t * 1.02, '#FFEAF2', 0.75); soft(c, x - w * 0.3, y - t * 0.5, w * 0.55, t * 0.5, '#FFFFFF', 0.55); }
    off(c, p, 0, -12, SP(0.12)); off(c, p, 0, -6, SP(0.14)); for (const [w, a] of [[20, 0.07], [10, 0.1], [4, 0.16]]) P(c, p, null, SP(a), w);
    P(c, 'M-250 -588 C-190 -622 -80 -632 0 -632 C80 -632 190 -622 250 -588', null, G(c, -250, 0, 250, 0, 'rgba(255,255,255,0)', [0.24, 'rgba(255,255,255,.6)'], [0.76, 'rgba(255,255,255,.6)'], 'rgba(255,255,255,0)'), 7);
    soft(c, 0, -470, 150, 50, '#F08AAE', 0.34);
  });
  roofBow(c);
}
function roofBow(c) {
  c.save(); c.translate(0, -508);
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1);
    const tail = 'M6 6 C34 16 66 32 88 52 C100 64 84 92 62 92 C44 90 22 54 8 24Z', wing = 'M8 -8 C34 -34 84 -58 108 -52 C130 -46 132 16 116 32 C96 46 44 28 8 12Z';
    solid(c, tail, [MT[1], MT[2], '#4AA880'], 0, 92, { w: 6, sh: 6, ink: SM }); P(c, 'M16 20 C36 34 52 52 64 74', null, SM(0.24), 5);
    const p = solid(c, wing, MT, -56, 40, { w: 7, sh: 7, ink: SM }); inside(c, p, () => { P(c, 'M6 -2 C34 -14 58 -20 84 -18 M8 6 C34 6 56 14 76 24', null, SM(0.28), 7); soft(c, 86, -30, 32, 14, '#FFFFFF', 0.62); soft(c, 14, 2, 26, 22, '#3E9A74', 0.4); }); c.restore();
  }
  solid(c, box(-20, -24, 40, 46, 15), MT, -24, 22, { w: 6, sh: 4, ink: SM }); c.restore();
}
/** กระดิ่งทองใต้โบ (แกว่งสด · 0,0 = จุดแขวน) */
export const BELL = { x: 0, y: -484 };
export function roofBell(c) {
  E(c, 2, 42, 36, 36, SM(0.26)); const g = c.createRadialGradient(-13, 24, 3, 0, 36, 37); g.addColorStop(0, '#FFF6C2'); g.addColorStop(0.42, '#FCD264'); g.addColorStop(1, '#D9922C'); c.fillStyle = g; c.beginPath(); c.arc(0, 37, 35, 0, TAU); c.fill();
  P(c, 'M-34 33 Q0 47 34 33', null, SB(0.5), 4.4); P(c, 'M-34 29.6 Q0 43.6 34 29.6', null, 'rgba(255,250,214,.75)', 2.6); E(c, 0, 51, 7.4, 7.4, '#7A4416'); P(c, 'M0 52 L-3.4 69 H3.4Z', '#7A4416'); E(c, -13, 20, 9, 5.4, 'rgba(255,255,255,.9)', -0.6);
}

// ── ของบนเคาน์เตอร์ (0,0 = ฐานบนโต๊ะ) ─────────────────────────────────
/** ถ้วยทองเสียบเชือกลูกโป่ง */
export function cup(c) { E(c, 0, 1, 34, 6, SB(0.32)); solid(c, 'M-25 -26 C-22 -31 22 -31 25 -26 L30 -3 C28 5 -28 5 -30 -3Z', GD, -30, 4, { w: 5, ink: SB }); E(c, 0, -26, 25, 6.4, '#C68628'); E(c, 0, -25, 21, 4.6, '#8C5A1C'); }
/** ถังลมเป่าลูกโป่ง: ขวดลาเวนเดอร์ หูแมวเล็ก หัวจ่ายทอง (ปากจ่าย = NOZ) */
export const NOZ = -92;
export function tank(c) {
  E(c, 0, 1, 32, 6, SB(0.32));
  for (const s of [-1, 1]) solid(c, `M${s * 5} -66 C${s * 8} -78 ${s * 17} -84 ${s * 20} -82 C${s * 23} -78 ${s * 23} -66 ${s * 21} -58Z`, PU, -82, -58, { w: 3, ink: SV });
  const b = solid(c, 'M-26 -46 C-26 -66 -14 -70 0 -70 C14 -70 26 -66 26 -46 V-8 Q26 1 17 1 H-17 Q-26 1 -26 -8Z', PU, -70, 1, { w: 5, ink: SV, across: null });
  inside(c, b, () => { c.fillStyle = G(c, 0, -20, 0, -9, CR[0], CR[1]); c.fillRect(-30, -20, 60, 11); c.fillStyle = G(c, -26, 0, 26, 0, SV(0.26), [0.3, SV(0)], [0.7, SV(0)], SV(0.3)); c.fillRect(-30, -74, 60, 80); }); E(c, 0, -40, 12.5, 12.5, CR[0]); paw(c, 0, -39.4, 0.86, '#B189DB'); P(c, 'M-18 -56 Q-14 -64 -6 -65', null, 'rgba(255,255,255,.8)', 4);
  solid(c, box(-8, -79, 16, 11, 3), GD, -79, -68, { w: 2, ink: SB }); solid(c, box(-4.4, -92, 8.8, 15, 3), GD, -92, -77, { w: 2, ink: SB }); solid(c, box(5, -78, 17, 7, 3.4), PK, -78, -71, { w: 2, ink: SP });
}
/** เครื่องปั่นสายไหม: ฐานชมพู อ่างเงิน (ตัวหมุนกลางกับใยน้ำตาลวาดสด) · back = ขอบอ่างด้านใน · front = ตัวเครื่องด้านหน้า */
export const PAN = { rx: 92, ry: 17, y: -92 };
export function machineBack(c) { E(c, 0, PAN.y, PAN.rx, PAN.ry, G(c, -90, 0, 90, 0, '#A9A3AF', '#D8D4DC', '#8F8996')); E(c, 0, PAN.y + 4, PAN.rx - 9, PAN.ry - 3, G(c, 0, PAN.y - 12, 0, PAN.y + 18, '#6F6876', '#A29BA9')); }
export function machineFront(c) {
  E(c, 0, 1, 88, 8, SB(0.34)); for (const x of [-58, 58]) solid(c, box(x - 14, -8, 28, 10, 5), [PK[2], '#C95A7C'], -8, 2, { w: 2, ink: SP });
  const b = solid(c, 'M-68 -52 H68 C76 -40 82 -20 80 -10 C78 -3 -78 -3 -80 -10 C-82 -20 -76 -40 -68 -52Z', PK, -52, -4, { w: 6, ink: SP }); inside(c, b, () => { c.fillStyle = G(c, 0, -54, 0, -38, SP(0.4), SP(0)); c.fillRect(-90, -54, 180, 18); });
  c.save(); c.translate(0, -25); c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; c.moveTo(Math.cos(a) * 16 + 7.4, Math.sin(a) * 14); c.arc(Math.cos(a) * 16, Math.sin(a) * 14, 7.4, 0, TAU); } c.fillStyle = CR[1]; c.fill(); E(c, 0, 0, 18, 16, CR[0]); paw(c, 0, 1, 1.22, '#EFB790'); c.restore();
  const m = new Path2D(`M${-PAN.rx} ${PAN.y} C${-PAN.rx} ${PAN.y + 23} ${PAN.rx} ${PAN.y + 23} ${PAN.rx} ${PAN.y} L${PAN.rx - 2} -62 C${PAN.rx - 6} -42 ${-PAN.rx + 6} -42 ${-PAN.rx + 2} -62Z`);
  P(c, m, G(c, -92, 0, 92, 0, '#A7A1AD', [0.14, '#E7E4EA'], [0.34, '#C9C5CF'], [0.46, '#F6F4F8'], [0.62, '#D3CFD8'], [0.84, '#ECE9EF'], '#9D97A4')); inside(c, m, () => { c.fillStyle = G(c, 0, -62, 0, -44, 'rgba(90,70,110,0)', 'rgba(90,70,110,.42)'); c.fillRect(-100, -64, 200, 22); });
  P(c, `M${-PAN.rx} ${PAN.y} C${-PAN.rx} ${PAN.y + 23} ${PAN.rx} ${PAN.y + 23} ${PAN.rx} ${PAN.y}`, null, '#F3F1F6', 6); P(c, `M${-PAN.rx} ${PAN.y + 4} C${-PAN.rx} ${PAN.y + 27} ${PAN.rx} ${PAN.y + 27} ${PAN.rx} ${PAN.y + 4}`, null, 'rgba(96,80,112,.4)', 2.4);
}
export function spindle(c) { P(c, 'M-24 -84 C-24 -78 24 -78 24 -84 L19 -100 C17 -105 -17 -105 -19 -100Z', G(c, -24, 0, 24, 0, '#8E8895', '#DAD6DE', '#F2F0F5', '#A29CA9')); E(c, 0, -101, 18, 5, '#EDEAF0'); E(c, 0, -101, 10, 2.8, '#6E6776'); }
/** โดมใส (เปิดขึ้นตอนปั่น) */
export function dome(c) {
  const d = `M-86 -95 C-86 -152 -50 -178 0 -178 C50 -178 86 -152 86 -95 C80 -82 -80 -82 -86 -95Z`, p = P(c, d, G(c, -70, -178, 60, -90, 'rgba(255,255,255,.5)', 'rgba(232,222,246,.26)', 'rgba(255,255,255,.4)'));
  inside(c, p, () => { for (const [w, a] of [[12, 0.16], [5, 0.3]]) P(c, d, null, `rgba(255,255,255,${a})`, w); P(c, d, null, 'rgba(150,130,176,.34)', 2.6); P(c, 'M-66 -108 C-64 -142 -44 -160 -22 -165', null, 'rgba(255,255,255,.95)', 9); P(c, 'M-10 -168 L-2 -169', null, 'rgba(255,255,255,.9)', 8); P(c, 'M70 -106 C70 -122 66 -134 60 -142', null, 'rgba(255,255,255,.55)', 5); });
  E(c, 0, -181, 9, 7, GD[1]); E(c, -2, -183, 3, 2, 'rgba(255,255,255,.9)');
}
/** ถาดเสียบสายไหมโชว์ */
export function tray(c) {
  E(c, 0, 2, 92, 7, SB(0.32)); const p = solid(c, box(-86, -46, 172, 48, 8), CR, -46, 2, { w: 5, ink: SB });
  inside(c, p, () => { for (let i = 0; i < 5; i++) { const x = -86 + i * 34.4; P(c, `M${x} -34 H${x + 34.4} C${x + 34.4} -14 ${x + 20} -10 ${x + 17.2} -10 C${x + 14} -10 ${x} -14 ${x} -34Z`, G(c, 0, -34, 0, -10, PU[0], PU[1], PU[2])); } c.fillStyle = G(c, 0, -46, 0, -33, GD[0], GD[1]); c.fillRect(-90, -46, 180, 12); c.fillStyle = SB(0.24); c.fillRect(-90, -34, 180, 2.4); }); E(c, 0, -46, 80, 4, 'rgba(255,250,236,.9)');
}
