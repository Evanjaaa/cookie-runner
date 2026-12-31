/**
 * กับดักเวทของเจ้าปลีกล้วย (ด่าน 2) — ภาพผู้ใช้ fantasy-vines-v01.svg (30 ธ.ค. 2026) ผุดขึ้นจากวงเวทบนพื้น วางเองในหน้าออกแบบด่านก็ได้ (obstacles.js JUNGLE_SET)
 *   bSprout ต้นกล้วยเวทจิ๋ว (กระโดด) · bCoil เถาหนามเวท (กระโดด) · bGate ซุ้มปลีกล้วยเวท (หมอบ)
 * แยกใบ เถา ปลี ประกาย เป็นชิ้น แล้วไหวสดทุกเฟรม · ภาพเตรียมใน loadTraps() (fish-art.js เรียกให้ก่อนวิ่ง) ยังไม่พร้อม = ไม่วาด
 * s = ย่อจากพิกัดไฟล์ลงสนาม · cx = แกนกลาง · base = ระดับพื้นในไฟล์ · กล่องชนอยู่ที่ obstacles.js ไม่นับปลายใบกับประกาย
 */
import { CROUCH_BOTTOM } from '../obstacles.js';
import { GROUND_Y } from '../config.js';
import { bakePart, openSvg, put } from './svg-parts.js';

const sin = Math.sin, Q = 4;          // Q = พิกเซลต่อหน่วยสนาม
/**
 * ชิ้น = [ชื่อในไฟล์ (หลายชิ้นได้), จุดหมุน x, y, แกว่งกี่เรเดียน, ความเร็ว, จังหวะเริ่ม, เกาะชิ้นลำดับที่] เรียงหลังไปหน้าตามไฟล์
 * stretch = ยืดจากจุดหมุนลงมา · dy = เลื่อนลง · big = ขยาย/ย่อรอบจุดหมุน (ก้านกับปลีกลางซุ้ม: ผู้ใช้ให้ปลีเล็กลง 30 ธ.ค. ก้านจึงยาวขึ้นชดเชย ปลายปลีอยู่เหนือหัวน้องตอนหมอบ แต่ยังขวางตอนยืน)
 * front = ชั้นหน้าตัวละคร { parts ชิ้นที่วาดทับ, from ตั้งแต่ระดับ y นี้ลงมา } — เสาขวาของซุ้มบังตัวที่กำลังลอด เสาซ้ายอยู่หลัง จึงเห็นเป็นอุโมงค์
 */
const D = 72, BIG = 0.88;
const ART = {
  bud_plant: { s: 0.145, cx: 233, base: 824, box: [20, 345, 430, 495], spark: ['left', 'right'], parts: [
    ['soil'], ['stem branch'],
    ['leaf_lower_l', 233, 601, 0.05, 2.3, 0], ['leaf_upper_l', 232, 582, 0.045, 2, 1.1], ['leaf_lower_r', 235, 601, 0.05, 2.3, 2.6], ['leaf_upper_r', 236, 582, 0.045, 2, 3.7],
    ['leaf_center', 235, 589, 0.035, 1.7, 0.6], ['leaf_front_l', 234, 605, 0.05, 2.6, 1.8], ['leaf_front_r', 233, 600, 0.05, 2.6, 4.4], ['bud', 333, 654, 0.13, 2.8, 0.4]] },
  thorn_vines: { s: 0.155, cx: 757, base: 822, box: [450, 535, 615, 305], spark: ['left', 'right'], parts: [
    ['soil'], ['leaf_left', 546, 725, 0.1, 2.7, 0], ['curl_left', 625, 800, 0.03, 2.1, 0.8], ['leaf_right', 973, 728, 0.1, 2.7, 2.2], ['curl_right', 894, 802, 0.03, 2.1, 3],
    ['arch_right arch_left leaf_inner_r thorn_left thorn_upper_l thorn_upper_r thorn_right'], ['curl_center leaf_inner_l thorn_center', 712, 815, 0.026, 1.8, 1.9]] },
  flower_arch: { s: 0.27, cx: 1402, base: 826, front: { parts: [1, 11, 12, 13, 14], from: 236 }, box: [1085, 5, 630, 835], spark: ['left', 'right'], parts: [
    ['soil_left'], ['soil_right'], ['crown_back_l', 1394, 183, 0.04, 1.9, 0], ['leaf_inner_l', 1346, 201, 0.05, 2.2, 0.5], ['stem_left'],
    ['leaf_upper_l', 1237, 299, 0.08, 2.5, 1], ['leaf_mid_l', 1192, 479, 0.09, 2.7, 2], ['leaf_lower_l', 1166, 672, 0.09, 2.4, 3], ['crown_front_l', 1401, 167, 0.04, 2.1, 1.4],
    ['crown_back_r', 1408, 183, 0.04, 1.9, 3.1], ['leaf_inner_r', 1456, 201, 0.05, 2.2, 3.4], ['stem_right'],
    ['leaf_upper_r', 1565, 299, 0.08, 2.5, 4], ['leaf_mid_r', 1605, 488, 0.09, 2.7, 5], ['leaf_lower_r', 1627, 671, 0.09, 2.4, 0.4], ['crown_front_r', 1400, 175, 0.04, 2.1, 4.3],
    ['stalk_center', 1396, 172, 0.045, 1.6, 0, , { stretch: 1 + D / 118 }], ['crown_center', 1406, 182, 0.03, 1.8, 2.4],
    ['bud_left', 1274, 325, 0.09, 2.6, 1.2, 3], ['bud_right', 1528, 325, 0.09, 2.6, 4, 10], ['bud_center', 1402, 292, 0.05, 1.6, 0.7, 16, { dy: D, big: BIG }]] },
};
const SPARK_AT = { bud_plant: [[124, 671], [393, 746]], thorn_vines: [[483, 663], [866, 571]], flower_arch: [[1221, 200], [1659, 501]] };
const READY = {};

let loading = null;
export const trapsReady = () => Object.keys(ART).every((n) => READY[n]);
/** เตรียมภาพครั้งเดียว (เรียกซ้ำได้) */
export const loadTraps = () => (loading ??= bakeAll().catch((e) => { loading = null; throw e; }));
async function bakeAll() {
  const text = (await import('./fish-art/fantasy-vines-v01.svg?raw')).default;
  await Promise.all(Object.entries(ART).map(async ([n, A]) => {
    const svg = openSvg(text, n), one = (ids) => bakePart(svg, { show: ids.map((v) => `${n}_${v}`), box: A.box, k: A.s * Q, trim: true });
    const [parts, sparks] = await Promise.all([Promise.all(A.parts.map((p) => one(p[0].split(' ')))), Promise.all(A.spark.map((v) => one([`sparkle_${v}`])))]);
    const still = document.createElement('canvas'), [x, y, w, h] = A.box; still.width = Math.ceil(w * A.s * Q); still.height = Math.ceil(h * A.s * Q);
    const c = still.getContext('2d'); c.scale(still.width / w, still.height / h); c.translate(-x, -y); paint(c, A, parts, null);
    READY[n] = { parts, sparks, still: { cv: still, x, y, w, h } };          // ครบทุกชิ้นแล้วค่อยให้วาด
  }));
}

/** หมุนรอบจุดยึดของชิ้น (ชิ้นที่เกาะชิ้นอื่นหมุนตามชิ้นแม่ก่อน) · t = null คือท่านิ่ง */
function turn(c, A, p, t) {
  const [, px, py, amp, sp, ph, on, more] = p; if (on != null) turn(c, A, A.parts[on].slice(0, 7), t);
  if (px == null) return; c.translate(px, py + (more?.dy || 0)); if (t != null) c.rotate(amp * (sin(t * sp + ph) + 0.35 * sin(t * sp * 2.3 + ph * 1.7))); if (more?.stretch) c.scale(1, more.stretch); if (more?.big) c.scale(more.big, more.big); c.translate(-px, -py);
}
function paint(c, A, parts, t, only) { A.parts.forEach((p, i) => { if (only && !only.includes(i)) return; c.save(); turn(c, A, p, t); put(c, parts[i]); c.restore(); }); }

/** ตัววาดของทะเบียน PROP_ART: (x, y, w, h) = กล่องชน · still = ภาพนิ่งแผ่นเดียว (ใช้ทำเงาจาง ๆ ตอนเตือน ชิ้นซ้อนกันจะได้ไม่เห็นทะลุ) */
function trap(n, low) {
  const A = ART[n], lift = low ? GROUND_Y - CROUCH_BOTTOM : 0, at = (c, x, y, w, h) => { c.translate(x + w / 2, y + h + lift); c.scale(A.s, A.s); c.translate(-A.cx, -A.base); }; let now = 0;
  const draw = (c, x, y, w, h, still = false) => {
    const R = READY[n]; if (!R) return; const t = now = performance.now() / 1000;
    c.save(); at(c, x, y, w, h);
    if (still) put(c, R.still);
    else {
      paint(c, A, R.parts, t);
      R.sparks.forEach((q, i) => { const [px, py] = SPARK_AT[n][i], k = 0.5 + 0.5 * sin(t * 3 + i * 2.6); c.save(); c.globalAlpha *= 0.4 + 0.6 * k; c.translate(px, py - 6 * k); c.rotate(0.25 * sin(t * 1.4 + i)); c.scale(0.65 + 0.5 * k, 0.65 + 0.5 * k); c.translate(-px, -py); put(c, q); c.restore(); });
    }
    c.restore();
  };
  // ชั้นหน้าใช้เวลาเดียวกับชั้นหลังของเฟรมนั้น ภาพจึงซ้อนกันสนิท
  if (A.front) draw.front = (c, x, y, w, h) => { const R = READY[n], [bx, by, bw, bh] = A.box; if (!R) return; c.save(); at(c, x, y, w, h); c.beginPath(); c.rect(bx, A.front.from, bw, by + bh - A.front.from); c.clip(); paint(c, A, R.parts, now, A.front.parts); c.restore(); };
  return draw;
}
export const TRAP_PROPS = { bananaJungle_Obstacle_Single_07: trap('bud_plant'), bananaJungle_Obstacle_Single_08: trap('thorn_vines'), bananaJungle_Obstacle_Crouch_04: trap('flower_arch', true) };
/** กับดักที่เจ้าปลีกล้วยเสกได้ (id ในทะเบียนสิ่งกีดขวาง) */
export const TRAPS = { jump: ['bananaJungle_Obstacle_Single_07', 'bananaJungle_Obstacle_Single_08'], slide: ['bananaJungle_Obstacle_Crouch_04'] };
