// tools/weekly-bg/river.js — ต้นฉบับภาพด่าน 3 "เส้นทางหลบหนีริมแม่น้ำ" (ผู้ใช้ 28 ธ.ค. 2026) แบบระบาย ไม่มีเส้นขอบ แสงเข้าจากซ้ายบน
//   โทนหลัก: ฟ้าเทอร์ควอยซ์ เขียวมรกต น้ำตาลทอง · ต้นกล้วย/หญ้า/ดอกไม้ใช้ตัววาดด่าน 1 · พุ่ม/หิน/ผืนน้ำตกใช้ตัววาดด่าน 2
import { TAU, clamp, mix, smooth, rng, noise, fbm, rgb, mixc, css, ramp, sheet, lg, glow, oval } from './brush.js';
import { paintTree, tussock, blossom, leaf } from './banana-tree.js';
import { bush, fern, sprout, curtain, hem } from './jungle.js';
import { beam, line, post, lily } from './homestead.js';
import { clump, lace } from './water.js';
import { PEAKS, WATER, CLIFFS, BANKS, ISLES, SHORE, BOUGHS } from '/src/render/river-art.js';

const AIR = rgb('#D6F3F6'), SKYHAZE = rgb('#BFE6F2');
const CLIFF = ramp([[0, '#6A5560'], [0.24, '#9C7463'], [0.48, '#CC9C70'], [0.72, '#ECC792'], [1, '#FFF1CE']]);
const STONE = ramp([[0, '#61606A'], [0.28, '#8D7F79'], [0.55, '#C2AC91'], [0.8, '#E7D6B6'], [1, '#FFF8E4']]);
const CAP = ramp([[0, '#1C7A4C'], [0.3, '#3FA24B'], [0.6, '#7CCB4C'], [0.85, '#BDE760'], [1, '#EFFAA0']]);
const GREEN = ramp([[0, '#14694A'], [0.25, '#23864C'], [0.5, '#4FB04C'], [0.75, '#93D558'], [1, '#E4F792']]);
const lattice = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

/** เหลี่ยมหินหักมุม (เซลล์ยืดตามแนวตั้ง) → [ความสว่างประจำหน้า, ระยะถึงรอยต่อ, เยื้องในหน้า x, y] */
export function facet(x, y, w, h, s) {
  const X = x / w + s * 3.17, Y = y / h + s * 1.73, i0 = Math.floor(X), j0 = Math.floor(Y); let b0 = 9, b1 = 9, f = 0, ox = 0, oy = 0;
  for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) { const dx = X - i - 0.12 - 0.76 * lattice(i, j), dy = Y - j - 0.12 - 0.76 * lattice(i + 97, j + 31), d = Math.abs(dx) * 0.55 + Math.hypot(dx, dy) * 0.6; if (d < b0) { b1 = b0; b0 = d; f = lattice(i + 11, j + 53); ox = dx; oy = dy; } else if (d < b1) b1 = d; }
  return [f, b1 - b0, ox, oy];
}
// ── ผา: ระบายทีละพิกเซล เหลี่ยมหินหักมุม ฝาหญ้าย้อยลงมา โคนจมละอองน้ำ ──
/** m = { x0, x1, top, base, seed, k หมอก, lit, cap ความหนาหญ้า, fade ละอองที่โคน, fw ความกว้างแท่งหิน, tone ชุดสีของด่านอื่น { cliff, cap, tint } } พิกัดเทียบหมุด (ox, oy) */
export function mesas(c, q, ox, oy, list) {
  const w = c.canvas.width, h = c.canvas.height, img = c.getImageData(0, 0, w, h), D = img.data;
  for (const m of list) {
    const { x0, x1, top, base = 4, seed = 1, k = 0, lit = 0, cap = 8, fade = 34, fw = 25, haze = AIR, tone } = m, span = x1 - x0, ROCKS = tone?.cliff || CLIFF, TURFS = tone?.cap || CAP, TINT = rgb(tone?.tint || '#7FB58C');
    const crest = (x) => { const e = Math.min(x - x0, x1 - x); return top + (1 - smooth(0, 16, e)) * 15 + (fbm(x * 0.045 + seed * 3, seed, 3) - 0.5) * 13 + (noise(x * 0.34, seed) - 0.5) * 1.6; };
    for (let X = Math.max(0, Math.floor((x0 - 26 + ox) * q)); X < Math.min(w, (x1 + 26 + ox) * q); X++) {
      const x = X / q - ox, yT = crest(clamp(x, x0 + 1, x1 - 1)), hang = cap * (0.55 + 0.75 * noise(x * 0.07 + seed, 3)) + cap * 1.1 * Math.pow(noise(x * 0.21 + seed * 5, 9), 2.6);
      for (let Y = Math.max(0, Math.floor((yT + oy) * q)); Y < Math.min(h, (base + oy) * q); Y++) {
        const y = Y / q - oy, d = y - yT, flare = d * 0.07 + 5 * (fbm(y * 0.045, seed + 7, 2) - 0.5) * smooth(3, 20, d), e = Math.min(x - x0 + flare, x1 - x + flare), cover = clamp(e * q + 0.5) * clamp((d) * q + 0.5);
        if (cover <= 0) continue;
        const wx = x + 7 * (fbm(x * 0.05 + seed, y * 0.03, 3) - 0.5), [f, e1, ax, ay] = facet(wx, y + x * 0.22, fw, fw * 2.5, seed), [g, e2, bx] = facet(wx + 40, y - x * 0.3, fw * 0.42, fw * 0.95, seed + 4), u = (x - x0) / span;
        let l = 0.66 + 0.3 * (f - 0.5) - 0.17 * ax - 0.1 * ay + 0.1 * (g - 0.5) - 0.05 * bx - 0.17 * Math.exp(-((e1 / 0.05) ** 2)) - 0.05 * Math.exp(-((e2 / 0.07) ** 2)) + (fbm(x * 0.12, y * 0.09 + seed, 3) - 0.5) * 0.16 + 0.12 * (1 - 2 * u) - 0.24 * smooth(0.8, 1, u) - 0.1 * smooth(20, 130, d) + lit;
        l -= 0.26 * Math.exp(-(((d - hang) / 5) ** 2)) * (d > hang ? 1 : 0);                                // เงาใต้หญ้า
        let col = mixc(ROCKS(clamp(l)), TINT, 0.3 * smooth(0.58, 0.72, fbm(x * 0.04 + seed * 9, y * 0.03, 3)));
        if (d < hang) { const t = d / hang; col = TURFS(clamp(0.96 - 0.72 * t + (noise(x * 0.42, y * 0.5) - 0.5) * 0.34 + 0.1 * (1 - 2 * u) + lit * 0.6)); }
        const t = clamp(k + smooth(base - fade, base, y) * 0.62 + 0.14 * k * smooth(0, 90, d)); col = mixc(col, haze, t);
        const a = cover, i = (Y * w + X) * 4, A = D[i + 3] / 255, o = a + A * (1 - a);
        for (let j = 0; j < 3; j++) D[i + j] = (col[j] * a + D[i + j] * A * (1 - a)) / o; D[i + 3] = o * 255;
      }
    }
  }
  c.putImageData(img, 0, 0);
}
/** วาดหนึ่งกรอบแล้วแปะลงแผ่น (ตัวระบายพิกเซลต้องการผืนของตัวเอง) */
function board(set, paint) {
  const L = Object.entries(set.list), c = sheet(Math.max(...L.map(([, m]) => m.x + m.w)), Math.max(...L.map(([, m]) => m.y + m.h)), set.Q);
  for (const [k, m] of L) { const s = sheet(m.w, m.h, set.Q), ox = m.w / 2, oy = m.h - m.low; s.translate(ox, oy); paint[k](s, m, (list) => mesas(s, set.Q, ox, oy, list)); c.drawImage(s.canvas, m.x, m.y, m.w, m.h); s.canvas.width = 0; }
  return c.canvas;
}
/** ชายล่างจมน้ำ: เงาเขียวฟ้า + ริ้วขาว */
function waterline(c, x0, x1, y = 0, seed = 1, o = {}) {
  const R = rng(seed), n = Math.round((x1 - x0) / 7); glow(c, (x0 + x1) / 2, y + 3, (x1 - x0) * 0.56, 7, o.shade || '#16A3B8', 0.6);
  for (let i = 0; i < n; i++) { const x = mix(x0, x1, R()), l = 5 + R() * 15; c.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.5})`; oval(c, x, y + 0.5 + R() * 5, l, 0.6 + R() * 0.8); }
}
function rock(c, x, y, w, h, seed, { k = 0, moss = 1, wet = 1 } = {}) {
  const N = 40, rim = (a, s = 1) => { const q = 0.9 + 0.2 * fbm(a * 1.3 + seed * 5, seed, 2), cx = Math.cos(a), sx = Math.sign(cx) * Math.pow(Math.abs(cx), 0.8); return [x - sx * w * 0.5 * q * s, y - Math.pow(Math.max(0, Math.sin(a)), 0.86) * h * q * s]; };
  const path = () => { c.beginPath(); for (let i = 0; i <= N; i++) { const [X, Y] = rim(Math.PI * i / N); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.quadraticCurveTo(x, y + h * 0.1, ...rim(0)); c.closePath(); }, z = (l) => mixc(STONE(clamp(l)), AIR, k), R = rng(seed + 300);
  path(); c.fillStyle = lg(c, x - w * 0.34, y - h, x + w * 0.4, y + h * 0.1, [[0, css(z(0.94))], [0.38, css(z(0.72))], [0.72, css(z(0.42))], [1, css(z(0.2))]]); c.fill(); c.save(); path(); c.clip();
  const mx = x + w * (0.02 + 0.16 * R()), my = y - h * (0.5 + 0.12 * R());   // จุดหักมุม: หน้าบนสว่าง หน้าขวาเงา
  c.fillStyle = css(z(0.98), 0.4); c.beginPath(); c.moveTo(...rim(0.5, 1.1)); c.lineTo(...rim(1.3, 1.1)); c.lineTo(...rim(2, 1.1)); c.lineTo(mx, my); c.lineTo(x - w * 0.22, my + h * 0.1); c.closePath(); c.fill();
  c.fillStyle = css(z(0.16), 0.3); c.beginPath(); c.moveTo(...rim(2, 1.1)); c.lineTo(mx, my); c.lineTo(mx - w * 0.05, y + h * 0.2); c.lineTo(x + w, y + h * 0.2); c.lineTo(x + w, y - h); c.closePath(); c.fill();
  c.fillStyle = css(z(0.1), 0.16); c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + w * 0.2, my + h * 0.16); c.lineTo(mx + w * 0.13, y + h * 0.2); c.lineTo(mx - w * 0.05, y + h * 0.2); c.closePath(); c.fill();
  for (let i = 0; i < w * h / 60; i++) { const px = x + (R() - 0.5) * w, py = y - R() * h; c.fillStyle = css(z(R() > 0.5 ? 0.95 : 0.2), 0.14); oval(c, px, py, 1 + R() * 3.4, 0.5 + R(), -0.3); }
  glow(c, x - w * 0.2, y - h * 0.8, w * 0.28, h * 0.24, '#FFFDF0', 0.5 * (1 - k)); glow(c, x, y + h * 0.05, w * 0.62, h * 0.32, wet ? '#38B5C4' : '#3D8A4E', 0.6);
  if (moss) { const a0 = 0.8 + R() * 1.1, sp = 0.5 + R() * 0.35, M = 26; c.beginPath(); for (let i = 0; i <= M; i++) c[i ? 'lineTo' : 'moveTo'](...rim(a0 - sp + 2 * sp * i / M, 1.06)); for (let i = M; i >= 0; i--) { const t = i / M; c.lineTo(...rim(a0 - sp + 2 * sp * t, 1 - (0.12 + 0.22 * noise(t * 5 + seed, seed)) * Math.pow(Math.sin(Math.PI * t), 0.6))); } c.closePath(); c.fillStyle = lg(c, x - w * 0.3, y - h, x + w * 0.3, y - h * 0.5, [[0, css(mixc(rgb('#D3F07A'), AIR, k))], [0.5, css(mixc(rgb('#8FCB52'), AIR, k))], [1, css(mixc(rgb('#4C9F4A'), AIR, k))]]); c.fill(); }
  c.restore();
}
const clumps = (c, list, k = 0.2) => { for (const [x, y, w, h, s, lit = 0] of list) bush(c, x, y, w, h, s, { k, lit, tone: GREEN, mist: AIR, size: 0.72 }); };

// ── ผากับน้ำตก ──
const SPRAY = (c, falls) => falls.forEach(([, , d, e, , y1], i) => { surf(c, [[(d + e) / 2, y1 + 1, (e - d) * 0.6, 40 + i]]); glow(c, (d + e) / 2, y1 - 6, (e - d) * 1.5, 22, '#FFFFFF', 0.62); });
const cliffArt = {   // พุ่มวาดก่อนผาของตัวเองเสมอ ขอบหญ้าบนผาจะปิดโคนพุ่มให้
  grand(c, M, rf) {
    clumps(c, [[-262, -106, 84, 34, 1], [-196, -108, 76, 32, 2], [280, -158, 80, 38, 3], [222, -160, 70, 32, 4]], 0.34); rf([{ x0: -300, x1: -150, top: -120, seed: 3, k: 0.34, fade: 60 }, { x0: 150, x1: 318, top: -172, seed: 4, k: 0.26, fade: 70 }]);
    rf([{ x0: -40, x1: 84, top: -164, seed: 5, k: 0.14, lit: -0.2, cap: 3 }]); curtain(c, M.falls[0], 5);
    clumps(c, [[-154, -176, 70, 36, 5], [-100, -178, 96, 44, 6, 0.04], [-46, -174, 54, 32, 7], [88, -178, 56, 34, 8], [138, -180, 92, 44, 9, 0.04]], 0.12); rf([{ x0: -186, x1: -18, top: -190, seed: 6, k: 0.1, fw: 30 }, { x0: 58, x1: 196, top: -194, seed: 7, k: 0.1, lit: 0.02, fw: 30 }]);
    rf([{ x0: -250, x1: -176, top: -102, seed: 8, k: 0.1, lit: -0.16, cap: 3 }, { x0: 106, x1: 172, top: -110, seed: 9, k: 0.08, lit: -0.18, cap: 3 }]); curtain(c, M.falls[1], 6); curtain(c, M.falls[2], 7);
    clumps(c, [[-276, -72, 74, 34, 11], [-150, -62, 78, 36, 12, 0.04], [96, -52, 40, 24, 16], [186, -80, 44, 28, 13]], 0.05);
    rf([{ x0: -318, x1: -222, top: -84, seed: 10, k: 0.06, cap: 9 }, { x0: -200, x1: -100, top: -74, seed: 11, k: 0.04, cap: 9 }, { x0: 72, x1: 124, top: -64, seed: 12, k: 0.03, cap: 8 }, { x0: 156, x1: 214, top: -92, seed: 13, k: 0.03, cap: 9 }, { x0: 196, x1: 236, top: -68, seed: 14, k: 0.03, lit: -0.16, cap: 3 }]);
    curtain(c, M.falls[3], 8); clumps(c, [[272, -64, 86, 38, 14, 0.04], [-80, -30, 50, 24, 15]], 0.04); rf([{ x0: 222, x1: 322, top: -76, seed: 15, k: 0.02, cap: 10 }, { x0: -112, x1: -46, top: -40, seed: 16, k: 0.02, cap: 8 }]);
    SPRAY(c, M.falls); for (const [x, w, h, s] of [[-52, 40, 20, 20], [84, 36, 18, 21], [-172, 34, 16, 22], [100, 26, 13, 23], [184, 34, 16, 24], [-250, 30, 13, 25], [258, 46, 20, 26]]) rock(c, x, 4, w, h, s, { k: 0.14 });
  },
  twin(c, M, rf) {
    clumps(c, [[-190, -100, 90, 34, 31], [170, -108, 110, 38, 32]], 0.34); rf([{ x0: -240, x1: -110, top: -116, seed: 21, k: 0.34, fade: 60 }, { x0: 70, x1: 246, top: -124, seed: 22, k: 0.3, fade: 60 }]);
    rf([{ x0: -92, x1: -8, top: -132, seed: 23, k: 0.16, lit: -0.2, cap: 3 }]); curtain(c, M.falls[0], 11); clumps(c, [[-160, -138, 74, 38, 33], [-110, -138, 64, 34, 34, 0.04], [0, -146, 60, 36, 35], [42, -146, 60, 38, 36, 0.04]], 0.14); rf([{ x0: -196, x1: -72, top: -152, seed: 24, k: 0.12, fw: 29 }, { x0: -30, x1: 72, top: -160, seed: 25, k: 0.12, fw: 29 }]);
    rf([{ x0: 48, x1: 104, top: -90, seed: 26, k: 0.08, lit: -0.18, cap: 3 }]); curtain(c, M.falls[1], 12); clumps(c, [[150, -70, 104, 38, 37, 0.04], [30, -48, 48, 26, 38], [-134, -42, 76, 32, 39]], 0.07); rf([{ x0: 88, x1: 220, top: -84, seed: 27, k: 0.06 }, { x0: 0, x1: 64, top: -60, seed: 28, k: 0.05 }, { x0: -180, x1: -84, top: -54, seed: 29, k: 0.05 }]);
    SPRAY(c, M.falls); for (const [x, w, h, s] of [[-98, 34, 16, 40], [-4, 36, 17, 41], [106, 34, 15, 42]]) rock(c, x, 4, w, h, s, { k: 0.16 });
  },
  steps(c, M, rf) {
    clumps(c, [[-190, -108, 104, 38, 51], [190, -124, 110, 40, 52]], 0.34); rf([{ x0: -262, x1: -120, top: -122, seed: 31, k: 0.34, fade: 60 }, { x0: 110, x1: 264, top: -138, seed: 32, k: 0.3, fade: 60 }]);
    rf([{ x0: -66, x1: 48, top: -148, seed: 33, k: 0.14, lit: -0.18, cap: 3 }]); curtain(c, M.falls[0], 14); clumps(c, [[-144, -154, 80, 40, 53], [-84, -156, 64, 34, 54, 0.04], [62, -160, 64, 38, 55], [118, -160, 70, 40, 56, 0.04]], 0.12); rf([{ x0: -190, x1: -44, top: -170, seed: 34, k: 0.1, fw: 30 }, { x0: 22, x1: 160, top: -176, seed: 35, k: 0.1, fw: 30 }]);
    rf([{ x0: -34, x1: 98, top: -84, seed: 36, k: 0.06, lit: -0.12, cap: 3 }]); surf(c, [[-8, -84, 26, 15]]); glow(c, -8, -88, 60, 16, '#FFFFFF', 0.5); curtain(c, M.falls[1], 16);
    clumps(c, [[-110, -78, 88, 38, 57, 0.04], [-42, -78, 44, 26, 58], [134, -84, 100, 40, 59, 0.04]], 0.06); rf([{ x0: -160, x1: -6, top: -90, seed: 37, k: 0.04 }, { x0: 72, x1: 200, top: -96, seed: 38, k: 0.04 }]);
    SPRAY(c, M.falls.slice(1)); for (const [x, w, h, s] of [[-34, 44, 20, 60], [100, 40, 19, 61], [-120, 40, 17, 62]]) rock(c, x, 4, w, h, s, { k: 0.14 });
  },
  solo(c, M, rf) {
    clumps(c, [[-140, -74, 80, 34, 71], [140, -84, 80, 32, 74]], 0.34); rf([{ x0: -186, x1: -60, top: -88, seed: 41, k: 0.36, fade: 54 }, { x0: 50, x1: 188, top: -98, seed: 42, k: 0.34, fade: 54 }]); rf([{ x0: -36, x1: 34, top: -106, seed: 43, k: 0.22, lit: -0.2, cap: 3 }]); curtain(c, M.falls[0], 18);
    clumps(c, [[-80, -108, 84, 38, 72, 0.04], [68, -114, 86, 40, 73, 0.04]], 0.24); rf([{ x0: -128, x1: -16, top: -124, seed: 44, k: 0.2 }, { x0: 14, x1: 120, top: -130, seed: 45, k: 0.2 }]); clumps(c, [[-70, -34, 60, 28, 75], [80, -40, 76, 32, 76]], 0.16); rf([{ x0: -110, x1: -30, top: -44, seed: 46, k: 0.14 }, { x0: 28, x1: 130, top: -52, seed: 47, k: 0.14 }]); SPRAY(c, M.falls);
  },
  wall(c, M, rf) {
    clumps(c, [[-160, -90, 110, 38, 81], [130, -78, 130, 36, 82]], 0.34); rf([{ x0: -226, x1: -40, top: -106, seed: 51, k: 0.34, fade: 54 }, { x0: 10, x1: 226, top: -92, seed: 52, k: 0.34, fade: 54 }]);
    clumps(c, [[-68, -108, 84, 38, 83, 0.04], [22, -108, 76, 38, 84]], 0.2); rf([{ x0: -118, x1: 76, top: -122, seed: 53, k: 0.2 }]); clumps(c, [[-130, -44, 104, 36, 85, 0.04], [112, -50, 124, 38, 86, 0.04]], 0.12); rf([{ x0: -196, x1: -60, top: -56, seed: 54, k: 0.12 }, { x0: 30, x1: 200, top: -62, seed: 55, k: 0.12 }]);
  },
};
export const paintCliffs = () => board(CLIFFS, cliffArt);

// ── เทือกเขาไกล ──
export function paintPeaks(q) {
  const { P, h: H, y: top } = PEAKS, c = sheet(P, H, q), img = c.createImageData(c.canvas.width, c.canvas.height), D = img.data, WW = c.canvas.width, HH = c.canvas.height;
  const wave = (x, n, s) => { let v = 0, a = 0.5; for (let i = 0; i < 4; i++) { v += a * loop(x / P * n, s * 7.3 + i * 3.1, n, s + i); n *= 2; a *= 0.5; } return v / 0.9375; };   // ต่อขอบสนิท
  const put = (X, Y, co, a) => { const i = (Y * WW + X) * 4, A = D[i + 3] / 255, o = a + A * (1 - a); if (o <= 0) return; for (let j = 0; j < 3; j++) D[i + j] = (co[j] * a + D[i + j] * A * (1 - a)) / o; D[i + 3] = o * 255; };
  // เขาไกลสุด: ฟ้าอ่อน เรียบ มีแค่ด้านสว่าง/ด้านเงาของสันเขา
  const far = ramp([[0, '#7FBDE0'], [0.5, '#9FD2EC'], [1, '#CDEBF6']]);
  for (let X = 0; X < WW; X++) { const x = X / q, yT = mix(128, 52, smooth(0.25, 0.8, wave(x, 7, 2))) - top, sl = wave(x + 9, 7, 2) - wave(x - 9, 7, 2); for (let Y = Math.max(0, Math.floor(yT * q)); Y < HH; Y++) { const y = Y / q, d = y - yT, s2 = loop((x + d * 0.7) / P * 22, d * 0.012 + 3, 22, 31) - 0.5; put(X, Y, mixc(far(clamp(0.55 - sl * 1.6 * Math.exp(-d / 50) + s2 * 0.34)), AIR, 0.12 + 0.8 * smooth(10, 92, d)), clamp(d * q + 0.5)); } }
  // แนวเขาป่า: ยอดเป็นพุ่มไม้กลม ๆ บางช่วงเปิดเป็นหน้าผา
  for (const [lo, hi, n, s, k, green, face] of [[146, 84, 9, 5, 0.34, ['#2E8FA6', '#54B5B8', '#A5E0CB'], ['#7FC3CC', '#A6DAD9', '#D6F1E6']], [158, 116, 12, 8, 0.16, ['#1F8E86', '#4DB391', '#A9E2A0'], ['#8CC7B8', '#B9DEC8', '#E4F3D6']]]) {
    const leafy = ramp([[0, green[0]], [0.5, green[1]], [1, green[2]]]), stone = ramp([[0, face[0]], [0.5, face[1]], [1, face[2]]]), R = s === 5 ? 8 : 9.5, nx = Math.round(P / R);
    for (let X = 0; X < WW; X++) {
      const x = X / q, ridge = (v) => mix(lo, hi, smooth(0.3, 0.72, wave(v, n, s))) - top, yT = ridge(x), open = smooth(0.52, 0.6, loop(x / P * (n + 4), 2.5, n + 4, s + 20)) * smooth(lo - top - 22, lo - top - 34, yT);
      for (let Y = Math.max(0, Math.floor((yT - 9) * q)); Y < HH; Y++) {
        const y = Y / q, d = y - yT; let hit = 0, l = 0, best = -99;
        const ix = Math.floor(x / P * nx), iy = Math.floor(d / (R * 0.62));
        for (let j = iy - 1; j <= iy + 2; j++) for (let i = ix - 2; i <= ix + 2; i++) { if (j < 0) continue; const w = ((i % nx) + nx) % nx, r = R * (0.62 + 0.5 * lattice(w + 7, j + s)), dx = x - (i + lattice(w, j + s * 9)) * P / nx, dy = d - (j + 0.4 * lattice(w + 3, j)) * R * 0.62, z = Math.hypot(dx, dy * 1.15) / r; if (z < 1 && j > best) { best = j; hit = clamp((1 - z) * r * q); l = 0.5 - 0.15 * dx / r - 0.2 * dy / r + 0.12 * (lattice(w + 5, j + 2) - 0.5); } }
        const wall = open * smooth(9, 12, d + 4 * noise(x * 0.2, s)) * smooth(52, 40, d + 10 * noise(x * 0.12, s + 3)), a = d > 2 ? 1 : hit; if (a <= 0) continue;
        let co = leafy(clamp((hit ? l : 0.42) + 0.16 * Math.exp(-Math.max(0, d) / 14) + 0.7 * (loop((x + d * 0.6) / P * 40, d * 0.03, 40, s + 40) - 0.5) - 0.1 * smooth(0, 70, d))); if (wall > 0) { const [f, e, ax] = facet(x, y, 17, 44, s); co = mixc(co, stone(clamp(0.55 + 0.5 * (f - 0.5) - 0.2 * ax - 0.14 * Math.exp(-((e / 0.06) ** 2)))), wall); }
        put(X, Y, mixc(co, AIR, clamp(k + 0.7 * smooth(8, H - ridge(x), d))), a);
      }
    }
  }
  c.putImageData(img, 0, 0); return c.canvas;
}

// ── ผิวน้ำ ──
/** นอยส์ที่ซ้ำทุก n ช่องตามแนวนอน */
export function loop(x, y, n, s) { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), g = (i, j) => lattice((((X + i) % n) + n) % n + s * 131, Y + j + s * 17); return mix(mix(g(0, 0), g(1, 0), a), mix(g(0, 1), g(1, 1), a), b); }
export function paintWater(q) {
  const { P, rows, soft } = WATER, c = sheet(P, rows.at(-1).at + rows.at(-1).h, q), img = c.createImageData(c.canvas.width, c.canvas.height), D = img.data, WW = c.canvas.width;
  const deep = ramp([[0, '#C6F4F0'], [0.1, '#8AE6E4'], [0.28, '#4FD3DA'], [0.55, '#2BBFD0'], [0.8, '#25B3C8'], [1, '#33BCCB']]);
  rows.forEach((r, n) => {
    for (let Y = 0; Y < r.h * q; Y++) for (let X = 0; X < WW; X++) {
      const x = X / q, yy = Y / q, y = r.y + yy, s = clamp((y - 190) / 132), cx = Math.round(P / (16 + 74 * (r.y + r.h / 2 - 190) / 132)), fx = cx / P, fy = 1 / (1.7 + 7.4 * s), Yw = (y - 190) * fy;
      const warp = (loop(x * fx * 2, Yw * 0.5, cx * 2, n + 1) - 0.5) * 0.5, V = (o) => loop(x * fx + o, Yw * 1.5 + warp, cx, n + 5), V2 = (o) => loop(x * fx * 2 + o, Yw * 2.4 + warp, cx * 2, n + 9), a = V(0), b = V2(0), big = loop(x * 12 / P, y * 0.045, 12, n + 13), flatA = smooth(0.1, 0.02, Math.abs(V(0.06) - V(-0.06))), flatB = smooth(0.12, 0.03, Math.abs(V2(0.08) - V2(-0.08)));
      const crest = Math.pow(1 - Math.abs(a * 2 - 1), 7) * 0.85 * flatA + Math.pow(1 - Math.abs(b * 2 - 1), 8) * 0.55 * flatB, lo = smooth(0.56, 0.92, a) * 0.5;
      let co = mixc(deep(s), rgb('#1492B4'), lo * (0.3 + 0.42 * s)); co = mixc(co, rgb('#9DF3EC'), 0.5 * smooth(0.52, 0.9, big)); co = mixc(co, rgb('#F2FFFD'), clamp(crest * (0.8 - 0.2 * s) * (0.2 + 1.0 * big)));
      const i = ((Y + Math.round(r.at * q)) * WW + X) * 4, al = n ? smooth(0, soft, yy + 2 * (big - 0.5)) : 1; for (let j = 0; j < 3; j++) D[i + j] = co[j]; D[i + 3] = al * 255;
    }
  });
  c.putImageData(img, 0, 0); return c.canvas;
}

// ── ของบนฝั่ง ──
function hibiscus(c, x, y, r, seed = 1, k = 0) {
  const R = rng(seed), z = (h) => css(mixc(rgb(h), AIR, k)); glow(c, x + 1, y + r * 0.5, r * 1.4, r, '#1C6B45', 0.45);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.2 + (R() - 0.5) * 0.2; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(r * 0.3, -r * 0.62, r * 0.98, -r * 0.6, r * 1.06, -r * 0.08); c.bezierCurveTo(r * 1.08, r * 0.5, r * 0.4, r * 0.56, 0, 0); const g = c.createLinearGradient(0, 0, r, 0); g.addColorStop(0, z('#D93A6E')); g.addColorStop(0.35, z('#FF7FA6')); g.addColorStop(1, z(Math.sin(a) < 0 ? '#FFC2D4' : '#FF9DB9')); c.fillStyle = g; c.fill(); c.restore(); }
  c.strokeStyle = z('#FFE08A'); c.lineWidth = r * 0.16; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + r * 0.3, y - r * 0.3, x + r * 0.62, y - r * 0.68); c.stroke(); c.fillStyle = z('#FFC63A'); for (const [a, b] of [[0.62, -0.7], [0.5, -0.76], [0.72, -0.56]]) oval(c, x + r * a, y + r * b, r * 0.13, r * 0.13);
}
/** กอธูปหญ้า: ใบเรียว + ช่อทอง */
function reeds(c, x, y, h, seed, { k = 0, n = 3 } = {}) {
  const R = rng(seed); tussock(c, x, y, h * 0.72, R, { k, mist: AIR, n: 22, wide: 0.5, tone: GREEN, lit: -0.04 });
  for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) / Math.max(1, n - 1), l = h * (0.98 - 0.22 * Math.abs(u) - R() * 0.1), a = u * 0.42 + (R() - 0.5) * 0.08, tx = x + u * h * 0.16 + Math.sin(a) * l, ty = y - Math.cos(a) * l; c.strokeStyle = css(mixc(GREEN(0.6), AIR, k)); c.lineWidth = h * 0.02 + 0.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + u * h * 0.12, y); c.quadraticCurveTo(x + u * h * 0.14, y - l * 0.5, tx, ty); c.stroke();
    c.save(); c.translate(tx, ty); c.rotate(a * 1.3); const L = h * 0.29, w = h * 0.05; c.beginPath(); c.moveTo(0, L * 0.34); c.bezierCurveTo(-w * 1.25, L * 0.2, -w, -L * 0.42, 0, -L * 0.7); c.bezierCurveTo(w, -L * 0.42, w * 1.25, L * 0.2, 0, L * 0.34); c.fillStyle = lg(c, -w, 0, w, 0, [[0, css(mixc(rgb('#FFF0BC'), AIR, k))], [0.5, css(mixc(rgb('#F0CB7C'), AIR, k))], [1, css(mixc(rgb('#BF8B45'), AIR, k))]]); c.fill();
    c.lineWidth = h * 0.011 + 0.3; for (let j = 0; j < 22; j++) { const t = 0.3 - j / 22 * 0.92, g = j % 2 ? 1 : -1, r = w * 1.25 * Math.sqrt(Math.max(0.05, 1 - Math.pow((t + 0.14) / 0.56, 2))); c.strokeStyle = css(mixc(rgb(j % 3 ? '#FFF3CB' : '#D9A95C'), AIR, k), 0.85); c.beginPath(); c.moveTo(0, L * (t + 0.05)); c.quadraticCurveTo(g * r * 0.7, L * t, g * r, L * (t - 0.09)); c.stroke(); } c.restore(); }
  tussock(c, x, y + 1, h * 0.36, R, { k, mist: AIR, n: 18, wide: 0.7, tone: GREEN, lit: 0.06 });
}
/** สะพานไม้เก่าหักครึ่ง ยาวราว 130 × s */
function bridge(c, x, y, s, seed = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); const L = (a, b, d, e, w, q, o = {}) => beam(c, line(a, b, d, e, o.sag || 0), w, { seed: seed + q, len: Math.hypot(d - a, e - b), lit: -0.12 + (o.lit || 0), flat: o.flat });
  L(-62, -12, -4, -24, 6, 1, { lit: -0.2 }); L(-4, -24, 60, -6, 6, 2, { lit: -0.2 }); L(-34, 0, -30, -20, 6, 3, { lit: -0.24 }); L(34, 2, 30, -14, 6, 4, { lit: -0.24 });   // คานรับกับเสาใน
  const deck = (t) => (t < 0.5 ? [mix(-64, -4, t * 2), mix(-16, -29, t * 2)] : [mix(-4, 62, t * 2 - 1), mix(-29, -10, t * 2 - 1)]);
  for (let i = 0; i < 15; i++) { if (i === 9 || i === 12) continue; const [px, py] = deck((i + 0.5) / 15); L(px - 3.6, py + 4 + (i % 3), px + 2.6, py - 5, 7.6, 10 + i, { lit: 0.06 * (i % 2), flat: 1 }); }
  post(c, -62, 2, 9, 40, seed + 30, -0.08); post(c, -4, -4, 10, 52, seed + 31, -0.06); post(c, 62, 6, 9, 38, seed + 32, -0.08);
  L(-64, -30, -2, -48, 5.4, 40); L(-64, -18, -4, -36, 4.6, 41, { lit: -0.06 }); L(-2, -46, 38, -30, 5.4, 42); L(40, -18, 66, -26, 4.8, 43, { lit: -0.04 });   // ราวขวาหักห้อย
  for (const [a, b] of [[-62, -29], [-4, -47], [62, -24]]) { c.strokeStyle = '#F0DDAF'; c.lineWidth = 1.7; for (const d of [-2, 0.4, 2.8]) { c.beginPath(); c.moveTo(a - 5.4, b + d + 1); c.quadraticCurveTo(a, b + d + 2.4, a + 5.4, b + d); c.stroke(); } }
  c.restore();
}
/** หญ้าปูยอดตลิ่ง + ผิวตลิ่งหินทอง */
function bank(c, rockface, x0, x1, top, seed, k) { rockface([{ x0, x1, top, base: 2, seed, k, cap: 9, fade: 5, fw: 24, lit: 0.12 }]); const R = rng(seed); for (let i = 0; i < (x1 - x0) / 9; i++) { const x = mix(x0 + 10, x1 - 10, R()); tussock(c, x, top + 5 + R() * 3, 6 + R() * 5, R, { k, mist: AIR, n: 9, lit: 0.1 }); } }
const palm = (c, x, y, h, lean, seed, k, fruit = 1) => paintTree(c, x, y, { h, lean, L: h * 0.86, w: 9 + h * 0.09, seed, k, fruit, fs: 1.05, mist: AIR });
const bankArt = {
  palms(c, M, rf) { const k = 0.14; clumps(c, [[-230, -18, 130, 34, 1], [-120, -18, 130, 40, 2], [10, -18, 140, 34, 3], [130, -16, 120, 30, 4], [226, -14, 90, 24, 5]], 0.26); bank(c, rf, -300, 296, -22, 61, 0.08);
    for (const [x, h, l, s, f] of [[-236, 84, 14, 11, 1], [-140, 72, -12, 12, 1], [-52, 64, 12, 13, -1], [38, 56, -10, 14, 1], [116, 48, 9, 15, 1], [186, 40, -6, 16, -1]]) palm(c, x, -15, h, l, s, k, f);
    clumps(c, [[-256, -14, 50, 20, 6], [-188, -13, 44, 17, 7, 0.06], [-6, -13, 46, 16, 8, 0.06], [152, -13, 40, 14, 9, 0.04], [246, -12, 50, 16, 10]], 0.08); hem(c, -286, 284, -10, 60, 8, 62, 0.06); for (const [x, w, h, s] of [[-284, 46, 24, 1], [-240, 30, 14, 2], [-96, 40, 18, 3], [70, 34, 15, 4], [214, 44, 20, 5], [272, 34, 15, 6]]) rock(c, x, 5, w, h, s, { k: 0.08 }); waterline(c, -306, 304, 4, 7); },
  bridge(c, M, rf) { clumps(c, [[-200, -18, 110, 38, 11], [180, -18, 130, 36, 12], [80, -16, 90, 26, 13]], 0.24); bank(c, rf, -262, 258, -22, 71, 0.07); palm(c, -214, -18, 74, 12, 21, 0.12, 1); palm(c, 196, -16, 62, -12, 22, 0.13, -1); palm(c, 128, -16, 50, 8, 23, 0.14, 1); bridge(c, 6, -13, 1.02, 3);
    clumps(c, [[-226, -14, 44, 20, 14], [-150, -14, 60, 26, 15, 0.05], [224, -13, 40, 18, 16, 0.05]], 0.06); hem(c, -248, 244, -10, 52, 8, 63, 0.06); hem(c, -74, 82, -9, 10, 10, 18, 0.06); for (const [x, w, h, s] of [[-238, 44, 24, 11], [-92, 46, 22, 12], [-10, 34, 13, 13], [84, 44, 18, 14], [222, 44, 20, 15]]) rock(c, x, 5, w, h, s, { k: 0.07 }); waterline(c, -266, 262, 4, 17); },
  grove(c, M, rf) { clumps(c, [[-220, -16, 130, 40, 21], [-90, -16, 150, 46, 22], [60, -16, 150, 44, 23], [200, -16, 140, 38, 24]], 0.26); bank(c, rf, -290, 288, -20, 81, 0.08); for (const [x, h, l, s, f] of [[-196, 60, -10, 31, 1], [-104, 80, 14, 32, -1], [20, 68, -14, 33, 1], [128, 82, 12, 34, 1], [214, 58, -10, 35, -1]]) palm(c, x, -14, h, l, s, 0.14, f);
    clumps(c, [[-244, -13, 56, 20, 25, 0.05], [-40, -13, 70, 20, 26, 0.05], [76, -13, 40, 16, 27], [242, -12, 56, 18, 28, 0.05]], 0.08); hem(c, -276, 274, -9, 58, 8, 64, 0.06); for (const [x, w, h, s] of [[-262, 40, 20, 21], [-140, 48, 22, 22], [-20, 34, 15, 23], [160, 50, 24, 24], [256, 36, 16, 25]]) rock(c, x, 5, w, h, s, { k: 0.08 }); waterline(c, -296, 294, 4, 27); },
  spit(c, M, rf) { bank(c, rf, -168, 168, -16, 91, 0.07); clumps(c, [[-96, -10, 90, 34, 31, 0.03], [-20, -10, 80, 26, 32, 0.06], [84, -10, 100, 32, 33, 0.03]], 0.1); fern(c, 34, -8, 30, 50, 34, { k: 0.1 }); reeds(c, 132, -5, 44, 35, { k: 0.1 }); hem(c, -156, 156, -5, 34, 8, 65, 0.06); for (const [x, w, h, s] of [[-150, 50, 26, 31], [-60, 32, 14, 32], [24, 40, 17, 33], [146, 42, 20, 34]]) rock(c, x, 5, w, h, s, { k: 0.07 }); waterline(c, -174, 174, 4, 37); },
};
export const paintBanks = () => board(BANKS, bankArt);

// ── เกาะ โขดหิน บัว ──
let suds = null;
/** น้ำแตกรอบหิน: ฟองลูกไม้ชุดเดียวกับน้ำหน้าเวที (water.js) */
const surf = (c, list) => { suds ??= { flat: [1, 2, 3].map((n) => lace(120, 28, 3, n)), up: [1, 2, 3].map((n) => clump(54, 50, 3, n)) }; for (const [x, y, w, s] of list) { const R = rng(s); glow(c, x, y, w * 1.05, 7, '#FFFFFF', 0.34); for (let i = 0; i < 2 + w / 9; i++) { const u = R() * 2 - 1, L = w * (0.9 + R() * 0.6); c.drawImage(suds.flat[i % 3], x + u * w * 0.55 - L / 2, y + 1 - R() * 3, L, L * 0.2 + 2); } for (let i = 0; i < 1 + w / 11; i++) { const u = R() * 2 - 1, z = (8 + w * 0.2) * (0.7 + R() * 0.6); c.drawImage(suds.up[i % 3], x + u * w * 0.6 - z * 0.65, y + 3 - z * (0.6 + 0.3 * (1 - Math.abs(u))), z * 1.3, z); } } };
/** น้ำเชี่ยวพับข้ามหิน: ผืนโค้งใส มีเส้นขาวไหลตาม */
function chute(c, x0, x1, y, h, seed) {
  const R = rng(seed), p = () => { c.beginPath(); c.moveTo(x0, y - h); c.bezierCurveTo(mix(x0, x1, 0.3), y - h * 1.25, mix(x0, x1, 0.7), y - h * 1.1, x1, y - h * 0.8); c.bezierCurveTo(x1 + 4, y - h * 0.3, x1 - 2, y, x1 + 4, y + 3); c.lineTo(x0 - 8, y + 4); c.bezierCurveTo(x0 - 8, y - h * 0.3, x0 - 2, y - h * 0.5, x0, y - h); c.closePath(); };
  p(); c.fillStyle = lg(c, 0, y - h, 0, y, [[0, 'rgba(150,240,240,.9)'], [0.4, '#4FD0DB'], [1, '#BDF6F4']]); c.fill(); c.save(); p(); c.clip(); for (let i = 0; i < (x1 - x0) * 0.8; i++) { const x = mix(x0 - 6, x1 + 4, R()), l = 0.4 + R() * 0.6; c.strokeStyle = R() > 0.3 ? `rgba(255,255,255,${0.35 + R() * 0.5})` : 'rgba(20,150,184,.5)'; c.lineWidth = 0.7 + R() * 1.6; c.beginPath(); c.moveTo(x + 5, y - h * 1.1); c.bezierCurveTo(x + 2, y - h * 0.8, x - 2, y - h * 0.5, x - 5, y - h + h * l * 1.1); c.stroke(); } c.restore();
}
const isleArt = {
  garden(c, M, rf) { rf([{ x0: -92, x1: 90, top: -32, base: 4, seed: 101, cap: 11, fade: 4, fw: 26, lit: 0.12 }]); sprout(c, -22, -24, 74, 41, {}); clumps(c, [[46, -22, 74, 30, 41, 0.05], [-66, -22, 46, 22, 42]], 0); fern(c, 66, -20, 26, 40, 43); hem(c, -84, 84, -20, 20, 10, 44, 0.08); blossom(c, 10, -34, 7.4, 'white', 0); blossom(c, 22, -30, 5.6, 'white', 0); hibiscus(c, 50, -36, 9.6, 5); hibiscus(c, -58, -30, 7, 6); reeds(c, -96, 0, 62, 45); reeds(c, 100, 2, 52, 46, { n: 2 }); for (const [x, w, h, s] of [[-66, 56, 30, 41], [66, 58, 30, 42], [4, 34, 15, 43], [98, 30, 14, 44]]) rock(c, x, 6, w, h, s, { moss: s % 2 }); waterline(c, -114, 114, 5, 47); surf(c, [[-98, 3, 18, 48], [96, 4, 16, 49]]); },
  bridge(c, M, rf) { rf([{ x0: -126, x1: 126, top: -23, base: 4, seed: 111, cap: 10, fade: 4, fw: 24, lit: 0.12 }]); clumps(c, [[-98, -16, 50, 26, 51, 0.03], [100, -14, 44, 20, 52, 0.05]], 0); bridge(c, 8, -13, 1.16, 60); hem(c, -118, 120, -9, 26, 10, 53, 0.08); hibiscus(c, -106, -24, 7.4, 7); blossom(c, 108, -17, 6, 'white', 0); reeds(c, 124, 2, 46, 55, { n: 2 }); for (const [x, w, h, s] of [[-108, 50, 24, 51], [-50, 38, 15, 52], [22, 30, 12, 55], [78, 44, 17, 53], [118, 34, 15, 54]]) rock(c, x, 6, w, h, s, { moss: s % 2 }); waterline(c, -134, 134, 5, 57); surf(c, [[-120, 3, 14, 58], [118, 4, 16, 59]]); },
  reeds(c, M, rf) { rf([{ x0: -66, x1: 64, top: -22, base: 4, seed: 121, cap: 9, fade: 4, fw: 22, lit: 0.12 }]); reeds(c, -30, -12, 78, 61); reeds(c, 22, -12, 64, 62); clumps(c, [[46, -12, 48, 20, 61, 0.05]], 0); hem(c, -62, 62, -11, 15, 10, 63, 0.08); blossom(c, 0, -17, 6.4, 'pink', 0); blossom(c, 56, -20, 5, 'white', 0); for (const [x, w, h, s] of [[-54, 48, 26, 61], [2, 34, 15, 62], [56, 44, 20, 63]]) rock(c, x, 6, w, h, s, { moss: s % 2 }); waterline(c, -78, 78, 5, 67); surf(c, [[-76, 3, 14, 68]]); },
  rapid(c) { rock(c, -34, 2, 84, 44, 71); chute(c, -116, -66, 4, 22, 72); rock(c, 52, 0, 62, 32, 73); chute(c, -2, 30, 5, 17, 74); chute(c, 80, 122, 4, 18, 75); rock(c, -124, 6, 34, 18, 76, { moss: 0 }); rock(c, 130, 6, 30, 15, 77, { moss: 0 }); waterline(c, -138, 140, 5, 78); surf(c, [[-90, 5, 34, 79], [14, 6, 28, 80], [100, 5, 28, 81]]); },
  rock(c) { rock(c, -4, 4, 98, 52, 82); rock(c, 46, 6, 34, 17, 83, { moss: 0 }); waterline(c, -60, 64, 5, 84); surf(c, [[-50, 4, 14, 85], [44, 6, 12, 86]]); },
  rocks(c) { rock(c, -46, 3, 60, 33, 87); rock(c, 14, 6, 46, 22, 88, { moss: 0 }); rock(c, 62, 5, 40, 23, 89); waterline(c, -84, 86, 5, 90); surf(c, [[-76, 4, 12, 91], [-10, 6, 14, 92], [82, 5, 8, 93]]); },
  lily0(c) { lily(c, -20, 0, 1.15, true, 1); lily(c, 22, -5, 0.8, false, 2); lily(c, 28, 4, 0.62, false, 3); }, lily1(c) { lily(c, 14, 0, 1.1, true, 4); lily(c, -22, -4, 0.8, false, 5); }, lily2(c) { lily(c, 0, 0, 1, false, 6); },
};
export const paintIsles = () => board(ISLES, isleArt);

// ── ริมตลิ่งหน้าสุด ──
const shoreArt = {
  bloom(c) { reeds(c, -42, 0, 96, 101); sprout(c, 8, 0, 62, 102, { lit: 0.04 }); sprout(c, 52, 1, 40, 103, { n: 6 }); clumps(c, [[-60, 1, 52, 22, 101]], 0); hibiscus(c, -8, -26, 13, 11); hibiscus(c, 34, -13, 9, 12); blossom(c, -34, -10, 9, 'white', 0); blossom(c, 62, -8, 7, 'white', 0); hem(c, -84, 84, 2, 22, 13, 104, 0.05); },
  stones(c) { rock(c, -18, 2, 92, 52, 111, { wet: 0 }); rock(c, 42, 3, 50, 28, 112, { wet: 0 }); hibiscus(c, 64, -12, 9, 13); sprout(c, 74, 2, 28, 113, { n: 6 }); blossom(c, -60, -9, 7, 'white', 0); hem(c, -76, 78, 2, 20, 12, 114, 0.05); },
  reed(c) { reeds(c, -8, 0, 94, 121, { n: 3 }); reeds(c, 26, 1, 62, 122, { n: 2 }); hem(c, -44, 46, 2, 12, 12, 123, 0.05); blossom(c, -30, -9, 6.4, 'pink', 0); },
  white(c) { sprout(c, -10, 1, 42, 131, { n: 7, lit: 0.05 }); for (const [x, y, r, t] of [[-34, -13, 9, 'white'], [18, -20, 8.4, 'white'], [36, -9, 7, 'pink'], [-10, -8, 6, 'white']]) blossom(c, x, y, r, t, 0); hem(c, -52, 52, 2, 13, 11, 132, 0.06); },
  leaf0(c) { sprout(c, 0, 2, 30, 141, { n: 7, lit: 0.08 }); hem(c, -34, 34, 2, 8, 8, 142, 0.08); }, leaf1(c) { sprout(c, 0, 2, 23, 143, { n: 6, lit: 0.1 }); hem(c, -28, 28, 2, 7, 7, 144, 0.08); },
};
export const paintShore = () => board(SHORE, shoreArt);

// ── กิ่งไม้ขอบบน ──
const BARK = ramp([[0, '#5A3B2C'], [0.3, '#8A5D3C'], [0.6, '#B98755'], [0.85, '#E2B87C'], [1, '#FBE3B0']]);
function limb(c, P, w0, w1, seed) {   // P = จุดคุมโค้งสามจุดขึ้นไป (เบซิเยร์กำลังสาม)
  const [a, b, d, e] = P, at = (t) => { const u = 1 - t; return [0, 1].map((i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * d[i] + t * t * t * e[i]); }, n = 90;
  for (const [l, s, o] of [[0.1, 1, 0.1], [0.22, 0.92, 0.06], [0.34, 0.8, 0.01], [0.46, 0.68, -0.04], [0.57, 0.55, -0.09], [0.68, 0.42, -0.15], [0.78, 0.28, -0.21], [0.88, 0.14, -0.26]]) for (let i = 0; i < n; i++) { const t = i / n, w = mix(w0, w1, Math.pow(t, 0.8)) * (0.92 + 0.2 * noise(t * 9 + seed, 2)), [x, y] = at(t), [X, Y] = at((i + 1.2) / n); c.strokeStyle = css(BARK(clamp(l + 0.14 * (noise(t * 16, seed + l * 5) - 0.5)))); c.lineWidth = w * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + o * w * 0.4, y + o * w); c.lineTo(X + o * w * 0.4, Y + o * w); c.stroke(); }
  return at;
}
function frondlet(c, x, y, L, a, l) {   // ใบรูปไข่ปลายแหลม
  c.save(); c.translate(x, y); c.rotate(a); const w = L * 0.34, z = (v) => css(GREEN(clamp(v + l)));
  for (const g of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(L * 0.2, g * w * 1.15, L * 0.68, g * w, L, 0); c.closePath(); c.fillStyle = lg(c, 0, 0, L, g * w * 0.5, g < 0 ? [[0, z(0.52)], [0.6, z(0.8)], [1, z(0.98)]] : [[0, z(0.3)], [0.6, z(0.54)], [1, z(0.76)]]); c.fill(); }
  c.strokeStyle = 'rgba(240,250,170,.7)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(-L * 0.12, 0); c.lineTo(L * 0.92, 0); c.stroke(); c.restore();
}
function bough(c, main, twigs, seed) {
  const R = rng(seed), at = limb(c, main, 30, 5, seed), spots = [];
  for (const [t, dx, dy, w] of twigs) { const [x, y] = at(t), e = [x + dx, y + dy]; const tw = limb(c, [[x, y], [x + dx * 0.3, y + dy * 0.1], [x + dx * 0.7, y + dy * 0.6], e], w, 1.6, seed + t * 9); for (let i = 0; i < 9; i++) spots.push([...tw(0.3 + 0.7 * (i + R() * 0.6) / 9), Math.atan2(dy, dx)]); }
  for (let i = 0; i < 14; i++) spots.push([...at(0.34 + 0.66 * (i + R() * 0.6) / 14), 0.5]);
  spots.forEach(([x, y, a], i) => { const g = i % 2 ? 1 : -1; frondlet(c, x, y, 20 + R() * 15, a + g * (0.55 + R() * 0.8) + 0.25, (R() - 0.5) * 0.3 + (g < 0 ? 0.06 : -0.06)); });
}
export function paintBoughs(q) {
  const c = sheet(Math.max(...Object.values(BOUGHS.list).map((m) => m.x + m.w)), Math.max(...Object.values(BOUGHS.list).map((m) => m.y + m.h)), q), { long, short } = BOUGHS.list;
  c.save(); c.translate(long.x + 14, long.y); bough(c, [[-4, -16], [90, 62], [190, 74], [360, 44]], [[0.3, 46, 74, 9], [0.46, 84, 54, 8], [0.62, 76, 62, 7], [0.78, 92, 34, 5], [0.55, 60, -26, 6]], 3); c.restore();
  c.save(); c.translate(short.x + 14, short.y); bough(c, [[-4, -14], [60, 42], [130, 56], [236, 34]], [[0.36, 40, 52, 7], [0.56, 62, 40, 6], [0.76, 62, 22, 4]], 7); c.restore();
  return c.canvas;
}
