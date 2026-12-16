// tools/feed-art/items.js — ของบนโต๊ะในหน้าให้อาหาร (ผู้ใช้ 17 ธ.ค. 2026): โต๊ะผ้าลายตาราง · ชามหูแมว 5 สี · ถุงข้าวเม็ด 2 ขนาด · เม็ดข้าว
// พู่กันชุดเดียวกับครัว (ทรงอวบ แสงเงาในเนื้อ ไม่มีเส้นขอบตัด) · วาดครั้งเดียวเป็นภาพ: node tools/bake-feed-art.mjs → public/feed/*.webp
// ปลา แซลมอน เขียง มีด = fish.js
// ⚠ พิกัด/ขนาดของแต่ละชิ้นต้องตรงกับตาราง ART ใน src/town/feed/art.js
import { THEMES } from '../level-bg/paint.js';

const K = THEMES.room.kit;
const { TAU, rng, rgba, mix, vgrad, P, rr, el, vol, paw, heart, star5 } = K;
const WHITE = '#FFFFFF';
export const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
export const soft = (c, px, a, col, fn) => { c.save(); c.filter = `blur(${px}px)`; c.globalAlpha *= a; c.fillStyle = col; c.strokeStyle = col; fn(c); c.restore(); };

// ══ โต๊ะผ้าลายตารางพีช ══ 2120×760 · ขอบหลัง y=24 · ขอบหน้า y=262
export function table() {
  const [cv, c] = cvs(2120, 760), BK = 24, FR = 262, H = 760, L0 = 196, R0 = 1924, L1 = 34, R1 = 2086;
  const xl = (y) => L0 + (L1 - L0) * Math.min(1, (y - BK) / (FR - BK)), xr = (y) => R0 + (R1 - R0) * Math.min(1, (y - BK) / (FR - BK));
  const top = P((p) => { p.moveTo(L0 + 26, BK); p.lineTo(R0 - 26, BK); p.quadraticCurveTo(R0 + 4, BK + 2, R0 + 22, BK + 30); p.lineTo(R1 + 8, FR - 26); p.quadraticCurveTo(R1 + 16, FR + 6, R1 - 14, FR + 14); p.lineTo(L1 + 14, FR + 14); p.quadraticCurveTo(L1 - 16, FR + 6, L1 - 8, FR - 26); p.lineTo(L0 - 22, BK + 30); p.quadraticCurveTo(L0 - 4, BK + 2, L0 + 26, BK); });
  const cols = 15, cream = '#FFF9EC', pe = '#FF9C8B';
  // ผ้าด้านหน้าที่ห้อยลง (จีบ)
  const hem = P((p) => { p.moveTo(L1 - 8, FR); p.lineTo(R1 + 8, FR); p.lineTo(R1 + 2, H); p.lineTo(L1 - 2, H); p.closePath(); });
  c.save(); c.fillStyle = cream; c.fill(hem); c.clip(hem);
  for (let i = 0; i < cols; i += 2) {
    const a = i / cols, b = (i + 1) / cols, w = R1 - L1, wob = (k) => Math.sin(k * 23) * 7;
    c.fillStyle = rgba(pe, 0.46); c.beginPath(); c.moveTo(L1 + w * a, FR); c.lineTo(L1 + w * b, FR);
    c.quadraticCurveTo(L1 + w * b + wob(b), (FR + H) / 2, L1 + w * b - wob(b) * 0.6, H); c.lineTo(L1 + w * a - wob(a) * 0.6, H); c.quadraticCurveTo(L1 + w * a + wob(a), (FR + H) / 2, L1 + w * a, FR); c.fill();
  }
  for (const [y, h] of [[FR + 66, 92], [FR + 250, 92], [FR + 434, 92]]) {
    c.fillStyle = rgba(pe, 0.42); c.beginPath();
    for (let i = 0; i <= 40; i++) c.lineTo(L1 - 20 + i * (R1 - L1 + 40) / 40, y + Math.sin(i * 0.95) * 5);
    for (let i = 40; i >= 0; i--) c.lineTo(L1 - 20 + i * (R1 - L1 + 40) / 40, y + h + Math.sin(i * 0.95 + 0.4) * 5);
    c.fill();
  }
  for (let i = 1; i < cols; i += 2) for (const y of [FR + 204, FR + 388]) paw(c, L1 + (R1 - L1) * (i + 0.5) / cols, y, 1.5, '#FFC3B4', 0.7, (i % 4 - 1) * 0.12);   // อุ้งเท้าปักในช่องครีม
  for (let i = 0; i < 19; i++) {   // จีบผ้า: เงา/แสงแนวตั้งนุ่ม
    const x = L1 + 30 + i * 110 + Math.sin(i * 2.1) * 26;
    soft(c, 15, 0.26, '#C4567A', (g) => { g.lineWidth = 24; g.beginPath(); g.moveTo(x, FR + 40); g.quadraticCurveTo(x + 10, FR + 240, x - 8, H + 20); g.stroke(); });
    soft(c, 11, 0.6, WHITE, (g) => { g.lineWidth = 18; g.beginPath(); g.moveTo(x + 44, FR + 30); g.quadraticCurveTo(x + 52, FR + 240, x + 38, H + 20); g.stroke(); });
  }
  c.fillStyle = vgrad(c, FR, H, [[0, 'rgba(190,80,120,.22)'], [0.16, 'rgba(190,80,120,.02)'], [1, 'rgba(230,110,130,.12)']]); c.fillRect(0, FR, 2120, H - FR); c.restore();
  // หน้าโต๊ะ: ตารางตามแนวลึก
  c.save(); c.fillStyle = cream; c.fill(top); c.clip(top);
  const px = (k, y) => xl(y) - 26 + (xr(y) - xl(y) + 52) * k;
  for (let i = 0; i < cols; i += 2) { c.fillStyle = rgba(pe, 0.46); c.beginPath(); c.moveTo(px(i / cols, BK), BK); c.lineTo(px((i + 1) / cols, BK), BK); c.lineTo(px((i + 1) / cols, FR + 16), FR + 16); c.lineTo(px(i / cols, FR + 16), FR + 16); c.fill(); }
  for (const [a, b] of [[BK + 22, BK + 54], [BK + 92, BK + 138], [BK + 190, BK + 246]]) {
    c.fillStyle = rgba(pe, 0.42); c.beginPath();
    for (let i = 0; i <= 40; i++) c.lineTo(px(i / 40, a), a + Math.sin(i * 0.8) * 2.5);
    for (let i = 40; i >= 0; i--) c.lineTo(px(i / 40, b), b + Math.sin(i * 0.8 + 0.5) * 3);
    c.fill();
  }
  c.fillStyle = vgrad(c, BK, FR, [[0, 'rgba(255,255,255,.55)'], [0.5, 'rgba(255,255,255,.1)'], [1, 'rgba(255,210,190,.1)']]); c.fillRect(0, 0, 2120, FR + 20);
  soft(c, 30, 0.6, WHITE, (g) => { g.beginPath(); g.ellipse(620, 120, 360, 46, -0.03, 0, TAU); g.fill(); });
  c.restore();
  // ขอบหน้าโต๊ะมน: แสงบน เงาล่าง
  c.save(); c.clip(P((p) => { p.rect(0, FR - 40, 2120, 110); }));
  soft(c, 5, 0.85, WHITE, (g) => { g.lineWidth = 9; g.beginPath(); g.moveTo(L1 + 4, FR + 4); g.lineTo(R1 - 4, FR + 4); g.stroke(); });
  soft(c, 8, 0.4, '#C4567A', (g) => { g.lineWidth = 13; g.beginPath(); g.moveTo(L1 + 2, FR + 24); g.lineTo(R1 - 2, FR + 24); g.stroke(); });
  c.restore();
  // ลูกไม้ครีมห้อยขอบ
  const n = 46, w = (R1 - L1 - 8) / n;
  soft(c, 5, 0.3, '#B04A78', (g) => { for (let i = 0; i < n; i++) { g.beginPath(); g.arc(L1 + 4 + w * (i + 0.5), FR + 30, w * 0.5, 0, Math.PI); g.fill(); } });
  for (let i = 0; i < n; i++) { const x = L1 + 4 + w * (i + 0.5); c.fillStyle = '#FFFDF8'; c.beginPath(); c.arc(x, FR + 22, w * 0.5, 0, Math.PI); c.fill(); c.fillStyle = 'rgba(255,170,160,.75)'; c.beginPath(); c.arc(x, FR + 31, 3.6, 0, TAU); c.fill(); }
  c.fillStyle = '#FFFDF8'; c.fill(rr(L1 - 4, FR + 12, R1 - L1 + 8, 13, 6));
  return cv;
}

// ══ ชามหูแมว ══ 460×400 · กลางปากชาม (230,158) · วงปากใน 176×46 · ก้น y=352 → [หลัง, หน้า] ต่อสี (ลำดับสี = BOWL_COLS ใน home.js)
const BOWLS = [['#FFB9D3', '#E5709F', '#FFD9E7'], ['#CDB4F6', '#8C66CF', '#E7D8FC'], ['#B9DEF6', '#5F9FD6', '#DDF0FC'], ['#FFD2A6', '#E58E4E', '#FFE8CF'], ['#B5E8CE', '#57AE88', '#DBF6E8']];
function bowl(i) {
  const [mid, dk, hi] = BOWLS[i], X = 230, Y = 158;
  const [A, a] = cvs(460, 400), [B, b] = cvs(460, 400);
  // ── หลัง: หู + ในชาม + ขอบหลัง ──
  for (const s of [-1, 1]) {
    vol(a, P((p) => { p.moveTo(X + s * 60, Y - 34); p.lineTo(X + s * 112, Y - 106); p.quadraticCurveTo(X + s * 126, Y - 126, X + s * 144, Y - 118); p.quadraticCurveTo(X + s * 160, Y - 110, X + s * 166, Y - 84); p.lineTo(X + s * 186, Y + 6); p.closePath(); }), [X + s * 120 - 66, Y - 124, 132, 130], mid, { b: 10, dark: dk, lo: 0.4 });
    vol(a, P((p) => { p.moveTo(X + s * 88, Y - 38); p.lineTo(X + s * 122, Y - 86); p.quadraticCurveTo(X + s * 131, Y - 98, X + s * 140, Y - 92); p.quadraticCurveTo(X + s * 149, Y - 86, X + s * 152, Y - 70); p.lineTo(X + s * 162, Y - 20); p.closePath(); }), [X + s * 124 - 40, Y - 98, 80, 80], '#FFA9C8', { b: 6, hi: 0.35 });
  }
  vol(a, el(X, Y, 200, 63), [X - 200, Y - 63, 400, 126], '#FFFCFA', { b: 7, dark: dk, lo: 0.3, hi: 0.9 });
  const inn = el(X, Y + 2, 176, 46);
  a.save(); a.fillStyle = vgrad(a, Y - 46, Y + 50, [[0, mix(dk, '#4A2A66', 0.34)], [0.55, mix(dk, '#5A3070', 0.06)], [1, mid]]); a.fill(inn); a.clip(inn);
  soft(a, 12, 0.55, mix(dk, '#3A1E58', 0.5), (g) => { g.lineWidth = 26; g.beginPath(); g.ellipse(X, Y - 2, 180, 48, 0, Math.PI, TAU); g.stroke(); });
  soft(a, 9, 0.55, hi, (g) => { g.beginPath(); g.ellipse(X, Y + 42, 120, 13, 0, 0, TAU); g.fill(); });
  a.restore();
  // ── หน้า: ตัวชาม + ขอบหน้า ──
  const body = P((p) => { p.moveTo(X - 196, Y + 8); p.bezierCurveTo(X - 192, Y + 96, X - 152, Y + 172, X - 104, Y + 190); p.quadraticCurveTo(X, Y + 204, X + 104, Y + 190); p.bezierCurveTo(X + 152, Y + 172, X + 192, Y + 96, X + 196, Y + 8); p.bezierCurveTo(X + 150, Y + 82, X - 150, Y + 82, X - 196, Y + 8); });
  soft(b, 9, 0.34, '#8A3A5E', (g) => { g.beginPath(); g.ellipse(X, Y + 194, 132, 13, 0, 0, TAU); g.fill(); });
  vol(b, body, [X - 196, Y, 392, 200], mid, { b: 18, dark: dk, lo: 0.5, hi: 0.55 });
  b.save(); b.clip(body);
  soft(b, 16, 0.5, mix(dk, '#7A3A80', 0.2), (g) => { g.lineWidth = 22; g.beginPath(); g.ellipse(X, Y + 12, 198, 66, 0, 0.1, Math.PI - 0.1); g.stroke(); });   // เงาใต้ขอบ
  soft(b, 13, 0.7, hi, (g) => { g.beginPath(); g.ellipse(X - 20, Y + 180, 118, 17, 0, 0, TAU); g.fill(); });   // แสงสะท้อนจากผ้า
  soft(b, 4, 0.75, WHITE, (g) => { g.lineWidth = 15; g.lineCap = 'round'; g.beginPath(); g.moveTo(X - 164, Y + 76); g.quadraticCurveTo(X - 150, Y + 122, X - 118, Y + 150); g.stroke(); });
  soft(b, 7, 0.62, '#FF86AE', (g) => { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X + s * 104, Y + 118, 26, 15, 0, 0, TAU); g.fill(); } });
  b.restore();
  soft(b, 3, 0.3, dk, (g) => paw(g, X, Y + 127, 3.5, dk, 1)); paw(b, X, Y + 123, 3.5, '#FFFDFB', 0.98);
  // ขอบหน้า (ครึ่งล่างของวงขอบ)
  const half = P((p) => { p.ellipse(X, Y, 200, 63, 0, 0, Math.PI); p.ellipse(X, Y + 2, 176, 46, 0, Math.PI, 0, true); p.closePath(); });
  vol(b, half, [X - 200, Y, 400, 64], '#FFFCFA', { b: 6, dark: dk, lo: 0.34, hi: 0.95 });
  soft(b, 1.6, 0.95, WHITE, (g) => { g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.ellipse(X, Y + 1, 188, 55, 0, 1.9, 2.75); g.stroke(); });
  return [A, B];
}
export const bowls = () => BOWLS.flatMap((_, i) => bowl(i));

// ══ เม็ดข้าว ══ 6 แบบ ช่องละ 76
export function kibbles() {
  const [cv, c] = cvs(76 * 6, 76), cols = ['#DE9248', '#CB7B3A', '#E8A85C', '#F2A088', '#B96A32', '#EFBC72'];
  const shape = [
    () => { const p = el(38, 38, 25, 23); p.addPath(P((q) => q.ellipse(38, 37, 8, 7, 0, 0, TAU, true))); return p; },
    () => P((p) => { p.moveTo(10, 38); p.bezierCurveTo(16, 18, 40, 16, 52, 34); p.lineTo(64, 22); p.quadraticCurveTo(70, 38, 64, 54); p.lineTo(52, 42); p.bezierCurveTo(40, 60, 16, 58, 10, 38); }),
    () => star5(38, 40, 31), () => heart(38, 40, 25), () => el(38, 38, 24, 22),
    () => P((p) => { p.moveTo(22, 14); p.quadraticCurveTo(38, 26, 54, 14); p.quadraticCurveTo(66, 22, 54, 38); p.quadraticCurveTo(66, 54, 54, 62); p.quadraticCurveTo(38, 50, 22, 62); p.quadraticCurveTo(10, 54, 22, 38); p.quadraticCurveTo(10, 22, 22, 14); }),
  ];
  shape.forEach((s, i) => {
    c.save(); c.translate(i * 76, 0); const p = s();
    vol(c, p, [10, 12, 56, 52], cols[i], { b: 6, dark: '#7A4526', lo: 0.6, hi: 0.5 });
    c.save(); c.clip(p); const r = rng(i + 3); c.fillStyle = 'rgba(110,60,30,.28)';
    for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(14 + r() * 48, 16 + r() * 46, 1.2 + r() * 1.5, 0, TAU); c.fill(); }
    c.restore();
    soft(c, 1.4, 0.75, WHITE, (g) => { g.beginPath(); g.ellipse(28, 27, 6, 3.4, -0.6, 0, TAU); g.fill(); });
    c.restore();
  });
  return cv;
}
/** วางเม็ดข้าวกองหนึ่งลงบนภาพ (หน้าถุง/ในปากถุง) */
function heap(c, KB, pts, s) { for (const [x, y, k, r] of pts) { c.save(); c.translate(x, y); c.rotate(r); c.drawImage(KB, (k % 6) * 76, 0, 76, 76, -s / 2, -s / 2, s, s); c.restore(); } }

// ══ ถุงข้าวเม็ด ══ [ปิด, เปิดปาก] · เล็ก 340×450 · กลาง 400×540
function catFace(c, x, y, s) {   // น้องแมวแร็กดอลตาฟ้าหน้าถุง (ตามแบบผู้ใช้)
  c.save(); c.translate(x, y); c.scale(s, s);
  for (const k of [-1, 1]) {
    vol(c, P((p) => { p.moveTo(k * 22, -46); p.lineTo(k * 62, -84); p.quadraticCurveTo(k * 74, -92, k * 77, -76); p.quadraticCurveTo(k * 82, -36, k * 70, -4); p.closePath(); }), [k * 50 - 34, -90, 68, 88], '#A78A86', { b: 8, dark: '#5F4650' });
    vol(c, P((p) => { p.moveTo(k * 36, -44); p.lineTo(k * 62, -69); p.quadraticCurveTo(k * 69, -73, k * 69, -62); p.quadraticCurveTo(k * 70, -38, k * 63, -18); p.closePath(); }), [k * 54 - 20, -74, 40, 56], '#F2B3BC', { b: 5 });
  }
  const head = P((p) => { p.moveTo(-76, 4); p.bezierCurveTo(-76, -44, -42, -62, 0, -62); p.bezierCurveTo(42, -62, 76, -44, 76, 4); p.bezierCurveTo(76, 48, 42, 64, 0, 64); p.bezierCurveTo(-42, 64, -76, 48, -76, 4); });
  vol(c, head, [-76, -62, 152, 126], '#C9AFA9', { b: 11, dark: '#6E5058', lo: 0.4 });
  c.save(); c.clip(head);
  vol(c, P((p) => { p.moveTo(0, -58); p.quadraticCurveTo(17, -22, 20, 2); p.bezierCurveTo(60, 2, 66, 30, 54, 48); p.quadraticCurveTo(26, 74, 0, 70); p.quadraticCurveTo(-26, 74, -54, 48); p.bezierCurveTo(-66, 30, -60, 2, -20, 2); p.quadraticCurveTo(-17, -22, 0, -58); }), [-60, -58, 120, 130], '#FFF8F3', { b: 7, dark: '#B08A90', lo: 0.26 });
  c.restore();
  for (const k of [-1, 1]) {
    c.fillStyle = '#3B2A35'; c.beginPath(); c.ellipse(k * 34, 2, 17.5, 18.5, 0, 0, TAU); c.fill();
    const g = c.createRadialGradient(k * 34, 8, 2, k * 34, 3, 16); g.addColorStop(0, '#A5E2FF'); g.addColorStop(0.55, '#3F9BE4'); g.addColorStop(1, '#1D4F9E');
    c.fillStyle = g; c.beginPath(); c.ellipse(k * 34, 3, 14.6, 15.6, 0, 0, TAU); c.fill();
    c.fillStyle = '#14223F'; c.beginPath(); c.ellipse(k * 34, 2, 7, 9, 0, 0, TAU); c.fill();
    c.fillStyle = WHITE; c.beginPath(); c.arc(k * 34 - 5, -4, 5, 0, TAU); c.fill(); c.beginPath(); c.arc(k * 34 + 5, 8, 2.4, 0, TAU); c.fill();
  }
  soft(c, 4, 0.7, '#FF9DB6', (g) => { for (const k of [-1, 1]) { g.beginPath(); g.ellipse(k * 50, 27, 12, 7, 0, 0, TAU); g.fill(); } });
  vol(c, P((p) => { p.moveTo(-8, 18); p.quadraticCurveTo(0, 14, 8, 18); p.quadraticCurveTo(6, 26, 0, 28); p.quadraticCurveTo(-6, 26, -8, 18); }), [-8, 15, 16, 13], '#FF8FA8', { b: 2 });
  c.strokeStyle = '#7A4A55'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 28); c.lineTo(0, 33); c.moveTo(-13, 34); c.quadraticCurveTo(-7, 42, 0, 34); c.quadraticCurveTo(7, 42, 13, 34); c.stroke();
  c.restore();
}
function pouch(W, H, col, trim, kg, open) {
  const [cv, c] = cvs(W, H), KB = kibbles(), m = 22, t = open ? 46 : 34, x0 = m, x1 = W - m, X = W / 2, b = H - 20, k = W / 340;
  const body = P((p) => { p.moveTo(x0 + 22, t); p.lineTo(x1 - 22, t); p.lineTo(x1 - 14, t + 34); p.quadraticCurveTo(x1 + 4, t + 70, x1 + 2, t + 130); p.lineTo(x1, b - 26); p.quadraticCurveTo(x1, b, x1 - 28, b - 2); p.quadraticCurveTo(X, b + 12, x0 + 28, b - 2); p.quadraticCurveTo(x0, b, x0, b - 26); p.lineTo(x0 - 2, t + 130); p.quadraticCurveTo(x0 - 4, t + 70, x0 + 14, t + 34); p.closePath(); });
  if (open) {   // ปากถุงเปิด: ผนังหลัง + เม็ดข้าวข้างใน
    const back = P((p) => { p.moveTo(x0 + 20, t + 8); p.quadraticCurveTo(X, t - 46, x1 - 20, t + 8); p.quadraticCurveTo(X, t + 44, x0 + 20, t + 8); });
    vol(c, back, [x0, t - 40, W, 84], mix(trim, '#8A3A6A', 0.3), { b: 8 });
    c.save(); c.clip(back); const r = rng(9), pts = []; for (let i = 0; i < 46; i++) pts.push([x0 + 30 + r() * (x1 - x0 - 60), t - 10 + r() * 34, i, r() * 6]); heap(c, KB, pts, 44); c.restore();
  }
  vol(c, body, [x0, t, x1 - x0, b - t], col, { b: 16, dark: mix(trim, '#A0307A', 0.25), lo: 0.46 });
  c.save(); c.clip(body);
  soft(c, 14, 0.5, mix(trim, '#B03A7E', 0.3), (g) => { g.lineWidth = 20; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(X + s * (W / 2 - 44), t + 30); g.quadraticCurveTo(X + s * (W / 2 - 22), H * 0.5, X + s * (W / 2 - 42), b); g.stroke(); } });
  vol(c, P((p) => { p.moveTo(-10, b - 52); p.quadraticCurveTo(X, b - 34, W + 10, b - 52); p.lineTo(W + 10, H + 10); p.lineTo(-10, H + 10); p.closePath(); }), [0, b - 52, W, 60], trim, { b: 7 });
  for (const [px, py, s, r] of [[x0 + 44, H * 0.55, 2.1, -0.3], [x0 + 52, t + 78, 1.3, -0.2], [x1 - 50, t + 84, 1.3, 0.25]]) paw(c, px, py, s, WHITE, 0.5, r);
  c.restore();
  if (!open) {
    vol(c, P((p) => { p.moveTo(x0 + 16, 14); p.quadraticCurveTo(X, 22, x1 - 16, 14); p.lineTo(x1 - 14, t + 22); p.quadraticCurveTo(X, t + 30, x0 + 14, t + 22); p.closePath(); }), [x0 + 14, 14, W, 46], trim, { b: 6 });
    c.save(); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 3; c.setLineDash([9, 8]); c.beginPath(); c.moveTo(x0 + 26, t + 8); c.quadraticCurveTo(X, t + 16, x1 - 26, t + 8); c.stroke(); c.restore();
  } else soft(c, 2, 0.9, WHITE, (g) => { g.lineWidth = 6; g.beginPath(); g.moveTo(x0 + 26, t + 5); g.lineTo(x1 - 26, t + 5); g.stroke(); });
  catFace(c, X, H * 0.36, 0.98 * k);
  // ชื่อยี่ห้อ
  const ly = H * 0.36 + 70 * k; vol(c, rr(X - 88 * k, ly, 176 * k, 42 * k, 21 * k), [X - 88 * k, ly, 176 * k, 42 * k], '#FFFDF6', { b: 4, lo: 0.22 });
  c.fillStyle = mix(trim, '#8A2A78', 0.55); c.font = `700 ${25 * k}px Mali`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('เหมียวกรุบ', X, ly + 22 * k);
  // ชามข้าวเม็ดพูน
  const by = H * 0.79, bw = 94 * k, r2 = rng(21), pts = [];
  for (let i = 0; i < 34; i++) { const u = (r2() - 0.5) * 2; pts.push([X + u * bw * 0.84, by - 4 - (1 - u * u) * 27 * k * r2(), i, r2() * 6]); }
  pts.sort((p, q) => p[1] - q[1]); heap(c, KB, pts, 35 * k);
  vol(c, P((p) => { p.moveTo(X - bw, by - 4 * k); p.quadraticCurveTo(X, by + 14 * k, X + bw, by - 4 * k); p.quadraticCurveTo(X + bw * 0.94, by + 42 * k, X + bw * 0.6, by + 48 * k); p.quadraticCurveTo(X, by + 54 * k, X - bw * 0.6, by + 48 * k); p.quadraticCurveTo(X - bw * 0.94, by + 42 * k, X - bw, by - 4 * k); }), [X - bw, by - 4, bw * 2, 54 * k], '#FFFCFD', { b: 7, lo: 0.34 });
  paw(c, X, by + 27 * k, 1.35 * k, mix(trim, WHITE, 0.1), 0.95);
  // ดาวน้ำหนัก
  const wx = x1 - 40 * k, wy = H * 0.665; vol(c, star5(wx, wy, 50 * k, -Math.PI / 2 + 0.12), [wx - 46 * k, wy - 46 * k, 92 * k, 92 * k], '#FFE07E', { b: 6, dark: '#E08A34' });
  c.fillStyle = '#8A3F10'; c.font = `700 ${27 * k}px Mali`; c.fillText(kg, wx, wy - 2 * k); c.font = `700 ${14 * k}px Mali`; c.fillText('กก.', wx, wy + 18 * k);
  soft(c, 6, 0.55, WHITE, (g) => { g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0 + 22, t + 92); g.quadraticCurveTo(x0 + 13, H * 0.42, x0 + 20, H * 0.66); g.stroke(); });
  return cv;
}
export const pouchS = () => [pouch(340, 450, '#FFB6D0', '#FF86B4', '1', false), pouch(340, 450, '#FFB6D0', '#FF86B4', '1', true)];
export const pouchM = () => [pouch(400, 540, '#CBB6F8', '#9E7DE8', '3', false), pouch(400, 540, '#CBB6F8', '#9E7DE8', '3', true)];

// ══ อุ้งเท้าแมว (สัญลักษณ์แตะ/แตะค้าง) ══ 240×222 กลางอุ้งเท้า (120,112) — ทรงตามแบบที่ผู้ใช้ส่ง 17 ธ.ค. 2026
// พิกัดในนี้ = พิกัดของภาพแบบ (กว้าง 2000) ย่อ .24
export function pawHint() {
  const [cv, c] = cvs(240, 222);
  c.save(); c.scale(0.24, 0.24); c.translate(-522, -302);
  const blob = (col, x, y, rx, ry, r = 0, al = 1) => { c.save(); c.globalAlpha = al; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, r, 0, TAU); c.fill(); c.restore(); };
  const swipe = (col, w, pts) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(...pts[0]); c.quadraticCurveTo(...pts[1], ...pts[2]); c.stroke(); c.restore(); };
  // ตัวอุ้งเท้าครีม: นิ้วฟูสี่ก้อน + ฝ่าเท้า
  const body = P((p) => { p.moveTo(705, 525); p.bezierCurveTo(722, 330, 930, 298, 1020, 394); p.bezierCurveTo(1110, 298, 1330, 336, 1337, 512); p.bezierCurveTo(1540, 566, 1522, 810, 1339, 892); p.bezierCurveTo(1382, 1084, 1256, 1184, 1022, 1184); p.bezierCurveTo(780, 1184, 672, 1066, 706, 886); p.bezierCurveTo(524, 828, 516, 566, 705, 525); p.closePath(); });
  vol(c, body, [566, 343, 914, 842], '#FFF3DC', { b: 44, dark: '#E8A878', lo: 0.3, hi: 0.95 });
  // เงาพีชของขน
  for (const q of [[40, [858, 372], [930, 366], [968, 394]], [42, [1190, 374], [1262, 402], [1278, 466]], [44, [1440, 620], [1462, 716], [1366, 806]], [46, [648, 806], [680, 838], [706, 832]], [52, [920, 1130], [1200, 1148], [1300, 1000]]]) swipe('rgba(250,214,172,.75)', ...q.slice(0, 1), q.slice(1));
  blob('rgba(250,214,172,.75)', 787, 404, 21, 17, -0.5); blob('rgba(250,214,172,.75)', 838, 1107, 28, 21, 0.6);
  // แสงขาวในขน
  swipe('#FFFFFF', 34, [[612, 682], [606, 622], [642, 588]]); blob('#FFFFFF', 684, 565, 16, 15); blob('#FFFFFF', 756, 473, 16, 24, 0.15); blob('#FFFFFF', 1112, 376, 27, 18, -0.25);
  // แผ่นชมพู: นิ้ว
  for (const [x, y, rx, ry, r] of [[774, 722, 136, 88, 0.76], [898, 544, 97, 140, -0.14], [1124, 539, 97, 138, 0.22], [1268, 712, 132, 92, -0.62]]) {
    blob('rgba(250,208,164,.8)', x + 22, y + 16, rx, ry, r);
    vol(c, el(x, y, rx, ry, r), [x - 130, y - 135, 260, 270], '#FFA8CD', { b: 22, dark: '#F0569E', lo: 0.4, hi: 0.5 });
  }
  // แผ่นชมพู: ฝ่าเท้า
  vol(c, P((p) => { p.moveTo(917, 824); p.bezierCurveTo(938, 700, 1106, 700, 1128, 826); p.bezierCurveTo(1168, 894, 1244, 860, 1261, 950); p.bezierCurveTo(1272, 1050, 1196, 1102, 1094, 1084); p.bezierCurveTo(1010, 1074, 984, 1078, 902, 1086); p.bezierCurveTo(826, 1086, 796, 1004, 793, 966); p.bezierCurveTo(796, 884, 906, 884, 917, 824); p.closePath(); }), [793, 730, 470, 360], '#FFA8CD', { b: 30, dark: '#F0569E', lo: 0.4, hi: 0.5 });
  // วาวชมพูอ่อน + จุดขาว + เงาชมพูเข้มมุมล่างขวา
  const lt = '#FFD0E2', dk = 'rgba(252,116,180,.85)';
  blob(lt, 726, 700, 50, 62, -0.6); blob(lt, 867, 521, 38, 68, 0); blob(lt, 885, 618, 17, 15); blob(lt, 1096, 508, 30, 58, 0.45); blob(lt, 1242, 686, 58, 32, -0.55); blob(lt, 976, 798, 18, 20);
  swipe(lt, 78, [[938, 878], [880, 920], [872, 988]]);
  blob('#FFFFFF', 730, 698, 32, 27, 0.6); blob('#FFFFFF', 859, 525, 21, 27); blob('#FFFFFF', 1089, 528, 22, 32, 0.3); blob('#FFFFFF', 1226, 705, 28, 20, -0.4); blob('#FFFFFF', 868, 954, 26, 33, 0.35); blob('#FFFFFF', 910, 905, 15, 14);
  swipe(dk, 30, [[852, 740], [870, 786], [822, 794]]); swipe(dk, 36, [[966, 574], [970, 600], [952, 614]]); swipe(dk, 36, [[1180, 562], [1168, 604], [1126, 622]]); swipe(dk, 32, [[1306, 756], [1274, 790], [1232, 792]]); blob(dk, 1337, 728, 16, 17); swipe(dk, 58, [[1178, 996], [1170, 1030], [1088, 1036]]);
  c.restore();
  return cv;
}
