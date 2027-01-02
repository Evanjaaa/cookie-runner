// src/town/river/far-dream.js
// ─────────────────────────────────────────────────────────────
// ลำธารกับน้ำตกหลังสะพาน แบบเข้าชุดกับแม่น้ำในฝัน (ผู้ใช้ 31 ธ.ค. 2026: "ทำน้ำสไตล์ใหม่ตรงสายน้ำตก และน้ำที่ไหลลงมาหลังสะพานด้วย")
//   น้ำตก   ม่านน้ำบางเหมือนผ้าไหม 12 สาย (ตำแหน่งเดียวกับภาพผา roof-vista.js FALLS) + หมอกน้ำฟุ้ง + แอ่งรับน้ำ · พุ่มไม้/ตลิ่งข้างหน้าบังน้ำ (mask)
//   ลำธาร   ผืนเดียวตามแนวลำน้ำของ bridge.js: ตื้นใส → กลางลำเข้ม · ลายแสงถักกันกับริ้วไหมไหลลงมาหาเรา ขอบตลิ่งนุ่ม ปลายบนละลายเข้าหมอกน้ำตก
//   หุบเขา  น้ำตก + แอ่ง + แม่น้ำคดเคี้ยวลงไปทางเมือง สำหรับวิวจากปราสาท (ระเบียงชั้น 3 หน้าต่างชั้น 1–2 กล้องดูดาว)
// ใช้แทนของเดิมเสมอ ไม่ตามปุ่ม "แม่น้ำ ใหม่/เดิม" (ผู้ใช้ 31 ธ.ค. 2026) · ยังไม่พร้อม/ใช้การ์ดจอไม่ได้ = คืน false → วาดแบบเดิม
// ─────────────────────────────────────────────────────────────
import { noise } from './falls.js';
import { waterPal } from './dream.js';
import { causticMap } from './water.js';

const PREC = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
const COMMON = `uniform sampler2D R, C, M; uniform float t; uniform vec3 cs, cd, cc, cr, cl, cm, cg, orb;   // สีชุดเดียวกับแม่น้ำ (dream.js PAL) · orb = x ดวงบนฟ้า, แรง, กลางคืน
float N(vec2 p) { return texture2D(R, p / 64.0).r; }
`;
// ── ลำธาร: K = กลางลำ (x), ครึ่งกว้าง, ระยะตามน้ำ (หน่วยเมือง), ความลึกของฉาก 0.1..1 ──
const STREAM_VS = `attribute vec4 A; attribute vec2 B; uniform vec4 win; varying vec2 P; varying vec4 K;
void main() { P = A.xy; K = vec4(A.zw, B); gl_Position = vec4((A.x - win.x) / win.z * 2.0 - 1.0, 1.0 - (A.y - win.y) / win.w * 2.0, 0.0, 1.0); }`;
const STREAM_FS = (ext) => `${ext ? '#extension GL_OES_standard_derivatives : enable\n#define EDGE fwidth(e)' : '#define EDGE 0.0'}\n${PREC}varying vec2 P; varying vec4 K; uniform vec3 top, low; uniform vec4 mb; uniform float px;   // top = y เริ่มโผล่, ระยะไล่, ใกล้ไหม · low = y เริ่มจางลงป่า, จบ, แค่ไหน · mb = กรอบภาพบังข้างหน้า (กว้าง 0 = ไม่มี)
${COMMON}
void main() {
  float hw = K.y, p = K.w, u = (P.x - K.x) / hw, wx = (P.x - K.x) / p, v = K.z - t * 19.0, side = step(0.0, u);
  float e = abs(u) + (N(vec2(K.z * 0.045, side * 9.0 + 0.5)) - 0.5) * 0.15 + (N(vec2(K.z * 0.13, side * 9.0 + 20.5)) - 0.5) * 0.05, soft = clamp(1.5 * px / hw, 0.0, 0.3); if (mb.z > 0.0) soft = max(soft, min(0.6, 1.8 * EDGE)); float a = smoothstep(1.0, 0.93 - soft, e);
  if (a <= 0.0) discard;
  vec2 b = vec2(N(vec2(wx * 0.030 + 3.0, v * 0.013)), N(vec2(wx * 0.030, v * 0.013 + 9.0))) - 0.5, q = (vec2(wx, v) + b * 52.0) / 170.0;
  float m = texture2D(C, q + vec2(t * 0.012, 0.0)).r, n = texture2D(C, q * 0.83 + vec2(0.37 - t * 0.014, 0.16)).r, net = min(m, n) * 0.84 + max(m, n) * 0.16, li = smoothstep(0.32, 0.80, net);
  float mid = smoothstep(1.0, 0.15, e), far = 1.0 - p;
  vec3 shal = cs * vec3(0.82, 0.93, 0.95), col = mix(shal, cd, (0.12 + 0.36 * mid) * (1.0 - 0.45 * orb.z));
  col = mix(col, cr, 0.18 + 0.34 * far * far);                                                    // ฟ้าสะท้อน: ไกล = มองเฉียง เห็นฟ้ามาก
  col += cc * (li * li * 0.50 + net * 0.10 - 0.03) * (0.45 + 0.55 * p);
  // ริ้วไหม: แถบแสงนุ่มยาวตามทางน้ำ
  float s1 = N(vec2(wx * 0.10 + b.x * 5.0, v * 0.020)), s2 = N(vec2(wx * 0.23 + b.y * 6.0, v * 0.045 + 7.0)), silk = smoothstep(0.50, 0.82, s1 * 0.66 + s2 * 0.34);
  col = mix(col, vec3(1.0), silk * (0.34 + 0.12 * far)); col = mix(col, cd, smoothstep(0.48, 0.20, s1) * 0.16);
  // ริมตลิ่ง: น้ำตื้นใสกับฟองบาง ๆ
  col = mix(col, vec3(1.0), smoothstep(0.66, 0.96, e) * (0.16 + 0.42 * smoothstep(0.40, 0.72, N(vec2(K.z * 0.11 - t * 0.5, u * 4.0)))));
  col += (0.5 + 0.5 * cos(6.2832 * (s1 * 0.9 + K.z * 0.0018 + vec3(0.0, 0.33, 0.67))) - 0.5) * 0.07;   // เหลือบมุก
  float d = (P.x - orb.x) / (46.0 + 60.0 * p); col += cl * exp(-d * d) * orb.y * (0.06 + 0.26 * silk + 0.20 * li);
  col += cg * (0.10 + 0.34 * li + 0.18 * silk) * orb.z; col = mix(col, cm, 0.10 + 0.24 * far * far + 0.12 * orb.z);
  a *= smoothstep(0.0, 1.0, (P.y - top.x) / top.y) * mix(0.97, 1.0, top.z) * (1.0 - low.z * smoothstep(low.x, low.y, P.y)); if (mb.z > 0.0) a *= 1.0 - texture2D(M, (P - mb.xy) / mb.zw).a;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0) * a, a);
}`;
// ── น้ำตก: P = พิกัดของผา (placeFalls ใน roof-vista.js) · แอ่งอยู่ที่ y 210 ──
const FALL_BOX = [-150, 142, 300, 112];   // x y กว้าง สูง
export const VALLEY_BOX = [-285, 142, 435, 262];   // น้ำตก + แม่น้ำคดเคี้ยว = กรอบของภาพบังข้างหน้าด้วย
const FALL_VS = `attribute vec4 A; uniform vec4 win; varying vec2 P; void main() { P = win.xy + vec2(A.x * 0.5 + 0.5, 0.5 - A.y * 0.5) * win.zw; gl_Position = vec4(A.xy, 0.0, 1.0); }`;
const FALL_FS = `${PREC}varying vec2 P; uniform vec4 FA[12], win, mb; uniform float fog;   // fog = ความหนาหมอกโคนน้ำตก (วิวจากปราสาทเห็นใกล้กว่า ใช้บางกว่า)
${COMMON}
vec4 acc = vec4(0.0);
void put(vec3 c, float a) { a = clamp(a, 0.0, 1.0); acc = vec4(c * a + acc.rgb * (1.0 - a), a + acc.a * (1.0 - a)); }
void main() {
  vec3 white = mix(vec3(1.0), cm, 0.45), aqua = mix(cs * vec3(0.84, 0.95, 0.98), cr, 0.50), deep = mix(cd, cr, 0.48);
  // แอ่งรับน้ำ
  float r = length(vec2((P.x + 4.0) / 136.0, (P.y - 210.0) / 30.0)), pool = smoothstep(1.0, 0.55, r) * smoothstep(206.0, 213.0, P.y);
  if (pool > 0.0) {
    float rip = N(vec2(P.x * 0.055 + 4.0, P.y * 0.42 - t * 0.55)), rip2 = N(vec2(P.x * 0.12, P.y * 0.85 - t * 0.8 + 3.0));
    put(mix(aqua, deep, 0.12 + 0.34 * smoothstep(214.0, 234.0, P.y)), pool * 0.80); put(white, pool * 0.62 * smoothstep(0.52, 0.80, rip * 0.62 + rip2 * 0.38)); put(cg, pool * 0.16 * orb.z);
  }
  // ม่านน้ำ
  for (int i = 0; i < 12; i++) {
    vec4 f = FA[i]; float h = 211.0 - f.y, y = (P.y - f.y) / h; if (y < -0.04 || y > 1.12) continue; y = max(y, 0.0);
    float o = 1.0 - y, cx = f.x + f.w * (1.0 - o * o * o * o), w = f.z * 0.62 * (1.0 + 0.30 * y * y) + 0.9, T = sqrt(y), sd = float(i) * 5.37, v = T * 3.4 - t * 0.95;
    float x = (P.x - cx) / w + (N(vec2(sd, v * 1.4)) - 0.5) * 0.55 * y, e = abs(x); if (e > 2.0) continue;
    put(white, 0.20 * smoothstep(2.0, 0.7, e) * (0.3 + 0.7 * y) * smoothstep(1.12, 0.86, y));                                    // ไอน้ำรอบสาย
    float body = smoothstep(1.15, 0.45, e) * smoothstep(-0.04, 0.05, (P.y - f.y) / h) * smoothstep(1.12, 0.80, (P.y - f.y) / h) * 0.94, s1 = N(vec2(P.x * 0.34 + sd, v)), s2 = N(vec2(P.x * 0.80 - sd, v * 1.7 + 5.0));
    put(mix(aqua, white, 0.25 + 0.40 * y), body * (0.56 + 0.20 * s1)); put(deep, body * 0.42 * smoothstep(0.52, 0.24, s1));
    put(white, body * (0.86 * smoothstep(0.48, 0.78, s1 * 0.5 + s2 * 0.5))); put(white, body * 0.40 * smoothstep(0.55, 1.0, y));
    put(mix(vec3(1.0), cl, 0.4), body * 0.75 * smoothstep(0.10, 0.0, y));                              // น้ำสะท้อนแสงตรงปากผา
  }
  // หมอกน้ำฟุ้งจากโคนน้ำตก: ก้อนนุ่มลอยขึ้นช้า ๆ บานลงมาคลุมแอ่ง ไม่มีขอบตัด
  float n = N(vec2(P.x * 0.036, P.y * 0.062 + t * 0.26)) * 0.60 + N(vec2(P.x * 0.085 + 8.0, P.y * 0.13 + t * 0.44)) * 0.40, side = smoothstep(140.0, 70.0, abs(P.x)), up = P.y - 208.0 + (n - 0.5) * 16.0, puff = smoothstep(0.28, 0.72, n);
  put(white, fog * side * (0.30 + 0.62 * puff) * (up < 0.0 ? exp(-up * up / 260.0) : exp(-up * up / 95.0)));
  put(white, fog * side * puff * exp(-(up + 20.0) * (up + 20.0) / 520.0) * 0.34);
  put(cg, side * exp(-up * up / 240.0) * 0.14 * orb.z);
  vec2 g = P / vec2(11.0, 8.0), id = floor(g), z = (fract(g) - 0.5) * vec2(11.0, 8.0); float hs = fract(sin(dot(id, vec2(12.99, 78.23))) * 43758.5), tw = pow(max(0.0, sin(t * (0.8 + hs * 1.6) + hs * 40.0)), 12.0);   // ประกายในละออง
  put(vec3(1.0), side * smoothstep(158.0, 186.0, P.y) * smoothstep(238.0, 218.0, P.y) * tw * (exp(-dot(z, z) * 1.6) + 0.7 * (exp(-abs(z.x) * 0.9 - abs(z.y) * 5.0) + exp(-abs(z.y) * 1.1 - abs(z.x) * 5.0))));
  float hide = 1.0 - texture2D(M, (P - mb.xy) / mb.zw).a; gl_FragColor = acc * hide * smoothstep(${(FALL_BOX[1] + FALL_BOX[3]).toFixed(1)}, 240.0, P.y);
}`;
const NAMES = ['R', 'C', 'M', 't', 'cs', 'cd', 'cc', 'cr', 'cl', 'cm', 'cg', 'orb', 'win', 'top', 'low', 'mb', 'px', 'FA', 'fog'];
let G = null, dead = false, cut = null;
function boot() {
  if (G || dead || typeof document === 'undefined') return;
  cut = null;
  try {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) throw 0;
    const make = (vs, fs) => { const p = gl.createProgram(); for (const [ty, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); } gl.bindAttribLocation(p, 0, 'A'); gl.bindAttribLocation(p, 1, 'B'); gl.linkProgram(p); return { p, U: null }; };
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (G?.cv === cv) G = null; dead = true; });
    cv.addEventListener('webglcontextrestored', () => { dead = false; });
    G = { cv, gl, par: gl.getExtension('KHR_parallel_shader_compile'), stream: make(STREAM_VS, STREAM_FS(!!gl.getExtension('OES_standard_derivatives'))), fall: make(FALL_VS, FALL_FS), on: false, lit: false, buf: null };
  } catch (e) { dead = true; if (e) console.warn('[ลำธาร] ใช้การ์ดจอไม่ได้ — ใช้แบบเดิม', e); }
}
/** พร้อมวาดหรือยัง (คอมไพล์อยู่เบื้องหลัง หน้าไม่ค้าง) */
export function farReady() {
  boot(); if (!G) return false; const { gl, par } = G;
  if (!G.on) {
    if (par && [G.stream, G.fall].some((e) => !gl.getProgramParameter(e.p, par.COMPLETION_STATUS_KHR))) return false;
    for (const e of [G.stream, G.fall]) {
      if (!gl.getProgramParameter(e.p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn('[ลำธาร] คอมไพล์ไม่ผ่าน', gl.getAttachedShaders(e.p).map((s) => gl.getShaderInfoLog(s)).join('\n') || gl.getProgramInfoLog(e.p)); G = null; dead = true; return false; }
      gl.useProgram(e.p); e.U = {}; for (const k of NAMES) e.U[k] = gl.getUniformLocation(e.p, k); gl.uniform1i(e.U.R, 0); gl.uniform1i(e.U.C, 1); gl.uniform1i(e.U.M, 2);
    }
    const tex = (unit, wrap, min) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); const [W, data] = noise();
    tex(0, gl.REPEAT, gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, W, W, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, data); gl.generateMipmap(gl.TEXTURE_2D);
    tex(1, gl.REPEAT, gl.LINEAR_MIPMAP_LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 1, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array([70]));
    tex(2, gl.CLAMP_TO_EDGE, gl.LINEAR); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    G.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, G.buf); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); gl.enable(gl.SCISSOR_TEST); G.on = true;
  }
  const map = !G.lit && causticMap(); if (map) { gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, map); gl.generateMipmap(gl.TEXTURE_2D); G.lit = true; }
  return !gl.isContextLost();
}
/** เตรียมช่องวาด w × h พิกเซลที่แถว y0 + ใส่สี/เวลา */
function begin(e, w, h, need, y0, t, look) {
  const { cv, gl } = G; if (cv.width < w || cv.height < need) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, need); }   // ขยายอย่างเดียว ไม่จองใหม่ทุกเฟรม
  gl.useProgram(e.p); gl.viewport(0, y0, w, h); gl.scissor(0, y0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  uniforms(e, t, look);
}
function uniforms(e, t, look) { const { gl } = G; gl.uniform1f(e.U.t, (t / 60) % 2000); for (const k of ['cs', 'cd', 'cc', 'cr', 'cl', 'cm', 'cg', 'orb']) gl.uniform3f(e.U[k], ...look[k]); }
const QUAD = new Float32Array([-1, -1, 0, 0, 0, 0, 1, -1, 0, 0, 0, 0, -1, 1, 0, 0, 0, 0, 1, 1, 0, 0, 0, 0]);
let pal = null;
/** สีน้ำตก/ลำธารของเมืองเฟรมนี้ (ก่อนวาดต้นน้ำ) · x = จุดใต้ดวงบนฟ้าบนจอ a = ความสว่าง */
export function farSky(S, x, a) { pal = waterPal(S, x, a); }
function cutout(mask) {
  if (cut) return; const { gl } = G; cut = mask(); gl.activeTexture(gl.TEXTURE2);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cut); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
}
/** น้ำตก + แอ่ง · c อยู่ในพิกัดของผาแล้ว · falls = [[ปากน้ำ x, y, กว้าง, พุ่งออก]] · mask() = ภาพพุ่มไม้/ตลิ่งข้างหน้า (ขอครั้งเดียว) */
export function drawFarFall(c, t, falls, mask) {
  if (!pal || !farReady()) return false;
  const { cv, gl, fall: e } = G, [x, y, w, h] = FALL_BOX, m = c.getTransform(), W = Math.max(8, Math.min(1400, Math.round(w * m.a))), Hh = Math.max(8, Math.round(h * m.d));
  cutout(mask);
  begin(e, W, Hh, Hh, 0, t, pal); gl.uniform1f(e.U.fog, 1); gl.uniform4f(e.U.win, x, y, w, h); gl.uniform4f(e.U.mb, ...VALLEY_BOX); gl.uniform4fv(e.U.FA, falls.flat()); gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  c.drawImage(cv, 0, cv.height - Hh, W, Hh, x, y, w, h); return true;
}
/**
 * หุบเขาทั้งชุด · c อยู่ในพิกัดของผา · S = ช่วงเวลา · o = { falls, mask, rows: [[y, ขอบซ้าย, ขอบขวา, ความลึก]] ลำน้ำ, sun: [x พิกัดผา, แรง] }
 * ระบายเฉพาะส่วนที่อยู่บนภาพ ตรงพิกเซลพอดี (ซูมกล้องดูดาวก็ยังคม)
 */
export function drawValley(c, t, S, { falls, mask, rows, sun = [0, 0] }) {
  if (!farReady()) return false;
  const { cv, gl, stream, fall } = G, m = c.getTransform(), [x, y, w, h] = VALLEY_BOX, X0 = Math.max(0, Math.floor(x * m.a + m.e)), Y0 = Math.max(0, Math.floor(y * m.d + m.f));
  const X1 = Math.min(c.canvas.width, Math.ceil((x + w) * m.a + m.e)), Y1 = Math.min(c.canvas.height, Math.ceil((y + h) * m.d + m.f)), w0 = X1 - X0, h0 = Y1 - Y0; if (w0 < 2 || h0 < 2) return true;   // พ้นภาพ
  const z = Math.min(1, Math.sqrt(1.4e6 / (w0 * h0))), W = Math.max(2, Math.round(w0 * z)), Hh = Math.max(2, Math.round(h0 * z)), look = waterPal(S, ...sun);
  const ux = (v) => (X0 + (v / W) * w0 - m.e) / m.a, uy = (v) => (Y0 + (v / Hh) * h0 - m.f) / m.d, px = (v) => (v * m.a + m.e - X0) * W / w0, py = (v) => (v * m.d + m.f - Y0) * Hh / h0;
  cutout(mask); const N = rows.length, V = new Float32Array(N * 12); let v = 0;
  rows.forEach(([ry, l, r, p], i) => {
    const o = rows[i - 1], cx = (l + r) / 2, hw = (r - l) / 2; if (o) v += Math.hypot((ry - o[0]) / 0.33, cx - (o[1] + o[2]) / 2) / ((p + o[3]) / 2);
    V.set([cx - hw * 1.1, ry, cx, hw, v, p, cx + hw * 1.1, ry, cx, hw, v, p], i * 12);
  });
  begin(stream, W, Hh, Hh, 0, t, look); gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW); gl.uniform1f(stream.U.px, 1 / (m.a * z)); gl.uniform4f(stream.U.mb, ...VALLEY_BOX);
  gl.uniform4f(stream.U.win, ux(0), uy(0), ux(W) - ux(0), uy(Hh) - uy(0)); gl.uniform3f(stream.U.top, rows[0][0], 9, 1); gl.uniform3f(stream.U.low, 262, 392, 0.55); gl.drawArrays(gl.TRIANGLE_STRIP, 0, N * 2);
  // น้ำตกทับต้นลำน้ำ: ระบายเฉพาะกรอบน้ำตก
  const [fx, fy, fw, fh] = FALL_BOX, a0 = Math.floor(px(fx)), a1 = Math.ceil(px(fx + fw)), b0 = Math.floor(py(fy)), b1 = Math.ceil(py(fy + fh)), e = fall;
  gl.useProgram(e.p); gl.viewport(a0, Hh - b1, a1 - a0, b1 - b0); uniforms(e, t, look); gl.uniform1f(e.U.fog, 0.72); gl.uniform4f(e.U.win, ux(a0), uy(b0), ux(a1) - ux(a0), uy(b1) - uy(b0)); gl.uniform4f(e.U.mb, ...VALLEY_BOX);
  gl.uniform4fv(e.U.FA, falls.flat()); gl.bufferData(gl.ARRAY_BUFFER, QUAD, gl.DYNAMIC_DRAW); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND);
  c.drawImage(cv, 0, cv.height - Hh, W, Hh, ux(0), uy(0), ux(W) - ux(0), uy(Hh) - uy(0)); return true;
}
let near = null;
/**
 * ลำธารทั้งเส้น (พิกัดจอ) · at(s) = { x กลางลำ, y, hw ครึ่งกว้าง, p ความลึก } · ns = เริ่มช่วงใกล้ (วาดซ้ำทับแถวบ้านด้วย drawNearStream)
 * ระบายสองช่องในครั้งเดียว: ทั้งเส้น + ช่วงใกล้ที่ขอบบนไล่จาง
 */
export function drawFarStream(c, t, vw, at, ns) {
  near = null; if (!pal || !farReady()) return false;
  const { cv, gl, stream: e } = G, N = 56, V = new Float32Array((N + 1) * 12), pts = []; let v = 0, x0 = 1e9, x1 = -1e9;
  for (let i = 0; i <= N; i++) { const r = at(i / N), o = pts[i - 1]; if (o) v += (r.sy - o.sy) / ((r.p + o.p) / 2 + 0.03) / 0.33; pts.push(r); x0 = Math.min(x0, r.x - r.hw); x1 = Math.max(x1, r.x + r.hw); const a = r.x - r.hw * 1.1, b = r.x + r.hw * 1.1; V.set([a, r.y, r.x, r.hw, v, r.p, b, r.y, r.x, r.hw, v, r.p], i * 12); }
  x0 = Math.max(-2, x0); x1 = Math.min(vw + 2, x1); if (x1 - x0 < 1) return true;   // พ้นจอ
  const k = c.getTransform().a, y0 = pts[0].y, y1 = pts[N].y, n0 = Math.floor(ns * N), yn = pts[n0].y, z = Math.min(k, 1400 / (x1 - x0)), W = Math.max(2, Math.round((x1 - x0) * z)), Ha = Math.max(2, Math.round((y1 - y0) * z)), Hb = Math.max(2, Math.round((y1 - yn) * z));
  gl.bufferData(gl.ARRAY_BUFFER, V, gl.DYNAMIC_DRAW);
  begin(e, W, Ha, Ha + Hb, 0, t, pal); gl.uniform1f(e.U.px, 1 / z); gl.uniform4f(e.U.mb, 0, 0, 0, 0); gl.uniform3f(e.U.low, 0, 1, 0); gl.uniform4f(e.U.win, x0, y0, x1 - x0, y1 - y0); gl.uniform3f(e.U.top, y0 - 1, 7, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2);
  begin(e, W, Hb, Ha + Hb, Ha, t, pal); gl.uniform4f(e.U.win, x0, yn, x1 - x0, y1 - yn); gl.uniform3f(e.U.top, yn, (y1 - yn) * 0.55, 1); gl.drawArrays(gl.TRIANGLE_STRIP, n0 * 2, (N + 1 - n0) * 2);
  c.drawImage(cv, 0, cv.height - Ha, W, Ha, x0, y0, x1 - x0, y1 - y0); near = [0, cv.height - Ha - Hb, W, Hb, x0, yn, x1 - x0, y1 - yn]; return true;
}
/** ช่วงใกล้ (หลังแถวบ้าน) จากภาพเดียวกันของเฟรมนี้ · false = เฟรมนี้ใช้แบบเดิม */
export function drawNearStream(c) { if (!near || !G) return false; c.drawImage(G.cv, ...near); return true; }
