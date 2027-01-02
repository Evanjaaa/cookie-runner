// src/town/river/water.js — ผิวน้ำใสของแม่น้ำในเมือง (ผู้ใช้ 26 ธ.ค. 2026: "อยากให้กราฟิคเหมือนในอ่างอาบน้ำลูกแมว · น้ำใส มีคลื่นสวย ๆ ตอนมีผลกระทบ")
// หลักเดียวกับอ่างอาบน้ำ (bath/water.js): คลื่นจริงบนตารางเล็ก ๆ → การ์ดจอระบายจากความลาดของคลื่น เห็นก้นน้ำบิดตามคลื่น + ลายแสงใต้น้ำ + ประกาย
// ต่างจากอ่าง: แม่น้ำยาวทั้งเมือง — ตารางมีแค่ช่วงที่กล้องเห็นแล้วเลื่อนตามกล้อง (คลื่นอยู่กับที่ในเมือง ไม่ไหลตามจอ) · ก้นเป็นทรายกับกรวด (bed.js)
//   พิกัด = หน่วยเมือง · TOP..RIVER_B · เหนือ BANK (แนวคันหิน) มีน้ำเฉพาะใน "ช่อง" (ใต้ซุ้มสะพาน ใต้ท่าเรือ)
// ใช้การ์ดจอไม่ได้ = frame() คืน false → คนเรียกวาดน้ำไล่สีแบบเดิม
import { ROAD_B, RIVER_B } from '../layout.js';
import { bedTile, BED_W } from './bed.js';
import { dreamFS, DREAM_NAMES } from './dream-shader.js';   // แม่น้ำในฝัน (dream.js · 31 ธ.ค. 2026) — ไม่เปิด = ไม่ถูกคอมไพล์เลย

export const BANK = ROAD_B + 16, TOP = 306;
const DX = 4, C2 = 0.30, DAMP = 0.986, SL = 1.25, PAD = 6, MAXW = 1800;

// ═══════════════ การ์ดจอ ═══════════════
const VS = 'attribute vec2 P; void main(){ gl_Position = vec4(P, 0.0, 1.0); }';
const f = (n) => n.toFixed(4);
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D H, C, B; uniform vec2 vp; uniform vec4 win, grid, gaps, box; uniform float t, pool; uniform vec3 cs, cd, cc, cr, cw;   // box = บนสุด แนวตลิ่ง ล่างสุด มองเฉียงแค่ไหน · pool = อ่าง (ก้นเรียบ ไม่มีตลิ่ง) · cs น้ำตื้น · cd น้ำลึก · cc ลายแสง · cr เงาฟ้า · cw เงาคันหิน
void main() {
  vec2 uv = vec2(gl_FragCoord.x / vp.x, 1.0 - gl_FragCoord.y / vp.y), p = win.xy + uv * win.zw, w = vec2(p.x, p.y / box.w);
  vec2 s = (texture2D(H, (p - grid.xy) / grid.zw).rg - 0.50196) * ${f(SL * 2)};
  float ls = length(s); s *= 1.0 / (1.0 + ls * 0.55);   // คลื่นแรงมาก ๆ ไม่ขาวเป็นปื้น
  vec2 hs = s;
  // คลื่นแผ่ว ๆ ตลอดเวลา 3 ขบวน
  float a = cos(w.x * 0.023 + w.y * 0.034 + t * 1.25), b = cos(w.x * 0.052 + w.y * 0.026 - t * 1.7), c = cos(w.x * -0.084 + w.y * 0.071 + t * 2.3);
  s += vec2(a * 0.10 + b * 0.12 - c * 0.07, a * 0.09 - b * 0.07 + c * 0.07);
  // แสงใต้น้ำ: สองแผ่นเลื่อนสวนกัน เอาค่าที่น้อยกว่า = เส้นแสงถักกันเปลี่ยนรูปเอง · ไหลตามน้ำช้า ๆ
  vec2 q = (w + s * 24.0 - hs * 9.0 - vec2(t * 6.0, 0.0)) / 156.0;
  float m = texture2D(C, q + t * vec2(0.034, 0.024)).r, n = texture2D(C, q * 0.86 + vec2(0.37 - t * 0.028, 0.16 + t * 0.030)).r;
  float net = min(m, n) * 0.8 + max(m, n) * 0.2, li = net * 0.18 + smoothstep(0.28, 0.74, net) * 0.44 - 0.05, tilt = s.y * 0.75 - s.x * 0.55;
  li += clamp(tilt * 0.26, -0.18, 0.26);
  // ก้นน้ำหักเหตามคลื่น · ไกล = ลึก ฟ้าขึ้น · ใกล้ตา = ตื้นใส
  float far = clamp((box.z - p.y) / (box.z - box.y), 0.0, 1.0), deep = 0.21 + 0.34 * far + 0.22 * clamp((box.y - p.y) / 60.0, 0.0, 1.0);
  vec3 bed = texture2D(B, vec2((p.x + s.x * 9.0) / ${f(BED_W)}, clamp((p.y - box.x + s.y * 4.0) / (box.z - box.x), 0.01, 0.99))).rgb;
  bed = mix(bed, vec3(0.95, 0.92, 0.98) - 0.10 * far, pool);
  vec3 col = mix(bed * cs, cd, deep) + li * cc * (1.0 - 0.25 * far);
  // เงาคันหินบนน้ำริมตลิ่ง (ไม่มีในช่องใต้สะพาน/ท่าเรือ) · เงาฟ้า · ประกาย
  float gap = max(step(gaps.x, p.x) * step(p.x, gaps.y), step(gaps.z, p.x) * step(p.x, gaps.w));
  float wall = (1.0 - gap) * (1.0 - pool) * smoothstep(11.0, 0.0, p.y - box.y + s.y * 9.0 + s.x * 3.0);
  col = mix(col, cw, wall * 0.42);
  col = mix(col, cr, min(0.4, 0.05 + 0.12 * far + max(0.0, -s.y) * 0.30));
  float spec = clamp((tilt - 0.44) * 2.6, 0.0, 1.0); col = mix(col, vec3(1.0), spec * 0.82);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;
const NAMES = ['H', 'C', 'B', 'vp', 'win', 'grid', 'gaps', 'box', 't', 'pool', 'cs', 'cd', 'cc', 'cr', 'cw'];
let G = null, dead = false, map = null;
const fail = (e) => { dead = true; G = null; if (e) console.warn('[แม่น้ำ] ใช้การ์ดจอไม่ได้ — ใช้น้ำแบบไล่สีแทน', e); };
/** ขั้นแรก: เปิดการ์ดจอ + สั่งคอมไพล์ + โหลดลายแสง (ไม่รอผล) */
function boot() {
  if (G || dead || typeof document === 'undefined') return;
  try {
    const cv = document.createElement('canvas'), gl = cv.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false }); if (!gl) throw 0;
    const sh = (ty, src) => { const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (G?.cv === cv) G = null; dead = true; });
    cv.addEventListener('webglcontextrestored', () => { dead = false; });
    G = { cv, gl, p, sh, at: 0, dream: null, par: gl.getExtension('KHR_parallel_shader_compile'), U: null, lit: false };
    if (!map) { const im = new Image(); im.src = `${import.meta.env?.BASE_URL || '/'}bath/caustics.webp`; im.decode().then(() => { map = im; }, () => {}); }   // โหลดไม่ได้ = น้ำใสไม่มีลายแสง
  } catch (e) { fail(e); }
}
function ready() {
  boot(); if (!G) return null;
  const { gl, p, par } = G;
  if (!G.U) {
    if (par && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) return null;   // ยังคอมไพล์ไม่เสร็จ: เฟรมนี้ใช้น้ำแบบเดิมไปก่อน หน้าไม่ค้าง
    try {
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(p, 'P'); G.at = at; gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      const U = {}; for (const k of NAMES) U[k] = gl.getUniformLocation(p, k);
      const tex = (unit, wx, wy) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, wx], [gl.TEXTURE_WRAP_T, wy], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      tex(1, gl.REPEAT, gl.REPEAT); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, 1, 1, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, new Uint8Array([40]));
      tex(2, gl.REPEAT, gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, bedTile());
      tex(0, gl.CLAMP_TO_EDGE, gl.CLAMP_TO_EDGE); gl.uniform1i(U.H, 0); gl.uniform1i(U.C, 1); gl.uniform1i(U.B, 2);
      G.U = U;
    } catch (e) { fail(e); return null; }
  }
  if (map && !G.lit) { gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, map); gl.activeTexture(gl.TEXTURE0); G.lit = true; }
  return G;
}

/** โปรแกรมของแม่น้ำในฝัน (คอมไพล์ครั้งแรกที่เปิดใช้) · ยังไม่เสร็จ/ใช้ไม่ได้ = null → ใช้น้ำใสแบบเดิมไปก่อน */
function dreamProgram(q) {
  const { gl, par } = q;
  if (!q.dream) { const p = gl.createProgram(); gl.attachShader(p, q.sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, q.sh(gl.FRAGMENT_SHADER, dreamFS(SL))); gl.bindAttribLocation(p, q.at, 'P'); gl.linkProgram(p); q.dream = { p, U: null, bad: false }; if (par) return null; }
  const e = q.dream; if (e.U) return e; if (e.bad || (par && !gl.getProgramParameter(e.p, par.COMPLETION_STATUS_KHR))) return null;
  if (!gl.getProgramParameter(e.p, gl.LINK_STATUS)) { e.bad = true; if (!gl.isContextLost()) console.warn('[แม่น้ำในฝัน] ใช้แบบเดิมแทน', gl.getProgramInfoLog(e.p)); return null; }
  gl.useProgram(e.p); e.U = {}; for (const k of DREAM_NAMES) e.U[k] = gl.getUniformLocation(e.p, k);
  gl.uniform1i(e.U.H, 0); gl.uniform1i(e.U.C, 1); gl.uniform1i(e.U.B, 2); return e;
}

/** ภาพลายแสงใต้น้ำ (ยังโหลดไม่เสร็จ = null) */
export const causticMap = () => { boot(); return map; };

/** รอให้การ์ดจอกับลายแสงพร้อม (หน้าจัดเมืองถ่ายภาพนิ่ง) · ไม่เกิน ms */
export async function warm(ms = 4000) {
  for (const t0 = performance.now(); performance.now() - t0 < ms; await new Promise((r) => setTimeout(r, 30))) if ((ready() && G.lit) || dead) break;
  return !!G?.U;
}

// ═══════════════ ผืนน้ำ ═══════════════
/** ผืนน้ำหนึ่งผืน: top..bot = แนวตั้งในเมือง · bank = แนวตลิ่ง (เหนือขึ้นไปมีน้ำเฉพาะในช่อง) · flat = มองเฉียงแค่ไหน (0.33 = เห็นแนวลึก 1/3) · pool = อ่างก้นเรียบ */
export function sheet({ top: TOP, bank: BANK, bot, flat: FLAT = 0.33, pool = false }) {
  const DY = DX * FLAT, ROWS = Math.ceil((bot - TOP) / DY), R0 = Math.round((BANK - TOP) / DY);
  let W = 0, col0 = 0, h, v, wet, slope, live = 0, acc = 0, T = 0, gapKey = '', gapList = [], shot = null;
  /** ช่องที่น้ำลึกเข้าไปเหนือคันหิน [[ซ้าย, ขวา, บนสุด]] */
  function lay(camX, vw, gaps) {
    const w = vw > 4000 ? 8 : Math.ceil(vw / DX) + PAD * 2,   // ซูมออกดูทั้งเมือง (หน้าจัดเมือง): ไม่มีคลื่นวง
      c = Math.floor(camX / DX) - PAD, key = gaps.join('|');
    if (w !== W) { W = w; col0 = c; h = new Float32Array(W * ROWS); v = new Float32Array(W * ROWS); wet = new Uint8Array(W * ROWS); slope = new Uint8Array(W * ROWS * 4).fill(128); gapKey = '?'; }
    const d = c - col0;
    if (d) {   // กล้องเลื่อน: ยกคลื่นทั้งแผ่นตามไป คลื่นจึงอยู่ที่เดิมในเมือง
      if (Math.abs(d) >= W) { h.fill(0); v.fill(0); } else for (let j = 0; j < ROWS; j++) {
        const a = j * W, z = a + W;
        for (const g of [h, v]) if (d > 0) { g.copyWithin(a, a + d, z); g.fill(0, z - d, z); } else { g.copyWithin(a - d, a, z + d); g.fill(0, a, a - d); }
      }
      col0 = c;
    }
    if (d || key !== gapKey) {
      gapKey = key; gapList = gaps; wet.fill(0, 0, R0 * W); wet.fill(1, R0 * W);
      for (const [x0, x1, y0] of gaps) for (let i = Math.max(0, Math.ceil(x0 / DX) - col0); i < Math.min(W, Math.floor(x1 / DX) - col0); i++) for (let j = Math.max(0, Math.floor((y0 - TOP) / DY)); j < R0; j++) wet[j * W + i] = 1;
      for (let o = 0; o < R0 * W; o++) if (!wet[o]) h[o] = v[o] = 0;
    }
  }
  /** กดผิวน้ำที่ (x, y) แรง k (0.5 = หยดเล็ก · 8+ = โดดลง) · r = รัศมีหน่วยเมือง */
  function poke(x, y, k = 1, r = 10) {
    if (!h) return;
    const ci = x / DX - col0, cj = (y - TOP) / DY, ri = r / DX; if (ci < -2 || ci > W + 2) return;
    live = Math.max(live, Math.min(3, 1.2 + k * 0.5));
    for (let j = Math.max(0, Math.floor(cj - ri * 2)); j <= Math.min(ROWS - 1, cj + ri * 2); j++) for (let i = Math.max(0, Math.floor(ci - ri * 2)); i <= Math.min(W - 1, ci + ri * 2); i++) {
      const o = j * W + i; if (!wet[o]) continue;
      const d = ((i + 0.5 - ci) / ri) ** 2 + ((j + 0.5 - cj) / ri) ** 2; if (d < 4) v[o] -= k * 1.1 * Math.exp(-d * 1.6) * (1 - d * 0.55);
    }
  }
  /** เดินคลื่น dt เฟรม (60 = 1 วินาที) */
  function flow(dt, camX, vw, gaps = []) {
    T += dt / 60; lay(camX, vw, gaps);
    acc = Math.min(acc + dt, 2);
    const j0 = gaps.length ? 0 : R0;
    while (acc >= 1) {
      acc--; if (live <= 0) continue; live -= 1 / 60;
      const fade = live < 0.6 ? 0.96 : 0.998;
      for (let j = j0; j < ROWS; j++) for (let i = 0, o = j * W; i < W; i++, o++) {
        if (!wet[o]) continue; const e = h[o];
        v[o] = (v[o] + ((i && wet[o - 1] ? h[o - 1] : e) + (i < W - 1 && wet[o + 1] ? h[o + 1] : e) + (j && wet[o - W] ? h[o - W] : e) + (j < ROWS - 1 ? h[o + W] : e * 0.7) - 4 * e) * C2) * DAMP;   // ขอบล่างจอ = น้ำยังต่อไป คลื่นวิ่งพ้นจอไม่สะท้อนกลับ
      }
      for (let o = j0 * W; o < h.length; o++) h[o] = (h[o] + v[o]) * fade;
    }
  }
  /** ความสูงผิวน้ำตรงนั้น (หน่วยเมือง) — ของลอยน้ำโยกตาม */
  function level(x, y) {
    if (!h) return 0;
    const i = Math.floor(x / DX) - col0, j = Math.floor((y - TOP) / DY); return i < 0 || j < 0 || i >= W || j >= ROWS ? 0 : Math.max(-4, Math.min(4, h[j * W + i] * 1.2));
  }
  /** ระบายน้ำของเฟรมนี้ลงผืนกลาง · s = พิกเซลต่อหน่วยเมือง · C = สีน้ำตามเวลา · look = ค่าของแม่น้ำในฝัน (ระบายแบบใหม่ได้ = คืน 'dream') · คืน true = แปะด้วย blit() ได้เลย (ก่อนผืนอื่นระบายทับ) */
  function frame(camX, vw, s, C, look = null) {
    shot = null; const q = h && ready(); if (!q) return false;
    const dr = look && dreamProgram(q), U = dr ? dr.U : q.U; q.gl.useProgram(dr ? dr.p : q.p); if (dr) C = look;
    const { cv, gl } = q, top = gapList.length ? Math.min(BANK, ...gapList.map((g) => g[2])) : BANK, z = Math.min(1, MAXW / (vw * s)) * s, w = Math.max(8, Math.round(vw * z)), hh = Math.max(8, Math.round((bot - top) * z)), k = 127 / SL;
    if (cv.width < w || cv.height < hh) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, hh); }   // ขยายอย่างเดียว ไม่ย่อกลับ: สลับหลายผืนในเฟรมเดียวไม่ต้องจองใหม่
    gl.viewport(0, 0, w, hh);
    const j0 = gapList.length ? 0 : R0;
    for (let j = j0; j < ROWS; j++) for (let i = 0, o = j * W, p = o * 4; i < W; i++, o++, p += 4) {
      if (!wet[o]) { slope[p] = slope[p + 1] = 128; continue; } const e = h[o];
      const x = ((i < W - 1 && wet[o + 1] ? h[o + 1] : e) - (i && wet[o - 1] ? h[o - 1] : e)) * k, y = ((j < ROWS - 1 ? h[o + W] : e) - (j && wet[o - W] ? h[o - W] : e)) * k;
      slope[p] = x > 127 ? 255 : x < -127 ? 1 : 128 + x; slope[p + 1] = y > 127 ? 255 : y < -127 ? 1 : 128 + y;
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, ROWS, 0, gl.RGBA, gl.UNSIGNED_BYTE, slope);
    const g = gapList.flatMap((a) => [a[0], a[1]]).concat(1, 0, 1, 0);   // เห็นพร้อมกันเกินสองช่องมีแต่ตอนซูมออกดูทั้งเมือง (เงาคันหินเล็กจนมองไม่ออก)
    gl.uniform2f(U.vp, w, hh); gl.uniform4f(U.win, camX, top, vw, bot - top); gl.uniform4f(U.grid, col0 * DX, TOP, W * DX, ROWS * DY); gl.uniform4f(U.gaps, g[0], g[1], g[2], g[3]); gl.uniform4f(U.box, TOP, BANK, bot, FLAT); gl.uniform1f(U.t, T % 1000); gl.uniform1f(U.pool, pool ? 1 : 0);
    for (const [n, c] of [['cs', C.shallow], ['cd', C.deep], ['cc', C.cau], ['cr', C.sky], ['cw', C.wall]]) gl.uniform3f(U[n], ...c);
    if (dr) { for (const n of ['cl', 'cm', 'cg']) gl.uniform3f(U[n], ...look[n]); gl.uniform3f(U.sky, ...look.orb); gl.uniform4f(U.amt, ...look.amt); gl.uniform1f(U.dusk, look.mist); }
    // ระบายเฉพาะตรงที่มีน้ำ: แถบแม่น้ำ + แต่ละช่อง
    gl.enable(gl.SCISSOR_TEST);
    const cut = (x0, x1, y0, y1) => { const a = Math.max(0, Math.floor((x0 - camX) * z)), b = Math.min(w, Math.ceil((x1 - camX) * z)), l = Math.max(0, Math.floor((bot - y1) * z)), u = Math.min(hh, Math.ceil((bot - y0) * z)); if (b > a && u > l) { gl.scissor(a, l, b - a, u - l); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
    cut(camX, camX + vw, BANK, bot); for (const [x0, x1, y0] of gapList) cut(x0, x1, y0, BANK + 1);
    if (gl.isContextLost()) return false;
    shot = { cv, camX, vw, top, z, oy: cv.height - hh }; return dr ? 'dream' : true;
  }
  /** แปะน้ำของเฟรมนี้ช่วง x0..x1 · y0..y1 ลงที่เดิม หรือยืด/ย่อลงกรอบ to = [x, y, กว้าง, สูง] */
  function blit(c, x0, x1, y0, y1, to) {
    if (!shot) return;
    const { cv, camX, vw, top, z, oy } = shot, a = Math.max(x0, camX), b = Math.min(x1, camX + vw); if (b <= a) return;
    c.drawImage(cv, (a - camX) * z, oy + (y0 - top) * z, (b - a) * z, (y1 - y0) * z, ...(to || [a, y0, b - a, y1 - y0]));
  }
  return { poke, flow, level, frame, blit };
}

/** แม่น้ำหน้าเมือง (รวมช่องใต้สะพาน/ใต้ท่าเรือ) */
export const RIVER = sheet({ top: TOP, bank: BANK, bot: RIVER_B });

/** ลายแสงถักกันแบบโปร่งใส 2×2 แผ่น (แผ่นละ 256) สำหรับน้ำไกล ๆ ที่วาดด้วย 2D · ยังโหลดไม่เสร็จ = null */
let web = null;
export function webTile() {
  boot(); if (web || !map) return web;
  web = document.createElement('canvas'); web.width = web.height = 512; const c = web.getContext('2d', { willReadFrequently: true });
  c.drawImage(map, 0, 0, 256, 256); const d = c.getImageData(0, 0, 256, 256), p = d.data;
  for (let i = 0; i < p.length; i += 4) { const e = Math.max(0, Math.min(1, (p[i] / 255 - 0.30) / 0.5)); p[i + 3] = 255 * e * e * (3 - 2 * e); p[i] = p[i + 1] = p[i + 2] = 255; }
  c.clearRect(0, 0, 512, 512); for (const x of [0, 256]) for (const y of [0, 256]) c.putImageData(d, x, y); return web;
}
