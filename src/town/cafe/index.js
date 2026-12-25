// src/town/cafe/index.js
// ─────────────────────────────────────────────────────────────
// ลานอาหารเหมียว — ตัวคุมฝั่งเกม (ผู้ใช้ 22 ธ.ค. 2026) · กติกาใน rules.js · ส่วนที่เหมือนกันทุกร้าน (สถานะ สั่ง จ่าย ท่ากิน แถบบนจอ) ใน diner.js
//   ไฟล์นี้ = ของที่นี่ที่เดียว: หุ่นประจำโต๊ะ เสียงหุ่น ประตูร้าน การวาดโต๊ะ/จาน · ภาพใน table/robot/food-art.js · หน้าจอใน tablet.js
//
//   ยังไม่ต่อห้อง = เล่นคนเดียว สถานะอยู่ในเครื่อง · ต่อห้องแล้ว = ใช้สถานะของห้อง ทุกจอเห็นตรงกัน
//   main.js เป็นเจ้าของตัวน้อง: ไฟล์นี้ถามว่า "ตอนนี้น้องนั่งเก้าอี้ไหน" ทุกเฟรม แล้วทำให้สถานะลานตรงกันเอง
//   (ลุกเพราะเดิน/กระโดด/วาป/เข้าร้าน = เห็นเองทุกทาง ไม่ต้องไล่ใส่คำสั่งลุกทุกที่)
// ─────────────────────────────────────────────────────────────
import { RULES, plan, botAt, BOT_HOME, eaten, MOVING, TABLES, SEAT_DX, TOP_RX, T } from './rules.js';
import { catOf, dish, CATS, MENU } from './menu.js';
import { drawSetBack, drawSetRoof, drawSetTop, drawSetPole, SEAT_H } from './table-art.js';
import { slotPos, botPose, drawBot, drawBotFront, drawBotFx, SQUIRT, dishesOn, drawDishes } from './robot-art.js';
import { THEMES } from './parts.js';
import { createDiner, shade, onLayer } from './diner.js';
import { GY, CAFE_DX, FOOD_X } from '../layout.js';
import { zoneDraw, zoneVeil } from '../zone-shift.js';
import { openRestaurantDoor } from '../town-restaurant.js';

const side = (si) => (si ? 1 : -1), MOUTH_Y = GY - SEAT_H - 37;
/** หน้าตาแท็บเล็ตของร้านนี้ (tablet.js) */
export const VENUE = { id: 'cafe', title: 'ลานอาหารเหมียว', cats: CATS, menu: MENU, first: 'main', colors: ['#F9A9B8', '#9FD6AA', '#CBB1E9'], bot: 'cafe', paid: 'หุ่นยนต์กำลังไปรับอาหาร รอที่โต๊ะแป๊บเดียวนะ' };
const D = createDiner({
  R: RULES, T, field: 'cafe', units: TABLES.length, seats: 2, venue: VENUE, labels: { sit: 'นั่งทานอาหาร' },
  tableOf: (ti) => ({ no: ti, name: THEMES[ti].name }),
  seat: (ti, si) => ({ x: TABLES[ti].x + side(si) * SEAT_DX, y: GY - SEAT_H }),
  mouth: (ti, si, near) => ({ x: TABLES[ti].x + side(si) * (SEAT_DX - 1 - near * 4), y: MOUTH_Y }),
  slot: (ti, si, id) => ({ x: TABLES[ti].x + slotPos(si, id).x + side(si) * 6, y: GY - 53 }),
  pill: (ti, si, both) => ({ x: TABLES[ti].x + side(si) * 16, y: GY - (both ? 116 : 92) }),   // เหนืออาหาร ไม่บังหน้าน้องกับป้ายกดนั่ง
  crumb: {
    omurice: ['#FFD24E', '#FFF6E4', '#E2503C'], salmon: ['#F98F5C', '#FFF6E4'], curry: ['#B06A32', '#FFF6E4', '#F2A33A'], ebi: ['#F2B04A', '#FFE3A0'], steak: ['#A5563C', '#FFF1C8'],
    pancake: ['#F2C878', '#F6A52E', '#EF5A6C'], fries: ['#FFD352', '#F0B030'], taiyaki: ['#E5A358', '#FFF0B8'], cake: ['#FFF6EE', '#F5C86A', '#EF5A6C'], mochi: ['#FFB9CB', '#FFFFFF', '#A9CF7E'],
    friedrice: ['#FBDD92', '#F78A34', '#86C052'], ramen: ['#FFDD8C', '#C07C35', '#86C052'], spaghetti: ['#FFCE6C', '#DB4334', '#FFF3C4'], pizza: ['#F7AE54', '#FFE58A', '#E04A42'], chickenrice: ['#FFFDF4', '#FBE2C2', '#94401C'],
    donut: ['#FF9CC0', '#FFDF6C', '#C6A6F6'], pudding: ['#FFE592', '#C8702A'], nugget: ['#FBB94C', '#FFDC8A', '#E8483A'], icecream: ['#FFABC4', '#FFF3DC', '#AEE4D6'], mangorice: ['#FFFFFF', '#FFCF36'],
  },
});
const { C, now, biteOf, drop, lift } = D;
export const { init: initCafe, onNet: cafeNet, onReply: cafeReply, offline: cafeOffline, pose: cafePose } = D;
/** เก้าอี้ของที่นี่ตรง x (place จาก layout.js) → { ti, si } · ไม่ใช่โต๊ะลานอาหาร = null */
export function cafeSeat(p, x) {
  if (p?.kind !== 'cafe') return null;
  const ti = +p.id.slice(4);
  return { ti, si: x - CAFE_DX > TABLES[ti].x ? 1 : 0 };
}
/** นั่งตรงนี้ได้ไหม → '' หรือข้อความบอกผู้เล่น · ป้ายบนปุ่มตอนยืนหน้าเก้าอี้ */
export const cafeBlock = (p, x) => { const s = cafeSeat(p, x); return D.block(s.ti, s.si); };
export const cafeLabel = (p, x) => { const s = cafeSeat(p, x); return D.label(s.ti, s.si); };

// ── ร้านกับลานวางแยกกันได้ (ผังเมือง ผู้ใช้ 26 ธ.ค. 2026) ──
// ห้องออนไลน์คิดเส้นทางหุ่นจากประตูที่ BOT_HOME เสมอ → ฝั่งเกมยืด/กลับทิศทางเดินให้เริ่มที่ประตูร้านจริง (เวลาเท่าเดิม ไม่ต้องอัปห้อง)
//   ร้านอยู่ไกลเกิน FAR = หุ่นโผล่ที่ขอบลานฝั่งที่ร้านอยู่แทน
const FAR = 1150, DOOR = FOOD_X - CAFE_DX, NEAR = Math.abs(DOOR - TABLES[1].x) < FAR;
const HOME = NEAR ? DOOR : DOOR < TABLES[1].x ? TABLES[0].x - 300 : TABLES[2].x + 300;
function fromDoor(b) {
  const s = b?.step;
  if (HOME === BOT_HOME || !s || s.k === 'shift' || !MOVING.has(s.k)) return b;
  const stand = s.k === 'go' ? s.b : s.k === 'back' ? s.a : BOT_HOME + 1, to = (x) => HOME + ((x - BOT_HOME) * (stand - HOME)) / (stand - BOT_HOME);
  if (s.a === BOT_HOME) s.home = true;
  b.x = to(b.x); s.a = to(s.a); s.b = to(s.b);
  return b;
}

// ── ทุกเฟรม ─────────────────────────────────────────────────────
const poses = TABLES.map(() => null), last = TABLES.map(() => ({ key: '', land: '', roll: 0, wipe: 0 }));
/** v = { sit, here, camX, vw, busy } (diner.js) */
export function cafeStep(dt, view) {
  const v = { ...view, camX: view.camX - CAFE_DX };   // ในไฟล์นี้ทุกตำแหน่งเป็นพิกัดของโซน (zone-shift.js)
  const seen = (x) => x > v.camX - 70 && x < v.camX + v.vw + 70;
  if (!D.step(dt, v, (tb, ti, t) => {
    const b = fromDoor(botAt(tb, ti, t)), L = last[ti];
    if (tb.jobs.length && NEAR) botDoor(tb, ti, t, L, seen(HOME));
    poses[ti] = b ? botPose(b, ti, t) : null;
    if (b) botSound(b, poses[ti], L, dt, seen(b.x), t); else L.key = '';
  })) poses.fill(null);
}
const hooks = { sfx: (...a) => D.hooks().sfx(...a) };
/** ประตูร้านอาหารเหมียวเปิดรอหุ่นออก/กลับเข้า (เปิดก่อนครึ่งวิ แล้วปิดเองเมื่อพ้นประตู) */
function botDoor(tb, ti, t, L, on) {
  for (const j of tb.jobs) {
    const st = plan(j, ti), back = st.at(-2), end = st.at(-1), out = j.x0 === BOT_HOME && t > j.t0 - 560 && t < j.t0 + 620, home = !j.cut && t > back.t1 - 1050 && t < end.t1 - 260;
    if (!out && !home) continue;
    openRestaurantDoor(160);
    const key = j.t0 + (home ? 'in' : 'out');
    if (L.door !== key) { L.door = key; if (on) hooks.sfx('botDoor'); }
  }
}
function botSound(b, p, L, dt, on, t) {
  const key = b.job.t0 + ':' + b.steps.indexOf(b.step), s = b.step;
  if (key !== L.key) {
    const fresh = t - s.t0 < 500;   // เพิ่งเลื่อนเข้าจอ/กลับมาเปิดหน้าเว็บ = ไม่เล่นเสียงย้อนหลัง
    L.key = key; L.land = '';
    if (on && fresh) {
      if (s.k === 'greet') hooks.sfx('botMeow', b.job.k === 'serve' ? 1 : 0.86);
      else if (s.k === 'bye') hooks.sfx('botHappy');
    }
  }
  if (!on) return;
  if (MOVING.has(s.k) && (L.roll += dt) > 15) { L.roll = 0; hooks.sfx('botRoll', Math.min(1, 6 * b.u * (1 - b.u) / 1.5)); }
  if (s.k === 'place' && b.u >= T.land && L.land !== key) { L.land = key; if (b.u < T.land + 0.25) hooks.sfx('dish'); }
  if (s.k === 'pick' && b.u >= T.grab && L.land !== key) { L.land = key; if (b.u < T.grab + 0.25) hooks.sfx('dishUp'); }
  if (s.k === 'spray') SQUIRT.forEach((q, i) => { if (b.u >= q && L.land !== key + i && (i || L.land === '')) { L.land = key + i; if (b.u < q + 0.12) hooks.sfx('spray', i); } });
  if (s.k === 'wipe' && b.u > 0.12 && b.u < 0.84 && (L.wipe += dt) > 20) { L.wipe = 0; hooks.sfx('wipe'); }
}

// ── วาด ────────────────────────────────────────────────────────
const inView = (ti, camX, vw) => { const x = TABLES[ti].x; return x > camX - 150 && x < camX + vw + 150; };
const SIP = { any: [29, 5.5, -0.2], cocoa: [29, 1, -0.26] };   // [เลื่อนเข้าหาน้อง, ขึ้นลง, เอียง] ตอนดื่ม
function plates(ti, t) {
  const list = dishesOn(C()[ti], ti, t, (st, i) => eaten(st, i, t)), hand = poses[ti]?.carry;
  for (const q of list) {
    const d = q.si ? 1 : -1, k = lift[ti][q.si][q.i], b = biteOf(C()[ti].s[q.si], t), me = b?.i === q.i ? b : null;
    if (catOf(q.id).id === 'drink') { const w = SIP[q.id] || SIP.any; q.x += d * w[0] * k; q.dy = (w[1] + drop(ti, q.si)) * k; q.r = w[2] * k; }   // แก้วเลื่อนมาใต้คาง ปลายหลอด/ขอบแก้วจ่อปากพอดี ไม่บังหน้า
    else { q.x += d * 5 * k; q.dy = -1.6 * k - (me && me.n && me.u < 0.08 ? Math.sin((me.u / 0.08) * Math.PI) * 1.8 : 0); }
  }
  if (hand && poses[ti].k === 'pick') { const st = C()[ti].s.find((s) => s.food[hand.slot]?.id === hand.id); hand.e = st ? eaten(st, hand.slot, t) : 1; }
  return list;
}
function front(c, ti, t, veil) {
  c.save(); c.translate(TABLES[ti].x, GY); drawSetTop(c, ti); c.restore();
  if (veil) {   // กลางคืน: หน้าโต๊ะมืดเท่าฉาก แต่อาหารกับแขนหุ่นยังเห็นชัด (ไฟใต้ร่มส่อง)
    shade(c, veil, 0.8);
    shade(c, (g) => { const x = TABLES[ti].x, w = g.createRadialGradient(x, GY - 58, 4, x, GY - 58, TOP_RX + 14); w.addColorStop(0, 'rgba(255,190,130,.5)'); w.addColorStop(1, 'rgba(255,190,130,.12)'); g.fillStyle = w; g.fillRect(x - TOP_RX - 30, GY - 122, TOP_RX * 2 + 60, 116); }, 1);
  }
  drawDishes(c, plates(ti, t), GY, TABLES[ti].x);
  if (poses[ti]) { drawBotFront(c, poses[ti], ti); if (poses[ti].front >= 0) { c.save(); c.translate(TABLES[ti].x, GY); drawSetPole(c, ti); c.restore(); } }   // เสาร่มอยู่หน้าไหล่หุ่น แขนลอดหลังเสา
  if (veil) shade(c, veil, 0.28);
}
/** เย็น/กลางคืน: โต๊ะที่หุ่นกำลังทำงานหรือมีอาหารวางอยู่ ต้องวาดหน้าโต๊ะหลังม่านแสงด้วย (เติมลง sat) */
export function cafeLit(sat) { C().forEach((tb, ti) => { if (tb.s.some((s) => s.food.length) || (poses[ti] && !MOVING.has(poses[ti].k))) sat.add(ti); }); }
/** เย็น/กลางคืน หลังม่านแสง: หุ่นสว่างกว่าฉาก (ตัวเอกของลาน) — ส่วนที่เก้าอี้/โต๊ะ/เสาร่มบังอยู่ตัดออกให้ยังอยู่ข้างหลัง
 *  ตัวทึบเสมอ ทาม่านแสงบาง ๆ ในตัวแทนการลดความทึบ (เดินผ่านหน้าตู้กระจกที่เปิดไฟ ห้ามเห็นตู้ทะลุตัว) · จางเฉพาะตอนเข้า-ออกประตูร้าน (p.a) */
export const drawCafeNight = zoneDraw(CAFE_DX, (c, camX, vw, veil) => night(c, camX, vw, zoneVeil(CAFE_DX, veil))), drawCafeBack = zoneDraw(CAFE_DX, (c, camX, vw, sat) => back(c, camX, vw, sat)),
  drawCafeFront = zoneDraw(CAFE_DX, (c, camX, vw, sat, veil) => fronts(c, camX, vw, sat, zoneVeil(CAFE_DX, veil))), drawCafeFx = zoneDraw(CAFE_DX, (c, camX, vw) => fx(c, camX, vw));
function night(c, camX, vw, veil) {
  poses.forEach((p, ti) => {
    if (!p || p.x < camX - 60 || p.x > camX + vw + 60) return;
    const near = Math.max(0, 1 - Math.abs(p.x - HOME) / 110);   // ตรงประตูร้าน = แสงในร้านส่องเต็มตัว
    onLayer(c, p.x - 62, GY - 138, 124, 146, p.a, (g) => {
      drawBot(g, { ...p, a: 1 }, ti, GY);
      if (veil) shade(g, veil, 0.34 * (1 - near));
      g.globalCompositeOperation = 'destination-out';
      TABLES.forEach(({ x }, i) => { if (Math.abs(x - p.x) > 170) return; g.save(); g.translate(x, GY); drawSetBack(g, i); drawSetRoof(g, i); drawSetTop(g, i); g.restore(); });
      g.globalCompositeOperation = 'source-over';
    });
  });
}
/** ชั้นหลังน้อง: หุ่น → เก้าอี้ โต๊ะ ร่ม · โต๊ะที่ไม่มีใครนั่ง = วาดหน้าโต๊ะกับอาหารตรงนี้เลย · sat = Set ของโต๊ะที่มีคนนั่ง */
function back(c, camX, vw, sat) {
  const t = now();
  poses.forEach((p, ti) => { 
    if (!p || p.x < camX - 60 || p.x > camX + vw + 60) return;
    if (p.a < 0.99) onLayer(c, p.x - 62, GY - 138, 124, 146, p.a, (g) => drawBot(g, { ...p, a: 1 }, ti, GY));   // เข้า-ออกประตูร้าน: จางทั้งตัวพร้อมกัน ไม่เห็นชิ้นส่วนซ้อน
    else drawBot(c, p, ti, GY);
  });
  TABLES.forEach(({ x }, ti) => {
    if (!inView(ti, camX, vw)) return;
    c.save(); c.translate(x, GY); drawSetBack(c, ti); drawSetRoof(c, ti); c.restore();
    if (!sat.has(ti)) front(c, ti, t);
  });
}
/** ชั้นหน้าน้องที่นั่ง: หน้าโต๊ะ อาหาร แขนหุ่น · veil(g) = ทาแสงเย็น/กลางคืนให้เท่าฉาก (กลางวัน = null) */
function fronts(c, camX, vw, sat, veil) {
  const t = now();
  for (const ti of sat) {
    if (!inView(ti, camX, vw)) continue;
    if (!veil) { front(c, ti, t); continue; }
    onLayer(c, TABLES[ti].x - TOP_RX - 30, GY - 122, TOP_RX * 2 + 60, 116, 1, (g) => front(g, ti, t, veil));
  }
}
/** ชั้นบนสุด: คำที่ลอยเข้าปาก เศษขนม หัวใจ ป้ายนับถอยหลัง ประกาย ฟองคำพูดหุ่น */
function fx(c, camX, vw) {
  D.drawFx(c, (x) => x > camX - 150 && x < camX + vw + 150);
  poses.forEach((p) => { if (p && p.x > camX - 60 && p.x < camX + vw + 60) drawBotFx(c, p, GY); });
}
/** ทดสอบ (dev): อ่านสถานะ/สั่งแทนอีกที่นั่ง */
export const cafeDebug = { ...D.debug, poses, dish };
