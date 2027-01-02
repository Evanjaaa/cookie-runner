// src/town/flow.js
// ตัวช่วยเส้นโค้งของร้านที่วาดตามพิกเซลของภาพแบบ (town-restaurant.js · town-care.js)
/** เส้นโค้งลื่นผ่านทุกจุด (ความชันจากจุดข้างเคียง ยืดตามระยะจริง จึงไม่ย้วย) · first = คำสั่งแรก ('M' หรือ ' L' ต่อจากเส้นเดิม) */
export function flow(pts, first = 'M') {
  const n = pts.length, T = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / m, (b[1] - a[1]) / m]; });
  let d = `${first}${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < n; i++) { const p = pts[i - 1], q = pts[i], k = Math.hypot(q[0] - p[0], q[1] - p[1]) / 3; d += ` C${p[0] + T[i - 1][0] * k} ${p[1] + T[i - 1][1] * k} ${q[0] - T[i][0] * k} ${q[1] - T[i][1] * k} ${q[0]} ${q[1]}`; }
  return d;
}
/** กลับด้านรอบแกน x = m */
export const mir = (pts, m) => pts.map(([x, y]) => [m * 2 - x, y]);
/** ครึ่งขวากลับด้าน เดินต่อจากกลางออกขวา */
export const twin = (pts, m) => mir(pts, m).reverse();
/** ริ้วควัน/ไอน้ำ: แนวกลาง [x, y, ครึ่งกว้าง] → รูปทรงปิดขอบลื่น */
export function ribbon(mid) {
  const n = mid.length - 1, L = [], Q = [], p = new Path2D();
  mid.forEach(([px, py, w], i) => { const a = mid[Math.max(0, i - 1)], b = mid[Math.min(n, i + 1)], m = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / m, ny = (b[0] - a[0]) / m; L.push([px - nx * w, py - ny * w]); Q.unshift([px + nx * w, py + ny * w]); });
  const pts = [...L, ...Q]; p.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) p.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  p.closePath(); return p;
}
