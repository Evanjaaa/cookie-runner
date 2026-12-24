// src/town/play.js
// ─────────────────────────────────────────────────────────────
// ของเล่น + ของตกแต่งตามทาง + สัตว์ตัวเล็ก (ผู้ใช้ 31 ต.ค.)
//
// ของเล่น: กองตัวต่อ · ซุ้มดอกไม้ (ปีนยืนได้ — ผิวอยู่ใน layout.js SURFACES)
//   แทรมโพลีนหัวแมว (ลงแล้วเด้งสูง — bump) · ลูกไหมพรม (เดินชนแล้วกลิ้ง — stepPlay)
//   สนามเด็กเล่นเดิม (คอนโดแมว ชิงช้า กล่องกระดาษ) กลายเป็นลานปิกนิกแล้ว (ผู้ใช้ 24 ธ.ค. 2026 — town/picnic/)
// ท่าเรือ = town-pier.js · เรือ = boat-art.js + ferries.js
// เป็ดในแม่น้ำหน้าเมือง · ผีเสื้อบินรอบแปลงดอกไม้
// ─────────────────────────────────────────────────────────────
import { H, GY, PROPS, BLOCKS, ARCH, TRAMPS, YARN } from './layout.js';
import { drawFlowerCart, drawMeowBlocks } from './street-toys.js';
import { cached, lg, ears, plaque } from './world.js';
import { drawGardenArch, drawMailbox } from './street-set.js';
import { drawGateAura } from './gate-aura.js';
import { sky } from './castle-sky.js';
import { drawPierAt } from './town-pier.js';
import { drawPicnicMini } from './picnic/scene.js';

const TAU = Math.PI * 2;

// ── สถานะของเล่น ──────────────────────────────────────────────
const yarn = { x: YARN.x, v: 0, rot: 0 };
const bumps = new Map();          // แทรมโพลีน id → เวลาที่โดนเหยียบล่าสุด
let playT = 0;

/** แทรมโพลีนโดนเหยียบ (ให้ผ้ายุบแล้วเด้ง) */
export function bump(id) { bumps.set(id, playT); }

/**
 * เดินสถานะของเล่นหนึ่งก้าว — cat = { x, y, dir, moving, speed, onGround }
 * คืน 'kick' ตอนเตะลูกไหมพรม (ให้ผู้เรียกเล่นเสียง)
 */
export function stepPlay(dt, cat) {
  playT += dt;
  let ev = null;
  // ลูกไหมพรม: น้องเดิน/วิ่งชน (บนพื้นถนน) = กลิ้งไปทางเดียวกัน แรงกว่าความเร็วน้องนิดหน่อย · ชนขอบ = เด้งกลับ
  const near = Math.abs(cat.x - yarn.x) < YARN.r + 16;
  if (near && cat.moving && cat.onGround && cat.y > GY - 4 && Math.sign(yarn.x - cat.x) === cat.dir) {
    const v = cat.dir * cat.speed * 1.45;
    if (Math.abs(yarn.v) < Math.abs(v) - 0.5 || Math.sign(yarn.v) !== cat.dir) ev = 'kick';
    yarn.v = Math.abs(yarn.v) > Math.abs(v) && Math.sign(yarn.v) === cat.dir ? yarn.v : v;
  }
  yarn.x += yarn.v * dt;
  if (yarn.x < YARN.min) { yarn.x = YARN.min; yarn.v = Math.abs(yarn.v) * 0.6; }
  if (yarn.x > YARN.max) { yarn.x = YARN.max; yarn.v = -Math.abs(yarn.v) * 0.6; }
  yarn.v *= Math.pow(0.975, dt);
  if (Math.abs(yarn.v) < 0.03) yarn.v = 0;
  yarn.rot += (yarn.v / YARN.r) * dt;
  return ev;
}

// ── ของตกแต่ง ─────────────────────────────────────────────────
function shadow(c, x, w) {
  c.fillStyle = 'rgba(80,40,110,.14)';
  c.beginPath(); c.ellipse(x, GY + 3, w, 4, 0, 0, TAU); c.fill();
}
function crate(c, x0, y0, w, h) {
  c.fillStyle = lg(c, 0, y0, 0, y0 + h, [[0, '#E2AE72'], [1, '#C88E52']]);
  c.fillRect(x0, y0, w, h);
  c.strokeStyle = '#9A6436'; c.lineWidth = 2.4;
  c.strokeRect(x0 + 1.2, y0 + 1.2, w - 2.4, h - 2.4);
  c.beginPath(); c.moveTo(x0 + 3, y0 + 3); c.lineTo(x0 + w - 3, y0 + h - 3); c.moveTo(x0 + w - 3, y0 + 3); c.lineTo(x0 + 3, y0 + h - 3); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.25)';
  c.fillRect(x0 + 2, y0 + 2, w - 4, 3);
}
/** ของตกแต่งชนิดใหม่ใน PROPS (ชนิดเดิมวาดใน world.js) */
function drawDeco(c, k, x) {
  if (k === 'crate') {
    shadow(c, x + 2, 26);
    crate(c, x - 22, GY - 40, 44, 40);
    crate(c, x - 4, GY - 70, 30, 30);
    c.fillStyle = '#FF8FB3';
    c.beginPath(); c.ellipse(x, GY - 17, 5, 4, 0, 0, TAU); c.fill();
    for (const [dx, dy] of [[-5, -6], [0, -8.5], [5, -6]]) { c.beginPath(); c.arc(x + dx, GY - 17 + dy, 2, 0, TAU); c.fill(); }
  } else if (k === 'mailbox') {
    c.save(); c.translate(x, GY); drawMailbox(c); c.restore();   // ตู้จดหมายหน้าแมว (street-set.js)
  } else if (k === 'cart') {
    c.save(); c.translate(x, GY); drawFlowerCart(c); c.restore();   // รถเข็นดอกไม้ (street-toys.js)
  } else if (k === 'endarch') {
    // ซุ้มปลายเมือง
    shadow(c, x, 50);
    c.fillStyle = '#C9A0E6';
    c.fillRect(x - 48, GY - 100, 9, 100); c.fillRect(x + 39, GY - 100, 9, 100);
    c.strokeStyle = '#C9A0E6'; c.lineWidth = 9;
    c.beginPath(); c.ellipse(x, GY - 100, 44, 44, 0, Math.PI, TAU); c.stroke();
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      c.fillStyle = ['#FF8FB3', '#FFFFFF', '#FFD45A'][i % 3];
      c.beginPath(); c.arc(x + Math.cos(a) * 44, GY - 100 + Math.sin(a) * 44, 4, 0, TAU); c.fill();
    }
    plaque(c, x, GY - 112, 'แล้วพบกันใหม่', { bg: '#FFF9EC', ink: '#8A4BB8', edge: '#FF9CC0', shape: 'round', size: 11 });
  }
}

/** กองตัวต่อ MEOW (ภาพ street-toys.js · ผิวเหยียบ blk:* ใน layout.js ใช้ CUBES ชุดเดียวกัน) */
const drawBlocks = (c) => { c.save(); c.translate(BLOCKS.x, GY); drawMeowBlocks(c); c.restore(); };

/** ซุ้มดอกไม้ทางเข้าสวน (ภาพ street-set.js · โค้งตรงกับ SURFACES arch) */
const ARCH_X = ARCH.x + ARCH.w / 2;
const stillArch = (c) => cached(c, 'arch', ARCH_X - 100, GY - 212, 200, 218, (cc) => { cc.save(); cc.translate(ARCH_X, GY); drawGardenArch(cc); cc.restore(); });

/** n = กลางคืนแค่ไหน: มืดแล้วแสงลดลงเท่าเวอร์ชันแรก (ผู้ใช้ 25 ธ.ค. "กลางคืนสว่างไปหน่อย") */
const gardenAura = (c, t, n = 0, a = 1) => drawGateAura(c, ARCH_X, GY - 66, 52, 66, t, a, n);
/** กลางคืน: ม่านมืดกลืนออร่าจนแทบไม่เห็น → เติมบาง ๆ ทับม่านให้ยังรู้ว่าวาปได้ (town-daylight.js) · ห้ามแรงกว่านี้ */
export function drawArchNight(c, camX, vw, t, a) { if (vis(camX, vw, ARCH_X - 60, 120)) gardenAura(c, t, 1, 0.68 * a); }

/** แทรมโพลีนหัวแมว — ผ้ายุบแล้วเด้งตอนโดนเหยียบ */
function drawTramp(c, tr) {
  const x = tr.x;
  const u = playT - (bumps.get(tr.id) ?? -999);
  const dip = u < 60 ? 9 * Math.exp(-u * 0.09) * Math.cos(u * 0.45) : 0;
  shadow(c, x, 34);
  c.strokeStyle = '#7A5BB0'; c.lineWidth = 3.5; c.lineCap = 'round';
  for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * 24, GY - 20); c.lineTo(x + d * 30, GY); c.stroke(); }
  // ผ้ากระโดด
  c.fillStyle = '#5A3F92';
  c.beginPath(); c.moveTo(x - 30, GY - 24); c.quadraticCurveTo(x, GY - 24 + dip * 2, x + 30, GY - 24); c.lineTo(x + 30, GY - 20); c.quadraticCurveTo(x, GY - 20 + dip * 2, x - 30, GY - 20); c.closePath(); c.fill();
  // ขอบสปริง + หน้าแมว
  c.fillStyle = '#FF9CC0';
  c.beginPath(); c.roundRect(x - 33, GY - 22, 66, 9, 4.5); c.fill();
  c.fillStyle = '#FFFFFF';
  for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(x - 27 + i * 9, GY - 17.5, 1.6, 0, TAU); c.fill(); }
  ears(c, x, GY - 26, 22, 6, '#FF9CC0', '#FFD0E0');
}

// ── เป็ด / ผีเสื้อ ────────────────────────────────────────────
const DUCKS = [1240,2650,3950,5900,7860,10020,11600,12950,14100,15260,16760,18210].map((x,i) => ({x,r:145+30*(i%3),v:.18+.02*(i%4)}));
function drawDuck(c, d, t, camX, vw) {
  const ph = (t * d.v) / d.r;
  const x = d.x + Math.sin(ph) * d.r;
  if (x < camX - 40 || x > camX + vw + 40) return;
  const dir = Math.cos(ph) >= 0 ? 1 : -1;
  const y = H - 9 + Math.sin(t * 0.08 + d.x) * 0.8;
  c.save();
  c.translate(x, y);
  c.scale(dir, 1);
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(-22, 3); c.lineTo(-12, 3); c.moveTo(-26, 6); c.lineTo(-16, 6); c.stroke();
  c.fillStyle = '#FFF6D8';
  c.beginPath(); c.ellipse(0, 0, 11, 6.5, 0, 0, TAU); c.fill();
  c.beginPath(); c.moveTo(-9, -2); c.lineTo(-15, -6); c.lineTo(-10, 2); c.fill();
  c.beginPath(); c.arc(7, -8, 5, 0, TAU); c.fill();
  c.fillStyle = '#FFB547';
  c.beginPath(); c.moveTo(11, -8.5); c.lineTo(16, -7); c.lineTo(11, -5.5); c.fill();
  c.fillStyle = '#4A2A3A';
  c.beginPath(); c.arc(8.5, -9.2, 0.9, 0, TAU); c.fill();
  c.fillStyle = 'rgba(255,140,170,.5)';
  c.beginPath(); c.arc(9, -6.8, 1.4, 0, TAU); c.fill();
  c.restore();
}
const FLIES = [[2327,250,'#FF9CC0'],[3247,236,'#FBC45A'],[900,232,'#C8A8F5'],[3850,250,'#9FD3FF'],[6326,260,'#FFD45A'],[4573,186,'#EB92CB'],[5337,176,'#FF9CC0'],[10190,262,'#9FD3FF'],[10330,244,'#E999FA'],[10846,250,'#FF9CC0'],[12330,254,'#C8A8F5'],[13420,248,'#FFD45A'],[14080,256,'#9FD3FF'],[14900,252,'#FFD45A'],[16700,252,'#FFCE89']];
function drawButterflies(c, t, camX, vw) {
  FLIES.forEach(([bx, by, col], i) => {
    const x = bx + Math.sin(t * 0.013 + i * 2) * 46 + Math.sin(t * 0.031 + i) * 12;
    if (x < camX - 30 || x > camX + vw + 30) return;
    const y = by + Math.sin(t * 0.022 + i * 3) * 22;
    const f = Math.abs(Math.sin(t * 0.32 + i));
    c.save();
    c.translate(x, y);
    c.fillStyle = col;
    for (const d of [-1, 1]) {
      c.beginPath(); c.ellipse(d * 4 * f, -2, 4.5 * f + 0.6, 5, d * 0.5, 0, TAU); c.fill();
      c.beginPath(); c.ellipse(d * 3 * f, 3, 3 * f + 0.4, 3.4, d * -0.4, 0, TAU); c.fill();
    }
    c.fillStyle = '#5A3A6A';
    c.fillRect(-0.7, -4, 1.4, 9);
    c.restore();
  });
}

/** ลูกไหมพรม (หมุนตามที่กลิ้ง + ปลายด้ายลาก) */
function drawYarn(c) {
  const { x, rot } = yarn, r = YARN.r, y = GY - r + 2;
  c.fillStyle = 'rgba(80,40,110,.16)';
  c.beginPath(); c.ellipse(x, GY + 3, r + 2, 3.5, 0, 0, TAU); c.fill();
  c.strokeStyle = '#FF8FB3'; c.lineWidth = 1.4;
  c.beginPath(); c.moveTo(x - Math.sign(yarn.v || 1) * r * 0.6, GY - 2); c.quadraticCurveTo(x - Math.sign(yarn.v || 1) * (r + 14), GY + 2, x - Math.sign(yarn.v || 1) * (r + 26), GY - 1); c.stroke();
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = '#FF9CC0';
  c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 1.3;
  for (const a of [-0.6, 0, 0.6]) { c.beginPath(); c.ellipse(0, 0, r * 0.95, r * 0.42, a + 0.8, 0, TAU); c.stroke(); }
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.4)';
  c.beginPath(); c.arc(x - r * 0.35, y - r * 0.4, r * 0.25, 0, TAU); c.fill();
}

// ── วาด ────────────────────────────────────────────────────────
const vis = (camX, vw, x, w) => x + w > camX - 60 && x < camX + vw + 60;

/** เป็ดในแม่น้ำหน้าเมือง (เรือ = ferries.js) */
export function drawDucks(c, camX, vw, t) { for (const d of DUCKS) drawDuck(c, d, t, camX, vw); }

/** บนถนน (หลังร้าน ก่อนตัวน้อง): ของเล่น ของตกแต่ง */
export function drawPlay(c, camX, vw, t) {
  for (const [k, x] of PROPS) if (vis(camX, vw, x - 60, 120) && k !== 'pot' && k !== 'bush' && k !== 'sign' && k !== 'barrel') cached(c, 'deco:' + k + x, x - 60, GY - 150, 120, 154, (cc) => drawDeco(cc, k, x));
  if (vis(camX, vw, BLOCKS.x - 60, 120)) cached(c, 'blocks', BLOCKS.x - 56, GY - 96, 112, 100, drawBlocks);
  if (vis(camX, vw, ARCH_X - 100, 200)) {
    const S = sky(); gardenAura(c, t, Math.min(1, S.night + 0.5 * S.dusk));   // ประตูวาปไปสวนดอกไม้ (garden.js)
    stillArch(c);
  }
  for (const tr of TRAMPS) if (vis(camX, vw, tr.x - 40, 80)) drawTramp(c, tr);
  if (vis(camX, vw, YARN.min - 30, YARN.max - YARN.min + 60)) drawYarn(c);
}

/**
 * ของในเมืองชิ้นเดียว (ภาพเดียวกับในเมือง) วางที่ไหนก็ได้ — แผนที่โลกเหมียว (src/render/world-map.js)
 * kind: 'pierA' / 'pierB' ท่าเรือ (cx = กลางท่า) · 'arch' ซุ้มสวนดอกไม้ · 'picnic' ลานปิกนิก (ภาพย่อ) · 'blocks' กองตัวต่อ · 'tramp' แทรมโพลีน
 * ฐาน baseY (ระดับถนน GY) · สเกล s · ภาพนิ่ง
 */
export function drawPlayPieceAt(c, kind, cx, baseY, s) {
  c.save();
  c.translate(cx, baseY);
  c.scale(s, s);
  const at = (x) => c.translate(-x, -GY);
  if (kind === 'pierA' || kind === 'pierB') {
    drawPierAt(c, kind, 0, 0, 0.36, true);   // ท่าเรือใหม่กว้างกว่าเดิมเกือบสามเท่า — บนแผนที่ใช้กรอบเท่าเดิม (ทางไม้ลงน้ำวาดต่อใน world-map.js pierDeck)
  } else if (kind === 'arch') { at(ARCH_X); gardenAura(c, 0); stillArch(c); }
  else if (kind === 'picnic') drawPicnicMini(c);
  else if (kind === 'blocks') { at(BLOCKS.x); cached(c, 'blocks', BLOCKS.x - 56, GY - 96, 112, 100, drawBlocks); }
  else if (kind === 'tramp') { at(TRAMPS[0].x); drawTramp(c, TRAMPS[0]); }
  c.restore();
}

/** ทับตัวน้อง: ผีเสื้อ */
export function drawPlayFront(c, camX, vw, t) {
  drawButterflies(c, t, camX, vw);
}

