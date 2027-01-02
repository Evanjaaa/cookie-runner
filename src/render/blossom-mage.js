/**
 * เจ้าปลีกล้วยจอมเจ้าเล่ห์ ลูกสมุนป่วนของด่าน 2 — ภาพผู้ใช้ purple-banana-blossom-v01.svg (30 ธ.ค. 2026)
 *   peek แอบมองจากพุ่มไม้ (พุ่ม = mage-bush.js) · tied โดนเถาวัลย์พัน · (cast ใช้แค่ลูกไฟเวท) · panic ตกใจวิ่งหนี = blossom-panic-v01.svg
 *   run วิ่ง · cast ร่ายเวท · laugh หัวเราะเยาะ = ภาพชุด 8 เฟรม blossom-act.js (ส่ง u = เวลาในท่า)
 * แยกหัว คอใบ ตัว แขน ขา ปาก เถา เป็นชิ้น แล้วขยับสดทุกเฟรม · (x, y) = เท้ากลางตัว · ในไฟล์หันขวา dir = -1 กลับด้าน
 * look = [x, y] ทิศที่ตามอง (บนจอ ยาวไม่เกิน 1) ตาดำเลื่อนตาม · ไม่ส่ง = ตาตามไฟล์
 * mood = เลขประจำตัว → เปิดสีหน้ามีชีวิต (face-life.js) · v = เวลาในท่านี้ · past = { v, mood } ของท่าก่อน (คลายหน้าก่อนร่ายเวท) · ไม่ส่ง mood = หน้านิ่งเหมือนเดิม
 */
import text from './fish-art/purple-banana-blossom-v01.svg?raw';
import fright from './fish-art/blossom-panic-v01.svg?raw';
import { boxOf, eyeLife, faceAt, mouthLife, pinEyes } from './face-life.js';
import { bakePart, openSoft, pivot, put } from './svg-parts.js';
import { drawBush, loadBush } from './mage-bush.js';
import { ACT_K, actReady, drawAct, loadAct } from './blossom-act.js';

const ART = {}, K = 0.212, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k);
const HEAD = ['hood', 'face', 'fold'], ARM = { armR: ['hand_right'], armL: ['hand_left'] }, FEET = { footL: ['foot_left'], footR: ['foot_right'] }, CORE = { body: ['body'], collar: ['collar'], head: HEAD, eyes: null, mouth: ['mouth'] };
// at = [กลางตัว x, เท้า y] · neck = จุดหมุนหัว · parts เรียงหลังไปหน้า (null = ตา วาดสด)
const POSE = {
  peek: { id: 'peek', at: [332, 417], neck: [340, 318], box: [128, 12, 410, 416], parts: { ...CORE, ...ARM } },
  cast: { id: 'cast_magic', at: [1477, 425], neck: [1476, 312], box: [1222, 8, 412, 426], parts: { orb: ['glow', 'orb'], sparkA: ['spark_top'], sparkB: ['spark_bottom'] } },
  tied: { id: 'vine_trapped', at: [866, 867], neck: [880, 738], box: [660, 442, 418, 434], parts: { leaves: ['vine_leaves'], vineB: ['vines_back'], ...FEET, ...CORE, vineF: ['vines_front'], ...ARM } },
  panic: { text: fright, id: 'panic_run', k: 0.22, at: [236, 426], neck: [262, 298], box: [58, 6, 336, 432], white: ['eye_l', 'eye_r'], parts: { footL: ['foot_l'], footR: ['foot_r'], body: ['body'], armR: ['arm_r'], leafL: ['leaf_l'], leafR: ['leaf_r'], head: ['petal_back', 'petal_side', 'face', 'cheek_l', 'cheek_r'], eyeL: ['eye_l'], eyeR: ['eye_r'], brow: ['brow_l', 'brow_r'], pupilL: ['pupil_l'], pupilR: ['pupil_r'], mouth: ['mouth', 'tongue'], ribbon: ['petal_front', 'gloss'], handR: ['hand_r'], handL: ['hand_l'] } },
};
const HOLD = [-14, -26, 14, -18];          // มือสองข้างเลื่อนจากในไฟล์ขึ้นมาเกาะขอบกอใบหน้า (x, y ซ้าย · x, y ขวา)
// สีหน้า: ชุดหน้าของแต่ละท่า · ปาก [มุม, เลื่อน x, y จากกลางปากเดิม, ครึ่งกว้าง]
const MOOD = { run: 'brag', peek: 'lurk', tied: 'fear', panic: 'fear' }, SKIN = { line: '#591c04', lw: 4.6, dark: '#a5331b', tongue: '#ff7787' };
const LIP = { peek: [-0.2, 0, 2, 21], tied: [0, 0, 0, 14], panic: [0, 0, 0, 22] };
const PIN = { peek: { sly: 0.12, thick: 1.2, dy: 0.1 }, tied: { thick: 1.15 }, panic: { thick: 1.15, tilt: 0.6 } };          // ตาหลับอยู่ตรงตาเดิมของแต่ละท่า (ดู pinEyes)
const ORB_S = 1.5, ORB = [1279, 372];          // ลูกไฟเวทในพิกัดไฟล์

let loading = null;
export const blossomReady = () => Object.keys(POSE).every((n) => ART[n]) && actReady();
/** เตรียมภาพครั้งเดียว (เรียกซ้ำได้) */
export const loadBlossom = () => (loading ??= bakeAll().catch((e) => { loading = null; throw e; }));
async function bakeAll() {
  const act = loadAct(); loadBush();
  await Promise.all(Object.entries(POSE).map(async ([n, p]) => {
    const svg = await openSoft(p.text || text, p.id), a = {}, el = (id) => svg.querySelector(`#${p.id}_${id}`);
    await Promise.all(Object.entries(p.parts).map(async ([q, ids]) => { if (ids) a[q] = await bakePart(svg, { show: ids.map((v) => `${p.id}_${v}`), box: p.box, k: 0.72, trim: true }); }));
    if (LIP[n]) { const m = a.mouth, [rot, dx, dy, w] = LIP[n]; a.lip = { x: m.x + m.w / 2 + dx, y: m.y + dy, w, rot, own: true }; }
    if (p.white) { a.white = p.white.map((v) => new Path2D(el(v).querySelector('path').getAttribute('d'))); a.box = pinEyes(p.white.map((v) => boxOf(el(v).querySelector('path'))), PIN[n]); }          // ขอบตาขาว ใช้ตัดตาดำที่เลื่อน
    else a.look = ['left', 'right'].map((s) => {
      const iris = el(`eye_${s}_iris`); if (!iris) return null;
      const v = (e, k) => +e.getAttribute(k), white = el(`eye_${s}_white`), lid = el(`eye_${s}_lid`), clip = el(`eye_${s}_lid_clip`);
      const oval = (e) => [v(e, 'cx'), v(e, 'cy'), v(e, 'rx'), v(e, 'ry')];
      const box = lid ? { ...boxOf(lid), h: 13, flat: true, rot: s === 'left' ? -0.127 : -0.197 } : white && boxOf(white); if (lid) box.y += 12;
      return { box, iris: oval(iris), white: white && oval(white), ring: !!white?.getAttribute('stroke'), lid: lid && new Path2D(lid.getAttribute('d')), clip: clip && new Path2D(clip.firstElementChild.getAttribute('d')) };
    });
    if (a.look?.every((e) => e?.box)) pinEyes(a.look.map((e) => e.box), PIN[n]);
    ART[n] = a;          // ครบทุกชิ้นแล้วค่อยให้วาด
  }));
  await act;
}

const INK = '#591c04', egg = (c, [x, y, rx, ry]) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); };
/** ตา: เปลือกตาอยู่ที่เดิม ตาดำเลื่อนไปทางน้อง */
function drawEyes(c, a, look, face) {
  a.look.forEach((e, i) => eyeLife(c, e.box, i, face, SKIN, () => {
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
  }));
}

/** โยกทั้งตัวรอบเท้า */
const lean = (c, p, r, sx = 1, sy = 1) => { c.translate(...p.at); c.rotate(r); c.scale(sx, sy); c.translate(-p.at[0], -p.at[1]); };
/** หัวทั้งก้อน (กลีบ หน้า ตา ปาก) หมุนรอบคอ ปากขยับต่างหาก */
const head = (c, p, q, r, o = {}) => { const [x, y] = q.neck; c.save(); c.translate(x, y + (o.dy || 0)); c.rotate(r); c.scale(1 - ((o.sy || 1) - 1) * 0.5, o.sy || 1); c.translate(-x, -y); p('head'); p('eyes'); p('mouth', ...(o.mouth || [0, 0, {}])); c.restore(); };
/** พุ่มไม้ (mage-bush.js) อยู่ที่จุดเดียวกับเท้าตัวละคร ในพิกัดไฟล์ */
const bush = (c, q, side, o) => { c.save(); c.translate(...q.at); c.scale(1 / K, 1 / K); drawBush(c, side, o); c.restore(); };
const DRAW = {
  /** แอบมอง: rise 0..1 โผล่ขึ้นกลางพุ่ม ใบแหวกออก มือเกาะกอหน้า · rustle = พุ่มไหว */
  peek(c, p, q, t, o) {
    const r = ease(clamp(o.rise ?? 1)), dy = (1 - r) * 440, s = sin(t * 0.09), wind = { t, rustle: o.rustle || 0, part: r }; bush(c, q, -1, wind);
    if (r > 0.02) { c.save(); c.beginPath(); c.rect(60, -80, 560, 496); c.clip(); c.translate(s * 7, dy); p('body'); p('collar'); head(c, p, q, s * 0.05, { sy: 1 + sin(t * 0.13) * 0.012 }); c.restore(); }
    bush(c, q, 1, wind);
    if (r > 0.45) { const z = clamp((r - 0.45) / 0.4), tap = Math.max(0, sin(t * 0.2)) * 0.12; p('armL', 254, 376, { sx: z, sy: z, rot: -tap, dx: HOLD[0], dy: HOLD[1] }); p('armR', 427, 358, { sx: z, sy: z, rot: tap, dx: HOLD[2], dy: HOLD[3] }); }
  },
  bush(c, p, q, t, o) { bush(c, q, 0, { t, rustle: o.rustle || 0 }); },
  /** ตกใจวิ่งหนี: ขาสับถี่ แขนปัดป่าย ใบปลิวไปข้างหลัง หัวส่าย ตาดำเหลียวมองน้องแล้วสั่น */
  panic(c, p, q, t, { look, white, box, face }) {
    const u = t * 0.52, s = sin(u), b = Math.abs(cos(u)), w = t * 0.7, h = sin(u * 2 - 1.1) * 0.025 + sin(t * 0.33) * 0.045; c.translate(0, -b * 13); lean(c, q, 0.05 + sin(u * 0.5) * 0.02);
    p('footL', 166, 366, { rot: -0.55 * (1 - s) }); p('footR', 284, 382, { rot: 0.55 * (1 + s) - 0.1 });
    p('body', q.at[0], q.at[1] - 60, { sx: 1 + (0.5 - b) * 0.03, sy: 1 - (0.5 - b) * 0.04 }); const arm = { rot: sin(w) * 0.26 + 0.04, dy: sin(w) * 3 }; p('armR', 300, 308, arm);
    p('leafL', 256, 302, { rot: sin(u * 2 - 0.9) * 0.09 + 0.03, sx: 1 + sin(u * 2) * 0.02 }); p('leafR', 272, 302, { rot: sin(u * 2 - 0.4) * 0.07 });
    const [x, y] = q.neck; c.save(); c.translate(x, y); c.rotate(h); c.scale(1, 1 + sin(u * 2 - 0.8) * 0.016); c.translate(-x, -y); p('head');
    [['pupilL', 240, 231, 256, 225], ['pupilR', 317, 225, 303, 236]].forEach(([n, ex, ey, px, py], i) => eyeLife(c, box[i], i, face, SKIN, () => { p(i ? 'eyeR' : 'eyeL'); c.save(); c.clip(white[i]); if (look) c.translate(ex + look[0] * 13 - px + sin(t * 1.3 + i) * 1.2, ey + look[1] * 9 - py + sin(t * 1.7 + i * 2) * 1.2); p(n); c.restore(); })); p('brow');
    p('mouth', 282, 252, { sy: 1 + sin(t * 0.9) * 0.16, sx: 1 - sin(t * 0.9) * 0.05 }); p('ribbon'); c.restore();
    p('handR', 300, 308, arm); p('handL', 246, 306, { rot: sin(w + 1.9) * 0.3, dy: sin(w + 1.9) * 5 });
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
export function drawBlossom(c, x, y, { pose = 'run', t = 0, s = 1, dir = 1, rot = 0, look = null, still = false, mood = null, v = 0, past = null, ...o } = {}) {
  const act = ['run', 'cast', 'laugh'].includes(pose), base = pose === 'bush' ? 'peek' : pose, p = POSE[base], a = ART[base], k = (act ? ACT_K : p.k || K) * s; if (!act && !a) return;
  const face = mood == null ? null : MOOD[pose] ? faceAt(MOOD[pose], v, mood) : past && v < 6 ? faceAt('brag', past.v + v, past.mood, 1 - v / 6) : null;
  c.save(); c.translate(x, y); if (rot) { c.translate(0, -42 * s); c.rotate(rot); c.translate(0, 42 * s); } c.scale(k * dir, k);
  if (act) { drawAct(c, pose, { t, look: look && [look[0] * dir, look[1]], face, ...o }); c.restore(); return; }
  if (face?.nod && pose !== 'peek') c.scale(1 + face.nod * 0.02, 1 - face.nod * 0.03); c.translate(-p.at[0], -p.at[1]);
  const part = (n, px, py, q) => (n === 'eyes' ? drawEyes(c, a, look && [look[0] * dir, look[1]], face) : n === 'mouth' && face ? mouthLife(c, a.lip, face, SKIN, () => (q ? pivot(c, a.mouth, px, py, q) : put(c, a.mouth))) : q ? pivot(c, a[n], px, py, q) : put(c, a[n]));
  if (still) for (const n in p.parts) part(n); else DRAW[pose](c, part, p, t, { ...o, white: a.white, box: a.box, face, look: look && [look[0] * dir, look[1]] });
  c.restore();
}
/** ลูกไฟเวทลอยเดี่ยว ๆ (จุดกลาง x, y) */
export function drawOrb(c, x, y, t, s = 1) {
  const a = ART.cast; if (!a) return; const k = K * s * ORB_S; c.save(); c.translate(x, y); c.scale(k, k); c.translate(-ORB[0], -ORB[1]); const u = sin(t * 0.3) * 0.3;
  put(c, a.orb); pivot(c, a.sparkA, 1247, 322, { rot: t * 0.09, sx: 1 + u, sy: 1 + u }); pivot(c, a.sparkB, 1321, 405, { rot: -t * 0.09, sx: 1 - u, sy: 1 - u }); c.restore();
}
