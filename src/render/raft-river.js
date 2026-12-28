/**
 * แม่น้ำกว้างหน้าจอของมินิเกมแพกล้วย (ด่าน 3) — ผืนน้ำแทนพื้นวิ่ง ต่อกับแม่น้ำของฉากหลังเป็นผืนเดียว
 * ทุกอย่างเลื่อนด้วย s (ระยะที่แพล่องไป) กับ t (เฟรม) · rush 0..1 = กระแสแรงแค่ไหน
 */
import { GROUND_Y, VIEW } from '../config.js';
import { TAU, hash, spriteStore } from './banana-kit.js';
import { drawRiverGround } from './river.js';
import { drawPiece } from './river-art.js';
import { drawFoam, drawLip, RIVER_STEPS } from './river-toon.js';

const { W, H } = VIEW, G = GROUND_Y, TOP = G - 9, P = 1200;
const wrap = (v, m) => { const r = v % m; return r < 0 ? r + m : r; };
const sprite = spriteStore(2), EARTH = ['#B37233', '#8F5827'];

/** ลายน้ำหนึ่งช่วง ต่อซ้าย-ขวากันได้: ริ้วยาวโค้งนุ่มสองโทน ใกล้ = ใหญ่และห่าง */
const strokes = (c, seed, n, y0, y1, cols, k) => {
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const v = hash(i * 3.7 + seed), y = y0 + (y1 - y0) * v, near = 0.45 + 0.9 * v, x = hash(i * 7.1 + seed) * P, L = (60 + hash(i * 5.3 + seed) * 120) * near * k;
    c.fillStyle = cols[i % cols.length];
    for (const o of [0, -P, P]) { const a = x + o, h = (2.2 + hash(i * 9.1) * 2.6) * near; c.beginPath(); c.moveTo(a, y); c.bezierCurveTo(a + L * 0.3, y - h * 2.1, a + L * 0.62, y + h * 0.9, a + L, y - h * 0.4); c.bezierCurveTo(a + L * 0.64, y + h * 2.2, a + L * 0.3, y - h * 0.3, a, y); c.fill(); }
  }
};
const DEEP = () => sprite('deep', P, H - TOP, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(70,196,210,0)'); g.addColorStop(0.16, 'rgba(66,196,208,.42)'); g.addColorStop(0.34, 'rgba(54,192,204,.94)'); g.addColorStop(0.42, '#33BCC9'); g.addColorStop(0.7, '#1CA3B6'); g.addColorStop(1, '#128AA2'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  strokes(c, 3, 26, 16, h - 6, ['rgba(10,120,146,.3)', 'rgba(16,140,160,.28)'], 1.5); strokes(c, 11, 30, 12, h - 8, ['rgba(140,238,236,.42)', 'rgba(110,228,230,.36)'], 1.1);
});
const FOAMY = () => sprite('foamy', P, H - TOP, (c, w, h) => strokes(c, 23, 30, 14, h - 4, ['rgba(255,255,255,.72)', 'rgba(222,252,250,.6)', 'rgba(255,255,255,.5)'], 0.7));
const RAFT_W = 196, RAFT_S = RIVER_STEPS.riverRaft;
const RAFT = () => sprite('raft', RAFT_W + 12, 64, (c) => { c.translate(6, 0); c.scale(RAFT_S.s, RAFT_S.s); RAFT_S.paint(c, RAFT_W / RAFT_S.s); }, 4);
export const RAFT_DECK = RAFT_S.y * RAFT_S.s, RAFT_LINE = 34;   // RAFT_LINE = ผิวน้ำต่ำกว่าพื้นแพกี่ px

/** ของในน้ำที่ลอยผ่าน (ภาพเดียวกับฉากหลัง): [ระยะ, ชิ้น, y, ขนาด, กลับด้าน] · y มากกว่า 390 = เลนหน้าแพ */
const PASS = [
  [420, 'rocks', 337, 1.1], [700, 'lily0', 398, 1.2], [1640, 'rapid', 338, 1.16], [1900, 'bridge', 340, 1.2], [2180, 'lily2', 404, 1.3, true], [3050, 'rock', 336, 1.2, true], [3320, 'rapid', 339, 1.24, true], [3560, 'reeds', 340, 1.1],
  [4560, 'rocks', 338, 1.16, true], [4800, 'bridge', 341, 1.2, true], [5080, 'lily0', 402, 1.2], [5330, 'reeds', 339, 1.12],
];
const shoreline = (c, x, side) => { c.lineTo(x, G + 6); c.bezierCurveTo(x + side * 2, G + 46, x + side * 14, G + 70, x + side * 30, H + 2); };

/** @param L,R ขอบตลิ่งซ้าย/ขวาบนจอ · cam = กล้องของลายพื้น · พื้นดินสองฝั่งวาดโดยเกม เว้นช่วง RaftRun.open ไว้ */
export function drawWideRiver(c, L, R, s, t, rush, cam) {
  if (L > W + 40 || R < -60) return;
  // เนื้อดินใต้ปากตลิ่งที่ลาดลงน้ำ (พื้นดินของเกมหยุดตรงขอบบนพอดี)
  for (const [x, side] of [[L, 1], [R, -1]]) if (x > -60 && x < W + 60) { c.save(); c.beginPath(); c.moveTo(x - side * 3, G + 12); shoreline(c, x, side); c.lineTo(x - side * 3, H + 2); c.closePath(); c.clip(); drawRiverGround(c, x - 36, x + 36, cam); c.restore(); }
  const shape = () => { c.beginPath(); c.moveTo(L, TOP); shoreline(c, L, 1); c.lineTo(R - 30, H + 2); c.bezierCurveTo(R - 14, G + 70, R - 2, G + 46, R, G + 6); c.lineTo(R, TOP); c.closePath(); };
  c.save(); shape(); c.clip();
  const tile = (im, x0, a = 1, dy = 0) => { c.globalAlpha = a; for (let x = -wrap(x0, P); x < W; x += P) c.drawImage(im, x, TOP + dy, P + 0.5, H - TOP); c.globalAlpha = 1; };
  tile(DEEP(), s); tile(FOAMY(), s * 1.04 + t * (0.5 + 1.5 * rush), 0.55 + 0.4 * rush, 1.4 * Math.sin(t * 0.05));
  // ประกายแดดบนผิวน้ำ
  c.fillStyle = '#FFFFFF';
  for (let i = 0; i < 20; i++) { const v = hash(i * 2.9), x = wrap(hash(i * 5.7) * (W + 80) - s * (0.9 + 0.2 * v) - t * (0.6 + rush), W + 80) - 40, a = Math.max(0, Math.sin(t * (0.05 + 0.04 * hash(i)) + i * 2.1)) ** 2; if (a < 0.05) continue; c.globalAlpha = a * 0.85; c.beginPath(); c.ellipse(x, G + 6 + v * 84, 5 + 9 * v, 0.9 + 1.1 * v, 0, 0, TAU); c.fill(); }
  c.globalAlpha = 1; c.restore();
  // ริมตลิ่ง: ขอบดิน ฟองเกาะ หญ้าห้อย
  c.save(); c.strokeStyle = '#6B3D18'; c.lineWidth = 2.6; c.lineCap = 'round';
  for (const [x, side] of [[L, 1], [R, -1]]) if (x > -60 && x < W + 60) { c.beginPath(); c.moveTo(x, G + 4); shoreline(c, x, side); c.stroke(); drawFoam(c, x + side * 17, G + 31, 0.62 * (1 + 0.05 * Math.sin(t * 0.13))); drawLip(c, x, side); }
  c.restore();
}
/** iPad: แม่น้ำต่อลงไปใต้ขอบล่างของฉาก ขอบตลิ่งคม (ทับแถบเบลอของ fillCoverExt) */
export function drawRiverDeep(c, L, R, s, deep) {
  if (deep <= 0 || L > W + 40 || R < 0) return;
  const y0 = H - 0.5, a = L + 30, b = R - 30, wob = (x, side) => { c.bezierCurveTo(x + side * 9, H + deep * 0.3, x + side * 5, H + deep * 0.65, x + side * 13, H + deep + 2); };
  c.save(); c.beginPath(); c.rect(0, y0, W, deep + 2); c.clip();
  // ดินชิดตลิ่ง: กลบสีน้ำที่เบลอเข้ามา แล้วจางหาสีดินของแถบเดิม
  for (const [x, side] of [[a, -1], [b, 1]]) if (x > -80 && x < W + 80) {
    const v = c.createLinearGradient(0, y0, 0, H + deep); v.addColorStop(0, EARTH[0]); v.addColorStop(1, EARTH[1]);
    for (let i = 0; i < 9; i++) { c.globalAlpha = i ? 1 - i / 9 : 1; c.fillStyle = v; const x0 = i ? x + side * (44 + i * 12) : x - side * 20, w = i ? 12.5 : 76; c.fillRect(side > 0 ? x0 : x0 - w, y0, w, deep + 2); }
  }
  c.globalAlpha = 1; c.beginPath(); c.moveTo(a, y0); wob(a, 1); c.lineTo(b - 13, H + deep + 2); c.bezierCurveTo(b - 5, H + deep * 0.65, b - 9, H + deep * 0.3, b, y0); c.closePath();
  const g = c.createLinearGradient(0, y0, 0, H + deep); g.addColorStop(0, '#128AA2'); g.addColorStop(0.5, '#0E7690'); g.addColorStop(1, '#0B6480'); c.fillStyle = g; c.fill();
  c.save(); c.clip(); c.fillStyle = 'rgba(120,224,228,.16)';
  for (let i = 0; i < 9; i++) { const v = hash(i * 4.1), x = wrap(hash(i * 6.7) * (W + 300) - s * (1.04 + v * 0.12), W + 300) - 150, y = H + deep * (0.12 + 0.76 * v), l = 70 + 90 * hash(i * 2.3); c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y - 7, x + l * 0.62, y + 4, x + l, y - 1); c.bezierCurveTo(x + l * 0.64, y + 8, x + l * 0.3, y, x, y); c.fill(); }
  c.restore(); c.strokeStyle = '#6B3D18'; c.lineWidth = 2.6;
  if (a > -40) { c.beginPath(); c.moveTo(a, y0 - 1); wob(a, 1); c.stroke(); } if (b < W + 40) { c.beginPath(); c.moveTo(b, y0 - 1); wob(b, -1); c.stroke(); }
  c.restore();
}
/** ของที่ลอยผ่าน · front = เลนหน้าแพ */
export function drawPassing(c, s, t, L, R, front) {
  for (const [at, key, y, k, flip] of PASS) {
    if (front !== (y > 390)) continue; const x = 220 + (at - s) * (front ? 1.12 : 0.97) + (front ? 0.12 : -0.03) * 0; if (x < -220 || x > W + 220) continue;
    const lily = key.startsWith('lily'), dy = lily ? 1.5 * Math.sin(t * 0.05 + at) : 0; drawPiece(c, 'isles', key, x, y + dy, k, !!flip);
    if (!lily) wake(c, x, y + 1, 58 * k, t, at);
  }
}
/** ฟองขาวแตกรอบของที่ปักอยู่ในน้ำ ไหลไปทางซ้ายตามกระแส */
export function wake(c, x, y, w, t, seed = 0, power = 1) {
  c.save(); c.fillStyle = '#FFFFFF';
  for (let i = 0; i < 9 * power + w / 9; i++) { const p = wrap(t * 0.016 + hash(i * 3.3 + seed), 1), u = hash(i * 7.7 + seed) * 2 - 1; c.globalAlpha = 0.9 * Math.sin(Math.PI * p); c.beginPath(); c.ellipse(x + u * w * 0.86 - p * 16, y + 2 - Math.sin(Math.PI * p) * (3 + hash(i) * 6 * power), 2 + 3.4 * p, 1.4 + 1.8 * p, 0, 0, TAU); c.fill(); }
  c.restore();
}
/** แพ: (x, y) = กลางพื้นแพ · rot = เอียง · push 0..1 = แรงคลื่นหัวแพ */
export function drawRaft(c, x, y, rot, t, push) {
  const im = RAFT(), line = y + RAFT_LINE;
  c.save(); c.fillStyle = 'rgba(6,84,104,.28)'; c.beginPath(); c.ellipse(x, line + 6, 108, 9, 0, 0, TAU); c.fill();
  c.translate(x, y); c.rotate(rot); c.drawImage(im, -im.lw / 2, -RAFT_DECK, im.lw, im.lh); c.restore();
  // น้ำหุ้มท้องแพ ริ้วแยกจากหัวแพไปท้าย
  c.save(); c.lineCap = 'round'; const wave = (o, i) => line + o + 1.7 * Math.sin(i * 1.7 - t * 0.16) + rot * (i - 4) * 22;
  c.beginPath(); c.moveTo(x - 112, wave(1, 0)); for (let i = 1; i <= 8; i++) c.quadraticCurveTo(x - 112 + (i - 0.5) * 28, wave(5, i - 0.5), x - 112 + i * 28, wave(0, i)); c.lineTo(x + 104, line + 12); c.quadraticCurveTo(x, line + 17, x - 104, line + 12); c.closePath(); c.fillStyle = '#2DB9C6'; c.fill();
  c.strokeStyle = '#FFFFFF'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 112, wave(1, 0)); for (let i = 1; i <= 8; i++) c.quadraticCurveTo(x - 112 + (i - 0.5) * 28, wave(5, i - 0.5), x - 112 + i * 28, wave(0, i)); c.stroke();
  for (let i = 0; i < 5; i++) { const q = wrap(t * 0.02 * (0.6 + push) + i / 5, 1); c.globalAlpha = Math.sin(Math.PI * q) * (0.35 + 0.55 * push); c.lineWidth = 2; const a = x - 96 - q * 130, b = line + 6 + (i % 3) * 7; c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(a - 16, b - 3, a - 34, b + 1); c.stroke(); }
  c.restore(); wake(c, x + 104, line + 3, 12, t, 5, 0.7 + push);
}
