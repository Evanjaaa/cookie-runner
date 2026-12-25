// src/town/cafe/rules.js
// ─────────────────────────────────────────────────────────────
// กติกาลานอาหารเหมียว (ผู้ใช้ 22 ธ.ค. 2026) — ตัวเลขของที่นี่ + เส้นเวลาของหุ่น · ตรรกะทั้งหมดอยู่ใน engine.js (ใช้ร่วมกับลานปิกนิก)
//
//   3 โต๊ะ โต๊ะละ 2 ที่นั่ง · หุ่นยนต์ประจำโต๊ะละตัว
//   สั่ง → รอ 3 วิ → หุ่นออกจากร้านอาหารเหมียวมาวางทีละจาน → กินทีละอย่าง (สลับจานเองได้)
//   ลุกกลางคัน = ของยังอยู่ นับ 10 วิ (ผู้ใช้ 26 ธ.ค.: จาก 20) · กลับมาทัน = กินต่อ · ไม่ทัน / กินหมด = หุ่นมาเก็บเฉพาะที่นั่งนั้น
// ─────────────────────────────────────────────────────────────
import { MENU } from './menu.js';
import { makeRules } from './engine.js';

/** จุดกลางโต๊ะ (พิกัดของโซน · พิกัดเมือง = + CAFE_DX ใน layout.js) — ห้องออนไลน์ใช้เลขชุดนี้ จะย้ายโซนแก้ที่ CAFE_DX ห้ามแก้ตรงนี้ */
export const TABLES = [{ x: 1027 }, { x: 1377 }, { x: 1727 }];   // ห่างกัน 350 (ผู้ใช้ 22 ธ.ค.: 255 ใกล้ไป)
export const SEAT_DX = 84;          // ที่นั่งห่างกลางโต๊ะ
export const TOP_RX = 62;           // ครึ่งความกว้างหน้าโต๊ะ (ผู้ใช้ 22 ธ.ค.: 48 แคบไป)
export const CANOPY_W = 132;        // ครึ่งความกว้างร่ม — ภาพ (table-art.js) กับที่ยืนบนร่ม (layout.js) ใช้ค่าเดียวกัน
export const BOT_HOME = 512;        // ประตูร้านอาหารเหมียว (ตรงกับ door ของร้านใน layout.js — มีเทสเทียบ)
export const BOT_DX = 36;           // หุ่นยืนหลังโต๊ะ เยื้องไปทางที่นั่งที่กำลังดูแล
export const T = {
  wait: 3000, hold: 10000, invite: 30000,
  speed: 0.165,                     // หน่วยโลกต่อมิลลิวินาที
  greet: 900, shift: 620, place: 1900, land: 0.6, pick: 1350, grab: 0.36, spray: 2200, wipe: 2300, bye: 1500, enter: 1500,
  settle: 700,                      // นั่ง/ของครบแล้ว รอเท่านี้ก่อนเริ่มกิน
  done: 1300,                       // กินหมดแล้ว อิ่มยิ้มเท่านี้ก่อนหุ่นออกมาเก็บ
  door: 600,                        // ประตูร้านเปิดก่อนหุ่นออกมาเก็บโต๊ะ
};

// ── เส้นเวลาของหุ่น ────────────────────────────────────────────
const standX = (ti, si) => TABLES[ti].x + (si ? BOT_DX : -BOT_DX);
const goMs = (a, b) => Math.max(500, Math.abs(a - b) / T.speed);
/**
 * ขั้นตอนทั้งหมดของงานหนึ่งเที่ยว [{ k, t0, t1, ... }] — k: go greet shift place pick spray wipe bye back in
 * job = { k: 'serve'|'clear', t0, x0, s: [ที่นั่ง], f: [[รหัสอาหาร ที่นั่ง 0],[ที่นั่ง 1]], cut }
 */
export function plan(job, ti) {
  const out = [], push = (k, ms, o) => { out.push({ k, t0: t, t1: t + ms, x: standX(ti, o.si), ...o }); t += ms; };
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

export const RULES = makeRules({ units: TABLES.length, seats: 2, T, menu: MENU, home: BOT_HOME, plan });
export const { newState: newCafe, botAt, advance, clearing, eaten, eatingNow, holdLeft, seatOf, sitBlock, act, onTable } = RULES;
