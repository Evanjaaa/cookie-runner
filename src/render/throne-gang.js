// src/render/throne-gang.js
// ─────────────────────────────────────────────────────────────
// ภาพของ "แก๊งจอมป่วน" ลูกสมุนตัวอ้วนที่มาเสริมทัพในสนามบอสด่าน 5 (ผู้ใช้ 30 ธ.ค. 2026 "เอาตัวใหม่มาใส่ป่วนด้วยก็ได้")
//   ตัวละคร = ไฟล์ของผู้ใช้ชุดเดียวกับที่มาแย่งปลาด่าน 1–4 (render/fish-thief.js) ทุกท่าขนาดเดียวกัน ตามองน้องแมวตลอด
//   ฉกดาววิ่งหนี · ม้วนตัวเป็นลูกบอล · ต่อตัวเป็นหอคอย · นั่งเชียร์บนกำแพงตั้งแต่เฟส 3
// กติกา/จังหวะอยู่ที่ src/throne-gang.js
// ─────────────────────────────────────────────────────────────
import { drawFishThief, loadThief } from './fish-thief.js';
import { drawHopeStar } from './hope-star.js';
import { drawPeel } from './bosses/banana-grab.js';

const TAU = Math.PI * 2;
export const GANG_S = 1.06;          // เท่ากับในด่าน 1–4 (สูงราว 80)
export const BALL = { mid: 30, r: 27 };          // กลางลูกบอลสูงจากพื้น · รัศมีที่เห็น
let ready = false, loading = null;
export const loadGang = () => (loading ??= loadThief().then(() => { ready = true; }).catch((e) => { loading = null; throw e; }));
export const gangReady = () => ready;

const shadow = (ctx, x, y, w, a) => { ctx.save(); ctx.fillStyle = `rgba(40,14,44,${a})`; ctx.beginPath(); ctx.ellipse(x, y + 3, w, 5, 0, 0, TAU); ctx.fill(); ctx.restore(); };
/** ตัวเต็ม: (x, y) = เท้า · alt = ลอยจากพื้น · squash 0..1 = โดนเหยียบแบน · star = ถือดาวอยู่ */
export function drawGang(ctx, x, ground, { pose = 'run', t = 0, dir = 1, alt = 0, rot = 0, squash = 0, star = false, look = null, shade = true, shake = 0 } = {}) {          // star = ทูนดาวไว้บนหัว (เห็นชัดกว่าถือ)
  if (!ready) return; if (shade) shadow(ctx, x, ground, 25 - Math.min(12, alt * 0.09), 0.3 - Math.min(0.18, alt * 0.0016));
  ctx.save(); ctx.translate(x, ground - alt); if (rot) { ctx.translate(0, -36); ctx.rotate(rot); ctx.translate(0, 36); } if (squash) ctx.scale(1 + squash * 0.3, 1 - squash * 0.42);
  drawFishThief(ctx, 0, 0, { pose, t, s: GANG_S, dir, look: look && turned(look, rot), shake }); if (star) drawHopeStar(ctx, dir * 3, -84 + 2.5 * Math.sin(t * 0.36), 14, t / 60, { bob: false }); ctx.restore();
}
/** ทิศมองบนจอ → ทิศในภาพที่หมุนอยู่ */
const turned = ([x, y], a) => { const c = Math.cos(-a), s = Math.sin(-a); return [x * c - y * s, x * s + y * c]; };
const LIMBS = ['leaf', 'armL', 'armR', 'footR', 'shoeL'];
/** ม้วนเป็นลูกบอล: เก็บแขนขา เหลือตัวกลมกับหน้า หมุนตามทางที่กลิ้ง · h = กลางลูกสูงจากพื้น · press = แบนตอนกระทบพื้น */
export function drawBall(ctx, x, ground, h, rot, { t = 0, look = null, press = 0 } = {}) {
  if (!ready) return; shadow(ctx, x, ground, 27 - Math.min(13, h * 0.1), 0.32 - Math.min(0.2, h * 0.0018));
  ctx.save(); ctx.translate(x, ground - h); ctx.scale(1 + press * 0.16, 1 - press * 0.2); ctx.rotate(rot); drawFishThief(ctx, 2, BALL.mid + 2, { pose: 'leap', t: t * 0.4, s: GANG_S, look: look && turned(look, rot), skip: LIMBS }); ctx.restore();
}
/** กลีบบนหัวหันลงพื้น = ตัวกระเด้งขึ้นตามกลีบ (กลีบไม่จมพื้น) → กลางลูกสูงจากพื้นตอนกลิ้ง */
export function rollHeight(rot) { const k = Math.max(0, Math.min(1, (0.35 - Math.cos(rot)) / 0.7)); return BALL.mid + 14 * k * k * (3 - 2 * k); }
/** เส้นความเร็วหลังลูกบอล */
export function drawWhoosh(ctx, x, y, k) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,244,190,.75)'; for (const [dy, l, w] of [[-15, 30, 3], [0, 44, 3.6], [14, 26, 2.8]]) { ctx.globalAlpha = 0.7 * k; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x + 34, y + dy); ctx.lineTo(x + 34 + l, y + dy); ctx.stroke(); } ctx.restore(); }
/** เหงื่อแตกตอนวิ่งไม่ไหว */
export function drawSweat(ctx, x, y, t) { ctx.save(); for (let i = 0; i < 3; i++) { const k = (t * 0.03 + i / 3) % 1; ctx.globalAlpha = Math.sin(k * Math.PI); ctx.translate(0, 0); ctx.fillStyle = '#BFEFFF'; ctx.strokeStyle = '#4A86C8'; ctx.lineWidth = 1.6; const dx = x - 14 - i * 9 - k * 16, dy = y - 8 - Math.sin(k * Math.PI) * 14 + i * 5; ctx.beginPath(); ctx.moveTo(dx, dy - 6); ctx.quadraticCurveTo(dx + 6, dy + 2, dx, dy + 4); ctx.quadraticCurveTo(dx - 6, dy + 2, dx, dy - 6); ctx.fill(); ctx.stroke(); } ctx.restore(); }
/** ดาววนบนหัวตอนโดนเหยียบ */
export function drawDizzy(ctx, x, y, t) { for (let i = 0; i < 3; i++) { const a = t * 0.12 + i * TAU / 3; drawHopeStar(ctx, x + Math.cos(a) * 24, y + Math.sin(a) * 7, 5, 0, { bob: false, fx: false }); } }
/** ลูกศรสองชั้น = ต้องกระโดดสองครั้ง */
export function drawTwice(ctx, x, y, k, t) {
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; for (const i of [0, 1]) { const p = 0.55 + 0.45 * Math.sin(t * 9 - i * 1.1), dy = y - i * 17 - 3 * Math.sin(t * 7), v = () => { ctx.beginPath(); ctx.moveTo(x - 13, dy + 7); ctx.lineTo(x, dy - 5); ctx.lineTo(x + 13, dy + 7); ctx.stroke(); }; ctx.globalAlpha = k * (0.55 + 0.45 * p); ctx.strokeStyle = '#1F6FA8'; ctx.lineWidth = 9; v(); ctx.strokeStyle = '#C9F6FF'; ctx.lineWidth = 5; v(); } ctx.restore();
}
export { drawHopeStar, drawPeel };
