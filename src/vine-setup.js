/**
 * ค่าที่ผู้ใช้ปรับเองได้ของมินิเกมเถาวัลย์ (ด่าน 2): บทพูด + จังหวะ
 * แก้ที่ swing-lab.html แล้วกดบันทึก (ลง src/vine-lines-saved.js / src/vine-speed-saved.js) ห้ามแก้ไฟล์ที่ผู้ใช้บันทึกไว้
 */
import { SAVED_VINE_LINES } from './vine-lines-saved.js';
import { SAVED_VINE_SPEED } from './vine-speed-saved.js';
import { cleanLine, seenLength } from './banana-lines.js';
import { SPEED } from './config.js';

/** น้องเริ่มชะลอ → หยุด (เฟรมของเรื่อง) กับระยะที่ฉากเลื่อนตั้งแต่เริ่มจนน้องหยุดสนิท — ลานมินิเกมในแมพใช้เผื่อที่โล่ง (weekly-map.js) */
export const VINE_SLOW = [96, 168];
export const VINE_RUNIN = SPEED.run * (VINE_SLOW[0] + VINE_SLOW[1]) / 2;

// ── บทพูด ── who = คนพูด · on = ฉากที่ได้ยิน (ไม่มี = ช่วงเปิดเรื่อง) · life = กล่องค้างกี่เฟรม · more = ข้อความยาวค้างเพิ่มได้อีกเท่านี้
export const VINE_SCRIPT = {
  stuck: { who: 'cat', when: 'ดาวตกลงมาติดเถา', text: 'ดาวติดเถาวัลย์!', life: 62, more: 10 },
  mine: { who: 'mob', when: 'แย่งดาวได้ หันมายิ้มเยาะ', text: 'ดาวนี้ของฉัน แบร่!', life: 70, more: 10 },
  last: { who: 'mob', on: 'play', when: 'โหนรอบสุดท้าย', text: 'รอบสุดท้ายแล้วนะ!', life: 66, more: 24 },
  oops: { who: 'mob', on: 'win', when: 'โดนคว้าดาว', text: 'อ๊ะ! ดาวของฉัน!', life: 52, more: 0 },
  yay: { who: 'cat', on: 'win', when: 'ได้ดาว', text: 'เย้! คว้าได้แล้ว!', life: 58, more: 16 },
  bye: { who: 'mob', on: 'lose', when: 'หัวเราะก่อนหนี', text: 'ช้าไปนะ ฮ่า ๆ!', life: 64, more: 6 },
  sad: { who: 'cat', on: 'lose', when: 'อดได้ดาว', text: 'เกือบได้แล้วเชียว…', life: 60, more: 10 },
};
export function cleanVineLines(o) {
  const out = {};
  for (const k of Object.keys(VINE_SCRIPT)) if (o && typeof o === 'object' && Object.hasOwn(o, k) && typeof o[k] === 'string') { const s = cleanLine(o[k]); if (s !== VINE_SCRIPT[k].text) out[k] = s; }
  return out;
}
/** คำที่ใช้จริงตอนนี้ (หน้าแล็บแก้สด ๆ ได้) */
export const VINE_LINES = {};
export function useVineLines(changed) { const o = cleanVineLines(changed); for (const k in VINE_SCRIPT) VINE_LINES[k] = o[k] ?? VINE_SCRIPT[k].text; }
useVineLines(SAVED_VINE_LINES);
export const vineLineLife = (k) => VINE_SCRIPT[k].life + Math.min(VINE_SCRIPT[k].more, Math.max(0, (seenLength(VINE_LINES[k]) - 17) * 3));
export const vineTooLong = (k) => seenLength(VINE_LINES[k]) > ((VINE_SCRIPT[k].life + VINE_SCRIPT[k].more) / 48) * 15;

// ── จังหวะ ──
export const VINE_RANGE = {
  rate: { def: 0.8, min: 0.5, max: 1, step: 0.01 },       // ความเร็วช่วงเปิดเรื่องกับตอนจบ (1 = เวลาจริง)
  period: { def: 2.7, min: 2, max: 3.6, step: 0.1 },      // วินาทีต่อการโหนไปกลับหนึ่งรอบ
  chances: { def: 3, min: 2, max: 5, step: 1 },           // โอกาสจริง (ไม่นับรอบแรกที่โหนให้ดูก่อน)
};
export function cleanVineSpeed(o) {
  const out = {};
  for (const [k, r] of Object.entries(VINE_RANGE)) {
    const n = o && typeof o === 'object' && Object.hasOwn(o, k) ? o[k] : null;
    if (typeof n !== 'number' || !Number.isFinite(n)) continue;
    const v = Math.max(r.min, Math.min(r.max, Math.round(Math.round(n / r.step) * r.step * 100) / 100));
    if (v !== r.def) out[k] = v;
  }
  return out;
}
export const fullVineSpeed = (o) => ({ ...Object.fromEntries(Object.entries(VINE_RANGE).map(([k, r]) => [k, r.def])), ...cleanVineSpeed(o) });
export const VINE_SPEED = fullVineSpeed(SAVED_VINE_SPEED);
