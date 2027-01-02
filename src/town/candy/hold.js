// src/town/candy/hold.js
// ─────────────────────────────────────────────────────────────
// ของจากร้านสายไหมที่น้องถืออยู่ (ผู้ใช้ 24 ธ.ค. 2026): สายไหมหนึ่งไม้ + ลูกโป่งไม่เกิน MAX_BALL ใบ
//   ลูกโป่งลอยตามตัวแบบมีสปริงกับเชือก (วิ่งแล้วเอนไปข้างหลัง) · สายไหมถือข้างหน้าตัว วาดหลังตัวน้อง ไม่บังหน้า
//   ใช้ทั้งตัวเราและเพื่อนในห้อง (รหัสของที่ถือส่งไปกับช่อง ac — ดู heldCode / splitHeld)
//   จำไว้ในเครื่อง แยกตามบัญชี: จ่ายเงินแล้วปิดหน้าไปก่อนหุ่นทำเสร็จ เปิดใหม่ก็ยังได้ของ
// ─────────────────────────────────────────────────────────────
import { parseGood } from './goods.js';
import { drawFlossBit, drawBalloon, string, KNOT } from './goods-art.js';

export const MAX_BALL = 3;
const KEY = 'cookie-runner:town-candy', FK = 0.38, BK = 0.4, ROPE = 74;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** ของในมือเรา · bites = กัดไปแล้วกี่คำ (0–3) */
export const mine = { floss: null, bites: 0, balls: [] };
let who = null, owed = null;   // owed = จ่ายแล้วแต่หุ่นยังทำอยู่
export function restoreHeld(id) {
  who = String(id || '');
  try {
    const m = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (m?.u !== who) return;
    const f = parseGood(m.floss); if (f?.kind === 'floss' && !mine.floss) { mine.floss = f; mine.bites = clamp(m.bites | 0, 0, 3); }
    for (const x of [].concat(m.balls || [])) { const b = parseGood(x); if (b?.kind === 'balloon' && mine.balls.length < MAX_BALL) mine.balls.push(b); }
    const g = parseGood(m.owed); if (g && !owed) { put(g); }
    save();
  } catch { /* โหมดส่วนตัว: ถือได้เท่าที่เปิดหน้านี้ */ }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify({ u: who || '', floss: mine.floss?.code || '', bites: mine.bites, balls: mine.balls.map((b) => b.code), owed: owed?.code || '' })); } catch { /* โหมดส่วนตัว */ } }
export function owe(g) { owed = g; save(); }
/** ใส่ของเข้ามือ → ลูกโป่งใบเก่าสุดที่ต้องปล่อยเพราะเต็มมือ (ถ้ามี) */
export function put(g) {
  let out = null;
  if (g.kind === 'floss') { mine.floss = g; mine.bites = 0; } else { if (mine.balls.length >= MAX_BALL) out = mine.balls.shift(); mine.balls.push(g); }
  owed = null; save(); return out;
}
export function setBites(n) { mine.bites = n; if (n >= 4) { mine.floss = null; mine.bites = 0; } save(); }
export function letGo() { const b = mine.balls.pop() || null; save(); return b; }

// ── รหัสส่งให้เพื่อน: กิจกรรม + '..' + ของที่ถือ เช่น 'tea..f:cat:pink.b:star' (ห้องรับแค่ตัวอักษร ตัวเลข : . -) ──
export const heldCode = () => [mine.floss?.code, ...mine.balls.map((b) => b.code)].filter(Boolean).join('.');
export const withHeld = (ac, held) => { const s = held ? `${ac}..${held}` : ac; return s.length <= 64 ? s : ac; };
/** → [กิจกรรมล้วน, { floss, bites, balls }] */
export function splitHeld(ac) {
  const i = String(ac || '').indexOf('..'); if (i < 0) return [ac || '', null];
  const all = ac.slice(i + 2).split('.').map(parseGood).filter(Boolean), floss = all.find((g) => g.kind === 'floss') || null, balls = all.filter((g) => g.kind === 'balloon').slice(0, MAX_BALL);
  return [ac.slice(0, i), floss || balls.length ? { floss, bites: 0, balls } : null];
}

// ── ลูกโป่งลอยตาม ────────────────────────────────────────────────
const kites = new WeakMap();   // held → [{x,y,vx,vy}]
const FAN = [[0], [-0.32, 0.32], [-0.62, 0, 0.62]];
/** จุดที่มือจับ (พิกัดโลก) · a = { x, y (ฝ่าเท้า/ก้น), dir −1..1, size, phase } */
const paw = (a) => ({ x: a.x + a.dir * 21 * a.size, y: a.y - 24 * a.size + (a.bob || 0) });
/** ขนาดของที่ถือ: ตัวยักษ์ = ของโตตาม · ตัวจิ๋ว = ของเท่าเดิม ไม่หด (ผู้ใช้ 25 ธ.ค.) */
const big = (a) => Math.max(1, a.size);
const back = (a) => ({ x: a.x - a.dir * 9 * a.size, y: a.y - 34 * a.size + (a.bob || 0) * 0.5 });
export function stepHeld(h, a, dt, t) {
  if (!h?.balls.length) return;
  let ks = kites.get(h); if (!ks) kites.set(h, (ks = [])); ks.length = h.balls.length;
  const p = back(a), fan = FAN[h.balls.length - 1], top = a.y - 34 * a.size - (94 + (h.balls.length > 1 ? 8 : 0)) * big(a);   // เชือกยาวเท่าเดิมแม้ตัวจิ๋ว
  h.balls.forEach((b, i) => {
    const w = Math.sin(t * 0.024 + i * 2.1), tx = p.x - a.dir * 12 + Math.sin(fan[i]) * 74 + w * 4, ty = top - Math.cos(fan[i]) * 22 + Math.sin(t * 0.031 + i) * 3; let k = ks[i];
    if (!k || Math.hypot(k.x - tx, k.y - ty) > 340) k = ks[i] = b.from ? { x: b.from.x, y: b.from.y, vx: 0, vy: 0 } : { x: tx, y: ty, vx: 0, vy: 0 };
    const n = Math.max(1, Math.ceil(dt)), s = dt / n;
    for (let j = 0; j < n; j++) { k.vx += ((tx - k.x) * 0.02 - k.vx * 0.13) * s; k.vy += ((ty - k.y) * 0.026 - k.vy * 0.15) * s; k.x += k.vx * s; k.y += k.vy * s; }
    const L = (ROPE + 62) * Math.max(1, a.size), dx = k.x - p.x, dy = k.y - p.y, d = Math.hypot(dx, dy); if (d > L) { k.x = p.x + (dx / d) * L; k.y = p.y + (dy / d) * L; }
  });
}
/** ของที่ถือ (วาดก่อนตัวน้อง) · eating = กำลังกินอยู่ ตัวท่าวาดสายไหมเอง */
export function drawHeld(c, h, a, t, eating) {
  if (!h) return;
  const ks = kites.get(h), p = back(a);
  if (ks) {
    const at = h.balls.map((b, i) => ks[i] && { b, k: ks[i], r: clamp(-ks[i].vx * 0.045 + Math.sin(t * 0.024 + i * 2.1) * 0.05, -0.5, 0.5) }).filter(Boolean);
    for (const { k, r } of at) string(c, k.x - Math.sin(r) * KNOT * BK, k.y + Math.cos(r) * (KNOT + 3) * BK, p.x, p.y, clamp((k.x - p.x) * -0.16 - k.vx * 1.4, -14, 14), 1, '#B27C68');
    for (const { b, k, r } of at) { c.save(); c.translate(k.x, k.y); c.rotate(r); c.scale(BK, BK); drawBalloon(c, b.shape, b.hue); c.restore(); }
  }
  if (h.floss && !eating) {
    const q = paw(a), s = big(a) * FK, w = a.moving ? Math.sin((a.phase || t * 0.2) * 2) * 0.09 : Math.sin(t * 0.04) * 0.03;
    c.save(); c.translate(q.x, q.y); c.rotate(a.dir * 0.86 + w); c.scale(s, s); c.translate(0, -66); drawFlossBit(c, h.floss.shape, h.floss.hue, h.bites || 0); c.restore();
  }
}

// ── ของลอยจากมือหุ่นมาเข้ามือน้อง + ลูกโป่งที่ปล่อยลอยขึ้นฟ้า ────────────────
const fly = [], gone = [];
export function flyIn(g, from, done) { fly.push({ g, ...from, t: 0, done }); }
export function release(b, a, i = 0) { const p = back(a); gone.push({ b, x: p.x, y: a.y - 150 * a.size, t: 0, s: Math.random() * 6 + i }); }
export function releaseFrom(h, a) { const ks = kites.get(h), b = letGo(); if (b) { const k = ks?.[mine.balls.length]; gone.push({ b, x: k ? k.x : a.x, y: k ? k.y : a.y - 150, t: 0, s: Math.random() * 6 }); if (ks) ks.length = mine.balls.length; } return b; }
export const flying = () => fly.length > 0;
export function stepFly(dt, a) {
  for (const f of fly) { f.t += dt; f.to = paw(a); if (f.t >= 30 && !f.end) { f.end = 1; f.done(f); } }
  for (let i = fly.length - 1; i >= 0; i--) if (fly[i].end) fly.splice(i, 1);
  for (const g of gone) { g.t += dt; g.y -= Math.min(2.2, 0.3 + g.t * 0.03) * dt; g.x += Math.sin(g.t * 0.05 + g.s) * 0.5 * dt; }
  for (let i = gone.length - 1; i >= 0; i--) if (gone[i].t > 330) gone.splice(i, 1);
}
export function drawFly(c, t) {
  for (const f of fly) {
    if (!f.to) continue;
    const u = clamp(f.t / 30, 0, 1), e = u * u * (3 - 2 * u), x = f.x + (f.to.x - f.x) * e, y = f.y + (f.to.y - 24 - f.y) * e - Math.sin(u * Math.PI) * 22;
    c.save(); c.translate(x, y); c.rotate((f.rot || 0) + Math.sin(u * Math.PI) * 0.3); c.scale(FK, FK); drawFlossBit(c, f.g.shape, f.g.hue, 0); c.restore();
  }
  for (const g of gone) { const r = Math.sin(g.t * 0.05 + g.s) * 0.14; c.save(); c.globalAlpha = clamp((330 - g.t) / 60, 0, 1); c.translate(g.x, g.y); c.rotate(r); string(c, 0, (KNOT + 3) * BK, Math.sin(t * 0.07) * 7, (KNOT + 3) * BK + 46, 9, 1, '#B27C68'); c.scale(BK, BK); drawBalloon(c, g.b.shape, g.b.hue); c.restore(); }
}

// ── ท่ากินสายไหมสองมือ (ใช้กับ drawCat2 แบบเดียวกับท่ากินขนมในปราสาท — castle-acts.js เรียก) ──────────
const ramp = (t, a, b) => { const u = clamp((t - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); }, bump = (t, a, b, c, d) => ramp(t, a, b) * (1 - ramp(t, c, d));
const biteAt = (a, i) => 48 + (i - a.from) * 50;   // เฟรมที่กัดคำที่ i (นับต่อจากที่กัดค้างไว้)
export const eatEnd = (a) => biteAt(a, 3) + 104;
export const startEat = (good, bites) => ({ kind: 'floss', t: 0, good, bites, from: bites });
export function eatPose(a, tick) {
  const t = a.t, last = biteAt(a, 3), k = ramp(t, 0, 16) * (1 - ramp(t, eatEnd(a) - 22, eatEnd(a))), has = a.bites < 4, shape = { knead: 1, clasp: has ? 0.25 : 0, kneadT: 0, noHang: 1, armFar: 1, mood: 'happy' };
  if (t < 34) { shape.mood = 'starry'; shape.mouth = 0.3 * ramp(t, 8, 18); shape.gaze = 0; shape.gazeY = 0.4; }
  for (let i = a.from; i < 4; i++) { const b = biteAt(a, i), u = bump(t, b - 9, b, b + 22, b + 34); if (u > 0.02) { shape.sip = 0.6 * u; shape.mouth = t > b ? Math.abs(Math.sin((t - b) * 0.42)) * 0.42 * u : 0.42 * u; shape.tilt = Math.sin(t * 0.3) * 0.03; } }
  if (t > last + 30) { shape.bleh = bump(t, last + 32, last + 40, last + 64, last + 74); shape.tilt = Math.sin(t * 0.2) * 0.07; }
  return { k, shape, holdBehind: true, holdDraw: has ? (c, x, y) => { c.save(); c.translate(x, y - 6); c.rotate(0.1 + Math.sin(tick * 0.05) * 0.02); c.scale(1.7, 1.7); c.translate(0, -58); drawFlossBit(c, a.good.shape, a.good.hue, a.bites); c.restore(); } : null };
}
/** เดินท่ากิน → รายการเหตุการณ์ของเฟรมนี้ ('bite' ตัวเลขคำ · 'yum') · จบ = null */
export function stepEat(a, dt) {
  const t0 = a.t, ev = []; a.t += dt;
  for (let i = a.from; i < 4; i++) { const b = biteAt(a, i); if (t0 < b && a.t >= b) { a.bites = i + 1; ev.push('bite'); } }
  const y = biteAt(a, 3) + 36; if (t0 < y && a.t >= y) ev.push('yum');
  return a.t < eatEnd(a) ? ev : null;
}
