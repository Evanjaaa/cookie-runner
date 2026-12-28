/**
 * ต้นกล้วยเวทมนตร์ (มินิเกม Banana Star Shuffle ด่าน 1 · ผู้ใช้ยืนยันแบบ 28 ธ.ค. 2026)
 *
 * เส้นทุกเส้นมาจากต้นแบบ 6 ท่าใน art/banana-sunshine-meadow/magic-banana/draw.mjs
 * แต่ละท่าเก็บเป็นชุดตัวเลข (ขอบลำต้น · ยอด · หน้า) จึงไหลจากท่าหนึ่งไปอีกท่าได้ต่อเนื่อง
 * ใบมือ = ก้าน + เส้นกลางใบ เก็บเป็นมุมงอทีละช่วง โคนยึดกับขอบลำต้นทุกเฟรม
 * เปลี่ยนท่าแล้วใบแกว่งแบบแขน จึงไม่มีจังหวะที่ใบหลุดจากต้น (ผู้ใช้สั่งแก้ 28 ธ.ค.)
 * หน้าหลัก: ตาเฉียงเจ้าเล่ห์ + ปากเล็กแบบท่าตะครุบดาวของต้นแบบ (ผู้ใช้เลือก 28 ธ.ค. · แบบแยกเขี้ยวน่ากลัวเกินไป)
 * สีหน้าอื่นตามอารมณ์ของช็อตอยู่ใน LOOKS ใช้ตาเฉียงกับปากชุดเดียวกันเป็นฐาน (ผู้ใช้ขอเพิ่ม 28 ธ.ค.)
 *
 *   const tr = createTree('idle')
 *   poseTree(tr, 'catch', 8)          // เปลี่ยนท่าใน 8 เฟรม
 *   stepTree(tr, dt)                  // เดินเวลา (เฟรม)
 *   drawMagicBanana(ctx, x, groundY, s, tr)
 *
 * พิกัดของแบบ: กลางโคนต้น = (0, 468) · ต้นสูงราว 450 หน่วย
 */
const TAU = Math.PI * 2;
export const TREE_BASE = 468;

// ═════════ เส้นจากไฟล์ SVG (คำสั่ง M L C Q Z ตัวใหญ่) ═════════
function parse(d) {
  const out = [];
  for (const [, op, args] of d.matchAll(/([MLCQZ])([^MLCQZ]*)/g)) {
    const n = (args.match(/-?\d*\.?\d+/g) || []).map(Number), w = { M: 2, L: 2, C: 6, Q: 4, Z: 0 }[op];
    if (!w) { out.push([op]); continue; }
    for (let i = 0; i < n.length; i += w) out.push([op, ...n.slice(i, i + w)]);
  }
  return out;
}
function trace(c, cmds) {
  for (const k of cmds) {
    if (k[0] === 'M') c.moveTo(k[1], k[2]);
    else if (k[0] === 'L') c.lineTo(k[1], k[2]);
    else if (k[0] === 'C') c.bezierCurveTo(k[1], k[2], k[3], k[4], k[5], k[6]);
    else if (k[0] === 'Q') c.quadraticCurveTo(k[1], k[2], k[3], k[4]);
    else c.closePath();
  }
}
/** เส้นโค้ง → จุดถี่ ๆ (ใช้หากรอบของไล่สี และใช้เทียบรูปทรงระหว่างท่า) */
function flatten(cmds, n = 14) {
  const pts = [];
  let x = 0, y = 0;
  for (const k of cmds) {
    if (k[0] === 'Z') continue;
    const e = k.length;
    if (k[0] === 'M' || k[0] === 'L') pts.push([k[1], k[2]]);
    else for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      if (k[0] === 'Q') pts.push([u * u * x + 2 * u * t * k[1] + t * t * k[3], u * u * y + 2 * u * t * k[2] + t * t * k[4]]);
      else pts.push([u ** 3 * x + 3 * u * u * t * k[1] + 3 * u * t * t * k[3] + t ** 3 * k[5], u ** 3 * y + 3 * u * u * t * k[2] + 3 * u * t * t * k[4] + t ** 3 * k[6]]);
    }
    x = k[e - 2]; y = k[e - 1];
  }
  return pts;
}
function boxOf(pts) {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const [x, y] of pts) { if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; }
  return [a, b, c - a || 1, d - b || 1];
}
const shape = (d) => { const cmds = parse(d); return { cmds, box: boxOf(flatten(cmds)) }; };

// ═════════ สี (ไล่สีในกรอบ 0..1 ของชิ้น เหมือนใน SVG) ═════════
const INK = '#3d2409', FACE = '#492505', SEAM = '#a85d1c', SHADE = '#b9601f80', LINE = 8, OCHRE = '#7b4518';
let PEN = null;
const pen = () => (PEN ||= document.createElement('canvas').getContext('2d'));
const lin = (x, y, ...cs) => { const g = pen().createLinearGradient(0, 0, x, y); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); return g; };
const rad = (x, y, r, a, b, c) => { const g = pen().createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, a); g.addColorStop(0.7, b); g.addColorStop(1, c); return g; };
const MAKE = {
  apple: () => rad(0.36, 0.25, 0.92, '#c6e626', '#adda16', '#94c308'),
  light: () => lin(0, 1, '#d1eb33', '#b1dc18', '#a3d311'),
  palm: () => lin(0, 1, '#a9cc0b', '#749405'),
  fold: () => lin(0, 1, '#bae020', '#719508'),
  skin: () => lin(1, 0, '#e89b36', '#ffb948', '#ffbd52', '#f7aa3b'),
  fruit: () => lin(0, 1, '#ffd127', '#ffeb28', '#ffd30a'),
  earth: () => lin(0, 1, '#bf8348', '#aa6933'),
  dust: () => lin(0, 1, '#fff2bf', '#ffd598'),
};
const INKS = {};
const ink = (k) => (MAKE[k] ? (INKS[k] ||= MAKE[k]()) : k);
function flood(c, box, paint) {
  if (!MAKE[paint]) { c.fillStyle = paint; c.fill(); return; }
  c.save(); c.transform(box[2], 0, 0, box[3], box[0], box[1]); c.fillStyle = ink(paint); c.fill(); c.restore();
}
function put(c, s, paint, line = null, w = LINE) {
  c.beginPath(); trace(c, s.cmds);
  if (paint) flood(c, s.box, paint);
  if (line) { c.strokeStyle = line; c.lineWidth = w; c.stroke(); }
}
const leafy = (d, paint = 'apple', w = LINE) => [shape(d), paint, INK, w];
const tint = (d, paint) => [shape(d), paint];
const paintAll = (c, list) => { for (const l of list) put(c, ...l); };

// ═════════ ชิ้นที่ทุกท่าใช้ร่วมกัน ═════════
const ART = {
  bunch: [
    leafy('M-26 -24Q13 -41 31 -12C48 17 24 49 5 39Q-2 36 -8 38Q-40 43 -43 19C-64 13 -60 -17 -46 -13Q-35 -9 -26 -24Z', 'fruit', 7),
    tint('M-49 -10C-18 -2 -23 -37 9 -24L28 -14Q-1 -22 -26 -10Q-38 -5 -49 -10', '#eda30e'),
    tint('M-53 5Q-39 15 -30 6Q-37 16 -46 14M-38 22Q-14 34 3 7Q-6 34 -26 33M-7 36Q20 30 31 4Q26 28 10 36Z', '#f7b305'),
    tint('M-45 13Q-13 9 -4 -27L2 -27C-4 0 -21 14 -42 18ZM-9 34Q15 13 11 -27L16 -25Q23 12 -3 36Z', '#cf8616'),
    tint('M-47 -5Q-36 -1 -28 -7Q-37 1 -47 -1M-28 23Q-11 23 1 3Q-9 25 -28 23', '#fff569')],
  mouth: [
    [shape('M-11 -4Q-11 -6 -8 -5Q0 -1 10 -5Q13 -5 11 -1Q8 16 0 16Q-10 15 -11 -4Z'), '#702310', FACE, 3.2],
    tint('M-8 1Q0 0 6 7Q1 18 -5 10Q-8 5 -8 1', '#f87b6a')],
  mound: [
    tint('M-150 6Q-146 -6 -129 0Q-123 -14 -104 -10C-94 -27 -62 -26 -44 -10Q-19 -26 14 -11Q30 -21 45 -15C57 -34 92 -29 101 -14Q120 -17 126 -5Q141 -9 149 4C145 12 116 3 110 8Q97 11 48 9C28 15 -8 4 -35 10Q-54 12 -78 9Q-98 14 -109 8L-149 8Z', 'earth'),
    tint('M-150 6Q-147 -6 -129 -3Q-123 -18 -105 -14C-90 -36 -60 -28 -44 -16Q-18 -32 14 -16Q28 -26 44 -20C57 -39 92 -33 102 -18Q120 -20 127 -8Q142 -10 149 4Q142 -6 123 -2Q117 -15 99 -11Q73 -38 49 -15L54 -10Q33 -22 14 -8Q-20 -26 -51 -5L-47 -11Q-75 -36 -100 -9L-98 -7Q-118 -15 -126 4Q-140 -1 -150 6', OCHRE)],
  chip: [
    [shape('M-12 -2C-9 -16 15 -9 13 2Q13 11 -3 8Q-14 8 -12 -2Z'), 'earth', OCHRE, 3.1],
    tint('M-10 -4Q-4 -13 8 -5Q-1 -9 -10 -1', '#dda666')],
  puff: [
    [shape('M-35 28C-70 39 -88 17 -75 -3C-101 -25 -49 -62 -35 -28Q-33 -23 -35 -17Q-14 -22 -12 1Q14 5 -3 27Z'), 'dust', '#b3783c', 5]],
  collar: shape('M-46 -8Q0 -3 43 -9Q26 -2 38 21C22 2 -33 -1 -48 29Z'),
  rim: shape('M-49 -6Q0 3 47 -8Q37 10 0 9Q-39 7 -49 -6'),
  ring: shape('M-58 -8Q-5 11 58 -8L59 -1Q2 20 -60 -1Z'),
  wave: shape('M0 0C8 12 -10 13 -2 25Q2 38 -2 52'),
  eye: shape('M-11 -1Q-8 -6 9 -14C13 0 10 15 1 15Q-9 15 -11 -1Z'),
  frown: shape('M-11 3Q-1 -9 11 3'),
};

// ═════════ 6 ท่า ═════════
// arms: y = ระดับโคนก้านบนขอบลำต้น · in = โคนลึกเข้าไปในต้น · ang = มุมของเส้นกลางใบ [ระยะ 0..1, องศา]
//       (0 = ชี้ออกข้างต้น · บวก = ลงล่าง) · len ยาว · w ครึ่งความกว้าง
//       โคนใบมืออยู่หลังลำต้นทุกท่า (ผู้ใช้สั่ง 28 ธ.ค.) · ท่ากอด: ก้านออกจากหลังต้น อ้อมข้าง แล้วแผ่นใบโอบมาด้านหน้า (ดู wraps())
const HIDE = { y: 372, in: 44, ang: [[0, 6], [1, 30]], len: 26, w: 7 }, NONE = { L: HIDE, R: HIDE };
const SPREAD = { y: 338, in: 16, ang: [[0, -34], [0.45, -6], [1, 36]], len: 210, w: 49 };
const HUG_L = { y: 338, in: 16, ang: [[0, 10], [0.2, 32], [0.45, 150], [1, 194]], len: 268, w: 40 }, HUG_R = { ...HUG_L, len: 252, w: 39 };        // โอบกอดดาวไว้หน้าอก
const RAW = {
  emerge: {
    body: 'M-83 462C-71 396 -76 398 -57 346Q-49 324 -50 313L47 311C32 339 72 334 69 465',
    neck: [3, 320, 0], rings: [[1, 361, 0.96, 0.82, -3, 1], [0, 425, 1, 1, 0, 1], [0, 455, 1.1, 1, 0, 0]], bark: 0,
    face: [12, 394, -3, 0.96], look: 'mean', crown: [4, 320, 0.99, 1, -1, 0.94, 0], bed: [1.06, 1.48], arms: NONE,
  },
  idle: {
    body: 'M-79 464Q-61 391 -58 337Q-61 296 -47 249Q-43 234 -47 223L46 223Q37 231 49 252Q61 286 59 335Q62 394 76 465',
    neck: [5, 229, 0], rings: [[1, 266, 0.87, 0.54, 3, 1], [1, 345, 1, 1, 0, 1], [0, 399, 1.1, 1, 0, 1]], bark: 1,
    face: [5, 295, 0, 1], look: 'mean', crown: [6, 229, 1, 1, 1, 1, 0], bed: [1, 1],
    arms: { L: SPREAD, R: SPREAD },
  },
  catch: {
    body: 'M-93 465Q-81 412 -67 357Q-77 317 -63 273Q-50 244 -50 226L38 226Q30 240 45 258Q74 322 57 355L64 465',
    neck: [-6, 236, 0], rings: [[-3, 273, 0.91, 0.78, 0, 1], [-4, 352, 1, 1, 0, 1], [-10, 425, 1.2, 1, 0, 0]], bark: 0,
    face: [4, 302, -5, 0.98], look: 'mean', crown: [-5, 234, 1, 1, 3, 0.99, 9], bed: [0.98, 0.81],
    arms: { L: { y: 338, in: 16, ang: [[0, 4], [0.5, 36], [1, 74]], len: 184, w: 44 }, R: { y: 356, in: 16, ang: [[0, 56], [0.36, -26], [1, -178]], len: 272, w: 42 } },
  },
  dash: {
    body: 'M-88 456Q-57 398 -40 337Q-28 290 -9 251L-7 239L73 242Q71 252 82 275Q94 311 75 351L29 465',
    neck: [36, 241, 5], rings: [[33, 273, 0.81, 0.64, 6, 1], [13, 357, 0.9, 1, 10, 1], [-6, 406, 0.96, 1, 17, 1]], bark: 0,
    face: [32, 302, 5, 0.9], look: 'mean', crown: [38, 243, 0.91, 0.97, -1, 0.98, 2], bed: [0.97, 1.02],
    arms: { L: { y: 344, in: 16, ang: [[0, 2], [0.5, 10], [1, 34]], len: 186, w: 42 }, R: { y: 340, in: 16, ang: [[0, 34], [0.4, 74], [1, 98]], len: 146, w: 38 } },
  },
  reveal: {
    body: 'M-85 464Q-70 412 -59 355Q-57 272 -42 251Q-39 242 -40 229L55 229Q45 236 64 266Q94 319 64 356L69 461',
    neck: [10, 234, 0], rings: [[11, 268, 0.95, 0.64, 0, 1], [6, 352, 1.16, 1, 0, 1], [0, 401, 1.17, 1, 0, 1]], bark: 1,
    face: [12, 292, -8, 1.01], look: 'sulk', crown: [9, 235, 0.99, 0.99, -2, 0.82, -6], bed: [1, 0.92],
    arms: { L: { y: 340, in: 16, ang: [[0, -34], [0.5, 4], [1, 44]], len: 186, w: 44 }, R: { y: 352, in: 16, ang: [[0, -22], [0.5, -14], [1, -34]], len: 214, w: 48 } },
  },
  angry: {
    body: 'M-83 464Q-63 393 -63 347L-45 272Q-40 253 -47 254L51 250Q42 258 54 282Q73 331 76 458',
    neck: [7, 260, 0], rings: [[5, 302, 0.98, 0.88, 0, 1], [3, 365, 1, 1, 0, 1], [0, 420, 1.1, 1, 0, 0]], bark: 0,
    face: [10, 331, -2, 0.94], look: 'angry', crown: [8, 261, 1, 0.96, -2, 0.92, 0], bed: [1.13, 1.12],
    arms: { L: { y: 368, in: 16, ang: [[0, -26], [0.45, -46], [1, 8]], len: 192, w: 45 }, R: { y: 366, in: 16, ang: [[0, -28], [0.45, -48], [1, 6]], len: 196, w: 45 } },
  },
};

// ═════════ ท่า → ชุดตัวเลขเรียงแถวเดียว ═════════
const NB = 16, NA = 25;           // จุดต่อขอบลำต้นหนึ่งข้าง / มุมต่อเส้นกลางใบหนึ่งใบ
const AW = NA + 4;                // มุมของเส้นกลางใบ + [y, in, len, w]
const O = { bl: 0, br: NB * 2, al: NB * 4, ar: NB * 4 + AW, neck: NB * 4 + AW * 2 };
O.rings = O.neck + 3; O.bark = O.rings + 18; O.face = O.bark + 1; O.crown = O.face + 4; O.bed = O.crown + 7;
const SIZE = O.bed + 2;

function along(pts, n) {
  const acc = [0];
  for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const out = [], all = acc[acc.length - 1];
  for (let i = 0, j = 0; i < n; i++) {
    const at = (all * i) / (n - 1);
    while (j < acc.length - 2 && acc[j + 1] < at) j++;
    const k = (at - acc[j]) / (acc[j + 1] - acc[j] || 1);
    out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * k, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * k]);
  }
  return out;
}
/** จุดกำหนดมุม → มุมทีละช่วง (โค้งนุ่มระหว่างจุด) */
function armNums(a) {
  const out = [], q = a.ang;
  for (let i = 0; i < NA; i++) {
    const t = i / (NA - 1); let j = 0; while (j < q.length - 2 && q[j + 1][0] < t) j++;
    out.push(q[j][1] + (q[j + 1][1] - q[j][1]) * ((t - q[j][0]) / (q[j + 1][0] - q[j][0])));
  }
  for (let n = 0; n < 3; n++) for (let i = 1; i < NA - 1; i++) out[i] = (out[i - 1] + out[i] * 2 + out[i + 1]) / 4;
  return [...out.map((d) => (d * Math.PI) / 180), a.y, a.in, a.len, a.w];
}

const build = (r, look = r.look) => {
  const cmds = parse(r.body), at = cmds.findIndex((k, i) => k[0] === 'L' && Math.abs(k[1] - cmds[i - 1][cmds[i - 1].length - 2]) > 60);
  const top = cmds[at], left = flatten(cmds.slice(0, at)), right = flatten([['M', top[1], top[2]], ...cmds.slice(at + 1)]);
  const v = new Float32Array(SIZE), lay = (o, pts) => pts.forEach(([x, y], i) => { v[o + i * 2] = x; v[o + i * 2 + 1] = y; });
  lay(O.bl, along(left, NB)); lay(O.br, along(right, NB));
  v.set(armNums(r.arms.L), O.al); v.set(armNums(r.arms.R), O.ar);
  v.set([...r.neck, ...r.rings.flat(), r.bark, ...r.face, ...r.crown, ...r.bed], O.neck);
  return { v, look };
};
/** กลับซ้าย-ขวาเฉพาะใบมือ (ยอดกับเครือกล้วยอยู่ข้างเดิม ต้นจะได้ไม่ดูเป็นคนละต้น) */
function mirrorArms(p) {
  const v = p.v.slice();
  v.set(p.v.subarray(O.ar, O.ar + AW), O.al); v.set(p.v.subarray(O.al, O.al + AW), O.ar);
  return { ...p, v };
}
/** กลับทั้งลำต้นที่เอน (พุ่งไปทางซ้าย) */
function mirrorLean(p) {
  const q = mirrorArms(p), v = q.v;
  for (let i = 0; i < NB; i++) {
    // ขอบซ้ายไล่ล่างขึ้นบน ขอบขวาไล่บนลงล่าง → กลับลำดับตอนสลับข้าง
    const j = NB - 1 - i;
    v[O.bl + i * 2] = -p.v[O.br + j * 2]; v[O.bl + i * 2 + 1] = p.v[O.br + j * 2 + 1];
    v[O.br + i * 2] = -p.v[O.bl + j * 2]; v[O.br + i * 2 + 1] = p.v[O.bl + j * 2 + 1];
  }
  for (const o of [O.neck, O.neck + 2, O.face, O.face + 2, O.crown, O.crown + 4, O.crown + 6]) v[o] = -v[o];
  for (let i = 0; i < 3; i++) { v[O.rings + i * 6] *= -1; v[O.rings + i * 6 + 4] *= -1; }
  return q;
}
let POSES = null;
export function treePoses() {
  if (POSES) return POSES;
  POSES = {};
  for (const k of Object.keys(RAW)) POSES[k] = build(RAW[k]);
  POSES.dashL = mirrorLean(POSES.dash);
  POSES.give = mirrorArms(POSES.reveal);                       // ยื่นดาวไปทางซ้าย (ฝั่งน้องแมว)
  POSES.hug = build({ ...RAW.angry, arms: { L: HUG_L, R: HUG_R } }, 'mean');   // กอดดาวไว้หน้าอก
  // ตะครุบดาวด้วยใบมือข้างเดียว (ข้างซ้าย ฝั่งน้องแมว): เงื้อ → ยืดกางใบออกไป → งุ้มใบคว้าดาว → ดึงกลับมากอด (ท่า hug)
  const lean = (to, k, L, R) => { const p = build({ ...RAW.idle, arms: { L, R } }, 'mean'), q = POSES[to].v; for (let i = 0; i < SIZE; i++) if (i < O.al || i >= O.neck) p.v[i] += (q[i] - p.v[i]) * k; return p; };
  POSES.cock = lean('dash', 0.4, { y: 336, in: 16, ang: [[0, -30], [0.45, -62], [1, -30]], len: 214, w: 50 }, { y: 340, in: 16, ang: [[0, -8], [0.5, 16], [1, 52]], len: 200, w: 47 });
  const BACK = { y: 340, in: 16, ang: [[0, -30], [0.45, -34], [1, 14]], len: 198, w: 47 };
  POSES.lunge = lean('dashL', 0.7, { y: 340, in: 16, ang: [[0, -30], [0.5, -12], [1, 10]], len: 336, w: 62 }, BACK);
  POSES.snatch = lean('dashL', 0.6, { y: 340, in: 16, ang: [[0, -44], [0.36, -14], [0.64, 76], [1, 208]], len: 372, w: 54 }, BACK);
  POSES.sleep = { ...POSES.emerge, look: 'mean' };
  return POSES;
}

// ═════════ ตัวต้น ═════════
export function createTree(pose = 'emerge') {
  const p = treePoses()[pose];
  return {
    v: p.v.slice(), from: p.v.slice(), was: p, pose: p, name: pose, k: 1, dur: 1,
    look: p.look, blink: 0, t: 0,
    sink: 0,            // 0 = อยู่เหนือดินเต็มตัว · 1 = มุดลงไปหมด
    sq: 0,              // ยืด (+) / แบน (−) รอบโคนต้น
    sway: 0,            // เอนทั้งต้น (เฉือนตามความสูง)
    shake: 0,           // สั่น (หน่วยของแบบ)
    fold: 0,            // หุบยอดใบ 0..1 (ตอนมุดดิน)
    bed: 1,             // ขนาดกองดิน
    wind: 1,            // ใบไหว
    glow: 0,            // แสงดาวเรืองในลำต้น
    gaze: 0, gazeTo: 0, // เหลือบตา −1 ซ้าย .. 1 ขวา
    grip: 0,            // 1 = ใบซ้ายกำดาวอยู่ (ปลายใบทับหน้าดาว)
  };
}
export function poseTree(tr, name, dur = 10, look = null) {
  const p = treePoses()[name];
  tr.from.set(tr.v); tr.was = tr.pose; tr.pose = p; tr.name = name; tr.k = 0; tr.dur = Math.max(1, dur);
  lookTree(tr, look || p.look);
}
export function lookTree(tr, look) { if (tr.look === look) tr.next = null; else if (tr.next !== look) { tr.next = look; tr.blink = 1; } }
const glide = (k) => k * k * k * (k * (k * 6 - 15) + 10);          // ออกตัวนุ่ม จบนุ่ม
const LAG = 0.3;                                                   // ปลายใบตามหลังโคน
export function stepTree(tr, dt = 1) {
  tr.t += dt;
  if (tr.k < 1) {
    tr.k = Math.min(1, tr.k + dt / tr.dur);
    const e = glide(tr.k), a = tr.from, b = tr.pose.v;
    for (let i = 0; i < SIZE; i++) tr.v[i] = a[i] + (b[i] - a[i]) * e;
    // ปลายใบตามหลังโคน · ท่าที่ใบโอบ/ห้อยลง ให้ปลายม้วนนำแทน ใบจะได้อ้อมพ้นขอบต้น ไม่รูดชิดต้น
    // ท่ามุด: กางใบออกก่อนแล้วค่อยหดเข้าหลังต้น
    const tuck = tr.name === 'sleep', kA = tuck ? Math.min(1, tr.k / 0.62) : tr.k;
    for (const o of [O.al, O.ar]) {
      const curl = b[o + NA - 1] > 1.57, lag = curl ? 0.6 : LAG;
      for (let i = 0; i < NA; i++) {
        const w = i / (NA - 1), q = glide(Math.max(0, Math.min(1, kA * (1 + lag) - lag * (curl ? 1 - w : w))));
        tr.v[o + i] = a[o + i] + (b[o + i] - a[o + i]) * q;
      }
      if (tuck) { const q = glide(Math.max(0, (tr.k - 0.36) / 0.64)); for (let i = o + NA; i < o + AW; i++) tr.v[i] = a[i] + (b[i] - a[i]) * q; }
    }
  }
  tr.gaze += (tr.gazeTo - tr.gaze) * Math.min(1, 0.16 * dt);
  if (tr.blink > 0) {
    const was = tr.blink;
    tr.blink = Math.max(0, tr.blink - dt / 7);
    if (was > 0.5 && tr.blink <= 0.5 && tr.next) { tr.look = tr.next; tr.next = null; }
  } else if (Math.floor(tr.t / 150) !== Math.floor((tr.t - dt) / 150)) tr.blink = 1;
}

// ═════════ วาด ═════════
function poly(c, v, o, n, start = true) { for (let i = 0; i < n; i++) { const x = v[o + i * 2], y = v[o + i * 2 + 1]; if (start && !i) c.moveTo(x, y); else c.lineTo(x, y); } }
function rows(v, o, n) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < n; i++) { const x = v[o + i * 2], y = v[o + i * 2 + 1]; if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y; } return [a, b, c - a || 1, d - b || 1]; }
const at = (c, x, y, kx, ky, r, f) => { c.save(); c.translate(x, y); if (r) c.rotate((r * Math.PI) / 180); c.scale(kx, ky); f(); c.restore(); };

/** ขอบลำต้นที่ระดับ y */
function edgeAt(v, side, y) {
  const o = side < 0 ? O.bl : O.br;
  let best = v[o], far = 1e9;
  for (let i = 0; i < NB - 1; i++) {
    const x0 = v[o + i * 2], y0 = v[o + i * 2 + 1], x1 = v[o + i * 2 + 2], y1 = v[o + i * 2 + 3];
    if ((y - y0) * (y - y1) <= 0 && y0 !== y1) return x0 + ((x1 - x0) * (y - y0)) / (y1 - y0);
    if (Math.abs(y0 - y) < far) { far = Math.abs(y0 - y); best = x0; }
  }
  return best;
}
// ═════════ ใบกล้วย (ยอดกับใบมือใช้ตัววาดเดียวกัน) ═════════
// ลายตามใบตองจริง (ภาพอ้างอิงจากผู้ใช้ 28 ธ.ค.): ก้านกลางหนาสีอ่อน · แถบเฉียงขนานจากก้านไปริมใบ · ริมใบฉีกตามแนวแถบ
// พิกัดบนใบ = (t ระยะจากโคน 0..1, a ห่างจากก้าน 0..1) ทุกแถบและรอยฉีกใช้แนวเฉียงเดียวกันจาก at2()
const STALK = 0.13;
/** ครึ่งความกว้าง: ก้าน → แผ่นใบยาวขนาน → ปลายมน */
const wide = (t, w) => { const u = (t - STALK) / (1 - STALK), st = Math.min(9.5, w); return u <= 0 ? st : Math.max(st * (1 - u) ** 2, w * Math.sin(Math.PI * u ** 0.8) ** (0.46 + 0.34 * u * u)); };
const TEARS = [[1, 0.3, 0.5, 0.017], [1, 0.47, 0.62, 0.03], [1, 0.66, 0.46, 0.02], [-1, 0.38, 0.42, 0.018], [-1, 0.56, 0.6, 0.028], [-1, 0.73, 0.44, 0.018]];   // [ข้าง, t, ลึก, ครึ่งความกว้างร่อง]
const DARK = [[0.09, 0.06], [0.3, 0.032], [0.41, 0.058], [0.62, 0.05], [0.79, 0.028]], PALE = [[0.2, 0.042], [0.52, 0.036], [0.71, 0.024]];      // แถบ [t ที่ก้าน, ครึ่งความกว้างที่ริม]
const LEAF = { sun: ['#7cb41c', '#a9d72a', '#c6e63f'], dim: ['#4f8d1d', '#6da524', '#86b92c'] };
function leafPaths(P, tone, flat = () => 1) {
  const n = P.length - 1, last = P[n], blade = last.big > 14;
  const at2 = (t, a, s) => {
    const sl = 0.17 * Math.min(1, Math.max(0, (t - 0.05) / 0.12)) * (1 - t), q = Math.max(0, Math.min(1, t + a * sl)) * n, i = Math.min(n - 1, Math.floor(q)), k = q - i, A = P[i], B = P[i + 1];
    const w = (A.w + (B.w - A.w) * k) * a * s;
    return [A.x + (B.x - A.x) * k + (A.nx + (B.nx - A.nx) * k) * w, A.y + (B.y - A.y) * k + (A.ny + (B.ny - A.ny) * k) * w];
  };
  const body = new Path2D(), M = 40, S = []; body.moveTo(...at2(0, 1, 1));
  for (let j = 0; j <= M; j++) S.push(j / M); for (const e of [0.985, 0.993]) S.push(e); S.sort((a, b) => a - b);      // ถี่ขึ้นที่ปลายใบ ให้มน
  for (const s of [1, -1]) for (let j = 0; j < S.length; j++) {
    const t = S[s > 0 ? j : S.length - 1 - j], cutAt = blade && TEARS.find((q) => q[0] === s && Math.abs(q[1] - t) < 0.5 / M && S.every((z) => Math.abs(q[1] - z) >= Math.abs(q[1] - t) - 1e-9 && (z >= t || Math.abs(q[1] - z) > Math.abs(q[1] - t) + 1e-9)));
    if (blade && TEARS.some((q) => q[0] === s && Math.abs(q[1] - t) < q[3] && q !== cutAt)) continue;
    if (!cutAt) { body.lineTo(...at2(t, 1, s)); continue; }
    const f = flat(cutAt[1]), g = cutAt[3] * f * s;
    // ปากร่องมนนิด ๆ แล้วเรียวเข้าหาก้านตามแนวแถบ
    const p = at2(cutAt[1] - g * 1.5, 1, s), a = at2(cutAt[1] - g, 0.93, s), m = at2(cutAt[1], 1 - cutAt[2] * f, s), b = at2(cutAt[1] + g, 0.93, s), e = at2(cutAt[1] + g * 1.5, 1, s);
    body.lineTo(...p); body.quadraticCurveTo(...at2(cutAt[1] - g, 1, s), ...a); body.lineTo(...m); body.lineTo(...b); body.quadraticCurveTo(...at2(cutAt[1] + g, 1, s), ...e);
  }
  body.closePath();
  const tip = P[Math.round(n * 0.85)], g = pen().createLinearGradient(P[0].x, P[0].y, tip.x, tip.y); LEAF[tone].forEach((c, i) => g.addColorStop(i / 2, c));
  const o = { body, g, blade }; if (!blade) return o;
  // ครึ่งใบด้านล่างเข้มกว่า (ตามทิศที่ใบหันจริง)
  o.shade = new Path2D();
  for (const s of [1, -1]) {
    P.forEach((p, i) => o.shade[i ? 'lineTo' : 'moveTo'](p.x, p.y));
    for (let i = n; i >= 0; i--) { const p = P[i], k = Math.max(0, Math.min(1, s * p.ny * 2.2)) * (p.w + 4) * s; o.shade.lineTo(p.x + p.nx * k, p.y + p.ny * k); }
    o.shade.closePath();
  }
  // แถบเฉียง: เรียวที่ก้าน กว้างที่ริม · ตรงโค้งพับแคบ ๆ ไม่ลงแถบ
  const bands = (list) => {
    const q = new Path2D();
    for (const s of [1, -1]) for (const [t0, h] of list) {
      const t = t0 + (s < 0 ? 0.035 : 0), i = Math.round(t * n), A = P[Math.max(0, i - 1)], B = P[Math.min(n, i + 3)];
      if (A.dx * B.dx + A.dy * B.dy < 0.72) continue;
      q.moveTo(...at2(t, 0.04, s)); q.quadraticCurveTo(...at2(t - h * 0.55, 0.55, s), ...at2(t - h, 1.06, s)); q.lineTo(...at2(t + h, 1.06, s)); q.quadraticCurveTo(...at2(t + h * 0.35, 0.55, s), ...at2(t + 0.012, 0.04, s)); q.closePath();
    }
    return q;
  };
  o.dark = bands(DARK); o.pale = bands(PALE);
  // ก้านกลาง: หนาที่โคน เรียวที่ปลาย + เงาใต้ก้าน
  const rib = (w0, w1, dy) => { const q = new Path2D(); for (const s of [1, -1]) for (let j = 0; j <= n; j++) { const i = s > 0 ? j : n - j, p = P[i], k = (w0 + (w1 - w0) * p.t) * s; q[s > 0 && !j ? 'moveTo' : 'lineTo'](p.x + p.nx * k, p.y + p.ny * k + dy); } q.closePath(); return q; };
  o.ribShade = rib(6.8, 2.2, 2.2); o.rib = rib(5, 1.2, 0);
  return o;
}
function paintLeaf(c, o, tone) {
  c.strokeStyle = INK; c.lineWidth = LINE * 1.75; c.stroke(o.body);       // เส้นขอบก่อนแล้วถมทับ → โค้งพับไม่มีเส้นเกินข้างใน
  c.fillStyle = o.g; c.fill(o.body);
  if (!o.blade) return;
  c.save(); c.clip(o.body);
  c.fillStyle = 'rgba(38,112,26,.34)'; c.fill(o.shade);
  c.fillStyle = tone === 'dim' ? 'rgba(24,84,22,.34)' : 'rgba(46,122,24,.3)'; c.fill(o.dark);
  c.fillStyle = tone === 'dim' ? 'rgba(190,226,90,.28)' : 'rgba(232,250,132,.36)'; c.fill(o.pale);
  c.fillStyle = 'rgba(34,92,18,.55)'; c.fill(o.ribShade);
  c.fillStyle = tone === 'dim' ? '#a9cd58' : '#dff08e'; c.fill(o.rib);
  c.restore();
}
/** ใบยอด: รูปคงที่ คำนวณครั้งเดียว (เอนไหวด้วยการหมุนทั้งใบ) */
const CROWN = {
  back: { side: -1, tone: 'dim', len: 176, w: 33, ang: [[0, -36], [0.5, 2], [1, 46]] },
  rear: { side: -1, tone: 'dim', len: 196, w: 36, ang: [[0, -96], [0.45, -84], [1, -56]] },
  spear: { side: 1, tone: 'sun', len: 236, w: 45, ang: [[0, -84], [0.4, -70], [1, -40]] },
  east: { side: 1, tone: 'sun', len: 250, w: 44, ang: [[0, -58], [0.4, -28], [0.75, 14], [1, 44]] },
  west: { side: -1, tone: 'sun', len: 262, w: 45, ang: [[0, -80], [0.35, -48], [0.65, -4], [1, 42]] },
};
const CROWNED = {};
function crownLeaf(c, k) {
  const d = CROWN[k];
  if (!CROWNED[k]) {
    const q = armNums({ ...d, y: 0, in: 0 }), step = d.len / (NA - 1), pts = []; let x = 0, y = 0;
    for (let i = 0; i < NA; i++) { const dx = d.side * Math.cos(q[i]), dy = Math.sin(q[i]), t = i / (NA - 1); if (i) { x += dx * step; y += dy * step; } pts.push({ x, y, dx, dy, nx: d.side * Math.sin(q[i]), ny: -Math.cos(q[i]), w: wide(t, d.w), t, big: d.w }); }
    CROWNED[k] = leafPaths(pts, d.tone);
  }
  paintLeaf(c, CROWNED[k], d.tone);
}
/**
 * ชิ้นที่รูปคงที่ (ใบยอด เครือกล้วย) → เก็บเป็นภาพละเอียดกว่าจอ 1.5 เท่า แล้วปะแทนการวาดเส้นใหม่ทุกเฟรม
 * ขนาดบนจอเปลี่ยนนิดหน่อย (ต้นยืด/อ้อมหน้า/หลัง) ยังใช้ภาพเดิม จะได้ไม่ต้องทำใหม่กลางฉาก
 */
const STAMPS = new Map(), LASTK = {}, BOX = 300;
function stamp(c, key, draw) {
  const m = c.getTransform(), z = Math.hypot(m.b, m.d), was = LASTK[key], k = was && was >= Math.min(4, z * 1.15) && was <= z * 2.4 ? was : Math.min(4, Math.ceil(z * 3) / 2), id = key + k;
  LASTK[key] = k;
  let im = STAMPS.get(id);
  if (!im) {
    if (STAMPS.size > 60) STAMPS.clear();                          // เปลี่ยนขนาดจอหลายรอบ ไม่ให้กินหน่วยความจำ
    im = document.createElement('canvas'); im.width = im.height = BOX * 2 * k;
    const q = im.getContext('2d', { willReadFrequently: true });
    q.setTransform(k, 0, 0, k, BOX * k, BOX * k); q.lineCap = q.lineJoin = 'round'; draw(q);
    // ตัดขอบว่างทิ้ง
    const a = q.getImageData(0, 0, im.width, im.height).data, n = im.width; let x0 = n, y0 = n, x1 = 0, y1 = 0;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (a[(y * n + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const w = x1 - x0 + 3, h = y1 - y0 + 3, o = document.createElement('canvas'); o.width = w; o.height = h;
    o.getContext('2d').drawImage(im, 1 - x0, 1 - y0);
    im = { o, x: (x0 - 1) / k - BOX, y: (y0 - 1) / k - BOX, w: w / k, h: h / k };
    STAMPS.set(id, im);
  }
  c.drawImage(im.o, im.x, im.y, im.w, im.h);
}
const piece = (c, k) => stamp(c, k, (q) => (k === 'bunch' ? paintAll(q, ART.bunch) : crownLeaf(q, k)));
/** เตรียมภาพใบไว้ก่อนต้นโผล่ เรียกเฟรมละชิ้น (i = 0..5) · s = ขนาดต้นที่จะวาด */
export function warmTree(c, s, i) {
  const k = ['back', 'rear', 'spear', 'east', 'west', 'bunch'][i]; if (!k) return;
  c.save(); c.scale(s, s); c.globalAlpha = 0; piece(c, k); c.restore();
}
/** เส้นกลางใบ: จุด + ทิศตั้งฉาก (n ชี้ขึ้นตอนใบกางออกข้าง) */
function spine(tr, side) {
  const v = tr.v, o = side < 0 ? O.al : O.ar, [y, inn, len, w] = v.subarray(o + NA, o + AW), step = len / (NA - 1), pts = [];
  let x = edgeAt(v, side, y) - side * inn, yy = y;
  for (let i = 0; i < NA; i++) {
    const t = i / (NA - 1), a = v[o + i] + (Math.sin(tr.t * 0.05 + side + t * 1.4) * 0.05 * tr.wind + Math.sin(tr.t * 1.9 + side) * tr.shake * 0.006) * t;
    const dx = side * Math.cos(a), dy = Math.sin(a);
    if (i) { x += dx * step; yy += dy * step; }
    pts.push({ x, y: yy, dx, dy, nx: side * Math.sin(a), ny: -Math.cos(a), w: wide(t, w), t, big: w });
  }
  // กวาดผ่านด้านล่างแล้วใบยาวเกินระยะถึงพื้น → ย่อเข้าหาโคนพอดีพื้น (เหมือนงอใบหลบ) ไม่ให้ปลายใบโดนพื้นตัด
  const p0 = pts[Math.round(NA * 0.18)]; let low = 1;             // นับจากปลายก้าน (ก้านไม่หด)
  for (const p of pts) low = Math.max(low, p.y + p.w * Math.abs(p.ny) - p0.y);
  const f = Math.max(0.4, Math.min(1, (TREE_BASE - 6 - p0.y) / low));
  if (f < 1) for (const p of pts.slice(Math.round(NA * 0.18))) { p.x = p0.x + (p.x - p0.x) * f; p.y = p0.y + (p.y - p0.y) * f; p.w *= f; }
  return pts;
}
/** จุดบนใบมือ (พิกัดของแบบ) · up = ยกจากเส้นกลางใบ */
export function leafPoint(tr, side, t, up = 0) { const p = spine(tr, side)[Math.round(t * (NA - 1))]; return [p.x + p.nx * up, p.y + p.ny * up]; }
function arm(tr, side) {
  const o = side < 0 ? O.al : O.ar, v = tr.v, P = spine(tr, side);
  // พับกอดตัวอยู่ = ริมใบเรียบ · กางออก = เห็นรอยฉีก
  const flat = (t) => Math.max(0, Math.min(1, (2.1 - v[o + Math.round(t * (NA - 1))]) / 0.9));
  // แผ่นใบที่โอบกลับเข้ามาทับลำต้น (ต่ำกว่าระดับก้าน) = อยู่ด้านหน้า · โคนกับก้านอยู่หลังต้นเสมอ
  // ทำได้เฉพาะตอนก้านพ้นขอบต้นออกไปก่อนแล้วค่อยวกกลับ (มีช่วงที่ไม่ทับลำต้นคั่น) ไม่งั้นทั้งใบอยู่หลังต้น จะได้ไม่เห็นรอยตัด
  let free = 0, lowBase = -1e9, topWrap = 1e9;
  for (let i = 0; i < NA; i++) {
    const p = P[i]; let hit = 0, a = 1e9, b = -1e9;
    for (const s of [-1, 0, 1]) { const x = p.x + p.nx * p.w * s, y = p.y + p.ny * p.w * s; if (side * x < side * edgeAt(v, side, y) + 2) { hit = 1; a = Math.min(a, y); b = Math.max(b, y); } }
    if (!hit) free = free || i; else if (!free) lowBase = Math.max(lowBase, b); else topWrap = Math.min(topWrap, a);
  }
  const wraps = free > 0 && topWrap < 1e8 && topWrap > lowBase - 1;
  return { P, paths: leafPaths(P, 'sun', flat), cutY: (lowBase + topWrap) / 2, wraps };
}
/** ชั้นหน้า: วาดใบเดิมซ้ำเฉพาะส่วนใต้ระดับก้าน (ตรงรอยต่ออยู่นอกลำต้น ภาพจึงต่อกันสนิท) */
function armFront(c, a) {
  if (!a.wraps) return;
  c.save(); c.beginPath(); c.rect(-420, a.cutY, 840, 400); c.clip(); paintLeaf(c, a.paths, 'sun'); c.restore();
}
/** ใบกำดาว: วาดปลายใบซ้ำทับหน้าดาว (รอยต่ออยู่ใต้ดาว) */
function gripFront(c, a) {
  const Q = a.P.slice(Math.round(NA * 0.8)), e = LINE + 3;
  c.save(); c.beginPath();
  Q.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p.x + p.nx * (p.w + e), p.y + p.ny * (p.w + e)));
  const z = Q[Q.length - 1]; c.lineTo(z.x + z.dx * e * 1.6, z.y + z.dy * e * 1.6);
  for (const p of Q.reverse()) c.lineTo(p.x - p.nx * (p.w + e), p.y - p.ny * (p.w + e));
  c.closePath(); c.clip(); paintLeaf(c, a.paths, 'sun'); c.restore();
}
/** กลางหน้า + ระดับยอด (พิกัดของแบบ) ใช้วางหางกล่องคำพูด */
export const facePoint = (tr) => [tr.v[O.face], tr.v[O.face + 1] + 10, tr.v[O.crown + 1]];
/** กลางอุ้งใบซ้ายที่งุ้มอยู่ (พิกัดของแบบ) */
export function palmPoint(tr) {
  const P = spine(tr, -1).slice(Math.round(NA * 0.42)); let x = 0, y = 0;
  for (const p of P) { x += p.x; y += p.y; }
  return [x / P.length, y / P.length];
}

// ═════════ สีหน้า ═════════
// e = ตา · m = ปาก · blush แก้มสด · sweat เหงื่อ · note โน้ตผิวปาก
export const LOOKS = {
  mean: { e: 'slant', m: 'small' },                        // หน้าหลัก
  sulk: { e: 'slant', m: 'frown' },                        // บึ้ง จำใจคืนดาว
  angry: { e: 'slant', m: 'frown', blush: 1.5 },           // โกรธสั่น
  spot: { e: 'star', m: 'o', blush: 1 },                   // เห็นดาว ตาลุกวาว
  grin: { e: 'slant', m: 'grin' },                         // ยิ้มร้าย เล็งเป้า
  shout: { e: 'slant', m: 'shout' },                       // อ้าปากพุ่งตะครุบ
  gloat: { e: 'arc', m: 'grin', blush: 1 },                // หัวเราะสะใจ
  strain: { e: 'squeeze', m: 'wave', sweat: 1 },           // กอดดาวที่ดิ้นอยู่
  puff: { e: 'squeeze', m: 'puff' },                       // อมดาวแก้มป่อง
  smirk: { e: 'half', m: 'smirk', blush: 0.8 },            // ยิ้มมุมปาก
  huff: { e: 'slant', m: 'huff', sweat: 1 },               // วิ่งหอบ
  whistle: { e: 'half', m: 'kiss', blush: 1, note: 1 },    // ผิวปาก ทำไม่รู้ไม่ชี้
  shock: { e: 'round', m: 'o', sweat: 1 },                 // สะดุ้ง โดนเลือก
  sob: { e: 'wet', m: 'wobble', blush: 1 },                // งอนตาแฉะ เสียดายดาว
  taunt: { e: 'wink', m: 'tongue', blush: 1 },             // ขยิบตาแลบลิ้น
};
const EYE_BIG = shape('M-14 -5Q-7 -11 12 -18C18 -3 14 19 1 19Q-13 18 -14 -5Z'), EYE_ROUND = shape('M-12 1C-12 -13 -6 -18 1 -18C9 -18 13 -11 13 1C13 13 8 19 0 19C-8 19 -12 12 -12 1Z'), EYE_HALF = shape('M-12 0L12 -8C13 5 9 14 1 14Q-9 14 -12 0Z');
const GRIN = shape('M-20 -5Q0 5 20 -7Q18 17 1 18Q-15 17 -20 -5Z'), SHOUT = shape('M-17 -6Q0 -2 17 -8Q20 24 1 25Q-18 24 -17 -6Z');
const pathy = (c, d, w, col = FACE) => { c.beginPath(); trace(c, shape(d).cmds); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
const dot = (c, x, y, rx, ry, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); };
/** ช่องปากอ้า + ลิ้นอยู่ข้างใน */
function gape(c, s, tx, ty, rx, ry) {
  put(c, s, '#702310'); c.save(); c.beginPath(); trace(c, s.cmds); c.clip(); dot(c, tx, ty, rx, ry, '#f87b6a'); c.restore(); put(c, s, null, FACE, 3.4);
}
function eye(c, kind, s, lid, tr) {
  const t = tr.t;
  if (kind === 'wink') kind = s < 0 ? 'arc' : 'slant';
  if (kind === 'arc') { at(c, 30 * s, 0, s, 1, 0, () => { pathy(c, 'M-12 6Q-1 -11 12 1', 6.4); pathy(c, 'M-12 -9L10 -18', 4.6); }); return; }
  if (kind === 'squeeze') { at(c, 30 * s, 0, s, 1, 0, () => pathy(c, 'M12 -11L-9 1L12 9', 6.2)); return; }
  at(c, 30 * s, 0, s, lid, 0, () => {
    if (kind === 'slant') { put(c, ART.eye, FACE); c.beginPath(); c.moveTo(-11, -1); c.lineTo(11, -14); c.strokeStyle = FACE; c.lineWidth = 5.6; c.stroke(); }
    else if (kind === 'half') { put(c, EYE_HALF, FACE); pathy(c, 'M-13 0L13 -9', 6.4); }
    else put(c, kind === 'round' ? EYE_ROUND : EYE_BIG, FACE);
    if (lid < 0.5 || kind === 'slant') return;
    // แววตา: แสงอยู่ข้างเดียวกันทั้งสองตา จึงกลับด้านคืนก่อนวาด
    c.scale(s, 1); const g = tr.gaze * 3.4;
    if (kind === 'star') { c.save(); c.translate(0.5 * s, 2); c.rotate(Math.sin(t * 0.12) * 0.16); const z = 1 + 0.12 * Math.sin(t * 0.3); c.scale(z, z); c.fillStyle = '#ffd83a'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 4.2 : 9; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); dot(c, -4.5, -5, 2.3, 2.3, '#fff'); }
    else if (kind === 'half') dot(c, -2 + g * 1.5, 3.6, 3.2, 3.4, '#fff');
    else if (kind === 'round') { dot(c, -3.5 + g, -6.5, 4.6, 5.2, '#fff'); dot(c, 4 + g * 0.6, 7, 2.2, 2.4, '#fff'); }
    else { const w = Math.sin(t * 0.32) * 0.8; dot(c, -3.5 + w, -2.5, 5, 5, '#fff'); dot(c, 4 - w, 8, 3.2, 2.8, '#ffe9c2'); dot(c, -5, 10 + w * 0.5, 2, 1.8, '#fff'); }
  });
  if (kind === 'wet') pathy(c, s < 0 ? 'M-42 -15L-22 -20' : 'M42 -15L22 -20', 4.6);      // คิ้วตก
}
function mouth(c, kind, tr) {
  const t = tr.t;
  if (kind === 'small') paintAll(c, ART.mouth);
  else if (kind === 'frown') put(c, ART.frown, null, FACE, 6.1);
  else if (kind === 'grin') { c.translate(0, -2); c.scale(1, 0.92 + 0.14 * Math.sin(t * 0.42)); gape(c, GRIN, 2, 15, 11, 8); }
  else if (kind === 'shout') { c.translate(0, -1); gape(c, SHOUT, 1, 21, 12, 9); }
  else if (kind === 'o') { const z = 1 + 0.06 * Math.sin(t * 0.3); dot(c, 0, 8, 7.6 * z, 9.4 * z, FACE); dot(c, 0, 8, 5.2 * z, 7 * z, '#702310'); dot(c, 0, 12, 3.8, 3, '#f87b6a'); }
  else if (kind === 'huff') { const z = 0.5 + 0.5 * Math.sin(t * 0.36); dot(c, 0, 6, 9.4, 4.4 + 4.6 * z, FACE); dot(c, 0, 6, 6.6, 1.8 + 4.4 * z, '#702310'); dot(c, 0, 8 + 2 * z, 4.4, 1 + 2 * z, '#f87b6a'); }
  else if (kind === 'smirk') { pathy(c, 'M-12 5Q3 13 15 -3', 5.4); pathy(c, 'M11 -6L18 -1', 4.4); }
  else if (kind === 'kiss') { const z = 1 + 0.16 * Math.sin(t * 0.2); dot(c, 3, 6, 5.6 * z, 5.6 * z, FACE); dot(c, 3, 6, 2.5 * z, 2.7 * z, '#702310'); }
  else if (kind === 'wave') pathy(c, 'M-15 8Q-10 -1 -5 5Q0 12 5 5Q10 -1 15 8', 5.2);
  else if (kind === 'wobble') { const w = Math.sin(t * 0.5) * 1.2; pathy(c, `M-13 ${9 + w}Q-7 ${-3 - w} 0 ${3 + w}Q7 ${-3 - w} 13 ${9 + w}`, 5.2); }
  else if (kind === 'puff') { const z = 1 + 0.07 * Math.sin(t * 0.34); for (const s of [-1, 1]) { dot(c, 31 * s, 9, 15 * z, 12.5 * z, '#ffcf7d'); dot(c, 32 * s, 11, 10 * z, 7.4 * z, 'rgba(238,96,62,.34)'); pathy(c, s < 0 ? 'M-19 1Q-14 10 -20 19' : 'M19 1Q14 10 20 19', 3.8, SEAM); } pathy(c, 'M-6 7Q0 3 6 7', 5.2); }
  else if (kind === 'tongue') { const w = Math.sin(t * 0.4) * 1.6; c.beginPath(); c.moveTo(-6, 5); c.quadraticCurveTo(-8 + w, 23, 1 + w, 23); c.quadraticCurveTo(10 + w, 22, 8, 4); c.closePath(); c.fillStyle = '#f87b6a'; c.fill(); c.strokeStyle = FACE; c.lineWidth = 3.4; c.stroke(); pathy(c, `M1 7L${1 + w * 0.6} 15`, 2.4, '#c9483c'); pathy(c, 'M-15 2Q0 11 16 -1', 5.4); }
}
function face(c, tr) {
  const [x, y, r, k] = tr.v.subarray(O.face, O.face + 4);
  const lid = tr.blink > 0 ? Math.max(0.08, Math.abs(tr.blink - 0.5) * 2) : 1;
  at(c, x, y, k, k, r, () => {
    const L = LOOKS[tr.look] || LOOKS.mean;
    c.translate(tr.gaze * 5, 0);
    if (L.blush) for (const s of [-1, 1]) dot(c, 37 * s, 18, 10.5, 6, `rgba(236,84,52,${0.27 * L.blush})`);
    for (const s of [-1, 1]) eye(c, L.e, s, lid, tr);
    c.save(); c.translate(0, 14); mouth(c, L.m, tr); c.restore();
    if (L.note) {                                 // ♪ ลอยออกจากปาก
      const q = (tr.t * 0.011) % 1, x0 = 58 + q * 26, y0 = 14 - q * 58; c.save(); c.globalAlpha = Math.min(1, q * 6, (1 - q) * 3); c.translate(x0, y0); c.rotate(Math.sin(tr.t * 0.09) * 0.22);
      for (const [col, w] of [['#fff6dc', 11], [FACE, 5]]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(5, 8); c.lineTo(5, -14); c.quadraticCurveTo(8, -7, 15, -5); c.stroke(); c.beginPath(); c.ellipse(-1, 9, 6.4 + (w - 5) / 2, 4.8 + (w - 5) / 2, -0.35, 0, TAU); c.fill(); }
      c.restore();
    }
    if (L.sweat) {                                // เหงื่อหยดไหลข้างหน้าผาก
      const q = (tr.t * 0.022) % 1, y0 = -46 + q * 20; c.globalAlpha = Math.min(1, q * 6, (1 - q) * 4);
      c.beginPath(); c.moveTo(27, y0 - 10); c.quadraticCurveTo(35, y0 + 1, 27, y0 + 4); c.quadraticCurveTo(19, y0 + 1, 27, y0 - 10); c.closePath(); c.fillStyle = '#a9e6ff'; c.fill(); c.strokeStyle = '#3f87ad'; c.lineWidth = 2.6; c.stroke(); c.globalAlpha = 1;
    }
  });
}

function crown(c, tr) {
  const [x, y, kx, ky, tilt, reach, lift] = tr.v.subarray(O.crown, O.crown + 7), t = tr.t, w = tr.wind, f = tr.fold;
  const flap = (ph, a) => Math.sin(t * 0.045 + ph) * a * w + Math.sin(t * 1.9 + ph) * tr.shake * 0.35;
  at(c, x, y, kx * (1 - 0.18 * f), ky, 0, () => {
    at(c, 0, 0, 0.99, 0.99, flap(0.6, 1.6) + 46 * f, () => piece(c, 'back'));
    at(c, 0, 0, 1, 1, flap(2.2, 1.3) + 12 * f, () => piece(c, 'rear'));
    at(c, 0, 0, 1, 1, tilt + flap(1.7, 1.5) - 8 * f, () => piece(c, 'spear'));
    at(c, 0, 0, reach, 1, lift + flap(0, 2.2) - 44 * f, () => piece(c, 'east'));
    // ก้านเครือกล้วย
    for (const [col, w] of [[INK, 21], ['#8fae12', 9]]) { c.beginPath(); c.moveTo(-6, -6); c.quadraticCurveTo(-34, -40 - 10 * f, -58 + 26 * f, -36 - 20 * f); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
    at(c, -68 + 26 * f, -18 - 20 * f, 0.995, 0.995, flap(2.4, 2.6), () => piece(c, 'bunch'));
    at(c, 0, 0, 1, 1, -tilt * 0.45 + flap(3.1, 1.8) + 38 * f, () => piece(c, 'west'));
    // กาบต้นหุ้มโคนใบ
    c.beginPath(); c.moveTo(-35, 4); c.quadraticCurveTo(-24, -15, -3, -4); c.quadraticCurveTo(16, -17, 35, 3); c.quadraticCurveTo(18, 19, 0, 19); c.quadraticCurveTo(-20, 19, -35, 4); c.closePath();
    c.fillStyle = '#e2943a'; c.fill(); c.beginPath(); c.moveTo(-36, 5); c.quadraticCurveTo(-24, -15, -3, -4); c.quadraticCurveTo(16, -17, 36, 4); c.strokeStyle = INK; c.lineWidth = LINE * 0.8; c.stroke();
  });
}

/**
 * เส้นขอบลำต้นเป็นแถบทึบ (ขอบนอก + ขอบใน) ไม่ใช้คำสั่งลากเส้น
 * บางเครื่องข้ามเส้นที่ลากตามรูปลำต้นตอนเอนตัว ขอบจึงหายเป็นบางเฟรม (ผู้ใช้เจอ 28 ธ.ค.)
 */
function rimOf(v) {
  const n = NB * 2, out = [], inn = [], X = (i) => v[O.bl + i * 2], Y = (i) => v[O.bl + i * 2 + 1], h = LINE * 0.54;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1);
    let ax = X(i) - X(a), ay = Y(i) - Y(a), bx = X(b) - X(i), by = Y(b) - Y(i); const la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
    if (la > 1e-3) { ax /= la; ay /= la; } else { ax = bx / (lb || 1); ay = by / (lb || 1); }
    if (lb > 1e-3) { bx /= lb; by /= lb; } else { bx = ax; by = ay; }
    let tx = ax + bx, ty = ay + by; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    const m = h * Math.min(1.35, 1 / Math.max(0.5, tx * ax + ty * ay));          // มุมหักที่ยอด: ชดเชยให้เส้นหนาเท่ากัน
    out.push([X(i) + ty * m, Y(i) - tx * m]); inn.push([X(i) - ty * m, Y(i) + tx * m]);
  }
  return { out, inn };
}
/** จุดบนต้น (พิกัดของแบบ) → พิกัดจอ */
export const treePoint = (x, gy, s, px, py) => [x + px * s, gy + (py - TREE_BASE) * s];

/**
 * @param x  กลางโคนต้นบนจอ · gy ระดับพื้น · s ขนาด (1 = เท่าแบบ)
 * @param o.star  วาดดาวที่ต้นถือ (เรียกในชั้นที่ถูกต้อง: หลังใบมือ/หน้าใบมือ) — (ctx, layer) => void
 */
export function drawMagicBanana(ctx, x, gy, s, tr, o = {}) {
  const c = ctx, v = tr.v;
  c.save();
  c.translate(x, gy); c.scale(s, s);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.translate(0, -TREE_BASE);
  const jx = tr.shake ? Math.sin(tr.t * 2.3) * tr.shake : 0;
  if (tr.sink < 0.995) {
    c.save();
    c.beginPath(); c.rect(-420, -260, 840, TREE_BASE + 262); c.clip();       // ส่วนที่อยู่ใต้ดินมองไม่เห็น
    c.translate(jx, TREE_BASE);
    c.transform(1, 0, -tr.sway, 1, 0, 0);
    c.scale(1 - tr.sq * 0.6, 1 + tr.sq);
    c.translate(0, -TREE_BASE + tr.sink * 470);
    const aL = arm(tr, -1), aR = arm(tr, 1);
    paintLeaf(c, aL.paths, 'sun'); paintLeaf(c, aR.paths, 'sun');               // โคนใบอยู่หลังลำต้นเสมอ
    // ลำต้น
    const box = rows(v, O.bl, NB * 2);
    const rim = rimOf(v);
    c.fillStyle = INK; c.beginPath(); rim.out.forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); c.fill();
    const trunk = () => { c.beginPath(); poly(c, v, O.bl, NB); poly(c, v, O.br, NB, false); };
    trunk(); flood(c, box, 'skin');
    c.beginPath(); poly(c, v, O.bl, NB);
    for (let i = NB - 1; i >= 0; i--) { const q = i / (NB - 1), w = 26 - 58 * q + 68 * q * q; c.lineTo(v[O.bl + i * 2] + w, v[O.bl + i * 2 + 1] + (i === NB - 1 ? 8 : 0)); }
    c.closePath(); c.fillStyle = SHADE; c.fill();
    at(c, v[O.neck], v[O.neck + 1], 1, 1, v[O.neck + 2], () => { put(c, ART.collar, SHADE); c.scale(0.84, 1); put(c, ART.rim, '#8a4514'); });
    for (let i = 0; i < 3; i++) {
      const q = O.rings + i * 6;
      if (v[q + 5] <= 0.02) continue;
      c.globalAlpha = Math.min(1, v[q + 5]);
      at(c, v[q], v[q + 1], v[q + 2], v[q + 3], v[q + 4], () => put(c, ART.ring, SEAM));
      c.globalAlpha = 1;
    }
    if (v[O.bark] > 0.02) {
      c.globalAlpha = Math.min(1, v[O.bark]);
      c.fillStyle = '#ffe08a'; c.beginPath(); c.moveTo(-34, 352); c.quadraticCurveTo(-44, 374, -43, 388); c.quadraticCurveTo(-33, 374, -27, 354); c.closePath(); c.fill();
      c.globalAlpha = 1;
    }
    // เสี้ยนเปลือกใต้วงข้อ (เส้นสั้นเรียว นับจากขอบลำต้นเข้ามา จึงไม่เลยขอบ)
    c.fillStyle = SEAM; c.beginPath();
    for (let i = 0; i < 3; i++) {
      const q = O.rings + i * 6;
      if (v[q + 5] < 0.5) continue;
      const py = v[q + 1] + 5;
      for (const s of [-1, 1]) { const e = edgeAt(v, s, py); for (const [d, l] of [[15, 17], [26, 10]]) { const px = e - s * d; c.moveTo(px - 2.4, py); c.lineTo(px + 2.4, py); c.lineTo(px + s * 1.6, py + l); } }
    }
    c.fill();
    if (tr.glow > 0.01) {                       // ดาวเรืองอยู่ในตัว (ตอนเพิ่งกลืนเข้าไป)
      c.save(); trunk(); c.clip();
      const g = c.createRadialGradient(0, 385, 4, 0, 385, 120);
      g.addColorStop(0, `rgba(255,252,206,${0.95 * tr.glow})`); g.addColorStop(0.4, `rgba(255,232,120,${0.6 * tr.glow})`); g.addColorStop(1, 'rgba(255,220,110,0)');
      c.fillStyle = g; c.fillRect(-130, 250, 260, 240); c.restore();
    }
    c.fillStyle = INK; c.beginPath(); rim.out.forEach((p) => c.lineTo(p[0], p[1])); for (let i = rim.inn.length - 1; i >= 0; i--) c.lineTo(rim.inn[i][0], rim.inn[i][1]); c.closePath(); c.fill();
    face(c, tr);
    crown(c, tr);
    o.star?.(c, 'behind');
    if (tr.grip) gripFront(c, aL);
    armFront(c, aR); armFront(c, aL);
    o.star?.(c, 'front');
    c.restore();
  }
  // เส้นสั่นข้างลำต้นตอนโกรธ
  if (tr.look === 'angry' && tr.shake > 0.4 && tr.sink < 0.3) {
    c.globalAlpha = Math.min(1, tr.shake / 4);
    const b = Math.floor(tr.t / 4) % 2 ? 5 : -3;
    for (const [px, py, k, r] of [[-146, 392, 0.9, 8], [-122, 384, 1, 9], [120, 384, 1, -10], [144, 392, 0.9, -7]]) at(c, px, py + b, k, k, r, () => put(c, ART.wave, null, INK, 7));
    c.globalAlpha = 1;
  }
  const bed = tr.bed;
  if (bed > 0.02) at(c, jx * 0.3, TREE_BASE, v[O.bed] * Math.min(1, 0.45 + bed * 0.55), v[O.bed + 1] * bed, 0, () => paintAll(c, ART.mound));
  c.restore();
}
/** ก้อนดิน / ควันฝุ่น (ใช้กับอนุภาคของฉาก) */
export function drawSoilChip(c, x, y, s, r) { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); paintAll(c, ART.chip); c.restore(); }
export function drawSoilPuff(c, x, y, s, a, flip = 1) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s * flip, s); c.lineJoin = 'round'; paintAll(c, ART.puff); c.restore(); }
