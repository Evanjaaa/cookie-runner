// tools/weekly-bg/brush.js — พู่กันสำหรับวาดฉากไกลของผจญภัยรายสัปดาห์ (รันในเบราว์เซอร์ตอนอบภาพเท่านั้น ไม่เข้าเกม)
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
/** นอยส์ค่า 0..1 แบบนุ่ม */
export function noise(x, y = 0) {
  const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  return mix(mix(h2(X, Y), h2(X + 1, Y), a), mix(h2(X, Y + 1), h2(X + 1, Y + 1), a), b);
}
export function fbm(x, y = 0, oct = 4) { let s = 0, a = 0.5, t = 0; for (let i = 0; i < oct; i++) { s += a * noise(x, y); t += a; a *= 0.5; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; } return s / t; }

// ── สี ──
export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
export const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
/** ไล่สีหลายจุด [[0,'#..'],[1,'#..']] → ฟังก์ชัน t → [r,g,b] */
export function ramp(stops, mist = null, k = 0) {
  const s = stops.map(([p, c]) => [p, mist ? mixc(rgb(c), rgb(mist), k) : rgb(c)]);
  return (t) => { t = clamp(t); for (let i = 1; i < s.length; i++) if (t <= s[i][0]) return mixc(s[i - 1][1], s[i][1], (t - s[i - 1][0]) / (s[i][0] - s[i - 1][0] || 1)); return s[s.length - 1][1]; };
}
export const steps = (fn, n = 16) => Array.from({ length: n }, (_, i) => css(fn(i / (n - 1))));

// ── ผืนผ้าใบ ──
export function sheet(w, h, q) {
  const cv = document.createElement('canvas'); cv.width = Math.round(w * q); cv.height = Math.round(h * q);
  const c = cv.getContext('2d', { willReadFrequently: false }); c.scale(q, q); c.lineCap = c.lineJoin = 'round'; return c;
}
export function lg(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); for (const [p, col] of stops) g.addColorStop(p, col); return g; }
export function glow(c, x, y, rx, ry, col, a = 1) {
  c.save(); c.translate(x, y); c.scale(rx, ry); const k = typeof col === 'string' ? rgb(col) : col, g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [p, q] of [[0, 1], [0.25, 0.82], [0.5, 0.48], [0.75, 0.16], [1, 0]]) g.addColorStop(p, css(k, q * a));
  c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
}
export const oval = (c, x, y, rx, ry, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
