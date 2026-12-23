// src/town/play/melody-layout.js — ผังห้องดนตรีของ "ท่วงทำนองเจ้าเหมียว" (ตัวเกม melody.js + ภาพ tools/play-art/melody.js ใช้ชุดเดียวกัน)
// หน่วยแบบ: จอ 1760×1031 (FIELD) · ภาพห้องกว้างกว่าจอเผื่อจอยาว (ROOM · fx/fy = ตำแหน่งมุมจอในภาพ)
export const FIELD = { w: 1760, h: 1031 };
export const ROOM = { w: 2400, h: 1330, fx: 320, fy: 299 };   // เผื่อบน 299 = จอ iPad (4:3) เห็นสูงกว่าสนาม 289
export const FLOOR = 640;

// ── ทางตัวโน้ตแบบมีมิติ: z = ระยะลึกจากปุ่ม (0) ถึงปลายทาง (Z) · p(z) = 1/(1+z) = ขนาดที่ระยะนั้นเทียบกับที่ปุ่ม ──
// y1 = กลางปุ่มอุ้งเท้า (โน้ตทับปุ่มพอดี = จังหวะกด) · ทางยาวเป็นแผ่นเดียวถึงล่างจอ ห้ามมีเส้นขวางหรือกรอบกั้นระหว่างทางกับปุ่ม (ผู้ใช้ 23 ธ.ค. 2026)
export const ROAD = { cx: 880, yh: -120, y1: 862, hw: 540, Z: 5.25 };
/** ปุ่มอุ้งเท้า: กรอบทรงเดิม กว้าง × สูง กลางปุ่มอยู่ที่ (laneX(l, 1), ROAD.y1) เอนตามแนวช่อง = ดูเป็นแผ่นเดียวกับทาง */
export const PADS = { w: 236, h: 132 };
export const LANE_COL = [
  { base: '#FF9DC6', deep: '#E25C98', glow: '#FFC4DE', name: 'ชมพู' },
  { base: '#C9A4F4', deep: '#9061D6', glow: '#E2CCFF', name: 'ม่วง' },
  { base: '#FFD66E', deep: '#E9A12E', glow: '#FFEBAE', name: 'เหลือง' },
  { base: '#8FE3CB', deep: '#36B394', glow: '#C4F5E6', name: 'มิ้นต์' },
];
export const KEYS = ['KeyD', 'KeyF', 'KeyJ', 'KeyK'];
export const KEY_LABEL = ['D', 'F', 'J', 'K'];
export const pOf = (z) => 1 / (1 + z);
export const yOf = (p) => ROAD.yh + (ROAD.y1 - ROAD.yh) * p;
export const pAtY = (y) => (y - ROAD.yh) / (ROAD.y1 - ROAD.yh);
/** กลางช่อง lane ที่ขนาด p */
export const laneX = (lane, p) => ROAD.cx + (lane - 1.5) * ((ROAD.hw * 2) / 4) * p;

// ── ที่นั่งของน้อง (เท้าที่ x, y · ขนาด s · prop: piano = นั่งหลังเปียโน (ตัวล่างโดนแป้นบัง) · phones = ใส่หูฟัง · shaker / bell / tambo = ถือเครื่องดนตรีที่อุ้งเท้า) ──
// ลำดับ = ตัวแรกที่เลือกได้นั่งก่อน
export const SEATS = [
  { x: 205, y: 676, s: 0.46, prop: 'piano' },
  { x: 1555, y: 806, s: 0.48, prop: 'phones' },
  { x: 120, y: 988, s: 0.46, right: true, prop: 'shaker' },
  { x: 1662, y: 962, s: 0.48, prop: 'bell' },
  { x: 1528, y: 572, s: 0.4, prop: 'tambo' },
];
/** ส่วนหน้าเปียโน (แป้น + แผงหน้า) วาดทับน้องตัวที่เล่นเปียโน — [x, y, w, h] หน่วยแบบ */
export const PIANO_FRONT = [-60, 600, 490, 330];
/** ไฟประดับที่กะพริบตามจังหวะ (ตำแหน่งดาวบนสายไฟในภาพ) */
export const LIGHTS = [[-150, 120], [-40, 160], [80, 182], [196, 176], [304, 150], [1460, 150], [1566, 176], [1680, 182], [1800, 160], [1910, 120]];
