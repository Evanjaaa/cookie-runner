// src/render/journey/card.js
// ─────────────────────────────────────────────────────────────
// กรอบผลด่านที่ลอยลงมาระหว่างน้องวิ่ง + ชื่อด่านถัดไป — วาดบนผ้าใบเดียวกับเกม อยู่บนสุด ไม่ซูมตามกล้อง
//   กรอบเป็นวุ้นขาวชมพูโปร่ง ขอบทอง มีหูแมว · ตัวเลขทั้งหมดมาจาก board ของ stage-journey.js (ภาพอย่างเดียว)
//   ส่วนที่อยู่นิ่ง (กรอบ หู ริบบิ้น) วาดเก็บเป็นภาพครั้งเดียวต่อขนาดจอ
// ─────────────────────────────────────────────────────────────
import { LIVES, VIEW } from '../../config.js';
import { coverExt } from '../cover-ext.js';
import { drawHeart } from '../entities.js';
import { drawGoldFish } from '../gold-fish.js';
import { drawHopeStar, drawHopeStarBurst, starPath } from '../hope-star.js';
import { jelly, label } from '../mini-banner.js';

const { W, H } = VIEW, TAU = Math.PI * 2, CARD = { w: 500, h: 176, top: 46 }, PAD = { x: 34, top: 60, low: 34 };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k), back = (u) => { const c = 1.5, v = clamp(u) - 1; return 1 + (c + 1) * v * v * v + c * v * v; };
const FONT = (px, w = 700) => `${w} ${px}px Mali, Mitr, sans-serif`, num = (n) => Math.round(n).toLocaleString('en-US');
const lin = (c, x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, q]) => g.addColorStop(p, q)); return g; };
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };

function twinkle(c, x, y, r, a = 1, fill = '#FFFFFF') { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.fillStyle = fill; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, d = i % 2 ? r * 0.3 : r; c.lineTo(Math.cos(q) * d, Math.sin(q) * d); } c.closePath(); c.fill(); c.restore(); }
function paw(c, x, y, s, fill, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = fill; c.beginPath(); c.ellipse(0, 4, 8, 6.6, 0, 0, TAU); for (const [a, b, q] of [[-9.4, -4, -0.4], [-3.6, -9, -0.12], [3.6, -9, 0.12], [9.4, -4, 0.4]]) { c.moveTo(a, b); c.ellipse(a, b, 2.9, 3.9, q, 0, TAU); } c.fill(); c.restore(); }
const GOLD = [[0, '#FFF3BE'], [0.3, '#FFD36A'], [0.55, '#F0A63E'], [0.8, '#FFE08C'], [1, '#E99A3A']];

/** ภาพนิ่งของกรอบ · จุดเริ่ม = กลางขอบบนของตัวกรอบ */
function paintPanel(c) {
  const { w, h } = CARD, x = -w / 2, gold = lin(c, x, 0, -x, h, ...GOLD);
  // หูแมวโผล่หลังกรอบ
  for (const g of [-1, 1]) {
    c.save(); c.translate(g * (w / 2 - 74), 12); c.scale(g, 1); c.rotate(0.16); const ear = (k) => { c.beginPath(); c.moveTo(-37 * k, 8); c.quadraticCurveTo(-19 * k, -30 * k, 3, -47 * k); c.quadraticCurveTo(11 * k, -53 * k, 17 * k, -43 * k); c.quadraticCurveTo(33 * k, -16 * k, 38 * k, 8); c.closePath(); };
    c.save(); c.shadowColor = 'rgba(70,26,90,.28)'; c.shadowBlur = 12; c.shadowOffsetY = 4; ear(1); c.fillStyle = lin(c, 0, -46, 0, 8, [0, '#FFFDF8'], [1, '#FFE6F1']); c.fill(); c.restore(); ear(1); c.lineWidth = 3.4; c.strokeStyle = gold; c.lineJoin = 'round'; c.stroke();
    c.translate(1, 2); ear(0.62); c.fillStyle = lin(c, 0, -30, 0, 6, [0, '#FFC6DC'], [1, '#FF9DC2']); c.fill(); c.restore();
  }
  c.save(); c.shadowColor = 'rgba(62,24,84,.34)'; c.shadowBlur = 20; c.shadowOffsetY = 8; rr(c, x, 0, w, h, 32); c.fillStyle = 'rgba(255,246,252,.9)'; c.fill(); c.restore();
  c.save(); c.globalCompositeOperation = 'destination-out'; rr(c, x + 1, 1, w - 2, h - 2, 31); c.fill(); c.restore();          // เงาอยู่นอกกรอบเท่านั้น เนื้อกรอบจึงโปร่งจริง
  rr(c, x, 0, w, h, 32); c.fillStyle = lin(c, 0, 0, 0, h, [0, 'rgba(255,253,247,.9)'], [0.5, 'rgba(255,240,248,.86)'], [1, 'rgba(240,226,255,.86)']); c.fill();
  c.save(); rr(c, x, 0, w, h, 32); c.clip();
  c.fillStyle = lin(c, 0, 0, 0, 46, [0, 'rgba(255,255,255,.75)'], [1, 'rgba(255,255,255,0)']); c.fillRect(x, 0, w, 46);
  for (const [px, py, s, q] of [[x + 30, h - 26, 1.5, -0.4], [-x - 28, h - 30, 1.7, 0.35], [x + 26, 34, 1.05, 0.3], [-x - 26, 36, 1.1, -0.25]]) paw(c, px, py, s, 'rgba(255,168,204,.26)', q);
  c.restore();
  rr(c, x, 0, w, h, 32); c.lineWidth = 4; c.strokeStyle = gold; c.stroke(); rr(c, x + 4.4, 4.4, w - 8.8, h - 8.8, 28); c.lineWidth = 1.4; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke();
  // ริบบิ้นชื่อ
  for (const g of [-1, 1]) { c.fillStyle = '#D2558C'; c.beginPath(); c.moveTo(g * 104, -8); c.lineTo(g * 146, -8); c.lineTo(g * 134, 7); c.lineTo(g * 146, 22); c.lineTo(g * 104, 22); c.closePath(); c.fill(); c.fillStyle = '#A83C70'; c.beginPath(); c.moveTo(g * 104, 22); c.lineTo(g * 119, 22); c.lineTo(g * 104, 14); c.closePath(); c.fill(); }
  c.save(); c.shadowColor = 'rgba(120,30,80,.35)'; c.shadowBlur = 10; c.shadowOffsetY = 4; rr(c, -119, -23, 238, 41, 20.5); c.fillStyle = lin(c, 0, -23, 0, 18, [0, '#FFA6CB'], [0.5, '#FA82B2'], [1, '#EC629C']); c.fill(); c.restore();
  rr(c, -108, -20, 216, 16, 8); c.fillStyle = lin(c, 0, -20, 0, -4, [0, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,.05)']); c.fill(); rr(c, -119, -23, 238, 41, 20.5); c.lineWidth = 2.6; c.strokeStyle = gold; c.stroke();
}
let shot = null;
/** เตรียมภาพกรอบไว้ก่อน (ตอนผ่านเส้นชัย) */
export function warmCard(scale = 2) {
  const s = Math.max(1, Math.min(3, scale || 1)); if (shot?.s === s) return shot;
  const w = CARD.w + PAD.x * 2, h = CARD.h + PAD.top + PAD.low, cv = document.createElement('canvas'); cv.width = Math.ceil(w * s); cv.height = Math.ceil(h * s);
  const c = cv.getContext('2d'); c.scale(s, s); c.translate(w / 2, PAD.top); paintPanel(c); return (shot = { s, cv, w, h });
}

/** ช่องรายการหนึ่งช่อง โผล่แบบเด้งเบา ๆ · draw วาดเทียบกลางช่อง */
function chip(c, x, y, w, h, k, tone, draw) {
  if (k <= 0) return; const z = 0.82 + 0.18 * back(k); c.save(); c.globalAlpha *= clamp(k * 1.6); c.translate(x + w / 2, y + h / 2); c.scale(z, z);
  rr(c, -w / 2, -h / 2, w, h, 17); c.fillStyle = tone === 'gold' ? lin(c, 0, -h / 2, 0, h / 2, [0, 'rgba(255,236,168,.95)'], [1, 'rgba(255,204,104,.95)']) : 'rgba(255,255,255,.72)'; c.fill();
  c.lineWidth = 1.4; c.strokeStyle = tone === 'gold' ? 'rgba(255,250,222,.95)' : 'rgba(255,196,220,.8)'; c.stroke(); draw(w, h); c.restore();
}
const text = (c, s, x, y, px, fill, align = 'center', w = 700) => { c.font = FONT(px, w); c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(s, x, y); };
/** ชื่อยาวเกินช่องย่อลงให้พอดี */
function fitText(c, s, x, y, px, max, fill) { c.font = FONT(px); const w = c.measureText(s).width; text(c, s, x, y, w > max ? px * max / w : px, fill); }

let hole;
/** v = { title, name, rec, board, lives, skin, in 0..1, out 0..1, t } */
export function drawResultCard(ctx, v) {
  const { w, h, top } = CARD, e = coverExt(ctx), a = ease(clamp(v.in * 1.7)) * (1 - ease(clamp(v.out * 1.25))); if (a <= 0.004) return;
  const y = top - e.top * 0.42 - 96 * (1 - back(v.in)) - 60 * ease(v.out) + Math.sin(v.t * 1.9) * 1.6, z = 0.94 + 0.06 * clamp(v.in * 1.4), im = warmCard(Math.hypot(ctx.getTransform().a, ctx.getTransform().b));
  ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, y); ctx.scale(z, z); ctx.drawImage(im.cv, -im.w / 2, -PAD.top, im.w, im.h);
  label2(ctx, v.title, 0, -2.5, 23);
  for (const g of [-1, 1]) drawHopeStar(ctx, g * 99, -3, 8.5, v.t, { fx: false, seed: g + 2 });
  for (let i = 0; i < 6; i++) twinkle(ctx, [-236, 240, -182, 190, -250, 252][i], [-12, 8, -44, -42, 120, 150][i], 5 + (i % 3) * 1.6, 0.25 + 0.75 * Math.max(0, Math.sin(v.t * 2.6 + i * 1.4)), i % 2 ? '#FFE79A' : '#FFFFFF');
  const b = v.board; if (b) {
    if (b.name > 0) { ctx.save(); ctx.globalAlpha *= b.name; fitText(ctx, v.name, 0, 33.5 + 6 * (1 - ease(b.name)), 20, 400, '#7A3A78'); ctx.restore(); }
    const x0 = -w / 2 + 14, cy = 49, ch = 55, sy = 108, L = '#8A568E', LY = -14.5, NY = 11;
    chip(ctx, x0, cy, 132, ch, b.fish, '', () => { drawGoldFish(ctx, -44, 1, 10.5, { t: v.t * 60, skin: v.skin, rot: Math.sin(v.t * 4) * 0.08 }); text(ctx, 'ปลาทอง', 16, LY, 15.5, L); text(ctx, num(b.fishN), 16, NY, 24, '#D4661B', 'center', 800); });
    const n = v.rec.starsTotal, sw = 186;
    chip(ctx, x0 + 142, cy, sw, ch, b.stars, '', () => {
      text(ctx, 'ดาวความหวัง', 0, LY, 15.5, L); const gap = Math.min(30, 106 / Math.max(1, n)), left = -30 - ((n - 1) * gap) / 2;
      for (let i = 0; i < n; i++) {
        const x = left + i * gap, k = clamp(b.starsN - i); hole ??= starPath(9.4);
        ctx.save(); ctx.translate(x, NY); ctx.fillStyle = 'rgba(176,160,190,.5)'; ctx.fill(hole); ctx.restore();
        if (k > 0) { drawHopeStar(ctx, x, NY - 5 * Math.sin(k * Math.PI), 10.5 * (0.5 + 0.5 * back(k)), v.t, { fx: false, seed: i * 2 }); if (k < 1) drawHopeStarBurst(ctx, x, NY, k, 9); }
      }
      text(ctx, `${Math.floor(b.starsN + 1e-6)}/${n}`, 62, NY, 22, '#B8790E', 'center', 800);
    });
    chip(ctx, x0 + 142 + sw + 10, cy, 134, ch, b.hearts, '', () => { const beat = 1 + 0.1 * Math.max(0, Math.sin(v.t * 5)); drawHeart(ctx, -48, 3, 11 * beat, '#FF6E9C', '#C43D6E'); text(ctx, 'หัวใจคงเหลือ', 14, LY, 15, L); text(ctx, `${v.lives}/${LIVES.max}`, 14, NY, 23, '#DB3F78', 'center', 800); });
    chip(ctx, x0, sy, 231, 56, b.score, '', () => { text(ctx, 'คะแนนด่านนี้', 0, -15, 15.5, L); text(ctx, num(b.scoreN), 0, 10.5, 27, '#7A3F9E', 'center', 800); });
    chip(ctx, x0 + 241, sy, 231, 56, b.total, 'gold', () => { text(ctx, 'คะแนนสะสม', 0, -15, 15.5, '#7E4C0A'); text(ctx, num(b.totalN), 0, 10.5, 27, '#7B4308', 'center', 800); });
  }
  ctx.restore();
}
function label2(c, s, x, y, px) { c.save(); c.translate(x, y); label(c, s, px, '#FFFFFF', '#A9336B'); c.restore(); }

// ── ชื่อด่านถัดไป ──
/** ตัดเป็นสองบรรทัดที่ยาวใกล้กันเมื่อเกินความกว้าง (ห้ามมีคำเดียวตกบรรทัด) */
function lines(c, s, max) {
  if (c.measureText(s).width <= max || !s.includes(' ')) return [s]; const words = s.split(' '); let best = [s], gap = Infinity;
  for (let i = 1; i < words.length; i++) { const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), d = Math.abs(c.measureText(a).width - c.measureText(b).width); if (d < gap) { gap = d; best = [a, b]; } }
  return best;
}
const kept = new Map();
/** ภาพตัวหนังสือที่วาดเส้นขอบหนาไว้แล้ว (วาดสดทุกเฟรมหนักเกินบนมือถือ) — จุดหมุน = กลางภาพ */
function plate(ctx, key, w, h, paint) {
  const m = ctx.getTransform(), k = Math.max(1, Math.min(3, Math.hypot(m.a, m.b))), id = key + '|' + k.toFixed(2); let q = kept.get(id);
  if (!q) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const c = cv.getContext('2d'); c.scale(k, k); c.translate(w / 2, h / 2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; q = { cv, w, h, ...paint(c) }; if (kept.size > 8) kept.delete(kept.keys().next().value); kept.set(id, q); }
  return q;
}
const lay = (ctx, q, x, y, s = 1) => ctx.drawImage(q.cv, x - q.w / 2 * s, y - q.h / 2 * s, q.w * s, q.h * s);
function titlePlates(ctx, v) {
  return {
    // แสงมัวมืดหลังตัวหนังสือ จางหายทุกด้าน (ไม่มีขอบ)
    haze: plate(ctx, 'haze', 200, 60, (c) => { c.scale(1, 0.3); const g = c.createRadialGradient(0, 0, 4, 0, 0, 100); for (const [p, a] of [[0, 0.46], [0.35, 0.36], [0.65, 0.17], [0.85, 0.05], [1, 0]]) g.addColorStop(p, `rgba(58,26,88,${a})`); c.fillStyle = g; c.fillRect(-100, -100, 200, 200); }),
    pill: plate(ctx, 'pill' + v.no + v.boss, 190, 52, (c) => { jelly(c, 112, 29, v.boss ? 'gold' : 'plum'); label(c, v.no, 15.5, v.boss ? '#6B3208' : '#FFFFFF', v.boss ? 'rgba(255,246,210,.7)' : 'rgba(60,20,80,.55)'); }),
    name: plate(ctx, 'name' + v.name + v.boss, 780, 92, (c) => {
      c.font = FONT(35, 800); c.lineWidth = 8.5; c.strokeStyle = v.boss ? '#4A1B62' : '#5A2A72'; c.strokeText(v.name, 0, 2.5); c.lineWidth = 6; c.strokeStyle = v.boss ? '#6B2A86' : '#7A3F96'; c.strokeText(v.name, 0, 0);
      c.fillStyle = lin(c, 0, -20, 0, 18, [0, '#FFFFFF'], [0.55, '#FFF3C6'], [1, '#FFD37A']); c.fillText(v.name, 0, 0); return { half: c.measureText(v.name).width / 2 };
    }),
    text: plate(ctx, 'text' + v.text, 700, 70, (c) => { c.font = FONT(16.5, 700); const l = lines(c, v.text || '', 640); l.forEach((s, i) => { const y = (i - (l.length - 1) / 2) * 25; c.lineWidth = 4.2; c.strokeStyle = 'rgba(64,26,86,.85)'; c.strokeText(s, 0, y); c.fillStyle = '#FFFFFF'; c.fillText(s, 0, y); }); return { rows: l.length }; }),
  };
}
/** ระยะจากกลางชื่อด่าน: ขึ้นไปถึงป้าย "ด่านที่" · ลงมาถึงคำบรรยาย (ผู้ใช้ขอให้ห่างกัน 31 ธ.ค.) */
const TITLE = { up: 57, down: 51 };
/** เตรียมตัวหนังสือไว้ก่อนถึงเวลาบอกชื่อด่าน */
export const warmTitle = (ctx, v) => void titlePlates(ctx, v);
/** v = { no, name, text, boss, k 0..1 เข้า, out 0..1 ออก, t } */
export function drawStageTitle(ctx, v) {
  const a = ease(clamp(v.k * 1.5)) * (1 - ease(clamp(v.out))); if (a <= 0.004) return; const e = coverExt(ctx), y = 108 - e.top * 0.4 - 26 * ease(v.out), up = 1 - back(v.k), P = titlePlates(ctx, v), z = 0.92 + 0.08 * clamp(v.k * 1.3), k2 = ease(clamp((v.k - 0.35) / 0.65));
  ctx.save(); ctx.globalAlpha = a; ctx.drawImage(P.haze.cv, W / 2 - 400, y - 92, 800, 220);
  lay(ctx, P.pill, W / 2, y - TITLE.up - up * 34); lay(ctx, P.name, W / 2, y + up * 22, z); const half = P.name.half;
  for (const g of [-1, 1]) { twinkle(ctx, W / 2 + g * (half + 34), y - 6 + Math.sin(v.t * 2 + g) * 4, 9, 0.5 + 0.5 * Math.sin(v.t * 4 + g), '#FFF0B0'); twinkle(ctx, W / 2 + g * (half + 56), y + 14, 5, 0.5 + 0.5 * Math.sin(v.t * 5 + g * 2)); }
  ctx.globalAlpha = a * k2; lay(ctx, P.text, W / 2, y + TITLE.down + (P.text.rows - 1) * 12.5 + 8 * (1 - k2)); ctx.restore();
}
export { twinkle, paw };
