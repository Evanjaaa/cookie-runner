// src/town/booth-view.js
// ─────────────────────────────────────────────────────────────
// มุมกล้องซุ้มแลกของรางวัล (ผู้ใช้ 24 ธ.ค. 2026): กดแลก → กล้องเลื่อน+ซูมจากถนนมาที่ซุ้ม ซุ้มอยู่ฝั่งซ้ายของจอ
//   กล่องแลกอยู่ฝั่งขวา ไม่มีฉากในร้าน · เห็นเฉพาะเครื่องของคนที่กด คนอื่นยังเห็นน้องยืนอยู่หน้าซุ้มตามปกติ
// จังหวะ: 'in' ลื่นเข้า (วาดเมืองสดตามปกติ ขยายทั้งผ้าใบด้วย CSS transform = ไม่ต้องอบภาพใหม่ทุกเฟรม)
//   → ถึงที่ = ถ่ายฉากนิ่งไว้หนึ่งภาพ (ไม่มีน้อง/เพื่อนบังซุ้ม) เป็นฉากหลังนุ่ม ๆ แล้ววาดซุ้มกับน้องแม่ค้าทับที่ความคมเต็ม
//   → 'out' ลื่นกลับที่เดิม
// ─────────────────────────────────────────────────────────────
import { H, GY, XCH } from './layout.js';
import { EXCHANGE_PARTS, KEEPER, drawExchangeLive } from './town-exchange.js';

const IN = 56, OUT = 44, MIX = 16;
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const WIN = [770, 560, 612], SIGN = [226, 392];   // พิกเซลแบบ: ช่องเคาน์เตอร์ [กว้าง, สูง, กลางช่อง] · ป้ายชื่อร้าน [บน, ล่าง]
const DESK = 878, BACK = 62;   // ขอบบนหน้าเคาน์เตอร์ (พิกเซลแบบ) · ปุ่มย้อนกลับกินที่จากขอบบนจอ (พิกเซลจอ)
const KEEP_HAT = 78;   // เท้า → ยอดหมวกของแม่ค้า (หน่วยตัวแมว)

export const newBooth = (p, camX, camY) => ({ p, x0: camX, y0: camY, u: 0, dir: 1, z: 1, y: 0, shot: { x: camX, y: 0, z: 1 }, sharp: false, mix: 0, back: 0, bg: null, live: null, art: null });
/** มุมปลายทาง: free = ที่ว่างซ้ายของแผง (หน่วยจอ) · tall = จอแนวตั้ง แผงอยู่ล่าง (top = ขอบบนแผง) */
export function aimBooth(B, { vw, free, tall, top, worldW }) {
  const at = (x) => B.p.door + (x - XCH.ox) * XCH.k;
  // กรอบ = ช่องเคาน์เตอร์ของน้องแม่ค้า (ผู้ใช้ 25 ธ.ค. 2026 วงให้ดู): กว้าง WIN พอดีที่ว่าง · ขอบบนไม่ตัดกลางตัวหนังสือบนป้าย
  const room = tall ? top : H, z = clamp(Math.min(free / (WIN[0] * XCH.k), room / (WIN[1] * XCH.k)), 1, 2.3), see = room / z / XCH.k;
  let y0 = WIN[2] - see * 0.46;                                          // ขอบบนของจอ (พิกเซลแบบ)
  const lo = SIGN[0] - (tall ? (BACK * H) / window.innerHeight / z / XCH.k : 0);   // จอตั้ง: ป้ายอยู่ใต้ปุ่มย้อนกลับ ไม่โดนทับ
  if (y0 > lo && y0 < SIGN[1]) y0 = y0 > (SIGN[0] + SIGN[1]) / 2 || lo + see < DESK ? SIGN[1] : lo;
  B.shot = { z, x: at(655) - (tall ? vw : free) / z / 2, y: clamp((GY - (XCH.oy - y0) * XCH.k) * z, 0, tall ? 1e4 : H * (z - 1)) };
  B.shot.x = clamp(B.shot.x, 0, worldW - vw / z);
}
/** จุดเหนือหมวกแม่ค้าบนจอ (หน่วยจอ) — ปลายฟองคำพูด + สายตา */
export function keeperAt(B) {
  const { x, y, z } = B.shot;
  return { x: (B.p.door + (KEEPER.x - XCH.ox) * XCH.k - x) * z, y: (GY - (XCH.oy - KEEPER.y + KEEP_HAT * KEEPER.s) * XCH.k) * z - y, h: KEEP_HAT * KEEPER.s * XCH.k * z };
}
/** เดินกล้องหนึ่งก้าว → { camX, camY } · B.done = กลับถึงถนนแล้ว */
export function stepBooth(B) {
  const now = performance.now(), dt = Math.min(9, (now - (B.t || now)) / 16.7); B.t = now;   // นับเวลาจริง: เครื่องช้ากล้องก็ถึงในเวลาเท่ากัน
  B.u = clamp(B.u + (B.dir * dt) / (B.dir > 0 ? IN : OUT), 0, 1);
  if (B.sharp && B.mix < 1) B.mix = Math.min(1, B.mix + dt / MIX);
  if (B.back > 0) B.back = Math.max(0, B.back - dt / MIX);
  const e = ease(B.u);
  B.z = 1 + (B.shot.z - 1) * e; B.y = B.shot.y * e;
  if (B.dir < 0 && B.u <= 0) B.done = true;
  return { camX: B.x0 + (B.shot.x - B.x0) * e, camY: B.y0 * (1 - e) };
}
/** ขยายผ้าใบระหว่างกล้องลื่น (เรียกท้ายการวาดของเฟรมนั้น) */
export function zoomCanvas(cv, B) {
  cv.style.transformOrigin = '0 0';
  cv.style.transform = B && !B.sharp && (B.z !== 1 || B.y) ? `translate3d(0,${(-B.y * window.innerHeight) / H}px,0) scale(${B.z})` : '';
}
const shot = (cv, old) => { const c = old || document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0); return c; };
/** ถึงมุมปลายทาง: เก็บฉากที่มีน้อง (ไว้จางออก) กับฉากเปล่า · paint(true) = วาดเมืองโดยไม่มีน้อง/เพื่อน/ป้าย */
export function settleBooth(B, cv, paint) {
  B.live = B.mix >= 1 ? null : shot(cv, B.live);
  paint(true); B.bg = shot(cv, B.bg);
  B.sharp = true; if (!B.live) B.mix = 1;
}
/** ปิดหน้าแลก: กลับไปวาดเมืองสด แล้วลื่นกลับ */
export function leaveBooth(B) { B.dir = -1; if (B.sharp) { B.sharp = false; B.back = 1; } }
/** ระหว่างลื่นกลับ: ฉากเปล่าที่ถ่ายไว้จางออก น้องค่อย ๆ กลับมายืนหน้าซุ้ม */
export function fadeBack(c, B, k, camX) {
  if (B.back <= 0 || !B.bg) return;
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = B.back; c.drawImage(B.bg, (B.shot.x - camX) * k, 0); c.restore();
}
/** ตัวซุ้มนิ่งเฉพาะส่วนที่อยู่ในจอ ที่ความคมของมุมซูม (ย้อมแสงเย็น/กลางคืนเท่าฉากในตัว) — ทยอยวาดระหว่างกล้องลื่นเข้า เฟรมละชิ้น */
function boothArt(B, k, { tint, light, stamp }, all) {
  const up = GY - B.p.h - 10, x = B.p.x - 20, w = B.p.w + 40, y = Math.max(up, B.shot.y / B.shot.z - 3), h = Math.min(GY + 2, (B.shot.y + H) / B.shot.z + 3) - y, key = `${k.toFixed(3)}|${stamp}|${y.toFixed(1)}`;
  if (B.art?.key !== key) {
    const cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k);
    const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, -x * k, -y * k); B.art = { key, cv, g, i: 0, box: [x, y, w, h] };
  }
  const A = B.art, n = EXCHANGE_PARTS.length;
  while (A.i <= n) {
    if (A.i < n) EXCHANGE_PARTS[A.i](A.g, B.p);
    else { light(A.g, B.p); if (tint) { A.g.save(); A.g.globalCompositeOperation = 'source-atop'; tint(A.g, x, w); A.g.restore(); } }
    A.i++; if (!all) return null;
  }
  return A;
}
export const warmBooth = (B, k, o) => { if (B.dir > 0 && B.u > 0.1 && !B.sharp) boothArt(B, k * B.shot.z, o, false); };
/**
 * เฟรมของมุมซูม: ฉากหลังนุ่ม → ซุ้มคมเต็ม → ในตู้ (น้องแม่ค้าขยับ) → แสงกลางคืน
 * o = { tint(g, x, w) ม่านแสงเย็น/กลางคืนหรือ null, light(g, p), night(c) ไฟของซุ้ม, stamp, bottom สีใต้ฉาก (จอแนวตั้ง) }
 */
export function drawBooth(c, cv, B, k, t, o) {
  const { x, y, z } = B.shot;
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (y) { c.fillStyle = '#23235A'; c.fillRect(0, 0, cv.width, cv.height); }
  c.drawImage(B.bg, 0, -y * k, cv.width * z, cv.height * z);
  const s = k * z, A = boothArt(B, s, o, true);
  c.setTransform(s, 0, 0, s, -x * s, -y * k);
  c.drawImage(A.cv, ...A.box);
  drawExchangeLive(c, B.p, t, false, o.tint && ((g, w) => o.tint(g, B.p.x, w)));
  c.save(); c.beginPath(); c.rect(...A.box.slice(0, 3), A.box[3] - 2); c.clip(); o.night?.(c); c.restore();
  if (B.live && B.mix < 1) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1 - B.mix; c.drawImage(B.live, 0, -y * k, cv.width * z, cv.height * z); c.restore(); }
  else B.live = null;
}
