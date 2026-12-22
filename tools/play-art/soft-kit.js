// tools/play-art/soft-kit.js — พู่กัน "สีน้ำนุ่ม" ของฉากมินิเกม (ผู้ใช้ 23 ธ.ค. 2026: ฉากต้องสวยเรียบร้อย · ไม่เอาแบบนูน · ห้ามมีเส้นขอบตัด)
// วิธีลงสีของทุกชิ้น = mat(): สีเรียบไล่โทนซ้ายบน → ขวาล่าง + รอยสีน้ำจางในเนื้อ + เงานุ่มริมขวาล่าง + เส้นแสงบางริมซ้ายบน
// หน่วยทุกค่าเป็นหน่วยแบบ (ความเบลอคูณตามสเกลของ canvas ให้เอง) · ใช้ตอนอบภาพเท่านั้น (มี ctx.filter — ห้ามใช้ในตัวเกม)
export const TAU = Math.PI * 2, WHITE = '#FFFFFF';
export const SHADE = '#A24E74';   // โทนเงารวมของห้อง (ชมพูม่วงอุ่น)
export const rng = (seed) => { let s = (seed * 2654435761) >>> 0 || 7; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
export const rgba = (h, a) => `rgba(${hex(h).join(',')},${a})`;
export const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return [c, c.getContext('2d')]; };
const zoom = (c) => { const m = c.getTransform(); return Math.hypot(m.a, m.b) || 1; };
const blur = (c, r) => { c.filter = r > 0 ? `blur(${(r * zoom(c)).toFixed(2)}px)` : 'none'; };

// ── ทรง ──
export const P = (fn) => { const p = new Path2D(); fn(p); return p; };
export const D = (d) => new Path2D(d);
export const el = (x, y, rx, ry = rx, r = 0) => P((p) => p.ellipse(x, y, rx, ry, r, 0, TAU));
export const rr = (x, y, w, h, r) => P((p) => p.roundRect(x, y, w, h, r));
/** หลายเหลี่ยมมุมมน: จุด [x, y, รัศมีมุม?] */
export const poly = (pts, r = 6) => P((p) => { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; p.moveTo(...m(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) p.arcTo(pts[i][0], pts[i][1], pts[(i + 1) % n][0], pts[(i + 1) % n][1], pts[i][2] ?? r); p.closePath(); });
/** เส้นโค้งผ่านจุด (Catmull-Rom) */
export const curve = (pts, closed = false) => P((p) => {
  const n = pts.length, q = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]); p.moveTo(...pts[0]);
  for (let i = 0; i < (closed ? n : n - 1); i++) { const [a, b, d, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; p.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, d[0], d[1]); }
  if (closed) p.closePath();
});
/** จุดบนเส้นโค้งผ่านจุด ที่ t 0…1 */
export const at = (pts, t) => { const n = pts.length - 1, f = Math.min(n - 1e-6, Math.max(0, t * n)), i = Math.floor(f), u = f - i, q = (k) => pts[Math.max(0, Math.min(n, k))], [a, b, d, e] = [q(i - 1), q(i), q(i + 1), q(i + 2)]; return [0, 1].map((k) => 0.5 * (2 * b[k] + (d[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * u ** 3)); };
/** เปลือกนอกของจุดทั้งหมด (ทำตัวของที่ยืดตามแนวลึก) */
export const hull = (pts) => { const s = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), X = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = (l) => { const r = []; for (const p of l) { while (r.length > 1 && X(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; }; const h = [...half(s), ...half(s.reverse())]; return P((p) => { h.forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); p.closePath(); }); };

// ── ลงสี ──
export function lin(c, x0, y0, x1, y1, st) { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, col]) => g.addColorStop(o, col)); return g; }
/** วาดฟุ้งนุ่ม */
export function soft(c, r, a, col, fn) { c.save(); blur(c, r); c.globalAlpha *= a; c.fillStyle = c.strokeStyle = col; c.lineCap = c.lineJoin = 'round'; fn(c); c.restore(); }
/** แสง/เงาไล่จากขอบเข้าในเนื้อ: ขยับ (x, y) ติดลบ = ลงที่ริมขวาล่าง · บวก = ริมซ้ายบน */
export function inner(c, p, x, y, r, col, a = 1) { c.save(); c.clip(p); blur(c, r); c.globalAlpha *= a; c.translate(x, y); c.fillStyle = col; const q = new Path2D(); q.rect(-5000, -5000, 10000, 10000); q.addPath(p); c.fill(q, 'evenodd'); c.restore(); }
/** รอยสีน้ำจาง ๆ ในเนื้อ (ใช้สีทึบแล้วเบลอ — ไล่สีแบบ gradient ซ้อนหลายชั้นจะเกิดลายเส้นขวางจาง ๆ) */
export function wash(c, p, [x, y, w, h], seed, cols, a = 0.2, n = 8) {
  // วาดรอยทั้งหมดลงแผ่นเล็กก่อน แล้วขยายลงครั้งเดียว (เบลอวงใหญ่ทีละรอยช้ามาก)
  const r = rng(seed), k = Math.min(1, 180 / Math.max(w, h)), [t, s] = cvs(Math.max(2, w * k), Math.max(2, h * k)); s.scale(k, k); s.translate(-x, -y);
  for (let i = 0; i < n; i++) { const R = (0.18 + r() * 0.26) * Math.max(w, h), px = x + r() * w, py = y + r() * h, sq = 0.45 + r() * 0.5, rot = (r() - 0.5) * 1.2; soft(s, R * 0.12, a * 0.92, cols[i % cols.length], (g) => g.fill(el(px, py, R * 0.84, R * 0.84 * sq, rot))); }
  c.save(); c.clip(p); c.imageSmoothingQuality = 'high'; c.drawImage(t, x, y, w, h); c.restore();
}
/**
 * ลงสีหนึ่งชิ้น · box = กรอบของทรง [x, y, w, h]
 * d/l = โทนเงา/โทนแสง · ang = ทิศแสง · sh = เงาในเนื้อ · hl = แสงในเนื้อ · edge = เส้นบางริมทรง · seed = เลขรอยสีน้ำ (0 = ไม่มี) · k = ขนาดความนุ่ม
 */
export function mat(c, p, box, col, { d = mix(col, SHADE, 0.36), l = mix(col, WHITE, 0.62), ang = 1.05, sh = 0.5, hl = 0.5, edge = 0.5, seed = 0, wa = 0.16, k = 1, deep = 0.42 } = {}) {
  const [x, y, w, h] = box, cx = x + w / 2, cy = y + h / 2, L = (Math.abs(w * Math.cos(ang)) + Math.abs(h * Math.sin(ang))) / 2, dx = Math.cos(ang) * L, dy = Math.sin(ang) * L;
  c.fillStyle = lin(c, cx - dx, cy - dy, cx + dx, cy + dy, [[0, mix(col, l, 0.5)], [0.5, col], [1, mix(col, d, deep)]]); c.fill(p);
  if (seed) wash(c, p, box, seed, [l, mix(col, d, 0.5), l, mix(col, '#FFD9A8', 0.45)], wa);
  if (sh) inner(c, p, -8 * k, -10 * k, 11 * k, d, sh * 0.62);
  if (hl) inner(c, p, 5 * k, 6 * k, 7 * k, l, hl * 0.75);
  if (edge) { inner(c, p, -1.7, -2.1, 1.2, mix(d, SHADE, 0.2), edge * 0.75); inner(c, p, 1.9, 2.4, 0.9, mix(l, WHITE, 0.6), edge * 1.3); }
}
/** เส้นพู่กันปลายเรียว (รอยพับ ตะเข็บ เส้นใบไม้) */
export function brush(c, pts, w, col, a = 1, r = 0.6, ends = [0, 0]) {
  const N = 26, L = [], R = [];
  for (let i = 0; i <= N; i++) { const t = i / N, [x, y] = at(pts, t), [x2, y2] = at(pts, Math.min(1, t + 0.01)), [x1, y1] = at(pts, Math.max(0, t - 0.01)), m = Math.hypot(x2 - x1, y2 - y1) || 1, k = Math.max(Math.sin(Math.PI * t) ** 0.6, t < 0.5 ? ends[0] : ends[1]), q = (w / 2) * k; L.push([x - ((y2 - y1) / m) * q, y + ((x2 - x1) / m) * q]); R.unshift([x + ((y2 - y1) / m) * q, y - ((x2 - x1) / m) * q]); }
  soft(c, r, a, col, (g) => g.fill(P((p) => { [...L, ...R].forEach((q, i) => (i ? p.lineTo(...q) : p.moveTo(...q))); p.closePath(); })));
}
/** แท่งกลมตามเส้น (ไม้ หู หาง ขอบ): เนื้อสี + เงาล่างขวา + แสงกลางบนซ้าย */
export function tube(c, path, w, col, { d = mix(col, SHADE, 0.36), l = mix(col, WHITE, 0.62), hl = 0.8, cap = 'round' } = {}) {
  const st = (q, W, s) => { q.lineCap = cap; q.lineJoin = 'round'; q.lineWidth = W; q.strokeStyle = s; q.stroke(path); };
  c.save(); st(c, w, mix(col, d, 0.55)); c.translate(-w * 0.045, -w * 0.055); st(c, w * 0.88, mix(col, d, 0.14)); c.restore();
  c.save(); blur(c, w * 0.09); c.translate(-w * 0.08, -w * 0.1); st(c, w * 0.56, mix(col, l, 0.35)); c.restore();
  c.save(); blur(c, w * 0.05); c.globalAlpha *= hl; c.translate(-w * 0.17, -w * 0.2); st(c, w * 0.15, l); c.restore();
}
/** เงาตกพื้น: วงกว้างจาง + เงาสัมผัสใต้ของ */
export function cast(c, x, y, rx, ry, a = 0.34, col = '#B5627E') { soft(c, ry * 0.7, a * 0.6, col, (g) => g.fill(el(x, y, rx, ry))); soft(c, ry * 0.3, a * 0.8, col, (g) => g.fill(el(x, y - ry * 0.1, rx * 0.84, ry * 0.5))); }
/** ลบเนื้อภาพในทรง */
export const cut = (c, p) => { c.save(); c.globalCompositeOperation = 'destination-out'; c.fill(p); c.restore(); };
export const inside = (c, p, fn) => { c.save(); c.clip(p); fn(c); c.restore(); };

// ── ลายที่ใช้ซ้ำ ──
/** อุ้งเท้าแมวตั้งตรง กว้างราว 29·s (ทรงเดียวกับปุ่มเกมเพลง) */
export const PAW = P((p) => {
  p.moveTo(0, -2.2); p.bezierCurveTo(3.9, -2.2, 6, 0.6, 8.1, 3.4); p.bezierCurveTo(10.9, 7.1, 9.5, 12, 5.5, 12); p.bezierCurveTo(3.2, 12, 2.1, 10.7, 0, 10.7); p.bezierCurveTo(-2.1, 10.7, -3.2, 12, -5.5, 12); p.bezierCurveTo(-9.5, 12, -10.9, 7.1, -8.1, 3.4); p.bezierCurveTo(-6, 0.6, -3.9, -2.2, 0, -2.2); p.closePath();
  for (const s of [-1, 1]) for (const [x, y, rx, ry, r] of [[11.3, -1.9, 3.25, 4.5, 0.4], [4.55, -8.6, 3.5, 4.9, 0.13]]) { const a = r * s; p.moveTo(x * s + rx * Math.cos(a), y + rx * Math.sin(a)); p.ellipse(x * s, y, rx, ry, a, 0, TAU); p.closePath(); }
});
export function paw(c, x, y, s, col, a = 1, rot = 0, sy = 1) { c.save(); c.translate(x, y); c.scale(1, sy); c.rotate(rot); c.scale(s, s); c.globalAlpha *= a; c.fillStyle = col; c.fill(PAW); c.restore(); }
/** ไหมพรม: ก้อนกลม พันเป็นมัดสามทิศ + ปลายไหมม้วน (tail: จุดของหางไหม นับจากกลางก้อน) */
export function yarn(c, x, y, r, col, { tail = null, turn = 0, shadow = 0.34 } = {}) {
  const d = mix(col, SHADE, 0.42), l = mix(col, WHITE, 0.6), ball = el(x, y, r);
  if (shadow) cast(c, x + r * 0.06, y + r * 0.94, r * 1.02, r * 0.2, shadow);
  if (tail) tube(c, curve(tail.map(([a, b]) => [x + a * r, y + b * r])), r * 0.13, col);
  mat(c, ball, [x - r, y - r, r * 2, r * 2], col, { sh: 0.75, hl: 0.4, k: r / 60 });
  inside(c, ball, () => {
    c.translate(x, y); c.rotate(turn);
    for (const [rot, off, n, gap] of [[-0.55, -0.62, 6, 0.17], [0.95, -0.5, 6, 0.17], [0.16, 0.12, 7, 0.135]]) {
      c.save(); c.rotate(rot);
      // มัดไหม: พื้นมัดสีอ่อนกว่า แล้วขีดร่องระหว่างเส้น
      const y0 = off * r, y1 = (off + n * gap) * r, band = P((p) => { p.moveTo(-r * 1.2, y0); p.quadraticCurveTo(0, y0 - r * 0.34, r * 1.2, y0); p.lineTo(r * 1.2, y1); p.quadraticCurveTo(0, y1 - r * 0.34, -r * 1.2, y1); p.closePath(); });
      soft(c, r * 0.05, 0.4, d, (g) => { g.lineWidth = r * 0.09; g.stroke(band); }); c.fillStyle = lin(c, 0, y0 - r * 0.2, 0, y1, [[0, mix(col, l, 0.55)], [0.6, col], [1, mix(col, d, 0.22)]]); c.fill(band);
      for (let i = 1; i < n; i++) { const v = y0 + i * gap * r; c.lineCap = 'round'; c.strokeStyle = rgba(d, 0.42); c.lineWidth = r * 0.022; c.beginPath(); c.moveTo(-r * 1.2, v); c.quadraticCurveTo(0, v - r * 0.34, r * 1.2, v); c.stroke(); c.strokeStyle = rgba(l, 0.55); c.lineWidth = r * 0.02; c.beginPath(); c.moveTo(-r * 1.2, v + r * 0.03); c.quadraticCurveTo(0, v - r * 0.31, r * 1.2, v + r * 0.03); c.stroke(); }
      c.restore();
    }
  });
  inner(c, ball, -r * 0.16, -r * 0.2, r * 0.2, d, 0.55); inner(c, ball, r * 0.05, r * 0.06, r * 0.05, WHITE, 0.45);
  soft(c, r * 0.12, 0.45, WHITE, (g) => g.fill(el(x - r * 0.38, y - r * 0.46, r * 0.26, r * 0.16, -0.6)));
}
/** ใบไม้ใบเดียวจากก้าน (x, y) ชี้ไปทาง rot ยาว L */
export function leaf(c, x, y, L, rot, col, fat = 0.42) {
  const d = mix(col, '#3F7F6A', 0.45), l = mix(col, '#FFFFE8', 0.55); c.save(); c.translate(x, y); c.rotate(rot);
  const p = P((q) => { q.moveTo(0, 0); q.bezierCurveTo(-L * fat * 0.5, -L * fat * 1.05, L * 0.62, -L * fat * 1.1, L, 0); q.bezierCurveTo(L * 0.66, L * fat * 1.02, -L * fat * 0.4, L * fat * 1.0, 0, 0); });
  mat(c, p, [-L * 0.1, -L * fat, L * 1.1, L * fat * 2], col, { d, l, ang: 1.05 - rot, sh: 0.35, hl: 0.35, edge: 0.35, k: L / 60, deep: 0.35 });
  brush(c, [[L * 0.04, 0], [L * 0.5, -L * 0.03], [L * 0.9, 0]], L * 0.045, l, 0.8, 0.4); for (const s of [-1, 1]) for (const k of [0.3, 0.52]) brush(c, [[L * k, -L * 0.02], [L * (k + 0.12), s * L * fat * 0.32], [L * (k + 0.2), s * L * fat * 0.55]], L * 0.03, l, 0.5, 0.4);
  c.restore();
}
