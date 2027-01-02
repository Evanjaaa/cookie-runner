// src/town/picnic/rules.js
// ─────────────────────────────────────────────────────────────
// กติกาลานปิกนิก (ผู้ใช้ 24 ธ.ค. 2026) — ตัวเลขของที่นี่ + เส้นเวลาของน้องหุ่น · ตรรกะอยู่ใน cafe/engine.js (ร่วมกับลานอาหารเหมียว)
//   ใช้ทั้งในเกมและห้องออนไลน์ (realtime/) — ห้ามมีภาพ/เสียงในไฟล์นี้
//
//   2 โต๊ะ โต๊ะละ 2 ที่ (ที่นั่ง si = โต๊ะ×2 + ฝั่ง · 0,1 = เสื่อ โต๊ะ 1 · 2,3 = โต๊ะกลม โต๊ะ 2) · หุ่นตัวเดียวดูแลทั้งลาน
//   สั่ง → หยิบขนมจากตู้ → กดน้ำ → ชูถาดเหนือหัวเดินมา → หดตัวลงวางสองมือพร้อมกัน → ยืดคืน → กลับซุ้ม
//   เก็บ → มาหดตัวเก็บสองมือ → ปัดเศษ → ชูถาดกลับ → ล้างจานฟองฟู · ไม่มีลูกค้าสักพัก = งีบ (quietSince)
//   ของเหลือ (ผู้ใช้ 26 ธ.ค. 2026): เก็บครบทุกโต๊ะก่อน → ที่กินค้าง = เดินไปเทที่ถัง (เศษอาหาร / น้ำ คนละใบ จานกับแก้วไม่ทิ้ง) → กลับมายืนที่ประจำ
//     → ที่ยังไม่มีใครแตะ = น้องกินเองทีละอย่าง → ล้างจาน
// ─────────────────────────────────────────────────────────────
import { PICNIC, catOf } from '../cafe/menu.js';
import { makeRules } from '../cafe/engine.js';
import { MAT, TABLE, BOT_HOME, BOT_COOK, BOT_AT, BOT_BIN, tapStand } from './spots.js';

export const TABLES = [MAT, TABLE];
export const T = {
  wait: 1500, hold: 10000, invite: 30000,   // wait = รอแท็บเล็ตปิดก่อน หุ่นค่อยเริ่มทำ (คนสั่งจะได้เห็นตั้งแต่ต้น)
  speed: 0.255,                      // หน่วยโลกต่อมิลลิวินาที (หุ่นตัวนี้ฟิต เดินเร็วกว่าร้านโน้น)
  ready: 650, case: 2100, tap: 3500, lift: 950,
  greet: 800, down: 700, place: 1900, land: 0.6, up: 620, bye: 1350, home: 500,
  pick: 1500, grab: 0.42, sweep: 2300, wash: 2300,
  toss: 2700, eat: 2800, meal: 8400,  // เททิ้งหนึ่งรอบ (จาน+แก้วพร้อมกัน) · กินเองหนึ่งอย่าง · กินเองทั้งหมดนานสุด (ของเยอะ = กินเร็วขึ้น)
  settle: 700, done: 1300, door: 500,
  nap: 9000,                         // ว่างนานเท่านี้ = งีบ
};
const goMs = (a, b) => Math.max(420, Math.abs(a - b) / T.speed);
export const tableOf = (si) => si >> 1;
const drinks = (id) => catOf(id)?.id === 'drink';
/**
 * ของทั้งหมดบนถาดของงานเก็บ เรียงแบบเดิมเสมอ (ของเที่ยวก่อน → ของที่นั่งนี้) → [{ n, id, e กินไปแล้ว 0..1, left, si, slot }]
 * left: '' = หมดแล้ว · 'bit' = กินค้างไว้ (มีรอยกัด/น้ำพร่อง) · 'whole' = ยังไม่มีใครแตะ (ภาพยังเต็มจาน)
 */
export function trayOf(job) {
  const out = (job.got || []).map((g) => (Array.isArray(g) ? { id: g[0], e: g[1] } : { id: g, e: 1 }));
  for (const si of job.s) job.f[si].forEach((id, slot) => out.push({ id, si, slot, e: job.e?.[si]?.[slot] ?? 1 }));
  out.forEach((q, n) => { q.n = n; q.left = q.e >= 1 ? '' : q.e * (drinks(q.id) ? 12 : catOf(q.id)?.bites || 5) >= 1 ? 'bit' : 'whole'; });
  return out;
}
/**
 * ขั้นตอนของงานหนึ่งเที่ยว — k: ready toCase case toTap tap lift go greet down place up bye back home · เก็บ: go greet down pick sweep up bye [toBin toss…] back [nom/sip…] wash
 * toss: items = ของบนถาด (trayOf) ที่เทรอบนี้ ขนม 1 + น้ำ 1 · nom / sip: item = ชิ้นที่กินเอง
 * place / pick = ทั้งสองมือพร้อมกันต่อหนึ่งที่นั่ง (slots, ids) · case / tap: items = [{ si, slot, id }]
 */
export function plan(job) {
  const out = [], push = (k, ms, o) => { out.push({ k, t0: t, t1: t + ms, x, si, ...o }); t += ms; };
  const walk = (k, to) => { push(k, goMs(x, to), { a: x, b: to }); x = to; };
  let t = job.t0, x = job.x0, si = job.s[0];
  const at = BOT_AT[tableOf(si)], serve = job.k === 'serve';
  if (serve) {
    const items = job.s.flatMap((n) => job.f[n].map((id, slot) => ({ si: n, slot, id }))), snack = items.filter((q) => !drinks(q.id)), drink = items.filter((q) => drinks(q.id));
    push('ready', T.ready);
    if (snack.length) { walk('toCase', BOT_COOK); push('case', T.case, { items: snack }); }
    if (drink.length) { walk('toTap', tapStand(drink.map((q) => q.id))); push('tap', T.tap, { items: drink }); }
    push('lift', T.lift);
  }
  walk('go', at);
  push('greet', T.greet); push('down', T.down);
  for (const n of job.s) { si = n; push(serve ? 'place' : 'pick', serve ? T.place : T.pick, { slots: job.f[n].map((_, i) => i), ids: job.f[n] }); }
  if (!serve) push('sweep', T.sweep);
  push('up', T.up); push('bye', T.bye);
  const left = serve ? [] : trayOf(job), bit = left.filter((q) => q.left === 'bit'), whole = left.filter((q) => q.left === 'whole');
  if (bit.length) {
    const food = bit.filter((q) => !drinks(q.id)), wet = bit.filter((q) => drinks(q.id));
    walk('toBin', BOT_BIN); out.at(-1).cut = 1;   // ระหว่างเดินไปถัง มีโต๊ะเรียกเก็บ = ไปเก็บก่อน (ของยังอยู่บนถาด)
    for (let i = 0; i < Math.max(food.length, wet.length); i++) push('toss', T.toss, { items: [food[i], wet[i]].filter(Boolean) });
  }
  walk('back', BOT_HOME);
  for (const item of whole) push(drinks(item.id) ? 'sip' : 'nom', Math.min(T.eat, T.meal / whole.length), { item });
  push(serve ? 'home' : 'wash', serve ? T.home : T.wash);
  return out;
}
export const MOVING = new Set(['toCase', 'toTap', 'go', 'toBin', 'back']);

export const RULES = makeRules({
  units: 1, seats: 4, T, menu: PICNIC, home: BOT_HOME, plan, merge: true, left: true,
  invs: ['inv', 'inv2'], inv: (si) => (si < 2 ? 'inv' : 'inv2'),
  extra: () => ({ inv2: null, last: 0, nap: 0, woke: 0 }),
  // เก็บสองที่ติดกัน: จานของเที่ยวก่อนยังอยู่บนถาด [เมนู, กินไปแค่ไหน] · ที่เทลงถังไปแล้วก่อนถูกเรียก = จานเปล่า
  chain(job, prev, now) {
    if (prev.k !== 'clear') return;
    const out = new Set(plan(prev).filter((s) => s.k === 'toss' && s.t1 <= now).flatMap((s) => s.items.map((q) => q.n)));
    job.got = trayOf(prev).map((q) => [q.id, out.has(q.n) ? 1 : q.e]);
  },
});
export const { newState: newPicnic, botAt, advance, clearing, eaten, eatingNow, holdLeft, seatOf, sitBlock, quietSince, act, onTable } = RULES;
