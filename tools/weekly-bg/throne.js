// tools/weekly-bg/throne.js — ต้นฉบับภาพด่าน 5 "อาณาจักรของราชากล้วย" (ผู้ใช้ 30 ธ.ค. 2026) แบบระบาย ไม่มีเส้นขอบ
//   ทุกชิ้นวาดครั้งเดียวต่อชุดแสง: night = แสงจันทร์ + ม่วงคราม · dawn = แดดเช้าจากซ้ายบน หินอมชมพู ใบเขียว
//   หิน มอส ผลึก พุ่ม หน้าผา เมฆ ใช้พู่กันของด่าน 4 (useLook เปลี่ยนชุดสี) · ปราสาท บัลลังก์ ธง โคม เขียนใหม่
import { TAU, clamp, mix, smooth, rng, noise, fbm, rgb, mixc, css, ramp, sheet, lg, glow, oval } from './brush.js';
import { tussock } from './banana-tree.js';
import { bush } from './jungle.js';
import { mesas, loop } from './river.js';
import { useLook, billow, cumulus, slab, box, drape, carve, crystal, shoots, shrubs, edge, boulder, voussoirs, hangs, paintTerrace, GOLD, VIOLET } from './valley.js';
import { SKY, FAR, CASTLE, PROPS } from '/src/render/throne-art.js';

const LOOKS = {
  night: {
    HAZE: rgb('#3F3488'), tint: '#3A3A86',
    STONE: ramp([[0, '#241643'], [0.22, '#3B2A66'], [0.46, '#5C478C'], [0.7, '#8168AC'], [0.88, '#AC8EC8'], [1, '#DDBFE0']]),
    TURF: ramp([[0, '#262C42'], [0.25, '#424B42'], [0.5, '#69703F'], [0.75, '#989A4C'], [1, '#D2CD72']]),
    CLIFF: ramp([[0, '#1B1448'], [0.22, '#2C2166'], [0.46, '#433485'], [0.7, '#6550A4'], [0.88, '#8D74C2'], [1, '#C0A4DE']]),
    CAP: ramp([[0, '#1F2748'], [0.28, '#2F3E54'], [0.55, '#4C5E55'], [0.8, '#7B8656'], [1, '#B4B468']]),
    BUSHES: ramp([[0, '#17184A'], [0.22, '#20285E'], [0.45, '#2E416C'], [0.66, '#456074'], [0.84, '#6E8A78'], [1, '#A9B983']]),
  },
  dawn: {
    HAZE: rgb('#E8BFCB'), tint: '#C59AA0',
    STONE: ramp([[0, '#573A52'], [0.22, '#80596C'], [0.46, '#AE8488'], [0.7, '#D8AE9E'], [0.88, '#F3D2B4'], [1, '#FFF1D6']]),
    TURF: ramp([[0, '#4A5B3C'], [0.25, '#74863C'], [0.5, '#A3AF42'], [0.75, '#D0CF58'], [1, '#FBF19A']]),
    CLIFF: ramp([[0, '#6A4C78'], [0.22, '#8D6A92'], [0.46, '#B48AA6'], [0.7, '#D8ACB4'], [0.88, '#F3CDBF'], [1, '#FFEBD2']]),
    CAP: ramp([[0, '#54683E'], [0.28, '#7D9044'], [0.55, '#ABB84E'], [0.8, '#D8D668'], [1, '#FFF6A8']]),
    BUSHES: ramp([[0, '#2F4E48'], [0.22, '#42704C'], [0.45, '#66964E'], [0.66, '#94B656'], [0.84, '#C8D56C'], [1, '#F9F2A0']]),
  },
};
let L = LOOKS.night, NIGHT = true;
const look = (k) => { L = LOOKS[k]; NIGHT = k === 'night'; useLook(L); };
const board = (set, paint) => { const all = Object.entries(set.list), c = sheet(Math.max(...all.map(([, m]) => m.x + m.w)), Math.max(...all.map(([, m]) => m.y + m.h)), set.Q); for (const [k, m] of all) { const s = sheet(m.w, m.h, set.Q); s.translate(m.w / 2, m.h - m.low); paint[k](s, m); c.drawImage(s.canvas, m.x, m.y, m.w, m.h); s.canvas.width = 0; } return c.canvas; };

// ── ฟ้า ──
export function paintSky(k) {
  look(k); const { Q: q, P, h: H, y: Y0 } = SKY, c = sheet(P, H, q), WW = c.canvas.width, HH = c.canvas.height, img = c.createImageData(WW, HH), D = img.data, R = rng(41);
  const base = NIGHT ? ramp([[0, '#150F48'], [0.3, '#1C1560'], [0.5, '#2A2078'], [0.7, '#43339A'], [0.86, '#6350B4'], [1, '#8468C4']])
    : ramp([[0, '#7E78DA'], [0.3, '#928AE6'], [0.48, '#B49CE8'], [0.62, '#DDB0DC'], [0.75, '#F8C4B8'], [0.88, '#FFDDA8'], [1, '#FFE9C0']]);
  for (let Y = 0; Y < HH; Y++) for (let X = 0; X < WW; X++) { const x = X / q, y = Y / q, t = y / H + 0.03 * (loop(x / P * 6, y * 0.012, 6, 3) - 0.5), co = base(t), i = (Y * WW + X) * 4; for (let j = 0; j < 3; j++) D[i + j] = co[j]; D[i + 3] = 255; }
  c.putImageData(img, 0, 0);
  if (NIGHT) { for (let i = 0; i < 150; i++) { const x = R() * P, y = R() * R() * 300, r = 0.5 + R() * 0.9; c.fillStyle = css(rgb(R() > 0.3 ? '#D9CCFF' : '#FFE9B8'), 0.3 + R() * 0.5); oval(c, x, y, r, r); if (r > 1.25) glow(c, x, y, 7, 7, '#CDBDFF', 0.5); } }
  const at = (l) => l.map(([x, y, r, s]) => [x, y - Y0, r, s]);
  const body = NIGHT ? ramp([[0, '#33267E'], [0.32, '#463698'], [0.6, '#604EB4'], [0.85, '#8671D0'], [1, '#B3A0EC']]) : ramp([[0, '#C98FC0'], [0.32, '#E2A9C8'], [0.6, '#F6C6C8'], [0.85, '#FFE0CC'], [1, '#FFF5DE']]);
  const belly = rgb(NIGHT ? '#5A4AA8' : '#FFD2A6');
  const puff = (list, al, s) => billow(c, q, at(list), (l, ny, x, y) => mixc(body(l), belly, clamp(0.6 * smooth(0.1, 0.8, ny))), { wrap: P, soft: 0.14, alpha: al, seed: s });
  puff([...cumulus(120, 150, 250, 34, 21, 0.62), ...cumulus(640, 132, 260, 30, 22, 0.6), ...cumulus(1010, 156, 290, 34, 23, 0.6), ...cumulus(1330, 128, 230, 28, 25, 0.6)], 0.8, 3);
  puff([...cumulus(60, 66, 330, 66, 31, 0.8), ...cumulus(520, 78, 300, 50, 32, 0.74), ...cumulus(900, 60, 360, 70, 33, 0.8), ...cumulus(1290, 84, 300, 52, 34, 0.78)], 0.94, 5);
  puff([...cumulus(300, -44, 400, 78, 41, 0.8), ...cumulus(800, -66, 420, 84, 42, 0.8), ...cumulus(1230, -40, 380, 76, 43, 0.8)], 0.94, 7);
  return c.canvas;
}

// ── เขา ผา ดงไม้หลังกำแพง ──
export function paintFar(k) {
  look(k); const { Q: q, x: ox, w: W, h: H, low } = FAR, c = sheet(W, H, q), oy = H - low; c.translate(ox, oy);
  // แนวเขาไกล
  for (const [y0, amp, n, seed, l, a] of [[-128, 46, 0.008, 3, 0.5, 0.9], [-98, 34, 0.013, 9, 0.38, 0.94]]) {
    c.beginPath(); c.moveTo(-ox, 4); for (let x = -ox; x <= W - ox; x += 4) c.lineTo(x, y0 - amp * (fbm(x * n + 40, seed, 3) - 0.5) * 2); c.lineTo(W - ox, 4); c.closePath();
    const z = (v) => css(mixc(L.CLIFF(v), L.HAZE, NIGHT ? 0.42 : 0.5), a); c.fillStyle = lg(c, 0, y0 - amp, 0, 0, [[0, z(l + 0.12)], [0.5, z(l)], [1, z(l + (NIGHT ? 0.16 : 0.3))]]); c.fill();
  }
  c.setTransform(q, 0, 0, q, 0, 0); const tone = { cliff: L.CLIFF, cap: L.CAP, tint: LOOKS[k].tint }, cliff = (list) => mesas(c, q, ox, oy, list.map((m) => ({ tone, haze: L.HAZE, base: 4, ...m })));
  cliff([{ x0: -560, x1: -380, top: -238, seed: 5, k: 0.26, fade: 90, fw: 40, cap: 12 }, { x0: -350, x1: -196, top: -252, seed: 6, k: 0.3, fade: 90, fw: 38, cap: 12 }, { x0: -230, x1: -150, top: -206, seed: 7, k: 0.36, fade: 80, fw: 30, cap: 9 }]);
  cliff([{ x0: 520, x1: 680, top: -196, seed: 12, k: 0.32, fade: 90, fw: 38, cap: 11 }, { x0: 604, x1: 790, top: -238, seed: 13, k: 0.24, fade: 90, fw: 40, cap: 12 }]);
  c.translate(ox, oy);
  // ดงไม้: พุ่มใหญ่ซ้อนสองชั้น ไกลจางกว่า
  const R = rng(17), wood = (y, k0, n, s, seed) => { for (let i = 0; i < n; i++) { const x = mix(-ox - 20, W - ox + 20, (i + R() * 0.7) / n), w = s * (0.8 + R() * 0.7), h = w * (0.44 + R() * 0.26); bush(c, x, y + R() * 6, w, h, seed + i, { k: k0, mist: L.HAZE, tone: L.BUSHES, size: 0.9, lit: R() * 0.08 }); } };
  wood(-92, NIGHT ? 0.46 : 0.5, 17, 120, 100); wood(-58, NIGHT ? 0.24 : 0.28, 15, 140, 200); wood(-20, NIGHT ? 0.16 : 0.2, 14, 130, 300);
  // ต้นไม้ทรงร่มริมผาขวา
  for (const [x, y, h, s] of [[566, -92, 74, 401], [676, -80, 92, 402], [470, -78, 52, 403]]) {
    c.strokeStyle = css(mixc(rgb(NIGHT ? '#2A1E54' : '#7A5458'), L.HAZE, 0.2)); c.lineCap = 'round'; for (const [dx, wd] of [[0, h * 0.11], [h * 0.28, h * 0.06], [-h * 0.26, h * 0.05]]) { c.lineWidth = wd; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + dx * 0.1, y - h * 0.4, x + dx, y - h * 0.78); c.stroke(); }
    for (const [dx, dy, w] of [[-h * 0.34, -h * 0.62, h * 0.9], [h * 0.36, -h * 0.6, h * 0.86], [0, -h * 0.8, h * 1.1]]) bush(c, x + dx, y + dy, w, w * 0.44, s + dx, { k: 0.18, mist: L.HAZE, tone: L.BUSHES, size: 0.8, lit: 0.05 });
  }
  glow(c, 100, 6, 900, 70, css(L.HAZE).startsWith('rgba') ? L.HAZE : '#000000', NIGHT ? 0.5 : 0.6);
  return c.canvas;
}

// ── งานหิน ──
const stone = (l, k = 0) => css(mixc(L.STONE(clamp(l)), L.HAZE, k));
/** หอกลมก่ออิฐ: แถวอิฐโค้งตามทรง แสงจากซ้าย ยอดผายมีใบเสมา */
function tower(c, x, w, h, seed, { k = 0.08, crown = 1.24 } = {}) {
  const R = rng(seed), rows = Math.round(h / 17), rh = h / rows, shade = (u) => 0.62 - 0.34 * u - 0.16 * u * u - 0.14 * Math.max(0, -u - 0.72) * 3;
  c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, [0, 0.12, 0.34, 0.6, 0.85, 1].map((t) => [t, stone(shade(t * 2 - 1), k)])); c.fillRect(x - w / 2, -h, w, h + 2);
  for (let r = 0; r < rows; r++) {
    const y1 = -r * rh, y0 = y1 - rh, n = 4, off = r % 2 ? 0.5 : 0; let a = -1;
    for (let i = 0; i <= n; i++) { const b = Math.min(1, -1 + 2 * (i + 1 - off) / n); if (b <= a) continue; const X0 = x + Math.sin(a * 1.42) / Math.sin(1.42) * w / 2, X1 = x + Math.sin(b * 1.42) / Math.sin(1.42) * w / 2, m = (a + b) / 2; if (X1 - X0 > 3) { const l = shade(m) + (R() - 0.5) * 0.1; slab(c, box(X0 + 0.5, y0 + 0.6, X1 - 0.5, y1 - 0.4), seed * 31 + r * 7 + i, { k: k + 0.02, r: 2.4, crack: 0.06, tex: 0.5, lit: (l - 0.6) * 0.9 }); } a = b; }
  }
  // เงาใต้ยอด + แสงขอบซ้าย
  c.fillStyle = lg(c, 0, -h, 0, -h + 34, [[0, css(L.STONE(0.02), 0.6)], [1, css(L.STONE(0.02), 0)]]); c.fillRect(x - w / 2, -h, w, 34);
  const cw = w * crown, band = (y0, y1, ww, s, lit) => { slab(c, box(x - ww / 2, y0, x + ww / 2, y1, 1), s, { k, r: 3, crack: 0.1, tex: 0.5, lit }); c.fillStyle = lg(c, x - ww / 2, 0, x + ww / 2, 0, [[0, css(L.STONE(1), 0.12)], [0.45, css(L.STONE(0), 0)], [1, css(L.STONE(0), 0.5)]]); c.fillRect(x - ww / 2, y0, ww, y1 - y0); };
  band(-h - 3, -h + 8, w * 1.1, seed + 900, -0.02); band(-h - 24, -h - 2, cw, seed + 901, 0.06); const n = 4, mw = cw / (n + (n - 1) * 0.62);
  for (let i = 0; i < n; i++) { const X = x - cw / 2 + i * mw * 1.62; slab(c, box(X, -h - 42, X + mw, -h - 22, 1), seed + 910 + i, { k, r: 3, crack: 0.1, tex: 0.6, lit: 0.12 - 0.09 * i }); c.fillStyle = css(L.STONE(1), 0.24); c.beginPath(); c.roundRect(X + 1.5, -h - 41.4, mw - 3, 2.6, 1.3); c.fill(); }
  c.fillStyle = css(L.STONE(1), 0.16); c.fillRect(x - cw / 2 + 2, -h - 24, cw - 4, 2);
}
/** กำแพงเรียบ มีอิฐโผล่เป็นหย่อม สันมีใบเสมา */
function wall(c, x0, x1, top, seed, { k = 0.12, merlon = 30, bricks = 1 } = {}) {
  const R = rng(seed), rh = 17, rows = Math.ceil(-top / rh); c.fillStyle = lg(c, 0, top, 0, 2, [[0, stone(0.5, k)], [0.55, stone(0.38, k)], [1, stone(0.3, k + 0.12)]]); c.fillRect(x0, top, x1 - x0, 2 - top);
  for (let r = 0; r < rows; r++) for (let x = x0 - (r % 2) * 18, i = 0; x < x1; i++) { const w = 26 + R() * 22, a = Math.max(x0, x), b = Math.min(x1, x + w), y = top + r * rh, show = noise(x * 0.018 + seed, r * 0.5) > 0.46 / bricks; if (b - a > 7) { c.save(); c.globalAlpha = show ? 0.86 : 0.3; slab(c, box(a + 0.6, y + 0.6, b - 0.6, Math.min(2, y + rh - 0.4)), seed * 13 + r * 97 + i, { k: k + 0.05, r: 3, crack: 0.08, tex: 0.4, lit: -0.14 + (R() - 0.5) * 0.07 - 0.1 * r / rows }); c.restore(); } x += w; }
  c.fillStyle = lg(c, 0, top + 8, 0, top + 34, [[0, css(L.STONE(0), 0.46)], [1, css(L.STONE(0), 0)]]); c.fillRect(x0, top + 8, x1 - x0, 26);
  slab(c, box(x0 - 1, top - 3, x1 + 1, top + 9), seed + 700, { k, r: 3, crack: 0, tex: 0.3, lit: 0.04 }); const n = Math.round((x1 - x0) / (merlon * 1.72)), st = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const X = x0 + (i + 0.5) * st - merlon / 2; slab(c, box(X, top - 18, X + merlon, top - 1, 1), seed + 710 + i, { k, r: 3.4, crack: 0.12, tex: 0.6, lit: 0.05 }); c.fillStyle = css(L.STONE(1), 0.22); c.beginPath(); c.roundRect(X + 2, top - 17.4, merlon - 4, 2.6, 1.3); c.fill(); }
}
/** ผิวทองหรือผ้า: ไล่เฉด + เงาขอบล่างขวา + แสงขอบซ้ายบน (ไม่มีเส้นดำ) */
export function form(c, path, [x0, y0, x1, y1], tone, { hi = 0.92, lo = 0.2, e = 3 } = {}) {
  path(); c.fillStyle = lg(c, x0, y0, x1, y1, [[0, css(tone(hi))], [0.45, css(tone((hi + lo) / 2 + 0.06))], [1, css(tone(lo))]]); c.fill(); c.save(); path(); c.clip(); c.translate(-e * 0.35, -e * 0.4); for (const [w, a] of [[e * 2.2, 0.16], [e * 1.2, 0.26], [e * 0.5, 0.4]]) { c.strokeStyle = css(tone(0.02), a); c.lineWidth = w; path(); c.stroke(); } c.translate(e * 0.7, e * 0.8); c.strokeStyle = css(tone(1), 0.55); c.lineWidth = e * 0.34; path(); c.globalCompositeOperation = 'source-atop'; c.stroke(); c.restore();
}
const AMBER = () => (NIGHT ? ramp([[0, '#5A2A2E'], [0.25, '#9A5528'], [0.5, '#D68E30'], [0.75, '#F6C24E'], [1, '#FFF0A8']]) : ramp([[0, '#7A3E2A'], [0.25, '#B8702E'], [0.5, '#EDA638'], [0.75, '#FFD562'], [1, '#FFF7C4']]));
const PLUM = () => (NIGHT ? ramp([[0, '#1E0A40'], [0.3, '#361264'], [0.55, '#54208A'], [0.8, '#7A3CB4'], [1, '#B27CE0']]) : ramp([[0, '#38124E'], [0.3, '#561F78'], [0.55, '#78329C'], [0.8, '#A256C2'], [1, '#D8A0E8']]));
/** กล้วยลูกใหญ่โค้ง: โคนที่ (0,0) ชี้ขึ้น ปลายก้านอยู่ (24, -92) เมื่อ s = 1 */
export function hornBanana(c, x, y, s, side, tone) {
  c.save(); c.translate(x, y); c.scale(s * side, s);
  const body = () => { c.beginPath(); c.moveTo(-26, 2); c.bezierCurveTo(6, 2, 26, -30, 15, -84); c.lineTo(17, -95); c.lineTo(26, -95); c.lineTo(27, -84); c.bezierCurveTo(50, -34, 34, 14, -8, 22); c.bezierCurveTo(-20, 22, -32, 12, -26, 2); c.closePath(); };
  form(c, body, [-6, -70, 34, 16], tone, { hi: 0.94, lo: 0.3, e: 4 }); c.save(); body(); c.clip(); c.strokeStyle = css(tone(0.24), 0.34); c.lineWidth = 2.4; c.beginPath(); c.moveTo(23, -90); c.bezierCurveTo(34, -34, 22, 4, -22, 12); c.stroke(); c.strokeStyle = css(tone(1), 0.6); c.lineWidth = 3; c.beginPath(); c.moveTo(19, -78); c.bezierCurveTo(26, -36, 10, -4, -14, 5); c.stroke(); c.fillStyle = css(tone(0.12), 0.8); c.fillRect(15, -97, 13, 6); c.restore(); c.restore();
}
/** ลายสลักทองบนธง: เถาม้วนสองข้างกับหยดกลาง */
const flourish = (c, x, y, s, tone) => { c.strokeStyle = css(tone(0.66)); c.lineWidth = 1.7 * s; c.lineCap = 'round'; for (const g of [-1, 1]) { c.beginPath(); c.moveTo(x, y + 4 * s); c.bezierCurveTo(x + g * 4 * s, y + 3 * s, x + g * 10 * s, y + 2 * s, x + g * 9 * s, y - 3 * s); c.bezierCurveTo(x + g * 8 * s, y - 6 * s, x + g * 4 * s, y - 4 * s, x + g * 6 * s, y - 1 * s); c.stroke(); } c.fillStyle = css(tone(0.8)); c.beginPath(); c.moveTo(x, y - 9 * s); c.quadraticCurveTo(x + 3 * s, y - 3 * s, x, y + 3 * s); c.quadraticCurveTo(x - 3 * s, y - 3 * s, x, y - 9 * s); c.fill(); };
function banner(c, x, top, w, h) {
  const g = AMBER(), p = PLUM(), cloth = (i = 0) => { c.beginPath(); c.moveTo(x - w / 2 + i, top + i); c.lineTo(x + w / 2 - i, top + i); c.lineTo(x + w / 2 - i, top + h - i * 0.4); c.lineTo(x, top + h - w * 0.42 - i * 0.9); c.lineTo(x - w / 2 + i, top + h - i * 0.4); c.closePath(); };
  c.save(); c.translate(4, 5); cloth(); c.fillStyle = css(L.STONE(0), 0.42); c.fill(); c.restore(); form(c, () => cloth(), [x - w / 2, top, x + w / 2, top + h], g, { hi: 0.82, lo: 0.36, e: 1.6 });
  c.save(); cloth(3.2); c.fillStyle = lg(c, x - w / 2, top, x + w / 2, top, [[0, css(p(0.52))], [0.22, css(p(0.7))], [0.42, css(p(0.42))], [0.66, css(p(0.6))], [1, css(p(0.26))]]); c.fill(); c.clip(); c.fillStyle = lg(c, 0, top, 0, top + h, [[0, css(p(0), 0.42)], [0.16, css(p(0), 0)], [0.8, css(p(0), 0.1)], [1, css(p(0), 0.36)]]); c.fillRect(x - w, top, w * 2, h); c.restore();
  const s = w / 44; flourish(c, x, top + h * 0.2, s, g); flourish(c, x, top + h * 0.69, s, g); c.save(); c.translate(x, top + h * 0.46); c.rotate(0.72); hornBanana(c, -5 * s, 10 * s, 0.26 * s, 1, g); c.restore();
  form(c, () => { c.beginPath(); c.roundRect(x - w / 2 - 6, top - 4, w + 12, 5, 2.5); }, [0, top - 4, 0, top + 2], g, { e: 1.2 }); for (const d of [-1, 1]) form(c, () => { c.beginPath(); c.arc(x + d * (w / 2 + 7), top - 1.6, 4, 0, TAU); }, [x + d * (w / 2 + 7) - 3, top - 5, x + d * (w / 2 + 7) + 3, top + 2], g, { e: 1.4 });
}
/** บัลลังก์เขากล้วย · (0, y) = กลางขอบล่างของฐาน */
function throne(c, y) {
  const g = AMBER(), p = PLUM(), rr = (x, Y, w, h, r) => () => { c.beginPath(); c.roundRect(x, Y, w, h, r); }; c.save(); c.translate(0, y); glow(c, 0, 0, 62, 9, L.STONE(0), 0.7);
  for (const d of [-1, 1]) hornBanana(c, d * 24, -24, 0.68, d, g);
  // พนัก
  const back = (i) => () => { c.beginPath(); c.moveTo(-23 + i, -18); c.lineTo(-23 + i, -54); c.bezierCurveTo(-23 + i, -74 + i, 23 - i, -74 + i, 23 - i, -54); c.lineTo(23 - i, -18); c.closePath(); };
  form(c, back(0), [-22, -72, 22, -16], g, { hi: 0.9, lo: 0.34, e: 2 }); form(c, back(4.6), [-16, -66, 18, -18], p, { hi: 0.78, lo: 0.24, e: 3 });
  for (const [X, Y] of [[0, -56], [-8.4, -48], [8.4, -48], [0, -40], [-8.4, -32], [8.4, -32]]) { glow(c, X, Y, 6, 5, p(0), 0.55); c.fillStyle = css(g(0.86)); oval(c, X, Y, 1.4, 1.4); } c.strokeStyle = css(p(0.04), 0.34); c.lineWidth = 0.9; for (const d of [-1, 1]) for (const o of [-16, 0, 16]) { c.beginPath(); c.moveTo(-15, -44 + o * 0.9 + d * 15); c.lineTo(15, -44 + o * 0.9 - d * 15); c.save(); c.restore(); }
  // มงกุฎ
  const crown = () => { c.beginPath(); c.moveTo(-15, -67); c.lineTo(-18, -80); c.lineTo(-9, -74); c.lineTo(0, -86); c.lineTo(9, -74); c.lineTo(18, -80); c.lineTo(15, -67); c.quadraticCurveTo(0, -71, -15, -67); c.closePath(); }; form(c, crown, [-14, -84, 14, -66], g, { hi: 1, lo: 0.4, e: 1.6 }); for (const [X, Y, r] of [[-18, -81, 2.2], [0, -87.4, 2.6], [18, -81, 2.2]]) form(c, () => { c.beginPath(); c.arc(X, Y, r, 0, TAU); }, [X - r, Y - r, X + r, Y + r], g, { hi: 1, lo: 0.4, e: 1 }); c.fillStyle = css(p(0.9)); oval(c, 0, -72, 2.2, 2.6);
  // เบาะ ที่วางแขน ฐาน
  form(c, rr(-26, -24, 52, 10, 5), [-20, -26, 16, -12], p, { hi: 0.9, lo: 0.34, e: 2.4 });
  for (const d of [-1, 1]) { form(c, () => { c.beginPath(); c.moveTo(d * 25, -14); c.lineTo(d * 25, -27); c.quadraticCurveTo(d * 28, -35, d * 36, -34); c.quadraticCurveTo(d * 44, -31, d * 40, -24); c.quadraticCurveTo(d * 36, -21, d * 35, -14); c.closePath(); }, [d * 32 - 9, -36, d * 32 + 9, -12], g, { hi: 0.92, lo: 0.3, e: 2 }); c.strokeStyle = css(g(0.2), 0.7); c.lineWidth = 1.3; c.beginPath(); c.arc(d * 36.6, -28.6, 3, 0.4, 5.4); c.stroke(); }
  form(c, rr(-40, -15, 80, 5, 2.4), [0, -15, 0, -9], g, { hi: 0.94, lo: 0.4, e: 1.3 }); form(c, rr(-35, -10.4, 70, 9, 2), [-30, -11, 30, 0], g, { hi: 0.66, lo: 0.2, e: 2 }); form(c, rr(-40, -2.6, 80, 4.6, 2.2), [0, -3, 0, 2], g, { hi: 0.9, lo: 0.34, e: 1.2 }); c.save(); c.translate(0, -5.4); c.rotate(0.9); hornBanana(c, 0, 4, 0.13, 1, g); c.restore();
  c.restore();
}

// ── กำแพงวังทั้งผืน ──
export function paintCastle(k) {
  look(k); const { Q: q, x: ox, w: W, h: H, low, seat } = CASTLE, c = sheet(W, H, q), oy = H - low; c.translate(ox, oy);
  const layer = (paint, cut) => { const s = sheet(W, H, q); s.translate(ox, oy); paint(s); if (cut) { s.globalCompositeOperation = 'destination-out'; cut(s); } c.drawImage(s.canvas, -ox, -oy, W, H); s.canvas.width = 0; };
  const hole = (s, x, y, r) => { s.globalAlpha = 1; s.fillStyle = '#000'; s.beginPath(); s.moveTo(x - r, 6); s.lineTo(x - r, y); s.arc(x, y, r, Math.PI, 0); s.lineTo(x + r, 6); s.closePath(); s.fill(); };
  const o = { k: 0.06 };
  // กำแพงซ้าย มีซุ้มเปิดเห็นสวนหลังวัง
  layer((s) => { wall(s, -520, -300, -128, 11, { bricks: 1.1 }); voussoirs(s, -400, -62, 32, 13, Math.PI, 0, 9, 14, o); wall(s, -214, -124, -146, 12, { bricks: 1.2, k: 0.1 }); voussoirs(s, -168, -70, 29, 13, Math.PI, 0, 9, 15, o); }, (s) => { hole(s, -400, -62, 32); hole(s, -168, -70, 29); });
  for (const [x, h, r] of [[-400, 62, 32], [-168, 70, 29]]) for (const d of [-1, 1]) { slab(c, box(x + d * (r + 6) - 7, -h, x + d * (r + 6) + 7, 2), 40 + x + d, { ...o, r: 3, lit: d < 0 ? 0.02 : 0.08 }); slab(c, box(x + d * (r + 6) - 10, -h - 5, x + d * (r + 6) + 10, -h + 3), 50 + x + d, { ...o, r: 2.4, lit: 0.1 }); }
  // กำแพงขวายาว เรียบ ๆ (บอสยืนหน้าตรงนี้)
  layer((s) => wall(s, 122, 760, -112, 13, { k: 0.16, bricks: 0.86, merlon: 30 }));
  // ซุ้มบัลลังก์: ผนังโค้งระหว่างสองหอ
  layer((s) => {
    s.beginPath(); s.moveTo(-74, 2); s.lineTo(-74, -146); s.bezierCurveTo(-56, -186, 56, -186, 74, -146); s.lineTo(74, 2); s.closePath(); s.fillStyle = lg(s, -70, -180, 70, -20, [[0, stone(0.68, 0.06)], [0.5, stone(0.5, 0.06)], [1, stone(0.32, 0.06)]]); s.fill(); s.save(); s.clip(); const R = rng(77); for (let r = 0; r < 11; r++) for (let x = -80 - (r % 2) * 14; x < 80;) { const w = 24 + R() * 16; s.globalAlpha = 0.5; slab(s, box(x + 0.5, -184 + r * 17, x + w - 0.5, -168 + r * 17), 500 + r * 31 + x, { k: 0.08, r: 3, crack: 0.05, tex: 0.4, lit: -0.04 }); x += w; } s.restore();
    voussoirs(s, 0, -92, 56, 13, Math.PI * 0.995, 0.005, 11, 61, { ...o, lit: 0.06 });
    // คิ้วโค้งบนสุด
    for (let i = 0; i < 9; i++) { const at = (t) => { const u = t * 2 - 1; return [u * 76, -146 - 31 * (1 - u * u) * 1.0 - 4]; }, a = at(i / 9), b = at((i + 1) / 9); slab(s, [[a[0] - 0.8, a[1] - 9], [b[0] + 0.8, b[1] - 9], [b[0] + 0.8, b[1] + 4], [a[0] - 0.8, a[1] + 4]], 80 + i, { ...o, r: 1.4, crack: 0.1, tex: 0.5, lit: 0.1 - 0.012 * i }); } s.strokeStyle = css(L.STONE(1), 0.3); s.lineWidth = 2; s.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 15 - 1; s.lineTo(u * 75, -146 - 31 * (1 - u * u) - 11.6); } s.stroke(); s.strokeStyle = css(L.STONE(0), 0.34); s.lineWidth = 3; s.beginPath(); for (let i = 0; i <= 30; i++) { const u = i / 15 - 1; s.lineTo(u * 74, -146 - 31 * (1 - u * u) + 1.6); } s.stroke();
    carve(s, 0, -161, 13.5, { k: 0.04 }); for (const d of [-1, 1]) { s.strokeStyle = css(L.STONE(0.12), 0.6); s.lineWidth = 1.7; s.beginPath(); s.moveTo(d * 20, -154); s.quadraticCurveTo(d * 34, -156, d * 42, -166); s.stroke(); for (const t of [0.2, 0.45, 0.7, 0.95]) { const X = d * mix(20, 42, t), Y = mix(-154, -165, t * t); for (const g of [-1, 1]) { s.fillStyle = css(L.STONE(g < 0 ? 0.92 : 0.18), 0.5); s.save(); s.translate(X, Y); s.rotate(d * (g * 0.9 - 0.5)); s.beginPath(); s.ellipse(d * 4, 0, 4.4, 1.8, 0, 0, TAU); s.fill(); s.restore(); } } }
  }, (s) => hole(s, 0, -92, 56));
  // บันไดกับแท่น
  const steps = [[70, 0, 10], [62, -10, 9], [55, -19, 9], [48, -28, 9]]; slab(c, box(-92, -30, 92, 2, 1), 90, { ...o, lit: -0.06 }); for (const [w, y, h] of steps) { const n = 3; for (let i = 0; i < n; i++) slab(c, box(mix(-w, w, i / n), y - h, mix(-w, w, (i + 1) / n), y + 1, 0.6), 91 + w + i, { ...o, r: 2.2, crack: 0.12, tex: 0.6, lit: 0.05 - 0.05 * i }); c.fillStyle = css(L.STONE(1), NIGHT ? 0.26 : 0.4); c.beginPath(); c.roundRect(-w + 1, y - h, w * 2 - 2, 2.4, 1.2); c.fill(); c.fillStyle = css(L.STONE(0), 0.24); c.fillRect(-w + 1, y - 2, w * 2 - 2, 2.4); }
  glow(c, 0, -40, 60, 14, '#FFC766', NIGHT ? 0.3 : 0.2); throne(c, seat.y);
  // หอ
  tower(c, -92, 48, 158, 21); tower(c, 92, 48, 158, 22); tower(c, -254, 72, 186, 23, { crown: 1.2 }); for (const x of [-92, 92]) { slab(c, box(x - 30, -14, x + 30, 2, 2), 120 + x, { ...o, r: 3 }); slab(c, box(x - 27, -24, x + 27, -13, 1), 122 + x, { ...o, r: 3, lit: 0.06 }); } slab(c, box(-296, -15, -212, 2, 2), 130, { ...o, r: 3 });
  // ธง มอส เถา
  banner(c, -190, -146, 36, 108); banner(c, 140, -122, 34, 90); banner(c, -338, -124, 32, 88);
  drape(c, () => -147, -166, -124, 24, 201, { k: 0.05 }); drape(c, () => -183, 64, 106, 19, 202, { k: 0.05 }); drape(c, () => -113, 170, 222, 19, 203, { k: 0.08 }); drape(c, () => -113, 512, 566, 21, 204, { k: 0.1 }); drape(c, () => -113, 350, 388, 14, 209, { k: 0.1 }); drape(c, () => -211, -298, -254, 19, 205, { k: 0.05 }); drape(c, () => -30, -96, -52, 13, 206, { k: 0.03 }); drape(c, () => -30, 56, 96, 12, 207, { k: 0.03 }); drape(c, () => -129, -484, -430, 20, 208, { k: 0.06 });
  hangs(c, -126, -120, 74, 31, 4, 0.12, 9); hangs(c, 124, -100, 56, 32, 3, 0.12, 8); hangs(c, -216, -160, 66, 33, 4, 0.1, 9);
  // โคนกำแพง: พุ่ม ก้อนหิน หญ้า
  shrubs(c, [[-496, 4, 80, 30, 301], [-356, 4, 60, 24, 302], [-214, 4, 54, 24, 303], [-126, 4, 46, 20, 304], [126, 4, 60, 26, 305], [262, 4, 90, 26, 306], [398, 4, 70, 18, 307], [560, 4, 96, 28, 308], [716, 4, 100, 30, 309]], NIGHT ? 0.2 : 0.16);
  boulder(c, -118, 5, 44, 22, 311, { k: 0.06 }); boulder(c, 118, 5, 40, 20, 312, { k: 0.06 }); boulder(c, 236, 5, 34, 14, 313, { k: 0.12, moss: 0 }); boulder(c, -310, 5, 50, 26, 314, { k: 0.06 }); boulder(c, 608, 5, 44, 18, 315, { k: 0.12 });
  edge(c, -520, 760, 5, 64, 8, 320, NIGHT ? -0.1 : 0, 0.3); glow(c, 120, 8, 760, 26, L.HAZE, NIGHT ? 0.55 : 0.5);
  return c.canvas;
}
export const paintYard = (k) => { look(k); return paintTerrace(); };

// ── ของริมทาง ──
const ART = {
  /** ก้อนหินสลักกล้วยคลุมมอส */
  mark(c) { shrubs(c, [[56, 1, 60, 34, 11], [-58, 1, 44, 22, 12]], 0.1); boulder(c, -4, 2, 92, 78, 13, { moss: 0 }); carve(c, -4, -38, 20, { k: 0.02 }); for (const d of [-1, 1]) for (let i = 0; i < 4; i++) { const a = 0.5 + i * 0.3, X = -4 + d * Math.sin(a) * 27, Y = -30 + Math.cos(a) * 20; c.save(); c.translate(X, Y); c.rotate(d * -a); c.fillStyle = css(L.STONE(0.12), 0.45); c.beginPath(); c.ellipse(0, 0, 4.6, 1.9, 0, 0, TAU); c.fill(); c.restore(); } drape(c, (x) => -76 + Math.pow((x + 10) / 44, 2) * 22, -44, 22, 26, 14); boulder(c, 58, 3, 42, 24, 15); edge(c, -72, 82, 3, 18, 9, 16, 0.02); },
  mark2(c) { boulder(c, 6, 2, 72, 56, 21, { moss: 0 }); carve(c, 6, -26, 14, { k: 0.02 }); drape(c, (x) => -55 + Math.pow((x - 10) / 34, 2) * 16, -14, 40, 18, 22); boulder(c, -42, 3, 34, 17, 23); shrubs(c, [[50, 2, 40, 16, 24]], 0.05); edge(c, -56, 62, 3, 15, 8, 25, 0.02); },
  gems(c) { shoots(c, -62, 1, 34, 31, { n: 6 }); boulder(c, -8, 2, 86, 26, 33, { moss: 0 }); glow(c, -6, -34, 52, 44, '#A05CFF', NIGHT ? 0.6 : 0.3); const v = { tone: VIOLET }; crystal(c, -24, -12, 15, 34, -0.42, v); crystal(c, 12, -12, 15, 38, 0.38, v); crystal(c, -6, -10, 22, 62, 0.01, v); crystal(c, -14, -8, 11, 22, -0.2, v); boulder(c, 40, 3, 48, 20, 34); crystal(c, 34, -12, 12, 26, 0.14, v); crystal(c, 43, -10, 9, 17, 0.5, v); shrubs(c, [[72, 2, 34, 15, 35]], 0.04); edge(c, -78, 80, 3, 18, 9, 36, 0.02); },
  gem(c) { boulder(c, 0, 2, 58, 17, 41, { moss: 0 }); glow(c, 2, -22, 36, 32, '#A05CFF', NIGHT ? 0.55 : 0.28); const v = { tone: VIOLET }; crystal(c, -10, -6, 11, 24, -0.36, v); crystal(c, 12, -6, 11, 22, 0.42, v); crystal(c, 1, -5, 15, 42, 0.03, v); shrubs(c, [[-36, 2, 36, 16, 42], [38, 2, 30, 13, 43]], 0.04); edge(c, -48, 48, 3, 12, 8, 44, 0.02); },
  hedge(c) { shrubs(c, [[-84, 2, 100, 46, 51], [10, 2, 130, 60, 52], [92, 2, 90, 42, 53], [-36, 3, 90, 34, 54], [58, 3, 90, 30, 55]], 0.12); boulder(c, -116, 3, 38, 18, 56, { k: 0.08 }); edge(c, -128, 128, 4, 24, 8, 57, 0, 0.08); },
  rocks(c) { boulder(c, -26, 2, 68, 34, 61); boulder(c, 26, 3, 50, 24, 62); boulder(c, 62, 3, 24, 11, 63, { moss: 0 }); shoots(c, -66, 1, 26, 64, { n: 6 }); edge(c, -74, 76, 3, 16, 8, 65, 0.02); },
  bush(c) { shrubs(c, [[-40, 2, 72, 36, 71], [26, 2, 86, 42, 72], [66, 2, 44, 22, 73]], 0.03); shoots(c, -4, 2, 34, 74, { n: 6 }); edge(c, -80, 84, 3, 18, 8, 75, 0.02); },
  /** พระจันทร์กล้วย: คืน = ทองสว่าง · เช้า = เงาจาง ๆ */
  moon(c) { const T = NIGHT ? ramp([[0, '#B8701E'], [0.25, '#E9A02E'], [0.5, '#FFCB45'], [0.75, '#FFE67E'], [1, '#FFFBD8']]) : ramp([[0, '#E8C8D8'], [0.5, '#F4DCE0'], [1, '#FFF6EC']]); c.save(); c.translate(2, -40); c.rotate(0.62); hornBanana(c, -10, 30, 1.02, 1, T); c.restore(); if (NIGHT) { c.save(); c.globalCompositeOperation = 'source-atop'; glow(c, -20, -30, 60, 44, '#FFF6C0', 0.5); c.restore(); } },
  sprout(c) { shoots(c, 0, 2, 26, 81, { n: 6, lit: 0.08 }); edge(c, -28, 28, 3, 8, 7, 82, 0.04); },
};
export const paintProps = (k) => { look(k); return board(PROPS, ART); };
export { GOLD };
