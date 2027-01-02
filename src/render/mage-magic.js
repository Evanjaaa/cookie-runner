/**
 * เวทม่วงของด่าน 2 (blossom-mage.js เรียก) — จุดม่วงเหนือหัวน้อง และเวทย้อนกลับ 3 ลูกพุ่งใส่เจ้าปลีกล้วย
 *   drawDot จุดนับการหลบ · boltPath เส้นทางลูกที่ i · drawBolt ลูกเวท + หางริบบิ้น · drawGather รวมพลัง · drawImpact ระเบิดตอนโดน · drawAura ริบบิ้นวนรัดตัว
 *   drawSeal วงเตือนบนพื้น · drawSwoosh เส้นสะบัดมือ
 * ผู้ใช้สั่ง 30 ธ.ค.: เส้นต้องพลิ้ว ไม่แข็ง → ทุกเส้นเป็น ribbon() (soft-ribbon.js) หัวท้ายเรียว ขอบฟุ้ง ไล่สี ห้ามใช้ stroke ความหนาเท่ากันทั้งเส้น หรือเส้นประ
 * พิกัดเป็นจอทั้งหมด · ภาพแสงแคชไว้ (glowMote, ball) ไม่มี shadowBlur
 */
import { GROUND_Y } from '../config.js';
import { glowMote } from './entities.js';
import { softInk } from './soft-ribbon.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
export const VIOLET = ['#A63DFF', '#EBCBFF'];
const VIO = [150, 62, 255], LILAC = [214, 164, 255], { ribbon, swirl, spark } = softInk({ main: VIO, violet: VIO, light: LILAC, lilac: LILAC, pink: [255, 150, 236], white: [255, 244, 255] });

/** ลูกแก้วม่วง (แคชภาพเดียว) */
let ballArt = null;
function ball(c, x, y, r) {
  if (!ballArt) {
    ballArt = document.createElement('canvas'); ballArt.width = ballArt.height = 96; const g = ballArt.getContext('2d'); g.translate(48, 48); g.scale(44, 44); const body = g.createRadialGradient(-0.28, -0.34, 0.04, 0, 0, 1);
    for (const [k, col] of [[0, '#FBEFFF'], [0.22, '#E2B4FF'], [0.58, '#A848FF'], [0.86, '#7A1FD6'], [1, '#6417B8']]) body.addColorStop(k, col); g.fillStyle = body; g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill();
    const rim = g.createRadialGradient(-0.12, -0.36, 0.78, -0.12, -0.36, 1.32); rim.addColorStop(0, 'rgba(255,176,246,0)'); rim.addColorStop(0.62, 'rgba(255,176,246,.6)'); rim.addColorStop(1, 'rgba(255,176,246,.1)'); g.fillStyle = rim; g.beginPath(); g.arc(0, 0, 0.95, 0, TAU); g.fill();          // แสงสะท้อนขอบล่าง
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(-0.34, -0.42, 0.24, 0.16, -0.7, 0, TAU); g.fill();
  }
  const k = r * 96 / 88; c.drawImage(ballArt, x - k, y - k, k * 2, k * 2);
}

/** จุดม่วง 1 ดวง · on = ได้แล้ว (ไม่ใช่ = จุดจางบอกว่ายังขาด) */
export function drawDot(c, x, y, { on = true, r = 7.6, f = 0, a = 1 } = {}) {
  if (a <= 0.02 || r <= 0) return; c.save(); c.globalAlpha *= a;
  if (on) { glowMote(c, x, y, r * (2.6 + sin(f * 0.16 + x * 0.1) * 0.25), 'mage', VIOLET, 0.8); ball(c, x, y, r); const k = (f * 0.012 + x * 0.013) % 1; spark(c, x + r * 0.75, y - r * 0.8, r * 0.85 * sin(k * Math.PI), k * 1.4, 0.95); }
  else { const g = c.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(0.72, 'rgba(240,222,255,.5)'); g.addColorStop(1, 'rgba(150,62,255,.62)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
  c.restore();
}

/** เส้นทางโค้งลูกที่ i จาก (x0,y0) ถึงตัวมัน: โค้งสูงข้ามหัว · เฉียดพื้น · ตรงกลาง — สองลูกแรกอ้อมไปวกเข้าข้างหลัง */
export function boltPath(i, x0, y0, x1, y1, k) {
  const d = x1 - x0, [ax, ay, bx, by] = [[x0 + d * 0.35, y0 - 150, x1 + 170, y1 - 150], [x0 + d * 0.3, GROUND_Y + 6, x1 + 190, GROUND_Y - 6], [x0 + d * 0.3, y0 + 60, x1 - d * 0.25, y1 - 90]][i % 3], q = 1 - k;
  return [q * q * q * x0 + 3 * q * q * k * ax + 3 * q * k * k * bx + k * k * k * x1, Math.min(GROUND_Y - 10, q * q * q * y0 + 3 * q * q * k * ay + 3 * q * k * k * by + k * k * k * y1)];
}
/** ลูกเวท + หาง: ริบบิ้นใหญ่พลิ้ว มีสายไหมสองเส้นพันเกลียว ละอองดาวร่วงตามทาง · tail → head = ช่วงของเส้นทางที่หางกินอยู่ */
export function drawBolt(c, path, tail, head, f, seed = 0, r = 9) {
  const N = 22, base = []; for (let i = 0; i <= N; i++) base.push(path(mix(tail, head, i / N)));
  let long = 0; const nor = base.map((p, i) => { const a = base[Math.max(0, i - 1)], b = base[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; if (i) long += Math.hypot(p[0] - base[i - 1][0], p[1] - base[i - 1][1]); return [-dy / d, dx / d]; });
  const live = clamp(long / 70), wave = (amp, wide, freq, ph, grow) => base.map(([x, y], i) => { const u = i / N, o = sin(u * freq - f * 0.38 + ph) * amp * live * sin(Math.PI * u ** 0.8), w = wide * live * (grow ? u ** 1.5 * (1 - 0.35 * u ** 8) : sin(Math.PI * u) ** 0.9); return [x + nor[i][0] * o, y + nor[i][1] * o, Math.max(0.05, w)]; });
  if (long > 3) { ribbon(c, wave(14, 1.7, 8.5, seed + 2.1, false), { a: 0.9, body: 'pink', soft: 0, thin: true, both: true }); ribbon(c, wave(7, r * 0.72, 7, seed, true), { soft: 1.1 }); ribbon(c, wave(15, 1.4, 8.5, seed + 5.2, false), { a: 0.95, body: 'lilac', soft: 0, thin: true, both: true }); }
  for (let i = 0; i < 8; i++) { const u = ((i * 0.37 + seed * 0.13 - f * 0.021) % 1 + 1) % 1, j = Math.round(u * N), [x, y] = base[j], s = sin(i * 4.1 + seed) * 13 * (1.2 - u), q = sin((f * 0.09 + i * 0.7) % Math.PI); spark(c, x + nor[j][0] * s, y + nor[j][1] * s + (1 - u) * 7, (2.4 + (i % 3) * 1.5) * q * live, i + f * 0.04, 0.9, i % 3 ? 'white' : 'pink'); }
  if (head < 1) { const [x, y] = base[N]; glowMote(c, x, y, r * 3.6, 'mage', VIOLET, 0.95); glowMote(c, x, y, r * 2, 'mage', VIOLET, 0.7); ball(c, x, y, r); spark(c, x, y, r * (2 + sin(f * 0.5) * 0.3), f * 0.09, 0.85); }
}
/** รวมพลังเหนือหัวน้อง: ริบบิ้นหมุนวนเข้าหาศูนย์กลาง ละอองไหลเข้า (k 0..1) */
export function drawGather(c, x, y, k, f) {
  const a = clamp(k * 4) * clamp((1 - k) * 5), z = mix(1.5, 0.82, clamp(k * 1.5)); glowMote(c, x, y, 54 * (0.6 + k * 0.6), 'mage', VIOLET, 0.7 * a);
  for (let i = 0; i < 3; i++) swirl(c, x, y, 38 * z, 19 * z, f * 0.19 + i * TAU / 3, 2.3, 2.6, a, { lead: true, spiral: 1.5, body: i === 1 ? 'pink' : 'violet', soft: 0.8 });
  for (let i = 0; i < 11; i++) { const q = (k * 1.7 + i * 0.31) % 1, t = i * 2.4 + q * 2.2, d = 66 * (1 - q), s = sin(q * Math.PI) * a; if (i % 3) glowMote(c, x + cos(t) * d, y + sin(t) * d * 0.7, 3 + q * 5, 'mage', VIOLET, s); else spark(c, x + cos(t) * d, y + sin(t) * d * 0.7, 5.5 * s, t, s); }
}
/** โดนตัว: แสงวาบ ริบบิ้นแตกออกเป็นวงโค้งเหมือนกลีบ คลื่นกระแทกหนาบางไม่เท่ากัน ดาวกระจาย (t = เฟรมหลังโดน) · big = ลูกสุดท้าย */
export const IMPACT = 30;
export function drawImpact(c, x, y, t, seed, big) {
  const k = clamp(t / IMPACT); if (k >= 1) return; const z = big ? 1.5 : 1, o = 1 - (1 - k) ** 3, a = clamp((1 - k) * 1.6); glowMote(c, x, y, 66 * z * (1 - k * 0.45), 'mage', VIOLET, a * (1 - k * 0.4)); if (t < 9) glowMote(c, x, y, 40 * z, 'mage', VIOLET, 1 - t / 9);
  for (let i = 0; i < 3; i++) swirl(c, x, y, (10 + 26 * o) * z, (10 + 25 * o) * z, seed + i * TAU / 3 + k * 1.3, 1.9, 3.8 * z * (1 - k) ** 0.8, a, { soft: 0.8 });
  const n = big ? 9 : 6; for (let i = 0; i < n; i++) {          // กลีบแสง: พุ่งออกแล้วโค้งม้วนไปทางเดียวกัน
    const r0 = i / n * TAU + seed, far = (i % 2 ? 0.8 : 1.08) * z, pts = []; for (let j = 0; j <= 12; j++) { const u = j / 12, d = mix(14 + 32 * o, 24 + 70 * o * far, u), r = r0 + k * 1.1 + u ** 1.25 * 1.05 * o; pts.push([x + cos(r) * d, y + sin(r) * d, Math.max(0.05, 3.3 * z * sin(Math.PI * u ** 0.8) * (1 - k) ** 0.7)]); } ribbon(c, pts, { a, both: true, body: i % 3 ? 'violet' : 'pink', soft: 0.6 });
  }
  for (let i = 0; i < n + 3; i++) { const r = i * 2.4 + seed, d = (18 + (i % 4) * 9 + 46 * o) * z; spark(c, x + cos(r) * d, y + sin(r) * d + k * k * 18, (4 + (i % 3) * 2.4) * z * (1 - k), r + k * 2, a, i % 3 ? 'white' : 'pink'); }
  if (t < 9) spark(c, x, y, (big ? 58 : 38) * (1 - t / 11), seed + t * 0.05, 0.95);
}
/** ริบบิ้นเวทไต่วนรอบตัวมันหลังโดน: เรียกสองครั้ง หลังตัว (-1) แล้วหน้าตัว (1) · a = ความเข้ม */
export function drawAura(c, x, y, a, f, side) {
  if (a <= 0.02) return; if (side < 0) glowMote(c, x, y, 80, 'mage', VIOLET, 0.6 * a);
  for (let i = 0; i < 3; i++) { const q = (f * 0.014 + i / 3) % 1, w = 29 + sin(q * Math.PI) * 15; swirl(c, x, y + 38 - q * 78, w, w * 0.3, f * 0.13 + i * 2.1, 4.4, 3.4, a * sin(q * Math.PI) ** 0.7, { body: i === 1 ? 'pink' : 'violet', soft: 0.7 }, side, 15); }
  if (side > 0) for (let i = 0; i < 9; i++) { const q = (f * 0.02 + i * 0.29) % 1, u = x + sin(i * 2.6 + f * 0.05) * 40, v = y + 40 - q * 98, s = sin(q * Math.PI) * a; if (i % 2) glowMote(c, u, v, 7 * (1 - q * 0.4), 'mage', VIOLET, s); else spark(c, u, v, 5 * s, q * 3 + i, s, i % 4 ? 'pink' : 'white'); }
}
/** พลังไหลเข้ามือตอนง้าง (k 0..1) */
export function drawCharge(c, x, y, k, f) { glowMote(c, x, y, 34 * k, 'mage', VIOLET, 0.8 * k); for (let i = 0; i < 2; i++) swirl(c, x, y, 21, 17, f * 0.3 + i * Math.PI, 2, 1.7, k, { lead: true, spiral: 1.7, soft: 0.5, body: i ? 'pink' : 'violet' }); for (let i = 0; i < 6; i++) { const q = (f * 0.09 + i * 0.37) % 1, t = i * 2.2 + q * 1.6, d = 34 * (1 - q); glowMote(c, x + cos(t) * d, y + sin(t) * d, 2 + q * 4, 'mage', VIOLET, sin(q * Math.PI) * clamp(k * 2)); } }
/** เส้นสะบัดมือตอนปล่อย (t = เฟรมหลังปล่อย) */
export function drawSwoosh(c, x, y, t) { const k = clamp(t / 13); if (k <= 0 || k >= 1) return; const e = 1 - (1 - k) ** 3; for (const [d, w, body, lag] of [[30, 4.4, 'violet', 0], [22, 2, 'pink', 0.1]]) swirl(c, x + 18, y - 2, d, d, -1.3 - 2.9 * clamp(e * 1.2 - 0.42 - lag), -2.9 * mix(0.35, 0.5, sin(k * Math.PI)), w, (1 - k) ** 0.8, { body, soft: 0.7 }); }
let pool = null;
/** วงเตือนบนพื้น: แอ่งแสง + ริบบิ้นไหลวนตามขอบ + ไอเวทพลิ้วขึ้น · w = ครึ่งกว้าง · lit = ความแรงของไอเวท (จางตอนกับดักผุด) */
export function drawSeal(c, x, y, w, f, lit) {
  const beat = 1 + sin(f * 0.45) * 0.045, h = 10.5, W = w * 1.18 * beat, H = h * 1.18 * beat;
  if (!pool) { pool = document.createElement('canvas'); pool.width = 256; pool.height = 64; const q = pool.getContext('2d'); q.scale(128, 32); q.translate(1, 1); const g = q.createRadialGradient(0, 0, 0.08, 0, 0, 1); for (const [k, col] of [[0, 'rgba(248,232,255,.82)'], [0.5, 'rgba(204,140,255,.66)'], [0.8, 'rgba(146,56,246,.72)'], [1, 'rgba(146,56,246,0)']]) g.addColorStop(k, col); q.fillStyle = g; q.fillRect(-1, -1, 2, 2); }
  c.drawImage(pool, x - W, y - H, W * 2, H * 2);
  for (let i = 0; i < 3; i++) swirl(c, x, y, w * beat, h * beat, f * 0.07 + i * TAU / 3, 2.5, 2.3, 1, { soft: 0 }); swirl(c, x, y, w * 0.6, h * 0.6, -f * 0.1, 3.6, 1.4, 0.9, { body: 'pink', soft: 0 });
  if (lit <= 0.02) return; const n = 4; for (let i = 0; i < n; i++) { const q = (f * 0.016 + i * 0.37) % 1, x0 = x + (i / (n - 1) - 0.5) * w * 1.5, pts = []; for (let j = 0; j <= 10; j++) { const u = j / 10; pts.push([x0 + sin(u * 4.2 - f * 0.1 + i * 1.9) * 7 * u, y - 4 - (q * 26 + u * 62), Math.max(0.05, 3.4 * sin(Math.PI * u) * (1 - u * 0.4))]); } ribbon(c, pts, { a: lit * sin(q * Math.PI) * 0.85, both: true, soft: 0.8, body: i % 2 ? 'lilac' : 'violet' }); }
  for (let i = 0; i < 6; i++) { const k = (f * 0.02 + i * 0.37) % 1; spark(c, x + sin(i * 2.4) * w * 0.8, y - k * 78, 4.6 * sin(k * Math.PI), k * 3 + i, lit * sin(k * Math.PI), i % 2 ? 'pink' : 'white'); }
}
