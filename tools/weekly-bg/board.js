// tools/weekly-bg/board.js
// ─────────────────────────────────────────────────────────────
// ชิ้นส่วนของกรอบสรุปผลด่าน (แบบของผู้ใช้ 1 ม.ค. 2027): แผ่นไม้ ใบตอง กล้วย ช่องสีน้ำชมพู ป้ายทอง ก้อนเมฆเหลือง ใบอ่อน
//   วาดใหม่ทั้งหมดตามแบบ ไม่ได้ตัดรูปมาแปะ · อบเป็นไฟล์ด้วย node tools/bake-weekly-bg.mjs board [ชื่อชิ้น] → src/render/journey/board-*.webp
//   (วาดสดในเกมกระตุกบนมือถือ) · เกมใช้ผ่าน src/render/journey/board-pics.js ซึ่งเก็บกรอบของแต่ละชิ้น — แก้กรอบต้องแก้ที่นั่น
//   หน่วยเดียวกับฉาก (จอกว้าง 960) · จุด (0, 0) ของชิ้น = จุดหมุนของชิ้นนั้น · ความนุ่มทำด้วยไล่สีวงรี
// ─────────────────────────────────────────────────────────────
import { PARTS, Q } from '../../src/render/journey/board-pics.js';

const TAU = Math.PI * 2;
const lin = (c, x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, q]) => g.addColorStop(p, q)); return g; };
const rng = (s) => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** ปื้นสีนุ่มรูปวงรี (r,g,b) จางหายทุกด้าน */
function soft(c, x, y, rx, ry, rgb, a, rot = 0, core = 0.15) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, core, 0, 0, 1);
  g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.55, `rgba(${rgb},${a * 0.5})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore();
}
let grain = null;
/** ลายเม็ดสีแห้ง ๆ แบบพู่กันไม้ — ผืนเล็กผืนเดียวใช้ซ้ำทุกชิ้น */
function speckle(c, x, y, w, h, sx, sy, a, mode = 'overlay') {
  if (!grain) {
    const n = 192, r = rng(7); grain = document.createElement('canvas'); grain.width = grain.height = n; const g = grain.getContext('2d'), d = g.createImageData(n, n), v = new Float32Array(n * n); for (let i = 0; i < v.length; i++) v[i] = r();
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = (v[j * n + i] * 2 + v[j * n + ((i + 1) % n)] + v[((j + 1) % n) * n + i]) / 4, k = (j * n + i) * 4, l = q > 0.5 ? 255 : 0; d.data[k] = d.data[k + 1] = d.data[k + 2] = l; d.data[k + 3] = Math.min(255, Math.abs(q - 0.5) * 760); }
    g.putImageData(d, 0, 0);
  }
  c.save(); c.globalCompositeOperation = mode; c.globalAlpha *= a; c.translate(x, y); c.scale(sx, sy); c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, w / sx, h / sy); c.restore();
}
/** เส้นเรียวหัวท้าย: pts = จุดบนเส้น · wide(0..1) = ครึ่งความหนา */
function ribbon(c, pts, wide) {
  const L = [], R = [], n = pts.length; for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = wide(i / (n - 1)), nx = -(b[1] - a[1]) / d * w, ny = (b[0] - a[0]) / d * w; L.push([pts[i][0] + nx, pts[i][1] + ny]); R.push([pts[i][0] - nx, pts[i][1] - ny]); }
  c.beginPath(); L.concat(R.reverse()).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
}
const cubic = (p, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); });
const P = (d) => new Path2D(d);

// ── แผ่นไม้ ──  กว้าง 568 สูง 268 · จุดหมุน = กลางขอบบน
const BOARD = { w: 568, h: 268 };
function boardPath() {
  const r = rng(21), { w, h } = BOARD, x = -w / 2, p = new Path2D(), j = (a) => (r() - 0.5) * a;
  p.moveTo(x + 9, 9); p.quadraticCurveTo(x + 34, 5, x + 56, 1); for (let i = 1; i <= 10; i++) p.lineTo(x + 56 + (w - 84) * i / 10, 1.6 + Math.sin(i * 0.9) * 1.3 + j(0.8)); p.quadraticCurveTo(-x - 12, -0.5, -x - 7, 5);
  // ข้างขวา: รอยแตกปากฉลาม
  for (const [dx, y] of [[-5, 20], [-3, 34], [-15, 42], [-21, 44.5], [-9, 47], [-2, 53], [-1, 64], [-8, 68], [-1, 71], [0, 92], [1, 128], [-11, 133], [-25, 135.5], [-10, 139], [0, 144], [1, 176], [-4, 181], [-1, 186], [-4, 218], [-5, 240], [-8, 262]]) p.lineTo(-x + dx, y);
  p.quadraticCurveTo(-x - 12, 268, -x - 22, 266); for (let i = 1; i <= 9; i++) p.lineTo(-x - 22 - (w - 46) * i / 9, 265 + Math.sin(i * 1.3) * 1.4 + j(0.8)); p.quadraticCurveTo(x + 8, 268, x + 7, 262);
  for (const [dx, y] of [[6, 236], [4, 222], [14, 212], [28, 207], [12, 202], [2, 198], [2, 172], [11, 166], [3, 160], [1, 130], [2, 112], [13, 104], [27, 100], [14, 95], [3, 90], [3, 62], [8, 57], [3, 52], [6, 26]]) p.lineTo(x + dx, y);
  p.closePath(); return p;
}
function paintBoard(c) {
  const { w, h } = BOARD, x = -w / 2, p = boardPath(), r = rng(5);
  c.save(); c.shadowColor = 'rgba(40,18,10,.42)'; c.shadowBlur = 16 * c.K; c.shadowOffsetY = 7 * c.K; c.fillStyle = '#7A4A2E'; c.fill(p); c.restore();
  c.save(); c.clip(p);
  c.fillStyle = lin(c, 0, 0, 0, h, [0, '#D98A58'], [0.1, '#CB7F52'], [0.2, '#B4744D'], [0.32, '#BD7A52'], [0.42, '#B67750'], [0.5, '#9C6743'], [0.6, '#9F6843'], [0.67, '#D28654'], [0.75, '#C87F53'], [0.8, '#A26E4B'], [0.9, '#B07651'], [1, '#95603F']); c.fillRect(x, 0, w, h);
  const B = (u, v, a, b, rgb, k, q = 0) => soft(c, x + u * w, v * h, a * w, b * h, rgb, k, q);
  // แถบสีพู่กันตามแนวไม้: ส้มอ่อน น้ำตาลเข้ม เทา
  for (const q of [[0.2, 0.09, 0.3, 0.1, '222,138,84', 0.75], [0.75, 0.14, 0.34, 0.06, '216,132,80', 0.6], [0.62, 0.25, 0.4, 0.06, '128,82,54', 0.55], [0.08, 0.28, 0.2, 0.05, '150,118,92', 0.5], [0.3, 0.37, 0.34, 0.05, '112,70,44', 0.45], [0.8, 0.39, 0.3, 0.07, '150,100,68', 0.5], [0.15, 0.5, 0.3, 0.06, '104,64,40', 0.5], [0.7, 0.55, 0.42, 0.07, '110,68,42', 0.55], [0.25, 0.7, 0.4, 0.07, '226,140,86', 0.7], [0.85, 0.66, 0.26, 0.05, '214,130,80', 0.5], [0.12, 0.83, 0.24, 0.07, '138,108,86', 0.55], [0.55, 0.88, 0.42, 0.1, '150,98,66', 0.5], [0.88, 0.86, 0.2, 0.1, '190,116,72', 0.45]]) B(...q);
  for (let i = 0; i < 46; i++) { const d = r() < 0.5; B(r(), r(), 0.05 + r() * 0.16, 0.006 + r() * 0.012, d ? '100,60,36' : '226,146,94', 0.16 + r() * 0.2, (r() - 0.5) * 0.02); }
  speckle(c, x, 0, w, h, 0.8, 0.5, 0.13, 'soft-light'); speckle(c, x, 0, w, h, 2.6, 0.7, 0.16, 'soft-light');
  // ลายวงปี: เส้นไหลอ้อมตาไม้สองตา
  const K = [[x + w * 0.3, h * 0.4, 150, 20], [x + w * 0.62, h * 0.86, 190, 26]], flow = (px, y0) => { let y = y0; for (const [kx, ky, sx, sy] of K) { const d = y0 - ky; y += Math.sign(d || 1) * sy * Math.exp(-(((px - kx) / sx) ** 2)) * Math.exp(-Math.abs(d) / (sy * 1.5)); } return y + Math.sin(px * 0.012 + y0) * 1.4; };
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (let y = 7; y < h - 9; y += 4.2 + r() * 5.4) {
    if (K.some((k) => Math.abs(y - k[1]) < 2.5)) continue; const a = r() < 0.55 ? 0 : r() * 0.4, b = r() < 0.55 ? 1 : 0.6 + r() * 0.4; c.beginPath(); for (let i = 0; i <= 40; i++) { const px = x + w * (a + (b - a) * i / 40); c.lineTo(px, flow(px, y)); } c.lineWidth = 0.7 + r() * 0.55; c.strokeStyle = `rgba(${r() < 0.8 ? '232,148,98' : '96,56,34'},${0.45 + r() * 0.35})`; c.stroke();
  }
  for (const [kx, ky, sx, sy] of K) for (let i = 0; i < 4; i++) { const u = (i + 0.7) / 4.4; c.beginPath(); c.ellipse(kx + i * 7, ky + Math.sin(i * 2) * 1.2, sx * u * 0.98, sy * u * 0.86, 0.012 * (i - 1), 0.5 * i, 0.5 * i + TAU * (i % 2 ? 0.93 : 1)); c.lineWidth = 0.95; c.strokeStyle = 'rgba(234,150,100,.72)'; c.stroke(); }
  // ปื้นแสงบนสันไม้
  const shine = (u, v, l, t, q, a = 0.95) => { ribbon(c, cubic([[x + u * w, v * h], [x + (u + l * 0.3) * w, (v + q * 0.2) * h], [x + (u + l * 0.7) * w, (v + q * 0.9) * h], [x + (u + l) * w, (v + q) * h]]), (k) => t * Math.sin(Math.min(1, k * 1.5) * Math.PI / 2) * Math.sqrt(Math.max(0, 1 - k ** 6)) + 0.1); c.fillStyle = `rgba(244,164,114,${a})`; c.fill(); };
  shine(0.32, 0.022, 0.62, 3.4, 0.004); shine(0.79, 0.094, 0.15, 2.3, -0.008, 0.9); shine(0.6, 0.235, 0.35, 1.8, -0.05, 0.85); shine(0.2, 0.258, 0.3, 2.1, 0.02, 0.8); shine(0.12, 0.43, 0.33, 2, -0.015, 0.8); shine(0.63, 0.418, 0.24, 1.7, -0.03, 0.7); shine(0.74, 0.632, 0.21, 2.6, -0.008, 0.9); shine(0.14, 0.655, 0.44, 2.3, 0.004, 0.75); shine(0.06, 0.945, 0.24, 2.6, 0.014, 0.9);
  speckle(c, x, 0, w, h, 0.5, 0.4, 0.1, 'soft-light');
  // ขอบไม้หนาด้านข้างกับด้านล่าง — น้ำตาลนุ่มกลืนกับเนื้อไม้ (ผู้ใช้ 1 ม.ค. 2027: ลดความเข้มลง ห้ามกลับไปใช้สีเกือบดำ)
  const E = lin(c, 0, 0, 0, h, [0, '#9A6243'], [0.55, '#8C583C'], [1, '#7F4F36']);
  c.fillStyle = E; c.beginPath(); c.moveTo(x - 4, 0); c.lineTo(x + 8, 8); c.bezierCurveTo(x + 11, 40, x + 7, 70, x + 8, 92); c.lineTo(x + 31, 99.5); c.bezierCurveTo(x + 24, 106, x + 10, 104, x + 6, 114); c.bezierCurveTo(x + 7, 140, x + 5, 160, x + 9, 172); c.lineTo(x + 6, 199); c.lineTo(x + 33, 206.5); c.bezierCurveTo(x + 24, 214, x + 12, 212, x + 10, 222); c.lineTo(x + 15, 246); c.lineTo(x + 30, 259); c.bezierCurveTo(x + 62, 264, x + 92, 262, x + 120, 268); c.lineTo(x - 4, 272); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(-x + 4, 0); c.lineTo(-x - 9, 4); c.bezierCurveTo(-x - 8, 20, -x - 14, 30, -x - 11, 39); c.lineTo(-x - 27, 44); c.bezierCurveTo(-x - 16, 50, -x - 8, 50, -x - 8, 62); c.lineTo(-x - 12, 69); c.bezierCurveTo(-x - 5, 90, -x - 8, 110, -x - 8, 129); c.lineTo(-x - 31, 135.5); c.bezierCurveTo(-x - 18, 142, -x - 9, 140, -x - 9, 152); c.bezierCurveTo(-x - 6, 180, -x - 13, 210, -x - 15, 240); c.lineTo(-x - 30, 259); c.lineTo(-x + 4, 272); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(x + w * 0.3, 268); c.bezierCurveTo(x + w * 0.38, 250, x + w * 0.5, 251, x + w * 0.6, 251); c.bezierCurveTo(x + w * 0.66, 252, x + w * 0.66, 257, x + w * 0.74, 257); c.bezierCurveTo(x + w * 0.84, 257, x + w * 0.92, 258, x + w, 260); c.lineTo(x + w, 272); c.lineTo(x + w * 0.3, 272); c.closePath(); c.fill();
  // ริมไม้ด้านในของขอบเข้ม: สีน้ำตาลกลางคั่น + เงารอบรอยแตก
  for (const [u, v, a, b] of [[0.05, 0.37, 0.055, 0.025], [0.055, 0.77, 0.06, 0.028], [0.955, 0.165, 0.05, 0.022], [0.945, 0.505, 0.06, 0.024], [0.5, 0.945, 0.3, 0.03], [0.02, 0.5, 0.02, 0.5], [0.985, 0.5, 0.016, 0.5]]) B(u, v, a, b, '96,58,38', 0.34);
  c.fillStyle = lin(c, 0, 0, 0, 5, [0, 'rgba(255,206,164,.75)'], [1, 'rgba(255,206,164,0)']); c.fillRect(x, 0, w, 5);
  c.restore();
  // หมุด
  for (const [nx, ny] of [[-x - 42, 27], [x + 39, 244]]) {
    c.fillStyle = 'rgba(70,38,22,.55)'; c.beginPath(); c.ellipse(nx - 1.6, ny + 2.4, 8.6, 7.6, 0, 0, TAU); c.fill(); c.fillStyle = lin(c, nx - 6, ny - 6, nx + 6, ny + 7, [0, '#54474A'], [0.5, '#3A3031'], [1, '#231B1C']); c.beginPath(); c.ellipse(nx, ny, 7, 6.8, 0, 0, TAU); c.fill();
    c.fillStyle = '#6F7377'; c.beginPath(); c.ellipse(nx + 1.8, ny - 2.2, 2.9, 3.1, 0.4, 0, TAU); c.fill(); c.fillStyle = 'rgba(226,236,240,.8)'; c.beginPath(); c.ellipse(nx + 2.5, ny - 3.2, 1.1, 0.9, 0.4, 0, TAU); c.fill();
  }
}

// ── ใบตองป้ายชื่อ ──  กว้าง 344 สูง 92 · จุดหมุน = โคนใบ (ซ้ายกลาง)
function paintLeaf(c) {
  const mid = (x) => 2 - 4.6 * (x / 344), r = rng(33);
  const p = P('M0 2 C14 -18 42 -33 84 -41 C120 -47 190 -47 232 -44 C272 -41 306 -33 322 -21 L330 -13 L326 -12.5 C336 -9 343 -5 344 -2.6 L337 -1.8 L343 0.2 C342 9 336 14 328 19 L331 21.5 C316 30 290 36 262 40 C220 46 150 47 108 41 C60 35 22 24 0 2 Z');
  c.save(); c.shadowColor = 'rgba(38,20,8,.45)'; c.shadowBlur = 9 * c.K; c.shadowOffsetY = 5 * c.K; c.fillStyle = '#3F8E28'; c.fill(p); c.restore();
  c.save(); c.clip(p);
  c.fillStyle = lin(c, 0, 0, 344, 0, [0, '#8CCB3E'], [0.25, '#6DB733'], [0.6, '#5AAA32'], [1, '#47982F']); c.fillRect(0, -50, 350, 100);
  c.fillStyle = lin(c, 0, 0, 0, 46, [0, 'rgba(20,92,30,.34)'], [0.5, 'rgba(20,92,30,.12)'], [1, 'rgba(150,214,70,.25)']); c.fillRect(0, -1, 350, 50);          // ครึ่งล่างหลบแสง
  c.fillStyle = lin(c, 0, -46, 0, 0, [0, 'rgba(196,236,96,.42)'], [0.5, 'rgba(170,224,84,.12)'], [1, 'rgba(24,100,30,.2)']); c.fillRect(0, -50, 350, 50);
  // ร่องใบวิ่งจากก้านกลางออกขอบ เอนไปทางปลายใบ
  const vein = (x, s, w, col) => { const y = mid(x), lean = 12 + 10 * (x / 344); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + lean * 0.5, y + s * 12, x + lean * 0.9, y + s * 30, x + lean, y + s * 52); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  for (const s of [-1, 1]) {
    for (let x = -14; x < 340; x += 13 + r() * 20) vein(x, s, 6 + r() * 10, r() < 0.5 ? `rgba(206,242,116,${0.1 + r() * 0.12})` : `rgba(22,96,34,${0.08 + r() * 0.1})`);
    for (let x = -16; x < 342; x += 3.1) { vein(x, s, 0.75, `rgba(24,98,34,${0.24 + r() * 0.16})`); vein(x + 1.1, s, 0.6, `rgba(212,246,130,${0.18 + r() * 0.2})`); }
  }
  soft(c, 96, -22, 60, 12, '240,255,190', 0.3, -0.1); soft(c, 236, -26, 74, 10, '240,255,190', 0.22); soft(c, 46, 20, 30, 9, '20,90,30', 0.28, 0.4);
  c.restore();
  c.save(); c.clip(p); c.lineWidth = 2.6; c.strokeStyle = 'rgba(214,240,128,.75)'; c.stroke(p); c.restore();          // ขอบใบรับแสง อยู่ในรูป
  // ก้านกลาง
  const rib = Array.from({ length: 30 }, (_, i) => [i * 340 / 29, mid(i * 340 / 29)]); ribbon(c, rib.map(([x, y]) => [x, y + 1.1]), (k) => 2.7 * (1 - k * 0.7)); c.fillStyle = 'rgba(28,96,30,.6)'; c.fill(); ribbon(c, rib, (k) => 2.1 * (1 - k * 0.72)); c.fillStyle = lin(c, 0, 0, 340, 0, [0, '#C9E36A'], [1, '#B4DA52']); c.fill(); ribbon(c, rib.map(([x, y]) => [x, y - 0.7]), (k) => 0.7 * (1 - k * 0.8)); c.fillStyle = 'rgba(248,255,200,.85)'; c.fill();
}

// ── เครือกล้วย ──  จุดหมุน = ขั้ว · พิกัดในแบบ 605 × 494 ย่อลง
function paintBanana(c) {
  c.scale(0.187, 0.187); c.translate(-112, -490);
  const B = [          // [รูปทั้งลูก (สีเงา), เนื้อกลาง, แถบรับแสง, ปลายลูก]
    ['M187 560 C250 606 320 622 390 612 C470 600 540 544 603 520 L622 545 C616 612 566 672 506 690 C420 712 320 704 250 668 C205 642 170 606 155 584 Z', 'M187 560 C250 606 320 622 390 612 C470 600 540 544 603 520 L612 534 C590 596 520 650 430 668 C330 684 230 640 160 584 Z', 'M187 560 C250 606 320 622 390 612 C470 600 540 544 603 520 L606 529 C560 548 505 606 432 624 C350 640 250 618 176 566 Z', 'M601 521 C612 522 622 534 622 545 C612 546 601 534 601 521 Z'],
    ['M150 585 C230 640 270 690 400 702 C480 706 540 684 598 687 C612 694 616 710 611 719 C592 752 570 774 541 788 C470 800 380 780 300 738 C230 700 180 640 140 592 Z', 'M150 585 C230 640 270 690 400 702 C480 706 540 684 598 687 L604 706 C560 744 500 764 440 764 C340 752 230 690 150 590 Z', 'M160 585 C230 640 270 690 400 702 C480 706 540 684 598 687 L600 697 C540 696 480 718 400 716 C300 704 250 680 218 648 C196 626 176 604 160 585 Z', 'M597 687 C609 692 616 706 611 719 C600 716 593 700 597 687 Z'],
    ['M110 590 C130 582 150 582 162 590 C240 690 300 746 420 764 C470 770 510 776 544 792 C554 804 554 818 545 827 C500 862 440 876 390 868 C280 846 190 780 140 700 C118 660 108 620 110 590 Z', 'M132 584 C144 582 154 584 162 590 C240 690 300 746 420 764 C470 770 510 776 544 792 L546 812 C480 830 400 826 330 804 C220 766 130 680 132 584 Z', 'M150 585 C240 690 300 746 420 764 C470 770 510 776 544 792 L543 800 C490 782 420 786 350 762 C270 734 210 660 146 586 Z', 'M544 792 C555 802 555 818 545 827 C534 816 534 800 544 792 Z'],
    ['M56 588 C74 584 92 586 106 600 C128 690 190 780 300 826 C360 850 410 858 442 883 C448 896 446 910 438 917 C390 948 310 956 240 938 C110 900 18 780 22 668 C24 626 36 600 56 588 Z', 'M70 586 C84 584 96 588 106 600 C128 690 190 780 300 826 C360 850 410 858 442 883 L438 898 C360 912 270 898 200 850 C110 786 50 690 70 586 Z', 'M84 586 C94 588 100 592 106 600 C128 690 190 780 300 826 C360 850 410 858 442 883 L438 889 C390 866 320 868 250 826 C160 768 116 690 84 586 Z', 'M440 882 C450 894 447 910 438 917 C427 908 427 890 440 882 Z'],
  ];
  c.save(); c.shadowColor = 'rgba(56,26,8,.4)'; c.shadowBlur = 8 * c.K; c.shadowOffsetY = 5 * c.K; c.fillStyle = '#EFA908'; const all = new Path2D(); for (const [a] of B) all.addPath(P(a)); c.fill(all); c.restore();
  // ขั้ว
  c.fillStyle = lin(c, 70, 500, 180, 590, [0, '#CDBB2A'], [1, '#AFA01A']); c.fill(P('M80 508 C78 540 68 570 54 590 C72 582 94 588 108 606 C98 580 102 560 109 544 C116 562 118 582 112 602 C126 580 146 578 164 592 C160 574 174 562 190 560 C164 544 148 520 142 492 Z'));
  for (const [a, m, s, t] of B) { c.fillStyle = '#EFAC0A'; c.fill(P(a)); c.fillStyle = lin(c, 40, 560, 560, 860, [0, '#F9D03A'], [1, '#F5C42C']); c.fill(P(m)); c.fillStyle = '#FCE774'; c.fill(P(s)); c.fillStyle = '#5C2F18'; c.fill(P(t)); }
  c.fillStyle = 'rgba(175,160,26,.85)'; c.fill(P('M54 590 C72 580 96 586 110 606 C100 606 80 594 54 590 Z')); c.fill(P('M112 600 C126 578 148 578 166 594 C150 590 130 590 112 600 Z')); c.fill(P('M156 584 C160 566 176 560 192 561 C180 566 168 572 156 584 Z'));
  c.fillStyle = '#5C2F18'; c.fill(P('M86 470 L110 459 L134 461 L144 480 L137 498 L126 504 L122 514 L104 520 L80 512 Z')); c.fillStyle = 'rgba(150,92,52,.7)'; c.fill(P('M92 472 L112 463 L120 466 L104 486 L90 500 Z'));
  c.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, a] of [[150, 760, 0.95], [232, 700, 0.85], [300, 664, 0.25]]) { c.beginPath(); c.ellipse(x, y, 20, 4.6, a, 0, TAU); c.fill(); }
}

// ── ช่องสีน้ำชมพู ──  160 × 54 · จุดหมุน = กลางช่อง
function paintChip(c) {
  const w = 160, h = 54, r = rng(12), p = new Path2D(), R = 24, edge = [];
  for (const [cx, cy, a0] of [[1, -1, -1], [1, 1, 0], [-1, 1, 1], [-1, -1, 2]]) for (let i = 0; i <= 10; i++) { const a = (a0 + i / 10) * Math.PI / 2; edge.push([cx * (w / 2 - R) + Math.cos(a) * R, cy * (h / 2 - R) + Math.sin(a) * R, a]); }
  edge.forEach(([x, y, a], i) => { const o = Math.sin(a * 5) * 0.45 + Math.sin(a * 11 + 1) * 0.3; x += Math.cos(a) * o; y += Math.sin(a) * o; i ? p.lineTo(x, y) : p.moveTo(x, y); }); p.closePath();          // ขอบมือ ๆ ไม่ตรงเป๊ะ
  c.save(); c.shadowColor = 'rgba(56,20,16,.38)'; c.shadowBlur = 5 * c.K; c.shadowOffsetY = 3 * c.K; c.fillStyle = '#F4B4B6'; c.fill(p); c.restore();
  c.save(); c.clip(p); c.fillStyle = lin(c, 0, -h / 2, 0, h / 2, [0, '#F2AEB2'], [0.5, '#F7BCBC'], [1, '#F0AAB0']); c.fillRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4);
  // คราบสีน้ำ: รูปมั่วโปร่ง ๆ ซ้อนกันหลายชั้น ขอบเข้มบาง
  const blot = (x, y, s, rgb, a, edge) => { const q = new Path2D(), n = 26, f = [r() * 6, r() * 6, r() * 6]; for (let i = 0; i <= n; i++) { const t = i / n * TAU, d = s * (1 + 0.22 * Math.sin(t * 3 + f[0]) + 0.14 * Math.sin(t * 7 + f[1]) + 0.08 * Math.sin(t * 13 + f[2])); i ? q.lineTo(x + Math.cos(t) * d * 1.5, y + Math.sin(t) * d) : q.moveTo(x + Math.cos(t) * d * 1.5, y + Math.sin(t) * d); } c.fillStyle = `rgba(${rgb},${a})`; c.fill(q); if (edge) { c.lineWidth = 0.7; c.strokeStyle = `rgba(${rgb},${edge})`; c.stroke(q); } };
  for (const [x, y, s, a] of [[-58, -12, 20, 0.5], [-66, 16, 18, 0.55], [66, -18, 17, 0.5], [70, 14, 15, 0.42], [-34, -22, 14, 0.3], [30, 24, 16, 0.3]]) { soft(c, x, y, s * 1.9, s * 1.25, '214,106,120', a); for (let i = 0; i < 4; i++) blot(x + (r() - 0.5) * 9, y + (r() - 0.5) * 7, s * (0.55 + r() * 0.5), '216,112,126', 0.075, i === 0 ? 0.34 : 0); }
  for (const [x, y, s] of [[-44, 19, 6.5], [44, 17, 7.5], [62, -2, 5], [-72, -2, 5.5], [8, -21, 7]]) blot(x, y, s, '255,222,218', 0.2, 0.34);
  soft(c, 4, 2, 56, 22, '255,214,212', 0.4); speckle(c, -w / 2, -h / 2, w, h, 0.7, 0.7, 0.07);
  c.lineWidth = 3; c.strokeStyle = 'rgba(206,98,114,.4)'; c.stroke(p); c.lineWidth = 1.3; c.strokeStyle = 'rgba(255,232,230,.8)'; c.stroke(p); c.restore();
}

// ── ป้ายทองหัวช่อง ──  128 × 27 · จุดหมุน = กลางป้าย
function paintPlate(c) {
  const shape = (o) => { const x = 64 - o * 1.25, y = 13.5 - o, n = 50 - o * 0.35, s = (a, b) => `${a.toFixed(2)} ${b.toFixed(2)}`; return P(`M${s(-n, -y)} L${s(n, -y)} C${s(n + 0.4, -y + 1.9)} ${s(n + 1, -y + 1.8)} ${s(n + 2.4, -y + 1.6)} C${s(n + 9, -y + 1.2)} ${s(n + 9.6, -y + 8.5)} ${s(x, 0)} C${s(n + 9.6, y - 8.5)} ${s(n + 9, y - 1.2)} ${s(n + 2.4, y - 1.6)} C${s(n + 1, y - 1.8)} ${s(n + 0.4, y - 1.9)} ${s(n, y)} L${s(-n, y)} C${s(-n - 0.4, y - 1.9)} ${s(-n - 1, y - 1.8)} ${s(-n - 2.4, y - 1.6)} C${s(-n - 9, y - 1.2)} ${s(-n - 9.6, y - 8.5)} ${s(-x, 0)} C${s(-n - 9.6, -y + 8.5)} ${s(-n - 9, -y + 1.2)} ${s(-n - 2.4, -y + 1.6)} C${s(-n - 1, -y + 1.8)} ${s(-n - 0.4, -y + 1.9)} ${s(-n, -y)} Z`); };
  const gold = lin(c, -64, -13, 64, 13, [0, '#F7E08E'], [0.14, '#B87F22'], [0.26, '#FBEBA4'], [0.45, '#D2A03A'], [0.6, '#9A6212'], [0.74, '#F6DC84'], [0.88, '#B47A1E'], [1, '#F9E69A']);
  c.save(); c.shadowColor = 'rgba(70,30,20,.45)'; c.shadowBlur = 4 * c.K; c.shadowOffsetY = 2.4 * c.K; c.fillStyle = gold; c.fill(shape(0)); c.restore(); c.fillStyle = gold; c.fill(shape(0));
  c.fillStyle = '#FFF6D0'; c.fill(shape(1.1)); c.fillStyle = '#C08A2A'; c.fill(shape(1.6)); const q = shape(2.1); c.fillStyle = lin(c, -62, 0, 62, 0, [0, '#E8DCA4'], [0.2, '#EFE5BC'], [0.5, '#FBF6E2'], [0.8, '#EFE5BC'], [1, '#E6D99E']); c.fill(q);
  c.save(); c.clip(q); c.fillStyle = lin(c, 0, -12, 0, 12, [0, 'rgba(255,255,255,.55)'], [0.4, 'rgba(255,255,255,0)'], [1, 'rgba(190,150,60,.22)']); c.fillRect(-64, -14, 128, 28); c.restore();
}

// ── ก้อนเมฆเหลืองใส่คะแนนรวม ──  200 × 130 · จุดหมุน = กลางก้อน
function paintCloud(c) {
  c.scale(0.222, 0.2); c.translate(-1105, -345);
  const p = P('M835 143 C828 60 890 20 940 20 C985 20 1010 50 1018 66 C1045 35 1090 20 1137 20 C1220 20 1290 60 1296 115 C1320 105 1340 103 1362 103 C1470 103 1540 190 1526 285 C1545 298 1555 320 1555 345 C1555 375 1540 398 1512 406 C1522 420 1523 435 1522 445 C1518 490 1475 522 1422 513 C1415 580 1370 630 1305 630 C1275 630 1245 618 1228 602 C1195 645 1140 670 1075 670 C1000 670 940 645 913 594 C880 612 855 616 825 616 C730 616 655 540 655 440 C655 370 690 300 745 280 C735 262 729 245 729 225 C729 180 765 135 835 143 Z');
  c.save(); c.shadowColor = 'rgba(66,34,6,.42)'; c.shadowBlur = 10 * c.K; c.shadowOffsetY = 5 * c.K; c.fillStyle = '#FFD93F'; c.fill(p); c.restore();
  c.save(); c.clip(p); c.fillStyle = lin(c, 0, 20, 0, 670, [0, '#FFE164'], [0.5, '#FFDA48'], [1, '#FDD03C']); c.fillRect(650, 10, 910, 670);
  // เนื้อขาวนวลพ่นสีตรงกลาง ฟุ้งไปหาขอบเหลือง
  for (const [x, y, a, b, k] of [[1110, 340, 440, 290, 1], [1120, 340, 330, 210, 1], [930, 420, 200, 150, 0.8], [1330, 290, 210, 150, 0.85], [1330, 430, 170, 120, 0.7], [1100, 210, 250, 120, 0.7], [1090, 470, 250, 130, 0.75], [900, 250, 130, 110, 0.55]]) soft(c, x, y, a, b, '255,249,228', k, 0, 0.3);
  soft(c, 1160, 340, 230, 110, '255,226,120', 0.34); soft(c, 900, 400, 110, 120, '255,224,110', 0.22);
  speckle(c, 650, 10, 910, 670, 2.9, 3.2, 0.3, 'soft-light'); speckle(c, 650, 10, 910, 670, 5.4, 5.6, 0.16, 'soft-light');
  c.lineWidth = 9; c.strokeStyle = 'rgba(246,184,30,.45)'; c.stroke(p); c.restore();
  // แสงขาวบนก้อน (อยู่ในรูป)
  c.fillStyle = '#FFFFFF'; const arc = (q, m) => { ribbon(c, cubic(q), (k) => m * Math.sin(Math.PI * Math.min(1, 0.06 + k * 0.94)) + 0.6); c.fill(); };
  arc([[711, 420], [704, 480], [735, 536], [786, 562]], 5.6); arc([[1358, 151], [1430, 152], [1492, 196], [1496, 262]], 5.6); arc([[1078, 628], [1120, 632], [1160, 618], [1186, 598]], 4.6);
  for (const [x, y, a, b, q] of [[719, 394, 6, 12, 0.5], [1344, 150, 9, 4, 0], [1194, 591, 7, 4, -0.7], [802, 230, 11, 18, 0.7], [795, 190, 8, 6.5, -0.4], [841, 205, 8, 7, 0], [769, 224, 7, 5, -0.4], [833, 250, 6, 8, 0.3], [1381, 490, 6, 11, 0.4], [1366, 470, 6, 5, 0], [1394, 460, 8, 5, -0.4], [1407, 476, 8, 5, 0.1], [1380, 454, 4, 4, 0], [1360, 488, 4, 3, 0]]) { c.beginPath(); c.ellipse(x, y, a, b, q, 0, TAU); c.fill(); }
}

// ── ใบตองเล็กกับยอดใบม้วน ──  จุดหมุน = โคนก้าน · พิกัดในแบบ 590 × 960 ย่อลง
function paintSprout(c) {
  c.scale(0.142, 0.142); c.translate(-264, -962); const r = rng(9);
  const leaf = P('M25 100 C28 138 60 162 95 195 L160 199 L103 201 C130 240 158 284 180 322 L275 325 L186 329 C200 360 212 390 214 420 C240 436 280 448 312 451 C280 452 240 444 216 430 C222 470 224 515 227 553 C262 574 300 584 335 585 C296 590 254 582 224 567 C232 600 228 620 232 640 C235 690 290 715 352 717 C404 708 440 650 440 582 C418 604 396 616 370 621 C396 612 420 596 438 572 C440 540 440 510 436 478 C416 502 392 516 368 520 C394 508 416 486 432 452 C430 400 405 350 370 296 C366 318 354 334 340 343 C352 326 360 306 360 285 C350 250 320 215 288 193 L280 236 L278 190 C250 165 220 145 194 138 L183 166 L182 135 C130 110 70 92 25 100 Z');
  const shade = (q) => { c.save(); c.shadowColor = 'rgba(30,26,6,.4)'; c.shadowBlur = 6 * c.K; c.shadowOffsetX = 2 * c.K; c.shadowOffsetY = 3 * c.K; c.fill(q); c.restore(); };
  const rib = cubic([[40, 104], [200, 160], [330, 330], [360, 540]], 22).concat(cubic([[360, 540], [372, 700], [320, 850], [266, 956]], 22).slice(1)), at = (k) => rib[Math.round(k * 22)];
  c.fillStyle = '#3F7F12'; shade(leaf); c.save(); c.clip(leaf); c.fillStyle = lin(c, 60, 100, 420, 700, [0, '#5FA31C'], [0.45, '#4C9212'], [1, '#3A7A0E']); c.fillRect(0, 60, 480, 700);
  soft(c, 190, 250, 80, 190, '140,200,44', 0.5, -0.55); soft(c, 280, 560, 60, 180, '132,196,40', 0.42, -0.1); soft(c, 420, 430, 50, 220, '24,76,10', 0.5, -0.3); soft(c, 340, 690, 130, 50, '24,76,10', 0.4);
  for (let i = 2; i < 22; i += 2) { const [x, y] = at(i / 22), s = 120 * Math.sin(Math.min(1, i / 9) * Math.PI / 2) + 20; for (const g of [-1, 1]) { c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + g * s * 0.55, y + (g < 0 ? -2 : 10), x + g * s, y + (g < 0 ? -18 - r() * 8 : -36)); c.lineWidth = 3; c.strokeStyle = 'rgba(28,74,8,.55)'; c.stroke(); c.beginPath(); c.moveTo(x, y + 4); c.quadraticCurveTo(x + g * s * 0.55, y + (g < 0 ? 3 : 15), x + g * s, y + (g < 0 ? -13 : -31)); c.lineWidth = 2; c.strokeStyle = 'rgba(178,224,84,.3)'; c.stroke(); } }
  c.restore();
  c.fillStyle = '#3E7C12'; ribbon(c, rib.map(([x, y]) => [x + 3, y + 1]), (k) => 2 + 11 * k); c.fill(); ribbon(c, rib, (k) => 1.6 + 9 * k); c.fillStyle = lin(c, 200, 120, 300, 960, [0, '#A9D63C'], [0.5, '#BFE04C'], [0.75, '#7DB52A'], [1, '#3F7F14']); c.fill();
  // ยอดใบม้วน: ท่อบนสุดซ้อนในท่อใหญ่
  const rim = (x, y, a, b, q) => { c.save(); c.translate(x, y); c.rotate(q); c.fillStyle = lin(c, -a, 0, a, 0, [0, '#4E8E1A'], [1, '#86BE34']); c.beginPath(); c.ellipse(0, 0, a, b, 0, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = '#D3F06E'; c.stroke(); c.restore(); };
  const tube = (d, x0, x1) => { c.fillStyle = lin(c, x0, 0, x1, 0, [0, '#9CC92E'], [0.35, '#C8EC5E'], [1, '#8EC63A']); c.fill(P(d)); };
  const body = P('M455 165 C466 220 474 300 473 400 C474 500 466 560 430 680 C396 770 330 872 256 952 C250 968 262 976 276 970 C360 910 440 800 500 680 C556 552 586 420 583 262 C580 236 574 222 568 212 L566 165 Z'); c.fillStyle = '#9CCB34'; shade(body);
  rim(486, 50, 20, 9, 0.12); tube('M476 20 C482 17 490 18 496 23 L498 66 L486 64 Z', 474, 500); tube('M473 52 C484 66 500 70 513 62 L519 118 L482 112 Z', 472, 520);
  rim(500, 92, 37, 17, 0.14); tube('M464 84 C474 116 520 126 537 98 L541 196 C520 206 490 204 476 192 Z', 464, 542); rim(510, 172, 54, 22, 0.02); tube('M487 112 C500 122 522 122 536 104 L541 186 C520 196 492 194 478 184 Z', 474, 542);
  c.save(); const low = P('M455 165 C470 214 548 214 566 160 L568 214 C580 232 586 250 583 272 C586 420 556 552 500 680 C440 800 360 910 276 970 C262 976 250 968 256 952 C330 872 396 770 430 680 C466 560 474 500 473 400 C474 300 466 220 455 165 Z'); c.clip(low); c.fillStyle = lin(c, 455, 0, 585, 0, [0, '#A9D436'], [0.4, '#C6EA58'], [1, '#98CF3E']); c.fillRect(240, 150, 360, 840); soft(c, 470, 420, 30, 300, '112,168,30', 0.55, 0.05);
  const fold = P('M568 214 C572 240 520 290 519 320 C522 440 512 520 470 660 C430 770 350 880 272 966 L300 980 C400 900 620 640 600 240 Z'); c.fillStyle = 'rgba(70,124,20,.55)'; c.save(); c.translate(-7, 2); c.fill(fold); c.restore(); c.fillStyle = lin(c, 500, 0, 590, 0, [0, '#B6EC68'], [0.6, '#98D94C'], [1, '#76BC34']); c.fill(fold);
  c.lineWidth = 3.4; c.strokeStyle = 'rgba(74,120,18,.6)'; for (let i = 0; i < 11; i++) { const y = 232 + i * 58, x = [466, 471, 473, 473, 472, 466, 456, 438, 414, 384, 350][i]; c.beginPath(); c.moveTo(x - 2, y); c.quadraticCurveTo(x + 24, y + 14, x + 46, y + 4 + i); c.stroke(); } c.restore();
}

const PAINT = { board: paintBoard, leaf: paintLeaf, banana: paintBanana, chip: paintChip, plate: paintPlate, cloud: paintCloud, sprout: paintSprout };
/** วาดชิ้นหนึ่งเต็มความละเอียด → canvas */
export function paintPart(name, k = Q) {
  const [x, y, w, h] = PARTS[name], cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const c = cv.getContext('2d');
  c.K = k; c.scale(k, k); c.translate(-x, -y); c.save(); PAINT[name](c); c.restore(); return cv;
}
