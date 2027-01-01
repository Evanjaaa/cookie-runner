// src/render/banana-vale.js
// ─────────────────────────────────────────────────────────────
// วิวหุบเขากล้วยของด่าน 1 (ผู้ใช้ 28 ธ.ค. 2026: อยากให้พื้นหลังสวยเหมือนเมือง · ไม่ต้องมีน้ำตก)
//
// ภูเขา ดงกล้วย ทุ่ง = ภาพระบายที่อบไว้ (ต้นฉบับ tools/weekly-bg/ · อบใหม่ด้วย node tools/bake-weekly-bg.mjs)
//   ผืนหุบเขายาวเท่าทั้งด่านพอดี ไม่วนซ้ำ: ซ้าย → ขวา = ช่วง A → B → C
// ฟ้า เมฆ นก หมอกลอย = วาดสดทับ ให้ฉากมีชีวิต
// ภาพยังโหลดไม่เสร็จ = เห็นฟ้ากับทุ่งสีพื้นก่อน ไม่ค้าง ไม่ล้ม
// ─────────────────────────────────────────────────────────────
import { VIEW } from '../config.js';
import { groundSrc } from './weekly-ground.js';
import { VW } from './lens.js';      // ความกว้างที่เห็นจริงตอนกล้องซูม

const { W } = VIEW, TAU = Math.PI * 2;
/** ผืนหุบเขา (หน่วยเกม) · Q = ความละเอียดภาพ · SLICE = หั่นเป็นชิ้น · LAP = ชิ้นเหลื่อมกันไม่ให้เห็นรอยต่อ */
export const VALE = { W: 3840, TOP: 34, H: 230, Q: 1.5, SLICE: 960, LAP: 2 };
/** ทุ่งหญ้าต่อซ้ำ · P = ความยาวหนึ่งแผ่น · soft = ที่ว่างเหนือสันทุ่งไว้ให้ปลายหญ้า */
export const MEADOW = { Q: 2, back: { P: 1500, top: 230, h: 46, soft: 14 }, front: { P: 1700, top: 250, h: 78, soft: 12 } };
/** กองหญ้าแถวกลาง 4 ทรงในภาพเดียว: x = ตำแหน่งในแผ่น · tufts = ยอดกอ [เยื้องจากกลาง, สูง] (ฐานชิดขอบล่างของแผ่น) */
export const BUSH = [
  [222, 76, [[-0.22, 0.8], [0.24, 0.7], [0.03, 1]]], [176, 62, [[-0.14, 1], [0.22, 0.74]]],
  [284, 82, [[-0.32, 0.72], [0.32, 0.8], [-0.09, 1], [0.13, 0.86]]], [146, 54, [[0, 1]]],
].reduce((L, [w, h, tufts]) => [...L, { x: L.length ? L.at(-1).x + L.at(-1).w : 0, w, h, tufts }], []);
/** ของเด่นแถวกลางในแผ่นเดียวกัน (ต้นฉบับ tools/weekly-bg/homestead.js) — หมุดของทุกชิ้น = กลางฐาน */
export const MARKS = {
  pond: { x: 0, y: 0, w: 790, h: 104 }, house: { x: 0, y: 106, w: 330, h: 168 }, pool: { x: 332, y: 106, w: 450, h: 76 },
  fence: { x: 332, y: 184, w: 176, h: 66 }, harvest0: { x: 510, y: 184, w: 210, h: 92 },
  path: { x: 0, y: 278, w: 440, h: 62 }, stream: { x: 0, y: 342, w: 440, h: 62 }, harvest1: { x: 442, y: 278, w: 210, h: 92 },
};
const BUSH_H = Math.max(...BUSH.map((b) => b.h));
/** ดงกล้วยในหมอกหน้าภูเขา ต่อซ้ำได้ · P = ความยาวหนึ่งแผ่น · base = เส้นโคนในแผ่น · y = โคนอยู่ที่ไหนบนจอ · d = ความเร็วเลื่อน */
export const WOOD = { Q: 1.5, far: { P: 1500, h: 112, base: 108, y: 242, d: 0.17 }, near: { P: 1800, h: 156, base: 150, y: 251, d: 0.29 } };
/** ต้นกล้วยสองระยะ (ภาพอบ) · base = เส้นโคนในกรอบ · lean = ยอดเยื้องจากโคน · L = ใบยาว · fruit = เครืออยู่ฝั่งไหน · k = จมหมอกแค่ไหน */
export const TREES = {
  near: { w: 350, h: 352, base: 338, list: [
    { lean: -30, h: 176, L: 140, w: 30, fruit: 1, fs: 0.9, seed: 1, foot: 1 },
    { lean: 28, h: 164, L: 138, w: 29, fruit: -1, fs: 0.9, seed: 2, foot: 1 },
    { lean: 22, h: 146, L: 128, w: 27, fruit: 1, fs: 0.88, seed: 5, foot: 1 },
  ] },
  mid: { w: 210, h: 214, base: 206, list: [
    { lean: 16, h: 98, L: 82, w: 16, fruit: 1, fs: 0.98, seed: 3, k: 0.13 },
    { lean: -20, h: 112, L: 84, w: 16, fruit: -1, fs: 0.94, seed: 4, k: 0.15 },
    { lean: 22, h: 84, L: 74, w: 14.5, fruit: 1, fs: 0.94, seed: 6, k: 0.17 },
    { lean: -12, h: 76, L: 82, w: 16, fruit: -1, fs: 0.96, seed: 7, k: 0.13 },
  ] },
};
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const hash = (n) => { const s = Math.sin(n * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
const wrap = (v, m) => { const r = v % m; return r < 0 ? r + m : r; };

// ── ภาพ ──
const SRC = {
  vale0: new URL('./banana/vale-0.webp', import.meta.url).href, vale1: new URL('./banana/vale-1.webp', import.meta.url).href,
  vale2: new URL('./banana/vale-2.webp', import.meta.url).href, vale3: new URL('./banana/vale-3.webp', import.meta.url).href,
  back: new URL('./banana/meadow-back.webp', import.meta.url).href, front: new URL('./banana/meadow-front.webp', import.meta.url).href,
  bush: new URL('./banana/clump.webp', import.meta.url).href,
  woodfar: new URL('./banana/wood-far.webp', import.meta.url).href, woodnear: new URL('./banana/wood-near.webp', import.meta.url).href,
  marks: new URL('./banana/marks.webp', import.meta.url).href,
  near: new URL('./banana/tree-near.webp', import.meta.url).href, mid: new URL('./banana/tree-mid.webp', import.meta.url).href,
  cloud: new URL('../town/roof-clouds.webp', import.meta.url).href,   // เมฆชุดเดียวกับเมือง
  ...groundSrc('banana'),      // พื้นที่วิ่ง (weekly-ground.js)
};
const pics = {};
let loading = null;
/** โหลดภาพฉาก (เรียกตอนเปิดหน้าผจญภัย ก่อนออกวิ่ง) — เรียกซ้ำได้ */
export function loadVale() {
  loading ??= Promise.all(Object.entries(SRC).map(([k, src]) => {
    const im = pics[k] = new Image(); im.src = src;
    return im.decode().catch(() => { im.failed = true; });
  }));
  return loading;
}
/** ภาพทุกผืนที่ถืออยู่ (ให้ stage-journey.js ส่งเข้าการ์ดจอก่อนสลับด่าน) */
export const valePics = () => Object.values(pics);
export const valeOk = () => Object.keys(pics).length > 0 && Object.values(pics).every((im) => !im.failed);
/** ทิ้งภาพของฉากนี้ (ผ่านด่านไปแล้ว / โหลดไม่ครบจะโหลดใหม่) — loadVale() เรียกใหม่ได้เสมอ */
export function dropVale() { for (const k in pics) { pics[k].src = ''; delete pics[k]; } loading = null; }
export const pic = (k) => { const im = pics[k]; return im && im.complete && im.naturalWidth ? im : null; };

// ── ฟ้า ──
const glows = new Map();
function glowDot(rgb) {
  let cv = glows.get(rgb); if (cv) return cv;
  cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), f = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [p, a] of [[0, 1], [0.18, 0.79], [0.43, 0.39], [0.73, 0.09], [1, 0]]) f.addColorStop(p, `rgba(${rgb},${a})`);
  g.fillStyle = f; g.fillRect(0, 0, 128, 128); glows.set(rgb, cv); return cv;
}
function glow(ctx, x, y, rx, ry, rgb, a) { if (a < 0.004) return; ctx.globalAlpha = a; ctx.drawImage(glowDot(rgb), x - rx, y - ry, rx * 2, ry * 2); }
const PEARL = '255,250,224', MIST = '250,254,255';
let skies = null;
/** ฟ้าสองผืน: กลางวันใส (A–B) กับนวลทองอมม่วง (C) ค่อย ๆ จางเข้าหากันตามระยะวิ่ง */
function sky(ctx, late) {
  skies ??= [[[0, '#6DB4F6'], [0.24, '#9CD2FB'], [0.5, '#CDEBFC'], [0.78, '#EEF9F8'], [1, '#F6FBEE']], [[0, '#8FB0F2'], [0.22, '#BFC6F6'], [0.46, '#F1D7EC'], [0.68, '#FFE9CF'], [1, '#FFF6DA']]].map((stops) => {
    const cv = document.createElement('canvas'); cv.width = 4; cv.height = 280; const g = cv.getContext('2d'), f = g.createLinearGradient(0, 0, 0, 280);
    for (const [p, col] of stops) f.addColorStop(p, col); g.fillStyle = f; g.fillRect(0, 0, 4, 280); return cv;
  });
  if (late < 1) ctx.drawImage(skies[0], 0, 0, 4, 280, 0, 0, VW, 280);
  if (late > 0.002) { ctx.globalAlpha = late; ctx.drawImage(skies[1], 0, 0, 4, 280, 0, 0, VW, 280); ctx.globalAlpha = 1; }
}
const SUN = { x: 236, y: 58 };
/** iPad: ฟ้าเหนือขอบบนของฉาก — ต่อสีจากแถวบนสุดแล้วเข้มขึ้นนิดเดียว แสงอาทิตย์ฟุ้งข้ามรอยต่อขึ้นไป */
export function drawValeRoof(ctx, cam, end, up) {
  const late = ease((clamp01(cam / end) - 0.62) / 0.2), fill = (a, b, alpha) => { const g = ctx.createLinearGradient(0, 0, 0, -up); g.addColorStop(0, a); g.addColorStop(1, b); ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.fillRect(0, -up - 2, VW, up + 6); };
  ctx.save(); fill('#6DB4F6', '#559FEE', 1); if (late > 0.002) fill('#8FB0F2', '#7896E8', late);
  glow(ctx, SUN.x, SUN.y, 250, 190, PEARL, 0.6); ctx.restore();
}
function clouds(ctx, cam, tick) {
  const im = pic('cloud'); if (!im) return;
  const span = W + 420;
  for (let i = 0; i < 6; i++) {
    const w = [178, 118, 150, 96, 164, 108][i], x = wrap(i * span / 6 + hash(i) * 60 - cam * 0.035 + tick * 0.05, span) - 210;
    ctx.globalAlpha = 0.92; ctx.drawImage(im, 0, (i % 2) * 340, 800, 340, x, [14, 74, 40, 100, 62, 22][i], w, w * 0.425);
  }
  ctx.globalAlpha = 1;
}

/** หมอกบางลอยผ่านไหล่เขา (เมฆใบเดิม แบนและจาง) */
function drift(ctx, ox, tick) {
  const im = pic('cloud'); if (!im) return;
  for (let i = 0; i < 7; i++) {
    const w = 230 + (i % 3) * 60, x = wrap(i * 330 + tick * 0.07 - ox * 1.25, 2310) - 330; if (x > VW) continue;
    ctx.globalAlpha = 0.3; ctx.drawImage(im, 0, (i % 2) * 340, 800, 340, x, 146 + (i % 4) * 9, w, w * 0.2);
  }
  ctx.globalAlpha = 1;
}
/** นกบินเป็นฝูงเล็กไกล ๆ */
function birds(ctx, cam, tick) {
  ctx.save(); ctx.strokeStyle = 'rgba(92,122,160,.6)'; ctx.lineWidth = 1.3; ctx.lineCap = 'round'; ctx.beginPath();
  const x0 = wrap(1500 - cam * 0.06 - tick * 0.22, W + 700) - 200;
  for (let i = 0; i < 5; i++) { const x = x0 + [0, 17, 30, 12, 46][i], y = 88 + [0, -7, 3, 11, -3][i] + 4 * Math.sin(tick * 0.02 + i), f = 2.6 * Math.sin(tick * 0.16 + i * 1.3); ctx.moveTo(x - 5, y - f); ctx.quadraticCurveTo(x - 2, y - 2.4 - f * 0.3, x, y); ctx.quadraticCurveTo(x + 2, y - 2.4 - f * 0.3, x + 5, y - f); }
  ctx.stroke(); ctx.restore();
}

/** ฟ้า + หุบเขาทั้งผืน · f = ระยะวิ่ง 0..1 ของทั้งด่าน */
export function drawVale(ctx, cam, tick, end) {
  loadVale();
  const p = clamp01(cam / end), ox = p * (VALE.W - VW), late = ease((p - 0.62) / 0.2);
  sky(ctx, late);
  ctx.save();
  glow(ctx, SUN.x, SUN.y, 250, 190, PEARL, 0.6); glow(ctx, SUN.x, SUN.y, 84, 84, PEARL, 0.95);
  ctx.globalAlpha = 0.96; ctx.fillStyle = '#FFFBE0'; ctx.beginPath(); ctx.arc(SUN.x, SUN.y, 20, 0, TAU); ctx.fill();
  clouds(ctx, cam, tick);
  ctx.restore();
  birds(ctx, cam, tick);
  for (let i = Math.floor(ox / VALE.SLICE); i * VALE.SLICE < ox + VW && i * VALE.SLICE < VALE.W; i++) {
    const im = pic('vale' + i); if (im) ctx.drawImage(im, i * VALE.SLICE - ox, VALE.TOP, im.naturalWidth / VALE.Q, VALE.H);
  }
  if (!pic('vale0')) return;
  drift(ctx, ox, tick);
  drawWood(ctx, 'far', cam, 0, late); drawWood(ctx, 'near', cam, 0, late);
}
/** ดงกล้วยหนึ่งชั้น · low = กดต่ำลงกี่พิกเซล */
function drawWood(ctx, k, cam, low, late) {
  const T = WOOD[k], im = pic('wood' + k); if (!im) return;
  const y = T.y - T.base + low;
  for (let x = -wrap(cam * T.d, T.P); x < VW; x += T.P) ctx.drawImage(im, x, y, T.P + 0.5, T.h);
  if (late > 0.01) { ctx.save(); glow(ctx, W / 2, T.y - 34, W * 0.9, 74, '255,228,214', late * 0.34); ctx.restore(); }
}
/** กองหญ้าทรงที่ i · (x, y) = กลางฐาน */
export function drawBush(ctx, i, x, y, s = 1, flip = false) {
  const im = pic('bush'), B = BUSH[i], q = MEADOW.Q; if (!im || x < -B.w * s || x > VW + B.w * s) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); ctx.drawImage(im, B.x * q, (BUSH_H - B.h) * q, B.w * q, B.h * q, -B.w / 2, -B.h, B.w, B.h); ctx.restore();
}
/** ต้นกล้วย k = 'near' | 'mid' ทรงที่ i · (x, y) = โคน · sway = เอนตามลม (ยอดขยับ โคนอยู่กับที่) */
export function drawTree(ctx, k, i, x, y, s = 1, flip = false, sway = 0) {
  const im = pic(k), T = TREES[k]; if (!im || x < -T.w * s || x > VW + T.w * s) return;
  ctx.save(); ctx.translate(x, y); ctx.transform(flip ? -s : s, 0, -sway, s, 0, 0);
  ctx.drawImage(im, i * T.w * 2, 0, T.w * 2, T.h * 2, -T.w / 2, -T.base, T.w, T.h); ctx.restore();
}
/** ของเด่นหนึ่งชิ้น · (x, y) = กลางฐาน · บนน้ำมีประกายแดดวาบทีละจุด */
const WET = { pond: [250, 26, 24], pool: [118, 18, 11], stream: [40, 24, 7] };   // ครึ่งความกว้างผิวน้ำ, สูง, จำนวนจุด
export function drawMark(ctx, k, x, y, tick = 0) {
  const im = pic('marks'), M = MARKS[k]; if (!im || x < -M.w / 2 || x > VW + M.w / 2) return;
  ctx.drawImage(im, M.x * 2, M.y * 2, M.w * 2, M.h * 2, x - M.w / 2, y - M.h, M.w, M.h);
  const S = WET[k]; if (!S) return;
  ctx.save(); ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < S[2]; i++) {
    const p = hash(i * 7.7), t = hash(i * 3.1), w = Math.sin(tick * (0.03 + 0.03 * p) + p * 40) * 0.5 + 0.5, a = w ** 4; if (a < 0.1) continue;
    ctx.globalAlpha = a * 0.8; ctx.beginPath(); ctx.ellipse(x + (hash(i * 5.3) * 2 - 1) * S[0] * (0.72 + 0.28 * t), y - 3 - (1 - t) * (S[1] - 5), 2 + 4 * a, 0.5 + 0.5 * a, 0, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
/** แถบทุ่งหญ้า k = 'back' | 'front' · shift = ระยะเลื่อนของชั้นนั้น */
export function drawMeadow(ctx, k, shift) {
  const M = MEADOW[k], im = pic(k);
  if (!im) { ctx.fillStyle = k === 'back' ? '#C4EC8C' : '#B9E766'; ctx.fillRect(0, M.top + M.soft, VW, M.h - M.soft); return; }
  for (let x = -wrap(shift, M.P); x < VW; x += M.P) ctx.drawImage(im, x, M.top, M.P + 0.5, M.h);
}
