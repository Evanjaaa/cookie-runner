// src/town/feed/cat-sprites.js — แปลงน้องจิบิท่านั่งเป็นภาพเก็บไว้ในเครื่อง แล้วแปะซ้ำ (ผู้ใช้ 17 ธ.ค. 2026 "วาดสดแล้วแลค")
// ภาพสร้างจาก drawChibi ตัวจริงตอนใช้ครั้งแรก ไม่มีไฟล์ให้โหลด — แก้ดีไซน์น้องใน chibi.js แล้วภาพเปลี่ยนตามเอง ไม่ต้องแปลงใหม่
// หายใจ/หางแกว่ง = 16 ภาพ เล่นไป-กลับ (ต่อกันเนียน) · ตา ปาก หู ทิศมอง ปัดเป็นขั้น · สร้างภาพใหม่ไม่เกิน 1 ภาพต่อเฟรม ระหว่างรอใช้ภาพก่อนหน้า
import { drawChibi } from '../../render/chibi.js';

export const BOX_W = 420, BOX_H = 440, FOOT = 420, PAD = 34;   // กรอบตัว (หน่วยจิบิ) · เส้นเท้า · ขอบเผื่อเงา
const STEPS = 16, MAX = 190;
const store = new Map();
let tmp = null, budget = 1;
export const spriteStats = { made: 0 };   // วัดผล: สร้างภาพไปแล้วกี่ครั้ง
/** เริ่มเฟรมใหม่ */
export const tickSprites = () => { budget = 1; };
export const clearSprites = () => store.clear();

const q = (v, n) => Math.round(v * n) / n;
/**
 * ภาพของน้องตอนนี้ → { cv } หรือ null · mem = ที่จำภาพล่าสุดของตัวนี้
 * o: { look, t (เฟรม 60/วิ), px (พิกเซลจริงต่อหน่วยจิบิ), sleep, right, shadow, ear, open, mouth, gaze {x,y}, puppy }
 */
export function catSprite(mem, o) {
  const half = o.sleep ? 120 : 75, from = o.sleep ? 60 : 37.5, ph = (o.t % (half * 2)) / half, b0 = Math.round((ph < 1 ? ph : 2 - ph) * (STEPS - 1));
  let open = o.open ?? 1, ear = o.ear || 0;
  if (!o.sleep && o.open == null) { const d = Math.abs((o.t % 250) - 232); if (d < 7) open = d < 3 ? 0 : 0.5; const e = o.t % 420; if (e < 18) ear += Math.sin((e / 18) * Math.PI) * 0.1; }
  const g = o.gaze ? [q(o.gaze.x, 2), q(o.gaze.y, 2)] : null, m = q(o.mouth || 0, 4), er = q(ear, 20), px = Math.round(o.px * 100) / 100;
  const b = m || er || open < 1 || o.puppy ? b0 & ~1 : b0;   // กำลังทำหน้า/จ้องข้าว = ขยับตัว 8 ขั้นพอ (ภาพที่ต้องเก็บน้อยลงครึ่งหนึ่ง)
  const key = [o.look, px, o.sleep ? 1 : 0, o.right ? 1 : 0, o.shadow ? 1 : 0, b, open, m, er, g, o.puppy ? 1 : 0].join('|');
  if (import.meta.env?.DEV && window.__noSprite) store.clear(), budget = 9;   // เทียบกับวาดสดทุกเฟรม (ทดสอบเท่านั้น)
  let e = store.get(key);
  if (e) { store.delete(key); store.set(key, e); return (mem.last = e); }
  if (budget <= 0 && mem.last && mem.last.look === o.look) return mem.last;
  budget--; spriteStats.made++;
  const P = PAD * px, W = Math.ceil(BOX_W * px + P * 2), H = Math.ceil(BOX_H * px + P * 2);
  tmp ??= document.createElement('canvas'); if (tmp.width !== W || tmp.height !== H) { tmp.width = W; tmp.height = H; }
  const c = tmp.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(px, 0, 0, px, P, P);
  drawChibi(c, BOX_W / 2, FOOT, 1, { view: 'sit', look: o.look, t: from + (b / (STEPS - 1)) * half, act: o.sleep ? 'sleep' : 'idle', faceRight: !!o.right, fx: { ear: er, ...(o.sleep ? {} : { open }), mouth: m, ...(g ? { gaze: { x: g[0], y: g[1] }, puppy: o.puppy ? 1 : 0 } : {}) } });
  const cv = store.size >= MAX ? store.get(store.keys().next().value).cv : document.createElement('canvas');
  if (store.size >= MAX) store.delete(store.keys().next().value);
  cv.width = W; cv.height = H;
  const d = cv.getContext('2d'); if (o.shadow) { d.shadowColor = 'rgba(88,44,128,.34)'; d.shadowBlur = o.shadow; d.shadowOffsetY = o.shadow / 4; }   // เงาขอบตัวอบรวมในภาพ (เดิมเบลอใหม่ทุกเฟรม)
  d.drawImage(tmp, 0, 0);
  e = { cv, px, look: o.look }; store.set(key, e);
  return (mem.last = e);
}
