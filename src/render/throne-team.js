// src/render/throne-team.js
// ─────────────────────────────────────────────────────────────
// ภาพของลูกสมุนที่มาช่วยราชากล้วยในสนามบอสด่าน 5 (ผู้ใช้ 30 ธ.ค. 2026)
//   กองเชียร์บนกำแพงวัง (ของไกล ย้อมสีคืน อบเป็นเฟรมเล็กไว้ก่อน) · ลังตราราชากล้วย · ลูกสมุนโหนเถา
// ตัวลูกสมุน = ไฟล์นักวาดชุดเดิม (render/minions/banana.js) ทุกท่าใช้ขนาดเดียวกับที่บอสเรียกมาเกาะขา
// กติกา/จังหวะอยู่ที่ src/throne-team.js · อารมณ์ฉากอยู่ที่ src/throne-scene.js
// ─────────────────────────────────────────────────────────────
import { spriteStore } from './banana-kit.js';
import { boxPath, fill, lg, line, oval } from './banana-toon.js';
import { CASTLE } from './throne-art.js';
import { BANANA, drawBanana, loadBanana } from './minions/banana.js';
import { drawFishThief } from './fish-thief.js';
import { gangReady, loadGang } from './throne-gang.js';
import { slowly } from './soft-load.js';

const TAU = Math.PI * 2, INK = '#4A2408', sprite = spriteStore(3), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ── กองเชียร์ ──
/** ที่ยืนเทียบกลางบัลลังก์: ช่องระหว่างใบเสมากำแพง · ยอดหอซ้าย (หลังตัวบอสเว้นไว้ ไม่ให้รก) */
export const CROWD = [
  { x: 281, y: CASTLE.wall.y, flip: -1 }, { x: -170, y: CASTLE.left.y, flip: 1 }, { x: 228, y: CASTLE.wall.y, flip: -1 },
  { x: -255, y: -213, flip: 1 }, { x: 548, y: CASTLE.wall.y, flip: -1 },
];
/** ที่ของแก๊งตัวอ้วน (โผล่ขึ้นมาตั้งแต่เฟส 3) */
export const GANG_SEATS = [{ x: 172, y: CASTLE.wall.y, flip: 1, gang: true }, { x: 338, y: CASTLE.wall.y, flip: 1, gang: true }];
const FAN_S = 0.38, FAN_W = 58, FAN_H = 62, STEP = { idle: 10, hop: 12, dizzy: 8 }, LOOP = { idle: 1.6, hop: 1.2, dizzy: 1.6 };
let ready = false, baked = 0;
export function loadTeam() { loadGang(); return loadBanana().then(() => { ready = true; }); }
const GANG_FAN = { idle: 'tongue', hop: 'leap', dizzy: 'shock' };
function gangFan(state, i) {
  return sprite(`gang-${state}${i}`, FAN_W, FAN_H, (c, w, h) => {
    baked++; drawFishThief(c, w / 2, h - 5, { pose: GANG_FAN[state], t: i / STEP[state] * (state === 'idle' ? 37 : 34), s: FAN_S * 1.24, dir: -1 });
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(66,44,140,.16)'; c.fillRect(0, 0, w, h);
  });
}
/** ภาพนิ่งของท่าหนึ่งเฟรม ย้อมสีคืนไว้แล้ว — วาดจริงครั้งเดียว (ตัวเต็มมีชิ้นเปลือกหลายร้อยแถบ) */
function fan(state, i) {
  return sprite(`fan-${state}${i}`, FAN_W, FAN_H, (c, w, h) => {
    baked++; drawBanana(c, w / 2, h - 4, FAN_S, { state: state === 'idle' ? 'taunt' : state, st: i / STEP[state] * LOOP[state], t: i / STEP[state] * LOOP[state], shadow: false, bob: false });
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(66,44,140,.16)'; c.fillRect(0, 0, w, h);
  });
}
/** @param up 1 = ยืนเต็มตัวหลังกำแพง 0 = มุดหาย · lift = เด้งเชียร์ (px) */
export function drawFan(ctx, seat, X, Y, { state = 'idle', t = 0, up = 1, lift = 0, tilt = 0 }) {
  if (!ready || up <= 0.01 || (seat.gang && !gangReady())) return; const n = STEP[state], im = (seat.gang ? gangFan : fan)(state, Math.floor(t / LOOP[state] * n) % n), x = X + seat.x, y = Y + seat.y + 1 + (1 - up) * 46 - lift;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 40, y - 90, 80, Math.max(0, Y + seat.y + 9 - (y - 90))); ctx.clip();      // ใต้แนวกำแพง = ถูกบัง
  ctx.translate(x, y); if (tilt) ctx.rotate(tilt); ctx.scale(seat.flip, 1); ctx.drawImage(im, -FAN_W / 2, 4 - FAN_H, FAN_W, FAN_H); ctx.restore();
}
/** อบล่วงหน้าทีละเฟรม ไม่ให้สะดุดตอนเปลี่ยนท่า · คืน true เมื่อครบ */
const JOBS = [fan, gangFan].flatMap((f) => Object.entries(STEP).flatMap(([s, n]) => Array.from({ length: n }, (_, i) => [f, s, i]))); let job = 0;
export function warmFans(all = false) { if (!ready) return false; do { if (job >= JOBS.length) return true; const [f, ...a] = JOBS[job]; if (f === gangFan && !gangReady()) return false; job++; f(...a); } while (all); return false; }

/** โหลดแล้วทยอยอบกองเชียร์ให้ครบก่อนเข้าลานบัลลังก์ (stage-journey.js) */
export async function readyTeam() { await loadTeam(); await loadGang(); await slowly(warmFans); crateArt(); }

// ── เส้นเตือนของลานบัลลังก์ ──
const LANE = { low: ['120,226,255', '#E6FBFF'], mid: ['255,120,190', '#FFF0F8'] };
/** เส้นเตือนชุดเดียวกับแล็บบอส (ฟ้า = กระโดด · ชมพู = หมอบ) แต่มีแถบเรืองรองข้างใต้ ให้เด่นบนฉากกลางคืน · ช่องเรียงเหมือน drawStumpLane */
export function drawNightLane(ctx, x0, x1, y, a, t, lane = 'low') {
  const [tint, core] = LANE[lane] || LANE.low, k = Math.max(0, Math.min(1, a)), l = Math.min(x0, x1), w = Math.abs(x0 - x1), pulse = 0.85 + 0.15 * Math.sin(t * 14); ctx.save();
  const band = ctx.createLinearGradient(0, y - 15, 0, y + 15); band.addColorStop(0, `rgba(${tint},0)`); band.addColorStop(0.5, `rgba(${tint},${0.5 * k * pulse})`); band.addColorStop(1, `rgba(${tint},0)`); ctx.fillStyle = band; ctx.fillRect(l, y - 15, w, 30);
  ctx.lineCap = 'round'; ctx.setLineDash([3, 13]); ctx.lineDashOffset = t * 90; for (const [lw, col, al] of [[8, `rgb(${tint})`, 0.8], [3.6, core, 0.95]]) { ctx.lineWidth = lw; ctx.strokeStyle = col; ctx.globalAlpha = al * k; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke(); } ctx.restore();
}

// ── ลังตราราชากล้วย ──
export const CRATE = 50;
const crateArt = () => sprite('crate', 60, 60, (c) => {
  c.scale(0.5, 0.5); c.translate(60, 60); const box = boxPath(-50, -50, 100, 100, 11);
  c.fillStyle = lg(c, -50, -50, 50, 50, '#F4A24A', '#DA7C2C', '#B45A1E'); c.fill(box); c.save(); c.clip(box);
  for (const [y, k] of [[-50, 0.5], [-16.5, 0], [17, 0.2]]) { c.fillStyle = `rgba(255,214,140,${0.34 + k * 0.3})`; c.fillRect(-50, y, 100, 5); c.fillStyle = 'rgba(96,38,10,.5)'; c.fillRect(-50, y + 30, 100, 3.6); }
  line(c, 'M-34 -34 C -18 -30 -6 -38 12 -33', 'rgba(120,52,16,.45)', 2.6); line(c, 'M-10 32 C 6 28 18 36 36 31', 'rgba(120,52,16,.45)', 2.6); c.restore();
  c.fillStyle = lg(c, 0, -26, 0, 26, '#7A45B4', '#4C2486'); c.strokeStyle = INK; c.lineWidth = 4; const seal = boxPath(-27, -25, 54, 50, 13); c.fill(seal); c.stroke(seal); line(c, 'M-18 -18 C -8 -21 6 -21 16 -18', 'rgba(232,204,255,.75)', 3);
  c.save(); c.rotate(-0.18); c.fillStyle = lg(c, 0, -14, 0, 16, '#FFF08E', '#FFC52E', '#E8921A'); c.strokeStyle = INK; c.lineWidth = 3.2; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-17, -7); c.quadraticCurveTo(-10, 9, 14, -9); c.quadraticCurveTo(20, -11, 19, -4); c.quadraticCurveTo(8, 19, -12, 11); c.quadraticCurveTo(-21, 6, -21, -5); c.quadraticCurveTo(-20, -9, -17, -7); c.closePath(); c.fill(); c.stroke(); c.restore();
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { c.save(); c.scale(sx, sy); c.beginPath(); c.moveTo(50, 22); c.lineTo(50, 39); c.quadraticCurveTo(50, 50, 39, 50); c.lineTo(22, 50); c.closePath(); c.fillStyle = sy < 0 ? '#9A66CE' : '#6E3FA8'; c.strokeStyle = INK; c.lineWidth = 3.4; c.fill(); c.stroke(); oval(c, 41, 41, 3.6, 3.6, 0, '#FFE08A'); c.restore(); }
  c.strokeStyle = INK; c.lineWidth = 5; c.stroke(box); fill(c, boxPath(-40, -45.5, 50, 4.4, 2), 'rgba(255,246,214,.8)');
}, 4);
/** กล่องกลิ้งทีละมุม: เดินระยะ roll → [ความสูงจุดกลาง, มุม, เลื่อนจากจังหวะเฉลี่ย] */
export function tumble(roll) { const q = roll / CRATE, n = Math.floor(q), a = (q - n) * Math.PI / 2, r = CRATE * Math.SQRT1_2; return { h: r * Math.sin(Math.PI / 4 + a), rot: -(n * Math.PI / 2 + a), dx: (0.5 - Math.SQRT1_2 * Math.cos(Math.PI / 4 + a) - (q - n)) * CRATE }; }
export function drawCrate(ctx, x, ground, roll) {
  const { h, rot, dx } = tumble(roll); ctx.save(); ctx.fillStyle = 'rgba(40,14,44,.3)'; ctx.beginPath(); ctx.ellipse(x, ground + 3, 31, 5, 0, 0, TAU); ctx.fill(); ctx.translate(x - dx, ground - h); ctx.rotate(rot); ctx.drawImage(crateArt(), -30, -30, 60, 60); ctx.restore();
}
/** ป้ายเตือนว่ามีของมาจากขอบขวา (วุ้นชมพู ! ชุดเดียวกับป้ายเตือนข้างหลัง แค่กลับด้าน) */
export function drawAhead(ctx, x, y, k, t) {
  const s = 1 + 0.08 * Math.sin(t * 16); ctx.save(); ctx.globalAlpha = Math.min(1, k * 5, (1 - k) * 6); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.moveTo(12, -8); ctx.lineTo(24, 0); ctx.lineTo(12, 8); const g = ctx.createLinearGradient(0, -15, 0, 15); g.addColorStop(0, '#FFC2DA'); g.addColorStop(1, '#F2679B'); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(-2.4, -9, 4.8, 11, 2.4); ctx.fill(); ctx.beginPath(); ctx.arc(0, 7, 2.6, 0, TAU); ctx.fill(); ctx.restore();
}

/** เถาวัลย์เส้นที่โหน: เส้นหนาขอบเข้ม โค้งตามแรงเหวี่ยง ปลายม้วนงอ มีใบสลับข้าง */
function drawVine(c, x0, y0, x1, y1, v, tail, f) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, bow = clamp(v * 900, -26, 26) + 3 * Math.sin(f * 0.04);
  const at = (t) => { const b = Math.sin(t * Math.PI) * bow; return [x0 + ux * L * t + nx * b, y0 + uy * L * t + ny * b]; };
  const curl = clamp(-v * 700, -14, 14) + 5;
  const line = (d = 0) => {
    c.beginPath(); c.moveTo(x0 + d, y0); for (let i = 1; i <= 20; i++) { const [x, y] = at(i / 20); c.lineTo(x + d, y); }
    c.bezierCurveTo(x1 + ux * tail * 0.5 + d, y1 + uy * tail * 0.5, x1 + ux * tail + curl + d, y1 + uy * tail, x1 + ux * tail * 0.92 + curl + 10 + d, y1 + uy * tail * 0.72);
  };
  c.lineCap = c.lineJoin = 'round';
  for (const [w, col, d] of [[10, '#1F5B35', 0], [6.6, '#4C9A3E', 0], [2, '#B4E070', -1.4]]) { c.lineWidth = w; c.strokeStyle = col; line(d); c.stroke(); }
  for (let i = 0; i < 9; i++) {
    const t = 0.16 + i * 0.09, [x, y] = at(t), s = i % 2 ? 1 : -1, r = Math.atan2(uy, ux) - s * (0.95 + 0.12 * Math.sin(f * 0.06 + i * 1.7)), z = 12 + (i * 5) % 4;
    c.save(); c.translate(x + nx * s * -2, y); c.rotate(r); c.lineWidth = 2; c.strokeStyle = '#1F5B35'; c.fillStyle = i % 3 ? '#6CBF4B' : '#8FD45A';
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(z * 0.5, -z * 0.75, z * 1.3, -z * 0.6, z * 1.75, 0); c.bezierCurveTo(z * 1.3, z * 0.6, z * 0.5, z * 0.75, 0, 0); c.fill(); c.stroke();
    c.lineWidth = 1.2; c.strokeStyle = 'rgba(224,250,170,.85)'; c.beginPath(); c.moveTo(z * 0.25, 0); c.lineTo(z * 1.35, 0); c.stroke(); c.restore();
  }
}
// ── ลูกสมุนโหนเถา ──
/** (x, y) = มือที่จับเถา · a = มุมเถา v = ความเร็วเชิงมุม · s = ขนาดเดียวกับลูกสมุนตัวอื่นในสนาม · face = หันหาน้องเสมอ */
export function drawVineMinion(ctx, x, y, a, v, s, tick, happy, face = -1) {
  const L = 380; drawVine(ctx, x + Math.sin(a) * -L, y - Math.cos(a) * L, x, y, v * 0.5, 26, tick);
  ctx.save(); ctx.translate(x, y); ctx.rotate(-a + v * 7); drawBanana(ctx, 0, BANANA.H * s - 5, s, { state: 'tpose', facing: face, shadow: false, t: tick / 60, arm: Math.max(-1, Math.min(1, v * 40)), tongue: happy }); ctx.restore();
}
export { drawBanana };
/** วาดทุกชิ้นเก็บไว้ก่อนเริ่มสู้ */
export function warmTeam() { loadTeam(); crateArt(); }
