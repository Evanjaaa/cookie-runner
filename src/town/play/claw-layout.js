// src/town/play/claw-layout.js — ผังตู้คีบของ "คีบของให้เจ้าเหมียว" (ตัวเกม claw.js + ภาพ tools/play-art/claw.js ใช้ชุดเดียวกัน)
// หน่วยแบบ: จอ 1760×1031 (FIELD) · ภาพห้องกว้างกว่าจอเผื่อจอยาว (ROOM · fx/fy = ตำแหน่งมุมจอในภาพ)
export const FIELD = { w: 1760, h: 1031 };
export const ROOM = { w: 2400, h: 1250, fx: 320, fy: 219 };

// ── ตู้ (มองจากด้านหน้า) ──
export const M = {
  x0: 140, x1: 1260,                       // ตัวตู้ด้านนอก
  win: { x: 236, y: 196, w: 928, h: 574 },  // กระจก (ข้างในมองเห็นของ)
  rail: 220,                               // รางบนเพดานตู้ (รถเลื่อนของที่คีบ)
  rest: 318,                               // ศูนย์กลางหัวที่คีบตอนพัก
  minX: 360, maxX: 1112,                   // ที่คีบเลื่อนได้แค่ช่วงนี้
  home: 360,                               // ตำแหน่งปล่อยของ (เหนือช่องรับของ)
  floor: 752,                              // พื้นกองของ
  pile: [494, 1150],                       // ผนังซ้าย-ขวาของกอง
  chute: { x0: 240, x1: 478, top: 562, bot: 790 },   // ช่องรับของ (กล่องกระจกมุมซ้ายล่าง) · ผนังกั้นที่ x1
  panel: 792,                              // ขอบบนแผงควบคุม
  joy: { x: 430, y: 900 }, arrows: [[300, 900], [560, 900]],
  grab: { x: 930, y: 890, r: 104 },
};
/** ชั้นหน้ากระจก (claw-front.webp) วางที่ [x, y, w, h] หน่วยแบบ */
export const FRONT_AT = [M.win.x - 14, M.win.y - 14, M.win.w + 28, M.win.h + 52];
/** ไฟรอบตู้ (ภาพหลอดอบในห้อง · ตัวเกมทำแสงวิ่งทับ) */
export const BULBS = [];
for (let i = 0; i < 6; i++) { BULBS.push([188, 250 + i * 104]); BULBS.push([1212, 250 + i * 104]); }

// ── ของในตู้ ──
// r = รัศมีชน (หน่วยแบบ) · ของที่ไม่ใช่ลูกบอลเติมกองเป็นของที่น้องขอได้ (เควส)
export const ITEMS = {
  yarn: { r: 50, name: 'ไหมพรม' },
  fish: { r: 50, name: 'ปลาตุ๊กตา' },
  bell: { r: 46, name: 'กระดิ่ง' },
  milk: { r: 47, name: 'ขวดนม' },
  bone: { r: 46, name: 'ก้างปลา' },
  mouse: { r: 50, name: 'หนูตุ๊กตา' },
  star: { r: 54, name: 'ดาวนุ่มนิ่ม' },
  candy: { r: 44, name: 'ลูกอม' },
  cushion: { r: 56, name: 'หมอนอุ้งเท้า' },
};
export const QUEST_TYPES = Object.keys(ITEMS);
export const FILLERS = ['fPink', 'fLilac', 'fMint', 'fLemon', 'fSky'];
/** ภาพรวมของทุกชิ้น (claw-items.webp) · ช่องละ 180 · ของวาดกลางช่องที่ขนาดจริง (รัศมีตาม ITEMS / ลูกบอลรัศมี 40) */
export const CELL = 180;
export const ATLAS = {};
[...QUEST_TYPES, ...FILLERS].forEach((k, i) => { ATLAS[k] = [(i % 7) * CELL, Math.floor(i / 7) * CELL, CELL, CELL]; });
Object.assign(ATLAS, { grab0: [0, 360, 300, 250], grab1: [300, 360, 300, 250], knob: [600, 360, 140, 250] });
export const ATLAS_SIZE = [1260, 610];
export const FILL_R = 40;
/** เวลาเล่นตามจำนวนน้อง (1–5 ตัว) */
export const CLAW_TIME = [20, 35, 50, 65, 80];
