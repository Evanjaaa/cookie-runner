/**
 * ค่าที่ผู้ใช้ปรับเองได้ของมินิเกมปลดผนึกดาว (ด่าน 4): บทพูด + จังหวะ · แบบเดียวกับ raft-setup.js
 * แก้ที่ seal-lab.html แล้วกดบันทึก (ลง src/seal-lines-saved.js / src/seal-speed-saved.js) ห้ามแก้ไฟล์ที่ผู้ใช้บันทึกไว้
 */
import { SAVED_SEAL_LINES } from './seal-lines-saved.js';
import { SAVED_SEAL_SPEED } from './seal-speed-saved.js';
import { LINE_MAX, seenLength } from './banana-lines.js';
import { SPEED } from './config.js';

const RUN = SPEED.run;
/** ช่วงเปิดเรื่อง (เฟรมของเรื่อง): ดาวเริ่มตก · ลอยรอหน้าแท่น · แท่นตื่น · ดูดดาว · ปิดผนึก · แสงแรก · เริ่มเล่น · slow = กล้องหยุด · brake = น้องหยุด (ก่อนกล้องนิดหนึ่ง ภาพจึงเลื่อนไปให้เห็นแท่นครบ) */
export const SEAL_T = { star: 24, land: 80, wake: 108, pull: 126, shut: 178, light: 226, ready: 262, slow: [60, 152], brake: [52, 140] };
/** ช่วงเงาราชากล้วย (เฟรมนับจากเริ่มฉาก) */
export const KING_T = { quake: 0, rise: 46, eyes: 104, say: 124, fade: 336, calm: 388, brave: 424, go: 486, end: 556 };
/** ความเร็วที่ค่อย ๆ ลดจากเต็มเหลือศูนย์ในช่วง [a, b] → ระยะที่ไปได้ถึงเฟรม f */
export const glide = (f, [a, b]) => { const k = Math.max(0, Math.min(1, (f - a) / (b - a))); return RUN * (Math.min(f, a) + (b - a) * (k - k * k * k + (k ** 4) / 2)); };
/** ฉากเลื่อนไปกี่ px ตั้งแต่เริ่มจนกล้องหยุดสนิท */
export const SEAL_RUNIN = glide(1e4, SEAL_T.slow);

// ── บทพูด ── when = ตอนไหน · on = หัวข้อในหน้าแล็บ · life = กล่องค้างกี่เฟรม · more = ข้อความยาวค้างต่อได้อีกกี่เฟรม · max = พิมพ์ได้กี่ตัว
export const SEAL_SCRIPT = {
  star: { who: 'cat', when: 'เห็นดาวตก', text: 'ดาวแห่งความหวัง!', life: 50, more: 6 },
  trap: { who: 'cat', when: 'ดาวโดนดูดเข้าผนึก', text: 'อ๊ะ! ดาวโดนขังไว้!', life: 50, more: 4 },
  hint: { who: 'cat', on: 'play', when: 'เริ่มหมุนผลึก', text: 'หมุนผลึก ส่งแสงไปหาดาวกัน!', life: 96, more: 30 },
  near: { who: 'cat', on: 'play', when: 'แสงถึงผลึกที่สาม', text: 'อีกอันเดียวเท่านั้น!', life: 66, more: 20 },
  yay: { who: 'cat', on: 'win', when: 'ได้ดาว', text: 'เย้! ดาวเป็นอิสระแล้ว!', life: 66, more: 10 },
  sad: { who: 'cat', on: 'lose', when: 'ผนึกปิดไป', text: 'เกือบช่วยได้แล้ว…', life: 66, more: 10 },
  king: { who: 'king', on: 'king', when: 'เงาราชากล้วยขู่', text: 'เจ้าคิดจริง ๆ หรือ… ว่าดวงดาวเล็ก ๆ เหล่านั้น จะเอาชนะข้าได้!', life: 190, more: 10, max: 90 },
  brave: { who: 'cat', on: 'king', when: 'เงาหายไป เห็นประตู', text: 'หนูไม่กลัวหรอก!', life: 66, more: 10 },
};
const clean = (s, max = LINE_MAX) => [...String(s ?? '').replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, ' ').trim()].slice(0, max).join('').trim();
export const sealLineMax = (k) => SEAL_SCRIPT[k].max || LINE_MAX;
export function cleanSealLines(o) {
  const out = {};
  for (const k of Object.keys(SEAL_SCRIPT)) if (o && typeof o === 'object' && Object.hasOwn(o, k) && typeof o[k] === 'string') { const s = clean(o[k], sealLineMax(k)); if (s !== SEAL_SCRIPT[k].text) out[k] = s; }
  return out;
}
/** คำที่ใช้จริงตอนนี้ (หน้าแล็บแก้สด ๆ ได้) */
export const SEAL_LINES = {};
export function useSealLines(changed) { const o = cleanSealLines(changed); for (const k in SEAL_SCRIPT) SEAL_LINES[k] = o[k] ?? SEAL_SCRIPT[k].text; }
useSealLines(SAVED_SEAL_LINES);
export const sealLineLife = (k) => SEAL_SCRIPT[k].life + Math.min(SEAL_SCRIPT[k].more, Math.max(0, (seenLength(SEAL_LINES[k]) - 17) * 3));
export const sealTooLong = (k) => seenLength(SEAL_LINES[k]) > ((SEAL_SCRIPT[k].life + SEAL_SCRIPT[k].more) / 48) * 15;

// ── จังหวะ ──
export const SEAL_RANGE = {
  rate: { def: 0.85, min: 0.5, max: 1.1, step: 0.01 },     // ความเร็วเนื้อเรื่อง (1 = เวลาจริง)
  time: { def: 14, min: 10, max: 24, step: 1 },            // เวลาหมุนผลึก (วินาที)
};
export function cleanSealSpeed(o) {
  const out = {};
  for (const [k, r] of Object.entries(SEAL_RANGE)) {
    const n = o && typeof o === 'object' && Object.hasOwn(o, k) ? o[k] : null;
    if (typeof n !== 'number' || !Number.isFinite(n)) continue;
    const v = Math.max(r.min, Math.min(r.max, Math.round(Math.round(n / r.step) * r.step * 100) / 100));
    if (v !== r.def) out[k] = v;
  }
  return out;
}
export const fullSealSpeed = (o) => ({ ...Object.fromEntries(Object.entries(SEAL_RANGE).map(([k, r]) => [k, r.def])), ...cleanSealSpeed(o) });
export const SEAL_SPEED = fullSealSpeed(SAVED_SEAL_SPEED);
