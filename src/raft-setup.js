/**
 * ค่าที่ผู้ใช้ปรับเองได้ของมินิเกมแพกล้วย (ด่าน 3): บทพูด + จังหวะ · แบบเดียวกับ vine-setup.js
 * แก้ที่ raft-lab.html แล้วกดบันทึก (ลง src/raft-lines-saved.js / src/raft-speed-saved.js) ห้ามแก้ไฟล์ที่ผู้ใช้บันทึกไว้
 */
import { SAVED_RAFT_LINES } from './raft-lines-saved.js';
import { SAVED_RAFT_SPEED } from './raft-speed-saved.js';
import { cleanLine, readFrames, storyLife } from './banana-lines.js';
import { SPEED } from './config.js';

const RUN = SPEED.run;
/** ใช้คิดระยะเปิดเรื่อง RAFT_RUNIN เท่านั้น (แมพของด่านเผื่อที่ตามระยะนี้ ห้ามเปลี่ยน) · walk = ความเร็วตอนกระโดดขึ้นแพกับตอนขึ้นฝั่ง
 *  จังหวะเรื่องจริงเดินตามบทพูด (RaftRun.intro): ประโยคก่อนหน้าอ่านจบแล้วจึงไปขั้นถัดไป */
export const RAFT_T = { star: 24, splash: 104, slow: [70, 120], raft: 176, jump: 216, walk: 4.9 };
/** ระยะลอยตัวหนึ่งครั้งตอนกระโดดขึ้นแพ (32 เฟรม) */
export const RAFT_HOP = 157;
/** ก่อนถึงแพกี่ px: see = เห็นดาวบนแพแล้วทัก · slip = ดาวเริ่มลื่นตกแพทั้งที่น้องยังวิ่งไปหา (ผู้ใช้ 2 ม.ค. 2027: ไม่ต้องยืนรอให้ตกก่อน) · stop = หยุดยืนริมท่า (เหลือที่ให้ออกตัววิ่งก่อนกระโดด) */
export const RAFT_SEE = 660, RAFT_STOP = RAFT_HOP + 60, RAFT_SLIP = RAFT_STOP + 190;
/** ฉากเลื่อนไปกี่ px ตั้งแต่เริ่มจนน้องลงถึงแพ */
export const RAFT_RUNIN = Math.round(RUN * RAFT_T.slow[0] + (RUN + RAFT_T.walk) / 2 * (RAFT_T.slow[1] - RAFT_T.slow[0]) + RAFT_T.walk * (RAFT_T.jump - RAFT_T.slow[1]) + RAFT_HOP);
/**
 * ระยะที่แพล่องไปในแม่น้ำ — ฉากหลังเลื่อน แต่ระยะทางของด่านหยุดรอ (แมพจึงไม่ต้องเผื่อที่ให้แม่น้ำ)
 * เป็นจำนวนเท่าของลายพื้น 960 ขึ้นฝั่งแล้วลายพื้นต่อกับด่านพอดี
 */
export const RAFT_SHIFT = 5760;
/** ผังแม่น้ำ (ระยะนับจากจุดที่น้องลงถึงแพ) */
export const RAFT_MAP = { from: -112, log: 1200, branch: 2620, spout: 4040, end: 4170, dock: 5540, to: 5642 };
/**
 * จังหวะแพโยกแรง (ผู้ใช้ 2 ม.ค. 2027): ต้องกดสกิลรัว ๆ ช่วยน้องทรงตัว ไม่กดเลย = ตกน้ำ เกมโอเวอร์ เริ่มมินิเกมใหม่
 *   at = ระยะที่เริ่มโยก (หลังผ่านท่อนไม้ · หลังผ่านกิ่งไม้) แพจอดโยกอยู่ในแก่งไม่เกิน room px จึงไม่ไปถึงของชิ้นถัดไป
 *   grace = เฟรมแรก ๆ ที่หลอดยังไม่ลด · tap = กดหนึ่งครั้งได้คืนเท่าไหร่ · least = โยกอย่างน้อยกี่เฟรม · most = ประคองไว้ได้นานเท่านี้ก็รอด · hard = รอบหลังยากขึ้นกี่เท่า
 */
export const RAFT_BRACE = { at: [RAFT_MAP.log + 215, RAFT_MAP.branch + 225], room: 200, grace: 36, start: 0.5, tap: 0.07, least: 130, most: 390, hard: 1.25 };

// ── บทพูด ── when = ตอนไหน · on = หัวข้อในหน้าแล็บ · เวลาค้างคิดจากความยาวข้อความ (storyLife)
export const RAFT_SCRIPT = {
  wait: { who: 'cat', when: 'เห็นดาวอยู่บนแพ', text: 'อยู่นิ่งๆนะเจ้าดาว หนูกำลังไป' },
  star: { who: 'cat', when: 'ดาวตกลงแม่น้ำ', text: 'ดาวตกน้ำไปแล้ว!' },
  raft: { who: 'cat', when: 'ก่อนขึ้นแพ', text: 'ขึ้นแพ เพื่อช่วยเจ้าดาวกัน!' },
  log: { who: 'cat', on: 'play', when: 'ท่อนไม้ลอยมา', text: 'ท่อนไม้! กระโดดเร็ว!' },
  branch: { who: 'cat', on: 'play', when: 'กิ่งไม้ยื่นมา', text: 'กิ่งไม้! ก้มเร็ว!' },
  spout: { who: 'cat', on: 'play', when: 'สายน้ำพุ่ง', text: 'รอน้ำหยุดแล้วค่อยโดดนะ' },
  brace: { who: 'cat', on: 'play', when: 'แพโยกแรง', text: 'ว้าย! แพจะคว่ำแล้ว!' },
  sink: { who: 'cat', on: 'sink', when: 'ตกน้ำ ก่อนเกมโอเวอร์', text: 'ช่วยด้วย!' },
  yay: { who: 'cat', on: 'win', when: 'ได้ดาว', text: 'เย้! ช่วยเหลือเจ้าดาวสำเร็จแล้ว' },
  sad: { who: 'cat', on: 'lose', when: 'ดาวลอยหายไป', text: 'ลอยไปไกลแล้ว…' },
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
export const raftLineLife = (k) => storyLife(RAFT_LINES[k], RAFT_SCRIPT[k].on !== 'play');
export const raftTooLong = (k) => readFrames(RAFT_LINES[k]) > 180;

// ── จังหวะ ──
export const RAFT_RANGE = {
  rate: { def: 0.8, min: 0.5, max: 1, step: 0.01 },     // ความเร็วช่วงเปิดเรื่องกับตอนจบ (1 = เวลาจริง)
  flow: { def: 5.6, min: 4.6, max: 6.8, step: 0.1 },    // กระแสน้ำ (px ต่อเฟรม) · ตั้งต้น = บังคับเองราว 13 วินาที
  hold: { def: 4, min: 2.5, max: 8, step: 0.5 },        // แพโยกแรง: ไม่กดสกิลเลย ตกน้ำในกี่วินาที (มาก = ง่าย)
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
