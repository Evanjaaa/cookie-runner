// src/town/candy/props-art.js
// ─────────────────────────────────────────────────────────────
// ของที่น้องหุ่นหยิบใช้ตอนทำสายไหม/ลูกโป่ง (ผู้ใช้ 25 ธ.ค. 2026): กระปุกน้ำตาลเปิดฝาได้ · ช้อนตวง · น้ำตาลร่วง · ใยน้ำตาลที่ไม้รวบ · ลูกโป่งที่ยังไม่เป่า
//   กระปุกบนชั้นในร้านใช้ภาพเดียวกัน — หยิบไปแล้วบนชั้นว่างจริง โยนกลับแล้วกลับมาที่เดิม
// ─────────────────────────────────────────────────────────────
import { G, P, E, inside } from '../cafe/parts.js';
import { solid, box } from '../town-upgrade.js';
import { stamp, soft, HUE } from './goods-art.js';

const GD = ['#FFF0A8', '#FBCF58', '#DF9B30'], SB = (a) => `rgba(150,88,42,${a})`;
/** กระปุกบนชั้น: ลำดับสี ตำแหน่ง (หน่วยร้าน) และขนาด */
export const JARS = ['pink', 'yellow', 'blue', 'purple', 'mint'], JAR = { x: 142, step: 61, y: -302, k: 0.8, rim: -50 };
export const jarX = (hue) => JAR.x + Math.max(0, JARS.indexOf(hue)) * JAR.step;

function glass(c, h, w = 25) {   // โหลแก้วใส่น้ำตาลสี (0,0 = กลางก้นโหล)
  const p = new Path2D(`M${-w * 0.8} -50 C${-w * 1.1} -44 ${-w} -30 ${-w} -8 Q${-w} 0 ${-w + 8} 0 H${w - 8} Q${w} 0 ${w} -8 C${w} -30 ${w * 1.1} -44 ${w * 0.8} -50Z`);
  P(c, p, G(c, -w, 0, w, 0, '#FFFFFF', '#F3F0FA', '#E3DDF0'));
  inside(c, p, () => {
    P(c, 'M-40 -32 Q-14 -43 2 -34 T40 -36 V4 H-40Z', G(c, 0, -40, 0, 0, HUE[h].b, HUE[h].c, HUE[h].d)); for (let i = 0; i < 9; i++) E(c, -w * 0.8 + ((i * 17) % (w * 1.7)), -6 - ((i * 11) % 24), 2.1, 2.1, i % 2 ? 'rgba(255,255,255,.7)' : `rgba(${HUE[h].s},.4)`);
    c.fillStyle = 'rgba(255,255,255,.62)'; c.beginPath(); c.roundRect(-w * 0.74, -45, 6, 36, 3); c.fill(); for (const [a, b] of [[8, 0.1], [4, 0.16]]) P(c, p, null, `rgba(140,96,170,${b})`, a);
  });
  E(c, 0, -49.6, w * 0.8, 3.4, G(c, 0, -53, 0, -46, '#E9E2F3', '#FFFFFF')); E(c, 0, -49.2, w * 0.68, 2.3, `rgba(${HUE[h].s},.34)`);   // ปากโหล
}
function lidArt(c, w = 25) { solid(c, box(-w * 0.86, -62, w * 1.72, 14, 6), GD, -62, -48, { w: 3 }); E(c, 0, -65, 6, 5, GD[1]); E(c, -1.6, -66.6, 2, 1.4, 'rgba(255,255,255,.85)'); }
/** กระปุกทั้งใบ · open 0–1 = ฝาหงายไปทางซ้าย · bare = ไม่มีเงาใต้ก้น (ถืออยู่) */
export function sugarJar(c, hue, open = 0, bare = false) {
  if (!bare) E(c, 0, 1, 26, 5, 'rgba(168,44,84,.26)');
  stamp(c, 'candy:jar:' + hue, [-32, -58, 64, 62], (g) => glass(g, hue));
  c.save(); if (open > 0.002) { c.translate(-21, -49); c.rotate(-open * 1.95); c.translate(21, 49); }
  stamp(c, 'candy:lid', [-26, -74, 52, 30], (g) => lidArt(g)); c.restore();
}

// ── ช้อนตวง: 0,0 = มือ · หัวช้อนอยู่ทาง +x ที่ระยะ BOWL ──
export const BOWL = 73;
function spoonArt(c) {
  const h = solid(c, box(-16, -5, 74, 10, 5), GD, -5, 5, { w: 3, ink: SB, hi: 0.7, lo: 0.3 }); void h;
  const b = solid(c, 'M50 -7 H96 C97 14 88 23 73 23 C58 23 49 14 50 -7Z', GD, -8, 23, { w: 4, ink: SB, hi: 0.7, lo: 0.34 }); void b;
  E(c, 73, -7, 23, 4.6, '#C98B2C'); E(c, 73, -6.4, 20, 3.2, '#9C6420'); P(c, 'M57 4 C58 12 62 16 67 18', null, 'rgba(255,255,255,.75)', 3);
}
function heapArt(c, hue) {   // น้ำตาลพูนช้อน
  const h = HUE[hue], p = new Path2D('M52 -6 C54 -16 63 -27 73 -27 C84 -27 92 -15 94 -6 C86 -2 60 -2 52 -6Z');
  P(c, p, G(c, 0, -27, 0, -2, h.a, h.b, h.c)); inside(c, p, () => { for (let i = 0; i < 11; i++) E(c, 56 + ((i * 13) % 36), -5 - ((i * 7) % 17), 1.5, 1.5, i % 3 ? 'rgba(255,255,255,.9)' : `rgba(${h.s},.5)`); P(c, p, null, `rgba(${h.s},.22)`, 5); });
}
export function spoon(c, hue, fill) {
  stamp(c, 'candy:spoon', [-22, -14, 124, 44], spoonArt);
  if (fill > 0.02) { c.save(); c.beginPath(); c.rect(48, -40, 50, 37); c.clip(); c.translate(73, -5); c.scale(0.86 + 0.14 * fill, fill); c.translate(-73, 5); stamp(c, 'candy:heap:' + hue, [48, -32, 50, 32], (g) => heapArt(g, hue)); c.restore(); }
}
/** น้ำตาลร่วงจาก (x, y) ลงถึงระดับ y1 · u = เวลาในช่วงเท 0–1 (หัวสายกับท้ายสายบางลง) */
export function grains(c, hue, x, y, x1, y1, t, u) {
  const h = HUE[hue], a = Math.min(1, u * 6, (1 - u) * 4); if (a <= 0) return;
  c.save(); c.lineCap = 'round'; c.globalAlpha *= a; c.strokeStyle = h.b; c.lineWidth = 7; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x1, y + 6, x1, y1); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.6; c.stroke();
  for (let i = 0; i < 16; i++) { const p = (t * 0.055 + i * 0.137) % 1, q = p * p; E(c, x + (x1 - x) * Math.min(1, p * 2) + Math.sin(i * 2.4) * (3 + 7 * p), y + (y1 - y) * q, 2.3, 2.3, i % 3 ? h.c : '#FFFFFF'); }
  for (let i = 0; i < 3; i++) { const p = (t * 0.03 + i / 3) % 1; soft(c, x1 + (i - 1) * 16 * p, y1 - 6 - p * 16, 12 + p * 14, 7 + p * 8, h.b, 0.6 * (1 - p)); }
  c.restore();
}
/** ใยน้ำตาลจากขอบอ่างถูกรวบเข้าหาก้อนบนไม้ (x, y = กลางก้อน · cx, cy, rx, ry = อ่าง) */
export function wisps(c, hue, x, y, cx, cy, rx, ry, spin, a) {
  if (a < 0.02) return; c.save(); c.lineCap = 'round';
  for (let i = 0; i < 11; i++) {
    const q = spin * 0.55 + i * 0.9, px = cx + Math.cos(q) * rx, py = cy + Math.sin(q) * ry, s = Math.sin(spin * 0.8 + i * 1.7);
    c.globalAlpha = a * (0.42 + 0.16 * (i % 3)); c.strokeStyle = i % 2 ? HUE[hue].b : '#FFFFFF'; c.lineWidth = 1.7 + (i % 3) * 0.8;
    c.beginPath(); c.moveTo(px, py); c.bezierCurveTo(px + (x - px) * 0.3, py - 8 - 5 * s, x + (px - x) * 0.4, y + 16 + 6 * s, x + s * 7, y + 6); c.stroke();
  }
  c.restore();
}

// ── ลูกโป่งที่ยังไม่เป่า: 0,0 = ปากยาง · ตัวแฟบห้อยลงทาง +y ──
function limpArt(c, hue) {
  const h = HUE[hue], p = new Path2D('M-4 2 C-4 10 -5 15 -9 22 C-15 32 -17 44 -13 53 C-9 61 9 62 13 53 C17 44 14 31 9 22 C5 15 4 10 4 2Z');
  P(c, p, G(c, -14, 0, 14, 0, h.b, h.c, h.d));
  inside(c, p, () => { P(c, 'M-3 16 C-6 28 -7 40 -4 52 M4 18 C7 28 8 38 6 48', null, `rgba(${h.s},.5)`, 2.2); P(c, 'M-9 34 C-10 42 -9 48 -6 53', null, 'rgba(255,255,255,.72)', 3); for (const [w, a] of [[6, 0.16], [2.6, 0.34]]) P(c, p, null, `rgba(${h.s},${a})`, w); });
  const r = new Path2D(); r.roundRect(-7, -2.6, 14, 5.6, 2.8); P(c, r, G(c, 0, -3, 0, 3, h.b, h.d)); P(c, 'M-4.6 -1 H3', null, 'rgba(255,255,255,.7)', 1.3);
}
export const limp = (c, hue) => stamp(c, 'candy:limp:' + hue, [-22, -8, 44, 74], (g) => limpArt(g, hue));
