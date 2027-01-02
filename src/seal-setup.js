/**
 * ค่าที่ผู้ใช้ปรับเองได้ของมินิเกมปลดผนึกดาว (ด่าน 4): บทพูด + จังหวะ · แบบเดียวกับ raft-setup.js
 * แก้ที่ seal-lab.html แล้วกดบันทึก (ลง src/seal-lines-saved.js / src/seal-speed-saved.js) ห้ามแก้ไฟล์ที่ผู้ใช้บันทึกไว้
 */
import { SAVED_SEAL_LINES } from './seal-lines-saved.js';
import { SAVED_SEAL_SPEED } from './seal-speed-saved.js';
import { LINE_MAX, readFrames, storyLife } from './banana-lines.js';
import { SPEED } from './config.js';

const RUN = SPEED.run;
/** ช่วงเปิดเรื่อง (เฟรมของเรื่อง): ดาวเริ่มตก · ลอยรอหน้าแท่น · แท่นตื่น · ดูดดาว · ปิดผนึก · หลังจากนั้นเดินเรื่องตามบทพูด (StarSeal.story) แล้วค่อยเริ่มจับเวลา · slow = กล้องหยุด · brake = น้องหยุด (ก่อนกล้องนิดหนึ่ง ภาพจึงเลื่อนไปให้เห็นแท่นครบ) */
export const SEAL_T = { star: 24, land: 80, wake: 108, pull: 126, shut: 178, slow: [60, 152], brake: [52, 140] };
/** ช่วงเงาราชากล้วย (เฟรมนับจากเริ่มฉาก) · เวลาหยุดรอก่อน fade จนราชาพูดครบทั้งสองประโยค */
export const KING_T = { quake: 0, rise: 46, eyes: 104, say: 124, fade: 404, calm: 456, brave: 492, go: 574, end: 644 };
/** ความเร็วที่ค่อย ๆ ลดจากเต็มเหลือศูนย์ในช่วง [a, b] → ระยะที่ไปได้ถึงเฟรม f */
export const glide = (f, [a, b]) => { const k = Math.max(0, Math.min(1, (f - a) / (b - a))); return RUN * (Math.min(f, a) + (b - a) * (k - k * k * k + (k ** 4) / 2)); };
/** ฉากเลื่อนไปกี่ px ตั้งแต่เริ่มจนกล้องหยุดสนิท */
export const SEAL_RUNIN = glide(1e4, SEAL_T.slow);

// ── บทพูด ── when = ตอนไหน · on = หัวข้อในหน้าแล็บ · เวลาค้างคิดจากความยาวข้อความ (storyLife) · max = พิมพ์ได้กี่ตัว
export const SEAL_SCRIPT = {
  star: { who: 'cat', when: 'เห็นดาวตก', text: 'เจ้าดาวความหวัง!' },
  trap: { who: 'cat', when: 'ดาวโดนดูดเข้าผนึก', text: 'อ๊ะ! ดาวโดนขังไว้ซะแล้ว' },
  help: { who: 'cat', when: 'ตั้งใจจะช่วยดาว', text: 'หนูต้องช่วยเจ้าดาว!' },
  odd: { who: 'cat', when: 'แท่นเริ่มส่งแสง', text: 'เอ๋ ดูเหมือนว่า...' },
  hint: { who: 'cat', when: 'ผลึกสว่างทีละอัน ก่อนเริ่มจับเวลา', text: 'จะต้องหมุนผลึก ส่งแสงไปหาเจ้าดาวเพื่อปลดปล่อยนะ', max: 70 },
  near: { who: 'cat', on: 'play', when: 'แสงถึงผลึกที่สาม', text: 'อีกอันเดียวเท่านั้น!' },
  yay: { who: 'cat', on: 'win', when: 'ได้ดาว', text: 'เย้! ช่วยเจ้าดาวไว้ได้อีกแล้ว!' },
  sad: { who: 'cat', on: 'lose', when: 'ผนึกปิดไป', text: 'เกือบช่วยได้แล้ว…' },
  king: { who: 'king', on: 'king', when: 'เงาราชากล้วยขู่', text: 'เจ้าคิดจริง ๆ หรือ… ว่าดวงดาวเล็ก ๆ เหล่านั้น จะเอาชนะข้าได้!', max: 90 },
  dare: { who: 'king', on: 'king', when: 'ราชากล้วยท้า', text: 'ถ้าแน่จริงก็มาเลยนังตัวน้อย', max: 90 },
  brave: { who: 'cat', on: 'king', when: 'เงาหายไป เห็นประตู', text: 'หนูไม่กลัวหรอก!' },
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
export const sealLineLife = (k) => storyLife(SEAL_LINES[k], SEAL_SCRIPT[k].on !== 'play');
/** ประโยคระหว่างเล่นรอไม่ได้ ต้องสั้น · ประโยคอื่นเรื่องหยุดรอจนอ่านจบ */
export const sealTooLong = (k) => readFrames(SEAL_LINES[k]) > (SEAL_SCRIPT[k].on === 'play' ? 180 : 340);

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
