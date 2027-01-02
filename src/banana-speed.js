/**
 * ความเร็วของมินิเกมต้นกล้วยซ่อนดาว — ค่าเดิม + ช่วงที่ปรับได้
 * ผู้ใช้ปรับเองที่ shuffle-lab.html แล้วกดบันทึก (ลง src/banana-speed-saved.js) ด่านจริงใช้ค่าชุดเดียวกัน
 */
import { SAVED_SPEED } from './banana-speed-saved.js';

export const SPEED_RANGE = {
  rate: { def: 0.72, min: 0.5, max: 1 },       // ความเร็วของเรื่องทั้งฉาก (1 = เวลาจริง) ผู้ใช้ขอให้ช้าลง ไม่ต้องรีบ (28 ธ.ค.)
  swapT: { def: 42, min: 36, max: 90, whole: true },   // เฟรมต่อการสลับครั้งแรก (มากกว่า = ช้ากว่า) · 42 = 1.0 วิ/ครั้ง ผู้ใช้เลือก 2 ม.ค. 2027 (เดิม 60)
  swaps: { def: 5, min: 3, max: 8, whole: true },      // สลับกี่ครั้ง
  time: { def: 10, min: 5, max: 20, whole: true },     // เวลาให้เลือกต้น (วินาที) หมดเวลา = ต้นกล้วยยึดดาวไป
};
/** รับเฉพาะค่าที่รู้จัก อยู่ในช่วง และต่างจากค่าเดิม */
export function cleanSpeed(o) {
  const out = {};
  for (const [k, r] of Object.entries(SPEED_RANGE)) {
    const n = o && typeof o === 'object' && Object.hasOwn(o, k) ? o[k] : null;
    if (typeof n !== 'number' || !Number.isFinite(n)) continue;
    const v = Math.max(r.min, Math.min(r.max, r.whole ? Math.round(n) : Math.round(n * 100) / 100));
    if (v !== r.def) out[k] = v;
  }
  return out;
}
export const fullSpeed = (o) => ({ ...Object.fromEntries(Object.entries(SPEED_RANGE).map(([k, r]) => [k, r.def])), ...cleanSpeed(o) });
export const SPEED_NOW = fullSpeed(SAVED_SPEED);
