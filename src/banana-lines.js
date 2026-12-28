/**
 * บทพูดของมินิเกมต้นกล้วยซ่อนดาว — คำเดิม + คนพูด + เวลาที่กล่องค้าง
 * ผู้ใช้แก้คำเองได้ที่ shuffle-lab.html ปุ่ม "แก้บทพูด" (บันทึกลง src/banana-lines-saved.js) ห้ามแก้ไฟล์ที่ผู้ใช้บันทึกไว้
 *
 *   who  = 'cat' น้องแมว · 'tree' ต้นกล้วย      on = ฉากที่ได้ยิน (ไม่มี = ช่วงเปิดเรื่อง · 'right'/'wrong' = หลังเลือก)
 *   life = กล่องค้างกี่เฟรมของเรื่อง            more = ข้อความยาวให้ค้างเพิ่มได้อีกไม่เกินเท่านี้ (กันชนประโยคถัดไป)
 */
import { SAVED_LINES } from './banana-lines-saved.js';

export const LINE_MAX = 48;      // ตัวอักษรต่อประโยค (ยาวกว่าหนึ่งบรรทัดจะแบ่งเป็นสองบรรทัดให้เอง)
export const SCRIPT = {
  seeStar: { who: 'cat', when: 'ดาวตก วิ่งไปเก็บ', text: 'เหมียว! ดาวตก!', life: 58, more: 8 },
  quake: { who: 'cat', when: 'ดินสั่น ตกใจ', text: 'เอ๊ะ! ดินสั่น!', life: 52, more: 40 },
  want: { who: 'tree', when: 'ผุดขึ้นมาเห็นดาว', text: 'ดาว! ฉันอยากได้!', life: 56, more: 30 },
  got: { who: 'tree', when: 'คว้าดาวได้', text: 'จับได้แล้ว ฮ่า ๆ!', life: 56, more: 12 },
  hold: { who: 'tree', when: 'กอดดาวที่กำลังดิ้น', text: 'อย่าดิ้นสิ!', life: 48, more: 40 },
  giveBack: { who: 'cat', when: 'ดาวจมเข้าตัวต้น', text: 'เอาดาวคืนมานะ!', life: 58, more: 40 },
  never: { who: 'tree', when: 'อีก 2 ต้นกำลังโผล่', text: 'ไม่คืนหรอก!', life: 50, more: 12 },
  guess: { who: 'tree', when: 'ก่อนสลับที่', text: 'ทายสิ ดาวอยู่กับใคร?', life: 62, more: 0 },
  watch: { who: 'cat', when: 'เริ่มสลับที่', text: 'ต้องมองตามให้ทัน!', life: 70, more: 60 },
  once: { who: 'cat', when: 'รอให้เลือก', text: 'เลือกได้ครั้งเดียวนะ', life: 1e6, more: 0 },
  caught: { who: 'tree', on: 'right', when: 'โดนจับได้', text: 'อ๊ะ! รู้ได้ยังไง?', life: 44, more: 0 },
  fine: { who: 'tree', on: 'right', when: 'ยื่นดาวคืน', text: 'ก็ได้ คืนให้ก็ได้…', life: 66, more: 12 },
  yay: { who: 'cat', on: 'right', when: 'ได้ดาวคืน', text: 'เย้! ได้ดาวคืนแล้ว!', life: 54, more: 24 },
  notMe: { who: 'tree', on: 'wrong', when: 'ต้นที่ถูกเลือก โกรธ', text: 'ไม่ใช่ฉันสักหน่อย!', life: 56, more: 16 },
  here: { who: 'tree', on: 'wrong', when: 'ต้นที่มีดาว แอบโชว์', text: 'อยู่นี่ต่างหาก แบร่!', life: 54, more: 8 },
  sad: { who: 'cat', on: 'wrong', when: 'อดได้ดาว', text: 'โธ่… ดาวของฉัน', life: 56, more: 24 },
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
/** กล่องของประโยค k ค้างกี่เฟรม: ข้อความยาวค้างนานขึ้นเท่าที่ไม่ชนประโยคถัดไป */
export const lineLife = (k) => SCRIPT[k].life + Math.min(SCRIPT[k].more, Math.max(0, (seenLength(LINES[k]) - 17) * 3));
/** อ่านทันไหม (ราว 15 ตัวต่อวินาที · เรื่องเดิน 43 เฟรมต่อวินาที) */
export const tooLong = (k) => seenLength(LINES[k]) > ((SCRIPT[k].life + SCRIPT[k].more) / 43) * 15;
