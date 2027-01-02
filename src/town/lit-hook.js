// src/town/lit-hook.js — จุดต่อของแสงเมืองแบบใหม่ (town-sun.js · 31 ธ.ค. 2026)
//   ตัวแปะภาพนิ่งทุกตัว (cached ใน world.js · put ใน picnic/bake.js) บอกว่ากำลังจะแปะชิ้นไหน ที่กรอบไหน
//   → ทอดเงาลงพื้นก่อนแปะ + จำไว้บังลำแสง + คืนภาพที่อาบแดดแล้วของชิ้นนั้นให้แปะแทน · null = แบบเดิม ไม่ทำอะไรเลย
export const LIT = { on: null };
/** ภาพที่จะแปะจริงของชิ้น key กรอบ x, y, w, h (แบบเดิม = ภาพเดิม) */
export const litImage = (c, key, x, y, w, h, cv) => (LIT.on ? LIT.on(c, key, x, y, w, h, cv) : cv);
