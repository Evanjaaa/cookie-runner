// src/render/thief-vine.js
// ─────────────────────────────────────────────────────────────
// เถาวัลย์ที่เจ้ากล้วยจอมซนโหน (มินิเกมด่าน 2) — แบบใหม่ ผู้ใช้ขอ 2 ม.ค. 2027 "เถาวัลย์สไตล์ลายเส้นใหม่"
// ภาษาเดียวกับเถาในฉากป่า (tools/weekly-bg/jungle.js): ไม่มีเส้นขอบ ระบายซ้อนชั้นไล่แสงจากบนซ้าย ใบรูปหัวใจสองสี
// เถาหลัก + เถาเส้นเล็กพันเกลียวรอบ + มือเกาะม้วนปลาย · ก้านวาดสดทุกเฟรม (โค้งตามแรงเหวี่ยงจริง) ใบเป็นภาพเล็กที่วาดไว้ครั้งเดียว
//
//   drawVine(c, x0, y0, x1, y1, { rot, tail, bow, held, f })
//   (x0, y0) จุดแขวน → (x1, y1) มือที่จับ · rot = เอียงของตัว (เถาช่วงที่กำอยู่หักตามมือ) · tail = ปลายสะบัดไปทางไหน · bow = เถาแอ่นกี่หน่วย · held = มีมือกำอยู่
// ─────────────────────────────────────────────────────────────
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const hash = (n) => { const v = Math.sin(n * 91.7 + 3.1) * 43758.5453; return v - Math.floor(v); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ramp = (list) => { const L = list.map(([k, h]) => [k, rgb(h)]); return (v) => { v = clamp(v); let i = 1; while (i < L.length - 1 && L[i][0] < v) i++; const [a, p] = L[i - 1], [b, q] = L[i], t = clamp((v - a) / (b - a)); return p.map((n, j) => Math.round(mix(n, q[j], t))); }; };
const css = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
/** ชุดสีเดียวกับเถาในฉากหลัง แต่ช่วงกลางสดขึ้นนิดหนึ่ง เถาเส้นนี้เป็นพระเอก ต้องเด่นกว่าเถาข้างหลัง */
const VINE = ramp([[0, '#17553A'], [0.3, '#3A8A3C'], [0.6, '#80C048'], [0.85, '#C4E66C'], [1, '#EEFAA8']]);
const TWIG = ramp([[0, '#2A5B2E'], [0.35, '#5E8F34'], [0.65, '#A5C64A'], [1, '#F0F7A4']]);
const LEAF = ramp([[0, '#0A4C40'], [0.2, '#0F6E4E'], [0.42, '#1F9A58'], [0.62, '#52C25C'], [0.8, '#9CE064'], [1, '#F0FA94']]);

// ── ใบ ── วาดครั้งเดียวที่ S จุดต่อหนึ่งขนาดใบ แล้วย่อ/หมุนใช้ซ้ำ
const S = 110, TONES = [-0.16, -0.05, 0.05, 0.14];
let leaves = null;
function heart(c, s, lit) {
  const z = (l) => css(LEAF(l + lit)), lin = (x0, y0, x1, y1, list) => { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [k, v] of list) g.addColorStop(k, v); return g; };
  c.lineCap = 'round'; c.strokeStyle = z(0.46); c.lineWidth = s * 0.075; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, s * 0.34); c.stroke();
  for (const g of [-1, 1]) {
    c.beginPath(); c.moveTo(0, s * 0.3); c.bezierCurveTo(g * s * 0.16, s * 0.08, g * s * 0.54, s * 0.12, g * s * 0.48, s * 0.5); c.bezierCurveTo(g * s * 0.44, s * 0.8, g * s * 0.14, s * 0.96, 0, s * 1.2); c.closePath();
    c.fillStyle = g < 0 ? lin(0, 0, -s * 0.2, s * 1.1, [[0, z(0.6)], [0.5, z(0.77)], [1, z(0.95)]]) : lin(0, 0, s * 0.2, s * 1.1, [[0, z(0.3)], [0.55, z(0.49)], [1, z(0.68)]]); c.fill();
    // ขอบใบรับแสง / ขอบใบเงา อยู่ในเนื้อใบ
    c.save(); c.clip(); c.strokeStyle = g < 0 ? 'rgba(247,255,190,.5)' : 'rgba(8,66,52,.28)'; c.lineWidth = s * 0.055; c.stroke(); c.restore();
  }
  c.strokeStyle = 'rgba(236,250,180,.85)'; c.lineWidth = s * 0.04; c.beginPath(); c.moveTo(0, s * 0.28); c.lineTo(0, s * 1.06); c.stroke();
  c.strokeStyle = 'rgba(236,250,180,.4)'; c.lineWidth = s * 0.022; for (const g of [-1, 1]) for (const v of [0.46, 0.64, 0.8]) { const w = 0.34 - (v - 0.46) * 0.5; c.beginPath(); c.moveTo(0, s * (v + 0.05)); c.quadraticCurveTo(g * s * w * 0.5, s * v, g * s * w, s * (v + 0.03)); c.stroke(); }
}
function sprites() {
  return (leaves ??= TONES.map((lit) => { const cv = document.createElement('canvas'); cv.width = Math.ceil(S * 1.16); cv.height = Math.ceil(S * 1.3); const c = cv.getContext('2d'); c.translate(cv.width / 2, S * 0.04); heart(c, S, lit); return cv; }));
}
/** ก้านใบที่ (x, y) ปลายชี้มุม a (0 = ลง บวก = ไปขวา) ขนาด s */
export function heartLeaf(c, x, y, s, a, tone, fold = 1) { const cv = sprites()[tone], k = s / S; c.save(); c.translate(x, y); c.rotate(-a); c.scale(k * fold, k); c.drawImage(cv, -cv.width / 2, -S * 0.04); c.restore(); }

// ── ก้าน ──
const LAYERS = [[0.1, 1, 0.16], [0.4, 0.84, 0], [0.66, 0.52, -0.2], [0.93, 0.17, -0.34]];      // [สว่าง, กว้าง, เยื้องหาเงา] ชั้นล่าง → บน
/** ท่อนเถาระบายไล่แสง · P = จุดเรียงกัน · W(i) = ครึ่งความหนา · a–b = ช่วงที่วาด */
function stem(c, P, W, tone, a, b, lit = 0) {
  if (b - a < 1) return;
  for (const [l, k, o] of LAYERS) {
    const L = [], R = [];
    for (let i = a; i <= b; i++) {
      const g = P[Math.max(0, i - 1)], h = P[Math.min(P.length - 1, i + 1)], d = Math.hypot(h[0] - g[0], h[1] - g[1]) || 1, nx = -(h[1] - g[1]) / d, ny = (h[0] - g[0]) / d, w = W(i), m = w * k * (l > 0.9 ? 0.75 + 0.5 * hash(i * 1.7) : 1), x = P[i][0] + o * w, y = P[i][1] + o * w;
      L.push([x + nx * m, y + ny * m]); R.push([x - nx * m, y - ny * m]);
    }
    c.beginPath(); for (const p of L) c.lineTo(p[0], p[1]); for (let i = R.length - 1; i >= 0; i--) c.lineTo(R[i][0], R[i][1]); c.closePath(); c.fillStyle = css(tone(l + lit)); c.fill();
  }
}
/** มือเกาะม้วนเป็นก้นหอย */
function curl(c, x, y, dir, a, size, f) {
  c.save(); c.translate(x, y); c.rotate(a + 0.07 * Math.sin(f)); c.scale(dir, 1); c.lineCap = c.lineJoin = 'round';
  const path = () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(size * 0.7, -size * 0.5, size * 1.15, size * 0.1); for (let i = 1; i <= 16; i++) { const t = i / 16, r = size * 0.42 * (1 - t * 0.78), q = -0.3 + t * 4.9; c.lineTo(size * 0.78 + Math.cos(q) * r, size * 0.24 + Math.sin(q) * r); } };
  c.strokeStyle = css(VINE(0.28)); c.lineWidth = 1.9; path(); c.stroke(); c.translate(-0.25, -0.3); c.strokeStyle = css(VINE(0.78)); c.lineWidth = 1; path(); c.stroke(); c.restore();
}

export function drawVine(c, x0, y0, x1, y1, { rot = 0, tail = 0, bow = 0, held = false, f = 0 } = {}) {
  // แนวเถา: จุดแขวน → ช่วงที่มือกำ (หักตามตัว) → ปลายห้อยสะบัด
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, s = Math.sin(rot), q = Math.cos(rot), grip = held ? 13 : 0, tx = held ? mix(ux, -s, 0.7) : ux, ty = held ? mix(uy, q, 0.7) : uy;
  const gx = x1 - tx * grip, gy = y1 - ty * grip, m = Math.hypot(gx - x0, gy - y0) / 3, P = [];
  const cub = (a, b, d, e, n, from) => { for (let i = from; i <= n; i++) { const t = i / n, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; P.push([a[0] * w[0] + b[0] * w[1] + d[0] * w[2] + e[0] * w[3], a[1] * w[0] + b[1] * w[1] + d[1] * w[2] + e[1] * w[3]]); } };
  cub([x0, y0], [x0 + ux * m - uy * bow, y0 + uy * m + ux * bow], [gx - tx * m * (held ? 0.35 : 1) - uy * bow * 0.7, gy - ty * m * (held ? 0.35 : 1) + ux * bow * 0.7], [gx, gy], 64, 0); const top = P.length - 1;
  const bx = x1 + tx * grip, by = y1 + ty * grip, a = Math.atan2(ty, tx) - tail, len = held ? 38 : 46, ex = Math.cos(a) * len, ey = Math.sin(a) * len + 2;
  if (held) cub([gx, gy], [mix(gx, bx, 0.33), mix(gy, by, 0.33)], [mix(gx, bx, 0.66), mix(gy, by, 0.66)], [bx, by], 5, 1); const low = P.length - 1;
  cub([bx, by], [bx + tx * len * 0.42, by + ty * len * 0.42], [bx + mix(tx * len, ex, 0.55) * 0.8, by + mix(ty * len, ey, 0.55) * 0.8], [bx + ex, by + ey], 14, 1);
  const n = P.length - 1, D = [0]; for (let i = 1; i <= n; i++) D.push(D[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const end = D[n], at = (d) => { let i = 1; while (i < n && D[i] < d) i++; const k = clamp((d - D[i - 1]) / (D[i] - D[i - 1] || 1)); return [mix(P[i - 1][0], P[i][0], k), mix(P[i - 1][1], P[i][1], k)]; };
  const normal = (i) => { const g = P[Math.max(0, i - 1)], h = P[Math.min(n, i + 1)], d = Math.hypot(h[0] - g[0], h[1] - g[1]) || 1; return [-(h[1] - g[1]) / d, (h[0] - g[0]) / d]; };
  // หนาไม่เท่ากันแบบเถาจริง มีข้อปูดตรงโคนใบ · เรียวลงตรงที่มือกำ และเรียวแหลมที่ปลาย
  const STEP = 23, knot = (d) => Math.exp(-((((d + 6) % STEP) - STEP / 2) ** 2) / 14), taper = (d) => Math.sqrt(clamp((end - d) / (end - D[low] + 1))), slim = (d) => 1 - 0.3 * clamp(1 - Math.abs(d - (D[top] + D[low]) / 2) / 46);
  const W = (i) => (5.3 + 0.9 * knot(D[i])) * slim(D[i]) * (i < low ? 1 : 0.16 + 0.84 * taper(D[i]));
  // เถาเส้นเล็กพันเกลียวรอบเถาหลัก (เฟสผูกกับระยะบนเถา จึงไม่ไหล)
  const wind = (i) => D[i] / 15, twist = P.map((p, i) => { const [nx, ny] = normal(i), o = Math.sin(wind(i)) * W(i) * 0.96; return [p[0] + nx * o, p[1] + ny * o]; }), TW = (i) => 2.7 * (0.5 + 0.5 * Math.sqrt(Math.abs(Math.cos(wind(i))))) * (i < low ? 1 : 0.2 + 0.8 * taper(D[i]));
  const runs = (front) => { let from = -1; for (let i = 0; i <= low + 9; i++) { const on = i < low + 9 && (Math.cos(wind(i)) > 0) === front; if (on && from < 0) from = i; else if (!on && from >= 0) { stem(c, twist, TW, TWIG, Math.max(0, from - 1), Math.min(n, i), front ? 0.02 : -0.24); from = -1; } } };
  // ใบ: สลับข้าง เว้นช่วงใกล้มือให้เห็นมือชัด · ไหวตามลมและหน่วงตามแรงเหวี่ยง
  const list = []; for (let i = 0, d = 12; d < D[top] - 30; i++, d += STEP * (0.82 + hash(i) * 0.36)) { const g = i % 2 ? 1 : -1; list.push([d, g, 21 + hash(i + 9) * 8, g * (0.55 + hash(i + 3) * 0.55), i]); if (hash(i + 21) > 0.62) list.push([d + 5, -g, 13 + hash(i + 5) * 5, -g * (0.35 + hash(i + 7) * 0.5), i + 40]); }
  list.push([D[low] + 12, 1, 12, 0.7, 71], [D[low] + 20, -1, 10.5, -0.6, 72]);
  const put = (behind) => { for (const [d, g, size, lean, i] of list) { const back = hash(i + 31) < 0.42; if (back !== behind) continue; const [x, y] = at(d), sway = 0.1 * Math.sin(f * 0.05 + i * 1.7) + bow * 0.013 * (0.7 + hash(i) * 0.6), tone = back ? (hash(i + 2) < 0.5 ? 0 : 1) : 2 + Math.round(hash(i + 2)); heartLeaf(c, x + g * 3, y, size, lean + sway, tone, 0.9 + 0.1 * Math.sin(f * 0.043 + i)); } };
  c.save(); c.lineJoin = c.lineCap = 'round';
  put(true); runs(false);
  for (const [d, g, a2, z] of [[118, 1, -0.5, 11], [214, -1, 0.35, 9.5], [D[top] - 40, 1, -0.2, 8.5]]) if (d < D[top] - 20) { const [x, y] = at(d); curl(c, x + g * 3, y, g, a2 + bow * 0.008 * g, z, f * 0.045 + d); }
  stem(c, P, W, VINE, 0, n);
  // รอยเปลือกเฉียงบาง ๆ ในเนื้อเถา
  c.strokeStyle = css(VINE(0.14), 0.3); c.lineWidth = 0.8; c.beginPath(); for (let i = 1; i < low; i++) { if (hash(i + 50) < 0.35) continue; const [nx, ny] = normal(i), w = W(i), g = P[i], h = P[i + 1]; c.moveTo(g[0] - nx * w * 0.1, g[1] - ny * w * 0.1); c.lineTo(h[0] - nx * w * 0.72, h[1] - ny * w * 0.72); } c.stroke();
  runs(true);
  if (held) { c.globalAlpha = 0.45; stem(c, P, W, () => [30, 74, 34], top, low); c.globalAlpha = 1; }      // เงามือบนเถา
  put(false); c.restore();
}
