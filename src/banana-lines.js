/**
 * บทพูดของมินิเกมต้นกล้วยซ่อนดาว — คำเดิม + คนพูด + เวลาที่กล่องค้าง
 * ผู้ใช้แก้คำเองได้ที่ shuffle-lab.html ปุ่ม "แก้บทพูด" (บันทึกลง src/banana-lines-saved.js) ห้ามแก้ไฟล์ที่ผู้ใช้บันทึกไว้
 *
 *   who  = 'cat' น้องแมว · 'tree' ต้นกล้วย      on = ฉากที่ได้ยิน (ไม่มี = ช่วงเปิดเรื่อง · 'right'/'wrong' = หลังเลือก)
 *   เวลาที่กล่องค้างคิดเองจากความยาวข้อความ (storyFrames) เนื้อเรื่องหยุดรอจนอ่านจบก่อนขึ้นประโยคถัดไป (ผู้ใช้ 1 ม.ค. 2027: อ่านไม่ทัน)      stay = ค้างไว้จนกว่าจะเลือก
 */
import { SAVED_LINES } from './banana-lines-saved.js';

export const LINE_MAX = 48;      // ตัวอักษรต่อประโยค (ยาวกว่าหนึ่งบรรทัดจะแบ่งเป็นสองบรรทัดให้เอง)
export const SCRIPT = {
  seeStar: { who: 'cat', when: 'ดาวตก วิ่งไปเก็บ', text: 'นั่นดาวความหวัง!' },
  quake: { who: 'cat', when: 'ดินสั่น ตกใจ', text: 'เอ๊ะ! ทำไมดินสั่น!' },
  want: { who: 'tree', when: 'ผุดขึ้นมาเห็นดาว', text: 'ดาว! ฉันอยากได้พอดี' },
  got: { who: 'tree', when: 'คว้าดาวได้', text: 'จับได้แล้ว ฮ่าๆ!' },
  hold: { who: 'tree', when: 'กอดดาวที่กำลังดิ้น', text: 'อย่าดิ้นสิ! ดาวน้อย' },
  giveBack: { who: 'cat', when: 'ดาวจมเข้าตัวต้น', text: 'เอาดาวคืนมานะ!' },
  never: { who: 'tree', when: 'ไม่ยอมคืน', text: 'ไม่คืนหรอก!' },
  how: { who: 'cat', when: 'ถามว่าต้องทำยังไง', text: 'ต้องทำยังไงถึงจะคืนให้หนู' },
  wantBack: { who: 'tree', when: 'ถามกลับ', text: 'อยากได้คืนหรอ?' },
  play: { who: 'tree', when: 'ชวนเล่นเกม อีก 2 ต้นโผล่', text: 'งั้นก็เล่นเกมซะ!' },
  guess: { who: 'tree', when: 'ท้าให้ทาย', text: 'ทายสิ ดาวอยู่กับใคร?' },
  accept: { who: 'cat', when: 'รับคำท้า ก่อนสลับที่', text: 'ได้เลย หนูจะเล่น!' },
  watch: { who: 'cat', when: 'เริ่มสลับที่', text: 'ต้องมองตามให้ทัน!' },
  caught: { who: 'tree', on: 'right', when: 'โดนจับได้', text: 'อ๊ะ! รู้ได้ยังไง?' },
  fine: { who: 'tree', on: 'right', when: 'ยื่นดาวคืน', text: 'ก็ได้ คืนให้ก็ได้…' },
  yay: { who: 'cat', on: 'right', when: 'ได้ดาวคืน', text: 'เย้! ได้ดาวคืนแล้ว!' },
  notMe: { who: 'tree', on: 'wrong', when: 'ต้นที่ถูกเลือก โกรธ', text: 'ผิดแล้ว ไม่ใช่ฉันสักหน่อย!' },
  here: { who: 'tree', on: 'wrong', when: 'ต้นที่มีดาว แอบโชว์ (หมดเวลาก็พูด)', text: 'อยู่นี่ต่างหาก แบร่!' },
  sad: { who: 'cat', on: 'wrong', when: 'อดได้ดาว', text: 'โธ่… ดาวของหนู' },
};
/** ตัดของที่ใส่ในกล่องไม่ได้ (ขึ้นบรรทัด ช่องว่างซ้ำ ยาวเกิน) · ว่าง = ไม่พูดประโยคนั้น */
export const cleanLine = (s) => [...String(s ?? '').replace(/[\p{Cc}\p{Zl}\p{Zp}\s]+/gu, ' ').trim()].slice(0, LINE_MAX).join('').trim();
/** รับเฉพาะประโยคที่รู้จักและต่างจากคำเดิม */
export function cleanLines(o) {
  const out = {};
  for (const k of Object.keys(SCRIPT)) if (o && typeof o === 'object' && Object.hasOwn(o, k) && typeof o[k] === 'string') { const s = cleanLine(o[k]); if (s !== SCRIPT[k].text) out[k] = s; }
  return out;
}
/** คำที่ใช้จริงตอนนี้ (หน้าแล็บแก้ค่าในนี้สด ๆ ได้) */
export const LINES = {};
export function useLines(changed) { const o = cleanLines(changed); for (const k in SCRIPT) LINES[k] = o[k] ?? SCRIPT[k].text; }
useLines(SAVED_LINES);

/** จำนวนตัวที่เห็นจริง (ไม่นับสระบน/ล่างและวรรณยุกต์) */
export const seenLength = (s) => [...s.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, '')].length;
/** อ่านข้อความนี้ทันต้องใช้กี่เฟรมของเวลาจริง (60 = 1 วินาที): ตั้งตัว 0.85 วิ + ตัวละ 0.085 วิ · ใช้กับกล่องคำพูดทุกที่ในโหมดผจญภัย */
export const readFrames = (s) => Math.min(360, Math.round(51 + 5.1 * seenLength(s)));
/** กล่องค้างต่ออีกนิดหลังอ่านจบ ถ้าไม่มีประโยคใหม่มาแทน */
export const LINGER = 24;
export const lifeOf = (s) => (s ? readFrames(s) + LINGER : 0);      // เว้นว่าง = ไม่พูด ไม่ต้องรอ
/**
 * บทสนทนาของมินิเกมด่าน 1–4 (ช่วงที่เรื่องหยุดรอให้อ่าน): ค้างนานกว่าคำพูดสั้น ๆ ตอนวิ่ง และกล่องหุบแล้วเว้นจังหวะก่อนขึ้นประโยคถัดไป
 * ผู้ใช้สั่ง 2 ม.ค. 2027: บทเปลี่ยนเร็วไป ไม่ต้องรีบสลับ — อยากช้า/เร็วกว่านี้แก้สองค่านี้ที่เดียว
 */
export const storyFrames = (s) => Math.min(450, Math.round(66 + 6.6 * seenLength(s)));
export const BREATH = 18;
/** อายุกล่องของบทสนทนา { life, rest } · wait = false คือคำที่พูดระหว่างกำลังเล่น เรื่องไม่หยุดรอ */
export const storyLife = (s, wait = true) => (!s ? { life: 0, rest: 0 } : wait ? { life: storyFrames(s), rest: BREATH } : { life: lifeOf(s), rest: 0 });
export const lineLife = (k) => storyLife(LINES[k]);
/** กล่องนี้ยังต้องเก็บไว้ไหม (หุบแล้วแต่ยังเว้นจังหวะอยู่ก็นับ) */
export const talking = (q) => q.t < q.life + q.rest;
/** ยังมีประโยคที่คนอ่านไม่ทันจบอยู่ไหม (เนื้อเรื่องรอตรงนี้) */
export const unread = (talks) => talks.some((q) => q.t < (q.rest ? q.life + q.rest : q.life - LINGER));
/** ยาวจนฉากต้องรอนานเกินไปไหม (เกิน 5 วินาที) */
export const tooLong = (k) => storyFrames(LINES[k]) > 310;
