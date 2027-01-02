/**
 * เจ้ากล้วยยามจอมโวยวาย ลูกสมุนป่วนของด่าน 4
 *   ยืนชูแตร เป่าแตร ยิ้มเยาะ โมโห = ภาพ 8 เฟรมชุดใหม่ (horn-act.js) · pose 'act' ส่งคลิปเอง หรือใช้ชื่อย่อ guard / inhale / blow / laugh / angry
 *   จากไฟล์เดิม banana-horn-v01.svg: halt ห้ามผ่าน · startled ตกใจทำแตรหล่น · flung กระเด็น · flee วิ่งหนี
 * แยกผ้าคลุม หมวก ใบ เท้า ตัว ตา ปาก มือ แตร เป็นชิ้น แล้วขยับสดทุกเฟรม · (x, y) = เท้ากลางตัว · ในไฟล์แตรหันซ้าย dir = -1 กลับด้าน
 * look = [x, y] ทิศที่ตามอง (บนจอ ยาวไม่เกิน 1) · ไม่ส่ง = ตาตามไฟล์
 * mood = เลขประจำตัว → เปิดสีหน้ามีชีวิต (face-life.js) · v = เวลาในท่านี้ · ไม่ส่ง mood = หน้านิ่งเหมือนเดิม
 */
import text from './fish-art/banana-horn-v01.svg?raw';
import { ACT_K, actReady, drawAct, loadAct } from './horn-act.js';
import { boxOf, eyeLife, faceAt, mouthLife, pinEyes } from './face-life.js';
import { bakePart, openSoft, pivot, put } from './svg-parts.js';

export { bellAt, mouthAt } from './horn-act.js';

const ART = {}, K = 0.2, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k);
const HAT = { leaf: ['leaf'], stem: ['stem'], hat: ['hood', 'gem'] }, FEET = { footL: ['foot_left'], footR: ['foot_right'] }, CORE = { cape: ['cape'], body: ['body', 'face'], mouth: ['mouth'] };
// at = [กลางตัว x, เท้า y] · จุดหมุนของแต่ละชิ้น [x, y] · eye = [ขาว(กลาง x, y), ระยะที่ตาดำเลื่อนได้ x, y]
const BASE = {
  laugh: { id: 'laugh', at: [366, 978], box: [86, 484, 564, 534], cape: [420, 740], hat: [386, 698], leaf: [446, 616], footL: [300, 936], footR: [442, 932], mouth: [406, 820], armL: [240, 826], armR: [512, 818], parts: { ...CORE, ...HAT, ...FEET, armR: ['hand_right'], armL: ['horn', 'hand_left'] }, eye: { left: [347, 790, 9, 4], right: [449, 771, 8, 2] } },
  drop: { id: 'drop_horn', at: [1078, 980], box: [786, 484, 660, 510], cape: [960, 800], hat: [1010, 690], leaf: [936, 616], footL: [1020, 928], footR: [1142, 924], mouth: [1110, 796], armL: [936, 820], armR: [1206, 744], parts: { ...CORE, ...HAT, ...FEET, armR: ['hand_right'], armL: ['hand_left'], horn: ['horn'], shock: ['surprise'], arcs: ['motion'] }, eye: { left: [1035, 767, 12, 8], right: [1140, 738, 6, 6] } },
};
const MOOD = { halt: 'shout', flung: 'fear', startled: 'fear', flee: 'fear' }, SKIN = { line: '#491304', lw: 6.2, dark: '#c64438', tongue: '#ff847a' }, SLANT = { laugh: [0.1, -0.3], drop: [0.1, 0.1] };          // สีหน้า: ชุดหน้าของแต่ละท่า · สีตามไฟล์ · ความเอียงของตา
const HORN_AT = [1340, 916];          // กลางแตรที่หล่น (ท่า drop)

let loading = null;
export const guardReady = () => actReady() && Object.keys(BASE).every((n) => ART[n]);
/** เตรียมภาพครั้งเดียว (เรียกซ้ำได้) */
export const loadGuard = () => (loading ??= bakeAll().catch((e) => { loading = null; throw e; }));
async function bakeAll() {
  await Promise.all([loadAct(), ...Object.entries(BASE).map(async ([n, p]) => {
    const svg = await openSoft(text, p.id), a = {}, bake = (ids) => bakePart(svg, { show: ids, box: p.box, k: 0.8, trim: true });
    await Promise.all(Object.entries(p.parts).map(async ([q, ids]) => { a[q] = await bake(ids.map((v) => `${p.id}_${v}`)); }));
    { const m = a.mouth; a.lip = { x: m.x + m.w / 2, y: m.y + 5, w: m.w * 0.56, rot: 0, own: true }; }
    a.look = await Promise.all(['left', 'right'].map(async (s, side) => {
      const id = `${p.id}_eye_${s}`, el = (k) => svg.querySelector(`#${id}_${k}`), v = (e, k) => +e.getAttribute(k), oval = (e) => { const q = new Path2D(); q.ellipse(v(e, 'cx'), v(e, 'cy'), v(e, 'rx'), v(e, 'ry'), +(/rotate\((-?[\d.]+)/.exec(e.getAttribute('transform'))?.[1] || 0) * TAU / 360, 0, TAU); return q; };
      const w = el('white'), i = el('iris'), k = el('sparkle'), [x, y, gx, gy] = p.eye[s], rest = [...svg.querySelector('#' + id).children].filter((q) => q.id && q.localName !== 'linearGradient' && !/_(white|iris|sparkle)$/.test(q.id)).map((q) => q.id);
      return { white: w.getAttribute('d') ? new Path2D(w.getAttribute('d')) : oval(w), iris: oval(i), dot: oval(k), at: [v(i, 'cx'), v(i, 'cy')], mid: [x, y], go: [gx, gy], box: { ...boxOf(w), rot: SLANT[n][side], path: n === 'laugh' ? new Path2D(w.getAttribute('d') || undefined) : null }, brow: await bake(rest.filter((q) => q.endsWith('_brow'))), over: rest.some((q) => !q.endsWith('_brow')) ? await bake(rest.filter((q) => !q.endsWith('_brow'))) : null };
    }));
    pinEyes(a.look.map((e) => e.box), n === 'drop' ? { thick: 1.1, tilt: 0.7, far: 4 } : { sly: 0.12, thick: 1.15, dy: 0.42, size: 0.92, tilt: 0.7 });
    ART[n] = a;          // ครบทุกชิ้นแล้วค่อยให้วาด
  })]);
}
/** ตา: ตาขาวกับคิ้วอยู่ที่เดิม ตาดำกับจุดแสงเลื่อนไปทางน้อง */
function drawEyes(c, a, look, face) {
  a.look.forEach((e, i) => { eyeLife(c, e.box, i, face, SKIN, () => {
    const dx = look ? e.mid[0] + look[0] * e.go[0] - e.at[0] : 0, dy = look ? e.mid[1] + look[1] * e.go[1] - e.at[1] : 0;
    c.fillStyle = '#fffefe'; c.fill(e.white); c.save(); c.clip(e.white); c.translate(dx, dy); c.fillStyle = '#441303'; c.fill(e.iris); c.fillStyle = '#fff'; c.fill(e.dot); c.restore();
    if (e.over) put(c, e.over); }); put(c, e.brow);
  });
}

/** โยกทั้งตัวรอบเท้า */
const lean = (c, q, r, sx = 1, sy = 1, dy = 0) => { c.translate(q.at[0], q.at[1] + dy); c.rotate(r); c.scale(sx, sy); c.translate(-q.at[0], -q.at[1]); };
/** ชิ้นหลังตัว: ผ้าคลุมพลิ้ว + ขั้วกับใบบนหมวก (ขยับไปกับหมวก) */
function behind(c, p, q, t, { cape = 0, capeS = 1, hat = {}, leaf = 0 }) {
  p('cape', ...q.cape, { rot: cape + sin(t * 0.11) * 0.025, sy: capeS * (1 + sin(t * 0.17) * 0.015) });
  c.save(); hatAt(c, q, hat); p('leaf', ...q.leaf, { rot: leaf + sin(t * 0.13) * 0.05 }); p('stem'); c.restore();
}
const hatAt = (c, q, { rot = 0, dx = 0, dy = 0 }) => { const [x, y] = q.hat; c.translate(x + dx, y + dy); c.rotate(rot); c.translate(-x, -y); };
/** ตัว ตา ปาก แล้วสวมหมวกทับ */
function front(c, p, q, { hat = {}, mouth } = {}) {
  p('body'); p('eyes'); p('mouth', ...q.mouth, mouth || {});
  c.save(); hatAt(c, q, hat); p('hat'); c.restore();
}
/** เท้าก้าว: u = จังหวะ (เรเดียน) amp = ก้าวกว้างแค่ไหน */
const steps = (p, q, u, amp) => { p('footL', ...q.footL, { rot: sin(u) * 0.34 * amp, dy: -Math.max(0, cos(u)) * 26 * amp }); p('footR', ...q.footR, { rot: -sin(u) * 0.34 * amp, dy: -Math.max(0, -cos(u)) * 26 * amp }); };
const DRAW = {
  /** ห้ามผ่าน: ยกฝ่ามือตั้งขึ้น โวยวายเต้นเร่า ๆ (ท่ายั่วกลับด้าน ฝ่ามือจึงยื่นไปทางน้อง) · แขนอยู่หลังตัวเสมอ */
  halt(c, p, q, t, o) {
    const u = t * 0.42, k = ease(clamp(o.k ?? 1)), h = Math.abs(sin(u)) * k; c.translate(0, -h * 16); const hat = { rot: sin(u * 2) * 0.03, dy: -h * 4 };
    c.save(); lean(c, q, -0.05 * k); behind(c, p, q, t, { hat }); p('armR', ...q.armR, { rot: (sin(t * 0.7) * 0.12 - 0.56) * k, dx: 22 * k, dy: 22 * k, sx: 1 + 0.17 * k, sy: 1 + 0.17 * k }); c.restore(); steps(p, q, u, 0.8 * k); lean(c, q, -0.05 * k);
    front(c, p, q, { hat, mouth: { sx: 1.16, sy: 1.12 + sin(t * 0.62) * 0.26 } }); p('armL', ...q.armL, { rot: sin(u) * 0.06 });
  },
  /** กระเด็น: แขนขาแกว่ง หมวกลอยจากหัว (หมุนทั้งตัวด้วย rot) */
  flung(c, p, q, t, o) {
    const g = clamp(o.k ?? 1), hat = { rot: 0.12 + sin(t * 0.3) * 0.08, dy: -34 * g, dx: -10 * g }; behind(c, p, q, t, { hat, cape: 0.24 + sin(t * 0.5) * 0.1, leaf: 0.2 }); p('armR', ...q.armR, { rot: 0.4 + sin(t * 0.8) * 0.3 }); steps(p, q, t * 0.6, 1.2); p('footL', ...q.footL, { rot: 0.3 + sin(t * 0.6) * 0.3 });
    front(c, p, q, { hat, mouth: { sx: 1.1, sy: 1.15 + sin(t * 0.7) * 0.12 } }); p('armL', ...q.armL, { rot: -0.3 + sin(t * 0.8 + 1.4) * 0.3 });
  },
  /** ตกใจ: กุมหัวตัวสั่น (แตรที่หล่นวาดแยกด้วย drawHorn) */
  startled(c, p, q, t, o) {
    const s = sin(t * 1.1) * 0.014, b = Math.abs(sin(t * 0.3)), hat = { rot: 0.04 + sin(t * 0.24) * 0.03, dy: -b * 5 }; c.save(); lean(c, q, s, 1, 1 - b * 0.02); behind(c, p, q, t, { hat }); p('armR', ...q.armR, { rot: sin(t * 0.7) * 0.06 }); c.restore(); p('footL', ...q.footL, { rot: sin(t * 0.5) * 0.08 }); p('footR', ...q.footR, { rot: sin(t * 0.5 + 1) * 0.08 });
    lean(c, q, s, 1, 1 - b * 0.02); front(c, p, q, { hat, mouth: { sx: 1, sy: 1 + sin(t * 0.8) * 0.12 } }); p('armL', ...q.armL, { rot: sin(t * 0.7 + 1.5) * 0.06 }); const z = clamp((o.k ?? 1) * 2) * (1 + sin(t * 0.3) * 0.08); p('shock', 1226, 660, { sx: z, sy: z });
  },
  /** วิ่งหนีไปทางขวา: กุมหมวกโย้ ซอยเท้า ผ้าคลุมปลิวไปข้างหลัง */
  flee(c, p, q, t) {
    const u = t * 0.62, h = Math.abs(cos(u)), hat = { rot: 0.03 + sin(u * 2 - 1) * 0.04, dy: -h * 9 }; c.translate(0, -h * 20); c.save(); lean(c, q, 0.1, 1, 1 + (h - 0.5) * 0.04); behind(c, p, q, t, { hat, cape: 0.34 + sin(u) * 0.1, capeS: 1.08, leaf: 0.16 }); p('armR', ...q.armR, { rot: sin(u) * 0.12 }); c.restore();
    p('footL', ...q.footL, { rot: 0.1 + sin(u) * 0.5, dx: sin(u) * -30, dy: -10 }); p('footR', ...q.footR, { rot: -0.05 - sin(u) * 0.5, dx: sin(u) * 26, dy: -10 }); lean(c, q, 0.1, 1, 1 + (h - 0.5) * 0.04);
    front(c, p, q, { hat, mouth: { sx: 1.04, sy: 1.05 + sin(t * 0.9) * 0.16 } }); p('armL', ...q.armL, { rot: sin(u + 1) * 0.1 });
  },
};
const FROM = { halt: 'laugh', flung: 'drop', startled: 'drop', flee: 'drop' };

/** ชื่อย่อของท่าชุดใหม่ (หน้าออกแบบด่าน หน้าทดลอง): k = ความคืบหน้า 0..1 */
const SHORT = {
  guard: () => ({}), laugh: () => ({ clip: 'blow', u: 60, ha: 1 }), angry: (o) => ({ rage: ease(clamp(o.k ?? 1)) }),
  inhale: (o) => ({ clip: 'wind', u: (o.k ?? 1) * 48, swell: ease(clamp(o.k ?? 1)) }), blow: (o) => ({ clip: 'jam', u: (o.k ?? 0.3) * 28, from: 3, swell: 1 - ease(clamp((o.k ?? 0.3) * 2.8)) }),
};
/** s = ขนาด (1 = สูงราว 92 หน่วยเกมรวมขั้ว) */
export function drawGuard(c, x, y, { pose = 'guard', t = 0, s = 1, dir = 1, rot = 0, look = null, mood = null, v = 0, ...o } = {}) {
  const turned = pose === 'halt' ? -dir : dir, eye = look && [look[0] * turned, look[1]], spin = () => { c.translate(x, y); if (rot) { c.translate(0, -40 * s); c.rotate(rot); c.translate(0, 40 * s); } };
  if (pose === 'act' || SHORT[pose]) { c.save(); spin(); c.scale(ACT_K * s * dir, ACT_K * s); drawAct(c, { t, look: eye, mood, ...o, ...SHORT[pose]?.(o) }); c.restore(); return; }
  const base = FROM[pose], q = BASE[base], a = ART[base], k = K * s, face = mood == null ? null : faceAt(MOOD[pose], v, mood); if (!a) return;
  c.save(); spin(); c.scale(k * turned, k); c.translate(-q.at[0], -q.at[1]); DRAW[pose](c, (n, px, py, v) => (n === 'eyes' ? drawEyes(c, a, eye, face) : n === 'mouth' && face ? mouthLife(c, a.lip, face, SKIN, () => pivot(c, a.mouth, px, py, v)) : v ? pivot(c, a[n], px, py, v) : put(c, a[n])), q, t, o); c.restore();
}
/** แตรที่หลุดมือ (จุดกลาง x, y) · arcs 0..1 = เส้นเด้ง */
export function drawHorn(c, x, y, { s = 1, rot = 0 } = {}) { const a = ART.drop; if (!a) return; const k = K * s; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.translate(-HORN_AT[0], -HORN_AT[1]); put(c, a.horn); c.restore(); }
