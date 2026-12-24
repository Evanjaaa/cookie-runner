// src/town/mill-lift.js
// ─────────────────────────────────────────────────────────────
// ออร่าพาน้องขึ้น/ลงระเบียงกังหันลม (ผู้ใช้ 24 ธ.ค. 2026: "เมื่อประตูเปิดจะพาวาปด้วยออร่าสวย ๆ พาขึ้นไปชั้น 2")
//   ประตูเปิด + วงเวทใต้เท้า → แสงห่อตัวน้อง → ดวงแสงหางริบบิ้นบินวนรอบกังหัน → คลี่ออกบนระเบียง
// L = { x0,y0 → x1,y1 (ระดับเท้า พิกัดโลก), t เฟรมที่ผ่านมา, up } · ใช้กับตัวเราและเพื่อนในห้องออนไลน์ชุดเดียวกัน
// ─────────────────────────────────────────────────────────────
import { star } from './world.js';
import { TAU, G, P, E } from './cafe/parts.js';

/** จังหวะ (เฟรม 60/วิ): cover แสงบังมิดตัว · fly–land บิน · show เห็นตัวอีกครั้ง · end เดินต่อได้ · done ประกายจางหมด */
export const LIFT = { cover: 50, fly: 56, move: 80, land: 106, show: 114, end: 134, done: 176 };
export const newLift = (x0, y0, x1, y1, up, t = 0) => ({ x0, y0, x1, y1, up, t });
/** แสงบังตัวน้องอยู่ (ไม่ต้องวาดตัว) */
export const liftHidden = (L) => !!L && L.t >= LIFT.cover && L.t < LIFT.show;
const clamp = (v) => Math.max(0, Math.min(1, v)), ease = (v) => v * v * (3 - 2 * v), ramp = (t, a, b) => clamp((t - a) / (b - a));
const flyU = (t) => ease(ramp(t, LIFT.fly, LIFT.land));
/** จุดบนทางบิน u 0..1: วนรอบกังหันหนึ่งรอบกว่า ๆ ระหว่างไต่ขึ้น/ลง */
function path(L, u) {
  const w = Math.sin(Math.PI * u) ** 0.8;
  return { x: L.x0 + (L.x1 - L.x0) * u + Math.sin(u * TAU * 1.5) * 118 * w * (L.up ? 1 : -1), y: L.y0 + (L.y1 - L.y0) * u - 46 - Math.sin(Math.PI * u) * 42 };
}
/** ระดับเท้าที่กล้องควรตาม */
export const liftY = (L) => L.y0 + (L.y1 - L.y0) * flyU(L.t);

const COL = ['#FFFFFF', '#FFE48A', '#FFB3D2', '#D9BCFF', '#A9E8D2'];
const rnd = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5; return v - Math.floor(v); };
function heart(c, r) { c.beginPath(); c.moveTo(0, r * 0.9); c.bezierCurveTo(-r * 1.45, -r * 0.1, -r * 0.65, -r * 1.15, 0, -r * 0.38); c.bezierCurveTo(r * 0.65, -r * 1.15, r * 1.45, -r * 0.1, 0, r * 0.9); c.fill(); }
/** ประกายหนึ่งชิ้น: ดาว / กลีบดอก / หัวใจ / ดาวสี่แฉก */
function bit(c, i, x, y, s, rot, a) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.fillStyle = COL[i % 5];
  const k = i % 4;
  if (k === 0) { star(c, 0, 0, s); c.fill(); }
  else if (k === 1) { c.fillStyle = i % 8 === 1 ? '#FFC1D8' : '#FFD9E8'; c.beginPath(); c.moveTo(0, -s * 1.3); c.bezierCurveTo(s * 1.1, -s * 0.8, s * 0.9, s * 0.8, 0, s * 1.2); c.bezierCurveTo(-s * 0.9, s * 0.8, -s * 1.1, -s * 0.8, 0, -s * 1.3); c.fill(); }
  else if (k === 2) heart(c, s);
  else { const q = s * 1.7; c.beginPath(); c.moveTo(0, -q); c.quadraticCurveTo(0, 0, q, 0); c.quadraticCurveTo(0, 0, 0, q); c.quadraticCurveTo(0, 0, -q, 0); c.quadraticCurveTo(0, 0, 0, -q); c.fill(); }
  c.restore();
}
const halo = (c, x, y, rx, ry, a, ...s) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, rx * 0.02, 0, 0, rx); s.forEach(([o, col]) => g.addColorStop(o, col)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); };

/** วงเวทใต้เท้า: ครึ่งหลังวาดหลังตัว ครึ่งหน้าวาดทับตัว */
function circle(c, x, y, t, a, grow, front) {
  if (a <= 0.01) return;
  c.save(); c.globalAlpha *= a; c.translate(x, y + 1); c.scale(grow, grow); c.lineCap = 'round';
  const [a0, a1] = front ? [0, Math.PI] : [Math.PI, TAU];
  for (const [rx, ry, w, col] of [[56, 13, 5.5, 'rgba(255,178,212,.55)'], [56, 13, 2.2, '#FFF3C4'], [41, 9.4, 1.6, '#FFFFFF']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, a0, a1); c.stroke(); }
  for (let i = 0; i < 10; i++) { const q = (i * TAU) / 10 + t * 0.045, s = Math.sin(q); if ((s > 0) === front) bit(c, i % 2 ? 0 : 7, Math.cos(q) * 48.5, s * 11.2, 3 + s * 0.7, q, 0.95); }
  c.restore();
}
/** ประกายหมุนไต่ขึ้นรอบตัว */
function helix(c, x, y, t, a, front) {
  if (a <= 0.01) return;
  for (let i = 0; i < 22; i++) { const v = (i / 22 + t * 0.011) % 1, q = i * 2.4 + t * 0.085, s = Math.sin(q); if ((s > 0) === front) bit(c, i, x + Math.cos(q) * (50 - v * 16), y + 4 - v * 124 + s * 5, 3 + (i % 3) + s * 0.6, q, a * Math.sin(v * Math.PI)); }
}
/** ชั้นหลังตัวน้อง */
export function drawLiftBack(c, L) {
  const t = L.t;
  for (const [x, y, a, gr] of [[L.x0, L.y0, ramp(t, 0, 16) * (1 - ramp(t, LIFT.fly, LIFT.fly + 16)), 0.5 + 0.5 * ease(ramp(t, 0, 20))], [L.x1, L.y1, ramp(t, LIFT.land - 14, LIFT.land) * (1 - ramp(t, LIFT.end, LIFT.done - 8)), 1]]) {
    if (a <= 0) continue;
    halo(c, x, y - 48, 88, 98, 0.9 * a, [0, 'rgba(255,252,232,.95)'], [0.45, 'rgba(255,196,224,.6)'], [1, 'rgba(206,172,255,0)']);
    // ลำแสงพุ่งขึ้นจากวงเวท
    c.save(); c.globalAlpha *= a; const h = 178 * gr;
    P(c, `M${x - 52} ${y + 3} Q${x} ${y + 15} ${x + 52} ${y + 3} L${x + 38} ${y - h} H${x - 38}Z`, G(c, 0, y + 6, 0, y - h, 'rgba(255,238,190,.72)', [0.45, 'rgba(255,200,226,.34)'], 'rgba(214,186,255,0)'));
    for (let i = 0; i < 6; i++) { const q = i * 1.05 + t * 0.03, dx = Math.cos(q) * 40, w = 2.6 + (i % 3) * 1.4; c.globalAlpha = a * (0.35 + 0.3 * Math.sin(t * 0.12 + i * 2)); P(c, `M${x + dx - w} ${y + 2} H${x + dx + w} L${x + dx * 0.8 + w * 0.5} ${y - h * 0.86} H${x + dx * 0.8 - w * 0.5}Z`, G(c, 0, y, 0, y - h * 0.86, 'rgba(255,255,255,.95)', 'rgba(255,255,255,0)')); }
    c.restore();
    circle(c, x, y, t, a, gr, false); helix(c, x, y, t, a, false);
  }
}
/** แสงห่อตัว: กลางทึบ ขอบฟุ้งชมพู */
const orb = (c, x, y, r, a) => { halo(c, x, y, r * 1.5, r * 1.7, a * 0.75, [0, 'rgba(255,240,206,.9)'], [0.5, 'rgba(255,184,216,.45)'], [1, 'rgba(202,166,255,0)']); halo(c, x, y, r, r * 1.2, a, [0, '#FFFFFF'], [0.5, '#FFFDF8'], [0.68, 'rgba(255,236,244,.97)'], [0.84, 'rgba(255,190,218,.6)'], [1, 'rgba(236,180,255,0)']); };
/** ชั้นหน้าสุด: วงเวทครึ่งหน้า แสงห่อตัว ดวงแสงบิน หางริบบิ้น ประกายคลี่ออก */
export function drawLiftFront(c, L) {
  const t = L.t, a0 = ramp(t, 0, 16) * (1 - ramp(t, LIFT.fly, LIFT.fly + 16)), a1 = ramp(t, LIFT.land - 14, LIFT.land) * (1 - ramp(t, LIFT.end, LIFT.done - 8));
  circle(c, L.x0, L.y0, t, a0, 0.5 + 0.5 * ease(ramp(t, 0, 20)), true); helix(c, L.x0, L.y0, t, a0, true);
  circle(c, L.x1, L.y1, t, a1, 1, true); helix(c, L.x1, L.y1, t, a1, true);
  // ประกายที่ร่วงจากทางบิน ค้างกลางอากาศแล้วค่อยหล่นช้า ๆ
  for (let i = 0; i < 44; i++) {
    const born = LIFT.fly + (i / 44) * (LIFT.land - LIFT.fly), age = t - born; if (age < 0 || age > 58) continue;
    const p = path(L, flyU(born)), v = age / 58;
    bit(c, i, p.x + (rnd(i) - 0.5) * 34 + (rnd(i + 50) - 0.5) * age * 0.5, p.y + (rnd(i + 90) - 0.5) * 26 + age * age * 0.007, (3 + rnd(i + 20) * 3.4) * (1 - v * 0.4), age * 0.07 * (i % 2 ? 1 : -1) + i, Math.min(1, age / 5) * (1 - v));
  }
  if (t > LIFT.fly - 4 && t < LIFT.land + 16) {
    // หางริบบิ้นสามเส้นพันกัน (ทอง ชมพู ม่วง) เรียวไปทางปลาย
    const u = flyU(t), fade = 1 - ramp(t, LIFT.land, LIFT.land + 16), n = 26;
    c.lineCap = 'round';
    for (const [ph, amp, w, col] of [[0, 0, 34, 'rgba(255,196,226,.2)'], [0, 0, 20, 'rgba(255,240,214,.42)'], [0, 11, 6.4, '#FFCB52'], [2.1, 11, 6.4, '#FF8FBE'], [4.2, 11, 5.6, '#BE93FF'], [0, 0, 5, '#FFFFFF']]) {
      let q0 = null;
      for (let j = 0; j <= n; j++) {
        const back = t - (j / n) * 25; if (back < LIFT.fly) break;   // หาง = ที่ที่ดวงแสงเพิ่งผ่านมา 25 เฟรม
        const uu = flyU(back);
        const p = path(L, uu), k = 1 - j / n, o = Math.sin(uu * 34 + ph + t * 0.1) * amp * (0.35 + 0.65 * (j / n) ** 0.5), q = [p.x + o * 0.5, p.y + o];
        if (q0) { c.globalAlpha = fade * k * 0.95; c.strokeStyle = col; c.lineWidth = Math.max(0.6, w * k); c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q[0], q[1]); c.stroke(); }
        q0 = q;
      }
    }
    c.globalAlpha = 1;
    if (t < LIFT.land) { const p = path(L, u), b = ramp(t, LIFT.fly - 4, LIFT.fly), tw = Math.sin(t * 0.5);
      halo(c, p.x, p.y, 58, 58, b * 0.9, [0, 'rgba(255,246,214,.95)'], [0.32, 'rgba(255,206,226,.62)'], [1, 'rgba(202,166,255,0)']); halo(c, p.x, p.y, 21 + tw * 1.5, 21 + tw * 1.5, b, [0, '#FFFFFF'], [0.55, '#FFFCEC'], [1, 'rgba(255,226,140,0)']);
      for (const [s, rot, col] of [[23 + tw * 3, 0, '#FFE08A'], [15 - tw * 2, Math.PI / 4, '#FFFFFF']]) { c.save(); c.globalAlpha = b; c.translate(p.x, p.y); c.rotate(rot + t * 0.02); c.fillStyle = col; c.beginPath(); c.moveTo(0, -s); for (let q = 0; q < 4; q++) { c.quadraticCurveTo(0, 0, s, 0); c.rotate(Math.PI / 2); c.lineTo(0, -s); } c.fill(); c.restore(); } }
  }
  // ห่อตัวตอนออก (โตจนมิด แล้วยุบเป็นดวง) · ตอนถึง (ดวงพองคลี่ออกแล้วจาง)
  if (t > 26 && t < LIFT.fly) orb(c, L.x0, L.y0 - 45, t < LIFT.cover ? 78 * ease(ramp(t, 26, LIFT.cover - 4)) : 78 - 52 * ease(ramp(t, LIFT.cover, LIFT.fly)), ramp(t, 26, 40));
  if (t >= LIFT.land && t < LIFT.end + 6) {
    const v = ramp(t, LIFT.land, LIFT.show), o = ramp(t, LIFT.show, LIFT.end + 6);
    orb(c, L.x1, L.y1 - 45, 26 + 54 * ease(v) + 34 * o, (1 - o) ** 1.4);
    const b = ramp(t, LIFT.show - 4, LIFT.end + 6);
    if (b > 0) {
      c.save(); c.globalAlpha = (1 - b) * 0.9; for (const [r, col, w] of [[34, '#FFE7A0', 4], [22, '#FFB3D2', 2.6]]) { c.strokeStyle = col; c.lineWidth = w * (1 - b) + 0.5; c.beginPath(); c.ellipse(L.x1, L.y1 + 1, r + b * 88, (r + b * 88) * 0.23, 0, 0, TAU); c.stroke(); } c.restore();
      for (let i = 0; i < 18; i++) { const q = (i / 18) * TAU + 0.2, d = 30 + (1 - (1 - b) ** 2) * (58 + rnd(i) * 36); bit(c, i, L.x1 + Math.cos(q) * d, L.y1 - 48 + Math.sin(q) * d * 0.92 + b * b * 16, 3.4 + rnd(i + 7) * 3, q + b * 3, (1 - b) ** 0.8); }
    }
  }
  // กลีบดอกโปรยหลังถึงแล้ว
  if (t > LIFT.show) for (let i = 0; i < 12; i++) { const age = t - LIFT.show - i * 1.6, v = age / 46; if (v < 0 || v > 1) continue; bit(c, i * 4 + 1, L.x1 + (rnd(i + 3) - 0.5) * 116 + Math.sin(age * 0.09 + i) * 9, L.y1 - 118 + v * 104, 3.6 + rnd(i) * 2, age * 0.06 + i, Math.min(1, v * 6) * (1 - v)); }
}
