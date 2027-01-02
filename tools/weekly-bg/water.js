// tools/weekly-bg/water.js — ต้นฉบับน้ำหน้าเวทีของด่าน 3 (ผู้ใช้ 1 ม.ค. 2027: น้ำทุกจุดเป็นแบบเดียวกัน ไม่การ์ตูน แอบสมจริงหน่อย)
//   near  = ผิวน้ำต่อจากแม่น้ำของฉากหลังลงมาถึงขอบล่างจอ (สูตรริ้วเดียวกับ paintWater แต่ใกล้กว่า ริ้วใหญ่กว่า)
//   spray = ฟองน้ำ ก้อนน้ำแตก ลำน้ำพุ่ง ใช้ร่วมกันทุกที่ (ขอบตลิ่ง ใต้แพ รอบโขดหิน น้ำพุ เกาะในฉากหลัง)
// อบใหม่ด้วย node tools/bake-weekly-bg.mjs river near | river spray
import { TAU, clamp, smooth, fbm, noise, rgb, mixc, ramp, rng, sheet } from './brush.js';
import { loop } from './river.js';
import { NEAR, SPRAY } from '/src/render/river-art.js';

const WHITE = rgb('#F6FFFE');
const TONE = ramp([[0, '#31BBCB'], [0.18, '#2BB2C6'], [0.44, '#219FB9'], [0.72, '#1A8BA8'], [1, '#157795']]);
/** ริ้วน้ำหนึ่งจุด (x หน่วยจอ · yy ในแถว · r แถว · n ลำดับ) → สี */
function ripple(x, yy, r, n, P) {
  const y = r.y + yy, s = (r.y + r.h / 2 - 190) / 132, cx = Math.round(P / (20 + 72 * s)), fx = cx / P, tall = 27 * s;
  const Y = yy / tall + n * 31.7, warp = (loop(x * fx * 2, Y * 0.9, cx * 2, n + 41) - 0.5) * 0.5;
  const A = (o, v = 0) => loop(x * fx + o, Y + v + warp, cx, n + 45), B = (o, v = 0) => loop(x * fx * 2 + o, (Y + v) * 1.9 + warp, cx * 2, n + 49), C = (o) => loop(x * fx * 4 + o, Y * 3.7 + warp * 1.6, cx * 4, n + 57);
  const a = A(0), b = B(0), c = C(0), big = loop(x * 9 / P, y * 0.021, 9, n + 53), flat = (f, d, k) => smooth(k, k * 0.24, Math.abs(f(d) - f(-d)));
  // ตรงที่คลื่นแบนทั้งสองแนว เส้นแสงจะบานเป็นแผ่นเหลี่ยม — ให้จางลง เหลือเฉพาะที่เป็นเส้นจริง (2 ม.ค. 2027)
  const thin = (f) => 0.1 + 0.9 * smooth(0.02, 0.075, Math.abs(f(0, 0.06) - f(0, -0.06)));
  const crest = Math.pow(1 - Math.abs(a * 2 - 1), 9) * 0.8 * flat(A, 0.06, 0.1) * thin(A) + Math.pow(1 - Math.abs(b * 2 - 1), 9) * 0.62 * flat(B, 0.08, 0.13) * thin(B) + Math.pow(1 - Math.abs(c * 2 - 1), 8) * 0.34 * flat(C, 0.1, 0.18);
  let co = mixc(TONE((y - 306) / 264), rgb('#0F7FA3'), 0.56 * smooth(0.52, 0.9, a) + 0.22 * smooth(0.55, 0.9, b));
  co = mixc(co, rgb('#7FE6E4'), 0.4 * (1 - 0.8 * smooth(390, 500, y)) * smooth(0.5, 0.9, big) + 0.16 * smooth(0.6, 0.95, 1 - a));
  return mixc(co, WHITE, clamp(crest * (0.3 + 0.95 * big) * 0.78));
}
export function paintNear() {
  const { Q: q, P, rows, soft } = NEAR, c = sheet(P, rows.at(-1).at + rows.at(-1).h, q), WW = c.canvas.width, img = c.createImageData(WW, c.canvas.height), D = img.data;
  rows.forEach((r, n) => {
    for (let Y = 0; Y < r.h * q; Y++) for (let X = 0; X < WW; X++) {
      const x = X / q, yy = Y / q, co = ripple(x, yy, r, n, P), i = ((Y + Math.round(r.at * q)) * WW + X) * 4;
      D[i] = co[0]; D[i + 1] = co[1]; D[i + 2] = co[2]; D[i + 3] = 255 * smooth(0, 5, yy) * smooth(0, soft, yy + 7 * (loop(x * 40 / P, yy * 0.1, 40, n + 61) - 0.5) - 1);
    }
  });
  c.putImageData(img, 0, 0); return c.canvas;
}

// ── ฟอง ──
const h3 = (x, y, s) => { let n = Math.imul(x + s * 57, 374761393) + Math.imul(y - s * 31, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** ผนังฟอง: ระยะถึงรอยต่อของเซลล์ที่ใกล้สุด (0 = บนผนัง) */
function cell(x, y, s) { const X = Math.floor(x), Y = Math.floor(y); let a = 9, b = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const dx = X + i + h3(X + i, Y + j, s) - x, dy = Y + j + h3(X + i, Y + j, s + 9) - y, d = Math.hypot(dx, dy); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }
const pixels = (w, h, q, fn) => { const c = sheet(w, h, q), W = c.canvas.width, img = c.createImageData(W, c.canvas.height); for (let Y = 0; Y < c.canvas.height; Y++) for (let X = 0; X < W; X++) { const [co, a] = fn((X + 0.5) / q, (Y + 0.5) / q), i = (Y * W + X) * 4; img.data[i] = co[0]; img.data[i + 1] = co[1]; img.data[i + 2] = co[2]; img.data[i + 3] = clamp(a) * 255; } c.putImageData(img, 0, 0); return c.canvas; };
/** แพฟองแบนบนผิวน้ำ: ใจกลางทึบ ขอบขาดเป็นลูกไม้ */
export const lace = (w, h, q, seed) => pixels(w, h, q, (x, y) => {
  const u = (x - w / 2) / (w / 2), v = (y - h / 2) / (h / 2), wob = fbm(x / 13 + seed * 7, y / 5 + seed * 3, 4), body = (1 - smooth(0.22, 0.94, Math.hypot(u, v) + (wob - 0.5) * 0.95)) * (1 - smooth(0.78, 0.97, Math.max(Math.abs(u), Math.abs(v))));
  const wx = x + 5 * (noise(x / 8 + seed, y / 4) - 0.5), wall = 1 - smooth(0.05, 0.36, cell(wx / 6.4, y / 2.7, seed)), fine = 1 - smooth(0.06, 0.42, cell(wx / 3.1, y / 1.5, seed + 3)), full = smooth(0.5, 0.95, body * (0.55 + wob * 0.9));
  return [mixc(rgb('#CDF2F5'), rgb('#FFFFFF'), clamp(0.45 + full * 0.4 + wall * 0.4 - v * 0.15)), body * clamp(0.16 + 0.62 * wall + 0.25 * fine + full)];
});
/** ก้อนน้ำแตก: แฉกน้ำพุ่งออกจากกลาง ปลายขาดเป็นหยด มีแสงเงาในเนื้อน้ำ */
export const clump = (w, h, q, seed) => {
  const cv = pixels(w, h, q, (x, y) => {
    const u = (x - w / 2) / (w / 2), v = (y - h * 0.54) / (h / 2), r = Math.hypot(u, v), an = Math.atan2(v, u), H = (a, b) => fbm(a / 5.2 + seed * 5, b / 5.2 + seed * 11, 5), n = H(x, y);
    const arm = fbm(Math.cos(an) * 2.3 + seed * 9, Math.sin(an) * 2.3 + seed * 4 + r * 0.5, 3), fine = fbm(Math.cos(an) * 6 + seed, Math.sin(an) * 6 + r * 2.2, 3), k = r + (arm - 0.5) * 1.05 + (fine - 0.5) * 0.36 + (n - 0.5) * 1;
    const a = (1 - smooth(0.3, 0.66, k)) * (1 - smooth(0.74, 0.96, r)), lit = (H(x + 1, y + 1.3) - H(x - 1, y - 1.3)) * -4.6 - v * 0.26 - u * 0.1;
    return [mixc(rgb('#8EDDE8'), rgb('#FFFFFF'), clamp(0.78 + lit)), a * (0.62 + 0.38 * smooth(0.34, 0.6, n))];
  }), c = cv.getContext('2d'), R = rng(seed * 77); c.setTransform(q, 0, 0, q, 0, 0);
  for (let i = 0; i < 46; i++) { const an = R() * TAU, d = 0.34 + R() * 0.56, z = (0.35 + R() * 0.85) * (1.15 - d * 0.6), x = w / 2 + Math.cos(an) * d * w / 2, y = h * 0.54 + Math.sin(an) * d * h * 0.44; c.fillStyle = `rgba(244,255,255,${0.55 + R() * 0.45})`; c.beginPath(); c.ellipse(x, y, z, z * (1 + R() * 0.7), an + TAU / 4, 0, TAU); c.fill(); }
  return cv;
};
/** ลำน้ำพุ่ง ต่อซ้ำแนวตั้ง: เนื้อน้ำใสมีเส้นขาวฉีกตามแรงดัน */
export const jet = (w, h, q) => pixels(w, h, q, (x, y) => {
  const e = (x - w / 2) / (w / 2), L = (n, f, s) => loop(y * n / h, x * f + 50, n, s), a = 0.5 * L(4, 0.34, 71) + 0.3 * L(9, 0.72, 72) + 0.2 * L(18, 1.3, 73), rag = L(7, 0.05 + (e > 0 ? 0.03 : 0), e > 0 ? 75 : 76), k = clamp((a - 0.3) * 1.7 + 0.36 * (1 - e * e) - 0.2 * Math.max(0, e));
  return [ramp([[0, '#1FA3BD'], [0.3, '#4CC6D6'], [0.58, '#A9E9EE'], [0.82, '#F2FEFE'], [1, '#FFFFFF']])(k), (1 - smooth(0.46, 0.8, Math.abs(e) + (rag - 0.5) * 0.36)) * (0.8 + 0.2 * k)];
});
export function paintSpray() {
  const { Q: q, list } = SPRAY, L = Object.entries(list), c = sheet(Math.max(...L.map(([, m]) => m.x + m.w)), Math.max(...L.map(([, m]) => m.y + m.h)), q);
  for (const [k, m] of L) { const im = k === 'jet' ? jet(m.w, m.h, q) : k.startsWith('lace') ? lace(m.w, m.h, q, +k.at(-1) + 1) : clump(m.w, m.h, q, +k.at(-1) + 1); c.drawImage(im, m.x, m.y, m.w, m.h); }
  return c.canvas;
}
