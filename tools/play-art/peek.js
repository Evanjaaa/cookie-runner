// tools/play-art/peek.js — ห้องของเล่นแมวของเกม "จ๊ะเอ๋เจ้าเหมียว" (ผู้ใช้ 18 ธ.ค. 2026 · วาดใหม่ทั้งห้อง 23 ธ.ค. 2026 "ยังไม่สวยไม่เรียบร้อย")
// จัดวางตามแบบที่ผู้ใช้ส่ง: ห้องไม้ชมพูพาสเทล แดดเช้าจากหน้าต่าง · แถวหลัง เต็นท์ ถ้วยยักษ์ คอนโด · แถวหน้า กล่อง ตะกร้า อุโมงค์ บนพรมวงรี
// พู่กัน soft-kit.js (สีน้ำนุ่ม ไม่นูน ไม่มีเส้นขอบตัด) · อบเป็นภาพ: node tools/bake-play-art.mjs peek
//   room()   ห้องทั้งผืน 2400×1330 รวมที่ซ่อนทุกจุด (ภาพตอนไม่มีน้อง) · วาดที่ SS เท่าแล้วย่อเหลือ ART_K
//   fronts() ส่วนหน้าของที่ซ่อนแต่ละจุด (วาดทับตัวน้องตอนโผล่) — ช่องที่น้องโผล่เจาะโปร่ง ห้ามมีเงาฟุ้งนอกตัวชิ้น (จะทับซ้อนเป็นสองชั้น)
// ⚠ ตำแหน่งช่อง/ขอบที่น้องเกาะมาจาก src/town/play/peek-layout.js (ตัวเกมใช้ชุดเดียวกัน)
import { SPOTS, ROOM, FLOOR, HOLE, ART_K } from '../../src/town/play/peek-layout.js';
import { TAU, WHITE, rng, mix, rgba, cvs, P, D, el, rr, poly, curve, at, hull, lin, soft, inner, wash, mat, brush, tube, cast, cut, inside, paw, PAW, yarn, leaf } from './soft-kit.js';

export const SS = 2.2;   // = 2 × ART_K: ย่อครึ่งพอดี ขอบเนียนสุด
const X0 = -ROOM.fx, Y0 = -ROOM.fy, XW = ROOM.w, YB = ROOM.h - ROOM.fy;

// ══════════════ ห้อง ══════════════
function wall(c) {
  c.fillStyle = lin(c, 0, Y0, 0, FLOOR, [[0, '#F6D2E3'], [0.55, '#F9DCE8'], [1, '#FCE6EA']]); c.fillRect(X0, Y0, XW, FLOOR - Y0 + 4);
  c.fillStyle = lin(c, X0, 0, X0 + XW, 0, [[0, 'rgba(255,221,204,.55)'], [0.34, 'rgba(255,224,216,0)'], [0.6, 'rgba(226,202,246,.1)'], [1, 'rgba(216,192,246,.66)']]); c.fillRect(X0, Y0, XW, FLOOR - Y0 + 4);
  wash(c, rr(X0, Y0, XW, FLOOR - Y0, 0), [X0, Y0, XW, FLOOR - Y0], 21, ['#FFF3F6', '#F4C6DC', '#FFFFFF', '#EBCBF2'], 0.16, 16);
  // ผนังไม้ตีตั้ง: ร่องบางคู่เงา-แสง
  for (let i = 0, x = X0 - 24; x < X0 + XW; i++, x += 122) { if (i % 2) { c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(x, Y0, 122, FLOOR - Y0); } c.fillStyle = 'rgba(204,128,164,.26)'; c.fillRect(x - 1.3, Y0, 2.6, FLOOR - Y0); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(x + 1.5, Y0, 1.7, FLOOR - Y0); }
}
function floor(c) {
  const vx = 880, vy = -300, k = (y) => (y - vy) / (FLOOR - vy), r = rng(5), n = 30, w = 96;
  c.fillStyle = lin(c, 0, FLOOR, 0, YB, [[0, '#F3C4B1'], [0.28, '#F7CDB9'], [1, '#F0B8A4']]); c.fillRect(X0, FLOOR - 2, XW, YB - FLOOR + 4);
  const X = (i, y) => vx + (i * w - 40) * k(y);
  for (let i = -n; i < n; i++) {
    const p = P((q) => { q.moveTo(X(i, FLOOR), FLOOR); q.lineTo(X(i + 1, FLOOR), FLOOR); q.lineTo(X(i + 1, YB), YB); q.lineTo(X(i, YB), YB); q.closePath(); }), t = r();
    c.fillStyle = t < 0.4 ? rgba('#FFE6D6', 0.1 + t * 0.5) : rgba('#DE947F', (t - 0.4) * 0.2); c.fill(p);
    // รอยต่อแผ่นไม้ (สลับกันทุกแถว)
    for (let y = FLOOR + 26 + r() * 120; y < YB; y += 150 + r() * 160) { c.fillStyle = 'rgba(196,112,94,.3)'; c.fillRect(X(i, y), y, X(i + 1, y) - X(i, y), 2.2 * k(y)); c.fillStyle = 'rgba(255,238,226,.5)'; c.fillRect(X(i, y), y + 2.4 * k(y), X(i + 1, y) - X(i, y), 1.5 * k(y)); }
    // ลายไม้จาง ๆ
    for (let j = 0; j < 2; j++) { const a = 0.2 + r() * 0.6, y0 = FLOOR + r() * 330, y1 = y0 + 90 + r() * 180; brush(c, [[X(i + a, y0), y0], [X(i + a + 0.05, (y0 + y1) / 2), (y0 + y1) / 2], [X(i + a, y1), y1]], 3.4 * k(y0), '#D98F7A', 0.2, 0.8); }
    for (const [d, col, W] of [[0, 'rgba(196,112,94,.34)', 2.1], [2.4, 'rgba(255,240,230,.55)', 1.4]]) { c.fillStyle = col; c.fill(P((q) => { q.moveTo(X(i, FLOOR) + d, FLOOR); q.lineTo(X(i, FLOOR) + d + W, FLOOR); q.lineTo(X(i, YB) + (d + W) * k(YB), YB); q.lineTo(X(i, YB) + d * k(YB), YB); q.closePath(); })); }
  }
  c.fillStyle = lin(c, 0, FLOOR, 0, FLOOR + 90, [[0, 'rgba(178,98,104,.3)'], [1, 'rgba(178,98,104,0)']]); c.fillRect(X0, FLOOR, XW, 90);
  // บัวพื้น
  const y = FLOOR - 40, h = 42; c.fillStyle = lin(c, 0, y, 0, y + h, [[0, '#FBE3D9'], [0.2, '#F8D6CA'], [1, '#EFBDB0']]); c.fillRect(X0, y, XW, h); c.fillStyle = 'rgba(255,250,246,.95)'; c.fillRect(X0, y, XW, 4); c.fillStyle = 'rgba(206,130,134,.34)'; c.fillRect(X0, y - 2, XW, 2); c.fillRect(X0, y + 10, XW, 1.6); c.fillStyle = 'rgba(186,104,104,.4)'; c.fillRect(X0, y + h - 2.4, XW, 2.4);
}
/** ก้อนเมฆแบนนุ่ม: พูกลมไล่ขนาดบนฐานแคปซูลปลายมน */
function cloud(c, x, y, w, a = 1) {
  const B = [[-0.36, 0, 0.16], [-0.16, -0.09, 0.21], [0.07, -0.14, 0.25], [0.28, -0.05, 0.19], [0.42, 0.02, 0.12]], p = P((q) => { for (const [bx, by, r] of B) { const R = Math.min(r, 0.13 - by); q.moveTo(x + (bx + R) * w, y + by * w); q.arc(x + bx * w, y + by * w, R * w, 0, TAU); } q.roundRect(x - w * 0.56, y - w * 0.09, w * 1.14, w * 0.22, w * 0.11); });
  c.save(); c.globalAlpha = a; soft(c, 1.2, 1, '#E3ECFA', (g) => g.fill(p)); c.save(); c.clip(p); soft(c, w * 0.045, 1, '#FFFFFF', (g) => { g.translate(-w * 0.015, -w * 0.05); g.fill(p); }); c.restore(); c.restore();
}
function bush(c, x, y, r, col) {
  const p = P((q) => { for (const [dx, dy, k] of [[-0.62, 0.12, 0.5], [-0.24, -0.2, 0.58], [0.26, -0.24, 0.6], [0.66, 0.1, 0.5], [0, 0.2, 0.72]]) { q.moveTo(x + dx * r + k * r, y + dy * r); q.arc(x + dx * r, y + dy * r, k * r, 0, TAU); } });
  c.fillStyle = lin(c, 0, y - r, 0, y + r * 0.7, [[0, mix(col, '#FDFFE2', 0.5)], [0.5, col], [1, mix(col, '#5E9E84', 0.4)]]); c.fill(p);
  inside(c, p, () => { for (const [dx, dy] of [[-0.3, -0.4], [0.2, -0.46], [0.6, -0.1], [-0.66, -0.1], [0.02, 0]]) soft(c, r * 0.07, 0.5, mix(col, '#FFFFEA', 0.7), (g) => { g.lineWidth = r * 0.07; g.beginPath(); g.arc(x + dx * r, y + dy * r + r * 0.24, r * 0.26, Math.PI * 1.12, Math.PI * 1.72); g.stroke(); }); });
}
const arch = (cx, hw, top, base) => P((p) => { p.moveTo(cx - hw, base); p.lineTo(cx - hw, top + hw); p.arc(cx, top + hw, hw, Math.PI, 0); p.lineTo(cx + hw, base); p.closePath(); });
/** หน้าต่างโค้งกรอบไม้: วิวฟ้าใส เมฆ พุ่มไม้ · bars = ตำแหน่งซี่ตั้ง (จากกลาง) · rail = ซี่นอน */
function archWindow(c, { cx, hw, top, sill, bars, rail, seed = 1 }) {
  const F = 26, out = arch(cx, hw, top, sill), glass = arch(cx, hw - F, top + F, sill - 4), W = '#F6D3C4', DK = '#C98A86', gx = cx - hw + F, gw = (hw - F) * 2, gy = top + F;
  soft(c, 12, 0.34, '#B8708F', (g) => { g.translate(5, 8); g.fill(out); });
  mat(c, out, [cx - hw, top, hw * 2, sill - top], W, { d: DK, seed: 3, sh: 0.25, hl: 0.5, edge: 0.6 });
  inside(c, glass, () => {
    c.fillStyle = lin(c, 0, gy, 0, sill, [[0, '#9FD6F5'], [0.45, '#C4E8FA'], [0.8, '#E9F7FB'], [1, '#FBFBF0']]); c.fillRect(gx - 4, gy - 4, gw + 8, sill - gy + 8);
    const r = rng(seed), q = gw / 500; cloud(c, cx - gw * 0.27, sill - 150 * q - 30, 190 * q, 0.96); cloud(c, cx + gw * 0.3, sill - 206 * q - 30, 170 * q, 0.92); cloud(c, cx + gw * 0.02, sill - 330 * q, 150 * q, 0.7);
    for (const [k, R, col, dy] of [[-0.36, 62, '#BFE3A6', 6], [0.1, 58, '#C9E8AE', 10], [0.42, 70, '#B4DDA2', 4], [-0.5, 78, '#9FD3A0', 26], [-0.14, 66, '#A6D8A2', 30], [0.26, 74, '#9CD19E', 28], [0.54, 64, '#A9D9A4', 34]]) bush(c, cx + gw * k, sill - 34 * q + dy * q, R * q * (0.94 + r() * 0.12), col);
    // แดดเฉียงบนกระจก
    for (const [k, w, a] of [[-0.3, 0.13, 0.3], [-0.12, 0.05, 0.24], [0.26, 0.09, 0.2]]) soft(c, 4, a, WHITE, (g) => g.fill(P((p) => { const x = cx + gw * k, u = gw * w, H = sill - gy; p.moveTo(x + H * 0.36, gy); p.lineTo(x + u + H * 0.36, gy); p.lineTo(x + u - H * 0.1, sill); p.lineTo(x - H * 0.1, sill); p.closePath(); })));
  });
  inner(c, glass, 4, 6, 5, '#A9728E', 0.42);
  const bar = (x, y, w, h) => { const p = rr(x, y, w, h, 4); soft(c, 4, 0.3, '#7F7FA8', (g) => { g.save(); g.clip(glass); g.translate(3, 5); g.fill(p); g.restore(); }); mat(c, p, [x, y, w, h], W, { d: DK, sh: 0.2, hl: 0.4, edge: 0.6 }); };
  c.save(); c.clip(out); for (const b of bars) bar(cx + b - 8, gy - 20, 16, sill - gy + 20); for (const y of rail) bar(cx - hw + 8, y - 8, hw * 2 - 16, 16); c.restore();
  // ขอบวางของใต้หน้าต่าง
  const sx = cx - hw - 26, sw = hw * 2 + 52; soft(c, 10, 0.4, '#B5627E', (g) => g.fill(rr(sx + 14, sill + 20, sw - 28, 20, 8)));
  mat(c, rr(sx, sill - 8, sw, 34, 10), [sx, sill - 8, sw, 34], '#F8D9CB', { d: DK, seed: 4, sh: 0.3, edge: 0.7 });
}
/** ม่านผ้านุ่มรวบข้างหน้าต่าง: ริมนอก x · side 1 = ผ้ากางไปทางขวา / −1 = ไปทางซ้าย */
function drape(c, x, y0, y1, w, side, col) {
  const s = side, tie = y0 + (y1 - y0) * 0.62, p = P((q) => { q.moveTo(x - s * 4, y0); q.lineTo(x + s * w, y0); q.bezierCurveTo(x + s * w * 1.02, y0 + (tie - y0) * 0.5, x + s * w * 0.62, tie - 40, x + s * w * 0.34, tie); q.bezierCurveTo(x + s * w * 0.56, tie + 40, x + s * w * 0.62, y1 - 40, x + s * w * 0.6, y1); q.quadraticCurveTo(x + s * w * 0.3, y1 + 10, x - s * 4, y1); q.closePath(); }), bx = Math.min(x - s * 4, x + s * w);
  soft(c, 8, 0.24, '#A9708F', (g) => { g.translate(s * 4, 6); g.fill(p); }); mat(c, p, [bx, y0, w + 4, y1 - y0], col, { d: mix(col, '#9A7BB8', 0.4), seed: 9, sh: 0.4, hl: 0.4 });
  inside(c, p, () => { for (const k of [0.14, 0.34, 0.54, 0.74, 0.92]) { const a = [[x + s * w * k, y0], [x + s * w * (k * 0.86), y0 + (tie - y0) * 0.55], [x + s * w * k * 0.38, tie]], b = [[x + s * w * k * 0.38, tie], [x + s * w * k * 0.58, tie + (y1 - tie) * 0.4], [x + s * w * k * 0.62, y1]]; for (const L of [a, b]) { brush(c, L, 9, mix(col, '#9A7BB8', 0.5), 0.36, 3, [0.7, 0.7]); brush(c, L.map(([u, v]) => [u - 7, v]), 6, WHITE, 0.6, 2.4, [0.7, 0.7]); } } });
  const tx = Math.min(x - s * 6, x + s * w * 0.42), tw = w * 0.42 + 6; mat(c, rr(tx, tie - 9, tw, 18, 9), [tx, tie - 9, tw, 18], '#F7AFC6', { sh: 0.4 });
}
function frame(c, x, y, w, h, fn) {
  const o = rr(x - w / 2, y - h / 2, w, h, 9), i = rr(x - w / 2 + 13, y - h / 2 + 13, w - 26, h - 26, 4); soft(c, 7, 0.34, '#B5627E', (g) => { g.translate(4, 7); g.fill(o); });
  mat(c, o, [x - w / 2, y - h / 2, w, h], '#F0C3B4', { d: '#C5847F', seed: 6, sh: 0.3, edge: 0.6 }); c.fillStyle = lin(c, 0, y - h / 2, 0, y + h / 2, [[0, '#FFF8F2'], [1, '#FFEDEA']]); c.fill(i); inner(c, i, 3, 4, 3, '#B9788C', 0.42); fn(c);
}
/** กระถาง */
function pot(c, x, y, w, h, col) {
  const p = P((q) => { q.moveTo(x - w * 0.42, y + h * 0.2); q.lineTo(x + w * 0.42, y + h * 0.2); q.quadraticCurveTo(x + w * 0.36, y + h * 0.96, x + w * 0.24, y + h); q.lineTo(x - w * 0.24, y + h); q.quadraticCurveTo(x - w * 0.36, y + h * 0.96, x - w * 0.42, y + h * 0.2); q.closePath(); });
  mat(c, p, [x - w / 2, y, w, h], col, { seed: 8, sh: 0.55 }); inside(c, p, () => soft(c, 4, 0.35, mix(col, '#A24E74', 0.5), (g) => g.fillRect(x - w / 2, y + h * 0.2, w, h * 0.12)));
  mat(c, rr(x - w / 2, y, w, h * 0.27, h * 0.08), [x - w / 2, y, w, h * 0.27], mix(col, WHITE, 0.3), { sh: 0.35 });
}
const GREEN = ['#A7D59A', '#8FC795', '#BEE0A6', '#9BD0A6'];
/** ต้นไม้เลื้อย: list = เส้นก้านจากกระถาง ใบสลับซ้ายขวา เล็กลงตามปลาย */
function vines(c, list, L0, seed) {
  const r = rng(seed);
  for (const pts of list) {
    const len = pts.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0), n = Math.max(3, Math.round(len / (L0 * 0.62))); brush(c, pts, 4, '#7DB487', 1, 0.4, [1, 0.5]);
    for (let i = n; i >= 1; i--) { const t = i / n, [x, y] = at(pts, t), s = i % 2 ? 1 : -1, L = L0 * (1.04 - t * 0.38) * (0.92 + r() * 0.16); leaf(c, x, y, L, Math.PI / 2 - s * (0.62 + r() * 0.36) * (i === n ? 0.25 : 1), GREEN[(i + seed) % 4], 0.44); }
  }
}
function rug(c) {
  const cx = 886, cy = 790, rx = 872, ry = 214, r = rng(31), E = (a, k = 1, d = 0) => [cx + Math.cos(a) * (rx * k + d), cy + Math.sin(a) * (ry * k + d * 0.42)], per = (y) => 0.72 + ((y - cy + ry) / (ry * 2)) * 0.5;
  soft(c, 14, 0.4, '#B9657A', (g) => g.fill(el(cx, cy + 12, rx + 6, ry + 4)));
  // ชายขนนุ่ม: เส้นสั้นปลายมนเรียงชิดรอบวง สองชั้น ระยะห่างเท่ากันตามเส้นรอบวง
  const ring = []; let L = 0; for (let i = 0, p = E(0); i <= 4000; i++) { const q = E((i / 4000) * TAU); L += Math.hypot(q[0] - p[0], q[1] - p[1]); ring.push([L, (i / 4000) * TAU]); p = q; }
  const tuft = (step, len, w, col, off) => { let j = 0; for (let s = off; s < L; s += step) { while (ring[j][0] < s) j++; const a = ring[j][1] + (r() - 0.5) * 0.004, b = E(a, 1, -12), k = per(b[1]), e = E(a + (r() - 0.5) * 0.012, 1, len * k * (0.86 + r() * 0.28)); c.strokeStyle = col[(r() * col.length) | 0]; c.lineWidth = w * k; c.beginPath(); c.moveTo(...b); c.lineTo(...e); c.stroke(); } };
  c.save(); c.lineCap = 'round'; tuft(8.4, 14, 11, ['#F6CDD6', '#F9D5DC', '#F3C6D1'], 0); tuft(8.4, 7, 10.5, ['#FFF1F0', '#FFE8E9', '#FFF6F4'], 4.2); c.restore();
  const top = el(cx, cy, rx - 6, ry - 3); c.fillStyle = lin(c, 0, cy - ry, 0, cy + ry, [[0, '#F9DDE2'], [0.5, '#FDE7E8'], [1, '#FFF0EE']]); c.fill(top);
  inside(c, top, () => {
    wash(c, top, [cx - rx, cy - ry, rx * 2, ry * 2], 14, ['#FFF6F2', '#F8CFD9', '#FFFFFF', '#FBDCCF'], 0.24, 14);
    // แถบลายขอบ: เส้นชมพูคู่ ห่างจากชายเท่ากันรอบวง
    for (const [d, w, a] of [[-46, 9, 0.62], [-64, 3.2, 0.62]]) soft(c, 0.8, a, '#F3BBC9', (g) => { g.lineWidth = w; g.stroke(el(cx, cy, rx + d, ry + d * 0.42)); });
    // อุ้งเท้าเรียงเป็นวงสองชั้น หดตามระยะ
    for (const [k, gap, s] of [[0.775, 1.34, 3.4], [0.4, 1.42, 3.2]]) {
      const M = [[0, Math.PI / 2]]; for (let i = 1, p = E(Math.PI / 2, k), t = 0; i <= 720; i++) { const a = Math.PI / 2 + (i / 720) * TAU, q = E(a, k), u = s * 29 * per(q[1]); t += Math.hypot((q[0] - p[0]) / u, (q[1] - p[1]) / (u * 0.68)); M.push([t, a]); p = q; }
      const T = M[720][0], n = Math.round(T / gap); for (let i = 0, j = 0; i < n; i++) { while (M[j][0] < ((i + 0.5) / n) * T) j++; const [x, y] = E(M[j][1], k); paw(c, x, y, s * per(y), '#F4B7C7', 0.72, 0, 0.62); }
    }
    // เนื้อพรม: ปุยกลมจาง ๆ
    for (let i = 0; i < 2600; i++) { const a = r() * TAU, k = Math.sqrt(r()) * 0.985, [x, y] = E(a, k), q = per(y) * (2.2 + r() * 2.4); c.fillStyle = r() < 0.6 ? 'rgba(255,255,255,.3)' : 'rgba(238,170,188,.12)'; c.fill(el(x, y, q, q * 0.6)); }
  });
  inner(c, top, 0, 5, 7, '#D98BA0', 0.36);
}
/** แดดจากหน้าต่างทอดลงพื้น: สองบานเฉียง นุ่มจาง */
function sun(c) {
  c.save(); c.globalCompositeOperation = 'soft-light';
  for (const [a, b, d, e] of [[650, 830, 420, 760], [866, 1046, 830, 1170]]) soft(c, 20, 0.85, '#FFF3CF', (g) => g.fill(P((p) => { p.moveTo(a, 508); p.lineTo(b, 508); p.lineTo(e, 1010); p.lineTo(d, 1010); p.closePath(); })));
  c.restore();
}

// ══════════════ ที่ซ่อนแถวหลัง ══════════════
/** โบว์เล็ก */
function bow(c, x, y, s, col) {
  const d = mix(col, '#A2355F', 0.4); for (const k of [-1, 1]) { mat(c, P((p) => { p.moveTo(x, y); p.quadraticCurveTo(x + k * 6 * s, y + 14 * s, x + k * 13 * s, y + 24 * s); p.lineTo(x + k * 4 * s, y + 21 * s); p.closePath(); }), [x - 13 * s, y, 26 * s, 24 * s], mix(col, d, 0.12), { d, sh: 0.3, k: s * 0.4 }); }
  for (const k of [-1, 1]) { mat(c, P((p) => { p.moveTo(x, y); p.bezierCurveTo(x + k * 8 * s, y - 15 * s, x + k * 24 * s, y - 13 * s, x + k * 22 * s, y); p.bezierCurveTo(x + k * 23 * s, y + 11 * s, x + k * 8 * s, y + 11 * s, x, y); p.closePath(); }), [x - 24 * s, y - 14 * s, 48 * s, 26 * s], col, { d, sh: 0.45, k: s * 0.4 }); brush(c, [[x + k * 3 * s, y], [x + k * 10 * s, y - 3 * s], [x + k * 15 * s, y - 2 * s]], 2 * s, d, 0.5, 0.5); }
  mat(c, el(x, y, 5.4 * s, 5.8 * s), [x - 6 * s, y - 6 * s, 12 * s, 12 * s], mix(col, WHITE, 0.2), { d, sh: 0.4, k: s * 0.3 });
}
function tent(c, front) {
  const hole = D(HOLE.tent()), CR = '#FCEBD8', DK = '#C98B8E', SD = '#EED0DC';
  const side = D('M206 240 C152 284 78 352 12 434 C-14 466 -27 488 -27 510 C-27 538 -8 556 16 562 L92 583 C106 500 140 392 222 246 Z'), face = D('M212 243 C156 336 108 446 79 570 Q77 583 91 584 C204 594 332 582 428 559 C447 554 453 541 448 524 C431 450 388 372 318 302 C288 272 260 252 238 241 Q222 234 212 243 Z');
  if (!front) {
    cast(c, 216, 574, 262, 26);
    const W = '#F0C9A0', WD = { d: '#B87B56' }; tube(c, curve([[252, 158], [214, 208], [196, 236]]), 27, W, WD); tube(c, curve([[170, 156], [212, 206], [232, 238]]), 27, W, WD);
    mat(c, side, [-27, 240, 250, 344], SD, { seed: 11, d: '#B0789C', sh: 0.5, wa: 0.3 });
    inside(c, side, () => { for (const [a, b, e] of [[[196, 250], [96, 372], [22, 560]], [[206, 252], [140, 380], [62, 574]]]) { brush(c, [a, b, e], 7, '#B0789C', 0.3, 2.4, [0.2, 0.9]); brush(c, [a, b, e].map(([x, y]) => [x - 7, y]), 4.5, WHITE, 0.62, 1.6, [0.2, 0.9]); } soft(c, 12, 0.32, '#A96C92', (g) => { g.lineWidth = 22; g.stroke(D('M222 246 C140 392 106 500 92 583')); }); });
  }
  mat(c, face, [78, 238, 372, 350], CR, { seed: 12, d: DK, sh: 0.45, wa: 0.3 });
  inside(c, face, () => { for (const L of [[[322, 312], [400, 420], [432, 556]], [[214, 262], [146, 372], [98, 560]]]) { brush(c, L, 6, DK, 0.22, 2.2, [0.2, 0.9]); } });
  if (!front) {
    // ข้างในเต็นท์: ผ้าม่วงกุหลาบ แสงอุ่นลอดเข้ามา
    c.fillStyle = lin(c, 0, 290, 0, 580, [[0, '#A5749E'], [0.55, '#BD8CB0'], [1, '#D6AAC2']]); c.fill(hole);
    inside(c, hole, () => { c.fillStyle = lin(c, 0, 520, 0, 580, [[0, '#D3A9C6'], [1, '#E6C2D2']]); c.fill(P((p) => { p.moveTo(120, 556); p.lineTo(196, 520); p.lineTo(330, 516); p.lineTo(392, 552); p.lineTo(392, 600); p.lineTo(120, 600); p.closePath(); })); for (const L of [[[250, 290], [214, 400], [196, 520]], [[250, 290], [302, 400], [330, 516]]]) brush(c, L, 4, '#8B5A86', 0.4, 1.4, [0.5, 1]); soft(c, 26, 0.5, '#FFD9B0', (g) => g.fill(el(256, 470, 70, 56))); });
    inner(c, hole, 7, 12, 14, '#6E3F70', 0.7); inner(c, hole, -5, 0, 10, '#6E3F70', 0.4);
  } else cut(c, hole);
  // เบาะนอน (อยู่หน้าตัวน้อง)
  inside(c, hole, () => {
    const q = curve([[146, 552], [156, 522], [200, 507], [256, 503], [312, 506], [358, 519], [370, 548], [340, 574], [256, 582], [172, 578]], true), V = '#D2B8EA';
    mat(c, q, [146, 503, 224, 80], V, { d: '#8E68B4', seed: 13, sh: 0.6, k: 0.9 }); for (const [x, y] of [[196, 526], [226, 516], [286, 516], [318, 525]]) brush(c, [[256, 533], [(256 + x) / 2, (533 + y) / 2 - 1], [x, y]], 3.4, '#8E68B4', 0.36, 1); brush(c, [[170, 548], [256, 562], [346, 545]], 4, '#8E68B4', 0.26, 1.4); mat(c, el(256, 533, 7, 5), [249, 528, 14, 10], '#EBD9F8', { d: '#8E68B4', k: 0.3 });
  });
  // ชายผ้าเปิดสองข้าง: ม้วนออก รวบด้วยโบว์ แล้วปล่อยลงพื้น
  for (const [f, lo, hx, folds, tie] of [
    [D('M253 278 C190 298 124 352 102 452 L134 452 C142 366 196 314 250 289 Z'), D('M104 452 Q92 522 86 574 Q86 583 96 583 L138 585 Q134 520 134 452 Z'), 94, [[[128, 462], [116, 520], [110, 582]]], [119, 452]],
    [D('M247 278 C318 294 384 350 404 442 L372 446 C358 360 304 312 250 289 Z'), D('M372 446 Q374 516 376 570 L424 558 Q434 554 432 545 Q418 494 404 442 Z'), 372, [[[384, 456], [394, 506], [404, 562]]], [388, 445]],
  ]) {
    soft(c, 5, 0.26, DK, (g) => { g.save(); g.clip(face); g.translate(hx < 200 ? -4 : 5, 5); g.fill(f); g.fill(lo); g.restore(); });
    mat(c, f, [hx, 278, 160, 176], '#FFF5E9', { d: DK, sh: 0.4, hl: 0.3, k: 0.7 }); mat(c, lo, [hx - 8, 442, 60, 142], '#FFF2E4', { d: DK, sh: 0.4, k: 0.7 }); for (const L of folds) { brush(c, L, 5, DK, 0.34, 1.4, [0.4, 1]); }
    bow(c, tie[0], tie[1], 0.92, '#F7A3BE');
  }
  // ชายล่าง (ขอบพื้นเต็นท์)
  tube(c, curve([[90, 580], [170, 588], [256, 588], [340, 577], [432, 553]]), 13, '#FBDCD3', { d: DK });
  if (!front) { const k = '#F6D7B2'; mat(c, rr(178, 216, 74, 32, 15), [178, 216, 74, 32], k, { d: '#B87B56', sh: 0.5, k: 0.6 }); for (const x of [196, 212, 228]) brush(c, [[x + 5, 218], [x - 1, 232], [x + 2, 247]], 3.2, '#B87B56', 0.42, 0.8, [0.6, 0.6]); }
}
function cup(c, front) {
  const x = 850, y = 378, rx = 172, ry = 44, base = 588, PK = '#F6C0DF', DK = '#B9629C';
  const body = P((p) => { p.moveTo(x - rx, y); p.bezierCurveTo(x - rx + 2, y + 112, x - 132, base - 16, x - 78, base - 3); p.quadraticCurveTo(x, base + 9, x + 78, base - 3); p.bezierCurveTo(x + 132, base - 16, x + rx - 2, y + 112, x + rx, y); p.ellipse(x, y, rx, ry, 0, 0, Math.PI); p.closePath(); });
  const ring = P((p) => { p.ellipse(x, y, rx, ry, 0, 0, TAU); p.closePath(); p.moveTo(x + rx - 12, y); p.ellipse(x, y, rx - 12, ry - 8, 0, 0, TAU, true); p.closePath(); }), lip = () => mat(c, ring, [x - rx, y - ry, rx * 2, ry * 2], '#FFF4FA', { d: DK, sh: 0.14, hl: 0, edge: 0.42, deep: 0.2 });
  if (!front) {
    cast(c, x + 4, base + 12, 176, 22);
    tube(c, D(`M${x - 160} 432 C${x - 206} 398 ${x - 250} 428 ${x - 243} 482 C${x - 237} 528 ${x - 194} 548 ${x - 142} 524`), 34, PK, { d: DK });
    mat(c, el(x, base + 1, 90, 17), [x - 90, base - 16, 180, 34], '#F3A9C8', { d: DK, sh: 0.5, k: 0.6 });
    // ข้างในถ้วย
    const op = el(x, y, rx - 8, ry - 5); c.fillStyle = lin(c, 0, y - ry, 0, y + ry, [[0, '#C983B2'], [0.55, '#DC9FC8'], [1, '#EDBEDD']]); c.fill(op); inner(c, op, 10, 12, 12, '#93447E', 0.5);
    soft(c, 6, 0.4, WHITE, (g) => { g.lineWidth = 6; g.beginPath(); g.ellipse(x, y + 8, rx - 34, ry - 14, 0, Math.PI * 1.55, Math.PI * 1.85); g.stroke(); });
    lip();
  }
  mat(c, body, [x - rx, y, rx * 2, base - y], PK, { d: DK, seed: 15, sh: 0.62, hl: 0.35, k: 1.7, wa: 0.26 });
  inside(c, body, () => {
    soft(c, 7, 0.4, DK, (g) => { g.lineWidth = 12; g.beginPath(); g.ellipse(x, y + 5, rx - 2, ry, 0, 0.1, Math.PI - 0.1); g.stroke(); });
    soft(c, 16, 0.62, WHITE, (g) => { g.lineWidth = 26; g.stroke(D(`M${x - 134} 448 C${x - 128} 496 ${x - 110} 530 ${x - 84} 552`)); });
    // อุ้งเท้าชมพูมีขอบแป้งขาว
    c.save(); c.translate(x + 2, 505); c.scale(3.7, 3.7); c.lineJoin = 'round'; c.lineWidth = 2.6; c.strokeStyle = '#FFF0F8'; c.stroke(PAW); c.fillStyle = '#F08DB4'; c.fill(PAW); c.restore();
  });
  inside(c, P((p) => p.rect(x - rx - 4, y, rx * 2 + 8, ry + 8)), lip);
}
/** เสาเชือกพัน */
function post(c, x, y0, y1, w, col = '#F2CF9F') {
  const p = rr(x - w / 2, y0, w, y1 - y0, 8), d = '#B77F55'; mat(c, p, [x - w / 2, y0, w, y1 - y0], col, { d, ang: 0.2, sh: 0.7, hl: 0.3 });
  inside(c, p, () => { for (let y = y0 - 6; y < y1 + 8; y += 11.5) { brush(c, [[x - w * 0.56, y], [x, y + 5], [x + w * 0.56, y + 1]], 2.6, d, 0.5, 0.5, [1, 1]); brush(c, [[x - w * 0.5, y + 4.5], [x, y + 9], [x + w * 0.4, y + 5.5]], 3.2, '#FFF3DC', 0.6, 1, [0.8, 0.5]); } });
}
/** เบาะกำมะหยี่ทรงแคปซูล */
const plush = (c, x, y, w, h, col, d = '#C58A7C') => { mat(c, rr(x, y, w, h, Math.min(h / 2, 30)), [x, y, w, h], col, { d, seed: ((x | 0) % 17) + 2, sh: 0.6, hl: 0.55, wa: 0.24 }); };
function condo(c, front) {
  const CR = '#F8DEC9', DK = '#BF8272', hole = D(HOLE.condo());
  const pts = []; { const cx = 1396, a = 166, top = 298, ys = 432, b = ys - top, n = 2.5; pts.push([cx - a, 588]); for (let i = 0; i <= 48; i++) { const f = Math.PI * (1 - i / 48), C = Math.cos(f), S = Math.sin(f); pts.push([cx + a * Math.sign(C) * Math.abs(C) ** (2 / n), ys - b * Math.max(0, S) ** (2 / n)]); } pts.push([cx + a, 588]); }
  const face = hull(pts), off = pts.map(([x, y]) => [x + 80, y - 16]);
  if (!front) {
    cast(c, 1392, 656, 300, 24);
    // ฐาน + ขา + เสาซ้ายกับที่นั่งสองชั้น
    plush(c, 1106, 628, 560, 36, '#F6D2C4');
    for (const x of [1300, 1500, 1602]) post(c, x, 578, 634, 48);
    post(c, 1170, 486, 634, 50); post(c, 1204, 292, 452, 50); plush(c, 1132, 254, 184, 46, '#F9D3CB'); plush(c, 1096, 442, 150, 48, '#F9D3CB');
    // เตียงบนสุด: ขอบนุ่มหนา + เบาะม่วงกุหลาบสองลอน
    post(c, 1480, 222, 316, 74);
    for (const [q, col] of [[curve([[1330, 172], [1352, 138], [1410, 124], [1462, 134], [1486, 158], [1470, 186], [1380, 190]], true), '#D690B8'], [curve([[1446, 178], [1462, 146], [1520, 128], [1582, 134], [1618, 160], [1612, 186], [1520, 192]], true), '#BE8AC6']]) mat(c, q, [1330, 124, 290, 66], col, { d: '#8A4C86', seed: 18, sh: 0.5, k: 0.8 });
    plush(c, 1302, 152, 350, 84, '#FBE8DA'); for (let i = 0; i < 9; i++) brush(c, [[1322 + i * 39, 160], [1318 + i * 39, 192], [1323 + i * 39, 226]], 4, DK, 0.16, 1.6);
    // พู่ปอมห้อย
    brush(c, [[1630, 230], [1639, 266], [1636, 300]], 3, '#D88AA2', 0.9, 0.4, [1, 1]); mat(c, el(1636, 312, 16), [1620, 296, 32, 32], '#F7A3BE', { sh: 0.6, k: 0.5 }); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; brush(c, [[1636 + Math.cos(a) * 7, 312 + Math.sin(a) * 7], [1636 + Math.cos(a) * 12, 312 + Math.sin(a) * 12], [1636 + Math.cos(a) * 18, 312 + Math.sin(a) * 18]], 3, i % 2 ? '#FBC3D4' : '#F295B4', 0.8, 0.4); }
    // ตัวบ้าน: ด้านข้างขวาลึกเข้าไป + ช่องวงรีข้าง
    const bodyB = hull([...pts, ...off]); mat(c, bodyB, [1230, 282, 412, 306], '#E9C0A8', { d: '#A9695E', seed: 19, sh: 0.6, wa: 0.24 });
    c.save(); c.transform(1, -0.12, 0, 1, 0, 0); const oy = 436 + 1604 * 0.12, ov = el(1604, oy, 17, 45); mat(c, el(1604, oy, 24, 53), [1580, oy - 53, 48, 106], '#F6D7C3', { d: DK, sh: 0.3, k: 0.6 }); c.fillStyle = lin(c, 0, oy - 45, 0, oy + 45, [[0, '#7A4C48'], [1, '#A87468']]); c.fill(ov); inner(c, ov, 4, 6, 5, '#4E2A2E', 0.6); c.restore();
  }
  mat(c, face, [1230, 298, 332, 290], CR, { d: DK, seed: 20, sh: 0.5, k: 1.3, wa: 0.3 });
  inside(c, face, () => { c.save(); c.setLineDash([10, 9]); c.lineCap = 'round'; c.lineWidth = 2.6; c.strokeStyle = rgba(DK, 0.5); const cx = 1396, k = 0.92; c.beginPath(); pts.forEach(([x, y], i) => { const q = [cx + (x - cx) * k, 588 + (y - 588) * 0.945 - (i === 0 || i === pts.length - 1 ? 14 : 0)]; i ? c.lineTo(...q) : c.moveTo(...q); }); c.stroke(); c.restore(); });
  // ขอบกำมะหยี่รอบช่อง
  const ringP = P((p) => { p.addPath(D(HOLE.condo(17))); p.addPath(hole); }); soft(c, 5, 0.3, DK, (g) => { g.save(); g.clip(face); g.translate(3, 5); g.fill(D(HOLE.condo(17))); g.restore(); });
  c.save(); c.clip(ringP, 'evenodd'); mat(c, D(HOLE.condo(17)), [1268, 329, 254, 234], '#FDEEE0', { d: DK, sh: 0.45, hl: 0.4, k: 0.7 }); c.restore();
  if (!front) {
    c.fillStyle = lin(c, 0, 346, 0, 546, [[0, '#744743'], [0.6, '#95625A'], [1, '#B98A78']]); c.fill(hole); inside(c, hole, () => { soft(c, 9, 0.75, '#CFA08B', (g) => g.fill(el(1398, 556, 120, 34))); }); inner(c, hole, 8, 12, 13, '#46242C', 0.7); inner(c, hole, -4, 0, 8, '#46242C', 0.35);
  } else cut(c, hole);
  soft(c, 1, 0.5, DK, (g) => { g.lineWidth = 2; g.stroke(hole); });
}

// ══════════════ ที่ซ่อนแถวหน้า ══════════════
function box(c, front) {
  const B = [539, 574], L = [304, 597], F = [414, 647], R = [663, 620], lb = [297, 812], fb = [412, 877], rb = [668, 842], DK = '#A7623F', K1 = '#EDBC8D', K2 = '#DDA376', K3 = '#F5CB9E';
  const opt = (seed, more) => ({ d: DK, seed, sh: 0.4, hl: 0.35, wa: 0.24, ...more });
  if (!front) {
    cast(c, 492, 852, 236, 34);
    // ข้างในกล่อง: ผนังในสองด้าน มุมลึก
    const op = poly([L, B, R, F], 2); c.fillStyle = lin(c, 0, 574, 0, 650, [[0, '#D79F70'], [1, '#A96D48']]); c.fill(op);
    inside(c, op, () => { c.fillStyle = lin(c, 539, 574, 640, 650, [[0, '#BE8459'], [1, '#93583A']]); c.fill(poly([B, R, [663, 700], [539, 700]], 0)); soft(c, 9, 0.5, '#7C4329', (g) => { g.lineWidth = 16; g.beginPath(); g.moveTo(539, 580); g.lineTo(539, 660); g.stroke(); }); soft(c, 12, 0.55, '#7C4329', (g) => { g.lineWidth = 26; g.beginPath(); g.moveTo(300, 652); g.lineTo(414, 672); g.lineTo(664, 640); g.stroke(); }); });
  }
  const left = poly([[L[0] - 3, L[1]], F, fb, lb], 5), right = poly([F, [R[0] + 3, R[1]], rb, fb], 5);
  mat(c, left, [296, 597, 118, 280], K2, opt(22, { ang: 1.3 })); mat(c, right, [412, 620, 258, 257], K1, opt(23));
  inside(c, left, () => { soft(c, 12, 0.34, DK, (g) => g.fill(poly([[290, 640], [414, 706], [414, 742], [290, 684]], 0))); c.save(); c.transform(1, 0.5, 0, 1, 352, 806); mat(c, rr(-24, -22, 46, 44, 6), [-24, -22, 46, 44], '#FBE6CE', { d: DK, sh: 0.2, hl: 0.2, edge: 0.4 }); c.fillStyle = 'rgba(196,112,96,.72)'; c.save(); c.translate(-1, 1); c.scale(1.05, 1.05); c.fill(PAW); c.restore(); c.restore(); });
  inside(c, right, () => { soft(c, 12, 0.34, DK, (g) => g.fill(poly([[414, 706], [668, 676], [668, 708], [414, 742]], 0))); c.save(); c.transform(1, -0.12, 0, 1, 548, 796); c.scale(3.7, 3.5); c.fillStyle = '#C5855B'; c.fill(PAW); c.restore(); brush(c, [[412, 690], [413, 780], [412, 872]], 4, '#FFE3C2', 0.75, 1.2, [0.6, 0.6]); });
  // ฝากล่องพับออก (สองฝาหน้า) + ฝาหลังโผล่นิดเดียวข้างขวา
  mat(c, poly([[R[0] - 2, R[1] - 2], [R[0] + 6, R[1]], [716, 686], [704, 696]], 3), [660, 618, 56, 78], K2, opt(0, { sh: 0.2 }));
  const fl = poly([L, F, [354, 724], [226, 662]], 6), fr = poly([F, R, [705, 695], [446, 729]], 6);
  soft(c, 6, 0.3, DK, (g) => { g.save(); const q = new Path2D(); q.addPath(left); q.addPath(right); g.clip(q); g.translate(3, 9); g.fill(fl); g.fill(fr); g.restore(); });
  mat(c, fl, [226, 597, 188, 128], mix(K3, K2, 0.35), opt(24)); mat(c, fr, [414, 620, 292, 110], K3, opt(25));
  // ความหนากระดาษที่ขอบปาก + รอยพับ + เทปกาว
  inside(c, fr, () => { c.save(); c.globalAlpha = 0.6; c.fillStyle = '#FFF1DC'; c.fill(poly([[532, 634], [586, 628], [618, 706], [560, 714]], 2)); c.restore(); });
  for (const [a, b] of [[L, F], [F, R]]) { brush(c, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], 6, '#FFEBD0', 0.98, 0.5, [0.9, 0.9]); brush(c, [[a[0] + 2, a[1] + 6], [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2 + 6], [b[0] + 2, b[1] + 6]], 3, DK, 0.36, 1, [0.8, 0.8]); }
  if (!front) for (const [a, b] of [[L, B], [B, R]]) brush(c, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], 5, '#FBDFBD', 0.95, 0.5, [0.9, 0.9]);
}
function basket(c, front) {
  const x = 955, y = 700, rx = 214, ry = 58, base = 862, WK = '#EFC797', DK = '#A5683F', RM = '#FAE3BC';
  const Q = (th, v) => { const w = rx - (rx - 146) * v ** 2.1; return [x + Math.sin(th) * w, (1 - v) * (y + ry * Math.cos(th)) + v * (base - 6 + 15 * Math.cos(th))]; };
  const body = P((p) => { for (let i = 0; i <= 40; i++) { const q = Q(-Math.PI / 2 + (i / 40) * Math.PI, 0); i ? p.lineTo(...q) : p.moveTo(...q); } for (let i = 1; i <= 20; i++) p.lineTo(...Q(Math.PI / 2, i / 20)); for (let i = 1; i <= 40; i++) p.lineTo(...Q(Math.PI / 2 - (i / 40) * Math.PI, 1)); for (let i = 1; i <= 20; i++) p.lineTo(...Q(-Math.PI / 2, 1 - i / 20)); p.closePath(); });
  /** ขอบเปียหนานุ่ม: ท่อกลมตามวงรี + ร่องเกลียวเฉียงระยะเท่ากัน */
  const rim = (a0, a1) => {
    const p = P((q) => q.ellipse(x, y, rx - 8, ry - 5, 0, a0, a1)); tube(c, p, 35, RM, { d: DK, hl: 0.55 });
    const E = (a, d) => [x + Math.cos(a) * (rx - 8 + d), y + Math.sin(a) * (ry - 5 + d * 0.92)], n = Math.round(Math.abs(a1 - a0) * 11.5);
    for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * ((i + 0.5) / (n + 1)), k = 0.07 + 0.05 * Math.abs(Math.sin(a)); brush(c, [E(a - k, 14.5), E(a, 1), E(a + k, -14.5)], 3, DK, 0.42, 0.7, [0.5, 0.5]); brush(c, [E(a - k + 0.022, 13), E(a + 0.022, 1), E(a + k + 0.022, -13)], 2.6, '#FFF8E6', 0.75, 0.8, [0.3, 0.3]); }
  };
  if (!front) {
    cast(c, x + 4, base + 2, 216, 28);
    const op = el(x, y, rx - 20, ry - 14); c.fillStyle = lin(c, 0, y - ry, 0, y + ry, [[0, '#B47F54'], [1, '#D9A877']]); c.fill(op); inside(c, op, () => { const q = curve([[x - 190, y + 22], [x - 150, y - 8], [x - 60, y - 20], [x + 60, y - 20], [x + 150, y - 8], [x + 190, y + 22], [x + 100, y + 58], [x - 100, y + 58]], true); mat(c, q, [x - 190, y - 20, 380, 78], '#FBE9EF', { d: '#C98BA6', seed: 27, sh: 0.4 }); for (const [a, b, d] of [[-120, -6, -96], [118, -5, 92], [-30, -14, -22]]) brush(c, [[x + a, y + b], [x + (a + d) / 2, y + 10], [x + d, y + 30]], 4, '#C98BA6', 0.3, 1.6); }); inner(c, op, 6, 12, 11, '#7A4527', 0.6);
    rim(Math.PI, TAU);
    // หูหิ้วสองข้าง
    for (const s of [-1, 1]) tube(c, D(`M${x + s * 194} ${y - 22} C${x + s * 200} ${y - 74} ${x + s * 128} ${y - 92} ${x + s * 112} ${y - 46}`), 21, RM, { d: DK });
  }
  mat(c, body, [x - rx, y, rx * 2, base - y + 10], mix(WK, DK, 0.34), { d: DK, sh: 0.4, hl: 0 });
  inside(c, body, () => {
    // ลายสาน: เส้นหวายอวบ หัวท้ายเรียวมุดใต้เส้นถัดไป สลับแถว วางตามผิวโค้งจริง
    const rows = 8, st = Math.PI / 15; for (let j = 0; j < rows; j++) for (let i = -8; i <= 8; i++) {
      const a = (i + (j % 2) * 0.5) * st, V = (k) => (j + 0.5 + k * 0.6) / rows, T = (k) => Math.max(-1.57, Math.min(1.57, a + st * k)), lit = Math.max(0, Math.cos(a + 0.6)), col = mix(mix(WK, DK, 0.16), '#FBE1B8', lit * 0.9), q = P((p) => { p.moveTo(...Q(T(-0.66), V(0))); p.bezierCurveTo(...Q(T(-0.4), V(-1)), ...Q(T(0.4), V(-1)), ...Q(T(0.66), V(0))); p.bezierCurveTo(...Q(T(0.4), V(1)), ...Q(T(-0.4), V(1)), ...Q(T(-0.66), V(0))); p.closePath(); }), y0 = Q(a, V(-0.8))[1], y1 = Q(a, V(0.8))[1];
      c.fillStyle = lin(c, 0, y0, 0, y1, [[0, mix(col, WHITE, 0.34)], [0.45, col], [1, mix(col, DK, 0.3)]]); c.fill(q);
    }
    soft(c, 12, 0.42, DK, (g) => { g.lineWidth = 30; g.beginPath(); g.ellipse(x, y + 8, rx - 4, ry, 0, 0, Math.PI); g.stroke(); }); inner(c, body, -16, -14, 20, DK, 0.5); soft(c, 16, 0.3, WHITE, (g) => g.fill(el(x - 128, y + 88, 34, 40, -0.3)));
  });
  rim(-0.12, Math.PI + 0.12);
  // ผ้าห่มลายอุ้งเท้าพาดขอบขวา
  const bl = curve([[906, 742], [950, 734], [1020, 731], [1078, 716], [1112, 704], [1136, 728], [1144, 782], [1136, 834], [1084, 852], [1022, 866], [962, 862], [936, 824], [916, 780]], true), PK = '#FBBACB', PD = '#C9557F';
  soft(c, 6, 0.34, DK, (g) => { g.save(); g.clip(body); g.translate(-5, 5); g.fill(bl); g.restore(); });
  mat(c, bl, [906, 700, 240, 166], PK, { d: PD, seed: 28, sh: 0.5, wa: 0.24 });
  inside(c, bl, () => {
    for (const [px, py, s, r] of [[958, 776, 1.35, -0.2], [1014, 764, 1.3, 0.18], [1070, 754, 1.3, -0.12], [1114, 744, 1.15, 0.24], [986, 824, 1.45, 0.14], [1042, 814, 1.4, -0.2], [1098, 802, 1.35, 0.1], [1020, 860, 1.2, 0], [1128, 826, 1.1, -0.2]]) paw(c, px, py, s, '#FFF6F8', 0.95, r);
    for (const L of [[[968, 736], [972, 790], [984, 860]], [[1058, 724], [1064, 780], [1066, 852]], [[1112, 708], [1120, 760], [1120, 838]]]) { brush(c, L, 9, PD, 0.2, 3, [0.7, 0.4]); brush(c, L.map(([a, b]) => [a - 10, b]), 7, WHITE, 0.4, 2.6, [0.7, 0.4]); }
    soft(c, 5, 0.45, WHITE, (g) => { g.lineWidth = 11; g.beginPath(); g.ellipse(x, y + 1, rx - 8, ry - 5, 0, 0.7, 1.7); g.stroke(); });
  });
}
function tunnel(c, front) {
  const hole = D(HOLE.tunnel()), LV = '#D2B0EA', RI = '#E9C3EE', DK = '#8656AE';
  const key = [[1240, 846], [1230, 776], [1240, 700], [1282, 634], [1362, 606], [1446, 632], [1494, 714], [1500, 806], [1480, 890], [1360, 878]], fp = Array.from({ length: 96 }, (_, i) => { const n = key.length, f = (i / 96) * n, a = Math.floor(f), u = f - a, q = (k) => key[(k + n) % n], [p0, p1, p2, p3] = [q(a - 1), q(a), q(a + 1), q(a + 2)]; return [0, 1].map((k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * u ** 3)); });
  const mid = [1365, 746], back = [1636, 694], bp = fp.map(([x, y]) => [back[0] + (x - mid[0]) * 0.8, back[1] + (y - mid[1]) * 0.86]), G = (i, u) => { const n = 96, f = ((i % n) + n) % n, a = Math.floor(f), t = f - a, m = (A) => [0, 1].map((k) => A[a][k] + (A[(a + 1) % n][k] - A[a][k]) * t), [p, q] = [m(fp), m(bp)]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; };
  const face = P((p) => { fp.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); p.closePath(); });
  if (!front) {
    cast(c, 1484, 868, 262, 32);
    const body = hull([...fp, ...bp]); mat(c, body, [1230, 580, 522, 312], LV, { d: DK, seed: 30, sh: 0.7, hl: 0.5, k: 1.7, wa: 0.24 });
    inside(c, body, () => {
      // จุดขาวแปะตามผิวโค้ง (บีบตามมุมมองเอง)
      for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) { const i0 = 40 + (b + (a % 2) * 0.5) * 11.5, u0 = 0.2 + a * 0.225; if (i0 > 79) continue; const p = P((q) => { for (let k = 0; k <= 30; k++) { const f = (k / 30) * TAU, z = G(Math.min(76.4, i0 + Math.sin(f) * 3.7), u0 + Math.cos(f) * 0.082); k ? q.lineTo(...z) : q.moveTo(...z); } q.closePath(); }); c.fillStyle = 'rgba(255,247,253,.93)'; c.fill(p); }
      // ตะเข็บวงแหวน
      for (const u of [0.31, 0.535, 0.765]) { const L = [38, 46, 54, 62, 70, 76.4].map((i) => G(i, u)); brush(c, L, 5, DK, 0.34, 1.6, [0.7, 0.7]); brush(c, L.map(([a, b]) => [a + 5, b]), 4, WHITE, 0.6, 1.4, [0.7, 0.7]); }
      soft(c, 22, 0.5, WHITE, (g) => { g.lineWidth = 26; g.stroke(curve([[1430, 642], [1540, 616], [1640, 604]])); }); soft(c, 24, 0.34, DK, (g) => { g.lineWidth = 44; g.stroke(curve([[1480, 892], [1600, 852], [1720, 806]])); });
    });
  }
  mat(c, face, [1230, 606, 270, 284], RI, { d: DK, seed: 31, sh: 0.45, hl: 0.5, wa: 0.2 });
  if (!front) {
    c.fillStyle = lin(c, 1270, 640, 1450, 870, [[0, '#8F629F'], [0.6, '#AE82B8'], [1, '#CBA3CF']]); c.fill(hole);
    inside(c, hole, () => { soft(c, 5, 0.62, '#E8CAE8', (g) => g.fill(poly([[1262, 850], [1362, 800], [1480, 808], [1480, 894], [1262, 870]], 14))); for (const [k, a] of [[0.82, 0.5], [0.66, 0.42]]) { c.save(); c.translate(1374 + (1 - k) * 60, 742); c.scale(k, k); c.translate(-1374, -742); soft(c, 2.4, a, '#6B3F7C', (g) => { g.lineWidth = 7; g.stroke(hole); }); c.restore(); } });
    inner(c, hole, 9, 13, 14, '#55305F', 0.72); inner(c, hole, -4, 0, 8, '#55305F', 0.3);
  } else cut(c, hole);
  soft(c, 1.2, 0.5, DK, (g) => { g.lineWidth = 2.4; g.stroke(hole); }); soft(c, 0.8, 0.9, WHITE, (g) => { g.lineWidth = 3; g.save(); g.clip(face); g.stroke(D(HOLE.tunnel(5))); g.restore(); });
}
const DRAW = { tent, cup, condo, box, basket, tunnel };
/** กรอบคร่าว ๆ ของแต่ละชิ้นรวมเงา [x0, y0, x1, y1] */
const AREA = { tent: [-80, 120, 500, 640], cup: [570, 310, 1070, 650], condo: [1060, 90, 1740, 710], box: [190, 540, 770, 930], basket: [690, 570, 1220, 930], tunnel: [1190, 560, 1800, 940] };

// ══════════════ ของเล่น ══════════════
function fish(c, x, y, s, rot) {
  const B = '#A9D0EE', DK = '#4F86BC'; cast(c, x - 4 * s, y + 42 * s, 104 * s, 15 * s, 0.3); c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  mat(c, D('M-58 2 C-82 -34 -110 -44 -119 -30 C-126 -16 -108 -6 -104 3 C-110 12 -124 26 -114 40 C-102 52 -78 30 -56 10 Z'), [-124, -44, 70, 94], mix(B, DK, 0.1), { d: DK, sh: 0.5 });
  mat(c, D('M-14 -38 C-8 -66 30 -66 44 -42 Z'), [-14, -66, 58, 28], mix(B, DK, 0.16), { d: DK, sh: 0.4 });
  const body = D('M-68 4 C-44 -44 40 -58 88 -16 Q106 0 88 16 C40 52 -40 46 -68 10 Z'); mat(c, body, [-68, -52, 174, 98], B, { d: DK, seed: 40, sh: 0.6 });
  inside(c, body, () => { c.fillStyle = 'rgba(247,252,255,.6)'; c.fill(D('M-60 18 C-10 24 50 24 100 4 L100 60 L-60 60 Z')); for (const [px, py, r] of [[-28, -14, 15], [4, -26, 11], [2, 4, 9]]) soft(c, 0.8, 0.85, '#8FBBE2', (g) => g.fill(el(px, py, r, r * 0.8, -0.3))); brush(c, [[42, -36], [30, -6], [44, 26]], 4.4, DK, 0.55, 0.7); });
  c.fillStyle = '#4B3550'; c.fill(el(64, -10, 6.4, 7.6)); c.fillStyle = WHITE; c.fill(el(61.8, -13, 2.4)); brush(c, [[84, 6], [90, 10], [97, 7]], 3, DK, 0.7, 0.5); c.restore();
}
function mouse(c, x, y, s) {
  const W = '#FFF6F0', DK = '#C98F95', PK = '#F9BECB'; cast(c, x + 6 * s, y + 38 * s, 104 * s, 14 * s, 0.32); c.save(); c.translate(x, y); c.scale(s, s);
  tube(c, curve([[70, 24], [104, 30], [122, 12], [142, 4], [156, 18], [142, 34], [122, 34]]), 8, '#F2A6B8');
  mat(c, el(6, -46, 21, 23, 0.2), [-15, -69, 42, 46], mix(W, DK, 0.14), { d: DK, sh: 0.4 });
  const body = D('M-86 16 C-86 0 -62 -34 -28 -46 C16 -60 84 -44 88 8 C90 32 74 40 44 40 L-52 40 C-74 40 -86 32 -86 16 Z'); mat(c, body, [-86, -56, 176, 96], W, { d: DK, seed: 41, sh: 0.6 });
  mat(c, el(-28, -46, 24, 26, -0.15), [-52, -72, 48, 52], W, { d: DK, sh: 0.4 }); mat(c, el(-27, -43, 14, 16, -0.15), [-41, -59, 28, 32], PK, { sh: 0.4, hl: 0.2, edge: 0.3 });
  c.fillStyle = '#4B3550'; c.fill(el(-56, -4, 5.8, 6.8)); c.fillStyle = WHITE; c.fill(el(-58, -6.6, 2.2)); mat(c, el(-86, 12, 7, 6), [-93, 6, 14, 12], '#F58FA8', { sh: 0.3, k: 0.4 }); soft(c, 3, 0.6, '#FBB3C0', (g) => g.fill(el(-44, 14, 10, 6)));
  brush(c, [[-72, 24], [-62, 28], [-52, 25]], 2.6, DK, 0.7, 0.5); brush(c, [[30, 6], [54, 10], [60, 32]], 4, DK, 0.34, 1.2); c.restore();
}
function plushBall(c, x, y, r, col) {
  cast(c, x + 4, y + r * 0.94, r * 1.02, r * 0.19, 0.36); const p = el(x, y, r); mat(c, p, [x - r, y - r, r * 2, r * 2], col, { d: '#C77F3F', seed: 44, sh: 0.8, k: r / 50 });
  inside(c, p, () => { for (const [a, b, k] of [[-0.36, -0.34, 1], [0.42, -0.42, 0.86], [0.02, 0.24, 1], [-0.78, 0.3, 0.7], [0.74, 0.28, 0.76], [-0.02, -0.92, 0.7], [-0.34, 0.86, 0.72], [0.44, 0.84, 0.66]]) { const m = Math.hypot(a, b), f = Math.sqrt(Math.max(0.05, 1 - m * m * 0.92)); c.save(); c.translate(x + a * r, y + b * r); c.rotate(Math.atan2(b, a)); c.fillStyle = 'rgba(255,246,222,.92)'; c.fill(el(0, 0, r * 0.19 * k * f, r * 0.19 * k)); c.restore(); } });
  inner(c, p, -r * 0.14, -r * 0.18, r * 0.2, '#C77F3F', 0.4); soft(c, r * 0.12, 0.5, WHITE, (g) => g.fill(el(x - r * 0.4, y - r * 0.5, r * 0.24, r * 0.14, -0.6)));
}

/** ชั้นไม้ติดผนังขวา: ต้นไม้เลื้อย หนังสือ (เห็นเต็มเฉพาะจอยาว) */
function shelf(c) {
  const y = 322, x0 = 1712, x1 = 2010; soft(c, 10, 0.4, '#A9628F', (g) => g.fill(rr(x0 + 12, y + 18, x1 - x0 - 24, 22, 8)));
  for (const x of [x0 + 46, x1 - 46]) mat(c, P((p) => { p.moveTo(x - 9, y + 14); p.lineTo(x + 9, y + 14); p.lineTo(x + 9, y + 30); p.quadraticCurveTo(x + 4, y + 52, x - 9, y + 56); p.closePath(); }), [x - 9, y + 14, 18, 42], '#EFC0AE', { d: '#B87370', sh: 0.3 });
  let bx = 1846; for (const [w, h, col, lean] of [[26, 92, '#F6A9BE', 0], [22, 104, '#B9A3E6', 0], [28, 84, '#F8CD8B', 0], [22, 98, '#9FD3D6', 0], [26, 90, '#F3B7D6', 0.12]]) { c.save(); c.translate(bx + w / 2, y); c.rotate(lean); const q = rr(-w / 2, -h, w, h, 4); mat(c, q, [-w / 2, -h, w, h], col, { seed: 51, sh: 0.4, k: 0.6 }); c.fillStyle = 'rgba(255,250,244,.7)'; c.fillRect(-w / 2 + 3, -h + 14, w - 6, 5); c.fillRect(-w / 2 + 3, -20, w - 6, 4); c.restore(); bx += w + 1.5 + lean * 60; }
  mat(c, rr(x0, y - 2, x1 - x0, 20, 8), [x0, y - 2, x1 - x0, 20], '#F8D3C3', { d: '#B87370', seed: 52, sh: 0.4 });
  pot(c, 1776, y - 70, 84, 70, '#F9C9D8'); for (const [dx, L, a, g] of [[-22, 56, -2.5, 1], [22, 56, -0.66, 0], [-8, 62, -2.0, 2], [10, 62, -1.16, 3], [0, 60, -1.58, 0]]) leaf(c, 1776 + dx, y - 62, L, a, GREEN[g], 0.44); vines(c, [[[1746, y - 58], [1726, y - 20], [1732, y + 44], [1722, y + 110]], [[1802, y - 60], [1824, y - 24], [1818, y + 30], [1826, y + 74]]], 40, 3);
}
/** วาดห้องลง context ที่ตั้งพิกัดเป็นหน่วยสนามแล้ว · [bx, by, bw, bh] = ส่วนที่ต้องการ (ของที่อยู่นอกส่วนนี้ข้ามไปเลย) */
function paint(c, [bx, by, bw, bh]) {
  const near = (x0, y0, x1, y1) => x1 > bx && x0 < bx + bw && y1 > by && y0 < by + bh;
  wall(c);
  if (near(540, Y0, 1160, 400)) archWindow(c, { cx: 848, hw: 258, top: -190, sill: 322, bars: [-80, 80], rail: [124], seed: 2 });
  if (near(X0, -110, 60, 430)) { archWindow(c, { cx: -110, hw: 118, top: -70, sill: 340, bars: [0], rail: [170], seed: 3 }); drape(c, -240, -96, 402, 108, 1, '#DCE4F8'); drape(c, 20, -96, 402, 108, -1, '#DCE4F8'); }
  frame(c, 424, 232, 104, 126, (g) => paw(g, 424, 236, 2.05, '#F4AFC2', 0.95));
  frame(c, 1888, 118, 124, 104, (g) => { g.save(); g.translate(1888, 120); g.scale(0.36, 0.36); g.fillStyle = '#A9D0EE'; g.fill(D('M-68 4 C-44 -44 40 -58 88 -16 Q106 0 88 16 C40 52 -40 46 -68 10 L-112 40 Q-96 4 -112 -34 Z')); g.fillStyle = '#4B3550'; g.fill(el(60, -8, 7)); g.restore(); });
  if (by + bh > 440) floor(c);
  // กระถางแขวนกับไม้เลื้อย
  if (near(440, Y0, 660, 290)) for (const d of [-34, 0, 34]) brush(c, [[546, Y0], [546 + d * 0.5, -110], [546 + d, 22]], 3, '#C99A8C', 0.9, 0.3, [1, 1]);
  if (near(440, Y0, 660, 290)) { vines(c, [[[520, 34], [496, 84], [500, 150], [486, 226]], [[566, 34], [594, 76], [588, 124], [600, 172]]], 50, 1); pot(c, 546, 12, 104, 78, '#FAC6D6'); for (const [dx, dy, L, a, g] of [[-34, 14, 54, 2.7, 1], [34, 14, 54, 0.44, 0], [-20, 6, 58, -2.55, 2], [22, 6, 58, -0.6, 3], [0, 6, 60, -1.6, 0], [-14, 16, 50, 1.9, 3], [16, 16, 50, 1.26, 2]]) leaf(c, 546 + dx, 12 + dy, L, a, GREEN[g], 0.46); vines(c, [[[544, 26], [548, 92], [538, 146], [546, 206]]], 46, 2); }
  if (near(1680, 160, 2040, 460)) shelf(c);
  // มุมหลังซ้าย/ขวา: ต้นไม้ตั้งพื้น ลูกบอลเหลือง ไหมพรมชมพู
  if (near(X0, 280, 10, 640)) { cast(c, -196, 596, 84, 16); for (const [dx, L, a, g] of [[-8, 168, -2.36, 1], [10, 176, -0.86, 0], [-6, 186, -1.94, 2], [10, 188, -1.26, 3], [0, 198, -1.58, 1], [-20, 130, -2.86, 0], [22, 132, -0.36, 2]]) leaf(c, -196 + dx, 500, L, a, GREEN[g], 0.34); pot(c, -196, 476, 136, 122, '#F6D3C4'); }
  if (near(1640, 480, 1880, 720)) plushBall(c, 1758, 594, 84, '#F9CE84');
  if (by + bh > 540) { rug(c); sun(c); }
  if (near(-200, 500, 80, 710)) yarn(c, -96, 596, 74, '#F6B1C6', { turn: 0.3, tail: curl(1.46, 0.76, 0.22) });
  for (const s of SPOTS) if (near(...AREA[s.id])) DRAW[s.id](c, false);
  if (near(40, 800, 320, 1031)) yarn(c, 146, 904, 76, '#CFBDEE', { tail: curl(1.56, 0.79, 0.21) });
  if (near(560, 840, 840, 1031)) fish(c, 706, 936, 0.98, -0.1); if (near(1080, 840, 1390, 1031)) mouse(c, 1196, 940, 0.98);
  if (near(1580, 780, 1870, 1031)) yarn(c, 1690, 888, 80, '#F9B2C4', { turn: -0.5, tail: curl(1.48, 0.77, 0.22) });
}
/** หางไหมพรม: ออกจากก้อน แตะพื้น แล้วม้วนเป็นวงหนึ่งรอบ (หน่วย = รัศมีก้อน) */
const curl = (x = 1.5, y = 0.78, r = 0.21) => [[0.66, 0.72], [0.88, 0.93], [1.16, 1.01], ...Array.from({ length: 13 }, (_, i) => { const a = 1.75 - i * 0.44, k = r * (1 - i * 0.022); return [x + Math.cos(a) * k * 1.12, y + Math.sin(a) * k]; })];
/** ห้องทั้งผืนที่ ART_K · วาดทีละแผ่น (เผื่อขอบ 40) แล้วต่อกัน — วาดผืนเดียวที่ SS กินหน่วยความจำมากจนเครื่องอืด */
export function room() {
  const [cv, c] = cvs(ROOM.w * ART_K, ROOM.h * ART_K), M = 40; c.imageSmoothingQuality = 'high';
  for (const [ty, th] of [[0, 330], [330, 330], [660, 330], [990, 340]]) for (let tx = 0; tx < ROOM.w; tx += 400) {
    const t = peekAt(tx - ROOM.fx - M, ty - ROOM.fy - M, 400 + M * 2, th + M * 2, SS); c.drawImage(t, M * SS, M * SS, 400 * SS, th * SS, tx * ART_K, ty * ART_K, 400 * ART_K, th * ART_K); t.width = t.height = 0;
  }
  return cv;
}
/** ส่วนหน้าของที่ซ่อน (กรอบตาม front ใน peek-layout.js) */
export function fronts() {
  return SPOTS.map((s) => { const [x, y, w, h] = s.front, [cv, c] = cvs(w * SS, h * SS); c.scale(SS, SS); c.translate(-x, -y); DRAW[s.id](c, true); return cv; });
}
/** วาดบางส่วนของห้อง (หน่วยสนาม) ที่ k พิกเซลต่อหน่วย */
export function peekAt(x, y, w, h, k = 1) { const [cv, c] = cvs(w * k, h * k); c.scale(k, k); c.translate(-x, -y); paint(c, [x, y, w, h]); return cv; }
