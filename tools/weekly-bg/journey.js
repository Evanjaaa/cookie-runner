// tools/weekly-bg/journey.js — แนวของใหญ่ใกล้กล้องที่ปัดผ่านหน้าจอตอนเปลี่ยนด่าน (31 ธ.ค. 2026)
//   leaves = ใบกล้วยหนาทึบ (ด่าน 1→2) · vines = ลำต้นใหญ่กับเถาวัลย์ (2→3) · stone = ผนังหินกับเสาหินมีมอส ผลึกม่วง (3→4)
//   ใช้ตัววาดใบ ลำต้น เถา หิน ชุดเดียวกับฉากของแต่ละด่าน · อยู่ใกล้กล้องจึงเบลอนิดหนึ่ง · ช่วงกลางทึบสนิท
import { clamp, mix, rng, rgb, css, mixc, ramp, sheet, lg, glow, noise } from './brush.js';
import { leaf, stem } from './banana-tree.js';
import { creeper, bush, fern } from './jungle.js';
import { VIOLET, box, crystal, drape, hangs, shoots, slab } from './valley.js';
import { STRAYS, WALL } from '/src/render/journey/walls.js';

const [A, B] = WALL.core, W = WALL.w, H = WALL.h, T = -WALL.top;
const pal = (top, back, rim, rib) => ({ top: ramp(top), back: ramp(back), rim, rib });
const SUNNY = pal([[0, '#125A3E'], [0.2, '#1F7A48'], [0.42, '#3F9E48'], [0.62, '#74C24A'], [0.8, '#AEDC5A'], [1, '#EEF79A']], [[0, '#0F4E3E'], [0.3, '#1F7450'], [0.6, '#44A058'], [0.85, '#84CC6C'], [1, '#CDEE9A']], ['#E4F592', '#1F7A44'], ['#4A9C68', '#4C9C40', '#B0DC90', '#E8F4A8']);
const DEEP = pal([[0, '#08403C'], [0.2, '#0C5C4C'], [0.42, '#1A8458'], [0.62, '#3FAE60'], [0.8, '#86D46A'], [1, '#E2F59A']], [[0, '#0A3A44'], [0.3, '#125A52'], [0.6, '#268460'], [0.85, '#58B474'], [1, '#B4E49A']], ['#CDEE86', '#0E6248'], ['#2F8A64', '#2F8C4C', '#90D08C', '#D6F0A0']);
const DUSKY = pal([[0, '#26305C'], [0.2, '#2C4C68'], [0.42, '#357C68'], [0.62, '#5FA86A'], [0.8, '#A6CC78'], [1, '#EEEFA6']], [[0, '#2A2658'], [0.3, '#3A4470'], [0.6, '#52787A'], [0.85, '#86AE8A'], [1, '#CFE0A8']], ['#DCE89A', '#34586A'], ['#5A7E86', '#4C8468', '#A6C69C', '#E2ECB0']);

/** พื้นทึบของช่วงกลาง ขอบหยักนุ่ม */
function base(c, stops, rough = 70, seed = 1) {
  c.fillStyle = lg(c, 0, 0, W, 0, stops); c.beginPath();
  for (let i = 0; i <= 30; i++) c.lineTo(A - 60 + rough * (noise(i * 0.55, seed) - 0.5), H * i / 30); for (let i = 30; i >= 0; i--) c.lineTo(B + 60 + rough * (noise(i * 0.55, seed + 9) - 0.5), H * i / 30);
  c.closePath(); c.fill();
}
/** ใบกล้วยแถวหนึ่ง: ริมสองข้างชี้ออกนอก กลางชี้คละกัน */
function fronds(c, R, n, { L, w, pick, lit = 0, inset = 0, k = 0 }) {
  const list = Array.from({ length: n }, (_, i) => ({ u: (i + R()) / n, v: R() })).sort(() => R() - 0.5);
  for (const { u, v } of list) {
    const x = mix(A + inset, B - inset, u), side = u < 0.22 ? -1 : u > 0.78 ? 1 : R() < 0.5 ? -1 : 1, y = mix(-10, H + 60, v), len = L * (0.8 + R() * 0.45);
    leaf(c, x, y, { el: mix(-34, 74, v) + (R() - 0.5) * 34, side, L: len, drop: 0.5 + R() * 0.9, w: w * (0.85 + R() * 0.35), seed: 1 + Math.floor(R() * 9999), pal: pick(u, R), lit: lit + (R() - 0.5) * 0.08, k, tear: 0.7, fine: 0.62, back: R() < 0.24 ? 1 : 0 });
  }
}
/** ใบริมสองข้างกับแถวล่าง: ปิดพื้นทึบไม่ให้เห็นเป็นขอบเปล่า */
function rim(c, R, { L, w, pick, lit = 0, foot = 9 }) {
  for (const g of [-1, 1]) for (let i = 0; i < 7; i++) { const y = mix(10, H + 20, i / 6), x = g < 0 ? A + 40 : B - 40; leaf(c, x, y, { el: mix(6, 44, i / 6) + (R() - 0.5) * 20, side: g, L: L * (0.8 + R() * 0.3), drop: 0.6 + R() * 0.7, w: w * (0.9 + R() * 0.3), seed: 1 + Math.floor(R() * 9999), pal: pick(g < 0 ? 0 : 1, R), lit, tear: 0.7, fine: 0.62 }); }
  for (let i = 0; i < foot; i++) { const u = (i + 0.5) / foot; leaf(c, mix(A, B, u), H + 50, { el: 62 + R() * 22, side: R() < 0.5 ? -1 : 1, L: L * (0.75 + R() * 0.3), drop: 0.7 + R() * 0.6, w: w * 0.95, seed: 1 + Math.floor(R() * 9999), pal: pick(u, R), lit: lit + 0.04, tear: 0.7, fine: 0.62 }); }
}
const pack = (c) => { const o = sheet(W, H, 1); o.filter = 'blur(1.6px)'; o.drawImage(c.canvas, 0, 0, W, H); o.filter = 'none'; c.canvas.width = 0; return o; };
/** เงาบน-ล่างให้ดูอยู่ใกล้กล้อง (ทับเฉพาะที่มีภาพ) */
function near(o, col, a = 0.5) { o.globalCompositeOperation = 'source-atop'; for (const [y0, y1] of [[0, 250], [H, H - 230]]) { o.fillStyle = lg(o, 0, y0, 0, y1, [[0, css(rgb(col), a)], [1, css(rgb(col), 0)]]); o.fillRect(0, 0, W, H); } o.globalCompositeOperation = 'source-over'; return o; }

export const ART = {
  leaves() {
    const c = sheet(W, H, 1), R = rng(311); base(c, [[0.1, '#1C6B45'], [0.45, '#0E5444'], [1, '#143A50']]);
    const by = (u, r) => (u + (r() - 0.5) * 0.3 < 0.46 ? SUNNY : DEEP);
    fronds(c, R, 26, { L: 330, w: 92, pick: by, lit: -0.3, k: 0 }); rim(c, R, { L: 330, w: 96, pick: by, lit: -0.2 }); fronds(c, R, 18, { L: 360, w: 104, pick: by, lit: -0.12 }); fronds(c, R, 15, { L: 390, w: 118, pick: by, lit: 0.04 });
    const o = near(pack(c), '#0A3040', 0.55); for (const [x, y, r] of [[980, 300, 90], [1180, 470, 110], [1330, 250, 80], [820, 560, 70]]) { o.globalCompositeOperation = 'source-atop'; glow(o, x, y, r * 1.5, r * 1.5, '#A26BFF', 0.34); } o.globalCompositeOperation = 'source-over'; return o.canvas;
  },
  vines() {
    const c = sheet(W, H, 1), R = rng(523); base(c, [[0.1, '#0A4844'], [0.55, '#0D5648'], [1, '#1F7A4E']]);
    const by = (u, r) => (u + (r() - 0.5) * 0.3 < 0.62 ? DEEP : SUNNY);
    fronds(c, R, 26, { L: 300, w: 84, pick: by, lit: -0.32 }); rim(c, R, { L: 280, w: 82, pick: by, lit: -0.22, foot: 5 }); fronds(c, R, 8, { L: 330, w: 96, pick: by, lit: -0.18 });
    const bark = ramp([[0, '#4A3830'], [0.28, '#7A583C'], [0.55, '#AA8052'], [0.8, '#D6B27A'], [1, '#F6E2AE']]), moss = ramp([[0, '#1E5440'], [0.4, '#4A8A4C'], [0.75, '#8CBC62'], [1, '#D2E698']]);
    for (const [x, lean, w, s] of [[430, 60, 170, 3], [860, -50, 210, 7], [1270, 40, 180, 11]]) { c.fillStyle = 'rgba(6,34,34,.42)'; c.beginPath(); c.ellipse(x + 40, H * 0.55, w * 0.72, H * 0.7, 0, 0, 7); c.fill(); stem(c, x, H + 40, { lean, h: H + 90, w, seed: s, k: 0, bark, moss, mist: rgb('#C4EEDB') }); }
    const hang = (x, y0, sag, x1, seed, w = 13) => creeper(c, (t) => [mix(x, x1, t), y0 + sag * 4 * t * (1 - t) * (0.9 + 0.2 * noise(t * 3, seed)) + 30 * t], Math.hypot(x1 - x, sag * 2), w, { seed, size: 44, gap: 46, from: 0.02 });
    hang(260, -30, 210, 900, 5); hang(720, -40, 270, 1420, 6, 15); hang(330, 120, 260, 1240, 8, 11); hang(1000, -20, 180, 1560, 9);
    for (const [x, len, s] of [[250, 420, 21], [345, 300, 22], [610, 470, 23], [1060, 380, 24], [1420, 460, 25], [1500, 280, 26]]) creeper(c, (t) => [x + 22 * Math.sin(t * 5 + s), -20 + len * t], len, 9, { seed: s, size: 38, gap: 38 });
    fronds(c, R, 9, { L: 330, w: 100, pick: by, lit: 0.02 }); for (const [x, h, s] of [[330, 190, 31], [640, 170, 32], [1040, 200, 33], [1400, 210, 34]]) fern(c, x, H - 30, h, h * 1.2, s, { lit: 0 });
    return near(pack(c), '#062C34', 0.5).canvas;
  },
  stone() {
    const c = sheet(W, H, 1), R = rng(877); base(c, [[0.1, '#6E5A78'], [0.6, '#54406E'], [1, '#3E2C60']], 20);
    const rows = 9, rh = H / rows; for (let q = 0; q <= rows; q++) for (let x = A - 40 - (q % 2) * 60; x < B + 40;) { const w = 110 + R() * 70, a = Math.max(A - 40, x), b = Math.min(B + 40, x + w); if (b - a > 20) slab(c, box(a + 1.5, q * rh + 1.5, b - 1.5, (q + 1) * rh - 1.5), 300 + q * 41 + Math.round(x), { r: 13, crack: 0.35, tex: 1, lit: 0.02 - 0.16 * (x - A) / (B - A) + (R() - 0.5) * 0.1 }); x += w; }
    c.fillStyle = 'rgba(48,26,84,.3)'; c.fillRect(A - 40, 0, B - A + 80, H);
    // เสาหินใหญ่ยื่นออกมาหน้าผนัง
    for (const [x, w, s] of [[A - 20, 170, 1], [860, 200, 2], [B + 14, 176, 3]]) { if (s < 3) { c.fillStyle = 'rgba(32,16,60,.5)'; c.fillRect(x + w / 2 - 6, 0, 46, H); } c.fillStyle = '#4A3560'; c.fillRect(x - w / 2 + 8, 0, w - 16, H); for (let q = 0; q <= 6; q++) slab(c, box(x - w / 2 + (q % 2) * 6, q * H / 6.4 + 2, x + w / 2 - (q % 2) * 5, (q + 1) * H / 6.4 - 2), 700 + s * 20 + q, { r: 20, crack: 0.5, lit: 0.12 - s * 0.03 }); slab(c, box(x - w * 0.62, 176, x + w * 0.62, 222), 790 + s, { r: 12, crack: 0.1, lit: 0.16 }); drape(c, () => 176, x - w * 0.6, x + w * 0.6, 60, 800 + s, { lit: 0.02 }); drape(c, () => 0, x - w * 0.5, x + w * 0.5, 74, 810 + s, { lit: -0.06 }); }
    drape(c, () => -8, A + 60, 770, 90, 821, { lit: -0.04 }); drape(c, () => -8, 960, B - 70, 84, 822, { lit: -0.04 });
    for (const [x, y, len, s] of [[A - 70, 222, 250, 1], [A + 70, 90, 300, 2], [700, 80, 260, 3], [930, 222, 240, 4], [1130, 76, 320, 5], [B + 80, 222, 270, 6]]) creeper(c, (t) => [x + 16 * Math.sin(t * 5 + s), y + len * t], len, 8, { seed: 40 + s, size: 34, gap: 34, lit: -0.12 });
    fronds(c, R, 6, { L: 280, w: 84, pick: (u) => (u < 0.4 ? SUNNY : DUSKY), lit: -0.1, inset: -30 });
    for (const [x, w, h, a] of [[560, 44, 170, -0.12], [610, 58, 230, 0.06], [664, 40, 140, 0.26], [1120, 60, 250, -0.08], [1180, 44, 170, 0.2], [1070, 36, 130, -0.3], [B + 60, 44, 180, 0.1]]) { glow(c, x, H - 70 - h * 0.5, w * 2.6, h * 0.9, '#B07CFF', 0.4); crystal(c, x, H - 40, w, h, a, { tone: VIOLET }); }
    for (const [x, h, s] of [[A - 30, 170, 1], [480, 150, 2], [820, 170, 3], [1270, 180, 4], [B + 10, 160, 5]]) shoots(c, x, H - 24, h, 60 + s, { n: 7 });
    return near(pack(c), '#231048', 0.45).canvas;
  },
  /** ชิ้นเดี่ยวที่ผ่านมาก่อนและตามหลังแนวใหญ่ (ความหนาแน่นจึงค่อย ๆ เพิ่ม) · กรอบของแต่ละชิ้นอยู่ใน STRAYS */
  strays() {
    const c = sheet(STRAYS.w, STRAYS.h, 1), at = (k, f) => { const [x, y, w, h] = STRAYS.box[k]; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x, y); f(w, h); c.restore(); }, R = rng(77);
    const frond = (x, y, side, el, L, w, pal, lit) => leaf(c, x, y, { el, side, L, drop: 0.9 + R() * 0.4, w, seed: 1 + Math.floor(R() * 9999), pal, lit, k: 0, tear: 0.7, fine: 0.62 });
    at('leafA', (w, h) => { frond(26, h - 60, 1, 46, 420, 124, SUNNY, 0.02); });
    at('leafB', (w, h) => { frond(w - 24, h - 40, -1, 58, 420, 118, DEEP, 0.06); });
    at('bush', (w, h) => { for (const [x, s, el, L, p] of [[250, -1, 40, 230, DEEP], [300, 1, 36, 240, SUNNY], [270, -1, 66, 250, SUNNY], [290, 1, 62, 260, DEEP], [280, 1, 84, 240, SUNNY]]) frond(x, h + 10, s, el, L, 80, p, 0); });
    at('vine', (w, h) => { creeper(c, (t) => [w / 2 + 26 * Math.sin(t * 5), -10 + (h - 30) * t], h, 11, { seed: 5, size: 46, gap: 44 }); creeper(c, (t) => [w / 2 - 40 + 20 * Math.sin(t * 4 + 2), -10 + h * 0.62 * t], h * 0.62, 9, { seed: 8, size: 38, gap: 40 }); });
    at('fern', (w, h) => { fern(c, w / 2, h - 8, 190, 230, 31, { lit: 0 }); });
    at('trunk', (w, h) => { const bark = ramp([[0, '#4A3830'], [0.28, '#7A583C'], [0.55, '#AA8052'], [0.8, '#D6B27A'], [1, '#F6E2AE']]), moss = ramp([[0, '#1E5440'], [0.4, '#4A8A4C'], [0.75, '#8CBC62'], [1, '#D2E698']]); stem(c, w / 2 - 12, h + 40, { lean: 40, h: h + 80, w: 150, seed: 4, k: 0, bark, moss, mist: rgb('#C4EEDB') }); creeper(c, (t) => [w / 2 + 60 * Math.sin(t * 7), h * t], h, 9, { seed: 18, size: 36, gap: 44 }); });
    at('pillar', (w, h) => { const x = w / 2, pw = 176; c.fillStyle = '#4A3560'; c.fillRect(x - pw / 2 + 8, 0, pw - 16, h); for (let q = 0; q <= 6; q++) slab(c, box(x - pw / 2 + (q % 2) * 6, q * h / 6.4 + 2, x + pw / 2 - (q % 2) * 5, (q + 1) * h / 6.4 - 2), 700 + q, { r: 20, crack: 0.5, lit: 0.08 }); slab(c, box(x - pw * 0.62, 176, x + pw * 0.62, 222), 790, { r: 12, crack: 0.1, lit: 0.14 }); drape(c, () => 176, x - pw * 0.6, x + pw * 0.6, 60, 800, { lit: 0.02 }); drape(c, () => 0, x - pw * 0.5, x + pw * 0.5, 74, 810, { lit: -0.06 }); creeper(c, (t) => [x + 40 + 14 * Math.sin(t * 5), 222 + 260 * t], 260, 8, { seed: 44, size: 34, gap: 34, lit: -0.1 }); });
    at('gems', (w, h) => { glow(c, w / 2, h * 0.6, w * 0.5, h * 0.5, '#B07CFF', 0.5); for (const [x, cw, ch, a] of [[110, 48, 170, -0.24], [160, 64, 250, 0.02], [220, 46, 180, 0.24], [264, 34, 110, 0.5]]) crystal(c, x, h - 14, cw, ch, a, { tone: VIOLET }); shoots(c, 90, h - 6, 90, 61, { n: 5 }); shoots(c, 250, h - 6, 84, 63, { n: 5 }); });
    at('leafC', (w, h) => { frond(26, h - 50, 1, 52, 380, 112, DUSKY, 0); });
    const o = sheet(STRAYS.w, STRAYS.h, 1); o.filter = 'blur(1.4px)'; o.drawImage(c.canvas, 0, 0, STRAYS.w, STRAYS.h); o.filter = 'none'; c.canvas.width = 0; return o.canvas;
  },
};
