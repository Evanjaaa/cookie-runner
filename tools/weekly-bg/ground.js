// tools/weekly-bg/ground.js
// ─────────────────────────────────────────────────────────────
// พื้นที่วิ่งของโหมดผจญภัยด่าน 1–5 (ผู้ใช้ 1–2 ม.ค. 2027: สวยขึ้น เด่นกว่าฉากหลัง และหญ้ากับดินออกแนวสมจริงนิดหน่อย ไม่การ์ตูนจ๋า)
//   อบเป็นภาพ: node tools/bake-weekly-bg.mjs ground [banana|jungle|river|valley|night|dawn]  → src/render/ground/*.webp
//
// ── แนวภาพ (ห้ามกลับไปเป็นแบบการ์ตูน) ──
//   ไม่มีเส้นขอบเข้ม · หญ้าเป็นใบเรียวซ้อนกันหลายชั้น · ดิน หิน ราก อิฐ ปั้นเป็น "ความสูง" แล้วส่องไฟจากซ้ายบนทีเดียว (relief → light) เนื้อจึงเป็นชุดเดียวกัน
// ── วิธีทำให้พื้นเด่นกว่าฉาก ──
//   ใบหญ้าแถวหลังสีเข้มเป็นขอบธรรมชาติ → ปลายหญ้าแถวหน้าสว่างสุดในจอ → เงาเข้มใต้พงหญ้า → เนื้อดินอิ่มสี
// ── พิกัด ── y 0 = เส้นที่น้องเหยียบ · ติดลบ = ยอดหญ้าที่โผล่เหนือเส้น · 100 = ขอบล่างจอปกติ · เลยไปถึง 240 = ส่วนที่ iPad เห็นเพิ่ม
//   แผ่นยาว P ต่อซ้ำได้: ลายสุ่มทุกตัวครบรอบที่ P และของทุกชิ้นวาดผ่าน at() / each() จึงข้ามรอยต่อได้เอง
// ─────────────────────────────────────────────────────────────
import { P, UP, LOW, DEEP, CAP, RIM, TUFT } from '../../src/render/weekly-ground.js';
import { BANK, bankEdge } from '../../src/render/river-art.js';
import { MOUND, bloom } from '../../src/render/grass-mound.js';

const TAU = Math.PI * 2, { floor, round, min, max, sin, cos, abs, hypot, sqrt } = Math;
const hash = (n) => { const s = sin(n * 12.9898 + 4.1414) * 43758.5453; return s - floor(s); };
const dice = (seed) => { let i = seed * 101; return (a = 0, b = 1) => a + (b - a) * hash(++i * 1.7); };
const mix = (a, b, k) => a + (b - a) * k, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)), rgb = (a) => `rgb(${a.map((v) => round(clamp(v, 0, 255))).join()})`, mixc = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const grad = (c, y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((v, i) => (Array.isArray(v) ? g.addColorStop(v[0], v[1]) : g.addColorStop(i / (cols.length - 1), v))); return g; };
/** วาดของที่ x กว้างข้างละ r ให้ครบทั้งสองฝั่งของรอยต่อ */
const at = (c, x, r, fn) => { for (const o of [0, -P, P]) if (x + o + r > 0 && x + o - r < P) { c.save(); c.translate(x + o, 0); fn(); c.restore(); } };

// ── ลายสุ่มที่ครบรอบพอดีแผ่น ──
const ih = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** ลายนุ่ม 0..1 · cx, cy = ขนาดก้อน */
function vn(x, y, cx, cy, s) {
  const n = max(1, round(P / cx)), fx = x / P * n, fy = y / cy, ix = floor(fx), iy = floor(fy); let u = fx - ix, v = fy - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const a = ((ix % n) + n) % n, b = (a + 1) % n; return mix(mix(ih(a, iy, s), ih(b, iy, s), u), mix(ih(a, iy + 1, s), ih(b, iy + 1, s), u), v);
}
const fbm = (x, y, cx, cy, s, o = 3) => { let v = 0, a = 1, t = 0; for (let i = 0; i < o; i++) { v += a * vn(x, y, cx, cy, s + i * 17); t += a; a *= 0.5; cx /= 2.1; cy /= 2.1; } return v / t; };

// ─────────────────────────────────────────────────────────────
// ผืนความสูง: h = สูงเท่าไร (หน่วย) · r g b = สีเนื้อ · s = เงาในซอก · e = เรืองแสง
// ─────────────────────────────────────────────────────────────
function relief(q, x0, w, y0, tall) { const W = round(w * q), H = round(tall * q), n = W * H; return { q, x0, y0, W, H, h: new Float32Array(n), r: new Float32Array(n), g: new Float32Array(n), b: new Float32Array(n), s: new Float32Array(n).fill(1), e: new Float32Array(n) }; }
const paintPx = (R, k, a) => { R.r[k] = a[0]; R.g[k] = a[1]; R.b[k] = a[2]; };
/** ทุกจุดในกรอบรอบ (x, y) ครบทุกฝั่งรอยต่อ · fn(ช่อง, dx, dy, x จริง, y จริง) */
function each(R, x, y, rx, ry, fn) {
  const { q, W, H } = R, j0 = max(0, floor((y - ry - R.y0) * q)), j1 = min(H - 1, Math.ceil((y + ry - R.y0) * q));
  for (const o of [-P, 0, P]) { const i0 = max(0, floor((x + o - rx - R.x0) * q)), i1 = min(W - 1, Math.ceil((x + o + rx - R.x0) * q)); for (let j = j0; j <= j1; j++) { const py = (j + 0.5) / q + R.y0; for (let i = i0; i <= i1; i++) { const px = (i + 0.5) / q + R.x0; fn(j * W + i, px - x - o, py - y, px, py); } } }
}

/** เนื้อดิน: ปื้นใหญ่ → ก้อนดินขอบนุ่ม → เม็ดละเอียดจาง ๆ (อย่าใส่เม็ดถี่ ๆ จะดูเป็นภาพถ่าย) · strata = ชั้นดินแนวนอน (ริมน้ำ) */
function soil(R, T) {
  const cols = T.soil.map(hex), dark = hex(T.humus), { q, W, H } = R, S = T.seed, st = T.strata || 0, last = cols.length - 1, ch = [R.r, R.g, R.b];
  for (let j = 0; j < H; j++) { const y = (j + 0.5) / q + R.y0; for (let i = 0; i < W; i++) {
    const x = (i + 0.5) / q + R.x0, k = j * W + i, wx = x + 10 * (fbm(x, y, 40, 30, S + 20, 2) - 0.5), wy = y + 8 * (fbm(x, y, 44, 30, S + 30, 2) - 0.5), big = fbm(x, y, 170, 52, S, 2), mid = fbm(wx, wy, 46, 20, S + 40, 3), lump = fbm(wx, wy, 23, 13, S + 60, 2), clod = smooth(0.53, 0.74, lump), fine = vn(x, y, 2.6, 2.2, S + 80);
    let t = 0.48 + (big - 0.5) * 0.7 + (mid - 0.5) * 0.72 + clod * 0.16 + (fine - 0.5) * 0.06, hh = mid * 7.5 + clod * 2 + fine * 0.16;
    if (st) { const v = y + 18 * (fbm(x, 3, 210, 50, S + 90, 2) - 0.5) + 3 * (mid - 0.5), a = vn(0, v, P, 13, S + 95), b = vn(0, v, P, 4.4, S + 96); t = mix(t, 0.5 + (a - 0.5) * 1.15 + (b - 0.5) * 0.3 + (mid - 0.5) * 0.24 + (fine - 0.5) * 0.07, st); hh = mix(hh, a * 5 + b * 1.1 + mid * 3 + fine * 0.2, st); }
    const top = 1 - smooth(18, 46 + 18 * (big - 0.5), y + (mid - 0.5) * 18); const u = clamp(t) * last, c0 = min(last - 1, floor(u)), f = u - c0, A = cols[c0], B = cols[c0 + 1], D = top * 0.55; for (let z = 0; z < 3; z++) ch[z][k] = mix(mix(A[z], B[z], f), dark[z], D); R.h[k] = hh;
  } }
}
/** หินฝังดิน: ทรงบิดไม่เท่ากันทุกก้อน ผิวมีลาย ขอบล่างจมดิน · moss = มอสเกาะด้านบน */
function stone(R, { x, y, rx, ry, rot = 0, seed, col, lift = 1, moss = 0 }) {
  const A = hash(seed) * TAU, B = hash(seed + 1) * TAU, C = hash(seed + 2) * TAU, ca = cos(rot), sa = sin(rot), lo = mixc(col, [110, 72, 66], 0.24), hi = mixc(col, [255, 248, 232], 0.42), m = max(rx, ry) * 1.7, green = [[74, 138, 44], [166, 216, 78]];
  each(R, x, y, m, m, (k, dx, dy, px, py) => {
    const u = (dx * ca + dy * sa) / rx, v = (dy * ca - dx * sa) / ry, a = Math.atan2(v, u), d = hypot(u, v) / (1 + 0.1 * sin(a * 2 + A) + 0.07 * sin(a * 3 + B) + 0.04 * sin(a * 5 + C)) + (vn(px, py, 5, 5, 300) - 0.5) * 0.09;
    if (d < 1) {
      const n = fbm(px, py, 13, 9, 310 + floor(seed) % 50, 3), f = vn(px, py, 2, 2, 330), dome = (1 - d * d) * 0.7 + (1 - d ** 4) * 0.3; R.h[k] = R.h[k] * 0.3 + dome * min(rx, ry) * 0.8 * lift + n * 1.5 + f * 0.1; R.s[k] = mix(0.9, 1, smooth(0, 0.16, 1 - d)); R.e[k] = 0;
      let c = mixc(lo, hi, clamp(0.5 + (n - 0.5) * 1.3 + (f - 0.5) * 0.16)); if (moss) { const g = smooth(0.1, -0.5, v + (n - 0.5) * 1.5 - moss + 0.5); if (g > 0) { c = mixc(c, mixc(green[0], green[1], clamp(f * 0.7 + n * 0.5)), g * 0.92); R.h[k] += g * (1 + f * 1.3); } } paintPx(R, k, c);
    } else if (d < 1.55) { const g = (1 - (d - 1) / 0.55) ** 2; R.s[k] *= 1 - g * (v > -0.2 ? 0.32 : 0.14); }
  });
}
/** ราก / เถา: pts = จุดผ่าน · w0 → w1 = หนาต้นไปปลาย */
function root(R, pts, w0, w1, col, seed) {
  const line = [], n = pts.length - 1; for (let i = 0; i < n; i++) { const a = pts[max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[min(n, i + 2)]; for (let s = 0; s < 14; s++) { const t = s / 14, f = (k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3); line.push([f(0), f(1)]); } } line.push(pts[n]);
  const best = new Map(), lo = mixc(col, [30, 14, 18], 0.5), hi = mixc(col, [255, 226, 178], 0.34); let run = 0;
  for (let i = 0; i < line.length - 1; i++) {
    const [ax, ay] = line[i], [bx, by] = line[i + 1], vx = bx - ax, vy = by - ay, len = hypot(vx, vy) || 1, w = mix(w0, w1, (i / line.length) ** 0.8) * (0.88 + 0.24 * hash(seed + floor(i / 5)));
    each(R, (ax + bx) / 2, (ay + by) / 2, abs(vx) / 2 + w * 1.8, abs(vy) / 2 + w * 1.8, (k, dx, dy) => { const ox = dx + vx / 2, oy = dy + vy / 2, t = clamp((ox * vx + oy * vy) / (len * len)), ex = ox - t * vx, ey = oy - t * vy, d = hypot(ex, ey) / w; if (d < 1.7 && !(best.get(k)?.[0] <= d)) best.set(k, [d, run + t * len, Math.sign(ex * vy - ey * vx) * d, w, ey > 0]); });
    run += len;
  }
  for (const [k, [d, l, side, w, low]] of best) {
    if (d < 1) { const streak = vn(l + seed * 50, side * 7 + 40, 16, 1, 400), n = vn(l + seed * 50, side * 3 + 90, 5, 1.4, 410); R.h[k] = R.h[k] * 0.15 + sqrt(1 - d * d) * w * 1.05 + streak * 1.1 + n * 0.5; R.s[k] = mix(0.7, 1, smooth(0, 0.3, 1 - d)); paintPx(R, k, mixc(lo, hi, clamp(0.16 + streak * 0.62 + n * 0.28))); }
    else R.s[k] *= 1 - (1 - (d - 1) / 0.7) ** 2 * (low ? 0.6 : 0.25);
  }
}
/** แท่งหินเหลี่ยม: ขอบบิ่น มุมมน ผิวลาย · (x, y) = มุมซ้ายบน */
function block(R, x, y, w, h, { seed, col, rad = 2.4, bevel = 2.2, lift = 3.4, chip = 2.4, vary = 0.12, sink = 0 }) {
  const t0 = (hash(seed) - 0.5) * 2 * vary, base = t0 > 0 ? mixc(col, [255, 240, 220], t0) : mixc(col, [30, 18, 34], -t0), lo = mixc(base, [34, 22, 38], 0.34), hi = mixc(base, [255, 244, 228], 0.26), tip = (hash(seed + 3) - 0.5) * 0.05;
  each(R, x + w / 2, y + h / 2, w / 2 + 3, h / 2 + 3, (k, dx, dy, px, py) => {
    const ax = abs(dx) - w / 2 + rad, ay = abs(dy) - h / 2 + rad, n = fbm(px, py, 20, 13, 500 + floor(seed * 3) % 90, 3), f = vn(px, py, 2, 2, 520), sd = hypot(max(ax, 0), max(ay, 0)) + min(max(ax, ay), 0) - rad + max(0, fbm(px, py, 9, 9, 540, 2) - 0.5) * chip * 2 + (f - 0.5) * 0.3;
    if (sd < 0) { const e = clamp(-sd / bevel); R.h[k] = (e * (2 - e)) * lift - sink + n * 2.6 + f * 0.3 + dx * tip; R.s[k] = mix(0.86, 1, smooth(0, 0.7, e)); R.e[k] = 0; paintPx(R, k, mixc(lo, hi, clamp(0.5 + (n - 0.5) * 1.15 + (f - 0.5) * 0.2))); } else if (sd < 2.4) R.s[k] *= 1 - 0.26 * (1 - sd / 2.4);
  });
}
/** สลัก / นูนตามรูปที่วาด: draw(c) วาดสีขาวลงพิกัดโลก · deep > 0 = เซาะลง, < 0 = นูนขึ้น · tint = สีทับเนื้อ · glow = เรืองแสง */
function engrave(R, x, y, r, draw, { deep = 1, tint = null, k: amt = 0.8, glow = 0, blur = 0.35 }) {
  const q = R.q, S = Math.ceil(r * 2 * q), cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'); c.filter = `blur(${blur * q}px)`; c.setTransform(q, 0, 0, q, S / 2, S / 2); c.fillStyle = c.strokeStyle = '#fff'; c.lineCap = c.lineJoin = 'round'; draw(c); const d = c.getImageData(0, 0, S, S).data;
  each(R, x, y, r - 1, r - 1, (k, dx, dy) => { const i = floor((dx + r) * q), j = floor((dy + r) * q), m = d[(j * S + i) * 4 + 3] / 255; if (!m) return; R.h[k] -= m * deep; if (tint) { const a = m * amt; R.r[k] = mix(R.r[k], tint[0], a); R.g[k] = mix(R.g[k], tint[1], a); R.b[k] = mix(R.b[k], tint[2], a); } if (glow) R.e[k] = max(R.e[k], m * glow); else if (deep > 0) R.s[k] *= 1 - 0.34 * m; });
}
/** ส่องไฟจากซ้ายบน: ด้านสว่างอุ่น ด้านเงาเย็น */
function light(R, { warm = [1.06, 1, 0.9], cool = [0.94, 0.86, 0.98], glow = [190, 120, 255], amb = 0.52, hard = 0.58 } = {}) {
  const { q, W, H, h } = R, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'), im = c.createImageData(W, H), o = im.data, L = [-0.46, -0.66, 0.6], ch = [R.r, R.g, R.b], wrapX = W === round(P * q);
  for (let j = 0; j < H; j++) { const up = max(0, j - 1) * W, dn = min(H - 1, j + 1) * W; for (let i = 0; i < W; i++) {
    const k = j * W + i, l = i ? k - 1 : wrapX ? k + W - 1 : k, r = i < W - 1 ? k + 1 : wrapX ? k - W + 1 : k, nx = -(h[r] - h[l]) * q * 0.5 * hard, ny = -(h[dn + i] - h[up + i]) * q * 0.5 * hard, n = 1 / sqrt(nx * nx + ny * ny + 1);
    const f = max(0.56, amb + (1 - amb) * max(0, (nx * L[0] + ny * L[1] + L[2]) * n) / L[2]) * R.s[k], a = f < 1 ? (1 - f) : 0, b = f > 1 ? min(0.55, f - 1) : 0, e = R.e[k];
    for (let z = 0; z < 3; z++) { const v = ch[z][k] * (f > 1 ? 1 + b * 0.9 * warm[z] : f * mix(1, cool[z], a)); o[k * 4 + z] = mix(v, glow[z], clamp(e)); } o[k * 4 + 3] = 255;
  } }
  c.putImageData(im, 0, 0); return cv;
}

// ─────────────────────────────────────────────────────────────
// หญ้า: ใบอวบปลายแหลมแบบเดียวกับพุ่มของเจ้าปลีกล้วย (src/render/mage-bush.js ผู้ใช้ชอบแบบนั้น) ครึ่งใบรับแดด ครึ่งใบในเงา
// ─────────────────────────────────────────────────────────────
const toneOf = (T) => { const G = T.grass.map(hex); return (k, a = 1) => { const v = clamp(k) * (G.length - 1), i = min(G.length - 2, floor(v)); return `rgba(${mixc(G[i], G[i + 1], v - i).map(round).join()},${a})`; }; };
/** ใบเดียว โคน (x, y) ชี้ไปทาง way (0 = ขึ้น) ยาว len กว้าง wide โค้ง bend โดนแสง lit */
function leaf(c, tone, x, y, len, way, wide, bend, lit) {
  const tx = bend * len, ty = -len, mx = bend * len * 0.3; c.save(); c.translate(x, y); c.rotate(way); const g = c.createLinearGradient(-wide * 0.5, 0, tx, ty); g.addColorStop(0, tone(lit - 0.28)); g.addColorStop(0.55, tone(lit)); g.addColorStop(1, tone(lit + 0.2));
  const right = () => c.bezierCurveTo(tx + wide * 0.46, ty + len * 0.16, mx + wide * 1.22, -len * 0.4, wide * 0.16, 0); c.fillStyle = g; c.beginPath(); c.moveTo(-wide * 0.16, 0); c.bezierCurveTo(mx - wide * 1.22, -len * 0.36, tx - wide * 0.5, ty + len * 0.2, tx, ty); right(); c.fill();
  c.fillStyle = tone(lit - 0.22, 0.4); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(mx, -len * 0.55, tx, ty); right(); c.fill();
  c.strokeStyle = tone(lit + 0.28, 0.5); c.lineWidth = max(0.3, wide * 0.1); c.lineCap = 'round'; c.beginPath(); c.moveTo(mx * 0.3, -len * 0.18); c.quadraticCurveTo(mx, -len * 0.55, tx * 0.84, ty * 0.84); c.stroke(); c.restore();
}
/** ความหนาของพงหญ้าตามระยะทาง: เป็นกอ ๆ ไม่เท่ากัน */
const tuft = (x, s) => 0.66 + 0.68 * fbm(x, 7, 70, 40, 700 + s, 2);
/** กอเล็ก: ใบแผ่เป็นพัด นอกก่อนในทีหลัง */
function fan(c, tone, x, y, n, len, open, lit, r, slim = 0.27) { for (let i = 0; i < n; i++) { const k = i / (n - 1 || 1), side = i % 2 ? 1 : -1, a = side * open * (1 - k) + r(-0.14, 0.14), l = len * (0.72 + 0.34 * k) * r(0.88, 1.1); leaf(c, tone, x + a * 2.2, y + (1 - k) * 1.4, l, a, l * r(slim - 0.04, slim + 0.04), side * 0.16 * (1 - k) + r(-0.1, 0.1), lit - 0.16 * (1 - k) - a * 0.05 + r(-0.06, 0.06)); } }
/** พงหญ้าช่วง x0..x1 · put(x, r, fn) = วิธีวาดข้ามรอยต่อ */
function grass(c, T, x0, x1, put, s, { drop = 1, up = 1 } = {}) {
  const tone = toneOf(T), r = dice(s), L = x1 - x0, every = (gap, fn) => { const n = max(1, round(L / gap)); for (let i = 0; i < n; i++) { const x = x0 + (i + r(0.1, 0.9)) * L / n, t = tuft(x, s), sun = (vn(x, 1, 54, 40, 720 + s) - 0.5) * 0.22; put(x, 32, () => fn(t, sun)); } };
  every(5.2, (t, sun) => fan(c, tone, 0, 7, 4, 15 * t * up, 0.62, 0.24 + sun, r));                                                     // แถวหลังสีเข้ม = ขอบธรรมชาติที่ตัดกับฉาก
  every(3.2, (t, sun) => leaf(c, tone, 0, r(7, 12), r(15, 25) * t * drop, Math.PI + r(-0.6, 0.6), r(4.4, 6.4), r(-0.16, 0.16), r(0.02, 0.2) + sun * 0.5));          // ห้อยหน้าดิน ชั้นเงา
  every(5, () => { const g = c.createRadialGradient(0, 6, 1, 0, 6, 10); g.addColorStop(0, tone(0.3)); g.addColorStop(0.7, tone(0.3)); g.addColorStop(1, tone(0.3, 0)); c.fillStyle = g; c.beginPath(); c.ellipse(0, 7, 10, 7, 0, 0, TAU); c.fill(); });
  every(3.3, (t, sun) => leaf(c, tone, 0, r(5, 10), r(12, 19) * t * drop, Math.PI + r(-0.95, 0.95), r(4, 5.8), r(-0.2, 0.2), r(0.24, 0.42) + sun));
  every(3.6, (t, sun) => { const sd = r() < 0.5 ? -1 : 1; leaf(c, tone, 0, r(3, 8), r(9, 15) * t, sd * r(1.35, 2.4), r(3.4, 5), sd * r(0, 0.24), r(0.42, 0.6) + sun); });
  every(6.4, (t, sun) => fan(c, tone, 0, 6, 6, 12.5 * t * up, 1.15, 0.64 + sun + (T.sun || 0), r));
  every(8.4, (t, sun) => fan(c, tone, 0, 9.5, 6, 11.5 * t * up, 1.3, 0.76 + sun + (T.sun || 0), r));
}
/** เงาของพงหญ้าบนหน้าดิน + รากฝอย */
function under(c, T, x0, x1, put, s) {
  const r = dice(s + 9); c.save(); c.beginPath(); c.rect(x0 - 40, 8, x1 - x0 + 80, LOW + DEEP); c.clip(); c.fillStyle = grad(c, 8, 52, `rgba(${T.shade},.74)`, [0.36, `rgba(${T.shade},.42)`], [0.68, `rgba(${T.shade},.1)`], `rgba(${T.shade},0)`); c.fillRect(x0 - 40, 8, x1 - x0 + 80, 44);
  const k = c.getTransform().a, [blot, b] = canvas(x1 - x0, 60, k); b.fillStyle = `rgba(${T.shade},.36)`; for (let i = 0; i < (x1 - x0) / 7; i++) { const x = r(x0, x1), t = tuft(x, s), w = r(5, 9), h = r(22, 38) * t; for (const o of [0, x0 - x1, x1 - x0]) { b.beginPath(); b.ellipse(x - x0 + o, 9, w, h * 0.9, 0, 0, TAU); b.fill(); } }          // เบลอทีเดียวทั้งผืน (เบลอทีละจุดช้ามาก)
  c.save(); c.filter = `blur(${2 * k}px)`; c.drawImage(blot, x0, 0, x1 - x0, 60); c.restore();
  const hair = hex(T.hair); for (let i = 0; i < (x1 - x0) / (T.hairEvery || 34); i++) { const x = r(x0, x1), len = r(16, 40), a = r(-0.5, 0.5), b = r(-12, 12), lw = r(0.6, 1.2), col = rgb(mixc(hair, hex(T.soil[1]), r(0.3, 0.75))); put(x, 30, () => { for (const [d, k, w] of [[0.9, `rgba(${T.shade},.4)`, lw + 0.6], [0, col, lw]]) { c.strokeStyle = k; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 14 + d); c.bezierCurveTo(a * 20, 14 + len * 0.4 + d, b, 14 + len * 0.6 + d, b + a * 16, 14 + len + d); c.stroke(); } }); }
  c.restore();
}
const PUT = (c) => (x, r, fn) => at(c, x, r, fn);

// ── ของเล็ก ๆ บนพื้น (ไม่มีเส้นขอบ) ──
/** โรยดอกเป็นกลุ่ม ๆ */
function blooms(c, T, r, n, looks, size = 3) { for (let i = 0; i < n; i++) { const x = r(0, P), look = looks[i % looks.length], m = r() < 0.45 ? 2 : 1, a = [r(-3, 7), r(0.85, 1.15), r(0, 6)], b = [r(-2, 9), r(0.6, 0.85), r(0, 6), r(6, 10)]; at(c, x, 18, () => { bloom(c, 0, a[0], size * a[1], a[2], look); if (m > 1) bloom(c, b[3], b[0], size * b[1], b[2], look); }); } }
function mushroom(c, x, y, s, cap) {
  c.save(); c.translate(x, y); c.scale(s, s); let g = c.createLinearGradient(-2, 0, 2.4, 0); g.addColorStop(0, '#F6E9D2'); g.addColorStop(0.55, '#DCC4A0'); g.addColorStop(1, '#9C7C5E'); c.fillStyle = g; c.beginPath(); c.moveTo(-1.5, 1); c.quadraticCurveTo(-1, -4, -1.2, -7); c.lineTo(1.2, -7); c.quadraticCurveTo(1.2, -3.6, 2, 1); c.closePath(); c.fill();
  c.fillStyle = '#7A4A34'; c.beginPath(); c.ellipse(0, -6.8, 5, 1.3, 0, 0, TAU); c.fill(); g = c.createRadialGradient(-1.8, -11, 0.4, 0, -7, 7); g.addColorStop(0, cap[0]); g.addColorStop(0.5, cap[1]); g.addColorStop(1, cap[2]); c.fillStyle = g; c.beginPath(); c.moveTo(-5.6, -6.8); c.bezierCurveTo(-5.4, -11.4, -2, -13, 0, -13); c.bezierCurveTo(2.2, -13, 5.4, -11.2, 5.6, -6.8); c.quadraticCurveTo(0, -5.4, -5.6, -6.8); c.fill(); c.restore();
}
/** ใบเฟิร์น: ก้านโค้ง ใบย่อยสองข้างเล็กลงไปหาปลาย */
function fern(c, tone, x, y, len, dir, fall, lit) {
  const P2 = (t) => [x + dir * len * (1 - (1 - t) ** 1.4) * 0.9, y - len * 0.34 * sin(Math.PI * min(1, t * 0.8)) + fall * t * t], n = round(len / 2.4); c.strokeStyle = tone(lit - 0.2); c.lineWidth = 0.9; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(...P2(i / 12)); c.stroke();
  for (let i = 1; i <= n; i++) { const t = i / n, [px, py] = P2(t), [qx, qy] = P2(t - 0.02), a = Math.atan2(py - qy, px - qx) + Math.PI / 2, l = len * 0.36 * (1 - t) ** 0.7 + 2.2; for (const sd of i === n ? [0] : [1, -1]) leaf(c, tone, px, py, l, a + sd * 1.05, l * 0.42, sd * -0.1, lit + (sd * dir < 0 ? 0.14 : -0.1)); }
}

// ─────────────────────────────────────────────────────────────
// 5 ด่าน (ด่าน 5 มีสองแบบ กลางคืน / เช้า ใช้ผังเดียวกันเป๊ะเพราะเกมค่อย ๆ เปลี่ยนจากแบบหนึ่งไปอีกแบบ)
// ─────────────────────────────────────────────────────────────
/** โรยหินไม่ให้ทับกัน: list = [[จำนวน, เล็กสุด, ใหญ่สุด, y บน, y ล่าง], …] */
function scatter(R, T, list, cols, extra = {}) { const r = dice(T.seed + 3), got = []; let id = 1; for (const [n, a, b, y0, y1] of list) for (let i = 0, t = 0; i < n && t < n * 12; t++) { const s = r(a, b), x = r(0, P), y = r(y0, y1); if (got.some(([gx, gy, gs]) => { const d = abs(gx - x); return hypot(min(d, P - d), (gy - y) * 1.3) < gs + s + 1.5; })) continue; got.push([x, y, s]); i++; stone(R, { x, y, rx: s * r(1, 1.35), ry: s * r(0.68, 0.95), rot: r(-0.5, 0.5), seed: T.seed * 7 + id++, col: cols[floor(r(0, cols.length))], ...extra }); } }

export const THEMES = {
  banana: {
    seed: 11, soil: ['#9A5A30', '#C47D44', '#E09E5C', '#F4C284'], humus: '#8A4E2A', shade: '92,42,18', hair: '#F2CE9C', depth: '120,56,30', grass: ['#3A8424', '#5CB02E', '#86D63C', '#BBEC54', '#F0FCA0'], look: [['#F3E3C8', '#FFFFFF', '#FFC83C'], ['#F3E3C8', '#FFFFFF', '#FFC83C'], ['#F6B63C', '#FFEB94', '#E88A2C']],
    solid(R, T) { scatter(R, T, [[10, 8, 13, 50, 88], [13, 8, 14, 112, 225], [44, 3, 6, 36, 235], [56, 1.6, 2.8, 32, 236]], ['#D8C6AC', '#E8D4B6', '#C0AE9C', '#DCBC98'].map(hex)); },
    top(c, T, r) { blooms(c, T, r, 24, T.look); },
  },
  jungle: {
    seed: 23, soil: ['#7C442C', '#A66444', '#C68458', '#E0A676'], humus: '#6A3824', shade: '66,28,18', hair: '#E4BC90', hairEvery: 26, depth: '92,40,32', grass: ['#1F7A44', '#34A24C', '#5FCB4E', '#A2E858', '#E8FC98'], sun: 0.08, look: [['#C79BF2', '#F8EAFF', '#FFE27A'], ['#F2A0C4', '#FFE6F0', '#FFE27A']],
    solid(R, T) {
      const bark = hex('#B98152'); for (const [x, y, k, s] of [[120, 22, 1, 1], [610, 20, -1, 2], [1010, 24, 1, 3]]) { const p = (a, b) => [x + a * k, y + b]; root(R, [p(70, 16), p(118, 15), p(168, 24), p(214, 20)], 4, 1, bark, s + 0.3); root(R, [p(36, 20), p(40, 44), p(32, 62), p(44, 84)], 3.6, 0.9, bark, s + 0.5); root(R, [p(132, 38), p(150, 58), p(188, 66), p(214, 84)], 3.4, 0.8, bark, s + 0.7); root(R, [p(-16, -14), p(20, 14), p(74, 24), p(132, 36), p(186, 42), p(262, 64)], 9, 1.4, bark, s); }
      root(R, [[300, 128], [380, 116], [460, 140], [560, 134], [640, 160]], 7, 1.4, bark, 8); root(R, [[1300, 150], [1240, 132], [1160, 146], [1080, 138], [1000, 166]], 7, 1.4, bark, 9);
      scatter(R, T, [[7, 9, 14, 60, 90], [9, 9, 16, 118, 220], [34, 3, 6.5, 40, 235], [50, 1.6, 2.6, 34, 236]], ['#AEB4A2', '#C2C0AC', '#9AA498'].map(hex), { moss: 0.62 });
    },
    top(c, T, r) {
      const tone = toneOf(T); for (let i = 0; i < 13; i++) { const x = (i + r(0.1, 0.9)) * P / 13; at(c, x, 50, () => { const q = dice(800 + i), d = q() < 0.5 ? 1 : -1, l = q(22, 31); fern(c, tone, 0, 7, l * 0.8, d * 0.4, q(22, 30), 0.34); fern(c, tone, 0, 7, l, d, q(16, 26), 0.5); fern(c, tone, 2 * d, 8, l * 0.84, -d, q(14, 22), 0.56); }); }
      blooms(c, T, r, 12, T.look); for (let i = 0; i < 6; i++) { const x = 90 + i * 236 + r(-50, 50); at(c, x, 20, () => { const q = dice(840 + i), cap = [['#F5B98C', '#CF7440', '#7E3A22'], ['#F1DDBE', '#C9A272', '#7C5838']][i % 2]; mushroom(c, 0, 4, q(0.85, 1.1), cap); mushroom(c, 7, 5, q(0.5, 0.7), cap); }); }
    },
  },
  river: {
    seed: 37, basin: true, soil: ['#C48C4C', '#E2B068', '#F2CA86', '#FCE6B2'], humus: '#B47C42', shade: '128,76,30', hair: '#F0D8A8', hairEvery: 30, depth: '168,104,50', strata: 0.72, grass: ['#40902C', '#63BA34', '#92DE40', '#C8F45A', '#F6FFAC'], look: [['#F29BC0', '#FFEAF3', '#FFE27A'], ['#9CC4F4', '#F0F8FF', '#FFE27A']],
    solid(R, T) {
      const cols = ['#A8B4C2', '#D4CCBE', '#F0E4CC', '#CC9A7C', '#8FA0AE', '#E2C4A4'].map(hex), r = dice(77); let id = 0;
      for (const [yy, n, a, b] of [[62, 190, 2.2, 6.6], [142, 180, 2.6, 8], [206, 120, 2.4, 7]]) { const got = []; for (let t = 0; t < n * 5 && got.length < n; t++) { const x = r(0, P), s = r(a, b), y = yy + 9 * (fbm(x, 3, 210, 50, T.seed + 90, 2) - 0.5) * -2 + r(-7, 7); if (got.some(([gx, gy, gs]) => { const d = abs(gx - x); return hypot(min(d, P - d), (gy - y) * 1.4) < (gs + s) * 0.96; })) continue; got.push([x, y, s]); stone(R, { x, y, rx: s * r(1.1, 1.5), ry: s * r(0.7, 0.9), rot: r(-0.25, 0.25), seed: 900 + id++, col: cols[floor(r(0, cols.length))], lift: 1.1 }); } }
      scatter(R, { ...T, seed: 41 }, [[26, 2, 4.5, 34, 236], [44, 1.4, 2.4, 32, 236]], cols);
    },
    top(c, T, r) { for (let i = 0; i < 12; i++) { const x = r(0, P); at(c, x, 18, () => { const q = dice(700 + i); for (let k = 0; k < 6; k++) leaf(c, toneOf(T), q(-4, 4), 6, q(14, 22), q(-0.36, 0.36), q(2.6, 3.4), q(-0.16, 0.16), q(0.5, 0.8)); }); } blooms(c, T, r, 16, T.look); },
  },
  valley: {
    seed: 53, soil: ['#76487A', '#986490', '#B88AA4', '#D8B4BA'], humus: '#664070', shade: '76,34,76', hair: '#F0D4C0', depth: '88,42,104', grass: ['#827A2A', '#B0A636', '#D6CC50', '#EEE67C', '#FCF8C8'], glow: [196, 128, 255],
    solid(R, T) {
      const col = hex('#B49EB2'), r = dice(5), cuts = [];
      for (const [x, y, w, h] of [[96, 44, 62, 30], [162, 50, 40, 26], [520, 42, 48, 34], [574, 52, 66, 24], [930, 46, 70, 30], [1240, 48, 44, 32], [1290, 44, 54, 28], [250, 120, 80, 36], [700, 126, 62, 34], [768, 120, 50, 40], [1090, 130, 84, 34]]) { block(R, x, y, w, h, { seed: x, col, rad: 4, bevel: 3, lift: 5, chip: 5, vary: 0.14 }); cuts.push([x + w / 2, y + h / 2, min(w, h)]); }
      cuts.forEach(([x, y, s], i) => { const g = s * 0.3, a = i % 3; engrave(R, x, y, s * 0.6, (c) => { c.lineWidth = 1.7; c.beginPath(); if (a === 0) { for (let t = 0; t <= 40; t++) { const k = t / 40; c.lineTo(cos(k * 11) * g * (0.15 + 0.85 * k), sin(k * 11) * g * (0.15 + 0.85 * k)); } } else if (a === 1) { c.arc(0, 0, g * 0.9, 0, TAU); c.moveTo(0, -g * 0.4); c.lineTo(0, g * 0.4); c.moveTo(-g * 0.4, 0); c.lineTo(g * 0.4, 0); } else { c.moveTo(-g, g * 0.6); c.lineTo(-g * 0.4, -g * 0.7); c.lineTo(0, g * 0.3); c.lineTo(g * 0.4, -g * 0.7); c.lineTo(g, g * 0.6); } c.stroke(); }, { deep: 1.7, tint: [226, 190, 120], k: 0.34 }); });
      // รอยแยกต้องคำสาป: ร่องลึก แสงม่วงลอดออกมาจาง ๆ
      for (const [x, y, n] of [[330, 46, 9], [800, 40, 10], [1160, 54, 7], [470, 130, 8], [960, 128, 9]]) { let px = 0, py = 0, a = r(0.1, 0.5); const pts = [[0, 0]], sub = []; for (let i = 0; i < n; i++) { a = (i % 2 ? 1 : -1) * r(0.15, 0.85) + 0.24; px += cos(a) * r(6, 11); py += sin(a) * r(5, 9); pts.push([px, py]); if (i % 3 === 1) sub.push([px, py, px + r(-4, 8), py + r(7, 13)]); } const draw = (w) => (c) => { c.translate(-46, -12); for (let i = 1; i < pts.length; i++) { c.lineWidth = w * (1 - i / pts.length * 0.75) + 0.3; c.beginPath(); c.moveTo(...pts[i - 1]); c.lineTo(...pts[i]); c.stroke(); } c.lineWidth = w * 0.45; for (const [q, e, f, g] of sub) { c.beginPath(); c.moveTo(q, e); c.lineTo(f, g); c.stroke(); } }; engrave(R, x + 46, y + 12, 62, draw(2.6), { deep: 2.4, blur: 0.5, tint: [30, 10, 44], k: 0.9 }); engrave(R, x + 46, y + 12, 62, draw(7), { deep: 0, glow: 0.3, blur: 5 }); engrave(R, x + 46, y + 12, 62, draw(1.1), { deep: 0, glow: 0.85, blur: 0.3 }); }
      scatter(R, T, [[8, 6, 10, 84, 96], [12, 6, 12, 176, 230], [34, 2.6, 5.5, 34, 236], [50, 1.5, 2.6, 30, 236]], ['#BCA4B6', '#A08AA4', '#D2B8B8'].map(hex));
    },
    top(c, T, r) { for (let i = 0; i < 24; i++) { const x = r(0, P); at(c, x, 20, () => { const q = dice(600 + i); for (let k = 0; k < 5; k++) { const l = q(12, 19), a = q(-0.4, 0.4), bx = q(-4, 4); leaf(c, toneOf(T), bx, 6, l, a, 2, 0.04, 0.6); if (k < 3) { const tx = bx + sin(a) * l + 0.05 * l, ty = 6 - cos(a) * l * 0.97; c.fillStyle = '#F3E6A8'; for (let z = 0; z < 4; z++) { c.beginPath(); c.ellipse(tx - sin(a) * z * 1.5 + (z % 2 ? 0.8 : -0.8), ty + cos(a) * z * 1.5, 0.65, 1.25, a + (z % 2 ? 0.5 : -0.5), 0, TAU); c.fill(); } } } }); } },
  },
  night: castle({ stone: '#8C7AAE', slab: '#D6C8EC', mortar: '#54447A', shade: '50,34,84', depth: '44,28,84', gold: [240, 192, 104], grass: ['#2E6E50', '#4C9A5C', '#7AC062', '#AEDF72', '#E4F7A4'], light: { warm: [1, 0.99, 1.06], cool: [0.84, 0.84, 1.06] } }),
  dawn: castle({ stone: '#CFA58C', slab: '#FBE6CC', mortar: '#8E6458', shade: '120,66,60', depth: '124,70,66', gold: [248, 206, 112], grass: ['#548E2E', '#7CB438', '#AAD648', '#D8EE66', '#FAFCB0'], light: { warm: [1.1, 1, 0.86], cool: [0.86, 0.78, 0.94] } }),
};
/** ด่าน 5: ลานหินปราสาทเก่า แผ่นปูพื้น → บัวทองเหลือง → ก่ออิฐหิน มีหญ้าแทรกตามร่อง */
function castle(o) {
  return { seed: 71, castle: true, ...o,
    solid(R, T) {
      const m = hex(T.mortar), st = hex(T.stone), sl = hex(T.slab), { q, W, H } = R; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i + 0.5) / q + R.x0, y = (j + 0.5) / q + R.y0, k = j * W + i, n = fbm(x, y, 9, 9, 610, 2); paintPx(R, k, m.map((v) => v * (0.8 + 0.4 * n))); R.h[k] = n * 1.6 - 1; }
      const r = dice(19), row = (y, h, a, b, opt, shift = 0) => { const ws = []; let s = 0; while (s < P - b) { const w = r(a, b); ws.push(w); s += w; } ws.push(P - s); if (ws[ws.length - 1] < a * 0.6) { const l = ws.pop(); ws[ws.length - 1] += l; } let x = shift; ws.forEach((w, i) => { block(R, x + 0.6, y, w - 1.2, h, { seed: y * 31 + i * 7 + 3, ...opt }); x += w; }); };
      row(20, 7.4, 120, 200, { col: mixc(sl, st, 0.5), rad: 1.6, bevel: 2.2, lift: 3, chip: 1.6, vary: 0.05 }, 40);
      row(35, 19, 44, 78, { col: st, vary: 0.16, chip: 3 }, 12); row(55.4, 19, 40, 80, { col: st, vary: 0.16, chip: 3 }, 40); row(75.8, 19, 44, 82, { col: st, vary: 0.16, chip: 3 }, 4); for (let i = 0; i < 7; i++) row(96.2 + i * 20.4, 19, 42, 80, { col: st, vary: 0.16, chip: 3 }, (i * 37) % 50);
      row(-1, 20, 84, 132, { col: sl, rad: 2.6, bevel: 3.2, lift: 5, chip: 3.4, vary: 0.08 });
      // แสงเลียขอบบนของลาน ให้เส้นที่น้องวิ่งเด่นจากฉาก
      each(R, P / 2, 2, P / 2 - 0.01, 4, (k, dx, dy, px, py) => { const a = (1 - smooth(0, 4.5, py)) * (0.55 + 0.45 * fbm(px, 1, 40, 9, 615, 2)) * 0.7; R.r[k] = mix(R.r[k], 255, a); R.g[k] = mix(R.g[k], 246, a); R.b[k] = mix(R.b[k], 250, a); });
      // บัวทองเหลืองเก่า
      each(R, P / 2, 31, P / 2 - 0.01, 2.6, (k, dx, dy, px, py) => { const n = fbm(px, py, 14, 5, 630, 3), d = abs(dy) / 2.5; if (d > 1) return; R.h[k] = 2 + 2.4 * sqrt(1 - d * d) + n * 0.8; R.s[k] = 1; paintPx(R, k, mixc(T.gold, T.gold.map((v, z) => v * [0.42, 0.46, 0.5][z]), clamp((n - 0.36) * 2.1))); });
      // ตรามงกุฎกับกล้วยหวีนูนต่ำบนกำแพง
      for (let i = 0; i < 4; i++) { const x = 180 + i * 360, y = 65; each(R, x, y, 20, 20, (k, dx, dy, px, py) => { const d = hypot(dx, dy) / 17, n = fbm(px, py, 12, 9, 640, 3); if (d > 1) { if (d < 1.14) R.s[k] *= 0.6; return; } R.h[k] = (d > 0.84 ? 3 + 2.2 * sqrt(1 - ((d - 0.92) / 0.08) ** 2 || 0) : 2.2) + n * 1.4; R.s[k] = d > 0.8 && d < 0.85 ? 0.7 : 1; paintPx(R, k, d > 0.84 ? mixc(T.gold, T.gold.map((v) => v * 0.5), clamp((n - 0.4) * 2)) : mixc(st, [30, 18, 34], 0.16 + 0.3 * n)); });
        engrave(R, x, y, 15, i % 2 ? (c) => { c.translate(0, -7.6); for (const a of [0.72, 0, -0.72]) { c.save(); c.rotate(a); c.beginPath(); c.moveTo(-1.2, 0); c.bezierCurveTo(-5, 4.5, -4.4, 12, -0.4, 15.4); c.bezierCurveTo(1.6, 15.4, 2, 14.4, 1, 13); c.bezierCurveTo(-0.6, 9, 0, 4, 1.4, 0); c.closePath(); c.fill(); c.restore(); } c.fillRect(-1.8, -2, 3.6, 3.4); } : (c) => { c.beginPath(); c.moveTo(-8.4, 6); c.lineTo(-9.4, -4.4); c.lineTo(-4.4, 0); c.lineTo(0, -7.6); c.lineTo(4.4, 0); c.lineTo(9.4, -4.4); c.lineTo(8.4, 6); c.closePath(); c.fill(); }, { deep: -2.6, tint: T.gold, k: 0.9, blur: 0.5 }); }
      // มอสตามขอบบนของหิน
      const g0 = hex(T.grass[1]), g1 = hex(T.grass[3]); each(R, P / 2, 118, P / 2 - 0.01, 124, (k, dx, dy, px, py) => { if (py < 3) return; const a = smooth(0.56, 0.7, fbm(px, py, 74, 30, 650, 3) + 0.1 * smooth(34, 8, py) + (vn(px, py, 3, 3, 660) - 0.5) * 0.16); if (!a) return; const f = vn(px, py, 2, 2, 670); R.h[k] += a * (1 + f); const c = mixc(g0, g1, f * 0.7); R.r[k] = mix(R.r[k], c[0], a * 0.8); R.g[k] = mix(R.g[k], c[1], a * 0.8); R.b[k] = mix(R.b[k], c[2], a * 0.8); });
    },
  };
}
/** หญ้าแทรกตามร่องแผ่นหินของด่าน 5: เป็นกอ ๆ ไม่ปูเต็ม */
function weeds(c, T) { const r = dice(33); for (let i = 0; i < 30; i++) { const x = r(0, P), w = r(5, 22), s = 50 + i; at(c, x, 60, () => grass(c, { ...T, soil: ['#000000'] }, -w, w, (px, _r, fn) => { const k = 1 - abs(px / w) ** 2; if (hash(px * 9.1) > k) return; c.save(); c.translate(px, 0); fn(); c.restore(); }, s, { drop: 0.6, up: 0.92 })); } }

const canvas = (w, h, q) => { const cv = document.createElement('canvas'); cv.width = round(w * q); cv.height = round(h * q); const c = cv.getContext('2d'); c.scale(q, q); c.lineJoin = c.lineCap = 'round'; return [cv, c]; };
/** เนื้อพื้น (ยังไม่มีหญ้า) ช่วง x0..x0+w · bare = ดินล้วน ไม่มีหินหรือราก */
function body(T, q, x0, w, tall, bare = false) { const R = relief(q, x0, w, -UP, tall); if (!T.castle) soil(R, T); if (!bare) T.solid(R, T); return light(R, { ...T.light, ...(T.glow ? { glow: T.glow } : {}) }); }
/** ไล่มืดลงตามความลึก */
function sinkIn(c, T, x0, w) { c.fillStyle = grad(c, 24, LOW + DEEP, `rgba(${T.depth},0)`, [(LOW - 24) / (LOW + DEEP - 24), `rgba(${T.depth},.2)`], `rgba(${T.depth},.5)`); c.fillRect(x0, 24, w, LOW + DEEP); }

/** แผ่นพื้น (ยอดหญ้า → ก้นส่วน iPad) · tall = สูงเท่าไร */
export function paintTile(name, q, tall = UP + LOW + DEEP) {
  const T = THEMES[name], [cv, c] = canvas(P, tall, q), put = PUT(c); c.translate(0, UP); const im = body(T, q, 0, P, tall), top = T.castle ? -0.5 : 4;
  c.save(); c.beginPath(); c.rect(0, top, P, LOW + DEEP - top); c.clip(); c.drawImage(im, 0, -UP, P, tall); sinkIn(c, T, 0, P); c.restore();
  if (T.castle) { c.fillStyle = grad(c, 18, 34, `rgba(${T.shade},.55)`, `rgba(${T.shade},0)`); c.fillRect(0, 19, P, 15); c.fillStyle = grad(c, 33, 48, `rgba(${T.shade},.5)`, `rgba(${T.shade},0)`); c.fillRect(0, 33.4, P, 15); weeds(c, T); }
  else { under(c, T, 0, P, put, T.seed); grass(c, T, 0, P, put, T.seed); T.top?.(c, T, dice(T.seed + 21)); }
  return cv;
}
/** ปากหลุม: ขอบดินขรุขระเลยเส้นขอบออกไปนิด หญ้าห้อยคลุมมุม (หลุมอยู่ขวา ขอบอยู่ที่ x = CAP.x) */
export function paintCap(name, q) {
  const T = THEMES[name], [cv, c] = canvas(CAP.w, UP + LOW, q), X = 704, im = body(T, q, X, CAP.w, UP + LOW, true), s = T.seed + 400; c.translate(0, UP);
  const edge = (y) => CAP.x + 0.6 + 5.4 * fbm(50, y, 90, 13, s, 3) * smooth(2, 16, y), plain = (x, r, fn) => { c.save(); c.translate(x, 0); fn(); c.restore(); };
  c.save(); c.beginPath(); c.moveTo(0, 3); c.lineTo(CAP.x, 3); for (let y = 4; y <= LOW; y += 1.5) c.lineTo(edge(y), y); c.lineTo(0, LOW); c.closePath(); c.clip(); c.drawImage(im, 0, -UP, CAP.w, UP + LOW); sinkIn(c, T, 0, CAP.w); under(c, T, 0, CAP.w, plain, s);
  const g = c.createLinearGradient(CAP.x - 12, 0, CAP.x + 6, 0); g.addColorStop(0, `rgba(${T.shade},0)`); g.addColorStop(1, `rgba(${T.shade},.78)`); c.fillStyle = g; c.fillRect(0, 0, CAP.w, LOW); c.restore();
  c.save(); c.globalCompositeOperation = 'destination-out'; const f = c.createLinearGradient(CAP.x - 14, 0, CAP.x - 4, 0); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = f; c.fillRect(0, -UP, CAP.w, UP + LOW); c.restore();
  // หญ้า: แถวปกติถึงขอบ แล้วกอที่ห้อยลงข้างหลุม
  grass(c, T, 16, CAP.x - 1, plain, s, { up: 1.12 }); const tone = toneOf(T), r = dice(s + 5);
  for (const [n, l0, l1, k0, k1, y0, y1] of [[9, 20, 30, 0.04, 0.2, 6, 13], [9, 15, 24, 0.24, 0.42, 3, 9], [8, 11, 17, 0.44, 0.62, 0, 6]]) for (let i = 0; i < n; i++) leaf(c, tone, CAP.x - 1 - r(0, 8), r(y0, y1), r(l0, l1), Math.PI - r(0.1, 0.95), r(4.2, 6), r(-0.05, 0.2), r(k0, k1));
  for (let i = 0; i < 3; i++) fan(c, tone, CAP.x - 3 - i * 6, 7, 6, 12, 1.3, 0.72, r);
  return cv;
}
/**
 * ริมตลิ่งด่าน 3 (ผู้ใช้ 2 ม.ค. 2027: ห้ามดูเหมือนโดนตัด) → src/render/river/bank.webp
 * ชั้นดินกับแถวกรวดของแผ่นพื้นโค้งลาดลงน้ำ → ทรายเปียก → ทรายใต้น้ำตื้นค่อย ๆ ใสหายไป · ไม่มีเส้นขอบเข้มตามแนวน้ำ
 */
export function paintBank(q = BANK.Q) { const [cv, c] = canvas(BANK.w, BANK.H, q); for (const M of Object.values(BANK.list)) c.drawImage(shoreBank(THEMES.river, q, M), M.x, 0, M.w, BANK.H); return cv; }
function shoreBank(T, q, { w, side, wide, seed }) {
  const H = BANK.H, land = BANK.land, X = 60 + seed * 300, S = T.seed + seed * 40, r = dice(300 + seed * 31), fade = wide ? 60 : 21, reach = wide ? 50 : 26, slope = wide ? 30 : 15;
  const px = (v) => X + (side > 0 ? land + v : w - land - v), edge = (y) => bankEdge(y, wide, side), dip = (d) => slope * (1 - smooth(-reach * 0.3, reach, d)) ** 1.4 + max(0, -d) * 0.3;      // dip = ชั้นดินตรงนี้ย้อยลงจากแนวราบเท่าไร
  const A = relief(q, X, w, -UP - 60, H + 60), R = relief(q, X, w, -UP, H), n = R.h.length, under = new Float32Array(n), show = new Float32Array(n); soil(A, T);
  const shade = T.shade.split(',').map(Number), dry = hex('#F4D596'), wet = hex('#C9995C'), N = [A.r, A.g, A.b], O = [R.r, R.g, R.b];
  for (let j = 0; j < R.H; j++) {
    const y = (j + 0.5) / q - UP, e0 = edge(y);
    for (let i = 0; i < R.W; i++) {
      const x = X + (i + 0.5) / q, k = j * R.W + i, v = side > 0 ? x - X - land : w - land - (x - X), rough = fbm(x, y, 30, 17, S, 3) - 0.5, d = e0 + rough * (wide ? 13 : 6) * smooth(4, 24, y) - v;
      const jy = clamp((y - dip(d) + UP + 60) * q - 0.5, 0, A.H - 2), j0 = floor(jy), f = jy - j0, a = j0 * A.W + i, b = a + A.W, near = smooth(reach * 0.62, 0, d), damp = smooth(wide ? 13 : 7, -2, d), grain = vn(x, y, 2.4, 2.2, S + 5), soft = fbm(x, y, 22, 9, S + 9, 2);
      const sand = mixc(dry, wet, clamp(damp * 0.9 + (soft - 0.5) * 0.35)), cover = 0.62 * (1 - smooth(8, 44 + 16 * rough, y)) * smooth(-3, 9, d);
      for (let z = 0; z < 3; z++) O[z][k] = mix(mix(mix(N[z][a], N[z][b], f), sand[z] * (0.97 + 0.06 * grain), near * 0.82), shade[z], cover);
      R.h[k] = mix(mix(A.h[a], A.h[b], f), soft * 3.4 + grain * 0.14, near) * (1 - 0.35 * smooth(0, -8, d)) - (wide ? 15 : 9) * (1 - smooth(-4, reach * 0.9, d));
      under[k] = smooth(-0.5, fade * (0.16 + 0.84 * smooth(4, 84, y)), -d); const lip = clamp((v + 5) * 1.5, 0, 12); show[k] = smooth(1 + lip, 6 + lip, y) * max(smooth(-26, -10, v), smooth(24, 48, y)) * smooth(-land + 5, -land + 22, v + 12 * (fbm(x, y, 16, 9, S + 14, 2) - 0.5));
    }
  }
  // กรวดแถวเดิมของแผ่นพื้นไหลลงตามลาด แล้วหินก้อนใหญ่ตามแนวน้ำ (โผล่ครึ่งก้อน ส่วนล่างกลืนลงน้ำ)
  const cols = ['#A8B4C2', '#D4CCBE', '#F0E4CC', '#CC9A7C', '#8FA0AE', '#E2C4A4'].map(hex), got = []; let id = 0;
  const put = (v, y, rx, ry, moss = 0) => {
    if (v < -land + 1 + rx * 1.2 || got.some(([a, b, s]) => hypot(a - v, (b - y) * 1.3) < (s + rx) * 0.84)) return; got.push([v, y, rx]); const x = px(v);
    stone(R, { x, y, rx, ry, rot: r(-0.2, 0.2), seed: 1500 + seed * 60 + id++, col: cols[floor(r(0, cols.length))], lift: 1.05, moss });
    each(R, x, y, rx * 1.3, ry * 1.3, (k, dx, dy) => { const s = hypot(dx / rx, dy / ry); if (s < 1.12) { under[k] *= smooth(-0.1, 0.95, dy / ry); show[k] = max(show[k], smooth(1.3, 1.1, s)); } });
  };
  const big = wide ? [[2, 47, 9, 6], [-3, 88, 15, 10.5, 0.5], [13, 99, 7, 4.8], [4, 141, 11, 7.4], [-5, 187, 16, 11, 0.45], [12, 199, 8, 5.4], [1, 232, 10, 6.6]] : [[0, 52, 6.4, 4.4], [-2, 104, 8.6, 6, 0.4], [1, 158, 6.6, 4.6], [-2, 208, 9, 6.2, 0.4]];
  for (const [o, y, rx, ry, moss] of big) put(edge(y + r(-4, 4)) + o * (side > 0 ? 1 : 0.8) + r(-2, 2), y + (side > 0 ? 0 : 17) - 6, rx * r(0.9, 1.1), ry, moss);
  for (const y0 of [62, 142, 206]) for (let t = 0; t < 26; t++) { const s = r(2.6, 4.4); put(-land + r(7, 22), y0 + r(-9, 10), s * r(1.1, 1.4), s * r(0.74, 0.9)); }      // กองกรวดทับรอยจางเข้าแผ่นพื้น ไม่ให้เห็นกรวดขาดครึ่ง
  for (const y0 of [62, 142, 206]) for (let t = 0; t < 46; t++) { const v = r(-land + 26, edge(y0 + 14) + fade * 0.55), s = r(2, wide ? 6 : 4.6), y = y0 + dip(edge(y0) - v) + r(-8, 8); put(v, y, s * r(1.1, 1.5), s * r(0.7, 0.9)); }
  for (let t = 0; t < (wide ? 70 : 40); t++) { const y = r(36, 238), s = r(1.1, 2.6); put(edge(y) + r(-16, fade * 0.5), y, s * 1.3, s * 0.85); }
  // ส่องไฟ แล้วใส่น้ำ: ยิ่งลึกยิ่งเป็นสีน้ำและยิ่งใส ริ้วแดดใต้น้ำตื้น
  const lit = light(R, T.light), g = lit.getContext('2d'), im = g.getImageData(0, 0, R.W, R.H), o = im.data, sea = [[126, 214, 200], [44, 164, 184]];
  for (let j = 0; j < R.H; j++) { const y = (j + 0.5) / q - UP, sink = smooth(24, LOW + DEEP, y) * 0.4; for (let i = 0; i < R.W; i++) {
    const k = j * R.W + i, x = X + (i + 0.5) / q, u = under[k], net = u > 0 && u < 1 ? smooth(0.84, 1, 1 - abs(2 * fbm(x + y * 0.4, y, 15, 7, S + 50, 2) - 1)) * 0.5 * smooth(0, 0.2, u) * (1 - u) : 0, deepc = mixc(sea[0], sea[1], smooth(0.1, 0.8, u)), dep = T.depth.split(',');
    for (let z = 0; z < 3; z++) { let c = o[k * 4 + z]; c = mix(c, +dep[z], sink * (1 - smooth(0, 0.3, u))); c = mix(c, deepc[z], u > 0 ? 0.2 * smooth(0, 0.1, u) + 0.72 * smooth(0.04, 0.5, u) : 0); o[k * 4 + z] = mix(c, [255, 252, 226][z], net); }
    o[k * 4 + 3] = 255 * clamp(show[k]) * (1 - smooth(0.34, 1, u));
  } }
  g.putImageData(im, 0, 0);
  // หญ้า: แถวปกติถึงปากตลิ่ง → กอลดหลั่นลงตามลาด → กอริมน้ำ (วาดในพิกัด v จึงกลับด้านเองเมื่อเป็นตลิ่งขวา)
  const [cv, c] = canvas(w, H, q), tone = toneOf(T), plain = (x, rad, fn) => { c.save(); c.translate(x, 0); fn(); c.restore(); }; c.drawImage(lit, 0, 0, w, H);
  const tuftAt = (v, y, m, len, lean, k, slim = 0.2) => { const b = c.createRadialGradient(v, y + 1, 0, v, y + 1, len * 0.55); b.addColorStop(0, `rgba(${T.shade},.5)`); b.addColorStop(1, `rgba(${T.shade},0)`); c.fillStyle = b; c.save(); c.translate(0, y * 0.5 + 0.5); c.scale(1, 0.5); c.beginPath(); c.arc(v, y + 1, len * 0.55, 0, TAU); c.fill(); c.restore(); c.save(); c.translate(v, y); c.rotate(lean); fan(c, tone, 0, 0, m, len, 0.8, k - 0.16, r, slim); fan(c, tone, 1, 1.5, m, len * 0.78, 1.05, k, r, slim); c.restore(); };
  c.save(); c.translate(side > 0 ? land : w - land, UP); c.scale(side, 1);
  for (const [y, o, len] of wide ? [[70, -3, 15], [76, -11, 20], [158, -15, 16], [163, -6, 21], [221, -9, 17]] : [[92, -5, 12], [184, -4, 11], [188, -9, 14]]) tuftAt(edge(y) + o + r(-2, 2), y + r(-3, 3), 6, len, r(0.06, 0.24), 0.6, 0.15);
  for (const [y, o, len] of wide ? [[40, -8, 15], [31, -5, 15], [22, -3, 14]] : [[34, -6, 11], [25, -4, 12], [18, -2, 12]]) tuftAt(edge(y) + o, y, 7, len, 0.34, 0.62, 0.24);
  const [sod, s] = canvas(w, 80, q); s.translate(land, UP); grass(s, T, -36, -1, (x, rad, fn) => { s.save(); s.translate(x, 0); fn(); s.restore(); }, S, { up: 1.08 });
  for (const [m, l0, l1, k0, k1, y0, y1] of [[9, 17, 25, 0.06, 0.22, 7, 14], [9, 13, 20, 0.26, 0.44, 4, 11], [8, 10, 15, 0.46, 0.64, 1, 7]]) for (let i = 0; i < m; i++) leaf(s, tone, 1 - r(0, 10), r(y0, y1), r(l0, l1), Math.PI - r(0.35, 1.25), r(4, 5.6), r(-0.05, 0.2), r(k0, k1));
  for (let i = 0; i < 3; i++) fan(s, tone, -2 - i * 6, 7, 6, 12, 1.3, 0.72, r);
  s.globalCompositeOperation = 'destination-out'; const f = s.createLinearGradient(-38, 0, -18, 0); f.addColorStop(0, '#000'); f.addColorStop(1, 'rgba(0,0,0,0)'); s.fillStyle = f; s.fillRect(-land, -UP, land + 60, 80);
  c.drawImage(sod, -land, -UP, w, 80); if (wide) bloom(c, edge(76) - 15, 66, 2.7, 1, T.look[seed % 2]); c.restore();
  return cv;
}
/** พงหญ้าขอบหลุมฝั่งไกล: แถวเดียวกับพื้นแต่อยู่ในเงา แล้วจางหายลงไปในหลุม */
export function paintRim(name, q) {
  const T = THEMES[name], [cv, c] = canvas(P, RIM.h, q); c.drawImage(paintTile(name, q, RIM.h), 0, 0, P, RIM.h); c.globalCompositeOperation = 'source-atop'; c.fillStyle = grad(c, UP - 8, RIM.h, `rgba(${T.shade},.5)`, `rgba(${T.shade},.95)`); c.fillRect(0, 0, P, RIM.h);
  c.globalCompositeOperation = 'destination-out'; c.fillStyle = grad(c, UP + 12, RIM.h - 1, 'rgba(0,0,0,0)', '#000'); c.fillRect(0, UP + 12, P, RIM.h); return cv;
}
/** กอหญ้าแถวหน้าที่น้องวิ่งลุย (src/render/weekly-grass.js ตั้งเรียงและให้ลู่ตาม) · ช่องสุดท้าย = ใบที่ปลิวขึ้นมา */
export function paintTufts(name, q) {
  const T = THEMES[name], tone = toneOf(T), { n, w, h, root } = TUFT, [cv, c] = canvas(w * (n + 1), h, q);
  for (let i = 0; i < n; i++) {
    const r = dice(T.seed * 3 + i * 17), tall = [1, 0.82, 1.14, 0.9, 1.06, 0.78, 1.28, 0.94][i % 8], lit = r(-0.05, 0.05) + (T.sun || 0); c.save(); c.translate(w * (i + 0.5), root);
    for (const x of [-9, 8, -3]) fan(c, tone, x + r(-1, 1), 2, 6, 15 * tall, 0.62, 0.34 + lit, r, 0.19); fan(c, tone, r(-3, 3), 1, 7, 18.5 * tall, 0.6, 0.52 + lit, r, 0.17); for (const x of [-10, 10, -3, 4]) fan(c, tone, x + r(-1.5, 1.5), 4, 6, 13 * tall, 0.8, 0.7 + lit, r, 0.19);
    if (T.look && i % 4 === 1) bloom(c, r(-6, 6), -8 * tall, 2.9, r(0, 6), T.look[floor(r(0, T.look.length))]);
    c.restore();
  }
  c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = grad(c, root - 2, root + 5, 'rgba(0,0,0,0)', '#000'); c.fillRect(0, root - 2, w * n, h); c.restore();          // โคนกอกลืนลงในพงหญ้าของพื้น
  leaf(c, tone, w * (n + 0.5), h / 2 + 5.5, 11, 0, 4, 0.14, 0.66); return cv;
}
/**
 * ผืนหญ้าหนาของเนิน (src/render/grass-mound.js ดัดตามโค้งเนินเอง) · y 0 = ผิวที่น้องเหยียบ
 * กอหญ้าเรียงเป็นชั้นจากสันลงมา ชั้นหน้าทับโคนของชั้นหลัง: สันสว่างคมชัด ยิ่งลึกยิ่งนวลเรียบ ให้ปลาและของบนเนินอ่านง่าย · ดอกไม้วาดตอนประกอบเนิน (หลังลงเงา สีจึงสด)
 */
export function paintMound(name, q) {
  const T = THEMES[name], tone = toneOf(T), { P: M, up, deep } = MOUND, [cv, c] = canvas(M, up + deep, q), r = dice(T.seed * 5 + 2), sun = T.sun || 0;
  const put = (x, rad, fn) => { for (const o of [0, -M, M]) if (x + o + rad > 0 && x + o - rad < M) { c.save(); c.translate(x + o, 0); fn(); c.restore(); } };
  const wave = (x, y) => (sin(x / M * TAU * 3 + y * 0.07) * 0.5 + sin(x / M * TAU * 7 - y * 0.11 + 2) * 0.3 + sin(x / M * TAU * 13 + y * 0.05 + 4) * 0.2);
  const lit = (y) => mix(0.74, 0.4, smooth(0, 84, y)) + sun;
  c.translate(0, up);
  // เนื้อพื้น: สีไล่จากสันลงท้องเนิน
  const g = c.createLinearGradient(0, 0, 0, deep); for (const k of [0, 0.15, 0.35, 0.6, 1]) g.addColorStop(k, tone(lit(k * deep) - 0.12)); c.fillStyle = g; c.fillRect(0, 3, M, deep);
  // แถวหลังเหนือสัน สีเข้ม = ขอบธรรมชาติที่ตัดกับฉาก
  const row = (y, gap, fn) => { const n = round(M / gap); for (let i = 0; i < n; i++) { const x = (i + r(0.1, 0.9)) * M / n; put(x, 30, ((s) => () => fn(x, s))(r(0, 1))); } };
  row(0, 5.5, (x) => { const q2 = dice(x * 3.1 + 1); fan(c, tone, 0, 5, 4, 13 * (1 + 0.3 * wave(x, 0)), 0.6, 0.32 + sun, q2); });
  for (let y = 4, n = 0; y < deep + 10; n++) {
    const k = smooth(0, 60, y), gap = mix(5.4, 9.5, k), len = mix(11.5, 13.5, k);
    row(y, gap, (x) => { const q2 = dice(x * 7.3 + n * 91 + 3), v = wave(x, y * 1.6), dy = q2(-2.4, 2.4), l = lit(y) + 0.1 * v + (1 - k) * 0.06; if (k > 0.4 && q2() < 0.24) return; fan(c, tone, 0, y + dy + len * 0.5, k > 0.6 ? 4 : 5, len * (1 + 0.22 * v) * q2(0.85, 1.12), mix(1.05, 0.85, k), l, q2, mix(0.27, 0.34, k)); });
    // ไอนวลทับโคนชั้นก่อนหน้า ยิ่งลึกยิ่งหนา ลายจึงนุ่มลง
    c.fillStyle = tone(lit(y) - 0.04, mix(0.02, 0.13, k)); c.fillRect(0, y + 4, M, deep);
    y += mix(6.2, 9.5, k);
  }
  return cv;
}
