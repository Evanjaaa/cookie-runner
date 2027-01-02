/**
 * แม่น้ำกว้างหน้าจอของมินิเกมแพกล้วย (ด่าน 3) — ผืนน้ำแทนพื้นวิ่ง ต่อกับแม่น้ำของฉากหลังเป็นผืนเดียว
 * ทุกอย่างเลื่อนด้วย s (ระยะที่แพล่องไป) กับ t (เฟรม) · rush 0..1 = กระแสแรงแค่ไหน
 */
import { GROUND_Y, VIEW } from '../config.js';
import { hash, spriteStore } from './banana-kit.js';
import { drawPiece, pic } from './river-art.js';
import { RIVER_STEPS } from './river-toon.js';
import { drawChannel, drawChannelDeep, drown, foamLine, inWater, mirror, nearBank, shoreAgain, spray, wash, waterShade } from './river-water.js';
import { VW } from './lens.js';
import { drawDeepSoil } from './weekly-ground.js';

const { W } = VIEW, G = GROUND_Y;
const wrap = (v, m) => { const r = v % m; return r < 0 ? r + m : r; };
const sprite = spriteStore(2);

const RAFT_W = 196, RAFT_S = RIVER_STEPS.riverRaft;
const RAFT = () => sprite('raft', RAFT_W + 12, 64, (c) => { c.translate(6, 0); c.scale(RAFT_S.s, RAFT_S.s); RAFT_S.paint(c, RAFT_W / RAFT_S.s); }, 4);
export const RAFT_DECK = RAFT_S.y * RAFT_S.s, RAFT_LINE = 34;   // RAFT_LINE = ผิวน้ำต่ำกว่าพื้นแพกี่ px

/** ของในน้ำที่ลอยผ่าน (ภาพเดียวกับฉากหลัง): [ระยะ, ชิ้น, y, ขนาด, กลับด้าน] · y มากกว่า 390 = เลนหน้าแพ */
const PASS = [
  [420, 'rocks', 337, 1.1], [700, 'lily0', 398, 1.2], [1640, 'rapid', 338, 1.16], [1900, 'bridge', 340, 1.2], [2180, 'lily2', 404, 1.3, true], [3050, 'rock', 336, 1.2, true], [3320, 'rapid', 339, 1.24, true], [3560, 'reeds', 340, 1.1],
  [4560, 'rocks', 338, 1.16, true], [4800, 'bridge', 341, 1.2, true], [5080, 'lily0', 402, 1.2], [5330, 'reeds', 339, 1.12],
];
/** @param L,R ขอบตลิ่งซ้าย/ขวาบนจอ · พื้นดินสองฝั่งวาดโดยเกม เว้นช่วง RaftRun.open ไว้ · น้ำกับตลิ่ง = ช่องเดียวกับหลุมน้ำของด่าน */
export function drawWideRiver(c, L, R, s, t, rush) { drawChannel(c, L, R, s, t, rush); for (const x of [L - 12, R + 12]) if (x > -20 && x < VW + 20) { const im = POST(); c.drawImage(im, x - im.lw / 2, G - 23, im.lw, im.lh); } }
/** หลักผูกแพริมท่า: ท่อนไม้เตี้ย ๆ ปักในพงหญ้า มีเชือกพันสองรอบ (โคนจางลงหญ้า) */
export const POST_TIE = { x: -12, y: -7 };
const POST = () => sprite('post', 18, 36, (c) => {
  const wood = c.createLinearGradient(3, 0, 15, 0); for (const [k, v] of [[0, '#B87A45'], [0.3, '#DDA468'], [0.62, '#B4743E'], [1, '#7E4A26']]) wood.addColorStop(k, v);
  c.fillStyle = wood; c.beginPath(); c.moveTo(3.6, 4.5); c.lineTo(3, 36); c.lineTo(15, 36); c.lineTo(14.4, 4.5); c.closePath(); c.fill();
  c.lineWidth = 0.6; c.strokeStyle = 'rgba(94,52,24,.4)'; for (const x of [6, 9.4, 12]) { c.beginPath(); c.moveTo(x, 6); c.bezierCurveTo(x - 0.8, 14, x + 0.9, 22, x - 0.2, 36); c.stroke(); }
  const top = c.createRadialGradient(8, 3.6, 0.5, 9, 4.4, 6); top.addColorStop(0, '#FBE0AE'); top.addColorStop(1, '#DDAA6C'); c.fillStyle = top; c.beginPath(); c.ellipse(9, 4.4, 5.5, 2.5, 0, 0, Math.PI * 2); c.fill(); c.strokeStyle = 'rgba(150,92,44,.55)'; for (const k of [0.36, 0.7]) { c.beginPath(); c.ellipse(9, 4.4, 5.5 * k, 2.5 * k, 0, 0, Math.PI * 2); c.stroke(); }
  for (const y of [13, 16.6]) { const g = c.createLinearGradient(2, 0, 16, 0); g.addColorStop(0, '#D9B374'); g.addColorStop(0.35, '#F7E0AC'); g.addColorStop(1, '#A87C44'); for (const [w, col] of [[4.2, 'rgba(92,54,24,.5)'], [3.2, g]]) { c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.beginPath(); c.moveTo(3, y - 0.8); c.quadraticCurveTo(9, y + 2, 15, y - 0.8); c.stroke(); } }
  c.globalCompositeOperation = 'destination-out'; const f = c.createLinearGradient(0, 25, 0, 34); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, '#000'); c.fillStyle = f; c.fillRect(0, 25, 18, 11);
}, 4);
/** iPad: แม่น้ำต่อลงไปใต้ขอบล่างของฉาก · cam = กล้องของลายพื้น */
export const drawRiverDeep = (c, L, R, s, t, rush, deep, cam) => { if (R > -80 && L < VW + 80) drawDeepSoil(c, [[pic('deepsoil'), 1]], cam, deep, [[-40, VW + 40]], (y) => drawChannelDeep(c, L, R, s, t, rush, deep, y)); };
/** ของที่ลอยผ่าน · front = เลนหน้าแพ */
export function drawPassing(c, s, t, L, R, front) {
  for (const [at, key, y, k, flip] of PASS) {
    if (front !== (y > 390)) continue; const x = 220 + (at - s) * (front ? 1.12 : 0.97) + (front ? 0.12 : -0.03) * 0; if (x < -220 || x > W + 220) continue;
    const lily = key.startsWith('lily'), dy = lily ? 1.5 * Math.sin(t * 0.05 + at) : 0; drawPiece(c, 'isles', key, x, y + dy, k, !!flip);
    if (!lily) wake(c, x, y + 1, 58 * k, t, at);
  }
}
/** น้ำแตกรอบของที่ปักอยู่ในน้ำ (w = ครึ่งความกว้าง) */
export const wake = (c, x, y, w, t, seed = 0, power = 1) => wash(c, x, y, w, t, seed, power);
/** แพ: (x, y) = กลางพื้นแพ · rot = เอียง · push 0..1 = แรงคลื่นหัวแพ */
export function drawRaft(c, x, y, rot, t, push) {
  const im = RAFT(), line = y + RAFT_LINE, wave = (i) => line + 0.5 + 1.3 * Math.sin(i * 1.7 - t * 0.12) + rot * (i - 4) * 7;      // ผิวน้ำแทบไม่เอียงตาม: ขอบแพข้างหนึ่งจม อีกข้างยกพ้นน้ำ
  waterShade(c, x, line + 4, 214, 24, t, 0.6);
  c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(im, -im.lw / 2, -RAFT_DECK, im.lw, im.lh); c.restore();
  // ท้องแพจมอยู่ใต้ผิวน้ำ เห็นเงาสะท้อนลาง ๆ
  const sunk = (low) => () => { c.beginPath(); c.moveTo(x - 114, line + low); for (let i = 0; i <= 8; i++) c.lineTo(x - 114 + i * 28.5, wave(i)); c.lineTo(x + 114, line + low); c.closePath(); }, dock = nearBank(x - 130, x + 130), low = (dock ? 36 : 20) + Math.max(0, Math.abs(rot) - 0.12) * 110;      // เอียงมาก ขอบแพจมลึก น้ำต้องคลุมถึง
  c.save(); if (!dock) inWater(c); drown(c, sunk(low), x - 114, x + 114, line - 4, line + low, dock ? 0.97 : 0.92);
  mirror(c, im, x - im.lw / 2, line + 2, im.lw, (RAFT_DECK + RAFT_LINE) * (im.width / im.lw), 30, im.lw / im.width, t, 0.38);
  if (dock) { c.save(); sunk(low)(); c.clip(); shoreAgain(c); c.restore(); inWater(c); }
  // ฟองหุ้มขอบแพ ริ้วแยกจากท้ายแพไหลไปตามน้ำ แล้วคลื่นแตกที่หัวแพ
  foamLine(c, x, line + 2, 222, t * (1 + push), 2, 0.95, 1 + push);
  for (let i = 0; i < 7; i++) { const q = wrap(t * 0.0085 * (1 + push) + i / 7, 1); spray(c, 'lace' + (i & 3), x - 92 - q * 170, line + 5 + (i % 3) * 7 * (0.4 + q), 54 + 46 * q, 7 + 3 * q, Math.sin(Math.PI * q) * (0.3 + 0.5 * push)); }
  for (let i = 0; i < 8; i++) { const q = wrap(t * 0.02 + i / 8, 1), r = hash(i * 3.1), z = (8 + 11 * push) * (0.7 + 0.6 * r); spray(c, 'clump' + (i & 3), x + 98 + 16 * r - 10 * q, line + 2 + 4 * r - Math.sin(Math.PI * q) * (2 + 6 * push), z * 1.7, z, Math.sin(Math.PI * q) * (0.4 + 0.5 * push), i % 2 ? 0.3 : -0.2); }
  c.restore();
}
