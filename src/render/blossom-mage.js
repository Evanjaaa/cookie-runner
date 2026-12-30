/**
 * เจ้าปลีกล้วยจอมเจ้าเล่ห์ ลูกสมุนป่วนของด่าน 2 — ภาพผู้ใช้ purple-banana-blossom-v01.svg (30 ธ.ค. 2026) 6 ท่า
 *   peek แอบมองจากพุ่มไม้ · run วิ่งหนี · cast ร่ายเวท · laugh หัวเราะเยาะ · tied โดนเถาวัลย์พัน · panic ตกใจวิ่งหนี
 * แยกหัว คอใบ ตัว แขน ขา ปาก เถา เป็นชิ้น แล้วขยับสดทุกเฟรม · (x, y) = เท้ากลางตัว · ในไฟล์หันขวา dir = -1 กลับด้าน
 * look = [x, y] ทิศที่ตามอง (บนจอ ยาวไม่เกิน 1) ตาดำเลื่อนตาม · ไม่ส่ง = ตาตามไฟล์
 */
import text from './fish-art/purple-banana-blossom-v01.svg?raw';
import { bakePart, openSvg, pivot, put } from './svg-parts.js';

const ART = {}, K = 0.212, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k);
const HEAD = ['hood', 'face', 'fold'], ARM = { armR: ['hand_right'], armL: ['hand_left'] }, FEET = { footL: ['foot_left'], footR: ['foot_right'] }, CORE = { body: ['body'], collar: ['collar'], head: HEAD, eyes: null, mouth: ['mouth'] };
// at = [กลางตัว x, เท้า y] · neck = จุดหมุนหัว · parts เรียงหลังไปหน้า (null = ตา วาดสด)
const POSE = {
  peek: { id: 'peek', at: [332, 417], neck: [340, 318], box: [128, 12, 410, 416], parts: { ...CORE, bushL: ['bush_left'], bushR: ['bush_right'], ...ARM } },
  run: { id: 'run', at: [895, 426], neck: [925, 306], box: [700, 6, 344, 428], parts: { ...FEET, armR: ['hand_right'], ...CORE, armL: ['hand_left'] } },
  cast: { id: 'cast_magic', at: [1477, 425], neck: [1476, 312], box: [1222, 8, 412, 426], parts: { ...FEET, armR: ['hand_right', 'fingers'], armL: ['hand_left'], ...CORE, orb: ['glow', 'orb'], sparkA: ['spark_top'], sparkB: ['spark_bottom'] } },
  laugh: { id: 'taunt', at: [335, 867], neck: [335, 722], box: [158, 448, 312, 426], parts: { ...FEET, ...CORE, ...ARM } },
  tied: { id: 'vine_trapped', at: [866, 867], neck: [880, 738], box: [660, 442, 418, 434], parts: { leaves: ['vine_leaves'], vineB: ['vines_back'], ...FEET, ...CORE, vineF: ['vines_front'], ...ARM } },
  panic: { id: 'panic_run', at: [1438, 865], neck: [1462, 738], box: [1274, 446, 332, 426], parts: { ...FEET, armR: ['hand_right'], ...CORE, armL: ['hand_left', 'fingers'] } },
};
const ORB_S = 1.5, ORB = [1279, 372], SHOULDER = [1392, 322];          // ลูกไฟเวทกับไหล่ข้างที่ร่าย ในพิกัดไฟล์

let loading = null;
export const blossomReady = () => Object.keys(POSE).every((n) => ART[n]);
/** เตรียมภาพครั้งเดียว (เรียกซ้ำได้) */
export const loadBlossom = () => (loading ??= bakeAll().catch((e) => { loading = null; throw e; }));
async function bakeAll() {
  await Promise.all(Object.entries(POSE).map(async ([n, p]) => {
    const svg = openSvg(text, p.id), a = {}, el = (id) => svg.querySelector(`#${p.id}_${id}`);
    await Promise.all(Object.entries(p.parts).map(async ([q, ids]) => { if (ids) a[q] = await bakePart(svg, { show: ids.map((v) => `${p.id}_${v}`), box: p.box, k: 0.72, trim: true }); }));
    a.look = ['left', 'right'].map((s) => {
      const iris = el(`eye_${s}_iris`); if (!iris) return null;
      const v = (e, k) => +e.getAttribute(k), white = el(`eye_${s}_white`), lid = el(`eye_${s}_lid`), clip = el(`eye_${s}_lid_clip`);
      const oval = (e) => [v(e, 'cx'), v(e, 'cy'), v(e, 'rx'), v(e, 'ry')];
      return { iris: oval(iris), white: white && oval(white), ring: !!white?.getAttribute('stroke'), lid: lid && new Path2D(lid.getAttribute('d')), clip: clip && new Path2D(clip.firstElementChild.getAttribute('d')) };
    });
    if (!a.look[0]) a.shut = await bakePart(svg, { show: ['eye_left', 'eye_right'].map((v) => `${p.id}_${v}`), box: p.box, k: 0.72 });
    ART[n] = a;          // ครบทุกชิ้นแล้วค่อยให้วาด
  }));
}

const INK = '#591c04', egg = (c, [x, y, rx, ry]) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); };
/** ตา: เปลือกตาอยู่ที่เดิม ตาดำเลื่อนไปทางน้อง */
function drawEyes(c, a, look) {
  if (a.shut) return put(c, a.shut);
  for (const e of a.look) {
    const [ix, iy, irx, iry] = e.iris, w = e.white; let x = ix, y = iy;
    if (look && e.ring) { x = w[0] + look[0] * (w[2] - irx - 1); y = w[1] + look[1] * (w[3] - iry - 1); }
    else if (look && w) { x = w[0] + look[0] * 9; y = iy + look[1] * 3; }
    else if (look) { x = ix + (look[0] + 1) * 5; y = iy + look[1] * 3; }          // ในไฟล์มองซ้ายอยู่แล้ว
    c.save(); if (e.clip) c.clip(e.clip);
    if (w) { egg(c, w); c.fillStyle = '#fffefe'; c.fill(); if (e.ring) { c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); } }
    if (e.ring) { c.save(); egg(c, w); c.clip(); }
    egg(c, [x, y, irx, iry]); c.fillStyle = INK; c.fill();
    if (e.ring) c.restore(); c.restore();
    if (e.lid) { c.strokeStyle = INK; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round'; c.stroke(e.lid); }
  }
}

/** ลูกไฟเวทจากเท้ากลางตัว (หน่วยเกม) ตอนแขนหมุน rot */
export const orbAt = (rot = 0, s = 1) => { const [px, py] = SHOULDER, x = ORB[0] - px, y = ORB[1] - py, p = POSE.cast.at; return [(px + x * cos(rot) - y * sin(rot) - p[0]) * K * s, (py + x * sin(rot) + y * cos(rot) - p[1]) * K * s]; };
/** แขนตอนร่าย: ง้างขึ้นตามพลังที่ชาร์จ (wind 0..1) แล้วสะบัดลง (fling 0..1) */
export const castArm = (wind, fling) => (fling > 0 ? 1.15 * (1 - ease(clamp(fling * 1.6))) - 0.32 * sin(clamp(fling) * Math.PI) : 1.15 * ease(clamp(wind)));

/** โยกทั้งตัวรอบเท้า */
const lean = (c, p, r, sx = 1, sy = 1) => { c.translate(...p.at); c.rotate(r); c.scale(sx, sy); c.translate(-p.at[0], -p.at[1]); };
/** หัวทั้งก้อน (กลีบ หน้า ตา ปาก) หมุนรอบคอ ปากขยับต่างหาก */
const head = (c, p, q, r, o = {}) => { const [x, y] = q.neck; c.save(); c.translate(x, y + (o.dy || 0)); c.rotate(r); c.scale(1 - ((o.sy || 1) - 1) * 0.5, o.sy || 1); c.translate(-x, -y); p('head'); p('eyes'); p('mouth', ...(o.mouth || [0, 0, {}])); c.restore(); };
/** วงวิ่ง ใช้ทั้งท่าหนีเยาะ ๆ กับท่าตกใจ: hip = [ซ้าย, ขวา] · arm = [ไหล่ซ้าย, ไหล่ขวา] · cape = โคนผ้าคลุมใบ */
function stride(c, p, q, t, { speed, hipL, hipR, armL, armR, cape, swing, flail = 0, mouth }) {
  const u = t * speed, s = sin(u), b = Math.abs(cos(u)); c.translate(0, -b * 13); lean(c, q, flail ? sin(u * 0.5) * 0.02 : 0.015);
  p('footL', ...hipL, { rot: -0.55 * (1 - s) }); p('footR', ...hipR, { rot: 0.55 * (1 + s) - 0.1 });
  p('armR', ...armR, flail ? { rot: sin(t * 0.7) * flail * 0.7 + 0.06 } : { rot: s * swing });
  p('body', q.at[0], q.at[1] - 60, { sx: 1 + (0.5 - b) * 0.03, sy: 1 - (0.5 - b) * 0.04 }); p('collar', ...cape, { rot: sin(u * 2 - 0.9) * 0.05 });
  head(c, p, q, sin(u * 2 - 1.1) * 0.02 + (flail ? sin(t * 0.33) * 0.03 : s * 0.012), { sy: 1 + sin(u * 2 - 0.8) * 0.014, mouth });
  p('armL', ...armL, flail ? { rot: sin(t * 0.7 + 1.9) * flail } : { rot: -s * swing });
}
/** พุ่มใหญ่ข้างหลังพุ่มเล็กในไฟล์ (วาดเพิ่มให้สูงพอซ่อนทั้งตัว) สีและเส้นชุดเดียวกับไฟล์ */
const BUSH = new Path2D('M72 418 C 22 402 34 326 96 324 C 78 258 146 218 196 246 C 204 180 288 154 336 192 C 388 152 468 180 474 246 C 526 224 592 262 570 324 C 632 328 642 402 594 418Z');
const LOW = new Path2D('M20 418 V 372 Q 62 402 108 380 Q 122 344 160 372 Q 206 402 250 366 Q 290 328 326 366 Q 372 402 420 364 Q 462 340 494 374 Q 540 404 584 370 Q 620 366 650 384 V 418Z');
const TUFT = new Path2D('M100 326 Q 96 262 152 254 Q 188 254 198 276 Q 166 276 160 306 Q 126 300 100 326Z M206 250 Q 212 192 276 186 Q 318 184 332 212 Q 292 206 276 238 Q 236 228 206 250Z M352 208 Q 392 172 442 194 Q 470 212 468 246 Q 440 222 412 236 Q 388 206 352 208Z M482 258 Q 540 238 560 284 Q 566 304 560 324 Q 540 292 514 298 Q 508 268 482 258Z');
const SPRIG = new Path2D('M0 6 C -30 -10 -32 -52 0 -84 C 30 -52 30 -10 0 6Z'), RIB = new Path2D('M0 4 C 3 -20 2 -44 0 -66');
function bigBush(c, w) {
  c.save(); c.translate(332, 418); c.rotate(w * 0.5); c.scale(1 + Math.abs(w) * 0.4, 1 - Math.abs(w) * 0.7); c.translate(-332, -418); c.strokeStyle = INK; c.lineCap = c.lineJoin = 'round';
  for (const [x, y, r, k] of [[110, 280, -0.95, 0.9], [196, 238, -0.5, 1], [330, 196, 0.12, 0.95], [462, 220, 0.62, 1], [566, 290, 1.05, 0.9]]) {
    c.save(); c.translate(x, y); c.rotate(r + w * 3); c.scale(k, k); c.fillStyle = '#78AF01'; c.fill(SPRIG); c.lineWidth = 6.5; c.stroke(SPRIG); c.strokeStyle = '#4C7700'; c.lineWidth = 4; c.stroke(RIB); c.restore();
  }
  const g = c.createLinearGradient(0, 170, 0, 418); g.addColorStop(0, '#83B404'); g.addColorStop(1, '#5A8B01'); c.fillStyle = g; c.fill(BUSH);
  c.save(); c.clip(BUSH); c.fillStyle = '#4C7A00'; c.fill(LOW); c.fillStyle = '#9DCB12'; c.fill(TUFT); c.restore();
  c.lineWidth = 7; c.stroke(BUSH); c.restore();
}
const DRAW = {
  /** แอบมอง: rise 0..1 โผล่ขึ้นหลังพุ่ม มือเกาะขอบพุ่ม · rustle = พุ่มไหว */
  peek(c, p, q, t, o) {
    const r = ease(clamp(o.rise ?? 1)), dy = (1 - r) * 330, s = sin(t * 0.09), w = sin(t * 0.8) * (o.rustle || 0) * 0.05; bigBush(c, w);
    c.save(); c.beginPath(); c.rect(60, -80, 560, 496); c.clip(); c.translate(s * 7, dy);
    p('body'); p('collar'); head(c, p, q, s * 0.05, { sy: 1 + sin(t * 0.13) * 0.012 }); c.restore();
    p('bushL', 230, 416, { rot: w, sy: 1 + Math.abs(w) }); p('bushR', 434, 416, { rot: -w, sy: 1 + Math.abs(w) });
    if (r > 0.45) { const z = clamp((r - 0.45) / 0.4), tap = Math.max(0, sin(t * 0.2)) * 0.12; p('armL', 254, 376, { sx: z, sy: z, rot: -tap }); p('armR', 427, 358, { sx: z, sy: z, rot: tap }); }
  },
  bush(c, p, q, t, o) { const w = sin(t * 0.8) * (o.rustle || 0) * 0.07; bigBush(c, w); p('bushL', 230, 416, { rot: w, sy: 1 + Math.abs(w) * 1.4 }); p('bushR', 434, 416, { rot: -w, sy: 1 + Math.abs(w) * 1.4 }); },
  run(c, p, q, t) { stride(c, p, q, t, { speed: 0.34, hipL: [842, 362], hipR: [930, 376], armL: [842, 322], armR: [972, 318], cape: [862, 306], swing: 0.3, mouth: [945, 262, { sy: 1 + sin(t * 0.3) * 0.08 }] }); },
  panic(c, p, q, t) { stride(c, p, q, t, { speed: 0.52, hipL: [1384, 800], hipR: [1492, 806], armL: [1412, 752], armR: [1512, 748], cape: [1392, 738], swing: 0, flail: 0.34, mouth: [1494, 698, { sy: 1 + sin(t * 0.9) * 0.14 }] }); },
  /** ร่ายเวท: ลอยตัวเบา ๆ แขนง้างขึ้น ลูกไฟโตขึ้นที่มือ แล้วสะบัดลง */
  cast(c, p, q, t, o) {
    const w = clamp(o.wind || 0), f = o.fling || 0, rot = castArm(w, f), s = sin(t * 0.2), k = sin(clamp(f * 1.4) * Math.PI);
    lean(c, q, 0.07 * w * (f ? 0 : 1) - 0.13 * k, 1, 1 + 0.03 * w - 0.05 * k);
    p('footL', 1410, 395, { rot: 0.24 + s * 0.12, dy: -4 }); p('footR', 1540, 395, { rot: -0.24 - s * 0.12, dy: -4 });
    p('armR', 1566, 296, { rot: -0.18 * w + 0.4 * k + s * 0.05 }); p('armL', ...SHOULDER, { rot });
    p('body'); p('collar', 1476, 306, { rot: s * 0.03 - k * 0.05, sy: 1 + w * 0.05 }); head(c, p, q, 0.05 * w - 0.12 * k + s * 0.015);
    if (!f && w > 0.04) { const z = ease(w) * ORB_S * (1 + sin(t * 0.5) * 0.06), [x, y] = ORB, [sx, sy] = SHOULDER; c.save(); c.translate(sx, sy); c.rotate(rot); c.translate(x - sx, y - sy); c.scale(z, z); c.translate(-x, -y); p('orb'); p('sparkA', 1247, 322, { rot: t * 0.05, sx: 0.8 + s * 0.4, sy: 0.8 + s * 0.4 }); p('sparkB', 1321, 405, { rot: -t * 0.05, sx: 0.8 - s * 0.4, sy: 0.8 - s * 0.4 }); c.restore(); }
  },
  /** หัวเราะ: ตัวสั่นเป็นจังหวะ มือป้องปาก */
  laugh(c, p, q, t) {
    const u = t * 0.42, b = Math.abs(sin(u)), s = sin(t * 0.1); p('footL', 288, 850, { rot: s * 0.04 }); p('footR', 386, 850, { rot: s * 0.04 });
    lean(c, q, s * 0.05, 1 + b * 0.018, 1 - b * 0.035);
    p('body'); p('collar', 335, 722, { rot: s * 0.03, sy: 1 + b * 0.04 }); head(c, p, q, -0.05 + b * 0.075, { dy: b * 5, mouth: [347, 660, { sy: 1 + b * 0.16 }] });
    p('armL', 282, 762, { rot: b * 0.05 }); p('armR', 424, 728, { rot: b * 0.08, dy: b * 4 });
  },
  /** โดนเถาพัน: wrap 0..1 เถางอกมารัด แล้วดิ้นขลุกขลัก */
  tied(c, p, q, t, o) {
    const w = o.wrap ?? 1, s = sin(t * 0.5), z = sin(t * 0.86), g = (a, b) => ease(clamp((w - a) / (b - a)));
    p('footL', 822, 850, { rot: Math.max(0, z) * 0.22 }); p('footR', 916, 850, { rot: -Math.max(0, -z) * 0.22 });
    lean(c, q, s * 0.075 * w, 1 + z * 0.014 - 0.03 * w, 1 - z * 0.02);
    const v = g(0.05, 0.5); if (v > 0) { p('leaves', 780, 700, { sx: v, sy: v, rot: s * 0.03 }); p('vineB', 780, 700, { sx: v, sy: v, rot: s * 0.03 }); }
    p('body'); p('collar', 880, 738, { rot: s * 0.03 }); head(c, p, q, -s * 0.07, { sy: 1 + z * 0.014, mouth: [905, 696, { sy: 1 + z * 0.14 }] });
    const f = g(0.35, 1); if (f > 0) { c.save(); c.beginPath(); c.rect(660, 640, 418 * f, 240); c.clip(); p('vineF', 876, 790, { sx: 1 + z * 0.008 }); c.restore(); }
    p('armL', 838, 762, { rot: sin(t * 0.7) * 0.16 }); p('armR', 952, 758, { rot: sin(t * 0.7 + 1.7) * 0.16 });
  },
};
/** s = ขนาด (1 = สูงราว 88 หน่วยเกม) · pose 'bush' = พุ่มเปล่า · still = ท่านิ่งตามไฟล์ */
export function drawBlossom(c, x, y, { pose = 'run', t = 0, s = 1, dir = 1, rot = 0, look = null, still = false, ...o } = {}) {
  const base = pose === 'bush' ? 'peek' : pose, p = POSE[base], a = ART[base], k = K * s; if (!a) return;
  c.save(); c.translate(x, y); if (rot) { c.translate(0, -42 * s); c.rotate(rot); c.translate(0, 42 * s); } c.scale(k * dir, k); c.translate(-p.at[0], -p.at[1]);
  const part = (n, px, py, q) => (n === 'eyes' ? drawEyes(c, a, look && [look[0] * dir, look[1]]) : q ? pivot(c, a[n], px, py, q) : put(c, a[n]));
  if (still) for (const n in p.parts) part(n); else DRAW[pose](c, part, p, t, o);
  c.restore();
}
/** ลูกไฟเวทลอยเดี่ยว ๆ (จุดกลาง x, y) */
export function drawOrb(c, x, y, t, s = 1) {
  const a = ART.cast; if (!a) return; const k = K * s * ORB_S; c.save(); c.translate(x, y); c.scale(k, k); c.translate(-ORB[0], -ORB[1]); const u = sin(t * 0.3) * 0.3;
  put(c, a.orb); pivot(c, a.sparkA, 1247, 322, { rot: t * 0.09, sx: 1 + u, sy: 1 + u }); pivot(c, a.sparkB, 1321, 405, { rot: -t * 0.09, sx: 1 - u, sy: 1 - u }); c.restore();
}
