// src/town/rim-gl.js
// ─────────────────────────────────────────────────────────────
// แสงขอบ (rim-light.js) ชั้น "เส้นแสงฝั่งที่โดนแสง" แบบให้การ์ดจอคิดรวดเดียว (perf · 4 ธ.ค. 2026)
//
// สูตรเดียวกับทาง 2D ทุกขั้น แค่ย้ายมาคิดใน shader:
//   แถบขอบ = เนื้อตัวที่เลื่อนไปทางแสง OL หน่วย × (1 − เนื้อตัวที่เลื่อน OL+หนา) · หัวบาง (1.5/3.2) ตัวหนา (3/7)
//   แถบเต็มความละเอียด เบลอแบบแปะซ้ำ 9 จุด (น้ำหนักเดิม) + แถบครึ่งความละเอียดขยายกลับ · บวกกันแบบ lighter
//   ย้อมสีแสงแต่ละแหล่ง แล้วตัดด้วยรูปตัว (destination-in)
// ทาง 2D ต้องสลับผืนวาด ~60 รอบต่อตัวต่อเฟรม (การ์ดจอมือถือเสียเวลากับการสลับผืนมาก) — ทางนี้เหลือ 4 รอบ
// ภาพต่างจากทาง 2D แค่เศษการปัดสี (เทียบด้วยภาพก่อนเปิดใช้) · ใช้ WebGL ไม่ได้ = คืน null → ผู้เรียกใช้ทาง 2D เดิม
// ─────────────────────────────────────────────────────────────
export const RIM_GL = { on: false };   // เมืองเปิดเอง (town/main.js) · เกมหลัก/หน้าแรกยังเป็นทาง 2D เดิม

const VS = 'attribute vec2 P; void main(){ gl_Position = vec4(P, 0.0, 1.0); }';
const PRE = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
// อ่านค่าความทึบของภาพ ณ พิกัดภาพ (พิกเซล แกน y ลง) — นอกภาพ = ว่าง (เหมือน drawImage ที่ไม่มีอะไรนอกผืน)
// flip = ผืนที่ shader วาดเอง (แกน y ขึ้น วางมุมล่างซ้ายของเท็กซ์เจอร์) · ไม่ flip = ภาพที่อัปโหลดจาก canvas
const SAMPLE = (name, ret, sw) => `
uniform sampler2D ${name}T; uniform vec2 ${name}Size, ${name}Tex; uniform float ${name}Flip;
${ret} ${name}At(vec2 p) {
  if (p.x < 0.0 || p.y < 0.0 || p.x > ${name}Size.x || p.y > ${name}Size.y) return ${ret}(0.0);
  vec2 t = vec2(p.x, ${name}Flip > 0.5 ? ${name}Size.y - p.y : p.y) / ${name}Tex;
  return texture2D(${name}T, t)${sw};
}`;

// ผืนครึ่งความละเอียด (= drawImage(O, 0, 0, w2, h2) ทาง 2D)
const FS_DOWN = PRE + SAMPLE('O', 'float', '.a') + `
uniform vec2 vp; uniform vec2 k;
void main() {
  vec2 p = vec2(gl_FragCoord.x, vp.y - gl_FragCoord.y);
  gl_FragColor = vec4(OAt(p * k));
}`;

// แถบขอบ 4 ช่อง: แสง 1 (หัว, ตัว) · แสง 2 (หัว, ตัว) — shade = ความทึบหลังทาเงาในตัวแบบ multiply (a + a(1−a))
const FS_BAND = PRE + SAMPLE('S', 'float', '.a') + `
uniform vec2 vp; uniform vec2 u0, u1; uniform float q, OL, tH, tB, ns, shade;
float A(vec2 p) { float a = SAt(p); return shade > 0.5 ? a + a * (1.0 - a) : a; }
float band(vec2 p, vec2 u, float t) { return A(p + u * OL * q) * (1.0 - A(p + u * (OL + t) * q)); }
void main() {
  vec2 p = vec2(gl_FragCoord.x, vp.y - gl_FragCoord.y);
  vec4 o = vec4(band(p, u0, tH), band(p, u0, tB), 0.0, 0.0);
  if (ns > 1.5) { o.b = band(p, u1, tH); o.a = band(p, u1, tB); }
  gl_FragColor = o;
}`;

// รวม: เบลอ 9 จุดของแถบเต็ม + แถบครึ่งขยายกลับ · ย้อมสี · บวก (lighter) · ตัดด้วยรูปตัว
const FS_FINAL = PRE + SAMPLE('D', 'vec4', '') + SAMPLE('R', 'vec4', '') + SAMPLE('O', 'float', '.a') + `
uniform vec2 vp; uniform float ny, ns, shade, qH, qB;
uniform vec3 c0, c1; uniform vec2 a0, a1;
uniform vec3 taps[9];
void main() {
  vec2 p = vec2(gl_FragCoord.x, vp.y - gl_FragCoord.y);
  bool head = floor(p.y) < ny;
  float qq = head ? qH : qB;
  vec4 s = vec4(0.0);
  for (int i = 0; i < 9; i++) s += taps[i].z * DAt(p - taps[i].xy * qq);
  vec4 h = RAt(p * RSize / vp);
  float A0 = a0.x * (head ? s.r : s.g) + a0.y * (head ? h.r : h.g);
  vec3 col = c0 * A0; float al = A0;
  if (ns > 1.5) { float A1 = a1.x * (head ? s.b : s.a) + a1.y * (head ? h.b : h.a); col += c1 * A1; al += A1; }
  float ao = OAt(p); if (shade > 0.5) ao = ao + ao * (1.0 - ao);
  gl_FragColor = vec4(min(col, vec3(1.0)), min(al, 1.0)) * ao;
}`;

let G = null, dead = false;

function setup() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 1;
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false, alpha: true, depth: false, stencil: false });
  if (!gl) return null;
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const vs = sh(gl.VERTEX_SHADER, VS);
  const prog = (fs) => {
    const p = gl.createProgram();
    gl.attachShader(p, vs); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'P'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const U = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const nm = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, ''); U[nm] = gl.getUniformLocation(p, nm); }
    return { p, U };
  };
  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);   // ใช้แค่ความทึบ — ไม่ต้องให้เบราว์เซอร์แปลงสี
  const tex = () => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  // ผืนกลาง (วาดด้วย shader) — โตตามตัวที่ใหญ่สุดที่เคยเจอ ไม่ย่อกลับ (ไม่สร้างใหม่ทุกเฟรม)
  const rt = () => ({ t: tex(), f: gl.createFramebuffer(), w: 0, h: 0 });
  const g = {
    cv, gl, oT: tex(), mk: rt(), r: rt(), d: rt(),
    down: prog(FS_DOWN), band: prog(FS_BAND), fin: prog(FS_FINAL),
  };
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; G = null; });
  return g;
}

function fit(gl, R, w, h) {
  if (R.w >= w && R.h >= h) return;
  R.w = Math.max(R.w, w); R.h = Math.max(R.h, h);
  gl.bindTexture(gl.TEXTURE_2D, R.t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, R.w, R.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.bindFramebuffer(gl.FRAMEBUFFER, R.f);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, R.t, 0);
}

/** ผูกเท็กซ์เจอร์ name ของ shader ไว้ที่ช่อง unit · size = ขนาดภาพจริง · tex = ขนาดเท็กซ์เจอร์ · flip = ผืนที่ shader วาด */
function bindSrc(gl, P, name, unit, t, size, texSize, flip) {
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.uniform1i(P.U[name + 'T'], unit);
  gl.uniform2f(P.U[name + 'Size'], size[0], size[1]);
  gl.uniform2f(P.U[name + 'Tex'], texSize[0], texSize[1]);
  gl.uniform1f(P.U[name + 'Flip'], flip ? 1 : 0);
}

/**
 * คิดชั้นเส้นแสง (Lr ของ rim-light.js) จากผืนตัวน้อง O (ยังไม่ทาเงาในตัว)
 * o: { srcs: [{ux, uy, col:'r,g,b', a1, a2}] (≤2), ny, SXU, OL, BLUR, taps, shade }
 * คืน { cv, sy } — ภาพอยู่ที่ cv (0, sy, W, Hh) · ใช้ไม่ได้ = null (ผู้เรียกใช้ทาง 2D)
 */
export function rimLayerGL(O, W, Hh, o) {
  if (dead) return null;
  if (!G) { try { G = setup(); } catch (e) { console.warn('rim-gl', e); G = null; } if (!G) { dead = true; return null; } }
  const { gl, cv } = G;
  if (gl.isContextLost()) return null;
  if (cv.width < W || cv.height < Hh) { cv.width = Math.max(cv.width, W); cv.height = Math.max(cv.height, Hh); }
  const w2 = Math.ceil(W / 2), h2 = Math.ceil(Hh / 2);
  fit(gl, G.mk, w2, h2); fit(gl, G.r, w2, h2); fit(gl, G.d, W, Hh);
  const ns = Math.min(2, o.srcs.length), s0 = o.srcs[0], s1 = o.srcs[1] || s0;
  const shade = o.shade ? 1 : 0;

  // ตัวน้อง → เท็กซ์เจอร์
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.oT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, O);

  const pass = (R, w, h) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, R ? R.f : null);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);   // ล้างทั้งผืน = ไม่มีของค้างจากตัวก่อน
  };

  // 1) ผืนครึ่ง
  let P = G.down; gl.useProgram(P.p);
  pass(G.mk, w2, h2);
  bindSrc(gl, P, 'O', 0, G.oT, [W, Hh], [W, Hh], false);
  gl.uniform2f(P.U.vp, w2, h2); gl.uniform2f(P.U.k, W / w2, Hh / h2);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  // 2) แถบ: ครึ่งความละเอียด (จากผืนครึ่ง ยังไม่ทาเงา) · เต็มความละเอียด (จากตัวน้องหลังทาเงา)
  P = G.band; gl.useProgram(P.p);
  gl.uniform2f(P.U.u0, s0.ux, s0.uy); gl.uniform2f(P.U.u1, s1.ux, s1.uy);
  gl.uniform1f(P.U.OL, o.OL); gl.uniform1f(P.U.ns, ns);
  pass(G.r, w2, h2);
  bindSrc(gl, P, 'S', 1, G.mk.t, [w2, h2], [G.mk.w, G.mk.h], true);
  gl.uniform2f(P.U.vp, w2, h2); gl.uniform1f(P.U.q, o.SXU / 2); gl.uniform1f(P.U.tH, 3.2); gl.uniform1f(P.U.tB, 7); gl.uniform1f(P.U.shade, 0);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  pass(G.d, W, Hh);
  bindSrc(gl, P, 'S', 0, G.oT, [W, Hh], [W, Hh], false);
  gl.uniform2f(P.U.vp, W, Hh); gl.uniform1f(P.U.q, o.SXU); gl.uniform1f(P.U.tH, 1.5); gl.uniform1f(P.U.tB, 3); gl.uniform1f(P.U.shade, shade);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

  // 3) รวมลงผืนที่ส่งกลับ (มุมล่างซ้ายของ canvas = แถวบนของภาพอยู่ที่ cv.height − Hh)
  P = G.fin; gl.useProgram(P.p);
  pass(null, W, Hh);
  bindSrc(gl, P, 'D', 1, G.d.t, [W, Hh], [G.d.w, G.d.h], true);
  bindSrc(gl, P, 'R', 2, G.r.t, [w2, h2], [G.r.w, G.r.h], true);
  bindSrc(gl, P, 'O', 0, G.oT, [W, Hh], [W, Hh], false);
  gl.uniform2f(P.U.vp, W, Hh);
  gl.uniform1f(P.U.ny, o.ny); gl.uniform1f(P.U.ns, ns); gl.uniform1f(P.U.shade, shade);
  gl.uniform1f(P.U.qH, Math.max(0, o.BLUR * 0.75) * o.SXU); gl.uniform1f(P.U.qB, Math.max(0, o.BLUR) * o.SXU);
  const rgb = (s) => s.col.split(',').map((v) => +v / 255);
  gl.uniform3fv(P.U.c0, rgb(s0)); gl.uniform3fv(P.U.c1, rgb(s1));
  gl.uniform2f(P.U.a0, s0.a1, s0.a2); gl.uniform2f(P.U.a1, s1.a1, s1.a2);
  const T = new Float32Array(27);
  // ไม่เบลอ (BLUR ≤ 0) = แปะแถบตรง ๆ ครั้งเดียว (น้ำหนักรวม 1 ที่จุดกลาง)
  o.taps.forEach(([x, y, w], i) => { T[i * 3] = x; T[i * 3 + 1] = y; T[i * 3 + 2] = o.BLUR > 0 ? w : (i === 0 ? 1 : 0); });
  gl.uniform3fv(P.U.taps, T);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  return { cv, sy: cv.height - Hh };
}
