// src/render/river-art.js
// ─────────────────────────────────────────────────────────────
// ภาพของด่าน 3 "เส้นทางหลบหนีริมแม่น้ำ" (ผู้ใช้ 28 ธ.ค. 2026 · ภาพแบบ: ผาน้ำตกหลายชั้น แม่น้ำฟ้าเทอร์ควอยซ์ เกาะเล็ก สะพานไม้เก่า)
//
// ทุกชิ้น = ภาพระบายที่อบไว้ใน ./river/ (ต้นฉบับ tools/weekly-bg/river.js · อบใหม่ด้วย node tools/bake-weekly-bg.mjs river)
// ที่นี่มีแค่ขนาดกรอบ การโหลด และตัวแปะลงจอ · การจัดวางกับน้ำไหลอยู่ใน river.js
// ─────────────────────────────────────────────────────────────
import { VIEW } from '../config.js';
import { groundSrc } from './weekly-ground.js';
import { VW } from './lens.js';      // ความกว้างที่เห็นจริงตอนกล้องซูม

const { W } = VIEW;
/** ผิวน้ำไกลสุดกับขอบล่างของน้ำบนจอ */
export const RIVER = { top: 196, bottom: 322 };
/** เทือกเขาไกล ต่อซ้ำได้ · y = ขอบบนของแผ่นบนจอ */
export const PEAKS = { Q: 1, P: 1900, y: 44, h: 156, d: 0.05 };
/** ผิวน้ำเป็นแถบตามระยะ (ไกล → ใกล้) ต่อซ้ำได้ · soft = ขอบบนจางเข้าแถบหลัง · v = น้ำไหลเอง หน่วยต่อเฟรม */
export const WATER = { Q: 1.5, P: 1400, soft: 12, rows: [
  { y: 194, h: 26, d: 0.2, v: 0.08 }, { y: 208, h: 32, d: 0.32, v: 0.16 }, { y: 228, h: 40, d: 0.46, v: 0.26 }, { y: 254, h: 46, d: 0.62, v: 0.4 }, { y: 286, h: 38, d: 0.8, v: 0.55 },
].reduce((L, r) => [...L, { ...r, at: L.length ? L.at(-1).at + L.at(-1).h + 2 : 0 }], []) };

/** ผิวน้ำหน้าเวที (หลุมน้ำ · แม่น้ำของมินิเกมแพ · ส่วนล่างของจอ iPad) ต่อจาก WATER ลงมาเป็นผืนเดียว ริ้วใหญ่ขึ้นตามระยะ — วาดด้วย river-water.js */
export const NEAR = { Q: 1.5, P: 1400, soft: 11, rows: [
  { y: 306, h: 40, d: 1, v: 0.5 }, { y: 330, h: 54, d: 1.02, v: 0.62 }, { y: 368, h: 66, d: 1.05, v: 0.76 }, { y: 418, h: 82, d: 1.08, v: 0.9 }, { y: 484, h: 86, d: 1.1, v: 1 },
].reduce((L, r) => [...L, { ...r, at: L.length ? L.at(-1).at + L.at(-1).h + 2 : 0 }], []) };      // เว้นร่องใส 2 หน่วยระหว่างแถว ไม่ให้แถวบนซึมเป็นเส้น

/** เรียงกรอบลงแผ่นเดียว แถวละไม่เกิน max · low = ที่ว่างใต้หมุดไว้ให้เงาน้ำ */
const pack = (max, list) => { let x = 0, y = 0, tall = 0; const M = {}; for (const [k, w, h, low = 0, more] of list) { if (x + w > max) { x = 0; y += tall; tall = 0; } M[k] = { x, y, w, h, low, ...more }; x += w; tall = Math.max(tall, h); } return M; };
/** ผากับน้ำตก · falls = ผืนน้ำ [ซ้ายบน, ขวาบน, ซ้ายล่าง, ขวาล่าง, บน, ล่าง] เทียบหมุด (กลางฐาน) */
export const CLIFFS = { Q: 1.5, list: pack(1200, [
  ['grand', 660, 254, 10, { falls: [[-22, 62, -28, 68, -168, -8], [122, 156, 118, 162, -112, -6], [-226, -200, -230, -196, -104, -5], [206, 224, 204, 228, -70, -4]] }],
  ['twin', 520, 214, 10, { falls: [[-74, -26, -80, -22, -134, -6], [62, 90, 58, 94, -92, -5]] }],
  ['steps', 560, 228, 10, { falls: [[-46, 26, -50, 32, -150, -84], [-8, 74, -14, 80, -82, -6]] }],
  ['solo', 400, 180, 10, { falls: [[-20, 18, -24, 22, -108, -5]] }],
  ['wall', 480, 172, 10, { falls: [] }],
]) };
/** ฟองกับน้ำแตกชุดเดียวของทั้งด่าน · lace = ฟองแบนบนผิวน้ำ · clump = ก้อนน้ำแตก · jet = ลำน้ำพุ่ง (ต่อซ้ำแนวตั้ง) */
export const SPRAY = { Q: 2, list: pack(480, [['lace0', 120, 28], ['lace1', 120, 28], ['lace2', 120, 28], ['lace3', 120, 28], ['clump0', 54, 50], ['clump1', 54, 50], ['clump2', 54, 50], ['clump3', 54, 50], ['jet', 48, 160]]) };
/**
 * ริมตลิ่งที่พื้นวิ่งลาดลงน้ำ (ท่าแพ + หลุมน้ำทุกหลุม) ภาพเดียวตั้งแต่ยอดหญ้าถึงก้นส่วน iPad จึงไม่มีรอยต่อ ไม่มีเส้นตัด
 * land = ดินฝั่งบกที่จางเข้ากับแผ่นพื้น · w = ช่องกว้าง (wide = ตลิ่งลาดยาว ใช้เมื่อช่องกว้างพอ) · L = ตลิ่งซ้ายของน้ำ R = ตลิ่งขวา
 */
export const BANK = { Q: 2.5, H: 260, up: 20, land: 64, wideAt: 230, w: 640, list: { wideL: { x: 0, w: 194, side: 1, wide: true, seed: 1 }, wideR: { x: 196, w: 194, side: -1, wide: true, seed: 2 }, slimL: { x: 392, w: 122, side: 1, wide: false, seed: 3 }, slimR: { x: 516, w: 122, side: -1, wide: false, seed: 4 } } };
/** แนวน้ำจรดตลิ่ง: ลึกลงมาจากเส้นพื้น y หน่วย น้ำเริ่มห่างจากปากหลุมกี่หน่วย (ภาพที่อบกับฟองในเกมใช้สูตรเดียวกัน) */
export function bankEdge(y, wide, side) {
  const t = Math.max(0, Math.min(1, (y - 6) / 58)), ease = t * t * (3 - 2 * t), p = side > 0 ? 0 : 2.6;
  return wide ? 2 + 17 * ease + 0.13 * Math.max(0, y) + ease * (5.4 * Math.sin(y / 19 + 0.4 + p) + 2.6 * Math.sin(y / 8.3 + 1.7 * p)) : 1.5 + 8 * ease + 0.045 * Math.max(0, y) + ease * (2.3 * Math.sin(y / 17 + 1 + p) + 1.2 * Math.sin(y / 7.4 + p));
}
/** ฝั่งไกล (ดงกล้วย หาดหิน สะพานเก่า) */
export const BANKS = { Q: 2, list: pack(1300, [['palms', 640, 186, 12], ['bridge', 560, 178, 12], ['grove', 620, 186, 12], ['spit', 380, 96, 12]]) };
/** เกาะ โขดหิน กลางน้ำ · foam = จุดน้ำแตก [เยื้อง x, เยื้อง y, ครึ่งกว้าง] */
export const ISLES = { Q: 2, list: pack(900, [
  ['garden', 250, 122, 14, { foam: [[-104, -2, 24], [98, 0, 20]] }], ['bridge', 290, 116, 14, { foam: [[-120, 0, 18], [118, 0, 22]] }], ['reeds', 200, 122, 14, { foam: [[-78, 0, 18]] }],
  ['rapid', 300, 78, 14, { foam: [[-88, 2, 40], [6, 4, 34], [92, 2, 34]] }], ['rock', 140, 86, 14, { foam: [[-52, 1, 20], [46, 2, 18]] }], ['rocks', 190, 62, 14, { foam: [[-70, 1, 18], [20, 3, 24], [76, 1, 14]] }],
  ['lily0', 96, 34, 8], ['lily1', 84, 34, 8], ['lily2', 54, 18, 6],
]) };
/** ริมตลิ่งหน้าสุด */
export const SHORE = { Q: 2, list: pack(800, [['bloom', 200, 124, 4], ['stones', 210, 78, 4], ['reed', 120, 126, 4], ['white', 120, 56, 4], ['leaf0', 92, 36, 4], ['leaf1', 74, 30, 4]]) };
/** กิ่งไม้ใหญ่ยื่นลงมาจากขอบบน · หมุด = มุมบนตรงโคนกิ่ง */
export const BOUGHS = { Q: 2, list: pack(960, [['long', 470, 176], ['short', 330, 130]]) };

// ── ภาพ ──
const SRC = {
  peaks: new URL('./river/peaks.webp', import.meta.url).href, cliffs: new URL('./river/cliffs.webp', import.meta.url).href, water: new URL('./river/water.webp', import.meta.url).href, near: new URL('./river/near.webp', import.meta.url).href, spray: new URL('./river/spray.webp', import.meta.url).href, bank: new URL('./river/bank.webp', import.meta.url).href,
  banks: new URL('./river/banks.webp', import.meta.url).href, isles: new URL('./river/isles.webp', import.meta.url).href, shore: new URL('./river/shore.webp', import.meta.url).href, boughs: new URL('./river/boughs.webp', import.meta.url).href,
  cloud: new URL('../town/roof-clouds.webp', import.meta.url).href,   // เมฆชุดเดียวกับเมืองและด่าน 1
  ...groundSrc('river'),      // พื้นที่วิ่ง (weekly-ground.js)
};
const pics = {};
let loading = null;
/** โหลดภาพฉาก (เรียกตอนเปิดหน้าผจญภัย ก่อนออกวิ่ง) — เรียกซ้ำได้ */
export function loadRiver() {
  loading ??= Promise.all(Object.entries(SRC).map(([k, src]) => { const im = pics[k] = new Image(); im.src = src; return im.decode().catch(() => { im.failed = true; }); }));
  return loading;
}
/** ภาพทุกผืนที่ถืออยู่ (ให้ stage-journey.js ส่งเข้าการ์ดจอก่อนสลับด่าน) */
export const riverPics = () => Object.values(pics);
export const riverOk = () => Object.keys(pics).length > 0 && Object.values(pics).every((im) => !im.failed);
/** ทิ้งภาพของฉากนี้ (ผ่านด่านไปแล้ว / โหลดไม่ครบจะโหลดใหม่) — loadRiver() เรียกใหม่ได้เสมอ */
export function dropRiver() { for (const k in pics) { pics[k].src = ''; delete pics[k]; } loading = null; }
export const pic = (k) => { const im = pics[k]; return im && im.complete && im.naturalWidth ? im : null; };
const SETS = { cliffs: CLIFFS, banks: BANKS, isles: ISLES, shore: SHORE };
/** หนึ่งชิ้นจากแผ่น set · (x, y) = กลางฐาน · sway = เอนตามลม (ฐานอยู่กับที่) */
export function drawPiece(ctx, set, k, x, y, s = 1, flip = false, sway = 0) {
  const im = pic(set), S = SETS[set], M = S.list[k], q = S.Q; if (!im || x < -M.w * s || x > VW + M.w * s) return;
  ctx.save(); ctx.translate(x, y); ctx.transform(flip ? -s : s, 0, -sway, s, 0, 0);
  ctx.drawImage(im, M.x * q, M.y * q, M.w * q, M.h * q, -M.w / 2, M.low - M.h, M.w, M.h); ctx.restore();
}
/** กิ่งไม้ขอบบน · (x, y) = โคนกิ่ง · sway = แกว่งปลาย */
export function drawBough(ctx, k, x, y, flip = false, sway = 0) {
  const im = pic('boughs'), M = BOUGHS.list[k], q = BOUGHS.Q; if (!im || x < -M.w || x > VW + M.w) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -1 : 1, 1); ctx.rotate(sway); ctx.drawImage(im, M.x * q, M.y * q, M.w * q, M.h * q, -14, 0, M.w, M.h); ctx.restore();
}
