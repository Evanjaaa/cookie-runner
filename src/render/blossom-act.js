/**
 * เจ้าปลีกล้วย ท่าวิ่ง ร่ายเวท และหัวเราะเยาะ — ภาพผู้ใช้ blossom-eight-v01.svg (30 ธ.ค. 2026) 8 เฟรม
 *   1 วิ่ง · 2 ชะลอหมุนตัว · 3 ง้างมือเตรียมร่าย · 4 สะบัดมือปล่อยเวท · 5 ลดมือ · 6 เริ่มยกมือ · 7 ยกมือใกล้ปาก เริ่มยิ้ม · 8 หัวเราะเต็มท่า
 * ทุกเฟรมใช้พิกัดชุดเดียวกันและมีชิ้นชื่อเดียวกัน → ตอนเปลี่ยนเฟรม แต่ละชิ้นเลื่อนจากที่เดิมไปที่ใหม่ (blend) ไม่ใช่สลับภาพเฉย ๆ
 * ลำดับและเวลาอยู่ที่ CLIP · ท่าอื่น (แอบ โดนพัน ตกใจ) อยู่ blossom-mage.js
 */
import text from './fish-art/blossom-eight-v01.svg?raw';
import { at, clamp, ease, mix, mul, ONE, placed, snap, turn } from './act-kit.js';
import { eyeLife, mouthLife, pinEyes } from './face-life.js';
import { bakePart, openSoft, put } from './svg-parts.js';

export const ACT_K = 0.229;          // หน่วยไฟล์ → หน่วยเกม (ตัวสูงเท่าภาพชุดเดิมพอดี)
const AT = [272, 412], NECK = [284, 296], BOX = [85, 12, 345, 414], INK = '#531201', TAU = Math.PI * 2;
const sin = Math.sin, cos = Math.cos;
const PARTS = { footL: ['foot_l'], footR: ['foot_r'], armL: ['arm_l'], armR: ['arm_r'], body: ['body'], leafL: ['leaves_l'], leafR: ['leaves_r'], hood: ['petal_back', 'petal_side'], face: ['face', 'cheek_l', 'cheek_r', 'brows'], mouth: ['mouth'], ribbon: ['petal_front', 'gloss'] };
const HEAD = ['hood', 'face', 'eyes', 'mouth', 'ribbon'], TORSO = ['body', 'leafL', 'leafR'];
const SIDE = ['footL', 'footR', 'armR', ...TORSO, ...HEAD, 'armL'], FRONT = ['footL', 'footR', ...TORSO, ...HEAD, 'armL', 'armR'];          // เฟรม 1 แขนขวาอยู่หลังตัว เฟรมอื่นอยู่หน้า

/** เวลาเป็นเฟรม (60 = 1 วินาที) ตามตารางผู้ใช้ · blend = ใช้กี่เฟรมเลื่อนเข้าท่า (ที่เหลือค้างท่า) · ขึ้นต้นและจบด้วยท่าวิ่ง (1) */
const CLIP = {
  cast: [[2, 4.8, 4.8], [3, 9, 6], [4, 7.2, 3.4, snap], [5, 5.4, 4.6], [2, 4, 4], [1, 4, 4]],
  laugh: [[5, 5.4, 4.8], [6, 4.8, 4.8], [7, 6, 5], [8, 15, 4, snap], [7, 6, 5], [8, 15, 4, snap], [6, 5, 5], [2, 4.4, 4.4], [1, 4.4, 4.4]],
};
const long = (n) => CLIP[n].reduce((s, q) => s + q[1], 0);
/** RELEASE = เวทหลุดจากมือ (มือสะบัดออกไปแล้วเล็กน้อย) */
export const CAST_LONG = long('cast'), LAUGH_LONG = long('laugh'), RELEASE = 16;
/** ท่าทางทั้งตัวของแต่ละเฟรม: เอน ยืด (รอบเท้า) */
const ROOT = { 1: [0.015, 1, 1], 2: [0.045, 1.015, 0.985], 3: [0.1, 1.035, 0.95], 4: [-0.13, 0.975, 1.035], 5: [-0.03, 1.01, 0.985], 6: [0.02, 1, 1], 7: [-0.03, 1, 1.01], 8: [0.045, 1.01, 0.995] };

// สีหน้าที่วาดเพิ่ม (face-life.js): สีเส้น/ในปากตามไฟล์ · ตาครึ่งวงขอบบนตรง
const SKIN = { line: INK, lw: 4.4, dark: '#bd3035', tongue: '#fc6a71' }, EYE = { x: 0, y: 12, w: 23, h: 13, flat: true };
const PIN = { sly: 0.14, thick: 1.2, dy: 0.1, even: 0.3 };          // ตาหลับอยู่ตรงตาเดิม เฉียงแบบตาเจ้าเล่ห์
/** ตาหลับคู่กันของเฟรมนี้ → พิกัดในกรอบของตาแต่ละข้าง (ตาแต่ละข้างวาง หมุน ย่อของตัวเอง) */
const shutOf = (list) => pinEyes(list.map(({ m: [x, y, r, a, b] }) => ({ x: x - sin(r) * EYE.y * b, y: y + cos(r) * EYE.y * b, w: EYE.w * a, h: EYE.h * b })), PIN).map(({ shut: s }, i) => { const [x, y, r, a, b] = list[i].m, dx = s.x - x, dy = s.y - y; return { ...EYE, shut: { ...s, x: (cos(r) * dx + sin(r) * dy) / a, y: (cos(r) * dy - sin(r) * dx) / b, w: s.w / a, h: s.h / b, rot: s.rot - r } }; });

const FR = {};
let loading = null;
export const actReady = () => !!FR[8] && [1, 2, 3, 4, 5, 6, 7].every((n) => FR[n]);
export const loadAct = () => (loading ??= bakeAll().catch((e) => { loading = null; throw e; }));
async function bakeAll() {
  await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map(async (n) => {
    const id = `frame_0${n}`, svg = await openSoft(text, id), [tx, ty] = placed(svg.querySelector('#' + id).getAttribute('transform')), box = [BOX[0] + tx, BOX[1] + ty, BOX[2], BOX[3]], f = { img: {}, eyes: [] };
    await Promise.all(Object.entries(PARTS).map(async ([p, ids]) => { const q = await bakePart(svg, { show: ids.map((v) => `${id}_${v}`), box, k: 0.78, trim: true }); q.x -= tx; q.y -= ty; f.img[p] = q; }));
    for (const s of ['l', 'r']) { const el = svg.querySelector(`#${id}_eye_${s}`), pupil = el.querySelector('g'); f.eyes.push({ m: placed(el.getAttribute('transform')), px: pupil && placed(pupil.getAttribute('transform'))[0], shut: pupil ? null : new Path2D(el.querySelector('path').getAttribute('d')) }); }
    shutOf(f.eyes).forEach((box, i) => { f.eyes[i].box = box; });
    const q = f.img.mouth; f.lip = { x: q.x + q.w / 2, y: q.y + 4, w: Math.max(15, q.w / 2) * 1.18, rot: -0.05, own: true };
    FR[n] = f;          // ครบทุกชิ้นแล้วค่อยให้วาด
  }));
}

/** วงวิ่งของเฟรม 1: ขาสลับ แขนแกว่ง ผ้าคลุมใบสะบัด หัวโยกตามจังหวะเท้า */
function runPose(t) {
  const u = t * 0.34, s = sin(u), b = Math.abs(cos(u)), head = turn(...NECK, { rot: sin(u * 2 - 1.1) * 0.02 + s * 0.012, sy: 1 + sin(u * 2 - 0.8) * 0.014 }), cape = turn(236, 292, { rot: sin(u * 2 - 0.9) * 0.05 });
  return { n: 1, root: ROOT[1], up: b * 12, m: { footL: turn(232, 350, { rot: -0.55 * (1 - s) }), footR: turn(306, 362, { rot: 0.55 * (1 + s) - 0.1 }), armR: turn(338, 312, { rot: s * 0.3 }), body: turn(AT[0], AT[1] - 60, { sx: 1 + (0.5 - b) * 0.03, sy: 1 - (0.5 - b) * 0.04 }), leafL: cape, leafR: cape,
    ...headOf(head, turn(316, 254, { sy: 1 + sin(t * 0.3) * 0.08 })), armL: turn(222, 300, { rot: -s * 0.3 }) } };
}
const headOf = (h, mouth = ONE) => ({ hood: h, face: h, eyes: h, ribbon: h, mouth: mul(h, mouth) });
/** เฟรม 2–8: ท่าค้างตามภาพ + หายใจ ใบไหว · v = อยู่ในท่านี้มากี่เฟรม · air = ลอยอยู่ (ปลายเท้าห้อย) */
function holdPose(n, t, v, air) {
  const s = sin(t * 0.2), ha = n === 8 ? Math.abs(sin(v * 0.42)) : 0, shake = n === 4 ? sin(v * 1.5) * Math.exp(-v * 0.3) : 0, cast = n === 3 ? clamp(v / 9) : 0;
  const head = turn(...NECK, { rot: s * 0.012 + ha * 0.07 - shake * 0.05 + cast * 0.03, dy: ha * 5, sy: 1 - cast * 0.015 }), foot = air * (0.2 + s * 0.08);
  return { n, root: ROOT[n], up: 0, m: { footL: turn(246, 372, { rot: foot, dy: -4 * air }), footR: turn(300, 372, { rot: -foot, dy: -4 * air }), body: turn(...AT, { sx: 1 + ha * 0.02, sy: 1 - ha * 0.035 }), leafL: turn(240, 296, { rot: s * 0.03 + ha * 0.05 - shake * 0.1 + cast * 0.06 }), leafR: turn(300, 296, { rot: -s * 0.03 - ha * 0.05 - shake * 0.06 - cast * 0.05 }),
    ...headOf(head, turn(298, 252, { sy: 1 + ha * 0.16 })), armL: turn(222, 300, { rot: ha * 0.05 + shake * 0.12, dx: cast * 7, dy: -cast * 5 }), armR: turn(346, 300, { rot: ha * 0.07, dx: shake * 3, dy: ha * 5 - cast * 6 }) } };
}
const pose = (n, t, v, air) => (n === 1 ? runPose(t) : holdPose(n, t, v, air));

/** ภาพเชื่อมจากท่า A ไป B: ทุกชิ้นเลื่อนตามจุดกลางของตัวเอง สลับภาพกลางทาง · k เกิน 1 ได้ (สะบัดเลยแล้วเด้งกลับ) */
function paint(c, A, B, k, look, over, face) {
  const swap = Math.min(1, k) >= (over ? 0.32 : 0.5), P = swap ? B : A, f = FR[P.n], a = FR[A.n], b = FR[B.n], r = A.root.map((v, i) => mix(v, B.root[i], k)), up = mix(A.up, B.up, k), drag = sin(clamp(k) * Math.PI);
  c.translate(0, -up); c.translate(...AT); c.rotate(r[0]); c.scale(r[1], r[2]); c.translate(-AT[0], -AT[1]);
  for (const p of P.n === 1 ? SIDE : FRONT) {
    c.save();
    if (p === 'eyes') eyes(c, A, B, k, look, face);
    else {
      const mid = (F, q) => at(F.m[p], q.x + q.w / 2, q.y + q.h / 2), u = mid(A, a.img[p]), v = mid(B, b.img[p]), w = swap ? v : u, dx = mix(u[0], v[0], k) - w[0], dy = mix(u[1], v[1], k) - w[1];
      c.translate(dx, dy - (p === 'armL' || p === 'armR' ? drag * 5 : 0)); c.transform(...P.m[p]); if (p === 'mouth' && face) mouthLife(c, f.lip, face, SKIN, () => put(c, f.img[p])); else put(c, f.img[p]);
    }
    c.restore();
  }
}
const WHITE = new Path2D('M-22 1C-20 30 21 29 22 1Z'), PUPIL = new Path2D('M-14 0C-17 28 16 32 14 0Z');
/** ตา: ตาดำเลื่อนไปหาน้อง · ลืม ↔ หลับยิ้ม เปลี่ยนตอนหรี่ลงสุด */
function eyes(c, A, B, k, look, face) {
  const h = k < 0.5 ? A.m.eyes : B.m.eyes; c.transform(...h); c.fillStyle = c.strokeStyle = INK;
  FR[A.n].eyes.forEach((a, i) => {
    const b = FR[B.n].eyes[i], e = k < 0.5 ? a : b, m = a.m.map((v, j) => mix(v, b.m[j], k)), wink = !a.shut !== !b.shut ? Math.max(0.12, Math.abs(1 - 2 * clamp(k))) : 1;
    c.save(); c.translate(m[0], m[1]); c.rotate(m[2]); c.scale(m[3], m[4] * wink);
    if (e.shut) c.fill(e.shut); else eyeLife(c, e.box, i, face, SKIN, () => { c.fillStyle = '#ffffff'; c.fill(WHITE); c.save(); c.clip(WHITE); c.translate(look ? look[0] * 7 : e.px, look ? look[1] * 2.5 : 0); c.fillStyle = INK; c.fill(PUPIL); c.restore(); c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(22, 0); c.stroke(); });
    c.restore();
  });
}

/** ช่วงของคลิปที่เวลา u → ท่าก่อน ท่านี้ สัดส่วน */
function step(name, u, t, air) {
  let from = 1, t0 = 0; const list = CLIP[name];
  for (const [n, dur, blend, curve] of list) {
    if (u < t0 + dur || n === 1) { const v = Math.max(0, u - t0), k = clamp(v / blend); return { A: pose(from, t, 99, air), B: pose(n, t, v, air), k: (curve || ease)(k), over: !!curve }; }
    from = n; t0 += dur;
  }
}
/** วาดที่จุดกำเนิดของแคนวาส (เท้ากลางตัว หน่วยไฟล์) · u = เวลาในคลิป (ไม่ส่ง = หัวเราะค้าง) · ใช้ผ่าน drawBlossom */
export function drawAct(c, name, { t = 0, u = null, look = null, air = 0, face = null } = {}) {
  if (!actReady()) return; c.save(); if (face?.nod) c.scale(1 + face.nod * 0.02, 1 - face.nod * 0.035); c.translate(-AT[0], -AT[1]);
  if (name === 'run') { const p = runPose(t); paint(c, p, p, 1, look, false, face); }
  else if (u == null) { const p = holdPose(name === 'laugh' ? 8 : 3, t, t, air); paint(c, p, p, 1, look); }
  else { const s = step(name, u, t, air); paint(c, s.A, s.B, s.k, look, s.over, face); }
  c.restore();
}
/** มือที่ร่ายเวท (แขนซ้าย) จากเท้ากลางตัว หน่วยเกม ขนาด s — ลูกไฟเกาะอยู่ตรงนี้ก่อนหลุดออกไป */
export function handAt(u, s = 1, t = 0) {
  if (!actReady()) return [-20 * s, -20 * s]; const q = step('cast', u, t, 1), of = (P) => { const g = FR[P.n].img.armL; return at(P.m.armL, g.x + g.w / 2, g.y + g.h / 2); }, a = of(q.A), b = of(q.B), r = q.A.root.map((v, i) => mix(v, q.B.root[i], q.k));
  const x = (mix(a[0], b[0], q.k) - 46 - AT[0]) * r[1], y = (mix(a[1], b[1], q.k) - 16 - AT[1]) * r[2], K = ACT_K * s; return [(x * cos(r[0]) - y * sin(r[0])) * K, (x * sin(r[0]) + y * cos(r[0])) * K];
}
