// src/embed.js
// ─────────────────────────────────────────────────────────────
// หน้าเกมที่เปิดซ้อนในหน้าเมือง (ผู้ใช้ 24 ธ.ค. 2026: "ให้เป็นหน้าสุ่มกาช่าในหน้าเมืองนี้เลย ไม่ต้องเด้งออกไปหน้าแรก")
//   town/gacha-here.js เปิด index.html?embed=gacha ใน iframe → เป็นหน้ากาช่าตัวเดียวกับหน้าแรก (โค้ด อัตรา กระเป๋า คลาวด์ ชุดเดียวกัน)
//   main.js ถาม EMBED เพื่อข้ามหน้าชื่อเกม/ล็อบบี้/ฉากหลัง · ปิดแล้วส่งของขึ้นคลาวด์ให้เสร็จก่อนบอกหน้าเมือง
//
// TRIAL = หน้าเมืองใช้เงินทดลองอยู่ (?demo / ปุ่มเสกเงินบนเว็บทดสอบ): สุ่มได้จริงด้วยเงินทดลอง แต่ทุกอย่างที่เกมบันทึก
//   เก็บใน Map ของหน้าเมืองแทน localStorage และไม่ต่อคลาวด์ — ของจริงของบัญชีไม่ถูกแตะ
//
// ต้อง import ไฟล์นี้เป็นตัวแรกของ boot.js (โมดูลเกมอ่าน localStorage ตั้งแต่ตอนโหลด)
// ─────────────────────────────────────────────────────────────
const NS = 'cookie-runner:';
let host = null;
try { if (window.parent !== window && window.parent.location.origin === location.origin) host = window.parent; } catch { /* ถูกฝังจากเว็บอื่น = ไม่ใช่โหมดนี้ */ }

export const EMBED = !!host && new URLSearchParams(location.search).get('embed') === 'gacha';
/** Map ของหน้าเมือง (ชื่อคีย์ → ค่า · null = ลบแล้ว) เมื่อใช้เงินทดลอง */
export const TRIAL = EMBED ? host.meowGachaTrial || null : null;
export const tellTown = (type, data = {}) => { if (EMBED) host.postMessage({ type, ...data }, location.origin); };

if (EMBED) document.documentElement.classList.add('embed');
if (TRIAL) {
  const P = Storage.prototype, get = P.getItem, set = P.setItem, del = P.removeItem;
  const mine = (s, k) => s === window.localStorage && String(k).startsWith(NS);
  P.getItem = function (k) { return mine(this, k) && TRIAL.has(String(k)) ? TRIAL.get(String(k)) : get.call(this, k); };
  P.setItem = function (k, v) { if (mine(this, k)) TRIAL.set(String(k), String(v)); else set.call(this, k, v); };
  P.removeItem = function (k) { if (mine(this, k)) TRIAL.set(String(k), null); else del.call(this, k); };
}
