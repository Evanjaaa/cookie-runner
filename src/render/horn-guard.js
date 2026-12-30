/**
 * เจ้ากล้วยยามจอมโวยวาย ลูกสมุนป่วนของด่าน 4 — ภาพผู้ใช้ banana-horn-v01.svg (30 ธ.ค. 2026)
 *   จากไฟล์ 4 ท่า: guard ยืนเฝ้าประตู · blow เป่าแตร · laugh ยั่วยุ · startled ตกใจทำแตรหล่น
 *   ต่อยอดจากชิ้นส่วนเดิม: halt ห้ามผ่าน · inhale สูดลม · angry โมโห · flung กระเด็น · flee วิ่งหนี
 * แยกผ้าคลุม หมวก ใบ เท้า ตัว ตา ปาก มือ แตร เป็นชิ้น แล้วขยับสดทุกเฟรม · (x, y) = เท้ากลางตัว · ในไฟล์แตรหันซ้าย dir = -1 กลับด้าน
 * look = [x, y] ทิศที่ตามอง (บนจอ ยาวไม่เกิน 1) · ไม่ส่ง = ตาตามไฟล์
 */
import text from './fish-art/banana-horn-v01.svg?raw';
import { bakePart, openSvg, pivot, put } from './svg-parts.js';

const ART = {}, K = 0.2, TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, INK = '#461504', clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k;
const HAT = { leaf: ['leaf'], stem: ['stem'], hat: ['hood', 'gem'] }, FEET = { footL: ['foot_left'], footR: ['foot_right'] }, CORE = { cape: ['cape'], body: ['body', 'face'], mouth: ['mouth'] };
// at = [กลางตัว x, เท้า y] · จุดหมุนของแต่ละชิ้น [x, y] · eye = [ขาว(กลาง x, y), ระยะที่ตาดำเลื่อนได้ x, y]
const BASE = {
  hold: { id: 'hold_horn', at: [382, 468], box: [104, 0, 548, 478], cape: [440, 250], hat: [428, 214], leaf: [500, 130], footL: [306, 424], footR: [450, 420], mouth: [375, 314], armL: [238, 352], armR: [540, 384], parts: { ...CORE, ...HAT, ...FEET, armR: ['hand_right'], armL: ['horn', 'hand_left'] }, eye: { left: [334, 273, 6, 2], right: [431, 285, 7, 3] } },
  blow: { id: 'blow_horn', at: [1098, 470], box: [776, 0, 584, 480], cape: [1150, 250], hat: [1136, 218], leaf: [1208, 134], footL: [1030, 426], footR: [1172, 422], mouth: [1062, 326], horn: [1052, 322], armL: [962, 372], armR: [1026, 362], parts: { ...CORE, ...HAT, ...FEET, armL: ['hand_left'], horn: ['horn'], armR: ['hand_right'] }, shut: true },
  laugh: { id: 'laugh', at: [366, 978], box: [86, 484, 564, 534], cape: [420, 740], hat: [386, 698], leaf: [446, 616], footL: [300, 936], footR: [442, 932], mouth: [406, 820], armL: [240, 826], armR: [512, 818], parts: { ...CORE, ...HAT, ...FEET, armR: ['hand_right'], armL: ['horn', 'hand_left'] }, eye: { left: [347, 790, 9, 4], right: [449, 771, 8, 2] } },
  drop: { id: 'drop_horn', at: [1078, 980], box: [786, 484, 660, 510], cape: [960, 800], hat: [1010, 690], leaf: [936, 616], footL: [1020, 928], footR: [1142, 924], mouth: [1110, 796], armL: [936, 820], armR: [1206, 744], parts: { ...CORE, ...HAT, ...FEET, armR: ['hand_right'], armL: ['hand_left'], horn: ['horn'], shock: ['surprise'], arcs: ['motion'] }, eye: { left: [1035, 767, 12, 8], right: [1140, 738, 6, 6] } },
};
const HORN_AT = [1340, 916], BELL = [818, 274];          // กลางแตรที่หล่น (ท่า drop) · ปากแตรตอนเป่า (ท่า blow)

let loading = null;
export const guardReady = () => Object.keys(BASE).every((n) => ART[n]);
/** เตรียมภาพครั้งเดียว (เรียกซ้ำได้) */
export const loadGuard = () => (loading ??= bakeAll().catch((e) => { loading = null; throw e; }));
async function bakeAll() {
  await Promise.all(Object.entries(BASE).map(async ([n, p]) => {
    const svg = openSvg(text, p.id), a = {}, bake = (ids) => bakePart(svg, { show: ids, box: p.box, k: 0.8, trim: true });
    await Promise.all(Object.entries(p.parts).map(async ([q, ids]) => { a[q] = await bake(ids.map((v) => `${p.id}_${v}`)); }));
    if (p.shut) a.shut = await bake(['eye_left', 'eye_right'].map((v) => `${p.id}_${v}`));
    else a.look = await Promise.all(['left', 'right'].map(async (s) => {
      const id = `${p.id}_eye_${s}`, el = (k) => svg.querySelector(`#${id}_${k}`), v = (e, k) => +e.getAttribute(k), oval = (e) => { const q = new Path2D(); q.ellipse(v(e, 'cx'), v(e, 'cy'), v(e, 'rx'), v(e, 'ry'), +(/rotate\((-?[\d.]+)/.exec(e.getAttribute('transform'))?.[1] || 0) * TAU / 360, 0, TAU); return q; };
      const w = el('white'), i = el('iris'), k = el('sparkle'), [x, y, gx, gy] = p.eye[s], rest = [...svg.querySelector('#' + id).children].filter((q) => q.id && q.localName !== 'linearGradient' && !/_(white|iris|sparkle)$/.test(q.id)).map((q) => q.id);
      return { white: w.getAttribute('d') ? new Path2D(w.getAttribute('d')) : oval(w), iris: oval(i), dot: oval(k), at: [v(i, 'cx'), v(i, 'cy')], mid: [x, y], go: [gx, gy], over: await bake(rest) };
    }));
    ART[n] = a;          // ครบทุกชิ้นแล้วค่อยให้วาด
  }));
}
/** ตา: ตาขาวกับคิ้วอยู่ที่เดิม ตาดำกับจุดแสงเลื่อนไปทางน้อง · frown = คิ้วกดลง */
function drawEyes(c, a, look, frown = 0) {
  if (a.shut) return put(c, a.shut);
  a.look.forEach((e, n) => {
    const dx = look ? e.mid[0] + look[0] * e.go[0] - e.at[0] : 0, dy = look ? e.mid[1] + look[1] * e.go[1] - e.at[1] : 0;
    c.fillStyle = '#fffefe'; c.fill(e.white); c.save(); c.clip(e.white); c.translate(dx, dy); c.fillStyle = '#441303'; c.fill(e.iris); c.fillStyle = '#fff'; c.fill(e.dot); c.restore();
    if (frown) pivot(c, e.over, ...e.mid, { dy: frown * 7, rot: (n ? -1 : 1) * frown * 0.07 }); else put(c, e.over);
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
function front(c, p, q, { hat = {}, mouth, blush = 0, frown = 0, lips } = {}) {
  p('body'); if (blush) { const [x, y] = q.mouth, g = c.createRadialGradient(x + 6, y - 30, 20, x + 6, y - 30, 128); g.addColorStop(0, `rgba(255,70,40,${0.5 * blush})`); g.addColorStop(0.7, `rgba(255,84,44,${0.3 * blush})`); g.addColorStop(1, 'rgba(255,90,50,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x + 6, y - 30, 126, 92, 0.08, 0, TAU); c.fill(); }
  p('eyes', frown); if (lips) lips(c, q); else if (mouth !== false) p('mouth', ...q.mouth, mouth || {});
  c.save(); hatAt(c, q, hat); p('hat'); c.restore();
}
/** เท้าก้าว: u = จังหวะ (เรเดียน) amp = ก้าวกว้างแค่ไหน */
const steps = (p, q, u, amp) => { p('footL', ...q.footL, { rot: sin(u) * 0.34 * amp, dy: -Math.max(0, cos(u)) * 26 * amp }); p('footR', ...q.footR, { rot: -sin(u) * 0.34 * amp, dy: -Math.max(0, -cos(u)) * 26 * amp }); };
/** ควันโมโหพุ่งจากข้างหมวกเป็นก้อน ๆ */
function steam(c, x, y, f, t, seed) {
  for (let i = 0; i < 3; i++) { const k = (t * 0.03 + i / 3 + seed) % 1, r = 25 * sin(k * Math.PI); if (r < 3) continue; c.save(); c.translate(x + f * k * 84, y - k * 60); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.arc(r * 0.9 * f, -r * 0.3, r * 0.72, 0, TAU); c.fillStyle = INK; c.lineWidth = 9; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.beginPath(); c.arc(r * 0.9 * f, -r * 0.3, r * 0.72, 0, TAU); c.fill(); c.restore(); }
}
const VEIN = new Path2D('M-8 -30 Q -6 -8 -30 -8 M8 -30 Q 6 -8 30 -8 M-8 30 Q -6 8 -30 8 M8 30 Q 6 8 30 8');
const GRIT = (c, [x, y], t) => { const s = sin(t * 0.9) * 2; c.save(); c.translate(x + 4, y + 6 + s * 0.5); c.beginPath(); c.moveTo(-32, 6); c.quadraticCurveTo(0, -20, 34, 0); c.quadraticCurveTo(36, 16, 22, 17); c.quadraticCurveTo(0, 5, -22, 21); c.quadraticCurveTo(-36, 20, -32, 6); c.closePath(); c.fillStyle = '#fffdf2'; c.fill(); c.strokeStyle = INK; c.lineWidth = 8; c.lineJoin = c.lineCap = 'round'; c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(-14, -3); c.lineTo(-10, 13); c.moveTo(6, -9); c.lineTo(7, 9); c.moveTo(22, -5); c.lineTo(20, 11); c.stroke(); c.restore(); };

const DRAW = {
  /** ยืนเฝ้า/ถอยขวาง: walk 0..1 = ก้าวเท้าแค่ไหน */
  guard(c, p, q, t, o) {
    const w = o.walk || 0, u = t * 0.36, b = sin(t * 0.08), h = Math.abs(sin(u)) * w; c.translate(0, -h * 12); c.save(); lean(c, q, sin(u) * 0.035 * w, 1 + b * 0.008, 1 - b * 0.012); const hat = { rot: b * 0.012 + sin(u * 2 - 0.8) * 0.02 * w, dy: -h * 5 };
    behind(c, p, q, t, { hat, cape: -0.06 * w }); c.restore(); steps(p, q, u, w); lean(c, q, sin(u) * 0.035 * w, 1 + b * 0.008, 1 - b * 0.012);
    front(c, p, q, { hat }); p('armR', ...q.armR, { rot: b * 0.03 }); p('armL', ...q.armL, { rot: b * 0.03 + sin(u - 0.6) * 0.07 * w });
  },
  /** ห้ามผ่าน: ยกฝ่ามือตั้งขึ้น โวยวายเต้นเร่า ๆ (ท่ายั่วกลับด้าน ฝ่ามือจึงยื่นไปทางน้อง) · แขนอยู่หลังตัวเสมอ */
  halt(c, p, q, t, o) {
    const u = t * 0.42, k = ease(clamp(o.k ?? 1)), h = Math.abs(sin(u)) * k; c.translate(0, -h * 16); const hat = { rot: sin(u * 2) * 0.03, dy: -h * 4 };
    c.save(); lean(c, q, -0.05 * k); behind(c, p, q, t, { hat }); p('armR', ...q.armR, { rot: (sin(t * 0.7) * 0.12 - 0.56) * k, dx: 22 * k, dy: 22 * k, sx: 1 + 0.17 * k, sy: 1 + 0.17 * k }); c.restore(); steps(p, q, u, 0.8 * k); lean(c, q, -0.05 * k);
    front(c, p, q, { hat, mouth: { sx: 1.16, sy: 1.12 + sin(t * 0.62) * 0.26 } }); p('armL', ...q.armL, { rot: sin(u) * 0.06 });
  },
  /** สูดลม: k 0..1 ตัวพองขึ้นเรื่อย ๆ แตรห่างปาก แล้วยกจรดปากตอนท้าย · big = รอบโมโห พองกว่าเดิม · aim = องศาแตรที่จะเป่า */
  inhale(c, p, q, t, o) {
    const k = clamp(o.k ?? 1), g = ease(k), up = ease(clamp((k - 0.7) / 0.3)), big = o.big ? 1.75 : 1, z = 0.13 * g * big, sh = sin(t * 1.3) * 0.012 * g * big, hat = { rot: 0.04 * g + sh, dy: -3 * g };
    c.save(); lean(c, q, 0.075 * g + sh, 1 + z, 1 + z * 0.72); behind(c, p, q, t, { hat, cape: 0.1 * g }); c.restore(); steps(p, q, 0, 0); lean(c, q, 0.075 * g + sh, 1 + z, 1 + z * 0.72);
    front(c, p, q, { hat, blush: o.big ? 0.9 * g : 0, mouth: up > 0.02 ? { sx: up, sy: up } : false, lips: up > 0.02 ? null : (g2) => { const r = 12 + sin(t * 0.8) * 2; g2.beginPath(); g2.ellipse(1096, 326, r, r * 1.25, 0, 0, TAU); g2.fillStyle = '#8E2B22'; g2.fill(); g2.strokeStyle = INK; g2.lineWidth = 8; g2.stroke(); } });
    blower(c, p, q, { rot: mix(-0.5, o.aim || 0, up), dx: mix(-26, 0, up), dy: mix(58, 0, up) });
  },
  /** เป่า: k 0..1 ตั้งแต่ปล่อยเสียง แตรพองไล่จากปากไปปลาย · aim = องศาแตร · jam 0..1 แตรสั่นอัดแน่น (รอบที่สะท้อน) */
  blow(c, p, q, t, o) {
    const k = clamp(o.k ?? 0.3), j = o.jam || 0, hit = sin(clamp(k * 2.4) * Math.PI), sh = sin(t * 2.1) * (0.012 + j * 0.03), z = 0.1 * (1 - ease(k)) * (o.big ? 1.6 : 1), hat = { rot: 0.04 * hit + sh, dy: -4 * hit };
    c.save(); lean(c, q, 0.05 * hit + sh, 1 + z, 1 + z * 0.6); behind(c, p, q, t, { hat, cape: 0.16 * hit, leaf: 0.2 * hit }); c.restore(); steps(p, q, 0, 0); lean(c, q, 0.05 * hit + sh, 1 + z, 1 + z * 0.6);
    const puff = mix(1.12, 0.86, ease(k)) + sin(t * 1.7) * 0.03; front(c, p, q, { hat, blush: o.big ? 1 : 0.3 * hit, mouth: { sx: puff, sy: puff } });
    blower(c, p, q, { rot: (o.aim || 0) + sh * 1.6, sx: 1 + 0.12 * hit, sy: 1 + 0.2 * hit + j * (0.16 + sin(t * 1.4) * 0.08) });
  },
  /** ยั่วยุ: ตัวสั่นหัวเราะ แกว่งแตร ผายมือ */
  laugh(c, p, q, t) {
    const u = t * 0.42, b = Math.abs(sin(u)), s = sin(t * 0.1), hat = { rot: -s * 0.03 + b * 0.02, dy: -b * 6 }; c.save(); lean(c, q, s * 0.05, 1 + b * 0.02, 1 - b * 0.035); behind(c, p, q, t, { hat }); p('armR', ...q.armR, { rot: sin(t * 0.3) * 0.18 - 0.08 }); c.restore();
    steps(p, q, 0, 0); lean(c, q, s * 0.05, 1 + b * 0.02, 1 - b * 0.035); front(c, p, q, { hat, mouth: { sx: 1.05, sy: 1 + b * 0.22 } }); p('armL', ...q.armL, { rot: sin(t * 0.21) * 0.12 });
  },
  /** โมโห: หน้าแดง กระทืบเท้า ควันออกหู เขย่าแตร */
  angry(c, p, q, t, o) {
    const g = ease(clamp(o.k ?? 1)), u = t * 0.52, h = Math.abs(sin(u)), sh = sin(t * 1.5) * 0.016 * g, hat = { rot: sh * 2, dy: -h * 4 * g }; c.translate(0, -h * 9 * g);
    c.save(); lean(c, q, sh, 1 + 0.05 * g, 1 + 0.03 * g - h * 0.03); behind(c, p, q, t, { hat }); c.restore(); steps(p, q, u, 1.1 * g); lean(c, q, sh, 1 + 0.05 * g, 1 + 0.03 * g - h * 0.03);
    front(c, p, q, { hat, blush: g, frown: g, lips: (d, w) => GRIT(d, w.mouth, t) }); p('armR', ...q.armR, { rot: sin(t * 0.8) * 0.08 }); p('armL', ...q.armL, { rot: sin(t * 0.9) * 0.2 * g });
    steam(c, 344, 96, -1, t, 0); steam(c, 596, 206, 1, t, 0.5); const v = g * (1 + sin(t * 0.4) * 0.12); c.save(); c.translate(486, 170); c.scale(v, v); c.rotate(0.2); c.lineCap = 'round'; for (const [col, w] of [[INK, 21], ['#FF5140', 10]]) { c.strokeStyle = col; c.lineWidth = w; c.stroke(VEIN); } c.restore();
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
    if (o.still) { p('horn'); p('arcs'); }
  },
  /** วิ่งหนีไปทางขวา: กุมหมวกโย้ ซอยเท้า ผ้าคลุมปลิวไปข้างหลัง */
  flee(c, p, q, t) {
    const u = t * 0.62, h = Math.abs(cos(u)), hat = { rot: 0.03 + sin(u * 2 - 1) * 0.04, dy: -h * 9 }; c.translate(0, -h * 20); c.save(); lean(c, q, 0.1, 1, 1 + (h - 0.5) * 0.04); behind(c, p, q, t, { hat, cape: 0.34 + sin(u) * 0.1, capeS: 1.08, leaf: 0.16 }); p('armR', ...q.armR, { rot: sin(u) * 0.12 }); c.restore();
    p('footL', ...q.footL, { rot: 0.1 + sin(u) * 0.5, dx: sin(u) * -30, dy: -10 }); p('footR', ...q.footR, { rot: -0.05 - sin(u) * 0.5, dx: sin(u) * 26, dy: -10 }); lean(c, q, 0.1, 1, 1 + (h - 0.5) * 0.04);
    front(c, p, q, { hat, mouth: { sx: 1.04, sy: 1.05 + sin(t * 0.9) * 0.16 } }); p('armL', ...q.armL, { rot: sin(u + 1) * 0.1 });
  },
};
/** แตรกับสองมือ หมุนรอบปาก */
function blower(c, p, q, { rot = 0, dx = 0, dy = 0, sx = 1, sy = 1 }) { const [x, y] = q.horn; c.save(); c.translate(x + dx, y + dy); c.rotate(rot); c.translate(-x, -y); p('armL'); p('horn', x, y, { sx, sy }); p('armR'); c.restore(); }
const FROM = { guard: 'hold', angry: 'hold', inhale: 'blow', blow: 'blow', laugh: 'laugh', halt: 'laugh', flung: 'drop', startled: 'drop', flee: 'drop' };

/** ปากแตรตอนเป่า เทียบเท้ากลางตัว (หน่วยเกม) */
export const bellAt = (aim = 0, s = 1) => { const q = BASE.blow, [px, py] = q.horn, x = BELL[0] - px, y = BELL[1] - py; return [(px + x * cos(aim) - y * sin(aim) - q.at[0]) * K * s, (py + x * sin(aim) + y * cos(aim) - q.at[1]) * K * s]; };
/** ปากตอนสูดลม เทียบเท้ากลางตัว */
export const mouthAt = (s = 1) => [0, (330 - BASE.blow.at[1]) * K * s];
/** s = ขนาด (1 = สูงราว 92 หน่วยเกมรวมขั้ว) · still = ท่านิ่งตามไฟล์ (เฉพาะ 4 ท่าในไฟล์) */
export function drawGuard(c, x, y, { pose = 'guard', t = 0, s = 1, dir = 1, rot = 0, look = null, still = false, ...o } = {}) {
  const base = FROM[pose], q = BASE[base], a = ART[base], k = K * s; if (!a) return; if (pose === 'halt') dir = -dir;
  c.save(); c.translate(x, y); if (rot) { c.translate(0, -40 * s); c.rotate(rot); c.translate(0, 40 * s); } c.scale(k * dir, k); c.translate(-q.at[0], -q.at[1]);
  const part = (n, px, py, v) => (n === 'eyes' ? drawEyes(c, a, still ? null : look && [look[0] * dir, look[1]], px) : v ? pivot(c, a[n], px, py, v) : put(c, a[n]));
  if (still) for (const n of ['cape', 'leaf', 'stem', ...(base === 'hold' || base === 'blow' ? [] : ['armR']), 'footL', 'footR', 'body', 'eyes', 'mouth', 'hat', ...(base === 'hold' ? ['armR', 'armL'] : base === 'blow' ? ['armL', 'horn', 'armR'] : base === 'drop' ? ['horn', 'armL', 'shock', 'arcs'] : ['armL'])]) part(n);
  else DRAW[pose](c, part, q, t, o);
  c.restore();
}
/** แตรที่หลุดมือ (จุดกลาง x, y) · arcs 0..1 = เส้นเด้ง */
export function drawHorn(c, x, y, { s = 1, rot = 0 } = {}) { const a = ART.drop; if (!a) return; const k = K * s; c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k); c.translate(-HORN_AT[0], -HORN_AT[1]); put(c, a.horn); c.restore(); }
