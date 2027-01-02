// src/town/grove/index.js
// ─────────────────────────────────────────────────────────────
// ป่าหิ่งห้อย (ผู้ใช้ 25 ธ.ค. 2026 — ไฟล์ "ม้านั่งไม้ใต้ต้นไม้แสงหิ่งห้อย" · ต้นซ้ายสีม่วงตามต้นเดิม)
//   ต้นไม้ไหวตามลม: ทั้งต้นเอนจากโคน (โคนอยู่กับที่) + พุ่มใบไหวทีละพุ่มรอบจุดเกาะกิ่ง + โคม/ดาวแกว่ง + สายไฟตามปลายกิ่ง
//   หิ่งห้อยหลายสีลอยวน: ชุดหลังอยู่หลังน้อง ชุดหน้าอยู่หน้าน้อง (drawGroveFront) — กลางวันเป็นประกายจาง กลางคืนเรืองเต็ม
//   ฝูงข้าง ๆ (ผู้ใช้ 27 ธ.ค.): หิ่งห้อยลอยต่อออกไปสองฝั่งของป่า ช่วงระหว่างต้นไม้ (GROVE.sides)
//   ภาพทุกชิ้นอบครั้งเดียว (picnic/bake.js) · เดินเข้าใกล้ = ทยอยอบทีละชิ้นก่อนถึงจอ
// ระยะทั้งหมดอยู่ใน GROVE (layout.js) · ที่นั่ง 2 ที่อยู่ใน PLACES
// ─────────────────────────────────────────────────────────────
import { GY, GROVE } from '../layout.js';
import { TAU, P } from '../cafe/parts.js';
import { bake, baked, put, scaleOf } from '../picnic/bake.js';
import { LEFT, RIGHT, clumpArt, clumpBox, trunkBox } from './trees.js';
import { benchArt, hangArt, hangBox, hangGlow, groundArt, groundBox } from './props.js';

const { x: X, k: K, ox: OX, oy: OY, bk: BK, half: HALF } = GROVE, TREES = [LEFT, RIGHT], BENCH_BOX = [30, 30, 1550, 950];

// ── ลม ────────────────────────────────────────────────────────
const wave = (t, p) => 0.64 * Math.sin(t * 0.019 + p) + 0.36 * Math.sin(t * 0.043 + p * 1.9);
const gust = (t) => 0.62 + 0.38 * Math.sin(t * 0.0057);
/** ต้นเอนไปทางขวากี่ส่วนของความสูง (โคนอยู่กับที่) */
const lean = (T, t) => (T === LEFT ? 0.021 : 0.018) * gust(t) * wave(t, T === LEFT ? 0 : -0.9);
const swing = (T, i, t) => 0.085 * gust(t) * wave(t * 1.35, i * 1.7 + (T === LEFT ? 0.6 : 2.4));
/** จุดบนต้น (พิกเซลแบบ) → หน่วยเมือง ห่างจากกลางลาน/พื้น ตามที่ต้นเอนอยู่ */
const onTree = (T, x, y, t) => [(x + lean(T, t) * (OY - y) - OX) * K, (y - OY) * K];
/** กลางดวงไฟที่ห้อยอยู่ (t = เวลาแกว่ง · tt = เวลาของต้น) */
const hangAt = (T, h, i, t, tt) => { const a = swing(T, i, t), L = hangGlow(h); return onTree(T, h.x - Math.sin(a) * L, h.y + Math.cos(a) * L, tt); };

// ── ภาพที่อบไว้ ──────────────────────────────────────────────────
const JOBS = TREES.flatMap((T) => [
  ...[...T.back, ...T.front].map((s) => [`grove:${T.id}${s.seed}`, clumpBox(s), (c) => clumpArt(c, s)]),
  ['grove:trunk' + T.id, trunkBox(T), T.trunk], ['grove:ground' + T.id, groundBox(T), (c) => groundArt(c, T)],
  ...T.hang.map((h, i) => [`grove:hang${T.id}${i}`, hangBox(h), (c) => hangArt(c, h)]),
]);
const ART = new Map(JOBS.map((j) => [j[0], j]));
const img = (key, k) => { const j = ART.get(key); return bake(key, j[1], k, j[2]); };
const benchImg = (k) => bake('grove:bench', BENCH_BOX, k * (BK / K), benchArt);
let jobN = 0, jobK = 0, jobT = 0;

// ── วาดต้นไม้ (c อยู่ในพิกเซลของแบบ) ────────────────────────────────────
function clump(c, T, s, i, t, k) {
  const [px, py] = s.pivot, a = 0.03 * gust(t) * wave(t * 1.18, s.seed * 0.61 + i), b = 0.007 * Math.sin(t * 0.031 + s.seed);
  c.save(); c.translate(px, py); c.rotate(a); c.scale(1 + b, 1 - b); c.translate(-px, -py); put(c, img(`grove:${T.id}${s.seed}`, k)); c.restore();
}
function hangs(c, T, t, k) {
  T.hang.forEach((h, i) => { c.save(); c.translate(h.x, h.y); c.rotate(swing(T, i, t)); put(c, img(`grove:hang${T.id}${i}`, k)); c.restore(); });
}
const bend = (c, T, t) => { const s = lean(T, t); c.transform(1, 0, -s, 1, s * OY, 0); };
function treeAt(c, T, t, k) {
  c.save(); bend(c, T, t);
  T.back.forEach((s, i) => clump(c, T, s, i, t, k)); put(c, img('grove:trunk' + T.id, k)); T.front.forEach((s, i) => clump(c, T, s, i + 5, t, k));
  c.restore();
}
/** สายไฟระหว่างสองต้น: จุดที่ u (0–1) ของเส้น */
function wireAt(t) {
  const a = [LEFT.line[0] + lean(LEFT, t) * (OY - LEFT.line[1]), LEFT.line[1]], b = [RIGHT.line[0] + lean(RIGHT, t) * (OY - RIGHT.line[1]), RIGHT.line[1]], m = [(a[0] + b[0]) / 2 + 9 * wave(t, 1.3), 556 + 5 * wave(t * 1.4, 0.4)];
  return { a, b, m, at: (u) => { const v = 1 - u; return [v * v * a[0] + 2 * v * u * m[0] + u * u * b[0], v * v * a[1] + 2 * v * u * m[1] + u * u * b[1]]; } };
}
const BULBS = Array.from({ length: 15 }, (_, i) => (i + 1) / 16);
function wire(c, t) {
  const w = wireAt(t), d = `M${w.a} Q${w.m} ${w.b}`; P(c, d, null, '#8F5A34', 5); c.save(); c.translate(-0.4, -1.2); P(c, d, null, '#E2A85C', 2); c.restore();
  for (const u of BULBS) { const [x, y] = w.at(u); c.fillStyle = '#C98A3C'; c.fillRect(x - 2.6, y, 5.2, 6); c.fillStyle = '#F6BE58'; c.beginPath(); c.arc(x, y + 11, 8, 0, TAU); c.fill(); c.fillStyle = '#FFF8D4'; c.beginPath(); c.arc(x - 0.6, y + 10.4, 5.6, 0, TAU); c.fill(); }
}

// ── หิ่งห้อย ────────────────────────────────────────────────────
const TONES = ['255,214,84', '186,255,96', '96,255,206', '255,136,212', '196,146,255', '116,196,255', '255,172,104', '255,236,140'];
const orbs = new Map();
/** ดวงเรือง: ใจกลางขาวนวล → สี → จางหมด (ภาพเดียวต่อสี) */
function orb(rgb) {
  let cv = orbs.get(rgb); if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = cv.height = 96; const c = cv.getContext('2d'), g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
  for (const [p, q] of [[0, 'rgba(255,255,250,1)'], [0.07, 'rgba(255,255,244,1)'], [0.125, `rgba(${rgb},.95)`], [0.24, `rgba(${rgb},.52)`], [0.5, `rgba(${rgb},.18)`], [1, `rgba(${rgb},0)`]]) g.addColorStop(p, q);
  c.fillStyle = g; c.fillRect(0, 0, 96, 96); orbs.set(rgb, cv); return cv;
}
/** ฝูงหนึ่ง n ตัว ลอยในช่วง x0..x1 (จากกลางป่า) สูง y0..y0+h */
const swarm = (n, from, x0, x1, y0, h) => Array.from({ length: n }, (_, j) => {
  const i = j + from, r = (n) => { const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
  return { x: x0 + r(1) * (x1 - x0), y: -y0 - r(2) * h, ax: 26 + r(3) * 40, ay: 12 + r(4) * 22, w: 0.0055 + r(5) * 0.0065, p: r(6) * TAU, f: 0.017 + r(7) * 0.022, s: 10 + r(8) * 10, rgb: TONES[i % TONES.length], front: i % 3 === 0 };
});
const MID = [-HALF, HALF, swarm(66, 0, 26 - HALF, HALF - 26, 34, 206)];
const SIDES = GROVE.sides.map(([a, b], i) => [a, b, swarm(Math.round((b - a) / 10.5), 200 + i * 100, a + 24, b - 24, 22, 214)]);   // หนาแน่นเท่ากลางป่า · เริ่มจากยอดหญ้าขึ้นไปถึงพุ่มไม้
const flyAt = (q, t) => [q.x + q.ax * Math.sin(t * q.w + q.p) + 9 * Math.sin(t * q.w * 3.1 + q.p * 2), q.y + q.ay * Math.sin(t * q.w * 1.7 + q.p * 1.3) + 5 * Math.cos(t * q.w * 4.3 + q.p)];
/** a = ความสว่าง 0–1 · c อยู่ที่กลางลาน ระดับพื้น */
function flies(c, t, a, front, list) {
  c.save();
  for (const q of list) {
    if (q.front !== front) continue;
    const f = 0.5 + 0.5 * Math.sin(t * q.f + q.p * 3), on = a * (0.1 + 0.9 * f * f * (3 - 2 * f)); if (on < 0.03) continue;
    const im = orb(q.rgb);
    for (const [back, e, z] of [[22, 0.1, 0.5], [11, 0.2, 0.7], [0, 1, 1]]) { const [x, y] = flyAt(q, t - back), s = q.s * z * (0.8 + 0.2 * f); c.globalAlpha = on * e; c.drawImage(im, x - s, y - s, s * 2, s * 2); }
  }
  c.restore();
}
/** กลีบม่วงกับใบเขียวร่วงช้า ๆ */
function drift(c, t, front) {
  for (let i = front ? 0 : 1; i < 12; i += 2) {
    const life = 620 + (i % 4) * 90, T0 = t + i * 197, u = (T0 % life) / life, n = Math.floor(T0 / life), R = (((n * 137 + i * 71) % 100) / 100), green = i % 4 === 3, x0 = green ? 100 + R * 190 : -290 + R * 220, w = Math.min(0.86, u), y = -250 + R * 60 + (250 - R * 60 - 2) * Math.min(1, u * 1.16);
    const a = Math.min(1, u * 8) * (u > 0.92 ? (1 - u) / 0.08 : 1), x = x0 + 22 * Math.sin(w * 13 + i) + 40 * w; if (a <= 0) continue;
    c.save(); c.globalAlpha = a; c.translate(x, y); c.rotate(u > 0.86 ? i : Math.sin(w * 17 + i) * 1.1 + i); c.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(w * 11 + i)));
    P(c, 'M-3.6 0 C-2.6 -2.8 1.6 -3 3.8 -0.6 C2.6 2.4 -1.6 2.8 -3.6 0Z', green ? '#9BD79A' : i % 4 === 1 ? '#F6D4FA' : '#D9B4FA'); P(c, 'M-3 0 C-1.6 -1.4 1.6 -1.6 3 -0.6', null, 'rgba(255,255,255,.6)', 0.7); c.restore();
  }
}

// ── ส่งเข้าเมือง ───────────────────────────────────────────────────
const gapTo = (camX, vw, a = -HALF, b = HALF) => Math.max(X + a - 20 - camX - vw, camX - X - b - 20);
/** ฝูงข้าง ๆ ที่อยู่ในจอ (c = พิกัดเมือง) */
function sideFlies(c, camX, vw, t, a, front) {
  for (const [x0, x1, list] of SIDES) if (gapTo(camX, vw, x0 - 50, x1 + 50) < 0) { c.save(); c.translate(X, GY); flies(c, t, a, front, list); c.restore(); }
}
/** ทุกอย่างที่อยู่หลังตัวน้อง (c = พิกัดเมือง) */
export function drawGrove(c, camX, vw, t) {
  sideFlies(c, camX, vw, t, 0.8, false);
  const gap = gapTo(camX, vw); if (gap > 900) return;
  c.save(); c.translate(X, GY); c.lineCap = c.lineJoin = 'round';
  c.save(); c.scale(K, K); c.translate(-OX, -OY); const k = scaleOf(c, 1.6);
  if (gap > 0) {   // ยังไม่เข้าจอ: อบทีละชิ้น เว้นช่วง
    if (jobK !== k) { jobK = k; jobN = 0; }
    if (jobN <= JOBS.length && t - jobT > 7) { jobT = t; if (jobN === JOBS.length) benchImg(k); else if (!baked(JOBS[jobN][0], k)) img(JOBS[jobN][0], k); jobN++; }
    c.restore(); c.restore(); return;
  }
  treeAt(c, LEFT, t, k); treeAt(c, RIGHT, t + 40, k);
  for (const T of TREES) put(c, img('grove:ground' + T.id, k));
  wire(c, t); for (const T of TREES) { c.save(); bend(c, T, T === RIGHT ? t + 40 : t); hangs(c, T, t, k); c.restore(); }
  c.restore();
  c.save(); c.scale(BK, BK); c.translate(-GROVE.box, -GROVE.boy); put(c, benchImg(k)); c.restore();
  drift(c, t, false); flies(c, t, 0.8, false, MID[2]);
  c.restore();
}
/** ชั้นหน้าน้อง: หิ่งห้อยกับกลีบที่ลอยผ่านหน้า */
export function drawGroveFront(c, camX, vw, t, S) {
  sideFlies(c, camX, vw, t, 0.72 + 0.28 * S.night, true);
  if (gapTo(camX, vw) > 0) return;
  c.save(); c.translate(X, GY); drift(c, t, true); flies(c, t, 0.72 + 0.28 * S.night, true, MID[2]); c.restore();
}
/** ไฟกลางคืน (c อยู่ที่กลางลาน ระดับถนน GY · วาดหลังม่านมืด) */
export function drawGroveLights(c, t, a, level, glow) {
  const pearl = '255,246,206', amber = '255,186,96', lilac = '206,150,255', mint = '130,255,206', T2 = [[LEFT, t], [RIGHT, t + 40]];
  // พุ่มใบเรืองสีของตัวเอง
  for (const [T, tt, x, y, w, h, rgb, q] of [[LEFT, t, 270, 240, 250, 190, lilac, 0.36], [LEFT, t, 560, 250, 200, 140, '255,170,235', 0.26], [RIGHT, t + 40, 1440, 210, 260, 180, mint, 0.27], [RIGHT, t + 40, 1140, 290, 180, 120, '190,255,150', 0.2], [RIGHT, t + 40, 1630, 400, 170, 130, mint, 0.2]]) glow(c, ...onTree(T, x, y, tt), w * K, h * K, rgb, q * a);
  // ไฟเม็ดเล็กในพุ่ม
  for (const [T, tt, list] of [[LEFT, t, [[313, 420], [558, 281], [569, 356], [470, 251], [262, 148], [413, 176], [600, 292], [505, 349]]], [RIGHT, t + 40, [[1296, 215], [1234, 318], [1459, 324], [1578, 272], [1644, 241], [1640, 280], [1403, 499], [1576, 476], [1645, 511], [1278, 428], [1416, 92], [1190, 357]]]]) list.forEach(([x, y], i) => { const [u, v] = onTree(T, x, y, tt), b = a * (0.45 + 0.55 * Math.sin(t * 0.045 + i * 2.1) ** 2); glow(c, u, v, 8, 8, amber, 0.7 * b); glow(c, u, v, 2.4, 2.4, pearl, b); });
  // โคมกับดาว: ภาพเดิมสว่างเต็มทับม่าน + แสงฟุ้ง
  for (const [T, tt] of T2) T.hang.forEach((h, i) => { const [x, y] = hangAt(T, h, i, t, tt); glow(c, x, y, 40, 42, amber, 0.62 * a); if (level) glow(c, x, y - 30, 70, 60, amber, 0.2 * a); });
  c.save(); c.scale(K, K); c.translate(-OX, -OY); const k = scaleOf(c, 1.6); c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 0.86 * Math.min(1, a);
  wire(c, t); for (const [T, tt] of T2) { c.save(); bend(c, T, tt); hangs(c, T, t, k); c.restore(); }
  c.restore();
  const w = wireAt(t); BULBS.forEach((u, i) => { const [x, y] = w.at(u), X0 = (x - OX) * K, Y0 = (y + 11 - OY) * K, b = a * (0.76 + 0.24 * Math.sin(t * 0.05 + i * 1.3)); glow(c, X0, Y0, 11, 11, amber, 0.62 * b); glow(c, X0, Y0, 3.6, 3.6, pearl, b); });
  for (const [T, tt] of T2) T.hang.forEach((h, i) => { const [x, y] = hangAt(T, h, i, t, tt); glow(c, x, y, 9, 11, pearl, 0.9 * a); });
  // แสงตกพื้นกับม้านั่ง
  glow(c, 0, -46, 128, 66, amber, 0.44 * a);
  if (level) { const s = a * (0.3 + 0.2 * level); glow(c, 0, 5, 190, 20, amber, 0.62 * s); glow(c, -205, 4, 110, 16, lilac, 0.56 * s); glow(c, 208, 4, 112, 16, mint, 0.46 * s); }
  c.save(); if (level) c.globalCompositeOperation = 'lighter'; flies(c, t, a, false, MID[2]); c.restore();
}
/** ฝูงข้าง ๆ เรืองทับม่านกลางคืน (c = พิกัดเมือง · เห็นได้แม้ตัวป่าอยู่นอกจอ) */
export function drawGroveSides(c, camX, vw, t, a, level) { c.save(); if (level) c.globalCompositeOperation = 'lighter'; sideFlies(c, camX, vw, t, a, false); c.restore(); }
/** ดวงไฟไว้ทาแสงขอบตัวน้อง (town-daylight.js) */
export const GROVE_LIGHTS = [...TREES.flatMap((T) => T.hang.map((h) => ({ x: X + (h.x - OX) * K, y: GY + (h.y + hangGlow(h) - OY) * K, r: 66, w: 0.7 }))), { x: X, y: GY - 142, r: 110, w: 0.6 }];
/** ภาพย่อ (แผนที่เรือ): ต้นม่วงกับม้านั่งและต้นเขียว — ฐานกลางที่ 0,0 หน่วยเมือง */
export function drawGroveMini(c) {
  c.save(); c.lineCap = c.lineJoin = 'round'; c.scale(K, K); c.translate(-OX, -OY);
  for (const T of TREES) { for (const s of T.back) clumpArt(c, s); T.trunk(c); for (const s of T.front) clumpArt(c, s); groundArt(c, T); }
  wire(c, 0); for (const T of TREES) for (const h of T.hang) { c.save(); c.translate(h.x, h.y); hangArt(c, h); c.restore(); }
  c.restore(); c.save(); c.scale(BK, BK); c.translate(-GROVE.box, -GROVE.boy); benchArt(c); c.restore();
}
