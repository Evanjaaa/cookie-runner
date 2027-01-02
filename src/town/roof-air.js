// src/town/roof-air.js
// ─────────────────────────────────────────────────────────────
// บรรยากาศแบบ shader ของดาดฟ้า (ผู้ใช้ 22 ธ.ค. 2026 ส่งภาพตัวอย่าง: "อยากได้นุ่มสวยแบบ shader เกม")
//   drawSunDisc   ดวงอาทิตย์: แกนขาวจ้า + แสงเรืองหลายชั้น (แทนแฉกการ์ตูน)
//   drawHaze      แสงฟุ้งในอากาศหลังราว: ภูเขาใกล้ดวงอาทิตย์จมในแสง ของบนดาดฟ้าจึงลอยเด่นออกมา
//   drawGlare     แสงดวงอาทิตย์/จันทร์ทอดเป็นทางบนพื้นหินขัด
//   drawRays      ลำแสงส่องลอดภูเขา ซุ้ม เสา ราว (โดนบังจริง): วาดแสงรอบดวงอาทิตย์ลงผืนเล็ก → ทาบเงาของทุกชิ้น
//                 → ลากออกจากดวงอาทิตย์ทีละเท่าตัว (5 รอบ = 32 ก้าว) → แปะขยายเต็มจอ
//   drawGrade     คุมโทนภาพ: ฝั่งแสงอุ่นสว่าง ฝั่งไกลจมเย็น ขอบจอเข้ม (soft-light = คอนทราสต์เพิ่ม ภาพไม่ซีด)
// ทุกอย่างที่ไม่ขยับเก็บเป็นภาพไว้ต่อช่วงแสง · ลำแสงคิดใหม่ทุก 2 เฟรม
// ─────────────────────────────────────────────────────────────
import { lightFxLevel } from './light-fx.js';
import { RAY_RES } from './sun-light.js';

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const mix = (S, d, k, n) => d.map((v, i) => Math.round(v * S.day + k[i] * S.dusk + n[i] * S.night));
const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = Math.max(1, Math.ceil(w)); cv.height = Math.max(1, Math.ceil(h)); return cv; };
const LVK = [0, 0.72, 1, 1.25];

/** ดวงอาทิตย์กับดวงจันทร์บนจอ (หน่วยฉาก) + ความแรง 0..1 */
export function skyLights(S, vw) {
  // ดวงอาทิตย์ลับที่สันเขาพอดี (ไม่จมหายไปก่อนฟ้าแดง) → ช่วงแดดเย็นเห็นทั้งดวงแตะยอดเขา
  const p = 1 - Math.sin(S.sunU * Math.PI), sun = { x: vw * (0.08 + 0.84 * S.sunU), y: 60 + 66 * p + 48 * p ** 9, a: clamp01(S.day + Math.sqrt(S.dusk) * (1 - S.night)) };
  const moon = { x: vw * S.moonPos.x, y: S.moonPos.y, a: smooth(0.35, 0.9, S.night) };
  return { sun, moon, main: moon.a > sun.a ? moon : sun, night: moon.a > sun.a };
}

// ── ภาพแสงฟุ้งย้อมสี (เก็บชุดล่าสุดต่อช่อง) ──
const glows = {};
function glow(slot, sig, size, paint) {
  let e = glows[slot];
  if (e?.sig === sig) return e.cv;
  if (!e) e = glows[slot] = { cv: canvas(size[0], size[1]) };
  const g = e.cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, size[0], size[1]);
  paint(g, size[0], size[1]);
  e.sig = sig;
  return e.cv;
}
const rgba = (c, a) => `rgba(${c.join()},${a})`;
/**
 * ขยายภาพจิ๋วเป็นภาพกลางด้วยการเกลี่ยละเอียด — ทำเฉพาะตอนภาพจิ๋วเปลี่ยน แล้วทุกเฟรมแปะภาพกลางขึ้นจอแบบเกลี่ยธรรมดา
 * (เกลี่ยละเอียดเต็มจอทุกเฟรม = การ์ดจออ่านภาพ 16 จุดต่อพิกเซล แพงกว่าแบบธรรมดาราว 6 เท่า · ภาพที่ได้เท่ากัน)
 */
const views = {};
function grow(slot, src, w, h, kx, ky) {
  const W = w * kx, HH = h * ky;
  let e = views[slot];
  if (!e || e.cv.width !== W || e.cv.height !== HH) { const cv = canvas(W, HH), g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = 'copy'; e = views[slot] = { cv, g }; }
  e.g.drawImage(src, 0, 0, w, h, 0, 0, W, HH);
  return e.cv;
}

/**
 * แสงเหนือแบบม่านแสง: ชายม่านสว่าง จางขึ้นข้างบนเป็นริ้ว ขอบนุ่มทุกด้าน (สี/ตำแหน่งเดิม) — คิดในผืนจิ๋ว 8 × 2 หน่วยต่อพิกเซล ทุก 3 เฟรม
 */
const RIBBONS = [[[81, 231, 227], 43, 24], [[236, 126, 255], 68, 20], [[170, 150, 255], 28, 12]];
let aurora = null, auroraTick = 0;
export function drawAurora(c, camX, vw, t, a) {
  if (a < 0.02) return;
  const w = Math.ceil(vw / 8) + 3, h = 84, top = -52;
  if (!aurora || aurora.cv.width !== w) { const cv = canvas(w, h), g = cv.getContext('2d'); aurora = { cv, g, D: g.createImageData(w, h), F: new Float32Array(w * h * 3), x: 0 }; auroraTick = 0; }
  const A = aurora;
  if (auroraTick++ % 3 === 0) {
    A.F.fill(0); A.x = camX;
    for (const [i, [col, base, amp]] of RIBBONS.entries()) {
      const pulse = 0.5 + 0.22 * Math.sin(t * 0.008 + i * 2);
      for (let x = 0; x < w; x++) {
        const X = (x - 1) * 8 + camX * 0.05, edge = base + Math.sin(X / 170 + t * 0.006 + i * 1.7) * amp + Math.sin(X / 61 + t * 0.011) * 5;
        const tall = 52 + 16 * Math.sin(X / 90 + i), streak = 0.74 + 0.2 * Math.sin(X / 26 + t * 0.012 + i * 3) + 0.12 * Math.sin(X / 11 - t * 0.009 + i);
        for (let y = 0; y < h; y++) {
          const d = edge - (top + y * 2), v = (d < 0 ? Math.exp(-(d * d) / 130) : Math.exp(-d / tall * 1.5) * smooth(tall * 2.1, tall * 0.7, d)) * streak * pulse;
          if (v > 0.004) { const q = (y * w + x) * 3; for (let j = 0; j < 3; j++) A.F[q + j] += col[j] * v * 0.52; }
        }
      }
    }
    for (let q = 0, n = w * h; q < n; q++) { const r = A.F[q * 3], g = A.F[q * 3 + 1], b = A.F[q * 3 + 2], m = Math.max(r, g, b, 1), k = q * 4; A.D.data[k] = 255 * r / m; A.D.data[k + 1] = 255 * g / m; A.D.data[k + 2] = 255 * b / m; A.D.data[k + 3] = Math.min(255, m); }
    A.g.putImageData(A.D, 0, 0); A.view = grow('aurora', A.cv, w, h, 4, 2);
  }
  c.save(); c.globalAlpha = a; c.drawImage(A.view, camX - 12, top - 1, w * 8, h * 2); c.restore();
}

/** ดวงอาทิตย์นุ่มแบบเลนส์: แกนขาว → เหลืองนวล → ฟุ้งกว้าง (ctx พิกัดโลก) */
export function drawSunDisc(c, camX, vw, S, L = skyLights(S, vw)) {   // L = ตำแหน่งดวงของฉากอื่น (เมือง · town-sun.js)
  const { sun } = L, warm = S.dusk / Math.max(0.01, S.dusk + S.day), t = Math.round(warm * 8) / 8;
  const cv = glow('sun', 'sun' + t, [256, 256], (g) => {
    const mid = [255, Math.round(251 - 29 * t), Math.round(234 - 108 * t)], out = [255, Math.round(247 - 73 * t), Math.round(226 - 140 * t)];
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.1, rgba([255, 255, 250 - 28 * t | 0], 1)); r.addColorStop(0.14, rgba(mid, 0.86)); r.addColorStop(0.19, rgba(mid, 0.5 + 0.16 * t)); r.addColorStop(0.27, rgba(mid, 0.26 + 0.22 * t));
    r.addColorStop(0.4, rgba(out, 0.15 + 0.2 * t)); r.addColorStop(0.68, rgba(out, 0.05 + 0.08 * t)); r.addColorStop(1, rgba(out, 0));
    g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  });
  const R = 150 + 46 * t;
  c.save(); c.globalAlpha = sun.a; c.drawImage(cv, camX + sun.x - R, sun.y - R, R * 2, R * 2); c.restore();
}

/**
 * แสงฟุ้งในอากาศ — วาดหลังภูเขา/บอลลูน ก่อนราวระเบียง (ctx พิกัดโลก · bottom = ขอบล่างที่ราวเริ่ม)
 * ชั้นแรกย้อมทับปกติ (ภูเขาค่อย ๆ กลืนเป็นสีไอแดด = ทองอิ่ม ไม่ขาวซีด) · ชั้นสองเพิ่มความสว่างรอบดวง
 */
export function drawHaze(c, camX, vw, S, bottom, at = skyLights(S, vw)) {
  const LV = lightFxLevel(); if (!LV) return;
  const { sun, moon } = at, K = 0.55 + 0.45 * LVK[LV], w = S.dusk / Math.max(0.01, S.dusk + S.day);
  const m = (p, q) => p.map((v, i) => Math.round((v + (q[i] - v) * w) / 6) * 6);
  const fit = Math.min(1.15, Math.max(0.62, vw / 825));   // จอแคบ (มือถือแนวตั้ง/iPad) แสงไม่กินทั้งจอ
  const put = (slot, L, cols, a, rx, ry, dy = 0) => {
    if (L.a * a < 0.02) return;
    rx *= fit;
    const cv = glow(slot, cols.join('|'), [192, 192], (g) => {
      const r = g.createRadialGradient(96, 96, 0, 96, 96, 96), [i, o] = cols;
      r.addColorStop(0, rgba(i, 1)); r.addColorStop(0.12, rgba(i, 0.8)); r.addColorStop(0.3, rgba(o, 0.5)); r.addColorStop(0.55, rgba(o, 0.2)); r.addColorStop(0.8, rgba(o, 0.05)); r.addColorStop(1, rgba(o, 0));
      g.fillStyle = r; g.fillRect(0, 0, 192, 192);
    });
    c.globalAlpha = clamp01(L.a * a * K);
    const y0 = L.y + dy - ry, hh = Math.min(ry * 2, bottom - y0);   // ตัดที่ขอบราว: พื้นมีแสงสะท้อนของตัวเอง
    if (hh > 0) c.drawImage(cv, 0, 0, 192, 192 * hh / (ry * 2), camX + L.x - rx, y0, rx * 2, hh);
  };
  c.save();
  put('hazeSun', sun, [m([240, 250, 255], [255, 206, 104]), m([214, 238, 255], [252, 134, 80])], 0.28 + 0.36 * w, 300 + 190 * w, 150 - 10 * w, 26);
  put('hazeMoon', moon, [[176, 186, 255], [120, 116, 220]], 0.3, 330, 190);
  c.globalCompositeOperation = 'screen';
  put('bloomSun', sun, [m([255, 248, 214], [255, 226, 140]), m([255, 238, 190], [255, 140, 60])], 0.2 + 0.26 * w, 120 + 50 * w, 100 + 40 * w);
  put('bloomMoon', moon, [[206, 220, 255], [140, 150, 240]], 0.3, 200, 170);
  c.restore();
}

/** ทางแสงบนพื้นหินขัดใต้ดวงอาทิตย์/จันทร์ (ctx พิกัดโลก) */
export function drawGlare(c, camX, vw, S, top, h, gain = 1, at = skyLights(S, vw)) {
  const LV = lightFxLevel(); if (!LV) return;
  const { sun, moon } = at, W = 220, HH = 110;
  const cv = glow('glare', 'v1', [W, HH], (g) => {
    const D = g.createImageData(W, HH);
    let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, band = Array.from({ length: HH }, () => rnd());
    for (let y = 0; y < HH; y++) for (let x = 0; x < W; x++) {
      const v = y / HH, row = band[y] * 0.6 + band[Math.max(0, y - 1)] * 0.4, wob = (row - 0.5) * 0.34 * v, u = Math.abs((x + 0.5) / W * 2 - 1 + wob);
      const spread = 0.2 + 0.34 * v, core = Math.exp(-((u / spread) ** 2)), wide = Math.exp(-((u / 0.52) ** 2)) * 0.34;
      const a = (core * (0.72 + 0.28 * row) + wide) * smooth(0, 0.1, v) * (1 - v) ** 0.75 * smooth(1, 0.72, u), k = (y * W + x) * 4;
      D.data[k] = D.data[k + 1] = D.data[k + 2] = 255; D.data[k + 3] = 255 * clamp01(a * 0.95);
    }
    g.putImageData(D, 0, 0);
  });
  const w = S.dusk / Math.max(0.01, S.dusk + S.day), put = (slot, L, col, a, half) => {
    if (L.a * a < 0.02) return;
    const q = col.map((v) => Math.round(v / 6) * 6), t = glow(slot, q.join(), [W, HH], (g) => { g.drawImage(cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = `rgb(${q.join()})`; g.fillRect(0, 0, W, HH); });
    c.globalAlpha = clamp01(L.a * a * (0.6 + 0.4 * LVK[LV]) * gain); c.drawImage(t, camX + L.x - half, top, half * 2, h);
  };
  c.save(); c.globalCompositeOperation = 'screen';
  put('glareSun', sun, [255, 246 - 62 * w, 214 - 124 * w], 0.32 + 0.4 * w, 150);
  put('glareMoon', moon, [196, 214, 255], 0.5, 120);
  c.restore();
}

// ── ลำแสง ─────────────────────────────────────────────────────
const buf = [null, null, null];
let rayTick = 0, raySig = '', rayView = null;
/**
 * ctx พิกัดจอ (หน่วยฉาก) · occluders: [{ img, x, y, w, h }] รูปทรงดำพิกัดจอ
 */
export function drawRays(c, { vw, H, camX, camY, t, S, occluders, L = skyLights(S, vw), gain = 1 }) {
  const LV = lightFxLevel(); if (!LV) return;
  const { main, night } = L, R = RAY_RES, w = Math.ceil(vw * R) + 1, h = Math.ceil(H * R) + 1;
  const strength = (night ? 1.7 : 1.5 * S.day + 3 * S.dusk) * main.a * LVK[LV] * gain;
  if (strength < 0.02) return;
  for (let i = 0; i < 3; i++) if (!buf[i] || buf[i].cv.width !== w || buf[i].cv.height !== h) { const cv = canvas(w, h); buf[i] = { cv, g: cv.getContext('2d') }; raySig = ''; }
  const lx = main.x, ly = main.y + camY, sig = [Math.round(camX * 2), Math.round(camY * 2), w, S.key, night].join();
  // ทุก 2 เฟรม (กล้องนิ่ง = ทุก 4 เฟรม) — ลำแสงนุ่มมาก ตาแยกไม่ออก
  if (rayTick++ % (sig === raySig ? 4 : 2) === 0 || !raySig) {
    raySig = sig;
    let A = buf[0], B = buf[1], g = A.g;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    // แสงต้นทางรอบดวงอาทิตย์ มีช่องแสงหมุนช้า ๆ เหมือนเมฆบางลอยผ่าน
    const rad = (night ? 150 : 210 + 90 * S.dusk) * Math.min(1, Math.max(0.68, vw / 825)) * R, r = g.createRadialGradient(lx * R, ly * R, 0, lx * R, ly * R, rad);
    r.addColorStop(0, '#FFFFFF'); r.addColorStop(0.22, 'rgba(255,255,255,.8)'); r.addColorStop(0.55, 'rgba(255,255,255,.3)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
    g.save(); g.translate(lx * R, ly * R); g.fillStyle = 'rgba(0,0,0,.115)';
    for (let i = 0; i < 11; i++) {
      const an = i * 0.5712 + 0.3 * Math.sin(t * 0.0031 + i * 1.9) + t * 0.0006, wide = 0.12 + 0.06 * Math.sin(t * 0.004 + i * 2.7);
      for (let j = 1; j <= 4; j++) { const half = wide * j / 4; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an - half) * rad, Math.sin(an - half) * rad); g.lineTo(Math.cos(an + half) * rad, Math.sin(an + half) * rad); g.fill(); }
    }
    g.restore();
    for (const o of occluders) { g.globalAlpha = o.a ?? 1; g.drawImage(o.img, o.x * R, o.y * R, o.w * R, o.h * R); }
    // ลากออกจากดวงอาทิตย์: รอบที่ i ผสมกับภาพที่ขยาย q^(2^i) เท่า
    for (let i = 0, q = 1.034, d = 0.955; i < 5; i++, q *= q, d *= d) {
      const b = B.g;
      b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'copy'; b.globalAlpha = 1; b.drawImage(A.cv, 0, 0);
      b.globalCompositeOperation = 'source-over'; b.globalAlpha = d / (1 + d);
      b.setTransform(q, 0, 0, q, lx * R * (1 - q), ly * R * (1 - q)); b.drawImage(A.cv, 0, 0);
      [A, B] = [B, A];
    }
    // ลำแสงเห็นชัดตรงที่มีของมืดกว่าอยู่หลังอากาศ (ภูเขา ซุ้ม พื้น) — บนฟ้าหรี่ลง ไม่ให้ฟ้าซีด
    const C = buf[2].g; g = A.g;
    C.setTransform(1, 0, 0, 1, 0, 0); C.globalCompositeOperation = 'source-over'; C.fillStyle = '#000'; C.fillRect(0, 0, w, h);
    C.globalCompositeOperation = 'destination-out'; for (const o of occluders) C.drawImage(o.img, o.x * R, o.y * R, o.w * R, o.h * R);
    const fy = (314 + camY) * R; C.fillRect(0, fy, w, h - fy);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.8; g.drawImage(buf[2].cv, 0, 0);
    // ย้อมสี + หรี่กลางดวง (ดวงจ้าอยู่แล้วจากฟ้า) + เร่งความแรงในผืนเล็ก
    g.globalAlpha = 1; g.globalCompositeOperation = 'multiply';
    const col = night ? [176, 196, 255] : mix(S, [255, 236, 190], [255, 138, 46], [255, 160, 100]), dim = g.createRadialGradient(lx * R, ly * R, 0, lx * R, ly * R, 170 * R);
    dim.addColorStop(0, `rgb(${col.map((v) => Math.round(v * 0.22)).join()})`); dim.addColorStop(1, `rgb(${col.join()})`);
    g.fillStyle = dim; g.fillRect(0, 0, w, h);
    for (let up = strength; up > 1; up /= 2) { const b = B.g; b.setTransform(1, 0, 0, 1, 0, 0); b.globalCompositeOperation = 'copy'; b.globalAlpha = 1; b.drawImage(A.cv, 0, 0); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, up - 1); g.drawImage(B.cv, 0, 0); }
    buf[0] = A; buf[1] = B; rayView = grow('rays', A.cv, w, h, 3, 3);
  }
  c.save(); c.globalCompositeOperation = 'screen'; c.globalAlpha = Math.min(1, strength); c.drawImage(rayView, 0, 0, w / R, h / R);
  c.restore();
}

// ── คุมโทนทั้งภาพ ─────────────────────────────────────────────
let grade = null;
export function drawGrade(c, { vw, H, camY, S, L = skyLights(S, vw) }) {
  const LV = lightFxLevel(); if (!LV) return;
  const { sun, moon } = L, n = moon.a, lx = Math.round(sun.x + (moon.x - sun.x) * n), ly = Math.round(sun.y + (moon.y - sun.y) * n + camY);
  const sig = [Math.round(vw), H, lx >> 2, ly >> 2, S.key, LV].join();
  if (grade?.sig !== sig) {
    const w = Math.ceil(vw / 4), h = Math.ceil(H / 4);
    grade = { sig, cv: grade?.cv || canvas(w, h) };
    if (grade.cv.width !== w || grade.cv.height !== h) { grade.cv.width = w; grade.cv.height = h; }
    const g = grade.cv.getContext('2d'), k = LVK[LV];
    g.setTransform(w / vw, 0, 0, h / H, 0, 0); g.clearRect(0, 0, vw, H);
    const hot = mix(S, [255, 242, 200], [255, 158, 62], [196, 208, 255]), far = mix(S, [96, 92, 190], [92, 40, 120], [26, 22, 92]);
    const r = g.createRadialGradient(lx, ly, 20, lx, ly, Math.hypot(vw, H) * 0.92);
    const near = (0.16 * S.day + 0.66 * S.dusk + 0.36 * S.night) * k;
    r.addColorStop(0, rgba(hot, clamp01(near))); r.addColorStop(0.26, rgba(hot, clamp01(near * 0.62))); r.addColorStop(0.48, rgba(hot, 0)); r.addColorStop(0.52, rgba(far, 0)); r.addColorStop(1, rgba(far, clamp01((0.2 + 0.16 * S.dusk + 0.16 * S.night) * k)));
    g.fillStyle = r; g.fillRect(0, 0, vw, H);
    const v = g.createRadialGradient(vw / 2, H * 0.52, Math.min(vw, H) * 0.5, vw / 2, H * 0.52, Math.max(vw, H) * 0.72);
    v.addColorStop(0, rgba(far, 0)); v.addColorStop(1, rgba(far, clamp01(0.3 * k)));
    g.fillStyle = v; g.fillRect(0, 0, vw, H);
  }
  c.save(); c.globalCompositeOperation = 'soft-light'; c.drawImage(grade.cv, 0, 0, vw, H); c.restore();
}
