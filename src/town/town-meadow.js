// src/town/town-meadow.js — วิวหลังเมืองแบบธรรมชาติ (ผู้ใช้ 26 ธ.ค. 2026: บ้านข้างหลังรก แย่งสายตาร้าน · ภูเขากับน้ำตกสวยแล้ว ให้เป็นพระเอก)
//   ไกล → ใกล้: เนินไกลอมหมอก + หมู่บ้านจิ๋วเป็นช่วง ๆ → เนินกลาง + ต้นไม้เว้นระยะ → เนินหน้าหลังถนน + พุ่มดอกไม้
//   พื้นเนินอบเป็นแผ่นยาวต่อกันได้ (วาดก่อนแม่น้ำ แม่น้ำจึงไหลทับเนินเต็มลำ) · ต้นไม้/บ้านเป็นภาพอบทีละกลุ่ม วางหลังแม่น้ำและเว้นช่องน้ำ
//   ยิ่งไกลยิ่งซีดอมฟ้า ทึบทุกชิ้น (ไม่โปร่งทะลุ) · ใกล้ปราสาทเป็นป่าเดิม (town-village.js)
import { GY, H } from './layout.js';
import { tree, meadow } from './town-grove.js';
import { cottage, clearing } from './town-village.js';

const TAU = Math.PI * 2, Q = 2;   // Q = ความละเอียดภาพอบ
const hash = (n) => { const s = Math.sin(n * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.ceil(w * Q); cv.height = Math.ceil(h * Q); const c = cv.getContext('2d'); c.scale(Q, Q); return [cv, c]; };
const grad = (c, y0, y1, ...s) => { const g = c.createLinearGradient(0, y0, 0, y1); s.forEach(([p, col]) => g.addColorStop(p, col)); return g; };
function glowSpot(c, x, y, rx, ry, col) { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }

// ── เนินสามชั้น · par = เลื่อนตามกล้องแค่ไหน · P = ความยาวที่ซ้ำ · y(u) = สันเนิน (u = 0..TAU ตลอดแผ่น) ──
const HILL = {
  far: { tint: 0.95, par: 0.24, P: 1500, top: 214, y: (u) => 252 - 15 * Math.sin(2 * u + 0.6) - 8 * Math.sin(5 * u + 2) - 2.5 * Math.sin(11 * u), col: [[0, '#B4DDD0'], [0.35, '#BFE3D3'], [1, '#D2EADF']], lit: 'rgba(236,250,224,.55)', dark: 'rgba(120,178,178,.20)' },
  mid: { tint: 0.72, par: 0.4, P: 1700, top: 252, y: (u) => 288 - 11 * Math.sin(2 * u + 2.2) - 6 * Math.sin(5 * u) - 2 * Math.sin(9 * u + 1), col: [[0, '#C3E6B9'], [0.4, '#C9E9BE'], [1, '#D3ECCB']], lit: 'rgba(250,253,214,.62)', dark: 'rgba(116,182,150,.20)' },
  near: { tint: 0.42, par: 0.72, P: 1900, top: 292, y: (u) => 317 - 5.5 * Math.sin(3 * u + 1) - 2.6 * Math.sin(7 * u + 2), col: [[0, '#C4E7A4'], [0.5, '#B4DE98'], [1, '#A5D68F']], lit: 'rgba(252,252,204,.6)', dark: 'rgba(104,172,120,.22)' },
};
const crest = (L, wx) => L.y((wx / L.P) * TAU);
const strips = {}, LAP = 6;   // LAP = ส่วนที่แผ่นเหลื่อมกัน (ไม่มีรอยต่อ)
function strip(k) {
  if (strips[k]) return strips[k];
  const L = HILL[k], h = H - L.top, [cv, c] = canvas(L.P + LAP, h); c.translate(0, -L.top);
  c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= L.P + LAP; x += 2) c.lineTo(x, crest(L, x)); c.lineTo(L.P + LAP, H); c.closePath();
  c.fillStyle = grad(c, L.top + 8, GY, ...L.col); c.fill(); c.save(); c.clip();
  // แสงแดดเลียสันเนิน + เงาอ่อนตามร่อง (วางซ้ำข้ามขอบให้ต่อกันได้)
  const both = (x, r, f) => { for (const o of [-L.P, 0, L.P]) if (x + o + r > 0 && x + o - r < L.P + LAP) f(x + o); };
  for (let i = 0; i < 11; i++) { const x = hash(i + 3) * L.P, r = 90 + hash(i) * 130; both(x, r, (X) => glowSpot(c, X, crest(L, x) + 3, r, 13 + hash(i + 40) * 9, L.lit)); }
  for (let i = 0; i < 9; i++) { const x = hash(i + 60) * L.P, r = 100 + hash(i + 71) * 120; both(x, r, (X) => glowSpot(c, X, crest(L, x) + 27 + hash(i + 9) * 16, r, 9 + hash(i + 5) * 6, L.dark)); }
  if (k !== 'far') for (let i = 0; i < (k === 'near' ? 90 : 46); i++) {   // ดอกไม้จิ๋วประปราย เป็นหย่อม
    const x = (hash(Math.floor(i / 6) + 100) * L.P + (hash(i + 200) - 0.5) * 90 + L.P) % L.P, y = crest(L, x) + 6 + hash(i + 300) * (k === 'near' ? 15 : 26), r = (k === 'near' ? 1.25 : 0.85) * (0.8 + hash(i) * 0.5);
    c.fillStyle = ['#FFFDF4', '#FFE9A8', '#FFD3E2'][i % 3]; both(x, r, (X) => { c.beginPath(); c.ellipse(X, y, r, r * 0.7, 0, 0, TAU); c.fill(); });
  }
  c.restore(); return (strips[k] = cv);
}
/** ย้อมเนินตามเวลา ให้กลืนกับภูเขาข้างหลัง (S = sky()) · line(x) = สันเนินพิกัดจอ · f = แรงแค่ไหน (ใกล้ = น้อยลง) */
export function duskTint(c, vw, S, f, line) {
  if (!S || S.dusk + S.night < 0.02) return;
  c.beginPath(); c.moveTo(0, H + 90); for (let x = 0; x <= vw + 8; x += 8) c.lineTo(x, line(x)); c.lineTo(vw + 8, H + 90); c.closePath();
  for (const [a, top, low] of [[S.dusk, 'rgba(214,146,130,.62)', 'rgba(206,160,176,.34)'], [S.night, 'rgba(62,64,136,.66)', 'rgba(84,90,158,.42)']]) if (a > 0.01) { c.globalAlpha = a * f; c.fillStyle = grad(c, 236, GY, [0, top], [1, low]); c.fill(); }
  c.globalAlpha = 1;
}
/** พื้นเนินหนึ่งชั้น (พิกัดจอ — ผู้เรียกยกตามกล้องแนวตั้งเท่า par) */
export function drawMeadow(c, camX, vw, k, S = null) {
  const L = HILL[k], cv = strip(k), off = camX * L.par;
  for (let i = Math.floor(off / L.P); i * L.P < off + vw; i++) c.drawImage(cv, i * L.P - off, L.top, L.P + LAP, H - L.top);
  c.fillStyle = L.col[2][1]; c.fillRect(0, H - 0.5, vw, 90);   // กล้องยกสูง (ระเบียงกังหัน) ไม่เห็นขอบล่างแผ่น
  duskTint(c, vw, S, L.tint, (x) => crest(L, x + off));
}

// ── หมู่บ้านจิ๋วบนเนินไกล: บ้าน 2–3 หลัง + ต้นไม้ อบรวมเป็นภาพเดียว ย้อมหมอกฟ้า ──
const TOWN = [[[1, -44, 0, 0.34], [0, 6, 3, 0.4], [2, 62, 1, 0.3]], [[4, -30, 1, 0.36], [3, 30, 3, 0.4]], [[5, -50, 2, 0.34], [4, 2, 0, 0.35], [0, 54, 3, 0.36]]];
const HW = 230, HH = 118, hamlets = [];
function hamlet(n) {
  if (hamlets[n]) return hamlets[n];
  const [cv, c] = canvas(HW, HH); c.translate(HW / 2, HH - 16);
  tree(c, -82, -20, 13, false, -1); tree(c, 88, -17, 11, false, 0); if (n !== 1) tree(c, 32, -33, 13, false, -2);
  for (const [k, x, y, s] of TOWN[n]) c.drawImage(cottage(k), x - 90 * s, y - 206 * s, 180 * s, 210 * s);
  for (let i = -5; i <= 5; i++) tree(c, i * 17 + 5 * Math.sin(i * 5 + n), 3 + 2 * Math.cos(i * 3), 7 + 2 * hash(i + 20 + n), false);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = grad(c, -90, 12, [0, 'rgba(196,220,240,.40)'], [0.55, 'rgba(202,226,238,.48)'], [1, 'rgba(196,228,214,.78)']); c.fillRect(-HW, -HH, HW * 2, HH * 2);
  return (hamlets[n] = cv);
}
// กลางคืน: หมู่บ้านมืดลงตามภูเขา หน้าต่างมีแสงอุ่นดวงเล็ก ๆ
const nights = [];
function hamletNight(n) {
  if (nights[n]) return nights[n];
  const [cv, c] = canvas(HW, HH); c.drawImage(hamlet(n), 0, 0, HW, HH);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(66,68,140,.56)'; c.fillRect(0, 0, HW, HH); c.globalCompositeOperation = 'source-over'; c.translate(HW / 2, HH - 16);
  for (const [k, x, y, s] of TOWN[n]) for (const [wx, wy] of k === 2 || k === 5 ? [[-34, -40], [34, -40]] : [[-32, -85], [0, -85], [32, -85], [-32, -34], [32, -34]]) {
    const X = x + wx * s, Y = y + wy * s * (k === 3 ? 0.76 : 1); glowSpot(c, X, Y, 15 * s, 15 * s, 'rgba(255,206,120,.75)'); c.fillStyle = '#FFE9A6'; c.beginPath(); c.roundRect(X - 6 * s, Y - 9 * s, 12 * s, 17 * s, 4 * s); c.fill();
  }
  return (nights[n] = cv);
}

// ── กลุ่มต้นไม้: 0 ใหญ่คู่เล็ก · 1 ต้นเดี่ยว · 2 สองต้นเตี้ย · 3 ชมพูต้นเดียว · 4 พุ่มดอกไม้เตี้ย ──
const CW = 170, CH = 170, copses = new Map();
function copse(n, mist) {
  const key = n + '|' + mist; let cv = copses.get(key); if (cv) return cv;
  let c; [cv, c] = canvas(CW, CH); c.translate(CW / 2, CH - 14);
  glowSpot(c, 0, 0, n === 4 ? 50 : 62, 8, 'rgba(84,140,120,.38)');
  if (n === 0) { tree(c, 37, -44, 24, false, 0); tree(c, -14, -84, 40, false, 1); }
  else if (n === 1) tree(c, 0, -78, 38, false, 1);
  else if (n === 2) { tree(c, -27, -50, 28, false, 0); tree(c, 27, -40, 23, false, 2); }
  else if (n === 3) tree(c, 0, -66, 33, true, 1);
  if (n === 4) for (const [x, r] of [[-28, 10], [-9, 14], [13, 12], [31, 8]]) tree(c, x, -r * 0.55, r, false);
  else for (const [x, r] of [[-20, 8], [16, 9]]) tree(c, x, -2, r, false);
  meadow(c, -16, 4, 36, n); meadow(c, 24, 3, 30, n + 2);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = `rgba(206,230,234,${mist})`; c.fillRect(-CW, -CH, CW * 2, CH * 2);
  copses.set(key, cv); return cv;
}
const put = (c, cv, x, y, w, h, foot, s, flip) => { c.save(); c.translate(x, y); c.scale(flip ? -s : s, s); c.drawImage(cv, -w / 2, foot - h, w, h); c.restore(); };
/** วางของตามช่องระยะ step บนเนิน k · fn(i, x จอ, y สันเนิน) */
function along(L, camX, vw, step, pad, fn) {
  const off = camX * L.par;
  for (let i = Math.floor((off - pad) / step); i * step < off + vw + pad; i++) { const wx = i * step + (hash(i) - 0.5) * step * 0.42; fn(i, wx - off, crest(L, wx)); }
}
/** วางตรงนี้ได้แค่ไหน (0..1): หลบป่าปราสาท + หลบลำน้ำ (hw = ครึ่งความกว้าง + ที่ว่างข้างน้ำ · up = สูงจากพื้น y) */
const room = (gap, camX, vw, par, x, y, hw, up) => { const a = clearing(camX, vw, par, x); return a > 0 ? a * gap.clear(x, hw, y - up, y + 14) : 0; };

export function drawHamlets(c, camX, vw, gap, S = null) {
  const L = HILL.far;
  along(L, camX, vw, 760, 140, (i, x, y) => {
    const a = room(gap, camX, vw, L.par, x, y, 130, 78); if (a <= 0) return;
    const n = ((i % 3) + 3) % 3, s = 0.76 + 0.1 * hash(i + 8), flip = hash(i + 2) > 0.5, dark = S ? Math.min(1, S.night + S.dusk * 0.35) : 0;
    c.globalAlpha = a; put(c, hamlet(n), x, y + 8, HW, HH, 16, s, flip);
    if (dark > 0.02) { c.globalAlpha = a * dark; put(c, hamletNight(n), x, y + 8, HW, HH, 16, s, flip); }
  });
  along(L, camX, vw, 205, 60, (i, x, y) => {   // ต้นไม้ไกลเล็ก ๆ เป็นจุดบนสันเนิน
    const a = hash(i + 31) < 0.45 ? 0 : room(gap, camX, vw, L.par, x, y, 44, 36); if (a <= 0) return;
    c.globalAlpha = a; put(c, copse(hash(i + 5) > 0.5 ? 2 : 0, 0.5), x, y + 5, CW, CH, 14, 0.24 + 0.07 * hash(i + 4), i & 1);
  });
  c.globalAlpha = 1;
}
export function drawMidGrove(c, camX, vw, gap) {
  const L = HILL.mid;
  along(L, camX, vw, 232, 80, (i, x, y) => {
    const h = hash(i + 77), a = h < 0.36 ? 0 : room(gap, camX, vw, L.par, x, y, 74, 66); if (a <= 0) return;
    c.globalAlpha = a; put(c, copse(h > 0.95 ? 3 : h > 0.7 ? 0 : h > 0.52 ? 2 : 1, 0.34), x, y + 9, CW, CH, 14, 0.46 + 0.12 * hash(i + 6), i & 1);
  });
  c.globalAlpha = 1;
}
export function drawNearGrove(c, camX, vw, gap) {
  const L = HILL.near;
  along(L, camX, vw, 318, 110, (i, x, y) => {
    const h = hash(i + 141), n = h < 0.42 ? 4 : h > 0.93 ? 3 : h > 0.66 ? 1 : 0;
    const a = room(gap, camX, vw, L.par, x, y, n === 4 ? 80 : 120, n === 4 ? 20 : 120); if (a <= 0) return;
    c.globalAlpha = a; put(c, copse(n, 0.16), x, y + 9, CW, CH, 14, n === 4 ? 0.9 : 0.74 + 0.16 * hash(i + 6), i & 1);
  });
  c.globalAlpha = 1;
}
