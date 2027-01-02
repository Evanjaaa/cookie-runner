// src/render/jungle.js
// ─────────────────────────────────────────────────────────────
// 🌿 ป่ากล้วยลึกลับ — ฉากด่าน 2 ของผจญภัยรายสัปดาห์ (ผู้ใช้ 28 ธ.ค. 2026)
// ด่านเดียวสามช่วง ค่อย ๆ เข้าเขตของบอสกล้วยทีละนิด แต่ยังไม่น่ากลัว:
//   A ปากป่า 0–35 %        แดดทองลอดยอดไม้ ต้นยังห่าง ลำธารกับน้ำตกเล็ก
//   B ใจกลางป่า 35–70 %    ต้นถี่ขึ้น เถาวัลย์ห้อย น้ำตกใหญ่
//   C ใกล้เขตราชากล้วย 70–100 %  หมอกหนาขึ้น เขียวเข้มอมฟ้า มีเห็ดเรืองแสง หิ่งห้อย
//
// ── ชั้นความลึก ──
//   แสงในหมอก · เสาไม้ไกล .1 · ดงกลางหมอก .17/.3 · พื้นหลัง+ต้นกลาง+จุดน้ำ .46 · พื้นหน้า+ต้นใหญ่+เพดานใบ .74 · พื้น 1
// ทุกชิ้นยืนหลังเส้นพื้น และแถบหลังตัวน้องลายเบา — สิ่งกีดขวางกับของกินต้องเด่นเสมอ
// ใช้ที่: BACKDROPS.jungle / GROUND_ART.jungle / ROOF_ART.jungle (background.js)
// ─────────────────────────────────────────────────────────────
import { VIEW, GROUND_Y } from '../config.js';
import { LIFT, VW } from './lens.js';      // ความกว้างที่เห็นจริงตอนกล้องซูม
import { coverExt } from './cover-ext.js';
import { TAU, hash, spriteStore } from './banana-kit.js';
import { drawCaps, drawDeepSoil, drawGroundTile, drawHole } from './weekly-ground.js';
import { DEEP, WOODS, FLOOR, ROOF, SPRINGS, UNDER, drawTallTree, drawUnder, drawVine, loadJungle, pic, strip } from './jungle-art.js';

const { W, H } = VIEW;
const G = GROUND_Y, STAND = G - 55, NEAR_Y = G - 25;
const D = { mid: 0.46, near: 0.74 };
const wrap = (v, m) => { const r = v % m; return r < 0 ? r + m : r; };
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const sprite = spriteStore(2);

export const JUNGLE_SPAN = { end: 28000 };
export const JUNGLE_ZONES = { b: 0.35, c: 0.7 };

// ── บัญชีตำแหน่ง (คำนวณครั้งเดียวต่อความยาวด่าน) ──
let plan = null;
function planFor(span) {
  const end = span?.end || JUNGLE_SPAN.end, clearAt = span?.clearAt || 0;
  if (plan && plan.end === end && plan.clearAt === clearAt) return plan;
  const { b, c } = JUNGLE_ZONES, dense = (f) => 0.55 * ease((f - b + 0.05) / 0.1) + 0.45 * ease((f - c + 0.05) / 0.12);
  const row = (d, seed, step, make) => {
    const out = []; let u = -240;
    for (let i = 0; u < end * d + W + 400; i++) {
      const f = (u - W * 0.35) / (end * d), k = clearAt ? u - end * clearAt * d - W / 2 : 1e6, r = (n) => hash(i * 7.13 + n * 3.7 + seed), it = make(i, f, u, k, r);
      if (it) out.push(...[].concat(it)); u += step(f) * (0.76 + r(9) * 0.48);
    }
    return out;
  };
  // จุดน้ำ: ของสำคัญมาก่อน ด่านสั้นไม่พอที่ก็เหลือเฉพาะตัวหลัก ไม่ซ้อนกัน
  const marks = [];
  for (const [f, key] of [[0.44, 'fall'], [0.2, 'steps'], [0.86, 'fall'], [0.08, 'brook'], [0.6, 'steps'], [0.32, 'brook'], [0.73, 'brook'], [0.97, 'steps']]) {
    const m = { u: f * end * D.mid + W * 0.5, key, w: SPRINGS[key].w };
    if (marks.every((q) => Math.abs(q.u - m.u) > (q.w + m.w) / 2 + 60) && !(clearAt && Math.abs(m.u - end * clearAt * D.mid - W / 2) < m.w / 2 + 260)) marks.push(m);
  }
  const wet = (u, half) => marks.some((m) => Math.abs(m.u - u) < m.w * 0.42 + half);
  /** จุดน้ำที่มองผ่านชั้นหน้า: ต้นใหญ่/เถาวัลย์ชั้น .74 ต้องไม่บังตอนมันอยู่กลางจอ */
  const seen = (u, half) => marks.some((m) => Math.abs(u - ((m.u - W / 2) / D.mid) * D.near - W / 2) < m.w * 0.34 + half);

  const skirts = [], late = (f) => f > c - 0.04;
  const mid = row(D.mid, 11, (f) => 178 - 52 * dense(f), (i, f, u, k, r) => {
    if (Math.abs(k) < 285 || wet(u, 26)) return null;
    skirts.push({ u: u + (r(1) - 0.5) * 16, key: ['fern0', 'bush1', 'fern1', 'sprout1'][Math.floor(r(2) * 4)], s: 0.66 + r(3) * 0.2, flip: r(4) > 0.5 });
    return { u, i: r(5) < 0.22 + 0.5 * dense(f) ? (r(8) > 0.5 ? 0 : 3) : r(8) > 0.5 ? 1 : 2, s: 0.94 + r(6) * 0.2, flip: r(7) > 0.5 };
  });
  const POOL = [['sprout0', 0.84], ['bush0', 0.8], ['fern0', 0.86], ['shroom0', 0.8], ['curl', 0.8], ['rock0', 0.84], ['flower0', 0.86], ['bush1', 0.9]];
  const low = row(D.mid, 47, (f) => 150 - 34 * dense(f), (i, f, u, k, r) => {
    if (Math.abs(k) < 230 || wet(u, 30)) return null;
    let [key, s] = POOL[(i * 3 + Math.floor(r(1) * 2)) % POOL.length]; if (late(f) && (key === 'flower0' || key === 'shroom0')) { key = 'glow0'; s = 0.86; }
    return { u, key, s: s * (0.9 + r(2) * 0.2), flip: r(3) > 0.5 };
  });
  low.push(...skirts); low.sort((p, q) => UNDER[q.key].h * q.s - UNDER[p.key].h * p.s);   // ตัวสูงอยู่หลัง
  const near = row(D.near, 83, (f) => 960 - 300 * dense(f), (i, f, u, k, r) => (Math.abs(k) < 440 || f < 0.01 || seen(u, 120) ? null : { u, i: i % 2 ? 2 : i % 4 ? 1 : 0, s: 0.97 + r(1) * 0.08, flip: r(2) > 0.5 }));
  near.push({ u: 26, i: 1, s: 1 });
  if (clearAt) { const cx = end * clearAt * D.near + W / 2; near.push({ u: cx - 470, i: 0, s: 1 }, { u: cx + 474, i: 1, s: 1 }); }
  const hugs = near.flatMap((t, i) => [{ u: t.u - 44, key: ['fern1', 'curl'][i % 2], s: 0.86, flip: i % 2 > 0 }, { u: t.u + 46, key: ['sprout1', 'fern1', 'flower1'][i % 3], s: 0.78, flip: i % 2 < 1 }]);
  const FRONT = [['fern1', 0.8], ['flower1', 0.9], ['sprout1', 0.66], ['shroom1', 0.84], ['curl', 0.7], ['rock1', 0.8]];
  const front = row(D.near, 129, (f) => 330 - 60 * dense(f), (i, f, u, k, r) => {
    if (Math.abs(k) < 430 || near.some((t) => Math.abs(t.u - u) < 110) || seen(u, -10)) return null;
    const [key, s] = FRONT[(i * 5 + Math.floor(r(1) * 2)) % FRONT.length]; return { u, key: late(f) && key === 'flower1' ? 'fern1' : key, s: s * (0.92 + r(2) * 0.16), flip: r(3) > 0.5 };
  });
  front.push(...hugs);
  // เถาวัลย์: ชั้นหลังยาวได้ ชั้นหน้าสั้น ไม่ลงมาถึงระดับคานที่น้องต้องหมอบ
  const vBack = row(D.mid, 171, (f) => 330 - 110 * dense(f), (i, f, u, k, r) => (wet(u, -60) && r(8) > 0.4 ? null : { u, i: [0, 3, 1, 4, 0][i % 5], y: -14 - r(1) * 30, s: 0.8 + r(2) * 0.16, flip: r(3) > 0.5 }));
  const vNear = row(D.near, 211, (f) => 520 - 190 * dense(f), (i, f, u, k, r) => ({ u, i: [2, 3, 1, 4][i % 4], y: -12 - r(1) * 26, s: 0.92 + r(2) * 0.16, flip: r(3) > 0.5 }));
  plan = { end, clearAt, marks, mid, low, near, front, vBack, vNear };
  return plan;
}

// ── แสง หมอก ละออง (วาดเก็บครั้งเดียว แล้วแปะ) ──
export const dot = (rgb, key) => sprite(key, 64, 64, (c) => { const g = c.createRadialGradient(32, 32, 0, 32, 32, 32); for (const [p, a] of [[0, 1], [0.2, 0.76], [0.45, 0.36], [0.75, 0.08], [1, 0]]) g.addColorStop(p, `rgba(${rgb},${a})`); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const GOLD = () => dot('255,244,186', 'gold'), FOG = () => dot('232,255,244', 'fog');
export const puff = (ctx, im, x, y, rx, ry, a) => { if (a > 0.004) { ctx.globalAlpha = a; ctx.drawImage(im, x - rx, y - ry, rx * 2, ry * 2); } };
/** ชั้นที่ไม่ขยับ (ฟ้า เงา แสงฟุ้ง) รวมเป็นภาพเดียว วาดใหม่เฉพาะตอนโทนช่วงท้ายเปลี่ยนขั้น — จอทาสีซ้ำน้อยลง ภาพเท่าเดิม */
const still = {};
export function stillLayer(ctx, key, h, late, up, paint) {   // up = ส่วนที่ต่อขึ้นเหนือขอบบนฉาก (iPad)
  const n = Math.round(late * 64), S = still[key] ??= { n: -1, up: -1, c: null };
  if (S.n !== n || S.up !== up) { if (!S.c) S.c = document.createElement('canvas').getContext('2d'); const c = S.c; if (S.up !== up) { c.canvas.width = 240; c.canvas.height = h + up; } c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, 240, h + up); c.setTransform(0.25, 0, 0, 1, 0, up); paint(c, n / 64); S.n = n; S.up = up; }
  ctx.globalAlpha = 1; ctx.drawImage(S.c.canvas, 0, 0, 240, h + up, 0, -up, VW, h + up);
}
const skySprite = (k, stops) => sprite('sky' + k, 4, 300, (c) => { const g = c.createLinearGradient(0, 0, 0, 300); for (const [p, q] of stops) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, 4, 300); }, 1);
/** เงาเขียวใต้เพดานป่า: บนเข้ม ล่างสว่าง ลำแสงทองจึงเห็นชัด */
const shade = () => skySprite(2, [[0, 'rgba(24,142,104,.72)'], [0.22, 'rgba(36,156,112,.55)'], [0.46, 'rgba(70,184,134,.22)'], [0.667, 'rgba(90,196,150,0)']]);
const SKY = () => [skySprite(0, [[0, '#9FE3C4'], [0.35, '#CDF5DC'], [0.75, '#ECFCE6'], [1, '#E2F9E4']]), skySprite(1, [[0, '#3FA892'], [0.35, '#7AD3B6'], [0.75, '#C9F5DD'], [1, '#B4EBD0']])];
/** พวงลำแสงเฉียงลงขวา กว้างแคบสลับกัน ขอบนุ่ม จางก่อนถึงพื้น */
const RAYS = [[[10, 58, 0.95], [86, 22, 0.7], [128, 92, 0.8], [246, 30, 0.6]], [[20, 96, 0.8], [134, 26, 0.75], [176, 46, 0.9]]];
const rays = (i) => sprite('rays' + i, 280, 320, (c, w, h) => {   // เก็บแบบตั้งตรง ตอนแปะค่อยเอียง ไม่เปลืองที่ว่างสองข้าง
  for (const [x, bw, a] of RAYS[i]) { const g = c.createLinearGradient(x, 0, x + bw, 0); for (const [p, k] of [[0, 0], [0.2, 0.7], [0.42, 1], [0.6, 0.82], [0.8, 0.6], [1, 0]]) g.addColorStop(p, `rgba(255,243,158,${a * k})`); c.fillStyle = g; c.fillRect(x, 0, bw, h); }
  c.globalCompositeOperation = 'destination-in'; const v = c.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.5, 'rgba(0,0,0,.74)'); v.addColorStop(0.92, 'rgba(0,0,0,0)'); c.fillStyle = v; c.fillRect(0, 0, w, h);
}, 1);
export function shafts(ctx, cam, tick, a, d, gap, from, up) {
  if (a < 0.01) return; const n = Math.ceil((W + 620) / gap) + 1;
  for (let i = 0; i < n; i++) { const x = wrap(i * gap + from * 330 - cam * d, n * gap) - 620; if (x > VW) continue; ctx.globalAlpha = a * (0.78 + 0.22 * Math.sin(tick * 0.011 + i * 2.3 + from)); ctx.save(); ctx.transform(1, 0, 0.82, 1, x - 0.82 * up, -6 - up); ctx.drawImage(rays((i + from) % 2), 0, 0, 280, 320 + up); ctx.restore(); }
  ctx.globalAlpha = 1;
}
/** ริ้วหมอกบางแบบควัน: แถบยาวหยักนุ่ม ลอยช้า ๆ */
const wisp = () => sprite('wisp', 560, 72, (c, w, h) => { const f = FOG(); for (let i = 0; i < 46; i++) { const t = i / 45, y = h * 0.5 + 18 * Math.sin(t * 7.4) * 0.8 + 7 * Math.sin(t * 17) * 0.6, e = Math.sin(Math.PI * t); c.globalAlpha = 0.27 * e; c.drawImage(f, t * (w - 120), y - 15 - 9 * e, 120, 30 + 18 * e); } }, 1);
export function mist(ctx, cam, tick, d, y, a, seed) {
  for (let i = 0; i < 4; i++) { const s = 0.9 + hash(i + seed) * 0.6, x = wrap(i * 420 + hash(i * 3 + seed) * 200 - cam * d + tick * (0.1 + hash(i + seed * 2) * 0.1), 1900) - 700; if (x > VW) continue; ctx.globalAlpha = a * (0.75 + 0.25 * Math.sin(tick * 0.013 + i * 1.9 + seed)); ctx.drawImage(wisp(), x, y + (hash(i * 5 + seed) - 0.5) * 34 + 3 * Math.sin(tick * 0.01 + i), 560 * s, 72 * s * 0.8); }
  ctx.globalAlpha = 1;
}

// ── น้ำไหล ──
export const flow = () => sprite('flow', 80, 160, (c, w, h) => { c.lineCap = 'round'; for (let i = 0; i < 54; i++) { const x = hash(i * 3.1) * w, y = hash(i * 5.7) * h, l = 18 + hash(i * 2.3) * 56; const col = hash(i * 9.1) > 0.3 ? '255,255,255' : '40,160,196', a = hash(i * 9.1) > 0.3 ? 0.35 + hash(i) * 0.5 : 0.4; c.lineWidth = 0.8 + hash(i * 4.4) * 1.9; for (const o of [-h, 0, h]) { const g = c.createLinearGradient(0, y + o, 0, y + o + l); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.5, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); c.strokeStyle = g; c.beginPath(); c.moveTo(x, y + o); c.lineTo(x, y + o + l); c.stroke(); } } });
function water(ctx, key, x, y, tick) {
  const S = SPRINGS[key]; ctx.save();
  for (const [a, b, d, e, y0, y1] of S.falls) {
    ctx.save(); ctx.beginPath(); ctx.moveTo(x + a - 3, y + y0 + 5); ctx.lineTo(x + b + 3, y + y0 + 5); ctx.quadraticCurveTo(x + e, y + y0 + 18, x + e, y + y1); ctx.lineTo(x + d, y + y1); ctx.quadraticCurveTo(x + d, y + y0 + 18, x + a - 3, y + y0 + 5); ctx.closePath(); ctx.clip();
    const w = e - d + 6, th = 160 * 0.8; for (let k = -1; k * th < y1 - y0; k++) ctx.drawImage(flow(), x + d - 3, y + y0 + k * th + wrap(tick * 2.1, th), w, th + 0.5); ctx.restore();
    const fw = (e - d) / 2, cx = x + (d + e) / 2, f = FOG(); puff(ctx, f, cx, y + y1 - 6, fw * 2.1, 24, 0.5 + 0.1 * Math.sin(tick * 0.06)); ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 11; i++) { const p = wrap(tick * 0.016 + hash(i * 3.3), 1), u = hash(i * 7.7) * 2 - 1; ctx.globalAlpha = 0.85 * Math.sin(Math.PI * p); ctx.beginPath(); ctx.ellipse(cx + u * fw * (0.7 + p * 0.25), y + y1 + 2 - Math.sin(Math.PI * p) * (4 + hash(i) * 7), 2 + 3.4 * p, 1.6 + 2.2 * p, 0, 0, TAU); ctx.fill(); }
  }
  ctx.fillStyle = '#FFFFFF'; const [hw, h, n] = S.wet;
  for (let i = 0; i < n; i++) { const p = hash(i * 7.7), t = hash(i * 3.1), v = Math.sin(tick * (0.03 + 0.03 * p) + p * 40) * 0.5 + 0.5, a = v ** 4; if (a < 0.1) continue; ctx.globalAlpha = a * 0.75; ctx.beginPath(); ctx.ellipse(x + (hash(i * 5.3) * 2 - 1) * hw * (0.5 + 0.4 * t), y - 3 - (1 - t) * (h - 8), 2 + 4 * a, 0.5 + 0.5 * a, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}

// ── วาดทั้งฉาก ──
const lit = (late) => 1 - 0.55 * late;   // แดดช่วงท้ายอ่อนลง
const each = (list, shift, pad, f) => { for (const it of list) { const x = it.u - shift; if (x > -pad && x < VW + pad) f(it, x); } };
export const breeze = (tick, u) => Math.sin(tick * 0.02 + u * 0.013) + 0.4 * Math.sin(tick * 0.045 + u * 0.03);

/** @param span { end, clearAt? } ความยาวด่านจริง (+ จุดลานโล่งถ้ามี) — ไม่ส่งมา = ค่ากลางของฉาก */
export function drawJungleBackdrop(ctx, cam, tick, span) { loadJungle(); scene(ctx, cam, tick, span, Math.ceil(coverExt(ctx).top), false); }
/**
 * iPad: ฉากเดียวกันต่อขึ้นไปเหนือขอบบน (แทนการยืดแถวบนสุด) — เรียกหลัง fillCoverExt
 * ผู้ใช้ 28 ธ.ค.: ไม่เอาแผงใบตองเข้มด้านบน ให้โปร่งเหมือนจออื่น → เห็นยอดต้น ฟ้า ลำแสง ต่อขึ้นไปจริง
 */
export function drawJungleRoof(ctx, cam, top, tick, span) {
  if (top <= 0 || !pic('deep')) return;
  const m = ctx.getTransform(), low = (Math.ceil(m.f) + 1 - m.f) / m.d;   // ขอบล่างลงพอดีพิกเซลจอ ชั้นโปร่งแสงจึงไม่ทับกันเป็นเส้นรอยต่อ
  ctx.save(); ctx.beginPath(); ctx.rect(0, -top - 1, VW, top + 1 + low); ctx.clip(); scene(ctx, cam, tick, span, Math.ceil(top), true); ctx.restore();
}
/** up = ความสูงที่ต่อเหนือขอบบน (0 = จอปกติ) · above = วาดเฉพาะส่วนที่ต่อ ข้ามของใกล้พื้น */
function scene(ctx, cam, tick, span, up, above) {
  const P = planFor(span), f = clamp01((cam + W * 0.35) / P.end), late = ease((f - JUNGLE_ZONES.c + 0.1) / 0.22), sun = lit(late), ms = cam * D.mid, ns = cam * D.near, [s0, s1] = SKY();
  ctx.save();
  stillLayer(ctx, 'sky', 300, late, up, (c, l) => { c.drawImage(s0, 0, 0, 4, 300, 0, -up, W, 300 + up); c.globalAlpha = l; c.drawImage(s1, 0, 0, 4, 300, 0, -up, W, 300 + up); puff(c, GOLD(), 190, 34 - up * 0.6, 420, 250 + up * 0.4, 0.85 * lit(l)); puff(c, FOG(), 640, 170, 420, 130, 0.6); });
  ctx.globalAlpha = 0.86; const dk = 1 + up / DEEP.h; strip(ctx, 'deep', wrap(cam * DEEP.d, DEEP.P) * dk, DEEP.P * dk, -up, DEEP.h * dk);   // iPad ขยายทั้งแผ่นเท่ากันทุกด้าน
  stillLayer(ctx, 'shade', 230, late, up, (c, l) => { c.drawImage(shade(), 0, 0, 4, 200, 0, -up, W, 200 + up); puff(c, GOLD(), 170, 20 - up * 0.6, 300, 210 + up * 0.4, 0.42 * lit(l)); });
  strip(ctx, 'woodfar', cam * WOODS.far.d, WOODS.far.P, WOODS.far.y - WOODS.far.base, WOODS.far.h);
  if (!above) mist(ctx, cam, tick, 0.2, 150, 0.8 + 0.2 * late, 3);
  shafts(ctx, cam, tick, sun, 0.22, 620, 0, up);
  strip(ctx, 'woodnear', cam * WOODS.near.d, WOODS.near.P, WOODS.near.y - WOODS.near.base, WOODS.near.h);
  if (late > 0.01) { ctx.globalAlpha = 0.3 * late; ctx.fillStyle = '#08756C'; ctx.fillRect(0, -up, VW, 262 + up); ctx.globalAlpha = 1; }
  if (!above) mist(ctx, cam, tick, 0.36, 176, 0.85 + 0.15 * late, 8);
  if (!above) strip(ctx, 'back', ms, FLOOR.back.P, FLOOR.back.top, FLOOR.back.h);
  each(P.vBack, ms, 200, (v, x) => drawVine(ctx, v.i, x, v.y - up, v.s, v.flip, breeze(tick, v.u) * 0.03));
  each(P.mid, ms, 180, (t, x) => drawTallTree(ctx, 'mid', t.i, x, STAND, t.s, t.flip, breeze(tick, t.u) * 0.011));
  if (!above) each(P.marks, ms, 400, (m, x) => { const im = pic('springs'), S = SPRINGS[m.key]; if (!im) return; ctx.drawImage(im, S.x * 2, S.y * 2, S.w * 2, S.h * 2, x - S.w / 2, STAND - S.h, S.w, S.h); water(ctx, m.key, x, STAND, tick); });
  if (!above) each(P.low, ms, 130, (t, x) => drawUnder(ctx, t.key, x, STAND, t.s, t.flip, breeze(tick, t.u + 60) * 0.012));
  shafts(ctx, cam, tick, 0.94 * sun, 0.5, 780, 1, up);
  ctx.globalCompositeOperation = 'screen'; puff(ctx, dot('255,220,110', 'sun'), 150, -20 - up * 0.7, 380, 210 + up * 0.4, 0.5 * sun); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (late > 0.01) { ctx.globalAlpha = 0.24 * late; ctx.fillStyle = '#075A58'; ctx.fillRect(0, -up, VW, 290 + up); ctx.globalAlpha = 1; if (!above) each(P.low, ms, 60, (t, x) => { if (t.key === 'glow0') puff(ctx, dot('150,255,226', 'jade'), x, STAND - 24, 62, 44, late * (0.36 + 0.14 * Math.sin(tick * 0.03 + t.u))); }); }
  if (!above) mist(ctx, cam, tick, 0.6, 208, 0.62 + 0.38 * late, 15);
  if (!above) strip(ctx, 'front', ns, FLOOR.front.P, FLOOR.front.top, FLOOR.front.h);
  each(P.near, ns, 260, (t, x) => drawTallTree(ctx, 'near', t.i, x, NEAR_Y, t.s, t.flip, breeze(tick, t.u) * 0.007));
  if (!above) each(P.front, ns, 100, (t, x) => drawUnder(ctx, t.key, x, NEAR_Y + 3, t.s, t.flip, breeze(tick, t.u + 60) * 0.012));
  each(P.vNear, ns, 200, (v, x) => drawVine(ctx, v.i, x, v.y - up, v.s, v.flip, breeze(tick, v.u) * 0.028));
  // เพดานใบ: จอ iPad ไม่มี (ผู้ใช้ 28 ธ.ค.) · กล้องถอยออกตอนต่อด่าน = ยกพ้นขอบบนไปกับกล้อง กล้องกลับเข้าที่ = ค่อย ๆ ห้อยลงมา ห้ามโผล่ทั้งแผงในเฟรมเดียว (ผู้ใช้ 2 ม.ค. 2027)
  const away = clamp01(LIFT / 31); if (up - LIFT < 1.5 && away < 1) strip(ctx, 'roof', ns, ROOF.P, -ROOF.up - LIFT - away * (ROOF.h - ROOF.up + 6), ROOF.h);
  if (!above) motes(ctx, cam, tick, late);
  ctx.restore();
}
/** ละอองทองในแดด → หิ่งห้อยในช่วงท้าย · ใบไม้ร่วงนาน ๆ ใบ */
function motes(ctx, cam, tick, late) {
  const n = 12 + Math.round(8 * late), g = GOLD();
  for (let i = 0; i < n; i++) {
    const x = wrap(hash(i * 3.9) * (W + 60) - cam * (0.5 + hash(i) * 0.24) + Math.sin(tick * 0.013 + i) * 20, W + 60) - 30, y = 84 + hash(i * 6.1) * 180 + Math.sin(tick * 0.019 + i * 1.7) * 12, s = 4 + hash(i * 2.2) * 4 + late * 2;
    puff(ctx, g, x, y, s, s, (0.42 + 0.4 * Math.sin(tick * 0.045 + i * 2.6)) * (0.75 + 0.25 * late) + 0.1);
  }
  for (let i = 0; i < 3; i++) {
    const p = wrap(tick / (560 + i * 130) + hash(i * 4.2), 1), x = wrap(hash(i * 8.1) * (W + 200) - cam * 0.7 + Math.sin(p * 13 + i) * 26, W + 80) - 40; ctx.save(); ctx.translate(x, 30 + p * 250); ctx.rotate(Math.sin(p * 17 + i) * 0.9); ctx.scale(1, 0.55 + 0.45 * Math.cos(p * 23)); ctx.globalAlpha = 0.85 * Math.sin(Math.PI * p);
    ctx.fillStyle = ['#A9DB5B', '#6FBF52', '#E3D65E'][i]; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.quadraticCurveTo(0, -4.6, 7, 0); ctx.quadraticCurveTo(0, 4.6, -6, 0); ctx.fill(); ctx.restore();
  }
  ctx.globalAlpha = 1;
}

// ── พื้นที่วิ่ง ──
/** ช่องสีเดียวกับ stage.palette ที่ drawGround ใช้ (เห็นเฉพาะตอนภาพพื้นยังโหลดไม่เสร็จ) */
export const JUNGLE_PAL = { ground: '#A66444', crust: '#5FCB4E', crustTop: '#A2E858', crumb: '#A66444', pitEdge: '#331C15', pitFill: 'rgba(72,34,24,.94)', pitDeep: 'rgba(30,18,18,.98)' };
export function drawJungleGround(ctx, s, e, camera) {
  drawGroundTile(ctx, pic('ground'), s, e, camera);
}
drawJungleGround.pit = (ctx, a, w, soil, camera) => { drawHole(ctx, pic('ground'), pic('rim'), a, w, camera, '54,26,24'); drawCaps(ctx, pic('cap'), a, w); };
drawJungleGround.deep = (ctx, camera, h, solids) => drawDeepSoil(ctx, [[pic('deepsoil'), 1]], camera, h, solids);
drawJungleGround.tuft = () => pic('tuft');
drawJungleGround.turf = { kind: 'jungle', get im() { return pic('mound'); } };      // เนินหญ้า (grass-mound.js)
/** เตรียมทุกชิ้นก่อนออกวิ่ง */
export function warmJungleArt() { loadJungle(); return [...SKY(), GOLD(), wisp(), flow(), shade(), rays(0), rays(1)]; }
