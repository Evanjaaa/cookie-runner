// src/town/feed/cat-sprites.js — แปลงน้องจิบิท่านั่งเป็นภาพเก็บไว้ในเครื่อง แล้วแปะซ้ำ (ผู้ใช้ 17 ธ.ค. 2026 "วาดสดแล้วแลค")
// ภาพสร้างจาก drawChibi ตัวจริงตอนใช้ครั้งแรก ไม่มีไฟล์ให้โหลด — แก้ดีไซน์น้องใน chibi.js แล้วภาพเปลี่ยนตามเอง ไม่ต้องแปลงใหม่
// หายใจ/หางแกว่ง = 16 ภาพ เล่นไป-กลับ (ต่อกันเนียน) · ตา ปาก หู ทิศมอง ปัดเป็นขั้น · สร้างภาพใหม่ไม่เกิน 1 ภาพต่อเฟรม ระหว่างรอใช้ภาพก่อนหน้า
import { drawChibi } from '../../render/chibi.js';
import { grade } from '../care-light.js';

export const BOX_W = 420, BOX_H = 440, FOOT = 420, PAD = 34;   // กรอบตัว (หน่วยจิบิ) · เส้นเท้า · ขอบเผื่อเงา
const STEPS = 16, MAX = 190, HEAD = 132.4, WHISK = [BOX_W / 2 - HEAD - 34, BOX_W / 2 + HEAD].map((x) => [x + PAD, FOOT + PAD - 242, 34, 108]);   // ข้างแก้มนอกเส้นหัว = บริเวณหนวด (chibi.js whiskers)
const store = new Map();
let tmp = null, budget = 1, rest = 0;
export const spriteStats = { made: 0 };   // วัดผล: สร้างภาพไปแล้วกี่ครั้ง
/** เริ่มเฟรมใหม่ · เครื่องช้า: ภาพที่แล้วใช้เวลานาน = เว้นช่วงก่อนทำภาพถัดไป เฟรมระหว่างนั้นได้วิ่งเต็มที่ (เครื่องเร็วทำได้ทุกเฟรมเหมือนเดิม) */
export const tickSprites = () => { budget = performance.now() >= rest ? 1 : 0; };
export const clearSprites = () => { store.clear(); tmp = null; };
/** เฟรมนี้ยังไม่ได้สร้างภาพใหม่ = ว่างพอจะทำภาพที่กำลังจะใช้ไว้ล่วงหน้า */
export const idleSprites = () => budget > 0;

/** ขนเปียก: ย้อมน้ำเงินจางจากขอบตัว (หน้าใสเหมือนเดิม) + เส้นขนแนบวาว + เม็ดน้ำเกาะ — เฉพาะในรูปน้อง ไม่ล้นขอบ */
function soak(c) {
  const X = BOX_W / 2, Y = FOOT;
  c.save(); c.globalCompositeOperation = 'source-atop';
  const r = c.createRadialGradient(X, Y - 196, 50, X, Y - 186, 235); r.addColorStop(0, 'rgba(96,132,206,.05)'); r.addColorStop(0.45, 'rgba(92,126,204,.2)'); r.addColorStop(1, 'rgba(66,92,178,.46)'); c.fillStyle = r; c.fillRect(0, 0, BOX_W, BOX_H);
  c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.62)';
  for (const [x0, y0, x1, y1, x2, y2, w] of [[-64, -302, -86, -282, -98, -252, 6], [-38, -308, -52, -294, -60, -272, 4.5], [46, -306, 58, -294, 64, -274, 4.5], [74, -298, 92, -280, 102, -254, 6], [-116, -190, -114, -168, -102, -150, 5], [-62, -92, -72, -70, -72, -44, 5], [60, -92, 70, -70, 70, -44, 5], [-8, -100, -4, -84, -8, -66, 4]]) { c.lineWidth = w; c.beginPath(); c.moveTo(X + x0, Y + y0); c.quadraticCurveTo(X + x1, Y + y1, X + x2, Y + y2); c.stroke(); }
  for (const [x, y, s] of [[-104, -226, 8], [108, -222, 8], [-20, -290, 7], [20, -272, 6], [98, -160, 7], [-84, -134, 6], [-40, -62, 7], [38, -74, 7], [4, -44, 6]]) { c.fillStyle = 'rgba(206,236,255,.85)'; c.beginPath(); c.ellipse(X + x, Y + y, s * 0.74, s, 0, 0, Math.PI * 2); c.fill(); c.fillStyle = '#FFF'; c.beginPath(); c.arc(X + x - s * 0.22, Y + y - s * 0.34, s * 0.28, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

const q = (v, n) => Math.round(v * n) / n;
/**
 * ภาพของน้องตอนนี้ → { cv } หรือ null · mem = ที่จำภาพล่าสุดของตัวนี้
 * o: { look, t (เฟรม 60/วิ), px (พิกเซลจริงต่อหน่วยจิบิ), sleep, right, shadow, ear, open, mouth, gaze {x,y}, puppy
 *      · tb เวลาของการกะพริบตา/กระดิกหู แยกจาก t (หยุดท่าหายใจไว้แต่ยังกะพริบตา)
 *      · lit = { L แสงจาก care-light.js, ux ทิศแสง } ย้อมแสง+เส้นแสงขอบตัวลงในภาพ
 *      · wet ขนเปียก · leap 'up' | 'down' ท่ากระโดดลอยตัว (หน้าอาบน้ำ town/bath/) }
 */
export function catSprite(mem, o) {
  const half = o.sleep ? 120 : 75, from = o.sleep ? 60 : 37.5, ph = (o.t % (half * 2)) / half, b0 = Math.round((ph < 1 ? ph : 2 - ph) * (STEPS - 1));
  let open = o.open ?? 1, ear = o.ear || 0; const tb = o.tb ?? o.t;
  if (!o.sleep && o.open == null) { const d = Math.abs((tb % 250) - 232); if (d < 7) open = d < 3 ? 0 : 0.5; const e = tb % 420; if (e < 18) ear += Math.sin((e / 18) * Math.PI) * 0.1; }
  const g = o.gaze && open ? [q(o.gaze.x, 2), q(o.gaze.y, 2)] : null, pup = o.puppy && open ? 1 : 0, m = q(o.mouth || 0, 4), er = q(ear, 20), px = Math.round(o.px * 100) / 100;
  const b = m || er || open < 1 || pup ? b0 & ~1 : b0;   // กำลังทำหน้า/จ้องข้าว = ขยับตัว 8 ขั้นพอ (ภาพที่ต้องเก็บน้อยลงครึ่งหนึ่ง)
  const key = [o.look, px, o.sleep ? 1 : 0, o.right ? 1 : 0, o.shadow ? 1 : 0, b, open, m, er, g, pup, o.wet ? 1 : 0, o.leap || '', o.lit ? `${o.lit.L.key}/${o.lit.ux}` : ''].join('|');
  if (import.meta.env?.DEV && window.__noSprite) store.clear(), budget = 9;   // เทียบกับวาดสดทุกเฟรม (ทดสอบเท่านั้น)
  let e = store.get(key);
  if (e) { store.delete(key); store.set(key, e); return (mem.last = e); }
  if (budget <= 0 && mem.last && mem.last.look === o.look) return mem.last;
  budget--; spriteStats.made++; const t0 = performance.now();
  const P = PAD * px, W = Math.ceil(BOX_W * px + P * 2), H = Math.ceil(BOX_H * px + P * 2);
  tmp ??= document.createElement('canvas'); if (tmp.width !== W || tmp.height !== H) { tmp.width = W; tmp.height = H; }
  const c = tmp.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(px, 0, 0, px, P, P);
  if (o.leap) drawChibi(c, BOX_W / 2, FOOT, 1, { view: 'q', look: o.look, t: 40, act: 'idle', walk4: o.leap === 'up' ? 0 : 1, walkPhase: o.leap === 'up' ? 0.5 : 1.5, faceRight: !!o.right, fx: { ear: er - 0.04, mouth: m || 0.45, open, tailRot: o.leap === 'up' ? 0.3 : -0.2 } });
  else drawChibi(c, BOX_W / 2, FOOT, 1, { view: 'sit', look: o.look, t: from + (b / (STEPS - 1)) * half, act: o.sleep ? 'sleep' : 'idle', faceRight: !!o.right, fx: { ear: er, ...(o.sleep ? {} : { open }), mouth: m, ...(g ? { gaze: { x: g[0], y: g[1] }, puppy: pup } : {}) } });
  if (o.wet) soak(c);
  const cv = store.size >= MAX ? store.get(store.keys().next().value).cv : document.createElement('canvas');
  if (store.size >= MAX) store.delete(store.keys().next().value);
  cv.width = W; cv.height = H;
  const d = cv.getContext('2d'); if (o.shadow) { d.shadowColor = 'rgba(88,44,128,.34)'; d.shadowBlur = o.shadow; d.shadowOffsetY = o.shadow / 4; }   // เงาขอบตัวอบรวมในภาพ (เดิมเบลอใหม่ทุกเฟรม)
  d.drawImage(o.lit ? grade(tmp, o.lit.L, { ux: o.lit.ux, rim: 5.5 * px, skip: WHISK.map((r) => r.map((v) => v * px)) }) : tmp, 0, 0);
  e = { cv, px, look: o.look }; store.set(key, e); const t1 = performance.now(); if (t1 - t0 > 5) rest = t1 + Math.min(90, (t1 - t0) * 1.4);
  return (mem.last = e);
}
