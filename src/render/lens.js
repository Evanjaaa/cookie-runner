// src/render/lens.js
// ─────────────────────────────────────────────────────────────
// เลนส์กล้อง: ซูมออก/ซูมเข้าเฉพาะตอนวาดฉาก ไม่แตะกล้องจริง ฟิสิกส์ การชน หรือ HUD
//
//   z < 1 = ซูมออก ยึดมุมซ้ายล่างไว้ (พื้นไม่ขยับ ตัวน้องไม่ลอย) ด้านขวากับด้านบนเห็นมากขึ้น
//   z > 1 = ซูมเข้าหาจุด (ax, ay) บนจอ
//
// VW = ความกว้างของฉากที่ตาเห็นตอนนี้ (ปกติ = VIEW.W) — ไฟล์ฉากใช้ตัดของนอกจอและปูลายให้เต็ม
//   การวางผังฉากยังใช้ VIEW.W ค่าคงที่เหมือนเดิม ของจึงอยู่ที่เดิมไม่ว่าจะซูมเท่าไร
// ─────────────────────────────────────────────────────────────
import { VIEW } from '../config.js';

export let VW = VIEW.W;
/** กล้องถอยออกแล้วเห็นเหนือขอบบนเพิ่มอีกเท่าไร (0 = ไม่ได้ซูมออก) — แยกจากส่วนต่อของจอ iPad */
export let LIFT = 0;
let kept = null, open = false;

/** เริ่มวาดผ่านเลนส์ — คืน false = ไม่ได้ซูม (ไม่ต้องเรียก endLens) */
export function beginLens(ctx, z, ax = 0, ay = VIEW.H) {
  if (open || !(z > 0) || Math.abs(z - 1) < 0.0005) return false;
  open = true; ctx.save();
  if (z < 1) { ax = 0; ay = VIEW.H; }
  ctx.translate(ax, ay); ctx.scale(z, z); ctx.translate(-ax, -ay);
  const cv = ctx.canvas, was = cv.cover; kept = { cv, was };
  if (z < 1) {
    VW = VIEW.W / z;
    const top = was?.extTop || 0, bottom = was?.extBottom || 0;
    LIFT = (VIEW.H + top) / z - VIEW.H - top;
    cv.cover = { extTop: (VIEW.H + top) / z - VIEW.H, extBottom: bottom / z };      // ส่วนที่เห็นเพิ่มเหนือขอบบน ใช้ทางเดียวกับจอ iPad
  }
  return true;
}
export function endLens(ctx) {
  if (!open) return; open = false; VW = VIEW.W; LIFT = 0; kept.cv.cover = kept.was; kept = null; ctx.restore();
}
