// tools/bath-art/items.js — ของในหน้าอาบน้ำ (ผู้ใช้ 17 ธ.ค. 2026 ส่งภาพตัวอย่างของใช้): อ่างอุ้งเท้า · ฝักบัวหูแมว · ฟองน้ำ · เป็ดยาง · พรมเช็ดเท้า · ผ้าบนหัว · ฟองสบู่
// พู่กันชุดเดียวกับครัว (ทรงอวบ แสงเงาในเนื้อ ไม่มีเส้นขอบตัด) · อบเป็นภาพ: node tools/bake-bath-art.mjs → public/bath/*.webp · สบู่/กล่อง/ขวด = soaps.js
// ⚠ พิกัด/ขนาดต้องตรงกับตาราง ART ใน src/town/bath/art.js
import { THEMES } from '../level-bg/paint.js';
import { cvs, soft } from '../feed-art/items.js';

const K = THEMES.room.kit;
const { TAU, rng, rgba, mix, vgrad, P, rr, el, vol, paw, heart } = K;
const WHITE = '#FFFFFF';

// ══ อ่างอุ้งเท้า ══ n = จำนวนน้อง 1..5 → [หลัง, หน้า] · กว้าง 2·rx+260 · สูง 420 · กลางปากอ่าง y=120 · ตัวอ่างเตี้ย (ผู้ใช้ 17 ธ.ค.: อ่างสูงไป)
//   ปากอ่างเป็นวงรียาว (ปลายโค้งครึ่งวงรี กลางเกือบตรง) → หลายตัวอ่างยาวขึ้น ไม่ได้ยืดภาพ
export const TUB = { pad: 130, h: 420, y: 120, ry: 50, body: 292, k: 1.6, rx: (n) => [0, 250, 366, 488, 612, 732][n] };
const END = 190;   // ความยาวช่วงปลายโค้ง
/** ครึ่งบน/ล่างของปากอ่าง (sg −1 = หลัง, 1 = หน้า) */
const arc = (p, X, y, rx, ry, sg, rev) => { const e = Math.min(END, rx), k = 0.5523, d = rx - e; const q = rev
  ? [[X + rx, y], [X + rx, y + sg * ry * k], [X + d + e * k, y + sg * ry], [X + d, y + sg * ry], [X - d, y + sg * ry], [X - d - e * k, y + sg * ry], [X - rx, y + sg * ry * k], [X - rx, y]]
  : [[X - rx, y], [X - rx, y + sg * ry * k], [X - d - e * k, y + sg * ry], [X - d, y + sg * ry], [X + d, y + sg * ry], [X + d + e * k, y + sg * ry], [X + rx, y + sg * ry * k], [X + rx, y]];
  p.lineTo(...q[0]); p.bezierCurveTo(...q[1], ...q[2], ...q[3]); p.lineTo(...q[4]); p.bezierCurveTo(...q[5], ...q[6], ...q[7]); };
const ring = (X, y, rx, ry) => P((p) => { p.moveTo(X - rx, y); arc(p, X, y, rx, ry, -1); arc(p, X, y, rx, ry, 1, true); p.closePath(); });

/** ผ้าใบละเอียด k เท่า วาดด้วยพิกัดเดิม (ความเบลอขยายตามให้ หน้าตาเท่าเดิมแต่คมขึ้น) */
function sharp(w, h, k) {
  const [cv, c] = cvs(Math.round(w * k), Math.round(h * k)), F = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'filter');
  Object.defineProperty(c, 'filter', { get() { return F.get.call(c); }, set(v) { F.set.call(c, v.replace(/([\d.]+)px/g, (_, n) => `${n * k}px`)); } });
  c.scale(k, k); return [cv, c];
}
function tub(n) {
  const rx = TUB.rx(n), W = rx * 2 + TUB.pad * 2, H = TUB.h, X = W / 2, Y = TUB.y, ry = TUB.ry, ox = rx + 34, oy = ry + 18;
  const [A, a] = sharp(W, H, TUB.k), [B, b] = sharp(W, H, TUB.k), dk = '#8E7CC8';
  // ── หลัง: ก๊อกทองคอหงส์ + ขอบหลัง + เนื้ออ่างด้านใน (น้ำวาดสดใน water.js) ──
  const fx = X - ox + 6;
  soft(a, 8, 0.25, '#7A4FB6', (g) => { g.lineWidth = 22; g.beginPath(); g.moveTo(fx + 6, Y); g.lineTo(fx + 6, 60); g.stroke(); });
  a.save(); a.lineCap = 'round'; for (const [col, lw, o] of [['#D9953F', 27, 2], ['#FFD98C', 22, 0], ['#FFEFC2', 10, -4], ['#FFFFFF', 3.5, -6]]) { a.strokeStyle = col; a.lineWidth = lw; a.beginPath(); a.moveTo(fx + o, Y + 10); a.lineTo(fx + o, 62); a.bezierCurveTo(fx + o, 12 - o, fx + 66, 12 - o, fx + 68, 50 - o); a.stroke(); } a.restore();
  vol(a, el(fx + 69, 58, 19, 10), [fx + 50, 48, 38, 20], '#FFD98C', { b: 4, dark: '#C9812E' });
  vol(a, heart(fx - 24, 74, 21), [fx - 45, 54, 42, 42], '#FF9CC2', { b: 5 });
  vol(a, ring(X, Y, ox, oy), [X - ox, Y - oy, ox * 2, oy * 2], '#FFFDFE', { b: 7, dark: dk, lo: 0.3, hi: 0.95 });
  const inn = ring(X, Y + 3, rx, ry);
  a.save(); a.fillStyle = vgrad(a, Y - ry, Y + ry, [[0, '#C9CDEE'], [0.3, '#DDE4F8'], [1, '#EDF4FD']]); a.fill(inn); a.clip(inn);
  soft(a, 12, 0.5, '#7C7CC4', (g) => { g.lineWidth = 26; g.beginPath(); g.moveTo(X - rx, Y); arc(g, X, Y - 4, rx, ry, -1); g.stroke(); });
  soft(a, 14, 0.5, WHITE, (g) => { g.beginPath(); g.ellipse(X, Y + ry, rx * 0.8, 22, 0, 0, TAU); g.fill(); });   // ก้นอ่างรับแสง
  a.restore();
  // ── หน้า: ขา + ตัวอ่าง + ขอบหน้า + ผ้าขนหนู ──
  const bot = TUB.body, q = (bot - Y) / 268, bw = rx - 60, body = P((p) => { p.moveTo(X - ox + 4, Y + 6); p.bezierCurveTo(X - ox + 8, Y + 120 * q, X - bw - 40, bot - 8, X - bw + 36, bot); p.quadraticCurveTo(X, bot + 14, X + bw - 36, bot); p.bezierCurveTo(X + bw + 40, bot - 8, X + ox - 8, Y + 120 * q, X + ox - 4, Y + 6); arc(p, X, Y + 6, ox - 4, oy - 2, 1, true); p.closePath(); });
  const legs = [X - bw + 6, X + bw - 6]; if (n > 3) legs.push(X);
  for (const lx of legs) soft(b, 10, 0.34, '#6A4AA6', (g) => { g.beginPath(); g.ellipse(lx, bot + 52, 70, 11, 0, 0, TAU); g.fill(); });
  soft(b, 18, 0.3, '#6A4AA6', (g) => { g.beginPath(); g.ellipse(X, bot + 50, bw + 10, 14, 0, 0, TAU); g.fill(); });
  for (const lx of legs) {   // ขาอ่าง = อุ้งเท้าแมวสีทอง
    b.save(); b.translate(0, bot); b.scale(1, 0.84); b.translate(0, -bot);   // ขาสั้น ๆ
    const foot = P((p) => { p.moveTo(lx - 34, bot - 26); p.bezierCurveTo(lx - 30, bot + 14, lx - 30, bot + 18, lx - 46, bot + 30); p.bezierCurveTo(lx - 64, bot + 62, lx - 30, bot + 68, lx - 22, bot + 66); p.quadraticCurveTo(lx, bot + 72, lx + 22, bot + 66); p.bezierCurveTo(lx + 30, bot + 68, lx + 64, bot + 62, lx + 46, bot + 30); p.bezierCurveTo(lx + 30, bot + 18, lx + 30, bot + 14, lx + 34, bot - 26); p.closePath(); });
    vol(b, foot, [lx - 54, bot - 26, 108, 96], '#FFD98C', { b: 9, dark: '#C9812E', lo: 0.5 });
    soft(b, 1.4, 0.6, '#B86F2C', (g) => { g.lineWidth = 4; g.lineCap = 'round'; for (const t of [-15, 15]) { g.beginPath(); g.moveTo(lx + t, bot + 63); g.quadraticCurveTo(lx + t * 0.86, bot + 52, lx + t * 0.9, bot + 44); g.stroke(); } });
    b.restore();
  }
  vol(b, body, [X - ox, Y, ox * 2, bot - Y], '#FFFAFD', { b: 22, dark: dk, lo: 0.46, hi: 0.8 });
  b.save(); b.clip(body);
  soft(b, 20, 0.34, '#8E7CC8', (g) => { g.lineWidth = 30; g.beginPath(); g.moveTo(X - ox, Y + 14); arc(g, X, Y + 22, ox, oy, 1); g.stroke(); });   // เงาใต้ขอบ
  soft(b, 22, 0.55, '#FFD3E6', (g) => { g.beginPath(); g.ellipse(X, bot - 14, bw, 34, 0, 0, TAU); g.fill(); });   // แสงสะท้อนชมพูจากพื้น
  soft(b, 24, 0.5, '#CFE9FB', (g) => { g.beginPath(); g.ellipse(X + ox * 0.72, Y + 130 * q, 70, 80 * q, 0, 0, TAU); g.fill(); });
  soft(b, 6, 0.95, WHITE, (g) => { g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - ox + 44, Y + 84); g.quadraticCurveTo(X - ox + 56, Y + 112, X - bw + 2, Y + 136); g.stroke(); });
  for (let i = 0, k = Math.max(2, Math.round(rx / 92)); i <= k; i++) { const x = X + (i / k - 0.5) * 2 * (rx - 80), y = bot - 38; soft(b, 2, 0.5, '#B9A8E2', (g) => paw(g, x, y + 3, 1.7, '#B9A8E2', 1, (i % 2 - 0.5) * 0.4)); paw(b, x, y, 1.7, '#F3EAFC', 1, (i % 2 - 0.5) * 0.4); }   // ลายอุ้งเท้านูนแถวล่าง
  b.restore();
  const lip = P((p) => { p.moveTo(X - ox, Y); arc(p, X, Y, ox, oy, 1); arc(p, X, Y + 3, rx, ry, 1, true); p.closePath(); });
  vol(b, lip, [X - ox, Y, ox * 2, oy], '#FFFDFE', { b: 7, dark: dk, lo: 0.32, hi: 0.95 });
  soft(b, 2, 0.95, WHITE, (g) => { g.lineWidth = 6; g.lineCap = 'round'; g.save(); g.beginPath(); g.rect(0, Y + 20, W, 80); g.clip(); g.beginPath(); g.moveTo(X - rx - 17, Y); arc(g, X, Y + 2, rx + 17, ry + 9, 1); g.stroke(); g.restore(); });
  // ผ้าขนหนูพาดขอบขวา (ผืนสั้นตามอ่างเตี้ย)
  b.save(); b.translate(0, Y); b.scale(1, 0.76); b.translate(0, -Y);
  const tx = X + ox - 84, tw = P((p) => { p.moveTo(tx - 46, Y + 40); p.quadraticCurveTo(tx - 44, Y + 16, tx - 12, Y + 8); p.quadraticCurveTo(tx + 30, Y - 10, tx + 50, Y - 4); p.quadraticCurveTo(tx + 64, Y + 2, tx + 60, Y + 24); p.bezierCurveTo(tx + 58, Y + 80, tx + 34, Y + 130, tx + 30, Y + 178); p.quadraticCurveTo(tx - 8, Y + 198, tx - 48, Y + 186); p.bezierCurveTo(tx - 40, Y + 130, tx - 44, Y + 90, tx - 46, Y + 40); });
  soft(b, 9, 0.3, '#7A4FB6', (g) => { g.translate(4, 10); g.fill(tw); });
  vol(b, tw, [tx - 48, Y - 8, 112, 200], '#FFB9D3', { b: 10, dark: '#D9578C', lo: 0.42 });
  b.save(); b.clip(tw); b.strokeStyle = 'rgba(255,255,255,.85)'; b.lineWidth = 9; for (const d of [0, 20]) { b.beginPath(); b.moveTo(tx - 60, Y + 152 + d); b.quadraticCurveTo(tx, Y + 166 + d, tx + 50, Y + 146 + d); b.stroke(); } soft(b, 6, 0.4, '#D9578C', (g) => { g.lineWidth = 9; g.beginPath(); g.moveTo(tx + 6, Y + 40); g.quadraticCurveTo(tx - 4, Y + 100, tx - 2, Y + 190); g.stroke(); }); b.restore();
  b.restore(); paw(b, tx - 2, Y + 74, 1.5, WHITE, 0.9, 0.1);
  return [A, B];
}
export const tubs = (n) => (n ? tub(n) : [1, 2, 3, 4, 5].flatMap(tub));

// ══ พรมเช็ดเท้าขนฟู 5 สี ══ 460×170 · กลางพรม (230,78)
const MATS = [['#FFC4DA', '#E27AA6'], ['#D8C6FA', '#9A7AD8'], ['#C2E3F8', '#6FA9DA'], ['#FFDDB8', '#E59A58'], ['#C2EDD6', '#62B592']];
export function mats() {
  return MATS.map(([mid, dk], i) => {
    const [cv, c] = cvs(460, 170), r = rng(i + 5), X = 230, Y = 78;
    soft(c, 10, 0.3, '#6A4AA6', (g) => { g.beginPath(); g.ellipse(X, Y + 18, 208, 62, 0, 0, TAU); g.fill(); });
    const fluff = (rx, ry, n, q) => P((p) => { for (let k = 0; k < n; k++) { const a = (k / n) * TAU; const e = el(X + Math.cos(a) * rx, Y + Math.sin(a) * ry, q + r() * 5, q * 0.72 + r() * 3); p.addPath(e); } p.addPath(el(X, Y, rx, ry)); });
    vol(c, fluff(188, 54, 30, 22), [X - 214, Y - 74, 428, 150], mid, { b: 9, dark: dk, lo: 0.46 });
    vol(c, fluff(140, 36, 26, 13), [X - 156, Y - 48, 312, 96], mix(mid, WHITE, 0.55), { b: 6, dark: dk, lo: 0.2 });
    c.save(); c.translate(X, Y + 2); c.scale(1, 0.5); paw(c, 0, 0, 5.2, mid, 0.85); c.restore();
    return cv;
  });
}

// ══ ฝักบัวหูแมว ══ 380×380 · หน้าฝักบัว (กลางรูน้ำ) = (128,236) พ่นทิศซ้ายล่าง · จุดต่อสาย = (330,54)
export function shower() {
  const [cv, c] = cvs(380, 380);
  // ด้ามทองโค้ง
  c.save(); c.lineCap = 'round';
  soft(c, 9, 0.28, '#7A4FB6', (g) => { g.lineWidth = 36; g.beginPath(); g.moveTo(196, 176); g.bezierCurveTo(240, 130, 290, 120, 334, 66); g.stroke(); });
  for (const [col, lw, o] of [['#D7ADEB', 42, 1], ['#FBE6F6', 36, 0], ['#FFFFFF', 13, -7]]) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(192 + o, 172 + o); c.bezierCurveTo(236 + o, 126 + o, 280 + o, 118 + o, 318 + o, 66 + o); c.stroke(); } c.restore();
  c.save(); c.translate(322, 60); c.rotate(-0.66); vol(c, rr(-30, -17, 60, 34, 12), [-30, -17, 60, 34], '#FFD98C', { b: 6, dark: '#C9812E' }); c.fillStyle = 'rgba(190,120,40,.35)'; for (const d of [-14, 0, 14]) c.fillRect(d - 2, -13, 4, 26); c.restore();
  // หัวฝักบัว: หมุนให้หน้าหันซ้ายล่าง
  c.save(); c.translate(150, 214); c.rotate(0.66);
  for (const s of [-1, 1]) {   // หูแมว
    vol(c, P((p) => { p.moveTo(s * 34, -62); p.lineTo(s * 72, -108); p.quadraticCurveTo(s * 88, -122, s * 96, -104); p.quadraticCurveTo(s * 112, -62, s * 112, -20); p.closePath(); }), [s * 72 - 42, -114, 84, 96], '#FBDCF0', { b: 9, dark: '#B77AC4', lo: 0.4 });
    vol(c, P((p) => { p.moveTo(s * 54, -62); p.lineTo(s * 76, -88); p.quadraticCurveTo(s * 85, -97, s * 89, -84); p.quadraticCurveTo(s * 97, -58, s * 98, -36); p.closePath(); }), [s * 76 - 24, -94, 48, 60], '#FF9CC2', { b: 5, hi: 0.4 });
  }
  const bell = P((p) => { p.moveTo(-126, 18); p.bezierCurveTo(-124, -52, -66, -88, 0, -88); p.bezierCurveTo(66, -88, 124, -52, 126, 18); p.closePath(); });
  vol(c, bell, [-126, -88, 252, 108], '#FFF1FA', { b: 15, dark: '#B77AC4', lo: 0.5, hi: 0.85 });
  soft(c, 4, 0.95, WHITE, (g) => { g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(-92, -10); g.quadraticCurveTo(-78, -50, -38, -62); g.stroke(); });
  vol(c, el(0, 22, 134, 44), [-134, -22, 268, 88], '#FFD98C', { b: 7, dark: '#C9812E', lo: 0.5 });
  vol(c, el(0, 25, 118, 34), [-118, -9, 236, 68], '#FFF6FB', { b: 5, dark: '#A58AD0', lo: 0.3 });
  vol(c, el(0, 27, 106, 28), [-106, -1, 212, 56], '#C9B8EE', { b: 6, dark: '#6E54B4', lo: 0.4, hi: 0.3 });
  c.save(); c.translate(0, 27); c.scale(1, 0.27);   // รูน้ำเรียงเป็นวง กลาง = อุ้งเท้า
  c.fillStyle = 'rgba(86,60,160,.62)'; for (const [rad, k] of [[84, 18], [60, 13]]) for (let i = 0; i < k; i++) { const a = (i / k) * TAU; c.beginPath(); c.arc(Math.cos(a) * rad, Math.sin(a) * rad, 5.6, 0, TAU); c.fill(); }
  paw(c, 0, 4, 4.4, '#FFF3FB', 0.95); c.restore();
  c.restore();
  return cv;
}
/** ฐานติดผนัง */
export function mount() {
  const [cv, c] = cvs(150, 170);
  soft(c, 9, 0.28, '#7A4FB6', (g) => g.fill(el(92, 92, 56, 66)));
  vol(c, el(88, 84, 54, 64), [34, 20, 108, 128], '#FFD98C', { b: 10, dark: '#C9812E', lo: 0.5 });
  vol(c, el(84, 84, 38, 47), [46, 37, 76, 94], '#FFF4FA', { b: 7, dark: '#B77AC4', lo: 0.35 });
  c.save(); c.translate(82, 86); c.scale(0.82, 1); paw(c, 0, 0, 2.5, '#FF9CC2', 0.95); c.restore();
  return cv;
}

// ══ ฟองน้ำถูตัวทรงเลขแปด ══ 330×230 · กลาง (165,112)
export function sponge() {
  const [cv, c] = cvs(330, 230), X = 165, Y = 108, r = rng(12);
  const blob = (g, e = 0) => { g.moveTo(X - 28, Y - 52 - e); g.bezierCurveTo(X - 56, Y - 104 - e, X - 150 - e, Y - 92 - e, X - 146 - e, Y - 6); g.bezierCurveTo(X - 148 - e, Y + 84 + e, X - 60, Y + 98 + e, X - 30, Y + 54 + e); g.quadraticCurveTo(X, Y + 38 + e, X + 30, Y + 54 + e); g.bezierCurveTo(X + 60, Y + 98 + e, X + 148 + e, Y + 84 + e, X + 146 + e, Y - 6); g.bezierCurveTo(X + 150 + e, Y - 92 - e, X + 56, Y - 104 - e, X + 28, Y - 52 - e); g.quadraticCurveTo(X, Y - 38 - e, X - 28, Y - 52 - e); g.closePath(); };
  c.save(); c.translate(0, 26); vol(c, P((p) => blob(p)), [20, 12, 290, 190], '#F6B04A', { b: 12, dark: '#C9702A', lo: 0.5 }); c.restore();   // เนื้อล่าง (ความหนา)
  const top = P((p) => blob(p)); vol(c, top, [18, 12, 294, 184], '#FFE183', { b: 14, dark: '#EFA03A', lo: 0.42, hi: 0.7 });
  c.save(); c.clip(top);
  for (let i = 0; i < 46; i++) { const x = 26 + r() * 278, y = 18 + r() * 176, q = 3 + r() * 7; if (Math.hypot(x - X + 70, (y - Y)) < 46 || Math.hypot(x - X - 70, y - Y) < 46) continue; c.fillStyle = 'rgba(226,142,44,.5)'; c.beginPath(); c.ellipse(x, y, q, q * 0.8, r(), 0, TAU); c.fill(); c.fillStyle = 'rgba(255,248,214,.9)'; c.beginPath(); c.ellipse(x + 1, y + q * 0.62, q * 0.7, q * 0.26, 0, 0, TAU); c.fill(); }
  soft(c, 7, 0.85, '#FFF9DE', (g) => { g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - 122, Y - 26); g.quadraticCurveTo(X - 110, Y - 66, X - 72, Y - 72); g.stroke(); });
  c.restore();
  for (const [x, rot] of [[X - 70, -0.14], [X + 70, 0.14]]) { soft(c, 3, 0.55, '#E2912F', (g) => paw(g, x, Y + 5, 3.4, '#E2912F', 1, rot)); paw(c, x, Y + 1, 3.4, '#FFB3C9', 0.95, rot); }
  return cv;
}

// ══ เป็ดยาง ══ 190×180 · แนวน้ำ y=140
export function duck() {
  const [cv, c] = cvs(190, 180);
  vol(c, P((p) => { p.moveTo(22, 92); p.quadraticCurveTo(8, 74, 18, 66); p.quadraticCurveTo(44, 86, 74, 88); p.quadraticCurveTo(140, 84, 168, 112); p.bezierCurveTo(176, 150, 130, 168, 92, 166); p.bezierCurveTo(42, 166, 18, 136, 22, 92); }), [10, 64, 166, 104], '#FFD95E', { b: 13, dark: '#E39A2C', lo: 0.46, hi: 0.6 });
  vol(c, el(124, 62, 47, 45), [77, 17, 94, 90], '#FFE07A', { b: 11, dark: '#E39A2C', lo: 0.38, hi: 0.7 });
  vol(c, P((p) => { p.moveTo(50, 112); p.quadraticCurveTo(92, 96, 108, 118); p.quadraticCurveTo(96, 146, 64, 142); p.quadraticCurveTo(46, 134, 50, 112); }), [46, 100, 64, 44], '#FFCB45', { b: 7, dark: '#DE8F2A' });
  vol(c, P((p) => { p.moveTo(160, 58); p.quadraticCurveTo(184, 54, 188, 66); p.quadraticCurveTo(184, 80, 158, 78); p.closePath(); }), [156, 54, 32, 26], '#FF9A5C', { b: 5, dark: '#D9602C' });
  c.fillStyle = '#4A2A3A'; c.beginPath(); c.ellipse(134, 56, 7.5, 9, 0, 0, TAU); c.fill(); c.fillStyle = WHITE; c.beginPath(); c.arc(131.500, 52, 3, 0, TAU); c.fill();
  soft(c, 4, 0.7, '#FF9AA8', (g) => { g.beginPath(); g.ellipse(142, 78, 10, 6, 0, 0, TAU); g.fill(); });
  soft(c, 3, 0.9, WHITE, (g) => { g.beginPath(); g.ellipse(104, 38, 12, 7, -0.6, 0, TAU); g.fill(); });
  return cv;
}

// ══ ผ้าขนหนูพับวางบนหัว (ตัวที่เลือกอาบ) 5 สี ══ 190×110 · ก้นผ้า y=96
export function caps() {
  return MATS.map(([mid, dk]) => {
    const [cv, c] = cvs(190, 110);
    soft(c, 5, 0.26, '#7A4FB6', (g) => { g.beginPath(); g.ellipse(95, 92, 72, 9, 0, 0, TAU); g.fill(); });
    vol(c, rr(18, 46, 154, 46, 22), [18, 46, 154, 46], mid, { b: 8, dark: dk, lo: 0.44 });
    vol(c, rr(26, 18, 138, 42, 20), [26, 18, 138, 42], mix(mid, WHITE, 0.3), { b: 7, dark: dk, lo: 0.34 });
    c.save(); c.clip(rr(18, 18, 154, 74, 20)); c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(58, 18, 8, 80); c.fillRect(124, 18, 8, 80); c.restore();
    paw(c, 95, 40, 1.4, WHITE, 0.95);
    soft(c, 2, 0.8, WHITE, (g) => { g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(36, 30); g.lineTo(50, 26); g.stroke(); });
    return cv;
  });
}

// ══ ก้อนฟอง 6 แบบ ══ 180×160 · กลาง (90,82) — เนื้อขาวนวล เงาฟ้า-ม่วงอ่อนข้างล่าง (อ่านออกแม้อยู่บนขนสีขาว)
/** ฟองใสหนึ่งเม็ด: กลางโปร่ง ขอบสว่าง แสงสะท้อนบนซ้าย + โค้งล่างขวา */
function glass(c, x, y, q) {
  const g = c.createRadialGradient(x - q * 0.2, y - q * 0.25, q * 0.1, x, y, q); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(0.5, 'rgba(255,255,255,.1)'); g.addColorStop(0.78, 'rgba(204,212,246,.2)'); g.addColorStop(0.92, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,.5)');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill();
  c.lineWidth = Math.max(0.7, q * 0.07); c.strokeStyle = 'rgba(150,158,214,.13)'; c.beginPath(); c.arc(x, y, q, 0, TAU); c.stroke();
  c.lineCap = 'round'; c.lineWidth = Math.max(0.8, q * 0.15); c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x, y, q * 0.74, 0.35, 1.35); c.stroke();
  if (q > 7) { c.lineWidth = q * 0.12; c.strokeStyle = 'rgba(255,170,210,.5)'; c.beginPath(); c.arc(x, y, q * 0.84, 2.3, 3.2); c.stroke(); c.strokeStyle = 'rgba(140,215,255,.5)'; c.beginPath(); c.arc(x, y, q * 0.84, 4.9, 5.8); c.stroke(); }
  c.fillStyle = 'rgba(255,255,255,.98)'; c.beginPath(); c.ellipse(x - q * 0.36, y - q * 0.42, q * 0.24, q * 0.14, -0.7, 0, TAU); c.fill();
}
export function foams() {
  return [0, 1, 2, 3, 4, 5].map((i) => {
    const [cv, c] = sharp(180, 160, 1.6), r = rng(i * 7 + 3), X = 90, Y = 82, L = [[0, 2, 44]];
    for (let k = 0, n = 8 + (i % 3); k < n; k++) { const a = (k / n) * TAU + r() * 0.3; L.push([Math.cos(a) * (36 + r() * 10), Math.sin(a) * (28 + r() * 7), 20 + r() * 12]); }
    const all = P((p) => L.forEach(([x, y, q]) => p.addPath(el(X + x, Y + y, q, q))));
    soft(c, 5, 0.3, '#8C86CC', (g) => { g.translate(0, 5); g.fill(all); });
    c.save(); c.globalAlpha = 0.84; c.fillStyle = '#FAFAFF'; c.fill(all); c.restore();
    c.save(); c.clip(all);
    for (const [x, y, q] of [...L].sort((a, b) => a[1] - b[1])) {   // ก้อนใหญ่ฟู ๆ ข้างหลัง
      const g = c.createRadialGradient(X + x - q * 0.3, Y + y - q * 0.42, q * 0.1, X + x, Y + y, q * 1.02); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.66, 'rgba(254,253,255,.9)'); g.addColorStop(0.88, 'rgba(242,243,254,.66)'); g.addColorStop(1, 'rgba(218,223,248,.5)');
      c.fillStyle = g; c.beginPath(); c.arc(X + x, Y + y, q, 0, TAU); c.fill();
    }
    soft(c, 10, 0.3, '#A9B4EA', (g) => { g.beginPath(); g.ellipse(X, Y + 62, 66, 18, 0, 0, TAU); g.fill(); });
    soft(c, 7, 0.9, WHITE, (g) => { for (const [x, y, q] of L) { g.beginPath(); g.ellipse(X + x - q * 0.2, Y + y - q * 0.45, q * 0.5, q * 0.3, -0.3, 0, TAU); g.fill(); } });   // ยอดก้อนรับแสงฟุ้ง
    c.restore();
    // เม็ดฟองใสหลายขนาดเบียดกันบนผิว (เล็กเยอะ ใหญ่น้อย) — แบบฟองสบู่จริง
    for (let k = 0; k < 19; k++) { const [x, y, q] = L[Math.floor(r() * L.length)], a = r() * TAU, d = Math.sqrt(r()) * q * 0.94, z = 3 + r() ** 2 * 8; glass(c, X + x + Math.cos(a) * d, Y + y + Math.sin(a) * d, z); }
    for (let k = 0; k < 3; k++) { const a = r() * TAU, d = 16 + r() * 34; glass(c, X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.75, 11 + r() * 5); }
    return cv;
  });
}

export function bubble() {
  const [cv, c] = cvs(128, 128), X = 64, q = 56;
  const g = c.createRadialGradient(X, X, q * 0.5, X, X, q); g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(0.7, 'rgba(214,236,255,.2)'); g.addColorStop(0.9, 'rgba(230,206,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,.85)'); c.fillStyle = g; c.beginPath(); c.arc(X, X, q, 0, TAU); c.fill();
  c.save(); c.clip(el(X, X, q, q)); for (const [col, a0, a1] of [['#FF9CCB', 0.1, 1.2], ['#FFE08A', 1.2, 2], ['#8FE8D6', 2, 3.1], ['#8FC6FF', 3.3, 4.4]]) soft(c, 5, 0.7, col, (h) => { h.lineWidth = 9; h.beginPath(); h.arc(X, X, q - 6, a0, a1); h.stroke(); }); c.restore();
  soft(c, 1.6, 0.98, WHITE, (h) => { h.beginPath(); h.ellipse(X - 21, X - 25, 13, 7.5, -0.75, 0, TAU); h.fill(); h.beginPath(); h.arc(X - 34, X - 8, 3.6, 0, TAU); h.fill(); h.lineWidth = 4; h.lineCap = 'round'; h.beginPath(); h.arc(X, X, q - 12, 0.5, 1.15); h.stroke(); });
  return cv;
}
void rgba; void heart;
