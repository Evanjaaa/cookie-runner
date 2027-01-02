// src/town/plan/props/kit.js
// ─────────────────────────────────────────────────────────────
// เครื่องมือวาดของประดับฉาก 35 ชิ้น (ผู้ใช้ 26 ธ.ค. 2026) — ใช้ร่วมกันใน grass / flowers / water / path / stones
//   ทุกชิ้นวาดด้วยพิกัดของแผ่นตัวอย่าง (1536×1024) แล้วย่อด้วย K เป็นหน่วยเมือง · อบเป็นภาพครั้งเดียว (decor.js)
//   ไม่มีเส้นขอบตัด: ชิ้นแยกกันด้วยเงาที่ทอดบนของข้างใต้ + ขอบล่างเข้มนุ่ม + ขอบบนรับแสง ทั้งหมดอยู่ในรูป
// ─────────────────────────────────────────────────────────────
import { TAU, G, P, E, inside, catShape } from '../../cafe/parts.js';
export { TAU, G, P, E, inside };

/** ของหนึ่งชิ้น: K = ย่อเหลือกี่เท่า · (cx, by) = จุดบนแผ่นตัวอย่างที่เป็นกลางโคน · [x0, y0, x1, y1] = กรอบบนแผ่น */
export const art = (K, cx, by, [x0, y0, x1, y1], draw, o = {}) => ({
  box: [(x0 - cx) * K - 2, (y0 - by) * K - 2, (x1 - x0) * K + 4, (y1 - y0) * K + 4],
  draw(c) { c.scale(K, K); c.translate(-cx, -by); draw(c); }, K, ...o,
});
export const rnd = (seed) => { let s = seed * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
const shapeOf = (d) => (typeof d === 'string' ? new Path2D(d) : d);
/** เนื้อชิ้นหนึ่ง: เงาทอดบนของที่วาดไว้แล้ว → สี → ขอบล่างเข้ม + ขอบบนสว่าง (ในรูป) */
export function solid(c, d, fill, { sh = '44,88,34', ao = 0.34, aw = 4.6, lo = 0.3, lw = 6, hi = 0.5, hw = 3.4, hc = '255,255,255' } = {}) {
  const p = shapeOf(d);
  c.lineJoin = c.lineCap = 'round';
  if (ao) { c.save(); c.globalCompositeOperation = 'source-atop'; c.translate(0, aw * 0.35); c.strokeStyle = `rgba(${sh},${ao / 4})`; for (const w of [2.6, 1.9, 1.2, 0.6]) { c.lineWidth = aw * w; c.stroke(p); } c.restore(); }
  c.fillStyle = fill; c.fill(p);
  inside(c, p, () => {
    const rim = (dx, dy, col, w) => { c.save(); c.translate(dx, dy); c.strokeStyle = col; for (const v of [w * 1.9, w * 0.9]) { c.lineWidth = v; c.stroke(p); } c.restore(); };
    if (lo) rim(-lw * 0.18, -lw * 0.42, `rgba(${sh},${lo / 2})`, lw);
    if (hi) rim(hw * 0.45, hw * 0.95, `rgba(${hc},${hi / 2})`, hw);
  });
  return p;
}
/** เงาที่พื้น (นุ่มขอบ) */
export function ground(c, x, y, rx, ry, a = 0.24, col = '70,45,90') {
  c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0.2, 0, 0, 1);
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.62, `rgba(${col},${a * 0.6})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore();
}
/** แต้มแสงเนื้อเงา (ต้องอยู่ในรูปเสมอ) */
export const gloss = (c, x, y, rx, ry, rot = 0, a = 0.62, col = '255,253,214') => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); const g = c.createRadialGradient(-0.2, -0.25, 0.1, 0, 0, 1); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.72, `rgba(${col},${a * 0.8})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); };

/** แถบตามเส้นโค้ง [โคน, จุดดัด, ปลาย] กว้างตาม f(u) */
export function ribbon([x0, y0, cx, cy, x1, y1], f, n = 22) {
  const L = [], R = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, v = 1 - u, x = v * v * x0 + 2 * v * u * cx + u * u * x1, y = v * v * y0 + 2 * v * u * cy + u * u * y1;
    let dx = 2 * v * (cx - x0) + 2 * u * (x1 - cx), dy = 2 * v * (cy - y0) + 2 * u * (y1 - cy); const k = Math.hypot(dx, dy) || 1; dx /= k; dy /= k;
    const w = f(u) / 2; L.push([x + dy * w, y - dx * w]); R.push([x - dy * w, y + dx * w]);
  }
  const p = new Path2D(), a = [...L, ...R.reverse()]; a.forEach(([x, y], i) => p[i ? 'lineTo' : 'moveTo'](x, y)); p.closePath(); return p;
}

// ── เขียว ─────────────────────────────────────────────────────
/** โทนใบ [ปลาย/รับแสง, กลาง, โคน/ในเงา] 0 อ่อน → 3 เข้ม */
export const TONE = [['#DBEB86', '#B3D660', '#83B54A'], ['#C4DF6E', '#98C653', '#6AA143'], ['#A0C95B', '#77AC48', '#4F8A3E'], ['#7DB04D', '#578F42', '#3B7340']];
/** ใบหญ้าเรียว: โคน (x, y) กว้าง w → ปลาย (tx, ty) · bx, by = จุดดัด (ไม่ใส่ = พุ่งขึ้นก่อนแล้วค่อยเอนออก) */
export function blade(c, x, y, tx, ty, w, tone = 1, bx = x + (tx - x) * 0.3, by = ty + (y - ty) * 0.34) {
  const [a, b, d] = TONE[tone], p = ribbon([x, y, bx, by, tx, ty], (u) => w * (1 - u ** 1.7) + 1.2);
  solid(c, p, G(c, tx, ty, x, y, a, [0.42, b], d), { ao: 0.36, aw: 4, lo: 0.22, lw: 5, hi: 0.34, hw: 3 });
  inside(c, p, () => { c.strokeStyle = 'rgba(244,255,190,.34)'; c.lineWidth = Math.max(1.6, w * 0.09); c.beginPath(); c.moveTo(x - w * 0.1, y); c.quadraticCurveTo(bx - w * 0.08, by, tx, ty); c.stroke(); });
}
/** ใบกว้างปลายแหลม (มีเส้นกลางใบ): สันใบ [โคน, จุดดัด, ปลาย] กว้างสุด w */
export function leafy(c, s, w, tone = 1, { tones = TONE[tone], rib = 0.45, base = 0.16, ao = 0.34 } = {}) {
  const [a, b, d] = tones, [x0, y0, cx, cy, x1, y1] = s, p = ribbon(s, (u) => w * Math.max(base * (1 - u) ** 0.6, Math.sin(Math.PI * Math.min(1, u ** 0.86)) ** 0.82) + 0.8, 28);
  solid(c, p, G(c, x1, y1, x0, y0, a, [0.45, b], d), { ao, aw: 4, lo: 0.26, lw: 5.5, hi: 0.34, hw: 3 });
  inside(c, p, () => {
    const side = ribbon(s, () => 0.01), dir = x1 >= x0 ? 1 : -1; void side;   // ครึ่งใบด้านล่างอยู่ในเงา
    c.save(); c.globalAlpha = 0.24; c.translate(-dir * w * 0.02, w * 0.27); c.strokeStyle = d; c.lineWidth = w * 0.5; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke(); c.restore();
    if (rib) { const q = ribbon(s, (u) => Math.max(1.1, w * 0.075) * (1 - u * 0.8)); P(c, q, `rgba(66,104,36,${rib})`); c.save(); c.translate(-0.6, -Math.max(1.2, w * 0.05)); P(c, q, 'rgba(250,255,206,.3)'); c.restore(); }
  });
}
/** ใบเล็กมน: โคน (x, y) ชี้ deg ยาว len */
export const leaflet = (c, x, y, deg, len, tone = 1, fat = 0.46, ao = 0.34) => { const a = (deg * Math.PI) / 180, X = x + Math.cos(a) * len, Y = y + Math.sin(a) * len; leafy(c, [x, y, (x + X) / 2 + Math.sin(a) * len * 0.1, (y + Y) / 2 - Math.abs(Math.cos(a)) * len * 0.1, X, Y], len * fat, tone, { rib: 0.36, ao }); };
/** ก้าน: เส้นโค้งหนา w */
export function stem(c, s, w, tone = 1) { const [a, b, d] = TONE[tone]; solid(c, ribbon(s, () => w), G(c, s[0] - w, 0, s[0] + w, 0, a, b, d), { ao: 0.3, aw: 3.4, lo: 0.24, lw: 3.4, hi: 0.3, hw: 2 }); }

/** รูปก้อนเมฆ: จุดหยัก [x, y] ตามเข็มนาฬิกา ต่อกันด้วยโค้งป่องออก · k = ความป่อง (0.5 = ครึ่งวงกลม) */
export function cloud(pts, k = 0.56) {
  let d = `M${pts[0]}`; for (let i = 1; i <= pts.length; i++) { const a = pts[i - 1], b = pts[i % pts.length], r = Math.hypot(b[0] - a[0], b[1] - a[1]) * k; d += ` A${r} ${r} 0 0 1 ${b[0]} ${b[1]}`; } return d + 'Z';
}
/** พุ่มไม้: outline = รูปทรง · edge = จุดหยักของขอบล่างส่วนที่โดนแดด (ขวา → ซ้าย) · top = ขอบบนของพุ่ม */
export function shrub(c, outline, edge, top, floor, { seed = 1, dabs = 60, box } = {}) {
  const p = shapeOf(outline), [x0, x1] = box, r = rnd(seed);
  solid(c, p, G(c, 0, top, 0, floor, '#86B94F', [0.6, '#6CA347'], '#4C8540'), { ao: 0.4, aw: 8, lo: 0, hi: 0 });
  inside(c, p, () => {
    let d = `M${x0 - 20} ${top - 30} L${x1 + 20} ${top - 30} L${edge[0]}`;
    for (let i = 1; i < edge.length; i++) { const a = edge[i - 1], b = edge[i], q = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.6; d += ` A${q} ${q} 0 0 1 ${b[0]} ${b[1]}`; }
    const lit = new Path2D(d + 'Z');
    c.save(); c.translate(0, 5); P(c, lit, 'rgba(48,92,40,.16)'); c.restore();
    P(c, lit, G(c, x0, top, x0 + (x1 - x0) * 0.35, floor, '#DDED86', [0.34, '#C0DD69'], [0.75, '#9CC954'], '#86B94C'));
    // กลุ่มใบ: แต้มใบเล็กจาง ๆ ให้เป็นพุ่มไม้จริง ไม่เรียบเป็นวุ้น
    for (let i = 0; i < dabs; i++) {
      const u = r(), v = r(), x = x0 + u * (x1 - x0), y = top + v * (floor - top), s = 0.8 + r() * 0.7, up = v < 0.5;
      c.save(); c.translate(x, y); c.rotate(r() * 2.4 - 1.2); c.scale(s, s); c.globalAlpha = up ? 0.27 : 0.2; P(c, 'M-9 3 C-8 -5 -1 -8 9 -4 C6 5 -2 8 -9 3Z', up ? '#EDF7A6' : '#3F7A3A'); c.restore();
    }
    const g = c.createRadialGradient(x0 + (x1 - x0) * 0.32, top + (floor - top) * 0.2, 0, x0 + (x1 - x0) * 0.32, top + (floor - top) * 0.2, (x1 - x0) * 0.6); g.addColorStop(0, 'rgba(255,255,214,.36)'); g.addColorStop(1, 'rgba(255,255,214,0)'); c.fillStyle = g; c.fillRect(x0 - 40, top - 40, x1 - x0 + 80, floor - top + 80);
    c.save(); c.translate(-2, -4); c.strokeStyle = 'rgba(38,82,40,.16)'; for (const w of [17, 8]) { c.lineWidth = w; c.stroke(p); } c.restore();
    c.save(); c.translate(2.4, 5); c.strokeStyle = 'rgba(250,255,206,.3)'; for (const w of [8, 3.4]) { c.lineWidth = w; c.stroke(p); } c.restore();
  });
  return p;
}

// ── ดอก ───────────────────────────────────────────────────────
/** กลีบหน่วย (โคนกลางดอก ปลายชี้ขึ้น ยาว 1) w = ครึ่งความกว้าง · dip = รอยบุ๋มที่ปลาย */
export const petal = (w, dip = 0.03, neck = 0.3) => `M0 .02 C${-w * neck} -.12 ${-w * 1.12} -.42 ${-w} -.72 C${-w * 0.9} -.96 ${-w * 0.36} -1.05 0 ${-1 + dip} C${w * 0.36} -1.05 ${w * 0.9} -.96 ${w} -.72 C${w * 1.12} -.42 ${w * neck} -.12 0 .02Z`;
const cache = new Map(), path2 = (d) => { let p = cache.get(d); if (!p) cache.set(d, (p = new Path2D(d))); return p; };
/**
 * ดอกบาน: กลาง (x, y) รัศมี r · at = มุมกลีบ (องศา 0 = ขึ้น) หรือจำนวนกลีบ · cols = [ปลาย, เนื้อ, โคน] · sh = สีเงา "r,g,b"
 *   sy = แบน (ดอกเอียง) · tilt = เอียงทั้งดอก (เรเดียน) · eye(c) = เกสร (หน่วยรัศมีดอก) · ray = สีเส้นกลีบ
 */
export function bloom(c, x, y, r, { at = 5, d = petal(0.5), cols, sh, sy = 1, tilt = 0, rot = 0, eye, ray, ao = 0.34, off = 0 } = {}) {
  const list = Array.isArray(at) ? at : Array.from({ length: at }, (_, i) => rot + (i * 360) / at), p = path2(d);
  c.save(); c.translate(x, y);
  c.save(); c.globalCompositeOperation = 'source-atop'; const s = c.createRadialGradient(0, r * 0.16 * sy, r * 0.5, 0, r * 0.16 * sy, r * 1.14); s.addColorStop(0, 'rgba(50,56,72,.34)'); s.addColorStop(1, 'rgba(50,56,72,0)'); c.fillStyle = s; c.beginPath(); c.arc(0, r * 0.16 * sy, r * 1.14, 0, TAU); c.fill(); c.restore();
  c.rotate(tilt); c.scale(r, r * sy); c.lineJoin = c.lineCap = 'round';
  const g = c.createRadialGradient(0, 0, 0.08, 0, 0, 1.02); g.addColorStop(0, cols[2]); g.addColorStop(0.36, cols[1]); g.addColorStop(0.8, cols[0]); g.addColorStop(1, cols[0]);
  for (const a of list) {
    c.save(); c.rotate((a * Math.PI) / 180); c.translate(0, -off);
    c.save(); c.globalCompositeOperation = 'source-atop'; c.strokeStyle = `rgba(${sh},${ao / 2})`; for (const w of [0.15, 0.07]) { c.lineWidth = w; c.stroke(p); } c.restore();
    c.fillStyle = g; c.fill(p);
    c.save(); c.clip(p);
    if (ray) { c.strokeStyle = ray; c.lineWidth = 0.035; for (const k of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(k * 0.1, -0.2); c.quadraticCurveTo(k * 0.26, -0.4, k * 0.42, -0.66 + Math.abs(k) * 0.12); c.stroke(); } }
    c.strokeStyle = `rgba(${sh},.12)`; c.lineWidth = 0.12; c.stroke(p); c.translate(0.02, 0.03); c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 0.05; c.stroke(p); c.restore();
    c.restore();
  }
  if (eye) { c.save(); E(c, 0, 0.05, 0.36, 0.36, `rgba(${sh},.16)`); eye(c); c.restore(); }
  c.restore();
}
/** เกสรกลมสีทอง (หน่วยรัศมีดอก) */
export const gold = (r, cols = ['#FFE38C', '#FFC24A', '#EF9B2B']) => (c) => { E(c, 0, 0.03, r * 1.04, r * 1.04, 'rgba(176,96,20,.35)'); c.fillStyle = G(c, -r * 0.4, -r, r * 0.4, r, ...cols); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); E(c, -r * 0.3, -r * 0.36, r * 0.36, r * 0.22, 'rgba(255,250,214,.7)', -0.4); };
export const WHITE = { cols: ['#FFFEF8', '#FFF8E6', '#F3E0B4'], sh: '150,116,66' }, PINKY = { cols: ['#FFD3DA', '#FDB6C3', '#F08FA3'], sh: '176,62,88' };
/** กลีบกลมกว้างใกล้ปลาย (ดอกห้ากลีบ — ร่องระหว่างกลีบเห็นชัด) */
export const ROUND = 'M0 .02 C-.12 -.08 -.45 -.32 -.46 -.63 C-.46 -.87 -.26 -1.01 0 -1.01 C.26 -1.01 .46 -.87 .46 -.63 C.45 -.32 .12 -.08 0 .02Z';
/** ดอกเล็กห้ากลีบกลม */
export const posy = (c, x, y, r, col = WHITE, rot = 0, eye = 0.26) => bloom(c, x, y, r, { at: 5, d: ROUND, rot, eye: gold(eye), ...col });
/** กลุ่มใบมน + ดอกขาวที่โคนเสา (ของประดับทางเดินหลายชิ้นใช้ร่วมกัน) · f = กลับด้าน */
export function foot(c, x, y, s = 1, f = 1) {
  c.save(); c.translate(x, y); c.scale(s * f, s);
  for (const [a, b, deg, len, t] of [[4, -4, -78, 60, 2], [-6, -4, -118, 58, 1], [10, -4, -38, 54, 1], [-10, -2, -156, 58, 1], [14, 0, -10, 50, 2], [-16, 4, 176, 50, 0], [2, 4, 160, 32, 0], [8, 4, 14, 38, 0]]) leaflet(c, a, b, deg, len, t, 0.56);
  posy(c, 0, -24, 21, WHITE, 8, 0.27); c.restore();
}
/** ตราหัวแมว */
export const emblem = (c, x, y, s, col, edge) => { c.save(); c.translate(x, y); c.scale(s, s); if (edge) { c.save(); c.translate(0, 0.7); P(c, catShape, edge); c.restore(); } P(c, catShape, col); c.restore(); };
/** กิ่งใบเล็กที่เพนต์บนกระถาง: โคน (x, y) เอนไปทาง f */
export function sprig(c, x, y, s, f = 1, col = '#8FB04E', dark = '#6E8F3C') {
  c.save(); c.translate(x, y); c.scale(s * f, s); c.lineCap = 'round'; P(c, 'M0 0 Q6 -16 22 -30', null, dark, 2.6);
  for (const [a, b, r, k] of [[4, -10, -2.5, 1], [9, -17, -0.25, 1], [13, -22, -2.35, 1], [22, -31, -0.95, 1.1]]) { c.save(); c.translate(a, b); c.rotate(r); c.scale(k, k); P(c, 'M0 0 C4 -7 12 -8 17 0 C12 7 4 6 0 0Z', G(c, 0, -5, 0, 5, col, dark)); c.restore(); }
  c.restore();
}
