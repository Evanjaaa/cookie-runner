// src/town/feed/art.js — ภาพของหน้าให้อาหาร (public/feed/*.webp · อบจาก tools/feed-art ด้วย tools/bake-feed-art.mjs)
// ตัวเลขทั้งหมดเป็น "หน่วยแบบ" ของภาพต้นฉบับ (ไฟล์จริงย่อ/ขยายได้ — วาดตามหน่วยนี้เสมอ)
// ผู้ใช้วางภาพของตัวเองทับชื่อเดิมได้ ขอแค่สัดส่วนเท่าเดิม (ครัว = 4 ภาพ: kitchen ตอนปิดแสง + lit-day / lit-dusk / lit-night ตอนมีแสง)
// แสงตามเวลา (18 ธ.ค. 2026): img() คืนภาพที่ย้อมแสงห้องแล้ว ทำครั้งเดียวต่อชิ้นเก็บไว้ใช้ซ้ำ (care-light.js)
import { grade } from '../care-light.js';

const BASE = `${import.meta.env?.BASE_URL || '/'}feed/`;

export const ART = {
  /** ครัว: k = ไฟล์จริงย่อเท่าไร · win = มุมแผ่นฟ้าหน้าต่าง (win-*.webp) · moon = ดวงจันทร์ [x, y, รัศมี] · wx = กลางหน้าต่าง (แสงมาจากตรงนี้) */
  kitchen: { w: 3000, h: 1250, base: 'kitchen', k: 0.8, win: [600, 170], moon: [746, 475, 27], wx: 830 },
  table: { w: 2120, h: 760, back: 24, front: 262 },
  /** ชามหูแมว: oy = กึ่งกลางปากชาม · rx/ry = วงรีด้านใน · bot = ก้นชาม · rim = ครึ่งความกว้างขอบนอก */
  bowl: { w: 460, h: 400, ox: 230, oy: 158, rx: 176, ry: 46, bot: 352, rim: 202, ear: 50 },
  kibble: { n: 6, cell: 76 },
  'pouch-s': { w: 340, h: 450, k: 1 },
  'pouch-m': { w: 400, h: 540, k: 0.94 },
  hint: { w: 240, h: 222, tx: 120, ty: 112 },
  fish: { w: 640, h: 250, cy: 128 },
  board: { w: 860, h: 330 },
  knife: { w: 500, h: 250, ex: 199, ey: 159 },   // ex,ey = กลางคมมีด (จุดหมุนตอนหั่น)
  bed: { w: 340, h: 130 },
  /** แนวหั่น (ส่วนของความกว้าง) — ตรงกับ CUT_X ใน tools/feed-art/fish.js */
  cutX: [0, 0.335, 0.525, 0.715, 1],
};

const FILES = ['table', 'kibbles', 'hint', 'pouch-s-shut', 'pouch-s-open', 'pouch-m-shut', 'pouch-m-open', 'board', 'knife', 'bed-fish', 'bed-salmon',
  ...[0, 1, 2, 3, 4].flatMap((i) => [`bowl-${i}-back`, `bowl-${i}-front`, `fish-${i}`, `salmon-${i}`])];

export const artUrl = (name) => `${BASE}${name}.webp`;

const IMG = {}, WAIT = {};
const load = (names) => Promise.all(names.map((n) => (WAIT[n] ??= (async () => {
  const im = new Image(); im.src = artUrl(n);
  try { await im.decode(); IMG[n] = im; } catch { delete WAIT[n]; }   // โหลดไม่ได้ = ข้ามชิ้นนั้น ไม่พังทั้งหน้า เปิดใหม่ค่อยลองอีก
})())));
/** ของบนโต๊ะทั้งหมด (เรียกตอนเปิดหน้าเท่านั้น) · ภาพห้องโหลดเฉพาะเวลาที่ใช้ */
export const loadArt = () => load(FILES);
export const loadRoom = (names) => load(names);
export const rawImg = (name) => IMG[name] || null;

/** แสงของรอบนี้ · null = ภาพเดิม */
let LIGHT = null, LIT = {};
export function setArtLight(L) { const N = L?.a > 0 ? L : null; if ((N?.key || '') === (LIGHT?.key || '')) return; LIGHT = N; LIT = {}; SHEET = null; }
/** ต่อชนิด: rim = เส้นแสงขอบ (พิกเซลของไฟล์) · ux = แสงมาจากซ้ายเท่าไร · k = ความแรง (ของกินย้อมเบา ๆ ให้ยังน่ากิน) */
const HOW = { table: { rim: 4 }, bowl: { rim: 5 }, pouch: { rim: 6, ux: -0.5 }, board: { rim: 4 }, knife: { rim: 3 }, fish: { k: 0.6 }, salmon: { k: 0.6 }, bed: { k: 0.6 }, kibbles: { k: 0.6 } };
const copy = (im) => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); return c; };
/** แดดรูปหน้าต่างทาบบนผ้าปูโต๊ะ: รอบ ๆ หม่นลงนิด (ชายผ้าด้านหน้าหันหลังให้หน้าต่าง) แล้วช่องแดดสว่างขึ้น */
function sunOn(cv) {
  const im = IMG.suncloth; if (!im) return cv;
  const g = cv.getContext('2d'), w = cv.width, h = Math.round(w * im.naturalHeight / im.naturalWidth), t = document.createElement('canvas'); t.width = im.naturalWidth; t.height = im.naturalHeight; const q = t.getContext('2d'), [r, gg, b] = LIGHT.beam;
  q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${r},${gg},${b})`; q.fillRect(0, 0, t.width, t.height); g.imageSmoothingQuality = 'high';
  const s = document.createElement('canvas'); s.width = w; s.height = cv.height; const p = s.getContext('2d'), L = LIGHT, m = [[246, 236, 244], [246, 208, 200], [196, 190, 236]], v = [0, 1, 2].map((i) => Math.round(255 - (255 - (m[0][i] * L.day + m[1][i] * L.dusk + m[2][i] * L.night)) * L.a));
  p.fillStyle = `rgb(${v})`; p.fillRect(0, 0, w, s.height); p.imageSmoothingQuality = 'high'; p.globalCompositeOperation = 'destination-out'; p.drawImage(im, 0, 0, w, h); p.globalCompositeOperation = 'destination-in'; p.drawImage(cv, 0, 0);
  g.globalCompositeOperation = 'multiply'; g.drawImage(s, 0, 0);
  for (const [op, al] of [['soft-light', 0.95], ['screen', 0.3 + 0.12 * LIGHT.dusk]]) { g.globalCompositeOperation = op; g.globalAlpha = al * LIGHT.a; g.drawImage(t, 0, 0, w, h); }
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; return cv;
}
export function img(name) {
  const im = IMG[name]; if (!im) return null;
  if (!LIGHT || name === 'hint') return im;   // อุ้งเท้าสาธิต = ปุ่ม ไม่ย้อม
  return (LIT[name] ??= (() => { const H = HOW[name.split('-')[0]] || {}, c = grade(copy(im), LIGHT, { ux: H.ux ?? -0.3, rim: H.rim || 0, k: H.k ?? 1, ends: /^bowl.*front$/.test(name) ? 92 : 0, out: document.createElement('canvas') }); return name === 'table' ? sunOn(c) : c; })());
}
/** ทิ้งภาพที่ย้อมแล้ว (ใช้ครั้งหน้าค่อยย้อมใหม่) */
export const dropLit = () => { LIT = {}; SHEET = null; };
/** ย้อมแล้วหรือยัง (ยังไม่เปิดแสง = ไม่ต้องย้อม) — index.js ใช้ทยอยทำทีละชิ้น */
export const litReady = (name) => !LIGHT || !IMG[name] || !!LIT[name];

// ── แผ่นเม็ดข้าว + เงานุ่มใต้เม็ด (เม็ดซ้อนกันแล้วอ่านออกทีละเม็ด) ──
let SHEET = null;
export function kibbleSheet() {
  if (SHEET || !img('kibbles')) return SHEET;
  const { n, cell } = ART.kibble, c = document.createElement('canvas');
  c.width = n * cell; c.height = cell;
  const g = c.getContext('2d');
  g.shadowColor = 'rgba(96,44,24,.5)'; g.shadowBlur = 6; g.shadowOffsetY = 4;
  for (let i = 0; i < n; i++) g.drawImage(img('kibbles'), i * cell, 0, cell, cell, i * cell + 5, 3, cell - 10, cell - 10);
  return (SHEET = c);
}

// ── ตำแหน่งเม็ดข้าวในชาม: เรียงจากก้นขึ้นยอด · ในชั้นเดียวกันหลัง → หน้า (เม็ดที่ลงทีหลังอยู่บนเสมอ) ──
/** ยอดกองข้าวเหนือปากชาม (หน่วยชาม) — เส้นแดงอยู่เหนือยอดนิดเดียว */
export const MOUND = 74;
export const LINE_Y = -(MOUND + 20);
/** ขนาดเม็ดในชาม (หน่วยชาม) */
export const KB = 47;
export function pileSlots(seed = 1) {
  let s = (seed * 9301 + 49297) % 233280;
  const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const { rx, ry } = ART.bowl, out = [], LV = 10;
  for (let l = 0; l < LV; l++) {
    const k = l / (LV - 1), y = 40 - k * (40 + MOUND - 16);
    const w = y > 0 ? 0.92 - 0.3 * (y / 40) : 0.93 * Math.sqrt(Math.max(0.06, 1 - (y / (MOUND + 6)) ** 2));
    const n = Math.round(5 + 15 * w * w), off = r() * Math.PI * 2, row = [];
    for (let i = 0; i < n; i++) {
      const a = off + i * 2.39996, d = Math.sqrt((i + 0.5) / n);
      row.push({ x: Math.cos(a) * d * rx * w, y: y + Math.sin(a) * d * ry * w * 0.9 + (r() - 0.5) * 5, r: r() * 6.283, i: Math.floor(r() * ART.kibble.n), k: 0.9 + r() * 0.22 });
    }
    row.sort((p, q) => p.y - q.y);
    out.push(...row);
  }
  return out;
}
