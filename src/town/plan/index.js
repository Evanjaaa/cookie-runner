// src/town/plan/index.js — ผังเมืองที่ใช้อยู่ (ผู้ใช้ 26 ธ.ค. 2026): layout.js กับ playland/spots.js ถามตำแหน่งจากที่นี่ที่เดียว
//   ปกติ = active.js (หน้าจัดเมืองกด "ใช้ในเกม" แล้วเขียนทับไฟล์นั้น)
//   town.html?demo&plan=รหัส = ลองเดินในผังที่จัดไว้ในเครื่องนี้ ยังไม่ใช้จริง
//   หน้าจัดเมืองตั้ง globalThis.__TOWN_PLAN เป็นแผ่นรวมชิ้นก่อนโหลด (วางทุกชิ้นห่างกัน แล้วถ่ายภาพทีละชิ้นด้วยตัววาดของเกม)
import ACTIVE from './active.js';
import { cleanPlan, TYPES, WORLD_W } from './pieces.js';

export { MID, WORLD_W } from './pieces.js';
/** ที่เก็บผังของหน้าจัดเมืองในเครื่อง: { cur, list: [ผัง] } */
export const PLAN_KEY = 'meow:town-plans';
function pick() {
  if (globalThis.__TOWN_PLAN) return globalThis.__TOWN_PLAN;
  try {
    const q = new URLSearchParams(location.search), id = q.get('plan');
    if (id && q.has('demo')) { const p = JSON.parse(localStorage.getItem(PLAN_KEY)).list.find((o) => o.id === id); if (p) return cleanPlan(p); }
  } catch { /* ไม่มีผังลอง / อยู่นอกเบราว์เซอร์ = ใช้ผังจริง */ }
  return cleanPlan(ACTIVE);
}
export const PLAN = pick();
/** ของทุกชิ้นชนิดนี้ในผัง */
export const all = (t) => PLAN.items.filter((q) => q.t === t);
export const placed = (t) => PLAN.items.some((q) => q.t === t);
/** จุดยึดของชิ้นที่มีชิ้นเดียว · ยังไม่ได้วาง = เก็บไว้นอกเมือง (กล้องกับน้องไปไม่ถึง ระบบที่อ้างถึงจึงไม่พัง) */
export const at = (t) => all(t)[0]?.x ?? WORLD_W + 6000 + TYPES.indexOf(t) * 2600;
