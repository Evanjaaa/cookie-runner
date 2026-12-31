// src/town/picnic/bake.js — ภาพชิ้นย่อยของลานปิกนิกที่ต้องหมุน/แกว่งสด: อบลงผ้าใบของตัวเองครั้งเดียว แล้วแปะซ้ำทุกเฟรม
//   (cached() ใน world.js ใช้ตอนกำลังหมุนภาพไม่ได้ เพราะอ่านสเกลจากแกนเดียว)
import { litImage } from '../lit-hook.js';
const store = new Map();
if (import.meta.env?.DEV && typeof window !== 'undefined') window.__bakes = store;   // ทดสอบ (dev): วัดกรอบภาพ
/** ภาพชิ้น key กรอบ [x, y, w, h] (หน่วยวาด) ที่ความละเอียด k จุดต่อหน่วย — สเกลจอเปลี่ยน = อบใหม่ */
export function bake(key, box, k, draw) {
  let e = store.get(key);
  if (!e || Math.abs(e.k - k) > 0.01) {
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.ceil(box[2] * k)); cv.height = Math.max(1, Math.ceil(box[3] * k));
    const c = cv.getContext('2d');
    c.scale(k, k); c.translate(-box[0], -box[1]); c.lineCap = c.lineJoin = 'round';
    draw(c);
    store.set(key, (e = { cv, k, box, key }));
  }
  return e;
}
/** ทิ้งภาพที่อบไว้ทั้งหมด (หน้าจัดเมืองถ่ายภาพหลายขนาด) */
export const clearBakes = () => { for (const e of store.values()) e.cv.width = 0; store.clear(); };
export const baked = (key, k) => { const e = store.get(key); return !!e && Math.abs(e.k - k) <= 0.01; };
export const put = (c, e) => c.drawImage(litImage(c, e.key, ...e.box, e.cv), ...e.box);
/** จุดจอต่อหน่วยวาดตอนนี้ (หมุนอยู่ก็อ่านถูก) ไม่เกิน max */
export const scaleOf = (c, max = 3.2) => { const m = c.getTransform(); return Math.min(max, Math.hypot(m.a, m.b)); };
/** สุ่มแบบได้ชุดเดิมทุกครั้ง (ภาพต้องเหมือนกันทุกเครื่อง) */
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
