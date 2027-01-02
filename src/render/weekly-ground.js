// src/render/weekly-ground.js
// ─────────────────────────────────────────────────────────────
// พื้นที่วิ่งของโหมดผจญภัยด่าน 1–5 (ผู้ใช้ 1 ม.ค. 2027: สวยขึ้น เด่นกว่าฉากหลัง แนวสมจริงนิดหน่อย ไม่การ์ตูนจ๋า)
//   ภาพอยู่ใน ./ground/ อบจาก tools/weekly-bg/ground.js ด้วย node tools/bake-weekly-bg.mjs ground [ชื่อ]
//   <ชื่อ>.webp = พื้นในจอ (ยอดหญ้าเหนือเส้นพื้น UP หน่วย ถึงขอบล่างจอ) · <ชื่อ>-deep.webp = ดินชั้นล่างที่เห็นเฉพาะจอ iPad · <ชื่อ>-cap.webp = ปากหลุม · <ชื่อ>-mound.webp = ผืนหญ้าของเนิน (grass-mound.js) · <ชื่อ>-tuft.webp = กอหญ้าแถวหน้าที่น้องวิ่งลุย (weekly-grass.js)
// ตัวโหลดภาพอยู่กับฉากของแต่ละด่าน (banana-vale.js jungle-art.js river-art.js valley-art.js throne-art.js) ที่นี่มีแค่ขนาดกับตัวแปะลงจอ
// ─────────────────────────────────────────────────────────────
import { GROUND_Y, VIEW } from '../config.js';
import { VW } from './lens.js';

/** P = แผ่นยาวเท่าไรต่อหนึ่งรอบ · UP = ยอดหญ้าเหนือเส้นพื้น · LOW = พื้นในจอปกติ · DEEP = ดินส่วน iPad · Q / DQ = ความละเอียดของภาพ */
export const P = 1440, UP = 20, LOW = VIEW.H - GROUND_Y, DEEP = 140, Q = 2.25, DQ = 1.5;
/** ปากหลุม: กรอบกว้าง w ขอบดินอยู่ที่ x */
export const CAP = { w: 64, x: 42, Q: 3 };
/** พงหญ้าขอบหลุมฝั่งไกล (อยู่ในเงา จางหายลงไปในหลุม): สูง h */
export const RIM = { h: UP + 26, Q: 1.5 };
/** กอหญ้าแถวหน้า: n กอ + ใบปลิวหนึ่งช่อง · ช่องกว้าง w สูง h โคนอยู่ที่ root */
export const TUFT = { n: 8, w: 46, h: 36, root: 28, Q: 3 };

const url = { banana: new URL('./ground/banana.webp', import.meta.url).href, jungle: new URL('./ground/jungle.webp', import.meta.url).href, river: new URL('./ground/river.webp', import.meta.url).href, valley: new URL('./ground/valley.webp', import.meta.url).href, night: new URL('./ground/night.webp', import.meta.url).href, dawn: new URL('./ground/dawn.webp', import.meta.url).href };
const deep = { banana: new URL('./ground/banana-deep.webp', import.meta.url).href, jungle: new URL('./ground/jungle-deep.webp', import.meta.url).href, river: new URL('./ground/river-deep.webp', import.meta.url).href, valley: new URL('./ground/valley-deep.webp', import.meta.url).href, night: new URL('./ground/night-deep.webp', import.meta.url).href, dawn: new URL('./ground/dawn-deep.webp', import.meta.url).href };
const cap = { banana: new URL('./ground/banana-cap.webp', import.meta.url).href, jungle: new URL('./ground/jungle-cap.webp', import.meta.url).href, valley: new URL('./ground/valley-cap.webp', import.meta.url).href };
const tuft = { banana: new URL('./ground/banana-tuft.webp', import.meta.url).href, jungle: new URL('./ground/jungle-tuft.webp', import.meta.url).href, river: new URL('./ground/river-tuft.webp', import.meta.url).href, valley: new URL('./ground/valley-tuft.webp', import.meta.url).href };
const rim = { banana: new URL('./ground/banana-rim.webp', import.meta.url).href, jungle: new URL('./ground/jungle-rim.webp', import.meta.url).href, valley: new URL('./ground/valley-rim.webp', import.meta.url).href };
const mound = { banana: new URL('./ground/banana-mound.webp', import.meta.url).href, jungle: new URL('./ground/jungle-mound.webp', import.meta.url).href, river: new URL('./ground/river-mound.webp', import.meta.url).href, valley: new URL('./ground/valley-mound.webp', import.meta.url).href };
/** รายการภาพพื้นของด่านหนึ่ง ใส่รวมกับภาพฉากของด่านนั้น (โหลด ส่งเข้าการ์ดจอ และทิ้งพร้อมกัน) */
export const groundSrc = (k) => ({ ground: url[k], deepsoil: deep[k], ...(cap[k] ? { cap: cap[k] } : {}), ...(tuft[k] ? { tuft: tuft[k] } : {}), ...(rim[k] ? { rim: rim[k] } : {}), ...(mound[k] ? { mound: mound[k] } : {}) });
/** ช่วงพื้นตันบนจอ (เว้นหลุม) ให้ drawDeepSoil · basin = หลุมมีก้นดิน นับเป็นพื้นตันทั้งหมด */
export function solidSpans(pits, camera, basin) { let out = [[-40, VW + 40]]; if (!basin) for (const p of pits) { const a = p.x - camera, b = a + p.w; out = out.flatMap(([s, e]) => (b <= s || a >= e ? [[s, e]] : [[s, a], [b, e]].filter(([x, y]) => y > x))); } return out; }

const wrap = (v, m) => { const r = v % m; return r < 0 ? r + m : r; };
/** แปะแผ่นต่อซ้ำช่วงจอ s..e รอยต่อลงพิกเซลจอพอดี · y0 = แถวบนของภาพบนจอ · h = ความสูง · q = ความละเอียดภาพ */
function tile(ctx, im, s, e, camera, y0, h, q) {
  s = Math.max(s, -60); e = Math.min(e, VW + 60); if (!im || e <= s) return;
  const m = ctx.getTransform(), px = (x) => (Math.round(x * m.a + m.e) - m.e) / m.a;
  for (let x = s - wrap(s + camera, P); x < e; x += P) { const a = Math.max(s, x <= s ? s : px(x)), b = x + P >= e ? e : px(x + P); if (b <= a) continue; const from = Math.max(0, a - x) * q; ctx.drawImage(im, from, 0, Math.min(P * q - from, (b - a) * q), im.naturalHeight, a, y0, b - a, h); }          // ขอเกินขอบภาพแม้เศษพิกเซล = ปลายทางหดตาม เห็นเป็นเส้นบางที่รอยต่อ
}
/** พื้นช่วง s..e · im = ภาพ ground ของด่าน */
export const drawGroundTile = (ctx, im, s, e, camera) => tile(ctx, im, s, e, camera, GROUND_Y - UP, UP + LOW, Q);
/** ปากหลุมสองข้างของหลุม a..a+w */
export function drawCaps(ctx, im, a, w) { if (im) { drawCap(ctx, im, a, 1); drawCap(ctx, im, a + w, -1); } }
/** side 1 = หลุมอยู่ขวาของ x · -1 = หลุมอยู่ซ้าย */
export function drawCap(ctx, im, x, side) { if (!im) return; ctx.save(); ctx.translate(x, GROUND_Y - UP); ctx.scale(side, 1); ctx.drawImage(im, -CAP.x, 0, CAP.w, UP + LOW); ctx.restore(); }
/** หลุมดิน: ขอบหลุมฝั่งไกลมีพงหญ้าในเงา ใต้ลงไปเป็นผนังดินมืด ๆ ไล่ไปดำ */
export function drawHole(ctx, im, rimIm, a, w, camera, tint) {
  ctx.save(); ctx.beginPath(); ctx.rect(a, GROUND_Y, w, LOW + 1); ctx.clip(); if (im) tile(ctx, im, a, a + w, camera * 0.94 + 400, GROUND_Y - UP - 26, UP + LOW, Q);
  const g = ctx.createLinearGradient(0, GROUND_Y, 0, VIEW.H); g.addColorStop(0, `rgba(${tint},.84)`); g.addColorStop(0.45, `rgba(${tint},.93)`); g.addColorStop(1, `rgba(${tint},1)`); ctx.fillStyle = g; ctx.fillRect(a, GROUND_Y, w, LOW + 1);
  for (const [x, k] of [[a, 1], [a + w, -1]]) { const v = ctx.createLinearGradient(x, 0, x + k * 20, 0); v.addColorStop(0, 'rgba(10,2,8,.6)'); v.addColorStop(1, 'rgba(10,2,8,0)'); ctx.fillStyle = v; ctx.fillRect(Math.min(x, x + k * 20), GROUND_Y, 20, LOW); }
  ctx.restore(); drawRim(ctx, rimIm, a, w, camera);
}
/** พงหญ้าขอบหลุมฝั่งไกล (ขยับช้ากว่าขอบใกล้นิดหนึ่ง เห็นเป็นความลึก) */
export const drawRim = (ctx, im, a, w, camera) => tile(ctx, im, a, a + w, camera * 0.94 + 400, GROUND_Y - UP + 3, RIM.h, RIM.Q);
/**
 * จอ iPad: ดินจริงต่อลงไปใต้ขอบล่างของฉาก (เรียกหลัง fillCoverExt) · h = ความสูงที่ต่อ · list = [[ภาพ, ความทึบ], …] · solids = ช่วงพื้นตัน [[s, e], …]
 * ใต้หลุมปล่อยแถบเดิมไว้ · เงาไล่มืดเข้าหาขอบจอเท่าแถบเดิม · over(y) = วาดของที่อยู่ระดับเดียวกับดินก่อนลงเงา (น้ำกับริมตลิ่งของด่าน 3)
 */
export function drawDeepSoil(ctx, list, camera, h, solids, over) {
  if (h <= 0 || !list.some(([im]) => im)) return;
  const m = ctx.getTransform(), y = (Math.round((VIEW.H) * m.d + m.f) - 1 - m.f) / m.d, H = Math.max(h, DEEP);
  ctx.save(); ctx.beginPath(); ctx.rect(-60, y, VW + 120, h + 2); ctx.clip();
  for (const [im, a] of list) if (im && a > 0.005) { ctx.globalAlpha = a; for (const [s, e] of solids) tile(ctx, im, s, e, camera, y, H, DQ); }
  ctx.globalAlpha = 1; over?.(y); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(10,4,20,0)'); g.addColorStop(1, 'rgba(10,4,20,.22)'); ctx.fillStyle = g; for (const [s, e] of solids) ctx.fillRect(s, y, e - s, h + 2);
  ctx.restore();
}
