// src/town/picnic/props.js
// ─────────────────────────────────────────────────────────────
// ของในลานปิกนิก (ผู้ใช้ 24 ธ.ค. 2026 · แบบ "ตัวอย่างสิ่งของ" + "ตัวอย่างสิ่งของอีกอัน" + "โคมแขวนแมวพาสเทลสามสี")
//   สนามหญ้า ม้านั่ง ตะกร้าสองใบ เสื่อผ้าลายสก็อต แจกัน โต๊ะกลมเตี้ย เบาะ ป้ายโต๊ะ ถังขยะ โคมแขวน ชิงช้า เก้าอี้ไข่
// วาดตามพิกเซลของแผ่นแบบ (ย่อกว้าง 1500) แล้วย่อเข้าเมืองด้วย ref() · ไม่มีเส้นขอบตัด ใช้ไล่สี + แสงเงาในเนื้อ
// ของนิ่งอบผ่าน cached() · ของห้อย (หมุนได้) อบผ่าน bake() แล้วหมุนทั้งชิ้นรอบจุดแขวน
// ─────────────────────────────────────────────────────────────
import { cached, GY } from '../world.js';
import { G, P, E, R, inside, paw, TAU } from '../cafe/parts.js';
import { bake, put, scaleOf, rng } from './bake.js';
import { wind, drawTuft } from './trees.js';
import { X0, X1, TREES, MAT, TABLE, BENCH1, SWING, EGG, SIGNS, BIN, LANTERNS } from './spots.js';

/** วาดด้วยพิกัดของแผ่นแบบ: จุด (px, py) บนแผ่นไปอยู่ที่ 0,0 ย่อ s เท่า */
function ref(c, px, py, s, fn) { c.save(); c.scale(s, s); c.translate(-px, -py); fn(); c.restore(); }
const shadow = (c, x, y, rx, ry, a = 0.24) => { const g = c.createRadialGradient(0, 0, 0.2, 0, 0, 1); g.addColorStop(0, `rgba(44,70,22,${a})`); g.addColorStop(0.6, `rgba(44,70,22,${a * 0.6})`); g.addColorStop(1, 'rgba(44,70,22,0)'); c.save(); c.translate(x, y); c.scale(rx, ry); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };

// ── สนามหญ้า ─────────────────────────────────────────────────────
const TOP = -26, BOT = 24;   // ขอบบน/ล่างของหญ้า วัดจากเส้นเท้า
const edgeY = (x) => TOP + Math.sin(x * 0.019) * 1.7 + Math.sin(x * 0.047 + 1) * 1;
/** ความหนาของหญ้าที่ x (ปลายสองข้างมนลง) 0..1 */
const body = (x) => { const d = Math.min(x - X0, X1 - x) / 46; return d <= 0 ? 0 : d >= 1 ? 1 : Math.sqrt(1 - (1 - d) ** 2); };
const MID = 9;   // ปลายสนามมนเข้าหากันที่ระดับนี้
const lawnTop = (x) => MID + (edgeY(x) - MID) * body(x), lawnBot = (x) => MID + (BOT - MID) * body(x);
/** ระดับพื้นหญ้าที่กลีบลงไปนอนได้ตรง x (หน้า/หลังตัวน้อง) · นอกสนาม = null */
export const landAt = (x, front) => { const a = lawnTop(x) + 5, b = lawnBot(x) - 4; return x < X0 + 24 || x > X1 - 24 ? null : GY + (front ? 7 + Math.random() * (b - 7) : a + Math.random() * (2 - a)); };
const LAWN = (() => {
  const r = rng(2412), near = (x) => Math.max(0, ...TREES.map((t) => 1 - Math.abs(x - t.x) / 330));
  const blades = [], tufts = [], dots = [], petals = [], bloom = [];
  for (let x = X0 + 8; x < X1 - 8; x += 2.3 + r() * 2.4) blades.push([x, 4 + r() ** 2 * 11, (r() - 0.5) * 6, r()]);
  for (let i = 0; i < 300; i++) { const x = X0 + 26 + r() * (X1 - X0 - 52), y = TOP + 8 + r() * (BOT - TOP - 12); if (y > lawnTop(x) + 6) tufts.push([x, y, 3.4 + r() * 3.6, r()]); }
  for (let i = 0; i < 150; i++) { const x = X0 + 30 + r() * (X1 - X0 - 60), y = TOP + 9 + r() * (BOT - TOP - 14); if (y > lawnTop(x) + 6) dots.push([x, y, 0.55 + r() * 0.55, r()]); }
  for (let i = 0; i < 26; i++) { const x = X0 + 40 + r() * (X1 - X0 - 80), y = TOP + 11 + r() * (BOT - TOP - 17); bloom.push([x, y, 2.2 + r() * 1.5, r() * TAU]); }
  // กลีบคูนร่วงประปรายบนหญ้า เฉพาะใต้พุ่ม (ผู้ใช้ขอลดสีเหลืองลง 24 ธ.ค.)
  for (let i = 0; i < 560; i++) { const x = X0 + 14 + r() * (X1 - X0 - 28), y = TOP + 6 + r() ** 0.8 * (BOT - TOP - 8); if (r() < near(x) ** 1.3 * 0.86 && y > lawnTop(x) + 4 && y < lawnBot(x) - 2) petals.push([x, y, 1.15 + r() * 1.15, r() * TAU, r()]); }
  tufts.sort((a, b) => a[1] - b[1]);
  return { blades, tufts, dots, petals, bloom };
})();
const GREEN = ['#B5D870', '#8FBE4B', '#73A83C', '#5F9636'];
/** ใบหญ้าหนึ่งใบ: โคน x,y สูง h เอน lean */
const blade = (c, x, y, h, lean, col, w = 1.5) => P(c, `M${x - w * 0.5} ${y} Q${x + lean * 0.25} ${y - h * 0.6} ${x + lean} ${y - h} Q${x + lean * 0.45 + w * 0.6} ${y - h * 0.5} ${x + w * 0.5} ${y}Z`, col);
function lawnChunk(c, a, b) {
  const x0 = Math.max(X0, a - 14), x1 = Math.min(X1, b + 14), p = new Path2D();
  p.moveTo(x0, lawnTop(x0));
  for (let x = x0; x <= x1; x += 4) p.lineTo(x, lawnTop(x));
  p.lineTo(x1, lawnTop(x1)); for (let x = x1; x >= x0; x -= 3) p.lineTo(x, lawnBot(x) + Math.sin(x * 0.31) * 0.5); p.lineTo(x0, lawnBot(x0)); p.closePath();
  // ใบหญ้าหลังขอบบน (เข้มกว่า สูงกว่า)
  for (const [x, h, l, q] of LAWN.blades) if (x > a - 14 && x < b + 14) blade(c, x, lawnTop(x) + 2.4, h * body(x) + 2, l, q < 0.5 ? '#7FB044' : '#93C253');
  P(c, p, G(c, 0, TOP - 2, 0, BOT, ...GREEN));
  inside(c, p, () => {
    // เนินแสง–เงากว้าง ๆ
    for (let x = Math.floor(x0 / 118) * 118 - 118; x < x1 + 118; x += 118) { E(c, x + 30, 4 + Math.sin(x) * 5, 78, 13, 'rgba(212,236,140,.24)'); E(c, x + 88, 15 + Math.cos(x) * 4, 74, 9, 'rgba(70,122,40,.16)'); }
    c.strokeStyle = 'rgba(230,248,170,.6)'; c.lineWidth = 1.6; c.beginPath(); for (let x = x0; x <= x1; x += 4) c[x === x0 ? 'moveTo' : 'lineTo'](x, lawnTop(x) + 1.2); c.stroke();
    P(c, `M${x0} ${BOT - 4} L${x1} ${BOT - 4} L${x1} ${BOT + 2} L${x0} ${BOT + 2}Z`, G(c, 0, BOT - 4, 0, BOT, 'rgba(66,112,38,0)', 'rgba(66,112,38,.34)'));
    for (const t of TREES) if (t.x > a - 260 && t.x < b + 260) shadow(c, t.x - 26, 5, 190, 17, 0.2);   // ร่มไม้
  });
  for (const [x, y, h, q] of LAWN.tufts) if (x > a - 12 && x < b + 12) {
    const col = q < 0.4 ? 'rgba(98,150,50,.75)' : q < 0.75 ? 'rgba(160,204,90,.85)' : 'rgba(196,226,120,.8)';
    if (y > lawnBot(x) - 1) continue;
    for (const l of [-2.4, 0.2, 2.6]) blade(c, x + l * 0.5, y, h * (l === 0.2 ? 1.1 : 0.8), l, col, 1.2);
  }
  for (const [x, y, s, q] of LAWN.dots) if (x > a - 4 && x < b + 4) E(c, x, y, s, s * 0.8, q < 0.74 ? 'rgba(255,255,244,.9)' : 'rgba(255,240,150,.85)');
  for (const [x, y, s, rot, q] of LAWN.petals) if (x > a - 6 && x < b + 6) E(c, x, y, s * 1.24, s * 0.6, q < 0.3 ? '#F6C62E' : q < 0.72 ? '#FFDF4C' : '#FFF08E', rot * 0.5 - 0.8);
  for (const [x, y, s, rot] of LAWN.bloom) if (x > a - 8 && x < b + 8) {
    E(c, x + 0.4, y + s * 0.55, s * 1.05, s * 0.45, 'rgba(64,104,30,.3)');
    for (let i = 0; i < 5; i++) { const g = rot + (i / 5) * TAU; E(c, x + Math.cos(g) * s * 0.6, y + Math.sin(g) * s * 0.42, s * 0.52, s * 0.4, i % 2 ? '#FFE352' : '#FFD836'); }
    E(c, x, y, s * 0.3, s * 0.24, '#F0A41E');
  }
  // หญ้าขอบล่างเกยทางเดิน
  for (const [x, h, l, q] of LAWN.blades) if (q > 0.62 && x > Math.max(a - 8, X0 + 30) && x < Math.min(b + 8, X1 - 30)) blade(c, x + 1, lawnBot(x) + 1.6, h * 0.36 + 2.4, l * 0.5, q > 0.82 ? '#8DBE4C' : '#75A93E', 1.4);
}
const CH = 214;
export function drawLawn(c, camX, vw) {
  for (let i = Math.max(0, Math.floor((camX - X0 - 20) / CH)); X0 + i * CH < Math.min(X1, camX + vw + 20); i++) {
    const a = X0 + i * CH, b = Math.min(X1, a + CH), l = i ? a - 1 : a - 10, w = (b === X1 ? b + 10 : b + 1) - l;   // เกยกันข้างละ 1 หน่วย กันเห็นรอยต่อ
    cached(c, 'pk:lawn' + i, l, GY - 46, w, 76, (q) => { q.save(); q.translate(0, GY); lawnChunk(q, a, b); q.restore(); });
  }
}

// ── ดินใต้สนามหญ้า (ผู้ใช้ 26 ธ.ค. 2026: เลยขอบหญ้าออกไปสองข้าง ลงมาจนเกือบสุดทางเดิน ไว้วางก้อนหินเล็ก) ──
export const SOIL = [X0 - 108, X1 + 84];
const SM = 21, soilK = (x) => { const d = Math.min((x - SOIL[0]) / 100, (SOIL[1] - x) / 86); return d <= 0 ? 0 : d >= 1 ? 1 : Math.sqrt(1 - (1 - d) ** 2); };
const soilTop = (x) => SM + (-1 + Math.sin(x * 0.031) * 1.6 - SM) * soilK(x), soilBot = (x) => SM + (45.4 + Math.sin(x * 0.023) * 1.3 + Math.sin(x * 0.071 + 2) * 0.8 - SM) * soilK(x);
const GROUND = (() => {
  const r = rng(2612), grain = [], clod = [], sprout = [], petals = [], span = SOIL[1] - SOIL[0], near = (x) => Math.max(0, ...TREES.map((t) => 1 - Math.abs(x - t.x) / 300));
  const spot = () => { const x = SOIL[0] + 8 + r() * (span - 16), a = soilTop(x) + 2, b = soilBot(x) - 2; return [x, a + r() * (b - a)]; };
  for (let i = 0; i < 1500; i++) grain.push([...spot(), 0.35 + r() ** 2 * 0.9, r()]);
  for (let x = SOIL[0] + 6; x < SOIL[1] - 6; x += 3.4 + r() * 8) clod.push([x, soilBot(x) + (r() - 0.5) * 1.6, 1.2 + r() ** 2 * 2.6, r()]);
  for (let i = 0; i < 190; i++) { const [x, y] = spot(), edge = x < X0 + 10 || x > X1 - 10, d = y - lawnBot(x); if (d > 0 && r() < (edge ? 0.5 : d < 9 ? 0.5 : 0.16)) sprout.push([x, y, 2.6 + r() * 3.4, r()]); }
  for (let i = 0; i < 90; i++) { const [x, y] = spot(); if (r() < near(x) * 0.8 && y > lawnBot(x) + 2) petals.push([x, y, 1.1 + r() * 0.9, r() * TAU, r()]); }
  sprout.sort((a, b) => a[1] - b[1]);
  return { grain, clod, sprout, petals };
})();
function soilChunk(c, a, b) {
  const x0 = Math.max(SOIL[0], a - 10), x1 = Math.min(SOIL[1], b + 10), p = new Path2D(), line = (f, dy, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let x = x0; x <= x1; x += 4) c[x === x0 ? 'moveTo' : 'lineTo'](x, f(x) + dy); c.stroke(); };
  p.moveTo(x0, soilTop(x0)); for (let x = x0; x <= x1; x += 4) p.lineTo(x, soilTop(x)); p.lineTo(x1, soilTop(x1)); for (let x = x1; x >= x0; x -= 3) p.lineTo(x, soilBot(x) + Math.sin(x * 0.43) * 0.45); p.lineTo(x0, soilBot(x0)); p.closePath();
  for (const [w, o] of [[5.6, 0.08], [3.2, 0.1]]) line(soilBot, 1.2, `rgba(104,64,70,${o})`, w);   // เงาขอบดินบนทางเดิน
  for (const [x, y, s, q] of GROUND.clod) if (x > a - 5 && x < b + 5) { E(c, x + 0.3, y + s * 0.35, s * 1.05, s * 0.55, 'rgba(104,64,60,.22)'); E(c, x, y, s, s * 0.62, q < 0.5 ? '#AC7F57' : '#BB8D62'); E(c, x - s * 0.25, y - s * 0.22, s * 0.42, s * 0.2, 'rgba(240,208,164,.6)'); }
  P(c, p, G(c, 0, -2, 0, 46, '#C39A6B', [0.42, '#CDA475'], [0.74, '#BE9163'], '#A3764E'));
  inside(c, p, () => {
    for (let x = Math.floor(x0 / 92) * 92 - 92; x < x1 + 92; x += 92) { E(c, x + 24 + Math.sin(x) * 14, 33 + Math.sin(x * 1.7) * 4, 46, 6, 'rgba(238,204,156,.3)'); E(c, x + 70, 39 + Math.cos(x) * 2.5, 40, 4.6, 'rgba(126,84,52,.16)'); }
    for (const [x, y, s, q] of GROUND.grain) if (x > a - 3 && x < b + 3) E(c, x, y, s * 1.15, s * 0.8, q < 0.42 ? 'rgba(126,84,52,.42)' : q < 0.8 ? 'rgba(242,214,172,.6)' : 'rgba(156,112,76,.6)');
    for (const [w, o] of [[15, 0.1], [9, 0.12], [4, 0.14]]) line(lawnBot, 1.4, `rgba(84,62,30,${o})`, w);   // หญ้าทอดเงาลงดิน
    for (const [w, o] of [[9, 0.12], [4.4, 0.14]]) line(soilBot, -0.6, `rgba(98,62,40,${o})`, w); line(soilBot, -6.4, 'rgba(250,224,182,.26)', 2.4);
  });
  for (const [x, y, s, rot, q] of GROUND.petals) if (x > a - 5 && x < b + 5) E(c, x, y, s * 1.24, s * 0.6, q < 0.4 ? '#F6C62E' : '#FFDF4C', rot * 0.5 - 0.8);
  for (const [x, y, h, q] of GROUND.sprout) if (x > a - 8 && x < b + 8) { E(c, x, y + 0.2, 2.6, 0.8, 'rgba(84,62,30,.26)'); for (const l of [-2.6, 0.2, 2.8]) blade(c, x + l * 0.45, y, h * (l === 0.2 ? 1.15 : 0.82), l, q < 0.45 ? '#75A93E' : q < 0.8 ? '#8DBE4C' : '#A6CE62', 1.3); }
}
export function drawSoil(c, camX, vw) {
  for (let i = Math.max(0, Math.floor((camX - SOIL[0] - 12) / CH)); SOIL[0] + i * CH < Math.min(SOIL[1], camX + vw + 12); i++) {
    const a = SOIL[0] + i * CH, b = Math.min(SOIL[1], a + CH), l = i ? a - 1 : a - 6, w = (b === SOIL[1] ? b + 6 : b + 1) - l;
    cached(c, 'pk:soil' + i, l, GY - 8, w, 62, (q) => { q.save(); q.translate(0, GY); soilChunk(q, a, b); q.restore(); });
  }
}

/** หญ้ากับกลีบที่โคนต้นไม้ (วาดทับโคนต้น รากจะได้จมในหญ้า) */
export function drawTreeFeet(c, camX, vw) {
  TREES.forEach((t, i) => {
    if (t.x + 70 < camX || t.x - 70 > camX + vw) return;
    cached(c, 'pk:foot' + i, t.x - 64, GY - 26, 128, 36, (q) => {
      const r = rng(i * 57 + 11), span = [46, 40, 54][i];
      for (let n = 0; n < 58; n++) {
        const u = r() * 2 - 1, x = t.x + u * span, y = GY - 0.6 + (1 - u * u) * 2.6 + r() * 2, h = 5 + r() * 6 + (Math.abs(u) > 0.55 ? 3 : 0);
        blade(q, x, y, h, (r() - 0.5) * 6 + u * 1.6, ['#6FA23A', '#85B747', '#9CC95A', '#B7DB74'][Math.floor(r() * 4)], 1.5);
      }
      for (let n = 0; n < 6; n++) { const u = r() * 2 - 1; E(q, t.x + u * span, GY + 2 + r() * 4, 1.9, 0.95, n % 2 ? '#FFE352' : '#F8CC34', r() - 0.5); }
    });
  });
}

// ── ลายสานหวาย ────────────────────────────────────────────────────
const RATTAN = ['#F6CF93', '#E2A862', '#C98B47'], DARK = '#A8703A';
/** แถวตอกสลับฟันปลา เต็มกรอบ (ครอบด้วย inside ก่อนเรียก) */
function weave(c, x, y, w, h, rows, cols, cs = RATTAN) {
  const rh = h / rows, cw = w / cols;
  for (let j = 0; j < rows; j++) for (let i = -1; i <= cols; i++) {
    const x0 = x + i * cw + (j % 2) * cw * 0.5, y0 = y + j * rh, up = (i * 2 + j * 3) % 5 === 0;
    if (up) { R(c, x0 + cw * 0.2, y0 - rh * 0.16, cw * 0.44, rh * 1.3, rh * 0.36, G(c, x0, 0, x0 + cw * 0.6, 0, cs[1], cs[0], cs[1])); }
    else R(c, x0 + 0.8, y0 + rh * 0.07, cw - 1.6, rh * 0.86, rh * 0.4, G(c, 0, y0, 0, y0 + rh, cs[0], cs[1], cs[2]));
  }
}
/** ตอกพันขอบ (หูหิ้ว ขอบตะกร้า): ท่อนมนเรียงตามเส้น pts กว้าง w */
function wrap(c, pts, w, cs = RATTAN) {
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = DARK; c.lineWidth = w; c.beginPath(); pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.stroke();
  for (let i = 0; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [X, Y] = pts[i + 1], a = Math.atan2(Y - y, X - x), l = Math.hypot(X - x, Y - y);
    c.save(); c.translate((x + X) / 2, (y + Y) / 2); c.rotate(a); R(c, -l / 2 + 0.6, -w / 2 + 0.7, l - 1.2, w - 1.4, w * 0.34, G(c, 0, -w / 2, 0, w / 2, cs[0], cs[1], cs[2])); c.restore();
  }
}
const arc = (x, y, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });
/** ผ้าลายสก็อต: เติมลายในกรอบ x,y,w,h */
function gingham(c, x, y, w, h, n, base, stripe) {
  c.fillStyle = base; c.fillRect(x, y, w, h); c.fillStyle = stripe;
  const s = w / (n * 2);
  for (let i = 0; i < n; i++) c.fillRect(x + (i * 2 + 0.5) * s, y, s, h);
  for (let i = 0; i * 2 * s < h; i++) c.fillRect(x, y + (i * 2 + 0.5) * s, w, s);
}

// ── ตะกร้าเปิด (ขนมปัง องุ่น แอปเปิล) ──────────────────────────────────
function openBasket(c) {
  shadow(c, 0, 1, 30, 6);
  ref(c, 157, 452, 0.2, () => {
    // ฝาเปิด
    const lid = P(c, 'M46 286 C40 258 48 236 74 236 L212 238 C234 239 242 250 238 268 L228 334 L72 344 C58 330 50 306 46 286Z', G(c, 46, 236, 236, 344, '#E8B26C', '#D3954E', '#B67A40'));
    inside(c, lid, () => { wrap(c, [[60, 330], [50, 296], [47, 262], [62, 244], [92, 243], [124, 243], [156, 243], [188, 243], [216, 246], [231, 262], [228, 292], [222, 322]], 14); });
    const lin = P(c, 'M62 268 C61 254 68 250 80 250 L204 252 C218 252 224 258 222 270 L214 326 L78 330 C68 314 63 290 62 268Z', '#FFF6DC');
    inside(c, lin, () => { gingham(c, 58, 248, 172, 90, 8, '#FFF8E4', 'rgba(244,196,108,.46)'); P(c, 'M58 248 L230 248 L230 262 Q140 256 72 266 L70 336 L58 336Z', 'rgba(150,96,40,.16)'); });
    // ขนมปังสองแท่ง
    for (const [x, y, rot] of [[86, 336, -0.22], [128, 328, -0.16]]) {
      c.save(); c.translate(x, y); c.rotate(rot);
      const b = new Path2D(); b.ellipse(0, 0, 22, 44, 0, 0, TAU); P(c, b, G(c, -20, -30, 22, 24, '#FFDB98', '#EFB05C', '#CF8840'));
      inside(c, b, () => { for (const v of [-24, -6, 12]) P(c, `M-15 ${v + 5} Q0 ${v - 9} 15 ${v - 3} Q2 ${v + 1} -15 ${v + 5}Z`, '#FFEBBE'); E(c, -11, -20, 4.4, 15, 'rgba(255,248,222,.55)', 0.12); });
      c.restore();
    }
    // องุ่น
    P(c, 'M190 330 Q188 318 196 314', null, '#7C8E3C', 5);
    for (const [x, y] of [[166, 338], [182, 332], [198, 338], [160, 352], [175, 349], [190, 349], [204, 353], [168, 364], [184, 364], [198, 366], [177, 376], [190, 378]]) { E(c, x, y, 9.6, 9.6, G(c, x - 7, y - 8, x + 7, y + 8, '#B69AE6', '#8867C4', '#6A4AA6')); E(c, x - 3, y - 3.4, 2.7, 2.1, 'rgba(255,255,255,.7)'); }
    // แอปเปิล
    P(c, 'M232 336 Q230 326 236 320', null, '#8A5A36', 4.4); P(c, 'M236 332 C244 320 258 322 263 334 C254 344 242 342 236 332Z', G(c, 236, 324, 262, 342, '#A8D672', '#66A648'));
    P(c, 'M228 340 C240 332 256 340 255 356 C254 376 238 386 228 384 C218 386 200 376 199 356 C198 340 216 332 228 340Z', G(c, 206, 336, 250, 384, '#FF8578', '#EE4C4E', '#C2343F')); E(c, 213, 350, 6.4, 4, 'rgba(255,255,255,.65)', -0.7);
    // ครัวซองต์
    P(c, 'M98 372 C98 352 116 342 134 342 C152 342 164 354 162 376 Q130 384 98 372Z', G(c, 0, 342, 0, 380, '#FFD694', '#EDAA58', '#CD8640'));
    P(c, 'M114 350 Q120 362 114 378 M130 343 Q134 358 130 380 M146 347 Q146 362 150 378', null, 'rgba(188,116,46,.55)', 3);
    // ตัวตะกร้า
    const bd = P(c, 'M48 376 L268 376 L260 430 C257 446 250 452 236 452 L80 452 C64 452 56 446 54 430Z', DARK);
    inside(c, bd, () => { weave(c, 44, 386, 228, 68, 5, 7); P(c, 'M44 372 L96 372 L92 456 L44 456Z', G(c, 48, 0, 96, 0, 'rgba(110,62,26,.34)', 'rgba(110,62,26,0)')); P(c, 'M44 436 L272 436 L272 456 L44 456Z', G(c, 0, 436, 0, 454, 'rgba(110,62,26,0)', 'rgba(110,62,26,.3)')); });
    wrap(c, [[52, 377], [82, 379], [112, 379], [142, 379], [172, 379], [202, 379], [232, 379], [264, 377]], 21);
    // ผ้าเช็ดปากพาดขอบ
    const nap = P(c, 'M82 370 Q150 378 218 370 Q186 410 154 440 Q150 444 146 440 Q112 408 82 370Z', G(c, 90, 370, 170, 442, '#FFFFFF', '#FFF6EE', '#F0DDD2'));
    inside(c, nap, () => { P(c, 'M98 376 L150 432 L202 376 M108 376 L150 420 L192 376', null, 'rgba(246,160,172,.9)', 3.4); P(c, 'M150 372 L150 444', null, 'rgba(180,130,110,.16)', 5); });
  });
}
// ── ตะกร้าปิด ผูกโบว์ ────────────────────────────────────────────────
function shutBasket(c) {
  shadow(c, 0, 1, 30, 6);
  ref(c, 456, 452, 0.2, () => {
    wrap(c, arc(456, 332, 58, 62, -Math.PI, 0, 11), 14);
    const bd = P(c, 'M345 346 L567 346 L557 432 C555 446 547 452 534 452 L378 452 C364 452 357 446 355 432Z', DARK);
    inside(c, bd, () => { weave(c, 340, 352, 232, 102, 7, 7); P(c, 'M340 340 L392 340 L390 456 L340 456Z', G(c, 344, 0, 392, 0, 'rgba(110,62,26,.32)', 'rgba(110,62,26,0)')); P(c, 'M340 434 L572 434 L572 456 L340 456Z', G(c, 0, 434, 0, 454, 'rgba(110,62,26,0)', 'rgba(110,62,26,.3)')); });
    const lid = P(c, 'M340 338 C340 330 346 326 352 322 L372 309 C377 306 382 306 390 306 L522 306 C530 306 536 306 541 309 L562 323 C569 328 572 332 571 340 C570 350 564 354 555 354 L356 354 C346 354 340 348 340 338Z', DARK);
    inside(c, lid, () => { weave(c, 336, 304, 240, 32, 3, 8, ['#FFDDA8', '#EDB873', '#D79C58']); wrap(c, [[344, 344], [374, 345], [404, 345], [434, 345], [464, 345], [494, 345], [524, 345], [568, 344]], 19); });
    // หูยึด + ผ้าคาด
    for (const x of [398, 514]) E(c, x, 330, 9, 6, G(c, x - 8, 0, x + 8, 0, '#F1C182', '#C98B47'));
    const bn = P(c, 'M346 362 L566 362 L563 389 L349 389Z', G(c, 0, 360, 0, 390, '#FFFFFF', '#FFF3EC'));
    inside(c, bn, () => { c.fillStyle = 'rgba(247,170,184,.95)'; c.fillRect(340, 367, 232, 4.4); c.fillRect(340, 380, 232, 4.4); P(c, 'M340 360 L384 360 L384 392 L340 392Z', G(c, 344, 0, 384, 0, 'rgba(150,90,90,.2)', 'rgba(150,90,90,0)')); });
    bow(c, 457, 373, 1);
  });
}
function bow(c, x, y, s, cs = ['#FFD2DC', '#F9A7B8', '#E57F98']) {
  c.save(); c.translate(x, y); c.scale(s, s);
  P(c, 'M-4 6 C-16 22 -30 42 -44 60 L-30 58 L-24 68 C-12 48 -2 28 2 10Z', G(c, -40, 10, 0, 60, ...cs)); P(c, 'M4 6 C16 22 28 42 41 62 L28 60 L20 70 C10 48 2 28 -2 10Z', G(c, 0, 10, 40, 60, cs[1], cs[2]));
  P(c, 'M0 0 C-14 -20 -40 -22 -48 -14 C-52 -4 -50 12 -42 16 C-28 18 -10 10 0 2Z', G(c, -46, -18, 0, 16, ...cs)); P(c, 'M0 0 C14 -20 40 -22 50 -14 C54 -4 51 12 43 16 C28 18 10 10 0 2Z', G(c, 0, -18, 48, 16, ...cs));
  P(c, 'M-6 -1 Q-22 -7 -36 -6 M-6 3 Q-20 7 -34 8 M6 -1 Q22 -7 37 -6 M6 3 Q20 7 35 8', null, 'rgba(206,92,122,.4)', 2.4);
  R(c, -9, -9, 18, 19, 7, G(c, -8, -8, 8, 10, ...cs)); E(c, -3, -4, 3, 2.4, 'rgba(255,255,255,.6)');
  c.restore();
}

// ── เสื่อผ้า (โต๊ะ 1) + แจกันทิวลิป ─────────────────────────────────────
const MATP = { fl: [-130, 19], fr: [100, 19], br: [136, -23], bl: [-88, -23] };
const onMat = (u, v) => { const l = [MATP.fl[0] + (MATP.bl[0] - MATP.fl[0]) * v, MATP.fl[1] + (MATP.bl[1] - MATP.fl[1]) * v], r = [MATP.fr[0] + (MATP.br[0] - MATP.fr[0]) * v, MATP.fr[1] + (MATP.br[1] - MATP.fr[1]) * v]; return [l[0] + (r[0] - l[0]) * u, l[1] + (r[1] - l[1]) * u]; };
function mat(c) {
  const wob = (u, v) => { const [x, y] = onMat(u, v); return [x + Math.sin(v * 9 + u * 5) * 0.9, y + Math.sin(u * 17) * 0.8 + Math.sin(u * 7 + 1) * 0.6]; };
  const edge = []; for (let i = 0; i <= 24; i++) edge.push(wob(i / 24, 0)); for (let i = 1; i <= 8; i++) edge.push(wob(1, i / 8)); for (let i = 23; i >= 0; i--) edge.push(wob(i / 24, 1)); for (let i = 7; i > 0; i--) edge.push(wob(0, i / 8));
  const d = 'M' + edge.map((q) => q.map((n) => n.toFixed(2)).join(' ')).join(' L') + 'Z';
  c.save(); c.translate(0.6, 2.2); P(c, d, 'rgba(50,80,26,.34)'); c.restore();
  const p = P(c, d, '#FFF4F1');
  inside(c, p, () => {
    const quad = (u0, u1, v0, v1, col) => { const a = onMat(u0, v0), b = onMat(u1, v0), e = onMat(u1, v1), f = onMat(u0, v1); P(c, `M${a} L${b} L${e} L${f}Z`, col); };
    const n = 11, m = 4;
    for (let i = 0; i < n; i++) quad((i + 0.24) / n, (i + 0.78) / n, -0.05, 1.05, 'rgba(236,140,156,.42)');
    for (let j = 0; j < m; j++) quad(-0.05, 1.05, (j + 0.24) / m, (j + 0.78) / m, 'rgba(236,140,156,.42)');
    // รอยผ้ายับนุ่ม ๆ + แสงจากขวาบน
    for (const [u, w, a] of [[0.13, 0.05, 0.3], [0.37, 0.07, 0.24], [0.62, 0.05, 0.3], [0.86, 0.06, 0.26]]) { quad(u, u + w, 0, 1, `rgba(255,255,255,${a})`); quad(u + w, u + w * 1.7, 0, 1, 'rgba(176,84,104,.09)'); }
    c.fillStyle = G(c, -120, 20, 120, -24, 'rgba(178,84,110,.14)', 'rgba(255,255,255,0)', 'rgba(255,250,232,.3)'); c.fillRect(-140, -30, 290, 60);
    P(c, 'M' + edge.slice(0, 25).map((q) => q.join(' ')).join(' L'), null, 'rgba(255,255,255,.85)', 2.2);
  });
}
function tulip(c, x, y, s, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  P(c, 'M-10 6 C-14 -8 -8 -22 -1 -26 C4 -20 2 -4 -2 8Z', '#F48CA4'); P(c, 'M10 6 C14 -8 9 -21 3 -25 C-3 -18 -2 -4 2 8Z', G(c, 0, -24, 12, 6, '#FFB3C4', '#F183A0'));
  P(c, 'M0 10 C-10 8 -11 -6 -6 -16 C-3 -21 3 -21 6 -16 C11 -6 10 8 0 10Z', G(c, -8, -20, 8, 10, '#FFD0DA', '#FF9DB4', '#EC7896')); E(c, -3.4, -8, 1.8, 6, 'rgba(255,255,255,.55)', 0.14);
  c.restore();
}
const LEAFC = ['#B6DC74', '#6FAE46'];
function tulipVase(c) {
  E(c, 0.6, 0.6, 7, 1.8, 'rgba(120,60,70,.2)');
  c.lineCap = 'round';
  P(c, 'M-1 -3 Q-1.4 -16 -4.4 -28 M1.2 -3 Q1.8 -14 5 -27', null, '#83B650', 1.5);
  P(c, 'M-1 -13 C-5 -15 -10 -20 -11.4 -24.6 C-6 -24 -1.6 -19.4 -.4 -14.4Z', G(c, -11, -24, 0, -13, ...LEAFC)); P(c, 'M1.4 -13 C5 -14.6 10.4 -18.6 12.2 -23 C7 -22.8 2.4 -18.6 1 -14Z', G(c, 0, -13, 12, -23, ...LEAFC.slice().reverse()));
  tulip(c, -4.8, -29, 0.36, -0.16); tulip(c, 5.4, -28.6, 0.35, 0.2);
  const v = P(c, 'M-3 -15.4 L3 -15.4 C2.8 -13 3.4 -12 4.6 -10.4 C6 -8.4 6 -1.4 4.8 -.4 Q0 .9 -4.8 -.4 C-6 -1.4 -6 -8.4 -4.6 -10.4 C-3.4 -12 -2.8 -13 -3 -15.4Z', G(c, -6, 0, 6, 0, 'rgba(206,228,242,.82)', 'rgba(236,246,252,.5)', 'rgba(188,214,234,.78)'));
  inside(c, v, () => { c.fillStyle = 'rgba(176,214,236,.4)'; c.fillRect(-7, -8.6, 14, 10); E(c, 0, -8.6, 5.6, 1, 'rgba(255,255,255,.7)'); P(c, 'M-3.8 -8 Q-4.6 -4 -3.8 -1.4', null, 'rgba(255,255,255,.9)', 1); });
  E(c, 0, -15.4, 3.2, 0.9, 'rgba(255,255,255,.85)');
}
function cosmos(c, x, y, r, rot) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, 0.86);
  for (let i = 0; i < 8; i++) { c.save(); c.rotate((i / 8) * TAU); P(c, `M0 0 C${-r * 0.42} ${-r * 0.4} ${-r * 0.4} ${-r * 0.98} 0 ${-r} C${r * 0.4} ${-r * 0.98} ${r * 0.42} ${-r * 0.4} 0 0Z`, G(c, 0, -r, 0, 0, '#FFB9C9', '#F47F9C', '#DB5D80')); c.restore(); }
  E(c, 0, 0, r * 0.26, r * 0.26, '#F5B53A'); E(c, -r * 0.07, -r * 0.08, r * 0.1, r * 0.09, '#FFE69A');
  c.restore();
}
function cosmosVase(c) {
  E(c, 0.4, 0.4, 5, 1.4, 'rgba(120,80,60,.2)'); c.lineCap = 'round';
  P(c, 'M0 -3 Q-1 -16 -6 -25 M.6 -3 Q2.4 -13 7 -19 M-.4 -8 Q-5 -11 -8 -14', null, '#76A948', 1.2); P(c, 'M2 -11 Q6 -12 9 -10 M-1.6 -13 Q-5 -13.6 -7.4 -12', null, '#8DBB58', 1);
  E(c, -8.4, -14.6, 1.5, 1.8, '#F183A0'); cosmos(c, -6.4, -26, 5.6, -0.2); cosmos(c, 7.6, -20, 5.2, 0.3);
  const v = P(c, 'M-2 -10.8 L2 -10.8 C2 -9 2.4 -8.2 3.4 -7 C4.4 -5.6 4.2 -.8 3.4 -.2 Q0 .7 -3.4 -.2 C-4.2 -.8 -4.4 -5.6 -3.4 -7 C-2.4 -8.2 -2 -9 -2 -10.8Z', G(c, -4, 0, 4, 0, 'rgba(214,234,238,.84)', 'rgba(244,250,250,.5)', 'rgba(192,216,226,.8)'));
  inside(c, v, () => { c.fillStyle = 'rgba(176,220,228,.42)'; c.fillRect(-5, -5.6, 10, 7); P(c, 'M-2.6 -5.4 L-2.6 -1.4', null, 'rgba(255,255,255,.9)', 0.9); }); E(c, 0, -10.8, 2.4, 0.7, 'rgba(255,255,255,.9)');
}

// ── โต๊ะกลมเตี้ย (โต๊ะ 2) + เบาะ ─────────────────────────────────────────
const WD = ['#F6C489', '#E3A15E', '#C17E44'];
function roundTable(c) {
  shadow(c, 0, 0, 66, 9, 0.28);
  ref(c, 1252, 464, 0.28, () => {
    for (const [d, col] of [['M1112 398 L1146 402 L1138 432 Q1124 437 1112 431Z', '#A86A39'], ['M1392 398 L1358 402 L1366 432 Q1380 437 1392 431Z', '#A86A39']]) P(c, d, col);
    P(c, 'M1086 394 L1124 402 L1108 460 Q1090 468 1070 458Z', G(c, 1076, 0, 1120, 0, '#C98A4E', '#EDB374', '#CF8F50')); P(c, 'M1418 394 L1380 402 L1396 460 Q1414 468 1434 458Z', G(c, 1384, 0, 1430, 0, '#CF8F50', '#F3BD80', '#D2924F'));
    const side = P(c, 'M1058 364 C1060 396 1150 418 1252 418 C1354 418 1444 396 1446 364Z', G(c, 1058, 0, 1446, 0, '#B97640', '#DD9A56', '#EDB06C', '#D08C4B'));
    inside(c, side, () => P(c, 'M1050 392 Q1252 430 1454 392 L1454 424 L1050 424Z', 'rgba(140,80,36,.22)'));
    E(c, 1252, 364, 194, 46, G(c, 1080, 320, 1420, 410, '#EDB473', '#F8CD94', '#FFDDAA'));
    c.save(); c.beginPath(); c.ellipse(1252, 364, 194, 46, 0, 0, TAU); c.clip(); P(c, 'M1070 352 Q1252 316 1440 356 M1064 374 Q1252 424 1440 372', null, 'rgba(196,128,66,.32)', 3); P(c, 'M1062 372 Q1090 404 1252 408 Q1410 404 1442 374', null, 'rgba(255,240,208,.75)', 4); c.restore();
    // ผ้าลูกไม้ขอบหยัก
    const lace = new Path2D(); for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; lace.moveTo(1254 + Math.cos(a) * 152 + 17, 360 + Math.sin(a) * 28); lace.ellipse(1254 + Math.cos(a) * 152, 360 + Math.sin(a) * 28, 19, 7.4, 0, 0, TAU); } lace.ellipse(1254, 360, 154, 30, 0, 0, TAU);
    c.save(); c.translate(0, 3.4); P(c, lace, 'rgba(150,88,40,.26)'); c.restore(); P(c, lace, '#FFF7E8');
    c.save(); c.beginPath(); c.ellipse(1254, 360, 152, 29, 0, 0, TAU); c.clip(); E(c, 1300, 350, 130, 22, 'rgba(255,255,255,.8)'); c.restore();
    for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; E(c, 1254 + Math.cos(a) * 152, 360 + Math.sin(a) * 28, 5.4, 2.3, 'rgba(232,196,154,.75)'); }
    c.beginPath(); c.ellipse(1254, 360, 134, 23, 0, 0, TAU); c.setLineDash([7, 6]); c.strokeStyle = 'rgba(232,196,154,.8)'; c.lineWidth = 2.2; c.stroke(); c.setLineDash([]);
  });
}
function cushion(c) {
  shadow(c, 0, 0, 44, 7, 0.26);
  ref(c, 463, 566, 0.262, () => {
    const p = P(c, 'M330 502 C338 486 366 470 398 462 C420 456 424 444 460 444 C498 444 504 456 530 462 C566 471 592 488 598 504 C600 524 580 534 552 542 C524 552 500 570 462 572 C424 570 402 552 374 544 C346 534 326 522 330 502Z', G(c, 360, 446, 560, 572, '#FFFFFB', '#FFF4DE', '#EBD0AE'));
    inside(c, p, () => {
      P(c, 'M322 508 C350 526 392 532 420 542 C440 550 450 556 464 556 C482 556 494 548 514 540 C548 530 584 524 606 506 L606 590 L322 590Z', G(c, 0, 510, 0, 574, '#F6E0C0', '#DDB98F'));
      P(c, 'M372 512 Q420 536 428 566 M556 512 Q510 534 498 566', null, 'rgba(196,150,104,.3)', 3);
      for (const [x, y, rx, ry] of [[400, 480, 42, 13], [458, 462, 34, 11], [520, 478, 42, 13], [396, 508, 46, 12], [530, 506, 46, 12], [462, 494, 36, 13], [462, 532, 40, 14]]) E(c, x + 6, y - 3, rx, ry, 'rgba(255,255,252,.55)');
      for (const [x, y] of [[400, 492], [459, 474], [520, 490], [463, 516], [408, 524], [520, 524]]) {
        const g = c.createRadialGradient(x, y, 1, x, y, 27); g.addColorStop(0, 'rgba(190,140,92,.55)'); g.addColorStop(1, 'rgba(190,140,92,0)'); c.save(); c.translate(x, y); c.scale(1, 0.46); c.translate(-x, -y); c.fillStyle = g; c.fillRect(x - 30, y - 30, 60, 60); c.restore();
        c.lineCap = 'round'; P(c, `M${x - 20} ${y - 5} Q${x - 6} ${y - 1} ${x} ${y} Q${x + 6} ${y - 1} ${x + 20} ${y - 5} M${x} ${y} Q${x - 1} ${y + 6} ${x - 7} ${y + 11} M${x} ${y} Q${x + 1} ${y + 6} ${x + 7} ${y + 11}`, null, 'rgba(178,128,82,.42)', 2.2);
        E(c, x, y, 4, 2.6, '#E3BE93');
      }
    });
  });
}

// ── ม้านั่ง ป้าย ถังขยะ ──────────────────────────────────────────────
function bench(c) {
  shadow(c, 0, 0, 62, 7, 0.28);
  ref(c, 662, 757, 0.302, () => {
    for (const d of ['M548 700 L570 700 L563 728 Q552 732 542 726Z', 'M776 700 L754 700 L761 728 Q772 732 782 726Z']) P(c, d, '#A86A39');
    P(c, 'M512 696 L551 696 L539 752 Q520 761 502 751Z', G(c, 504, 0, 546, 0, '#C98A4E', '#EDB374', '#CF8F50')); P(c, 'M812 696 L773 696 L785 752 Q804 761 822 751Z', G(c, 776, 0, 820, 0, '#CF8F50', '#F3BD80', '#D2924F'));
    P(c, 'M500 700 L824 700 L820 710 L504 710Z', 'rgba(120,68,34,.3)');
    P(c, 'M492 686 C490 680 491 678 496 673 L505 664 C508 661 511 660 516 660 L808 660 C813 660 816 661 819 664 L828 673 C833 678 834 680 832 686 L830 693 C828 699 825 701 819 701 L505 701 C499 701 496 699 494 693Z', G(c, 0, 660, 0, 702, '#FFFDF4', '#FBEBD0', '#E8C79E'));
    P(c, 'M497 676 L507 665 Q510 662 516 662 L808 662 Q814 662 817 665 L827 676 Q820 681 662 681 Q504 681 497 676Z', G(c, 497, 0, 827, 0, '#FFF6E2', '#FFFFFA', '#FFFDF2')); P(c, 'M520 670 Q662 674 806 670', null, 'rgba(226,190,146,.5)', 2.4);
    for (const x of [526, 796]) { E(c, x, 691, 5, 4.4, '#C98A4E'); E(c, x - 1, 690, 2, 1.6, '#F3C48A'); }
  });
}
function signBoard(c, text) {
  shadow(c, -13, 0, 12, 3.4, 0.3); shadow(c, 14, 0, 12, 3.4, 0.3);
  const wd = (x, w) => G(c, x, 0, x + w, 0, '#B97C48', '#EBB67A', '#C68A52');
  P(c, 'M-17 1 L-16.4 -47 Q-13.6 -49.4 -10.4 -47 L-10 1 Q-13.4 2.6 -17 1Z', wd(-17, 7)); P(c, 'M10.4 1 L10.8 -48 Q13.8 -50.4 16.8 -48 L17.4 1 Q14 2.6 10.4 1Z', wd(10.4, 7));
  const planks = [['M-24.4 -43.4 L22.6 -44.4 Q24.6 -42.4 23.8 -38.8 Q24.6 -36.6 23.4 -35 L-23.6 -34.4 Q-25.4 -36.6 -24.6 -38.6 Q-26 -41 -24.4 -43.4Z', -44], ['M-25 -35.2 L23.4 -35.8 Q25.4 -33.6 24.6 -31 Q25.6 -28.6 24.2 -26.4 L-24.2 -25.8 Q-26 -28 -25.2 -30.4 Q-26.6 -33 -25 -35.2Z', -35.4], ['M-24 -26.6 L23.8 -27.2 Q25.8 -25 24.8 -22.6 Q25.4 -20 23.4 -18.4 L-23.2 -17.6 Q-25.2 -19.6 -24.4 -22 Q-25.6 -24.6 -24 -26.6Z', -26.8]];
  c.save(); c.translate(0.6, 1.6); for (const [d] of planks) P(c, d, 'rgba(96,56,24,.26)'); c.restore();
  for (const [d, y] of planks) {
    const p = P(c, d, G(c, 0, y, 0, y + 9.4, '#FBD5A0', '#EFB978', '#D79A5C'));
    inside(c, p, () => { P(c, `M-26 ${y + 2.8} Q-10 ${y + 1.8} 4 ${y + 3.2} T26 ${y + 2.6} M-26 ${y + 6} Q-6 ${y + 7.2} 8 ${y + 5.8} T26 ${y + 6.4}`, null, 'rgba(184,116,62,.34)', 0.7); P(c, `M-26 ${y + 1} L26 ${y + 0.6}`, null, 'rgba(255,246,216,.8)', 1.1); });
  }
  for (const x of [-13.6, 13.8]) for (const y of [-39.4, -22]) { E(c, x, y, 1.1, 1.1, '#9C6334'); E(c, x - 0.3, y - 0.3, 0.45, 0.45, '#F3CE9E'); }
  c.font = '700 15.4px "Mali", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(255,240,206,.8)'; c.fillText(text, 0, -28.6); c.fillStyle = '#6B3F22'; c.fillText(text, 0, -29.4);
}
// ถังขยะแยกสองใบ (ผู้ใช้ 26 ธ.ค. 2026): เศษอาหาร = ไม้ลายอุ้งเท้าใบเดิม · น้ำ = ถังเปียกสีฟ้าลายหยดน้ำ — ทรงเดียวกัน ฝาเปิดได้ตอนหุ่นมาเท
const BINS = {
  food: { text: 'เศษอาหาร', foot: '#A86A39', wood: ['#C98A4E', '#EDB374', '#D2924F'], base: ['#F6C489', '#CF8F50'], ink: '#8A5A36', hole: ['#5E351C', '#96592F'], flap: 'rgba(196,126,70,.5)', trim: 'rgba(160,108,66,.2)' },
  wet: { text: 'น้ำ', foot: '#4C8FA3', wood: ['#5CA6BC', '#9AD8E4', '#68B2C6'], base: ['#BCE8F0', '#66AEC2'], ink: '#3B7F97', hole: ['#235468', '#4B93AA'], flap: 'rgba(126,200,220,.5)', trim: 'rgba(70,130,150,.2)' },
};
/** ฝาแต่ละใบเปิดแค่ไหน 0..1 (index.js ตั้งตามท่าหุ่นทุกเฟรม) */
export const BIN_LID = { food: 0, wet: 0 };
const binRef = (c, fn) => ref(c, 974, 768, 0.27, fn);
function binBody(c, k) {
  const q = BINS[k];
  binRef(c, () => {
    for (const x of [922, 1024]) R(c, x - 11, 752, 22, 16, 6, q.foot);
    R(c, 903, 616, 142, 132, 8, G(c, 903, 0, 1045, 0, ...q.wood));
    R(c, 917, 620, 114, 122, 5, G(c, 917, 620, 1031, 742, '#FFFDF4', '#FCEFD8', '#EBD2B2')); P(c, 'M917 622 L1031 622 L1031 634 Q974 628 917 634Z', q.trim);
    R(c, 899, 738, 147, 20, 9, G(c, 0, 738, 0, 758, ...q.base));
    if (k === 'food') paw(c, 974, 670, 2.7, '#F9A3A8');
    else {   // หยดน้ำ
      const d = P(c, 'M974 631 C980 644 995 655 995 668 C995 680 985 687 974 687 C963 687 953 680 953 668 C953 655 968 644 974 631Z', G(c, 954, 634, 994, 687, '#BFEBF7', '#7CCBE4', '#4FA9CB'));
      inside(c, d, () => { E(c, 966, 663, 4.6, 8.6, 'rgba(255,255,255,.85)', 0.3); P(c, 'M956 678 Q974 692 994 672 L994 692 L954 692Z', 'rgba(40,120,160,.24)'); });
    }
    c.font = (k === 'food' ? '700 20.5px' : '700 24px') + ' "Mali", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = q.ink; c.fillText(q.text, 974, k === 'food' ? 723 : 725);
  });
}
function binLid(c, k) {   // ฝาโดมปิดอยู่
  const q = BINS[k];
  binRef(c, () => {
    P(c, 'M904 608 C904 568 932 546 974 546 C1016 546 1045 568 1045 608Z', G(c, 904, 546, 1045, 608, '#FFFFFA', '#FBEBD0', '#E8CBA6'));
    const m = P(c, 'M918 606 C920 580 942 566 974 566 C1006 566 1029 580 1031 606Z', k === 'food' ? G(c, 0, 566, 0, 606, '#7C4826', '#A86334') : G(c, 0, 566, 0, 606, '#2E6A80', '#4F97AE')); inside(c, m, () => P(c, 'M914 608 C918 588 940 576 974 576 C1008 576 1030 588 1036 608Z', q.flap));
    R(c, 897, 602, 154, 18, 8, G(c, 0, 602, 0, 620, '#FFFDF4', '#F2DAB8')); E(c, 930, 562, 14, 5, 'rgba(255,255,255,.8)', -0.6);
  });
}
/** ฝากำลังเปิด o 0..1: โดมหงายไปข้างหลังจนเห็นด้านใน แล้วเห็นปากถัง */
function binOpen(c, k, o) {
  const q = BINS[k];
  binRef(c, () => {
    if (o > 0.45) {   // ด้านในฝา ตั้งอยู่หลังปากถัง
      const v = Math.min(1, (o - 0.45) / 0.55), h = 30 * v, y = 606 - h * 0.86;
      E(c, 974, y, 73, h + 3, G(c, 900, y - h, 1048, y + h, '#FFFDF4', '#FBEBD0', '#E3C49C')); E(c, 974, y + 1, 63, Math.max(1, h - 3), G(c, 0, y - h, 0, y + h, '#EBD0A8', '#FFF6E4')); P(c, `M930 ${y - h * 0.5} Q950 ${y - h * 0.78} 982 ${y - h * 0.78}`, null, 'rgba(255,255,255,.75)', 5 * v);
    }
    E(c, 974, 613, 76, 16, G(c, 898, 0, 1050, 0, '#F4DDBB', '#FFFDF4', '#EED3AC')); E(c, 974, 614, 63, 11, G(c, 0, 603, 0, 626, ...q.hole));
    if (k === 'wet') { E(c, 974, 619, 50, 5.6, '#8FD3E6'); E(c, 958, 618, 18, 1.8, 'rgba(255,255,255,.7)'); }
  });
  if (o <= 0.45) { c.save(); c.translate(0, -44 * 1); c.scale(1, 1 - 1.7 * o); c.translate(0, 44); binLid(c, k); c.restore(); }
}
/** ถังสองใบ · solo = ไม่มีเงา (วาดทับตัวหุ่นที่ยืนอยู่หลังถัง) */
export function drawBins(c, camX, vw, solo) {
  for (const k of ['food', 'wet']) {
    const x = BIN[k], o = BIN_LID[k]; if (x + 30 < camX || x - 30 > camX + vw) continue;
    const open = o > 0.01;
    thing(c, `bin:${k}:${solo ? 1 : 0}${open ? 1 : 0}`, x, 60, 66, (q) => { if (!solo) shadow(q, 0, 0, 27, 6, 0.3); binBody(q, k); if (!open) binLid(q, k); });
    if (open) { c.save(); c.translate(x, GY); c.lineCap = c.lineJoin = 'round'; binOpen(c, k, o); c.restore(); }
  }
}

// ── โคมแขวน ────────────────────────────────────────────────────────
export const LAMP = {
  pink: { cap: ['#FFD0D6', '#F79FAE', '#DE7489'], ear: '#FFE2E0', glow: '255,166,190', glass: ['#FFF6EC', '#FFE0D6', '#FFC6CC'] },
  gold: { cap: ['#FFEBB2', '#F5CC74', '#D9A146'], ear: '#FFF6DA', glow: '255,206,104', glass: ['#FFFBE6', '#FFEFBE', '#FFDC8C'] },
  green: { cap: ['#D3E8B4', '#A6C883', '#7BA25E'], ear: '#FBF0D8', glow: '176,226,140', glass: ['#FBFFE8', '#EAF6C8', '#CDE8A6'] },
};
/** โคมหนึ่งดวง: 0,0 = ห่วงบน · สูง 41 */
function lantern(c, kind) {
  const L = LAMP[kind], gd = ['#FFE6A6', '#E3B158', '#B98236'];
  c.lineCap = 'round';
  c.beginPath(); c.ellipse(0, 2.6, 2.3, 2.6, 0, 0, TAU); c.strokeStyle = gd[1]; c.lineWidth = 1.2; c.stroke();
  R(c, -1, 4.8, 2, 4, 0.8, G(c, -1, 0, 1, 0, ...gd));
  // ลูกแก้ว + ซี่ทอง
  const gl = P(c, 'M-9 15.4 C-13.6 18 -14 28 -9 32.6 L9 32.6 C14 28 13.6 18 9 15.4Z', G(c, 0, 15, 0, 33, ...L.glass));
  inside(c, gl, () => {
    const g = c.createRadialGradient(0, 24, 1, 0, 24, 13); g.addColorStop(0, 'rgba(255,255,246,.98)'); g.addColorStop(0.42, 'rgba(255,240,176,.8)'); g.addColorStop(1, `rgba(${L.glow},.12)`); c.fillStyle = g; c.fillRect(-15, 12, 30, 24);
    R(c, -2.5, 19.4, 5, 9.4, 2.3, G(c, 0, 19, 0, 29, '#FFFFFF', '#FFF0B4', '#FFD978')); P(c, 'M0 28.4 L0 33', null, '#D9A146', 1.4);
    P(c, 'M-4.6 14.6 C-7.6 20 -7.6 28 -4.6 33 M4.6 14.6 C7.6 20 7.6 28 4.6 33', null, 'rgba(222,170,84,.9)', 0.95);
    P(c, 'M-10.4 19 Q-11.8 24 -10.2 28.6', null, 'rgba(255,255,255,.9)', 1.4);
  });
  P(c, 'M-9 15.4 C-13.6 18 -14 28 -9 32.6 M9 15.4 C13.6 18 14 28 9 32.6', null, '#DDA94E', 1);
  // ฐาน
  P(c, 'M-9.4 32 L9.4 32 L10.6 40 Q0 42.4 -10.6 40Z', G(c, -10, 0, 10, 0, L.cap[1], L.cap[0], L.cap[1])); P(c, 'M-10.4 38.6 Q0 41 10.4 38.6 L10.6 40.2 Q0 42.6 -10.6 40.2Z', L.cap[2]);
  R(c, -10, 31, 20, 2.4, 1.2, G(c, 0, 31, 0, 33.4, '#FFE6A6', '#D9A146')); paw(c, 0, 36, 0.27, '#8A5A3A');
  // ฝาหูแมว
  for (const d of [-1, 1]) { P(c, `M${d * 3.4} 9.8 L${d * 9.4} 5 Q${d * 10.8} 4.8 ${d * 10.8} 6.4 L${d * 11} 13Z`, G(c, 0, 5, 0, 13, L.cap[0], L.cap[1])); P(c, `M${d * 6.2} 9.6 L${d * 9.3} 6.8 L${d * 9.7} 11.4Z`, L.ear); }
  const cap = P(c, 'M-13.6 14.8 C-11.6 10.6 -6 8 0 8 C6 8 11.6 10.6 13.6 14.8 Q14 16.6 12.4 16.8 Q0 18.4 -12.4 16.8 Q-14 16.6 -13.6 14.8Z', G(c, 0, 8, 0, 17.4, ...L.cap));
  inside(c, cap, () => { P(c, 'M-14 15 Q0 17.2 14 15 L14 19 L-14 19Z', 'rgba(120,60,40,.14)'); P(c, 'M1 9.4 Q7.6 10 11 13', null, 'rgba(255,255,255,.7)', 1.3); });
}
export const LAMP_H = 41;
const lampOf = (i) => { const [x, bottom, kind, tie] = LANTERNS[i]; return { x, kind, tie, cord: tie - bottom - LAMP_H }; };
/** มุมแกว่งของโคม (ลมตัวเดียวกับช่อดอก) */
const lampTilt = (l, t) => -(wind(l.x, t - 6) * 0.11 + Math.sin(t * 0.03 + l.x) * 0.018) * Math.min(1.2, 60 / (l.cord + LAMP_H));
function cordOf(c, len) {
  c.lineCap = 'round'; P(c, `M0 -4 L0 ${len + 1}`, null, '#A7743E', 1.5); c.setLineDash([1.6, 2.2]); P(c, `M.3 -4 L.3 ${len + 1}`, null, '#F0C98E', 0.9); c.setLineDash([]);
}
/** เชือกกับโคมทั้งหมด */
export function drawLanterns(c, camX, vw, t) {
  const k = scaleOf(c);
  LANTERNS.forEach((_, i) => {
    const l = lampOf(i); if (l.x < camX - 40 || l.x > camX + vw + 40) return;
    c.save(); c.translate(l.x, GY - l.tie); c.rotate(lampTilt(l, t)); cordOf(c, l.cord);
    c.translate(0, l.cord); put(c, bake('pk:lamp' + l.kind, [-17, -2, 34, 46], k, (q) => lantern(q, l.kind))); c.restore();
    drawTuft(c, l.x, GY - l.tie - 3, i, t);   // ใบกับดอกปิดปลายเชือกที่ผูกกับกิ่ง
  });
}
/** แสงของโคมแต่ละดวง: fn(x, y, 'r,g,b') ที่กลางลูกแก้วตอนนี้ */
export function eachLamp(camX, vw, t, fn) {
  LANTERNS.forEach((_, i) => { const l = lampOf(i); if (l.x < camX - 190 || l.x > camX + vw + 190) return; const a = lampTilt(l, t), d = l.cord + 24; fn(l.x - Math.sin(a) * d, GY - l.tie + Math.cos(a) * d, LAMP[l.kind].glow); });
}

// ── ชิงช้าไม้ ──────────────────────────────────────────────────────
function plaid(c, w, h, cs) {   // หมอนลายตาราง
  const p = P(c, `M${-w} ${-h} Q0 ${-h + 2.4} ${w} ${-h} Q${w - 2} 0 ${w} ${h} Q0 ${h - 2.4} ${-w} ${h} Q${-w + 2} 0 ${-w} ${-h}Z`, cs[0]);
  inside(c, p, () => {
    for (const v of [-0.62, 0, 0.62]) { c.fillStyle = cs[1]; c.fillRect(v * w - w * 0.17, -h - 1, w * 0.34, h * 2 + 2); c.fillRect(-w - 1, v * h - h * 0.17, w * 2 + 2, h * 0.34); }
    for (const v of [-0.3, 0.32]) { c.fillStyle = cs[2]; c.fillRect(v * w - 0.4, -h - 1, 0.8, h * 2 + 2); c.fillRect(-w - 1, v * h - 0.4, w * 2 + 2, 0.8); }
    c.fillStyle = G(c, -w, h, w, -h, 'rgba(90,40,30,.24)', 'rgba(90,40,30,0)', 'rgba(255,255,240,.3)'); c.fillRect(-w - 1, -h - 1, w * 2 + 2, h * 2 + 2);
  });
}
/** 0,0 = กลางเบาะ (ที่นั่ง) */
function swingSeat(c) {
  const bar = (x, y, w, h, r = 1.6) => R(c, x, y, w, h, r, G(c, x, y, x + (w > h ? 0 : w), y + (w > h ? h : 0), '#FBD3A2', '#E2A169', '#BD7A48'));
  // พนัก
  bar(-37, -30, 74, 6.4, 2); for (const x of [-36, -17.5, 13, 31.4]) bar(x, -26, 5, 28);
  for (const x of [-27.6, -9, 5, 22]) bar(x, -25, 2.6, 26, 1);
  // หมอนพิงสามใบ
  c.save(); c.translate(0, -11.4); plaid(c, 13.4, 13, ['#FFF1EC', 'rgba(236,140,156,.5)', 'rgba(204,84,110,.5)']); c.restore();
  const olive = ['#F6CF92', 'rgba(104,132,78,.62)', 'rgba(224,104,74,.8)'];
  c.save(); c.translate(-30.4, -11); c.rotate(-0.24); plaid(c, 14.6, 13, olive); c.restore(); c.save(); c.translate(30.4, -11); c.rotate(0.24); plaid(c, 14.6, 13, olive); c.restore();
  // เบาะ
  const cu = P(c, 'M-45 -.6 Q-46.4 -3.6 -42 -4 Q0 -6 42 -4 Q46.4 -3.6 45 -.6 L45.6 9 Q0 12.4 -45.6 9Z', G(c, 0, -5, 0, 11, '#FFFFFF', '#FFF9F2', '#EBD9D2'));
  inside(c, cu, () => { P(c, 'M-46 1.6 Q0 4.6 46 1.6', null, 'rgba(206,170,160,.6)', 0.9); P(c, 'M-22 3.4 Q-21 7 -22.4 10 M24 3.4 Q23 7 24.4 10', null, 'rgba(206,170,160,.4)', 0.9); });
  // โครงที่นั่ง + เท้าแขน
  bar(-50, 8, 100, 8.6, 2.2); bar(-52, -15, 6.4, 32, 2); bar(45.6, -15, 6.4, 32, 2); bar(-52.6, -17.6, 8, 4.6, 2); bar(44.6, -17.6, 8, 4.6, 2);
  for (const x of [-48.8, 48.8]) { E(c, x, -18.6, 1.8, 1.8, '#E8E4DE'); E(c, x - 0.5, -19.2, 0.7, 0.7, '#fff'); }
}
/** เชือกฟั่นจาก y0 ถึง y1 */
function twist(c, x0, y0, x1, y1, w = 2.6) {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / 3.4)), a = Math.atan2(y1 - y0, x1 - x0);
  c.lineCap = 'round'; P(c, `M${x0} ${y0} L${x1} ${y1}`, null, '#B98448', w);
  for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; c.save(); c.translate(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u); c.rotate(a + 0.62); E(c, 0, 0, w * 0.62, w * 0.27, '#F3CE94'); c.restore(); }
}
/** ชิงช้า/เก้าอี้ไข่แกว่งเบา ๆ ตลอด · on = มีคนนั่ง (แกว่งแรงขึ้นนิดหนึ่ง) → มุม (rad) */
export function rock(id, t, on = 0) {
  const s = id === 'swing' ? SWING : EGG, w = wind(s.x, t - 8);
  return id === 'swing' ? Math.sin(t * 0.038) * (0.028 + on * 0.05) + w * 0.02 : Math.sin(t * 0.031 + 1.2) * (0.034 + on * 0.044) + w * 0.026;
}
/** ชิงช้ารวมเชือก: c อยู่ที่จุดแขวน หมุนแล้ว */
export function drawSwing(c, k) {
  const L = SWING.L;
  put(c, bake('pk:swing', [-58, -14, 116, L + 34], k, (q) => {
    twist(q, -45, -8, -48.8, L - 20); twist(q, 45, -8, 48.8, L - 20);
    for (const x of [-45, 45]) { q.strokeStyle = '#B98448'; q.lineWidth = 3; q.beginPath(); q.ellipse(x, -7, 4, 6, 0, 0, TAU); q.stroke(); q.strokeStyle = '#F3CE94'; q.lineWidth = 1.2; q.stroke(); }
    q.translate(0, L); swingSeat(q);
  }));
}

// ── เก้าอี้ไข่หวาย ───────────────────────────────────────────────────
/** พิกัดแผ่นแบบ: ห่วงบน (1316, 214) ที่นั่ง y ≈ 402 → 0,0 = กลางที่นั่ง */
const EGG_S = 0.44, EGG_TOP = (402 - 214) * EGG_S;
const cub = (a, b, d, e, n) => Array.from({ length: n }, (_, i) => { const u = i / n, v = 1 - u; return [0, 1].map((q) => v ** 3 * a[q] + 3 * v * v * u * b[q] + 3 * v * u * u * d[q] + u ** 3 * e[q]); });
const EGGLIP = [...cub([1312, 226], [1356, 226], [1376, 280], [1376, 338], 16), ...cub([1376, 338], [1376, 400], [1346, 448], [1296, 448], 16), ...cub([1296, 448], [1240, 448], [1210, 406], [1210, 346], 16), ...cub([1210, 346], [1210, 280], [1262, 226], [1312, 226], 16)];
/** ขอบหวายฟั่น: เส้นลื่นตาม pts กว้าง w มีเกลียวเฉียงอยู่ในเนื้อ */
function lip(c, pts, w) {
  c.lineCap = c.lineJoin = 'round'; const line = (col, lw, ox = 0, oy = 0) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0] + ox, q[1] + oy)); c.stroke(); };
  line('#A8703A', w + 1.6); line('#DFA15C', w); line('#F3C68A', w * 0.5, 0.6, -1.2);
  for (let i = 0; i < pts.length - 1; i++) { const [x, y] = pts[i], [X, Y] = pts[i + 1], g = Math.atan2(Y - y, X - x); c.save(); c.translate((x + X) / 2, (y + Y) / 2); c.rotate(g + 0.9); P(c, `M${-w * 0.5} 0 Q0 ${-w * 0.16} ${w * 0.5} 0`, null, 'rgba(150,92,42,.55)', 1.5); c.restore(); }
}
/** เบาะนวม: ช่องข้าวหลามตัดพอง ๆ ร่องลึกตามตะเข็บ */
function quilt(c, p) {
  P(c, p, '#DDD2CC');
  inside(c, p, () => {
    const ax = [39, -13], bx = [15, 32], at = (i, j) => [1216 + i * ax[0] + j * bx[0], 344 + i * ax[1] + j * bx[1] + Math.sin(i * 0.9) * 4];
    for (let j = -2; j < 5; j++) for (let i = -2; i < 6; i++) {
      const q = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], k = 0.1, bul = (u, v) => [(u[0] + v[0]) / 2 + ((u[0] + v[0]) / 2 - m[0]) * k, (u[1] + v[1]) / 2 + ((u[1] + v[1]) / 2 - m[1]) * k];
      const g = c.createRadialGradient(m[0] + 5, m[1] - 8, 2, m[0], m[1], 27); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.56, '#FCF9F7'); g.addColorStop(1, '#E4DAD5');
      P(c, `M${q[0]} Q${bul(q[0], q[1])} ${q[1]} Q${bul(q[1], q[2])} ${q[2]} Q${bul(q[2], q[3])} ${q[3]} Q${bul(q[3], q[0])} ${q[0]}Z`, g, 'rgba(188,172,164,.5)', 1.3);
    }
    P(c, 'M1206 330 L1254 330 Q1230 390 1262 452 L1206 452Z', G(c, 1210, 0, 1262, 0, 'rgba(120,90,80,.2)', 'rgba(120,90,80,0)'));
  });
}
function eggBack(c) {
  ref(c, 1308, 402, EGG_S, () => {
    // เปลือกนอกด้านขวา (หลังไข่)
    const sh = P(c, 'M1312 226 C1366 226 1404 290 1409 356 C1413 414 1384 457 1336 455 C1290 452 1262 440 1256 420 L1300 240Z', G(c, 1330, 230, 1408, 440, '#F6C98A', '#DE9F58', '#B0713A'));
    inside(c, sh, () => { for (let i = 0; i < 16; i++) P(c, `M${1322 + i * 1.6} ${230 + i * 14.6} Q1378 ${232 + i * 15.4} 1420 ${254 + i * 15}`, null, i % 2 ? 'rgba(255,228,180,.62)' : 'rgba(150,88,40,.4)', 4.6); for (let i = 0; i < 5; i++) P(c, `M${1326 + i * 15} 224 Q${1380 + i * 9} 330 ${1340 + i * 12} 458`, null, 'rgba(140,82,38,.26)', 2.4); P(c, 'M1376 300 Q1392 380 1352 456 L1420 456 L1420 300Z', G(c, 1372, 0, 1412, 0, 'rgba(110,62,26,0)', 'rgba(110,62,26,.26)')); });
    // ปากไข่ + ผนังใน
    const op = new Path2D('M' + EGGLIP.map((q) => q.join(' ')).join(' L') + 'Z');
    P(c, op, G(c, 1220, 240, 1370, 440, '#CF9250', '#B4743A', '#9A5E2E'));
    inside(c, op, () => {
      for (let i = 0; i < 17; i++) P(c, `M1200 ${238 + i * 13.4} Q1296 ${214 + i * 14} 1384 ${238 + i * 13.4}`, null, i % 2 ? 'rgba(246,200,136,.58)' : 'rgba(126,72,32,.36)', 4.6);
      for (let i = 0; i < 11; i++) P(c, `M${1312 - (5 - i) * 5} 222 Q${1296 - (5 - i) * 26} 330 ${1296 - (5 - i) * 15} 452`, null, 'rgba(120,68,30,.3)', 2.2);
      P(c, 'M1312 226 C1356 226 1376 280 1376 338 L1326 330 C1330 280 1326 250 1312 226Z', 'rgba(92,50,22,.26)'); P(c, 'M1206 226 L1376 226 L1376 262 Q1290 236 1206 300Z', 'rgba(92,50,22,.2)');
      c.save(); c.translate(-3, -5); P(c, 'M1218 392 C1222 356 1254 326 1288 314 C1322 300 1360 302 1378 314 L1382 380 C1362 430 1320 456 1290 456 C1250 456 1216 428 1218 392Z', 'rgba(84,46,20,.3)'); c.restore();
      quilt(c, new Path2D('M1212 396 C1214 372 1226 364 1236 356 C1240 342 1254 334 1268 330 C1280 316 1296 314 1308 312 C1326 302 1356 302 1380 312 L1382 384 C1362 432 1320 456 1290 456 C1250 456 1210 428 1212 396Z'));
    });
    lip(c, EGGLIP.concat([EGGLIP[0]]), 9.4);
    c.beginPath(); c.ellipse(1313, 216, 6, 8, 0, 0, TAU); c.strokeStyle = '#A8703A'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#F3C68A'; c.lineWidth = 2; c.stroke();
  });
}
/** ชั้นหน้า: เบาะหน้า + ขอบล่างของไข่ + ผ้าคลุมห้อย (ทับตัวน้องที่นั่งอยู่) */
function eggFront(c) {
  ref(c, 1308, 402, EGG_S, () => {
    const op = new Path2D('M' + EGGLIP.map((q) => q.join(' ')).join(' L') + 'Z');
    inside(c, op, () => quilt(c, new Path2D('M1206 404 C1226 398 1244 410 1262 408 C1282 416 1312 416 1330 408 C1348 408 1362 398 1384 384 L1384 460 L1206 460Z')));
    lip(c, EGGLIP.slice(18, 45), 9.4);
    const cl = P(c, 'M1228 400 C1238 404 1246 402 1254 406 C1268 414 1288 414 1300 408 C1306 408 1312 406 1318 404 C1322 422 1316 444 1322 466 C1316 474 1310 468 1303 470 C1297 480 1288 474 1281 480 C1274 488 1266 480 1258 482 C1251 484 1244 474 1236 474 C1226 452 1234 424 1228 400Z', G(c, 1230, 400, 1316, 486, '#FFFFFF', '#F8F3F0', '#DDD1CB'));
    inside(c, cl, () => {
      for (const [x, w, a] of [[1244, 9, 0.5], [1268, 11, 0.42], [1293, 9, 0.5], [1311, 8, 0.4]]) P(c, `M${x} 398 Q${x + 5} 440 ${x - 3} 490 L${x + w} 490 Q${x + w + 5} 440 ${x + w * 0.4} 398Z`, G(c, x - 2, 0, x + w + 4, 0, 'rgba(176,158,150,0)', `rgba(176,158,150,${a})`, 'rgba(176,158,150,0)'));
      P(c, 'M1232 462 Q1240 470 1250 472 Q1262 474 1272 472 Q1290 470 1302 462 Q1312 462 1322 456 L1322 462 Q1312 466 1303 467 Q1292 476 1273 477 Q1260 480 1249 477 Q1240 474 1234 468Z', 'rgba(244,170,186,.55)');
    });
  });
}
export function drawEgg(c, k) {
  const L = EGG.L;
  put(c, bake('pk:egg', [-47, -14, 94, L + 52], k, (q) => {
    twist(q, 0, -10, 2, L - EGG_TOP + 2, 3); q.strokeStyle = '#B98448'; q.lineWidth = 3; q.beginPath(); q.ellipse(0, -7, 4, 6, 0, 0, TAU); q.stroke(); q.strokeStyle = '#F3CE94'; q.lineWidth = 1.2; q.stroke();
    q.translate(0, L); eggBack(q); eggFront(q);
  }));
}
/** ขอบหน้าเก้าอี้ไข่ ทับน้องที่นั่ง · c อยู่ที่จุดแขวน หมุนแล้ว */
export function drawEggFront(c, k) { put(c, bake('pk:eggF', [-48, EGG.L - 24, 96, 62], k, (q) => { q.translate(0, EGG.L); eggFront(q); })); }

// ── วางลงเมือง ────────────────────────────────────────────────────────
const thing = (c, key, x, w, up, draw, y = GY) => cached(c, 'pk:' + key, x - w / 2, y - up, w, up + 12, (q) => { q.save(); q.translate(x, y); q.lineCap = q.lineJoin = 'round'; draw(q); q.restore(); });
/** แถวหลัง: ป้าย ตะกร้า ม้านั่ง ถังขยะ (หลังตัวน้องกับหุ่น) */
export function drawPropsBack(c, camX, vw) {
  const see = (x, w) => x + w / 2 > camX && x - w / 2 < camX + vw;
  if (see(BENCH1.x, 130)) thing(c, 'bench', BENCH1.x, 130, 40, bench);
  if (see(MAT.x - 116, 64)) thing(c, 'bask1', MAT.x - 116, 64, 54, openBasket, GY - 17);
  if (see(MAT.x - 24, 64)) thing(c, 'bask2', MAT.x - 24, 64, 48, shutBasket, GY - 21);
  SIGNS.forEach((s, i) => { if (see(s.x, 64)) thing(c, 'sign' + i, s.x, 64, 58, (q) => signBoard(q, s.text), GY - 8); });
  drawBins(c, camX, vw);
}
/** โต๊ะ: ผ้าปู + แจกัน / โต๊ะกลม + เบาะ (ทับทางเดินหุ่น) */
export function drawTables(c, camX, vw) {
  const see = (x, w) => x + w / 2 > camX && x - w / 2 < camX + vw;
  if (see(MAT.x, 300)) cached(c, 'pk:mat', MAT.x - 140, GY - 32, 290, 60, (q) => { q.save(); q.translate(MAT.x, GY); q.lineJoin = 'round'; mat(q); q.restore(); });
  if (see(TABLE.x, 260)) {
    for (const d of [-1, 1]) thing(c, 'cush' + d, TABLE.x + d * TABLE.dx, 100, 40, cushion, GY + 3);
    thing(c, 'table', TABLE.x, 150, 48, roundTable, GY + 4);
  }
}
/** แจกันกลางโต๊ะ (วาดก่อนจาน) */
export function drawVases(c, camX, vw) {
  if (MAT.x + 40 > camX && MAT.x - 40 < camX + vw) thing(c, 'vase1', MAT.x + 5, 40, 44, tulipVase, GY - 13);
  if (TABLE.x + 40 > camX && TABLE.x - 40 < camX + vw) thing(c, 'vase2', TABLE.x + 2, 40, 40, cosmosVase, GY - 30);
}
export const _art = { soilChunk, openBasket, shutBasket, mat, tulipVase, cosmosVase, roundTable, cushion, bench, signBoard, lantern, swingSeat, eggBack, eggFront, lawnChunk };
