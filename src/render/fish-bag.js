/**
 * ถุงใสใส่ปลาที่ลูกสมุนเอามาขโมย — ภาพผู้ใช้ fish-transport-bags-v01.svg (29 ธ.ค. 2026) 5 สภาพ
 *   carry มัดปากแล้ว พาดหลัง · tied มัดปากตั้งตรง · open ปากเปิด · leak เริ่มรั่ว · torn ขาดแล้ว
 * ในไฟล์กลางถุงโปร่งใส — น้ำกับปลาวาดสดอยู่ข้างใน ผิวน้ำได้ระดับเสมอไม่ว่าถุงจะเอียงแค่ไหน
 */
import text from './fish-art/fish-transport-bags-v01.svg?raw';
import { bakePart, openSvg, put } from './svg-parts.js';

const K = 0.165, TAU = Math.PI * 2;          // K = ไฟล์ → หน่วยเกม (ตัวถุงกว้างราว 58 = เกือบเท่าตัวลูกสมุน)
// grip = จุดที่มือจับ (คอถุง/ปากถุง) · mid = กลางท้องถุง · box = กรอบในไฟล์
const DEF = {
  carry: { id: 'bag-01-tilted-tied', box: [90, 115, 475, 350], grip: [465, 210], mid: [262, 322] },
  tied: { id: 'bag-02-upright-tied', box: [612, 42, 362, 448], grip: [808, 168], mid: [794, 350] },
  open: { id: 'bag-03-open', box: [1066, 50, 376, 438], grip: [1264, 113], mid: [1256, 350] },
  leak: { id: 'bag-04-leaking', box: [160, 518, 502, 412], grip: [549, 622], mid: [352, 772] },
  torn: { id: 'bag-05-torn-empty', box: [778, 630, 496, 286], grip: [1150, 700], mid: [1010, 772] },
};
const ART = {};
export async function loadBags() {
  await Promise.all(Object.entries(DEF).map(async ([n, d]) => {
    const svg = openSvg(text, d.id), inner = new Path2D(svg.querySelector(`#${d.id}-interior`).getAttribute('d')), skin = await bakePart(svg, { show: [d.id], box: d.box, k: 0.6 });
    ART[n] = { inner, skin };
  }));
}
/** ที่ประจำของปลาในถุง (หน่วยเกม จากกลางท้องถุง) */
const SPOTS = [[-11, 5], [9, 7], [-1, -4], [15, -3], [-17, -4], [1, 13]];

/**
 * (x, y) = จุดจับ (by: 'grip') หรือกลางท้องถุง (by: 'mid') · rot = เอียง · water 0..1 = น้ำในถุง · slosh = ผิวน้ำเอียงตามแรงเหวี่ยง
 * n = ปลากี่ตัว · fish(c, x, y, i, sx, rot) = ตัววาดปลา
 */
export function drawFishBag(c, x, y, { state = 'carry', by = 'grip', s = 1, rot = 0, sx = 1, sy = 1, t = 0, water = 1, slosh = 0, n = 0, fish, alpha = 1 } = {}) {
  const d = DEF[state], a = ART[state]; if (!a) return; const [ox, oy] = d[by], [mx, my] = d.mid;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot); c.scale(K * s * sx, K * s * sy); c.translate(-ox, -oy);
  c.save(); c.clip(a.inner); c.translate(mx, my); c.scale(1 / K, 1 / K); c.rotate(-rot);          // ข้างในถุง: แกนตั้งตรงกับโลก
  c.fillStyle = 'rgba(236,250,255,.36)'; c.fillRect(-60, -70, 120, 140);
  if (water > 0) {
    const lv = 22 - water * 33, line = (up) => { c.beginPath(); c.moveTo(-60, 70); for (let i = 0; i <= 15; i++) { const u = -52.5 + i * 7; c.lineTo(u, lv - up + u * slosh + Math.sin(u * 0.15 + t * 0.24 + up) * (1 + Math.abs(slosh) * 3)); } c.lineTo(60, 70); c.closePath(); };
    line(3.2); c.fillStyle = 'rgba(220,248,255,.85)'; c.fill();
    const g = c.createLinearGradient(0, lv, 0, 26); g.addColorStop(0, 'rgba(150,226,255,.76)'); g.addColorStop(1, 'rgba(92,190,242,.8)'); line(0); c.fillStyle = g; c.fill();
  }
  if (fish) for (let i = 0; i < Math.min(n, SPOTS.length); i++) { const [px, py] = SPOTS[i], u = t * (0.06 + (i % 3) * 0.012) + i * 2.1; fish(c, px + Math.sin(u) * 4.5, py + Math.sin(u * 1.7 + i) * 2.2, i, Math.cos(u) > 0 ? 1 : -1, Math.sin(u * 2) * 0.16); }
  if (water > 0) { c.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 3; i++) { const k = (t * 0.014 + i * 0.36) % 1; c.beginPath(); c.arc(-12 + i * 11 + Math.sin(t * 0.09 + i) * 2, 20 - k * (31 * water), 0.9 + (i % 2) * 0.7, 0, TAU); c.fill(); } }
  c.restore(); put(c, a.skin); c.restore();
}
/** วาดเฉพาะส่วนที่ยังอยู่เหนือขอบปากถุงด้านหน้า (ปลาที่กำลังหย่อนลงถุง) — พิกัดใน fn เหมือนเดิม */
export function overBagLip(c, x, y, { s = 1, rot = 0 }, fn) {
  const [ox, oy] = DEF.open.grip, m = c.getTransform(); c.save(); c.translate(x, y); c.rotate(rot); c.scale(K * s, K * s); c.translate(-ox, -oy);
  c.beginPath(); c.moveTo(600, -1200); c.lineTo(1900, -1200); c.lineTo(1900, 113); c.lineTo(1401, 113); c.bezierCurveTo(1391, 130, 1368, 124, 1350, 123); c.bezierCurveTo(1310, 121, 1309, 152, 1267, 151); c.bezierCurveTo(1230, 150, 1221, 129, 1199, 121); c.bezierCurveTo(1168, 109, 1131, 130, 1123, 108); c.lineTo(600, 108); c.closePath(); c.clip();
  c.setTransform(m); fn(); c.restore();
}
/** รอยขาดของถุงที่รั่ว (หน่วยเกม จากกลางท้องถุง) */
export const TEAR = [(465 - DEF.leak.mid[0]) * K, (835 - DEF.leak.mid[1]) * K];
