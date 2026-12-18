// src/town/feed/logic.js — กติกาของหน้าให้อาหาร (ไม่แตะหน้าจอ · ทดสอบด้วย Node ได้)
// ผู้ใช้ 17 ธ.ค. 2026: กล่องเล็ก 1 กก. = 10 ถ้วย · กล่องกลาง 3 กก. = 30 ถ้วย · 1 ถ้วย = 1 มื้อของน้อง 1 ตัว · ปลา 1 ตัว = 2 มื้อ
import { needNow, dayChecklist, dishOf, ACTIONS, NEEDS } from '../../cats.js';

/** ข้าวหนึ่งถ้วย (กรัม) — 1 กก. ÷ 10 ถ้วย */
export const CUP_G = 100;

/**
 * เมนูในกระเป๋าคลังอาหาร
 *   id    = ของในกระเป๋า (wallet) · dish = อาหารที่ไปอยู่ในชามในห้อง · aff = ความผูกพันต่อมื้อ (ตรงกับ FOODS ใน cats.js)
 *   kind  = 'pour' กล่องข้าวเม็ด (cups ถ้วยต่อกล่อง) · 'cut' หั่นแบ่ง (parts มื้อต่อชิ้น)
 * เพิ่มกล่องขนาดใหม่ = เพิ่มแถวที่นี่ + สินค้าใน shop.js + ภาพถุงใน tools/feed-art/items.js
 */
export const MENU = [
  { id: 'kibble', kind: 'pour', dish: 'kibble', aff: 1, name: 'ข้าวเม็ดกรุบกรอบ', box: 'กล่องเล็ก 1 กก.', cups: 10, art: 'pouch-s' },
  { id: 'kibblem', kind: 'pour', dish: 'kibble', aff: 1, name: 'ข้าวเม็ดกรุบกรอบ', box: 'กล่องกลาง 3 กก.', cups: 30, art: 'pouch-m' },
  { id: 'fish', kind: 'cut', dish: 'fish', aff: 3, name: 'ปลาทูนึ่ง', box: '1 ตัว แบ่งได้ 2 มื้อ', unit: 'ตัว', parts: 2, art: 'fish' },
  { id: 'salmon', kind: 'cut', dish: 'salmon', aff: 5, name: 'แซลมอนชิ้นโต', box: '1 ชิ้น แบ่งได้ 2 มื้อ', unit: 'ชิ้น', parts: 2, art: 'salmon' },
];
export const menuOf = (id) => MENU.find((m) => m.id === id) || null;

/**
 * ของเหลือเท่าไร → { n ชิ้น/ถ้วยในกระเป๋า · half มื้อที่หั่นแล้วค้างอยู่ · meals ทำได้อีกกี่มื้อ
 *   · (pour) boxes กล่องทั้งหมด · openCups ถ้วยที่เหลือในกล่องที่เปิดอยู่ }
 */
export function stockOf(m, n, half = 0) {
  n = Math.max(0, Math.floor(Number(n) || 0));
  if (m.kind === 'pour') {
    const boxes = Math.ceil(n / m.cups);
    return { n, half: 0, meals: n, boxes, openCups: n ? n - (boxes - 1) * m.cups : 0 };
  }
  half = Math.max(0, Math.min(m.parts - 1, Math.floor(Number(half) || 0)));
  return { n, half, meals: n * m.parts + half };
}

/**
 * กล่องที่กำลังเท ระหว่างเท: ถ้วยทั้งหมด cups หักไปแล้ว g กรัม
 * → { gram กรัมที่เหลือในกล่องนี้ · meals มื้อเต็มที่ยังเทได้จากกล่องนี้ · frac 0..1 เหลือเท่าไรของกล่อง · more กล่องใหม่ที่ยังไม่แกะ }
 */
export function boxNow(m, cups, g = 0) {
  const full = m.cups * CUP_G, all = Math.max(0, cups * CUP_G - g);
  if (all <= 0.5) return { gram: 0, meals: 0, frac: 0, more: 0 };
  const more = Math.ceil((all - 0.5) / full) - 1, gram = all - more * full;
  return { gram: Math.round(gram), meals: Math.floor((gram + 0.5) / CUP_G), frac: Math.min(1, gram / full), more };
}

/** อีกกี่นาทีน้องถึงจะหิว (ค่าอิ่มลดต่ำกว่าเกณฑ์ที่การให้อาหารนับเป็นมื้อ) · 0 = หิวแล้ว */
export function waitMin(cat) {
  const v = needNow(cat, 'food'), over = v - ACTIONS.feed.below;
  return over < 0 ? 0 : Math.max(1, Math.ceil((over / NEEDS.food.perHour) * 60));
}
/** 95 → "1 ชม. 35 นาที" */
export function fmtWait(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return h ? `${h} ชม.${m ? ` ${m} นาที` : ''}` : `${m} นาที`;
}

/** มื้อของวันนี้ → { done, goal, left } */
export function mealsToday(cat) {
  const r = dayChecklist(cat).rows.find((q) => q.key === 'feed') || { done: 0, goal: 2 };
  return { done: r.done, goal: r.goal, left: r.goal - r.done };
}

/** สถานะของน้องในหน้าเลือก: 'ok' เลือกได้ · 'dish' ในชามยังมีข้าว · 'wait' ยังอิ่มอยู่ (คูลดาวน์) */
export function stateOf(cat) {
  if (dishOf(cat)) return { st: 'dish', wait: 0 };
  const wait = waitMin(cat);
  return wait ? { st: 'wait', wait } : { st: 'ok', wait: 0 };
}
