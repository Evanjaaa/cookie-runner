// src/render/soft-load.js
// ─────────────────────────────────────────────────────────────
// คิวงานเตรียมภาพ: ระหว่างที่ผู้เล่นกำลังวิ่ง ให้ทยอยทำทีละชิ้น เว้นช่วงให้ฉากได้วาดก่อน ไม่อบภาพร้อยกว่าชิ้นรวดเดียวจนจอค้าง
//   setSoft(true)            เปิดโหมดทยอย (stage-journey.js เปิดตอนเตรียมด่านถัดไป) · ปิดอยู่ = ทำทันทีเหมือนเดิมทุกอย่าง
//   const w = turn(); if (w) await w;      แทรกก่อนงานหนักหนึ่งชิ้น — คืน null เมื่อไม่ต้องรอ
// ภาพที่ได้เหมือนเดิมทุกพิกเซล ต่างกันแค่ทำเสร็จเมื่อไร
// ─────────────────────────────────────────────────────────────
const REST = 8;      // งานหนึ่งชิ้นใช้เวลาเท่าไร พักกี่เท่าของเวลานั้นก่อนทำชิ้นถัดไป (8 = ใช้เครื่องราวหนึ่งในเก้า)
const GAP = 160;     // พักนานสุดกี่มิลลิวินาที
let soft = false, hurry = false, waiting = false, last = 0, gap = GAP; const line = [];

export function turn() { return soft ? new Promise((ok) => { line.push(ok); pump(); }) : null; }
/** fast = เร่ง (ผู้เล่นมาถึงจุดที่ต้องรอภาพแล้ว) */
export function setSoft(on, fast = false) { soft = on; hurry = fast; if (!on) while (line.length) line.shift()(); }
export const softLeft = () => line.length;

function pump() {
  if (waiting || !line.length) return; waiting = true;
  const go = () => {
    waiting = false; const now = performance.now();
    if (hurry) for (let n = 0; n < 6 && line.length; n++) line.shift()();
    else if (now - last >= gap) { last = now; gap = GAP; line.shift()?.(); weigh(now); }
    pump();
  };
  if (document.hidden) setTimeout(go, 60); else requestAnimationFrame(go);
}
/** จับเวลางานที่เพิ่งปล่อย (งานทำใน microtask ถัดจากนี้ จึงวัดหลังผ่านไปสามคิว) */
const weigh = (from) => Promise.resolve().then(() => {}).then(() => {}).then(() => { gap = Math.min(GAP, (performance.now() - from) * REST); });
/** เรียก step() ซ้ำจนคืน true เว้นช่วงทุกครั้ง */
export async function slowly(step) { while (!step()) await (turn() || new Promise((ok) => setTimeout(ok, 4))); }
