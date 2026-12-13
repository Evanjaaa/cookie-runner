// src/render/scene-light.js
// ─────────────────────────────────────────────────────────────
// แสงพิเศษบนพื้นหลังโปรไฟล์ (ผู้ใช้ 12 ธ.ค. 2026 · แบบ 1 = ลงแสงเฉพาะฉากหลัง ตัวน้องเหมือนในเกมทุกที่)
// สูตรเดียวกับฝั่งฉากของ od-shade.js (หน้าทดลอง shade-lab) แต่ไม่ต้องอ่านภาพพื้นหลัง:
//   canvas WebGL พื้นดำ วาดเฉพาะ "แสง" แล้ววางทับพื้นหลังด้วย mix-blend-mode: screen (ดำ = ไม่เปลี่ยน)
//   → พื้นหลัง SVG เดิม (มีอนิเมชันของมันเอง) ไม่ถูกแตะ · ตัวน้องอยู่ชั้นบนกว่า = แสงอยู่หลังตัวน้องเสมอ
//   ลำแสงไล่สีจากด้านบน · ไฟสีส่องจากสองข้าง · แสงโบเก้ลอย · แสงนวลหลังตัวน้อง — สีตามธีมพื้นหลัง (THEMES)
//   โฟกัส (ฉากรอบนอกหม่นลงนิด) = ชั้น CSS multiply แยก (.scene-shade) ตำแหน่งตามตัวน้อง
// วาดครึ่งความละเอียด (แสงนุ่มทั้งหมด ไม่มีรายละเอียดคม) · หยุดเองเมื่อหน้าถูกซ่อน · ลดการเคลื่อนไหว = ภาพนิ่ง
// WebGL ไม่ได้ = ไม่มีแสง (พื้นหลังเดิม)
// ─────────────────────────────────────────────────────────────

const VS = 'attribute vec2 P; varying vec2 vUv; void main(){ vUv = P * 0.5 + 0.5; gl_Position = vec4(P, 0.0, 1.0); }';
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform vec2 uRes, uLight, uCat;
uniform float uTime, uUnit, uRays, uRayHue, uWash, uBokeh, uHalo, uBokHue, uBokSpread;
uniform vec3 cRay, cWashL, cWashR, cHalo;
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
vec3 pastel(float t, float k) { return mix(vec3(1.0), 0.5 + 0.5 * cos(6.2831 * (t + vec3(0.0, 0.33, 0.67))), k); }
void main() {
  vec2 uv = vUv;
  vec2 px = uv * uRes;
  float asp = uRes.x / uRes.y;
  // ลำแสงจากด้านบน: แฉกตามมุม (ไซน์หลายความถี่เลื่อนช้า) ยกกำลังสูง = เป็นแฉกชัด ไม่ใช่หมอกขาว
  vec2 d = (uv - uLight) * vec2(asp, 1.0);
  float dist = length(d);
  float ang = atan(d.x, -d.y);
  float s1 = 0.5 + 0.5 * sin(ang * 17.0 + uTime * 0.21);
  float s2 = 0.5 + 0.5 * sin(ang * 29.0 - uTime * 0.13 + 1.7);
  float s3 = 0.5 + 0.5 * sin(ang * 7.0 + uTime * 0.08 + 0.4);
  float streak = pow((s1 * 0.55 + s2 * 0.3 + s3 * 0.45) / 1.3, 5.0);
  float down = smoothstep(-0.05, 0.25, -d.y);
  float fall = exp(-dist * 2.0) * down;
  float glow = exp(-dist * 6.0);
  vec3 col = mix(cRay, pastel(ang * 0.35 + uTime * 0.015, 0.6), uRayHue) * (streak * fall * 0.75 + glow * 0.12) * uRays;
  // ไฟสีส่องจากสองข้าง
  vec2 wl = (uv - vec2(-0.05, 0.4)) * vec2(asp, 1.0), wr = (uv - vec2(1.05, 0.4)) * vec2(asp, 1.0);
  col += (cWashL * exp(-dot(wl, wl) * 2.0) + cWashR * exp(-dot(wr, wr) * 2.0)) * uWash * 0.45;
  // แสงนวลหลังตัวน้อง
  vec2 hc = (px - uCat) / (vec2(120.0, 150.0) * uUnit);
  col += cHalo * exp(-dot(hc, hc) * 1.2) * uHalo * 0.22;
  // แสงโบเก้ลอยช้า ๆ (วงนุ่ม ขอบสว่างกว่ากลางนิด) สีคละในช่วงของธีม
  vec3 bok = vec3(0.0);
  for (int i = 0; i < 18; i++) {
    float f = float(i), h1 = hash(f + 1.0), h2 = hash(f + 7.3), h3 = hash(f + 13.1);
    vec2 p = vec2(h1 + 0.02 * sin(uTime * 0.3 + f), fract(h2 + uTime * (0.006 + 0.01 * h3)));
    float r = 0.016 + 0.03 * h3;
    float dl = length((uv - p) * vec2(asp, 1.0));
    float disc = smoothstep(r, r * 0.55, dl);
    float ring = smoothstep(r * 0.5, r * 0.85, dl) * disc;
    float tw = (0.55 + 0.45 * sin(uTime * (0.7 + h1) + f * 2.1)) * sin(p.y * 3.1416);
    bok += pastel(uBokHue + h2 * uBokSpread, 0.75) * (disc * 0.35 + ring * 0.3) * tw;
  }
  col += bok * uBokeh * 0.5;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

// สีแสง + ความแรงตามพื้นหลังโปรไฟล์ (คีย์ = PROFILE_BGS ใน card-bg-art.js) — ฉากโทนเข้ม (วัง · พรมแดง) ไฟสีข้าง/แสงนวลเบากว่า ไม่งั้นสีเข้มซีด
export const SCENE_LIGHT_THEMES = {
  sweet: { washL: [1, 0.45, 0.78], washR: [0.5, 0.68, 1], ray: [1, 0.92, 0.98], halo: [1, 0.8, 0.95], rayHue: 0.7, bokHue: 0.85, bokSpread: 0.8, rays: 1.6, wash: 0.6, bokeh: 1.9, haloK: 0.6 },
  princess: { washL: [0.55, 0.8, 1], washR: [0.78, 0.7, 1], ray: [0.92, 0.97, 1], halo: [0.85, 0.92, 1], rayHue: 0.25, bokHue: 0.5, bokSpread: 0.25, rays: 1.4, wash: 0.5, bokeh: 1.6, haloK: 0.6 },
  noble: { washL: [1, 0.8, 0.5], washR: [0.55, 0.7, 1], ray: [1, 0.95, 0.85], halo: [1, 0.93, 0.8], rayHue: 0.3, bokHue: 0.05, bokSpread: 0.6, rays: 1.0, wash: 0.1, bokeh: 1.3, haloK: 0.35 },
  chawee: { washL: [1, 0.78, 0.42], washR: [1, 0.42, 0.5], ray: [1, 0.9, 0.75], halo: [1, 0.88, 0.7], rayHue: 0.2, bokHue: 0.0, bokSpread: 0.15, rays: 0.95, wash: 0.1, bokeh: 1.3, haloK: 0.3 },
};

/**
 * ติดชั้นแสงลงในฉาก scene (position ใดก็ได้ที่ไม่ใช่ static) · getCat() → DOMRect ของตัวน้อง (หรือ null = กลางฉาก)
 * คืน { set(themeId | '') } — '' / ธีมที่ไม่รู้จัก = ปิดแสง
 */
export function attachSceneLight(scene, getCat) {
  const cv = document.createElement('canvas');
  cv.className = 'scene-light';
  cv.setAttribute('aria-hidden', 'true');
  const shade = document.createElement('span');
  shade.className = 'scene-shade';
  shade.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, premultipliedAlpha: false });
  let prog = null, U = {};
  if (gl) {
    try {
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(prog, 0, 'P');
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
      const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(prog, i); U[a.name] = gl.getUniformLocation(prog, a.name); }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    } catch (e) { console.warn('scene-light', e); prog = null; }
  }
  if (!prog) return { set() {} };
  scene.append(shade, cv);

  let theme = null, raf = 0, t0 = performance.now();
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const shown = () => theme && scene.isConnected && scene.getClientRects().length > 0 && !document.hidden;

  function frame(now) {
    raf = 0;
    if (!shown()) return;   // ถูกซ่อน = หยุด (เปิดใหม่ → set() เริ่มใหม่)
    const r = scene.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    const k = Math.min(devicePixelRatio || 1, 2) * 0.5;   // ครึ่งความละเอียด
    const w = Math.max(1, Math.round(r.width * k)), h = Math.max(1, Math.round(r.height * k));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    // ตำแหน่งตัวน้องในฉาก (พิกัด canvas · แกน y ขึ้น)
    const c = getCat?.();
    const cx = c && c.width ? (c.left + c.width / 2 - r.left) : r.width / 2;
    const cy = c && c.height ? (c.top + c.height * 0.55 - r.top) : r.height * 0.6;
    const unit = (c && c.height ? c.height : r.height * 0.6) / 260 * k;
    shade.style.setProperty('--cx', cx + 'px');
    shade.style.setProperty('--cy', cy + 'px');
    const th = theme;
    gl.viewport(0, 0, w, h);
    gl.useProgram(prog);
    gl.uniform2f(U.uRes, w, h);
    gl.uniform2f(U.uLight, cx / r.width, 0.95);   // จุดแสงขอบบนฉาก ตรงหัวน้อง
    gl.uniform2f(U.uCat, cx * k, h - cy * k);
    gl.uniform1f(U.uTime, still() ? 3 : (now - t0) / 1000);
    gl.uniform1f(U.uUnit, unit);
    gl.uniform1f(U.uRays, th.rays); gl.uniform1f(U.uWash, th.wash);
    gl.uniform1f(U.uBokeh, th.bokeh); gl.uniform1f(U.uHalo, th.haloK);
    gl.uniform1f(U.uRayHue, th.rayHue); gl.uniform1f(U.uBokHue, th.bokHue); gl.uniform1f(U.uBokSpread, th.bokSpread);
    gl.uniform3fv(U.cRay, th.ray); gl.uniform3fv(U.cWashL, th.washL); gl.uniform3fv(U.cWashR, th.washR); gl.uniform3fv(U.cHalo, th.halo);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!still()) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && shown()) raf = requestAnimationFrame(frame); };
  new ResizeObserver(() => { if (theme && still()) kick(); }).observe(scene);
  document.addEventListener('visibilitychange', kick);

  return {
    set(id) {
      theme = SCENE_LIGHT_THEMES[id] || null;
      cv.classList.toggle('on', Boolean(theme));
      scene.classList.toggle('lit', Boolean(theme));   // CSS: ปรับโทนสีพื้นหลัง (สดขึ้น · คอนทราสต์)
      shade.classList.toggle('on', Boolean(theme));
      // หน้าเพิ่งเปิด (ยังวัดขนาดไม่ได้) — ลองใหม่เฟรมถัดไปสักพัก
      let n = 0;
      const tryKick = () => { kick(); if (!raf && theme && n++ < 30) setTimeout(tryKick, 100); };
      tryKick();
    },
  };
}
