/**
 * ลูกสมุนกล้วยในมินิเกมเถาวัลย์ (ด่าน 2 ผจญภัยรายสัปดาห์ · ผู้ใช้ 28 ธ.ค. 2026)
 *
 * ภาพจริง 12 ท่ารอนักวาด (คุณทีเรก) — ระหว่างนี้ใช้ตัวจากไฟล์นักวาดเดิมกางแขน (ท่า tpose) ขยับตามจังหวะแทน
 * วางไฟล์ใน ./swing-slots/ ตั้งชื่อขึ้นต้นด้วยรหัสท่า = ใช้ไฟล์นั้นแทนเอง (ดู swing-slots/README.md)
 *
 * จุดยึด: hold 'grip' = มือที่จับเถา (กลางขอบบน) · 'feet' = เท้า (กลางขอบล่าง)
 */
import { drawBanana, loadBanana } from './banana.js';

const FILES = import.meta.glob('./swing-slots/*.{svg,png,webp}', { query: '?url', import: 'default', eager: true });
export const MINION_H = 88;              // ความสูงตัวบนจอ (น้องแมวสูงราว 90)
const PAPER = MINION_H / 0.7;            // กระดาษนักวาด: ตัวสูง 70% ของกระดาษ
const HAND = [-55, 50];                  // มือที่ถือดาวของตัวชั่วคราว เทียบกลางยอดหัว

/** 12 ท่าตามรายการที่ส่งนักวาด · star = มือที่ถือดาวบนกระดาษ (0..1 จากซ้ายบน) ปรับตอนได้ภาพจริง */
export const SWING_POSES = {
  hide: { slot: 'S1', name: 'ซ่อนในพุ่มไม้', hold: 'feet' },
  pop: { slot: 'S2', name: 'กระโดดออกจากพุ่ม', hold: 'feet' },
  snatch: { slot: 'S3', name: 'แย่งดาว', hold: 'grip', star: [0.2, 0.4] },
  leap: { slot: 'S4', name: 'คว้าเถาวัลย์', hold: 'feet' },
  hang: { slot: 'S5', name: 'ห้อยบนเถา', hold: 'grip', star: [0.2, 0.4] },
  left: { slot: 'S6', name: 'โหนไปซ้าย', hold: 'grip', star: [0.2, 0.4] },
  right: { slot: 'S7', name: 'โหนไปขวา', hold: 'grip', star: [0.2, 0.4] },
  tease: { slot: 'S8', name: 'ยิ้มเยาะน้องแมว', hold: 'grip', star: [0.2, 0.4] },
  shock: { slot: 'S9', name: 'ตกใจ ดาวหลุดมือ', hold: 'grip' },
  flee: { slot: 'S10', name: 'กระโดดหนีเสียหน้า', hold: 'feet' },
  laugh: { slot: 'S11', name: 'หัวเราะดีใจ', hold: 'grip', star: [0.2, 0.4] },
  away: { slot: 'S12', name: 'โหนหนีไปพร้อมดาว', hold: 'grip', star: [0.2, 0.4] },
};

const ART = {};      // รหัส → [ภาพ] เรียงเฟรม
let loading = null;
export function loadSwingMinion() {
  return loading ??= Promise.all([loadBanana(), ...Object.entries(FILES).map(([path, src]) => {
    const name = path.split('/').pop().replace(/\.\w+$/, ''), id = name.match(/^S\d+/i)?.[0].toUpperCase();
    if (!id) return null;
    const im = new Image(), n = +(name.match(/-(\d+)$/)?.[1] || 0); im.src = src;
    return im.decode().then(() => { (ART[id] ||= []).push({ n, im }); ART[id].sort((a, b) => a.n - b.n); }).catch(() => { /* ไฟล์เสีย = ใช้ตัวชั่วคราว */ });
  })]);
}
export const hasPose = (pose) => !!ART[SWING_POSES[pose].slot];

const turn = ([x, y], a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
/** จุดกลางมือที่ถือดาว เทียบจุดจับเถา เมื่อตัวเอียง rot */
export function handAt(pose, rot = 0) {
  const p = SWING_POSES[pose].star;
  return turn(p && hasPose(pose) ? [(p[0] - 0.5) * PAPER, p[1] * PAPER] : HAND, rot);
}
/**
 * วาดหนึ่งท่า · (x, y) = จุดยึดของท่า · rot = เอียงทั้งตัวรอบจุดยึด (ท่าเท้า = รอบกลางตัว)
 * t วินาที · arm = แขนไหวตามแรงเหวี่ยง · sx/sy = ยืดหด
 */
export function drawSwingMinion(ctx, pose, x, y, { rot = 0, t = 0, arm = 0, sx = 1, sy = 1 } = {}) {
  const P = SWING_POSES[pose], art = ART[P.slot], feet = P.hold === 'feet', mid = feet ? -MINION_H / 2 : 0;
  ctx.save(); ctx.translate(x, y + mid); if (rot) ctx.rotate(rot); ctx.scale(sx, sy); ctx.translate(0, -mid);
  if (art) { const { im } = art[Math.floor(t * 8) % art.length], w = PAPER * im.naturalWidth / im.naturalHeight; ctx.drawImage(im, -w / 2, feet ? -PAPER : 0, w, PAPER); }
  else drawBanana(ctx, 0, feet ? 0 : MINION_H - 4, MINION_H / 100, { state: 'tpose', facing: -1, shadow: false, t, arm, tongue: pose === 'tease' || pose === 'laugh' || pose === 'away' });
  ctx.restore();
}
