// src/render/journey/walls.js
// ─────────────────────────────────────────────────────────────
// แนวของใหญ่ใกล้กล้องที่ปัดผ่านหน้าจอตอนเปลี่ยนด่าน (ใบกล้วย · เถากับลำต้น · ผนังหิน)
//   ภาพอบจาก tools/weekly-bg/journey.js → wall-<ชื่อ>.webp · เปลี่ยนภาพได้โดยทับไฟล์เดิม ขนาดเท่าเดิม
//   ช่วงกลาง [core] ทึบสนิทเต็มความสูง (รวมส่วนต่อบน-ล่างของ iPad) ฉากสลับได้โดยตาไม่เห็น
// ─────────────────────────────────────────────────────────────
export const WALL = { w: 1720, h: 740, top: -160, core: [310, 1410] };
/** ชิ้นเดี่ยวที่ปลิวผ่านก่อนและหลังแนวใหญ่ · box = [x, y, กว้าง, สูง] ในแผ่น · hang = ห้อยจากขอบบน */
export const STRAYS = { w: 2000, h: 1240, box: {
  leafA: [0, 0, 520, 420], leafB: [520, 0, 500, 420], bush: [1020, 0, 560, 300], leafC: [1020, 300, 480, 380],
  vine: [1580, 0, 200, 600], fern: [1500, 620, 320, 220], gems: [1500, 860, 340, 290],
  trunk: [0, 440, 340, 780], pillar: [360, 440, 260, 780],
}, hang: ['vine'] };
const SRC = {
  leaves: new URL('./wall-leaves.webp', import.meta.url).href,
  vines: new URL('./wall-vines.webp', import.meta.url).href,
  stone: new URL('./wall-stone.webp', import.meta.url).href,
  strays: new URL('./wall-strays.webp', import.meta.url).href,
};
const pics = {}, busy = {};
/** โหลดเฉพาะแนวที่จะใช้ — โหลดไม่สำเร็จ = โยนข้อผิดพลาด เรียกใหม่ได้ */
export function loadWall(k) {
  if (!SRC[k] || pics[k]) return Promise.resolve();
  return busy[k] ??= (async () => { const im = new Image(); im.src = SRC[k]; await im.decode(); pics[k] = im; })().finally(() => { busy[k] = null; });
}
export const wallReady = (k) => !SRC[k] || !!pics[k];
export const wallPic = (k) => pics[k] || null;
export function dropWall(k) { if (pics[k]) { pics[k].src = ''; delete pics[k]; } }
/** x = ขอบซ้ายของแนวบนจอ · ext = ส่วนต่อบน-ล่างของจอ iPad (จอสูงกว่าภาพ = ยืดให้คลุมมิดเสมอ) */
export function drawWall(ctx, k, x, ext) {
  const im = pics[k]; if (!im || x > 1200 || x < -WALL.w - 40) return;
  const top = Math.min(WALL.top, -(ext?.top || 0) - 6), low = Math.max(WALL.top + WALL.h, 420 + (ext?.bottom || 0) + 6); ctx.drawImage(im, x, top, WALL.w, low - top);
}
/** ชิ้นเดี่ยว · at: bottom = (x, y) คือกลางฐาน · top = กลางขอบบน · air = กลางชิ้น */
export function drawStray(ctx, id, x, y, s, { flip = false, rot = 0, at = 'air' } = {}) {
  const im = pics.strays; if (!im) return; const [bx, by, w, h] = STRAYS.box[id];
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(flip ? -s : s, s); ctx.drawImage(im, bx, by, w, h, -w / 2, at === 'bottom' ? -h : at === 'top' ? 0 : -h / 2, w, h); ctx.restore();
}
