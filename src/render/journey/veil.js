// src/render/journey/veil.js
// ─────────────────────────────────────────────────────────────
// ชั้นบังกล้องตอนเปลี่ยนด่าน (อยู่เหนือฉากเกม ใต้กรอบผลด่าน)
//   makeWipe  = ใบไม้ประปราย → แนวใหญ่ทึบ → ใบไม้ประปราย ปัดจากขวาไปซ้าย ฉากสลับตอนแนวทึบบังมิด
//   drawAir   = สีใต้ร่มเงา + ละอองแสง · drawMist = หมอกพื้นหลังตัวน้อง · drawBloom = แสงจากประตูกลืนจอ
// ─────────────────────────────────────────────────────────────
import { GROUND_Y as G, VIEW } from '../../config.js';
import { coverExt, fillFullView } from '../cover-ext.js';
import { dot, puff } from '../jungle.js';
import { drawStray, drawWall, STRAYS, WALL } from './walls.js';

const { W, H } = VIEW, [A, B] = WALL.core, MID = 480;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wrap = (v, n) => ((v % n) + n) % n;
const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** ช่วงที่แนวทึบคลุมเต็มความกว้างจอ (ขอบซ้ายของแนวอยู่ระหว่างสองค่านี้) เผื่อขอบไว้ข้างละ 14 */
const FULL = [W - B + 14, -A - 14], CUT = (FULL[0] + FULL[1]) / 2;

/** ชิ้นประปราย: off = ห่างจากแนวใหญ่ (ลบ = มาก่อน) · m = ความเร็วเทียบแนวใหญ่ (ไกลกว่า = ช้ากว่า) · ถี่ขึ้นเมื่อใกล้แนวใหญ่ */
function strays(set, lead, seed) {
  if (!set || lead < 200) return [];
  const out = []; let n = seed * 31;
  for (const side of [-1, 1]) for (let i = 0; i < 6; i++) {
    const r = () => hash(++n), u = (i + 0.35 + r() * 0.4) / 6, far = lead * u ** 1.35, kind = ['bottom', 'air', i % 3 === 2 ? 'top' : 'air'][i % 3], list = set[kind]?.length ? set[kind] : set.bottom, id = list[Math.floor(r() * list.length)];
    const where = STRAYS.hang.includes(id) ? 'top' : set.bottom.includes(id) ? 'bottom' : 'air', near = 1 - u * 0.5;
    out.push({ id, where, off: side < 0 ? A - 130 - far : B + 130 + far, m: 0.72 + near * 0.4 + r() * 0.1, s: 0.5 + near * 0.42 + r() * 0.1, y: r(), rot: (r() - 0.5) * 0.9, spin: (r() - 0.5) * 0.5, flip: r() > 0.5 });
  }
  return out.sort((a, b) => a.s - b.s);
}

/** หนึ่งรอบของการปัดผ่าน — เดินด้วย step(วินาที) เท่านั้น */
export function makeWipe(leg, { speed, lead, seed = 1 }) {
  const items = strays(leg.strays, lead, seed), end = items.length ? -(B + 460 + lead) : -WALL.w - 40;
  let x = W + (items.length ? 130 + lead : 20), v = speed, t = 0;
  return {
    cut: null,
    get x() { return x; },
    /** จอถูกบังมิด */
    get covered() { return x >= FULL[0] && x <= FULL[1]; },
    get done() { return x <= end; },
    /** วินาทีที่เหลือจนผ่านพ้นจอ */
    get left() { return Math.max(0, (x - end) / v); },
    /** ใกล้บังมิดแค่ไหน 0..1 */
    get k() { return clamp(1 - Math.abs(x - CUT) / (W + 200)); },
    rush(s) { v = Math.max(v, s); },
    step(s) { t += s; const was = x; x -= v * s; if (this.cut && was > CUT && x <= CUT) x = CUT; },          // ภาพกระตุกแค่ไหนก็ไม่ข้ามเฟรมที่บังมิด
    draw(ctx) {
      const e = coverExt(ctx), put = (q) => {
        const px = MID + (x + q.off - MID) * q.m; if (px < -420 || px > W + 420) return; const [, , w, h] = STRAYS.box[q.id];
        const sway = Math.sin(t * 5 + q.off) * 0.05; drawStray(ctx, q.id, px, q.where === 'top' ? -e.top - 12 : q.where === 'bottom' ? H + e.bottom + 16 : 40 + q.y * 300, q.s * (q.where === 'air' ? 1 : 1.12), { flip: q.flip, rot: q.where === 'air' ? q.rot + q.spin * t * 2 + sway : sway * 0.6, at: q.where, w, h });
      };
      for (const q of items) if (q.s < 0.8) put(q);
      drawWall(ctx, leg.wall, x, e);
      for (const q of items) if (q.s >= 0.8) put(q);
    },
  };
}

// ── บรรยากาศ ──
/** สีทาบทั้งจอ + ละอองแสงลอย · k = 0..1 */
export function drawAir(ctx, { tint, motes }, k, t) {
  ctx.save();
  if (tint) { const [rgb, a] = tint, e = coverExt(ctx), g = ctx.createLinearGradient(0, -e.top, 0, H + e.bottom); g.addColorStop(0, `rgba(${rgb},${a * k * 1.25})`); g.addColorStop(0.55, `rgba(${rgb},${a * k * 0.7})`); g.addColorStop(1, `rgba(${rgb},${a * k})`); ctx.fillStyle = g; fillFullView(ctx, W, H); }
  if (motes) {
    const im = dot(motes.color, 'jm' + motes.color), core = dot('255,250,255', 'jmcore'), e = coverExt(ctx), high = H + e.top;
    for (let i = 0; i < motes.n; i++) {
      const near = hash(i * 3 + 1), x = wrap(hash(i * 3 + 2) * (W + 120) - t * (60 + near * 190), W + 120) - 60, y = -e.top + wrap(hash(i * 3 + 3) * high - t * (9 + near * 16), high) + Math.sin(t * 1.7 + i) * 9, tw = 0.45 + 0.55 * Math.sin(t * (2 + near * 2) + i * 2.1), r = 5 + near * 11;
      puff(ctx, im, x, y, r, r, k * tw * 0.8); puff(ctx, core, x, y, r * 0.3, r * 0.3, k * tw * 0.95);
    }
  }
  ctx.restore();
}

/** หมอกเรี่ยพื้น หลังตัวน้อง */
export function drawMist(ctx, rgb, k, cam, tick) {
  const im = dot(rgb, 'jmist' + rgb); ctx.save();
  for (let i = 0; i < 9; i++) { const d = 0.7 + (i % 3) * 0.22, x = wrap(i * 163 - cam * d - tick * (0.3 + (i % 4) * 0.12), W + 460) - 230, b = Math.sin(tick * 0.012 + i * 1.9); puff(ctx, im, x, G - 12 - (i % 3) * 13 + b * 5, 176 + (i % 3) * 40, 38 + (i % 2) * 14, k * (0.34 + 0.08 * b)); }
  ctx.restore();
}

/** แสงม่วงขยายจากจุด (x, y) จนเต็มจอ (k = 1 คลุมมิด) แล้วจางลง · back = ขาจางหาย */
export function drawBloom(ctx, x, y, k, back) {
  if (k <= 0) return; ctx.save(); const e = k * k * (3 - 2 * k);
  if (!back) { const r = 60 + e * 1500, g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,250,255,${Math.min(1, k * 1.6)})`); g.addColorStop(0.3, `rgba(238,214,255,${0.95 * Math.min(1, k * 1.3)})`); g.addColorStop(0.62, `rgba(190,134,255,${0.6 * k})`); g.addColorStop(1, 'rgba(150,90,240,0)'); ctx.fillStyle = g; fillFullView(ctx, W, H); }
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#E9D6FF'); g.addColorStop(0.55, '#F7ECFF'); g.addColorStop(1, '#D9BEFB'); ctx.globalAlpha = back ? e : k >= 0.999 ? 1 : clamp((k - 0.55) / 0.45) ** 1.4; ctx.fillStyle = g; fillFullView(ctx, W, H);
  ctx.restore();
}
