/**
 * วาดไฟล์ SVG ของนักวาดสด ๆ จากเส้นในไฟล์ (ไม่อบเป็นภาพ) → ดัดเส้นได้ทุกเฟรม ปลายเปลือก/ขา/หางจึงโค้งพลิ้วต่อเนื่อง ไม่ใช่หมุนทั้งแผ่น
 *   readSvg(text)                     แยกทุกกลุ่มในไฟล์เป็นชุดเส้น { id: [เส้น] } (ไฟล์ต้นฉบับไม่ถูกแก้)
 *   paint(ctx, shapes, warp, lw)      วาดชุดเส้น · warp(x, y) → [x, y] = ที่ใหม่ของแต่ละจุด (พิกัดเดียวกับในไฟล์) · lw = คูณความหนาเส้นขอบ · ink = เปลี่ยนสีเส้น
 *   bend(...) / swirl(...)            สูตรดัดสำเร็จรูป: โค้งตามแนวยาว / หมุนรอบข้อต่อโดยค่อย ๆ แรงขึ้นไปทางปลาย
 * รองรับเฉพาะที่ไฟล์ชุดนี้ใช้: คำสั่ง M L Q C Z ตัวใหญ่ สีเดียว/ไล่สีเส้นตรง/ไล่สีวงกลม
 */
const num = (el, k, d = 0) => { const v = el.getAttribute(k); return v == null ? d : v.endsWith('%') ? parseFloat(v) / 100 : +v; };
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], LONG = 70;

/** d → [['M', จุด] | ['C', จุด, จุด, จุด] | ['Z']] ท่อนยาวแบ่งครึ่งก่อน ดัดแล้วจะได้โค้งเนียน */
function readPath(d) {
  const out = [], tok = d.match(/[MLQCZ]|-?\d*\.?\d+/g); let i = 0, op = '', p = [0, 0], s = p; const pt = () => [+tok[i++], +tok[i++]];
  const cut = (a, b, c, e) => {
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]) + Math.hypot(e[0] - c[0], e[1] - c[1]) < LONG) return out.push(['C', b, c, e]);
    const ab = mid(a, b), bc = mid(b, c), ce = mid(c, e), l = mid(ab, bc), r = mid(bc, ce), m = mid(l, r); cut(a, ab, l, m); cut(m, r, ce, e);
  };
  const third = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  while (i < tok.length) {
    if (/[A-Z]/.test(tok[i])) op = tok[i++];
    if (op === 'Z') { out.push(['Z']); p = s; continue; }
    if (op === 'M') { p = s = pt(); out.push(['M', p]); op = 'L'; continue; }
    if (op === 'C') { const b = pt(), c = pt(), e = pt(); cut(p, b, c, e); p = e; } else if (op === 'Q') { const q = pt(), e = pt(); cut(p, third(p, q, 2 / 3), third(e, q, 2 / 3), e); p = e; } else { const e = pt(); cut(p, third(p, e, 1 / 3), third(p, e, 2 / 3), e); p = e; }
  }
  return out;
}
/** กรอบจริงของเส้น (ไล่สีแบบเทียบกรอบต้องใช้) */
function boxOf(seg) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, p; const add = (x, y) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); };
  for (const [op, a, b, c] of seg) { if (op === 'M') add(...(p = a)); else if (op === 'C') { for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; add(p[0] * w[0] + a[0] * w[1] + b[0] * w[2] + c[0] * w[3], p[1] * w[0] + a[1] * w[1] + b[1] * w[2] + c[1] * w[3]); } p = c; } }
  return [x1 - x0, 0, 0, y1 - y0, x0, y0];
}
const pen = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;
function readGrad(el) {
  const lin = el.localName === 'linearGradient', user = el.getAttribute('gradientUnits') === 'userSpaceOnUse', g = lin ? pen.createLinearGradient(num(el, 'x1'), num(el, 'y1'), num(el, 'x2', user ? 0 : 1), num(el, 'y2')) : pen.createRadialGradient(num(el, 'cx'), num(el, 'cy'), 0, num(el, 'cx'), num(el, 'cy'), num(el, 'r', 0.5));
  for (const s of el.querySelectorAll('stop')) { const [r, gg, b] = s.getAttribute('stop-color').match(/\w\w/g).map((v) => parseInt(v, 16)); g.addColorStop(num(s, 'offset'), `rgba(${r},${gg},${b},${num(s, 'stop-opacity', 1)})`); }
  const t = el.getAttribute('gradientTransform'), n = (k) => t?.match(new RegExp(k + '\\(([^)]+)'))?.[1].split(/[\s,]+/).map(Number), m = n('translate'), z = n('scale');
  return { g, m: t ? [z?.[0] ?? 1, 0, 0, z?.[1] ?? z?.[0] ?? 1, m?.[0] ?? 0, m?.[1] ?? 0] : null, box: !user };
}
export function readSvg(text) {
  const root = new DOMParser().parseFromString(text.replace(/^\uFEFF/, ''), 'image/svg+xml').documentElement, grad = {}, out = {};
  for (const el of root.querySelectorAll('linearGradient,radialGradient')) grad[el.id] = readGrad(el);
  for (const el of root.querySelectorAll('g[id]')) {
    const list = [...el.children].filter((q) => q.localName === 'path').map((q) => {
      const seg = readPath(q.getAttribute('d')), f = q.getAttribute('fill'), id = f?.match(/#([\w-]+)\)/)?.[1], G = id && grad[id], st = q.getAttribute('stroke');
      return { seg, fill: f === 'none' ? null : G ? G.g : f, m: G ? (G.box ? boxOf(seg) : G.m) : null, line: st && st !== 'none' ? st : null, lw: num(q, 'stroke-width', 1), a: num(q, 'opacity', 1) };
    });
    if (list.length) out[el.id] = list;
  }
  return out;
}

export function trace(c, seg, warp) {
  c.beginPath();
  for (const [op, a, b, e] of seg) {
    if (op === 'Z') c.closePath();
    else if (op === 'M') { const p = warp ? warp(a[0], a[1]) : a; c.moveTo(p[0], p[1]); }
    else if (warp) { const p = warp(a[0], a[1]), q = warp(b[0], b[1]), r = warp(e[0], e[1]); c.bezierCurveTo(p[0], p[1], q[0], q[1], r[0], r[1]); } else c.bezierCurveTo(a[0], a[1], b[0], b[1], e[0], e[1]);
  }
}
export function paint(c, shapes, warp = null, lw = 1, ink = null) {
  for (const s of shapes) {
    trace(c, s.seg, warp); const a = c.globalAlpha; if (s.a < 1) c.globalAlpha = a * s.a;
    if (s.fill) { c.fillStyle = s.fill; if (s.m) { c.save(); c.transform(...s.m); c.fill(); c.restore(); } else c.fill(); }
    if (s.line) { c.strokeStyle = ink || s.line; c.lineWidth = s.lw * lw; c.stroke(); }
    if (s.a < 1) c.globalAlpha = a;
  }
}

/** ดัดส่วนที่อยู่ใต้ y0 ให้โค้ง: ปลาย (ห่าง long) เอียงไป tip เรเดียน (บวก = ปลายไปทางขวา) · wave = คลื่นพลิ้ว · ที่โคนไม่ขยับเลยจึงต่อกับตัวสนิท */
export function bend(x0, y0, long, tip, wave = 0, phase = 0) {
  if (Math.abs(tip) < 1e-3 && Math.abs(wave) < 1e-3) return null;
  const N = 14, h = (long * 1.15) / N, X = [x0], Y = [y0], A = [0]; for (let i = 1; i <= N; i++) { const u = i / N, a = tip * u ** 1.25 + wave * u * Math.sin(phase - u * 3.2), m = (a + A[i - 1]) / 2; A.push(a); X.push(X[i - 1] + Math.sin(m) * h); Y.push(Y[i - 1] + Math.cos(m) * h); }
  return (x, y) => { if (y <= y0) return [x, y]; const u = Math.min(N - 1e-6, (y - y0) / h), i = Math.floor(u), k = u - i, a = A[i] + (A[i + 1] - A[i]) * k, d = x - x0; return [X[i] + (X[i + 1] - X[i]) * k + Math.cos(a) * d, Y[i] + (Y[i + 1] - Y[i]) * k - Math.sin(a) * d]; };
}
/** หมุนรอบ (px, py) rot เรเดียน · w(x, y) = แรงแค่ไหนที่จุดนั้น (0..1) */
export function swirl(px, py, rot, w) {
  if (Math.abs(rot) < 1e-3) return null;
  return (x, y) => { const k = w(x, y); if (k <= 0) return [x, y]; const a = rot * k, c = Math.cos(a), s = Math.sin(a), dx = x - px, dy = y - py; return [px + dx * c - dy * s, py + dx * s + dy * c]; };
}
/** น้ำหนักสำหรับ swirl: 0 ที่ระยะ a จากข้อต่อ → 1 ที่ระยะ b */
export const far = (px, py, a, b) => (x, y) => { const k = Math.max(0, Math.min(1, (Math.hypot(x - px, y - py) - a) / (b - a))); return k * k * (3 - 2 * k); };
