// ตัววาด "ชุดที่แปลงเป็นภาพแล้ว" บนท่าวิ่ง/กระโดดของโมจิ — ผู้ใช้ 15 ธ.ค. 2026: แปลงเป็นภาพให้ลื่น แต่ฟิสิกส์กระโปรง/หางโบว์ยังอยู่ (แบบ B)
// ─────────────────────────────────────────────────────────────
// เดิม (layer-mesh.js): ทุกเฟรมวาดชุดใหม่ทั้งตัวลงแผ่นพัก (ผ้า = แถบหลายร้อยแถบ) → ส่งทั้งแผ่นขึ้นการ์ดจอ → ดัด → แปะกลับทีละชั้นสิบกว่ารอบ
// ใหม่: ภาพทุกชิ้นอยู่บนการ์ดจอครั้งเดียว · รอยแก้ที่ผู้ใช้จัด = ตาข่ายสำเร็จ (คิดครั้งเดียว) · ทุกเฟรมส่งแค่ตัวเลขท่าทาง
//   ผ้า (กระโปรง ริบบิ้น หางโบว์) = การ์ดจอขยับจุดของตาข่ายตามฟิสิกส์ชุดเดิม (ตัวเลขจาก cat2.js) → แปะทั้งตัวทีเดียว
// จุดของชิ้น p (พิกัดชิ้นตอนผ้านิ่ง) ไปอยู่ที่: X(p) + J(p)·(A·ผ้า(p) − p) · X, J = ที่อยู่หลังแก้ + ทิศ/อัตราย่อของรอยแก้ตรงนั้น
//   ผ้านิ่ง = ตรงกับที่จัดใน fit-lab พอดี · ผ้าพลิ้ว = พลิ้วตามทรงที่ดัดไว้

/** ช่องของเส้นเชือกที่ส่งให้การ์ดจอ (ต้องตรงกับ shader) */
export const ROPE_N = 24;

// ── ตาข่าย ──
/** ตาข่ายจากรอยแก้ { x, y, u, v, tri } → ข้อมูลพร้อมส่ง { V: [x y u v Jxx Jyx Jxy Jyy]…, tri } */
function finish(m) {
  if (m.fin) return m.fin;
  let { V, I } = m;   // ตาข่ายจากไฟล์ (mesh-pack.js) เรียงจุดมาแล้ว
  if (!V) {
    const at = new Map(), src = [];
    I = new Uint32Array(m.tri.length);
    m.tri.forEach((i, k) => { let j = at.get(i); if (j == null) { j = src.length; at.set(i, j); src.push(i); } I[k] = j; });
    V = new Float32Array(src.length * 8);
    src.forEach((i, j) => { V[j * 8] = m.x[i]; V[j * 8 + 1] = m.y[i]; V[j * 8 + 2] = m.u[i]; V[j * 8 + 3] = m.v[i]; });
  }
  const n = V.length / 8, W = new Float32Array(n);
  for (let q = 0; q < I.length; q += 3) {
    const a = I[q] * 8, b = I[q + 1] * 8, c = I[q + 2] * 8;
    const u1 = V[b + 2] - V[a + 2], v1 = V[b + 3] - V[a + 3], u2 = V[c + 2] - V[a + 2], v2 = V[c + 3] - V[a + 3], det = u1 * v2 - u2 * v1, w = Math.abs(det);
    if (w < 1e-6) continue;
    const x1 = V[b] - V[a], y1 = V[b + 1] - V[a + 1], x2 = V[c] - V[a], y2 = V[c + 1] - V[a + 1], s = w / det;
    const xx = (x1 * v2 - x2 * v1) * s, yx = (y1 * v2 - y2 * v1) * s, xy = (x2 * u1 - x1 * u2) * s, yy = (y2 * u1 - y1 * u2) * s;   // × น้ำหนักพื้นที่
    for (const o of [a, b, c]) { V[o + 4] += xx; V[o + 5] += yx; V[o + 6] += xy; V[o + 7] += yy; W[o / 8] += w; }
  }
  for (let j = 0; j < n; j++) {
    if (W[j] > 0) for (let k = 4; k < 8; k++) V[j * 8 + k] /= W[j];
    else { V[j * 8 + 4] = 1; V[j * 8 + 7] = 1; }
  }
  return (m.fin = { V, I, rects: new Map(), pts: new Map() });
}
/** เฉพาะส่วนของตาข่ายที่ถูกใช้วาดแล้ว (สามเหลี่ยมที่แตะกรอบภาพ) เรียงจุดตามที่ใช้ครั้งแรก — ทำไฟล์ mesh.bin */
export function usedMesh(m) {
  const { V, I, rects } = finish(m), R = [...rects.keys()].map((k) => k.split(',').map(Number)), at = new Map(), out = [], J = [];
  for (let q = 0; q < I.length; q += 3) {
    const T = [I[q], I[q + 1], I[q + 2]], u = T.map((i) => V[i * 8 + 2]), v = T.map((i) => V[i * 8 + 3]);
    if (!R.some(([x, y, w, h]) => Math.max(...u) >= x - 2 && Math.min(...u) <= x + w + 2 && Math.max(...v) >= y - 2 && Math.min(...v) <= y + h + 2)) continue;
    for (const i of T) { if (!at.has(i)) { at.set(i, out.length / 8); for (let k = 0; k < 8; k++) out.push(V[i * 8 + k]); } J.push(at.get(i)); }
  }
  return { V: new Float32Array(out), I: new Uint32Array(J) };
}
const plain = new Map();
/** ตาข่ายตรง ๆ ของชิ้นที่ไม่มีรอยแก้ (n = ช่องต่อแกน · 1 = แผ่นแบน) */
export function plainMesh([x0, y0, x1, y1], n = 1) {
  const key = [x0, y0, x1, y1, n].join();
  let m = plain.get(key);
  if (m) return m;
  m = { x: [], y: [], u: [], v: [], tri: [] };
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const X = x0 + ((x1 - x0) * i) / n, Y = y0 + ((y1 - y0) * j) / n; m.x.push(X); m.y.push(Y); m.u.push(X); m.v.push(Y); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; m.tri.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1); }
  plain.set(key, m);
  return m;
}
/** จุด (u, v) ของชิ้นตอนผ้านิ่งไปอยู่ไหนหลังแก้ → [x, y, Jxx, Jyx, Jxy, Jyy] · ถูกตัดทิ้ง = null */
export function meshPoint(m, u, v) {
  const F = finish(m), key = Math.round(u * 4) + ',' + Math.round(v * 4);
  if (F.pts.has(key)) return F.pts.get(key);
  const { V, I } = F;
  let out = null;
  for (let q = I.length - 3; q >= 0 && !out; q -= 3) {   // ชิ้นที่วาดทีหลัง = อยู่บน
    const a = I[q] * 8, b = I[q + 1] * 8, c = I[q + 2] * 8, au = V[a + 2], av = V[a + 3];
    const u1 = V[b + 2] - au, v1 = V[b + 3] - av, u2 = V[c + 2] - au, v2 = V[c + 3] - av, det = u1 * v2 - u2 * v1;
    if (Math.abs(det) < 1e-9) continue;
    const s = ((u - au) * v2 - (v - av) * u2) / det, t = ((v - av) * u1 - (u - au) * v1) / det;
    if (s < -1e-4 || t < -1e-4 || s + t > 1.0002) continue;
    const w = 1 - s - t;
    out = new Array(6);
    for (let k = 0; k < 6; k++) { const o = k < 2 ? k : k + 2; out[k] = V[a + o] * w + V[b + o] * s + V[c + o] * t; }
  }
  if (F.pts.size > 4000) F.pts.clear();
  F.pts.set(key, out);
  return out;
}

// ── การ์ดจอ ──
let G = null, dead = false, lost = 0;
const VS = `#version 300 es
layout(location=0) in vec4 q; layout(location=1) in vec4 J;
uniform vec3 Dx, Dy, Ax, Ay; uniform vec4 R; uniform int mode; uniform vec4 sk; uniform vec2 skY; uniform vec2 rY; uniform vec4 rope[${ROPE_N + 1}];
out vec2 t;
vec2 cloth(vec2 p) {
  if (mode == 1) {                       // ชายกระโปรง (สูตรเดียวกับ s2SkirtDraw)
    float k = pow(clamp((p.y - skY.x) / (skY.y - skY.x), 0.0, 1.0), 1.6);
    return vec2(300.0 + (p.x - 300.0) * (1.0 + sk.z * k) + sk.x * k, p.y + sk.y * k);
  }
  if (mode == 2) {                       // ริบบิ้น: แถวนอนของผ้าวางบนเส้นเชือก หมุนตามความโค้ง (s2ClothDraw)
    float f = (p.y - rY.x) / (rY.y - rY.x);
    if (f <= 0.0) { vec4 a = rope[0]; float c = cos(a.w), s = sin(a.w); vec2 d = p - vec2(a.z, rY.x); return a.xy + vec2(c * d.x - s * d.y, s * d.x + c * d.y); }
    float u = min(f, 1.0) * ${ROPE_N}.0; int i = int(min(floor(u), ${ROPE_N - 1}.0));
    vec4 a = mix(rope[i], rope[i + 1], u - float(i));
    float over = max(p.y - rY.y, 0.0);
    return a.xy + (p.x - a.z) * vec2(cos(a.w), sin(a.w)) + over * vec2(-sin(a.w), cos(a.w));
  }
  return p;
}
void main() {
  vec2 p = q.zw; vec3 c = vec3(cloth(p), 1.0);
  vec2 d = vec2(dot(Ax, c), dot(Ay, c)) - p;
  vec3 x = vec3(q.xy + J.xy * d.x + J.zw * d.y, 1.0);
  t = (p - R.xy) / R.zw;
  gl_Position = vec4(dot(Dx, x), dot(Dy, x), 0.0, 1.0);
}`;
const FS = `#version 300 es
precision highp float; in vec2 t; uniform sampler2D im; uniform float bias, sharp, op; out vec4 o;
vec4 T(vec2 p) { vec2 b = step(vec2(0.0), p) * step(p, vec2(1.0)); return texture(im, p, bias) * b.x * b.y; }
void main() {                            // 4 จุดต่อพิกเซล (= วาดละเอียด 2 เท่าแล้วย่อ) เหมือน layer-mesh.js
  vec2 a = dFdx(t) * 0.25, b = dFdy(t) * 0.25;
  vec4 c = 0.25 * (T(t - a - b) + T(t + a - b) + T(t - a + b) + T(t + a + b));
  // คืนความคมที่หายตอนย่อภาพ: ส่วนต่างจากภาพเบลอกว่า (mip ถัดไป · อ่านเพิ่มจุดเดียว) — เส้นขอบ/ลายชัดเท่าวาดสด
  vec2 e = step(vec2(0.0), t) * step(t, vec2(1.0));
  c += sharp * (c - texture(im, t, 1.2) * e.x * e.y);
  o = vec4(clamp(c.rgb, 0.0, clamp(c.a, 0.0, 1.0)), clamp(c.a, 0.0, 1.0)) * op;   // op = ความโปร่งแสงของเลเยอร์ (fit-lab · ผู้ใช้ 20 ธ.ค.)
}`;
// ดาววิ้งในชุด: จุดมุมคิดมาแล้ว (พิกัดจอการ์ดจอ) + ความทึบ
const VS2 = `#version 300 es
layout(location=0) in vec4 q; layout(location=1) in float a; out vec3 t; void main() { t = vec3(q.zw, a); gl_Position = vec4(q.xy, 0.0, 1.0); }`;
const FS2 = `#version 300 es
precision mediump float; in vec3 t; uniform sampler2D im; out vec4 o; void main() { o = texture(im, t.xy) * t.z; }`;
function init() {
  if (G || dead) return G;
  try {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 512;
    const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: true, depth: false, stencil: false });
    if (!gl) { dead = true; return null; }
    const prog = (v, f, names) => {
      const P = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(P, o); }
      gl.linkProgram(P);
      if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P));
      const U = { P };
      for (const n of names) U[n] = gl.getUniformLocation(P, n);
      return U;
    };
    const U = prog(VS, FS, ['Dx', 'Dy', 'Ax', 'Ay', 'R', 'mode', 'sk', 'skY', 'rY', 'rope', 'bias', 'sharp', 'op']), S = prog(VS2, FS2, []);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.clearColor(0, 0, 0, 0);
    const sva = gl.createVertexArray(), svb = gl.createBuffer();
    gl.bindVertexArray(sva); gl.bindBuffer(gl.ARRAY_BUFFER, svb);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);
    const an = gl.getExtension('EXT_texture_filter_anisotropic');
    G = { cv, gl, U, S, sva, svb, an: an && [an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT))], max: Math.min(8192, gl.getParameter(gl.MAX_TEXTURE_SIZE)), tex: new Map(), gen: ++lost };
    // การ์ดจอหลุด (มือถือสลับแอป): ทิ้งของเดิม ครั้งหน้าสร้างใหม่ · หลุดซ้ำหลายครั้ง = เลิกใช้ กลับไปแบบเดิม
    cv.addEventListener('webglcontextlost', () => { G = null; if (lost > 6) dead = true; });
  } catch (e) { dead = true; G = null; console.warn('outfit-gl: ใช้การ์ดจอไม่ได้ → วาดแบบเดิม', e); }
  return G;
}
/** ใช้ตัววาดนี้ได้ไหม */
export const outfitGlOk = () => !!init();
/** ภาพ → ภาพบนการ์ดจอ (ส่งครั้งเดียว) */
function texOf(im, mip = true) {
  let x = G.tex.get(im);
  if (x) return x;
  const { gl } = G;
  x = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, x);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  if (mip) { gl.generateMipmap(gl.TEXTURE_2D); if (G.an) gl.texParameterf(gl.TEXTURE_2D, G.an[0], G.an[1]); }
  G.tex.set(im, x);
  return x;
}
/** ทิ้งภาพบนการ์ดจอ (ภาพส่วนตัวแมวที่เปลี่ยนขนาด) */
export function dropTexture(im) { const x = G?.tex.get(im); if (x) { G.gl.deleteTexture(x); G.tex.delete(im); } }
/** ตาข่าย + กรอบภาพ → ชุดจุดบนการ์ดจอ (เฉพาะสามเหลี่ยมที่แตะกรอบภาพ) */
function vaoOf(m, r) {
  const F = finish(m), { gl } = G;
  if (F.gen !== G.gen) { F.gen = G.gen; F.rects.clear(); F.vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, F.vb); gl.bufferData(gl.ARRAY_BUFFER, F.V, gl.STATIC_DRAW); }
  const key = r.join();
  let A = F.rects.get(key);
  if (A) return A;
  const { V, I } = F, L = [], [x0, y0, w, h] = r, x1 = x0 + w, y1 = y0 + h;
  let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity;
  for (let q = 0; q < I.length; q += 3) {
    const a = I[q] * 8, b = I[q + 1] * 8, c = I[q + 2] * 8;
    if (Math.max(V[a + 2], V[b + 2], V[c + 2]) < x0 || Math.min(V[a + 2], V[b + 2], V[c + 2]) > x1 || Math.max(V[a + 3], V[b + 3], V[c + 3]) < y0 || Math.min(V[a + 3], V[b + 3], V[c + 3]) > y1) continue;
    L.push(I[q], I[q + 1], I[q + 2]);
    for (const o of [a, b, c]) { bx0 = Math.min(bx0, V[o]); bx1 = Math.max(bx1, V[o]); by0 = Math.min(by0, V[o + 1]); by1 = Math.max(by1, V[o + 1]); }
  }
  const va = gl.createVertexArray(), ib = gl.createBuffer();
  gl.bindVertexArray(va);
  gl.bindBuffer(gl.ARRAY_BUFFER, F.vb);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 32, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 16);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(L), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  A = { va, n: L.length, box: L.length ? [bx0, by0, bx1, by1] : null };
  F.rects.set(key, A);
  return A;
}
const ID = [1, 0, 0, 1, 0, 0];
/** ผ้าพาจุด p ไปไหน (สูตรเดียวกับ shader — ใช้กับดาววิ้ง) */
function clothAt(d, x, y) {
  if (d?.skirt) { const [dx, dy, fl, y0, y1] = d.skirt, k = Math.max(0, Math.min(1, (y - y0) / (y1 - y0))) ** 1.6; return [300 + (x - 300) * (1 + fl * k) + dx * k, y + dy * k]; }
  return [x, y];
}
let sparkV = new Float32Array(20 * 6 * 64);
/**
 * วาดรายการตามลำดับลง ctx · list = [
 *   { E: ตัวแปลง พิกัดชิ้น (หลังแก้) → พิกเซลผ้าใบ, mesh, im: ภาพ, r: [x, y, กว้าง, สูง] ของภาพในพิกัดชิ้น, A: ขยับแข็งก่อนรอยแก้,
 *     d: { skirt: [dx, dy, fl, yเอว, yชาย] } | { rope: Float32Array, y: [y0, y1] }, sp: [[ภาพดาว, x, y, ขนาด, ทึบ]], op: ความทึบของเลเยอร์ 0..1 }
 *   | { draw(ctx) } = ของที่วาดบนผ้าใบตรง ๆ (แสงเรือง/ผงคทา) — คั่นรอบแปะ ]
 * คืน false = การ์ดจอใช้ไม่ได้ (ยังไม่ได้วาดอะไรเลย)
 */
export function drawOutfitGl(ctx, list, bias = -1, sharp = 0.35) {   // sharp = คืนความคมหลังย่อ (ผู้ใช้ 15 ธ.ค. "ชุดไม่ค่อยชัดเหมือนตอนวาดสด" · เทียบภาพวาดสดที่ขนาดจริงแล้ว)
  if (!init() || G.gl.isContextLost()) return false;
  const { gl, U, S } = G, cw = ctx.canvas.width, ch = ctx.canvas.height;
  // ── แบ่งช่วงตามของที่วาดตรง · หากรอบบนจอของแต่ละช่วง
  const segs = [];
  let cur = null;
  for (const it of list) {
    if (it.draw) { segs.push({ draw: it.draw }); cur = null; continue; }
    it.vao = vaoOf(it.mesh, it.r);
    if (!it.vao.n) continue;
    if (!cur) segs.push((cur = { items: [], b: [Infinity, Infinity, -Infinity, -Infinity] }));
    cur.items.push(it);
    const { E } = it, [x0, y0, x1, y1] = it.vao.box, g = it.d?.rope ? 0.8 * (y1 - y0) : it.d ? 46 : it.A || it.sp?.length ? 14 : 2;
    for (const [x, y] of [[x0 - g, y0 - g], [x1 + g, y0 - g], [x0 - g, y1 + g], [x1 + g, y1 + g]]) {
      const X = E.a * x + E.c * y + E.e, Y = E.b * x + E.d * y + E.f, b = cur.b;
      if (X < b[0]) b[0] = X; if (Y < b[1]) b[1] = Y; if (X > b[2]) b[2] = X; if (Y > b[3]) b[3] = Y;
    }
  }
  let W = 0, H = 0;
  for (const s of segs) {
    if (!s.items) continue;
    const x0 = Math.max(0, Math.floor(s.b[0]) - 1), y0 = Math.max(0, Math.floor(s.b[1]) - 1), x1 = Math.min(cw, Math.ceil(s.b[2]) + 1), y1 = Math.min(ch, Math.ceil(s.b[3]) + 1);
    if (!(x1 > x0 && y1 > y0)) { s.off = true; continue; }
    s.at = [x0, y0, x1 - x0, y1 - y0]; s.oy = H; H += s.at[3] + 1; W = Math.max(W, s.at[2]);
  }
  if (W > G.max || H > G.max) return false;
  if (W && H) {
    if (G.cv.width < W || G.cv.height < H) { G.cv.width = Math.max(G.cv.width, Math.ceil(W / 128) * 128); G.cv.height = Math.max(G.cv.height, Math.ceil(H / 128) * 128); }
    gl.disable(gl.SCISSOR_TEST); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.SCISSOR_TEST);
    let prog = null;
    for (const s of segs) {
      if (!s.at) continue;
      const [x0, y0, w, h] = s.at, vy = G.cv.height - s.oy - h, dx = 2 / w, dy = -2 / h;
      gl.viewport(0, vy, w, h); gl.scissor(0, vy, w, h);
      for (const it of s.items) {
        const { E, r, d } = it, A = it.A || ID;
        if (prog !== U) { gl.useProgram(U.P); prog = U; }
        gl.bindTexture(gl.TEXTURE_2D, texOf(it.im));
        gl.bindVertexArray(it.vao.va);
        gl.uniform1f(U.bias, bias); gl.uniform1f(U.sharp, it.sharp ?? sharp); gl.uniform1f(U.op, it.op ?? 1);
        gl.uniform3f(U.Dx, E.a * dx, E.c * dx, (E.e - x0) * dx - 1); gl.uniform3f(U.Dy, E.b * dy, E.d * dy, (E.f - y0) * dy + 1);
        gl.uniform3f(U.Ax, A[0], A[2], A[4]); gl.uniform3f(U.Ay, A[1], A[3], A[5]);
        gl.uniform4f(U.R, r[0], r[1], r[2], r[3]);
        gl.uniform1i(U.mode, d?.skirt ? 1 : d?.rope ? 2 : 0);
        if (d?.skirt) { gl.uniform4f(U.sk, d.skirt[0], d.skirt[1], d.skirt[2], 0); gl.uniform2f(U.skY, d.skirt[3], d.skirt[4]); }
        else if (d?.rope) { gl.uniform4fv(U.rope, d.rope); gl.uniform2f(U.rY, d.y[0], d.y[1]); }
        gl.drawElements(gl.TRIANGLES, it.vao.n, gl.UNSIGNED_INT, 0);
        if (!it.sp?.length) continue;
        // ── ดาววิ้งของชิ้นนี้ (ขยับตามผ้า + รอยแก้)
        if (sparkV.length < it.sp.length * 30) sparkV = new Float32Array(it.sp.length * 60);
        const runs = [];
        let n = 0;
        for (const [im, sx, sy, size, al] of it.sp) {
          const P = meshPoint(it.mesh, sx, sy);
          if (!P) continue;
          const [cx, cy] = clothAt(d, sx, sy), qx = A[0] * cx + A[2] * cy + A[4] - sx, qy = A[1] * cx + A[3] * cy + A[5] - sy;
          const X = P[0] + P[2] * qx + P[4] * qy, Y = P[1] + P[3] * qx + P[5] * qy;
          const px = (E.a * X + E.c * Y + E.e - x0) * dx - 1, py = (E.b * X + E.d * Y + E.f - y0) * dy + 1;
          // แกนดาว = รอยแก้ตรงนั้น × ตัวแปลงชิ้น
          const hx = size / 2, ax = (E.a * P[2] + E.c * P[3]) * hx * dx, ay = (E.b * P[2] + E.d * P[3]) * hx * dy, bx = (E.a * P[4] + E.c * P[5]) * hx * dx, by = (E.b * P[4] + E.d * P[5]) * hx * dy;
          for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { sparkV.set([px + ax * i + bx * j, py + ay * i + by * j, (i + 1) / 2, (j + 1) / 2, al * (it.op ?? 1)], n * 5); n++; }
          if (runs.length && runs[runs.length - 1][0] === im) runs[runs.length - 1][2] += 6; else runs.push([im, n - 6, 6]);
        }
        if (!n) continue;
        gl.useProgram(S.P); prog = S;
        gl.bindVertexArray(G.sva);
        gl.bindBuffer(gl.ARRAY_BUFFER, G.svb); gl.bufferData(gl.ARRAY_BUFFER, sparkV.subarray(0, n * 5), gl.STREAM_DRAW);
        for (const [im, o, c] of runs) { gl.bindTexture(gl.TEXTURE_2D, texOf(im)); gl.drawArrays(gl.TRIANGLES, o, c); }
      }
    }
    gl.bindVertexArray(null);
  }
  for (const s of segs) {
    if (s.draw) { s.draw(ctx); continue; }
    if (!s.at) continue;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;   // พิกเซลตรงกัน 1:1
    ctx.drawImage(G.cv, 0, s.oy, s.at[2], s.at[3], s.at[0], s.at[1], s.at[2], s.at[3]);
    ctx.restore();
  }
  return true;
}
/** เตรียมล่วงหน้า (ตาข่าย + ภาพขึ้นการ์ดจอ) โดยไม่วาด · ส่งภาพใหม่ไม่เกิน max ภาพต่อครั้ง · คืนจำนวนภาพที่ยังเหลือ */
export function warmOutfitGl(list, max = Infinity) {
  if (!init()) return 0;
  let left = 0;
  for (const it of list) {
    if (it.draw) continue;
    vaoOf(it.mesh, it.r); G.gl.bindVertexArray(null);
    for (const im of [it.im, ...(it.sp || []).map((s) => s[0])]) if (!G.tex.has(im)) { if (max-- > 0) texOf(im); else left++; }
  }
  return left;
}
