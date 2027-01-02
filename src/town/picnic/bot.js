// src/town/picnic/bot.js
// ─────────────────────────────────────────────────────────────
// ท่าทางของน้องหุ่นลานปิกนิก (ผู้ใช้ 24 ธ.ค. 2026) — คิดจาก "สถานะ + เวลา" (rules.js) ทุกจอจึงเห็นเหมือนกัน · ภาพอยู่ใน bot-art.js
//   นิสัย: แข็งแรง ชอบโชว์ — ชูถาดสูงเหนือหัว เบ่งกล้าม ยกถาดแทนบาร์เบล หมุนถาดบนปลายนิ้ว · แขนยืดได้ ทำสองมือพร้อมกัน
//   ของน้อย = ถาดสั้น · เกินสองอย่าง = ดึงถาดยืดยาว · เสิร์ฟของเตี้ย = หดตัวลงแล้วค่อยยืดคืน · ว่าง = งีบ ละเมอ
//   มือว่างทั้งสองข้าง = ถาดพักอยู่บนปลายหู (HEAD) · เปลี่ยนท่าเมื่อไรก็ไหลจากท่าเดิมให้เอง (blend) ไม่กระโดด
// พิกัดมือ/ถาดเป็นพิกัดในตัว (0,0 = กลางเท้าบนพื้น · bx,by ของแขน = ข้อศอกห่างจากกลางแขน) · ของในตู้ หัวกดน้ำ จุดวางบนโต๊ะ แปลงจากพิกัดโลก
// ─────────────────────────────────────────────────────────────
import { T, MOVING, quietSince, eaten, tableOf, trayOf, TABLES } from './rules.js';
import { catOf } from '../cafe/menu.js';
import { GY } from '../layout.js';
import { G, P, E, R, inside, TAU } from '../cafe/parts.js';
import { TRAY, STRIDE, mix, clamp } from './bot-art.js';
import { bake, scaleOf } from './bake.js';
import { drawDish, drawPour, stage, JUICE, CRUMB } from './food.js';
import { S, wx, wy, CASE, DISH_K, TAP, SPOUT, CUP_Y, RACK, RACK_Y, CUP_K } from './stall.js';
import { BOT_HOME, BOT_AT, BIN } from './spots.js';

const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, ramp = (u, a, b) => ease((u - a) / (b - a));
const spring = (u) => { u = clamp(u, 0, 1); const k = 1.9; return 1 + (k + 1) * (u - 1) ** 3 + k * (u - 1) ** 2; };   // เลยเป้านิดแล้วกลับ
const isDrink = (id) => catOf(id)?.id === 'drink', side = (h) => (h === 'L' ? -1 : 1);
const { belly: BELLY, short: SHORT, long: LONG } = TRAY, EARS = -120.6;   // EARS = ผิวถาดตอนวางพักบนปลายหู

/** ที่วางของบนโต๊ะ (พิกัดโลก) ของที่นั่ง si · s = สเกลภาพอาหาร · z = ลำดับหน้าหลัง */
export function slotAt(si, id) {
  const ti = tableOf(si), d = si & 1 ? 1 : -1, w = isDrink(id), x = TABLES[ti].x;
  return ti ? { x: x + d * (w ? 41 : 21), y: GY + (w ? -26 : -21), s: 0.135, z: w ? 0 : 1 } : { x: x + d * (w ? 48 : 27), y: GY + (w ? 0 : 5), s: w ? 0.145 : 0.155, z: w ? 0 : 1 };
}
/** เส้นเท้าของหุ่นตรง x: หน้าเคาน์เตอร์ → ทางเดินหน้าลำต้น → อ้อมหลังโต๊ะกลม → หลังเสื่อ */
const WAY = [[7030, -17], [7136, -17], [7226, -3], [7336, -3], [7392, -12], [7508, -12], [7592, -4], [8030, -4], [8062, -1], [8104, -1], [8212, 3], [8398, 3], [8452, -8]];   // สุดทาง = หลังถังขยะ
export function footY(x) {
  if (x <= WAY[0][0]) return GY + WAY[0][1];
  for (let i = 1; i < WAY.length; i++) if (x <= WAY[i][0]) { const [a, p] = WAY[i - 1], [b, q] = WAY[i]; return GY + mix(p, q, ease((x - a) / (b - a))); }
  return GY + WAY.at(-1)[1];
}
const DROP = [34, 20];   // หดตัวกี่หน่วยตอนเสิร์ฟเสื่อ / โต๊ะกลม

// ── ท่าหลัก ──────────────────────────────────────────────────────
const H = (x, y, bx, by, o) => ({ x, y, bx, by, rot: 0, grip: 0, ...o });
const FACE = {
  happy: { eyes: 'happy', mouth: 'open', open: 0.75 }, open: { eyes: 'open', mouth: 'open', open: 0.6 }, smile: { eyes: 'open', mouth: 'smile' }, content: { eyes: 'happy', mouth: 'smile', blush: 0.4 },
  fierce: { eyes: 'fierce', mouth: 'open', open: 0.9 }, wink: { eyes: 'wink', mouth: 'open', open: 0.8 }, wow: { eyes: 'open', mouth: 'o', open: 0.7, brow: 1 }, sleep: { eyes: 'sleep', mouth: 'smile', blush: 0.5 }, yawn: { eyes: 'half', mouth: 'o', open: 1 },
};
const face = (k, o) => ({ ...FACE[k], ...o });
/** ถือถาดที่พุง */
const HOLD = (dy = 0, half = BELLY) => ({ drop: 0, L: H(-half - 2.6, -40.4 + dy, -6.2, 2, { grip: 1 }), R: H(half + 2.6, -40.4 + dy, 6.2, 2, { grip: 1 }), tray: { x: 0, y: -43.4 + dy, rot: 0, half } });
/** ชูถาดเหนือหัวสองมือ */
const UP = (half = SHORT, lift = 0) => ({ drop: -6, L: H(-half + 1.4, -129 - lift, -3.4, 1, { grip: 1 }), R: H(half - 1.4, -129 - lift, 3.4, 1, { grip: 1 }), tray: { x: 0, y: -134 - lift, rot: 0, half, layer: 'over' } });
/** ถาดพักบนปลายหู มือว่าง */
const HEAD = (d = 0, half = SHORT) => ({ drop: d, L: H(-32, -33 + d * 0.62, -4.6, -1, { rot: 2.7 }), R: H(32, -33 + d * 0.62, 4.6, -1, { rot: -2.7 }), tray: { x: 0, y: EARS + d, rot: 0, half, layer: 'over' } });
/** หมุนถาดบนปลายนิ้วขวา มือซ้ายเท้าสะเอว */
const SPIN = (t) => { const w = Math.sin(t * 0.011) * 1.4; return { drop: -2, tilt: -0.05, L: H(-27.5, -36, -11, -3, { grip: 1, rot: 0.5 }), R: H(37, -121 + w, 7, 5, { grip: 1, rot: 0.1 }), tray: { x: 37, y: -134.6 + w, rot: Math.sin(t * 0.017) * 0.12, half: SHORT - 3, layer: 'over', spin: t * 0.012 } }; };
/** เบ่งกล้ามสองข้าง (ถาดอยู่บนหัว) */
const FLEX = (t) => { const p = Math.max(0, Math.sin(t * 0.0085)), q = p * 3, mus = 0.45 + 0.55 * p; return { drop: -2 - q * 0.4, L: H(-41 + q * 0.8, -84 - q, -14.5, 14.5, { grip: 1, rot: 0.3, mus }), R: H(41 - q * 0.8, -84 - q, 14.5, 14.5, { grip: 1, rot: -0.3, mus }), tray: { x: 0, y: EARS - 2 - q * 0.4, rot: 0, half: SHORT, layer: 'over' } }; };
/** ยกถาดแทนบาร์เบล: ขึ้นสุดแขน–ลงระดับคาง */
const PRESS = (k) => { const A = { L: H(-34.6, -55, -9, 7, { grip: 1, mus: 0.8 }), R: H(34.6, -55, 9, 7, { grip: 1, mus: 0.8 }) }, B = UP(); return { drop: mix(5, -7, k), L: way(A.L, B.L, k), R: way(A.R, B.R, k), tray: { ...B.tray, y: mix(-60, -134, k), layer: k > 0.72 ? 'over' : undefined } }; };

/** มือเดินทางจาก a ไป b · up = โค้งขึ้น · out = โค้งออกข้าง (ให้พ้นหน้า) */
function way(a, b, u, { up = 0, out = 0 } = {}) {
  const e = ease(u), k = Math.sin(Math.PI * e);
  return { x: mix(a.x, b.x, e) + out * k, y: mix(a.y, b.y, e) - up * k, bx: mix(a.bx ?? 0, b.bx ?? 0, e), by: mix(a.by ?? 0, b.by ?? 0, e), rot: mix(a.rot || 0, b.rot || 0, e), mus: mix(a.mus || 0, b.mus || 0, e), grip: u > 0.5 ? b.grip : a.grip };
}
/** มือฝั่งที่มีคนนั่ง (d) ขึ้น–ลงตรงช่องระหว่างหน้าหุ่นกับหน้าคนนั่ง · อีกมืออ้อมออกข้างได้ */
const gap = (h, d, out) => side(h) * (side(h) === d ? (out > 20 ? -2 : 5) : out);
/** มือซ้ายเอาของจากฝั่งขวาขึ้นถาดบนหัว: ลากผ่านหน้าอกใต้คาง แล้วยกขึ้นด้านซ้าย — แขนกับของไม่พาดหน้า */
function under(a, b, u) {
  const e = ease(u), v = 1 - e, k = [v * v * v, 3 * v * v * e, 3 * v * e * e, e * e * e], p = way(a, b, u);
  return { ...p, x: k[0] * a.x + k[1] * -12 + k[2] * -78 + k[3] * b.x, y: k[0] * a.y + k[1] * -22 + k[2] * -44 + k[3] * b.y, bx: mix(a.bx, b.bx, e) - 8 * Math.sin(Math.PI * e), by: mix(a.by, b.by, e) };
}
/** จากถาดบนหัว (a) ลงมาหน้าอกใต้คาง (b): อ้อมออกข้างตัวฝั่ง d แล้ววกเข้าจากข้างล่าง — ของกับแขนไม่ผ่านหน้า */
function round(a, b, u, d) {
  const e = ease(u), v = 1 - e, k = [v * v * v, 3 * v * v * e, 3 * v * e * e, e * e * e], p = way(a, b, u);
  return { ...p, x: k[0] * a.x + k[1] * d * 84 + k[2] * d * 42 + k[3] * b.x, y: k[0] * a.y + k[1] * -86 + k[2] * -30 + k[3] * b.y, bx: mix(a.bx, b.bx, e) + d * 7 * Math.sin(Math.PI * e) };
}
/** ผสมสองท่า (ตัวเลขไหลต่อกัน ของในมือ/สีหน้าใช้ของท่าใหม่) */
function blend(A, B, k) {
  if (!A || k >= 1) return B;
  const num = (a, b, d = 0) => mix(a ?? d, b ?? d, k), hand = (a, b) => (a && b ? { ...b, x: num(a.x, b.x), y: num(a.y, b.y), rot: num(a.rot, b.rot), bx: num(a.bx, b.bx), by: num(a.by, b.by), mus: num(a.mus, b.mus) } : b);
  return { ...B, f: num(A.f, B.f), drop: num(A.drop, B.drop), lean: num(A.lean, B.lean), tilt: num(A.tilt, B.tilt), L: hand(A.L, B.L), R: hand(A.R, B.R), tray: A.tray && B.tray ? { ...B.tray, x: num(A.tray.x, B.tray.x), y: num(A.tray.y, B.tray.y), rot: num(A.tray.rot, B.tray.rot), half: num(A.tray.half, B.tray.half, SHORT), layer: k > 0.5 ? B.tray.layer : A.tray.layer } : B.tray };
}

// ── ของบนถาด ─────────────────────────────────────────────────────
const CT = { grab: 0.42, on: 0.7 }, BT = { get: 0.15, hold: 0.39, back: 0.8, on: 0.91, drop: 0.6 }, ET = { get: 0.14, at: 0.33, back: 0.77, on: 0.9 }, TT = { rack: 0.13, set: 0.3, press: 0.37, stop: 0.7, pop: 0.73, take: 0.8, on: 0.94 }, TAKE = 0.2, PUT = 0.8;
/** มือไหนถือชิ้นไหน (เรียงตามจุดหมายซ้าย→ขวา) */
function handsFor(list, x0) { const q = list.slice().sort((a, b) => a.x - b.x); return q.length > 1 ? { L: q[0], R: q[1] } : q[0] ? { [q[0].x < x0 ? 'L' : 'R']: q[0] } : {}; }
const leftover = new Map();   // เหลือกินแค่ไหนตอนถูกเก็บ (หลังเก็บเสร็จ สถานะโต๊ะล้างแล้ว)
/** ของทั้งหมดของงานนี้ + ตำแหน่งบนถาด + ช่วงเวลาที่อยู่บนถาด */
function loadOf(tb, job, steps, t) {
  const all = [], serve = job.k === 'serve', rest = serve ? [] : trayOf(job), bx = BOT_AT[tableOf(job.s[0])], stepOf = (k, f) => steps.find((s) => s.k === k && f(s)), at = (s, u) => s.t0 + (s.t1 - s.t0) * u;
  for (const q of rest) if (q.si == null) all.push({ ...q, h: isDrink(q.id) ? 'R' : 'L', in: 0, out: Infinity });
  for (const n of job.s) {
    const h = handsFor(job.f[n].map((id, slot) => ({ slot, x: slotAt(n, id).x })), bx);
    job.f[n].forEach((id, slot) => {
      const q = { id, si: n, slot, e: 0, h: h.L?.slot === slot ? 'L' : 'R' }, mv = stepOf(serve ? 'place' : 'pick', (s) => s.si === n);
      if (serve) { const mk = stepOf(isDrink(id) ? 'tap' : 'case', () => true); q.in = at(mk, isDrink(id) ? TT.on : CT.on); q.out = at(mv, TAKE); }
      else {
        const r = rest.find((o) => o.si === n && o.slot === slot); q.n = r.n; q.in = at(mv, PUT); q.out = Infinity;
        if (job.e) q.e = r.e;
        else { const key = job.t0 + ':' + n + ':' + slot, st = tb.s[n]; if (st.food[slot]?.id === id) leftover.set(key, eaten(st, slot, t)); q.e = leftover.get(key) ?? 1; }   // ห้องออนไลน์รุ่นเก่าไม่ส่ง e มา
      }
      all.push(q);
    });
  }
  if (leftover.size > 60) leftover.clear();
  all.sort((a, b) => (a.h === b.h ? 0 : a.h === 'L' ? -1 : 1));
  const N = all.length, w = N < 2 ? 0 : N === 2 ? 16 : N === 3 ? 37 : 43, s = N > 4 ? 0.13 : N > 2 ? 0.15 : 0.16;
  const put = (i) => (N < 2 ? 0 : -w + (i / (N - 1)) * w * 2);
  all.forEach((q, i) => { q.x = put(i); q.s = s; });
  if (!serve) {   // เก็บครบแล้วหมุนถาดให้ขนมอยู่ซ้าย น้ำอยู่ขวา (มือซ้ายถือจาน มือขวาถือแก้ว ไม่ต้องไขว้แขน)
    const bye = steps.find((q) => q.k === 'bye'), v = ramp(t, at(bye, 0.4), at(bye, 0.95));
    if (v > 0) {
      all.slice().sort((a, b) => isDrink(a.id) - isDrink(b.id) || a.n - b.n).forEach((q, i) => { const to = put(i); q.y = v < 1 && Math.abs(to - q.x) > 1 ? Math.sin(v * Math.PI) * 2.6 * Math.sign(to - q.x) : 0; q.x = mix(q.x, to, v); });
      all.sort((a, b) => (a.y || 0) - (b.y || 0));
    }
    for (const z of steps) for (const it of z.items || (z.item ? [z.item] : [])) {   // อยู่ในมือ = ไม่อยู่บนถาด · เท/กินไปแล้ว = จานเปล่า
      const q = all.find((o) => o.n === it.n), K = z.k === 'toss' ? BT : ET;
      if (t >= at(z, K.get) && t < at(z, K.on)) q.off = 1;
      if (t >= at(z, 0.7)) q.e = 1;
    }
  }
  return { all, half: N > 2 ? LONG : SHORT };
}
/** ถืออาหารในมือ: จานอยู่เหนือฝ่ามือ แก้วอยู่ในกำมือ (มือทับหน้าแก้ว) */
const carry = (q, h, s) => (c, layer) => { if (layer !== 'back') return; c.save(); c.translate(h.x + (q.ox || 0), h.y + (q.oy ?? 1)); if (q.r) c.rotate(q.r); c.scale(s * (q.m || 1), s); if (q.L != null) drawPour(c, q.id, q.L); else drawDish(c, q.id, q.e || 0); c.restore(); };

// ── ท่าตามขั้นของงาน ──────────────────────────────────────────────
const look = (x) => clamp(x, -1, 1), blink = (t) => t % 3700 < 130 || t % 9100 < 120;
/** ปากถังขยะ (พิกัดในตัว): ของที่หล่นเห็นเฉพาะเหนือขอบหน้า */
function mouthClip(c, x, y) { c.beginPath(); c.moveTo(x - 90, y - 240); c.lineTo(x - 90, y); c.lineTo(x - BIN.rx, y); c.ellipse(x, y, BIN.rx, BIN.ry, 0, Math.PI, 0, true); c.lineTo(x + 90, y); c.lineTo(x + 90, y - 240); c.closePath(); c.clip(); }
const turn = (h, r, x, y) => ({ x: h.x + x * Math.cos(r) - y * Math.sin(r), y: h.y + x * Math.sin(r) + y * Math.cos(r) });
/** จานในมือซ้ายเอียงเทเศษลงถัง: จานหมุนตามมือ ของกินไถลลงขอบจานแล้วหล่น */
const tipPlate = (q, h, s, r, u, bx, my) => (c, layer) => {
  if (layer !== 'back') return;
  const v = clamp((u - 0.47) / 0.08, 0, 1), f = clamp((u - 0.55) / 0.1, 0, 1), gone = f >= 1;
  c.save(); c.translate(h.x, h.y); c.rotate(r); c.translate(10, 1); c.scale(s, s); drawDish(c, q.id, v > 0 ? 1 : q.e); c.restore();
  if (v > 0 && !gone) {
    const a = turn(h, r, 10 + 15 * v * v, 1), k = 1 - 0.16 * f;
    c.save(); mouthClip(c, bx, my); c.translate(mix(a.x, bx, f), mix(a.y, my + 17, f * f)); c.rotate(r + f * 0.7); c.scale(s * k, s * k); drawDish(c, q.id, q.e, true); c.restore();
  }
  const n = clamp((u - 0.62) / 0.13, 0, 1);   // เศษเล็กกระเด็นขึ้นจากปากถังนิดเดียว
  if (n > 0 && n < 1) { c.save(); mouthClip(c, bx, my); c.globalAlpha *= 1 - n * n; const col = CRUMB[q.id] || ['#E9B872']; for (let i = 0; i < 6; i++) E(c, bx + (i - 2.5) * (2.4 + n * 3.4), my - Math.sin(Math.min(1, n * 1.25) * Math.PI) * (7 + (i % 3) * 4), 1.35, 1, col[i % col.length], i); c.restore(); }
};
/** แก้วในมือขวาเอียงเทน้ำ: ผิวน้ำอยู่ระดับเสมอ ไหลออกตรงขอบแก้วเป็นสาย */
const LIP = [-41, -104], IN = new Path2D('M-41 -104 L41 -104 L33 -10 Q0 -2 -33 -10Z');
const tipGlass = (q, h, s, r, u, bx, my) => (c, layer) => {
  if (layer !== 'back') return;
  const L = (1 - q.e) * (1 - clamp((u - 0.5) / 0.2, 0, 1)), tilt = r < -0.03, [j0, j1] = JUICE[q.id];
  if (tilt && u > 0.49 && u < 0.75) {   // สายน้ำ (หลังแก้ว)
    const a = turn(h, r, -5 + LIP[0] * s, 6 + LIP[1] * s), y0 = mix(a.y, my + 3, clamp((u - 0.705) / 0.045, 0, 1)), y1 = mix(a.y, my + 3, clamp((u - 0.49) / 0.045, 0, 1)), sway = Math.sin(u * 140) * 0.4;
    c.save(); mouthClip(c, bx, my); c.lineCap = 'round'; P(c, `M${a.x} ${y0} Q${a.x - 0.6 + sway} ${(y0 + y1) / 2} ${mix(a.x, bx, 0.3)} ${y1}`, null, j1, 3.1); P(c, `M${a.x - 0.5} ${y0} Q${a.x - 1 + sway} ${(y0 + y1) / 2} ${mix(a.x, bx, 0.3) - 0.5} ${y1}`, null, 'rgba(255,255,255,.62)', 0.9);
    if (u > 0.54) for (let i = 0; i < 5; i++) { const n = (u * 16 + i * 0.37) % 1; c.globalAlpha = (1 - n) * 0.9; E(c, bx + (i - 2) * (2 + n * 4), my - Math.sin(n * Math.PI) * (4 + (i % 2) * 3), 1.1, 1.3, i % 2 ? j0 : j1); }
    c.restore();
  }
  c.save(); c.translate(h.x, h.y); c.rotate(r); c.translate(-5, 6); c.scale(s, s);
  if (!tilt) drawDish(c, q.id, u < 0.45 ? q.e : 1);
  else {
    drawDish(c, q.id, 1);
    if (L > 0.015) {
      const top = Math.max(LIP[0] * Math.sin(r) + LIP[1] * Math.cos(r) + 2, (-11 - 83 * L) * Math.cos(r));
      c.save(); c.clip(IN); c.rotate(-r); c.fillStyle = G(c, 0, top, 0, top + 90, j0, j1); c.fillRect(-190, top, 380, 320); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-190, top, 380, 5); c.restore();
      c.globalAlpha *= 0.4; drawDish(c, q.id, 1);
    }
  }
  c.restore();
};
const SAY = { got: ['จัดให้เลย!', 'รับทราบเหมียว!'], up: ['ฮึบ!'], hi: ['มาส่งแล้ว!', 'เบา ๆ สบายมาก'], eat: ['ทานให้อร่อยน้า', 'เติมพลังให้เต็มที่!'], clear: ['ขอเก็บจานน้า', 'เดี๋ยวจัดการเอง'], clean: ['สะอาดวิ้ง!', 'แวะมาใหม่น้า'], bin: ['เอาเศษไปทิ้งก่อนน้า', 'แยกขยะก่อนเหมียว'], mine: ['ยังไม่มีใครแตะ ขอน้า!', 'เสียดาย น้องกินเอง!'] };
const line = (k, job) => SAY[k][Math.floor(job.t0 / 1000) % SAY[k].length];
const DO = {
  ready({ u, L, job, t }) {   // ทำความเคารพรับออเดอร์ → วางถาดบนหัว (ของเยอะ = ดึงถาดยืด)
    const A = HOLD(), B = HEAD(0, SHORT), half = mix(SHORT, L.half, spring(ramp(u, 0.55, 0.95)));
    const p = blend(A, B, ramp(u, 0.35, 0.8)); p.tray.half = half; p.tray.layer = u > 0.55 ? 'over' : undefined;
    if (L.half > SHORT && u > 0.4) { p.L = H(-half + 1.4, p.tray.y + 5, -5, 2, { grip: 1 }); p.R = H(half - 1.4, p.tray.y + 5, 5, 2, { grip: 1 }); }
    else p.R = way(way(A.R, H(27, -101, 17, 4, { rot: -0.9 }), u / 0.3), B.R, (u - 0.55) / 0.4);
    return { ...p, f: 0.3 * u, tilt: 0.07 * Math.sin(u * Math.PI), bob: -Math.sin(u * Math.PI) * 2, face: face(u < 0.6 ? 'wink' : 'open'), say: line('got', job) };
  },
  toCase: ({ u, t, L }) => ({ ...HEAD(0, L.half), f: 0.85, face: face('smile', { look: 0.8 }) }),
  toTap: ({ u, t, L }) => ({ ...HEAD(0, L.half), f: 0.85, face: face('smile', { look: 0.8 }) }),
  case({ s, u, x, y, L, st }) {   // แตะบานกระจก → ยืดแขนเข้าไปหยิบสองมือ → เอาขึ้นถาดบนหัว
    const Z = HEAD(0, L.half), p = { ...Z, f: 0.9, lean: 0.03, face: face(u > 0.45 ? 'happy' : 'smile', { look: 1, lookY: u < 0.45 ? 0.3 : 0 }) };
    st.open = spring(ramp(u, 0.1, 0.3)) * (1 - ramp(u, 0.76, 0.9));
    const used = {}, list = s.items.map((q) => { const i = used[q.id] = (used[q.id] ?? -1) + 1, [cx, cy] = CASE[q.id][i]; return { ...q, key: q.id + i, x: wx(cx) - x, y: wy(cy) - y, on: L.all.find((o) => o.si === q.si && o.slot === q.slot) }; });
    if (u > CT.grab) for (const q of list) st.gone.add(q.key);
    const [l0, r0] = list.slice().sort((a, b) => a.on.x - b.on.x), by = r0 ? { L: l0, R: r0 } : { R: l0 }, knob = H(wx(515) - x - 3, wy(700) - y, 8, 10);
    for (const h of ['L', 'R']) {
      const q = by[h]; if (!q) { if (h === 'L') p.L = way(Z.L, H(-27.5, -36, -11, -3, { grip: 1, rot: 0.5 }), Math.sin(u * Math.PI) * 1.5); continue; }
      const tgt = H(q.x - 9, q.y - 1, h === 'L' ? 10 : 6, h === 'L' ? 17 : 9, { grip: 1 }), ox = mix(9, -side(h) * 9, ramp(u, 0.5, 0.66)), top = H(q.on.x + side(h) * 9, EARS + 0.6, side(h) * 13, 4, { grip: 1 });
      p[h] = u < CT.grab ? (h === 'R' ? (u < 0.16 ? way(Z.R, knob, u / 0.14) : way({ ...knob, y: knob.y - 9 * ramp(u, 0.14, 0.2) }, tgt, (u - 0.2) / 0.21)) : way(Z.L, tgt, (u - 0.12) / 0.29))
        : u < CT.on ? (h === 'L' ? under(tgt, top, (u - 0.45) / (CT.on - 0.45)) : way(tgt, top, (u - 0.45) / (CT.on - 0.45), { up: 14, out: 16 })) : way(top, Z[h], (u - CT.on) / 0.2, { out: side(h) * 16 });
      if (u >= CT.grab && u < CT.on) p[h].held = carry({ id: q.id, ox }, p[h], mix(DISH_K * S, q.on.s, ramp(u, 0.45, 0.68)));
    }
    p.bob = u > CT.on ? Math.sin(clamp((u - CT.on) / 0.12, 0, 1) * Math.PI) * 1.8 : 0;
    return p;
  },
  tap({ s, u, x, y, L, st, t }) {   // หยิบแก้วจากชั้น → วางใต้หัวกด → กด (สองแก้ว = กดพร้อมกันสองหัว) → แต่งหน้า → ขึ้นถาด
    const Z = HEAD(0, L.half), p = { ...Z, f: 0.85, counter: [], pour: [], face: face(u > TT.pop ? 'happy' : 'smile', { look: 1, lookY: u < 0.2 ? -0.6 : 0.4 }) };
    const list = s.items.map((q) => ({ ...q, tx: wx(TAP[q.id]) - x, on: L.all.find((o) => o.si === q.si && o.slot === q.slot) })).sort((a, b) => a.tx - b.tx), two = list.length > 1, same = two && list[0].id === list[1].id;
    const sh = same ? ramp(u, 0.53, 0.58) : 0, cy = wy(CUP_Y) - y, k0 = CUP_K * S, press = (id, v) => { st.press[id] = Math.max(st.press[id] || 0, v); };
    const down = ramp(u, TT.press - 0.02, TT.press + 0.02) * (1 - ramp(u, TT.stop, TT.stop + 0.03)) * (same ? 1 - ramp(u, 0.515, 0.53) * (1 - ramp(u, 0.58, 0.595)) : 1);
    list.forEach((q, j) => {
      q.h = two ? (j ? 'R' : 'L') : 'R';
      q.cx = q.tx + (same ? (j - sh) * 15 : 0);
      q.L = same ? (j ? ramp(u, 0.59, 0.7) : ramp(u, 0.38, 0.525)) : clamp((u - TT.press - 0.01) / (TT.stop - TT.press - 0.02), 0, 1);
      const flow = same ? (j ? u > 0.585 && u < 0.705 : u > 0.375 && u < 0.525) : u > TT.press && u < TT.stop;
      if (u > TT.rack) st.cups.add(q.id);
      const pop = clamp((u - TT.pop - j * 0.015) / 0.07, 0, 1), done = u > TT.pop + j * 0.015;
      if (u >= TT.set && u < TT.take) p.counter.push({ id: q.id, x: x + q.cx, y: y + cy, s: k0 * (done ? 1 + 0.2 * Math.sin(pop * Math.PI) : 1), L: done ? null : q.L, flow });
      if (done && u < TT.pop + 0.17) (p.sparks ||= []).push({ x: x + q.cx, y: y + cy - 12, u: (u - TT.pop) / 0.16 });
    });
    press(list[0].id, down); if (two) press(list[1].id, down);
    for (const q of list) {
      const h = q.h, d = side(h), rack = H(wx(RACK[q.id]) - x - 5, wy(RACK_Y) - y - 5, h === 'L' ? 22 : -1, h === 'L' ? 33 : 17, { grip: 1 }), cup = H(q.cx - 5, cy - 6, h === 'L' ? 10 : 4, h === 'L' ? 8 : 10, { grip: 1 }), lever = H(q.tx - 4 + (same ? -1 : 0), wy(640) - y - 2, h === 'L' ? 10 : 8, 6, { rot: 0.2 }), gx = mix(5, -d * 5.4, ramp(u, TT.take + 0.03, TT.on - 0.03)), top = H(q.on.x + d * 5.4, EARS - 5.4, d * 13, 4, { grip: 1 });
      const work = two && !(same && h === 'R');   // มือนี้ต้องไปกดหัวกดด้วยไหม
      p[h] = u < TT.rack ? way(Z[h], rack, u / TT.rack, { out: d * 6 }) : u < TT.set ? way(rack, cup, (u - TT.rack - 0.02) / (TT.set - TT.rack - 0.02), { out: 6 })
        : u < TT.take ? (work ? (u < 0.5 ? way(cup, lever, (u - TT.set) / 0.06, { up: 5 }) : way(lever, cup, (u - TT.stop) / 0.08, { up: 5 })) : cup)
          : u < TT.on ? (h === 'L' ? under(cup, top, (u - TT.take) / (TT.on - TT.take)) : way(cup, top, (u - TT.take) / (TT.on - TT.take), { up: 10, out: 18 })) : way(top, Z[h], (u - TT.on) / 0.07);
      if (work && u >= 0.36 && u < TT.stop + 0.01) p[h].y += down * 3.4;
      if (u >= TT.rack && u < TT.set) p[h].held = carry({ id: q.id, ox: 5, oy: 6, L: 0 }, p[h], k0);
      if (u >= TT.take && u < TT.on) p[h].held = carry({ id: q.id, ox: gx, oy: 6 }, p[h], mix(k0, q.on.s, ramp(u, TT.take, TT.on)));
    }
    if (!two) { const q = list[0], lever = H(q.tx - 5, wy(640) - y - 2, 14, 12, { rot: 0.2 }); p.L = u < 0.5 ? way(Z.L, lever, (u - 0.2) / 0.15) : way(lever, Z.L, (u - TT.stop - 0.01) / 0.14); if (u > 0.35) p.L.y += down * 3.4; }
    return p;
  },
  lift({ u, L, t }) {   // ย่อตัว จับถาดสองมือ แล้วชูพรวด "ฮึบ!"
    const half = L.half, a = ramp(u, 0, 0.28), up = spring((u - 0.32) / 0.3), d = mix(9 * a, -6.5, clamp(up, 0, 1.2)), shake = u > 0.5 ? Math.sin(t * 0.09) * 0.6 * (1 - ramp(u, 0.8, 1)) : 0, Z = HEAD(d, half);
    const y = mix(EARS + 9 * a, -135, up), p = { drop: d, tray: { x: shake, y, rot: 0, half, layer: 'over' }, L: way(Z.L, H(-half + 1.4, y + 5, -6, 3, { grip: 1 }), u / 0.26), R: way(Z.R, H(half - 1.4, y + 5, 6, 3, { grip: 1 }), u / 0.26) };
    if (u > 0.26) { p.L.y = p.R.y = y + 5; p.L.x += shake; p.R.x += shake; }
    return { ...p, f: 0.8 * (1 - ramp(u, 0, 0.3)), face: face(u > 0.24 ? 'fierce' : 'smile', { blush: u }), say: u > 0.3 ? SAY.up[0] : '', big: 1, burst: u > 0.4 && u < 0.8 ? (u - 0.4) / 0.4 : 0 };
  },
  go({ s, u, t, L, job, v }) {
    const p = UP(L.half), dir = Math.sign(s.b - s.a) || -1;
    p.tray.rot = -dir * v * 0.045 + Math.sin(t * 0.02) * 0.012; p.L.y += Math.sin(p.tray.rot) * -L.half; p.R.y += Math.sin(p.tray.rot) * L.half;
    return { ...p, f: dir * 0.8, lean: dir * 0.05 * Math.abs(v), face: face(job.k === 'serve' ? 'open' : 'smile', { look: dir * 0.8, brow: 0.5 }) };
  },
  back(o) {
    const { s, t, L, job, v } = o;
    if (job.k === 'clear') return { ...DO.go(o), face: face('content', { eyes: 'open', look: 0.7 }) };
    return { ...SPIN(t), f: 0.7, lean: 0.03 * v, face: face('happy') };
  },
  toBin: (o) => ({ ...DO.go(o), face: face('smile', { look: 0.8, brow: 0.5 }), say: o.u < 0.62 ? line('bin', o.job) : '' }),
  toss({ s, u, x, y, L }) {   // ยืนหลังถัง: มือซ้ายเทเศษอาหาร มือขวาเทน้ำ พร้อมกัน จานกับแก้วกลับขึ้นถาด
    const Z = HEAD(0, L.half), food = s.items.find((q) => !isDrink(q.id)), wet = s.items.find((q) => isDrink(q.id)), my = GY - BIN.mouth - y, lid = ramp(u, 0.2, 0.34) * (1 - ramp(u, 0.84, 0.95));
    const p = { ...Z, f: food && wet ? 0 : food ? -0.3 : 0.3, face: face(u > 0.76 ? 'happy' : 'smile', { look: food && wet ? 0 : food ? -0.6 : 0.6, lookY: u > 0.2 && u < 0.76 ? 0.95 : -0.2 }), lid: { food: food ? lid : 0, wet: wet ? lid : 0 }, say: u > 0.3 && u < 0.8 ? (food && wet ? 'แยกขยะกันน้า' : food ? 'เศษอาหารลงถังนี้' : 'น้ำลงถังเปียก') : '' };
    for (const h of ['L', 'R']) {
      const q = h === 'L' ? food : wet, d = side(h), w = h === 'R';
      if (!q) { p[h] = way(Z[h], H(d * 30, Z.tray.y + 5, d * 9, -4, { grip: 1 }), ramp(u, 0.03, 0.15) * (1 - ramp(u, 0.86, 0.98))); continue; }   // มือว่างช่วยประคองถาด
      const on = L.all.find((o) => o.n === q.n), bx = (w ? BIN.wet : BIN.food) - x, ox = w ? -5 : 10, oy = w ? 6 : 1;
      const a = H(on.x - ox, Z.tray.y + 1 - oy, d * 15, -5, { grip: 1 }), b = H(bx + (w ? 12 : -20), w ? -65 : -68, d * 9, 9, { grip: 1 }), out = d * 24;
      const r = w ? -(1.2 * ramp(u, 0.42, 0.51) + 0.78 * ramp(u, 0.51, 0.7)) * (1 - ramp(u, 0.73, 0.8)) : 1.05 * ramp(u, 0.41, 0.53) * (1 - ramp(u, 0.73, 0.8)), k = mix(on.s, on.s * 1.12, ramp(u, BT.get, BT.hold));
      p[h] = u < BT.get ? way(Z[h], a, u / (BT.get - 0.01), { out: d * 14 }) : u < BT.back ? way(a, b, (u - BT.get - 0.01) / (BT.hold - BT.get - 0.01), { out }) : u < BT.on ? way(b, a, (u - BT.back) / (BT.on - BT.back - 0.01), { out }) : way(a, Z[h], (u - BT.on) / 0.08, { out: d * 14 });
      p[h].rot = (p[h].rot || 0) + r * 0.45;
      if (r && !w && u > 0.5 && u < 0.72) p[h].y += Math.sin(u * 150) * 0.7;   // เขย่าจานนิด ๆ ให้หมดเกลี้ยง
      if (u >= BT.get && u < BT.on) p[h].held = (w ? tipGlass : tipPlate)(q, p[h], u > BT.back ? mix(on.s * 1.12, on.s, ramp(u, BT.back, BT.on)) : k, r, u, bx, my);
    }
    return { ...p, drop: 2.4 * lid, tilt: food && !wet ? -0.05 * lid : wet && !food ? 0.05 * lid : 0 };
  },
  nom({ s, u, L, job, t }) {   // อ้าปากกินขนมที่ยังไม่มีใครแตะ สามคำหมด จานเปล่ากลับขึ้นถาด
    const Z = HEAD(0, L.half), q = s.item, on = L.all.find((o) => o.n === q.n), B = [0.44, 0.56, 0.68], n = B.filter((b) => u >= b).length, px = (i) => 18 - 32 * (i > 2 ? 0.58 : stage(q.id, i / 3)), last = n ? B[n - 1] : 0;
    const near = Math.max(0, ...B.map((b) => 1 - ((u - b) / 0.055) ** 2)), open = Math.max(0, ...B.map((b) => ramp(u, b - 0.085, b - 0.03) * (1 - ramp(u, b - 0.004, b + 0.02)))), chew = n && u < 0.8 && open < 0.05 ? 0.1 + 0.16 * Math.abs(Math.sin(u * 95)) : 0;
    const k = ramp(u, ET.get, ET.at) * (1 - ramp(u, ET.back, ET.on)), cx = n ? mix(px(n - 1), px(n), ramp(u, last, last + 0.05)) : px(0), cy = -55 - 9.5 * near, half = 12.5;
    const a = H(on.x - 10, Z.tray.y, -15, -5, { grip: 1 }), b = H(cx - half, cy + 1.6, -9, 11, { grip: 1 });
    const p = { ...Z, f: 0.16, tilt: 0.05 * near, bob: -1.2 * near, face: face(open > 0.05 ? 'open' : 'happy', { eyes: open > 0.05 ? 'open' : 'happy', mouth: open > 0.05 || chew ? 'open' : u > 0.8 ? 'open' : 'smile', open: open > 0.05 ? 0.25 + open * 0.95 : chew || 0.7, look: 0.2, lookY: open > 0.05 ? 0.6 : 0, blush: n ? 0.6 : 0.3 }) };
    p.L = u < ET.get ? way(Z.L, a, u / (ET.get - 0.01), { out: -14 }) : u < ET.back ? round(a, b, (u - ET.get - 0.01) / (ET.at - ET.get - 0.01), -1) : u < ET.on ? round(a, b, 1 - (u - ET.back) / (ET.on - ET.back - 0.01), -1) : way(a, Z.L, (u - ET.on) / 0.09, { out: -14 });
    p.R = way(Z.R, H(cx + half, cy + 1.6, 9, 11, { grip: 1 }), ramp(u, 0.24, 0.37) * (1 - ramp(u, ET.back - 0.02, ET.back + 0.08)));
    if (u >= ET.get && u < ET.on) p.L.held = carry({ id: q.id, ox: mix(10, half, k), oy: mix(1, -1.6, k), e: n > 2 ? 1 : n / 3, m: -1 }, p.L, on.s);
    if (n && u - last < 0.11) p.nibble = { dx: 4, dy: -78, u: (u - last) / 0.11, id: q.id };
    if (u > 0.82) p.sparks = [{ dx: 0, dy: -84, u: (u - 0.82) / 0.18, big: 1 }];
    p.say = u < 0.33 ? line('mine', job) : u > 0.4 && u < 0.76 ? 'งั่ม งั่ม' : u > 0.8 ? 'อร่อย!' : '';
    return p;
  },
  sip({ s, u, L, job, t }) {   // ยกแก้วดื่มสามอึกจนเกลี้ยง
    const Z = HEAD(0, L.half), q = s.item, on = L.all.find((o) => o.n === q.n), B = [0.4, 0.52, 0.64], e = B.reduce((v, b) => v + ramp(u, b, b + 0.09) / 3, 0), gulp = Math.max(0, ...B.map((b) => 1 - Math.abs(u - b - 0.045) / 0.05));
    const k = ramp(u, ET.get + 0.02, ET.at) * (1 - ramp(u, ET.back, ET.back + 0.06)), r = -(0.16 + 0.5 * e) * k, sc = on.s * mix(1, 1.1, k), lip = turn({ x: 0, y: 0 }, r, -5 - 30 * sc, 6 - 104 * sc), at = { x: 4.4 - lip.x, y: -79.4 - lip.y - 0.8 * gulp };
    const a = H(on.x + 5, Z.tray.y - 5, 15, -5, { grip: 1 }), b = H(at.x, at.y, 10, 11, { grip: 1 }), foot = turn(at, r, -5, 6);
    const p = { ...Z, f: 0.16, tilt: -0.05 * k * (0.5 + e), bob: -0.9 * gulp, face: face('happy', { mouth: k > 0.8 ? 'o' : u > 0.8 ? 'open' : 'smile', open: k > 0.8 ? 0.12 + 0.3 * gulp : 0.9, blush: 0.55 }) };
    p.R = u < ET.get ? way(Z.R, a, u / (ET.get - 0.01), { out: 14 }) : u < ET.back ? round(a, b, (u - ET.get - 0.01) / (ET.at - ET.get - 0.01), 1) : u < ET.on ? round(a, b, 1 - (u - ET.back) / (ET.on - ET.back - 0.01), 1) : way(a, Z.R, (u - ET.on) / 0.09, { out: 14 });
    p.L = way(Z.L, H(foot.x - 5, foot.y + 2.6, -8, 9, { grip: 1 }), ramp(u, 0.24, 0.37) * (1 - ramp(u, ET.back - 0.02, ET.back + 0.08)));
    if (u >= ET.get && u < ET.on) p.R.held = carry({ id: q.id, ox: -5, oy: 6, e, r }, p.R, sc);
    if (u > 0.82) p.sparks = [{ dx: 0, dy: -84, u: (u - 0.82) / 0.18, big: 1 }];
    p.say = u < 0.33 ? line('mine', job) : u > 0.38 && u < 0.75 ? 'อึก อึก' : u > 0.8 ? 'อ่าห์~ ชื่นใจ' : '';
    return p;
  },
  greet({ u, L, job, t }) {   // มือเดียวชูถาด อีกมือโบก
    const e = ramp(u, 0, 0.28), p = UP(L.half, 7 * e), w = Math.sin(t * 0.016) * Math.sin(u * Math.PI);
    p.R = way(UP(L.half, 7 * e).R, H(9, -129.5, 26, 3, { grip: 1 }), e); p.L = way(p.L, H(-43 + w * 6, -91 - Math.abs(w) * 3, -7, 6, { rot: -0.25 + w * 0.35 }), u / 0.32);
    return { ...p, f: 0, tilt: -0.06 * Math.sin(u * Math.PI), face: face('happy', { blush: 0.4 }), say: line(job.k === 'serve' ? 'hi' : 'clear', job) };
  },
  down({ u, L, D, d }) { const e = spring(u), p = blend(UP(L.half), HEAD(D, L.half), e); p.tray.layer = 'over'; p.tray.y = mix(-134, EARS + mix(-6, D, e), clamp(e, 0, 1)); return { ...p, drop: mix(-6, D, e), f: d * 0.45 * ramp(u, 0.4, 1), face: face('smile', { lookY: 0.5 }) }; },
  place({ s, u, x, y, L, D, d }) {
    const Z = HEAD(D, L.half), p = { ...Z, f: d * 0.45, front: 1, face: face(u > T.land ? 'happy' : 'smile', { look: d * 0.7, lookY: 0.9 }) }, by = handsFor(s.ids.map((id, slot) => ({ id, slot, ...slotAt(s.si, id) })), x);
    for (const h of ['L', 'R']) {
      const q = by[h]; if (!q) { p[h] = way(Z[h], H(side(h) * 30, Z.tray.y + 5, side(h) * 9, -4, { grip: 1 }), Math.sin(clamp(u * 1.15, 0, 1) * Math.PI) * 1.4); continue; }   // มือว่างช่วยประคองถาด
      const on = L.all.find((o) => o.si === s.si && o.slot === q.slot), w = isDrink(q.id), ox = w ? -side(h) * 5 : -side(h) * 10, oy = w ? 6 : 1;
      const a = H(on.x - ox, Z.tray.y + 1 - oy, side(h) * 12, -8, { grip: 1 }), b = H(q.x - x - ox, q.y - y - oy, side(h) * (d === side(h) ? 9 : 2), 9, { grip: 1 });
      p[h] = u < TAKE ? way(Z[h], a, u / (TAKE - 0.02), { out: gap(h, d, 14) }) : u < T.land ? way(a, b, (u - TAKE - 0.02) / (T.land - TAKE - 0.02), { out: gap(h, d, 42) }) : way(b, Z[h], (u - T.land - 0.05) / 0.3, { up: 8 });
      if (u >= TAKE && u < T.land) p[h].held = carry({ id: q.id, ox, oy, m: s.si & 1 ? 1 : -1 }, p[h], mix(on.s, q.s, ramp(u, TAKE, T.land)));
    }
    return p;
  },
  pick({ s, u, x, y, L, D, d }) {
    const Z = HEAD(D, L.half), p = { ...Z, f: d * 0.45, front: 1, face: face('smile', { look: d * 0.7, lookY: u < 0.5 ? 0.9 : -0.4 }) }, by = handsFor(s.ids.map((id, slot) => ({ id, slot, ...slotAt(s.si, id) })), x);
    for (const h of ['L', 'R']) {
      const q = by[h]; if (!q) { p[h] = way(Z[h], H(side(h) * 30, Z.tray.y + 5, side(h) * 9, -4, { grip: 1 }), Math.sin(clamp(u * 1.1, 0, 1) * Math.PI) * 1.4); continue; }
      const on = L.all.find((o) => o.si === s.si && o.slot === q.slot), w = isDrink(q.id), ox = w ? -side(h) * 5 : -side(h) * 10, oy = w ? 6 : 1;
      const a = H(on.x - ox, Z.tray.y + 1 - oy, side(h) * 12, -8, { grip: 1 }), b = H(q.x - x - ox, q.y - y - oy, side(h) * (d === side(h) ? 9 : 2), 9, { grip: 1 });
      p[h] = u < T.grab ? way(Z[h], b, u / (T.grab - 0.04), { up: 6 }) : u < PUT ? way(b, a, (u - T.grab - 0.03) / (PUT - T.grab - 0.03), { out: gap(h, d, 42) }) : way(a, Z[h], (u - PUT) / 0.18, { out: gap(h, d, 14) });
      if (u >= T.grab && u < PUT) p[h].held = carry({ id: q.id, ox, oy, e: on.e, m: s.si & 1 ? 1 : -1 }, p[h], mix(q.s, on.s, ramp(u, T.grab, PUT)));
    }
    return p;
  },
  sweep({ s, u, x, y, L, D, d, t }) {   // ไม้กวาดเล็ก + ที่ตักผง ปัดเศษกับกลีบดอกไม้ออกจากโต๊ะ
    const Z = HEAD(D, L.half), ti = tableOf(s.si), cx = TABLES[ti].x + d * 36 - x, cy = (ti ? GY - 20 : GY + 5) - y, out = d < 0 ? 'L' : 'R', inn = d < 0 ? 'R' : 'L';   // มือฝั่งเดียวกับที่นั่งถือไม้กวาด
    const work = ramp(u, 0.04, 0.16) * (1 - ramp(u, 0.82, 0.95)), w = Math.sin((u - 0.16) * TAU * 4.6), on = u > 0.16 && u < 0.72, tools = u > 0.07 && u < 0.92;
    const br = H(cx + d * (4 + (on ? w * 10 : 0)), cy - 13 - (on ? Math.max(0, w) * 2 : 0), d * 10, 4, { grip: 1, rot: 0 }), pan = H(cx - d * 25, cy - 8, -d * 6, 8, { grip: 1 });
    const p = { ...Z, f: d * 0.45, front: 1, face: face(u > 0.74 ? 'happy' : 'smile', { look: d * 0.7, lookY: 0.9 }) };
    p[out] = way(Z[out], br, work); p[inn] = way(Z[inn], pan, work);
    if (tools) { const a = p[out], b = p[inn], tilt = on ? w * 0.32 : 0; a.held = (c, l) => l === 'back' && broom(c, a.x, a.y, d * 0.25 + tilt * d); b.held = (c, l) => l === 'back' && scoop(c, b.x, b.y, d, ramp(u, 0.3, 0.7)); }
    if (on) p.bits = { x: x + cx, y: y + cy, d, u: (u - 0.16) / 0.56 };
    if (u > 0.7) p.sparks = [{ x: x + cx, y: y + cy - 6, u: (u - 0.7) / 0.28, big: 1 }];
    return p;
  },
  up({ u, L, D }) { const e = spring(u), Z = HEAD(mix(D, 0, e), L.half); return { ...Z, face: face('open', { brow: 0.6 }) }; },
  bye({ u, job, t, L }) {
    if (job.k === 'clear') { const e = spring((u - 0.45) / 0.35), p = blend(HEAD(0, L.half), UP(L.half), clamp(e, 0, 1.15)); return { ...p, face: face(u < 0.5 ? 'happy' : 'wink'), say: line('clean', job) }; }
    return { ...(u < 0.72 ? FLEX(t) : SPIN(t)), f: 0, face: face(u < 0.34 ? 'fierce' : 'wink', { blush: 0.5 }), say: line('eat', job), sparks: u > 0.1 && u < 0.5 ? [-1, 1].map((d) => ({ dx: d * 47, dy: -98, u: (u - 0.1) / 0.4 })) : null };
  },
  home: ({ u }) => ({ ...HOLD(), f: 0.2 * (1 - u), face: face('happy') }),
  wash({ u, t, L, steps }) {   // ล้างจานฟองฟูบนถาดของตัวเอง (เพิ่งกินเอง = ถาดยังอยู่บนหัว)
    const a = ramp(u, 0, 0.16), p = blend((steps.at(-2).item ? HEAD(0, L.half) : UP(L.half)), HOLD(-3, L.half), a), foam = ramp(u, 0.14, 0.4) * (1 - ramp(u, 0.76, 0.82)), scrub = u > 0.18 && u < 0.74;
    p.tray.layer = a > 0.6 ? undefined : 'over'; p.tray.half = mix(L.half, SHORT, ramp(u, 0.76, 0.86));
    const rub = ramp(u, 0.15, 0.25) * (1 - ramp(u, 0.7, 0.79)), k = t * 0.013;   // มือค่อย ๆ เข้าไปถู ไม่กระโดด
    if (rub) { p.R = way(p.R, H(10 + Math.cos(k) * 13, -52 + Math.sin(k) * 4, 12, 7, { grip: 1 }), rub); p.L = way(p.L, H(-p.tray.half - 2.4 + Math.cos(k * 0.5) * 1.6, -43.4, -6, 2, { grip: 1 }), rub); }
    p.tray.over = foam > 0.02 ? (c) => suds(c, p.tray.half, foam, t) : null;
    return { ...p, drop: 4 * foam, lean: scrub ? Math.sin(t * 0.013) * 0.02 : 0, f: 0, face: face(scrub ? 'content' : 'happy'), foam, say: u > 0.8 ? 'เอี่ยมเลย!' : '', sparks: u > 0.78 ? [{ dx: 14, dy: -52, u: (u - 0.78) / 0.22, big: 1 }] : null };
  },
};

// ── เครื่องมือ ฟอง ─────────────────────────────────────────────────
function broom(c, x, y, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.lineCap = 'round';
  P(c, 'M0 -13 L0 4', null, '#C98A4E', 3.4); P(c, 'M-.6 -12 L-.6 3', null, '#F3C68A', 1.2);
  const b = P(c, 'M-3.4 3 Q0 1.6 3.4 3 C6 7 8 11 8.6 14.4 Q0 17.4 -8.6 14.4 C-8 11 -6 7 -3.4 3Z', G(c, 0, 2, 0, 16, '#FFE59C', '#F6CB6A', '#DFA84A'));
  inside(c, b, () => P(c, 'M-1.6 4 L-5 16 M0 4 L-1.4 16 M1.6 4 L2.4 16 M2.6 4 L6 15', null, 'rgba(190,130,50,.5)', 0.8)); P(c, 'M-4.2 5 Q0 3.6 4.2 5', null, '#FB9DB0', 2.4);
  c.restore();
}
function scoop(c, x, y, d, full) {
  c.save(); c.translate(x, y); c.scale(d, 1); c.lineCap = 'round';
  P(c, 'M-9 -2 L1 3', null, '#F08CA2', 3); P(c, 'M0 1 L4 -4 L17 7.4 Q16 9.4 13 9 L2 8 Q-1 6 0 1Z', G(c, 0, -4, 6, 9, '#FFD3DB', '#FBA8B8', '#EA849A'));
  if (full > 0) for (let i = 0; i < 5 * full; i++) E(c, 6 + (i % 3) * 3, 3.6 + (i % 2) * 1.6, 1.5, 0.9, i % 2 ? '#FFDF4C' : '#E9B872', i);
  P(c, 'M3 6.4 L13 7.6', null, 'rgba(255,255,255,.6)', 1); c.restore();
}
/** ฟองฟูบนถาด */
function suds(c, half, k, t) {
  const n = 9; c.save(); c.globalAlpha *= Math.min(1, k * 1.6);
  for (let j = 0; j < 2; j++) for (let i = 0; i < n - j; i++) { const v = (i + 0.5 + j * 0.5) / n, x = (v * 2 - 1) * half * 0.8, r = (6.4 + 3 * Math.sin(i * 2.4 + j)) * k * (1 + 0.06 * Math.sin(t * 0.012 + i)), y = -r * 0.4 - (j ? 7 : 0) * k - 7 * k * Math.sin(v * Math.PI); E(c, x, y, r, r * 0.94, G(c, x - r, y - r, x + r, y + r, '#FFFFFF', '#F6FBFF', i % 3 ? '#D8E9F8' : '#FBDDE8')); E(c, x - r * 0.3, y - r * 0.36, r * 0.24, r * 0.17, '#fff', -0.5); }
  c.restore();
}

// ── ตอนไม่มีงาน: ยืนประจำ อวดกล้าม ขัดถาด · งีบ · ตื่น ─────────────────────
function idle(tb, t) {
  const quiet = quietSince(tb), guest = tb.s.some((s) => s.on), wake = tb.woke && tb.nap > T.nap ? t - tb.woke : 1e9;
  if (guest && wake < 1700) {   // มีคนมานั่ง: สะดุ้งตื่น เด้งขึ้นจากฐาน
    const u = wake / 1700, e = spring(u / 0.3), p = blend(NAP(t), HOLD(), clamp(e, 0, 1.25));
    if (u > 0.42) p.L = way(HOLD().L, WAVE(t), (u - 0.42) / 0.16);
    return { key: 'wake', pose: { ...p, drop: mix(36, 0, e), f: -0.3 * ramp(u, 0.4, 0.6), face: u < 0.4 ? face('wow') : face('happy', { blush: 0.5 }), say: u < 0.4 ? '!' : 'มาแล้วเหมียว!', big: u < 0.4 } };
  }
  const n = quiet ? t - quiet - T.nap : -1;
  if (n > 0) {
    if (n < 1500) { const u = n / 1500, p = HOLD(-3 * Math.sin(u * Math.PI)); return { key: 'yawn', pose: { ...p, drop: -6 * Math.sin(u * Math.PI), f: 0, lean: 0.03 * Math.sin(u * Math.PI), face: face('yawn', { open: Math.sin(u * Math.PI) }) } }; }
    const z = n % 21000 > 15000 && n % 21000 < 17600 && n > 9000;   // ละเมอ
    return { key: 'nap', ms: 1300, pose: { ...NAP(t), zz: ramp(n, 2800, 3600), lean: Math.sin(t * 0.0011) * 0.03 + (z ? Math.sin(t * 0.012) * 0.02 : 0), face: face('sleep', z ? { mouth: 'open', open: 0.3 + 0.3 * Math.abs(Math.sin(t * 0.01)) } : null), say: z ? 'งืม… ยกไหวอยู่…' : '' } };
  }
  const c = (t - (tb.last || 0)) % 16000, p = HOLD(Math.sin(t * 0.0026) * 0.7), l = Math.sin(t * 0.0007) * 0.8;
  if (c > 5200 && c < 7900) return { key: 'flex', pose: { ...FLEX(t), f: 0, face: face(c < 6900 ? 'fierce' : 'wink', { blush: 0.4 }), sparks: c > 5700 && c < 6900 ? [-1, 1].map((d) => ({ dx: d * 47, dy: -98, u: (c - 5700) / 1200 })) : null } };
  if (c > 11000 && c < 13600) {
    const n = Math.floor((t - (tb.last || 0)) / 16000) % 3;
    if (n === 0 || (n === 2 && tb.s.some((s) => s.on && !s.food.length))) return { key: 'wave', pose: { ...p, L: WAVE(t), f: -0.4, tilt: -0.05, face: face('happy', { blush: 0.4 }), say: tb.s.some((s) => s.on && !s.food.length) ? 'สั่งได้เลยน้า' : '' } };
    if (n === 1) { const k = 0.5 - 0.5 * Math.cos(((c - 11000) / 2600) * TAU * 2), hi = k > 0.8; return { key: 'press', pose: { ...PRESS(k), f: 0, face: face(hi ? 'happy' : 'fierce', { blush: 0.5 }), say: k > 0.35 ? 'ฮึบ!' : '', sparks: null } }; }
    const k = t * 0.009; return { key: 'polish', pose: { ...p, R: H(7 + Math.cos(k) * 13, -47 + Math.sin(k) * 2.8, 13, 6, { grip: 1 }), tilt: 0.05, f: 0, face: face('content', { eyes: 'open', lookY: 1 }), sparks: [{ dx: 10, dy: -50, u: (c - 11000) % 1300 / 1300 }] } };
  }
  return { key: 'stand', pose: { ...p, f: guest ? -0.4 : l * 0.3, bob: Math.sin(t * 0.0026) * 0.5, face: c > 8600 ? face('smile', { look: guest ? -0.6 : l, blink: blink(t) }) : face('happy') } };
}
const WAVE = (t) => H(-43 + Math.sin(t * 0.015) * 5, -90, -7, 6, { rot: -0.25 + Math.sin(t * 0.015) * 0.35 });
const NAP = (t) => { const b = Math.sin(t * 0.0018); return { drop: 35 + b * 1.3, tilt: 0.1 + Math.sin(t * 0.0009) * 0.035, L: H(-19, -15.4 + b * 0.4, -8, 3, { grip: 1 }), R: H(19, -15.4 + b * 0.4, 8, 3, { grip: 1 }), tray: { x: 0, y: -18.4 + b * 0.4, rot: 0, half: 20 }, f: 0 }; };

// ── รวม ──────────────────────────────────────────────────────────
const mem = { key: '', from: null, at: 0, cur: null, gone: null, gone0: 0 };
/**
 * ท่าของหุ่นตอนนี้ · b = botAt(...) หรือ null (ว่าง) · t = เวลาห้อง (ms) · wall = เวลาเครื่อง (ms) ใช้ไหลต่อท่า
 * คืน { x, y (เส้นเท้า), …ท่าสำหรับ drawBot, front (แขนอยู่หน้าโต๊ะ), stall (สภาพตู้/หัวกด), counter (แก้วใต้หัวกด), say, sparks, … }
 */
export function botPose(tb, b, t, wall) {
  const st = { gone: new Set(), back: {}, cups: new Set(), press: {}, open: 0 };
  let x = BOT_HOME, key, ms = 260, p;
  if (b) {
    const { job, step: s, steps, u } = b, L = loadOf(tb, job, steps, t), y = footY(b.x), ti = tableOf(job.s[0]), at = steps.find((q) => q.k === 'go');
    x = b.x;
    const v = s.a == null ? 0 : 4 * u * (1 - u) * Math.sign(s.b - s.a);   // ความเร็ว −1..1
    // ของที่หยิบไปแล้ว (ตู้/แก้ว) ว่างอยู่จนออกเดิน แล้วเติมกลับ
    if (job.k === 'serve' && t < at.t0 + 1500) {
      const c = steps.find((q) => q.k === 'case'), g = steps.find((q) => q.k === 'tap'), used = {};
      if (c && t > c.t1) for (const q of c.items) { const i = used[q.id] = (used[q.id] ?? -1) + 1, r = (t - at.t0 - 700 - 120 * Object.keys(st.back).length) / 420; st.gone.add(q.id + i); if (r > 0) { st.back[q.id + i] = Math.min(1, r); } }
      if (g && t > g.t1 && t < at.t0 + 900) for (const q of g.items) st.cups.add(q.id);
    }
    p = DO[s.k]({ s, u, x, y, L, job, steps, t, st, v, D: DROP[ti], d: s.si & 1 ? 1 : -1 });
    p.tray.items = L.all.filter((q) => t >= q.in && t < q.out && !q.off && !(s.k === 'wash' && u > 0.6)).map((q) => ({ ...q, y: q.y || 0, rot: v ? Math.sin(t * 0.021 + q.x) * 0.035 * Math.abs(v) : 0 }));
    if (job.k === 'clear') {   // ของบนถาดขยับที่ (เก็บโต๊ะต่อไป ถาดยาวขึ้น) = เลื่อนไปหาที่ใหม่ ไม่กระโดด
      const e = mem.wall && wall - mem.wall < 400 ? 1 - Math.exp((mem.wall - wall) / 80) : 1, was = mem.tx || {}; mem.tx = {};
      for (const q of p.tray.items) { if (was[q.n] != null) q.x = mix(was[q.n], q.x, e); mem.tx[q.n] = q.x; }
    } else mem.tx = null;
    if (s.k === 'toCase' || s.k === 'toTap') { const a = Math.sin((x / STRIDE) * TAU) * 9 * Math.min(1, Math.abs(v) * 1.7); p.L = { ...p.L, x: p.L.x + a, y: p.L.y - Math.abs(a) * 0.4 }; p.R = { ...p.R, x: p.R.x - a, y: p.R.y - Math.abs(a) * 0.4 }; }
    key = job.t0 + s.k + s.si; p.step = s.k; p.u = u; p.moving = Math.abs(v); p.dir = Math.sign(v) || 1;
    if (s.k === 'go') ms = 420;
  } else { const q = idle(tb, t); p = q.pose; key = q.key; ms = q.ms || 320; }
  if (key !== mem.key) { mem.from = mem.key && wall - mem.wall < 400 ? mem.cur : null; mem.key = key; mem.at = wall; }
  mem.wall = wall;
  p = blend(mem.from, p, ease((wall - mem.at) / ms));
  if ((wall - mem.at) / ms >= 1) mem.from = null;
  mem.cur = p;
  if (p.face && p.face.eyes === 'open' && p.face.blink === undefined) p.face.blink = blink(t);
  return Object.assign(p, { x, y: footY(x), spin: x - BOT_HOME, stall: st, front: !!p.front, key: b ? '' : key });
}
/** ท่าโชว์บนแท็บเล็ต: ชูถาดที่มีของเหนือหัว */
export function posterPose() {
  const p = UP(SHORT);
  p.tray.items = [{ id: 'flowertart', x: -15, s: 0.16 }, { id: 'lychee', x: 16, s: 0.16 }];
  return { ...p, f: 0, tilt: -0.05, face: face('happy', { blush: 0.5 }) };
}

// ── วาดของรอบตัวหุ่น ───────────────────────────────────────────────
/** แก้วใต้หัวกด + สายน้ำ (วาดหลังซุ้ม ก่อนตัวหุ่น) */
export function drawCounter(c, p, t) {
  for (const q of p.counter || []) {
    if (q.flow) { const top = wy(SPOUT) - 1, id = q.id, sway = Math.sin(t * 0.05) * 0.25, end = q.y - (12 + 92 * (q.L || 0)) * q.s; c.save(); c.lineCap = 'round'; P(c, `M${q.x} ${top} Q${q.x + sway} ${(top + end) / 2} ${q.x} ${end}`, null, JUICE[id][1], 2.5); P(c, `M${q.x - 0.3} ${top} L${q.x - 0.3} ${end}`, null, 'rgba(255,255,255,.6)', 0.8); c.restore(); }
    c.save(); c.translate(q.x, q.y); c.scale(q.s, q.s); if (q.L == null) drawDish(c, q.id, 0); else drawPour(c, q.id, q.L); c.restore();
  }
}
const star = (c, x, y, s, col) => P(c, `M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z`, col);
/** ลูกโป่งจมูกตอนงีบ — อยู่ชั้นเดียวกับตัวหุ่น (ใครมายืนข้างหน้าต้องบังได้) */
export function drawSnot(c, p, t) {
  if (!p.zz) return;
  const b = 0.5 + 0.5 * Math.sin(t * 0.0018 - 0.6), r = 2.4 + b * 4.2, x = p.x + 1 + r * 0.7, y = p.y - 83.4 + p.drop + r * 0.2;
  c.save(); c.globalAlpha *= p.zz; E(c, x, y, r, r, 'rgba(206,234,252,.62)'); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 0.9; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); E(c, x - r * 0.35, y - r * 0.38, r * 0.26, r * 0.18, '#fff'); c.restore();
}
/** ตัว z ตอนงีบ: อบครั้งเดียวแล้วย่อเอา (ตั้งขนาดฟอนต์ใหม่ทุกเฟรม = เบราว์เซอร์ต้องสร้างฟอนต์ใหม่ทุกครั้ง) */
let zFont = false;
function zGlyph(c) {
  zFont ||= document.fonts.check('700 15px Mali');   // ฟอนต์ยังไม่มา = อบแยกไว้ก่อน พอมาแล้วอบใหม่
  return bake(zFont ? 'z' : 'z0', [-11, -12, 22, 24], scaleOf(c, 4), (g) => {
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 15px Mali, sans-serif';
    g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.92)'; g.strokeText('z', 0, 0); g.fillStyle = '#8E6BD0'; g.fillText('z', 0, 0);
  });
}
/** ชั้นบนสุด: ประกาย ฟอง Zzz ฟองคำพูด */
export function drawBotFx(c, p, t) {
  for (const q of p.sparks || []) {
    const x = q.x ?? p.x + q.dx, y = q.y ?? p.y + q.dy, u = clamp(q.u, 0, 1), n = q.big ? 6 : 4;
    c.save(); c.globalAlpha = Math.sin(u * Math.PI);
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.5, r = (q.big ? 19 : 11) * ease(u) + 3; star(c, x + Math.cos(a) * r * 1.2, y + Math.sin(a) * r * 0.66, (q.big ? 3.4 : 2.5) * (1 - u * 0.4), i % 2 ? '#FFFFFF' : '#FFE07A'); }
    c.restore();
  }
  if (p.burst) { c.save(); c.globalAlpha = 1 - p.burst; c.lineCap = 'round'; for (const a of [-2.5, -2.1, -1, -0.6]) { const r0 = 52 + 16 * p.burst, r1 = r0 + 9 * (1 - p.burst); P(c, `M${p.x + Math.cos(a) * r0} ${p.y - 104 + Math.sin(a) * r0 * 0.8} L${p.x + Math.cos(a) * r1} ${p.y - 104 + Math.sin(a) * r1 * 0.8}`, null, '#FFFFFF', 2.6); } c.restore(); }
  if (p.bits) {   // เศษกับกลีบถูกปัดเข้าที่ตัก
    const { x, y, d, u } = p.bits; for (let i = 0; i < 7; i++) { const s = i * 0.11, k = clamp((u - s) * 2.6, 0, 1); if (k >= 1) continue; const x0 = x + d * (12 - i * 2.2), x1 = x - d * 16; c.save(); c.translate(mix(x0, x1, k), y + 1 + (i % 3) - Math.sin(k * Math.PI) * 5); c.rotate(i + k * 5); E(c, 0, 0, 1.8, 1, i % 2 ? '#FFDF4C' : '#E9B872'); c.restore(); }
  }
  if (p.nibble) {   // เศษขนมร่วงจากปากตอนน้องหุ่นกัด
    const { dx, dy, u, id } = p.nibble, col = CRUMB[id] || ['#E9B872']; c.save(); c.globalAlpha = 1 - u * u;
    for (let i = 0; i < 7; i++) E(c, p.x + dx + (i - 3) * (1.4 + u * 4.4), p.y + dy - Math.sin(Math.min(1, u * 1.6) * Math.PI) * (3 + (i % 3) * 2) + u * u * 24, 1.4, 1.05, col[i % col.length], i + u * 4);
    c.restore();
  }
  if (p.foam > 0.2) for (let i = 0; i < 7; i++) { const u = (t * 0.00042 + i * 0.143) % 1, x = p.x + Math.sin(i * 2.4) * 30 + Math.sin(t * 0.003 + i) * 4, y = p.y - 58 - u * 44, r = 2 + (i % 3); c.save(); c.globalAlpha = Math.min(1, u * 6) * (1 - u) * p.foam; E(c, x, y, r, r, 'rgba(214,236,252,.7)'); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 0.8; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); E(c, x - r * 0.3, y - r * 0.35, r * 0.28, r * 0.2, '#fff'); c.restore(); }
  if (p.zz) {
    const z = zGlyph(c), [bx, by, bw, bh] = z.box;
    for (let i = 0; i < 3; i++) { const u = (t * 0.00033 + i / 3) % 1, k = (8 + u * 7) / 15; c.save(); c.globalAlpha = p.zz * Math.min(1, u * 5) * (1 - ramp(u, 0.65, 1)); c.translate(p.x + 31 + u * 17 + Math.sin(u * 7) * 3, p.y - 78 - u * 34); c.rotate(0.16); c.drawImage(z.cv, bx * k, by * k, bw * k, bh * k); c.restore(); }
  }
  if (p.say) {
    const load = p.tray?.layer === 'over' ? (p.tray.items?.length ? 30 : 10) : 0, y = p.y + Math.min(-126 + Math.max(0, p.drop), p.tray?.layer === 'over' ? p.tray.y - 14 - load : -200 + 74) - (p.tray?.layer === 'over' ? 0 : 6), fs = p.big ? 13 : 10.5;
    c.save(); c.font = `700 ${fs}px Mali, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const w = c.measureText(p.say).width + 18, h = fs * 0.95; c.translate(p.x, y);
    c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.roundRect(-w / 2, -h, w, h * 2, h); c.fill(); c.beginPath(); c.moveTo(-5, h - 1); c.lineTo(0, h + 5); c.lineTo(5, h - 1); c.fill();
    c.fillStyle = p.big ? '#E0567E' : '#7A4BB8'; c.fillText(p.say, 0, 0.8); c.restore();
  }
}
