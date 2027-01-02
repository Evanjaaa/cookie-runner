// src/render/banana-obstacles.js
// ─────────────────────────────────────────────────────────────
// 🍌 สิ่งกีดขวางกับพื้นเหยียบของอาณาจักรกล้วย (ธีม 'banana')
//   ตอไม้เล็ก = หนาม · ลังกล้วย = กล่องลัง · คานแขวนเครือกล้วย = คานเตี้ย
//   ชิ้นประจำด่าน 9 แบบ (obstacles.js BANANA_SET) กับแท่น 3 แบบ (bananaSteps) — รูปทรงอยู่ใน banana-toon.js
//   เนินหญ้า · แท่นลอย (ก้อนดินมีหญ้า)
//
// ขนาดกล่องชนเท่าทุกด่านเป๊ะ ที่นี่เปลี่ยนแค่ภาพ และวาดให้เต็มกล่อง
// ของในฉากหลังใช้สีนุ่มจมหมอก (banana-kit MID) ชุดนี้ใช้สีสด ขอบน้ำตาลเข้ม (NEAR) — แยกออกจากกันด้วยตาทันที
// ภาพนิ่งทุกชิ้นวาดเก็บครั้งเดียวที่ความละเอียด 3 เท่า แล้วแปะ
// ─────────────────────────────────────────────────────────────
import { GROUND_Y, LEVEL } from '../config.js';
import { HANG } from './cover-ext.js';
import { NEAR, TAU, hash, spriteStore, banana, bunch, blade } from './banana-kit.js';
import { TOON, TOON_STEPS, paintToon } from './banana-toon.js';
import { JUNGLE_TOON, JUNGLE_STEPS } from './jungle-toon.js';
import { RIVER_TOON, RIVER_STEPS } from './river-toon.js';
import { afloat } from './river-water.js';
import { VALLEY_TOON, VALLEY_STEPS } from './valley-toon.js';
import { TRAP_PROPS } from './blossom-trap.js';

const sprite = spriteStore(3);
const PAD = 8;
const EDGE = '#7A3E14';
const WOOD = { hi: '#FFD596', top: '#F2AE5E', mid: '#DE8F42', low: '#B96A2B', dark: '#8E4C1C' };
const P = { ...NEAR, ow: 1.7, trunkEdge: EDGE, fruitEdge: '#8A4A0C' };

/** แปะภาพที่วาดไว้ ให้กล่องชนตรงมุมซ้ายบน (x, y) */
function stamp(ctx, key, x, y, w, h, paint, pad = PAD) {
  const img = sprite(key, w + pad * 2, h + pad * 2, (c) => { c.translate(pad, pad); paint(c, w, h); });
  ctx.drawImage(img, x - pad, y - pad, w + pad * 2, h + pad * 2);
}
function shape(c, path, fill, edge = EDGE, lw = 2.4) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  path(); c.strokeStyle = edge; c.lineWidth = lw; c.stroke();
  c.fillStyle = fill; c.fill();
}
const vg = (c, y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v)); return g; };
const hg = (c, x0, x1, ...cols) => { const g = c.createLinearGradient(x0, 0, x1, 0); cols.forEach((v, i) => g.addColorStop(i / (cols.length - 1), v)); return g; };

// ── ตอไม้ ──
function paintStump(c, w, h) {
  const top = 6.5, rx = w * 0.36, cx = w / 2;
  const body = () => {
    c.beginPath(); c.moveTo(cx - rx, top);
    c.bezierCurveTo(cx - rx + 1, h * 0.55, cx - rx - 1, h * 0.76, 1, h - 1.4);
    c.quadraticCurveTo(w * 0.28, h + 0.4, w * 0.4, h - 2.4); c.quadraticCurveTo(w * 0.62, h + 0.6, w - 1, h - 1.4);
    c.bezierCurveTo(cx + rx + 1, h * 0.76, cx + rx - 1, h * 0.55, cx + rx, top); c.closePath();
  };
  shape(c, body, hg(c, cx - rx - 4, cx + rx + 6, '#E79A54', '#D9853F', '#A9602A'));
  c.save(); body(); c.clip();
  c.fillStyle = 'rgba(255,214,150,.6)'; c.beginPath(); c.moveTo(cx - rx + 2, top + 2); c.quadraticCurveTo(cx - rx + 3, h * 0.6, 5, h - 3); c.lineTo(9, h - 3); c.quadraticCurveTo(cx - rx + 7, h * 0.6, cx - rx + 6, top + 2); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(126,62,22,.55)'; c.lineWidth = 1.5;
  for (const [u, a, b] of [[-0.3, 0.38, 0.76], [0.28, 0.34, 0.84]]) { c.beginPath(); c.moveTo(cx + rx * u, h * a); c.quadraticCurveTo(cx + rx * u * 1.05, h * (a + b) / 2, cx + rx * u * 1.36, h * b); c.stroke(); }
  c.fillStyle = 'rgba(94,42,14,.25)'; c.fillRect(0, h - 5, w, 5);
  c.restore();
  // หน้าตัดเห็นวงปี
  const ring = () => { c.beginPath(); c.ellipse(cx, top, rx + 1, top - 1, 0, 0, TAU); };
  shape(c, ring, vg(c, 0, top * 2, '#FFEBBE', '#FBD08C'));
  c.strokeStyle = 'rgba(206,132,62,.85)'; c.lineWidth = 1.2;
  for (const k of [0.68, 0.36]) { c.beginPath(); c.ellipse(cx + 0.6, top + 0.3, rx * k, (top - 1) * k, 0, 0, TAU); c.stroke(); }
}
export function bananaSpike(ctx, x, y, w, h) {
  stamp(ctx, `stump${w}x${h}`, x, y, w, h, (c) => {
    paintStump(c, w, h);
    blade(c, w - 3, h, 34, 13, 4.2, P); blade(c, w - 5, h, -4, 15, 4.4, P);
  });
}

// ── ลังกล้วย ──
function crateBody(c, y, w, h, seed) {
  const plank = (px, py, pw, ph, v) => {
    const r = () => { c.beginPath(); c.roundRect(px, py, pw, ph, 2.4); };
    shape(c, r, v ? hg(c, px, px + pw, WOOD.top, WOOD.mid) : vg(c, py, py + ph, WOOD.top, WOOD.mid), EDGE, 2);
    c.save(); r(); c.clip(); c.fillStyle = 'rgba(255,226,170,.85)';
    if (v) c.fillRect(px + 1, py, 1.8, ph); else c.fillRect(px, py + 1, pw, 1.7);
    c.strokeStyle = 'rgba(140,76,28,.4)'; c.lineWidth = 1;
    if (!v) { const gx = px + 9 + hash(seed + py) * (pw - 26); c.beginPath(); c.moveTo(gx, py + ph * 0.62); c.quadraticCurveTo(gx + 6, py + ph * 0.42, gx + 13, py + ph * 0.64); c.stroke(); }
    c.restore();
  };
  shape(c, () => { c.beginPath(); c.roundRect(1, y + 1, w - 2, h - 2, 3); }, WOOD.dark);
  const n = h > 36 ? 3 : 2, gap = 2, ph = (h - 4 - gap * (n - 1)) / n;
  for (let i = 0; i < n; i++) plank(3, y + 2 + i * (ph + gap), w - 6, ph, false);
  plank(1.2, y + 1, 7.4, h - 2, true); plank(w - 8.6, y + 1, 7.4, h - 2, true);
  c.fillStyle = '#6E3710'; for (const bx of [4.9, w - 4.9]) for (const by of [y + 6, y + h - 6]) { c.beginPath(); c.arc(bx, by, 1.3, 0, TAU); c.fill(); }
}
export function bananaCrate(ctx, x, y, w, h, rows = 1) {
  stamp(ctx, `crate${w}x${h}r${rows}`, x, y, w, h, (c) => {
    const rh = h / rows, fruit = 13;
    // กล้วยล้นปากลังใบบนสุด — ยอดกล้วยพอดีขอบบนกล่องชน
    c.save(); c.translate(w / 2, 1.5);
    const B = { ...P, ow: 1.4 };
    banana(c, -5, 3, -14, 5, -17, 16, 9.5, B); banana(c, 7, 2, 16, 5, 17, 16, 9.5, B);
    banana(c, -3, 1.5, -7, 8, -5, 18, 10, B); banana(c, 5, 1, 9, 8, 6, 18, 10, B); banana(c, 1, 1, 2, 8, 0.6, 18, 10, B);
    c.beginPath(); c.roundRect(-5, -1.6, 12, 5.4, 2.4); c.strokeStyle = P.fruitEdge; c.lineWidth = 2; c.stroke(); c.fillStyle = P.cap; c.fill();
    c.restore();
    for (let r = 0; r < rows; r++) crateBody(c, r === 0 ? fruit : r * rh, w, r === 0 ? rh - fruit : rh, r * 7 + 3);
  });
}

/** จอ iPad ในด่านที่วาดฉากด้านบนต่อเอง (ROOF_ART): เถาที่แขวนของต้องยาวขึ้นไปถึงขอบจอจริง · top = ความสูงที่ต่อ (0 = จอปกติ) */
export { HANG };

// ── คานไม้แขวนเครือกล้วย — หมอบลอด ──
export function bananaBar(ctx, x, y, w, h) {
  // เถาวัลย์แขวนจากขอบจอ (ชิ้นที่ปลิวอยู่ส่ง y = 0 เข้ามา เถาจึงหายเอง)
  if (y > 0) {
    ctx.save(); ctx.lineCap = 'round';
    for (const [px, s] of [[x + 20, 1], [x + w - 20, -1]]) {
      const path = () => { ctx.beginPath(); ctx.moveTo(px + s * 3, -4 - HANG.top); if (HANG.top) ctx.lineTo(px + s * 3, -4); ctx.bezierCurveTo(px - s * 5, y * 0.3, px + s * 6, y * 0.64, px, y + 8); };
      path(); ctx.strokeStyle = '#4F7F1E'; ctx.lineWidth = 6.4; ctx.stroke();
      path(); ctx.strokeStyle = '#8CC63A'; ctx.lineWidth = 3.6; ctx.stroke();
      for (let i = 0; i < 4; i++) { const t = (i + 0.5) / 4, ly = y * t; const lx = px + Math.sin(t * 5 + s) * 2.4; blade(ctx, lx, ly, (i % 2 ? 1 : -1) * 98, 14, 4.6, { ...P, ow: 1.2 }); }
    }
    ctx.restore();
  }
  stamp(ctx, `bar${w}x${h}`, x, y, w, h, (c) => {
    // เครือกล้วยใต้คาน ปลายล่างพอดีท้องกล่องชน
    const s = (h - 15) / 56;
    for (const [bx, k, f] of [[w * 0.2, 1, 1], [w * 0.5, 1.04, -1], [w * 0.8, 1, 1]]) bunch(c, bx, h - 54 * s * k - 1.4, s * k, { ...P, ow: 1.7 }, { flip: f });
    const log = () => { c.beginPath(); c.roundRect(1, 1, w - 2, 20, 9); };
    shape(c, log, vg(c, 0, 21, '#F6BC72', '#DE9148', '#B0662A'));
    c.save(); log(); c.clip();
    c.fillStyle = 'rgba(255,232,182,.85)'; c.beginPath(); c.roundRect(10, 3.4, w - 28, 3, 1.5); c.fill();
    c.strokeStyle = 'rgba(132,70,26,.5)'; c.lineWidth = 1.3;
    for (let i = 0; i < 6; i++) { const lx = 18 + i * 25; c.beginPath(); c.moveTo(lx, 11 + (i % 2) * 3); c.quadraticCurveTo(lx + 8, 9 + (i % 2) * 3, lx + 15, 12 + (i % 2) * 2); c.stroke(); }
    c.restore();
    for (const ex of [7.4, w - 7.4]) { shape(c, () => { c.beginPath(); c.ellipse(ex, 11, 6, 9.4, 0, 0, TAU); }, '#FFE0A6', EDGE, 2); c.strokeStyle = 'rgba(200,126,58,.9)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(ex, 11, 3.2, 5.4, 0, 0, TAU); c.stroke(); }
    // เชือกพัน
    for (const rx of [20, w - 20]) for (let i = -1; i <= 1; i++) { const r = () => { c.beginPath(); c.roundRect(rx - 1.8 + i * 4.2, -0.6, 3.8, 23, 1.9); }; shape(c, r, i ? '#7DBB30' : '#97D241', '#4F7F1E', 1.4); }
  });
}

// ── ชุดที่ผู้ใช้ออกแบบ (รูปทรงอยู่ใน banana-toon.js) ──
/** อบภาพครั้งเดียว แล้ววางให้ขอบล่างกับแกนกลางตรงกล่องชน */
/** เปลือกกล้วยยักษ์ของเจ้ากล้วยจอมบิน (ด่าน 3) = ลายเปลือกกล้วยด่าน 1 ขยายใหญ่ */
const PEEL_TOON = { rPeel: { ...TOON.peel, s: 0.0906 } };
function toon(name) {
  const T1 = TOON[name] || JUNGLE_TOON[name] || RIVER_TOON[name] || VALLEY_TOON[name] || PEEL_TOON[name], { s, cx, by, box: [bw, bh] = [1000, 700] } = T1, M = 24;   // M = เผื่อขอบภาพ (หน่วยภาพแบบ)
  const image = (n, B = JUNGLE_TOON[n]) => sprite(`toon-${n}`, (B.box[0] + M * 2) * B.s, (B.box[1] + M * 2) * B.s, (c) => { c.scale(B.s, B.s); c.translate(M, M); B.paint(c); }, 4);
  return (ctx, x, y, w, h) => {
    const ox = x + w / 2 - cx * s, oy = y + h - by * s;
    if (T1.hang && y > 0) for (const [hx, hy] of T1.hang) {
      const im = sprite('hangVine', 26, 260, paintVine), len = Math.min(248, oy + hy * s + 6);
      ctx.drawImage(im, 0, (252 - len) * 3, 78, len * 3, ox + hx * s - 13, oy + hy * s + 2 - len, 26, len);
      if (HANG.top) ctx.drawImage(im, 0, 0, 78, 200 * 3, ox + hx * s - 13 + vineX(252 - len) - vineX(200), oy + hy * s + 4 - len - 200, 26, 200);      // เลื่อนให้เส้นเถาต่อกันพอดีตรงขอบบน
    }
    // ชิ้นย่อยที่แกว่งเอง (ฝักหนาม) — แกว่งนิดเดียวจากกิ่ง กล่องชนไม่ขยับ
    for (const [n, px, py, ph] of T1.sway || []) {
      const B = JUNGLE_TOON[n], q = image(n); ctx.save(); ctx.translate(ox + px * s, oy + py * s); ctx.rotate(0.05 * Math.sin(performance.now() / 620 + ph)); ctx.drawImage(q, -(B.cx + M) * B.s, -(B.by + M) * B.s, q.lw, q.lh); ctx.restore();
    }
    const im = sprite(`toon-${name}`, (bw + M * 2) * s, (bh + M * 2) * s, (c) => { c.scale(s, s); c.translate(M, M); if (TOON[name]) paintToon(c, name); else T1.paint(c); }, 4);
    ctx.drawImage(im, ox - M * s, oy - M * s, im.lw, im.lh);
    if (T1.live) { ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); T1.live(ctx, performance.now() / 1000); ctx.restore(); }   // แสงเต้น ไอลอย (ด่าน 4)
  };
}
/** แนวกลางของเถาในภาพ hangVine ที่ความสูง y (เส้นโค้งสองท่อนเดียวกับ paintVine) */
function vineX(y) {
  const [p, q, r, t] = y < 170 ? [[15, -4], [6, 60], [20, 120], [13, 170]] : [[13, 170], [8, 206], [16, 230], [13, 249]], at = (k, i) => (1 - k) ** 3 * p[i] + 3 * (1 - k) ** 2 * k * q[i] + 3 * (1 - k) * k * k * r[i] + k ** 3 * t[i];
  let a = 0, b = 1; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (at(m, 1) < y) a = m; else b = m; }
  return at(a, 0);
}
/** เถาเส้นเดียวมีใบ ปลายล่างอยู่ที่ y = 250 — ตัดเอาเฉพาะช่วงล่างตามระยะถึงขอบจอ */
function paintVine(c) {
  const path = () => { c.beginPath(); c.moveTo(15, -4); c.bezierCurveTo(6, 60, 20, 120, 13, 170); c.bezierCurveTo(8, 206, 16, 230, 13, 249); };
  c.lineCap = 'round'; path(); c.strokeStyle = '#4A610B'; c.lineWidth = 5.6; c.stroke(); path(); c.strokeStyle = '#A9CB10'; c.lineWidth = 3; c.stroke();
  for (let i = 0; i < 8; i++) blade(c, 13 + Math.sin(i * 1.9) * 2, 24 + i * 29, (i % 2 ? 1 : -1) * 104, 11, 4.2, { ...P, ow: 1.1, leafEdge: '#4A610B' });
}
export const BANANA_PROPS = Object.fromEntries(Object.entries({
  Single_01: 'peel', Single_02: 'stump', Single_03: 'log', Single_04: 'crate', Single_05: 'rocks', Single_06: 'basket',
  Crouch_01: 'hangLeaf', Crouch_02: 'branch', Crouch_03: 'gate',
}).map(([k, v]) => [`bananaField_Obstacle_${k}`, toon(v)]));
/** ด่าน 2 ป่ากล้วยลึกลับ (รูปทรงอยู่ใน jungle-toon.js) */
export const JUNGLE_PROPS = { ...TRAP_PROPS, ...Object.fromEntries(Object.entries({
  Single_01: 'jRoot', Single_02: 'jRocks', Single_03: 'jThorns', Single_04: 'jLog', Single_05: 'jFruit', Single_06: 'jStumps',
  Crouch_01: 'jVines', Crouch_02: 'jPods', Crouch_03: 'jLeaf',
}).map(([k, v]) => [`bananaJungle_Obstacle_${k}`, toon(v)])) };
/** ด่าน 3 ริมแม่น้ำ (รูปทรงอยู่ใน river-toon.js) */
export const RIVER_PROPS = Object.fromEntries(Object.entries({
  Single_01: 'rRocks', Single_02: 'rLog', Single_03: 'rBridge', Single_04: 'rBranches', Single_05: 'rPeel',
  Crouch_01: 'rBeam', Crouch_02: 'rVines', Crouch_03: 'rBranch',
}).map(([k, v]) => [`bananaRiver_Obstacle_${k}`, toon(v)]));

/** ด่าน 4 หุบเขาต้องคำสาป (รูปทรงอยู่ใน valley-toon.js) */
export const VALLEY_PROPS = Object.fromEntries(Object.entries({
  Single_01: 'vColumn', Single_02: 'vCrystal', Single_03: 'vRoot', Single_04: 'vSeal', Single_05: 'vHorn', Single_06: 'vCurse',
  Crouch_01: 'vBeam', Crouch_02: 'vVines', Crouch_03: 'vOver',
}).map(([k, v]) => [`bananaValley_Obstacle_${k}`, toon(v)]));

// ─────────────────────────────────────────────────────────────
// พื้นเหยียบ — หน้าตาต่อเนื่องกับพื้นด่าน (หญ้าขอบหยัก + ดินส้ม + กรวดรูปไข่)
// ─────────────────────────────────────────────────────────────
const { ledgeThick: T } = LEVEL;
/**
 * แท่นลอย 9 แบบ (ด่าน 1: ไม้ปูหญ้า / ไม้กระดาน / ใบกล้วย · ด่าน 2: รากไม้ / เห็ดป่า / กล้วยพันเถา) — วาดตามความกว้างจริงแล้วเก็บเป็นภาพ
 * ลากปรับความกว้างในหน้าออกแบบได้ความกว้างใหม่เรื่อย ๆ จึงเก็บแค่ 24 ภาพล่าสุด
 */
const steps = new Map();
export const bananaSteps = Object.fromEntries(Object.entries({ ...TOON_STEPS, ...JUNGLE_STEPS, ...RIVER_STEPS, ...VALLEY_STEPS }).map(([id, S]) => {
  const ledge = (ctx, x, y, w) => {
    // แท่นหินกลางน้ำสูงตามระยะลงถึงผิวน้ำ (h เป็นฟังก์ชัน) แบบอื่นสูงคงที่
    const tall = typeof S.h === 'function', drop = tall ? Math.round((GROUND_Y - y) / S.s) : 0, high = tall ? S.h(drop) : S.h;
    const key = id + Math.round(w) + 'h' + high, Q = 3, M = 6; let im = steps.get(key);
    if (im) steps.delete(key);
    else {
      im = document.createElement('canvas'); im.width = Math.ceil((w + M * 2) * Q); im.height = Math.ceil(high * S.s * Q);
      const c = im.getContext('2d'); c.scale(Q, Q); c.translate(M, 0); c.scale(S.s, S.s); S.paint(c, w / S.s, drop);
      if (steps.size >= 24) steps.delete(steps.keys().next().value);
    }
    steps.set(key, im); ctx.drawImage(im, x - M, y - S.y * S.s, im.width / Q, im.height / Q);
    const line = S.foot === 'water' ? GROUND_Y - 5 : S.foot && GROUND_Y - y <= 60 ? y + (S.foot - S.y) * S.s - 5 : 0;
    if (line) afloat(ctx, im, x - M, im.width / Q, (line - y + S.y * S.s) * Q, x + 4, line, w - 8);   // ลอยอยู่บนน้ำ
  };
  ledge.shadow = S.air ? 'rgba(58,24,74,.22)' : typeof S.h === 'function' ? 'rgba(10,84,96,.2)' : 'rgba(70,96,10,.24)';
  return [id, ledge];
}));
function pebble(ctx, x, y, r) {
  ctx.fillStyle = 'rgba(148,64,26,.7)'; ctx.beginPath(); ctx.ellipse(x + 0.5, y + r * 0.18, r * 1.04, r * 0.56, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#F2AA6B'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.5, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = 'rgba(255,226,178,.8)'; ctx.beginPath(); ctx.ellipse(x - r * 0.22, y - r * 0.18, r * 0.42, r * 0.12, 0, 0, TAU); ctx.fill();
}
/** ตัวช่วยของ platforms.js ส่งเข้ามา (โครงเนิน/พื้นลอยอยู่ที่นั่นที่เดียว) */
export function bananaPlats({ platTop, traceAlong, alongTop, repeatMid, slab }) {
  const hill = {
    bodyTop: '#A4DC32',
    body(ctx, p, pts, cam) {
      // เนินหญ้าทั้งลูก: สันสว่าง ท้องเข้มลง แล้วกลับมาเท่าสีหญ้าของพื้นที่ฐาน (รอยต่อหาย)
      const L = p.x - cam, base = pts[pts.length - 1][1];
      const g = ctx.createLinearGradient(0, base - p.h, 0, base + 8);
      g.addColorStop(0, '#A9E034'); g.addColorStop(0.45, '#84C92A'); g.addColorStop(0.86, '#8ACD2C'); g.addColorStop(1, '#A8E034');
      ctx.fillStyle = g; ctx.fillRect(L, base - p.h - 2, p.w, p.h + 12);
      // แดดตกบนสันแล้วไล่จางลงมาในเนื้อเนิน (หลายชั้นบางซ้อนกัน = ไล่นุ่ม ไม่เห็นเส้น)
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      for (const [dy, lw, a] of [[13, 40, 0.1], [11, 31, 0.12], [9, 23, 0.16], [7, 16, 0.22], [5, 10, 0.34]]) {
        traceAlong(ctx, pts, cam, dy); ctx.lineWidth = lw; ctx.strokeStyle = `rgba(212,246,104,${a})`; ctx.stroke();
      }
      // กอหญ้าฝอยกับดอกจิ๋วโปรยทั่วเนิน (ผูกพิกัดโลก) — ลายเดียวกับทุ่งข้างหลัง
      for (let wx = Math.ceil(p.x / 15) * 15; wx < p.x + p.w; wx += 15) {
        const top = platTop(p, wx); if (top === null) continue;
        const r = hash(wx * 0.37), y = top + 17 + hash(wx * 0.71) * 44; if (y > base - 5) continue;
        const x = wx - cam + (r - 0.5) * 9;
        if (r > 0.84) {
          ctx.fillStyle = r > 0.92 ? '#FFFFFF' : '#FFD0D6';
          for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.6, 1.5, 0, TAU); ctx.fill(); }
          ctx.fillStyle = '#FFC93C'; ctx.beginPath(); ctx.arc(x, y, 1.2, 0, TAU); ctx.fill(); continue;
        }
        ctx.strokeStyle = r < 0.42 ? 'rgba(70,150,30,.42)' : 'rgba(222,250,130,.6)'; ctx.lineWidth = 1.5;
        const k = 0.8 + r * 0.7;
        for (const a of [-4.4, -1.6, 1.6, 4.4]) { ctx.beginPath(); ctx.moveTo(x + a * 0.35, y); ctx.quadraticCurveTo(x + a * 0.5, y - 3.4 * k, x + a * k, y - (7.4 - Math.abs(a) * 0.6) * k); ctx.stroke(); }
      }
      traceAlong(ctx, pts, cam, 1.6); ctx.lineWidth = 5; ctx.strokeStyle = '#E6F97A'; ctx.stroke();
    },
    top(ctx, p, pts, cam) {
      alongTop(p, 54, 22, (x, y, r) => {
        const sx = x - cam;
        if (r > 0.6) { ctx.fillStyle = r > 0.8 ? '#FFFFFF' : '#FFC1C8'; for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; ctx.beginPath(); ctx.arc(sx + Math.cos(a) * 2.5, y - 1 + Math.sin(a) * 2.5, 2, 0, TAU); ctx.fill(); } ctx.fillStyle = '#FFC02E'; ctx.beginPath(); ctx.arc(sx, y - 1, 1.6, 0, TAU); ctx.fill(); }
        else { ctx.fillStyle = '#8ACB2A'; for (const a of [-0.5, 0, 0.5]) { ctx.save(); ctx.translate(sx, y + 2); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-1.4, 0); ctx.quadraticCurveTo(-2, -5, 0, -8); ctx.quadraticCurveTo(2, -5, 1.4, 0); ctx.fill(); ctx.restore(); } }
      });
    },
  };
  function ledge(ctx, x, y, w, wx) {
    // ก้อนดินใต้หญ้า: ปลายมนสองข้าง ท้องเรียบพอดีความหนาแท่ง
    const soil = () => { ctx.beginPath(); ctx.moveTo(x + 4, y + 6); ctx.lineTo(x + w - 4, y + 6); ctx.quadraticCurveTo(x + w - 3, y + T, x + w - 24, y + T); ctx.lineTo(x + 24, y + T); ctx.quadraticCurveTo(x + 3, y + T, x + 4, y + 6); ctx.closePath(); };
    ctx.lineJoin = 'round';
    soil(); ctx.strokeStyle = '#8A4322'; ctx.lineWidth = 2.6; ctx.stroke();
    const g = ctx.createLinearGradient(0, y + 6, 0, y + T); g.addColorStop(0, '#C9662F'); g.addColorStop(0.4, '#E18A4C'); g.addColorStop(1, '#C5632F');
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); soil(); ctx.clip();
    repeatMid(x, w, wx, 34, (sx, i, r) => pebble(ctx, sx + r * 10, y + 19 + (r - 0.5) * 3, 3.6 + r * 3.2), 20, 26);
    ctx.restore();
    // หญ้าหยักคลุมผิวบน
    const grass = (dy, col) => {
      ctx.fillStyle = col;
      repeatMid(x, w, wx, 18, (sx, i, r) => { ctx.beginPath(); ctx.ellipse(sx, y + 8 + dy, 10.5, 4.6 + r * 3, 0, 0, TAU); ctx.fill(); }, 10, 10);
      for (const ex of [x + 7, x + w - 7]) { ctx.beginPath(); ctx.arc(ex, y + 6 + dy, 7, 0, TAU); ctx.fill(); }
      ctx.fillRect(x + 7, y + dy, w - 14, 8);
    };
    grass(3.6, 'rgba(126,52,20,.45)'); grass(1.8, '#4C9A1E'); grass(0, '#96D62D');
    slab(ctx, x + 5, y, w - 10, 3.6, 1.8); ctx.fillStyle = '#E6F97A'; ctx.fill();
    ctx.fillStyle = 'rgba(208,244,96,.75)';
    repeatMid(x, w, wx, 40, (sx) => { ctx.beginPath(); ctx.ellipse(sx, y + 7, 7, 1.8, 0, 0, TAU); ctx.fill(); }, 14, 18);
  }
  ledge.shadow = 'rgba(70,96,10,.24)';
  return { hill, ledge };
}
