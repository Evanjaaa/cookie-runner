// src/town/cafe/parts.js — ชิ้นวาดพื้นฐานของลานอาหารเหมียว (โต๊ะ หุ่นยนต์) · ไม่มีเส้นขอบตัด ใช้ไล่สี + แสงเงาในเนื้อ
export const TAU = Math.PI * 2;
export function G(c, x0, y0, x1, y1, ...s) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  s.forEach((v, i) => (Array.isArray(v) ? g.addColorStop(v[0], v[1]) : g.addColorStop(i / (s.length - 1), v)));
  return g;
}
export function P(c, d, fill, stroke, w = 1) {
  const p = typeof d === 'string' ? new Path2D(d) : d;
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(p); }
  return p;
}
export function E(c, x, y, rx, ry, fill, rot = 0) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
export function R(c, x, y, w, h, r, fill) { c.fillStyle = fill; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
export function inside(c, p, fn) { c.save(); c.clip(p); fn(); c.restore(); }
export function paw(c, x, y, s, col, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  P(c, 'M0 -1 C4 -1.4 8 3 7.6 6.4 C7 9.4 3.4 8.4 0 8.4 C-3.4 8.4 -7 9.4 -7.6 6.4 C-8 3 -4 -1.4 0 -1Z', col);
  for (const [a, b, r] of [[-8, -1.4, -0.4], [-3.4, -6, -0.1], [3.4, -6, 0.1], [8, -1.4, 0.4]]) E(c, a, b, 2.5, 3.2, col, r);
  c.restore();
}
export const catShape = 'M-7 -1 C-8 -5 -7.4 -9 -6.2 -10 L-2.8 -7.2 Q0 -8 2.8 -7.2 L6.2 -10 C7.4 -9 8 -5 7 -1 C8 5 4.6 6.6 0 6.6 C-4.6 6.6 -8 5 -7 -1Z';
/** สีชุดของแต่ละโต๊ะ + หุ่นประจำโต๊ะ (ชมพู · เขียวมินต์ · ม่วงเหลือง ตามแบบผู้ใช้) */
export const THEMES = [
  { name: 'โต๊ะสตรอว์เบอร์รี', a: '#FFB0BE', a2: '#F07F98', hi: '#FFDCE3', deep: '#D7607E', b: '#FFF6E8', b2: '#F6D9C4', bot: ['#FFD3DB', '#F9A9B8', '#E5849B'], trim: ['#FFFCF4', '#FFF0DC', '#EBCFBB'], pad: '#F796AC', cloth: ['#FFC9D3', '#F49AB0'] },
  { name: 'โต๊ะมินต์', a: '#B4DDBB', a2: '#7FBB93', hi: '#DDF3DD', deep: '#569A78', b: '#FFF8EA', b2: '#F3DDC6', bot: ['#D2EFD4', '#A6D7AE', '#7DB891'], trim: ['#FFFCF4', '#FFF0DC', '#EBCFBB'], pad: '#8CCB9E', cloth: ['#C6EAC9', '#8CC79C'] },
  { name: 'โต๊ะลาเวนเดอร์', a: '#D2B8EE', a2: '#A585D2', hi: '#EADCFA', deep: '#7F60B4', b: '#FFE9A6', b2: '#F2C76B', bot: ['#E6D7F8', '#CBB1E9', '#A488CE'], trim: ['#FFF9DC', '#FFEBAF', '#EBC981'], pad: '#B497E0', cloth: ['#FFEDB4', '#F2CC74'] },
];
export const WOOD = ['#FFE4B4', '#F3C48A', '#D49A62', '#B27A4C'];
