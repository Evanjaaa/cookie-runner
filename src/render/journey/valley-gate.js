// src/render/journey/valley-gate.js
// ─────────────────────────────────────────────────────────────
// ฉากเข้าปราสาททอง (ด่าน 4→5 · ผู้ใช้ 31 ธ.ค. 2026): แผ่นดินไหว → ประตูร่วงจากฟ้า "ปั๊ง" → เปิดออก → น้องกระโดดเข้าไปในหมอก
// ใช้ประตูกับบานประตูเดิมของหุบเขา เติมเงาบนพื้น ฝุ่น เศษหิน รอยแตก แสงม่วง หมอก และฝั่งที่กระโดดออกมา
// GATE_ACT คือสิ่งที่ stage-journey.js เรียกใช้ บอสอื่นที่มีประตูทำไฟล์แบบนี้ของตัวเอง — ทุกภาพเป็นฟังก์ชันของเวลาที่ส่งมา กดหยุด = หยุดจริง
//   dress(span)      แต่งด่านก่อนหน้า: ไม่มีประตูให้เห็นมาก่อน
//   spot() ที่ตั้งบนจอ · door() กลางช่องประตู · step ความสูงธรณีประตูที่น้องลงเหยียบ
//   ground(ctx, q)   ก้อนกรวดกับฝุ่นตอนแผ่นดินไหว { k แรงแค่ไหน, t วินาที }
//   draw(ctx, a)     ประตูหลังตัวน้อง { fall 1 เหนือจอ → 0 ถึงพื้น, near เงาบนพื้นชัดแค่ไหน, hit วินาทีหลังกระแทก, open 0–1 }
//   front(ctx, a)    ฝุ่นกับเศษหินหน้าตัวน้อง + หมอกในช่องประตูที่กลืนตัวน้อง { gulp 0–1, plunge วินาทีหลังพุ่งชนหมอก }
//   veil(ctx, …)     หมอกคลุมจอตอนสลับด่าน · out(ctx, …) หมอกที่ติดตัวน้องออกมาอีกฝั่ง
//   clip(ctx)        ช่องประตู (ตัวน้องที่เข้าไปแล้วต้องอยู่หลังเสา)
//   after(ctx, x)    ประตูอีกฝั่งในลานบัลลังก์ · exit = อยู่ตรงไหนของจอตอนน้องกระโดดออกมา
// ─────────────────────────────────────────────────────────────
import { GROUND_Y as G } from '../../config.js';
import { coverExt } from '../cover-ext.js';
import { dot, puff } from '../jungle.js';
import { GATE, loadValley, pic } from '../valley-art.js';
import { drawGate, gateSpot } from '../valley.js';
import { loadPost } from '../castle-post.js';
import { fogDoor, fogFloor, fogOut, fogSwallow, fogVeil, warmFog } from './fog.js';

const { y: DY, r: R } = GATE.door, TAU = Math.PI * 2, VIO = () => dot('186,122,255', 'vvio'), PALE = () => dot('240,222,255', 'jgpale'), DEEP = () => dot('120,60,220', 'jgdeep'), DUST = () => dot('232,212,232', 'jgdust'), EARTH = () => dot('176,138,170', 'jgearth'), SHADE = () => dot('38,14,62', 'jgshade');
const wrap = (v, n) => ((v % n) + n) % n, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
const hash = (n) => { const s = Math.sin(n * 113.5 + 271.9) * 43758.5453; return s - Math.floor(s); };
let night = null, clock = 0;

/** ข้างในประตู: ม่านหมอก (วาดก่อนบานประตู ในพิกัดของประตู) */
function inside(ctx, r, dy) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(-r - 2, 2); ctx.lineTo(-r - 2, dy); ctx.arc(0, dy, r + 2, Math.PI, 0); ctx.lineTo(r + 2, 2); ctx.closePath(); ctx.clip(); fogDoor(ctx, r, dy, clock); ctx.restore();
}
/** ประตูใบเดียวกันย้อมเป็นยามค่ำ + ช่องประตูเรืองม่วง */
function bakeNight() {
  const im = pic('gate'); if (!im || night) return; const cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; const c = cv.getContext('2d'); c.drawImage(im, 0, 0);
  c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, 'rgba(30,20,96,.58)'); g.addColorStop(1, 'rgba(46,24,112,.4)'); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height); night = cv;
}

// ── ของประกอบตอนกระแทก (สุ่มครั้งเดียว ตายตัว) ──
/** ก้อนฝุ่น: พุ่งออกสองข้างเลียดพื้นแล้วลอยฟู */
const CLOUDS = Array.from({ length: 26 }, (_, i) => { const side = i % 2 ? 1 : -1, r = (n) => hash(i * 7 + n); return { side, far: 60 + r(1) * 250, up: 8 + r(2) * 46 * (1 - r(1) * 0.5), size: 26 + r(3) * 30, slow: 2.6 + r(4) * 2, life: 0.9 + r(5) * 0.7, dark: r(6) > 0.62, from: r(0) * 150 }; });
const STONES = Array.from({ length: 15 }, (_, i) => { const r = (n) => hash(i * 11 + n + 400), side = i % 2 ? 1 : -1; return { x: side * (40 + r(1) * 140), vx: side * (70 + r(2) * 230), vy: 210 + r(3) * 250, s: 3 + r(4) * 5.5, spin: (r(5) - 0.5) * 14, n: 5 + (i % 3), tone: i % 3 }; });
const TONES = [['#8D7BAA', '#C6B6DC'], ['#75649A', '#AD9CCB'], ['#9C7F9E', '#D6C0D6']];
/** รอยแตกบนดินใต้ฐานประตู: [เริ่มที่ไหน, เอียง, ยาว, กว้าง] */
const CRACKS = [[-172, -0.95, 58, 6], [-118, -0.5, 40, 5], [-52, -0.22, 56, 7], [18, 0.12, 44, 5], [74, 0.34, 58, 7], [138, 0.7, 42, 5], [182, 1.05, 54, 5]];

function stone(ctx, x, y, s, a, [low, high], n) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a); const path = (k) => { ctx.beginPath(); for (let i = 0; i < n; i++) { const q = i / n * TAU, d = s * k * (0.82 + 0.3 * hash(i + n * 9)); ctx.lineTo(Math.cos(q) * d, Math.sin(q) * d * 0.8); } ctx.closePath(); ctx.fill(); };
  ctx.fillStyle = low; path(1); ctx.translate(-s * 0.16, -s * 0.2); ctx.fillStyle = high; path(0.56); ctx.restore();
}
function cracks(ctx, x, k) {
  if (k <= 0) return; ctx.save(); ctx.fillStyle = 'rgba(58,24,58,.62)';
  for (const [dx, lean, len, w] of CRACKS) {
    const n = 5, L = len * k, L1 = [], L2 = []; for (let i = 0; i <= n; i++) { const p = i / n, y = G + 3 + L * p * 0.86, mid = x + dx + lean * L * p + (i % 2 ? 1 : -1) * (i && i < n ? 4.5 : 0), half = w * 0.5 * (1 - p) ** 0.8; L1.push([mid - half, y]); L2.unshift([mid + half, y]); }
    ctx.beginPath(); for (const [a, b] of [...L1, ...L2]) ctx.lineTo(a, b); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
function doorPath(ctx, x, y, s, grow = 0) { const r = (R + grow) * s, dy = DY * s; ctx.beginPath(); ctx.moveTo(x - r, y + 2); ctx.lineTo(x - r, y + dy); ctx.arc(x, y + dy, r, Math.PI, 0); ctx.lineTo(x + r, y + 2); ctx.closePath(); }
/** แสงกับหมอกที่ลอดออกมาตอนประตูเปิด */
function spill(ctx, k, tick) {
  if (k <= 0) return; const { x, y, s } = gateSpot(1), e = ease(k), beat = 0.9 + 0.1 * Math.sin(tick * 0.09);
  ctx.save();
  // ลำแสงจากช่องประตูทาบพื้นมาทางน้อง
  const g = ctx.createLinearGradient(x, 0, x - 330, 0); g.addColorStop(0, `rgba(214,164,255,${0.6 * e * beat})`); g.addColorStop(1, 'rgba(170,110,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - R * s * 0.8, y - 2); ctx.lineTo(x + R * s * 0.8, y - 2); ctx.lineTo(x - 120, G + 20); ctx.lineTo(x - 340, G + 20); ctx.closePath(); ctx.fill();
  puff(ctx, VIO(), x, y + DY * 0.5 * s, 150 * s * (0.7 + 0.5 * e), 170 * s * (0.7 + 0.4 * e), 0.75 * e * beat); puff(ctx, PALE(), x, y + DY * 0.45 * s, 62 * s, 96 * s, 0.7 * e); puff(ctx, DEEP(), x - 30, y, 250, 34, 0.5 * e);
  ctx.restore(); fogFloor(ctx, x, G - 2, k, tick / 60);
}

export const GATE_ACT = {
  exit: 372, step: 24,
  load: async () => { await Promise.all([loadValley(), loadPost()]); bakeNight(); warmFog(); },
  drop() { if (night) night.width = night.height = 0; night = null; },
  dress(span) { span.noGate = true; },
  spot: () => gateSpot(1),
  door() { const { x, y, s } = gateSpot(1); return [x, y + DY * 0.55 * s]; },
  clip(ctx) { const { x, y, s } = gateSpot(1); doorPath(ctx, x, y, s, 1); ctx.clip(); },

  ground(ctx, { k, t }) {
    if (k <= 0) return; ctx.save();
    for (let i = 0; i < 9; i++) { const p = wrap(t * (0.7 + hash(i) * 0.5) + hash(i + 20), 1); puff(ctx, i % 2 ? DUST() : EARTH(), 40 + i * 112 + hash(i + 40) * 60, G - 2 - p * 20, 38 + p * 44, 12 + p * 18, 0.85 * k * Math.sin(p * Math.PI)); }
    ctx.globalAlpha = Math.min(1, k * 1.6);
    for (let i = 0; i < 24; i++) { const q = t * (5.2 + hash(i) * 3.4) + hash(i + 9), hop = Math.abs(Math.sin(q * Math.PI * 0.5)) * (7 + hash(i + 3) * 21) * k; stone(ctx, hash(i + 60) * 960 + Math.sin(t * 7 + i) * 2 * k, G + 1 + hash(i + 70) * 5 - hop, 2.6 + hash(i + 80) * 3.4, q, TONES[i % 3], 5); }
    ctx.restore();
  },

  draw(ctx, { fall, near, hit, open, tick }) {
    const { x, y, s } = gateSpot(1); ctx.save(); clock = tick / 60;
    if (near > 0) { const w = 60 + 200 * near; puff(ctx, SHADE(), x, G + 5, w, 10 + 11 * near, Math.min(1, 0.35 + near)); if (hit < 0) puff(ctx, SHADE(), x, G + 5, w * 0.8, 9 + 8 * near, Math.min(1, near * 1.4)); }      // เงาเตือนบนพื้น เข้มและกว้างขึ้นเรื่อย ๆ จนประตูตกถึง
    if (hit >= 0) cracks(ctx, x, 1 - (1 - clamp(hit / 0.16)) ** 2);
    if (fall < 1) {
      const top = coverExt(ctx).top, lift = fall * (y + 60 + top), wob = hit >= 0 ? Math.exp(-hit * 8) * Math.cos(hit * 27) * 0.085 : -0.05 * (1 - fall);      // ยืดตอนร่วง แบนตอนกระแทกแล้วเด้งคืน
      if (hit < 0) {      // เส้นลมเหนือประตู
        const g = ctx.createLinearGradient(0, y - lift - 560, 0, y - lift - 60); g.addColorStop(0, 'rgba(236,220,255,0)'); g.addColorStop(0.62, 'rgba(236,220,255,.42)'); g.addColorStop(1, 'rgba(236,220,255,0)'); ctx.fillStyle = g;
        for (let i = 0; i < 9; i++) { const px = x + (i - 4) * 41 + hash(i) * 14, w = 2 + hash(i + 5) * 3, base = y - lift - 60, up = 330 + hash(i + 8) * 170; ctx.beginPath(); ctx.moveTo(px, base - up); ctx.quadraticCurveTo(px + w, base - up * 0.4, px, base); ctx.quadraticCurveTo(px - w, base - up * 0.4, px, base - up); ctx.fill(); }
      }
      ctx.translate(x, y - lift); ctx.rotate(-0.045 * fall); ctx.scale(1 + wob * 0.7, 1 - wob); ctx.translate(-x, -y); drawGate(ctx, { x, y, s }, tick, { open, inside });
    }
    ctx.restore(); spill(ctx, open, tick);
  },

  front(ctx, { hit, gulp, plunge = -1, open = 0, tick }) {
    const { x, y, s } = gateSpot(1); ctx.save();
    if (hit >= 0 && hit < 1.8) {
      if (hit < 0.3) { const k = 1 - hit / 0.3; puff(ctx, PALE(), x, G - 6, 330 * (1.25 - k * 0.4), 74, 0.9 * k); }
      for (const c of CLOUDS) { const p = hit / c.life; if (p >= 1) continue; const go = 1 - Math.exp(-hit * c.slow), px = x + c.side * (c.from + c.far * go), size = c.size * (0.7 + 1.5 * go); puff(ctx, c.dark ? EARTH() : DUST(), px, G - 2 - c.up * go * 1.25, size * 1.35, size, (c.dark ? 0.62 : 0.86) * (1 - p) ** 1.3 * clamp(hit / 0.05)); }
      for (const q of STONES) {      // เศษหินกระเด็น ตกแล้วกลิ้งหยุด
        const T = (q.vy + Math.sqrt(q.vy ** 2 + 2 * 1150 * 12)) / 1150, u = Math.min(hit, T), roll = hit > T ? 1 - Math.exp(-(hit - T) * 5) : 0, py = G - 10 - q.vy * u + 575 * u * u; ctx.globalAlpha = 1 - ease((hit - 1.25) / 0.5);
        stone(ctx, x + q.x + q.vx * (u + roll * 0.12), py, q.s, q.spin * (u + roll * 0.2), TONES[q.tone], q.n);
      }
    }
    ctx.restore(); fogFloor(ctx, x, G + 5, open, tick / 60, true);
    if (gulp > 0 || plunge > 0) fogSwallow(ctx, x, y + DY * 0.5 * s, s, { k: gulp, hit: plunge, t: tick / 60 }, (paint) => { ctx.save(); doorPath(ctx, x, y, s, 1); ctx.clip(); paint(); ctx.restore(); });
  },

  veil: fogVeil,
  /** t = วินาทีตั้งแต่น้องกระโดดออกมาอีกฝั่ง */
  out(ctx, x, t) { fogOut(ctx, x, G - 4, t, true); },

  after(ctx, x, tick, t = 9) {
    if (!night || x < -260) return; clock = tick / 60; const s = 0.94, y = G - 4, w = GATE.w * s, h = GATE.h * s, r = R * s, dy = DY * s; ctx.save();
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); inside(ctx, R, DY); ctx.restore();
    ctx.drawImage(night, x - w / 2, y + (GATE.low - GATE.h) * s, w, h); const b = 0.85 + 0.15 * Math.sin(tick * 0.07);
    puff(ctx, VIO(), x, y + dy * 0.6, r * 2.3, r * 2.8, 0.62 * b); puff(ctx, PALE(), x, y + dy * 0.5, r * 0.9, r * 1.5, 0.5 * b); puff(ctx, VIO(), x + 20, y + 2, 190, 22, 0.5); ctx.restore(); fogOut(ctx, x, G - 4, t, false);
  },
};
