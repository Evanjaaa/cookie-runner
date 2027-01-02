// src/town/river/splash.js
// ─────────────────────────────────────────────────────────────
// น้ำกระเด็นแบบใหม่ (ผู้ใช้ 31 ธ.ค. 2026: "น้ำกระเด็นตอนผู้เล่นกดแตะน้ำ กับตอนขึ้นไปเหยียบเล่นตรงน้ำพุ ให้เป็นสไตล์ใหม่ น้ำกระเด็นสวย ๆ")
//   มงกุฎน้ำ   แผ่นน้ำใสบานขึ้นรอบจุดตก ขอบเป็นคลื่นนุ่ม ไม่เป็นแฉกแหลม (ผู้ใช้ไม่ชอบทรงกลีบดอกไม้) ละลายหายไม่มีเส้นขอบ
//   หยดน้ำแก้ว  หลุดจากขอบมงกุฎ ลอยเป็นวิถีโค้ง ตกถึงน้ำแล้วเกิดวงเล็กของตัวเอง
//   ลำน้ำเด้ง   แตะแม่น้ำ: น้ำยุบแล้วดีดกลับเป็นลำเล็ก ๆ ปลายเป็นหยด · มีน้องยืนอยู่ = ไม่มี (อยู่ใต้ตัวพอดี)
//   ละอองนุ่ม   น้องกระโดดลงน้ำ: ไอน้ำก้อนกลมเล็ก ๆ เตี้ย ๆ ข้างตัว โรยหายไปเอง (ไม่มีลำน้ำฟุ้ง)
//   วงน้ำ      สามวงซ้อน ฟองลูกไม้บาง ๆ ตรงกลาง + ประกายวิบวับ · กลางคืนเรืองฟ้าเหมือนผิวน้ำ
// ทุกอย่างคิดจากเวลาที่เกิด (ไม่ต้องเดินทีละเฟรม) · ครึ่งไกลวาดก่อนตัวน้อง ครึ่งใกล้วาดทีหลัง = น้ำแตกล้อมรอบขา
// ─────────────────────────────────────────────────────────────
import { sky } from '../castle-sky.js';
import { TINT, sprite, drop, mist, lace, at, smooth } from './boat-water.js';

const TAU = Math.PI * 2, LIFE = 84, G = 0.17;   // G = น้ำหนักหยดน้ำ (หน่วยเมืองต่อเฟรม²)
const mode = () => { const S = sky(); return S.night > 0.5 ? 'night' : S.dusk > 0.45 ? 'dusk' : 'day'; };
const GLOW = { day: '255,255,255', dusk: '255,226,206', night: '96,236,255' };
/** แสงฟุ้งใต้จุดตก */
const glow = (m) => sprite('glow' + m, 20, 20, (g) => { const r = g.createRadialGradient(0, 0, 0, 0, 0, 10); r.addColorStop(0, `rgba(${GLOW[m]},.8)`); r.addColorStop(0.45, `rgba(${GLOW[m]},.24)`); r.addColorStop(1, `rgba(${GLOW[m]},0)`); g.fillStyle = r; g.fillRect(-10, -10, 20, 20); });
/** ประกายสี่แฉกนุ่ม */
const spark = (m) => sprite('spark' + m, 14, 14, (g) => {
  const hi = TINT[m][2], ray = (sx, sy, a) => { g.save(); g.scale(sx, sy); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(255,255,255,${a})`); r.addColorStop(0.3, `rgba(${hi},${a * 0.45})`); r.addColorStop(1, `rgba(${hi},0)`); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); };
  ray(6.6, 0.55, 1); ray(0.55, 6.6, 1); ray(2.4, 2.4, 0.8);
});
/** เม็ดน้ำจิ๋ว: ใส มีจุดแสง ขอบละลาย */
const bead = (m) => sprite('bead' + m, 4, 4, (g) => { const [a, , hi] = TINT[m], r = g.createRadialGradient(-0.4, -0.5, 0, 0, 0, 1.7); r.addColorStop(0, `rgba(${hi},1)`); r.addColorStop(0.45, `rgba(${hi},.8)`); r.addColorStop(0.75, `rgba(${a},.55)`); r.addColorStop(1, `rgba(${a},0)`); g.fillStyle = r; g.fillRect(-2, -2, 4, 4); });

const FLAT = 0.2, BOWL = 0.13;   // ความแบนของวงบนผิวน้ำ: แม่น้ำ (เท่าวงรอบไม้พาย) · อ่างน้ำพุมองเฉียงกว่า
const list = [];
/** น้ำกระเด็นที่ (x, y = ผิวน้ำ) · power = แรง (ความเร็วตก) · t = เฟรมตอนนี้ · cat = น้องยืนอยู่ตรงนั้น (น้ำแตกออกข้าง ไม่พุ่งทับหน้า)
 *  pool = ผิวน้ำจริงของอ่าง [กลาง x, y, ครึ่งกว้าง, ครึ่งลึก] (ผู้ใช้ 31 ธ.ค. "ระวังตอนอยู่ริมขอบ"): วงน้ำ ฟอง แสง อยู่ในวงนี้เท่านั้น · หยดที่พ้นขอบร่วงผ่านไป ไม่เกิดวงกลางอากาศ */
export function splashAt(x, y, power, t, cat = true, pool = null) {
  if (pool) { const [px, , rx] = pool, m = Math.max(0, rx - 20); x = Math.max(px - m, Math.min(px + m, x)); }   // ยืนคาขอบ: จุดน้ำแตกขยับเข้าในอ่างนิดหนึ่ง
  const wet = (X, Y) => !pool || ((X - pool[0]) / pool[2]) ** 2 + ((Y - pool[1]) / pool[3]) ** 2 < 1.05, F = cat ? BOWL : FLAT;
  const k = Math.min(1.4, 0.35 + Math.abs(power) / 12), R = Math.random, n = Math.round(cat ? 8 + k * 15 : 9 + k * 17), drops = [];
  for (let i = 0; i < n; i++) {
    const th = ((i + R() * 0.8) / n) * TAU, side = Math.cos(th), near = Math.sin(th) > 0, tiny = R() < 0.45;
    const vy = (1.5 + 1.9 * R()) * Math.sqrt(k) * (cat ? (near ? 0.86 : 1.2) * (0.55 + 0.45 * Math.abs(side)) : 1);
    const T = (2 * vy) / G, v = (0.30 + 0.75 * R()) * (0.7 + 0.5 * k) * (cat ? 1.25 : 1); let r = (cat ? 24 : 5) + 7 * k; for (let j = 0; j < 4 && !wet(x + side * r, y + Math.sin(th) * r * F); j++) r *= 0.6;   // หยดต้องเริ่มจากผิวน้ำ
    drops.push({ c: side, s: Math.sin(th), r, v, vy, T, out: !wet(x + side * (r + v * T), y + Math.sin(th) * (r + v * T) * F), t0: 1 + 4 * R(), z: (tiny ? 1.5 + 1.1 * R() : 2.2 + 1.9 * R() * Math.min(1, 0.5 + k / 2)) * (cat ? 1.2 : 1), tiny });
  }
  const stars = Array.from({ length: Math.round(cat ? 1 + 2 * k : 2 + 4 * k) }, () => ({ x: cat ? (R() < 0.5 ? -1 : 1) * (36 + 30 * R() * k) : (R() * 2 - 1) * 30 * k, y: -4 - (cat ? 34 : 22) * R() * k, t0: 6 + 34 * R(), z: 5 + 5 * R() }));
  list.push({ x, y, t0: t, k, cat, pool, drops, stars, a: R() * TAU, b: R() * TAU, d: R() * TAU, lace: Math.floor(R() * 3) });
  if (list.length > 14) list.shift();
}

/** วาดของบนผิวน้ำ: ตัดตามขอบอ่าง */
function onWater(c, s, f) { if (!s.pool) { f(); return; } const [x, y, rx, ry] = s.pool; c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.clip(); f(); c.restore(); }
/** ใกล้ขอบอ่างแค่ไหน: 1 = อยู่ในอ่าง → 0 = พ้นขอบ */
const inPool = (s, x) => (s.pool ? 1 - smooth(s.pool[2] - 12, s.pool[2] + 8, Math.abs(x - s.pool[0])) : 1);
function ring(c, x, y, R, al, w, far, m, F = FLAT) {
  if (al < 0.02 || R < 0.5) return; const [, dark, hi] = TINT[m], [a, z] = far ? [Math.PI, TAU] : [0, Math.PI]; c.lineCap = 'butt';
  c.strokeStyle = `rgb(${dark})`; c.globalAlpha = 0.24 * al; c.lineWidth = w * 1.4; c.beginPath(); c.ellipse(x, y + 0.8, R, R * F, 0, a, z); c.stroke();
  c.strokeStyle = `rgb(${hi})`; c.globalAlpha = (far ? 0.6 : 0.85) * al; c.lineWidth = w * (far ? 0.75 : 1); c.beginPath(); c.ellipse(x, y, R, R * F, 0, a, z); c.stroke();
}
/** แผ่นน้ำบานขึ้นครึ่งวง: ซ้อนสามชั้นเล็กลง = ขอบนุ่ม · ขอบบนเป็นลอนไม่เท่ากัน */
function crown(c, s, a, far, m) {
  const u = a / (17 + 7 * s.k); if (u >= 1) return;
  const [body, dark, hi] = TINT[m], FL = s.cat ? BOWL : FLAT, rise = Math.sin(Math.PI * Math.min(1, u ** 0.62)) ** 0.85, H = (s.cat ? (far ? 17 : 12) : 28) * s.k * rise, R = (s.cat ? 22 + 5 * s.k : 5) + (s.cat ? 16 : 12) * s.k * (1 - (1 - u) ** 2), out = 1.28 + 0.34 * u, fade = (1 - u) ** 0.7 * smooth(0, 0.08, u), N = 26, a0 = far ? Math.PI : 0, [px, , rx] = s.pool || [0, 0, 1e9], hold = (X) => Math.max(px - rx, Math.min(px + rx, X));
  const lip = (th) => 0.72 + 0.13 * Math.sin(th * 3 + s.a) + 0.09 * Math.sin(th * 5 + s.b + u) + 0.05 * Math.sin(th * 8 + s.d), hgt = (th) => H * lip(th) * (s.cat ? 0.2 + 0.8 * Math.abs(Math.cos(th)) ** 1.6 : 1);   // มีน้องยืน = น้ำบานออกสองข้าง ข้างหน้าเตี้ย ไม่บังตัว
  const q = c.createLinearGradient(0, s.y - H, 0, s.y + R * FL); q.addColorStop(0, `rgba(${hi},0)`); q.addColorStop(0.24, `rgba(${hi},.62)`); q.addColorStop(0.55, `rgba(${body},.40)`); q.addColorStop(0.85, `rgba(${hi},.42)`); q.addColorStop(1, `rgba(${hi},.1)`);
  const d = c.createLinearGradient(0, s.y - H, 0, s.y + R * FL); d.addColorStop(0.1, `rgba(${dark},0)`); d.addColorStop(0.5, `rgba(${dark},${s.cat ? 0.5 : 0.34})`); d.addColorStop(1, `rgba(${dark},0)`);   // เงาฟ้าในเนื้อน้ำ ให้เห็นเป็นแผ่นน้ำใสบนพื้นสว่าง
  for (const [z, al, ink] of [[1, 0.9, d], [1, 0.55, q], [0.84, 0.6, q], [0.64, 0.6, q]]) {
    c.fillStyle = ink; c.globalAlpha = al * fade * (s.cat ? 0.38 : 1); c.beginPath();
    for (let i = 0; i <= N; i++) { const th = a0 + (i / N) * Math.PI; c.lineTo(hold(s.x + Math.cos(th) * R * (1 + (out - 1) * z)), s.y + Math.sin(th) * R * out * FL - hgt(th) * z); }
    for (let i = N; i >= 0; i--) { const th = a0 + (i / N) * Math.PI; c.lineTo(hold(s.x + Math.cos(th) * R), s.y + Math.sin(th) * R * FL); }
    c.fill();
  }
  if (s.cat) return;
  // สายน้ำในแผ่น: เส้นฟุ้งเอนออกตามแผ่นน้ำ
  for (let i = 0; i < 11; i++) { const th = a0 + ((i + 0.5) / 11) * Math.PI, l = hgt(th) * 1.12, X = s.x + Math.cos(th) * R * (1.02 + 0.16 * out), Y = s.y + Math.sin(th) * R * FL; at(c, mist(m), X, Y - l * 0.42, (s.cat ? 9 : 4.6) + 3.4 * s.k, l * 1.18 + 3, (s.cat ? 0.6 : 0.78) * fade, Math.cos(th) * 0.42); }
}
/**
 * ละอองตอนน้องกระโดดลงน้ำ: ไอน้ำก้อนกลมนุ่มไม่กี่ก้อน ลอยออกข้างช้าลงเรื่อย ๆ ขึ้นนิดเดียวแล้วโรยลง ค่อย ๆ ใหญ่และจางหาย
 *   (ผู้ใช้ 31 ธ.ค.: ละอองที่เป็นลำฟุ้งสองข้าง "เยอะเกินไป ดูแข็ง ๆ" — ห้ามเป็นเส้น/ลำ และห้ามสูงเกินเข่า)
 */
function haze(c, s, a, far, m) {
  for (let i = far ? 0 : 1; i < 6; i += 2) for (const e of [-1, 1]) {
    const w = 0.5 + 0.5 * Math.sin(i * 2.7 + (e > 0 ? s.a : s.b)), u = (a - i * 0.9) / (30 + 12 * w); if (u <= 0 || u >= 1) continue;
    const go = 1 - (1 - u) ** 2.4, X = s.x + e * (22 + 4 * s.k + (10 + 5 * i + 9 * w) * s.k * go), Y = s.y - 3 - (6 + 9 * w) * s.k * Math.sin(Math.PI * u ** 0.7), z = (10 + 7 * w) * (0.7 + 0.3 * s.k) * (0.75 + 0.7 * go);
    at(c, mist(m), X, Y, z * 1.35, z, 0.52 * smooth(0, 0.16, u) * (1 - u) ** 1.3 * inPool(s, X));
  }
}
/** ลำน้ำเด้งกลับกลางวง + หยดที่หลุดจากปลาย */
function jet(c, s, a, m) {
  const u = (a - 9) / 25; if (s.cat || s.k < 0.5 || u <= 0) return; const [body, , hi] = TINT[m];
  if (u < 1) {
    const h = 24 * s.k * Math.sin(Math.PI * u ** 0.8), w = 2.6 * s.k * (1 - 0.35 * u), y = s.y + 1, q = c.createLinearGradient(0, y - h, 0, y); q.addColorStop(0, `rgba(${hi},.95)`); q.addColorStop(0.5, `rgba(${body},.75)`); q.addColorStop(1, `rgba(${hi},.35)`);
    c.globalAlpha = smooth(0, 0.12, u) * (1 - smooth(0.8, 1, u)); c.fillStyle = q; c.beginPath(); c.moveTo(s.x - w * 2.6, y); c.bezierCurveTo(s.x - w * 0.9, y - h * 0.12, s.x - w * 0.62, y - h * 0.5, s.x - w * 0.5, y - h * 0.86); c.bezierCurveTo(s.x - w * 0.5, y - h * 1.04, s.x + w * 0.5, y - h * 1.04, s.x + w * 0.5, y - h * 0.86); c.bezierCurveTo(s.x + w * 0.62, y - h * 0.5, s.x + w * 0.9, y - h * 0.12, s.x + w * 2.6, y); c.fill();
    at(c, mist(m), s.x, y - h * 0.4, w * 4.6, h * 1.3, 0.4 * (1 - u));
  }
  const e = a - 19, vy = 2.5 * Math.sqrt(s.k), z = 14 * s.k + vy * e - (G / 2) * e * e;   // หยดปลายลำ
  if (e > 0 && z > 0) at(c, bead(m), s.x + 0.06 * e, s.y - z - 5, 4.6, 4.6 + Math.min(2.4, Math.abs(vy - G * e)), smooth(0, 3, e));
  else if (e > 0) { const v = (e - (vy + Math.sqrt(vy * vy + 2 * G * 14 * s.k)) / G) / 24; if (v > 0 && v < 1) for (const far of [true, false]) ring(c, s.x + 2, s.y, 3 + 13 * v, 0.8 * (1 - v) ** 1.3, 0.9, far, m); }
}
function half(c, s, a, far, m) {
  const { x, y, k } = s, wide = s.cat ? 24 : 0, FL = s.cat ? BOWL : FLAT;
  onWater(c, s, () => {
  if (far) {   // แสงกับฟองบางบนผิวน้ำ อยู่ล่างสุด
    c.save(); c.globalCompositeOperation = 'lighter'; at(c, glow(m), x, y, (54 + a * 0.7) * k + wide, (17 + a * 0.2) * k, (m === 'night' ? 0.75 : 0.34) * (1 - a / LIFE) ** 1.6 * smooth(0, 3, a)); c.restore();
    const e = a / 62; if (e < 1) at(c, lace(m, s.lace), x, y + 0.6, (30 + 24 * e) * k + wide * 1.6, (8 + 3.4 * e) * k * (FL / FLAT), 0.85 * smooth(0, 0.05, e) * (1 - e) ** 1.4);
  }
  for (const [d, w, r] of [[0, 1.25, 1], [8, 0.95, 0.8], [18, 0.7, 0.6]]) { const u = (a - d) / 54; if (u > 0 && u < 1) ring(c, x, y + 0.6, wide + (5 + 33 * r * (1 - (1 - u) ** 2)) * k, (1 - u) ** 1.5 * smooth(0, 0.08, u), w * (1 - 0.45 * u), far, m, FL); }
  for (const d of s.drops) if (!d.tiny && !d.out && d.s < 0 === far) { const v = (a - d.t0 - d.T) / 20, q = d.r + d.v * d.T; if (v > 0 && v < 1) ring(c, x + d.c * q, y + d.s * q * FL, 1.5 + 6.5 * v, 0.6 * (1 - v), 0.7, far, m, FL); }   // ตกถึงน้ำ = วงเล็ก
  });
  crown(c, s, a, far, m); if (s.cat) haze(c, s, a, far, m);
  if (!far) jet(c, s, a, m);
  for (const d of s.drops) {
    if (d.s < 0 !== far) continue; const e = a - d.t0; if (e <= 0) continue;
    const over = d.out ? 26 : 0; if (e >= d.T + over) continue;   // พ้นขอบอ่าง: ร่วงต่อแล้วจางหาย
    const q = d.r + d.v * e, z = d.vy * e - (G / 2) * e * e, X = x + d.c * q, Y = y + d.s * q * FL - z, al = smooth(0, 2.5, e) * (over ? 1 - smooth(d.T - 4, d.T + over, e) : 1);
    if (d.tiny) at(c, bead(m), X, Y, d.z, d.z, al); else at(c, drop(m), X, Y, d.z, d.z * 1.45, al, Math.atan2(-(d.vy - G * e), d.c * d.v) + Math.PI * 1.5);
  }
  if (!far) {
    if (!s.cat) for (let i = 0; i < 7; i++) { const u = a / (26 + 3 * i), v = (i / 6) * 2 - 1; if (u < 1) at(c, mist(m), x + v * (wide + 14 * k) * (1 + 0.5 * u), y - (3 + (4 + (i * 5) % 7) * u) * k, (12 + 9 * u) * k, (9 + 6 * u) * k, 0.42 * (1 - u) ** 1.2 * smooth(0, 0.08, u)); }   // ละอองลอยบาง ๆ
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const q of s.stars) { const u = (a - q.t0) / 26; if (u > 0 && u < 1) at(c, spark(m), x + q.x, y + q.y - 3 * u, q.z, q.z, Math.sin(u * Math.PI) ** 1.5); }
    c.restore();
  }
}
/** far = true ก่อนวาดตัวน้อง (ครึ่งหลังของน้ำที่แตก) · false = หลังวาดตัวน้อง */
export function drawSplashes(c, t, far = false) {
  if (!list.length) return; const m = mode(); c.save();
  for (let i = list.length - 1; i >= 0; i--) { const s = list[i], a = t - s.t0; if (a > LIFE || a < 0) { list.splice(i, 1); continue; } half(c, s, a, far, m); }
  c.restore();
}
/** จำนวนที่กำลังแสดงอยู่ */
export const splashCount = () => list.length;
