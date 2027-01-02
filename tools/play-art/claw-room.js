// tools/play-art/claw-room.js — ห้องอาเขต + ตัวตู้คีบของเกม "คีบของให้เจ้าเหมียว" (วาดใหม่ 23 ธ.ค. 2026 ผู้ใช้: "อยากให้สีตู้เด่นกว่าพื้นหลัง ตอนนี้มันกลืนกัน")
// หลักสี: พื้นหลังโทนเย็น ม่วงคราม เบลอ เข้มกว่า (ห้ามมีชิ้นชมพู/ครีมใหญ่ ๆ) ↔ ตู้ชมพูสด หลังคาครีม ดาวทอง มีแสงนุ่มรอบตัวตู้
//   ข้างในตู้ม่วงเข้มกว่าของ → ของในตู้เด่นที่สุด · ไม่มีชื่อเกมบนตู้ (ผู้ใช้ 18 ธ.ค.)
// พู่กัน soft-kit.js ชุดเดียวกับห้องจ๊ะเอ๋ · อบเป็นภาพ: node tools/bake-play-art.mjs claw-room (และ claw-front)
// ⚠ ตำแหน่งทั้งหมดมาจาก src/town/play/claw-layout.js
import { ROOM, M, BULBS, FRONT_AT, ART_K } from '../../src/town/play/claw-layout.js';
import { TAU, WHITE, rng, mix, rgba, cvs, P, el, rr, curve, lin, soft, inner, mat, brush, cast, inside, paw } from './soft-kit.js';

export const SS = 2.2;   // = 2 × ART_K
const X0 = -ROOM.fx, Y0 = -ROOM.fy, W = ROOM.w, YB = ROOM.h - ROOM.fy, { x0, x1, win } = M, CX = (x0 + x1) / 2;
const PK = '#FF8ABA', PKD = '#C23E86', HOT = '#F4649F', CREAM = '#FFF3E3', GOLD = '#FFD66E', GD = '#D98E36';
/** ดาวมุมมน */
const star = (x, y, r, rot = -Math.PI / 2, k = 0.56) => P((p) => { const q = Array.from({ length: 10 }, (_, i) => { const a = rot + (i * Math.PI) / 5, R = i % 2 ? r * k : r; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; }), m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...m(q[9], q[0])); for (let i = 0; i < 10; i++) p.quadraticCurveTo(...q[i], ...m(q[i], q[(i + 1) % 10])); p.closePath(); });
const gold = (c, x, y, r, halo = 0) => { if (halo) soft(c, r * 0.6, halo, '#FFE9A6', (g) => g.fill(el(x, y, r * 1.25))); mat(c, star(x, y, r), [x - r, y - r, r * 2, r * 2], GOLD, { d: GD, sh: 0.5, k: r / 34 }); soft(c, r * 0.07, 0.75, WHITE, (g) => g.fill(el(x - r * 0.3, y - r * 0.24, r * 0.17, r * 0.1, -0.6))); };

// ══════════════ อาเขตข้างหลัง (เบลอทั้งผืน) ══════════════
function backdrop(c) {
  c.fillStyle = lin(c, 0, Y0, 0, YB, [[0, '#6A63C6'], [0.42, '#8377D6'], [0.76, '#A48FE2'], [1, '#B9A1EA']]); c.fillRect(X0, Y0, W, YB - Y0);
  c.fillStyle = lin(c, X0, 0, X0 + W, 0, [[0, 'rgba(92,124,220,.34)'], [0.45, 'rgba(92,124,220,0)'], [1, 'rgba(118,84,206,.3)']]); c.fillRect(X0, Y0, W, YB - Y0);
  // ผนังไม้ตั้งจาง ๆ
  for (let x = X0 + 20; x < X0 + W; x += 118) { c.fillStyle = 'rgba(70,58,160,.2)'; c.fillRect(x, Y0, 5, 900); c.fillStyle = 'rgba(220,214,255,.13)'; c.fillRect(x + 6, Y0, 6, 900); }
  // หน้าต่างโค้งยามค่ำ
  for (const [x, w] of [[-120, 270], [1500, 330], [1900, 300]]) {
    const y = 40, h = 560, arch = (g) => P((p) => { p.moveTo(x - w / 2 - g, y + h + g); p.lineTo(x - w / 2 - g, y + w / 2); p.arc(x, y + w / 2, w / 2 + g, Math.PI, 0); p.lineTo(x + w / 2 + g, y + h + g); p.closePath(); }), a = arch(0);
    c.fillStyle = '#9D92E4'; c.fill(arch(22)); c.fillStyle = lin(c, 0, y, 0, y + h, [[0, '#4C4FAE'], [0.5, '#7C74D2'], [0.86, '#B7A0EC'], [1, '#D6C2F6']]); c.fill(a);
    inside(c, a, () => { const r = rng(Math.abs(x)); for (let i = 0; i < 16; i++) { c.fillStyle = rgba('#FFFBE6', 0.5 + r() * 0.5); c.fill(el(x - w / 2 + r() * w, y + r() * h * 0.6, 2.5 + r() * 3)); } soft(c, 10, 0.5, '#8F84DC', (g) => { g.fill(el(x - w * 0.3, y + h, w * 0.5, 80)); g.fill(el(x + w * 0.34, y + h + 10, w * 0.46, 110)); }); });
    c.fillStyle = '#9D92E4'; c.fillRect(x - 6, y, 12, h); c.fillRect(x - w / 2, y + h * 0.5, w, 12);
  }
  // ตู้เกมไกล ๆ (โทนฟ้า-มิ้นต์-คราม จอเรืองแสง)
  for (const [x, w, y, col, scr] of [[-262, 190, 470, '#6E86DE', '#BFE6FF'], [-60, 176, 500, '#7E6FD6', '#D9CBFF'], [1352, 170, 520, '#6F8FE0', '#C6F0F4'], [1536, 196, 486, '#7A6CD4', '#CFE0FF'], [1742, 180, 510, '#6BA2DC', '#D5F6EE'], [1940, 210, 476, '#7C70D8', '#DCCBFF']]) {
    const h = 900 - y; c.fillStyle = lin(c, 0, y, 0, 900, [[0, mix(col, WHITE, 0.16)], [1, mix(col, '#4B3FA4', 0.28)]]); c.fill(rr(x - w / 2, y, w, h, 26)); c.fillStyle = mix(col, WHITE, 0.34); c.fill(rr(x - w / 2 - 8, y - 6, w + 16, 46, 20));
    soft(c, 26, 0.6, scr, (g) => g.fill(rr(x - w / 2 + 10, y + 52, w - 20, h * 0.46, 20))); c.fillStyle = lin(c, 0, y + 58, 0, y + h * 0.5, [[0, mix(scr, col, 0.25)], [1, scr]]); c.fill(rr(x - w / 2 + 20, y + 60, w - 40, h * 0.42, 16));
    c.fillStyle = mix(col, WHITE, 0.24); c.fill(rr(x - w / 2 - 4, y + h * 0.58, w + 8, 34, 14)); for (const [k, q] of [[-0.24, '#FFE6A0'], [0.02, '#C9F3EE'], [0.26, '#D9C9FF']]) { c.fillStyle = q; c.fill(el(x + k * w, y + h * 0.58 + 16, 9)); }
  }
  // พื้นมันเงาสะท้อนไฟ
  c.fillStyle = lin(c, 0, 880, 0, YB, [[0, '#7467C6'], [1, '#9382D8']]); c.fillRect(X0, 880, W, YB - 880); c.fillStyle = 'rgba(226,218,255,.4)'; c.fillRect(X0, 878, W, 6);
  for (const [x, w, col] of [[-262, 110, '#BFE6FF'], [-60, 100, '#D9CBFF'], [1352, 96, '#C6F0F4'], [1536, 116, '#CFE0FF'], [1742, 104, '#D5F6EE'], [1940, 120, '#DCCBFF']]) soft(c, 16, 0.4, col, (g) => g.fill(rr(x - w / 2, 890, w, 130, 40)));
}
/** สายไฟ + โบเก้ลอยหน้าพื้นหลัง (คมกว่าฉากนิดเดียว) */
function lights(c) {
  for (const [a, b, y, d] of [[X0 - 20, 118, 70, 96], [1284, 1700, 66, 104], [1700, X0 + W + 20, 66, 92]]) {
    soft(c, 1.4, 0.6, '#5A50B4', (g) => { g.lineWidth = 4; g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo((a + b) / 2, y + d * 2, b, y); g.stroke(); });
    const n = Math.round((b - a) / 74); for (let i = 1; i < n; i++) { const k = i / n, x = a + (b - a) * k, yy = y + d * 4 * k * (1 - k) + 12; soft(c, 20, 0.6, '#FFE3A0', (g) => g.fill(el(x, yy, 26))); soft(c, 2, 1, '#FFF4CF', (g) => g.fill(el(x, yy, 9, 11))); }
  }
  const r = rng(77); for (let i = 0; i < 34; i++) { const x = X0 + r() * W, y = Y0 + r() * 1180, R = 14 + r() * 38, col = ['#CFE4FF', '#E2D2FF', '#FFF0C4', '#C9F4F0'][i % 4]; if (x > x0 - 60 && x < x1 + 60) continue; soft(c, 3, 0.1 + r() * 0.14, col, (g) => g.fill(el(x, y, R))); soft(c, 1.6, 0.16, col, (g) => { g.lineWidth = 3; g.stroke(el(x, y, R - 2)); }); }
}

// ══════════════ ตัวตู้ ══════════════
function bow(c, x, y, s, col) {
  const d = mix(col, PKD, 0.7), k = s * 1.2;
  for (const g of [-1, 1]) mat(c, P((p) => { p.moveTo(x + g * 4 * s, y); p.quadraticCurveTo(x + g * 14 * s, y + 34 * s, x + g * 26 * s, y + 64 * s); p.quadraticCurveTo(x + g * 36 * s, y + 56 * s, x + g * 46 * s, y + 52 * s); p.quadraticCurveTo(x + g * 34 * s, y + 24 * s, x + g * 20 * s, y); p.closePath(); }), [x - 46 * s, y, 92 * s, 64 * s], mix(col, d, 0.1), { d, k });
  for (const g of [-1, 1]) { mat(c, P((p) => { p.moveTo(x, y); p.bezierCurveTo(x + g * 34 * s, y - 50 * s, x + g * 96 * s, y - 46 * s, x + g * 94 * s, y - 2 * s); p.bezierCurveTo(x + g * 94 * s, y + 40 * s, x + g * 34 * s, y + 38 * s, x, y); p.closePath(); }), [x - 96 * s, y - 46 * s, 192 * s, 86 * s], col, { d, k }); for (const [a, b] of [[-14, -20], [10, 14]]) brush(c, [[x + g * 14 * s, y + a * 0.2 * s], [x + g * 40 * s, y + a * s], [x + g * 64 * s, y + b * s]], 5 * s, d, 0.42, 1.2 * s); }
}
function cabinet(c) {
  // แสงนุ่มรอบตู้ แยกตู้ออกจากพื้นหลัง
  const body = rr(x0, 110, x1 - x0, YB, 42); soft(c, 54, 0.5, '#FFD9F0', (g) => { g.fill(rr(x0 - 26, 10, x1 - x0 + 52, YB, 90)); }); soft(c, 16, 0.42, '#FFF0FA', (g) => { g.fill(rr(x0 - 10, 60, x1 - x0 + 20, YB, 60)); });
  mat(c, body, [x0, 110, x1 - x0, YB - 110], PK, { d: PKD, ang: 0.5, sh: 0.6, hl: 0.6, k: 1.8 });
  // เสาไฟสองข้าง: ร่องชมพูเข้ม หลอดไฟครีมทอง
  const cw = win.x - x0 - 34; for (const sx of [x0 + 12, win.x + win.w + 22]) { const q = rr(sx, 160, cw, 668, cw / 2); mat(c, q, [sx, 160, cw, 668], HOT, { d: '#B32F78', l: '#FF9CC4', sh: 0.2, hl: 0, edge: 0.3 }); inner(c, q, 4, 6, 7, '#A82B72', 0.5); }
  for (const [bx, by] of BULBS) { soft(c, 9, 0.55, '#FFE9B0', (g) => g.fill(el(bx, by, 27))); mat(c, el(bx, by, 21), [bx - 21, by - 21, 42, 42], '#FFF3C8', { d: '#E8A64C', sh: 0.55, k: 0.6 }); soft(c, 1.6, 0.95, WHITE, (g) => g.fill(el(bx - 6.5, by - 7.5, 6, 4.4, -0.6))); }
  // หูแมว
  for (const g of [-1, 1]) {
    const e = (k, dx, dy) => P((p) => { const X = (u) => CX + g * (430 + dx + u * k), Y = (v) => 30 + dy + v * k; p.moveTo(X(-124), Y(30)); p.quadraticCurveTo(X(-20), Y(-150), X(74), Y(-168)); p.quadraticCurveTo(X(112), Y(-172), X(122), Y(-132)); p.quadraticCurveTo(X(144), Y(-30), X(118), Y(60)); p.closePath(); });
    mat(c, e(1, 0, 0), [CX + g * 430 - 140, -140, 280, 230], PK, { d: PKD, sh: 0.5, k: 1.4 }); mat(c, e(0.62, 14, -12), [CX + g * 444 - 90, -116, 180, 150], '#FFD9E7', { d: '#E77FAE', sh: 0.4, hl: 0.3 });
  }
  // หลังคาครีมทรงโดม + แถบชมพู ดาว โบว์
  const L = x0 - 36, R = x1 + 36, dome = P((p) => { p.moveTo(L, 118); p.bezierCurveTo(L + 6, 40, L + 150, -26, CX - 220, -40); p.quadraticCurveTo(CX, -52, CX + 220, -40); p.bezierCurveTo(R - 150, -26, R - 6, 40, R, 118); p.lineTo(R, 142); p.quadraticCurveTo(R, 164, R - 24, 164); p.lineTo(L + 24, 164); p.quadraticCurveTo(L, 164, L, 142); p.closePath(); });
  soft(c, 10, 0.4, '#A82B72', (g) => { g.save(); g.clip(body); g.translate(0, 16); g.fill(dome); g.restore(); });
  mat(c, dome, [L, -50, R - L, 214], CREAM, { d: '#E29BB4', seed: 3, sh: 0.45, k: 1.4, wa: 0.2 });
  const band = rr(L + 60, 46, R - L - 120, 74, 37); soft(c, 5, 0.3, '#C76A92', (g) => { g.save(); g.clip(dome); g.translate(0, 6); g.fill(band); g.restore(); }); mat(c, band, [L + 60, 46, R - L - 120, 74], '#FF9BC5', { d: PKD, seed: 5, sh: 0.45, k: 1.1, wa: 0.2 });
  c.save(); c.setLineDash([11, 11]); c.lineCap = 'round'; c.lineWidth = 3; c.strokeStyle = 'rgba(255,240,247,.75)'; c.stroke(rr(L + 72, 58, R - L - 144, 50, 25)); c.restore();
  for (const g of [-1, 1]) { gold(c, CX + g * 330, 83, 36, 0.5); paw(c, CX + g * 215, 84, 1.25, '#FFF3F8', 0.92); paw(c, CX + g * 442, 84, 1.25, '#FFF3F8', 0.92); }
}
/** ระบายลอนสลับสีใต้ชายคา (วาดหลังกรอบกระจก จะได้เห็นเต็มลอน) */
function awning(c) {
  const L = x0 - 22, n = 15, sw = (x1 - x0 + 44) / n, one = (i, g = 0) => P((p) => { const x = L + i * sw; p.moveTo(x, 128); p.lineTo(x + sw, 128); p.lineTo(x + sw, 138); p.ellipse(x + sw / 2, 138, sw / 2, 29 + g, 0, 0, Math.PI); p.closePath(); });
  soft(c, 6, 0.42, '#7A2468', (g) => { g.save(); g.beginPath(); g.rect(x0, 120, x1 - x0, 90); g.clip(); g.translate(0, 7); for (let i = 0; i < n; i++) g.fill(one(i)); g.restore(); });
  for (let i = 0; i < n; i++) mat(c, one(i), [L + i * sw, 128, sw, 40], i % 2 ? '#FFFBF6' : '#FF7FB3', { d: i % 2 ? '#E29BB4' : PKD, sh: 0.42, hl: 0.2, k: 0.7 });
  // ชายคาครีมทับหัวระบาย
  mat(c, rr(x0 - 36, 118, x1 - x0 + 72, 22, 11), [x0 - 36, 118, x1 - x0 + 72, 22], CREAM, { d: '#E29BB4', ang: Math.PI / 2, sh: 0.4, hl: 0.4, k: 0.5 });
}
/** ปุยเมฆนุ่มรองกองของ: พูกลมสามแถว แถวหน้าสว่างสุด */
function fluff(c) {
  const r = rng(41), y = M.floor + 30; for (const [dy, R, col, d] of [[-26, 46, '#C3AEF0', '#8E78D0'], [-8, 42, '#DCCBF7', '#A78FDE'], [14, 44, '#F6EEFF', '#B9A2E6']]) {
    const B = []; for (let x = M.pile[0] - 6 + r() * 20; x < M.pile[1] + 70; x += R * (0.95 + r() * 0.5)) B.push([x, y + dy + (r() - 0.5) * 16, R * (0.78 + r() * 0.4)]);
    const p = P((q) => { for (const [a, b, k] of B) { q.moveTo(a + k, b); q.arc(a, b, k, 0, TAU); } q.rect(M.pile[0] - 10, y + dy, 760, 120); }); soft(c, 10, 0.4, '#6A56B8', (g) => g.fill(p)); c.fillStyle = lin(c, 0, y + dy - R, 0, y + dy + 60, [[0, mix(col, WHITE, 0.3)], [0.55, col], [1, mix(col, d, 0.4)]]); c.fill(p);   // ⚠ ห้ามใช้ inner()/mat() กับทรงที่วงซ้อนกัน (evenodd จะเห็นเป็นฟองใส)
    inside(c, p, () => { for (const [a, b, k] of B) { soft(c, k * 0.3, 0.42, d, (g) => g.fill(el(a + k * 0.5, b + k * 0.42, k * 0.5, k * 0.42))); soft(c, k * 0.24, 0.85, WHITE, (g) => g.fill(el(a - k * 0.16, b - k * 0.4, k * 0.6, k * 0.4))); } });
  }
}
/** สายไฟดาวในตู้: สองช่วงห้อยท้องช้างจากเพดาน (ปลายอยู่เหนือขอบกระจก = ซ่อนหลังรางและชายคา) */
function garland(c) {
  const top = win.y - 14, ends = [win.x - 10, win.x + win.w / 2, win.x + win.w + 10], dip = 112, CORD = '#FFD9E8';
  const sag = (x) => { const i = x < ends[1] ? 0 : 1, k = (x - ends[i]) / (ends[i + 1] - ends[i]); return top + dip * 4 * k * (1 - k); };
  // [x, ความยาวสายที่ห้อยลงมา, ขนาดดาว] — ช่วงซ้าย-ขวาสมมาตร ดาวกลางช่วงห้อยต่ำสุด
  const drops = [[314, 44, 18], [396, 70, 22], [490, 40, 17], [582, 60, 20]].flatMap(([x, l, r]) => [[x, l, r], [2 * ends[1] - x, l, r]]);
  const cords = (g) => { for (let i = 0; i < 2; i++) { g.beginPath(); g.moveTo(ends[i], top); g.quadraticCurveTo((ends[i] + ends[i + 1]) / 2, top + dip * 2, ends[i + 1], top); g.stroke(); } };
  const lines = (g) => { for (const [x, l, r] of drops) { g.beginPath(); g.moveTo(x, sag(x)); g.lineTo(x, sag(x) + l); g.stroke(); void r; } };
  // เงาบนผนังหลัง (เยื้องลงขวา) — บอกว่าสายห้อยอยู่หน้าผนัง
  soft(c, 4, 0.34, '#3E2A8E', (g) => { g.save(); g.translate(9, 13); g.lineCap = 'round'; g.lineWidth = 6; cords(g); g.lineWidth = 4; lines(g); for (const [x, l, r] of drops) g.fill(star(x, sag(x) + l + r + 3, r)); g.restore(); });
  c.save(); c.lineCap = 'round';
  // สายหลัก: เชือกชมพูอ่อน ขอบล่างเข้ม ไฮไลต์บน
  c.strokeStyle = '#B66AA6'; c.lineWidth = 6; cords(c); c.strokeStyle = CORD; c.lineWidth = 4.2; c.translate(0, -0.7); cords(c); c.translate(0, 0.7);
  c.strokeStyle = '#B66AA6'; c.lineWidth = 3.8; lines(c); c.strokeStyle = CORD; c.lineWidth = 2.4; lines(c);
  c.restore();
  for (const [x, l, r] of drops) {
    const y = sag(x), sy = y + l + r + 3;
    mat(c, el(x, y + 1, 6.2, 5.4), [x - 6.2, y - 4.4, 12.4, 10.8], '#FF9BC5', { d: PKD, sh: 0.5, k: 0.25 });   // ปมผูก
    soft(c, 14, 0.42, '#FFE59A', (g) => g.fill(el(x, sy, r * 1.5)));
    c.strokeStyle = '#D98E36'; c.lineWidth = 3; c.stroke(el(x, sy - r - 1, 4.4)); c.strokeStyle = '#FFE08A'; c.lineWidth = 1.6; c.stroke(el(x, sy - r - 1, 4.4));   // ห่วงทอง
    gold(c, x, sy, r);
  }
}
/** ข้างในตู้: ผนังม่วงเข้ม ลายอุ้งเท้าจาง สายไฟดาว ราง กองเมฆ ช่องรับของ */
function interior(c) {
  const { chute } = M, g0 = rr(win.x, win.y, win.w, win.h, 26);
  // กรอบกระจกสีอ่อน = เส้นแบ่งตู้ชมพูกับข้างใน
  const fr = rr(win.x - 18, win.y - 18, win.w + 36, win.h + 36, 42); soft(c, 7, 0.4, '#A82B72', (g) => { g.translate(0, 5); g.fill(fr); }); mat(c, fr, [win.x - 18, win.y - 18, win.w + 36, win.h + 36], '#FFE4EF', { d: '#E384B0', sh: 0.45, k: 0.9 });
  c.save(); c.clip(g0);
  c.fillStyle = lin(c, 0, win.y, 0, win.y + win.h, [[0, '#6C5CC2'], [0.5, '#8F7BDA'], [1, '#B79FEC']]); c.fillRect(win.x, win.y, win.w, win.h);
  soft(c, 90, 0.42, '#C7B6FF', (g) => g.fill(el(win.x + win.w * 0.56, win.y + 330, 330, 170)));
  const r = rng(12); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) paw(c, win.x + 96 + i * 158 + (j % 2) * 79, win.y + 130 + j * 122, 2.1, '#FFFFFF', 0.13, (r() - 0.5) * 0.4);
  // สายไฟดาว (วาดใหม่ 23 ธ.ค. ผู้ใช้: "เส้นมันเหมือนลอยอยู่"): สายห้อยจากเพดานตู้ ปลายทุกเส้นหายไปหลังราง/ชายคา ไม่มีปลายลอยกลางผนัง
  //   มีเงาทอดบนผนังหลัง · ปมผูกตรงที่แขวนดาว · ห่วงทองบนหัวดาว
  garland(c);
  // เงาใต้เพดาน + ราง
  c.fillStyle = lin(c, 0, win.y, 0, win.y + 84, [[0, 'rgba(58,36,132,.5)'], [1, 'rgba(58,36,132,0)']]); c.fillRect(win.x, win.y, win.w, 84);
  mat(c, rr(win.x + 20, M.rail - 15, win.w - 40, 28, 14), [win.x + 20, M.rail - 15, win.w - 40, 28], '#FFB4D2', { d: PKD, ang: Math.PI / 2, sh: 0.5, k: 0.6 }); for (const sx of [win.x + 40, win.x + win.w - 40]) mat(c, el(sx, M.rail - 1, 11), [sx - 11, M.rail - 12, 22, 22], GOLD, { d: GD, k: 0.4 });
  // ช่องรับของ: ผนังหลังชมพูสด + ช่องมืดด้านล่าง
  const ch = rr(chute.x0, chute.top, chute.x1 - chute.x0, chute.bot - chute.top + 40, 18); mat(c, ch, [chute.x0, chute.top, chute.x1 - chute.x0, 250], '#FF97C0', { d: PKD, seed: 7, sh: 0.45, wa: 0.2 }); inner(c, ch, 0, 10, 12, '#A82B72', 0.35);
  c.fillStyle = lin(c, 0, chute.bot - 96, 0, chute.bot - 8, [[0, 'rgba(124,32,98,0)'], [1, 'rgba(124,32,98,.62)']]); c.fillRect(chute.x0, chute.bot - 96, chute.x1 - chute.x0, 90); paw(c, (chute.x0 + chute.x1) / 2, chute.top + 88, 3.1, '#FFF1F7', 0.85);
  // ปุยเมฆรองกองของ
  fluff(c);
  c.restore();
}
/** แผงควบคุม: โต๊ะขอบชมพู หน้าครีมชมพู ฐานดาวคันโยก ลูกศร */
function panel(c) {
  const { panel: py, joy, arrows, grab } = M, X = x0 - 24, w = x1 - x0 + 48, top = rr(X, py, w, 240, 48), face = rr(X + 34, py + 22, w - 68, 172, 34);
  soft(c, 12, 0.45, '#8E2766', (g) => { g.save(); g.clip(rr(x0, 110, x1 - x0, YB, 42)); g.translate(0, -8); g.fill(top); g.restore(); });
  mat(c, top, [X, py, w, 240], '#FF83B6', { d: PKD, sh: 0.55, hl: 0.65, k: 1.4 }); soft(c, 5, 0.5, '#B32F78', (g) => g.fill(rr(X + 32, py + 20, w - 64, 176, 36)));
  mat(c, face, [X + 34, py + 22, w - 68, 172], '#FFF0F5', { d: '#EE9CC0', seed: 9, sh: 0.4, k: 1.1, wa: 0.24 });
  for (const [px, s, dy] of [[206, 2.3, 0], [1176, 2.3, 0], [1110, 1.5, 48]]) paw(c, px, py + 98 + dy, s, '#FFB5D2', 0.9); gold(c, 700, py + 140, 24);
  // ฐานดาวคันโยก
  soft(c, 9, 0.45, '#C76A92', (g) => g.fill(el(joy.x + 5, joy.y + 42, 88, 26))); mat(c, star(joy.x, joy.y + 16, 82, -Math.PI / 2, 0.62), [joy.x - 82, joy.y - 66, 164, 160], GOLD, { d: GD, seed: 11, sh: 0.55, k: 1.3 }); const hole = el(joy.x, joy.y + 16, 34, 18); mat(c, hole, [joy.x - 34, joy.y - 2, 68, 36], '#B9689A', { d: '#6E2F66', hl: 0, sh: 0.3 }); inner(c, hole, 2, 6, 5, '#5B2257', 0.6);
  // ลูกศร
  for (const [ax, ay] of arrows) { const g = ax < joy.x ? -1 : 1, q = P((p) => { p.moveTo(ax + g * 28, ay - 11); p.quadraticCurveTo(ax + g * 43, ay, ax + g * 28, ay + 11); p.lineTo(ax - g * 17, ay + 37); p.quadraticCurveTo(ax - g * 30, ay + 42, ax - g * 29, ay + 27); p.lineTo(ax - g * 29, ay - 27); p.quadraticCurveTo(ax - g * 30, ay - 42, ax - g * 17, ay - 37); p.closePath(); }); soft(c, 5, 0.4, '#D0588E', (k) => { k.translate(2, 6); k.fill(q); }); mat(c, q, [ax - 40, ay - 42, 80, 84], '#FF6AA6', { d: '#B32F78', sh: 0.5, k: 0.8 }); }
  soft(c, 11, 0.4, '#C76A92', (g) => g.fill(el(grab.x + 6, grab.y + 48, 142, 40)));
}
const draw = (c) => { cabinet(c); interior(c); awning(c); bow(c, CX, 82, 1.12, '#FF6FA9'); gold(c, CX, 82, 25); panel(c); };

export function room() {
  const K = ART_K, [cv, c] = cvs(ROOM.w * K, ROOM.h * K); c.imageSmoothingQuality = 'high';
  { const [t, b] = cvs(ROOM.w * 0.5, ROOM.h * 0.5); b.scale(0.5, 0.5); b.translate(-X0, -Y0); backdrop(b); c.save(); c.filter = `blur(${8 * K}px)`; c.drawImage(t, -20, -20, cv.width + 40, cv.height + 40); c.restore(); c.save(); c.scale(K, K); c.translate(-X0, -Y0); lights(c); c.restore(); }
  // ตัวตู้วาดทีละแผ่นที่ SS แล้วย่อ (ผืนเดียวกินหน่วยความจำมาก)
  const m = 60, tw = 400; for (let ty = 0; ty < ROOM.h; ty += 380) for (let tx = 200; tx < 1800; tx += tw) {
    const th = Math.min(380, ROOM.h - ty), [t, g] = cvs((tw + m * 2) * SS, (th + m * 2) * SS); g.scale(SS, SS); g.translate(-(tx + X0 - m), -(ty + Y0 - m)); draw(g); c.drawImage(t, m * SS, m * SS, tw * SS, th * SS, tx * K, ty * K, tw * K, th * K); t.width = t.height = 0;
  }
  return cv;
}
/** ชั้นหน้าสุด: เงาในขอบกระจก + แสงสะท้อนเฉียง + กล่องกระจกช่องรับของ + ขอบล่างบังก้นกองของ */
export function front() {
  const [fx, fy, fw, fh] = FRONT_AT, [cv, c] = cvs(fw * SS, fh * SS), { chute } = M; c.scale(SS, SS); c.translate(-fx, -fy);
  inside(c, rr(win.x, win.y, win.w, win.h, 26), () => {
    soft(c, 12, 0.34, '#4A2C92', (g) => { g.lineWidth = 34; g.stroke(rr(win.x - 10, win.y - 10, win.w + 20, win.h + 20, 34)); });
    for (const [x, w, a] of [[win.x + 150, 62, 0.17], [win.x + 246, 22, 0.14], [win.x + win.w - 200, 84, 0.1]]) soft(c, 5, a, WHITE, (g) => { g.beginPath(); g.moveTo(x, win.y); g.lineTo(x + w, win.y); g.lineTo(x + w - win.h * 0.42, win.y + win.h); g.lineTo(x - win.h * 0.42, win.y + win.h); g.fill(); });
  });
  const bx = chute.x0 + 6, bw = chute.x1 - chute.x0 + 4, by = chute.top, bh = M.floor - chute.top + 16, ax = bx + bw / 2, ay = by + 34;
  c.fillStyle = 'rgba(255,246,252,.14)'; c.fill(rr(bx, by, bw, bh, 14));
  for (const [q, w, a] of [[[[bx + 8, by], [bx + bw - 8, by]], 5, 0.9], [[[bx + bw, by + 10], [bx + bw, by + bh]], 4, 0.75], [[[bx + 20, by + 22], [bx + 20, by + bh - 26]], 3, 0.4]]) soft(c, 0.4, a, WHITE, (g) => { g.lineWidth = w; g.beginPath(); g.moveTo(...q[0]); g.lineTo(...q[1]); g.stroke(); });
  soft(c, 0.5, 0.9, WHITE, (g) => { g.lineWidth = 6; g.beginPath(); g.moveTo(ax - 18, ay); g.lineTo(ax + 18, ay); g.lineTo(ax, ay + 18); g.closePath(); g.fill(); g.stroke(); });
  const sill = rr(win.x - 14, win.y + win.h - 14, win.w + 28, 48, 24); mat(c, sill, [win.x - 14, win.y + win.h - 14, win.w + 28, 48], '#FFD9E8', { d: '#E384B0', ang: 1.4, sh: 0.5, k: 0.9 });
  return cv;
}
/** ดูตัวอย่าง (หน่วยสนาม) — ใช้ตอนวาด */
export function peekAt(x, y, w, h, k = 1) { const [cv, c] = cvs(w * k, h * k); c.scale(k, k); c.translate(-x, -y); const [t, b] = cvs(ROOM.w * 0.5, ROOM.h * 0.5); b.scale(0.5, 0.5); b.translate(-X0, -Y0); backdrop(b); c.save(); c.filter = `blur(${8 * k}px)`; c.drawImage(t, X0, Y0, ROOM.w, ROOM.h); c.restore(); lights(c); draw(c); return cv; }
