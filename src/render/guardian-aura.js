/**
 * ออร่าผู้คุ้มครองของปลาปักเป้าที่ว่ายนำหน้าน้อง (fish-train.js เรียก)
 *   drawGuardian แสงทองนุ่มกับแฉกแสงหมุนช้า ๆ อยู่ข้างหลังปลา ไม่มีอะไรบังหน้าตัวปลา
 *   drawGuardShield โล่แสงโค้งบาง ๆ กางหน้าน้อง (x, y = กลางตัวน้อง) · flash 0..1 = วาบตอนรับการชน
 *   drawGuardBurst โล่แตกออกตอนรับการชน (t = เฟรมหลังโดน)
 * รัศมี โล่ = ภาพแคชอย่างละภาพ คิดทีละจุดครั้งเดียว · เส้นใช้ soft-ribbon.js · ไม่มี shadowBlur
 */
import { glowMote } from './entities.js';
import { softInk } from './soft-ribbon.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const GOLD = ['#FFC94F', '#FFF6D2'], { ribbon, swirl, spark } = softInk({ main: [255, 178, 40], light: [255, 228, 142], peach: [255, 168, 120], white: [255, 253, 236] });
const bell = (d, w) => Math.exp(-(d * d) / (w * w));

/** ภาพแคช: at(x, y) → [r, g, b, a 0..1] ในพิกัด -1..1 */
const ART = {};
function plate(name, px, at) {
  if (ART[name]) return ART[name]; const cv = document.createElement('canvas'); cv.width = cv.height = px; const g = cv.getContext('2d'), im = g.createImageData(px, px), d = im.data;
  for (let j = 0, o = 0; j < px; j++) for (let i = 0; i < px; i++, o += 4) { const q = at((i + 0.5) / px * 2 - 1, (j + 0.5) / px * 2 - 1); if (!q || q[3] <= 0.003) continue; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = Math.min(1, q[3]) * 255; }
  g.putImageData(im, 0, 0); return (ART[name] = cv);
}
const stamp = (c, cv, x, y, r, a, rot = 0) => { if (a <= 0.01 || r <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(cv, -r, -r, r * 2, r * 2); c.restore(); };
/** รัศมีข้างหลัง: แฉกแสงนุ่มยาวสั้นสลับกัน */
const rays = () => plate('rays', 220, (x, y) => { const r = Math.hypot(x, y), t = Math.atan2(y, x), long = 0.72 + 0.28 * cos(t * 5), k = clamp(1 - r / long), ray = (0.5 + 0.5 * cos(t * 10)) ** 2.2; return [255, mix(196, 240, k), mix(70, 170, k), k ** 1.15 * (0.2 + 0.8 * ray)]; });
/** โล่โค้ง: กางครอบทั้งน้องและปลา ขอบนอกสว่างหนากลางเรียวปลาย ด้านในเป็นม่านแสงลายเกล็ดปลาจางเข้าหาน้อง · R = รัศมีเป็นหน่วยเกม */
const R = 102, FROM = -1.3, TO = 0.5, VIEW = 1.06;
const shield = () => plate('shield', 640, (x, y) => {
  const r = Math.hypot(x, y) * R * VIEW, u = (Math.atan2(y, x) - FROM) / (TO - FROM); if (u <= 0 || u >= 1 || r > R + 4) return null;
  const ends = sin(Math.PI * u) ** 1.5, wide = 8 + 34 * ends, deep = clamp((R - r) / wide), veil = (1 - deep) ** 1.7, in1 = clamp((R - r + 1) / 2);
  const row = (R - r) / 8.4, odd = Math.floor(row) % 2, col = u * 15 + odd * 0.5, fx = (col - Math.floor(col)) - 0.5, fy = row - Math.floor(row), scale = bell(Math.hypot(fx, fy * 0.86) - 0.48, 0.13) * (1 - deep) ** 1.2 * in1;
  const w = 0.7 + 2.4 * ends, rim = bell(r - (R - w), w), k = clamp(rim + scale * 0.5);
  return [255, mix(214, 253, k), mix(118, 230, k), ends * (rim * 0.8 + veil * 0.34 * in1 + scale * 0.3)];
});

/** วาดโล่เฉพาะส่วนที่มีแสง (สามในสี่ของภาพว่างเปล่า) */
function drawArc(c, x, y, z, a) { const s = shield(), n = s.width, u = Math.round(n * 0.59), h = Math.round(n * 0.75), k = z * VIEW * 2 / n; c.save(); c.globalAlpha *= a; c.drawImage(s, u, 0, n - u, h, x + (u - n / 2) * k, y - (n / 2) * k, (n - u) * k, h * k); c.restore(); }

/** ปลา + ออร่าข้างหลัง (ผู้ใช้สั่ง 30 ธ.ค.: เอาแค่แสงพื้นหลัง ห้ามมีปีก ฟอง หรือเส้นห่อตัวปลา) · r = รัศมีปลา · a = ความเข้ม 0..1 · fish = ฟังก์ชันวาดตัวปลา */
export function drawGuardian(c, x, y, r, f, a, fish) {
  if (a > 0.02) {
    const beat = 1 + sin(f * 0.09) * 0.05; glowMote(c, x, y, r * 4.4 * beat, 'guard', GOLD, 0.7 * a); glowMote(c, x, y, r * 3 * beat, 'guard', GOLD, 0.28 * a); stamp(c, rays(), x, y, r * 3.9 * (1 + sin(f * 0.06) * 0.05), 0.6 * a, f * 0.011); stamp(c, rays(), x, y, r * 2.8 * (1 - sin(f * 0.06) * 0.05), 0.4 * a, -f * 0.015 + 0.3);          // ผู้ใช้สั่งลดแสงลง 30 ธ.ค.
  }
  fish();
}

/** โล่แสงหน้าน้อง */
export function drawGuardShield(c, x, y, f, a, flash = 0) {
  if (a <= 0.02) return; const s = 1 + sin(f * 0.07) * 0.012 + flash * 0.1, z = R * s, lit = a * (0.72 + sin(f * 0.07) * 0.1 + flash * 0.4);
  drawArc(c, x, y, z, clamp(lit)); if (flash > 0.02) drawArc(c, x, y, z, flash * a);
  const q = (f * 0.011) % 1.35;          // แสงไหลลงตามขอบโล่
  if (q < 1) { const t = mix(FROM + 0.12, TO - 0.6, q); swirl(c, x, y, z * 0.965, z * 0.965, t, 0.5, 1.7, a * sin(q * Math.PI) * 0.9, { soft: 0, thin: true, body: 'light' }); }
}

/** โล่แตก: เรียกสองครั้ง หลังตัวน้อง (-1) = แสงวาบ แล้วหน้าตัวน้อง (1) = กลีบแสงโค้งแผ่ไปข้างหน้า ประกายกระจาย */
export const BURST = 26;
export function drawGuardBurst(c, x, y, t, side) {
  const k = clamp(t / BURST); if (k <= 0 || k >= 1) return; const o = 1 - (1 - k) ** 3, a = clamp((1 - k) * 1.7);
  if (side < 0) { glowMote(c, x, y, 84 * (0.6 + o * 0.5), 'guard', GOLD, a * 0.85); if (t < 8) glowMote(c, x, y, 56, 'guard', GOLD, 1 - t / 8); stamp(c, rays(), x, y, 50 + 62 * o, a * 0.85, t * 0.03); return; }
  for (let i = 0; i < 9; i++) {          // กลีบแสง: พุ่งออกจากปลาแล้วม้วนโค้ง ยาวสั้นไม่เท่ากัน
    const r0 = -2.3 + i * 0.56, far = i % 2 ? 0.76 : 1.08, pts = []; for (let j = 0; j <= 12; j++) { const u = j / 12, d = mix(20 + 40 * o, 30 + 78 * o * far, u), r = r0 + k * 0.7 + (i < 4 ? -1 : 1) * u ** 1.3 * 0.8 * o; pts.push([x + cos(r) * d, y + sin(r) * d, Math.max(0.05, (i % 2 ? 2.6 : 3.8) * sin(Math.PI * u ** 0.8) * (1 - k) ** 0.7)]); } ribbon(c, pts, { a, both: true, body: i % 3 === 1 ? 'peach' : 'main', soft: 0.5 });
  }
  for (let i = 0; i < 12; i++) { const r = i * 2.4, d = 22 + (i % 4) * 9 + 62 * o; spark(c, x + cos(r) * d, y + sin(r) * d + k * k * 16, (5 + (i % 3) * 2.6) * (1 - k), r + k * 2, a, i % 3 ? 'white' : 'light'); }
}
