// src/town/play/art.js — ภาพของหน้าเวลาเล่น + มินิเกม (public/play/*.webp · อบจาก tools/play-art ด้วย tools/bake-play-art.mjs)
// โหลดเฉพาะชุดที่หน้านั้นใช้ (หน้าแรก / เกมแต่ละเกม) · โหลดไม่ได้ = ข้ามชิ้นนั้น หน้าไม่พัง
const BASE = `${import.meta.env?.BASE_URL || '/'}play/`;
export const artUrl = (name) => `${BASE}${name}.webp`;

const IMG = {}, WAIT = {};
export const load = (names) => Promise.all(names.map((n) => (WAIT[n] ??= (async () => {
  const im = new Image(); im.src = artUrl(n);
  try { await im.decode(); IMG[n] = im; } catch { delete WAIT[n]; }
})())));
export const img = (name) => IMG[name] || null;
/** คืนหน่วยความจำ (ปิดหน้าไปนานแล้ว) — เปิดใหม่ค่อยโหลดอีกที */
export function drop(prefix) { for (const n of Object.keys(IMG)) if (n.startsWith(prefix)) { delete IMG[n]; delete WAIT[n]; } }
