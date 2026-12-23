// src/town/cafe/menu.js
// ─────────────────────────────────────────────────────────────
// เมนูลานอาหารเหมียว (ผู้ใช้ 22 ธ.ค. 2026) — ข้อมูลล้วน ไม่มีภาพ ใช้ร่วมกันทั้งเกมและห้องออนไลน์ (realtime/)
//   ชื่อเมนู/ลักษณะตามที่ผู้ใช้กำหนด · ราคาเป็นค่าตั้งต้น ยังรอยืนยัน — แก้แล้วต้องแก้ใน supabase/town-cafe.sql ให้ตรงกัน
//   สั่งได้หมวดละ 1 อย่างต่อคนต่อรอบ (อาหาร 1 + เครื่องดื่ม 1 + ของกินเล่น 1)
// ─────────────────────────────────────────────────────────────
export const CATS = [
  { id: 'main', name: 'อาหาร', eat: 15000, bites: 6 },
  { id: 'drink', name: 'เครื่องดื่ม', eat: 9600, bites: 4 },
  { id: 'snack', name: 'ของกินเล่น', eat: 11500, bites: 5 },
];
export const MENU = [
  { id: 'omurice', cat: 'main', name: 'ข้าวไข่ห่มเหมียว', desc: 'ข้าวห่อไข่นุ่ม ๆ แต้มซอสรูปอุ้งเท้าแมว', price: 280 },
  { id: 'salmon', cat: 'main', name: 'ข้าวแซลมอนย่างพระอาทิตย์', desc: 'แซลมอนย่างหอม ๆ กับข้าวปั้นหัวแมว', price: 380 },
  { id: 'curry', cat: 'main', name: 'ข้าวแกงกะหรี่เหมียวหลับ', desc: 'ข้าวปั้นรูปแมวนอนหลับในแกงกะหรี่', price: 320 },
  { id: 'ebi', cat: 'main', name: 'ข้าวกุ้งกรอบหางเหมียว', desc: 'กุ้งทอดกรอบ จัดหางเป็นรูปหัวใจ', price: 350 },
  { id: 'steak', cat: 'main', name: 'ข้าวสเต๊กดาวแห่งความสุข', desc: 'สเต๊กเนื้อนุ่มกับไข่ดาวรูปดวงดาว', price: 450 },
  { id: 'strawmilk', cat: 'drink', name: 'นมสตรอว์เบอร์รีอุ้งชมพู', desc: 'นมสตรอว์เบอร์รีกับฟองนมรูปอุ้งเท้า', price: 150 },
  { id: 'soda', cat: 'drink', name: 'โซดาดวงดาว', desc: 'โซดาสีฟ้าใสกับเยลลีรูปดาว', price: 120 },
  { id: 'cocoa', cat: 'drink', name: 'โกโก้เหมียวอุ่นใจ', desc: 'โกโก้อุ่น ๆ กับมาร์ชเมลโลว์หัวแมว', price: 160 },
  { id: 'peach', cat: 'drink', name: 'ชาพีชเมฆสีชมพู', desc: 'ชาพีชสีชมพูอมส้มกับเนื้อพีช', price: 140 },
  { id: 'moon', cat: 'drink', name: 'นมน้ำผึ้งพระจันทร์', desc: 'นมน้ำผึ้งสีครีมทอง ฟองนมรูปพระจันทร์', price: 150 },
  { id: 'pancake', cat: 'snack', name: 'แพนเค้กอุ้งเท้าเหมียว', desc: 'แพนเค้กรูปอุ้งเท้า ราดน้ำผึ้งและสตรอว์เบอร์รี', price: 220 },
  { id: 'fries', cat: 'snack', name: 'มันฝรั่งทอดดวงดาว', desc: 'มันฝรั่งทอดรูปดาวกับซอสจิ้ม', price: 160 },
  { id: 'taiyaki', cat: 'snack', name: 'ขนมปลาทองไส้ครีม', desc: 'ขนมอบรูปปลาทองสอดไส้คัสตาร์ด', price: 180 },
  { id: 'cake', cat: 'snack', name: 'เค้กสตรอว์เบอร์รีเหมียวฟู', desc: 'เค้กสตรอว์เบอร์รีแต่งครีมรูปหน้าแมว', price: 240 },
  { id: 'mochi', cat: 'snack', name: 'โมจิเหมียวสามสี', desc: 'รสสตรอว์เบอร์รี นมสด และมัทฉะ', price: 200 },
];
const BY_ID = Object.fromEntries(MENU.map((m) => [m.id, m]));
const CAT_BY = Object.fromEntries(CATS.map((c) => [c.id, c]));
export const dish = (id) => (Object.hasOwn(BY_ID, id) ? BY_ID[id] : null);
export const catOf = (id) => CAT_BY[dish(id)?.cat] || null;
export const priceOf = (ids) => (ids || []).reduce((a, id) => a + (dish(id)?.price || 0), 0);
/** รายการที่สั่งได้จริง: รู้จักทุกอย่าง · หมวดละไม่เกิน 1 · เรียง อาหาร → เครื่องดื่ม → ของกินเล่น · ไม่ผ่าน = null */
export function cleanOrder(ids) {
  if (!Array.isArray(ids) || ids.length > CATS.length) return null;
  const out = [];
  for (const c of CATS) {
    const hit = ids.filter((id) => dish(id)?.cat === c.id);
    if (hit.length > 1) return null;
    out.push(...hit);
  }
  return out.length === ids.length ? out : null;
}
