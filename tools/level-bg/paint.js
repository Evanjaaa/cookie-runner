// tools/level-bg/paint.js — ตัววาดพื้นหลัง 6 ธีมของหน้ารางวัลเลเวล (ผู้ใช้ 16 ธ.ค. 2026)
// วาดใน Chrome ครั้งเดียวแล้วเก็บเป็นไฟล์ภาพ (node tools/bake-level-bg.mjs → public/level/*.webp) — ในเกมแค่แปะภาพ ไม่ต้องวาดสด
//
// แต่ละธีมมี: sky = ฟ้าทึบเต็มจอ (อยู่นิ่ง) · far / mid / near = ชั้นโปร่งต่อซ้ายขวาได้ไม่มีรอย (กว้าง W พอดี) เลื่อนเร็วไม่เท่ากันตามกล้อง
// ผู้ใช้จะเปลี่ยนเป็นภาพของตัวเองทีหลังได้: วางไฟล์ชื่อเดิมทับใน public/level/ (ขนาดเท่าเดิม)

import { makeRoom } from './room.js';

export const W = 2400;      // กว้างของชั้นที่ต่อซ้ำได้ (หน่วยแบบ · จอแบบสูง 1057)
export const SKY = [2400, 1130];
const TAU = Math.PI * 2;

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const mix = (a, b, k) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
function vgrad(c, y0, y1, st) { const g = c.createLinearGradient(0, y0, 0, y1); st.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
function glow(c, x, y, r, col, a, ry = r) { c.save(); c.globalCompositeOperation = 'screen'; c.translate(x, y); c.scale(1, ry / r); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(0.35, rgba(col, a * 0.62)); g.addColorStop(0.7, rgba(col, a * 0.18)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore(); }
/** ลำแสงนุ่มจากจุดเดียว */
function beams(c, x, y, list, col, len) {
  c.save(); c.globalCompositeOperation = 'screen'; c.filter = 'blur(14px)';
  for (const [a, w0, w1, al] of list) { c.save(); c.translate(x, y); c.rotate(a); const g = c.createLinearGradient(0, 0, len, 0); g.addColorStop(0, rgba(col, al)); g.addColorStop(0.5, rgba(col, al * 0.5)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(0, -w0); c.lineTo(len, -w1); c.lineTo(len, w1); c.lineTo(0, w0); c.fill(); c.restore(); }
  c.restore();
}
/** วาดของหนึ่งชิ้นให้ต่อซ้าย-ขวาได้: ชิ้นที่ล้นขอบวาดซ้ำอีกฝั่ง */
function wrap(c, x, r, fn) { for (const dx of [-W, 0, W]) if (x + dx > -r && x + dx < W + r) { c.save(); c.translate(x + dx, 0); fn(c); c.restore(); } }

// ══ เมฆปุยนุ่ม ══ คิดความสูงของก้อนเมฆจากลูกกลมสามขนาดที่หลอมรวมกันนุ่ม ๆ แล้วลงแสงตามผิวทีละพิกเซล (ไม่ใช่วงกลมซ้อนกัน จึงไม่เห็นเป็นลูกบอล)
const lerp = (a, b, k) => a + (b - a) * k, sat = (v) => Math.max(0, Math.min(1, v)), smooth = (a, b, v) => { const t = sat((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function blurF(src, w, h, r, wrapX) {   // เบลอกล่องสองรอบ (แกนนอนต่อวนได้)
  let a = src; const b = new Float32Array(w * h);
  for (let pass = 0; pass < 2; pass++) {
    const n = 2 * r + 1, o = new Float32Array(w * h);
    for (let y = 0; y < h; y++) { let s = 0; const row = y * w, at = (x) => a[row + (wrapX ? (x + w * 4) % w : Math.max(0, Math.min(w - 1, x)))]; for (let x = -r; x <= r; x++) s += at(x); for (let x = 0; x < w; x++) { b[row + x] = s / n; s += at(x + r + 1) - at(x - r); } }
    for (let x = 0; x < w; x++) { let s = 0; const at = (y) => b[Math.max(0, Math.min(h - 1, y)) * w + x]; for (let y = -r; y <= r; y++) s += at(y); for (let y = 0; y < h; y++) { o[y * w + x] = s / n; s += at(y + r + 1) - at(y - r); } }
    a = o;
  }
  return a;
}
/**
 * วาดกองเมฆจากลูกกลม balls [{x,y,r}] ลงผืนกว้าง w สูง h → คืน canvas
 * pal = [เงาลึก, เงา, กลาง, สว่าง, แสงจัด] · light = ทิศแสง · sink = ความมืดไล่ลงล่าง (0..1) · foot = ช่วงจางหายที่ก้น [y0, y1] · body = y ที่ใต้สันทึบเต็ม (ทะเลเมฆ)
 */
function puffs(w, h, balls, pal, { rand, light = [-0.42, -0.78, 0.46], sink = [0, 1, 0.5], foot = null, body = null, wrapX = false, soft = 8, sm = 6 } = {}) {
  const K = 0.085, H = new Float32Array(w * h), A = new Float32Array(w * h), all = [];
  for (const b of balls) {   // ลูกใหญ่ → ปุยกลางรอบครึ่งบน → ปุยเล็ก
    all.push({ ...b, z: 0 });
    const n = Math.round(5 + b.r / 16);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * ((i + rand()) / n * 1.16 - 0.08), q = 0.62 + rand() * 0.3, r = b.r * (0.34 + rand() * 0.24), x = b.x + Math.cos(a) * b.r * q, y = b.y + Math.sin(a) * b.r * q * 0.96, z = b.r * Math.sqrt(Math.max(0, 1 - q * q)) * 0.82;
      all.push({ x, y, r, z });
      const m = b.r > 60 ? 2 : 1;
      for (let j = 0; j < m; j++) { const a2 = -Math.PI * (rand() * 1.1 - 0.05), q2 = 0.66 + rand() * 0.3; all.push({ x: x + Math.cos(a2) * r * q2, y: y + Math.sin(a2) * r * q2, r: r * (0.42 + rand() * 0.2), z: z + r * Math.sqrt(Math.max(0, 1 - q2 * q2)) * 0.8 }); }
    }
  }
  for (const b of all) {
    const x0 = Math.floor(b.x - b.r), x1 = Math.ceil(b.x + b.r), y0 = Math.max(0, Math.floor(b.y - b.r)), y1 = Math.min(h - 1, Math.ceil(b.y + b.r)), sf = Math.min(soft, b.r * 0.4);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      let px = x; if (wrapX) px = ((x % w) + w) % w; else if (x < 0 || x >= w) continue;
      const dx = x - b.x, dy = y - b.y, d2 = dx * dx + dy * dy; if (d2 >= b.r * b.r) continue;
      const i = y * w + px, z = b.z + Math.sqrt(b.r * b.r - d2);
      H[i] += Math.exp(Math.min(80, z * K)); const al = (b.r - Math.sqrt(d2)) / sf; if (al > A[i]) A[i] = al;
    }
  }
  for (let i = 0; i < H.length; i++) H[i] = Math.log(1 + H[i]) / K;
  const S = blurF(H, w, h, sm, wrapX), big = blurF(H, w, h, sm * 4, wrapX), out = cv(w, h), g = out.getContext('2d'), im = g.createImageData(w, h), D = im.data, C = pal.map(rgb);
  const ln = Math.hypot(...light), [lx, ly, lz] = light.map((v) => v / ln);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; let a = sat(A[i]); a = a * a * (3 - 2 * a);
    if (body != null && y > body) a = Math.max(a, smooth(body, body + 60, y));
    if (a <= 0) continue;
    const xl = wrapX ? (x - 1 + w) % w : Math.max(0, x - 1), xr = wrapX ? (x + 1) % w : Math.min(w - 1, x + 1), yu = Math.max(0, y - 1), yd = Math.min(h - 1, y + 1);
    const gx = (S[y * w + xr] - S[y * w + xl]) * 0.5, gy = (S[yd * w + x] - S[yu * w + x]) * 0.5, nl = Math.hypot(gx, gy, 1.15);
    let v = 0.5 + 0.5 * ((-gx * lx - gy * ly + 1.15 * lz) / nl);
    v = v * 1.06 - 0.2 + Math.max(-0.16, Math.min(0.16, (S[i] - big[i]) * 0.011));               // ร่องลึก = เงานุ่ม · ยอดปุย = สว่าง
    v -= smooth(sink[0], sink[1], y) * sink[2];
    v = sat(v) * 4; const k = Math.min(3, Math.floor(v)), t = v - k, u = t * t * (3 - 2 * t) * 0.6 + t * 0.4;
    const j = i * 4; D[j] = lerp(C[k][0], C[k + 1][0], u); D[j + 1] = lerp(C[k][1], C[k + 1][1], u); D[j + 2] = lerp(C[k][2], C[k + 1][2], u);
    if (foot) a *= 1 - smooth(foot[0], foot[1], y);
    D[j + 3] = a * 255;
  }
  g.putImageData(im, 0, 0); return out;
}
/** เมฆก้อนเดียวลอยบนฟ้า: x,y = กลางฐาน · ก้นจางเป็นหมอก */
function cloud(c, rand, x, y, w, h, pal, { alpha = 1, foot = 1, light } = {}) {
  const pad = 90, cw = Math.ceil(w + pad * 2), ch = Math.ceil(h * 1.35 + pad * 2), by = pad + h * 1.05, n = Math.max(5, Math.round(w / h * 2.1)), balls = [];
  const pk = 0.3 + rand() * 0.4;
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, e = Math.pow(Math.sin(Math.PI * Math.pow(t, Math.log(0.5) / Math.log(pk))), 0.8) * (0.8 + rand() * 0.35), r = h * (0.16 + 0.26 * e); balls.push({ x: pad + r * 0.7 + t * (w - r * 1.4), y: by - r * 0.6 - e * h * 0.36, r }); if (e > 0.5) balls.push({ x: pad + t * w + (rand() - 0.5) * r, y: by - r * 0.5, r: r * 0.85 }); }
  const o = puffs(cw, ch, balls, pal, { rand, sink: [by - h * 0.62, by + h * 0.1, 0.42], foot: foot ? [by - h * 0.3, by + h * 0.1] : null, soft: 7, sm: Math.round(Math.max(5, Math.min(10, h / 24))), light });
  c.save(); c.globalAlpha *= alpha; c.drawImage(o, x - cw / 2, y - by); c.restore();
}
/** ทะเลเมฆเต็มความกว้าง (ต่อวนได้): แถวหลัง → หน้า แต่ละแถวสันสว่าง โคนจมในหมอก */
function cloudSea(c, rand, H, y0, r0, pal, { rows = 3, dy = 60, amp = 20, grow = 0.14, light, sink = 0.5, mist = null, peaks = 0 } = {}) {
  for (let k = 0; k < rows; k++) {
    const R = r0 * (1 + grow * k), y = y0 + k * dy, n = Math.round(W / (R * 0.82)), ph = rand() * TAU, balls = [];
    for (let i = 0; i < n; i++) {
      const x = (i + 0.15 + rand() * 0.7) / n * W, wv = Math.sin(x / W * TAU * 2 + ph) * 0.6 + Math.sin(x / W * TAU * 5 + ph * 2) * 0.4, r = R * (0.62 + rand() * 0.6), up = peaks && rand() < peaks ? R * (0.3 + rand() * 0.4) : 0;
      balls.push({ x, y: y + wv * amp + r * 0.7 - up, r }); balls.push({ x: x + R * (rand() - 0.5), y: y + wv * amp + r * 1.2 + R * 0.35, r: r * 1.05 }); if (up) { balls.push({ x: x - r * 0.75, y: y + wv * amp + r * 0.5 - up * 0.3, r: r * 0.75 }); balls.push({ x: x + r * 0.8, y: y + wv * amp + r * 0.55 - up * 0.4, r: r * 0.7 }); }
    }
    for (const b of balls) b.y = Math.max(b.y, b.r * 1.5 + 12);   // ยอดเมฆไม่ชนขอบบนของภาพ (โดนตัดเป็นเส้นตรง)
    const o = puffs(W, H, balls, pal, { rand, wrapX: true, sink: [y - R * 0.1, y + R * 1.9 + dy, sink], body: y + R * 0.9, soft: 9, sm: Math.round(Math.max(5, Math.min(11, R / 13))), light });
    c.drawImage(o, 0, 0);
    if (mist) { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = vgrad(c, y + R * 0.5, y + R * 1.6 + dy, [[0, rgba(mist, 0)], [1, rgba(mist, 0.8)]]); c.fillRect(0, y, W, H - y); c.restore(); }
  }
}
/** สันเขาคลื่นนุ่มที่ต่อซ้ายขวาได้ → ฟังก์ชันความสูง */
const ridge = (y, list) => (x) => y + list.reduce((s, [a, f, ph]) => s + a * Math.sin(x / W * TAU * f + ph), 0);
function hill(c, H, top, st, blur = 0) {
  c.save(); if (blur) c.filter = `blur(${blur}px)`;
  let y0 = 1e9; c.beginPath(); c.moveTo(-60, H + 60); for (let x = -60; x <= W + 60; x += 8) { const y = top(x); y0 = Math.min(y0, y); c.lineTo(x, y); } c.lineTo(W + 60, H + 60); c.closePath();
  c.fillStyle = vgrad(c, y0, H, st); c.fill(); c.restore();
}
function starShape(c, x, y, r, col, a) { c.save(); c.globalAlpha = a; c.fillStyle = col; c.translate(x, y); c.beginPath(); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); c.moveTo(0, -r); c.quadraticCurveTo(r * 0.12, -r * 0.12, r, 0); c.lineTo(0, 0); } c.moveTo(0, -r); c.quadraticCurveTo(r * .12, -r * .12, r, 0); c.quadraticCurveTo(r * .12, r * .12, 0, r); c.quadraticCurveTo(-r * .12, r * .12, -r, 0); c.quadraticCurveTo(-r * .12, -r * .12, 0, -r); c.fill(); c.restore(); }

// ══ ดอกไม้ ══
const PETALS = ['#FF9CC4', '#FFC3DC', '#FFFFFF', '#FFE07C', '#CBB0FF', '#FF8F9F'];
function daisy(c, x, y, s, col, eye = '#FFCF52', tilt = 0.75) {
  c.save(); c.translate(x, y); c.scale(s, s * tilt); c.fillStyle = mix(col, '#8E6BC0', 0.22);
  for (const [dy, f] of [[2.2, mix(col, '#9A6FC4', 0.25)], [0, col]]) { c.fillStyle = f; for (let i = 0; i < 8; i++) { c.save(); c.translate(0, dy); c.rotate(i * TAU / 8 + 0.2); c.beginPath(); c.ellipse(0, -9, 4.4, 7.4, 0, 0, TAU); c.fill(); c.restore(); } }
  const g = c.createRadialGradient(-1.5, -2, 0.5, 0, 0, 5.5); g.addColorStop(0, '#FFF0A8'); g.addColorStop(1, eye); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 5.2, 0, TAU); c.fill(); c.restore();
}
function tulip(c, x, y, s, col, lean = 0) {
  c.save(); c.translate(x, y); c.rotate(lean); c.scale(s, s);
  c.strokeStyle = '#6DB57A'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(3, 34, 0, 92); c.stroke();
  c.fillStyle = '#86CB8C'; c.beginPath(); c.moveTo(0, 84); c.quadraticCurveTo(-26, 62, -24, 24); c.quadraticCurveTo(-8, 46, 0, 84); c.fill(); c.fillStyle = '#74BD80'; c.beginPath(); c.moveTo(0, 88); c.quadraticCurveTo(24, 68, 25, 34); c.quadraticCurveTo(8, 52, 0, 88); c.fill();
  const dk = mix(col, '#B04A86', 0.28), lt = mix(col, '#FFFFFF', 0.45);
  c.fillStyle = dk; c.beginPath(); c.moveTo(-8, -2); c.quadraticCurveTo(-9, -34, 0, -40); c.quadraticCurveTo(9, -34, 8, -2); c.fill();
  for (const sg of [-1, 1]) { const g = c.createLinearGradient(0, -36, 0, 4); g.addColorStop(0, lt); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.moveTo(0, 4); c.bezierCurveTo(sg * 21, 4, sg * 21, -22, sg * 13, -37); c.bezierCurveTo(sg * 7, -28, sg * 1, -24, 0, 4); c.fill(); }
  const g = c.createLinearGradient(0, -30, 0, 5); g.addColorStop(0, mix(col, '#FFFFFF', 0.3)); g.addColorStop(1, col); c.fillStyle = g; c.beginPath(); c.moveTo(-11, -2); c.bezierCurveTo(-12, -18, -5, -28, 0, -31); c.bezierCurveTo(5, -28, 12, -18, 11, -2); c.bezierCurveTo(6, 6, -6, 6, -11, -2); c.fill(); c.restore();
}
function blade(c, x, y, h, lean, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x - 5, y); c.quadraticCurveTo(x + lean * 0.3, y - h * 0.6, x + lean, y - h); c.quadraticCurveTo(x + lean * 0.3 + 7, y - h * 0.5, x + 6, y); c.fill(); }

const T = {};

// ── 1. ห้องแมวเหมียว ── ห้องนอนแมว (room.js)
T.room = makeRoom({ W, TAU, rng, rgba, mix, vgrad, glow, wrap, cloud, cloudSea, starShape });

// ── 1ก. ห้องแมวแบบโล่ง ตรงกับไฟล์แบบแรกของผู้ใช้ (พื้นม่วง + วงเมฆมุมล่าง) ── เก็บไว้เผื่อย้อนกลับ: T.room = T.roomPlain แล้ว bake ใหม่ + แก้ lay ของ room ใน road.js เป็น { far: 560, near: 420 }
T.roomPlain = {
  sky(c, w, h, { softSky }) {
    softSky(c, w, h);
  },
  near: { h: 420, draw(c, H) {
    // เมฆกลมสีชมพู/ครีม/ม่วง แบบในไฟล์ (วงกลมซ้อนเป็นกอง ขอบเรียบ โปร่งนิด)
    const put = (x, y, r, col, a) => wrap(c, x, r, (g) => { g.globalAlpha = a; const gr = g.createLinearGradient(0, y - r, 0, y + r); gr.addColorStop(0, mix(col, '#FFFFFF', 0.12)); gr.addColorStop(1, mix(col, '#D9B8EE', 0.45)); g.fillStyle = gr; g.beginPath(); g.arc(0, y, r, 0, TAU); g.fill(); });
    put(90, 290, 178, '#E2A8CE', 0.62); put(318, 372, 165, '#DCC8EC', 0.9); put(205, 452, 130, '#D8C0EA', 0.9); put(470, 470, 120, '#D6BCE8', 0.86);
    put(1180, 470, 130, '#CDB2EC', 0.5); put(1330, 448, 160, '#DDB9DE', 0.45); put(1480, 480, 120, '#CDB2EC', 0.45);
    put(2110, 420, 178, '#DDB7CC', 0.7); put(2300, 285, 208, '#E4C2C4', 0.72); put(1945, 440, 138, '#DBA6C6', 0.82); put(1800, 486, 96, '#DBA6C6', 0.75);
  } },
  far: { h: 560, draw(c, H) {
    // หมอกกับฟองแสงจาง ๆ
    const rand = rng(11);
    for (let i = 0; i < 9; i++) { const x = rand() * W, y = 80 + rand() * 360, r = 30 + rand() * 66; wrap(c, x, r, (g) => { const gr = g.createRadialGradient(0, y, 0, 0, y, r); const col = ['#FFE0F0', '#FFF4DE', '#E6DAFF'][i % 3]; gr.addColorStop(0, rgba(col, 0.13)); gr.addColorStop(0.8, rgba(col, 0.1)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, y, r, 0, TAU); g.fill(); }); }
  } },
};

// ── 2. ทุ่งดอกไม้ ──
const DAY = ['#A9C5F2', '#C8DCFA', '#E4EEFE', '#F8FBFF', '#FFFFFF'];
T.flower = {
  sky(c, w, h) {
    c.fillStyle = vgrad(c, 0, h, [[0, '#86C2FA'], [0.3, '#AED8FF'], [0.55, '#D5EAFF'], [0.72, '#FDEBF0'], [1, '#FFDDE6']]); c.fillRect(0, 0, w, h);
    glow(c, w * 0.08, 0, w * 0.46, '#FFF1DC', 0.85); glow(c, w * 0.85, h * 0.66, w * 0.4, '#FFC9DE', 0.35); glow(c, w * 0.4, h * 0.72, w * 0.4, '#FFE9D6', 0.45);
    beams(c, w * 0.02, -40, [[0.4, 12, 120, 0.3], [0.68, 10, 84, 0.24], [0.98, 10, 96, 0.2]], '#FFF3E0', w * 0.75);
    const r = rng(5);
    cloud(c, r, w * 0.54, h * 0.33, 560, 190, DAY, { alpha: 0.95 }); cloud(c, r, w * 0.87, h * 0.22, 420, 130, DAY, { alpha: 0.9 }); cloud(c, r, w * 0.27, h * 0.46, 380, 110, DAY, { alpha: 0.75 }); cloud(c, r, w * 0.97, h * 0.52, 480, 140, DAY, { alpha: 0.8 });
  },
  far: { h: 560, draw(c, H) {
    const a = ridge(150, [[46, 2, 0.4], [20, 5, 2]]), b = ridge(250, [[40, 3, 2.1], [16, 7, 0.3]]);
    hill(c, H, a, [[0, '#B7D6F2'], [0.4, '#C9E2EE'], [1, '#D9EFE2']], 3);
    const r = rng(9);
    hill(c, H, b, [[0, '#A9DCC0'], [0.4, '#BCE6C4'], [1, '#CDEEC8']], 1.5);
    const list = Array.from({ length: 54 }, () => { const x = r() * W; return { x, s: 13 + r() * 22, y: b(x) + 4 + r() * 60, col: ['#8FCFA6', '#A3DBAC', '#FFC4D8', '#86C8A0', '#FFD6E2'][Math.floor(r() * 5)] }; }).sort((p, q) => p.y - q.y);
    for (const q of list) wrap(c, q.x, 70, (g) => { g.fillStyle = 'rgba(70,130,110,.16)'; g.beginPath(); g.ellipse(q.s * 0.4, q.y + 2, q.s * 1.3, q.s * 0.24, 0, 0, TAU); g.fill(); g.fillStyle = '#B99A86'; g.fillRect(-q.s * 0.09, q.y - q.s * 0.7, q.s * 0.18, q.s * 0.75); for (const [dx, dy, k] of [[-0.62, -0.95, 0.66], [0.62, -0.95, 0.66], [0, -1.5, 0.84], [0, -0.85, 0.7]]) { const gr = g.createRadialGradient(dx * q.s - q.s * 0.3, q.y + dy * q.s - q.s * 0.36, 1, dx * q.s, q.y + dy * q.s, q.s * k); gr.addColorStop(0, mix(q.col, '#FFFFFF', 0.5)); gr.addColorStop(1, q.col); g.fillStyle = gr; g.beginPath(); g.arc(dx * q.s, q.y + dy * q.s, q.s * k, 0, TAU); g.fill(); } });
  } },
  mid: { h: 470, draw(c, H) {
    const a = ridge(130, [[34, 2, 1.2], [14, 5, 0.6]]), b = ridge(250, [[30, 1, 3], [18, 4, 1]]), r = rng(21);
    /** ทุ่งบนเนิน: ปื้นสีดอกไม้ฟุ้ง ๆ ยาวตามเนิน + ดอกเล็กโปรยเป็นกลุ่ม (ไกล = จุดเล็ก) */
    const meadow = (top, depth, s0, s1, n, pn, soft) => {
      c.save(); c.filter = `blur(${soft}px)`;
      for (let i = 0; i < pn; i++) { const x = r() * W, t = r(), y = top(x) + 18 + depth * t, rx = 90 + r() * 190, ry = (7 + r() * 13) * (0.6 + t), sl = (top(x + 30) - top(x - 30)) / 60, col = PETALS[Math.floor(r() * 5)], al = 0.35 + r() * 0.3; wrap(c, x, rx, (g) => { g.save(); g.translate(0, y); g.rotate(Math.atan(sl)); g.fillStyle = rgba(col, al); g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill(); g.restore(); }); }
      c.restore();
      const pts = []; for (let i = 0; i < n; i++) { const gx = r() * W, t = Math.pow(r(), 0.8), col = PETALS[Math.floor(r() * 6)], m = 5 + Math.floor(r() * 9); for (let j = 0; j < m; j++) { const x = (gx + (r() + r() - 1) * (70 + 120 * t) + W) % W, tt = sat(t + (r() - 0.5) * 0.1); pts.push({ x, t: tt, y: top(x) + 10 + depth * tt, s: (s0 + (s1 - s0) * tt) * (0.8 + r() * 0.45), col: r() < 0.86 ? col : '#FFFFFF' }); } }
      pts.sort((p, q) => p.y - q.y); for (const q of pts) wrap(c, q.x, 40, (g) => daisy(g, 0, q.y, q.s, q.col));
    };
    hill(c, H, a, [[0, '#A9DEA6'], [0.4, '#96D59B'], [1, '#86CB92']]); meadow(a, 190, 0.16, 0.5, 120, 40, 8);
    hill(c, H, b, [[0, '#9BDA99'], [0.45, '#83CE8F'], [1, '#70C086']]); meadow(b, 220, 0.4, 1.05, 110, 26, 10);
  } },
  near: { h: 300, draw(c, H) {
    const r = rng(33); c.filter = 'blur(1.1px)';
    hill(c, H, ridge(236, [[12, 2, 0.5], [7, 5, 1]]), [[0, '#79C78A'], [1, '#5FB27B']], 1);
    for (let i = 0; i < 170; i++) { const x = r() * W, h = 44 + r() * 92, l = (r() - 0.5) * 46, col = mix('#6ABD80', '#A6E0A2', r()); wrap(c, x, 80, (g) => blade(g, 0, H, h, l, col)); }
    const list = Array.from({ length: 50 }, () => ({ x: r() * W, y: 84 + r() * 130, k: r(), s: 0.75 + r() * 0.5, col: mix(PETALS[Math.floor(r() * 5)], '#FFFFFF', 0.18), l: (r() - 0.5) * 0.22 })).sort((p, q) => p.y - q.y);
    for (const q of list) wrap(c, q.x, 90, (g) => { if (q.k < 0.55) tulip(g, 0, q.y + 30, q.s, q.col, q.l); else { g.strokeStyle = '#7CC389'; g.lineWidth = 4 * q.s; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, q.y); g.quadraticCurveTo(q.l * 60, q.y + 80, 0, H); g.stroke(); daisy(g, 0, q.y, q.s * 2.1, q.col, '#FFCF5C', 0.86); } });
    c.filter = 'none';
  } },
};

// ── 3. ทะเลเมฆ ──
T.cloud = {
  sky(c, w, h) {
    c.fillStyle = vgrad(c, 0, h, [[0, '#66ABF6'], [0.28, '#92C6FF'], [0.5, '#BFDDFF'], [0.66, '#F0E2F8'], [0.78, '#FFE3E6'], [1, '#FFDDE6']]); c.fillRect(0, 0, w, h);
    glow(c, w * 0.7, h * 0.6, w * 0.42, '#FFE2C4', 0.75); glow(c, w * 0.7, h * 0.6, w * 0.12, '#FFFFFF', 0.9); glow(c, w * 0.1, h * 0.1, w * 0.4, '#FFFFFF', 0.25);
    beams(c, w * 0.7, h * 0.6, [[-2.5, 6, 70, 0.32], [-2.1, 6, 90, 0.28], [-1.6, 6, 60, 0.24], [-1.15, 6, 80, 0.26], [-0.6, 6, 70, 0.24], [-2.85, 6, 60, 0.24]], '#FFF4E4', w * 0.42);
    const r = rng(3);
    cloud(c, r, w * 0.2, h * 0.36, 680, 220, DAY, { alpha: 0.96 }); cloud(c, r, w * 0.47, h * 0.2, 360, 96, DAY, { alpha: 0.85 }); cloud(c, r, w * 0.92, h * 0.29, 560, 180, DAY, { alpha: 0.95 }); cloud(c, r, w * 0.44, h * 0.54, 440, 110, ['#CFC6F0', '#E4DBF8', '#F9EAF6', '#FFFFFF', '#FFFFFF'], { alpha: 0.8 });
  },
  far: { h: 760, draw(c, H) {
    const p = ['#A9A8E4', '#C9BEEF', '#EBD0EA', '#FFEAEC', '#FFFBF6'];
    for (const [x, w, h] of [[240, 640, 330], [1240, 760, 390], [2080, 600, 300]]) wrap(c, x, w, (g) => cloud(g, rng(x), 0, 590, w, h, p, { foot: 0 }));
    cloudSea(c, rng(41), H, 520, 64, p, { rows: 3, dy: 48, amp: 16, mist: '#C6BCEE' });
  } },
  mid: { h: 480, draw(c, H) { cloudSea(c, rng(52), H, 130, 96, ['#7FA2E6', '#A3BFF4', '#CBDDFD', '#EEF4FF', '#FFFFFF'], { rows: 3, dy: 92, amp: 26, peaks: 0.12, mist: '#A9C4F6' }); } },
  near: { h: 330, draw(c, H) { cloudSea(c, rng(63), H, 130, 140, ['#6E93DE', '#93B3F0', '#BED4FC', '#E6EFFF', '#FFFFFF'], { rows: 2, dy: 96, amp: 30, sink: 0.6 }); } },
};

// ── 4. อาณาจักรสายรุ้ง ──
const RB = ['#FF9DB4', '#FFC48D', '#FFF0A2', '#AEEBC0', '#9FD6FF', '#C8B2FF'];
function rainbow(c, x, y, R, w, a, blur = 2) {
  const o = cv(c.canvas.width, c.canvas.height), g = o.getContext('2d'); g.filter = `blur(${blur}px)`; g.lineWidth = w + 1.5;
  RB.forEach((col, i) => { g.strokeStyle = col; g.beginPath(); g.arc(x, y, R - i * w, Math.PI, TAU); g.stroke(); });
  g.filter = 'none'; g.globalCompositeOperation = 'source-atop'; const s = g.createRadialGradient(x, y, R - 6 * w, x, y, R + w); s.addColorStop(0, 'rgba(255,255,255,.35)'); s.addColorStop(0.5, 'rgba(255,255,255,0)'); s.addColorStop(1, 'rgba(255,255,255,.3)'); g.fillStyle = s; g.beginPath(); g.arc(x, y, R + w, Math.PI, TAU); g.fill();
  g.globalCompositeOperation = 'destination-out'; const f = g.createLinearGradient(0, y - R * 0.45, 0, y); f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); g.fillStyle = f; g.fillRect(x - R * 1.2, y - R * 0.45, R * 2.4, R * 0.5);
  c.save(); c.globalAlpha = a; c.drawImage(o, 0, 0); c.restore();
}
/** ปราสาทพาสเทล (หอกลมหลังคาแหลม ธง หน้าต่างโค้ง) ฐานที่ y */
function castle(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const tower = (tx, w, h, roof, wall, rh = w * 1.5) => {
    const g = c.createLinearGradient(tx - w / 2, 0, tx + w / 2, 0); g.addColorStop(0, mix(wall, '#FFFFFF', 0.5)); g.addColorStop(0.45, wall); g.addColorStop(1, mix(wall, '#A98BDD', 0.38)); c.fillStyle = g; c.beginPath(); c.roundRect(tx - w / 2, -h, w, h + 40, 4); c.fill();
    c.fillStyle = mix(wall, '#B79AE6', 0.28); c.beginPath(); c.roundRect(tx - w / 2 - 5, -h - 4, w + 10, 13, 6); c.fill(); c.fillStyle = mix(wall, '#FFFFFF', 0.6); c.beginPath(); c.roundRect(tx - w / 2 - 5, -h - 6, w + 10, 8, 4); c.fill();
    const r = c.createLinearGradient(tx - w * 0.62, 0, tx + w * 0.62, 0); r.addColorStop(0, mix(roof, '#FFFFFF', 0.5)); r.addColorStop(0.5, roof); r.addColorStop(1, mix(roof, '#7F5BC4', 0.3)); c.fillStyle = r; c.beginPath(); c.moveTo(tx - w * 0.66, -h - 2); c.quadraticCurveTo(tx - w * 0.16, -h - rh * 0.5, tx, -h - rh); c.quadraticCurveTo(tx + w * 0.16, -h - rh * 0.5, tx + w * 0.66, -h - 2); c.quadraticCurveTo(tx, -h + 9, tx - w * 0.66, -h - 2); c.fill();
    c.strokeStyle = '#E9C77A'; c.lineWidth = 2; c.beginPath(); c.moveTo(tx, -h - rh); c.lineTo(tx, -h - rh - 26); c.stroke(); c.fillStyle = '#FFE28A'; c.beginPath(); c.arc(tx, -h - rh - 2, 4, 0, TAU); c.fill(); c.fillStyle = '#FF9CC0'; c.beginPath(); c.moveTo(tx, -h - rh - 26); c.quadraticCurveTo(tx + 10, -h - rh - 28, tx + 20, -h - rh - 20); c.quadraticCurveTo(tx + 10, -h - rh - 17, tx, -h - rh - 13); c.fill();
  };
  const win = (wx, wy, w, h) => { const g = c.createLinearGradient(0, wy - h, 0, wy); g.addColorStop(0, '#FFF3B8'); g.addColorStop(1, '#FFCF9A'); c.fillStyle = '#D4BAF3'; c.beginPath(); c.roundRect(wx - w / 2 - 3, wy - h - 3, w + 6, h + 6, w * 0.7); c.fill(); c.fillStyle = g; c.beginPath(); c.roundRect(wx - w / 2, wy - h, w, h, [w / 2, w / 2, 3, 3]); c.fill(); };
  tower(-150, 46, 130, '#A8D8FF', '#FFF3FB'); tower(150, 46, 130, '#B9EBD2', '#FFF3FB'); tower(-62, 50, 236, '#FFB0D0', '#FFF6FC'); tower(66, 46, 206, '#C9B2FF', '#FFF6FC'); tower(0, 66, 290, '#FFC79B', '#FFF9FD', 112);
  const g = c.createLinearGradient(0, -120, 0, 30); g.addColorStop(0, '#FFF8FD'); g.addColorStop(1, '#EBD6FA'); c.fillStyle = g; c.beginPath(); c.roundRect(-180, -84, 360, 130, 6); c.fill();
  for (let i = -7; i <= 7; i++) { c.fillStyle = '#FFF8FD'; c.beginPath(); c.roundRect(i * 25 - 8, -98, 16, 20, 4); c.fill(); }
  win(0, -208, 20, 34); win(-62, -166, 15, 26); win(66, -146, 15, 24); win(-150, -100, 14, 20); win(150, -100, 14, 20);
  c.fillStyle = '#E3C5F7'; c.beginPath(); c.roundRect(-30, -62, 60, 104, [30, 30, 0, 0]); c.fill(); c.fillStyle = '#B98AD8'; c.beginPath(); c.roundRect(-23, -54, 46, 100, [23, 23, 0, 0]); c.fill();
  for (const wx of [-110, 110, -70, 70]) win(wx, -28, 13, 22);
  c.restore();
}
T.rainbow = {
  sky(c, w, h) {
    c.fillStyle = vgrad(c, 0, h, [[0, '#B4A0FA'], [0.26, '#D0B4FB'], [0.5, '#F5C6EC'], [0.7, '#FFD9DE'], [0.86, '#FFEEDC'], [1, '#E6F7F2']]); c.fillRect(0, 0, w, h);
    glow(c, w * 0.16, h * 0.06, w * 0.4, '#FFFFFF', 0.5); glow(c, w * 0.62, h * 0.74, w * 0.46, '#FFF0D8', 0.5); glow(c, w * 0.95, h * 0.2, w * 0.3, '#9FDCFF', 0.35); glow(c, w * 0.02, h * 0.7, w * 0.3, '#9FEFD8', 0.3);
    rainbow(c, w * 0.6, h * 1.02, 900, 34, 0.55, 6);
    const r = rng(8), p = ['#BC9DEC', '#D6BBF5', '#F2D6F5', '#FFF3FB', '#FFFFFF'];
    cloud(c, r, w * 0.3, h * 0.32, 480, 150, p, { alpha: 0.92 }); cloud(c, r, w * 0.93, h * 0.44, 500, 160, p, { alpha: 0.9 }); cloud(c, r, w * 0.08, h * 0.52, 380, 110, p, { alpha: 0.8 });
    const s = rng(17); for (let i = 0; i < 46; i++) starShape(c, s() * w, s() * h * 0.6, 4 + s() * 10, '#FFFFFF', 0.3 + s() * 0.5);
  },
  far: { h: 800, draw(c, H) {
    rainbow(c, 640, 640, 300, 17, 0.8, 1.5); rainbow(c, 1850, 660, 240, 14, 0.7, 1.5);
    castle(c, 1240, 560, 1.3); castle(c, 270, 600, 0.66); castle(c, 2120, 600, 0.74);
    cloudSea(c, rng(71), H, 560, 66, ['#AD8FE0', '#CBACEF', '#EEC9EC', '#FFEAF6', '#FFFFFF'], { rows: 3, dy: 50, amp: 14, mist: '#D9BBF0' });
  } },
  mid: { h: 460, draw(c, H) {
    const cols = [['#DE9FD2', '#F0B9DC', '#FFD8EA', '#FFF4FA', '#FFFFFF'], ['#86CFC6', '#ACE3DA', '#D2F5EC', '#F6FFFC', '#FFFFFF'], ['#A78CE4', '#C4AEF2', '#E1D4FF', '#F9F5FF', '#FFFFFF'], ['#F0B98C', '#FAD3A6', '#FFEBC4', '#FFFBEE', '#FFFFFF']];
    [[200, 640, 210, 0], [760, 600, 190, 1], [1270, 620, 150, 2], [1790, 600, 190, 3], [2290, 560, 180, 0]].forEach(([x, w, h, k]) => wrap(c, x, w, (g) => cloud(g, rng(x + 9), 0, 330, w, h, cols[k], { foot: 0 })));
    cloudSea(c, rng(82), H, 240, 92, ['#B184DA', '#CFA4EA', '#EFC6EC', '#FFEAF6', '#FFFFFF'], { rows: 2, dy: 84, amp: 22, mist: '#DDB4EC' });
  } },
  near: { h: 320, draw(c, H) { cloudSea(c, rng(93), H, 130, 134, ['#8E6ED2', '#AE8FE6', '#D3BBF7', '#F1E5FF', '#FFFFFF'], { rows: 2, dy: 92, amp: 28, sink: 0.58 }); const s = rng(19); for (let i = 0; i < 22; i++) { const x = s() * W, y = 150 + s() * 150, rr = 5 + s() * 9; wrap(c, x, 20, (g) => starShape(g, 0, y, rr, ['#FFF2A8', '#FFFFFF', '#FFC1DE'][i % 3], 0.9)); } } },
};

// ── 5. ท้องฟ้ายามพระอาทิตย์ตก ──
T.sunset = {
  sky(c, w, h) {
    c.fillStyle = vgrad(c, 0, h, [[0, '#665DB8'], [0.2, '#9564BC'], [0.38, '#D06FAC'], [0.54, '#FB8B94'], [0.68, '#FFAD7E'], [0.8, '#FFD08C'], [1, '#FFE3AE']]); c.fillRect(0, 0, w, h);
    const sx = w * 0.66, sy = h * 0.6;
    glow(c, sx, sy, w * 0.5, '#FFB45E', 0.6); glow(c, sx, sy, w * 0.22, '#FFE29A', 0.8);
    c.save(); const g = c.createRadialGradient(sx - 20, sy - 30, 10, sx, sy, 132); g.addColorStop(0, '#FFFDEB'); g.addColorStop(0.7, '#FFF0B0'); g.addColorStop(1, '#FFD980'); c.filter = 'blur(2px)'; c.fillStyle = g; c.beginPath(); c.arc(sx, sy, 130, 0, TAU); c.fill(); c.restore();
    const s = rng(7); for (let i = 0; i < 60; i++) { const y = s() * h * 0.26; starShape(c, s() * w, y, 2 + s() * 5, '#FFF1D8', (1 - y / (h * 0.26)) * 0.65); }
    // แถบเมฆบางพาดยาว ขอบล่างรับแสงทอง
    const r = rng(15);
    for (let i = 0; i < 15; i++) { const y = h * (0.2 + r() * 0.46), x = r() * w, ww = 300 + r() * 620, hh = 6 + r() * 13; if (Math.abs(x - sx) < ww / 2 + 190 && Math.abs(y - sy) < 190) continue; c.save(); c.filter = 'blur(6px)'; c.globalAlpha = 0.5; const gg = c.createLinearGradient(0, y - hh, 0, y + hh); gg.addColorStop(0, '#C06FB2'); gg.addColorStop(0.55, '#FF9FA0'); gg.addColorStop(1, '#FFE0A0'); c.fillStyle = gg; c.beginPath(); c.ellipse(x, y, ww / 2, hh, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + ww * 0.2, y - hh * 0.6, ww * 0.26, hh * 0.9, 0, 0, TAU); c.fill(); c.restore(); }
    const p = ['#94569E', '#C76F9F', '#F79C98', '#FFD0A4', '#FFF0C4'], L1 = [0.6, -0.1, 0.5], L2 = [-0.6, 0.1, 0.5];
    cloud(c, r, w * 0.24, h * 0.44, 700, 240, p, { alpha: 0.96, light: L1 }); cloud(c, r, w * 0.95, h * 0.38, 560, 200, p, { alpha: 0.94, light: L2 }); cloud(c, r, w * 0.5, h * 0.24, 380, 100, p, { alpha: 0.85, light: [0.4, 0.3, 0.5] });
  },
  far: { h: 620, draw(c, H) {
    hill(c, H, ridge(250, [[60, 2, 0.2], [34, 5, 1], [12, 11, 2]]), [[0, '#D383A6'], [0.4, '#EDA09B'], [1, '#FFC79C']], 3);
    hill(c, H, ridge(330, [[44, 3, 2], [22, 7, 0.4], [8, 13, 1]]), [[0, '#B5689C'], [0.4, '#D98696'], [1, '#F6AE98']], 2);
    cloudSea(c, rng(101), H, 430, 66, ['#B4659C', '#DB8A9E', '#FBB49F', '#FFDDB4', '#FFF4D2'], { rows: 3, dy: 46, amp: 14, mist: '#F0A2A0', light: [0.2, -0.7, 0.5] });
  } },
  mid: { h: 460, draw(c, H) {
    const p = ['#8A4C94', '#BC6A9C', '#F09094', '#FFC79C', '#FFEDC0'];
    [[420, 720, 270], [1560, 760, 300]].forEach(([x, w, h]) => wrap(c, x, w, (g) => cloud(g, rng(x + 3), 0, 330, w, h, p, { foot: 0, light: [0.3, -0.65, 0.5] })));
    cloudSea(c, rng(112), H, 230, 94, p, { rows: 2, dy: 88, amp: 24, mist: '#D57C98', light: [0.2, -0.75, 0.46] });
  } },
  near: { h: 320, draw(c, H) { cloudSea(c, rng(123), H, 130, 136, ['#65407F', '#93558F', '#CB7697', '#F7A898', '#FFD9B0'], { rows: 2, dy: 92, amp: 28, light: [0.2, -0.8, 0.42] }); } },
};

// ── 6. ท้องฟ้ายามค่ำคืน ──
T.night = {
  sky(c, w, h) {
    c.fillStyle = vgrad(c, 0, h, [[0, '#1B194E'], [0.3, '#2E2879'], [0.55, '#4A3F9C'], [0.76, '#7458B6'], [0.9, '#A679C8'], [1, '#CE97CF']]); c.fillRect(0, 0, w, h);
    const r = rng(29);
    // ทางช้างเผือกพาดเฉียง
    c.save(); c.globalCompositeOperation = 'screen'; c.translate(w * 0.42, h * 0.36); c.rotate(-0.42); c.filter = 'blur(34px)';
    for (let i = 0; i < 80; i++) { const x = (r() - 0.5) * w * 1.2, y = (r() + r() + r() - 1.5) * 120; c.fillStyle = rgba(['#5E4ACB', '#9C5FC6', '#4470D0', '#B8679E'][i % 4], 0.17); c.beginPath(); c.ellipse(x, y, 110 + r() * 190, 26 + r() * 44, 0, 0, TAU); c.fill(); }
    c.filter = 'none';
    for (let i = 0; i < 900; i++) { const x = (r() - 0.5) * w * 1.25, y = (r() + r() + r() - 1.5) * 150; c.fillStyle = `rgba(255,250,255,${0.15 + r() * 0.6})`; c.beginPath(); c.arc(x, y, 0.5 + r() * 1.3, 0, TAU); c.fill(); }
    c.restore();
    for (let i = 0; i < 420; i++) { const y = Math.pow(r(), 1.3) * h * 0.86; c.fillStyle = `rgba(255,255,255,${(0.25 + r() * 0.7) * (1 - y / h)})`; c.beginPath(); c.arc(r() * w, y, 0.7 + r() * 1.8, 0, TAU); c.fill(); }
    const mx = w * 0.74, my = h * 0.27, R = 104;
    for (let i = 0; i < 46; i++) { const x = r() * w, y = r() * h * 0.66, s = 5 + r() * 12; if (Math.hypot(x - mx, y - my) < R * 1.7) continue; glow(c, x, y, s * 2, '#FFF3D0', 0.35); starShape(c, x, y, s, i % 4 ? '#FFFFFF' : '#FFE9A8', 0.55 + r() * 0.4); }
    // พระจันทร์เสี้ยวนวล
    glow(c, mx, my, 520, '#B79A78', 0.5); glow(c, mx, my, 230, '#E8CFA0', 0.45);
    const o = cv(R * 3, R * 3), g = o.getContext('2d'); g.translate(R * 1.5, R * 1.5); const mg = g.createLinearGradient(-R, -R, R, R); mg.addColorStop(0, '#FFFBE4'); mg.addColorStop(1, '#FFDF98'); g.fillStyle = mg; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.fillStyle = 'rgba(232,186,110,.3)'; for (const [x, y, q] of [[-70, 26, 13], [-40, 70, 10], [-80, -14, 8], [-4, 88, 7]]) { g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); }
    g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(1.5px)'; g.fillStyle = '#000'; g.beginPath(); g.arc(42, -26, R * 0.86, 0, TAU); g.fill(); c.drawImage(o, mx - R * 1.5, my - R * 1.5);
    const p = ['#352C7E', '#443A94', '#5F51B2', '#8676D2', '#B3A4EE'];
    cloud(c, r, w * 0.2, h * 0.52, 560, 170, p, { light: [0.5, -0.6, 0.5] }); cloud(c, r, w * 0.95, h * 0.54, 500, 160, p, {});
  },
  far: { h: 620, draw(c, H) {
    const p = ['#3B3088', '#5546A6', '#7B6AC8', '#A898EC', '#DACBFF'];
    [[300, 640, 290], [1250, 720, 340], [2080, 580, 260]].forEach(([x, w, h]) => wrap(c, x, w, (g) => cloud(g, rng(x + 5), 0, 460, w, h, p, { foot: 0, light: [0.2, -0.75, 0.46] })));
    cloudSea(c, rng(131), H, 400, 66, p, { rows: 3, dy: 48, amp: 16, mist: '#6C5CBC', light: [0.15, -0.78, 0.44] });
  } },
  mid: { h: 470, draw(c, H) { cloudSea(c, rng(142), H, 130, 98, ['#2C236E', '#41368C', '#6254B4', '#8F7FDA', '#C2B4FA'], { rows: 3, dy: 92, amp: 26, peaks: 0.12, mist: '#463A94', light: [0.15, -0.8, 0.42] }); } },
  near: { h: 320, draw(c, H) { cloudSea(c, rng(153), H, 130, 138, ['#1F1856', '#312772', '#4B3F98', '#7466C4', '#A496E6'], { rows: 2, dy: 94, amp: 28, light: [0.15, -0.82, 0.4] }); } },
};

export const THEMES = T;
/** วาดหนึ่งภาพ → ผ้าใบ · scale = พิกเซลต่อหน่วยแบบ */
export function paint(theme, layer, scale, tools = {}) {
  const t = T[theme];
  if (layer === 'sky') { const c = cv(Math.round(SKY[0] * scale), Math.round(SKY[1] * scale)), g = c.getContext('2d'); const full = cv(SKY[0], SKY[1]); t.sky(full.getContext('2d'), SKY[0], SKY[1], tools); g.imageSmoothingQuality = 'high'; g.drawImage(full, 0, 0, c.width, c.height); return c; }
  const L = t[layer]; if (!L) return null;
  const full = cv(W, L.h); L.draw(full.getContext('2d'), L.h);
  const c = cv(Math.round(W * scale), Math.round(L.h * scale)), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(full, 0, 0, c.width, c.height); return c;
}
