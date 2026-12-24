// src/town/grove/props.js
// ─────────────────────────────────────────────────────────────
// ของในป่าหิ่งห้อย: ม้านั่งไม้หูแมว · โคมทองกับดาวห้อยกิ่ง · เนินหญ้า เห็ดชมพู/ม่วง (ผู้ใช้ 25 ธ.ค. 2026)
// ม้านั่ง = พิกเซลของภาพแบบขยาย (กลาง x 805 · พื้น y 955) ย่อด้วย GROVE.bk · ที่เหลือ = พิกเซลของภาพแบบเดิม
// ─────────────────────────────────────────────────────────────
import { TAU, G, P, E, R, inside } from '../cafe/parts.js';
import { solid, box } from '../town-upgrade.js';
import { blob, feather } from '../sala-bridge.js';

const OAK = ['#FFE6A8', '#F9C871', '#E9A54A', '#C27A30'], OAKD = ['#E9B561', '#CF9142', '#A96A2C'], GOLD = ['#FFF3B4', '#FFD364', '#E09A35'];
const nut = (a) => `rgba(112,52,18,${a})`, amber = (a) => `rgba(170,92,20,${a})`;
const CX = 805, flip = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${2 * CX - x} ${y}`);   // กลับซ้ายขวา (พาธมีแต่คู่ x y)
const both = (d, fn) => { fn(d, 1); fn(flip(d), -1); };

// ── ม้านั่ง ─────────────────────────────────────────────────────
/** ไม้ดัดกลม: เส้น d หนา w ไล่แสงบนซ้าย → เงาล่างขวา */
function rod(c, d, w) {
  c.save(); c.lineCap = c.lineJoin = 'round';
  for (const [col, k, o] of [['#A5642A', 1, 0], [OAK[3], 0.94, 0.02], [OAK[2], 0.8, 0.07], [OAK[1], 0.56, 0.14], [OAK[0], 0.22, 0.2]]) { c.save(); c.translate(-w * o * 0.8, -w * o); P(c, d, null, col, w * k); c.restore(); }
  c.restore();
}
const grain = (c, p, lines, a = 0.3) => inside(c, p, () => { for (const d of lines) { P(c, d, null, nut(a), 3); c.save(); c.translate(0, 3); P(c, d, null, 'rgba(255,240,196,.34)', 2.4); c.restore(); } });
export function benchArt(c) {
  c.lineCap = c.lineJoin = 'round';
  blob(c, CX, 950, 760, 26, (a) => `rgba(70,44,96,${a})`, 0.34);
  // ขาหลัง + ค้ำโค้งใต้ที่นั่ง
  both('M262 730 L318 730 L318 884 Q318 918 284 918 Q250 918 250 884 L250 800Z', (d) => solid(c, d, OAKD, 730, 918, { w: 10, ink: nut }));
  both('M270 846 C300 784 392 748 520 744', (d) => rod(c, d, 32));
  // พนัก: เสาแขนด้านหลัง → ซี่ → คานโค้ง
  both('M316 392 C352 432 366 480 372 548', (d) => rod(c, d, 40));
  for (let i = -6; i <= 6; i++) {
    const xt = CX + i * 75, xb = CX + i * 71.5, yt = 192 + i * i * 3.3, w = 21;
    const p = solid(c, `M${xt - w} ${yt} H${xt + w} L${xb + w} 552 H${xb - w}Z`, [OAK[1], OAK[2], '#D08A3A'], yt, 552, { across: [xb - w - 4, xb + w + 6], hi: 0, lo: 0, ink: nut });
    grain(c, p, [`M${xt - 6} ${yt + 40} C${xt + 4} ${yt + 120} ${xb - 8} 440 ${xb - 2} 540`, `M${xt + 9} ${yt + 30} C${xt + 5} ${yt + 90} ${xb + 13} 400 ${xb + 8} 500`], 0.2);
    inside(c, p, () => { c.fillStyle = G(c, 0, yt + 14, 0, yt + 74, nut(0.4), nut(0)); c.fillRect(xt - 30, yt, 70, 90); c.fillStyle = G(c, 0, 500, 0, 552, nut(0), nut(0.3)); c.fillRect(xb - 30, 500, 70, 60); R(c, xt - w + 3, yt, 6, 360, 3, 'rgba(255,246,206,.5)'); });
  }
  // หูแมว + ดาว (หลังคาน)
  both('M640 196 C632 140 636 80 652 54 Q660 42 674 50 C708 68 736 92 760 122 L748 196Z', (d, s) => { solid(c, d, OAK.slice(0, 3), 46, 190, { w: 12, ink: nut }); P(c, s > 0 ? 'M664 176 C658 138 660 106 668 84 C694 98 716 114 734 134 C708 146 684 160 664 176Z' : flip('M664 176 C658 138 660 106 668 84 C694 98 716 114 734 134 C708 146 684 160 664 176Z'), G(c, 0, 84, 0, 176, '#F0A48E', '#D07E68')); });
  solid(c, 'M656 200 C690 130 744 100 805 100 C866 100 920 130 954 200Z', OAK.slice(0, 3), 100, 196, { w: 12, ink: nut });
  // เถาม้วนสองข้าง
  both('M352 252 C356 218 304 210 288 246 C274 286 308 312 360 302 C448 284 468 206 520 158 C552 130 594 146 592 178 C590 200 562 202 562 182', (d) => rod(c, d, 27)); both('M376 224 C388 246 424 246 452 222', (d) => rod(c, d, 23));
  rod(c, 'M262 378 C430 262 614 196 805 196 C996 196 1180 262 1348 378', 48);
  P(c, 'M300 344 C450 248 620 184 805 184 C900 184 990 200 1070 226', null, 'rgba(255,250,222,.55)', 5);
  starArt(c, CX, 128, 46, 0);
  // ท้าวแขนด้านใน → ที่นั่ง
  both('M158 404 C196 372 262 372 300 404 C332 434 330 500 326 600 L246 606 C258 520 262 436 158 404Z', (d) => { const p = solid(c, d, OAKD, 376, 600, { w: 12, ink: nut }); inside(c, p, () => { c.fillStyle = G(c, 0, 440, 0, 610, nut(0), nut(0.3)); c.fillRect(100, 430, 1420, 190); }); });
  both('M150 412 C190 366 262 352 312 380 L300 408 C256 392 206 398 176 420Z', (d) => solid(c, d, OAK.slice(0, 3), 358, 416, { w: 9, ink: nut }));
  const seat = P(c, 'M346 546 H1264 L1368 640 H242Z', G(c, 0, 546, 0, 640, '#D08E3E', '#F2B658', '#FFD98C'));
  inside(c, seat, () => {
    [[546, 567, 0.55], [567, 588, 0.72], [588, 612, 0.86], [612, 640, 1]].forEach(([a, b, k]) => { c.globalAlpha = k; R(c, 200, a + 2, 1220, (b - a) * 0.42, 2, 'rgba(255,241,190,.75)'); c.globalAlpha = 1; R(c, 200, b - 4, 1220, 4.4, 1, nut(0.52)); });
    c.fillStyle = G(c, 0, 546, 0, 584, nut(0.42), nut(0)); c.fillRect(200, 546, 1220, 40);
    for (let i = 0; i < 14; i++) P(c, `M${300 + i * 76} ${620 + (i % 3) * 5} Q${340 + i * 76} ${616 + (i % 3) * 5} ${384 + i * 76} ${621 + (i % 3) * 5}`, null, nut(0.2), 2.6);
  });
  solid(c, box(240, 634, 1130, 28, [2, 2, 7, 7]), ['#FFDF98', '#EEAE50', '#C98236'], 634, 662, { w: 6, ink: nut });
  const apron = solid(c, box(232, 662, 1146, 72, 6), ['#E9A64C', '#F2B75E', '#D28E3C'], 662, 734, { w: 9, ink: nut });
  grain(c, apron, ['M330 706 C480 690 600 716 760 700 C900 688 1040 716 1240 698', 'M420 722 C560 712 700 726 900 716', 'M620 684 C700 678 820 690 960 682'], 0.24); inside(c, apron, () => { c.fillStyle = G(c, 0, 662, 0, 690, nut(0.46), nut(0)); c.fillRect(220, 660, 1170, 32); });
  for (const s of [-1, 1]) { E(c, CX + s * 520, 700, 19, 19, nut(0.4)); const g = c.createRadialGradient(CX + s * 520 - 5, 690, 1, CX + s * 520, 697, 17); g.addColorStop(0, '#FFFBDC'); g.addColorStop(0.5, '#FFD45E'); g.addColorStop(1, '#C98426'); E(c, CX + s * 520, 697, 16, 16, g); }
  // ขาหน้า + ท้าวแขนม้วน
  both('M126 410 C204 402 254 440 254 520 C254 600 228 640 232 700 C236 760 264 800 264 862 C264 924 226 955 166 953 C122 950 108 914 120 890 C132 866 166 862 184 880 C188 840 174 792 158 750 C138 700 150 640 172 590 C184 560 190 540 188 520 C186 570 146 572 116 566 C72 558 50 520 54 482 C58 438 90 412 126 410Z', (d, s) => {
    const p = solid(c, d, [OAK[0], OAK[1], [0.42, OAK[2]], [0.72, OAK[1]], OAK[2]], 408, 955, { w: 16, ink: nut, sh: 0 }), at = (q) => (s > 0 ? q : flip(q));
    inside(c, p, () => {
      const x0 = s > 0 ? 140 : 1470, x1 = s > 0 ? 268 : 1342; c.fillStyle = G(c, x0, 0, x1, 0, 'rgba(255,240,190,.34)', [0.4, 'rgba(255,240,190,0)'], [0.56, nut(0)], nut(0.34)); c.fillRect(Math.min(x0, x1), 560, 130, 330);
      for (const q of ['M196 600 C172 660 178 716 200 780 C216 826 224 860 214 900', 'M222 560 C206 640 196 690 214 760', 'M176 640 C166 690 178 730 190 770']) { P(c, at(q), null, nut(0.24), 4); }
      // ก้นหอยของแขนกับเท้า: ร่องเงา + สันแสง
      for (const [q, w] of [['M190 520 C196 456 128 432 100 474 C82 508 116 540 142 520 C158 506 144 484 126 492', 9], ['M184 886 C176 868 148 874 150 898 C154 914 170 910 168 898', 7]]) { P(c, at(q), null, nut(0.55), w); c.save(); c.translate(-4, -6); P(c, at(q), null, 'rgba(255,246,206,.55)', w * 0.6); c.restore(); }
      P(c, at('M86 446 C112 424 166 420 204 446'), null, 'rgba(255,253,232,.7)', 9);
    });
  });
}

// ── ดาวทอง ──────────────────────────────────────────────────────
function starPath(r, k = 0.52, a0 = -Math.PI / 2) { const p = new Path2D(); for (let i = 0; i < 10; i++) { const a = a0 + (i * Math.PI) / 5, q = i % 2 ? r * k : r; p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } p.closePath(); return p; }
/** lit = 0 ทองทึบ (บนม้านั่ง) · 1 = กระดาษไขเรืองแสง (ห้อยกิ่ง) */
export function starArt(c, x, y, r, lit = 1) {
  c.save(); c.translate(x, y); c.lineJoin = 'round';
  const a = starPath(r * 0.86), b = starPath(r * 0.66); c.fillStyle = c.strokeStyle = nut(0.36); c.lineWidth = r * 0.24; c.save(); c.translate(0, r * 0.08); c.fill(a); c.stroke(a); c.restore();
  c.fillStyle = c.strokeStyle = G(c, -r * 0.4, -r, r * 0.4, r, ...GOLD); c.fill(a); c.stroke(a);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 0.84); (lit ? ['#FFFFF6', '#FFF6BE', '#FFD868'] : ['#FFF6C8', '#FFDE84', '#F6B94C']).forEach((q, i) => g.addColorStop(i * 0.5, q)); c.fillStyle = c.strokeStyle = g; c.lineWidth = r * 0.16; c.fill(b); c.stroke(b);
  for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + (i * TAU) / 5, u = t + Math.PI / 5; P(c, `M0 0 L${Math.cos(t) * r * 0.76} ${Math.sin(t) * r * 0.76} L${Math.cos(u) * r * 0.36} ${Math.sin(u) * r * 0.36}Z`, 'rgba(240,160,40,.2)'); }
  P(c, `M${-r * 0.5} ${-r * 0.2} L${-r * 0.16} ${-r * 0.26} L${-r * 0.02} ${-r * 0.6}`, null, 'rgba(255,255,250,.8)', r * 0.07);
  c.restore();
}

// ── โคมหยดน้ำทอง · 0,0 = ห่วงบน ────────────────────────────────────
const BULB = 'M-17 28 C-27 42 -20 62 -7 74 H7 C20 62 27 42 17 28Z';
function lampArt(c, y) {
  c.save(); c.translate(0, y);
  P(c, 'M-5 70 H5 L3.6 80 Q0 84 -3.6 80Z', G(c, 0, 70, 0, 82, ...GOLD));
  const g = c.createRadialGradient(0, 47, 2, 0, 49, 27); g.addColorStop(0, '#FFFFF8'); g.addColorStop(0.42, '#FFF6C6'); g.addColorStop(0.8, '#FFDD7E'); g.addColorStop(1, '#F0AE42');
  P(c, BULB, null, amber(0.6), 3.4); const p = P(c, BULB, g);
  inside(c, p, () => { for (const s of [-1, 1]) P(c, `M${s * 7} 26 C${s * 12} 44 ${s * 9} 62 ${s * 2} 76`, null, 'rgba(222,150,44,.5)', 2.4); P(c, 'M-14 34 C-19 44 -16 54 -11 62', null, 'rgba(255,255,255,.9)', 3); });
  solid(c, 'M-19 27 C-19 14 -10 5 0 5 C10 5 19 14 19 27Z', ['#F6C878', '#D99441', '#B06C2C'], 5, 27, { w: 4, ink: nut }); solid(c, box(-21, 23, 42, 7, 3.4), GOLD, 23, 30, { w: 2, ink: amber }); for (let i = -2; i <= 2; i++) E(c, i * 8.4, 26.2, 2, 2, '#FFF8D2');
  E(c, 0, 1, 5, 5, GOLD[2]); E(c, -0.8, 0, 3.6, 3.6, GOLD[0]);
  c.restore();
}
/** ของห้อยทั้งเส้น: 0,0 = จุดเกาะกิ่ง (โซ่ทอง + โคมหรือดาว) */
export function hangArt(c, h) {
  const end = h.L; P(c, `M0 -4 V${end}`, null, '#A9682A', 4); P(c, `M-0.6 -4 V${end}`, null, '#FFD97E', 2); for (let y = 4; y < end - 2; y += 7) E(c, 0, y, 2.9, 2.5, '#F2B84C');
  P(c, 'M-5 -1 Q-6 -9 1 -9 Q7 -8 5 -1', null, '#E3A244', 3.4);
  if (h.kind === 'lamp') lampArt(c, end); else { starArt(c, 0, end + h.r * 0.92, h.r); E(c, 0, end - 2, 4.4, 4.4, GOLD[2]); E(c, -0.7, end - 2.8, 3, 3, GOLD[0]); }
}
export const hangBox = (h) => (h.kind === 'lamp' ? [-30, -14, 60, h.L + 100] : [-h.r * 1.15, -14, h.r * 2.3, h.L + h.r * 2.2 + 14]);
/** กลางดวงไฟ (ห่างจากจุดเกาะ) */
export const hangGlow = (h) => h.L + (h.kind === 'lamp' ? 48 : h.r * 0.95);

// ── เนินหญ้า เห็ด ────────────────────────────────────────────────
function tuft(c, x, y, s, n = 5, warm = 0) {
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1, L = s * (1 - Math.abs(u) * 0.36), dx = u * s * 0.72, w = s * 0.13;
    const p = P(c, `M${x + u * w * 1.6 - w} ${y} C${x + u * w * 2 - w} ${y - L * 0.5} ${x + dx * 0.7} ${y - L * 0.86} ${x + dx} ${y - L} C${x + dx * 0.86 + w} ${y - L * 0.6} ${x + u * w * 2 + w} ${y - L * 0.36} ${x + u * w * 1.6 + w} ${y}Z`, G(c, 0, y - L, 0, y, warm ? '#D3E896' : '#B4E3A0', '#7FC088', '#4F9A78'));
    inside(c, p, () => P(c, `M${x + u * w * 1.6 - w * 0.3} ${y} C${x + u * w * 2} ${y - L * 0.5} ${x + dx * 0.7} ${y - L * 0.8} ${x + dx} ${y - L}`, null, 'rgba(248,255,220,.55)', w * 0.4));
  }
}
function shroom(c, x, y, r, q, dots) {
  blob(c, x, y, r * 0.8, r * 0.18, (a) => `rgba(40,50,60,${a})`, 0.4);
  solid(c, `M${x - r * 0.26} ${y - r * 0.9} C${x - r * 0.22} ${y - r * 0.4} ${x - r * 0.4} ${y - r * 0.1} ${x - r * 0.3} ${y} Q${x} ${y + r * 0.1} ${x + r * 0.3} ${y} C${x + r * 0.4} ${y - r * 0.1} ${x + r * 0.22} ${y - r * 0.4} ${x + r * 0.26} ${y - r * 0.9}Z`, ['#EBD0C4', '#FFF6EA', '#F0DACB'], y - r, y, { w: 5, ink: nut });
  const p = solid(c, `M${x - r} ${y - r * 0.86} C${x - r * 0.98} ${y - r * 1.6} ${x - r * 0.5} ${y - r * 1.96} ${x} ${y - r * 1.96} C${x + r * 0.5} ${y - r * 1.96} ${x + r * 0.98} ${y - r * 1.6} ${x + r} ${y - r * 0.86} Q${x + r * 0.94} ${y - r * 0.62} ${x} ${y - r * 0.6} Q${x - r * 0.94} ${y - r * 0.62} ${x - r} ${y - r * 0.86}Z`, q, y - r * 1.96, y - r * 0.6, { w: r * 0.2, ink: (a) => `rgba(104,28,84,${a})` });
  inside(c, p, () => { for (const [a, b, s] of dots) { E(c, x + a * r, y + b * r + r * 0.03, r * s, r * s * 0.88, 'rgba(120,40,100,.2)'); E(c, x + a * r, y + b * r, r * s, r * s * 0.88, '#FFF8F4'); } E(c, x - r * 0.42, y - r * 1.62, r * 0.3, r * 0.13, 'rgba(255,255,255,.55)', -0.5); });
}
function bloom(c, x, y, r, col) { for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; E(c, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.55, r * 0.5, r * 0.44, col, a); } E(c, x, y, r * 0.34, r * 0.32, '#FFD66E'); }
/** เนินหญ้าโคนต้น · x0–x1 = ปลายเนิน (หน้าโคนต้น) */
export function groundArt(c, T) {
  const L = T.id === 'L', x0 = L ? 112 : 1227, x1 = L ? 508 : 1638, mx = (x0 + x1) / 2, at = (v) => v + (L ? 0 : 1113);
  const p = P(c, `M${x0} 851 C${x0 + 30} 838 ${x0 + 90} 836 ${mx} 836 C${x1 - 90} 836 ${x1 - 30} 838 ${x1} 851 Q${mx} 859 ${x0} 851Z`, G(c, 0, 835, 0, 856, '#B7DE96', '#8CC48A', '#66A682')); inside(c, p, () => feather(c, `M${x0} 851 C${x0 + 30} 838 ${x0 + 90} 836 ${mx} 836 C${x1 - 90} 836 ${x1 - 30} 838 ${x1} 851`, (a) => `rgba(250,255,214,${a})`, 0.5, 8, 4));
  for (const [x, s, n, w] of [[142, 36, 5, 1], [180, 44, 5, 0], [398, 72, 6, 0], [440, 30, 4, 1], [470, 44, 5, 1], [262, 20, 4, 0], [322, 26, 5, 1], [364, 20, 4, 0]]) tuft(c, at(x), 846, s, n, w);
  shroom(c, at(228), 840, 37, ['#FFB4CC', '#F57FA8', '#DA5688'], [[-0.46, -1.24, 0.17], [0.08, -1.02, 0.2], [0.46, -1.36, 0.17], [-0.06, -1.66, 0.12]]);
  shroom(c, at(276), 845, 27, ['#DCC6FF', '#B195F2', '#8E6FD8'], [[-0.4, -1.16, 0.17], [0.4, -1.12, 0.19], [0.02, -1.6, 0.13]]);
  for (const [x, y, r, col] of [[456, 812, 9, '#FFB9DA'], [468, 818, 8, '#FFE3F2'], [154, 818, 8, '#E3C8FF'], [348, 826, 7, '#FFF4C8'], [494, 834, 7, '#D9C2FF']]) bloom(c, at(x), y, r, col);
}
export const groundBox = (T) => (T.id === 'L' ? [104, 758, 412, 104] : [1219, 758, 427, 104]);
