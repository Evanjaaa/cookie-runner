// src/render/river.js
// ─────────────────────────────────────────────────────────────
// 🌊 เส้นทางหลบหนีริมแม่น้ำ — ฉากด่าน 3 ของผจญภัยรายสัปดาห์ (ผู้ใช้ 28 ธ.ค. 2026)
// ออกจากป่าทึบมาเจอโลกกว้าง: ฟ้าเปิด แม่น้ำเทอร์ควอยซ์ ผาน้ำตกหลายชั้น
//   A พ้นชายป่า 0–25 %      ต้นกล้วยใกล้กับกิ่งไม้ใหญ่ยังถี่ แล้วค่อย ๆ โล่ง
//   B แม่น้ำกว้าง 25–62 %   เกาะเล็ก สะพานไม้เก่า บัว
//   C แก่งกับน้ำตกใหญ่ 62–100 %  โขดหินน้ำเชี่ยว ผาสูง ละอองน้ำมากขึ้น
//
// ── ชั้นความลึก ──
//   ฟ้า เมฆ .03 · เทือกเขา .05 · ผาน้ำตก .16 · ฝั่งไกล .3 · เกาะ/โขดหิน .52 · บัว .68 · ริมตลิ่ง .82 · พื้น 1
// น้ำแถบหลังตัวน้องลายเบาและไม่มีของสูง — สิ่งกีดขวางกับของกินต้องเด่นเสมอ
// ใช้ที่: BACKDROPS.river / GROUND_ART.river / ROOF_ART.river (background.js)
// ─────────────────────────────────────────────────────────────
import { VIEW, GROUND_Y } from '../config.js';
import { VW } from './lens.js';      // ความกว้างที่เห็นจริงตอนกล้องซูม
import { coverExt } from './cover-ext.js';
import { TAU, hash, spriteStore } from './banana-kit.js';
import { drawDeepSoil, drawGroundTile } from './weekly-ground.js';
import { drawChannel, drawChannelDeep, droplet, dryUp, foamLine, glint, landRoom, spray } from './river-water.js';
import { drawTree, loadVale } from './banana-vale.js';
import { breeze, dot, flow, mist, puff, shafts, stillLayer } from './jungle.js';
import { BANKS, CLIFFS, ISLES, PEAKS, WATER, drawBough, drawPiece, loadRiver, pic } from './river-art.js';

const { W } = VIEW, G = GROUND_Y;
const D = { cliff: 0.16, bank: 0.3, isle: 0.52, lily: 0.68, near: 0.82 };
const Y = { cliff: 203, bank: 217, near: G + 2 };
const wrap = (v, m) => { const r = v % m; return r < 0 ? r + m : r; };
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const sprite = spriteStore(2);

/** river = [จาก, ถึง] ช่วงกล้องที่มินิเกมแพกำลังโชว์ผืนแม่น้ำเต็มจอ (ไม่มี = ไม่มีแพ) */
export const RIVER_SPAN = { end: 28000 };
export const RIVER_ZONES = { b: 0.25, c: 0.62 };

// ── บัญชีตำแหน่ง (คำนวณครั้งเดียวต่อความยาวด่าน) ──
let plan = null;
function planFor(span) {
  const end = span?.end || RIVER_SPAN.end, clearAt = span?.clearAt || 0, wide = span?.river || [1e9, 1e9];
  if (plan && plan.end === end && plan.clearAt === clearAt && plan.wide[0] === wide[0] && plan.wide[1] === wide[1]) return plan;
  const { b, c } = RIVER_ZONES;
  /** ของสำคัญมาก่อน ด่านสั้นไม่พอที่ก็เหลือเฉพาะตัวหลัก ไม่ซ้อนกัน */
  const place = (d, set, list, gap) => { const out = []; for (const [f, key, s = 1, flip = false] of list) { const w = set.list[key].w * s, m = { u: f * end * d + W * 0.6, key, s, flip, w }; if (out.every((q) => Math.abs(q.u - m.u) > (q.w + w) / 2 + gap)) out.push(m); } return out; };
  const row = (d, seed, step, make) => {
    const out = []; let u = -200;
    for (let i = 0; u < end * d + W + 400; i++) { const f = (u - W * 0.35) / (end * d), k = clearAt ? u - end * clearAt * d - W / 2 : 1e6, r = (n) => hash(i * 7.13 + n * 3.7 + seed), it = make(i, f, u, k, r); if (it) out.push(...[].concat(it)); u += step(f) * (0.78 + r(9) * 0.44); }
    return out;
  };
  const cliffs = place(D.cliff, CLIFFS, [[0.76, 'grand', 1], [0.34, 'twin', 0.94], [0.02, 'solo', 0.9], [0.55, 'steps', 0.96], [0.94, 'twin', 1, true], [0.18, 'wall', 0.92], [0.45, 'solo', 0.86, true], [0.66, 'wall', 0.86, true], [1.06, 'steps', 1, true]], -70);
  /** ริมตลิ่งตรงที่กลายเป็นผืนน้ำของมินิเกมแพ: ไม่มีพื้นให้ต้นไม้ยืน */
  const open = (u, pad = 0) => u + pad > wide[0] * D.near + W - 210 && u - pad < wide[1] * D.near + W + 30;
  /** ผืนน้ำตกที่กำลังอยู่กลางจอ: ฝั่งไกลตรงนั้นใช้หาดเตี้ย ไม่ให้ต้นกล้วยบังน้ำตก */
  const seen = (u, half, d) => cliffs.some((m) => m.key !== 'wall' && Math.abs(u - ((m.u - W / 2) / D.cliff) * d - W / 2) < half);
  const TALL = ['palms', 'bridge', 'grove', 'palms', 'bridge'];
  const banks = []; for (let i = 0, u = 120; u < end * D.bank + W + 400; i++) {
    const f = (u - W * 0.4) / (end * D.bank), r = hash(i * 5.7 + 2), key = seen(u + 260, 330, D.bank) ? 'spit' : f > c && i % 3 === 1 ? 'spit' : f < b && i % 2 ? 'grove' : TALL[i % 5], w = BANKS.list[key].w;
    banks.push({ u: u + w / 2, key, flip: hash(i * 3.1 + 5) > 0.5, s: 1 }); u += w + (f < b ? -40 : f < c ? 90 : 170) + r * 190;
  }
  const CALM = ['garden', 'rocks', 'bridge', 'reeds', 'rock', 'garden', 'rapid', 'reeds'], WILD = ['rapid', 'garden', 'rapid', 'rock', 'reeds', 'rapid', 'bridge', 'rocks'];
  let last = -1e6;
  const isles = row(D.isle, 31, (f) => (f > c ? 330 : f < b ? 520 : 430), (i, f, u, k, r) => {
    const key = (f > c ? WILD : CALM)[i % 8], low = key === 'rapid' || key === 'rock' || key === 'rocks', w = ISLES.list[key].w; if (u - w / 2 < last + 20 || (Math.abs(k) < 260 && !low)) return null; last = u + w / 2;
    return { u, key, y: low ? 252 + r(1) * 20 : 246 + r(1) * 9, s: low ? 0.92 + r(2) * 0.14 : 0.94 + r(2) * 0.1, flip: r(3) > 0.5 && key !== 'rapid', n: i };
  }).sort((p, q) => p.y - q.y);
  const lilies = row(D.lily, 67, (f) => (f > c ? 640 : 330), (i, f, u, k, r) => ({ u, key: 'lily' + [0, 2, 1, 2][i % 4], y: 284 + r(1) * 12, s: 0.9 + r(2) * 0.2, flip: r(3) > 0.5, n: i }));
  const trees = row(D.near, 83, (f) => (f < b ? 640 : 1500), (i, f, u, k, r) => (Math.abs(k) < 460 || open(u, 60) || seen(u, 200, D.near) ? null : { u, i: i % 3, s: 0.98 + r(1) * 0.08, flip: r(2) > 0.5 }));
  const BIG = [['bloom', 0.72], ['stones', 0.74], ['reed', 0.74], ['white', 0.86], ['bloom', 0.66], ['reed', 0.68]], hugs = trees.flatMap((t, i) => [{ u: t.u - 42, key: ['white', 'bloom'][i % 2], s: 0.66, flip: i % 2 > 0 }, { u: t.u + 40, key: ['leaf0', 'white'][i % 2], s: 0.94, flip: false }]);
  const shore = row(D.near, 129, () => 300, (i, f, u, k, r) => { if (Math.abs(k) < 430 || open(u, 40) || trees.some((t) => Math.abs(t.u - u) < 130)) return null; const [key, s] = BIG[(i * 5 + Math.floor(r(1) * 2)) % BIG.length]; return i % 2 ? { u, key, s: s * (0.94 + r(2) * 0.12), flip: r(3) > 0.5 } : { u, key: 'leaf' + (i % 4 ? 0 : 1), s: 0.8 + r(2) * 0.16, flip: r(3) > 0.5 }; });
  shore.push(...hugs);
  const boughs = row(D.near, 171, (f) => (f < b ? 700 : 1900), (i, f, u, k, r) => (open(u + 160, 200) || f > b && (seen(u + 200, 260, D.near) || trees.some((t) => Math.abs(t.u - u - 170) < 340)) ? null : { u, key: i % 2 ? 'short' : 'long', flip: i % 3 === 1 }));
  plan = { end, clearAt, wide, cliffs, banks, isles, lilies, trees, shore, boughs };
  return plan;
}

// ── ฟ้า เมฆ ──
const FOG = () => dot('246,254,255', 'spray'), SUN = () => dot('255,248,214', 'dawn');
const SKY = () => sprite('sky', 4, 260, (c) => { const g = c.createLinearGradient(0, 0, 0, 260); for (const [p, q] of [[0, '#4DB5F5'], [0.3, '#7FD0FB'], [0.58, '#B6E8FC'], [0.8, '#DDF6FA'], [1, '#E6F9F6']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, 4, 260); }, 1);
function clouds(ctx, cam, tick, up) {
  const im = pic('cloud'); if (!im) return; const span = W + 460;
  for (let i = 0; i < 7; i++) { const w = [250, 130, 196, 104, 220, 150, 118][i], x = wrap(i * span / 7 + hash(i + 3) * 70 - cam * 0.03 + tick * 0.05, span) - 260, y = [58, 18, 84, 40, 30, 98, 8][i] - (up ? up * [0.1, 0.7, 0, 0.5, 0.8, 0, 0.9][i] : 0); ctx.globalAlpha = 0.95; ctx.drawImage(im, 0, (i % 2) * 340, 800, 340, x, y, w, w * 0.425); }
  ctx.globalAlpha = 1;
}

// ── น้ำ ──
function river(ctx, cam, tick) {
  const im = pic('water'); if (!im) { ctx.fillStyle = '#5FD3DB'; ctx.fillRect(0, WATER.rows[0].y, VW, G - WATER.rows[0].y); return; }
  const q = WATER.Q, P = WATER.P;
  for (const r of WATER.rows) for (let x = -wrap(cam * r.d + tick * r.v, P); x < VW; x += P) ctx.drawImage(im, 0, r.at * q, P * q, r.h * q, x, r.y, P + 0.5, r.h);
}
/** ประกายแดดกับริ้วกระแสน้ำ: ไหลไปทางเดียวกัน ใกล้ = ยาวและเร็วกว่า */
function glints(ctx, cam, tick, wild) {
  for (let i = 0; i < 46; i++) { const t = (i + 0.5) / 46, dy = t * t, y = 200 + 112 * dy, d = 0.2 + 0.56 * dy, sp = W + 160, x = wrap(hash(i * 5.3) * sp - cam * d - tick * (0.1 + (0.5 + 0.7 * wild) * dy), sp) - 80, a = (Math.sin(tick * (0.03 + 0.02 * hash(i)) + i * 2.4) * 0.5 + 0.5) ** 2; if (a < 0.06) continue; glint(ctx, x, y, (4 + 18 * dy) * (0.6 + 0.6 * hash(i * 2.9)), 0.55 + 0.75 * dy, a * (0.85 - 0.3 * dy)); }
  ctx.globalAlpha = 1;
}
/** ผาหนึ่งก้อน + ผืนน้ำที่ไหลจริง ฟองกับละอองที่ตีนน้ำตก */
function cliff(ctx, m, x, tick, above) {
  drawPiece(ctx, 'cliffs', m.key, x, Y.cliff, m.s, m.flip); const falls = CLIFFS.list[m.key].falls; if (!falls.length || !pic('cliffs')) return;
  if (!above) for (const o of [-0.4, -0.14, 0.14, 0.4]) puff(ctx, FOG(), x + o * m.w, Y.cliff - 2, m.w * 0.24, 20, 0.5);   // ละอองคลุมตีนผา ไม่เห็นขอบตัด
  ctx.save(); ctx.globalAlpha = 1; ctx.translate(x, Y.cliff); ctx.scale(m.flip ? -m.s : m.s, m.s);
  falls.forEach(([a, b, d, e, y0, y1], n) => {
    const w = e - d, th = 150; ctx.save(); ctx.beginPath(); ctx.moveTo(a + 1, y0 + 5); ctx.lineTo(b - 1, y0 + 5); ctx.lineTo(e - 2, y1); ctx.lineTo(d + 2, y1); ctx.closePath(); ctx.clip(); ctx.globalAlpha = 0.9;
    for (let k = -1; k * th < y1 - y0; k++) for (let i = 0; i * 74 < w; i++) ctx.drawImage(flow(), d + i * 74, y0 + k * th + wrap(tick * 1.7 + n * 37 + i * 61, th), 74.5, th + 0.5); ctx.restore();
    if (above) return; const cx = (d + e) / 2, hw = w / 2, f = FOG();
    puff(ctx, f, cx, y1 - 12, hw * 1.9 + 16, 24 + w * 0.34, 0.8 + 0.1 * Math.sin(tick * 0.05 + n)); ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 6 + w / 9; i++) { const p = wrap(tick * 0.011 + hash(i * 3.3 + n), 1), u = hash(i * 7.7 + n) * 2 - 1; puff(ctx, f, cx + u * hw * (1 + p * 0.5), y1 + 2 - Math.sin(Math.PI * p * 0.8) * (9 + w * 0.26), 7 + 15 * p, 6 + 12 * p, 0.9 * Math.sin(Math.PI * p)); }
    for (let i = 0; i < 4 + w / 14; i++) { const p = wrap(tick * 0.017 + hash(i * 9.1 + n), 1), u = hash(i * 4.7 + n) * 2 - 1; ctx.globalAlpha = 0.9 * (1 - p); ctx.beginPath(); ctx.arc(cx + u * hw * (0.8 + p * 0.7), y1 - Math.sin(Math.PI * p) * (10 + hash(i) * w * 0.28), 0.9 + hash(i * 2) * 0.9, 0, TAU); ctx.fill(); }
  });
  ctx.restore(); ctx.globalAlpha = 1;
}
/** น้ำแตกรอบโขดหิน: ฟองลูกไม้เกาะแนวน้ำ น้ำกระเซ็นเล็ก ๆ */
function surf(ctx, m, x, tick) {
  const L = ISLES.list[m.key].foam; if (!L) return;
  for (const [fx, fy, hw] of L) { const cx = x + (m.flip ? -fx : fx) * m.s, cy = m.y + fy * m.s, n = 5 + hw / 5; puff(ctx, FOG(), cx, cy, hw * 1.2, 7, 0.34 + 0.1 * Math.sin(tick * 0.06 + fx)); ctx.globalAlpha = 1; foamLine(ctx, cx - 3, cy + 3, hw * 2, tick, n & 3, 0.95);
    for (let i = 0; i < 2 + hw / 9; i++) { const p = wrap(tick * 0.014 + hash(i * 3.3 + fx), 1), u = hash(i * 7.7 + fx) * 2 - 1, s = (7 + hw * 0.22) * (0.7 + 0.5 * hash(i * 2.9)); spray(ctx, 'clump' + (i & 3), cx + u * hw * 0.66 - p * 8, cy - Math.sin(Math.PI * p) * (2 + hw * 0.1), s * 1.3, s, 0.9 * Math.sin(Math.PI * p), i); if (i < 3) droplet(ctx, cx + u * hw * (0.5 + p * 0.4), cy - 1 - Math.sin(Math.PI * p) * (5 + hw * 0.26), 0.8, u * 3, 6 * p - 3, Math.sin(Math.PI * p)); } }
  ctx.globalAlpha = 1;
}

// ── วาดทั้งฉาก ──
const each = (list, shift, pad, f) => { for (const it of list) { const x = it.u - shift; if (x > -pad && x < VW + pad) f(it, x); } };
/** @param span { end, clearAt? } ความยาวด่านจริง (+ จุดลานโล่งถ้ามี) — ไม่ส่งมา = ค่ากลางของฉาก */
export function drawRiverBackdrop(ctx, cam, tick, span) { loadRiver(); loadVale(); dryUp(); scene(ctx, cam, tick, span, Math.ceil(coverExt(ctx).top), false); }
/** iPad: ฉากเดียวกันต่อขึ้นไปเหนือขอบบน (แทนการยืดแถวบนสุด) — เรียกหลัง fillCoverExt */
export function drawRiverRoof(ctx, cam, top, tick, span) {
  if (top <= 0 || !pic('cliffs')) return;
  const m = ctx.getTransform(), low = (Math.ceil(m.f) + 1 - m.f) / m.d;   // ขอบล่างลงพอดีพิกเซลจอ ไม่เห็นเส้นรอยต่อ
  ctx.save(); ctx.beginPath(); ctx.rect(0, -top - 1, VW, top + 1 + low); ctx.clip(); scene(ctx, cam, tick, span, Math.ceil(top), true); ctx.restore();
}
/** ต้นไม้ริมตลิ่งที่จะไปยืนกลางหลุมน้ำ = ไม่มีดินให้ยืน ไม่วาด · span.gaps = { level, pits, off } จากเกม (ชั้นนี้เลื่อนช้ากว่าพื้น จึงเช็คทั้งระยะที่มันผ่านจอ) */
function afoot(P, span, it, half) {
  const g = span?.gaps; if (!g) return true; if (P.level !== g.level) { P.level = g.level; for (const t of [...P.trees, ...P.shore]) t.wet = false; }
  const b = it.u / D.near; if (!it.wet) it.wet = g.pits.some((p) => !p.open && p.x + g.off < b + half && p.x + p.w + g.off > b - W * (1 / D.near - 1) - half); return !it.wet;
}
/** up = ความสูงที่ต่อเหนือขอบบน (0 = จอปกติ) · above = วาดเฉพาะส่วนที่ต่อ ข้ามของใกล้น้ำ */
function scene(ctx, cam, tick, span, up, above) {
  const P = planFor(span), f = clamp01((cam + W * 0.35) / P.end), wild = ease((f - RIVER_ZONES.c + 0.08) / 0.16), wood = 1 - ease((f - 0.04) / 0.24), ns = cam * D.near;
  ctx.save();
  stillLayer(ctx, 'rsky', 260, 0, up, (c) => { c.drawImage(SKY(), 0, 0, 4, 260, 0, -up, W, 260 + up); puff(c, SUN(), 120, 10 - up * 0.6, 380, 210 + up * 0.4, 0.85); });
  clouds(ctx, cam, tick, up);
  if (!above) { const im = pic('peaks'); if (im) for (let x = -wrap(cam * PEAKS.d, PEAKS.P); x < VW; x += PEAKS.P) ctx.drawImage(im, x, PEAKS.y, PEAKS.P + 0.5, PEAKS.h); }
  shafts(ctx, cam, tick, 0.34 + 0.4 * wood, 0.12, 900, 0, up);
  if (!above) { mist(ctx, cam, tick, 0.1, 158, 0.6, 21); river(ctx, cam, tick); glints(ctx, cam, tick, wild); }
  each(P.cliffs, cam * D.cliff, 360, (m, x) => cliff(ctx, m, x, tick, above));
  if (!above) {
    mist(ctx, cam, tick, 0.22, 176, 0.42 + 0.4 * wild, 34);
    each(P.banks, cam * D.bank, 340, (m, x) => drawPiece(ctx, 'banks', m.key, x, Y.bank, m.s, m.flip));
    each(P.isles, cam * D.isle, 200, (m, x) => { drawPiece(ctx, 'isles', m.key, x, m.y, m.s, m.flip); surf(ctx, m, x, tick); });
    each(P.lilies, cam * D.lily, 60, (m, x) => drawPiece(ctx, 'isles', m.key, x + 2 * Math.sin(tick * 0.012 + m.n), m.y + 1.1 * Math.sin(tick * 0.03 + m.n * 2), m.s, m.flip));
  }
  each(P.trees, ns, 260, (t, x) => afoot(P, span, t, 46) && drawTree(ctx, 'near', t.i, x, Y.near + 1, t.s, t.flip, breeze(tick, t.u) * 0.007));
  if (!above) each(P.shore, ns, 110, (t, x) => afoot(P, span, t, 34) && drawPiece(ctx, 'shore', t.key, x, Y.near, t.s, t.flip, breeze(tick, t.u) * 0.014));
  each(P.boughs, ns, 480, (m, x) => drawBough(ctx, m.key, x, -4 - up, m.flip, breeze(tick, m.u) * 0.008));
  if (!above) leaves(ctx, cam, tick);
  ctx.restore();
}
/** ใบไม้ปลิวตามลม: พัดเฉียงผ่านจอ พลิกไปมา + ละอองน้ำต้องแดด */
function leaves(ctx, cam, tick) {
  for (let i = 0; i < 8; i++) {
    const T = 520 + i * 46, p = wrap(tick / T + hash(i * 4.2), 1), sp = W + 240, x = wrap(hash(i * 8.1) * sp - cam * 0.6 - p * 620 - 26 * Math.sin(p * 9 + i), sp) - 120, y = 24 + hash(i * 2.7) * 90 + p * 130 + 16 * Math.sin(p * 11 + i * 2), s = 0.75 + hash(i * 6.6) * 0.5;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(p * 15 + i) * 1.1 - 0.3); ctx.scale(s, s * (0.35 + 0.65 * Math.abs(Math.cos(p * 19 + i)))); ctx.globalAlpha = 0.92 * Math.min(1, Math.sin(Math.PI * p) * 3);
    ctx.fillStyle = ['#8FD352', '#5FBF58', '#E8D45C', '#B7E25C'][i % 4]; ctx.beginPath(); ctx.moveTo(-7, 0); ctx.quadraticCurveTo(-1, -5.4, 8, 0); ctx.quadraticCurveTo(-1, 5.4, -7, 0); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,220,.6)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6.4, 0); ctx.stroke(); ctx.restore();
  }
  const g = FOG(); for (let i = 0; i < 12; i++) { const x = wrap(hash(i * 3.9) * (W + 60) - cam * (0.3 + hash(i) * 0.3) - tick * 0.12, W + 60) - 30, y = 150 + hash(i * 6.1) * 110 + Math.sin(tick * 0.017 + i * 1.7) * 9, s = 2.4 + hash(i * 2.2) * 2.6; puff(ctx, g, x, y, s, s, 0.3 + 0.3 * Math.sin(tick * 0.04 + i * 2.6)); }
  ctx.globalAlpha = 1;
}

// ── พื้นที่วิ่ง ──
/** ช่องสีเดียวกับ stage.palette ที่ drawGround ใช้ (เห็นเฉพาะตอนภาพพื้นยังโหลดไม่เสร็จ) */
export const RIVER_PAL = { ground: '#DDAA62', crust: '#92DE40', crustTop: '#C8F45A', crumb: '#DDAA62', pitEdge: '#8B6238', pitFill: 'rgba(24,96,116,.94)', pitDeep: 'rgba(12,52,74,.98)' };
export function drawRiverGround(ctx, s, e, camera) {
  drawGroundTile(ctx, pic('ground'), s, e, camera);
}
// หลุมของด่านนี้ = ช่องที่แม่น้ำไหลลอดเข้ามา น้ำผืนเดียวกับฉากหลัง (clear = ไม่ถมสีทึบในหลุม · basin = ต่อแถวขอบล่างทั้งผืน)
const clock = () => performance.now() * 0.06;
drawRiverGround.basin = drawRiverGround.clear = true; drawRiverGround.pit = (ctx, a, w, soil, camera, pits = []) => drawChannel(ctx, a, a + w, camera, clock(), 0, landRoom(a, w, pits.map((p) => [p.x - camera, p.w])));
drawRiverGround.deep = (ctx, camera, h, solids, pits = []) => { drawDeepSoil(ctx, [[pic('deepsoil'), 1]], camera, h, solids, (y) => { for (const [a, w] of pits) drawChannelDeep(ctx, a, a + w, camera, clock(), 0, h, y, landRoom(a, w, pits)); }); };
drawRiverGround.tuft = () => pic('tuft');
drawRiverGround.turf = { kind: 'river', get im() { return pic('mound'); } };      // เนินหญ้า (grass-mound.js)
/** เตรียมทุกชิ้นก่อนออกวิ่ง */
export function warmRiverArt() { loadRiver(); loadVale(); return [SKY(), FOG(), SUN(), flow()]; }
