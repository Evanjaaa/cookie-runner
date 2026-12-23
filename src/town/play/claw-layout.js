// src/town/play/claw-layout.js — ผังตู้คีบของ "คีบของให้เจ้าเหมียว" (ตัวเกม claw.js + ภาพ tools/play-art/claw.js ใช้ชุดเดียวกัน)
// หน่วยแบบ: จอ 1760×1031 (FIELD) · ภาพห้องกว้างกว่าจอเผื่อจอยาว (ROOM · fx/fy = ตำแหน่งมุมจอในภาพ)
// 18 ธ.ค. รอบ 7 (ผู้ใช้: "ตู้สูงกว่านี้นิดนึง ให้ตัวคีบกับของอยู่ไกลกัน ลดขนาดของได้") → กระจกสูงขึ้น หลังคายกขึ้น แผงควบคุมเตี้ยลง ของเล็กลง
export const FIELD = { w: 1760, h: 1031 };
export const ROOM = { w: 2400, h: 1330, fx: 320, fy: 299 };   // เผื่อบน 299 = จอ iPad (4:3) เห็นสูงกว่าสนาม 289
export const ART_K = 1.1;   // ความละเอียดภาพห้อง/ชั้นหน้ากระจก (พิกเซลต่อหน่วย)

// ── ตู้ (มองจากด้านหน้า) ──
export const M = {
  x0: 140, x1: 1260,                       // ตัวตู้ด้านนอก
  win: { x: 236, y: 170, w: 928, h: 640 },  // กระจก (ข้างในมองเห็นของ)
  rail: 194,                               // รางบนเพดานตู้ (รถเลื่อนของที่คีบ)
  rest: 292,                               // ศูนย์กลางหัวที่คีบตอนพัก
  minX: 360, maxX: 1112,                   // ที่คีบเลื่อนได้แค่ช่วงนี้
  home: 360,                               // ตำแหน่งปล่อยของ (เหนือช่องรับของ)
  floor: 792,                              // พื้นกองของ
  pile: [494, 1150],                       // ผนังซ้าย-ขวาของกอง
  chute: { x0: 240, x1: 478, top: 622, bot: 830 },   // ช่องรับของ (กล่องกระจกมุมซ้ายล่าง) · ผนังกั้นที่ x1
  panel: 832,                              // ขอบบนแผงควบคุม
  joy: { x: 430, y: 930 }, arrows: [[300, 930], [560, 930]],
  grab: { x: 930, y: 928, r: 96 },
};
/** ชั้นหน้ากระจก (claw-front.webp) วางที่ [x, y, w, h] หน่วยแบบ */
export const FRONT_AT = [M.win.x - 14, M.win.y - 14, M.win.w + 28, M.win.h + 52];
/** ไฟรอบตู้ (ภาพหลอดอบในห้อง · ตัวเกมทำแสงวิ่งทับ) */
export const BULBS = [];
for (let i = 0; i < 6; i++) { BULBS.push([188, 226 + i * 112]); BULBS.push([1212, 226 + i * 112]); }

// ── ของในตู้ ──
// r = รัศมีชนในเกม (หน่วยแบบ) · art = รัศมีที่วาดในภาพรวม (ภาพคมกว่าตอนย่อลง) · ของที่ไม่ใช่ลูกบอลเติมกองเป็นของที่น้องขอได้ (เควส)
const SHRINK = 0.8;
export const ITEMS = {
  yarn: { art: 50, name: 'ไหมพรม' },
  fish: { art: 50, name: 'ปลาตุ๊กตา' },
  bell: { art: 46, name: 'กระดิ่ง' },
  milk: { art: 47, name: 'ขวดนม' },
  bone: { art: 46, name: 'ก้างปลา' },
  mouse: { art: 50, name: 'หนูตุ๊กตา' },
  star: { art: 54, name: 'ดาวนุ่มนิ่ม' },
  candy: { art: 44, name: 'ลูกอม' },
  cushion: { art: 56, name: 'หมอนอุ้งเท้า' },
};
for (const it of Object.values(ITEMS)) it.r = Math.round(it.art * SHRINK);
export const QUEST_TYPES = Object.keys(ITEMS);
export const FILLERS = ['fPink', 'fLilac', 'fMint', 'fLemon', 'fSky'];
/** ภาพรวมของทุกชิ้น (claw-items.webp) · ช่องละ 180 · ของวาดกลางช่องที่รัศมี art (ลูกบอล FILL_ART) + ออร่ารอบตัว */
export const CELL = 180;
export const ATLAS = {};
[...QUEST_TYPES, ...FILLERS].forEach((k, i) => { ATLAS[k] = [(i % 7) * CELL, Math.floor(i / 7) * CELL, CELL, CELL]; });
Object.assign(ATLAS, { grab0: [0, 360, 300, 250], grab1: [300, 360, 300, 250], knob: [600, 360, 140, 250] });
export const ATLAS_SIZE = [1260, 610];
export const FILL_ART = 40;
export const FILL_R = Math.round(FILL_ART * SHRINK);
/** เวลาเล่นตามจำนวนน้อง (1–5 ตัว) */
export const CLAW_TIME = [20, 35, 50, 65, 80];
