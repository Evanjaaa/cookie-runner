// src/town/town-exchange.js
// ─────────────────────────────────────────────────────────────
// ซุ้มแลกของรางวัล (ผู้ใช้ 25 ธ.ค. 2026 ตามภาพ "บูธแลกรางวัลหรูสีน้ำเงินทอง" แทนหลังที่มีประตูกระจก)
//   บูธกรมท่า-ทองหลังคาโดม ตราหูแมวดาวสี่แฉก ป้ายครีม · ช่องเคาน์เตอร์กว้าง น้องแม่ค้ายืนอยู่ข้างใน · โคมทองสองเสา · หน้าเคาน์เตอร์มีเหรียญรางวัลช่อใบไม้
// ไม่มีเส้นขอบตัด ใช้แสงเงาไล่สีกับขอบนูน
// พิกัดในไฟล์นี้ = พิกเซลของภาพแบบ (1312 × 1199) ย่อด้วย XCH.k ตอนวาด · กลางบูธ = OX · พื้นถนน = OY
//   ภาพนิ่งถูกแคชโดย world.js (ทยอยวาดจาก EXCHANGE_PARTS) · ในช่อง (ผนัง → น้อง → ของบนเคาน์เตอร์) วาดสดลงแผ่นของตัวเองเฟรมละครั้ง
//   กลางคืนแปะแผ่นเดิมทับม่านแสงอีกที = ในร้านสว่างโดยไม่ต้องวาดน้องซ้ำ
// กดแลก = กล้องซูมมาที่ซุ้ม (booth-view.js) ใช้ภาพชุดเดียวกันนี้วาดที่ขนาดซูม
// ─────────────────────────────────────────────────────────────
import { GY, XCH } from './layout.js';
import { cached } from './world.js';
import { TAU, G, P, E, R, inside } from './cafe/parts.js';
import { solid, box } from './town-upgrade.js';
import { drawKeeperAt } from './keeper.js';

const { k: K, ox: OX, oy: OY } = XCH, CX = 655;
const place = (c, p) => { c.translate(p.door, GY); c.scale(K, K); c.translate(-OX, -OY); };
const rg = (c, x, y, r, ...s) => { const g = c.createRadialGradient(x, y, r * 0.02, x, y, r); s.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
const SN = (a) => `rgba(12,10,48,${a})`;     // เงากรมท่า
const SG = (a) => `rgba(122,62,18,${a})`;    // เงาทอง
const SC = (a) => `rgba(126,74,62,${a})`;    // เงาครีม
const GOLD = ['#FFE7A8', '#F6BE63', '#D08A38'], NAVY = ['#38387F', '#2C2C6A', '#232357'], CREAM = ['#FFF8EC', '#FCE8D6', '#EBCBB6'];
const halo = (c, x, y, rx, ry, col, a = 1) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(1, ry / rx); c.fillStyle = rg(c, 0, 0, rx, [0, `rgba(${col},1)`], [0.4, `rgba(${col},.42)`], [1, `rgba(${col},0)`]); c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); };
const fall = (c, x, y, w, h, a, ink = SN) => { c.fillStyle = G(c, 0, y, 0, y + h, ink(a), ink(0)); c.fillRect(x, y, w, h); };
const line = (c, d, col, w) => { c.lineCap = c.lineJoin = 'round'; P(c, d, null, col, w); };
const gold = (c, d, y0, y1, o = {}) => solid(c, d, GOLD, y0, y1, { w: 5, ink: SG, hi: 0.85, lo: 0.3, ...o });
/** เงานุ่มใต้ชิ้นที่นูนออกมา (สองชั้น ใกล้-ไกล) */
const lift = (c, d, dy = 7, a = 0.3) => { const p = typeof d === 'string' ? new Path2D(d) : d; c.save(); c.translate(0, dy * 0.45); c.fillStyle = SN(a); c.fill(p); c.translate(0, dy * 0.55); c.fillStyle = SN(a * 0.55); c.fill(p); c.restore(); };
/** เส้นโค้งลื่นผ่านทุกจุด (จุดต่อจากเส้นเดิม) */
function curve(pts, first = 'M') {
  let d = `${first}${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], e = pts[i + 1], f = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${(b[0] + (e[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (e[1] - a[1]) / 6).toFixed(1)} ${(e[0] - (f[0] - b[0]) / 6).toFixed(1)} ${(e[1] - (f[1] - b[1]) / 6).toFixed(1)} ${e[0]} ${e[1]}`;
  }
  return d;
}
const flip = (pts) => pts.map(([x, y]) => [2 * CX - x, y]).reverse();
const both = (pts) => [...pts, ...flip(pts)];
/** วาดครึ่งซ้าย แล้วกลับด้านเป็นครึ่งขวา */
const twin = (c, fn) => { fn(c, 1); c.save(); c.translate(2 * CX, 0); c.scale(-1, 1); fn(c, -1); c.restore(); };
/** ผนังลอนตั้ง */
function ribs(c, x0, x1, y0, y1, a = 1, step = 27) {
  for (let x = x0, i = 0; x < x1; x += i++ % 2 ? step * 0.62 : step) {
    c.fillStyle = G(c, x, 0, x + step * 0.6, 0, `rgba(94,94,176,${0.2 * a})`, 'rgba(94,94,176,0)'); c.fillRect(x, y0, step * 0.6, y1 - y0);
    c.fillStyle = SN(0.34 * a); c.fillRect(x - 2.2, y0, 2.6, y1 - y0); c.fillStyle = `rgba(140,140,220,${0.2 * a})`; c.fillRect(x + 0.6, y0, 1.6, y1 - y0);
  }
}
/** ดาวสี่แฉกเหลี่ยมอัญมณี */
function star4(c, x, y, rx, ry, sh = 4) {
  const w = 0.2, d = `M0 ${-ry} Q${rx * w * 0.8} ${-ry * w * 1.5} ${rx * 0.26} ${-ry * 0.26} Q${rx * w * 1.5} ${-ry * w * 0.8} ${rx} 0 Q${rx * w * 1.5} ${ry * w * 0.8} ${rx * 0.26} ${ry * 0.26} Q${rx * w * 0.8} ${ry * w * 1.5} 0 ${ry} Q${-rx * w * 0.8} ${ry * w * 1.5} ${-rx * 0.26} ${ry * 0.26} Q${-rx * w * 1.5} ${ry * w * 0.8} ${-rx} 0 Q${-rx * w * 1.5} ${-ry * w * 0.8} ${-rx * 0.26} ${-ry * 0.26} Q${-rx * w * 0.8} ${-ry * w * 1.5} 0 ${-ry}Z`;
  c.save(); c.translate(x, y);
  const p = new Path2D(d);
  if (sh) { c.save(); c.translate(0, sh); c.fillStyle = 'rgba(14,8,44,.34)'; c.fill(p); c.restore(); }
  c.fillStyle = '#F8C872'; c.fill(p);
  inside(c, p, () => {   // แปดเหลี่ยม: สว่างซ้ายบน เข้มขวาล่าง
    const r = 0.27, k = [[0, -ry], [rx * r, -ry * r], [rx, 0], [rx * r, ry * r], [0, ry], [-rx * r, ry * r], [-rx, 0], [-rx * r, -ry * r]];
    ['#F9CB78', '#FFE9AE', '#E3A04C', '#D28C3C', '#DB9846', '#F0B45E', '#FBD488', '#FFF2C6'].forEach((col, i) => { const a = k[i], b = k[(i + 1) % 8]; c.fillStyle = c.strokeStyle = col; c.lineWidth = 0.8; c.beginPath(); c.moveTo(0, 0); c.lineTo(a[0] * 1.02, a[1] * 1.02); c.lineTo(b[0] * 1.02, b[1] * 1.02); c.closePath(); c.fill(); c.stroke(); });
    c.fillStyle = rg(c, 0, 0, Math.min(rx, ry) * 0.5, [0, 'rgba(255,252,226,.9)'], [1, 'rgba(255,252,226,0)']); c.fillRect(-rx, -ry, rx * 2, ry * 2);
  });
  c.restore();
}

const m2 = (x) => 2 * CX - x;
/** ปลอก/บัวทองกลมรอบเสา: แสงพาดแนวตั้งค่อนซ้าย ขอบล่างเข้ม */
function ringG(c, x, y, w, h, r = 8, o = {}) {
  const p = solid(c, box(x, y, w, h, r), ['#E9A954', [0.16, '#F8CD7C'], [0.34, '#FFEDB4'], [0.52, '#FAD085'], '#CF8A38'], y, y + h, { across: [x, x + w], w: 4, ink: SG, hi: 0.85, lo: 0.5, ...o });
  inside(c, p, () => { c.fillStyle = G(c, 0, y + h * 0.56, 0, y + h, SG(0), SG(0.4)); c.fillRect(x, y, w, h); line(c, 'M' + (x + 3) + ' ' + (y + h * 0.7) + ' H' + (x + w - 3), 'rgba(255,240,190,.5)', 1.8); });
  return p;
}
/** กรอบทองสี่เหลี่ยมนูนบนพื้นกรมท่า */
function trim(c, x, y, w, h, t = 7) {
  c.lineJoin = 'miter';
  c.save(); c.translate(1, 3); P(c, 'M' + x + ' ' + y + ' h' + w + ' v' + h + ' h' + -w + 'Z', null, SN(0.45), t); c.restore();
  P(c, 'M' + x + ' ' + y + ' h' + w + ' v' + h + ' h' + -w + 'Z', null, G(c, 0, y, 0, y + h, '#FFDC92', '#F2B75F', '#DE9A44'), t);
  P(c, 'M' + (x - t * 0.24) + ' ' + (y + h) + ' V' + (y - t * 0.24) + ' H' + (x + w), null, 'rgba(255,248,212,.75)', t * 0.24);
  P(c, 'M' + (x + w + t * 0.3) + ' ' + y + ' V' + (y + h + t * 0.3) + ' H' + x, null, SG(0.4), t * 0.22); c.lineJoin = 'round';
}

// ── ฐาน + หน้าเคาน์เตอร์ ─────────────────────────────────────────
function base(c) {
  const p = solid(c, 'M197 1088 H1113 C1123 1089 1131 1095 1131 1106 V1130 Q1131 1140 1121 1140 H189 Q179 1140 179 1130 V1106 C179 1095 187 1089 197 1088Z', ['#FFF6E9', [0.3, '#FDEBDC'], [0.36, '#F6DECD'], '#E6C5B1'], 1088, 1140, { w: 5, ink: SC, hi: 0.5 });
  inside(c, p, () => { line(c, 'M184 1107 H1126', 'rgba(255,255,250,.9)', 3); line(c, 'M184 1110.5 H1126', SC(0.12), 3); fall(c, 290, 1087, 730, 9, 0.3, SC); });
}
function front(c) {
  R(c, 270, 838, 770, 236, 0, G(c, 0, 838, 0, 1070, '#2A2A68', '#2F2F74', '#292965')); ribs(c, 300, 1010, 838, 1068, 0.55, 26);
  // วงเล็บมุมมนลายอาร์ตเดโคสองข้าง
  const DB = 'M371 866 V884 C349 886 336 900 336 920 V984 C336 1004 349 1018 371 1020 V1037 C338 1035 318 1012 318 984 V920 C318 890 338 868 371 866Z';
  twin(c, (g) => {
    g.lineJoin = 'miter'; g.save(); g.translate(0, 3); P(g, DB, null, SN(0.42), 5.6); g.restore(); P(g, DB, null, G(g, 0, 862, 0, 1040, '#FFE29A', '#F5BD66', '#E3A24B'), 5.6); g.save(); g.translate(-0.9, -0.9); P(g, DB, null, 'rgba(255,250,220,.5)', 1.4); g.restore(); g.lineJoin = 'round';
    for (const y of [870, 1033]) { const d = 'M399 ' + y + ' H624'; g.save(); g.translate(0, 3.4); line(g, d, SN(0.42), 7); g.restore(); line(g, d, '#EDB058', 7); g.save(); g.translate(0, -1.4); line(g, d, '#FFE6A4', 2.4); g.restore(); }
  });
  star4(c, CX, 870, 17, 19.5, 4); star4(c, CX, 1034.500, 17, 19.5, 4);
  laurel(c); c.save(); c.translate(m2(0), 0); c.scale(-1, 1); laurel(c); c.restore(); medal(c);
  fall(c, 270, 838, 770, 34, 0.62);
  // คิ้วทองล่าง
  const g = gold(c, box(286, 1066, 738, 24, 2), 1066, 1090, { w: 5 }); inside(c, g, () => halo(c, 520, 1074, 200, 7, '255,250,214', 0.55));
}
const LEAVES = [[583, 927, -86, 33], [582, 940, -128, 32], [585, 949, -60, 31], [588, 962, -160, 31], [596, 969, -78, 24], [609, 978, 173, 32]];
function laurel(c) {
  const d = 'M582 924 C580 946 590 968 622 981';
  c.save(); c.translate(0, 3); line(c, d, SN(0.4), 4.4); c.restore(); line(c, d, '#EBB05A', 4.4); c.save(); c.translate(-0.8, -0.8); line(c, d, '#FFE2A0', 1.5); c.restore();
  for (const [x, y, a, L] of LEAVES) {
    c.save(); c.translate(x, y); c.rotate((a * Math.PI) / 180);
    const p = new Path2D('M0 0 C' + L * 0.16 + ' ' + -L * 0.3 + ' ' + L * 0.62 + ' ' + -L * 0.32 + ' ' + L + ' 0 C' + L * 0.62 + ' ' + L * 0.32 + ' ' + L * 0.16 + ' ' + L * 0.3 + ' 0 0Z');
    c.save(); c.rotate((-a * Math.PI) / 180); c.translate(0, 3.4); c.rotate((a * Math.PI) / 180); c.fillStyle = SN(0.4); c.fill(p); c.restore();
    c.fillStyle = G(c, 0, 0, L, 0, '#EDB056', '#FFDC92'); c.fill(p);
    inside(c, p, () => { P(c, 'M0 0 L' + L + ' 0 V' + L + ' H0Z', 'rgba(176,102,32,.32)'); P(c, 'M' + L * 0.1 + ' ' + -L * 0.12 + ' C' + L * 0.3 + ' ' + -L * 0.22 + ' ' + L * 0.6 + ' ' + -L * 0.2 + ' ' + L * 0.84 + ' ' + -L * 0.05, null, 'rgba(255,248,214,.8)', 1.8); });
    c.restore();
  }
}
/** เหรียญรางวัลกลางหน้าเคาน์เตอร์ ริบบิ้นสองหาง */
function medal(c) {
  c.save(); c.translate(CX, 944);
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1); const t = 'M6 38 L28 34 L43 58 L28 57 L16 69 L4 44Z';
    lift(c, t, 4, 0.36); const p = solid(c, t, ['#E9AA52', '#FBCB78', '#EBAF57'], 34, 69, { w: 2.4, ink: SG, hi: 0.3 }); inside(c, p, () => { line(c, 'M12 42 L23 62', SG(0.4), 1.4); fall(c, 0, 34, 44, 14, 0.44, SG); }); c.restore();
  }
  const o = box(-43, -43, 86, 86, 43); lift(c, o, 5, 0.36); gold(c, o, -43, 43, { w: 5 });
  E(c, 0, 0, 34.5, 34.5, SG(0.55)); E(c, 0, 0.8, 33, 33, rg(c, -6, -12, 50, [0, '#B27A4A'], [0.6, '#8E5A34'], [1, '#6B3F24'])); star4(c, 0, 0, 27, 28, 3); c.restore();
}

// ── ผนัง + เสาสองข้าง ────────────────────────────────────────────
function walls(c) {
  R(c, 214, 380, 882, 470, 0, G(c, 0, 380, 0, 850, '#25255E', '#2D2D70', '#27275F'));
  fall(c, 290, 396, 730, 40, 0.6);
}
function columns(c) {
  twin(c, (g) => {
    // เสาบนกรมท่า
    g.fillStyle = G(g, 296, 0, 312, 0, SN(0.46), SN(0)); g.fillRect(296, 424, 16, 390);
    const u = P(g, box(208, 420, 88, 398, 3), G(g, 208, 0, 296, 0, '#4A4AA0', [0.09, '#37377F'], [0.4, '#33337A'], [0.86, '#292966'], '#1F1F52')); inside(g, u, () => { fall(g, 208, 430, 88, 40, 0.6); });
    trim(g, 229.5, 444.5, 46, 332);
    // ปลอกกลาง + เสาล่างทอง + ปลอกล่าง + ตอหิน
    const st = solid(g, box(196, 1062, 98, 34, [3, 3, 6, 6]), ['#F3D9C9', '#EBCDBB', '#D9B4A0'], 1062, 1096, { w: 4, ink: SC, hi: 0.3 }); inside(g, st, () => { g.fillStyle = G(g, 196, 0, 294, 0, SC(0.16), [0.25, SC(0)], [0.75, SC(0)], SC(0.3)); g.fillRect(190, 1060, 110, 40); fall(g, 190, 1064, 110, 12, 0.4, SC); });
    solid(g, box(207, 838, 77, 210, 2), ['#E2A04A', [0.14, '#F9CE7E'], [0.3, '#FFE7A8'], [0.55, '#F6C36C'], '#C98434'], 838, 1048, { across: [207, 284], w: 4, ink: SG, hi: 0.3, lo: 0.3 }); fall(g, 207, 844, 77, 16, 0.42, SG);
    P(g, box(224, 859.5, 42, 171, 2), SG(0.55)); P(g, box(227, 863, 36, 164, 1), G(g, 227, 0, 263, 0, '#1E1E50', '#2F2F74')); P(g, 'M264.500 861 V1029 H226', null, 'rgba(255,244,200,.8)', 2.2); fall(g, 227, 863, 36, 20, 0.5);
    ringG(g, 198.500, 1040, 96, 27, 7); ringG(g, 201, 812, 90, 34, 8);
  });
}

// ── ช่องเคาน์เตอร์ ───────────────────────────────────────────────
const FRAME = 'M297 797 V506 C297 455 335 418 385 418 H925 C975 418 1013 455 1013 506 V797 H994 V510 C994 468 963 440 921 440 H389 C347 440 316 468 316 510 V797Z';
const PANE_D = 'M316 806 V510 C316 468 347 440 389 440 H921 C963 440 994 468 994 510 V806Z';
const pane = () => new Path2D(PANE_D);
function frame(c) {
  lift(c, 'M297 800 V506 C297 455 335 418 385 418 H925 C975 418 1013 455 1013 506 V800Z', 8, 0.4); P(c, pane(), '#E4BE92');
  const f = gold(c, FRAME, 418, 797, { w: 5, hi: 0.95, lo: 0.36 });
  inside(c, f, () => { P(c, 'M306.500 800 V508 C306.500 461 341 429 387 429 H923 C969 429 1003.500 461 1003.500 508 V800', null, SG(0.34), 2.6); P(c, 'M309 800 V509 C309 463 343 432 388 432 H922 C967 432 1001 463 1001 509 V800', null, 'rgba(255,238,180,.6)', 2); halo(c, 470, 424, 110, 7, '255,253,228', 0.9); halo(c, 306, 640, 6, 90, '255,250,214', 0.5); });
}
/** แผ่นหน้าเคาน์เตอร์ครีม (ยื่นออกมาหน้ากรอบ) */
const SLAB = 'M298 793 H1012 C1040 793 1056 800 1056 815 V826 C1056 838 1042 844 1026 844 H284 C268 844 254 838 254 826 V815 C254 800 270 793 298 793Z';
function slab(c) {
  c.save(); c.translate(0, 9); P(c, 'M276 822 H1034 V850 H276Z', SN(0.4)); c.restore();
  const p = solid(c, SLAB, ['#F6E0C8', [0.3, '#F3DABF'], '#DDB694'], 793, 844, { w: 4, ink: SG, hi: 0, lo: 0.34 });
  inside(c, p, () => {
    P(c, 'M250 816 C256 806 272 806.500 292 806.500 H1018 C1038 806.500 1054 806 1060 816 V780 H250Z', G(c, 0, 793, 0, 807, '#F8DDB8', '#FFF0D8')); line(c, 'M256 816 C262 808 276 807.500 294 807.500 H1016 C1034 807.500 1048 808 1054 816', '#FFFDF2', 3.4);
    c.fillStyle = G(c, 0, 833, 0, 845, SG(0), [0.3, SG(0.44)], SG(0.62)); c.fillRect(250, 833, 810, 12); line(c, 'M262 834 C270 836 280 836 292 836 H1018 C1030 836 1040 836 1048 834', 'rgba(255,236,196,.85)', 2);
    halo(c, 640, 822, 260, 12, '255,250,226', 0.6); c.fillStyle = G(c, 254, 0, 300, 0, SC(0.2), SC(0)); c.fillRect(250, 790, 50, 60); c.fillStyle = G(c, 1056, 0, 1006, 0, SC(0.26), SC(0)); c.fillRect(1006, 790, 52, 60);
  });
}
const DOWN = [429, 656, 884];
/** ผนังครีมอุ่นด้านหลังแม่ค้า + ไฟฝังฝ้าสามดวง */
function backdrop(c) {
  inside(c, pane(), () => {
    c.fillStyle = G(c, 0, 484, 0, 772, '#DDB487', [0.35, '#EDCA9C'], '#F4D8AF'); c.fillRect(310, 436, 690, 374);
    c.fillStyle = rg(c, 655, 640, 420, [0, 'rgba(255,240,206,.6)'], [1, 'rgba(255,240,206,0)']); c.fillRect(310, 436, 690, 374);
    c.fillStyle = G(c, 0, 440, 0, 484, '#B98E68', '#D2AC83'); c.fillRect(310, 436, 690, 48); line(c, 'M310 484 H1000', SG(0.42), 2); line(c, 'M310 486.500 H1000', 'rgba(255,240,206,.6)', 2);
    c.fillStyle = G(c, 0, 771, 0, 806, '#EBCBA0', '#FCE7C6'); c.fillRect(310, 771, 690, 40); line(c, 'M310 771 H1000', SG(0.42), 2);
    for (const x of DOWN) {   // ลำแสงลงผนัง
      c.save(); c.globalCompositeOperation = 'lighter'; halo(c, x, 556, 96, 96, '255,190,90', 0.34); halo(c, x, 520, 64, 48, '255,214,130', 0.4); c.restore();
      halo(c, x, 470, 52, 16, '255,238,180', 0.7); E(c, x, 459.500, 33, 10, '#C98A3E'); E(c, x, 458.500, 32, 9, G(c, x - 32, 0, x + 32, 0, '#F6C772', '#FFE9AE', '#E9AE58')); E(c, x, 459, 26.5, 6.6, G(c, 0, 452, 0, 466, '#FFFFFA', '#FFF0BE'));
    }
    c.fillStyle = G(c, 0, 440, 0, 462, SG(0.4), SG(0)); c.fillRect(310, 436, 690, 28); c.fillStyle = G(c, 316, 0, 344, 0, SG(0.34), SG(0)); c.fillRect(312, 436, 32, 374); c.fillStyle = G(c, 994, 0, 970, 0, SG(0.28), SG(0)); c.fillRect(966, 436, 30, 374);
    c.lineWidth = 6; c.strokeStyle = SG(0.26); c.stroke(pane());
  });
}
const CT = 802;   // ระดับวางของบนเคาน์เตอร์
/** โหลขนมปลา (ค่าขนม) */
function jar(c, x, y) {
  c.save(); c.translate(x, y); E(c, 0, 1, 44, 6, 'rgba(120,64,40,.3)');
  const g = box(-37, -84, 74, 84, [16, 16, 14, 14]); P(c, g, 'rgba(214,232,255,.34)');
  inside(c, g, () => {
    for (const [a, b, col, dk, r] of [[-22, -12, '#FFB9C8', '#E77F9A', 0.3], [2, -11, '#FFE09A', '#E9AE4C', -0.2], [23, -13, '#A9E0CE', '#5FB398', 0.5], [-12, -29, '#FFE09A', '#E9AE4C', 0.7], [13, -30, '#FFB9C8', '#E77F9A', -0.4], [-25, -43, '#A9E0CE', '#5FB398', -0.3], [0, -46, '#C9C2FA', '#8E82DC', 0.2], [24, -45, '#FFE09A', '#E9AE4C', 0.6], [-10, -61, '#FFB9C8', '#E77F9A', -0.2], [14, -61, '#A9E0CE', '#5FB398', 0.3]]) {
      c.save(); c.translate(a, b); c.rotate(r); P(c, 'M9 0 L18 -7 Q16 0 18 7Z', dk); E(c, 0, 0, 12.5, 8.6, G(c, 0, -9, 0, 9, col, dk)); E(c, -3, -3, 5, 2.2, 'rgba(255,255,255,.6)', -0.3); E(c, -7, 0, 1.3, 1.5, '#5A3040'); c.restore();
    }
    c.fillStyle = G(c, -37, 0, 37, 0, 'rgba(255,255,255,.5)', [0.2, 'rgba(255,255,255,.06)'], [0.8, 'rgba(255,255,255,0)'], 'rgba(255,255,255,.3)'); c.fillRect(-37, -84, 74, 84); R(c, -29, -72, 7, 52, 3.5, 'rgba(255,255,255,.55)');
  });
  gold(c, box(-33, -99, 66, 17, 7), -99, -82, { w: 4 }); gold(c, box(-8, -112, 16, 15, 7.5), -112, -97, { w: 3 });
  c.restore();
}
/** เหรียญทองรูปอุ้งเท้า (มองเฉียง) */
const coin = (c, x, y, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); E(c, 0, 4, 25, 8.5, '#B9762C'); E(c, 0, 2, 25, 8.5, '#DD9C44'); E(c, 0, -2, 25, 8.5, G(c, -25, 0, 25, 0, '#FFF0BC', '#F9C96E', '#E9A94E')); E(c, 0, -2, 19, 6, '#E8AA50'); E(c, 0, -1.6, 18, 5.4, '#FBD07C'); E(c, 0, -0.6, 5.4, 2, '#D8963E'); for (const d of [-8, -2.8, 2.8, 8]) E(c, d, -3.4 - (Math.abs(d) < 4 ? 0.9 : 0), 1.9, 1.1, '#D8963E'); c.restore(); };
function coins(c, x, y) {
  E(c, x + 14, y + 1, 58, 6, 'rgba(120,64,40,.3)');
  for (let i = 0; i < 5; i++) coin(c, x + Math.sin(i * 2.1) * 2, y - 8 - i * 9.5); for (let i = 0; i < 3; i++) coin(c, x + 44 + Math.sin(i * 1.7) * 2, y - 7 - i * 9.5, 0.94);
}
/** กล่องของขวัญผูกโบว์ */
function gift(c, x, y) {
  c.save(); c.translate(x, y); E(c, 0, 1, 46, 6, 'rgba(120,64,40,.3)');
  const b = solid(c, box(-37, -56, 74, 56, [2, 2, 7, 7]), ['#FF9DB6', '#F47C9C', '#D95A80'], -56, 0, { w: 4, hi: 0 }); inside(c, b, () => { R(c, -9, -60, 18, 62, 0, G(c, 0, -56, 0, 0, '#FFE4A0', '#EDB25A')); fall(c, -40, -54, 80, 13, 0.32, SG); });
  const l = solid(c, box(-43, -73, 86, 21, 5), ['#FFC1D0', '#FF9AB4', '#EB7597'], -73, -52, { w: 4, hi: 0.8 }); inside(c, l, () => R(c, -10, -76, 20, 28, 0, G(c, 0, -73, 0, -52, '#FFF0BE', '#F4C06A')));
  for (const d of [-1, 1]) { gold(c, `M0 -74 C${d * 8} -92 ${d * 24} -104 ${d * 34} -97 C${d * 42} -90 ${d * 34} -76 ${d * 22} -74 C${d * 14} -72 ${d * 6} -72 0 -74Z`, -102, -72, { w: 3.4 }); P(c, `M${d * 7} -78 C${d * 14} -88 ${d * 24} -94 ${d * 30} -91 C${d * 32} -86 ${d * 24} -80 ${d * 7} -78Z`, SG(0.36)); }
  gold(c, box(-8, -83, 16, 14, 6), -83, -69, { w: 3 }); c.restore();
}
/** กระดิ่งเรียกแม่ค้า */
function bell(c, x, y) {
  c.save(); c.translate(x, y); E(c, 0, 1, 28, 5, 'rgba(120,64,40,.3)'); solid(c, box(-25, -8, 50, 9, 4), ['#4A4A9A', '#2E2E70'], -8, 1, { w: 3, ink: SN }); gold(c, 'M-21 -8 C-21 -26 -12 -34 0 -34 C12 -34 21 -26 21 -8Z', -34, -8, { w: 4 }); E(c, -7, -24, 5, 7, 'rgba(255,255,255,.7)', 0.5); gold(c, box(-4, -42, 8, 9, 4), -42, -33, { w: 2 }); c.restore();
}
/** หน้าเคาน์เตอร์ในช่อง + ของวาง (ทับตัวแม่ค้า) */
function counter(c) {
  inside(c, pane(), () => {
    c.fillStyle = G(c, 0, CT - 40, 0, CT - 9, SG(0), SG(0.16)); c.fillRect(500, CT - 40, 310, 31);
    slab(c);
    const big = (x, k, fn) => { c.save(); c.translate(x, CT); c.scale(k, k); fn(c, 0, 0); c.restore(); };
    big(398, 1.28, jar); big(806, 1.2, bell); big(866, 1.12, coins); big(944, 0.98, gift);
  });
}

// ── โคมทองข้างเสา ───────────────────────────────────────────────
/** โคมทองหนึ่งดวง (0, 0 = ก้นลูกแก้วล่าง ขึ้นไปเป็นลบ) — ใช้กับเสาไฟหน้าซุ้มด้วย (street-lamps.js) */
export function lantern(c) {
  halo(c, 0, -62, 70, 86, '255,190,110', 0.42);
  c.save(); c.translate(2, 6); P(c, 'M0 -118 L30 -98 V-86 L26 -84 L22 -36 L10 -24 L8 -2 H-8 L-10 -24 L-22 -36 L-26 -84 L-30 -86 V-98Z', SN(0.36)); c.restore();
  gold(c, box(-9.5, -134, 19, 19, 9.5), -134, -115, { w: 3 });
  const g = P(c, 'M-28 -90 H28 L23 -36 H-23Z', G(c, 0, -90, 0, -36, '#FFF6D2', '#FFDC92')); inside(c, g, () => { halo(c, 0, -62, 24, 36, '255,255,244', 1); fall(c, -30, -90, 60, 9, 0.3, SG); });
  for (const d of ['M-28 -90 L-23 -36', 'M28 -90 L23 -36', 'M-10.500 -90 L-8.500 -36', 'M10.500 -90 L8.500 -36']) { line(c, d, '#C98438', 5); line(c, d, '#FFD98E', 2); }
  gold(c, 'M-7 -117 H7 C11 -110 20 -105 29 -97 H-29 C-20 -105 -11 -110 -7 -117Z', -117, -97, { w: 3.4 }); line(c, 'M-6 -113 L-11 -99', SG(0.3), 1.8); line(c, 'M6 -113 L11 -99', SG(0.3), 1.8);
  ringG(c, -34, -100, 68, 12, 5, { w: 3 }); gold(c, 'M-18 -31 H18 L9 -20 H-9Z', -31, -20, { w: 2 }); ringG(c, -25, -39, 50, 9.5, 4, { w: 2.6 });
  gold(c, box(-12, -24.5, 24, 24.5, 12), -24.5, 0, { w: 4 }); E(c, -4, -17, 3.6, 3, 'rgba(255,255,244,.85)');
}
const LAMP_X = [253.6, m2(253.6)], LAMP_Y = 612;
const lanterns = (c) => { for (const x of LAMP_X) { c.save(); c.translate(x, LAMP_Y); lantern(c); c.restore(); } };

// ── หลังคาโดม ───────────────────────────────────────────────────
const DOME = [[158, 322], [163, 306], [171, 290], [186, 266], [204, 246], [226, 229], [253, 213], [277, 199]], BAND_LO = [[277, 199], [299, 188], [325, 177.5], [353, 168.5], [398, 158], [451, 146.5], [493, 138.5], [551, 131], [602, 127], [655, 125.5]];
const BAND_HI = [[277, 199], [284, 187], [308, 165.5], [339, 150.5], [381, 138], [437, 125.5], [493, 115.5], [551, 108], [602, 104], [655, 102.5]];
function roof(c) {
  const p = new Path2D(curve(both([...DOME, ...BAND_LO.slice(1, -1), [655, 125.5]])) + ' V360 H158Z');
  P(c, p, G(c, 0, 125, 0, 320, '#34348A', '#30307E', '#272764'));
  inside(c, p, () => {
    twin(c, (g, s) => {
      halo(g, 296, 236, 170, 76, '96,84,196', s > 0 ? 0.62 : 0.46); halo(g, 226, 262, 60, 60, '118,96,214', 0.4);
      g.save(); g.translate(5, 4); line(g, curve(DOME), 'rgba(150,124,236,.85)', 7); g.restore();
      for (const d of ['M316 180 C282 204 250 244 241 296', 'M396 158 C364 178 336 210 326 262', 'M452 146 C428 166 406 200 398 246']) { line(g, d, SN(0.55), 4.4); g.save(); g.translate(3.4, 0.6); line(g, d, 'rgba(132,118,226,.55)', 2.4); g.restore(); }
      g.save(); g.translate(0, 9); line(g, curve(BAND_LO), SN(0.42), 15); g.restore();
    });
    c.fillStyle = G(c, 0, 250, 0, 306, SN(0), SN(0.42)); c.fillRect(150, 250, 1010, 60);
  });
  // แถบทองสันโดม
  const b = gold(c, curve(both(BAND_HI)) + ' ' + curve([...both(BAND_LO)].reverse(), 'L') + 'Z', 102, 199, { w: 4.5, hi: 0.95, lo: 0.4 });
  inside(c, b, () => { twin(c, (g) => { halo(g, 430, 134, 70, 16, '255,252,220', 0.75); g.fillStyle = G(g, 278, 0, 330, 0, SG(0.42), SG(0)); g.fillRect(270, 140, 60, 64); g.fillStyle = G(g, 500, 0, 560, 0, SG(0), SG(0.3)); g.fillRect(500, 100, 60, 40); }); });
}
function cornice(c) {
  twin(c, (g) => {
    // หัวเสา → บัวชั้นล่าง → บัวชั้นบนที่ยื่นออกมา
    ringG(g, 197, 396, 106, 36, 10); fall(g, 200, 398, 100, 12, 0.5, SG);
    const lo = 'M186 356 H660 V398 H304 C262 400 222 407 197 417 C190 413 185.500 409 185.500 401Z', q = solid(g, lo, ['#C98838', '#F8CC7C', '#E0A048'], 350, 412, { w: 4.5, ink: SG, hi: 0, lo: 0.5 });
    inside(g, q, () => { halo(g, 240, 378, 24, 34, '255,250,214', 0.95); halo(g, 240, 378, 80, 40, '255,232,160', 0.4); g.save(); g.translate(0, 5); line(g, 'M187 402 C216 392 262 386 306 386 H660', SG(0.5), 9); g.restore(); line(g, 'M187 403 C216 392 262 387 306 387 H660', 'rgba(255,242,196,.75)', 2.4); fall(g, 180, 340, 480, 26, 0.6, SG); });
    const un = P(g, 'M143 330 H660 V350 H300 C250 352 206 362 184 384 C166 380 143 373 143 357Z', G(g, 0, 335, 0, 384, '#B2752E', '#9A6024')); inside(g, un, () => line(g, 'M184 384 C206 362 250 352 300 350', 'rgba(255,220,150,.4)', 2.4));
    const up = 'M142.500 324 C143 315 150 311 161 308.500 C200 299 240 293 286 292 H660 V335 H290 C240 337 190 347 160 358.500 C150 361.500 142.500 362 142.500 356Z', p = solid(g, up, GOLD, 292, 360, { w: 5, ink: SG, hi: 0, lo: 0.42 });
    inside(g, p, () => {
      halo(g, 241, 322, 26, 40, '255,253,226', 1); halo(g, 241, 322, 96, 46, '255,234,160', 0.5);
      P(g, 'M140 326 C152 318 200 305 288 301.500 H660 V286 H140Z', 'rgba(255,248,214,.5)'); line(g, 'M143 327 C156 318 204 305.500 290 302 H660', '#FFF6D0', 2.6);
      g.fillStyle = G(g, 142, 0, 186, 0, SG(0.34), SG(0)); g.fillRect(140, 290, 50, 80);
      g.save(); g.translate(0, -4); line(g, 'M146 361 C190 344 240 336 290 334.500 H660', 'rgba(255,238,184,.55)', 2); g.restore();
    });
  });
  fall(c, 300, 398, 710, 22, 0.55);
}
function crest(c) {
  twin(c, (g) => {   // ก้านม้วนสองข้าง + ดาวเล็ก
    const d = 'M596 203 C576 191 553 190 532 201 C516 209 502 220.500 486 220.500 C463 220 445 206 452 190'; g.save(); g.translate(0, 6); line(g, d, SN(0.44), 12); g.restore(); line(g, d, '#D9943F', 12.5); g.save(); g.translate(-0.4, -1.4); line(g, d, '#F9CB78', 8.6); g.translate(0, -1.6); line(g, d, 'rgba(255,246,210,.8)', 2.6); g.restore();
    star4(g, 508.5, 175, 21, 24, 5);
  });
  E(c, CX, 167, 79, 74, '#27276A'); c.save(); c.beginPath(); c.arc(CX, 163, 78, 0, TAU); c.fillStyle = rg(c, CX, 150, 88, [0, '#40408E'], [1, '#26265F']); c.fill(); c.restore();
  const r = (l) => l.map(([x, y]) => m2(x) + ' ' + y).join(' ');   // จุดฝั่งขวา = เงากระจกของซ้าย
  const d = 'M613 219 C594 208 581 196 575 187 C563 166 553 134 552 108 C551 84 556 60 566 52 C571 49 577 50 583 53 C600 61 614 71 626 82 C645 75 665 75 684 82 C' + r([[614, 71], [600, 61], [583, 53]]) + ' C' + r([[577, 50], [571, 49], [566, 52]]) + ' C' + r([[556, 60], [551, 84], [552, 108]]) + ' C' + r([[553, 134], [563, 166], [575, 187]]) + ' C' + r([[581, 196], [594, 208], [613, 219]]) + ' C718 203 729 183 729 163 C729 122 696 92 655 92 C614 92 581 122 581 163 C581 183 592 203 613 219Z';
  lift(c, d, 9, 0.4); gold(c, d, 50, 219, { w: 6 });
  twin(c, (g) => { const e = 'M573 134 C568 111 568 87 573 70 C588 76 601 84 613 94 C595 102 581 115 573 134Z'; P(g, e, G(g, 0, 70, 0, 134, '#8A5226', '#C08144')); inside(g, new Path2D(e), () => { g.save(); g.translate(2, 4); line(g, 'M572 130 C567 109 567 86 572 68 C588 74 602 83 614 93', SG(0.55), 7); g.restore(); }); });
  star4(c, CX, 163, 57, 58, 7);
}

// ── ป้ายชื่อ ────────────────────────────────────────────────────
const SIGN = 'แลกของรางวัล';
const signD = (i) => { const v = (y) => 628 - y, l = (x) => x, T = 241 + i;
  const L = (f) => [[350, T], [331, T], [321 + i * 0.7, 253 + i * 0.7], [319.5 + i * 0.8, 271.5 + i * 0.4], [299 + i * 0.9, 273 + i * 0.6], [283.4 + i, 291 + i * 0.2], [283.4 + i, 314]].map(([x, y]) => [f(x), y]);
  const q = (a) => 'C' + a.map(([x, y]) => x + ' ' + y).join(' '), a = L(l), b = a.map(([x, y]) => [x, v(y)]).reverse(), R1 = L(m2), R2 = R1.map(([x, y]) => [x, v(y)]).reverse();
  return 'M350 ' + T + ' ' + q(a.slice(1, 4)) + ' ' + q(a.slice(4, 7)) + ' ' + q(b.slice(1, 4)) + ' ' + q(b.slice(4, 7)) + ' H960 ' + q([...R2].reverse().slice(1, 4)) + ' ' + q([...R2].reverse().slice(4, 7)) + ' ' + q([...R1].reverse().slice(1, 4)) + ' ' + q([...R1].reverse().slice(4, 7)) + 'Z'; };
function sign(c) {
  lift(c, signD(0), 10, 0.42); gold(c, signD(0), 241, 387, { w: 5.5 }); P(c, signD(11), G(c, 0, 252, 0, 376, '#B87530', '#D99A48')); P(c, signD(13.5), G(c, 0, 254, 0, 374, '#FFF6E8', '#FFEBD9')); inside(c, new Path2D(signD(13.5)), () => fall(c, 290, 253, 730, 13, 0.22, SG));
  star4(c, 353, 314, 21, 24, 3); star4(c, m2(353), 314, 21, 24, 3);
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '700 80px Mali, sans-serif'; c.lineJoin = 'round';
  c.save(); c.translate(0, 3.2); c.fillStyle = 'rgba(120,80,110,.32)'; c.fillText(SIGN, 656, 344, 500); c.restore();
  c.fillStyle = c.strokeStyle = G(c, 0, 274, 0, 348, '#3E3E98', '#26266A'); c.lineWidth = 1.6; c.strokeText(SIGN, 656, 344, 500); c.fillText(SIGN, 656, 344, 500);
}

// ── ทั้งหลัง (ภาพนิ่ง) ─────────────────────────────────────────
/** ชิ้นส่วนเรียงจากหลังมาหน้า — world.js ทยอยวาดรอไว้ทีละชิ้นก่อนซุ้มเข้าจอ */
export const EXCHANGE_PARTS = [base, walls, front, columns, frame, slab, roof, cornice, crest, sign, lanterns]
  .map((fn) => (c, p) => { c.save(); place(c, p); c.lineCap = c.lineJoin = 'round'; fn(c, p); c.restore(); });
export function drawExchange(c, p) { for (const part of EXCHANGE_PARTS) part(c, p); }

// ── ของที่ขยับ: ในช่องเคาน์เตอร์ ──────────────────────────────────
const BOX = [314, 438, 682, 370];
export const KEEPER = { x: 655, y: 884, s: 4.7 };   // น้องแม่ค้า: เท้า (พิกเซลแบบ) · ขยาย
const panes = new Map();   // ขนาดพิกเซล → แผ่นในตู้ล่าสุด (บนถนน / ตอนซูม / บนแผนที่)
/** แผ่นในตู้ของเฟรมนี้ (ผนัง → น้อง → เคาน์เตอร์) — เรียกซ้ำในเฟรมเดียวกันได้แผ่นเดิม · still = ภาพบนแผนที่ */
function paneNow(k, t, still) {
  const id = still ? 'map' : 'live';
  let e = panes.get(id);
  if (!e || Math.abs(e.k - k) > 0.002) { const cv = document.createElement('canvas'); cv.width = Math.ceil(BOX[2] * k); cv.height = Math.ceil(BOX[3] * k); panes.set(id, e = { cv, g: cv.getContext('2d'), k, t: NaN }); }
  if (e.t === t) return e.cv;
  const { g, cv } = e; e.t = t;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, -BOX[0] * k, -BOX[1] * k);
  const ns = still ? 'xchI:' : 'xch:';
  cached(g, ns + 'wall', ...BOX, backdrop);
  g.save(); g.clip(pane());
  E(g, KEEPER.x, 700, 170, 150, rg(g, KEEPER.x, 700, 170, [0, 'rgba(150,84,36,.24)'], [1, 'rgba(150,84,36,0)']));   // เงานุ่มบนผนังหลังตัว ให้น้องเด่นจากผนังครีม
  drawKeeperAt(g, 'exchange', KEEPER.x, KEEPER.y, KEEPER.s, t, still);
  g.restore();
  cached(g, ns + 'front', ...BOX, counter);
  return cv;
}
/** ประกายวิบบนดาวทองกับกองเหรียญ [x, y, ขนาด, จังหวะ] */
const TWINKS = [[678, 140, 16, 0], [960, 306, 9, 1.6], [350, 306, 9, 3.1], [506, 168, 9, 4.4], [804, 168, 9, 2.4], [872, 744, 12, 0.8], [668, 932, 9, 5.2], [952, 726, 9, 3.8]];
function twinkle(c, t) {
  for (const [x, y, r, f] of TWINKS) {
    const u = (t * 0.0072 + f) % 6.2; if (u > 1) continue;
    const a = Math.sin(u * Math.PI), s = r * (0.5 + 0.6 * a); c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(u * 0.7);
    P(c, `M0 ${-s} Q${s * 0.14} ${-s * 0.14} ${s} 0 Q${s * 0.14} ${s * 0.14} 0 ${s} Q${-s * 0.14} ${s * 0.14} ${-s} 0 Q${-s * 0.14} ${-s * 0.14} 0 ${-s}Z`, '#FFFFF4'); c.restore();
  }
}
/** tint = ทาม่านแสงเย็น/กลางคืนทับในตู้ (มุมซูม — บนถนนม่านแสงทาทั้งฉากอยู่แล้ว) */
export function drawExchangeLive(c, p, t, still = false, tint = null) {
  c.save(); place(c, p); c.lineCap = c.lineJoin = 'round';
  c.drawImage(paneNow(c.getTransform().a, still ? 0 : t, still), ...BOX);
  if (!still) twinkle(c, t);
  if (tint) { c.clip(pane()); c.scale(1 / K, 1 / K); c.translate(K * OX - p.door, K * OY - GY); tint(c, p.w); }
  c.restore();
}

// ── กลางคืน ────────────────────────────────────────────────────
/** กลางคืน (เรียกหลังม่านแสงใน town-daylight.js): ในช่อง โคม ป้าย สว่างจากข้างใน · a = มืดแค่ไหน 0..1 */
export function drawExchangeNight(c, p, a, t) {
  c.save(); place(c, p); c.lineCap = c.lineJoin = 'round';
  c.globalAlpha = Math.min(1, 0.88 * a); c.drawImage(paneNow(c.getTransform().a, t, false), ...BOX);
  c.globalAlpha = 0.5 * a; cached(c, 'xch:slab', 250, 790, 810, 66, slab);
  c.globalAlpha = 0.62 * a; cached(c, 'xch:sign', 280, 238, 750, 166, sign);
  c.globalAlpha = a; cached(c, 'xch:lampL', LAMP_X[0] - 72, LAMP_Y - 150, 144, 176, (g) => { g.translate(LAMP_X[0], LAMP_Y); lantern(g); }); cached(c, 'xch:lampR', LAMP_X[1] - 72, LAMP_Y - 150, 144, 176, (g) => { g.translate(LAMP_X[1], LAMP_Y); lantern(g); });
  c.globalAlpha = 0.9 * a; twinkle(c, t);
  c.restore();
}
/** โคมสองดวงในพิกัดเมือง (แสงขอบตัวน้อง — town-daylight.js) */
export const exchangeLamps = (p) => LAMP_X.map((x) => ({ x: p.door + (x - OX) * K, y: GY + (LAMP_Y - 62 - OY) * K }));
/** ดวงแสงของซุ้ม (glow = ตัวช่วยใน town-daylight.js) · a × s = แสงฟุ้งในอากาศ / บนพื้น */
export function exchangeGlows(p, a, s, glow, amber, pearl) {
  const at = (x, y, w, h, col, al) => glow(p.door + (x - OX) * K, GY + (y - OY) * K, w, h, col, al);
  for (const x of DOWN) { at(x, 470, 34, 24, amber, 0.5 * a * s); at(x, 460, 11, 4, pearl, 0.8 * a); }
  at(655, 850, 130, 20, amber, 0.55 * a * s); at(655, 1168, 150, 20, amber, 0.62 * a * s); at(655, 640, 130, 70, amber, 0.3 * a * s);
  for (const x of LAMP_X) { at(x, LAMP_Y - 62, 40, 44, amber, 0.8 * a * s); at(x, LAMP_Y - 62, 9, 13, pearl, 0.9 * a); }
  at(655, 314, 130, 34, amber, 0.2 * a * s); at(655, 163, 34, 30, amber, 0.4 * a * s);
}
