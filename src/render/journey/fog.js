// src/render/journey/fog.js
// ─────────────────────────────────────────────────────────────
// หมอกเป็นก้อนฟูของประตูปราสาท (ผู้ใช้ 31 ธ.ค. 2026: "ให้เหมือนน้องกระโดดเข้าไปในหมอก")
//   fogDoor   ม่านหมอกในช่องประตู ไหลวนช้า ๆ        fogFloor  หมอกเรี่ยพื้นไหลออกมาจากประตู
//   fogSwallow หมอกกลืนตัวน้องตอนพุ่งเข้าไป + แตกฟุ้งออกรอบจุดที่ชน
//   fogVeil   หมอกม้วนออกมาคลุมจอจนมิด แล้วแหวกออกสองข้าง (ตัวปิดฉากตอนสลับด่าน)
//   fogOut    หมอกที่ถูกพาออกมาตอนน้องกระโดดทะลุอีกฝั่ง
// ทุกตัวเป็นฟังก์ชันของเวลาที่ส่งมา · ก้อนหมอกอบเป็นภาพ 3 แบบครั้งเดียว
// ─────────────────────────────────────────────────────────────
import { VIEW } from '../../config.js';
import { coverExt, fillFullView } from '../cover-ext.js';
import { dot } from '../jungle.js';

const { W, H } = VIEW, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrap = (v, n) => ((v % n) + n) % n, ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); }, out = (k) => 1 - (1 - clamp(k)) ** 2.4;
const hash = (n) => { const s = sin(n * 91.7 + 47.3) * 43758.5453; return s - Math.floor(s); };

/** กลุ่มหมอก (เนื้ออยู่กลางภาพ เหลือขอบให้จางหมดก่อนถึงขอบภาพ): เนื้อบางฟุ้ง สว่างด้านบนนิด ๆ ไม่มีขอบก้อนชัดแบบเมฆ */
const CW = 384, CH = 272; let set = null;
function clouds() {
  if (set) return set; const low = dot('206,186,242', 'foglow'), mid = dot('234,224,253', 'fogmid'), top = dot('252,248,255', 'fogtop');
  return (set = [0, 1, 2].map((v) => {
    const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const c = cv.getContext('2d'), r = (n) => hash(v * 50 + n);
    const lump = (im, dx, dy, s, a, n, seed) => { c.globalAlpha = a; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = CW / 2 + (u - 0.5) * 164 + (r(seed + i) - 0.5) * 22 + dx, z = (30 + 26 * sin(u * Math.PI) + r(seed + i + 9) * 12) * s, y = CH / 2 + 12 - sin(u * Math.PI) * (18 + r(seed + i + 20) * 22) + dy; c.drawImage(im, x - z, y - z * 0.86, z * 2, z * 1.72); } };
    lump(low, 3, 12, 1.42, 0.55, 6, 1); lump(mid, 0, 2, 1.4, 0.62, 6, 30); lump(top, -5, -8, 1.12, 0.42, 6, 60); lump(top, -8, -14, 0.7, 0.26, 7, 90); return cv;
  }));
}
/** warm = อบไว้ก่อนใช้ */
export const warmFog = () => void clouds();
function cloud(c, i, x, y, w, a, flip = false, rot = 0) {
  if (a < 0.006) return; const im = clouds()[((i % 3) + 3) % 3], h = (w *= CW / 256) * CH / CW; c.globalAlpha = Math.min(1, a);
  if (!flip && !rot) return c.drawImage(im, x - w / 2, y - h / 2, w, h); c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (flip) c.scale(-1, 1); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
}

/** ในช่องประตู (พิกัดของประตู: พื้น = 0 · r ครึ่งกว้าง · dy แนวเริ่มโค้ง ติดลบ) — คนเรียก clip ช่องประตูให้แล้ว */
export function fogDoor(c, r, dy, t) {
  const top = dy - r, g = c.createLinearGradient(0, top, 0, 0); g.addColorStop(0, '#6A45B4'); g.addColorStop(0.42, '#9C78DC'); g.addColorStop(1, '#D8C4F6'); c.fillStyle = g; c.fillRect(-r - 4, top - 4, r * 2 + 8, -top + 8);
  // หลัง → หน้า: ยิ่งหน้ายิ่งใหญ่ สว่าง และต่ำลง ไหลสวนทางกัน
  for (let row = 0; row < 5; row++) {
    const y = top * (0.86 - row * 0.2), w = r * (1.5 + row * 0.22), go = t * (7 + row * 3.4) * (row % 2 ? 1 : -1), span = r * 4.2;
    for (let i = 0; i < 3; i++) { const x = wrap(go + i * span / 3 + row * 31, span) - span / 2; cloud(c, row + i, x, y + sin(t * 0.9 + i * 2.1 + row) * r * 0.08, w, 0.42 + row * 0.13, (row + i) % 2 === 1); }
  }
  c.globalAlpha = 1;
}
/** หมอกเรี่ยพื้นไหลจากประตู (x, y) มาทางซ้าย · k = เปิดแค่ไหน · front = แถวหน้าตัวน้อง */
export function fogFloor(c, x, y, k, t, front = false) {
  if (k <= 0) return; const e = ease(k), n = front ? 5 : 9; c.save();
  for (let i = 0; i < n; i++) { const p = wrap(t * (front ? 0.13 : 0.16) + i / n + (front ? 0.07 : 0), 1), a = sin(p * Math.PI) ** 0.8, reach = front ? 210 : 330; cloud(c, i, x + 26 - p * reach * (0.55 + 0.45 * e), y - (front ? 0 : 9) - sin(p * 4 + i * 1.7) * 5 - (i % 3) * 4, (front ? 84 : 104) + p * 92, a * e * (front ? 0.5 : 0.72), i % 2 === 1); }
  c.restore();
}

const SPLASH = Array.from({ length: 16 }, (_, i) => ({ a: -Math.PI * (0.06 + 0.88 * hash(i + 3)) + (i % 4 === 3 ? Math.PI * 0.95 : 0), far: 74 + hash(i + 20) * 104, w: 74 + hash(i + 40) * 58, late: hash(i + 60) * 0.14, spin: (hash(i + 80) - 0.5) * 1.6 }));
/**
 * กลืนตัวน้องที่ (x, y) กลางช่องประตู · k 0..1 หมอกปิดตัวน้องแค่ไหน · hit = วินาทีหลังตัวพุ่งชนหมอก (ติดลบ = ยังไม่ถึง)
 * inDoor(fn) = วาดเฉพาะในช่องประตู
 * ก้อนที่ฟุ้งลงล่างหยุดก่อนถึงขอบฉาก (แถวล่างสุดถูกยืดเป็นส่วนต่อจอ iPad ถ้ามีหมอกแตะจะเป็นแถบตั้ง)
 */
export function fogSwallow(c, x, y, s, { k, hit, t }, inDoor) {
  if (k > 0) inDoor(() => {
    const e = ease(k); for (let i = 0; i < 12; i++) { const q = i / 12, a = q * TAU + t * 0.5, d = (1 - e * 0.72) * 104 * s, late = clamp(e * 1.4 - (i % 4) * 0.16); cloud(c, i, x + cos(a) * d * 0.62, y + 18 * s + sin(a) * d * 0.9, (104 + (i % 3) * 26) * s, late * 0.86, i % 2 === 1); }
    for (let i = 0; i < 3; i++) cloud(c, i, x + (i - 1) * 24 * s, y + (18 - i * 26) * s, 178 * s, clamp(e * 1.7 - 0.7), i === 1);
  });
  if (hit > 0) { c.save(); for (let i = 0; i < 6; i++) cloud(c, i, x + (i % 2 ? 1 : -1) * (58 + (i % 3) * 9) * s, y + (44 - i * 24) * s, (150 + (i % 3) * 22) * s, clamp(hit * 6 - i * 0.08) * 0.86, i % 2 === 1); c.restore(); }      // หมอกล้นทับขอบวงกบ ไม่ให้เห็นช่องประตูเป็นเส้นคม
  if (hit > 0 && hit < 1.15) { c.save(); for (let i = 0; i < SPLASH.length; i++) { const q = SPLASH[i], p = clamp((hit - q.late) / 0.95); if (p <= 0 || p >= 1) continue; const go = 1 - (1 - p) ** 3.2, a = q.a + q.spin * go * 0.5, w = q.w * s * (0.55 + go * 0.95); cloud(c, i, x + cos(a) * q.far * go * s * 1.3, Math.min(y + 16 * s + sin(a) * q.far * go * s - go * 10, H - w * 0.5), w, 0.98 * (1 - p) ** 1.1 * clamp(p * 9), i % 2 === 1, q.spin * go * 0.35); } c.restore(); }
}

const ROLL = Array.from({ length: 22 }, (_, i) => ({ a: (i / 22) * TAU + hash(i) * 0.4, far: 0.18 + 0.95 * Math.sqrt((i * 0.618) % 1), w: 330 + hash(i + 11) * 210, late: ((i * 0.618) % 1) * 0.42 }));
/** หมอกคลุมจอ: k 0 → 1 = ม้วนออกจาก (x, y) จนมิด · back = แหวกออกสองข้างแล้วบางลง (k 1 → 0) */
export function fogVeil(c, x, y, k, back, t = 0) {
  if (k <= 0) return; c.save(); const e = coverExt(c), full = k >= 0.999, g = c.createLinearGradient(0, -e.top, 0, H + e.bottom); g.addColorStop(0, '#CDB6F0'); g.addColorStop(0.5, '#F1E8FD'); g.addColorStop(1, '#D3BDF3');
  const base = full ? 1 : back ? ease(k * 1.15 - 0.1) : ease((k - 0.42) / 0.5); if (base > 0.004) { c.globalAlpha = base; c.fillStyle = g; fillFullView(c, W, H); }
  const mx = W / 2, my = H / 2;
  for (let i = 0; i < ROLL.length; i++) {
    const q = ROLL[i];
    if (back) { const go = 1 - k, tx = mx + cos(q.a) * q.far * 560, side = tx < x ? -1 : 1; cloud(c, i, tx + side * out(go) * (190 + q.far * 240), my + sin(q.a) * q.far * 270 - go * 26, q.w * (1 + go * 0.4), clamp(k * 1.7 - q.late * 0.9) * 0.95, i % 2 === 1); }
    else { const p = clamp((k - q.late * 0.7) / 0.62); if (p <= 0) continue; const go = out(p), w = q.w * (0.24 + 0.86 * go); cloud(c, i, x + (mx + cos(q.a) * q.far * 560 - x) * go, y + (my + sin(q.a) * q.far * 270 - y) * go + sin(t * 2 + i) * 4, w, clamp(p * 5) * 0.96, i % 2 === 1, (1 - go) * (i % 2 ? 0.6 : -0.6)); }
  }
  c.restore();
}
/** อีกฝั่ง: หมอกถูกลากออกมาจากประตู (x, y) ตามตัวน้อง · t = วินาทีตั้งแต่กระโดดออก */
export function fogOut(c, x, y, t, front) {
  const L = 1.5; if (t <= 0 || t >= L + 0.4) return; c.save();
  for (let i = front ? 0 : 1; i < 16; i += 2) { const p = clamp((t - hash(i + 5) * 0.4) / L); if (p <= 0 || p >= 1) continue; const go = out(p), up = hash(i + 15); cloud(c, i, x - 8 + go * (44 + hash(i + 25) * 150), y - 14 - up * 92 * (1 - go * 0.45) - sin(go * 3) * 10, 62 + go * 92 + up * 24, 0.86 * (1 - p) ** 1.2 * clamp(p * 8), i % 4 > 1, (up - 0.5) * go * 0.5); }
  c.restore();
}
