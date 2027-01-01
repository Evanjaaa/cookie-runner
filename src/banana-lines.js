/**
 * บทพูดของมินิเกมต้นกล้วยซ่อนดาว — คำเดิม + คนพูด + เวลาที่กล่องค้าง
 * ผู้ใช้แก้คำเองได้ที่ shuffle-lab.html ปุ่ม "แก้บทพูด" (บันทึกลง src/banana-lines-saved.js) ห้ามแก้ไฟล์ที่ผู้ใช้บันทึกไว้
 *
 *   who  = 'cat' น้องแมว · 'tree' ต้นกล้วย      on = ฉากที่ได้ยิน (ไม่มี = ช่วงเปิดเรื่อง · 'right'/'wrong' = หลังเลือก)
 *   เวลาที่กล่องค้างคิดเองจากความยาวข้อความ (readFrames) เนื้อเรื่องหยุดรอจนอ่านจบก่อนขึ้นประโยคถัดไป (ผู้ใช้ 1 ม.ค. 2027: อ่านไม่ทัน)      stay = ค้างไว้จนกว่าจะเลือก
 */
import { SAVED_LINES } from './banana-lines-saved.js';

export const LINE_MAX = 48;      // ตัวอักษรต่อประโยค (ยาวกว่าหนึ่งบรรทัดจะแบ่งเป็นสองบรรทัดให้เอง)
export const SCRIPT = {
  seeStar: { who: 'cat', when: 'ดาวตก วิ่งไปเก็บ', text: 'เหมียว! ดาวตก!' },
  quake: { who: 'cat', when: 'ดินสั่น ตกใจ', text: 'เอ๊ะ! ดินสั่น!' },
  want: { who: 'tree', when: 'ผุดขึ้นมาเห็นดาว', text: 'ดาว! ฉันอยากได้!' },
  got: { who: 'tree', when: 'คว้าดาวได้', text: 'จับได้แล้ว ฮ่า ๆ!' },
  hold: { who: 'tree', when: 'กอดดาวที่กำลังดิ้น', text: 'อย่าดิ้นสิ!' },
  giveBack: { who: 'cat', when: 'ดาวจมเข้าตัวต้น', text: 'เอาดาวคืนมานะ!' },
  never: { who: 'tree', when: 'อีก 2 ต้นกำลังโผล่', text: 'ไม่คืนหรอก!' },
  guess: { who: 'tree', when: 'ก่อนสลับที่', text: 'ทายสิ ดาวอยู่กับใคร?' },
  watch: { who: 'cat', when: 'เริ่มสลับที่', text: 'ต้องมองตามให้ทัน!' },
  once: { who: 'cat', when: 'รอให้เลือก', text: 'เลือกได้ครั้งเดียวนะ', stay: true },
  caught: { who: 'tree', on: 'right', when: 'โดนจับได้', text: 'อ๊ะ! รู้ได้ยังไง?' },
  fine: { who: 'tree', on: 'right', when: 'ยื่นดาวคืน', text: 'ก็ได้ คืนให้ก็ได้…' },
  yay: { who: 'cat', on: 'right', when: 'ได้ดาวคืน', text: 'เย้! ได้ดาวคืนแล้ว!' },
  notMe: { who: 'tree', on: 'wrong', when: 'ต้นที่ถูกเลือก โกรธ', text: 'ไม่ใช่ฉันสักหน่อย!' },
  here: { who: 'tree', on: 'wrong', when: 'ต้นที่มีดาว แอบโชว์', text: 'อยู่นี่ต่างหาก แบร่!' },
  sad: { who: 'cat', on: 'wrong', when: 'อดได้ดาว', text: 'โธ่… ดาวของฉัน' },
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
export const lineLife = (k) => (SCRIPT[k].stay ? 1e6 : lifeOf(LINES[k]));
/** ยังมีประโยคที่คนอ่านไม่ทันจบอยู่ไหม (เนื้อเรื่องรอตรงนี้) */
export const unread = (talks) => talks.some((q) => q.life < 1e5 && q.t < q.life - LINGER);
/** ยาวจนฉากต้องรอนานเกินไปไหม (เกิน 4 วินาที) */
export const tooLong = (k) => readFrames(LINES[k]) > 240;
