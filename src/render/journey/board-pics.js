// src/render/journey/board-pics.js
// ─────────────────────────────────────────────────────────────
// ภาพชิ้นส่วนของกรอบสรุปผลด่าน (card.js) — แผ่นไม้ ใบตอง กล้วย ช่องชมพู ป้ายทอง ก้อนเมฆ ใบอ่อน
//   ภาพอบจาก tools/weekly-bg/board.js → board-<ชื่อ>.webp (node tools/bake-weekly-bg.mjs board)
// ─────────────────────────────────────────────────────────────
/** ความละเอียดของไฟล์ (พิกเซลต่อหนึ่งหน่วยของฉาก) */
export const Q = 2.7;
/** กรอบของแต่ละชิ้น [ซ้าย, บน, กว้าง, สูง] รวมเงา นับจากจุดหมุนของชิ้นนั้น */
export const PARTS = { board: [-312, -14, 624, 312], leaf: [-12, -60, 372, 124], banana: [-28, -16, 138, 122], chip: [-90, -36, 180, 76], plate: [-72, -20, 144, 42], cloud: [-114, -78, 228, 162], sprout: [-44, -148, 102, 158] };
const URLS = {
  board: new URL('./board-board.webp', import.meta.url).href, leaf: new URL('./board-leaf.webp', import.meta.url).href, banana: new URL('./board-banana.webp', import.meta.url).href, chip: new URL('./board-chip.webp', import.meta.url).href,
  plate: new URL('./board-plate.webp', import.meta.url).href, cloud: new URL('./board-cloud.webp', import.meta.url).href, sprout: new URL('./board-sprout.webp', import.meta.url).href,
};
const pics = {};
let job = null;
/** โหลดครบทุกชิ้น (เรียกซ้ำได้ · ไม่สำเร็จ = โยนข้อผิดพลาด เรียกใหม่ได้) */
export function loadBoard() {
  return (job ??= Promise.all(Object.keys(URLS).map(async (k) => { if (pics[k]) return; const im = new Image(); im.src = URLS[k]; await im.decode(); pics[k] = im; })).catch((e) => { job = null; throw e; }));
}
export const boardPics = () => Object.values(pics);
/** วางชิ้นหนึ่งให้จุดหมุนอยู่ที่ (0, 0) */
export function put(ctx, k) { const im = pics[k]; if (im) ctx.drawImage(im, ...PARTS[k]); }
