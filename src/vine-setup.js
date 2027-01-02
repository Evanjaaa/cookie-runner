/**
 * ค่าที่ผู้ใช้ปรับเองได้ของมินิเกมเถาวัลย์ (ด่าน 2): บทพูด + จังหวะ
 * แก้ที่ swing-lab.html แล้วกดบันทึก (ลง src/vine-lines-saved.js / src/vine-speed-saved.js) ห้ามแก้ไฟล์ที่ผู้ใช้บันทึกไว้
 */
import { SAVED_VINE_LINES } from './vine-lines-saved.js';
import { SAVED_VINE_SPEED } from './vine-speed-saved.js';
import { cleanLine, readFrames, storyLife } from './banana-lines.js';
import { SPEED } from './config.js';

/** น้องเริ่มชะลอ → หยุด (เฟรมของเรื่อง) กับระยะที่ฉากเลื่อนตั้งแต่เริ่มจนน้องหยุดสนิท — ลานมินิเกมในแมพใช้เผื่อที่โล่ง (weekly-map.js) */
export const VINE_SLOW = [96, 168];
export const VINE_RUNIN = SPEED.run * (VINE_SLOW[0] + VINE_SLOW[1]) / 2;

// ── บทพูด ── who = คนพูด · on = ฉากที่ได้ยิน (ไม่มี = ช่วงเปิดเรื่อง) · เวลาค้างคิดจากความยาวข้อความ (storyLife)
export const VINE_SCRIPT = {
  stuck: { who: 'cat', when: 'ดาวตกลงมาติดเถา', text: 'ดาวติดเถาวัลย์!' },
  saw: { who: 'mob', when: 'โผล่มาคว้าดาวไป', text: 'อะไรกัน! ฉันเห็นก่อนเน้อ' },
  mine: { who: 'mob', when: 'ถือดาวอวด', text: 'ดาวนี้ต้องเป็นของฉัน เจ้าแมวเน่า!' },
  bleh: { who: 'mob', when: 'แลบลิ้นใส่', text: 'แบร่!' },
  back: { who: 'cat', when: 'ทวงดาวคืน', text: 'เอาคืนมานะ เจ้ากล้วย!' },
  never: { who: 'mob', when: 'ไม่ยอมคืน ก่อนเริ่มแกว่ง', text: 'จ้างให้ก็ไม่คืน ฮี้ๆๆ' },
  last: { who: 'mob', on: 'play', when: 'น้องพลาดครบแล้ว เหลือกดอีกครั้งเดียว', text: 'ครั้งสุดท้ายแล้วนะ!' },
  oops: { who: 'mob', on: 'win', when: 'โดนคว้าดาว', text: 'อ๊ะ! ดาวของฉัน!' },
  yay: { who: 'cat', on: 'win', when: 'ได้ดาว', text: 'เย้! คว้าได้แล้ว!' },
  bye: { who: 'mob', on: 'lose', when: 'หัวเราะก่อนหนี', text: 'ช้าไปนะ ฮ่า ๆ!' },
  sad: { who: 'cat', on: 'lose', when: 'อดได้ดาว', text: 'เกือบได้แล้วเชียว…' },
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
export const vineLineLife = (k) => storyLife(VINE_LINES[k], VINE_SCRIPT[k].on !== 'play');
export const vineTooLong = (k) => readFrames(VINE_LINES[k]) > 180;

// ── จังหวะ ──
export const VINE_RANGE = {
  rate: { def: 0.8, min: 0.5, max: 1, step: 0.01 },       // ความเร็วช่วงเปิดเรื่องกับตอนจบ (1 = เวลาจริง)
  period: { def: 1.8, min: 1.2, max: 3, step: 0.1 },      // วินาทีต่อการแกว่งไปกลับหนึ่งรอบ (เดิม 2.7 · ผู้ใช้ 2 ม.ค. 2027: แกว่งเร็วขึ้น)
  sweep: { def: 0.9, min: 0.5, max: 1.6, step: 0.05 },    // แถบจับจังหวะ: กล้วยวิ่งจากปลายหนึ่งถึงอีกปลายกี่วินาที
  zone: { def: 0.24, min: 0.14, max: 0.4, step: 0.02 },   // ช่องแดงกว้างกี่ส่วนของทั้งหลอด
  time: { def: 20, min: 10, max: 40, step: 1 },           // เวลาแย่งดาวคืน (วินาที) หมดเวลา = ไม่ได้ดาวคืน
  misses: { def: 3, min: 1, max: 5, step: 1 },            // พลาดได้กี่ครั้ง (พลาดเกินนี้ = ไม่ได้ดาวคืน)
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
