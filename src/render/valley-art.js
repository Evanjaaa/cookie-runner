// src/render/valley-art.js
// ─────────────────────────────────────────────────────────────
// ภาพของด่าน 4 "หุบเขากล้วยต้องคำสาป" (ผู้ใช้ 29 ธ.ค. 2026 · ภาพแบบ: ฟ้าม่วงแดดทองลอดเมฆ ผาม่วงมอสเขียวมะกอก ทะเลหมอก
// ซากหินโบราณสลักกล้วย ต้นกล้วยลำต้นบิดเครือเรืองแสง ปราสาทราชากล้วยไกล ๆ)
//
// ทุกชิ้น = ภาพระบายที่อบไว้ใน ./valley/ (ต้นฉบับ tools/weekly-bg/valley.js · อบใหม่ด้วย node tools/bake-weekly-bg.mjs valley)
// ที่นี่มีแค่ขนาดกรอบ การโหลด และตัวแปะลงจอ · การจัดวางกับของที่ขยับอยู่ใน valley.js
// ─────────────────────────────────────────────────────────────
import { VIEW } from '../config.js';
import { groundSrc } from './weekly-ground.js';
import { VW } from './lens.js';      // ความกว้างที่เห็นจริงตอนกล้องซูม

const { W } = VIEW;
/** ฟ้ากับเมฆเป็นผืนเดียว ต่อซ้ำได้ · y ติดลบ = ส่วนที่ iPad เห็นเหนือขอบบน */
export const SKY = { Q: 1.25, P: 1800, y: -150, h: 420, d: 0.03 };
/** แนวเขาไกลในหมอก ต่อซ้ำได้ */
export const PEAKS = { Q: 1.25, P: 1700, y: 118, h: 150, d: 0.05 };
/** ปราสาทราชากล้วยบนเนิน · หมุด = กลางฐาน · lamps = ช่องแสง [x, y, รัศมี] */
export const CASTLE = { Q: 2, w: 420, h: 214, low: 6, d: 0.07, lamps: [[36, -76, 26], [-28, -72, 9], [-46, -71, 9], [-66, -69, 9], [104, -74, 9]] };
/** ทะเลหมอกเป็นแถบ (ไกล → ใกล้) ต่อซ้ำได้ · v = ลอยเอง หน่วยต่อเฟรม */
export const MIST = { Q: 1, P: 1500, rows: [
  { y: 188, h: 74, d: 0.1, v: 0.05 }, { y: 214, h: 84, d: 0.27, v: 0.08 }, { y: 244, h: 78, d: 0.46, v: 0.12 },
].reduce((L, r) => [...L, { ...r, at: L.length ? L.at(-1).at + L.at(-1).h : 0 }], []) };
/** ลานหินปูมอสใต้ซากโบราณ ต่อซ้ำได้ */
export const TERRACE = { Q: 2, P: 1200, y: 282, h: 42, d: 0.58 };

/** เรียงกรอบลงแผ่นเดียว แถวละไม่เกิน max · low = ที่ว่างใต้หมุด */
const pack = (max, list) => { let x = 0, y = 0, tall = 0; const M = {}; for (const [k, w, h, low = 0, more] of list) { if (x + w > max) { x = 0; y += tall; tall = 0; } M[k] = { x, y, w, h, low, ...more }; x += w; tall = Math.max(tall, h); } return M; };
/** หน้าผาม่วง · glow = เครือกล้วยเรืองแสงบนผา [x, y, รัศมี] เทียบหมุด (กลางฐาน) */
export const CLIFFS = { Q: 1.5, list: pack(1290, [
  ['tower', 430, 408, 6, { glow: [[118, -168, 15], [-84, -308, 16]] }], ['stairs', 530, 312, 6, { glow: [[-98, -200, 15], [66, -146, 14], [186, -92, 13]] }],
  ['spire', 310, 350, 6, { glow: [[26, -252, 15]] }], ['shelf', 470, 240, 6, { glow: [[-120, -128, 14], [104, -108, 13]] }], ['hump', 390, 190, 6, { glow: [[40, -96, 12]] }],
]) };
/** ซากโบราณบนลานหิน · glow [x, y, รัศมี, สี g ทอง / p ม่วง] */
export const RUINS = { Q: 2, list: pack(1160, [
  ['arch', 360, 210, 8, { glow: [[-118, -16, 18, 'g']] }], ['tablet', 270, 134, 8, { glow: [[78, -18, 14, 'g']] }], ['gate', 360, 156, 8, { glow: [[112, -20, 16, 'g']] }],
  ['pillars', 310, 182, 8, { glow: [[0, -18, 15, 'g']] }], ['stairs', 290, 112, 8, { glow: [[-88, -18, 15, 'g']] }], ['stump', 200, 98, 8, { glow: [] }], ['idol', 220, 162, 8, { glow: [[-62, -16, 15, 'g'], [62, -14, 12, 'g']] }],
]) };
/** ต้นกล้วยลำต้นบิดริมทาง · fruit = เครือกล้วยเรืองแสง [x, y] เทียบโคน */
export const TREES = { Q: 2, w: 400, h: 372, base: 356, list: [{ fruit: [[52, -196]] }, { fruit: [[-50, -178]] }, { fruit: [[44, -160]] }] };
/** พุ่ม ดอกไม้ ผลึกทองริมทาง */
export const BRUSH = { Q: 2, list: pack(900, [
  ['bloom', 260, 80, 5, { glow: [] }], ['gems', 220, 86, 5, { glow: [[-6, -34, 34, 'g']] }], ['fern', 220, 88, 5, { glow: [] }], ['stones', 240, 60, 5, { glow: [] }],
  ['gem', 120, 56, 5, { glow: [[2, -20, 22, 'g']] }], ['leaf0', 104, 48, 5, { glow: [] }], ['leaf1', 84, 40, 5, { glow: [] }], ['rose', 110, 60, 5, { glow: [] }],
]) };
/** ประตูอาณาจักรราชากล้วยที่ปลายหุบเขา · หมุด = กลางฐาน · door = ช่องประตู ครึ่งบนเป็นครึ่งวงกลมศูนย์กลาง y รัศมี r */
export const GATE = { Q: 2, w: 420, h: 284, low: 8, door: { y: -118, r: 57 } };

/** ที่เฝ้าของเจ้ากล้วยยาม: fort = ป้อมประตูหน้าปราสาท · leaves = บานประตูตอนปิด · box = ป้อมยามไม้ · door = ช่องประตู (ครึ่งบนเป็นครึ่งวงกลมศูนย์กลาง y รัศมี r) */
export const KEEP = { Q: 2, door: { y: -62, r: 43 }, list: pack(800, [['fort', 380, 286, 8], ['leaves', 96, 116, 6], ['box', 176, 204, 8]]) };

// ── ภาพ ──
const NAMES = ['sky', 'peaks', 'castle', 'cliffs', 'mist', 'terrace', 'ruins', 'trees', 'brush', 'gate'];
const SRC = {
  sky: new URL('./valley/sky.webp', import.meta.url).href, peaks: new URL('./valley/peaks.webp', import.meta.url).href, castle: new URL('./valley/castle.webp', import.meta.url).href, cliffs: new URL('./valley/cliffs.webp', import.meta.url).href, mist: new URL('./valley/mist.webp', import.meta.url).href,
  terrace: new URL('./valley/terrace.webp', import.meta.url).href, ruins: new URL('./valley/ruins.webp', import.meta.url).href, trees: new URL('./valley/trees.webp', import.meta.url).href, brush: new URL('./valley/brush.webp', import.meta.url).href, gate: new URL('./valley/gate.webp', import.meta.url).href,
  ...groundSrc('valley'),      // พื้นที่วิ่ง (weekly-ground.js)
};
const pics = {};
let loading = null;
/** โหลดภาพฉาก (เรียกตอนเปิดหน้าผจญภัย ก่อนออกวิ่ง) — เรียกซ้ำได้ */
export function loadValley() {
  loading ??= Promise.all([...NAMES, 'ground', 'deepsoil', 'cap', 'tuft', 'rim', 'mound'].filter((k) => SRC[k]).map((k) => { const im = pics[k] = new Image(); im.src = SRC[k]; return im.decode().catch(() => { im.failed = true; }); }));
  return loading;
}
/** ภาพทุกผืนที่ถืออยู่ (ให้ stage-journey.js ส่งเข้าการ์ดจอก่อนสลับด่าน) */
export const valleyPics = () => Object.values(pics);
export const valleyOk = () => Object.keys(pics).length > 0 && Object.values(pics).every((im) => !im.failed);
/** ทิ้งภาพของฉากนี้ (ผ่านด่านไปแล้ว / โหลดไม่ครบจะโหลดใหม่) — loadValley() เรียกใหม่ได้เสมอ */
export function dropValley() { for (const k in pics) { pics[k].src = ''; delete pics[k]; } loading = null; }
export const pic = (k) => { const im = pics[k]; return im && im.complete && im.naturalWidth ? im : null; };
const SETS = { cliffs: CLIFFS, ruins: RUINS, brush: BRUSH };
/** หนึ่งชิ้นจากแผ่น set · (x, y) = กลางฐาน · sway = เอนตามลม (ฐานอยู่กับที่) */
export function drawPiece(ctx, set, k, x, y, s = 1, flip = false, sway = 0) {
  const im = pic(set), S = SETS[set], M = S.list[k], q = S.Q; if (!im || x < -M.w * s || x > VW + M.w * s) return;
  ctx.save(); ctx.translate(x, y); ctx.transform(flip ? -s : s, 0, -sway, s, 0, 0);
  ctx.drawImage(im, M.x * q, M.y * q, M.w * q, M.h * q, -M.w / 2, M.low - M.h, M.w, M.h); ctx.restore();
}
/** ต้นกล้วยทรงที่ i · (x, y) = โคน */
export function drawTree(ctx, i, x, y, s = 1, flip = false, sway = 0) {
  const im = pic('trees'), { w, h, base, Q } = TREES; if (!im || x < -w * s || x > VW + w * s) return;
  ctx.save(); ctx.translate(x, y); ctx.transform(flip ? -s : s, 0, -sway, s, 0, 0); ctx.drawImage(im, i * w * Q, 0, w * Q, h * Q, -w / 2, -base, w, h); ctx.restore();
}
/** ชิ้นเดี่ยวทั้งไฟล์ (ปราสาท / ประตู) · (x, y) = กลางฐาน */
export function drawWhole(ctx, k, M, x, y, s = 1) {
  const im = pic(k); if (!im || x < -M.w * s || x > VW + M.w * s) return; ctx.drawImage(im, x - M.w / 2 * s, y + (M.low - M.h) * s, M.w * s, M.h * s);
}
