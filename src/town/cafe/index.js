// src/town/cafe/index.js
// ─────────────────────────────────────────────────────────────
// ลานอาหารเหมียว — ตัวคุมฝั่งเกม (ผู้ใช้ 22 ธ.ค. 2026) · กติกาอยู่ใน rules.js · ภาพใน table/robot/food-art.js · หน้าจอใน tablet.js
//
//   ยังไม่ต่อห้อง = เล่นคนเดียว สถานะอยู่ในเครื่อง (local) · ต่อห้องแล้ว = ใช้สถานะของห้อง (net) ทุกจอเห็นตรงกัน
//   main.js เป็นเจ้าของตัวน้อง: ไฟล์นี้ถามว่า "ตอนนี้น้องนั่งเก้าอี้ไหน" ทุกเฟรม แล้วทำให้สถานะลานตรงกันเอง
//   (ลุกเพราะเดิน/กระโดด/วาป/เข้าร้าน = เห็นเองทุกทาง ไม่ต้องไล่ใส่คำสั่งลุกทุกที่)
// ─────────────────────────────────────────────────────────────
import { newCafe, act, advance, plan, botAt, BOT_HOME, seatOf, sitBlock, eaten, eatingNow, holdLeft, onTable, MOVING, TABLES, SEAT_DX, TOP_RX, T } from './rules.js';
import { catOf, dish, priceOf } from './menu.js';
import { drawSetBack, drawSetRoof, drawSetTop, drawSetPole, SEAT_H } from './table-art.js';
import { slotPos, botPose, drawBot, drawBotFront, drawBotFx, SQUIRT, dishesOn, drawDishes } from './robot-art.js';
import { THEMES } from './parts.js';
import { openTablet, paintTablet, closeTablet, tabletOpen, tabletDone, paintBar } from './tablet.js';
import { payMeal, wallet, gemCost } from '../wallet.js';
import { GY } from '../layout.js';
import { openRestaurantDoor } from '../town-restaurant.js';
import { RUN_TURN } from '../../render/cat2-run.js';

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ramp = (u, a, b) => { u = clamp((u - a) / (b - a)); return u * u * (3 - 2 * u); };
const H0 = { sfx() {}, toast() {}, stand() {}, send() {}, nameOf: () => 'เพื่อน', pause() {}, paid() {} };
let hooks = H0;
export function initCafe(h) { hooks = { ...H0, ...h }; }

// ── สถานะ + นาฬิกา ─────────────────────────────────────────────
let local = newCafe(), net = null;   // net = { cafe, off (นาฬิกาห้อง − เครื่องนี้), id }
const C = () => (net ? net.cafe : local);
const ME = () => (net ? net.id : 'me');
const now = () => Date.now() + (net ? net.off : 0);
/** ห้องส่งสถานะลานมา (ตอนเข้าห้อง และทุกครั้งที่มีคนทำอะไร) */
export function cafeNet(m, id) {
  if (!Array.isArray(m?.cafe) || m.cafe.length !== TABLES.length) return;
  const off = m.now - Date.now();
  // ข้อความมาช้าเท่าไรนาฬิกาก็ช้าเท่านั้น → เก็บค่าที่มาถึงไวที่สุด
  net = { cafe: m.cafe, off: net?.id === id ? Math.max(net.off, off) : off, id };
  if (asking && seatOf(net.cafe, id)) asking = null;
}
/** ห้องตอบคำสั่งสั่งอาหาร/แจ้งว่าทำไม่ได้ */
export function cafeReply(m) {
  if (m.n && waitOrder?.n === m.n) { const w = waitOrder; waitOrder = null; w.done(m.why ? { why: m.why } : { ok: 1 }); return; }
  if (!m.why) return;
  if (m.a === 'sit') { asking = null; hooks.stand(); }
  hooks.toast(WHY[m.why] || WHY.bad);
}
/** สายหลุด/ออกจากห้อง: เล่นต่อคนเดียวด้วยมื้อที่ค้างอยู่ (ที่นั่งคนอื่นว่างลง) */
export function cafeOffline() {
  if (!net) return;
  const off = net.off, me = net.id, sh = (v) => (v ? v - off : 0);
  local = net.cafe.map((tb) => ({
    s: tb.s.map((st) => (st.who === me
      ? { ...st, who: 'me', at: sh(st.at), left: sh(st.left), got: sh(st.got), end: sh(st.end), free: sh(st.free), food: st.food.map((f) => ({ ...f, tb: sh(f.tb) })) }
      : newCafe()[0].s[0])),
    inv: null, jobs: tb.s.some((st) => st.who === me) ? tb.jobs.map((j) => ({ ...j, t0: sh(j.t0), cut: sh(j.cut) || undefined })) : [],
  }));
  if (waitOrder) { const w = waitOrder; waitOrder = null; w.done({ why: 'net' }); }
  net = null; asking = null;
}

const WHY = {
  busy: 'ที่นั่งนี้มีเพื่อนนั่งอยู่แล้วนะเหมียว', hold: 'เจ้าของอาหารจานนี้กำลังจะกลับมา รอแป๊บนะ', clean: 'หุ่นยนต์กำลังเก็บโต๊ะ รอให้สะอาดก่อนน้า',
  eating: 'กินของบนโต๊ะให้หมดก่อน แล้วค่อยสั่งรอบใหม่นะ', wait: 'เพื่อนกำลังสั่งอาหารให้อยู่ รออีกนิดนะ', gift: 'ตอนนี้ยังสั่งให้เพื่อนไม่ได้แล้วนะ',
  alone: 'ยังไม่มีเพื่อนนั่งด้วยเลย', late: 'คำชวนหมดเวลาแล้ว', seat: 'ต้องนั่งที่โต๊ะก่อนนะ', net: 'เชื่อมต่อห้องไม่ได้ ลองใหม่อีกครั้งนะ', bad: 'ยังทำไม่ได้ตอนนี้ ลองใหม่อีกครั้งนะ',
};
/** เก้าอี้ของที่นี่ตรง x (place จาก layout.js) → { ti, si } · ไม่ใช่โต๊ะลานอาหาร = null */
export function cafeSeat(p, x) {
  if (p?.kind !== 'cafe') return null;
  const ti = +p.id.slice(4);
  return { ti, si: x > TABLES[ti].x ? 1 : 0 };
}
/** นั่งตรงนี้ได้ไหม → '' หรือข้อความบอกผู้เล่น */
export function cafeBlock(p, x) {
  const s = cafeSeat(p, x), why = sitBlock(C(), s.ti, s.si, ME(), now());
  return why ? WHY[why] || WHY.bad : '';
}
/** ป้ายบนปุ่มตอนยืนหน้าเก้าอี้ */
export function cafeLabel(p, x) {
  const s = cafeSeat(p, x), why = sitBlock(C(), s.ti, s.si, ME(), now());
  return why === 'clean' ? 'กำลังเก็บโต๊ะ' : why === 'hold' ? 'มีคนจองอยู่' : C()[s.ti].s[s.si].food.length ? 'กลับมากินต่อ' : 'นั่งทานอาหาร';
}

// ── ส่งคำสั่ง ───────────────────────────────────────────────────
let asking = null, waitOrder = null, orderNo = 0;
function request(m) {
  if (net) { hooks.send(m); return { ok: 1, sent: 1 }; }
  return act(local, m, 'me', now());
}
/** ทำให้ที่นั่งในสถานะตรงกับที่น้องนั่งอยู่จริง */
function reconcile(sit) {
  const cur = seatOf(C(), ME()), key = sit ? 's' + sit.ti + sit.si : 'x';
  if (sit ? cur?.ti === sit.ti && cur.si === sit.si : !cur) { asking = null; return; }
  if (asking?.key === key && performance.now() - asking.t < 2500) return;   // รอห้องตอบ
  asking = { key, t: performance.now() };
  const r = request(sit ? { a: 'sit', ...sit } : { a: 'stand' });
  if (r.why) { asking = null; if (sit) { hooks.stand(); hooks.toast(WHY[r.why] || WHY.bad); } }
}
function submitOrder(m) {
  if (!net) return Promise.resolve(act(local, m, 'me', now()));
  return new Promise((done) => {
    const n = ++orderNo;
    waitOrder = { n, done };
    hooks.send({ ...m, n });
    setTimeout(() => { if (waitOrder?.n === n) { waitOrder = null; done({ why: 'net' }); } }, 6000);
  });
}
/** กดจ่ายเงิน → { ok, msg } · เล่นคนเดียว: จ่ายก่อนแล้วสั่ง · ในห้อง: ห้องรับออเดอร์ก่อนแล้วค่อยหักทอง (ไม่มีทางเสียทองฟรี) */
async function checkout(mine, gift, pay = 'gold') {
  const order = { a: 'order', mine, gift }, ids = [...mine, ...gift];
  const dry = act(structuredClone(C()), order, ME(), now());
  if (dry.why) return { ok: false, msg: WHY[dry.why] || WHY.bad };
  if (pay === 'gems' ? wallet().gems < gemCost(priceOf(ids)) : wallet().gold < priceOf(ids)) return { ok: false, msg: `${pay === 'gems' ? 'อัญมณี' : 'ทอง'}ไม่พอ ลองเลือกเมนูใหม่ดูนะ` };
  const room = !!net;
  let paid = null;
  if (!room) { paid = await payMeal(ids, pay); if (!paid.ok) return paid; }
  const r = await submitOrder(order);
  if (r.why) return { ok: false, msg: WHY[r.why] || WHY.bad };
  if (room) paid = await payMeal(ids, pay);
  hooks.paid();
  return { ok: true, note: paid.ok ? paid.note || '' : `${paid.msg} มื้อนี้หุ่นยนต์เลี้ยงให้นะ` };
}

// ── ท่านั่งกิน: ตัวจากไฟล์ท่านั่งใหม่ของคุณโมจิ (ผู้ใช้ 22 ธ.ค. · ชั่วคราวจนกว่าจะได้ภาพท่านั่งกิน) ────
// turn ต้องเป็น 0 และใช้ได้เฉพาะช่องใน MOJI_SIT_OK (cat2.js) — ใส่ turn / gaze / blush = น้องส้มจะกลับไปเป็นตัววาดเดิม
/** จังหวะกิน/ดื่มของที่นั่งนี้ → { id, i, n (คำที่), u (0..1 ในคำ), drink, near (โน้มเข้าหา 0..1) } · ไม่ได้กิน = null */
function biteOf(st, t) {
  const e = eatingNow(st, t);
  if (!e) return null;
  const cat = catOf(e.id), cyc = cat.eat / cat.bites, n = Math.floor(e.ms / cyc), u = (e.ms % cyc) / cyc, drink = cat.id === 'drink';
  const near = drink ? ramp(u, 0.26, 0.42) * (1 - ramp(u, 0.93, 1)) : Math.max(ramp(u, 0.6, 0.86), n ? 1 - ramp(u, 0.04, 0.2) : 0);
  return { ...e, n, u, drink, near };
}
/**
 * ท่าของน้องที่นั่งเก้าอี้ (ti, si) — ใช้ทั้งตัวเราและเพื่อน · เก้าอี้ซ้ายหันขวา เก้าอี้ขวากลับภาพ (main.js ตั้ง dir)
 * who = เจ้าของที่นั่ง (ไม่ตรงกับสถานะ = นั่งเฉย ๆ)
 */
export function cafePose(ti, si, who = ME()) {
  const st = C()[ti].s[si], t = now(), base = { sit: 1, turn: 0, noHang: 1 };
  if (st.who !== who || !st.on) return base;
  if (st.end) { const k = clamp((t - st.end) / 260); return { ...base, mood: 'happy', tilt: Math.sin(t * 0.006) * 0.06 * k, mouth: 0.25 * k }; }
  const b = biteOf(st, t);
  if (!b) {
    if (!st.food.length) return base;
    const k = ramp(t, st.got - 1400, st.got - 600);   // จานมาถึงแล้ว: ตาโตมองของกิน
    return { ...base, pupilX: 0.2 * k, pupilY: 0.28 * k, tilt: 0.04 * k + Math.sin(t * 0.005) * 0.02, mouth: 0.22 * k };
  }
  const s = { ...base, lean: (b.drink ? 0.13 : 0.085) * b.near, tilt: 0.1 * b.near, pupilX: 0.2 * b.near, pupilY: 0.3 * b.near };
  if (b.drink) {
    if (b.near > 0.6) s.shut = 1;
    else if (b.n && b.u < 0.26) { s.mood = 'happy'; s.mouth = 0.5 * (1 - ramp(b.u, 0.16, 0.26)); }
    s.tilt += b.near * Math.sin(t * 0.012) * 0.012;
  } else {
    const chew = b.n && b.u > 0.04 && b.u < 0.6 ? ramp(b.u, 0.04, 0.12) * (1 - ramp(b.u, 0.5, 0.6)) : 0;
    if (chew > 0.25) s.mood = 'happy';
    s.mouth = Math.max(ramp(b.u, 0.76, 0.9), (0.1 + 0.2 * Math.abs(Math.sin(t * 0.014))) * chew);
    if (b.n && b.u < 0.04) s.mouth = 1 - b.u * 20;
    s.tilt += chew * Math.sin(t * 0.007) * 0.035;
  }
  return s;
}
const mouthX = (ti, si, near) => TABLES[ti].x + (si ? 1 : -1) * (SEAT_DX - 1 - near * 4);
const MOUTH_Y = GY - SEAT_H - 37;

// ── เศษขนม หัวใจ ────────────────────────────────────────────────
const CRUMB = {
  omurice: ['#FFD24E', '#FFF6E4', '#E2503C'], salmon: ['#F98F5C', '#FFF6E4'], curry: ['#B06A32', '#FFF6E4', '#F2A33A'], ebi: ['#F2B04A', '#FFE3A0'], steak: ['#A5563C', '#FFF1C8'],
  pancake: ['#F2C878', '#F6A52E', '#EF5A6C'], fries: ['#FFD352', '#F0B030'], taiyaki: ['#E5A358', '#FFF0B8'], cake: ['#FFF6EE', '#F5C86A', '#EF5A6C'], mochi: ['#FFB9CB', '#FFFFFF', '#A9CF7E'],
};
let bits = [];
const add = (o) => { if (bits.length < 90) bits.push({ t: 0, vx: 0, vy: 0, g: 0, r: 2, life: 46, ...o }); };
function crumbs(ti, si, id) {
  const col = CRUMB[id] || ['#FFE4B0'], x = mouthX(ti, si, 1);
  for (let i = 0; i < 5; i++) add({ k: 'dot', x: x + (Math.random() - 0.5) * 8, y: MOUTH_Y + 3, vx: (Math.random() - 0.5) * 1.3, vy: -0.7 - Math.random() * 0.8, g: 0.085, r: 0.9 + Math.random() * 0.9, col: col[i % col.length], life: 34 });
}
function hearts(ti, si, n = 1) {
  for (let i = 0; i < n; i++) add({ k: 'heart', x: TABLES[ti].x + (si ? 1 : -1) * SEAT_DX + (Math.random() - 0.5) * 34, y: GY - SEAT_H - 62 - Math.random() * 14, vx: (Math.random() - 0.5) * 0.3, vy: -0.55 - Math.random() * 0.25, r: 3.4 + Math.random() * 2, col: i % 2 ? '#FF8FB3' : '#FFB3CC', life: 70, t: -i * 7 });
}
function stepBits(dt) { for (const b of bits) { b.t += dt; if (b.t < 0) continue; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter((b) => b.t < b.life); }

// ── ทุกเฟรม ─────────────────────────────────────────────────────
const poses = TABLES.map(() => null), last = TABLES.map(() => ({ key: '', land: '', roll: 0, wipe: 0 })), bites = TABLES.map(() => [{ k: '', end: 0 }, { k: '', end: 0 }]), lift = TABLES.map(() => [[0, 0, 0], [0, 0, 0]]);
let seatKey = '', invWas = null, uiSig = '', barAt = 0;
/**
 * v = { sit: { ti, si } | null ที่น้องนั่งอยู่จริง, here: อยู่ในเมือง (ไม่ใช่ในร้าน/บนเรือ), camX, vw, busy: มีหน้าต่างอื่นเปิดอยู่ }
 */
export function cafeStep(dt, v) {
  const t = now(), cafe = C();
  advance(cafe, t);
  reconcile(v.sit);
  stepBits(dt);
  if (!v.here) { poses.fill(null); if (tabletOpen()) closeTablet(); ui(v, t); return; }
  const seen = (x) => x > v.camX - 70 && x < v.camX + v.vw + 70;
  TABLES.forEach((_, ti) => {
    const tb = cafe[ti], b = botAt(tb, ti, t), L = last[ti];
    if (tb.jobs.length) botDoor(tb, ti, t, L, seen(BOT_HOME));
    poses[ti] = b ? botPose(b, ti, t) : null;
    if (b) botSound(b, poses[ti], L, dt, seen(b.x), t); else L.key = '';
    tb.s.forEach((st, si) => {
      const e = biteOf(st, t), B = bites[ti][si], k = e ? e.i + ':' + e.n : '', mine = st.who === ME(), on = seen(TABLES[ti].x);
      if (e && k !== B.k) {
        if (!e.drink && e.n > 0 && B.k) { if (on) crumbs(ti, si, e.id); if (on && mine) hooks.sfx('nom'); if (e.n % 2 === 0) hearts(ti, si, 1); }
        B.k = k; B.sip = 0;
      }
      if (e?.drink && e.near > 0.9 && !B.sip) { B.sip = 1; if (on && mine) hooks.sfx('sip'); }
      if (!e) B.k = B.k && st.food.length ? B.k : '';
      if (st.end && st.on && B.end !== st.end && t - st.end < 1500) { if (on) hearts(ti, si, 7); if (mine) hooks.sfx('yum'); }
      B.end = st.end;
      for (let i = 0; i < 3; i++) lift[ti][si][i] += ((e?.i === i ? (e.drink ? e.near : 0.55 + 0.45 * e.near) : 0) - lift[ti][si][i]) * Math.min(1, 0.16 * dt);
    });
  });
  ui(v, t);
}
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

// ── หน้าจอสั่งอาหาร + แถบบนจอ ─────────────────────────────────────
/** สิ่งที่หน้าจอต้องรู้ทั้งหมด (tablet.js วาดจากก้อนนี้ก้อนเดียว) · ไม่ได้นั่ง = null */
function model(t) {
  const cafe = C(), at = seatOf(cafe, ME());
  if (!at) return null;
  const tb = cafe[at.ti], st = tb.s[at.si], fr = tb.s[1 - at.si], inv = tb.inv;
  return {
    ti: at.ti, table: THEMES[at.ti].name, gold: wallet().gold, gems: wallet().gems,
    friend: fr.on ? { name: hooks.nameOf(fr.who), eating: fr.food.length > 0 } : null,
    // none ยังไม่ชวน · sent เราชวนไปแล้ว · ok เพื่อนยอม เราเลือกให้ได้ · asked เพื่อนชวนเรา · host เพื่อนกำลังสั่งให้เรา
    inv: !inv ? 'none' : inv.from === at.si ? (inv.st === 'ok' ? 'ok' : 'sent') : inv.st === 'ok' ? 'host' : 'asked',
    phase: !st.food.length ? 'menu' : st.end ? 'full' : t < st.got ? 'serve' : 'eat',
    food: st.food.map((f, i) => ({ id: f.id, i, e: eaten(st, i, t), on: t >= f.tb, cur: eatingNow(st, t)?.i === i })),
  };
}
const tabletHooks = {
  sfx: (...a) => hooks.sfx(...a), toast: (s) => hooks.toast(s), checkout, send: (m) => { const r = request(m); if (r.why) hooks.toast(WHY[r.why] || WHY.bad); uiSig = ''; return r; },
  onOpen: () => hooks.pause(true), onClose: () => { hooks.pause(false); uiSig = ''; },
};
export function openCafeMenu() { const m = model(now()); if (m && m.phase === 'menu') { openTablet(m, tabletHooks); return true; } return false; }
/** นั่งโต๊ะว่างอยู่ (ยังไม่มีของบนโต๊ะ) = ปุ่มใช้งานเปิดเมนูให้ */
export const cafeCanOrder = () => { const m = model(now()); return !!m && m.phase === 'menu'; };
function ui(v, t) {
  const m = v.here ? model(t) : null, key = m && v.sit ? v.sit.ti + '' + v.sit.si : '';
  if (key !== seatKey) {
    seatKey = key; invWas = null;
    if (!key) { if (tabletOpen()) closeTablet(); }
    else if (m.phase === 'menu') { if (!v.busy) openTablet(m, tabletHooks); }
    else if (m.phase !== 'full') hooks.toast('กลับมาทันพอดี กินต่อได้เลยนะเหมียว');
  }
  if (m) {
    if (m.inv === 'asked' && !tabletOpen() && !v.busy) openTablet(m, tabletHooks);
    if (invWas === 'sent' && m.inv === 'none' && m.friend && !m.friend.eating) hooks.toast(`${m.friend.name} ขอสั่งเองนะ`);
    if (invWas === 'sent' && m.inv === 'ok') { hooks.sfx('yum'); hooks.toast(`${m.friend?.name || 'เพื่อน'} ยอมให้เลี้ยงแล้ว เลือกให้เพื่อนได้เลย`); }
    if (invWas === 'host' && m.phase !== 'menu') hooks.toast('เพื่อนสั่งอาหารให้แล้ว รอหุ่นยนต์มาเสิร์ฟนะ');
    invWas = m.inv;
    if (tabletOpen() && m.phase !== 'menu' && !tabletDone()) closeTablet();   // เพื่อนสั่งให้แล้ว
  }
  const sig = m ? [m.ti, m.phase, m.inv, m.friend?.name, m.friend?.eating, m.gold, m.gems, m.food.map((f) => f.on + '' + f.cur).join()].join('|') : '';
  const sigChanged = sig !== uiSig;
  if (sigChanged && tabletOpen() && m) paintTablet(m);
  // วงความคืบหน้าของจาน: ขยับทุก ~0.2 วิ พอ ไม่เขียน DOM ทุกเฟรม
  if (sigChanged || performance.now() - barAt > 200) { barAt = performance.now(); paintBar(m && !tabletOpen() && !v.busy ? m : null, tabletHooks); }
  uiSig = sig;
}

// ── วาด ────────────────────────────────────────────────────────
const inView = (ti, camX, vw) => { const x = TABLES[ti].x; return x > camX - 150 && x < camX + vw + 150; };
const SIP = { any: [29, 5.5, -0.2], cocoa: [29, 1, -0.26] };   // [เลื่อนเข้าหาน้อง, ขึ้นลง, เอียง] ตอนดื่ม
function plates(ti, t) {
  const list = dishesOn(C()[ti], ti, t, (st, i) => eaten(st, i, t)), hand = poses[ti]?.carry;
  for (const q of list) {
    const d = q.si ? 1 : -1, k = lift[ti][q.si][q.i], b = biteOf(C()[ti].s[q.si], t), me = b?.i === q.i ? b : null;
    if (catOf(q.id).id === 'drink') { const w = SIP[q.id] || SIP.any; q.x += d * w[0] * k; q.dy = w[1] * k; q.r = w[2] * k; }   // แก้วเลื่อนมาใต้คาง ปลายหลอด/ขอบแก้วจ่อปากพอดี ไม่บังหน้า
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
function shade(g, veil, a) { g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; veil(g); g.restore(); }
let layer = null;
/** วาดกรอบ x0,y0,w,h (หน่วยโลก) ลงแผ่นชั่วคราวความละเอียดเท่าจอ แล้วแปะลง c ด้วยความทึบ a */
function onLayer(c, x0, y0, w, h, a, draw) {
  const m = c.getTransform(), W = Math.ceil(w * m.a), H = Math.ceil(h * m.d);
  layer ||= document.createElement('canvas');
  if (layer.width < W || layer.height < H) { layer.width = Math.max(layer.width, W); layer.height = Math.max(layer.height, H); }
  const g = layer.getContext('2d'), px = Math.round(x0 * m.a + m.e), py = Math.round(y0 * m.d + m.f);
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.setTransform(m.a, 0, 0, m.d, m.e - px, m.f - py);
  draw(g);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(layer, 0, 0, W, H, px, py, W, H); c.restore();
}
/** เย็น/กลางคืน: โต๊ะที่หุ่นกำลังทำงานหรือมีอาหารวางอยู่ ต้องวาดหน้าโต๊ะหลังม่านแสงด้วย (เติมลง sat) */
export function cafeLit(sat) { C().forEach((tb, ti) => { if (tb.s.some((s) => s.food.length) || (poses[ti] && !MOVING.has(poses[ti].k))) sat.add(ti); }); }
/** เย็น/กลางคืน หลังม่านแสง: หุ่นสว่างกว่าฉาก (ตัวเอกของลาน) — ส่วนที่เก้าอี้/โต๊ะ/เสาร่มบังอยู่ตัดออกให้ยังอยู่ข้างหลัง */
export function drawCafeNight(c, camX, vw) {
  poses.forEach((p, ti) => {
    if (!p || p.x < camX - 60 || p.x > camX + vw + 60) return;
    const near = Math.max(0, 1 - Math.abs(p.x - BOT_HOME) / 110);   // ตรงประตูร้าน = แสงในร้านส่องเต็มตัว
    onLayer(c, p.x - 62, GY - 138, 124, 146, (0.66 + 0.34 * near) * p.a, (g) => {
      drawBot(g, { ...p, a: 1 }, ti, GY);
      g.globalCompositeOperation = 'destination-out';
      TABLES.forEach(({ x }, i) => { if (Math.abs(x - p.x) > 170) return; g.save(); g.translate(x, GY); drawSetBack(g, i); drawSetRoof(g, i); drawSetTop(g, i); g.restore(); });
      g.globalCompositeOperation = 'source-over';
    });
  });
}
/** ชั้นหลังน้อง: หุ่น → เก้าอี้ โต๊ะ ร่ม · โต๊ะที่ไม่มีใครนั่ง = วาดหน้าโต๊ะกับอาหารตรงนี้เลย · sat = Set ของโต๊ะที่มีคนนั่ง */
export function drawCafeBack(c, camX, vw, sat) {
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
export function drawCafeFront(c, camX, vw, sat, veil) {
  const t = now();
  for (const ti of sat) {
    if (!inView(ti, camX, vw)) continue;
    if (!veil) { front(c, ti, t); continue; }
    onLayer(c, TABLES[ti].x - TOP_RX - 30, GY - 122, TOP_RX * 2 + 60, 116, 1, (g) => front(g, ti, t, veil));
  }
}
function heart(c, x, y, r) {
  c.beginPath(); c.moveTo(x, y + r * 0.9); c.bezierCurveTo(x - r * 1.45, y - r * 0.1, x - r * 0.65, y - r * 1.15, x, y - r * 0.38); c.bezierCurveTo(x + r * 0.65, y - r * 1.15, x + r * 1.45, y - r * 0.1, x, y + r * 0.9); c.fill();
}
/** ชั้นบนสุด: คำที่ลอยเข้าปาก เศษขนม หัวใจ ประกาย ฟองคำพูดหุ่น ป้ายนับถอยหลัง */
export function drawCafeFx(c, camX, vw) {
  const t = now();
  C().forEach((tb, ti) => {
    if (!inView(ti, camX, vw)) return;
    tb.s.forEach((st, si) => {
      const b = biteOf(st, t);
      if (b && !b.drink && b.u > 0.78) {   // ชิ้นเล็กลอยจากจานเข้าปาก
        const v = ramp(b.u, 0.78, 0.99), d = si ? 1 : -1, x0 = TABLES[ti].x + slotPos(si, b.id).x + d * 6, y0 = GY - 53, x1 = mouthX(ti, si, 1), x = x0 + (x1 - x0) * v, y = y0 + (MOUTH_Y - y0) * v - Math.sin(v * Math.PI) * 9, col = CRUMB[b.id];
        c.save(); c.translate(x, y); c.rotate(v * 2.4 * d); c.globalAlpha = Math.min(1, v * 8);
        c.fillStyle = col[0]; c.beginPath(); c.roundRect(-3.6, -2.8, 7.2, 5.6, 2.4); c.fill();
        c.fillStyle = col[1]; c.beginPath(); c.roundRect(-3, -2.4, 6, 2, 1); c.fill(); c.restore();
      }
      const left = holdLeft(st, t);
      if (left != null) holdPill(c, TABLES[ti].x + (si ? 1 : -1) * 16, GY - (tb.s[1 - si].food.length && !tb.s[1 - si].on && si ? 116 : 92), left, st.who === ME());   // เหนืออาหาร ไม่บังหน้าน้องกับป้ายกดนั่ง
    });
  });
  for (const b of bits) {
    if (b.t < 0) continue;
    const u = b.t / b.life;
    c.save(); c.globalAlpha = Math.min(1, u * 8) * (1 - ramp(u, 0.6, 1)); c.fillStyle = b.col;
    if (b.k === 'heart') heart(c, b.x + Math.sin(b.t * 0.08) * 2, b.y, b.r); else { c.beginPath(); c.arc(b.x, b.y, b.r, 0, Math.PI * 2); c.fill(); }
    c.restore();
  }
  poses.forEach((p) => { if (p && p.x > camX - 60 && p.x < camX + vw + 60) drawBotFx(c, p, GY); });
}
/** ป้ายนับถอยหลังเหนือเก้าอี้ที่ลุกไป: วงเวลาหด + เลขวินาที */
function holdPill(c, x, y, left, mine) {
  const s = Math.ceil(left / 1000), hot = s <= 5, col = hot ? '#F2647E' : '#F49AB4', txt = mine ? 'กลับมากินต่อ' : 'เจ้าของกำลังกลับมา';
  c.save();
  y += Math.sin(performance.now() * 0.004) * 1.4;
  c.font = '700 10px Mali, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left';
  const w = c.measureText(txt).width + 34;
  c.fillStyle = 'rgba(255,250,253,.95)'; c.beginPath(); c.roundRect(x - w / 2, y - 11, w, 22, 11); c.fill();
  c.beginPath(); c.moveTo(x - 5, y + 10); c.lineTo(x, y + 16); c.lineTo(x + 5, y + 10); c.fill();
  const cx = x - w / 2 + 12.5;
  c.fillStyle = '#FFE3EC'; c.beginPath(); c.arc(cx, y, 9, 0, Math.PI * 2); c.fill();
  c.fillStyle = col; c.beginPath(); c.moveTo(cx, y); c.arc(cx, y, 9, -Math.PI / 2, -Math.PI / 2 + (left / T.hold) * Math.PI * 2); c.closePath(); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, y, 6.6, 0, Math.PI * 2); c.fill();
  c.textAlign = 'center'; c.fillStyle = hot ? '#D6385A' : '#A8447A'; c.font = '700 8.6px Mali, sans-serif'; c.fillText(String(s), cx, y + 0.7);
  c.textAlign = 'left'; c.fillStyle = '#7A4BB8'; c.font = '700 10px Mali, sans-serif'; c.fillText(txt, cx + 12.5, y + 0.8);
  c.restore();
}
/** ทดสอบ (dev): อ่านสถานะ/สั่งแทนอีกที่นั่ง */
export const cafeDebug = { state: () => C(), now, act: (m, who) => act(C(), m, who, now()), net: () => !!net, poses, dish };
