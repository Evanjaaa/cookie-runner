/**
 * ปลาปักเป้า — ภาพผู้ใช้ pufferfish-poses-v01.svg (29 ธ.ค. 2026) ตัวเดียวกันสองร่าง: ปกติ / พองตัว
 * ในไฟล์หันซ้าย ตรงนี้กลับให้หันขวา · (x, y) = กลางตัว · r = รัศมีตอนปกติ · puff 0..1 = พองรับการชน · dizzy = เห็นดาวหลังชน
 */
import text from './fish-art/pufferfish-poses-v01.svg?raw';
import { bakePart, openSvg, pivot, put } from './svg-parts.js';

const TAU = Math.PI * 2, ART = {};
const POSE = {
  thin: { id: 'pose-01-normal', at: [410, 498], tail: [[630, 366, 172, 252], 662, 504], body: [[94, 276, 596, 450], ['bump-1', 'bump-2', 'bump-3', 'bump-4', 'bump-5', 'body', 'mouth', 'lower-fins', 'body-colors', 'belly', 'muzzle', 'spots', 'highlights', 'blush', 'blush-marks']], eye: [[186, 430, 62, 78], 217, 468], fin: [[348, 470, 142, 148], 364, 548] },
  fat: { id: 'pose-02-inflated', at: [1266, 458], tail: [[1536, 360, 172, 256], 1560, 492], body: [[922, 120, 680, 660], ['spine-1', 'spine-2', 'spine-3', 'spine-4', 'spine-5', 'spine-6', 'spine-7', 'spine-8', 'spine-9', 'spine-10', 'body', 'cheek', 'tail-base', 'body-colors', 'belly', 'spines', 'muzzle', 'spots', 'highlights', 'blush', 'blush-marks']], eye: [[1064, 372, 62, 78], 1094, 411], fin: [[1264, 438, 142, 152], 1282, 516] },
};
export async function loadPuffer() {
  await Promise.all(Object.entries(POSE).map(async ([n, p]) => {
    const svg = openSvg(text, p.id), id = (q) => `${p.id}-${q}`, one = (show, box) => bakePart(svg, { show: show.map(id), box, k: 0.36 });
    const [tail, body, eye, fin] = await Promise.all([one(['tail', 'tail-details'], p.tail[0]), one(p.body[1], p.body[0]), one(['eye', 'eye-glint'], p.eye[0]), one(['side-fin'], p.fin[0])]);
    ART[n] = { tail, body, eye, fin };
  }));
}

export function drawPuffer(ctx, x, y, r, { t = 0, puff = 0, dizzy = false, rot = 0, alpha = 1 } = {}) {
  const fat = puff > 0.3, n = fat ? 'fat' : 'thin', p = POSE[n], a = ART[n]; if (!a) return;
  const c = ctx, k = r * (fat ? 0.0044 + 0.0023 * puff : 0.00435 + 0.0022 * puff), br = Math.sin(t * 0.13) * 0.025, flap = Math.sin(t * (0.3 + puff * 0.45)), blink = !puff && !dizzy && t % 170 < 7 ? 0.12 : 1;
  c.save(); c.globalAlpha *= alpha; c.translate(x, y); c.rotate(rot); c.scale(-k * (1 + br), k * (1 - br)); c.translate(-p.at[0], -p.at[1]);
  pivot(c, a.tail, p.tail[1], p.tail[2], { rot: flap * 0.13, sx: 0.92 + 0.08 * Math.cos(t * 0.3) });
  put(c, a.body); pivot(c, a.eye, p.eye[1], p.eye[2], { sy: blink });
  pivot(c, a.fin, p.fin[1], p.fin[2], { rot: Math.sin(t * (0.24 + puff * 0.5) + 1) * 0.2, sx: 0.94 + 0.06 * flap });
  c.restore();
  if (dizzy) for (let i = 0; i < 3; i++) {          // ดาวหมุนรอบหัวหลังชน
    const q = t * 0.16 + i / 3 * TAU; c.save(); c.globalAlpha *= alpha; c.translate(x + Math.cos(q) * r * 1.5, y - r * 1.35 + Math.sin(q) * r * 0.42); c.rotate(q); c.fillStyle = '#FFE066'; c.strokeStyle = '#8A5A12'; c.lineWidth = 1; c.lineJoin = 'round'; c.beginPath();
    for (let j = 0; j < 10; j++) { const w = j / 10 * TAU, m = r * (j % 2 ? 0.13 : 0.29); c.lineTo(Math.cos(w) * m, Math.sin(w) * m); } c.closePath(); c.fill(); c.stroke(); c.restore();
  }
}
