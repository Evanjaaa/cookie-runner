// src/town/warm-gate.js
// ─────────────────────────────────────────────────────────────
// อบภาพของชั้นปราสาททีละนิด (perf · 23 ธ.ค. 2026)
//   เข้าชั้นใหม่: ม่านปิดอยู่อบเฉพาะช่วงที่จะเห็นตอนม่านเปิด · ที่เหลือทยอยอบท้ายเฟรมระหว่างม่านเปิด (main.js warmFloor) — ม่านไม่ค้างนาน
//   ตัวสร้างภาพทุกตัวถาม mayBuild() ก่อนสร้างของใหม่ · ตอนวาดขึ้นจอจริงสร้างได้เสมอ ภาพจึงไม่มีวันขาด
// ─────────────────────────────────────────────────────────────
export const GATE = { end: Infinity, made: 0, miss: false, deep: 0, busy: false };   // end = รอบนี้สร้างใหม่ได้ถึงเวลาไหน · miss = มีชิ้นที่ข้ามไป · busy = ยังทยอยอบไม่ครบชั้น
/** สร้างภาพใหม่ตอนนี้ได้ไหม · false = ข้ามไปก่อน (รอบอบล่วงหน้า ไม่ได้ขึ้นจอ) */
export function mayBuild() {
  if (GATE.deep) return true;   // ของข้างในชิ้นที่กำลังสร้างอยู่ = ต้องครบเสมอ
  if (!GATE.made || GATE.end === Infinity || performance.now() < GATE.end) { GATE.made++; return true; }
  GATE.miss = true; return false;
}
/** สร้างหนึ่งชิ้นทั้งก้อน */
export function building(f) { GATE.deep++; try { return f(); } finally { GATE.deep--; } }
/** รอบอบล่วงหน้าหนึ่งรอบ: สร้างของใหม่ไม่เกิน ms มิลลิวินาที (อย่างน้อยหนึ่งชิ้น) · คืน true = ครบแล้ว ไม่มีอะไรข้าม */
export function gated(ms, f) {
  GATE.end = performance.now() + ms; GATE.made = 0; GATE.miss = false;
  try { f(); } finally { GATE.end = Infinity; }
  return !GATE.miss;
}
