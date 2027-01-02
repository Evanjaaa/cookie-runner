// src/town/playland/rides.js
// ─────────────────────────────────────────────────────────────
// ลานเครื่องเล่นเหมียว (ผู้ใช้ 24 ธ.ค. 2026): การเคลื่อนไหวของเครื่องเล่น + ลำดับวาด + ไฟกลางคืน
//   กระดานหก    นั่งคนเดียว = หล่นลงแล้วถีบตัวเด้งขึ้น · นั่งสองตัว = สลับกันขึ้นลง
//   ชิงช้า       แกว่งแรงขึ้นตอนมีคนนั่ง สองตัวแกว่งเกือบพร้อมกัน (ไม่ชนกัน)
//   คอนโด       ขึ้นบันได → กระโดดตามแผ่นไม้ → สะพาน → สไลเดอร์ (เดินถึงปลายสะพาน = ไถลเอง)
//   เห็ด         เหยียบแล้วเด้ง หมวกยุบดึ๋ง · อุโมงค์ไหมพรม = มุดเข้าไปเล่นจ๊ะเอ๋ เดินออกได้สองข้าง
// ท่าของน้องที่เล่นอยู่: rideSpot() บอกจุดวาง/มุมเอียง/ท่าทาง — main.js ใช้ชุดเดียวกันทั้งตัวเราและเพื่อนออนไลน์
// ─────────────────────────────────────────────────────────────
import { GY } from '../layout.js';
import { cached } from '../world.js';
import { bake, put, scaleOf } from '../picnic/bake.js';
import { createGumball, drawGumballFrame, GUMBALL } from '../../render/gumball.js';
import { LAND, GACHA, SEESAW, SWINGS, CONDO, CONDO_LINES, CONDO_BLOCK, condoX, SLIDE, SHROOMS, SHROOM_K, TUNNEL } from './spots.js';
import { condoBack, condoFront, condoNear } from './art-condo.js';
import { seesawPlank, seesawBase, swingFrame, swingSeat, swingRope, shroomStem, shroomCap, tunnelBack, tunnelFront, tunnelTail, tunnelShade, BALL } from './art-rides.js';
import { drawLandGround, drawLandFence } from './art-land.js';
import { drawFestoon, drawFestoonGlow } from './art-lights.js';

const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = (u) => u * u * (3 - 2 * u);
const inView = (camX, vw, x0, x1) => x1 > camX - 20 && x0 < camX + vw + 20;
/** ช่วงที่มีเครื่องเล่น (แต่ละชิ้นวางแยกกันได้ในผังเมือง) */
const SPAN = (() => { const q = [GACHA.x, SEESAW.x, SWINGS.x, CONDO.left, CONDO.left + 830, SHROOMS[0].x, SHROOMS[3].x, TUNNEL.x]; return [Math.min(...q) - 170, Math.max(...q) + 170]; })();

// ── สถานะ ─────────────────────────────────────────────────────
const see = { a: 0.05, v: 0, ph: 0, l: 0, r: 0, side: 1 }, sw = [{ amp: 0, n: 0 }, { amp: 0, n: 0 }];
const caps = SHROOMS.map(() => ({ d: 0, v: 0 }));
let clock = 0, tailKick = 0, gachaHop = -999;
/** เหยียบเห็ด (id ผิว) — คืนลำดับเห็ด 0..3 (เสียงโน้ตไต่ขึ้น) · −1 = ไม่ใช่เห็ด */
export function shroomHit(id) { const i = SHROOMS.findIndex((s) => s.id === id); if (i >= 0) caps[i].v = 3.2; return i; }
/** ตู้กาช่าเล็กดุ๊กดิ๊ก (กดเปิดตู้) */
export const gachaWiggle = () => { gachaHop = clock; };

/**
 * เดินเครื่องเล่นหนึ่งก้าว — riders = [{ id: ที่นั่ง, x }] ของทุกตัวในเมือง (เรา + เพื่อน)
 * คืนเหตุการณ์เสียงของกระดานหก: 'down' ปลายไม้แตะพื้น · 'up' ถีบขึ้น · null
 */
export function stepLand(dt, riders) {
  clock += dt;
  see.l = see.r = sw[0].n = sw[1].n = 0;
  for (const q of riders) {
    if (q.id === 'seesaw') { if (q.x < SEESAW.x) see.l++; else see.r++; }
    else if (q.id === 'swingset') sw[q.x < SWINGS.x ? 0 : 1].n++;
  }
  // กระดานหก: เป้าหมายขึ้นกับว่ามีใครนั่งบ้าง แล้วไม้ไหลตามแบบสปริงนุ่ม
  const both = see.l && see.r, one = !both && (see.l || see.r), was = see.ph;
  let want = 0.05 * see.side, ev = null;
  if (both) { see.ph += dt / 104; want = SEESAW.max * Math.sin(see.ph * TAU); if (Math.floor(was * 2 + 0.5) !== Math.floor(see.ph * 2 + 0.5)) ev = 'down'; }
  else if (one) {
    see.side = see.l ? -1 : 1; see.ph += dt / 92;
    want = see.side * SEESAW.max * (1 - 1.42 * Math.pow(Math.sin((see.ph % 1) * Math.PI), 1.15));   // ลงสุด → ถีบขึ้น → หล่นลงใหม่
    if (Math.floor(was) !== Math.floor(see.ph)) ev = 'down'; else if (Math.floor(was + 0.88) !== Math.floor(see.ph + 0.88)) ev = 'up';
  } else see.ph = 0;
  see.v += ((want - see.a) * 0.055 - see.v * 0.3) * dt; see.a = clamp(see.a + see.v * dt, -SEESAW.max - 0.02, SEESAW.max + 0.02);
  for (const s of sw) s.amp += ((s.n ? 0.24 : 0.022) - s.amp) * Math.min(1, (s.n ? 0.018 : 0.012) * dt);
  for (const m of caps) { m.v += (-m.d * 0.2 - m.v * 0.16) * dt; m.d += m.v * dt; if (Math.abs(m.d) < 0.01 && Math.abs(m.v) < 0.01) m.d = m.v = 0; }
  tailKick *= Math.pow(0.95, dt);
  return ev;
}

// ── ที่นั่ง/ท่าของน้อง ─────────────────────────────────────────
const W = TAU / 112;
/** มุมชิงช้าตัวที่ i (รูปแบบเดียวกับ swingAt ของลานปิกนิก) */
export function landSwing(x, t) {
  const i = x < SWINGS.x ? 0 : 1, s = sw[i], k = SWINGS.k, q = t * W - i * 0.35;
  return { px: SWINGS.x + SWINGS.seats[i] * k, py: GY - SWINGS.ring * k, a: s.amp * Math.sin(q), v: s.amp * Math.cos(q), L: SWINGS.L * k, amp: s.amp };
}
/** จุดนั่งบนกระดานหก: กลางเบาะฝั่ง x · a = มุมไม้ · up = 0..1 ฝั่งนี้ลอยสูงแค่ไหน */
export function seesawSeat(x) {
  const d = x < SEESAW.x ? -1 : 1, k = SEESAW.k, px = d * SEESAW.seat, py = -46, cs = Math.cos(see.a), sn = Math.sin(see.a);
  return { x: SEESAW.x + (px * cs - py * sn) * k, y: GY - SEESAW.piv * k + (px * sn + py * cs) * k, a: see.a, dir: -d, up: 0.5 - (d * see.a) / SEESAW.max / 2, vy: d * see.v };
}

// อุโมงค์ไหมพรม: วนเล่นซ่อนแอบ (เฟรม) — มุดเข้าไปแล้วแอบหลังลูกไหมทันที → โผล่ครึ่งตัวจ๊ะเอ๋ → กลับมากลาง → แอบอีกฝั่ง
const PEEK = [[0, 0], [6, 0], [32, 1], [96, 1], [110, 0.5], [182, 0.5], [206, 0]], LOOP = 250;
/** t = เฟรมตั้งแต่มุดเข้าไป · คืนระยะเลื่อน (หน่วยเมือง) + ท่า */
export function tunnelPose(t) {
  const n = Math.max(0, t) % LOOP, side = Math.floor(Math.max(0, t) / LOOP) % 2 ? 1 : -1;
  let u = 0;
  for (let i = 1; i < PEEK.length; i++) if (n <= PEEK[i][0]) { const [a, p] = PEEK[i - 1], [b, q] = PEEK[i]; u = p + (q - p) * ease((n - a) / (b - a)); break; }
  const boo = n > 104 && n < 186;
  return { dx: side * u * 92, hop: boo ? -Math.abs(Math.sin((n - 104) * 0.13)) * 5 * (1 - (n - 104) / 90) : 0, tilt: boo ? -side * 0.16 : 0, boo, side, pop: n >= 110 && n < 111.5 };
}

/** ตัดภาพน้องให้อยู่ในขอบลูกไหม (ตอนแอบ ตัวไม่โผล่ออกข้างลูก) */
const ballPath = new Path2D(BALL);
export function clipBall(c) { const m = c.getTransform(); c.translate(TUNNEL.x, GY); c.scale(TUNNEL.k * 0.965, TUNNEL.k * 0.965); c.translate(0, -4); c.clip(ballPath); c.setTransform(m); }   // หดเข้าไปนิดหนึ่ง ขอบลูกปิดมิด ไม่เห็นเสี้ยวขาว (ผู้ใช้ 25 ธ.ค.)
/** ตัดภาพน้องที่กำลังมุดเข้าซุ้มสไลเดอร์ ให้อยู่ใต้หลังคาซุ้ม (หู/หางไม่โผล่เหนือผนังนอก) · ซ้ายของเสาหอไม่ตัด */
const archPath = new Path2D('M-4000 -4000 H905 V235 A86 86 0 0 1 991 149 H1022 A86 86 0 0 1 1108 235 V4000 H-4000Z');
export function clipArch(c) { const m = c.getTransform(); c.translate(condoX(0), GY - CONDO.oy * CONDO.k); c.scale(CONDO.k, CONDO.k); c.clip(archPath); c.setTransform(m); }

/** ยืนบนชาน/ชั้นหอซ้ายหลังเสาหน้า: เท้าไม่โผล่ใต้ปลอกเสา (ปลอกจบเหนือเส้นเท้านิดเดียว · ผู้ใช้ 25 ธ.ค. "ขาน้องทะลุเสา") · id = ผิวที่ยืน */
const POST_GAP = { 'cond:deck': [[668, 50], [860, 50], 256], 'cond:hut': [[202, 49], [376, 49], 290] };
export function clipPosts(c, id) {
  const g = POST_GAP[id]; if (!g) return;
  const y = GY + (g[2] - CONDO.oy) * CONDO.k, p = new Path2D(); p.rect(condoX(-600), GY - 900, 3000, 1400);
  for (const [x, w] of g.slice(0, 2)) p.rect(condoX(x), y, w * CONDO.k, 26);
  c.clip(p, 'evenodd');
}

const WALL = [condoX(CONDO_BLOCK[0]), condoX(CONDO_BLOCK[1]), GY + (CONDO_BLOCK[2] - CONDO.oy) * CONDO.k, GY + (CONDO_BLOCK[3] - CONDO.oy) * CONDO.k];
/** ชนพื้นที่ตันหลังเสาขวาของคอนโด (q = ตัวเราหรือเพื่อนที่อยู่ข้างใน) → true = หยุดเดิน · หล่นลงมาในช่องพอดี = ดันออกทางซ้าย */
export function condoWall(q, dt) {
  if (q.room !== 'condo' || q.x <= WALL[0] || q.x > WALL[1] || q.y <= WALL[2] || q.y > WALL[3]) return false;
  q.x = Math.max(WALL[0], q.x - 7 * dt); return true;
}

// ── สไลเดอร์ ──────────────────────────────────────────────────
const PATH = (() => {   // จุดบนทางไถล (หน่วยเมือง) + ความชัน เดินทีละเฟรมด้วยแรงโน้มถ่วง/แรงเสียดทานเดียวกันทุกเครื่อง
  const p = SLIDE.map(([x, y]) => [condoX(x), GY + (y - CONDO.oy) * CONDO.k]), out = [];
  const at = (s) => { for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], L = Math.hypot(bx - ax, by - ay); if (s <= L || i === p.length - 1) { const u = Math.min(1, s / L); return [ax + (bx - ax) * u, ay + (by - ay) * u, Math.atan2(by - ay, bx - ax), s > L]; } s -= L; } };
  let s = 0, v = 0.9, ang = 0.5;
  for (let i = 0; i < 400; i++) { const [x, y, a, end] = at(s); ang += (a - ang) * 0.16; out.push([x, y, ang, v]); if (end) break; v = clamp(v + 0.16 * Math.sin(a) - 0.006 * v - 0.012, 0.9, 5.4); s += v; }
  return out;
})();
export const HOP_IN = 16;   // เฟรมกระโดดจากสะพานลงปากสไลเดอร์
export const SLIDE_END = HOP_IN + PATH.length - 1;
/** ตำแหน่งบนสไลเดอร์ เฟรมที่ t หลังออกจากปลายสะพาน (x0, y0) · from = เริ่มกลางทาง (เฟรมของทางไถล · 0 = ปากซุ้ม) */
export function slideAt(t, from = 0, x0 = condoX(896), y0 = GY + (CONDO_LINES.deck[0][1] - CONDO.oy) * CONDO.k) {
  if (!from && t < HOP_IN) {
    const u = clamp(t / HOP_IN, 0, 1), [x1, y1, a] = PATH[0];
    return { x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u * u - Math.sin(u * Math.PI) * 12, a: a * u, v: 2 };
  }
  const [x, y, a, v] = PATH[clamp(Math.floor(from + (from ? t : t - HOP_IN)), 0, PATH.length - 1)];
  return { x, y, a, v };
}
/** เฟรมของทางไถลที่ใกล้ x (กระโดดลงมากลางสไลเดอร์) */
export const slideFrom = (x) => Math.max(1, PATH.findIndex((p) => p[0] >= x));
export const slideDone = (t, from = 0) => (from ? from + t : t - HOP_IN) >= PATH.length - 1;

// ── วาด ───────────────────────────────────────────────────────
const condoBox = [-6, -2, 1390, 584], nearBox = [892, 300, 386, 268];
const inCondo = (c, fn) => { c.save(); c.translate(condoX(0), GY - CONDO.oy * CONDO.k); c.scale(CONDO.k, CONDO.k); fn(c); c.restore(); };
const still = (c, key, k, box, draw) => { c.save(); c.scale(k, k); cached(c, key, ...box, (g) => { g.lineCap = g.lineJoin = 'round'; draw(g); }); c.restore(); };
/** ชิ้นที่หมุน/แกว่ง: ภาพอบไว้ในหน่วยของแบบ */
const live = (c, key, box, draw) => put(c, bake('land:' + key, box, scaleOf(c), draw));
const at = (c, x, fn) => { c.save(); c.translate(x, GY); fn(); c.restore(); };

let machine = null;
function gacha(c, t) {
  machine ??= createGumball(1.25);
  const u = clock - gachaHop, q = u < 40 ? Math.sin(u * 0.55) * Math.exp(-u * 0.09) : 0;
  at(c, GACHA.x, () => {
    c.save(); c.scale(GACHA.k, GACHA.k);
    cached(c, 'land:gachaBase', -170, -22, 340, 40, (g) => {
      const o = (y, h, r, a, b) => { const q0 = g.createLinearGradient(0, y, 0, y + h); q0.addColorStop(0, a); q0.addColorStop(1, b); g.fillStyle = q0; g.beginPath(); g.roundRect(-r, y, r * 2, h, h / 2); g.fill(); };
      g.fillStyle = 'rgba(92,46,142,.16)'; g.beginPath(); g.ellipse(0, 6, 166, 9, 0, 0, TAU); g.fill();
      o(-6, 15, 146, '#FFD98F', '#E2A04C'); o(-14, 13, 134, '#FFE3EC', '#F59DB8');
    });
    c.translate(0, -12); c.rotate(q * 0.07); c.scale(1 + q * 0.03, 1 - q * 0.04); c.translate(-GUMBALL.W / 2, -398);
    drawGumballFrame(c, machine, t / 60);
    c.restore();
  });
}
function drawSeesaw(c) {
  at(c, SEESAW.x, () => {
    c.scale(SEESAW.k, SEESAW.k);
    const tip = Math.sin(see.a) * SEESAW.half;
    for (const d of [-1, 1]) { const h = clamp((82 - 19 - d * tip) / 82, 0, 1); c.fillStyle = `rgba(92,46,142,${0.2 - h * 0.1})`; c.beginPath(); c.ellipse(d * 172, 1, 44 - h * 8, 5, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(0, -SEESAW.piv); c.rotate(see.a); live(c, 'plank', [-218, -112, 436, 138], seesawPlank); c.restore();
    cached(c, 'land:seeBase', -110, -114, 220, 126, (g) => { g.lineCap = g.lineJoin = 'round'; seesawBase(g); });
  });
}
function drawSwings(c, t) {
  at(c, SWINGS.x, () => still(c, 'land:swingF', SWINGS.k, [-230, -290, 460, 302], swingFrame));
  for (const i of [0, 1]) {
    const q = landSwing(SWINGS.x + (i ? 1 : -1), t);
    c.save(); c.translate(q.px, q.py); c.scale(SWINGS.k, SWINGS.k);
    // เชือกแต่ละเส้นแขวนจากห่วงของตัวเอง (ห่วงไม่ขยับ) ลากไปหาปลอกบนเบาะที่เอียงไปกับน้อง
    const cs = Math.cos(q.a), sn = Math.sin(q.a), end = SWINGS.L - 6;
    for (const d of [-1, 1]) {
      const hx = d * SWINGS.rope, dx = hx * cs - end * sn - hx, dy = hx * sn + end * cs;
      c.save(); c.translate(hx, 0); c.rotate(-Math.atan2(dx, dy)); c.scale(1, Math.hypot(dx, dy) / end); live(c, 'rope', [-12, -6, 24, end + 8], (g) => swingRope(g, end)); c.restore();
    }
    c.rotate(q.a); live(c, 'swing' + i, [-62, SWINGS.L - 20, 124, 56], (g) => swingSeat(g, SWINGS.L, i ? 'lilac' : 'pink', SWINGS.rope)); c.restore();
  }
}
function drawShrooms(c, camX, vw) {
  SHROOMS.forEach((m, i) => {
    if (!inView(camX, vw, m.x - 50, m.x + 50)) return;
    at(c, m.x, () => {
      const q = clamp(caps[i].d, -10, 14);
      still(c, 'land:stem' + i, SHROOM_K, [-54, -m.h + 30, 108, m.h - 18], (g) => shroomStem(g, m.h));
      c.scale(SHROOM_K, SHROOM_K); c.translate(0, -m.h + q * 0.9); c.scale(1 + q * 0.012, 1 - q * 0.016);
      live(c, 'cap' + i, [-m.r - 4, -4, m.r * 2 + 8, m.r * 1.1 + 8], (g) => shroomCap(g, m.r, m.col));
    });
  });
}
const BALL_BOX = [-150, -272, 322, 282];
function drawTunnel(c, t) {
  at(c, TUNNEL.x, () => {
    c.scale(TUNNEL.k, TUNNEL.k);
    cached(c, 'land:tunS', -180, -14, 380, 30, tunnelShade);
    c.save(); c.translate(134, -34); c.rotate(-0.04 + Math.sin(t * 0.035) * (0.07 + tailKick * 0.3)); live(c, 'tail', [-26, -24, 112, 56], tunnelTail); c.restore();
    cached(c, 'land:tunB', -74, -154, 148, 152, (g) => tunnelBack(g));
    cached(c, 'land:tunF', ...BALL_BOX, (g) => tunnelFront(g));
  });
}

/** พื้นลาน รั้วเตี้ย เสาไฟงานวัดกับสายไฟ: อยู่หลังร้านและเครื่องเล่นทุกชิ้น */
export function drawLand(c, camX, vw, t) {
  if (inView(camX, vw, LAND[0] - 40, LAND[1] + 40)) { drawLandGround(c, camX, vw); drawLandFence(c, camX, vw); }
  drawFestoon(c, camX, vw, t);
}
/** เครื่องเล่นทุกชิ้น (ก่อนม่านแสง หลังตัวน้อง) */
export function drawPlayland(c, camX, vw, t) {
  if (inView(camX, vw, GACHA.x - 70, GACHA.x + 70)) gacha(c, t);
  if (inView(camX, vw, SEESAW.x - 150, SEESAW.x + 150)) drawSeesaw(c);
  if (inView(camX, vw, SWINGS.x - 160, SWINGS.x + 160)) drawSwings(c, t);
  if (inView(camX, vw, condoX(0), condoX(1390))) inCondo(c, () => { cached(c, 'land:condoB', ...condoBox, condoArt(condoBack)); cached(c, 'land:condoF', ...condoBox, condoArt(condoFront)); cached(c, 'land:condoN', ...nearBox, condoArt(condoNear)); });
  drawShrooms(c, camX, vw);
  if (inView(camX, vw, TUNNEL.x - 120, TUNNEL.x + 170)) drawTunnel(c, t);
}
const condoArt = (fn) => (g) => { g.lineCap = g.lineJoin = 'round'; fn(g); };
/** ตู้กาช่าเล็กในช่องไอคอนแผนที่ (0, 0 = กลางฐาน) */
export function drawGachaIcon(c, k) { machine ??= createGumball(1.25); c.save(); c.scale(k, k); c.translate(-GUMBALL.W / 2, -398); drawGumballFrame(c, machine, 0); c.restore(); }

/**
 * ชิ้นหน้าของคอนโด/อุโมงค์ ทับตัวน้องที่อยู่ข้างใน (วาดหลังม่านแสง จึงต้องมืดเท่าของจริง)
 * which = 'condo' | 'slide' (ผนังสไลเดอร์ข้างใกล้ตา) | 'tunnel' · veil = ม่านแสงเย็น/กลางคืนของเมือง (null = กลางวัน)
 */
let layer = null;
export function drawRoomFront(c, which, camX, vw, veil) {
  const paint = (g) => {
    if (which === 'condo') inCondo(g, () => cached(g, 'land:condoF', ...condoBox, condoArt(condoFront)));
    else if (which === 'slide') inCondo(g, () => cached(g, 'land:condoN', ...nearBox, condoArt(condoNear)));
    else { g.save(); g.translate(TUNNEL.x, GY); g.scale(TUNNEL.k, TUNNEL.k); cached(g, 'land:tunF', ...BALL_BOX, (h) => tunnelFront(h)); g.restore(); }
  };
  if (!veil) { paint(c); return; }
  const m = c.getTransform(), [a, b, y0, h] = which === 'condo' ? [condoX(0), condoX(1160), GY - CONDO.oy * CONDO.k - 4, CONDO.oy * CONDO.k + 16] : which === 'slide' ? [condoX(nearBox[0]), condoX(nearBox[0] + nearBox[2]), GY + (nearBox[1] - CONDO.oy) * CONDO.k, nearBox[3] * CONDO.k] : [TUNNEL.x - 114, TUNNEL.x + 132, GY - 204, 212];
  const x0 = Math.max(a, camX - 2), x1 = Math.min(b, camX + vw + 2);
  if (x1 <= x0) return;
  const w = Math.ceil((x1 - x0) * m.a) + 2, hh = Math.ceil(h * m.d) + 2, px = Math.floor(x0 * m.a + m.e), py = Math.floor(y0 * m.d + m.f);
  layer ||= document.createElement('canvas'); if (layer.width < w || layer.height < hh) { layer.width = Math.max(layer.width, w); layer.height = Math.max(layer.height, hh); }
  const g = layer.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, hh); g.setTransform(m.a, 0, 0, m.d, m.e - px, m.f - py);
  paint(g);
  g.save(); g.globalCompositeOperation = 'source-atop'; veil(g); g.restore();
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(layer, 0, 0, w, hh, px, py, w, hh); c.restore();
}

/** ไฟกลางคืน (หลังม่านแสง · c อยู่ในพิกัดเมือง): ในหอคอนโด ปากอุโมงค์ ตู้กาช่า · หมวกเห็ดเรืองแสงตามสี */
export function drawPlaylandLights(c, camX, vw, t, a, level, glow) {
  drawFestoonGlow(c, camX, vw, t, a, level, glow);
  if (!inView(camX, vw, ...SPAN)) return;
  const amber = '255,190,110', pearl = '255,244,200', pink = '255,160,198', spill = a * (0.25 + 0.24 * level), Y = (py) => GY + (py - CONDO.oy) * CONDO.k;
  glow(c, GACHA.x, GY - 92, 62, 74, pink, 0.4 * a); if (level) glow(c, GACHA.x, GY + 4, 74, 16, pink, spill);
  for (const [px, py, r] of [[314, 226, 62], [789, 186, 62]]) { glow(c, condoX(px), Y(py), r, r * 0.8, amber, 0.5 * a); glow(c, condoX(px), Y(py - 34), 9, 9, pearl, 0.95 * a); }
  glow(c, condoX(493), Y(506), 40, 34, amber, 0.55 * a); glow(c, condoX(1022), Y(232), 50, 44, pink, 0.42 * a);
  if (level) for (const px of [314, 789]) glow(c, condoX(px), GY + 6, 120, 18, amber, 0.8 * spill);
  for (const d of [-1, 1]) { const x = SWINGS.x + d * 157 * SWINGS.k, y = GY - 213 * SWINGS.k; glow(c, x, y, 34, 34, pink, 0.5 * a); glow(c, x, y, 11, 11, pearl, 0.7 * a); }
  SHROOMS.forEach((m, i) => { const col = ['255,170,200', '255,220,120', '150,245,200', '214,170,255'][i], b = 0.78 + 0.22 * Math.sin(t * 0.035 + i * 1.7) + clamp(caps[i].d, 0, 8) * 0.06, y = GY - (m.h - 18) * SHROOM_K; glow(c, m.x, y, 52, 38, col, 0.46 * a * b); if (level) glow(c, m.x, GY + 4, 56, 13, col, 0.9 * spill * b); });
  glow(c, TUNNEL.x + 6, GY - 58, 56, 58, amber, 0.5 * a); if (level) glow(c, TUNNEL.x, GY + 6, 96, 17, amber, spill);
  glow(c, SEESAW.x, GY - SEESAW.piv * SEESAW.k, 30, 30, amber, 0.4 * a);
}
