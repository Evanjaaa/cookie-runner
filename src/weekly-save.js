// src/weekly-save.js
// ─────────────────────────────────────────────────────────────
// จุดที่ผู้เล่นค้างไว้ในการผจญภัยประจำสัปดาห์ — ปิดเกมแล้วกลับมาเล่นต่อจากด่านล่าสุดได้ (ผู้ใช้ 28 ธ.ค. 2026)
//
// เก็บเฉพาะตอน "จบด่าน" จึงไม่มีสถานะกลางด่าน: ออกกลางทางหรือแพ้ = เริ่มด่านนั้นใหม่ด้วยของเท่าตอนเข้า
// อยู่ในเครื่องอย่างเดียว ไม่ผ่าน storage.js โดยตั้งใจ — โหมดนี้ยังเป็นต้นแบบ ห้ามส่งขึ้นคลาวด์หรือปนกับ XP/รางวัล
// (คีย์ขึ้นต้น cookie-runner: จึงถูกล้างเองตอนออกจากบัญชี)
// ─────────────────────────────────────────────────────────────
import { LIVES } from './config.js';
import { scoreOf } from './journey-log.js';

export const WEEKLY_SAVE_KEY = 'cookie-runner:weekly';

const count = (v, max = Number.MAX_SAFE_INTEGER) => Number.isInteger(v) && v >= 0 && v <= max;

/** ประวัติรายด่าน (journey-log.js) — เซฟเก่าที่ไม่มีช่องนี้ยังใช้ได้เหมือนเดิม */
const logOf = (s) => (Array.isArray(s.log) ? { log: s.log.filter((r) => r && count(r.index, 20) && count(r.score) && count(r.fish) && count(r.stars)) } : {});

/** กติกาคะแนนของเซฟ: 2 = นับเป็นปลา (1 ม.ค. 2027 · ก่อนหน้านั้นเป็นคะแนนคอมโบหลักแสน) · 3 = มินิเกม +100 ลูกสมุนครั้งละ +25 (2 ม.ค.) → เซฟเก่าคิดใหม่จากปลากับผลที่จดไว้ */
const RULE = 3;
function recount(s) {
  const fish = count(s.fish) ? s.fish : 0, log = logOf(s).log?.map((r) => ({ ...r, score: scoreOf(r) }));
  return { ...s, score: log?.length ? log.reduce((n, r) => n + r.score, 0) : fish, ...(log ? { log } : {}) };
}

/** จุดค้างของสัปดาห์นี้ · null = ยังไม่เคยผ่านด่านไหน / คนละสัปดาห์ / ข้อมูลเสีย */
export function loadWeekly(week) {
  let s;
  try { s = JSON.parse(localStorage.getItem(WEEKLY_SAVE_KEY)); } catch { return null; }
  const total = week.previewAdventure.stages.length;
  if (!s || s.week !== week.week || !count(s.index, total) || s.index < 1) return null;
  if (s.rule !== RULE) s = recount(s);
  if (s.index === total) return { week: s.week, index: total, fish: count(s.fish) ? s.fish : 0, ...logOf(s) };   // ชนะบอสแล้ว
  if (!count(s.lives, LIVES.max) || s.lives < 1 || !count(s.stars) || !count(s.score)) return null;
  const items = Object.fromEntries(Object.entries(s.items || {}).filter(([, n]) => count(n)));
  return { week: s.week, index: s.index, lives: s.lives, stars: s.stars, score: s.score, fish: count(s.fish) ? s.fish : 0, items, ...logOf(s) };
}

export function saveWeekly(save) {
  try { localStorage.setItem(WEEKLY_SAVE_KEY, JSON.stringify({ rule: RULE, ...save })); } catch { /* โหมดส่วนตัว = แค่ไม่จำ */ }
}

// โหลที่ผู้เล่นเลือก (หน้าตาอย่างเดียว · รายชื่ออยู่ใน render/fish-jar.js) — แยกคีย์ เริ่มผจญภัยใหม่แล้วโหลยังอยู่
const JAR_KEY = 'cookie-runner:weekly-jar';
export function loadJarSkin() { try { return localStorage.getItem(JAR_KEY) || 'star'; } catch { return 'star'; } }
const FISH_KEY = 'cookie-runner:weekly-fish';
/** ลายปลาที่เลือก (gold-fish.js) */
export function getFishSkin() { try { return localStorage.getItem(FISH_KEY) || 'gold'; } catch { return 'gold'; } }
export function saveFishSkin(id) { try { localStorage.setItem(FISH_KEY, id); } catch { /* โหมดส่วนตัว = แค่ไม่จำ */ } }
export function saveJarSkin(id) { try { localStorage.setItem(JAR_KEY, id); } catch { /* โหมดส่วนตัว = แค่ไม่จำ */ } }

export function clearWeekly() {
  try { localStorage.removeItem(WEEKLY_SAVE_KEY); } catch { /* โหมดส่วนตัว */ }
}
