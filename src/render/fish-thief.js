/**
 * ลูกสมุนกล้วยจอมป่วนที่มาแย่งปลา — ภาพผู้ใช้ banana-minion-poses-v01.svg (29 ธ.ค. 2026) 4 ท่า
 *   run วิ่ง · tongue หันมาแลบลิ้น · yarn ติดไหมพรม · leap กระโดด · shock ตกใจตอนไหมพรมกำลังพัน (ตัวของ leap + หน้าของ yarn)
 * และ round-banana-trio-v01.svg 3 ท่า (ในไฟล์หันซ้าย กลับด้านให้แล้ว)
 *   reach ล้วงลงโหล · raise ชูมือหย่อนปลา · fist บิดมัดปากถุง
 * hold(c) = ของที่มือซ้ายถือ (ถุง) วาดหลังตัว จุดศูนย์อยู่ที่มือ หน่วยเกม · only / skip = วาดเฉพาะ/เว้นบางชิ้น (แทรกถุงหรือโหลระหว่างชั้น)
 * look = [x, y] ทิศที่ตามอง (บนจอ ยาวไม่เกิน 1) — ใช้กรอบตาจากไฟล์ แล้ววางตาดำใหม่ให้มองตามเป้า · ไม่ส่ง = ตาตามไฟล์
 * mood = เลขประจำตัว → เปิดสีหน้ามีชีวิต (face-life.js: กระพริบตา หลับตาหัวเราะ แลบลิ้น ยิงฟัน) · v = เวลาในท่านี้ · ไม่ส่ง mood = หน้านิ่งเหมือนเดิม
 * แยกแขน ขา ใบ เปลือก ตา ปาก เป็นชิ้น แล้วขยับสดทุกเฟรม · (x, y) = เท้ากลางตัว · หันขวา · dir = -1 กลับด้าน
 */
import text from './fish-art/banana-minion-poses-v01.svg?raw';
import trio from './fish-art/round-banana-trio-v01.svg?raw';
import { boxOf, eyeLife, faceAt, mouthLife, pinEyes } from './face-life.js';
import { bakePart, openSvg, pivot, put } from './svg-parts.js';

const ART = {}, K = 0.213, K3 = 0.131;          // K3 = ไฟล์ 3 ท่าวาดใหญ่กว่า ย่อให้เท่าท่าวิ่งพอดี
// แต่ละชิ้น = [เงาขอบ, เนื้อสี] — ต้นฉบับลงเงาขอบทุกชิ้นก่อนแล้วค่อยลงสี จึงวาดสองรอบด้วยการขยับชุดเดียวกัน เส้นรอยต่อจะหนาเท่าไฟล์จริง
const BODY = [['body'], ['face']], HAIR = [['peel-left', 'peel-right', 'peel-center', 'stem'], ['hair']], ARM_L = [['arm-left'], ['arm-front']], ARM_R = [['arm-right'], ['rear-arm', 'rear-arm-shade']], LEAF = [['leaf'], ['rear-leaf', 'rear-vein']], EYES = [null, ['eye-left', 'eye-right']], MOUTH = [null, ['mouth']];
const FOOT_L = [['foot-left'], ['rear-left-foot', 'rear-left-light']], FOOT_R = [['foot-right'], ['rear-right-foot', 'rear-right-shade']];
const one = (...ids) => [null, ids], TRIO = { leaf: one('leaf'), footB: one('right-foot'), footF: one('left-foot'), armF: one('far-arm'), body: one('body'), hair: one('peel', 'stem'), armN: one('near-arm'), eyes: one('left-eye', 'right-eye'), mouth: one('mouth') };
const ROUND = { file: trio, k: K3, flip: true, at: [392, 625], box: [70, 40, 650, 610], parts: TRIO };          // ทั้งสามท่าใช้พิกัดชุดเดียวกัน (ถอดการเลื่อนของกลุ่มในไฟล์ออก)
// at = [กลางตัว x, เท้า y] · parts = ชิ้นในไฟล์ เรียงหลังไปหน้า
const POSE = {
  run: { id: 'pose-01-run', at: [430, 440], box: [205, 70, 420, 390], parts: { leaf: LEAF, armR: ARM_R, footL: FOOT_L, footR: FOOT_R, body: BODY, hair: HAIR, armL: ARM_L, eyes: EYES, mouth: MOUTH } },
  tongue: { id: 'pose-02-tongue', at: [1106, 434], box: [870, 75, 430, 380], parts: { leaf: LEAF, armR: ARM_R, footL: FOOT_L, footR: FOOT_R, body: BODY, hair: HAIR, armL: ARM_L, eyes: EYES, mouth: MOUTH } },
  yarn: { id: 'pose-03-yarn', at: [380, 918], box: [170, 525, 570, 415], parts: { trail: [['yarn-trail'], ['yarn-accessories-trail', 'yarn-accessories-trail-light']], ball: [['yarn-ball'], ['yarn-accessories-ball', 'yarn-accessories-shadow', 'yarn-accessories-strands', 'yarn-accessories-gloss']], body: [['leaf-left', 'leaf-right', 'body'], ['rear']], hair: HAIR, eyes: EYES, mouth: MOUTH, wrap: [['yarn-back'], ['wrap']], handL: [['arm-left'], ['hands-left-rim', 'hands-left', 'hands-left-shade']], handR: [['arm-right'], ['hands-right-rim', 'hands-right', 'hands-right-shade']], shoeL: [['foot-left'], ['shoes-left-rim', 'shoes-left', 'shoes-left-light']], shoeR: [['foot-right'], ['shoes-right-rim', 'shoes-right', 'shoes-right-light']] } },
  leap: { id: 'pose-04-leap', at: [1092, 862], box: [870, 515, 400, 360], parts: { leaf: LEAF, armR: ARM_R, footR: [['foot-right'], ['rear-foot', 'rear-foot-light']], body: BODY, hair: HAIR, armL: ARM_L, shoeL: [['foot-left'], ['shoe-front']], eyes: EYES, mouth: MOUTH } },
  reach: { ...ROUND, id: 'pose-01-low-reach' },
  raise: { ...ROUND, id: 'pose-02-side-reach' },
  fist: { ...ROUND, id: 'pose-03-hands-forward' },
};
// มือของแต่ละท่าในไฟล์ (ที่ถุง/ปลา/โหลไปอยู่)
const HAND = { run: [297, 340], tongue: [972, 356], leap: [943, 732], reach: [108, 566], raise: [150, 435], near: [311, 545], fist: [205, 552] };
/** ตำแหน่งมือจากเท้ากลางตัว (หน่วยเกม) ตอนหันขวา */
export const thiefHand = (pose, s = 1, key = pose) => { const p = POSE[pose], h = HAND[key], k = (p.k || K) * s; return [(h[0] - p.at[0]) * k * (p.flip ? -1 : 1), (h[1] - p.at[1]) * k]; };
// ลูกตาของแต่ละท่า [ซ้าย, ขวา] = [กลาง x, กลาง y, รัศมีตาดำ x, y, ระยะเลื่อน x, y] ในพิกัดไฟล์
const LOOK = {
  run: [[459, 304, 13, 15, 17, 5], [526, 301, 9.5, 13, 9, 5]],
  tongue: [[1108, 292, 13, 14, 20, 4], [1186, 266, 10, 14, 10, 6]],
  yarn: [[381.5, 728, 12.5, 15.5, 14.5, 13], [464, 715, 9.5, 13.5, 11, 10]],
  leap: [[1098, 706, 13, 14, 17, 4], [1168, 696, 9.5, 12, 8, 5]],
  reach: [[249, 418, 17, 17, 16, 18], [385, 428, 25, 21, 32, 13]],
  raise: [[249, 408, 17, 17, 16, 18], [391, 424, 25, 21, 32, 12]],
  fist: [[250, 414, 17, 17, 16, 18], [391, 428, 25, 21, 32, 12]],
};
const INK = '#441902';
// สีหน้า: ชุดหน้าของแต่ละท่า (true = นับจากเวลาเริ่มท่า) · เส้นและสีในปากตามไฟล์ · ความเอียงของเปลือกตาซ้าย/ขวา · แนวเอียงของปาก — ตาหลับกับปากอยู่ที่เดิมตามไฟล์เสมอ ห้ามเลื่อนหรือวาดปากใหม่ทับ (ผู้ใช้ 31 ธ.ค.)
const MOOD = { run: ['sly'], leap: ['sly'], tongue: ['tease', true], reach: ['busy', true], raise: ['busy', true], fist: ['strain', true], yarn: ['fear', true], shock: ['fear', true] };
const FINE = { line: INK, lw: 6.4, dark: '#a5331b', tongue: '#ff878b' }, BOLD = { line: '#471600', lw: 10, dark: '#b93824', tongue: '#ff878b' };
const SLANT = { run: [0.34, -0.34], leap: [0.34, -0.34], tongue: [0.12, -0.5], yarn: [0, 0], reach: [0.5, -0.4], raise: [0.5, -0.4], fist: [0.5, -0.4] };
const SLY = { sly: 0.27, thick: 1.25, dy: 0.24, even: 0.3 }, ROUND_ARC = [[5, 0, 1.04, -0.2], [2, -8, 0.92, 0.22]], PIN = { run: { ...SLY, far: 8, arc: [[-3, -5, 0.92, -0.24], [3, -1, 1, 0.2]] }, leap: { ...SLY, far: 3, arc: [[-2, -1, 0.92, -0.24], [1, 3, 1.1, 0.2]] }, reach: { ...SLY, arc: ROUND_ARC }, raise: { ...SLY, arc: ROUND_ARC }, fist: SLY, tongue: { ...SLY, tilt: 0.4, dy: 0.34, even: 0.15, far: 4, fix: [[-5, -9, 0.84, -0.1], [-3, 3, 1.12, 0]], arc: [[1, -3, 0.98, -0.32], [3, 1, 0.98, 0.16]] }, yarn: { tilt: 0.35, even: 0.1, far: 7, thick: 1.15 } };          // ท่าแลบลิ้นหน้าเอียงมากและผมชิดตา: เส้นตาหลับเกือบนอน อยู่ใต้ขอบผม · arc = ตายิ้มสองข้างใหญ่ใกล้กัน เอียงตามแนวหน้า หัวตาไม่ตกชิดมุมปาก (ผู้ใช้วาดเส้นแดงให้ 1 ม.ค. 2027 · ไฟล์ 3 ท่ากลม ตาตัวแรก = ตาไกล)
const LIP = { run: -0.06, leap: -0.08, tongue: -0.14, yarn: 0, reach: 0.03, raise: 0.03, fist: 0.03 };
/** รูปทรงจากไฟล์ → Path2D */
const shapeOf = (el) => { const v = (n) => +el.getAttribute(n), p = new Path2D(el.getAttribute('d') || undefined); if (el.localName === 'ellipse') p.ellipse(v('cx'), v('cy'), v('rx'), v('ry'), 0, 0, Math.PI * 2); return p; };
/** ตาที่มองตามเป้า: กรอบกับเปลือกตาบนหนาเท่าไฟล์ ข้างในเป็นตาขาวเต็ม แล้ววางตาดำตามทิศ */
function drawEyes(c, pose, eyes, [gx, gy], face) {
  eyes.forEach((e, i) => eyeLife(c, e.box, i, face, e.line ? BOLD : FINE, () => {
    const [x, y, rx, ry, mx, my] = LOOK[pose][i];
    if (e.line) { c.save(); c.fillStyle = '#FFFEFE'; c.fill(e.white); c.save(); c.clip(e.white); c.fillStyle = '#391003'; c.beginPath(); c.ellipse(x + gx * mx, y + gy * my, rx, ry, 0, 0, Math.PI * 2); c.fill(); c.restore(); c.strokeStyle = '#471600'; c.lineWidth = 10; c.lineJoin = c.lineCap = 'round'; c.stroke(e.rim); c.restore(); return; }
    c.save(); c.fillStyle = INK; c.fill(e.rim); c.clip(e.rim); c.fillStyle = '#FFFFFF';
    if (e.white) { c.fill(e.white); c.clip(e.white); } else c.fill(e.rim);
    c.fillStyle = INK; c.beginPath(); c.ellipse(x + gx * mx, y + gy * my, rx, ry, 0, 0, Math.PI * 2); c.fill();
    if (!e.white) { c.strokeStyle = INK; c.lineJoin = 'round'; c.lineWidth = 9; c.stroke(e.rim); c.translate(0, 4); c.stroke(e.rim); }       // เปลือกตาบนหนากว่าขอบล่าง = หน้าเจ้าเล่ห์
    c.restore();
  }));
}
export async function loadThief() {
  await Promise.all(Object.entries(POSE).map(async ([n, p]) => {
    const svg = openSvg(p.file || text, p.id), a = {}; if (p.file) svg.querySelector('#' + p.id).removeAttribute('transform');
    await Promise.all(Object.entries(p.parts).map(async ([q, pair]) => { a[q] = await Promise.all(pair.map((ids) => ids && bakePart(svg, { show: ids.map((v) => `${p.id}-${v}`), box: p.box, k: 0.6 }))); }));
    a.look = ['left', 'right'].map((s) => { if (p.file) { const q = (v) => shapeOf(svg.querySelector(`#${p.id}-${s}-eye-${v}`)); return { rim: q('rim'), white: q('white'), line: true, box: boxOf(svg.querySelector(`#${p.id}-${s}-eye-white`)) }; } const q = (v) => svg.querySelector(`#${p.id}-eye-${s}-${v}`); return { rim: shapeOf(q('rim')), white: n === 'yarn' ? shapeOf(q('white')) : null, box: boxOf(q('rim')) }; });
    a.look.forEach((e, i) => { e.box = { ...e.box, rot: SLANT[n][i], path: e.rim }; }); pinEyes(a.look.map((e) => e.box), PIN[n]); const lip = boxOf(svg.querySelector(`#${p.id}-mouth`)); a.lip = { x: lip.x, y: lip.y - lip.h * 0.72, w: lip.w, rot: LIP[n], own: true };
    ART[n] = a;          // ครบทุกชิ้นแล้วค่อยให้วาด
  }));
}

const sin = Math.sin, cos = Math.cos;
// p(ชิ้น, จุดหมุน x, y, ขยับ)
const DRAW = {
  /** วิ่งซอยเท้า: ขาสลับหน้าหลัง ตัวเด้งตามก้าว ผมกับใบตามหลังนิดหนึ่ง */
  run(c, p, t, o) {
    const u = t * 0.36, s = sin(u), b = Math.abs(cos(u)), arm = o.hold ? 0.62 + s * 0.07 : -s * 0.36;          // แบกถุง = ยกแขนพาดหลัง
    c.save(); c.translate(0, -b * 10); p('hold', 384, 344, { rot: arm });
    p('leaf', 322, 336, { rot: sin(u * 2 - 0.9) * 0.14 });
    p('armR', 536, 346, { rot: s * 0.34 });
    p('footL', 382, 372, { rot: -0.42 * (1 - s) }); p('footR', 470, 392, { rot: 0.42 * (1 + s) });      // เหยียดหลัง/หน้าตามไฟล์ ↔ เก็บมาใต้ตัว สลับข้างกัน
    c.translate(430, 410); c.scale(1 + (0.5 - b) * 0.035, 1 - (0.5 - b) * 0.045); c.translate(-430, -410);
    p('body'); p('hair', 420, 262, { rot: sin(u * 2 - 1.1) * 0.022, sy: 1 + sin(u * 2 - 0.9) * 0.022 });
    p('armL', 384, 344, { rot: arm }); p('eyes'); p('mouth');
    c.restore();
  },
  /** ยั่ว: โยกตัว โบกมือ ลิ้นกระดิก */
  tongue(c, p, t, o) {
    const u = t * 0.17, s = sin(u), b = Math.abs(s), arm = o.hold ? 0.56 + s * 0.06 : sin(u * 2 + 0.6) * 0.1, sway = () => { c.translate(1106, 410); c.rotate(s * 0.055); c.scale(1 + (1 - b) * 0.018, 1 - (1 - b) * 0.028); c.translate(-1106, -410 - b * 9); };
    c.save(); sway(); p('hold', 1062, 340, { rot: arm }); c.restore();
    p('footL', 1040, 372, { rot: Math.max(0, s) * 0.16 }); p('footR', 1168, 392, { rot: Math.min(0, s) * 0.16 });
    c.save(); sway();
    p('leaf', 992, 350, { rot: sin(u * 2) * 0.16 }); p('armR', 1216, 330, { rot: sin(t * 0.42) * 0.3 - 0.06 });
    p('body'); p('hair', 1096, 246, { rot: sin(u - 0.7) * 0.03, sy: 1 + sin(u * 2 - 0.6) * 0.018 });
    p('armL', 1062, 340, { rot: arm }); p('eyes'); p('mouth', 1172, 312, { sy: 1 + sin(t * 0.6) * 0.13, sx: 1 - sin(t * 0.6) * 0.04 });
    c.restore();
  },
  /** ติดไหมพรม: ดิ้นขลุกขลัก มือเท้าตะกาย ลูกไหมกลิ้งข้างตัว */
  yarn(c, p, t) {
    const s = sin(t * 0.55), q = sin(t * 0.9);
    p('trail'); p('ball', 638, 852, { rot: sin(t * 0.12) * 0.28 });
    c.save(); c.translate(380, 905); c.rotate(s * 0.05); c.scale(1 + q * 0.018, 1 - q * 0.022); c.translate(-380, -905);
    p('body'); p('hair', 370, 690, { rot: sin(t * 0.55 - 0.8) * 0.045, sy: 1 + q * 0.02 });
    p('eyes', 418, 722, { sx: 1 + q * 0.02, sy: 1 + q * 0.04 }); p('mouth', 436, 766, { sx: 1 + q * 0.03, sy: 1 + q * 0.1 });
    p('wrap', 380, 812, { sx: 1 - q * 0.01, sy: 1 + q * 0.012 });
    p('handL', 300, 790, { rot: sin(t * 0.7) * 0.24 }); p('handR', 500, 790, { rot: sin(t * 0.7 + 1.6) * 0.24 });
    c.restore();
    p('shoeL', 312, 900, { rot: Math.max(0, sin(t * 0.75)) * 0.2 }); p('shoeR', 420, 900, { rot: -Math.max(0, sin(t * 0.75 + 2.4)) * 0.2 });
  },
  /** ลอยกลางอากาศ: กางแขนกระพือ ขาถีบ */
  leap(c, p, t, o) {
    const s = sin(t * 0.34), arm = o.hold ? 0.45 + s * 0.08 : -sin(t * 0.5) * 0.24; p('hold', 1016, 744, { rot: arm });
    p('leaf', 1006, 772, { rot: s * 0.16 }); p('armR', 1196, 730, { rot: sin(t * 0.5) * 0.24 }); p('footR', 1146, 792, { rot: s * 0.2 });
    p('body'); p('hair', 1080, 668, { rot: s * 0.025, sy: 1 + sin(t * 0.34 - 0.8) * 0.03 });
    p('armL', 1016, 744, { rot: arm }); p('shoeL', 1064, 792, { rot: -s * 0.2 }); p('eyes'); p('mouth');
  },
  /** ตกใจ: แขนขาตะกาย ตาโต ปากอ้า · tight 0..1 = โดนรัดจนตัวคอด */
  shock(c, p, t, o) {
    const q = sin(t * 0.8), arm = (o.hold ? 0.5 : 0.1) + sin(t * 0.7) * 0.34, z = o.tight || 0;
    c.translate(1092, 700); c.scale(1 - z * 0.12, 1 + z * 0.05); c.translate(-1092, -700); p('hold', 1016, 744, { rot: arm });
    p('leaf', 1006, 772, { rot: q * 0.24 }); p('armR', 1196, 730, { rot: -0.2 + sin(t * 0.7 + 1.4) * 0.36 }); p('footR', 1146, 792, { rot: q * 0.3 });
    p('body'); p('hair', 1080, 668, { rot: q * 0.05, sy: 1 + sin(t * 0.8 - 0.8) * 0.04 });
    p('armL', 1016, 744, { rot: arm }); p('shoeL', 1064, 792, { rot: -q * 0.3 }); p('scared', 1132, 712, { sx: 1 + q * 0.02, sy: 1 + q * 0.05 });
  },
  /** ล้วงโหล: โน้มตัวเข้าหาโหล มือหนึ่งเกาะ อีกมือกวนขึ้นลง ขาถีบ */
  reach(c, p, t) {
    const s = sin(t * 0.3), q = sin(t * 0.47); lean(c, -0.09 + s * 0.025);
    p('leaf', 520, 500, { rot: s * 0.14 }); p('footB', 450, 560, { rot: sin(t * 0.42) * 0.24 - 0.1 }); p('footF', 320, 560, { rot: -sin(t * 0.42) * 0.24 + 0.1 });
    p('armF', 235, 485, { dx: sin(t * 0.34) * 8, dy: q * 13, rot: sin(t * 0.34) * 0.06, sx: 1.45, sy: 1.35 });
    p('body'); peel(p, t * 0.47); p('armN', 425, 545, { dx: -172 + s * 4, dy: 12 + q * 4, rot: 0.25 + s * 0.05 }); p('eyes'); p('mouth', 318, 480, { sy: 1 + sin(t * 0.5) * 0.09 });
  },
  /** จับปลาหย่อนลงถุง: ชูมือเหนือปากถุง · shake 0..1 = สะบัดมือตอนปล่อยแต่ละตัว */
  raise(c, p, t, o) {
    const s = sin(t * 0.26), k = sin((o.shake || 0) * Math.PI); lean(c, -0.05 - k * 0.05 + s * 0.015);
    p('leaf', 510, 495, { rot: s * 0.14 }); p('footB', 450, 560, { rot: sin(t * 0.36) * 0.2 - 0.08 }); p('footF', 320, 560, { rot: -sin(t * 0.36) * 0.2 + 0.08 });
    p('armF', 228, 470, { rot: 0.35 + s * 0.05 - k * 0.42 });
    p('body'); peel(p, t * 0.26 - k); p('armN', 470, 545, { sx: 1.35, rot: s * 0.03 }); p('eyes'); p('mouth', 315, 465, { sy: 1 + sin(t * 0.4) * 0.09 + k * 0.08 });
  },
  /** มัดปากถุง: สองมือบิดสลับกัน ตัวโยกตาม แล้วกระตุกปมให้แน่น (shake 0..1) */
  fist(c, p, t, o) {
    const a = t * 0.62, s = sin(a), q = cos(a), u = o.shake || 0; lean(c, s * 0.045 + u * 0.1);
    p('leaf', 510, 500, { rot: s * 0.18 }); p('footB', 450, 565, { rot: s * 0.12 }); p('footF', 320, 565, { rot: -s * 0.12 });
    p('body'); peel(p, a); p('eyes'); p('mouth', 318, 475, { sy: 1 - Math.abs(s) * 0.12 + u * 0.1, sx: 1 + Math.abs(s) * 0.04 });
    p('armF', 238, 545, { dx: -62 + q * 13 - u * 20, dy: 4 + s * 13 - u * 6, rot: s * 0.22 }); p('armN', 430, 560, { dx: -44 - q * 10 + u * 22, rot: -s * 0.09, sx: 1.12 + q * 0.05 });
  },
};
/** โยกทั้งตัวรอบเท้า · เปลือกบนหัวตามหลังตัวนิดหนึ่ง */
const lean = (c, r) => { c.translate(392, 600); c.rotate(r); c.translate(-392, -600); };
const peel = (p, a) => p('hair', 390, 340, { rot: sin(a - 0.9) * 0.022, sy: 1 + sin(a - 0.4) * 0.022 });
const FACE_AT = [710, -20];          // หน้าตกใจ (ท่า yarn) → ที่ของหน้าในท่า leap
/** s = ขนาด (1 = สูงราว 76 หน่วยเกม) · still = ท่านิ่งตามไฟล์ */
export function drawFishThief(c, x, y, { pose = 'run', t = 0, s = 1, dir = 1, still = false, look = null, hold = null, only = null, skip = null, shake = 0, tight = 0, mood = null, v = 0 } = {}) {
  const base = pose === 'shock' ? 'leap' : pose, p = POSE[base], a = ART[base], k = (p.k || K) * s, turn = dir * (p.flip ? -1 : 1); if (!a) return; const [kind, timed] = MOOD[pose], face = mood == null ? null : faceAt(kind, timed ? v : t, mood), skin = p.file ? BOLD : FINE, see = look || (face ? [-0.3 * dir, 0.1] : null);
  c.save(); c.translate(x, y); c.scale(k * turn, k); if (face?.nod && !only && !skip) c.scale(1 + face.nod * 0.02, 1 - face.nod * 0.035); c.translate(-p.at[0], -p.at[1]);
  for (const pass of [0, 1]) {
    const part = (n, px, py, o) => {
      if (only && !only.includes(n) || skip?.includes(n)) return;
      if (n === 'hold') { if (pass || !hold) return; const [hx, hy] = HAND[base]; c.save(); c.translate(px, py); c.rotate(o.rot); c.translate(hx - px, hy - py); c.rotate(-o.rot); c.scale(1 / k, 1 / k); hold(c); c.restore(); return; }
      if (n === 'scared') { const y3 = ART.yarn; if (!pass || !y3) return; c.save(); c.translate(px, py); c.scale(o.sx, o.sy); c.translate(FACE_AT[0] - px, FACE_AT[1] - py); drawEyes(c, 'yarn', y3.look, [(look?.[0] ?? 0) * turn, look?.[1] ?? 0], face); mouthLife(c, y3.lip, face, FINE, () => put(c, y3.mouth[1])); c.restore(); return; }
      if (n === 'eyes' && see) { if (!pass) return; c.save(); if (o) { c.translate(px, py); c.scale(o.sx ?? 1, o.sy ?? 1); c.translate(-px, -py); } drawEyes(c, pose, a.look, [see[0] * turn, see[1]], face); c.restore(); return; }
      if (n === 'mouth' && face) { if (pass) mouthLife(c, a.lip, face, skin, () => (o ? pivot(c, a.mouth[1], px, py, o) : put(c, a.mouth[1]))); return; }
      const q = a[n][pass]; if (q) o ? pivot(c, q, px, py, o) : put(c, q); };
    if (still) for (const n in p.parts) part(n); else { c.save(); DRAW[pose](c, part, t, { hold, shake, tight }); c.restore(); }
  }
  c.restore();
}
