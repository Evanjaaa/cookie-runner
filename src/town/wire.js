// src/town/wire.js
// ─────────────────────────────────────────────────────────────
// ตำแหน่งในเมืองบนสายออนไลน์ (24 ธ.ค. 2026) — ห้องออนไลน์ (realtime/src/index.js) รับ x ได้ไม่เกิน WIRE_X
//   เมืองยาวขึ้นจนเลยเลขนั้นแล้ว → ย่อ x ก่อนส่ง ขยายตอนรับ · ทำฝั่งเกมอย่างเดียว ไม่ต้องอัปเซิร์ฟเวอร์ตามทุกครั้งที่เมืองยาวขึ้น
//   ย่อเฉพาะในเมือง (w = 'town') · ปราสาท/สวนส่งตรงเหมือนเดิม
// ─────────────────────────────────────────────────────────────
import { WORLD_W } from './layout.js';

export const WIRE_X = 16500;   // = WORLD_X ของเซิร์ฟเวอร์
const K = Math.min(1, WIRE_X / (WORLD_W - 35));
const scale = (o, k) => {
  if (!o || o.w !== 'town' || k === 1) return o;
  const r = { ...o };
  if (Number.isFinite(r.x)) r.x *= k;
  if (Number.isFinite(r.goal)) r.goal *= k;
  return r;
};
export const toWire = (o) => scale(o, K);
export const fromWire = (o) => scale(o, 1 / K);
