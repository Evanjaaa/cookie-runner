// src/town/bath/logic.js — กติกาของหน้าอาบน้ำ (ไม่แตะหน้าจอ · ทดสอบด้วย Node ได้)
// ผู้ใช้ 17 ธ.ค. 2026: สบู่ก้อน 1 ก้อน = 20 ครั้ง · สบู่เหลว 1 ขวด = 50 ครั้ง · 1 ครั้ง = น้อง 1 ตัว · อาบพร้อมกันหลายตัวใช้สบู่อย่างเดียวกันทั้งอ่าง
import { needNow, ACTIONS, NEEDS } from '../../cats.js';
import { SOAPS, LEGACY } from '../../soaps.js';

/** ของที่ใช้อาบได้ทั้งหมด (แชมพูหอมขวดเก่าที่ซื้อไว้ก่อนหน้านี้ยังใช้ได้ ขวดละ 1 ครั้ง) */
export const ALL = [...SOAPS, LEGACY];

/** ของในกระเป๋า n ครั้ง → { n ครั้งทั้งหมด · pcs กี่ก้อน/ขวด · open ครั้งที่เหลือของชิ้นที่ใช้อยู่ · frac 0..1 · fresh ชิ้นบนสุดยังไม่เคยใช้ } */
export function stockOf(s, n, openedAt = null) {
  n = Math.max(0, Math.floor(Number(n) || 0));
  const pcs = Math.ceil(n / s.uses), open = n ? n - (pcs - 1) * s.uses : 0;
  return { n, pcs, open, frac: open / s.uses, fresh: n > 0 && open === s.uses && openedAt !== n };
}
/** อาบรอบนี้ใช้ need ครั้ง ต้องแกะชิ้นใหม่ไหม (ชิ้นเดิมหมดพอดีหรือไม่พอ ก็แกะชิ้นใหม่ต่อเลย) */
export const needsNew = (s, n, need, openedAt) => { const q = stockOf(s, n, openedAt); return openedAt !== n && (q.fresh || (q.open < need && q.pcs > 1)); };   // openedAt === n = แกะไว้แล้วแต่ออกกลางคัน ไม่ต้องแกะซ้ำ

/** อีกกี่นาทีน้องถึงจะมอม (ความสะอาดต่ำกว่าเกณฑ์ที่การอาบน้ำนับ) · 0 = อาบได้แล้ว */
export function waitMin(cat) {
  const v = needNow(cat, 'clean'), over = v - ACTIONS.bathe.below;
  return over < 0 ? 0 : Math.max(1, Math.ceil((over / (NEEDS.clean.perHour * (cat.cleanSlow ? 0.5 : 1))) * 60));
}
export function stateOf(cat) {
  const clean = Math.round(needNow(cat, 'clean')), wait = waitMin(cat);
  return { st: wait ? 'wait' : 'ok', wait, clean };
}
/** 95 → "1 ชม. 35 นาที" */
export function fmtWait(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} ชม.${m && h < 10 ? ` ${m} นาที` : ''}` : `${m} นาที`;
}
export const cleanWord = (v) => (v < 25 ? 'มอมแมมมาก' : v < 45 ? 'ตัวมอมแล้ว' : v < 60 ? 'เริ่มมอมแล้ว' : 'ยังสะอาดอยู่');
