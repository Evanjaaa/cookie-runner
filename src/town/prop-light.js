// src/town/prop-light.js
// ─────────────────────────────────────────────────────────────
// แสงเงาตกบนตัวของในฉาก (ผู้ใช้ 22 ธ.ค. 2026 "เพิ่มแสงเงาตกใส่ของต่าง ๆ ที่ไม่ใช่เงาพื้น")
//   แต่ละชิ้นมี "ผังความลึก" (DEPTH ใน castle-roof.js): ส่วนไหนยื่นออกมาหน้ากว่าส่วนไหน กี่หน่วย
//   → แดดไล่กว้าง ๆ ข้ามทั้งชิ้น: ฝั่งรับแสงสว่างอุ่น ฝั่งไกลจมในสีเงา
//   → เดินจากผิวไปทางแสง เจอส่วนใหญ่ที่ยื่นสูงกว่าแนวแสง = เงาตกนุ่ม ๆ (ชายคาบนกำแพง หลังคาบนม่าน) · ใต้ชายคามืดนุ่ม
//   ห้ามใส่แสงขอบ/เงาขอบ/เงาตามลวดลายเล็ก ๆ — กลายเป็นปั๊มนูน (ผู้ใช้ 22 ธ.ค. "แสงเงาที่ใส่สิ่งของเยอะไป ทำให้ดูภาพนูน")
// คิดครั้งเดียวต่อช่วงแสง แล้วอบรวมกับภาพของชิ้นนั้นเป็นภาพเดียว = เฟรมจริงแปะภาพเดียว (เบากว่าเดิมที่แปะ 2 ชั้น)
// ฟ้าเปลี่ยนสี → อบใหม่ทีละชิ้นตอนเครื่องว่าง ระหว่างรอใช้ภาพเดิม
// ─────────────────────────────────────────────────────────────
import { lightFxLevel } from './light-fx.js';
import { mayBuild, building } from './warm-gate.js';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const mk = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };

/**
 * ความแรงของแสงเงาบนตัวของ (ปรับที่นี่ที่เดียว)
 *   sun   แดดกวาดฝั่งที่หันหาแสง · cast เงาตกของส่วนที่ยื่น · step ยื่นกว่ากันเกินกี่หน่วยถึงเริ่มทอดเงา (ลายแปะ/ช่อดอกไม่ทอด) · soft เงาตกฟุ้งกี่หน่วย
 *   pit   มืดนุ่มใต้ชายคา · back เงาของของ/ตัวน้องที่ตกบนราวและของข้างหลัง · v เปลี่ยนเลขนี้ตอนลองค่าสด ๆ ให้อบใหม่
 */
export const PROP = { sun: 0.2, cast: 0.76, step: 10, soft: 10, pit: 0.55, back: 0.5, v: 0 };

/** เนื้อทองแค่ไหน 0..1 (เหลือง–ส้มอิ่ม) — เงาบนทองต้องเป็นสีทองแดงอุ่น คูณสีม่วงตรง ๆ แล้วได้น้ำตาลเทาขุ่น */
export const goldOf = (r, g, b) => smooth(44, 118, r - b) * smooth(8, 48, g - b) * smooth(-14, 4, r - g);

function blur(a, w, h, r) {
  const R = Math.max(1, Math.round(r)), n = 1 / (2 * R + 1), t = new Float32Array(w + 2 * R + 2), sum = new Float64Array(w), b = new Float32Array(w * h);
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < h; y++) {
      const o = y * w; let s = 0;
      t.fill(a[o], 0, R); t.set(a.subarray(o, o + w), R); t.fill(a[o + w - 1], R + w);
      for (let i = 0; i <= 2 * R; i++) s += t[i];
      for (let x = 0; x < w; x++) { a[o + x] = s * n; s += t[x + 2 * R + 1] - t[x]; }
    }
    b.set(a); sum.fill(0);
    for (let y = -R; y <= R; y++) for (let x = 0, o = Math.max(0, Math.min(h - 1, y)) * w; x < w; x++) sum[x] += b[o + x];
    for (let y = 0; y < h; y++) for (let x = 0, o = y * w, p = Math.min(h - 1, y + R + 1) * w, m = Math.max(0, y - R) * w; x < w; x++) { a[o + x] = sum[x] * n; sum[x] += b[p + x] - b[m + x]; }
  }
}

const RES = 0.5;   // แผ่นแสงกี่พิกเซลต่อหน่วยฉาก — ทุกอย่างบนแผ่นเป็นไล่สีกว้าง ครึ่งเดียวพอ (ขอบคมมาจากภาพจริงตอนอบ)
/**
 * ผิวของชิ้น (คิดครั้งเดียว): ความทึบ · ความลึก · เนื้อทอง
 * art = ผ้าใบภาพสี RES พิกเซล/หน่วย ขนาด w × h พิกเซล · depth = [[ชนิด, ...พิกัด, z]] — 'r' x0 y0 x1 y1 · 'e' cx cy rx ry · 'p' [จุด...] (มาทีหลังทับ)
 */
function surfaceOf(art, w, h, depth) {
  const D = art.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, n = w * h;
  const solid = new Float32Array(n), z = new Float32Array(n), gold = new Float32Array(n);
  for (let q = 0; q < n; q++) { gold[q] = goldOf(D[q * 4], D[q * 4 + 1], D[q * 4 + 2]); solid[q] = smooth(30, 120, D[q * 4 + 3]); }
  // ผังความลึก → วาดเป็นสีเทาแล้วอ่านกลับ (ได้รูปหลายเหลี่ยม/วงรีง่าย ๆ)
  const zc = mk(w, h), g = zc.getContext('2d', { willReadFrequently: true });
  const tone = (v) => { const c = Math.round(128 + v * 3); return `rgb(${c},${c},${c})`; };
  g.fillStyle = tone(0); g.fillRect(0, 0, w, h); g.scale(RES, RES);
  for (const [kind, ...a] of depth) {
    g.fillStyle = tone(a[a.length - 1]); g.beginPath();
    if (kind === 'r') g.rect(a[0], a[1], a[2] - a[0], a[3] - a[1]);
    else if (kind === 'e') g.ellipse(a[0], a[1], a[2], a[3], 0, 0, Math.PI * 2);
    else { const P = a[0]; g.moveTo(P[0], P[1]); for (let i = 2; i < P.length; i += 2) g.lineTo(P[i], P[i + 1]); }
    g.fill();
  }
  const Z = g.getImageData(0, 0, w, h).data;
  for (let q = 0; q < n; q++) z[q] = solid[q] > 0.4 ? (Z[q * 4] - 128) / 3 : -40;   // ที่ว่าง = ลึกมาก ไม่บังแสง
  const deep = z.slice(); for (let q = 0; q < n; q++) if (deep[q] < -30) deep[q] = 0;
  const pit = deep.slice(); blur(pit, w, h, 14 * RES);   // รัศมีกว้าง = มืดนุ่มเฉพาะใต้ชายคา/หลังคาใหญ่ ไม่เป็นขอบรอบดอกไม้หรือลายเล็ก
  return { w, h, solid, z, pit, deep, gold };
}

const REST = 10;   // คิดกี่แถวแล้วพักให้เฟรมเดินต่อ (ฟ้าเปลี่ยนสีระหว่างเล่น = ไม่สะดุด)
/** แผ่นคูณ (เงา) + แผ่นแสง ตามทิศแสง · L = { ux, uy, shade, warm, bronze, amber, light, dark, over, tint, wash } · gild [r,g,b,แรง] = เนื้อทองอุ่นขึ้น (ในห้อง: แผนที่แสงสีม่วงคูณทับทีหลัง ทองจึงไม่กลายเป็นน้ำตาลเทา) */
function* sheets(F, L, wrap) {
  const { w, h, solid, z, pit, deep, gold } = F, sh = new Float32Array(w * h), gild = L.gild;
  // เงาตก: ลำแสงเอียง — ยื่นออกมา 1 หน่วย เงายาว reach หน่วย
  const reach = 1.5, far = 46, rays = 5;
  for (let r = 0; r < rays; r++) {
    const an = Math.atan2(L.uy, L.ux) + (r - 2) * 0.15, dx = Math.cos(an), dy = Math.sin(an), slope = (1 / reach) * (1 + (r % 2 ? 0.12 : -0.08));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!x && y % REST === REST - 1) yield;
      const q = y * w + x; if (solid[q] < 0.05) continue;
      const me = z[q];
      for (let t = 2; t < far; t += t < 12 ? 1.5 : 3) {
        const X = (x + dx * t * RES + 0.5) | 0, Y = (y + dy * t * RES + 0.5) | 0;
        if (X < 0 || Y < 0 || X >= w || Y >= h) break;
        const dz = z[Y * w + X] - me, over = dz - t * slope;
        if (over > 0 && dz > PROP.step) { sh[q] += Math.min(1, 0.45 + over * 0.3) * (1 - 0.45 * t / far) * smooth(PROP.step, PROP.step + 12, dz); break; }
      }
    }
    yield;
  }
  for (let q = 0; q < sh.length; q++) sh[q] /= rays;
  blur(sh, w, h, PROP.soft * RES);
  yield;
  const mul = new ImageData(w, h), lit = new ImageData(w, h), M = mul.data, G = lit.data;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!x && y % REST === 0) yield;
    const q = y * w + x, a = solid[q]; if (a < 0.02) continue;
    const c = clamp01(sh[q] * 1.15), dark = (1 - (1 - c * PROP.cast) * (1 - clamp01((pit[q] - deep[q]) / 16) * PROP.pit)) * L.dark * a;
    // สีแดดไล่ข้ามทั้งชิ้น: ฝั่งรับแสงอุ่น → ฝั่งไกลจมในสีเงา (side −1..1) · แผ่นต่อกัน (ราว) = เท่ากันทั้งแผ่น
    const side = wrap ? 0 : ((x / w - 0.5) * L.ux + (y / h - 0.5) * L.uy) * 2, sun = clamp01(0.5 + side * 0.75), away2 = clamp01(0.42 - side) * L.wash * a;
    const t = (1 - c) * (0.12 + 0.5 * sun) * L.tint * a, k = q * 4, m = smooth(0.12, 0.6, dark), au = gold[q];
    let lo = 1; const C = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const core = L.shade[i] + (L.bronze[i] - L.shade[i]) * au, edge = L.warm[i] + (L.amber[i] - L.warm[i]) * au;
      C[i] = (1 - away2 + away2 * core / 255) * (1 - dark + dark * (edge + (core - edge) * m) / 255) * (1 - t + t * L.light[i] / 255); if (gild) C[i] *= 1 - au * gild[3] * (1 - gild[i] / 255); if (C[i] < lo) lo = C[i];
    }
    const al = 1 - lo;
    if (al > 0.004) { for (let i = 0; i < 3; i++) M[k + i] = 255 * clamp01((C[i] - 1 + al) / al); M[k + 3] = 255 * al; }
    G[k] = L.light[0]; G[k + 1] = L.light[1]; G[k + 2] = L.light[2]; G[k + 3] = 255 * clamp01((1 - c) * (0.1 + PROP.sun * sun) * L.over * a + (gild ? 0.24 * au * gild[3] * a : 0));
  }
  const put = (D) => { const cv = mk(w, h); cv.getContext('2d').putImageData(D, 0, 0); return cv; };
  yield;
  return { mul: put(mul), lit: put(lit) };
}

/** แผนที่แสงของห้องเฉพาะกรอบโลก x, y, w, h (room-light.js) — ไล่ต่อเนื่องทุกพิกเซล ไม่ตัดตามรูปของ (ขอบชิ้นจึงไม่มีรอยสว่าง) */
function roomSheet(R, x0, y0, w0, h0) {
  const w = Math.max(1, Math.ceil(w0 * RES)), h = Math.max(1, Math.ceil(h0 * RES)), I = new ImageData(w, h), d = I.data, D = R.data, C = [0, 0, 0];
  for (let y = 0; y < h; y++) {
    const v = Math.max(0, Math.min(R.h - 1.001, (y0 + (y + 0.5) / RES + R.up) * R.k - 0.5)), j = v | 0, fy = v - j;
    for (let x = 0; x < w; x++) {
      const u = Math.max(0, Math.min(R.w - 1.001, (x0 + (x + 0.5) / RES) * R.k - 0.5)), i = u | 0, fx = u - i, q = (j * R.w + i) * 4, r = q + R.w * 4; let lo = 1;
      for (let n = 0; n < 3; n++) { const a = D[q + n] + (D[q + 4 + n] - D[q + n]) * fx, b = D[r + n] + (D[r + 4 + n] - D[r + n]) * fx; C[n] = (a + (b - a) * fy) / 255; if (C[n] < lo) lo = C[n]; }
      const al = 1 - lo, k = (y * w + x) * 4; if (al < 0.004) continue;
      for (let n = 0; n < 3; n++) d[k + n] = 255 * (C[n] - lo) / al; d[k + 3] = 255 * al;
    }
  }
  const cv = mk(w, h); cv.getContext('2d').putImageData(I, 0, 0); return cv;
}

const items = new Map();
/** ออกจากห้องแล้ว: คืนหน่วยความจำของภาพที่ลงแสงไว้ (คีย์ขึ้นต้นด้วย pre) — ผิวของชิ้นเก็บไว้ กลับมาใหม่ทำแค่ลงแสง */
export function dropLitProps(pre) { for (const [key, e] of items) if (e.cv && key.startsWith(pre)) { e.cv.width = 0; e.cv = null; e.sig = e.want = ''; } }
/** ช่วงแสงเปลี่ยนกระโดด (ปุ่มทดลองเวลา · กลับเข้าเกมหลังพักนาน): ใช้เวลาต่อเฟรมมากขึ้นชั่วคราว ให้ของที่เห็นเปลี่ยนพร้อมฟ้า */
let rushTill = 0, lastSig = '';
export function lightJumped(ms = 1500) { rushTill = performance.now() + ms; }
export const lightRush = () => performance.now() < rushTill;
const queue = [];
let running = false;
function pump() {
  if (running) return;
  running = true;
  const step = (d) => {
    const t0 = performance.now(), end = t0 + (t0 < rushTill ? 45 : Math.max(4, Math.min(12, d?.timeRemaining ? d.timeRemaining() - 3 : 5)));
    while (queue.length) { if (queue[0].next().done) queue.shift(); if (performance.now() > end) break; }
    if (queue.length) idle(step); else running = false;
  };
  const idle = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: performance.now() < rushTill ? 16 : 300 }) : setTimeout(f, 30));
  idle(step);
}

/**
 * วาดชิ้นที่ลงแสงแล้ว · คืน false = ยังไม่พร้อม (ผู้เรียกวาดแบบเดิมไปก่อน)
 * o: { key, x, y, w, h (กรอบของชิ้น), extra (ส่วนต่อล่าง เช่น ภาพสะท้อน), art(g) ภาพสีล้วนพิกัดเดียวกับกรอบ, base(g) ภาพเต็มที่ใช้ในเกม, depth, wrap = แผ่นต่อกัน คิดแสงเผื่อสองข้างกี่หน่วย, now = ทำให้เสร็จเลย,
 *      at = จุดที่ตั้ง (พิกัดโลกของกลางกรอบ — ใช้หาตำแหน่งบนแผนที่แสงของห้อง L.map), once = base วาดสดจากเส้น (ไม่มีภาพแคชซ้อนอีกใบ): วาดครั้งเดียวแล้วใช้ภาพนั้นเป็นหน้ากากเอง }
 * L: ทิศ/สีแสง (sig = ลายเซ็นของช่วงแสง)
 */
export function drawLitProp(c, o, L) {
  const LV = lightFxLevel();
  if (!LV) return false;
  const k = c.getTransform().a, sig = [L.sig, LV, k.toFixed(3), PROP.v].join('|');
  let e = items.get(o.key);
  if (!e) items.set(o.key, (e = { cv: null, sig: '', want: '', face: null }));
  if (e.sig !== sig && e.want !== sig) {
    const now = o.now || (o.once && !e.cv); if (now && !mayBuild()) return true;
    e.want = sig;
    const [d, n] = L.sig.split(',')[0].split('.').map(Number), was = lastSig; lastSig = d + '.' + n;
    if (was && was !== lastSig) { const [d0, n0] = was.split('.').map(Number); if (Math.abs(d - d0) + Math.abs(n - n0) > 2) lightJumped(); }
    const job = build(e, o, L, k, sig, LV);
    if (now) building(() => { while (!job.next().done); }); else { queue.push(job); pump(); }
  }
  if (!e.cv) return false;
  c.drawImage(e.cv, o.x, o.y, o.w, o.h + (o.extra || 0));
  return true;
}
function* build(e, o, L, k, sig, LV) {
  const pad = o.wrap || 0, w = Math.ceil((o.w + 2 * pad) * RES), h = Math.ceil(o.h * RES);
  if (!e.face) {
    const art = mk(w, h), g = art.getContext('2d', { willReadFrequently: true }); g.soft = true;
    g.scale(RES, RES); g.translate(pad - o.x, -o.y); o.art(g);
    yield;
    e.face = surfaceOf(art, w, h, o.depth || []);
    art.width = art.height = 0;
    yield;
  }
  const S = yield* sheets(e.face, L, o.wrap), full = o.h + (o.extra || 0);
  if (L.map) S.map = roomSheet(L.map, o.at[0] - o.w / 2, o.at[1] - o.h / 2, o.w, full);   // แสงของห้อง (ชั้น 1–2) คูณทั้งชิ้นรวมเงาสะท้อน
  if (e.want !== sig) return;   // แสงเปลี่ยนไปแล้วระหว่างคิด
  yield;
  const cv = mk(o.w * k, (o.h + (o.extra || 0)) * k), g = cv.getContext('2d'), K = [0, 0.7, 1, 1.25][LV];
  g.setTransform(k, 0, 0, k, -o.x * k, -o.y * k);
  o.base(g);
  // แผ่นแสงตัดด้วยขอบคมของภาพจริงก่อนลง — ไม่ล้นขอบเป็นหยัก
  const T = mk(o.w * k, (L.map ? full : o.h) * k), t = T.getContext('2d');
  const put = (img, op, a, pad = o.wrap || 0, h = o.h) => {
    t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = 'source-over'; t.clearRect(0, 0, T.width, T.height); t.imageSmoothingQuality = 'high';
    t.setTransform(k, 0, 0, k, -o.x * k, -o.y * k);
    t.drawImage(img, pad * RES, 0, o.w * RES, h * RES, o.x, o.y, o.w, h);
    t.globalCompositeOperation = 'destination-in';
    if (o.once) { t.setTransform(1, 0, 0, 1, 0, 0); t.drawImage(cv, 0, 0); } else o.base(t);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = op;
    for (; a > 0.01; a -= 1) { g.globalAlpha = Math.min(1, a); g.drawImage(T, 0, 0); }
  };
  yield;
  put(S.mul, 'multiply', Math.min(1, K));
  yield;
  put(S.lit, 'overlay', K);
  if (S.map) { yield; put(S.map, 'multiply', 1, 0, full); S.map.width = 0; }
  S.mul.width = S.lit.width = T.width = 0;
  if (!e.want) { cv.width = 0; return; }   // ระหว่างทำ ออกจากห้องไปแล้ว (dropLitProps)
  if (e.cv) e.cv.width = e.cv.height = 0;
  e.cv = cv; e.sig = sig;
}
