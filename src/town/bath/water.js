// src/town/bath/water.js — ผิวน้ำในอ่าง (ผู้ใช้ 18 ธ.ค. 2026: "ฟิสิกน้ำ ให้ใสดูเหมือนน้ำจริงๆ")
// คลื่นจริงบนตารางเล็ก ๆ: แต่ละช่องดึงกันกับช่องข้าง ๆ → หยดน้ำตก/น้องขยับ = คลื่นวงวิ่งออกไป ชนขอบอ่าง+ตัวน้องแล้วสะท้อนกลับ
// แล้วให้การ์ดจอระบายจากความลาดของคลื่น: เห็นก้นอ่างผ่านน้ำใส · ลายแสงใต้น้ำบิดตามคลื่น · เงาฟ้าหน้าต่าง · ประกาย
// (ลองระบายด้วย CPU แล้วกิน ~5 ms ต่อเฟรมบนคอม เลยย้ายมาเป็น shader) · ใช้ WebGL ไม่ได้ = paint() คืน null → paint.js ไล่สีธรรมดาแทน
// การ์ดจอ: สั่งคอมไพล์ไว้ก่อนตั้งแต่หน้าเลือกน้อง (warm) ค่อยถามผลทีหลัง · ลายแสงใต้น้ำ = ภาพอบ caustics.webp — ลงอ่างแล้วหน้าไม่ค้าง
// พิกัด: x = หน่วยอ่างจากกลางอ่าง · y = หน่วยอ่างจากกลางผิวน้ำ (+ = ใกล้เรา) — ไม่ผูกกับขนาดจอ
const DX = 6.4, DY = 2.1, FLAT = 0.33;    // ขนาดช่อง · มองเฉียงจากข้างหน้า แนวลึกเลยเห็นแค่ 1/3
const C2 = 0.36, DAMP = 0.988, STEP = 1 / 60, SL = 1.25;   // SL = ความลาดสูงสุดที่ส่งให้ shader

// ═══════════════ การ์ดจอ ═══════════════
const VS = 'attribute vec2 P; void main(){ gl_Position = vec4(P, 0.0, 1.0); }';
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D H, C; uniform vec2 vp, size; uniform float t, milk; uniform vec3 tint, cb, cd, cc, cr;   // cb น้ำตื้น · cd หายไปตามความลึก · cc ลายแสง · cr เงาฟ้า (ตามเวลา care-light.js)
void main() {
  vec2 uv = vec2(gl_FragCoord.x / vp.x, 1.0 - gl_FragCoord.y / vp.y), w = vec2(uv.x * size.x, uv.y * size.y / ${FLAT});
  vec2 s = (texture2D(H, uv).rg - 0.50196) * ${(SL * 2).toFixed(2)};
  // คลื่นแผ่ว ๆ ตลอดเวลา 3 ขบวน
  float a = cos(w.x * 0.023 + w.y * 0.034 + t * 1.25), b = cos(w.x * 0.052 + w.y * 0.026 - t * 1.7), c = cos(w.x * -0.084 + w.y * 0.071 + t * 2.3);
  s += vec2(a * 0.10 + b * 0.12 - c * 0.07, a * 0.09 - b * 0.07 + c * 0.07);
  // แสงใต้น้ำ: สองแผ่นเลื่อนสวนกัน เอาค่าที่น้อยกว่า = เส้นแสงถักกันเปลี่ยนรูปเอง · ความลาดของคลื่นดันลายให้บิด
  vec2 q = (w + s * 34.0) / 372.0; float m = texture2D(C, q + t * vec2(0.026, 0.018)).r, n = texture2D(C, q * 0.86 + vec2(0.37 - t * 0.021, 0.16 + t * 0.023)).r;
  float li = (min(m, n) * 0.8 + max(m, n) * 0.2) * 0.4 * (1.0 - milk * 0.5), tilt = s.y * 0.75 - s.x * 0.55;
  li += clamp(tilt * 0.26, -0.18, 0.26);
  // ลึก (ฝั่งไกล) = ฟ้าอมเขียวขึ้นนิด · ใกล้ขอบหน้า = ตื้นใสเห็นก้นอ่างขาว
  float deep = 0.95 - uv.y * 0.6, spec = clamp((tilt - 0.46) * 2.2, 0.0, 1.0);
  vec3 col = cb - cd * deep + li * cc;
  col = mix(col, cr, min(0.55, (1.0 - uv.y) * (1.0 - uv.y) * 0.3 + max(0.0, -s.y) * 0.18));   // สะท้อนฟ้าจากหน้าต่าง
  col = mix(col, tint * (cb * 0.5 + 0.5), milk * 0.4); col = mix(col, vec3(1.0), spec);
  float al = clamp(0.5 + 0.36 * deep + abs(li) * 0.95 + spec * 0.35 + milk * 0.12, 0.0, 1.0);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0) * al, al);
}`;
let G = null, dead = false;
const fail = (e) => { dead = true; G = null; if (e) console.warn('[อ่างน้ำ] ใช้การ์ดจอไม่ได้ — ใช้น้ำแบบไล่สีแทน', e); };
/** ขั้นแรก: เปิดการ์ดจอ + สั่งคอมไพล์ (ไม่ถามผล = ไม่ต้องรอ) */
function boot() {
  if (G || dead) return;
  try {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl) throw 0;
    const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (G?.cv === cv) G = null; dead = true; });
    cv.addEventListener('webglcontextrestored', () => { dead = false; });
    G = { cv, gl, p, par: gl.getExtension('KHR_parallel_shader_compile'), U: null, map: false };
  } catch (e) { fail(e); }
}
/** ขั้นสอง: รับผล + เตรียมแผ่นภาพ */
function gpu(map) {
  boot(); if (!G) return null;
  if (!G.U) try {
    const { gl, p } = G; if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(p, 'P'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const U = {}; for (const k of ['H', 'C', 'vp', 'size', 't', 'milk', 'tint', 'cb', 'cd', 'cc', 'cr']) U[k] = gl.getUniformLocation(p, k);
    const tex = (unit, wrap) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    tex(1, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 1, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array([40]));   // ยังไม่มีภาพลาย = น้ำเรียบไปก่อน
    tex(0, gl.CLAMP_TO_EDGE); gl.uniform1i(U.H, 0); gl.uniform1i(U.C, 1);
    G.U = U;
  } catch (e) { fail(e); return null; }
  const im = !G.map && map?.(); if (im) { const { gl } = G; gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, im); gl.activeTexture(gl.TEXTURE0); G.map = true; }
  return G;
}
/** เตรียมการ์ดจอล่วงหน้า เรียกทีละขั้นตอนเครื่องว่าง · คืน true = พร้อมแล้ว (หรือใช้ไม่ได้) */
export function warmWater(map) {
  if (dead || G?.map) return true;
  if (!G) { boot(); return false; }
  if (!G.U && G.par && !G.gl.getProgramParameter(G.p, G.par.COMPLETION_STATUS_KHR)) return false;
  const q = gpu(map); if (!q?.map) return !q;
  const { cv, gl } = q; cv.width = cv.height = 8; gl.viewport(0, 0, 8, 8); gl.drawArrays(gl.TRIANGLES, 0, 3);   // ระบายจริงหนึ่งครั้ง การ์ดจอจะได้เตรียมของให้เสร็จตั้งแต่ตอนนี้
  const c = document.createElement('canvas'); c.width = c.height = 8; c.getContext('2d').drawImage(cv, 0, 0); cv.width = cv.height = 1;
  return true;
}

// ═══════════════ คลื่น ═══════════════
/** map() = ภาพลายแสงใต้น้ำที่โหลดแล้ว (caustics.webp) */
export function createWater(map) {
  let W = 0, H = 0, RX = 1, RY = 40, key = '', acc = 0, T = 0, live = 0, h = null, v, cell, Lf, Rt, Up, Dn, slope;

  /** วางตารางใหม่เมื่ออ่าง/ที่นั่งเปลี่ยน · cats = [{ x, y, rx, ry }] ตัวน้องที่แช่อยู่ (คลื่นอ้อมตัวไป) */
  function fit(rx, ry, cats) {
    const k = `${rx}|${cats.map((c) => `${Math.round(c.x / DX)},${Math.round(c.rx / DX)}`).join(';')}`; if (k === key) return;
    const keep = key.split('|')[0] === String(rx); key = k; RX = rx; RY = ry;
    if (!keep) {
      W = Math.ceil((rx * 2) / DX); H = Math.ceil((ry * 2) / DY); const n = W * H; h = new Float32Array(n); v = new Float32Array(n); slope = new Uint8Array(n * 4).fill(128);
      Lf = new Int32Array(n); Rt = new Int32Array(n); Up = new Int32Array(n); Dn = new Int32Array(n);
    }
    const e = Math.min(rx, 190), wet = new Uint8Array(W * H), list = [];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = (i + 0.5) * DX - rx, y = (j + 0.5) * DY - ry, q = 1 - (y / ry) ** 2; if (q <= 0 || Math.abs(x) > rx - e + e * Math.sqrt(q)) continue;
      if (cats.some((c) => ((x - c.x) / c.rx) ** 2 + ((y - c.y) / c.ry) ** 2 < 1)) continue;
      wet[j * W + i] = 1; list.push(j * W + i);
    }
    const at = (i, j, o) => (i >= 0 && j >= 0 && i < W && j < H && wet[j * W + i] ? j * W + i : o);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = j * W + i; if (!wet[o]) { h[o] = v[o] = 0; slope[o * 4] = slope[o * 4 + 1] = 128; Lf[o] = Rt[o] = Up[o] = Dn[o] = o; continue; } Lf[o] = at(i - 1, j, o); Rt[o] = at(i + 1, j, o); Up[o] = at(i, j - 1, o); Dn[o] = at(i, j + 1, o); }
    cell = Int32Array.from(list);
  }

  /** กดผิวน้ำที่ (x,y) แรง k (1 = หยดจากฝักบัว · 8+ = น้องโดดลง) · r = รัศมีหน่วยอ่าง */
  function poke(x, y, k = 1, r = 13) {
    if (!h) return;
    const ci = (x + RX) / DX, cj = (y + RY) / DY, ri = r / DX, rj = (r * FLAT) / DY; live = Math.max(live, Math.min(3, 1.2 + k * 0.5));
    for (let j = Math.max(0, Math.floor(cj - rj * 2)); j <= Math.min(H - 1, cj + rj * 2); j++) for (let i = Math.max(0, Math.floor(ci - ri * 2)); i <= Math.min(W - 1, ci + ri * 2); i++) {
      const o = j * W + i; if (Lf[o] === o && Rt[o] === o && Up[o] === o) continue;
      const d = ((i + 0.5 - ci) / ri) ** 2 + ((j + 0.5 - cj) / rj) ** 2; if (d < 4) v[o] -= k * 1.1 * Math.exp(-d * 1.6) * (1 - d * 0.55);
    }
  }

  function step(dt) {
    T += dt; if (!h) return;
    acc = Math.min(acc + dt, STEP * 2);
    while (acc >= STEP) {
      acc -= STEP; if (live <= 0) continue; live -= STEP;   // น้ำนิ่งสนิท = ไม่ต้องคิดคลื่น (shader ยังมีคลื่นแผ่ว ๆ ของมันเอง)
      const n = cell.length, fade = live < 0.6 ? 0.96 : 0.998;
      for (let q = 0; q < n; q++) { const o = cell[q]; v[o] = (v[o] + (h[Lf[o]] + h[Rt[o]] + h[Up[o]] + h[Dn[o]] - 4 * h[o]) * C2) * DAMP; }
      for (let q = 0; q < n; q++) { const o = cell[q]; h[o] = (h[o] + v[o]) * fade; }
    }
  }
  /** ความสูงผิวน้ำตรงนั้น (หน่วยอ่าง) — ของลอยน้ำใช้โยกตาม */
  function level(x, y) {
    if (!h) return 0;
    const i = Math.max(0, Math.min(W - 1, Math.floor((x + RX) / DX))), j = Math.max(0, Math.min(H - 1, Math.floor((y + RY) / DY)));
    return Math.max(-6, Math.min(6, h[j * W + i] * 1.5));
  }

  /** ผืนผิวน้ำของเฟรมนี้ กว้าง×สูง px · milk 0..1 = น้ำขุ่นสบู่ · tint = สีสบู่ [r,g,b] 0..1 · C = สีน้ำตามแสงห้อง { base, deep, cau, ref } */
  function paint(pw, ph, milk, tint, C) {
    const q = h && gpu(map); if (!q) return null;
    const { cv, gl, U } = q, w = Math.max(8, Math.min(1400, Math.round(pw))), hh = Math.max(8, Math.round(ph)), k = 127 / SL, n = cell.length;
    if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; gl.viewport(0, 0, w, hh); }
    for (let i = 0; i < n; i++) { const o = cell[i], p = o * 4, x = (h[Rt[o]] - h[Lf[o]]) * k, y = (h[Dn[o]] - h[Up[o]]) * k; slope[p] = x > 127 ? 255 : x < -127 ? 1 : 128 + x; slope[p + 1] = y > 127 ? 255 : y < -127 ? 1 : 128 + y; }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, slope);
    gl.uniform2f(U.vp, w, hh); gl.uniform2f(U.size, RX * 2, RY * 2); gl.uniform1f(U.t, T % 1000); gl.uniform1f(U.milk, milk); gl.uniform3f(U.tint, ...tint); gl.uniform3f(U.cb, ...C.base); gl.uniform3f(U.cd, ...C.deep); gl.uniform3f(U.cc, ...C.cau); gl.uniform3f(U.cr, ...C.ref);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    return gl.isContextLost() ? null : cv;
  }
  return { fit, poke, step, level, paint, calm() { if (h) { h.fill(0); v.fill(0); live = 0; } if (G) { G.cv.width = G.cv.height = 1; } } };
}
