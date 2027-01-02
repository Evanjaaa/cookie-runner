// src/town-lab/art.js — ภาพของทุกชิ้นในเมือง ถ่ายจากตัววาดของเกมเอง (ไม่มีภาพหรือสูตรของหน้านี้)
//   แต่ละชิ้นอยู่คนละที่บนแผ่นรวม (sheet.js) → วาดทุกชั้นของเมืองลงผ้าใบใส ๆ ตรงนั้น = ได้ชิ้นเดียวล้วน ๆ
//   ถ่ายหลายความละเอียด (LEVELS จุดต่อหน่วยเมือง) เท่าที่ต้องใช้ตอนซูม · ไม่มีแสงเงาของเมือง · กลางคืนมีไฟของชิ้นนั้นเป็นภาพแยก
import { GY, H, RIVER_B } from '../town/layout.js';
import { PIECES, MID, WORLD_W } from '../town/plan/pieces.js';
import { sheetX } from './sheet.js';
import { clearCache, drawStreet, drawSky, drawFar, drawHills, drawMidTrees, drawBackRow } from '../town/world.js';
import { clearBakes } from '../town/picnic/bake.js';
import { drawRealmGround, drawRealm } from '../town/castle.js';
import { drawDistricts } from '../town/town-districts.js';
import { drawPlay } from '../town/play.js';
import { drawDecor, drawDecorFront, drawCritters } from '../town/plan/decor.js';
import { drawCafeBack } from '../town/cafe/index.js';
import { picnicBack } from '../town/picnic/index.js';
import { drawRoseFront } from '../town/rose-pavilion.js';
import { drawPierRope } from '../town/town-pier.js';
import { drawFestoon } from '../town/playland/art-lights.js';
import { landArt } from '../town/playland/art-land.js';
import { drawWoodsFloor } from '../town/town-village.js';
import { drawMeadow } from '../town/town-meadow.js';
import { riverGap, drawRiverSource, drawRiverFar, drawBridgeWater, drawBridge, drawBridgeArch, drawBridgeFront } from '../town/bridge.js';
import { sky, setForcedHour } from '../town/castle-sky.js';
import { townLight, townLights } from '../town/town-daylight.js';

/** ของที่อยู่กับที่เสมอ ย้ายไม่ได้ */
export const FIXED = { bridge: { x: MID, cap: [-700, 700] }, welcome: { x: 0, cap: [0, 222] }, endarch: { x: WORLD_W - 60, cap: [-90, 90] } };
export const TOP = -110;                       // ขอบบนของเมืองที่ให้เห็น (ยอดกังหันพ้นขอบจอเกมขึ้นไปนิดหนึ่ง)
const LEVELS = [0.25, 0.5, 1, 2, 3], NONE = new Set(), DAY = 12, NIGHT = 22, Y0 = -330;
let hour = DAY;
export const setHour = (h) => { hour = h; setForcedHour(h); };

/** วาดทุกชั้นของเมืองช่วง camX..camX+vw (ลำดับเดียวกับ paintWorld ใน town/main.js) */
function town(c, camX, vw) {
  const S = sky();
  drawRealmGround(c, camX, vw); drawRealm(c, camX, vw, 0); drawDecor(c, camX, vw, 0, true);
  drawDistricts(c, camX, vw, 0); drawStreet(c, camX, vw, 0, 0); drawPlay(c, camX, vw, 0); drawDecor(c, camX, vw, 0, false);
  drawCafeBack(c, camX, vw, NONE); picnicBack(c, camX, vw, 0, NONE, false);
  drawRoseFront(c, camX, vw, 0, S); drawPierRope(c, camX, vw, null); drawDecorFront(c, camX, vw, 0, null); drawCritters(c, camX, vw, 0, null, false);
}
/** วิธีวาดชิ้นหนึ่ง: c อยู่ในพิกัดเมืองที่จุดยึด = ax */
function painter(t, n) {
  if (t === 'bridge') return [MID, (c, x, w) => { drawBridgeWater(c, x, w, 0); drawBridge(c, x, w, 0, sky()); drawBridgeArch(c, x, w); drawBridgeFront(c, x, w, 0, sky()); }];
  if (FIXED[t]) return [FIXED[t].x, (c, x, w) => (t === 'welcome' ? drawStreet(c, x, w, 0, 0) : drawPlay(c, x, w, 0))];
  if (t === 'land') return [0, (c) => { c.save(); c.translate(0, GY); landArt(c, n); c.restore(); }];
  if (t === 'pole') return [0, (c) => drawFestoon(c, -60, 120, 0, { strings: [], rings: [], poles: [[0, true, true]] })];
  return [sheetX(t), town];
}
const capOf = (t, n) => (FIXED[t] ? FIXED[t].cap : t === 'land' ? [-10, n * PIECES.land.unit + 10] : PIECES[t].cap);
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
function shoot(t, n, k, box, paint) {
  const [ax, draw] = painter(t, n), cv = canvas(box[2] * k, box[3] * k), c = cv.getContext('2d', { willReadFrequently: k < 1 });
  c.setTransform(k, 0, 0, k, -(ax + box[0]) * k, -box[1] * k);
  (paint || draw)(c, ax + box[0], box[2]); clearCache(); clearBakes(); return cv;
}
const at = (h, f) => { setForcedHour(h); try { return f(); } finally { setForcedHour(hour); } };

const shots = new Map(), keyOf = (t, n) => (t === 'land' ? 'land' + n : t);
/** ข้อมูลภาพของชิ้น: box = กรอบภาพ [x, y, w, h] จากจุดยึด · ext = [ซ้าย, ขวา] ที่ตัวชิ้นกินที่จริง · mask = ไว้จิ้มโดนตัว */
export function shot(t, n) {
  const key = keyOf(t, n); let s = shots.get(key); if (s) return s;
  const [l, r] = capOf(t, n), pad = 30, k = 0.5, wide = [l - pad, Y0, r - l + pad * 2, RIVER_B - Y0], cv = at(DAY, () => shoot(t, n, k, wide));
  const { width: W, height: Hh } = cv, a = cv.getContext('2d').getImageData(0, 0, W, Hh).data;
  let x0 = W, x1 = 0, y0 = Hh, y1 = 0, e0 = W, e1 = 0; const foot = (GY + 1 - Y0) * k;
  for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
    const v = a[(y * W + x) * 4 + 3]; if (v < 8) continue;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (v > 120 && (y < foot || t === 'land' || PIECES[t]?.y)) { if (x < e0) e0 = x; if (x > e1) e1 = x; }
  }
  if (x1 < x0) { x0 = 0; x1 = W - 1; y0 = 0; y1 = Hh - 1; } if (e1 < e0) { e0 = x0; e1 = x1; }
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(W - 1, x1 + 1); y1 = Math.min(Hh - 1, y1 + 1);
  const w = x1 - x0 + 1, h = y1 - y0 + 1, small = canvas(w, h); small.getContext('2d').drawImage(cv, -x0, -y0);
  const mask = new Uint8Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) mask[y * w + x] = a[((y + y0) * W + x + x0) * 4 + 3];
  cv.width = 0;
  s = { t, n, box: [wide[0] + x0 / k, Y0 + y0 / k, w / k, h / k], ext: [wide[0] + e0 / k, wide[0] + (e1 + 1) / k], mask, mw: w, mh: h, lv: new Map([[0.5, { cv: small, used: 0 }]]), night: null };
  shots.set(key, s); return s;
}
export const sizeOf = (q) => PIECES[q.t]?.join || shot(q.t, q.n).ext;
/** จุดนี้ (ระยะจากจุดยึด) โดนตัวชิ้นไหม */
export function hit(s, dx, y) { const x = Math.floor((dx - s.box[0]) / 2), v = Math.floor((y - s.box[1]) / 2); return x >= 0 && v >= 0 && x < s.mw && v < s.mh && s.mask[v * s.mw + x] > 24; }

// ── หลายความละเอียด: ใช้อันที่มีไปก่อน แล้วถ่ายอันที่คมพอทีละชิ้น ──
const wait = new Map(); let clock = 0;
const levelFor = (k) => LEVELS.find((v) => v >= k * 0.86) ?? 3;
function pic(s, k) {
  const want = levelFor(k); let e = s.lv.get(want);
  if (!e) {
    if (want === 0.25) { const o = s.lv.get(0.5).cv, cv = canvas(o.width / 2, o.height / 2), c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(o, 0, 0, cv.width, cv.height); s.lv.set(want, (e = { cv })); }
    else { wait.set(s.t + (s.n || '') + '@' + want, [s, want]); for (const [v, o] of s.lv) if (!e || v > e.v) e = { ...o, v }; }
  }
  const real = s.lv.get(want); if (real) real.used = ++clock; return e.cv;
}
/** ถ่ายภาพคมที่ค้างอยู่หนึ่งชิ้น · คืน true = มีภาพใหม่ */
export function sharpen() {
  const [key, job] = wait.entries().next().value || []; if (!job) return false;
  wait.delete(key); const [s, k] = job; if (s.lv.has(k)) return sharpen();
  s.lv.set(k, { cv: at(DAY, () => shoot(s.t, s.n, k, s.box)), used: ++clock });
  let sum = 0; const big = []; for (const o of shots.values()) for (const [v, e] of o.lv) if (v > 1) { sum += e.cv.width * e.cv.height; big.push([e, o, v]); }
  big.sort((a, b) => a[0].used - b[0].used); for (const [e, o, v] of big) { if (sum < 26e6 || e.used === clock) break; sum -= e.cv.width * e.cv.height; e.cv.width = 0; o.lv.delete(v); }
  return true;
}
/** ของชิ้นเล็ก: ถ่ายภาพคมเลยไม่ต้องรอ (ภาพย่อในคลัง) */
export function crisp(s, k) { const v = levelFor(k); if (v > 0.5 && !s.lv.has(v) && s.box[2] * s.box[3] * v * v < 4e5) s.lv.set(v, { cv: at(DAY, () => shoot(s.t, s.n, v, s.box)), used: ++clock }); }
/** วาดชิ้น (c อยู่ที่จุดยึด หน่วยเมือง) · k = จุดจอต่อหน่วยเมือง */
export function drawShot(c, s, k) { const [x, y, w, h] = s.box; c.drawImage(pic(s, k), x, y, w, h); }
/** ไฟกลางคืนของชิ้น a = 0–1 */
export function drawGlow(c, s, a) {
  if (!s.night) { const b = s.box, far = s.t === 'grove' ? 400 : 90, box = [b[0] - far, Math.min(b[1] - 60, GY - 200), b[2] + far * 2, 0];   // ป่าหิ่งห้อย: ฝูงข้าง ๆ ลอยเลยพุ่มไม้ออกไป
    box[3] = RIVER_B - box[1]; s.night = { box, cv: at(NIGHT, () => shoot(s.t, s.n, 0.5, box, s.t === 'land' ? () => {} : s.t === 'pole' ? (g, x, w) => { g.translate(-sheetX('pole'), 0); townLights(g, x + sheetX('pole'), 0, w, townLight(w), 0, 0); } : (g, x, w) => townLights(g, x, 0, w, townLight(w), 0, 0))) }; }
  c.globalAlpha = a; c.drawImage(s.night.cv, ...s.night.box); c.globalAlpha = 1;
}

// ── ฉากหลัง: ภาพฉากของเกมสองแผ่น (ทุ่งทั่วไป + ช่วงแม่น้ำหลังสะพาน) ──
export const TILE_W = 1600; let backs = null;
// ช่วงที่แผ่นทุ่งกับแผ่นแม่น้ำจางเข้าหากัน (FADE ของแผ่น) ห้ามมีบ้าน/ต้นไม้ ไม่งั้นเห็นซ้อนกันสองภาพ · ขอบแผ่นก็เว้น (แผ่นถัดไปสะท้อนกลับด้าน ของจะถูกตัดครึ่ง)
const FADE = 0.14, flat = (x) => { const i = Math.floor(x / TILE_W), u = x - i * TILE_W; return i & 1 ? TILE_W - u : u; };
const fieldBare = [[MID - TILE_W / 2, 1], [MID + TILE_W / 2, -1]].map(([x, d]) => [flat(x), flat(x + d * FADE * TILE_W)].sort((a, b) => a - b)), riverBare = [[0, FADE * TILE_W], [TILE_W * (1 - FADE), TILE_W]];
function scene(camX, bare) {
  const cv = canvas(TILE_W, H), c = cv.getContext('2d'), S = sky(), gap = riverGap(camX, TILE_W), clear = gap.clear;
  gap.clear = (x, hw, ...a) => (x - hw < 0 || x + hw > TILE_W || bare.some(([l, r]) => x + hw > l && x - hw < r) ? 0 : clear(x, hw, ...a));
  drawSky(c, TILE_W, S); drawRiverSource(c, camX, TILE_W, 0, S); drawFar(c, camX, TILE_W, 0, S); drawHills(c, camX, TILE_W, 0, gap, S); drawMeadow(c, camX, TILE_W, 'mid', S); drawMeadow(c, camX, TILE_W, 'near', S); drawRiverFar(c, camX, 0, TILE_W, 0);
  drawWoodsFloor(c, camX, TILE_W); drawMidTrees(c, camX, TILE_W, gap); drawBackRow(c, camX, TILE_W, gap); drawRiverFar(c, camX, 0, TILE_W, 0, true); return cv;
}
const half = (cv) => { const o = canvas(cv.width / 3, cv.height / 3), c = o.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, o.width, o.height); return o; };
/** ถ่ายฉากหลังใหม่ตามเวลาที่เลือก */
export function shootBacks() {
  const field = scene(5200, fieldBare), river = scene(MID - TILE_W / 2, riverBare), c = river.getContext('2d'), g = c.createLinearGradient(0, 0, TILE_W, 0);
  for (const [p, a] of [[0, 0], [FADE, 1], [1 - FADE, 1], [1, 0]]) g.addColorStop(p, `rgba(0,0,0,${a})`);
  c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(0, 0, TILE_W, H);
  const px = field.getContext('2d').getImageData(4, 1, 1, 1).data;
  backs = { field, river, fieldS: half(field), riverS: half(river), top: `rgb(${px[0]},${px[1]},${px[2]})` }; clearCache(); clearBakes();
}
/** ฉากหลังช่วง x0..x1 (หน่วยเมือง) · แผ่นทุ่งต่อกันแบบสะท้อนซ้ายขวา ไม่มีรอยต่อ */
export function drawBacks(c, x0, x1, k) {
  const { field, river, fieldS, riverS, top } = backs, small = k < 0.4;
  c.fillStyle = top; c.fillRect(x0, TOP - 400, x1 - x0, 401 - TOP);
  for (let i = Math.floor(x0 / TILE_W); i * TILE_W < x1; i++) { c.save(); c.translate(i * TILE_W, 0); if (i & 1) { c.translate(TILE_W, 0); c.scale(-1, 1); } c.drawImage(small ? fieldS : field, -0.5, 0, TILE_W + 1, H); c.restore(); }
  if (x1 > MID - TILE_W / 2 && x0 < MID + TILE_W / 2) c.drawImage(small ? riverS : river, MID - TILE_W / 2, 0, TILE_W, H);
}
