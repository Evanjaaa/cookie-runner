/**
 * ของที่ลูกสมุนป่วนประจำด่านใช้ร่วมกัน (blossom-mage.js ด่าน 2 · leaf-flyer.js ด่าน 3 · horn-guard.js ด่าน 4)
 *   วางสิ่งกีดขวางเฉพาะที่โล่ง (roomFor) แบบใช้กติกาชนเดียวกับของในแมพ (plant / pull) · หยุดก่อนลานมินิเกม (endOf) · ทำปลาหล่น (gifts) · กล่องคำพูด (drawSay)
 * พิกัดเป็นสนามทั้งหมด (ไม่ใช่จอ)
 */
import { GROUND_Y, VIEW } from './config.js';
import { AUTHOR } from './level.js';
import { gladeOf } from './weekly-map.js';
import { drawCloudTalk, cloudWidth } from './render/cloud-talk.js';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = (k) => k * k * (3 - 2 * k), mix = (a, b, k) => a + (b - a) * k, back = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
export const near = (o, a, b) => o.x < b && o.x + o.w > a;
/** หน้าของน้องตามอาการ (ลูกสมุนทุกตัวบอกเป็นชื่ออาการ) */
export const CAT_FACE = { shock: { eye: 'shocked', mouth: 'shocked' }, sad: { eye: 'crying', mouth: 'sad' }, cross: { eye: 'half', mouth: 'sulky' }, glad: { eye: 'sparkling', mouth: 'happy' } };
const BEFORE = 290, AFTER = 230, NEAR_END = 320;          // ที่โล่งก่อน/หลังชิ้นที่วาง: ลงพื้นจากของชิ้นก่อนทัน และกระโดดพ้นไปแล้วยังตั้งตัวทัน
/** ช่วง a–b ไม่มีของ หลุม พื้นลอย หรือของอันตรายที่ขยับเองเลย */
export const openAir = ({ obstacles, pits = [], plats = [], hazards = [] }, a, b) => !obstacles.some((o) => !o.smashed && near(o, a, b)) && ![pits, plats, hazards].some((list) => list.some((o) => near(o, a, b)));
/** วางของกว้าง w ที่ x ได้ไหม · stars = ดาว/ไอเทมที่ห้ามทับ */
export const roomFor = (scene, x, w = 76, stars = []) => openAir(scene, x - BEFORE, x + w + AFTER) && !stars.some((q) => !q.got && q.x > x - 120 && q.x < x + w + 120);
/** เลยจุดนี้ห้ามวางอะไรแล้ว (ใกล้ลานมินิเกมหรือเส้นชัย) */
export function endOf(g) { const w = g.weekly, open = w.gladeX != null && w.minigame && !w.minigame.used; return w.startX + (open ? w.gladeX + (gladeOf(w.stage.scene)?.from ?? 0) : w.stage.end) - NEAR_END; }
export const starsOf = (g) => g.weekly.pickups.map((p) => ({ x: p.x + g.weekly.startX, got: p.got }));
/** จากจุด from ถึงปลายทาง end วางได้ราวกี่ชิ้น (หน้าออกแบบด่าน) · first/next = ชิ้นแรก/ชิ้นถัดไปห่างอย่างน้อยเท่าไหร่ · wait = รอที่ว่างได้ไกลสุด */
export function countRoom(scene, from, end, stars, { first, next, wait, max, w = 76 }) {
  let n = 0, last = from + first; for (let x = last; x < end - NEAR_END && n < max && x - last < wait; x += 20) if (roomFor(scene, x - w / 2, w, stars)) { n++; x += next; last = x; }
  return n;
}
/** ชิ้นใหม่เข้าสนาม (เรียงตามระยะ เพราะ Game หยุดเช็คชนเมื่อเจอชิ้นที่พ้นจอ) + ปลาแถวนั้นที่ต้องขยับไปอยู่ในทางหลบ */
export function plant(level, x, id, low = false) {
  const list = level.obstacles, o = { ...AUTHOR.propObs(x, id), theme: level.theme, rise: [0, 0] }, i = list.findIndex((v) => v.x > o.x); list.splice(i < 0 ? list.length : i, 0, o);
  const fish = level.fishes.filter((f) => !f.got && Math.abs(f.x - x - o.w / 2) < (low ? o.w / 2 + 40 : 130)).map((f) => ({ f, y0: f.y, y: low ? GROUND_Y - 13 : Math.min(f.y, GROUND_Y - 44 - 92 * (1 - ((f.x - x - o.w / 2) / 130) ** 2)) }));
  return { o, fish };
}
/** ปลาแถวจุดหลบ x ที่ต้องขยับ (ใช้กับ liftFish): over = ขึ้นไปอยู่แนวกระโดด · under = ลงมาแนวหมอบ · run = ลงมาแนววิ่ง */
export const shiftFish = (level, x, way) => level.fishes.filter((f) => !f.got && Math.abs(f.x - x) < 150).map((f) => ({ f, y0: f.y, y: way === 'over' ? Math.min(f.y, GROUND_Y - 44 - 92 * (1 - Math.min(1, ((f.x - x) / 130) ** 2))) : Math.max(f.y, GROUND_Y - (way === 'under' ? 15 : 34)) }));
export function pull(level, o) { const i = level.obstacles.indexOf(o); if (i >= 0 && !o.smashed) level.obstacles.splice(i, 1); }
export const liftFish = (fish, k) => { for (const v of fish) if (!v.f.got) v.f.y = mix(v.y0, v.y, ease(k)); };
/** น้องแตะชิ้นนี้อยู่ไหม */
export function touching(g, o) { const b = g.player.box, x = b.x + g.camera; return x < o.x + o.w && x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y; }
/** ทำปลาหล่น n ตัวจาก (x, y): กระเด็นไปลอยรอในฟองข้างหน้าน้อง เว้นห่างกัน ไม่ทับของเดิม */
export function gifts(train, x0, y0, n) {
  const { level: L, camera } = train.g, spots = [];
  for (let x = camera + train.cx + 330, i = 0; spots.length < n && i < 200; x += 22, i++) {
    if (L.obstacles.some((o) => !o.smashed && near(o, x - 60, x + 60)) || L.pits.some((o) => near(o, x - 40, x + 40)) || L.plats.some((o) => near(o, x - 30, x + 30))) continue;
    const y = [92, 138, 46].map((h) => GROUND_Y - h).find((v) => ![...L.fishes.filter((f) => !f.got), ...spots].some((f) => Math.hypot(f.x - x, f.y - v) < 62)); if (y) spots.push({ x, y });
  }
  spots.forEach((p, i) => train.loose.push({ n: 1, t: -i * 3, gift: true, x0, y0, x: p.x, y: p.y, ph: i * 1.7, v: train.kindAt(p.x) })); train.sound('splash');
}
/** กล่องคำพูด s = { text, t, dur } · หางชี้ที่ (tx, ty) บนจอ */
/** คนพูดยังอยู่ในจอแค่ไหน (1 = อยู่ · 0 = พ้นขอบแล้ว): กล่องคำพูดหุบตามตัวที่ออกจากจอ ไม่ค้างอยู่ที่ขอบ (ผู้ใช้สั่ง 2 ม.ค. 2027) */
export const inFrame = (x) => clamp((VIEW.W + 8 - x) / 34) * clamp((x + 8) / 34);
export function drawSay(c, s, { x, y, tx, ty, tone, f }) {
  const w = cloudWidth(c, s.text) / 2, k = ease(clamp(s.t / 9) * clamp((s.dur - s.t) / 8) * inFrame(tx)); drawCloudTalk(c, { text: s.text, x: clamp(x - w * 0.35, w + 12, VIEW.W - w - 14), y, tx, ty, k, tone, t: f });
}
