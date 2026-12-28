/**
 * ค่าที่ผู้ใช้ปรับเองได้ของมินิเกมแพกล้วย (ด่าน 3): บทพูด + จังหวะ · แบบเดียวกับ vine-setup.js
 * แก้ที่ raft-lab.html แล้วกดบันทึก (ลง src/raft-lines-saved.js / src/raft-speed-saved.js) ห้ามแก้ไฟล์ที่ผู้ใช้บันทึกไว้
 */
import { SAVED_RAFT_LINES } from './raft-lines-saved.js';
import { SAVED_RAFT_SPEED } from './raft-speed-saved.js';
import { cleanLine, seenLength } from './banana-lines.js';
import { SPEED } from './config.js';

const RUN = SPEED.run;
/** ช่วงเปิดเรื่อง (เฟรมของเรื่อง): ดาวเริ่มตก · ลงน้ำ · น้องชะลอ [เริ่ม, จบ] · เห็นแพ · กระโดด · walk = ความเร็วหลังชะลอ */
export const RAFT_T = { star: 48, splash: 142, slow: [70, 120], raft: 176, jump: 216, walk: 4.9 };
/** ระยะลอยตัวหนึ่งครั้งตอนกระโดดขึ้นแพ (32 เฟรม) */
export const RAFT_HOP = 157;
/** ฉากเลื่อนไปกี่ px ตั้งแต่เริ่มจนน้องลงถึงแพ */
export const RAFT_RUNIN = Math.round(RUN * RAFT_T.slow[0] + (RUN + RAFT_T.walk) / 2 * (RAFT_T.slow[1] - RAFT_T.slow[0]) + RAFT_T.walk * (RAFT_T.jump - RAFT_T.slow[1]) + RAFT_HOP);
/**
 * ระยะที่แพล่องไปในแม่น้ำ — ฉากหลังเลื่อน แต่ระยะทางของด่านหยุดรอ (แมพจึงไม่ต้องเผื่อที่ให้แม่น้ำ)
 * เป็นจำนวนเท่าของลายพื้น 960 ขึ้นฝั่งแล้วลายพื้นต่อกับด่านพอดี
 */
export const RAFT_SHIFT = 5760;
/** ผังแม่น้ำ (ระยะนับจากจุดที่น้องลงถึงแพ) */
export const RAFT_MAP = { from: -112, log: 1200, branch: 2620, spout: 4040, end: 4170, dock: 5540, to: 5642 };

// ── บทพูด ── when = ตอนไหน · on = หัวข้อในหน้าแล็บ · life = กล่องค้างกี่เฟรม · more = ข้อความยาวค้างต่อได้อีกกี่เฟรม
export const RAFT_SCRIPT = {
  star: { who: 'cat', when: 'ดาวตกลงแม่น้ำ', text: 'ดาวตกน้ำไปแล้ว!', life: 56, more: 6 },
  raft: { who: 'cat', when: 'เห็นแพริมฝั่ง', text: 'มีแพด้วย!', life: 44, more: 8 },
  log: { who: 'cat', on: 'play', when: 'ท่อนไม้ลอยมา', text: 'ท่อนไม้! กระโดดเร็ว!', life: 62, more: 20 },
  branch: { who: 'cat', on: 'play', when: 'กิ่งไม้ยื่นมา', text: 'กิ่งไม้! ก้มเร็ว!', life: 62, more: 20 },
  spout: { who: 'cat', on: 'play', when: 'สายน้ำพุ่ง', text: 'รอน้ำหยุดแล้วค่อยโดดนะ', life: 74, more: 20 },
  yay: { who: 'cat', on: 'win', when: 'ได้ดาว', text: 'เย้! จับดาวได้แล้ว!', life: 66, more: 16 },
  sad: { who: 'cat', on: 'lose', when: 'ดาวลอยหายไป', text: 'ลอยไปไกลแล้ว…', life: 66, more: 16 },
};
export function cleanRaftLines(o) {
  const out = {};
  for (const k of Object.keys(RAFT_SCRIPT)) if (o && typeof o === 'object' && Object.hasOwn(o, k) && typeof o[k] === 'string') { const s = cleanLine(o[k]); if (s !== RAFT_SCRIPT[k].text) out[k] = s; }
  return out;
}
/** คำที่ใช้จริงตอนนี้ (หน้าแล็บแก้สด ๆ ได้) */
export const RAFT_LINES = {};
export function useRaftLines(changed) { const o = cleanRaftLines(changed); for (const k in RAFT_SCRIPT) RAFT_LINES[k] = o[k] ?? RAFT_SCRIPT[k].text; }
useRaftLines(SAVED_RAFT_LINES);
export const raftLineLife = (k) => RAFT_SCRIPT[k].life + Math.min(RAFT_SCRIPT[k].more, Math.max(0, (seenLength(RAFT_LINES[k]) - 17) * 3));
export const raftTooLong = (k) => seenLength(RAFT_LINES[k]) > ((RAFT_SCRIPT[k].life + RAFT_SCRIPT[k].more) / 48) * 15;

// ── จังหวะ ──
export const RAFT_RANGE = {
  rate: { def: 0.8, min: 0.5, max: 1, step: 0.01 },     // ความเร็วช่วงเปิดเรื่องกับตอนจบ (1 = เวลาจริง)
  flow: { def: 5.6, min: 4.6, max: 6.8, step: 0.1 },    // กระแสน้ำ (px ต่อเฟรม) · ตั้งต้น = บังคับเองราว 13 วินาที
};
export function cleanRaftSpeed(o) {
  const out = {};
  for (const [k, r] of Object.entries(RAFT_RANGE)) {
    const n = o && typeof o === 'object' && Object.hasOwn(o, k) ? o[k] : null;
    if (typeof n !== 'number' || !Number.isFinite(n)) continue;
    const v = Math.max(r.min, Math.min(r.max, Math.round(Math.round(n / r.step) * r.step * 100) / 100));
    if (v !== r.def) out[k] = v;
  }
  return out;
}
export const fullRaftSpeed = (o) => ({ ...Object.fromEntries(Object.entries(RAFT_RANGE).map(([k, r]) => [k, r.def])), ...cleanRaftSpeed(o) });
export const RAFT_SPEED = fullRaftSpeed(SAVED_RAFT_SPEED);
