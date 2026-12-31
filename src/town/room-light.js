// src/town/room-light.js
// ─────────────────────────────────────────────────────────────
// แสงในห้องปราสาทชั้น 1–2 (ผู้ใช้ 23 ธ.ค. 2026 "ทำของชั้น 1-2 ต่อ เหมือนชั้น 3 เลย รูปแบบแสงต่าง ๆ ที่เรานั่งปรับกันมา")
//   ในร่มไม่มีดวงอาทิตย์บนจอ: แดด/แสงจันทร์ลอดหน้าต่างเป็นลำเฉียงลงพื้น + โคมระย้าอุ่น ๆ + มุมไกลจมในสีม่วงนุ่ม
//   แสงชุดเดียวส่องทุกอย่าง: ผนัง พื้น ของ ตัวน้อง
//     แผนที่แสง (map)   สีแสงของทุกจุดในห้อง (มุมไกลจมในสีม่วง ใกล้แสงเห็นสีจริง) → คูณลงในภาพผนัง/พื้น/ของตอนอบ
//     พื้น (floor)      แดดรูปหน้าต่างบนพื้น + เงาสัมผัสใต้ของ อบรวมกับลายพื้น · ผนัง (wall) เงานุ่มหลังเสา/ของ อบรวมกับลายผนัง
//     ของ (prop)        ทิศ/สีแสง ณ จุดที่ของตั้ง ส่งให้ prop-light.js · ตัวน้อง (cat) ส่งให้ sun-light.js
//     ลำแสง (shaft)     รูปหน้าต่างลากเฉียงลงถึงพื้นตามทิศแดด ช่องลูกฟักเป็นริ้วเงาจาง ๆ + แสงฟุ้งรอบหน้าต่าง/โคม + ขอบจอเข้ม
//       ส่วนนี้ขยับทุกเฟรม: รวมกันในผืนจิ๋วเท่าที่กล้องเห็น (เจาะรูปตัวน้อง/ป้ายชื่อออก) แล้วแปะขึ้นจอสองครั้ง
//   ของที่ให้แสงเอง (โคม น้ำพุ ประกาย ป้ายชื่อ) วาดสดทับทีหลัง ไม่โดนหรี่ = สว่างเด่นในห้องมืด
// คิดครั้งเดียวต่อช่วงแสง ทำทีละนิดระหว่างเฟรม · เฟรมจริงเบาเท่าแสงแบบเดิม · ปิด (?sunlight=0 / แสงระดับ 0) = ภาพเดิมทุกพิกเซล
// ─────────────────────────────────────────────────────────────
import { sky } from './castle-sky.js';
import { lightFxLevel } from './light-fx.js';
import { sunLightOn } from './sun-light.js';
import { dirWeights } from '../render/cat-light.js';
import { boxBlur } from '../render/box-blur.js';
import { mayBuild } from './warm-gate.js';
import { lightRush, goldOf, drawLitProp, dropLitProps } from './prop-light.js';
import { rimOn } from './rim-light.js';
import { LABELS } from './label-spots.js';

/** เทียบก่อน/หลังเฉพาะชั้น 1–2: ?roomlight=0 = แสงแบบเดิม (ปุ่มเดิม/ใหม่ในแผงทดลองแสง และ ?sunlight=0 ปิดทุกชั้น · ?room= คือรหัสห้องส่วนตัว คนละเรื่อง) */
export const ROOMS = { on: (() => { try { return new URLSearchParams(location.search).get('roomlight') !== '0'; } catch { return true; } })() };
export const roomLightOn = () => ROOMS.on && sunLightOn();

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const mix = (S, d, k, n) => d.map((v, i) => v * S.day + k[i] * S.dusk + n[i] * S.night);
const at3 = (S, v) => v[0] * S.day + v[1] * S.dusk + v[2] * S.night;
const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };
const LVK = [0, 0.72, 1, 1.2];
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/**
 * ค่าที่จูนได้ทั้งหมด (ปรับที่นี่ที่เดียว) · ชุดสามค่า = [กลางวัน, แดดเย็น, กลางคืน]
 *   air    สีมุมไกลแสง (คูณกับภาพ) · win/lamp สีภาพตรงที่แสงถึง (เกือบขาว = เห็นสีจริงของฉาก) · winK/lampK แสงแผ่ไกลแค่ไหน
 *   winG/lampG แสงฟุ้งบวกเพิ่มใกล้หน้าต่าง/โคม [r, g, b, แรง]
 *   wall   เงานุ่มบนผนัง: shade แรงรวม · top ใต้คิ้วเพดาน · foot โคนผนัง · gild ลายทองบนผนังอุ่นไว้แค่ไหน
 *   cat    ตัวน้อง (ความหมายเดียวกับ CATLIT ใน sun-light.js): side/sideK แสงอีกดวง (กลางวัน/เย็น = โคม · กลางคืน = แสงจันทร์จากหน้าต่าง) · keep แผนที่แสงกดสีตัวน้อยลงแค่ไหน (0 = โดนเท่าฉาก) · keepG = แสงฟุ้ง/ลำแสงทับตัวน้อยลงแค่ไหน
 *          cast เงาแดดบนพื้น · soft เงานุ่มใต้แสงห้อง · back เงาบนผนัง/ของข้างหลัง · shine เงาสะท้อนบนพื้น
 *   prop   แสงบนตัวของ (ความหมายเดียวกับ propLight ใน sun-light.js): dark เงาตก · over สว่าง · tint ย้อมสีแสง · wash ฝั่งไกลแสงจม · gild เนื้อทองอุ่นไว้ (ไม่เป็นน้ำตาลเทาในมุมมืด)
 *   shaft  ความแรงลำแสง · patch แดดบนพื้น · pool/poolC แสงโคมบนพื้น แรง/สี · contact เงาใต้ของ · foot มืดนุ่มตามโคนผนัง · edge ขอบจอเข้ม
 */
export const ROOM = {
  air: [[240, 233, 251], [210, 172, 214], [160, 147, 230]],
  win: [[255, 253, 246], [255, 233, 210], [214, 222, 255]], winK: [0.95, 0.95, 0.62],
  lamp: [[255, 250, 244], [255, 240, 222], [255, 236, 220]], lampK: [0.35, 0.8, 1.05],
  winG: [[255, 244, 206, 0.24], [255, 150, 76, 0.38], [110, 140, 255, 0.26]], lampG: [[255, 214, 150, 0.14], [255, 140, 104, 0.46], [255, 132, 104, 0.6]],
  shaft: [0.5, 0.64, 0.42], patch: [0.5, 0.62, 0.36], pool: [0.24, 0.32, 0.42], poolC: [[255, 238, 200], [255, 226, 190], [255, 224, 192]],
  contact: 0.3, foot: 0.2, edge: [0.2, 0.3, 0.3],
  wall: { shade: [0.31, 0.42, 0.46], col: [[112, 76, 176], [124, 60, 140], [48, 38, 136]], top: 0.55, foot: 0.3, gild: [0.12, 0.3, 0.44] },
  cat: {
    glow: [0.95, 1, 1], fill: [0.12, 0.16, 0.2], dark: [0.4, 0.44, 0.46], ao: [0.26, 0.28, 0.3], halo: [0.35, 0.8, 0.6], air: [[250, 248, 252], [252, 248, 250], [246, 242, 251]],
    light: [[255, 246, 212], [255, 227, 142], [255, 230, 172]], mid: [[255, 208, 130], [255, 190, 88], [255, 202, 130]], sky: [[224, 226, 255], [255, 196, 214], [170, 178, 255]],
    side: [[255, 220, 160], [255, 214, 140], [238, 222, 255]], sideK: [0.3, 0.6, 0.66],
    keep: [0.3, 0.45, 0.6], keepG: [0.7, 0.7, 0.84], cast: [0.42, 0.5, 0.34], soft: [0.1, 0.12, 0.16], back: [0.4, 0.6, 0.9], shine: 0.2,
  },
  prop: { dark: [0.5, 0.6, 0.62], over: [0.4, 0.75, 0.62], tint: [0.12, 0.5, 0.36], wash: [0.16, 0.3, 0.34], gild: [0.2, 0.45, 0.9] },
  v: 0,
};

/** แดด/แสงจันทร์ที่ลอดหน้าต่าง: จุดบนหน้าต่างสูง u ตกพื้นที่ x + kx·u, พื้นลึก q·u (หน่วยจอ) */
let sunOf = null;
export function sunIn(S = sky()) {
  if (sunOf?.S === S) return sunOf;
  const dx = (S.sunU - 0.5) * 2, el = Math.sin(Math.PI * S.sunU), mx = (S.moonPos.x - 0.5) * 2, n = S.night;
  const sun = { kx: -dx * (0.3 + 0.8 * (1 - el)) - 0.24 * Math.tanh(dx * 7), q: 0.31 + 0.15 * (1 - el) }, moon = { kx: -mx * 0.95, q: 0.42 };
  const r = (v, s) => Math.round(v * s) / s;
  return (sunOf = {
    S, kx: r(sun.kx + (moon.kx - sun.kx) * n, 40), q: r(sun.q + (moon.q - sun.q) * n, 50),
    clear: 1 - 0.72 * Math.min(1, 4 * n * (1 - n)),   // ช่วงอาทิตย์ตก→จันทร์ขึ้น แสงกระจาย ลำแสงจางลงก่อนเปลี่ยนทิศ
    col: mix(S, [255, 244, 208], [255, 184, 104], [186, 204, 255]),
  });
}

/** รูปหน้าต่าง (กระจกเท่านั้น ไม่รวมลูกฟัก) ขนาด 1 พิกเซลต่อหน่วย เบลอนิด ๆ · คืน { w, h, a } */
function glassOf(win) {
  const { w, top, bot, bars, veil = 0 } = win, h = bot - top, cv = canvas(w, h), g = cv.getContext('2d', { willReadFrequently: true });
  g.beginPath(); g.moveTo(4, h - 3); g.lineTo(4, w / 2); g.arc(w / 2, w / 2, w / 2 - 4, Math.PI, 0); g.lineTo(w - 4, h - 3); g.closePath(); g.fill();
  g.globalCompositeOperation = 'destination-out';
  const y1 = w / 2 + 8; for (const y of [y1, (y1 + h) / 2 + 8 - top * 0]) g.fillRect(0, y - 3, w, 6);
  if (bars) g.fillRect(w / 2 - 3, 0, 6, h);
  if (veil) g.fillRect(0, 0, w, veil);   // ผ้าม่านบังช่วงบน
  const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h);
  for (let q = 0; q < a.length; q++) a[q] = d[q * 4 + 3] / 255;
  return { w, h, a };
}

const MAP = 1 / 4, UP = 96;     // แผนที่แสง: พิกเซลต่อหน่วยตอนคิด · เผื่อเหนือเพดาน (กล้องยกตอนกระโดด)
const SEE = 1 / 2;              // ตอนใช้: ขยายเนียน ๆ ครั้งเดียวตอนอบ แล้วบนจอขยายแบบเบาที่สุดได้โดยไม่เห็นรอยพิกเซล
const RAY = 1 / 3;              // ลำแสง: พิกเซลต่อหน่วย
const twice = (cv) => { const b = canvas(cv.width * 2, cv.height * 2), g = b.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, b.width, b.height); cv.width = 0; return b; };
/**
 * สีที่จะคูณกับภาพ (0..1) → ม่านสีวางทับธรรมดาที่ให้ผลเท่ากันบนสีกลาง ๆ ของฉาก (BASE) · คืน [r, g, b, ความทึบ]
 *   ใช้กับชั้นที่ทับทั้งจอทุกเฟรม (คูณจริงแพงกว่าราว 4 เท่า)
 */
const BASE = [0.84, 0.74, 0.88];
/** วงแสงของโคมตั้งพื้น: กลางวง → ขอบ */
const FALL = [[0, 1], [0.25, 0.86], [0.5, 0.5], [0.75, 0.16], [1, 0]], fall = (u) => { for (let i = 1; i < FALL.length; i++) if (u < FALL[i][0]) { const [p, v] = FALL[i - 1], [q, w] = FALL[i]; return v + (w - v) * (u - p) / (q - p); } return 0; };
const veil = (r, g, b, k = 1) => { const T = Math.min(r, g, b, 1), a = 1 - T; return a < 0.002 ? [0, 0, 0, 0] : [255 * k * BASE[0] * (r - T) / a, 255 * k * BASE[1] * (g - T) / a, 255 * k * BASE[2] * (b - T) / a, a]; };
const veilCss = (rgb, a, k = 1) => { const v = veil(...rgb.map((q) => q / 255), k); return `rgba(${v.slice(0, 3).map(Math.round)},${(v[3] * a).toFixed(3)})`; };

/**
 * ห้องหนึ่งชั้น · o = { id, w, H, base (ฐานผนัง), gy (เส้นเท้า), wins: [{ x, w, top, bot, bars, k, veil }], lamps: [{ x, y, r, k }], contacts: [[x, ครึ่งกว้าง]], strip (รูปทรงของในห้อง — ShadowStrip) }
 */
const rooms = new Map();
/** ทิศแสงบนตัวน้องมีสามแผ่น (ซ้าย · บน · ขวา) ผสมกันตามทิศจริง — เดินแล้วแสงไล่ต่อเนื่อง ไม่ต้องย้อมแผ่นใหม่ */
const KEYS = [{ ux: -0.8, uy: -0.6 }, { ux: 0, uy: -1 }, { ux: 0.8, uy: -0.6 }], ALL = KEYS.map((K) => dirWeights(K.ux, K.uy));
function keysOf(ux, uy) {
  const v = Math.max(-1, Math.min(1, Math.atan2(ux, Math.max(0.05, -uy)) / 0.93)), s = smooth(0.1, 0.9, Math.abs(v)), side = KEYS[v < 0 ? 0 : 2];
  return s < 0.04 ? [{ ...KEYS[1], w: 1 }] : s > 0.96 ? [{ ...side, w: 1 }] : [{ ...KEYS[1], w: 1 - s }, { ...side, w: s }];
}
/** เข้าฉากใหม่ (id): คืนหน่วยความจำภาพผนัง/พื้น/ของของห้องอื่น — แผนที่แสงเก็บไว้ กลับมาแล้วเร็ว */
export function leaveRooms(id) { for (const R of rooms.values()) if (R.id !== id) R.free(); }
/** ของหนึ่งชิ้นในห้อง id ('hall' | 'lounge') · คืน false = แสงแบบใหม่ปิดอยู่ ให้ผู้เรียกวาดแบบเดิม */
export function litIn(c, id, o) { if (!roomLightOn()) return false; rooms.get(id).lit(c, o); return true; }
export class Room {
  constructor(o) { Object.assign(this, o); this.jobs = {}; this.out = {}; this.now = false; this.quota = 2.5; this.redo = 1; this.lights = new Map(); rooms.set(this.id, this); }

  // ── งานอบทีละนิด: ระหว่างรอใช้ของเดิม ──
  bake(name, sig, run) {
    const o = this.out[name];
    if (o?.sig === sig) { this.jobs[name] = null; return o; }
    if (o && !this.now && this.quota <= 0) return o;   // เฟรมนี้คิดไปพอแล้ว (หลายที่เรียกงานเดียวกัน)
    let j = this.jobs[name];
    if (j?.sig !== sig) j = this.jobs[name] = { sig, run: run() };
    const t0 = performance.now(), end = t0 + this.quota;
    let r; do r = j.run.next(); while (!r.done && (this.now || !o || performance.now() < end));
    this.quota -= performance.now() - t0;
    if (r.done) { this.out[name] = { sig, ...r.value }; this.jobs[name] = null; }
    return this.out[name];
  }
  /**
   * คิดแสงของห้องไว้ก่อนเข้าทีละก้อน (generator · main.js เรียกตอนเดินเข้าใกล้) — หลังม่านปิดเหลือแค่อบภาพ
   *   ข้ามอย่างที่มีแล้ว · สภาพฟ้าเปลี่ยนขั้นไปก่อนเข้า = bake() คิดใหม่เองเหมือนเดิม
   */
  * ahead() {
    const S = sky(), D = sunIn(S), key = this.key, fill = function* (R, name, run) {
      if (R.out[name]?.sig === key) return;
      const j = run(); let r; while (!(r = j.next()).done) yield;
      R.out[name] = { sig: key, ...r.value };
    };
    if (!this.sil) yield* this.cutShapes();
    for (const [i, v] of this.wins.entries()) { v.glass ||= glassOf(v); yield; yield* fill(this, 'shaft' + i, () => this.bakeShaft(v, v.glass, S, D)); }
    yield* fill(this, 'map', () => this.bakeMap(S, D));
    yield* fill(this, 'floor', () => this.bakeFloor(S, D));
    yield* fill(this, 'wall', () => this.bakeWall(S));
  }
  free() { if (!this.bays && !this.segs) return; for (const e of [...this.bays || [], ...this.segs || []]) if (e) e.cv.width = 0; this.bays = this.segs = null; dropLitProps(this.id + ':'); }
  get key() { const S = sky(), D = sunIn(S); return [S.key, D.kx, D.q, Math.round(D.clear * 12), lightFxLevel(), ROOM.v].join(); }

  /** แสงจากหน้าต่าง/โคม ณ จุด (x, y) · reach = ไกลสุดกี่หน่วย (โคม: กี่เท่าของรัศมีโคม) : ทิศ (ux, uy) + แรง 0..1 — ถ่วงน้ำหนักทุกดวง จึงไล่ต่อเนื่องตอนเดินผ่าน */
  near(list, x, y, reach, first = 1) {   // first > 1 = ดวงที่ใกล้สุดเป็นหลัก (ตัวน้อง: แสงมาจากข้างเดียวชัด ๆ)
    let sx = 0, sy = 0, s = 0;
    for (const L of list) {
      const dx = L.x - x, dy = (L.y ?? (L.top + L.bot) / 2) - y, w = ((L.k ?? 1) * (1 - smooth(0.12, 1, Math.hypot(dx, dy * 0.5) / (L.r ? L.r * reach : reach)))) ** first;
      if (w <= 0) continue;
      const l = Math.hypot(dx, dy) || 1; sx += dx / l * w; sy += dy / l * w; s += w;
    }
    const l = Math.hypot(sx, sy) || 1;
    return { ux: sx / l, uy: sy / l, a: Math.min(1, s), k: s ? l / s : 0 };
  }

  /** แสงที่ตกบนของชิ้นหนึ่งซึ่งตั้งอยู่ที่ (x, y): ทิศรวมของหน้าต่าง + โคมที่อยู่ใกล้ · สีตามว่าใครแรงกว่า (prop-light.js) */
  propLight(x, y) {
    const M = this.map(), key = M.sig, id = Math.round(x) + ',' + Math.round(y), old = this.lights.get(id);
    if (old?.key === key) return old.L;
    const S = sky(), D = sunIn(S), w = this.near(this.wins, x, y, 640), l = this.near(this.lamps, x, y, 2.5), P = ROOM.prop, q = (v) => Math.round(v * 12) / 12;
    const sw = w.a * (S.day + 1.1 * S.dusk + 0.6 * S.night) * (0.35 + 0.65 * D.clear), sl = l.a * (0.16 * S.day + 0.55 * S.dusk + 0.95 * S.night), f = q(sl / (sw + sl + 1e-6)), a = q(Math.min(1, sw + sl));
    let ux = w.ux * w.k * sw + l.ux * l.k * sl, uy = w.uy * w.k * sw + l.uy * l.k * sl - 0.4; const n = Math.hypot(ux, uy); ux = q(ux / n); uy = q(uy / n);   // แสงกระจายจากเพดานเสมอ
    const by = (A, B) => A.map((v, i) => v + (B[i] - v) * f), power = 0.35 + 0.65 * a;
    const L = {
      S, ux, uy, sig: [S.key, ux, uy, f, a, M.sig].join(), map: M,   // map = แผนที่แสง คูณลงในภาพของชิ้นนั้นด้วย (prop-light.js)
      shade: mix(S, [150, 122, 200], [146, 88, 168], [92, 82, 178]), warm: mix(S, [214, 178, 214], [226, 150, 170], [160, 132, 208]),
      light: by(mix(S, [255, 246, 214], [255, 200, 124], [204, 216, 255]), mix(S, [255, 240, 208], [255, 206, 146], [255, 200, 140])),
      bronze: mix(S, [198, 140, 116], [186, 94, 84], [150, 98, 112]), amber: mix(S, [240, 196, 150], [240, 158, 112], [214, 156, 138]),
      dark: at3(S, P.dark), over: at3(S, P.over) * a, tint: at3(S, P.tint) * a, wash: at3(S, P.wash) * power, gild: [255, 236, 174, at3(S, P.gild)],
    };
    this.lights.set(id, { key, L });
    return L;
  }
  /** วาดของหนึ่งชิ้นที่ลงแสงแล้ว · o = แบบเดียวกับ drawLitProp + at: [x, y] จุดที่ตั้ง (พิกัดโลก) */
  lit(c, o) { drawLitProp(c, { ...o, once: true, now: this.now }, this.propLight(o.at[0], o.at[1])); }

  // ── ตัวน้อง ──
  /** สี/ความแรงตามเวลา (คิดครั้งเดียวต่อสภาพฟ้า) */
  tone() {
    const S = sky(), LV = lightFxLevel(), rim = rimOn() ? 1 : 0.45, sig = [LV, rim, ROOM.v].join();
    if (this.toned?.S === S && this.toned.sig === sig) return this.toned;
    const P = ROOM.cat, c = (v) => mix(S, ...v).map((q) => Math.round(q / 4) * 4), n = (v) => at3(S, v);
    return (this.toned = {
      S, sig, D: sunIn(S), K: [0, 0.66, 1, 1.25][LV], ao: n(P.ao), air: mix(S, ...P.air).map((v) => Math.round(v / 2) * 2), amb: c([[220, 160, 168], [206, 136, 146], [156, 128, 190]]),
      main: { shade: c([[222, 164, 190], [218, 142, 168], [172, 138, 200]]), warm: c([[255, 206, 174], [255, 188, 156], [240, 182, 178]]), light: c(P.light), mid: c(P.mid), sky: c(P.sky), glow: n(P.glow) * rim, fill: n(P.fill) * rim, dark: n(P.dark), halo: n(P.halo) * rim, all: ALL },
      side: { light: c(P.side), glow: 0.62 * rim }, sideK: n(P.sideK), cast: n(P.cast) * sunIn(S).clear, soft: n(P.soft), back: n(P.back), keep: n(P.keep),
    });
  }
  /**
   * แสงที่ตกบนตัว ณ จุดนี้: D ทิศ (รูปแบบเดียวกับ sunDir) · L รูปแบบของ cat-light.js
   *   ใกล้หน้าต่าง = แสงจากหน้าต่าง · ยืนในลำแสง = สว่างเต็มตัว แสงมาตามลำ · กลางคืน = โคมใกล้ตัว แสงจันทร์เป็นดวงรอง
   */
  cat(at) {
    const T = this.tone(), { S, D } = T, n = S.night, x = at.x, y = at.y, V = this.live?.(this.t || 0), lamps = V ? [...this.lamps, V] : this.lamps, w = this.near(this.wins, x, y, 640), l = this.near(lamps, x, y, 2.5), f = 0.35 + 0.65 * D.clear;
    const wd = this.near(this.wins, x, y, 1100, 2.4), ld = this.near(lamps, x, y, 5, 2.4);   // ทิศ: มองไกลกว่าแสงที่ถึงจริง — มุมมืดก็ยังมีด้านรับแสง
    const t = (this.gy - this.base) / D.q, u = this.base - y + (this.gy - this.base) + t;   // แดดเข้าทางหน้าต่างสูง u ถึงกลางตัวพอดี
    let beam = 0; for (const v of this.wins) if (!v.stain) beam = Math.max(beam, (v.k ?? 1) * smooth(v.w / 2 + 26, v.w / 2 - 22, Math.abs(x - v.x - D.kx * t)) * smooth(this.base - v.bot - 16, this.base - v.bot + 12, u) * smooth(this.base - v.top + 10, this.base - v.top - 20, u));
    beam = Math.min(1, beam) * D.clear;
    let glass = 0; for (const v of this.wins) glass = Math.max(glass, smooth(v.w / 2 + 24, v.w / 2 - 20, Math.abs(x - v.x)) * smooth(v.bot + 24, v.bot - 20, y) * smooth(v.top - 40, v.top, y));   // ลอยอยู่หน้ากระจก: ไม่มีเงาตกบนท้องฟ้า
    const sw = Math.min(1.2, w.a * f + 0.6 * beam), sl = l.a, win = sw * (1 - 0.4 * n), a = win * (1 - n) + sl * n, b = Math.hypot(D.kx, 1 + D.q);
    const wk = wd.k * (0.35 + 0.65 * w.a) * f, lk = ld.k * (0.35 + 0.65 * sl);
    let ux = 1.8 * ((wd.ux * wk * (1 - 0.7 * beam) - D.kx / b * beam) * (1 - n) + ld.ux * lk * n) + 0.12, uy = (wd.uy * wk * (1 - 0.7 * beam) - (1 + D.q) / b * beam) * (1 - n) + ld.uy * lk * n - 0.2; const q = Math.hypot(ux, uy); ux /= q; uy /= q;
    const main = { ...T.main, ux, uy, keys: keysOf(ux, uy), a: 0.62 + 0.38 * Math.min(1, a) }, o = n > 0.5 ? wd : ld;
    return {
      D: { ux, uy, kx: D.kx, q: D.q, clear: D.clear, S },
      L: { K: T.K, ao: T.ao, air: T.air, amb: T.amb, srcs: [main, { ...T.side, ux: o.ux, uy: o.uy, a: T.sideK * Math.min(1, sl * (1 - n) + win * 2 * n) }],
        // เงาบนพื้น: [เอียง, ยาว, เข้ม, ช่อง, เฉพาะในแดด] — แดดจากหน้าต่าง + เงานุ่มจาง ๆ ใต้แสงห้อง
        casts: [[D.kx, D.q, T.cast, 'cast', beam], [-ux * 0.55 + (D.kx + ux * 0.55) * beam, 0.24 + (D.q - 0.24) * beam, T.soft * (1 + 0.8 * beam), 'castLamp', 0]] },
      back: T.back * (1 - glass), keep: T.keep,
    };
  }
  /** แสงบนตัว (ไม่ผูกกับจุดที่ยืน) ไว้เตรียมแผ่นล่วงหน้า */
  catTone() { return this.cat({ x: this.w / 2, y: this.gy - 42 }).L; }
  /** อบทุกอย่างให้เสร็จระหว่างวาด f (ตอนม่านปิด) */
  whole(f) { this.now = true; try { f(); } finally { this.now = false; } }
  /** พื้นตรงนี้สะท้อนเงาแค่ไหน */
  shine(x) { return ROOM.cat.shine * (this.gloss ? this.gloss(x, this.gy + 12) : 1); }
  /**
   * ตัวน้องวาดแล้ว: จำรูปตัวไว้ลงผืนจิ๋ว — ตัวน้องได้ม่านสีของห้องแค่บางส่วน (keep) สีขนจึงไม่จม และแสงฟุ้ง/ลำแสงทับตัวบาง ๆ
   *   M ตัวแปลงของรูป → พิกเซลจอ, k พิกเซลต่อหน่วย · now = รูปอยู่บนผืนชั่วคราว ต้องลงทันที
   */
  keep(e, M, k, a, now) { (this.kept ||= []).push({ e, M, k, a }); this.cover({ e, M, k }); if (now) { this.ready(); this.punch(0, 0, true); } }
  punch(camX, camY, now = false) {
    const E = this.view, g = E?.g; if (!g || !(this.kept?.length || (!now && this.spots?.length))) return;
    if (!now) this.cover();
    const G = at3(sky(), ROOM.cat.keepG);
    for (const [dx, i] of [[0, 0], [E.w + 4, 1]]) this.cell(dx, () => {
      if (i) g.globalCompositeOperation = 'destination-out';
      for (const { e, M, k, a } of this.kept) { g.setTransform(new DOMMatrix([SEE / k, 0, 0, SEE / k, dx, 0]).multiply(M)); g.globalAlpha = i ? G : 1 - a; g.drawImage(e.cv, e.sx ?? 0, e.sy ?? 0, e.sw ?? e.cv.width, e.sh ?? e.cv.height, e.x, e.y, e.w, e.h); }
      if (now || !i) return;
      this.signsOut(g, dx);   // ป้ายชื่อ/ปุ่ม/ฟองแชต อ่านชัด
    });
    if (this.kept.length) E.cats = true;
    this.kept.length = 0;
  }
  /**
   * ผืนรูปป้าย (สองช่องเหมือนผืนจิ๋ว): ป้ายที่วาดก่อนตัวน้อง = อยู่หลังตัว → ลบรูปตัวออกจากป้าย
   *   ไม่งั้นช่องที่เว้นให้ป้ายเจาะทะลุตัวน้องที่ยืนบัง เห็นเป็นรอยป้ายบนหน้า เหมือนตัวโปร่งใส (ผู้ใช้ 31 ธ.ค. 2026 ที่ประตูบันได)
   */
  cover(cat) {
    const L = this.spots, [camX, camY, vw, H] = this.cam || []; if (!L?.length || !vw) return;
    const w = Math.ceil(vw * SEE) + 1, h = Math.ceil(H * SEE) + 1, B = this.tags || (this.tags = { cv: canvas(8, 8) }), X = w + 4;
    if (B.cv.width !== X + w || B.cv.height !== h) { B.cv.width = X + w; B.cv.height = h; }
    const g = B.g || (B.g = B.cv.getContext('2d')); if (!L.done) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, X + w, h); L.done = 0; }
    for (const dx of [0, X]) {
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(dx, 0, w, h); g.clip(); g.setTransform(SEE, 0, 0, SEE, dx - camX * SEE, camY * SEE); g.fillStyle = '#000';
      for (const [x, y, lw, lh, a] of L.slice(L.done)) { if (dx) { g.globalAlpha = 0.85 * a; g.fillRect(x + 2, y + 2, lw - 4, lh - 4); } else { g.globalAlpha = a; g.beginPath(); g.roundRect(x, y, lw, lh, Math.min(10, lh / 2)); g.fill(); } }
      if (cat) { const { e, M, k } = cat; g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.setTransform(new DOMMatrix([SEE / k, 0, 0, SEE / k, dx, 0]).multiply(M)); g.drawImage(e.cv, e.sx ?? 0, e.sy ?? 0, e.sw ?? e.cv.width, e.sh ?? e.cv.height, e.x, e.y, e.w, e.h); }
      g.restore();
    }
    L.done = L.length;
  }
  /** เจาะรูปป้ายออกจากช่องที่ dx ของผืนจิ๋ว */
  signsOut(g, dx) { if (!this.spots?.length) return; const { w, h } = this.view; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; g.drawImage(this.tags.cv, dx, 0, w, h, dx, 0, w, h); }
  /** วาดในช่องหนึ่งของผืนจิ๋ว (หน่วยฉาก มุมซ้ายบน = มุมจอ) */
  cell(x, f) { const { g, w, h } = this.view; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x, 0, w, h); g.clip(); g.setTransform(SEE, 0, 0, SEE, x, 0); f(g); g.restore(); }

  // ── ลำแสงของหน้าต่างหนึ่งบาน (ย้อมสีแล้ว) ──
  shaft(win, i) {
    const S = sky(), D = sunIn(S), g = win.glass || (win.glass = glassOf(win));
    return this.bake('shaft' + i, this.key, () => this.bakeShaft(win, g, S, D));
  }
  * bakeShaft(win, G, S, D) {
    const { kx, q } = D, B = this.base, u1 = B - win.top, reach = u1 * Math.abs(kx), pad = 14, x0 = -win.w / 2 - pad - (kx < 0 ? reach : 0), W = win.w + reach + 2 * pad;
    const y0 = win.top - pad, Hh = Math.min(this.H, B + q * u1 + pad) - y0, w = Math.ceil(W * RAY), h = Math.ceil(Hh * RAY), a = new Float32Array(w * h), step = 5, tall = win.bot - win.top;
    for (let y = 0; y < h; y++) {
      const Y = y0 + (y + 0.5) / RAY, t0 = Y > B ? (Y - B) / q : 0;
      for (let x = 0; x < w; x++) {
        const X = x0 + (x + 0.5) / RAY; let s = 0;
        for (let t = t0; t < u1; t += step) {
          const wx = X - kx * t + win.w / 2, wy = Y - (1 + q) * t - win.top; if (wy < 0) break;
          if (wx < 0 || wx >= win.w || wy >= tall) continue;
          s += G.a[(wy | 0) * G.w + (wx | 0)] * step * Math.exp(-t / 260) * smooth(-6, 74, t);   // ชิดกระจกยังใส เห็นฟ้าเต็มสี
        }
        a[y * w + x] = s / (tall / (1 + q));
      }
      if (y % 8 === 7) yield;
    }
    boxBlur(a, w, h, 2);
    yield;
    // ริ้วแสงขนานลำ (ไอแดด): สองแบบ สลับจางเข้า-ออกช้า ๆ = ลำแสงมีชีวิต
    const K = LVK[lightFxLevel()] * at3(S, ROOM.shaft) * D.clear * (win.k ?? 1), len = Math.hypot(kx, 1 + q), put = (ph) => {
      const cv = canvas(w, h), g = cv.getContext('2d'), I = g.createImageData(w, h), d = I.data;
      for (let y = 0, k = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4, p++) {
        const c = ((x / RAY) * (1 + q) - (y / RAY) * kx) / len, n = 0.5 + 0.28 * Math.sin(c / 9 + ph * 2.1) + 0.22 * Math.sin(c / 4.1 + ph * 5 + 1.3);
        d[k] = D.col[0]; d[k + 1] = D.col[1]; d[k + 2] = D.col[2]; d[k + 3] = 255 * clamp01(a[p] * (0.62 + 0.5 * n) * K);
      }
      g.putImageData(I, 0, 0); return cv;
    };
    const A = put(0); yield; const Bv = put(1);
    return { a, w, h, x: x0, y: y0, W: w / RAY, H: h / RAY, A, B: Bv };
  }

  // ── แผนที่แสงทั้งชั้น ── mul = สีคูณ (พื้น/ของ) · wall = แบบเดียวกันแต่กระจกหน้าต่างไม่โดนหรี่ · data = ไบต์สี (ของแต่ละชิ้นเอาไปคูณเอง) · veil = ม่านสีบนตัวน้อง · glow = แสงฟุ้ง
  map() { const S = sky(); return this.bake('map', this.key, () => this.bakeMap(S, sunIn(S))); }
  * bakeMap(S, D) {
    const w = Math.ceil(this.w * MAP), h = Math.ceil((this.H + UP) * MAP), n = w * h, k = LVK[lightFxLevel()], P = ROOM;
    const air = mix(S, ...P.air), wc = mix(S, ...P.win), lc = mix(S, ...P.lamp), wg = mix(S, ...P.winG), lg = mix(S, ...P.lampG), wk = at3(S, P.winK) * (0.4 + 0.6 * D.clear), lk = at3(S, P.lampK), dim = 1 - 0.45 * S.day;
    // แสงฟุ้งเป็นไล่สีกว้าง ๆ: คิดหยาบ 8 หน่วยต่อจุด แล้วเกลี่ยลงแผนที่ (ลำแสงใส่ทีหลังที่ความละเอียดเต็ม)
    const Lw = new Float32Array(n), Ll = new Float32Array(n), dk = new Float32Array(n).fill(1), w2 = Math.ceil(w / 2) + 1, h2 = Math.ceil(h / 2) + 1, aw = new Float32Array(w2 * h2), al = new Float32Array(w2 * h2);
    for (let y = 0; y < h2; y++) {
      const Y = 2 * y / MAP - UP;
      for (let x = 0; x < w2; x++) {
        const X = 2 * x / MAP, q = y * w2 + x;
        let a = 0;
        for (const v of this.wins) {   // แสงฟุ้งรอบหน้าต่าง: กว้างตามแนวนอน พื้นได้มากกว่าผนังสูง
          const dx = Math.max(0, Math.abs(X - v.x) - v.w * 0.35), my = (v.top + v.bot) / 2, dy = Y > my ? (Y - my) * 0.62 : (my - Y) * 1.15;
          a += (v.k ?? 1) * (0.78 * Math.exp(-((dx / 175) ** 2 + (dy / 190) ** 2)) + 0.34 * Math.exp(-Math.hypot(dx / 420, dy / 400)));
        }
        aw[q] = 1 - Math.exp(-a * wk * 1.25);
        a = 0;
        for (const v of this.lamps) {   // โคม: วงบนผนัง + วงรีบนพื้นใต้โคม
          const dx = X - v.x, dy = Y - v.y;
          a += (v.k ?? 1) * (Math.exp(-((dx / (v.r * 0.82)) ** 2 + (dy / (v.r * (dy > 0 ? 0.95 : 0.6))) ** 2)) + 0.5 * (v.floor ?? 1) * Math.exp(-((dx / (v.r * 1.05)) ** 2 + ((Y - this.gy - 26) / 52) ** 2)));
        }
        al[q] = 1 - Math.exp(-a * lk * 1.15);
      }
      if (y % 6 === 5) yield;
    }
    for (let y = 0; y < h; y++) {
      const v = (y + 0.5) / 2, j = v | 0, fy = v - j, Y = (y + 0.5) / MAP - UP, d = 1 - dim * (0.13 * (1 - smooth(-20, 96, Y)) + 0.1 * smooth(this.gy + 34, this.H + 14, Y));   // ใกล้เพดานกับขอบล่างจมลงนิด
      for (let x = 0; x < w; x++) {
        const u = (x + 0.5) / 2, i = u | 0, fx = u - i, a = j * w2 + i, b = a + w2, q = y * w + x, z = (A) => { const p = A[a] + (A[a + 1] - A[a]) * fx; return p + (A[b] + (A[b + 1] - A[b]) * fx - p) * fy; };
        Lw[q] = z(aw); Ll[q] = z(al); dk[q] = d;
      }
    }
    yield;
    // ลำแสงสว่างในอากาศ: จุดที่ลำแสงพาดได้สีแสงเต็ม
    for (const [i, v] of this.wins.entries()) {
      const B = this.shaft(v, i); if (!B) continue;
      for (let y = 0; y < B.h; y++) { const my = Math.floor((B.y + (y + 0.5) / RAY + UP) * MAP); if (my < 0 || my >= h) continue; for (let x = 0; x < B.w; x++) { const mx = Math.floor((v.x + B.x + (x + 0.5) / RAY) * MAP); if (mx < 0 || mx >= w) continue; const q = my * w + mx; Lw[q] = Math.max(Lw[q], Lw[q] + (1 - Lw[q]) * clamp01(B.a[y * B.w + x] * 1.1 * wk)); } }
      yield;
    }
    boxBlur(Lw, w, h, 2);
    const V = this.live?.(0), vk = V ? 0.95 * Math.min(1, lk) * Math.min(1, k) : 0, off = [1, 1, 1];   // โคมที่เปิด/ปิดได้: อบแบบเปิดไว้ · off = ปิดแล้วตรงกลางวงเหลือกี่ส่วน (look วางม่านทับ)
    const I = new ImageData(w, h), d = I.data, J = new ImageData(w, h), e = J.data, N = new ImageData(w, h), f = N.data, m = [0, 0, 0], glassy = this.wins.filter((v) => v.stain);   // glassy = กระจกสีบนตัวของ (ประตู) เรืองเองเหมือนหน้าต่าง
    for (let q = 0, z = 0; q < n; q++, z += 4) {
      const gw = wg[3] * Lw[q] ** 2.2 * k, gl = lg[3] * Ll[q] ** 1.8 * k, x = q % w, y = (q - x) / w, on = vk ? vk * fall(Math.hypot((x + 0.5) / MAP - V.x, (y + 0.5) / MAP - UP - V.y) / (V.r * 1.5)) : 0;
      for (let i = 0; i < 3; i++) {
        const base = 255 - (255 - air[i] * dk[q]) * Math.min(1.25, k), v = base + (wc[i] - base) * Lw[q]; let u = Math.min(255, v + (lc[i] - v) * Ll[q]);
        if (on > 0.01) { const lit = u + Math.max(0, lc[i] - u) * on; if (on > vk * 0.97) off[i] = u / lit; u = lit; }
        d[z + i] = u; m[i] = u / 255; e[z + i] = Math.min(255, wg[i] * gw + lg[i] * gl);
      }
      if (glassy.length) { const X = (x + 0.5) / MAP, Y = (y + 0.5) / MAP - UP; for (const g of glassy) { const r = g.w / 2, D = Y < g.top + r ? Math.hypot(X - g.x, Y - g.top - r) - r : Math.max(Math.abs(X - g.x) - r, Y - g.bot), s = 0.8 * smooth(3, -5, D); if (s > 0) for (let i = 0; i < 3; i++) { d[z + i] += (255 - d[z + i]) * s; m[i] = d[z + i] / 255; } } }
      const v = veil(m[0], m[1], m[2]); f[z] = v[0]; f[z + 1] = v[1]; f[z + 2] = v[2]; f[z + 3] = 255 * v[3]; d[z + 3] = e[z + 3] = 255;
      if (q % (w * 24) === 0) yield;
    }
    const put = (D) => { const cv = canvas(w, h); cv.getContext('2d').putImageData(D, 0, 0); return cv; }, wall = put(I), g = wall.getContext('2d');
    g.setTransform(MAP, 0, 0, MAP, 0, UP * MAP); g.fillStyle = '#FFF'; g.globalAlpha = 0.85;   // กระจกเป็นตัวให้แสงเอง
    for (const v of this.wins) this.pane(g, v);
    return { mul: put(I), wall, veil: put(N), glow: twice(put(J)), data: d, w, h, k: MAP, up: UP, off, S };
  }
  /** วางแผนที่แสงคูณทับภาพที่กำลังอบ (g = พิกัดโลก) */
  shadeBy(g, img) { g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, -UP, img.width / MAP, img.height / MAP); g.globalCompositeOperation = 'source-over'; }
  /** สีแสงของห้อง ณ จุดนี้ [r, g, b] 0..1 */
  toneAt(x, y) { const M = this.map(), q = (Math.max(0, Math.min(M.h - 1, (y + UP) * MAP | 0)) * M.w + Math.max(0, Math.min(M.w - 1, x * MAP | 0))) * 4; return [0, 1, 2].map((i) => M.data[q + i] / 255); }
  /** สีหมึกของลาย/ตัวหนังสือที่วาดสดทับของ: จมไปกับแสงของห้องเท่าของชิ้นนั้น · hex 6 หลัก */
  ink(hex, x, y) { const n = parseInt(hex.slice(1), 16), T = this.toneAt(x, y); return `rgb(${[n >> 16, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v * T[i]))})`; }
  /** ชิ้นเล็กที่ขยับเอง (ภาพ cv ลอยอยู่แถว x, y): ภาพเดียวกันที่โดนแสงของห้องแล้ว */
  dim(key, cv, x, y) {
    const M = this.map(), D = this.dims || (this.dims = new Map()), e = D.get(key); if (e?.sig === M.sig) return e.cv;
    const b = canvas(cv.width, cv.height), g = b.getContext('2d'); g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = veilCss(this.toneAt(x, y).map((v) => v * 255), 1); g.fillRect(0, 0, b.width, b.height);
    D.set(key, { sig: M.sig, cv: b }); return b;
  }

  // ── รูปทรงของทั้งชั้น (ครึ่งความละเอียด): ใช้บังแดดบนพื้น + เงานุ่มบนผนัง ──
  shapes() { if (!this.sil) for (const _ of this.cutShapes()); return this.sil; }
  * cutShapes() {
    const w = Math.ceil(this.w / 2), tall = 300, h = tall / 2, cv = canvas(w, h), g = cv.getContext('2d', { willReadFrequently: true }); g.soft = true;
    g.scale(0.5, 0.5); g.translate(0, tall - this.gy); this.paint?.(g);
    yield;
    const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h); for (let q = 0; q < a.length; q++) a[q] = clamp01((d[q * 4 + 3] - 70) / 150);
    // บนผนัง: รวมเสาด้วย (ลำ หัวเสา ฐาน)
    const b = a.slice(), box = (x0, y0, x1, y1) => { for (let y = Math.max(0, (y0 - this.gy + tall) >> 1); y < Math.min(h, (y1 - this.gy + tall) >> 1); y++) for (let x = Math.max(0, x0 >> 1); x < Math.min(w, x1 >> 1); x++) b[y * w + x] = 1; };
    for (const x of this.pillars || []) { box(x - 20, 0, x + 20, this.base); box(x - 27, 0, x + 27, 48); box(x - 28, this.base - 24, x + 28, this.base); }
    cv.width = 0;
    const o = { w, h, tall };
    for (const [k, A, r] of [['near', a, 2], ['far', a, 6], ['wall', b, 3], ['wide', b, 10]]) { yield; o[k] = boxBlur(A.slice(), w, h, r); }
    this.sil = o;
  }

  /** ลายทองบนผนังช่วงที่ i (คิดครั้งเดียว ไม่ขึ้นกับแสง · 1 พิกเซลต่อหน่วย): แสงม่วงคูณทองแล้วได้น้ำตาลเทา → ซ้อนสีอำพันเฉพาะเนื้อทอง */
  gildOf(i, span, art) {
    const G = this.gilds || (this.gilds = []); if (G[i]) return G[i];
    const cv = canvas(span, this.base), g = cv.getContext('2d', { willReadFrequently: true }); g.soft = true; g.save(); art(g, i); g.restore();
    const I = g.getImageData(0, 0, cv.width, cv.height), d = I.data;
    for (let q = 0; q < d.length; q += 4) { d[q + 3] *= goldOf(d[q], d[q + 1], d[q + 2]); d[q] = 255; d[q + 1] = 190; d[q + 2] = 74; }
    g.putImageData(I, 0, 0); g.translate(-i * span, 0); g.globalCompositeOperation = 'destination-out'; for (const v of this.wins) this.pane(g, v);   // วิวนอกหน้าต่างไม่เกี่ยว
    return (G[i] = cv);
  }
  /** ทาทั้งบานกระจก */
  pane(g, v) { const r = v.w / 2; g.beginPath(); g.moveTo(v.x - r, v.bot); g.lineTo(v.x - r, v.top + r); g.arc(v.x, v.top + r, r, Math.PI, 0); g.lineTo(v.x + r, v.bot); g.closePath(); g.fill(); }
  /** ผนัง: ลายผนัง art(g, i) + เงานุ่ม + แสงของห้อง อบเป็นภาพเดียวต่อช่วงเสา (กว้าง span) · แสงเปลี่ยน = ทำใหม่เฟรมละช่วง · เสาวาดทับทีหลัง */
  drawWall(c, camX, vw, span, n, art) {
    const M = this.map(), B = this.wall(), k = c.getTransform().a, sig = [M.sig, B.sig, k.toFixed(3)].join('|'), bays = this.bays || (this.bays = []);
    for (let i = Math.max(0, Math.floor((camX - 40) / span)); i <= Math.min(n - 1, Math.floor((camX + vw + 40) / span)); i++) {
      let e = bays[i];
      if (!e || (e.sig !== sig && this.redo-- > 0)) {
        if (!mayBuild()) continue;
        const cv = e?.cv || canvas(1, 1), g = cv.getContext('2d'); cv.width = Math.ceil(span * k); cv.height = Math.ceil(this.base * k);
        g.setTransform(k, 0, 0, k, 0, 0); g.save(); art(g, i); g.restore();
        let hole = null; if (this.wins.some((v) => !v.stain && v.x > i * span && v.x < (i + 1) * span)) { hole = canvas(cv.width, cv.height); hole.getContext('2d').drawImage(cv, 0, 0); }   // ช่องกระจกทะลุ (window-view.js): จำรูปช่องไว้ ลงแสงเสร็จแล้วเจาะคืน
        g.setTransform(k, 0, 0, k, -i * span * k, 0); g.imageSmoothingQuality = 'high'; g.drawImage(B.cv, 0, B.top, B.cv.width * 4, B.cv.height * 4); this.shadeBy(g, M.wall);
        g.globalCompositeOperation = 'overlay'; g.globalAlpha = at3(M.S, ROOM.wall.gild); g.drawImage(this.gildOf(i, span, art), i * span, 0, span, this.base); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        if (hole) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(hole, 0, 0); g.globalCompositeOperation = 'source-over'; hole.width = 0; }
        e = bays[i] = { cv, sig };
      }
      const w = e.cv.width / k, h = e.cv.height / k;   // ภาพอบปัดขนาดขึ้นเป็นพิกเซลเต็ม → แปะตามขนาดจริงของภาพ ไม่บีบ
      if (i < n - 1) c.drawImage(e.cv, Math.floor(span * k - 0.01) - 1, 0, 1, e.cv.height, (i + 1) * span - 1 / k, 0, 2 / k, h);   // ต่อขอบขวาเลยไปหนึ่งพิกเซล: รอยต่อช่วงเสาไม่เห็นเป็นเส้น
      c.drawImage(e.cv, i * span, 0, w, h);
    }
  }
  /** เหนือคิ้วเพดาน (เห็นตอนกระโดดสูง กล้องยก): สีพื้นที่จมในแสงของห้องต่อจากผนัง */
  above(c, camX, vw, col) {
    if (c.getTransform().f <= 0) return;
    const M = this.map(), h = UP * MAP, x = (camX - 10) * MAP, w = (vw + 20) * MAP;
    if (M.roof?.col !== col) { const cv = canvas(M.w, h), g = cv.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, M.w, h); g.globalCompositeOperation = 'multiply'; g.drawImage(M.mul, 0, 0); M.roof = { cv, col }; }
    c.drawImage(M.roof.cv, x, 0, w, 1, camX - 10, -400, vw + 20, 401 - UP); c.drawImage(M.roof.cv, x, 0, w, h, camX - 10, -UP, vw + 20, UP + 0.5);
  }

  // ── เงานุ่มบนผนัง (4 หน่วยต่อพิกเซล): เสา/ของที่ยื่นออกมาบังแสง · มืดนุ่มใต้คิ้วเพดานกับโคนผนัง ──
  wall() { const S = sky(); return this.bake('wall', this.key, () => this.bakeWall(S)); }
  * bakeWall(S) {
    const A = this.shapes(), top = 28, w = Math.ceil(this.w / 4), h = Math.ceil((this.base - top) / 4), P = ROOM.wall, k = Math.min(1.15, LVK[lightFxLevel()]) * at3(S, P.shade), rgb = mix(S, ...P.col), clear = sunIn(S).clear;
    yield;
    const cv = canvas(w, h), g = cv.getContext('2d'), I = g.createImageData(w, h), d = I.data;
    const at = (M, X, Y) => { const x = Math.max(0, Math.min(A.w - 1, X / 2)) | 0, y = Math.max(0, Math.min(A.h - 1, (Y - this.gy + A.tall) / 2)) | 0; return M[y * A.w + x]; };
    for (let x = 0; x < w; x++) {
      const X = (x + 0.5) * 4, a = this.near(this.wins, X, 190, 640), b = this.near(this.lamps, X, 190, 2.5), sa = a.a * (S.day + S.dusk + 0.6 * S.night) * (0.35 + 0.65 * clear), sb = b.a * (0.16 * S.day + 0.55 * S.dusk + 0.95 * S.night);
      const ux = (a.ux * a.k * sa + b.ux * b.k * sb) / (sa + sb + 0.25), f = 0.5 + 0.5 * Math.min(1, sa + sb);
      for (let y = 0; y < h; y++) {
        const Y = top + (y + 0.5) * 4, s = 1 - (1 - 0.5 * f * at(A.wall, X + ux * 13, Y - 9)) * (1 - 0.55 * f * at(A.wide, X + ux * 34, Y - 16));
        let v = 1 - (1 - s) * (1 - P.top * Math.exp(-Math.max(0, Y - 36) / 17)) * (1 - P.foot * Math.exp(-(this.base - Y) / 12));
        v *= smooth(29, 41, Y);   // ไล่เข้านุ่ม ๆ ที่คิ้วเพดาน (ไม่ตัดเป็นเส้น)
        for (const n of this.wins) { const r = n.w / 2 + 12, dx = Math.abs(X - n.x), cy = n.top - 12 + r, D = Y < cy ? Math.hypot(dx, Y - cy) - r : dx - r; if (Y < n.bot + 12) v *= smooth(-6, 6, D); }   // กระจก/กรอบหน้าต่างไม่โดน
        const q = (y * w + x) * 4; d[q] = rgb[0]; d[q + 1] = rgb[1]; d[q + 2] = rgb[2]; d[q + 3] = 255 * clamp01(v * k);
      }
      if (x % 60 === 59) yield;
    }
    g.putImageData(I, 0, 0);
    return { cv, top };
  }

  // ── แสงเงาบนพื้น (1 พิกเซลต่อหน่วย): mul คูณ = เงาสัมผัส + มืดนุ่มตามโคนผนัง · lit ซ้อนสว่าง = แดดรูปหน้าต่าง + แสงโคม + เงาสะท้อนหน้าต่าง · shut = ตรงไหนแดดไม่ถึง (เงาน้อง) ──
  floor() { const S = sky(); return this.bake('floor', this.key, () => this.bakeFloor(S, sunIn(S))); }
  * bakeFloor(S, { kx, q, clear, col }) {
    const w = this.w, top = this.base, h = Math.ceil(this.H - top) + 2, k = LVK[lightFxLevel()], P = ROOM, A = this.shapes(), old = this.out.floor;
    yield;
    const patch = at3(S, P.patch) * clear * k, pool = at3(S, P.pool) * k, shade = mix(S, [150, 116, 196], [150, 92, 156], [98, 84, 178]), sheen = mix(S, [236, 244, 255], [255, 196, 158], [168, 176, 255]), lamp = mix(S, ...P.poolC);
    const M = new ImageData(w, h), L = new ImageData(w, h), O = new ImageData(w, h), row = new Float32Array(w * 4);
    for (const v of this.wins) if (!v.soft) { const G = v.glass || (v.glass = glassOf(v)), pw = G.w + 48, ph = G.h + 48, pad = (r) => { const a = new Float32Array(pw * ph); for (let y = 0; y < G.h; y++) a.set(G.a.subarray(y * G.w, y * G.w + G.w), (y + 24) * pw + 24); return boxBlur(a, pw, ph, r); }; v.soft = { w: pw, h: ph, near: pad(3), far: pad(8) }; yield; }
    const tint = this.wins.map((v) => v.stain?.map((c) => { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map((q, i) => q * col[i] / 255); })), hue = new Float32Array(w * 3);
    const occ = (X, u) => {   // ของที่ตั้งหน้าหน้าต่างบังแดด
      const y = A.h - 1 - u / 2, x = X / 2; if (u < 0 || y < 0 || x < 0 || x >= A.w - 1) return 0;
      const o = (y | 0) * A.w + (x | 0), f = clamp01(u / 160); return A.near[o] * (1 - f) + A.far[o] * f;
    };
    for (let y = 0; y < h; y++) {
      const Y = y + top + 0.5, u = (Y - this.base) / q, ug = (Y - this.gy) / q, far = clamp01(y / h);
      row.fill(0); hue.fill(0);   // [แดด, โคม, สะท้อน, เงาสัมผัส] ต่อคอลัมน์
      for (const [vi, v] of this.wins.entries()) {
        const s = v.soft, wy = this.base - u - v.top + 24, X0 = Math.max(0, Math.floor(v.x - v.w / 2 + kx * u - 24)), X1 = Math.min(w, Math.ceil(v.x + v.w / 2 + kx * u + 24));
        if (wy >= 0 && wy < s.h) { const f = clamp01((u - 60) / 170), o = (wy | 0) * s.w; for (let x = X0; x < X1; x++) { const wx = (x - kx * u - v.x + v.w / 2 + 24) | 0; if (wx < 0 || wx >= s.w) continue;
          const a = (s.near[o + wx] * (1 - f) + s.far[o + wx] * f) * (v.stain ? 1 : v.k ?? 1); row[x * 4] += a;
          let c = col; if (v.stain) { const an = clamp01(Math.atan2(v.bot - v.top + 24 - wy, wx - 24 - v.w / 2) / Math.PI), p = (1 - an) * 7 - 0.5, i0 = Math.max(0, Math.min(6, Math.floor(p))), i1 = Math.min(6, i0 + 1), m = smooth(0.25, 0.75, p - i0); c = tint[vi][i0].map((q, i) => q + (tint[vi][i1][i] - q) * m); }
          for (let i = 0; i < 3; i++) hue[x * 3 + i] += c[i] * a; } }
        const rv = this.base - (Y - this.base) / 0.46 - v.top + 24;   // เงาสะท้อนหน้าต่างบนพื้นขัด (ย่อแนวตั้งแบบเดียวกับเงาสะท้อนของ)
        if (rv >= 0 && rv < s.h) { const o = (rv | 0) * s.w; for (let x = Math.max(0, v.x - v.w / 2 - 24 | 0), e = Math.min(w, v.x + v.w / 2 + 24); x < e; x++) row[x * 4 + 2] += s.far[o + ((x - v.x + v.w / 2 + 24) | 0)] * (1 - 0.6 * far); }
      }
      for (const v of this.lamps) { const f = (v.k ?? 1) * (v.floor ?? 1), z = v.r / 170; if (f) for (let x = Math.max(0, v.x - 190 * z | 0), e = Math.min(w, v.x + 190 * z); x < e; x++) {
        const dx = x - v.x; row[x * 4 + 1] += f * Math.exp(-((dx / (92 * z)) ** 2 + ((Y - this.gy - 26) / 36) ** 2)); row[x * 4 + 2] += 0.5 * f * Math.exp(-((dx / 20) ** 2)) * smooth(0, 14, y) * (1 - 0.7 * far);
      } }
      for (const [cx, cw] of this.contacts || []) for (let x = Math.max(0, cx - cw * 1.25 | 0), e = Math.min(w, cx + cw * 1.25); x < e; x++) {
        const n = smooth(1.22, 0.72, Math.abs(x - cx) / cw), dy = Y - this.gy; row[x * 4 + 3] = Math.max(row[x * 4 + 3], n * (dy < 0 ? smooth(-18, -2, dy) : Math.exp(-((dy / 12) ** 2))));
      }
      const foot = P.foot * (1 - smooth(2, 34, y));
      for (let x = 0; x < w; x++) {
        const z = (y * w + x) * 4, g = this.gloss ? this.gloss(x, Y) : 1, o = occ(x - kx * ug, ug), sun = row[x * 4] * (1 - 0.86 * o), c = 1 - (1 - row[x * 4 + 3] * P.contact * k) * (1 - foot * Math.min(1, k));
        for (let i = 0; i < 3; i++) M.data[z + i] = 255 - (255 - shade[i]) * c;
        M.data[z + 3] = 255;
        const a = patch * sun, b = pool * row[x * 4 + 1], r = 0.2 * g * Math.min(1.3, row[x * 4 + 2]) * k, s = a + b + r;
        if (s > 0.003) { for (let i = 0; i < 3; i++) L.data[z + i] = ((row[x * 4] > 0 ? hue[x * 3 + i] / row[x * 4] : 0) * a + lamp[i] * b + sheen[i] * r) / s; L.data[z + 3] = 255 * Math.min(1, s); }
        O.data[z + 3] = 255 * (1 - clamp01(sun));
      }
      if (y % 3 === 2) yield;
    }
    const put = (cv, D) => { (cv ||= canvas(w, h)).getContext('2d').putImageData(D, 0, 0); return cv; };
    return { mul: put(old?.mul, M), lit: put(old?.lit, L), shut: put(old?.shut, O), cast: shade.map(Math.round), fringe: shade.map((v) => Math.round(v + (255 - v) * 0.35)), pool: shade.map((v) => Math.round(v * 0.94)), w, h, top, S };
  }
  /** พื้น: ลายพื้น (art) + แสงเงา อบรวมเป็นภาพเดียวช่วงละ 400 · แสงเปลี่ยน = ทำใหม่เฟรมละช่วง */
  drawFloor(c, camX, vw, art) {
    const M = this.map(), F = this.floor(), k = c.getTransform().a, sig = [M.sig, F.sig, k.toFixed(3)].join('|'), SEG = 400, h = this.H - this.base + 2, segs = this.segs || (this.segs = []);
    for (let i = Math.max(0, Math.floor((camX - 20) / SEG)), n = Math.min(Math.ceil(this.w / SEG) - 1, Math.floor((camX + vw + 20) / SEG)); i <= n; i++) {
      let e = segs[i];
      if (!e || (e.sig !== sig && this.redo-- > 0)) {
        if (!mayBuild()) continue;
        const cv = e?.cv || canvas(1, 1), a = i * SEG, W = SEG + 4, g = cv.getContext('2d');
        cv.width = Math.ceil(W * k); cv.height = Math.ceil(h * k);
        g.setTransform(k, 0, 0, k, -a * k, -this.base * k); art(g, a, a + W);
        const cw = Math.min(W, this.w - a);
        g.globalCompositeOperation = 'multiply'; g.drawImage(F.mul, a, 0, cw, F.h, a, this.base, cw, F.h);
        g.globalCompositeOperation = 'overlay'; g.drawImage(F.lit, a, 0, cw, F.h, a, this.base, cw, F.h);
        this.shadeBy(g, M.mul);
        e = segs[i] = { cv, sig };
      }
      c.drawImage(e.cv, i * SEG, this.base, SEG + 4, h);
    }
  }

  /** ลำแสง (g = ผืนจิ๋ว ช่องแสงฟุ้ง · หน่วยฉาก) */
  shafts(g, camX, camY, vw, t) {
    g.globalCompositeOperation = 'screen';
    for (const [i, v] of this.wins.entries()) {
      const B = this.out['shaft' + i]; if (!B) continue;
      const x = v.x + B.x - camX; if (x > vw || x + B.W < 0) continue;
      const u = 0.5 + 0.5 * Math.sin(t * 0.007 + i * 1.9);
      g.globalAlpha = 0.35 + 0.65 * u; g.drawImage(B.A, x, B.y + camY, B.W, B.H);
      g.globalAlpha = 0.35 + 0.65 * (1 - u); g.drawImage(B.B, x, B.y + camY, B.W, B.H);
    }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  }
  /** ฝุ่นแสงลอยช้า ๆ ในลำแสง (สว่างเฉพาะตรงที่ลำแสงพาด) */
  motes(c, camX, camY, vw, t) {
    const k = Math.min(1, LVK[lightFxLevel()]) * (0.75 + 0.25 * sky().night);
    c.save(); c.fillStyle = '#FFFDF2';
    for (const [i, v] of this.wins.entries()) {
      const B = this.out['shaft' + i]; if (!B || v.x + B.x > camX + vw || v.x + B.x + B.W < camX) continue;
      for (let j = 0; j < 14; j++) {
        const r = hash(i * 17 + j * 3.7), p = (t * (0.0004 + 0.0005 * r) + hash(j * 5.3 + i)) % 1, q = hash(j * 9.1 + i * 2.3);
        const y = 0.24 + 0.7 * ((q + p * 0.4) % 1), x = 0.08 + 0.84 * ((r * 7 + p * 0.25) % 1) + 0.012 * Math.sin(t * 0.017 + j * 2), a = B.a[Math.min(B.h - 1, y * B.h | 0) * B.w + Math.min(B.w - 1, x * B.w | 0)] || 0;
        const o = Math.min(1, a * 2.1) * Math.sin(p * Math.PI) * (0.55 + 0.45 * Math.sin(t * 0.05 + j * 1.7)) * k; if (o < 0.05) continue;
        c.globalAlpha = o; c.beginPath(); c.arc(v.x + B.x + x * B.W - camX, B.y + y * B.H + camY, 0.7 + 0.9 * r, 0, 6.2832); c.fill();
      }
    }
    c.restore();
  }
  /** ท้ายฉาก ก่อนวาดตัวน้อง (พิกัดโลก): จำกล้องไว้ รอตัวน้อง/ป้ายมาบอกที่ให้เจาะ */
  behind(c, camX, vw, t) { const m = c.getTransform(); this.start(camX, m.f / m.d, vw, this.H, t); }
  start(camX, camY, vw, H, t) { this.cam = [camX, camY, vw, H]; this.todo = [camX, camY, vw, H, t]; this.frame = [camX, camY, vw]; this.t = t; this.kept = []; if (!LABELS.add) this.signs(); }
  /** เริ่มเฟรม: ตั้งงบงานอบ (คิดแสง quota มิลลิวินาที · อบภาพผนัง/พื้นใหม่ redo ช่วง) · ป้ายทุกใบที่วาดจากนี้แจ้งกรอบมา (label-spots.js) → แสงฟุ้งไม่ทับ อ่านชัด */
  signs() { this.quota = lightRush() ? 24 : 2.5; this.redo = this.now ? 99 : lightRush() ? 3 : 1; const spots = this.spots = []; LABELS.add = (x, y, lw, lh, a = 1) => spots.push([x, y, lw, lh, a]); }
  ready() { if (this.todo) { const q = this.todo; this.todo = null; this.look(...q); } }

  /** ผืนจิ๋วเท่าที่กล้องเห็น สองช่อง: ซ้าย = ม่านสีฝั่งมืด (บนตัวน้อง + ขอบจอเข้ม — ลงใน edge) · ขวา = แสงบวก (แสงฟุ้ง + ลำแสง) */
  look(camX, camY, vw, H, t) {
    const M = this.map(), w = Math.ceil(vw * SEE) + 1, h = Math.ceil(H * SEE) + 1, E = this.view || (this.view = { cv: canvas(8, 8) }), X = w + 4;
    if (E.w !== w || E.h !== h) { E.cv.width = X + w; E.cv.height = h; E.w = w; E.h = h; }
    const g = E.g = E.cv.getContext('2d'); g.imageSmoothingEnabled = true; g.clearRect(0, 0, X + w, h); E.cats = false;
    this.cell(X, () => {
      g.drawImage(M.glow, -camX, camY - UP, M.w / MAP, M.h / MAP);
      const L = this.lampNow(t); if (L?.a > 0.01) { const S = sky(), lg = mix(S, ...ROOM.lampG); g.globalCompositeOperation = 'lighter'; this.ball(g, L.V, camX, camY, L.V.r, (v) => `rgba(${lg.slice(0, 3).map(Math.round)},${(lg[3] * L.a * v).toFixed(3)})`); }
      this.shafts(g, camX, camY, vw, t);
    });
  }
  /** โคมที่เปิด/ปิดได้: a = แสงตอนนี้ · off = ปิดไปแล้วแค่ไหน */
  lampNow(t) { const V = this.live?.(t); if (!V) return null; const full = Math.min(1, at3(sky(), ROOM.lampK)) * Math.min(1, LVK[lightFxLevel()]); return { V, a: V.k * full, off: (1 - V.k) * full }; }
  ball(g, V, camX, camY, R, css) { g.save(); g.translate(V.x - camX, V.y + camY); g.scale(R, R); const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [p, v] of FALL) r.addColorStop(p, css(v)); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore(); }
  /** ช่องซ้าย (หลังลงรูปตัวน้องครบ): ม่านสีของห้องเฉพาะบนตัวน้อง + ปิดโคม = ห้องมืดลง + ขอบจอเข้ม */
  edge(camX, camY, vw, H, t) {
    const S = sky(), M = this.map(), E = this.view, g = E.g, L = this.lampNow(t), vc = mix(S, [178, 158, 214], [176, 124, 176], [128, 114, 190]), a = at3(S, ROOM.edge) * 2 * LVK[lightFxLevel()];
    this.cell(0, () => {
      if (E.cats) { g.globalCompositeOperation = 'source-in'; g.drawImage(M.veil, -camX, camY - UP, M.w / MAP, M.h / MAP); g.globalCompositeOperation = 'source-over'; }
      if (L?.off > 0.01) { this.ball(g, L.V, camX, camY, L.V.r * 1.5, (v) => veilCss(M.off.map((q) => q * 255), L.off * v, 0.7)); if (L.V.dark > 0.01) { g.fillStyle = veilCss([176, 166, 222], L.V.dark, 0.7); g.fillRect(0, 0, vw + 4, H + 4); } }
      g.translate(vw / 2, H * 0.52); g.scale(vw / 2, H / 2); const r = g.createRadialGradient(0, 0, 0.52, 0, 0, 1.28); r.addColorStop(0, veilCss(vc, 0, 0.66)); r.addColorStop(1, veilCss(vc, a, 0.66)); g.fillStyle = r; g.fillRect(-1.1, -1.2, 2.2, 2.4);
      this.signsOut(g, 0);   // ป้าย/ฟองแชต: ขอบจอเข้มไม่ทับ
    });
  }
  // ── ชั้นแสงทับทั้งภาพ (light-fx.js เรียก · พิกัดจอ หน่วยฉาก) ──
  fx(c, { camX, camY, vw, H, t }) {
    const F = this.frame;   // behind() อ่านกล้องกลับจากตัวแปลงของผืน ทศนิยมคลาดได้ → เทียบแบบมีระยะเผื่อ (เคยเทียบให้เท่ากันเป๊ะ: หลังกระโดด 3–12% ของเฟรมลืมรูปตัวน้อง แสงทับเต็มตัว = ตัวโปร่ง/กระพริบ · 31 ธ.ค. 2026)
    if (!F || Math.abs(F[0] - camX) > 0.01 || Math.abs(F[1] - camY) > 0.01 || Math.abs(F[2] - vw) > 0.01) this.start(camX, camY, vw, H, t);
    this.frame = LABELS.add = null; this.ready();
    const E = this.view; if (!E?.g) return;
    this.punch(camX, camY); this.edge(camX, camY, vw, H, t);
    const { w, h } = E;
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'low'; c.drawImage(E.cv, 0, 0, w, h, 0, 0, w / SEE, h / SEE);
    c.globalCompositeOperation = 'screen'; c.drawImage(E.cv, w + 4, 0, w, h, 0, 0, w / SEE, h / SEE);
    c.restore();
    this.motes(c, camX, camY, vw, t);
  }
}
