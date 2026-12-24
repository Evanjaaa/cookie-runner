// src/town/potion/fx.js
// ─────────────────────────────────────────────────────────────
// ฤทธิ์น้ำยาที่ออกอยู่ตอนนี้ (เวลาที่เหลือ เก็บในเครื่อง แยกตามบัญชี) + ขนาดตัวที่ค่อย ๆ ยืด/หด
//   + เม็ดเอฟเฟกต์ตามตัว: ฝุ่นดาว (เหมียวซิ่ง) ฟองสบู่ (ฟองสบู่) — ใช้ทั้งตัวเราและเพื่อนในห้อง
// เม็ดทุกเม็ดอยู่ในพิกัดฉาก น้องเดินผ่านไปแล้วเม็ดค้างอยู่ที่เดิม
// ─────────────────────────────────────────────────────────────
import { POTIONS, potion, LASTS, MAX_LEFT, fxOf } from './potions.js';
import { sprite } from './art.js';

// ── เวลาที่เหลือ ────────────────────────────────────────────────
const KEY = 'cookie-runner:town-potion';
let on = {}, who = null;   // on = { รหัสน้ำยา: เวลาหมดฤทธิ์ (ms) }
/** เรียกหลังรู้แล้วว่าเป็นบัญชีไหน (โหมดทดลอง = '') — เครื่องเดียวหลายบัญชีไม่ปนกัน */
export function restore(id) {
  who = String(id || '');
  try {
    const m = JSON.parse(localStorage.getItem(KEY) || 'null'), now = Date.now();
    if (m?.u === who) for (const p of POTIONS) { const t = +m.on?.[p.id]; if (t > now && t - now <= MAX_LEFT) on[p.id] = Math.max(on[p.id] || 0, t); }   // เกิน 1 ชม. = นาฬิกาเครื่องถูกเลื่อน ไม่นับ
  } catch { /* โหมดส่วนตัว: อยู่ได้เท่าที่เปิดหน้านี้ */ }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify({ u: who || '', on })); } catch { /* โหมดส่วนตัว */ } }
export const left = (id) => Math.max(0, (on[id] || 0) - Date.now());
export const active = () => POTIONS.filter((p) => left(p.id) > 0).map((p) => p.id);
/** ดื่มต่อได้อีกขวดไหม (รวมไม่เกิน MAX_LEFT) */
export const canDrink = (id) => left(id) + LASTS <= MAX_LEFT;
/** น้ำยาที่ออกฤทธิ์อยู่ซึ่งใช้พร้อมขวดนี้ไม่ได้ (ยักษ์ ↔ จิ๋ว) */
export const rival = (id) => POTIONS.find((q) => q.id !== id && q.slot === potion(id).slot && left(q.id) > 0) || null;
export function drink(id) {
  const r = rival(id);
  if (r) delete on[r.id];
  on[id] = Date.now() + left(id) + LASTS;
  save();
}
export function stopDrink(id) { delete on[id]; save(); }
export const myFx = () => fxOf(active());
/** ขวดที่เพิ่งหมดฤทธิ์ตั้งแต่ถามครั้งก่อน */
export function expired() {
  const now = Date.now(), out = Object.keys(on).filter((id) => on[id] <= now);
  if (out.length) { for (const id of out) delete on[id]; save(); }
  return out;
}

// ── ขนาดตัว ────────────────────────────────────────────────────
/** สปริงนุ่ม ๆ: โตเลยเป้านิดเดียวแล้วเด้งกลับ · z = { s, v } */
export function stepSize(z, want, dt) {
  if (z.s === want && !z.v) return z.s;
  const n = Math.min(4, Math.ceil(dt)), h = Math.min(dt, 8) / n;
  for (let i = 0; i < n; i++) { z.v += ((want - z.s) * 0.03 - z.v * 0.22) * h; z.s += z.v * h; }
  if (Math.abs(want - z.s) < 0.002 && Math.abs(z.v) < 0.002) { z.s = want; z.v = 0; }
  return z.s;
}

// ── เม็ดเอฟเฟกต์ ────────────────────────────────────────────────
const MAX = 180, parts = [], R = (a, b) => a + Math.random() * (b - a);
const add = (p) => { if (parts.length < MAX) parts.push({ age: 0, rot: 0, spin: 0, sway: 0, ph: R(0, 6), ...p }); };
export function clearFx() { parts.length = 0; }
/** b = { x, y (เท้า), dir, moving, run, air, size } · m = ตัวจำจังหวะปล่อยของตัวนั้น { a, b, air } */
export function emitFx(m, b, fx, dt) {
  const s = b.size;
  const step = Math.min(40, Math.abs(b.x - (m.x ?? b.x)));   // ระยะที่ขยับเฟรมนี้ — ฝุ่นดาวถี่ตามระยะทาง วิ่งเร็วหางไม่ขาดช่วง
  m.x = b.x;
  if (fx.includes('s') && b.moving) {
    for (m.a = (m.a || 0) + step / 8.5; m.a >= 1; m.a--) {
      const near = Math.random() < 0.3;
      add({ k: 'dust' + (Math.random() < 0.6 ? 0 : Math.random() < 0.6 ? 1 : 2), back: !near, x: b.x - b.dir * R(10, 40) * s, y: b.y - R(2, b.air ? 66 : 50) * s, vx: -b.dir * R(0.05, 0.5), vy: R(-0.42, 0.06), g: 0.006, r: R(2.8, near ? 4.6 : 6.4) * (0.6 + 0.4 * s), life: R(40, 76), spin: R(-0.05, 0.05), tw: 1 });
    }
  }
  if (fx.includes('b')) {
    const puff = (n, spread) => { for (let i = 0; i < n; i++) add({ k: 'soap' + Math.floor(R(0, 2.99)), back: Math.random() < 0.5, x: b.x + R(-spread, spread) * s - b.dir * 6, y: b.y - R(4, 100) * s, vx: R(-0.32, 0.32) - b.dir * 0.12, vy: R(-0.72, -0.26), g: -0.0012, r: R(2.2, 5.4) * (0.65 + 0.35 * s), life: R(70, 140), sway: R(0.12, 0.34), pop: 1 }); };
    if (b.n !== m.n) { if (m.n != null) puff(4, 46); m.n = b.n; }                    // ดีดตัวขึ้น: ฟองจิ๋วหลุดจากผิวฟองยักษ์
    if (b.moving) for (m.b = (m.b || 0) + dt * 0.035; m.b >= 1; m.b--) puff(1, 52);
  }
  m.air = b.air;
}
/** พวยฟุ้งตอนดื่ม/หมดฤทธิ์ (สีตามน้ำยา) */
export function poof(x, y, id, size = 1, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + R(-0.2, 0.2), v = R(0.7, 1.9);
    add({ k: i % 3 === 2 ? 'dust' + (i % 2 ? 0 : 2) : id === 'soap' ? 'soap' + (i % 3) : id, back: i % 2 === 0, x: x + Math.cos(a) * 12, y: y - 46 * size + Math.sin(a) * 18, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - 0.35, g: -0.004, drag: 0.045, r: R(3, 6.4), life: R(38, 66), tw: i % 3 === 2 ? 1 : 0, pop: i % 3 === 2 ? 0 : 1 });
  }
}
export function stepFx(dt) {
  let n = 0;
  for (const p of parts) {
    p.age += dt;
    if (p.age >= p.life) continue;
    if (p.drag) { const q = Math.max(0, 1 - p.drag * dt); p.vx *= q; p.vy *= q; }
    p.vy += p.g * dt; p.x += (p.vx + Math.sin(p.age * 0.05 + p.ph) * p.sway) * dt; p.y += p.vy * dt; p.rot += p.spin * dt;
    parts[n++] = p;
  }
  parts.length = n;
}
/** back = ชั้นหลังตัวน้อง · ไม่ใส่ = ชั้นหน้า */
export function drawFx(c, back, x0, x1) {
  if (!parts.length) return;
  const a0 = c.globalAlpha;
  for (const p of parts) {
    if (!!p.back !== !!back || p.x < x0 - 20 || p.x > x1 + 20) continue;
    const u = p.age / p.life, end = p.pop ? Math.max(0, (u - 0.93) / 0.07) : 0;   // ฟอง: ท้ายสุดพองแล้วแตก
    const r = p.r * 1.18 * Math.min(1, 0.35 + p.age * 0.09) * (1 + end * 0.45) * (p.tw ? 0.75 + 0.35 * Math.sin(p.age * 0.32 + p.ph) : 1);
    c.globalAlpha = a0 * Math.min(1, p.age * 0.14) * (p.pop ? 1 - end : Math.min(1, (1 - u) * 2.2)) * (p.k.startsWith('soap') ? 0.92 : 1);
    if (p.rot) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.drawImage(sprite(p.k), -r, -r, r * 2, r * 2); c.restore(); }
    else c.drawImage(sprite(p.k), p.x - r, p.y - r, r * 2, r * 2);
  }
  c.globalAlpha = a0;
}
export const fxCount = () => parts.length;
