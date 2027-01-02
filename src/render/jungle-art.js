// src/render/jungle-art.js
// ─────────────────────────────────────────────────────────────
// ภาพของด่าน 2 "ป่ากล้วยลึกลับ" (ผู้ใช้ 28 ธ.ค. 2026 · ภาพแบบ: ป่าเขียวมรกต เถาวัลย์ น้ำตก ลำแสงทอง หมอก)
//
// ต้นไม้ ใบ หิน น้ำ = ภาพระบายที่อบไว้ใน ./jungle/ (ต้นฉบับ tools/weekly-bg/jungle.js · อบใหม่ด้วย node tools/bake-weekly-bg.mjs jungle)
// ที่นี่มีแค่ขนาดกรอบของแต่ละภาพ การโหลด และตัวแปะลงจอ · การจัดวางอยู่ใน jungle.js
// ─────────────────────────────────────────────────────────────
import { VIEW } from '../config.js';
import { groundSrc } from './weekly-ground.js';
import { VW } from './lens.js';      // ความกว้างที่เห็นจริงตอนกล้องซูม

const { W } = VIEW;
/** เสาต้นไม้ไกลสุดในหมอก ต่อซ้ำได้ (สูงจากขอบบนจอ) */
export const DEEP = { Q: 1, P: 1600, h: 272, d: 0.1 };
/** ดงกล้วยกลางหมอก ต่อซ้ำได้ · base = เส้นโคนในแผ่น · y = โคนบนจอ */
export const WOODS = { Q: 1.5, far: { P: 1700, h: 246, base: 240, y: 252, d: 0.17 }, near: { P: 2000, h: 262, base: 256, y: 260, d: 0.3 } };
/** พื้นป่าสองแถบ (ใช้ตัววาดเดียวกับทุ่งด่าน 1 คนละชุดสี) */
export const FLOOR = { Q: 2, back: { P: 1500, top: 230, h: 46, soft: 14 }, front: { P: 1700, top: 250, h: 78, soft: 12 } };
/** ต้นกล้วยสองระยะ (ทรงที่ fruit: 0 = ไม่มีเครือ jungle.js เลือกให้ช่วงต้นด่านมีกล้วยน้อย ยิ่งใกล้บอสยิ่งดก) · ความหมายช่องเดียวกับ TREES ใน banana-vale.js · vine = มีเถาวัลย์พัน */
export const TALL_TREES = {
  near: { w: 440, h: 470, base: 454, list: [
    { lean: -26, h: 250, L: 204, w: 46, fruit: 1, fs: 0.66, seed: 11, vine: 1 },
    { lean: 30, h: 262, L: 208, w: 48, fruit: -1, fs: 0.66, seed: 12, vine: 1 },
    { lean: 16, h: 236, L: 198, w: 42, fruit: 0, fs: 0.66, seed: 15, vine: 0 },
  ] },
  mid: { w: 290, h: 322, base: 314, list: [
    { lean: 18, h: 164, L: 114, w: 25, fruit: 1, fs: 0.74, seed: 21, k: 0.1, vine: 1 },
    { lean: -22, h: 184, L: 120, w: 27, fruit: 0, fs: 0.74, seed: 22, k: 0.13, vine: 0 },
    { lean: 12, h: 142, L: 106, w: 23, fruit: 0, fs: 0.74, seed: 23, k: 0.12, vine: 1 },
    { lean: -14, h: 198, L: 116, w: 26, fruit: -1, fs: 0.74, seed: 24, k: 0.16, vine: 1 },
  ] },
};
/** ใบไม้ห้อยขอบบนจอ ต่อซ้ำได้ (จอปกติเท่านั้น iPad ไม่ใช้) · up = ส่วนที่อยู่เหนือขอบบนจอ */
export const ROOF = { Q: 1.5, P: 1800, h: 380, up: 250, d: 0.74 };
/** เถาวัลย์ห้อย: ปลายบนอยู่ที่ (กึ่งกลาง, 0) ของกรอบ */
export const VINES = { h: 210, list: [{ x: 0, w: 70, len: 178 }, { x: 70, w: 70, len: 126 }, { x: 140, w: 70, len: 92 }, { x: 210, w: 250, len: 120, loop: 1 }, { x: 460, w: 320, len: 150, loop: 1 }] };
/** ไม้พื้นล่าง: เฟิร์น หน่อกล้วย พุ่ม เห็ด ดอกไม้ หิน — ฐานชิดขอบล่างของกรอบ */
export const UNDER = [
  ['fern0', 168, 92], ['fern1', 128, 72], ['curl', 104, 78], ['sprout0', 190, 118], ['sprout1', 140, 88], ['bush0', 210, 92], ['bush1', 164, 70],
  ['shroom0', 96, 58], ['shroom1', 66, 42], ['glow0', 88, 54], ['flower0', 100, 48], ['flower1', 80, 40], ['rock0', 112, 58], ['rock1', 78, 38],
].reduce((M, [k, w, h]) => { const L = Object.values(M).at(-1); let x = L ? L.x + L.w : 0, y = L ? L.y : 0; if (x + w > 860) { x = 0; y += 120; } M[k] = { x, y, w, h }; return M; }, {});
/** จุดน้ำ: หมุดของทุกชิ้น = กลางฐาน · fall = ผืนน้ำตก [ซ้ายบน, ขวาบน, ซ้ายล่าง, ขวาล่าง, บน, ล่าง] เทียบหมุด · wet = ผิวน้ำ [ครึ่งกว้าง, สูง, จำนวนประกาย] */
export const SPRINGS = {
  fall: { x: 0, y: 0, w: 720, h: 226, falls: [[-34, 34, -40, 42, -166, -50]], wet: [220, 42, 26] },
  steps: { x: 0, y: 228, w: 520, h: 168, falls: [[-52, -14, -56, -10, -118, -76], [2, 48, -2, 54, -78, -40]], wet: [150, 34, 16] },
  brook: { x: 0, y: 398, w: 480, h: 112, falls: [], wet: [120, 30, 14] },
};

// ── ภาพ ──
const SRC = {
  deep: new URL('./jungle/deep.webp', import.meta.url).href,
  woodfar: new URL('./jungle/wood-far.webp', import.meta.url).href, woodnear: new URL('./jungle/wood-near.webp', import.meta.url).href,
  back: new URL('./jungle/floor-back.webp', import.meta.url).href, front: new URL('./jungle/floor-front.webp', import.meta.url).href,
  near: new URL('./jungle/tree-near.webp', import.meta.url).href, mid: new URL('./jungle/tree-mid.webp', import.meta.url).href,
  roof: new URL('./jungle/roof.webp', import.meta.url).href, vines: new URL('./jungle/vines.webp', import.meta.url).href,
  under: new URL('./jungle/under.webp', import.meta.url).href, springs: new URL('./jungle/springs.webp', import.meta.url).href,
  ...groundSrc('jungle'),      // พื้นที่วิ่ง (weekly-ground.js)
};
const pics = {};
let loading = null;
/** โหลดภาพฉาก (เรียกตอนเปิดหน้าผจญภัย ก่อนออกวิ่ง) — เรียกซ้ำได้ */
export function loadJungle() {
  loading ??= Promise.all(Object.entries(SRC).map(([k, src]) => { const im = pics[k] = new Image(); im.src = src; return im.decode().catch(() => { im.failed = true; }); }));
  return loading;
}
/** ภาพทุกผืนที่ถืออยู่ (ให้ stage-journey.js ส่งเข้าการ์ดจอก่อนสลับด่าน) */
export const junglePics = () => Object.values(pics);
export const jungleOk = () => Object.keys(pics).length > 0 && Object.values(pics).every((im) => !im.failed);
/** ทิ้งภาพของฉากนี้ (ผ่านด่านไปแล้ว / โหลดไม่ครบจะโหลดใหม่) — loadJungle() เรียกใหม่ได้เสมอ */
export function dropJungle() { for (const k in pics) { pics[k].src = ''; delete pics[k]; } loading = null; }
export const pic = (k) => { const im = pics[k]; return im && im.complete && im.naturalWidth ? im : null; };
const wrap = (v, m) => { const r = v % m; return r < 0 ? r + m : r; };

/** แถบต่อซ้ำ: แผ่นยาว P เลื่อนไป shift แปะที่ความสูง y (อยู่เหนือขอบบนได้) */
export function strip(ctx, k, shift, P, y, h) { const im = pic(k); if (im) for (let x = -wrap(shift, P); x < VW; x += P) ctx.drawImage(im, x, y, P + 0.5, h); }
/** ต้นกล้วย k = 'near' | 'mid' ทรงที่ i · (x, y) = โคน · sway = เอนตามลม (โคนอยู่กับที่) */
export function drawTallTree(ctx, k, i, x, y, s = 1, flip = false, sway = 0) {
  const im = pic(k), T = TALL_TREES[k]; if (!im || x < -T.w * s || x > VW + T.w * s) return;
  ctx.save(); ctx.translate(x, y); ctx.transform(flip ? -s : s, 0, -sway, s, 0, 0);
  ctx.drawImage(im, i * T.w * 2, 0, T.w * 2, T.h * 2, -T.w / 2, -T.base, T.w, T.h); ctx.restore();
}
/** ไม้พื้นล่างหนึ่งชิ้น · (x, y) = กลางฐาน */
export function drawUnder(ctx, k, x, y, s = 1, flip = false, sway = 0) {
  const im = pic('under'), U = UNDER[k]; if (!im || x < -U.w * s || x > VW + U.w * s) return;
  ctx.save(); ctx.translate(x, y); ctx.transform(flip ? -s : s, 0, -sway, s, 0, 0);
  ctx.drawImage(im, U.x * 2, U.y * 2, U.w * 2, U.h * 2, -U.w / 2, -U.h, U.w, U.h); ctx.restore();
}
/** เถาวัลย์หนึ่งเส้น · (x, y) = จุดแขวน · sway = แกว่งปลาย */
export function drawVine(ctx, i, x, y, s = 1, flip = false, sway = 0) {
  const im = pic('vines'), V = VINES.list[i]; if (!im || x < -V.w * s || x > VW + V.w * s) return;
  ctx.save(); ctx.translate(x, y); ctx.transform(flip ? -s : s, 0, sway, s, 0, 0);
  ctx.drawImage(im, V.x * 2, 0, V.w * 2, VINES.h * 2, -V.w / 2, 0, V.w, VINES.h); ctx.restore();
}
