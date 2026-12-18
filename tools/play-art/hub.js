// tools/play-art/hub.js — หน้าแรกของ "เวลาเล่นของน้อง ๆ" (ผู้ใช้ 18 ธ.ค. 2026 · แบบ: หีบสมบัติของเล่นฝั่งซ้าย + เครื่องเกม 3 แบบฝั่งขวา)
// พู่กันชุดเดียวกับครัว/ห้องน้ำ · อบเป็นภาพ: node tools/bake-play-art.mjs hub
//   chest()  [หลังหีบ (ฝาเปิด + ข้างในหีบ), หน้าหีบ (ตัวหีบ + กุญแจ)] 1000×820 — ของเล่นวางระหว่างสองชั้นนี้
//   toys()   ของเล่นทีละชิ้น ตามลำดับ TOY_IDS (ตำแหน่งในหีบอยู่ที่ TOY_AT ใน src/town/play/hub.js)
//   cards()  กรอบเครื่องเกม [จ๊ะเอ๋ (เกมบอยม่วง), ท่วงทำนอง (เครื่องเกมมิ้นต์), คีบของ (ตู้คีบ)] — จอเจาะโปร่ง ภาพตัวอย่างเกมวางข้างหลัง
// ⚠ ขนาดภาพ/ช่องจอต้องตรงกับ HUB_ART ใน src/town/play/hub.js
import { THEMES } from '../level-bg/paint.js';

const K = THEMES.room.kit;
const { TAU, rng, rgba, mix, vgrad, glow, P, rr, el, vol, shadow, paw, heart, star5 } = K;
const WHITE = '#FFFFFF';
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const soft = (c, px, a, col, fn) => { c.save(); c.filter = `blur(${px}px)`; c.globalAlpha *= a; c.fillStyle = col; c.strokeStyle = col; fn(c); c.restore(); };
const cut = (c, p) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.fill(p); c.restore(); };
export const TOY_IDS = ['feather', 'ball', 'yarn', 'mouse'];

/** เส้นด้ายหนึ่งเส้นแบบเชือกนุ่ม: ร่องเข้ม → เนื้อด้าย → แสงกลางเส้น */
function cord(c, path, col, dark, w, a = 1) {
  c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = mix(col, dark, 0.55); c.lineWidth = w * 1.2; c.stroke(path);
  c.strokeStyle = col; c.lineWidth = w * 0.78; c.stroke(path);
  c.strokeStyle = rgba(mix(col, WHITE, 0.55), 0.75); c.lineWidth = w * 0.3; c.stroke(path);
  c.restore();
}
/** ลูกไหมพรม (18 ธ.ค. ผู้ใช้: "เส้นแปลก ๆ วาดใหม่"): เส้นด้ายพันเป็นแถบตามวงบนผิวลูกกลมจริง หมุนคนละแกน
 *  แถบหลังทับแถบก่อนเหมือนพันทับกัน · ลงแสงทรงกลมทับทั้งลูก (ซ้ายบนสว่าง ขอบล่างขวาเงา) */
export function yarnBall(c, x, y, r, col, dark, seed = 1) {
  const R = rng(seed), ball = el(x, y, r, r);
  c.save(); c.fillStyle = mix(col, dark, 0.18); c.fill(ball); c.clip(ball);
  const norm = (v) => { const l = Math.hypot(...v); return v.map((k) => k / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  // แกนของแต่ละแถบ: กระจายรอบลูก (มุมห่างกันพอดี) เอียงหาคนดูต่างกัน
  const AX = [[0.35, 0.95], [2.1, 1.15], [4.0, 0.6], [5.3, 1.3], [1.2, 0.3]];
  for (const [th0, ph0] of AX) {
    const th = th0 + (R() - 0.5) * 0.3, ph = ph0 + (R() - 0.5) * 0.15;
    const n = [Math.sin(ph) * Math.cos(th), Math.sin(ph) * Math.sin(th), Math.cos(ph)];
    const u = norm(cross(n, Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1])), v = cross(n, u);
    const k = 9, spread = 0.36, w = (r * spread * 2) / (k - 1) * 1.02;
    for (let i = 0; i < k; i++) {
      const c0 = (i / (k - 1) - 0.5) * spread * 2, rad = Math.sqrt(1 - c0 * c0), path = new Path2D();
      let on = false;
      for (let j = 0; j <= 96; j++) {
        const t = (j / 96) * TAU, px = c0 * n[0] + rad * (Math.cos(t) * u[0] + Math.sin(t) * v[0]), py = c0 * n[1] + rad * (Math.cos(t) * u[1] + Math.sin(t) * v[1]), pz = c0 * n[2] + rad * (Math.cos(t) * u[2] + Math.sin(t) * v[2]);
        if (pz < -0.04) { on = false; continue; }
        if (on) path.lineTo(x + px * r, y + py * r); else { path.moveTo(x + px * r, y + py * r); on = true; }
      }
      cord(c, path, col, dark, w);
    }
  }
  // แสงทรงกลม: ขอบลูกเข้มลง (มองเป็นลูกกลม) + ซ้ายบนสว่างนุ่ม
  let g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 1.02);
  g.addColorStop(0, rgba(WHITE, 0.34)); g.addColorStop(0.45, rgba(WHITE, 0.06)); g.addColorStop(0.78, rgba(dark, 0.08)); g.addColorStop(1, rgba(dark, 0.42));
  c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  soft(c, r * 0.12, 0.55, WHITE, (q) => { q.beginPath(); q.ellipse(x - r * 0.4, y - r * 0.46, r * 0.26, r * 0.15, -0.6, 0, TAU); q.fill(); });
  c.restore();
}
/** ปลายด้ายหลุดออกจากลูก (เส้นโค้งตามจุดควบคุม) */
export function yarnTail(c, pts, col, dark, w) { const p = new Path2D(); p.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 6) p.bezierCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3], pts[i + 4], pts[i + 5]); cord(c, p, col, dark, w); }

// ══ หีบสมบัติ ══ (วาดใหม่ 18 ธ.ค. รอบ 4 — ผู้ใช้: "ไม่ค่อยสวยน่ารัก")
// ทรงอวบมุมมน ไม้น้ำผึ้งเคลือบเงา ขอบทองครีม หมุดมุก · ข้างในบุผ้านวมลายตาราง + กระดุมมุก (ฝาชมพู · ในหีบม่วงพลัมให้ของเล่นเด่น)
// กุญแจหัวใจชมพูขอบทอง · หัวใจอัญมณีมุมบน · ลายอุ้งเท้าจาง ๆ หน้าหีบ · ขาทองกลมสองข้าง
const GOLD = '#FFD670', GOLD_D = '#C98A2E', HONEY = '#F2AE6E', HONEY_D = '#A65A2E';
/** แถบทองนูนตามทรง p */
function gold(c, p, box, b = 6, tube = false) {
  vol(c, p, box, GOLD, { b, dark: GOLD_D, hi: 0.85, lo: 0.5 });
  if (!tube) return;   // แถบยาว: แสงเงาแบบท่อกลม (เส้นแสงบน + เงาล่าง อยู่ในแถบ)
  const [x, y, w, h] = box; c.save(); c.clip(p);
  soft(c, h * 0.1, 0.6, WHITE, (g) => g.fill(rr(x + h * 0.5, y + h * 0.16, w - h, h * 0.15, h * 0.08)));
  soft(c, h * 0.14, 0.32, '#A0601A', (g) => g.fillRect(x, y + h * 0.74, w, h * 0.3));
  c.restore();
}
/** หมุดมุกกลม */
const pearl = (c, x, y, r = 8) => vol(c, el(x, y, r, r), [x - r, y - r, r * 2, r * 2], '#FFF7EE', { b: Math.max(2, r * 0.3), dark: '#E0A2B6', hi: 0.95, lo: 0.5 });
/** ประกายขาวสี่แฉกเล็ก ๆ บนผิวมันวาว (วางในทรงเท่านั้น) */
function glint(c, x, y, r) { c.save(); c.fillStyle = rgba(WHITE, 0.95); c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x + r * 0.14, y - r * 0.14, x + r, y); c.quadraticCurveTo(x + r * 0.14, y + r * 0.14, x, y + r); c.quadraticCurveTo(x - r * 0.14, y + r * 0.14, x - r, y); c.quadraticCurveTo(x - r * 0.14, y - r * 0.14, x, y - r); c.fill(); c.restore(); }
/** หลายเหลี่ยมมุมมน (r ต่อมุม) */
function rpoly(pts, r) {
  return P((p) => {
    const n = pts.length, mid = (u, v) => [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
    p.moveTo(...mid(pts[n - 1], pts[0]));
    for (let i = 0; i < n; i++) { const u = pts[i], v = pts[(i + 1) % n]; p.arcTo(u[0], u[1], ...mid(u, v), Array.isArray(r) ? r[i] : r); }
    p.closePath();
  });
}
/** หัวใจอัญมณีมันวาว */
function heartGem(c, x, y, sz, col, dark) {
  const h = heart(x, y, sz);
  soft(c, Math.max(2, sz * 0.22), 0.35, '#6A2450', (g) => { g.save(); g.translate(sz * 0.08, sz * 0.18); g.fill(h); g.restore(); });
  vol(c, h, [x - sz * 1.5, y - sz * 1.05, sz * 3, sz * 1.95], col, { b: Math.max(2, sz * 0.2), dark, hi: 0.9, lo: 0.45 });
  c.save(); c.clip(h); soft(c, Math.max(1, sz * 0.06), 0.9, WHITE, (g) => { g.beginPath(); g.ellipse(x - sz * 0.55, y - sz * 0.42, sz * 0.28, sz * 0.15, -0.6, 0, TAU); g.fill(); }); c.restore();
}
/** ผ้านวมลายตาราง: ร่องเย็บทแยงสองทาง (ร่องเข้มคู่ขอบสว่าง) + ลักยิ้มกระดุมมุกตรงจุดตัด */
function quilt(c, p, [x, y, w, h], top, bot, seam, step, btn) {
  c.save(); c.fillStyle = vgrad(c, y, y + h, [[0, top], [1, bot]]); c.fill(p); c.clip(p);
  // พองนุ่มกลางช่อง: แสงจาง ๆ ทุกช่องเพชร
  for (let m = 0; m * step / 2 < h + step; m++) for (let k = -step; k < w + step; k += step) {
    const px = x + k + ((m % 2) * step) / 2, py = y + (m * step) / 2 + step / 2;
    soft(c, step * 0.22, 0.22, WHITE, (g) => { g.beginPath(); g.ellipse(px, py - step * 0.08, step * 0.26, step * 0.16, 0, 0, TAU); g.fill(); });
  }
  for (const sg of [-1, 1]) for (let k = -h - step; k < w + h + step; k += step) {
    const x0 = x + k;
    soft(c, 1.6, 0.5, seam, (g) => { g.lineWidth = 3.4; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + sg * h, y + h); g.stroke(); });
    soft(c, 1.6, 0.45, WHITE, (g) => { g.lineWidth = 2.6; g.beginPath(); g.moveTo(x0 + 4, y); g.lineTo(x0 + 4 + sg * h, y + h); g.stroke(); });
  }
  for (let m = 0; (m * step) / 2 <= h; m++) for (let k = -step; k <= w + step; k += step) {
    const px = x + k + ((m % 2) * step) / 2, py = y + (m * step) / 2;
    soft(c, 5, 0.42, seam, (g) => { g.beginPath(); g.arc(px, py + 2, btn * 1.9, 0, TAU); g.fill(); });
    pearl(c, px, py, btn);
  }
  c.restore();
}
/** แผ่นไม้ลายเสี้ยนในทรง p */
function planks(c, p, [x, y, w, h], col, rows, { dark = HONEY_D } = {}) {
  c.save(); c.fillStyle = vgrad(c, y, y + h, [[0, mix(col, WHITE, 0.16)], [0.6, col], [1, mix(col, dark, 0.22)]]); c.fill(p); c.clip(p);
  for (let i = 1; i < rows; i++) { const yy = y + (h * i) / rows; soft(c, 2.4, 0.42, dark, (g) => g.fillRect(x, yy - 2, w, 4)); soft(c, 2, 0.5, '#FFE9CF', (g) => g.fillRect(x, yy + 3, w, 3)); }
  const r = rng(Math.round(x + y)); for (let i = 0; i < 30; i++) { const yy = y + r() * h, xx = x + r() * w; c.strokeStyle = rgba(dark, 0.12); c.lineWidth = 2; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 60, yy + (r() - 0.5) * 8, xx + 150, yy + (r() - 0.5) * 6); c.stroke(); }
  c.restore();
}
export function chest() {
  const W = 1000, H = 820, [B, b] = cvs(W, H), [F, f] = cvs(W, H);
  const LT = 40, LB = 290, BT = 452, BB = 778;   // ฝา: บน/ล่าง · ตัวหีบ: บน/ล่าง
  // ── หลัง: ฝาเปิด (ด้านในบุผ้านวมชมพู) + ข้างในหีบ (ผ้านวมม่วงพลัม) ──
  shadow(b, 500, BB + 26, 476, 26, 0.3);
  const lid = rpoly([[24, LT], [976, LT], [908, LB], [92, LB]], [34, 34, 16, 16]);
  gold(b, lid, [24, LT, 952, LB - LT], 8);
  const lidIn = rpoly([[84, LT + 42], [916, LT + 42], [868, LB - 14], [132, LB - 14]], 20);
  quilt(b, lidIn, [84, LT + 42, 832, LB - LT - 56], '#FFE1EC', '#F2A9C9', '#C2578E', 66, 5);
  soft(b, 12, 0.5, '#7A2A5A', (g) => { g.lineWidth = 22; g.stroke(lidIn); });
  for (const x of [72, 196, 320, 680, 804, 928]) pearl(b, x, LT + 21, 7.5);
  // หัวเข็มขัดทองกลางฝา + หัวใจชมพู
  gold(b, rr(452, LT - 14, 96, 120, 34), [452, LT - 14, 96, 120], 7);
  heartGem(b, 500, LT + 50, 22, '#FF8DBA', '#C8407E');
  // ข้างในหีบ
  const inner = P((p) => { p.moveTo(92, LB); p.lineTo(908, LB); p.lineTo(952, BT + 8); p.lineTo(48, BT + 8); p.closePath(); });
  quilt(b, inner, [48, LB, 904, BT - LB + 8], '#B88AD6', '#6F4492', '#3C1A58', 74, 4.5);
  for (const sg of [-1, 1]) { const x0 = sg < 0 ? 48 : 952, x1 = sg < 0 ? 140 : 860; b.save(); b.fillStyle = 'rgba(46,18,70,.5)'; b.beginPath(); b.moveTo(x0, BT + 8); b.lineTo(sg < 0 ? 92 : 908, LB); b.lineTo(x1, LB + 30); b.lineTo(x1, BT + 8); b.closePath(); b.fill(); b.restore(); }
  soft(b, 22, 0.55, '#24103A', (g) => g.fillRect(60, BT - 44, 880, 64));
  soft(b, 10, 0.55, '#2A1040', (g) => g.fillRect(100, LB - 4, 800, 14));
  // ขอบผนังข้างหีบ (ผู้ใช้ 18 ธ.ค.: ช่องม่วงดูตัด ๆ ต้องมีขอบกั้น) — แถบทองเฉียงจากมุมล่างฝาลงไปใต้แถบปากหีบ
  for (const sg of [-1, 1]) {
    const X = (x) => (sg < 0 ? x : 1000 - x);
    const pts = [[X(78), LB - 14], [X(114), LB - 14], [X(62), BT - 6], [X(22), BT - 6]];
    const bar = rpoly(sg < 0 ? pts : [pts[1], pts[0], pts[3], pts[2]], [12, 12, 10, 10]);
    soft(b, 9, 0.45, '#24103A', (g) => { g.save(); g.translate(-sg * 9, 6); g.fill(bar); g.restore(); });   // เงาตกลงบนผ้าม่วง
    gold(b, bar, [X(sg < 0 ? 22 : 114), LB - 14, 92, BT - LB + 8], 6);
    b.save(); b.clip(bar);
    soft(b, 3.5, 0.75, WHITE, (g) => { g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(X(92), LB - 2); g.lineTo(X(42), BT - 18); g.stroke(); });
    b.restore();
    pearl(b, X(68), (LB + BT) / 2 - 6, 7);
  }
  // ไหมพรมสีส้มกองอยู่หลังหีบ (ประดับ ไม่ใช่ปุ่ม)
  const yx = 660, yy = BT - 4, yr = 88;
  yarnTail(b, [yx + 56, yy - 118, yx + 120, yy - 220, yx + 170, yy - 160, yx + 140, yy - 240, yx + 120, yy - 290, yx + 200, yy - 300, yx + 196, yy - 262], '#FFB47A', '#C9622E', 8);
  yarnBall(b, yx, yy - yr * 0.7, yr, '#FFB47A', '#C9622E', 5);

  // ── หน้า: ขาทองกลม → ตัวหีบทรงอวบ ──
  for (const x of [134, 866]) { gold(f, el(x, BB + 6, 56, 28), [x - 56, BB - 22, 112, 56], 6); }
  const body = P((p) => { p.moveTo(40, BT); p.lineTo(960, BT); p.quadraticCurveTo(978, BT + 150, 966, BB - 66); p.quadraticCurveTo(960, BB, 894, BB); p.lineTo(106, BB); p.quadraticCurveTo(40, BB, 34, BB - 66); p.quadraticCurveTo(22, BT + 150, 40, BT); p.closePath(); });
  planks(f, body, [22, BT, 956, BB - BT], HONEY, 3);
  f.save(); f.clip(body);
  soft(f, 26, 0.42, '#FFF3DC', (g) => { g.beginPath(); g.ellipse(320, BT + 118, 250, 44, -0.04, 0, TAU); g.fill(); });
  soft(f, 34, 0.34, '#7A3214', (g) => { g.beginPath(); g.ellipse(900, BB - 60, 150, 170, 0, 0, TAU); g.fill(); });
  soft(f, 30, 0.22, '#7A3214', (g) => g.fillRect(0, BB - 70, W, 80));
  // ลายอุ้งเท้าทาสีครีมจาง ๆ สองข้างกุญแจ
  paw(f, 250, BT + 196, 3.1, '#FFF1DE', 0.5, -0.22); paw(f, 750, BT + 196, 3.1, '#FFF1DE', 0.5, 0.22);
  paw(f, 330, BT + 262, 1.6, '#FFF1DE', 0.42, -0.1); paw(f, 670, BT + 262, 1.6, '#FFF1DE', 0.42, 0.1);
  f.restore();
  // เสาทองสองข้าง (ผู้ใช้ 18 ธ.ค.: ข้างหีบเติมเหลืองให้เต็ม) — ขอบนอกตามเส้นโค้งตัวหีบพอดี กว้าง PW
  const qb = (a, k, z, t) => [(1 - t) ** 2 * a[0] + 2 * t * (1 - t) * k[0] + t * t * z[0], (1 - t) ** 2 * a[1] + 2 * t * (1 - t) * k[1] + t * t * z[1]];
  const PW = 58, side = [];
  for (let i = 0; i <= 24; i++) side.push(qb([40, BT], [22, BT + 150], [34, BB - 66], i / 24));
  for (let i = 1; i <= 12; i++) side.push(qb([34, BB - 66], [40, BB], [106, BB], (i / 12) * 0.56));
  for (const sg of [-1, 1]) {
    const X = (x) => (sg < 0 ? x : 1000 - x);
    const post = P((p) => { side.forEach(([x, y], i) => (i ? p.lineTo(X(x), y) : p.moveTo(X(x), y))); for (let i = side.length - 1; i >= 0; i--) p.lineTo(X(side[i][0] + PW), side[i][1]); p.closePath(); });
    f.save(); f.clip(body);
    soft(f, 10, 0.4, '#7A3214', (g) => { g.save(); g.translate(-sg * 10, 0); g.fill(post); g.restore(); });   // เงานุ่มลงเนื้อไม้
    gold(f, post, [X(sg < 0 ? 22 : 22 + PW + 20), BT, PW + 20, BB - BT], 7);
    f.clip(post);
    soft(f, 5, 0.6, WHITE, (g) => { g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); side.forEach(([x, y], i) => (i ? g.lineTo(X(x + PW * 0.36), y) : g.moveTo(X(x + PW * 0.36), y))); g.stroke(); });
    if (sg > 0) soft(f, 16, 0.22, '#A0601A', (g) => g.fill(post));   // ฝั่งขวาโดนแสงน้อยกว่า ให้เข้ากับเงาเนื้อไม้
    f.restore();
  }
  // ขอบทอง: แถบปากหีบ (เม็ดยาวปลายมน) · แถบล่าง · แผ่นมุมโค้ง · สายคาดลงมาถึงกุญแจ
  gold(f, rr(470, BT + 4, 60, 96, 20), [470, BT + 4, 60, 96], 5);
  f.save(); f.clip(rr(470, BT + 4, 60, 96, 20)); soft(f, 4, 0.55, WHITE, (g) => g.fill(rr(480, BT + 14, 10, 70, 5))); f.restore();
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    const x = sx < 0 ? 34 : 966, y = sy < 0 ? BT + 14 : BB - 40;
    const plate = P((p) => { p.moveTo(x, y); p.lineTo(x - sx * 132, y); p.bezierCurveTo(x - sx * 128, y - sy * 64, x - sx * 70, y - sy * 118, x - sx * 2, y - sy * 128); p.closePath(); });
    gold(f, plate, [Math.min(x, x - sx * 132), Math.min(y, y - sy * 128), 132, 128], 6);
  }
  gold(f, rr(16, BT - 32, 968, 54, 27), [16, BT - 32, 968, 54], 7, true);
  gold(f, rr(26, BB - 46, 948, 48, 24), [26, BB - 46, 948, 48], 6, true);
  for (const x of [84, 204, 324, 676, 796, 916]) { pearl(f, x, BT - 5, 8.5); pearl(f, x, BB - 22, 7.5); }
  for (const x of [56, 944]) pearl(f, x, (BT + BB) / 2 - 12, 8);
  heartGem(f, 92, BT + 62, 17, '#FFA6CB', '#D0508C'); heartGem(f, 908, BT + 62, 17, '#C9A8FF', '#7E58D0');
  heartGem(f, 92, BB - 92, 13, '#8EE3F0', '#3E9EBA'); heartGem(f, 908, BB - 92, 13, '#FFE08A', '#D4943A');
  // กุญแจหัวใจชมพูขอบทอง
  const lx = 500, ly = BT + 176;
  f.save(); f.lineCap = 'round'; f.lineWidth = 20; f.strokeStyle = GOLD_D; f.beginPath(); f.arc(lx, ly - 40, 40, Math.PI * 1.02, Math.PI * 1.98); f.stroke(); f.lineWidth = 12; f.strokeStyle = '#FFE7A6'; f.stroke(); f.restore();
  const lockO = heart(lx, ly, 74), lockI = heart(lx, ly + 3, 59);
  soft(f, 12, 0.4, '#5A2410', (g) => { g.save(); g.translate(6, 12); g.fill(lockO); g.restore(); });
  vol(f, lockO, [lx - 111, ly - 78, 222, 145], GOLD, { b: 8, dark: GOLD_D, hi: 0.9, lo: 0.45 });
  vol(f, lockI, [lx - 89, ly - 59, 178, 115], '#FF8DBA', { b: 8, dark: '#BC3A78', hi: 0.85, lo: 0.5 });
  f.save(); f.clip(lockI); soft(f, 4, 0.85, WHITE, (g) => { g.beginPath(); g.ellipse(lx - 44, ly - 22, 20, 11, -0.55, 0, TAU); g.fill(); }); f.restore();
  f.fillStyle = '#6A1E4E'; f.beginPath(); f.arc(lx, ly + 6, 13, 0, TAU); f.fill(); f.beginPath(); f.moveTo(lx - 7, ly + 12); f.lineTo(lx + 7, ly + 12); f.lineTo(lx + 4.5, ly + 40); f.lineTo(lx - 4.5, ly + 40); f.closePath(); f.fill();
  // ประกายบนทอง/กุญแจ
  glint(f, 60, BT - 14, 11); glint(f, 942, BB - 30, 9); glint(f, lx - 30, ly - 40, 9); glint(b, 46, LT + 14, 9);
  return [B, F];
}

// ══ ของเล่น ══ แต่ละชิ้นมีขนาดภาพของตัวเอง (HUB_ART.toys)
function feather() {
  const [cv, c] = cvs(460, 440);
  // ด้ามไม้ฟ้าเฉียง
  c.save(); c.lineCap = 'round'; for (const [col, w, d] of [['#2C5DA8', 22, 2], ['#4F8BE0', 18, 0], ['rgba(255,255,255,.6)', 5, -5]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(430 + d, 430); c.lineTo(214 + d, 34); c.stroke(); } c.restore();
  vol(c, el(214, 30, 13, 13), [201, 17, 26, 26], '#BFD8FF', { b: 3 });
  // เชือก + ขนนกสามสี
  c.save(); c.strokeStyle = '#7E8CB8'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(214, 34); c.bezierCurveTo(160, 40, 150, 120, 136, 150); c.stroke(); c.restore();
  vol(c, el(132, 160, 16, 16), [116, 144, 32, 32], '#AFC7EE', { b: 3, dark: '#5568A0' });
  const plume = (rot, len, col, w) => { c.save(); c.translate(124, 176); c.rotate(rot); const p = P((q) => { q.moveTo(0, 0); q.bezierCurveTo(-w, len * 0.3, -w * 0.9, len * 0.8, 0, len); q.bezierCurveTo(w * 0.9, len * 0.8, w, len * 0.3, 0, 0); }); vol(c, p, [-w, 0, w * 2, len], col, { b: 5, hi: 0.5 }); c.save(); c.clip(p); c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; for (let i = 1; i < 9; i++) { const y = (len * i) / 9; c.beginPath(); c.moveTo(0, y - 10); c.lineTo(-w, y + 8); c.moveTo(0, y - 10); c.lineTo(w, y + 8); c.stroke(); } c.restore(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(0, 4); c.lineTo(0, len - 8); c.stroke(); c.restore(); };
  plume(0.95, 150, '#5FD6C9', 26); plume(0.55, 170, '#FFD25E', 28); plume(0.2, 160, '#FF8FB8', 28); plume(-0.15, 140, '#FFB0CF', 24); plume(1.3, 120, '#9BE8C9', 22);
  return cv;
}
function ballToy() {
  const [cv, c] = cvs(200, 200), x = 100, y = 104, r = 84;
  vol(c, el(x, y, r, r), [x - r, y - r, r * 2, r * 2], '#F2C25A', { b: 12, dark: '#A86A1C', hi: 0.8, lo: 0.5 });
  c.save(); c.clip(el(x, y, r, r)); c.lineWidth = 9; c.strokeStyle = '#C98A2E'; c.beginPath(); c.ellipse(x, y - 6, r, 22, 0, 0, TAU); c.stroke(); c.strokeStyle = '#FFE39A'; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y - 9, r, 22, 0, Math.PI, TAU); c.stroke();
  soft(c, 10, 0.85, WHITE, (g) => { g.beginPath(); g.ellipse(x - 34, y - 40, 22, 14, -0.6, 0, TAU); g.fill(); }); c.restore();
  c.fillStyle = '#5A3412'; c.beginPath(); c.arc(x, y + 34, 13, 0, TAU); c.fill(); c.fillRect(x - 4, y + 34, 8, 40);
  vol(c, rr(x - 18, y - r - 12, 36, 26, 12), [x - 18, y - r - 12, 36, 26], '#F5CF6A', { b: 3, dark: '#A86A1C' });
  return cv;
}
function yarnToy() {
  const [cv, c] = cvs(240, 220), x = 112, y = 118, r = 96;
  yarnTail(c, [x + 64, y + 60, x + 118, y + 98, x + 98, y + 30, x + 116, y + 10], '#FFB8D2', '#C9448C', 8);
  yarnBall(c, x, y, r, '#FFB8D2', '#C9448C', 3);
  return cv;
}
function mouseToy() {
  const [cv, c] = cvs(380, 250);
  // หางเชือกถักชมพู
  c.save(); c.lineCap = 'round'; for (const [col, w] of [['#E58FA8', 13], ['#FFC2D2', 9]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(150, 150); c.bezierCurveTo(80, 140, 60, 200, 30, 222); c.stroke(); } c.restore();
  for (let i = 0; i < 6; i++) { const t = i / 6, x = 150 - 120 * t, y = 150 + 72 * t * t; c.strokeStyle = 'rgba(200,100,130,.5)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x - 5, y - 5); c.lineTo(x + 5, y + 5); c.stroke(); }
  const body = P((p) => { p.moveTo(130, 160); p.bezierCurveTo(110, 70, 250, 20, 330, 74); p.quadraticCurveTo(372, 104, 352, 132); p.quadraticCurveTo(300, 178, 200, 180); p.quadraticCurveTo(140, 182, 130, 160); });
  vol(c, body, [110, 40, 262, 142], '#A9C3D3', { b: 12, dark: '#5E7E96', lo: 0.4 });
  c.save(); c.clip(body); c.strokeStyle = 'rgba(70,96,120,.55)'; c.lineWidth = 3; c.setLineDash([8, 7]); c.beginPath(); c.moveTo(150, 120); c.bezierCurveTo(200, 70, 270, 60, 320, 92); c.stroke(); c.restore();
  vol(c, el(268, 70, 34, 30, -0.3), [234, 40, 68, 60], '#B8CFDD', { b: 5, dark: '#5E7E96' }); c.fillStyle = '#FFB3C6'; c.beginPath(); c.ellipse(268, 72, 19, 16, -0.3, 0, TAU); c.fill();
  c.fillStyle = '#2A2238'; c.beginPath(); c.arc(320, 104, 10, 0, TAU); c.fill(); c.fillStyle = WHITE; c.beginPath(); c.arc(317, 100, 3.5, 0, TAU); c.fill();
  c.fillStyle = '#FF8FB0'; c.beginPath(); c.arc(356, 124, 8, 0, TAU); c.fill();
  return cv;
}
export const toys = () => [feather(), ballToy(), yarnToy(), mouseToy()];

// ══ เครื่องเกม (กรอบ) ══ จอเจาะโปร่ง
function handheld(col, dark, scr, deco) {
  const W = 380, H = 450, [cv, c] = cvs(W, H);
  shadow(c, W / 2, H - 16, 170, 14, 0.3);
  const body = rr(16, 10, W - 32, H - 34, 34);
  vol(c, body, [16, 10, W - 32, H - 34], col, { b: 14, dark, lo: 0.36 });
  soft(c, 18, 0.5, WHITE, (g) => { g.beginPath(); g.ellipse(70, 120, 18, 90, 0, 0, TAU); g.fill(); });
  const [sx, sy, sw, sh] = scr;
  vol(c, rr(sx - 18, sy - 18, sw + 36, sh + 36, 22), [sx - 18, sy - 18, sw + 36, sh + 36], mix(col, WHITE, 0.55), { b: 8, dark, lo: 0.3 });
  cut(c, rr(sx, sy, sw, sh, 14));
  soft(c, 6, 0.5, mix(dark, '#000000', 0.2), (g) => { g.lineWidth = 6; g.strokeRect(sx - 2, sy - 2, sw + 4, sh + 4); });
  deco(c, W, H);
  return cv;
}
export const SCREENS = { peek: [44, 40, 292, 236], melody: [44, 40, 292, 236], claw: [92, 150, 336, 440] };
export function cards() {
  const peek = handheld('#D9A8F2', '#8C5BC4', SCREENS.peek, (c, W) => {
    // ปุ่มกากบาท + ปุ่มกลมสี่ปุ่ม
    const dx = 98, dy = 352; for (const [w, h] of [[30, 92], [92, 30]]) vol(c, rr(dx - w / 2, dy - h / 2, w, h, 9), [dx - 46, dy - 46, 92, 92], '#C9F3FF', { b: 5, dark: '#4FA6C8' });
    for (const [x, y] of [[W - 96, 322], [W - 126, 352], [W - 66, 352], [W - 96, 382]]) vol(c, el(x, y, 17, 17), [x - 17, y - 17, 34, 34], '#BDEFFF', { b: 4, dark: '#4FA6C8' });
    vol(c, P((p) => { p.moveTo(W / 2 - 40, 296); p.lineTo(W / 2 + 40, 296); p.lineTo(W / 2 + 28, 312); p.lineTo(W / 2 - 28, 312); p.closePath(); }), [W / 2 - 40, 296, 80, 16], '#C9F3FF', { b: 3 });
  });
  const melody = handheld('#D8F6F4', '#5FB4B0', SCREENS.melody, (c, W) => {
    for (const [x, y, r] of [[92, 350, 30], [W - 92, 372, 30]]) { vol(c, el(x, y, r, r), [x - r, y - r, r * 2, r * 2], '#FF9FBF', { b: 6, dark: '#D2509A' }); }
    for (let i = 0; i < 3; i++) vol(c, el(W - 112 + i * 20, 316, 6, 6), [W - 118 + i * 20, 310, 12, 12], '#FFB3CC', { b: 2 });
    vol(c, rr(64, 398, 18, 18, 4), [64, 398, 18, 18], '#FFB3CC', { b: 2 });
    for (const [x, y] of [[26, 120], [W - 26, 300]]) vol(c, heart(x, y, 16), [x - 18, y - 16, 36, 32], '#FFC6D9', { b: 3 });
  });
  // ตู้คีบ: หลังคาฟ้าลายดาว ตัวตู้ไล่สีรุ้ง ฐานลายดาว จอยกับปุ่ม
  const W = 520, H = 760, [cv, c] = cvs(W, H), [sx, sy, sw, sh] = SCREENS.claw;
  shadow(c, W / 2, H - 14, 240, 16, 0.3);
  const roof = rr(14, 20, W - 28, 96, 18); vol(c, roof, [14, 20, W - 28, 96], '#7FD6F2', { b: 9, dark: '#3E8EC0' });
  c.save(); c.clip(roof); const r = rng(9); for (let i = 0; i < 9; i++) { c.globalAlpha = 0.6; c.fillStyle = ['#B8F0FF', '#D7FFC9', '#FFFFFF'][i % 3]; c.fill(star5(40 + r() * (W - 80), 40 + r() * 60, 14 + r() * 18, r())); } c.restore();
  const cab = P((p) => { p.rect(40, 116, W - 80, 520); });
  c.save(); c.fillStyle = (() => { const g = c.createLinearGradient(40, 0, W - 40, 0); g.addColorStop(0, '#8EE3F6'); g.addColorStop(0.2, '#C8F7C8'); g.addColorStop(0.5, '#FFF7C4'); g.addColorStop(0.8, '#C8F7C8'); g.addColorStop(1, '#8EE3F6'); return g; })(); c.fill(cab); c.clip(cab); soft(c, 14, 0.5, WHITE, (g) => g.fillRect(60, 116, 30, 520)); soft(c, 14, 0.4, '#3E8EC0', (g) => g.fillRect(W - 80, 116, 30, 520)); c.restore();
  vol(c, rr(sx - 16, sy - 16, sw + 32, sh + 32, 14), [sx - 16, sy - 16, sw + 32, sh + 32], '#FFFBE8', { b: 7, dark: '#C9B06A', lo: 0.3 });
  cut(c, rr(sx, sy, sw, sh, 8));
  // แผงควบคุม
  const deck = P((p) => { p.moveTo(14, 640); p.lineTo(W - 14, 640); p.lineTo(W - 30, 590); p.lineTo(30, 590); p.closePath(); }); vol(c, deck, [14, 590, W - 28, 50], '#C8F3D6', { b: 6, dark: '#5FAE88' });
  for (const x of [180, 252]) { vol(c, el(x, 604, 30, 13), [x - 30, 591, 60, 26], '#2FA6E0', { b: 4, dark: '#1A6EA8' }); }
  c.save(); c.lineCap = 'round'; c.strokeStyle = '#FFF3C0'; c.lineWidth = 10; c.beginPath(); c.moveTo(400, 612); c.lineTo(400, 556); c.stroke(); c.restore(); vol(c, el(400, 612, 34, 10), [366, 602, 68, 20], '#FFF3C0', { b: 3 }); vol(c, el(400, 540, 28, 28), [372, 512, 56, 56], '#2FA6E0', { b: 6, dark: '#1A6EA8' });
  const base = rr(14, 640, W - 28, 100, 10); c.save(); c.fillStyle = vgrad(c, 640, 740, [[0, '#9EE7F5'], [1, '#6CC6E8']]); c.fill(base); c.clip(base); const r2 = rng(3); for (let i = 0; i < 26; i++) { c.globalAlpha = 0.4 + r2() * 0.5; c.fillStyle = WHITE; c.beginPath(); c.arc(30 + r2() * (W - 60), 650 + r2() * 80, 1.5 + r2() * 3, 0, TAU); c.fill(); } c.globalAlpha = 0.85; c.fillStyle = '#FFF3A6'; c.fill(star5(70, 690, 26)); c.fillStyle = '#B8F0FF'; c.fill(star5(W - 90, 700, 30)); c.restore();
  return [peek, melody, cv];
}
