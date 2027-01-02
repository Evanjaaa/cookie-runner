/**
 * เจ้ากล้วยจอมบิน ลูกสมุนป่วนของด่าน 3 — ภาพผู้ใช้ banana-leaf-wings-v01.svg (30 ธ.ค. 2026) 8 ท่า
 *   hover บินปกติ · dive บินโฉบ · hold ถือผลกล้วย · drop ปล่อยกล้วย · laugh หัวเราะเยาะ · startled โดนตะปบ · dizzy มึนกลางอากาศ · panic บินหนี
 * แยกปีก ตัว ตา ปาก มือ เท้า เป็นชิ้น แล้วขยับสดทุกเฟรม · (x, y) = กลางตัว · ตาดำมองตาม look = [x, y] (ไม่ส่ง = ตาตามไฟล์)
 * mood = เลขประจำตัว → เปิดสีหน้ามีชีวิต (face-life.js) · v = เวลาในท่านี้ · ไม่ส่ง mood = หน้านิ่งเหมือนเดิม
 */
import text from './fish-art/banana-leaf-wings-v01.svg?raw';
import { boxOf, eyeLife, faceAt, mouthLife, pinEyes } from './face-life.js';
import { bakePart, openSoft, pivot, put } from './svg-parts.js';

const ART = {}, K = 0.235, TAU = Math.PI * 2, sin = Math.sin, INK = '#521700', clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k);
// at = กลางตัว · จุดหมุนของแต่ละชิ้น [x, y] · box = กรอบที่อบภาพ · order = เรียงหลังไปหน้าตามไฟล์
const FRONT = ['armL', 'armR'], CORE = ['core', 'eyes', 'mouth', 'rim'], BACK = ['wingL', 'wingR', 'footL', 'footR'];
const POSE = {
  hover: { id: 'hover', at: [245, 240], box: [28, 74, 464, 314], wingL: [198, 214], wingR: [298, 216], footL: [217, 320], footR: [280, 324], armL: [188, 272], armR: [328, 270], mouth: [256, 256], order: ['wingL', 'wingR', 'footR', 'armR', ...CORE, 'footL', 'armL'] },
  dive: { id: 'dive', at: [655, 270], box: [503, 102, 382, 298], wingL: [612, 232], wingR: [708, 236], footL: [676, 338], footR: [728, 308], armL: [606, 332], armR: [700, 326], mouth: [640, 312], order: [...BACK, ...CORE, ...FRONT] },
  hold: { id: 'hold_banana', at: [1112, 228], box: [900, 72, 434, 324], wingL: [1068, 206], wingR: [1166, 206], footL: [1079, 336], footR: [1146, 336], armL: [1048, 270], armR: [1170, 292], fruit: [1112, 300], mouth: [1110, 248], order: [...BACK, ...CORE, 'fruit', ...FRONT] },
  drop: { id: 'drop_banana', at: [1553, 214], box: [1336, 60, 438, 392], wingL: [1510, 194], wingR: [1604, 194], footL: [1520, 296], footR: [1580, 296], armL: [1486, 254], armR: [1612, 252], fruit: [1537, 376], mouth: [1552, 230], order: [...BACK, ...CORE, ...FRONT] },
  laugh: { id: 'laugh', at: [246, 664], box: [28, 498, 438, 320], wingL: [198, 636], wingR: [298, 640], footL: [216, 764], footR: [272, 764], armL: [192, 704], armR: [322, 690], mouth: [270, 664], order: [...BACK, ...CORE, ...FRONT] },
  startled: { id: 'startled', at: [652, 658], box: [480, 496, 380, 308], wingL: [612, 596], wingR: [726, 650], footL: [592, 700], footR: [662, 746], armL: [586, 650], armR: [722, 708], mouth: [638, 660], order: ['wingL', 'wingR', ...CORE, 'footL', 'footR', ...FRONT] },
  dizzy: { id: 'dizzy', at: [1078, 660], box: [910, 488, 364, 360], wingL: [1046, 594], wingR: [1146, 696], footL: [1000, 694], footR: [1050, 750], armL: [1008, 640], armR: [1122, 736], mouth: [1052, 680], order: ['wingL', 'wingR', 'footR', 'core', 'spinL', 'spinR', 'mouth', 'rim', 'footL', ...FRONT] },
  panic: { id: 'panic_fly', at: [1596, 668], box: [1324, 506, 428, 308], wingL: [1520, 684], wingR: [1566, 612], footL: [1524, 744], footR: [1588, 762], armL: [1588, 690], armR: [1682, 700], mouth: [1632, 676], order: ['wingR', 'wingL', 'footL', 'footR', 'armR', ...CORE, 'armL'] },
};
const IDS = { wingL: ['wing_left'], wingR: ['wing_right'], footL: ['foot_left'], footR: ['foot_right'], armL: ['hand_left'], armR: ['hand_right'], core: ['body', 'face'], mouth: ['mouth'], rim: ['body_border', 'stem'], fruit: ['banana'], spinL: ['eye_left'], spinR: ['eye_right'] };
// สีหน้า: ชุดหน้าของแต่ละท่า · ความเอียงของตาซ้าย/ขวา · ปาก [มุม, เลื่อน x, y จากกลางปากเดิม, ขนาด]
const MOOD = { hover: 'sly', dive: 'brag', hold: 'busy', drop: 'brag', laugh: 'peep', startled: 'fear', panic: 'fear' }, FACE = { line: INK, lw: 4.6, dark: '#bc3926', tongue: '#ff8378' };
const SLANT = { hover: [0.06, -0.06], dive: [0.26, -0.5], hold: [0.06, -0.06], drop: [0.06, -0.06], laugh: [-0.1, -0.2], startled: [0.2, 0.2], panic: [-0.1, -0.1] };
const LIP = { hover: [0, 0, 0, 1.22], dive: [-0.28, 0, 2, 1.12], hold: [0, 0, 0, 1.16], drop: [0, 0, 0, 1.22], laugh: [-0.2, -4, 4, 1.05], startled: [0, 0, 0, 1], panic: [0, 0, 0, 1] };
const CALM = { sly: 0.14, thick: 1.2, dy: 0.12, size: 0.92 }, AFRAID = { thick: 1.15, tilt: 0.45, size: 0.92 }, PIN = { hover: CALM, hold: CALM, drop: CALM, dive: { ...CALM, sly: 0.2, tilt: 0.8 }, startled: AFRAID, panic: { ...AFRAID, far: 5 } };          // ตาหลับอยู่ตรงตาเดิมของแต่ละท่า (ดู pinEyes)
const SPIN = { spinL: [1050, 625], spinR: [1109, 666] };

let loading = null;
export const flyerReady = () => Object.keys(POSE).every((n) => ART[n]);
/** เตรียมภาพครั้งเดียว (เรียกซ้ำได้) */
export const loadFlyer = () => (loading ??= bakeAll().catch((e) => { loading = null; throw e; }));
async function bakeAll() {
  await Promise.all(Object.entries(POSE).map(async ([n, p]) => {
    const svg = await openSoft(text, p.id), a = {}, opt = (ids) => ({ show: ids.map((v) => `${p.id}_${v}`), box: p.box, k: 0.8, trim: true });
    const want = [...p.order.filter((q) => q !== 'eyes'), ...(n === 'drop' ? ['fruit'] : [])];
    await Promise.all(want.map(async (q) => { a[q] = await bakePart(svg, opt(IDS[q])); }));
    if (LIP[n]) { const q = boxOf(svg.querySelector(`#${p.id}_mouth`)), [rot, dx, dy, s] = LIP[n]; a.lip = { x: q.x + dx, y: q.y - q.h * 0.86 + dy, w: q.w * s, rot, own: true }; }
    if (n === 'laugh') { a.shut = await Promise.all(['eye_left', 'eye_right'].map((q) => bakePart(svg, opt([q])))); a.look = [[220, 656, 24, 21], [291, 634, 23, 20]].map(([x, y, w, h]) => { const path = new Path2D(); path.ellipse(x, y, w, h, 0, 0, TAU); return { path, at: [x - 13, y + 1], r: [11.7, 12], mid: [x, y], go: [w - 9, h - 11], box: { x, y, w, h } }; }); }
    else if (n !== 'dizzy') a.look = ['left', 'right'].map((s) => {
      const w = svg.querySelector(`#${p.id}_eye_${s}_white`), i = svg.querySelector(`#${p.id}_eye_${s}_pupil`), v = (e, k) => +e.getAttribute(k), path = new Path2D(w.getAttribute('d') || undefined);
      if (!w.getAttribute('d')) path.ellipse(v(w, 'cx'), v(w, 'cy'), v(w, 'rx'), v(w, 'ry'), 0, 0, TAU);
      return { path, at: [v(i, 'cx'), v(i, 'cy')], r: [v(i, 'rx'), v(i, 'ry')], mid: w.getAttribute('d') ? (s === 'left' ? [598, 298] : [659, 279]) : [v(w, 'cx'), v(w, 'cy')], go: w.getAttribute('d') ? [12, 7] : [v(w, 'rx') - 9, v(w, 'ry') - 11], box: boxOf(w) };
    });
    a.look?.forEach((e, i) => { e.box = { ...e.box, rot: SLANT[n][i], path: n === 'dive' ? e.path : null }; }); if (a.look && n !== 'laugh') pinEyes(a.look.map((e) => e.box), PIN[n]);
    ART[n] = a;          // ครบทุกชิ้นแล้วค่อยให้วาด
  }));
}
function drawEyes(c, a, look, face) {
  a.look.forEach((e, i) => {
    if (a.shut && !(face && (i ? face.r : face.l) < 0.95)) return put(c, a.shut[i]);          // ท่าหัวเราะหลับตาตามไฟล์ แอบลืมข้างเดียวมามองน้อง
    eyeLife(c, e.box, i, face, FACE, () => {
    const [x, y] = look ? [e.mid[0] + look[0] * e.go[0], e.mid[1] + look[1] * e.go[1]] : e.at; c.save(); c.fillStyle = '#fff'; c.fill(e.path); c.save(); c.clip(e.path);
    c.beginPath(); c.ellipse(x, y, ...e.r, 0, 0, TAU); c.fillStyle = INK; c.fill(); c.restore(); c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke(e.path); c.restore();
    });
  });
}
/** จังหวะกระพือ: up = ยกปีกสูงสุดเท่าไหร่ mid = กางค้างตรงไหน */
const FLAP = { hover: [0.36, 0.34, 0.06], dive: [0.3, 0.12, -0.06], hold: [0.42, 0.34, 0.04], drop: [0.42, 0.36, 0.1], laugh: [0.4, 0.3, 0.06], startled: [0.8, 0.16, 0], dizzy: [0.5, 0.12, 0], panic: [0.62, 0.34, 0.02] };
const kick = (t, sp, a, ph = 0) => ({ rot: sin(t * sp + ph) * a });
/** ท่าขยับของแต่ละชิ้น u = มุมกระพือ (−1 ลง ถึง 1 ขึ้น) */
const MOVE = {
  hover: (t) => ({ footL: kick(t, 0.18, 0.16), footR: kick(t, 0.18, 0.16, 1.4), armL: kick(t, 0.16, 0.2, 1), armR: kick(t, 0.16, 0.2, 2.6), mouth: { sy: 1 + sin(t * 0.2) * 0.07 } }),
  dive: (t) => ({ footL: kick(t, 0.5, 0.12), footR: kick(t, 0.5, 0.12, 1.2), armL: kick(t, 0.4, 0.07), armR: kick(t, 0.4, 0.07, 1.5), mouth: { sy: 1 + sin(t * 0.3) * 0.08 } }),
  // กล้วยยังไม่เต็มลูก มือกับเท้าชิดตัวก่อน แล้วค่อยลดลงมาจับ (ไม่งั้นลอยห่างตัว)
  hold: (t, o) => { const g = o.grab ?? 1, r = 1 - Math.min(1, g), b = sin(t * 0.21) * 3; return { footL: { ...kick(t, 0.3, 0.16), dy: -r * 24 }, footR: { ...kick(t, 0.3, 0.16, 2), dy: -r * 24 }, fruit: { sx: g, sy: g, dy: b }, armL: { dy: b - r * 8 }, armR: { dy: b - r * 40, dx: -r * 6 }, mouth: { sy: 1 + sin(t * 0.2) * 0.07 } }; },
  drop: (t, o) => { const k = sin(clamp((o.let ?? 1) * 1.1) * Math.PI); return { footL: { rot: k * 0.3 }, footR: { rot: -k * 0.3 }, armL: { rot: -k * 0.5, dx: -k * 8 }, armR: { rot: k * 0.5, dx: k * 8 }, mouth: { sy: 1 + k * 0.2 } }; },
  laugh: (t) => { const b = Math.abs(sin(t * 0.3)); return { footL: kick(t, 0.3, 0.2), footR: kick(t, 0.3, 0.2, 0.8), armL: { rot: b * 0.12 }, armR: { rot: b * 0.07, dy: b * 3 }, mouth: { sy: 1 + b * 0.12 } }; },
  startled: (t) => ({ footL: kick(t, 0.8, 0.16), footR: kick(t, 0.8, 0.16, 2), armL: kick(t, 0.9, 0.12), armR: kick(t, 0.9, 0.12, 2), mouth: { sy: 1 + sin(t * 0.8) * 0.1 } }),
  dizzy: (t) => ({ footL: kick(t, 0.2, 0.2), footR: kick(t, 0.2, 0.2, 1), armL: kick(t, 0.2, 0.18), armR: kick(t, 0.2, 0.18, 1.7), mouth: { sx: 1 + sin(t * 0.3) * 0.08 }, spinL: { rot: t * 0.16 }, spinR: { rot: -t * 0.16 } }),
  panic: (t) => ({ footL: kick(t, 0.6, 0.24), footR: kick(t, 0.6, 0.24, 1.8), armL: kick(t, 0.7, 0.26), armR: kick(t, 0.7, 0.26, 2.2), mouth: { sy: 1 + sin(t * 0.6) * 0.12 } }),
};
/** กระพือถึงไหนแล้ว (ใช้ยกตัวขึ้นลงให้เข้ากับปีก) */
export const beat = (pose, t) => sin(t * FLAP[pose][0]);
/** s = ขนาด (1 = ตัวสูงราว 70 หน่วยเกม) · grab 0..1 กล้วยโผล่ในมือ · let 0..1 จังหวะปล่อยมือ · still = ท่านิ่งตามไฟล์ */
export function drawFlyer(c, x, y, { pose = 'hover', t = 0, s = 1, rot = 0, look = null, still = false, mood = null, v = t, ...o } = {}) {
  const p = POSE[pose], a = ART[pose], k = K * s; if (!a) return; const [sp, amp, mid] = FLAP[pose], u = sin(t * sp), up = mid + u * amp, m = still ? {} : MOVE[pose](t, o), face = mood == null || !MOOD[pose] ? null : faceAt(MOOD[pose], v, mood);
  if (!still) { const w = Math.abs(u) * 0.08; m.wingL = { rot: up, sy: 1 - w }; m.wingR = { rot: -up, sy: 1 - w }; if (pose === 'panic') m.wingR = { rot: up * 0.8, sy: 1 - w }; }
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(k, k * (still ? 1 : 1 + u * 0.018)); if (face?.nod) { c.translate(0, -face.nod * 9); c.scale(1 + face.nod * 0.02, 1 - face.nod * 0.03); } c.translate(-p.at[0], -p.at[1]);
  for (const n of p.order) { if (n === 'eyes') drawEyes(c, a, look, face); else if (n === 'mouth' && face) mouthLife(c, a.lip, face, FACE, () => pivot(c, a.mouth, ...p.mouth, m.mouth || {})); else if (m[n]) { if (m[n].sx !== 0) pivot(c, a[n], ...(SPIN[n] || p[n]), m[n]); } else put(c, a[n]); }
  c.restore();
}
/** ผลกล้วยที่ปล่อยแล้ว (จุดกลาง x, y) */
export function drawFruit(c, x, y, { s = 1, rot = 0, sx = 1, sy = 1 } = {}) {
  const a = ART.drop; if (!a) return; const k = K * s, [px, py] = POSE.drop.fruit; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k * sx, k * sy); c.translate(-px, -py); put(c, a.fruit); c.restore();
}
/** จุดกลางกล้วยในมือ เทียบกับกลางตัว (หน่วยเกม) */
export const fruitAt = (s = 1) => [(POSE.drop.fruit[0] - POSE.drop.at[0]) * K * s, (330 - POSE.drop.at[1]) * K * s];
/** ดาวมึนวนรอบขั้ว: front = ครึ่งหน้า/ครึ่งหลังของวง */
export function drawDaze(c, x, y, t, s = 1, front = true) {
  for (let i = 0; i < 4; i++) {
    const a = t * 0.13 + i * TAU / 4, d = sin(a); if (d > 0 !== front) continue; const r = (5.2 + d * 1.5) * s; c.save(); c.translate(x + Math.cos(a) * 30 * s, y + d * 8 * s); c.rotate(t * 0.06 + i);
    c.beginPath(); for (let j = 0; j < 10; j++) { const q = j % 2 ? r * 0.5 : r, b = j * TAU / 10 - Math.PI / 2; c[j ? 'lineTo' : 'moveTo'](Math.cos(b) * q, sin(b) * q); } c.closePath(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 2.6 * s; c.stroke(); c.fillStyle = i % 2 ? '#FFF6C2' : '#FFE14A'; c.fill(); c.restore();
  }
}
export { ease };
