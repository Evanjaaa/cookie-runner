// src/render/grass-mound.js
// ─────────────────────────────────────────────────────────────
// เนินหญ้าของโหมดผจญภัยด่าน 1–4 (ผู้ใช้ 2 ม.ค. 2027: วาดพื้นหญ้านูนให้เป็นสไตล์ใหม่) — หญ้าชุดเดียวกับพื้นที่วิ่ง ไม่มีเส้นขอบเข้ม
//   <ด่าน>-mound.webp = ผืนหญ้าหนา (tools/weekly-bg/ground.js paintMound) y 0 = ผิวที่น้องเหยียบ · ติดลบ = ปลายหญ้าที่โผล่เหนือผิว
//   ตอนใช้จริงเลื่อนผืนหญ้าลงทีละแนวตั้งให้โค้งตามผิวเนิน (platTop เส้นเดียวกับฟิสิกส์) แล้วลงแสงเงาตามความลาด — กว้าง/สูงเท่าไรลายก็ไม่ยืด
//   ประกอบครั้งเดียวต่อเนินหนึ่งลูก เก็บไว้ใช้ซ้ำ และเตรียมก่อนเนินเข้าจอ
// ─────────────────────────────────────────────────────────────
import { GROUND_Y } from '../config.js';

/** P = ลายวนทุกกี่หน่วย · up = ปลายหญ้าเหนือผิว · deep = ลึกจากผิวลงไป (เนินสูงสุดในหน้าออกแบบ 140) · Q = ความละเอียด */
export const MOUND = { P: 720, up: 24, deep: 152, Q: 2.25 };
/** FOOT = ชายล่างจางหายใต้เส้นพื้นเท่าไร · SIDE = ปลายสองข้างจางเข้าหาหญ้าของพื้น */
const FOOT = 12, SIDE = 26, KEEP = 10, made = new Map();
/** สีแดดกับสีเงาของหญ้าแต่ละด่าน (เงาเป็นเขียวสดของด่านนั้น ไม่ใช่ดำ เนินจึงไม่ขุ่น) */
export const TURF = { banana: ['238,255,120', '30,116,20'], jungle: ['226,255,130', '8,92,62'], river: ['246,255,130', '36,118,34'], valley: ['255,250,176', '104,74,60'] };

/** สีดอกบนเนิน [โคนกลีบ, ปลายกลีบ, เกสร] ชุดเดียวกับดอกบนพื้นของด่านนั้น */
const BLOOM = { banana: [['#F3E3C8', '#FFFFFF', '#FFC83C'], ['#F3E3C8', '#FFFFFF', '#FFC83C'], ['#F6B63C', '#FFEB94', '#E88A2C']], jungle: [['#C79BF2', '#F8EAFF', '#FFE27A'], ['#F2A0C4', '#FFE6F0', '#FFE27A']], river: [['#F29BC0', '#FFEAF3', '#FFE27A'], ['#9CC4F4', '#F0F8FF', '#FFE27A']], valley: [['#B98AE8', '#F2E4FF', '#FFE9A0']] };
/** ดอกเล็กห้ากลีบแบบบนพุ่มด่าน 2 */
export function bloom(c, x, y, R0, rot, [inn, out, heart] = ['#C79BF2', '#F8EAFF', '#FFE27A']) { c.save(); c.translate(x, y); c.scale(1, 0.86); c.rotate(rot); for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); const g = c.createRadialGradient(0, -R0 * 0.2, 0, 0, -R0 * 0.6, R0 * 0.8); g.addColorStop(0, inn); g.addColorStop(1, out); c.fillStyle = g; c.beginPath(); c.ellipse(0, -R0 * 0.62, R0 * 0.42, R0 * 0.56, 0, 0, TAU); c.fill(); } c.fillStyle = heart; c.beginPath(); c.arc(0, 0, R0 * 0.3, 0, TAU); c.fill(); c.restore(); }
const hash = (n) => { const v = Math.sin(n * 12.9898 + 4.1414) * 43758.5453; return v - Math.floor(v); };
const TAU = Math.PI * 2;

const keyOf = (p, kind) => `${kind}|${((Math.round(p.x) % MOUND.P) + MOUND.P) % MOUND.P}|${p.w}x${p.h}`;
/** เตรียมภาพเนินไว้ก่อนเข้าจอ · คืน true ถ้าเพิ่งประกอบใหม่ (ทำเฟรมละลูกพอ) */
export function warmMound(p, kind, im, top) { if (made.has(keyOf(p, kind))) return false; moundOf(p, kind, im, top); return true; }
/** ภาพเนินหนึ่งลูก · kind = ชื่อด่านใน TURF · im = ผืนหญ้าของด่าน · top(u) = ความสูงผิวจากเส้นพื้น ณ ระยะ u จากปลายซ้าย */
export function moundOf(p, kind, im, top) {
  const { P, up, deep, Q } = MOUND, at = ((Math.round(p.x) % P) + P) % P, key = keyOf(p, kind); let cv = made.get(key);
  if (cv) { made.delete(key); made.set(key, cv); return cv; }
  cv = document.createElement('canvas'); cv.width = Math.ceil(p.w * Q); cv.height = Math.ceil((up + p.h + FOOT) * Q);
  const [sun, dark] = TURF[kind], c = cv.getContext('2d'), W = cv.width, H = cv.height, iw = im.naturalWidth || im.width, tall = Math.round((up + deep) * Q), x0 = Math.round(at * Q), line = (up + p.h) * Q;
  // แนวตั้งที่อยู่ระดับเดียวกันแปะทีเดียวทั้งช่วง (สันเนินราบ = ครั้งเดียว) ระดับลงพิกเซลภาพพอดี ใบหญ้าจึงคม
  const level = (i) => Math.round((p.h - top(i / Q)) * Q);
  for (let i = 0, y = level(0); i < W;) { const s = (x0 + i) % iw; let n = 1, ny = y; while (i + n < W && s + n < iw && (ny = level(i + n)) === y) n++; c.drawImage(im, s, 0, n, tall, i, y, n, tall); i += n; y = i < W ? level(i) : 0; }
  // แสงตามความลาด: แดดมาจากซ้ายบน ลาดซ้ายสว่าง ลาดขวาค่อย ๆ เข้าเงา
  c.globalCompositeOperation = 'source-atop'; let g = c.createLinearGradient(0, 0, W, 0);
  for (let i = 0; i <= 48; i++) { const u = p.w * i / 48, k = (top(Math.min(p.w, u + 6)) - top(Math.max(0, u - 6))) / 12; g.addColorStop(i / 48, k > 0 ? `rgba(${sun},${Math.min(0.16, k * 0.26)})` : `rgba(${dark},${Math.min(0.34, -k * 0.55)})`); }
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // ท้องเนินค่อย ๆ เข้าเงาลงไปหาตีน แล้วจางหายใต้กอหญ้าของพื้น
  g = c.createLinearGradient(0, line - Math.min(46, p.h) * Q, 0, line); g.addColorStop(0, `rgba(${dark},0)`); g.addColorStop(1, `rgba(${dark},.3)`); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // ดอกไม้เล็ก ๆ กระจายบนเนิน (ตำแหน่งผูกกับพิกัดโลก)
  c.globalCompositeOperation = 'source-over'; c.save(); c.scale(Q, Q);
  for (let wx = Math.ceil((p.x + 44) / 30) * 30; wx < p.x + p.w - 44; wx += 30) {
    const r = hash(wx), u = wx - p.x + (r - 0.5) * 24, h = top(u), look = BLOOM[kind][Math.floor(hash(wx + 3) * BLOOM[kind].length)]; if (r > 0.72 || h < 26) continue;
    const y = up + p.h - h + 11 + hash(wx + 7) * Math.min(h - 24, 52), s = 2.5 + hash(wx + 5) * 0.7; bloom(c, u, y, s, r * 6, look); if (hash(wx + 9) < 0.45) bloom(c, u + (r < 0.36 ? 6.5 : -6.5), y + 2.6, s * 0.76, r * 9, look);
  }
  c.restore();
  c.globalCompositeOperation = 'destination-out'; g = c.createLinearGradient(0, line - 1, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, line - 1, W, H);
  for (const [a, b] of [[0, SIDE * Q], [W, W - SIDE * Q]]) { g = c.createLinearGradient(a, 0, b, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(Math.min(a, b), 0, SIDE * Q, H); }
  made.set(key, cv); if (made.size > KEEP) made.delete(made.keys().next().value); return cv;
}
/** แปะเนินลงจอ */
export function drawMound(ctx, p, kind, im, top, camera) {
  const cv = moundOf(p, kind, im, top); ctx.drawImage(cv, p.x - camera, GROUND_Y - p.h - MOUND.up, cv.width / MOUND.Q, cv.height / MOUND.Q);
}
