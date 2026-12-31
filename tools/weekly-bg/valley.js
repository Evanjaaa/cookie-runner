// tools/weekly-bg/valley.js — ต้นฉบับภาพด่าน 4 "หุบเขากล้วยต้องคำสาป" (ผู้ใช้ 29 ธ.ค. 2026) แบบระบาย ไม่มีเส้นขอบ
//   แสงทองจากขอบฟ้า + แสงม่วงนวลจากซ้ายบน · โทนหลัก: ม่วงไลแลค ทองอำพัน เขียวมะกอก
//   ผาใช้ตัวระบายของด่าน 3 ในชุดสีม่วง · ใบ/หญ้า/เถาใช้ตัววาดด่าน 1–2 แล้วย้อมแสงเย็น (dusk) · เมฆ หมอก หินสลัก ผลึก ปราสาท เขียนใหม่
import { TAU, clamp, mix, smooth, rng, noise, fbm, rgb, mixc, css, ramp, sheet, lg, glow, oval } from './brush.js';
import { leaf, finger, tussock, paintTree } from './banana-tree.js';
import { bush, fern, creeper } from './jungle.js';
import { mesas, loop } from './river.js';
import { SKY, PEAKS, CASTLE, CLIFFS, MIST, TERRACE, RUINS, TREES, BRUSH, GATE } from '/src/render/valley-art.js';

let HAZE = rgb('#B9A0E2'); const PALE = rgb('#DCCBF6');
let CLIFF = ramp([[0, '#35225A'], [0.22, '#50377C'], [0.46, '#72559C'], [0.7, '#9A79BB'], [0.88, '#C6A3D4'], [1, '#F2D5E0']]);
let CAP = ramp([[0, '#3F4B45'], [0.28, '#62703F'], [0.55, '#8E9A47'], [0.8, '#BFC05C'], [1, '#EFE48C']]);
let ROCKTONE = { cliff: CLIFF, cap: CAP, tint: '#7A6BA6' };
let STONE = ramp([[0, '#48314F'], [0.22, '#6F4F70'], [0.46, '#9E7A93'], [0.7, '#C9A5B4'], [0.88, '#E9CBCB'], [1, '#FFF0E2']]);
let TURF = ramp([[0, '#3B4A3E'], [0.25, '#5C6C3E'], [0.5, '#87964A'], [0.75, '#B7BD5C'], [1, '#EDE792']]);
let BUSHES = ramp([[0, '#25384A'], [0.22, '#33544F'], [0.45, '#557049'], [0.66, '#86954D'], [0.84, '#BABB62'], [1, '#EFE59A']]);
/** ยืมพู่กันชุดนี้ไปวาดฉากอื่น (สนามบอสด่าน 5): เปลี่ยนชุดสีหิน มอส พุ่ม หมอก ทั้งชุด · เรียกเปล่า = กลับเป็นสีของด่าน 4 */
const OWN = { HAZE, CLIFF, CAP, STONE, TURF, BUSHES, tint: '#7A6BA6' };
export function useLook(o = {}) { let tint; ({ HAZE, CLIFF, CAP, STONE, TURF, BUSHES, tint } = { ...OWN, ...o }); ROCKTONE = { cliff: CLIFF, cap: CAP, tint }; }

// ── แสงเย็น ──
/** ย้อมชิ้นที่วาดด้วยสีกลางวันให้อยู่ในแสงเย็น: เงาอมม่วง ที่สว่างอมทอง เขียวตุ่นลง */
function dusk(c, amt = 1, k = 0) {
  const w = c.canvas.width, h = c.canvas.height, img = c.getImageData(0, 0, w, h), D = img.data;
  for (let i = 0; i < D.length; i += 4) {
    if (!D[i + 3]) continue; let r = D[i] / 255, g = D[i + 1] / 255, b = D[i + 2] / 255; const L = 0.3 * r + 0.55 * g + 0.15 * b, sat = 0.3, sh = (1 - L) * (1 - L);
    r = mix(r, L, sat); g = mix(g, L, sat); b = mix(b, L, sat);
    const R = r * mix(0.86, 1.1, L) + 0.15 * sh + 0.05 * L, G = g * mix(0.72, 0.94, L) + 0.03 * sh, B = b * mix(1.05, 0.74, L) + 0.19 * sh;
    const o = [mix(r, R, amt), mix(g, G, amt), mix(b, B, amt)]; for (let j = 0; j < 3; j++) D[i + j] = mix(clamp(o[j]) * 255, HAZE[j], k);
  }
  c.putImageData(img, 0, 0);
}
/** วาดลงผืนชั่วคราว ย้อม แล้วแปะกลับที่เดิม */
export function toned(c, paint, amt = 1, k = 0) {
  const t = document.createElement('canvas'); t.width = c.canvas.width; t.height = c.canvas.height; const x = t.getContext('2d', { willReadFrequently: true }); x.setTransform(c.getTransform()); x.lineCap = x.lineJoin = 'round';
  paint(x); dusk(x, amt, k); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(t, 0, 0); c.restore(); t.width = 0;
}
/** วาดหนึ่งกรอบแล้วแปะลงแผ่น (ตัวระบายพิกเซลต้องการผืนของตัวเอง) */
function board(set, paint) {
  const L = Object.entries(set.list), c = sheet(Math.max(...L.map(([, m]) => m.x + m.w)), Math.max(...L.map(([, m]) => m.y + m.h)), set.Q);
  for (const [k, m] of L) { const s = sheet(m.w, m.h, set.Q), ox = m.w / 2, oy = m.h - m.low; s.translate(ox, oy); paint[k](s, m, (list) => mesas(s, set.Q, ox, oy, list.map((r) => ({ tone: ROCKTONE, haze: HAZE, ...r })))); c.drawImage(s.canvas, m.x, m.y, m.w, m.h); s.canvas.width = 0; }
  return c.canvas;
}

// ── เมฆกับหมอก: ลูกกลมซ้อนกัน ระบายแสงตามผิวโค้ง ──
/** puffs = [[x, y, r, แบน]] พิกัดผืน · wrap = ความกว้างที่ต่อซ้ำ · color(l แสง, ny, x, y) → สี · soft = ขอบฟุ้ง · melt = ความนุ่มของรอยต่อระหว่างลอน */
export function billow(c, q, puffs, color, { wrap = 0, soft = 0.12, alpha = 1, seed = 1, rough = 0.2, cut = 1e9, fade = 0, melt = 5 } = {}) {
  const w = c.canvas.width, h = c.canvas.height, n = w * h, Z = new Float32Array(n), A = new Float32Array(n);
  for (const [x0, cy, r, sq = 1] of puffs) for (const o of wrap ? [-wrap, 0, wrap] : [0]) {
    const cx = x0 + o, a = Math.max(0, Math.floor((cx - r * 1.12) * q)), b = Math.min(w, Math.ceil((cx + r * 1.12) * q)), d = Math.max(0, Math.floor((cy - r * sq * 1.12) * q)), e = Math.min(h, Math.ceil((cy + r * sq * 1.12) * q));
    for (let Y = d; Y < e; Y++) for (let X = a; X < b; X++) {
      const dx = (X / q - cx) / r, dy = (Y / q - cy) / (r * sq), m = Math.hypot(dx, dy) * (1 + rough * (fbm(dx * 2.3 + x0 * 0.37 + seed, dy * 2.3 + cy * 0.31, 3) - 0.5)); if (m >= 1) continue;
      const i = Y * w + X; Z[i] = Math.max(Z[i], r * sq * Math.sqrt(1 - m * m)); A[i] = Math.max(A[i], smooth(0, 1, clamp((1 - m) / soft)));
    }
  }
  const blur = (src, r) => { let a = src, b = new Float32Array(n); const R = Math.max(1, Math.round(r * q)), pass = (step, lines, len) => { for (let k = 0; k < lines; k++) { const at = step === 1 ? k * w : k, ix = (i) => at + (wrap && step === 1 ? ((i % len) + len) % len : Math.max(0, Math.min(len - 1, i))) * step; let t = 0; for (let i = -R; i <= R; i++) t += a[ix(i)]; for (let i = 0; i < len; i++) { b[at + i * step] = t / (2 * R + 1); t += a[ix(i + R + 1)] - a[ix(i - R)]; } } const s = a === src ? new Float32Array(n) : a; a = b; b = s; }; for (let p = 0; p < 2; p++) { pass(1, h, w); pass(w, w, h); } return a; };
  const fine = blur(Z, melt * 0.5), big = blur(Z, melt * 2.4), img = c.getImageData(0, 0, w, h), D = img.data;
  const slope = (F, X, Y) => { const i = Y * w; return [(F[i + Math.min(w - 1, X + 1)] - F[i + Math.max(0, X - 1)]) * q / 2, (F[Math.min(h - 1, Y + 1) * w + X] - F[Math.max(0, Y - 1) * w + X]) * q / 2]; };
  for (let Y = 0; Y < h; Y++) for (let X = 0; X < w; X++) {
    const i = Y * w + X; if (!A[i]) continue; const [gx, gy] = slope(fine, X, Y), [hx, hy] = slope(big, X, Y), sx = gx * 0.42 + hx * 0.9, sy = gy * 0.42 + hy * 0.9, m = Math.hypot(sx, sy, 0.9), ny = -sy / m, l = clamp(0.5 + (0.24 * sx + 0.46 * sy) / m), y = Y / q, co = color(l, ny, X / q, y), a = A[i] * alpha * (fade ? 1 - smooth(cut - fade, cut, y) : 1), j = i * 4, B = D[j + 3] / 255, u = a + B * (1 - a); if (u <= 0) continue;
    for (let t = 0; t < 3; t++) D[j + t] = (co[t] * a + D[j + t] * B * (1 - a)) / u; D[j + 3] = u * 255;
  }
  c.putImageData(img, 0, 0);
}
/** ก้อนเมฆ: ฐานเรียบปลายเรียว ยอดเป็นลอนใหญ่เล็กไม่เท่ากัน · (x, y) = กลางฐาน */
export function cumulus(x, y, w, h, seed, sq = 1) {
  const R = rng(seed), L = [], m = Math.max(5, Math.round(w / (h * 0.34))); for (let i = 0; i <= m; i++) { const u = i / m * 2 - 1, r = h * (0.4 - 0.2 * Math.pow(Math.abs(u), 1.6)); L.push([x + u * w * 0.44, y - r * 0.55 * sq, r, sq * 0.72]); }
  const k = Math.max(3, Math.round(w / (h * 0.95))); for (let i = 0; i < k; i++) { const u = (i + 0.5 + (R() - 0.5) * 0.5) / k * 2 - 1, e = Math.pow(1 - Math.pow(Math.abs(u), 2), 0.8), r = h * (0.24 + 0.24 * e) * (0.78 + R() * 0.44), top = h * (0.4 + 0.6 * e) * (0.72 + R() * 0.36); L.push([x + u * w * 0.4, y - Math.max(r * 0.7, top - r) * sq, r, sq]); for (const g of [-1, 1]) if (R() > 0.3) L.push([x + u * w * 0.4 + g * r * (0.7 + R() * 0.3), y - Math.max(r * 0.4, (top - r) * 0.55) * sq, r * (0.56 + R() * 0.24), sq]); }
  return L;
}

// ── ฟ้า ──
export function paintSky() {
  const { Q: q, P, h: H, y: Y0 } = SKY, c = sheet(P, H, q), WW = c.canvas.width, HH = c.canvas.height, img = c.createImageData(WW, HH), D = img.data;
  const base = ramp([[0, '#6A63C8'], [0.3, '#7C76DA'], [0.44, '#9287E6'], [0.56, '#B49AE8'], [0.66, '#DDAEDD'], [0.735, '#F8BFB4'], [0.79, '#FFD594'], [0.85, '#FFE7AE'], [1, '#F6D2D6']]);
  for (let Y = 0; Y < HH; Y++) for (let X = 0; X < WW; X++) { const x = X / q, y = Y / q, warm = 0.5 + 0.5 * Math.cos((x / P - 0.52) * TAU), t = y / H + 0.018 * (loop(x / P * 6, y * 0.012, 6, 3) - 0.5) - 0.045 * (1 - warm) * smooth(0.5, 0.75, y / H), co = mixc(base(t), rgb('#C6A4E6'), 0.42 * (1 - warm) * smooth(0.6, 0.8, y / H)), i = (Y * WW + X) * 4; for (let j = 0; j < 3; j++) D[i + j] = co[j]; D[i + 3] = 255; }
  c.putImageData(img, 0, 0);
  for (const [x, y, rx, ry, a] of [[940, 176, 420, 74, 0.7], [900, 182, 180, 40, 0.7]]) glow(c, x, y - Y0, rx, ry, '#FFF0B8', a);
  const at = (L) => L.map(([x, y, r, s]) => [x, y - Y0, r, s]);
  // ก้อนใหญ่ชมพูนวลหลังสุด ตรงขอบฟ้า
  const pink = ramp([[0, '#B58AD0'], [0.35, '#D3A2D8'], [0.65, '#EFC0DA'], [0.88, '#FFE0D8'], [1, '#FFF3DC']]);
  billow(c, q, at([...cumulus(1240, 206, 330, 108, 5), ...cumulus(1420, 208, 220, 70, 6), ...cumulus(250, 206, 300, 82, 7), ...cumulus(480, 208, 220, 54, 8), ...cumulus(1690, 208, 240, 74, 9)]), (l) => pink(l * 1.06), { wrap: P, soft: 0.1, alpha: 0.96, cut: 206 - Y0 + 40, fade: 60 });
  // แถบเมฆบางขวางแดด: หลังม่วง ท้องทอง
  const body = ramp([[0, '#6B50A6'], [0.32, '#8064BC'], [0.6, '#9E83D4'], [0.85, '#C3AAEA'], [1, '#E6D2F6']]), belly = rgb('#FFC59A');
  const veil = (list, al, s) => billow(c, q, at(list), (l, ny, x, y) => mixc(body(l), belly, clamp(0.72 * smooth(0.1, 0.8, ny) * smooth(60, 190, y + Y0))), { wrap: P, soft: 0.16, alpha: al, seed: s });
  veil([...cumulus(720, 150, 260, 30, 21, 0.62), ...cumulus(1010, 132, 320, 36, 22, 0.6), ...cumulus(840, 176, 210, 22, 23, 0.6), ...cumulus(1130, 170, 170, 20, 24, 0.6), ...cumulus(60, 150, 260, 30, 25, 0.6), ...cumulus(1580, 142, 260, 30, 26, 0.6), ...cumulus(420, 128, 220, 28, 27, 0.6)], 0.95, 3);
  // เมฆม่วงก้อนใหญ่ชั้นบน
  veil([...cumulus(180, 92, 430, 88, 31, 0.8), ...cumulus(640, 70, 360, 78, 32, 0.78), ...cumulus(1080, 88, 460, 92, 33, 0.8), ...cumulus(1520, 74, 400, 84, 34, 0.8)], 0.97, 5);
  veil([...cumulus(400, 6, 420, 86, 41, 0.8), ...cumulus(880, -18, 500, 92, 42, 0.8), ...cumulus(1330, 0, 380, 80, 43, 0.8), ...cumulus(1740, -10, 420, 86, 44, 0.8)], 0.97, 7);
  veil([...cumulus(160, -76, 460, 96, 51, 0.8), ...cumulus(660, -92, 460, 90, 52, 0.8), ...cumulus(1130, -80, 440, 96, 53, 0.8), ...cumulus(1560, -96, 460, 92, 54, 0.8)], 0.97, 9);
  return c.canvas;
}

// ── แนวเขาไกล ──
export function paintPeaks() {
  const { Q: q, P, h: H, y: top } = PEAKS, c = sheet(P, H, q), img = c.createImageData(c.canvas.width, c.canvas.height), D = img.data, WW = c.canvas.width, HH = c.canvas.height;
  const wave = (x, n, s) => { let v = 0, a = 0.5; for (let i = 0; i < 4; i++) { v += a * loop(x / P * n, s * 7.3 + i * 3.1, n, s + i); n *= 2; a *= 0.5; } return v / 0.9375; };
  /** ยอดเขาเดี่ยวทรงกรวยแบบภาพแบบ + แนวเนินเตี้ย */
  const cone = (x, at, wd, h) => { let d = Math.abs(x - at); d = Math.min(d, P - d); return h * Math.pow(clamp(1 - d / wd), 1.25); };
  const layers = [
    [(x) => 196 - cone(x, 760, 250, 74) - cone(x, 960, 190, 44) - cone(x, 1330, 260, 58) - cone(x, 210, 240, 60) - cone(x, 1580, 160, 32) - 14 * wave(x, 9, 3), ['#8A74C6', '#A68FDA', '#CDB3EA'], 0.12],
    [(x) => 224 - cone(x, 540, 220, 34) - cone(x, 1120, 260, 38) - cone(x, 60, 220, 30) - 26 * wave(x, 12, 5), ['#7B66BA', '#967FCE', '#BEA6E4'], 0.05],
  ];
  for (const [ridge, cols, k] of layers) {
    const tone = ramp([[0, cols[0]], [0.5, cols[1]], [1, cols[2]]]);
    for (let X = 0; X < WW; X++) { const x = X / q, yT = ridge(x) - top, slope = ridge(x + 7) - ridge(x - 7);
      for (let Y = Math.max(0, Math.floor(yT * q)); Y < HH; Y++) {
        const y = Y / q, d = y - yT, i = (Y * WW + X) * 4, a = clamp(d * q + 0.5), g = loop((x + d * 0.5) / P * 60, d * 0.05, 60, 11) - 0.5; let co = tone(clamp(0.52 + slope * 0.03 + 0.24 * Math.exp(-d / 9) + g * 0.3 * Math.exp(-d / 60)));
        co = mixc(co, PALE, clamp(k + 0.86 * smooth(4, 92, d))); const A = D[i + 3] / 255, o = a + A * (1 - a); for (let j = 0; j < 3; j++) D[i + j] = (co[j] * a + D[i + j] * A * (1 - a)) / o; D[i + 3] = o * 255 * (1 - smooth(H - 26, H, y));
      } }
  }
  c.putImageData(img, 0, 0); return c.canvas;
}

// ── ทะเลหมอก ──
export function paintMist() {
  const { Q: q, P, rows } = MIST, c = sheet(P, rows.at(-1).at + rows.at(-1).h, q);
  rows.forEach((r, n) => {
    const s = sheet(P, r.h, q), R = rng(n * 31 + 7), L = [], step = [40, 52, 64][n], low = r.h - 10;
    const env = (x) => 0.5 + 0.34 * Math.sin(x / P * TAU * (3 + n) + n * 2) + 0.22 * Math.sin(x / P * TAU * (7 + n * 2) + n);
    for (let i = 0; i < P / step; i++) { const x = i * step + (R() - 0.5) * step * 0.5, e = env(x), rad = step * (0.62 + R() * 0.4); L.push([x, 16 + rad * 0.62 + (1 - clamp(e)) * (r.h * 0.42), rad, 0.62], [x + step * 0.5, r.h * 0.74, step * 0.95, 0.6], [x, r.h * 0.98, step * 1.1, 0.6]); }
    const tone = ramp([[0, ['#A88DD6', '#B9A0E0', '#CDB6EC'][n]], [0.4, ['#C0A8E6', '#CFB9EE', '#DDCBF5'][n]], [0.75, ['#DCCAF4', '#E6D8F8', '#EFE4FB'][n]], [1, '#FFF4F4']]);
    billow(s, q, L, (l, ny, x, y) => mixc(tone(clamp(l * 1.15)), rgb(['#D7C2F2', '#E0D0F6', '#EADDF9'][n]), smooth(0.3, 0.85, y / r.h)), { wrap: P, soft: 0.42, alpha: 0.97, seed: n + 3, rough: 0.3, cut: low + 8, fade: n === 2 ? 0 : 26 });
    c.drawImage(s.canvas, 0, r.at, P, r.h); s.canvas.width = 0;
  });
  return c.canvas;
}

// ── หินสลัก ──
/** ก้อนหินตัด: pts ตามเข็มนาฬิกา มุมมน · หน้าสว่างซ้ายบน ขอบบิ่น รอยร้าว */
export function slab(c, pts, seed, { k = 0, lit = 0, r = 5, crack = 0.5, tex = 1, tone = STONE, haze = HAZE } = {}) {
  const R = rng(seed), n = pts.length, xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0, z = (l) => mixc(tone(clamp(l + lit)), haze, k);
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], path = () => { c.beginPath(); c.moveTo(...mid(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) c.arcTo(...pts[i], ...mid(pts[i], pts[(i + 1) % n]), Math.min(r, 0.45 * Math.hypot(pts[i][0] - pts[(i + 1) % n][0], pts[i][1] - pts[(i + 1) % n][1]))); c.closePath(); };
  path(); c.fillStyle = lg(c, x0, y0, x0 + w * 0.55, y1, [[0, css(z(0.8))], [0.45, css(z(0.6))], [1, css(z(0.34))]]); c.fill(); c.save(); path(); c.clip();
  for (let i = 0; i < 4 + w * h / 700 * tex; i++) { const px = mix(x0, x1, R()), py = mix(y0, y1, R()), s = (0.12 + R() * 0.22) * Math.min(60, Math.max(w, h)); c.fillStyle = css(z(R() > 0.5 ? 0.86 : 0.22), 0.1 + R() * 0.09); c.beginPath(); for (let j = 0; j < 5; j++) { const a = j / 5 * TAU + R(); c.lineTo(px + Math.cos(a) * s, py + Math.sin(a) * s * 0.7); } c.closePath(); c.fill(); }
  for (let i = 0; i < w * h / 26 * tex; i++) { c.fillStyle = css(z(R() > 0.5 ? 0.95 : 0.12), 0.1 + R() * 0.1); oval(c, mix(x0, x1, R()), mix(y0, y1, R()), 0.6 + R() * 2.2, 0.5 + R() * 1.1, R() * 3); }
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, f = (dy / L) * -0.5 + (-dx / L) * -0.86; for (const [wd, al] of [[7, 0.22], [3.6, 0.36], [1.6, 0.5]]) { c.strokeStyle = css(z(f > 0 ? 1 : 0.04), al * Math.abs(f)); c.lineWidth = wd; c.beginPath(); c.moveTo(...a); c.lineTo(...b); c.stroke(); } }
  if (R() < crack) { let px = mix(x0, x1, 0.25 + R() * 0.5), py = R() > 0.5 ? y0 : y1; const up = py === y0 ? 1 : -1, P = [[px, py]]; for (let i = 0; i < 4; i++) { px += (R() - 0.5) * w * 0.2; py += up * h * (0.08 + R() * 0.1); P.push([px, py]); } for (const [o, l, a, wd] of [[1.1, 1, 0.4, 1.2], [0, 0.02, 0.55, 1.3]]) { c.strokeStyle = css(z(l), a); c.lineWidth = wd; c.beginPath(); P.forEach(([X, Y], i) => c[i ? 'lineTo' : 'moveTo'](X + o, Y + o * 0.5)); c.stroke(); } }
  c.restore();
}
export const box = (x0, y0, x1, y1, s = 0, t = 0) => [[x0 + s, y0], [x1 - s, y0 + t], [x1, y1], [x0, y1]];
/** มอสคลุมขอบบน: ย้อยเป็นหยด มีใบเล็กซ้อน · f(x) = แนวขอบหิน */
export function drape(c, f, x0, x1, depth, seed, { k = 0, lit = 0 } = {}) {
  const R = rng(seed), hang = (x) => { const e = Math.min(x - x0, x1 - x) / Math.min(16, (x1 - x0) / 2); return depth * smooth(0, 1, e) * (0.34 + 0.5 * noise(x * 0.09 + seed * 3, 1) + 0.95 * Math.pow(noise(x * 0.2 + seed * 7, 5), 2.4)); }, z = (l) => css(mixc(TURF(clamp(l + lit)), HAZE, k));
  c.fillStyle = css(rgb('#2C1B3E'), 0.26 * (1 - k)); c.beginPath(); for (let x = x0; x <= x1; x += 1.5) c.lineTo(x, f(x) - 1); for (let x = x1; x >= x0; x -= 1.5) c.lineTo(x + 1, f(x) + hang(x) + 3); c.fill();
  c.beginPath(); for (let x = x0; x <= x1; x += 1.5) c.lineTo(x, f(x) - 2.4 * smooth(0, 8, Math.min(x - x0, x1 - x))); for (let x = x1; x >= x0; x -= 1.5) c.lineTo(x, f(x) + hang(x)); c.closePath(); c.fillStyle = z(0.42); c.fill();
  for (let i = 0; i < (x1 - x0) * depth / 7; i++) { const x = mix(x0 + 1, x1 - 1, R()), v = Math.pow(R(), 1.2), y = f(x) + hang(x) * v, l = 0.84 - 0.6 * v + (R() - 0.5) * 0.3 - 0.1 * (x - x0) / (x1 - x0), s = 1.7 + R() * 2.6; c.fillStyle = z(l); c.beginPath(); c.moveTo(x - s * 0.5, y - s * 0.5); c.quadraticCurveTo(x + s * 0.6, y - s * 0.4, x + s * 0.1, y + s * 1.2); c.quadraticCurveTo(x - s * 0.7, y + s * 0.3, x - s * 0.5, y - s * 0.5); c.fill(); }
  for (let i = 0; i < (x1 - x0) / 5; i++) { const x = mix(x0 + 4, x1 - 4, R()); tussock(c, x, f(x) + 1.5, 3.4 + R() * 4, R, { k, mist: HAZE, n: 8, tone: TURF, lit: 0.1 + lit }); }
}
/** กล้วยสลัก (นูนต่ำสีทองหม่น) · (x, y) = กลางรูป s = ครึ่งความกว้าง */
function banana(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0.42, -1); c.lineTo(0.7, -1); c.lineTo(0.74, -0.74); c.bezierCurveTo(1.08, -0.08, 0.62, 0.8, -0.52, 0.76); c.bezierCurveTo(-0.84, 0.75, -1.06, 0.62, -1.06, 0.44); c.bezierCurveTo(-1.06, 0.33, -0.94, 0.33, -0.84, 0.33); c.bezierCurveTo(-0.2, 0.3, 0.32, -0.12, 0.46, -0.72); c.closePath(); c.restore(); }
export function carve(c, x, y, s, { k = 0, glowing = 0 } = {}) {
  const z = (h) => css(mixc(rgb(h), HAZE, k)), e = Math.max(0.7, s * 0.06); if (glowing) glow(c, x, y, s * 1.7, s * 1.5, '#FFC45A', glowing);
  banana(c, x - e, y - e, s); c.fillStyle = z('#5A3A55'); c.fill(); banana(c, x + e * 0.8, y + e, s); c.fillStyle = z('#F7DCCB'); c.fill();
  banana(c, x, y, s); c.fillStyle = lg(c, x - s * 0.4, y - s, x + s * 0.5, y + s * 0.8, [[0, z(glowing ? '#FFF0A8' : '#F1C98E')], [0.55, z(glowing ? '#FFCB52' : '#D79D6C')], [1, z(glowing ? '#EE9A36' : '#AE7259')]]); c.fill();
  c.save(); c.clip(); c.lineCap = 'round'; for (const [o, h, a] of [[0, glowing ? '#C06A2A' : '#8E5A4C', 0.75], [e * 0.9, '#FBE6CF', 0.5]]) { c.strokeStyle = z(h); c.globalAlpha = a; c.lineWidth = e * 0.85; c.beginPath(); c.moveTo(x + 0.6 * s + o, y - 0.72 * s + o); c.bezierCurveTo(x + 0.74 * s + o, y + 0.06 * s + o, x + 0.2 * s + o, y + 0.5 * s + o, x - 0.84 * s + o, y + 0.52 * s + o); c.stroke(); }
  c.globalAlpha = 1; c.fillStyle = z('#7A4A42'); c.fillRect(x + 0.4 * s, y - 1.02 * s, 0.34 * s, 0.12 * s); c.restore();
}
/** ลายก้นหอยสองข้าง */
function swirl(c, x, y, s, side, k = 0) { for (const [o, h, a, w] of [[-0.9, '#5A3A55', 0.8, 1.9], [0.8, '#F9E0CF', 0.8, 1.5], [0, '#C99072', 1, 1.8]]) { c.strokeStyle = css(mixc(rgb(h), HAZE, k), a); c.lineWidth = w * s / 10; c.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, a2 = t * 8.4, r = s * (1 - t * 0.86); c.lineTo(x + o + side * (s - Math.cos(a2) * r), y + o + Math.sin(a2) * r * 0.8); } c.stroke(); } }
/** ผลึก: แท่งหกเหลี่ยมปลายแหลม · (x, y) = โคน · a = เอน */
export const GOLD = ramp([[0, '#A8541F'], [0.25, '#E08A2A'], [0.5, '#FFBE45'], [0.75, '#FFE382'], [1, '#FFFBE0']]), VIOLET = ramp([[0, '#4C2590'], [0.25, '#7C45C6'], [0.5, '#A873EA'], [0.75, '#D3AEFA'], [1, '#FBF2FF']]);
export function crystal(c, x, y, w, h, a, { tone = GOLD, k = 0, lit = 0 } = {}) {
  const z = (l) => css(mixc(tone(clamp(l + lit)), HAZE, k)); c.save(); c.translate(x, y); c.rotate(a);
  const sh = h * 0.72, m = w * 0.1, faces = [[[-0.5, 0], [-0.5, -sh / w], [-0.16, -sh / w - 0.12], [-0.2, 0]], [[-0.2, 0], [-0.16, -sh / w - 0.12], [0.22, -sh / w - 0.06], [0.2, 0]], [[0.2, 0], [0.22, -sh / w - 0.06], [0.5, -sh / w + 0.06], [0.48, 0]]], tip = [m / w, -h / w];
  const poly = (P, g) => { c.beginPath(); P.forEach(([u, v], i) => c[i ? 'lineTo' : 'moveTo'](u * w, v * w)); c.closePath(); c.fillStyle = g; c.fill(); };
  [[0.66, 0.5, 0.36], [0.92, 0.72, 0.46], [0.42, 0.34, 0.2]].forEach(([p, q, r], i) => poly(faces[i], lg(c, 0, -sh, 0, 0, [[0, z(p)], [0.5, z(q)], [1, z(r)]])));
  [[[-0.5, -sh / w], tip, [-0.16, -sh / w - 0.12]], [[-0.16, -sh / w - 0.12], tip, [0.22, -sh / w - 0.06]], [[0.22, -sh / w - 0.06], tip, [0.5, -sh / w + 0.06]]].forEach((P, i) => poly(P, lg(c, 0, -h, 0, -sh, [[0, z([0.98, 1, 0.66][i])], [1, z([0.8, 0.9, 0.44][i])]])));
  c.strokeStyle = z(1); c.globalAlpha = 0.75; c.lineWidth = Math.max(0.6, w * 0.035); c.beginPath(); c.moveTo(-0.19 * w, -sh * 0.12); c.lineTo(-0.16 * w, -sh - 0.12 * w); c.lineTo(tip[0] * w, tip[1] * w * 0.985); c.moveTo(-0.16 * w, -sh - 0.12 * w); c.lineTo(0.22 * w, -sh - 0.06 * w); c.stroke();
  c.globalAlpha = 0.8; c.fillStyle = '#FFFFFF'; c.beginPath(); c.moveTo(-0.06 * w, -sh * 0.86); c.lineTo(0.03 * w, -sh * 0.88); c.lineTo(-0.0 * w, -sh * 0.5); c.lineTo(-0.07 * w, -sh * 0.46); c.closePath(); c.fill(); c.restore();
}
export const cluster = (c, x, y, s, o = {}) => { glow(c, x, y - 14 * s, 44 * s, 34 * s, o.tone === VIOLET ? '#B77BFF' : '#FFD069', 0.55 * (1 - (o.k || 0))); for (const [dx, w, h, a] of [[-15, 12, 26, -0.5], [15, 12, 28, 0.46], [-5, 11, 20, -0.16], [2, 16, 48, 0.02], [9, 10, 18, 0.24]]) crystal(c, x + dx * s, y, w * s, h * s, a, o); };

// ── ใบ พุ่ม ดอก ──
const CURSED = {   // หน้าใบเขียวมะกอกโดนแดดทอง ท้องใบม่วง
  top: ramp([[0, '#1F3A48'], [0.2, '#2C5550'], [0.42, '#4F7850'], [0.62, '#87994E'], [0.8, '#C2BC5C'], [1, '#F6E794']]), back: ramp([[0, '#332450'], [0.3, '#53386C'], [0.6, '#7D4F80'], [0.85, '#B07E98'], [1, '#E2B8B0']]),
  rim: ['#D9D27E', '#5B3C68'], rib: ['#8A5A86', '#9A9A54', '#D8AEB4', '#F7EEB0'],
};
const TEAL = { top: ramp([[0, '#223350'], [0.25, '#2C5058'], [0.5, '#466F58'], [0.75, '#7E9358'], [1, '#D3CB7C']]), back: ramp([[0, '#2E2650'], [0.3, '#3F4066'], [0.6, '#56667A'], [0.85, '#83958C'], [1, '#C4C6A4']]), rim: ['#B4BA74', '#3A3A66'], rib: ['#6A6A92', '#7C8A58', '#B6BBA6', '#E8E4A8'] };
/** กอใบกล้วยอ่อน */
export function shoots(c, x, y, h, seed, { k = 0, lit = 0, n = 7, pal = TEAL } = {}) {
  const R = rng(seed); glow(c, x, y, h * 0.5, 7, '#2A1B44', 0.45 * (1 - k)); const A = [[86, 1, 1, 0.5, 1], [74, -1, 0.98, 0.9, 1], [58, 1, 1, 1.4, 0], [54, -1, 1.02, 1.4, 0], [34, 1, 0.92, 1.5, 0], [36, -1, 0.9, 1.5, 0], [66, -1, 0.7, 1.3, 0]].slice(0, n);
  A.forEach(([el, side, l, d, b], i) => leaf(c, x + side * 2, y, { el: el + (R() - 0.5) * 12, side, L: h * l * (0.94 + R() * 0.12), drop: d + (R() - 0.5) * 0.3, w: h * 0.17, seed: seed * 13 + i, back: b, k, tear: 0.55, pet: 0.12, mist: HAZE, pal, lit: lit + (i - 3) * 0.02 }));
}
export const shrubs = (c, list, k = 0.1, tone = BUSHES) => { for (const [x, y, w, h, s, lit = 0] of list) bush(c, x, y, w, h, s, { k, lit, tone, mist: HAZE, size: 0.74 }); };
export const edge = (c, x0, x1, y, n, h, seed, lit = 0, k = 0) => { const R = rng(seed); for (let i = 0; i < n; i++) tussock(c, mix(x0, x1, (i + R() * 0.8) / n), y + R() * 1.5, h * (0.7 + R() * 0.6), R, { n: 16, lit, k, mist: HAZE, tone: TURF }); };
/** ชบาม่วง */
function hibiscus(c, x, y, r, seed = 1, k = 0) {
  const R = rng(seed), z = (h) => css(mixc(rgb(h), HAZE, k)); glow(c, x + 1, y + r * 0.5, r * 1.4, r, '#2A1B44', 0.45);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.2 + (R() - 0.5) * 0.2; c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(r * 0.3, -r * 0.62, r * 0.98, -r * 0.6, r * 1.06, -r * 0.08); c.bezierCurveTo(r * 1.08, r * 0.5, r * 0.4, r * 0.56, 0, 0); c.fillStyle = lg(c, 0, 0, r, 0, [[0, z('#7A2CB4')], [0.35, z('#B565EA')], [1, z(Math.sin(a) < 0 ? '#E9BDFF' : '#CD92F6')]]); c.fill(); c.strokeStyle = 'rgba(122,44,180,.4)'; c.lineWidth = r * 0.06; for (const g of [-0.24, 0, 0.24]) { c.beginPath(); c.moveTo(r * 0.2, 0); c.quadraticCurveTo(r * 0.5, g * r * 0.8, r * 0.82, g * r); c.stroke(); } c.restore(); }
  c.strokeStyle = z('#FFE08A'); c.lineWidth = r * 0.16; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + r * 0.3, y - r * 0.3, x + r * 0.62, y - r * 0.68); c.stroke(); c.fillStyle = z('#FFC63A'); for (const [a, b] of [[0.62, -0.7], [0.5, -0.76], [0.72, -0.56]]) oval(c, x + r * a, y + r * b, r * 0.13, r * 0.13);
}
/** หินก้อนปูมอสม่วง */
export function boulder(c, x, y, w, h, seed, { k = 0, moss = 1, lit = 0 } = {}) {
  const N = 40, rim = (a, s = 1) => { const q = 0.9 + 0.2 * fbm(a * 1.3 + seed * 5, seed, 2), cx = Math.cos(a), sx = Math.sign(cx) * Math.pow(Math.abs(cx), 0.8); return [x - sx * w * 0.5 * q * s, y - Math.pow(Math.max(0, Math.sin(a)), 0.86) * h * q * s]; }, R = rng(seed), z = (l) => mixc(STONE(clamp(l + lit)), HAZE, k);
  const path = () => { c.beginPath(); for (let i = 0; i <= N; i++) { const [X, Y] = rim(Math.PI * i / N); i ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.quadraticCurveTo(x, y + h * 0.1, ...rim(0)); c.closePath(); };
  path(); c.fillStyle = lg(c, x - w * 0.34, y - h, x + w * 0.4, y + h * 0.1, [[0, css(z(0.86))], [0.38, css(z(0.62))], [0.72, css(z(0.36))], [1, css(z(0.16))]]); c.fill(); c.save(); path(); c.clip(); const mx = x + w * (0.02 + 0.16 * R()), my = y - h * (0.5 + 0.12 * R());
  c.fillStyle = css(z(0.92), 0.4); c.beginPath(); c.moveTo(...rim(0.5, 1.1)); c.lineTo(...rim(1.3, 1.1)); c.lineTo(...rim(2, 1.1)); c.lineTo(mx, my); c.lineTo(x - w * 0.22, my + h * 0.1); c.closePath(); c.fill();
  c.fillStyle = css(z(0.1), 0.3); c.beginPath(); c.moveTo(...rim(2, 1.1)); c.lineTo(mx, my); c.lineTo(mx - w * 0.05, y + h * 0.2); c.lineTo(x + w, y + h * 0.2); c.lineTo(x + w, y - h); c.closePath(); c.fill();
  for (let i = 0; i < w * h / 60; i++) { c.fillStyle = css(z(R() > 0.5 ? 0.92 : 0.14), 0.14); oval(c, x + (R() - 0.5) * w, y - R() * h, 1 + R() * 3.4, 0.5 + R(), -0.3); } glow(c, x - w * 0.2, y - h * 0.8, w * 0.28, h * 0.24, '#FFF0E4', 0.45 * (1 - k)); glow(c, x, y + h * 0.05, w * 0.62, h * 0.3, '#3A2A4C', 0.5);
  c.restore(); if (moss) { const u0 = -0.3 + R() * 0.24, u1 = u0 + 0.42 + R() * 0.2, f = (X) => { const u = clamp((X - x) / (w * 0.5), -0.98, 0.98), a = Math.acos(-Math.sign(u) * Math.pow(Math.abs(u), 1.25)); return rim(a)[1]; }; drape(c, f, x + u0 * w, x + Math.min(0.4, u1) * w, h * 0.42, seed + 3, { k, lit }); }
}
/** ต้นกล้วยเล็กบนผา มีเครือเรืองแสง */
function palm(c, x, y, h, lean, seed, k = 0.2, side = 1) {
  const tx = x + lean, ty = y - h, L = h * 0.94, w = 5 + h * 0.07; c.lineCap = 'round';
  const draw = ([el, sd, len, drop, back], i) => leaf(c, tx + sd, ty + 1, { el, side: sd, L: L * len, drop, w: L * 0.2, seed: seed * 17 + i, back, k, tear: 0.8, mist: HAZE, pal: back ? CURSED : TEAL, fine: 1.4, lit: -0.02 });
  [[82, 1, 0.8, 1, 1], [76, -1, 0.82, 1.1, 1], [58, 1, 0.98, 1.6, 0], [56, -1, 0.98, 1.6, 0]].forEach(draw);
  for (const [l, s, o] of [[0.16, 1, 0.16], [0.4, 0.72, -0.04], [0.68, 0.36, -0.2]]) for (let i = 0; i < 24; i++) { const v = i / 24, v2 = (i + 1.2) / 24, W = w * (1.2 - 0.5 * v) * s, X = (t) => x + lean * t * t * 0.7 + lean * 0.3 * t + o * w * 0.5; c.strokeStyle = css(mixc(BARK(l + 0.12 * (noise(i, seed) - 0.5)), HAZE, k)); c.lineWidth = W; c.beginPath(); c.moveTo(X(v), y - h * v); c.lineTo(X(v2), y - h * v2); c.stroke(); }
  hand(c, tx + side * h * 0.14, ty + h * 0.06, h / 150, side, seed, k * 0.4);
  [[34, 1, 1, 2, 0], [32, -1, 1.02, 2, 0], [14, 1, 0.8, 1.7, 0], [16, -1, 0.8, 1.7, 0]].forEach((q, i) => draw(q, i + 5));
}
/** หวีกล้วยเรืองแสงห้อยจากก้านโค้ง · s = 1 → ลูกยาวราว 44 */
function hand(c, x, y, s, side, seed, k = 0) {
  const R = rng(seed + 3); glow(c, x + side * 4 * s, y + 30 * s, 56 * s, 50 * s, '#FFC44E', 0.62); c.save(); c.translate(x, y); c.scale(s * side, s);
  for (const [cc, w] of [['#5F4A4C', 7.6], ['#9A8A54', 5.4], ['#D8CC84', 1.8]]) { c.strokeStyle = css(rgb(cc)); c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(-15, -4); c.quadraticCurveTo(2, -14, 4, 9); c.stroke(); }
  for (const [n, L, r] of [[5, 38, 1], [6, 44, 0]]) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1; finger(c, 4 + u * 8, 7 - r * 3, L * (0.98 - 0.1 * Math.abs(u)) * (0.94 + R() * 0.12), 13.6 - Math.abs(u), -u * 1.12, -u * 0.5, k, r); }
  c.fillStyle = lg(c, -4, 0, 14, 0, [[0, '#C4BC74'], [1, '#7A6A48']]); c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(4, -1, 8, 2); c.quadraticCurveTo(12, 6, 9, 9); c.quadraticCurveTo(4, 11, -1, 9); c.quadraticCurveTo(-4, 6, 0, 2); c.fill(); c.restore();
}

// ── หน้าผา ──
const TOP = (c, list, k) => toned(c, (t) => shrubs(t, list.map(([x, y, ...r]) => [x, y + 13, ...r]), 0), 0.35, k);
const cliffArt = {
  tower(c, M, rf) {
    rf([{ x0: 30, x1: 176, top: -176, seed: 3, k: 0.36, fade: 60, fw: 34 }]); palm(c, 120, -170, 52, 8, 11, 0.36, 1);
    TOP(c, [[-140, -316, 70, 30, 1], [-40, -318, 60, 26, 2]], 0.3); rf([{ x0: -196, x1: 52, top: -318, seed: 5, k: 0.2, fade: 90, fw: 40, cap: 10 }]); palm(c, -92, -306, 44, -8, 12, 0.24, 1);
    TOP(c, [[60, -118, 60, 26, 3], [-150, -150, 70, 30, 4]], 0.2); rf([{ x0: -206, x1: -96, top: -152, seed: 6, k: 0.14, fade: 70, fw: 32, cap: 10 }, { x0: 6, x1: 128, top: -120, seed: 7, k: 0.13, fade: 70, fw: 30, cap: 11 }]);
    TOP(c, [[-60, -64, 70, 28, 5], [150, -56, 60, 24, 6]], 0.12); rf([{ x0: -120, x1: 0, top: -66, seed: 8, k: 0.1, fade: 50, fw: 26 }, { x0: 104, x1: 200, top: -58, seed: 9, k: 0.1, fade: 50, fw: 26 }]);
  },
  stairs(c, M, rf) {
    rf([{ x0: -250, x1: -160, top: -226, seed: 11, k: 0.34, fade: 70, fw: 34 }, { x0: 100, x1: 240, top: -98, seed: 12, k: 0.34, fade: 50, fw: 28 }]); palm(c, 188, -92, 46, -6, 21, 0.32, 1);
    TOP(c, [[-150, -206, 70, 28, 11], [-60, -204, 54, 24, 12]], 0.24); rf([{ x0: -206, x1: -20, top: -206, seed: 13, k: 0.2, fade: 80, fw: 38, cap: 11 }]); palm(c, -104, -198, 56, 10, 22, 0.22, -1);
    TOP(c, [[10, -150, 60, 26, 13]], 0.18); rf([{ x0: -40, x1: 104, top: -150, seed: 14, k: 0.14, fade: 70, fw: 32, cap: 12 }]); palm(c, 62, -144, 50, -8, 23, 0.16, 1);
    TOP(c, [[-190, -92, 60, 26, 14], [120, -78, 60, 24, 15]], 0.12); rf([{ x0: -240, x1: -130, top: -94, seed: 15, k: 0.1, fade: 60, fw: 28, cap: 11 }, { x0: 76, x1: 176, top: -80, seed: 16, k: 0.09, fade: 50, fw: 26, cap: 10 }, { x0: -96, x1: 20, top: -62, seed: 17, k: 0.08, fade: 44, fw: 24 }]);
  },
  spire(c, M, rf) {
    rf([{ x0: -130, x1: -40, top: -170, seed: 21, k: 0.32, fade: 70, fw: 30 }]); TOP(c, [[-30, -262, 50, 24, 21]], 0.24); rf([{ x0: -72, x1: 70, top: -260, seed: 22, k: 0.2, fade: 90, fw: 36, cap: 11 }]); palm(c, 22, -252, 42, 6, 31, 0.22, 1);
    TOP(c, [[84, -126, 54, 24, 22], [-96, -92, 54, 24, 23]], 0.14); rf([{ x0: 40, x1: 132, top: -128, seed: 23, k: 0.14, fade: 60, fw: 28, cap: 10 }, { x0: -138, x1: -52, top: -94, seed: 24, k: 0.12, fade: 50, fw: 26, cap: 10 }]);
  },
  shelf(c, M, rf) {
    rf([{ x0: -60, x1: 60, top: -150, seed: 31, k: 0.34, fade: 60, fw: 32 }]); TOP(c, [[-170, -134, 60, 26, 31], [70, -114, 70, 26, 32]], 0.22); rf([{ x0: -214, x1: -56, top: -134, seed: 32, k: 0.2, fade: 60, fw: 32, cap: 11 }, { x0: 20, x1: 206, top: -112, seed: 33, k: 0.18, fade: 60, fw: 30, cap: 11 }]);
    palm(c, -126, -126, 54, 8, 41, 0.2, 1); palm(c, 108, -106, 46, -7, 42, 0.2, -1); TOP(c, [[-30, -60, 70, 28, 33]], 0.12); rf([{ x0: -90, x1: 44, top: -62, seed: 34, k: 0.1, fade: 44, fw: 26, cap: 10 }]);
  },
  hump(c, M, rf) { rf([{ x0: -180, x1: -40, top: -78, seed: 41, k: 0.26, fade: 46, fw: 28 }, { x0: 60, x1: 180, top: -66, seed: 42, k: 0.26, fade: 46, fw: 26 }]); TOP(c, [[-50, -98, 60, 26, 41]], 0.18); rf([{ x0: -92, x1: 98, top: -98, seed: 43, k: 0.16, fade: 50, fw: 30, cap: 11 }]); palm(c, 36, -90, 44, 6, 51, 0.16, 1); },
};
export const paintCliffs = () => board(CLIFFS, cliffArt);

// ── ปราสาทราชากล้วย ──
const KEEP = ramp([[0, '#3F2E72'], [0.3, '#5C4793'], [0.55, '#7D66B4'], [0.8, '#A98FD2'], [1, '#E2C4E6']]);
export function paintCastle() {
  const { Q: q, w: W, h: H, low } = CASTLE, c = sheet(W, H, q), K = 0.12, o = { tone: KEEP, k: K, haze: rgb('#C3A8E6'), r: 1.6, crack: 0, tex: 0.7 }, B = (x0, y0, x1, y1, seed, s = 0) => slab(c, box(x0, y0, x1, y1, s), seed, o), dark = css(mixc(rgb('#4A357C'), HAZE, K)), warm = '#FFD98A'; c.translate(W / 2, H - low);
  const flag = (x, y, h, s = 1) => { c.strokeStyle = dark; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); c.fillStyle = css(mixc(rgb('#6A3E8E'), HAZE, K)); c.beginPath(); c.moveTo(x, y - h); c.bezierCurveTo(x - 6 * s, y - h - 3 * s, x - 10 * s, y - h + 5 * s, x - 18 * s, y - h + 1 * s); c.bezierCurveTo(x - 14 * s, y - h + 6 * s, x - 7 * s, y - h + 10 * s, x, y - h + 7 * s); c.closePath(); c.fill(); };
  const spire = (x, y, w, h, seed) => { B(x - w / 2, y - h, x + w / 2, y, seed); B(x - w * 0.66, y - h - 3, x + w * 0.66, y - h + 4, seed + 1); c.fillStyle = lg(c, x - w * 0.6, 0, x + w * 0.6, 0, [[0, css(KEEP(0.72))], [0.5, css(KEEP(0.5))], [1, css(KEEP(0.2))]]); c.beginPath(); c.moveTo(x - w * 0.7, y - h - 2); c.quadraticCurveTo(x - w * 0.16, y - h - w * 0.8, x, y - h - w * 1.9); c.quadraticCurveTo(x + w * 0.16, y - h - w * 0.8, x + w * 0.7, y - h - 2); c.closePath(); c.fill(); flag(x, y - h - w * 1.8, 13, 0.7); };
  const merlon = (x0, x1, y, n, seed) => { for (let i = 0; i < n; i++) { const w = (x1 - x0) / n; B(x0 + i * w + w * 0.16, y - 5, x0 + (i + 1) * w - w * 0.16, y + 2, seed + i); } };
  const lamp = (x, y, w, h) => { glow(c, x, y - h * 0.5, w * 1.8, h * 1.4, '#FFB95A', 0.6); c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x - w / 2, y - h * 0.6); c.arc(x, y - h * 0.6, w / 2, Math.PI, 0); c.lineTo(x + w / 2, y); c.closePath(); c.fillStyle = lg(c, 0, y - h, 0, y, [[0, '#FFF3C4'], [0.5, warm], [1, '#F7A54E']]); c.fill(); };
  // เนินใต้ปราสาท
  mesas(c, q, W / 2, H - low, [{ x0: -196, x1: -92, top: -30, base: 4, seed: 71, k: 0.42, haze: rgb('#C3A8E6'), fade: 26, fw: 20, cap: 5, tone: ROCKTONE }, { x0: -110, x1: 204, top: -56, base: 4, seed: 72, k: 0.36, haze: rgb('#C3A8E6'), fade: 40, fw: 24, cap: 5, tone: ROCKTONE }]);
  // สะพานส่งน้ำด้านซ้าย
  for (let i = 0; i < 4; i++) { const x = -186 + i * 24; B(x, -56, x + 5.4, i > 2 ? -50 : -26, 80 + i); c.strokeStyle = css(mixc(KEEP(0.5), HAZE, K)); c.lineWidth = 5; c.beginPath(); c.arc(x + 14.6, -46, 10, Math.PI * 1.02, -0.02); c.stroke(); } B(-192, -64, -88, -53, 90);
  // กำแพงกับหอ
  B(-92, -92, -10, -50, 91); merlon(-92, -10, -92, 7, 92); for (const x of [-66, -46, -28]) lamp(x, -64, 8, 16);
  spire(-94, -48, 17, 62, 101); spire(-52, -86, 13, 40, 103); B(-20, -128, 92, -48, 105); merlon(-20, 92, -128, 0, 106); B(86, -106, 170, -50, 107); merlon(88, 170, -106, 7, 108); lamp(104, -66, 8, 16); lamp(124, -66, 8, 16);
  spire(150, -100, 15, 50, 111); spire(-14, -112, 18, 34, 113); spire(88, -112, 18, 34, 115);
  // ซุ้มประตูใหญ่ มีเขาโค้งสองข้างกับกล้วยสลัก
  c.fillStyle = lg(c, -10, -170, 80, -60, [[0, css(KEEP(0.86))], [0.5, css(KEEP(0.6))], [1, css(KEEP(0.32))]]); c.beginPath(); c.moveTo(-8, -48); c.lineTo(-8, -138); c.bezierCurveTo(6, -170, 66, -170, 80, -138); c.lineTo(80, -48); c.closePath(); c.fill(); c.strokeStyle = css(KEEP(0.94), 0.8); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-6, -138); c.bezierCurveTo(8, -167, 64, -167, 78, -138); c.stroke(); c.strokeStyle = css(KEEP(0.16), 0.6); c.lineWidth = 2; c.beginPath(); c.moveTo(-2, -128); c.bezierCurveTo(12, -156, 60, -156, 74, -128); c.stroke();
  for (const g of [-1, 1]) { c.save(); c.translate(36 + g * 44, -140); c.scale(g, 1); c.fillStyle = lg(c, 0, -30, 0, 6, [[0, css(KEEP(0.8))], [1, css(KEEP(0.4))]]); c.beginPath(); c.moveTo(-6, 6); c.quadraticCurveTo(14, 0, 4, -30); c.quadraticCurveTo(-4, -12, -14, -4); c.closePath(); c.fill(); c.restore(); }
  c.fillStyle = lg(c, 0, -196, 0, -160, [[0, css(KEEP(0.86))], [1, css(KEEP(0.4))]]); c.beginPath(); c.moveTo(28, -160); c.quadraticCurveTo(44, -170, 32, -194); c.quadraticCurveTo(52, -176, 46, -158); c.closePath(); c.fill(); flag(33, -190, 10, 1.5);
  carve(c, 36, -132, 17, { k: 0.06 }); glow(c, 36, -84, 54, 50, '#FFB95A', 0.75); lamp(36, -50, 40, 58); c.strokeStyle = css(KEEP(0.9), 0.8); c.lineWidth = 2.2; c.beginPath(); c.moveTo(14, -50); c.lineTo(14, -86); c.arc(36, -87, 22, Math.PI, 0); c.lineTo(58, -50); c.stroke();
  shrubs(c, [[-160, -26, 50, 14, 1], [-96, -50, 36, 12, 2], [-54, -50, 50, 12, 3], [112, -50, 60, 13, 4], [176, -46, 40, 12, 5]].map(([x, y, w, h, s]) => [x, y + 2, w * 0.86, h * 0.8, s, 0.1]), 0.52);
  glow(c, 0, 4, 240, 34, css(PALE).startsWith('rgba') ? PALE : '#DCCBF6', 0.75); return c.canvas;
}

// ── ลานหินปูมอส ──
export function paintTerrace() {
  const { Q: q, P, h: H } = TERRACE, c = sheet(P, H, q), R = rng(9), f = (x) => 13 + 3.4 * Math.sin(x / P * TAU * 3 + 1) + 2 * Math.sin(x / P * TAU * 8), k = 0.26, both = (x, r, fn) => { for (const o of [-P, 0, P]) if (x + o + r > 0 && x + o - r < P) fn(x + o); };
  c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= P; x += 3) c.lineTo(x, f(x)); c.lineTo(P, H); c.closePath(); const g = lg(c, 0, 8, 0, H, [[0, css(mixc(TURF(0.74), HAZE, k))], [0.35, css(mixc(TURF(0.52), HAZE, k))], [1, css(mixc(TURF(0.28), HAZE, k))]]); c.fillStyle = g; c.fill();
  c.save(); c.clip(); for (let i = 0; i < 70; i++) { const x = R() * P, y = 14 + R() * 26, r = 14 + R() * 40; both(x, r, (X) => glow(c, X, y, r, 2 + R() * 4, R() > 0.5 ? '#D6CE86' : '#5A5672', 0.3)); } c.restore();
  for (let i = 0; i < 34; i++) { const x = R() * P, y = 21 + R() * 15, w = 16 + R() * 22, s = R(); both(x, w, (X) => { c.fillStyle = css(mixc(STONE(0.3), HAZE, k), 0.55); oval(c, X + 1, y + 1.4, w * 0.5, 3.4); c.fillStyle = lg(c, X - w / 2, y - 3, X + w / 2, y + 3, [[0, css(mixc(STONE(0.84), HAZE, k))], [1, css(mixc(STONE(0.52), HAZE, k))]]); oval(c, X, y, w * 0.5, 2.6 + s); }); }
  const T = Array.from({ length: 260 }, (_, i) => [(i + R()) * P / 260, R(), 4 + R() * 6]).sort((a, b) => a[1] - b[1]); for (const [x, v, h] of T) both(x, 12, (X) => tussock(c, X, f(x) + 2 + v * 24, h * (0.8 + v * 0.4), rng(Math.round(x * 7) + 1), { n: 12, k: k - v * 0.08, mist: HAZE, tone: TURF, lit: 0.02 }));
  return c.canvas;
}

// ── ซากโบราณ ──
/** ซุ้มโค้งก่อหิน: ศูนย์กลาง (x, y) รัศมีใน r หนา w ช่วงมุม a0→a1 (0 = ขวา, π = ซ้าย) */
export function voussoirs(c, x, y, r, w, a0, a1, n, seed, o) { const R = rng(seed); for (let i = 0; i < n; i++) { const g = 0.012, p = mix(a0, a1, i / n) + g, e = mix(a0, a1, (i + 1) / n) - g, j = (R() - 0.5) * 3, at = (a, d) => [x + Math.cos(a) * d, y - Math.sin(a) * d]; slab(c, [at(e, r + w + j), at((p + e) / 2, r + w + j + 1), at(p, r + w + j), at(p, r), at((p + e) / 2, r - 0.6), at(e, r)].reverse().reverse(), seed + i, { r: 3.4, crack: 0.3, lit: 0.1 * Math.sin((p + e) / 2) - 0.06 * Math.cos((p + e) / 2) * -1, ...o }); } }
const column = (c, x, y, w, rows, seed, o = {}) => { let Y = y; const R = rng(seed); rows.forEach((h, i) => { const j = (R() - 0.5) * 2.4, s = w * (o.taper ? 1 - 0.05 * i : 1); slab(c, box(x - s / 2 + j, Y - h, x + s / 2 + j, Y + 1), seed + i, { crack: 0.35, ...o }); Y -= h; }); return Y; };
const cap = (c, x, y, w, h, seed, o = {}) => slab(c, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2 - 3, y], [x - w / 2 + 3, y]], seed, o);
const vine = (c, path, len, w, seed, k = 0.1, size = 11) => toned(c, (t) => creeper(t, path, len, w, { seed, k: 0, size, gap: 14, lit: -0.04 }), 0.9, k);
export const hangs = (c, x, y, len, seed, bend = 5, k = 0.12, size = 10) => vine(c, (t) => [x + bend * Math.sin(t * 3.6 + seed), y + len * t], len, 2.6, seed, k, size);
const ruinArt = {
  arch(c) {
    const o = { k: 0.13 }; shrubs(c, [[-110, 0, 90, 52, 1], [104, 0, 100, 48, 2], [10, 0, 80, 30, 3]], 0.24); column(c, -66, 0, 40, [34, 30, 28], 11, o); column(c, 62, 0, 40, [32, 30, 30], 15, o); cap(c, -66, -90, 52, 11, 19, o); cap(c, 62, -90, 52, 11, 20, o); voussoirs(c, -2, -100, 45, 34, Math.PI * 0.995, 0.005, 9, 21, o);
    slab(c, box(-22, -192, 20, -176, 3), 33, { ...o, lit: 0.06 }); drape(c, (x) => -100 - Math.sqrt(Math.max(0, 80 * 80 - (x + 2) * (x + 2))), 22, 74, 26, 41, { k: 0.08 }); drape(c, (x) => -100 - Math.sqrt(Math.max(0, 80 * 80 - (x + 2) * (x + 2))), -72, -38, 22, 42, { k: 0.08 }); drape(c, () => -101, -92, -56, 15, 43, { k: 0.08 });
    hangs(c, -46, -130, 66, 5); hangs(c, 30, -128, 40, 6, 4); hangs(c, 74, -124, 74, 7, -5); hangs(c, -88, -96, 56, 8, 4);
    slab(c, box(-118, -22, -82, 2, 3), 51, o); slab(c, box(74, -18, 122, 2, 5), 52, o); boulder(c, 108, 3, 40, 22, 53, { k: 0.08 }); cluster(c, -122, 2, 0.8, { k: 0.04 }); shoots(c, 126, 2, 46, 54, { k: 0.12, n: 6 }); shrubs(c, [[-92, 2, 46, 18, 55, 0.04], [30, 3, 60, 13, 56, 0.03]], 0.08); edge(c, -142, 142, 4, 30, 10, 57, 0.04, 0.1); hibiscus(c, 90, -16, 9, 4, 0.05);
  },
  tablet(c) {
    const o = { k: 0.1 }; shrubs(c, [[-62, 0, 70, 40, 11], [66, 0, 60, 34, 12]], 0.22); slab(c, box(-62, -16, 60, 2, 4), 61, o);
    const pts = [[-50, -14]]; for (let i = 0; i <= 14; i++) { const a = Math.PI - Math.PI * i / 14; pts.push([Math.cos(a) * 50 - 0, -72 - Math.sin(a) * 44]); } pts.push([50, -14]); slab(c, pts, 62, { ...o, r: 4, lit: 0.05, crack: 1 });
    c.save(); c.translate(0, -8); c.scale(0.76, 0.76); c.translate(0, -6); c.beginPath(); pts.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fillStyle = css(rgb('#5E4263'), 0.2); c.fill(); c.strokeStyle = css(rgb('#4A3150'), 0.55); c.lineWidth = 2.4; c.stroke(); c.translate(1.6, 1.8); c.strokeStyle = css(rgb('#FBE6DC'), 0.6); c.lineWidth = 1.6; c.stroke(); c.restore();
    carve(c, 0, -66, 25, { k: 0.03 }); swirl(c, -4, -31, 9, -1); swirl(c, 4, -31, 9, 1); drape(c, (x) => -72 - Math.sqrt(Math.max(0, 1 - (x / 51) ** 2)) * 45, -50, 10, 24, 63, { k: 0.06 }); drape(c, (x) => -72 - Math.sqrt(Math.max(0, 1 - (x / 51) ** 2)) * 45, 24, 50, 16, 64, { k: 0.06 });
    boulder(c, -66, 3, 38, 24, 65, { k: 0.08 }); cluster(c, 78, 2, 0.62, { k: 0.04 }); shoots(c, -82, 2, 38, 66, { k: 0.12, n: 6 }); edge(c, -90, 90, 4, 20, 10, 67, 0.04, 0.1); hibiscus(c, 52, -9, 8, 5, 0.05);
  },
  gate(c) {   // ซุ้มพังครึ่งหนึ่ง + เสาหลักสลักกล้วย
    const o = { k: 0.12 }; shrubs(c, [[-104, 0, 80, 40, 21], [100, 0, 80, 44, 22]], 0.24); voussoirs(c, -8, -8, 56, 30, Math.PI * 0.99, Math.PI * 0.36, 7, 71, o); drape(c, (x) => -8 - Math.sqrt(Math.max(0, 87 * 87 - (x + 8) * (x + 8))), -62, 4, 22, 72, { k: 0.07 }); hangs(c, 6, -66, 46, 9, 4); hangs(c, -52, -68, 40, 10, -4);
    slab(c, box(24, -18, 104, 2, 3), 73, o); slab(c, box(32, -108, 96, -17, 3), 74, { ...o, lit: 0.05, crack: 1 }); cap(c, 64, -106, 82, 17, 75, { ...o, lit: 0.06 }); slab(c, box(36, -134, 92, -122, 5), 76, o); carve(c, 64, -68, 21, { k: 0.03 }); swirl(c, 61, -34, 8, -1); swirl(c, 67, -34, 8, 1); drape(c, () => -123, 26, 70, 22, 77, { k: 0.07 }); drape(c, () => -133, 60, 90, 13, 78, { k: 0.07 });
    vine(c, (t) => [100 - 6 * Math.sin(t * 5), -118 + 104 * t], 104, 3, 12, 0.1, 12); boulder(c, -106, 3, 46, 26, 79, { k: 0.08 }); cluster(c, 116, 2, 0.72, { k: 0.04 }); slab(c, box(-40, -12, -4, 3, 4), 80, o); shoots(c, -124, 2, 44, 81, { k: 0.12, n: 6 }); edge(c, -132, 132, 4, 28, 10, 82, 0.04, 0.1); hibiscus(c, -78, -12, 9, 6, 0.05);
  },
  pillars(c) {
    const o = { k: 0.13 }; shrubs(c, [[-84, 0, 80, 36, 31], [84, 0, 90, 40, 32], [0, 0, 70, 30, 33]], 0.24); const a = column(c, -62, -12, 34, [36, 34, 36, 30], 91, { ...o, r: 7 }); cap(c, -62, a + 1, 48, 13, 96, { ...o, lit: 0.06 }); slab(c, box(-88, -14, -36, 2, 3), 97, o); const b = column(c, 56, -12, 34, [36, 32], 101, { ...o, r: 7 }); slab(c, [[39, b - 14], [52, b - 22], [70, b - 8], [73, b + 2], [39, b + 2]], 105, { ...o, crack: 1 }); slab(c, box(30, -14, 82, 2, 3), 106, o);
    drape(c, () => a - 12, -84, -46, 20, 107, { k: 0.07 }); drape(c, (x) => b - 14 - (x < 52 ? (x - 39) * 0.6 : 8 - (x - 52) * 0.8), 40, 70, 16, 108, { k: 0.07 }); vine(c, (t) => [-62 + 21 * Math.sin(t * 9 + 1), a + 8 + (-18 - a) * t], 150, 3, 13, 0.1, 12); hangs(c, -42, a, 54, 14, 4);
    slab(c, [[96, -26], [118, -20], [116, 2], [90, 2]], 109, o); boulder(c, 16, 3, 40, 22, 110, { k: 0.08 }); cluster(c, -8, 2, 0.74, { k: 0.04 }); shoots(c, 106, 2, 38, 111, { k: 0.12, n: 6 }); edge(c, -120, 120, 4, 26, 10, 112, 0.04, 0.1); hibiscus(c, 34, -10, 8, 7, 0.05);
  },
  stairs(c) {
    const o = { k: 0.12 }; shrubs(c, [[88, 0, 60, 40, 41]], 0.22); c.fillStyle = css(mixc(STONE(0.16), HAZE, 0.14)); c.beginPath(); c.moveTo(-98, 2); for (const [X, Y] of [[-98, -16], [-70, -18], [-70, -38], [-40, -40], [-40, -62], [-10, -64], [-10, -88], [88, -88], [88, 2]]) c.lineTo(X, Y); c.fill(); for (const [x0, x1, y0, y1, s] of [[-14, 92, -92, -62, 121], [-44, 92, -66, -38, 124], [-74, 92, -42, -16, 127], [-102, 92, -20, 3, 131]]) { const n = Math.max(1, Math.round((x1 - x0) / 66)); for (let i = n - 1; i >= 0; i--) slab(c, box(mix(x0, x1, i / n), y0, mix(x0, x1, (i + 1) / n), y1, 1.5), s + i, { ...o, lit: 0.03 }); c.fillStyle = css(rgb('#FFF0E2'), 0.24); c.beginPath(); c.roundRect(x0 + 2, y0 + 0.6, x1 - x0 - 4, 3, 1.5); c.fill(); }
    drape(c, () => -92, 30, 92, 18, 135, { k: 0.07 }); drape(c, () => -66, -42, -18, 13, 136, { k: 0.07 }); drape(c, () => -42, -72, -50, 11, 137, { k: 0.07 }); hangs(c, 84, -86, 60, 15, 3); cluster(c, -92, 2, 0.74, { k: 0.04 }); shoots(c, 98, 2, 36, 138, { k: 0.1, n: 6 }); edge(c, -112, 112, 4, 24, 9, 139, 0.04, 0.1); hibiscus(c, -58, -46, 7, 8, 0.05);
  },
  stump(c) { const o = { k: 0.1 }; shrubs(c, [[-46, 0, 50, 28, 51], [46, 0, 50, 26, 52]], 0.22); slab(c, box(-40, -14, 40, 2, 3), 141, o); const a = column(c, 0, -13, 48, [28, 26], 142, { ...o, r: 6, lit: 0.03 }); cap(c, 0, a + 1, 62, 13, 146, { ...o, lit: 0.06 }); drape(c, () => a - 11, -29, 24, 24, 147, { k: 0.06 }); carve(c, 0, -34, 13, { k: 0.03 }); boulder(c, 52, 3, 34, 19, 148, { k: 0.08 }); shoots(c, -52, 2, 32, 149, { k: 0.1, n: 6 }); edge(c, -70, 70, 4, 16, 9, 150, 0.04, 0.1); },
  idol(c) {   // รูปสลักหัวแมวเก่าบนฐาน — ผู้เฝ้าหุบเขาก่อนต้องคำสาป
    const o = { k: 0.12 }; shrubs(c, [[-58, 0, 60, 40, 61], [58, 0, 60, 38, 62]], 0.24); slab(c, box(-52, -18, 52, 2, 3), 151, o); slab(c, box(-40, -44, 40, -17, 3), 152, { ...o, lit: 0.03 }); swirl(c, -6, -31, 8, -1); swirl(c, 6, -31, 8, 1);
    const P = [[-38, -44], [-44, -84], [-40, -118], [-37, -146], [-18, -130], [18, -130], [37, -146], [40, -118], [44, -84], [38, -44]]; slab(c, P, 153, { ...o, r: 9, lit: 0.06, crack: 1 });
    const z = (h, a = 1) => css(mixc(rgb(h), HAZE, 0.04), a); for (const g of [-1, 1]) { c.fillStyle = z('#6A4668', 0.6); c.beginPath(); c.moveTo(g * 34, -136); c.lineTo(g * 23, -124); c.lineTo(g * 36, -118); c.closePath(); c.fill(); c.strokeStyle = z('#4A3150', 0.75); c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(g * 17, -92, 7.5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); c.strokeStyle = z('#FBE6DC', 0.6); c.lineWidth = 1.4; c.beginPath(); c.arc(g * 17, -90, 7.5, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); c.strokeStyle = z('#4A3150', 0.45); c.lineWidth = 1.6; for (const v of [-4, 3]) { c.beginPath(); c.moveTo(g * 27, -76 + v); c.lineTo(g * 39, -78 + v * 1.7); c.stroke(); } }
    c.fillStyle = z('#4A3150', 0.75); c.beginPath(); c.moveTo(-4, -81); c.lineTo(4, -81); c.lineTo(0, -76.6); c.closePath(); c.fill(); c.strokeStyle = z('#4A3150', 0.7); c.lineWidth = 2; for (const g of [-1, 1]) { c.beginPath(); c.moveTo(0, -76); c.quadraticCurveTo(g * 2, -70, g * 8, -72); c.stroke(); }
    carve(c, -4, -110, 10, { k: 0.02, glowing: 0.4 }); drape(c, () => -130, 2, 22, 17, 154, { k: 0.06 }); drape(c, () => -43, 14, 40, 14, 155, { k: 0.06 }); hangs(c, 40, -112, 58, 16, 3); cluster(c, -64, 2, 0.62, { k: 0.04 }); cluster(c, 66, 2, 0.5, { k: 0.04 }); edge(c, -84, 84, 4, 20, 9, 156, 0.04, 0.1); hibiscus(c, 46, -16, 8, 9, 0.05);
  },
};
export const paintRuins = () => board(RUINS, ruinArt);

// ── ต้นกล้วยลำต้นบิด ──
const BARK = ramp([[0, '#432338'], [0.22, '#6C3A44'], [0.46, '#9C5B4C'], [0.7, '#CB8A62'], [0.88, '#EDBE88'], [1, '#FFE7B8']]);
/** ลำต้นอ้วนบิดเป็นเกลียว โคนบานเป็นราก · mid(v), half(v) */
function trunk(c, mid, half, h, y, seed) {
  const N = Math.round(h * 1.7), U = 84;
  for (let i = 0; i < N; i++) for (let j = 0; j < U; j++) {
    const v = i / N, v1 = (i + 1.5) / N, u = j / U * 2 - 1, u1 = (j + 1.35) / U * 2 - 1, um = (j + 0.5) / U * 2 - 1, A = mid(v), B = mid(v1), a = half(v), b = half(v1), th = Math.asin(clamp(um, -0.999, 0.999));
    const tw = th * 2.2 + v * 5.2 + 0.5 * Math.sin(v * 7 + seed), groove = Math.pow(Math.abs(Math.sin(tw * 1.25)), 0.7), fib = noise(tw * 7, v * 5 + seed) - 0.5; let l = 0.55 - 0.34 * Math.pow(clamp((um + 0.4) / 1.4), 1.3) - 0.26 * smooth(-0.6, -1, um) + 0.24 * (groove - 0.72) + fib * 0.24 + 0.1 * (noise(tw * 21, v * 9) - 0.5);
    l -= 0.26 * smooth(0.84, 1, v) + 0.18 * smooth(0.12, 0, v);
    c.fillStyle = css(mixc(BARK(clamp(l)), rgb('#7C5A96'), 0.22 * smooth(0.35, 1, um))); c.beginPath(); c.moveTo(A + u * a, y - h * v); c.lineTo(A + u1 * a, y - h * v); c.lineTo(B + u1 * b, y - h * v1); c.lineTo(B + u * b, y - h * v1); c.closePath(); c.fill();
  }
}
const treeSpec = [
  { h: 196, bend: [[0, 0], [0.3, -26], [0.62, 10], [1, 34]], w: 74, top: 21, L: 154, side: 1, seed: 1 },
  { h: 178, bend: [[0, 0], [0.32, 24], [0.66, -4], [1, -32]], w: 68, top: 20, L: 148, side: -1, seed: 2 },
  { h: 158, bend: [[0, 0], [0.34, -20], [0.68, 6], [1, 26]], w: 62, top: 19, L: 138, side: 1, seed: 5 },
];
function cursedTree(c, x, y, T) {
  const { h, bend, w, top, L, side, seed } = T, R = rng(seed * 7 + 1), S = (v) => { let i = 0; while (i < bend.length - 2 && v > bend[i + 1][0]) i++; const [a, p] = bend[i], [b, q] = bend[i + 1], P0 = bend[Math.max(0, i - 1)], P3 = bend[Math.min(bend.length - 1, i + 2)], t = (v - a) / (b - a), m0 = (q - P0[1]) / (b - P0[0] || 1) * (b - a), m1 = (P3[1] - p) / (P3[0] - a || 1) * (b - a); return (2 * t ** 3 - 3 * t * t + 1) * p + (t ** 3 - 2 * t * t + t) * m0 + (-2 * t ** 3 + 3 * t * t) * q + (t ** 3 - t * t) * m1; };
  const mid = (v) => x + S(clamp(v)), half = (v) => mix(w * 0.4, top, Math.pow(clamp(v), 0.62)) + w * 0.34 * Math.pow(1 - clamp(v), 7) + 2 * Math.sin(v * 17 + seed), tx = mid(1), ty = y - h;
  const draw = ([el, sd, len, drop, back = 0, lit = 0], i) => leaf(c, tx + sd * 5, ty + 6, { el: el + (R() - 0.5) * 8, side: sd, L: L * len * (0.95 + R() * 0.1), drop: drop + (R() - 0.5) * 0.2, w: L * 0.184 * (0.94 + R() * 0.12), seed: seed * 31 + i, back, tear: 0.8, mist: HAZE, pal: CURSED, lit, fine: 1.2 });
  [[84, side, 0.9, 1.1, 1, 0.04], [78, -side, 0.86, 1.4, 1, 0], [66, side, 1.02, 2, 1, 0.02], [36, -side, 1, 2.2, 1, -0.06]].forEach(draw);
  for (const g of [-1, 1]) for (const [d, l] of [[0.52, 34], [0.2, 24]]) { const a = x + g * w * d, e = x + g * (w * 0.66 + l); c.beginPath(); c.moveTo(a - 12, y - 24); c.quadraticCurveTo(a + g * 16, y - 9, e, y + 2); c.quadraticCurveTo(a, y + 6, a - 14, y + 4); c.closePath(); c.fillStyle = lg(c, a, y - 24, e, y + 4, [[0, css(BARK(0.5))], [1, css(BARK(g < 0 ? 0.4 : 0.22))]]); c.fill(); }   // รากแผ่
  trunk(c, mid, half, h, y, seed);
  const clip = (f, m = 0.8) => { c.save(); c.beginPath(); for (let j = 0; j <= 30; j++) c.lineTo(mid(j / 30) - half(j / 30) - m, y - h * j / 30); for (let j = 30; j >= 0; j--) c.lineTo(mid(j / 30) + half(j / 30) + m, y - h * j / 30); c.closePath(); c.clip(); f(); c.restore(); };
  // เถาพันต้น: เฉพาะช่วงที่พาดด้านหน้า
  [[0.09, 0.4, 1], [0.42, 0.76, -1]].forEach(([a, b, g], n) => { const path = (t) => { const v = mix(a, b, t), u = -g * Math.cos(Math.PI * t) * 1.02; return [mid(v) + u * half(v), y - h * v]; }; clip(() => { c.globalAlpha = 0.4; c.strokeStyle = '#2B1530'; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 30; i++) { const [X, Y] = path(i / 30); c.lineTo(X + 2, Y + 5); } c.stroke(); c.globalAlpha = 1; }); clip(() => vine(c, path, 92, 5.4, seed * 5 + n, 0, 16), 6); });
  clip(() => glow(c, tx, ty + 18, 34, 24, '#2A1636', 0.6));
  hand(c, tx + side * 15, ty + 20, 0.98, side, seed);
  [[52, side, 1.1, 2.5, 0, 0.03], [44, -side, 1.12, 2.35, 0, 0], [70, -side, 0.92, 2, 0, 0.06], [26, side, 0.92, 2, 0, -0.03], [18, -side, 0.9, 1.9, 0, -0.04]].forEach((q, i) => draw(q, i + 10));
  for (let i = 0; i < 5; i++) glow(c, tx + (i - 2) * 4, ty + 5, 9, 9, i % 2 ? '#D9CF82' : '#6E7F52', 0.55);
  // โคน: พุ่ม หญ้า ชบา
  shrubs(c, [[x - w * 0.62, y + 2, 54, 24, seed + 3], [x + w * 0.66, y + 2, 50, 22, seed + 4]], 0.02); shoots(c, x - side * w * 0.86, y + 2, 46, seed + 8, { n: 6 }); boulder(c, x + side * w * 0.72, y + 3, 34, 19, seed + 9); hibiscus(c, x - side * w * 0.5, y - 14, 11, seed); hibiscus(c, x - side * w * 0.76, y - 5, 8, seed + 2); edge(c, x - w * 1.1, x + w * 1.1, y + 3, 20, 13, seed + 12, 0.05);
}
export function paintTrees() {
  const S = TREES, c = sheet(S.w * S.list.length, S.h, S.Q);
  treeSpec.forEach((T, i) => { const s = sheet(S.w, S.h, S.Q); cursedTree(s, S.w / 2, S.base, T); c.drawImage(s.canvas, i * S.w, 0, S.w, S.h); s.canvas.width = 0; }); return c.canvas;
}

// ── พุ่มริมทาง ──
const brushArt = {
  bloom(c) { shoots(c, -30, 1, 66, 201); shoots(c, 44, 1, 50, 202, { n: 6 }); shrubs(c, [[-66, 2, 56, 28, 203], [12, 2, 60, 26, 204], [78, 2, 44, 20, 205]], 0); hibiscus(c, -52, -20, 13, 1); hibiscus(c, 6, -17, 11, 2); hibiscus(c, 66, -13, 9, 3); edge(c, -92, 92, 3, 24, 13, 206, 0.05); },
  gems(c) { shoots(c, -50, 1, 46, 211, { n: 6 }); shoots(c, 52, 1, 40, 212, { n: 6 }); boulder(c, -8, 2, 74, 24, 213); cluster(c, -6, -8, 1.25); boulder(c, 34, 3, 40, 21, 214); boulder(c, -44, 3, 34, 17, 215, { moss: 0 }); shrubs(c, [[62, 2, 34, 16, 216]], 0); hibiscus(c, -62, -9, 8.6, 4); edge(c, -74, 74, 3, 20, 11, 217, 0.05); },
  fern(c) { toned(c, (t) => fern(t, -4, 1, 74, 130, 221)); shoots(c, 54, 1, 38, 222, { n: 6 }); shrubs(c, [[-56, 2, 44, 20, 223], [22, 2, 40, 15, 224]], 0); hibiscus(c, -36, -10, 9, 5); edge(c, -82, 82, 3, 20, 12, 225, 0.05); },
  stones(c) { boulder(c, -30, 2, 84, 44, 231); boulder(c, 34, 3, 54, 28, 232); boulder(c, -78, 3, 30, 15, 233, { moss: 0 }); shoots(c, 76, 1, 34, 234, { n: 6 }); shrubs(c, [[4, 3, 40, 14, 235]], 0); hibiscus(c, 58, -9, 9, 6); edge(c, -88, 88, 3, 20, 11, 236, 0.05); },
  gem(c) { boulder(c, 0, 2, 46, 14, 241, { moss: 0 }); cluster(c, 2, -4, 0.8); shrubs(c, [[-28, 2, 34, 16, 242], [32, 2, 30, 14, 243]], 0); edge(c, -44, 44, 3, 13, 10, 244, 0.05); },
  leaf0(c) { shoots(c, 0, 2, 36, 251, { n: 7, lit: 0.05 }); edge(c, -40, 40, 3, 10, 9, 252, 0.06); }, leaf1(c) { shoots(c, 0, 2, 27, 253, { n: 6, lit: 0.06 }); edge(c, -32, 32, 3, 9, 8, 254, 0.06); },
  rose(c) { shrubs(c, [[-18, 2, 50, 28, 261], [24, 2, 44, 22, 262]], 0); hibiscus(c, -26, -20, 11, 7); hibiscus(c, 2, -14, 9, 8); hibiscus(c, 28, -12, 8, 9); edge(c, -46, 46, 3, 13, 10, 263, 0.05); },
};
export const paintBrush = () => board(BRUSH, brushArt);

// ── ประตูอาณาจักร ──
export function paintGate() {
  const { Q: q, w: W, h: H, low, door: { y: dy, r: dr } } = GATE, c = sheet(W, H, q), o = { k: 0.06 }; c.translate(W / 2, H - low);
  shrubs(c, [[-150, 0, 100, 60, 1], [150, 0, 100, 58, 2]], 0.18);
  for (const g of [-1, 1]) { column(c, g * 150, 0, 44, [34, 32, 30], 300 + g * 9, o); cap(c, g * 150, -94, 58, 14, 310 + g, { ...o, lit: 0.05 }); crystal(c, g * 150 - 3, -106, 24, 52, 0, { tone: VIOLET }); crystal(c, g * 150 - 14, -106, 12, 26, -0.3, { tone: VIOLET }); crystal(c, g * 150 + 10, -106, 12, 28, 0.3, { tone: VIOLET }); drape(c, () => -107, g * 150 - 26, g * 150 + 6, 20, 312 + g, { k: 0.05 }); }
  for (const g of [-1, 1]) { column(c, g * 90, 0, 58, [30, 34, 32, 32, 30], 320 + g * 20, { ...o, lit: 0.03 }); cap(c, g * 90, -157, 76, 16, 330 + g, { ...o, lit: 0.08 }); }
  const hole = (r) => { c.beginPath(); c.moveTo(-r, 3); c.lineTo(-r, dy); c.arc(0, dy, r, Math.PI, 0); c.lineTo(r, 3); c.closePath(); };
  hole(dr + 8); c.fillStyle = lg(c, 0, dy - dr, 0, 0, [[0, '#6A478E'], [1, '#3F2A64']]); c.fill();
  voussoirs(c, 0, -118, 60, 40, Math.PI * 0.985, Math.PI * 0.015, 11, 340, { ...o, lit: 0.06 }); slab(c, [[-40, -236], [40, -236], [54, -172], [-54, -172]], 352, { ...o, r: 8, lit: 0.1 }); carve(c, 0, -203, 25, { glowing: 0.5 });
  for (const g of [-1, 1]) { c.save(); c.translate(g * 86, -172); c.scale(g, 1); c.beginPath(); c.moveTo(-22, 2); c.bezierCurveTo(30, 4, 44, -52, 14, -100); c.bezierCurveTo(18, -54, 0, -28, -30, -22); c.closePath(); c.fillStyle = lg(c, -20, -90, 30, 0, [[0, '#FFE9A0'], [0.4, '#F4B84C'], [1, '#A8623A']]); c.fill(); c.save(); c.clip(); for (const [a, b, r] of [[12, -36, 5], [20, -58, 4], [6, -18, 4], [18, -78, 3]]) { c.fillStyle = 'rgba(134,70,40,.5)'; oval(c, a, b, r, r * 0.8); } c.strokeStyle = 'rgba(255,250,214,.7)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-18, -20); c.bezierCurveTo(6, -30, 20, -56, 15, -92); c.stroke(); c.restore(); c.restore(); }   // เขากล้วยสองข้าง
  drape(c, (x) => -118 - Math.sqrt(Math.max(0, 101 * 101 - x * x)), -96, -52, 26, 353, { k: 0.04 }); drape(c, (x) => -118 - Math.sqrt(Math.max(0, 101 * 101 - x * x)), 58, 94, 24, 354, { k: 0.04 }); drape(c, () => -235, -38, -4, 16, 355, { k: 0.04 }); hangs(c, -62, -150, 70, 21, 4, 0.06, 13); hangs(c, 64, -154, 60, 22, -4, 0.06, 13); vine(c, (t) => [-104 + 10 * Math.sin(t * 7), -140 + 130 * t], 130, 3.6, 23, 0.06, 14);
  boulder(c, -128, 3, 56, 32, 361); boulder(c, 128, 3, 60, 30, 362); cluster(c, -182, 2, 0.9); cluster(c, 180, 2, 0.9); shoots(c, -160, 2, 44, 363, { n: 6 }); shoots(c, 158, 2, 46, 364, { n: 6 }); hibiscus(c, -108, -12, 10, 11); hibiscus(c, 104, -10, 9, 12); edge(c, -200, -62, 4, 16, 11, 365, 0.05); edge(c, 62, 200, 4, 16, 11, 366, 0.05);
  // ช่องประตูเว้นโปร่งไว้ แสงข้างในวาดสดใน valley.js
  c.globalCompositeOperation = 'destination-out'; hole(dr); c.fill(); c.globalCompositeOperation = 'source-over'; return c.canvas;
}
