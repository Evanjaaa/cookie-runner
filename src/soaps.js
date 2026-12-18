// src/soaps.js — สบู่อาบน้ำน้องแมว 5 กลิ่น 5 สี × 2 แบบ (ผู้ใช้ 17 ธ.ค. 2026)
//   สบู่ก้อน 1 ก้อน = อาบได้ 20 ครั้ง (ก้อนใหม่ต้องแกะกล่องก่อน) · สบู่เหลว 1 ขวด = 50 ครั้ง · 1 ครั้ง = น้อง 1 ตัว 1 รอบ · ก้อนถูกกว่าขวด
// ในกระเป๋านับเป็น "จำนวนครั้ง" (ซื้อ 1 ก้อน = +20) เหมือนข้าวเม็ดที่นับเป็นถ้วย — ไม่ต้องมีคำสั่งใหม่ฝั่งเซิร์ฟเวอร์
// ใช้ร่วมกัน: ร้าน (shop.js) · ไอคอน (render/items.js) · หน้าอาบน้ำ (town/bath/) · ตัววาดภาพ (tools/bath-art/)
// เพิ่มกลิ่น = เพิ่มแถวที่นี่ + node tools/bake-bath-art.mjs + แถวใน supabase/town.sql
export const SCENTS = [
  { id: 'rose', name: 'กุหลาบ', color: 'แดงชมพู', c: ['#FFB9C9', '#F9839F', '#D9486D'] },
  { id: 'lav', name: 'ลาเวนเดอร์', color: 'ม่วง', c: ['#DCCBFC', '#B294F0', '#7E57CC'] },
  { id: 'sea', name: 'ทะเลใส', color: 'ฟ้า', c: ['#BFE8FA', '#7DC8EE', '#3F92CC'] },
  { id: 'peach', name: 'ส้มพีช', color: 'ส้ม', c: ['#FFDDBB', '#FDB377', '#E07F36'] },
  { id: 'apple', name: 'แอปเปิล', color: 'เขียว', c: ['#D6F2BE', '#A2DB84', '#5EA947'] },
];
export const scentOf = (id) => SCENTS.find((s) => s.id === id) || SCENTS[0];

export const BAR_USES = 20, LIQ_USES = 50;
export const BAR_PRICE = 600, LIQ_PRICE = 1800;

/** รายการทั้งหมด: { id ของในกระเป๋า + ไอคอน · kind 'bar' | 'liq' · scent · uses ครั้งต่อชิ้น · aff ความผูกพัน } */
export const SOAPS = [
  ...SCENTS.map((s) => ({ id: `soap${s.id}`, kind: 'bar', scent: s.id, uses: BAR_USES, aff: 1, name: `สบู่ก้อนกลิ่น${s.name}`, unit: 'ก้อน', price: BAR_PRICE })),
  ...SCENTS.map((s) => ({ id: `liq${s.id}`, kind: 'liq', scent: s.id, uses: LIQ_USES, aff: 2, name: `สบู่เหลวกลิ่น${s.name}`, unit: 'ขวด', price: LIQ_PRICE })),
];
export const soapOf = (id) => SOAPS.find((s) => s.id === id) || (id === LEGACY.id ? LEGACY : null);
/** ในกระเป๋านับเป็นจำนวนครั้ง → โชว์เป็นกี่ก้อน/ขวด (ของอื่น = จำนวนเดิม) */
export const pieces = (id, n) => { const s = soapOf(id); return s && s.uses > 1 ? Math.ceil(n / s.uses) : n; };
/** "ใช้ได้อีก 37 ครั้ง" (ของอื่น = '') */
export const usesText = (id, n) => ((soapOf(id)?.uses || 1) > 1 ? `ใช้ได้อีก ${n} ครั้ง` : '');
/** แชมพูหอมขวดเก่า (เลิกขายแล้ว) — คนที่ซื้อไว้ยังใช้ในหน้าอาบน้ำได้ ขวดละ 1 ครั้ง */
export const LEGACY = { id: 'shampoo', kind: 'liq', scent: 'rose', uses: 1, aff: 3, name: 'แชมพูหอม', unit: 'ขวด', old: true };
