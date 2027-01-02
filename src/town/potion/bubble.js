// src/town/potion/bubble.js
// ─────────────────────────────────────────────────────────────
// ฟองอากาศยักษ์ของน้ำยาเหมียวฟองสบู่ (ผู้ใช้ 25 ธ.ค. 2026): ฟองคลุมน้องทั้งตัว ลอยเหนือพื้นนิดหนึ่ง บังคับเดิน/กระโดดเหมือนเดิม
//   แต่ร่อนช้าแบบบินลอย · นั่ง ทำท่า เล่นเครื่องเล่น ฟองติดตัวไปด้วย · ผิวฟองเด้งดึ๋งด้วยสปริง
// ตำแหน่งจริงของน้อง (y ที่เดิน/นั่ง/ใช้ประตู) ไม่เปลี่ยน — ที่ลอยขึ้น (z.h) เป็นแค่ภาพ ทุกระบบเดิมจึงใช้ได้ครบ
// ใช้ทั้งตัวเราและเพื่อนในห้อง (รหัสฤทธิ์ 'b' ส่งอยู่แล้ว) สูตรเดียวกันทั้งสองเครื่อง
// ─────────────────────────────────────────────────────────────
import { sprite } from './art.js';

export const BUB = { r: 63, mid: 46, hover: 24, g: 0.17, fall: 2, puff: -6, bounce: -8, roof: 232 };   // r รัศมี · mid กลางตัวเหนือเท้า · hover ลอยเหนือพื้น · roof ลอยได้สูงสุดเหนือพื้นที่ออกตัว (= กระโดดสองชั้นเดิม)
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/** a โตเท่าไร · h ลอยเหนือพื้น · q แบน/ยืด · k เอียงลากตาม · tilt น้องเอนตามทาง · pop วงฟองแตก */
export const newBub = () => ({ a: 0, av: 0, h: 0, hv: 0, q: 0, qv: 0, k: 0, kv: 0, tilt: 0, pop: 0, x: null, vx: 0, vy: 0, air: false, n: 0, beat: 0, t: Math.random() * 400 });
/** ดึ๋ง! แรง f (+ = แบนลง · − = ยืดขึ้น) */
export const boing = (z, f) => { z.qv += f; };
/** หนึ่งก้าว · b = { x, air, vy, sit, size, n (จำนวนครั้งที่ดีดตัว) } */
export function stepBub(z, on, b, dt) {
  if (!on && !z.a && !z.pop) return;
  z.t += dt;
  if (z.pop) z.pop = z.pop > 1 ? 0 : z.pop + dt / 15;
  if (!on && z.a) { z.pop = 0.01; z.popA = z.a; z.a = z.av = 0; }                       // หมดฤทธิ์ = แตกดังปุ๊ (ตัวน้องค่อย ๆ ลงพื้นด้วยสปริง h)
  const x0 = z.x ?? b.x, far = Math.abs(b.x - x0) > 60, vx = far || !dt ? 0 : (b.x - x0) / dt; z.x = b.x;
  if (on) {
    const v = clamp(vx, -9, 9), dv = clamp(v - z.vx, -3, 3);
    z.kv -= dv * 0.014; z.qv -= Math.abs(dv) * 0.004; z.vx = v;                          // ออกตัว/หยุด/กลับทิศ: ผิวฟองลากตามช้ากว่าตัว
    if (b.air && !z.air) z.qv -= 0.035;
    if (b.n !== z.n) { z.qv -= 0.05; z.n = b.n; }                                        // ดีดตัวขึ้น = ยืดสูง
    if (!b.air && z.air) { const f = clamp(z.vy, 0.6, 6); z.qv += 0.022 * f + 0.02; z.hv -= 0.75 * f; }   // แตะพื้น = แบนแล้วเด้งกลับ
    if (b.sit !== z.sit) { z.qv += 0.05; z.sit = b.sit; }
    z.beat += dt * (Math.abs(v) > 0.4 ? 1 : 0.42);
    if (z.beat > 34) { z.beat = 0; z.qv += Math.abs(v) > 0.4 ? 0.017 : 0.013; }          // ดึ๋งเบา ๆ เป็นจังหวะแม้ลอยอยู่เฉย ๆ
    z.vy = b.vy;
  }
  z.air = b.air;
  const up = on ? (b.sit ? 4 : BUB.hover * b.size + Math.sin(z.t * 0.045) * 2.6) : 0;
  const n = Math.min(6, Math.ceil(dt)), h = Math.min(dt, 10) / n;
  for (let i = 0; i < n; i++) {
    if (on) { z.av += ((1 - z.a) * 0.05 - z.av * 0.2) * h; z.a += z.av * h; }
    z.hv += ((up - z.h) * 0.03 - z.hv * 0.2) * h; z.h += z.hv * h;
    z.qv += (-0.13 * z.q - 0.075 * z.qv) * h; z.q += z.qv * h;
    z.kv += (-0.09 * z.k - 0.085 * z.kv) * h; z.k += z.kv * h;
  }
  z.q = clamp(z.q, -0.2, 0.2); z.k = clamp(z.k, -0.22, 0.22); if (z.h < 0) { z.h = 0; z.hv = Math.max(0, z.hv); }
  const lean = on && !b.sit ? clamp(z.vx * 0.032, -0.2, 0.2) + Math.sin(z.t * 0.031) * 0.045 : 0;
  z.tilt += (lean - z.tilt) * Math.min(1, 0.09 * dt);
  if (!on && z.h < 0.3 && Math.abs(z.hv) < 0.05 && !z.pop) { z.h = z.hv = z.q = z.qv = z.k = z.kv = z.tilt = 0; z.x = null; }
}
/** กลางอากาศในฟอง: ร่วงช้า ความเร็วตกมีเพดาน · ลอยไม่เกิน roof เหนือพื้นที่ออกตัว · คืนความเร็วแนวตั้งใหม่ */
export function floatVy(vy, y, base, dt) {
  vy += BUB.g * dt;
  if (vy > BUB.fall) vy += (BUB.fall - vy) * Math.min(1, 0.14 * dt);
  if (y < base - BUB.roof && vy < 0.25) vy += (0.25 - vy) * Math.min(1, 0.3 * dt);
  return vy;
}

// ── ภาพ ───────────────────────────────────────────────────────
const S = 260, PAD = 14, FULL = (S + PAD) * 2, pics = {};
const HUES = [[255, 172, 214], [214, 180, 255], [168, 210, 255], [164, 240, 232], [255, 240, 178], [255, 200, 190]];
const hue = (u, a) => { u = (((u % 1) + 1) % 1) * HUES.length; const i = Math.floor(u), f = u - i, p = HUES[i], q = HUES[(i + 1) % HUES.length]; return `rgba(${p.map((v, j) => Math.round(v + (q[j] - v) * f)).join()},${a})`; };
const sheet = (name, fn) => (pics[name] ||= (() => { const cv = document.createElement('canvas'); cv.width = cv.height = FULL; const c = cv.getContext('2d'); c.translate(S + PAD, S + PAD); fn(c); return cv; })());
/**
 * ฟิล์มสีรุ้งรอบขอบ: คิดทีละพิกเซล สีไล่ต่อเนื่องไม่มีรอยต่อเป็นเส้นรัศมี
 *   r = กลางแถบ (ส่วนของรัศมี) · w = ความกว้างฟุ้ง · turns = รอบสีต่อหนึ่งวง · wave = แถบพลิ้วเข้าออก
 */
function halo(c, r, w, a, turn, turns, wave = 0) {
  const im = c.createImageData(FULL, FULL), d = im.data, m = S + PAD;
  for (let y = 0; y < FULL; y++) for (let x = 0; x < FULL; x++) {
    const dx = x + 0.5 - m, dy = y + 0.5 - m, q = Math.sqrt(dx * dx + dy * dy) / S;
    if (q > 1 || q < r - w * 3) continue;
    const t = Math.atan2(dy, dx) / TAU, e = (q - r - wave * Math.sin(t * TAU * 3 + turn * 9)) / w, v = a * Math.exp(-e * e) * Math.min(1, (1 - q) * 40);
    if (v < 0.004) continue;
    const u = ((((turn + t * turns + (q - r) * 0.5) % 1) + 1) % 1) * HUES.length, i = Math.floor(u), f = u - i, A = HUES[i % HUES.length], B = HUES[(i + 1) % HUES.length], o = (y * FULL + x) * 4;
    d[o] = A[0] + (B[0] - A[0]) * f; d[o + 1] = A[1] + (B[1] - A[1]) * f; d[o + 2] = A[2] + (B[2] - A[2]) * f; d[o + 3] = v * 255;
  }
  c.putImageData(im, 0, 0);
}
/** เสี้ยวแสง: ปลายเรียวสองข้าง ขอบนุ่ม */
function crescent(c, r, a0, a1, w, a, col = '255,255,255') {
  for (let j = 0; j < 7; j++) {
    const g = 1 - j / 7, half = (w / 2) * g, d = (a1 - a0) * 0.06 * j;
    c.beginPath();
    for (let i = 0; i <= 30; i++) { const u = i / 30, t = a0 + d + (a1 - a0 - 2 * d) * u, e = half * Math.sin(u * Math.PI) ** 0.6; c.lineTo(Math.cos(t) * (r + e), Math.sin(t) * (r + e)); }
    for (let i = 30; i >= 0; i--) { const u = i / 30, t = a0 + d + (a1 - a0 - 2 * d) * u, e = half * Math.sin(u * Math.PI) ** 0.6; c.lineTo(Math.cos(t) * (r - e), Math.sin(t) * (r - e)); }
    c.closePath(); c.fillStyle = `rgba(${col},${a / 7})`; c.fill();
  }
}
const disc = (c) => { c.beginPath(); c.arc(0, 0, S, 0, TAU); c.clip(); };
/** เนื้อฟอง: ใสกลาง ขุ่นขึ้นที่ขอบ + ขอบขาวนุ่ม */
const shell = () => sheet('shell', (c) => {
  c.save(); disc(c);
  let g = c.createRadialGradient(0, 0, S * 0.3, 0, 0, S);
  for (const [o, v] of [[0, 'rgba(236,250,255,.05)'], [0.55, 'rgba(214,240,255,.09)'], [0.8, 'rgba(206,222,255,.2)'], [0.93, 'rgba(226,212,255,.36)'], [1, 'rgba(255,255,255,.55)']]) g.addColorStop(o, v);
  c.fillStyle = g; c.fillRect(-S, -S, S * 2, S * 2);
  g = c.createLinearGradient(0, S * 0.35, 0, S); g.addColorStop(0, 'rgba(255,196,232,0)'); g.addColorStop(1, 'rgba(255,196,232,.26)'); c.fillStyle = g; c.fillRect(-S, 0, S * 2, S);
  c.restore();
  for (let j = 0; j < 8; j++) { c.lineWidth = 11 - j * 1.3; c.strokeStyle = 'rgba(255,255,255,.085)'; c.beginPath(); c.arc(0, 0, S - 5, 0, TAU); c.stroke(); }
});
/** ฟิล์มสบู่สีรุ้ง: หมุนช้า ๆ คนละทิศสองแผ่น */
const film = (n) => sheet('film' + n, (c) => {
  halo(c, n ? 0.84 : 0.93, n ? 0.16 : 0.085, n ? 0.4 : 0.7, n * 0.4, n ? 1 : 2, n ? 0.035 : 0.012);
  c.save(); disc(c);
  // ริ้วสีไหลบนผิว
  for (const [t, r, len, w, u] of n ? [[0.6, 0.72, 1.3, 0.1, 0.1], [3.4, 0.7, 1.1, 0.08, 0.55], [5, 0.62, 0.7, 0.06, 0.3]] : [[2, 0.78, 1.2, 0.09, 0.7], [4.6, 0.76, 0.9, 0.07, 0.2]]) crescent(c, S * r, t, t + len, S * w, 0.55, hue(u, 1).slice(5, -3));
  c.restore();
});
/** แสงสะท้อน: อยู่กับที่ ไม่หมุนตามฟิล์ม · ทุกเส้นอยู่ในขอบฟอง */
const shine = () => sheet('shine', (c) => {
  crescent(c, S * 0.8, 3.5, 4.52, S * 0.105, 1); crescent(c, S * 0.79, 4.68, 4.86, S * 0.075, 0.95);
  crescent(c, S * 0.86, 0.36, 1.2, S * 0.06, 0.8); crescent(c, S * 0.72, 0.62, 0.98, S * 0.03, 0.5);
  const g = c.createRadialGradient(-S * 0.4, -S * 0.46, 0, -S * 0.4, -S * 0.46, S * 0.5); g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, S * 0.98, 0, TAU); c.fill();
});
/** เตรียมภาพไว้ก่อน (ตอนเปิดหน้าซื้อ) ฟองโผล่ครั้งแรกจะได้ไม่สะดุด */
export const warmBub = () => { shell(); film(0); film(1); shine(); };
/**
 * ฟองโดนของรอบตัวบีบ (ผู้ใช้ 25 ธ.ค. "ไม่ให้ทะลุสิ่งของ ให้เหมือนโดนบีบ"): แต่ละด้านมีระยะได้ไม่เกิน lim.l/r/t/b (หน่วยโลก วัดจากกลางฟอง)
 *   วาดฟองกลมลงผืนพักก่อน แล้ววางทีละเสี้ยวด้วยสัดส่วนของด้านนั้น (รอยต่ออยู่ตรงพิกเซลเต็ม ไม่มีเส้นคั่น) · ด้านที่ว่างป่องออกนิดหน่อยแทน
 */
const SIDES = ['l', 'r', 't', 'b'];
let tmpA = null, tmpB = null;
function squeeze(z, R, lim) {
  const q = (z.sq ||= { l: 1, r: 1, t: 1, b: 1, at: z.t }), e = 1 - Math.pow(0.86, Math.max(0, Math.min(6, z.t - q.at))); q.at = z.t;
  let push = 0; for (const n of SIDES) push += lim?.[n] != null ? Math.max(0, 1 - lim[n] / R) : 0;
  const puff = 1 + Math.min(0.07, push * 0.09); let tight = false;
  for (const n of SIDES) { const want = lim?.[n] != null ? Math.min(puff, lim[n] / R) : puff; q[n] += (want - q[n]) * e; if (Math.abs(q[n] - 1) > 0.004) tight = true; }
  return tight ? q : null;
}
/** วาดฟองรอบจุด (x, y) · s = ขนาดตัว · lim = ระยะที่ของรอบตัวยอมให้ป่อง · rot = เอียงตามที่นั่ง */
export function drawBub(c, z, x, y, s, lim = null, rot = 0) {
  const lay = (cv, k, rot, a) => { c.save(); c.globalAlpha *= a; if (rot) c.rotate(rot); const e = FULL * k; c.drawImage(cv, -e / 2, -e / 2, e, e); c.restore(); };
  if (z.pop) {   // แตก: ผิวฟองพองวูบจางหาย
    const u = Math.min(1, z.pop), r = (BUB.r * s * (z.popA || 1) * (1 + 0.22 * Math.sqrt(u))) / S;
    c.save(); c.translate(x, y); lay(film(0), r, z.t * 0.004, (1 - u) ** 2); lay(shell(), r, 0, (1 - u) ** 2 * 0.8); c.restore();
    c.save(); c.globalAlpha *= (1 - u) * 0.95; for (let i = 0; i < 12; i++) { const t = (i / 12) * TAU + 0.2, d = r * S * (0.96 + 0.34 * u), e = (2.4 + (i % 3)) * s * (1 - u * 0.5); c.drawImage(sprite('soap' + (i % 3)), x + Math.cos(t) * d - e, y + Math.sin(t) * d + u * u * 9 - e, e * 2, e * 2); } c.restore();
  }
  if (z.a <= 0.02) return;
  const k = (BUB.r * s * z.a) / S, w = 0.011 * Math.sin(z.t * 0.13), w2 = 0.009 * Math.sin(z.t * 0.083 + 1);
  const sq = squeeze(z, BUB.r * s * z.a, lim), skin = (g) => {
    const on = (cv, k2, turn, a) => { g.save(); g.globalAlpha *= a; if (turn) g.rotate(turn); const e = FULL * k2; g.drawImage(cv, -e / 2, -e / 2, e, e); g.restore(); };
    on(shell(), k, 0, 1); on(film(1), k, -z.t * 0.0052, 0.9); on(film(0), k, z.t * 0.0075, 0.8 + 0.12 * Math.sin(z.t * 0.05)); on(shine(), k, z.k * 0.8, 0.96);
  };
  c.save(); c.translate(x, y); if (rot) c.rotate(rot);
  if (sq) {
    const M = c.getTransform(), d = Math.hypot(M.a, M.b), h = Math.ceil((FULL * k * d) / 2) + 1, N = h * 2;
    const L = Math.round(h * sq.l), W = Math.round(h * sq.r), T = Math.round(h * sq.t), B = Math.round(h * sq.b), wd = L + W, ht = T + B;
    tmpA ||= document.createElement('canvas'); tmpB ||= document.createElement('canvas');
    if (tmpA.width < N || tmpA.height < N) tmpA.width = tmpA.height = N;
    if (tmpB.width < wd || tmpB.height < ht) { tmpB.width = Math.max(tmpB.width, wd); tmpB.height = Math.max(tmpB.height, ht); }
    const a = tmpA.getContext('2d'), b = tmpB.getContext('2d');
    a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, N, N); a.setTransform(d, 0, 0, d, h, h); skin(a);
    b.clearRect(0, 0, wd, ht);
    b.drawImage(tmpA, 0, 0, h, h, 0, 0, L, T); b.drawImage(tmpA, h, 0, h, h, L, 0, W, T); b.drawImage(tmpA, 0, h, h, h, 0, T, L, B); b.drawImage(tmpA, h, h, h, h, L, T, W, B);
    const j = 0.35;   // โดนบีบอยู่: ผิวยังสั่นนุ่มแต่น้อยลง ไม่ดันทะลุของข้าง ๆ
    c.transform(1 + (z.q + w) * j, 0, 0, 1 - (z.q + w) * j, 0, 0);
    c.drawImage(tmpB, 0, 0, wd, ht, -L / d, -T / d, wd / d, ht / d);
    c.restore(); return;
  }
  c.transform(1 + z.q + w, w2, z.k + w2, 1 - z.q * 0.92 - w, 0, 0);   // แบน/ยืด + ลากเฉียง + สั่นนุ่มตลอด
  skin(c);
  c.restore();
}
