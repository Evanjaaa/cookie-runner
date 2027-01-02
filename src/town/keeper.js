// src/town/keeper.js
// ─────────────────────────────────────────────────────────────
// ท่าทาง+สายตาของแม่ค้าประจำร้าน — ใช้ทั้งในฉากในร้าน (interior.js) และในตู้ของซุ้มแลกของบนถนน (town-exchange.js)
// แยกจาก interior.js เพราะหน้าแรกของเกมวาดซุ้มบนแผนที่ด้วย จะได้ไม่ต้องโหลดภาพฉากในร้านทั้งชุด
// ยืนว่าง: หายใจ กะพริบตา ขยับปาก แกว่งหาง (ตัววาดทำเองตาม t) + เอียงหัวช้า ๆ มองซ้ายขวาเป็นพัก ๆ
// เจอกันครั้งแรก = โบกมือทัก · จากนั้นทุก ~8–12 วินาที เล่นท่าทักลูกค้าหนึ่งท่า (ท่าเดียวกับหน้าแรก — ท่ายืนที่ไม่หลบหลังเคาน์เตอร์)
// ─────────────────────────────────────────────────────────────
import { drawCat2, CAT2_KEEPERS } from '../render/cat2.js';
import { HOME_MOVES } from '../home-moves.js';

const KEEP_MOVES = HOME_MOVES.filter((m) => m.id === 'wave' || m.id === 'heart');
// สถานะต่อที่ยืน (ในร้าน / ในตู้ซุ้มแลกของบนถนน): act = { move, start, next } · start = tick ที่เริ่มท่า · next = tick ที่จะเล่นท่าถัดไป
export const newKeeper = () => ({ act: null, eye: { x: 0, y: 0, tx: 0, ty: 0, w: 0, until: -1 }, t: 0, x: 0 });

// ── สายตาตามผู้เล่น (ผู้ใช้ 1 พ.ย.) ── tx/ty = เป้า (-1..1) เทียบหัวน้อง · w = น้ำหนักการมองตาม (ค่อย ๆ เข้า/ออก ไม่ให้ตาวูบ)
export function glance({ eye, t }, dx, dy, hold) {
  eye.tx = Math.max(-1, Math.min(1, dx));
  eye.ty = Math.max(-1, Math.min(1, dy));
  eye.until = t + hold;
}
export function lookAtPlayer({ eye }, sh, t) {
  const on = t < eye.until;
  eye.w += ((on ? 1 : 0) - eye.w) * 0.12;
  eye.x += (eye.tx - eye.x) * 0.2;
  eye.y += (eye.ty - eye.y) * 0.2;
  if (eye.w < 0.01 || (sh.gaze != null && !sh.idle)) return sh;   // ท่าที่สั่งสายตาเอง: ไม่แย่ง
  const w = eye.w, mix = (a, b) => (a || 0) * (1 - w) + b * w;
  // หัวหันตามนิด + ตาดำกรอกไปชัด ๆ (pupilX/Y)
  return { ...sh, gaze: mix(sh.gaze, eye.x * 0.6), gazeY: mix(sh.gazeY, eye.y * 0.45), pupilX: mix(sh.pupilX, eye.x * 0.32), pupilY: mix(sh.pupilY, eye.y * 0.28) };
}
export function keeperShape(S, t) {
  let act = S.act;
  if (!act) act = { move: KEEP_MOVES[0], start: t + 24, next: 0 };   // เพิ่งเข้าร้าน: รอฉากจางเข้าแล้วโบกมือทัก
  const r = t - act.start;
  if (act.move && r >= act.move.dur) act = { move: null, last: act.move, start: 0, next: t + 480 + Math.random() * 240 };
  if (!act.move && t >= act.next) {
    const pool = KEEP_MOVES.filter((m) => m !== act.last);   // ไม่ซ้ำท่าล่าสุด
    act = { move: pool[Math.floor(Math.random() * pool.length)], start: t, next: 0 };
  }
  S.act = act;
  if (act.move && t >= act.start) return { ...act.move.shape(t - act.start), turn: 0 };
  // ยืนว่าง: เอียงหัวช้า ๆ + เหลือบมองซ้าย/ขวาเป็นพัก (ตาไปก่อน หัวตามนิด)
  const T = t / 60, look = Math.sin(T * 0.37) > 0.6 ? 1 : Math.sin(T * 0.37) < -0.75 ? -1 : 0;
  return { turn: 0, tilt: Math.sin(T * 0.8) * 0.04 + look * 0.04, gaze: look * 0.7, idle: true };
}

// ── ในตู้ของซุ้มแลกของ ──
let booth = newKeeper();
/** แม่ค้าในตู้ซุ้มแลกของ: มองไปทาง (dx, dy) -1..1 ค้างไว้ hold เฟรม */
export const boothLook = (dx, dy, hold) => glance(booth, dx, dy, hold);
/** โบกมือทัก (เปิดหน้าแลก) / ส่งหัวใจขอบคุณ (แลกสำเร็จ) ทันที */
export function boothAct(id) { booth.act = { move: KEEP_MOVES.find((m) => m.id === id), start: booth.t + 2, next: 0 }; }
/** แม่ค้ายืนที่อื่นนอกฉากในร้าน (ในตู้ของซุ้มแลกของ — town-exchange.js) · (x, y) = เท้า · still = ยืนเฉยบนแผนที่ */
export function drawKeeperAt(c, id, x, y, scale, t, still = false) {
  const s = CAT2_KEEPERS.find((d) => d.shop === id);
  if (!s) return;
  let sh = { turn: 0, idle: true };
  if (!still) {
    if (t < booth.t || t - booth.t > 420) booth = newKeeper();   // เดินกลับมาหาใหม่ = โบกมือทักอีกครั้ง
    booth.t = t;
    sh = lookAtPlayer(booth, keeperShape(booth, t), t);
  }
  drawCat2(c, x, y - (sh.lift || 0) * scale, scale, s, t, { k: 1, shape: sh });
}
