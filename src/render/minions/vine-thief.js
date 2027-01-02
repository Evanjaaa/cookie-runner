/**
 * เจ้ากล้วยจอมซนแห่งเถาวัลย์ (มินิเกมด่าน 2) — ภาพผู้ใช้ 7 ไฟล์ 31 ธ.ค. 2026 ใน ./vine-thief/ (ห้ามแก้ต้นฉบับ)
 *   stretch ยืดตัว (โผล่จากพุ่ม พุ่งขึ้น) · jump กระโดดกางเปลือก · hang ห้อยถือดาว · swing จังหวะโหน · smile ยิ้มชอบใจ · smirk ยิ้มเหลี่ยม · drop ตกใจทำดาวหลุดมือ
 * วาดสดจากเส้นในไฟล์ (live-svg.js): ปลายเปลือกโค้งตามแรงเหวี่ยง หน้าเปลี่ยนบนตัวเดียวกันได้ เพราะ hang/smile/smirk เป็นตัวเดียวกันต่างแค่หน้า
 * ไม่วาดจากไฟล์: ดาวม่วง (ตัวอย่าง → ใช้ดาวแห่งความหวังของเกม) กับเถาสั้น ๆ (เถาเส้นยาวอยู่ ../thief-vine.js)
 */
import stretch from './vine-thief/banana-stretch-v01.svg?raw';
import jump from './vine-thief/banana-jump-v01.svg?raw';
import hang from './vine-thief/banana-vine-star-v01.svg?raw';
import swing from './vine-thief/banana-vine-star-swing-v01.svg?raw';
import smile from './vine-thief/banana-vine-star-smile-v01.svg?raw';
import smirk from './vine-thief/banana-vine-star-smirk-v01.svg?raw';
import drop from './vine-thief/banana-star-drop-v01.svg?raw';
import { turn as queue } from '../soft-load.js';
import { eyeLife } from '../face-life.js';
import { bend, far, paint, readSvg, swirl, trace } from '../live-svg.js';

/** หน่วยไฟล์ → หน่วยเกม (ห้อยเต็มตัวสูงราว 87 · น้องแมวราว 90) */
export const THIEF_K = 0.12;
const RAW = { stretch, jump, hang, swing, smile, smirk, drop }, PRE = { stretch: 'stretch_', jump: 'jump_', hang: 'hang_', swing: 'swing_', smile: 'hang_', smirk: 'hang_', drop: 'drop_' };
const LW = 1.35, INK = '#3b1e07', PEN = { line: INK, lw: 6 }, TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
/** จุดยึดในไฟล์: มือที่จับเถา · กลางหน้า (ตอนลอย ใช้ให้ทุกท่าต่อกันที่จุดเดียว) */
const GRIP = { hang: [642, 440], swing: [635, 437], drop: [505, 392] }, HEART = { stretch: [478, 592], jump: [478, 592], hang: [497, 600], drop: [505, 640] };
/** ในไฟล์ตกใจ เถาเอียงอยู่แล้วเท่านี้ */
export const DROP_LEAN = 0.51;
const EYE_AT = { hang: [0, 0], swing: [-7, -3], stretch: [-20, -6], jump: [-20, -6] };
/** กลางดาวในมือ เทียบมือที่จับเถา (หน่วยเกม) */
export const STAR_AT = [-46.5, 7.5];
/** กลางหน้าเทียบมือที่จับเถา (หน่วยเกม) */
export const HEART_AT = [(HEART.hang[0] - GRIP.hang[0]) * THIEF_K, (HEART.hang[1] - GRIP.hang[1]) * THIEF_K];

const ART = {};
let loading = null;
export const thiefReady = () => !!ART.drop;
export const loadThief = () => (loading ??= (async () => { for (const k in RAW) { const w = queue(); if (w) await w; ART[k] = readSvg(RAW[k]); } })().catch((e) => { loading = null; throw e; }));

const put = (c, art, names, warp) => { for (const n of names) paint(c, ART[art][PRE[art] + n], warp, LW); };
const about = (c, x, y, { rot = 0, sx = 1, sy = 1, dx = 0, dy = 0 }) => { c.translate(x + dx, y + dy); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy); c.translate(-x, -y); };

/** ตาหนึ่งข้างของหน้ายิ้มแยกเขี้ยว: ขาว → ตาดำ (มองตามได้) → คิ้ว · กระพริบด้วยระบบหน้ากลาง */
function grinEye(c, art, s, p) {
  const A = ART[art], list = A[PRE[art] + 'eye_' + s], i = list.findIndex((q) => q.fill === '#ffffff'), white = list[i], [ox, oy] = EYE_AT[art], r = s === 'r';
  const open = () => {
    paint(c, list.slice(0, i + 1), null, LW); const pupil = A[PRE[art] + 'pupil_' + s];
    if (p.look) { c.save(); trace(c, white.seg); c.clip(); c.translate(p.look[0] * (r ? 9 : 4), p.look[1] * 7); paint(c, pupil, null, LW); c.restore(); } else paint(c, pupil, null, LW);
    if (list.length > i + 1) paint(c, list.slice(i + 1), null, LW);
  };
  if (!p.blink) return open();
  const path = (white.path ??= pathOf(white.seg)), e = r ? { x: 497 + ox, y: 531 + oy, w: 48, h: 27, rot: -0.86, path, shut: { x: 494 + ox, y: 540 + oy, w: 35, h: 24, rot: -0.3 } } : { x: 407 + ox, y: 563 + oy, w: 10, h: 21, rot: 0, path, shut: { x: 407 + ox, y: 565 + oy, w: 9, h: 14, rot: 0 } };
  eyeLife(c, e, r ? 1 : 0, { l: p.blink, r: p.blink, bend: 1, sq: 0, pop: 0 }, PEN, open);
}
function pathOf(seg) { const q = new Path2D(); q.beginPath = () => {}; trace(q, seg); return q; }

/** หน้า · face: grin (ตามไฟล์ของท่านั้น) | smile | smirk — ชุดหน้าของ smile/smirk เลื่อนไปวางบนท่าโหนได้พอดี */
function drawFace(c, art, p) {
  const on = art === 'swing' ? 'swing' : 'hang', f = p.face === 'smile' || p.face === 'smirk' ? p.face : null, z = p.faceK ?? 1; c.save();
  if (z !== 1) about(c, 480, 575, { sx: 1 + (1 - z) * 0.12, sy: z });
  if (f && (art === 'hang' || art === 'swing')) {
    c.translate(...EYE_AT[on]);
    if (f === 'smirk') { put(c, f, ['brow_l', 'eye_l', 'creases', 'cheek_dots', 'smirk', 'lower_crease']); c.save(); about(c, 480, 520, { dy: -(p.brow || 0) * 9, rot: (p.brow || 0) * 0.05 }); put(c, f, ['brow_r']); c.restore(); put(c, f, ['eye_r']); }
    else {
      const m = p.mouth ?? 1; put(c, f, ['brow_l', 'brow_r', 'eye_l', 'pupil_l', 'glint_l', 'eye_r', 'pupil_r', 'glint_r']);
      c.save(); about(c, 488, 582, { sx: 1 + (1 - m) * 0.06, sy: m, rot: -0.02 * (1 - m) }); put(c, f, ['mouth', 'teeth']); c.translate(0, (1 - m) * 10); put(c, f, ['tongue']); c.restore();
    }
  } else { for (const s of ['l', 'r']) grinEye(c, art, s, p); c.save(); if (p.mouth) about(c, 488, 596, { sy: p.mouth }); put(c, art, ['grin', 'grin_shadow']); c.restore(); }
  c.restore();
}

// ── โครงของแต่ละท่า: back = หลังดาวกับเถา · front = หน้า ──
/** ปลายเปลือกของท่าโหนม้วนไปขวาอยู่แล้ว → คลายออกตามแรงเหวี่ยง (แรงขึ้นไปทางปลาย) */
const tailW = (x, y) => { const k = clamp(((x - 470) * 0.9 + (y - 660) * 0.5) / 330); return k * k * (3 - 2 * k); }, FULL = 1.35;
const RIG = {
  hang: {
    back(c, p) { put(c, 'hang', ['arm_rear']); put(c, 'hang', ['peel_rear'], bend(556, 700, 300, p.curl * 1.08 + 0.04, 0.16, p.wave - 0.9)); },
    front(c, p) {
      const file = p.face === 'smirk' ? 'smirk' : 'hang'; hand(c, 'hang', 'star_hand', p, 0, 0);
      put(c, 'hang', ['body']); put(c, 'hang', ['peel_left'], bend(410, 690, 310, p.curl * 0.86 - 0.05, 0.13, p.wave - 0.4)); put(c, 'hang', ['peel_front'], bend(497, 690, 345, p.curl, 0.1, p.wave));
      put(c, file, ['stem', 'ridges']); drawFace(c, 'hang', p); put(c, 'hang', ['grip']);
    },
  },
  swing: {
    back(c, p) { const r = clamp(FULL - p.curl, -0.3, 0.75); put(c, 'swing', ['arm_rear']); put(c, 'swing', ['peel_rear'], swirl(560, 690, r * 0.9 + Math.sin(p.wave - 0.9) * 0.05, tailW)); },
    front(c, p) {
      const w = swirl(500, 650, clamp(FULL - p.curl, -0.3, 0.75) + Math.sin(p.wave) * 0.035, tailW); hand(c, 'swing', 'star_hand', p, -7, -3);
      put(c, 'swing', ['body', 'peel_front'], w); put(c, 'swing', ['stem', 'ridges']); drawFace(c, 'swing', p); put(c, 'swing', ['grip']);
    },
  },
  drop: {
    back(c, p) { if (!p.free) put(c, 'drop', ['arm_rear']); put(c, 'drop', ['peel_rear'], swirl(600, 680, p.curl * 0.5 + 0.12 * Math.sin(p.wave - 1), far(600, 680, 60, 280))); },
    front(c, p) {
      if (p.free) put(c, 'drop', ['arm_rear'], swirl(500, 460, p.flail * 0.4, far(500, 460, 30, 140)));
      put(c, 'drop', ['open_hand'], swirl(482, 742, p.flail, far(482, 742, 20, 150))); put(c, 'drop', ['body']);
      put(c, 'drop', ['peel_left'], swirl(520, 700, p.curl * 0.6 + 0.12 * Math.sin(p.wave), far(520, 700, 80, 300))); put(c, 'drop', ['peel_front'], swirl(580, 690, p.curl * 0.55 + 0.1 * Math.sin(p.wave - 0.5), far(580, 690, 90, 320)));
      put(c, 'drop', ['stem', 'ridges']);
      for (const s of ['l', 'r']) { const eye = ART.drop['drop_eye_' + s], [jx, jy] = p.look || [0, 0]; paint(c, eye, null, LW); c.save(); trace(c, eye[0].seg); c.clip(); c.translate(jx * 6, jy * 6); put(c, 'drop', ['pupil_' + s]); c.restore(); }
      c.save(); about(c, 507, 672, { sx: 1 + (p.mouth || 0) * 0.08, sy: 1 + (p.mouth || 0) * 0.12, rot: (p.mouth || 0) * 0.05 }); put(c, 'drop', ['mouth', 'tongue']); c.restore();
      if (p.free) put(c, 'drop', ['grip'], swirl(560, 470, p.flail * 0.5, far(560, 470, 40, 200))); else put(c, 'drop', ['grip']);
    },
  },
  stretch: {
    front(c, p) {
      const l = (x, k, d) => bend(x, 735, 365, p.curl * k, 0.12, p.wave - d); put(c, 'stretch', ['body', 'stem', 'ridges']); drawFace(c, 'stretch', p);
      put(c, 'stretch', ['peel_l'], l(395, 0.8, 0.7)); put(c, 'stretch', ['peel_r'], l(545, 1.15, 1.1)); put(c, 'stretch', ['peel_front'], l(478, 1, 0));
    },
  },
  jump: {
    front(c, p) {
      const F = p.fold || 0, f = 0.16 * Math.sin(p.wave * 1.6), L = swirl(345, 750, f - F, far(345, 750, 20, 190)), R = swirl(560, 740, F - f, far(560, 740, 20, 230));
      put(c, 'jump', ['rear_peel_l'], swirl(372, 700, (f - F) * 0.6, far(372, 700, 10, 130))); put(c, 'jump', ['rear_peel_r'], swirl(575, 660, (F - f) * 0.6, far(575, 660, 10, 120)));
      put(c, 'jump', ['body', 'stem', 'ridges']); drawFace(c, 'jump', p); put(c, 'jump', ['peel_l'], L); put(c, 'jump', ['peel_r'], R); put(c, 'jump', ['peel_front'], bend(455, 710, 220, p.curl * 0.5, 0.12, p.wave));
    },
  },
};
/** มือข้างที่ถือดาว ยก/ส่ายรอบหัวไหล่ */
function hand(c, art, name, p, ox, oy) { c.save(); if (p.hand) about(c, 398 + ox, 690 + oy, { rot: p.hand }); put(c, art, [name]); c.restore(); }

/**
 * วาดหนึ่งตัว · (x, y) = มือที่จับเถา (ท่า hang swing drop) หรือกลางหน้า (stretch jump หรือ p.free) หน่วยเกม
 * p = { art, face, rot, sx, sy, curl ปลายเปลือก, wave เฟสพลิ้ว, hand, look [-1..1], blink, mouth, faceK, fold, flail, free ไม่ได้จับเถา }
 * between() = วาดดาวกับเถา แทรกหลังตัวแต่หน้าแขนหลัง ให้มือกำอยู่จริง
 */
export function drawThief(c, x, y, p, between) {
  if (!thiefReady()) { between?.(); return; }
  const q = { curl: 0, wave: 0, flail: 0, ...p }, rig = RIG[q.art], [ax, ay] = q.free || !GRIP[q.art] ? HEART[q.art] : GRIP[q.art];
  const set = () => { c.translate(x, y); if (q.rot) c.rotate(q.rot); c.scale(THIEF_K * (q.sx || 1), THIEF_K * (q.sy || 1)); c.translate(-ax, -ay); c.lineJoin = c.lineCap = 'round'; };
  if (rig.back) { c.save(); set(); rig.back(c, q); c.restore(); }
  between?.(); c.save(); set(); rig.front(c, q); c.restore();
}
/** กลางดาวในมือ เทียบมือที่จับเถา เมื่อตัวเอียง rot และยกมือ hand */
export function starInHand(rot = 0, up = 0) {
  const px = (398 - GRIP.hang[0]) * THIEF_K, py = (690 - GRIP.hang[1]) * THIEF_K, a = STAR_AT[0] - px, b = STAR_AT[1] - py, x = px + a * Math.cos(up) - b * Math.sin(up), y = py + a * Math.sin(up) + b * Math.cos(up);
  return [x * Math.cos(rot) - y * Math.sin(rot), x * Math.sin(rot) + y * Math.cos(rot)];
}
/** เส้นพุ่งกับฝุ่นตอนดีดตัวขึ้น (จากไฟล์กระโดด) · (x, y) = จุดที่ดีดตัว · k 0..1 */
export function drawLaunch(c, x, y, k, rot = 0) {
  if (!thiefReady() || k <= 0 || k >= 1) return; const J = ART.jump, e = 1 - (1 - k) ** 2, a = Math.min(1, k * 8) * (1 - k) ** 0.8;
  c.save(); c.globalAlpha *= a; c.translate(x, y); c.rotate(rot); c.scale(THIEF_K * 1.7, THIEF_K * 1.7); c.lineCap = 'round'; const ink = '#fffbe2';
  c.save(); c.translate(-497, -1146 - e * 60); for (let i = 1; i <= 4; i++) paint(c, J['jump_motion_0' + i], (px, py) => [497 + (px - 497) * (1 - e * 0.25), 1146 - (1146 - py) * (0.35 + 0.75 * Math.sin(Math.min(1, k * 1.5) * Math.PI * 0.5) - 0.5 * k)], 2.1, ink); c.restore();
  c.translate(-497, -1215); for (let i = 1; i <= 4; i++) paint(c, J['jump_dust_0' + i], (px, py) => [497 + (px - 497) * (0.6 + e * 0.75), 1215 + (py - 1215) * (0.6 + e * 0.6) - e * 14], 2.1, ink);
  c.restore();
}
