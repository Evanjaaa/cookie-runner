// src/weekly-save.js
// ─────────────────────────────────────────────────────────────
// จุดที่ผู้เล่นค้างไว้ในการผจญภัยประจำสัปดาห์ — ปิดเกมแล้วกลับมาเล่นต่อจากด่านล่าสุดได้ (ผู้ใช้ 28 ธ.ค. 2026)
//
// เก็บเฉพาะตอน "จบด่าน" จึงไม่มีสถานะกลางด่าน: ออกกลางทางหรือแพ้ = เริ่มด่านนั้นใหม่ด้วยของเท่าตอนเข้า
// อยู่ในเครื่องอย่างเดียว ไม่ผ่าน storage.js โดยตั้งใจ — โหมดนี้ยังเป็นต้นแบบ ห้ามส่งขึ้นคลาวด์หรือปนกับ XP/รางวัล
// (คีย์ขึ้นต้น cookie-runner: จึงถูกล้างเองตอนออกจากบัญชี)
// ─────────────────────────────────────────────────────────────
import { LIVES } from './config.js';

export const WEEKLY_SAVE_KEY = 'cookie-runner:weekly';

const count = (v, max = Number.MAX_SAFE_INTEGER) => Number.isInteger(v) && v >= 0 && v <= max;

/** จุดค้างของสัปดาห์นี้ · null = ยังไม่เคยผ่านด่านไหน / คนละสัปดาห์ / ข้อมูลเสีย */
export function loadWeekly(week) {
  let s;
  try { s = JSON.parse(localStorage.getItem(WEEKLY_SAVE_KEY)); } catch { return null; }
  const total = week.previewAdventure.stages.length;
  if (!s || s.week !== week.week || !count(s.index, total) || s.index < 1) return null;
  if (s.index === total) return { week: s.week, index: total, fish: count(s.fish) ? s.fish : 0 };   // ชนะบอสแล้ว
  if (!count(s.lives, LIVES.max) || s.lives < 1 || !count(s.stars) || !count(s.score)) return null;
  const items = Object.fromEntries(Object.entries(s.items || {}).filter(([, n]) => count(n)));
  return { week: s.week, index: s.index, lives: s.lives, stars: s.stars, score: s.score, fish: count(s.fish) ? s.fish : 0, items };
}

export function saveWeekly(save) {
  try { localStorage.setItem(WEEKLY_SAVE_KEY, JSON.stringify(save)); } catch { /* โหมดส่วนตัว = แค่ไม่จำ */ }
}

export function clearWeekly() {
  try { localStorage.removeItem(WEEKLY_SAVE_KEY); } catch { /* โหมดส่วนตัว */ }
}
