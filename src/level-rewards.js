// src/level-rewards.js
// ─────────────────────────────────────────────────────────────
// รางวัลประจำเลเวล — ขึ้นเลเวลทีได้ของทุกครั้ง
//
// ไฟล์นี้รู้แค่สองเรื่อง: "เลเวลไหนได้อะไร" กับ "กดรับไปแล้วเลเวลไหนบ้าง"
// ไม่รู้จักหน้าจอ ไม่รู้จักเสียง และไม่รู้ว่าตอนนี้ผู้เล่นเลเวลเท่าไหร่
// (คนเรียกเป็นคนบอกเลเวลมา) — แยกแบบนี้เพื่อให้เปลี่ยนตารางของรางวัลทีหลัง
// ได้โดยไม่ต้องแตะโค้ดหน้าจอเลยสักบรรทัด
// ─────────────────────────────────────────────────────────────

import { loadPref, savePref } from './storage.js';
import { LEVEL_CAP } from './progress.js';

/** เลเวลแรกที่มีรางวัล — เลเวล 1 คือจุดเริ่มต้น ไม่ได้ "ขึ้นมา" จึงไม่มีของ */
export const FIRST_REWARD_LEVEL = 2;

/**
 * ⚠ ไม่แจกแล้ว (16 ธ.ค. 2026): พรสวรรค์เลิกใช้ในเกมตั้งแต่ 25 ต.ค. (TALENTS_RETIRED ใน talents.js · แท็บซ่อนอยู่) — หน้ารางวัลเลเวลใหม่จึงไม่มีการ์ดในตาราง
 *   ตารางนี้เก็บไว้ให้ talents.js/skill-ui.js อ่านของเดิมที่ผู้เล่นเคยรับ
 *
 * การ์ดพรสวรรค์ที่แจกเป็นรางวัลเลเวล — { เลเวล: id การ์ด }
 *
 * การ์ดพรสวรรค์หาได้จากทางนี้ทางเดียว (ชุด = กาช่าทอง / สมบัติ = กาช่าเพชร / สกิล = ภารกิจด่าน)
 * เรียงตามระดับ: A ก่อน (เลเวล 5-12) → S (16-20) → SS (24-50)
 * ผู้เล่นได้ใบแรกภายในไม่กี่ตา และมีเป้าให้ไล่เป็นช่วง ๆ ไปจนถึงเลเวล 50 (~190 ตา)
 * แทนที่จะเจอกำแพงเดียวที่ไกลมาก
 *
 * ── ตัวเลขชุดนี้เป็นร่างแรก ── ย้ายเลเวลได้อิสระ แต่หนึ่งเลเวลต่อหนึ่งใบ
 * (การ์ดปลดเมื่อ "กดรับรางวัลเลเวลนั้นแล้ว" — ดู isUnlocked ใน talents.js)
 */
export const TALENT_AT = {
  5: 'A1', 8: 'A2', 10: 'A3', 12: 'A4',
  16: 'S1', 20: 'S2',
  24: 'SS5', 28: 'SS2', 32: 'SS7', 36: 'SS1', 40: 'SS6', 45: 'SS3', 50: 'SS4',
};

/**
 * สกิลพุงอิ่มที่เป็นรางวัลใหญ่ — { เลเวล: id สกิล } (ผู้ใช้ 16 ธ.ค. 2026: เลเวล 10 20 … 60 อย่างละหนึ่ง)
 * "เต้นฉลอง" ทุกคนมีตั้งแต่เริ่มเกม ไม่อยู่ในตารางนี้ · ลำดับเป็นร่าง (เอาตัวรอดก่อน → คะแนน → อลังการ)
 * สกิลปลดเมื่อกดรับเลเวลนั้นแล้ว — isSkillUnlocked ใน skills.js อ่านจากที่นี่
 */
export const SKILL_AT = { 10: 'leap', 20: 'snowball', 30: 'pounce', 40: 'goldpaw', 50: 'wings', 60: 'crystal' };

/** สกิลนี้ได้จากรางวัลเลเวลไหน — null ถ้าไม่ได้มาจากรางวัลเลเวล */
export function skillLevel(id) {
  for (const [lv, sid] of Object.entries(SKILL_AT)) if (sid === id) return Number(lv);
  return null;
}

/** การ์ดพรสวรรค์ใบนี้ได้จากเลเวลไหน — null ถ้าไม่มีในตาราง */
export function talentLevel(id) {
  for (const [lv, tid] of Object.entries(TALENT_AT)) if (tid === id) return Number(lv);
  return null;
}

/**
 * ตารางของรางวัล — คำนวณจากสูตร
 *
 * ── ร่างที่สอง (ผู้ใช้ 16 ธ.ค. 2026: "วางสุ่ม ๆ ไปก่อนตามสมควร" — หน้าใหม่โชว์ทั้งทองทั้งเพชรทุกแท่น) ──
 *   ทอง   ทุกเลเวล 500 + เลเวล×50 ปัดเป็นหลักร้อย (เลเวล 2 = 600, 30 = 2,000, 60 = 3,500)
 *   เพชร  ทุกเลเวล 10 · ทุก 5 เลเวล 20 · ทุก 10 เลเวล 50
 *   ตั๋วรุ้ง  ปลายธีม (เลเวล 10, 20, … 50) 1 ใบ · เลเวลตัน 2 ใบ (ใช้แทนทอง 5,000 ได้ทุกตู้สกิน)
 *   สกิลพุงอิ่ม  ปลายธีมเลเวลละหนึ่งสกิล (SKILL_AT) — กล่องรางวัลใหญ่บนหน้ารางวัล
 *   รวมทั้งเส้นทาง: ทอง ~122,000 · เพชร 890 · ตั๋วรุ้ง 7 ใบ
 * ปรับทั้งตารางได้ที่ฟังก์ชันนี้ที่เดียว หน้าจอไม่ต้องแก้
 *
 * รูปแบบแต่ละเลเวล: { gold, gems, ticket, skill, note }
 */
function buildRewards() {
  const out = {};
  for (let lv = FIRST_REWARD_LEVEL; lv <= LEVEL_CAP; lv++) {
    const r = { gold: Math.round((500 + lv * 50) / 100) * 100, gems: lv % 10 === 0 ? 50 : lv % 5 === 0 ? 20 : 10 };
    if (lv % 10 === 0) r.ticket = lv === LEVEL_CAP ? 2 : 1;   // ตั๋วรุ้ง
    if (SKILL_AT[lv]) r.skill = SKILL_AT[lv];
    out[lv] = r;
  }
  return out;
}
export const REWARDS = buildRewards();

/** ของรางวัลของเลเวลนั้น — คืน null ถ้ายังไม่ได้กำหนด */
export function rewardFor(lv) {
  const r = REWARDS[lv];
  if (!r) return null;
  // กันตารางที่ใส่ศูนย์ไว้ทุกช่อง ซึ่งเท่ากับยังไม่ได้กำหนด
  if (!r.gold && !r.gems && !r.ticket && !r.skill && !r.note) return null;
  return r;
}

// ── เลเวลไหนกดรับไปแล้วบ้าง ─────────────────────────────────
//
// เก็บเป็นรายการเลเวล ไม่ใช่ "รับถึงเลเวลเท่าไหร่แล้ว" เพราะของรางวัลถูกเติม
// ทีหลังได้ตลอด คนที่เลเวล 40 อยู่แล้วอาจเพิ่งมีของให้รับที่เลเวล 7 ในวันหลัง
// ถ้าเก็บเป็นขีดเดียว การเติมของย้อนหลังจะกลายเป็น "รับไปแล้ว" ทันทีโดยไม่ได้รับจริง

const CLAIM_PREF = 'lvClaim';

/** รายการที่เก็บไว้จริง รวมเลเวลที่เกินเพดานตอนนี้ (คนที่รับถึงเลเวล 70 ก่อนลดเพดานเหลือ 60 — ขยับเพดานขึ้นทีหลังต้องไม่ได้รับซ้ำ) */
function claimedRaw() {
  const raw = loadPref(CLAIM_PREF, []);
  if (!Array.isArray(raw)) return [];
  return raw
    .map((n) => Math.floor(Number(n)))
    .filter((n) => Number.isFinite(n) && n >= FIRST_REWARD_LEVEL)
    .sort((a, b) => a - b);
}

/** เลเวลที่กดรับไปแล้วทั้งหมด (เรียงจากน้อยไปมาก) */
export function claimedLevels() {
  return claimedRaw().filter((n) => n <= LEVEL_CAP);
}

export function isClaimed(lv) {
  return claimedLevels().includes(lv);
}

/** เลเวลนั้นกดรับได้ไหม ณ เลเวลปัจจุบัน */
export function canClaim(lv, level) {
  return lv <= level && !!rewardFor(lv) && !isClaimed(lv);
}

/**
 * ทำเครื่องหมายว่ารับแล้ว
 * คืนของรางวัลให้คนเรียกเอาไปจ่ายจริง (ไฟล์นี้ไม่แตะกระเป๋าเงินเอง —
 * การบวกทอง/เพชรอยู่กับ main.js ที่เดียวเหมือนของรางวัลทางอื่นทั้งหมด)
 */
export function claim(lv, level) {
  if (!canClaim(lv, level)) return null;
  const list = claimedRaw();
  list.push(lv);
  savePref(CLAIM_PREF, list);
  return rewardFor(lv);
}

/** ล้างรายการที่กดรับไปแล้วทั้งหมด (ปุ่มทดสอบใน debug.js เท่านั้น — เรียกแล้วรับของซ้ำได้ใหม่หมด) */
export function resetClaims() { savePref(CLAIM_PREF, []); }

/** มีของค้างให้กดรับกี่ชิ้น — ตัวเลขบนป้ายแดงของปุ่ม */
export function claimableCount(level) {
  let n = 0;
  for (let lv = FIRST_REWARD_LEVEL; lv <= Math.min(level, LEVEL_CAP); lv++) {
    if (canClaim(lv, level)) n++;
  }
  return n;
}

/**
 * รับรวดเดียวทุกใบที่ค้างอยู่
 * คืนยอดรวมเพื่อให้กล่องฉลองโชว์เป็นก้อนเดียว ไม่ใช่เด้งทีละใบสิบรอบ
 */
export function claimAll(level) {
  const got = { gold: 0, gems: 0, ticket: 0, skills: [], count: 0 };
  for (let lv = FIRST_REWARD_LEVEL; lv <= Math.min(level, LEVEL_CAP); lv++) {
    const r = claim(lv, level);
    if (!r) continue;
    got.gold += r.gold || 0;
    got.gems += r.gems || 0;
    got.ticket += r.ticket || 0;
    if (r.skill) got.skills.push(r.skill);
    got.count++;
  }
  return got;
}
