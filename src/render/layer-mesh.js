// ดัดชั้นเสื้อผ้าแบบ "วาดครั้งเดียว" — ผู้ใช้ 15 ธ.ค. 2026: "จัดลายเส้นให้ชัดขึ้น" + "ถ้ากระตุก…"
// ─────────────────────────────────────────────────────────────
// ปัญหาเดิม (layer-edit.js applyOp): แต่ละขั้นย้าย/ดัดวาดภาพใหม่ทับแผ่นเดิมทีละขั้น — กระโปรงมีถึง 11 ขั้น = ภาพถูกเกลี่ย 11 รอบ เส้นจึงเบลอ
//   + ตัดภาพเป็นสามเหลี่ยมพันกว่าชิ้นต่อขั้น (ช้า · มีเส้นจาง ๆ ตามรอยต่อ) + ขั้นที่พาชิ้นออกนอกจอแล้วพากลับ ทำให้ชิ้นขาด
// วิธีนี้: เอา "ตำแหน่ง" ไปผ่านทุกขั้นแทนภาพ — ตาข่ายถี่คลุมชั้น แต่ละจุดจำว่ามาจากไหนของภาพต้นฉบับ (s) แล้วเดินผ่านขั้นแก้ทั้งหมดจนถึงที่สุดท้าย (d)
//   → วาดภาพต้นฉบับลงที่สุดท้ายครั้งเดียวด้วยการ์ดจอ (WebGL2) · รูปทรงเท่าเดิม เส้นคมเท่าภาพต้นฉบับ ไม่มีรอยต่อ
// ตาข่ายคิดครั้งเดียวต่อชุดการแก้ (จำไว้) — ตอนเล่นเหลือแค่วาดชั้น 1 ครั้ง + การ์ดจอ 1 ครั้ง
// ใช้ได้เมื่อทุกขั้นเป็นเรื่องตำแหน่ง (xf / warp / cut / keep) · มีเติมสี/แปรง หรือเครื่องไม่มี WebGL2 = คืน false ให้ layer-edit.js ทำแบบเดิม

/** ขั้นที่ตัววาดนี้ทำได้ */
const GEO = new Set(['xf', 'warp', 'cut', 'keep', 'tag']);
export const meshable = (ops) => ops.every((o) => GEO.has(o.k) && (o.k === 'tag' || o.p?.length >= 6));

// ── ตาข่าย ──
/** จุดอยู่ในเส้นแลสโซ่ไหม (nonzero แบบเดียวกับ clip/fill ของผ้าใบ) */
function inLasso(p, x, y) {
  let w = 0;
  const n = p.length;
  for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
    const ay = p[j + 1], by = p[i + 1];
    if ((ay <= y) === (by <= y)) continue;
    const cr = (p[i] - p[j]) * (y - ay) - (x - p[j]) * (by - ay);
    if (by > ay) { if (cr > 0) w++; } else if (cr < 0) w--;
  }
  return w !== 0;
}
/** ขยายเส้นแลสโซ่ออก g หน่วย (ชั้นแยก 'keep' เหลื่อมรูของต้นทางนิดเดียว กันเห็นรอยแยก) */
function growLasso(p, g) {
  const n = p.length, out = [];
  let area = 0;
  for (let i = 0, j = n - 2; i < n; j = i, i += 2) area += p[j] * p[i + 1] - p[i] * p[j + 1];
  const sg = area > 0 ? 1 : -1;
  for (let i = 0; i < n; i += 2) {
    const a = (i + n - 2) % n, b = (i + 2) % n;
    let nx = p[b + 1] - p[a + 1], ny = p[a] - p[b];
    const l = Math.hypot(nx, ny) || 1;
    out.push(p[i] + (nx / l) * g * sg, p[i + 1] + (ny / l) * g * sg);
  }
  return out;
}
/**
 * ตาข่าย { x, y (ที่อยู่ตอนนี้), u, v (มาจากไหนของชั้นต้นฉบับ) · พิกัดแก้ · tri = ดัชนีสามเหลี่ยม ล่าง → บน }
 * สามเหลี่ยมที่คร่อมเส้นแลสโซ่ถูกตัดตรงเส้นพอดี (ในเส้น/นอกเส้นแยกกันไปคนละที่ได้)
 */
function gridMesh([x0, y0, x1, y1]) {
  const cell = Math.max(7, Math.max(x1 - x0, y1 - y0) / 64), nx = Math.ceil((x1 - x0) / cell), ny = Math.ceil((y1 - y0) / cell);
  const m = { x: [], y: [], u: [], v: [], tri: [] };
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const X = x0 + ((x1 - x0) * i) / nx, Y = y0 + ((y1 - y0) * j) / ny;
    m.x.push(X); m.y.push(Y); m.u.push(X); m.v.push(Y);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; m.tri.push(k, k + 1, k + nx + 2, k, k + nx + 2, k + nx + 1); }
  return m;
}
/** เส้น (a → b) ผ่านเข้าไปในรูปนูน poly ไหม (แตะขอบเฉย ๆ ไม่นับ) */
function segHits(m, poly, ax, ay, bx, by) {
  const n = poly.length;
  let area = 0;
  for (let i = 0, j = n - 1; i < n; j = i++) area += m.x[poly[j]] * m.y[poly[i]] - m.x[poly[i]] * m.y[poly[j]];
  const sg = area > 0 ? 1 : -1;
  let t0 = 0, t1 = 1;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const px = m.x[poly[j]], py = m.y[poly[j]], ex = m.x[poly[i]] - px, ey = m.y[poly[i]] - py, l = Math.hypot(ex, ey);
    if (l < 1e-9) continue;
    const d0 = ((ex * (ay - py) - ey * (ax - px)) * sg) / l - 1e-4, d1 = ((ex * (by - py) - ey * (bx - px)) * sg) / l - 1e-4;
    if (d0 < 0 && d1 < 0) return false;
    if (d0 < 0) t0 = Math.max(t0, d0 / (d0 - d1)); else if (d1 < 0) t1 = Math.min(t1, d0 / (d0 - d1));
    if (t1 <= t0) return false;
  }
  return true;
}
/** ผ่ารูปนูน poly ตามแนวเส้น (ax, ay)–(bx, by) → [poly] หรือ [ครึ่ง, ครึ่ง] · จุดตัดใช้ร่วมกันระหว่างสามเหลี่ยมข้างเคียง (cuts) */
function splitPoly(m, poly, ax, ay, bx, by, e, cuts) {
  const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy);
  if (l < 1e-9) return [poly];
  const S = poly.map((i) => { const s = (dx * (m.y[i] - ay) - dy * (m.x[i] - ax)) / l; return Math.abs(s) < 1e-4 ? 0 : s; });
  if (!S.some((s) => s > 0) || !S.some((s) => s < 0)) return [poly];
  const A = [], B = [];
  for (let i = 0; i < poly.length; i++) {
    const j = (i + 1) % poly.length, a = poly[i], b = poly[j], sa = S[i], sb = S[j];
    if (sa >= 0) A.push(a);
    if (sa <= 0) B.push(a);
    if (sa * sb < 0) {
      const lo = Math.min(a, b), hi = Math.max(a, b), key = lo + '_' + hi + '_' + e;
      let k = cuts.get(key);
      if (k == null) {
        const t = a === lo ? sa / (sa - sb) : sb / (sb - sa), f = (q) => q[lo] + (q[hi] - q[lo]) * t;
        k = m.x.length;
        const X = f(m.x), Y = f(m.y), U = f(m.u), V = f(m.v);
        m.x.push(X); m.y.push(Y); m.u.push(U); m.v.push(V);
        cuts.set(key, k);
      }
      A.push(k); B.push(k);
    }
  }
  return [A, B].filter((q) => q.length > 2);
}
/**
 * เส้นแลสโซ่ล้อมเนื้อชั้นไว้ทั้งหมด (ตอนผ้านิ่ง) = ตั้งใจแก้ทั้งชั้น → ให้ทั้งผืนไปด้วยกัน
 *   ไม่งั้นตอนผ้าสะบัดออกนอกเส้น ส่วนที่เลยเส้นค้างอยู่ที่เดิม = ริบบิ้นขาดเป็นท่อน/เศษกระโปรงลอย (15 ธ.ค.)
 * solid(u, v) = ตรงนั้นมีเนื้อภาพตอนผ้านิ่งไหม · เหลือเนื้อนอกเส้นไม่เกิน 1% ของพื้นที่ = ล้อมทั้งชั้น
 */
function coversAll(m, stay, move, solid) {
  if (!solid) return false;
  const area = (T) => {
    let s = 0;
    for (let q = 0; q < T.length; q += 3) {
      const a = T[q], b = T[q + 1], c = T[q + 2];
      if (solid((m.u[a] + m.u[b] + m.u[c]) / 3, (m.v[a] + m.v[b] + m.v[c]) / 3)) s += Math.abs((m.u[b] - m.u[a]) * (m.v[c] - m.v[a]) - (m.u[c] - m.u[a]) * (m.v[b] - m.v[a]));
    }
    return s;
  };
  const out = area(stay);
  return out <= 0.01 * (out + area(move));
}
/** ดัดรูปนอกกรอบต้นทาง (ผ้าที่สะบัดเลยกรอบ): ต่อแนวตรงจากขอบ ไม่บี้ติดขอบ */
const extend = (W) => (u, v) => {
  const uc = Math.max(0, Math.min(1, u)), vc = Math.max(0, Math.min(1, v)), P = W(uc, vc);
  if (uc === u && vc === v) return P;
  const h = 0.04, out = [P[0], P[1]];
  for (const [d, A] of [[u - uc, () => (u > uc ? W(1 - h, vc) : W(h, vc))], [v - vc, () => (v > vc ? W(uc, 1 - h) : W(uc, h))]]) {
    if (!d) continue;
    const Q = A(), k = Math.abs(d) / h;
    out[0] += (P[0] - Q[0]) * k; out[1] += (P[1] - Q[1]) * k;
  }
  return out;
};
/** เดินตาข่ายผ่านขั้นแก้หนึ่งขั้น → ตาข่ายใหม่ (ไม่แตะของเดิม) · warpFn = สูตรดัดรูปตัวเดียวกับหน้าแล็บ */
function stepMesh(src, op, warpFn, solid) {
  if (op.k === 'tag') return src;
  const m = { x: src.x.slice(), y: src.y.slice(), u: src.u.slice(), v: src.v.slice(), tri: null };
  const p = op.k === 'keep' ? growLasso(op.p, 0.6) : op.p, n = p.length;
  let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
  for (let i = 0; i < n; i += 2) { bx0 = Math.min(bx0, p[i]); bx1 = Math.max(bx1, p[i]); by0 = Math.min(by0, p[i + 1]); by1 = Math.max(by1, p[i + 1]); }
  const flag = new Int8Array(m.x.length).fill(-1), inV = (i) => (flag[i] < 0 ? (flag[i] = inLasso(p, m.x[i], m.y[i]) ? 1 : 0) : flag[i]);
  let stay = [], move = [];
  const cuts = new Map(), T = src.tri;
  for (let q = 0; q < T.length; q += 3) {
    const a = T[q], b = T[q + 1], c = T[q + 2];
    const X0 = Math.min(m.x[a], m.x[b], m.x[c]), X1 = Math.max(m.x[a], m.x[b], m.x[c]), Y0 = Math.min(m.y[a], m.y[b], m.y[c]), Y1 = Math.max(m.y[a], m.y[b], m.y[c]);
    if (X1 < bx0 || X0 > bx1 || Y1 < by0 || Y0 > by1) { stay.push(a, b, c); continue; }
    let polys = null;
    for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
      const ax = p[j], ay = p[j + 1], ex = p[i], ey = p[i + 1];
      if ((ax < X0 && ex < X0) || (ax > X1 && ex > X1) || (ay < Y0 && ey < Y0) || (ay > Y1 && ey > Y1)) continue;
      const cur = polys || [[a, b, c]], out = [];
      let hit = false;
      for (const P of cur) { if (segHits(m, P, ax, ay, ex, ey)) { hit = true; out.push(...splitPoly(m, P, ax, ay, ex, ey, i, cuts)); } else out.push(P); }
      if (hit) polys = out;
    }
    if (!polys) { (inV(a) && inLasso(p, (m.x[a] + m.x[b] + m.x[c]) / 3, (m.y[a] + m.y[b] + m.y[c]) / 3) ? move : stay).push(a, b, c); continue; }
    for (const P of polys) {
      let cx = 0, cy = 0;
      for (const i of P) { cx += m.x[i]; cy += m.y[i]; }
      const L = inLasso(p, cx / P.length, cy / P.length) ? move : stay;
      for (let i = 2; i < P.length; i++) L.push(P[0], P[i - 1], P[i]);
    }
  }
  if (op.k === 'cut') { m.tri = stay; return m; }
  if (op.k === 'keep') { m.tri = move; return m; }
  if (stay.length && coversAll(m, stay, move, solid)) { stay = []; move = T.slice(); }
  let F;
  if (op.k === 'xf') { const [a, b, c, d, e, f] = op.m; F = (x, y) => [a * x + c * y + e, b * x + d * y + f]; }
  else { const W = extend(warpFn(op)), [x0, y0, x1, y1] = op.r, w = x1 - x0 || 1, h = y1 - y0 || 1; F = (x, y) => W((x - x0) / w, (y - y0) / h); }
  const at = new Map();
  for (let i = 0; i < move.length; i++) {
    const o = move[i];
    let k = at.get(o);
    if (k == null) { k = m.x.length; const [X, Y] = F(m.x[o], m.y[o]); m.x.push(X); m.y.push(Y); m.u.push(m.u[o]); m.v.push(m.v[o]); at.set(o, k); }
    move[i] = k;
  }
  m.tri = stay.concat(move);   // ส่วนที่ยกไปวางใหม่ทับส่วนที่อยู่กับที่ (เหมือนวางภาพทับแผ่นเดิม)
  return m;
}
// ตาข่ายที่คิดแล้ว: ลายนิ้วมือของขั้นแก้ → ตาข่าย · เก็บขั้นรองสุดท้ายด้วย (หน้าแล็บลากขั้นล่าสุด = คิดใหม่ขั้นเดียว)
const cache = new Map();
const CACHE_MAX = 260;
function sign(h, ops, n) {
  let a = h[0], b = h[1];
  const add = (v) => { const q = Math.round(v * 1024) | 0; a = Math.imul(a ^ q, 16777619); b = Math.imul(b + q, 1540483477) ^ (b >>> 13); };
  for (let i = 0; i < n; i++) {
    const o = ops[i];
    add(o.k.charCodeAt(0) * 64 + o.k.charCodeAt(1));
    for (const L of [o.p, o.m, o.r, o.n, o.q]) if (L) { add(L.length); for (let j = 0; j < L.length; j++) add(L[j]); }
    if (o.k === 'warp') { add(o.v ? 1 : 0); add(o.s ?? 0.7); }
  }
  return a + ':' + b + ':' + n;
}
function meshOf(ops, box, warpFn, solid) {
  const n = ops.length, h = [(Math.round((box[0] * 31 + box[1]) * 64) | 0) + (solid ? 7 : 0), Math.round((box[2] * 17 + box[3]) * 64) | 0], key = sign(h, ops, n);
  let m = cache.get(key);
  if (m) { cache.delete(key); cache.set(key, m); return m; }   // ใช้ล่าสุด → ท้ายคิว
  const pk = sign(h, ops, n - 1);
  let p = n > 1 ? cache.get(pk) : null;
  if (!p) { p = gridMesh(box); for (let i = 0; i < n - 1; i++) p = stepMesh(p, ops[i], warpFn, solid); if (n > 1) put(pk, p); }
  m = stepMesh(p, ops[n - 1], warpFn, solid);
  if (m === p) m = { ...p, gl: null };
  put(key, m);
  return m;
}
/** ตาข่ายของรอยแก้ทั้งชุด (outfit-gl.js) · มีขั้นที่ไม่ใช่เรื่องตำแหน่ง = null */
export const editMesh = (ed, warpFn) => (ed.box && meshable(ed.ops) ? meshOf(ed.ops, ed.box, warpFn, ed.solid) : null);
function put(key, m) {
  if (cache.size >= CACHE_MAX) { const k = cache.keys().next().value, o = cache.get(k); cache.delete(k); if (o.gl) freeGl(o.gl); }
  cache.set(key, m);
}
/** กรอบปลายทางของตาข่าย (พิกัดแก้) */
function dstBox(m) {
  if (m.box) return m.box;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const i of m.tri) { const x = m.x[i], y = m.y[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return (m.box = [x0, y0, x1, y1]);
}

// ── การ์ดจอ ──
let G = null, dead = false;
function glInit() {
  if (G || dead) return G;
  try {
    const cv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(512, 512) : document.createElement('canvas');
    const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) { dead = true; return null; }
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const P = gl.createProgram();
    // q = (ที่สุดท้าย x, y, ต้นฉบับ u, v) พิกัดแก้ · D/S = พิกัดแก้ → จอการ์ดจอ / พิกัดภาพ (สองแถวของตัวแปลง)
    gl.attachShader(P, sh(gl.VERTEX_SHADER, `#version 300 es
in vec4 q; uniform vec3 Dx, Dy, Sx, Sy; out vec2 t;
void main() { vec3 d = vec3(q.xy, 1.0), s = vec3(q.zw, 1.0); t = vec2(dot(Sx, s), dot(Sy, s)); gl_Position = vec4(dot(Dx, d), dot(Dy, d), 0.0, 1.0); }`));
    gl.attachShader(P, sh(gl.FRAGMENT_SHADER, `#version 300 es
precision highp float; in vec2 t; uniform sampler2D im; uniform float bias; out vec4 o;
// เก็บตัวอย่าง 4 จุดต่อพิกเซล (= วาดละเอียด 2 เท่าแล้วย่อ) ในรอบเดียว — ไม่ต้องมีแผ่นใหญ่แล้วย่อทีหลัง
void main() {
  vec2 a = dFdx(t) * 0.25, b = dFdy(t) * 0.25;
  o = 0.25 * (texture(im, t - a - b, bias) + texture(im, t + a - b, bias) + texture(im, t - a + b, bias) + texture(im, t + a + b, bias));
}`));
    gl.bindAttribLocation(P, 0, 'q');
    gl.linkProgram(P);
    if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P));
    gl.useProgram(P);
    const U = {};
    for (const k of ['Dx', 'Dy', 'Sx', 'Sy', 'bias']) U[k] = gl.getUniformLocation(P, k);
    // ภาพบนการ์ดจอแยกตามขนาดแผ่น (จองครั้งเดียว ใช้ซ้ำ) · เก็บล่าสุด 10 ขนาด
    const an = gl.getExtension('EXT_texture_filter_anisotropic'), texs = new Map();
    const texOf = (w, h) => {
      const key = w + 'x' + h;
      let x = texs.get(key);
      if (x) { texs.delete(key); texs.set(key, x); gl.bindTexture(gl.TEXTURE_2D, x); return; }
      if (texs.size >= 10) { const k = texs.keys().next().value; gl.deleteTexture(texs.get(k)); texs.delete(k); }
      texs.set(key, (x = gl.createTexture()));
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      gl.texStorage2D(gl.TEXTURE_2D, Math.min(4, Math.floor(Math.log2(Math.max(w, h))) + 1), gl.RGBA8, w, h);
    };
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    cv.addEventListener?.('webglcontextlost', (e) => { e.preventDefault(); G = null; dead = true; for (const m of cache.values()) m.gl = null; });
    G = { cv, gl, U, texOf, max: Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE)) };
  } catch (e) { dead = true; G = null; console.warn('layer-mesh: ใช้การ์ดจอไม่ได้ → ดัดแบบเดิม', e); }
  return G;
}
function freeGl(o) { if (!G) return; G.gl.deleteBuffer(o.vb); G.gl.deleteBuffer(o.ib); G.gl.deleteVertexArray(o.va); }
function upload(m) {
  if (m.gl) return m.gl;
  const { gl } = G, at = new Map(), V = [], I = new Uint32Array(m.tri.length);
  m.tri.forEach((i, k) => { let j = at.get(i); if (j == null) { j = at.size; at.set(i, j); V.push(m.x[i], m.y[i], m.u[i], m.v[i]); } I[k] = j; });
  const va = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
  gl.bindVertexArray(va);
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
  return (m.gl = { va, vb, ib, n: I.length });
}
/** กรอบบนผ้าใบ (พิกเซล จำนวนเต็ม) ของกรอบ b (พิกัดแก้) ผ่าน E */
function boxPx([x0, y0, x1, y1], E) {
  const X = [], Y = [];
  for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) { X.push(E.a * x + E.c * y + E.e); Y.push(E.b * x + E.d * y + E.f); }
  return [Math.floor(Math.min(...X)) - 1, Math.floor(Math.min(...Y)) - 1, Math.ceil(Math.max(...X)) + 1, Math.ceil(Math.max(...Y)) + 1];
}
/** จัดกล่องลงแผ่นใหญ่แบบชั้นหนังสือ · sizes = [[w, h], …] → { at: [[x, y], …], w, h } · ไม่พอ = null */
function pack(sizes, max, gap) {
  const ord = sizes.map((q, i) => i).sort((a, b) => sizes[b][1] - sizes[a][1]), at = [], lim = Math.min(max, Math.max(2048, ...sizes.map((q) => q[0] + gap * 2)));
  let x = gap, y = gap, row = 0, W = 0;
  for (const i of ord) {
    const [w, h] = sizes[i];
    if (w + gap * 2 > max) return null;
    if (x + w + gap > lim) { x = gap; y += row + gap; row = 0; }
    at[i] = [x, y];
    x += w + gap; row = Math.max(row, h); W = Math.max(W, x);
  }
  const H = y + row + gap;
  return H > max ? null : { at, w: W, h: H };
}
let marks = 0;
/**
 * วาดหลายชั้นพร้อมการแก้ในรอบเดียว: ทุกชั้นลงแผ่นต้นฉบับแผ่นเดียว → ส่งการ์ดจอครั้งเดียว → ดัดทุกชั้น → ผู้เรียกแปะทีละชั้นตามลำดับ
 *   (ทีละชั้น = สลับผ้าใบ ↔ การ์ดจอทุกชั้น ช้ากว่าหลายเท่า — วัด 15 ธ.ค.)
 * items = [{ ed, T, draw }] · T = ตัวแปลงผ้าใบตอนวาดชั้นนั้น · draw(c) = ตัววาดชั้นตามปกติ (เรียกครั้งเดียวเสมอ ตามลำดับ)
 * ed.box = กรอบที่เนื้อชั้นอยู่ได้ก่อนแก้ (พิกัดแก้ · รวมระยะผ้าพลิ้ว) · ed.solid(x, y) = มีเนื้อภาพตรงนั้นตอนผ้านิ่งไหม (ไม่มี = ไม่รู้)
 * O = LAYER_EDIT · H = { pad, fresh, warpFn } จาก layer-edit.js
 * คืน [ตัวแปะของแต่ละชั้น () => void] · ชั้นที่ทำไม่ได้ = null (ยังไม่ได้เรียก draw — ให้ผู้เรียกวาดแบบเดิม)
 */
export function meshLayers(ctx, items, O, H) {
  const out = items.map(() => null), cv = ctx.canvas, cw = cv.width, ch = cv.height, Q = [];
  if (!items.some((q) => q.ed.box && meshable(q.ed.ops)) || !glInit()) return out;
  items.forEach((q, i) => {
    const { ed, T } = q;
    if (!ed.box || !meshable(ed.ops)) return;
    const E0 = ed.M ? T.multiply(new DOMMatrix(ed.M)) : T, unit = Math.sqrt(Math.abs(E0.a * E0.d - E0.b * E0.c));   // พิกเซลผ้าใบต่อหน่วยแก้
    if (!(unit > 1e-4)) return;
    // ความละเอียดต้นฉบับ: มากกว่าผ้าใบ (ใกล้ความละเอียดไฟล์ชุด 2 พิกเซลต่อหน่วย · เกินนั้นไม่มีเนื้อเพิ่ม)
    const sb = boxPx(ed.box, E0);
    Q.push({ i, ed, T, E0, draw: q.draw, sb, sw: sb[2] - sb[0], sh: sb[3] - sb[1], ks: Math.max(1, Math.min((O.ss || 1) * 1.5, (O.native || 2.2) / unit)) });
  });
  if (!Q.length) return out;
  // ── แผ่นต้นฉบับแผ่นเดียว (แน่นเกิน = ลดความละเอียดเท่ากันทุกชั้น)
  const lim = Math.min(G.max, O.max || 4096), GAP = 8;
  let P = null, f = 1;
  for (; f > 0.1 && !P; f *= 0.85) P = pack(Q.map((q) => [Math.ceil(q.sw * q.ks * f), Math.ceil(q.sh * q.ks * f)]), lim, GAP);
  if (!P) return out;
  f /= 0.85;
  const A = H.pad(P.w, P.h, 0), g = A.g;
  H.fresh(g, A.cv.width, A.cv.height);
  g.$slot = ctx.$slot || cv;   // ผ้าพลิ้ว/หางคทายังเป็นของผ้าใบจริง (ดู layer-edit.js)
  Q.forEach((q, n) => {
    const ks = (q.ks *= f), [ax, ay] = (q.at = P.at[n]), mark = 1 + (++marks % 997) / 1000;
    const Pi = new DOMMatrix([1 / ks, 0, 0, 1 / ks, q.sb[0] - ax / ks, q.sb[1] - ay / ks]);
    g.$phys = ctx.$phys ? ctx.$phys.multiply(Pi) : Pi;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.miterLimit = 10 + mark;   // ป้ายระดับ save ของเรา — ตัววาดชั้นที่ลืม restore จะไม่ทำให้ชั้นถัดไปเพี้ยน
    g.save();
    g.miterLimit = 10;
    g.beginPath(); g.rect(ax - 2, ay - 2, Math.ceil(q.sw * ks) + 4, Math.ceil(q.sh * ks) + 4); g.clip();
    g.setTransform(new DOMMatrix([ks, 0, 0, ks, ax - q.sb[0] * ks, ay - q.sb[1] * ks]).multiply(q.T));
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    try { q.draw(g); } finally { for (let k = 0; k < 12; k++) { g.restore(); if (Math.abs(g.miterLimit - 10 - mark) < 1e-4) break; } }
    // ── ปลายทาง: เฉพาะส่วนที่อยู่บนผ้าใบ
    q.m = meshOf(q.ed.ops, q.ed.box, H.warpFn, q.ed.solid);
    out[q.i] = () => {};   // วาดแล้ว (ถูกลบทั้งชั้น/อยู่นอกจอ = ไม่มีอะไรให้แปะ)
    if (!q.m.tri.length) return;
    const b = boxPx(dstBox(q.m), q.E0), x0 = Math.max(0, b[0]), y0 = Math.max(0, b[1]), x1 = Math.min(cw, b[2]), y1 = Math.min(ch, b[3]);
    if (x1 > x0 && y1 > y0) q.d = [x0, y0, x1 - x0, y1 - y0];
  });
  g.$phys = null;
  const D = Q.filter((q) => q.d);
  if (!D.length) return out;
  // ── การ์ดจอ: ส่งแผ่นต้นฉบับครั้งเดียว แล้วดัดแต่ละชั้นลงช่องของตัวเอง (เท่าพิกเซลผ้าใบพอดี)
  //   ช่องรวมไม่พอในแผ่นเดียว (ซูมมาก ๆ ในหน้าแล็บ) = ทำเป็นรอบ ๆ ตอนแปะ
  const { gl, U } = G, O2 = pack(D.map((q) => [q.d[2], q.d[3]]), G.max, 1);
  G.texOf(A.cv.width, A.cv.height);
  gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, A.cv);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform1f(U.bias, O.bias ?? -0.5);
  gl.enable(gl.SCISSOR_TEST);
  const grow = (w, h) => { if (G.cv.width < w || G.cv.height < h) { G.cv.width = Math.max(G.cv.width, Math.ceil(w / 256) * 256); G.cv.height = Math.max(G.cv.height, Math.ceil(h / 256) * 256); } };
  const render = (q, [ox, oy]) => {
    const { E0, sb, ks, at, d: [x0, y0, w, h] } = q, CH = G.cv.height, M = upload(q.m);
    gl.viewport(ox, CH - oy - h, w, h); gl.scissor(ox, CH - oy - h, w, h); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindVertexArray(M.va);
    // พิกัดแก้ → พิกเซลผ้าใบ (E0) → จอการ์ดจอ −1…1 / พิกัดภาพ 0…1
    const dx = 2 / w, dy = -2 / h, tx = ks / A.cv.width, ty = ks / A.cv.height;
    gl.uniform3f(U.Dx, E0.a * dx, E0.c * dx, (E0.e - x0) * dx - 1); gl.uniform3f(U.Dy, E0.b * dy, E0.d * dy, (E0.f - y0) * dy + 1);
    gl.uniform3f(U.Sx, E0.a * tx, E0.c * tx, (E0.e - sb[0]) * tx + at[0] / A.cv.width); gl.uniform3f(U.Sy, E0.b * ty, E0.d * ty, (E0.f - sb[1]) * ty + at[1] / A.cv.height);
    gl.drawElements(gl.TRIANGLES, M.n, gl.UNSIGNED_INT, 0);
  };
  const blit = (q, [ox, oy]) => {
    const [x0, y0, w, h] = q.d;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;   // พิกเซลตรงกัน 1:1
    ctx.drawImage(G.cv, ox, oy, w, h, x0, y0, w, h);
    ctx.restore();
  };
  if (O2) {
    grow(O2.w, O2.h);
    D.forEach((q, n) => render(q, O2.at[n]));
    D.forEach((q, n) => { out[q.i] = () => blit(q, O2.at[n]); });
  } else D.forEach((q) => { out[q.i] = () => { grow(q.d[2], q.d[3]); render(q, [0, 0]); blit(q, [0, 0]); }; });
  return out;
}
