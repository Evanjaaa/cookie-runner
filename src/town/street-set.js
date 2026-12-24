// src/town/street-set.js
// ─────────────────────────────────────────────────────────────
// ของริมถนนชุดพาสเทล (ผู้ใช้ 25 ธ.ค. 2026 — ไฟล์ "โคมไฟ ซุ้มดอกไม้ และตู้จดหมายแมว")
//   โคมหูแมวลาเวนเดอร์ = เสาไฟทุกต้นที่ไม่ได้อยู่ในโซนร้าน · ซุ้มดอกไม้ = ประตูเข้าสวนดอกไม้ในฝัน · ตู้จดหมายหน้าแมวชมพู
// พิกัดในไฟล์ = พิกเซลของภาพแบบ (1774 × 887 · พื้น y 864) ย่อด้วย LAMP_K / ARCH.k / MAIL_K · จุด 0,0 ตอนวาด = กลางฐานที่พื้น
// ไม่มีเส้นขอบตัด ใช้แสงเงาไล่นุ่ม
// ─────────────────────────────────────────────────────────────
import { G, P, E, R, inside } from './cafe/parts.js';
import { solid, box } from './town-upgrade.js';
import { blob } from './sala-bridge.js';
import { flower, leaf } from './grove/trees.js';
import { ARCH, MAIL_K } from './layout.js';

const PALE = ['#F3E4FD', '#D9BDF0', '#B794DB'], PALED = ['#E6D0F7', '#C6A5E4', '#A27CCB'], GOLD = ['#FFF1B4', '#FBD06C', '#DE9C42'], CREAM = ['#FFFCF3', '#FFF1D8', '#EED3B0'], PINK = ['#FFC9DC', '#FB9BBC', '#E57A9F'];
const IP = (a) => `rgba(92,48,132,${a})`, IG = (a) => `rgba(146,84,22,${a})`, IC = (a) => `rgba(146,92,58,${a})`, IK = (a) => `rgba(158,40,92,${a})`;
const shine = (c, x, y, w, h, a = 0.7) => R(c, x, y, w, h, h / 2, `rgba(255,255,255,${a})`);
/** แผ่น/วงแหวนกลมมน + จุดแสงซ้าย */
const ring = (c, x, y, w, h, r, q, ink, k = 1) => { const p = solid(c, box(x, y, w, h, r), q, y, y + h, { w: Math.min(9, h * 0.36), ink, sh: 2 }); inside(c, p, () => { c.fillStyle = G(c, x, 0, x + w, 0, ink(0), [0.62, ink(0)], ink(0.2 * k)); c.fillRect(x, y, w, h); }); shine(c, x + w * 0.12, y + h * 0.2, w * 0.38, Math.max(2.6, h * 0.14), 0.62); return p; };
/** เสากลม: สว่างค่อนซ้าย มืดขวา */
const tube = (c, x, y, w, h, q, ink) => { const p = P(c, box(x, y, w, h), G(c, x, 0, x + w, 0, q[1], [0.28, q[0]], [0.6, q[1]], q[2])); inside(c, p, () => { c.fillStyle = G(c, 0, y, 0, y + Math.min(46, h * 0.2), ink(0.34), ink(0)); c.fillRect(x, y, w, h); }); return p; };
/** ป้ายมุมเว้า (ฐานเสา) */
const plate = (x, y, w, h, n, dx = 0) => `M${x + n + dx} ${y} L${x + w - n - dx} ${y} Q${x + w - n - dx} ${y + n} ${x + w - dx} ${y + n} L${x + w} ${y + h - n} Q${x + w - n} ${y + h - n} ${x + w - n} ${y + h} L${x + n} ${y + h} Q${x + n} ${y + h - n} ${x} ${y + h - n} L${x + dx} ${y + n} Q${x + n + dx} ${y + n} ${x + n + dx} ${y}Z`;
const shadow = (c, x, y, rx) => blob(c, x, y, rx, 9, (a) => `rgba(70,40,110,${a})`, 0.4);

// ── โคมหูแมวลาเวนเดอร์ ────────────────────────────────────────────
export const LAMP_K = 0.185;
const GLASS = 'M190 219 H327 L307 306 H210Z', PANES = [[[190, 219], [221, 219], [235, 306], [210, 306]], [[230, 216], [287, 216], [275, 306], [242, 306]], [[296, 219], [327, 219], [307, 306], [283, 306]]];
const pane = (q) => `M${q.map((p) => p.join(' ')).join(' L')}Z`, EAR = 'M189 194 C187 174 189 150 194 138 Q199 128 208 131 C220 136 232 148 240 162 L214 190Z', EAR_IN = 'M199 184 C198 168 200 156 204 147 C213 152 219 160 224 168Z';
const mir = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${518 - x} ${y}`);
/** กระจกโคม: a = ความสว่าง (กลางวัน 0 → กลางคืน 1) */
function glass(c, lit) {
  for (const q of PANES) P(c, pane(q), G(c, 0, 216, 0, 306, ...(lit ? ['#FFEDA8', '#FFF6CE', '#FFD983'] : ['#FFE7B0', '#FFF5D4', '#FFE0A0'])));
  const g = c.createRadialGradient(259, 262, 2, 259, 262, 40); g.addColorStop(0, 'rgba(255,255,246,1)'); g.addColorStop(0.4, 'rgba(255,253,226,.86)'); g.addColorStop(1, 'rgba(255,250,214,0)'); inside(c, new Path2D(GLASS), () => { c.fillStyle = g; c.fillRect(180, 210, 160, 100); });
  P(c, 'M200 226 L216 296', null, 'rgba(255,255,255,.6)', 4); P(c, 'M240 224 L247 286', null, 'rgba(255,255,255,.7)', 4.4);
}
export function drawPaleLamp(c) {
  c.save(); c.scale(LAMP_K, LAMP_K); c.translate(-259, -864); c.lineCap = c.lineJoin = 'round';
  shadow(c, 259, 862, 92);
  // ฐานขั้น → ตัวฐานคอด + ป้ายครีมกรอบทอง
  ring(c, 192, 838, 136, 26, 6, PALE, IP); ring(c, 204, 826, 111, 15, 6, PALE, IP);
  const b = solid(c, 'M223 768 L296 768 C298 796 303 812 312 829 L207 829 C216 812 221 796 223 768Z', PALED, 768, 829, { w: 7, ink: IP }); inside(c, b, () => { c.fillStyle = G(c, 205, 0, 314, 0, 'rgba(255,255,255,.28)', [0.34, 'rgba(255,255,255,0)'], [0.62, IP(0)], IP(0.24)); c.fillRect(200, 766, 120, 66); c.fillStyle = G(c, 0, 768, 0, 784, IP(0.34), IP(0)); c.fillRect(200, 766, 120, 20); });
  solid(c, plate(228, 778, 62, 48, 9, 5), GOLD, 778, 826, { w: 3, ink: IG }); solid(c, plate(234, 784, 50, 36, 8, 4), ['#FFE9C4', '#FFF6E0', '#FFEFD2'], 784, 820, { w: 3, ink: IG, hi: 0 });
  ring(c, 216, 751, 87, 22, 10, PALE, IP); solid(c, 'M238 736 L281 736 C283 744 286 748 290 754 L229 754 C233 748 236 744 238 736Z', PALED, 736, 754, { w: 4, ink: IP });
  // เสา + ปลอกทอง/ครีม → คอโคม
  tube(c, 242, 396, 34, 326, PALE, IP); shine(c, 249, 420, 4, 270, 0.4);
  ring(c, 231, 719, 57, 19, 9, GOLD, IG); ring(c, 237, 385, 44, 13, 6, GOLD, IG);
  solid(c, 'M228 319 L290 319 C288 330 282 336 281 348 L278 366 L240 366 L237 348 C236 336 230 330 228 319Z', PALE, 319, 366, { across: [230, 288], hi: 0, lo: 0, ink: IP }); c.fillStyle = G(c, 0, 319, 0, 338, IP(0.36), IP(0)); c.fillRect(233, 319, 52, 18);
  ring(c, 232, 362, 54, 25, 12, CREAM, IC);
  // ตัวโคม: กระจก → เสาทอง → ขอบล่าง
  P(c, 'M184 216 L334 216 L311 310 L207 310Z', G(c, 184, 0, 334, 0, GOLD[1], [0.24, GOLD[0]], [0.6, GOLD[1]], GOLD[2])); glass(c, 0);
  inside(c, new Path2D('M184 216 L334 216 L311 310 L207 310Z'), () => { c.fillStyle = G(c, 0, 216, 0, 238, IG(0.42), IG(0)); c.fillRect(180, 214, 160, 26); });
  for (const d of ['M225 218 L238 306', 'M293 218 L280 306']) { c.save(); c.translate(2, 0); P(c, d, null, IG(0.24), 3); c.restore(); }
  ring(c, 206, 304, 106, 17, 8, GOLD, IG);
  // หู → โดมหกเหลี่ยม → ขอบทอง → จุกทอง
  for (const f of [(d) => d, mir]) { solid(c, f(EAR), PALE, 130, 192, { w: 7, ink: IP }); P(c, f(EAR_IN), G(c, 0, 147, 0, 184, '#FFF4DA', '#FFDFB4')); }
  const DOME = 'M177 210 C180 201 186 197 192 189 C208 170 232 157 259 157 C286 157 310 170 326 189 C332 197 338 201 341 210 L300 204 L218 204Z', m = solid(c, DOME, PALE, 157, 210, { w: 7, ink: IP });
  inside(c, m, () => { P(c, 'M174 214 L220 204 C224 184 234 166 248 156 L170 150Z', IP(0.1)); P(c, 'M344 214 L298 204 C294 184 284 166 270 156 L350 150Z', IP(0.2)); for (const [d, o] of [['M220 204 C224 184 234 166 248 156', 2.4], ['M298 204 C294 184 284 166 270 156', 2.4]]) { P(c, d, null, IP(0.34), 2.4); c.save(); c.translate(o, 0); P(c, d, null, 'rgba(255,255,255,.5)', 2); c.restore(); } });
  P(c, 'M232 176 C238 170 246 167 254 166', null, 'rgba(255,255,255,.85)', 5);
  solid(c, 'M182 207 L218 200 L300 200 L336 207 Q344 209 344 215 Q343 223 334 221 L299 215 L219 215 L184 221 Q175 223 174 215 Q174 209 182 207Z', GOLD, 200, 222, { w: 5, ink: IG, sh: 2.5 }); R(c, 226, 203, 60, 3.6, 1.8, 'rgba(255,255,248,.85)');
  ring(c, 246, 149, 26, 10, 4, GOLD, IG); R(c, 254, 139, 10, 12, 2, GOLD[1]); const g = c.createRadialGradient(255, 125, 1, 259, 129, 13); g.addColorStop(0, '#FFFCE0'); g.addColorStop(0.42, GOLD[1]); g.addColorStop(1, GOLD[2]); E(c, 259, 129, 12.4, 12.4, g);
  c.restore();
}
/** กระจกสว่างตอนกลางคืน (ทับหลังม่านมืด · litLamp ใน street-lamps.js) */
export function paleLit(c) { c.save(); c.scale(LAMP_K, LAMP_K); c.translate(-259, -864); c.lineCap = 'round'; glass(c, 1); c.restore(); }

// ── ดอกไม้ของซุ้ม ─────────────────────────────────────────────────
const ROSE = ['#FFD3E2', '#FF9DBF', '#E8709B'], IVORY = ['#FFFFFB', '#FFF8E4', '#F3DDB4'], BLUSH = ['#FFEDE8', '#FFCFCB', '#EFA3A4'];
/** พวงไฮเดรนเยียม่วง */
function hydrangea(c, x, y, r) {
  blob(c, x + 1, y + r * 0.22, r * 1.14, r * 1.08, IP, 0.42);
  const L = []; for (const [n, d, s] of [[10, 0.74, 0.34], [6, 0.4, 0.36], [1, 0, 0.36]]) for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + d * 2; L.push([x + Math.cos(a) * r * d, y + Math.sin(a) * r * d * 0.94, r * s, d]); }
  for (const [a, b, s, d] of L) {
    blob(c, a + 0.6, b + s * 0.4, s * 1.14, s * 1.06, IP, 0.42); const t = (b - y) / r, g = c.createRadialGradient(a - s * 0.3, b - s * 0.42, s * 0.08, a, b, s * 1.04);
    g.addColorStop(0, t < 0.2 ? '#F4E4FF' : '#E2C8FC'); g.addColorStop(0.5, t < 0.2 ? '#D6B4F8' : '#C29AEE'); g.addColorStop(1, '#9E72D6'); E(c, a, b, s, s * 0.94, g);
    c.strokeStyle = IP(0.2); c.lineWidth = Math.max(1, r * 0.03); for (let i = 0; i < 4; i++) { const w = (i * 6.283) / 4 + d; c.beginPath(); c.moveTo(a, b); c.lineTo(a + Math.cos(w) * s * 0.7, b + Math.sin(w) * s * 0.66); c.stroke(); } E(c, a, b, s * 0.15, s * 0.14, '#FFF3C4');
  }
}
const vine = (c, d) => { for (const [col, w, o] of [['#4F8A5C', 8, 0], ['#7DB274', 6, -0.8], ['#B9DB97', 2.4, -1.8]]) { c.save(); c.translate(o * 0.6, o); P(c, d, null, col, w); c.restore(); } };

// ── ซุ้มสวนดอกไม้ ─────────────────────────────────────────────────
const AX = 886, arc = (rx, ry, y = 344) => `M${AX - rx} ${y} L${AX - rx} 340 A${rx} ${ry} 0 0 1 ${AX + rx} 340 L${AX + rx} ${y}`;
const SIGN = 'M823 156 L733 156 C712 156 697 168 691 185 C672 190 660 208 660 230 C660 252 672 268 693 273 C699 290 712 302 731 302 L1041 302 C1060 302 1073 290 1079 273 C1100 268 1112 252 1112 230 C1112 208 1100 190 1081 185 C1075 168 1060 156 1039 156 L949 156 C936 137 912 125 886 125 C860 125 836 137 823 156Z';
const SIGN_IN = 'M830 169 L735 169 C717 169 706 179 703 196 C685 198 673 212 673 230 C673 248 685 260 704 263 C708 279 718 289 733 289 L1039 289 C1054 289 1064 279 1068 263 C1087 260 1099 248 1099 230 C1099 212 1087 198 1069 196 C1066 179 1055 169 1037 169 L942 169 C930 149 909 138 886 138 C863 138 842 149 830 169Z';
function pillar(c) {   // เสาซ้าย (เสาขวา = กลับด้าน)
  shadow(c, 596, 862, 96);
  ring(c, 522, 834, 148, 30, 7, CREAM, IC); ring(c, 530, 822, 133, 16, 7, CREAM, IC);
  const b = solid(c, box(540, 768, 112, 56), ['#FFF4DE', '#FFEFD6', '#F6DDBE'], 768, 824, { w: 6, ink: IC }); inside(c, b, () => { c.fillStyle = G(c, 540, 0, 652, 0, 'rgba(255,255,255,.5)', [0.3, 'rgba(255,255,255,0)'], [0.6, IC(0)], IC(0.24)); c.fillRect(540, 768, 112, 56); c.fillStyle = G(c, 0, 770, 0, 786, IC(0.3), IC(0)); c.fillRect(540, 768, 112, 20); });
  solid(c, plate(559, 779, 74, 37, 9), PINK, 779, 816, { w: 3, ink: IK }); solid(c, plate(566, 785.5, 60, 24, 7), ['#FFEBD4', '#FFF8EA', '#FFF1DC'], 785, 810, { w: 2.4, ink: IC, hi: 0 });
  // ลำเสาร่อง → วงฐาน → หัวเสา
  tube(c, 563, 380, 64, 344, ['#FFFBF0', '#FFF0D8', '#EBCDA9'], IC); for (const x of [577, 594, 611]) { R(c, x - 3, 402, 6, 308, 3, IC(0.2)); R(c, x + 2.6, 402, 2, 308, 1, 'rgba(255,255,255,.75)'); }
  c.fillStyle = G(c, 0, 690, 0, 722, IC(0), IC(0.24)); c.fillRect(563, 690, 64, 32);
  ring(c, 556, 718, 78, 16, 8, CREAM, IC); ring(c, 547, 732, 98, 19, 9, CREAM, IC); ring(c, 532, 749, 129, 23, 11, CREAM, IC);
  ring(c, 557, 366, 78, 20, 9, CREAM, IC); ring(c, 543, 340, 106, 30, 14, CREAM, IC);
}
const both = (c, fn) => { fn(c); c.save(); c.translate(2 * AX, 0); c.scale(-1, 1); fn(c); c.restore(); };
const LV = (c, list) => { for (const [x, y, L, a] of list) leaf(c, x, y, L, a, true); };
/** ซุ้มทั้งหลัง (พิกเซลแบบ) */
function archPaint(c) {
  both(c, pillar);
  // วงโค้งครีม: คิ้วนอก/ใน + เงาในร่อง
  const band = `${arc(326, 258)} L${AX + 244} 344 L${AX + 244} 340 A244 158 0 0 0 ${AX - 244} 340 L${AX - 244} 344Z`, p = solid(c, band, ['#FFFBF0', '#FFF1DA', '#F2DAB9'], 82, 344, { w: 9, ink: IC, sh: 3 });
  inside(c, p, () => {
    for (const [rx, ry] of [[300, 233], [268, 182]]) { P(c, arc(rx, ry), null, IC(0.3), 4); c.save(); c.translate(0, 4); P(c, arc(rx, ry), null, 'rgba(255,255,255,.85)', 3.4); c.restore(); }
    P(c, arc(250, 164), null, IC(0.12), 22); c.fillStyle = G(c, 0, 300, 0, 344, IC(0), IC(0.26)); c.fillRect(540, 300, 700, 46);
  });
  // เถากับใบ (หลังดอก)
  vine(c, 'M566 330 C560 270 584 214 626 168 C656 138 690 118 732 98'); vine(c, 'M1206 334 C1212 280 1192 226 1150 172 C1124 142 1088 118 1044 96');
  LV(c, [[562, 262, 44, 2.7], [556, 286, 40, 2.2], [566, 250, 42, 0.9], [590, 252, 40, 0.8], [552, 216, 40, 3], [606, 168, 44, -2.4], [612, 172, 42, -0.5], [640, 144, 46, 2.7], [652, 132, 44, 1.6], [664, 104, 44, -2.6], [704, 72, 40, -1.9], [722, 84, 44, -0.2], [764, 58, 44, -2.5], [812, 96, 44, 0.8], [830, 44, 52, -2.5], [842, 74, 46, 2.6]]);
  LV(c, [[1206, 262, 46, 0.7], [1216, 292, 40, 0.9], [1192, 262, 42, 2.1], [1172, 268, 40, 1.9], [1150, 168, 40, -0.2], [1128, 142, 42, -1.2], [1140, 156, 40, 2.2], [1118, 122, 38, -0.4], [1062, 80, 44, -0.2], [1060, 70, 40, -1.1], [1030, 92, 46, 0.7], [996, 100, 40, 1.3], [946, 82, 40, 2.4], [940, 46, 42, -0.9], [1008, 40, 42, -1.2], [1102, 118, 40, 1.4]]);
  // ป้ายชมพู
  c.save(); c.translate(0, 7); P(c, SIGN, IC(0.3)); c.restore(); solid(c, SIGN, PINK, 125, 302, { w: 9, ink: IK }); P(c, 'M704 176 C710 166 720 162 734 162 L816 162', null, 'rgba(255,255,255,.75)', 4);
  const s = solid(c, SIGN_IN, ['#FFF6E2', '#FFFBF0', '#FFF1DA'], 138, 289, { w: 6, ink: IK, hi: 0 }); inside(c, s, () => { c.save(); c.translate(0, 4); P(c, SIGN_IN, null, IK(0.16), 8); c.restore(); });
  for (const [x, y, a, r] of [[866, 173, -0.86, 13], [906, 173, 0.86, 13], [886, 166, 0, 15]]) { c.save(); c.translate(x, y); c.rotate(a); solid(c, `M0 ${-r} C${r * 0.62} ${-r * 0.4} ${r * 0.56} ${r * 0.6} 0 ${r * 0.86} C${-r * 0.56} ${r * 0.6} ${-r * 0.62} ${-r * 0.4} 0 ${-r}Z`, GOLD, -r, r, { w: 3, ink: IG }); c.restore(); }
  for (const x of [698, 1074]) { E(c, x, 232, 9, 9, IG(0.4)); const g = c.createRadialGradient(x - 3, 227, 1, x, 230, 9); g.addColorStop(0, '#FFFCE0'); g.addColorStop(0.5, GOLD[1]); g.addColorStop(1, GOLD[2]); E(c, x, 230, 8, 8, g); }
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '700 57px Mali, sans-serif'; c.fillStyle = 'rgba(255,255,255,.9)'; c.fillText('สวนดอกไม้', AX, 252, 330); c.fillStyle = c.strokeStyle = G(c, 0, 190, 0, 256, '#A85A66', '#843F4E'); c.lineWidth = 2; c.lineJoin = 'round'; c.strokeText('สวนดอกไม้', AX, 250, 330); c.fillText('สวนดอกไม้', AX, 250, 330);
  // ดอกบนโค้ง
  hydrangea(c, 588, 203, 39); hydrangea(c, 1184, 226, 40);
  flower(c, 583, 306, 25, BLUSH, 0.1); flower(c, 1185, 312, 26, ROSE, 0.2); flower(c, 691, 98, 33, ROSE, 0.2); flower(c, 1081, 101, 30, ROSE, -0.1); flower(c, 789, 73, 35, IVORY, 0); flower(c, 981, 69, 40, IVORY, 0.2); hydrangea(c, 885, 52, 57);
  // เถาพันเสา
  vine(c, 'M598 442 C574 470 566 496 590 526 C600 552 580 580 566 606 C558 622 560 636 572 648'); LV(c, [[606, 418, 34, -1.7], [614, 424, 38, -0.3], [616, 430, 28, 0.8], [574, 478, 38, 3.4], [570, 494, 40, 2.6], [616, 556, 40, 0.5], [604, 566, 38, 1.2], [566, 598, 32, 3.8], [560, 618, 38, 2.6], [576, 664, 34, 1.3]]);
  flower(c, 592, 436, 27, IVORY, 0.1); hydrangea(c, 592, 538, 37); flower(c, 578, 650, 28, ROSE, 0.3);
  vine(c, 'M1160 468 C1180 494 1196 500 1190 520 M1176 600 C1150 616 1136 640 1146 684'); LV(c, [[1146, 442, 34, -2.7], [1152, 436, 34, -1.4], [1186, 498, 38, -0.2], [1184, 504, 34, 1.4], [1190, 580, 38, -0.7], [1196, 596, 32, 0.1], [1160, 616, 34, 1.2], [1148, 630, 40, 3.5], [1140, 650, 40, 2.7]]);
  flower(c, 1162, 464, 31, ROSE, 0.1); flower(c, 1178, 596, 27, IVORY, 0.4);
}
/** ซุ้มเข้าสวนดอกไม้ · 0,0 = กลางซุ้มที่พื้น (หน่วยเมือง) */
export function drawGardenArch(c) { c.save(); c.scale(ARCH.k, ARCH.k); c.translate(-AX, -864); c.lineCap = c.lineJoin = 'round'; archPaint(c); c.restore(); }

// ── ตู้จดหมายหน้าแมว ───────────────────────────────────────────────
const MX = 1503, mm = (d) => d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x, y) => `${2 * MX - x} ${y}`);
export function drawMailbox(c) {
  c.save(); c.scale(MAIL_K, MAIL_K); c.translate(-MX, -864); c.lineCap = c.lineJoin = 'round';
  shadow(c, MX, 862, 98);
  ring(c, 1428, 838, 150, 26, 6, PALE, IP); ring(c, 1439, 824, 128, 16, 7, PALE, IP);
  const b = solid(c, 'M1446 826 C1448 808 1458 794 1480 792 L1526 792 C1548 794 1558 808 1560 826Z', PALED, 792, 826, { w: 6, ink: IP }); inside(c, b, () => { c.fillStyle = G(c, 1446, 0, 1560, 0, IP(0), [0.6, IP(0)], IP(0.22)); c.fillRect(1440, 790, 126, 40); });
  solid(c, plate(1464, 805, 78, 24, 6), GOLD, 805, 829, { w: 2.4, ink: IG }); solid(c, plate(1469, 809, 68, 16, 5), ['#FFEFD0', '#FFF8E6', '#FFF0D4'], 809, 825, { w: 2, ink: IG, hi: 0 });
  tube(c, 1480, 598, 46, 188, PALE, IP); shine(c, 1489, 622, 5, 150, 0.42); ring(c, 1469, 780, 68, 17, 8, CREAM, IC); ring(c, 1468, 585, 70, 19, 8, GOLD, IG);
  // หู → ตัวตู้ (ขอบข้างลึก) → หน้าแมว
  const EARM = 'M1397 412 C1398 374 1408 344 1418 328 Q1426 317 1440 324 C1458 334 1474 348 1488 366 L1440 420Z', INM = 'M1415 392 C1417 370 1423 352 1431 338 C1443 346 1452 356 1460 368 C1443 374 1428 382 1415 392Z';
  for (const f of [(d) => d, mm]) { solid(c, f(EARM), PINK, 320, 412, { w: 10, ink: IK }); P(c, f(INM), G(c, 0, 338, 0, 392, '#FFF9E8', '#FFE6BE')); }
  for (const s of [-1, 1]) { const x = MX + s * 123; E(c, x, 505, 11, 11, IG(0.4)); const g = c.createRadialGradient(x - 3, 499, 1, x, 503, 11); g.addColorStop(0, '#FFFCE0'); g.addColorStop(0.5, GOLD[1]); g.addColorStop(1, GOLD[2]); E(c, x, 503, 10, 10, g); }
  const BODY = (x0, x1, y0, y1, r) => `M${x0} ${y0 + 104} C${x0} ${y0 + 36} ${x0 + 54} ${y0} ${MX} ${y0} C${x1 - 54} ${y0} ${x1} ${y0 + 36} ${x1} ${y0 + 104} L${x1} ${y1 - r} Q${x1} ${y1} ${x1 - r} ${y1} L${x0 + r} ${y1} Q${x0} ${y1} ${x0} ${y1 - r}Z`;
  solid(c, BODY(1378, 1628, 358, 587, 28), ['#F58FB2', '#EC7BA2', '#D4608B'], 358, 587, { w: 10, ink: IK, sh: 4 });
  const f = solid(c, BODY(1396, 1610, 364, 583, 22), ['#FFBFD5', '#FF9FC0', '#F587AC'], 364, 583, { w: 11, ink: IK }); inside(c, f, () => { c.fillStyle = G(c, 1396, 0, 1610, 0, 'rgba(255,255,255,.22)', [0.3, 'rgba(255,255,255,0)'], [0.7, IK(0)], IK(0.14)); c.fillRect(1390, 360, 226, 230); });
  P(c, 'M1420 430 C1428 404 1450 386 1480 379', null, 'rgba(255,255,255,.6)', 7);
  const milk = (d, w) => { c.save(); c.translate(0, 2.6); P(c, d, null, IK(0.34), w); c.restore(); P(c, d, null, '#FFF6E2', w); };
  for (const g of [(d) => d, mm]) { milk(g('M1445 418 C1448 402 1472 402 1476 418'), 9); milk(g('M1417 428 L1440 435'), 8); milk(g('M1418 454 L1440 448'), 8); }
  milk('M1484 443 C1486 454 1500 454 1503 444 C1506 454 1520 454 1522 443', 7); P(c, 'M1503 440 C1494 434 1490 428 1493 423 C1496 419 1501 420 1503 424 C1505 420 1510 419 1513 423 C1516 428 1512 434 1503 440Z', '#FFF6E2', IK(0.3), 1.6);
  solid(c, box(1427, 468, 152, 41, 20), ['#F285AA', '#FFA9C6', '#FFC3D8'], 468, 509, { w: 4, ink: IK, hi: 0.2 }); const sl = P(c, box(1435, 475, 136, 27, 13), G(c, 0, 475, 0, 502, '#5E2C44', '#8E4C62')); inside(c, sl, () => { c.fillStyle = 'rgba(40,10,30,.4)'; c.fillRect(1430, 473, 150, 9); });
  c.save(); c.translate(0, 4); R(c, 1469, 519, 68, 48, 7, IK(0.34)); c.restore(); const en = solid(c, box(1469, 519, 68, 48, 7), ['#FFFDF4', '#FFF4DE', '#F6E0BE'], 519, 567, { w: 4, ink: IC }); inside(c, en, () => { P(c, 'M1470 566 L1494 543 M1536 566 L1512 543', null, IC(0.2), 2.4); P(c, 'M1469 520 L1500 545 Q1503 547 1506 545 L1537 520Z', '#FFFBEF'); P(c, 'M1470 522 L1500 546 Q1503 548 1506 546 L1536 522', null, '#E9B25E', 3.4); });
  c.restore();
}
