// src/town/cafe/rules.js
// ─────────────────────────────────────────────────────────────
// กติกาลานอาหารเหมียว (ผู้ใช้ 22 ธ.ค. 2026) — ตรรกะล้วน ไม่มีภาพ/เสียง/เครือข่าย
// ใช้ไฟล์เดียวกันสองที่: ในเกม (เล่นคนเดียว + เดินเวลาต่อเองทุกเฟรม) และห้องออนไลน์ realtime/src/index.js (ตัวตัดสิน)
//
//   3 โต๊ะ โต๊ะละ 2 ที่นั่ง · หุ่นยนต์ประจำโต๊ะละตัว
//   สั่ง → รอ 3 วิ → หุ่นออกจากร้านอาหารเหมียวมาวางทีละจาน → กินทีละอย่าง (สลับจานเองได้)
//   ลุกกลางคัน = ของยังอยู่ นับ 20 วิ · กลับมาทัน = กินต่อ · ไม่ทัน / กินหมด = หุ่นมาเก็บเฉพาะที่นั่งนั้น
//   หุ่นกำลังมาเก็บ = คนใหม่นั่งโต๊ะนี้ไม่ได้จนเก็บเสร็จ (คนที่นั่งอยู่แล้วนั่งต่อได้)
//   เลี้ยงเพื่อน: ask → เพื่อนกด yes/no · ยอมแล้วจึงสั่งให้ได้ (รายการแยกของใครของมัน)
//
// เวลาทุกค่าเป็นมิลลิวินาทีแบบนาฬิกาจริง · ทุกอย่างคิดจาก "สถานะ + เวลาตอนนี้" จึงไม่ต้องส่งข้อมูลถี่ ๆ
//   ทุกเครื่องได้สถานะเดียวกัน เวลาเดียวกัน = เห็นหุ่นอยู่จุดเดียวกัน จานพร่องเท่ากัน
// ─────────────────────────────────────────────────────────────
import { cleanOrder, catOf } from './menu.js';

/** จุดกลางโต๊ะ (หน่วยโลกของเมือง) — layout.js ใช้ชุดเดียวกันวางที่นั่ง */
export const TABLES = [{ x: 1027 }, { x: 1377 }, { x: 1727 }];   // ห่างกัน 350 (ผู้ใช้ 22 ธ.ค.: 255 ใกล้ไป)
export const SEAT_DX = 84;          // ที่นั่งห่างกลางโต๊ะ
export const TOP_RX = 62;           // ครึ่งความกว้างหน้าโต๊ะ (ผู้ใช้ 22 ธ.ค.: 48 แคบไป)
export const CANOPY_W = 132;        // ครึ่งความกว้างร่ม — ภาพ (table-art.js) กับที่ยืนบนร่ม (layout.js) ใช้ค่าเดียวกัน
export const BOT_HOME = 512;        // ประตูร้านอาหารเหมียว (ตรงกับ door ของร้านใน layout.js — มีเทสเทียบ)
export const BOT_DX = 36;           // หุ่นยืนหลังโต๊ะ เยื้องไปทางที่นั่งที่กำลังดูแล
export const T = {
  wait: 3000, hold: 20000, invite: 30000,
  speed: 0.165,                     // หน่วยโลกต่อมิลลิวินาที
  greet: 900, shift: 620, place: 1900, land: 0.6, pick: 1350, grab: 0.36, spray: 2200, wipe: 2300, bye: 1500, enter: 1500,
  settle: 700,                      // นั่ง/ของครบแล้ว รอเท่านี้ก่อนเริ่มกิน
  done: 1300,                       // กินหมดแล้ว อิ่มยิ้มเท่านี้ก่อนหุ่นออกมาเก็บ
  door: 600,                        // ประตูร้านเปิดก่อนหุ่นออกมาเก็บโต๊ะ
};
const newSeat = () => ({ who: '', on: 0, food: [], cur: -1, at: 0, left: 0, got: 0, end: 0, free: 0 });
export const newCafe = () => TABLES.map(() => ({ s: [newSeat(), newSeat()], inv: null, jobs: [] }));

// ── เส้นเวลาของหุ่น ────────────────────────────────────────────
const standX = (ti, si) => TABLES[ti].x + (si ? BOT_DX : -BOT_DX);
const goMs = (a, b) => Math.max(500, Math.abs(a - b) / T.speed);
/**
 * ขั้นตอนทั้งหมดของงานหนึ่งเที่ยว [{ k, t0, t1, ... }] — k: go greet shift place pick spray wipe bye back in
 * job = { k: 'serve'|'clear', t0, x0, s: [ที่นั่ง], f: [[รหัสอาหาร ที่นั่ง 0],[ที่นั่ง 1]], cut }
 */
export function plan(job, ti) {
  const out = [], push = (k, ms, o) => { out.push({ k, t0: t, t1: t + ms, ...o }); t += ms; };
  let t = job.t0, si = job.s[0];
  push('go', goMs(job.x0, standX(ti, si)), { a: job.x0, b: standX(ti, si), si });
  push('greet', T.greet, { si });
  for (const n of job.s) {
    if (n !== si) { push('shift', T.shift, { a: standX(ti, si), b: standX(ti, n), si: n }); si = n; }
    job.f[n].forEach((id, slot) => push(job.k === 'serve' ? 'place' : 'pick', job.k === 'serve' ? T.place : T.pick, { si, slot, id }));
    if (job.k === 'clear') { push('spray', T.spray, { si }); push('wipe', T.wipe, { si }); }
  }
  push('bye', T.bye, { si });
  push('back', goMs(standX(ti, si), BOT_HOME), { a: standX(ti, si), b: BOT_HOME, si });
  push('in', T.enter, { a: BOT_HOME, b: BOT_HOME, si });   // ถอยเข้าประตูร้านช้า ๆ
  return out;
}
/** ขั้นที่หุ่นกำลังเดินทาง (อยู่หลังโต๊ะทุกตัว) */
export const MOVING = new Set(['go', 'shift', 'back', 'in']);
const smooth = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const stepX = (s, now, ti) => (s.a == null ? standX(ti, s.si) : s.a + (s.b - s.a) * smooth((now - s.t0) / (s.t1 - s.t0)));
/** หุ่นของโต๊ะ ti ตอนนี้ — null = อยู่ในร้าน · { job, step, u, x, steps } */
export function botAt(table, ti, now) {
  for (let i = 0; i < table.jobs.length; i++) {
    const job = table.jobs[i], steps = plan(job, ti);
    if (now < job.t0 || now >= (job.cut || steps.at(-1).t1)) continue;
    const step = steps.find((s) => now < s.t1) || steps.at(-1);
    return { job, steps, step, u: (now - step.t0) / (step.t1 - step.t0), x: stepX(step, now, ti) };
  }
  return null;
}
/** ต่องานใหม่เข้าคิว: เก็บจานต่อจากที่ยืนอยู่ได้เลย (ไม่ต้องกลับร้านก่อน) · เสิร์ฟต้องเริ่มจากร้านเสมอ (ไปหยิบอาหาร) */
function addJob(tb, ti, k, when, s, f) {
  const prev = tb.jobs.at(-1);
  const job = { k, t0: when + (k === 'clear' ? T.door : 0), x0: BOT_HOME, s, f };
  if (prev) {
    const ps = plan(prev, ti), back = ps.find((s) => s.k === 'back'), end = prev.cut || ps.at(-1).t1;
    if (k === 'serve') job.t0 = Math.max(when, end);
    else if (when >= back.t1) job.t0 = Math.max(job.t0, end);   // กำลังเข้าประตู = เข้าให้เสร็จก่อนค่อยออกมาใหม่
    else if (when < end) {
      job.t0 = Math.max(when, back.t0);
      job.x0 = stepX(back, job.t0, ti);
      prev.cut = job.t0;
    }
  }
  tb.jobs.push(job);
  return job;
}

// ── เดินเวลา ───────────────────────────────────────────────────
const eatMs = (id) => catOf(id)?.eat || 10000;
const eatFrom = (st) => Math.max(st.at, st.got + T.settle);
const nextFood = (st) => st.food.findIndex((f) => f.p < eatMs(f.id));
/** เรียกเก็บที่นั่งนี้ตอน when (กินหมด / ทิ้งไว้เกินเวลา) */
function clearSeat(tb, ti, si, when) {
  const st = tb.s[si], f = [[], []];
  f[si] = st.food.map((x) => x.id);
  const job = addJob(tb, ti, 'clear', when, [si], f);
  st.free = plan(job, ti).find((x) => x.k === 'bye').t0;
}
/** กินต่อจนถึง now (จานหมด = ขึ้นจานถัดไปเอง) */
function eatTo(tb, ti, si, now) {
  const st = tb.s[si];
  if (!st.on || !st.food.length || st.end) return false;
  let hit = false;
  for (;;) {
    const from = eatFrom(st);
    if (now < from) return hit;
    if (st.cur < 0) st.cur = nextFood(st);
    const it = st.food[st.cur], need = it ? eatMs(it.id) - it.p : 0;
    if (it && now < from + need) return hit;
    if (it) { it.p = eatMs(it.id); st.at = from + need; hit = true; }
    st.cur = nextFood(st);
    if (st.cur < 0) { st.end = st.at; clearSeat(tb, ti, si, st.at + T.done); return true; }
  }
}
/** ที่นั่งนี้จะถูกเรียกเก็บตอนไหน ถ้าไม่มีใครทำอะไรต่อ (ไม่มีของ/เรียกไปแล้ว = ไม่มีวัน) */
function clearAt(st) {
  if (!st.food.length || st.end) return Infinity;
  return st.on ? eatFrom(st) + st.food.reduce((a, f) => a + eatMs(f.id) - f.p, 0) : Math.max(st.left, st.got) + T.hold;
}
/** เดินสถานะทั้งลานถึงเวลา now — คืน true ถ้ามีอะไรเปลี่ยน */
export function advance(cafe, now) {
  let ch = false;
  cafe.forEach((tb, ti) => {
    // ฝั่งที่ถึงเวลาเก็บก่อนเข้าคิวก่อนเสมอ — จอที่เพิ่งกลับมาจากพื้นหลัง (เดินเวลาก้าวใหญ่) ต้องได้ลำดับเดียวกับจอที่เดินทุกเฟรม
    const order = clearAt(tb.s[1]) < clearAt(tb.s[0]) ? [1, 0] : [0, 1];
    order.forEach((si) => {
      const st = tb.s[si];
      if (eatTo(tb, ti, si, now)) ch = true;
      if (st.food.length && !st.on && !st.end) {
        const dead = Math.max(st.left, st.got) + T.hold;
        if (now >= dead) { st.end = dead; clearSeat(tb, ti, si, dead); ch = true; }
      }
    });
    for (const st of tb.s) if (st.free && now >= st.free) {
      Object.assign(st, { food: [], cur: -1, at: 0, left: 0, got: 0, end: 0, free: 0 });
      if (!st.on) st.who = '';
      ch = true;
    }
    const n = tb.jobs.length;
    tb.jobs = tb.jobs.filter((j) => now < (j.cut || plan(j, ti).at(-1).t1));
    if (tb.jobs.length !== n) ch = true;
    if (tb.inv?.st === 'ask' && now - tb.inv.t > T.invite) { tb.inv = null; ch = true; }
  });
  return ch;
}

// ── อ่านสถานะ ──────────────────────────────────────────────────
/** หุ่นกำลังมาเก็บ/กำลังเก็บโต๊ะนี้อยู่ไหม (คนใหม่นั่งไม่ได้) */
export const clearing = (tb, ti, now) => tb.jobs.some((j) => j.k === 'clear' && now < plan(j, ti).find((x) => x.k === 'bye').t0);
/** กินไปแล้วเท่าไร 0..1 ของจานที่ i */
export function eaten(st, i, now) {
  const f = st.food[i];
  if (!f) return 0;
  let p = f.p;
  if (st.on && !st.end && st.cur === i) p += Math.max(0, now - eatFrom(st));
  return Math.max(0, Math.min(1, p / eatMs(f.id)));
}
/** กำลังกินจานไหนอยู่ → { i, id, ms ที่กินจานนี้มาแล้ว } · ไม่ได้กิน = null */
export function eatingNow(st, now) {
  if (!st.on || st.end || !st.food.length || now < eatFrom(st)) return null;
  const i = st.cur < 0 ? nextFood(st) : st.cur, f = st.food[i];
  return f ? { i, id: f.id, ms: f.p + now - eatFrom(st) } : null;
}
/** เหลือเวลากลับมากินต่อกี่มิลลิวินาที (ลุกไปทั้งที่ยังกินไม่หมด) · ไม่ได้นับอยู่ = null */
export function holdLeft(st, now) {
  if (!st.food.length || st.on || st.end || now < st.got) return null;
  return Math.max(0, Math.max(st.left, st.got) + T.hold - now);
}
export function seatOf(cafe, who) {
  for (let ti = 0; ti < cafe.length; ti++) for (let si = 0; si < 2; si++) if (cafe[ti].s[si].on && cafe[ti].s[si].who === who) return { ti, si };
  return null;
}
/** who นั่งที่นี่ได้ไหม → '' ได้ · busy มีคนนั่ง · hold อาหารของคนอื่น · clean กำลังเก็บโต๊ะ */
export function sitBlock(cafe, ti, si, who, now) {
  const tb = cafe[ti], st = tb?.s[si];
  if (!st) return 'bad';
  if (st.on && st.who !== who) return 'busy';
  if (st.on) return '';
  if (clearing(tb, ti, now)) return 'clean';
  if (st.food.length && st.who !== who) return 'hold';
  return '';
}

// ── คำสั่งจากผู้เล่น ────────────────────────────────────────────
function standUp(cafe, who, now, except = null) {
  let hit = false;
  cafe.forEach((tb, ti) => tb.s.forEach((st, si) => {
    if (!st.on || st.who !== who || (except && except.ti === ti && except.si === si)) return;
    if (st.food.length && !st.end && now > eatFrom(st)) {
      const it = st.food[st.cur < 0 ? (st.cur = nextFood(st)) : st.cur];
      if (it) it.p = Math.min(eatMs(it.id), it.p + now - eatFrom(st));
    }
    st.on = 0; st.left = now;
    if (!st.food.length) st.who = '';
    if (tb.inv) tb.inv = null;   // คนใดคนหนึ่งลุก = คำชวนเป็นอันยกเลิก
    hit = true;
  }));
  return hit;
}
/**
 * ทำคำสั่งหนึ่งครั้ง → { ok } หรือ { why }
 * m = { a: 'sit'|'stand'|'pick'|'ask'|'yes'|'no'|'off'|'order', ti, si, i, mine, gift }
 */
export function act(cafe, m, who, now) {
  advance(cafe, now);
  if (!who) return { why: 'bad' };
  if (m.a === 'stand') { standUp(cafe, who, now); advance(cafe, now); return { ok: 1 }; }
  if (m.a === 'sit') {
    const ti = m.ti | 0, si = m.si ? 1 : 0, why = sitBlock(cafe, ti, si, who, now);
    if (why) return { why };
    standUp(cafe, who, now, { ti, si });
    const st = cafe[ti].s[si];
    if (!st.on) { st.on = 1; st.who = who; st.at = now + T.settle; st.left = 0; }
    return { ok: 1 };
  }
  const me = seatOf(cafe, who);
  if (!me) return { why: 'seat' };
  const tb = cafe[me.ti], st = tb.s[me.si], fr = tb.s[1 - me.si], inv = tb.inv;
  if (m.a === 'pick') {
    const i = m.i | 0, f = st.food[i];
    if (!f || st.end || f.p >= eatMs(f.id) || i === st.cur) return { why: 'bad' };
    if (now > eatFrom(st) && st.food[st.cur]) { const c = st.food[st.cur]; c.p = Math.min(eatMs(c.id), c.p + now - eatFrom(st)); }
    st.cur = i; st.at = now;
    return { ok: 1 };
  }
  if (m.a === 'ask') {
    if (!fr.on) return { why: 'alone' };
    if (st.food.length || fr.food.length) return { why: 'eating' };
    if (inv && inv.from !== me.si) return { why: 'wait' };
    tb.inv = { from: me.si, st: 'ask', t: now };
    return { ok: 1 };
  }
  if (m.a === 'yes' || m.a === 'no') {
    if (inv?.st !== 'ask' || inv.from === me.si) return { why: 'late' };
    if (m.a === 'yes') { inv.st = 'ok'; inv.t = now; } else tb.inv = null;
    return { ok: 1 };
  }
  if (m.a === 'off') { if (inv) tb.inv = null; return { ok: 1 }; }   // ยกเลิกคำชวน/เปลี่ยนใจ (ฝั่งไหนก็ได้)
  if (m.a === 'order') {
    const mine = cleanOrder(m.mine || []), gift = cleanOrder(m.gift || []);
    if (!mine || !gift || !(mine.length + gift.length)) return { why: 'bad' };
    if (inv && inv.from !== me.si && inv.st === 'ok') return { why: 'wait' };   // เพื่อนกำลังสั่งให้อยู่
    if (mine.length && st.food.length) return { why: 'eating' };
    if (gift.length && !(fr.on && !fr.food.length && inv?.st === 'ok' && inv.from === me.si)) return { why: 'gift' };
    const f = me.si ? [gift, mine] : [mine, gift], s = [0, 1].filter((i) => f[i].length);
    const job = addJob(tb, me.ti, 'serve', now + T.wait, s, f), steps = plan(job, me.ti);
    for (const i of s) {
      const lands = steps.filter((x) => x.k === 'place' && x.si === i).map((x) => x.t0 + (x.t1 - x.t0) * T.land);
      Object.assign(tb.s[i], { food: f[i].map((id, n) => ({ id, p: 0, tb: lands[n] })), cur: -1, at: now, left: 0, got: lands.at(-1) + 400, end: 0, free: 0 });
    }
    tb.inv = null;
    return { ok: 1 };
  }
  return { why: 'bad' };
}
/** จานที่ i อยู่บนโต๊ะแล้วและยังไม่ถูกหยิบไปไหม */
export function onTable(tb, ti, si, i, now) {
  const f = tb.s[si].food[i];
  if (!f || now < f.tb) return false;
  for (const j of tb.jobs) {
    if (j.k !== 'clear' || !j.s.includes(si)) continue;
    const p = plan(j, ti).find((x) => x.k === 'pick' && x.si === si && x.slot === i);
    if (p && now >= p.t0 + (p.t1 - p.t0) * T.grab) return false;
  }
  return true;
}
