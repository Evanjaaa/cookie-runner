// tools/play-art/melody.js — ห้องดนตรีของเกม "ท่วงทำนองเจ้าเหมียว" (ผู้ใช้ 18 ธ.ค. 2026 · แบบ: ห้องชมพูพาสเทล เปียโน น้องแมวเล่นดนตรี)
// พู่กันชุดเดียวกับห้องเกมอื่น (ทรงอวบ ลงแสงเงาในเนื้อ ไม่มีเส้นขอบตัด) · อบเป็นภาพ: node tools/bake-play-art.mjs melody
//   room()  ห้องทั้งผืน 2400×1250 (ไม่มีน้อง · ทางตัวโน้ตวาดสดทับตรงกลาง)
//   piano() ส่วนหน้าเปียโน (แป้น + แผงหน้า + ขา) วาดทับน้องที่นั่งเล่นเปียโน — กรอบ PIANO_FRONT
// ⚠ ตำแหน่งที่นั่งน้อง/ไฟประดับ/ทาง มาจาก src/town/play/melody-layout.js
import { THEMES } from '../level-bg/paint.js';
import { ROOM, FLOOR, SEATS, PIANO_FRONT, LIGHTS } from '../../src/town/play/melody-layout.js';

const K = THEMES.room.kit;
const { TAU, rng, rgba, mix, vgrad, glow, P, rr, el, vol, shadow, paw, heart, star5, catWindow, curtain, cloud, yarn, pot } = K;
const WHITE = '#FFFFFF';
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const soft = (c, px, a, col, fn) => { c.save(); c.filter = `blur(${px}px)`; c.globalAlpha *= a; c.fillStyle = col; c.strokeStyle = col; fn(c); c.restore(); };

/** ตัวโน้ตดนตรี ♪ (หัวกลมเอียง + ก้าน + หาง) */
function noteGlyph(x, y, s, two = false) {
  return P((p) => {
    p.ellipse(x, y, 11 * s, 8 * s, -0.4, 0, TAU);
    p.rect(x + 7 * s, y - 40 * s, 4 * s, 40 * s);
    if (two) { p.ellipse(x + 34 * s, y - 6 * s, 11 * s, 8 * s, -0.4, 0, TAU); p.rect(x + 41 * s, y - 46 * s, 4 * s, 40 * s); p.moveTo(x + 7 * s, y - 40 * s); p.lineTo(x + 45 * s, y - 46 * s); p.lineTo(x + 45 * s, y - 36 * s); p.lineTo(x + 7 * s, y - 30 * s); p.closePath(); }
    else { p.moveTo(x + 11 * s, y - 40 * s); p.quadraticCurveTo(x + 30 * s, y - 30 * s, x + 26 * s, y - 12 * s); p.quadraticCurveTo(x + 24 * s, y - 26 * s, x + 11 * s, y - 28 * s); p.closePath(); }
  });
}
/** กุญแจซอล (เส้นหนาเรืองแสง) */
function clef(c, x, y, s, col) {
  const path = new Path2D();
  path.moveTo(x + 6 * s, y + 70 * s);
  path.bezierCurveTo(x + 30 * s, y + 80 * s, x + 30 * s, y + 40 * s, x + 10 * s, y + 40 * s);
  path.bezierCurveTo(x - 20 * s, y + 40 * s, x - 22 * s, y + 6 * s, x + 2 * s, y - 6 * s);
  path.bezierCurveTo(x + 40 * s, y - 24 * s, x + 46 * s, y - 70 * s, x + 18 * s, y - 104 * s);
  path.bezierCurveTo(x - 4 * s, y - 128 * s, x - 14 * s, y - 80 * s, x + 4 * s, y - 40 * s);
  path.lineTo(x + 22 * s, y + 96 * s);
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  soft(c, 18 * s, 0.8, '#FFE9A6', (g) => { g.lineWidth = 26 * s; g.stroke(path); });
  c.strokeStyle = col; c.lineWidth = 13 * s; c.stroke(path);
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 4 * s; c.translate(-2 * s, -2 * s); c.stroke(path);
  c.restore();
  vol(c, el(x + 18 * s, y + 98 * s, 12 * s, 12 * s), [x, y + 84 * s, 30 * s, 28 * s], col, { b: 3 });
}
function sunset(c, { x, y, w, h, R }) {
  c.fillStyle = vgrad(c, y - h, y, [[0, '#8E86E8'], [0.36, '#C69BEB'], [0.62, '#F7B2D6'], [0.84, '#FFCDB8'], [1, '#FFE6C4']]); c.fillRect(x - R - 10, y - h - 10, w + 20, h + 20);
  const r = rng(77); for (let i = 0; i < 30; i++) { const sx = x - R + r() * w, sy = y - h + 20 + r() * h * 0.45; c.fillStyle = rgba(WHITE, 0.4 + r() * 0.5); c.fill(star5(sx, sy, 2 + r() * 5, r())); }
  glow(c, x + R * 0.1, y - h * 0.18, 320, '#FFE2B8', 0.85);
  const pal = ['#C79AE0', '#E3B4EA', '#F9CDE4', '#FFEAF2', '#FFFFFF'];
  cloud(c, rng(3), x - R * 0.58, y - h * 0.5, 240, 72, pal, { alpha: 0.9 }); cloud(c, rng(8), x + R * 0.6, y - h * 0.42, 230, 70, pal, { alpha: 0.9 });
  // ปราสาทบนเนินไกล ๆ (เงาม่วงอ่อน)
  const hillP = P((p) => { p.moveTo(x - R - 20, y); p.quadraticCurveTo(x - R * 0.5, y - 120, x, y - 96); p.quadraticCurveTo(x + R * 0.6, y - 80, x + R + 20, y - 40); p.lineTo(x + R + 20, y + 20); p.lineTo(x - R - 20, y + 20); p.closePath(); });
  c.fillStyle = vgrad(c, y - 130, y, [[0, '#B68FD6'], [1, '#9C7AC8']]); c.fill(hillP);
  const cx = x - R * 0.18, base = y - 104, tower = (tx, tw, th) => { c.fillRect(tx - tw / 2, base - th, tw, th); c.beginPath(); c.moveTo(tx - tw / 2 - 8, base - th); c.lineTo(tx, base - th - tw * 1.3); c.lineTo(tx + tw / 2 + 8, base - th); c.fill(); };
  c.fillStyle = '#A57FCF'; tower(cx - 90, 34, 110); tower(cx + 90, 34, 120); c.fillRect(cx - 80, base - 80, 160, 80); tower(cx, 48, 170);
  c.fillStyle = 'rgba(255,236,190,.85)'; for (const [wx, wy] of [[cx, base - 120], [cx - 90, base - 70], [cx + 90, base - 76], [cx - 30, base - 40], [cx + 30, base - 40]]) c.fill(rr(wx - 6, wy - 10, 12, 18, 6));
  for (const [bx, r0, col] of [[x - R * 0.85, 80, '#B993D8'], [x + R * 0.8, 96, '#AE88D2'], [x + R * 0.3, 60, '#C4A0DE']]) vol(c, el(bx, y - 10, r0, r0 * 0.7), [bx - r0, y - 10 - r0, r0 * 2, r0 * 1.4], col, { b: 8, dark: '#7A5AAE' });
}
function wall(c) {
  c.fillStyle = vgrad(c, -ROOM.fy, FLOOR, [[0, '#F0C9E6'], [0.55, '#F7D3E6'], [1, '#FADDEA']]); c.fillRect(-ROOM.fx, -ROOM.fy, ROOM.w, FLOOR + ROOM.fy + 10);
  const r = rng(21);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 15; i++) { const x = -ROOM.fx + 80 + i * 170 + (j % 2) * 85, y = -ROOM.fy + 90 + j * 120; c.save(); c.globalAlpha = 0.32; c.fillStyle = WHITE; c.fill(noteGlyph(x, y, 0.9 + r() * 0.3, (i + j) % 3 === 0)); c.restore(); }
  const y0 = 476; c.fillStyle = vgrad(c, y0, FLOOR, [[0, '#F4C2DA'], [1, '#EDB3D0']]); c.fillRect(-ROOM.fx, y0, ROOM.w, FLOOR - y0 + 4);
  for (let i = -3; i < 14; i++) { const px = i * 150 - 30; vol(c, rr(px, y0 + 30, 124, FLOOR - y0 - 56, 14), [px, y0 + 30, 124, FLOOR - y0 - 56], '#F9D5E6', { b: 5, lo: 0.25 }); }
  vol(c, rr(-ROOM.fx, y0 - 12, ROOM.w, 24, 12), [-ROOM.fx, y0 - 12, ROOM.w, 24], '#FFEBF4', { b: 5, lo: 0.3 });
  vol(c, rr(-ROOM.fx, FLOOR - 22, ROOM.w, 26, 6), [-ROOM.fx, FLOOR - 22, ROOM.w, 26], '#FFF1F7', { b: 4, lo: 0.3 });
  // พื้นไม้สีชมพูอบอุ่น
  c.fillStyle = vgrad(c, FLOOR, ROOM.h - ROOM.fy, [[0, '#EDBFC4'], [1, '#E3A9B6']]); c.fillRect(-ROOM.fx, FLOOR + 4, ROOM.w, ROOM.h);
  for (let j = 0; j < 9; j++) { const y = FLOOR + 10 + j * j * 7 + j * 22, hh = 24 + j * 14; c.fillStyle = 'rgba(170,92,120,.15)'; c.fillRect(-ROOM.fx, y, ROOM.w, 2.5); c.fillStyle = 'rgba(255,236,240,.3)'; c.fillRect(-ROOM.fx, y + 3, ROOM.w, 2); for (let i = 0; i < 7; i++) { const x = -ROOM.fx + ((i * 397 + j * 211) % ROOM.w); c.fillStyle = 'rgba(170,92,120,.1)'; c.fillRect(x, y, 2.5, hh); } }
  soft(c, 50, 0.55, '#FFE8D8', (g) => { g.beginPath(); g.ellipse(880, FLOOR + 120, 760, 90, 0, 0, TAU); g.fill(); });
}
/** สายไฟประดับดาว (ดาวตรงตำแหน่ง LIGHTS ให้เกมกะพริบตามจังหวะได้) */
function garland(c) {
  const segs = [[-ROOM.fx - 20, 60, 420, 150], [1340, 150, ROOM.w - ROOM.fx + 20, 60]];
  c.save(); c.strokeStyle = 'rgba(150,104,140,.75)'; c.lineWidth = 3;
  for (const [x0, y0, x1, y1] of segs) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1) / 2, Math.max(y0, y1) + 80, x1, y1); c.stroke(); }
  c.restore();
  for (const [x, y] of LIGHTS) {
    c.save(); c.strokeStyle = 'rgba(150,104,140,.7)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x, y - 12); c.stroke(); c.restore();
    glow(c, x, y, 70, '#FFE7A0', 0.7);
    vol(c, star5(x, y, 22, -Math.PI / 2), [x - 22, y - 22, 44, 44], '#FFE58A', { b: 4, dark: '#E9A12E' });
  }
}
function bow(c, x, y, s, col) {
  for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(x, y); p.bezierCurveTo(x + sg * 40 * s, y - 40 * s, x + sg * 96 * s, y - 24 * s, x + sg * 84 * s, y + 10 * s); p.bezierCurveTo(x + sg * 74 * s, y + 38 * s, x + sg * 30 * s, y + 24 * s, x, y); }), [x + Math.min(0, sg * 96 * s), y - 40 * s, 96 * s, 80 * s], col, { b: 4 * s });
  for (const sg of [-1, 1]) vol(c, P((p) => { p.moveTo(x - 6 * s, y + 4 * s); p.lineTo(x + sg * 30 * s, y + 70 * s); p.lineTo(x + sg * 44 * s, y + 60 * s); p.lineTo(x + 6 * s, y + 4 * s); p.closePath(); }), [x - 44 * s, y, 88 * s, 70 * s], mix(col, WHITE, 0.15), { b: 3 * s });
  vol(c, el(x, y + 2 * s, 18 * s, 16 * s), [x - 18 * s, y - 14 * s, 36 * s, 32 * s], mix(col, '#E25C98', 0.15), { b: 3 * s });
}
// ══ เปียโนหลังใหญ่สีชมพู (ฝายกด้านหลัง น้องนั่งหลังแป้น) ══
const PK = { L: 10, R: 380, kt: 646, kb: 700 };
function pianoBack(c) {
  const { L, R, kt } = PK;
  shadow(c, 190, 906, 300, 28, 0.3);
  // ฝายก (เอียงขึ้นทางซ้ายหลัง)
  const lid = P((p) => { p.moveTo(L - 30, 560); p.quadraticCurveTo(L - 60, 380, L + 40, 300); p.quadraticCurveTo(L + 140, 250, R - 10, 470); p.lineTo(R - 20, 560); p.closePath(); });
  vol(c, lid, [L - 60, 250, R - L + 60, 310], '#FFC3DA', { b: 12, dark: '#D2509A' });
  c.save(); c.clip(lid); soft(c, 20, 0.55, WHITE, (g) => { g.beginPath(); g.ellipse(L + 60, 380, 30, 120, 0.5, 0, TAU); g.fill(); }); c.restore();
  // ไม้ค้ำฝา
  vol(c, rr(R - 120, 470, 14, 110, 7), [R - 120, 470, 14, 110], '#F2C99C', { b: 3, dark: '#B5794E' });
  // ตัวเปียโนด้านบน (เห็นสายข้างใน)
  const top = P((p) => { p.moveTo(L - 40, 560); p.quadraticCurveTo(L - 50, 520, L + 10, 516); p.lineTo(R - 10, 516); p.quadraticCurveTo(R + 30, 520, R + 26, 560); p.lineTo(R + 20, kt + 2); p.lineTo(L - 30, kt + 2); p.closePath(); });
  vol(c, top, [L - 50, 516, R - L + 80, kt - 514], '#FFB6D1', { b: 10, dark: '#D2509A' });
  const inside = P((p) => { p.moveTo(L - 4, 534); p.lineTo(R - 14, 534); p.lineTo(R - 4, 576); p.lineTo(L - 12, 576); p.closePath(); });
  c.fillStyle = '#C7769E'; c.fill(inside); c.save(); c.clip(inside); c.strokeStyle = 'rgba(255,226,160,.8)'; c.lineWidth = 2; for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(L + i * 15, 534); c.lineTo(L + i * 15 + 8, 576); c.stroke(); } c.restore();
  // ที่วางโน้ต (ข้างหลังน้อง เห็นแค่ขอบบน)
  vol(c, rr(L + 70, 474, 230, 54, 10), [L + 70, 474, 230, 54], '#FFE3EE', { b: 5 });
  c.save(); c.globalAlpha = 0.6; c.fillStyle = '#B5679A'; c.fill(noteGlyph(L + 130, 512, 0.6)); c.fill(noteGlyph(L + 200, 506, 0.6, true)); c.restore();
}
function pianoFront(c) {
  const { L, R, kt, kb } = PK;
  // ขา + แป้นเหยียบ
  for (const x of [L + 34, R - 30]) { vol(c, P((p) => { p.moveTo(x - 20, kb + 60); p.lineTo(x + 20, kb + 60); p.lineTo(x + 14, 880); p.quadraticCurveTo(x, 900, x - 14, 880); p.closePath(); }), [x - 20, kb + 60, 40, 180], '#FFC3DA', { b: 6, dark: '#D2509A' }); vol(c, el(x, 884, 22, 12), [x - 22, 872, 44, 24], '#F5CF6A', { b: 3, dark: '#C98A2E' }); }
  vol(c, rr(170, 800, 40, 70, 10), [170, 800, 40, 70], '#F7B6CF', { b: 4 });
  for (const dx of [-14, 0, 14]) vol(c, rr(190 + dx - 5, 870, 10, 18, 4), [180, 870, 30, 18], '#F5CF6A', { b: 2, dark: '#C98A2E' });
  // แผงหน้าใต้แป้น + โบว์ + ดาวทองห้อย
  const front = rr(L - 34, kb - 6, R - L + 58, 92, 26);
  vol(c, front, [L - 34, kb - 6, R - L + 58, 92], '#FFBBD5', { b: 10, dark: '#D2509A' });
  c.save(); c.clip(front); soft(c, 14, 0.5, WHITE, (g) => g.fill(rr(L, kb + 6, R - L - 40, 22, 11))); c.restore();
  bow(c, (L + R) / 2 - 10, kb + 30, 0.62, '#FFD2E4');
  c.save(); c.strokeStyle = '#E7B23F'; c.lineWidth = 3; c.beginPath(); c.moveTo((L + R) / 2 - 10, kb + 50); c.lineTo((L + R) / 2 - 10, kb + 104); c.stroke(); c.restore();
  vol(c, star5((L + R) / 2 - 10, kb + 120, 22), [(L + R) / 2 - 32, kb + 98, 44, 44], '#FFE27A', { b: 4, dark: '#E9A12E' });
  paw(c, R - 40, kb + 40, 1.5, '#FFF4F8', 0.9);
  // แป้นเปียโน (มองเฉียงจากหน้า: ขาวยาว + ดำสั้น) + ไม้กันสองข้าง
  const keys = P((p) => { p.moveTo(L, kt); p.lineTo(R, kt); p.lineTo(R + 8, kb); p.lineTo(L - 8, kb); p.closePath(); });
  c.save(); c.fillStyle = vgrad(c, kt, kb, [[0, '#FFFFFF'], [1, '#F2E6EE']]); c.fill(keys); c.clip(keys);
  const n = 21, wkt = (R - L) / n;
  for (let i = 1; i < n; i++) { const x0 = L + i * wkt; c.strokeStyle = 'rgba(160,110,140,.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0, kt); c.lineTo(x0 + ((x0 - (L + R) / 2) / ((R - L) / 2)) * 8, kb); c.stroke(); }
  for (let i = 0; i < n - 1; i++) { if ([2, 6, 9, 13, 16, 20].includes(i % 21) || i % 7 === 2 || i % 7 === 6) continue; const x0 = L + (i + 1) * wkt; c.fillStyle = '#5E3A58'; c.fill(rr(x0 - wkt * 0.3, kt - 2, wkt * 0.6, (kb - kt) * 0.58, 3)); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x0 - wkt * 0.18, kt + 2, wkt * 0.12, (kb - kt) * 0.4); }
  c.restore();
  vol(c, rr(L - 10, kt - 14, R - L + 20, 18, 8), [L - 10, kt - 14, R - L + 20, 18], '#FFC9DD', { b: 4, dark: '#D2509A' });
  for (const x of [L - 30, R + 2]) vol(c, rr(x, kt - 16, 30, kb - kt + 20, 10), [x, kt - 16, 30, kb - kt + 20], '#FFB6D1', { b: 5, dark: '#D2509A' });
}
// ══ โซฟานุ่มฝั่งขวา + หมอนดาว ══
function sofa(c) {
  const x0 = 1420, x1 = 1980, seat = 812;
  shadow(c, 1700, 920, 320, 26, 0.3);
  vol(c, rr(x0 + 20, 620, x1 - x0 - 40, 230, 70), [x0 + 20, 620, x1 - x0 - 40, 230], '#D9C2F6', { b: 14, dark: '#9061D6' });
  for (const [cx, cy, r0, col] of [[x0 + 120, 700, 90, '#E8D9FB'], [x0 + 300, 690, 96, '#F6D2EA'], [x0 + 470, 700, 92, '#E8D9FB']]) vol(c, el(cx, cy, r0, r0 * 0.78), [cx - r0, cy - r0, r0 * 2, r0 * 1.6], col, { b: 10 });
  vol(c, rr(x0, seat - 20, x1 - x0, 110, 40), [x0, seat - 20, x1 - x0, 110], '#CDB2F0', { b: 12, dark: '#9061D6' });
  c.save(); c.clip(rr(x0, seat - 20, x1 - x0, 110, 40)); soft(c, 16, 0.6, WHITE, (g) => g.fill(rr(x0 + 40, seat - 12, x1 - x0 - 80, 24, 12))); c.restore();
  for (const x of [x0 - 20, x1 - 70]) vol(c, rr(x, 700, 90, 200, 45), [x, 700, 90, 200], '#E2CDF9', { b: 10, dark: '#9061D6' });
  // หมอนดาวเหลือง (มุมโซฟาด้านใน)
  const sx = 1760, sy = 742; vol(c, star5(sx, sy, 74, -Math.PI / 2 + 0.2), [sx - 74, sy - 74, 148, 148], '#FFE48A', { b: 10, dark: '#E9A12E' });
  c.fillStyle = '#7A4A3A'; for (const dx of [-20, 18]) { c.beginPath(); c.ellipse(sx + dx, sy - 4, 5, 6, 0, 0, TAU); c.fill(); }
  c.strokeStyle = '#7A4A3A'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx - 8, sy + 8); c.quadraticCurveTo(sx, sy + 14, sx + 8, sy + 8); c.stroke();
  c.fillStyle = 'rgba(255,150,170,.5)'; for (const dx of [-34, 32]) { c.beginPath(); c.ellipse(sx + dx, sy + 8, 9, 5, 0, 0, TAU); c.fill(); }
}
function cushion(c, x, y, rx, ry, col, stripe) {
  shadow(c, x + 6, y + ry * 0.6, rx * 1.05, ry * 0.4, 0.28);
  const b = el(x, y, rx, ry); vol(c, b, [x - rx, y - ry, rx * 2, ry * 2], col, { b: 10 });
  c.save(); c.clip(b); c.strokeStyle = rgba(stripe, 0.55); c.lineWidth = rx * 0.16; for (const k of [-0.45, 0.45]) { c.beginPath(); c.ellipse(x + k * rx, y, rx * 0.1, ry * 1.1, 0, 0, TAU); c.stroke(); } c.restore();
}
function shelfRight(c) {
  // ชั้นวางสูง: หนังสือ โหลแก้ว กระถาง
  const sh = (x, y, w) => { shadow(c, x + 6, y + 30, w * 0.46, 9, 0.3); vol(c, rr(x - w / 2, y, w, 26, 12), [x - w / 2, y, w, 26], '#FFEAF5', { b: 5, lo: 0.4 }); };
  sh(1620, 360, 420); sh(1560, 572, 360);
  const r = rng(51);
  let bx = 1460; for (let i = 0; i < 7; i++) { const w = 26 + r() * 14, h = 90 + r() * 46, col = ['#C9A4F4', '#FFB3CF', '#9ED8E6', '#FFD98F', '#F7C1D8', '#B9E6C8'][i % 6]; vol(c, rr(bx, 360 - h, w, h, 6), [bx, 360 - h, w, h], col, { b: 4 }); c.fillStyle = rgba(WHITE, 0.6); c.fillRect(bx + 4, 360 - h + 14, w - 8, 4); bx += w + 3; }
  for (const [jx, col] of [[1760, '#FFE6F1'], [1840, '#E9E0FF']]) { vol(c, rr(jx - 34, 270, 68, 90, 18), [jx - 34, 270, 68, 90], col, { b: 6, hi: 0.8 }); vol(c, rr(jx - 26, 256, 52, 20, 8), [jx - 26, 256, 52, 20], '#F2C99C', { b: 3, dark: '#B5794E' }); paw(c, jx, 318, 1.2, '#FFB7CF', 0.8); }
  pot(c, 1680, 572, 0.75);
  for (let i = 0; i < 3; i++) { const w = 30, h = 80 - i * 10; vol(c, rr(1720 + i * 34, 572 - h, w, h, 6), [1720 + i * 34, 572 - h, w, h], ['#FFB3CF', '#C9A4F4', '#9ED8E6'][i], { b: 4 }); }
}
function hanging(c, x, y, len, flip = 1) {
  c.save(); c.strokeStyle = 'rgba(176,128,110,.8)'; c.lineWidth = 3; for (const d of [-26, 0, 26]) { c.beginPath(); c.moveTo(x, y - len); c.lineTo(x + d, y - 4); c.stroke(); } c.restore();
  const r = rng(x | 0);
  for (let i = 0; i < 9; i++) { const sx = x + (i - 4) * 12 * flip, L = 60 + r() * 140; c.save(); c.strokeStyle = '#6FAE7E'; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, y + 10); c.quadraticCurveTo(sx + (r() - 0.5) * 40, y + L * 0.5, sx + (r() - 0.5) * 30, y + L); c.stroke(); c.restore(); for (let j = 1; j <= 5; j++) { const ly = y + 10 + (L / 5) * j, lx = sx + Math.sin(j * 1.7 + i) * 12; vol(c, el(lx, ly, 13, 9, j % 2 ? 0.6 : -0.6), [lx - 13, ly - 9, 26, 18], j % 2 ? '#8FCB98' : '#A8DDAA', { b: 3, dark: '#4E8A6A' }); } }
  vol(c, P((p) => { p.moveTo(x - 44, y - 6); p.lineTo(x + 44, y - 6); p.quadraticCurveTo(x + 40, y + 40, x + 24, y + 44); p.lineTo(x - 24, y + 44); p.quadraticCurveTo(x - 40, y + 40, x - 44, y - 6); }), [x - 44, y - 6, 88, 50], '#F9C3D7', { b: 5 });
}

export function room() {
  const [cv, c] = cvs(ROOM.w, ROOM.h); c.translate(ROOM.fx, ROOM.fy);
  wall(c);
  catWindow(c, 880, 560, 640, 540, true, sunset);
  for (const sg of [-1, 1]) { const x = 880 + sg * 340; curtain(c, x, -110, 640, 230, sg, '#F7DCEF'); bow(c, x + sg * 93, 214, 0.5, '#FFC2DA'); }
  garland(c);
  hanging(c, -120, 30, 240); hanging(c, 1940, 40, 240, -1);
  K.frameArt(c, 470, 250, 120, 140, [[0, '#FFF6FA'], [1, '#FFE7F1']], (g) => paw(g, 470, 256, 2.6, '#FFB7CF', 0.9));
  K.clock(c, 300, 140, 46);
  clef(c, 1330, 330, 1.25, '#FFE27A');
  shelfRight(c);
  sofa(c);
  pianoBack(c);
  cushion(c, SEATS[2].x, SEATS[2].y - 6, 120, 40, '#CDB7F2', '#FFFFFF');
  yarn(c, 1880, 1010, 70, '#FFB9D0', -1);
  pot(c, -120, 1010, 1.2);
  // แสงอุ่นจากหน้าต่าง
  glow(c, 880, 420, 700, '#FFE6D2', 0.35);
  // เปียโนส่วนหน้า (ภาพนิ่งตอนไม่มีน้อง — ตัวเกมวาดชั้น piano ทับอีกที)
  pianoFront(c);
  return cv;
}
export function piano() {
  const [x, y, w, h] = PIANO_FRONT, [cv, c] = cvs(w, h);
  c.translate(-x, -y); pianoFront(c);
  return cv;
}
void heart;
