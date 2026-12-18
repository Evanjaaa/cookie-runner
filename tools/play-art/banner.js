// tools/play-art/banner.js — ป้ายชื่อเกมบนหน้าเข้าเกม 3 อัน (ผู้ใช้ 18 ธ.ค. 2026 รอบ 2 "กรอบชื่อหัวข้อ วาดใหม่ให้น่ารักสวยขึ้น")
// อบเป็นภาพ: node tools/bake-play-art.mjs banner → public/play/banner-<เกม>.webp · ตัวหนังสือยังเป็น HTML (.pl-banner .en / .th ใน play.css)
// พิกัดแบบ 860×320 = กล่อง .pl-banner · ภาพเผื่อขอบรอบละ PAD (เงา/โบว์/ดาวล้นกรอบ) → 960×420 · วาดขยาย S เท่าให้คม
// ทรงวุ้นนุ่ม: ขอบหนาลงแสงในเนื้อ + แผ่นในสีอ่อน + ตะเข็บขาว + ของประดับมันวาว — ไม่มีเส้นขอบตัด แสงขาวอยู่ในทรงเสมอ
import { THEMES } from '../level-bg/paint.js';

const K = THEMES.room.kit;
const { TAU, rgba, mix, vgrad, P, rr, el, vol, heart, star5 } = K;
const WHITE = '#FFFFFF', PAD = 50, BW = 960, BH = 420, S = 2;
export const BANNER_IDS = ['peek', 'melody', 'claw'];
export const banners = () => BANNER_IDS.map((id) => {
  const cv = document.createElement('canvas'); cv.width = BW * S; cv.height = BH * S; const c = cv.getContext('2d');
  c.scale(S, S); c.translate(PAD, PAD); DRAW[id](c); return cv;
});

// ── ตัวช่วย ──
/** เงานุ่มใต้ทรง (ค่าเบลอคิดเป็นหน่วยแบบ) */
function drop(c, p, col, a, blur, dy) { c.save(); c.filter = `blur(${blur * S}px)`; c.globalAlpha = a; c.fillStyle = col; c.translate(0, dy); c.fill(p); c.restore(); }
/** ทำของในทรง p แบบเบลอ (แสงมัน / เงาใน) */
function inside(c, p, blur, fn) { c.save(); c.clip(p); if (blur) c.filter = `blur(${blur * S}px)`; fn(c); c.restore(); }
/** แผ่นด้านในของป้าย: ไล่สีอ่อน + ลาย + เงาในขอบบน */
function panel(c, p, top, bot, shade, pattern) {
  c.save(); c.fillStyle = vgrad(c, 70, 290, [[0, top], [1, bot]]); c.fill(p); c.restore();
  if (pattern) inside(c, p, 0, pattern);
  inside(c, p, 7, (g) => { g.strokeStyle = rgba(shade, 0.42); g.lineWidth = 16; g.translate(0, 5); g.stroke(p); });
}
/** ตะเข็บประ */
function stitch(c, p, col, a, w = 4, dash = [12, 10]) { c.save(); c.globalAlpha = a; c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.setLineDash(dash); c.stroke(p); c.restore(); }
/** ประกายสี่แฉกนุ่ม */
function twinkle(c, x, y, r, col = WHITE, a = 1) {
  c.save(); c.globalAlpha = a;
  const g = c.createRadialGradient(x, y, 0, x, y, r * 1.8); g.addColorStop(0, rgba(col, 0.55)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * 1.8, 0, TAU); c.fill();
  c.fillStyle = col; c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x + r * 0.14, y - r * 0.14, x + r, y); c.quadraticCurveTo(x + r * 0.14, y + r * 0.14, x, y + r); c.quadraticCurveTo(x - r * 0.14, y + r * 0.14, x - r, y); c.quadraticCurveTo(x - r * 0.14, y - r * 0.14, x, y - r); c.fill();
  c.restore();
}
/** ดาวมันวาว (วุ้น + จุดแสงในตัวดาว) */
function gem(c, x, y, r, rot, col, dark) {
  const p = star5(x, y, r, rot - Math.PI / 2);
  drop(c, p, dark, 0.28, 4, 4);
  vol(c, p, [x - r, y - r, r * 2, r * 2], col, { b: r * 0.16, dark, hi: 0.85, lo: 0.45 });
  inside(c, p, 1.5, (g) => { g.fillStyle = rgba(WHITE, 0.85); g.beginPath(); g.ellipse(x - r * 0.18, y - r * 0.3, r * 0.16, r * 0.09, -0.5, 0, TAU); g.fill(); });
}
/** หัวใจมันวาว */
function heartGem(c, x, y, s, col, dark) {
  const p = heart(x, y, s);
  drop(c, p, dark, 0.25, 3, 3);
  vol(c, p, [x - s * 1.1, y - s, s * 2.2, s * 2], col, { b: s * 0.22, dark, hi: 0.85 });
  inside(c, p, 1, (g) => { g.fillStyle = rgba(WHITE, 0.8); g.beginPath(); g.ellipse(x - s * 0.42, y - s * 0.32, s * 0.2, s * 0.12, -0.6, 0, TAU); g.fill(); });
}
/** โน้ตดนตรีมันวาว */
function noteGem(c, x, y, s, col, dark) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const p = P((q) => { q.ellipse(-10, 22, 12, 9, -0.4, 0, TAU); q.rect(-1, -28, 6, 50); q.moveTo(5, -28); q.bezierCurveTo(16, -22, 26, -14, 20, 2); q.bezierCurveTo(20, -8, 12, -14, 5, -14); q.closePath(); });
  drop(c, p, dark, 0.25, 3, 3);
  vol(c, p, [-22, -28, 48, 60], col, { b: 4, dark, hi: 0.85 });
  inside(c, p, 1, (g) => { g.fillStyle = rgba(WHITE, 0.8); g.beginPath(); g.ellipse(-14, 18, 4, 2.6, -0.5, 0, TAU); g.fill(); });
  c.restore();
}
/** ขอบหยักแบบคุกกี้ (ปุ่มนูนรอบกรอบ) */
function scallop(x, y, w, h, r) {
  const nx = Math.max(2, Math.round(w / (r * 2))), ny = Math.max(2, Math.round(h / (r * 2))), sx = w / nx, sy = h / ny;
  let d = `M${x} ${y}`;
  for (let i = 0; i < nx; i++) d += `a${sx / 2} ${r} 0 0 1 ${sx} 0`;
  for (let i = 0; i < ny; i++) d += `a${r} ${sy / 2} 0 0 1 0 ${sy}`;
  for (let i = 0; i < nx; i++) d += `a${sx / 2} ${r} 0 0 1 ${-sx} 0`;
  for (let i = 0; i < ny; i++) d += `a${r} ${sy / 2} 0 0 1 0 ${-sy}`;
  return new Path2D(d + 'Z');
}
/** ขอบวุ้นหนา: เติมทรงนอก + แสงมันแถบบน + เงาฟุ้งใต้ */
function rim(c, p, box, col, dark, shadow) {
  drop(c, p, shadow, 0.3, 16, 14);
  vol(c, p, box, col, { b: 12, dark, hi: 0.6, lo: 0.45 });
  const [x, y, w] = box;
  inside(c, p, 5, (g) => { const lg = g.createLinearGradient(0, y, 0, y + 56); lg.addColorStop(0, rgba(WHITE, 0.45)); lg.addColorStop(1, rgba(WHITE, 0)); g.fillStyle = lg; g.fillRect(x + 30, y + 4, w - 60, 60); });
}

// ═══════════════ จ๊ะเอ๋: ขอบหยักชมพูวุ้น + โบว์ใหญ่ ═══════════════
function bow(c, x, y, rot, col, dark) {
  c.save(); c.translate(x, y); c.rotate(rot);
  // ชายโบว์ (ปลายตัดเว้า)
  for (const sg of [-1, 1]) {
    c.save(); c.scale(sg, 1);
    const t = P((p) => { p.moveTo(-8, 8); p.bezierCurveTo(2, 36, 14, 62, 22, 94); p.lineTo(38, 82); p.lineTo(56, 96); p.bezierCurveTo(46, 64, 32, 32, 14, 4); p.closePath(); });
    drop(c, t, dark, 0.25, 3, 3);
    vol(c, t, [-8, 4, 64, 92], mix(col, WHITE, 0.06), { b: 4, dark, hi: 0.5, lo: 0.45 });
    inside(c, t, 1.2, (g) => { g.fillStyle = rgba(WHITE, 0.55); g.beginPath(); g.ellipse(14, 40, 4, 16, -0.45, 0, TAU); g.fill(); });
    c.restore();
  }
  // ห่วงโบว์สองข้าง + รอยพับ + แสงมัน
  for (const sg of [-1, 1]) {
    const l = P((p) => { p.moveTo(0, 2); p.bezierCurveTo(sg * 24, -60, sg * 112, -56, sg * 104, 4); p.bezierCurveTo(sg * 100, 46, sg * 40, 40, 0, 2); });
    drop(c, l, dark, 0.3, 4, 4);
    vol(c, l, [sg < 0 ? -112 : 0, -52, 112, 96], col, { b: 5, dark, hi: 0.5, lo: 0.45 });
    inside(c, l, 4, (g) => { g.fillStyle = rgba(dark, 0.42); g.beginPath(); g.ellipse(sg * 30, 4, 26, 13, -sg * 0.3, 0, TAU); g.fill(); });
    inside(c, l, 1.4, (g) => { g.fillStyle = rgba(WHITE, 0.82); g.beginPath(); g.ellipse(sg * 64, -27, 20, 6, sg * 0.32, 0, TAU); g.fill(); });
  }
  const k = rr(-19, -16, 38, 38, 15);
  vol(c, k, [-19, -16, 38, 38], mix(col, WHITE, 0.12), { b: 3.5, dark, hi: 0.6, lo: 0.45 });
  inside(c, k, 1, (g) => { g.fillStyle = rgba(WHITE, 0.75); g.beginPath(); g.ellipse(-6, -7, 7, 4, -0.4, 0, TAU); g.fill(); });
  c.restore();
}
function peek(c) {
  const PINK = '#FF9EC4', DARK = '#D44F8E';
  const outer = scallop(70, 70, 760, 220, 24);
  rim(c, outer, [46, 46, 808, 268], PINK, DARK, '#B83C7A');
  const inn = rr(92, 92, 716, 176, 44);
  panel(c, inn, '#FFFBFE', '#FFEAF4', '#F08BBB', (g) => {
    for (let j = 0; j < 4; j++) for (let i = 0; i < 16; i++) { const x = 112 + i * 46 + (j % 2) * 23, y = 112 + j * 46; g.fillStyle = rgba('#FFB8D6', 0.32); g.fill(heart(x, y, 6)); }
  });
  stitch(c, rr(104, 104, 692, 152, 34), '#FFB3D3', 0.95, 4, [11, 9]);
  // ประดับมุม: หัวใจมันวาว + ประกาย
  heartGem(c, 806, 278, 22, '#FF7FAE', '#D23F82'); heartGem(c, 770, 300, 13, '#FFB0CF', '#D86098');
  twinkle(c, 778, 62, 13); twinkle(c, 812, 92, 8); twinkle(c, 76, 284, 10, '#FFF2F8');
  bow(c, 104, 70, -0.22, '#FF8DB8', '#CF3F80');
}

// ═══════════════ ท่วงทำนอง: การ์ดกระดาษโน้ตขอบวุ้นฟ้าม่วง มีแท็บบนหัว + ดาวชมพู + โน้ต ═══════════════
function melody(c) {
  const BLUE = '#B4C6FF', DARK = '#6E84D6';
  const outer = P((p) => { p.moveTo(112, 56); p.lineTo(528, 56); p.bezierCurveTo(552, 56, 566, 24, 612, 22); p.bezierCurveTo(658, 20, 672, 56, 696, 56); p.lineTo(758, 56); p.quadraticCurveTo(814, 56, 814, 112); p.lineTo(814, 248); p.quadraticCurveTo(814, 304, 758, 304); p.lineTo(112, 304); p.quadraticCurveTo(56, 304, 56, 248); p.lineTo(56, 112); p.quadraticCurveTo(56, 56, 112, 56); p.closePath(); });
  rim(c, outer, [56, 22, 758, 282], BLUE, DARK, '#5A62B8');
  const inn = rr(80, 80, 710, 200, 38);
  panel(c, inn, '#FFFFFF', '#F2F4FF', '#9AAEF0', (g) => {
    // กระดาษบรรทัดห้าเส้นจาง ๆ + โน้ตตัวเล็ก
    for (let i = 0; i < 5; i++) { g.fillStyle = rgba('#C9D5FF', 0.55); g.fillRect(80, 120 + i * 30, 710, 2.5); }
    for (const [x, y] of [[700, 150], [742, 200], [118, 236]]) { g.fillStyle = rgba('#C9D5FF', 0.7); g.beginPath(); g.ellipse(x, y, 9, 7, -0.4, 0, TAU); g.fill(); g.fillRect(x + 6, y - 34, 3.5, 34); }
  });
  stitch(c, P((p) => p.roundRect(68, 68, 734, 224, 48)), WHITE, 0.9, 4, [11, 9]);
  // แท็บบนหัว: ปุ่มวงกลมขาว + โน้ตม่วง
  const tab = el(612, 46, 23, 23);
  vol(c, tab, [589, 23, 46, 46], '#FFE3F0', { b: 5, dark: '#E88DB8', hi: 0.9 });
  noteGem(c, 615, 45, 0.7, '#FF8FC0', '#D4508E');
  // ดาวชมพูกลุ่มมุมซ้ายบน + โน้ตลอยมุมขวา
  gem(c, 74, 42, 32, 0.2, '#FFA9D0', '#DC5A98'); gem(c, 156, 54, 32, -0.2, '#FFB8DA', '#DC5A98'); gem(c, 104, 120, 25, 0.4, '#FFC2DF', '#DC5A98');
  noteGem(c, 840, 120, 0.95, '#FF9EC9', '#D4508E'); noteGem(c, 800, 300, 0.7, '#B9A2F4', '#7E5CD0');
  twinkle(c, 200, 30, 11); twinkle(c, 780, 40, 9); twinkle(c, 42, 250, 9, '#F4F0FF');
}

// ═══════════════ คีบของ: ก้อนเมฆวุ้นฟ้ามิ้นต์ + ดาวทองมันวาว ═══════════════
const CLOUD = 'M150 100C140 60 200 30 250 52C280 14 350 14 380 46C420 10 500 14 520 50C560 20 640 28 650 74C710 64 760 110 740 160C790 190 770 260 710 262C690 300 610 306 580 280C540 310 460 310 430 284C390 312 300 312 270 282C220 306 150 290 150 250C90 250 70 190 110 160C80 130 100 90 150 100Z';
function scaled(d, kx, ky, cx = 432, cy = 166) { const p = new Path2D(), m = new DOMMatrix().translate(cx, cy).scale(kx, ky).translate(-cx, -cy); p.addPath(new Path2D(d), m); return p; }
function claw(c) {
  const AQUA = '#A2E4F0', DARK = '#4AAEC8';
  const outer = scaled(CLOUD, 1.04, 1.07);
  rim(c, outer, [56, 2, 752, 328], AQUA, DARK, '#3E90B8');
  const inn = scaled(CLOUD, 0.93, 0.87, 432, 170);
  panel(c, inn, '#FFFDF6', '#FFF0DC', '#E9B97A', (g) => {
    for (let j = 0; j < 5; j++) for (let i = 0; i < 15; i++) { const x = 120 + i * 46 + (j % 2) * 23, y = 70 + j * 46; g.fillStyle = rgba('#FFE2A0', 0.38); g.fill(star5(x, y, 6, 0.3)); }
  });
  stitch(c, scaled(CLOUD, 0.985, 0.97, 432, 168), WHITE, 0.92, 4, [11, 9]);
  gem(c, 150, 70, 40, 0.15, '#FFDC5C', '#E0960E'); gem(c, 86, 150, 34, -0.2, '#FFE680', '#E0960E');
  gem(c, 770, 170, 38, 0.3, '#FFDC5C', '#E0960E'); gem(c, 700, 264, 34, -0.1, '#FFE680', '#E0960E');
  twinkle(c, 214, 32, 11); twinkle(c, 812, 110, 10); twinkle(c, 640, 300, 9, '#FFFBEA'); twinkle(c, 66, 232, 8);
}
const DRAW = { peek, melody, claw };
