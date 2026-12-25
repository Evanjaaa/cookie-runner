// src/town/playland/art-land.js — พื้นนุ่มสีพาสเทลกับรั้วเตี้ยหลังลานเครื่องเล่น (ผู้ใช้ 24 ธ.ค. 2026 "จัดเป็นโซนเอาไว้")
import { GY, ROAD_B } from '../layout.js';
import { cached } from '../world.js';
import { G, P, E, R, inside, paw } from '../cafe/parts.js';
import { solid } from '../town-upgrade.js';
import { feather } from '../sala-bridge.js';
import { LAND, TILE } from './spots.js';

const [X0, X1] = LAND;
const SP = (a) => `rgba(120,70,150,${a})`, WH = (a) => `rgba(255,255,255,${a})`;
const TINT = [['#FFD3DF', '#F9BFD0'], ['#FFF0C9', '#F8DEA6'], ['#D3F3DF', '#B5E4C9'], ['#E6D8FA', '#D3BFF1']];
/** ลวดลายหนึ่งช่วง: คลื่นสีซ้อนกัน + อุ้งเท้า/ดาวจาง ๆ (มุมมองพื้น = กดแบน) */
function tile(c, i, w, first, last) {
  const h = ROAD_B - GY, body = new Path2D(first ? `M26 -3 H${w + 1} V${h} H12 C0 ${h - 8} 4 4 26 -3Z` : last ? `M-1 -3 H${w - 26} C${w - 4} 4 ${w} ${h - 8} ${w - 12} ${h} H-1Z` : `M-1 -3 H${w + 1} V${h} H-1Z`);
  const a = TINT[i % 4], b = TINT[(i + 1) % 4];
  c.fillStyle = G(c, 0, 0, 0, h, a[0], a[1]); c.fill(body);
  inside(c, body, () => {
    // ช่วงถัดไปไหลเข้ามาเป็นคลื่น (ปลายช่วงของแผ่นนี้ = สีเริ่มของแผ่นหน้า)
    const wave = new Path2D(`M${w - 92} -6 C${w - 40} 8 ${w - 128} 26 ${w - 64} ${h + 4} H${w + 2} V-6Z`);
    if (!last) { c.fillStyle = G(c, 0, 0, 0, h, b[0], b[1]); c.fill(wave); feather(c, `M${w - 92} -6 C${w - 40} 8 ${w - 128} 26 ${w - 64} ${h + 4}`, WH, 0.75, 6, 5); }
    c.save(); c.scale(1, 0.46);
    paw(c, 96, 52, 1.7, WH(0.5), -0.2); paw(c, 246, 78, 1.3, WH(0.42), 0.3);
    c.translate(178, 30); P(c, 'M0 -13 L4 -4 L13 -3 L6 4 L8 13 L0 8 L-8 13 L-6 4 L-13 -3 L-4 -4Z', WH(0.5)); c.restore();
    c.fillStyle = G(c, 0, -3, 0, 12, SP(0.26), SP(0)); c.fillRect(-2, -3, w + 4, 15);   // เงาของที่ตั้งด้านหลัง
    c.fillStyle = G(c, 0, h - 7, 0, h, WH(0), WH(0.6)); c.fillRect(-2, h - 7, w + 4, 7);
  });
}
export function drawLandGround(c, camX, vw) {
  const n = Math.round((X1 - X0) / TILE);
  for (let i = 0; i < n; i++) {
    const x = X0 + i * TILE;
    if (x > camX + vw + 4 || x + TILE < camX - 4) continue;
    cached(c, 'land:g' + i, x - 0.5, GY - 4, TILE + 1, ROAD_B - GY + 5, (g) => { g.save(); g.translate(x, GY); tile(g, i, TILE, i === 0, i === n - 1); g.restore(); });
  }
}
/** รั้วไม้พาสเทลหูแมวเตี้ย ๆ ด้านหลัง (ช่วงสั้นหลังเครื่องเล่น เว้นช่องให้ฉากหลังหายใจ) */
const PICK = [['#FFE3EA', '#FFC6D4', '#F0A3B7'], ['#FFFBEE', '#FFF0D4', '#EED3A8'], ['#E3F8EA', '#C2EDD2', '#96D2B0'], ['#F1E6FC', '#DCC6F4', '#B99BDC']];
const RUNS = [[154, 202], [468, 544], [818, 902], [2112, 2186], [2398, 2448]], RUN = RUNS.map((q) => q.map((d) => X0 + d)).filter(([, b]) => b < X1);
export function fence(c, w) {
  const n = Math.max(3, Math.round(w / 17)), s = w / n;
  for (const y of [-30, -13]) solid(c, `M2 ${y} H${w - 2} V${y + 6} H2Z`, PICK[1], y, y + 6, { w: 2, ink: SP, hi: 0.5, lo: 0.3 });
  for (let i = 0; i < n; i++) { const x = i * s + 1.5, q = s - 3; solid(c, `M${x} 0 V-38 L${x + 1.4} -46 L${x + q * 0.36} -41.500 H${x + q * 0.64} L${x + q - 1.4} -46 L${x + q} -38 V0Z`, PICK[i % 4], -46, 0, { w: 2.4, ink: SP, hi: 0.75, lo: 0.2 }); E(c, x + q / 2, -30, 1.5, 1.7, WH(0.9)); }
  for (let i = 0; i < n + 1; i++) { const x = i * s + (i % 2 ? 3 : -2); if (x < 4 || x > w - 4) continue; const col = ['#FF9CB6', '#FFFFFF', '#FFD66B', '#C8A5EE'][i % 4]; R(c, x - 0.8, -9, 1.6, 9, 0.8, '#7DBB83'); for (let q = 0; q < 5; q++) { const a = (q / 5) * 6.283 - 1.57; E(c, x + Math.cos(a) * 2.7, -11 + Math.sin(a) * 2.7, 2, 2, col); } E(c, x, -11, 1.5, 1.5, col === '#FFD66B' ? '#F7A24A' : '#FFC94D'); }
}
/** ทั้งพื้นยาว n ช่วง รวมรั้ว (หน้าจัดเมือง) · c อยู่ที่ขอบซ้าย ระดับพื้น */
export function landArt(c, n) {
  for (let i = 0; i < n; i++) { c.save(); c.translate(i * TILE, 0); tile(c, i, TILE, i === 0, i === n - 1); c.restore(); }
  for (const [a, b] of RUNS) if (b < n * TILE) { c.save(); c.translate(a, 0); c.lineCap = c.lineJoin = 'round'; fence(c, b - a); c.restore(); }
}
export function drawLandFence(c, camX, vw) {
  RUN.forEach(([a, b], i) => { if (b < camX - 10 || a > camX + vw + 10) return; cached(c, 'land:f' + i, a - 4, GY - 50, b - a + 8, 52, (g) => { g.save(); g.translate(a, GY); g.lineCap = g.lineJoin = 'round'; fence(g, b - a); g.restore(); }); });
}
