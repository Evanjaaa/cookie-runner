// src/town/picnic/trees.js
// ─────────────────────────────────────────────────────────────
// ต้นราชพฤกษ์ (คูน) สามทรงของลานปิกนิก (ผู้ใช้ 24 ธ.ค. 2026 · แบบ "ราชพฤกษ์สามทรงบนพื้นขาว" + รูปต้นจริงในแชต)
//   ช่อเหลืองห้อยระย้าแบบต้นจริง แต่ยังเห็นใบเขียว กิ่ง และท้องฟ้าลอดช่อ (ผู้ใช้ขอลดดอกลง 24 ธ.ค.) · ชั้นหลังสุด = ดอกในเงา + ลำต้น (ภาพเดียว ไม่ขยับ) · แต่ละกิ่งหน้า = ใบกับช่อหลัง (ภาพร่วมกัน BOUGH แบบ)
//   + ช่อหน้าแกว่งทีละช่อตามลม + ใบหน้าทับโคนช่อ
//   ลมพัดเป็นระลอกจากซ้ายไปขวา (wind) — ช่อดอก โคม ชิงช้า กลีบที่ร่วง ใช้ลมตัวเดียวกัน
// พิกัดในต้น: 0,0 = กลางโคนต้นบนพื้น · ขึ้นบน = ติดลบ · แดดมาจากขวาบน · ไม่มีเส้นขอบตัด
// ─────────────────────────────────────────────────────────────
import { G, P, E, TAU } from '../cafe/parts.js';
import { bake, put, scaleOf, rng } from './bake.js';

const mix = (a, b, u) => a + (b - a) * u, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ── ลม ────────────────────────────────────────────────────────
/** แรงลมตรง x ตอนเฟรม t (−1..1 โดยมากเอนไปขวา) : ไหวเบา ๆ ตลอด + ลมกระโชกเป็นระลอกทุก ~8 วิ */
export function wind(x, t) {
  const s = t * 0.013 - x * 0.0042, g = Math.max(0, Math.sin(s) * 0.62 + Math.sin(s * 0.43 + 1.3) * 0.5 - 0.12);
  return 0.2 * Math.sin(t * 0.021 - x * 0.011) + g * (0.78 + 0.22 * Math.sin(t * 0.07 + x * 0.03));
}

// ── ดอก ใบ ช่อ ───────────────────────────────────────────────
const PETAL = 'M0 .4 C-6 -1.2 -8.2 -8.2 -5 -11.7 C-2.7 -13.7 2.7 -13.7 5 -11.7 C8.2 -8.2 6 -1.2 0 .4Z';
const TONE = [   // ในเงา · ปกติ · โดนแดด : ใจดอก, โคนกลีบ, กลางกลีบ, ปลายกลีบ
  ['#EEAC1C', '#F8C62A', '#FDD742', '#FFE66A'],
  ['#F8BC26', '#FFD634', '#FFE64E', '#FFF386'],
  ['#FBC62E', '#FFDF42', '#FFEF6C', '#FFFBBE'],
];
/** ดอกห้ากลีบ · lit −1..1 = ในเงา..โดนแดด · face −1..1 = หันข้างไปทางซ้าย/ขวา */
function flower(c, x, y, r, rot, lit, face = 0) {
  const k = r / 12.6, q = TONE[lit > 0.3 ? 2 : lit < -0.3 ? 0 : 1], fx = 1 - 0.34 * Math.abs(face);
  const sh = c.createRadialGradient(x - r * 0.12, y + r * 0.3, r * 0.45, x - r * 0.12, y + r * 0.3, r * 1.2);
  sh.addColorStop(0, 'rgba(198,138,8,.4)'); sh.addColorStop(1, 'rgba(198,138,8,0)');
  c.fillStyle = sh; c.fillRect(x - r * 1.4, y - r * 1.1, r * 2.8, r * 2.7);
  c.save(); c.translate(x, y); c.rotate(face * 0.24); c.scale(k * fx, k * 0.97); c.translate(face * 2.4, 0); c.rotate(rot);
  const p = new Path2D(PETAL), g = c.createRadialGradient(0, 0, 1, 0, 0, 13.4);
  g.addColorStop(0, q[0]); g.addColorStop(0.24, q[1]); g.addColorStop(0.62, q[2]); g.addColorStop(1, q[3]);
  for (let i = 0; i < 5; i++) {
    c.save(); c.rotate((i / 5) * TAU + 0.07 * Math.sin(i * 3.1 + rot)); c.scale(1 + 0.07 * Math.sin(i * 2.3 + rot * 5), 1 + 0.05 * Math.cos(i * 1.7 + rot * 3));
    P(c, p, g, 'rgba(226,156,18,.4)', 0.7);
    P(c, 'M0 -3 Q-.5 -6.4 -1.2 -9 M.4 -3 Q1.2 -6 2 -8', null, 'rgba(240,172,28,.55)', 0.55);
    c.restore();
  }
  c.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.45; P(c, `M0 1 Q${Math.sin(a) * 3} ${-Math.cos(a) * 3.4} ${Math.sin(a) * 5.4} ${-Math.cos(a) * 5}`, null, '#E99C12', 0.85); }
  c.restore();
}
function bud(c, x, y, r, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot);
  E(c, 0, 0, r * 0.86, r * 1.16, G(c, -r, -r, r, r, '#FFF7A4', '#FFE044', '#F2AF1E'));
  E(c, -r * 0.24, -r * 0.4, r * 0.26, r * 0.36, 'rgba(255,255,236,.85)');
  c.restore();
}
/** ช่อดอกห้อยหนึ่งช่อ: โคนช่อที่ 0,0 ห้อยลงถึง L · W = กว้างช่วงป่องสุด */
function raceme(c, seed, L, W) {
  const r = rng(seed), bend = (r() - 0.5) * 6, sx = (v) => bend * Math.sin(v * 2.6), bloom = L * (0.64 + r() * 0.06);
  P(c, `M0 -9 L0 -4 Q${bend * 0.4} ${L * 0.3} ${sx(0.6)} ${L * 0.62} T${sx(1)} ${L - 2}`, null, '#A8AE45', 1.2);
  // ปลายช่อ: ดอกตูมคู่ → เม็ดปลาย
  const n = Math.max(3, Math.round((L - bloom) / 5.6));
  bud(c, sx(1), L - 1.3, 1.5);
  for (let i = n - 1; i >= 0; i--) {
    const v = (bloom + ((L - bloom) * (i + 0.15)) / n) / L, q = i / n, reach = mix(W * 0.27, 2.2, q), s = mix(2.5, 1.35, q);
    for (const d of [-1, 1]) {
      const x = sx(v) + d * reach * (0.8 + r() * 0.4), y = v * L + 2 + r() * 2.2;
      P(c, `M${sx(v)} ${v * L - 2.4} Q${sx(v) + d * reach * 0.7} ${v * L - 0.8} ${x} ${y - s}`, null, '#B3B64C', 0.7);
      bud(c, x, y, s, d * -0.35);
    }
  }
  // ช่วงดอกบาน: วาดจากล่างขึ้นบน (ดอกบนทับดอกล่าง) ทรงกระสวย ป่องตรง 1/4 แล้วเรียวลง ขอบไม่เรียบ
  const rows = Math.round(bloom / 6.4);
  for (let i = rows; i >= 0; i--) {
    const v = i / rows, y = 3 + v * (bloom - 4), w = W * 0.5 * (v < 0.22 ? mix(0.72, 1, v / 0.22) : mix(1, 0.34, ((v - 0.22) / 0.78) ** 1.15)), fr = mix(6.9, 4.1, v ** 1.25), odd = i % 2;
    const xs = v < 0.66 ? (odd ? [-1.04, 0.74, -0.1] : [1.04, -0.74, 0.16]) : v < 0.86 ? [-0.8, 0.8] : [odd ? -0.5 : 0.5];
    for (const u0 of xs) {
      const u = u0 * (0.9 + r() * 0.24), side = Math.abs(u) > 0.6, x = sx(v * 0.66) + u * w, yy = y + (r() - 0.5) * 3 + (side ? 1.6 : 0);
      if (side && r() < 0.24) P(c, `M${sx(v * 0.66)} ${yy - 5} Q${x * 0.6} ${yy - 5} ${x} ${yy}`, null, '#B3B64C', 0.8);
      flower(c, x, yy, fr * (0.9 + r() * 0.18) * (side ? 0.94 : 1.02), r() * TAU, u * 0.75 + 0.42 - v * 0.6 + (r() - 0.5) * 0.7, clamp(u * 0.9, -1, 1));
    }
  }
}
//               เมล็ดสุ่ม, ยาว, กว้าง
export const RACEMES = [[11, 72, 23], [23, 86, 24], [37, 64, 22], [41, 98, 25], [59, 58, 21], [67, 80, 22], [83, 106, 24], [97, 70, 25]];
const RBOX = (i) => { const [, L, W] = RACEMES[i]; return [-W * 0.5 - 13, -12, W + 24, L + 18]; };
/** ภาพช่อแบบที่ i · mode 0 = ช่อหน้า (มีเงานุ่มรองหลังให้แยกเป็นช่อ) · 1 = ช่อหลัง · 2 = ช่อในเงาลึก */
export function racemeImg(k, i, mode = 0) {
  return bake(`pk:rac${i}.${mode}`, RBOX(i), k, (c) => {
    const [seed, L, W] = RACEMES[i], raw = bake('pk:raw' + i, RBOX(i), k, (q) => raceme(q, seed, L, W)), b = RBOX(i);
    if (!mode) {
      c.save(); c.shadowColor = 'rgba(158,106,0,.42)'; c.shadowBlur = 2.8 * k; c.shadowOffsetX = -1.3 * k; c.shadowOffsetY = 1.2 * k; put(c, raw); c.restore();
      c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = G(c, 0, L * 0.3, 0, L * 0.62, 'rgba(0,0,0,0)', '#000'); c.fillRect(b[0], b[1], b[2], b[3]); c.restore();
      put(c, raw);
    } else put(c, raw);
    c.globalCompositeOperation = 'source-atop';
    if (mode < 2) {   // ช่อเป็นพวงกลม: ขวาบนสว่าง ซ้ายล่างเงานุ่ม
      c.fillStyle = G(c, -W * 0.55, 0, W * 0.55, 0, 'rgba(224,158,10,.32)', 'rgba(224,158,10,.04)', 'rgba(255,255,200,.2)'); c.fillRect(b[0], b[1], b[2], b[3]);
      if (mode) { c.fillStyle = G(c, 0, 0, 0, L, 'rgba(208,146,10,.46)', 'rgba(222,160,16,.14)', 'rgba(222,160,16,.04)'); c.fillRect(b[0], b[1], b[2], b[3]); }
    } else { c.fillStyle = G(c, 0, 0, 0, L, 'rgba(178,122,18,.58)', 'rgba(206,152,26,.38)'); c.fillRect(b[0], b[1], b[2], b[3]); }
  });
}
/** ใบย่อยหนึ่งใบ: โคนที่ 0,0 ชี้ขึ้น ยาว 20 */
const LEAF = [['#6B8B3C', '#86A648', '#A0BC5A'], ['#88AA48', '#A6C35C', '#C0D677'], ['#A6C458', '#C4DA74', '#E1EEA0']];
function leaf(c, tone) {
  const p = P(c, 'M0 0 C-6.4 -3.6 -7.4 -12.6 0 -20 C7.4 -12.6 6.4 -3.6 0 0Z', G(c, -6, -10, 7, -9, ...LEAF[tone]));
  c.save(); c.clip(p); P(c, 'M0 -20 C6 -12 5.4 -4 0 0', 'rgba(255,255,214,.18)'); c.restore();
  P(c, 'M0 -1 L0 -17.4 M0 -5 L-3.4 -8.4 M0 -5 L3.4 -8.4 M0 -9.6 L-3.2 -12.6 M0 -9.6 L3.2 -12.6', null, tone ? 'rgba(238,247,194,.55)' : 'rgba(200,222,140,.38)', 0.6);
}
/** ใบประกอบหนึ่งก้าน: ก้านโค้งย้อยออกจาก x,y ไปทางมุม a (0 = ขึ้น) มีใบย่อยเป็นคู่ */
function frond(c, x, y, a, len, pairs, s, tone, r) {
  const d = Math.sign(a) || 1, pts = Array.from({ length: 9 }, (_, i) => { const u = i / 8, b = a + d * u * u * 0.85; return [Math.sin(b) * len * u, -Math.cos(b) * len * u, b + d * u * 0.5]; });
  c.save(); c.translate(x, y);
  P(c, 'M0 0 ' + pts.map((q) => `L${q[0]} ${q[1]}`).join(' '), null, tone ? '#93A94A' : '#74893A', 1.1);
  for (let j = 0; j <= pairs; j++) {
    const u = 0.24 + (0.76 * j) / pairs, q = pts[Math.min(8, Math.round(u * 8))], ls = s * (0.8 + 0.34 * Math.sin(u * 2.7)) * (0.92 + r() * 0.16);
    for (const e of j === pairs ? [0] : [-1, 1]) {
      c.save(); c.translate(q[0], q[1]); c.rotate(q[2] + e * (0.98 + r() * 0.16)); c.scale(ls * (0.9 + r() * 0.2), ls); leaf(c, clamp(tone + (e * d < 0 ? 0 : r() < 0.4 ? -1 : 0), 0, 2)); c.restore();
    }
  }
  c.restore();
}

// ── โครงต้น (จุดกลางกิ่ง x, y, ครึ่งความหนา) ─────────────────────────
// กิ่งต้องมุดเข้าใต้พุ่มดอกทุกเส้น ปลายไม่ลอย · boughs เรียงจากหลังไปหน้า: [x, y, ขนาด, แบบก้อน, จำนวนช่อหน้า]
// rear = กลุ่มดอกในเงาหลังลำต้น [x, y, ขนาด, แบบก้อน]
const TREES = [
  { // ต้นที่ 1 พุ่มกลมใหญ่
    limbs: [
      [[0, 4, 21], [-1, -14, 14], [-1, -52, 11.6], [2, -92, 12], [3, -112, 11.4]],
      [[-2, -92, 9], [-15, -122, 8], [-46, -152, 6.2], [-86, -166, 4.4], [-120, -188, 2.6]],
      [[-22, -128, 6], [-30, -166, 5], [-52, -204, 3.8], [-84, -232, 2.4]],
      [[1, -104, 8.4], [-4, -142, 7], [-10, -188, 5], [-14, -236, 3], [-6, -270, 1.8]],
      [[6, -100, 9], [26, -138, 7.6], [48, -178, 5.8], [62, -224, 3.8], [70, -262, 2]],
      [[36, -156, 5.4], [74, -186, 4.2], [112, -208, 2.8], [134, -222, 1.8]],
      [[7, -84, 7], [30, -112, 6], [70, -130, 4.6], [112, -138, 3.2], [146, -152, 2]],
      [[-6, -78, 5], [-34, -96, 4.4], [-76, -108, 3.4], [-116, -112, 2.4], [-140, -122, 1.6]],
    ],
    rear: [[-96, -240, 1, 1], [84, -246, 1, 2], [-20, -262, 1, 0], [-140, -182, 0.96, 3], [142, -186, 0.96, 0], [-46, -206, 1.02, 2], [46, -212, 1.02, 1], [-104, -168, 0.8, 0], [104, -168, 0.8, 3]],
    boughs: [[-166, -170, 0.98, 1, 6], [168, -166, 0.98, 2, 6], [-116, -228, 1, 0, 5], [114, -232, 1, 3, 5], [-112, -156, 0.9, 2, 5], [116, -152, 0.92, 0, 5], [-60, -276, 0.98, 3, 5], [56, -276, 1, 1, 5], [-52, -212, 1, 1, 5], [58, -206, 1, 2, 5], [0, -296, 0.98, 2, 5], [4, -240, 0.92, 0, 4]],
  },
  { // ต้นที่ 2 ต้นสูงเป็นชั้น
    limbs: [
      [[0, 4, 18], [0, -12, 11.6], [0, -60, 9], [1, -112, 8.4], [-2, -160, 7.6], [-5, -196, 6.6], [2, -228, 5.4], [6, -262, 3.8], [8, -292, 2.2]],
      [[-2, -78, 6], [-18, -100, 5], [-46, -116, 3.8], [-74, -124, 2.4]],
      [[2, -66, 5], [18, -84, 4.4], [44, -92, 3.2], [66, -100, 2]],
      [[1, -108, 6.4], [18, -134, 5.4], [46, -152, 4.2], [80, -160, 2.8], [104, -164, 1.8]],
      [[-4, -156, 5.6], [-24, -182, 4.6], [-52, -198, 3.4], [-80, -206, 2]],
      [[0, -216, 5], [20, -236, 4], [44, -248, 2.8], [66, -252, 1.8]],
    ],
    rear: [[-6, -270, 0.8, 0], [34, -238, 0.84, 1], [-46, -214, 0.84, 2], [62, -178, 0.86, 3], [-44, -148, 0.76, 1], [22, -206, 0.8, 0]],
    boughs: [[-70, -130, 0.86, 1, 5], [62, -114, 0.76, 0, 4], [90, -170, 0.92, 3, 5], [-76, -214, 0.9, 2, 5], [40, -200, 0.76, 1, 4], [58, -254, 0.84, 0, 5], [-28, -196, 0.72, 3, 3], [-30, -276, 0.82, 1, 4], [16, -296, 0.82, 2, 5]],
  },
  { // ต้นที่ 3 ลำต้นเอน กิ่งยาวทอดขวา (แขวนชิงช้ากับเก้าอี้ไข่)
    limbs: [
      [[0, 4, 24], [-1, -14, 16], [6, -56, 13.6], [22, -100, 13.6], [38, -126, 12.6]],
      [[30, -114, 11], [62, -142, 10], [112, -161, 8.4], [172, -174, 7.4], [232, -188, 6.4], [286, -206, 5.2], [330, -226, 3.4], [364, -240, 2]],
      [[16, -88, 7.4], [-2, -118, 6.4], [-36, -138, 5], [-74, -146, 3.4], [-104, -152, 2]],
      [[32, -120, 8.6], [22, -158, 6.8], [-4, -192, 5], [-34, -214, 3.4], [-62, -230, 2]],
      [[38, -122, 9.4], [54, -164, 8], [66, -212, 6], [64, -252, 4], [72, -288, 2.2]],
      [[62, -194, 5.6], [96, -224, 4.6], [136, -248, 3.4], [172, -264, 2]],
      [[266, -200, 4.4], [298, -190, 3.4], [330, -182, 2]],
    ],
    rear: [[-54, -186, 0.96, 1], [30, -222, 1, 2], [96, -236, 1, 0], [172, -230, 0.94, 3], [-10, -238, 0.96, 0], [236, -226, 0.86, 1], [316, -222, 0.94, 2], [-88, -168, 0.8, 3]],
    boughs: [[-108, -166, 0.98, 2, 6], [340, -184, 0.84, 0, 5], [-58, -222, 0.98, 1, 5], [352, -232, 0.98, 3, 6], [286, -244, 0.98, 1, 5], [-52, -160, 0.8, 0, 4], [236, -238, 0.86, 2, 3], [192, -258, 0.94, 0, 4], [120, -224, 0.9, 3, 4], [6, -268, 1, 3, 5], [138, -278, 1, 1, 5], [54, -232, 0.98, 2, 5], [70, -298, 1, 0, 5]],
  },
];

// ── ลำต้น ──────────────────────────────────────────────────────
/** เส้นกลางกิ่งโค้งลื่น (Catmull–Rom) → จุดถี่ ๆ [x, y, หนา] */
function smooth(pts, n = 8) {
  const out = [], at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) {
    const u = j / n, a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2);
    out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (d[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * d[q] - e[q]) * u * u + (3 * b[q] - a[q] - 3 * d[q] + e[q]) * u ** 3)));
  }
  out.push(pts.at(-1).slice());
  return out;
}
const ease = (u) => { const v = clamp(u, 0, 1); return v * v * (3 - 2 * v); };
/** กิ่งที่เรียวแหลมตรงโคน (start) / ปลาย (end) — ใช้กับชั้นแสงเงา */
const taper = (S, start, end) => S.map(([x, y, w], i) => { const u = i / (S.length - 1); return [x, y, w * (start ? ease(u / start) : 1) * (end ? ease((1 - u) / end) : 1)]; });
function limbPath(S, k0 = 1, k1 = 1) {   // k0/k1 = สัดส่วนความหนาซ้าย/ขวาของเส้นกลาง (ไล่ชั้นแสง)
  const p = new Path2D(), L = [], R = [];
  S.forEach(([x, y, w], i) => {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;   // n ชี้ไปทางขวาเมื่อกิ่งชี้ขึ้น
    L.push([x - nx * w * k0, y - ny * w * k0]); R.push([x + nx * w * k1, y + ny * w * k1]);
  });
  p.moveTo(...L[0]); for (const q of L) p.lineTo(...q); for (const q of R.reverse()) p.lineTo(...q); p.closePath();
  return p;
}
/** กิ่งเล็กปลายเรียวที่ช่อกับใบเกาะ (ใบบางลงแล้วต้องเห็นว่าห้อยจากกิ่ง ไม่ลอย) · pts = [x, y, ครึ่งความหนา] · dim = อยู่ในเงา */
function twig(c, pts, dim) {
  const S = smooth(pts, 6), left = S[0][0] > S.at(-1)[0];
  P(c, limbPath(S), dim ? '#8E6446' : '#A46F47');
  if (!dim) P(c, left ? limbPath(S, -0.1, 0.7) : limbPath(S, 0.7, -0.1), 'rgba(240,190,128,.5)');
}
/** โครงกิ่งเล็กของหนึ่งก้อน: เส้นเดียวพาดกลางก้อน ปลายเรียวสองข้าง ย้อยตามแนวที่ช่อห้อย */
function spray(c, dim, r) {
  const j = () => (r() - 0.5) * 3, S = smooth([[-49, 14.5, 0.6], [-34, 3.5 + j(), 1.15], [-13, -4, 1.6], [13, -4, 1.6], [34, 3.5 + j(), 1.15], [49, 14.5, 0.6]], 5);
  P(c, limbPath(S), dim ? '#8E6446' : '#A46F47');
  if (!dim) P(c, limbPath(S, 0.7, -0.1), 'rgba(240,190,128,.5)');
}
/** เส้นกลางกิ่งใหญ่ทุกกิ่งของต้น (ปลายกิ่งเหลาแหลม ยกเว้นลำต้นที่กิ่งอื่นรับช่วงต่อ) */
const limbsOf = (T) => T.limbs.map((l) => (l.at(-1)[2] < 3 ? taper(smooth(l), 0, 0.26) : smooth(l)));
/** กิ่งต่อจากกิ่งใหญ่ (ช่วงที่ยังมีเนื้อไม้ จุดที่ใกล้สุด) ไปถึงกลางก้อนใน list · วาดก่อนกิ่งใหญ่ รอยต่อจะอยู่หลังเนื้อไม้ */
function links(c, all, list, dim) {
  for (const [x, y, s0] of list) {
    let q = null, m = 1e9, dir = null;
    for (const S of all) S.forEach((s, i) => { const h = Math.hypot(s[0] - x, s[1] - y) + Math.max(0, y - s[1]) * 0.5; if (s[1] < -84 && s[2] > 1.7 && h < m) { m = h; q = s; const e = S[Math.max(0, i - 3)], l = Math.hypot(s[0] - e[0], s[1] - e[1]) || 1; dir = [(s[0] - e[0]) / l, (s[1] - e[1]) / l]; } });
    const l = Math.hypot(x - q[0], y - q[1]); if (l < 7) continue;
    twig(c, [[q[0], q[1], Math.min(3, q[2] * 0.95)], [(q[0] * 1.1 + x * 0.9) / 2 + dir[0] * l * 0.16, (q[1] * 1.1 + y * 0.9) / 2 + dir[1] * l * 0.16, Math.min(2.3, q[2] * 0.86)], [x, y - 5 * s0, 1.3 * s0]], dim);
  }
}
function trunk(c, T, ti, all) {
  const r = rng(ti * 91 + 7), w0 = T.limbs[0][0][2], S0 = all[0];
  // รากแผ่ที่โคน (ขอบบนกว้างเท่าลำต้นพอดี จะได้ไม่เป็นขั้น)
  const at = S0.reduce((a, q) => (Math.abs(q[1] + 30) < Math.abs(a[1] + 30) ? q : a), S0[0]), rx = at[0], rw = at[2];
  const root = new Path2D(`M${-w0 * 2.05} 5 C${-w0 * 1.24} 2 ${rx - rw * 1.16} -8 ${rx - rw} -30 L${rx + rw} -30 C${rx + rw * 1.16} -8 ${w0 * 1.34} 2 ${w0 * 2.15} 5 C${w0 * 1.5} 7.4 ${w0 * 1.1} 3.4 ${w0 * 0.72} 6.4 C${w0 * 0.3} 8.6 ${-w0 * 0.2} 5 ${-w0 * 0.6} 7.6 C${-w0 * 1} 8.4 ${-w0 * 1.5} 7.6 ${-w0 * 2.05} 5Z`);
  P(c, root, G(c, -w0 * 1.5, 0, w0 * 1.5, 0, '#80503A', '#A2683F', '#C08655'));
  for (const S of all.slice().reverse()) P(c, limbPath(S), G(c, S[0][0] - 16, 0, S[0][0] + 18, 0, '#80503A', '#A56A43', '#BC8050'));
  // แสง: ฝั่งขวารับแดด ฝั่งซ้ายในเงา (อยู่ในเนื้อไม้ทั้งหมด) · ปลายแถบแสงจางหายเข้าเนื้อไม้ ไม่ตัดเป็นขั้น
  const end = S0.at(-1), len = Math.hypot(end[0], end[1] + 16), band = (rgb, o) => { const g = c.createLinearGradient(0, -16, end[0], end[1]); g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(Math.min(0.45, 42 / len), `rgba(${rgb},${o})`); g.addColorStop(Math.max(0.5, 1 - 40 / len), `rgba(${rgb},${o})`); g.addColorStop(1, `rgba(${rgb},0)`); return g; };
  for (const S of all) {
    const main = S === S0, U = main ? S.filter((q) => q[1] < -14) : taper(S, 0.5, 0), a = S[0], b = S[Math.round(S.length * 0.4)];
    const f = (rgb, o) => (main ? band(rgb, o) : G(c, a[0], a[1], b[0], b[1], `rgba(${rgb},0)`, `rgba(${rgb},${o * 0.7})`, `rgba(${rgb},${o})`));
    P(c, limbPath(U, -0.05, 0.86), f('222,158,98', 0.62)); P(c, limbPath(U, -0.4, 0.78), f('246,196,134', 0.55)); P(c, limbPath(U, 0.96, -0.58), f('92,48,40', 0.26));
  }
  const hi = S0.reduce((a, q) => (Math.abs(q[1] + 58) < Math.abs(a[1] + 58) ? q : a), S0[0]), hx = hi[0], hw = hi[2];
  P(c, `M${hx + hw * 0.05} -58 L${rx + rw * 0.05} -30 C${rx + rw * 0.05} -10 ${w0 * 0.3} 0 ${w0 * 0.5} 4 L${w0 * 1.5} 4.6 C${w0 * 1.1} 1 ${rx + rw * 0.96} -8 ${rx + rw * 0.84} -30 L${hx + hw * 0.84} -58Z`, G(c, 0, -58, 0, 6, 'rgba(238,182,120,0)', 'rgba(238,182,120,.62)', 'rgba(234,176,114,.18)'));
  P(c, `M${hx - hw * 0.96} -58 L${rx - rw * 0.96} -30 C${rx - rw * 1.1} -8 ${-w0 * 1.2} 2 ${-w0 * 1.9} 4.8 L${-w0 * 0.8} 5.6 C${-w0 * 0.6} 0 ${rx - rw * 0.62} -12 ${rx - rw * 0.58} -30 L${hx - hw * 0.58} -58Z`, G(c, 0, -58, 0, -20, 'rgba(92,48,40,0)', 'rgba(92,48,40,.25)'));
  P(c, `M${rx - rw * 0.3} -34 C${rx - rw * 0.34} -12 ${-w0 * 0.7} 0 ${-w0 * 1.24} 4.4 M${rx + rw * 0.34} -34 C${rx + rw * 0.4} -10 ${w0 * 0.72} 0 ${w0 * 1.24} 4 M${rx + rw * 0.04} -26 Q${w0 * 0.02} -6 ${w0 * 0.1} 5`, null, 'rgba(104,58,40,.38)', 1.4);
  // ลายเปลือกไม้
  c.lineCap = 'round';
  all.slice(0, 5).forEach((S) => { for (let i = 0; i < S.length * 0.5; i++) { const j = 1 + Math.floor(r() * (S.length - 4)), [x, y, w] = S[j], q = S[j + 2]; if (w < 4.4 || y > -24) continue; const o = (r() - 0.5) * w * 1.1; P(c, `M${x + o} ${y} Q${(x + q[0]) / 2 + o + 0.6} ${(y + q[1]) / 2} ${q[0] + o * 0.9} ${q[1]}`, null, r() < 0.5 ? 'rgba(98,54,38,.34)' : 'rgba(255,214,160,.32)', 0.9); } });
}

// ── กิ่งหนึ่งก้อน ───────────────────────────────────────────────
// กรอบภาพรายแบบ วัดจากภาพจริง + เผื่อขอบ 1 หน่วย (กรอบหลวม = มือถือต้องวาดที่ว่างใสฟรี ๆ · กรอบคับ = ปลายใบขาด)
//   แก้รูปกิ่ง/ลำต้น/พุ่ม = วัดใหม่จาก window.__bakes (dev)
const BBOX = [[-70, -30, 140, 117], [-70, -31, 139, 123], [-70, -29, 140, 123], [-71, -31, 141, 95]];
const FBOX = [[-46, -21, 96, 48], [-51, -25, 95, 55], [-46, -20, 102, 55], [-50, -19, 91, 44]], NB = 4;
/** ช่อแถวหลังของก้อน: n ช่อเรียงตามกิ่งโค้ง (ช่อริมสุดวาดก่อน) */
function hang(c, k, r, n, y0, mode, sc, span = 60, sag = 20) {
  const order = Array.from({ length: n }, (_, q) => q).sort((a, b) => Math.abs(b - (n - 1) / 2) - Math.abs(a - (n - 1) / 2) || a - b);
  for (const q of order) {
    const u = ((q + 0.5) / n) * 2 - 1, x = u * span + (r() - 0.5) * 9, y = y0 + u * u * sag + (r() - 0.5) * 10, s = sc * (0.82 + r() * 0.24) * (1 - 0.14 * Math.abs(u)), e = racemeImg(k, Math.floor(r() * RACEMES.length), mode);
    c.save(); c.translate(x, y); c.rotate((r() - 0.5) * 0.12 - u * 0.05); c.scale(r() < 0.5 ? s : -s, s); put(c, e); c.restore();
  }
}
function boughBack(c, k, v) {
  const r = rng(v * 77 + 31), wide = [58, 62, 54, 60][v];
  frond(c, -26, 2, -1.3, 40, 3, 0.68, 0, r); frond(c, 26, 2, 1.26, 40, 3, 0.68, 0, r); frond(c, v % 2 ? 8 : -8, -2, v % 2 ? 0.56 : -0.6, 33, 3, 0.66, v % 2, r);
  spray(c, 0, r);
  hang(c, k, r, 3, -4, 1, 0.86, wide, 24);
  frond(c, v % 2 ? -14 : 14, 0, v % 2 ? -0.86 : 0.9, 34, 3, 0.68, 1, r);
  // ดอกโผล่เหนือใบ (ยอดกิ่งต้องเหลืองด้วย ไม่ใช่มีแต่ใบ)
  for (let i = 0; i < 3; i++) { const u = [-0.62, 0.1, 0.7][i] + (r() - 0.5) * 0.3; flower(c, u * 40, -6 + u * u * 15 + (r() - 0.5) * 8, 5.2 + r() * 1.3, r() * TAU, 0.4 + u * 0.4 + (r() - 0.5) * 0.7, u * 0.5); }
}
function boughFront(c, v) {   // ใบด้านหน้า ปิดโคนช่อ — ไม่ให้เท่ากันทุกก้อน
  const r = rng(v * 53 + 9);
  const L = [
    [[-8, -3, -1.3, 32, 3, 1], [16, -3, 1.12, 27, 2, 2]],
    [[6, -5, 1.45, 33, 3, 1], [-16, -3, -0.9, 25, 2, 2]],
    [[-6, -4, -1.5, 34, 3, 2], [20, -1, 0.9, 24, 2, 1]],
    [[4, -4, 1.28, 31, 3, 2], [-18, -2, -1.2, 26, 2, 1]],
  ][v];
  for (const [x, y, a, len, n, tone] of L) frond(c, x, y, a, len, n, 0.66, tone, r);
  if (v !== 2) flower(c, (r() - 0.5) * 26, -1 + (r() - 0.5) * 8, 5.6 + r() * 1.2, r() * TAU, 0.6, (r() - 0.5));
}
/** ช่อหน้าของแต่ละกิ่ง (ตำแหน่ง แบบ ขนาด จังหวะแกว่ง) — คิดครั้งเดียว */
const LIVE = TREES.map((T, ti) => T.boughs.map(([, , , , many], i) => {
  const n = Math.max(2, Math.round(many * 0.6));
  const r = rng(ti * 1000 + i * 37 + 5);
  return Array.from({ length: n }, (_, q) => { const u = n > 1 ? (q / (n - 1)) * 2 - 1 : 0; return { x: u * 48 + (r() - 0.5) * (14 - 9 * Math.abs(u)), y: -3 + u * u * 23 + r() * 6, v: Math.floor(r() * RACEMES.length), s: 0.76 + r() * 0.2, flip: r() < 0.5, ph: r() * TAU, w: 0.8 + r() * 0.5, z: Math.abs(u) + r() * 0.4 }; }).sort((a, b) => b.z - a.z);
}));

/** กล่องของต้น ti (จากกลางโคน) */
const TREE_BOX = [[-199, -303, 399, 313], [-97, -302, 211, 312], [-137, -305, 511, 315]];
/** ย่อทั้งต้นให้ยอดพุ่มพอดีใต้ขอบจอบน */
export const TZ = 0.96;
/** งานอบภาพทั้งหมดของต้น ti แยกเป็นชิ้น (ทยอยทำทีละเฟรมก่อนน้องเดินมาถึง) · K = จุดจอต่อหน่วยโลก */
export function treeParts(ti, K) {
  const k = Math.min(3.2, K * TZ);
  return [
    ...RACEMES.flatMap((_, i) => [0, 1, 2].map((m) => () => racemeImg(k, i, m))),
    ...Array.from({ length: NB }, (_, v) => [() => backImg(v, k), () => frontImg(v, k)]).flat(),
    () => trunkImg(ti, k),
  ];
}
const backImg = (v, k) => bake('pk:bb' + v, BBOX[v], k, (c) => boughBack(c, k, v));
const frontImg = (v, k) => bake('pk:bf' + v, FBOX[v], k, (c) => boughFront(c, v));
/** ชั้นหลังสุด: ดอกกับใบในเงา แล้วทับด้วยลำต้น */
const trunkImg = (ti, k) => bake('pk:trunk' + ti, TREE_BOX[ti], k, (c) => {
  const T = TREES[ti], r = rng(ti * 17 + 3), all = limbsOf(T);
  links(c, all, T.rear, 1);
  for (const [x, y, s, v] of T.rear) {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (const [fx, a, len] of [[-18, -1.35, 38], [18, 1.35, 38], [v % 2 ? -6 : 6, v % 2 ? -0.5 : 0.5, 32]]) frond(c, fx, 2, a, len, 3, 0.66, 0, r);
    spray(c, 1, r);
    hang(c, k, r, 2, -3, 2, 0.84, 56, 22);
    c.restore();
  }
  links(c, all, T.boughs, 0);
  trunk(c, T, ti, all);
});
/** วาดต้น ti · c อยู่ที่กลางโคนต้นแล้ว · wx = พิกัดโลกของโคน (ใช้คิดลม)
 *  part: 'back' = ลำต้น + ดอกในเงา · 'front' = กิ่งหน้า + ช่อที่แกว่ง (เชือกชิงช้ากับเก้าอี้ไข่สอดอยู่ระหว่างสองชั้น) · ไม่ใส่ = ทั้งต้น */
export function drawTree(c, ti, wx, t, part, K = 0) {
  c.save(); c.scale(TZ, TZ);
  const T = TREES[ti], k = K || scaleOf(c);   // K = ใช้ภาพชุดที่อบไว้ที่สเกลนี้ (แผนที่ย่อ)
  if (part !== 'front') put(c, trunkImg(ti, k));
  if (part !== 'back') T.boughs.forEach(([x, y, s, v], i) => {
    const w = wind(wx + x, t), m = i % 2 ? -1 : 1;
    c.save(); c.translate(x + w * 1.8, y); c.rotate(w * 0.016); c.scale(s, s);
    c.save(); c.scale(m, 1); put(c, backImg(v, k)); c.restore();
    for (const q of LIVE[ti][i]) {
      const a = -(wind(wx + x + q.x * 1.4, t - 5) * 0.13 * q.w + Math.sin(t * 0.034 * q.w + q.ph) * 0.026);
      c.save(); c.translate(q.x, q.y); c.transform(1, 0, -Math.tan(a) * 0.35, 1, 0, 0); c.rotate(a); c.scale(q.flip ? -q.s : q.s, q.s); put(c, racemeImg(k, q.v)); c.restore();
    }
    c.save(); c.scale(m, 1); put(c, frontImg(v, k)); c.restore();
    c.restore();
  });
  c.restore();
}

// ── พุ่มใบเล็กตรงจุดผูกโคม (ปิดปลายเชือก) ───────────────────────────────
const tuftImg = (v, k) => bake('pk:tuft' + v, [-27, -20, 54, 48], k, (c) => {
  const r = rng(v * 41 + 13);
  frond(c, -1, 1, -1.5, 22, 2, 0.54, 0, r); frond(c, 1, 1, 1.46, 22, 2, 0.54, 0, r); frond(c, 0, 0, v ? 0.5 : -0.46, 17, 2, 0.52, 1, r);
  flower(c, v ? 3.4 : -3.2, -1.4, 5, r() * TAU, 0.6, v ? 0.2 : -0.2); if (v) flower(c, -5, 1.6, 4.2, r() * TAU, 0.1, -0.4);
});
export function drawTuft(c, x, y, v, t) {
  const w = wind(x, t - 3), k = scaleOf(c);
  c.save(); c.translate(x, y); c.rotate(w * 0.05); put(c, tuftImg(v % 2, k)); c.restore();
}
export const tuftParts = (K) => [0, 1].map((v) => () => tuftImg(v, Math.min(3.2, K)));

// ── กลีบร่วง ──────────────────────────────────────────────────────
// หลุดจากพุ่มทีละกลีบ (ลมแรง = ร่วงมากขึ้น) ร่อนส่ายซ้ายขวาแบบใบไม้ พลิกตัว ถูกลมพัดเฉียง แล้วพักบนหญ้าก่อนจางหาย
const petalImg = (v, k) => bake('pk:petal' + v, [-5, -8, 10, 10], k, (c) => {
  c.save(); c.scale(0.52, 0.52);
  const q = TONE[v], p = P(c, PETAL, G(c, 0, 0, 0, -13, q[1], q[2], q[3])); c.save(); c.clip(p);
  P(c, 'M0 -2 Q-.6 -6 -1.6 -9.4 M.4 -2 Q1.4 -6 2.4 -9', null, 'rgba(236,164,22,.5)', 0.8); P(c, 'M-8 -13 L-2.6 -13 Q-5.6 -7 -3 0 L-8 0Z', 'rgba(232,160,20,.26)'); c.restore(); c.restore();
});
const fallers = []; let pT = null, owe = 0;
const crown = (GROUND, wx, ti) => {   // สุ่มจุดหลุดใต้พุ่มของต้น ti
  const b = TREES[ti].boughs[Math.floor(Math.random() * TREES[ti].boughs.length)];
  return [wx + (b[0] + (Math.random() - 0.5) * 118) * TZ, GROUND - 6 + (b[1] + 26 + Math.random() * 46) * TZ];
};
/** เดินกลีบทั้งหมดไป d เฟรม · trees = พิกัดโคนต้น · land(x) = สุ่มระดับพื้นที่กลีบไปนอน (null = ไม่มีหญ้า) */
function stepPetals(d, t, trees, GROUND, land, x0, x1) {
  const seen = trees.map((q, i) => [q.x, i]).filter(([x]) => x > x0 - 330 && x < x1 + 330);
  for (const [x, i] of seen) owe += d * (0.024 + Math.max(0, wind(x, t)) * 0.075) * 0.5 * (TREES[i].boughs.length / 12);
  if (!seen.length) owe = 0;
  while (owe >= 1) {
    owe--; if (fallers.length > 90) continue;
    const [x, i] = seen[Math.floor(Math.random() * seen.length)], [px, py] = crown(GROUND, x, i);
    fallers.push({ x: px, y: py, vx: 0, ph: Math.random() * TAU, sp: 0.045 + Math.random() * 0.03, v: 0.42 + Math.random() * 0.26, a: 0.5 + Math.random() * 0.6, spin: (Math.random() - 0.5) * 0.03, r: Math.random() * TAU, fl: Math.random() * TAU, fs: 0.03 + Math.random() * 0.05, k: 0.78 + Math.random() * 0.42, tone: Math.floor(Math.random() * 3), age: 0, rest: 0, land: null, front: Math.random() < 0.34 });
  }
  for (let n = fallers.length - 1; n >= 0; n--) {
    const p = fallers[n]; p.age += d;
    if (p.rest) { p.rest += d; if (p.rest > 420) fallers.splice(n, 1); continue; }
    p.ph += p.sp * d; p.vx += (wind(p.x, t) * 1.05 + 0.05 - p.vx) * 0.045 * d;
    p.x += (p.vx + Math.cos(p.ph) * p.a) * d; p.y += p.v * (1 - 0.46 * Math.cos(p.ph * 2)) * d * Math.min(1, 0.3 + p.age / 40);
    p.r += (p.spin + Math.cos(p.ph) * 0.012) * d; p.fl += p.fs * d;
    if (p.land === null) p.land = land(p.x, p.front) ?? GROUND + (p.front ? 14 : -12);
    if (p.y >= p.land) { p.y = p.land; p.rest = 1; p.flat = 0.34 + 0.2 * Math.abs(Math.cos(p.fl)); if (land(p.x, p.front) === null) p.rest = 330; }
  }
}
/** layer 'back' = หลังตัวน้อง · 'front' = หน้าตัวน้อง (เรียก back ก่อนเสมอ เพราะเป็นตัวเดินเวลา) */
export function drawPetals(c, camX, vw, t, layer, trees, GROUND, land) {
  if (layer === 'back') {
    const x0 = camX - 60, x1 = camX + vw + 60;
    if (pT === null || t < pT || t - pT > 240) { fallers.length = 0; for (let q = 520; q > 0; q -= 4) stepPetals(4, t - q, trees, GROUND, land, x0, x1); }   // เพิ่งมาถึง: มีกลีบร่วงอยู่ก่อนแล้ว
    else stepPetals(Math.min(6, t - pT), t, trees, GROUND, land, x0, x1);
    pT = t;
  }
  const k = scaleOf(c);
  for (const p of fallers) {
    if (p.front !== (layer === 'front') || p.x < camX - 8 || p.x > camX + vw + 8) continue;
    c.save(); c.globalAlpha *= Math.min(1, p.age / 16) * (p.rest ? clamp((420 - p.rest) / 90, 0, 1) : 1);
    c.translate(p.x, p.y); if (p.rest) c.scale(1, p.flat); c.rotate(p.r); const f = p.rest ? 1 : Math.cos(p.fl);
    c.scale(p.k, p.k * (Math.abs(f) < 0.18 ? 0.18 * (f < 0 ? -1 : 1) : f)); c.translate(0, 3); put(c, petalImg(p.tone, k)); c.restore();
  }
}
export const petalParts = (K) => [0, 1, 2].map((v) => () => petalImg(v, Math.min(3.2, K)));
