// src/town/river/falls.js — สายน้ำพุใส + ละอองฟุ้ง (ผู้ใช้ 26 ธ.ค. 2026: "ปรับเส้นน้ำพุให้ใสดูเป็นมีละอองน้ำสวยๆ")
//   การ์ดจอระบายทั้งน้ำพุในครั้งเดียว: ม่านน้ำบาง ๆ มองทะลุได้ เส้นน้ำไหลเร็วขึ้นตามแรงตก ปลายสายแตกเป็นฝอย ฟองกระเซ็น + หมอกน้ำลอยขึ้น
//   พิกัด = พิกเซลของภาพแบบน้ำพุ (town-fountain.js) · ซ้ายขวารูปเดียวกัน (X = ระยะจากกลางน้ำพุ) แต่ริ้วน้ำคนละจังหวะ
//   ใช้การ์ดจอไม่ได้ = คืน false → town-fountain.js วาดสายน้ำแบบ 2D
export const AREA = [150, 16, 1148, 850];   // x y กว้าง สูง
const VS = 'attribute vec2 P; void main(){ gl_Position = vec4(P, 0.0, 1.0); }';
/** ตัวระบาย = สี + เนื้อน้ำ + จุดกระทบ เปลี่ยนได้ตามแบบ (แบบเดิม / แบบใหม่ข้างล่าง) · ทางน้ำใช้ชุดเดียวกัน */
const makeFS = (ink, silk, foam) => `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D R; uniform vec2 vp; uniform vec4 win; uniform float t, px;   // px = พิกเซลจอหนึ่งจุดกินกี่หน่วยภาพ
vec4 acc = vec4(0.0);
void put(vec3 c, float a) { a = clamp(a, 0.0, 1.0); acc = vec4(c * a + acc.rgb * (1.0 - a), a + acc.a * (1.0 - a)); }
float N(vec2 p) { return texture2D(R, p / 64.0).r; }   // ความฟุ้งสุ่มแบบนุ่ม อบไว้เป็นภาพเล็ก (โปรแกรมสั้น เปิดเมืองแล้วพร้อมทันที)
${ink}${silk}/** น้ำล้นขอบอ่างแล้วตก: a = ปากขอบ · b = จุดกระทบ (X ออกนอก · y ลง) */
void fall(vec2 p, vec2 a, vec2 b, float w, float seed) {
  if (p.x < a.x - 14.0 || p.x > b.x + w * 3.0 || p.y < a.y - w || p.y > b.y + 6.0) return;
  float h = b.y - a.y, r = b.x - a.x, s = max(0.0, (p.x - a.x) / r), sl = 2.0 * h * s / r;   // ทางโค้ง y = a.y + h s² (ไหลออกแนวราบแล้วค่อยตก)
  float u = clamp((p.y - a.y) / h, 0.0, 1.0), W = w * (0.62 + 0.38 * smoothstep(0.0, 0.25, u)), D = (a.y + h * s * s - p.y) / sqrt(1.0 + sl * sl);
  if (abs(D) > W * 2.6) return;
  water(D / W, mix(s, sqrt(u), sl * sl / (1.0 + sl * sl)), u, W, seed, smoothstep(-10.0, 12.0, p.x - a.x) * smoothstep(b.y, b.y - 4.0, p.y));
}
/** น้ำพุ่งโค้ง: จาก a ไป b · up = พุ่งสูงจาก a · fade = ปลายสายจางหายกลางอากาศ */
void arc(vec2 p, vec2 a, vec2 b, float up, float w, float seed, float fade) {
  float s = (p.x - a.x) / (b.x - a.x); if (s < -0.12 || s > 1.12) return; s = clamp(s, 0.0, 1.0);
  float r = sqrt(up) + sqrt(up + b.y - a.y), B = -2.0 * sqrt(up) * r, C = r * r, y = a.y + B * s + C * s * s, sl = (B + 2.0 * C * s) / (b.x - a.x);
  float W = w * (0.6 + 0.5 * s), D = (p.y - y) / sqrt(1.0 + sl * sl); if (abs(D) > W * 3.0) return;
  float ends = smoothstep(-0.02, 0.05, (p.x - a.x) / (b.x - a.x)) * mix(1.0 - smoothstep(0.99, 1.02, (p.x - a.x) / (b.x - a.x)), 1.0 - smoothstep(0.45, 1.0, s), fade) * mix(smoothstep(b.y + 3.0, b.y - 3.0, p.y), 1.0, fade);
  water(D / W, s * 1.15, mix(s, 0.35 + 0.5 * s, fade), W, seed, ends);
}
${foam}void main() {
  vec2 p = win.xy + vec2(gl_FragCoord.x / vp.x, 1.0 - gl_FragCoord.y / vp.y) * win.zw;
  float side = step(724.0, p.x); vec2 q = vec2(abs(p.x - 724.0), p.y);
  float s = 1.0 + side * 17.0;
  // แต่ละจุดในภาพมีสายน้ำผ่านได้สายเดียว: เลือกสายตามตำแหน่งแล้วคำนวณครั้งเดียว
  bool A = q.y < 562.0, C = q.x < 200.0;
  hit(q, A ? vec2(164, 540) : vec2(143, 826), A ? 0.62 : 1.0, s + 2.9);
  if (!A) { hit(q, vec2(306, 812), 0.95, s + 1.7); hit(q, vec2(418, 824), 0.66, s + 4.1); }
  vec4 F = q.y < 556.0 ? vec4(116, 351, 164, 541) : C ? vec4(86, 572, 143, 827) : vec4(232, 557, 306, 813);
  fall(q, F.xy, F.zw, q.y < 556.0 ? 13.5 : C ? 17.0 : 18.5, s + F.x * 0.03);
  // น้ำพุ่งจากมงกุฎ: ลำกลาง + โค้งสองชั้น ปลายกลายเป็นละออง
  vec2 j = vec2(abs(p.x - 722.0), p.y); bool J = j.y < 200.0; float puls = sin(t * 5.4) * 3.0;
  arc(J ? j : q, J ? vec2(0, 126) : vec2(541, 764), J ? vec2(74, 142) : vec2(418, 824), J ? 50.0 + puls * 0.6 : 66.0, J ? 5.2 : 10.0, s + 7.0, J ? 1.0 : 0.0);
  if (j.y < 150.0 && j.x < 110.0) {
    arc(j, vec2(0, 126), vec2(46, 128), 68.0 + puls, 4.6, s + 11.0, 1.0);
    float top = 52.0 + puls, c = (126.0 - j.y) / (126.0 - top);
    if (c > 0.0 && c < 1.1) water((p.x - 722.0) / 6.0, 1.0 - c, 0.45, 6.0, 5.0, smoothstep(1.08, 0.7, c));
    float g = exp(-j.x * j.x / 1500.0 - (j.y - 66.0) * (j.y - 66.0) / 1300.0);
    put(HAZE, g * smoothstep(0.25, 0.9, N(vec2(p.x * 0.05, p.y * 0.05 + t * 0.7)) * 0.6 + N(vec2(p.x * 0.11, p.y * 0.1 + t * 1.2)) * 0.4) * 0.62);
  }
  gl_FragColor = acc;
}`;
const OLD = [`const vec3 LIGHT = vec3(1.0), AQUA = vec3(0.60, 0.90, 0.97), TEAL = vec3(0.20, 0.62, 0.78), HAZE = vec3(0.95, 0.99, 1.0);
`, `/** เนื้อน้ำหนึ่งสาย: d = ขวางสาย (−1..1) · T = เวลาตั้งแต่พ้นขอบ · u = ลงมาแค่ไหน 0..1 · w = ครึ่งกว้าง · on = จาง/ชัดหัวท้าย */
void water(float d, float T, float u, float w, float seed, float on) {
  float brk = smoothstep(0.45, 1.0, u), v = T * 4.2 - t * 1.9;
  d += (N(vec2(v * 1.3, seed)) - 0.5) * (0.16 + 0.34 * brk);
  float e = abs(d); if (e > 2.4) return;
  // ฝอยน้ำบาง ๆ รอบสาย
  put(HAZE, on * 0.17 * smoothstep(2.4, 0.9, e) * (0.35 + 0.65 * u) * N(vec2(d * 2.0 + seed, v * 2.0)));
  float aa = clamp(px * 1.4 / w, 0.06, 0.5), body = on * smoothstep(1.0 + aa * 0.5, 1.0 - aa, e); if (body <= 0.0) return;
  float a = N(vec2(d * 2.6 + seed * 3.1, v * 1.1)), b = N(vec2(d * 5.2 - seed, v * 1.7 + 9.0)), c = N(vec2(d * 8.5 + seed * 1.7, v * 2.6 + 4.0));
  body *= mix(1.0, smoothstep(0.16, 0.46, a * 0.7 + b * 0.5 + (1.0 - e) * 0.22), brk * 0.9);   // ปลายสายแตกเป็นเส้น ๆ
  put(AQUA, body * (0.30 + 0.18 * a));
  put(TEAL, body * (0.42 * smoothstep(0.45, 0.95, e) + 0.22 * smoothstep(0.62, 0.90, b)));   // ขอบสายหักเหเข้มนิด ๆ = เนื้อแก้ว
  put(LIGHT, body * 0.62 * smoothstep(0.24, 0.0, abs(d + 0.62)) * (0.45 + 0.55 * b));   // แสงขอบฝั่งแดด
  put(LIGHT, body * (0.60 * smoothstep(0.52, 0.78, c) + 0.44 * smoothstep(0.58, 0.84, a)));   // เส้นน้ำสะท้อนแสง
  put(LIGHT, body * 0.55 * smoothstep(0.80, 1.0, u));
}
`, `/** จุดน้ำกระทบ: ฟองฟูโปร่ง + หมอกน้ำลอยขึ้น · k = ขนาด */
void hit(vec2 p, vec2 c, float k, float seed) {
  vec2 q = (p - c) / k; if (abs(q.x) > 130.0 || q.y < -120.0 || q.y > 30.0) return;
  // หมอกน้ำ: ก้อนนุ่ม ๆ ลอยขึ้นแล้วจาง
  float m = N(vec2(q.x * 0.034 + seed, q.y * 0.045 + t * 0.62)) * 0.62 + N(vec2(q.x * 0.075 - seed, q.y * 0.085 + t * 1.05)) * 0.38;
  float up = clamp(-q.y / 112.0, 0.0, 1.0), g = exp(-q.x * q.x / (1800.0 + 3400.0 * up)) * smoothstep(-118.0, -14.0, q.y) * smoothstep(24.0, 2.0, q.y);   // ฟุ้งบานออกตอนลอยขึ้น
  put(HAZE, g * (0.30 + 0.70 * smoothstep(0.20, 0.66, m)) * 0.95);
  // ฟองบนผิวน้ำ
  float r = length(vec2(q.x / 34.0, (q.y - 3.0) / 8.5)), n = N(vec2(q.x * 0.16 + seed, q.y * 0.4 - t * 1.4));
  put(LIGHT, smoothstep(1.05, 0.25, r + (n - 0.5) * 0.8) * 0.86);
  // ยอดฟองแตกกระเซ็นขึ้น
  float ex = q.x / 27.0, top = (1.0 - ex * ex) * (9.0 + 27.0 * N(vec2(q.x * 0.17 + seed * 2.0, t * 3.4)));
  if (abs(ex) < 1.0) put(LIGHT, smoothstep(-top - 1.0, -top * 0.35, q.y) * smoothstep(5.0, 0.0, q.y) * 0.72);
}
`];
// ── แบบใหม่ เข้าชุดแม่น้ำในฝัน (ผู้ใช้ 31 ธ.ค. 2026: "ทำน้ำสไตล์ใหม่ตรงน้ำพุด้วย") ──
//   สายน้ำนุ่มเหมือนผ้าไหม ขอบฟุ้งไม่มีเส้นขอบหลอดแก้ว เหลือบมุกอ่อน ๆ ประกายไหลลงตามสาย · ฟองกับละอองตรงโคนสายใช้ของแบบเดิม · สีตามเวลา กลางคืนเรืองฟ้า
const NEW = [`uniform vec3 LIGHT, AQUA, TEAL, HAZE, GLOW;
`, `void water(float d, float T, float u, float w, float seed, float on) {
  float brk = smoothstep(0.50, 1.0, u), v = T * 3.0 - t * 1.35;
  d += (N(vec2(v * 0.9, seed)) - 0.5) * (0.12 + 0.34 * brk);
  float e = abs(d); if (e > 2.8) return;
  put(HAZE, on * 0.19 * smoothstep(2.8, 0.4, e) * (0.35 + 0.65 * u)); put(GLOW, on * 0.20 * smoothstep(2.6, 0.3, e));
  float aa = clamp(px * 1.4 / w, 0.06, 0.5), body = on * smoothstep(1.10 + aa * 0.5, 0.58 - aa, e); if (body <= 0.0) return;
  float a = N(vec2(d * 1.7 + seed * 3.1, v * 0.62)), b = N(vec2(d * 3.6 - seed, v * 1.05 + 9.0)), c = N(vec2(d * 7.0 + seed * 1.7, v * 1.6 + 4.0));
  body *= mix(1.0, smoothstep(0.12, 0.50, a * 0.7 + b * 0.5 + (1.0 - e) * 0.30), brk * 0.85);
  vec3 op = 0.5 + 0.5 * cos(6.2832 * (d * 0.30 + u * 0.7 + seed * 0.13 - t * 0.05 + vec3(0.0, 0.33, 0.67)));
  put(mix(AQUA, op, 0.20), body * (0.46 + 0.20 * a));
  put(TEAL, body * 0.30 * smoothstep(0.55, 0.88, b));
  put(LIGHT, body * 0.46 * smoothstep(0.80, 0.0, abs(d + 0.30)) * (0.35 + 0.65 * a));
  put(LIGHT, body * 0.74 * smoothstep(0.50, 0.80, a * 0.45 + c * 0.55));
  float k = T * 4.2 - t * 1.9, f1 = N(vec2(d * 8.5 + seed * 1.7, k * 2.6 + 4.0)), f2 = N(vec2(d * 5.2 - seed, k * 1.7 + 9.0));   // ปลายสายแตกเป็นเส้นฝอยแบบเดิม ร่วงลงไปในละออง
  put(LIGHT, body * brk * (0.72 * smoothstep(0.50, 0.76, f1) + 0.40 * smoothstep(0.56, 0.84, f2))); put(TEAL, body * brk * 0.30 * smoothstep(0.44, 0.24, f1));
  put(LIGHT, body * 0.50 * smoothstep(0.80, 1.0, u));
  vec2 g = vec2(d * 1.1 + seed, v * 4.5), id = floor(g), z = fract(g) - 0.5; float h = fract(sin(dot(id, vec2(12.99, 78.23))) * 43758.5);   // ประกายไหลลงตามสาย นาน ๆ ดวง
  put(LIGHT, on * smoothstep(1.2, 0.7, e) * step(0.90, h) * smoothstep(0.30, 0.0, length(z * vec2(1.0, 0.55))) * 0.8);
}
`, OLD[2].replace(/LIGHT/g, 'vec3(1.0)').replace(/HAZE/g, 'vec3(0.95, 0.99, 1.0)')];   // ฟองกับหมอกน้ำตรงโคนสาย = ของแบบเดิมทั้งชุดรวมสี (ผู้ใช้ 31 ธ.ค.: "ละอองน้ำที่ร่วงลงมาแบบเก่าสวยกว่า")
/** สีน้ำพุตามเวลา [กลางวัน, แดดเย็น, กลางคืน] · GLOW = เรืองแสง เฉพาะกลางคืน */
const INK = { LIGHT: [[1, 1, 1], [1, 0.97, 0.95], [0.95, 0.99, 1]], AQUA: [[0.72, 0.93, 0.99], [0.92, 0.82, 0.95], [0.58, 0.80, 1]], TEAL: [[0.34, 0.74, 0.90], [0.70, 0.58, 0.88], [0.36, 0.46, 0.92]], HAZE: [[0.97, 0.99, 1], [1, 0.92, 0.94], [0.76, 0.88, 1]], GLOW: [[0.97, 0.99, 1], [1, 0.90, 0.90], [0.30, 0.80, 1]] };
let G = null, dead = false;
/** แผ่นสุ่มนุ่ม 64 × 64 ช่อง ช่องละ 4 พิกเซล ต่อกันได้ทุกด้าน */
export function noise() {
  const n = 64, q = 4, W = n * q, g = new Float32Array(n * n), out = new Uint8Array(W * W); let r = 9301;
  for (let i = 0; i < g.length; i++) { r = (r * 16807) % 2147483647; g[i] = r / 2147483647; }
  const e = (v) => v * v * (3 - 2 * v);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = (x / q) | 0, j = (y / q) | 0, u = e(x / q - i), v = e(y / q - j), i1 = (i + 1) % n, j1 = (j + 1) % n;
    out[y * W + x] = 255 * ((g[j * n + i] * (1 - u) + g[j * n + i1] * u) * (1 - v) + (g[j1 * n + i] * (1 - u) + g[j1 * n + i1] * u) * v);
  }
  return [W, out];
}
function boot() {
  if (G || dead || typeof document === 'undefined') return;
  try {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) throw 0;
    const make = ([ink, silk, foam]) => { const p = gl.createProgram(); for (const [ty, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, makeFS(ink, silk, foam)]]) { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); } gl.bindAttribLocation(p, 0, 'P'); gl.linkProgram(p); return { p, U: null }; };
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (G?.cv === cv) G = null; dead = true; });
    cv.addEventListener('webglcontextrestored', () => { dead = false; });
    G = { cv, gl, make, par: gl.getExtension('KHR_parallel_shader_compile'), set: {}, on: false };
  } catch (e) { dead = true; if (e) console.warn('[น้ำพุ] ใช้การ์ดจอไม่ได้ — ใช้สายน้ำแบบเดิม', e); }
}
/** ตัวระบายแบบใหม่ (dream) / แบบเดิม — คอมไพล์เมื่อใช้ครั้งแรก */
function ready(dream) {
  boot(); if (!G) return null;
  const { gl, par, set } = G, e = set[dream ? 'new' : 'old'] ||= G.make(dream ? NEW : OLD); if (e.U) return e;
  if (par && !gl.getProgramParameter(e.p, par.COMPLETION_STATUS_KHR)) return null;
  if (!gl.getProgramParameter(e.p, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.warn('[น้ำพุ] คอมไพล์ไม่ผ่าน', gl.getShaderInfoLog(gl.getAttachedShaders(e.p)[1]) || gl.getProgramInfoLog(e.p)); G = null; dead = true; return null; }
  if (!G.on) {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const [W, data] = noise(); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, W, W, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, data);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    G.on = true;
  }
  e.U = {}; for (const k of ['vp', 'win', 't', 'px', ...Object.keys(INK)]) e.U[k] = gl.getUniformLocation(e.p, k);
  return e;
}
/** เริ่มเตรียมไว้ก่อนเดินไปถึงน้ำพุ */
export const primeFalls = (dream = false) => { ready(dream); };
/** รอให้พร้อม (หน้าจัดเมืองถ่ายภาพนิ่ง) */
export async function warmFalls(ms = 2500) { for (const t0 = performance.now(); performance.now() - t0 < ms && !ready() && !dead; ) await new Promise((r) => setTimeout(r, 30)); }
/** วาดสายน้ำทั้งหมดลง c (c อยู่ในพิกัดภาพแบบแล้ว) · t = เฟรม · คืน false = ยังไม่พร้อม */
export function drawFalls(c, t, S = null) {   // S = ช่วงเวลา → ระบายแบบใหม่ · null = แบบเดิม
  const e = ready(!!S); if (!e || G.gl.isContextLost()) return false;
  const { cv, gl } = G, { U } = e, [x, y, w, h] = AREA, z = Math.min(c.getTransform().a, 1300 / w), W = Math.max(8, Math.round(w * z)), Hh = Math.max(8, Math.round(h * z));
  if (cv.width !== W || cv.height !== Hh) { cv.width = W; cv.height = Hh; }
  gl.useProgram(e.p); if (S) for (const k in INK) gl.uniform3f(U[k], ...[0, 1, 2].map((i) => INK[k][0][i] * S.day + INK[k][1][i] * S.dusk + INK[k][2][i] * S.night));
  gl.viewport(0, 0, W, Hh); gl.uniform2f(U.vp, W, Hh); gl.uniform4f(U.win, x, y, w, h); gl.uniform1f(U.t, (t / 60) % 600); gl.uniform1f(U.px, w / W);
  gl.drawArrays(gl.TRIANGLES, 0, 3); c.drawImage(cv, x, y, w, h); return true;
}
