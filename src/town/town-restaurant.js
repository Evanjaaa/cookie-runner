// src/town/town-restaurant.js
// ─────────────────────────────────────────────────────────────
// ร้านอาหารเหมียว (ผู้ใช้ 22 ธ.ค. 2026 ตามภาพตัวอย่าง "ร้านอาหารและเบเกอรีแมวสุดอบอุ่น")
//   แทนเบเกอรีหลังเดิม (town-bakery.js) — บ้านนิทานสองชั้น หลังคากระเบื้องเกล็ด น้องส้มเกาะป้าย ประตูมิ้นต์บานคู่เปิดได้
//   ตู้โชว์ซ้าย = ของกินเล่น + อาหารแมวเด็กที่ขายในร้าน · ตู้โชว์ขวา = อาหาร + เครื่องดื่ม (ภาพเดียวกับเมนูลานอาหาร cafe/food-art.js)
// ไม่มีเส้นขอบตัด ใช้แสงเงาไล่สีกับขอบนูน · พิกัดในไฟล์นี้: 0,0 = กลางธรณีประตู y ติดลบ = ขึ้น (1 หน่วย = 1 หน่วยโลก)
//   ภาพนิ่งทั้งหลังถูกแคชโดย world.js · ของที่ขยับ (บานประตู ควัน ป้าย) อยู่ใน drawRestaurantLive
// ขนาดส่วนต่าง ๆ ที่ฉากอื่นต้องใช้ร่วม (ที่ยืนบนหลังคา ไฟกลางคืน) อยู่ใน RESTO ของ layout.js
// ─────────────────────────────────────────────────────────────
import { GY, RESTO } from './layout.js';
import { cached } from './world.js';
import { TAU, G, P, E, R, inside, paw } from './cafe/parts.js';
import { drawDish } from './cafe/food-art.js';

const rnd = (i) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5; return v - Math.floor(v); };
const EAVE = -RESTO.eave, DW = RESTO.doorW, DH = RESTO.doorH;
const TILE = [['#FFC2A2', '#F28E76', '#D66A5E'], ['#FFB598', '#EA8270', '#CC6159'], ['#FFCBAA', '#F69A7E', '#DC7264'], ['#FFBCA6', '#EE8A7A', '#D0655F']];

// ── วัสดุ ──────────────────────────────────────────────────────
/** กระเบื้องเกล็ดเต็มรูปทรง d (แถวบนทับแถวล่าง) */
function tiles(c, d, x0, x1, y0, y1, tw = 15.5, th = 11) {
  const p = new Path2D(d);
  inside(c, p, () => {
    R(c, x0, y0, x1 - x0, y1 - y0, 0, '#C35E58');
    const n = Math.ceil((y1 - y0) / th);
    for (let r = n; r >= 0; r--) {
      const y = y0 + r * th - 3;
      for (let k = -1, x = x0 - (r % 2) * tw / 2; x < x1 + tw; x += tw, k++) {
        const q = TILE[Math.floor(rnd(r * 37 + k * 7) * 4)];
        c.fillStyle = 'rgba(120,42,62,.34)'; c.beginPath(); c.roundRect(x + 0.6, y, tw - 0.6, th + 6, [0, 0, 8, 8]); c.fill();
        c.fillStyle = G(c, 0, y, 0, y + th + 4.4, q[2], [0.42, q[1]], q[0]); c.beginPath(); c.roundRect(x + 0.7, y - 1, tw - 1.4, th + 5, [0, 0, 7.4, 7.4]); c.fill();
        c.strokeStyle = 'rgba(255,238,214,.5)'; c.lineWidth = 0.9; c.beginPath(); c.arc(x + tw / 2, y + th - 3.2, tw / 2 - 2, 0.35, Math.PI - 0.35); c.stroke();
      }
    }
    // แสงแดดมุมขวาบน · เงาใต้สันหลังคา
    c.fillStyle = G(c, 0, y0, 0, y1, 'rgba(255,236,196,.34)', [0.4, 'rgba(255,236,196,0)'], 'rgba(110,40,84,.2)'); c.fillRect(x0, y0, x1 - x0, y1 - y0);
  });
}
/**
 * แผ่นครอบสันหลังคาตามเส้นโค้ง q = [จุดเริ่ม, จุดดึง, จุดจบ, จุดดึง, จุดจบ, …]
 * แผ่นกว้าง ปลายเหลี่ยมมน เว้นช่องเห็นคิ้วรองข้างใต้ (ผู้ใช้ 22 ธ.ค.: แผ่นกลมถี่ติดกันดูเหมือนหนอน)
 */
function caps(c, q, h = 10, step = 28) {
  const pts = [], len = [0];
  for (let k = 0; k + 2 < q.length; k += 2) for (let i = k ? 1 : 0; i <= 32; i++) { const t = i / 32, a = (1 - t) ** 2, b = 2 * t * (1 - t), e = t * t; pts.push([0, 1].map((m) => a * q[k][m] + b * q[k + 1][m] + e * q[k + 2][m])); }
  for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = len[len.length - 1];
  const at = (d, o) => {   // ระยะ d ตามเส้น · o = ห่างจากเส้น (ลบ = ด้านบน)
    let i = 1; while (i < pts.length - 1 && len[i] < d) i++;
    const u = (d - len[i - 1]) / (len[i] - len[i - 1] || 1), p0 = pts[i - 1], p1 = pts[i], tx = p1[0] - p0[0], ty = p1[1] - p0[1], m = Math.hypot(tx, ty) || 1, f = tx < 0 ? 1 : -1;
    return [p0[0] + tx * u + (f * ty / m) * o, p0[1] + ty * u - (f * tx / m) * o];
  };
  const strip = (d0, d1, a, b, r) => {   // แถบโค้งตามเส้น มุมมน r
    const p = new Path2D(), n = 10, L2 = (x, y) => p.lineTo(...at(x, y)), Q = (x, y, x1, y1) => p.quadraticCurveTo(...at(x, y), ...at(x1, y1));
    p.moveTo(...at(d0 + r, a)); for (let i = 1; i <= n; i++) L2(d0 + r + (d1 - d0 - 2 * r) * i / n, a); Q(d1, a, d1, a + r); L2(d1, b - r); Q(d1, b, d1 - r, b);
    for (let i = 1; i <= n; i++) L2(d1 - r - (d1 - d0 - 2 * r) * i / n, b); Q(d0, b, d0, b - r); L2(d0, a + r); Q(d0, a, d0 + r, a); p.closePath(); return p;
  };
  const across = (d, ...q2) => G(c, ...at(d, -h / 2), ...at(d, h / 2), ...q2), n = Math.max(1, Math.round(L / step)), w = L / n, gap = Math.min(3.6, w * 0.17);
  c.fillStyle = 'rgba(120,42,62,.2)'; c.fill(strip(h * 0.85, L - h * 0.4, 0, h * 0.5 + 2.6, 1));
  for (let i = 0; i < n; i++) { c.fillStyle = across((i + 0.5) * w, BASE[0], BASE[1]); c.fill(strip(i ? i * w - 0.4 : gap, i < n - 1 ? (i + 1) * w : L - gap, -h * 0.34, h * 0.4, 0.5)); }
  for (let i = 0; i < n; i++) {
    const a = i * w + gap / 2, b = (i + 1) * w - gap / 2;
    c.fillStyle = across((a + b) / 2, '#FFD5BA', [0.4, '#F6A086'], '#D37268'); c.fill(strip(a, b, -h / 2, h / 2, Math.min(2.6, h * 0.27)));
    c.fillStyle = 'rgba(255,250,238,.5)'; c.fill(strip(a + 2.6, b - 2.6, -h * 0.33, -h * 0.2, h * 0.06));
  }
}
const BASE = ['#FFE7C8', '#D9A377'];   // คิ้วรองใต้แผ่นครอบ (สีไม้อ่อนเดียวกับชายคา)
/** ปลายสันหลังคา: ลูกกลมปิดปลาย */
function knob(c, x, y, r = 6.5) { E(c, x, y + 1, r + 0.6, r + 0.4, 'rgba(120,42,62,.28)'); E(c, x, y, r, r, (() => { const g = c.createRadialGradient(x + r * 0.25, y - r * 0.4, r * 0.1, x, y, r); g.addColorStop(0, '#FFE6CF'); g.addColorStop(0.5, '#F8A58A'); g.addColorStop(1, '#D26E63'); return g; })()); E(c, x + r * 0.2, y - r * 0.46, r * 0.36, r * 0.18, 'rgba(255,255,248,.75)'); }
const WOODS = ['#EDBE8C', '#CF9364', '#A86C4B'];
/** คานไม้ (ตั้ง/นอน) */
function beam(c, x, y, w, h, r = 2) {
  const up = h > w;
  R(c, x, y, w, h, r, up ? G(c, x, 0, x + w, 0, WOODS[1], [0.3, WOODS[0]], WOODS[2]) : G(c, 0, y, 0, y + h, WOODS[0], [0.45, WOODS[1]], WOODS[2]));
  c.strokeStyle = 'rgba(120,68,44,.26)'; c.lineWidth = 0.7; c.beginPath();
  if (up) { c.moveTo(x + w * 0.62, y + 4); c.lineTo(x + w * 0.62, y + h * 0.42); c.moveTo(x + w * 0.4, y + h * 0.55); c.lineTo(x + w * 0.4, y + h - 5); }
  else { c.moveTo(x + 6, y + h * 0.62); c.lineTo(x + w * 0.4, y + h * 0.62); c.moveTo(x + w * 0.58, y + h * 0.5); c.lineTo(x + w - 8, y + h * 0.5); }
  c.stroke();
}
/** คานเฉียงจาก a ไป b */
function brace(c, x0, y0, x1, y1, w = 6) { c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); beam(c, 0, -w / 2, Math.hypot(x1 - x0, y1 - y0), w, 2); c.restore(); }
/** ผนังปูนครีม + เงาชายคาด้านบน */
function plaster(c, x, y, w, h) {
  R(c, x, y, w, h, 2, G(c, 0, y, 0, y + h, '#FFF3DC', [0.5, '#FFF7E6'], '#FBE3C6'));
  for (let i = 0; i < w * h / 620; i++) E(c, x + 4 + rnd(i + x) * (w - 8), y + 6 + rnd(i * 3 + y) * (h - 10), 3.4 + rnd(i) * 4, 1.1, i % 2 ? 'rgba(255,255,255,.4)' : 'rgba(232,192,152,.13)');
  R(c, x, y, w, Math.min(20, h * 0.4), 0, G(c, 0, y, 0, y + Math.min(20, h * 0.4), 'rgba(136,78,96,.34)', 'rgba(136,78,96,0)'));
}
/** ฐานหินก้อนมน */
/** เสาจากความสูง y ลงถึงพื้น ปลายล่างเรียบ มีฐานไม้เตี้ย */
function post(c, x, y, w) {
  c.save(); c.beginPath(); c.rect(x - 4, y - 4, w + 8, 4 - y); c.clip(); beam(c, x, y, w, 6 - y);
  R(c, x - 1.6, -9, w + 3.2, 14, 2, G(c, x - 1.6, 0, x + w + 1.6, 0, '#D99F6C', [0.32, '#F0C28F'], '#A9694A')); R(c, x - 1.6, -9, w + 3.2, 2, 1, 'rgba(255,240,210,.55)'); c.restore();
}
function stones(c, x, y, w, h) {
  R(c, x, y, w, h, 3, G(c, 0, y, 0, y + h, '#B79FA6', '#8E7787'));
  const p = new Path2D(); p.rect(x, y, w, h);
  inside(c, p, () => {
    for (let r = 0, yy = y + 1; yy < y + h; r++, yy += 10.4) for (let xx = x - 6 - (r % 2) * 8, k = 0; xx < x + w; k++) {
      const ww = 15 + rnd(k * 5 + r * 11 + x) * 12, q = [['#F1E2DE', '#D3BDC0'], ['#E8D6DC', '#C6AFBA'], ['#F6E6D9', '#DBC2B6']][Math.floor(rnd(k + r * 3 + x) * 3)];
      R(c, xx + 0.7, yy, ww - 1.4, 9.3, 4, G(c, 0, yy, 0, yy + 9.3, q[0], q[1])); E(c, xx + ww * 0.4, yy + 2.2, ww * 0.24, 0.9, 'rgba(255,255,255,.55)'); xx += ww;
    }
  });
  R(c, x, y - 3.4, w, 6, 2.2, G(c, 0, y - 3.4, 0, y + 2.6, '#FFEAD0', '#DDB192'));
}
function leafBall(c, x, y, rx, ry, seed = 0) {
  E(c, x, y, rx * 0.94, ry * 0.94, G(c, 0, y - ry, 0, y + ry, '#8CCB90', '#4F9A76'));
  for (let i = 0; i < 15; i++) {   // ใบทึบเป็นใบ ๆ ชี้ออกนอก (วงนอกก่อน แล้วทับด้วยวงใน)
    const out = i < 9, a = (out ? i / 9 : i / 6) * TAU + rnd(i + seed) * 0.5, k = out ? 0.8 : 0.36, up = Math.sin(a) < 0.1;
    c.save(); c.translate(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k); c.rotate(a); P(c, 'M-3.4 0 Q0 -3.2 4.6 0 Q0 3.2 -3.4 0Z', out ? (up ? '#8FCF94' : '#5AA37C') : (up ? '#B9E5AC' : '#7FC08C')); c.restore();
  }
}
function bloom(c, x, y, r, col = '#FFB6CB', core = '#FFE08A') {
  for (let j = 0; j < 5; j++) { const a = j * TAU / 5 - Math.PI / 2; E(c, x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.58, r * 0.5, j % 2 ? col : '#FFE3EA', a); }
  E(c, x, y, r * 0.34, r * 0.34, core);
}
function lantern(c, x, y, d = 1) {
  c.save(); c.translate(x, y); c.scale(d, 1); c.lineCap = 'round';
  R(c, -11, -18, 3.8, 21, 1.9, G(c, -11, 0, -7.2, 0, '#C08A62', '#83523F')); P(c, 'M-9 -5 Q-7 -8 -4.4 -14.6', null, '#8E5A45', 1.7); P(c, 'M-9 -14 Q-3 -19.6 1.4 -16.4 V-13', null, '#9C664C', 2.3);
  E(c, 1.4, -12.4, 1.5, 1.5, '#D9A471'); P(c, 'M-4.8 -5.6 Q-3.4 -10.6 1.4 -11.6 Q6.2 -10.6 7.6 -5.6Z', G(c, 0, -11, 0, -6, '#D79C6E', '#94604B')); R(c, -3.6, -6.2, 10, 12, 2.4, '#94604B'); R(c, -2.2, -4.8, 7.2, 9.4, 1.8, G(c, 0, -5, 0, 5, '#FFF9D2', '#FFCB70')); R(c, -4.2, 4.6, 11.2, 2.8, 1.4, G(c, 0, 4.6, 0, 7.4, '#C98E63', '#8E5A45'));
  E(c, 1.4, -0.4, 1.7, 2.8, '#FFFFF0'); c.restore();
}

// ── อาหารแมวเด็ก (ของที่ขายในร้าน) ─────────────────────────────
function kittenFood(c, kind, x, y) {
  c.save(); c.translate(x, y);
  E(c, 0, 0.4, 12, 1.8, 'rgba(110,60,60,.28)');
  if (kind === 'bowl') {
    P(c, 'M-10 -8 Q0 -19 10 -8Z', '#B87643');
    for (let i = 0; i < 14; i++) { const a = rnd(i + 3) * 2 - 1; E(c, a * 8, -8.6 - rnd(i * 5) * (1 - Math.abs(a)) * 5.4, 2, 1.6, ['#E3A868', '#C98650', '#F0C48A'][i % 3], a); }
    P(c, 'M-12 -8.6 H12 L9.4 0 H-9.4Z', G(c, 0, -9, 0, 0, '#FFC7D6', '#F08BA8')); R(c, -12.6, -9.8, 25.2, 2.8, 1.4, '#FFE1EA'); paw(c, 0, -4.6, 0.32, '#FFF6EE');
  } else if (kind === 'fish') {
    E(c, 0, -1.6, 13, 2.6, G(c, 0, -4, 0, 1, '#FFFFFF', '#E5D3E0')); P(c, 'M-11 -6 Q-4 -13 5 -6.6 L10.6 -11 Q9.4 -6 11 -1.8 L5 -5 Q-4 -0.6 -11 -6Z', G(c, 0, -12, 0, -1, '#8FB4D2', [0.5, '#BFD8E6'], '#FFF7F0'));
    for (const i of [0, 1, 2]) P(c, `M${-3 + i * 2.8} -9.4 q1 1.6 0 2.8`, null, 'rgba(76,108,146,.6)', 0.8); E(c, -7.4, -6.8, 0.9, 0.9, '#4A4060'); E(c, 8, -1.8, 2.6, 1, '#8ACB8C', -0.3);
  } else if (kind === 'salmon') {
    E(c, 0, -1.8, 14, 3, G(c, 0, -5, 0, 1.2, '#FFFFFF', '#E5D3E0')); E(c, 0, -2.3, 11, 1.9, 'rgba(214,176,196,.4)'); P(c, 'M-12.4 -3 Q-13 -8.4 -8.6 -8 Q-5.6 -5.4 -8 -2.4Z', '#8ACB8C');
    for (const [dx, dy, k] of [[3.4, -4.4, 0.94], [-1.8, -1.6, 1]]) {   // ชิ้นแซลมอนหนา ลายไขมันขาวโค้ง
      c.save(); c.translate(dx, dy); c.scale(k, k); const p = new Path2D('M-9 -0.6 Q-10.4 -7.4 -4.6 -9.8 Q2.6 -12 8 -7.4 Q10.4 -4.6 8.6 -0.6 Q0 1.2 -9 -0.6Z');
      c.fillStyle = 'rgba(150,60,50,.22)'; c.save(); c.translate(0.5, 0.9); c.fill(p); c.restore(); c.fillStyle = G(c, 0, -11, 0, 1, '#FFB48C', [0.5, '#FF8F6B'], '#EE6F58'); c.fill(p);
      inside(c, p, () => { for (const i of [-1, 0, 1, 2]) P(c, `M${i * 4.6 - 4.4} 1 Q${i * 4.6 - 0.4} -5 ${i * 4.6 - 3.4} -12`, null, 'rgba(255,238,224,.88)', 1.15); P(c, 'M-9 -1 Q0 0.8 8.8 -1 V2 H-9Z', 'rgba(214,196,206,.85)'); }); c.restore();
    }
    E(c, 10, -4.4, 3.2, 3.2, '#FFD75E'); E(c, 10, -4.4, 2.4, 2.4, '#FFF3B4'); for (let i = 0; i < 3; i++) { const a = i * TAU / 6; P(c, `M${10 - Math.cos(a) * 2.2} ${-4.4 - Math.sin(a) * 2.2} L${10 + Math.cos(a) * 2.2} ${-4.4 + Math.sin(a) * 2.2}`, null, '#FFD75E', 0.5); }
  } else if (kind === 'cubes') {
    for (const [dx, dy, a] of [[-6.4, -10, -0.2], [6.2, -10.2, 0.24], [0, -10.6, 0.05], [-3.4, -14, 0.16], [3.6, -14.2, -0.18]]) { c.save(); c.translate(dx, dy); c.rotate(a); R(c, -3.6, -3, 7.2, 6, 1.6, G(c, 0, -3, 0, 3, '#FFB48C', '#F07C60')); for (const i of [-1, 1]) P(c, `M${i * 1.6 - 0.6} 2.4 Q${i * 1.6 + 0.6} 0 ${i * 1.6 - 0.2} -2.4`, null, 'rgba(255,238,224,.9)', 0.8); c.restore(); }
    P(c, 'M-1.4 -16.4 Q-1 -20 3 -20.6 Q3 -17 -1.4 -16.4Z', '#8ACB8C');
    P(c, 'M-12 -8.6 H12 L9.4 0 H-9.4Z', G(c, 0, -9, 0, 0, '#BDEBD8', '#7CC7AE')); R(c, -12.6, -9.8, 25.2, 2.8, 1.4, '#E2F8EE'); paw(c, 0, -4.6, 0.32, '#FFFDF2');
  } else {
    const q = kind === 'violet' ? ['#E9DEFF', '#B99CF0'] : ['#FFE0EA', '#FF9DBE'];
    P(c, 'M-9 -23 Q0 -25 9 -23 L10.4 -1 Q0 1 -10.4 -1Z', G(c, -10, 0, 10, 0, q[1], [0.32, q[0]], q[1])); P(c, 'M-9 -23 Q0 -25 9 -23 L9.2 -20.4 Q0 -22 -9.2 -20.4Z', '#FFFDF6');
    E(c, 0, -10.6, 6.8, 6.6, '#FFFBF2'); P(c, 'M-4.6 -11.6 L-4 -16 L-1 -13.6 H1 L4 -16 L4.6 -11.6 Q4.4 -7.4 0 -7.2 Q-4.4 -7.4 -4.6 -11.6Z', '#F7B77C');
    for (const d of [-1, 1]) E(c, d * 1.8, -11, 0.55, 0.7, '#5B3B3B'); E(c, 0, -9.8, 0.7, 0.5, '#E0637E'); for (const i of [-1, 0, 1]) E(c, i * 4, -3.4, 1.4, 1.1, '#D99350');
  }
  c.restore();
}

// ── ชิ้นส่วนอาคาร ──────────────────────────────────────────────
/** ตู้โชว์กระจกสองชั้น x,y = มุมซ้ายบน · rows = [[วาดชิ้นแถวบน…],[แถวล่าง…]] */
function showcase(c, x, y, w, h, rows) {
  const r = 22;
  R(c, x - 6, y + h + 4, w + 12, 11, [0, 0, 6, 6], G(c, 0, y + h + 8, 0, y + h + 15, 'rgba(96,44,66,.26)', 'rgba(96,44,66,.02)'));
  R(c, x - 6, y - 7, w + 12, h + 12, [r + 6, r + 6, 5, 5], G(c, 0, y - 7, 0, y + h + 5, '#FFE3B4', [0.5, '#EDB981'], '#C98A5E')); R(c, x - 2.4, y - 3, w + 4.8, h + 5, [r + 2, r + 2, 3, 3], '#A9694D');
  const p = new Path2D(); p.roundRect(x, y, w, h, [r, r, 2, 2]);
  inside(c, p, () => {
    R(c, x, y, w, h, 0, G(c, 0, y, 0, y + h, '#8A4F52', [0.5, '#B9735F'], '#9A5B55'));
    // แผ่นหลังตู้ลายกระดาษหัวใจจาง ๆ + ไฟส่องจากด้านบน
    for (let i = 0; i < 26; i++) E(c, x + 6 + (i % 9) * (w / 8.5), y + 12 + Math.floor(i / 9) * 26, 1.5, 1.5, 'rgba(255,214,170,.16)');
    for (let i = 0; i < 3; i++) { const lx = x + w * (i + 0.5) / 3, g = c.createRadialGradient(lx, y + 2, 1, lx, y + 14, 44); g.addColorStop(0, 'rgba(255,236,176,.85)'); g.addColorStop(1, 'rgba(255,214,150,0)'); c.fillStyle = g; c.fillRect(x, y, w, h); }
    const ys = [y + h * 0.5, y + h - 4];
    rows.forEach((row, i) => {
      R(c, x, ys[i] - 1.2, w, 6, 0, G(c, 0, ys[i] - 1.2, 0, ys[i] + 4.8, '#FFE9C4', [0.4, '#EDBC86'], '#BE7F58')); R(c, x, ys[i] + 4.8, w, 7, 0, G(c, 0, ys[i] + 4.8, 0, ys[i] + 11.8, 'rgba(80,30,44,.34)', 'rgba(80,30,44,0)'));
      row.forEach((f, k) => f(x + w * (k + 0.5) / row.length, ys[i] + 0.4));
    });
    // แสงสะท้อนกระจก
    c.fillStyle = 'rgba(255,255,255,.17)'; for (const [k, ww] of [[0.1, 13], [0.22, 5], [0.74, 9]]) { c.beginPath(); c.moveTo(x + w * k + 26, y); c.lineTo(x + w * k + 26 + ww, y); c.lineTo(x + w * k + ww - 14, y + h); c.lineTo(x + w * k - 14, y + h); c.fill(); }
    R(c, x, y, w, h, 0, G(c, 0, y, 0, y + h, 'rgba(255,240,214,.16)', 'rgba(176,196,240,.16)'));
  });
  // ขอบหน้าต่างล่างยื่น
  R(c, x - 8, y + h + 2, w + 16, 7, 3, G(c, 0, y + h + 2, 0, y + h + 9, '#FFE9C6', [0.45, '#EBB680'], '#B87A56'));
}
const dish = (c, id, s) => (x, y) => { c.save(); c.translate(x, y); c.scale(s, s); drawDish(c, id, 0); c.restore(); };
/** หน้าต่างชั้นบน บานเกล็ดมิ้นต์ + กระถางดอกไม้ */
function upperWindow(c, x, y) {
  c.save(); c.translate(x, y);
  for (const d of [-1, 1]) {
    c.save(); c.scale(d, 1); P(c, 'M17 -33 L31 -37 V10 L17 6Z', G(c, 17, 0, 31, 0, '#8FCFB4', '#6DB39B'));
    for (let i = 0; i < 7; i++) P(c, `M19.4 ${-29 + i * 4.8} L29 ${-31.6 + i * 5.4} v2.3 L19.4 ${-26.9 + i * 4.8}Z`, i % 2 ? '#B9E6CF' : '#A5DBC2'); c.restore();
  }
  R(c, -18, -40, 36, 48, [18, 18, 2, 2], G(c, 0, -40, 0, 8, '#FFE6BC', '#D39A6A')); const p = new Path2D(); p.roundRect(-14, -36, 28, 42, [14, 14, 1, 1]);
  inside(c, p, () => {
    R(c, -14, -36, 28, 42, 0, G(c, 0, -36, 0, 6, '#CDEBFA', [0.6, '#A9D5F2'], '#FFE7BE'));
    P(c, 'M-14 -36 H-3 Q-6 -16 -14 -10Z M14 -36 H3 Q6 -16 14 -10Z', 'rgba(255,240,226,.86)'); P(c, 'M4 -36 L-10 6 H-4 L10 -36Z', 'rgba(255,255,255,.3)');
  });
  R(c, -1.3, -36, 2.6, 42, 1, '#E7B884'); R(c, -14, -16, 28, 2.6, 1, '#E7B884');
  for (let i = -3; i <= 3; i++) leafBall(c, i * 6.6, 6 - (i % 2 ? 2 : 0), 6.4, 5.4, i + 9);
  for (let i = -2; i <= 2; i++) bloom(c, i * 8.4, 3 - (i % 2 ? 3.4 : 0), 4.6, i % 2 ? '#FFA3BE' : '#FFC1D2');
  P(c, 'M-25 8.4 H25 L22 18 H-22Z', G(c, 0, 8, 0, 18, '#E7AE7C', '#A96D4E')); R(c, -26.4, 7, 52.8, 4.4, 2, G(c, 0, 7, 0, 11.4, '#FFDDB0', '#D09467'));
  c.restore();
}
function chimney(c, x, y0, y1) {
  P(c, `M${x - 15} ${y0 + 10} H${x + 15} L${x + 19} ${y1} H${x - 19}Z`, G(c, x - 19, 0, x + 19, 0, '#B77B72', [0.4, '#E4AFA0'], '#A5686A'));
  const p = new Path2D(`M${x - 15} ${y0 + 10} H${x + 15} L${x + 19} ${y1} H${x - 19}Z`);
  inside(c, p, () => { for (let r = 0, y = y0 + 12; y < y1; r++, y += 8.6) for (let k = 0, bx = x - 24 - (r % 2) * 7; bx < x + 20; bx += 14, k++) R(c, bx + 0.7, y, 12.6, 7.2, 2.4, ['#F0BFAE', '#D9998E', '#E9AE9C', '#CE8D88'][Math.floor(rnd(r * 7 + k * 3) * 4)]); R(c, x - 20, y0, 40, y1 - y0, 0, G(c, x - 18, 0, x + 18, 0, 'rgba(98,44,82,.3)', [0.4, 'rgba(98,44,82,0)'], [0.62, 'rgba(255,240,214,.22)'], 'rgba(98,44,82,.14)')); R(c, x - 20, y0 + 10, 40, 14, 0, G(c, 0, y0 + 10, 0, y0 + 24, 'rgba(98,44,82,.34)', 'rgba(98,44,82,0)')); });
  R(c, x - 20, y0 + 1, 40, 11, 4.6, G(c, 0, y0 + 1, 0, y0 + 12, '#FFD5C0', '#C07F76')); R(c, x - 11, y0 - 7, 22, 10, 4, G(c, 0, y0 - 7, 0, y0 + 3, '#F2B39F', '#B4716C')); E(c, x, y0 - 6, 8, 2, '#6E3F4C');
}
/** น้องส้มเกาะขอบป้าย (หัว + สองอุ้งเท้า) */
function signCat(c) {
  c.save(); c.translate(0, -211); c.scale(0.85, 0.85);
  for (const d of [-1, 1]) {
    c.save(); c.scale(d, 1);
    P(c, 'M26 -36 Q36 -62 48 -66 Q56 -64 58 -22Z', G(c, 0, -66, 0, -22, '#F9BC74', '#EE9A56')); P(c, 'M35 -38 Q42 -55 48 -57 Q52 -52 52 -28Z', G(c, 0, -57, 0, -28, '#FFC5C6', '#F59AA8')); c.restore();
  }
  P(c, 'M-66 8 C-70 -26 -40 -48 0 -48 C40 -48 70 -26 66 8Z', (() => { const g = c.createRadialGradient(14, -34, 6, 0, -10, 78); g.addColorStop(0, '#FFD79A'); g.addColorStop(0.5, '#FBB868'); g.addColorStop(1, '#EE9350'); return g; })());
  for (const [x, w, h] of [[0, 4.4, 14], [-11, 3.6, 10], [11, 3.6, 10]]) P(c, `M${x - w} -47 Q${x} ${-47 + h * 2} ${x + w} -47Z`, 'rgba(224,120,62,.62)');
  for (const d of [-1, 1]) { c.save(); c.scale(d, 1); P(c, 'M65 -10 Q54 -12 48 -8 Q56 -5 66 -2Z M66 2 Q56 0 51 4 Q58 7 66 9Z', 'rgba(224,120,62,.5)'); E(c, 34, -5, 9, 5.2, 'rgba(250,128,138,.55)'); P(c, 'M15 -15 Q23.5 -25 32 -15', null, '#6B3A36', 3); P(c, 'M42 -9 L55 -12 M42 -3 L55 -2', null, 'rgba(122,70,58,.6)', 1.3); c.restore(); }
  E(c, 0, -2, 20, 11, '#FFF6E4'); P(c, 'M-4.4 -9.4 Q0 -11.6 4.4 -9.4 Q3.4 -5.4 0 -5 Q-3.4 -5.4 -4.4 -9.4Z', '#D8627A'); c.lineCap = 'round'; P(c, 'M0 -5 V-2.4 M-8 -3.4 Q-4.4 2.6 0 -2.4 Q4.4 2.6 8 -3.4', null, '#7A4038', 2);
  // โบว์ชมพู
  c.save(); c.translate(37, -45); c.rotate(0.3);
  for (const d of [-1, 1]) { c.save(); c.scale(d, 1); P(c, 'M1 -1 Q14 -16 19 -8 Q22 2 17 9 Q10 12 1 3Z', G(c, 0, -14, 0, 11, '#FFC9D8', [0.5, '#FA90AE'], '#DE6489')); P(c, 'M3 0 Q9 -4 14 -5 M3 2 Q9 3 13 5', null, 'rgba(190,66,108,.5)', 1.2); c.restore(); }
  E(c, 0, 1, 5, 5.6, G(c, 0, -5, 0, 7, '#FFD6E2', '#EE779C')); E(c, -1, -1.2, 1.8, 1.4, 'rgba(255,255,255,.8)'); c.restore();
  c.restore();
}
function sign(c, name) {
  const d = new Path2D('M-70 -17 Q-58 -24 -44 -24 H44 Q58 -24 70 -17 Q88 -17 88 -1 Q88 14 72 14 H50 Q43 26 26 26 H-26 Q-43 26 -50 14 H-72 Q-88 14 -88 -1 Q-88 -17 -70 -17Z');
  const edge = (col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(d); };
  c.save(); c.translate(0, -176); c.lineJoin = 'round';
  c.save(); c.translate(0, 3.4); edge('rgba(110,50,70,.26)', 9.5); c.restore();
  edge(G(c, 0, -29, 0, 31, '#FFE2AE', [0.5, '#E3A46B'], '#B4714C'), 9.5); c.fillStyle = G(c, 0, -24, 0, 26, '#FFFDF5', '#FFEDD0'); c.fill(d);
  inside(c, d, () => { edge('rgba(150,84,60,.28)', 2.4); edge('#F4B3AB', 8.2); edge(G(c, 0, -24, 0, 26, '#FFFDF5', '#FFEDD0'), 6); edge('rgba(150,84,60,.2)', 1.6); });
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 19px Mali, sans-serif'; c.fillStyle = '#8C4A3A'; c.fillText(name, 0, 0.6, 150);
  // ช้อน + ตะกร้อไขว้
  c.save(); c.translate(0, 16.4); c.scale(0.86, 0.86); c.lineCap = 'round';
  c.save(); c.rotate(-0.82); R(c, -1, -4, 2, 12, 1, '#C08256'); E(c, 0, -6.4, 3, 4, '#C98B5C'); c.restore();
  c.save(); c.rotate(0.82); R(c, -1, -2, 2, 10, 1, '#C08256'); for (const k of [3, 1.4]) P(c, `M0 -2 C${-k} -5 ${-k} -10 0 -10 C${k} -10 ${k} -5 0 -2`, null, '#C98B5C', 0.9); c.restore(); c.restore();
  // อุ้งเท้าน้องส้มเกาะขอบบน (อยู่บนกรอบไม้ ไม่ทับตัวหนังสือ)
  for (const q of [-1, 1]) { c.save(); c.translate(q * 46, -27); E(c, 0, 2.2, 11.6, 7.4, 'rgba(120,60,60,.24)'); E(c, 0, 0, 11, 7.8, G(c, 0, -8, 0, 8, '#FFFDF6', '#FBDDBB')); P(c, 'M-3.6 1.4 V5.4 M3.6 1.4 V5.4', null, 'rgba(206,132,86,.75)', 1.3); c.restore(); }
  c.restore();
}
/** กันสาดลายทางปลายหยัก กึ่งกลาง x กว้าง 2*hw */
function awning(c, x, y, hw, h, n) {
  const w = (hw * 2) / n;
  R(c, x - hw * 0.97, y + h - 8, hw * 1.94, 20, 0, G(c, 0, y + h - 2, 0, y + h + 12, 'rgba(110,50,80,.3)', [0.5, 'rgba(110,50,80,.11)'], 'rgba(110,50,80,0)'));
  for (let i = 0; i < n; i++) {
    const a = i * w - hw, inx = 0.9, x0 = x + a * inx, x1 = x + (a + w) * inx, X0 = x + a, X1 = x + a + w, pink = i % 2 === 0;
    P(c, `M${x0} ${y} L${x1 + 0.4} ${y} L${X1 + 0.4} ${y + h - 6} Q${(X0 + X1) / 2} ${y + h + 8} ${X0} ${y + h - 6}Z`, pink ? G(c, 0, y, 0, y + h, '#FFC4D2', [0.55, '#FF9CB6'], '#E87598') : G(c, 0, y, 0, y + h, '#FFFFFA', [0.6, '#FFF6E8'], '#F2D5C2'));
    P(c, `M${X0 + 2} ${y + h - 6} Q${(X0 + X1) / 2} ${y + h + 5} ${X1 - 2} ${y + h - 6}`, null, 'rgba(255,255,255,.6)', 1.1);
  }
  R(c, x - hw * 0.9 - 3, y - 4, hw * 1.8 + 6, 7, 3.4, G(c, 0, y - 4, 0, y + 3, '#FFE6BC', '#CF9264'));
}
/** ช่องประตู (ข้างในร้านอุ่น ๆ) — บานประตูวาดสดใน drawRestaurantLive */
const arch = (w, h, y = 0) => `M${-w} ${y} V${-h + w * 0.9} C${-w} ${-h + 6} ${-w * 0.62} ${-h} 0 ${-h} C${w * 0.62} ${-h} ${w} ${-h + 6} ${w} ${-h + w * 0.9} V${y}Z`;
function doorway(c) {
  P(c, arch(DW + 9, DH + 9), G(c, 0, -DH - 9, 0, 0, '#FFE8C0', [0.5, '#EDBB84'], '#C78A60')); P(c, arch(DW + 2.6, DH + 2.6), '#9C5E48');
  inside(c, new Path2D(arch(DW, DH)), () => {
    R(c, -DW, -DH, DW * 2, DH, 0, G(c, 0, -DH, 0, 0, '#B66F58', [0.5, '#E9A86F'], '#C67F5C'));
    const g = c.createRadialGradient(0, -84, 4, 0, -70, 66); g.addColorStop(0, 'rgba(255,240,184,.95)'); g.addColorStop(1, 'rgba(255,206,130,0)'); c.fillStyle = g; c.fillRect(-DW, -DH, DW * 2, DH);
    // เคาน์เตอร์ + ชั้นขวดโหล + โคมห้อยข้างใน
    R(c, -DW, -74, DW * 2, 3, 1, '#A86A4C'); for (let i = 0; i < 7; i++) R(c, -34 + i * 10.4, -84 + (i % 2) * 2, 7, 10 - (i % 2) * 2, 2, ['#FFC1CF', '#BFE3C4', '#FFE09A', '#D7C2F2'][i % 4]);
    R(c, -30, -42, 60, 30, 4, G(c, 0, -42, 0, -12, '#D9975F', '#A5664B')); R(c, -33, -46, 66, 6, 3, '#FFE0B0'); P(c, 'M-9 -46 Q0 -60 9 -46Z', G(c, 0, -58, 0, -46, '#FFFFFF', '#CFC6DA')); E(c, 0, -57, 1.6, 1.6, '#EDE6F2');
    R(c, -0.6, -DH, 1.2, 12, 0, '#7A4A40'); P(c, `M-7 ${-DH + 20} Q0 ${-DH + 8} 7 ${-DH + 20}Z`, '#F391A8'); E(c, 0, -DH + 21, 4, 2, '#FFFCE0');
    P(c, `M${-DW} 0 L-24 -12 H24 L${DW} 0Z`, G(c, 0, -12, 0, 0, '#C98A62', '#F1C190'));
  });
  R(c, -DW - 12, -4.4, DW * 2 + 24, 6.4, 2.4, G(c, 0, -4.4, 0, 2, '#FFEFD9', '#D9AE92'));
}
/** บานประตูหนึ่งข้าง (d = -1 ซ้าย / 1 ขวา) เปิดเข้าไปข้างใน u 0..1 */
function leaf(c, d, u) {
  const a = u * 1.24, k = Math.cos(a), sk = Math.sin(a) * 0.1;
  c.save(); c.scale(d, 1); c.translate(DW, 0); c.transform(k, -sk, 0, 1 - 0.1 * Math.sin(a), 0, -Math.sin(a) * 4); c.translate(-DW, 0);
  const p = new Path2D(`M-0.5 -1.6 V${-DH} C${DW * 0.62} ${-DH} ${DW} ${-DH + 6} ${DW} ${-DH + DW * 0.9} V-1.6Z`);
  c.fillStyle = G(c, 0, 0, DW, 0, '#8FD3B6', [0.35, '#A9E2C6'], '#74BC9F'); c.fill(p);
  inside(c, p, () => {
    R(c, 0, -DH, DW, DH, 0, G(c, 0, -DH, 0, 0, 'rgba(255,255,255,.26)', [0.5, 'rgba(255,255,255,0)'], 'rgba(34,96,92,.24)')); R(c, 0, -DH, 0.7, DH, 0, 'rgba(38,104,96,.5)'); R(c, 0.7, -DH, 5, DH, 0, G(c, 0.7, 0, 5.7, 0, 'rgba(38,104,96,.2)', 'rgba(38,104,96,0)'));
    // กระจกช่องอุ่น
    const w = new Path2D(`M7 -52 V${-DH + 15} C${DW * 0.5} ${-DH + 15} ${DW - 8} ${-DH + 22} ${DW - 8} ${-DH + DW * 0.92} V-52 Z`);
    c.save(); c.translate(0, 1.2); c.strokeStyle = 'rgba(44,112,100,.42)'; c.lineWidth = 4; c.stroke(w); c.restore(); c.strokeStyle = '#C6F0DA'; c.lineWidth = 3; c.stroke(w); c.fillStyle = G(c, 0, -DH, 0, -52, '#FFF0C6', '#FFD493'); c.fill(w);
    inside(c, w, () => { P(c, `M7 ${-DH + 14} H26 Q18 -80 7 -70Z`, 'rgba(255,255,255,.55)'); P(c, `M${DW - 6} -84 L20 -48 H28 L${DW} -74Z`, 'rgba(255,255,255,.35)'); R(c, (DW - 1) / 2 - 1.4, -DH, 2.8, DH, 0, '#9BD9BC'); R(c, 0, -76, DW, 2.8, 0, '#9BD9BC'); });
    // ลูกฟักล่าง
    R(c, 8, -40, DW - 16, 32, 4, 'rgba(48,116,104,.34)'); R(c, 8, -38.6, DW - 16, 31, 4, G(c, 0, -38, 0, -8, '#B6EBD0', '#83C9AA')); c.save(); c.translate(DW / 2, -22); paw(c, 0, 0, 0.62, 'rgba(255,255,255,.5)'); c.restore();
    R(c, 0, -DH, DW, DH, 0, `rgba(66,40,70,${0.32 * Math.sin(a)})`);
  });
  E(c, 5.6, -45, 3.7, 3.7, 'rgba(60,80,70,.4)'); E(c, 5.2, -46, 3.5, 3.5, G(c, 0, -49.5, 0, -42.5, '#FFF3B8', '#E0A24C')); E(c, 4.4, -47.2, 1.2, 1, '#FFFFF4');
  c.restore();
}
/** บานรับกลับบ้านด้านขวาสุด: กันสาดเล็ก + ฝาครอบเงิน */
function hatch(c, x) {
  R(c, x - 19, -100, 38, 56, [17, 17, 3, 3], G(c, 0, -100, 0, -44, '#FFE3B4', '#C98A5E')); const p = new Path2D(); p.roundRect(x - 15, -96, 30, 50, [14, 14, 1, 1]);
  inside(c, p, () => { R(c, x - 15, -96, 30, 50, 0, G(c, 0, -96, 0, -46, '#8A4F4C', '#E9A66E')); const g = c.createRadialGradient(x, -72, 2, x, -72, 26); g.addColorStop(0, 'rgba(255,232,170,.8)'); g.addColorStop(1, 'rgba(255,222,150,0)'); c.fillStyle = g; c.fillRect(x - 15, -96, 30, 50); });
  E(c, x, -48.4, 13, 2.2, '#FFFDF8'); P(c, `M${x - 11} -49 Q${x - 10} -63 ${x} -63.6 Q${x + 10} -63 ${x + 11} -49Z`, G(c, x - 11, 0, x + 11, 0, '#C9C3D6', [0.36, '#FFFFFF'], '#B7AFC8')); E(c, x, -65, 2.2, 2.2, '#E3DCEB');
  R(c, x - 21, -46.6, 42, 6.6, 3, G(c, 0, -46.6, 0, -40, '#FFE9C6', '#C08258')); for (const d of [-1, 1]) P(c, `M${x + d * 16} -40 V-29 Q${x + d * 13} -29.6 ${x + d * 12.4} -32 Q${x + d * 10} -38 ${x + d * 6} -40Z`, '#B4764F');
  awning(c, x, -112, 22, 19, 5);
}
function props(c) {
  // ลังขนมปังบาแกตต์ + ถุงแป้ง (ซ้ายสุด)
  c.save(); c.translate(-264, 0); E(c, 2, 0, 28, 3.4, 'rgba(84,44,108,.2)');
  for (const [x, r, h] of [[-12, -0.24, 40], [-3, -0.06, 46], [6, 0.1, 43], [14, 0.28, 37]]) { c.save(); c.translate(x, -18); c.rotate(r); R(c, -5.2, -h + 14, 10.4, h, 5.2, G(c, -5, 0, 5, 0, '#E39A56', [0.4, '#FFD08C'], '#D58A4B')); for (let i = 0; i < 3; i++) P(c, `M-2.6 ${-h + 22 + i * 8} l5 -3`, null, 'rgba(255,244,210,.85)', 1.7); c.restore(); }
  R(c, -21, -26, 42, 26, 3, G(c, 0, -26, 0, 0, '#E8B27E', '#AB6E4E')); for (const y of [-25, -16.6, -8.2]) R(c, -21, y, 42, 7, 2, G(c, 0, y, 0, y + 7, '#F3C590', '#C58758')); for (const d of [-1, 1]) R(c, d * 17 - 2.6, -26, 5.2, 26, 1.6, '#D79C69'); c.restore();
  c.save(); c.translate(-226, 0); E(c, 0, 0, 18, 2.8, 'rgba(84,44,108,.2)');
  P(c, 'M-15 0 C-19 -12 -15 -22 -7 -26 L7 -26 C15 -22 19 -12 15 0 Q0 2.6 -15 0Z', G(c, -16, 0, 16, 0, '#E3C39C', [0.4, '#FFF1D6'], '#D3AC86')); P(c, 'M-9 -26 Q-12 -35 -6 -34 Q0 -37 6 -34 Q12 -35 9 -26 Q0 -23 -9 -26Z', G(c, 0, -36, 0, -24, '#FFF6E2', '#E2C29B')); R(c, -8.4, -27.6, 16.8, 3.6, 1.8, '#F58FAA');
  P(c, 'M0 -4 V-18', null, '#C99258', 1.4); for (const [y, s] of [[-17, 3.4], [-13, 3.6], [-9, 3.2]]) for (const d of [-1, 1]) E(c, d * 3, y, s, 1.6, '#DDA863', d * -0.7); c.restore();
  // ป้ายเมนูขาตั้งหน้าร้าน (ซ้ายประตู)
  c.save(); c.translate(-73, 1); E(c, 0, 0, 19, 2.8, 'rgba(84,44,108,.2)');
  for (const d of [-1, 1]) brace(c, d * 15, 0, d * 11.4, -50, 4.2); R(c, -15.4, -52, 30.8, 42, 4, G(c, 0, -52, 0, -10, '#F1C08A', '#B4764F')); R(c, -12.4, -49, 24.8, 36, 2.6, G(c, 0, -49, 0, -13, '#5C7A74', '#476560'));
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 7px Mali, sans-serif'; c.fillStyle = '#FFF3DC'; c.fillText('วันนี้', 0, -39.6); c.save(); c.translate(0, -20.4); c.scale(0.108, 0.108); drawDish(c, 'curry', 0); c.restore(); R(c, -7, -17.4, 14, 1.2, 0.6, 'rgba(255,243,220,.7)'); c.restore();
  // กระถางดอกไม้ (ขวาประตู)
  c.save(); c.translate(75, 0); E(c, 0, 0, 18, 2.8, 'rgba(84,44,108,.2)');
  for (const [x, y, r] of [[-9, -31, 10], [9, -32, 10], [0, -40, 11], [0, -28, 12]]) leafBall(c, x, y, r, r * 0.86, x + 30);
  for (const [x, y, q] of [[-10, -34, 1], [2, -43, 0], [11, -34, 1], [-1, -30, 0]]) bloom(c, x, y, 6.4, q ? '#FFA3BE' : '#FFC6D5');
  P(c, 'M-13 -20 H13 L10 0 H-10Z', G(c, -13, 0, 13, 0, '#F08FA4', [0.36, '#FFC3CD'], '#DE7C93')); R(c, -15, -23, 30, 6, 2.8, G(c, 0, -23, 0, -17, '#FFD9DF', '#F093A8')); paw(c, 0, -8.6, 0.42, '#FFF3EA'); c.restore();
}

// ── ทั้งหลัง (ภาพนิ่ง) ─────────────────────────────────────────
export function drawRestaurant(c, p) {
  c.save(); c.translate(p.door, GY); c.lineCap = 'round'; c.lineJoin = 'round';
  // หลังสุด: เรือนเล็กขวา + ปล่องไฟ
  plaster(c, 238, -206, 38, 72); R(c, 249, -199, 17, 20, [8, 8, 2, 2], '#C98C60'); R(c, 251.2, -196.6, 12.6, 15.4, [6, 6, 1, 1], G(c, 0, -197, 0, -181, '#CDEBFA', '#A9D5F2')); R(c, 256.7, -196.6, 1.7, 15.4, 0, '#E7B884'); R(c, 251, -189.6, 13, 1.7, 0, '#E7B884');
  tiles(c, 'M230 -207 Q238 -214 241 -229 H273 Q276 -214 284 -207Z', 229, 285, -230, -206, 11.2, 8.4); caps(c, [[241, -229], [240, -214], [230, -208]], 5.4, 14); caps(c, [[273, -229], [274, -214], [284, -208]], 5.4, 14); caps(c, [[237, -230.4], [257, -230.4], [277, -230.4]], 7, 20);
  R(c, 228, -209, 58, 5.4, 2.6, G(c, 0, -209, 0, -203.6, '#FFDDB2', '#B9774F'));
  chimney(c, 206, -300, -150);
  // หลังคาใหญ่ชั้นบน + ครอบสันทุกขอบ
  tiles(c, 'M-188 -231 Q-158 -248 -144 -293 H144 Q158 -248 188 -231Z', -190, 190, -294, -229);
  for (const d of [-1, 1]) caps(c, [[d * 144, -291], [d * 157, -248], [d * 187, -232.6]], 9, 26);
  caps(c, [[-151, -RESTO.ridge], [0, -RESTO.ridge], [151, -RESTO.ridge]], 10.4, 33.6);
  // ผนังชั้นบน + ชายคา + ไม้ค้ำโค้งใต้ชายคา
  plaster(c, -168, -229, 336, 60); for (const d of [-1, 1]) { beam(c, d * 164 - 4, -229, 8, 60); c.save(); c.scale(d, 1); P(c, 'M168 -229 H186 Q184 -226 181 -225 Q172 -221 171.4 -209 Q170 -206 168 -206Z', G(c, 168, 0, 186, 0, '#C98C60', '#A56A49')); c.restore(); }
  R(c, -193, -234.6, 386, 7, 3.4, G(c, 0, -234.6, 0, -227.6, '#FFDDB2', [0.4, '#E5AC78'], '#A96C4C')); 
  R(c, -174, -172, 348, 7, 3, G(c, 0, -172, 0, -165, '#FFDDB2', '#B9774F'));
  for (const d of [-1, 1]) { c.save(); c.translate(d * 130, -184.5); c.scale(0.88, 0.88); upperWindow(c, 0, 0); c.restore(); }
  // ปีกหลังคาชั้นล่างสองข้าง
  for (const d of [-1, 1]) {
    c.save(); c.scale(d, 1); tiles(c, `M58 -166 H167 V-207 Q224 -184 298 ${EAVE} H58Z`, 56, 300, -208, EAVE);
    R(c, 167, -207, 10, 41, 0, G(c, 167, 0, 177, 0, 'rgba(110,40,76,.3)', 'rgba(110,40,76,0)')); R(c, 58, -166, 109, 9, 0, G(c, 0, -166, 0, -157, 'rgba(110,40,76,.3)', 'rgba(110,40,76,0)')); { const g = c.createRadialGradient(167, -166, 0, 167, -166, 9.5); g.addColorStop(0, 'rgba(110,40,76,.3)'); g.addColorStop(1, 'rgba(110,40,76,0)'); c.fillStyle = g; c.fillRect(167, -166, 10, 10); } c.restore();
    c.save(); c.beginPath(); c.rect(d > 0 ? 168 : -330, -240, 162, 130); c.clip(); caps(c, [[d * 160, -209], [d * 222, -185], [d * 296, EAVE - 2]], 9, 30); c.restore();
  }
  // หน้าต่างหลังคาซ้าย (จั่วโค้งเล็ก นั่งบนกระเบื้อง)
  c.save(); c.translate(-219, -152);
  R(c, -15, 0, 30, 9, 0, G(c, 0, 0, 0, 9, 'rgba(110,40,76,.36)', 'rgba(110,40,76,0)')); P(c, 'M-15 1 V-30 Q-11 -45 0 -49 Q11 -45 15 -30 V1Z', G(c, 0, -49, 0, 1, '#F0D3B4', [0.4, '#FFF5E2'], '#F9E2C4'));
  R(c, -10.4, -36, 20.8, 30, [10, 10, 2, 2], G(c, 0, -36, 0, -6, '#FFE0B2', '#CB9164')); R(c, -7.8, -33.4, 15.6, 24.4, [7.6, 7.6, 1, 1], G(c, 0, -33, 0, -9, '#CDEBFA', [0.6, '#A9D5F2'], '#FFE7BE')); P(c, 'M3 -33 L-6 -9 H-1 L8 -33Z', 'rgba(255,255,255,.3)'); R(c, -0.9, -33.4, 1.8, 24.4, 0, '#E7B884'); R(c, -7.8, -21.4, 15.6, 1.8, 0, '#E7B884');
  R(c, -14, -7.6, 28, 4, 1.8, G(c, 0, -7.6, 0, -3.6, '#FFE6C0', '#C78B60')); R(c, -16.4, -1.4, 32.8, 3.6, 1.7, G(c, 0, -1.4, 0, 2.2, '#F2C08E', '#B0714E'));
  for (const d of [-1, 1]) { P(c, `M0 -48 Q${d * 13} -43 ${d * 17.4} -24`, null, '#B9784F', 4); caps(c, [[0, -53], [d * 15, -48], [d * 21.4, -22]], 7, 18.5); } knob(c, 0, -54, 5.4); c.restore();
  // ป้ายขนมปังเหนือตู้ซ้าย (นั่งบนคานชายคา)
  c.save(); c.translate(-177, EAVE); P(c, 'M-45 0 V-8 Q-43 -19 -30 -20 Q-20 -34 0 -34 Q20 -34 30 -20 Q43 -19 45 -8 V0Z', 'rgba(110,40,76,.24)'); c.translate(0, -1.6);
  { const k = new Path2D('M-41 2 V-7 Q-39 -16 -27 -17 Q-18 -30 0 -30 Q18 -30 27 -17 Q39 -16 41 -7 V2Z'); c.strokeStyle = G(c, 0, -34, 0, 0, '#FFE2AE', '#C2855B'); c.lineWidth = 7.6; c.stroke(k); c.fillStyle = G(c, 0, -31, 0, 0, '#FFFDF2', '#FFEACC'); c.fill(k); }
  P(c, 'M-14 -7 Q-15 -20 0 -20.6 Q15 -20 14 -7 Q0 -4 -14 -7Z', G(c, 0, -21, 0, -5, '#FFD890', [0.5, '#F2AA5C'], '#CE7D45')); for (const x of [-6, 0, 6]) P(c, `M${x - 1.4} -17 q2.6 3 1 7`, null, 'rgba(255,246,214,.9)', 1.7);
  for (const d of [-1, 1]) { P(c, `M${d * 19} -4 Q${d * 26} -6 ${d * 31} -12`, null, '#C99258', 1.2); for (const [x, y] of [[22, -8.4], [26.4, -11], [28.6, -5.4], [31.6, -13.4]]) E(c, d * x, y, 3, 1.4, '#DDA863', d * -0.8); } c.restore();
  // ผนังชั้นล่าง
  plaster(c, -272, EAVE, 544, -EAVE); stones(c, -272, -25, 190, 25); stones(c, 82, -25, 190, 25);
  for (const x of [-272, 262]) post(c, x, EAVE, 10); beam(c, 211, EAVE, 7, -EAVE - 27);
  for (const d of [-1, 1]) for (let i = 0; i < 5; i++) R(c, d * (108 + i * 44.5) - 4, EAVE + 3, 8, 7.4, [0, 0, 3, 3], G(c, 0, EAVE + 3, 0, EAVE + 10.4, '#A96C4C', '#D79C69'));
  R(c, -299, EAVE - 3, 598, 7.4, 3.6, G(c, 0, EAVE - 3, 0, EAVE + 4.4, '#FFDDB2', [0.4, '#E5AC78'], '#A96C4C'));
  // ตู้โชว์: ซ้าย = ของกินเล่น + อาหารแมวเด็ก · ขวา = อาหาร + เครื่องดื่ม
  const sn = 0.128, mn = 0.122, dr = 0.126, pets = ['bowl', 'pink', 'salmon', 'violet', 'fish', 'cubes'];
  showcase(c, -250, -116, 146, 82, [['taiyaki', 'pancake', 'cake', 'mochi', 'fries'].map((id) => dish(c, id, sn)), pets.map((k) => (x, y) => { c.save(); c.translate(x, y); c.scale(0.9, 0.9); kittenFood(c, k, 0, 0); c.restore(); })]);
  showcase(c, 104, -116, 98, 82, [['omurice', 'salmon', 'steak', 'ebi'].map((id) => dish(c, id, mn)), ['strawmilk', 'soda', 'cocoa', 'peach', 'moon'].map((id) => dish(c, id, dr))]);
  hatch(c, 239.8);
  // มุขกลาง: จั่วสูง + หน้าต่างโค้ง
  inside(c, new Path2D('M-82 0 V-221 Q-60 -234 -50 -254 Q-28 -292 0 -306 Q28 -292 50 -254 Q60 -234 82 -221 V0Z'), () => plaster(c, -82, -306, 164, 306));
  beam(c, -3.4, -302, 6.8, 30);
  R(c, -30, -273, 60, 70, [30, 30, 2, 2], G(c, 0, -273, 0, -204, '#FFE6BC', '#D39A6A')); const gw = new Path2D(); gw.roundRect(-24.6, -267.6, 49.2, 64, [24.6, 24.6, 1, 1]);
  inside(c, gw, () => { R(c, -25, -268, 50, 64, 0, G(c, 0, -268, 0, -210, '#CDEBFA', [0.6, '#A9D5F2'], '#FFE7BE')); P(c, 'M8 -268 L-20 -204 H-8 L20 -268Z', 'rgba(255,255,255,.36)'); }); R(c, -1.5, -268, 3, 60, 0, '#E7B884'); R(c, -24.6, -254, 49.2, 3, 0, '#E7B884');
  for (const d of [-1, 1]) { post(c, d * 79 - 5.5, -221, 11); }
  for (const d of [-1, 1]) {   // เงาจั่วบนกระเบื้อง → ไม้ปั้นลม → กระเบื้องครอบ → ลูกปิดปลาย
    P(c, `M0 -308 Q${d * 31} -292 ${d * 56} -249 Q${d * 70} -224 ${d * 88} -217`, null, 'rgba(96,40,70,.2)', 12);
    P(c, `M0 -302 Q${d * 26} -288 ${d * 49} -246 Q${d * 65} -221 ${d * 96} -212.5`, null, G(c, 0, -300, 0, -208, '#EDBE8C', [0.6, '#CF9364'], '#A86C4B'), 7.6);
    caps(c, [[0, -313], [d * 31, -296], [d * 54, -254], [d * 69, -229], [d * 102, -219]], 11.4, 29);
  }
  knob(c, 0, -317, 10.6);
  doorway(c); awning(c, 0, -RESTO.awn, 88, 30, 9); signCat(c); sign(c, p.name);
  lantern(c, -62, -98, 1); lantern(c, 62, -98, -1); lantern(c, -280, -104, -1); lantern(c, 281, -104, 1);
  props(c);
  c.restore();
}

/** กรอบกระจกทุกบานที่มีไฟข้างใน (ตู้โชว์ ช่องรับกลับบ้าน หน้าต่าง) */
function litPanes() {
  const w = new Path2D();
  w.roundRect(-250, -116, 146, 82, [22, 22, 2, 2]); w.roundRect(104, -116, 98, 82, [22, 22, 2, 2]); w.roundRect(224.8, -96, 30, 50, [14, 14, 1, 1]);
  for (const x of [-130, 130]) w.roundRect(x - 12.3, -216.2, 24.6, 37, [12.3, 12.3, 1, 1]);
  w.roundRect(-226.8, -185.4, 15.6, 24.4, [7.6, 7.6, 1, 1]); w.roundRect(251.2, -196.6, 12.6, 15.4, [6, 6, 1, 1]);
  return w;
}
/** กลางคืน (เรียกหลังม่านแสงใน town-daylight.js): ไฟในร้านเปิด — กระจกทุกบานสว่างจากข้างใน เห็นของในตู้ชัด · a = มืดแค่ไหน 0..1 */
export function drawRestaurantNight(c, p, a) {
  c.save(); c.globalAlpha = 0.72 * a;
  cached(c, 'shop:food:lit', p.x - 6, GY - 226, p.w + 12, 200, (g) => {
    g.save(); g.translate(p.door, GY); g.clip(litPanes()); g.translate(-p.door, -GY); drawRestaurant(g, p);
    g.globalCompositeOperation = 'soft-light'; g.fillStyle = '#FFC978'; g.fillRect(p.x - 6, GY - 226, p.w + 12, 200); g.restore();
  });
  c.translate(p.door, GY); c.clip(new Path2D(arch(DW, DH)));
  if (door.u > 0.02) { c.globalAlpha = 0.8 * a; doorway(c); }
  c.globalAlpha = 0.6 * a; leaf(c, -1, door.u); leaf(c, 1, door.u);
  c.restore();
}

// ── ของที่ขยับ ─────────────────────────────────────────────────
const door = { u: 0, v: 0, want: 0, until: 0 };
/** มีคน/หุ่นจะผ่านประตู: เปิดค้างไว้อีก ms มิลลิวินาที (เรียกซ้ำได้ทุกเฟรม) */
export function openRestaurantDoor(ms = 120) { door.until = Math.max(door.until, performance.now() + ms); }
export const restaurantDoor = () => door.u;
let last = 0;
/** ควันปล่องไฟ + บานประตูสปริงเบา ๆ · still = ภาพในแผนที่/หน้าแรก (ประตูปิด ไม่ผูกกับหุ่นในเมือง) */
export function drawRestaurantLive(c, p, t, still = false) {
  if (!still) {
    const now = performance.now(), dt = Math.min(50, now - last) / 16.7; last = now;
    door.want = now < door.until ? 1 : 0;
    door.v += ((door.want - door.u) * (door.want ? 0.055 : 0.038) - door.v * 0.3) * dt; door.u += door.v * dt;   // เปิดไว เด้งนิด · ปิดนุ่ม
    if (!door.want && door.u < 0.002 && Math.abs(door.v) < 0.002) door.u = door.v = 0;
  }
  c.save(); c.translate(p.door, GY);
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.0032 + i / 5) % 1, x = 206 + Math.sin(u * 5 + i * 1.7 + t * 0.006) * 7 * u + u * 20, y = -310 - u * 50, r = 4 + u * 9;
    c.globalAlpha = Math.min(1, u * 6) * (1 - u) * 0.72; E(c, x, y, r, r * 0.82, '#FFF6F2'); E(c, x + r * 0.62, y + r * 0.2, r * 0.66, r * 0.56, '#FFE9EC');
  }
  c.globalAlpha = 1;
  const u = still ? 0 : door.u;
  inside(c, new Path2D(arch(DW, DH)), () => { leaf(c, -1, u); leaf(c, 1, u); });
  c.restore();
}
