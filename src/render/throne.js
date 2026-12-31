// src/render/throne.js
// ─────────────────────────────────────────────────────────────
// 👑 อาณาจักรของราชากล้วย — สนามบอสด่าน 5 ของผจญภัยรายสัปดาห์ (ผู้ใช้ 30 ธ.ค. 2026)
// ต่อจากประตูทองท้ายด่าน 4: ลานหน้าบัลลังก์ยามค่ำ พระจันทร์กล้วย กำแพงวังหินม่วง
//   เฟส 1 (heat 0)    โคมทอง สงบ
//   เฟส 2 (heat 1)    โคมเปลี่ยนเป็นม่วง หมอกลง
//   เฟส 3 (heat 1.55) ฟ้าเริ่มอมชมพู บัลลังก์แตกรอยแรก
//   เฟส 4 (heat 2)    ฟ้าชมพูม่วง โคมกับผลึกลุกวาบ บัลลังก์ร้าว
//   เฟส 5 (storm 1)   ฟ้าแดงเพลิงหลังวัง พระจันทร์อมแดง ฟ้าแลบนุ่ม ๆ เศษบัลลังก์ลอยวน สะเก็ดไฟ
//   ชนะ   (dawn 1)  คำสาปแตก ฟ้าสาง หินอมชมพู ใบเขียว
//
// ── ชั้นความลึก ──
//   น้องวิ่งอยู่กับที่บนจอตลอดการสู้ วังจึงเป็นของไกลที่เลื่อนเข้ามาตอนเริ่มแล้วเกือบหยุด (บัลลังก์อยู่ในจอตลอด) มีทะเลหมอกคั่น
//   ฟ้า · ผากับดงไม้ · วัง (ลูกสมุนเชียร์อยู่หลังกำแพง) · หมอก .12 · พุ่ม .34 · หมอก .46 · ลานหิน+ของ .58 · ริมทาง .82 · พื้น 1
//   ด้านขวาหลังตัวบอสเป็นกำแพงเรียบ — เส้นเตือนกับของที่บอสปาต้องเด่นเสมอ
// ใช้ที่: BACKDROPS.throne / GROUND_ART.throne / ROOF_ART.throne (background.js) · อารมณ์ฉากมาจาก src/throne-scene.js
// ─────────────────────────────────────────────────────────────
import { VIEW, GROUND_Y } from '../config.js';
import { coverExt } from './cover-ext.js';
import { hash, paintGround, spriteStore, tileAcross } from './banana-kit.js';
import { dot, puff } from './jungle.js';
import { MIST } from './valley-art.js';
import { CASTLE, FAR, PROPS, SKY, YARD, drawAt, drawProp, loadThrone, pic } from './throne-art.js';

const { W, H } = VIEW, G = GROUND_Y;
const Y = { castle: 288, far: 290, hedge: 296, yard: 302, near: G + 2 };
const THRONE_X = 350;      // บัลลังก์อยู่ตรงนี้ของจอ (ระหว่างน้องกับบอส)
const wrap = (v, m) => { const r = v % m; return r < 0 ? r + m : r; };
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const mix = (a, b, t) => a + (b - a) * t;
const sprite = spriteStore(2);

// ── สีไฟสามช่วง ──
const LIGHT = [['255,190,84', '#FFF6CE', '#FFC14A'], ['178,116,255', '#FBF3FF', '#B277FF'], ['255,84,236', '#FFF0FF', '#FF56EA']];
const METAL = [['#FFE9A0', '#D9923A', '#7A4022'], ['#D9A6E8', '#8A4FA6', '#3E1E5E'], ['#FF9CE6', '#B92E9E', '#5A1058']];
const glowOf = (i) => dot(LIGHT[i][0], 'thl' + i);
/** ไฟสีตามความเดือด: ผสมสองช่วงที่อยู่ติดกัน */
function lightPuff(ctx, heat, x, y, rx, ry, a) { const i = Math.min(1, Math.floor(heat)), k = heat - i; if (k < 0.99) puff(ctx, glowOf(i), x, y, rx, ry, a * (1 - k)); if (k > 0.01) puff(ctx, glowOf(i + 1), x, y, rx, ry, a * k); }

/** โคมวัง: หลังคาโดม กระจกสี่เหลี่ยมคางหมู ก้านยึดกำแพง · kind 0–2 = สามช่วง 3 = ดับ (ฟ้าสาง) */
const lantern = (kind) => sprite('lantern' + kind, 44, 74, (c) => {
  const [hi, md, lo] = METAL[kind % 3], g = (x0, x1) => { const q = c.createLinearGradient(x0, 0, x1, 0); q.addColorStop(0, hi); q.addColorStop(0.45, md); q.addColorStop(1, lo); return q; }; c.translate(22, 0); c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = md; c.lineWidth = 3.4; c.beginPath(); c.moveTo(-9, 66); c.quadraticCurveTo(2, 70, 1, 56); c.stroke(); c.fillStyle = g(-15, -7); c.beginPath(); c.roundRect(-15, 57, 7, 14, 3); c.fill();
  const glass = c.createRadialGradient(0, 36, 1, 0, 34, 19); glass.addColorStop(0, kind === 3 ? '#FFF4D2' : LIGHT[kind][1]); glass.addColorStop(0.42, kind === 3 ? '#F6D9A4' : LIGHT[kind][1]); glass.addColorStop(1, kind === 3 ? '#C99A6A' : LIGHT[kind][2]);
  c.fillStyle = glass; c.beginPath(); c.moveTo(-12.5, 22); c.lineTo(12.5, 22); c.lineTo(9.4, 50); c.lineTo(-9.4, 50); c.closePath(); c.fill();
  for (const [a, b, w] of [[-12.5, -9.4, 2.4], [-4.4, -3.3, 1.7], [4.4, 3.3, 1.7], [12.5, 9.4, 2.4]]) { c.strokeStyle = a < 0 ? md : lo; c.lineWidth = w; c.beginPath(); c.moveTo(a, 22); c.lineTo(b, 50); c.stroke(); }
  c.fillStyle = g(-11, 11); c.beginPath(); c.roundRect(-11.5, 49, 23, 4.4, 2); c.fill(); c.beginPath(); c.moveTo(-8, 53); c.lineTo(8, 53); c.quadraticCurveTo(5, 58, 1, 59); c.lineTo(-1, 59); c.quadraticCurveTo(-5, 58, -8, 53); c.fill();
  c.fillStyle = g(-15, 15); c.beginPath(); c.moveTo(-15.5, 22.5); c.quadraticCurveTo(-13, 11, -4, 9); c.lineTo(4, 9); c.quadraticCurveTo(13, 11, 15.5, 22.5); c.closePath(); c.fill(); c.beginPath(); c.roundRect(-16.5, 20.4, 33, 4.2, 2); c.fill(); c.beginPath(); c.arc(0, 6.4, 3.4, 0, 7); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-10.6, 18); c.quadraticCurveTo(-9, 13, -4, 11.6); c.stroke();
}, 3);

// ── หมอก ม่านสี ลำแดด ──
/** ทะเลหมอกผืนของด่าน 4 · n = แถว d = เลื่อนตามกล้อง */
function mistRow(ctx, n, cam, tick, a, y, d, dawn) {
  const im = pic('mist'), r = MIST.rows[n]; if (!im || a <= 0.01) return; ctx.globalAlpha = a; tileAcross(ctx, im, { Q: MIST.Q, P: MIST.P, at: r.at, h: r.h }, cam * d + tick * r.v, y, W); ctx.globalAlpha = 1;
}
const strip = (key, h, stops) => sprite(key, 4, h, (c, w, hh) => { const g = c.createLinearGradient(0, 0, 0, hh); for (const [p, q] of stops) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, hh); }, 1);
/** ม่านราตรี: ลดความจัดของผากับดงไม้ให้ถอยไปข้างหลัง */
const DUSK = () => strip('dusk', 300, [[0, 'rgba(26,18,92,0)'], [0.4, 'rgba(44,32,124,.12)'], [1, 'rgba(92,72,178,.5)']]);
/** ม่านช่วงสอง: วังหม่นลงนิด โคมม่วงจึงเด่น */
const GLOOM = () => strip('gloom', 300, [[0, 'rgba(34,18,104,0)'], [0.5, 'rgba(34,18,104,.2)'], [1, 'rgba(48,26,128,.3)']]);
const MORNING = () => strip('morning', 300, [[0, 'rgba(255,214,190,0)'], [0.5, 'rgba(255,212,190,.1)'], [1, 'rgba(255,224,206,.5)']]);
/** ลำแดดเช้าจากมุมซ้ายบน */
const RAYS = () => sprite('rays', 480, 210, (c, w) => { for (const [a, wd, al] of [[0.17, 0.06, 0.2], [0.33, 0.08, 0.26], [0.52, 0.06, 0.2], [0.72, 0.09, 0.2]]) for (let i = 1; i <= 9; i++) { const d = wd * i / 9, g = c.createRadialGradient(-30, -40, 20, -30, -40, w * 0.86); g.addColorStop(0, `rgba(255,240,196,${al / 7})`); g.addColorStop(0.5, `rgba(255,234,184,${al / 11})`); g.addColorStop(1, 'rgba(255,230,180,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-30, -40); c.lineTo(-30 + Math.cos(a - d) * w * 1.4, -40 + Math.sin(a - d) * w * 1.4); c.lineTo(-30 + Math.cos(a + d) * w * 1.4, -40 + Math.sin(a + d) * w * 1.4); c.closePath(); c.fill(); } }, 1);

// ── วาดทั้งฉาก ──
/** ตำแหน่งบัลลังก์บนจอ: เลื่อนเข้ามาจากขวาตอนเริ่ม แล้วเกือบหยุด (ไม่ถอยกลับ) */
export function throneX(cam, span) { const c = Math.max(0, cam - (span?.from ?? 0)); return THRONE_X + 34 + 150 * Math.exp(-c / 2600) - Math.min(70, c * 0.0008); }
/** @param span { from, mood? } from = ระยะกล้องตอนเริ่มสู้ · mood = { heat 0–2, crack 0–1, storm 0–1, dawn 0–1, crowd(ctx, x, y) } — ไม่ส่งมา = ช่วงแรก */
export function drawThroneBackdrop(ctx, cam, tick, span) { loadThrone(); scene(ctx, cam, tick, span, Math.ceil(coverExt(ctx).top), false); }
/** iPad: ฉากเดียวกันต่อขึ้นไปเหนือขอบบน */
export function drawThroneRoof(ctx, cam, top, tick, span) {
  if (top <= 0 || !pic('night-sky')) return;
  const m = ctx.getTransform(), low = (Math.ceil(m.f) + 1 - m.f) / m.d;
  ctx.save(); ctx.beginPath(); ctx.rect(0, -top - 1, W, top + 1 + low); ctx.clip(); scene(ctx, cam, tick, span, Math.ceil(top), true); ctx.restore();
}
let soil = 0;      // พื้นฟ้าสางแค่ไหน (พื้นวาดต่อจากฉากหลังทันทีในเฟรมเดียวกัน)
function scene(ctx, cam, tick, span, up, above) {
  const heat = Math.max(0, Math.min(2, span?.mood?.heat || 0)), dawn = clamp01(span?.mood?.dawn || 0), rage = clamp01(heat - 1), gloom = clamp01(heat), night = 1 - dawn, storm = clamp01(span?.mood?.storm || 0) * night, broken = span?.mood?.crack ?? rage, X = throneX(cam, span), shift = X - THRONE_X; soil = dawn;
  /** วาดสองชุดแสงซ้อนกันตามความสาง */
  const both = (f) => { if (dawn < 1) f('night'); if (dawn > 0) { ctx.globalAlpha = dawn; f('dawn'); ctx.globalAlpha = 1; } };
  /** ชิ้นที่มีชุดบอสโกรธด้วย (ฟ้า ดงไม้ วัง) */
  const three = (f, k) => { const hot = pic('rage-' + k) ? rage : 0; if (dawn < 1 && hot < 1) f('night'); if (dawn < 1 && hot > 0) { ctx.globalAlpha = hot; f('rage'); ctx.globalAlpha = 1; } if (dawn > 0) { ctx.globalAlpha = dawn; f('dawn'); ctx.globalAlpha = 1; } };
  ctx.save();
  if (dawn < 1 && !pic('night-sky')) { ctx.fillStyle = '#2A2078'; ctx.fillRect(0, -up, W, 320 + up); }
  three((k) => { const im = pic(k + '-sky'); if (!im) return; tileAcross(ctx, im, SKY, cam * 0.004 + tick * 0.03, SKY.y, W); if (up > -SKY.y) { ctx.fillStyle = { night: '#150F48', rage: '#12022A', dawn: '#7E78DA' }[k]; ctx.fillRect(0, -up, W, up + SKY.y + 1); } }, 'sky');
  if (storm > 0.01) fireSky(ctx, up, tick, storm);
  moon(ctx, 230 + shift * 0.12, tick, heat, night, storm);
  three((k) => drawAt(ctx, k, 'far', FAR, X - shift * 0.35, Y.far), 'far');
  if (storm > 0.01 && !above) blaze(ctx, X, tick, storm);
  if (!above) { if (night > 0.01) { ctx.globalAlpha = night * (1 - 0.7 * rage); ctx.drawImage(DUSK(), 0, 0, 4, 300, 0, 60, W, 236); } if (dawn > 0.01) { ctx.globalAlpha = dawn; ctx.drawImage(MORNING(), 0, 0, 4, 300, 0, 60, W, 236); } ctx.globalAlpha = 1; }
  if (!above) mistRow(ctx, 0, cam, tick, (0.22 + 0.16 * gloom) * night + 0.4 * dawn, 206, 0.02);
  if (!above) span?.mood?.crowd?.(ctx, X, Y.castle);
  three((k) => drawAt(ctx, k, 'castle', CASTLE, X, Y.castle), 'castle');
  if (!above) { crack(ctx, X, Y.castle + CASTLE.seat.y, broken, night); if (storm > 0.01) shards(ctx, X, Y.castle - 74, tick, storm); }
  lamps(ctx, X, tick, heat, night);
  if (gloom > 0.01 && !above) { ctx.globalAlpha = night * gloom * (1 - 0.5 * rage); ctx.drawImage(GLOOM(), 0, 0, 4, 300, 0, 0, W, 296); ctx.globalAlpha = 1; }
  lampLight(ctx, X, tick, heat, night);
  if (storm > 0.01) for (const [i, [lx, ly, s]] of CASTLE.lamps.entries()) puff(ctx, dot('255,120,60', 'thlamp'), X + lx, Y.castle + ly + 6, 62 * s, 70 * s, 0.62 * storm * flick(tick * 1.6, i)); ctx.globalAlpha = 1;
  if (dawn > 0.01) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = dawn * (0.8 + 0.1 * Math.sin(tick * 0.02)); ctx.drawImage(RAYS(), 0, 0, 480, 210, 0, -up, 960, 420 + up * 0.4); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  if (!above) {
    mistRow(ctx, 1, cam, tick, (0.24 + 0.3 * gloom) * night + 0.42 * dawn, 238 - 12 * gloom, 0.12);
    row(cam, 0.34, 420, 11, ['hedge', 'bush', 'hedge', 'rocks'], (key, x, i, r) => both((k) => drawProp(ctx, k, key, x, Y.hedge, 0.62 + r(1) * 0.12, r(2) > 0.5)));
    mistRow(ctx, 2, cam, tick, (0.3 + 0.32 * gloom) * night + 0.5 * dawn, 252 - 10 * gloom, 0.3);
    both((k) => { const im = pic(k + '-yard'); if (im) tileAcross(ctx, im, YARD, cam * YARD.d, YARD.y, W); });
    row(cam, YARD.d, 390, 31, ['mark', 'gem', 'rocks', 'mark2', 'gems', 'bush'], (key, x, i, r) => piece(ctx, both, key, x, Y.yard + r(3) * 2, 0.74 + r(1) * 0.1, r(2) > 0.5 && !key.startsWith('mark'), 0, tick, i, heat, night));
    wisps(ctx, cam, tick, gloom, night);
    row(cam, 0.82, 262, 71, ['sprout', 'bush', 'gem', 'sprout', 'rocks', 'sprout', 'gems', 'bush', 'sprout', 'mark2'], (key, x, i, r) => piece(ctx, both, key, x, Y.near, 0.8 + r(1) * 0.14, r(2) > 0.5 && !key.startsWith('mark'), Math.sin(tick * 0.026 + i) * 0.01, tick, i, heat, night));
    motes(ctx, cam, tick, heat, night); if (storm > 0.01) embers(ctx, cam, tick, storm);
  }
  ctx.restore();
}
/** ของซ้ำตามระยะ: ไม่มีวันหมด (การสู้ยาวเท่าไหร่ก็ได้) */
function row(cam, d, step, seed, keys, f) { const s = cam * d; for (let i = Math.floor((s - 200) / step); i * step < s + W + 200; i++) { const r = (n) => hash(i * 7.13 + n * 3.7 + seed); f(keys[wrap(i, keys.length)], i * step + (r(8) - 0.5) * step * 0.4 - s, i, r); } }
function piece(ctx, both, key, x, y, s, flip, sway, tick, seed, heat, night) {
  both((k) => drawProp(ctx, k, key, x, y, s, flip, sway));
  for (const [gx, gy, r] of PROPS.list[key].glow) { const p = Math.sin(tick * (0.035 + 0.04 * heat) + seed * 2.1 + gx), a = (0.34 + 0.12 * p + 0.2 * heat) * mix(0.35, 1, night), px = x + (flip ? -gx : gx) * s, py = y + gy * s; puff(ctx, glowOf(heat > 1.5 ? 2 : 1), px, py, r * (1.7 + 0.4 * heat) * s, r * (1.7 + 0.4 * heat) * s, a); if (heat > 1.2) puff(ctx, dot('255,246,255', 'thw'), px, py, r * 0.8 * s, r * 0.95 * s, 0.4 * (heat - 1.2) * (0.7 + 0.3 * p)); } ctx.globalAlpha = 1;
}
// ── เฟสสุดท้าย ──
const FIRE = () => strip('fire', 300, [[0, 'rgba(255,70,70,0)'], [0.34, 'rgba(255,72,84,.1)'], [0.68, 'rgba(255,96,70,.42)'], [1, 'rgba(255,168,84,.72)']]);
/** ฟ้าแดงเพลิงไล่ขึ้นจากหลังวัง + ฟ้าแลบเป็นดวงนุ่มในเมฆ (สว่างค่อย ๆ จาง ไม่กะพริบทั้งจอ) */
function fireSky(ctx, up, tick, k) {
  ctx.globalAlpha = k * (0.92 + 0.08 * Math.sin(tick * 0.035)); ctx.drawImage(FIRE(), 0, 0, 4, 300, 0, -10, W, 300); ctx.globalAlpha = 1;
  puff(ctx, dot('255,150,70', 'thfire'), 380, 236, 420, 130, 0.5 * k);
  const n = Math.floor(tick / 210), f = tick % 210, a = f < 46 ? Math.sin(Math.min(1, f / 9) * 1.57) * (1 - f / 46) : 0; if (a > 0.01) { const x = 120 + hash(n * 5.3) * 760, y = 20 + hash(n * 2.9) * 60; puff(ctx, dot('255,214,240', 'thbolt'), x, y, 260, 90, 0.55 * a * k); puff(ctx, dot('255,250,255', 'thw'), x, y - 6, 110, 34, 0.5 * a * k); }
}
/** แสงไฟทาบดงไม้หลังวัง: ยอดไม้เป็นเงา ขอบฟ้าลุกโชนวูบวาบช้า ๆ */
const BLAZE = () => strip('blaze', 200, [[0, 'rgba(255,84,70,0)'], [0.45, 'rgba(255,86,66,.26)'], [0.8, 'rgba(255,138,66,.62)'], [1, 'rgba(255,196,96,.8)']]);
function blaze(ctx, X, tick, k) {
  ctx.globalAlpha = k * (0.86 + 0.1 * Math.sin(tick * 0.045)); ctx.drawImage(BLAZE(), 0, 0, 4, 200, 0, 70, W, 132);
  for (const [x, r, s] of [[250, 210, 0.031], [470, 190, 0.043], [40, 200, 0.037]]) puff(ctx, dot('255,150,70', 'thfire'), X + x, 178, r, 74, (0.5 + 0.2 * Math.sin(tick * s + x)) * k); ctx.globalAlpha = 1;
}
/** เศษทองกับหินของบัลลังก์ลอยวนช้า ๆ รอบพนัก */
const SHARD = [[-52, 6, 8, 0], [-34, -30, 6, 1], [40, -34, 7, 0], [58, -4, 9, 1], [-60, 34, 5, 1], [64, 30, 6, 0], [4, -48, 6, 1]];
const shard = (kind) => sprite('shard' + kind, 24, 24, (c) => { const g = c.createLinearGradient(3, 2, 20, 22); for (const [p, q] of kind ? [[0, '#C9A0FF'], [0.5, '#7B4BC0'], [1, '#3E1E72']] : [[0, '#FFF2B4'], [0.5, '#F2B23E'], [1, '#9A5420']]) g.addColorStop(p, q); c.fillStyle = g; c.beginPath(); c.moveTo(12, 1); c.lineTo(20, 9); c.lineTo(15, 22); c.lineTo(4, 14); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.moveTo(12, 1.6); c.lineTo(10.5, 12); c.lineTo(4.6, 13.6); c.closePath(); c.fill(); }, 3);
function shards(ctx, x, y, tick, k) {
  puff(ctx, dot('255,150,70', 'thfire'), x, y + 8, 78, 70, (0.4 + 0.12 * Math.sin(tick * 0.05)) * k);
  SHARD.forEach(([sx, sy, r, kind], i) => { const im = shard(kind), a = tick * 0.012 + i * 1.7, px = x + sx * (0.6 + 0.4 * k) + 4 * Math.sin(a), py = y + sy + 12 * (1 - k) + 6 * Math.sin(a * 1.6 + i); ctx.save(); ctx.globalAlpha = k; ctx.translate(px, py); ctx.rotate(a * (i % 2 ? 0.6 : -0.5)); ctx.drawImage(im, -r, -r, r * 2, r * 2); ctx.restore(); });
}
/** สะเก็ดไฟส้มปลิวขึ้น */
function embers(ctx, cam, tick, k) { const im = dot('255,176,84', 'themb'); for (let i = 0; i < 16; i++) { const p = wrap(tick * (0.0042 + 0.003 * hash(i * 2.3)) + hash(i * 5.7), 1), x = wrap(hash(i * 8.1) * (W + 80) - cam * (0.5 + 0.4 * hash(i)) + 26 * Math.sin(p * 7 + i), W + 80) - 40, r = 3 + 4 * hash(i * 3.3); puff(ctx, im, x, 312 - p * 250, r, r, Math.sin(Math.PI * p) * k); } }

function moon(ctx, x, tick, heat, night, storm = 0) {
  const y = 88, s = 0.84 + 0.01 * Math.sin(tick * 0.02); if (night > 0.02) { puff(ctx, glowOf(0), x, y - 38, 118, 104, (0.46 + 0.05 * Math.sin(tick * 0.03)) * night); if (heat > 1) puff(ctx, glowOf(2), x, y - 38, 140, 120, 0.3 * (heat - 1) * night); if (storm > 0.01) puff(ctx, dot('255,92,64', 'thred'), x, y - 38, 150, 132, 0.62 * storm); ctx.globalAlpha = night; drawProp(ctx, 'night', 'moon', x, y, s); }
  if (night < 0.98) { ctx.globalAlpha = 0.42 * (1 - night); drawProp(ctx, 'dawn', 'moon', x, y - 6, s); } ctx.globalAlpha = 1;
}
const flick = (tick, i) => 0.88 + 0.07 * Math.sin(tick * 0.11 + i * 2.3) + 0.05 * Math.sin(tick * 0.27 + i * 5.1);
function lamps(ctx, X, tick, heat, night) {
  const i = Math.min(1, Math.floor(heat)), k = heat - i;
  for (const [lx, ly, s] of CASTLE.lamps) { const x = X + lx, y = Y.castle + ly, put = (kind, a) => { if (a < 0.01) return; const im = lantern(kind); ctx.globalAlpha = a; ctx.drawImage(im, x - 22 * s * 0.72, y - 36 * s * 0.72, im.lw * s * 0.72, im.lh * s * 0.72); }; put(i, 1); put(i + 1, k); if (night < 1) put(3, 1 - night); } ctx.globalAlpha = 1;
}
/** แสงโคมทาบหิน + ดวงไฟสว่างกลางกระจก (วาดหลังม่านสี ไฟจึงไม่หมอง) */
function lampLight(ctx, X, tick, heat, night) {
  if (night < 0.02) return; CASTLE.lamps.forEach(([lx, ly, s], i) => { const x = X + lx, y = Y.castle + ly, f = flick(tick, i) * night, w = 1 + 0.16 * Math.max(0, heat - 1); lightPuff(ctx, heat, x, y + 8 * s, 74 * s * w, 82 * s * w, 0.46 * f); lightPuff(ctx, heat, x, y, 30 * s * w, 32 * s * w, 0.72 * f); puff(ctx, dot('255,250,236', 'thc'), x, y, 11 * s, 13 * s, 0.85 * f); });
  lightPuff(ctx, heat, X, Y.castle - 34, 96, 46, 0.24 * night); ctx.globalAlpha = 1;
}
/** บัลลังก์ร้าว: รอยแตกแล่นจากพนักลงที่นั่ง มีแสงลอดกับเศษเล็กลอย */
const CRACKS = [      // แต่ละรอย = [x, y, ครึ่งความกว้าง] เทียบกลางที่นั่ง ปลายเรียวหาย
  [[19.5, -66.5, 2.6], [12.5, -57, 1.7], [16, -50.5, 1.5], [7, -43.5, 1.2], [10, -36.5, 0.9], [2.5, -27, 0]], [[12.5, -57, 1], [5, -59.5, 0.7], [-2.5, -54, 0]], [[16, -50.5, 1], [23, -45, 0]], [[7, -43.5, 0.8], [0, -45.5, 0.5], [-5.5, -40, 0]],
  [[-27, -14, 1.1], [-21.5, -9.5, 0.8], [-23.5, -5.5, 0.6], [-17, 0, 0]], [[25, -14, 1.1], [19.5, -8.5, 0.7], [21.5, -2.5, 0]],
];
const CRACKED = (n = 12) => sprite('cracked' + n, 76, 86, (c) => { c.translate(38, 80); crackShape(c, n / 12); }, 4);
function crack(ctx, x, y, k, dim) {
  if (k < 0.02) return; ctx.save(); ctx.translate(x, y); puff(ctx, glowOf(2), 9, -46, 17, 24, 0.3 * k * dim); ctx.globalAlpha = 1;
  ctx.drawImage(CRACKED(Math.max(1, Math.round(k * 12))), -38, -80, 76, 86); ctx.restore();      // รอยร้าว 12 ขั้น วาดเก็บไว้ (เส้นหยักละเอียด วาดสดทุกเฟรมหนักเครื่อง)
}
function crackShape(ctx, k) {
  const shape = (o, wide) => { ctx.beginPath(); for (const L of CRACKS) { const n = 1 + (L.length - 1) * clamp01(k * 1.5), pts = []; for (let i = 0; i < n; i++) { const p = L[i], t = Math.min(1, n - i), b = L[Math.max(0, i - 1)]; pts.push(i ? [mix(b[0], p[0], t), mix(b[1], p[1], t), p[2] * t] : p); }
    const side = (s) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * (p[2] + wide) * s + o, p[1] + (b[0] - a[0]) / l * (p[2] + wide) * s + o]; }); [...side(1), ...side(-1).reverse()].forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p))); ctx.closePath(); } };
  ctx.globalAlpha = 0.75 * clamp01(k * 3); ctx.fillStyle = 'rgba(255,196,248,.85)'; shape(0.55, 0.12); ctx.fill(); ctx.globalAlpha = clamp01(k * 3); ctx.fillStyle = '#200630'; shape(0, 0); ctx.fill(); ctx.globalAlpha = 1;
}
/** ริ้วหมอกเรี่ยพื้น */
const WISP = () => sprite('wisp', 420, 70, (c, w, h) => { const f = dot('206,184,250', 'thlil'); for (let i = 0; i < 40; i++) { const t = i / 39, y = h * 0.52 + 13 * Math.sin(t * 6.6) + 6 * Math.sin(t * 15), e = Math.sin(Math.PI * t); c.globalAlpha = 0.24 * e; c.drawImage(f, t * (w - 100), y - 14 - 8 * e, 100, 28 + 16 * e); } }, 1);
function wisps(ctx, cam, tick, gloom, night) { const a = (0.24 + 0.5 * gloom) * night + 0.2 * (1 - night); for (let i = 0; i < 5; i++) { const sp = W + 900, s = 0.9 + hash(i + 4) * 0.7, x = wrap(i * sp / 5 + hash(i * 3) * 140 - cam * 0.66 + tick * (0.1 + hash(i) * 0.12), sp) - 640; if (x > W) continue; ctx.globalAlpha = Math.min(1, a * (0.8 + 0.2 * Math.sin(tick * 0.014 + i * 2))); ctx.drawImage(WISP(), x, 262 + (hash(i * 5) - 0.5) * 30 - 10 * gloom, 420 * s, 58 * s); } ctx.globalAlpha = 1; }
/** ละออง: กลางคืนสะเก็ดไฟสีโคมลอยขึ้น · เช้าละอองทอง */
function motes(ctx, cam, tick, heat, night) { for (let i = 0; i < 18; i++) { const x = wrap(hash(i * 3.9) * (W + 80) - cam * (0.4 + hash(i) * 0.4) + 12 * Math.sin(tick * 0.012 + i), W + 80) - 40, p = wrap(tick * (0.0016 + 0.0012 * hash(i * 2) + 0.0014 * heat) + hash(i * 6.1), 1), y = 306 - p * (150 + 90 * hash(i * 7)), s = 2.2 + hash(i * 2.2) * 2.4, a = Math.sin(Math.PI * p) * (0.6 + 0.3 * Math.sin(tick * 0.06 + i * 2.6)); if (i % 2) lightPuff(ctx, heat * night, x, y, s * 1.8, s * 1.8, a); else puff(ctx, glowOf(0), x, y, s * 1.6, s * 1.6, a * 0.8); } ctx.globalAlpha = 1; }

// ── พื้นที่วิ่ง ──
const SOIL = {
  night: { soil: ['#7A3A3C', '#8A4636', '#7C3D36', '#5C2C3A'], stone: ['rgba(52,18,38,.5)', '#A8746C', '#7C4F52', 'rgba(236,196,180,.5)'], drop: 'rgba(48,18,36,.55)', lip: '#4F5A2C', grass: ['#C9CC5E', '#9CA846', '#6F823A'], dab: 'rgba(232,232,140,.5)', top: '#E0DE80', moss: 'rgba(92,98,48,.5)' },
  dawn: { soil: ['#A2553C', '#BC6A42', '#AC5C40', '#86443E'], stone: ['rgba(96,38,40,.42)', '#D8A288', '#AC7260', 'rgba(255,230,206,.6)'], drop: 'rgba(96,40,36,.5)', lip: '#7C8A34', grass: ['#EEEA74', '#C8CE50', '#98AC42'], dab: 'rgba(255,250,170,.7)', top: '#FAF5A0', moss: 'rgba(140,140,62,.5)' },
};
const GT = 960, tile = (k) => sprite('ground-' + k, GT, H - G, (c, w, h) => paintGround(c, w, h, SOIL[k]));
/** ช่องสีเดียวกับ stage.palette ที่ drawGround ใช้ */
export const THRONE_PAL = { ground: '#7C3D36', crust: '#9CA846', crustTop: '#E0DE80', crumb: '#7C3D36', pitEdge: '#3E1C30', pitFill: 'rgba(60,24,96,.96)', pitDeep: 'rgba(20,8,44,.99)' };
export function drawThroneGround(ctx, s, e, camera) {
  ctx.save(); ctx.beginPath(); ctx.rect(s, G, e - s, H - G); ctx.clip();
  for (const [k, a] of [['night', soil < 1 ? 1 : 0], ['dawn', soil]]) if (a > 0.005) { const img = tile(k); ctx.globalAlpha = a; for (let x = s - wrap(s + camera, GT); x < e; x += GT) ctx.drawImage(img, x, G, GT + 0.6, H - G); }
  ctx.restore();
}
/** เตรียมทุกชิ้นก่อนเริ่มสู้ */
export function warmThroneArt() { loadThrone(); return [tile('night'), tile('dawn'), ...[0, 1, 2, 3].map(lantern), ...[0, 1, 2].map(glowOf), DUSK(), GLOOM(), MORNING(), RAYS(), WISP(), ...Array.from({ length: 12 }, (_, i) => CRACKED(i + 1)), FIRE(), BLAZE(), shard(0), shard(1)]; }
