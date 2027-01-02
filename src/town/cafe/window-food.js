// src/town/cafe/window-food.js
// ─────────────────────────────────────────────────────────────
// ของโชว์ในตู้กระจกร้านอาหารเหมียว (ผู้ใช้ 25 ธ.ค. 2026 ตามภาพ "คาเฟ่หลังคาหูแมวยักษ์สีชมพู")
//   ครัวซองต์ ซาลาเปาแมว เค้กสตรอว์เบอร์รี แพนเค้กอุ้งเท้า คุกกี้อุ้งเท้า โรลเค้ก มัฟฟินแมว + เครื่องดื่มห้าแก้ว
// ภาพประดับหน้าร้านเท่านั้น (เมนูที่สั่งกินได้อยู่ใน food-art.js) · 0,0 = กลางก้นของชิ้นนั้น · หน่วย = พิกเซลของภาพแบบ
// ─────────────────────────────────────────────────────────────
import { TAU, G, P, E, R, inside, paw, catShape } from './parts.js';
import { berry } from './food-art.js';
import { solid, box } from '../town-upgrade.js';

const B = (a) => `rgba(140,72,30,${a})`, K = (a) => `rgba(170,46,70,${a})`;
const at = (c, x, y, s, fn) => { c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round'; fn(); c.restore(); };
const shadow = (c, w) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, B(0.42)); g.addColorStop(1, B(0)); c.save(); c.scale(1, 0.13); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, 7); c.fill(); c.restore(); };
const INK = '#6E3A1E';

export const croissant = (c, x, y, s = 1) => at(c, x, y, s, () => {
  shadow(c, 48);
  const q = ['#FFDB94', '#F3B45E', '#D08538'], o = { w: 3, ink: B, hi: 0.5, lo: 0.34 };
  solid(c, 'M22 -31 C34 -33 44 -18 43 -6 C41 0 32 1 24 -2Z', q, -32, 0, o);
  solid(c, 'M9 -43 C24 -43 34 -22 31 -4 C25 1 13 0 6 -2Z', q, -43, 0, o);
  const m = solid(c, 'M-21 -36 C-12 -49 8 -50 15 -41 C24 -28 21 -11 14 -2 C4 1 -9 0 -14 -3Z', q, -49, 0, o);
  inside(c, m, () => { P(c, 'M-8 -43 C2 -34 4 -16 -2 -2', null, 'rgba(255,240,196,.75)', 2.2); P(c, 'M4 -45 C12 -34 12 -14 7 -2', null, B(0.2), 2); });
  solid(c, 'M-37 -19 C-34 -32 -23 -39 -14 -34 C-3 -26 -1 -10 -6 -3 C-16 0 -28 -2 -35 -6Z', q, -38, 0, o); P(c, 'M-25 -34 C-15 -28 -12 -14 -15 -4', null, 'rgba(255,240,196,.7)', 2);
  const t = solid(c, 'M-45 -8 C-44 -17 -35 -20 -28 -17 C-22 -13 -21 -4 -27 -1 C-34 1 -43 0 -45 -8Z', q, -20, 0, o); inside(c, t, () => P(c, 'M-38 -12 C-34 -15 -29 -12 -31 -8', null, 'rgba(255,240,196,.8)', 2));
});
/** หน้าแมวจุดตา: กลางหน้า = 0,0 */
function face(c, s, wh = 1) {
  c.save(); c.scale(s, s);
  for (const d of [-1, 1]) { E(c, d * 10.5, -2, 2.9, 2.7, INK); E(c, d * 10.5 - 0.9, -2.9, 0.9, 0.8, '#FFF6E6'); if (wh) { P(c, `M${d * 15} -0.5 L${d * 23} -2.500`, null, '#D98B4A', 1.7); P(c, `M${d * 15} 3.500 L${d * 22} 4.500`, null, '#D98B4A', 1.7); } }
  P(c, 'M-2.2 0 Q0 -1.2 2.2 0 Q1.4 2.4 0 2.600 Q-1.4 2.4 -2.2 0Z', '#D9804A'); P(c, 'M-6 4 C-5 7.500 -1 7.500 0 3.600 C1 7.500 5 7.500 6 4', null, INK, 1.8);
  c.restore();
}
const HEAD = 'M-31 -20 C-32 -36 -20 -43 0 -43 C20 -43 32 -36 31 -20 C31 -5 27 0 20 0 H-20 C-27 0 -31 -5 -31 -20Z';
function ears(c, cols, pink) {
  for (const d of [-1, 1]) { solid(c, `M${d * 28} -27 C${d * 28} -40 ${d * 24} -51 ${d * 19} -53 C${d * 14} -52 ${d * 8} -46 ${d * 4} -40Z`, cols, -53, -26, { w: 2.4, ink: B, hi: 0.5 }); P(c, `M${d * 24} -32 C${d * 24} -40 ${d * 21} -46 ${d * 18.500} -47 C${d * 15} -45 ${d * 12} -42 ${d * 9} -38Z`, pink); }
}
/** ซาลาเปาแมว · calico = ลายส้มครอบหัว */
export const catBun = (c, x, y, calico) => at(c, x, y, 1, () => {
  shadow(c, 34); ears(c, ['#F7C27E', '#EFB06A', '#E09A52'], '#FBB9A4');
  const p = solid(c, HEAD, ['#FFF9E8', '#FFF0D2', '#F2D3A2'], -43, 0, { w: 4, ink: B, hi: 0.7, lo: 0.3 });
  inside(c, p, () => { P(c, calico ? 'M-34 -22 C-20 -24 -9 -30 -2 -46 H2 C9 -30 20 -24 34 -22 V-60 H-34Z' : 'M9 -46 C12 -36 20 -31 34 -29 V-60 H9Z', G(c, 0, -44, 0, -24, '#F9C684', '#EFAE68')); });
  c.translate(0, -22); face(c, 1);
});
export const shortcake = (c, x, y) => at(c, x, y, 1, () => {
  shadow(c, 33);
  const p = solid(c, box(-30, -34, 60, 34, 4), ['#FFFDF6', '#FFF6E4', '#F7E0BE'], -34, 0, { w: 3, ink: B, hi: 0.8 });
  inside(c, p, () => {
    R(c, -30, -26, 60, 6, 0, '#FBE2A6'); R(c, -30, -20.500, 60, 8, 0, G(c, 0, -20, 0, -12, '#FFB3B8', '#F98E9A')); R(c, -30, -8, 60, 8, 0, G(c, 0, -8, 0, 0, '#FCE3A8', '#EFC67C'));
    P(c, 'M-30 -12 Q-22 -9.500 -14 -12 T2 -12 T18 -12 T32 -12 V-7 H-30Z', '#FFFBF2'); for (const d of [-1, 1]) { P(c, `M${d * 13 - 7} -12 C${d * 13 - 5} -18 ${d * 13 + 5} -18 ${d * 13 + 7} -12 Q${d * 13} -8.500 ${d * 13 - 7} -12Z`, '#EE4E58'); P(c, `M${d * 13 - 3} -12.500 Q${d * 13} -15.500 ${d * 13 + 3} -12.500Z`, '#FF9A9E'); }
  });
  solid(c, 'M-22 -34 C-25 -40 -18 -43 -13 -42 C-10 -47 -2 -47 1 -44 C6 -48 14 -46 15 -42 C21 -43 25 -39 22 -34 C14 -31 -14 -31 -22 -34Z', ['#FFFFFF', '#FFF7F0', '#F3DCD2'], -47, -32, { w: 2.600, ink: B });
  berry(c, -6, -49, 0.46, -0.24); berry(c, 5, -49, 0.58, 0.12);
});
export const pancakes = (c, x, y) => at(c, x, y, 1, () => {
  shadow(c, 52); P(c, 'M-47 -14 C-44 -5 -30 0 0 0 C30 0 44 -5 47 -14Z', G(c, 0, -14, 0, 0, '#FFFFFF', '#E6D8D2')); E(c, 0, -14, 47, 7.500, G(c, 0, -21, 0, -7, '#F1E5DE', '#FFFFFF'));
  for (const [yy, w] of [[-10, 38], [-19, 39]]) solid(c, box(-w, yy - 12, w * 2, 14, 7), ['#FFE6A8', '#F6C877', '#D9964A'], yy - 12, yy + 2, { w: 3, ink: B });
  R(c, -37, -27, 74, 6, 3, '#C67B36'); const p = solid(c, 'M-40 -42 C-40 -54 -20 -59 0 -59 C20 -59 40 -54 40 -42 V-37 C40 -27 20 -22 0 -22 C-20 -22 -40 -27 -40 -37Z', ['#FFEBB4', '#FBD68C', '#E7AF5F'], -59, -22, { w: 4, ink: B, hi: 0.7 });
  inside(c, p, () => { E(c, 0, -43, 36, 14, 'rgba(255,240,196,.55)'); }); c.save(); c.translate(0, -43); c.scale(1.6, 0.98); paw(c, 0, 0, 1.24, '#A8602C'); c.restore();
});
export const pawCookie = (c, x, y) => at(c, x, y, 1, () => {
  shadow(c, 36);
  solid(c, 'M-28 -8 C-28 -14 -30 -17 -33 -22 C-40 -32 -36 -45 -24 -46 C-22 -55 -14 -60 0 -60 C14 -60 22 -55 24 -46 C36 -45 40 -32 33 -22 C30 -17 28 -14 28 -8 C27 -1 22 0 16 0 H-16 C-22 0 -27 -1 -28 -8Z', ['#FFF7DE', '#FFEEC8', '#F1CC94'], -60, 0, { w: 5, ink: B, hi: 0.8, lo: 0.32 });
  const pk = (y0, y1) => G(c, 0, y0, 0, y1, '#FFB5BE', '#F48A9C');
  for (const [a, b, r, w] of [[-22, -34, -0.25, 5.6], [-8.500, -45, -0.1, 5.8], [8.500, -45, 0.1, 5.8], [22, -34, 0.25, 5.6]]) E(c, a, b, w, 6.600, pk(b - 6, b + 6), r); P(c, 'M0 -33 C9 -33 16 -24 15 -18 C14 -13 7 -14 0 -14 C-7 -14 -14 -13 -15 -18 C-16 -24 -9 -33 0 -33Z', pk(-33, -14)); E(c, -4, -28, 4, 2, 'rgba(255,255,255,.45)', -0.4);
});
export const rollCake = (c, x, y) => at(c, x, y, 1, () => {
  shadow(c, 44);
  solid(c, 'M-6 -57 C20 -60 42 -44 42 -24 C42 -10 36 0 28 0 H-14Z', ['#FFAAB4', '#F78797', '#DE6278'], -58, 0, { w: 4, ink: K, hi: 0.6 });
  const p = solid(c, 'M-6 -55 C16 -55 33 -42 33 -25 C33 -10 26 0 16 0 H-26 C-36 0 -42 -12 -42 -25 C-42 -42 -26 -55 -6 -55Z', ['#FFE9AC', '#FFDF9C', '#F0BE74'], -55, 0, { w: 3, ink: B });
  inside(c, p, () => { P(c, 'M-5 -48 C12 -48 27 -38 27 -24 C27 -8 20 -4 14 -4 H-24 C-32 -4 -36 -14 -36 -24 C-36 -38 -22 -48 -5 -48Z', '#FFF8E6'); P(c, 'M-22 -8 C-30 -14 -28 -39 -4 -39 C20 -39 22 -14 12 -8', null, '#FBA9B2', 7.500); P(c, 'M-4 -23 C2 -21 5 -14 5 -10 C2 -7.500 -10 -7.500 -13 -10 C-13 -14 -10 -21 -4 -23Z', '#EE5560'); P(c, 'M-4 -19 C-1 -17 0 -14 0 -12 H-8 C-8 -14 -7 -17 -4 -19Z', '#FF9AA0'); });
  solid(c, 'M-10 -55 C-12 -62 -4 -65 2 -63 C10 -67 22 -64 26 -57 C33 -54 32 -48 26 -48 C16 -53 2 -55 -10 -55Z', ['#FFFFFF', '#FFF4EE', '#F0D6CE'], -66, -48, { w: 2.600, ink: B }); berry(c, 7, -66, 0.62, 0.1);
});
export const catMuffin = (c, x, y) => at(c, x, y, 1, () => {
  shadow(c, 30); const cup = solid(c, 'M-28 -20 H28 L24 -2 Q23.500 0 21 0 H-21 Q-23.500 0 -24 -2Z', ['#C98548', '#B87038', '#9A5A2C'], -20, 0, { w: 2, ink: B, hi: 0.2 }); inside(c, cup, () => { for (let i = -4; i <= 4; i++) P(c, `M${i * 6} -20 L${i * 5.200} 0`, null, 'rgba(90,40,14,.3)', 1.6); });
  c.translate(0, -15); ears(c, ['#F7C27E', '#EFB06A', '#E09A52'], '#FBB9A4');
  const p = solid(c, 'M-30 -19 C-31 -36 -20 -43 0 -43 C20 -43 31 -36 30 -19 C30 -9 27 -4 22 -3 C8 1 -8 1 -22 -3 C-27 -4 -30 -9 -30 -19Z', ['#FFF8E4', '#FFF0D2', '#F2D3A2'], -43, 0, { w: 4, ink: B, hi: 0.5, lo: 0.3 });
  inside(c, p, () => { for (const d of [-1, 1]) P(c, `M${d * 1.500} -46 C${d * 3} -32 ${d * 9} -20 ${d * 16} -17 C${d * 24} -15 ${d * 30} -16 ${d * 36} -18 V-50 H${d * 1.500}Z`, G(c, 0, -43, 0, -14, '#FBC988', '#EDA75E')); });
  c.translate(0, -22); face(c, 0.94);
});

// ── เครื่องดื่ม ────────────────────────────────────────────────
/** แก้วทรงสอบ: ปากกว้าง 2w สูง h · fill = สีน้ำบน→ล่าง · top = ระดับน้ำ (0..1) */
function glass(c, w, h, fill, top, inner) {
  shadow(c, w); const b = w * 0.74, d = `M${-w} ${-h} H${w} L${b} -4 Q${b - 0.500} 0 ${b - 5} 0 H${5 - b} Q${0.500 - b} 0 ${-b} -4Z`, p = new Path2D(d);
  c.fillStyle = 'rgba(255,255,255,.4)'; c.fill(p);
  inside(c, p, () => { R(c, -w, -h * top, w * 2, h, 0, G(c, 0, -h * top, 0, 0, ...fill)); inner?.(); c.fillStyle = G(c, -w, 0, w, 0, 'rgba(255,255,255,.5)', [0.2, 'rgba(255,255,255,.06)'], [0.8, 'rgba(255,255,255,0)'], 'rgba(255,255,255,.4)'); c.fillRect(-w, -h, w * 2, h); R(c, -w, -4, w * 2, 5, 0, 'rgba(255,255,255,.55)'); c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(p); });
}
const lid = (c, w, h, cols) => solid(c, box(-w - 3, -h - 4, w * 2 + 6, 9, 4.500), cols, -h - 4, -h + 5, { w: 2.400, ink: K, hi: 0.8 });
const cream = (c, w, h, cols) => { for (const [y, r, k] of [[0, 1, 9], [-8, 0.76, 9], [-15, 0.46, 9]]) solid(c, box(-w * r, -h - 9 + y, w * r * 2, k + 4, 6.500), cols, -h - 9 + y, -h + 4 + y, { w: 2.400, ink: K, hi: 0.8, lo: 0.24 }); };
export const strawberryMilk = (c, x, y) => at(c, x, y, 1, () => {
  shadow(c, 26); R(c, 4, -86, 6.500, 30, 3.200, G(c, 4, 0, 11, 0, '#FFA3BA', '#E8678A')); const p = solid(c, 'M-27 -54 H27 L20 -4 Q19.500 0 16 0 H-16 Q-19.500 0 -20 -4Z', ['#FFE3E8', '#FFD0D8', '#F5AFBE'], -54, 0, { w: 3, ink: K, hi: 0.7 });
  inside(c, p, () => { c.fillStyle = G(c, -27, 0, 27, 0, 'rgba(255,255,255,.5)', [0.24, 'rgba(255,255,255,0)'], 'rgba(214,90,120,.14)'); c.fillRect(-28, -56, 56, 56); }); paw(c, 0, -22, 1.36, '#F4839A'); cream(c, 24, 54, ['#FFF5F3', '#FFDEE0', '#F9BFC8']); R(c, 4, -86, 6.500, 14, 3.200, G(c, 4, 0, 11, 0, '#FFA3BA', '#E8678A')); lid(c, 27, 54, ['#FFF2F3', '#FFD6DC', '#F4AEBC']);
});
export const blueSoda = (c, x, y) => at(c, x, y, 1, () => {
  glass(c, 26, 68, ['#7ED6F6', [0.6, '#3FB8EC'], '#2A97DC'], 0.76, () => { c.save(); c.translate(0, -28); c.scale(1.7, 1.7); P(c, catShape, 'rgba(205,243,255,.72)'); c.restore(); for (const [a, b, r] of [[-14, -44, 2.200], [12, -46, 3], [15, -14, 2.400], [-12, -10, 3], [3, -8, 1.800], [17, -30, 1.600]]) E(c, a, b, r, r, 'rgba(255,255,255,.6)'); });
  P(c, 'M6 -58 L11 -80 Q12 -84 16 -85 L22 -87', null, '#E9BE68', 6.500); P(c, 'M5.500 -58 L10.500 -80 Q11.500 -84 15.500 -85.500 L21.500 -87.500', null, '#FFE49E', 4); c.strokeStyle = 'rgba(214,244,255,.95)'; c.lineWidth = 3.400; c.beginPath(); c.ellipse(0, -68, 26, 5.500, 0, 0, 7); c.stroke(); E(c, 0, -68, 24, 4.200, 'rgba(120,206,240,.34)');
});
export const catLatte = (c, x, y) => at(c, x, y, 1, () => {
  shadow(c, 30); P(c, 'M24 -38 C46 -46 46 -12 22 -14', null, '#DDBE94', 9.500); P(c, 'M24 -39 C44 -46 44 -13 22 -15', null, '#FFF0D6', 6.500);
  solid(c, 'M-28 -50 H28 C28 -26 25 -1 14 0 H-14 C-25 -1 -28 -26 -28 -50Z', ['#FFF8E8', '#FFEED2', '#EDCFA4'], -50, 0, { w: 4, ink: B, hi: 0.4, lo: 0.3 }); E(c, 0, -50, 28.500, 9.500, '#FFF9EE'); E(c, 0, -49.500, 25, 7.500, G(c, 0, -57, 0, -42, '#B06A34', '#D79A58'));
  c.save(); c.translate(0, -49); c.scale(1.7, 0.62); P(c, catShape, '#FFF6E2'); c.restore(); for (const d of [-1, 1]) E(c, d * 4.500, -49.500, 1.200, 0.900, '#8A5024'); E(c, 0, -48, 1.200, 0.800, '#8A5024');
});
export const berrySmoothie = (c, x, y) => at(c, x, y, 1, () => {
  glass(c, 26, 56, ['#FFC3D0', [0.45, '#FDAFBE'], [0.62, '#FFCF9C'], '#FB9C8C'], 0.92, () => { for (const [a, b, r, q] of [[-10, -34, 0.4, '#FFF1F2'], [8, -30, -0.3, '#FFE2C0'], [-12, -14, -0.2, '#FFE2B4'], [10, -14, 0.3, '#FFD9A6']]) E(c, a, b, 8, 4.500, q, r); });
  cream(c, 23, 56, ['#FFFAF6', '#FFE9E4', '#F8C9C6']); berry(c, 4, -80, 0.62, 0.14); lid(c, 26, 56, ['#FFF6F4', '#FFDEDF', '#F4B6BE']);
});
export const lemonSoda = (c, x, y) => at(c, x, y, 1, () => {
  glass(c, 23, 62, ['#FFE98C', [0.5, '#FBD355'], '#F2B93C'], 0.82, () => { for (const [a, b, r] of [[6, -34, 0.5], [-7, -22, -0.4], [9, -14, 0.2]]) { c.save(); c.translate(a, b); c.rotate(r); R(c, -6, -6, 12, 12, 3, 'rgba(255,248,206,.6)'); c.restore(); } });
  P(c, 'M7 -52 L12 -74 Q13 -78 17 -79 L22 -82', null, '#E2C4BC', 6); P(c, 'M6.500 -52 L11.500 -74 Q12.500 -78.500 16.500 -79.500 L21.500 -82.500', null, '#FFF6F0', 3.600); c.strokeStyle = 'rgba(255,252,232,.95)'; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -62, 23, 4.600, 0, 0, 7); c.stroke();
  c.save(); c.translate(-18, -58); E(c, 0, 1, 14.500, 14.500, B(0.3)); E(c, 0, 0, 14, 14, G(c, 0, -14, 0, 14, '#FFC94E', '#F2A22E')); E(c, 0, 0, 11.500, 11.500, '#FFF6D4'); for (let i = 0; i < 7; i++) { c.save(); c.rotate((i / 7) * Math.PI * 2); P(c, 'M0 -1.500 L-3.800 -8.800 Q0 -11 3.800 -8.800Z', '#FFD659'); c.restore(); } c.restore();
});

const rnd = (i) => { const v = Math.sin(i * 91.7 + 13.1) * 43758.5; return v - Math.floor(v); };
/** อาหารแมวเด็กที่ขายในร้านนี้จริง (ชุดเดียวกับร้านหลังก่อน) · s = ย่อ/ขยาย */
export function kittenFood(c, kind, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s);
  E(c, 0, 0.4, 12, 1.8, 'rgba(110,60,60,.28)');
  if (kind === 'bowl') {
    P(c, 'M-10 -8 Q0 -19 10 -8Z', '#B87643');
    for (let i = 0; i < 14; i++) { const a = rnd(i + 3) * 2 - 1; E(c, a * 8, -8.6 - rnd(i * 5) * (1 - Math.abs(a)) * 5.4, 2, 1.6, ['#E3A868', '#C98650', '#F0C48A'][i % 3], a); }
    P(c, 'M-12 -8.6 H12 L9.4 0 H-9.4Z', G(c, 0, -9, 0, 0, '#FFC7D6', '#F08BA8')); R(c, -12.6, -9.8, 25.2, 2.8, 1.4, '#FFE1EA'); paw(c, 0, -4.6, 0.32, '#FFF6EE');
  } else if (kind === 'fish') {
    E(c, 0, -1.6, 13, 2.6, G(c, 0, -4, 0, 1, '#FFFFFF', '#E5D3E0')); P(c, 'M-11 -6 Q-4 -13 5 -6.6 L10.6 -11 Q9.4 -6 11 -1.8 L5 -5 Q-4 -0.6 -11 -6Z', G(c, 0, -12, 0, -1, '#8FB4D2', [0.5, '#BFD8E6'], '#FFF7F0'));
    for (const i of [0, 1, 2]) P(c, `M${-3 + i * 2.8} -9.4 q1 1.6 0 2.8`, null, 'rgba(76,108,146,.6)', 0.8); E(c, -7.4, -6.8, 0.9, 0.9, '#4A4060'); E(c, 8, -1.8, 2.6, 1, '#8ACB8C', -0.3);
  } else if (kind === 'salmon') {
    E(c, 0, -1.8, 14, 3, G(c, 0, -5, 0, 1.2, '#FFFFFF', '#E5D3E0')); E(c, 0, -2.3, 11, 1.9, 'rgba(214,176,196,.4)'); P(c, 'M-12.4 -3 Q-13 -8.4 -8.6 -8 Q-5.6 -5.4 -8 -2.4Z', '#8ACB8C');
    for (const [dx, dy, k] of [[3.4, -4.4, 0.94], [-1.8, -1.6, 1]]) {   // ชิ้นแซลมอนหนา ลายไขมันขาวโค้ง
      c.save(); c.translate(dx, dy); c.scale(k, k); const p = new Path2D('M-9 -0.6 Q-10.4 -7.4 -4.6 -9.8 Q2.6 -12 8 -7.4 Q10.4 -4.6 8.6 -0.6 Q0 1.2 -9 -0.6Z');
      c.fillStyle = 'rgba(150,60,50,.22)'; c.save(); c.translate(0.5, 0.9); c.fill(p); c.restore(); c.fillStyle = G(c, 0, -11, 0, 1, '#FFB48C', [0.5, '#FF8F6B'], '#EE6F58'); c.fill(p);
      inside(c, p, () => { for (const i of [-1, 0, 1, 2]) P(c, `M${i * 4.6 - 4.4} 1 Q${i * 4.6 - 0.4} -5 ${i * 4.6 - 3.4} -12`, null, 'rgba(255,238,224,.88)', 1.15); P(c, 'M-9 -1 Q0 0.8 8.8 -1 V2 H-9Z', 'rgba(214,196,206,.85)'); }); c.restore();
    }
    E(c, 10, -4.4, 3.2, 3.2, '#FFD75E'); E(c, 10, -4.4, 2.4, 2.4, '#FFF3B4'); for (let i = 0; i < 3; i++) { const a = i * TAU / 6; P(c, `M${10 - Math.cos(a) * 2.2} ${-4.4 - Math.sin(a) * 2.2} L${10 + Math.cos(a) * 2.2} ${-4.4 + Math.sin(a) * 2.2}`, null, '#FFD75E', 0.5); }
  } else if (kind === 'cubes') {
    for (const [dx, dy, a] of [[-6.4, -10, -0.2], [6.2, -10.2, 0.24], [0, -10.6, 0.05], [-3.4, -14, 0.16], [3.6, -14.2, -0.18]]) { c.save(); c.translate(dx, dy); c.rotate(a); R(c, -3.6, -3, 7.2, 6, 1.6, G(c, 0, -3, 0, 3, '#FFB48C', '#F07C60')); for (const i of [-1, 1]) P(c, `M${i * 1.6 - 0.6} 2.4 Q${i * 1.6 + 0.6} 0 ${i * 1.6 - 0.2} -2.4`, null, 'rgba(255,238,224,.9)', 0.8); c.restore(); }
    P(c, 'M-1.4 -16.4 Q-1 -20 3 -20.6 Q3 -17 -1.4 -16.4Z', '#8ACB8C');
    P(c, 'M-12 -8.6 H12 L9.4 0 H-9.4Z', G(c, 0, -9, 0, 0, '#BDEBD8', '#7CC7AE')); R(c, -12.6, -9.8, 25.2, 2.8, 1.4, '#E2F8EE'); paw(c, 0, -4.6, 0.32, '#FFFDF2');
  } else {
    const q = kind === 'violet' ? ['#E9DEFF', '#B99CF0'] : ['#FFE0EA', '#FF9DBE'];
    P(c, 'M-9 -23 Q0 -25 9 -23 L10.4 -1 Q0 1 -10.4 -1Z', G(c, -10, 0, 10, 0, q[1], [0.32, q[0]], q[1])); P(c, 'M-9 -23 Q0 -25 9 -23 L9.2 -20.4 Q0 -22 -9.2 -20.4Z', '#FFFDF6');
    E(c, 0, -10.6, 6.8, 6.6, '#FFFBF2'); P(c, 'M-4.6 -11.6 L-4 -16 L-1 -13.6 H1 L4 -16 L4.6 -11.6 Q4.4 -7.4 0 -7.2 Q-4.4 -7.4 -4.6 -11.6Z', '#F7B77C');
    for (const d of [-1, 1]) E(c, d * 1.8, -11, 0.55, 0.7, '#5B3B3B'); E(c, 0, -9.8, 0.7, 0.5, '#E0637E'); for (const i of [-1, 0, 1]) E(c, i * 4, -3.4, 1.4, 1.1, '#D99350');
  }
  c.restore();
}
