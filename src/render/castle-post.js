/**
 * ที่เฝ้าของเจ้ากล้วยยาม (ด่าน 4) — ป้อมยามไม้ลายม่วงทอง + ป้อมประตูหน้าปราสาทราชากล้วย
 *   ภาพอบจาก tools/weekly-bg/keep.js → valley/post.webp · แสงข้างในประตูกับบานประตูสองบานวาดสดตรงนี้
 *   (x, y) = กลางฐาน บนจอ
 */
import { KEEP } from './valley-art.js';

const { Q, door: { r: R, y: DY }, list: L } = KEEP, TAU = Math.PI * 2;
let im = null, loading = null;
export const postReady = () => !!im;
export const loadPost = () => (loading ??= (async () => { const v = new Image(); v.src = new URL('./valley/post.webp', import.meta.url).href; await v.decode(); im = v; })().catch((e) => { loading = null; throw e; }));
const piece = (c, k) => { const m = L[k]; c.drawImage(im, m.x * Q, m.y * Q, m.w * Q, m.h * Q, -m.w / 2, m.low - m.h, m.w, m.h); };
/** บานประตูครึ่งหนึ่ง (g = -1 ซ้าย / 1 ขวา) พับรอบบานพับ k = 1 ปิดสนิท */
function leaf(c, g, k) { const m = L.leaves, w = m.w / 2; c.save(); c.translate(g * R, 0); c.scale(k, 1); c.translate(-g * R, 0); c.drawImage(im, (m.x + (g > 0 ? w : 0)) * Q, m.y * Q, w * Q, m.h * Q, g > 0 ? 0 : -w, m.low - m.h, w, m.h); if (k < 1) { c.globalAlpha *= (1 - k) * 0.5; c.fillStyle = '#2A1040'; c.fillRect(g > 0 ? 0 : -R, DY - R, R, R - DY); } c.restore(); }
/** บานประตูชุดเดียวกัน ยืดให้พอดีช่องประตูใหญ่ท้ายด่าน 4 (รัศมีโค้ง r · จุดเริ่มโค้ง dy) */
export function drawGateDoors(c, r, dy, open) {
  if (!im) return; c.save(); c.beginPath(); c.moveTo(-r - 1, 2); c.lineTo(-r - 1, dy); c.arc(0, dy, r + 1, Math.PI, 0); c.lineTo(r + 1, 2); c.closePath(); c.clip();
  c.scale(r / R, (r - dy) / (R - DY)); for (const d of [-1, 1]) leaf(c, d, Math.max(0.13, Math.cos(open * 1.44))); c.restore();
}
const hole = (c) => { c.beginPath(); c.moveTo(-R - 2, 1); c.lineTo(-R - 2, DY); c.arc(0, DY, R + 2, Math.PI, 0); c.lineTo(R + 2, 1); c.closePath(); };

export function drawSentryBox(c, x, y) { if (!im || x < -110 || x > 1070) return; c.save(); c.translate(x, y); piece(c, 'box'); c.restore(); }
/** open 0 ปิดสนิท … 1 เปิดกว้าง · inside(c) = วาดของที่อยู่หลังบานประตู (พิกัดเทียบกลางฐานประตู) */
export function drawFort(c, x, y, { open = 0, t = 0, inside } = {}) {
  if (!im || x < -210 || x > 1170) return; c.save(); c.translate(x, y);
  c.save(); hole(c); let g = c.createLinearGradient(0, DY - R, 0, 0); g.addColorStop(0, '#FFF6CF'); g.addColorStop(0.5, '#FFD77E'); g.addColorStop(1, '#F6A24C'); c.fillStyle = g; c.fill(); c.clip();
  for (let i = 0; i < 5; i++) { const p = (t * 0.006 + i / 5) % 1; c.globalAlpha = 0.5 * Math.sin(p * Math.PI); c.fillStyle = '#FFFBE4'; c.beginPath(); c.arc(Math.sin(i * 2.4 + t * 0.012) * 26, DY * 0.1 + DY * 1.3 * p, 2.4, 0, TAU); c.fill(); } c.globalAlpha = 1;
  inside?.(c); for (const d of [-1, 1]) leaf(c, d, Math.max(0.16, Math.cos(open * 1.41))); c.restore();
  piece(c, 'fort');
  if (open > 0.02) { g = c.createRadialGradient(0, 0, 4, 0, 0, 92); g.addColorStop(0, `rgba(255,214,120,${0.62 * open})`); g.addColorStop(1, 'rgba(255,196,96,0)'); c.save(); c.translate(0, 3); c.scale(1, 0.16); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 92, 0, TAU); c.fill(); c.restore(); }
  c.restore();
}
