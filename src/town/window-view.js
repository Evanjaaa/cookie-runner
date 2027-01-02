// src/town/window-view.js
// ─────────────────────────────────────────────────────────────
// วิวนอกหน้าต่างปราสาทชั้น 1–2 เหมือนมองออกไปข้างนอกจริง ๆ (ผู้ใช้ 31 ธ.ค. 2026: "ตอนเราวิ่ง วิวข้างนอกก็ต้องขยับตาม ·
//   ยึดให้หน้าต่างตรงกลางเห็นน้ำตกแค่บานเดียว · ไม่ต้องยกทั้งฉากหลังมา จะได้ไม่แลค")
//   ผนังอบเป็นภาพนิ่งที่เจาะช่องกระจกทะลุ (เหลือแค่กรอบ ม่าน แสงสะท้อนบนกระจก) → ทุกเฟรมวาดวิวก่อน แล้วแปะผนังทับ
//   วิวซ้อนสี่ชั้น เลื่อนตามกล้องไม่เท่ากัน ยิ่งไกลยิ่งตามจอ: ฟ้า/ดาว/ดวงอาทิตย์ → เมฆ → หุบเขากับน้ำตกสด → ยอดไม้ใกล้ปราสาท
//   แต่ละชั้น = แปะภาพที่อบไว้แล้วครั้งเดียว ไม่วาดฉากใหม่
// ห้อง = { id, span, n, art(g, i, view) ผนังช่วงที่ i, main ช่วงของหน้าต่างบานใหญ่, y, scale แถบหุบเขา, fall น้ำตกห่างกลางบานแค่ไหน, sky(S) สีฟ้า, body(S) ดวงบนฟ้า }
// ─────────────────────────────────────────────────────────────
import { sky, windowTwinkles, drawMoonPhase } from './castle-sky.js';
import { lg } from './world.js';
import { puff, drawOutlook, outlookPeriod, drawTreetops } from './roof-vista.js';

/** วิวเลื่อนในกรอบหน้าต่างกี่ส่วนของระยะที่กล้องเดิน (0 = ติดกับผนัง · 1 = ติดกับจอ ไกลสุดขอบฟ้า) */
export const SLIDE = { sky: 0.40, cloud: 0.33, hills: 0.27, trees: 0.12 };
const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, w); cv.height = Math.max(1, h); return cv; };
const rooms = {};
/** ใช้แทนวิวตอนอบผนัง: เจาะช่องกระจกให้ทะลุ (glass = แสงสะท้อนบนกระจก วาดทับช่องไว้ในภาพผนัง) */
export const openView = (glass) => (c, l, r, top, bottom, seed) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = 1; c.fillStyle = '#000'; c.fillRect(l - 2, top - 2, r - l + 4, bottom - top + 4); c.restore(); glass?.(c, l, r, top, bottom, seed); };
/** กรอบกระจกของช่วงที่ i [ซ้าย, บน, กว้าง, สูง] · null = ช่วงนี้ไม่มีหน้าต่าง */
function boxOf(o, i) { let box = null; o.art(canvas(1, 1).getContext('2d'), i, (c, l, r, top, bottom) => { box = [l, top, r - l, bottom - top]; }); return box; }
/** ดวงอาทิตย์/จันทร์พร้อมแสงฟุ้ง อบครั้งเดียวต่อช่วงเวลา */
const BODY = 70;
function bodyOf(R, o, S, k) {
  const key = S.key + '|' + k; if (R.bodyKey === key) return R.body; const cv = R.body ||= canvas(1, 1); cv.width = cv.height = Math.ceil(BODY * 2 * k); const g = cv.getContext('2d'); g.scale(k, k); g.translate(BODY, BODY);
  const soft = (r, col, a) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${col},${a})`); q.addColorStop(0.45, `rgba(${col},${a * 0.5})`); q.addColorStop(1, `rgba(${col},0)`); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); }, b = o.body;
  g.globalAlpha = 1 - S.night; soft(b.glow, '255,243,180', 0.95); g.fillStyle = '#FFFCE0'; g.beginPath(); g.arc(0, 0, b.r, 0, 7); g.fill();
  g.globalAlpha = S.night; soft(40, '255,237,248', 0.6); drawMoonPhase(g, 0, 0, b.r, S.moon, '#FFF5CD', true); R.bodyKey = key; return cv;
}

/** วิวหลังกระจกทุกบานที่เห็น — เรียกก่อนวาดผนัง (ผนังเจาะช่องกระจกไว้แล้ว ส่วนที่เลยกรอบผนังทับเอง) */
export function drawWindowViews(c, camX, vw, t, o) {
  const k = c.getTransform().a, S = sky(), R = rooms[o.id] || (rooms[o.id] = { at: [] }), { span } = o, look = camX + vw / 2, turn = outlookPeriod(o.scale), b = o.body;
  for (let i = Math.max(0, Math.floor(camX / span)); i <= Math.min(o.n - 1, Math.floor((camX + vw) / span)); i++) {
    const box = R.at[i] === undefined ? (R.at[i] = boxOf(o, i)) : R.at[i]; if (!box) continue;
    const [l, top, w, h] = box, r = l + w; if (i * span + l > camX + vw || i * span + r < camX) continue;
    const main = i === o.main, off = look - (i * span + span / 2), move = (s) => span / 2 + off * s;   // off = กล้องอยู่ห่างกลางบานนี้แค่ไหน
    c.save(); c.translate(i * span, 0); c.beginPath(); c.rect(l - 1, top - 1, w + 2, h + 2); c.clip();
    c.fillStyle = o.sky(c, S, lg); c.fillRect(l - 1, top - 1, w + 2, h + 2);
    if (S.night + S.dusk > 0.05) for (let n = Math.floor((l - move(SLIDE.sky)) / 210), z = 0; z < 3; n++, z++) { const sx = move(SLIDE.sky) + n * 210; if (sx < r) stars(c, sx, top, i * 7 + n, S, t); }
    if (main) { const p = bodyOf(R, o, S, k), bx = move(SLIDE.sky) + (S.night > 0.5 ? b.night[0] : b.day[0]), by = S.night > 0.5 ? b.night[1] : b.day[1]; if (bx + BODY > l && bx - BODY < r) c.drawImage(p, bx - BODY, by - BODY, BODY * 2, BODY * 2); }
    c.globalAlpha = 0.62 * S.day + 0.5 * S.dusk + 0.24 * S.night;
    for (let n = 0; n < 3; n++) { const cw = 74 + n * 22, per = 460, q = (((move(SLIDE.cloud) + n * 171 + i * 97 + t * 0.022 - l) % per) + per) % per + l - cw; if (q < r) puff(c, S, q, top + h * [0.10, 0.30, 0.20][n], cw, cw * 0.4, n % 2); }
    c.globalAlpha = 1; drawOutlook(c, S, t, { x: move(SLIDE.hills) + (main ? o.fall : turn / 2), y: o.y, scale: o.scale, left: l, right: r, water: main });   // บานอื่นหันไปอีกด้านของหุบเขา
    drawTreetops(c, S, move(SLIDE.trees) + i * 61, top + h, l, r);
    c.restore();
  }
}
const rnd = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
/** ดาวหนึ่งแผ่น (กว้าง 210) + ดาวระยิบกับดาวตกของเดิม */
function stars(g, x, top, seed, S, t) {
  const a = S.night; if (a > 0.03) { g.globalAlpha = a * 0.9; g.fillStyle = '#FFFBEA'; g.beginPath(); for (let i = 0; i < 26; i++) { const px = x + rnd(seed * 31 + i) * 210, py = top + 6 + rnd(seed * 17 + i + 0.4) * 96, r = i % 5 ? 0.55 : 1; g.moveTo(px + r, py); g.arc(px, py, r, 0, 7); } g.fill(); }
  windowTwinkles(g, x, x + 210, top, top + 170, seed, t, S.night + S.dusk * 0.3); g.globalAlpha = 1;
}
