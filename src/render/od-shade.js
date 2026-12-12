// src/render/od-shade.js
// ─────────────────────────────────────────────────────────────
// แสงเงาพิเศษของหน้าเปิดตัวสกิน (ผู้ใช้ 12 ธ.ค. 2026 · ต้นแบบในหน้า shade-lab.html — ยังไม่ต่อเข้าเกม)
//
// รับสองชั้นจาก drawOdScene (od-stage.js · st.layer): ฉาก (bg) + ตัวน้อง (cat · พื้นใส) แล้วให้การ์ดจอประกอบ:
//   1) ฉาก: ลำแสงไล่สีจากด้านบน · ไฟสีส่องจากสองข้าง · แสงโบเก้ลอย (ทั้งหมดอยู่หลังตัวน้อง) · โฟกัส · เงานุ่มใต้เท้า
//   2) ตัวน้อง: ลดเส้นขอบตัด (เส้นเข้มบาง → สีเนื้อข้าง ๆ) · แสงขอบไล่จาง (ฝั่งโดนแสง + ข้างซ้ายชมพู/ขวาฟ้า) · ไล่แสงบน-ล่าง
//      (แสงวาบขาววิ่งผ่านตัวถอดออกแล้ว ผู้ใช้ไม่เอา 12 ธ.ค.)
//      ทุกอย่างคูณด้วยความทึบของตัวน้อง = แสงอยู่ในรูปเสมอ ไม่ล้นขอบ ไม่มีเส้นขอบตัด (กฎ no-outline / white-highlight-inside)
//   3) แสงฟุ้ง (bloom): ดึงส่วนที่สว่างจัด ย่อ 1/4 เบลอสองทาง แล้วบวกกลับ — ประกาย/ฟองสบู่/คทาเรืองขึ้น
//   4) จบ: ปรับโทนสี (ความสด/คอนทราสต์/ย้อมเงาชมพู) + ขอบจอมืดนุ่ม ๆ
// ใช้ WebGL ไม่ได้ = create() คืน null → ผู้เรียกวาดแบบเดิม
// ─────────────────────────────────────────────────────────────

const VS = 'attribute vec2 P; varying vec2 vUv; void main(){ vUv = P * 0.5 + 0.5; gl_Position = vec4(P, 0.0, 1.0); }';
const PRE = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
`;

// ชั้นประกอบ: ฉาก + ลำแสง + เงาใต้เท้า + ตัวน้องที่ลงแสงแล้ว
const FS_COMPOSE = PRE + `
uniform sampler2D tBg, tCat;
uniform vec2 uRes, uLight, uFeet;
uniform float uTime, uUnit;
uniform float uRays, uRayHue, uBokeh, uWash, uAO, uRim, uSide, uShade, uFocus, uLine;
uniform vec3 cRay, cRim, cSideL, cSideR, cWashL, cWashR;
float catA(vec2 px) { return texture2D(tCat, px / uRes).a; }
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
vec3 pastel(float t) { return mix(vec3(1.0), 0.5 + 0.5 * cos(6.2831 * (t + vec3(0.0, 0.33, 0.67))), 0.5); }
float lumOf(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
// ขอบตัวน้องฝั่ง dir เปิดโล่งแค่ไหน — สุ่มหลายระยะ + เอียง ±20° น้ำหนักลดตามระยะ = แสงไล่จางจากขอบเข้าในเนื้อ (ไม่เป็นเส้นแถบแปะ)
float edgeOpen(vec2 px, vec2 dir, float st) {
  vec2 side = vec2(-dir.y, dir.x) * 0.36;
  float s = 0.0, w = 0.0;
  for (int i = 1; i <= 5; i++) {
    float k = float(i) * st, wi = 1.0 - float(i - 1) * 0.16;
    s += wi * (2.0 - catA(px + (dir + side) * k) - catA(px + (dir - side) * k));
    w += wi * 2.0;
  }
  return s / w;
}
void main() {
  vec2 uv = vUv;
  vec2 px = uv * uRes;
  vec4 bg = texture2D(tBg, uv);
  vec4 cat = texture2D(tCat, uv);   // premultiplied
  vec3 col = bg.rgb;
  float asp = uRes.x / uRes.y;
  float behind = 1.0 - cat.a;

  // ── ลำแสงจากด้านบน: แฉกตามมุม (ไซน์หลายความถี่เลื่อนช้า) · จางตามระยะ · เฉพาะครึ่งล่างของจุดแสง ──
  vec2 d = (uv - uLight) * vec2(asp, 1.0);
  float dist = length(d);
  float ang = atan(d.x, -d.y);
  float s1 = 0.5 + 0.5 * sin(ang * 17.0 + uTime * 0.21);
  float s2 = 0.5 + 0.5 * sin(ang * 29.0 - uTime * 0.13 + 1.7);
  float s3 = 0.5 + 0.5 * sin(ang * 7.0 + uTime * 0.08 + 0.4);
  float streak = pow((s1 * 0.55 + s2 * 0.3 + s3 * 0.45) / 1.3, 5.0);   // ยกกำลังสูง = เป็นแฉกชัด ไม่ใช่หมอกขาวทั้งฉาก
  float down = smoothstep(-0.05, 0.25, -d.y);   // ลงจากจุดแสง (uv y ขึ้น)
  float fall = exp(-dist * 2.0) * down;
  float glow = exp(-dist * 6.0);
  vec3 rayCol = mix(cRay, pastel(ang * 0.35 + uTime * 0.015), uRayHue);   // แต่ละแฉกไล่สีพาสเทล เลื่อนช้า ๆ
  vec3 ray = rayCol * clamp((streak * fall * 0.75 + glow * 0.12) * uRays, 0.0, 1.0);
  // ไฟสีส่องจากสองข้างฉาก (ซ้ายชมพู ขวาฟ้าม่วง)
  vec2 wl = (uv - vec2(-0.05, 0.4)) * vec2(asp, 1.0), wr = (uv - vec2(1.05, 0.4)) * vec2(asp, 1.0);
  vec3 wash = (cWashL * exp(-dot(wl, wl) * 2.0) + cWashR * exp(-dot(wr, wr) * 2.0)) * uWash * 0.45;
  // แสงโบเก้ลอยช้า ๆ (วงกลมนุ่ม ขอบสว่างกว่ากลางนิด ๆ) สีพาสเทลคละ
  vec3 bok = vec3(0.0);
  if (uBokeh > 0.0) {
    for (int i = 0; i < 18; i++) {
      float f = float(i), h1 = hash(f + 1.0), h2 = hash(f + 7.3), h3 = hash(f + 13.1);
      vec2 p = vec2(h1 + 0.02 * sin(uTime * 0.3 + f), fract(h2 + uTime * (0.006 + 0.01 * h3)));
      float r = 0.016 + 0.03 * h3;
      float dl = length((uv - p) * vec2(asp, 1.0));
      float disc = smoothstep(r, r * 0.55, dl);
      float ring = smoothstep(r * 0.5, r * 0.85, dl) * disc;
      float tw = (0.55 + 0.45 * sin(uTime * (0.7 + h1) + f * 2.1)) * sin(p.y * 3.1416);
      bok += pastel(h2 * 0.8 + 0.85) * (disc * 0.35 + ring * 0.3) * tw;
    }
  }
  // โฟกัส: ฉากไกลจากตัวน้องหม่นลงนิด (โทนม่วงชมพู ไม่ใช่เทา) ให้น้องเด่น
  vec2 fc = (px - (uFeet + vec2(0.0, 110.0 * uUnit))) / (vec2(190.0, 150.0) * uUnit);
  float spot = exp(-dot(fc, fc) * 0.7);
  col *= mix(vec3(1.0), mix(vec3(0.84, 0.8, 0.9), vec3(1.0), spot), uFocus);
  vec3 light = clamp(ray + wash + bok * uBokeh * 0.5, 0.0, 1.0) * behind;   // แสงทั้งหมดอยู่หลังตัวน้องเสมอ
  col = 1.0 - (1.0 - col) * (1.0 - light);   // screen: สว่างขึ้นแต่ไม่ขาวโพลน

  // ── เงานุ่มใต้เท้า (ทรงรีแบนกว้างกว่าเงาเดิม) ──
  vec2 q = (px - uFeet) / (vec2(70.0, 14.0) * uUnit);
  float ao = exp(-dot(q, q) * 1.4);
  col *= 1.0 - uAO * 0.32 * ao * (1.0 - cat.a);

  // ── ตัวน้อง ──
  vec3 c = cat.rgb;
  if (cat.a > 0.003) {
    vec3 un = cat.rgb / cat.a;
    float lum = lumOf(un);
    // ── ลดเส้นขอบตัด: พิกเซลเข้มที่ "บาง" (สองฝั่งตรงข้ามสว่างกว่า หรือฝั่งหนึ่งเป็นนอกตัว) = เส้นขอบ
    //    → เปลี่ยนเป็นสีเนื้อข้าง ๆ ที่เข้มลงนิด (เส้นสี) · ตาดำ/ก้อนสีเข้มใหญ่ไม่โดน เพราะรอบข้างเข้มเหมือนกัน
    if (uLine > 0.0 && lum < 0.55) {
      float R = 1.3 * uUnit;
      vec3 fill = vec3(0.0); float fw = 0.0, line = 0.0;
      for (int i = 0; i < 4; i++) {
        float a = float(i) * 0.7854;
        vec2 dv = vec2(cos(a), sin(a)) * R;
        vec4 pp = texture2D(tCat, (px + dv) / uRes), nn = texture2D(tCat, (px - dv) / uRes);
        vec3 pu = pp.rgb / max(pp.a, 0.001), nu = nn.rgb / max(nn.a, 0.001);
        float pb = pp.a < 0.5 ? 1.0 : smoothstep(0.08, 0.25, lumOf(pu) - lum);
        float nb = nn.a < 0.5 ? 1.0 : smoothstep(0.08, 0.25, lumOf(nu) - lum);
        line = max(line, pb * nb);
        float wp = step(0.5, pp.a) * smoothstep(0.3, 0.7, lumOf(pu)), wn = step(0.5, nn.a) * smoothstep(0.3, 0.7, lumOf(nu));
        fill += pu * wp + nu * wn; fw += wp + wn;
      }
      if (fw > 0.01) un = mix(un, fill / fw * vec3(0.72, 0.6, 0.68), line * uLine * (1.0 - smoothstep(0.3, 0.55, lum)));
    }
    c = un * cat.a;
    // ไล่แสงในตัว: ด้านบนอุ่นสว่าง ด้านล่างม่วงหม่นนิด ๆ (สูงจากเท้า ~ 230 หน่วย)
    float h = clamp((px.y - uFeet.y) / (230.0 * uUnit), 0.0, 1.0);
    vec3 tone = mix(vec3(0.9, 0.86, 0.98), vec3(1.05, 1.02, 1.0), h);
    c *= mix(vec3(1.0), tone, uShade);
    // แสงขอบ (ไล่จางเข้าในเนื้อ) · ไม่ลงบนเส้นสีเข้มเดิม (จุดหนวด ขนตา)
    float keep = smoothstep(0.38, 0.72, lum);
    float st = 1.5 * uUnit;
    vec2 Ld = normalize(uLight * uRes - px);
    float r = pow(edgeOpen(px, Ld, st), 1.3) * cat.a;
    float sl = pow(edgeOpen(px, vec2(-1.0, 0.0), st), 1.3) * cat.a;
    float sr = pow(edgeOpen(px, vec2(1.0, 0.0), st), 1.3) * cat.a;
    c += cRim * r * uRim * 0.6 * keep;
    c += (cSideL * sl + cSideR * sr) * uSide * 0.5 * keep;   // ไฟสีส่องข้างตัว: ซ้ายชมพู ขวาฟ้า
  }
  col = col * (1.0 - cat.a) + c;
  gl_FragColor = vec4(col, 1.0);
}`;

// ดึงส่วนสว่าง + ย่อ (เฉลี่ย 4 จุด)
const FS_BRIGHT = PRE + `
uniform sampler2D tSrc, tCat; uniform vec2 uTexel; uniform float uTh;
// เฉพาะจุดสว่างจ้า (ประกาย ฟอง อัญมณี) — ฉากพาสเทลสว่างเกือบทั้งภาพ ใช้ค่าความสว่างตรง ๆ จะฟุ้งทั้งจอ จึงดูช่องสีที่ต่ำสุดด้วย (ขาวจัด = ทุกช่องสูง)
vec3 pick(vec2 uv) { vec3 c = texture2D(tSrc, uv).rgb; float w = min(min(c.r, c.g), c.b); float l = dot(c, vec3(0.299, 0.587, 0.114)); return c * smoothstep(uTh, 1.0, w) * smoothstep(uTh - 0.05, 1.0, l) * (1.0 - 0.9 * texture2D(tCat, uv).a); }   // ขนขาวของน้องไม่ฟุ้ง
void main() {
  vec2 o = uTexel * 0.5;
  gl_FragColor = vec4((pick(vUv + vec2(-o.x, -o.y)) + pick(vUv + vec2(o.x, -o.y)) + pick(vUv + vec2(-o.x, o.y)) + pick(vUv + o)) * 0.25, 1.0);
}`;

// เบลอเกาส์ 9 จุด ทีละแกน
const FS_BLUR = PRE + `
uniform sampler2D tSrc; uniform vec2 uDir;
void main() {
  vec3 s = texture2D(tSrc, vUv).rgb * 0.2270;
  s += (texture2D(tSrc, vUv + uDir * 1.3846).rgb + texture2D(tSrc, vUv - uDir * 1.3846).rgb) * 0.3162;
  s += (texture2D(tSrc, vUv + uDir * 3.2308).rgb + texture2D(tSrc, vUv - uDir * 3.2308).rgb) * 0.0703;
  gl_FragColor = vec4(s, 1.0);
}`;

// จบ: + แสงฟุ้ง · โทนสี · ขอบจอ · เทียบก่อน/หลัง (ซ้ายเส้น = ภาพเดิมไม่มี shader)
const FS_FINAL = PRE + `
uniform sampler2D tComp, tBloom, tBg, tCat;
uniform vec2 uRes;
uniform float uBloom, uSat, uContrast, uTint, uVig, uSplit;
uniform vec3 cBloom, cTint;
void main() {
  vec2 uv = vUv;
  if (uv.x < uSplit) {
    vec4 bg = texture2D(tBg, uv), cat = texture2D(tCat, uv);
    gl_FragColor = vec4(bg.rgb * (1.0 - cat.a) + cat.rgb, 1.0);
    if (abs(uv.x - uSplit) * uRes.x < 1.5) gl_FragColor = vec4(1.0);
    return;
  }
  vec3 col = texture2D(tComp, uv).rgb;
  vec3 bl = texture2D(tBloom, uv).rgb;
  col = 1.0 - (1.0 - col) * (1.0 - clamp(bl * cBloom * uBloom, 0.0, 1.0));   // screen
  // โทนสี
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(l), col, 1.0 + uSat);
  col = (col - 0.5) * (1.0 + uContrast) + 0.5;
  col = mix(col, col * cTint, uTint * (1.0 - smoothstep(0.25, 0.9, l)));   // ย้อมเฉพาะส่วนมืด-กลาง
  // ขอบจอมืดนุ่ม (ม่วง ไม่ใช่ดำ)
  vec2 e = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0);
  float v = smoothstep(0.45, 1.15, length(e));
  col = mix(col, col * vec3(0.72, 0.6, 0.82), v * uVig);
  if (abs(uv.x - uSplit) * uRes.x < 1.5) col = vec3(1.0);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

export const SHADE_DEFAULT = {
  rays: 0.7, rayHue: 0.7, wash: 0.7, bokeh: 0.8, focus: 0.6, ao: 0.8, rim: 0.7, side: 0.8, shade: 0.7, line: 0.75,
  bloom: 0.8, bloomTh: 0.9, sat: 0.16, contrast: 0.06, tint: 0.35, vig: 0.55,
  lightX: 0.5, lightY: 0.06,
  cRay: [1.0, 0.92, 0.98], cRim: [1.0, 0.92, 0.97],
  cSideL: [1.0, 0.55, 0.85], cSideR: [0.55, 0.8, 1.0], cWashL: [1.0, 0.45, 0.78], cWashR: [0.5, 0.68, 1.0],
  cBloom: [1.0, 0.85, 0.97], cTint: [1.05, 0.9, 1.08],
};

function compile(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
  return sh;
}
function program(gl, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, VS));
  gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
  gl.bindAttribLocation(p, 0, 'P');
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
  return { p, u };
}
function tex(gl) {
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return t;
}
function target(gl, w, h) {
  const t = tex(gl);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  return { t, fb, w, h };
}

/**
 * สร้างตัวลงแสงบน canvas ที่ให้มา (WebGL) — คืน { render(bg, cat, opt), canvas } หรือ null ถ้าไม่มี WebGL
 * render: bg / cat = canvas 2D ขนาดเท่ากัน · opt = SHADE_DEFAULT + { time (วินาที), feet: [x, y] พิกเซล, unit (พิกเซลต่อหน่วยเกม), split (0..1 · 0 = ลงแสงทั้งจอ) }
 */
export function createOdShade(canvas) {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: false, alpha: false, antialias: false });
  if (!gl) return null;
  let P;
  try {
    P = { comp: program(gl, FS_COMPOSE), bright: program(gl, FS_BRIGHT), blur: program(gl, FS_BLUR), fin: program(gl, FS_FINAL) };
  } catch (e) { console.warn('od-shade', e); return null; }
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tBg = tex(gl), tCat = tex(gl);
  let comp = null, b1 = null, b2 = null, W = 0, H = 0;

  function size(w, h) {
    if (w === W && h === H) return;
    W = w; H = h;
    for (const x of [comp, b1, b2]) if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.fb); }
    comp = target(gl, w, h);
    const bw = Math.max(1, w >> 2), bh = Math.max(1, h >> 2);
    b1 = target(gl, bw, bh);
    b2 = target(gl, bw, bh);
  }
  function upload(t, src) {
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
  }
  function bind(unit, t, loc) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(loc, unit); }
  function pass(prog, to, w, h) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null);
    gl.viewport(0, 0, w, h);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function render(bg, cat, opt) {
    const o = { ...SHADE_DEFAULT, ...opt };
    const w = bg.width, h = bg.height;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    size(w, h);
    upload(tBg, bg);
    upload(tCat, cat);
    // พิกัด: ภาพ 2D แกน y ลง → shader แกน y ขึ้น (พลิกตอนอัปโหลดแล้ว)
    const feet = [o.feet[0], h - o.feet[1]];

    let p = P.comp; gl.useProgram(p.p);
    bind(0, tBg, p.u.tBg); bind(1, tCat, p.u.tCat);
    gl.uniform2f(p.u.uRes, w, h);
    gl.uniform2f(p.u.uLight, o.lightX, 1 - o.lightY);
    gl.uniform2f(p.u.uFeet, feet[0], feet[1]);
    gl.uniform1f(p.u.uTime, o.time);
    gl.uniform1f(p.u.uUnit, o.unit);
    for (const [k, n] of [['uRays', 'rays'], ['uRayHue', 'rayHue'], ['uBokeh', 'bokeh'], ['uWash', 'wash'], ['uAO', 'ao'], ['uRim', 'rim'], ['uSide', 'side'], ['uShade', 'shade'], ['uFocus', 'focus'], ['uLine', 'line']]) gl.uniform1f(p.u[k], o[n]);
    for (const k of ['cRay', 'cRim', 'cSideL', 'cSideR', 'cWashL', 'cWashR']) gl.uniform3fv(p.u[k], o[k]);
    pass(p, comp, w, h);

    if (o.bloom > 0) {
      p = P.bright; gl.useProgram(p.p);
      bind(0, comp.t, p.u.tSrc); bind(1, tCat, p.u.tCat);
      gl.uniform2f(p.u.uTexel, 1 / w, 1 / h);
      gl.uniform1f(p.u.uTh, o.bloomTh);
      pass(p, b1, b1.w, b1.h);
      p = P.blur; gl.useProgram(p.p);
      for (let i = 0; i < 2; i++) {   // สองรอบ = ฟุ้งกว้างนุ่ม
        bind(0, b1.t, p.u.tSrc); gl.uniform2f(p.u.uDir, (1 + i) / b1.w, 0); pass(p, b2, b2.w, b2.h);
        bind(0, b2.t, p.u.tSrc); gl.uniform2f(p.u.uDir, 0, (1 + i) / b1.h); pass(p, b1, b1.w, b1.h);
      }
    }

    p = P.fin; gl.useProgram(p.p);
    bind(0, comp.t, p.u.tComp); bind(1, b1.t, p.u.tBloom); bind(2, tBg, p.u.tBg); bind(3, tCat, p.u.tCat);
    gl.uniform2f(p.u.uRes, w, h);
    gl.uniform1f(p.u.uBloom, o.bloom > 0 ? o.bloom : 0);
    gl.uniform1f(p.u.uSat, o.sat); gl.uniform1f(p.u.uContrast, o.contrast);
    gl.uniform1f(p.u.uTint, o.tint); gl.uniform1f(p.u.uVig, o.vig);
    gl.uniform1f(p.u.uSplit, o.split || 0);
    gl.uniform3fv(p.u.cBloom, o.cBloom); gl.uniform3fv(p.u.cTint, o.cTint);
    pass(p, null, w, h);
  }
  return { render, canvas, gl };
}
