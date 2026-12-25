// src/town/cafe/food-art.js
// ─────────────────────────────────────────────────────────────
// ภาพของกินลานอาหารเหมียว: 15 เมนูแรก (ผู้ใช้ 22 ธ.ค. 2026 · อีก 15 อยู่ใน food-art2.js) — วาดตามแผ่นอ้างอิงของผู้ใช้
//   (แผ่นอ้างอิงเมนูอาหารแมวพาสเทล · ชุดเครื่องดื่มพาสเทลห้าเมนู · ชุดขนมแมวเหมียวโทนพาสเทล)
// ภาพเดียวใช้ทุกที่: การ์ดในแท็บเล็ต ใบเสร็จ บนโต๊ะ ในตู้หุ่นยนต์ ในมือหุ่น
//
// พิกัด: กว้าง ±100 · ก้นจาน/แก้วอยู่ที่ y = 0 · ขึ้นบน = ติดลบ
// ไม่มีเส้นขอบดำตัด — ขอบเป็นสีเดียวกับเนื้อเข้มลงนิดเดียว · แสงขาวอยู่ในรูปทรงเสมอ
// กินแล้วพร่องจริง: จาน = แหว่งเข้ามาทีละคำ (รอยกัดหยัก) · แก้ว = ระดับน้ำลดลง
// ─────────────────────────────────────────────────────────────
import { catOf } from './menu.js';
import { dishes } from './food-art2.js';

const TAU = Math.PI * 2, INK = '#6E4350';
export function G(c, x0, y0, x1, y1, ...s) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  s.forEach((v, i) => (Array.isArray(v) ? g.addColorStop(v[0], v[1]) : g.addColorStop(i / (s.length - 1), v)));
  return g;
}
export function P(c, d, fill, stroke, w = 2.2) {
  const p = typeof d === 'string' ? new Path2D(d) : d;
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(p); }
  return p;
}
export function E(c, x, y, rx, ry, fill, stroke, w = 2.2, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); }
}
/** วาดข้างในรูปทรง p เท่านั้น (ลาย เงา แสง ไม่ล้นขอบ) */
export function inside(c, p, fn) { c.save(); c.clip(p); fn(); c.restore(); }
export function at(c, x, y, s, r, fn) { c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(s, s); fn(); c.restore(); }
/** ก้อนหยักนุ่ม (ข้าว ผัก ฟองนม) รอบวงรี */
export function puff(x, y, rx, ry, n, r, wob = 0.12, seed = 1) {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, 0, 0, TAU);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU, k = 1 + wob * Math.sin(i * 2.7 + seed);
    const px = x + Math.cos(a) * rx * 0.96, py = y + Math.sin(a) * ry * 0.96;
    p.moveTo(px + r * k, py); p.arc(px, py, r * k, 0, TAU);
  }
  return p;
}
/** ก้อนหยักพร้อมขอบเข้ม: ทาขอบก่อนแล้วทาเนื้อทับ (ไม่มีเส้นวงกลมข้างใน) */
export function blob(c, p, fill, edge, w = 4) { c.strokeStyle = edge; c.lineWidth = w; c.lineJoin = 'round'; c.stroke(p); c.fillStyle = fill; c.fill(p); }

// ── ภาชนะ ─────────────────────────────────────────────────────
export function plate(c, rx = 98) {
  const ry = rx * 0.335, y = -rx * 0.3;
  E(c, 0, 1, rx * 0.72, 7, 'rgba(110,60,100,.16)');
  const rim = new Path2D(`M${-rx} ${y} C${-rx} ${y + ry * 0.7} ${-rx * 0.62} 2 0 2 C${rx * 0.62} 2 ${rx} ${y + ry * 0.7} ${rx} ${y} Z`);
  P(c, rim, G(c, 0, y, 0, 3, '#F3DCD6', '#DDB9BE'));
  E(c, 0, y, rx, ry, G(c, -rx, y - ry, rx * 0.5, y + ry, '#FFFFFF', '#FFF9F3', '#F6E6E2'), '#E3C6C6', 1.8);
  E(c, 0, y + 0.6, rx * 0.89, ry * 0.86, null, '#F7AFB8', 2.6);
  E(c, 0, y + 2, rx * 0.8, ry * 0.76, G(c, 0, y - ry, 0, y + ry, '#F4E2DE', '#FFFCF8'));
}
function bowl(c) {
  E(c, 0, 1, 66, 7, 'rgba(110,60,100,.16)');
  P(c, 'M-98 -46 C-96 -14 -56 3 0 3 C56 3 96 -14 98 -46 Z', G(c, 0, -46, 0, 3, '#FFFCF7', '#F3DDD5', '#D8B5B4'));
  E(c, 0, -46, 98, 31, G(c, 0, -77, 0, -15, '#EED9D3', '#FFFFFF'), '#E3C6C6', 1.8);
  E(c, 0, -45, 89, 26, '#F0DAD2');
}
const crumbs = (c, list, col) => { for (const [x, y, r] of list) E(c, x, y, r, r * 0.62, col); };

// ── ผักและของแต่งจาน ───────────────────────────────────────────
function lettuce(c, x, y, s, seed = 1) {
  at(c, x, y, s, 0, () => {
    const p = puff(0, 0, 34, 24, 9, 11, 0.16, seed);
    blob(c, p, G(c, 0, -34, 0, 30, '#B9DE7C', '#8CC65C', '#5FA04A'), '#5E9A48', 3.4);
    inside(c, p, () => { c.lineCap = 'round'; P(c, 'M0 26 Q-3 0 -2 -22 M-2 10 Q-16 0 -26 -8 M-1 8 Q14 -2 25 -12 M-2 -4 Q-9 -14 -14 -24 M-1 -6 Q8 -16 12 -24', null, 'rgba(236,250,196,.75)', 3); });
  });
}
function tomato(c, x, y, s) {
  at(c, x, y, s, 0, () => {
    E(c, 0, 0, 21, 21, G(c, -10, -20, 10, 20, '#FF9080', '#EB5A50', '#C93F45'), '#C4454A', 2);
    E(c, 0, 0, 15.5, 15.5, '#FFB59B');
    for (let i = 0; i < 5; i++) at(c, 0, 0, 1, (i / 5) * TAU + 0.3, () => { P(c, 'M-4.6 -5 Q0 -15 4.6 -5 Q0 -2.4 -4.6 -5Z', '#F1685A'); E(c, 0, -8, 1.5, 2.2, '#FFE29A'); });
    c.lineCap = 'round'; c.beginPath(); c.arc(0, 0, 18.2, 3.5, 4.5); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2; c.stroke();
  });
}
export function berry(c, x, y, s, r = 0, half = false) {
  at(c, x, y, s, r, () => {
    const p = P(c, 'M0 -17 C15 -20 23 -9 20 3 C17 15 7 24 0 25 C-7 24 -17 15 -20 3 C-23 -9 -15 -20 0 -17Z', G(c, -14, -18, 12, 24, '#FF8E92', '#F0505F', '#C93350'), '#C43B52', 2);
    if (half) inside(c, p, () => {
      P(c, 'M0 -13 C11 -15 17 -7 15 2 C12 12 5 19 0 20 C-5 19 -12 12 -15 2 C-17 -7 -11 -15 0 -13Z', G(c, 0, -14, 0, 20, '#FFC9C6', '#FF9FA2'));
      P(c, 'M0 -10 C5 -6 5 6 0 14 C-5 6 -5 -6 0 -10Z', '#FFF0E8');
      c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const a = -1.1 + i * 0.44; P(c, `M${Math.sin(a) * 6} ${Math.cos(a) * 6} L${Math.sin(a) * 12} ${Math.cos(a) * 14}`, null, 'rgba(255,246,238,.8)', 1.6); }
    });
    else {
      for (const [u, v] of [[-10, -4], [0, -6], [10, -4], [-6, 5], [6, 5], [0, 14]]) E(c, u, v, 1.4, 2.1, '#FFE49A');
      E(c, -9, -9, 4.6, 2.6, 'rgba(255,255,255,.7)', null, 0, -0.6);
      P(c, 'M0 -15 Q-7 -27 -16 -22 Q-13 -16 -7 -14 Q-12 -10 -10 -7 Q-3 -9 0 -14 Q3 -9 10 -7 Q12 -10 7 -14 Q13 -16 16 -22 Q7 -27 0 -15Z', G(c, 0, -26, 0, -6, '#9BD46C', '#5FAF52'));
    }
  });
}
/** หน้าแมว: ตา ปาก หนวด แก้ม · mode: open / smile / sleep */
function face(c, x, y, s, mode = 'open', ink = INK, blush = 'rgba(255,140,150,.5)') {
  at(c, x, y, s, 0, () => {
    c.lineCap = c.lineJoin = 'round';
    for (const d of [-1, 1]) {
      if (mode === 'open') { E(c, d * 17, 0, 4.4, 5, ink); E(c, d * 17 - 1.4, -1.8, 1.5, 1.7, '#fff'); }
      else P(c, mode === 'smile' ? `M${d * 17 - 6} 2 Q${d * 17} -7 ${d * 17 + 6} 2` : `M${d * 17 - 6} -2 Q${d * 17} 5 ${d * 17 + 6} -2`, null, ink, 2.8);
      E(c, d * 25, 9, 5.6, 3.4, blush);
      P(c, `M${d * 32} 1 l${d * 9} -3 M${d * 32} 7 l${d * 9} 1.5`, null, ink, 2);
    }
    P(c, 'M-5.4 7 Q-3 12 0 8 Q3 12 5.4 7', null, ink, 2.6);
  });
}
/** หัวแมวก้อนข้าว/โมจิ/ครีม: เส้นรอบหัว + หู */
const HEAD = 'M-36 -6 C-39 -22 -37 -42 -32 -52 C-29 -57 -24 -55 -13 -42 Q0 -46 13 -42 C24 -55 29 -57 32 -52 C37 -42 39 -22 36 -6 C43 14 34 28 0 28 C-34 28 -43 14 -36 -6Z';
function catHead(c, x, y, s, cols, edge, earIn, mode, o = {}) {
  at(c, x, y, s, o.r || 0, () => {
    const p = P(c, o.path || HEAD, G(c, -20, -50, 18, 30, ...cols), edge, 2.6 / Math.max(0.6, s));
    inside(c, p, () => {
      for (const d of [-1, 1]) P(c, `M${d * 17} -39 L${d * 29} -50 L${d * 32} -28Z`, earIn);
      E(c, -14, -26, 13, 7, 'rgba(255,255,255,.55)', null, 0, -0.4);
      if (o.tex) o.tex();
    });
    face(c, 0, o.fy ?? -4, 1, mode, o.ink, o.blush);
  });
}
const grains = (c, list, col = 'rgba(214,190,196,.75)') => { for (const [x, y, r] of list) E(c, x, y, 4.2, 2.1, col, null, 0, r); };
export const riceSpots = (x0, x1, y0, y1, n, seed) => Array.from({ length: n }, (_, i) => { const a = Math.sin(i * 12.9 + seed) * 43758.5, b = Math.sin(i * 78.2 + seed) * 12543.1; return [x0 + (x1 - x0) * (a - Math.floor(a)), y0 + (y1 - y0) * (b - Math.floor(b)), i * 1.7]; });

// ── อาหารหลัก ──────────────────────────────────────────────────
const MAIN = {
  omurice(c) {
    lettuce(c, -8, -84, 0.92, 2); lettuce(c, 26, -80, 0.8, 5);
    tomato(c, 60, -66, 0.86); tomato(c, 76, -46, 0.8);
    const rice = puff(-4, -24, 62, 12, 15, 9, 0.2, 3);
    blob(c, rice, G(c, 0, -40, 0, -4, '#FFFFFF', '#F2E6EA'), '#D9C3CC', 3.4);
    inside(c, rice, () => grains(c, riceSpots(-66, 58, -24, -6, 16, 3)));
    const egg = P(c, 'M-86 -30 C-84 -66 -52 -100 -6 -102 C42 -103 74 -76 84 -34 C85 -22 74 -20 66 -27 C54 -37 46 -21 32 -23 C18 -26 12 -36 0 -33 C-12 -30 -18 -20 -34 -23 C-46 -25 -50 -34 -60 -29 C-70 -23 -86 -18 -86 -30Z', G(c, -30, -102, 20, -16, '#FFF0A0', '#FFDB62', '#F7BC3F'), '#D99A33', 2.4);
    inside(c, egg, () => {
      c.lineCap = 'round';
      P(c, 'M-72 -30 Q-66 -56 -44 -74 M66 -34 Q62 -54 48 -70 M-34 -26 Q-32 -36 -24 -42 M32 -26 Q34 -38 42 -44', null, 'rgba(225,150,40,.42)', 4);
      P(c, 'M-60 -56 Q-46 -84 -14 -93', null, 'rgba(255,255,255,.72)', 6);
      E(c, 34, -84, 9, 3.6, 'rgba(255,255,255,.6)', null, 0, 0.5);
    });
    const sauce = G(c, 0, -90, 0, -38, '#FF7A62', '#E2432F', '#BF2F2A');
    P(c, 'M0 -66 C12 -67 25 -55 24 -46 C23 -38 12 -40 0 -40 C-12 -40 -23 -38 -24 -46 C-25 -55 -12 -67 0 -66Z', sauce, '#B9332D', 1.6);
    for (const [x, y, r] of [[-30, -65, 0.35], [-12, -80, 0.1], [12, -80, -0.1], [30, -65, -0.35]]) { E(c, x, y, 7.6, 9.2, sauce, '#B9332D', 1.6, -r); E(c, x - 2, y - 3.4, 2.4, 2, 'rgba(255,255,255,.75)'); }
    E(c, -9, -58, 6.5, 2.7, 'rgba(255,255,255,.7)', null, 0, -0.4);
  },
  salmon(c) {
    lettuce(c, -42, -66, 1.06, 4);
    catHead(c, 38, -66, 1.02, ['#FFFFFF', '#FFFBF6', '#E9DCE4'], '#D3BFC9', '#FFD9D3', 'open', { fy: -6, tex: () => grains(c, [[-26, 14, 0.6], [-10, 21, 2], [18, 18, 0.3], [28, 6, 1.6], [-30, -8, 1.2], [6, -34, 0.5], [30, -18, 2.2]]) });
    const fish = P(c, 'M-86 -22 C-90 -44 -78 -60 -58 -66 C-30 -73 4 -62 34 -44 C46 -37 52 -32 50 -27 C46 -18 30 -18 16 -16 C-2 -14 -10 -8 -34 -8 C-56 -8 -82 -8 -86 -22Z', G(c, -40, -66, -20, -8, '#FFB27C', '#FF8F55', '#E86B3C'), '#CB5B38', 2.4);
    inside(c, fish, () => {
      c.lineCap = 'round';
      for (let i = 0; i < 9; i++) { const x = -78 + i * 14; P(c, `M${x + 8} -62 C${x - 2} -46 ${x - 2} -30 ${x + 6} -10`, null, 'rgba(255,226,196,.82)', 3.2); }
      for (const x of [-60, -32, -4]) P(c, `M${x - 6} -20 L${x + 20} -52`, null, 'rgba(170,70,36,.42)', 5);
      P(c, 'M-84 -40 C-78 -58 -62 -66 -48 -67 C-20 -71 12 -56 42 -38 L50 -28 C30 -40 6 -50 -14 -54 C-42 -59 -66 -54 -84 -40Z', G(c, -40, -72, -30, -40, '#B9B4BF', '#7F7886', '#5F5767'));
      P(c, 'M-66 -58 Q-34 -68 -6 -58', null, 'rgba(255,255,255,.6)', 3);
    });
    at(c, 58, -20, 1, -0.28, () => {
      const w = P(c, 'M-26 -8 C-24 12 24 14 27 -8 Z', '#FFD94F', '#DDA42E', 2);
      inside(c, w, () => { P(c, 'M-21 -8 C-19 7 19 9 22 -8Z', '#FFF7C4'); for (const x of [-12, 0, 12]) P(c, `M0 -8 L${x * 1.4} 8`, null, '#FFFDEB', 2.2); P(c, 'M-19 -7 C-17 6 17 8 20 -7Z', 'rgba(255,214,70,.4)'); });
    });
  },
  ebi(c) {
    lettuce(c, -58, -54, 0.86, 1); lettuce(c, 58, -54, 0.86, 6);
    const rice = puff(0, -32, 62, 17, 17, 10, 0.16, 5);
    blob(c, rice, G(c, 0, -60, 0, -6, '#FFFFFF', '#FBF4F4', '#E8DAE2'), '#D9C3CC', 3.4);
    inside(c, rice, () => grains(c, riceSpots(-66, 66, -46, -8, 30, 8)));
    // กุ้งสองตัวโค้งเป็นหัวใจ หางชนกันด้านบน
    const one = () => {
      const tail = P(c, 'M26 -98 C20 -90 8 -92 2 -98 C-2 -104 0 -112 6 -114 C6 -122 14 -127 21 -124 C27 -130 38 -126 40 -118 C43 -110 38 -102 34 -96Z', G(c, 4, -126, 30, -94, '#FFA88C', '#F26F54', '#E25743'), '#C9503F', 2);
      inside(c, tail, () => { c.lineCap = 'round'; P(c, 'M27 -100 Q18 -106 8 -106 M29 -100 Q24 -110 20 -117 M31 -100 Q34 -108 34 -117', null, 'rgba(180,54,40,.42)', 2.4); P(c, 'M12 -116 Q16 -120 20 -119', null, 'rgba(255,255,255,.7)', 2.4); });
      const B = [[-3, -26], [44, -34], [54, -72], [28, -96]], pt = (u) => { const v = 1 - u, k = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u]; return [0, 1].map((n) => B.reduce((a, q, i) => a + q[n] * k[i], 0)); };
      const b = new Path2D();
      for (let i = 0; i <= 13; i++) { const u = i / 13, [x, y] = pt(u), r = 10.5 + 5.4 * Math.sin(Math.min(1, u * 1.15 + 0.12) * Math.PI) + 1.3 * Math.sin(i * 2.4); b.moveTo(x + r, y); b.arc(x, y, r, 0, TAU); }
      blob(c, b, G(c, 0, -104, 34, -14, '#FFE596', '#FBC25C', '#E3963C'), '#C98232', 3.6);
      inside(c, b, () => { for (let i = 0; i < 20; i++) { const [x, y] = pt((i + 0.5) / 20), k = 9 * Math.sin(i * 5.1); E(c, x + k, y - k * 0.5, 4.4, 2.3, i % 3 ? 'rgba(255,247,206,.8)' : 'rgba(190,110,40,.3)', null, 0, i); } });
    };
    c.save(); c.scale(-1, 1); one(); c.restore(); one();
  },
  steak(c) {
    lettuce(c, 6, -82, 0.96, 3); tomato(c, 48, -72, 0.84); tomato(c, 74, -54, 0.84);
    P(c, 'M-88 -52 C-90 -36 -88 -24 -80 -16 C-64 -4 -24 -4 0 -12 L18 -56 Z', G(c, 0, -52, 0, -4, '#E0806A', '#C65F52', '#8E3B3C'), '#7E3638', 2.4);
    for (let i = 0; i < 7; i++) P(c, `M${-78 + i * 13} -34 q3 12 1 ${20 - Math.abs(i - 2)}`, null, 'rgba(255,196,170,.4)', 2.6);
    const top = P(c, 'M-88 -52 C-88 -74 -58 -90 -22 -92 C4 -93 22 -86 22 -72 C22 -58 10 -48 -8 -40 C-34 -29 -84 -26 -88 -52Z', G(c, -50, -92, 0, -28, '#B9674C', '#93472F', '#6E3126'), '#5F2B24', 2.4);
    inside(c, top, () => {
      c.lineCap = 'round';
      for (let i = -2; i < 6; i++) { P(c, `M${-96 + i * 25} -20 L${-48 + i * 25} -100`, null, 'rgba(58,20,18,.62)', 5); P(c, `M${-120 + i * 25} -92 L${-40 + i * 25} -22`, null, 'rgba(58,20,18,.5)', 4.4); }
      P(c, 'M-76 -60 Q-62 -80 -30 -86', null, 'rgba(255,206,166,.6)', 5);
    });
    for (const [x, y] of [[-38, -72], [-28, -62], [-18, -73], [-44, -56], [-26, -51]]) E(c, x, y, 4.4, 3, '#9BD067', '#6CA84A', 1);
    // ไข่ดาวรูปดาว
    at(c, 42, -30, 1, -0.06, () => {
      const d = new Path2D(), R = 45, r = 25;
      const pt = (i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q * 0.82]; };
      const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      d.moveTo(...mid(pt(9), pt(0))); for (let i = 0; i < 10; i++) d.quadraticCurveTo(...pt(i), ...mid(pt(i), pt((i + 1) % 10))); d.closePath();
      c.save(); c.translate(0, 4); P(c, d, '#EFC987', '#DDB06C', 2.4); c.restore();
      P(c, d, G(c, -20, -40, 20, 40, '#FFFFFF', '#FFFCF3', '#F7E9CF'), '#E9D2A4', 2);
      E(c, 0, -1, 17, 13.5, G(c, -8, -14, 8, 14, '#FFD65C', '#FFAE2E', '#F28B1D'), '#E58E26', 1.8); E(c, -6, -6, 5, 2.8, 'rgba(255,255,255,.85)', null, 0, -0.5);
    });
  },
  curry(c) {
    const sauce = new Path2D(); sauce.ellipse(0, -44, 85, 23.5, 0, 0, TAU);
    P(c, sauce, G(c, 0, -68, 0, -20, '#8C5128', '#A8642F', '#7B4322'), '#7A4424', 2);
    inside(c, sauce, () => { for (const [x, y, w] of [[-62, -40, 12], [66, -48, 10], [8, -25, 16]]) E(c, x, y, w, 2.6, 'rgba(255,206,140,.5)'); });
    // น้องข้าวนอนขด
    const body = puff(16, -72, 48, 27, 15, 9, 0.12, 2);
    blob(c, body, G(c, 0, -104, 10, -42, '#FFFFFF', '#FFFBF6', '#E9DCE2'), '#D3BDC6', 3.4);
    inside(c, body, () => grains(c, riceSpots(-20, 62, -96, -50, 15, 11)));
    catHead(c, -26, -62, 0.8, ['#FFFFFF', '#FFFCF8', '#EFE3E8'], '#D3BDC6', '#FFDCD5', 'sleep', { r: -0.06, tex: () => grains(c, [[-26, 14, 0.6], [-6, 22, 2], [22, 18, 0.3], [-30, -12, 1.2], [8, -34, 0.5]]) });
    const tail = P(c, 'M64 -58 C62 -40 36 -34 14 -38 C6 -40 6 -50 14 -52 C28 -54 40 -58 46 -68Z', G(c, 0, -68, 0, -36, '#FFFFFF', '#F1E6EA'), '#D3BDC6', 2.2);
    inside(c, tail, () => grains(c, [[24, -44, 0.3], [42, -48, 2.4], [54, -58, 1.2]]));
    for (const x of [-32, -12]) P(c, `M${x - 9} -36 C${x - 9} -47 ${x + 9} -47 ${x + 9} -36 C${x + 9} -31 ${x - 9} -31 ${x - 9} -36Z`, G(c, 0, -46, 0, -32, '#FFFFFF', '#F1E6EA'), '#D3BDC6', 2);
    const veg = (x, y, s, r, col, edge, hi) => at(c, x, y, s, r, () => { P(c, 'M-13 2 C-14 -8 -4 -12 4 -11 C13 -10 15 -2 13 5 C10 11 -9 11 -13 2Z', col, edge, 2.2); P(c, 'M-7 -4 Q-1 -9 6 -7', null, hi, 2.8); });
    c.lineCap = 'round';
    veg(-56, -34, 0.95, 0.2, G(c, 0, -10, 0, 10, '#FFDE84', '#F0B143'), '#C98A32', '#FFF5CC'); veg(-10, -25, 1.05, -0.2, G(c, 0, -10, 0, 10, '#FFA55A', '#F07A2E'), '#C65E26', '#FFD9B0');
    veg(34, -26, 0.92, 0.1, G(c, 0, -10, 0, 10, '#FFDE84', '#F0B143'), '#C98A32', '#FFF5CC'); veg(66, -38, 0.82, 0.4, G(c, 0, -10, 0, 10, '#FFA55A', '#F07A2E'), '#C65E26', '#FFD9B0');
    for (const [x, y] of [[-36, -24], [14, -24], [52, -29], [-72, -44]]) E(c, x, y, 3.4, 2.2, '#9FCF6A');
  },
};
const SMEAR = {
  omurice(c) { P(c, 'M-40 -30 Q-20 -40 6 -34 M14 -24 Q26 -28 36 -24', null, 'rgba(222,70,50,.55)', 5); crumbs(c, [[-20, -20, 4], [40, -34, 3.4], [2, -26, 3]], '#FFE07A'); crumbs(c, [[24, -36, 3], [-44, -22, 3]], '#fff'); },
  salmon(c) { crumbs(c, [[-34, -30, 5], [-10, -22, 4], [16, -34, 3.4]], '#FFA06A'); crumbs(c, [[36, -26, 4], [28, -36, 3], [-52, -24, 3]], '#fff'); P(c, 'M44 -20 Q56 -14 64 -24', null, '#FFE27A', 5); },
  ebi(c) { crumbs(c, [[-30, -28, 5], [0, -20, 4], [24, -36, 4.4], [44, -24, 3.4]], '#F2BC62'); P(c, 'M-10 -36 q6 -10 14 -4 q8 -6 12 4 q-12 8 -26 0Z', '#F58263', '#C9503F', 1.6); },
  steak(c) { P(c, 'M-50 -30 Q-24 -42 6 -32 Q22 -28 30 -34', null, 'rgba(126,60,40,.45)', 6); crumbs(c, [[-20, -20, 4], [40, -26, 3.4]], '#8E4A32'); crumbs(c, [[20, -20, 5]], '#FFC64F'); },
  curry(c) { P(c, 'M-66 -44 C-50 -28 40 -26 66 -44 C40 -34 -40 -34 -66 -44Z', 'rgba(150,88,40,.6)'); crumbs(c, [[-16, -38, 5], [22, -42, 4]], '#fff'); crumbs(c, [[40, -36, 4]], '#F0B143'); },
  pancake(c) { P(c, 'M-44 -30 Q-20 -20 10 -30 Q30 -36 40 -26', null, 'rgba(244,170,50,.6)', 6); crumbs(c, [[-10, -36, 4], [26, -20, 4], [-34, -20, 3]], '#EBC27C'); },
  fries(c) { crumbs(c, [[-30, -28, 4.4], [-6, -20, 3.6], [12, -34, 4]], '#F4C24E'); P(c, 'M26 -24 Q38 -30 50 -24', null, 'rgba(214,60,50,.6)', 5); },
  taiyaki(c) { crumbs(c, [[-30, -28, 4.6], [4, -20, 4], [20, -36, 3.6], [44, -26, 3]], '#D99A56'); P(c, 'M-12 -32 Q0 -26 10 -32', null, 'rgba(255,236,160,.9)', 6); },
  cake(c) { crumbs(c, [[-30, -26, 4.4], [6, -20, 4], [30, -34, 3.6]], '#F0C87C'); P(c, 'M-24 -34 Q-6 -26 14 -34', null, '#FFFFFF', 7); crumbs(c, [[40, -24, 4]], '#F0606A'); },
  mochi(c) { crumbs(c, [[-34, -26, 6]], '#FFC4CE'); crumbs(c, [[4, -34, 6]], '#fff'); crumbs(c, [[36, -26, 6]], '#B4CC7C'); },
};

// ── ของกินเล่น ─────────────────────────────────────────────────
export const starPath = (R, r, sy = 1) => { const d = new Path2D(), pt = (i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : R; return [Math.cos(a) * q, Math.sin(a) * q * sy]; }, m = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  d.moveTo(...m(pt(0), pt(1), 0.28)); for (let i = 1; i <= 10; i++) { const p = pt(i % 10), a = pt(i - 1), b = pt((i + 1) % 10), k = i % 2 ? 0.2 : 0.28; d.lineTo(...m(p, a, k)); d.quadraticCurveTo(...p, ...m(p, b, k)); } d.closePath(); return d; };
const SNACK = {
  pancake(c) {
    for (const y of [-34, -52]) {
      const p = P(c, `M-66 ${y} C-68 ${y + 20} -40 ${y + 24} 0 ${y + 24} C40 ${y + 24} 68 ${y + 20} 66 ${y} Z`, G(c, 0, y - 2, 0, y + 24, '#FFE9B6', '#F6CB82', '#D89A50'), '#C98A48', 2.2);
      inside(c, p, () => P(c, `M-62 ${y + 12} Q0 ${y + 26} 62 ${y + 12}`, null, 'rgba(255,248,220,.75)', 4));
    }
    const top = new Path2D('M-68 -64 C-72 -78 -66 -88 -56 -93 C-54 -108 -40 -116 -27 -111 C-20 -126 4 -128 12 -114 C26 -122 44 -112 44 -98 C60 -96 70 -84 67 -68 C66 -50 40 -46 0 -46 C-40 -46 -66 -48 -68 -64Z');
    P(c, top, G(c, -20, -122, 20, -44, '#FFEFC4', '#FBD893', '#E3A75C'), '#C98A48', 2.4);
    inside(c, top, () => P(c, 'M-60 -72 C-60 -88 -46 -92 -44 -100 C-36 -106 -24 -104 -20 -112', null, 'rgba(255,255,255,.65)', 5));
    const pad = G(c, 0, -112, 0, -56, '#FFB5B8', '#F58E98', '#E77585');
    P(c, 'M0 -86 C16 -87 34 -72 33 -61 C32 -51 16 -53 0 -53 C-16 -53 -32 -51 -33 -61 C-34 -72 -16 -87 0 -86Z', pad, '#DE7786', 1.8);
    for (const [x, y, r] of [[-44, -80, 0.4], [-19, -99, 0.12], [15, -100, -0.12], [44, -83, -0.4]]) { E(c, x, y, 10, 8.4, pad, '#DE7786', 1.8, -r); E(c, x - 3, y - 3, 3, 1.8, 'rgba(255,255,255,.7)'); }
    const honey = P(c, 'M-50 -64 C-54 -56 -40 -54 -38 -46 C-37 -34 -40 -24 -34 -20 C-26 -18 -26 -28 -25 -40 C-24 -50 -8 -54 6 -53 C22 -53 24 -44 25 -34 C26 -26 34 -26 35 -34 C36 -44 38 -52 48 -58 C52 -62 40 -60 33 -58 C16 -49 -16 -49 -33 -58 C-40 -62 -46 -68 -50 -64Z', G(c, 0, -66, 0, -20, '#FFD866', '#F9AE30', '#E88E1E'), '#D98A24', 1.6);
    inside(c, honey, () => P(c, 'M-34 -46 L-34 -28 M30 -46 L30 -38', null, 'rgba(255,255,255,.75)', 3));
    E(c, -36, -13, 24, 7, G(c, 0, -20, 0, -6, '#FFCF5C', '#F2A02C'), '#D98A24', 1.6); E(c, -44, -15, 7, 1.8, 'rgba(255,255,255,.8)');
    berry(c, 60, -34, 1, 0.12); berry(c, 32, -20, 0.92, 0.32, true);
  },
  fries(c) {
    const star = (x, y, s, r) => at(c, x, y, s, r, () => {
      const p = starPath(43, 22);
      c.save(); c.translate(1, 6); P(c, p, '#D9962F', '#C28228', 3); c.restore();
      P(c, p, G(c, -20, -40, 20, 40, '#FFEA94', '#FFD055', '#F4B235'), '#D08F2C', 2.4);
      inside(c, p, () => { for (const [u, v] of [[-10, -6], [8, -14], [12, 4], [-4, 10], [0, -26], [-20, -10], [22, -8]]) E(c, u, v, 2, 1.6, 'rgba(206,130,34,.55)'); P(c, 'M-6 -30 L-10 -18 L-28 -15', null, 'rgba(255,255,255,.75)', 3.4); });
    });
    star(-2, -88, 0.96, 0.08); star(-52, -58, 0.88, -0.2); star(40, -66, 0.88, 0.22); star(-12, -40, 0.96, 0.02);
    // ถ้วยซอส
    P(c, 'M28 -44 L34 -12 C40 -5 72 -5 78 -12 L84 -44Z', G(c, 28, 0, 84, 0, '#FFFFFF', '#FFF6F2', '#E3CBCD'), '#CDB1B6', 2);
    for (let i = 0; i < 8; i++) P(c, `M${35 + i * 6} -34 L${38 + i * 5.2} -10`, null, 'rgba(206,176,182,.65)', 2);
    E(c, 56, -44, 28, 10.5, '#FFFFFF', '#CDB1B6', 2); E(c, 56, -43, 23, 7.6, G(c, 0, -51, 0, -36, '#C32C30', '#EF5145'));
    P(c, 'M44 -45 Q54 -49 64 -45', null, 'rgba(255,205,196,.85)', 2.8);
  },
  taiyaki(c) {
    const fish = (x, y, s, r, cut) => at(c, x, y, s, r, () => {
      const col = () => G(c, -10, -34, 10, 32, '#FFD795', '#EFAE60', '#CB8038');
      const tail = P(c, 'M36 -4 C44 -20 60 -30 74 -28 C78 -20 70 -10 66 -2 C72 8 74 20 66 26 C52 26 42 14 36 6Z', col(), '#B0702F', 2.4);
      inside(c, tail, () => P(c, 'M48 -4 L68 -20 M50 0 L68 0 M48 6 L64 18', null, 'rgba(160,92,34,.55)', 2.8));
      P(c, 'M-22 -30 C-10 -48 14 -46 26 -28 Z', col(), '#B0702F', 2.4); P(c, 'M-8 -36 L-2 -30 M6 -38 L8 -30', null, 'rgba(160,92,34,.5)', 2.6);
      const b = P(c, cut ? 'M-26 -30 C2 -42 34 -26 42 0 C34 26 0 38 -26 28 C-20 20 -30 12 -24 4 C-32 -4 -20 -14 -26 -30Z' : 'M-62 2 C-58 -26 -26 -38 -2 -36 C22 -34 38 -18 44 0 C36 22 12 34 -10 34 C-34 34 -58 24 -62 2Z', col(), '#B0702F', 2.4);
      inside(c, b, () => {
        c.lineCap = 'round';
        if (!cut) P(c, 'M-26 -32 C-12 -14 -12 12 -26 32', null, 'rgba(160,92,34,.6)', 3.4);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) P(c, `M${-10 + i * 15} ${-24 + j * 14 + (i % 2) * 6} q10 6 0 13`, null, 'rgba(160,92,34,.52)', 2.8);
        P(c, cut ? 'M-14 -28 Q8 -34 26 -18' : 'M-48 -12 Q-34 -30 -12 -31', null, 'rgba(255,248,214,.75)', 4.4);
      });
      if (!cut) { E(c, -40, -8, 5.4, 6.2, '#7A4526'); E(c, -41.6, -10, 1.8, 2, '#fff'); P(c, 'M-62 2 Q-54 6 -56 12', null, '#A9672C', 2.8); E(c, -40, 6, 7, 3.6, 'rgba(255,130,110,.5)'); }
      else {   // ไส้คัสตาร์ดทะลัก
        P(c, 'M-26 -30 C-40 -26 -48 -12 -46 2 C-46 18 -38 28 -26 28 C-20 20 -30 12 -24 4 C-32 -4 -20 -14 -26 -30Z', '#D08C46', '#A9672C', 2.2);
        const cream = P(c, 'M-27 -22 C-40 -16 -44 0 -42 8 C-42 20 -34 26 -28 22 C-20 26 -16 14 -20 6 C-14 -2 -20 -10 -20 -16 C-20 -22 -24 -24 -27 -22Z', G(c, -44, -20, -16, 24, '#FFFBDC', '#FFEFA2', '#F6D562'), '#E3BE55', 1.8);
        inside(c, cream, () => P(c, 'M-34 -10 Q-38 0 -34 10', null, 'rgba(255,255,255,.9)', 4.4));
      }
    });
    fish(-18, -70, 1.06, -0.16, false); fish(20, -36, 1, 0.02, true);
  },
  cake(c) {
    // ด้านข้างชิ้นเค้ก
    const side = P(c, 'M-66 -76 L-66 -18 C-66 -9 -40 -6 0 -7 C40 -8 64 -14 64 -22 L64 -80Z', '#FFF8EE', '#D9BE9A', 2.4);
    inside(c, side, () => {
      const sponge = (y, h) => { c.fillStyle = G(c, 0, y, 0, y + h, '#FFE7A6', '#F6CB78', '#E9B260'); c.fillRect(-70, y, 140, h); for (let i = 0; i < 16; i++) E(c, -60 + i * 8.2, y + 4 + ((i * 7) % (h - 6)), 2, 1.4, 'rgba(206,146,66,.45)'); };
      sponge(-70, 14); sponge(-28, 26);
      c.fillStyle = '#FFFDFB'; c.fillRect(-70, -56, 140, 28);
      for (const x of [-40, 0, 40]) at(c, x, -34, 0.94, 0, () => { const p = P(c, 'M-17 8 C-18 -10 -6 -20 0 -20 C6 -20 18 -10 17 8Z', G(c, 0, -20, 0, 8, '#FF7F88', '#E8485A'), '#CC4054', 1.6); inside(c, p, () => { P(c, 'M-9 8 C-9 -4 -3 -10 0 -10 C3 -10 9 -4 9 8Z', '#FFC6C2'); P(c, 'M0 8 V-6', null, '#FFF2EA', 3); }); });
    });
    berry(c, -36, -112, 1.05, -0.3); berry(c, 38, -114, 1.05, 0.3);
    const cream = P(c, 'M-72 -84 C-74 -96 -60 -100 -48 -99 C-20 -104 22 -106 48 -102 C62 -102 72 -96 70 -84 C70 -74 62 -70 54 -74 C46 -66 34 -68 28 -74 C18 -66 4 -66 -4 -73 C-14 -65 -28 -66 -36 -73 C-46 -66 -70 -70 -72 -84Z', G(c, 0, -106, 0, -66, '#FFFFFF', '#FFF8F2', '#F2DDD8'), '#DEC4BE', 2.2);
    inside(c, cream, () => P(c, 'M-60 -90 Q-30 -98 0 -98', null, '#fff', 5));
    catHead(c, 0, -108, 0.94, ['#FFFFFF', '#FFFBF6', '#F3E2DE'], '#DEC4BE', '#FFB9BE', 'open');
    const whip = (x, y, s) => at(c, x, y, s, 0, () => { P(c, 'M0 -26 C6 -16 18 -10 20 0 C22 10 12 13 0 13 C-12 13 -22 10 -20 0 C-18 -10 -6 -16 0 -26Z', G(c, -8, -24, 8, 14, '#FFFFFF', '#FFF7F0', '#ECD5CF'), '#DEC4BE', 2); P(c, 'M-12 2 Q-2 6 2 -12 M6 8 Q14 4 10 -4', null, 'rgba(222,190,184,.8)', 2.4); });
    whip(-46, -84, 0.9); whip(48, -86, 0.9); whip(4, -76, 0.72);
  },
  mochi(c) {
    const M = 'M-38 -2 C-40 -18 -36 -38 -31 -46 C-28 -50 -23 -48 -13 -37 Q0 -41 13 -37 C23 -48 28 -50 31 -46 C36 -38 40 -18 38 -2 C48 16 40 30 0 30 C-40 30 -48 16 -38 -2Z';
    const flour = () => { for (const [x, y, r] of [[-22, 22, 4], [4, 25, 5], [26, 20, 4], [-6, 20, 3], [16, 26, 3]]) E(c, x, y, r * 1.6, r * 0.7, 'rgba(255,255,255,.45)'); };
    catHead(c, 1, -92, 1.02, ['#FFFFFF', '#FFFAF1', '#EFDFD8'], '#D9C2BC', '#FFE2D2', 'smile', { path: M, tex: flour });
    catHead(c, -47, -36, 0.98, ['#FFE3E8', '#FFC2CE', '#F0A0B2'], '#DB8FA2', '#FFA3B3', 'smile', { path: M, tex: flour, blush: 'rgba(255,110,130,.45)' });
    catHead(c, 48, -34, 0.98, ['#DCEBAA', '#BBD382', '#93B25A'], '#8AA652', '#A5BF6C', 'smile', { path: M, tex: flour, ink: '#5A5A32', blush: 'rgba(255,150,130,.4)' });
  },
};

// ── เครื่องดื่ม ─ L = ระดับน้ำ 1 (เต็ม) → 0 (หมด) ─────────────────
const GT = -118, GB = -8, RT = 47, RB = 34;       // แก้ว: ปาก/ก้น · ครึ่งความกว้าง
const gw = (y) => RB + ((RT - RB) * (GB - y)) / (GB - GT);
export function glass(c, L, o) {
  E(c, 0, 0, 40, 6, 'rgba(110,60,100,.16)');
  const body = new Path2D(`M${-RT} ${GT} L${-RB} ${GB} C${-RB} 2 ${RB} 2 ${RB} ${GB} L${RT} ${GT} Z`);
  P(c, body, 'rgba(255,255,255,.34)');
  E(c, 0, GT, RT, 12, 'rgba(255,255,255,.5)');
  const y1 = -17, y0 = -98, y = y1 + (y0 - y1) * L, w = gw(y) - 4, wb = gw(y1) - 4;
  if (L > 0.02) {
    const liq = new Path2D(`M${-w} ${y} L${-wb} ${y1} C${-wb} ${y1 + 8} ${wb} ${y1 + 8} ${wb} ${y1} L${w} ${y} C${w} ${y + 9} ${-w} ${y + 9} ${-w} ${y} Z`);
    P(c, liq, G(c, 0, y0, 0, y1 + 6, ...o.liq));
    inside(c, liq, () => { o.fill?.(c, y, L); c.fillStyle = G(c, -RT, 0, RT, 0, [0, 'rgba(255,255,255,.28)'], [0.22, 'rgba(255,255,255,0)'], [0.72, 'rgba(255,255,255,0)'], [1, 'rgba(120,40,80,.16)']); c.fillRect(-60, y - 10, 120, 130); });
    E(c, 0, y, w, w * 0.22, o.top);
  } else E(c, 0, y1 + 2, wb, 6, o.liq.at(-1));
  c.save(); if (L < 1) { const clip = new Path2D(`M-90 -190 H90 V${GT} L${RB} ${GB} H${-RB} L-90 ${GT} Z`); c.clip(clip); }
  o.foam?.(c, y, w, L); c.restore();
  // เนื้อแก้วด้านหน้า
  P(c, `M${-RB - 1.6} -20 L${-RB} ${GB} C${-RB} 2 ${RB} 2 ${RB} ${GB} L${RB + 1.6} -20 C${RB} -9 ${-RB} -9 ${-RB - 1.6} -20Z`, G(c, -RB, 0, RB, 0, 'rgba(255,255,255,.85)', 'rgba(226,214,236,.55)', 'rgba(255,255,255,.75)'));
  P(c, `M${-RT} ${GT} L${-RB} ${GB} C${-RB} 2 ${RB} 2 ${RB} ${GB} L${RT} ${GT}`, null, o.edge, 2.2);
  c.beginPath(); c.ellipse(0, GT, RT, 12, 0, 0, Math.PI); c.strokeStyle = o.edge; c.lineWidth = 2; c.stroke();
  if (L < 0.96 || !o.foam) { c.beginPath(); c.ellipse(0, GT, RT, 12, 0, Math.PI, TAU); c.stroke(); }
  c.lineCap = 'round'; P(c, `M-37 -98 L-32.5 -58 M-31.4 -48 L-30.6 -40`, null, 'rgba(255,255,255,.88)', 5);
}
/** หลอดดูด — อยู่ขวาเสมอ (ฝั่งที่น้องนั่ง ตอนวาดบนโต๊ะพลิกภาพให้เอง) */
function straw(c, L, col = '#FF9DB8') {
  c.save(); c.lineCap = 'round';
  P(c, `M10 ${-30 - 40 * L} L31 -150 L52 -158`, null, '#FFFFFF', 9); P(c, `M10 ${-30 - 40 * L} L31 -150 L52 -158`, null, col, 9);
  c.setLineDash([7, 9]); c.lineCap = 'butt'; P(c, `M14 -90 L31 -150 L52 -158`, null, 'rgba(255,255,255,.85)', 9); c.restore();
}
export const bubbles = (c, list, col = 'rgba(255,255,255,.75)') => { for (const [x, y, r] of list) { E(c, x, y, r, r, 'rgba(255,255,255,.35)', col, 1.6); E(c, x - r * 0.35, y - r * 0.35, r * 0.3, r * 0.3, '#fff'); } };
const ice = (c, x, y, s, r) => at(c, x, y, s, r, () => { const p = new Path2D(); p.roundRect(-14, -13, 28, 26, 7); P(c, p, G(c, -12, -12, 12, 14, 'rgba(255,255,255,.95)', 'rgba(214,242,255,.75)', 'rgba(168,220,250,.75)'), 'rgba(140,200,236,.9)', 1.8); P(c, 'M-8 -2 L-6 -8 L2 -9', null, '#fff', 3); });
const DRINK = {
  strawmilk: (c, L) => glass(c, L, {
    edge: '#C98A9C', liq: ['#FFD5DE', '#FBB2C2', '#F391A8'], top: '#FFDDE5',
    fill(q) { berry(q, -22, -46, 0.98, -0.2, true); berry(q, 25, -58, 0.9, 0.35, true); P(q, 'M-60 -96 C-40 -80 -24 -92 -8 -84 C8 -76 26 -92 60 -84 V-120 H-60Z', 'rgba(255,240,242,.8)'); bubbles(q, [[2, -66, 3], [4, -36, 2.4], [-34, -78, 2.4]], 'rgba(255,255,255,.5)'); },
    foam(q, y, w, l) {
      if (l < 0.72) { E(q, 0, y, w * 0.86, w * 0.17, '#FFF3F4'); return; }
      at(q, 0, y - 17, 1, 0, () => {
        const p = new Path2D('M-42 6 C-46 -10 -42 -20 -34 -25 C-34 -40 -20 -46 -12 -41 C-6 -50 8 -50 13 -41 C24 -46 36 -38 35 -25 C44 -18 46 -8 42 6 C36 16 -36 16 -42 6Z');
        P(q, p, G(q, -10, -48, 10, 16, '#FFFFFF', '#FFF9F6', '#F6DDE0'), '#DDB9C0', 2);
        const pad = G(q, 0, -40, 0, 8, '#FFB4BF', '#F58CA0');
        P(q, 'M0 -18 C10 -19 20 -9 20 -2 C19 5 9 4 0 4 C-9 4 -19 5 -20 -2 C-20 -9 -10 -19 0 -18Z', pad);
        for (const [x, v] of [[-27, -13], [-11, -29], [11, -29], [27, -13]]) E(q, x, v, 6.2, 7, pad);
      });
    },
  }),
  soda: (c, L) => glass(c, L, {
    edge: '#6FAFD0', liq: ['#9BE4FB', '#54C6F2', '#2FA6E6'], top: '#B9EEFF',
    fill(q, y) {
      ice(q, -20, Math.max(y + 8, -88), 1, 0.2); ice(q, 20, Math.max(y + 14, -82), 1.05, -0.24); ice(q, -14, -30, 0.92, 0.12);
      for (const [x, v, s, a, b, r] of [[-6, -62, 0.42, '#FFF3A2', '#FFD04A', 0.1], [22, -42, 0.42, '#EBC8FF', '#C48EF0', -0.2]]) at(q, x, v, s, r, () => { const p = starPath(43, 22); P(q, p, G(q, -20, -40, 20, 40, a, b), '#fff', 3); P(q, 'M-8 -26 L-12 -14 L-24 -12', null, 'rgba(255,255,255,.9)', 5); });
      bubbles(q, [[-30, -56, 4], [6, -80, 3], [30, -64, 3.6], [4, -28, 3.4], [-28, -76, 2.6], [12, -56, 2.4], [30, -26, 2.8], [-2, -44, 2]]);
    },
  }),
  peach: (c, L) => glass(c, L, {
    edge: '#C98077', liq: ['#FFC0A0', '#FF9A70', '#F57A55'], top: '#FFD0BC',
    fill(q) {
      const slice = (x, y, r, s) => at(q, x, y, s, r, () => { const p = P(q, 'M-24 6 C-22 -10 6 -20 20 -14 C26 -6 14 14 -6 16 C-18 16 -25 12 -24 6Z', G(q, 0, -18, 0, 16, '#FFE9A4', '#FFC564'), '#EE9440', 2); inside(q, p, () => P(q, 'M-26 8 C-12 21 16 14 23 -14', null, '#EE5F57', 9)); P(q, 'M-14 0 Q0 -10 12 -9', null, 'rgba(255,255,255,.75)', 3); });
      slice(-12, -58, -0.3, 0.95); slice(16, -34, 0.15, 0.98); P(q, 'M-60 -96 C-40 -82 -22 -90 -6 -84 C10 -78 28 -90 60 -86 V-120 H-60Z', 'rgba(255,214,222,.8)'); bubbles(q, [[28, -66, 3], [-30, -34, 3], [4, -74, 2.4], [30, -50, 2]]);
    },
    foam(q, y, w, l) {
      if (l < 0.72) { E(q, 0, y, w * 0.86, w * 0.17, '#FFE3E8'); return; }
      const p = new Path2D(); for (const [x, v, r] of [[-26, -4, 17], [26, -4, 17], [-12, -20, 18], [13, -21, 18], [0, -34, 17], [0, -4, 24]]) { p.moveTo(x + r, y - 6 + v); p.arc(x, y - 6 + v, r, 0, TAU); }
      blob(q, p, G(q, -10, y - 56, 10, y + 14, '#FFF3F5', '#FFD6DF', '#FAB6C6'), '#EBA3B4', 3.4);
      inside(q, p, () => { q.lineCap = 'round'; P(q, `M-32 ${y - 16} q6 -10 16 -8 M-6 ${y - 44} q8 -10 18 -3 M12 ${y - 12} q8 -8 18 -3`, null, 'rgba(255,255,255,.9)', 4.4); });
    },
  }),
  moon: (c, L) => glass(c, L, {
    edge: '#C99A66', liq: ['#FFF3DA', '#FFE7BE', '#F8D398'], top: '#FFF8E8',
    fill(q) { P(q, 'M-60 -88 C-46 -84 -40 -76 -34 -78 C-28 -80 -26 -60 -22 -60 C-17 -60 -20 -80 -10 -78 C-2 -76 -6 -40 1 -40 C8 -40 4 -72 12 -76 C20 -80 24 -56 29 -57 C34 -58 32 -82 60 -86 V-94 C30 -84 0 -92 -60 -100Z', G(q, 0, -96, 0, -40, '#FFCB58', '#F2A22E')); P(q, 'M1 -60 V-48', null, 'rgba(255,255,255,.75)', 3); E(q, 12, -28, 22, 10, 'rgba(255,255,255,.35)'); },
    foam(q, y, w, l) {
      if (l < 0.72) { E(q, 0, y, w * 0.86, w * 0.17, '#FFFDF6'); return; }
      const p = new Path2D(); for (const [x, v, r] of [[-28, 0, 13], [28, 0, 13], [-12, -8, 15], [13, -8, 15], [0, 0, 20]]) { p.moveTo(x + r, y - 4 + v); p.arc(x, y - 4 + v, r, 0, TAU); }
      blob(q, p, G(q, 0, y - 26, 0, y + 14, '#FFFFFF', '#FFF9EC', '#F0DDBE'), '#DEC49C', 3.2);
      at(q, 4, y - 24, 1, 0.34, () => { const m = P(q, 'M8 -27 C-16 -27 -26 -10 -23 6 C-20 22 -2 30 16 23 C4 20 -4 8 -3 -4 C-2 -14 2 -22 8 -27Z', G(q, -20, -26, 10, 26, '#FFF0A6', '#FFD75E', '#F2AE38'), '#D9982F', 2.2); inside(q, m, () => P(q, 'M-15 -8 Q-14 -18 -4 -23', null, 'rgba(255,255,255,.9)', 4)); });
    },
  }),
  cocoa(c, L) {
    E(c, 4, 0, 50, 6, 'rgba(110,60,100,.16)');
    c.lineCap = 'round';
    P(c, 'M44 -76 C78 -84 86 -58 74 -42 C66 -30 52 -26 38 -28', null, '#CDA26E', 19); P(c, 'M44 -76 C78 -84 86 -58 74 -42 C66 -30 52 -26 38 -28', null, G(c, 40, -80, 80, -26, '#FFF0D6', '#F4D8AE', '#E3BC88'), 15);
    P(c, 'M-54 -92 C-54 -46 -42 -14 -30 -7 C-16 1 20 1 34 -7 C46 -14 56 -46 56 -92Z', G(c, -54, 0, 56, 0, '#FFF7E8', '#FBE6C6', '#E6C194'), '#CDA26E', 2.2);
    P(c, 'M-32 -9 C-18 3 22 3 36 -9 C28 -4 -24 -4 -32 -9Z', '#D9AF7C');
    E(c, 1, -92, 55, 19, G(c, 0, -112, 0, -72, '#F0D3A6', '#FFF7E8'), '#CDA26E', 2);
    const y = -89 + 11 * (1 - L), r = 47 - 8 * (1 - L);
    const pool = new Path2D(); pool.ellipse(1, -90, 48, 15, 0, 0, TAU); P(c, pool, '#C79A68');
    inside(c, pool, () => { if (L > 0.02) { E(c, 1, y, r, r * 0.3, G(c, 0, y - 14, 0, y + 14, '#6E3F2C', '#8A5239', '#A46A48')); P(c, `M-32 ${y + 2} Q-10 ${y + 12} 18 ${y + 9}`, null, 'rgba(255,214,170,.4)', 3); } else E(c, 1, -78, 34, 7, '#9A6140'); });
    if (L > 0.45) { c.save(); const k = new Path2D('M-80 -190 H80 V-88 C40 -66 -40 -66 -80 -88Z'); c.clip(k); catHead(c, 4, y - 10, 0.66, ['#FFFFFF', '#FFFAF4', '#F0DDD2'], '#D8BFB0', '#FFC0BE', 'smile', { fy: -2 }); c.restore(); }
    at(c, 1, -44, 0.92, 0, () => { P(c, 'M-20 -2 C-22 -12 -20 -20 -17 -23 L-8 -16 Q0 -18 8 -16 L17 -23 C20 -20 22 -12 20 -2 C22 12 12 16 0 16 C-12 16 -22 12 -20 -2Z', '#DDAE76'); for (const d of [-1, 1]) P(c, `M${d * 27} -4 l${d * 11} -3 M${d * 27} 3 l${d * 11} 2`, null, '#DDAE76', 3.2); });
    P(c, 'M-44 -70 Q-42 -44 -33 -26', null, 'rgba(255,255,255,.85)', 5);
  },
};

// ── เมนูของร้านอื่น (ลานปิกนิก) ลงทะเบียนเข้ามาใช้เครื่องมือชุดเดียวกัน ──────────
const PLATE = {};
export function addDishes(o) { Object.assign(SNACK, o.food); Object.assign(DRINK, o.drink); Object.assign(PLATE, o.plate); Object.assign(SMEAR, o.smear); Object.assign(STRAW, o.straw); }

// ── รวมเป็นภาพเดียว ─────────────────────────────────────────────
const isDrink = (id) => catOf(id)?.id === 'drink';
/** รอยกัด: ขอบหยักกินเข้ามาจากฝั่งขวา (ฝั่งน้อง) ตามที่กินไป e 0..1 */
function biteClip(e) {
  const p = new Path2D(), x = 104 - 200 * e;
  p.moveTo(-130, -200); p.lineTo(x, -200);
  for (let y = -200, i = 0; y < 12; y += 26, i++) p.quadraticCurveTo(x - 24 - 5 * Math.sin(i * 2.1), y + 13, x + 3 * Math.sin(i * 1.7), y + 26);
  p.lineTo(-130, 12); p.closePath();
  return p;
}
function paint(c, id, e, bare) {
  c.lineJoin = c.lineCap = 'round';
  if (isDrink(id)) { const L = Math.max(0, 1 - e); if (id === 'cocoa') DRINK.cocoa(c, L); else { DRINK[id](c, L); } return; }
  if (!bare) {
    if (id === 'curry') bowl(c); else (PLATE[id] || plate)(c);
    if (e > 0) SMEAR[id]?.(c);
  }
  if (e >= 1) return;
  c.save();
  if (e > 0) c.clip(biteClip(e));
  (MAIN[id] || SNACK[id])(c);
  c.restore();
}
/** หลอดวาดแยก (อยู่หลังขอบแก้วด้านหน้า แต่ขยับตอนน้องดูด) — คืน false = เมนูนี้ไม่มีหลอด */
const STRAW = { strawmilk: '#FF9DB8', soda: '#FFD65C', peach: '#FFB46E', moon: '#C9A2F0' };
addDishes(dishes());   // เมนูชุดที่สอง 15 อย่าง (food-art2.js)

/** ขั้นของการพร่อง: จาน = ทีละคำ · แก้ว = ทีละ 1/12 (ลดนุ่ม) — ภาพที่อบไว้จึงมีไม่กี่แบบต่อเมนู */
export function stage(id, e) {
  const n = isDrink(id) ? 12 : catOf(id)?.bites || 5;
  return e >= 1 ? 1 : Math.floor(e * n + 1e-6) / n;
}
const BX = -112, BY = -176, BW = 224, BH = 192, cache = new Map();
function sprite(id, st, px, bare) {
  const key = (bare ? '-' : '') + id + st + '@' + px;
  let cv = cache.get(key);
  if (!cv) {
    cv = document.createElement('canvas'); cv.width = Math.ceil(BW * px); cv.height = Math.ceil(BH * px);
    const c = cv.getContext('2d'); c.scale(px, px); c.translate(-BX, -BY);
    if (STRAW[id]) straw(c, Math.max(0.05, 1 - st), STRAW[id]);
    paint(c, id, st, bare);
    if (cache.size > 160) cache.clear();
    cache.set(key, cv);
  }
  return cv;
}
/**
 * วาดเมนูลงผ้าใบ: ก้นจานที่ 0,0 · e = กินไปแล้ว 0..1 · ใช้ภาพอบตามสเกลจริงของผ้าใบ (คมทุกขนาด)
 * เรียกหลัง c.scale(...) แล้ว — กว้าง 200 หน่วย · bare = เฉพาะของกิน ไม่มีจาน (หุ่นปิกนิกเททิ้ง)
 */
export function drawDish(c, id, e = 0, bare = false) {
  const m = c.getTransform(), k = Math.hypot(m.a, m.b), px = k > 1.2 ? Math.ceil(k * 2) / 2 : k > 0.6 ? 1.2 : 0.6;
  c.imageSmoothingQuality = 'high';
  c.drawImage(sprite(id, stage(id, e), px, bare), BX, BY, BW, BH);
}
/** ภาพสำหรับแท็บเล็ต (canvas ใหม่ กว้าง w พิกเซลจอ · คมตามจอ) */
export function dishCanvas(id, w) {
  const d = Math.min(3, window.devicePixelRatio || 1), cv = document.createElement('canvas'), s = (w * d) / BW;
  cv.width = Math.round(BW * s); cv.height = Math.round(BH * s);
  const c = cv.getContext('2d'); c.scale(s, s); c.translate(-BX, -BY);
  if (STRAW[id]) straw(c, 1, STRAW[id]);
  paint(c, id, 0);
  return cv;
}
