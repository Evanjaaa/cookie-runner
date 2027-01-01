// src/render/journey/card.js
// ─────────────────────────────────────────────────────────────
// กรอบผลด่านที่ลอยลงมาระหว่างน้องวิ่ง + ชื่อด่านถัดไป — วาดบนผ้าใบเดียวกับเกม อยู่บนสุด ไม่ซูมตามกล้อง
//   กรอบเป็นแผ่นไม้ ใบตอง กล้วย ตามแบบผู้ใช้ (ชิ้นส่วนอยู่ใน board-pics.js) · ตัวเลขมาจากผลด่าน จังหวะมาจากนาฬิกาของ stage-journey.js
// ─────────────────────────────────────────────────────────────
import { LIVES, VIEW } from '../../config.js';
import { bonusOf } from '../../journey-log.js';
import { coverExt } from '../cover-ext.js';
import { drawHeart } from '../entities.js';
import { drawGoldFish } from '../gold-fish.js';
import { drawHopeStar, drawHopeStarBurst, starPath } from '../hope-star.js';
import { jelly, label } from '../mini-banner.js';
import { put } from './board-pics.js';

const { W, H } = VIEW, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k), back = (u) => { const c = 1.5, v = clamp(u) - 1; return 1 + (c + 1) * v * v * v + c * v * v; };
const FONT = (px, w = 700) => `${w} ${px}px Mali, Mitr, sans-serif`, num = (n) => Math.round(n).toLocaleString('en-US');
const lin = (c, x0, y0, x1, y1, ...stops) => { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([p, q]) => g.addColorStop(p, q)); return g; };

function twinkle(c, x, y, r, a = 1, fill = '#FFFFFF') { if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.fillStyle = fill; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, d = i % 2 ? r * 0.3 : r; c.lineTo(Math.cos(q) * d, Math.sin(q) * d); } c.closePath(); c.fill(); c.restore(); }
const text = (c, s, x, y, px, fill, align = 'center', w = 700) => { c.font = FONT(px, w); c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = fill; c.fillText(s, x, y); };
// ── กรอบสรุปผลด่าน (แบบของผู้ใช้ 1 ม.ค. 2027) ──
//   แผ่นไม้ตกลงมา → ใบตองคลี่ → กล้วยเด้ง → ปลา ดาว หัวใจ ทีละช่อง → มินิเกม → ลูกสมุน → ก้อนเมฆคะแนนรวมท้ายสุด
//   ตำแหน่งนับจากกลางขอบบนของทั้งชุด · ชิดขวากว่ากลางจอนิดหนึ่ง เว้นที่ซ้ายให้เห็นน้องวิ่ง
const BOX = { x: 500, top: 7, h: 321 }, COL = [-186, -8, 170], ROW = [208, 248], LEFT = -262, SUM = { x: 156, y: 254 };
/** จังหวะย่อยในแต่ละรายการ (วินาที นับจากรายการนั้นเริ่ม) — stage-journey.js ใช้ชุดเดียวกันตอนเล่นเสียง */
export const BEAT = { star: 0.3, mark: 0.3, sum: 0.35, count: 0.7, plus: 0.4, fly: 0.45 };
/** ช่วงคะแนนรวม: โบนัสก้อนที่ i ลงเมฆเมื่อไร · ทั้งหมดจบเมื่อไร */
export const landAt = (i) => BEAT.sum + BEAT.count + 0.1 + BEAT.plus * i + BEAT.fly;
export const sumEnd = (rec) => { const n = bonusOf(rec).length; return n ? landAt(n - 1) + 0.12 : BEAT.sum + BEAT.count + 0.1; };
const INK = { brown: '#6A2E14', green: '#1D6A3A' }, run = (t, a, d) => clamp((t - a) / d), out3 = (k) => 1 - (1 - k) ** 3;
/** แกว่งแล้วค่อยนิ่ง */
const swing = (t, amp, speed = 11, calm = 4.2) => (t <= 0 ? 0 : amp * Math.sin(t * speed) * Math.exp(-t * calm));

/** ตัวหนังสือขอบหนา (ถมสีในเส้นขอบ) */
function inked(c, s, x, y, px, fill, line, thick, align = 'center') {
  c.font = FONT(px, 800); c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = thick; c.strokeStyle = line; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y);
}
/** เส้นพู่กันเรียว: จุด → ถมเป็นรูป · a, b = ครึ่งความหนาหัว/ท้าย */
function brush(c, pts, a, b, more = 0) {
  const n = pts.length; if (n < 2) return; const L = [], R = [];
  pts.forEach(([x, y], i) => { const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n - 1, i + 1)], d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = a + (b - a) * (i / (n - 1)) ** 1.5 + more, nx = -(q[1] - p[1]) / d * w, ny = (q[0] - p[0]) / d * w; L.push([x + nx, y + ny]); R.push([x - nx, y - ny]); });
  c.beginPath(); L.concat(R.reverse()).forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fill(); c.beginPath(); c.arc(...pts[0], a + more, 0, TAU); c.fill();
}
const arcPts = (k) => Array.from({ length: 28 }, (_, i) => { const a = -0.95 - (i / 27) * 5.5 * k; return [Math.cos(a) * 12.4, Math.sin(a) * 12.4]; }), seg = (a, b, k, bend = 0) => Array.from({ length: 10 }, (_, i) => { const u = i / 9 * k; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * bend]; });
/** วงกลมพู่กัน + ถูก/กากบาท ลากเส้นตาม k 0..1 */
function drawMark(c, ok, k) {
  if (k <= 0) return; const ring = out3(clamp(k / 0.55)), a = clamp((k - 0.45) / 0.2), b = out3(clamp((k - 0.62) / 0.38));
  for (const [more, col] of [[1.3, 'rgba(74,32,14,.62)'], [0, ok ? '#3BE39A' : '#FF9A78']]) {
    c.fillStyle = col; brush(c, arcPts(ring), 1.75, 0.5, more);
    if (ok) { if (a > 0) brush(c, seg([-5.6, -0.6], [-1.6, 5], a), 2, 2.2, more); if (b > 0) brush(c, seg([-1.6, 5], [13.5, -11], b, -2.2), 2.3, 0.6, more); }
    else { if (a > 0) brush(c, seg([-5, -5], [5.2, 5.4], a), 2.1, 1.1, more); if (b > 0) brush(c, seg([5.4, -5.4], [-5.2, 5.2], b), 2.1, 1.1, more); }
  }
}
/** ช่องชมพู + ป้ายทอง โผล่แบบเด้ง แล้วป้ายตกลงมาแปะ · draw(เวลาในช่อง) วาดเทียบกลางช่อง */
function slot(c, x, t, name, flip, draw) {
  if (t <= 0) return; const k = run(t, 0, 0.34), z = 0.5 + 0.5 * back(k), p = run(t, 0.12, 0.3);
  c.save(); c.globalAlpha *= clamp(k * 2.4); c.translate(x, 153); c.save(); c.scale(z * (flip ? -1 : 1), z); put(c, 'chip'); c.restore(); c.save(); c.scale(z, z); draw(t - 0.12); c.restore();
  if (p > 0) { c.globalAlpha *= clamp(p * 2); c.translate(-16, -31 - 20 * (1 - back(p))); c.rotate(swing(t - 0.34, 0.05, 15, 6)); put(c, 'plate'); text(c, name, 0, 1.6, 15.5, '#96600A'); }
  c.restore();
}
/** แถวผล: ชื่อ · ได้/ไม่ได้ · วงกลมพู่กัน */
function verdict(c, y, t, name, ok, say) {
  if (t <= 0) return 0; const k = out3(run(t, 0, 0.3)), q = run(t, 0.2, 0.26); c.save(); c.translate(LEFT - 26 * (1 - k), y); c.globalAlpha *= k; inked(c, name, 0, 0, 20, '#FFFFFF', INK.brown, 5, 'left'); const a = c.measureText(name).width + 17; c.font = FONT(18, 800); const b = c.measureText(say).width;
  if (q > 0) { const z = 0.6 + 0.4 * back(q); c.globalAlpha *= clamp(q * 2); c.save(); c.translate(a + b / 2, 0); c.scale(z, z); inked(c, say, 0, 0, 18, ok ? '#CBFF6E' : '#FFD9BE', 'rgba(84,38,16,.8)', 3.6); c.restore(); }
  c.translate(a + b + 25, -1); const hit = ok ? 1 + 0.22 * Math.sin(run(t, BEAT.mark + 0.28, 0.3) * Math.PI) : 1; c.scale(hit, hit); drawMark(c, ok, run(t, BEAT.mark, 0.5)); c.restore(); return LEFT + a + b + 25;
}

let hole;
/** v = { title, name, rec, since(รายการ) วินาทีตั้งแต่รายการเริ่ม, lives, skin, sec วินาทีตั้งแต่กรอบลงมา, out 0..1, t } */
export function drawResultCard(ctx, v) {
  const e = coverExt(ctx), { sec, t, rec } = v, off = clamp(v.out); if (sec <= 0 || off >= 1) return;
  // ตกลงมาแบบมีน้ำหนัก เด้งนิดหนึ่ง แล้วแกว่งจนนิ่ง · ตอนออก: ย่อตัวลงก่อนแล้วพุ่งขึ้นพ้นจอ
  const fall = run(sec, 0, 0.42), home = BOX.top - e.top * 0.5, drop = -(BOX.h + 60 + home + e.top) * (1 - fall * fall) - Math.abs(swing(sec - 0.42, 17, 10.5, 5.2)), rise = off ? 13 * Math.sin(clamp(off / 0.3) * Math.PI) - (BOX.h + 70 + home + e.top) * clamp((off - 0.22) / 0.78) ** 2 : 0;
  ctx.save(); ctx.translate(BOX.x, home + drop + rise + (fall >= 1 ? Math.sin(t * 1.5) * 1.1 : 0)); ctx.translate(0, 60); ctx.rotate(swing(sec - 0.4, 0.028, 8.5, 3) + 0.03 * Math.sin(off * Math.PI)); ctx.translate(0, -60);
  ctx.save(); ctx.translate(-8, 46); put(ctx, 'board'); ctx.restore();

  const { mini, foe } = rec || {}, ends = [];
  if (rec) {
    const F = v.since('fish'), S = v.since('stars'), H = v.since('hearts'), n = rec.starsTotal;
    slot(ctx, COL[0], F, 'ปลาทอง', false, (q) => {
      const swim = out3(run(q, 0, 0.45)), c = ctx; c.save(); c.globalAlpha *= clamp(q * 5); drawGoldFish(c, -39 - 26 * (1 - swim), 6 - 9 * Math.sin(swim * Math.PI), 12.6, { t: t * 60, skin: v.skin, rot: Math.sin(t * 4) * 0.08 - 0.25 * (1 - swim) }); c.restore();
      const k = run(q, 0.1, 0.75), z = 1 + 0.2 * Math.sin(run(q, 0.8, 0.24) * Math.PI); c.save(); c.translate(20, 7); c.scale(z, z); inked(c, num(rec.fish * out3(k)), 0, 0, 25, '#FFFFFF', INK.brown, 5.4); c.restore();
    });
    slot(ctx, COL[1], S, 'ดาวความหวัง', true, () => {
      const c = ctx, gap = Math.min(31, 84 / Math.max(1, n)), left = -24 - ((n - 1) * gap) / 2; const r = gap < 27 ? 10 : 13; let got = 0; hole ??= starPath(11.4);
      for (let i = 0; i < n; i++) {
        const x = left + i * gap, k = i < rec.stars ? run(S, 0.3 + BEAT.star * i, 0.34) : 0; if (k > 0.5) got++; c.save(); c.translate(x, 6); c.fillStyle = 'rgba(160,146,154,.92)'; c.scale(r / 13, r / 13); c.fill(hole); c.restore();
        if (k > 0) { drawHopeStar(c, x, 6 - 8 * Math.sin(k * Math.PI), r * (0.4 + 0.6 * back(k)), t, { fx: false, seed: i * 2 }); if (k < 1) drawHopeStarBurst(c, x, 6, k, 12); }
      }
      inked(c, `${got}/${n}`, 51, 7, 21, '#FFFFFF', INK.brown, 4.8);
    });
    slot(ctx, COL[2], H, 'หัวใจคงเหลือ', false, (q) => {
      const beat = 1 + 0.09 * Math.max(0, Math.sin(t * 5)) + 0.25 * Math.sin(run(q, 0.15, 0.3) * Math.PI); drawHeart(ctx, -33, 6, 12.6 * beat, '#FF6FA4', '#A63A78'); ctx.fillStyle = 'rgba(255,255,255,.78)'; ctx.beginPath(); ctx.ellipse(-38, 1, 3.1, 2.1, -0.6, 0, TAU); ctx.fill();
      inked(ctx, `${v.lives}/${LIVES.max}`, 21, 7, 22, '#FFFFFF', INK.brown, 5);
    });
    const a = verdict(ctx, ROW[0], v.since('mini'), 'มินิเกม', !!mini?.won, mini?.won ? 'ผ่าน' : mini?.played ? 'ไม่ผ่าน' : 'ไม่ได้เล่น'), b = verdict(ctx, ROW[1], v.since('foe'), 'ลูกสมุนจอมป่วน', !!foe?.beat, foe?.beat ? foe.met > 1 ? `ชนะ ${foe.beat} ครั้ง` : 'จัดการได้' : foe?.met ? 'หนีไปได้' : 'ไม่ได้เจอ');
    for (const [k, p] of bonusOf(rec)) ends.push(k === 'mini' ? [a, ROW[0], p] : [b, ROW[1], p]);
  }

  // ใบตองคลี่จากโคน กล้วยเด้งทับโคนใบ
  const L = run(sec, 0.46, 0.42), G = run(sec, 0.66, 0.36), W = run(sec, 0.78, 0.3);
  if (L > 0) { ctx.save(); ctx.translate(-196, 46); ctx.rotate(-0.34 * (1 - out3(L)) + Math.sin(t * 1.3) * 0.005); ctx.scale(0.08 + 0.92 * back(L), 0.35 + 0.65 * out3(L)); put(ctx, 'leaf'); ctx.restore(); }
  if (G > 0) { const z = back(G); ctx.save(); ctx.translate(-286, 14); ctx.rotate(0.5 * (1 - out3(G)) + swing(sec - 0.98, 0.07, 9, 2.6) + Math.sin(t * 1.7) * 0.012); ctx.scale(z, z); put(ctx, 'banana'); ctx.restore(); }
  if (W > 0) {
    const T = plate(ctx, 'sum' + v.title + v.name, 330, 120, (c) => { inked(c, v.title, 0, -12.5, 26, '#FFF3B4', INK.green, 7); c.font = FONT(17.5, 800); const w = c.measureText(v.name).width; inked(c, v.name, 0, 21, w > 250 ? 17.5 * 250 / w : 17.5, '#FFF3B4', INK.green, 5); return {}; }), z = 0.7 + 0.3 * back(W);
    ctx.save(); ctx.globalAlpha *= clamp(W * 2.2); lay(ctx, T, -16, 46.5, z); ctx.restore(); if (sec < 1.9) for (let i = 0; i < 4; i++) twinkle(ctx, [-150, 110, -70, 60][i], [22, 30, 76, 12][i], 7, Math.sin(run(sec, 0.95 + i * 0.12, 0.5) * Math.PI), '#FFFBD0');
  }
  if (rec) total(ctx, v, ends);
  ctx.restore();
}
/** ก้อนเมฆคะแนนรวม: พองขึ้นมา → นับปลา → โบนัสลอยจากแถวผลมาบวกทีละก้อน */
function total(c, v, ends) {
  const q = v.since('total'); if (q <= 0) return; const { t, rec } = v, k = run(q, 0, 0.42), end = sumEnd(rec), leaf = run(q, 0.16, 0.5), puff = ends.reduce((n, _, i) => n + Math.sin(run(q, landAt(i), 0.26) * Math.PI), 0), cheer = Math.sin(run(q, end, 0.36) * Math.PI), calm = q > end ? Math.sin((q - end) * 2.2) * 0.008 : 0;
  c.save(); c.translate(SUM.x, SUM.y); c.globalAlpha *= clamp(k * 2.5); const z = 0.25 + 0.75 * back(k), d = swing(q - 0.3, 0.05, 13, 5) + puff * 0.035 + cheer * 0.05 + calm; c.scale(z * (1 + d), z * (1 - d * 0.7 + cheer * 0.05)); put(c, 'cloud'); c.restore();
  if (leaf > 0) { c.save(); c.translate(250, 314); c.rotate(-0.9 * (1 - back(leaf)) + Math.sin(t * 1.6 + 1) * 0.018 + cheer * 0.06); const g = 0.2 + 0.8 * back(leaf); c.scale(g, g); put(c, 'sprout'); c.restore(); }
  const w = run(q, 0.22, 0.26); if (w > 0) { c.save(); c.globalAlpha *= w; text(c, 'คะแนนด่านนี้', SUM.x - 4, SUM.y - 25 + 7 * (1 - out3(w)), 16.5, '#7E3560', 'center', 800); c.restore(); }
  const go = run(q, BEAT.sum, 0.2); if (go > 0) {
    const add = ends.reduce((n, [, , p], i) => n + (q >= landAt(i) ? p : 0), 0), fish = Math.round(rec.fish * out3(run(q, BEAT.sum, BEAT.count))), z2 = (0.5 + 0.5 * back(go)) * (1 + 0.2 * puff + 0.26 * cheer), word = num(fish + add);
    c.save(); c.translate(SUM.x - 8, SUM.y + 16); c.scale(z2, z2); c.rotate(-0.03 * cheer); c.font = FONT(47, 800); const half = c.measureText(word).width / 2, px = half > 74 ? 47 * 74 / half : 47; inked(c, word, 0, 0, px, lin(c, -half, 0, half, 0, [0, '#FF3A34'], [0.5, '#FF6338'], [1, '#FF9C4A']), INK.brown, 9); c.restore();
  }
  ends.forEach(([x, y, p], i) => {          // โบนัสลอยโค้งจากแถวผลเข้าเมฆ ลูกสมุนลอยครั้งละก้อน
    const u = run(q, landAt(i) - BEAT.fly, BEAT.fly), pop = run(q, landAt(i) - BEAT.fly - 0.3, 0.26); if (pop <= 0 || u >= 1) return; const g = u * u * (3 - 2 * u), fx = x + 28 + (SUM.x - 8 - x - 28) * g, fy = y + (SUM.y + 14 - y) * g - 42 * Math.sin(g * Math.PI), z3 = back(pop) * (1 - 0.25 * g);
    for (let j = 1; j < 4 && u > 0; j++) twinkle(c, fx - j * 11 * (1 - g * 0.5), fy + j * 4 - 6 * Math.sin(j + t * 9), 5.4 - j, 0.8 * (1 - u), '#FFF3A0'); c.save(); c.translate(fx, fy); c.scale(z3, z3); inked(c, `+${p}`, 0, 0, 21, '#FFE76A', INK.brown, 5.4); c.restore();
  });
  const b = run(q, end, 0.75); if (b > 0 && b < 1) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + 0.2, r = 46 + 74 * out3(b); twinkle(c, SUM.x - 6 + Math.cos(a) * r * 1.25, SUM.y + 4 + Math.sin(a) * r * 0.8, i % 2 ? 9 : 6, (1 - b) * 1.5, i % 3 ? '#FFF2A0' : '#FFFFFF'); }
  if (q > end) for (let i = 0; i < 5; i++) twinkle(c, SUM.x + [-82, 62, -58, 74, 8][i], SUM.y + [-18, -48, 42, 22, -58][i], 4 + (i % 3) * 1.5, 0.9 * Math.max(0, Math.sin(t * 2.4 + i * 1.5)), '#FFFFFF');
}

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
  if (!q) { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * k); cv.height = Math.ceil(h * k); const c = cv.getContext('2d'); c.scale(k, k); c.translate(w / 2, h / 2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; q = { cv, w, h, ...paint(c) }; if (kept.size > 12) kept.delete(kept.keys().next().value); kept.set(id, q); }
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
export { twinkle };
