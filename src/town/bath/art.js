// src/town/bath/art.js — ภาพของหน้าอาบน้ำ (public/bath/*.webp · อบจาก tools/bath-art ด้วย tools/bake-bath-art.mjs)
// ตัวเลขทั้งหมดเป็น "หน่วยแบบ" ของภาพต้นฉบับ (ไฟล์จริงย่อ/ขยายได้ — วาดตามหน่วยนี้เสมอ)
// ผู้ใช้วางภาพของตัวเองทับชื่อเดิมได้ ขอแค่สัดส่วนเท่าเดิม
import { artUrl as feedUrl } from '../feed/art.js';
import { soapOf, scentOf } from '../../soaps.js';
import { grade } from '../care-light.js';

const BASE = `${import.meta.env?.BASE_URL || '/'}bath/`;

export const ART = {
  /** ห้อง: k = ไฟล์จริงย่อเท่าไร · win = มุมแผ่นฟ้าหน้าต่าง (win-*.webp) · moon = ดวงจันทร์ [x, y, รัศมี] · wx = กลางหน้าต่าง (แสงมาจากตรงนี้) */
  room: { w: 3000, h: 1250, k: 0.8, win: [1660, 80], moon: [2236, 380, 35], wx: 2090 },
  /** อ่าง: y = กลางปากอ่าง · rx/ry = วงรีปากด้านใน · bot = พื้นใต้ขา (อ่างเตี้ย) · ตรงกับ TUB ใน tools/bath-art/items.js */
  tub: { pad: 130, h: 420, y: 120, ry: 50, bot: 346, rx: [0, 250, 366, 488, 612, 732] },
  mat: { w: 460, h: 170, cx: 230, cy: 78 },
  cap: { w: 190, h: 110, by: 96 },
  /** ฝักบัว: กลางหน้าน้ำ · มุมหน้าฝักบัว (0 = หันลงตรง ๆ) · จุดต่อสาย */
  shower: { w: 380, h: 380, fx: 133.5, fy: 235.3, ang: 0.66, fr: 100, hx: 336, hy: 48 },
  mount: { w: 150, h: 170 },
  sponge: { w: 330, h: 230, cx: 165, cy: 118 },
  duck: { w: 190, h: 180, wl: 140 },
  foam: { w: 180, h: 160, cx: 90, cy: 82, r: 66 },
  bar: { w: 320, h: 240, cx: 160, cy: 122 },
  box: { w: 340, h: 250 }, lid: { w: 360, h: 190 }, bow: { w: 230, h: 150 }, band: { w: 60, h: 96 },
  /** ขวดปั๊ม: ปากขวด (mx,my) · หัวปั๊มเสียบที่ (px,py) ของภาพหัว · ปลายหัวฉีด (nx,ny) */
  liq: { w: 280, h: 380, mx: 140, my: 70 }, pump: { w: 250, h: 190, px: 150, py: 148, nx: 24, ny: 70 },
  hint: { w: 240, h: 222, tx: 120, ty: 112 },
};

/** ขวดปั๊มตอนบีบ (ผู้ใช้ 18 ธ.ค. 2026: ต้องเอียงเหมือนกำลังกดจริง): เอียงหัวฉีดลงหาหัวน้อง LEAN · ยิ่งกดยิ่งงุ้มและตัวขวดยุบตามแรง
 *  ตัววาดกับจุดที่เจลออกใช้ท่าเดียวกันจากตรงนี้ เจลจึงออกตรงปลายหัวฉีดเสมอ */
export const LEAN = -0.42;
export const pumpPose = (r, p) => ({ r: r - 0.1 * p, dy: 9 * p, kx: 1 + 0.03 * p, ky: 1 - 0.035 * p });
/** ปลายหัวฉีดห่างจากกลางขวดเท่าไร (หน่วยของภาพ ยังไม่คูณขนาด) */
export function pumpTip(r, p) {
  const O = pumpPose(r, p), Q = ART.pump, I = ART.liq, H = I.h / 2, x = (I.mx - I.w / 2 + Q.nx - Q.px) * O.kx, y = H - (H - (I.my - H + Q.ny - Q.py + p * 34)) * O.ky + O.dy, c = Math.cos(O.r), s = Math.sin(O.r);
  return { x: x * c - y * s, y: x * s + y * c };
}

/** รูน้ำบนหน้าฝักบัว [ตามยาวหน้า, ตามลึกหน้า] จากกลางหน้า — ตำแหน่งเดียวกับรูที่วาดไว้ในภาพ (tools/bath-art/items.js shower) · เรียงสลับให้น้ำออกกระจายทั่วหน้า */
export const HOLES = (() => { const q = [[84, 18], [60, 13]].flatMap(([r, n]) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r * 0.27]; })); return q.map((_, i) => q[(i * 12) % q.length]); })();

const CORE = ['caustics', 'shower', 'mount', 'sponge', 'duck', 'bubble', 'bow-top', 'bow-band', ...[0, 1, 2, 3, 4].flatMap((i) => [`mat-${i}`, `cap-${i}`]), ...[0, 1, 2, 3, 4, 5].map((i) => `foam-${i}`)];
export const artUrl = (name) => `${BASE}${name}.webp`;

const IMG = {}, WAIT = {};
function load(names) {
  return Promise.all(names.map((n) => (WAIT[n] ??= (async () => {
    const im = new Image(); im.src = n === 'hint' ? feedUrl('hint') : artUrl(n);
    try { await im.decode(); IMG[n] = im; } catch { delete WAIT[n]; }   // โหลดไม่ได้ = ข้ามชิ้นนั้น ไม่พังทั้งหน้า เปิดใหม่ค่อยลองอีก
  })())));
}
/** ของใช้ประจำหน้า + อ่างขนาดที่ต้องใช้ · สบู่แต่ละกลิ่นโหลดตอนเลือกเท่านั้น */
export const loadArt = () => load([...CORE, 'hint']);
export const loadTub = (n) => load(tubNames(n));
export const loadSoap = (id) => load(soapNames(id));
/** แสงของรอบนี้ (care-light.js) · null = ภาพเดิม */
let LIGHT = null, LIT = {};
let quota = 1;
/** เริ่มเฟรมใหม่: ภาพที่ยังไม่ได้ย้อมแสงทำได้เฟรมละไม่กี่ชิ้น (พรมทุกผืนตอนเพิ่งเปิดหน้า) */
export const tickArt = () => { quota = 1; };
export function setArtLight(L) { if ((L?.key || '') === (LIGHT?.key || '')) return; LIGHT = L?.a > 0 ? L : null; LIT = {}; for (const k in TINT) delete TINT[k]; }
/** ทิ้งภาพที่ย้อมแล้ว (ใช้ครั้งหน้าค่อยย้อมใหม่) */
export const dropLit = () => { LIT = {}; for (const k in TINT) delete TINT[k]; };
export const rawImg = (name) => IMG[name] || null;
export const loadRoom = (names) => load(names);
/** เส้นแสงขอบของแต่ละชิ้น (พิกเซลของไฟล์) · ไม่อยู่ในตาราง = ย้อมสีอย่างเดียว */
const RIM = { tub: 4, shower: 5, sponge: 6, bar: 5, liq: 5, pump: 4, lid: 5, box: 4, duck: 4, mount: 4, cap: 4, bow: 3 };
/** ชิ้นที่เครื่องมือ/อ่างรอบนี้ต้องใช้ ยังไม่ได้ย้อมแสง → ให้ index.js ทยอยทำตอนหน้าว่าง */
export const toolNames = () => ['shower', 'mount', 'duck', 'sponge', 'bubble'];
export const tubNames = (n) => [`tub-${n}-back`, `tub-${n}-front`];
export const soapNames = (id) => { const s = soapOf(id); return !s ? [] : s.kind === 'bar' ? [`bar-${s.scent}`, `box-${s.scent}-back`, `box-${s.scent}-front`, `lid-${s.scent}`, 'bow-top', 'bow-band'] : [`liq-${s.scent}`, 'pump']; };
const copy = (im) => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); return c; };
export function img(name) {
  const im = IMG[name]; if (!im) return null;
  if (!LIGHT || name === 'hint') return im;   // อุ้งเท้าสาธิต = ปุ่ม ไม่ย้อม
  if (!LIT[name] && name.startsWith('mat-') && quota-- <= 0) return im;
  return (LIT[name] ??= (() => { const fm = name.split('-')[0]; return grade(copy(im), LIGHT, { ux: 0.42, rim: RIM[fm] || 0, ends: /^tub.*front$/.test(name) ? ART.tub.pad + 96 : 0, k: fm === 'bubble' ? 0.4 : 1, out: document.createElement('canvas') }); })());
}

// ── ก้อนฟองสีอ่อน ๆ ตามสบู่ที่ใช้ (ผู้ใช้ 18 ธ.ค. 2026) — ยอดก้อนยังขาวฟู ไล่ลงเป็นสีกลิ่น · ทำครั้งเดียวต่อกลิ่น ──
const TINT = {};
/** วาดชุดฟองของกลิ่นนี้ · some = ทำเพิ่มแค่ก้อนเดียว (ทยอยทำล่วงหน้า) คืน true เมื่อครบ */
export function foamSet(scent, some = false) {
  const k = scent || 'plain', set = (TINT[k] ??= []);
  if (set.length === 6) return some || set;
  if (!rawImg('foam-5')) return null;
  const { w, h } = ART.foam, [lt, mid] = scent ? scentOf(scent).c : ['#DCE6FF', '#A9BFF0'], hex = (v) => Math.round(v * 255).toString(16).padStart(2, '0');
  const one = (i) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
    const wash = (op, col, a, b) => { const q = g.createLinearGradient(40, 10, 90, h - 14); q.addColorStop(0, col + hex(a)); q.addColorStop(0.6, col + hex((a + b) / 2 + 0.04)); q.addColorStop(1, col + hex(b)); g.globalCompositeOperation = op; g.fillStyle = q; g.fillRect(0, 0, w, h); };
    g.drawImage(rawImg(`foam-${i}`), 0, 0, w, h);
    wash('color', mid, 0.12, 0.46); wash('multiply', lt, 0.05, 0.33);   // เงาม่วงเดิม → เงาสีกลิ่น แล้วทาสีอ่อนทับ
    g.globalCompositeOperation = 'destination-in'; g.drawImage(rawImg(`foam-${i}`), 0, 0, w, h);
    return LIGHT ? grade(c, LIGHT, { ux: 0.42, rim: 4, k: 0.5, out: document.createElement('canvas') }) : c;   // ฟองรับแสงห้อง แต่ยังอ่านสีกลิ่นออก
  };
  do set.push(one(set.length)); while (!some && set.length < 6);
  return some ? set.length === 6 : set;
}

/** จุดเกาะฟองบนตัวน้อง [x, y, รัศมี] หน่วยจิบิจากเท้า — เว้นตา/จมูก/ปากไว้ · 6 จุดท้าย = ยอดฟองฟู ๆ ตอนถูด้วยฟองน้ำ */
export const FOAM = [
  [-98, -286, 33], [-56, -312, 37], [-8, -324, 41], [40, -316, 37], [86, -288, 33], [-26, -288, 31], [24, -286, 31],
  [-130, -238, 27], [132, -240, 27], [-136, -190, 25], [136, -192, 25], [-116, -146, 27], [116, -148, 27], [-74, -120, 27], [76, -120, 27], [0, -106, 26],
  [-66, -80, 33], [66, -80, 33], [-26, -64, 31], [28, -62, 31], [-86, -40, 31], [86, -40, 31], [0, -34, 34],
  [-34, -352, 39], [24, -356, 43], [-4, -394, 35], [-96, -330, 25], [96, -330, 25], [2, -428, 22],
];
export const FOAM_BASE = 23;
