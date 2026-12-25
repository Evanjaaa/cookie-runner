// src/town/picnic/scene.js
// ─────────────────────────────────────────────────────────────
// ฉากลานปิกนิกใต้ต้นราชพฤกษ์ (ผู้ใช้ 24 ธ.ค. 2026) — เรียงชิ้นภาพเป็นชั้น · ที่นั่งโยก (ชิงช้า/เก้าอี้ไข่) · แสงโคมตามสีของแต่ละดวง
//   ภาพล้วน ไม่มีระบบสั่งอาหาร (ตัวคุมอยู่ index.js) — แผนที่เรือกับแผนที่โลกเรียกไฟล์นี้ได้โดยไม่ลากระบบเกมไปด้วย
//   t = เฟรมของเมือง (60/วิ) · ms = เวลาห้อง (หุ่น)
// ─────────────────────────────────────────────────────────────
import { GY, PICNIC_DX } from '../layout.js';
import { zoneDraw } from '../zone-shift.js';
import { bake, scaleOf } from './bake.js';
import { X0, X1, TREES, SWING, EGG, STALL, LANTERNS, TABLE } from './spots.js';
import { wind, drawTree, drawPetals, treeParts, tuftParts, petalParts, TZ } from './trees.js';
import { SOIL, drawSoil, drawLawn, drawTreeFeet, drawPropsBack, drawTables, drawVases, drawLanterns, eachLamp, drawSwing, drawEgg, drawEggFront, rock, landAt, LAMP, LAMP_H, _art } from './props.js';
import { drawStall, wx, wy } from './stall.js';
import { botParts } from './bot-art.js';

const inside = (camX, vw, x0, x1) => x1 > camX && x0 < camX + vw;
const TREE_R = [262, 176, 448];   // พุ่มกว้างสุดจากกลางโคน
let K = 0;                        // จุดจอต่อหน่วยล่าสุดของเมือง (แผนที่ย่อใช้ภาพชุดเดียวกัน ไม่อบใหม่)
function trees(c, camX, vw, t, part) {
  TREES.forEach(({ x }, i) => { if (!inside(camX, vw, x - TREE_R[i], x + TREE_R[i])) return; c.save(); c.translate(x, GY - 6); drawTree(c, i, x, t, part); c.restore(); });
}

// ── ที่นั่งโยก: ชิงช้าไม้ / เก้าอี้ไข่ห้อยจากกิ่งต้นที่สาม ─────────────────────
const HANG = { picSwing: { s: SWING, kind: 'swing', draw: drawSwing }, picEgg: { s: EGG, kind: 'egg', draw: drawEgg } };
const amp = { picSwing: 0, picEgg: 0 };
/** มีคนนั่ง = ค่อย ๆ แกว่งแรงขึ้น · ลุกไป = ค่อย ๆ เบาลง (n = { picSwing, picEgg } จำนวนคนที่นั่ง) */
export function stepSwings(dt, n) { for (const id in amp) amp[id] += ((n[id] ? 1 : 0) - amp[id]) * Math.min(1, 0.02 * dt); }
/** ที่นั่งโยกตอนนี้: จุดแขวน (px, py) มุม a · v = ความเร็วแกว่ง (หน่วยเดียวกับมุม) · L = จุดแขวนถึงที่นั่ง · amp 0..1 */
function hang(id, t) {
  const { s, kind } = HANG[id], a = rock(kind, t, amp[id]);
  return { px: s.x, py: GY - s.top, a, v: (rock(kind, t + 1, amp[id]) - a) * 27, L: s.L, amp: amp[id] };
}
/** เหมือน hang แต่จุดแขวนเป็นพิกัดเมือง (main.js วาดน้องที่นั่ง) */
export const swingAt = (id, t) => { const q = hang(id, t); q.px += PICNIC_DX; return q; };
function hung(c, id, t, draw) {
  const q = hang(id, t), k = scaleOf(c);
  c.save(); c.translate(q.px, q.py); c.rotate(q.a); draw(c, k); c.restore();
}
/** ขอบหน้าเก้าอี้ไข่ + ผ้าคลุม (ทับตัวน้องที่นั่ง) */
export const drawEggLip = (c, t) => hung(c, 'picEgg', t, drawEggFront);

// ── แสงโคม ───────────────────────────────────────────────────────
/** แสงฟุ้งสีเดียวกับโคม (รูปอบไว้ครั้งเดียว) */
function halo(c, x, y, r, rgb, a) {
  const e = bake('pk:halo' + rgb, [-32, -32, 64, 64], 2, (q) => { const g = q.createRadialGradient(0, 0, 0, 0, 0, 32); for (const [p, v] of [[0, 1], [0.2, 0.76], [0.45, 0.36], [0.74, 0.08], [1, 0]]) g.addColorStop(p, `rgba(${rgb},${v})`); q.fillStyle = g; q.fillRect(-32, -32, 64, 64); });
  c.globalAlpha = a; c.drawImage(e.cv, x - r, y - r, r * 2, r * 2);
}
function lampHalos(c, camX, vw, t) {
  c.save();
  eachLamp(camX, vw, t, (x, y, rgb) => { const f = 0.94 + 0.06 * Math.sin(t * 0.05 + x); halo(c, x, y, 50, rgb, 0.5 * f); halo(c, x, y, 25, rgb, 0.62 * f); });
  c.restore();
}
/** จุดไฟคงที่ของลานนี้ ไว้ทาแสงขอบตัวน้อง (town-daylight.js) */
export const PICNIC_LIGHTS = [...LANTERNS.map(([x, bottom]) => ({ x: x + PICNIC_DX, y: GY - bottom - LAMP_H + 24, r: 74, w: 0.8 })), { x: STALL.mid + PICNIC_DX, y: wy(600), r: 140, w: 0.8 }];   // พิกัดเมือง
const PEARL = '255,248,214', WARM = '255,196,120';
/** เย็น/กลางคืน หลังม่านแสง (พิกัดโลก): โคมแต่ละดวงส่องสีของตัวเองลงใบไม้กับหญ้า · ไฟในซุ้ม · glow ของ town-daylight.js */
export const drawPicnicLights = zoneDraw(PICNIC_DX, (...a) => lights(...a)), drawPicnicGround = zoneDraw(PICNIC_DX, (...a) => ground(...a));   // เรียกด้วยพิกัดเมือง (town-districts.js)
function lights(c, camX, vw, t, a, level, glow) {
  if (!inside(camX, vw, X0 - 40, X1 + 40)) return;
  const spill = a * (0.34 + 0.22 * level);
  eachLamp(camX, vw, t, (x, y, rgb) => {
    const f = 0.94 + 0.06 * Math.sin(t * 0.05 + x);
    glow(c, x, y, 84, 78, rgb, 0.44 * a * f); glow(c, x, y, 34, 34, rgb, 0.8 * a * f); glow(c, x, y, 10, 12, PEARL, a * f);
    if (level) { glow(c, x, GY + 3, 88, 21, rgb, 0.95 * spill * f); glow(c, x, GY + 3, 42, 11, PEARL, 0.36 * spill * f); }
  });
  if (!inside(camX, vw, STALL.x - 220, STALL.right + 90)) return;
  // ซุ้มขนม: ไฟในตู้ หัวกดน้ำ ชั้นวางแก้ว · แสงอุ่นตกหน้าเคาน์เตอร์
  glow(c, wx(515), wy(585), 74, 50, WARM, 0.62 * a); glow(c, wx(515), wy(470), 60, 12, PEARL, 0.6 * a);
  glow(c, wx(1053), wy(610), 88, 54, WARM, 0.5 * a); glow(c, wx(1146), wy(430), 62, 26, WARM, 0.5 * a);
  glow(c, STALL.mid, wy(250), 142, 34, LAMP.pink.glow, 0.34 * a);
  if (level) { glow(c, STALL.mid, GY + 6, 194, 25, WARM, 0.9 * spill); glow(c, STALL.mid, GY + 6, 110, 13, PEARL, 0.4 * spill); }
}

// ── ชั้นภาพ ───────────────────────────────────────────────────────
export const picnicSeen = (camX, vw, pad = 0) => inside(camX, vw, X0 - 200 - pad, X1 + 96 + pad);
/** ชั้นพื้น (ก่อนของริมถนน): ดิน → หญ้า → ลำต้นกับดอกในเงา → หญ้าโคนต้น → ม้านั่ง ตะกร้า ป้าย ถัง */
function ground(c, camX, vw, t) {
  K = scaleOf(c, 9);
  if (!picnicSeen(camX, vw)) { if (X0 - camX - vw < 1700 && camX - X1 < 1700) warm(); return; }
  drawSoil(c, camX, vw); drawLawn(c, camX, vw); trees(c, camX, vw, t, 'back'); drawTreeFeet(c, camX, vw); drawPropsBack(c, camX, vw);
}
/** ชั้นกลาง (หลังหุ่นกับน้อง): ซุ้ม → ชิงช้า เก้าอี้ไข่ → กิ่งหน้ากับช่อที่แกว่ง → แสงโคม โคม → กลีบที่ร่วงหลังตัวน้อง */
export function drawPicnicMid(c, camX, vw, t, ms, st) {
  drawStall(c, camX, vw, ms, st);
  for (const id in HANG) if (inside(camX, vw, HANG[id].s.x - 90, HANG[id].s.x + 90)) hung(c, id, t, HANG[id].draw);
  trees(c, camX, vw, t, 'front');
  lampHalos(c, camX, vw, t); drawLanterns(c, camX, vw, t);
  drawPetals(c, camX, vw, t, 'back', TREES, GY, landAt);
}
/** เสื่อ โต๊ะกลม เบาะ แจกัน (ทับทางเดินหุ่น) */
export function drawPicnicTables(c, camX, vw) { drawTables(c, camX, vw); drawVases(c, camX, vw); }
/** กลีบที่ร่วงหน้าตัวน้อง */
export function drawPicnicAir(c, camX, vw, t) { if (picnicSeen(camX, vw)) drawPetals(c, camX, vw, t, 'front', TREES, GY, landAt); }
let jobs = null, jobK = 0;
/** น้องใกล้จะเดินมาถึง: ทยอยอบภาพไว้ก่อน เฟรมละไม่เกิน 4 มิลลิวินาที */
function warm() {
  if (!K || (jobK === K && !jobs.length)) return;
  if (jobK !== K) { jobK = K; jobs = [...botParts(Math.min(3.6, K)), ...sceneParts(K)]; }
  const end = performance.now() + 4;
  do jobs.shift()(); while (jobs.length && performance.now() < end);
}
/** จุดจอต่อหน่วยของเมืองตอนนี้ (0 = ยังไม่เคยวาด) */
export const sceneK = () => K;
/** งานอบภาพทั้งลานแยกเป็นชิ้นเล็ก · k = จุดจอต่อหน่วย */
function sceneParts(k) {
  const g = document.createElement('canvas').getContext('2d');   // ผ้าใบจิ๋ว: วาดผ่านแคชที่สเกลเดียวกับจอ ภาพจึงถูกเก็บไว้รอ
  const at = (x0, x1, fn) => () => { g.canvas.width = g.canvas.height = 1; g.setTransform(k, 0, 0, k, 0, 0); fn(g, x0, x1 - x0); };
  const out = [...TREES.flatMap((_, i) => treeParts(i, k)), ...tuftParts(k), ...petalParts(k)];
  for (let x = X0; x < X1; x += 214) out.push(at(x + 30, x + 180, drawLawn));
  for (let x = SOIL[0]; x < SOIL[1]; x += 214) out.push(at(x + 30, x + 180, drawSoil));
  for (const { x } of TREES) out.push(at(x - 10, x + 10, drawTreeFeet));
  for (let x = X0; x < X1; x += 90) out.push(at(x, x + 90, drawPropsBack));
  for (const x of [7072, TABLE.x]) out.push(at(x - 8, x + 8, drawPicnicTables));
  for (const id in HANG) out.push(() => { g.canvas.width = 1; HANG[id].draw(g, Math.min(3.2, k)); if (id === 'picEgg') drawEggFront(g, Math.min(3.2, k)); });
  out.push(at(X0, X1, (q, a, w) => drawLanterns(q, a, w, 0)), at(STALL.x - 100, STALL.right, (q, a, w) => drawStall(q, a, w, 0)));
  return out;
}

// ── ภาพย่อ (แผนที่เรือ · แผนที่โลกเหมียว) ────────────────────────────────
/** ต้นคูนหนึ่งต้น โต๊ะกลมกับเบาะ ตะกร้า โคมสามสี — ฐานกลางที่ 0,0 หน่วยเมือง กว้างราว ±190 */
export function drawPicnicMini(c, z = 0.7) {
  const g = c.createRadialGradient(0, 0, 0.1, 0, 0, 1); g.addColorStop(0, 'rgba(150,196,92,.95)'); g.addColorStop(0.72, 'rgba(150,196,92,.85)'); g.addColorStop(1, 'rgba(150,196,92,0)');
  c.save(); c.translate(0, 4); c.scale(196, 22); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
  c.save(); c.translate(0, -6); c.scale(z, z); drawTree(c, 0, 0, 40, '', Math.min(3.2, (K || 1.6) * TZ)); c.restore();
  c.save(); c.lineCap = c.lineJoin = 'round';
  [['pink', -112, 92], ['green', 104, 84], ['gold', -56, 74]].forEach(([kind, x, y]) => { c.save(); c.translate(x, -y); c.strokeStyle = '#A7743E'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, -34); c.lineTo(0, 2); c.stroke(); c.scale(1.15, 1.15); _art.lantern(c, kind); c.restore(); });
  c.save(); c.translate(-118, -2); _art.openBasket(c); c.restore();
  c.translate(48, 6); for (const d of [-1, 1]) { c.save(); c.translate(d * 78, 1); _art.cushion(c); c.restore(); } _art.roundTable(c); c.save(); c.translate(2, -34); _art.cosmosVase(c); c.restore();
  c.restore();
}
export { wind };
