/**
 * เจ้ากล้วยยาม ท่ายืนชูแตร เป่าแตร และยิ้มเยาะ — ภาพผู้ใช้ golden-horn-eight-v01.svg (30 ธ.ค. 2026) 8 เฟรม
 *   1 ยืนชูแตร · 2 เริ่มเอียงแตรลง · 3 จ่อปากเตรียมเป่า · 4 เป่าเต็มแรงแก้มพอง · 5 หยุดเป่าแก้มยุบ · 6 เริ่มลดแตร · 7 ลดแตรลงข้างตัว · 8 ยืนยิ้มเยาะ
 * ลำดับและเวลาอยู่ที่ CLIP ตามตารางผู้ใช้ · เปลี่ยนเฟรม = แต่ละชิ้นเลื่อน + แตรหมุนรอบมือที่จับ (join) ไม่ใช่สลับภาพเฉย ๆ
 * ท่าอื่น (ห้ามผ่าน กระเด็น ตกใจ วิ่งหนี) อยู่ horn-guard.js ซึ่งเป็นคนเรียกไฟล์นี้
 */
import text from './fish-art/golden-horn-eight-v01.svg?raw';
import { at, clamp, ease, mix, mul, ONE, placed, snap, turn } from './act-kit.js';
import { eyeLife, faceAt, mouthLife, pinEyes } from './face-life.js';
import { bakePart, openSoft, put } from './svg-parts.js';

const K = 0.275, AT = [230, 357], BOX = [14, 6, 404, 402], INK = '#491004', TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;          // K = หน่วยไฟล์ → หน่วยเกม (สูงเท่าภาพชุดเดิม) · AT = เท้ากลางตัว
const PARTS = { cape: ['cape'], footL: ['foot_l'], footR: ['foot_r'], stem: ['stem'], leaf: ['leaf'], body: ['body', 'face', 'cheek_l', 'cheek_r'], mouth: ['mouth'], hat: ['hood', 'trim', 'gem'], horn: ['horn'], handL: ['hand_l'], handR: ['hand_r'] };
const ORDER = ['cape', 'footL', 'footR', 'stem', 'leaf', 'body', 'eyes', 'mouth', 'hat', 'horn', 'handL', 'handR'];
/** แตรแต่ละเฟรม: ทิศจากมือไปปากแตร (เรเดียน ต่อเนื่องกันทุกเฟรม) · ความยาวที่เห็น */
const HORN = [0, [-1.83, 165], [-2.14, 164], [-2.84, 146], [-3.04, 151], [-3.05, 153], [-2.96, 141], [-3.94, 122], [-4.22, 114]];
const LIPS = [205, 248], BELL = [58, 232], MOUTH = [0, [224, 237], [225, 236], [225, 242], [254, 248], [229, 239], [234, 249], [230, 251], [231, 251]], SHUT = [[196, 196], [259, 200]];

/** [เฟรม, เวลา, ใช้กี่เฟรมเลื่อนเข้าท่า, จังหวะ] เวลาเป็นเฟรม 60 = 1 วินาที · ท่าสุดท้ายค้างไว้จนเปลี่ยนคลิป */
const CLIP = {
  stand: [[1, 1, 1]],
  wind: [[1, 9, 5], [2, 4.8, 4.8], [3, 9, 6]],                                                          // เตรียมเป่า 150 · 80 · 150 ms
  blow: [[4, 18, 3.8, snap], [5, 6, 4.8], [6, 4.8, 4.8], [7, 4.8, 4.8], [8, 15, 5.5, snap]],          // เป่า 300 · 100 · 80 · 80 · 250 ms
  jam: [[4, 18, 3.8, snap]],
  gloat: [[2, 4.8, 4.8], [6, 4.8, 4.8], [7, 4.8, 4.8], [8, 15, 5.5, snap]],
  home: [[2, 6.4, 6.4], [1, 4.8, 4.8]],
};
export const WIND = CLIP.wind.reduce((s, q) => s + q[1], 0);
/** ท่าทางทั้งตัวแต่ละเฟรม: เอน (บวก = หงายหลัง) ยืดกว้าง ยืดสูง รอบเท้า */
const ROOT = [0, [0, 1, 1], [0.025, 1.01, 0.985], [0.075, 1.02, 0.99], [-0.075, 1.035, 0.965], [-0.02, 0.99, 1.01], [0.01, 1, 1], [0.02, 1.01, 0.985], [0.045, 1, 1.005]];
const STEP = [0, 1, 0.8, 0.45, 0.3, 0.5, 0.75, 0.85, 0.6];          // ก้าวเท้าแรงแค่ไหน (ถอยหลังนำหน้าน้องตลอด)

// สีหน้าที่วาดเพิ่ม (face-life.js): สีเส้น/ในปากตามไฟล์
const SKIN = { line: INK, lw: 4.6, dark: '#ae302a', tongue: '#f97778' };

const FR = {};
let loading = null;
export const actReady = () => [1, 2, 3, 4, 5, 6, 7, 8].every((n) => FR[n]);
export const loadAct = () => (loading ??= bakeAll().catch((e) => { loading = null; throw e; }));
async function bakeAll() {
  const same = new Map();          // หมวก ตัว เท้า เหมือนกันหลายเฟรม → ใช้ภาพเดียวร่วมกัน
  await Promise.all([1, 2, 3, 4, 5, 6, 7, 8].map(async (n) => {
    const id = `frame_0${n}`, svg = await openSoft(text, id), [tx, ty] = placed(svg.querySelector('#' + id).getAttribute('transform')), box = [BOX[0] + tx, BOX[1] + ty, BOX[2], BOX[3]], f = { img: {}, eyes: [] };
    await Promise.all(Object.entries(PARTS).map(async ([p, ids]) => {
      const show = ids.map((v) => `${id}_${n === 4 && v === 'mouth' ? 'puffed_cheek' : v}`), key = show.map((v) => svg.querySelector('#' + v).outerHTML).join('').replaceAll(id, '');
      if (!same.has(key)) same.set(key, bakePart(svg, { show, box, k: 0.94, trim: true }).then((q) => ({ ...q, x: q.x - tx, y: q.y - ty }))); f.img[p] = await same.get(key);
    }));
    f.eyes = ['l', 'r'].map((s, i) => {
      const el = svg.querySelector(`#${id}_eye_${s}`); if (n === 4) return { mid: SHUT[i], shut: new Path2D(el.querySelector('path').getAttribute('d')) };
      const oval = (q) => { const v = (k) => +q.getAttribute(k), p = new Path2D(); p.ellipse(v('cx'), v('cy'), v('rx'), v('ry'), nums1(q.getAttribute('transform')), 0, TAU); return { p, x: v('cx'), y: v('cy') }; }, [w, iris, dot] = [...el.querySelectorAll('ellipse')].map(oval), brow = el.querySelector('path[stroke]');
      return { mid: [w.x, w.y], box: { x: w.x, y: w.y + 2, w: 18, h: 18, rot: i ? -0.12 : 0.14, path: w.p }, white: w.p, iris: iris.p, dot: dot.p, off: iris.x - w.x, go: i ? 6 : 4.6, lid: new Path2D(el.querySelector('clipPath path').getAttribute('d')), brow: new Path2D(brow.getAttribute('d')), bw: +brow.getAttribute('stroke-width') };
    });
    if (n !== 4) pinEyes(f.eyes.map((e) => e.box), { sly: 0.16, thick: 1.25, dy: 0.34 });
    const q = f.img.mouth; f.lip = { x: q.x + q.w / 2, y: q.y + 4, w: Math.max(16, q.w / 2) * 1.2, rot: -0.04, own: true };
    FR[n] = f;          // ครบทุกชิ้นแล้วค่อยให้วาด
  }));
}
const nums1 = (v) => (+/rotate\((-?[\d.]+)/.exec(v || '')?.[1] || 0) * Math.PI / 180;

/**
 * ท่าของเฟรม n · t = นาฬิกาเดินตลอด · v = อยู่ในเฟรมนี้มานานเท่าไหร่
 * o: walk ก้าวเท้า · swell 0..1 สูดลมตัวพอง (big = รอบโมโห) · raise ชูแตรขึ้นก่อนเป่า · aim องศาแตร · jam 0..1 แตรสั่นอัดแน่น · ha 0..1 หัวเราะแรง · rage 0..1 โมโห
 */
function pose(n, t, v, o) {
  const rage = o.rage || 0, walk = (o.walk || 0) * STEP[n] + rage * 1.1, u = t * (rage ? 0.52 : 0.36), s = sin(u), h = Math.abs(s) * walk, b = sin(t * 0.08), g = o.swell || 0, big = o.big ? 1.75 : 1, jam = o.jam || 0;
  const hit = n === 4 ? sin(clamp(v / 12) * Math.PI) : 0, buzz = (n === 4 ? sin(t * 2.1) * (0.011 + jam * 0.03) : 0) + sin(t * 1.3) * 0.009 * g * (big - 0.4) + sin(t * 1.5) * 0.016 * rage, ha = n === 8 ? Math.abs(sin(v * 0.34)) * (0.42 + 0.58 * (o.ha || 0)) : 0, lift = n === 1 ? sin(clamp(v / 10) * Math.PI) * (o.raise || 0) : 0;
  const [r0, w0, h0] = ROOT[n], z = 0.12 * g * big, hat = turn(263, 172, { rot: b * 0.012 + sin(u * 2 - 0.8) * 0.02 * walk + 0.05 * hit + buzz + ha * 0.02, dy: -h * 4 - ha * 6 - hit * 5 - lift * 4 });
  const step = (x, y, q) => turn(x, y, { rot: q * s * 0.32 * walk, dy: -Math.max(0, q * cos(u)) * 18 * walk });
  const hold = n === 1 || n === 2 ? turn(118, 288, { rot: b * 0.03 + sin(u - 0.6) * 0.07 * walk - lift * 0.1 + sin(t * 0.9) * 0.2 * rage, dy: -lift * 17 }) : n >= 6 ? turn(118, 278, { rot: sin(t * 0.17) * 0.07 + ha * 0.07 + sin(u - 0.6) * 0.05 * walk, dy: ha * 2 }) : null;
  const lips = (o.aim || 0) * (n === 3 ? ease(clamp(v / 8)) : n === 4 ? 1 : 0.3) + buzz * 1.6, blow = hold || turn(...LIPS, { rot: lips }), horn = hold || turn(...LIPS, { rot: lips, sx: 1 + 0.1 * hit, sy: 1 + 0.18 * hit + jam * (0.16 + sin(t * 1.4) * 0.08) });
  const mouth = n === 3 ? 1 + g * 0.3 + sin(t * 0.8) * 0.1 : n === 4 ? mix(1.12, 0.94, clamp(v / 18)) + 0.1 * jam + sin(t * 1.7) * 0.03 : 1;
  return {
    n, root: [r0 + s * 0.035 * walk + buzz, w0 * (1 + z) * (1 + 0.04 * hit), h0 * (1 + z * 0.72) * (1 - 0.03 * ha + b * 0.008) * (1 + lift * 0.035)], up: h * 9 + lift * 5,
    m: {
      cape: turn(272, 198, { rot: sin(t * 0.11) * 0.025 - 0.05 * walk + 0.17 * hit + 0.06 * g, sy: 1 + sin(t * 0.17) * 0.015 }), footL: step(175, 325, 1), footR: step(279, 322, -1), stem: hat, hat, leaf: mul(hat, turn(312, 98, { rot: sin(t * 0.13) * 0.05 + 0.2 * hit + ha * 0.07 })),
      body: ONE, eyes: turn(228, 210, { dy: -ha * 2 }), mouth: turn(...MOUTH[n], { sx: mouth, sy: mouth * (1 + ha * 0.26) }), horn, handL: blow,
      handR: n >= 3 && n <= 5 ? blow : n >= 7 ? turn(300, 292, { rot: sin(t * 0.27) * 0.12 - ha * 0.1, dy: -ha * 5 }) : turn(318, 292, { rot: b * 0.03 + sin(t * 0.8) * 0.08 * rage }),
    },
  };
}

/** จุดยึดตอนเชื่อมท่า: ชิ้นที่ติดตัว = จุดเดิมทุกเฟรม · มือ ปาก เท้า = กลางชิ้น · แตร = มือที่จับ */
const FIX = { cape: [272, 198], stem: [263, 172], hat: [263, 172], leaf: [312, 98], body: [230, 250] };
const pin = (n, p) => { if (FIX[p]) return FIX[p]; const q = FR[n].img[p === 'horn' ? 'handL' : p]; return [q.x + q.w / 2, q.y + q.h / 2]; }, spin = (m) => Math.atan2(m[1], m[0]);
/** ภาพเชื่อมจากท่า A ไป B: ชิ้นเลื่อนตามจุดยึด (แตรยึดที่มือ) แล้วหมุนตามกัน สลับภาพกลางทาง · k เกิน 1 ได้ (สะบัดเลยแล้วเด้งกลับ) */
function paint(c, A, B, k, o, over) {
  const swap = Math.min(1, k) >= (over ? 0.34 : 0.5), P = swap ? B : A, f = FR[P.n], r = A.root.map((v, i) => mix(v, B.root[i], k)), up = mix(A.up, B.up, k), arc = A === B ? 0 : sin(clamp(k) * Math.PI);
  c.translate(0, -up);
  for (const p of ORDER) {
    c.save(); if (p !== 'footL' && p !== 'footR') { c.translate(...AT); c.rotate(r[0]); c.scale(r[1], r[2]); c.translate(-AT[0], -AT[1]); }          // เท้าไม่เอนตามตัว
    if (p === 'eyes') eyes(c, A, B, k, o);
    else if (A === B) { c.transform(...P.m[p]); if (p !== 'mouth') put(c, f.img[p]); else if (!o.rage) mouthLife(c, f.lip, o.face, SKIN, () => put(c, f.img[p])); }
    else {
      const a = at(A.m[p], ...pin(A.n, p)), b = at(B.m[p], ...pin(B.n, p)), w = swap ? b : a, x = mix(a[0], b[0], k), y = mix(a[1], b[1], k), H = p === 'horn', q = H ? [HORN[A.n], HORN[B.n], HORN[P.n]] : [ONE, ONE, ONE].map(() => [0, 1]);
      const rot = mix(q[0][0] + spin(A.m[p]), q[1][0] + spin(B.m[p]), k) - q[2][0] - spin(P.m[p]), len = mix(q[0][1], q[1][1], clamp(k)) / q[2][1], puff = p === 'mouth' && (A.n === 4 || B.n === 4) ? (P.n === 4 ? mix(0.45, 1, P === B ? clamp(k) : 1 - clamp(k)) : 1) : 1;
      c.translate(x, y - (H || p === 'handL' || p === 'handR' ? arc * 5 : 0)); c.rotate(rot); c.scale(len * puff, len * puff); c.translate(-w[0], -w[1]); c.transform(...P.m[p]); if (p === 'mouth') mouthLife(c, f.lip, o.face, SKIN, () => put(c, f.img[p])); else put(c, f.img[p]);
    }
    if (p === 'body') { const red = Math.max(o.rage || 0, o.big ? (o.swell || 0) * 0.9 : 0); if (red > 0.02) blush(c, red); }
    if (p === 'mouth' && o.rage) grit(c, o.t);
    c.restore();
  }
  if (o.rage) fume(c, o.rage, o.t);
}
/** ตา: ตาดำเลื่อนไปหาน้องในกรอบเปลือกตา · ลืม ↔ หลับปี๋ เปลี่ยนตอนหรี่ลงสุด · โมโห = คิ้วกดลง */
function eyes(c, A, B, k, o) {
  const P = k < 0.5 ? A : B, frown = o.rage || 0; c.transform(...P.m.eyes);
  FR[P.n].eyes.forEach((e, i) => {
    const a = FR[A.n].eyes[i].mid, b = FR[B.n].eyes[i].mid, shut = (A.n === 4) !== (B.n === 4), wink = shut ? Math.max(P.n === 4 ? 0.4 : 0.16, Math.abs(1 - 2 * clamp(k))) : 1; c.save(); c.translate(mix(a[0], b[0], clamp(k)), mix(a[1], b[1], clamp(k))); c.scale(1, wink); c.translate(-e.mid[0], -e.mid[1]);
    if (e.shut) { c.fillStyle = INK; c.fill(e.shut); }
    else {
      eyeLife(c, e.box, i, o.face, SKIN, () => { c.save(); c.clip(e.lid); c.fillStyle = '#fff'; c.fill(e.white); c.clip(e.white); if (o.look) c.translate(o.look[0] * e.go - e.off, o.look[1] * 3); c.fillStyle = '#431204'; c.fill(e.iris); c.fillStyle = '#fff'; c.fill(e.dot); c.restore(); });
      c.strokeStyle = INK; c.lineWidth = e.bw; c.lineCap = 'round'; if (frown) { c.translate(e.mid[0], e.mid[1] + frown * 4); c.rotate((i ? -1 : 1) * frown * 0.07); c.translate(-e.mid[0], -e.mid[1]); }
      const joy = o.face?.bend < 0 ? Math.min(o.face.l, o.face.r) : 0; if (joy) { const [x, y] = [e.mid[0], e.mid[1] - 20]; c.translate(x, y - joy * 3); c.rotate((i ? 0.06 : -0.34) * joy); c.translate(-x, -y); }          // หัวเราะ = คิ้วคลายความดุ
      c.stroke(e.brow);
    }
    c.restore();
  });
}
/** หน้าแดง */
function blush(c, k) { const g = c.createRadialGradient(236, 217, 14, 236, 217, 84); g.addColorStop(0, `rgba(255,70,40,${0.5 * k})`); g.addColorStop(0.7, `rgba(255,84,44,${0.3 * k})`); g.addColorStop(1, 'rgba(255,90,50,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(236, 217, 80, 64, 0.08, 0, TAU); c.fill(); }
/** กัดฟัน */
function grit(c, t) { const s = sin(t * 0.9) * 2; c.translate(228, 242 + s * 0.4); c.scale(0.73, 0.73); c.beginPath(); c.moveTo(-32, 6); c.quadraticCurveTo(0, -20, 34, 0); c.quadraticCurveTo(36, 16, 22, 17); c.quadraticCurveTo(0, 5, -22, 21); c.quadraticCurveTo(-36, 20, -32, 6); c.closePath(); c.fillStyle = '#fffdf2'; c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = c.lineCap = 'round'; c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(-14, -3); c.lineTo(-10, 13); c.moveTo(6, -9); c.lineTo(7, 9); c.moveTo(22, -5); c.lineTo(20, 11); c.stroke(); }
const VEIN = new Path2D('M-8 -30 Q -6 -8 -30 -8 M8 -30 Q 6 -8 30 -8 M-8 30 Q -6 8 -30 8 M8 30 Q 6 8 30 8');
/** ควันพุ่งข้างหมวก + เส้นเลือดปูด */
function fume(c, k, t) {
  for (const [x, y, f, seed] of [[202, 88, -1, 0], [386, 168, 1, 0.5]]) for (let i = 0; i < 3; i++) { const q = (t * 0.03 + i / 3 + seed) % 1, r = 18 * sin(q * Math.PI) * k; if (r < 2.4) continue; c.save(); c.translate(x + f * q * 61, y - q * 44); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.arc(r * 0.9 * f, -r * 0.3, r * 0.72, 0, TAU); c.fillStyle = c.strokeStyle = INK; c.lineWidth = 6.6; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.beginPath(); c.arc(r * 0.9 * f, -r * 0.3, r * 0.72, 0, TAU); c.fill(); c.restore(); }
  const v = 0.73 * k * (1 + sin(t * 0.4) * 0.12); c.save(); c.translate(306, 141); c.scale(v, v); c.rotate(0.2); c.lineCap = 'round'; for (const [col, w] of [[INK, 21], ['#FF5140', 10]]) { c.strokeStyle = col; c.lineWidth = w; c.stroke(VEIN); } c.restore();
}

/** ช่วงของคลิปที่เวลา u → [เฟรมก่อน, แถวใน CLIP, เวลาในเฟรมนี้] */
function find(clip, u, from) { const list = CLIP[clip]; let t0 = 0; for (const q of list) { if (u < t0 + q[1] || q === list[list.length - 1]) return [from, q, Math.max(0, u - t0)]; from = q[0]; t0 += q[1]; } }
/** กำลังอยู่เฟรมไหน (ใช้ต่อคลิปถัดไปให้เนียน) */
export const frameAt = ({ clip, u, from }) => find(clip, u, from)[1][0];
/** อยู่ในเฟรมนี้มานานเท่าไหร่ (ใช้คลายหน้ากวนต่อจากคลิปก่อน) */
export const heldAt = ({ clip, u, from }) => find(clip, u, from)[2];
/** หน้าตอนนี้: ยืน (1) กับยิ้มเยาะ (8) ทำหน้ากวน · สูดลม/โมโหคลายหน้าก่อน · เฟรมเป่าไม่ยุ่ง */
function mien(p, n, v, u, k, o) {
  if (o.mood == null) return null; const w = (1 - clamp((o.swell || 0) * 3)) * (1 - (o.rage || 0));
  if (n === 1) return faceAt('sly', o.t, o.mood, w * k); if (n === 8) return faceAt('brag', v, o.mood, clamp(k)); if (k >= 1) return null;
  return p === 1 ? faceAt('sly', o.t, o.mood, w * (1 - k)) : p === 8 ? faceAt('brag', (o.was || 0) + u, o.mood, 1 - k) : null;
}
/** วาดที่จุดกำเนิดของแคนวาส (เท้ากลางตัว) ขนาดหน่วยไฟล์ · from = เฟรมที่ค้างอยู่ก่อนเริ่มคลิป · mood = เลขประจำตัว เปิดสีหน้ามีชีวิต (was = heldAt ของคลิปก่อน) · o ดู pose() */
export function drawAct(c, { clip = 'stand', u = 0, from = 1, t = 0, ...rest }) {
  if (!actReady()) return; const o = { ...rest, t }, [p, [n, , blend, curve], v] = find(clip, u, from), k = p === n ? 1 : clamp(v / blend), B = pose(n, t, v, o); o.face = mien(p, n, v, u, k, o);
  c.save(); if (o.face?.nod) c.scale(1 + o.face.nod * 0.02, 1 - o.face.nod * 0.035); c.translate(-AT[0], -AT[1]); if (k >= 1) paint(c, B, B, 1, o); else paint(c, pose(p, t, 99, o), B, (curve || ease)(k), o, !!curve); c.restore();
}
export const ACT_K = K;
/** วนโชว์ทั้งชุดตามเวลาจริง (หน้าทดลอง): เตรียมเป่า → เป่า → ลดแตร → ยิ้มเยาะ → กลับไปยืน · คืนค่าสำหรับ drawAct */
export const SHOW = 150;
export function showAt(t) { const u = t % SHOW, a = 30, b = a + WIND, d = b + 74; return u < a ? { clip: 'home', u, from: 8 } : u < b ? { clip: 'wind', u: u - a, from: 1, raise: 1, swell: ease((u - a) / WIND) } : u < d ? { clip: 'blow', u: u - b, from: 3, swell: 1 - ease(clamp((u - b) / 10)), ha: 0.4 } : { clip: 'home', u: u - d, from: 8 }; }
/** ปากแตรตอนเป่า เทียบเท้ากลางตัว (หน่วยเกม) */
export const bellAt = (aim = 0, s = 1) => { const x = BELL[0] - LIPS[0], y = BELL[1] - LIPS[1]; return [(LIPS[0] + x * cos(aim) - y * sin(aim) - AT[0]) * K * s, (LIPS[1] + x * sin(aim) + y * cos(aim) - AT[1]) * K * s]; };
/** ปากตอนสูดลม เทียบเท้ากลางตัว */
export const mouthAt = (s = 1) => [(MOUTH[3][0] - AT[0]) * K * s, (MOUTH[3][1] - AT[1]) * K * s];
