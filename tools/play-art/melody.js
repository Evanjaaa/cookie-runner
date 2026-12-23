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
  for (let j = -1; j < 6; j++) for (let i = 0; i < 15; i++) { const x = -ROOM.fx + 80 + i * 170 + (j & 1) * 85, y = -129 + j * 120; c.save(); c.globalAlpha = 0.32; c.fillStyle = WHITE; c.fill(noteGlyph(x, y, 0.9 + r() * 0.3, (i + j) % 3 === 0)); c.restore(); }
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
// ══ เปียโนหลังใหญ่สีชมพู (ฝายกด้านหลัง น้องนั่งหลังแป้น) ══ (รอบ 7: ฝาทรงปีกเปียโนจริง มีขอบหนา+ไม้ค้ำ · ตัวมีขอบทอง · ที่วางโน้ตมีแผ่นโน้ต · คีย์ดำเรียงตามคู่แปด)
const PK = { L: 10, R: 380, kt: 646, kb: 700 };
function pianoBack(c) {
  const { L, R, kt } = PK;
  shadow(c, 190, 906, 300, 28, 0.3);
  // ฝายก: ด้านตรงซ้าย · ขอบบนโค้งแบบปีกเปียโนลาดลงขวา
  const lid = P((p) => { p.moveTo(L - 30, 552); p.lineTo(L - 22, 312); p.quadraticCurveTo(L - 16, 286, L + 30, 290); p.bezierCurveTo(L + 150, 300, R - 90, 360, R - 10, 430); p.quadraticCurveTo(R + 24, 462, R + 22, 552); p.closePath(); });
  vol(c, lid, [L - 30, 286, R - L + 56, 266], '#FFC6DC', { b: 12, dark: '#D2509A' });
  c.save(); c.clip(lid);
  c.fillStyle = 'rgba(255,236,244,.55)'; c.fill(P((p) => { p.moveTo(L - 4, 552); p.lineTo(L + 2, 330); p.bezierCurveTo(L + 150, 334, R - 100, 390, R - 4, 470); p.lineTo(R - 4, 552); p.closePath(); }));   // ด้านในฝา (สว่างกว่าขอบ)
  soft(c, 20, 0.6, WHITE, (g) => { g.beginPath(); g.ellipse(L + 70, 380, 24, 90, 0.35, 0, TAU); g.fill(); });
  c.strokeStyle = 'rgba(245,200,110,.85)'; c.lineWidth = 3; c.beginPath(); c.moveTo(L + 2, 336); c.bezierCurveTo(L + 150, 340, R - 100, 396, R - 4, 476); c.stroke();   // เส้นทองตามขอบฝา
  c.restore();
  // ไม้ค้ำฝา
  vol(c, P((p) => { p.moveTo(R - 104, 548); p.lineTo(R - 92, 404); p.lineTo(R - 80, 406); p.lineTo(R - 90, 548); p.closePath(); }), [R - 104, 404, 24, 144], '#F2C99C', { b: 3, dark: '#B5794E' });
  // ตัวเปียโนด้านบน + ขอบทอง
  const top = P((p) => { p.moveTo(L - 40, 560); p.quadraticCurveTo(L - 46, 524, L + 6, 522); p.lineTo(R - 6, 522); p.quadraticCurveTo(R + 32, 524, R + 28, 560); p.lineTo(R + 22, kt + 2); p.lineTo(L - 32, kt + 2); p.closePath(); });
  vol(c, top, [L - 46, 522, R - L + 80, kt - 520], '#FFB9D3', { b: 10, dark: '#D2509A' });
  c.save(); c.strokeStyle = '#F4C86E'; c.lineWidth = 4; c.beginPath(); c.moveTo(L - 36, 566); c.lineTo(R + 26, 566); c.stroke(); c.strokeStyle = 'rgba(255,250,220,.8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(L - 30, 564); c.lineTo(R + 10, 564); c.stroke(); c.restore();
  // ที่วางโน้ต + แผ่นโน้ตสองหน้า
  vol(c, rr(L + 64, 470, 244, 60, 12), [L + 64, 470, 244, 60], '#FFE3EE', { b: 5 });
  for (const [sx, rot] of [[L + 92, -0.05], [L + 190, 0.05]]) { c.save(); c.translate(sx + 44, 500); c.rotate(rot); vol(c, rr(-44, -38, 88, 60, 4), [-44, -38, 88, 60], '#FFFDF8', { b: 3, dark: '#C9A0B8', lo: 0.2 }); c.strokeStyle = 'rgba(180,120,160,.45)'; c.lineWidth = 1.4; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(-34, -24 + k * 9); c.lineTo(34, -24 + k * 9); c.stroke(); } c.fillStyle = 'rgba(181,103,154,.8)'; c.fill(noteGlyph(-14, -4, 0.42)); c.fill(noteGlyph(8, -10, 0.42, true)); c.restore(); }
}
function pianoFront(c) {
  const { L, R, kt, kb } = PK;
  // ขาโค้งปลายทอง + กล่องแป้นเหยียบ
  for (const x of [L + 34, R - 30]) { vol(c, P((p) => { p.moveTo(x - 22, kb + 60); p.lineTo(x + 22, kb + 60); p.bezierCurveTo(x + 20, kb + 110, x + 8, kb + 140, x + 12, 878); p.quadraticCurveTo(x, 896, x - 12, 878); p.bezierCurveTo(x - 8, kb + 140, x - 20, kb + 110, x - 22, kb + 60); p.closePath(); }), [x - 22, kb + 60, 44, 180], '#FFC3DA', { b: 6, dark: '#D2509A' }); vol(c, el(x, 884, 20, 10), [x - 20, 874, 40, 20], '#F5CF6A', { b: 3, dark: '#C98A2E' }); }
  c.save(); c.strokeStyle = '#E7B9CC'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(190, kb + 82); c.lineTo(190, 852); c.stroke(); c.restore();
  vol(c, rr(160, 846, 60, 26, 10), [160, 846, 60, 26], '#F7B6CF', { b: 4 });
  for (const dx of [-16, 0, 16]) vol(c, rr(190 + dx - 5, 866, 10, 16, 4), [180, 866, 30, 16], '#F5CF6A', { b: 2, dark: '#C98A2E' });
  // แผงหน้าใต้แป้น: ขอบทอง + โบว์ + อุ้งเท้า
  const front = rr(L - 34, kb - 6, R - L + 58, 84, 24);
  vol(c, front, [L - 34, kb - 6, R - L + 58, 84], '#FFBBD5', { b: 10, dark: '#D2509A' });
  c.save(); c.clip(front); soft(c, 14, 0.5, WHITE, (g) => g.fill(rr(L, kb + 6, R - L - 40, 20, 10)));
  c.strokeStyle = 'rgba(244,200,110,.9)'; c.lineWidth = 3; c.stroke(rr(L - 20, kb + 6, R - L + 30, 58, 16)); c.restore();
  bow(c, (L + R) / 2 - 10, kb + 32, 0.5, '#FFD2E4');
  paw(c, R - 40, kb + 40, 1.4, '#FFF4F8', 0.9); paw(c, L + 30, kb + 40, 1.4, '#FFF4F8', 0.9, -0.2);
  // แป้นเปียโน (มองเฉียงจากหน้า) · คีย์ดำตามคู่แปด: หลัง C D F G A
  const keys = P((p) => { p.moveTo(L, kt); p.lineTo(R, kt); p.lineTo(R + 8, kb); p.lineTo(L - 8, kb); p.closePath(); });
  c.save(); c.fillStyle = vgrad(c, kt, kb, [[0, '#FFFFFF'], [1, '#F2E6EE']]); c.fill(keys); c.clip(keys);
  const n = 21, wkt = (R - L) / n, skew = (x0) => ((x0 - (L + R) / 2) / ((R - L) / 2)) * 8;
  for (let i = 1; i < n; i++) { const x0 = L + i * wkt; c.strokeStyle = 'rgba(160,110,140,.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0, kt); c.lineTo(x0 + skew(x0), kb); c.stroke(); }
  for (let i = 0; i < n - 1; i++) { if (![0, 1, 3, 4, 5].includes(i % 7)) continue; const x0 = L + (i + 1) * wkt; c.fillStyle = vgrad(c, kt, kt + (kb - kt) * 0.6, [[0, '#4E2E4A'], [1, '#6E4466']]); c.fill(rr(x0 - wkt * 0.3, kt - 2, wkt * 0.6, (kb - kt) * 0.6, 3)); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(x0 - wkt * 0.16, kt + 2, wkt * 0.1, (kb - kt) * 0.4); }
  c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(L - 8, kb - 5, R - L + 16, 3);
  c.restore();
  vol(c, rr(L - 10, kt - 14, R - L + 20, 18, 8), [L - 10, kt - 14, R - L + 20, 18], '#FFC9DD', { b: 4, dark: '#D2509A' });
  for (const x of [L - 30, R + 2]) vol(c, rr(x, kt - 16, 30, kb - kt + 20, 10), [x, kt - 16, 30, kb - kt + 20], '#FFB6D1', { b: 5, dark: '#D2509A' });
}
// ══ โซฟานุ่มฝั่งขวา + หมอนดาว ══ (รอบ 7: พนักพิงตอกกระดุม · เบาะสองตัวมีตะเข็บ · ท้าวแขนม้วน · ขาไม้ทอง · ผ้าห่มพาด)
function sofa(c) {
  const x0 = 1420, x1 = 1980, seat = 812;
  shadow(c, 1700, 920, 320, 26, 0.3);
  for (const x of [x0 + 40, x1 - 40]) vol(c, P((p) => { p.moveTo(x - 12, 890); p.lineTo(x + 12, 890); p.lineTo(x + 8, 918); p.quadraticCurveTo(x, 924, x - 8, 918); p.closePath(); }), [x - 12, 890, 24, 34], '#F5CF6A', { b: 3, dark: '#C98A2E' });
  const back = P((p) => { p.moveTo(x0 + 20, 860); p.lineTo(x0 + 20, 690); p.bezierCurveTo(x0 + 20, 610, x0 + 150, 626, (x0 + x1) / 2, 608); p.bezierCurveTo(x1 - 150, 626, x1 - 20, 610, x1 - 20, 690); p.lineTo(x1 - 20, 860); p.closePath(); });
  vol(c, back, [x0 + 20, 608, x1 - x0 - 40, 252], '#DCC6F7', { b: 14, dark: '#9061D6' });
  c.save(); c.clip(back);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) { const bx = x0 + 110 + i * 70 + (j ? 35 : 0), by = 680 + j * 56; if (bx > x1 - 90) continue; soft(c, 6, 0.35, '#8E62CE', (g) => { g.beginPath(); g.arc(bx, by + 3, 9, 0, TAU); g.fill(); }); vol(c, el(bx, by, 7, 7), [bx - 7, by - 7, 14, 14], '#C9AEF0', { b: 2, hi: 0.6 }); }
  soft(c, 20, 0.5, WHITE, (g) => { g.beginPath(); g.ellipse(x0 + 160, 650, 120, 16, -0.05, 0, TAU); g.fill(); });
  c.restore();
  // เบาะนั่งสองตัว
  for (const [a, b2] of [[x0 + 50, (x0 + x1) / 2 + 2], [(x0 + x1) / 2 - 2, x1 - 50]]) { const q = rr(a, seat - 24, b2 - a, 70, 30); vol(c, q, [a, seat - 24, b2 - a, 70], '#D2B8F3', { b: 10, dark: '#9061D6' }); c.save(); c.clip(q); soft(c, 12, 0.6, WHITE, (g) => g.fill(rr(a + 24, seat - 18, b2 - a - 48, 16, 8))); c.restore(); }
  vol(c, rr(x0 + 30, seat + 36, x1 - x0 - 60, 58, 22), [x0 + 30, seat + 36, x1 - x0 - 60, 58], '#C6A8EE', { b: 10, dark: '#8556CC' });
  // ท้าวแขนม้วน
  for (const [x, sg] of [[x0 - 14, 1], [x1 - 78, -1]]) { const arm = rr(x, 716, 92, 182, 44); vol(c, arm, [x, 716, 92, 182], '#E2CDF9', { b: 10, dark: '#9061D6' }); const ax = x + 46; vol(c, el(ax, 742, 40, 30), [ax - 40, 712, 80, 60], '#EADAFB', { b: 6, hi: 0.6 }); c.save(); c.strokeStyle = 'rgba(144,97,214,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(ax, 744, 18, 0.3, TAU - 0.6); c.stroke(); c.restore(); void sg; }
  // ผ้าห่มลายจุดพาดพนัก
  const bl = P((p) => { p.moveTo(x0 + 70, 640); p.quadraticCurveTo(x0 + 130, 626, x0 + 190, 632); p.lineTo(x0 + 200, 790); p.quadraticCurveTo(x0 + 150, 806, x0 + 96, 790); p.closePath(); });
  vol(c, bl, [x0 + 70, 626, 130, 180], '#FFD3E4', { b: 8 });
  c.save(); c.clip(bl); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.arc(x0 + 96 + i * 36 + (j % 2) * 18, 660 + j * 36, 6, 0, TAU); c.fill(); } c.restore();
  c.save(); c.strokeStyle = WHITE; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 + 98, 790); c.quadraticCurveTo(x0 + 150, 806, x0 + 200, 790); c.stroke(); c.restore();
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
  // ราวม่าน (เห็นบนจอ iPad)
  shadow(c, 884, -100, 520, 12, 0.2); vol(c, rr(358, -126, 1044, 24, 12), [358, -126, 1044, 24], '#F8CFE0', { b: 5, lo: 0.3 }); for (const x of [354, 1406]) vol(c, el(x, -114, 21, 21), [x - 21, -135, 42, 42], '#FFE7A8', { b: 5, dark: '#E2A54E' });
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
