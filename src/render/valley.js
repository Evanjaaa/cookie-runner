// src/render/valley.js
// ─────────────────────────────────────────────────────────────
// 🔮 หุบเขากล้วยต้องคำสาป — ฉากด่าน 4 ของผจญภัยรายสัปดาห์ (ผู้ใช้ 29 ธ.ค. 2026)
// ฟ้าม่วงแดดทองลอดเมฆ ผาม่วงกับทะเลหมอก ซากหินโบราณสลักกล้วย มองเห็นปราสาทราชากล้วยอยู่ไกล ๆ
//   A ปากหุบเขา 0–30 %      แสงทองยังอุ่น ซากหินห่าง ๆ
//   B ลานโบราณ 30–66 %     ซากหินถี่ขึ้น ผลึกทองเรืองแสง
//   C เขตคำสาป 66–100 %    หมอกม่วงหนาขึ้น แสงท้องฟ้าลดลง ผลึกกะพริบเป็นจังหวะ
//   พ้นแท่นบูชา (มินิเกม) แล้วคำสาปคลาย ฟ้ากลับมาใส เห็นประตูอาณาจักรราชากล้วยรออยู่ข้างหน้า ยิ่งวิ่งยิ่งใกล้
//
// ── ชั้นความลึก ──
//   ฟ้า เขาไกล ปราสาท (เลื่อนตามสัดส่วนของด่าน) · หมอก .1 · ผาไกล .16 · หมอก .27 · ผาใกล้ .32 · หมอก .46 · ลานหิน+ซาก .58 · ต้นไม้พุ่ม .82 · พื้น 1
// แถบหลังตัวน้องเป็นหมอกสว่าง ไม่มีของเข้ม — สิ่งกีดขวางกับของกินต้องเด่นเสมอ
// ใช้ที่: BACKDROPS.valley / GROUND_ART.valley / ROOF_ART.valley (background.js)
// ─────────────────────────────────────────────────────────────
import { VIEW, GROUND_Y } from '../config.js';
import { VW } from './lens.js';      // ความกว้างที่เห็นจริงตอนกล้องซูม
import { coverExt } from './cover-ext.js';
import { hash, paintGround, spriteStore, tileAcross } from './banana-kit.js';
import { dot, puff } from './jungle.js';
import { BRUSH, CASTLE, CLIFFS, GATE, MIST, PEAKS, RUINS, SKY, TERRACE, TREES, drawPiece, drawTree, drawWhole, loadValley, pic } from './valley-art.js';
import { drawGateDoors } from './castle-post.js';

const { W, H } = VIEW, G = GROUND_Y;
const D = { far: 0.16, mid: 0.32, ruin: 0.58, near: 0.82 };
const Y = { castle: 226, far: 262, mid: 296, ruin: 299, near: G + 2 };
const wrap = (v, m) => { const r = v % m; return r < 0 ? r + m : r; };
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ease = (t) => { const u = clamp01(t); return u * u * (3 - 2 * u); };
const mix = (a, b, t) => a + (b - a) * t;
const sprite = spriteStore(2);

export const VALLEY_SPAN = { end: 28000 };
export const VALLEY_ZONES = { b: 0.3, c: 0.66 };

// ── บัญชีตำแหน่ง (คำนวณครั้งเดียวต่อความยาวด่าน) ──
let plan = null;
function planFor(span) {
  const end = span?.end || VALLEY_SPAN.end, clearAt = span?.clearAt || 0; if (plan && plan.end === end && plan.clearAt === clearAt) return plan;
  const { b, c } = VALLEY_ZONES;
  /** k = ห่างจากกลางจอของลานมินิเกม (หน่วยของชั้นนั้น) · past = พ้นลานไปแล้ว */
  const row = (d, seed, step, make) => {
    const out = []; let u = -160;
    for (let i = 0; u < end * d + W + 400; i++) { const f = (u - W * 0.35) / (end * d), k = clearAt ? u - end * clearAt * d - W / 2 : 1e6, r = (n) => hash(i * 7.13 + n * 3.7 + seed), it = make(i, f, u, k, r); if (it) out.push(...[].concat(it)); u += step(f) * (0.8 + r(9) * 0.4); }
    return out;
  };
  const FAR = ['tower', 'hump', 'stairs', 'shelf', 'spire', 'hump'], far = []; for (let i = 0, u = 40; u < end * D.far + W + 500; i++) { const key = FAR[i % 6], w = CLIFFS.list[key].w; far.push({ u: u + w / 2, key, s: 1, flip: hash(i * 3.1 + 5) > 0.5 }); u += w + 90 + hash(i * 5.7) * 230; }   // เว้นช่องให้เห็นฟ้ากับปราสาท
  // ผาใกล้เตี้ยลง ช่องว่างกว้าง ให้หมอกสว่างเป็นพื้นหลังของตัวน้อง
  const mid = row(D.mid, 31, () => 800, (i, f, u, k, r) => ({ u, key: ['hump', 'shelf', 'hump'][i % 3], s: 0.86 + r(1) * 0.12, flip: r(2) > 0.5 }));
  const ORDER = ['arch', 'tablet', 'stump', 'gate', 'pillars', 'idol', 'stairs', 'tablet', 'arch', 'stump', 'pillars'];
  let last = -1e6, n = 0;
  const ruins = row(D.ruin, 57, (f) => (f < b ? 560 : 430), (i, f, u, k, r) => {
    const key = ORDER[n % ORDER.length], w = RUINS.list[key].w * 0.92; if (u - w / 2 < last + 40 || Math.abs(k) < 420 || (clearAt && k > 0 && f > clearAt + 0.03)) return null;   // หลังลานมินิเกมเว้นโล่งให้เห็นประตู
    n++; last = u + w / 2; return { u, key, s: 0.9 + r(1) * 0.08, flip: key !== 'idol' && r(2) > 0.5, y: Y.ruin + r(3) * 3, n: i };
  });
  const trees = row(D.near, 83, (f) => (f < b ? 900 : 1080), (i, f, u, k, r) => (Math.abs(k) < 560 || (clearAt && k > 0) ? null : { u, i: i % 3, s: 0.96 + r(1) * 0.08, flip: r(2) > 0.5 }));
  const SET = [['bloom', 0.82], ['leaf0', 1], ['gems', 0.82], ['leaf1', 1], ['fern', 0.82], ['rose', 0.92], ['stones', 0.84], ['gem', 0.92], ['leaf0', 0.92]];
  const brush = row(D.near, 129, () => 268, (i, f, u, k, r) => { if (Math.abs(k) < 500 || trees.some((t) => Math.abs(t.u - u) < 190)) return null; const [key, s] = SET[i % SET.length]; return { u, key, s: s * (0.94 + r(2) * 0.12), flip: r(3) > 0.5, n: i }; });
  if (clearAt) { const cx = end * clearAt * D.near + W / 2; trees.push({ u: cx - 610, i: 0, s: 1, flip: false }); brush.push({ u: cx - 452, key: 'gems', s: 0.8, flip: false, n: 901 }, { u: cx + 520, key: 'bloom', s: 0.8, flip: true, n: 902 }); }
  plan = { end, clearAt, far, mid, ruins, trees, brush }; return plan;
}

// ── แสง หมอก ละออง ──
const GOLD = () => dot('255,206,104', 'vgold'), VIO = () => dot('186,122,255', 'vvio'), LILAC = () => dot('226,206,250', 'vlilac');
const each = (list, shift, pad, f) => { for (const it of list) { const x = it.u - shift; if (x > -pad && x < VW + pad) f(it, x); } };
/** แสงเรืองของเครือกล้วยกับผลึก: หายใจช้า ๆ · curse = เขตคำสาปกะพริบแรงและอมม่วง */
function lights(ctx, list, x, y, s, flip, tick, seed, curse) {
  for (let i = 0; i < list.length; i++) { const [gx, gy, r] = list[i], p = Math.sin(tick * (0.035 + 0.045 * curse) + seed * 2.1 + i * 1.7), a = 0.42 + 0.14 * p + 0.22 * curse * p, X = x + (flip ? -gx : gx) * s, Yy = y + gy * s; puff(ctx, GOLD(), X, Yy, r * 2.1 * s, r * 2.1 * s, a); if (curse > 0.05) puff(ctx, VIO(), X, Yy, r * 2.9 * s, r * 2.7 * s, 0.34 * curse * (0.6 - 0.4 * p)); }
  ctx.globalAlpha = 1;
}
function mistRow(ctx, n, cam, tick, a = 1, dy = 0) {
  const im = pic('mist'), r = MIST.rows[n]; if (!im) return; ctx.globalAlpha = a; tileAcross(ctx, im, { Q: MIST.Q, P: MIST.P, at: r.at, h: r.h }, cam * r.d + tick * r.v, r.y + dy, VW); ctx.globalAlpha = 1;
}
/** ม่านคำสาป: ฟ้ามืดลงอมม่วง บนเข้มล่างจาง */
const VEIL = () => sprite('veil', 4, 420, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); for (const [p, q] of [[0, 'rgba(40,20,92,.86)'], [0.45, 'rgba(66,34,124,.62)'], [0.8, 'rgba(104,62,160,.34)'], [1, 'rgba(120,80,176,.2)']]) g.addColorStop(p, q); c.fillStyle = g; c.fillRect(0, 0, w, h); }, 1);

/** อากาศระหว่างผาไกลกับผาใกล้: ยิ่งต่ำยิ่งนวล */
const AIR = () => sprite('air', 4, 240, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(214,192,244,0)'); g.addColorStop(0.5, 'rgba(214,192,244,.2)'); g.addColorStop(1, 'rgba(224,206,248,.5)'); c.fillStyle = g; c.fillRect(0, 0, w, h); }, 1);

/** คำสาปหนาแค่ไหนตามระยะวิ่ง: ค่อย ๆ หนาจนถึงแท่นบูชา พ้นไปแล้วคลาย · calm = ค่าจากมินิเกม (0 ยังไม่คลาย 1 คลายหมด) */
export function curseAt(cam, span) {
  const end = span?.end || VALLEY_SPAN.end, f = clamp01(cam / end), clear = span?.clearAt, m = span?.mood; let k = 0.16 * ease((f - 0.2) / 0.25) + 0.34 * ease((f - VALLEY_ZONES.c + 0.14) / 0.16);
  if (clear) k = Math.min(0.62, k + 0.3 * ease((f - clear + 0.12) / 0.1)) * (1 - (m ? m.calm : ease((f - clear - 0.01) / 0.05)) * 0.92);
  return clamp01(k + (m?.dark || 0) * (1 - k));
}
/** ประตูอาณาจักรเผยตัวแค่ไหน 0..1 กับระยะที่เข้าใกล้ 0..1 */
function gateAt(cam, span) { const end = span?.end || VALLEY_SPAN.end, clear = span?.clearAt; if (!clear || span.noGate) return null;      // noGate = โหมดวิ่งต่อเนื่อง: ประตูไม่อยู่ไกล ๆ แต่ร่วงจากฟ้าตอนจบด่าน (journey/valley-gate.js)
  const f = cam / end, m = span.mood, show = m ? m.gate : ease((f - clear - 0.012) / 0.04); return show > 0.004 ? { show, near: clamp01((f - clear) / Math.max(0.04, 1 - clear - W * 0.35 / end)) } : null; }

// ── วาดทั้งฉาก ──
/** @param span { end, clearAt?, mood? } ความยาวด่านจริง (+ จุดลานโล่ง + อารมณ์จากมินิเกม { dark, calm, gate, far(ctx), haze }) — ไม่ส่งมา = ค่ากลางของฉาก */
export function drawValleyBackdrop(ctx, cam, tick, span) { loadValley(); scene(ctx, cam, tick, span, Math.ceil(coverExt(ctx).top), false); }
/** iPad: ฉากเดียวกันต่อขึ้นไปเหนือขอบบน (แทนการยืดแถวบนสุด) — เรียกหลัง fillCoverExt */
export function drawValleyRoof(ctx, cam, top, tick, span) {
  if (top <= 0 || !pic('sky')) return;
  const m = ctx.getTransform(), low = (Math.ceil(m.f) + 1 - m.f) / m.d;   // ขอบล่างลงพอดีพิกเซลจอ ไม่เห็นเส้นรอยต่อ
  ctx.save(); ctx.beginPath(); ctx.rect(0, -top - 1, VW, top + 1 + low); ctx.clip(); scene(ctx, cam, tick, span, Math.ceil(top), true); ctx.restore();
}
/** up = ความสูงที่ต่อเหนือขอบบน (0 = จอปกติ) · above = วาดเฉพาะส่วนที่ต่อ ข้ามของเตี้ย */
function scene(ctx, cam, tick, span, up, above) {
  const P = planFor(span), f = clamp01(cam / P.end), far = f * 560, curse = curseAt(cam, span), mood = span?.mood, ns = cam * D.near;
  ctx.save();
  const sky = pic('sky');
  if (sky) for (let x = -wrap(far * 0.42 + tick * 0.035, SKY.P); x < VW; x += SKY.P) ctx.drawImage(sky, x, SKY.y, SKY.P + 0.5, SKY.h); else { ctx.fillStyle = '#A78FE2'; ctx.fillRect(0, -up, VW, 300 + up); }
  if (up > -SKY.y && sky) { ctx.fillStyle = '#6A63C8'; ctx.fillRect(0, -up, VW, up + SKY.y + 1); }
  if (!above) { const im = pic('peaks'); if (im) for (let x = -wrap(far * 0.66 + 300, PEAKS.P); x < VW; x += PEAKS.P) ctx.drawImage(im, x, PEAKS.y, PEAKS.P + 0.5, PEAKS.h); }
  castle(ctx, W * 1.06 - far, mix(0.6, 0.78, f), tick, curse);
  if (!above) mistRow(ctx, 0, cam, tick);
  if (curse > 0.01) { ctx.globalAlpha = curse * 0.86; ctx.drawImage(VEIL(), 0, 0, 4, 420, 0, -up, VW, 300 + up); ctx.globalAlpha = 1; }
  each(P.far, cam * D.far, 300, (m, x) => { drawPiece(ctx, 'cliffs', m.key, x, Y.far, m.s, m.flip); lights(ctx, CLIFFS.list[m.key].glow, x, Y.far, m.s, m.flip, tick, m.u, curse); });
  if (!above) { ctx.drawImage(AIR(), 0, 0, 4, 240, 0, 40, VW, 240); mistRow(ctx, 1, cam, tick); }
  if (!above) {
    each(P.mid, cam * D.mid, 280, (m, x) => { drawPiece(ctx, 'cliffs', m.key, x, Y.mid, m.s, m.flip); lights(ctx, CLIFFS.list[m.key].glow, x, Y.mid, m.s, m.flip, tick, m.u, curse); });
  }
  mood?.far?.(ctx, above);   // เงายักษ์ในหมอกของฉากเนื้อเรื่อง (มินิเกมด่าน 4)
  if (!above) {
    mistRow(ctx, 2, cam, tick);
    if (curse > 0.01) { puff(ctx, VIO(), W * 0.3, 250, 620, 74, curse * 0.3); puff(ctx, VIO(), W * 0.86, 236, 520, 80, curse * 0.34); ctx.globalAlpha = 1; }
  }
  const g = gateAt(cam, span); if (g) drawGate(ctx, { show: g.show, ...gateSpot(g.near) }, tick);
  if (!above) { const im = pic('terrace'); if (im) for (let x = -wrap(cam * TERRACE.d, TERRACE.P); x < VW; x += TERRACE.P) ctx.drawImage(im, x, TERRACE.y, TERRACE.P + 0.5, TERRACE.h); }
  each(P.ruins, cam * D.ruin, 240, (m, x) => { if (!above) drawPiece(ctx, 'ruins', m.key, x, m.y, m.s, m.flip); lights(ctx, RUINS.list[m.key].glow, x, m.y, m.s, m.flip, tick, m.n, curse); });
  if (!above) wisps(ctx, cam, tick, curse, mood?.haze || 0);
  each(P.trees, ns, 280, (t, x) => { drawTree(ctx, t.i, x, Y.near, t.s, t.flip, Math.sin(tick * 0.021 + t.u) * 0.006); lights(ctx, TREES.list[t.i].fruit.map(([a, b]) => [a, b, 26]), x, Y.near, t.s, t.flip, tick, t.u, curse); });
  if (!above) { each(P.brush, ns, 160, (t, x) => { drawPiece(ctx, 'brush', t.key, x, Y.near, t.s, t.flip, Math.sin(tick * 0.026 + t.u) * 0.012); lights(ctx, BRUSH.list[t.key].glow, x, Y.near, t.s, t.flip, tick, t.n, curse); }); motes(ctx, cam, tick, curse); }
  ctx.restore();
}
/** ปราสาทบนเนินไกล: ช่องแสงวูบไหวเหมือนเทียน */
function castle(ctx, x, s, tick, curse) {
  drawWhole(ctx, 'castle', CASTLE, x, Y.castle, s); if (!pic('castle') || x < -200 || x > VW + 220) return;
  CASTLE.lamps.forEach(([lx, ly, r], i) => puff(ctx, GOLD(), x + lx * s, Y.castle + ly * s, r * 1.9 * s, r * 2 * s, (i ? 0.5 : 0.42) + 0.12 * Math.sin(tick * 0.06 + i * 2.2) + 0.06 * Math.sin(tick * 0.17 + i))); ctx.globalAlpha = 1;
}
/** ประตูอยู่ตรงไหนของจอ (กลางฐาน + ขนาด) · near = 1 ตอนถึงเส้นชัย */
export const gateSpot = (near = 1) => ({ s: mix(0.5, 0.94, ease(near)), x: mix(W * 0.79, W * 0.72, near), y: mix(286, G - 4, ease(near)) });
/** ประตูอาณาจักรราชากล้วย: โผล่จากหมอก แล้วใหญ่ขึ้นเรื่อย ๆ ตามระยะที่เข้าใกล้ · door = มีบานประตู { open 0..1, inside(ctx, r, dy) } */
export function drawGate(ctx, { show = 1, x, y, s }, tick, door) {
  if (!pic('gate')) return; const { y: dy, r } = GATE.door, pulse = 0.5 + 0.5 * Math.sin(tick * 0.04);
  ctx.save(); ctx.globalAlpha = show; ctx.translate(x, y); ctx.scale(s, s);
  const g = ctx.createLinearGradient(0, dy - r, 0, 0); g.addColorStop(0, '#FFF6CF'); g.addColorStop(0.5, '#FFD77E'); g.addColorStop(1, '#F6A24C'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-r - 2, 2); ctx.lineTo(-r - 2, dy); ctx.arc(0, dy, r + 2, Math.PI, 0); ctx.lineTo(r + 2, 2); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.clip(); for (let i = 0; i < 4; i++) { const p = wrap(tick * 0.004 + i / 4, 1), k = Math.sin(Math.PI * p); puff(ctx, dot('255,255,238', 'vcore'), Math.sin(i * 2.4 + tick * 0.01) * 20, dy * (0.2 + p), 46, 54, 0.6 * k * show); } ctx.restore(); ctx.restore();
  if (door) { ctx.save(); ctx.globalAlpha = show; ctx.translate(x, y); ctx.scale(s, s); door.inside?.(ctx, r, dy); drawGateDoors(ctx, r, dy, door.open || 0); ctx.restore(); }
  ctx.globalAlpha = show; drawWhole(ctx, 'gate', GATE, x, y, s); ctx.globalAlpha = 1;
  const shine = door ? 0.35 : 1;      // มีบานประตู = แสงทองรอบประตูหรี่ลง
  puff(ctx, GOLD(), x, y + (dy + 14) * s, 128 * s, 150 * s, (0.44 + 0.12 * pulse) * show * shine); puff(ctx, GOLD(), x, y, 170 * s, 26 * s, 0.4 * show * shine); for (const k of [-1, 1]) puff(ctx, VIO(), x + k * 150 * s, y - 128 * s, 54 * s, 56 * s, (0.42 + 0.14 * Math.sin(tick * 0.05 + k)) * show); ctx.globalAlpha = 1;
}
/** ริ้วหมอกม่วงลอยเรี่ยพื้น: ยิ่งคำสาปหนายิ่งเห็นชัด */
const WISP = () => sprite('wisp', 420, 70, (c, w, h) => { const f = LILAC(); for (let i = 0; i < 40; i++) { const t = i / 39, y = h * 0.52 + 13 * Math.sin(t * 6.6) + 6 * Math.sin(t * 15), e = Math.sin(Math.PI * t); c.globalAlpha = 0.24 * e; c.drawImage(f, t * (w - 100), y - 14 - 8 * e, 100, 28 + 16 * e); } }, 1);
function wisps(ctx, cam, tick, curse, haze) {
  const a = 0.3 + 0.55 * curse + 0.4 * haze; for (let i = 0; i < 5; i++) { const sp = W + 900, s = 0.9 + hash(i + 4) * 0.7, x = wrap(i * sp / 5 + hash(i * 3) * 140 - cam * 0.66 + tick * (0.1 + hash(i) * 0.12), sp) - 640; if (x > VW) continue; ctx.globalAlpha = Math.min(1, a * (0.8 + 0.2 * Math.sin(tick * 0.014 + i * 2))); ctx.drawImage(WISP(), x, 262 + (hash(i * 5) - 0.5) * 30 - 16 * haze, 420 * s, 58 * s); } ctx.globalAlpha = 1;
}
/** ละอองทองลอยช้า ๆ กับสะเก็ดคำสาปสีม่วงที่ลอยขึ้น */
function motes(ctx, cam, tick, curse) {
  for (let i = 0; i < 20; i++) { const v = i % 5 < 5 * curse, x = wrap(hash(i * 3.9) * (W + 80) - cam * (0.4 + hash(i) * 0.4) + 12 * Math.sin(tick * 0.012 + i), W + 80) - 40, p = wrap(tick * (0.0016 + 0.0012 * hash(i * 2)) + hash(i * 6.1), 1), y = 306 - p * (150 + 90 * hash(i * 7)), s = (2.4 + hash(i * 2.2) * 2.6) * (v ? 1.25 : 1); puff(ctx, v ? VIO() : GOLD(), x, y, s * 1.7, s * 1.7, Math.sin(Math.PI * p) * (0.7 + 0.3 * Math.sin(tick * 0.06 + i * 2.6))); if (s > 3.6) puff(ctx, dot('255,255,255', 'vwhite'), x, y, s * 0.5, s * 0.5, 0.8 * Math.sin(Math.PI * p)); } ctx.globalAlpha = 1;
}

// ── พื้นที่วิ่ง ──
const SOIL = {
  soil: ['#8A4A50', '#A9614F', '#9C5650', '#7C4058'], stone: ['rgba(70,30,58,.5)', '#C99CAA', '#96688A', 'rgba(255,226,222,.6)'], boulders: ['#A97A98', '#8A5C84', '#5F3B66', 'rgba(244,206,216,.55)', 'rgba(70,30,58,.42)'],
  drop: 'rgba(66,26,48,.55)', lip: '#6D7A34', grass: ['#DDDB6C', '#B9BE50', '#8C9A42'], dab: 'rgba(244,240,150,.6)', top: '#F0E98C', moss: 'rgba(116,116,62,.5)',
};
const GT = 960, tile = () => sprite('ground', GT, H - G, (c, w, h) => paintGround(c, w, h, SOIL));
/** ช่องสีเดียวกับ stage.palette ที่ drawGround ใช้ */
export const VALLEY_PAL = { ground: '#9C5650', crust: '#B9BE50', crustTop: '#F0E98C', crumb: '#9C5650', pitEdge: '#5B2C4A', pitFill: 'rgba(92,48,140,.96)', pitDeep: 'rgba(34,14,62,.99)' };
export function drawValleyGround(ctx, s, e, camera) {
  const img = tile(); ctx.save(); ctx.beginPath(); ctx.rect(s, G, e - s, H - G); ctx.clip();
  for (let x = s - wrap(s + camera, GT); x < e; x += GT) ctx.drawImage(img, x, G, GT + 0.6, H - G); ctx.restore();
}
/** หลุมของด่านนี้ = เหวหมอกคำสาป: ผนังหินไล่มืดลงไป หมอกม่วงไหลวน ขอบมีหญ้าห้อย */
function chasm(ctx, a, w) {
  const b = a + w, t = performance.now() / 1000; ctx.save(); ctx.beginPath(); ctx.rect(a, G - 26, w, H - G + 30); ctx.clip();
  const g = ctx.createLinearGradient(0, G, 0, H); g.addColorStop(0, '#6B3F9A'); g.addColorStop(0.4, '#4A2778'); g.addColorStop(1, '#241047'); ctx.fillStyle = g; ctx.fillRect(a, G, w, H - G);
  for (const [x, k] of [[a, 1], [b, -1]]) { const s = ctx.createLinearGradient(x, 0, x + k * 26, 0); s.addColorStop(0, 'rgba(34,12,50,.8)'); s.addColorStop(1, 'rgba(34,12,50,0)'); ctx.fillStyle = s; ctx.fillRect(Math.min(x, x + k * 26), G, 26, H - G); }
  for (let i = 0; i < 4 + w / 40; i++) { const p = wrap(t * 0.1 + hash(i * 3.1), 1), x = a + hash(i * 7.7) * w + 10 * Math.sin(t * 0.7 + i); puff(ctx, i % 3 ? VIO() : LILAC(), x, H - 4 - p * (H - G - 12), 34 + 16 * hash(i), 17 + 8 * hash(i), 0.52 * Math.sin(Math.PI * p)); }
  for (let i = 0; i < 2 + w / 60; i++) { const p = wrap(t * 0.24 + hash(i * 5.9), 1), x = a + 8 + hash(i * 9.3) * (w - 16); puff(ctx, GOLD(), x + 4 * Math.sin(p * 8 + i), H - p * (H - G + 16), 3.4, 3.4, Math.sin(Math.PI * p)); }
  ctx.globalAlpha = 1; ctx.restore(); const L = lip(); ctx.drawImage(L, a - 20, G - 6, L.lw, L.lh); ctx.save(); ctx.translate(b + 20, G - 6); ctx.scale(-1, 1); ctx.drawImage(L, 0, 0, L.lw, L.lh); ctx.restore();
}
/** ปากเหว: หญ้าห้อยกับหินบิ่น คร่อมขอบพื้น (ขอบอยู่ที่ x = 20) */
const lip = () => sprite('lip', 40, 52, (c) => {
  c.lineJoin = 'round'; c.beginPath(); c.moveTo(8, 6); c.lineTo(20, 6); c.quadraticCurveTo(27, 9, 25, 17); c.quadraticCurveTo(30, 27, 24, 34); c.quadraticCurveTo(26, 43, 19, 49); c.lineTo(12, 50); c.closePath(); c.save(); c.clip(); const g = c.createLinearGradient(8, 0, 30, 0); g.addColorStop(0, 'rgba(156,86,80,0)'); g.addColorStop(0.5, '#96586A'); g.addColorStop(1, '#5B2C4A'); c.fillStyle = g; c.fillRect(0, 0, 40, 52); c.restore();
  const h = c.createLinearGradient(0, 2, 0, 32); h.addColorStop(0, '#EDE785'); h.addColorStop(0.45, '#B9BE50'); h.addColorStop(1, '#75843A'); c.fillStyle = h; c.beginPath(); c.moveTo(0, 6); c.lineTo(18, 5); c.bezierCurveTo(30, 4, 34, 14, 30, 27); c.quadraticCurveTo(28, 33, 26, 25); c.quadraticCurveTo(24, 36, 20, 30); c.quadraticCurveTo(18, 22, 15, 28); c.quadraticCurveTo(11, 30, 9, 22); c.lineTo(0, 22); c.closePath(); c.fill(); c.strokeStyle = 'rgba(252,248,178,.85)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(2, 8); c.lineTo(18, 7.4); c.quadraticCurveTo(27, 7.6, 28.6, 15); c.stroke();
}, 3);
drawValleyGround.pit = chasm;
/** เตรียมทุกชิ้นก่อนออกวิ่ง */
export function warmValleyArt() { loadValley(); return [tile(), GOLD(), VIO(), LILAC(), VEIL(), AIR(), WISP(), lip()]; }
