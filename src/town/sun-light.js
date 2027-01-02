// src/town/sun-light.js
// ─────────────────────────────────────────────────────────────
// แสงเงาสมจริงของฉาก (ผู้ใช้ 22 ธ.ค. 2026 · เริ่มที่ดาดฟ้าชั้น 3): แสงดวงเดียวกันส่องทั้งของในฉากและตัวน้อง
//   sunDir()       ทิศและความยาวเงาตามเวลา (แสงขนาน — เงาทุกชิ้นไปทางเดียวกัน ไม่แกว่งตอนกล้องเลื่อน)
//   ShadowStrip    รูปทรงของของในฉากทั้งชั้นเป็นแถบเดียว (เบลอเพิ่มตามความสูง = เงาคมที่โคน ละลายที่ปลาย)
//   floorLight()   เงา + แดดบนพื้นทั้งชั้น อบเป็นสองแผ่นต่อช่วงแสง (castle-roof.js เอาไปรวมกับลายหิน)
//   drawSunCat()   ตัวน้อง: ภาพสะท้อนบนพื้นหิน → เงาทอด + เงาสัมผัสใต้เท้า → ตัวที่ลงแสงเงามีปริมาตร (cat-light.js) → เงาฉากพาดตัว
// ปิด (ค่าเดิม) = ใช้ rim-light.js แบบเดิมทั้งหมด
// ─────────────────────────────────────────────────────────────
import { sky } from './castle-sky.js';
import { lightFxLevel, lightSources } from './light-fx.js';
import { rimOn, castOn } from './rim-light.js';
import { shapeStart, shapeAdd, shapeEnd, shapeHalo, buf, cell, put } from './shape-light.js';
import { CAT_LIGHT, castSprite } from '../render/cat-light.js';
import { lightRush, goldOf, PROP } from './prop-light.js';

const KEY = 'cookie-runner:town:sunlight';
export const SUN_LIGHT = { on: true };
try {
  const q = new URLSearchParams(location.search).get('sunlight');
  SUN_LIGHT.on = q != null ? q !== '0' : localStorage.getItem(KEY) !== '0';
} catch { /* ค่าเริ่มต้น = เปิด */ }
/** สลับแบบใหม่/เดิม (แผงทดลองแสงบนดาดฟ้า) */
export function setSunLight(v) { SUN_LIGHT.on = !!v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* รอบนี้ยังใช้ได้ */ } }
export const sunLightOn = () => SUN_LIGHT.on && lightFxLevel() > 0;

const mix = (S, d, k, n) => d.map((v, i) => v * S.day + k[i] * S.dusk + n[i] * S.night);
const round = (a) => a.map((v) => Math.round(v / 4) * 4);   // ปัดสี = ไม่ย้อมแผ่นใหม่ทุกวินาทีตอนฟ้าค่อย ๆ เปลี่ยน

/**
 * แสงหลักตอนนี้: ux, uy ทิศจากของไปหาแสง · kx เงาเยื้องต่อความสูง 1 หน่วย · q เงายาวลงมาบนพื้นต่อความสูง 1 หน่วย
 *   แดดเที่ยง = เงาสั้น · แดดเย็น/เช้า = ยาวเอียง · กลางคืน = ตามดวงจันทร์
 */
let dirOf = null, propOf = null;   // คิดครั้งเดียวต่อสภาพฟ้า (sky() คืนก้อนเดิมราว 1 วิ) — ทุกชิ้นในเฟรมถามซ้ำ
export function sunDir(S = sky()) {
  if (dirOf?.S === S) return dirOf;
  const dx = (S.sunU - 0.5) * 2, el = Math.sin(Math.PI * S.sunU);
  const sun = { x: dx, y: 0.24 + 0.76 * el, kx: -dx * (0.3 + 0.95 * (1 - el)), q: 0.5 - 0.27 * el };
  const mx = (S.moonPos.x - 0.5) * 2, moon = { x: mx * 1.15, y: 0.72, kx: -mx * 1.05, q: 0.4 };
  const n = S.night, at = (k) => sun[k] + (moon[k] - sun[k]) * n, l = Math.hypot(at('x'), at('y')) || 1;
  // ช่วงอาทิตย์ตก→จันทร์ขึ้น แสงกระจายทั่ว เงาจางลงก่อนเปลี่ยนทิศ
  const clear = 1 - 0.72 * Math.min(1, 4 * n * (1 - n));
  return (dirOf = { ux: at('x') / l, uy: -at('y') / l, kx: at('kx'), q: at('q'), clear, S });
}
/** สีและความเข้มของเงาบนพื้น (คูณกับสีพื้น) */
export const shadeOf = (S) => ({ rgb: round(mix(S, [134, 102, 184], [116, 62, 128], [72, 62, 154])), a: (0.27 * S.day + 0.33 * S.dusk + 0.31 * S.night) });   // ผู้ใช้ 22 ธ.ค.: "เงาพื้นเข้มไปหน่อย" (เดิม .42/.5/.46)
/** สีเงาบนเนื้อทอง: ทองแดงอุ่น (goldOf ใน prop-light.js) */
const bronzeOf = (S) => round(mix(S, [198, 140, 116], [186, 94, 84], [142, 94, 116]));
/** แสงที่ตกบนตัวของในฉาก (prop-light.js) */
export function propLight() {
  const D = sunDir(), S = D.S;
  if (propOf?.S === S) return propOf;
  const up = 0.34 * S.day;   // กลางวันเฉียงขวานิด ๆ ให้เห็นด้านเงา (แดดตรงหัวพอดี = แบน)
  const ux = D.ux + (D.ux < 0 ? -up : up), l = Math.hypot(ux, D.uy);
  const q = (v) => Math.round(v * 12) / 12;
  return (propOf = {
    S, ux: ux / l, uy: D.uy / l, sig: [S.key, q(ux / l), q(D.uy / l)].join(),
    shade: mix(S, [150, 122, 200], [140, 84, 160], [84, 76, 168]), warm: mix(S, [214, 178, 214], [226, 150, 158], [150, 128, 204]), light: mix(S, [255, 246, 212], [255, 198, 116], [198, 214, 255]),
    bronze: bronzeOf(S), amber: mix(S, [240, 196, 150], [240, 158, 112], [204, 150, 142]),
    dark: 0.62 * S.day + 0.74 * S.dusk + 0.7 * S.night, over: 0.4 * S.day + 0.85 * S.dusk + 0.5 * S.night, tint: 0.14 * S.day + 0.72 * S.dusk + 0.32 * S.night, wash: 0.08 * S.day + 0.3 * S.dusk + 0.26 * S.night,
  });
}

const cvs = {};
function sheet(name, w, h, clear = true) {
  let e = cvs[name];
  if (!e) { const cv = document.createElement('canvas'); e = cvs[name] = { cv, g: cv.getContext('2d') }; }
  if (e.cv.width < w || e.cv.height < h) { e.cv.width = Math.max(e.cv.width, w); e.cv.height = Math.max(e.cv.height, h); }
  e.g.setTransform(1, 0, 0, 1, 0, 0); e.g.globalCompositeOperation = 'source-over'; e.g.globalAlpha = 1;
  if (clear) e.g.clearRect(0, 0, w + 2, h + 2);
  return e;
}

// ── เงาทอดของของในฉาก ─────────────────────────────────────────
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };
const CELL = 8;
export const RAY_RES = 1 / 3;   // ความละเอียดของชั้นลำแสง (พิกเซลต่อหน่วยฉาก · roof-air.js)
/** แถว y0–y1 ของแถบ: d = สีของภาพ → เหลือเนื้อทึบสีดำ · G ความเป็นทอง · A ความทึบ 0..1 */
function solidRows(d, G, A, w, { cols, any, full }, y0, y1) {
  for (let y = y0, q = y0 * w, k = q * 4 + 3; y < y1; y++) for (let x = 0, z0 = (y / CELL | 0) * cols; x < w; x++, q++, k += 4) {
    const a = d[k]; if (!a) continue;
    const z = z0 + (x / CELL | 0); any[z] = 1; if (a > 100) full[z] = 1;
    if (a > 90) G[k] = 255 * goldOf(d[k - 3], d[k - 2], d[k - 1]);
    const v = clamp01((a - 100) / 130); A[q] = v; d[k - 3] = d[k - 2] = d[k - 1] = 0; d[k] = v * 255;
  }
}
/** เบลอแนวนอน A → B + ผลรวมสะสมแนวตั้ง C (รัศมีเท่ากันทั้งแถว → เศษพิกเซลคิดครั้งเดียวต่อแถว) */
function blurAcross(A, B, C, w, R, pad, y0, y1) {
  const row = new Float32Array(w + 2 * pad + 1), S = new Float64Array(w + 2 * pad + 2), e = w + 2 * pad;
  for (let y = y0; y < y1; y++) {
    const o = y * w, r = R(y), hi = Math.floor(r) + 1, fh = r + 1 - hi, lo = Math.ceil(r), fl = lo - r, inv = 1 / (2 * r + 1);
    row.set(A.subarray(o, o + w), pad);
    for (let x = 0; x < e; x++) S[x + 1] = S[x] + row[x];
    if (!S[e]) B.fill(0, o, o + w);
    else for (let x = 0; x < w; x++) { const i = x + pad + hi, j = x + pad - lo; B[o + x] = (S[i] + fh * row[i] - S[j] - fl * row[j]) * inv; }
    for (let q = o, end = o + w; q < end; q++) C[q + w] = C[q] + B[q];
  }
}
/** เบลอแนวตั้ง B → A (ไล่ทีละแถว อ่านหน่วยความจำเรียงกัน) */
function blurDown(A, B, C, w, tall, R, from, to) {
  for (let y = from; y < to; y++) {
    const r = R(y) * 0.8, y0 = Math.max(0, y - r), y1 = Math.min(tall, y + r + 1), i0 = Math.min(tall - 1, y0 | 0), i1 = Math.min(tall - 1, y1 | 0), f0 = y0 - i0, f1 = y1 - i1, inv = 1 / (2 * r + 1);
    for (let x = 0, o = y * w, a = i0 * w, b = i1 * w; x < w; x++, o++, a++, b++) A[o] = (C[b] + f1 * B[b] - C[a] - f0 * B[a]) * inv;
  }
}
/**
 * แถบรูปทรงของทั้งชั้น · base = ระดับพื้นที่ของตั้งอยู่ · tall = สูงสุด · * paint(g) วาดของทุกชิ้นด้วยพิกัดโลก (yield คั่นแต่ละชิ้น)
 *   tint(สี)  รูปทรงคมย้อมสี (ใช้เป็นหน้ากาก: เงาที่ตกบนของ)
 *   soft      ความทึบของเงา เบลอเพิ่มตามความสูงแบบเงาจริง (โคนคม → ปลายละลาย) ใช้พับลงพื้น
 *   veil(สี)  แบบนุ่มครึ่งความละเอียด (เงาฉากพาดตัวน้อง) · near ขอบนุ่มบาง ๆ (เงาบนราวข้างหลัง) · mask รูปทรงดำย่อ (บังลำแสง)
 *   gold(สี)  เฉพาะเนื้อทอง ย้อมสีเงาทองแดง
 * floor = false: ไม่ทอดเงาลงพื้น (ราวระเบียง — ผู้ใช้ 22 ธ.ค. "เอาแสงเงาที่สะท้อนรั้วออก ให้เป็นเงาดำจาง ๆ เหมือนอันเก่า")
 */
export class ShadowStrip {
  constructor(w, base, tall, paint, floor = true) { Object.assign(this, { w, base, tall, paint, floor, cv: null, sig: '', vsig: '' }); }
  build() { for (const _ of this.cut()); }
  /** ตัดรูปทรงทีละก้อนเล็ก (floorAhead เตรียมไว้ตั้งแต่ยังอยู่ชั้นล่าง) · ผลลงตัวแถบตอนจบทีเดียว */
  * cut() {
    const { w, tall } = this, n = w * tall, raw = canvas(w, tall), g = raw.getContext('2d', { willReadFrequently: true });
    g.translate(0, tall - this.base);
    for (const _ of this.paint(g)) { g.getImageData(0, 0, 1, 1); yield; }   // อ่านจุดเดียว = ให้ลงสีชิ้นที่เพิ่งวาดเดี๋ยวนี้ ไม่กองไปลงทีเดียว 40 ms ตอนอ่านทั้งผืน
    const D = g.getImageData(0, 0, w, tall), d = D.data;
    raw.width = 0;
    yield;
    // แสงฟุ้ง/กระจกโปร่งไม่ทอดเงา: เก็บเฉพาะเนื้อทึบ
    const A = new Float32Array(n), au = new ImageData(w, tall);
    const cols = Math.ceil(w / CELL), rows = Math.ceil(tall / CELL), any = new Uint8Array(cols * rows), full = new Uint8Array(cols * rows), cells = { cols, rows, any, full };   // ตารางหยาบ: ช่องไหนมีอะไรบ้าง (any = รวมแสงฟุ้ง · full = เนื้อทึบที่ทอดเงา)
    for (let y = 0; y < tall; y += 64) { solidRows(d, au.data, A, w, cells, y, Math.min(tall, y + 64)); yield; }
    // ผืนที่ใช้แปะทุกเฟรม = ผืนใหม่บนการ์ดจอ (ผืนที่อ่านพิกเซลกลับอยู่ฝั่งซีพียู แปะแต่ละครั้งต้องส่งภาพขึ้นใหม่)
    const put = (I) => { const e = canvas(w, tall).getContext('2d'); e.putImageData(I, 0, 0); return e; };
    const ink = put(D), cv = ink.canvas, gold = put(au), mask = canvas(w * RAY_RES, tall * RAY_RES);
    const m = mask.getContext('2d'); m.imageSmoothingQuality = 'high'; m.drawImage(cv, 0, 0, mask.width, mask.height);
    const near = canvas(w / 2, tall / 2), e = near.getContext('2d'); e.imageSmoothingQuality = 'high';
    for (let i = 0; i < 12; i++) { const an = i * 2.4, r = 1.15 * Math.sqrt((i + 0.5) / 12); e.globalAlpha = 1 / (i + 1); e.globalCompositeOperation = i ? 'source-over' : 'copy'; e.drawImage(cv, Math.cos(an) * r, Math.sin(an) * r, w / 2, tall / 2); }
    yield;
    let soft = null;
    if (this.floor) {
      // เบลอตามความสูง: ห่างจุดสัมผัสเท่าไหร่ ขอบเงายิ่งกว้าง (ดวงอาทิตย์ไม่ใช่จุดเล็ก) · เบลอกรอบ 2 รอบต่อแกนด้วยผลรวมสะสม
      const R = (y) => { const v = tall - 1 - y; return 0.4 + v * 0.05 + v * v * 0.00016; }, B = new Float32Array(n), C = new Float32Array(n + w), T = 50;
      for (let pass = 0; pass < 2; pass++) {
        for (let y = 0; y < tall; y += T) { blurAcross(A, B, C, w, R, Math.ceil(R(0)) + 2, y, Math.min(tall, y + T)); yield; }
        for (let y = 0; y < tall; y += T) { blurDown(A, B, C, w, tall, R, y, Math.min(tall, y + T)); yield; }
      }
      soft = new Uint8Array(n);
      for (let y = 0; y < tall; y++) { const h = (tall - 1 - y) / tall, f = 255 * (1 - 0.5 * smooth(0.05, 1, h)); for (let x = 0; x < w; x++) soft[y * w + x] = f * clamp01(A[y * w + x]); }
    }
    Object.assign(this, { cells, g: ink, cv, sig: '', au: gold, asig: '', mask, near, soft });
  }
  tint(rgb) {
    if (!this.cv) this.build();
    const sig = rgb.join();
    if (sig !== this.sig) { this.g.globalCompositeOperation = 'source-in'; this.g.fillStyle = `rgb(${sig})`; this.g.fillRect(0, 0, this.w, this.tall); this.sig = sig; }
    return this.cv;
  }
  gold(rgb) {
    const sig = rgb.join();
    if (sig !== this.asig) { const g = this.au; g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${sig})`; g.fillRect(0, 0, this.w, this.tall); this.asig = sig; }
    return this.au.canvas;
  }
  veil(rgb) {
    if (!this.cv) this.build();
    const sig = rgb.join(), w = this.w >> 1, h = this.tall >> 1;
    if (sig !== this.vsig) {
      this.vcv ||= canvas(w, h);
      const g = this.vcv.getContext('2d'), D = g.createImageData(w, h);
      for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) { D.data[k] = rgb[0]; D.data[k + 1] = rgb[1]; D.data[k + 2] = rgb[2]; D.data[k + 3] = this.soft[2 * y * this.w + 2 * x]; }
      g.putImageData(D, 0, 0); this.vsig = sig;
    }
    return this.vcv;
  }
}

/**
 * แสงและเงาบนพื้นของทั้งชั้น (แสงขนาน = ติดอยู่กับโลก → คิดครั้งเดียวต่อช่วงแสง)
 *   mul คูณ: แกนเงาสีเย็น · ขอบเงาอมสีอุ่นอิ่ม (แสงลามเข้าเงา) · lit แดดที่ตกบนพื้นระหว่างเงา (overlay)
 *   shut ความมืด 0..1 (เงาน้องลงเฉพาะที่ยังมีแดด — ทับเงาเดิมแล้วไม่เข้มสองเท่า) · cast/fringe สีเงาของน้องให้ตรงกับเงาอื่น
 */
/** ความแรงของแสงเงาบนพื้น (ปรับที่นี่ที่เดียว ทั้งเงาของฉาก เงาน้อง และแดด): shade เงา · sun แดดสีทอง/ทางแสง · sheen ฟ้าสะท้อนใกล้ราว · foot เงาจางใต้แนวราว (หายใน 40 หน่วย) */
export const FLOOR = { shade: 0.28, sun: 0.38, sheen: 0.3, foot: 0.3 };
let floorLit = null, floorJob = null;
/** แผ่นแสงพื้นตรงกับฟ้าตอนนี้แล้วหรือยัง (ยัง = ตั้งงานคิดแผ่นใหม่ไว้ที่ floorJob) */
function floorReady(strips, top, H) {
  const D = sunDir(), S = D.S, LV = lightFxLevel(), w = strips[0].w, h = Math.ceil(H - top) + 2;
  if (floorLit && floorLit.at === S && floorLit.LV === LV) return true;
  const kx = Math.round(D.kx * 40) / 40, q = Math.round(D.q * 50) / 50, sig = [S.key, kx, q, LV, Math.round(D.clear * 12), w, h, Object.values(FLOOR)].join();
  if (floorLit?.sig === sig) { floorJob = null; floorLit.at = S; floorLit.LV = LV; return true; }
  if (floorJob?.sig !== sig) floorJob = { sig, run: bakeFloorLight(strips, top, { kx, q, sig, w, h, S, LV, clear: D.clear }) };
  return false;
}
/** คิดต่ออีกก้อน · true = เสร็จแล้ว */
function floorStep() { const r = floorJob.run.next(); if (r.done) { floorLit = r.value; floorJob = null; } return !!r.done; }
/** now = ให้เสร็จเลย (ตอนม่านปิด) · ปกติคิดเฟรมละนิด ระหว่างนั้นใช้แผ่นเดิมไปก่อน */
export function floorLight(strips, top, H, now = false) {
  if (floorReady(strips, top, H)) return floorLit;
  const end = performance.now() + (lightRush() ? 30 : 3);
  while (!floorStep() && (now || !floorLit || performance.now() < end));
  return floorLit;
}
/** เตรียมแสงพื้นกับรูปทรงเงาไว้ก่อนขึ้นดาดฟ้า (ทีละก้อนท้ายเฟรม · main.js primeLight) — ม่านจะปิดสั้นลง */
export function* floorAhead(strips, top, H) {
  while (!floorReady(strips, top, H)) { floorStep(); yield; }
  for (const s of strips) if (!s.cv) yield* s.cut();
}
/** แถว y0–y1 ของพื้น: M สีคูณ · L แดด · O ความมืด (จุดที่แสงเท่าจุดก่อนหน้า = สีเดิม ไม่ต้องคิดซ้ำ) */
function litRows({ w, h, top, kx, q, on, open3, edge, core, sun, glow }, M, L, O, y0, y1) {
  for (let y = y0; y < y1; y++) {
    const far = y / h, open = 1 - 0.3 * far;   // แดดลอดราวเข้ามา ยิ่งไกลราวยิ่งอ่อน
    const foot = 1 - FLOOR.foot * (1 - smooth(3, 40, y));   // เงาจาง ๆ เรียบ ๆ ตามแนวโคนราว
    let was = -1, r = 0, g = 0, b = 0, shut = 0, lit = 0;
    for (let x = 0, k = y * w * 4; x < w; x++, k += 4) {
      let light = foot;
      for (let j = 0; j < on.length; j++) {
        const s = on[j], u = (y + top - s.base) / q; if (u < 0 || u >= s.tall - 1) continue;
        const X = x - kx * u, Y = s.tall - 1 - u; if (X < 0 || X >= w - 1) continue;
        const xi = X | 0, yi = Y | 0, o = yi * w + xi, A = s.soft, o2 = yi + 1 < s.tall ? o + w : o;
        if (!(A[o] | A[o + 1] | A[o2] | A[o2 + 1])) continue;
        const fx = X - xi, fy = Y - yi;
        light *= 1 - ((A[o] * (1 - fx) + A[o + 1] * fx) * (1 - fy) + (A[o2] * (1 - fx) + A[o2 + 1] * fx) * fy) / 255;
      }
      if (light !== was) {
        const a = 1 - light, m = smooth(0, 0.42, a), n = smooth(0.26, 0.92, a), of = (i) => { const v = open3[i] + (edge[i] - open3[i]) * m; return v + (core[i] - v) * n; };
        was = light; r = of(0); g = of(1); b = of(2); shut = 255 * (1 - smooth(0.08, 0.9, light)); lit = 255 * Math.min(1, glow * open * light * light);
      }
      M[k] = r; M[k + 1] = g; M[k + 2] = b; M[k + 3] = 255; O[k + 3] = shut;
      L[k] = sun[0]; L[k + 1] = sun[1]; L[k + 2] = sun[2]; L[k + 3] = lit;
    }
  }
}
function* bakeFloorLight(strips, top, { kx, q, sig, w, h, S, LV, clear }) {
  // สีหิน × สีแสง: กลางแดด = สีแดด · ขอบเงา = อุ่นอิ่ม (แสงลามเข้าเงา) · แกนเงา = สีฟ้าที่เหลือ
  const K = [0, 0.74, 1, 1.18][LV] * clear * FLOOR.shade, to = (c, k) => c.map((v) => 255 - (255 - v) * k);
  const open3 = to(mix(S, [255, 247, 228], [255, 218, 178], [226, 230, 255]), [0, 0.8, 1, 1.15][LV] * FLOOR.sun);
  const edge = to(mix(S, [240, 214, 224], [248, 180, 162], [200, 190, 240]), K), core = to(mix(S, [208, 196, 234], [196, 160, 202], [176, 170, 220]), K);
  const sun = mix(S, [255, 246, 212], [255, 176, 92], [178, 206, 255]), glow = (0.22 * S.day + 0.5 * S.dusk + 0.3 * S.night) * [0, 0.74, 1, 1.18][LV] * clear * FLOOR.sun;
  // เงาน้องทับพื้นที่ลงแดดแล้ว: ตัวคูณที่เปลี่ยน "พื้นกลางแดด" เป็น "พื้นในเงา" พอดี (คูณสีม่วงตรง ๆ บนพื้นทอง = น้ำตาลขุ่น)
  const stone = [222, 206, 240].map((v) => v / 255), over = (b, v, a) => b + a * ((b < 0.5 ? 2 * b * v : 1 - 2 * (1 - b) * (1 - v)) - b);
  const ratio = (to3, g) => to3.map((v, i) => Math.round(255 * Math.min(1, (stone[i] * v / 255) / over(stone[i] * open3[i] / 255, sun[i] / 255, g))));
  const cast = ratio(core, glow), fringe = ratio(edge, glow * 0.5);
  const on = strips.filter((s) => s.floor);
  for (const s of on) if (!s.soft) yield* s.cut();
  const M = new ImageData(w, h), L = new ImageData(w, h), O = new ImageData(w, h), C = { w, h, top, kx, q, on, open3, edge, core, sun, glow };
  for (let y = 0; y < h; y += 12) { litRows(C, M.data, L.data, O.data, y, Math.min(h, y + 12)); yield; }
  const put = (cv, D) => { (cv ||= canvas(w, h)).getContext('2d').putImageData(D, 0, 0); return cv; };
  return { sig, mul: put(floorLit?.mul, M), lit: put(floorLit?.lit, L), shut: put(floorLit?.shut, O), cast, fringe, w, h, top, S };
}

/** กรอบของเงาแต่ละก้อนบนของข้างหลัง (หน่วยของแถบ · ไม่ทับกัน ขอบกรอบอยู่ในที่ว่าง) — ทาเฉพาะตรงที่มีเงา ไม่ทาแถบว่างทั้งจอ */
function shadowBoxes(back, front, dx, dy) {
  const { cols, rows, any: on } = back.cells, F = front.cells, hit = new Uint8Array(cols * rows), Y0 = front.base - front.tall - (back.base - back.tall) + dy, m = 8;   // m = ขอบเงานุ่มฟุ้งออกได้กี่หน่วย
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (on[r * cols + c]) {
    const a0 = Math.max(0, Math.floor((c * CELL - dx - m) / CELL)), a1 = Math.min(F.cols - 1, Math.floor(((c + 1) * CELL - dx + m) / CELL)), b0 = Math.max(0, Math.floor((r * CELL - Y0 - m) / CELL)), b1 = Math.min(F.rows - 1, Math.floor(((r + 1) * CELL - Y0 + m) / CELL));
    for (let b = b0; b <= b1 && !hit[r * cols + c]; b++) for (let a = a0; a <= a1; a++) if (F.full[b * F.cols + a]) { hit[r * cols + c] = 1; break; }
  }
  const boxes = [];
  for (let q = 0; q < hit.length; q++) if (hit[q] === 1) {   // ก้อนที่ติดกัน (รวมทแยง)
    const B = [cols, rows, 0, 0], todo = [q]; hit[q] = 2;
    while (todo.length) {
      const z = todo.pop(), c = z % cols, r = (z / cols) | 0; B[0] = Math.min(B[0], c); B[1] = Math.min(B[1], r); B[2] = Math.max(B[2], c + 1); B[3] = Math.max(B[3], r + 1);
      for (let j = Math.max(0, r - 1); j <= Math.min(rows - 1, r + 1); j++) for (let i = Math.max(0, c - 1); i <= Math.min(cols - 1, c + 1); i++) if (hit[j * cols + i] === 1) { hit[j * cols + i] = 2; todo.push(j * cols + i); }
    }
    boxes.push(B);
  }
  for (let again = true; again;) {   // กรอบที่ทับ/ชิดกัน = รวมเป็นกรอบเดียว (ไม่ทาซ้ำสองรอบ)
    again = false;
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const p = boxes[i], q = boxes[j]; if (p[0] <= q[2] && q[0] <= p[2] && p[1] <= q[3] && q[1] <= p[3]) { boxes[i] = [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[2], q[2]), Math.max(p[3], q[3])]; boxes.splice(j--, 1); again = true; } }
  }
  return boxes.map(([a, b, c, d]) => [a * CELL, b * CELL, Math.min(back.w, c * CELL), Math.min(back.tall, d * CELL)]);
}
/** ของที่ตั้งหน้าราว ทอดเงาลงราวและเสาโคมข้างหลัง (อบทั้งชั้นเป็นภาพเดียว · ทำใหม่ตอนทิศแสงเปลี่ยน) */
const BK = 1.5;
let backCv = null, backSig = '', backBox = [];
/** ออกจากดาดฟ้า: คืนผืนเงาบนราว (กลับมาทำใหม่ เร็ว) */
export function dropBackShadows() { if (backCv) backCv.width = 0; backCv = null; backSig = ''; }
export const dropOf = (D) => [Math.round(-D.ux * 13), Math.round(5 - D.uy * 7)];   // เงาเยื้องไปทางตรงข้ามแสง
export function drawBackShadows(c, [back, front], camX, vw) {
  const D = sunDir(), [dx, dy] = dropOf(D), rgb = shadeOf(D.S).rgb, au = bronzeOf(D.S), sig = [dx, dy, rgb, au].join(), top = back.base - back.tall;
  if (sig !== backSig) {
    if (!front.near) front.build();
    if (!back.cv) back.build();
    backCv ||= canvas(back.w * BK, back.tall * BK);
    const g = backCv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, backCv.width, backCv.height);
    g.setTransform(BK, 0, 0, BK, 0, -top * BK); for (const _ of back.paint(g));
    g.setTransform(BK, 0, 0, BK, 0, 0); g.globalCompositeOperation = 'source-in'; g.imageSmoothingQuality = 'high';
    g.drawImage(front.near, dx, front.base - front.tall - top + dy, front.w, front.tall);
    g.fillStyle = `rgb(${rgb.join()})`; g.fillRect(0, 0, back.w, back.tall);
    g.globalCompositeOperation = 'source-atop'; g.drawImage(back.gold(au), 0, 0);
    backSig = sig; backBox = shadowBoxes(back, front, dx, dy);
  }
  const x0 = Math.max(0, Math.floor(camX)), x1 = Math.min(back.w, Math.ceil(camX + vw));
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.5 * PROP.back * D.clear * [0, 0.72, 1, 1.18][lightFxLevel()];
  for (const [a, b, d, e] of backBox) { const p = Math.max(a, x0), q = Math.min(d, x1); if (q > p) c.drawImage(backCv, p * BK, b * BK, (q - p) * BK, (e - b) * BK, p, top + b, q - p, e - b); }
  c.restore();
}

// ── ตัวน้อง ───────────────────────────────────────────────────
/**
 * ความแรงแสงบนตัวน้อง จูนที่นี่ที่เดียว [กลางวัน, แดดเย็น, กลางคืน] (ผู้ใช้ 22 ธ.ค. "เห็นแสงโทนสว่างมากกว่านี้ · แสงโทนมืดให้อ่อนลง")
 *   glow แสงโทนสว่างฝั่งรับแดด · fill แสงนวลย้อนฝั่งเงา · dark เงาในตัว · ao ซอกคาง/ซอกแขน · halo แสงฟุ้งรอบขอบ
 */
export const CATLIT = {
  glow: [0.92, 1, 0.84], fill: [0.12, 0.16, 0.18],
  dark: [0.44, 0.46, 0.5], ao: [0.28, 0.3, 0.32], halo: [0.5, 0.95, 0.65],
  air: [[244, 240, 249], [244, 242, 246], [231, 225, 240]],   // สีอากาศ: สีตัวรวมใกล้เคียงแบบเดิม (ผู้ใช้ "ตัวน้องแอบสว่างไปหน่อย อยากให้สีใกล้เคียงอันเก่า")
  light: [[255, 246, 212], [255, 227, 142], [224, 232, 255]], mid: [[255, 208, 130], [255, 190, 88], [240, 204, 204]],   // สีแสงตรงที่แรง · ตรงที่อ่อน
};
/** แสงที่ส่องตัวละคร ณ จุดนี้ (รูปแบบของ cat-light.js) */
function lightOn(at, scene, D, shade) {
  const S = D.S, LV = lightFxLevel(), rim = rimOn() ? 1 : 0.45, at3 = (v) => v[0] * S.day + v[1] * S.dusk + v[2] * S.night, P = CATLIT;
  const sun = {
    ux: D.ux, uy: D.uy, a: (0.92 * S.day + 1 * S.dusk + 0.9 * S.night) * (0.45 + 0.55 * D.clear) * (1 - 0.5 * shade),
    shade: round(mix(S, [222, 164, 190], [218, 142, 168], [160, 140, 208])), warm: round(mix(S, [255, 206, 174], [255, 188, 156], [236, 178, 188])),
    light: round(mix(S, P.light[0], P.light[1], P.light[2])), mid: round(mix(S, P.mid[0], P.mid[1], P.mid[2])), sky: round(mix(S, [224, 226, 255], [255, 196, 214], [184, 186, 255])),
    glow: at3(P.glow) * rim, fill: at3(P.fill) * rim, dark: at3(P.dark), halo: at3(P.halo) * (0.5 + 0.5 * D.clear) * rim,
  };
  const srcs = [sun];
  // โคมใกล้ตัว (ค่ำ/กลางคืน): แสงอุ่นอีกดวง
  const lamp = lightSources(at.wx ?? at.x, at.wy ?? at.y, scene).find((s) => s.col === '255,196,120');
  if (lamp && S.day < 0.7) srcs.push({ ux: lamp.ux, uy: lamp.uy, a: Math.min(0.9, lamp.a * 1.15), light: [255, 208, 140], glow: 0.62 * rim });
  return { K: [0, 0.66, 1, 1.25][LV], ao: at3(P.ao), air: mix(S, P.air[0], P.air[1], P.air[2]).map((v) => Math.round(v / 2) * 2), amb: round(mix(S, [220, 160, 168], [206, 136, 146], [148, 124, 190])), srcs, lamp };
}

/**
 * ตัวละครใต้แสงของฉาก — ใช้แทน drawWithRim (รูปแบบเดียวกัน)
 * scene.strips = แถบเงาของฉาก · scene.mirror = พื้นขัดเงา (ความแรงภาพสะท้อน) · scene.gy = ระดับพื้น
 */
/** กรอบรอบตัวน้องในผืน (พิกเซล): กว้างข้างละ 1.2 ช่วงตัว สูง 1.5 — ชุด/คทา/ท่าวิ่งอยู่ในนี้ทั้งหมด */
function cropOf(at, m, dx0, dy0, W, H, scene) {
  const T = at.tall || 85, f = at.feet ?? at.floor ?? scene.gy, x0 = Math.max(0, Math.floor(m.a * (at.x - T * 1.2) + m.e - dx0)), x1 = Math.min(W, Math.ceil(m.a * (at.x + T * 1.2) + m.e - dx0));
  const y0 = Math.max(0, Math.floor(m.d * (f - T * 1.5) + m.f - dy0)), y1 = Math.min(H, Math.ceil(m.d * (f + T * 0.2) + m.f - dy0));
  return { x: x0, y: y0, w: Math.max(8, x1 - x0), h: Math.max(8, y1 - y0) };
}
/** กรอบพอดีตัวในผืน (พิกเซล · มุมคู่) จาก at.hug() (หน่วยฉาก · cat-box.js): นอกกรอบนี้ไม่มีภาพ → ไม่ต้องก๊อป/ผสมสี · ไม่ส่งมา = ทั้งผืน */
function hugOf(at, m, dx0, dy0, W, H) {
  const h = at.hug?.(), all = { x: 0, y: 0, w: W, h: H }; if (!h) return all;
  const x = Math.max(0, Math.floor((m.a * h.x0 + m.e - dx0) / 2) * 2), y = Math.max(0, Math.floor((m.d * h.y0 + m.f - dy0) / 2) * 2), w = Math.min(W, Math.ceil(m.a * h.x1 + m.e - dx0)) - x, b = Math.min(H, Math.ceil(m.d * h.y1 + m.f - dy0)) - y;
  return w < 8 || b < 8 ? all : { x, y, w, h: b };
}
export function drawSunCat(c, box, draw, at, scene) {
  const room = scene.room, R = room && room.cat(at);   // ในปราสาทชั้น 1–2: แสงของห้อง ณ จุดที่ยืน (room-light.js)
  if (R) scene = { ...scene, mirror: room.shine(at.x), back: R.back };
  else if (scene.shine) scene = { ...scene, mirror: scene.shine(at.x) };   // เมือง: พื้นแต่ละช่วงเงาไม่เท่ากัน (หินขัด หญ้า ไม้)
  const m = c.getTransform(), k = m.d, D = R ? R.D : sunDir(), S = D.S, LV = lightFxLevel();
  const dx0 = Math.floor(m.a * box.x0 + m.e), dy0 = Math.floor(k * box.y0 + m.f), W = Math.ceil(m.a * (box.x1 - box.x0)) + 2, H = Math.ceil(k * (box.y1 - box.y0)) + 2;
  if (W < 4 || H < 4) { draw(c); return; }
  const onFloor = at.floor != null && at.floor > scene.gy - 4;

  // ── เงาของฉากที่พาดมาถึงตัว: ของอยู่ข้างหลัง แสงมาจากข้างหลัง → เงาที่ความสูง y ของตัว = ของที่สูง y + ระยะห่าง/q ──
  const veil = [];   // เฉพาะของสูงตั้งพื้น (ซุ้ม ศาลา ประติมากรรม) — ราวเตี้ยพาดเป็นเส้นขวางพุง ดูเป็นรอย
  for (const s of (scene.strips || []).slice(1)) { const d = Math.max(3, (at.feet ?? at.floor ?? scene.gy) > scene.gy - 4 ? scene.gy - s.base : 2) / D.q; if (d < s.tall) veil.push([s, d]); }

  let { cv: O, g: og } = sheet('cat', W, H);
  const L = R ? R.L : lightOn(at, scene, D, scene.dim?.(at) || 0);   // dim = ยืนอยู่ในเงาตึกแค่ไหน (เมือง)
  og.setTransform(m.a, m.b, m.c, m.d, m.e - dx0, m.f - dy0);
  // ท่าที่ไม่มีแผ่นแสงเงา (ใส่ชุด แมวพันธุ์อื่น ช่วงเปลี่ยนท่า): แยกก้อนตัวกับก้อนหัว แล้วลงแสงจากรูปทรงตอนนั้น (shape-light.js)
  let B = null, U = null;
  let hug = null;
  const unit = k * (at.tall || 85) / 560, crop = cropOf(at, m, dx0, dy0, W, H, scene), snug = () => (hug ||= hugOf(at, m, dx0, dy0, W, H));   // คิดหลังวาดของโปรยแล้ว (ตำแหน่งของเฟรมนี้)
  CAT_LIGHT.L = L; CAT_LIGHT.body = CAT_LIGHT.head = false; CAT_LIGHT.pose = null; CAT_LIGHT.eyes = []; CAT_LIGHT.g = og; CAT_LIGHT.left = 6;
  CAT_LIGHT.onHead = (g) => {
    if (B || g.canvas !== O) return;
    shapeAdd(B = shapeStart(W, H, crop, unit, snug()), O, true, [], true);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.restore();
  };
  try { draw(og); } finally { CAT_LIGHT.L = CAT_LIGHT.onHead = CAT_LIGHT.g = null; }
  const lit = CAT_LIGHT.body, q = snug();
  const cast = castOn() || R ? { f: k * (at.feet ?? at.floor ?? at.y) + m.f - dy0, t: k * (at.tall || 85) } : null;
  let halo = null;
  if (!lit || !CAT_LIGHT.head) {
    const s = B || shapeStart(W, H, crop, unit, q);
    shapeAdd(s, O, !CAT_LIGHT.head, CAT_LIGHT.eyes);
    U = shapeEnd(s, L, cast);
    O = U.cv; og = U.g; halo = U.halo;
  }
  if (veil.length) {   // เฉพาะใต้คางลงมา (หน้าไม่หมอง)
    const foot = at.floor ?? scene.gy, rgb = shadeOf(S).rgb, tallest = foot - (at.neck ?? at.y) - 3, n = 14, A = 0.1 * D.clear * [0, 0.7, 1, 1.15][LV];
    og.globalCompositeOperation = 'source-atop';
    og.setTransform(m.a, 0, 0, k, m.e - dx0, m.f - dy0);
    for (const [s, d] of veil) {
      const sx = Math.max(0, box.x0 - D.kx * d), ex = Math.min(s.w, box.x1 - D.kx * d), h = Math.min(tallest, s.tall - d);
      if (ex <= sx || h < 12) continue;
      const V = s.veil(rgb), t = h / n;
      for (let i = 0; i < n; i++) {   // จางขึ้นไปหาคอทีละชั้นบาง ๆ (ต่างกันชั้นละไม่ถึง 1% → ไม่เห็นเป็นเส้นขวางพุง)
        og.globalAlpha = A * (1 - smooth(0.05, 1, (i + 0.5) / n));
        og.drawImage(V, sx / 2, (s.tall - d - (i + 1) * t) / 2, (ex - sx) / 2, t / 2, sx + D.kx * d, foot - (i + 1) * t, ex - sx, t);
      }
    }
    og.globalAlpha = 1;
  }
  og.setTransform(1, 0, 0, 1, 0, 0); og.globalCompositeOperation = 'source-over';

  const pose = lit ? CAT_LIGHT.pose : null;
  let under = null;   // ท่าที่ไม่มีแผ่น: เงาพื้น ภาพสะท้อน เงาบนของข้างหลัง รวมทำบนผืนเดียว
  if (!pose && at.floor != null) {
    if (!U) { const s = shapeStart(W, H, crop, unit, q); shapeAdd(s, O, false); U = shapeEnd(s, L, cast); }
    if (!castOn()) U.mask = null;
    under = underSheet(U, O, W, H, q, dx0, dy0, m, box, at, scene, D, L, onFloor);
  }
  if (at.floor != null) floorUnder(c, dx0, dy0, W, H, m, at, scene, D, L, onFloor, pose, under);
  if (castOn() && (scene.strips || R)) onBehind(c, W, H, dx0, dy0, m, box, scene, D, pose, under);
  at.over?.(c);   // ของที่บังเงาแต่ไม่บังตัว (เรือที่กำลังกระโดดขึ้น)
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(O, q.x, q.y, q.w, q.h, dx0 + q.x, dy0 + q.y, q.w, q.h); c.restore();
  if (halo) shapeHalo(c, halo, dx0 + crop.x, dy0 + crop.y);
  if (R) {   // แผนที่แสงของห้องไม่กดสีตัวน้อง
    if (pose) room.keep(castSprite(pose.ground, shadeOf(S).rgb, 'behind'), new DOMMatrix([1, 0, 0, 1, dx0, dy0]).multiply(pose.T), k, R.keep, false);
    else if (U?.soft) room.keep({ cv: U.soft.cv, sx: U.soft.x, sy: U.soft.y, sw: U.soft.w, sh: U.soft.h, ...U.at }, new DOMMatrix([1, 0, 0, 1, dx0, dy0]), k, R.keep, true);
  }
}

/** เงาสัมผัสนุ่ม ๆ บนที่นั่ง (เบาะเรือ): สีเดียวกับเงาใต้ตัวบนถนน · unit = ตัวสูงกี่หน่วยฉาก · a = แรง 0..1 (ลอยสูง/ไกล = จาง) */
export function seatPool(c, x, y, unit, a) {
  const s = unit / 85, col = shadeOf(sunDir().S).rgb.map((v) => Math.round(v * 0.82)).join(), g1 = a * [0, 0.8, 1, 1.1][lightFxLevel()];
  c.save(); c.globalCompositeOperation = 'multiply';
  for (const [rx, ry, al] of [[36, 8, 0.5], [24, 4.6, 0.5]]) {
    if (al * g1 < 0.02) continue;
    c.save(); c.translate(x, y); c.scale(rx * s * (1.35 - 0.35 * a), ry * s);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(0.5, `rgba(${col},.55)`); g.addColorStop(1, `rgba(${col},0)`);
    c.globalAlpha = al * g1; c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  }
  c.restore();
}

/** เงาตัวน้องตกบนของที่อยู่ข้างหลัง (พนักม้านั่ง ราว กระถาง) — เฉพาะตรงที่มีของจริง ไม่ลอยบนฟ้า */
function onBehind(c, W, H, dx0, dy0, m, box, scene, D, pose, under) {
  let B = under?.behind;
  if (scene.room) {   // ในห้อง: ข้างหลังเป็นผนังตลอดแนว → เงานุ่มทั้งตัว ตัดที่โคนผนัง
    const [dx, dy] = dropOf(D), k = m.d;
    if (!pose && !B) return;
    c.save(); c.beginPath(); c.rect(box.x0, box.y0 - 40, box.x1 - box.x0, scene.room.base - box.y0 + 40); c.clip();
    c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.5 * PROP.back * scene.back * [0, 0.72, 1, 1.18][lightFxLevel()];
    if (pose) { const e = castSprite(pose.ground, shadeOf(D.S).rgb, 'behind'); c.setTransform(new DOMMatrix([1, 0, 0, 1, dx0 + dx * k, dy0 + dy * k]).multiply(pose.T)); c.drawImage(e.cv, e.x, e.y, e.w, e.h); }
    else { c.setTransform(1, 0, 0, 1, 0, 0); put(c, B, dx0 + B.at.x, dy0 + B.at.y, B.at.w, B.at.h); }
    c.restore(); return;
  }
  let x = 0, y = 0, w = W, h = H;
  if (pose) {   // คิดเฉพาะกรอบของรูปเงา (จุดคู่ ๆ = ตรงตารางครึ่งความละเอียดเดิม)
    const [dx, dy] = dropOf(D), G = pose.ground, T = pose.T, X = [], Y = []; for (const [px, py] of [[G.x, G.y], [G.x + G.w, G.y], [G.x, G.y + G.h], [G.x + G.w, G.y + G.h]]) { X.push(T.a * px + T.c * py + T.e + dx * m.d); Y.push(T.b * px + T.d * py + T.f + dy * m.d); }
    x = Math.max(0, Math.floor(Math.min(...X) / 2) * 2); y = Math.max(0, Math.floor(Math.min(...Y) / 2) * 2); w = Math.min(W, Math.ceil(Math.max(...X) / 2) * 2) - x; h = Math.min(H, Math.ceil(Math.max(...Y) / 2) * 2) - y;
    if (w < 2 || h < 2) return;
    const w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2), e = sheet('behind', w2, h2); behindInto(e.g, -x / 2, -y / 2, W, H, dx0, dy0, m, box, scene, D, pose); B = { cv: e.cv, x: 0, y: 0, w: w2, h: h2 }; w = w2 * 2; h = h2 * 2;
  }
  if (!B) return;
  if (B.at) ({ x, y, w, h } = B.at);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.5 * PROP.back * D.clear * [0, 0.72, 1, 1.18][lightFxLevel()];
  put(c, B, dx0 + x, dy0 + y, w, h);
  c.restore();
}
/** รูปเงาบนของข้างหลัง ลงช่อง (ox, oy) ขนาดครึ่งกรอบ · U = รูปเงานุ่มของท่าที่ไม่มีแผ่น (shapeEnd) · R = ทำเฉพาะส่วนนี้ของช่อง */
function behindInto(g, ox, oy, W, H, dx0, dy0, m, box, scene, D, pose, U, R) {
  const z = 2, rgb = shadeOf(D.S).rgb, [dx, dy] = dropOf(D), k = m.d, { x: rx, y: ry, w, h } = R || { x: 0, y: 0, w: Math.ceil(W / z), h: Math.ceil(H / z) }, qx = ox + rx, qy = oy + ry;
  if (scene.room) { g.save(); g.imageSmoothingQuality = 'high'; cell(g, qx, qy, w, h, () => { put(g, U.soft, ox + (dx * k + U.at.x) / z, oy + (dy * k + U.at.y) / z, U.at.w / z, U.at.h / z); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgb(${rgb.join()})`; g.fillRect(qx, qy, w, h); }); g.restore(); return; }
  g.save(); g.beginPath(); g.rect(qx, qy, w, h); g.clip();
  const x0 = Math.max(0, box.x0), x1 = Math.min(scene.strips[0].w, box.x1), au = bronzeOf(D.S);
  const stamp = (img) => { g.setTransform(m.a / z, 0, 0, k / z, (m.e - dx0) / z + ox, (m.f - dy0) / z + oy); if (x1 > x0) for (const s of scene.strips) g.drawImage(img(s), x0, 0, x1 - x0, s.tall, x0, s.base - s.tall, x1 - x0, s.tall); };
  stamp((s) => s.tint(rgb));
  g.globalCompositeOperation = 'source-in';
  if (pose) {
    const e = castSprite(pose.ground, rgb, 'behind');   // คนละช่องกับเงาบนพื้น (คนละสี — ช่องเดียวกัน = ย้อมใหม่ทุกเฟรม)
    g.setTransform(new DOMMatrix([1 / z, 0, 0, 1 / z, dx * k / z + ox, dy * k / z + oy]).multiply(pose.T)); g.drawImage(e.cv, e.x, e.y, e.w, e.h);
  } else {
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high'; put(g, U.soft, ox + (dx * k + U.at.x) / z, oy + (dy * k + U.at.y) / z, U.at.w / z, U.at.h / z);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgb(${rgb.join()})`; g.fillRect(qx, qy, w, h);
  }
  g.globalCompositeOperation = 'source-atop'; stamp((s) => s.gold(au));   // ตรงที่เป็นทอง = เงาทองแดง
  g.restore();
}

/** เงาทอดของตัว: ดวงหลัก + โคม (กลางคืน) · [เอียง, ยาว, สี, เข้ม, ช่อง] */
function castsOf(D, L, S, F, up, soft = 1) {   // soft = เงาบนพื้นเบาลงเท่าไร (ถนนในเมือง · ไม่มีแผ่นแสงพื้น F)
  const LV = lightFxLevel(), sh = shadeOf(S), g0 = [0, 0.74, 1, 1.2][LV] * (1 - 0.55 * up) * soft;
  if (L.casts) return L.casts.map(([kx, q, a, slot, sun]) => [kx, q, F ? F.cast : sh.rgb, a * g0 * (F ? 1 : slot === 'cast' ? sun * 0.4 : 0.7), slot, slot === 'cast' && !!F]).filter((v) => v[3] >= 0.02);
  const out = [F ? [D.kx, D.q, F.cast, 0.94 * (0.45 + 0.55 * D.clear) * (1 - 0.55 * up), 'cast'] : [D.kx, D.q, sh.rgb, sh.a * 1.12 * D.clear * g0, 'cast']];
  if (L.lamp && S.day < 0.7) out.push([Math.max(-1.3, Math.min(1.3, -L.lamp.ux / Math.max(0.3, -L.lamp.uy) * 0.45)), 0.3, [112, 72, 132], 0.34 * L.lamp.a * g0 * (F ? FLOOR.shade : 1), 'castLamp']);   // โคม: เงาอีกอันทอดออกจากโคม (จางกว่า)
  return out.filter((v) => v[3] >= 0.02);
}
const floorOf = (scene) => (scene.room ? scene.room.out.floor : floorLit);
const upOf = (at) => Math.max(0, Math.min(1, (at.floor - (at.feet ?? at.floor)) / 160));
/**
 * ท่าที่ไม่มีแผ่น (ใส่ชุด แมวพันธุ์อื่น): ภาพสะท้อน + เงาทอด + เงาบนของข้างหลัง ทำบนผืนเดียวแบ่งเป็นช่อง · U = จาก shapeEnd()
 */
function underSheet(U, O, W, H, q, dx0, dy0, m, box, at, scene, D, L, onFloor) {
  const k = m.d, S = D.S, Fy = k * at.floor + m.f, Ft = k * (at.feet ?? at.floor) + m.f, unit = at.tall || 85, F = onFloor && !at.surf?.pts?.length ? floorOf(scene) : null;
  const w2 = W / 2, h2 = H / 2, X = Math.ceil(w2) + 6, z = 1.5 / k, mirror = onFloor && scene.mirror, behind = castOn() && (scene.strips || scene.room) && U.soft;
  const ax = dx0 + U.at.x, ay = dy0 + U.at.y, aw = U.at.w, ah = U.at.h;
  const bm = U.far, sx0 = Math.max(0, q.x - bm), sy0 = Math.max(0, q.y - bm), sx1 = Math.min(W, q.x + q.w + bm), sy1 = Math.min(H, q.y + q.h + bm);   // รูปเงานุ่มฟุ้งเลยเนื้อภาพได้ไม่เกิน bm
  // เงาทอด: พับรูปเงาสามระดับรอบเท้า ลงช่องเล็ก (1.5 พิกเซล/หน่วย)
  let fx = 0, tall = 0;
  const folds = (U.mask ? castsOf(D, L, S, F, upOf(at), scene.soft) : []).map(([kx, q, rgb, a, , sun = !!F]) => {
    const T = new DOMMatrix([1, 0, -kx, -q, kx * Ft, Ft * (1 + q) + (Fy - Ft)]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    const span = (l, t, r, b) => { x0 = 1e9; x1 = -1e9; y0 = 1e9; y1 = -1e9; for (const [px, py] of [[l, t], [r, t], [l, b], [r, b]]) { const v = T.transformPoint({ x: px, y: py }); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } };
    span(ax, ay, ax + aw, ay + ah); const gx = Math.floor(x0), gy = Math.floor(y0), low = F ? k * F.top + m.f : -1e9;   // จุดตั้งต้นของตารางพิกเซล (เงาไม่ขยับตามกรอบ)
    span(Math.max(ax, dx0 + sx0), Math.max(ay, dy0 + sy0), Math.min(ax + aw, dx0 + sx1), Math.min(ay + ah, dy0 + sy1));
    x0 = gx + Math.floor((x0 - gx) * z) / z; y0 = gy + Math.floor((Math.max(y0, low) - gy) * z) / z;
    const w = Math.ceil((x1 - x0) * z) + 1, h = Math.ceil((y1 - y0) * z) + 1;
    if (w < 2 || h < 2 || w > 1200 || h > 600) return null;
    const f = { T, rgb, a, sun, x0, y0, w, h, x: fx }; fx += w + 6; tall = Math.max(tall, h); return f;
  }).filter(Boolean);
  const top = Math.ceil(h2) + 6, up64 = (v) => Math.ceil(v / 64) * 64, { cv, g } = buf('under', up64(Math.max(X * 2, fx)), up64(top + tall)), out = { mirror: null, folds, behind: null };
  if (mirror) {   // ภาพสะท้อนบนหินขัด: จางลงเร็วจากเท้า
    const r = { x: q.x, y: Math.max(q.y, Math.floor((Ft - dy0 - unit * k * 0.58) / 2) * 2), w: q.w, h: 0 }; r.h = Math.max(1, q.y + q.h - r.y);   // เหนือขึ้นไป จางหมดแล้ว
    cell(g, r.x / 2, r.y / 2, r.w / 2, r.h / 2, () => {
      g.drawImage(O, r.x, r.y, r.w, r.h, r.x / 2, r.y / 2, r.w / 2, r.h / 2);
      const y0 = (Ft - dy0) / 2, gr = g.createLinearGradient(0, y0, 0, y0 - unit * k * 0.29); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.45, 'rgba(0,0,0,.58)'); gr.addColorStop(1, '#000');
      g.globalCompositeOperation = 'destination-out'; g.fillStyle = gr; g.fillRect(r.x / 2, r.y / 2, r.w / 2 + 1, r.h / 2 + 1);
    });
    out.mirror = { cv, x: r.x / 2, y: r.y / 2, w: r.w / 2, h: r.h / 2, at: r };
  }
  if (behind) {
    const [dx, dy] = dropOf(D), x = Math.max(0, Math.floor((sx0 + dx * k) / 2)), y = Math.max(0, Math.floor((sy0 + dy * k) / 2)), r = { x, y, w: Math.max(1, Math.min(Math.ceil(w2), Math.ceil((sx1 + dx * k) / 2)) - x), h: Math.max(1, Math.min(Math.ceil(h2), Math.ceil((sy1 + dy * k) / 2)) - y) };
    behindInto(g, X, 0, W, H, dx0, dy0, m, box, scene, D, null, U, r); out.behind = { cv, x: X + x, y, w: r.w, h: r.h, at: { x: x * 2, y: y * 2, w: r.w * 2, h: r.h * 2 } };
  }
  for (const f of folds) {
    const cut = F && f.sun ? Math.max(0, (k * F.top + m.f - f.y0) * z) : 0;   // เหนือขอบพื้นไม่มีเงา
    cell(g, f.x, top + cut, f.w, f.h - cut, () => {
      g.setTransform(new DOMMatrix([z, 0, 0, z, f.x - f.x0 * z, top - f.y0 * z]).multiply(f.T)); for (const l of U.mask) put(g, l, ax, ay, aw, ah);
      if (F && f.sun) { g.setTransform(m.a * z, 0, 0, k * z, (m.e - f.x0) * z + f.x, (m.f - f.y0) * z + top); g.globalCompositeOperation = 'destination-out'; g.drawImage(F.shut, 0, F.top); }   // เฉพาะตรงที่แดดยังส่องถึง
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = `rgb(${f.rgb.join()})`; g.fillRect(f.x, top, f.w, f.h);
    });
    f.cell = { cv, x: f.x, y: top, w: f.w, h: f.h }; f.z = z;
  }
  return out;
}

/** ภาพสะท้อน + เงาทอด + เงาสัมผัสใต้ตัว */
function floorUnder(c, dx0, dy0, W, H, m, at, scene, D, L, onFloor, pose, U) {
  const k = m.d, S = D.S, LV = lightFxLevel(), Fy = k * at.floor + m.f, Ft = k * (at.feet ?? at.floor) + m.f, fx = m.a * at.x + m.e;
  const up = upOf(at), sh = shadeOf(S), unit = at.tall || 85;   // tall = ตัวสูงกี่หน่วยฉาก
  // ท่าที่มีแผ่นแล้ว: เงา/ภาพสะท้อนอบไว้ต่อท่า → แปะด้วยตัวแปลงเดียวกับตัว (ไม่ต้องสร้างผืนทุกเฟรม)
  const F = onFloor && !at.surf?.pts?.length ? floorOf(scene) : null;   // พื้นหินที่ลงแดดแล้ว (ยืนบนของ = ไม่ใช้)
  const G = pose?.ground, onScreen = pose && new DOMMatrix([1, 0, 0, 1, dx0, dy0]).multiply(pose.T);
  // ท่าอื่น: U = ช่องที่ทำไว้แล้ว (underSheet)
  c.save();
  if (at.surf?.pts?.length) {   // ยืนบนของ: เงาอยู่แค่บนผิวชิ้นนั้น
    const P = at.surf.pts;
    c.beginPath(); c.moveTo(P[0][0], P[0][1] - 3); for (const [x, y] of P) c.lineTo(x, y - 3);
    for (let i = P.length - 1; i >= 0; i--) c.lineTo(P[i][0], P[i][1] + at.surf.depth); c.closePath(); c.clip();
  }
  // ── ภาพสะท้อนบนหินขัด: กลับหัวใต้เท้า จางลงเร็ว ──
  if (onFloor && scene.mirror && G?.mirror) {
    c.setTransform(new DOMMatrix([1, 0, 0, -1, 0, 2 * Fy + k]).multiply(onScreen)); c.globalAlpha = scene.mirror * (1 - 0.5 * up);
    c.drawImage(G.mirror, ...G.mbox);
  } else if (U?.mirror) {
    c.setTransform(1, 0, 0, -1, 0, Fy + (Fy + 1 * k)); c.globalAlpha = scene.mirror * (1 - 0.5 * up);
    const r = U.mirror.at; put(c, U.mirror, dx0 + r.x, dy0 + r.y, r.w, r.h);
  }
  if (U?.folds.length) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.imageSmoothingQuality = 'low';   // เงานุ่มอยู่แล้ว ขยายแบบธรรมดาพอ ('high' แพงกว่า 3 เท่า ภาพต่างกันไม่เห็น)
    for (const f of U.folds) { c.globalAlpha = Math.min(F ? 1 : 0.9, f.a); put(c, f.cell, f.x0, f.y0, f.w / f.z, f.h / f.z); }
  }
  if (castOn() && G) {
    // เงาหนึ่งดวงแสง: พับรอบเท้า
    const cast = (kx, q, rgb, a, slot = 'cast', sun = !!F) => {
      if (a < 0.02) return;
      const T = [1, 0, -kx, -q, kx * Ft, Ft * (1 + q) + (Fy - Ft)], parts = [];
      { const e = castSprite(G, rgb, slot, slot === 'cast' ? F?.fringe : null); parts.push([e.cv, 0, 0, e.cv.width, e.cv.height, new DOMMatrix(T).multiply(onScreen), e.x, e.y, e.w, e.h]); }
      c.globalCompositeOperation = 'multiply'; c.globalAlpha = Math.min(F ? 1 : 0.9, a); c.imageSmoothingQuality = 'low';   // 'medium'/'high' = การ์ดจอทำภาพย่อใหม่ทุกเฟรม (คั่นกลางการวาดจอใหญ่ ช้ากว่า 4 เท่า) · เงานุ่มอยู่แล้ว ภาพต่างกันไม่เห็น
      if (!sun) { for (const [cv, sx, sy, sw, sh, X, x, y, w, h] of parts) { c.setTransform(X); c.drawImage(cv, sx, sy, sw, sh, x, y, w, h); } return; }
      // พื้นหินที่ลงแดดแล้ว: พับเงาลงผืนเล็ก (1.5 พิกเซล/หน่วย) → เหลือเฉพาะตรงที่แดดยังส่องถึง → แปะลงพื้นครั้งเดียว
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const [, , , , , X, x, y, w, h] of parts) for (const p of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { const v = X.transformPoint({ x: p[0], y: p[1] }); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const z = 1.5 / k; x0 = Math.floor(x0); y0 = Math.floor(Math.max(y0, k * F.top + m.f));
      const w = Math.ceil((x1 - x0) * z) + 1, h = Math.ceil((y1 - y0) * z) + 1;
      if (w < 2 || h < 2 || w > 1200 || h > 600) return;
      const Q = sheet(slot + 'Fold', w, h), g = Q.g, base = new DOMMatrix([z, 0, 0, z, -x0 * z, -y0 * z]);
      const cut = Math.max(0, (k * F.top + m.f - y0) * z);   // เหนือขอบพื้นไม่มีเงา
      g.save(); g.beginPath(); g.rect(0, cut, w, h - cut); g.clip();
      for (const [cv, sx, sy, sw, sh, X, x, y, pw, ph] of parts) { g.setTransform(base.multiply(X)); g.drawImage(cv, sx, sy, sw, sh, x, y, pw, ph); }
      g.setTransform(m.a * z, 0, 0, k * z, (m.e - x0) * z, (m.f - y0) * z); g.globalCompositeOperation = 'destination-out'; g.drawImage(F.shut, 0, F.top);
      g.restore();
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(Q.cv, 0, 0, w, h, x0, y0, w / z, h / z);
    };
    for (const v of castsOf(D, L, S, F, up, scene.soft)) cast(...v);
  }
  // ── เงาสัมผัส: แสงเข้าไม่ถึงใต้ตัว — เข้มแคบตรงเท้า + ฟุ้งกว้างใต้ลำตัว ──
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply';
  const pool = (rx, ry, a) => {
    if (a < 0.02) return;
    c.save(); c.translate(fx, Fy + 1.2 * k); c.scale(rx * k, ry * k);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1), col = (F ? F.pool || F.cast.map((v) => Math.round(v * 0.66)) : sh.rgb.map((v) => Math.round(v * 0.82))).join();
    g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(0.45, `rgba(${col},.55)`); g.addColorStop(1, `rgba(${col},0)`);
    c.globalAlpha = a; c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  };
  const s = unit / 85, g1 = [0, 0.8, 1, 1.1][LV] * (1 - up) ** 2 * (scene.soft || 1);
  pool(34 * s * (1 + up), 7.5 * s, 0.34 * g1);
  pool(23 * s, 3.4 * s, 0.4 * g1);
  c.restore();
}
