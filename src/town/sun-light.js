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
export const RAY_RES = 1 / 3;   // ความละเอียดของชั้นลำแสง (พิกเซลต่อหน่วยฉาก · roof-air.js)
/**
 * แถบรูปทรงของทั้งชั้น · base = ระดับพื้นที่ของตั้งอยู่ · tall = สูงสุด · paint(g) วาดของทุกชิ้นด้วยพิกัดโลก
 *   tint(สี)  รูปทรงคมย้อมสี (ใช้เป็นหน้ากาก: เงาที่ตกบนของ)
 *   soft      ความทึบของเงา เบลอเพิ่มตามความสูงแบบเงาจริง (โคนคม → ปลายละลาย) ใช้พับลงพื้น
 *   veil(สี)  แบบนุ่มครึ่งความละเอียด (เงาฉากพาดตัวน้อง) · near ขอบนุ่มบาง ๆ (เงาบนราวข้างหลัง) · mask รูปทรงดำย่อ (บังลำแสง)
 *   gold(สี)  เฉพาะเนื้อทอง ย้อมสีเงาทองแดง
 * floor = false: ไม่ทอดเงาลงพื้น (ราวระเบียง — ผู้ใช้ 22 ธ.ค. "เอาแสงเงาที่สะท้อนรั้วออก ให้เป็นเงาดำจาง ๆ เหมือนอันเก่า")
 */
export class ShadowStrip {
  constructor(w, base, tall, paint, floor = true) { Object.assign(this, { w, base, tall, paint, floor, cv: null, sig: '', vsig: '' }); }
  build() {
    const { w, tall } = this, n = w * tall, raw = canvas(w, tall), g = raw.getContext('2d', { willReadFrequently: true });
    g.translate(0, tall - this.base); this.paint(g);
    // แสงฟุ้ง/กระจกโปร่งไม่ทอดเงา: เก็บเฉพาะเนื้อทึบ
    const D = g.getImageData(0, 0, w, tall), d = D.data, A = new Float32Array(n), au = new ImageData(w, tall), G = au.data;
    for (let q = 0, k = 3; q < n; q++, k += 4) {
      const a = d[k]; if (!a) continue;
      if (a > 90) G[k] = 255 * goldOf(d[k - 3], d[k - 2], d[k - 1]);
      const v = clamp01((a - 100) / 130); A[q] = v; d[k - 3] = d[k - 2] = d[k - 1] = 0; d[k] = v * 255;
    }
    // ผืนที่ใช้แปะทุกเฟรม = ผืนใหม่บนการ์ดจอ (ผืนที่อ่านพิกเซลกลับอยู่ฝั่งซีพียู แปะแต่ละครั้งต้องส่งภาพขึ้นใหม่)
    const put = (I) => { const e = canvas(w, tall).getContext('2d'); e.putImageData(I, 0, 0); return e; };
    this.g = put(D); this.cv = this.g.canvas; this.sig = ''; this.au = put(au); this.asig = '';
    raw.width = 0;
    this.mask = canvas(w * RAY_RES, tall * RAY_RES);
    const m = this.mask.getContext('2d'); m.imageSmoothingQuality = 'high'; m.drawImage(this.cv, 0, 0, this.mask.width, this.mask.height);
    this.near = canvas(w / 2, tall / 2);
    const e = this.near.getContext('2d'); e.imageSmoothingQuality = 'high';
    for (let i = 0; i < 12; i++) { const an = i * 2.4, r = 1.15 * Math.sqrt((i + 0.5) / 12); e.globalAlpha = 1 / (i + 1); e.globalCompositeOperation = i ? 'source-over' : 'copy'; e.drawImage(this.cv, Math.cos(an) * r, Math.sin(an) * r, w / 2, tall / 2); }
    if (!this.floor) return;
    // เบลอตามความสูง: ห่างจุดสัมผัสเท่าไหร่ ขอบเงายิ่งกว้าง (ดวงอาทิตย์ไม่ใช่จุดเล็ก) · เบลอกรอบ 2 รอบต่อแกนด้วยผลรวมสะสม
    //   รัศมีเท่ากันทั้งแถว → เศษพิกเซลคิดครั้งเดียวต่อแถว · แนวตั้งก็ไล่ทีละแถว (อ่านหน่วยความจำเรียงกัน)
    const R = (y) => { const v = tall - 1 - y; return 0.4 + v * 0.05 + v * v * 0.00016; }, pad = Math.ceil(R(0)) + 2;
    const B = new Float32Array(n), C = new Float32Array(n + w), row = new Float32Array(w + 2 * pad + 1), S = new Float64Array(w + 2 * pad + 2);
    for (let pass = 0; pass < 2; pass++) {
      for (let y = 0; y < tall; y++) {
        const o = y * w, r = R(y), hi = Math.floor(r) + 1, fh = r + 1 - hi, lo = Math.ceil(r), fl = lo - r, inv = 1 / (2 * r + 1);
        row.set(A.subarray(o, o + w), pad);
        for (let x = 0, e = w + 2 * pad; x < e; x++) S[x + 1] = S[x] + row[x];
        if (!S[w + 2 * pad]) { B.fill(0, o, o + w); continue; }
        for (let x = 0; x < w; x++) { const i = x + pad + hi, j = x + pad - lo; B[o + x] = (S[i] + fh * row[i] - S[j] - fl * row[j]) * inv; }
      }
      for (let q = 0; q < n; q++) C[q + w] = C[q] + B[q];
      for (let y = 0; y < tall; y++) {
        const r = R(y) * 0.8, y0 = Math.max(0, y - r), y1 = Math.min(tall, y + r + 1), i0 = Math.min(tall - 1, y0 | 0), i1 = Math.min(tall - 1, y1 | 0), f0 = y0 - i0, f1 = y1 - i1, inv = 1 / (2 * r + 1);
        for (let x = 0, o = y * w, a = i0 * w, b = i1 * w; x < w; x++, o++, a++, b++) A[o] = (C[b] + f1 * B[b] - C[a] - f0 * B[a]) * inv;
      }
    }
    this.soft = new Uint8Array(n);
    for (let y = 0; y < tall; y++) { const h = (tall - 1 - y) / tall, f = 255 * (1 - 0.5 * smooth(0.05, 1, h)); for (let x = 0; x < w; x++) this.soft[y * w + x] = f * clamp01(A[y * w + x]); }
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
 *   open ความสว่าง 0..1 (เงาน้องลงเฉพาะที่ยังมีแดด — ทับเงาเดิมแล้วไม่เข้มสองเท่า) · cast/fringe สีเงาของน้องให้ตรงกับเงาอื่น
 */
/** ความแรงของแสงเงาบนพื้น (ปรับที่นี่ที่เดียว ทั้งเงาของฉาก เงาน้อง และแดด): shade เงา · sun แดดสีทอง/ทางแสง · sheen ฟ้าสะท้อนใกล้ราว · foot เงาจางใต้แนวราว (หายใน 40 หน่วย) */
export const FLOOR = { shade: 0.28, sun: 0.38, sheen: 0.3, foot: 0.3 };
let floorLit = null, floorJob = null;
/** now = ให้เสร็จเลย (ตอนม่านปิด) · ปกติคิดเฟรมละนิด ระหว่างนั้นใช้แผ่นเดิมไปก่อน */
export function floorLight(strips, top, H, now = false) {
  const D = sunDir(), S = D.S, LV = lightFxLevel(), w = strips[0].w, h = Math.ceil(H - top) + 2;
  if (floorLit && floorLit.at === S && floorLit.LV === LV) return floorLit;
  const kx = Math.round(D.kx * 40) / 40, q = Math.round(D.q * 50) / 50, sig = [S.key, kx, q, LV, Math.round(D.clear * 12), w, h, Object.values(FLOOR)].join();
  if (floorLit?.sig === sig) { floorJob = null; floorLit.at = S; floorLit.LV = LV; return floorLit; }
  if (floorJob?.sig !== sig) floorJob = { sig, run: bakeFloorLight(strips, top, { kx, q, sig, w, h, S, LV, clear: D.clear }) };
  const end = performance.now() + (lightRush() ? 30 : 3);
  let r; do r = floorJob.run.next(); while (!r.done && (now || !floorLit || performance.now() < end));
  if (r.done) { floorLit = r.value; floorJob = null; }
  return floorLit;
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
  for (const s of on) if (!s.soft) s.build();
  const M = new ImageData(w, h), L = new ImageData(w, h), O = new ImageData(w, h);
  for (let y = 0; y < h; y++) {
    const far = y / h, open = 1 - 0.3 * far;   // แดดลอดราวเข้ามา ยิ่งไกลราวยิ่งอ่อน
    const foot = 1 - FLOOR.foot * (1 - smooth(3, 40, y));   // เงาจาง ๆ เรียบ ๆ ตามแนวโคนราว
    for (let x = 0; x < w; x++) {
      let light = foot;
      for (const s of on) {
        const u = (y + top - s.base) / q; if (u < 0 || u >= s.tall - 1) continue;
        const X = x - kx * u, Y = s.tall - 1 - u; if (X < 0 || X >= w - 1) continue;
        const xi = X | 0, yi = Y | 0, fx = X - xi, fy = Y - yi, o = yi * w + xi, A = s.soft, o2 = yi + 1 < s.tall ? o + w : o;
        light *= 1 - ((A[o] * (1 - fx) + A[o + 1] * fx) * (1 - fy) + (A[o2] * (1 - fx) + A[o2 + 1] * fx) * fy) / 255;
      }
      const a = 1 - light, k = (y * w + x) * 4, m = smooth(0, 0.42, a), n = smooth(0.26, 0.92, a);
      for (let i = 0; i < 3; i++) { const v = open3[i] + (edge[i] - open3[i]) * m; M.data[k + i] = v + (core[i] - v) * n; L.data[k + i] = sun[i]; }
      M.data[k + 3] = 255; O.data[k + 3] = 255 * smooth(0.08, 0.9, light);
      L.data[k + 3] = 255 * Math.min(1, glow * open * light * light);
    }
    if (y % 6 === 5) yield;
  }
  const put = (cv, D) => { (cv ||= canvas(w, h)).getContext('2d').putImageData(D, 0, 0); return cv; };
  return { sig, mul: put(floorLit?.mul, M), lit: put(floorLit?.lit, L), open: put(floorLit?.open, O), cast, fringe, w, h, top, S };
}

/** ของที่ตั้งหน้าราว ทอดเงาลงราวและเสาโคมข้างหลัง (อบทั้งชั้นเป็นภาพเดียว · ทำใหม่ตอนทิศแสงเปลี่ยน) */
const BK = 1.5;
let backCv = null, backSig = '';
export const dropOf = (D) => [Math.round(-D.ux * 13), Math.round(5 - D.uy * 7)];   // เงาเยื้องไปทางตรงข้ามแสง
export function drawBackShadows(c, [back, front], camX, vw) {
  const D = sunDir(), [dx, dy] = dropOf(D), rgb = shadeOf(D.S).rgb, au = bronzeOf(D.S), sig = [dx, dy, rgb, au].join(), top = back.base - back.tall;
  if (sig !== backSig) {
    if (!front.near) front.build();
    if (!back.cv) back.build();
    backCv ||= canvas(back.w * BK, back.tall * BK);
    const g = backCv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, backCv.width, backCv.height);
    g.setTransform(BK, 0, 0, BK, 0, -top * BK); back.paint(g);
    g.setTransform(BK, 0, 0, BK, 0, 0); g.globalCompositeOperation = 'source-in'; g.imageSmoothingQuality = 'high';
    g.drawImage(front.near, dx, front.base - front.tall - top + dy, front.w, front.tall);
    g.fillStyle = `rgb(${rgb.join()})`; g.fillRect(0, 0, back.w, back.tall);
    g.globalCompositeOperation = 'source-atop'; g.drawImage(back.gold(au), 0, 0);
    backSig = sig;
  }
  const x0 = Math.max(0, Math.floor(camX)), x1 = Math.min(back.w, Math.ceil(camX + vw));
  if (x1 <= x0) return;
  c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.5 * PROP.back * D.clear * [0, 0.72, 1, 1.18][lightFxLevel()];
  c.drawImage(backCv, x0 * BK, 0, (x1 - x0) * BK, back.tall * BK, x0, top, x1 - x0, back.tall);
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
  const lamp = lightSources(at.x, at.y, scene).find((s) => s.col === '255,196,120');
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
export function drawSunCat(c, box, draw, at, scene) {
  const m = c.getTransform(), k = m.d, D = sunDir(), S = D.S, LV = lightFxLevel();
  const dx0 = Math.floor(m.a * box.x0 + m.e), dy0 = Math.floor(k * box.y0 + m.f), W = Math.ceil(m.a * (box.x1 - box.x0)) + 2, H = Math.ceil(k * (box.y1 - box.y0)) + 2;
  if (W < 4 || H < 4) { draw(c); return; }
  const onFloor = at.floor != null && at.floor > scene.gy - 4;

  // ── เงาของฉากที่พาดมาถึงตัว: ของอยู่ข้างหลัง แสงมาจากข้างหลัง → เงาที่ความสูง y ของตัว = ของที่สูง y + ระยะห่าง/q ──
  const veil = [];   // เฉพาะของสูงตั้งพื้น (ซุ้ม ศาลา ประติมากรรม) — ราวเตี้ยพาดเป็นเส้นขวางพุง ดูเป็นรอย
  for (const s of (scene.strips || []).slice(1)) { const d = Math.max(3, (at.feet ?? at.floor ?? scene.gy) > scene.gy - 4 ? scene.gy - s.base : 2) / D.q; if (d < s.tall) veil.push([s, d]); }

  let { cv: O, g: og } = sheet('cat', W, H);
  const L = lightOn(at, scene, D, 0);
  og.setTransform(m.a, m.b, m.c, m.d, m.e - dx0, m.f - dy0);
  // ท่าที่ไม่มีแผ่นแสงเงา (ใส่ชุด แมวพันธุ์อื่น ช่วงเปลี่ยนท่า): แยกก้อนตัวกับก้อนหัว แล้วลงแสงจากรูปทรงตอนนั้น (shape-light.js)
  let B = null, U = null;
  const unit = k * (at.tall || 85) / 560, crop = cropOf(at, m, dx0, dy0, W, H, scene);
  CAT_LIGHT.L = L; CAT_LIGHT.body = CAT_LIGHT.head = false; CAT_LIGHT.pose = null; CAT_LIGHT.eyes = [];
  CAT_LIGHT.onHead = (g) => {
    if (B || g.canvas !== O) return;
    shapeAdd(B = shapeStart(W, H, crop, unit), O, true);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.restore();
  };
  try { draw(og); } finally { CAT_LIGHT.L = CAT_LIGHT.onHead = null; }
  const lit = CAT_LIGHT.body;
  const cast = castOn() ? { f: k * (at.feet ?? at.floor ?? at.y) + m.f - dy0, t: k * (at.tall || 85) } : null;
  let halo = null;
  if (!lit || !CAT_LIGHT.head) {
    const s = B || shapeStart(W, H, crop, unit);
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
    if (!U) { const s = shapeStart(W, H, crop, unit); shapeAdd(s, O, false); U = shapeEnd(s, L, cast); }
    under = underSheet(U, O, W, H, dx0, dy0, m, box, at, scene, D, L, onFloor);
  }
  if (at.floor != null) floorUnder(c, dx0, dy0, W, H, m, at, scene, D, L, onFloor, pose, under);
  if (castOn() && scene.strips) onBehind(c, W, H, dx0, dy0, m, box, scene, D, pose, under);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(O, 0, 0, W, H, dx0, dy0, W, H); c.restore();
  if (halo) shapeHalo(c, halo, dx0 + crop.x, dy0 + crop.y);
}

/** เงาตัวน้องตกบนของที่อยู่ข้างหลัง (พนักม้านั่ง ราว กระถาง) — เฉพาะตรงที่มีของจริง ไม่ลอยบนฟ้า */
function onBehind(c, W, H, dx0, dy0, m, box, scene, D, pose, under) {
  let B = under?.behind;
  if (pose) { const w = Math.ceil(W / 2), h = Math.ceil(H / 2), e = sheet('behind', w, h); behindInto(e.g, 0, 0, W, H, dx0, dy0, m, box, scene, D, pose); B = { cv: e.cv, x: 0, y: 0, w, h }; }
  if (!B) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.globalAlpha = 0.5 * PROP.back * D.clear * [0, 0.72, 1, 1.18][lightFxLevel()];
  put(c, B, dx0, dy0, W, H);
  c.restore();
}
/** รูปเงาบนของข้างหลัง ลงช่อง (ox, oy) ขนาดครึ่งกรอบ · U = รูปเงานุ่มของท่าที่ไม่มีแผ่น (shapeEnd) */
function behindInto(g, ox, oy, W, H, dx0, dy0, m, box, scene, D, pose, U) {
  const z = 2, w = Math.ceil(W / z), h = Math.ceil(H / z), rgb = shadeOf(D.S).rgb, [dx, dy] = dropOf(D), k = m.d;
  g.save(); g.beginPath(); g.rect(ox, oy, w, h); g.clip();
  const x0 = Math.max(0, box.x0), x1 = Math.min(scene.strips[0].w, box.x1), au = bronzeOf(D.S);
  const stamp = (img) => { g.setTransform(m.a / z, 0, 0, k / z, (m.e - dx0) / z + ox, (m.f - dy0) / z + oy); if (x1 > x0) for (const s of scene.strips) g.drawImage(img(s), x0, 0, x1 - x0, s.tall, x0, s.base - s.tall, x1 - x0, s.tall); };
  stamp((s) => s.tint(rgb));
  g.globalCompositeOperation = 'source-in';
  if (pose) {
    const e = castSprite(pose.ground, rgb, 'behind');   // คนละช่องกับเงาบนพื้น (คนละสี — ช่องเดียวกัน = ย้อมใหม่ทุกเฟรม)
    g.setTransform(new DOMMatrix([1 / z, 0, 0, 1 / z, dx * k / z, dy * k / z]).multiply(pose.T)); g.drawImage(e.cv, e.x, e.y, e.w, e.h);
  } else {
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high'; put(g, U.soft, ox + (dx * k + U.at.x) / z, oy + (dy * k + U.at.y) / z, U.at.w / z, U.at.h / z);
    g.fillStyle = `rgb(${rgb.join()})`; g.fillRect(ox, oy, w, h);
  }
  g.globalCompositeOperation = 'source-atop'; stamp((s) => s.gold(au));   // ตรงที่เป็นทอง = เงาทองแดง
  g.restore();
}

/** เงาทอดของตัว: ดวงหลัก + โคม (กลางคืน) · [เอียง, ยาว, สี, เข้ม, ช่อง] */
function castsOf(D, L, S, F, up) {
  const LV = lightFxLevel(), sh = shadeOf(S), g0 = [0, 0.74, 1, 1.2][LV] * (1 - 0.55 * up);
  const out = [F ? [D.kx, D.q, F.cast, 0.94 * (0.45 + 0.55 * D.clear) * (1 - 0.55 * up), 'cast'] : [D.kx, D.q, sh.rgb, sh.a * 1.12 * D.clear * g0, 'cast']];
  if (L.lamp && S.day < 0.7) out.push([Math.max(-1.3, Math.min(1.3, -L.lamp.ux / Math.max(0.3, -L.lamp.uy) * 0.45)), 0.3, [112, 72, 132], 0.34 * L.lamp.a * g0 * (F ? FLOOR.shade : 1), 'castLamp']);   // โคม: เงาอีกอันทอดออกจากโคม (จางกว่า)
  return out.filter((v) => v[3] >= 0.02);
}
const upOf = (at) => Math.max(0, Math.min(1, (at.floor - (at.feet ?? at.floor)) / 160));
/**
 * ท่าที่ไม่มีแผ่น (ใส่ชุด แมวพันธุ์อื่น): ภาพสะท้อน + เงาทอด + เงาบนของข้างหลัง ทำบนผืนเดียวแบ่งเป็นช่อง · U = จาก shapeEnd()
 */
function underSheet(U, O, W, H, dx0, dy0, m, box, at, scene, D, L, onFloor) {
  const k = m.d, S = D.S, Fy = k * at.floor + m.f, Ft = k * (at.feet ?? at.floor) + m.f, unit = at.tall || 85, F = onFloor && !at.surf?.pts?.length ? floorLit : null;
  const w2 = W / 2, h2 = H / 2, X = Math.ceil(w2) + 6, z = 1.5 / k, mirror = onFloor && scene.mirror, behind = castOn() && scene.strips && U.soft;
  const ax = dx0 + U.at.x, ay = dy0 + U.at.y, aw = U.at.w, ah = U.at.h;
  // เงาทอด: พับรูปเงาสามระดับรอบเท้า ลงช่องเล็ก (1.5 พิกเซล/หน่วย)
  let fx = 0, tall = 0;
  const folds = (U.mask ? castsOf(D, L, S, F, upOf(at)) : []).map(([kx, q, rgb, a]) => {
    const T = new DOMMatrix([1, 0, -kx, -q, kx * Ft, Ft * (1 + q) + (Fy - Ft)]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [px, py] of [[ax, ay], [ax + aw, ay], [ax, ay + ah], [ax + aw, ay + ah]]) { const v = T.transformPoint({ x: px, y: py }); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    x0 = Math.floor(x0); y0 = Math.floor(F ? Math.max(y0, k * F.top + m.f) : y0);
    const w = Math.ceil((x1 - x0) * z) + 1, h = Math.ceil((y1 - y0) * z) + 1;
    if (w < 2 || h < 2 || w > 1200 || h > 600) return null;
    const f = { T, rgb, a, x0, y0, w, h, x: fx }; fx += w + 6; tall = Math.max(tall, h); return f;
  }).filter(Boolean);
  const top = Math.ceil(h2) + 6, up64 = (v) => Math.ceil(v / 64) * 64, { cv, g } = buf('under', up64(Math.max(X * 2, fx)), up64(top + tall)), out = { mirror: null, folds, behind: null };
  if (mirror) {   // ภาพสะท้อนบนหินขัด: จางลงเร็วจากเท้า
    cell(g, 0, 0, w2, h2, () => {
      g.drawImage(O, 0, 0, W, H, 0, 0, w2, h2);
      const y0 = (Ft - dy0) / 2, gr = g.createLinearGradient(0, y0, 0, y0 - unit * k * 0.29); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.45, 'rgba(0,0,0,.42)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalCompositeOperation = 'destination-in'; g.fillStyle = gr; g.fillRect(0, 0, w2 + 1, h2 + 1);
    });
    out.mirror = { cv, x: 0, y: 0, w: w2, h: h2 };
  }
  if (behind) { behindInto(g, X, 0, W, H, dx0, dy0, m, box, scene, D, null, U); out.behind = { cv, x: X, y: 0, w: Math.ceil(w2), h: Math.ceil(h2) }; }
  for (const f of folds) {
    cell(g, f.x, top, f.w, f.h, () => {
      g.setTransform(new DOMMatrix([z, 0, 0, z, f.x - f.x0 * z, top - f.y0 * z]).multiply(f.T)); for (const l of U.mask) put(g, l, ax, ay, aw, ah);
      if (F) { g.setTransform(m.a * z, 0, 0, k * z, (m.e - f.x0) * z + f.x, (m.f - f.y0) * z + top); g.globalCompositeOperation = 'destination-in'; g.drawImage(F.open, 0, F.top); }   // เฉพาะตรงที่แดดยังส่องถึง
      g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${f.rgb.join()})`; g.fillRect(f.x, top, f.w, f.h);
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
  const F = onFloor && !at.surf?.pts?.length ? floorLit : null;   // พื้นหินที่ลงแดดแล้ว (ยืนบนของ = ไม่ใช้)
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
    c.drawImage(G.mirror, G.x, G.y, G.w, G.h);
  } else if (U?.mirror) {
    c.setTransform(1, 0, 0, -1, 0, Fy + (Fy + 1 * k)); c.globalAlpha = scene.mirror * (1 - 0.5 * up);
    put(c, U.mirror, dx0, dy0, W, H);
  }
  if (U?.folds.length) {
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply'; c.imageSmoothingQuality = 'high';
    for (const f of U.folds) { c.globalAlpha = Math.min(F ? 1 : 0.9, f.a); put(c, f.cell, f.x0, f.y0, f.w / f.z, f.h / f.z); }
  }
  if (castOn() && G) {
    // เงาหนึ่งดวงแสง: พับรอบเท้า
    const cast = (kx, q, rgb, a, slot = 'cast') => {
      if (a < 0.02) return;
      const T = [1, 0, -kx, -q, kx * Ft, Ft * (1 + q) + (Fy - Ft)], parts = [];
      { const e = castSprite(G, rgb, slot, slot === 'cast' ? F?.fringe : null); parts.push([e.cv, 0, 0, e.cv.width, e.cv.height, new DOMMatrix(T).multiply(onScreen), e.x, e.y, e.w, e.h]); }
      c.globalCompositeOperation = 'multiply'; c.globalAlpha = Math.min(F ? 1 : 0.9, a); c.imageSmoothingQuality = 'high';
      if (!F) { for (const [cv, sx, sy, sw, sh, X, x, y, w, h] of parts) { c.setTransform(X); c.drawImage(cv, sx, sy, sw, sh, x, y, w, h); } return; }
      // พื้นหินที่ลงแดดแล้ว: พับเงาลงผืนเล็ก (1.5 พิกเซล/หน่วย) → เหลือเฉพาะตรงที่แดดยังส่องถึง → แปะลงพื้นครั้งเดียว
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (const [, , , , , X, x, y, w, h] of parts) for (const p of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { const v = X.transformPoint({ x: p[0], y: p[1] }); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
      const z = 1.5 / k; x0 = Math.floor(x0); y0 = Math.floor(Math.max(y0, k * F.top + m.f));
      const w = Math.ceil((x1 - x0) * z) + 1, h = Math.ceil((y1 - y0) * z) + 1;
      if (w < 2 || h < 2 || w > 1200 || h > 600) return;
      const Q = sheet(slot + 'Fold', w, h), g = Q.g, base = new DOMMatrix([z, 0, 0, z, -x0 * z, -y0 * z]);
      g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
      for (const [cv, sx, sy, sw, sh, X, x, y, pw, ph] of parts) { g.setTransform(base.multiply(X)); g.drawImage(cv, sx, sy, sw, sh, x, y, pw, ph); }
      g.setTransform(m.a * z, 0, 0, k * z, (m.e - x0) * z, (m.f - y0) * z); g.globalCompositeOperation = 'destination-in'; g.drawImage(F.open, 0, F.top);
      g.restore();
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(Q.cv, 0, 0, w, h, x0, y0, w / z, h / z);
    };
    for (const v of castsOf(D, L, S, F, up)) cast(...v);
  }
  // ── เงาสัมผัส: แสงเข้าไม่ถึงใต้ตัว — เข้มแคบตรงเท้า + ฟุ้งกว้างใต้ลำตัว ──
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'multiply';
  const pool = (rx, ry, a) => {
    if (a < 0.02) return;
    c.save(); c.translate(fx, Fy + 1.2 * k); c.scale(rx * k, ry * k);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1), col = (F ? F.cast.map((v) => Math.round(v * 0.66)) : sh.rgb.map((v) => Math.round(v * 0.82))).join();
    g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(0.45, `rgba(${col},.55)`); g.addColorStop(1, `rgba(${col},0)`);
    c.globalAlpha = a; c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  };
  const s = unit / 85, g1 = [0, 0.8, 1, 1.1][LV] * (1 - up) ** 2;
  pool(34 * s * (1 + up), 7.5 * s, 0.34 * g1);
  pool(23 * s, 3.4 * s, 0.4 * g1);
  c.restore();
}
