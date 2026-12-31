/**
 * พุ่มไม้ที่เจ้าปลีกล้วยใช้ซ่อน (ด่าน 2) — วาดใหม่ 30 ธ.ค. 2026 แทนพุ่มก้อนขอบดำ (ผู้ใช้บอกว่าดูแข็ง)
 *   ใบเรียวซ้อนกันเป็นกอแบบพุ่มในฉากป่ากล้วย ไม่มีเส้นขอบ ใช้แสงเงาแทน · แต่ละกอเป็นภาพของตัวเอง ไหวคนละจังหวะจากโคน
 *   drawBush(c, side, {...}) side = -1 กอหลังตัวละคร · 1 กอหน้าตัวละคร · 0 ทั้งพุ่ม · drawLeaf = ใบที่ปลิวหลุดจากพุ่ม
 * จุดกำเนิด = กลางพุ่มที่ระดับพื้น หน่วยเกม
 */
const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, Q = 5;          // Q = พิกเซลต่อหน่วยเกม
const seeded = (n) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
/** ไล่สีจากในพุ่ม (มืด) ออกไปหาแสง */
const TONE = [[24, 92, 58], [44, 128, 58], [92, 168, 48], [150, 205, 62], [208, 236, 116]];
const tone = (k, a = 1) => { const v = clamp(k) * (TONE.length - 1), i = Math.min(TONE.length - 2, Math.floor(v)), q = v - i; return `rgba(${TONE[i].map((n, j) => Math.round(mix(n, TONE[i + 1][j], q))).join(',')},${a})`; };

/** ใบเดียว โคนอยู่ที่ (0,0) ปลายชี้ขึ้น ยาว len · อวบกลางใบ ปลายมน · bend = ปลายโค้งไปข้าง · lit = โดนแสงแค่ไหน */
function blade(c, len, wide, bend, lit) {
  const tx = bend * len, ty = -len, mx = bend * len * 0.3, g = c.createLinearGradient(-wide * 0.6, 0, tx, ty); g.addColorStop(0, tone(lit - 0.3)); g.addColorStop(0.55, tone(lit)); g.addColorStop(1, tone(lit + 0.2));
  const right = () => { c.bezierCurveTo(tx + wide * 0.5, ty + len * 0.1, mx + wide * 1.32, -len * 0.42, 0, 0); }; c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(mx - wide * 1.32, -len * 0.36, tx - wide * 0.62, ty + len * 0.14, tx, ty); right(); c.fill();
  c.fillStyle = tone(lit - 0.24, 0.42); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(mx, -len * 0.55, tx, ty); right(); c.fill();          // ครึ่งใบฝั่งเงา
  c.strokeStyle = tone(lit + 0.3, 0.55); c.lineWidth = Math.max(0.3, wide * 0.09); c.lineCap = 'round'; c.beginPath(); c.moveTo(mx * 0.2, -len * 0.14); c.quadraticCurveTo(mx, -len * 0.55, tx * 0.86, ty * 0.86); c.stroke();
}
/** กอหนึ่ง: ก้อนกลมฟู ใบชี้ออกจากกลางก้อนทุกทาง ชั้นนอกมืดก่อน ชั้นในทับและสว่างขึ้น · w = ครึ่งกว้าง · h = สูง · base = ความสว่างของกอ */
function clump({ w, h, seed, base, leaf = 12 }) {
  const pad = leaf * 0.9, cv = document.createElement('canvas'), W = (w + pad) * 2, H = h + pad + 3; cv.width = Math.ceil(W * Q); cv.height = Math.ceil(H * Q); const c = cv.getContext('2d'), R = seeded(seed), cy = -h * 0.44, ry = h * 0.56; c.scale(Q, Q); c.translate(W / 2, h + pad);
  c.beginPath(); c.rect(-W, -H, W * 2, H + 1.2); c.clip(); const core = c.createRadialGradient(-w * 0.2, cy - ry * 0.4, 0, 0, cy, w); core.addColorStop(0, tone(base - 0.2)); core.addColorStop(1, tone(base - 0.42)); c.fillStyle = core; c.beginPath(); c.ellipse(0, cy, w * 0.9, ry * 0.92, 0, 0, TAU); c.rect(-w * 0.72, cy, w * 1.44, -cy + 2); c.fill();
  for (const [ring, lift, size] of [[0.92, -0.16, 1.06], [0.68, -0.05, 1], [0.44, 0.04, 0.94], [0.2, 0.1, 0.88]]) {
    const n = Math.max(3, Math.round((w + ry) * ring * 0.62)), spin = R() * TAU;
    const list = Array.from({ length: n }, (_, i) => spin + (i + (R() - 0.5) * 0.5) / n * TAU).sort((a, b) => sin(b) - sin(a));          // ล่างก่อน บนทับทีหลัง
    for (const a of list) {
      const rr = ring * (0.92 + R() * 0.16), x = cos(a) * w * rr, y = cy + sin(a) * ry * rr, up = clamp((-y) / h), way = Math.atan2(cos(a) * (0.5 + ring * 0.7), 0.42 - sin(a) * ring) + (R() - 0.5) * 0.5, len = leaf * size * (0.82 + R() * 0.34);
      c.save(); c.translate(x, y); c.rotate(way); c.translate(0, len * 0.36); blade(c, len, len * (0.3 + R() * 0.06), (R() - 0.5) * 0.34, base + lift + (up - 0.5) * 0.34 - cos(a) * 0.07 + (R() - 0.5) * 0.12); c.restore();
    }
  }
  c.globalCompositeOperation = 'source-atop';          // แสงเงาทั้งกอ: โคนจมเงา หัวซ้ายรับแดด
  const dark = c.createLinearGradient(0, -h * 0.6, 0, 1); dark.addColorStop(0, 'rgba(14,74,62,0)'); dark.addColorStop(1, 'rgba(14,74,62,.6)'); c.fillStyle = dark; c.fillRect(-W, -H, W * 2, H * 2);
  const sun = c.createRadialGradient(-w * 0.32, -h * 0.95, 0, -w * 0.32, -h * 0.95, w * 0.95); sun.addColorStop(0, 'rgba(252,255,176,.46)'); sun.addColorStop(1, 'rgba(252,255,176,0)'); c.fillStyle = sun; c.fillRect(-W, -H, W * 2, H * 2);
  return { cv, x: -W / 2, y: -h - pad, w: cv.width / Q, h: cv.height / Q };
}
/** กิ่งโค้งมีใบคู่ ยื่นพ้นพุ่ม (วาดสด ใบแกว่งตามกิ่ง) */
function sprig(c, len, bend, lit, sway) {
  const n = 6, at = (k) => [bend * len * k * k + sway * len * k * k * 0.5, -len * k]; c.strokeStyle = tone(lit - 0.12); c.lineWidth = 1.1; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(0, -len * 0.5, ...at(1)); c.stroke();
  for (let i = 1; i <= n; i++) { const k = mix(0.52, 0.98, i / n), [x, y] = at(k), dir = Math.atan2(2 * (bend + sway * 0.5) * k, 1), l = 8.6 * (1.3 - k * 0.5); for (const s of i === n ? [0] : [-1, 1]) { c.save(); c.translate(x, y); c.rotate(dir + s * (0.92 - k * 0.2) + sway * s * 0.6); blade(c, l, l * 0.31, s * 0.12, lit + (s < 0 ? 0.08 : -0.05)); c.restore(); } }
}
/** ดอกเล็กสีม่วงอ่อน */
function bloom(c, r, rot) { c.save(); c.rotate(rot); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); const g = c.createRadialGradient(0, -r * 0.2, 0, 0, -r * 0.6, r * 0.8); g.addColorStop(0, '#C79BF2'); g.addColorStop(1, '#F6E6FF'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -r * 0.62, r * 0.42, r * 0.56, 0, 0, TAU); c.fill(); } c.fillStyle = '#FFE27A'; c.beginPath(); c.arc(0, 0, r * 0.3, 0, TAU); c.fill(); c.restore(); }

// กอ: [x, ครึ่งกว้าง, สูง, เมล็ดสุ่ม, ความสว่าง, ความยาวใบ]
const BACK = [[-44, 19, 30, 11, 0.36, 12], [45, 18, 28, 23, 0.32, 12], [2, 26, 58, 37, 0.33, 14], [-24, 23, 46, 41, 0.46, 13], [27, 22, 43, 59, 0.42, 13]];
const FRONT = [[-52, 12, 15, 71, 0.46, 9.5], [52, 12, 14, 83, 0.43, 9.5], [-32, 18, 25, 97, 0.6, 11.5], [34, 18, 24, 101, 0.56, 11.5], [1, 21, 19, 113, 0.55, 11]];
const SPRIGS = [[-35, 45, -0.36, 0.5], [-6, 66, -0.16, 0.5], [31, 57, 0.3, 0.46]];
const BLOOMS = [[-41, -17, 3.4, 0.3], [-27, -23, 2.7, 1.1], [40, -18, 3.1, 0.7], [12, -13, 2.6, 0.1]];
let art = null;
export function loadBush() { if (art) return; const of = (l) => l.map(([x, w, h, seed, base, leaf]) => ({ x, h, im: clump({ w, h, seed, base, leaf }) })); art = { back: of(BACK), front: of(FRONT) }; }

/** t = เวลา · rustle 0..1.5 = มีอะไรขยับข้างใน · part 0..1 = ตัวโผล่ขึ้นมา ใบแหวกออกข้าง */
export function drawBush(c, side, { t = 0, rustle = 0, part = 0 } = {}) {
  if (!art) loadBush();
  // ลมเดินเป็นคลื่นจากซ้ายไปขวา ตอนพุ่มสั่นแต่ละกอสะบัดไม่พร้อมกัน
  const sway = (x, i, k = 1) => (sin(t * 0.045 - x * 0.035) * 0.026 + sin(t * 0.097 + i * 1.9) * 0.011 + rustle * (sin(t * 0.52 + i * 2.1) * 0.085 + sin(t * 0.83 - x * 0.06) * 0.04)) * k + part * clamp(x / 30, -1, 1) * 0.13;
  const row = (list, off) => list.forEach((q, i) => { const j = i + off, b = 1 + sin(t * 0.045 - q.x * 0.035 + 1) * 0.014 + rustle * sin(t * 0.61 + j * 1.3) * 0.055; c.save(); c.translate(q.x + part * clamp(q.x / 30, -1, 1) * 2.4, 0); c.transform(1, 0, -sway(q.x, j), 1, 0, 0); c.rotate(sway(q.x, j) * 0.35); c.scale(2 - b, b); c.drawImage(q.im.cv, q.im.x, q.im.y, q.im.w, q.im.h); c.restore(); });
  if (side <= 0) {
    c.save(); c.scale(1, 0.09); const g = c.createRadialGradient(0, 0, 8, 0, 0, 70); g.addColorStop(0, 'rgba(22,70,40,.5)'); g.addColorStop(0.7, 'rgba(22,70,40,.26)'); g.addColorStop(1, 'rgba(22,70,40,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 70, 0, TAU); c.fill(); c.restore();
    SPRIGS.forEach(([x, len, bend, lit], i) => { c.save(); c.translate(x, -2); c.rotate(sway(x, i, 0.6)); sprig(c, len, bend, lit, sway(x, i, 2.6) + sin(t * 0.07 + i * 1.7) * 0.05); c.restore(); }); row(art.back, 0);
  }
  if (side >= 0) { row(art.front, 5); BLOOMS.forEach(([x, y, r, rot], i) => { const w = sway(x, 7 + (i > 1 ? 1 : 0)); c.save(); c.translate(x - y * w, y); bloom(c, r, rot + w * 2 + sin(t * 0.05 + i) * 0.08); c.restore(); }); }
}
/** ใบที่ปลิว: r = ขนาด · flip = พลิกตัวกลางอากาศ (-1..1) */
export function drawLeaf(c, r, flip = 1, lit = 0.6) { c.save(); c.scale(Math.abs(flip) < 0.14 ? 0.14 : flip, 1); c.translate(0, r * 1.3); blade(c, r * 2.5, r * 0.86, 0.16, lit + (flip < 0 ? -0.16 : 0.06)); c.restore(); }
