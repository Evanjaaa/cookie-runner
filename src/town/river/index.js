// src/town/river/index.js — แม่น้ำในเมือง: รวมน้ำใส (water.js) เข้ากับของในเมือง
//   stepRiver ทุกก้าว: เรือ/เป็ด/ของลอยน้ำ/เสาท่าเรือ ทำให้น้ำกระเพื่อม · drawRiver ระบายหนึ่งครั้งต่อเฟรม รวมช่องใต้สะพาน/ใต้ท่าเรือ (ตัวสะพานกับท่าวาดทับทีหลัง)
//   touchRiver = มีอะไรโดนน้ำ (แตะจอ กระโดดลงเรือ ลงพื้นแรง ๆ ริมตลิ่ง)
import { GY, RIVER_B, BRIDGE, PIER, PLACES } from '../layout.js';
import { ARCH } from '../sala-bridge.js';
import { PLAN } from '../plan/index.js';
import { PIECES, depthOf } from '../plan/pieces.js';
import { river } from './on.js';
import { BANK, RIVER, sheet, warm, webTile } from './water.js';
import { dreamLook, dreamPal, drawMirror, drawPetals, drawStars } from './dream.js';   // แม่น้ำในฝัน (31 ธ.ค. 2026 · เมืองเปิดเองด้วย dreamBegin)

export { BANK } from './water.js';
const { flow, frame, blit, poke, level } = RIVER;
export const riverLevel = level;
export const INLET = PIER.front + 6;   // ใต้พื้นไม้ท่าเรือ น้ำเริ่มที่ GY + เท่านี้
let GAPS = null;
/** ช่องที่น้ำลึกเข้ามาเหนือคันหิน: ใต้ซุ้มสะพาน + ใต้ท่าเรือ (piers = กลางท่า · หน้าจัดเมืองส่งตามผังที่กำลังจัด) */
export function setRiverGaps(piers) { GAPS = [[BRIDGE.rx - ARCH.rx - 8, BRIDGE.rx + ARCH.rx + 8, 306], ...piers.map((x) => [x - PIER.half, x + PIER.half, GY + INLET])]; }
function seen(camX, vw) {
  if (!GAPS) setRiverGaps(PLACES.filter((p) => p.kind === 'pier').map((p) => p.door));
  return GAPS.filter(([a, b]) => b > camX - 40 && a < camX + vw + 40);
}

// [กลางวัน, เย็น, กลางคืน] 0..1 — ม่านแสงเย็น/กลางคืนของเมืองทาทับอีกชั้นทีหลัง สีกลางคืนจึงยังสว่างอยู่
const PAL = {
  shallow: [[0.80, 1.0, 1.06], [0.82, 1.0, 1.12], [0.74, 0.88, 1.08]],
  deep: [[0.32, 0.76, 0.96], [0.34, 0.70, 1.0], [0.30, 0.56, 0.98]],
  cau: [[0.80, 0.78, 0.66], [1.0, 0.80, 0.58], [0.78, 0.90, 1.0]],
  sky: [[0.80, 0.93, 1.0], [1.0, 0.82, 0.80], [0.60, 0.68, 1.0]],
  wall: [[0.60, 0.58, 0.84], [0.70, 0.50, 0.68], [0.38, 0.38, 0.74]],
};
const tone = (S) => ({ shallow: mix(S, 'shallow'), deep: mix(S, 'deep'), cau: mix(S, 'cau'), sky: mix(S, 'sky'), wall: mix(S, 'wall') });
const mix = (S, k) => PAL[k][0].map((q, i) => q * S.day + PAL[k][1][i] * S.dusk + PAL[k][2][i] * S.night);

// ── สิ่งที่ทำให้น้ำกระเพื่อมเอง ──
const FLOAT = PLAN.items.filter((q) => PIECES[q.t]?.water).map((q) => [q.x, Math.max(BANK + 5, Math.min(RIVER_B - 3, GY + depthOf(q)))]);   // ของลอยน้ำที่วางไว้
const PILES = [[-97, 87], [97, 87], [-146, 74], [146, 74], [-212, 74], [212, 74], [-282, 74], [282, 74], [-350, 74], [350, 74]];
const later = []; let clock = 0, next = 40, camAt = 0, wide = 0;
/** dt = เฟรม · boats = [{ x, y ระดับน้ำในเมือง, moving, dir, b }] · ducks = [[x, y]] */
export function stepRiver(dt, camX, vw, boats, ducks) {
  clock += dt; camAt = camX; wide = vw;
  const on = (x) => x > camX - 120 && x < camX + vw + 120, gaps = seen(camX, vw);
  for (let i = later.length - 1; i >= 0; i--) if ((later[i][0] -= dt) <= 0) { const [, x, y, k, r] = later[i]; later.splice(i, 1); poke(x, y, k, r); }
  for (const { x, y, moving, dir, b } of boats) {
    if (!on(x)) { b.wv = null; continue; }
    if (b.wv == null) b.wv = x;
    if (moving && Math.abs(x - b.wv) >= 7) {   // แล่น: หัวเรือดันน้ำ ท้ายเรือเป็นทางสองข้าง
      b.wv = x; b.ws = !b.ws; poke(x + dir * 80, y + 4, 3.8, 8); poke(x - dir * (86 + Math.random() * 10), y + (b.ws ? 11 : 1), 3, 8);
    } else if (!moving && Math.random() < 0.016 * dt) poke(x + (Math.random() < 0.5 ? -1 : 1) * (50 + Math.random() * 34), y + 4 + Math.random() * 5, 0.7, 14);   // จอด: โยกเบา ๆ + ใบพาย
  }
  for (const [x, y] of ducks) if (on(x) && Math.random() < 0.09 * dt) poke(x, y + 3, 0.9, 7);
  if ((next -= dt) > 0) return flow(dt, camX, vw, gaps);
  next = 26 + Math.random() * 46;
  const near = FLOAT.filter((q) => on(q[0])), pier = gaps.find((g) => g[2] !== 306);
  if (pier && Math.random() < 0.5) { const [x, y] = PILES[Math.floor(Math.random() * PILES.length)]; poke((pier[0] + pier[1]) / 2 + x, GY + y + 3, 0.8, 12); }
  else if (near.length && Math.random() < 0.6) { const [x, y] = near[Math.floor(Math.random() * near.length)]; poke(x + (Math.random() - 0.5) * 20, y, 0.9, 13); }
  else poke(camX + Math.random() * vw, BANK + 7 + Math.random() * (RIVER_B - BANK - 10), 0.6 + Math.random() * 0.9, 11);   // ปลาตอดผิวน้ำ
  flow(dt, camX, vw, gaps);
}
/** มีอะไรโดนน้ำที่ (x, y) · k = แรง (1 หยดเล็ก · 4 แตะ · 9 กระโดดลง) · drops = มีหยดกระเด็นตกตามมา */
export function touchRiver(x, y, k = 4, drops = false) {
  const Y = Math.max(BANK + 3, y), r = 8 + k * 0.5; poke(x, Y, k, r); later.push([11, x, Y, k * 0.6, r], [23, x, Y, k * 0.34, r]);   // ผิวน้ำเด้งซ้ำ = วงซ้อนกันหลายวง
  if (drops) for (let i = 0; i < 5; i++) later.push([16 + Math.random() * 20, x + (i % 2 ? 1 : -1) * (14 + Math.random() * 34), Math.max(BANK + 3, Math.min(RIVER_B - 2, Y + (Math.random() - 0.5) * 16)), 0.8 + Math.random() * 0.7, 8]);
}
/** จุดนี้เป็นผิวน้ำไหม (แม่น้ำหน้าเมือง + ใต้ซุ้มสะพาน) */
export const isRiver = (x, y) => (y > BANK && y < RIVER_B + 40) || (Math.abs(x - BRIDGE.rx) < ARCH.rx - 6 && y > 344 && y <= BANK);

/** ระบายแม่น้ำของเฟรมนี้ + แปะแถบหน้าเมือง · คืน false = เครื่องนี้ใช้ไม่ได้ ให้วาดน้ำแบบเดิม */
export function drawRiver(c, camX, vw, S) {
  river.on = false; const gaps = seen(camX, vw);
  if (!wide || Math.abs(camAt - camX) > 60 || wide !== vw) flow(0, camX, vw, gaps);   // เพิ่งวาป/เปลี่ยนขนาดจอ
  const done = frame(camX, vw, c.getTransform().a, tone(S), dreamLook(camX)); if (!done) return false;
  if (done === 'dream') drawMirror(c, camX, vw);
  blit(c, camX, camX + vw, BANK, RIVER_B); for (const [x0, x1, y0] of gaps) blit(c, x0, x1, y0, BANK + 0.5);
  river.night = S.night; river.dusk = S.dusk;   // สีวงน้ำรอบเรือ (boat-water.js) ใช้ทั้งสองแบบ
  if (done === 'dream') drawPetals(c, camX, vw, level);
  return (river.on = true);
}
/** ประกายบนผิวน้ำ (แม่น้ำในฝัน · หลังม่านค่ำ) — เว้นช่องใต้สะพาน/ท่าเรือ */
export const riverStars = (c, camX, vw) => { if (river.on) drawStars(c, camX, vw, (x) => GAPS.some(([a, b]) => x > a && x < b)); };
/** เฟรมนี้น้ำใสวาดไปแล้ว (สะพานกับท่าเรือไม่ต้องทาน้ำทึบของตัวเอง) */
export const riverOn = () => river.on;
/** รอให้น้ำใสพร้อม (หน้าจัดเมือง: ก่อนถ่ายภาพสะพาน/ท่าเรือ ภาพจะได้ไม่มีน้ำทึบติดมา) */
export const warmRiver = async (ms) => { river.on = await warm(ms); };
export const leaveRiver = () => { river.on = false; };

// ── อ่างน้ำพุ: น้ำใสแบบเดียวกัน คลื่นจริงจากสายน้ำที่ตกลงอ่าง (town-fountain.js เรียก) ──
const PW = 172, PH = 14.4; let bowl = null, bt = -1;
/** t = เฟรม · hits = [[x, y]] จุดน้ำตกกระทบ (x จากกลางอ่าง · y −1..1 = หลัง..หน้าอ่าง) · คืน paint(c, x, y, rx, ry) ที่แปะผิวน้ำลงวงรี · null = ใช้น้ำแบบเดิม */
export function drawBowl(scale, t, hits, S) {
  bowl ||= sheet({ top: -PH, bank: -PH, bot: PH, flat: 0.15, pool: true });
  const dt = bt < 0 || t < bt ? 0 : Math.min(3, t - bt); bt = t;
  for (const [x, y] of hits) if (dt && Math.random() < 0.16 * dt) bowl.poke(x + (Math.random() - 0.5) * 8, y * PH, 1.1 + Math.random() * 0.8, 8);
  bowl.flow(dt, -PW, PW * 2);
  const L = dreamPal();   // แม่น้ำแบบใหม่ = อ่างน้ำพุใช้น้ำชุดเดียวกัน (ทึบ ไม่มีภาพสะท้อนข้างใต้ · ทางแสงอยู่กลางอ่าง)
  if (!bowl.frame(-PW, PW * 2, scale, tone(S), L && { ...L, amt: [0, L.amt[1], L.amt[2] * 0.7, L.amt[3]], orb: [0, L.orb[1] * 0.5, L.orb[2]] })) return null;
  return (c, x, y, rx, ry) => bowl.blit(c, -PW, PW, -PH, PH, [x - rx, y - ry, rx * 2, ry * 2]);
}
/** มีใครเหยียบน้ำในอ่าง · u = −1..1 จากกลางอ่างถึงขอบ · k = แรง */
export function touchBowl(u, k) { if (!bowl || Math.abs(u) > 0.97) return; for (const d of [-1, 1]) bowl.poke(u * PW + d * 5, PH * 0.25, k, 9); }
export { webTile };
